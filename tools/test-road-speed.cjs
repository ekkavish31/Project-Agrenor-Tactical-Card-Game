#!/usr/bin/env node
/* Walking speed by ground (creator 19 Dec 2026): main road ×1.5 · side road ×1.25 · elsewhere ×1, in the 3D town (js/town3d/road-speed.js +
   js/town3d/nav.js) and on the world map (js/world-gen.js stepCost). Paths count TIME: walkers keep to roads and cut across only when it pays.
   Run: node tools/test-road-speed.cjs */
const path = require('path'), ROOT = path.join(__dirname, '..');
let pass = 0, fail = 0; const ok = (c, msg) => { if (c) { pass++; console.log('✓ ' + msg) } else { fail++; console.log('✗ ' + msg) } };
(async () => {
  const { walkGrid } = await import(path.join(ROOT, 'js/town3d/nav.js'));
  const { roadSpeed, ROAD_SPEED } = await import(path.join(ROOT, 'js/town3d/road-speed.js'));
  const open = { hit: () => false };
  const plen = (a, p) => { let d = 0, q = a; for (const x of p) { d += Math.hypot(x[0] - q[0], x[1] - q[1]); q = x } return d };
  // an L-shaped main road: (-20,0) → (20,0) → (20,20)
  const L = { roads: [{ type: 'cobble', w: 4, pts: [[-20, 0], [20, 0], [20, 20]] }], plaza: null };
  const sp = roadSpeed(L), N = walkGrid(open, 30, { step: 0.5, speedAt: sp });
  ok(sp(0, 0) === 1.5 && sp(0, 1.9) === 1.5 && sp(0, 3) === 1 && roadSpeed({ roads: [{ type: 'dirt', w: 3, pts: [[0, 0], [9, 0]] }] })(3, 0) === 1.25, 'speeds: main ×1.5 · lane ×1.25 · grass ×1');
  // corner (-20,0) → (20,20): road 60 m = 40 s-units, straight over grass 44.7 → keep to the road
  let p = N.findPath(-20, 0, 20, 20);
  ok(p.length >= 2 && plen([-20, 0], p) > 55, 'long way round on the road beats a slightly shorter grass diagonal (' + plen([-20, 0], p).toFixed(1) + ' m walked)');
  // (-20,0) → (-20,12): straight over grass is far quicker → cut across
  p = N.findPath(-20, 0, -20, 12);
  ok(plen([-20, 0], p) < 14, 'a short hop off the road goes straight (' + plen([-20, 0], p).toFixed(1) + ' m)');
  // without speeds the old behaviour (straight line) stays
  p = walkGrid(open, 30, { step: 0.5 }).findPath(-20, 0, 20, 20);
  ok(p.length === 1 && plen([-20, 0], p) < 46, 'no speed field = straight line as before');
  // Fernvale's baked plan: a walk across town spends most of its length on roads / the square
  const PLAN = require(path.join(ROOT, 'js/town3d/layouts/fernvale-plan.json')), fs = roadSpeed(PLAN), FN = walkGrid(open, PLAN.half - 2, { step: 0.5, speedAt: fs });
  const pairs = [[[-60, 50], [60, -50]], [[-70, -10], [40, 60]], [[30, 70], [-50, -60]]];
  for (const [a, b] of pairs) {
    const q = FN.findPath(a[0], a[1], b[0], b[1]); let on = 0, all = 0, s = a;
    for (const x of q) { const d = Math.hypot(x[0] - s[0], x[1] - s[1]), n = Math.ceil(d / 0.5); for (let k = 0; k < n; k++) { const f = (k + 0.5) / n; if (fs(s[0] + (x[0] - s[0]) * f, s[1] + (x[1] - s[1]) * f) > 1) on++; all++ } s = x }
    const straight = Math.hypot(b[0] - a[0], b[1] - a[1]); let sOn = 0; for (let k = 0; k < 200; k++) { const f = (k + 0.5) / 200; if (fs(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f) > 1) sOn++ }
    ok(on / all > sOn / 200, `Fernvale ${a} → ${b}: ${Math.round(on / all * 100)} % on road (straight line ${Math.round(sOn / 2)} %)`);
  }
  ok(ROAD_SPEED.main === 1.5 && ROAD_SPEED.lane === 1.25 && ROAD_SPEED.other === 1, 'town speeds are the creator\'s numbers');
  // world map
  global.window = global; global.location = { search: '' }; global.localStorage = { getItem: () => null };
  require(path.join(ROOT, 'js/world-norchorthal.js')); const G = require(path.join(ROOT, 'js/world-gen.js'));
  const w = G.generate(7), T = Object.values(w.tiles), tg = T.find(t => t.road === 'main' && t.biome === 'grass'), tl = T.find(t => t.road === 'lane' && t.biome === 'grass'), g0 = T.find(t => !t.road && !t.river && t.biome === 'grass');
  ok(tg && tl && g0 && Math.abs(G.stepCost(g0) / G.stepCost(tg) - 1.5) < 1e-9 && Math.abs(G.stepCost(g0) / G.stepCost(tl) - 1.25) < 1e-9, 'world: grass hex on main road ×1.5 · side road ×1.25 faster');
  ok(T.every(t => t.road === false || t.road === 'main' || t.road === 'lane') && w.towns.filter(t => t.icon === 'city').every(t => { const p = G.path(w, w.home, t); return p.filter(x => w.tiles[G.key(x.c, x.r)].road === 'main').length > p.length * 0.8 }), 'world: roads to the capitals are main roads');
  console.log(`test-road-speed: ${pass} passed · ${fail} failed`); process.exit(fail ? 1 : 0);
})();
