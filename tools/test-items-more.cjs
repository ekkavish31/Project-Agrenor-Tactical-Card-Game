/* node tools/test-items-more.cjs — v98.1327 · ไอเทมกระเป๋าใหม่ 11 ชนิด (docs/PROPOSAL-CARDS-MONSTERS-ITEMS-TH.md §5) */
const assert = require('node:assert/strict'); global.window = global;
const B = require('../js/flat-battle.js');
let n = 0; const test = (name, fn) => { try { fn(); n++ } catch (e) { console.log('FAIL', name, e.message); process.exitCode = 1 } };
const AD = (() => { global.ADVENTURE_DATA = undefined; require('../js/adventure-data.js'); return global.ADVENTURE_DATA || window.ADVENTURE_DATA })();
const IDS = ['hasteDust', 'hookRope', 'bangPetard', 'thornCloak', 'emberOil', 'frostSalve', 'venomOil', 'focusTea', 'wardTag', 'trapSpike', 'flareStone'];
const mk = (bag, o = {}) => { const st = B.create({ bounds: { u0: 0, v0: 0, u1: 9, v1: 9 }, kindAt: o.kindAt || (() => 'normal'), cards: true, ct: true, rng: o.rng || (() => .1), bag, hero: { u: 4, v: 4, hp: 60, maxHp: 60 }, allies: o.allies || [], monster: { u: 5, v: 4, hp: 200, maxHp: 200, atk: 8, ...o.monster } }); st.turn = 'hero'; st.itemHand = Object.keys(bag); return st };
for (const k of IDS) test(k + ': data + rule + name', () => { assert.ok(AD.CONSUMABLES[k]?.price > 0 && AD.CONSUMABLES[k].name); assert.ok(B.itemRule(k)); assert.equal(B.ITEM_NAME[k], AD.CONSUMABLES[k].name) });
test('hasteDust: +2 walking points', () => { const st = mk({ hasteDust: 1 }); const m0 = st.mp; const r = B.useItem(st, 0); assert.ok(r.ok && st.mp === m0 + 2) });
test('hookRope: drags the target 2 cells', () => { const st = mk({ hookRope: 1 }, { monster: { u: 7, v: 4 } }); const r = B.useItem(st, 0); assert.ok(r.ok && B.monster(st).u === 5) });
test('bangPetard: pushes the adjacent foe 1', () => { const st = mk({ bangPetard: 1 }); const r = B.useItem(st, 0); assert.ok(r.ok && r.pushed.length === 1 && B.monster(st).u === 6) });
test('thornCloak: guard 10 + a melee attacker takes 4', () => { const st = mk({ thornCloak: 1 }, { monster: { u: 5, v: 4, range: 1, iq: 1 } }); B.useItem(st, 0); const m = B.monster(st), b = m.hp; B.aiAct(st, m); assert.equal(B.hero(st).thorns?.n, 2); assert.equal(m.hp, b - 4) });
test('emberOil: the next attack card burns (70%)', () => { const st = mk({ emberOil: 1 }); B.useItem(st, 0); st.itemTurn = 0; B.hero(st).stamina = 100; st.deck.combat.hand[0] = { id: 'attack', uid: 'a', used: false }; const r = B.playCombat(st, 0); assert.ok(r.coated === 'burn' && B.monster(st).sts?.burn && !B.hero(st).coat) });
test('focusTea: next spell ×1.3', () => { const st = mk({ focusTea: 1 }, { monster: { u: 7, v: 4 } }); B.useItem(st, 0); B.hero(st).stamina = 100; st.deck.combat.hand[0] = { id: 'spell', uid: 's', used: false }; const r = B.playCombat(st, 0); assert.ok(r.hits[0].notes.some(x => /สมาธิ ×1.3/.test(x))) });
test('wardTag: hero + adjacent ally dodge', () => { const st = mk({ wardTag: 1 }, { allies: [{ u: 4, v: 5, hp: 40, maxHp: 40 }] }); const r = B.useItem(st, 0); assert.equal(r.warded.length, 2) });
test('trapSpike: a trap under the foe, −12 + bind when its turn starts there', () => { const st = mk({ trapSpike: 1 }, { monster: { u: 6, v: 4 } }); const r = B.useItem(st, 0); assert.equal(B.tileAt(st, 6, 4).k, 'spike'); const m = B.monster(st), b = m.hp; B.hero(st).ct = -500; m.ct = 500; B.runCT(st); assert.ok(m.hp <= b - 12 && !B.tileAt(st, 6, 4)) });
test('flareStone: foes within 2 are weakened', () => { const st = mk({ flareStone: 1 }); const r = B.useItem(st, 0); assert.ok(r.statuses.length === 1 && B.monster(st).sts.weak) });
console.log(n + ' ok');
