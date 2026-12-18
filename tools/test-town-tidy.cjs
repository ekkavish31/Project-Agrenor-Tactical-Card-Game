#!/usr/bin/env node
/* Tidy land plots (js/town3d/towngen.js · 18 Dec 2026, user: "put each plot's buildings, small props, ground and fences
   in the right, fitting place so it looks tidy"). Measured on Fernvale's fixed plan and generated towns:
     · houses keep a side gap of at least 1 m (roofs do not touch)
     · neighbouring lots in a street row share one boundary: no sliver of grass under 1 m between two lots
     · every yard, lot and fence prop of a building stands inside that building's lot (when it has one)
     · house fences run on their own lot's edge (paddocks beside a house excepted)
     · yard and lot props are square to their building (turned in 90° steps)
     · no street or wood tree grows inside a lot (orchards and the plan's own trees excepted)
   Model bounds: tools/town/fixtures/info-2026-12-17.json (no browser needed). Run: node tools/test-town-tidy.cjs [--report] */
const path = require('path');
const ROOT = path.join(__dirname, '..');
const INFO = require('./town/fixtures/info-2026-12-17.json');
const CAT = require(path.join(ROOT, 'js/asset-catalog-3d.js'));
const REPORT = process.argv.includes('--report');
let fail = 0, pass = 0;
const ok = (c, msg) => { if (c) pass++; else { fail++; if (fail < 400) console.log('  ✗ ' + msg) } };
const rot = (x, z, t) => [x * Math.cos(t) + z * Math.sin(t), -x * Math.sin(t) + z * Math.cos(t)];
const inBox = (O, x, z, m = 0) => { const dx = x - O.c[0], dz = z - O.c[1]; return Math.abs(dx * O.ax[0][0] + dz * O.ax[0][1]) <= O.h[0] + m && Math.abs(dx * O.ax[1][0] + dz * O.ax[1][1]) <= O.h[1] + m };
const rimDist = (O, x, z) => { const dx = x - O.c[0], dz = z - O.c[1], u = Math.abs(dx * O.ax[0][0] + dz * O.ax[0][1]), v = Math.abs(dx * O.ax[1][0] + dz * O.ax[1][1]);
  if (u <= O.h[0] && v <= O.h[1]) return Math.min(O.h[0] - u, O.h[1] - v); return Math.hypot(Math.max(u - O.h[0], 0), Math.max(v - O.h[1], 0)) };
function bbox(b) {   // a building's ground box from the model bounds
  const I = INFO[b.model], s = b.s || 1, hx = (I.max[0] - I.min[0]) / 2 * s, hz = (I.max[1] - I.min[1]) / 2 * s, c = rot((I.max[0] + I.min[0]) / 2 * s, (I.max[1] + I.min[1]) / 2 * s, b.rot);
  return { c: [b.x + c[0], b.z + c[1]], h: [hx, hz], ax: [rot(1, 0, b.rot), rot(0, 1, b.rot)] };
}
const gapOf = (A, B) => {   // smallest distance between two boxes (0 when they touch), sampled on A's rim
  let d = 1e9; for (let i = 0; i <= 12; i++) for (const [su, sv] of [[i / 6 - 1, -1], [i / 6 - 1, 1], [-1, i / 6 - 1], [1, i / 6 - 1]]) {
    const x = A.c[0] + A.ax[0][0] * A.h[0] * su + A.ax[1][0] * A.h[1] * sv, z = A.c[1] + A.ax[0][1] * A.h[0] * su + A.ax[1][1] * A.h[1] * sv;
    d = Math.min(d, inBox(B, x, z) ? 0 : rimDist(B, x, z)) }
  return d;
};
(async () => {
  const m = await import(path.join(ROOT, 'js/town3d/towngen.js'));
  const runs = [...[1, 3].map(seed => ({ town: 'fernvale', seed, layout: 'fernvale' })), { town: 'brookmere', seed: 3 }, { town: 'vinehollow', seed: 2 }, { town: 'haven', seed: 6 }, { town: 'thornwatch', seed: 5 }, { town: 'lakenhold', seed: 8 }, { town: 'northgate', seed: 4 }];
  const sum = {};
  for (const r of runs) {
    const K = m.themeFor(CAT, r.town, r.seed), L = m.generate(r.seed, INFO, { theme: K, layout: r.layout ? await m.loadLayout(r.layout) : null }), tag = `${r.town} seed ${r.seed}`;
    const homes = new Set(K.homeKinds), lotOf = new Map(L.lots.map(T => [T.bi, T]));
    const st = { trees: 0, homes: 0, tight: 0, slivers: 0, outside: 0, offRim: 0, skew: 0, props: 0, fences: 0 };
    // 1 · side gaps between houses (generated rows; a fixed plan keeps its 2D spots)
    const H = L.buildings.map((b, i) => ({ b, i, o: bbox(b) })).filter(x => homes.has(x.b.kind) && !x.b.fixed);
    st.homes = H.length;
    for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) { const g = gapOf(H[i].o, H[j].o); if (g < 1) st.tight++; ok(g >= 1, `${tag}: houses ${H[i].i} and ${H[j].i} only ${g.toFixed(2)} m apart`) }
    // 2 · slivers between lots of the same row (parallel, side by side)
    for (let i = 0; i < L.lots.length; i++) for (let j = i + 1; j < L.lots.length; j++) {
      const A = L.lots[i], B = L.lots[j]; if (Math.abs(A.ax[1][0] * B.ax[1][0] + A.ax[1][1] * B.ax[1][1]) < 0.995 || L.buildings[A.bi]?.fixed || L.buildings[B.bi]?.fixed) continue;   // a fixed plan keeps its 2D spots
      const g = gapOf(A, B), bad = g > 0.15 && g < 1; if (bad) st.slivers++; ok(!bad, `${tag}: a ${g.toFixed(2)} m sliver between lots of ${A.of} and ${B.of}`)
    }
    // 3 · props of a building inside its lot · square to it
    for (const p of L.props) {
      if (p.bi == null || !(p.lot || p.fence || p.of)) continue; const T = lotOf.get(p.bi); if (!T) continue; st.props++;
      const b = L.buildings[p.bi];
      if (p.fence && b.fenced && ['paddock', 'side'].includes(b.fenced.shape)) continue;
      const inn = inBox(T, p.x, p.z, p.fence ? 0.35 : 0.05); if (!inn) st.outside++; ok(inn, `${tag}: ${p.model} of ${T.of} stands outside its lot (${p.x},${p.z})`)
      if (p.fence && !p.post) { st.fences++; const rd = rimDist(T, p.x, p.z); if (rd > 0.45) st.offRim++; { ok(rd <= 0.45, `${tag}: fence ${p.model} of ${T.of} is ${rimDist(T, p.x, p.z).toFixed(2)} m off its lot edge`) } }
      if (!p.fence && !p.edge && !/^(crop|plant-flower|tree|kit-flower)/.test(p.model)) {
        const d = ((p.rot - b.rot) % (Math.PI / 2) + Math.PI / 2) % (Math.PI / 2), off = Math.min(d, Math.PI / 2 - d);
        if (off > 0.06) st.skew++; ok(off <= 0.06, `${tag}: ${p.model} of ${T.of} turned ${(off * 57.3).toFixed(0)}° off its house`)
      }
    }
    for (const tr of L.trees) { const bad = !tr.fixed && L.lots.some(T => inBox(T, tr.x, tr.z, -0.3)) && !L.plots.some(P => inBox(P, tr.x, tr.z, 0.5)); if (bad) st.trees++; ok(!bad, `${tag}: tree ${tr.model} at ${tr.x},${tr.z} stands inside a lot`) }
    sum[tag] = st;
    if (REPORT || fail) console.log(`  ${tag}: ${JSON.stringify(st)} · lots ${L.lots.length}/${L.buildings.length - 1} · fenced ${L.stats.fenced}`);
  }
  if (REPORT) { const t = {}; for (const s of Object.values(sum)) for (const [k, v] of Object.entries(s)) t[k] = (t[k] || 0) + v; console.log('  total', JSON.stringify(t)) }
  console.log(`test-town-tidy: ${pass} passed · ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
