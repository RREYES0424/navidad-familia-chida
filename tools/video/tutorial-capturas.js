/*
  Saca las capturas de pantalla REALES de la app (iPhone, 390×844) para el tutorial,
  con los datos de ejemplo de tutorial-demo.js (no se revela el juego real).
  Uso: (servidor en docs/ corriendo)  node tools/video/tutorial-capturas.js <carpeta_salida> [URL]
  Genera <carpeta>/<nombre>.png y <carpeta>/capturas.json con la posición de los botones.
*/
const { chromium, devices } = require('playwright');
const { execSync } = require('child_process');
const fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2]);
const BASE = process.argv[3] || 'http://localhost:8765/';
const DEMO = fs.readFileSync(path.join(__dirname, 'tutorial-demo.js'), 'utf8');
const DATA = fs.readFileSync(path.join(__dirname, '..', '..', 'docs', 'js', 'data.js'), 'utf8');
fs.mkdirSync(OUT, { recursive: true });

const SELECTORES = {
  sobre: '#btn-sobre', historia: '.botones-inicio a[href="#/historia"]', kitInicio: '.botones-inicio a[href="#/kit"]',
  panel: '.panel-familia', datos: '.pf-datos', progreso: '.progreso', candado: '.fila-candado', pergamino: 'section.pergamino',
  escanear: '#btn-escanear', kit: '.barra-escanear a.btn', mira: '.mira', manual: '.esc-manual', respuesta: '#form-reto',
  ayuda: '#btn-ayuda', sos: '[data-sos]', experto: '.pergamino.experto', btnExperto: '.experto-btn', mision: '#btn-mision',
  btnCandado: '#btn-candado', digito: '.digito-revela', aviso: '.aviso', video: '.video-caja', tira: '.tira', pestanas: '.pestanas',
  glifos: '.tabla-glifos', morse: '.tabla-morse', resultado: '#t-resultado', clave: '.clave', ayudaTexto: '.ayuda', congelado: '.congelado',
  cuenta: '#cuenta', castigo: '.castigo', barraPrueba: '#barra-prueba', opsPrueba: '.ops-prueba', familiaBtn: '.familia-btn',
  imprimir: '.grid-imprimir', orgFam: '.org-fam', modal: '.modal', modalBtn: '.modal-botones .btn:last-child', modalBtn1: '.modal-botones .btn:first-child',
  audio: '.audio-btn', cifra: '.cifra', kitLink: '.kit-link', poema: '.poema', checklist: '.checklist', resumen: '.resumen', candadoGrande: '.candado.grande'
};
const capturas = {};

async function preparar(ctx) {
  await ctx.route('**/js/data.js', r => r.fulfill({ status: 200, contentType: 'application/javascript; charset=utf-8', body: DATA + '\n' + DEMO }));
  await ctx.route('**/sw.js', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '.confeti{display:none!important}'; document.head.appendChild(s); });
  });
}
async function foto(p, nombre, { quitarAvisos = true, espera = 350 } = {}) {
  await p.waitForTimeout(espera);
  if (quitarAvisos) await p.evaluate(() => document.querySelectorAll('.aviso').forEach(a => a.remove()));
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(OUT, nombre + '.png') });
  const cajas = await p.evaluate(sel => {
    const out = {};
    for (const [k, s] of Object.entries(sel)) {
      const els = [...document.querySelectorAll(s)].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight; });
      const e = k === 'modal' || k.startsWith('modalBtn') ? els[els.length - 1] : els[0];
      if (e) { const r = e.getBoundingClientRect(); out[k] = [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }
    }
    return out;
  }, SELECTORES);
  capturas[nombre] = { w: 390, h: 844, cajas };
  console.log('📸', nombre, Object.keys(cajas).join(' '));
}
const hayModal = async p => (await p.locator('.modal-fondo').count()) > 0;
async function boton(p, texto) { const b = p.locator('.modal-botones button', { hasText: texto }).last(); await b.waitFor({ timeout: 5000 }); await b.click(); await p.waitForTimeout(380); }
async function cerrarTodo(p) { for (let i = 0; i < 8 && await hayModal(p); i++) { await p.locator('.modal-botones button').last().click(); await p.waitForTimeout(380); } }
const estado = p => p.evaluate(() => JSON.parse(localStorage.getItem('rgn-estado')));
async function sinDecodificar(p, si) { await p.evaluate(si => { if (si) { window.__jsqr = window.jsQR; window.jsQR = () => null; } else if (window.__jsqr) window.jsQR = window.__jsqr; }, si); }

(async () => {
  // ---------- 0) imágenes de ejemplo para la cámara simulada ----------
  let b = await chromium.launch();
  let ctx = await b.newContext({ viewport: { width: 1000, height: 1300 }, deviceScaleFactor: 2 });
  await preparar(ctx);
  let p = await ctx.newPage();
  await p.goto(BASE + '#/'); await p.evaluate(() => sessionStorage.setItem('rgn-pin', 'ok'));
  await p.goto(BASE + '#/imprimir/sobres'); await p.waitForTimeout(900); await p.addStyleTag({ content: '.barra-imprimir{display:none}' });
  await p.locator('.sobre-qr .qr').first().screenshot({ path: path.join(OUT, '_sobre.png') });
  await p.goto(BASE + '#/imprimir/pistas'); await p.waitForTimeout(900); await p.addStyleTag({ content: '.barra-imprimir{display:none}' });
  await p.locator('.tarjeta-pista').first().screenshot({ path: path.join(OUT, '_tarjeta.png') });
  await b.close();
  for (const n of ['sobre', 'tarjeta']) {
    execSync(`convert ${OUT}/_${n}.png -resize 640x640 -bordercolor white -border 22 -background none -rotate -2 ${OUT}/_rot.png && convert -size 1280x720 gradient:'#9a6b45'-'#6b452a' ${OUT}/_rot.png -gravity center -composite -depth 8 ${OUT}/_cam-${n}.png`);
    execSync(`ffmpeg -nostdin -y -loglevel error -loop 1 -i ${OUT}/_cam-${n}.png -t 6 -r 15 -pix_fmt yuv420p ${OUT}/_cam-${n}.y4m`);
  }
  const telefono = { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 }, deviceScaleFactor: 2 };

  // ---------- 1) inicio, historia, escanear el sobre (cámara con el sobre) ----------
  b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${OUT}/_cam-sobre.y4m`] });
  ctx = await b.newContext({ ...telefono, permissions: ['camera'] }); await preparar(ctx);
  p = await ctx.newPage();
  await p.goto(BASE); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(900);
  await foto(p, 'inicio');
  await p.goto(BASE + '#/historia'); await p.waitForTimeout(800); await foto(p, 'historia');
  await p.goto(BASE + '#/'); await p.waitForTimeout(600);
  await sinDecodificar(p, true);
  await p.click('#btn-sobre'); await p.waitForTimeout(1600); await foto(p, 'escaner-sobre');
  await sinDecodificar(p, false); await p.waitForSelector('.modal h2', { timeout: 8000 });
  await foto(p, 'bienvenida');
  await boton(p, 'Aceptamos');
  await foto(p, 'mision-agente');
  await boton(p, 'cumplida'); await p.waitForTimeout(3400);
  await foto(p, 'juego');
  await p.evaluate(() => window.scrollTo(0, 400)); await foto(p, 'juego-abajo'); await p.evaluate(() => window.scrollTo(0, 0));
  const storage = await ctx.storageState();
  await b.close();

  // ---------- 2) escanear tarjetas (cámara con una tarjeta) y el resto del juego ----------
  b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${OUT}/_cam-tarjeta.y4m`] });
  ctx = await b.newContext({ ...telefono, permissions: ['camera'], storageState: storage }); await preparar(ctx);
  p = await ctx.newPage();
  await p.goto(BASE + '#/juego'); await p.waitForTimeout(900);
  const E = await estado(p), ruta = E.fam.r;
  const cod = await p.evaluate(r => ({ lugar: r.map(l => window.APP.cod.lugar('rm', l)), otra: window.APP.cod.lugar('rf', r[0]), trampa: window.APP.cod.trampa('rm', 1), cofre: window.APP.cod.cofre() }), ruta);
  await sinDecodificar(p, true);
  await p.click('#btn-escanear'); await p.waitForTimeout(1600); await foto(p, 'escaner-tarjeta');
  await p.fill('.esc-manual input', cod.lugar[0]); await foto(p, 'escaner-manual');
  await p.click('.esc-cerrar'); await sinDecodificar(p, false);
  // pista 1 encontrada
  await p.goto(BASE + '#/q/' + cod.lugar[0]); await p.waitForTimeout(700); await foto(p, 'pista-encontrada');
  await boton(p, 'Ver el reto'); if (await hayModal(p)) await boton(p, 'cumplida'); await p.waitForTimeout(3400);
  await foto(p, 'reto');
  await p.fill('#respuesta', 'nose'); await p.click('#form-reto button'); await p.waitForTimeout(250); await foto(p, 'reto-mal', { quitarAvisos: false, espera: 50 });
  await p.waitForTimeout(3300);
  await p.fill('#respuesta', 'Reloj'); await p.click('#form-reto button'); await p.waitForTimeout(500); await foto(p, 'reto-bien');
  await boton(p, 'siguiente pista'); await p.waitForTimeout(300); await foto(p, 'pista-cifrada');
  // kit del detective
  const cifra = await p.locator('.cifra').first().textContent();
  await p.goto(BASE + '#/kit/rueda'); await p.waitForTimeout(400);
  await p.click('#k-mas'); await p.fill('#t-cifrado', cifra.trim()); await p.click('#f-descifra button'); await p.evaluate(() => window.scrollTo(0, 170)); await foto(p, 'kit-rueda');
  await p.goto(BASE + '#/kit/alfabeto'); await foto(p, 'kit-alfabeto', { espera: 500 });
  await p.goto(BASE + '#/kit/morse'); await foto(p, 'kit-morse', { espera: 500 });
  // pista 2 → reto con comodín → número del candado
  await p.goto(BASE + '#/q/' + cod.lugar[1]); await p.waitForTimeout(700);
  await boton(p, 'Ver el reto'); if (await hayModal(p)) await boton(p, 'cumplida'); await p.waitForTimeout(3400);
  await p.click('#btn-ayuda'); await p.waitForTimeout(400); await foto(p, 'comodin-pregunta');
  await boton(p, 'Sí, usar'); await p.waitForTimeout(400);
  await p.locator('.ayuda').first().scrollIntoViewIfNeeded(); await foto(p, 'comodin-pista');
  await p.fill('#respuesta', '16'); await p.click('#form-reto button'); await p.waitForTimeout(600); await foto(p, 'digito');
  await boton(p, 'siguiente pista'); await p.evaluate(() => window.scrollTo(0, 0)); await foto(p, 'juego-con-digito');
  await p.evaluate(() => document.querySelector('[data-sos]').scrollIntoView({ block: 'center' })); await foto(p, 'boton-ayuda');
  await p.evaluate(() => window.scrollTo(0, 0));
  // trampa, otra familia, tarjeta adelantada
  await p.goto(BASE + '#/q/' + cod.trampa); await p.waitForTimeout(900); await p.evaluate(() => window.scrollTo(0, 0)); await foto(p, 'trampa');
  await p.evaluate(() => { const E = JSON.parse(localStorage.getItem('rgn-estado')); E.congelado = 0; localStorage.setItem('rgn-estado', JSON.stringify(E)); }); await p.reload(); await p.waitForTimeout(700);
  await p.goto(BASE + '#/q/' + cod.otra); await p.waitForTimeout(700); await foto(p, 'otra-familia'); await cerrarTodo(p);
  await p.goto(BASE + '#/q/' + cod.lugar[5]); await p.waitForTimeout(700); await foto(p, 'adelantada'); await cerrarTodo(p);
  // terminar el recorrido
  const resp = ['reloj', '16', 'sol', '7', 'estrella', 'nieve', '2'];
  for (let k = 0; k < 30; k++) {
    const S = await estado(p); if (S.fase === 'terminado') break;
    if (S.fase === 'buscando') { await p.goto(BASE + '#/q/' + cod.lugar[S.paso]); await p.waitForTimeout(600); await cerrarTodo(p); }
    else {
      await p.goto(BASE + '#/juego'); await p.waitForTimeout(300); await p.fill('#respuesta', resp[S.paso - 1]); await p.click('#form-reto button'); await p.waitForTimeout(600);
      if (S.paso === 7) { await boton(p, 'código completo'); await p.waitForTimeout(400); await foto(p, 'codigo-completo'); }
      await cerrarTodo(p);
    }
  }
  await p.goto(BASE + '#/juego'); await p.waitForTimeout(400); await p.locator('.final-ruta').scrollIntoViewIfNeeded(); await foto(p, 'abrir-candado');
  await p.goto(BASE + '#/q/' + cod.cofre); await p.waitForTimeout(1500); await foto(p, 'final');

  // ---------- 3) Gaby, la Descifradora (otra familia de ejemplo) ----------
  await p.evaluate(() => localStorage.removeItem('rgn-estado')); await p.goto(BASE + '#/'); await p.reload(); await p.waitForTimeout(500);
  const urlRF = await p.evaluate(() => window.APP.urlSobre(window.APP.cfg().familias.find(f => f.id === 'rf')));
  await p.goto(BASE + urlRF.slice(urlRF.indexOf('#'))); await p.waitForTimeout(700);
  await boton(p, 'Aceptamos'); await foto(p, 'descifradora');
  await cerrarTodo(p);
  const rutaRF = (await estado(p)).fam.r;
  const codRF = await p.evaluate(r => r.map(l => window.APP.cod.lugar('rf', l)), rutaRF);
  for (let k = 0; k < 3; k++) {
    await p.goto(BASE + '#/q/' + codRF[k]); await p.waitForTimeout(600); await cerrarTodo(p);
    await p.goto(BASE + '#/juego'); await p.waitForTimeout(300); await p.fill('#respuesta', resp[k]); await p.click('#form-reto button'); await p.waitForTimeout(600); await cerrarTodo(p);
  }
  await p.goto(BASE + '#/juego'); await p.waitForTimeout(500);
  await p.locator('.experto-btn').scrollIntoViewIfNeeded(); await foto(p, 'experto-boton');
  await p.click('#btn-experto'); await p.waitForTimeout(400); await p.locator('.pergamino.experto').scrollIntoViewIfNeeded(); await foto(p, 'experto');

  // ---------- 4) organizador ----------
  await p.goto(BASE + '#/'); await p.evaluate(() => sessionStorage.setItem('rgn-pin', 'ok'));
  await p.goto(BASE + '#/org'); await p.waitForTimeout(800); await foto(p, 'org-panel');
  await p.locator('.grid-imprimir').first().scrollIntoViewIfNeeded(); await foto(p, 'org-imprimir');
  await p.goto(BASE + '#/imprimir/pistas?todas=0'); await p.waitForTimeout(900); await foto(p, 'org-vista-impresion');
  await p.goto(BASE + '#/prueba'); await p.waitForTimeout(700); await foto(p, 'org-prueba');
  await p.locator('.checklist').first().scrollIntoViewIfNeeded(); await foto(p, 'org-lista');
  await p.click('[data-prueba="af"]'); await p.waitForTimeout(600); await cerrarTodo(p); await p.waitForTimeout(3300);
  await p.click('#barra-prueba'); await p.waitForTimeout(500); await foto(p, 'org-simular');
  await cerrarTodo(p);
  // ayuda del organizador desde el celular de una familia
  await p.evaluate(() => sessionStorage.removeItem('rgn-modo-prueba')); await p.goto(BASE + '#/'); await p.reload(); await p.waitForTimeout(500);
  await p.goto(BASE + '#/juego'); await p.waitForTimeout(500);
  await p.locator('[data-sos]').first().scrollIntoViewIfNeeded(); await p.locator('[data-sos]').first().click(); await p.waitForTimeout(400);
  await foto(p, 'org-sos-pin');
  await p.fill('#pide-texto', window_pin()); await p.keyboard.press('Enter'); await p.waitForTimeout(500); await foto(p, 'org-sos');
  await cerrarTodo(p);

  fs.writeFileSync(path.join(OUT, 'capturas.json'), JSON.stringify(capturas, null, 1));
  await b.close();
  console.log('listo:', Object.keys(capturas).length, 'capturas');
})();
function window_pin() { return /pinOrganizador:\s*'(\d+)'/.exec(DATA)[1]; }
