/* Datos de EJEMPLO para grabar el tutorial sin revelar el juego real.
   Se agregan al final de data.js sólo durante las capturas (nunca en la página publicada). */
(function () {
  const J = window.JUEGO;
  J.familias = [
    { id: 'rm', nombre: 'Ejemplo', color: '#3a6ea5', colorNombre: 'Azul', icono: 'copo', codigo: '1225', agente: 'Ana Sofía', activa: true, offset: 0 },
    { id: 'rf', nombre: 'Muestra', color: '#1b998b', colorNombre: 'Verde', icono: 'arbol', codigo: '2412', descifradora: 'Gaby', activa: true, offset: 2 },
    { id: 'af', nombre: 'Prueba', color: '#e0a100', colorNombre: 'Dorada', icono: 'campana', codigo: '3112', activa: true, offset: 4 },
    { id: 'fx', nombre: 'Familia Invitada', color: '#d7263d', colorNombre: 'Roja', icono: 'estrella', codigo: '0601', activa: false, offset: 6 }
  ];
  // escondites que NO se usan en el juego real
  J.rutaPorDefecto = ['tele', 'tapete', 'tendedero', 'cereal', 'almohada', 'nacimiento', 'escoba'];
  Object.assign(J.retos, {
    d1: { titulo: 'Adivinanza de ejemplo', texto: 'Tengo agujas pero no coso, y marco las horas sin descanso. ¿Qué soy?', respuestas: ['reloj', 'un reloj', 'el reloj'], pista: 'Está en la pared o en la muñeca.', explica: '¡El reloj!' },
    d2: { titulo: 'Cuenta de ejemplo', texto: '¿Cuántas patas tienen 2 arañas?', respuestas: ['16', 'dieciseis'], pista: 'Una araña tiene 8 patas.', explica: '2 × 8 = 16.' },
    d3: { titulo: 'Cascabel de ejemplo', tipo: 'morse', palabra: 'SOL', texto: 'Mensaje de ejemplo con el cascabel de Tilín. ¿Qué palabra dice?', respuestas: ['sol', 'el sol'], pista: 'Usen la tabla de cascabeles.', explica: '¡SOL!' },
    d4: { titulo: 'Trivia de ejemplo', texto: '¿Cuántos días tiene una semana?', respuestas: ['7', 'siete'], pista: 'De lunes a domingo.', explica: '¡7 días!' },
    d5: { titulo: 'Rueda de ejemplo', tipo: 'cesar', palabra: 'ESTRELLA', clave: 3, texto: 'Mensaje de ejemplo cifrado con la Rueda del Duende (clave 3).', respuestas: ['estrella'], pista: 'Regresen cada letra 3 lugares.', explica: '¡ESTRELLA!' },
    d6: { titulo: 'Símbolos de ejemplo', tipo: 'simbolos', palabra: 'NIEVE', texto: 'Mensaje de ejemplo con el Alfabeto del Duende.', respuestas: ['nieve'], pista: 'Comparen con la tabla.', explica: '¡NIEVE!' },
    d7: { titulo: 'Acertijo de ejemplo', texto: 'Si tengo 3 manzanas y me como 1, ¿cuántas me quedan?', respuestas: ['2', 'dos'], pista: 'Resta 3 menos 1.', explica: '¡2 manzanas!' }
  });
  const demo = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'];
  J.retosPorFamilia = { rm: demo, rf: demo, af: demo, fx: demo };
  J.retosExpertos = {
    rf: { titulo: 'Doble cifrado (ejemplo)', tipo: 'doble', palabra: 'GALLETA', clave: 2, texto: 'Reto Experto de ejemplo: primero el Alfabeto y luego la Rueda (clave 2).', respuestas: ['galleta'], pista: 'Ejemplo.', explica: '¡GALLETA!' },
    af: { titulo: 'Reto Experto de ejemplo', texto: '¿Cuánto es 5 + 5?', respuestas: ['10'], pista: 'Ejemplo.', explica: '10.' },
    fx: { titulo: 'Reto Experto de ejemplo', texto: '¿Cuánto es 5 + 5?', respuestas: ['10'], pista: 'Ejemplo.', explica: '10.' },
    rm: { titulo: 'Reto Experto de ejemplo', texto: '¿Cuánto es 5 + 5?', respuestas: ['10'], pista: 'Ejemplo.', explica: '10.' }
  };
})();
