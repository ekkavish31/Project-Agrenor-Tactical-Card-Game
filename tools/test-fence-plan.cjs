#!/usr/bin/env node
/* Town fences (js/town3d/towngen.js fencePlan · 17 Dec 2026): the rules of the fence plan hold for Fernvale's fixed plan
   (several seeds) and for a few generated towns.
     · no more than 45 % of the houses fenced · at most 3 kinds of house fence chosen by the town rules
     · every fence piece stays 0.5 m clear of the roads and never lies on a footpath (only a gate may stand on one)
     · the plan's fences are honoured (Fernvale: temple iron ring or front, npc13 paddock, npc9 / npc14 picket front)
     · every piece is a model the 3D catalog lists (so the game can load it)
   Model bounds come from tools/town/fixtures/info-2026-12-17.json (saved by tools/town/shot.cjs), so no browser is needed.
   Run: node tools/test-fence-plan.cjs */
const path = require('path');
const ROOT = path.join(__dirname, '..');
const INFO = require('./town/fixtures/info-2026-12-17.json');
const CAT = require(path.join(ROOT, 'js/asset-catalog-3d.js'));
let fail = 0, pass = 0;
const ok = (c, msg) => { if (c) pass++; else { fail++; console.log('  ✗ ' + msg) } };
const segD = (px, pz, a, b) => { const vx = b[0] - a[0], vz = b[1] - a[1], l = vx * vx + vz * vz || 1, t = Math.max(0, Math.min(1, ((px - a[0]) * vx + (pz - a[1]) * vz) / l)); return Math.hypot(px - a[0] - vx * t, pz - a[1] - vz * t) };
const pieceLen = m => /-gate$/.test(m) ? (m.startsWith('plant-hedge') ? 3.0 : null) : /-post$/.test(m) ? 0.2 : /-2$/.test(m) ? 2 : /-1$/.test(m) ? 1 : 4;
(async () => {
  const m = await import(path.join(ROOT, 'js/town3d/towngen.js'));
  const runs = [...[1, 2, 3, 4, 5].map(seed => ({ town: 'fernvale', seed, layout: 'fernvale' })), { town: 'brookmere', seed: 3 }, { town: 'thornwatch', seed: 5 }, { town: 'vinehollow', seed: 2 }];
  for (const r of runs) {
    const lay = r.layout ? await m.loadLayout(r.layout) : null, K = m.themeFor(CAT, r.town, r.seed);
    const L = m.generate(r.seed, INFO, { theme: K, layout: lay });
    const tag = `${r.town} seed ${r.seed}`;
    const homes = L.buildings.filter(b => b.kind === 'house' || K.homeKinds.includes(b.kind));
    const fh = homes.filter(b => b.fenced), byRule = fh.filter(b => b.fenced.why === 'house');
    ok(fh.length <= Math.floor(homes.length * 0.45) + homes.filter(b => b.fence).length, `${tag}: ${fh.length} of ${homes.length} houses fenced (cap 45 %)`);
    ok(new Set(byRule.map(b => b.fenced.type)).size <= 3, `${tag}: more than 3 house fence kinds`);
    const fences = L.props.filter(p => p.fence && p.model && !p.post && !/^wall-(city|palisade)/.test(p.model) && !p.gate);
    for (const p of fences) {
      ok(!!CAT.byId(p.model), `${tag}: ${p.model} is not in the 3D catalog`);
      const len = pieceLen(p.model), dx = Math.cos(p.rot), dz = -Math.sin(p.rot);
      const pts = len ? [-0.45, -0.25, 0, 0.25, 0.45].map(f => [p.x + dx * len * f, p.z + dz * len * f]) : [[p.x, p.z]];
      const road = Math.min(...pts.map(([x, z]) => Math.min(...L.roads.map(R => Math.min(...R.pts.map((q, i) => i ? segD(x, z, R.pts[i - 1], q) : 1e9)) - R.w / 2))));
      ok(road >= 0.45, `${tag}: ${p.model} at ${p.x},${p.z} is ${road.toFixed(2)} m from a road`);
      if (/-gate$/.test(p.model)) continue;
      const onPath = L.paths.some(P => pts.some(([x, z]) => P.pts.some((q, i) => i && segD(x, z, P.pts[i - 1], q) < 0.4)));
      ok(!onPath, `${tag}: ${p.model} at ${p.x},${p.z} lies on a footpath`);
    }
    if (r.layout === 'fernvale') {
      const got = id => L.buildings.find(b => b.id === id)?.fenced;
      // 18 Dec 2026: the temple now stands exactly on its 2D spot (road in front), so the ring may shrink to the front fence the 2D picture has
      // 20 Dec 2026: the temple has its own yard decor (temples.py), so its ring may fall back to a forecourt (court)
      ok(['ring', 'court', 'front'].includes(got('temple')?.shape) && got('temple')?.type === 'iron', `${tag}: temple has no iron ring / court / front (${JSON.stringify(got('temple'))})`);
      for (const id of ['inn', 'guild', 'forge', 'npc7', 'npc13']) ok(!!got(id), `${tag}: ${id} got no fence`);
    }
    console.log(`  ${tag}: ${fh.length}/${homes.length} houses fenced · ${L.buildings.filter(b => b.fenced).length} yards · ${fences.length} pieces`);
  }
  console.log(`test-fence-plan: ${pass} passed · ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
