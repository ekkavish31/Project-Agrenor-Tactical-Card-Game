/* node tools/test-field-tiles.cjs — v98.1322 · E5 พื้นพิเศษ 2 เทิร์น: เปลวลามพื้น emberTrail · พื้นเยือกลื่น frostPath · เสาหินผุด stonePillar */
const assert = require('node:assert/strict'); global.window = global;
const B = require('../js/flat-battle.js'), TD = require('../js/tactics-decks.js'), fs = require('fs');
let n = 0; const test = (name, fn) => { try { fn(); n++ } catch (e) { console.log('FAIL', name, e.message); process.exitCode = 1 } };
const mk = (o = {}) => B.create({ bounds: { u0: 0, v0: 0, u1: 9, v1: 9 }, kindAt: () => 'normal', cards: true, ct: true, rng: o.rng || (() => .9), hero: { u: 2, v: 2, hp: 60, maxHp: 60 }, monster: { u: 4, v: 2, hp: 200, maxHp: 200, atk: 5, ...o.monster } });
const play = (st, id) => { st.turn = 'hero'; st.acted = false; st.spent = 0; B.hero(st).stamina = 100; st.deck.combat.hand[0] = { id, uid: id + Math.random(), used: false }; return B.playCombat(st, 0) };
for (const id of ['emberTrail', 'frostPath', 'stonePillar']) test('rule + name ' + id, () => { const r = B.cardRule(id); assert.ok(r && r.dmg > 0 && r.st > 0 && B.CARD_EL[id] && TD.COMBAT[id].name) });
test('emberTrail: the target cell burns for 2 rounds, a unit starting its turn there catches fire', () => { const st = mk(); const r = play(st, 'emberTrail'); assert.equal(r.tiles.length, 1); assert.equal(B.tileAt(st, 4, 2).k, 'fire');
  const m = B.monster(st); B.hero(st).ct = -500; m.ct = 500; const steps = B.runCT(st); assert.ok(steps.some(s => s.type === 'tile' && s.unit === m)) });
test('frostPath: 5 ice cells, ice is slow ground', () => { const st = mk(); const r = play(st, 'frostPath'); assert.equal(r.tiles.length, 5); assert.equal(B.kind(st, 4, 3), 'slow'); assert.equal(B.kind(st, 6, 2), 'normal') });
test('stonePillar: a pillar behind the target blocks the cell; a push into it bumps', () => { const st = mk(); const r = play(st, 'stonePillar'); assert.deepEqual(r.tiles[0], { u: 5, v: 2, k: 'stone' }); assert.equal(B.kind(st, 5, 2), 'blocked'); B.hero(st).u = 3; const r2 = play(st, 'push'); assert.ok(!r2.moved && r2.bump) });
test('tiles fade after 2 rounds', () => { const st = mk(); play(st, 'stonePillar'); B.beginHeroTurn(st); assert.ok(B.tileAt(st, 5, 2)); B.beginHeroTurn(st); assert.equal(B.tileAt(st, 5, 2), null); assert.equal(B.kind(st, 5, 2), 'normal') });
test('no tile on a blocked cell', () => { const st = B.create({ bounds: { u0: 0, v0: 0, u1: 9, v1: 9 }, kindAt: (u) => u === 5 ? 'blocked' : 'normal', cards: true, rng: () => .9, hero: { u: 2, v: 2 }, monster: { u: 4, v: 2, hp: 200, maxHp: 200 } }); const r = play(st, 'stonePillar'); assert.ok(!r.tiles) });
const read = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
test('sources: ember = rare shop · pillar = Orla + golem boss · frost = frost queen boss', () => { const s = read('js/card-sources.js'); assert.ok(s.includes("'c:emberTrail'") && s.includes("'c:stonePillar'")); assert.match(s, /'ราชินีน้ำแข็งแห่งศาลหิมะ': 'c:frostPath'/); assert.match(s, /'โกเล็มหิน': 'c:stonePillar'/) });
console.log(n + ' ok');
