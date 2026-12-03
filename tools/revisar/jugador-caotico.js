/*
  "Jugador caótico": juega con cada familia haciendo acciones al azar y revisa
  después de cada una que el juego siga sano y que siempre se pueda avanzar.
  Uso: node tools/revisar/jugador-caotico.js [URL] [acciones_por_familia] [semilla]
*/
const { chromium, devices } = require('playwright');
const BASE = process.argv[2] || 'http://localhost:8765/';
const N = +(process.argv[3] || 120);
let semilla = +(process.argv[4] || 7);
const azar = () => { semilla = (semilla * 1664525 + 1013904223) >>> 0; return semilla / 4294967296; };
const elige = a => a[Math.floor(azar() * a.length)];

(async () => {
  const b = await chromium.launch();
  const resumen = [];
  for (const fam of ['rm', 'rf', 'af', 'fx']) {
    const ctx = await b.newContext({ ...devices['iPhone 13'] });
    const p = await ctx.newPage();
    const errores = [];
    p.on('pageerror', e => errores.push('JS: ' + e.message));
    const espera = ms => p.waitForTimeout(ms);
    const hayModal = async () => (await p.locator('.modal-fondo').count()) > 0;
    // responde los modales que aparezcan (a veces con el botón secundario)
    const atiendeModales = async () => {
      for (let i = 0; i < 8 && await hayModal(); i++) {
        const inp = p.locator('#pide-texto');
        if (await inp.count()) { await inp.fill(azar() < .7 ? '4826' : '0000'); }
        const botones = p.locator('.modal-fondo').last().locator('.modal-botones button');
        const n = await botones.count();
        const textos = await botones.allTextContents();
        let idx = n - 1;
        const cambio = textos.findIndex(t => /No, seguir/.test(t));
        if (cambio >= 0) idx = cambio;                       // nunca cambiar de familia
        else if (n > 1 && azar() < .25) idx = 0;              // a veces "Después" / "Cancelar"
        if (n === 0) { await p.mouse.click(5, 5); } else await botones.nth(idx).click();
        await espera(330);
      }
    };
    const estado = () => p.evaluate(() => JSON.parse(localStorage.getItem('rgn-estado')));
    const datos = await (async () => { await p.goto(BASE); await espera(500); return p.evaluate(f => ({ sobre: window.APP.urlSobre(window.APP.cfg().familias.find(x => x.id === f)), codigos: Object.keys(window.APP.CODIGOS), J: { retos: window.JUEGO.retosPorFamilia[f].map(k => window.JUEGO.retos[k].respuestas[0]), digitos: window.JUEGO.pasosConDigito, exp: (window.JUEGO.retosExpertos[f] || {}).respuestas } }), fam); })();
    await p.evaluate(() => localStorage.clear());
    await p.goto(BASE + datos.sobre.slice(datos.sobre.indexOf('#'))); await espera(600);
    const nombre = datos.sobre && (await p.evaluate(() => 1));
    await atiendeModales();
    const E0 = await estado();
    const ruta = E0.fam.r, cod = E0.fam.c, inicio0 = E0.inicio;
    const codLugar = await p.evaluate(([f, r]) => r.map(l => window.APP.cod.lugar(f, l)), [fam, ruta]);
    let acciones = 0, recargas = 0, trampas = 0, malas = 0;

    const revisa = async (despuesDe) => {
      const E = await estado();
      if (!E) { errores.push(`sin estado después de ${despuesDe}`); return; }
      if (E.fam.id !== fam) errores.push(`¡cambió de familia sin querer! después de ${despuesDe}`);
      if (E.inicio !== inicio0) errores.push(`se reinició la partida después de ${despuesDe}`);
      if (!(E.paso >= 0 && E.paso <= 7) || !['buscando', 'reto', 'terminado'].includes(E.fase)) errores.push(`estado raro (${E.paso}, ${E.fase}) después de ${despuesDe}`);
      datos.J.digitos.forEach((k, i) => {
        const resuelto = E.paso > k || (E.paso === k && E.fase !== 'reto');
        const d = E.digitos[i];
        if (resuelto && d !== cod[i]) errores.push(`falta el dígito ${i + 1} después de ${despuesDe}`);
        if (!resuelto && d != null) errores.push(`dígito ${i + 1} antes de tiempo después de ${despuesDe}`);
      });
      // siempre debe haber forma de avanzar en la pantalla del juego
      if (!(await hayModal()) && /#\/juego/.test(p.url())) {
        const salida = await p.evaluate(() => !!(document.querySelector('#cuenta') || document.querySelector('#form-reto') || document.querySelector('.final-ruta') || (document.querySelector('#btn-escanear') && !document.querySelector('#btn-escanear').disabled)));
        if (!salida) errores.push(`pantalla sin forma de avanzar después de ${despuesDe}`);
      }
    };

    for (let i = 0; i < N; i++) {
      const E = await estado();
      const opciones = [];
      if (E.congelado && Date.now() < E.congelado) opciones.push('descongela', 'descongela', 'sos');
      if (E.fase === 'buscando') opciones.push('correcta', 'correcta', 'correcta');
      if (E.fase === 'reto') opciones.push('responde', 'responde', 'equivoca', 'comodin');
      opciones.push('codigo-azar', 'codigo-azar', 'inventado', 'recarga', 'vista', 'atras', 'sobre-otra', 'sobre-otra', 'sobre-propio', 'familia-propia', 'familia-otra', 'experto', 'sos');
      const acc = elige(opciones);
      try {
        switch (acc) {
          case 'correcta': await p.goto(BASE + '#/q/' + codLugar[E.paso]); break;
          case 'codigo-azar': { const c = elige(datos.codigos); await p.goto(BASE + '#/q/' + c); break; }
          case 'inventado': await p.goto(BASE + '#/q/' + elige(['ZZZZ', 'AAAA', '1234', 'K7PX'])); break;
          case 'responde': await p.goto(BASE + '#/juego'); await espera(250); if (await p.locator('#respuesta').count()) { await p.fill('#respuesta', datos.J.retos[E.paso - 1]); await p.click('#form-reto button'); } break;
          case 'equivoca': await p.goto(BASE + '#/juego'); await espera(250); if (await p.locator('#respuesta').count()) { await p.fill('#respuesta', elige(['nose', '999', '', 'Tilín', '¿?'])); await p.click('#form-reto button'); malas++; } break;
          case 'comodin': await p.goto(BASE + '#/juego'); await espera(250); if (await p.locator('#btn-ayuda').count()) await p.click('#btn-ayuda'); break;
          case 'experto': await p.goto(BASE + '#/juego'); await espera(250); if (await p.locator('#btn-experto').count()) { await p.click('#btn-experto'); await espera(250); if (await p.locator('#resp-experto').count()) { await p.fill('#resp-experto', azar() < .5 ? datos.J.exp[0] : 'mal'); await p.click('#form-experto button'); } } break;
          case 'sos': await p.goto(BASE + '#/juego'); await espera(250); if (await p.locator('[data-sos]').count()) await p.locator('[data-sos]').first().click(); break;
          case 'descongela': await p.evaluate(() => { const E = JSON.parse(localStorage.getItem('rgn-estado')); E.congelado = Date.now() + 300; localStorage.setItem('rgn-estado', JSON.stringify(E)); }); await p.reload(); await espera(700); recargas++; break;
          case 'recarga': await p.reload(); recargas++; break;
          case 'vista': await p.goto(BASE + elige(['#/', '#/kit/rueda', '#/kit/alfabeto', '#/historia', '#/juego', '#/final'])); break;
          case 'atras': await p.goBack().catch(() => { }); break;
          case 'sobre-otra': { const otra = await p.evaluate(f => window.APP.urlSobre(window.APP.cfg().familias.find(x => x.id !== f)), fam); await p.goto(BASE + otra.slice(otra.indexOf('#'))); break; }
          case 'familia-propia': await p.goto(BASE + '#/unirse'); await espera(300); if (await p.locator(`.familia-btn[data-id="${fam}"]`).count()) await p.click(`.familia-btn[data-id="${fam}"]`); break;
          case 'familia-otra': await p.goto(BASE + '#/unirse'); await espera(300); { const o = await p.locator('.familia-btn').first().getAttribute('data-id'); await p.click(`.familia-btn[data-id="${o === fam ? 'rf' : o}"]`); } break;
          case 'sobre-propio': await p.goto(BASE + datos.sobre.slice(datos.sobre.indexOf('#'))); break;
        }
        await espera(380);
        await atiendeModales();
        await revisa(acc);
        if ((await estado()).trampas.length > trampas) trampas = (await estado()).trampas.length;
      } catch (e) { errores.push(`excepción en ${acc}: ${e.message.split('\n')[0]}`); }
      acciones++;
    }
    // al final: terminar el juego con jugadas correctas y comprobar el código
    for (let k = 0; k < 30; k++) {
      const E = await estado();
      if (E.fase === 'terminado') break;
      if (E.congelado && Date.now() < E.congelado) { await p.evaluate(() => { const E = JSON.parse(localStorage.getItem('rgn-estado')); E.congelado = 0; localStorage.setItem('rgn-estado', JSON.stringify(E)); }); await p.reload(); await espera(500); continue; }
      if (E.fase === 'buscando') await p.goto(BASE + '#/q/' + codLugar[E.paso]);
      else { await p.goto(BASE + '#/juego'); await espera(300); await p.fill('#respuesta', datos.J.retos[E.paso - 1]); await p.click('#form-reto button'); }
      await espera(400); await atiendeModales();
    }
    const F = await estado();
    const ok = F.fase === 'terminado' && F.digitos.join('') === cod && errores.length === 0;
    resumen.push(`${ok ? '✓' : '✗'} ${F.fam.n}: ${acciones} acciones al azar (${recargas} recargas, ${malas} respuestas malas, ${F.trampas.length} trampas, ${F.regalos.length} regalos, ${F.usados} comodines) → terminó con código ${F.digitos.join('')} (${cod})${errores.length ? '\n    ' + [...new Set(errores)].slice(0, 8).join('\n    ') : ''}`);
    await ctx.close();
  }
  await b.close();
  console.log(resumen.join('\n'));
})();
