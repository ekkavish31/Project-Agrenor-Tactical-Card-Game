// v98.1643 · the battle animation check (battle-check.html): what its automatic check calls wrong, the hand-turned clock, and that everything it asks the battle for is there.   node tools/test-battle-check.cjs
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), { judge, judgePose, hold } = require('../js/battle-check.js');
/* ---- the automatic check ---- */
const hand = o => ({ how: 'hand', pose: 'strike', dir: 'SE', wk: 'sword', on: true, fist: { x: .5, y: .5 }, tip: { x: .6, y: .6 }, ...o }), stow = { how: 'stow', pose: 'idle', dir: 'SE' };
assert.deepEqual(hold(hand()), []); assert.equal(hold(hand({ on: false })).length, 1, 'the grip is not on the body');
assert.equal(hold(hand({ wk: 'staff', tip: { x: .4, y: .5 } })).length, 1, 'a staff pointing away from the foe'); assert.deepEqual(hold(hand({ wk: 'staff', dir: 'SW', tip: { x: .4, y: .5 } })), []); assert.deepEqual(hold(hand({ tip: { x: .4, y: .5 } })), [], 'a sword is swung past the foe');
assert.equal(judgePose('guard', { how: 'float' }, true).length, 1); assert.equal(judgePose('strike', stow, true).length, 1); assert.deepEqual(judgePose('idle', stow, true), []); assert.deepEqual(judgePose('strike', null, false), [], 'monsters carry nothing of their own'); assert.deepEqual(judgePose('strike', { how: 'painted' }, true), []);
const f = (wp, o) => ({ t: 0, look: { hp: 9, pose: 'strike', fx: 0, palm: true, wp, ...o } }), texts = (fr, armed = true) => judge(fr, armed).map(x => x.text);
assert.deepEqual(texts([f(hand()), f(hand(), { fx: 1 }), f(stow), f(stow)]), [], 'put away after the effect');
assert.equal(texts([f(hand()), f(stow, { fx: 1 }), f(stow, { fx: 1 }), f(stow)]).length, 1, 'put away while his effect still plays'); assert.deepEqual(texts([f(stow, { fx: 1 }), f(stow, { fx: 1 })]), [], 'he never took it out');
assert.deepEqual(texts([f(hand()), f(stow, { fx: 1 }), f(hand())]), [], 'one picture between two poses is not seen'); assert.equal(texts([f(null), f(null, { charging: true, palm: false }), f(null, { charging: true, palm: false })], false).length, 1, 'a charge with no place, monsters too');
assert.deepEqual(judge([f(hand()), f(hand({ on: false })), f(hand({ on: false }))], true)[0].at, [1, 2], 'the frames to look at');
/* ---- the clock ---- */
(async () => {
  const src = read('js/check-clock.js'), log = [], page = clock => { const w = { raf: [], performance: { now: () => 1000 }, Date: { now: () => 5000 }, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame(cb) { w.raf.push(cb) }, cancelAnimationFrame() { }, MessageChannel, HTMLImageElement: class { set src(v) { } get src() { return '' } addEventListener() { } }, HTMLMediaElement: class { play() { } }, console, top: { __AG_BENCH: clock ? { clock: true, errors: [] } : undefined } }; w.window = w; vm.runInContext(src, vm.createContext(w)); return w };
  const plain = page(false); assert.equal(plain.CheckClock, undefined); assert.equal(plain.setTimeout, setTimeout, 'nothing is touched in play'); assert.equal(plain.raf.length, 0);
  const real = setTimeout, w = page(true); w.CheckClock.hold(); const t0 = w.performance.now();
  w.setTimeout(() => log.push('b'), 50); w.setTimeout(() => { log.push('a'); Promise.resolve().then(() => w.setTimeout(() => log.push('a2'), 20)) }, 10); w.requestAnimationFrame(t => log.push('draw ' + (t - t0))); const gone = w.setTimeout(() => log.push('never'), 5); w.clearTimeout(gone);
  await new Promise(r => real(r, 30)); assert.deepEqual(log, [], 'it stands still until it is turned'); await w.CheckClock.step(40); assert.deepEqual(log, ['a', 'a2', 'draw 40']); await w.CheckClock.step(10); assert.deepEqual(log.slice(3), ['b']); assert.equal(w.performance.now() - t0, 50);
  /* ---- the wiring ---- */
  const tool = read('js/battle-check.js'), battle = read('js/town-battle.js'), box = battle.slice(battle.indexOf('window.__SANDBOX = (() =>'), battle.indexOf('let mysteryBusy'));
  for (const [, m] of tool.matchAll(/\bB\.(\w+)\(/g)) assert.match(box, new RegExp('\\b' + m + '(:|\\()'), '__SANDBOX.' + m + ' is gone');
  /* ---- the ready-made events ---- */
  const { LIST } = require('../js/battle-presets.js'), monsters = battle.slice(battle.indexOf('const MON = {'), battle.indexOf('const ALLY = {')), friends = battle.slice(battle.indexOf('const ALLY = {'), battle.indexOf('const ALLY_ART')) + read('js/village-life.js').split('ALLY_STATS')[1]; assert.ok(Object.keys(LIST).length >= 8);
  for (const [id, E] of Object.entries(LIST)) {
    const marks = E.cast.map(c => c[4]), done = new Set(); assert.equal(new Set(marks).size, marks.length, id + ': a mark is used twice'); assert.equal(new Set(E.cast.map(c => c[1] + ',' + c[2])).size, marks.length, id + ': two fighters on one cell'); assert.ok(tool.includes(E.place.includes('+') ? `'${E.place}':` : E.place + ':'), id + ': its place'); assert.ok(E.name && E.about && E.zoom > 0);
    for (const [who, u, v, dir] of E.cast) { assert.ok(who === 'hero' || new RegExp('\\b' + who.replace('ally:', '') + ': \\{').test(who.startsWith('ally:') ? friends : monsters), id + ': ' + who); assert.ok(Math.abs(u) <= 7 && Math.abs(v) <= 7 && /^(SE|SW|NE|NW)$/.test(dir), id) }
    const know = m => [].concat(m).forEach(x => assert.ok(marks.includes(x), `${id}: nobody is marked ${x}`)), K = { wait: async () => { }, all: p => marks.filter(m => m.startsWith(p)), hit: async l => l.forEach(([a, t]) => { know(a); know(t); done.add('hit') }) };
    for (const n of ['walk', 'go', 'pose', 'face', 'skill', 'boss', 'fell']) K[n] = async m => { know(m); done.add(n) }; K.fx = async (k, t, a) => { know(t); know(a); done.add('fx') }; await E.run(K); assert.ok(done.size, id + ': nothing happens');
  }
  const html = read('battle-check.html'); for (const [, id] of tool.matchAll(/\$\('(\w+)'\)/g)) assert.ok(html.includes('id="' + id + '"'), '#' + id);
  const field = read('battle-field.html'); assert.ok(field.indexOf('js/bench-probe.js') < field.indexOf('js/check-clock.js') && field.indexOf('js/check-clock.js') < field.indexOf('js/ui-preload-list.js'), 'the clock comes before every script that keeps time');
  assert.match(battle, /let PROBE = null;/); assert.ok(read('js/dev-window.js').includes('battle-check.html'), 'the way in');
  console.log('PASS battle check'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1) });
