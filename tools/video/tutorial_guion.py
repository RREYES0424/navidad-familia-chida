# -*- coding: utf-8 -*-
"""
Guion de los videos tutoriales.
Cada escena: dict(id, tipo='portada'|'paso', num, titulo, bullets, frases=[...])
Cada frase: dict(voz='N'|'T', texto, cap=captura, hl=[cajas a resaltar], tap=caja donde se toca)
Las capturas y sus cajas salen de tutorial-capturas.js (datos de ejemplo).
"""

def F(texto, cap=None, hl=None, tap=None, voz='N'):
    return dict(voz=voz, texto=texto, cap=cap, hl=hl or [], tap=tap)

FAMILIAS = [
    dict(id='portada', tipo='portada', titulo='Cómo usar la app', sub='El Gran Robo de Navidad · tutorial para las familias', frases=[
        F('¡Hola, familias! En este video les enseñamos a usar la app del Gran Robo de Navidad. Es muy fácil.'),
        F('¡Je, je, je! Aunque les enseñen… ¡no me van a atrapar!', voz='T'),
    ]),
    dict(id='abrir', num=1, titulo='Abran la app', bullets=['📱 Un solo celular por familia', '🌐 rreyes0424.github.io/navidad-familia-chida'], frases=[
        F('Abran la página del juego en un solo celular por familia: el celular oficial.', cap='inicio'),
        F('En la pantalla de inicio pueden ver la historia, y escanear su sobre de misión.', cap='inicio', hl=['historia', 'sobre']),
    ]),
    dict(id='sobre', num=2, titulo='Escaneen su sobre', bullets=['📷 Toquen «Escanear Sobre de Misión»', '✅ Permitan usar la cámara', '🎯 Apunten al código del sobre'], frases=[
        F('Para empezar, toquen «Escanear Sobre de Misión».', cap='inicio', hl=['sobre'], tap='sobre'),
        F('Si el celular pide permiso para usar la cámara, toquen «Permitir». Luego apunten al código de su sobre.', cap='escaner-sobre', hl=['mira']),
        F('¡Listo! Tilín los saluda, y les deja su primer reto.', cap='bienvenida', hl=['modal']),
    ]),
    dict(id='pantalla', num=3, titulo='La pantalla del juego', bullets=['⏱️ Tiempo y 🔔 comodines', '🔵 En qué pista van (son 7)', '🔐 Los números del candado (son 4)', '📜 La pista dice dónde buscar'], frases=[
        F('Esta es la pantalla de su familia.', cap='juego', hl=['panel']),
        F('Arriba ven el tiempo, sus comodines, y las estrellas de Ana Sofía.', cap='juego', hl=['datos']),
        F('Los círculos dicen en qué pista van, y el candado guarda los números que van ganando.', cap='juego', hl=['progreso', 'candado']),
        F('Abajo está la pista: un acertijo que les dice en qué lugar de la casa buscar.', cap='juego', hl=['pergamino']),
    ]),
    dict(id='buscar', num=4, titulo='Busquen y escaneen', bullets=['🎨 Sólo tarjetas de SU color', '📷 «Escanear tarjeta»', '⌨️ O escriban el código de 4 letras'], frases=[
        F('Vayan a ese lugar y busquen una tarjeta del color de su familia. Cuando la encuentren, toquen «Escanear tarjeta».', cap='juego-abajo', hl=['escanear'], tap='escanear'),
        F('Apunten la cámara al código de la tarjeta.', cap='escaner-tarjeta', hl=['mira']),
        F('Si la cámara no lo lee, escriban el código de cuatro letras que viene en la tarjeta, y toquen OK.', cap='escaner-manual', hl=['manual']),
        F('¡Encontraron la pista! Ahora Tilín les pone un reto.', cap='pista-encontrada', hl=['modal']),
    ]),
    dict(id='reto', num=5, titulo='Resuelvan el reto', bullets=['✍️ Escriban y toquen «Responder»', '🔤 Mayúsculas y acentos no importan', '🔁 Pueden intentar muchas veces', '🔢 4 retos dan números del candado'], frases=[
        F('Escriban su respuesta y toquen «Responder». No importa si usan mayúsculas o acentos.', cap='reto', hl=['respuesta']),
        F('Si se equivocan, no pasa nada: pueden intentar las veces que quieran.', cap='reto-mal', hl=['aviso']),
        F('¡Correcto! Y la app les da la siguiente pista.', cap='reto-bien', hl=['modal']),
        F('Algunos retos les regalan un número del candado. En total son cuatro números.', cap='digito', hl=['digito']),
    ]),
    dict(id='kit', num=6, titulo='El Kit del Detective', bullets=['🎡 Rueda: mensajes cifrados', '🔣 Alfabeto: dibujitos secretos', '🔔 Cascabeles: puntos y rayas', '✉️ También viene impreso en su sobre'], frases=[
        F('Algunas pistas vienen en clave secreta.', cap='pista-cifrada', hl=['cifra']),
        F('Para descifrarlas, abran el Kit del Detective. La Rueda del Duende es para los mensajes cifrados: pongan la clave, escriban el mensaje, y toquen «Descifrar».', cap='kit-rueda', hl=['clave', 'tira']),
        F('El Alfabeto del Duende es para los mensajes con dibujitos: comparen cada símbolo con la tabla.', cap='kit-alfabeto', hl=['glifos']),
        F('Y los Cascabeles son para los mensajes de puntos y rayas. El mismo kit viene impreso en su sobre.', cap='kit-morse', hl=['morse']),
    ]),
    dict(id='ayuda', num=7, titulo='Comodines y ayuda', bullets=['🔔 3 comodines por familia', '1º comodín: una pista', '2º comodín: la respuesta', '🆘 Ayuda del organizador'], frases=[
        F('¿Se atoraron? Usen un comodín. Tienen tres.', cap='comodin-pregunta', hl=['modal']),
        F('El primer comodín les da una pista, y el segundo, la respuesta.', cap='comodin-pista', hl=['ayudaTexto']),
        F('Y si algo falla, por ejemplo si se perdió una tarjeta, llamen al organizador: tiene un botón de ayuda especial.', cap='boton-ayuda', hl=['sos']),
    ]),
    dict(id='cuidado', num=8, titulo='¡Cuidado con Tilín!', bullets=['🪤 Hay pistas falsas', '🥶 Congelados 1 minuto + castigo', '🎨 Tarjetas de otro color: no se tocan', '⏳ Si todavía no toca: déjenla'], frases=[
        F('¡Cuidado! Tilín escondió pistas falsas. Si escanean una, quedan congelados un minuto… y les toca un castigo chistoso.', cap='trampa', hl=['congelado']),
        F('¡Je, je, je! ¡Cayeron en mi trampa!', cap='trampa', hl=['castigo'], voz='T'),
        F('Si encuentran una tarjeta de otro color, no la muevan: es de otra familia.', cap='otra-familia', hl=['modal']),
        F('Y si encuentran una de su color que todavía no toca, déjenla donde estaba.', cap='adelantada', hl=['modal']),
    ]),
    dict(id='especiales', num=9, titulo='Ana Sofía y Gaby', bullets=['⭐ Misiones de la Agente Ana Sofía', '🔐 Reto Experto de la Descifradora Gaby', '🔔 Cada una gana 1 comodín extra'], frases=[
        F('En la familia de Ana Sofía, la Agente Especial tiene sus propias misiones. Toquen «Escuchar» para que se las lean.', cap='mision-agente', hl=['audio']),
        F('Y Gaby, la Descifradora Oficial, tiene un Reto Experto que se abre en la pista tres.', cap='experto', hl=['experto']),
        F('¡Las dos le pueden ganar un comodín extra a su familia!', cap='descifradora', hl=['modal']),
    ]),
    dict(id='cofre', num=10, titulo='¡Al cofre!', bullets=['🔐 Con los 4 números, abran SU candado', '✅ Toquen «Ya abrimos nuestro candado»', '🗝️ Ana Sofía abre el último', '🎬 Adentro hay un último código'], frases=[
        F('Cuando terminen las siete pistas, tendrán el código completo de su candado.', cap='codigo-completo', hl=['candadoGrande']),
        F('Corran al Cofre Encantado, abran el candado de su color, y toquen «Ya abrimos nuestro candado».', cap='abrir-candado', hl=['btnCandado'], tap='btnCandado'),
        F('Cuando todos los candados estén abiertos, Ana Sofía usará la Llave Dorada… y dentro del cofre habrá un último código, ¡con una sorpresa!', cap='final', hl=['video']),
    ]),
    dict(id='cierre', tipo='portada', titulo='¡A jugar!', sub='Un celular por familia · lean bien las pistas · ¡no se dejen engañar!', frases=[
        F('¡Eso es todo! Recuerden: un celular por familia, lean bien las pistas… y no se dejen engañar.'),
        F('¡Je, je, je! ¡A ver si pueden atraparme!', voz='T'),
        F('¡Mucha suerte, familias!'),
    ]),
]

ORGANIZADOR = [
    dict(id='portada', tipo='portada', titulo='Tutorial del organizador', sub='El Gran Robo de Navidad · sólo para quien organiza', frases=[
        F('Este video es sólo para el organizador del juego.'),
    ]),
    dict(id='panel', num=1, titulo='Panel del organizador', bullets=['🔑 «Organizador» + tu PIN', '👪 Familias y candados', '📍 Los 7 escondites', '⚠️ Si ya imprimiste, no cambies nada'], frases=[
        F('Toca «Organizador», al final de la pantalla de inicio, y escribe tu PIN.', cap='org-panel'),
        F('En el panel ves las familias, los códigos de los candados, la Agente y la Descifradora, y los siete escondites.', cap='org-panel', hl=['orgFam']),
        F('Si ya imprimiste tus hojas, no cambies nada aquí: todo tiene que coincidir con lo impreso.', cap='org-panel', hl=['orgFam']),
    ]),
    dict(id='imprimir', num=2, titulo='Imprimir', bullets=['🖨️ Cualquier hoja, cuando quieras', '📱 Desde el mismo celular de los escondites', '📄 Tamaño carta, escala 100%'], frases=[
        F('En la sección «Imprimir» puedes volver a imprimir cualquier hoja. Hazlo desde el mismo celular donde configuraste los escondites.', cap='org-imprimir', hl=['imprimir']),
        F('Se abre la vista de impresión: toca «Imprimir» o «Guardar PDF», en tamaño carta.', cap='org-vista-impresion'),
    ]),
    dict(id='prueba', num=3, titulo='Modo prueba', bullets=['🧪 Juega como cualquier familia', '🃏 Sin tarjetas', '🛡️ No afecta la partida real', '☑️ Lista para palomear'], frases=[
        F('Con el Modo prueba puedes jugar como cualquier familia, sin tarjetas, y sin afectar la partida real.', cap='org-prueba', hl=['familiaBtn']),
        F('El botón «Simular» finge que escaneas la tarjeta correcta, una trampa, un regalo o el código final… y hasta pone las respuestas.', cap='org-simular', hl=['opsPrueba']),
        F('Y aquí tienes una lista para ir palomeando todo lo que pruebes.', cap='org-lista', hl=['checklist']),
    ]),
    dict(id='sos', num=4, titulo='Ayuda del organizador', bullets=['🆘 En el celular de la familia', '🔑 Pide tu PIN cada vez', '✅ Tarjeta perdida, reto difícil o congelados', '🔔 No gasta comodines'], frases=[
        F('El día del juego, si una familia se atora, toca «Ayuda del organizador» en su celular.', cap='boton-ayuda', hl=['sos'], tap='sos'),
        F('Escribe tu PIN. Sin él, las familias no lo pueden usar.', cap='org-sos-pin', hl=['modal']),
        F('Puedes dar por encontrada una tarjeta perdida, mostrar o resolver un reto, o quitar un congelamiento. ¡Y no gasta comodines!', cap='org-sos', hl=['modal']),
    ]),
    dict(id='cierre', tipo='portada', titulo='¡Todo listo!', sub='Que se diviertan atrapando a Tilín', frases=[
        F('¡Listo! Con esto tienes todo bajo control. ¡Que se diviertan!'),
    ]),
]
