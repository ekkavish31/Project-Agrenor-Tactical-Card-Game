#!/usr/bin/env node
/* Door steps, porches and decks of the 3D town are walked ON (user, 23 Dec 2026: people sank into the stairs).
   js/town3d/scene.js townBlocks(): floor · ground · climb, read by js/town3d/nav.js and village-3d.html. Run: node tools/test-door-steps.cjs */
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
let pass = 0, fail = 0; const ok = (c, msg) => { if (c) { pass++; console.log('✓ ' + msg) } else { fail++; console.log('✗ ' + msg) } };
(async () => {
  const { townBlocks } = await import(path.join(ROOT, 'js/town3d/scene.js')), { walkGrid } = await import(path.join(ROOT, 'js/town3d/nav.js'));
  // a porch 1 m up with a flight of steps on its south side only
  const porch = { min: [-2, -2], max: [2, 2], blocks: [{ role: 'post', x: -9, z: -9, r: .1 }], floors: [{ x: 0, z: 0, w: 6, d: 4, h: 1.04 }, { x: 0, z: 2.25, w: 4, d: .5, h: .79 }, { x: 0, z: 2.75, w: 4, d: .5, h: .54 }, { x: 0, z: 3.25, w: 4, d: .5, h: .29 }] };
  const W = townBlocks({ buildings: [{ model: 'p', x: 0, z: 0, rot: 0 }], props: [], trees: [] }, { p: porch }), N = walkGrid(W, 12, { step: .5, rad: .35 });
  ok(W.floor(0, 0) === 1 && Math.abs(W.floor(0, 2.75) - .5) < 1e-9 && W.floor(0, 5) === 0, 'height of the porch, a step and the ground');
  let jump = 0, sink = 0, last = W.ground(0, 6); for (let z = 6; z >= 0; z -= .02) { const h = W.ground(0, z); jump = Math.max(jump, Math.abs(h - last)); sink = Math.max(sink, W.floor(0, z) - h); last = h }
  ok(sink < 1e-9 && jump < .06, 'walking up: feet never under a step, no jump (largest ' + jump.toFixed(3) + ' m per 2 cm)');
  ok(W.climb(0, 6, 0, 0) && !W.climb(0, -6, 0, 0) && !W.climb(6, 0, 0, 0) && W.ground(0, -2.1) === 0, 'up by the steps, not up the bare side');
  const p = N.findPath(0, -6, 0, 0); ok(p.length > 1 && [[0, -6], ...p].every((q, i, l) => !i || W.climb(...l[i - 1], ...q)) && p.some(q => q[1] > 2), 'from behind, the path goes round to the steps');
  // Fernvale as it is played: every door still has a way to it, and its steps carry
  const dir = path.join(ROOT, 'assets/village-town/3d-r18/'), L = JSON.parse(fs.readFileSync(path.join(ROOT, 'js/town3d/layouts/fernvale-r18-wild.json'))), info = {};
  for (const b of [...L.buildings, ...L.props, ...L.trees]) if (b.model && !info[b.model]) { const f = dir + b.model + '.site.json', s = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : {};
    const I = info[b.model] = { min: [0, 0], max: [0, 0], blocks: (s.blocks || []).map(B => ({ ...B, z: -B.y })), floors: (s.floors || []).map(F => ({ x: F.x, z: -F.y, w: F.w, d: F.d, h: F.z })) }; if (!I.blocks.length) I.blocks = [{ role: 'floor' }] }
  const T = townBlocks(L, info), G = walkGrid(T, L.half - 2, { step: .5, rad: .5 }), start = G.centre(...G.nearestFree(0, 12)), lost = [], flat = [];
  const doors = L.buildings.filter(b => b.door); for (const b of doors) {
    const f = b.face || [0, 1], c = G.nearestFree(b.door[0] + f[0] * .6, b.door[1] + f[1] * .6, 6); if (!c || !G.findPath(...start, ...G.centre(...c)).length) lost.push(b.model);
    if (info[b.model].floors.length) { let h = 0; for (let x = -2; x <= 2; x += .2) for (let z = -2; z <= 2; z += .2) h = Math.max(h, T.floor(b.door[0] + x, b.door[1] + z)); if (h < .15) flat.push(b.model) } }
  ok(doors.length > 20 && !lost.length, `Fernvale: a way to all ${doors.length} doors ${lost}`); ok(!flat.length, 'Fernvale: steps found at the doors of every house that has them ' + flat);
  const html = fs.readFileSync(path.join(ROOT, 'village-3d.html'), 'utf8');
  ok(/W\.climb\(H\.x, H\.z, x, z\)/.test(html) && /return \[x, z, W\.ground\(x, z\)\]/.test(html) && /sp\.position\.set\(H\.x,W\.ground/.test(html), 'the page stands the hero and everybody else on the steps');
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
