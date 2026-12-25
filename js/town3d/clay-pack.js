// Clay models (assets/village-town/3d-clay2/*.clay.gz) are stored as byte planes of small steps, about 45 % smaller than the same model as a
// GLB, so that the whole of Fernvale fits in the site's 1 GB. The layout is described in tools/buildings/clay/pack.py, which writes them.
//   isClay(buffer)                      after gunzip: is this a packed clay model?
//   unpackClay(THREE, buffer, metres)   → { mesh, cloth }   metres: positions as floats (js/town3d/fx3d.js measures the models with cloth), else 16 bits with a scale
const UV = 2048, OCT = 15, COL = 42;   // the same steps as pack.py

export const isClay = b => { const u = new Uint8Array(b, 0, 4); return u[0] === 67 && u[1] === 76 && u[2] === 65 && u[3] === 89 };

export const unpackClay = (THREE, buf, metres = false) => clayMesh(THREE, decodeClay(buf, metres), metres);

// v98.1656 · the same, unpacked in a worker (js/town3d/clay-worker.js): a town has some 200 models and each held the page up for up to a third of a second. Without workers it is done here.
let crew = null, turn = 0, asked = 0, home = 0; const waiting = new Map();
function dismiss() { for (const w of crew || []) w.terminate(); crew = []; for (const w of waiting.values()) w(null); waiting.clear() }
export async function clayAway(THREE, buf, metres = false) {
  if (!crew) try {
    crew = Array.from({ length: Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) - 1)) }, () => { const w = new Worker(new URL('./clay-worker.js', import.meta.url), { type: 'module' });
      w.onerror = dismiss; w.onmessage = e => { const f = waiting.get(e.data.id); waiting.delete(e.data.id); f?.(e.data.d || null);
        clearTimeout(home); if (!waiting.size) home = setTimeout(() => { if (waiting.size) return; dismiss(); crew = null }, 15000) }; return w });   // sent home when the town stands
  } catch { crew = [] }
  const d = crew.length ? await new Promise(ok => { clearTimeout(home); const id = ++asked; waiting.set(id, ok); crew[turn++ % crew.length].postMessage({ id, buf, metres }) }) : null;
  return d ? clayMesh(THREE, d, metres) : unpackClay(THREE, buf, metres);   // a broken file throws here, as it always did
}

export function decodeClay(buf, metres = false) {
  const hl = new DataView(buf).getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hl))), B = new Uint8Array(buf), { n, t } = H; let o = 8 + hl;
  const P = metres ? new Float32Array(n * 3) : new Uint16Array(n * 4), pw = metres ? 3 : 4, U = new Uint16Array(n * 2), N = new Int8Array(n * 4), C = new Uint8Array(n * 4).fill(255), I = n < 65535 ? new Uint16Array(t * 3) : new Uint32Array(t * 3);
  const two = (out, w, a, put) => { let v = 0; for (let i = 0, hi = o + n; i < n; i++) { const q = B[o + i] | B[hi + i] << 8; v += q & 1 ? -((q + 1) >> 1) : q >> 1; out[i * w + a] = put(v) } o += 2 * n };
  for (let a = 0; a < 3; a++) two(P, pw, a, metres ? v => v * H.sc + H.lo[a] : v => v);
  for (let a = 0; a < 2; a++) two(U, 2, a, v => Math.round(v / UV * 65535));
  for (let i = 0, x = 0, y = 0; i < n; i++) {   // octahedron → direction
    x = (x + B[o + i]) << 24 >> 24; y = (y + B[o + n + i]) << 24 >> 24; let a = x / OCT, b = y / OCT; const c = 1 - Math.abs(a) - Math.abs(b);
    if (c < 0) { const k = a; a = (1 - Math.abs(b)) * (a >= 0 ? 1 : -1); b = (1 - Math.abs(k)) * (b >= 0 ? 1 : -1) } const l = 127 / (Math.hypot(a, b, c) || 1); N[i * 4] = Math.round(a * l); N[i * 4 + 1] = Math.round(b * l); N[i * 4 + 2] = Math.round(c * l);
  } o += 2 * n;
  for (let i = 0, g = 0, r = 0, b = 0; i < n; i++) { g = (g + B[o + i]) & 255; r = (r + B[o + n + i]) << 24 >> 24; b = (b + B[o + 2 * n + i]) << 24 >> 24; C[i * 4] = (g + r) / COL * 255 + .5; C[i * 4 + 1] = g / COL * 255 + .5; C[i * 4 + 2] = (g + b) / COL * 255 + .5 } o += 3 * n;
  for (let i = 0, m = 3 * t, top = 0; i < m; i++) { const v = top - (B[o + i] | B[o + m + i] << 8 | B[o + 2 * m + i] << 16); I[i] = v; if (v === top) top++ }
  return { P, U, N, C, I, lo: H.lo, sc: H.sc, cloth: H.cloth || [] };
}

function clayMesh(THREE, { P, U, N, C, I, lo, sc, cloth }, metres) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', metres ? new THREE.BufferAttribute(P, 3) : new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(P, 4), 3, 0));
  const nb = new THREE.InterleavedBuffer(N, 4); g.setAttribute('normal', metres ? new THREE.BufferAttribute(N.filter((_, i) => i % 4 < 3), 3, true) : new THREE.InterleavedBufferAttribute(nb, 3, 0, true)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ name: 'clay-pieces', vertexColors: true })); if (!metres) { m.position.fromArray(lo); m.scale.setScalar(sc) }
  return { mesh: m, cloth };
}
