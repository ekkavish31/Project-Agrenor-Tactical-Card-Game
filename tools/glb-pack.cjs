/* 23 Dec 2026 · packs a .glb for the website (read by js/glb-pack.js, where the layout is described). Used by tools/build-site.cjs; tested by tools/test-glb-pack.cjs.
   Whole numbers, colours, corners and pictures stay exact. Floats are rounded to a grid nobody can see: positions 0.2 mm (0.4 mm in models over 8 m), texture places 1/16384
   (an eighth of a pixel of the 2048 atlas), normals 1/1024.
   pack(bytes of a .glb or .glb.gz) → gzipped packed file, or null when the model is of a kind it does not know (the caller then ships the file as it was) */
'use strict';
const zlib = require('zlib');
const SIZE = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, WIDE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

function pack(file) {
  const d = file[0] === 0x1f && file[1] === 0x8b ? zlib.gunzipSync(file) : file; if (d.toString('latin1', 0, 4) !== 'glTF') return null;
  const jl = d.readUInt32LE(12), json = d.toString('utf8', 20, 20 + jl).trimEnd(), J = JSON.parse(json); if (20 + jl >= d.length) return null;
  const bin = d.readUInt32LE(20 + jl), b0 = 28 + jl, use = new Map(), role = {};
  for (const m of J.meshes || []) for (const p of m.primitives) { for (const [k, i] of Object.entries(p.attributes)) role[i] = k; if (p.indices != null) role[p.indices] = 'corner' }
  (J.accessors || []).forEach((a, i) => { if (a.bufferView != null) use.set(a.bufferView, [...(use.get(a.bufferView) || []), { ...a, role: role[i] }]) });
  const views = [], parts = [], order = J.bufferViews.map((v, i) => ({ i, at: v.byteOffset || 0, len: v.byteLength, stride: v.byteStride })).sort((a, b) => a.at - b.at); let end = 0;
  const raw = (at, n) => { if (n > 0) { views.push({ k: 'raw', at, n }); parts.push(d.subarray(b0 + at, b0 + at + n)) } };
  for (const v of order) {
    if (v.at < end) return null; raw(end, v.at - end); end = v.at + v.len;
    const A = use.get(v.i), a = A?.[0], S = a && SIZE[a.componentType], step = a && (v.stride || S * WIDE[a.type]);
    if (!a || A.length > 1 || a.byteOffset || a.sparse || !WIDE[a.type] || step % S) { raw(v.at, v.len); continue }
    const n = a.count, w = step / S, o = b0 + v.at, full = Math.min(n * step, v.len); if (n * step > v.len) { raw(v.at, v.len); continue }
    const zig = q => (q << 1) ^ (q >> 31), planes = (get, S) => { const P = Buffer.allocUnsafe(n * w * S); for (let c = 0; c < w; c++) for (let i = 0; i < n; i++) { const q = get(i, c); for (let s = 0; s < S; s++) P[(c * S + s) * n + i] = q >>> (8 * s) } return P };
    const get = { 5120: 'readInt8', 5121: 'readUInt8', 5122: 'readInt16LE', 5123: 'readUInt16LE', 5125: 'readUInt32LE', 5126: 'readFloatLE' }[a.componentType], num = (i, c) => d[get](o + i * step + c * S);
    if (a.role === 'corner') {
      const P = Buffer.allocUnsafe(n * 3); let top = 0, ok = true; for (let i = 0; i < n && ok; i++) { const x = num(i, 0), e = top - x; if (e < 0 || e > 0xffffff) ok = false; if (x === top) top++; P[i] = e; P[n + i] = e >> 8; P[2 * n + i] = e >> 16 }
      if (ok) { views.push({ k: 'top', at: v.at, n, w: 1, size: S }); parts.push(P) } else { views.push({ k: 'int', at: v.at, n, w: 1, size: S }); parts.push(ints()) }
    } else if (a.componentType === 5126) {
      let g = 1 / 1024; if (a.role === 'POSITION') { const ext = Math.max(...a.max.map((x, k) => x - a.min[k])); g = ext > 8 ? .0004 : .0002 } else if (/^TEXCOORD/.test(a.role)) g = 1 / 16384;
      const last = new Array(w).fill(0); let ok = true; const P = planes((i, c) => { const x = Math.round(num(i, c) / g), q = x - last[c]; last[c] = x; if (!(Math.abs(q) < 0x7fffff)) ok = false; return zig(q) }, 3);
      if (!ok) { raw(v.at, v.len); continue } views.push({ k: 'grid', at: v.at, n, w, step: g }); parts.push(P);
    } else if (S === 1 && /^COLOR/.test(a.role) && w >= 3) {
      const P = Buffer.allocUnsafe(n * w); let g = 0, r = 0, b = 0, l = 0; for (let i = 0; i < n; i++) { const p = o + i * w, G = d[p + 1], R = d[p] - G, B = d[p + 2] - G; P[i] = G - g; P[n + i] = R - r; P[2 * n + i] = B - b; if (w > 3) { P[3 * n + i] = d[p + 3] - l; l = d[p + 3] } g = G; r = R; b = B }
      views.push({ k: 'rgb', at: v.at, n, w }); parts.push(P);
    } else { views.push({ k: 'int', at: v.at, n, w, size: S }); parts.push(ints()) }
    raw(v.at + full, v.len - full);
    function ints() {   // steps wrap round at the size of the number, so every value comes back exactly
      const last = new Array(w).fill(0), sh = 32 - 8 * S; return planes((i, c) => { const x = num(i, c) | 0, q = ((x - last[c]) << sh) >> sh; last[c] = x; return S === 1 ? q : zig(q) }, S) }
  }
  raw(end, bin - end);
  const h = Buffer.from(JSON.stringify({ json, bin, views })), l = Buffer.alloc(4); l.writeUInt32LE(h.length);
  return zlib.gzipSync(Buffer.concat([Buffer.from('GLBP'), l, h, ...parts]), { level: 9 });
}
module.exports = { pack };
