/* node tools/test-round-b.cjs — รอบ B (v98.1306): การ์ดชน 5 ใบ knockback wallSlam bounceBall vortex tideSurge (docs/PROPOSAL-CARDS-MONSTERS-ITEMS-TH.md §7) */
const assert = require('node:assert/strict'); global.window = global;
const B = require('../js/flat-battle.js'), TD = require('../js/tactics-decks.js'), fs = require('fs');
let n = 0; const test = (name, fn) => { try { fn(); n++ } catch (e) { console.log('FAIL', name, e.message); process.exitCode = 1 } };
const mk = (o = {}) => B.create({ bounds: { u0: 0, v0: 0, u1: 9, v1: 9 }, kindAt: o.kindAt || (() => 'normal'), cards: true, rng: o.rng || (() => .1), hero: { u: 0, v: 0, hp: 60, maxHp: 60, weapon: 'axe', ...o.hero }, monster: { u: 1, v: 0, hp: 200, maxHp: 200, atk: 5, ...o.monster } });
const foe = (u, v) => ({ id: 'm' + u + v, side: 'monster', kind: 'slime', name: 'x', u, v, hp: 200, maxHp: 200, atk: 5, move: 3, def: 0, guard: 0 });
const play = (id, o = {}) => { const st = mk(o); st.turn = 'hero'; if (o.extra) st.units.push(...o.extra); st.deck.combat.hand[0] = { id, uid: id + '-t', used: false }; const r = B.playCombat(st, 0); return { st, r, m: B.monster(st) } };
const IDS = ['knockback', 'wallSlam', 'bounceBall', 'vortex', 'tideSurge'];
for (const id of IDS) test('rule + name + element ' + id, () => { const r = B.cardRule(id); assert.ok(r && r.dmg > 0 && r.fx && r.st > 0); assert.ok(TD.COMBAT[id].name); assert.ok(B.CARD_EL[id]) });
test('knockback: pushed 2 cells in the open', () => { const { r, m } = play('knockback'); assert.ok(r.ok && r.moved && r.pushSteps === 2 && m.u === 3 && !r.bump) });
test('knockback: blocked after 1 cell → bump 18 + stun', () => { const { r, m } = play('knockback', { kindAt: (u, v) => u === 3 ? 'blocked' : 'normal' }); assert.ok(r.pushSteps === 1 && m.u === 2 && r.bump?.damage === 18 && m.stun === 1) });
test('wallSlam: slammed into a wall → 22 + shock (slowed)', () => { const { r, m } = play('wallSlam', { kindAt: (u, v) => u === 2 ? 'blocked' : 'normal' }); assert.ok(!r.moved && r.bump?.damage === 22 && m.slowed === 1) });
test('wallSlam: open ground → only pushed 1', () => { const { r, m } = play('wallSlam'); assert.ok(r.moved && m.u === 2 && !r.bump) });
test('bounceBall: slammed into another foe → both hurt', () => { const other = foe(2, 0); const { r, m } = play('bounceBall', { extra: [other] }); assert.ok(r.bump && r.bounce?.unit === other && other.hp < 200 && m.u === 1) });
test('vortex: pulls the foes near the target one cell in', () => { const a = foe(5, 0), b = foe(3, 2), far = foe(9, 9); const { r } = play('vortex', { monster: { u: 3, v: 0 }, extra: [a, b, far] }); assert.ok(r.ok && r.pulled.length === 2 && a.u === 4 && b.v === 1 && far.u === 9) });
test('tideSurge: pushes 2 and puts out burning on the target and on us in the line', () => { const { st, r, m } = play('tideSurge', { monster: { u: 2, v: 0 } }); /* set burn before? play() already ran: re-run with burns */
  const st2 = mk({ monster: { u: 2, v: 0 } }); st2.turn = 'hero'; B.hero(st2).sts = { burn: 2 }; B.monster(st2).sts = { burn: 2 }; st2.deck.combat.hand[0] = { id: 'tideSurge', uid: 't', used: false }; const r2 = B.playCombat(st2, 0);
  assert.ok(r.ok && r.pushSteps === 2 && m.u === 4); assert.ok(!B.hero(st2).sts.burn && !B.monster(st2).sts.burn && r2.doused.length === 2) });
test('windBlade / push / gust still push exactly 1', () => { for (const id of ['windBlade', 'push', 'gust']) { const { m } = play(id, { monster: { u: id === 'push' ? 1 : 2, v: 0 } }); assert.equal(m.u, id === 'push' ? 2 : 3, id) } });
test('a plain push into a wall still bumps for 8', () => { const { r } = play('push', { kindAt: (u, v) => u === 2 ? 'blocked' : 'normal' }); assert.equal(r.bump?.damage, 8) });
const read = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
test('every new card is sold / taught, has card text, lore, art fallback and a forge tier', () => { for (const id of IDS) { assert.ok(read('js/card-sources.js').includes("'c:" + id + "'"), 'source ' + id); assert.ok(new RegExp(id + ":\\['").test(read('js/card-studio.js')), 'INFO ' + id); assert.ok(read('js/card-lore.js').includes("'t-" + id + "'"), 'lore ' + id); assert.ok(new RegExp(id + ": '").test(read('js/town-battle.js')), 'ART_SUB ' + id); if (id !== 'knockback') assert.ok(read('js/card-forge.js').includes("'" + id + "'"), 'forge ' + id)   /* common cards are not listed in the forge tiers */ } });
console.log(n + ' ok');
