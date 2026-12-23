/* v98.1571 · measuring and sandbox layer for the 3D performance check (perf-check.html) and the full-loop autoplay test (index.html?sandbox=1).
   The FIRST script of every game page. In normal play it finds no session and returns at once: nothing is wrapped, nothing is stored.
   With a session (the top page made one: window.__AG_BENCH) every same-origin frame gets
     1. a SANDBOX: localStorage / sessionStorage read the player's real values but keep every write in memory of the top page, so a test never touches the save
     2. BenchMeter: what the frame really costs, counted at WebGL itself so it is the same for the town, the battle, an inside map or a page written later
          BenchMeter.start() · BenchMeter.stop() → { frames, secs, fps, low1, worst, slow, cpu, gpu, tris, calls, hidden }
          BenchMeter.memory() → { tex, buf, rt (bytes on the graphics card, estimated from the formats) , contexts, lost }
   gpu = milliseconds the graphics card worked per frame (EXT_disjoint_timer_query_webgl2; null where the browser does not offer it). It is what tells
   "smooth because the screen stops at 60" from "smooth with nothing to spare". */
(function () {
  'use strict';
  let B = null;
  try { B = window.top.__AG_BENCH || null } catch (e) { }
  if (!B && window === window.top && (/[?&]sandbox=1\b/.test(location.search) && /(^|\/)(index\.html)?$/.test(location.pathname) || document.currentScript?.hasAttribute('data-bench'))) B = window.__AG_BENCH = { local: new Map(), session: new Map(), errors: [] };
  if (!B) return;
  const PAGE = location.pathname.split('/').pop() || 'index.html', fault = m => { if (B.errors.length < 50) B.errors.push(PAGE + ': ' + String(m).slice(0, 200)) };
  addEventListener('error', e => { if (e.message) fault(e.message) }); addEventListener('unhandledrejection', e => fault(e.reason?.message || e.reason));

  /* ---------- 1 · sandbox ---------- */
  /* the page still calls Storage.prototype (js/editor-store.js and js/town-maps.js wrap it), so the sandbox sits UNDER it: the native calls are answered here for the two sandboxed stores */
  const real = { local: window.localStorage, session: window.sessionStorage }, PROTO = Storage.prototype, OWN = new WeakMap();
  const N = Object.fromEntries(['getItem', 'setItem', 'removeItem', 'clear', 'key'].map(k => [k, PROTO[k]]));
  const count = Object.getOwnPropertyDescriptor(PROTO, 'length').get;
  for (const k in N) PROTO[k] = function (...a) { const o = OWN.get(this); return o ? o[k](...a) : N[k].apply(this, a) };
  function box(store, over) {   /* over: key → string, or null = removed */
    const get = k => { k = String(k); return over.has(k) ? over.get(k) : N.getItem.call(store, k) };
    const keys = () => { const out = []; for (let i = 0, n = count.call(store); i < n; i++) { const k = N.key.call(store, i); if (!over.has(k)) out.push(k) } for (const [k, v] of over) if (v !== null) out.push(k); return out };
    const api = { getItem: get, setItem: (k, v) => { over.set(String(k), String(v)) }, removeItem: k => { over.set(String(k), null) }, clear: () => { for (const k of keys()) over.set(k, null) }, key: i => keys()[i] ?? null };
    const P = new Proxy(Object.create(PROTO), {
      get: (t, k) => k === 'length' ? keys().length : k in PROTO ? PROTO[k] : typeof k === 'string' ? get(k) ?? undefined : undefined,
      set: (t, k, v) => { api.setItem(k, v); return true },
      deleteProperty: (t, k) => { api.removeItem(k); return true },
      has: (t, k) => k in PROTO || get(k) !== null,
      ownKeys: () => keys(),
      getOwnPropertyDescriptor: (t, k) => typeof k === 'string' && get(k) !== null ? { value: get(k), writable: true, enumerable: true, configurable: true } : undefined
    });
    OWN.set(P, api); return P;
  }
  for (const [name, k] of [['localStorage', 'local'], ['sessionStorage', 'session']]) Object.defineProperty(window, name, { value: box(real[k], B[k]), configurable: true });

  /* ---------- 2 · meter ---------- */
  try { performance.setResourceTimingBufferSize(6000) } catch (e) { }   // the browser keeps 250 by default; a 3D town loads more files than that
  const M = { on: false, calls: 0, tris: 0, cpu: 0, gpu: 0, gpuN: 0, dts: [], last: 0, t0: 0, hidden: false }, MEM = { tex: 0, buf: 0, rt: 0, contexts: 0, lost: 0 };
  const timers = new Map();   // gl → { ext, run (query of this frame), wait: [queries] }
  let inFrame = false;

  const triangles = (mode, n) => mode === 4 ? n / 3 : mode === 5 || mode === 6 ? Math.max(0, n - 2) : 0;
  function drew(gl, mode, n, copies) {
    if (!M.on) return; M.calls++; M.tris += triangles(mode, n) * copies;
    if (!inFrame) return; const t = timers.get(gl); if (!t || t.run || t.wait.length > 8) return;
    t.run = gl.createQuery(); gl.beginQuery(t.ext.TIME_ELAPSED_EXT, t.run);
  }
  function frameEnd() { for (const [gl, t] of timers) if (t.run) { gl.endQuery(t.ext.TIME_ELAPSED_EXT); t.wait.push(t.run); t.run = null } }
  function collect() {
    for (const [gl, t] of timers) while (t.wait.length) {
      const q = t.wait[0]; if (gl.isContextLost()) { t.wait.length = 0; break }
      if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break;
      if (!gl.getParameter(t.ext.GPU_DISJOINT_EXT)) { M.gpu += gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; M.gpuN++ }
      gl.deleteQuery(q); t.wait.shift();
    }
  }
  /* bytes per pixel by (sized or plain) internal format; anything not listed counts as 4 */
  const BPP = { 0x8229: 1, 0x1903: 1, 0x1909: 1, 0x1906: 1, 0x822B: 2, 0x822D: 2, 0x81A5: 2, 0x190A: 2, 0x8D62: 2, 0x1907: 3, 0x8051: 3, 0x8C41: 3, 0x881A: 8, 0x8CAD: 8, 0x8814: 16 };
  const COMP = { 0x83F0: .5, 0x83F1: .5, 0x8C4C: .5, 0x8C4D: .5, 0x9274: .5, 0x9275: .5 };   // block formats at half a byte per pixel (the others: one)
  const BIND = { 0x0DE1: 0x8069, 0x8513: 0x8514, 0x806F: 0x806A, 0x8C1A: 0x8C1D };   // target → its TEXTURE_BINDING
  const bound = (gl, target) => gl.getParameter(BIND[target >= 0x8515 && target <= 0x851A ? 0x8513 : target] || 0x8069);
  function put(kind, o, key, bytes) { if (!o) return; const L = o.__agBytes ||= {}; MEM[kind] += bytes - (L[key] || 0); L[key] = bytes }
  function drop(kind, o) { if (!o?.__agBytes) return; for (const v of Object.values(o.__agBytes)) MEM[kind] -= v; o.__agBytes = null }
  const mips = (w, h, levels) => { let n = 0; for (let i = 0; i < levels; i++) n += Math.max(1, w >> i) * Math.max(1, h >> i); return n };
  const sizeOf = s => s ? [s.videoWidth || s.naturalWidth || s.width || 0, s.videoHeight || s.naturalHeight || s.height || 0] : [0, 0];

  for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!C) continue; const P = C.prototype;
    const after = (name, fn) => { const f = P[name]; if (typeof f !== 'function') return; P[name] = function (...a) { const r = f.apply(this, a); fn(this, a); return r } };
    const before = (name, fn) => { const f = P[name]; if (typeof f !== 'function') return; P[name] = function (...a) { fn(this, a); return f.apply(this, a) } };
    after('getExtension', (gl, a) => { if (/lose_context/i.test(a[0])) letGo.add(gl) });
    before('drawArrays', (gl, a) => drew(gl, a[0], a[2], 1));
    before('drawElements', (gl, a) => drew(gl, a[0], a[1], 1));
    before('drawArraysInstanced', (gl, a) => drew(gl, a[0], a[2], a[3]));
    before('drawElementsInstanced', (gl, a) => drew(gl, a[0], a[1], a[4]));
    before('drawRangeElements', (gl, a) => drew(gl, a[0], a[3], 1));
    after('texStorage2D', (gl, a) => put('tex', bound(gl, a[0]), 'all', mips(a[3], a[4], a[1]) * (COMP[a[2]] || BPP[a[2]] || 4) * (a[0] === 0x8513 ? 6 : 1)));
    after('texStorage3D', (gl, a) => put('tex', bound(gl, a[0]), 'all', mips(a[3], a[4], a[1]) * a[5] * (COMP[a[2]] || BPP[a[2]] || 4)));
    after('texImage2D', (gl, a) => { const [w, h] = a.length > 6 ? [a[3], a[4]] : sizeOf(a[5]); put('tex', bound(gl, a[0]), a[0] + ':' + a[1], w * h * (BPP[a[2]] || 4)) });
    after('compressedTexImage2D', (gl, a) => put('tex', bound(gl, a[0]), a[0] + ':' + a[1], typeof a[6] === 'number' ? a[6] : a[6]?.byteLength || 0));
    after('generateMipmap', (gl, a) => { const t = bound(gl, a[0]), L = t?.__agBytes; if (L && !L.all) put('tex', t, 'mips', Object.entries(L).reduce((s, [k, v]) => k === 'mips' ? s : s + v, 0) / 3) });
    before('deleteTexture', (gl, a) => drop('tex', a[0]));
    after('bufferData', (gl, a) => put('buf', gl.getParameter(a[0] === 0x8893 ? 0x8895 : a[0] === 0x8892 ? 0x8894 : 0x8A28), 'all', typeof a[1] === 'number' ? a[1] : a[1]?.byteLength || 0));
    before('deleteBuffer', (gl, a) => drop('buf', a[0]));
    after('renderbufferStorage', (gl, a) => put('rt', gl.getParameter(0x8CA7), 'all', a[2] * a[3] * (BPP[a[1]] || 4)));
    after('renderbufferStorageMultisample', (gl, a) => put('rt', gl.getParameter(0x8CA7), 'all', a[3] * a[4] * (BPP[a[2]] || 4) * Math.max(1, a[1])));
    before('deleteRenderbuffer', (gl, a) => drop('rt', a[0]));
  }
  const seen = new WeakSet(), letGo = new WeakSet();   // letGo: a context the page gave back itself (it only asked for the card's name) is not a lost graphics card
  for (const K of [window.HTMLCanvasElement, window.OffscreenCanvas]) {
    if (!K) continue; const f = K.prototype.getContext;
    K.prototype.getContext = function (type, ...a) {
      const gl = f.call(this, type, ...a); if (!gl || !/^webgl/.test(type) || seen.has(gl)) return gl; seen.add(gl); MEM.contexts++;
      this.addEventListener?.('webglcontextlost', () => { if (!letGo.has(gl)) MEM.lost++; timers.delete(gl) });
      if (type === 'webgl2') { const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); if (ext) timers.set(gl, { ext, run: null, wait: [] }) }
      return gl;
    };
  }
  const raf = window.requestAnimationFrame;
  window.requestAnimationFrame = cb => raf.call(window, t => {
    if (!M.on) return cb(t);
    const a = performance.now(); inFrame = true;
    try { return cb(t) } finally { inFrame = false; frameEnd(); M.cpu += performance.now() - a }
  });
  function tick(t) { if (!M.on) return; collect(); if (M.last) M.dts.push(t - M.last); M.last = t; if (document.hidden) M.hidden = true; raf.call(window, tick) }

  const sum = a => a.reduce((x, y) => x + y, 0);
  /* frame times → the numbers of the report. low1 = the average fps of the slowest 1 % of the frames (at least one) */
  function stats(dts) {
    if (!dts.length) return { frames: 0, secs: 0, fps: 0, low1: 0, worst: 0, slow: 0 };
    const s = [...dts].sort((a, b) => b - a), n = Math.max(1, Math.round(s.length * .01)), total = sum(dts);
    return { frames: dts.length, secs: total / 1000, fps: dts.length * 1000 / total, low1: 1000 * n / sum(s.slice(0, n)), worst: s[0], slow: dts.filter(d => d > 50).length };
  }
  window.BenchMeter = {
    stats, memory: () => ({ ...MEM }),
    start() { Object.assign(M, { on: true, calls: 0, tris: 0, cpu: 0, gpu: 0, gpuN: 0, dts: [], last: 0, hidden: document.hidden }); raf.call(window, tick) },
    stop() {
      M.on = false; frameEnd(); collect(); const o = stats(M.dts), n = Math.max(1, o.frames);
      return { ...o, dts: M.dts, cpu: M.cpu / n, gpu: M.gpuN ? M.gpu / M.gpuN : null, tris: M.tris / n, calls: M.calls / n, hidden: M.hidden };
    }
  };
  if (window === window.top) window.__AG_REAL = { get: k => N.getItem.call(real.local, k), set: (k, v) => N.setItem.call(real.local, k, v) };   // the reports themselves are kept for the player
})();
