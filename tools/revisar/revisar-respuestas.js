/*
  Prueba que cada reto acepte las respuestas como las escribiría una persona
  (mayúsculas, acentos, "12 años", "1ro de enero"…) y rechace las equivocadas.
  Uso: node tools/revisar/revisar-respuestas.js [URL]
*/
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://localhost:8765/';
const SI = {
  duendes: ['3', 'Tres', '3 minutos', ' 3 ', 'tres minutos', '3 min', 'son 3', '3.'],
  hoyo: ['hoyo', 'Un hoyo', 'agujero', 'un hueco', 'hueco', 'el agujero', 'Un Hoyo!'],
  morse: ['RENO', 'Reno', 'un reno', 'reno.'],
  picos: ['7', 'siete', '7 picos', 'Siete picos'],
  regalos: ['9', 'nueve', '9 rojos', '9 regalos rojos', 'son 9'],
  esponja: ['esponja', 'Una esponja', 'la esponja', 'ESPONJA'],
  anteayer: ['1 de enero', '1 de Enero', 'primero de enero', '1ro de enero', '1° de enero', 'el 1 de enero', 'enero 1', '01/01', '1/1', 'Año nuevo', 'el primero de enero'],
  calcetines: ['3', 'tres', '3 calcetines'],
  pera: ['pera', 'La pera', 'PERA', 'una pera'],
  cesar: ['campana', 'Campana', 'CAMPANA', 'la campana'],
  posadas: ['9', 'nueve', '9 posadas', 'son 9 posadas'],
  nochebuena: ['48', 'cuarenta y ocho', '48 flores'],
  peine: ['peine', 'un peine', 'El peine'],
  reloj: ['00:25', '0:25', '12:25', '12:25 am', '12:25 a.m.', '00 25', 'las 12:25', '0025', '00:25 hrs', '12.25', '00.25'],
  familia: ['7', 'siete', '7 hijos', 'son 7'],
  silencio: ['silencio', 'el silencio', 'Silencio'],
  simbolos: ['tamal', 'Tamal', 'tamales', 'un tamal', 'TAMAL'],
  pais: ['México', 'mexico', 'de México', 'MEXICO', 'Mexico.', 'de mexico'],
  fibonacci: ['21', 'veintiuno', '21 esferas', 'veintiún'],
  villancico: ['noche de paz', 'Noche de Paz', 'noche de paz, noche de amor', 'Noche de paz!'],
  reyes: ['27', 'veintisiete', '27.'],
  kilo: ['igual', 'pesan lo mismo', 'lo mismo', 'ninguno', 'los dos pesan igual', 'Pesan igual', 'ninguno, pesan igual'],
  platano: ['plátano', 'platano', 'el plátano', 'Banana', 'un plátano'],
  anagrama: ['posada', 'posadas', 'Las posadas', 'POSADA'],
  patas: ['16', 'dieciséis', 'dieciseis', '16 patas', 'diez y seis'],
  espejo: ['piñata', 'pinata', 'Piñata', 'la piñata', 'PIÑATA'],
  aguacate: ['aguacate', 'Aguacate', 'el aguacate', 'un aguacate'],
  edad: ['12', 'doce', '12 años', 'tiene 12', '12 anos'],
  'experto-rf': ['nochebuena', 'Noche Buena', 'NOCHEBUENA', 'la nochebuena', 'noche buena'],
  'experto-af': ['tejocote', 'tejocotes', 'Tejocote', 'el tejocote'],
  'experto-fx': ['4', 'cuatro', '4 regalos', 'Tilín envolvió 4'],
  'experto-rm': ['ponche', 'Ponche', 'el ponche']
};
const NO = {
  duendes: ['300', '100', '1', '3 o 300'], picos: ['5', '9'], regalos: ['5', '14'], reloj: ['00:10', '23:20', '12:10'],
  edad: ['15', '30'], kilo: ['algodón', 'clavos', 'el de clavos'], anteayer: ['31 de diciembre', '2 de enero'], familia: ['6', '5'],
  pais: ['España'], cesar: ['campo'], 'experto-fx': ['2', '10'], patas: ['10', '12'], hoyo: ['hoy']
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto(BASE); await p.waitForTimeout(800);
  const r = await p.evaluate(({ SI, NO }) => {
    const J = window.JUEGO, ok = window.APP.respuestaOk, out = { mal: [], total: 0 };
    const reto = id => id.startsWith('experto-') ? J.retosExpertos[id.slice(8)] : J.retos[id];
    for (const [id, vs] of Object.entries(SI)) for (const v of vs) { out.total++; if (!ok(reto(id), v)) out.mal.push(`NO ACEPTA «${v}» en ${id}`); }
    for (const [id, vs] of Object.entries(NO)) for (const v of vs) { out.total++; if (ok(reto(id), v)) out.mal.push(`ACEPTA MAL «${v}» en ${id}`); }
    // todos los retos del juego tienen pruebas
    const faltan = Object.keys(J.retos).filter(k => !SI[k]).concat(Object.keys(J.retosExpertos).map(k => 'experto-' + k).filter(k => !SI[k]));
    if (faltan.length) out.mal.push('sin pruebas: ' + faltan.join(', '));
    return out;
  }, { SI, NO });
  console.log(`${r.total - r.mal.length} de ${r.total} casos bien`);
  r.mal.forEach(m => console.log('  ✗ ' + m));
  await b.close();
})();
