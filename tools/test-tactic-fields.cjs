/* v98.1632 · node tools/test-tactic-fields.cjs — random forest fields with a problem (js/tactic-fields.js) and the three rules they lean on: vines hold, the crocodile drags, ranged monsters keep their range */
const path = require('path'), fs = require('fs'), assert = require('assert/strict'), J = f => path.join(__dirname, '..', 'js', f);
const SP = globalThis.SetPieces = require(J('set-pieces.js')) || globalThis.SetPieces, TF = require(J('tactic-fields.js')), B = require(J('flat-battle.js'));
let n = 0; const test = (name, f) => { f(); n++; console.log('ok ', name) }, FOREST = ['wolf', 'bandit', 'bat', 'sporeCap', 'webSpinner', 'forestBear'];
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;

test('400 fields of each problem: valid, two separate ways, nobody starts close, 20–55 % closed', () => {
  for (const p of Object.keys(TF.PIECES)) for (let s = 1; s <= 400; s++) { const sc = TF.get(p, s), err = TF.check(sc); assert.deepEqual(err, [], p + ':' + s + '\n' + sc.map.join('\n'));
    let shut = 0; for (let u = -7; u <= 7; u++) for (let v = -7; v <= 7; v++) if (!SP.walk(sc, u, v)) shut++; assert.ok(shut / 225 >= .2 && shut / 225 <= .55, p + ':' + s + ' closed ' + shut) } });
test('the same seed gives the same field; seeds differ', () => { const a = TF.get('choke', 5, 2).map.join(), b = TF.get('choke', 5, 3).map.join(); assert.equal(a, b); assert.ok(new Set(Array.from({ length: 60 }, (_, i) => TF.get('choke', i + 1).map.join())).size > 50) });
test('?tf= is read, and nonsense gives no field', () => { const q = s => TF.fromQuery(new URLSearchParams(s)); assert.equal(q('tf=ledge:7:3').edge, 3); for (const s of ['', 'tf=', 'tf=xx:1:1', 'tf=choke:a']) assert.equal(q(s), null) });
test('teams: the met foe is in and first, only monsters of the forest, every size 2–5', () => {
  const r = rng(9); for (const foe of [...FOREST, 'shadowWolf', 'kobold']) for (let k = 2; k <= 5; k++) for (let i = 0; i < 40; i++) { const t = TF.plan({ biome: 'forest', foe, n: k, allowed: FOREST, dang: r(), rnd: r }); assert.equal(t.kinds.length, t.tf.startsWith('ledge') && k > 2 ? k - 1 : k); assert.equal(t.kinds[0], foe); assert.ok(t.kinds.every(x => x === foe || FOREST.includes(x))); assert.ok(t.kinds.filter(x => x === foe).length <= 2) }
  for (let i = 0; i < 80; i++) assert.ok(!TF.plan({ biome: 'forest', foe: 'wolf', n: 4, allowed: FOREST.filter(k => k !== 'forestBear'), rnd: r }).kinds.includes('forestBear'), 'calm bears stay out'); assert.equal(TF.plan({ biome: 'sand', foe: 'slime', n: 3, allowed: ['slime'] }), null) });
test('places: one cell each, the web spinner on the high ground, the bear in the short way · edge 1: neither', () => {
  for (const p of ['choke', 'ledge']) for (let s = 1; s < 40; s++) { const k = ['wolf', 'webSpinner', 'forestBear', 'bandit', 'bat'], sc = TF.get(p, s, 2), at = TF.place(sc, k); assert.equal(new Set(at.map(a => a.u + ',' + a.v)).size, 5); assert.equal(SP.cell(sc, at[1].u, at[1].v).level, 2); assert.equal(at[2].role, 'gate'); assert.ok(TF.place(TF.get(p, s, 1), k.slice(0, 3)).every(a => a.role === 'striker')) } });

const mk = (kind, d, o = {}) => { const st = B.create({ bounds: { u0: -7, v0: -7, u1: 7, v1: 7 }, kindAt: () => 'normal', levelAt: () => 0, cards: true, ct: true, rng: () => .1, hero: { u: 0, v: 0, hp: 200, maxHp: 200 }, allies: [{ u: 5, v: 5, key: 'bram', kind: 'ally', name: 'b', hp: 50, maxHp: 50, atk: 5, move: 4, range: 1, order: 'charge' }], monsters: [{ u: d, v: 0, kind, move: 4, hp: 90, maxHp: 90, ...o }] }); for (const u of st.units) { u.speed = 8; u.ct = u.id === 'hero' ? 99 : 50 } return st };
test('vines hold a companion, a monster and the hero for one whole turn, then leave one turn free', () => {
  const st = mk('bat', -6, { v: -6 }), at = u => u.u + ',' + u.v, was = st.units.map(at); for (const u of st.units) u.sts = { bind: 1 };
  B.runCT(st); assert.ok(B.hero(st).sts.bind, 'the hero is still held in his turn'); B.endTurnCT(st); assert.ok(!B.hero(st).sts?.bind); assert.deepEqual(st.units.map(at), was); assert.equal(B.inflict(st, B.hero(st), 'bind', 1), null, 'not again at once');
  B.endTurnCT(st); assert.notDeepEqual(st.units.slice(1).map(at), was.slice(1), 'free again'); assert.equal(B.inflict(st, B.hero(st), 'bind', 1), 'bind') });
test('the swamp crocodile reaches two cells and drags its prey in', () => {
  global.window = global.window || {}; require(J('monster-dex.js')); const M = (global.MONSTER_DEX || global.window.MONSTER_DEX).swampCroc; assert.equal(M.range, 2); const st = mk('swampCroc', 2, { range: M.range, move: 0 }), m = B.monster(st); st.turn = 'monster'; st.cur = m; B.aiAct(st, m); assert.equal(B.hero(st).u, 1) });
test('a random fight gives its monsters their own range', () => { const s = fs.readFileSync(J('town-battle.js'), 'utf8'), l = s.split('\n').find(x => /const mons = SCENE \?/.test(x)); assert.match(l, /range: T\.range \|\| 1, hold/) });
console.log(n + ' tests passed');
