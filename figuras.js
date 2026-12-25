/* Figuras de papel recortado. Todo se dibuja con código: no hay imágenes. */
const C = {
  cobalto: '#1D3FBB', azul: '#2F7FE6', cielo: '#8CCBF2', bermellon: '#EE3B24', coral: '#FF7A59',
  rosa: '#F58FB0', magenta: '#C92B6B', ocre: '#F2A81D', amarillo: '#FFD23F', hoja: '#1E8A4C',
  verde: '#5DB54A', lima: '#BFD641', tinta: '#14163A', crema: '#FFF6E0', lila: '#A88BE0'
};
const VIVOS = ['cobalto', 'bermellon', 'rosa', 'ocre', 'amarillo', 'hoja', 'lima', 'magenta', 'crema', 'azul'].map(k => C[k]);

const F = (() => {
  const azar = s => () => {
    s |= 0; s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const n = v => Math.round(v * 10) / 10;

  // Une los puntos con curvas, como una tijera que no se detiene.
  function suave(p, cerrado = true, k = 6) {
    const L = p.length, en = i => cerrado ? p[(i + L) % L] : p[Math.max(0, Math.min(L - 1, i))];
    let d = `M${n(p[0][0])},${n(p[0][1])}`;
    for (let i = 0; i < (cerrado ? L : L - 1); i++) {
      const [a, b, c, e] = [en(i - 1), en(i), en(i + 1), en(i + 2)];
      d += `C${n(b[0] + (c[0] - a[0]) / k)},${n(b[1] + (c[1] - a[1]) / k)} ${n(c[0] - (e[0] - b[0]) / k)},${n(c[1] - (e[1] - b[1]) / k)} ${n(c[0])},${n(c[1])}`;
    }
    return d + (cerrado ? 'Z' : '');
  }

  function blob(seed, puntos, r, v) {
    const z = azar(seed), p = [];
    for (let i = 0; i < puntos; i++) {
      const a = i / puntos * Math.PI * 2, q = r * (1 - v / 2 + z() * v);
      p.push([Math.cos(a) * q, Math.sin(a) * q]);
    }
    return suave(p);
  }

  // Alga: un tallo con dedos a los dos lados. Base en (0,0), crece hacia arriba.
  function alga(seed, { lobulos = 5, ancho = 70, alto = 130 } = {}) {
    const z = azar(seed), paso = alto / (lobulos + 1), curva = (z() - .5) * ancho * .35;
    const eje = t => curva * Math.sin(t * Math.PI), w = ancho * .075;
    const lado = s => {
      const p = [];
      for (let i = 0; i < lobulos; i++) {
        const t = (i + .35) / (lobulos + 1), y = -t * alto, x = eje(t);
        const largo = ancho / 2 * (.62 + .38 * Math.sin((t + .12) * Math.PI)) * (.82 + z() * .3);
        const sube = paso * (.35 + z() * .35);
        p.push([x + s * w, y], [x + s * largo * .7, y - sube * .45], [x + s * largo, y - sube - paso * .1],
          [x + s * largo * .82, y - sube - paso * .42], [x + s * largo * .4, y - paso * .62]);
      }
      return p;
    };
    const izq = lado(-1), der = lado(1).reverse(), xf = eje(1);
    const d = suave([[-w * 1.3, 4], ...izq, [xf - w * 1.9, -alto * .93], [xf, -alto], [xf + w * 1.9, -alto * .92], ...der, [w * 1.3, 4]]);
    return { d, vb: `${-ancho / 2 - 14} ${-alto - 6} ${ancho + 28} ${alto + 10}` };
  }

  function flor(seed, petalos = 7, r0 = 17, r1 = 46, filo = .5) {
    const z = azar(seed), p = [], paso = Math.PI * 2 / petalos;
    for (let i = 0; i < petalos; i++) {
      const a = i * paso + (z() - .5) * paso * .22, R = r1 * (.84 + z() * .18);
      const en = (g, r) => p.push([Math.cos(a + g * paso) * r, Math.sin(a + g * paso) * r]);
      en(-.5, r0 * (.9 + z() * .25)); en(-.5 * filo, R * .82); en(0, R); en(.5 * filo, R * .84);
    }
    return suave(p);
  }

  function estrella(seed, puntas = 5, r0 = 19, r1 = 47) {
    const z = azar(seed); let d = '';
    for (let i = 0; i < puntas * 2; i++) {
      const a = -Math.PI / 2 + i * Math.PI / puntas, r = (i % 2 ? r0 : r1) * (.9 + z() * .18);
      d += `${i ? 'L' : 'M'}${n(Math.cos(a) * r)},${n(Math.sin(a) * r)}`;
    }
    return d + 'Z';
  }

  const centro = d => ({ d, vb: '-50 -50 100 100' }), cien = d => ({ d, vb: '0 0 100 100' });
  const formas = {
    alga: () => alga(12, { lobulos: 4 }),
    helecho: () => alga(31, { lobulos: 7, ancho: 80, alto: 170 }),
    flor: () => centro(flor(5, 6)),
    margarita: () => centro(flor(9, 11, 18, 47, .45)),
    estrella: () => centro(estrella(3)),
    corazon: () => cien('M50,91C31,74 5,57 7,32C9,11 35,5 49,28C61,4 91,7 93,31C95,55 70,72 50,91Z'),
    luna: () => cien('M67,7C35,9 13,33 17,60C21,85 49,99 80,85C54,82 40,63 42,44C43,26 52,15 67,7Z'),
    ave: () => cien('M3,56C11,45 22,41 33,43C33,28 27,15 15,5C38,8 55,20 61,38C73,37 85,29 97,14C98,34 90,50 75,58C83,64 89,73 92,86C78,79 66,75 54,73C36,78 20,73 13,62Z'),
    mariposa: () => cien('M50,43C44,20 22,6 10,13C1,20 8,46 38,52C16,54 10,74 20,85C31,94 46,78 50,60C54,78 70,95 81,85C90,74 84,54 62,52C92,45 99,19 90,13C78,6 56,20 50,43Z'),
    hoja: () => cien('M50,97C46,88 40,84 26,80C32,76 34,72 34,68C22,66 15,58 10,48C20,50 27,48 31,44C22,38 19,28 20,17C28,23 36,25 41,23C40,15 43,8 50,2C57,8 60,15 59,23C64,25 72,23 80,17C81,28 78,38 69,44C73,48 80,50 90,48C85,58 78,66 66,68C66,72 68,76 74,80C60,84 54,88 50,97Z'),
    nube: () => cien('M12,72C0,66 2,48 17,48C16,30 38,22 47,36C56,22 80,28 78,46C95,44 101,64 88,72C64,77 34,76 12,72Z'),
    gota: () => cien('M52,4C60,30 84,46 80,68C76,90 58,97 46,95C26,92 16,76 22,58C28,40 46,28 52,4Z')
  };

  const svg = (f, color, extra = '') => `<svg viewBox="${f.vb}" ${extra}><path d="${f.d}" fill="${color}"/></svg>`;
  const recorte = (nombre, color) => svg((formas[nombre] || formas.flor)(), color);

  // Un cuadrito inventado para cada hueco sin foto.
  function cuadro(seed) {
    const z = azar(seed * 97 + 11), elige = (...no) => { let c; do c = VIVOS[z() * VIVOS.length | 0]; while (no.includes(c)); return c; };
    const a = elige(), b = elige(a), c = elige(a, b), corte = 34 + z() * 32, alto = 40 + z() * 45;
    let s = `<rect width="100" height="125" fill="${a}"/><path d="M${n(corte)},-1L101,-1 101,${n(alto + 3)} ${n(corte - 2)},${n(alto)}Z" fill="${b}"/><path d="M-1,${n(alto + 18)}L${n(corte + 12)},${n(alto + 14)} ${n(corte + 15)},126 -1,126Z" fill="${c}"/>`;
    const pon = (d, col, x, y, e, r) => { s += `<path d="${d}" fill="${col}" transform="translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(${n(e * 10) / 10})"/>`; };
    pon(alga(seed + 3, { lobulos: 3 + (z() * 3 | 0), ancho: 52, alto: 84 }).d, elige(a, b, c), 30 + z() * 10, 116, .9, -14 + z() * 20);
    if (z() > .5) pon(flor(seed, 6 + (z() * 5 | 0)), elige(a, b), 72, 34, .5, z() * 90);
    else pon(estrella(seed), elige(a, b), 70, 34, .5, z() * 40);
    pon(alga(seed + 8, { lobulos: 3, ancho: 40, alto: 56 }).d, elige(a, c), 78, 118, .8, 6 + z() * 16);
    return `<svg class="cuadro" viewBox="0 0 100 125" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
  }

  // Franja de paisaje a todo lo ancho.
  function colina(seed, color, alto, amp = 60, i = 0) {
    const z = azar(seed), p = [];
    for (let x = -80; x <= 1520; x += 200) p.push([x, 20 + amp * z()]);
    const d = suave(p, false) + 'L1520,420L-80,420Z';
    return `<svg class="capa colina" style="--h:calc(var(--v)*${alto});--i:${i}" viewBox="0 0 1440 400" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="#0A0A30" opacity=".17" transform="translate(0,-9)"/><path d="${d}" fill="${color}"/></svg>`;
  }

  // Planta suelta: x en %, b y h en vh.
  function planta(seed, color, x, b, h, giro = 0, i = 2, o = {}) {
    const a = alga(seed, o);
    return `<div class="capa planta" style="left:${x}%;bottom:calc(var(--v)*${b});--h:calc(var(--v)*${h});--g:${giro}deg;--i:${i};--t:${5 + seed % 4}s">${svg(a, color, 'aria-hidden="true"')}</div>`;
  }

  return { azar, suave, blob, alga, flor, estrella, formas, svg, recorte, cuadro, colina, planta };
})();
