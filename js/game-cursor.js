/* v98.694 · GAME CURSORS.  v98.1705 · EVERY cursor is drawn by the OS, moving ones included: nothing on the page follows the pointer any more, so all of them keep up with the mouse exactly like the plain arrow.
   What the player sees (localStorage 'projectA.visual' = {cursorArrow:'gold'|'fantasy'|'system', hands:true|false}):
     • the ARROW (anything without its own cursor): gold = the artist's gold arrow · fantasy = the earlier cursor-fantasy.png · system = the OS arrow
     • anything clickable (cursor:pointer)  → the pointing hand; every click plays "finger taps down + star sparkle"
     • anything draggable (cursor:grab) → open hand; held / dragging (cursor:grabbing) → the fist
     • anything that opens a detail view (card thumbnails, [data-inspect], cursor:zoom-in / help) → the magnifier
     • data-agc on a map canvas → talk (speech bubble, animated) · door (opens, then an arrow runs into it)
     • text fields, crosshairs, resize handles … keep the OS cursor of the page.
   HOW IT MOVES: one CSS rule per frame, [data-agcf="talk3"]{cursor:url(frame)}; the animation only changes that attribute on the ONE element under the pointer (a new class on <html> would restyle the whole page each frame).
   The page's own authored cursor is READ (never guessed) and mapped to a kind.  Not used for touch and not in the editor tools (?editor= / ?edit=).
   Off:  localStorage 'projectA.cursor' = '0'  or  ?cursor=0.   API: GameCursor.enable(on) · GameCursor.kind() */
(function (root) {
  'use strict';
  if (root.GameCursor || typeof document === 'undefined') return;
  const Q = location.search; if (/[?&](editor|edit)=/.test(Q) || /[?&]cursor=0/.test(Q)) return;
  /* v98.1068 · NO FLOATING TIPS: the browser's tooltip (the title="…" bubble that floats under the pointer) is removed in the game — the text moves to aria-label
     (still read by screen readers) just before the browser would show it. Editors (?editor= / ?edit=) keep their tips (returned above). */
  addEventListener('pointerover', e => { try { for (let n = e.target; n && n.nodeType === 1; n = n.parentElement) if (n.hasAttribute('title')) { const t = n.getAttribute('title'); if (t && !n.hasAttribute('aria-label') && !n.textContent.trim()) n.setAttribute('aria-label', t); n.removeAttribute('title') } } catch (x) { } }, true);
  try { if (localStorage.getItem('projectA.cursor') === '0') return } catch (e) { }
  if (!root.matchMedia || !matchMedia('(pointer:fine)').matches) return;
  const D = 'assets/cursor/', H = document.documentElement;
  const vs = () => { try { return JSON.parse(localStorage.getItem('projectA.visual')) || {} } catch (e) { return {} } };
  const O = { arrow: ['gold', 'fantasy', 'system'].includes(vs().cursorArrow) ? vs().cursorArrow : 'gold', hands: vs().hands !== false };
  /* a still picture of each kind: assets/cursor/os-<kind>.png (48 px) + @2x (96 px) · hot-spot in 48 px units */
  const OSK = { arrow: [9, 9], pointer: [9, 4], grab: [24, 24], grabbing: [24, 28], zoom: [22, 22], talk: [3, 42], door: [24, 24] };
  /* moving kinds: atlas, row, frame order, ms per frame (cells of 96 px) */
  const ANIM = {
    talk: { img: 'talk-atlas', r: 0, ms: 130, loop: true, frames: [0, 1, 2, 3, 4, 5, 6, 7] },
    door: { img: 'door-atlas', r: 0, ms: 70, loop: true, from: 8, calm: true, frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17] },   /* from: opens once, then the arrow frames go round (v98.1720) */   /* calm: stays still with prefers-reduced-motion */
    pointer: { img: 'cursor-atlas', r: 2, ms: 50, loop: false, frames: [1, 2, 3, 4, 5, 6, 7] }
  };
  /* shown size: 48 px; the speech bubble 32 px (drawn at 70 % since v98.1012) */
  const SIZE = { talk: 32 }, sizeOf = k => SIZE[k] || 48, hotOf = k => OSK[k].map(v => Math.round(v * sizeOf(k) / 48));
  const img = (url, k, l = 0, t = 0) => { const [hx, hy] = hotOf(k); return `-webkit-image-set(url(${url}) ${96 / sizeOf(k)}x) ${hx - l} ${hy - t}` };
  const osCss = Object.entries(OSK).map(([k, [hx, hy]]) => { const u = `${D}os-${k}`, h = `html.agc-os-${k}`;
    return sizeOf(k) === 48 ? `${h},${h} *{cursor:url(${u}.png) ${hx} ${hy},auto!important;cursor:-webkit-image-set(url(${u}.png) 1x,url(${u}@2x.png) 2x) ${hx} ${hy},auto!important}` : `${h},${h} *{cursor:${img(u + '@2x.png', k)},auto!important}` }).join('\n');
  const st = document.createElement('style'); st.id = 'agcCss';
  st.textContent = `${osCss}
html.agc-fantasy,html.agc-fantasy *{cursor:url(assets/cursor-fantasy.png) 4 3,default!important}
html.agc-sys body{cursor:auto!important}html.agc-sys button,html.agc-sys [role=button],html.agc-sys .station{cursor:pointer!important}`;
  document.head.appendChild(st);
  if (O.arrow === 'system') H.classList.add('agc-sys');
  let on = true, kind = '', held = false, x = -99, y = -99, target = null, pend = false, seq = null, raf = 0, seen = false, marked = null;
  /* PICTURES: every frame / still as a 96 px source, and one CSS rule per picture that the element under the pointer can carry (data-agcf="<name>").
     The frames are cut out of the atlases once; until they are in (or if they cannot be read) the still picture stays. */
  const FR = 'data-agcf', ready = {}, src = {}, rules = new Map(), chain = {}, keep = [];
  const fs = document.createElement('style'); fs.id = 'agcFrames'; document.head.appendChild(fs);
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  /* a canvas → a short blob: address whose picture is already decoded */
  const blob = c => new Promise((ok, no) => c.toBlob(b => { if (!b) return no(); const u = URL.createObjectURL(b), p = new Image(); p.src = u; keep.push(p); p.decode().then(() => ok(u), no) }));
  const rule = (name, c, k, l, t) => { rules.set(name, false); return blob(c).then(u => { fs.sheet.insertRule(`[${FR}="${name}"][${FR}][${FR}]{cursor:${img(u, k, l, t)},${chain[k] ? chain[k] + ',' : ''}auto!important}`, fs.sheet.cssRules.length); rules.set(name, true) }) };
  /* NEAR THE WINDOW EDGE the browser refuses a custom cursor whose picture would stick out of the page, and tries the next one of the CSS list. So each kind lists its picture trimmed more and more on every side:
     the browser itself takes the first that fits, with no script in the way, and it looks like a cursor running off the edge. Built once per kind, when that kind is first shown. */
  const trim = (im, k, l, t, r, b) => { const px = sizeOf(k), s = 96 / px, w = (px - l - r) * s, h = (px - t - b) * s, c = canvas(w, h); c.getContext('2d').drawImage(im, l * s, t * s, w, h, 0, 0, w, h); return c };
  const room = k => { const px = sizeOf(k), [hx, hy] = hotOf(k); return [hx, hy, px - hx - 1, px - hy - 1] };   /* the most that can go: left, top, right, bottom (the hot-spot stays) */
  const steps = (max, by) => { const o = []; for (let v = by; v < max; v += by) o.push(v); if (max > 0) o.push(max); return o };
  const buildChain = k => {
    if (k in chain || !src[k]) return; chain[k] = '';
    const [L, T, R, B] = room(k), list = [], corner = [];
    for (const v of steps(L, 2)) list.push([v, 0, 0, 0]); for (const v of steps(T, 2)) list.push([0, v, 0, 0]); for (const v of steps(R, 3)) list.push([0, 0, v, 0]); for (const v of steps(B, 3)) list.push([0, 0, 0, v]);
    for (const [a, i] of [[L, 0], [R, 2]]) for (const [c, j] of [[T, 1], [B, 3]]) for (const v of steps(a, 8)) for (const w of steps(c, 8)) { const q = [0, 0, 0, 0]; q[i] = v; q[j] = w; corner.push(q) }
    corner.sort((p, q) => p[0] + p[1] + p[2] + p[3] - q[0] - q[1] - q[2] - q[3]);
    Promise.all([...list, ...corner].map(q => blob(trim(src[k], k, ...q)).then(u => img(u, k, q[0], q[1])))).then(a => {
      chain[k] = a.join(','); const [hx, hy] = OSK[k], u = `${D}os-${k}`;
      /* only the element under the pointer carries this long list: on every element of the page it made each change of cursor five times slower */
      fs.sheet.insertRule(`[${FR}="${k}"][${FR}][${FR}]{cursor:${sizeOf(k) === 48 ? `-webkit-image-set(url(${u}.png) 1x,url(${u}@2x.png) 2x) ${hx} ${hy}` : img(u + '@2x.png', k)},${chain[k]},auto!important}`, 0);
      if (ANIM[k]) for (const r of [...fs.sheet.cssRules].slice(1)) if (r.selectorText.startsWith(`[${FR}="${k}`)) r.style.setProperty('cursor', r.style.cursor.replace(/, *auto$/, '') + ',' + chain[k] + ',auto', 'important');
      show();
    }).catch(() => { });
  };
  const load = (file, f) => { const im = new Image(); im.onload = () => { try { f(im) } catch (e) { } }; im.src = D + file };
  for (const k in OSK) load(`os-${k}@2x.png`, im => { src[k] = im; if (k === kind) buildChain(k) });
  for (const k in ANIM) load(ANIM[k].img + '.webp', im => {
    const A = ANIM[k], wait = [];
    for (const f of new Set(A.frames)) { const c = canvas(96, 96), g = c.getContext('2d'); g.filter = 'drop-shadow(0 1px 2px #0007)'; g.drawImage(im, f * 96, A.r * 96, 96, 96, 0, 0, 96, 96); src[k + f] = c; wait.push(rule(k + f, c, k, 0, 0)) }
    Promise.all(wait).then(() => { ready[k] = true; idle() }, () => { });
  });
  /* the frame to show now; near an edge the same frame trimmed to what is inside the window (2 px steps, each made once), so the animation goes on there too */
  const pic = (name, k) => {
    const px = sizeOf(k), [hx, hy] = hotOf(k), [L, T, R, B] = room(k), up = (v, m) => v > 0 ? Math.min(m, Math.ceil(v / 2) * 2) : 0;
    const l = up(hx - x, L), t = up(hy - y, T), r = up(x - hx + px + 1 - innerWidth, R), b = up(y - hy + px + 1 - innerHeight, B);
    if (!(l || t || r || b)) return name;
    const n = [name, l, t, r, b].join('_'); if (!rules.has(n)) rule(n, trim(src[name], k, l, t, r, b), k, l, t).catch(() => { });
    return rules.get(n) ? n : name;
  };
  const mark = (e, v) => { if (marked && (marked !== e || !v)) { marked.removeAttribute(FR); marked = null } if (e && v && e.nodeType === 1) { if (e.getAttribute(FR) !== v) e.setAttribute(FR, v); marked = e } };
  const show = () => mark(target, !on || !seen ? '' : seq ? pic(seq.k + seq.f, kind) : chain[kind] && OSK[kind] && !(kind === 'arrow' && O.arrow !== 'gold') ? kind : '');
  /* ---- what is under the pointer? read its authored cursor with our own class lifted ---- */
  /* v98.1233 · the "thick jelly" feel when sweeping over things: every pointerover used to lift the html cursor classes, read getComputedStyle and put them back = TWO whole-document style recalcs per element entered (the html.agc-os-* rule matches every element). The authored kind of an element is now cached per element (key: class + style + disabled) so re-entering costs nothing */
  const kindCache = new WeakMap(), kindKey = e => (e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className) + '|' + (e.getAttribute && e.getAttribute('style')) + '|' + (e.disabled ? 1 : 0) + '|' + (e.parentNode && e.parentNode.className);
  const classify = e => {
    let ck = null;
    if (e && e.nodeType === 1 && !(e.dataset && 'agc' in e.dataset)) { ck = kindKey(e); const c = kindCache.get(e); if (c && c.k === ck && performance.now() - c.t < 1500) return c.v }
    const v = classify0(e); if (ck !== null) kindCache.set(e, { k: ck, t: performance.now(), v }); return v;
  };
  const classify0 = e => {
    const mk = marked, mv = mk && mk.getAttribute(FR); mark(null, '');   /* our own frame rule must not be read back */
    const fan = H.classList.contains('agc-fantasy'), osk = [...H.classList].filter(c => c.startsWith('agc-os-')); if (fan) H.classList.remove('agc-fantasy'); for (const c of osk) H.classList.remove(c);
    let k = '';
    try {
      if (e && e.nodeType === 1) {
        if (e.dataset && 'agc' in e.dataset) k = e.dataset.agc && O.hands ? e.dataset.agc : 'arrow';   /* the map canvas says what is under the pointer (village-town.html · village-place.html · js/interior.js — v98.1021: any element with data-agc, not only #world) */
        else if (e.tagName === 'IFRAME' || e.tagName === 'FRAME') k = 'frame';   /* the page inside draws its own cursor */
        else {
          const c = (getComputedStyle(e).cursor || '').split(',').pop().trim();
          k = c === 'pointer' ? 'pointer' : c === 'grab' ? 'grab' : c === 'grabbing' ? 'grabbing' : (c === 'zoom-in' || c === 'help') ? 'zoom' : (c === 'auto' || c === 'default') ? 'arrow' : '';
          if (k === 'pointer' && e.closest('.card-thumb,.bag-thumb,[data-inspect]')) k = 'zoom';
        }
      }
    } catch (er) { }
    if (mk) mark(mk, mv);
    if (fan) H.classList.add('agc-fantasy'); for (const c of osk) H.classList.add(c);
    if (!O.hands && k !== 'arrow' && OSK[k]) k = 'arrow';   /* hands off: the arrow everywhere */
    if (k === 'arrow' && O.arrow === 'system') k = '';
    return k;
  };
  /* ---- apply a kind ---- */
  const osSet = k => { for (const c of [...H.classList]) if (c.startsWith('agc-os-')) H.classList.remove(c); if (k) H.classList.add('agc-os-' + k) };
  const animEnd = () => { seq = null; mark(null, ''); cancelAnimationFrame(raf); raf = 0 };
  const apply = k => {
    if (k === kind) return; kind = k;
    H.classList.toggle('agc-fantasy', k === 'arrow' && O.arrow === 'fantasy'); osSet(OSK[k] && !(k === 'arrow' && O.arrow !== 'gold') ? k : '');
    buildChain(k); animEnd(); idle();
  };
  const loop = t => {
    raf = 0; if (!on || !seq) { animEnd(); return }
    const A = ANIM[seq.k]; let i = Math.floor(Math.max(0, t - seq.t0) / A.ms); if (A.loop) { const n = A.frames.length, a = A.from || 0; if (i >= n) i = a + (i - a) % (n - a) } else if (i >= A.frames.length) { animEnd(); show(); return }
    seq.f = A.frames[i]; show(); raf = requestAnimationFrame(loop);
  };
  function play(k) { if (!on || !seen || !ready[k] || k !== kind) return; animEnd(); seq = { k, frames: ANIM[k].frames, loop: ANIM[k].loop, f: ANIM[k].frames[0], t0: performance.now() }; show(); raf = requestAnimationFrame(loop) }
  /* kinds that move for as long as the pointer rests there */
  function idle() { const A = ANIM[kind]; if (A && A.loop && !seq && !(A.calm && matchMedia('(prefers-reduced-motion: reduce)').matches)) play(kind) }
  /* ---- events ---- */
  const check = () => { pend = false; if (!on) return; let k = classify(target); if (held && k === 'grab') k = 'grabbing'; apply(k); show() };
  const sched = () => { if (!pend) { pend = true; requestAnimationFrame(check) } };
  const isMouse = e => !e.pointerType || e.pointerType === 'mouse' || e.pointerType === 'pen';
  addEventListener('pointermove', e => { if (!isMouse(e)) return; x = e.clientX; y = e.clientY; target = e.target; if (!seen) { seen = true; idle() } show(); if (target && (target.tagName === 'IFRAME' || target.tagName === 'FRAME') && kind !== 'frame') { pend = false; check() } else sched() }, true);
  /* v98.804 · when the pointer enters another element / a frame the kind is decided RIGHT NOW (it used to wait for the next animation frame): while the game was loading or stuttering that frame came late, so the old hand stayed painted next to the OS arrow of the frame / overlay now under the pointer (two cursors at once) */
  addEventListener('pointerover', e => { if (!isMouse(e)) return; target = e.target; x = e.clientX; y = e.clientY; if (on) { pend = false; check() } else sched() }, true);
  addEventListener('pointerdown', e => {
    if (!on || e.button !== 0 || !isMouse(e)) return; x = e.clientX; y = e.clientY; target = e.target; const k = classify(target);
    if (k === 'grab') { held = true; apply('grabbing') } else if (k === 'pointer') { apply('pointer'); play('pointer') }
  }, true);
  const up = () => { held = false; sched() };
  addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  const gone = () => { seen = false; animEnd(); show() };
  document.addEventListener('mouseleave', gone); addEventListener('blur', gone);
  document.addEventListener('mouseenter', () => { seen = true });
  root.GameCursor = { refresh: () => { try { sched() } catch (e) { } }, enable(v) { on = !!v; try { localStorage.setItem('projectA.cursor', on ? '1' : '0') } catch (e) { } if (!on) { apply(''); show() } }, kind: () => kind, debug: () => ({ kind, seq, raf, on, held }) };
})(globalThis);
