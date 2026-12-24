/* Independent footprint placement and 2:1 fit invariants.
   Pure Node: browser-independent regressions for saved map edits. */
'use strict';
const assert = require('node:assert/strict');
const G = require('../js/piece-geometry.js');
const point = (m, p) => ({ x: m[0] * p.x + m[2] * p.y, y: m[1] * p.x + m[3] * p.y });
const pts = [{ x: -120, y: -20 }, { x: 0, y: 70 }, { x: 180, y: -10 }];
for (const mode of ['balanced', 'height', 'width']) {
  const r = G.fit(pts, mode), e = G.edges(pts.map(p => point(r.correction, p)));
  assert(Math.abs(e.m1 - .5) < 1e-10); assert(Math.abs(e.m2 + .5) < 1e-10);
  if (mode === 'height') assert.equal(r.correction[3], 1);
  if (mode === 'width') assert.equal(r.correction[0], 1);
  if (mode === 'balanced') assert(Math.abs(r.correction[0] * r.correction[3] - 1) < 1e-10);
}
assert.equal(G.fit([{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 200, y: 0 }]), null);
assert.equal(G.fit([{ x: 0, y: 0 }, { x: 0, y: 70 }, { x: 200, y: 0 }]), null);
// The composition must correct the displayed art, even with a previous flip/rotation/shear.
const prior = [-.8, -.2, .3, 1.1], displayed = pts.map(p => point(prior, p)), fit = G.fit(displayed, 'balanced', prior);
assert(fit); const after = G.edges(pts.map(p => point(fit.matrix, p)));
assert(Math.abs(after.m1 - .5) < 1e-10); assert(Math.abs(after.m2 + .5) < 1e-10);
const o = { sw: 2, sh: 4, fw: 1, fh: 2, orderU: 3, orderV: -2, blockU: -1, blockV: 2, artX: 90, artY: 50 };
assert.deepEqual(G.footprint(o, 10, 20), { u0: 12, u1: 14, v0: 16, v1: 20 });
assert.deepEqual(G.footprint(o, 10, 20, true), { u0: 8.5, u1: 9.5, v0: 21, v1: 23 });
assert.deepEqual(G.rect({ x: 0, y: 0, w: 10, h: 20 }, { x: 0, y: 0 }, { artX: 20, artY: 30, pm: [2, 0, 0, .5] }), { x: 20, y: 30, w: 20, h: 10 });
const duplicate = G.extra({ pm: [1, 0, 0, 1], ...o, block: true }); duplicate.pm[0] = 9;
assert.equal(G.extra({ pm: [1, 0, 0, 1] }).pm[0], 1); assert.equal(duplicate.block, true);
console.log('PASS geometry: separate world footprints, bounds, composed fit and all 3 fit modes');
