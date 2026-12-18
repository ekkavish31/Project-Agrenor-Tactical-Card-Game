#!/usr/bin/env node
/* Town land plots (js/town3d/towngen.js lotPlan · 18 Dec 2026): every building gets a lot whose surface, edge, path and
   decor follow the town's look (theme.js LOT_LOOKS), and the lots stay tidy.
     · at least 80 % of buildings get a lot · lots never overlap each other
     · lot surfaces / edges come from the town's look (a snow town never gets lawn or flowers)
     · decor props are models the 3D catalog lists, stay off roads and footpaths, and keep the doors clear
   Model bounds: tools/town/fixtures/info-2026-12-17.json (no browser needed). Run: node tools/test-town-lots.cjs */
const path = require('path');
const ROOT = path.join(__dirname, '..');
const INFO = require('./town/fixtures/info-2026-12-17.json');
const CAT = require(path.join(ROOT, 'js/asset-catalog-3d.js'));
let fail = 0, pass = 0;
const ok = (c, msg) => { if (c) pass++; else { fail++; console.log('  ✗ ' + msg) } };
const segD = (px, pz, a, b) => { const vx = b[0] - a[0], vz = b[1] - a[1], l = vx * vx + vz * vz || 1, t = Math.max(0, Math.min(1, ((px - a[0]) * vx + (pz - a[1]) * vz) / l)); return Math.hypot(px - a[0] - vx * t, pz - a[1] - vz * t) };
function hit(A, B) {
  for (const ax of [...A.ax, ...B.ax]) {
    const d = Math.abs((B.c[0] - A.c[0]) * ax[0] + (B.c[1] - A.c[1]) * ax[1]);
    const r = O => O.h[0] * Math.abs(O.ax[0][0] * ax[0] + O.ax[0][1] * ax[1]) + O.h[1] * Math.abs(O.ax[1][0] * ax[0] + O.ax[1][1] * ax[1]);
    if (d > r(A) + r(B)) return false;
  }
  return true;
}
const shrink = (O, k) => ({ c: O.c, h: [O.h[0] - k, O.h[1] - k], ax: O.ax });
(async () => {
  const m = await import(path.join(ROOT, 'js/town3d/towngen.js')), T = await import(path.join(ROOT, 'js/town3d/theme.js'));
  const runs = [{ town: 'fernvale', seed: 3, layout: 'fernvale' }, { town: 'brookmere', seed: 3 }, { town: 'vinehollow', seed: 2 }, { town: 'haven', seed: 6 }, { town: 'thornwatch', seed: 5 }, { town: 'lakenhold', seed: 8 }, { town: 'northgate', seed: 4 }];
  for (const r of runs) {
    const K = m.themeFor(CAT, r.town, r.seed), L = m.generate(r.seed, INFO, { theme: K, layout: r.layout ? await m.loadLayout(r.layout) : null }), tag = `${r.town} seed ${r.seed}`;
    const blds = L.buildings.filter(b => b.kind !== 'fountain');
    ok(L.lots.length >= Math.floor(blds.length * 0.8), `${tag}: only ${L.lots.length} lots for ${blds.length} buildings`);
    for (let i = 0; i < L.lots.length; i++) for (let j = i + 1; j < L.lots.length; j++) ok(!hit(shrink(L.lots[i], 0.05), shrink(L.lots[j], 0.05)), `${tag}: lots ${L.lots[i].of} and ${L.lots[j].of} overlap`);
    const look = T.LOT_LOOKS[K.lots.key], names = l => l.map(([n]) => n);
    const allowed = new Set([...names(look.home), ...names(look.paved), ...names(look.work), ...names(look.apron)]);
    for (const t of L.lots) {
      ok(allowed.has(t.surf), `${tag}: ${t.of} surface ${t.surf} is not in the ${K.lots.key} look`);
      if (K.lots.snow) ok(!['lawn', 'meadow'].includes(t.surf) && t.edge !== 'flowers', `${tag}: ${t.of} has ${t.surf}/${t.edge} in a snow town`);
    }
    const decor = L.props.filter(p => p.lot);
    for (const p of decor) {
      ok(!!CAT.byId(p.model), `${tag}: ${p.model} is not in the 3D catalog`);
      const road = Math.min(...L.roads.map(R => Math.min(...R.pts.map((q, i) => i ? segD(p.x, p.z, R.pts[i - 1], q) : 1e9)) - R.w / 2));
      ok(road > 0.3, `${tag}: ${p.model} at ${p.x},${p.z} is ${road.toFixed(2)} m from a road`);
      ok(!L.paths.some(P => P.pts.some((q, i) => i && segD(p.x, p.z, P.pts[i - 1], q) < 0.6)), `${tag}: ${p.model} at ${p.x},${p.z} stands on a footpath`);
      ok(!L.buildings.some(b => b.door && Math.hypot(b.door[0] - p.x, b.door[1] - p.z) < 0.9), `${tag}: ${p.model} at ${p.x},${p.z} blocks a door`);
    }
    if (K.lots.snow) ok(!decor.some(p => /flower|lupin|herb|pond/.test(p.model)), `${tag}: flowers in a snow town`);
    console.log(`  ${tag} (${K.lots.key}): ${L.lots.length}/${blds.length} lots · ${decor.length} decor · ${L.paths.filter(p => p.mat).length}/${L.paths.length} paths laid`);
  }
  console.log(`test-town-lots: ${pass} passed · ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
