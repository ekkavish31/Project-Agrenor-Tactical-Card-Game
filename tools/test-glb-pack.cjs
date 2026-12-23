/* The website's packed 3D models (tools/glb-pack.cjs → js/glb-pack.js) come back as they were: same JSON, whole numbers, colours, corners and pictures exact, floats within half a grid step.
   node tools/test-glb-pack.cjs [every=15] [first=0]      every 15th model; 1 = all of them (about 90 s; first=0…3 with every=4 runs it in four parts) */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { pack } = require('./glb-pack.cjs');
const ROOT = path.join(__dirname, '../assets/village-town'), every = +process.argv[2] || 15, first = +process.argv[3] || 0;
if (!fs.existsSync(ROOT)) { console.log('no assets/: skipped'); process.exit(0) }
const all = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'r18d-review') walk(p) } else if (/\.glb(\.gz)?$/.test(e.name)) all.push(p) } })(ROOT); all.sort();
(async () => {
  const { openGlb } = await import('../js/glb-pack.js'); let bad = 0, n = 0, was = 0, now = 0, off = 0; const fail = (f, t) => { bad++; console.log('FAIL', path.relative(ROOT, f), t) };
  for (let i = first; i < all.length; i += every) {
    const f = all[i], s = fs.readFileSync(f), a = s[0] === 0x1f ? zlib.gunzipSync(s) : s, p = pack(s); n++; if (!p) { fail(f, 'not packed'); continue }
    const b = Buffer.from(await openGlb(new Uint8Array(p).buffer)); was += s.length; now += Math.min(p.length, s.length); if (b.length !== a.length) { fail(f, 'length'); continue }
    const jl = a.readUInt32LE(12), J = JSON.parse(a.toString('utf8', 20, 20 + jl)), o = 28 + jl, floats = new Set(); if (a.compare(b, 0, o, 0, o)) fail(f, 'header');
    const pos = new Set((J.meshes || []).flatMap(m => m.primitives.map(q => q.attributes.POSITION)));
    J.accessors.forEach((c, k) => { if (c.componentType !== 5126) return; floats.add(c.bufferView); const v = o + (J.bufferViews[c.bufferView].byteOffset || 0), m = c.count * { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[c.type], lim = pos.has(k) ? .00021 : .0005;
      let d = 0; for (let q = 0; q < m; q++) d = Math.max(d, Math.abs(a.readFloatLE(v + q * 4) - b.readFloatLE(v + q * 4))); if (pos.has(k)) off = Math.max(off, d); if (!(d <= lim)) fail(f, 'accessor ' + k + ' off by ' + d) });
    J.bufferViews.forEach((v, k) => { const q = o + (v.byteOffset || 0); if (!floats.has(k) && a.compare(b, q, q + v.byteLength, q, q + v.byteLength)) fail(f, 'view ' + k + ' changed') });
  }
  const plain = new Uint8Array([103, 108, 84, 70, 1]).buffer; if (await openGlb(plain) !== plain) { bad++; console.log('FAIL a plain .glb is left alone') }
  console.log(`${bad ? 'FAIL' : 'PASS'} · ${n} of ${all.length} models · ${(was / 1e6).toFixed(1)} → ${(now / 1e6).toFixed(1)} MB · positions off by at most ${(off * 1000).toFixed(2)} mm`); process.exit(bad ? 1 : 0);
})();
