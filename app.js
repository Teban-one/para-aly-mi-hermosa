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
        e.preventDefault(); const b = $('button', f), al = $('[role=alert]', f); b.disabled = true; al.textContent = 'Abriendo…';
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
    el.classList.toggle('con-foto', !!m);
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
    pintaFotos(); pintaTextos(); pintaFlores(); muestraFlor(florSel); pintaBotellas(); pintaCanciones(); pintaEstrellas(); pintaHojas(); pintaVoz();
  }

  /* ───────── Escenario, sol y navegación ───────── */
  function monta() {
    $('#escenario').innerHTML = HORAS.map((h, i) => `<section class="escena" id="e-${h.id}" aria-label="${h.h}, ${h.nombre}" style="--tinta:${C[h.tinta]}" ${i ? 'inert' : ''}>${h.html()}</section>`).join('');
    $('#cielo').innerHTML = [0, 1, 2, 3].map(i => { const d = F.blob(200 + i, 11 + i, 1000, .11); return `<g><path class="sombra" d="${d}" transform="scale(1.022)"/><path class="aro" d="${d}"/></g>`; }).join('');
    $('.rayos').innerHTML = `<svg viewBox="-50 -50 100 100"><path d="${F.flor(12, 16, 35, 49, .42)}"/></svg>`;
    const flecha = d => `<svg viewBox="0 0 40 30" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg>`;
    $('#horas').innerHTML = `<button type="button" class="paso" data-paso="-1" aria-label="Hora anterior">${flecha('M2,15L18,2 17,11 38,10 37,20 17,20 19,28Z')}</button>` +
      HORAS.map((h, i) => `<button type="button" class="hora" data-ir="${i}" aria-label="${h.h} ${h.m}, ${h.nombre}" title="${h.nombre}"><span>${h.h}</span></button>`).join('') +
      `<button type="button" class="paso" data-paso="1" aria-label="Hora siguiente">${flecha('M38,15L22,2 23,11 2,10 3,20 23,20 21,28Z')}</button>`;
  }
  const RADIOS = [1.02, .72, .46, .27];
  function colocaAstro(x, y, s) {
    const W = innerWidth, H = innerHeight, px = W * x / 100, py = H * y / 100, M = Math.max(W, H * 1.15);
    $('#sol').style.transform = `translate(${px}px,${py}px) scale(${s})`;
    $$('#cielo g').forEach((g, i) => { g.style.transform = `translate(${px}px,${py}px) rotate(${actual * (i % 2 ? 14 : -11)}deg) scale(${RADIOS[i] * M / 1000})`; });
  }
  function pintaCielo() {
    const h = HORAS[actual], [x, y, s] = celular.matches ? h.sm : h.sol;
    $('#cielo').style.backgroundColor = h.cielo[0];
    $$('#cielo .aro').forEach((p, i) => { p.style.fill = h.cielo[i + 1]; });
    $('.rayos path').style.fill = h.noche ? h.cielo[4] : h.id === 'portada' ? C.amarillo : h.cielo[4] === h.astro ? C.crema : C.crema;
    $('.disco').style.backgroundColor = h.astro; $('#sol').style.setProperty('--astro', h.astro);
    $('#sol').classList.toggle('noche', !!h.noche);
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
      sol.style.transform = `translate(${innerWidth * (sube ? .7 : .3)}px,${innerHeight * 1.3}px) scale(1)`;
      tSol = setTimeout(() => {
        sol.classList.remove('salto'); sol.classList.add('quieto');
        sol.style.transform = `translate(${innerWidth * (sube ? .05 : .5)}px,${innerHeight * 1.3}px) scale(.8)`; sol.offsetWidth; sol.classList.remove('quieto');
        pintaCielo(); pintaFotos('sol');
      }, 620);
    } else { pintaCielo(); pintaFotos('sol'); }
    history.replaceState(null, '', location.pathname + location.search + (i ? '#' + HORAS[i].id : ''));
    document.title = i ? `${HORAS[i].h} · Un día para Aly` : 'Un día para Aly';
    Caja.humor(!!HORAS[i].noche);
    if (HORAS[i].id === 'final') pintaFaroles();
  }

  /* ───────── Diálogos ───────── */
  const dlg = $('#dlg'); let alCerrar = null;
  function abre(html, clase = '', cierre = null) {
    alCerrar?.(); alCerrar = cierre; dlg.className = clase;
    dlg.innerHTML = `<button type="button" class="cerrar" aria-label="Cerrar" data-cierra>×</button>${html}`;
    if (!dlg.open) dlg.showModal(); return dlg;
  }
  dlg.addEventListener('close', () => { const f = alCerrar; alCerrar = null; f?.(); dlg.innerHTML = ''; });
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-cierra]')) dlg.close(); });
  const adorno = (...p) => `<div class="adorno recorte-s" aria-hidden="true">${p.map(([f, c]) => F.recorte(f, c)).join('')}</div>`;

  function verFoto(slot) {
    const m = D.medios[slot]; if (!m) return;
    abre('<figure><img alt=""></figure><figcaption></figcaption>', 'grande');
    const pie = D.textos['pie:' + slot] || (slot.startsWith('ventana') || slot.startsWith('tendedero') ? D.textos[slot] : '') || '';
    $('img', dlg).src = m.src; $('img', dlg).alt = pie || 'Foto'; $('figcaption', dlg).textContent = pie;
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
      return { src: c.toDataURL('image/jpeg', .82), x: 50, y: 50, p: +(w / h).toFixed(4) };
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
  let florSel = -1;
  function lugarFlor(i, total) {
    const filas = celular.matches ? (total > 15 ? 5 : 4) : 3, f = i % filas, enFila = Math.ceil((total - f) / filas), k = Math.floor(i / filas), z = F.azar(i * 31 + 7);
    const x = (k + ([.62, .12, .37, .87, .25][f] ?? .5) + (z() - .5) * .16) / enFila * 90 + 4;
    const base = celular.matches ? 33 - f * (24 / (filas - 1)) : 28 - f * 9.5, t = celular.matches ? .62 + f * .07 : .78 + f * .14;
    return { x, base, t, z };
  }
  function pintaFlores() {
    const col = [C.bermellon, C.crema, C.rosa, C.amarillo, C.magenta, C.cobalto, C.coral, C.lila], n = D.flores.length;
    $('#flores').innerHTML = D.flores.map((_, i) => {
      const { x, base, t, z } = lugarFlor(i, n), p = 5 + (i * 3 % 7), c = col[i % col.length], c2 = col[(i + 3) % col.length], w = (celular.matches ? 13.5 : 16) * t, a = w * (1.35 + z() * .35);
      return `<button type="button" class="flor toca" data-flor="${i}" aria-label="Flor ${i + 1}" style="left:${x.toFixed(1)}%;bottom:${base.toFixed(1)}vh;--w:${w.toFixed(1)}vh;--a:${a.toFixed(1)}vh;--n:${i};z-index:${i % 5}"><svg class="tallo" viewBox="-40 -100 80 100" preserveAspectRatio="none" aria-hidden="true"><path d="M-3,2Q4,-50 -2,-100L3,-100Q9,-50 4,2Z" fill="#0F5A33"/><path d="M1,-20Q-30,-24 -34,-46Q-8,-44 2,-26Q14,-52 36,-52Q30,-26 3,-16Z" fill="${i % 2 ? '#0F5A33' : '#14743F'}"/></svg><svg class="cabeza" viewBox="-50 -50 100 100" aria-hidden="true"><path d="${F.flor(i + 300, p, 17 + p, 48, .55)}" fill="${c}"/><path d="${F.flor(i + 400, 5 + i % 4, 10, 22, .5)}" fill="${c2}"/><path d="${F.blob(i + 500, 7, 8, .3)}" fill="${C.ocre}"/></svg></button>`;
    }).join('');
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
    cambio();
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
      abre(`<div class="caja">${adorno(['estrella', C.ocre], ['luna', C.cobalto], ['estrella', C.magenta])}<p class="fecha"></p><h3></h3><p class="mensaje"></p></div>`);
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
      ol.innerHTML = D.canciones.map((c, i) => `<li>${nota}<div class="campos" data-i="${i}"><input data-k="t" placeholder="Canción" aria-label="Nombre de la canción ${i + 1}" value="${esc(c.t)}"><input data-k="a" placeholder="De quién es" aria-label="Artista ${i + 1}" value="${esc(c.a)}"><input data-k="url" type="url" placeholder="Link de YouTube o Spotify" aria-label="Link ${i + 1}" value="${esc(c.url)}"></div></li>`).join('') +
        '<li><button type="button" id="mascancion"><b>Agregar otra canción</b></button></li>';
      $$('.campos input', ol).forEach(x => { x.oninput = () => { D.canciones[x.parentNode.dataset.i][x.dataset.k] = x.value.trim(); cambio(); }; });
      $('#mascancion').onclick = () => { D.canciones.push({ t: '', a: '', url: '' }); cambio(); pintaCanciones(); };
    } else {
      const l = D.canciones.filter(c => c.t || c.url);
      ol.innerHTML = l.length ? l.map(c => { const s = `${nota}<span><b>${esc(c.t || 'Canción')}</b><small>${esc(c.a)}</small></span>`; return `<li>${enlace(c.url) ? `<button type="button" data-cancion="${esc(c.url)}">${s}</button>` : s}</li>`; }).join('')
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
    abre('', 'grande'); dlg.append(crea('iframe', { src, className: sp ? 'sp' : '', allow: 'autoplay; encrypted-media; fullscreen', title: 'Canción', referrerPolicy: 'strict-origin-when-cross-origin' }));
  }

  /* ───────── Cajita de música: melodía propia, sin archivos ───────── */
  const Caja = (() => {
    let ctx, sale, reloj, sigue = 0, paso = 0, noche = false, dueno = null;
    const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = t => 440 * 2 ** ((N[t[0]] + 12 * (+t[1] + 1) - 69) / 12);
    const mel = 'E5 - G5 C6 - B5 A5 - G5 E5 - - F5 - A5 G5 - E5 D5 - E5 D5 - - E5 - G5 C6 - D6 E6 - C6 A5 - - F5 - A5 G5 - E5 D5 - B4 C5 - -'.split(' ');
    const aco = ['C3 G3 E4', 'A3 E4 C4', 'F3 C4 A3', 'C3 G3 E4', 'F3 C4 A3', 'C3 G3 E4', 'G3 D4 B3', 'G3 D4 B3', 'C3 G3 E4', 'C3 E4 G3', 'A3 C4 E4', 'F3 A3 C4', 'F3 C4 A3', 'C3 G3 E4', 'G3 B3 D4', 'C3 G3 E4'].flatMap(x => x.split(' '));
    const toca = (f, t, v) => [[1, v, 1.7], [3.01, v * .22, .5], [5.4, v * .07, .16]].forEach(([k, g, d]) => {
      const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = f * k; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .006); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(sale); o.start(t); o.stop(t + d + .05);
    });
    const tic = () => { while (sigue < ctx.currentTime + .35) { const i = paso % 48, m = mel[i]; if (m !== '-') toca(hz(m), sigue, .2); toca(hz(aco[i]), sigue, .085); sigue += noche ? .4 : .32; paso++; } };
    const refleja = () => { $('#musica').setAttribute('aria-pressed', dueno === 'fondo'); };
    return {
      empieza(q) {
        if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); sale = ctx.createGain(); sale.gain.value = .8; const e = ctx.createDelay(), r = ctx.createGain(); e.delayTime.value = .27; r.gain.value = .28; sale.connect(ctx.destination); sale.connect(e); e.connect(r); r.connect(e); r.connect(ctx.destination); }
        ctx.resume(); clearInterval(reloj); sigue = ctx.currentTime + .08; reloj = setInterval(tic, 110); dueno = q; refleja();
      },
      para() { clearInterval(reloj); dueno = null; ctx?.suspend(); refleja(); },
      humor(n) { noche = n; }, get dueno() { return dueno; }
    };
  })();

  /* ───────── La cinta: voz grabada o cajita ───────── */
  const audio = new Audio(); let suena = false, graba = null;
  const reloj = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function pintaVoz() {
    const hay = !!D.medios.voz; if (hay && audio.dataset.src !== D.medios.voz.src.slice(-60)) { audio.src = D.medios.voz.src; audio.dataset.src = D.medios.voz.src.slice(-60); }
    $('#quitarvoz').disabled = !hay; $('.radio').classList.toggle('sonando', suena || !!graba); $('#play').textContent = suena ? 'Pausar' : 'Escuchar';
    $('#grabar').textContent = graba ? 'Terminar' : hay ? 'Grabar de nuevo' : 'Grabar mi voz';
    if (!suena && !graba) $('#tiempo').textContent = editando ? hay ? 'Ya tiene tu audio.' : 'Sin audio, suena una cajita de música.' : '';
  }
  function para() { suena = false; audio.pause(); if (Caja.dueno === 'cinta') Caja.para(); pintaVoz(); }
  async function play() {
    if (suena) return para();
    if (graba) return;
    Caja.para(); suena = true;
    if (D.medios.voz) try { await audio.play(); } catch { suena = false; avisa('Este navegador no pudo reproducir el audio.'); } else Caja.empieza('cinta');
    pintaVoz();
  }
  audio.onended = () => { suena = false; pintaVoz(); };
  audio.ontimeupdate = () => { if (suena) $('#tiempo').textContent = reloj(audio.currentTime); };
  const aData = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
  async function grabar() {
    if (graba) return graba.stop();
    para(); Caja.para();
    try {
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

  /* ───────── La mesa de recortes ───────── */
  let hojaSel = 0, itemSel = null, color = C.bermellon, pintando = false;
  const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function pintaHojas() {
    const cont = $('.hojas'), x = cont.scrollLeft;
    cont.innerHTML = D.hojas.map((h, i) => `<div class="hoja" data-hoja="${i}"></div>`).join('');
    D.hojas.forEach((_, i) => pintaHoja(i)); cont.scrollLeft = x;
  }
  function pintaHoja(i) {
    const caja = $(`[data-hoja="${i}"]`), items = D.hojas[i]; if (!caja) return; caja.replaceChildren();
    for (const o of items) {
      if (o.t === 'trazo') continue;
      const e = crea('div', { className: 'item' + (o.id === itemSel ? ' sel' : '') }); e.dataset.id = o.id; ponItem(e, o);
      if (o.t === 'corte') e.innerHTML = F.recorte(o.forma, /^#[\da-f]{6}$/i.test(o.c) ? o.c : C.cobalto);
      if (o.t === 'foto') { const m = D.medios['mesa:' + o.id]; if (!m) continue; e.append(crea('img', { src: m.src, alt: 'Foto en la hoja', draggable: false })); }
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
    const cont = $('.hojas'); let g = null;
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
  const LUGARES = { ancho: [[12, 34], [87, 32], [25, 14], [76, 12], [8, 60], [92, 58], [34, 7], [66, 6], [20, 52], [80, 50], [4, 12], [95, 10]], alto: [[13, 43], [87, 42], [16, 15], [85, 17], [9, 62], [91, 61], [32, 4], [64, 3]] };
  function pintaFaroles() {
    const c = $('#farolillos'), m = celular.matches, sitios = LUGARES[m ? 'alto' : 'ancho'], des = leeDeseos().slice(-sitios.length); c.replaceChildren();
    sitios.forEach(([x, y], i) => { const t = des[i]; c.append(farol(t || '', i, x, y, t ? m ? '21vw' : '10vw' : `${(m ? 17 : 8.6) * (.42 + i % 3 * .12)}vw`)); });
  }
  function sueltaDeseo(e) {
    e.preventDefault(); const i = $('#deseo'), t = i.value.trim(); if (!t) return i.focus();
    const l = leeDeseos(); l.push(t); try { localStorage.setItem('aly-deseos', JSON.stringify(l.slice(-40))); } catch {}
    const f = farol(t, l.length, (Math.random() < .5 ? 15 : 73) + Math.random() * 11, 9 + Math.random() * 13, celular.matches ? '26vw' : '11vw', true); $('#farolillos').append(f); i.value = ''; i.blur(); avisa('Ahí va tu deseo.');
  }
  function papelitos(x, y) {
    if (quieto.matches) return; const ks = Object.keys(F.formas);
    for (let i = 0; i < 16; i++) {
      const p = crea('span', { className: 'papelito', innerHTML: F.recorte(ks[Math.random() * ks.length | 0], VIVOS[Math.random() * VIVOS.length | 0]) }); p.style.left = x + 'px'; p.style.top = y + 'px'; document.body.append(p);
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
      if (q('dialog')) return;
      if (b = q('[data-foto]')) { e.stopPropagation(); return editando ? D.medios[b.dataset.foto] ? ajustaFoto(b.dataset.foto) : cambiaFoto(b.dataset.foto) : verFoto(b.dataset.foto); }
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
      if (q('#play')) return void play();
      if (q('#grabar')) return void grabar();
      if (q('#subirvoz')) return void subeVoz();
      if (q('#quitarvoz')) { para(); audio.removeAttribute('src'); delete audio.dataset.src; ponMedio('voz', null); return pintaVoz(); }
      if (q('#musica')) { if (Caja.dueno === 'fondo') Caja.para(); else { para(); Caja.empieza('fondo'); } return; }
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
    let ini = null; const libre = t => dlg.open || !$('#candado').hidden || escribiendo(t) || t.closest?.('.hojas,.fila,#horas');
    addEventListener('touchstart', e => { ini = e.touches.length === 1 && !libre(e.target) ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
    addEventListener('touchend', e => { if (!ini) return; const t = e.changedTouches[0], dx = t.clientX - ini[0], dy = t.clientY - ini[1]; ini = null; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) ir(actual + (dx < 0 ? 1 : -1)); }, { passive: true });
    let rueda = 0;
    addEventListener('wheel', e => { if (dlg.open || !$('#candado').hidden || e.ctrlKey || e.target.closest?.('[data-libre]') || Date.now() - rueda < 1100) return; const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; if (Math.abs(d) < 24) return; rueda = Date.now(); ir(actual + (d > 0 ? 1 : -1)); }, { passive: true });
    let tR; addEventListener('resize', () => { clearTimeout(tR); tR = setTimeout(() => { $('#sol').classList.add('quieto'); pintaCielo(); pintaFlores(); setTimeout(() => $('#sol').classList.remove('quieto'), 40); }, 120); });
    addEventListener('pagehide', () => { if (editando) guardaYa(); });
    eventosMesa();
  }
  const abreVentanas = () => $$('.ventana').forEach(v => v.classList.add('abierta'));

  (async () => {
    monta(); eventos();
    // El amanecer: el sol empieza debajo del horizonte.
    $('#sol').classList.add('quieto'); $('#cielo').style.backgroundColor = '#141B52'; $$('#cielo .aro').forEach((p, i) => { p.style.fill = ['#1C2466', '#27307C', '#343C92', '#4A4AA6'][i]; }); $('.disco').style.backgroundColor = C.bermellon;
    colocaAstro(50, 120, 1); $('#sol').offsetWidth; $('#sol').classList.remove('quieto');
    const [pub, bor] = await Promise.all([publicado(), PUEDE_EDITAR ? borrador() : null]);
    const mejor = bor && pub ? (bor.modificado >= (pub.modificado || 0) ? bor : pub) : bor || pub;
    if (mejor) D = completa(mejor);
    if (PUEDE_EDITAR && mejor && mejor === pub) for (const [k, m] of Object.entries(D.medios)) DB.pon('m:' + k, m).catch(() => {});
    if (editando) abreVentanas();
    const i = HORAS.findIndex(h => '#' + h.id === location.hash); actual = Math.max(0, i);
    pintaTodo(); setTimeout(() => ir(actual, true), 60);
  })();
})();
