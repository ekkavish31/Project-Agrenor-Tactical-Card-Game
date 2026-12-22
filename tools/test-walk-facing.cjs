/* v98.1542 · which walk picture each heading shows: front first, never facing away from the side walked to (no moonwalk) */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
let now = 0;
const ctx = { performance: { now: () => now }, localStorage: { getItem: () => null, setItem() { }, removeItem() { } } }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/walk-speed.js'), 'utf8'), ctx);
const D = ctx.WalkSpeed.dir;
/* heading in ground degrees (E 0 · S 90 · W 180 · N 270) → grid step */
const step = deg => { const a = deg * Math.PI / 180, x = Math.cos(a), y = Math.sin(a); return [(x + y) / 2, (y - x) / 2] };
const at = (deg, prev = null) => D.pick(...step(deg), prev);
for (const [deg, want] of [[0, 'SE'], [180, 'SW'], [45, 'SE'], [135, 'SW'], [340, 'SE'], [200, 'SW'], [330, 'SE'], [210, 'SW'], [315, 'NE'], [225, 'NW'], [280, 'NE'], [260, 'NW'], [100, 'SW'], [80, 'SE']])
  assert.strictEqual(at(deg), want, `heading ${deg}: ${at(deg)} != ${want}`);
assert.strictEqual(at(270, 'SW'), 'NW', 'straight up keeps the left side'); assert.strictEqual(at(90, 'NW'), 'SW', 'straight down keeps the left side');
for (let deg = 0; deg < 360; deg++) for (const prev of [null, 'SE', 'SW', 'NE', 'NW']) {
  const x = Math.cos(deg * Math.PI / 180), got = at(deg, prev);
  if (Math.abs(x) > .11) assert.strictEqual(got[1], x > 0 ? 'E' : 'W', `moonwalk at ${deg} from ${prev}: ${got}`);
}
/* a walker that turns from right-down to left-down is not left facing right */
const o = {}; for (; now < 1000; now += 16) D.face(o, ...step(60)); assert.strictEqual(o.raw8, 'SE');
const t0 = now; while (D.face(o, ...step(120)) !== 'SW') { now += 16; assert(now - t0 < 200, 'moonwalked longer than 0.2 s after turning') }
/* zig-zag every frame (bumping a table) keeps one picture */
const z = {}; let changes = 0, last = null; for (let i = 0; i < 120; i++, now += 16) { const r = D.face(z, ...step(i % 2 ? 70 : 110)); if (last && r !== last) changes++; last = r }
assert(changes <= 1, 'flickers ' + changes);
console.log('walk facing: all cases passed');
