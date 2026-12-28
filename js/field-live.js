/* FREE BATTLE CAMERA (user, 23 Dec 2026: three views like Disgaea — 24° · 36° · bird's eye with portraits on the grid — and a view turned by hand instead of the ⟲ ⟳ buttons).
   The camera of every battle whose place js/field-r19.js could build (fixed scenes and random fields). There is no other look: a machine that cannot draw 3D gets the message of js/only-3d.js.
   The place is not photographed four times any more: js/field-live-gl.js draws it for the camera below. The fight itself stays what it was, a 2D canvas on top —
   js/field-host.js asks this file where a point of the lattice is (project, world, inv, depth), so rules, cards, effects and HUD need no 3D of their own.
     FieldLive.on             the 3D place is ready and drawn live
     FieldLive.px(u, v, y)    lattice point + height in metres → { x, y (css px on the screen), s (size of a person there, 1 = at the point the camera looks at) }
     FieldLive.pt(u, v, y)    the same in the canvas' world px (what project() gives)
     FieldLive.pick(x, y)     world px → lattice point on the ground plane
     FieldLive.view(name)     'low' (24°) · 'high' (36°) · 'bird' · the view that is already on = back to the first direction
     FieldLive.ver            changes whenever the picture does (camera moved)
   Mouse: drag = turn · right or middle drag = move over the field · wheel = nearer / farther · V = next view */
(function (root) {
  'use strict';
  const Q = new URLSearchParams(location.search), T = root.FieldR19;
  if (!T) return;
  const CELL = 1.592, TAU = Math.PI * 2, RAD = Math.PI / 180, P = 28 * root.FIELD_K * Math.SQRT2 / CELL, LV = 2 * 9 * (root.FIELD_ART_K || 1.5) / (P * Math.cos(Math.PI / 6));   // the same metres as js/field-r19.js
  const VIEWS = { low: { el: 24, fov: 30, m: 1, name: '24°', tip: 'มุมต่ำ 24° · เห็นฉากลึกแบบโมเดลจิ๋ว' }, high: { el: 36, fov: 22, m: 1, name: '36°', tip: 'มุมสูง 36° · อ่านช่องง่ายขึ้น' }, bird: { el: 88, fov: 13, m: .62, name: 'บน', tip: 'มองจากด้านบน · ตัวละครเป็นภาพหน้า' } }, ORDER = ['low', 'high', 'bird'];
  if (T.grand) Object.assign(VIEWS.low, { el: 18, fov: 46, name: '18°', tip: 'มุมต่ำ 18° · เห็นฉากใหญ่รอบสนาม' });   /* v98.1736 · a grand place (js/field-grand.js): a wider lens on the low view, so what towers behind the field comes into the picture · people keep their size */
  const keep = (k, v) => { try { if (v === undefined) return sessionStorage.getItem('agrenor-battle-' + k); sessionStorage.setItem('agrenor-battle-' + k, v) } catch (e) { return null } };
  let mode = VIEWS[keep('view')] ? keep('view') : 'low';
  const c = { th: +keep('turn') || 0, el: VIEWS[mode].el, fov: VIEWS[mode].fov, m: VIEWS[mode].m, u: .5, v: .5, ox: 0, oy: 0, k: 1 }, home = { th: null };
  let B = null, sig = '';
  const L = root.FieldLive = { on: false, ver: 0, P, CELL, LV, VIEWS, get mode() { return mode }, get cam() { return c }, get basis() { return B } };
  /* turned lattice: the same sense as js/field-host.js rotUV, by any angle about the field's centre (.5, .5) */
  L.rot = (u, v) => { const C = Math.cos(c.th), S = Math.sin(c.th), a = u - .5, b = v - .5; return { u: .5 + a * C - b * S, v: .5 + a * S + b * C } };
  L.quarter = () => ((Math.round(c.th / (Math.PI / 2)) % 4) + 4) % 4;
  /* how much of the bird's eye is there: 0 people … 1 portraits */
  L.bird = () => { const x = Math.max(0, Math.min(1, (c.el - 52) / 18)); return x * x * (3 - 2 * x) };
  /* v98.1736 · the opening of a fight in a grand place: the camera starts low and far, sees the whole place under its sky, and comes down to the team · a press or a key ends it */
  let fly = null; const mixv = (a, b, t) => a + (b - a) * t;
  L.sweep = (ms = 4200) => new Promise(done => { fly = { t0: performance.now(), ms, k: 1, done }; document.body.classList.add('fl-fly') });
  L.flying = () => !!fly;
  L.cut = () => { if (fly) { const f = fly; fly = null; sig = ''; document.body.classList.remove('fl-fly'); f.done() } };
  addEventListener('pointerdown', () => L.cut(), true); addEventListener('keydown', () => L.cut(), true);
  function basis() { if (!fly) return lens(c); const k = fly.k, R = T.map.R; lens({ ...c, th: c.th + ({ lava: -.62, gorge: .34 }[T.grand] || 0) * k, el: mixv(c.el, 8.5, k), fov: mixv(c.fov, 48, k), m: c.m * mixv(1, .40, k), u: mixv(c.u, .5 - R * .12, k), v: mixv(c.v, .5 - R * .12, k), ox: c.ox * (1 - k), oy: mixv(c.oy, H * .12, k) }) }
  function lens(c) {
    const C = Math.cos(c.th), S = Math.sin(c.th), q = Math.SQRT1_2, near = [(C + S) * q, (C - S) * q], right = [(C - S) * q, 0, -(S + C) * q], e = c.el * RAD, ce = Math.cos(e), se = Math.sin(e);
    const f = H / 2 / Math.tan(c.fov * RAD / 2), D = f / (P * c.k * c.m), t = [(c.u - .5) * CELL, .6, (c.v - .5) * CELL];
    B = { near, right, up: [-near[0] * se, ce, -near[1] * se], fwd: [-near[0] * ce, -se, -near[1] * ce], pos: [t[0] + near[0] * ce * D, t[1] + se * D, t[2] + near[1] * ce * D], f, D, t, W, H, ox: c.ox, oy: c.oy, el: e, fov: c.fov * RAD, m: c.m };
  }
  L.px = (u, v, y = 0) => {
    const x = (u - .5) * CELL - B.pos[0], h = y - B.pos[1], z = (v - .5) * CELL - B.pos[2], w = Math.max(.4, x * B.fwd[0] + h * B.fwd[1] + z * B.fwd[2]);
    return { x: B.W / 2 + B.ox + B.f * (x * B.right[0] + z * B.right[2]) / w, y: B.H / 2 + B.oy - B.f * (x * B.up[0] + h * B.up[1] + z * B.up[2]) / w, s: B.D / w * B.m };
  };
  L.pt = (u, v, y) => { const p = L.px(u, v, y), k = scale * zoom; return { x: (p.x - W / 2) / k + WORLD_W / 2, y: (p.y - H / 2) / k + WORLD_H / 2, s: p.s } };
  L.pick = (x, y, h = 0) => {
    const k = scale * zoom, a = ((x - WORLD_W / 2) * k - B.ox) / B.f, b = -((y - WORLD_H / 2) * k - B.oy) / B.f, d = [0, 1, 2].map(i => B.fwd[i] + B.right[i] * a + B.up[i] * b);
    const t = d[1] < -1e-4 ? (h - B.pos[1]) / d[1] : 200; return { u: (B.pos[0] + d[0] * t) / CELL + .5, v: (B.pos[2] + d[2] * t) / CELL + .5 };
  };
  /* the battle's own camera director (js/town-battle.js focusCamera) still decides whom to look at, in the old flat px of the unturned field */
  L.mapP = (u, v) => ({ x: OXc + (u - v) * HWc, y: OYc + (u + v) * HHc });
  L.aim = (x, y, ox, oy) => { const a = (x - OXc) / HWc, b = (y - OYc) / HHc; c.u = (a + b) / 2; c.v = (b - a) / 2; c.ox = ox; c.oy = oy + 46 * L.bird() + (T.grand && mode === 'low' ? H * .075 : 0) };   // from above the head of the field would lie under the turn queue
  let last = 0;
  L.step = now => {
    const dt = Math.min(.1, (now - last) / 1000 || .016), g = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1 - Math.exp(-dt * 7), V = VIEWS[mode]; last = now;
    const to = (k, v, e) => { c[k] = Math.abs(v - c[k]) < e ? v : c[k] + (v - c[k]) * g };
    to('el', V.el, .02); to('fov', V.fov, .02); to('m', V.m, .001); if (home.th !== null) { to('th', home.th, .002); if (c.th === home.th) { home.th = null; keep('turn', c.th) } }
    c.k = scale * zoom; if (fly) { const t = Math.min(1, (now - fly.t0) / fly.ms), q = Math.max(0, (t - .18) / .82); fly.k = 1 - (q < .5 ? 4 * q * q * q : 1 - Math.pow(2 - 2 * q, 3) / 2) + (t < .18 ? .06 * (1 - t / .18) : 0); if (t >= 1) L.cut() } const s = [fly ? fly.k : 0, c.th, c.el, c.fov, c.u, c.v, c.ox, c.oy, c.k, c.m].map(x => x.toFixed(4)).join() + W + 'x' + H; if (s !== sig) { sig = s; basis(); L.ver++; sun() }
  };
  /* the shadows of the 2D people fall where the place's own sun throws them (sun at −26, 62, 34 in js/field-r19.js) */
  function sun() {
    if (!root.UnitGround) return; const w = (x, z, k) => [(x * B.right[0] + z * B.right[2]) * k, (x * B.near[0] + z * B.near[1]) * Math.sin(B.el) * k];
    root.UnitGround.sun = { up: w(26 / 62, -34 / 62, 1 / .87), side: w(.795, .607, 1) };
  }
  const busy = () => !!document.getElementById('fbFace');   // choosing which way to face: the arrows stand still
  L.view = m => {
    if (!VIEWS[m] || busy()) return; if (m === mode) { const q = Math.round(c.th / TAU) * TAU; home.th = q } mode = m; keep('view', m); wake(); sync() };
  const wake = () => { root.__fieldTouchAt = performance.now() };
  /* ---------- by hand ---------- */
  let drag = null;
  const user = zoomed => root.TownBattle?.userCam?.(zoomed);
  addEventListener('pointerdown', e => { if (e.target !== cv || !L.on || busy()) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, turn: e.button === 0 && !e.shiftKey, go: false } }, true);
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return; if (e.pointerType !== 'touch' && !e.buttons) { drag = null; cv.style.cursor = ''; return }
    if (!drag.go) { if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) <= 6) return; drag.go = true; drag.x = e.clientX; drag.y = e.clientY; home.th = null; try { cv.setPointerCapture(e.pointerId) } catch (x) { } return }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; cv.style.cursor = 'grabbing'; wake();
    if (drag.turn) { c.th = c.th - dx * .0062; return }
    user(); const m = 1 / (P * c.k * c.m * CELL), r = -dx * m, n = -dy * m / Math.max(.35, Math.sin(B.el)), R = T.map.R + 1, cl = x => Math.max(-R, Math.min(R + 1, x)); c.u = cl(c.u + B.right[0] * r + B.near[0] * n); c.v = cl(c.v + B.right[2] * r + B.near[1] * n);
  }, true);
  const end = e => { if (!drag || e.pointerId !== drag.id) return; if (drag.go) { L.dragged = performance.now(); cv.style.cursor = ''; keep('turn', c.th) } drag = null };
  addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true); addEventListener('blur', () => { drag = null });
  L.moved = () => !!drag?.go || performance.now() - (L.dragged || -1e4) < 60;   // the press that is ending turned the view: it is not a click on a cell
  addEventListener('contextmenu', e => { if (e.target === cv && L.on) e.preventDefault() });
  addEventListener('wheel', e => { if (e.target !== cv || !L.on) return; e.preventDefault(); user(true); zoom = Math.max(.45, Math.min(2.4, zoom * Math.exp(-e.deltaY * .0011))); wake() }, { passive: false, capture: true });
  addEventListener('keydown', e => { if (!L.on || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key.toLowerCase() !== 'v' || e.target.closest?.('input,textarea,select')) return; L.view(ORDER[(ORDER.indexOf(mode) + 1) % 3]) });
  /* ---------- buttons ---------- */
  const box = document.createElement('div'); box.id = 'fieldViews'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'มุมกล้อง');
  const ICON = { low: '<path d="M3 19h18M3 19 19 12"/><path d="M9 19a6 6 0 0 0-.5-2.4"/>', high: '<path d="M3 19h18M3 19 16 6"/><path d="M10 19a7 7 0 0 0-2-5"/>', bird: '<path d="M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16"/>' };
  box.innerHTML = ORDER.map(m => `<button type="button" data-m="${m}" title="${VIEWS[m].tip} (V) · กดซ้ำ = หันกลับทิศเดิม" aria-label="${VIEWS[m].tip}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[m]}</svg><b>${VIEWS[m].name}</b></button>`).join('');
  box.onclick = e => { const b = e.target.closest('button'); if (b) L.view(b.dataset.m) };
  const sync = () => box.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.m === mode); b.setAttribute('aria-pressed', String(b.dataset.m === mode)) });
  { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/field-live.css?v=v98.1738'; document.head.append(l) }
  L.start = gl => { if (L.on) return; basis(); L.gl = gl; L.on = true; document.documentElement.classList.add('field-live'); document.body.append(box); sync(); L.step(performance.now()); root.TownBattle?.refocus?.() };
})(window);
