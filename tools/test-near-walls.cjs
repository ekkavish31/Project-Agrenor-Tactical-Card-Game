/* v98.1741 · the walls round a battle field sink on the camera's side only (js/field-live-low.js). Run: node tools/test-near-walls.cjs */
const fs = require('fs'), path = require('path'), assert = require('node:assert/strict');
const root = path.join(__dirname, '..'), src = fs.readFileSync(path.join(root, 'js/field-live-low.js'), 'utf8');
(async () => {
  const { lowWalls } = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
  /* a square room: a high wall all round, a pillar in the middle, a deeper pool of blocked water */
  const R = 5, E = 7, LV = .5, c = q => Math.max(-R, Math.min(R, q));
  const at = (u, v) => { const a = c(u), b = c(v); return Math.max(Math.abs(a), Math.abs(b)) === R ? { k: 'blocked', level: 3 } : !a && !b ? { k: 'blocked', level: 3 } : a === 2 && b === 2 ? { k: 'blocked', water: true, level: 0 } : { k: 'floor', level: 0 } };
  const W = lowWalls({ R, E, at, floor: (u, v) => at(u, v).level * LV, LV });
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [0, -1]]) {
    const k = W.look([a, b]), K = (u, v) => k[W.ix(u, v)], m = [a * R, b * R];
    assert.ok(K(...m) > .9, 'the near wall is low'); assert.ok(K(-m[0], -m[1]) < .1, 'the far wall stays tall'); assert.ok(K(0, 0) < .1, 'cover in the middle stays');
    assert.ok(K(a * (R + 2), b * (R + 2)) > .9, 'and the land behind the near wall goes down with it') }
  assert.equal(W.own[W.ix(2, 2)], 0, 'water is no wall'); assert.equal(W.own[W.ix(1, 0)], 0, 'nor is open floor');
  const gl = fs.readFileSync(path.join(root, 'js/field-live-gl.js'), 'utf8'); assert.match(gl, /LOW\.turn\(/); assert.match(gl, /LOW\.fresh/);
  console.log('near walls PASS');
})().catch(e => { console.error(e); process.exit(1) });
