/* v98.1643 · the hand-turned clock of the battle animation check (battle-check.html · js/battle-check.js). Second script of battle-field.html.
   In normal play it finds no check session (window.top.__AG_BENCH.clock) and returns at once: nothing is wrapped.
   With one, performance.now, Date.now, setTimeout / setInterval and requestAnimationFrame of this frame run on a clock the check page turns:
     CheckClock.hold() stops it · CheckClock.run() lets it follow real time again (pictures still load in real time either way)
     await CheckClock.step(ms) moves it on by ms: the timers due go off in order, then one frame is drawn — so every picture of a move is caught, however slow the computer is */
(function () {
  'use strict';
  let B = null; try { B = window.top.__AG_BENCH || null } catch (e) { }
  if (!B?.clock || window === window.top) return;
  const real = { now: performance.now.bind(performance), raf: window.requestAnimationFrame.bind(window), later: window.setTimeout.bind(window) }, epoch = Date.now() - real.now();
  let t = real.now(), last = t, held = false, n = 1e6; const timers = new Map(); let frames = new Map();
  const fault = e => { console.error(e); if (B.errors?.length < 50) B.errors.push(String(e?.message || e)) }, call = (f, a) => { try { typeof f === 'function' ? f(...a) : 0 } catch (e) { fault(e) } };
  Object.defineProperty(performance, 'now', { value: () => t, configurable: true }); Date.now = () => Math.round(epoch + t);
  const add = (f, ms, a, every) => { timers.set(++n, { at: t + Math.max(0, +ms || 0), f, a, every: every ? Math.max(4, +ms || 0) : 0 }); return n };
  window.setTimeout = (f, ms, ...a) => add(f, ms, a); window.setInterval = (f, ms, ...a) => add(f, ms, a, true);
  window.clearTimeout = window.clearInterval = id => { timers.delete(id) };
  window.requestAnimationFrame = f => { frames.set(++n, f); return n }; window.cancelAnimationFrame = id => { frames.delete(id) };
  function due() { for (let guard = 0; guard < 500; guard++) { let id = 0, best = null; for (const [k, x] of timers) if (x.at <= t && (!best || x.at < best.at)) { best = x; id = k } if (!best) return; if (best.every) best.at = t + best.every; else timers.delete(id); call(best.f, best.a) } }
  function draw() { const go = frames; frames = new Map(); for (const f of go.values()) call(f, [t]) }
  function pump() { const r = real.now(), dt = Math.min(60, r - last); last = r; if (!held) { t += dt; due(); draw() } }
  const chain = () => { pump(); real.raf(chain) }; real.raf(chain); (function slow() { if (real.now() - last > 200) pump(); real.later(slow, 120) })();   /* the second one keeps it going when the page is not drawn */
  const breathe = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r() }; c.port2.postMessage(0) });   /* lets the awaits of the turn code go on between two timers */
  /* pictures on their way (the check waits for them before it takes a move) */
  let loading = 0; const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  Object.defineProperty(HTMLImageElement.prototype, 'src', { ...src, set(v) { loading++; let open = true; const done = () => { if (open) { open = false; loading-- } }; this.addEventListener('load', done, { once: true }); this.addEventListener('error', done, { once: true }); src.set.call(this, v) } });
  /* silent: a move is played slower or faster than it sounds */
  HTMLMediaElement.prototype.play = () => Promise.resolve(); for (const A of [window.AudioContext, window.webkitAudioContext]) if (A) A.prototype.resume = () => Promise.resolve(), A.prototype.createBufferSource = (f => function () { const n = f.call(this); n.start = () => {}; return n })(A.prototype.createBufferSource);
  window.CheckClock = { loading: () => loading, hold: () => { held = true }, run: () => { held = false; last = real.now() }, get held() { return held }, now: () => t, draw,
    async step(ms, onFrame) { for (let left = ms; left > 0; left -= 10) { t += Math.min(10, left); due(); await breathe() } draw(); return onFrame?.() } };
})();
