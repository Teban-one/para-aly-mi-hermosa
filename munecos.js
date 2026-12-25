/* Dos muñecos de papel que cambian de ropa, siempre a juego, en cada hora del día. */
const M = (() => {
  const p = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
  const PIEL = '#F4C6A0', MARRON = '#6E3B22', NOCHE = '#241B22';
  const CORONA = 'M28,21L24,2Q31,8 37,11L49,-6L62,11Q69,7 76,1L72,21Q50,25 28,21Z';

  const gorros = {
    corona: () => p(CORONA, C.amarillo) + p('M28,21L27,15Q50,19 73,15L72,21Q50,25 28,21Z', C.ocre) + `<circle cx="49" cy="8" r="3.4" fill="${C.bermellon}"/><circle cx="35" cy="14" r="2" fill="${C.magenta}"/><circle cx="64" cy="14" r="2" fill="${C.magenta}"/>`,
    dormir: c => p('M27,24Q30,2 54,0Q82,2 92,34Q80,22 71,24Z', c) + p('M25,20L74,18 75,26 26,28Z', C.crema) + `<circle cx="92" cy="36" r="6" fill="${C.crema}"/>`,
    santa: () => p('M27,24Q30,0 56,-1Q84,2 94,30Q80,19 71,24Z', C.bermellon) + p('M24,18L75,16 76,27 25,29Z', '#fff') + `<circle cx="94" cy="32" r="7" fill="#fff"/>`,
    paja: () => p('M30,20Q33,1 50,0Q68,1 71,20Z', C.ocre) + p('M29,15L71,15 72,21 28,21Z', C.bermellon) + p('M6,23Q50,8 95,22Q50,33 6,23Z', C.amarillo),
    perrito: () => p('M27,20Q8,20 9,50Q12,61 21,54Q29,42 31,24Z', '#FFF0B3') + p('M73,20Q92,20 91,50Q88,61 79,54Q71,42 69,24Z', '#FFF0B3') + p('M23,20Q24,3 50,2Q77,3 77,20Q50,27 23,20Z', '#8A4B26') + `<circle cx="50" cy="1" r="3.5" fill="#8A4B26"/>`,
    marinero: () => p('M30,21L25,8Q50,-1 76,8L70,21Q50,25 30,21Z', '#fff') + p('M29,16L71,16 70,22Q50,26 30,22Z', C.cobalto),
    boina: c => p('M22,20Q18,5 48,3Q80,4 79,17Q50,26 22,20Z', c) + `<circle cx="47" cy="3" r="3" fill="${c}"/>`,
    velo: () => p('M29,18Q10,52 2,122Q14,128 25,119Q22,66 33,30ZM71,18Q90,52 98,122Q86,128 75,119Q78,66 67,30Z', '#fff', 'opacity=".86"') + [[31, 19, C.rosa], [40, 14, '#fff'], [50, 12, C.magenta], [60, 14, '#fff'], [69, 19, C.rosa]].map(([x, y, c]) => `<path d="${F.flor(x, 5)}" fill="${c}" transform="translate(${x} ${y}) scale(.17)"/><circle cx="${x}" cy="${y}" r="1.8" fill="${C.ocre}"/>`).join(''),
    lazo: c => p('M50,12Q36,-1 31,6Q29,15 50,13Q70,17 70,7Q65,0 50,12Z', c)
  };
  const detalles = {
    estrella: c => p('M50,66L54,76 65,77 56,84 59,95 50,89 41,95 44,84 35,77 46,76Z', c),
    corazon: c => `<path d="${F.formas.corazon().d}" fill="${c}" transform="translate(38 67) scale(.24)"/>`,
    lunares: c => [[36, 66], [50, 74], [64, 66], [37, 85], [64, 86], [50, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${c}"/>`).join(''),
    rayas: c => [64, 76, 88, 99].map(y => p(`M29,${y}L72,${y - 1} 72,${y + 4} 29,${y + 5}Z`, c)).join(''),
    peto: c => p('M35,74L66,73 71,106 29,106ZM34,57L41,57 42,76 36,76ZM60,57L66,57 65,76 59,76Z', c),
    gala: c => p('M42,57L58,57 50,84Z', C.crema) + p('M50,66Q41,59 39,63Q39,70 50,67Q61,70 61,63Q59,59 50,66Z', c),
    santa: () => p('M46,57L54,57 54,94 46,94Z', '#fff') + p('M28,92L72,91 72,99 28,100Z', C.tinta) + p('M45,91L56,91 56,101 45,101Z', C.amarillo)
  };
  const cabeza = (o, dormido) => p('M31,22Q50,16 69,21Q74,39 69,56Q50,61 31,57Q26,39 31,22Z', o.piel || PIEL) +
    `<path d="M36,41Q41,${dormido ? 47 : 46} 46,41M55,41Q60,46 65,41" fill="none" stroke="${C.tinta}" stroke-width="2.4" stroke-linecap="round"/><circle cx="35" cy="48" r="4" fill="${C.coral}" opacity=".65"/><circle cx="66" cy="48" r="4" fill="${C.coral}" opacity=".65"/><path d="M46,50Q50.5,54 55,50" fill="none" stroke="${C.tinta}" stroke-width="2.1" stroke-linecap="round"/>` +
    (o.largo ? p('M26,46Q22,13 50,12Q79,13 74,47Q71,33 62,27Q50,35 39,27Q29,33 26,46Z', o.pelo) : p('M25,41L21,29 28,27 23,15 35,16 37,6 48,12 58,5 63,13 75,12 71,23 80,28 73,33 75,42Q70,34 65,31L59,36 54,29 46,36 41,29 34,35Q29,35 25,41Z', o.pelo));

  function persona(o, ba, bb, clase) {
    const pierna = o.pierna || o.torso, brazo = (x, g, e) => `<g transform="rotate(${g} ${x + 8} 62)">${p(`M${x},58L${x + 17},57 ${x + 17},93 ${x + 1},94Z`, o.manga || o.torso)}${p(`M${x + 1},93L${x + 17},92 ${x + 16},105 ${x + 1},105Z`, o.piel || PIEL)}</g>`;
    return `<g class="${clase}">${o.largo ? p('M25,34Q22,12 50,12Q79,12 76,36L84,111Q67,119 50,115Q33,119 16,110Z', o.pelo) : ''}${brazo(11, ba)}${brazo(72, bb)}
      ${p('M30,102L49,102 49,151 29,152Z', o.falda ? o.media || C.crema : pierna)}${p('M51,102L71,101 72,151 52,151Z', o.falda ? o.media || C.crema : pierna)}${p('M28,146L49,145 49,157 27,157ZM52,145L72,145 74,157 52,157Z', o.zapato || C.tinta)}
      ${p('M29,57L71,56 73,106 28,107Z', o.torso)}${o.falda ? p('M29,93L72,92 84,121Q67,127 50,122Q33,127 17,121Z', o.falda) : ''}${o.det ? detalles[o.det](o.cdet || C.crema) : ''}
      ${cabeza(o)}${o.gorro ? gorros[o.gorro](o.cgorro || C.rosa) : ''}</g>`;
  }

  const ella = o => ({ largo: true, pelo: MARRON, ...o }), el = o => ({ pelo: NOCHE, ...o });
  const trajes = {
    firma: [ella({ torso: C.bermellon, falda: '#C42B17', det: 'estrella', cdet: C.amarillo, gorro: 'corona' }), el({ torso: C.azul, pierna: '#1B2F8E', det: 'corazon', cdet: C.crema })],
    pijama: [ella({ torso: C.rosa, det: 'lunares', gorro: 'dormir', cgorro: C.lila, zapato: C.magenta }), el({ torso: C.cielo, det: 'lunares', gorro: 'dormir', cgorro: C.cobalto, zapato: C.cobalto })],
    correo: [ella({ torso: C.crema, det: 'rayas', cdet: C.bermellon, falda: C.cobalto, gorro: 'boina', cgorro: C.bermellon }), el({ torso: C.crema, det: 'rayas', cdet: C.cobalto, pierna: C.cobalto, gorro: 'boina', cgorro: C.cobalto })],
    jardin: [ella({ torso: C.crema, det: 'peto', cdet: C.magenta, falda: C.magenta, gorro: 'paja' }), el({ torso: C.crema, det: 'peto', cdet: C.cobalto, pierna: C.cobalto, gorro: 'paja' })],
    perritos: [ella({ torso: '#FFE58A', falda: '#8A4B26', det: 'gala', cdet: '#A3223E', gorro: 'perrito' }), el({ torso: '#FFE58A', pierna: '#8A4B26', det: 'corazon', cdet: '#8A4B26', gorro: 'perrito' })],
    blanco: [ella({ pelo: '#F5F1FA', torso: '#fff', falda: '#DDD5EA', det: 'corazon', cdet: C.bermellon, zapato: '#A79DBB' }), el({ pelo: '#F5F1FA', torso: '#fff', pierna: '#B9AFCB', det: 'corazon', cdet: C.bermellon, zapato: '#8C81A3' })],
    marineros: [ella({ torso: '#fff', det: 'rayas', cdet: C.azul, falda: C.cobalto, gorro: 'marinero' }), el({ torso: '#fff', det: 'rayas', cdet: C.azul, pierna: C.cobalto, gorro: 'marinero' })],
    gala: [ella({ pelo: '#9A1B33', torso: '#C22443', falda: '#8E1230', det: 'gala', cdet: C.tinta, gorro: 'lazo', cgorro: C.amarillo }), el({ pelo: '#9A1B33', torso: '#C22443', pierna: '#8E1230', det: 'gala', cdet: C.tinta })],
    novios: [ella({ torso: '#fff', falda: '#FFF6FA', det: 'corazon', cdet: C.rosa, gorro: 'velo', zapato: C.rosa }), el({ torso: C.tinta, pierna: C.tinta, det: 'gala', cdet: C.bermellon, zapato: '#000' })],
    noche: [ella({ torso: C.lila, falda: '#6B43B8', det: 'estrella', cdet: C.amarillo, gorro: 'corona' }), el({ torso: C.lila, pierna: '#6B43B8', det: 'estrella', cdet: C.amarillo })],
    santa: [ella({ torso: C.bermellon, falda: '#C42B17', det: 'santa', gorro: 'santa' }), el({ torso: C.bermellon, pierna: '#C42B17', det: 'santa', gorro: 'santa' })]
  };

  // La pareja de la mano. pos y cel: [x en %, abajo en vh, alto en vh] en computadora y en celular.
  function pareja(traje, pos, cel, { i = 3, extra = '', brazo = 16, clase = '' } = {}) {
    const [a, b] = trajes[traje], [x, y, h] = pos, [mx, my, mh] = cel;
    return `<button type="button" class="capa pareja toca ${clase}" data-pareja aria-label="Saludar a los muñecos" style="--i:${i};--x:${x}%;--b:calc(var(--v)*${y});--h:calc(var(--v)*${h});--mx:${mx}%;--mb:calc(var(--v)*${my});--mh:calc(var(--v)*${mh})"><svg viewBox="-8 -14 196 174" aria-hidden="true">${persona(a, brazo, -20, 'ella')}<g transform="translate(80 0)">${persona(b, 20, -brazo, 'el')}</g>${extra}</svg><span class="globo"></span></button>`;
  }

  // Un cuarto visto desde afuera, con alguien dormido y el teléfono en llamada.
  function cuarto(cual, pared, cobija, dibujo) {
    const o = trajes.pijama[cual], z = F.azar(cual + 40), en = cual ? 74 : 226;
    let deco = ''; for (let i = 0; i < 9; i++) deco += `<path d="${dibujo}" fill="${C.crema}" opacity=".85" transform="translate(${36 + i % 5 * 56 + (i > 4 ? 26 : 0)} ${i > 4 ? 222 : 194}) rotate(${z() * 40 - 20 | 0}) scale(.15)"/>`;
    return `<svg viewBox="0 0 320 290" aria-hidden="true"><path d="M4,8L314,3 317,268 6,272Z" fill="${C.crema}"/><path d="M20,24L300,20 301,250 22,254Z" fill="${pared}"/>
      <path d="${F.estrella(cual + 61)}" fill="${C.amarillo}" transform="translate(${cual ? 236 : 84} 62) scale(.3)"/><path d="${F.estrella(cual + 71)}" fill="${C.crema}" transform="translate(${cual ? 196 : 124} 46) scale(.15)"/>
      <path d="M58,112Q160,78 262,112L266,200 54,200Z" fill="${cual ? '#12276F' : '#7A1230'}"/><path d="M66,140Q160,112 254,140Q264,172 252,200L68,200Q56,170 66,140Z" fill="${C.crema}"/>
      <g class="respira"><g transform="translate(${cual ? 118 : 104} 88) rotate(${cual ? 7 : -7} 50 50) scale(1.75) translate(-12 -8)">${o.largo ? p('M25,34Q22,12 50,12Q79,12 76,36L82,74Q66,80 50,77Q33,80 18,74Z', o.pelo) : ''}${cabeza(o, true)}</g>
      <path d="M20,188Q60,168 104,184Q160,166 214,184Q262,168 302,186L301,250 22,254Z" fill="${cobija}"/>${deco}</g>
      <g transform="translate(${en} 158) rotate(${cual ? -14 : 14})"><rect class="brillo" x="-24" y="-32" width="48" height="64" rx="14" fill="${C.lila}" opacity=".5"/><path d="M-13,-22L13,-23 14,21 -13,22Z" fill="${C.tinta}"/><path d="M-10,-18L10,-19 11,17 -10,18Z" fill="#F3E9FF"/><path d="${F.formas.corazon().d}" fill="#8B44C9" transform="translate(-7 -8) scale(.14)"/></g>
      <path d="M20,24L66,22Q58,96 22,132ZM300,20L254,22Q262,94 300,130Z" fill="${cobija}"/><path d="M0,250L320,246 320,274Q160,280 0,276Z" fill="${C.ocre}"/>
      <g class="zetas" fill="${C.crema}" font-family="Caprasimo,serif"><text x="${cual ? 92 : 214}" y="96" font-size="24">z</text><text x="${cual ? 74 : 232}" y="76" font-size="18">z</text><text x="${cual ? 62 : 246}" y="60" font-size="13">z</text></g></svg>`;
  }

  // Los dos vistos de espaldas, en el coche del autocinema.
  const coche = () => `<svg viewBox="0 0 420 210" aria-hidden="true"><path d="M96,96Q100,40 210,38Q322,40 326,96Z" fill="#0A0A30" opacity=".35"/>
      <g class="juntos"><path d="M128,120Q120,34 164,32Q208,34 202,120Z" fill="${MARRON}"/><path d="${CORONA}" fill="${C.amarillo}" transform="translate(121 22) rotate(-6 50 10) scale(.84)"/></g><g class="juntos dos"><path d="M210,122L204,72 214,66 209,50 223,52 228,38 243,46 257,36 264,49 279,48 275,63 286,70 280,122Z" fill="${NOCHE}"/></g>
      <path d="M58,112Q210,92 364,110Q398,118 402,152L396,188 24,190 18,152Q24,118 58,112Z" fill="${C.bermellon}"/><path d="M84,122Q210,106 338,120L330,142 92,144Z" fill="#B92413"/><path d="M34,140Q52,134 66,142L62,160 34,160ZM356,142Q370,134 388,140L388,160 360,160Z" fill="${C.amarillo}"/>
      <path d="M160,152L262,150 264,178 158,180Z" fill="${C.crema}"/><path d="${F.formas.corazon().d}" fill="#8B44C9" transform="translate(199 153) scale(.23)"/><path d="M12,176L408,174 404,194 16,196Z" fill="${C.crema}"/><path d="M46,194L108,194 104,209 50,209ZM312,194L374,194 370,209 316,209Z" fill="${C.tinta}"/></svg>`;

  const guitarra = () => `<svg viewBox="0 0 130 330" aria-hidden="true"><path d="M50,8L82,6 86,48 74,56 58,57 46,50Z" fill="#5A2C18"/>${[[42, 16], [41, 29], [40, 42], [88, 14], [89, 27], [90, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${C.crema}"/>`).join('')}<path d="M58,50L74,50 76,180 56,180Z" fill="#7B4022"/>
      <path d="M66,150Q100,144 106,172Q108,192 98,204Q122,222 122,262Q120,316 66,318Q10,318 8,262Q8,222 33,204Q22,190 26,172Q32,145 66,150Z" fill="${C.ocre}"/><path d="M66,162Q92,157 96,176Q97,192 85,206Q110,226 110,262Q108,305 66,306Q22,306 20,262Q20,226 46,206Q34,190 37,176Q42,158 66,162Z" fill="#FFC24B"/>
      <circle cx="66" cy="216" r="21" fill="#5A2C18"/><path d="M44,274L89,273 90,284 43,285Z" fill="#5A2C18"/><path d="${F.flor(8, 6)}" fill="${C.rosa}" transform="translate(96 288) scale(.28)"/><path d="${F.formas.corazon().d}" fill="${C.bermellon}" transform="translate(24 236) scale(.2)"/>
      <g class="cuerdas-g" stroke="${C.crema}" stroke-width="1.5">${[58, 61.2, 64.4, 67.6, 70.8, 74].map((x, i) => `<path style="--n:${i}" d="M${x},22L${x},279"/>`).join('')}</g></svg>`;

  // Piano de cola, visto de lado.
  const piano = () => `<svg viewBox="0 0 330 250" aria-hidden="true"><path d="M74,112Q150,10 316,6Q300,70 262,112Z" fill="#0E1030"/><path d="M92,108Q160,28 298,20Q284,70 252,108Z" fill="#8A4B26"/><path d="M196,112L262,34 266,37 204,114Z" fill="${C.ocre}"/><path d="M20,112L306,106Q318,128 300,152L22,158Z" fill="${C.tinta}"/><path d="M8,136L96,133 96,150 8,154Z" fill="${C.crema}"/><g class="teclas">${[0, 1, 2, 3, 4, 5].map(i => `<path style="--n:${i}" d="M${17 + i * 13},135L${24 + i * 13},135 ${24 + i * 13},145 ${17 + i * 13},145Z" fill="${C.tinta}"/>`).join('')}</g><path d="M2,150L104,146 104,160 2,164Z" fill="#0E1030"/><path d="M40,158L58,157 54,238 46,238ZM240,152L260,152 256,236 247,236ZM148,155L164,155 160,232 152,232Z" fill="${C.tinta}"/><path d="M58,80L104,72 108,108 60,112Z" fill="${C.crema}"/><path d="M68,88L96,84M69,97L98,93" stroke="${C.bermellon}" stroke-width="3" stroke-linecap="round"/><path d="${F.flor(41, 6)}" fill="${C.rosa}" transform="translate(286 104) scale(.34)"/><path d="${F.flor(43, 6)}" fill="${C.magenta}" transform="translate(262 100) scale(.26)"/></svg>`;

  const corona = `<svg viewBox="20 -12 60 40" aria-hidden="true">${gorros.corona()}</svg>`;
  return { pareja, cuarto, coche, guitarra, piano, corona };
})();
