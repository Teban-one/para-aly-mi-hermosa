/* Lo que se ve antes de que cambies nada. Lo que edites en la página se guarda aparte (contenido.json). */
const BASE = {
  v: 1,
  modificado: 0,
  medios: {},
  textos: {
    'portada.sub': 'Hoy el día completo es tuyo.',
    'ventanas.t': 'Buenos días, Aly',
    'ventanas.s': 'Abre las ventanas, una por una.',
    'correo.t': 'Llegó algo para ti',
    'correo.s': 'Toca el sobre.',
    'suya': '',
    'sobre.para': 'Para Aly',
    'sobre.dir': 'Donde quiera que estés',
    'carta': 'Aly:\n\nQuise regalarte un día entero, de los que no se acaban. Por eso en esta página amanece cada vez que tú quieras.\n\nSi te fijas, el sol que la recorre eres tú. Sale contigo, cruza el cielo contigo, y cuando se hace de noche no se va: se queda encendido.\n\nGuarda esta carta. Ábrela otra vez cuando se te olvide lo mucho que te quiero.',
    'carta.firma': 'Con todo mi amor',
    'jardin.t': 'Un jardín que crece contigo',
    'jardin.s': 'Cada flor guarda algo que me gusta de ti. Y si tocas la tierra, siembras otra.',
    'tendedero.t': 'Recuerdos secándose al sol',
    'tendedero.s': 'Para que no se arrugue ninguno.',
    'mesa.t': 'La mesa de los recortes',
    'mesa.s': 'Todo lo que no cupo en ningún otro lado.',
    'feria.t': 'Otra vuelta contigo',
    'feria.s': 'La rueda gira alrededor de ti, claro.',
    'arco.t': 'Un arco para los dos',
    'arco.s': 'Con flores, piano y todo.',
    'mar.t': 'Para cuando la necesites',
    'mar.s': 'Abre la botella que te haga falta hoy.',
    'radio.t': 'Ponle play',
    'radio.s': 'Esta cinta solo suena para ti.',
    'cinta': 'Para Aly, lado A',
    'cine.t': 'Función de noche',
    'cine.s': 'Elige un boleto y dale play.',
    'once.t': '11:11',
    'once.s': 'Pide un deseo.',
    'estrellas.t': 'Tu nombre ya estaba en el cielo',
    'estrellas.s': 'Las estrellas que más brillan guardan una fecha.',
    'final.t': 'Buenas noches, Aly',
    'final.s': 'Mañana el sol sale otra vez, y otra vez será por ti.'
  },
  flores: [
    'Tu risa, que siempre llega antes que tú.',
    'Cómo haces que un día normal se sienta especial.',
    'La calma que me das sin darte cuenta.',
    'Que contigo hasta el silencio es plática.',
    'Tu manera de mirar las cosas.',
    'Lo valiente que eres, incluso cuando no lo notas.',
    'Que el mundo contigo tiene más color.',
    'Tus abrazos, que arreglan casi todo.',
    'Que seas exactamente tú.'
  ],
  botellas: [
    { cuando: 'estés triste', texto: 'Respira. Lo que hoy pesa no va a pesar siempre. Y mientras se pasa, aquí estoy, contigo.' },
    { cuando: 'no puedas dormir', texto: 'Cierra los ojos y piensa en este mar. Cada ola trae algo bueno que todavía no te pasa. Cuéntalas.' },
    { cuando: 'me extrañes', texto: 'Yo también te estoy extrañando. Ponte una canción de las nuestras y ya estamos en el mismo lugar.' },
    { cuando: 'dudes de ti', texto: 'Mira todo lo que ya pudiste. Si te vieras como yo te veo, no te cabría la duda.' },
    { cuando: 'estés feliz', texto: 'Quédate ahí un ratito más. Y luego cuéntamelo todo, con detalles.' }
  ],
  canciones: [{ t: '', a: '', url: '' }, { t: '', a: '', url: '' }, { t: '', a: '', url: '' }, { t: '', a: '', url: '' }, { t: '', a: '', url: '' }],
  estrellas: [
    { fecha: '', titulo: '', texto: '' },
    { fecha: '', titulo: '', texto: '' },
    { fecha: '', titulo: 'El día que te conocí', texto: 'Ese día el cielo se veía igual que siempre. El que cambió fui yo.' },
    { fecha: '', titulo: '', texto: '' },
    { fecha: '', titulo: '', texto: '' },
    { fecha: '', titulo: '', texto: '' },
    { fecha: '', titulo: 'Hoy', texto: 'Porque estás leyendo esto, y eso ya lo hace un buen día.' },
    { fecha: '', titulo: '', texto: '' },
    { fecha: '', titulo: '', texto: '' },
    { fecha: '', titulo: '', texto: '' },
    { fecha: '', titulo: 'Lo que falta', texto: 'Las mejores fechas todavía no tienen número. Aquí les guardo su lugar.' },
    { fecha: '', titulo: '', texto: '' }
  ],
  frases: ['Hola, Aly.', 'Siempre a juego.', 'Dale, que falta mucho día.'],
  fechas: { inicio: '', vuelta: '' },
  videos: [{ fecha: '', titulo: '', texto: '' }],
  hojas: [
    [
      { id: 'a1', t: 'corte', forma: 'helecho', c: '#1D3FBB', x: 24, y: 63, w: 40, r: -12 },
      { id: 'a2', t: 'corte', forma: 'flor', c: '#EE3B24', x: 72, y: 25, w: 44, r: 10 },
      { id: 'a3', t: 'corte', forma: 'ave', c: '#F2A81D', x: 74, y: 80, w: 34, r: -8 },
      { id: 'a4', t: 'corte', forma: 'estrella', c: '#F58FB0', x: 20, y: 16, w: 22, r: 12 },
      { id: 'a5', t: 'texto', txt: 'Aquí cabe\ntodo lo\nnuestro', c: '#14163A', x: 66, y: 54, w: 56, s: 10.5, r: -4 }
    ],
    [
      { id: 'b1', t: 'corte', forma: 'alga', c: '#1E8A4C', x: 78, y: 66, w: 42, r: 10 },
      { id: 'b2', t: 'corte', forma: 'mariposa', c: '#C92B6B', x: 30, y: 24, w: 44, r: -14 },
      { id: 'b3', t: 'corte', forma: 'corazon', c: '#EE3B24', x: 31, y: 76, w: 34, r: 8 },
      { id: 'b4', t: 'corte', forma: 'margarita', c: '#FFD23F', x: 80, y: 17, w: 26, r: 0 },
      { id: 'b5', t: 'texto', txt: 'y lo que\nsigue', c: '#1D3FBB', x: 42, y: 50, w: 56, s: 12, r: 5 }
    ]
  ]
};
