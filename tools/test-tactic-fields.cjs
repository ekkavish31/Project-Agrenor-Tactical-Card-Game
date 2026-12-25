/* v98.1635 · node tools/test-tactic-fields.cjs — random fields with a problem (js/tactic-fields.js) and the three rules they lean on: vines hold, the crocodile drags, ranged monsters keep their range */
const path = require('path'), fs = require('fs'), assert = require('assert/strict'), J = f => path.join(__dirname, '..', 'js', f);
const SP = globalThis.SetPieces = require(J('set-pieces.js')) || globalThis.SetPieces, TF = require(J('tactic-fields.js')), B = require(J('flat-battle.js'));
let n = 0; const test = (name, f) => { f(); n++; console.log('ok ', name) }, FOREST = ['wolf', 'bandit', 'bat', 'sporeCap', 'webSpinner', 'forestBear'];
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;

test('every problem, 300 seeds, and every land: valid, two separate ways, nobody starts close, 15–60 % closed', () => {
  const look = (p, s, land) => { const sc = TF.get(p, s, 2, land), err = TF.check(sc); assert.deepEqual(err, [], p + ':' + s + ' ' + land + '\n' + sc.map.join('\n'));
    let shut = 0; for (let u = -7; u <= 7; u++) for (let v = -7; v <= 7; v++) if (!SP.walk(sc, u, v)) shut++; assert.ok(shut / 225 >= .15 && shut / 225 <= .6, p + ':' + s + ' closed ' + shut); return sc };
  for (const p of Object.keys(TF.PIECES)) { for (let s = 1; s <= 300; s++) look(p, s, 'forest'); for (const land of Object.keys(TF.LAND)) for (let s = 1; s <= 30; s++) { const sc = look(p, s, land); if (p === 'bridge') assert.ok(sc.water.includes(1) && sc.mat.includes(2)) } } });
test('the ground shows the problem: a river really has water and a plank bridge, a trodden way starts at the party', () => {
  for (let s = 1; s < 40; s++) { const b = TF.get('bridge', s, 2, 'grass'), flat = b.map.join('');
    assert.deepEqual([b.water.filter(Boolean).length, b.mat.filter(x => x === 2).length], [flat.split('W').length - 1, flat.split('I').length - 1]); assert(b.water.some(Boolean) && b.mat.includes(2));
    for (const p of ['choke', 'road', 'bridge', 'mud']) { const c = TF.get(p, s, 2, 'grass'); assert(c.trail[(c.hero.v + c.R) * (2 * c.R + 1) + c.hero.u + c.R], p + ' ' + s) } }
  assert(!TF.get('ring', 3, 2, 'grass').trail.some(Boolean));
});
test('every own thing and cliff face named for a land is modelled', () => {
  const scenes = fs.readFileSync(J('field-r19-scenes.js'), 'utf8'), lands = fs.readFileSync(J('field-r19-lands.js'), 'utf8'), names = [...scenes.matchAll(/\b(?:things|big): \[([^\]]*)\]/g)].flatMap(m => m[1].match(/\w+/g)), faces = [...scenes.matchAll(/face: '(\w+)'/g)].map(m => m[1]);
  assert(names.length > 20 && faces.length >= 8); for (const k of new Set(names)) if (k !== 'rock') assert(new RegExp('^    ' + k + '\\(x, y, z', 'm').test(lands), k); for (const f of faces) assert(['strata', 'slab', 'basalt', 'bank'].includes(f), f);
});
test('the same seed gives the same field; seeds differ', () => { const a = TF.get('choke', 5, 2).map.join(), b = TF.get('choke', 5, 3).map.join(); assert.equal(a, b); assert.ok(new Set(Array.from({ length: 60 }, (_, i) => TF.get('choke', i + 1).map.join())).size > 50) });
test('?tf= is read, and nonsense gives no field', () => { const q = s => TF.fromQuery(new URLSearchParams(s)); assert.equal(q('tf=ledge:7:3').edge, 3); for (const s of ['', 'tf=', 'tf=xx:1:1', 'tf=choke:a']) assert.equal(q(s), null) });
test('teams: the met foe is in and first, only monsters of the forest, every size 2–5', () => {
  const r = rng(9); for (const foe of [...FOREST, 'shadowWolf', 'kobold']) for (let k = 2; k <= 5; k++) for (let i = 0; i < 40; i++) { const t = TF.plan({ biome: 'forest', foe, n: k, allowed: FOREST, dang: r(), rnd: r }); assert.equal(t.kinds.length, /^ledge/.test(t.tf) && k > 2 ? k - 1 : k); assert.equal(t.kinds[0], foe); assert.ok(t.kinds.every(x => x === foe || FOREST.includes(x))); assert.ok(t.kinds.filter(x => x === foe).length <= 2) }
  for (let i = 0; i < 80; i++) assert.ok(!TF.plan({ biome: 'forest', foe: 'wolf', n: 4, allowed: FOREST.filter(k => k !== 'forestBear'), rnd: r }).kinds.includes('forestBear'), 'calm bears stay out'); assert.equal(TF.plan({ biome: 'sand', foe: 'slime', n: 3, allowed: ['slime'] }), null) });
test('every land: teams only from its own monsters, never a boss or a second yeti · river, road and ambush choose their problem', () => {
  global.document ||= { getElementById: () => null }; const G = require(J('world-gen.js')).FOES ? require(J('world-gen.js')) : global.WorldGen, r = rng(77);
  for (const [biome, foes] of Object.entries(G.FOES)) { const seen = new Set(); for (let i = 0; i < 400; i++) { const foe = foes[i % foes.length], n = 2 + i % 4, t = TF.plan({ biome, foe, n, allowed: foes, dang: r(), rnd: r, river: i % 5 === 0, road: i % 3 === 0, ambush: i % 2 === 0 }); seen.add(t.tf.split(':')[0]);
      assert.ok(t.kinds.every(k => foes.includes(k)), biome + ' ' + t.kinds); assert.ok(!t.kinds.slice(1).includes('yeti') && !t.kinds.some(k => ['golem', 'shadowWolf', 'gladeStag', 'bogMother', 'frostQueen'].includes(k))); assert.ok(TF.place(TF.get(...t.tf.split(':'), biome), t.kinds).filter(Boolean).length >= Math.min(4, t.kinds.length)) } assert.ok(seen.has('bridge') && seen.has('ring') && seen.size >= 4, biome + ' ' + [...seen]) } });
test('together: a held foe is hit first · the bear pushes off the ledge · the gate stays at its gap · the look-out stays up', () => {
  const field = (o, lev = () => 0) => { const st = B.create({ bounds: { u0: -7, v0: -7, u1: 7, v1: 7 }, kindAt: () => 'normal', levelAt: lev, cards: true, ct: true, rng: () => .9, hero: { u: 0, v: 0, hp: 200, maxHp: 200 }, allies: [], monsters: [{ kind: 'wolf', name: 'm', iq: 1, move: 4, atk: 8, hp: 60, maxHp: 60, range: 1, ...o.m }], ...o.x }); const m = B.monster(st); st.turn = 'monster'; st.cur = m; return { st, m, h: B.hero(st) } };
  const ally = { u: 3, v: 0, key: 'bram', name: 'b', hp: 200, maxHp: 200, atk: 5, move: 4, range: 1 };
  for (const who of [0, 1]) { const { st, m, h } = field({ m: { u: 1, v: 3, role: 'striker' }, x: { allies: [{ ...ally }] } }), t = who ? st.units.find(x => x.key === 'bram') : h; t.sts = { bind: 1 }; const hit = B.aiAct(st, m).find(x => x.type === 'attack'); assert.equal(hit.target, t) }
  { const { st, m, h } = field({ m: { kind: 'forestBear', u: 0, v: 3, role: 'striker', atk: 5 } }, u => u >= 0 ? 2 : 0); st.units[0].u = 0; B.aiAct(st, m); assert.equal(h.u, -1, 'thrown down the west side') }
  { const { st, m } = field({ m: { u: 0, v: 6, role: 'gate' } }); B.aiAct(st, m); assert.ok(Math.abs(m.v - 6) + Math.abs(m.u) <= 2, 'guards its gap'); m.hp--; for (let i = 0; i < 2; i++) B.aiAct(st, m); assert.ok(B.dist(m, B.hero(st)) <= 1, 'hurt: comes for you') }
  { const { st, m } = field({ m: { kind: 'rockApe', u: 0, v: 3, range: 4, role: 'lookout', iq: 1 } }, (u, v) => v >= 3 ? 2 : v === 2 ? 1 : 0); B.aiAct(st, m); assert.ok(m.v >= 3) } });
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
