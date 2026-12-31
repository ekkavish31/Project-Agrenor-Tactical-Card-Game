/* v98.1783 · ลูกเล่นของหน้าอาชีพ (js/jobs-ui.js เรียก) — ภาพเคลื่อนไหวล้วน ไม่แตะข้อมูลเกม
   JobsFx.after(root, act) หลังวาดหน้าใหม่ทุกครั้ง · act = { type: open | who | sel | mix | unmix | tier | wear, id, from (กรอบของสิ่งที่กด), colors: { สาย: สี }, lines, name, fresh }
   แผ่นวาดเดียว (#jobsFx) อยู่เหนือหน้าและรับคลิกไม่ได้ จึงเล่นต่อได้แม้หน้าถูกวาดใหม่ · ผู้เล่นที่ตั้งเครื่องให้ลดการเคลื่อนไหวจะไม่เห็นเลย */
(function () {
  'use strict';
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, rnd = (a, b) => a + Math.random() * (b - a), snd = (k, v = .5) => { try { window.Sfx?.play(k, { vol: v }) } catch (e) { } };
  let cv = null, c = null, P = [], raf = 0, last = 0, root = null, amb = [], ambT = 0, dirty = false;
  const mid = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  /* a point of the stage picture (1240 × 1060) on the screen */
  const at = ([x, y]) => { const r = root?.querySelector('.ju-scene')?.getBoundingClientRect(); return r ? { x: r.left + x / 1240 * r.width, y: r.top + y / 1060 * r.height, k: r.width / 1240 } : null };
  const HERO = [620, 548], CHEST = [620, 440];
  function sheet() {
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'jobsFx'; cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2060;pointer-events:none'; c = cv.getContext('2d') }
    if (!cv.isConnected) document.body.append(cv); const d = Math.min(2, devicePixelRatio || 1), w = innerWidth * d | 0, h = innerHeight * d | 0; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h } c.setTransform(d, 0, 0, d, 0, 0);
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) }
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; P = []; amb = []; cv?.remove(); root = null }
  const glow = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.25, col); g.addColorStop(1, col + '00'); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() };
  function tick(now) {
    if (!document.getElementById('jobsUI')) return stop();
    raf = requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000); last = now; if (P.length || dirty) c.clearRect(0, 0, innerWidth, innerHeight); dirty = P.length > 0; c.globalCompositeOperation = 'lighter';
    if (amb.length && (ambT -= dt) < 0) { ambT = .11; const s = at([rnd(150, 1090), rnd(560, 950)]); if (s) P.push({ k: 'dot', x: s.x, y: s.y, vx: rnd(-6, 6), vy: rnd(-34, -14), r: rnd(2, 5), col: amb[Math.random() * amb.length | 0], t: 0, d: rnd(2, 3.6), soft: 1 }) }
    P = P.filter(p => (p.t += dt) < p.d);
    for (const p of P) { if (p.t < 0) continue; const f = p.t / p.d;
      if (p.k === 'dot') { p.vx *= 1 - (p.drag || 0) * dt; p.vy = p.vy * (1 - (p.drag || 0) * dt) + (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; glow(p.x, p.y, p.r * (p.soft ? 1.6 : 2.2) * (1 - f * .5), p.col, (p.soft ? .5 : .95) * Math.min(1, f * 6) * (1 - f)) }
      else if (p.k === 'ring') { const e = 1 - (1 - f) ** 3, r = p.r0 + (p.r1 - p.r0) * e; c.globalAlpha = (1 - f) * .9; c.strokeStyle = p.col; c.lineWidth = p.w * (1 - f) + 1; c.beginPath(); c.ellipse(p.x, p.y, r, r * .5, 0, 0, 7); c.stroke() }
      else if (p.k === 'flash') glow(p.x, p.y, p.r * (.4 + f), p.col, (1 - f) ** 2 * .85)
      else if (p.k === 'fly') { const e = f * f * (3 - 2 * f), a = p.a, b = p.b, x = a.x + (b.x - a.x) * e, y = a.y + (b.y - a.y) * e - Math.sin(Math.PI * e) * p.arc; glow(x, y, p.r * 1.5, p.col, .7); if (Math.random() < .8) P.push({ k: 'dot', x, y, vx: rnd(-24, 24), vy: rnd(-24, 24), r: rnd(1.5, 3.5), col: p.col, t: 0, d: rnd(.3, .7) });
        if (p.img) { c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; const s = p.r * 2 * (1 + Math.sin(Math.PI * e) * .35); c.save(); c.translate(x, y); c.rotate(e * 6.283 * p.spin); c.drawImage(p.img, -s / 2, -s / 2, s, s); c.restore(); c.globalCompositeOperation = 'lighter' } if (p.t + dt >= p.d && !p.done) { p.done = 1; p.end?.() } }
      else if (p.k === 'rays') { c.save(); c.translate(p.x, p.y); c.rotate(p.t * .5); c.globalAlpha = Math.sin(Math.PI * f) * .5; const g = c.createRadialGradient(0, 0, 0, 0, 0, p.r); g.addColorStop(0, '#fff'); g.addColorStop(.3, p.col); g.addColorStop(1, p.col + '00'); c.fillStyle = g; for (let i = 0; i < 12; i++) { c.rotate(.5236); c.beginPath(); c.moveTo(0, 0); c.lineTo(p.r, -p.r * .07); c.lineTo(p.r, p.r * .07); c.fill() } c.restore() } }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  const burst = (q, col, n, v, g = 120) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), s = rnd(.25, 1) * v; P.push({ k: 'dot', x: q.x, y: q.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .8 - v * .25, r: rnd(1.6, 4.2), col, g, drag: 1.6, t: 0, d: rnd(.5, 1.2) }) } };
  const ring = (q, col, r1, t = 0, w = 5) => P.push({ k: 'ring', x: q.x, y: q.y, r0: 6, r1, col, w, t: -t, d: .7 });
  const pop = (el, frames, o) => { try { el?.animate(frames, { easing: 'cubic-bezier(.2,.9,.3,1.3)', ...o }) } catch (e) { } };
  /* the light runs from a plinth to the dais, then the figure answers */
  function run(line, spot, col, delay = 0, end) { const a = at(spot), b = at(HERO); if (!a || !b) return; ring(a, col, 90 * a.k * 1.6, delay); P.push({ k: 'fly', a, b, arc: 26, r: 9, col, spin: 0, t: -delay - .05, d: .38, end }) }
  function after(d, act = {}) {
    root = d; const C = act.colors || {}, S = act.spots || {}, L = act.lines || []; if (calm()) return; sheet(); dirty = true; amb = L.map(k => C[k]).filter(Boolean); if (!amb.length) amb = ['#ffd98a'];
    live(d);
    const T = act.type, hero = d.querySelector('.ju-hero'), prop = k => d.querySelector(`.ju-line[data-sel=${k}] img`), hop = (k, t = 0) => pop(prop(k), [{ transform: 'none' }, { transform: 'translateY(-16%) scale(1.14) rotate(-5deg)', offset: .4 }, { transform: 'none' }], { duration: 520, delay: t });
    if (T === 'open') { pop(d.querySelector('.ju-pn'), [{ transform: 'scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320 }); Object.keys(S).forEach((k, i) => pop(d.querySelector(`.ju-line[data-sel=${k}]`), [{ transform: 'translateY(-60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: 140 + i * 55, fill: 'backwards' })) }
    if (T === 'open' || T === 'who') { pop(hero, [{ opacity: 0, transform: 'translate(-50%,-92%) scale(.9)' }, { opacity: 1, transform: 'translate(-50%,-81.7%)' }], { duration: 420 }); const q = at(HERO); if (q) ring(q, amb[0], 190 * q.k, .2) }
    if (T === 'open' || T === 'who' || T === 'sel') { d.querySelectorAll('.ju-road,.ju-mixer,.ju-det').forEach((b, i) => pop(b, [{ transform: 'translateX(26px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: i * 55, fill: 'backwards', easing: 'ease-out' })); d.querySelector('.ju-road')?.classList.add('play') }
    if (T === 'sel' && S[act.id]) { hop(act.id); snd('card-slide', .5); const q = at(S[act.id]); if (q) burst(q, C[act.id], 16, 130); if (L.includes(act.id)) run(act.id, S[act.id], C[act.id], .06); else if (q) ring(q, '#8f8aa8', 130 * q.k) }
    if (T === 'tier') pop(d.querySelector('.ju-det .ju-orb'), [{ transform: 'rotateY(90deg)' }, { transform: 'none' }], { duration: 380 });
    if (T === 'mix' || T === 'unmix') { const inn = T === 'mix', slot = d.querySelectorAll('.ju-slots i')[inn ? L.length - 2 : L.length - 1], card = d.querySelector(`[data-mix=${act.id}] .ju-medal`), col = C[act.id];
      if (slot && card) { const s = mid(slot.getBoundingClientRect()), m = mid(card.getBoundingClientRect()), img = card, full = slot.querySelector('img'); if (inn && full) pop(full, [{ opacity: 0 }, { opacity: 0, offset: .92 }, { opacity: 1 }], { duration: 440, easing: 'linear' });
        P.push({ k: 'fly', a: inn ? m : s, b: inn ? s : m, arc: 46, r: 20, col, img, spin: inn ? 1 : -1, t: 0, d: .42, end: () => { const e = inn ? s : m; burst(e, col, 14, 110); P.push({ k: 'flash', x: e.x, y: e.y, r: 46, col, t: 0, d: .35 }) } }) }
      snd('card-slide', .6); if (inn && S[act.id] && L.includes(act.id)) { hop(act.id, 120); run(act.id, S[act.id], col, .16) }
      pop(d.querySelector('.ju-det .ju-orb'), [{ transform: 'scale(.6) rotate(-40deg)', opacity: .2 }, { transform: 'scale(1.18)', opacity: 1, offset: .6 }, { transform: 'none' }], { duration: 520, delay: 200, fill: 'backwards' }) }
    if (T === 'wear') { snd('mg-buff', .7); L.forEach((k, i) => { if (!S[k]) return; hop(k, i * 90); run(k, S[k], C[k], i * .09) }); const q = at(HERO), h = at(CHEST); if (!q) return; const t = .42 + L.length * .09;
      setTimeout(() => { if (!root?.isConnected) return; const q = at(HERO), h = at(CHEST); if (!q) return; L.forEach((k, i) => { burst(h, C[k], 34, 300, 180); ring(q, C[k], (230 + i * 60) * q.k, i * .08, 8) }); P.push({ k: 'flash', x: h.x, y: h.y, r: 210 * h.k * 1.4, col: C[L[0]], t: 0, d: .55 }, { k: 'rays', x: h.x, y: h.y, r: 420 * h.k, col: C[L[L.length - 1]], t: 0, d: act.fresh ? 2.4 : 1.1 });
        pop(root.querySelector('.ju-hero'), [{ transform: 'translate(-50%,-81.7%)' }, { transform: 'translate(-50%,-93%) scale(1.1)', offset: .35 }, { transform: 'translate(-50%,-81.7%)' }], { duration: 620 }); snd(act.fresh ? 'quest-done' : 'level-up', .6) }, t * 1000);
      pop(d.querySelector('.ju-name'), [{ transform: 'translateX(-50%) scale(.3,1)', opacity: 0 }, { transform: 'translateX(-50%) scale(1.12)', opacity: 1, offset: .7 }, { transform: 'translateX(-50%)' }], { duration: 560, delay: t * 1000, fill: 'backwards' });
      if (act.fresh) { const b = document.createElement('div'); b.className = 'ju-found'; b.innerHTML = '<small>ค้นพบอาชีพใหม่</small><b></b>'; b.querySelector('b').textContent = act.name; d.querySelector('.ju-stage').append(b); setTimeout(() => b.remove(), 3000) } }
  }
  /* what answers the mouse: the stage turns a little, a weapon under the pointer sparks, cards lean toward it */
  function live(d) {
    const st = d.querySelector('.ju-stage'), sc = d.querySelector('.ju-scene'); if (!st) return;
    st.onpointermove = e => { const r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; sc.style.setProperty('--px', (-x * 14).toFixed(1) + 'px'); sc.style.setProperty('--py', (-y * 7).toFixed(1) + 'px'); st.style.setProperty('--hx', (-x * 10).toFixed(1) + 'px') };
    st.onpointerleave = () => { sc.style.setProperty('--px', '0px'); sc.style.setProperty('--py', '0px'); st.style.setProperty('--hx', '0px') };
    d.querySelectorAll('.ju-line').forEach(b => b.addEventListener('pointerenter', () => { const r = b.getBoundingClientRect(), col = b.style.getPropertyValue('--c') || '#ffd98a'; if (!b.classList.contains('lock')) burst(mid(r), col.trim(), 7, 70, -40) }));
    d.querySelectorAll('.ju-mixin,.ju-form').forEach(b => { b.onpointermove = e => { const r = b.getBoundingClientRect(); b.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 16).toFixed(1) + 'deg'); b.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 20).toFixed(1) + 'deg') }; b.onpointerleave = () => { b.style.setProperty('--rx', '0deg'); b.style.setProperty('--ry', '0deg') } });
  }
  window.JobsFx = { after, stop, _count: () => P.length };
})();
