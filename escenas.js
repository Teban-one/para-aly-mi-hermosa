/* Las catorce horas del día. Cada escena: su cielo, dónde va el sol y su decorado. */

// Texto editable, hueco de foto y encabezado: las tres piezas que se repiten.
const txt = (k, tag = 'p', cls = '', ph = 'Escribe aquí') => `<${tag} class="${cls}" data-t="${k}" data-ph="${ph}"></${tag}>`;
const foto = (slot, nombre, semilla, cls = '') => `<div class="foto ${cls}" data-foto="${slot}" data-nombre="${nombre}" data-semilla="${semilla}"></div>`;
const titulo = (k, cls = '') => `<header class="tit ${cls}">${txt(k + '.t', 'h2')}${txt(k + '.s')}</header>`;
const veces = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

// cielo: [fondo, anillo grande … anillo chico]. sol: x%, y%, tamaño. sm: lo mismo en celular.
const HORAS = [
  {
    id: 'portada', h: '6:00', m: 'a. m.', nombre: 'Amanece', tinta: 'crema',
    cielo: ['#2B3A8F', '#7A4FA8', '#DE5C8C', '#FF8F66', '#FFC857'], astro: '#EE3B24', sol: [50, 28, 1.08], sm: [50, 31, 1.62],
    html: () => {
      const letra = (d, color, adorno, i) => `<button type="button" class="letra toca" style="--i:${i}" aria-label="Lanzar papelitos"><svg viewBox="-2 -2 104 124" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="#0A0A30" opacity=".22" transform="translate(3,3)" fill-rule="evenodd"/><path d="${d}" fill="${color}" fill-rule="evenodd"/>${adorno}</svg></button>`;
      const a = (s, c, x, y, e, g) => `<path d="${F.alga(s, { lobulos: 3, ancho: 46, alto: 74 }).d}" fill="${c}" transform="translate(${x} ${y}) rotate(${g}) scale(${e})"/>`;
      return F.colina(4, '#C92B6B', 40, 90, 0) +
        F.planta(21, C.rosa, 3, 22, 34, -8, 1) + F.planta(8, C.ocre, 13, 20, 22, 9, 2, { lobulos: 4 }) +
        F.planta(33, C.bermellon, 88, 22, 36, 8, 1, { lobulos: 6 }) + F.planta(15, C.rosa, 80, 20, 20, -10, 2, { lobulos: 4 }) +
        `<h1 class="nombre" aria-label="Aly">
          ${letra('M6,119Q24,58 40,5Q53,1 67,3Q84,60 98,116Q85,121 72,119Q69,105 65,92Q51,95 38,94Q35,107 32,120Q19,121 6,119ZM45,71Q53,73 60,70Q56,52 52,35Q48,53 45,71Z', C.amarillo, a(5, C.bermellon, 21, 114, .34, 12) + a(9, C.ocre, 84, 113, .32, -12), 0)}
          ${letra('M9,4Q23,0 38,3Q35,47 36,90Q61,86 87,88Q91,103 87,118Q48,122 8,119Q12,60 9,4Z', C.crema, a(3, C.cobalto, 22, 78, .72, 2) + a(17, C.coral, 74, 115, .3, 80), 1)}
          ${letra('M2,5Q17,0 32,3Q42,24 51,45Q60,23 69,3Q83,1 98,7Q82,39 64,70Q63,95 66,118Q51,122 36,119Q39,94 37,71Q21,38 2,5Z', C.rosa, a(6, C.magenta, 51, 116, .5, 0) + a(11, C.crema, 21, 33, .26, -28), 2)}
        </h1>` +
        F.colina(9, C.cobalto, 27, 70, 2) + F.planta(12, C.verde, 6, 6, 20, 6, 3) + F.planta(27, C.lima, 93, 5, 23, -6, 3) +
        F.colina(14, '#122A8C', 19, 50, 3) +
        M.pareja('firma', [54, 27.2, 16], [55, 29.5, 9.5], { i: 7, clase: 'en-letra' }) +
        `<div class="arranque">${txt('portada.sub', 'p', 'lema')}<button type="button" class="papel-btn" data-ir="1">Empezar el día</button></div>`;
    }
  },
  {
    id: 'ventanas', h: '8:00', m: 'a. m.', nombre: 'Las ventanas', tinta: 'tinta',
    cielo: ['#7CC7DE', '#A5DBDC', '#CDEBD6', '#F1EFBE', '#FFE07A'], astro: '#FFB81C', sol: [12, 25, .78], sm: [84, 12, .9],
    html: () => F.colina(22, C.verde, 34, 80, 0) + F.planta(41, C.hoja, 2, 18, 40, -4, 1) + F.planta(42, C.cobalto, 91, 16, 46, 5, 1, { lobulos: 7 }) +
      titulo('ventanas', 'm-izq') +
      `<div class="capa casa" style="--i:1"><svg class="techo" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0,120L44,34Q92,10 140,28Q200,44 262,24Q330,6 400,26Q470,42 540,22Q610,6 684,26Q750,42 818,24Q890,8 958,32L1000,120Z" fill="${C.cobalto}"/><path d="M20,120Q60,72 100,118Q140,70 180,118Q220,72 260,118Q300,70 340,118Q380,72 420,118Q460,70 500,118Q540,72 580,118Q620,70 660,118Q700,72 740,118Q780,70 820,118Q860,72 900,118Q940,70 980,120Z" fill="#3E63DC"/></svg>
        ${M.pareja('pijama', [73, 0, 14], [73, 0, 8.5], { i: 5, clase: 'en-techo' })}
        <div class="fachada">${veces(6, i => `<div class="ventana" style="--c:${[C.cobalto, C.hoja, C.ocre, C.magenta, C.azul, C.hoja][i]};--c2:${[C.cielo, '#FFB08F', C.crema, C.rosa, C.crema, C.amarillo][i]}">
          <div class="vano">${foto('ventana' + i, 'la ventana ' + (i + 1), 10 + i)}<button type="button" class="postigos toca" aria-label="Abrir la ventana ${i + 1}"><i></i><i></i></button></div>
          <div class="maceta">${veces(5, j => F.svg(F.alga(i * 7 + j, { lobulos: 3, ancho: 60, alto: 80 }), [C.hoja, C.verde, C.rosa, C.lima, C.hoja][(i + j) % 5], 'aria-hidden="true"'))}</div>
          ${txt('ventana' + i, 'p', 'repisa', 'Ponle nombre')}</div>`)}</div></div>` +
      F.colina(25, C.hoja, 9.5, 40, 2)
  },
  {
    id: 'correo', h: '10:00', m: 'a. m.', nombre: 'La carta', tinta: 'tinta',
    cielo: ['#3FA7E3', '#6BBDEB', '#97D1EF', '#C6E6EC', '#FBF1C4'], astro: '#FFC21A', sol: [17, 24, .85], sm: [16, 12, .9],
    html: () => F.colina(51, C.lima, 36, 90, 0) + F.planta(52, C.bermellon, 4, 20, 44, -6, 1, { lobulos: 6 }) + F.planta(57, C.hoja, 88, 20, 48, 6, 1, { lobulos: 7 }) + F.planta(58, C.rosa, 79, 18, 24, -8, 2, { lobulos: 4 }) +
      `<div class="aves" aria-hidden="true">${veces(3, i => `<span style="--n:${i}">${F.recorte('ave', [C.crema, C.cobalto, C.crema][i])}</span>`)}</div>` +
      titulo('correo', 'm-izq') + F.colina(55, C.verde, 22, 70, 2) + M.pareja('correo', [13, 9, 25], [19, 9.5, 15]) +
      `<div class="suya">${foto('cartasuya', 'su carta', 29)}${txt('suya', 'p', 'pie', 'Una carta suya')}</div>` +
      `<div class="correo"><div class="sobre toca" role="button" tabindex="0" aria-label="Abrir la carta">
          <div class="borde"></div>
          <svg class="solapa" viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true"><path d="M0,0L600,0L322,236Q300,254 278,236Z" fill="#0A0A30" opacity=".16" transform="translate(0,7)"/><path d="M0,0L600,0L322,232Q300,250 278,232Z" fill="#FFE9B8"/></svg>
          <span class="sello" aria-hidden="true">${F.svg({ d: F.flor(77, 9, 30, 46, .7), vb: '-50 -50 100 100' }, C.bermellon)}<b>A</b></span>
          <div class="estampilla">${foto('estampilla', 'la estampilla', 23)}</div>
          <div class="direccion">${txt('sobre.para')}${txt('sobre.dir')}</div>
        </div>
        <article class="carta" data-libre><div class="orla" aria-hidden="true">${veces(7, i => F.recorte(['flor', 'hoja', 'margarita', 'corazon', 'flor', 'hoja', 'estrella'][i], [C.bermellon, C.hoja, C.ocre, C.magenta, C.azul, C.verde, C.rosa][i]))}</div>
          ${txt('carta', 'div', 'cuerpo', 'Escribe aquí tu carta')}${txt('carta.firma', 'p', 'despedida')}${txt('carta.nombre', 'p', 'firma', 'Tu nombre')}
          <button type="button" class="papel-btn chico" data-cerrar-carta>Guardar en el sobre</button></article></div>`
  },
  {
    id: 'jardin', h: '12:00', m: 'mediodía', nombre: 'El jardín', tinta: 'tinta',
    cielo: ['#1766CF', '#2A83E4', '#4FA3EC', '#86C6F2', '#FFE993'], astro: '#FFD23F', sol: [50, 18, .62], sm: [50, 13, .8],
    html: () => `<header class="tit cen bajo">${txt('jardin.t', 'h2')}<div class="cartel" id="cartel" aria-live="polite"></div></header>
      ${F.colina(61, C.lima, 47, 60, 0)}${F.colina(62, C.verde, 36, 60, 1)}${F.colina(63, C.hoja, 24, 50, 2)}
      <div id="tierra" class="toca" aria-hidden="true"></div><div id="flores"></div>
      ${M.pareja('jardin', [11, 9.5, 27], [20, 8.5, 15], { extra: `<g class="gigante"><path d="M163,98Q178,20 168,-62L176,-62Q188,24 173,99Z" fill="#6B1E6E"/><path d="${F.flor(31, 9, 20, 47, .4)}" fill="${C.magenta}" transform="translate(172 -84) scale(1.75 1.35)"/><path d="${F.flor(37, 7, 10, 26, .4)}" fill="#8B2FA8" transform="translate(172 -92) scale(1.7)"/><path d="${F.blob(4, 7, 9, .3)}" fill="${C.amarillo}" transform="translate(172 -92) scale(1.7)"/></g>`, brazo: -26 })}
      <div class="solo-edita acciones"><button type="button" class="papel-btn chico" id="plantar">Plantar otra flor</button><button type="button" class="papel-btn chico claro" id="arrancar">Quitar esta flor</button></div>`
  },
  {
    id: 'tendedero', h: '2:00', m: 'p. m.', nombre: 'El tendedero', tinta: 'tinta',
    cielo: ['#45B5C4', '#79CBC9', '#A9DDCB', '#DCEBC0', '#FFE48A'], astro: '#FFC21A', sol: [80, 20, .8], sm: [84, 12, .9],
    html: () => F.colina(71, '#F5B73C', 34, 90, 0) + F.planta(72, C.hoja, 1, 14, 34, -5, 1) + F.planta(75, C.magenta, 94, 14, 30, 6, 1) + F.colina(73, C.coral, 21, 60, 1) +
      titulo('tendedero', 'izq m-izq') +
      `${veces(2, k => `<div class="cuerdas ${k ? 'fuera' : ''}">${veces(2, g => `<div class="cuerda"><svg viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0,4Q150,60 300,4" fill="none" stroke="#FFF6E0" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>
        ${veces(3, j => { const i = k * 6 + g * 3 + j, q = i % 6; return `<div class="colgado" style="--x:${[17, 50, 83][j]};--y:${[.47, .77, .47][j]};--r:${[-3, 2, 4, -2, 3, -4][q]}deg;--n:${q}"><i class="pinza" style="background:${[C.bermellon, C.cobalto, C.hoja, C.magenta, C.ocre, C.azul][q]}"></i>${foto('tendedero' + i, 'la foto ' + (i + 1), 30 + i)}${txt('tendedero' + i, 'p', 'pie', 'Escribe algo')}</div>`; })}</div>`)}</div>`)}<button type="button" class="papel-btn chico" id="tanda">Colgar otra tanda</button>` +
      F.colina(74, C.bermellon, 13, 50, 2) + F.planta(76, C.amarillo, 38, 3, 14, 5, 3, { lobulos: 3 }) + F.planta(77, C.rosa, 62, 2, 17, -7, 3, { lobulos: 4 }) + M.pareja('perritos', [50, 8, 20], [25, 8, 10.5])
  },
  {
    id: 'mesa', h: '4:00', m: 'p. m.', nombre: 'Los recortes', tinta: 'tinta',
    cielo: ['#F2A81D', '#F7BC45', '#FACD6B', '#FCDD92', '#FFF0C2'], astro: '#FF8A2B', sol: [85, 15, .56], sm: [84, 13, .8],
    html: () => {
      const z = F.azar(88), n = ['alga', 'flor', 'hoja', 'gota', 'estrella', 'margarita', 'nube', 'luna'];
      const sobras = [[2, 34], [10, 62], [3, 82], [17, 88], [91, 46], [84, 66], [94, 80], [80, 90], [13, 30], [88, 32]];
      return `<div class="sobras" aria-hidden="true">${sobras.map(([x, y], i) => `<span class="capa" style="left:${x}%;top:${y}%;--g:${z() * 360 | 0}deg;--i:${i % 4}">${F.recorte(n[i % 8], VIVOS[(i * 3) % 8])}</span>`).join('')}</div>` +
        titulo('mesa', 'izq m-izq') + `<div class="mesa"><div class="hojas" data-libre></div>
        <div class="pasahojas"><button type="button" data-pasa="-1" aria-label="Hojas anteriores"><svg viewBox="0 0 40 30" aria-hidden="true"><path d="M2,15L18,2 17,11 38,10 37,20 17,20 19,28Z" fill="currentColor"/></svg></button><p aria-live="polite"></p><button type="button" data-pasa="1" aria-label="Más hojas"><svg viewBox="0 0 40 30" aria-hidden="true"><path d="M38,15L22,2 23,11 2,10 3,20 23,20 21,28Z" fill="currentColor"/></svg></button></div>
        <div class="solo-edita mesa-barra"><div class="fila" data-libre>
          <button type="button" data-m="foto">Foto</button><button type="button" data-m="texto">Texto</button><button type="button" data-m="recortes" aria-expanded="false">Recortes</button><button type="button" data-m="pincel" aria-pressed="false">Pincel</button><button type="button" data-m="deshacer">Borrar trazo</button><button type="button" data-m="hoja">Otra hoja</button><button type="button" data-m="quitarhoja">Quitar hoja</button>
          <span class="colores">${['tinta', 'cobalto', 'azul', 'hoja', 'lima', 'amarillo', 'ocre', 'bermellon', 'magenta', 'rosa', 'crema'].map(k => `<button type="button" data-color="${C[k]}" style="background:${C[k]}" aria-label="Color ${k}"></button>`).join('')}</span></div>
          <div class="fila bandeja" data-libre hidden>${Object.keys(F.formas).map(k => `<button type="button" data-forma="${k}" aria-label="Poner ${k}">${F.recorte(k, C.cobalto)}</button>`).join('')}</div></div></div>`;
    }
  },
  {
    id: 'feria', h: '5:30', m: 'p. m.', nombre: 'La feria', tinta: 'crema',
    cielo: ['#A32659', '#D43C49', '#F0652F', '#F99A32', '#FFCB4F'], astro: '#FFE9A8', sol: [62, 46, .72], sm: [50, 50, 1],
    html: () => {
      const rad = g => g * Math.PI / 180, P = (r, g) => `${(Math.cos(rad(g)) * r).toFixed(1)},${(Math.sin(rad(g)) * r).toFixed(1)}`;
      const gajos = veces(8, i => `<path d="M${P(66, i * 45 + 3)}L${P(150, i * 45 + 3)}A150,150 0 0 1 ${P(150, i * 45 + 42)}L${P(66, i * 45 + 42)}A66,66 0 0 0 ${P(66, i * 45 + 3)}Z" fill="${['#7B3FB5', '#A66BDB'][i % 2]}" opacity=".95"/>`);
      const focos = veces(24, i => `<circle r="4" cx="${P(150, i * 15).split(',')[0]}" cy="${P(150, i * 15).split(',')[1]}" fill="${i % 2 ? C.amarillo : C.crema}"/>`);
      const carpa = (x, w, h, c1, c2, i) => `<svg class="capa carpa" style="left:${x}%;width:calc(var(--v)*${w});height:calc(var(--v)*${h});--i:${i}" viewBox="0 0 200 180" preserveAspectRatio="none" aria-hidden="true"><path d="M100,8L104,8 104,22 128,15 104,30 104,34 194,92 188,180 12,180 6,92 98,34Z" fill="${c1}"/><path d="M101,34L70,92 76,180 48,180 38,92ZM101,34L132,92 124,180 152,180 164,92Z" fill="${c2}"/><path d="M6,92Q18,110 38,92Q54,112 70,92Q100,114 132,92Q148,112 164,92Q182,110 194,92L190,84 10,84Z" fill="${C.crema}"/></svg>`;
      return F.colina(81, C.magenta, 30, 80, 0) + carpa(3, 32, 36, C.cobalto, C.cielo, 1) + carpa(24, 22, 25, C.hoja, C.amarillo, 1) + carpa(86, 26, 29, C.bermellon, C.rosa, 1) +
        titulo('feria', 'izq m-cen') +
        `<div class="rueda"><svg class="patas" viewBox="-100 0 200 200" preserveAspectRatio="none" aria-hidden="true"><path d="M-30,0L-12,0 -52,200 -76,200ZM12,0L30,0 76,200 52,200Z" fill="${C.tinta}"/></svg>
          <div class="giro"><svg viewBox="-160 -160 320 320" aria-hidden="true"><circle r="150" fill="none" stroke="${C.crema}" stroke-width="7"/><circle r="66" fill="none" stroke="${C.crema}" stroke-width="7"/>${gajos}${focos}</svg>
          ${veces(8, i => `<div class="cabina ${i % 2 ? 'azul' : 'roja'}" style="--a:${i * 45}deg"><div class="derecha"><svg class="toldo" viewBox="0 0 100 34" aria-hidden="true"><path d="M50,0Q92,6 98,24Q90,36 82,25Q74,37 66,25Q58,37 50,25Q42,37 34,25Q26,37 18,25Q10,36 2,24Q8,6 50,0Z" fill="${[C.bermellon, C.azul][i % 2]}"/></svg>${foto('feria' + i, 'la cabina ' + (i + 1), 50 + i)}</div></div>`)}</div><div class="cubo" aria-hidden="true"><div class="corona">${M.corona}</div></div></div>` +
        F.colina(83, '#7A1748', 17, 50, 2) + F.planta(84, C.ocre, 46, 5, 16, -5, 3, { lobulos: 4 }) + F.planta(86, C.coral, 80, 4, 20, 6, 3) +
        M.pareja('blanco', [24, 8.5, 26], [24, 8, 14], { brazo: 40, extra: `<g class="globito"><path d="M18,88Q2,50 6,18" fill="none" stroke="${C.crema}" stroke-width="1.6"/><path d="M6,-14Q24,-12 23,4Q20,18 7,20Q-8,17 -9,3Q-8,-12 6,-14Z" fill="${C.verde}"/></g>` });
    }
  },
  {
    id: 'arco', h: '6:15', m: 'p. m.', nombre: 'El arco de flores', tinta: 'tinta',
    cielo: ['#E9779C', '#F191A8', '#F7B0B2', '#FBCDB8', '#FFE7BD'], astro: '#FFF6E0', sol: [50, 44, .8], sm: [50, 40, 1.02],
    html: () => {
      const z = F.azar(67), PETALO = ['#F58FB0', '#FBC9D6', '#EC6A97', '#FFF6E0'];
      const arbol = (x, h, g, i) => `<svg class="capa arbol" style="left:${x}%;--h:calc(var(--v)*${h});--i:${i}" viewBox="0 0 300 400" aria-hidden="true"><path d="M138,400Q150,300 136,214L96,160 108,152 142,190 146,120 158,120 160,196 206,146 216,156 168,226Q170,310 184,400Z" fill="#6E3B22"/>${[[84, 128, 74, 0], [214, 122, 78, 2], [150, 74, 84, 1], [110, 178, 50, 1], [200, 186, 48, 0]].map(([a, b, r, k], j) => `<path d="${F.blob(g + j, 11, r, .26)}" fill="${PETALO[k]}" transform="translate(${a} ${b})"/>`).join('')}${veces(9, j => `<path d="${F.flor(g + 20 + j, 5, 14, 46)}" fill="${PETALO[j % 2 ? 3 : 2]}" transform="translate(${50 + z() * 200 | 0} ${40 + z() * 150 | 0}) scale(${(.16 + z() * .1).toFixed(2)})"/>`)}</svg>`;
      const puntos = [...veces(8, i => `${28},${452 - i * 32};`).split(';'), ...veces(13, i => { const a = Math.PI + i * Math.PI / 12; return `${(200 + Math.cos(a) * 172).toFixed(0)},${(200 + Math.sin(a) * 172).toFixed(0)};`; }).split(';'), ...veces(8, i => `${372},${228 + i * 32};`).split(';')].filter(Boolean).map(p => p.split(',').map(Number));
      const verde = puntos.map(([x, y], i) => `<path d="${F.formas.hoja().d}" fill="${[C.hoja, C.verde, C.lima][i % 3]}" transform="translate(${x} ${y}) rotate(${z() * 360 | 0}) scale(.44) translate(-50 -50)"/>`).join('');
      const flores = puntos.map(([x, y], i) => `<path d="${F.flor(300 + i, 5 + i % 3, 18, 46)}" fill="${PETALO[i % 4]}" transform="translate(${(x + z() * 16 - 8).toFixed(0)} ${(y + z() * 12 - 6).toFixed(0)}) scale(${(.42 + z() * .2).toFixed(2)})"/><circle cx="${x}" cy="${y}" r="4.5" fill="${C.ocre}"/>`).join('');
      return `<div class="petalos" aria-hidden="true">${veces(16, i => `<i style="--x:${(z() * 100).toFixed(1)}%;--n:${i};--t:${(8 + z() * 7).toFixed(1)}s;--c:${PETALO[i % 4]}"></i>`)}</div>` +
        F.colina(151, '#F7A8B8', 38, 80, 0) + arbol(6, 66, 400, 1) + arbol(94, 72, 430, 1) + F.colina(152, '#8FCB7A', 22, 60, 1) + titulo('arco', 'cen') +
        `<svg class="capa arco" style="--i:2" viewBox="0 0 400 470" aria-hidden="true"><path d="M16,470L16,200A184,184 0 0 1 384,200L384,470 358,470 358,202A158,158 0 0 0 42,202L42,470Z" fill="${C.crema}"/>${verde}${flores}</svg>` +
        `<svg class="capa camino" style="--i:2" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M150,2Q200,-3 250,2L372,100 28,100Z" fill="#C92B6B"/><path d="M160,4Q200,0 240,4L346,100 54,100Z" fill="#EC6A97"/></svg>` +
        M.pareja('novios', [50, 11.5, 24], [50, 33.5, 13], { i: 4 }) +
        veces(2, i => `<div class="retrato r${i}">${foto('arco' + i, 'el retrato ' + (i + 1), 90 + i)}${txt('arco' + i, 'p', 'pie', 'Escribe algo')}</div>`) +
        `<button type="button" class="capa piano toca" style="--i:4" aria-label="Tocar el piano">${M.piano()}</button>` + F.planta(153, C.rosa, 36, 3, 13, -7, 4, { lobulos: 4 }) + F.planta(154, C.magenta, 65, 3, 15, 6, 4, { lobulos: 4 });
    }
  },
  {
    id: 'mar', h: '7:00', m: 'p. m.', nombre: 'El mar', tinta: 'tinta',
    cielo: ['#43277D', '#7C2F8C', '#C23F7E', '#EE6A5C', '#FFAE5A'], astro: '#EE3B24', sol: [55, 29, .95], sm: [50, 37, 1.25],
    html: () => {
      const ola = (i, color, alto, amp, t) => {
        let d = `M0,${amp}`; for (let x = 0; x < 2880; x += 180) d += `Q${x + 45},${-amp * .5} ${x + 90},${amp} T${x + 180},${amp}`;
        return `<div class="capa ola" style="height:calc(var(--v)*${alto});--i:${i};--t:${t}s"><svg viewBox="0 0 2880 300" preserveAspectRatio="none" aria-hidden="true"><path d="${d}L2880,300L0,300Z" fill="#0A0A30" opacity=".16" transform="translate(0,-7)"/><path d="${d}L2880,300L0,300Z" fill="${color}"/></svg></div>`;
      };
      const bot = i => `<button type="button" class="botella toca" data-botella="${i}" style="--n:${i}"><svg viewBox="0 0 70 160" aria-hidden="true"><path d="M26,14L44,14 44,46Q64,58 64,84L62,148Q35,158 8,148L6,84Q6,58 26,46Z" fill="${[C.verde, C.cielo, C.rosa, C.lima, C.lila][i]}"/><path d="M24,2L46,3 45,18 25,17Z" fill="${C.ocre}"/><path d="M20,72L50,68 53,134 22,138Z" fill="${C.crema}"/><path d="M27,82L45,80M27,94L46,92M28,106L44,104" stroke="${C.bermellon}" stroke-width="4" stroke-linecap="round"/><path d="M12,82Q12,66 22,58L25,62Q18,70 18,84L18,120L13,120Z" fill="#fff" opacity=".55"/></svg><span>Ábrela cuando <b></b></span></button>`;
      return titulo('mar', 'izq m-cen') + ola(0, '#5B3BB0', 60, 26, 26) +
        `<svg class="capa barco" style="--i:1" viewBox="0 0 160 130" aria-hidden="true"><path d="M78,4L83,4 83,92 78,92Z" fill="${C.tinta}"/><path d="M88,10Q134,48 142,86L88,86Z" fill="${C.crema}"/><path d="M73,22Q48,52 26,84L73,86Z" fill="${C.bermellon}"/><path d="M8,94L154,92Q142,124 112,126L46,127Q20,124 8,94Z" fill="${C.amarillo}"/></svg>` +
        M.pareja('marineros', [83, 52.4, 13], [78, 50.5, 8.5], { i: 1, clase: 'en-barco' }) + ola(1, '#3A41BE', 50, 28, 19) + `<div class="botellas arriba">${bot(0)}${bot(1)}</div>` +
        ola(2, '#2456C9', 37, 30, 23) + `<div class="botellas abajo">${bot(2)}${bot(3)}${bot(4)}</div>` +
        ola(3, '#142E93', 19, 30, 16) + F.planta(91, C.rosa, 3, 0, 27, -6, 3) + F.planta(92, C.coral, 14, 0, 17, 8, 4, { lobulos: 4 }) + F.planta(95, C.lima, 84, 0, 19, -8, 4, { lobulos: 4 }) + F.planta(94, C.rosa, 94, 0, 30, 5, 3, { lobulos: 6 });
    }
  },
  {
    id: 'radio', h: '8:30', m: 'p. m.', nombre: 'La cinta', tinta: 'crema',
    cielo: ['#171B57', '#252B7E', '#3F3E9F', '#6E57B4', '#A97AC0'], astro: '#FFF0C9', noche: true, sol: [11, 19, .7], sm: [16, 12, .9],
    html: () => {
      const carrete = x => `<g transform="translate(${x} 158)"><circle r="42" fill="${C.crema}"/><g class="carrete"><path d="${F.flor(66, 6, 20, 33, .8)}" fill="${C.cobalto}"/><circle r="11" fill="${C.crema}"/></g></g>`;
      return F.colina(101, '#5A2C86', 40, 90, 0) + F.planta(102, C.magenta, 2, 18, 42, -6, 1, { lobulos: 6 }) + F.planta(103, C.azul, 91, 18, 46, 6, 1, { lobulos: 7 }) + F.colina(104, '#33206E', 24, 60, 1) +
        titulo('radio', 'cen m-izq') +
        `<div class="radio"><div class="cinta"><svg viewBox="0 0 560 350" aria-hidden="true"><path d="M20,8L540,4Q554,6 555,22L552,330Q550,346 534,346L24,348Q8,346 7,330L5,24Q6,10 20,8Z" fill="#0A0A30" opacity=".25" transform="translate(6,8)"/><path d="M20,8L540,4Q554,6 555,22L552,330Q550,346 534,346L24,348Q8,346 7,330L5,24Q6,10 20,8Z" fill="${C.bermellon}"/><path d="M36,34L524,30 522,246 38,248Z" fill="${C.crema}"/><path d="M36,206L523,204 522,246 38,248Z" fill="${C.ocre}"/><path d="M36,226L522,225 522,246 38,248Z" fill="${C.hoja}"/><path d="M118,100L442,98 444,216 116,218Z" fill="${C.tinta}"/><path d="M226,118L334,117 335,199 225,200Z" fill="${C.lila}"/>${carrete(172)}${carrete(388)}<path d="M112,346L132,278 428,276 450,346Z" fill="#B92413"/><circle cx="170" cy="318" r="10" fill="${C.tinta}"/><circle cx="392" cy="317" r="10" fill="${C.tinta}"/></svg>${txt('cinta', 'p', 'etiqueta', 'Título de la cinta')}</div>
          <div class="controles"><button type="button" class="papel-btn" id="play">Escuchar</button><span class="solo-edita"><button type="button" class="papel-btn chico claro" id="grabar">Grabar mi voz</button><button type="button" class="papel-btn chico claro" id="subirvoz">Subir audio</button><button type="button" class="papel-btn chico claro" id="quitarvoz">Quitar audio</button></span></div>
          <p class="tiempo" id="tiempo" aria-live="polite"></p>
          <ol class="canciones" data-libre></ol></div>
          <button type="button" class="capa guitarra toca" style="--i:3" aria-label="Tocar la guitarra">${M.guitarra()}</button>` + M.pareja('gala', [9, 8, 25], [24, 8, 14], { clase: 'baila' });
    }
  },
  {
    id: 'cine', h: '9:15', m: 'p. m.', nombre: 'La función', tinta: 'crema',
    cielo: ['#160D3A', '#261457', '#3D1E78', '#5E2E97', '#8F4BB0'], astro: '#FFF3CF', noche: true, sol: [9, 21, .62], sm: [86, 11, .74],
    html: () => {
      const z = F.azar(19);
      return `<div class="polvo" aria-hidden="true">${veces(24, i => `<i style="left:${(z() * 100).toFixed(1)}%;top:${(z() * 40).toFixed(1)}%;--e:${(.25 + z() * .6).toFixed(2)};--n:${i}"></i>`)}</div>` +
        F.colina(131, '#4A1D6E', 38, 80, 0) + F.planta(132, C.magenta, 4, 22, 34, -6, 1, { lobulos: 6 }) + F.planta(133, C.azul, 95, 22, 38, 6, 1, { lobulos: 7 }) + titulo('cine', 'cen m-izq') +
        `<div class="cine"><svg class="postes" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M60,0L72,0 66,100 50,100ZM328,0L340,0 350,100 334,100Z" fill="${C.tinta}"/></svg>
          <div class="pantalla"><div class="proyecta"></div></div><div class="boletos" data-libre></div>
          <button type="button" class="papel-btn chico claro solo-edita" id="editavideo">Cambiar este video o su texto</button></div>` +
        F.colina(134, '#1F0F45', 17, 40, 2) + `<div class="capa coche" style="--i:4">${M.coche()}</div>`;
    }
  },
  {
    id: 'estrellas', h: '10:00', m: 'p. m.', nombre: 'Las estrellas', tinta: 'crema',
    cielo: ['#0A0F3A', '#0F174D', '#162062', '#1F2B78', '#2C3A90'], astro: '#FFF3CF', noche: true, sol: [88, 20, .62], sm: [85, 11, .78],
    html: () => {
      const z = F.azar(5), letra = (cls, pts, lineas, desde) => `<div class="constelacion ${cls}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${lineas}" fill="none" stroke="#FFF6E0" stroke-opacity=".6" stroke-width="2.5" stroke-dasharray="2 9" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>${pts.map(([x, y], i) => `<button type="button" class="astro toca" data-estrella="${desde + i}" style="left:${x}%;top:${y}%;--n:${desde + i}">${F.svg({ d: F.estrella(desde + i + 40), vb: '-50 -50 100 100' }, 'currentColor', 'aria-hidden="true"')}<span></span></button>`).join('')}</div>`;
      return `<div class="polvo" aria-hidden="true">${veces(46, i => `<i style="left:${(z() * 100).toFixed(1)}%;top:${(z() * 82).toFixed(1)}%;--e:${(.25 + z() * .75).toFixed(2)};--n:${i}"></i>`)}</div>` +
        titulo('estrellas', 'izq m-izq') +
        `<div class="cielo-aly">${letra('uno', [[6, 94], [27, 56], [50, 5], [73, 57], [95, 92]], 'M6,94L27,56L50,5L73,57L95,92M27,56L73,57', 0)}${letra('dos', [[14, 5], [16, 92], [90, 90]], 'M14,5L16,92L90,90', 5)}${letra('tres', [[5, 6], [50, 50], [95, 5], [52, 95]], 'M5,6L50,50L95,5M50,50L52,95', 8)}</div>` +
        F.colina(111, '#1B1258', 20, 80, 0) + F.planta(112, '#3A2C96', 4, 6, 26, -5, 1) + F.planta(113, '#3A2C96', 90, 6, 30, 6, 1, { lobulos: 6 }) + F.colina(114, '#0C0836', 12, 50, 1) + M.pareja('noche', [65.5, 9.5, 14], [22, 8.5, 10]);
    }
  },
  {
    id: 'once', h: '11:11', m: 'p. m.', nombre: 'La llamada', tinta: 'crema',
    cielo: ['#140C3C', '#24135C', '#3C1F82', '#5F35A6', '#9358C6'], astro: '#FFF3CF', noche: true, sol: [50, 46, .8], sm: [50, 56, .95],
    html: () => {
      const z = F.azar(23);
      return `<div class="polvo" aria-hidden="true">${veces(40, i => `<i style="left:${(z() * 100).toFixed(1)}%;top:${(z() * 88).toFixed(1)}%;--e:${(.25 + z() * .65).toFixed(2)};--n:${i}"></i>`)}</div>` + titulo('once', 'cen') +
        `<svg class="hilo" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="hv"><stop offset="0" stop-color="${C.bermellon}"/><stop offset=".5" stop-color="#A45BE0"/><stop offset="1" stop-color="${C.cielo}"/></linearGradient></defs><path d="M0,30C180,230 330,-40 500,100S820,230 1000,30" fill="none" stroke="url(#hv)" stroke-width="6" stroke-dasharray="3 16" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
        <div class="cuarto ella-c">${M.cuarto(0, '#A31D3D', C.bermellon, F.formas.corazon().d)}</div><div class="cuarto el-c">${M.cuarto(1, '#1B3AA3', C.azul, F.formas.estrella().d)}</div>
        <div class="llamada"><p class="linea">En llamada</p><p class="reloj" role="timer"></p><p class="desde"></p>
          <button type="button" class="papel-btn" id="colgar">Colgar</button><button type="button" class="papel-btn chico claro solo-edita" id="fechas">Cambiar fechas</button></div>` +
        F.colina(141, '#160B3C', 12, 40, 2);
    }
  },
  {
    id: 'final', h: '12:00', m: 'medianoche', nombre: 'Los farolillos', tinta: 'crema',
    cielo: ['#070A2B', '#0C123F', '#141C57', '#212C73', '#3D4797'], astro: '#FFF3CF', noche: true, sol: [50, 22, .95], sm: [50, 17, 1.3],
    html: () => {
      const z = F.azar(9), casas = veces(22, i => { const x = i * 66 - 10, h = 60 + z() * 120, w = 58 + z() * 22, y = 200 - h; let s = `<path d="M${x},200L${x + 2},${y + 20} ${x + w / 2},${y - 14} ${x + w},${y + 18} ${x + w},200Z" fill="${['#1B1F66', '#241C6B', '#2D1A62'][i % 3]}"/>`; for (let k = 0; k < 4; k++) if (z() > .35) s += `<rect x="${x + 12 + (k % 2) * (w / 2 - 6)}" y="${y + 34 + (k > 1 ? 34 : 0)}" width="13" height="17" fill="${[C.amarillo, C.ocre, C.coral][i % 3]}"/>`; return s; });
      return `<div class="polvo" aria-hidden="true">${veces(34, i => `<i style="left:${(z() * 100).toFixed(1)}%;top:${(z() * 74).toFixed(1)}%;--e:${(.25 + z() * .6).toFixed(2)};--n:${i}"></i>`)}</div>
        <div id="farolillos" aria-hidden="true"></div>` +
        titulo('final', 'cen hondo') +
        `<form class="deseo"><label for="deseo">Escribe un deseo y suéltalo</label><div><input id="deseo" maxlength="70" autocomplete="off" placeholder="Deseo que…"><button class="papel-btn">Soltar farolillo</button></div></form>` +
        `<svg class="capa pueblo" style="--i:0" viewBox="0 0 1440 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${casas}</svg>` +
        F.colina(121, '#0C0836', 13, 40, 1) + M.pareja('santa', [17, 8.5, 19], [50, 14.5, 11]) + `<button type="button" class="papel-btn chico claro otra-vez" data-ir="0">Que amanezca otra vez</button>`;
    }
  }
];

/* En celular el sol se acomoda a lo que de verdad cabe. Recibe W y H (pantalla visible), nav, arriba (muesca o barra),
   t (dónde termina el título), d (espacio libre), alto(sel) y pon(nombre, px). Devuelve [x, y, diámetro]; con corona ocupa 1.36 veces su diámetro. */
const CEL = (() => {
  const { min, max } = Math, esquina = g => { const D = max(56, min(.27 * g.W, (g.t - g.arriba - 6) / 1.36)); return [g.W - 8 - .6 * D, g.arriba + 8 + .86 * D, D]; };
  const encima = (a, b) => g => { const D = min(a * g.W, b * g.H); return [g.W / 2, g.arriba + 8 + .86 * D, D]; };
  return {
    // Con el sol en la esquina, el título aparta al menos lo que el sol necesita.
    minimo: { ventanas: 98, correo: 98, tendedero: 98, mesa: 98, cine: 98, estrellas: 98, radio: 98 },
    portada(g) {
      const ar = g.alto('.arranque'), y = g.H - g.nav - 18 - ar - .29 * g.H, D = min(.49 * g.W, (y - g.arriba - 22) / 1.36); g.pon('--ar', ar);
      return [g.W / 2, y - 12 - D / 2 - max(0, y - 22 - g.arriba - 1.36 * D) * .4, D];
    },
    ventanas: esquina, correo: esquina, tendedero: esquina, mesa: esquina, cine: esquina, estrellas: esquina,
    radio(g) { g.pon('--can', g.alto('.canciones')); return esquina(g); },
    jardin: encima(.25, .15), final: encima(.39, .2),
    feria(g) { const libre = g.d - .13 * g.H, S = min(.79 * g.W, (libre - 14) / 1.24); return [g.W / 2, g.t + 10 + .63 * S + max(0, libre - 14 - 1.24 * S) * .5, S / 2.6]; },
    arco(g) { const ra = g.alto('.retrato'), ha = min(.9 * g.W, g.d - ra - 26); g.pon('--ra', ra); g.pon('--ha', ha); return [g.W / 2, g.H - g.nav - ra - 16 - ha * .575, ha * .35]; },
    mar(g) { const D = min(.38 * g.W, (.42 * g.H - g.t - 4) / 1.36); return [g.W / 2, .42 * g.H - D / 2, D]; },
    once(g) {
      const queda = g.d - 34 - g.alto('.llamada'), cw = max(.2 * g.W, min(.46 * g.W, (queda - .27 * g.W) / .906)), abajo = g.t + 18 + cw * .906, libre = queda - cw * .906, D = max(44, min(.3 * g.W, libre / 1.36)); g.pon('--cw', cw);
      return [g.W / 2, abajo + .86 * D + max(0, libre - 1.36 * D) * .4, D];
    }
  };
})();
