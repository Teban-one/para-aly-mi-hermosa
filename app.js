/* Un día para Aly. Se edita entrando con ?editar al final del link. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const REPO = 'Teban-one/para-aly-mi-hermosa';
  const PUEDE_EDITAR = new URLSearchParams(location.search).has('editar');
  const celular = matchMedia('(max-width:760px)'), quieto = matchMedia('(prefers-reduced-motion:reduce)');
  let D = structuredClone(BASE), editando = PUEDE_EDITAR, actual = 0, clave = null;

  const crea = (tag, props = {}, ...hijos) => { const e = Object.assign(document.createElement(tag), props); e.append(...hijos); return e; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const enlace = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x : null; } catch { return null; } };
  const medioOk = m => m && typeof m.src === 'string' && /^data:(image|audio|video)\//.test(m.src);

  let tAviso;
  function avisa(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('si'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('si'), 3400); }

  /* ───────── Guardado: borrador en este navegador ───────── */
  const DB = {
    abrir() { return this.p ||= new Promise((ok, no) => { const r = indexedDB.open('dia-para-aly', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); },
    async hacer(modo, f) { const db = await this.abrir(); return new Promise((ok, no) => { const t = db.transaction('kv', modo), r = f(t.objectStore('kv')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); },
    pon(k, v) { return this.hacer('readwrite', s => s.put(v, k)); },
    quita(k) { return this.hacer('readwrite', s => s.delete(k)); },
    async todo() { const ks = await this.hacer('readonly', s => s.getAllKeys()), vs = await this.hacer('readonly', s => s.getAll()); return new Map(ks.map((k, i) => [k, vs[i]])); }
  };
  let tGuarda;
  const estado = t => { $('#estado').textContent = t; };
  function cambio() {
    D.modificado = Date.now(); clearTimeout(tGuarda); estado('Guardando…');
    tGuarda = setTimeout(guardaYa, 450);
  }
  async function guardaYa() {
    clearTimeout(tGuarda);
    try { const { medios, ...resto } = D; await DB.pon('estado', resto); estado('Guardado en este navegador. Falta publicarlo.'); }
    catch { estado('No se pudo guardar aquí. Publica pronto para no perder cambios.'); }
  }
  async function ponMedio(slot, m) {
    if (m) D.medios[slot] = m; else delete D.medios[slot];
    cambio();
    try { m ? await DB.pon('m:' + slot, m) : await DB.quita('m:' + slot); }
    catch { avisa('No hubo espacio para guardar ese archivo en el navegador.'); }
  }
  async function borrador() {
    try {
      const t = await DB.todo(), e = t.get('estado'); if (!e) return null;
      e.medios = {}; for (const [k, v] of t) if (k.startsWith('m:')) e.medios[k.slice(2)] = v;
      return e;
    } catch { return null; }
  }
  const completa = d => {
    const r = { ...structuredClone(BASE), ...d, textos: { ...BASE.textos, ...d.textos }, medios: {} };
    for (const [k, m] of Object.entries(d.medios || {})) if (medioOk(m)) r.medios[k] = m;
    return r;
  };

  /* ───────── Palabra secreta: cifrado real (AES-GCM) ───────── */
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode(...u8.subarray(i, i + 32768)); return btoa(s); };
  const deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const normal = p => p.trim().toLowerCase().normalize('NFC');
  async function llave(palabra, sal) {
    const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(normal(palabra)), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: sal, iterations: 310000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function cifra(texto, palabra, pista) {
    const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const datos = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await llave(palabra, sal), new TextEncoder().encode(texto)));
    return JSON.stringify({ v: 1, cifrado: true, pista, sal: b64(sal), iv: b64(iv), datos: b64(datos) });
  }
  async function descifra(o, palabra) {
    const t = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(o.iv) }, await llave(palabra, deB64(o.sal)), deB64(o.datos));
    return JSON.parse(new TextDecoder().decode(t));
  }
  function pideClave(o) {
    return new Promise(ok => {
      const c = $('#candado'); c.hidden = false;
      c.innerHTML = `<form><svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="${F.flor(7, 14, 34, 48, .5)}" fill="${C.ocre}"/><path d="${F.blob(3, 9, 30, .12)}" fill="${C.bermellon}"/><path d="M0,-15A9,9 0 0 1 6,1L10,17 -10,17 -6,1A9,9 0 0 1 0,-15Z" fill="${C.crema}"/></svg>
        <h2>Este día tiene dueña</h2><p id="pista"></p><input type="password" autocomplete="off" aria-label="Palabra secreta" placeholder="Palabra secreta" required><button class="papel-btn">Abrir</button><p role="alert"></p></form>`;
      $('#pista').textContent = o.pista || 'Escribe la palabra secreta.';
      const f = $('form', c), i = $('input', f); i.focus();
      f.onsubmit = async e => {
        e.preventDefault(); Caja.prende(); const b = $('button', f), al = $('[role=alert]', f); b.disabled = true; al.textContent = 'Abriendo…';
        try { const d = await descifra(o, i.value); clave = i.value; try { sessionStorage.setItem('aly-clave', clave); } catch {} c.hidden = true; ok(d); }
        catch { al.textContent = 'Esa no es. Inténtalo otra vez.'; b.disabled = false; i.select(); }
      };
    });
  }
  async function publicado() {
    try {
      const r = await fetch('contenido.json?' + Date.now(), { cache: 'no-store' }); if (!r.ok) return null;
      const o = await r.json();
      if (!o.cifrado) return o.v ? o : null;
      let g = null; try { g = sessionStorage.getItem('aly-clave'); } catch {}
      if (g) try { const d = await descifra(o, g); clave = g; return d; } catch {}
      return await pideClave(o);
    } catch { return null; }
  }

  /* ───────── Pintar ───────── */
  const caraSol = noche => `<svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="M-23,-6Q-15,3 -7,-6M7,-6Q15,3 23,-6" fill="none" stroke="${C.tinta}" stroke-width="3.6" stroke-linecap="round"/><path d="M-12,14Q0,26 12,14Q0,19 -12,14Z" fill="${noche ? C.magenta : C.tinta}"/><circle cx="-27" cy="9" r="6.5" fill="${C.coral}" opacity=".8"/><circle cx="27" cy="9" r="6.5" fill="${C.coral}" opacity=".8"/><path d="M-1,-2Q4,6 -1,8" fill="none" stroke="${C.tinta}" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  function pintaFoto(el) {
    const m = D.medios[el.dataset.foto], sol = el.classList.contains('disco');
    el.classList.toggle('con-foto', !!m); el.classList.toggle('bn', !!m?.bn);
    if (m) {
      const img = crea('img', { src: m.src, alt: D.textos['pie:' + el.dataset.foto] || D.textos[el.dataset.foto] || 'Foto', draggable: false });
      img.style.objectPosition = `${m.x ?? 50}% ${m.y ?? 50}%`; el.replaceChildren(img);
    } else el.innerHTML = sol ? caraSol(HORAS[actual].noche) : F.cuadro(+el.dataset.semilla);
    if (editando || m) { el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', (editando ? 'Cambiar ' : 'Ver ') + el.dataset.nombre); }
    else { el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); }
  }
  const pintaFotos = slot => $$(slot ? `[data-foto="${slot}"]` : '[data-foto]').forEach(pintaFoto);
  function pintaTextos() {
    $$('[data-t]').forEach(e => {
      const v = D.textos[e.dataset.t] ?? ''; if (e.textContent !== v) e.textContent = v;
      if (editando) { e.contentEditable = 'plaintext-only'; if (e.contentEditable !== 'plaintext-only') e.contentEditable = 'true'; e.spellcheck = false; } else e.removeAttribute('contenteditable');
    });
  }
  function pintaTodo() {
    document.body.classList.toggle('editando', editando);
    $('#barra').hidden = !editando; $('#volver').hidden = editando || !PUEDE_EDITAR;
    pintaFotos(); pintaTextos(); pintaFlores(); muestraFlor(florSel); pintaBotellas(); pintaCanciones(); pintaEstrellas(); pintaHojas(); pintaVoz(); pintaCine(); pintaReloj(); acomoda(); fondo();
  }

  /* ───────── Medidas: lo que de verdad se ve, sin contar las barras del navegador ───────── */
  let ancho = 0, alto = 0, jardin = null; const regla = $('#regla');
  function mide() {
    const W = regla.offsetWidth, H = regla.offsetHeight, R = document.documentElement, cel = celular.matches;
    // Si solo se abrió el teclado, nada se mueve de su lugar.
    if (W !== ancho || H >= alto || !document.activeElement?.matches('input,textarea,[contenteditable]')) { ancho = W; alto = H; }
    const arriba = (parseFloat(getComputedStyle(regla).paddingTop) || 0) + (editando ? $('#barra').offsetHeight : $('#volver').hidden ? 0 : 46);
    R.style.setProperty('--v', alto / 100 + 'px'); R.style.setProperty('--alto', alto + 'px'); R.style.setProperty('--arriba', arriba + 'px');
    // Con la letra del teléfono agrandada cabe menos, igual que en uno más bajito.
    const cabe = alto * 16 / (parseFloat(getComputedStyle(R).fontSize) || 16);
    R.classList.toggle('corto', cel && cabe < 620); R.classList.toggle('mini', cel && cabe < 500); if (!cel) return;
    const nav = $('#horas').offsetHeight, base = $('#sol').offsetWidth, c = $('#cartel');
    // El letrero del jardín aparta desde el principio el lugar de su mensaje más largo.
    const p = c.cloneNode(); p.removeAttribute('id'); p.style.cssText = 'position:absolute;left:0;right:0;margin-inline:auto;width:fit-content;min-height:0;visibility:hidden;animation:none'; c.after(p);
    let m = 0; for (const t of [...D.flores, D.textos['jardin.s']]) { p.textContent = t; m = Math.max(m, p.offsetHeight); } p.remove(); c.style.setProperty('--cartel', m + 'px');
    for (const h of HORAS) {
      const e = $('#e-' + h.id), tit = $('.tit', e), pon = (k, v) => e.style.setProperty(k, v.toFixed(1) + 'px');
      const g = { W: ancho, H: alto, nav, arriba, t: 0, d: 0, pon, alto: q => Math.max(0, ...$$(q, e).map(x => x.offsetHeight)) };
      for (let v = 0; v < 3; v++) {
        g.t = Math.max(tit ? tit.offsetTop + tit.offsetHeight : 0, arriba + (CEL.minimo[h.id] || 0)); g.d = alto - nav - g.t; pon('--t', g.t); pon('--d', g.d);
        const [x, y, s] = CEL[h.id](g); pon('--s', s); pon('--sy', y); pon('--sb', y + s / 2); h.sm = [x / ancho * 100, y / alto * 100, s / base];
      }
      if (h.id === 'jardin') jardin = g;
    }
  }
  function acomoda() {
    mide(); $('#sol').classList.add('quieto'); pintaCielo(); pintaFlores(); cuentaHojas(); $('#sol').offsetWidth; $('#sol').classList.remove('quieto');
  }

  /* ───────── Escenario, sol y navegación ───────── */
  function monta() {
    $('#escenario').innerHTML = HORAS.map((h, i) => `<section class="escena" id="e-${h.id}" aria-label="${h.h}, ${h.nombre}" style="--tinta:${C[h.tinta]}" ${i ? 'inert' : ''}>${h.html()}</section>`).join('');
    $('#cielo').innerHTML = [0, 1, 2, 3].map(i => { const d = F.blob(200 + i, 11 + i, 1000, .11); return `<g><path class="sombra" d="${d}" transform="scale(1.022)"/><path class="aro" d="${d}"/></g>`; }).join('');
    $('.rayos').innerHTML = `<svg viewBox="-50 -50 100 100"><path d="${F.flor(12, 16, 35, 49, .42)}"/></svg>`;
    $('#sol').insertAdjacentHTML('beforeend', `<div class="corona" aria-hidden="true">${M.corona}</div>`);
    const flecha = d => `<svg viewBox="0 0 40 30" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg>`;
    $('#horas').innerHTML = `<button type="button" class="paso" data-paso="-1" aria-label="Hora anterior">${flecha('M2,15L18,2 17,11 38,10 37,20 17,20 19,28Z')}</button>` +
      HORAS.map((h, i) => `<button type="button" class="hora" data-ir="${i}" aria-label="${h.h} ${h.m}, ${h.nombre}" title="${h.nombre}"><span>${h.h}</span></button>`).join('') +
      `<button type="button" class="paso" data-paso="1" aria-label="Hora siguiente">${flecha('M38,15L22,2 23,11 2,10 3,20 23,20 21,28Z')}</button>`;
  }
  const RADIOS = [1.02, .72, .46, .27];
  function colocaAstro(x, y, s) {
    const W = ancho || innerWidth, H = alto || innerHeight, px = W * x / 100, py = H * y / 100, M = Math.max(W, H * 1.15);
    $('#sol').style.transform = `translate(${px}px,${py}px) scale(${s})`;
    $$('#cielo g').forEach((g, i) => { g.style.transform = `translate(${px}px,${py}px) rotate(${actual * (i % 2 ? 14 : -11)}deg) scale(${RADIOS[i] * M / 1000})`; });
  }
  function pintaCielo() {
    const h = HORAS[actual], [x, y, s] = celular.matches ? h.sm : h.sol;
    $('#cielo').style.backgroundColor = h.cielo[0];
    $$('#cielo .aro').forEach((p, i) => { p.style.fill = h.cielo[i + 1]; });
    $('.rayos path').style.fill = h.noche ? h.cielo[4] : h.id === 'portada' ? C.amarillo : h.cielo[4] === h.astro ? C.crema : C.crema;
    $('.disco').style.backgroundColor = h.astro; $('#sol').style.setProperty('--astro', h.astro);
    $('#sol').classList.toggle('noche', !!h.noche); $('#sol').classList.toggle('sincorona', h.id === 'feria');
    colocaAstro(x, y, s);
  }
  let tSol;
  function ir(i, directo) {
    i = Math.max(0, Math.min(HORAS.length - 1, i)); if (i === actual && !directo) return;
    const antes = actual, sol = $('#sol'), cruza = !directo && !quieto.matches && !!HORAS[antes].noche !== !!HORAS[i].noche;
    document.activeElement?.closest?.('.escena')?.querySelector(':focus')?.blur();
    actual = i; terminaMesa(); $('#aviso').classList.remove('si');
    $$('.escena').forEach((e, k) => { e.classList.toggle('activa', k === i); e.classList.toggle('sale', k === antes && k !== i); e.inert = k !== i; });
    setTimeout(() => $$('.escena.sale').forEach(e => e.classList.remove('sale')), 650);
    $$('#horas .hora').forEach((b, k) => k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
    $('[data-paso="-1"]').disabled = i === 0; $('[data-paso="1"]').disabled = i === HORAS.length - 1;
    clearTimeout(tSol); sol.classList.remove('salto', 'quieto');
    if (cruza) { // el sol se mete y sale la luna, o al revés
      const sube = HORAS[i].noche; sol.classList.add('salto');
      sol.style.transform = `translate(${ancho * (sube ? .7 : .3)}px,${alto * 1.3}px) scale(1)`;
      tSol = setTimeout(() => {
        sol.classList.remove('salto'); sol.classList.add('quieto');
        sol.style.transform = `translate(${ancho * (sube ? .05 : .5)}px,${alto * 1.3}px) scale(.8)`; sol.offsetWidth; sol.classList.remove('quieto');
        pintaCielo(); pintaFotos('sol');
      }, 620);
    } else { pintaCielo(); pintaFotos('sol'); }
    history.replaceState(null, '', location.pathname + location.search + (i ? '#' + HORAS[i].id : ''));
    document.title = i ? `${HORAS[i].h} · Un día para Aly` : 'Un día para Aly';
    Caja.humor(!!HORAS[i].noche);
    if (HORAS[i].id === 'final') pintaFaroles();
    if (['mar', 'radio'].includes(HORAS[i].id)) D.canciones.forEach((c, j) => conAudio(j) && baja(c, 'audio/mp4').catch(() => {}));
    if (HORAS[antes].id === 'cine' || HORAS[i].id === 'cine') muestraPeli(peli);
    clearInterval(tReloj); if (HORAS[i].id === 'once') { pintaReloj(); tReloj = setInterval(pintaReloj, 1000); }
  }

  /* ───────── Diálogos ───────── */
  const dlg = $('#dlg'); let alCerrar = null;
  function abre(html, clase = '', cierre = null) {
    alCerrar?.(); alCerrar = cierre; dlg.className = clase;
    dlg.innerHTML = `<button type="button" class="cerrar" aria-label="Cerrar" data-cierra>×</button>${html}`;
    if (!dlg.open) dlg.showModal(); return dlg;
  }
  dlg.addEventListener('close', () => { const f = alCerrar; alCerrar = null; f?.(); dlg.innerHTML = ''; fondo(); });
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-cierra]')) dlg.close(); });
  const adorno = (...p) => `<div class="adorno recorte-s" aria-hidden="true">${p.map(([f, c]) => F.recorte(f, c)).join('')}</div>`;

  function verFoto(slot) {
    const m = D.medios[slot]; if (!m) return;
    verImagen(m.src, D.textos['pie:' + slot] || (/^(ventana|tendedero|arco)/.test(slot) ? D.textos[slot] : '') || '');
  }
  function verImagen(src, pie = '') {
    abre('<figure><img alt=""></figure><figcaption></figcaption>', 'grande');
    const im = $('img', dlg), cap = $('figcaption', dlg); im.alt = pie || 'Foto'; cap.textContent = pie;
    im.onload = () => {
      if (im.naturalHeight > 1200) { im.classList.add('amplia'); cap.append(crea('small', { textContent: 'Tócala para acercarla.' })); }
      // La foto cede el alto que necesite su texto, así no hay que deslizar para leerlo.
      for (let i = 0; i < 3; i++) dlg.style.setProperty('--pf', cap.offsetHeight + 'px');
    };
    im.src = src;
  }

  /* ───────── Fotos ───────── */
  function eligeArchivo(tipo, varias) {
    return new Promise(ok => { const i = $('#archivo'); i.value = ''; i.accept = tipo; i.multiple = !!varias; i.onchange = () => ok([...i.files]); i.oncancel = () => ok([]); i.click(); });
  }
  async function encoge(file, lado = 1280) {
    const url = URL.createObjectURL(file);
    try {
      const im = new Image(); im.src = url; await im.decode();
      const k = Math.min(1, lado / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
      const c = crea('canvas', { width: w, height: h }), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h);
      const mini = crea('canvas', { width: 24, height: 24 }).getContext('2d'); mini.drawImage(c, 0, 0, 24, 24); const q = mini.getImageData(0, 0, 24, 24).data; let color = 0;
      for (let i = 0; i < q.length; i += 4) color += Math.max(q[i], q[i + 1], q[i + 2]) - Math.min(q[i], q[i + 1], q[i + 2]);
      return { src: c.toDataURL('image/jpeg', .82), x: 50, y: 50, p: +(w / h).toFixed(4), bn: color / 576 < 7 };
    } finally { URL.revokeObjectURL(url); }
  }
  async function cargaFotos(files, slots) {
    let mal = 0, n = 0;
    for (const f of files) {
      if (n >= slots.length) break;
      try { const m = await encoge(f); await ponMedio(slots[n], m); pintaFotos(slots[n]); n++; } catch { mal++; }
    }
    if (mal) avisa('Una foto no se pudo leer. Guárdala como JPG o PNG y prueba otra vez.');
    else if (n > 1) avisa(`Listo, puse ${n} fotos.`);
    return n;
  }
  async function cambiaFoto(slot) {
    const el = $(`[data-foto="${slot}"]`), esc_ = el?.closest('.escena');
    const files = await eligeArchivo('image/*', !!esc_); if (!files.length) return;
    let slots = [slot];
    if (files.length > 1 && esc_) slots = [slot, ...$$('[data-foto]', esc_).map(e => e.dataset.foto).filter(s => s !== slot && !D.medios[s])];
    if (await cargaFotos(files, slots) && files.length === 1) ajustaFoto(slot);
  }
  function ajustaFoto(slot) {
    const m = D.medios[slot]; if (!m) return cambiaFoto(slot);
    const propio = $(`[data-t="${slot}"]`) || slot.startsWith('estrella');
    abre(`<div class="caja"><h3>Acomoda la foto</h3><p class="nota">Toca lo que no se debe cortar, por ejemplo su carita.</p>
      <span class="enfoque"><img alt="Foto elegida"><i></i></span>
      ${propio ? '' : '<label>Qué dice al abrirla <input id="pie" maxlength="140"></label>'}
      <div class="botones"><button type="button" class="papel-btn chico" data-cierra>Listo</button><button type="button" class="papel-btn chico claro-borde claro" id="otra">Cambiar foto</button><button type="button" class="papel-btn chico claro-borde claro" id="fuera">Quitar</button></div></div>`);
    const im = $('.enfoque img', dlg), p = $('.enfoque i', dlg); im.src = m.src;
    const marca = () => { p.style.left = (m.x ?? 50) + '%'; p.style.top = (m.y ?? 50) + '%'; }; marca();
    $('.enfoque', dlg).onclick = e => {
      const r = im.getBoundingClientRect(); m.x = Math.round((e.clientX - r.left) / r.width * 100); m.y = Math.round((e.clientY - r.top) / r.height * 100);
      marca(); ponMedio(slot, m); pintaFotos(slot);
    };
    const pie = $('#pie', dlg); if (pie) { pie.value = D.textos['pie:' + slot] || ''; pie.oninput = () => { D.textos['pie:' + slot] = pie.value; cambio(); }; }
    $('#otra', dlg).onclick = () => { dlg.close(); cambiaFoto(slot); };
    $('#fuera', dlg).onclick = () => { ponMedio(slot, null); pintaFotos(slot); dlg.close(); };
  }

  /* ───────── Jardín ───────── */
  let florSel = -1, tAjuste;
  const rosa = i => `<path d="${F.flor(i + 300, 5, 37, 49, .75)}" fill="#F9AFC6"/><path d="${F.flor(i + 310, 5, 27, 36, .75)}" fill="${C.rosa}" transform="rotate(34)"/><path d="${F.flor(i + 320, 4, 16, 24, .75)}" fill="#E8628F"/><path d="M-3,3Q-9,-6 1,-9Q13,-10 12,2Q10,15 -4,13Q-18,9 -15,-6" fill="none" stroke="#A8285A" stroke-width="3" stroke-linecap="round"/>`;
  function sitiosFlor(n) {
    const { W, nav, d } = jardin, z = F.azar(77), mh = Math.min(82, d * .32), tapaX = W * .16 + mh * .92, tapaY = editando ? 0 : mh * 1.75, piso = editando ? 66 : 8; let l = [], s = 86;
    for (; s >= 34; s -= 2) {
      const a = s * 1.42, fila = s * .96; l = [];
      for (let k = 0; piso + k * fila + a <= d - 4; k++) {
        const y = piso + k * fila, x0 = y + a - s < tapaY ? tapaX : 4, c = Math.floor((W - 9 - x0) / s), cw = (W - 9 - x0) / c;
        for (let j = 0; j < c; j++) l.push({ x: x0 + (j + .5) * cw + (k % 2 ? 1 : -1) * (cw - s) * .4 + (z() - .5) * s * .06, y: nav + y, k });
      }
      if (l.length >= n) break;
    }
    // Si ni así caben, se reparten a lo ancho aunque se toquen un poco.
    if (l.length < n) l = Array.from({ length: n }, (_, i) => ({ x: s * .6 + (W - s * 1.2) * (n > 1 ? i / (n - 1) : .5), y: nav + piso + (i % 2) * s * .4, k: i % 2 }));
    return Array.from({ length: n }, (_, i) => ({ ...(l[n > 1 ? Math.round(i * (l.length - 1) / (n - 1)) : l.length >> 1]), s }));
  }
  function lugarFlor(i, total) {
    const filas = celular.matches ? (total > 15 ? 5 : 4) : 3, f = i % filas, enFila = Math.ceil((total - f) / filas), k = Math.floor(i / filas), z = F.azar(i * 31 + 7);
    const x = (k + ([.62, .12, .37, .87, .25][f] ?? .5) + (z() - .5) * .16) / enFila * (celular.matches ? f > 1 ? 56 : 90 : 68) + (celular.matches ? f > 1 ? 42 : 4 : 29);
    const base = celular.matches ? 33 - f * (24 / (filas - 1)) : 28 - f * 9.5, t = celular.matches ? .62 + f * .07 : .78 + f * .14;
    return { x, base, t, z };
  }
  function pintaFlores() {
    const col = [C.bermellon, C.crema, C.rosa, C.amarillo, C.magenta, C.cobalto, C.coral, C.lila], n = D.flores.length, cel = celular.matches && jardin, sitios = cel ? sitiosFlor(n) : [];
    $('#flores').innerHTML = D.flores.map((_, i) => {
      const q = sitios[i], { x, base, t, z } = lugarFlor(i, n), p = 5 + (i * 3 % 7), c = col[i % col.length], c2 = col[(i + 3) % col.length], w = (celular.matches ? 13.5 : 16) * t, a = w * (1.35 + z() * .35);
      return `<button type="button" class="flor toca" data-flor="${i}" aria-label="Flor ${i + 1}" style="${q ? `left:${q.x.toFixed(1)}px;bottom:${q.y.toFixed(1)}px;--w:${q.s}px;--a:${(q.s * 1.42).toFixed(1)}px;z-index:${20 - q.k}` : `left:${x.toFixed(1)}%;bottom:calc(var(--v)*${base.toFixed(1)});--w:calc(var(--v)*${w.toFixed(1)});--a:calc(var(--v)*${a.toFixed(1)});z-index:${i % 5}`};--n:${i}"><svg class="tallo" viewBox="-40 -100 80 100" preserveAspectRatio="none" aria-hidden="true"><path d="M-3,2Q4,-50 -2,-100L3,-100Q9,-50 4,2Z" fill="#0F5A33"/><path d="M1,-20Q-30,-24 -34,-46Q-8,-44 2,-26Q14,-52 36,-52Q30,-26 3,-16Z" fill="${i % 2 ? '#0F5A33' : '#14743F'}"/></svg><svg class="cabeza" viewBox="-50 -50 100 100" aria-hidden="true">${i % 3 ? `<path d="${F.flor(i + 300, p, 17 + p, 48, .55)}" fill="${c}"/><path d="${F.flor(i + 400, 5 + i % 4, 10, 22, .5)}" fill="${c2}"/><path d="${F.blob(i + 500, 7, 8, .3)}" fill="${C.ocre}"/>` : rosa(i)}</svg></button>`;
    }).join('');
    $$('.flor')[florSel]?.classList.add('elegida');
  }
  function muestraFlor(i) {
    florSel = i < D.flores.length ? i : -1; const c = $('#cartel'), hay = florSel >= 0;
    $$('.flor').forEach((f, k) => f.classList.toggle('elegida', k === florSel));
    c.classList.remove('cambia'); c.offsetWidth; c.classList.add('cambia');
    c.textContent = hay ? D.flores[florSel] : D.textos['jardin.s'];
    if (editando) { c.contentEditable = 'plaintext-only'; c.classList.add('escribe'); } else c.removeAttribute('contenteditable');
    $('#arrancar').disabled = !hay;
  }
  $('#escenario').addEventListener('input', e => {
    const c = e.target.closest('#cartel, [data-t]'); if (!c) return;
    if (!c.textContent.trim()) c.textContent = '';
    const v = c.textContent.replace(/\n$/, '');
    if (c.id === 'cartel') { if (florSel >= 0) D.flores[florSel] = v; else D.textos['jardin.s'] = v; } else D.textos[c.dataset.t] = v;
    cambio(); clearTimeout(tAjuste); tAjuste = setTimeout(() => { mide(); pintaCielo(); }, 250);
  });
  function siembra(e) {
    if (editando) return muestraFlor(-1);
    const s = Date.now() % 9999, w = 60 + s % 40, el = crea('span', { className: 'flor nueva' });
    el.style.cssText = `left:${e.clientX}px;top:${e.clientY - w}px;--w:${w}px;--a:${w}px`;
    el.innerHTML = `<svg class="cabeza" viewBox="-50 -50 100 100"><path d="${F.flor(s, 5 + s % 6, 20, 48, .5)}" fill="${VIVOS[s % VIVOS.length]}"/><path d="${F.blob(s, 7, 13, .3)}" fill="${VIVOS[(s + 3) % VIVOS.length]}"/></svg>`;
    $('#flores').append(el); const v = $$('.flor.nueva'); if (v.length > 40) v[0].remove();
  }

  /* ───────── Botellas y estrellas ───────── */
  const pintaBotellas = () => $$('[data-botella]').forEach(b => { $('b', b).textContent = D.botellas[b.dataset.botella].cuando; });
  function abreBotella(i) {
    const b = D.botellas[i];
    if (editando) {
      abre(`<div class="caja"><h3>Botella ${i + 1}</h3><label>Ábrela cuando… <input id="b1" maxlength="50"></label><label>Mensaje de adentro <textarea id="b2"></textarea></label><div class="botones"><button type="button" class="papel-btn chico" data-cierra>Listo</button></div></div>`);
      const [x, y] = [$('#b1', dlg), $('#b2', dlg)]; x.value = b.cuando; y.value = b.texto;
      x.oninput = () => { b.cuando = x.value; pintaBotellas(); cambio(); }; y.oninput = () => { b.texto = y.value; cambio(); };
    } else {
      abre(`<div class="caja">${adorno(['gota', C.azul], ['alga', C.bermellon], ['nube', C.cielo])}<h3></h3><p class="mensaje"></p></div>`);
      $('h3', dlg).textContent = `Ábrela cuando ${b.cuando}`; $('.mensaje', dlg).textContent = b.texto;
    }
  }
  const llena = i => { const e = D.estrellas[i]; return !!(e.titulo || e.texto || e.fecha || D.medios['estrella' + i]); };
  const pintaEstrellas = () => $$('[data-estrella]').forEach(b => {
    const i = +b.dataset.estrella, e = D.estrellas[i], l = llena(i); b.classList.toggle('llena', l);
    $('span', b).textContent = l ? e.titulo || e.fecha : ''; b.setAttribute('aria-label', l ? e.titulo || e.fecha || 'Estrella' : 'Estrella vacía'); b.tabIndex = l || editando ? 0 : -1;
  });
  function abreEstrella(i) {
    const e = D.estrellas[i], slot = 'estrella' + i;
    if (editando) {
      abre(`<div class="caja"><h3>Estrella ${i + 1} de 12</h3><label>Fecha <input id="s1" maxlength="40" placeholder="14 de febrero de 2025"></label><label>Qué pasó <input id="s2" maxlength="60"></label><label>Cuéntalo <textarea id="s3"></textarea></label><div class="botones"><button type="button" class="papel-btn chico" data-cierra>Listo</button><button type="button" class="papel-btn chico claro claro-borde" id="sf">${D.medios[slot] ? 'Cambiar foto' : 'Poner foto'}</button></div></div>`);
      [['#s1', 'fecha'], ['#s2', 'titulo'], ['#s3', 'texto']].forEach(([q, k]) => { const x = $(q, dlg); x.value = e[k]; x.oninput = () => { e[k] = x.value; pintaEstrellas(); cambio(); }; });
      $('#sf', dlg).onclick = async () => { const f = await eligeArchivo('image/*'); if (f[0] && await cargaFotos(f, [slot])) { pintaEstrellas(); abreEstrella(i); avisa('Foto puesta.'); } };
    } else {
      if (!llena(i)) return;
      abre(`<div class="caja">${adorno(['estrella', C.ocre], ['luna', C.cobalto], ['estrella', C.magenta])}<p class="fecha"></p><h3></h3><p class="mensaje"></p>${hayVideo(e.video) ? '<div class="botones"><button type="button" class="papel-btn chico" id="verpeli">Ver el video</button></div>' : ''}</div>`);
      if ($('#verpeli', dlg)) $('#verpeli', dlg).onclick = () => { dlg.close(); peli = e.video; ir(HORAS.findIndex(h => h.id === 'cine')); };
      const m = D.medios[slot]; if (m) { $('.adorno', dlg).replaceWith(crea('img', { src: m.src, alt: e.titulo, style: 'max-width:100%;max-height:44dvh;margin-right:2.6rem' })); }
      $('.fecha', dlg).textContent = e.fecha; $('h3', dlg).textContent = e.titulo; $('.mensaje', dlg).textContent = e.texto;
      if (!e.fecha) $('.fecha', dlg).remove(); if (!e.titulo) $('h3', dlg).remove(); if (!e.texto) $('.mensaje', dlg).remove();
    }
  }

  /* ───────── Canciones ───────── */
  const nota = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18.2V5.4l11-2.2v12.6a3 3 0 1 1-2-2.8V7.6L11 9v9.4a3 3 0 1 1-2-.2z" fill="${C.bermellon}"/></svg>`;
  function pintaCanciones() {
    const ol = $('.canciones');
    if (editando) {
      ol.innerHTML = D.canciones.map((c, i) => `<li>${nota}<div class="campos" data-i="${i}"><input data-k="t" placeholder="Canción" aria-label="Nombre de la canción ${i + 1}" value="${esc(c.t)}"><input data-k="a" placeholder="De quién es" aria-label="Artista ${i + 1}" value="${esc(c.a)}"><input data-k="url" type="url" placeholder="${c.archivo ? 'Ya tiene su audio. Pega un link si la quieres cambiar' : 'Link de YouTube o Spotify'}" aria-label="Link ${i + 1}" value="${esc(c.url)}"></div></li>`).join('') +
        '<li><button type="button" id="mascancion"><b>Agregar otra canción</b></button></li>';
      $$('.campos input', ol).forEach(x => { x.oninput = () => { D.canciones[x.parentNode.dataset.i][x.dataset.k] = x.value.trim(); cambio(); }; });
      $('#mascancion').onclick = () => { D.canciones.push({ t: '', a: '', url: '' }); cambio(); pintaCanciones(); };
    } else {
      const l = D.canciones.filter((c, i) => c.t || c.url || conAudio(i));
      ol.innerHTML = l.length ? l.map(c => { const s = `${nota}<span><b>${esc(c.t || 'Canción')}</b><small>${esc(c.a)}</small></span>`; const i = D.canciones.indexOf(c); return `<li>${conAudio(i) ? `<button type="button" data-tema="${i}" aria-pressed="false">${s}</button>` : enlace(c.url) ? `<button type="button" data-cancion="${esc(c.url)}">${s}</button>` : s}</li>`; }).join('')
        : '<li class="vacia">Aquí van a ir nuestras canciones. Mientras, la cinta toca una cajita de música.</li>';
    }
  }
  function abreCancion(url) {
    const u = enlace(url); if (!u) return; const h = u.hostname.replace(/^(www|m|music)\./, ''); let src = '', sp = false;
    if (h === 'youtu.be') src = u.pathname.slice(1); else if (h === 'youtube.com') src = u.searchParams.get('v') || u.pathname.match(/\/(?:shorts|embed)\/([\w-]+)/)?.[1] || '';
    if (/^[\w-]{6,20}$/.test(src)) src = `https://www.youtube-nocookie.com/embed/${src}?autoplay=1`;
    else { const m = h === 'open.spotify.com' && u.pathname.match(/\/(track|album|playlist|episode)\/(\w+)/); sp = !!m; src = m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}` : ''; }
    if (!src) return void window.open(u.href, '_blank', 'noopener');
    para(); Caja.para();
    abre('', 'grande'); dlg.append(crea('iframe', { src, className: sp ? 'sp' : '', allow: 'autoplay; encrypted-media; fullscreen', title: 'Canción', referrerPolicy: 'strict-origin-when-cross-origin' })); fondo();
  }

  /* ───────── Cajita de música: melodía propia, sin archivos ───────── */
  const Caja = (() => {
    let ctx, sale, bus, reloj, sigue = 0, paso = 0, noche = false, dueno = null;
    const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = t => 440 * 2 ** ((N[t[0]] + 12 * (+t[1] + 1) - 69) / 12);
    const mel = 'E5 - G5 C6 - B5 A5 - G5 E5 - - F5 - A5 G5 - E5 D5 - E5 D5 - - E5 - G5 C6 - D6 E6 - C6 A5 - - F5 - A5 G5 - E5 D5 - B4 C5 - -'.split(' ');
    const aco = ['C3 G3 E4', 'A3 E4 C4', 'F3 C4 A3', 'C3 G3 E4', 'F3 C4 A3', 'C3 G3 E4', 'G3 D4 B3', 'G3 D4 B3', 'C3 G3 E4', 'C3 E4 G3', 'A3 C4 E4', 'F3 A3 C4', 'F3 C4 A3', 'C3 G3 E4', 'G3 B3 D4', 'C3 G3 E4'].flatMap(x => x.split(' '));
    const toca = (f, t, v) => [[1, v, 1.7], [3.01, v * .22, .5], [5.4, v * .07, .16]].forEach(([k, g, d]) => {
      const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = f * k; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .006); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(bus); o.start(t); o.stop(t + d + .05);
    });
    const tic = () => { while (sigue < ctx.currentTime + .35) { const i = paso % 48, m = mel[i]; if (m !== '-') toca(hz(m), sigue, .2); toca(hz(aco[i]), sigue, .085); sigue += noche ? .4 : .32; paso++; } };
    const corta = v => { // lo que sonaba se apaga suave y lo nuevo entra por otro canal
      const t = ctx.currentTime; if (bus) { const b = bus; b.gain.setTargetAtTime(0, t, .09); setTimeout(() => b.disconnect(), 700); }
      bus = ctx.createGain(); bus.connect(sale); if (v < 1) { bus.gain.setValueAtTime(0, t); bus.gain.setTargetAtTime(v, t, .7); }
    };
    const prende = () => {
      try { if (navigator.audioSession && !editando) navigator.audioSession.type = 'playback'; } catch {} // iPhone: que suene aunque esté en silencio
      if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.onstatechange = refleja; sale = ctx.createGain(); sale.gain.value = .8; const e = ctx.createDelay(), r = ctx.createGain(); e.delayTime.value = .27; r.gain.value = .28; sale.connect(ctx.destination); sale.connect(e); e.connect(r); r.connect(e); r.connect(ctx.destination); corta(1); }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    };
    const ACORDES = ['G2 B2 D3 G3 B3 G4', 'D3 A3 D4 F4', 'E2 B2 E3 G3 B3 E4', 'C3 E3 G3 C4 E4'].map(a => a.split(' ')); let acorde = 0;
    const suenaYa = () => dueno === 'fondo' && ctx?.state === 'running', refleja = () => { $('#musica').setAttribute('aria-pressed', suenaYa() || tema >= 0 || suena); };
    return {
      empieza(q) {
        prende(); clearInterval(reloj); corta(q === 'fondo' ? .8 : 1); sigue = ctx.currentTime + .08; reloj = setInterval(tic, 110); dueno = q; refleja();
      },
      para() { clearInterval(reloj); dueno = null; if (ctx) corta(1); refleja(); },
      duerme() { ctx?.suspend(); }, prende, refleja, get suenaYa() { return suenaYa(); },
      rasguea() {
        prende(); const t = ctx.currentTime + .03;
        ACORDES[acorde++ % 4].forEach((n, i) => {
          const f = hz(n) * (n === 'F4' ? 2 ** (1 / 12) : 1), o = ctx.createOscillator(), a = ctx.createGain(), l = ctx.createBiquadFilter(), t0 = t + i * .045; o.type = 'sawtooth'; o.frequency.value = f;
          l.type = 'lowpass'; l.frequency.setValueAtTime(f * 7, t0); l.frequency.exponentialRampToValueAtTime(f * 1.5, t0 + .5); a.gain.setValueAtTime(0, t0); a.gain.linearRampToValueAtTime(.11, t0 + .005); a.gain.exponentialRampToValueAtTime(.0001, t0 + 1.9);
          o.connect(l).connect(a).connect(sale); o.start(t0); o.stop(t0 + 2);
        });
      },
      // La marcha nupcial de Wagner (1850), en cajita de música
      marcha() {
        prende(); corta(1); const t = ctx.currentTime + .05, B = .5;
        'G4 0 C5 1 C5 1.75 C5 2 G4 4 D5 5 B4 5.75 C5 6 G4 8 C5 9 F5 9.75 F5 10 E5 11 D5 11.75 C5 12 B4 13 C5 13.75 D5 14'.match(/\S+ \S+/g).forEach(x => { const [n, k] = x.split(' '); toca(hz(n), t + k * B, .2); });
        'C3 1 G3 2 E4 2 C3 5 G3 6 E4 6 F3 9 A3 10 C4 10 C3 12 G3 13 G3 14 B3 14'.match(/\S+ \S+/g).forEach(x => { const [n, k] = x.split(' '); toca(hz(n), t + k * B, .085); });
      },
      humor(n) { noche = n; }, get dueno() { return dueno; }
    };
  })();

  /* ───────── La cinta: voz grabada o cajita ───────── */
  const audio = new Audio(), disco = new Audio(); let suena = false, graba = null, tema = -1, espera = -1, ultimo = -1;
  disco.preload = 'auto';
  const conAudio = i => !!D.canciones[i]?.archivo && !enlace(D.canciones[i].url);

  /* La música de la página suena siempre, menos cuando hay algo más que oír. Al terminar eso, vuelve sola. */
  let quiere = true, listo = false, hastaMarcha = 0;
  const peliCorre = () => { const v = $('.proyecta video'); return !!v && !v.paused && !v.ended; };
  const toca = () => quiere && listo && !editando && !document.hidden && !suena && tema < 0 && !graba && !peliCorre() && !$('iframe', dlg) && Date.now() >= hastaMarcha;
  function fondo() { if (toca()) Caja.dueno === 'fondo' ? Caja.prende() : Caja.empieza('fondo'); else if (Caja.dueno === 'fondo') Caja.para(); Caja.refleja(); }

  async function tocaTema(i) {
    if (tema === i || espera === i) { para(); return fondo(); }
    para(); espera = i; pintaVoz();
    try {
      const src = await baja(D.canciones[i], 'audio/mp4'); if (espera !== i) return;
      if (disco.src !== src) disco.src = src; tema = ultimo = i; espera = -1; hastaMarcha = 0; Caja.para(); pintaVoz(); await disco.play();
    } catch (e) {
      if (tema !== i && espera !== i) return; tema = espera = -1; pintaVoz(); fondo();
      avisa(e?.name === 'NotAllowedError' ? 'Ya está lista. Tócala otra vez.' : 'Esa canción no cargó. Revisa tu internet y tócala otra vez.');
    }
  }
  disco.onended = () => { const s = D.canciones.findIndex((_, j) => j > tema && conAudio(j)); if (s > 0) return tocaTema(s); tema = ultimo = -1; pintaVoz(); fondo(); };
  disco.onpause = () => { if (tema >= 0 && disco.paused && !disco.ended) { tema = -1; pintaVoz(); fondo(); } };
  disco.ontimeupdate = () => { if (tema < 0 || !disco.duration) return; $('#tiempo').textContent = `${reloj(disco.currentTime)} de ${reloj(disco.duration)}`; $(`[data-tema="${tema}"]`)?.style.setProperty('--p', disco.currentTime / disco.duration); };
  const reloj = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function pintaVoz() {
    const hay = !!D.medios.voz; if (hay && audio.dataset.src !== D.medios.voz.src.slice(-60)) { audio.src = D.medios.voz.src; audio.dataset.src = D.medios.voz.src.slice(-60); }
    $('#quitarvoz').disabled = !hay; $('.radio').classList.toggle('sonando', suena || !!graba || tema >= 0); $('#play').textContent = suena || tema >= 0 ? 'Pausar' : 'Escuchar';
    $$('[data-tema]').forEach(b => { b.setAttribute('aria-pressed', +b.dataset.tema === tema); b.classList.toggle('cargando', +b.dataset.tema === espera); }); Caja.refleja();
    $('#grabar').textContent = graba ? 'Terminar' : hay ? 'Grabar de nuevo' : 'Grabar mi voz';
    if (!suena && !graba && tema < 0) $('#tiempo').textContent = editando ? hay ? 'Ya tiene tu audio.' : D.canciones.some((_, i) => conAudio(i)) ? 'Sin tu voz, la cinta toca las canciones.' : 'Sin audio, suena una cajita de música.' : espera >= 0 ? 'Poniendo la cinta…' : '';
  }
  function para() { suena = false; tema = espera = -1; audio.pause(); disco.pause(); if (Caja.dueno === 'cinta') Caja.para(); pintaVoz(); }
  async function play() {
    if (suena || tema >= 0 || espera >= 0) { para(); return fondo(); }
    if (graba) return;
    const i = conAudio(ultimo) ? ultimo : D.canciones.findIndex((_, j) => conAudio(j)); if (!D.medios.voz && i >= 0) return tocaTema(i);
    Caja.para(); hastaMarcha = 0; suena = true;
    if (D.medios.voz) try { await audio.play(); } catch { suena = false; fondo(); avisa('Este navegador no pudo reproducir el audio.'); } else Caja.empieza('cinta');
    pintaVoz();
  }
  audio.onended = () => { suena = false; pintaVoz(); fondo(); };
  audio.ontimeupdate = () => { if (suena) $('#tiempo').textContent = reloj(audio.currentTime); };
  const aData = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
  async function grabar() {
    if (graba) return graba.stop();
    para(); Caja.para();
    try {
      try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch {}
      const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      const tipo = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported(t));
      const g = new MediaRecorder(mic, { mimeType: tipo, audioBitsPerSecond: 64000 }), partes = [], t0 = Date.now();
      const cuenta = setInterval(() => { const s = (Date.now() - t0) / 1000; $('#tiempo').textContent = `Grabando ${reloj(s)} de 3:00`; if (s >= 180) g.stop(); }, 250);
      g.ondataavailable = e => e.data.size && partes.push(e.data);
      g.onstop = async () => { clearInterval(cuenta); mic.getTracks().forEach(t => t.stop()); graba = null; const b = new Blob(partes, { type: tipo.split(';')[0] }); await ponMedio('voz', { src: await aData(b) }); pintaVoz(); avisa('Tu voz ya está en la cinta.'); };
      graba = g; g.start(); pintaVoz();
    } catch { graba = null; pintaVoz(); avisa('No pude usar el micrófono. Dale permiso en el navegador o sube un audio.'); }
  }
  async function subeVoz() {
    const [f] = await eligeArchivo('audio/*'); if (!f) return;
    if (f.size > 8e6) return avisa('Ese audio pesa más de 8 MB. Prueba con uno más corto.');
    if (!f.type.startsWith('audio/')) return avisa('Ese archivo no parece un audio.');
    para(); await ponMedio('voz', { src: await aData(f) }); pintaVoz(); avisa('Audio puesto en la cinta.');
  }

  /* ───────── La pareja de papel ───────── */
  let frase = 0, tGlobo;
  function saluda(b) {
    if (editando) {
      abre('<div class="caja"><h3>Lo que dicen los muñecos</h3><label>Una frase en cada renglón <textarea id="fr"></textarea></label><p class="nota">Salen en orden, una cada vez que ella los toca.</p><div class="botones"><button type="button" class="papel-btn chico" data-cierra>Listo</button></div></div>');
      const t = $('#fr', dlg); t.value = D.frases.join('\n'); t.oninput = () => { D.frases = t.value.split('\n').map(x => x.trim()).filter(Boolean); cambio(); }; return;
    }
    const g = $('.globo', b), r = b.getBoundingClientRect(); $$('.habla').forEach(x => x !== b && x.classList.remove('habla'));
    papelitos(r.left + r.width / 2, r.top + r.height * .3, ['corazon'], [C.bermellon, C.azul, '#8B44C9'], 9);
    b.classList.remove('brinca'); b.offsetWidth; b.classList.add('brinca');
    if (!D.frases.length) return; g.textContent = D.frases[frase++ % D.frases.length]; g.style.setProperty('--dx', '0px'); b.classList.add('habla');
    const w = g.offsetWidth, c = r.left + r.width / 2; g.style.setProperty('--dx', Math.max(10 - (c - w / 2), 0) + Math.min(innerWidth - 10 - (c + w / 2), 0) + 'px');
    clearTimeout(tGlobo); tGlobo = setTimeout(() => b.classList.remove('habla'), 3600);
  }

  /* ───────── El cine: cada video va cifrado en su propio archivo y se baja solo al elegirlo ───────── */
  let peli = 0; const bajados = new Map();
  const hayVideo = i => !!(i >= 0 && (D.medios['video' + i] || D.videos[i]?.archivo));
  function fuente(i) {
    const m = D.medios['video' + i]; return m ? Promise.resolve(m.src) : baja(D.videos[i], 'video/mp4');
  }
  function baja(v, type) {
    if (!/^[\w-]+(\/[\w-]+)*\.bin$/.test(v?.archivo || '')) return Promise.reject();
    if (!bajados.has(v.archivo)) {
      const q = (async () => {
        const r = await fetch(v.archivo); if (!r.ok) throw 0;
        const k = await crypto.subtle.importKey('raw', deB64(v.k), 'AES-GCM', false, ['decrypt']);
        return URL.createObjectURL(new Blob([await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(v.iv) }, k, await r.arrayBuffer())], { type }));
      })();
      q.catch(() => bajados.delete(v.archivo)); bajados.set(v.archivo, q);
    }
    return bajados.get(v.archivo);
  }
  function pintaCine() {
    const b = $('.boletos');
    b.innerHTML = D.videos.map((v, i) => editando || hayVideo(i) ? `<button type="button" class="boleto" data-video="${i}"><small>${esc(v.fecha || 'Sin fecha')}</small><b>${esc(v.titulo || 'Video ' + (i + 1))}</b></button>` : '').join('') + (editando ? '<button type="button" class="boleto" id="masvideo"><small>Uno más</small><b>Agregar video</b></button>' : '');
    if (!editando && !hayVideo(peli)) peli = Math.max(0, D.videos.findIndex((_, i) => hayVideo(i)));
    muestraPeli(peli);
  }
  function muestraPeli(i) {
    peli = i; const c = $('.proyecta'), v = D.videos[i], m = D.medios['cine' + i], hay = hayVideo(i); $('video', c)?.pause();
    $$('.boleto[data-video]').forEach(b => { const si = +b.dataset.video === i; b.setAttribute('aria-pressed', si); if (si && HORAS[actual].id === 'cine') { const p = b.parentNode; p.scrollTo({ left: b.offsetLeft - p.offsetLeft - (p.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); } });
    c.className = 'proyecta' + ((v?.p || .56) > 1 ? ' ancho' : ''); c.replaceChildren();
    if (!v || !hay && !editando) return c.append(crea('p', { className: 'rotulo', textContent: 'La función todavía no empieza.' }));
    if (m) c.append(crea('img', { className: 'fondo', src: m.src, alt: '' }));
    const marco = crea('div', { className: 'marco-v' }); marco.style.setProperty('--p', v.p || .5625); if (m) marco.append(crea('img', { src: m.src, alt: '' }));
    const rot = crea('div', { className: 'rotulo' }, crea('small', { textContent: v.fecha || '' }), crea('h3', { textContent: v.titulo || '' }), crea('p', { textContent: v.texto || '' })); c.append(marco, rot);
    if (!hay) return;
    const b = crea('button', { type: 'button', className: 'play-v', disabled: true, innerHTML: '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M20,12L50,31 19,49Z" fill="currentColor"/></svg>' }); b.setAttribute('aria-label', 'Reproducir ' + (v.titulo || 'el video')); marco.append(b);
    if (HORAS[actual].id !== 'cine') return;
    b.classList.add('cargando');
    fuente(i).then(src => {
      if (!b.isConnected) return; const t = crea('video', { src, playsInline: true, preload: 'auto' }); marco.insertBefore(t, b); b.disabled = false; b.classList.remove('cargando');
      t.onplay = t.onpause = fondo;
      b.onclick = () => { para(); Caja.para(); hastaMarcha = 0; t.controls = true; marco.classList.add('corre'); t.play().catch(() => { marco.classList.remove('corre'); avisa('No se pudo reproducir. Toca otra vez.'); }); };
      t.onended = () => { marco.classList.remove('corre'); t.controls = false; t.currentTime = 0; fondo(); };
    }).catch(() => { if (b.isConnected) { b.classList.remove('cargando'); avisa('Ese video no cargó. Revisa tu internet y elige el boleto otra vez.'); } });
  }
  async function cuadroDe(src) {
    const v = crea('video', { muted: true, playsInline: true, preload: 'auto', src });
    await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = no; setTimeout(no, 15000); });
    await new Promise(ok => { v.onseeked = ok; v.currentTime = Math.min(1.5, v.duration / 3 || 0); setTimeout(ok, 4000); });
    const k = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight)), c = crea('canvas', { width: Math.round(v.videoWidth * k), height: Math.round(v.videoHeight * k) }); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    return { src: c.toDataURL('image/jpeg', .8), p: +(v.videoWidth / v.videoHeight).toFixed(4) };
  }
  function editaVideo() {
    const i = peli, v = D.videos[i]; if (!v) return;
    abre(`<div class="caja"><h3>Película ${i + 1}</h3><label>Fecha <input id="v1" maxlength="40"></label><label>Título <input id="v2" maxlength="50"></label><label>Qué se ve <textarea id="v3" maxlength="220"></textarea></label><div class="botones"><button type="button" class="papel-btn chico" data-cierra>Listo</button><button type="button" class="papel-btn chico claro claro-borde" id="vf">${hayVideo(i) ? 'Cambiar video' : 'Elegir video'}</button><button type="button" class="papel-btn chico claro claro-borde" id="vq">Quitar</button></div><p class="nota">Que sea MP4 y pese menos de 8 MB.</p></div>`, '', pintaCine);
    [['#v1', 'fecha'], ['#v2', 'titulo'], ['#v3', 'texto']].forEach(([q, k]) => { const x = $(q, dlg); x.value = v[k] || ''; x.oninput = () => { v[k] = x.value; cambio(); }; });
    $('#vq', dlg).onclick = () => { ponMedio('video' + i, null); ponMedio('cine' + i, null); for (const k of ['archivo', 'k', 'iv']) delete v[k]; cambio(); dlg.close(); };
    $('#vf', dlg).onclick = async () => {
      const [f] = await eligeArchivo('video/*'); if (!f) return; if (f.size > 8e6) return avisa('Ese video pesa más de 8 MB. Recórtalo o mándatelo por WhatsApp para que pese menos.');
      try { const src = await aData(f), q = await cuadroDe(src); v.p = q.p; await ponMedio('video' + i, { src }); await ponMedio('cine' + i, { src: q.src, x: 50, y: 50 }); dlg.close(); avisa('Video puesto.'); } catch { avisa('Este navegador no pudo leer ese video. Prueba con un MP4.'); }
    };
  }

  /* ───────── La llamada de las 11:11 ───────── */
  let tReloj, cuelga = 0; const dia = t => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(t || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  function pintaReloj() {
    const ini = dia(D.fechas.inicio), v = dia(D.fechas.vuelta) || ini, hoy = new Date(), c = $('.reloj'), dos = n => String(n).padStart(2, '0'), dias = d => Math.max(0, Math.round((new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()) - d) / 864e5));
    if (v) c.innerHTML = `<b>${dias(v)} ${dias(v) === 1 ? 'día' : 'días'}</b><span>${dos(hoy.getHours())}:${dos(hoy.getMinutes())}:${dos(hoy.getSeconds())}</span>`; else c.textContent = 'Toda la noche';
    $('.desde').textContent = ini && v !== ini ? `y ${dias(ini)} desde que todo empezó` : '';
  }
  function cuelgaTu() {
    const t = ['No, cuelga tú', 'Tú primero', 'A la de tres', 'Nadie colgó']; const b = $('#colgar'); b.textContent = t[cuelga]; b.classList.remove('no'); b.offsetWidth; b.classList.add('no');
    if (cuelga === 3) { b.disabled = true; avisa('Se quedaron dormidos. La llamada sigue.'); setTimeout(() => { cuelga = 0; b.disabled = false; b.textContent = 'Colgar'; }, 5000); } else cuelga++;
  }
  function editaFechas() {
    abre('<div class="caja"><h3>Sus fechas</h3><label>El día que empezó todo <input type="date" id="f1"></label><label>El día que volvieron <input type="date" id="f2"></label><p class="nota">La llamada cuenta desde la segunda. Si la dejas vacía, cuenta desde la primera.</p><div class="botones"><button type="button" class="papel-btn chico" data-cierra>Listo</button></div></div>');
    [['#f1', 'inicio'], ['#f2', 'vuelta']].forEach(([q, k]) => { const x = $(q, dlg); x.value = D.fechas[k] || ''; x.oninput = () => { D.fechas[k] = x.value; pintaReloj(); cambio(); }; });
  }

  /* ───────── La mesa de recortes ───────── */
  let hojaSel = 0, itemSel = null, color = C.bermellon, pintando = false;
  const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function pintaHojas() {
    const cont = $('.hojas'), x = cont.scrollLeft;
    cont.innerHTML = D.hojas.map((h, i) => `<div class="hoja" data-hoja="${i}"></div>`).join('');
    D.hojas.forEach((_, i) => pintaHoja(i)); cont.scrollLeft = x; cuentaHojas();
  }
  // Las hojas que se ven enteras (o casi) ahora mismo
  const aLaVista = () => { const c = $('.hojas'), r = c.getBoundingClientRect(); return $$('.hoja').map((h, i) => [i, h.getBoundingClientRect()]).filter(([, q]) => Math.min(q.right, r.right) - Math.max(q.left, r.left) > q.width * .8).map(([i]) => i); };
  function cuentaHojas() {
    const v = aLaVista(), n = D.hojas.length, c = $('.hojas'); if (!v.length) return;
    $('.pasahojas p').textContent = v.length > 1 ? `Hojas ${v[0] + 1} a ${v.at(-1) + 1} de ${n}` : `Hoja ${v[0] + 1} de ${n}`;
    $('[data-pasa="-1"]').disabled = c.scrollLeft < 5; $('[data-pasa="1"]').disabled = c.scrollLeft > c.scrollWidth - c.clientWidth - 5;
  }
  function pasaHojas(d) { const c = $('.hojas'), [a, b] = $$('.hoja'); if (b) c.scrollBy({ left: d * Math.max(1, aLaVista().length) * (b.offsetLeft - a.offsetLeft), behavior: quieto.matches ? 'auto' : 'smooth' }); }
  function pintaHoja(i) {
    const caja = $(`[data-hoja="${i}"]`), items = D.hojas[i]; if (!caja) return; caja.replaceChildren();
    for (const o of items) {
      if (o.t === 'trazo') continue;
      const e = crea('div', { className: 'item' + (o.id === itemSel ? ' sel' : '') }); e.dataset.id = o.id; ponItem(e, o);
      if (o.t === 'corte') e.innerHTML = F.recorte(o.forma, /^#[\da-f]{6}$/i.test(o.c) ? o.c : C.cobalto);
      if (o.t === 'foto') { const m = D.medios['mesa:' + o.id]; if (!m) continue; e.append(crea('img', { src: m.src, alt: 'Foto en la hoja', draggable: false })); if (!editando) { e.tabIndex = 0; e.setAttribute('role', 'button'); e.setAttribute('aria-label', 'Ver esta foto en grande'); } }
      if (o.t === 'texto') e.append(crea('div', { className: 't', textContent: o.txt }));
      if (editando) e.insertAdjacentHTML('beforeend', '<span class="asa" title="Girar y cambiar tamaño">⤡</span><span class="quita" title="Quitar">×</span><span class="sube" title="Traer al frente">↑</span>');
      caja.append(e);
    }
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 400 500'); s.setAttribute('class', 'trazos');
    items.filter(o => o.t === 'trazo').forEach(o => s.append(trazo(o))); caja.append(s);
  }
  function trazo(o) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', o.pts.length > 1 ? F.suave(o.pts, false) : `M${o.pts[0]}l.1,0`);
    for (const [k, v] of Object.entries({ fill: 'none', stroke: o.c, 'stroke-width': o.g, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) p.setAttribute(k, v); return p;
  }
  function ponItem(e, o) { e.style.cssText = `left:${o.x}%;top:${o.y}%;width:${o.w}%;--r:${o.r}deg;` + (o.t === 'texto' ? `font-size:${o.s}cqw;color:${o.c}` : ''); }
  const busca = id => D.hojas[hojaSel]?.find(o => o.id === id);
  function selecciona(h, id) {
    const antes = hojaSel; if (id === itemSel && h === antes) return; hojaSel = h; itemSel = id;
    $$('.item').forEach(e => { e.classList.toggle('sel', e.dataset.id === id); if (e.dataset.id !== id) $('.t', e)?.removeAttribute('contenteditable'); });
  }
  function terminaMesa() { if ($('.mesa')) { selecciona(hojaSel, null); pincel(false); } }
  function pincel(si) { pintando = si; document.body.classList.toggle('pintando', si); $('[data-m=pincel]')?.setAttribute('aria-pressed', si); if (si) selecciona(hojaSel, null); }
  function agrega(o) {
    const z = Math.random; D.hojas[hojaSel].push({ id: nuevoId(), x: 38 + z() * 24, y: 36 + z() * 28, r: Math.round(z() * 16 - 8), ...o });
    const id = D.hojas[hojaSel].at(-1).id; itemSel = id; pintaHoja(hojaSel); const h = $(`[data-hoja="${hojaSel}"]`), c = h.parentNode; c.scrollTo({ left: h.offsetLeft - c.offsetLeft - (c.clientWidth - h.offsetWidth) / 2, behavior: 'smooth' }); cambio(); return id;
  }
  const mesa = {
    async foto() {
      const fs = await eligeArchivo('image/*', true);
      for (const f of fs) try { const m = await encoge(f, 1000), id = nuevoId(); await ponMedio('mesa:' + id, m); agrega({ id, t: 'foto', w: m.p < 1 ? 42 : 56 }); } catch { avisa('Una foto no se pudo leer. Prueba con JPG o PNG.'); }
    },
    texto() { const id = agrega({ t: 'texto', txt: 'Escribe algo', c: color, w: 60, s: 9 }); escribe($(`.item[data-id="${id}"]`), true); },
    recortes(b) { const t = $('.bandeja'); t.hidden = !t.hidden; b.setAttribute('aria-expanded', !t.hidden); },
    pincel() { pincel(!pintando); if (pintando) avisa('Dibuja con el dedo o el mouse sobre la hoja.'); },
    deshacer() { const h = D.hojas[hojaSel], i = h.findLastIndex(o => o.t === 'trazo'); if (i < 0) return avisa('Esta hoja no tiene trazos.'); h.splice(i, 1); pintaHoja(hojaSel); cambio(); },
    hoja() { D.hojas.push([]); hojaSel = D.hojas.length - 1; itemSel = null; pintaHojas(); $('.hojas').scrollTo({ left: 1e6, behavior: 'smooth' }); cambio(); },
    quitarhoja() {
      if (D.hojas.length < 2) return avisa('Deja al menos una hoja.');
      const n = hojaSel; abre(`<div class="caja"><h3>¿Quitar la hoja ${n + 1}?</h3><p>Se borra con todo lo que tiene pegado.</p><div class="botones"><button type="button" class="papel-btn chico" id="si">Quitar hoja</button><button type="button" class="papel-btn chico claro claro-borde" data-cierra>Dejarla</button></div></div>`);
      $('#si', dlg).onclick = () => { D.hojas[n].filter(o => o.t === 'foto').forEach(o => ponMedio('mesa:' + o.id, null)); D.hojas.splice(n, 1); hojaSel = 0; itemSel = null; pintaHojas(); cambio(); dlg.close(); };
    }
  };
  function escribe(e, todo) {
    const t = $('.t', e); if (!t) return; t.contentEditable = 'plaintext-only'; if (!t.isContentEditable) t.contentEditable = 'true'; t.focus();
    if (todo) getSelection().selectAllChildren(t);
    t.oninput = () => { const o = busca(e.dataset.id); if (o) { o.txt = t.textContent; cambio(); } };
  }
  function eventosMesa() {
    const cont = $('.hojas'); let g = null, tH; cont.addEventListener('scroll', () => { clearTimeout(tH); tH = setTimeout(cuentaHojas, 90); }, { passive: true });
    cont.addEventListener('pointerdown', ev => {
      if (!editando) return; const caja = ev.target.closest('.hoja'); if (!caja) return; const h = +caja.dataset.hoja, R = caja.getBoundingClientRect(), e = ev.target.closest('.item');
      if (pintando) {
        hojaSel = h; const o = { id: nuevoId(), t: 'trazo', c: color, g: 7, pts: [[(ev.clientX - R.left) / R.width * 400, (ev.clientY - R.top) / R.height * 500]] }; const p = trazo(o); $('.trazos', caja).append(p);
        g = { tipo: 'trazo', o, p, R }; caja.setPointerCapture(ev.pointerId); return;
      }
      if (!e) return selecciona(h, null);
      const ya = e.classList.contains('sel'); selecciona(h, e.dataset.id); const o = busca(e.dataset.id), lista = D.hojas[h];
      if (ev.target.closest('.quita')) { lista.splice(lista.indexOf(o), 1); if (o.t === 'foto') ponMedio('mesa:' + o.id, null); itemSel = null; pintaHoja(h); return cambio(); }
      if (ev.target.closest('.sube')) { lista.push(lista.splice(lista.indexOf(o), 1)[0]); pintaHoja(h); return cambio(); }
      if (ev.target.isContentEditable) return;
      const cx = R.left + R.width * o.x / 100, cy = R.top + R.height * o.y / 100;
      g = { tipo: ev.target.closest('.asa') ? 'asa' : 'mueve', o, e, R, ya, x: ev.clientX, y: ev.clientY, ox: o.x, oy: o.y, cx, cy, d: Math.hypot(ev.clientX - cx, ev.clientY - cy), a: Math.atan2(ev.clientY - cy, ev.clientX - cx), w: o.w, s: o.s, r: o.r, movio: false };
      e.setPointerCapture(ev.pointerId); ev.preventDefault();
    });
    cont.addEventListener('pointermove', ev => {
      if (!g) return; const { o, R } = g;
      if (g.tipo === 'trazo') { const p = [Math.round((ev.clientX - R.left) / R.width * 4000) / 10, Math.round((ev.clientY - R.top) / R.height * 5000) / 10], u = o.pts.at(-1); if (Math.hypot(p[0] - u[0], p[1] - u[1]) > 5) { o.pts.push(p); g.p.setAttribute('d', F.suave(o.pts, false)); } return; }
      if (Math.hypot(ev.clientX - g.x, ev.clientY - g.y) > 4) g.movio = true; if (!g.movio) return;
      if (g.tipo === 'mueve') { o.x = +Math.max(0, Math.min(100, g.ox + (ev.clientX - g.x) / R.width * 100)).toFixed(1); o.y = +Math.max(0, Math.min(100, g.oy + (ev.clientY - g.y) / R.height * 100)).toFixed(1); }
      else { const k = Math.max(.15, Math.hypot(ev.clientX - g.cx, ev.clientY - g.cy) / g.d); o.w = +Math.max(8, Math.min(130, g.w * k)).toFixed(1); if (o.t === 'texto') o.s = +(g.s * o.w / g.w).toFixed(2); o.r = Math.round(g.r + (Math.atan2(ev.clientY - g.cy, ev.clientX - g.cx) - g.a) * 180 / Math.PI); }
      ponItem(g.e, o);
    });
    const suelta = () => { if (!g) return; const k = g; g = null; if (k.tipo === 'trazo') { D.hojas[hojaSel].push(k.o); return cambio(); } if (k.movio) cambio(); else if (k.ya && k.o.t === 'texto') escribe(k.e); };
    cont.addEventListener('pointerup', suelta); cont.addEventListener('pointercancel', suelta);
    $('.mesa-barra').addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.m) return void mesa[b.dataset.m](b);
      if (b.dataset.forma) return void agrega({ t: 'corte', forma: b.dataset.forma, c: color, w: 30 });
      if (b.dataset.color) { color = b.dataset.color; $$('.colores button').forEach(x => x.classList.toggle('si', x === b)); $$('.bandeja path').forEach(p => p.setAttribute('fill', color)); const o = itemSel && busca(itemSel); if (o?.c) { o.c = color; pintaHoja(hojaSel); cambio(); } }
    });
    $(`[data-color="${color}"]`).classList.add('si'); $$('.bandeja path').forEach(p => p.setAttribute('fill', color));
  }

  /* ───────── Farolillos ───────── */
  const leeDeseos = () => { try { return JSON.parse(localStorage.getItem('aly-deseos')) || []; } catch { return []; } };
  function farol(t, i, x, y, w, nuevo) {
    const e = crea('div', { className: 'farol' }); e.style.cssText = `--x:${x};--y:${y};--w:${w};--n:${i % 7};animation-delay:${nuevo ? 0 : i * .35}s`;
    e.innerHTML = `<div><svg viewBox="0 0 100 130" aria-hidden="true"><path d="M20,8Q50,-3 80,8L93,96Q50,110 7,96Z" fill="${['#FFB43A', '#FF8E4A', '#FFCB52'][i % 3]}"/><path d="M50,3L58,4 62,102 38,102 42,4Z" fill="#fff" opacity=".22"/><path d="M7,96Q50,110 93,96L88,108Q50,120 12,108Z" fill="#C4420F"/><path d="M50,104Q60,114 50,126Q40,114 50,104Z" fill="#FFF1B8"/></svg><p></p></div>`;
    $('p', e).textContent = t; return e;
  }
  const LUGARES = { ancho: [[12, 34], [87, 32], [25, 14], [76, 12], [8, 60], [92, 58], [34, 7], [66, 6], [20, 52], [80, 50], [4, 12], [95, 10]], alto: [[13, 2], [87, 3], [12, 18], [88, 19], [12, 67], [88, 65]] };
  function pintaFaroles() {
    const c = $('#farolillos'), m = celular.matches, sitios = LUGARES[m ? 'alto' : 'ancho'], des = leeDeseos().slice(-sitios.length); c.replaceChildren();
    sitios.forEach(([x, y], i) => { const t = des[i]; c.append(farol(t || '', i, x, y, t ? m ? '21vw' : '10vw' : `${(m ? 17 : 8.6) * (.42 + i % 3 * .12)}vw`)); });
  }
  function sueltaDeseo(e) {
    e.preventDefault(); const i = $('#deseo'), t = i.value.trim(); if (!t) return i.focus();
    const l = leeDeseos(); l.push(t); try { localStorage.setItem('aly-deseos', JSON.stringify(l.slice(-40))); } catch {}
    const f = farol(t, l.length, celular.matches ? Math.random() < .5 ? 14 : 86 : (Math.random() < .5 ? 15 : 73) + Math.random() * 11, 9 + Math.random() * 13, celular.matches ? '26vw' : '11vw', true); $('#farolillos').append(f); i.value = ''; i.blur(); avisa('Ahí va tu deseo.');
  }
  function papelitos(x, y, ks = Object.keys(F.formas), cols = VIVOS, n = 16) {
    if (quieto.matches) return;
    for (let i = 0; i < n; i++) {
      const p = crea('span', { className: 'papelito', innerHTML: F.recorte(ks[Math.random() * ks.length | 0], cols[Math.random() * cols.length | 0]) }); p.style.left = x + 'px'; p.style.top = y + 'px'; document.body.append(p);
      const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 190, dx = Math.cos(a) * d, dy = Math.sin(a) * d - 120, g = Math.random() * 720 - 360;
      p.animate([{ transform: 'scale(.2)' }, { transform: `translate(${dx}px,${dy}px) rotate(${g / 2}deg) scale(1)`, offset: .45, easing: 'ease-in' }, { transform: `translate(${dx * 1.3}px,${dy + 420}px) rotate(${g}deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 700, easing: 'cubic-bezier(.1,.8,.4,1)' }).onfinish = () => p.remove();
    }
  }

  /* ───────── Publicar ───────── */
  function repo() { const m = location.hostname.match(/^([\w-]+)\.github\.io$/i), r = location.pathname.split('/').filter(Boolean)[0]; return m && r ? `${m[1]}/${r}` : REPO; }
  function dialogoPublicar() {
    abre(`<form class="caja"><h3>Publicar para Aly</h3>
      <p>El repositorio es público: sin palabra secreta, cualquiera que encuentre el link puede ver las fotos. Con palabra secreta quedan cifradas. Decídelo desde la primera vez, porque GitHub guarda las versiones anteriores.</p>
      <label>Palabra secreta (opcional) <input id="p1" autocomplete="off" placeholder="Algo que solo ella sepa"></label>
      <label>Pista para que la adivine <input id="p2" maxlength="120" autocomplete="off" placeholder="¿Cómo te digo de cariño?"></label>
      <ol class="pasos"><li><button class="papel-btn chico" id="baja">Descargar contenido.json</button> <span id="peso"></span></li>
        <li>Abre <a target="_blank" rel="noopener" href="https://github.com/${repo()}/upload/main">la página para subir archivos</a>, arrastra ahí ese archivo y dale a <b>Commit changes</b>.</li>
        <li>Espera uno o dos minutos y abre el link de Aly: ya tendrá todo.</li></ol>
      <p class="nota">El archivo debe llamarse exactamente contenido.json. Si dice contenido (1).json, cámbiale el nombre.</p>
      <p class="nota">¿Ya tenías uno guardado? <button type="button" id="importa" style="text-decoration:underline">Cargarlo aquí</button></p></form>`);
    $('#p1', dlg).value = clave || ''; $('#p2', dlg).value = D.pista || '';
    $('form', dlg).onsubmit = async e => {
      e.preventDefault(); const b = $('#baja', dlg), peso = $('#peso', dlg), pal = $('#p1', dlg).value; b.disabled = true; peso.textContent = 'Preparando…';
      try {
        await guardaYa(); D.pista = $('#p2', dlg).value.trim(); clave = pal.trim() ? pal : null;
        const usados = new Set(D.hojas.flat().filter(o => o.t === 'foto').map(o => 'mesa:' + o.id)), sale = { ...D, medios: Object.fromEntries(Object.entries(D.medios).filter(([k]) => !k.startsWith('mesa:') || usados.has(k))) };
        const txt = clave ? await cifra(JSON.stringify(sale), clave, D.pista) : JSON.stringify(sale), blob = new Blob([txt], { type: 'application/json' }), mb = blob.size / 1048576;
        const a = crea('a', { href: URL.createObjectURL(blob), download: 'contenido.json' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
        peso.textContent = mb > 24 ? `Pesa ${mb.toFixed(1)} MB y GitHub acepta hasta 25. Quita algunas fotos.` : `Listo, pesa ${mb < .1 ? 'menos de 0.1' : mb.toFixed(1)} MB.`;
      } catch { peso.textContent = 'No se pudo preparar. Inténtalo otra vez.'; }
      b.disabled = false;
    };
    $('#importa', dlg).onclick = async () => {
      const [f] = await eligeArchivo('.json,application/json'); if (!f) return;
      try { let o = JSON.parse(await f.text()); if (o.cifrado) { dlg.close(); o = await pideClave(o); } if (!o.textos) throw 0; D = completa(o); await DB.hacer('readwrite', s => s.clear()); for (const [k, m] of Object.entries(D.medios)) await DB.pon('m:' + k, m); await guardaYa(); pintaTodo(); if (dlg.open) dlg.close(); avisa('Listo, cargué ese archivo.'); }
      catch { avisa('Ese archivo no es un contenido.json válido.'); }
    };
  }

  /* ───────── Eventos ───────── */
  function eventos() {
    document.addEventListener('click', e => {
      const t = e.target, q = s => t.closest(s); let b;
      if (b = q('[data-paso]')) return ir(actual + +b.dataset.paso);
      if (b = q('[data-ir]')) { if (b.closest('#e-portada')) papelitos(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2); return ir(+b.dataset.ir); }
      if (b = q('.letra')) { const r = b.getBoundingClientRect(); return papelitos(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2); }
      if (b = q('.postigos')) { const v = b.closest('.ventana'), ab = v.classList.toggle('abierta'); b.setAttribute('aria-expanded', ab); return; }
      if (b = q('.amplia')) {
        // Se acerca justo donde se tocó.
        const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, cerca = dlg.classList.toggle('lupa');
        if (cerca) dlg.scrollTo(b.offsetWidth * x - dlg.clientWidth / 2, b.offsetHeight * y - dlg.clientHeight / 2); return;
      }
      if (q('dialog')) return;
      if (b = q('[data-foto]')) { e.stopPropagation(); return editando ? D.medios[b.dataset.foto] ? ajustaFoto(b.dataset.foto) : cambiaFoto(b.dataset.foto) : verFoto(b.dataset.foto); }
      if (!editando && (b = q('.item[role=button]'))) return verImagen($('img', b).src);
      if (b = q('[data-pasa]')) return pasaHojas(+b.dataset.pasa);
      if (q('#tanda')) return $$('.cuerdas').forEach(c => c.classList.toggle('fuera'));
      if (q('.piano')) { b = q('.piano'); b.classList.remove('suena'); b.offsetWidth; b.classList.add('suena'); para(); hastaMarcha = Date.now() + 8900; fondo(); Caja.marcha(); setTimeout(fondo, 8950); return; }
      if (editando && q('[data-t]')) return;
      if (q('[data-cerrar-carta]')) { $('.correo').classList.remove('abierta'); return $('.sobre').focus({ preventScroll: true }); }
      if (q('.sobre')) return void $('.correo').classList.add('abierta');
      if (b = q('[data-flor]')) return muestraFlor(+b.dataset.flor);
      if (q('#tierra')) return siembra(e);
      if (q('#plantar')) { D.flores.push(''); cambio(); pintaFlores(); muestraFlor(D.flores.length - 1); $('#cartel').focus(); return avisa('Escribe en el letrero lo que guarda esta flor.'); }
      if (q('#arrancar')) { if (florSel >= 0) { D.flores.splice(florSel, 1); cambio(); pintaFlores(); muestraFlor(-1); } return; }
      if (b = q('[data-botella]')) return abreBotella(+b.dataset.botella);
      if (b = q('[data-estrella]')) return abreEstrella(+b.dataset.estrella);
      if (b = q('[data-cancion]')) return abreCancion(b.dataset.cancion);
      if (b = q('[data-pareja]')) return saluda(b);
      if (b = q('[data-video]')) return muestraPeli(+b.dataset.video);
      if (q('#masvideo')) { D.videos.push({ fecha: '', titulo: '', texto: '' }); peli = D.videos.length - 1; cambio(); pintaCine(); return editaVideo(); }
      if (q('#editavideo')) return editaVideo();
      if (q('#colgar')) return cuelgaTu();
      if (q('#fechas')) return editaFechas();
      if (b = q('.guitarra')) { b.classList.remove('suena'); b.offsetWidth; b.classList.add('suena'); return Caja.rasguea(); }
      if (q('#play')) return void play();
      if (q('#grabar')) return void grabar();
      if (q('#subirvoz')) return void subeVoz();
      if (q('#quitarvoz')) { para(); audio.removeAttribute('src'); delete audio.dataset.src; ponMedio('voz', null); return pintaVoz(); }
      if (b = q('[data-tema]')) return void tocaTema(+b.dataset.tema);
      if (q('#musica')) { if (Caja.suenaYa || tema >= 0 || suena) { quiere = false; para(); } else quiere = true; return fondo(); }
      if (q('#ver')) { document.activeElement?.blur(); terminaMesa(); editando = false; $('.correo').classList.remove('abierta'); $$('.ventana').forEach(v => v.classList.remove('abierta')); florSel = -1; return pintaTodo(); }
      if (q('#volver')) { editando = true; abreVentanas(); return pintaTodo(); }
      if (q('#publicar')) return dialogoPublicar();
    });
    $('.deseo').addEventListener('submit', sueltaDeseo);
    const escribiendo = e => e.closest?.('input,textarea,[contenteditable]:not([contenteditable=false]),iframe');
    document.addEventListener('keydown', e => {
      if (dlg.open || !$('#candado').hidden) return;
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[role=button]')) { e.preventDefault(); return e.target.click(); }
      if (escribiendo(e.target)) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') ir(actual + 1);
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') ir(actual - 1);
      if (e.key === 'Escape') { $('.correo').classList.remove('abierta'); terminaMesa(); }
      if (editando && itemSel && (e.key === 'Delete' || e.key === 'Backspace')) $('.item.sel .quita')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    });
    // Deslizar con el dedo
    let ini = null; const libre = t => dlg.open || !$('#candado').hidden || escribiendo(t) || t.closest?.('.hojas,.fila,.boletos,.corre,#horas');
    addEventListener('touchstart', e => { ini = e.touches.length === 1 && !libre(e.target) ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
    addEventListener('touchend', e => { if (!ini) return; const t = e.changedTouches[0], dx = t.clientX - ini[0], dy = t.clientY - ini[1]; ini = null; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) ir(actual + (dx < 0 ? 1 : -1)); }, { passive: true });
    let rueda = 0;
    addEventListener('wheel', e => { if (dlg.open || !$('#candado').hidden || e.ctrlKey || e.target.closest?.('[data-libre]') || Date.now() - rueda < 1100) return; const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; if (Math.abs(d) < 24) return; rueda = Date.now(); ir(actual + (d > 0 ? 1 : -1)); }, { passive: true });
    let tR; const reajusta = () => { clearTimeout(tR); tR = setTimeout(() => { if (regla.offsetWidth !== ancho || regla.offsetHeight !== alto) acomoda(); }, 90); };
    new ResizeObserver(reajusta).observe(regla); addEventListener('resize', reajusta); addEventListener('focusout', () => setTimeout(reajusta, 350)); document.fonts?.ready.then(acomoda);
    // Si el navegador no dejó sonar al abrir, el primer toque en cualquier parte la enciende.
    for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, e => { if (!e.target.closest?.('#musica') && toca()) Caja.prende(); }, true);
    document.addEventListener('visibilitychange', () => { fondo(); if (document.hidden) Caja.duerme(); });
    addEventListener('pagehide', () => { if (editando) guardaYa(); });
    eventosMesa();
  }
  const abreVentanas = () => $$('.ventana').forEach(v => v.classList.add('abierta'));

  (async () => {
    monta(); mide(); eventos();
    // El amanecer: el sol empieza debajo del horizonte.
    $('#sol').classList.add('quieto'); $('#cielo').style.backgroundColor = '#141B52'; $$('#cielo .aro').forEach((p, i) => { p.style.fill = ['#1C2466', '#27307C', '#343C92', '#4A4AA6'][i]; }); $('.disco').style.backgroundColor = C.bermellon;
    colocaAstro(50, 120, 1); $('#sol').offsetWidth; $('#sol').classList.remove('quieto');
    const [pub, bor] = await Promise.all([publicado(), PUEDE_EDITAR ? borrador() : null]);
    const mejor = bor && pub ? (bor.modificado >= (pub.modificado || 0) ? bor : pub) : bor || pub;
    if (mejor) D = completa(mejor);
    if (PUEDE_EDITAR && mejor && mejor === pub) for (const [k, m] of Object.entries(D.medios)) DB.pon('m:' + k, m).catch(() => {});
    if (editando) abreVentanas();
    const i = HORAS.findIndex(h => '#' + h.id === location.hash); actual = Math.max(0, i);
    pintaTodo(); setTimeout(() => ir(actual, true), 60); listo = true; fondo();
  })();
})();
