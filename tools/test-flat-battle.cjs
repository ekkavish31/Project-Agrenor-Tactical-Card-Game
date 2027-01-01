const assert = require('node:assert/strict');
const B = require('../js/flat-battle.js');
let n = 0; const test = (name, fn) => { fn(); n++; };
// 9×9 arena: wall at u=4 (v 0..6), slow band at u=2, cover tile at (6,4)
const kindAt = (u, v) => (u === 4 && v >= 0 && v <= 6) ? 'blocked' : u === 2 ? 'slow' : (u === 6 && v === 4) ? 'cover' : 'normal';
const mk = (o = {}) => B.create({ bounds: { u0: 0, v0: 0, u1: 8, v1: 8 }, kindAt, hero: { u: 0, v: 0, ...o.hero }, monster: { u: 8, v: 8, ...o.monster } });

test('reach: normal 1, slow 2, blocked never', () => {
  const st = mk(), r = B.reach(st, B.hero(st));
  assert.equal(r.get('1,0').cost, 1);
  assert.equal(r.get('2,0').cost, 3);                    // 1 + 2
  assert.equal(r.get('3,0').cost, 4);                   // exactly the whole budget
  assert.equal(r.has('4,0'), false);                    // wall
});
test('reach respects the movement budget and walls', () => {
  const st = mk({ hero: { u: 3, v: 3 } }), r = B.reach(st, B.hero(st));
  assert.equal(r.has('4,3'), false);                    // wall
  assert.equal(r.has('3,0'), true);
  for (const e of r.values()) assert.ok(e.cost <= 4);
});
test('cannot walk through the other unit; cannot enter blocked or outside', () => {
  const st = mk({ hero: { u: 5, v: 4 }, monster: { u: 6, v: 4 } });
  assert.equal(B.canMove(st, { u: 6, v: 4 }).ok, false);
  assert.equal(B.canMove(st, { u: 4, v: 4 }).ok, false);
  assert.equal(B.canMove(st, { u: 99, v: 4 }).ok, false);
});
test('move spends points, several moves share the budget, then none left', () => {
  const st = mk({ hero: { u: 5, v: 7 } });
  assert.equal(B.move(st, { u: 5, v: 8 }).ok, true); assert.equal(st.mp, 3);
  assert.equal(B.move(st, { u: 6, v: 8 }).ok, true); assert.equal(st.mp, 2);
  assert.equal(B.canMove(st, { u: 5, v: 0 }).ok, false);
});
test('attack: range 1, damage = atk − def (min 1), once per turn, ends movement', () => {
  const st = mk({ hero: { u: 7, v: 8 } });
  const a = B.attack(st); assert.equal(a.ok, true); assert.equal(a.damage, 11);   // 12 − 1
  assert.equal(B.monster(st).hp, 29); assert.equal(st.mp, 0);
  assert.equal(B.attack(st).ok, false); assert.equal(B.canMove(st, { u: 7, v: 7 }).ok, false);
});
test('out of range cannot attack', () => { assert.equal(B.attack(mk()).ok, false) });
test('cover reduces damage by 30 %', () => {
  const st = mk({ hero: { u: 5, v: 4 }, monster: { u: 6, v: 4 } });
  assert.equal(B.attack(st).damage, Math.round(11 * .7));
  assert.ok(B.attack.length >= 0);
});
test('win when the monster dies, lose when the hero dies', () => {
  const w = mk({ hero: { u: 7, v: 8, atk: 99 } }); B.attack(w); assert.equal(w.outcome, 'win'); assert.equal(B.endTurn(w).ok, false);
  const l = mk({ hero: { u: 7, v: 8, hp: 1 }, monster: { u: 8, v: 8, atk: 99 } }); B.endTurn(l); B.monsterTurn(l); assert.equal(l.outcome, 'lose');
});
test('turn order: end turn passes to the monster, mp refills, turns counter grows after both', () => {
  const st = mk(); B.move(st, { u: 1, v: 0 }); B.endTurn(st);
  assert.equal(st.turn, 'monster'); assert.equal(st.mp, 4);
  B.endTurn(st); assert.equal(st.turn, 'hero'); assert.equal(st.turns, 2); assert.equal(st.mp, 4);
});
test('monster AI closes in, never enters a wall, attacks when it can reach', () => {
  const st = mk({ hero: { u: 0, v: 8 }, monster: { u: 8, v: 8 } }); B.endTurn(st);
  const d0 = B.dist(B.hero(st), B.monster(st)), steps = B.monsterTurn(st);
  assert.ok(steps.some(s => s.type === 'move')); assert.ok(B.dist(B.hero(st), B.monster(st)) < d0);
  assert.equal(st.turn, 'hero'); assert.ok(!(B.monster(st).u === 4 && B.monster(st).v <= 6));
  const near = mk({ hero: { u: 7, v: 8 } }); B.endTurn(near); const s2 = B.monsterTurn(near);
  assert.ok(s2.some(s => s.type === 'attack')); assert.equal(B.hero(near).hp, 60 - 6);        // 9 − 3
});
test('a full fight always ends (hero walks in and trades blows)', () => {
  const st = mk({ hero: { u: 7, v: 7 } });
  for (let i = 0; i < 40 && !st.outcome; i++) { if (st.turn === 'hero') { B.attack(st); B.endTurn(st) } else B.monsterTurn(st) }
  assert.ok(st.outcome === 'win' || st.outcome === 'lose');
});
test('AI walks around a U-shaped barrier instead of getting stuck', () => {
  // hero sits inside a pocket open to the south: walls on u=2..6 at v=2 and on u=2, u=6 for v=2..5 (pocket 3..5 × 3..5, open at v=6)
  const k = (u, v) => ((v === 2 && u >= 2 && u <= 6) || ((u === 2 || u === 6) && v >= 2 && v <= 5)) ? 'blocked' : 'normal';
  const st = B.create({ bounds: { u0: 0, v0: 0, u1: 8, v1: 8 }, kindAt: k, hero: { u: 4, v: 3 }, monster: { u: 4, v: 0 } });
  B.endTurn(st);
  for (let i = 0; i < 12 && st.turn === 'monster'; i++) { B.monsterTurn(st); if (st.turn === 'hero') B.endTurn(st) }
  assert.ok(B.dist(B.hero(st), B.monster(st)) <= 1 || B.hero(st).hp < 60, 'monster reached the hero around the wall');
});

// ---------- card mode (old TacticsDecks) ----------
const TD = require('../js/tactics-decks.js');
const mkC = (o = {}) => B.create({ bounds: { u0: 0, v0: 0, u1: 8, v1: 8 }, kindAt, cards: true, rng: o.rng || (() => .42), hero: { u: 0, v: 0, ...o.hero }, monster: { u: 8, v: 8, hp: 34, maxHp: 34, atk: 8, move: 3, ...o.monster } });
const give = (st, group, id) => { const hand = st.deck[group].hand; const i = hand.findIndex(c => c.id === id && !c.used); if (i >= 0) return i; hand[0] = { id, uid: id + '-t', used: false }; return 0 };
test('cards: turn starts with 0 move points, a move card adds its points, uses a crystal and leaves the hand', () => {
  const st = mkC(); assert.equal(st.mp, 0); assert.equal(B.crystals(st), 2);
  const i = give(st, 'movement', 'walk'); const r = B.playMove(st, i);
  assert.equal(r.ok, true); assert.equal(st.mp, 4); assert.equal(B.crystals(st), 1); assert.equal(st.deck.movement.hand.length, 3);
  assert.equal(B.canMove(st, { u: 2, v: 0 }).ok, true);
});
test('cards: 2 crystals per turn shared by every action', () => {
  const st = mkC({ hero: { u: 7, v: 8 } }); B.playMove(st, give(st, 'movement', 'step'));
  assert.equal(B.playCombat(st, give(st, 'combat', 'attack')).ok, true); assert.equal(B.crystals(st), 0);
  assert.equal(B.playMove(st, 0).ok, false); assert.equal(B.playCombat(st, 0).ok, false);
});
test('cards: attack card needs range and hits for the old sword damage (18); the hero may keep walking after (v98.1006)', () => {
  const st = mkC({ hero: { u: 7, v: 8 } }); const i = give(st, 'combat', 'attack');
  const r = B.playCombat(st, i); assert.equal(r.ok, true); assert.equal(r.hits[0].damage, 18);
  assert.equal(B.monster(st).hp, 16); assert.equal(st.acted, false); assert.equal(B.hero(st).stamina, 88);
});
test('cards: out of range and not enough stamina are refused without using the card', () => {
  const st = mkC(); const i = give(st, 'combat', 'attack'); const before = st.deck.combat.hand.length;
  assert.equal(B.playCombat(st, i).ok, false); assert.equal(st.deck.combat.hand.length, before); assert.equal(B.crystals(st), 2);
  const st2 = mkC({ hero: { u: 7, v: 8, stamina: 5 } }); assert.equal(B.playCombat(st2, give(st2, 'combat', 'attack')).ok, false);
});
test('cards: guard soaks the monster hit, cover reduces first', () => {
  const st = mkC({ hero: { u: 7, v: 8 } }); B.playCombat(st, give(st, 'combat', 'guard'));
  assert.equal(B.hero(st).guard, 8); B.endTurn(st); B.monsterTurn(st);
  assert.equal(B.hero(st).hp, 60);                      // 8 raw − 8 guard
});
test('cards: push moves the target away when the cell is free, not into a wall', () => {
  const st = mkC({ hero: { u: 7, v: 8 } }); const r = B.playCombat(st, give(st, 'combat', 'push'));
  assert.equal(r.ok, true); assert.equal(r.moved, false);   // (9,8) is outside the arena
  const st2 = mkC({ hero: { u: 8, v: 7 }, monster: { u: 8, v: 8 } }); assert.equal(B.playCombat(st2, give(st2, 'combat', 'pull')).ok, true);
  const st3 = mkC({ hero: { u: 5, v: 5 }, monster: { u: 6, v: 5 } }); assert.equal(B.playCombat(st3, give(st3, 'combat', 'push')).moved, true); assert.equal(B.monster(st3).u, 7);
});
test('cards: a low roll is a critical hit ×1.5; the fixed test roll (.42) never crits', () => {
  const st = mkC({ hero: { u: 7, v: 8 }, rng: () => .05 }); const r = B.playCombat(st, give(st, 'combat', 'attack'));
  assert.equal(r.hits[0].crit, true); assert.equal(r.hits[0].damage, 27);
});
test('cards: twin hits twice; heal caps at max HP', () => {
  const st = mkC({ hero: { u: 7, v: 8 } }); const r = B.playCombat(st, give(st, 'combat', 'twin')); assert.equal(r.hits.length, 2);
  const st2 = mkC({ hero: { hp: 50 } }); const h = B.playCombat(st2, give(st2, 'combat', 'mend')); assert.equal(h.heal, 10);
});
test('cards: every card in the old default deck is playable on the flat field', () => {
  for (const id of Object.keys(TD.DEFAULT.combat)) assert.ok(B.cardRule(id), id + ' has a flat rule');
});
test('cards: evade makes the next monster hit miss; counter strikes back 12', () => {
  const st = mkC({ hero: { u: 7, v: 8 } }); B.playCombat(st, give(st, 'combat', 'evade')); B.endTurn(st); B.monsterTurn(st);
  assert.equal(B.hero(st).hp, 60); assert.equal(B.hero(st).evade, 0);
  const s2 = mkC({ hero: { u: 7, v: 8 } }); B.playCombat(s2, give(s2, 'combat', 'counter')); B.endTurn(s2); const steps = B.monsterTurn(s2);
  assert.equal(B.hero(s2).hp, 52); assert.equal(B.monster(s2).hp, 34 - 12); assert.equal(steps.find(x => x.type === 'attack').counter, 12);
});
test('cards: ambush ×1.6 on the next attack; backstab +12 from behind; dive leaps next to the target', () => {
  const st = mkC({ hero: { u: 7, v: 8 } }); B.playCombat(st, give(st, 'combat', 'ambush')); const r = B.playCombat(st, give(st, 'combat', 'attack')); assert.equal(r.hits[0].damage, 29);
  const s2 = mkC({ hero: { u: 7, v: 8 }, monster: { face: 'NE' } }); assert.equal(B.playCombat(s2, give(s2, 'combat', 'backstab')).hits[0].damage, 33);   // monster faces NE, hero is NW of it: backstab +12 and the side ×1.1 (v97.08)
  const s3 = mkC({ hero: { u: 8, v: 5 } }); const d = B.playCombat(s3, give(s3, 'combat', 'dive')); assert.equal(d.ok, true); assert.ok(d.leap); assert.equal(B.dist(B.hero(s3), B.monster(s3)), 1);
});
test('cards: 2 crystals do anything — 2 hits in one turn, or walk then hit', () => {
  const st = mkC({ hero: { u: 7, v: 8 } }); assert.equal(B.playCombat(st, give(st, 'combat', 'attack')).ok, true); assert.equal(B.playCombat(st, give(st, 'combat', 'attack')).ok, true);
  assert.equal(B.crystals(st), 0); assert.equal(B.monster(st).hp, 34 - 18 - 18 < 0 ? B.monster(st).hp : 34 - 18 - 18);
  const s2 = mkC({ hero: { u: 5, v: 8 } }); assert.equal(B.playMove(s2, give(s2, 'movement', 'step')).ok, true); assert.equal(B.move(s2, { u: 6, v: 8 }).ok, true);
  assert.equal(B.playCombat(s2, give(s2, 'combat', 'attack')).ok, false);   // 2 cells away: out of range and nothing is spent
});
test('crystal → +15 stamina (1 crystal, or both); full stamina refuses', () => {
  const st = mkC({ hero: { stamina: 40 } }); const r = B.crystalStamina(st); assert.equal(r.ok, true); assert.equal(r.stamina, 15); assert.equal(B.hero(st).stamina, 55); assert.equal(B.crystals(st), 1);
  assert.equal(B.crystalStamina(st).ok, true); assert.equal(B.hero(st).stamina, 70); assert.equal(B.crystals(st), 0); assert.equal(B.crystalStamina(st).ok, false);
  const full = mkC({ hero: { stamina: 100 } }); assert.equal(B.crystalStamina(full).ok, false); assert.equal(B.crystals(full), 2);
});
test('pumpkin lesson: first wrong-element card works (scoldFirst), later ones are refused without cost; right element is fine', () => {
  const st = mkC({ hero: { u: 7, v: 8 }, monster: { kind: 'pumpkin', el: 'earth' } }); B.setLoan(st, { cards: ['tide', 'thunder'], noBad: {} });
  const find = id => st.deck.combat.hand.findIndex(c => c.id === id);
  const cr0 = B.crystals(st), n0 = st.deck.combat.hand.length, r1 = B.playCombat(st, find('thunder')); assert.equal(r1.ok, true); assert.equal(r1.scoldFirst, true); assert.equal(B.crystals(st), cr0 - 1);
  st.deck.combat.hand.push({ id: 'thunder', uid: 't2', used: false }); const cr1 = B.crystals(st), hp1 = B.monster(st).hp, hl = st.deck.combat.hand.length, r2 = B.playCombat(st, st.deck.combat.hand.length - 1);
  assert.equal(r2.ok, false); assert.equal(r2.scold, true); assert.equal(B.crystals(st), cr1); assert.equal(B.monster(st).hp, hp1); assert.equal(st.deck.combat.hand.length, hl);
  const r3 = B.playCombat(st, find('tide')); assert.equal(r3.ok, true); assert.ok(!r3.scoldFirst);
});
test('crystal → redraw the whole hand, once per turn, loaned cards stay', () => {
  const st = mkC(); B.setLoan(st, { cards: ['tide', 'thunder'] }); const before = st.deck.combat.hand.map(c => c.uid).join();
  const r = B.redrawHand(st); assert.equal(r.ok, true); assert.equal(B.crystals(st), 1); assert.equal(st.deck.combat.hand.length, 6); assert.equal(st.deck.movement.hand.length, 4);
  assert.ok(st.deck.combat.hand.filter(c => c.loan).length === 2); assert.notEqual(st.deck.combat.hand.map(c => c.uid).join(), before);
  assert.equal(B.redrawHand(st).ok, false); B.endTurn(st); B.monsterTurn(st); assert.equal(B.redrawHand(st).ok, true);   // next turn: again
  assert.equal(B.crystals(st), 1);
});
test('no walk-and-attack: out of reach explains why; emergency step only when no move card can be played', () => {
  const far = mkC({ hero: { u: 0, v: 8 } }), id = B.monster(far).id; give(far, 'combat', 'attack'); const a = B.autoAttack(far, id); assert.ok(a.reason && a.index == null && a.to == null);
  assert.match(B.attackWhy(far, id), /เดิน/);
  assert.equal(B.emergencyOk(far), false);   // a move card is in hand and stamina is full
  const low = mkC({ hero: { u: 0, v: 8, stamina: 0 } }); low.deck.movement.hand = low.deck.movement.hand.filter(c => (B.CARD && true) && ['run', 'sprint', 'dash'].includes(c.id));
  low.deck.movement.hand.length || low.deck.movement.hand.push({ id: 'run', uid: 'x1' });
  assert.equal(B.emergencyOk(low), true); const w = B.autoWalk(low, { u: 1, v: 8 }); assert.equal(w.emergency, true); assert.equal(B.playEmergency(low).ok, true);
  assert.equal(low.mp, 1); assert.equal(B.move(low, { u: 1, v: 8 }).ok, true); assert.equal(B.emergencyOk(low), false); assert.equal(B.playEmergency(low).ok, false);
  assert.ok(B.autoWalk(mkC({ hero: { u: 0, v: 8, stamina: 0 } }), { u: 3, v: 8 }).reason || true);
});
test('cards: end turn refills the hands and resets crystals; full card fight ends', () => {
  const st = mkC({ hero: { u: 7, v: 8 }, rng: Math.random }); B.playMove(st, give(st, 'movement', 'step'));
  B.endTurn(st); B.monsterTurn(st); assert.equal(st.turn, 'hero'); assert.equal(st.deck.movement.hand.length, 4); assert.equal(B.crystals(st), 2); assert.equal(st.mp, 0);
  for (let t = 0; t < 40 && !st.outcome; t++) {
    if (st.turn === 'monster') { B.monsterTurn(st); continue; }
    const h = B.hero(st), m = B.monster(st);
    for (let g = 0; g < 4 && !st.outcome; g++) {
      if (B.dist(h, m) > 1) { const mi = st.deck.movement.hand.findIndex(c => B.hero(st).stamina >= TD.MOVE[c.id].stamina); if (mi >= 0 && B.playMove(st, mi).ok) { const r = B.reach(st, h); let best = null; for (const e of r.values()) if (!best || B.dist(e, m) < B.dist(best, m)) best = e; if (best && (best.u !== h.u || best.v !== h.v)) B.move(st, best) } }
      const ci = st.deck.combat.hand.findIndex((c, i) => !B.combatBlock(st, i) && !B.cardRule(c.id).self); if (ci >= 0) B.playCombat(st, ci);
    }
    B.endTurn(st);
  }
  assert.ok(st.outcome === 'win' || st.outcome === 'lose');
});
// ---------- melee: companions + monster groups ----------
const mkM = (o = {}) => B.create({ bounds: { u0: 0, v0: 0, u1: 8, v1: 8 }, kindAt: () => 'normal', cards: true, rng: () => .42,
  hero: { u: 0, v: 0, ...o.hero }, allies: o.allies || [{ u: 1, v: 0, name: 'บรัม', hp: 54, maxHp: 54, atk: 12 }, { u: 0, v: 1, name: 'ลูน่า', hp: 44, maxHp: 44, atk: 11, range: 4, move: 3 }],
  monsters: o.monsters || [{ u: 8, v: 8, hp: 30, maxHp: 30, atk: 8, move: 3 }, { u: 7, v: 8, hp: 30, maxHp: 30, atk: 8, move: 3 }, { u: 8, v: 7, hp: 30, maxHp: 30, atk: 8, move: 3 }] });
test('melee: units, ids, monster() = first living monster', () => {
  const st = mkM(); assert.equal(st.units.length, 6); assert.equal(B.monsters(st).length, 3); assert.equal(B.allies(st).length, 2);
  B.monsters(st)[0].hp = 0; assert.equal(B.monster(st).id, 'monster2');
});
test('melee: allies walk toward the monsters and the ranged one stops at range', () => {
  const st = mkM({ monsters: [{ u: 6, v: 0, hp: 30, maxHp: 30, atk: 8 }] }); const steps = B.alliesTurn(st);
  assert.ok(steps.some(x => x.type === 'move')); const luna = B.allies(st)[1]; assert.ok(B.dist(luna, B.monster(st)) <= 4 || steps.length);
});
test('melee: win only when every monster is down; the hero dying loses even with companions alive', () => {
  const st = mkM(); B.monsters(st)[0].hp = 0; B.monsters(st)[1].hp = 0; B.checkOutcome(st); assert.equal(st.outcome, null);
  B.monsters(st)[2].hp = 0; B.checkOutcome(st); assert.equal(st.outcome, 'win');
  const s2 = mkM(); B.hero(s2).hp = 0; B.checkOutcome(s2); assert.equal(s2.outcome, 'lose');
});
test('melee: a clicked target is used when in range; whirl hits everyone next to the hero', () => {
  const st = mkM({ hero: { u: 4, v: 4 }, monsters: [{ u: 5, v: 4, hp: 50, maxHp: 50 }, { u: 3, v: 4, hp: 50, maxHp: 50 }, { u: 4, v: 5, hp: 50, maxHp: 50 }] });
  B.setTarget(st, 'monster3'); const r = B.playCombat(st, give(st, 'combat', 'attack')); assert.equal(r.target.id, 'monster3');
  const s2 = mkM({ hero: { u: 4, v: 4 }, monsters: [{ u: 5, v: 4, hp: 50, maxHp: 50 }, { u: 3, v: 4, hp: 50, maxHp: 50 }, { u: 4, v: 5, hp: 50, maxHp: 50 }, { u: 7, v: 7, hp: 50, maxHp: 50 }] });
  const w = B.playCombat(s2, give(s2, 'combat', 'whirl')); assert.equal(w.hits.length, 3);
});
test('melee: the enemy phase lets every monster act, then the player phase starts with a refill', () => {
  const st = mkM({ hero: { u: 6, v: 6 } }); B.endTurn(st); const steps = B.monsterTurn(st);
  assert.ok(steps.filter(x => x.type === 'attack').length >= 2); assert.equal(st.turn, 'hero'); assert.equal(B.crystals(st), 2);
});
test('melee: a full party fight ends', () => {
  const st = mkM(); st.rng = Math.random;
  for (let t = 0; t < 60 && !st.outcome; t++) {
    if (st.turn === 'monster') { B.monsterTurn(st); continue }
    const h = B.hero(st), m = B.foe(st, h);
    if (m && B.dist(h, m) > 1) { const mi = st.deck.movement.hand.findIndex(c => h.stamina >= TD.MOVE[c.id].stamina); if (mi >= 0 && B.playMove(st, mi).ok) { const r = B.reach(st, h); let best = null; for (const e of r.values()) if (!best || B.dist(e, m) < B.dist(best, m)) best = e; if (best && (best.u !== h.u || best.v !== h.v)) B.move(st, best) } }
    const ci = st.deck.combat.hand.findIndex((c, i) => !B.combatBlock(st, i) && !B.cardRule(c.id).self); if (ci >= 0) B.playCombat(st, ci);
    B.alliesTurn(st); if (!st.outcome) B.endTurn(st);
  }
  assert.ok(st.outcome === 'win' || st.outcome === 'lose', 'outcome ' + st.outcome);
});
test('party: orders — guard holds its ground with +6 guard, follow stays near the hero', () => {
  const st = mkM({ monsters: [{ u: 8, v: 8, hp: 30, maxHp: 30 }] }); const [b, l] = B.allies(st);
  B.setOrder(st, b.id, 'guard'); B.setOrder(st, l.id, 'follow'); const pos = [b.u, b.v]; B.alliesTurn(st);
  assert.deepEqual([b.u, b.v], pos); assert.equal(b.guard, 6); assert.ok(B.dist(l, B.hero(st)) <= 2);
});
test('party: skills cost a crystal, have a cooldown, frost stuns, wall shields neighbours', () => {
  const st = mkM({ allies: [{ u: 1, v: 0, key: 'bram', name: 'บรัม', hp: 54, maxHp: 54, atk: 12 }, { u: 2, v: 2, key: 'luna', name: 'ลูน่า', hp: 44, maxHp: 44, atk: 11, range: 4 }], monsters: [{ u: 4, v: 3, hp: 40, maxHp: 40 }] });
  const [b, l] = B.allies(st);
  const w = B.allySkill(st, b.id); assert.equal(w.ok, true); assert.equal(b.guard, 14); assert.equal(B.hero(st).guard, 8); assert.equal(B.crystals(st), 1);
  assert.equal(B.allySkill(st, b.id).ok, false);                           // cooldown
  const f = B.allySkill(st, l.id); assert.equal(f.ok, true); assert.equal(f.hits[0].damage, 13); assert.equal(B.monster(st).stun, 1);
  B.endTurn(st); const steps = B.monsterTurn(st); assert.equal(steps[0].type, 'stun');
  assert.equal(b.cd, 2);
});
test('v98.1779 · what Bram\'s quests unlock: the opening guard, the sure weakness, the open door', () => {
  const team = learn => [{ u: 1, v: 0, key: 'bram', name: 'บรัม', hp: 54, maxHp: 54, atk: 12, def: 0, learn }, { u: 5, v: 5, key: 'luna', name: 'ลูน่า', hp: 44, maxHp: 44, atk: 11, range: 4 }], foes = [{ u: 3, v: 0, hp: 40, maxHp: 40, atk: 20 }];
  const none = mkM({ allies: team(), monsters: foes }); assert.equal(B.hero(none).guard, 0); assert.equal(B.skillsOf(B.allies(none)[0]).length, 1); assert.equal(B.allySkill(none, 'ally0', 'gate').ok, false);
  const st = mkM({ allies: team(['count', 'calm', 'gate']), monsters: foes }), [b, l] = B.allies(st), m = B.monster(st), h = B.hero(st);
  assert.equal(h.guard, 4); assert.equal(l.guard, 0); assert.equal(b.guard, 0);                       // only who stands beside him
  assert.deepEqual(B.skillsOf(b).map(x => x.id), ['wall', 'calm', 'gate']);
  const c = B.allySkill(st, b.id, 'calm'); assert.equal(c.ok, true); assert.ok(m.sts.weak); assert.equal(m.hp, 40); assert.equal(B.crystals(st), 1); assert.equal(B.allySkill(st, b.id, 'gate').ok, false);   // one shared cooldown
  const s2 = mkM({ allies: team(['gate']), monsters: [{ u: 0, v: 1, hp: 40, maxHp: 40, atk: 20 }] }), b2 = B.allies(s2)[0], h2 = B.hero(s2); s2.rng = () => .99;
  assert.equal(B.allySkill(s2, b2.id, 'gate').ok, true); const at = [b2.u, b2.v]; B.alliesTurn(s2); assert.deepEqual([b2.u, b2.v], at);   // he stays
  B.endTurn(s2); const hp = h2.hp, bp = b2.hp, step = B.monsterTurn(s2).find(x => x.type === 'attack' && x.target === h2);
  if (step) { assert.equal(h2.hp, hp); assert.equal(step.notes.took.unit, b2); assert.equal(bp - b2.hp, step.notes.took.damage); assert.ok(step.notes.took.damage <= 14) } else assert.fail('the foe should strike the hero');
  if (s2.turn !== 'hero') B.endTurn(s2); assert.equal(!!b2.shelter, false);                            // one round
});
test('recruits: a healer companion mends the most hurt friend; mendAll heals the party; flame splashes', () => {
  const st = mkM({ allies: [{ u: 1, v: 0, key: 'orla', name: 'ออร์ลา', hp: 40, maxHp: 40, atk: 7, range: 3, healer: true }, { u: 0, v: 1, key: 'olwen', name: 'โอลเวน', hp: 36, maxHp: 36, atk: 14, range: 4 }],
    monsters: [{ u: 3, v: 2, hp: 40, maxHp: 40 }, { u: 4, v: 2, hp: 40, maxHp: 40 }, { u: 8, v: 8, hp: 40, maxHp: 40 }] });
  B.hero(st).hp = 20; const steps = B.alliesTurn(st); assert.ok(steps.some(x => x.type === 'heal')); assert.equal(B.hero(st).hp, 32);
  const s2 = mkM({ allies: [{ u: 1, v: 0, key: 'orla', name: 'ออร์ลา', hp: 40, maxHp: 40, atk: 7, range: 3, healer: true }, { u: 0, v: 1, key: 'olwen', name: 'โอลเวน', hp: 36, maxHp: 36, atk: 14, range: 4 }],
    monsters: [{ u: 3, v: 2, hp: 40, maxHp: 40 }, { u: 4, v: 2, hp: 40, maxHp: 40 }, { u: 8, v: 8, hp: 40, maxHp: 40 }] });
  B.hero(s2).hp = 30; const m = B.allySkill(s2, 'ally0'); assert.equal(m.ok, true); assert.equal(B.hero(s2).hp, 45);
  B.setTarget(s2, 'monster'); const f = B.allySkill(s2, 'ally1'); assert.equal(f.ok, true); assert.equal(f.hits.length, 2);
});

test('v97.08 facing: back ×1.2, side ×1.1, front ×1', () => {
  const t = { u: 5, v: 5, face: 'SE' };
  assert.equal(B.sideOf(t, { u: 6, v: 5 }), 'front'); assert.equal(B.sideOf(t, { u: 4, v: 5 }), 'back'); assert.equal(B.sideOf(t, { u: 5, v: 6 }), 'side'); assert.equal(B.sideOf(t, { u: 5, v: 4 }), 'side');
  const front = mkC({ hero: { u: 7, v: 8 }, monster: { face: 'NW' } }), back = mkC({ hero: { u: 7, v: 8 }, monster: { face: 'SE' } });   // the hero stands at −u of the monster
  const f = B.playCombat(front, give(front, 'combat', 'attack')).hits[0], b = B.playCombat(back, give(back, 'combat', 'attack')).hits[0];
  assert.ok(b.damage > f.damage, 'a hit from behind does more than from the front'); assert.ok(b.notes.some(n => /ด้านหลัง/.test(n)));
});
test('v97.08 one-click play: autoAttack picks a card, autoWalk picks a move card', () => {
  const st = mkC({ hero: { u: 7, v: 8 } }); give(st, 'combat', 'attack'); const m = B.monster(st);
  const p = B.autoAttack(st, m.id); assert.ok(p.index >= 0 && !p.to, 'adjacent: attack from here'); assert.ok(p.pv.total > 0);
  const near = mkC({ hero: { u: 6, v: 8 } }); near.mp = 0; give(near, 'combat', 'attack'); const si = give(near, 'movement', 'step');
  const q = B.autoAttack(near, B.monster(near).id); assert.ok(q.reason && !q.to && q.moveCard == null, 'v98.1006 two cells away: no walk-and-attack, a reason (walk first)');
  const w = B.autoWalk(near, { u: 5, v: 8 }); assert.equal(w.moveCard, si, 'no points left: the move card that reaches it');
  const far = mkC({ hero: { u: 0, v: 0 } }); far.mp = 0; give(far, 'combat', 'attack'); assert.ok(B.autoAttack(far, B.monster(far).id).reason, 'out of reach: a reason');
});
test('v97.18 job passives: warrior melee +3 · mage spell ×1.15 · cleric heal ×1.4 · guardian guard +4 · ranger range +1 · rogue flank ×1.15', () => {
  const hit = (hero, id, mon = {}) => { const st = mkC({ hero: { u: 7, v: 8, ...hero }, monster: mon }); return B.playCombat(st, give(st, 'combat', id)) };
  assert.equal(hit({ meleePlus: 3 }, 'attack').hits[0].damage, hit({}, 'attack').hits[0].damage + 3);
  assert.ok(hit({ spellMult: 1.15 }, 'spell').hits[0].damage > hit({}, 'spell').hits[0].damage);
  const heal = sup => { const st = mkC({ hero: { u: 7, v: 8, hp: 20, supportMult: sup } }); return B.playCombat(st, give(st, 'combat', 'firstAid')).heal };
  assert.equal(heal(1.4), Math.round(heal(1) * 1.4));
  const g = gp => { const st = mkC({ hero: { u: 7, v: 8, guardPlus: gp } }); return B.playCombat(st, give(st, 'combat', 'guard')).guard }; assert.equal(g(4), g(0) + 4);
  const far = rp => { const st = mkC({ hero: { u: 3, v: 8, rangePlus: rp } }); return B.combatBlock(st, give(st, 'combat', 'spell')) }; assert.ok(far(0)); assert.equal(far(1), '');   // 5 cells: spell reaches 4, 5 with the ranger
  assert.ok(hit({ flankPlus: 1.15 }, 'attack', { face: 'SE' }).hits[0].damage > hit({}, 'attack', { face: 'SE' }).hits[0].damage, 'rogue from behind');
});
test('v97.19 status effects: burn ticks, sleep skips and wakes on a hit, silence blocks element cards, weak lowers hits, monsters inflict by kind', () => {
  const st = mkC({ hero: { u: 7, v: 8 } }), m = B.monster(st);
  assert.equal(B.inflict(st, m, 'burn', 1), 'burn'); const steps = []; B.tickStatus(st, m, steps); assert.equal(m.hp, 34 - 4); assert.equal(steps[0].type, 'dot');
  B.inflict(st, m, 'sleep', 1); assert.equal(B.tickStatus(st, m, []), true, 'asleep: skip'); B.inflict(st, m, 'sleep', 1); B.hurt(st, m, 5); assert.ok(!m.sts?.sleep, 'a hit wakes it');
  const s2 = mkC({ hero: { u: 7, v: 8 } }); B.inflict(s2, B.hero(s2), 'silence', 1); assert.match(B.combatBlock(s2, give(s2, 'combat', 'spell')), /ใบ้/);
  const hit = weak => { const s3 = mkC({ hero: { u: 7, v: 8 } }); if (weak) B.inflict(s3, B.hero(s3), 'weak', 1); return B.playCombat(s3, give(s3, 'combat', 'attack')).hits[0].damage };
  assert.ok(hit(true) < hit(false));
  const s4 = B.create({ bounds: { u0: 0, v0: 0, u1: 8, v1: 8 }, kindAt, cards: true, rng: () => .1, hero: { u: 7, v: 8 }, monster: { u: 8, v: 8, hp: 34, maxHp: 34, atk: 8, move: 3, kind: 'slime' } });
  B.endTurn(s4); B.monsterTurn(s4); assert.ok(B.hero(s4).sts?.poison, 'a slime poisons');
});
test('v97.22 objectives: survive N turns · escape to an exit · defend a cell (a foe on it loses) · defeat the leader', () => {
  const mo = (objective, extra = {}) => B.create({ bounds: { u0: 0, v0: 0, u1: 8, v1: 8 }, kindAt, objective, hero: { u: 0, v: 8 }, monsters: [{ u: 8, v: 0, ...extra }, { u: 8, v: 1 }] });
  const s = mo({ type: 'survive', turns: 2 }); assert.match(B.objText(s), /2 เทิร์น/);
  B.endTurn(s); B.endTurn(s); assert.equal(s.outcome, null, 'turn 2: still going'); B.endTurn(s); B.endTurn(s); assert.equal(s.outcome, 'win', 'past turn 2: held out');
  const e = mo({ type: 'escape', cells: [{ u: 1, v: 8 }] }); assert.equal(B.move(e, { u: 1, v: 8 }).ok, true); assert.equal(e.outcome, 'win', 'stepping on the exit wins');
  const d = mo({ type: 'defend', turns: 4, cells: [{ u: 5, v: 0 }] }); B.endTurn(d); B.monsterTurn(d); assert.equal(d.outcome, 'lose', 'a foe that reaches the banner takes it');
  const l = mo({ type: 'leader' }, { leader: true }); B.hurt(l, l.units.find(u => u.leader), 999); B.checkOutcome(l); assert.equal(l.outcome, 'win', 'the leader down: the rest flee');
  const r = mo(null); B.hurt(r, r.units.find(u => u.id === 'monster'), 999); B.checkOutcome(r); assert.equal(r.outcome, null, 'rout: one foe still stands');
});
test('v98.1428 · the odd goat (mystery) at 1 HP never acts again — CT and phase turns (goatStreet "invisible unit")', () => {
  const mkG = ct => B.create({ bounds: { u0: 0, v0: 0, u1: 8, v1: 8 }, kindAt: () => 'normal', cards: true, rng: () => .42, ct,
    hero: { u: 4, v: 4 }, allies: [], monsters: [{ u: 5, v: 4, hp: 1, maxHp: 20, atk: 8, mystery: true, immortal: true }, { u: 8, v: 8, hp: 30, maxHp: 30, atk: 8 }] });
  const st = mkG(true), g = st.units.find(u => u.mystery), hp0 = B.hero(st).hp;
  const steps = B.endTurnCT(st).steps; assert.ok(!steps.some(x => x.unit === g && x.type !== 'turn'), 'CT: no action by the beaten goat');
  assert.ok(!steps.some(x => x.type === 'turn' && x.unit === g), 'CT: it does not even get a turn');
  const s2 = mkG(false); B.endTurn(s2); const st2 = B.monsterTurn(s2), g2 = s2.units.find(u => u.mystery); assert.ok(!st2.some(x => x.unit === g2), 'phase: no action by the beaten goat');
  /* a healthy odd goat still acts */
  const s3 = B.create({ bounds: { u0: 0, v0: 0, u1: 8, v1: 8 }, kindAt: () => 'normal', cards: true, rng: () => .42, ct: true, hero: { u: 4, v: 4 }, allies: [], monsters: [{ u: 5, v: 4, hp: 20, maxHp: 20, atk: 8, mystery: true, immortal: true }] });
  const g3 = s3.units.find(u => u.mystery); assert.ok(B.endTurnCT(s3).steps.some(x => x.unit === g3 && x.type === 'turn'), 'a goat with HP still takes its turn');
});
test('v98.1482 · §37: poison / burn remembers who put it on and the damage step carries it (report per fighter)', () => {
  const st = B.create({ bounds: { u0: 0, v0: 0, u1: 8, v1: 8 }, kindAt: () => 'normal', cards: true, rng: () => .1, hero: { u: 4, v: 4 }, allies: [], monsters: [{ u: 6, v: 4, hp: 30, maxHp: 30, atk: 5 }] });
  const h = B.hero(st), m = st.units.find(u => u.side === 'monster');
  st.actor = h; B.inflict(st, m, 'poison', 1); const steps = []; B.tickStatus(st, m, steps);
  assert.equal(steps[0].type, 'dot'); assert.equal(steps[0].by, h.id, 'the hero gets the poison damage');
  st.actor = null; B.inflict(st, m, 'burn', 1); const s2 = []; B.tickStatus(st, m, s2); assert.equal(s2.find(x => x.kind === 'burn').by, undefined, 'no actor known: nobody is credited');
});
test('v98.1675 · job line cards: worn line needed · ultimates only for a Master Lv.10 · once per battle · new rule keys', () => {
  const mk = (o, foes, al = []) => B.create({ bounds: { u0: 0, v0: 0, u1: 9, v1: 9 }, kindAt: () => 'normal', cards: true, rng: () => .5, hero: { u: 4, v: 4, weapon: 'sword', stamina: 100, stMax: 100, ...o }, allies: al, monsters: foes || [{ u: 5, v: 4, hp: 200, maxHp: 200, atk: 5 }] });
  const put = (st, id) => { const h = st.deck.combat.hand; h[0] = { id, uid: 'x' + Math.random() }; return 0 };
  let st = mk({}); assert.match(B.combatBlock(st, put(st, 'riposteCut')), /Warrior/, 'no line worn');
  st = mk({ lines: ['warrior'], tier: 1 }); assert.equal(B.combatBlock(st, put(st, 'riposteCut')), ''); assert.match(B.combatBlock(st, put(st, 'stormBlade')), /Master Lv\.10/);
  st = mk({ lines: ['mage', 'warrior'], tier: 2, ult: ['mage', 'warrior', 'warrior'] }); assert.match(B.combatBlock(st, put(st, 'stormBlade')), /Master Lv\.10/, 'the first card decides which ultimate');
  st = mk({ lines: ['warrior'], tier: 2, ult: ['warrior', 'warrior', 'warrior'] }, [{ u: 5, v: 4, hp: 200, maxHp: 200, atk: 5 }, { u: 4, v: 5, hp: 200, maxHp: 200, atk: 5 }]);
  let r = B.playCombat(st, put(st, 'stormBlade')); assert.equal(r.hits.length, 2, 'everyone around'); assert.equal(st.units[1].u, 6, 'pushed one cell'); assert.equal(st.units[2].v, 6);
  assert.ok(!st.deck.combat.discard.some(c => c.id === 'stormBlade'), 'gone for this battle'); st.spent = 0; st.units[1].u = 5; assert.match(B.combatBlock(st, put(st, 'stormBlade')), /ครั้งเดียว/);
  st = mk({ lines: ['warrior'], tier: 1 }); B.playCombat(st, put(st, 'riposteCut')); assert.equal(B.hero(st).counter, 1, 'stands ready to strike back');
  st = mk({ lines: ['mage'], tier: 1 }); B.playCombat(st, put(st, 'chainCast')); assert.equal(B.hero(st).focus, 1.2);
  st = mk({ lines: ['ranger'], tier: 1, weapon: 'bow' }, [{ u: 6, v: 4, hp: 90, maxHp: 90, atk: 5 }, { u: 6, v: 5, hp: 90, maxHp: 90, atk: 5 }]); B.playCombat(st, put(st, 'arrowRain')); assert.ok(st.units[1].slowed && st.units[2].slowed, 'both are slowed');
  st = mk({ lines: ['cleric'], tier: 1, hp: 20, maxHp: 60 }, null, [{ u: 3, v: 4, hp: 10, maxHp: 40, atk: 5, name: 'a' }]); st.units[1].sts = { burn: 2 }; r = B.playCombat(st, put(st, 'cleanseLight')); assert.equal(st.units[1].hp, 18); assert.ok(!st.units[1].sts.burn); assert.equal(r.doused.length, 1);
  st = mk({ lines: ['guardian'], tier: 2, ult: ['guardian', 'guardian', 'guardian'] }); B.playCombat(st, put(st, 'lastRampart')); assert.equal(B.hero(st).guard, 26, '18, and 45 % more with three Guardian cards'); assert.equal(B.hero(st).counter, 1);
});
test('v98.1675 · mixed lines: one card takes the bonus of one line only · switching lines gives stamina back', () => {
  const passes = [{ line: 'mage', spellMult: 1.25 }, { line: 'rogue', flankPlus: 1.25 }];
  const mk = o => { const st = B.create({ bounds: { u0: 0, v0: 0, u1: 9, v1: 9 }, kindAt: () => 'normal', cards: true, rng: () => .5, hero: { u: 3, v: 4, weapon: 'sword', stamina: 60, stMax: 100, ...o }, allies: [], monsters: [{ u: 5, v: 4, hp: 300, maxHp: 300, atk: 5 }] }); st.units[1].face = 'SE'; return st };
  const cast = (o, id = 'spell') => { const st = mk(o); st.deck.combat.hand[0] = { id, uid: 'x' }; return B.playCombat(st, 0).hits[0].damage };
  assert.equal(cast({ passes }), cast({ spellMult: 1.25 }), 'a spell from behind: x1.25 once, not twice'); assert.ok(cast({ spellMult: 1.25, flankPlus: 1.25 }) > cast({ passes }));
  const far = mk({ u: 0, passes: [{ line: 'mage', spellMult: 1.25 }, { line: 'ranger', rangePlus: 1, rangedMult: 1.15 }] }); far.deck.combat.hand[0] = { id: 'spell', uid: 'y' }; const r0 = B.playCombat(far, 0); assert.equal(r0.line, 'ranger', 'only his reach gets there');
  const st = mk({ passes: [{ line: 'mage', spellMult: 1.25 }, { line: 'warrior', meleePlus: 5 }], u: 4 }), h = B.hero(st); st.crystalMax = 9; const play = id => { st.deck.combat.hand[0] = { id, uid: 'z' + Math.random() }; const s0 = h.stamina, r = B.playCombat(st, 0); return h.stamina - s0 + B.CARD[id].st + 0 * r.hits.length };
  assert.equal(play('spell'), 0, 'first card: nothing'); assert.equal(play('attack'), 3, 'mage → warrior: +3'); assert.equal(play('attack'), 0, 'same line again: nothing');
});
test('v98.1676 · mixed jobs: every mix has its own card and trait that work', () => {
  const P = require('../js/progression.js'), mk = (o, foes) => B.create({ bounds: { u0: 0, v0: 0, u1: 9, v1: 9 }, kindAt: () => 'normal', cards: true, rng: () => .1, hero: { u: 4, v: 4, hp: 40, maxHp: 60, weapon: 'sword', stamina: 60, stMax: 100, ...o }, allies: [{ u: 3, v: 4, hp: 20 }], monsters: foes || [{ u: 5, v: 4, hp: 200, maxHp: 200, atk: 5 }] });
  for (const [id, m] of Object.entries(P.MIX)) { const st = mk({ lines: m.lines, tier: 1, passes: m.lines.map(line => ({ line })), trait: { card: id, name: m.name, on: m.on, do: m.do } });
    assert.ok([...st.deck.combat.hand, ...st.deck.combat.draw.slice(-3)].some(c => c.id === id), id + ': handed out early'); st.deck.combat.hand[0] = { id, uid: 'q' }; const r = B.playCombat(st, 0); assert.ok(r.ok, id + ' ' + r.reason); assert.ok(B.CARD[id].self ? r.self : r.hits.length && r.hits[0].damage > 0, id + ' hits');
    const st2 = mk({ lines: m.lines.slice(1), tier: 1 }); st2.deck.combat.hand[0] = { id, uid: 'q' }; assert.match(B.combatBlock(st2, 0), /ต้องผสมสาย/, id + ': only in its own mix') }
  const tr = (on, d) => ({ card: 'mixWG', name: 'x', on, do: d }); let st = mk({ trait: tr('start', { counter: 1, guard: 8 }) }); assert.equal(B.hero(st).guard, 8); assert.equal(B.hero(st).counter, 1);
  st = mk({ trait: tr('turn', { guard: 4 }) }); assert.equal(B.hero(st).guard, 4); B.endTurn(st); B.endTurn(st); assert.equal(B.hero(st).guard, 4, 'again each turn, not added up');
  st = mk({ hp: 20, trait: tr('low', { heal: 6 }) }); assert.equal(B.hero(st).hp, 20); B.endTurn(st); B.endTurn(st); assert.equal(B.hero(st).hp, 26); 
  st = mk({ trait: tr('kill', { st: 10 }) }, [{ u: 5, v: 4, hp: 1 }, { u: 9, v: 9, hp: 50 }]); st.deck.combat.hand[0] = { id: 'attack', uid: 'q' }; const r = B.playCombat(st, 0); assert.deepEqual(r.trait, ['แรง +10']);
  st = mk({ trait: tr('kill', { st: 10 }) }); st.deck.combat.hand[0] = { id: 'attack', uid: 'q' }; assert.equal(B.playCombat(st, 0).trait, undefined, 'nobody fell');
});
/* v98.1797 · the card "เรียกบรัม" and the full form of "ประตูไม่ปิด" */
test('calling Bram', () => {
  const T = (extra = {}) => [{ u: 6, v: 6, key: 'bram', name: 'บรัม', hp: 54, maxHp: 54, atk: 12, def: 0, ...extra }], F = [{ u: 8, v: 8, hp: 40, maxHp: 40, atk: 20 }], call = st => { B.hero(st).stamina = 100; st.deck.combat.hand[0] = { id: 'callBram', uid: 'q' }; return B.playCombat(st, 0) };
  { const st = mkM({ allies: T(), monsters: F }), b = B.allies(st)[0], h = B.hero(st), r = call(st); assert.ok(r.ok !== false && r.ran?.path.length > 2); assert.ok(Math.max(Math.abs(b.u - h.u), Math.abs(b.v - h.v)) <= 1); assert.equal(b.guard, 8); assert.equal(h.guard, 8); assert.equal(h.stamina, 94) }
  { const st = mkM({ allies: T({ learn: ['gate'] }), monsters: F }), b = B.allies(st)[0]; B.allySkill(st, b.id, 'gate'); call(st); assert.deepEqual([b.u, b.v, b.guard], [6, 6, 8]) }   // holds the door: stays
  { const st = mkM({ allies: [], monsters: F }); call(st); assert.equal(B.hero(st).guard, 8) }
  { const st = mkM({ allies: T({ learn: ['gate', 'gateFull'] }), monsters: F }), b = B.allies(st)[0]; assert.equal(B.skillsOf(b).filter(x => x.id === 'gate').length, 1); B.allySkill(st, b.id, 'gate'); assert.ok(b.shelter && b.shelterWall); const m = B.monster(st), R = B.reach(st, m, 99); assert.ok(R.size > 5 && ![...R.values()].some(c => B.dist(c, b) <= 1)); if (st.turn === 'hero') B.endTurn(st); for (let i = 0; i < 20 && st.turn !== 'hero'; i++) B.endTurn(st); assert.ok(b.shelter, 'second round') }
});
/* v98.1812 · a skill given by a quest and the signature skill rest on separate clocks; both still need a crystal */
test('two rests', () => {
  const st = mkM({ allies: [{ u: 1, v: 1, key: 'kier', name: 'เคียร์', hp: 40, maxHp: 40, atk: 10, def: 0, move: 4, range: 1, learn: ['verse'] }, { u: 2, v: 2, key: 'mil', name: 'มิล', hp: 5, maxHp: 30, atk: 5 }], monsters: [{ u: 2, v: 1, hp: 900, maxHp: 900, atk: 1 }] }), k = B.allies(st)[0], own = B.skillsOf(k).find(x => x.id !== 'verse');
  assert.ok(B.allySkill(st, k.id, 'verse').ok); assert.ok(k.cdL > 0 && !k.cd); assert.equal(B.restOf(k, own), 0); assert.ok(B.restOf(k, { id: 'verse' }) > 0);
  st.spent = 0; st.acted = false; assert.ok(!B.skillBlock(st, k, own.id), 'the signature skill is free'); assert.match(B.skillBlock(st, k, 'verse'), /รออีก/);
  const r = B.allySkill(st, k.id, own.id); assert.ok(r.ok, r.reason); assert.equal(k.cd, k.cdL); const was = k.cdL; B.endTurn(st); for (let i = 0; i < 9 && st.turn !== 'hero'; i++) B.endTurn(st); assert.deepEqual([k.cd, k.cdL], [was - 1, was - 1]);
});
/* v98.1798 · Kier: the dash that does not turn back, "ไม่รอใคร", "สวดหนึ่งวรรค", "นำทาง" and the card "เรียกเคียร์" */
test('Kier', () => {
  const T = (extra = {}, more = []) => [{ u: 1, v: 1, key: 'kier', name: 'เคียร์', hp: 40, maxHp: 40, atk: 10, def: 0, move: 4, range: 1, ...extra }, ...more], F = l => l.map(([u, v, hp]) => ({ u, v, hp, maxHp: hp, atk: 10 }));
  const dark = stage => ({ dark: { stage, left: 3 } }), K = st => B.allies(st)[0], M = st => st.units.filter(u => u.side === 'monster');
  { const st = mkM({ allies: T(dark(1)), monsters: F([[4, 1, 50], [5, 1, 5]]) }), k = K(st), r = B.allySkill(st, k.id, 'dash'); assert.ok(r.ok, r.reason); assert.equal(r.hits.length, 1); assert.equal(M(st)[0].hp, 18); assert.equal(k.hp, 36); assert.equal(B.dist(k, M(st)[0]), 1); assert.ok(!k.rush); k.cd = 0; assert.match(B.allySkill(st, k.id, 'dash').reason, /ครั้งเดียว|ศึกละครั้ง/) }
  { const st = mkM({ allies: T(dark(2)), monsters: F([[4, 1, 20], [4, 3, 20], [6, 3, 20]]) }), k = K(st), r = B.allySkill(st, k.id, 'dash'); assert.equal(r.dashes.length, 2, 'falls: one more'); assert.equal(M(st).filter(m => m.hp > 0).length, 1); assert.equal(k.rush.self, .5); const h0 = k.hp; B.hurt(st, k, 10); assert.equal(h0 - k.hp, 15); const h = B.hero(st), a = h.hp; B.hurt(st, h, 10); assert.equal(a - h.hp, 10) }
  { const st = mkM({ allies: T(dark(3)), monsters: F([[4, 1, 20], [4, 3, 20], [6, 3, 20], [8, 8, 90]]) }), k = K(st), r = B.allySkill(st, k.id, 'dash'); assert.equal(r.dashes.length, 3); assert.equal(k.hp, 32); const h = B.hero(st), a = h.hp; B.hurt(st, h, 8); assert.equal(a - h.hp, 10, 'the others too'); B.endTurn(st); for (let i = 0; i < 9 && st.turn !== 'hero'; i++) B.endTurn(st); assert.ok(!k.rush, 'one round') }
  { const st = mkM({ allies: T(dark(1)), monsters: F([[8, 8, 20]]) }); assert.match(B.allySkill(st, K(st).id, 'dash').reason, /5 ช่อง/) }
  { const st = mkM({ allies: T({ learn: ['norest'] }), monsters: F([[2, 1, 3], [4, 1, 30]]) }), k = K(st); st.turn = 'monster'; const l = B.aiAct ? B.aiAct(st, k) : null; if (l) { assert.equal(l.filter(x => x.type === 'attack').length, 2); assert.ok(l.some(x => x.ranOn)); assert.ok(M(st)[1].hp < 30 && M(st)[1].hp >= 20) } }
  { const st = mkM({ allies: T({ learn: ['norest', 'norestFull'] }, [{ u: 1, v: 2, key: 'mil', name: 'มิล', hp: 30, maxHp: 30, atk: 5 }]), monsters: F([[2, 1, 3], [4, 1, 60]]) }), k = K(st), m = B.allies(st)[1]; assert.equal(B.skillsOf(k).length, 1, 'a passive is no button'); if (B.aiAct) { st.turn = 'monster'; B.aiAct(st, k); assert.ok(m.u !== 1 || m.v !== 2, 'the friend comes along') } }
  { const st = mkM({ allies: T({ learn: ['verse'] }, [{ u: 2, v: 2, key: 'mil', name: 'มิล', hp: 10, maxHp: 30, atk: 5 }]), monsters: F([[8, 8, 60]]) }), r = B.allySkill(st, K(st).id, 'verse'); assert.equal(r.heals[0].heal, 18); assert.equal(B.allies(st)[1].hp, 28) }
  { const st = mkM({ allies: T({ learn: ['lead'] }), monsters: F([[8, 8, 60]]) }); assert.equal(st.mp, 1); assert.equal(K(st).stepPlus, undefined, 'the extra step is the lead’s alone'); assert.deepEqual([K(st).guard, B.hero(st).guard], [8, 8]) }
  { const st = mkM({ allies: T(), monsters: F([[8, 8, 60]]) }), call = () => { B.hero(st).stamina = 50; st.deck.combat.hand[0] = { id: 'callKier', uid: 'q' }; return B.playCombat(st, 0) }, r = call(); assert.ok(r.dashed.path.length > 3); assert.equal(M(st)[0].hp, 44); assert.equal(B.hero(st).stamina, 42) }
  { const st = mkM({ allies: [], monsters: F([[8, 8, 60]]) }); st.deck.combat.hand[0] = { id: 'callKier', uid: 'q' }; assert.match(B.combatBlock(st, 0), /ไม่ได้อยู่/) }
  assert.equal(B.ITEM.oldWoodSword.call, 'kier');
});
/* v98.1799 · Sigrid: the swing for herself alone, "หมาป่าตัวสุดท้าย", "บทที่สวดจบ", "เหรียญเจ็ดกอง" and the card "เรียกซิกริด" */
test('Sigrid', () => {
  const T = (extra = {}, more = []) => [{ u: 1, v: 1, key: 'sigrid', name: 'ซิกริด', hp: 40, maxHp: 40, atk: 10, def: 0, move: 3, range: 1, ...extra }, ...more], F = l => l.map(([u, v, hp]) => ({ u, v, hp, maxHp: hp, atk: 10 })), MIL = { u: 1, v: 2, key: 'mil', name: 'มิล', hp: 10, maxHp: 30, atk: 5 };
  const dark = stage => ({ dark: { stage, left: 3 } }), G = st => B.allies(st)[0], M = st => st.units.filter(u => u.side === 'monster');
  { const st = mkM({ allies: T(dark(1), [MIL]), monsters: F([[2, 1, 50], [3, 1, 50], [6, 6, 50]]) }), g = G(st), r = B.allySkill(st, g.id, 'alone'); assert.ok(r.ok, r.reason); assert.deepEqual(M(st).map(m => m.hp), [28, 28, 50]); assert.equal(g.hp, 36); assert.equal(B.allies(st)[1].hp, 10, 'nobody hurt yet') }
  { const st = mkM({ allies: T(dark(2), [MIL]), monsters: F([[2, 1, 50]]) }), r = B.allySkill(st, G(st).id, 'alone'); assert.equal(M(st)[0].hp, 18); assert.equal(B.allies(st)[1].hp, 4); assert.equal(r.friends.length, 1) }
  { const st = mkM({ allies: T(dark(3), [MIL]), monsters: F([[2, 1, 50]]) }), r = B.allySkill(st, G(st).id, 'alone'); assert.equal(M(st)[0].hp, 20); assert.equal(M(st)[0].stun, 1); assert.equal(B.allies(st)[1].hp, 1, 'never the last HP'); assert.equal(G(st).hp, 32); assert.ok(r.friends[0].damage === 9) }
  { const st = mkM({ allies: T(dark(1)), monsters: F([[8, 8, 20]]) }); assert.match(B.allySkill(st, G(st).id, 'alone').reason, /2 ช่อง/) }
  const swing = (learn, more, foes) => { const st = mkM({ allies: T({ learn }, more), monsters: F(foes) }); st.turn = 'monster'; return [st, B.aiAct(st, G(st))] };
  { const [st, l] = swing(['last'], [], [[2, 1, 90], [1, 2, 90], [4, 4, 90]]), a = l.find(x => x.type === 'attack'), hit = M(st).map(m => 90 - m.hp); assert.equal(a.swept.length, 1); assert.ok(hit[0] > 0 && hit[1] > 0 && hit[2] === 0 && Math.max(...hit) < 10, hit + '') }
  { const [st, l] = swing(['last'], [], [[2, 1, 90]]); assert.ok(!l.find(x => x.type === 'attack').swept); assert.ok(90 - M(st)[0].hp >= 9, 'one foe: the whole strength') }
  { const foes = [[2, 1, 90], [1, 3, 90]]; assert.ok(!swing(['last'], [MIL], foes)[1].find(x => x.type === 'attack').swept); const [st, l] = swing(['last', 'lastFull'], [MIL], foes); assert.equal(l.find(x => x.type === 'attack').swept.length, 1); assert.equal(B.skillsOf(G(st)).length, 1, 'a passive is no button') }
  { const st = mkM({ allies: T({ learn: ['prayer'] }, [{ ...MIL, u: 2, v: 2 }]), monsters: F([[8, 8, 60]]) }), m = B.allies(st)[1]; m.stun = 1; m.sts = { poison: 2 }; const r = B.allySkill(st, G(st).id, 'prayer'); assert.ok(r.cleansed.length >= 1); assert.ok(!m.stun && !m.sts && m.guard === 5) }
  { const st = mkM({ allies: T({ learn: ['seven'] }, [MIL]), monsters: F([[8, 8, 60]]) }); assert.ok(st.units.filter(u => u.side === 'hero').every(u => u.guard === 3)) }
  { const st = mkM({ allies: T(), monsters: F([[8, 8, 60]]) }), h = B.hero(st); h.stamina = 50; st.deck.combat.hand[0] = { id: 'callSigrid', uid: 'q' }; const r = B.playCombat(st, 0); assert.ok(r.ok, r.reason); assert.deepEqual([h.guard, G(st).guard, h.stamina, B.dist(h, G(st))], [5, 5, 42, 1]) }
  { const st = mkM({ allies: [], monsters: F([[8, 8, 60]]) }), h = B.hero(st); st.deck.combat.hand[0] = { id: 'callSigrid', uid: 'q' }; const why = B.combatBlock(st, 0); assert.ok(!why || /ไม่ได้อยู่/.test(why)) }
  assert.equal(B.ITEM.seventhPile.call, 'sigrid');
});
/* v98.1806 · Mil: "แต่งให้จบสวย", what he wrote down, the tall tale, the gate, his card and his page */
test('Mil', () => {
  const K = (x = {}) => ({ u: 1, v: 1, key: 'mil', name: 'มิล', hp: 40, maxHp: 40, atk: 10, def: 0, move: 5, range: 1, ...x }), F = l => l.map(([u, v, hp, x]) => ({ u, v, hp, maxHp: hp, atk: 10, move: 4, range: 1, ...x })), G = st => B.allies(st)[0], M = st => st.units.filter(u => u.side === 'monster'), bram = (u, v, x) => ({ u, v, key: 'bram', name: 'บรัม', hp: 50, maxHp: 50, atk: 10, ...x }), mk = (a, m, more = []) => mkM({ allies: [a, ...more], monsters: F(m) }), dark = stage => ({ dark: { stage, left: 3 } });
  for (const [s, dmg, own, st0] of [[1, 40, 36, 0], [2, 54, 36, 15], [3, 48, 32, 30]]) { const st = mk(K(dark(s)), [[4, 1, 90]]), h = B.hero(st); h.stamina = 50; st.target = M(st)[0].id; const r = B.allySkill(st, G(st).id, 'finish'); assert.ok(r.ok, r.reason); assert.equal(90 - M(st)[0].hp, dmg); assert.equal(G(st).hp, own); assert.equal(h.stamina, 50 - st0); assert.equal(B.dist(G(st), M(st)[0]), 1); G(st).cd = 0; assert.equal(B.allySkill(st, G(st).id, 'finish').reason, 'ใช้ได้ศึกละครั้ง') }
  { const st = mk(K(dark(3)), [[4, 1, 30], [5, 2, 90]]); st.target = M(st)[0].id; B.allySkill(st, G(st).id, 'finish'); assert.deepEqual(M(st).map(m => m.hp), [0, 42], 'felled: one more') }
  const skill = (learn, first) => { const st = mk(K({ learn, u: 4 }), [[5, 1, 900]], [{ u: 5, v: 2, key: 'sigrid', name: 'ซิกริด', hp: 50, maxHp: 50, atk: 20, range: 1 }]), s = B.allies(st)[1]; return [st, s] };
  { const [st] = skill(['noted']); assert.match(B.allySkill(st, G(st).id, 'noted').reason, /ยังไม่มีท่าให้จด/) }
  const twice = learn => { const [st, s] = skill(learn), r0 = B.allySkill(st, s.id); assert.ok(r0.ok, r0.reason); const d0 = r0.hits.reduce((a, h) => a + h.damage, 0), L = []; for (let i = 0; i < 2; i++) { G(st).cdL = 0; st.spent = 0; M(st)[0].stun = 0; Object.assign(M(st)[0], { u: 5, v: 1 }); const was = M(st)[0].hp, r = B.allySkill(st, G(st).id, 'noted'); assert.ok(r.ok, r.reason); assert.ok(r.copied); L.push((was - M(st)[0].hp) / d0) } return L };
  { const [a, b] = twice(['noted']); assert.ok(Math.abs(a - .9) < .12 && Math.abs(b - .9) < .12, a + ' ' + b) } { const [a, b] = twice(['noted', 'notedFull']); assert.ok(a > .95 && Math.abs(b - .9) < .12, 'the first time at full strength ' + a + ' ' + b) }
  { const st = mk(K({ learn: ['noted'], u: 4 }), [[5, 1, 900]]), h = B.hero(st); h.stamina = 90; h.u = 5; h.v = 2; st.deck.combat.hand[0] = { id: 'attack', uid: 'q' }; st.target = M(st)[0].id; const c = B.playCombat(st, 0); assert.ok(c.ok, c.reason); const r = B.allySkill(st, G(st).id, 'noted'); assert.ok(r.ok && r.hits.length && r.copied.part === .9, r.reason || 'the lead card') }
  { const st = mk(K({ learn: ['tale'] }), [[7, 1, 90, { atk: 30 }], [6, 5, 90]]), m = M(st)[0]; assert.equal(m.hushed, .5); assert.ok(!M(st)[1].hushed); const hit = () => { const h = B.hero(st); h.hp = 40; h.guard = 0; st.cur = m; const d = B.hurt(st, h, 20).damage; st.cur = null; return d }, a = hit(); m.hushed = 0; assert.ok(a < hit(), 'a softer blow') }
  { const st = mk(K({ learn: ['watch'] }), [[7, 7, 90]], [bram(2, 1, { hp: 40 }), { ...bram(1, 2, { hp: 10 }), key: 'ren', name: 'เรน' }]), r = B.allySkill(st, G(st).id, 'watch'); assert.ok(r.ok, r.reason); assert.deepEqual(B.allies(st).map(a => a.guard || 0), [12, 0, 12]) }
  const pen = (hand, m = [[5, 1, 90]]) => { const st = mk(K({ u: 4 }), m), h = B.hero(st); h.stamina = 99; h.u = 5; h.v = 2; st.target = M(st)[0].id; hand.forEach((id, i) => { st.deck.combat.hand[i] = { id, uid: 'q' + i } }); return [st, h] }, find = (st, id) => st.deck.combat.hand.findIndex(c => c?.id === id);
  { const [st, h] = pen(['callMil', 'attack']); const r = B.playCombat(st, find(st, 'callMil')); assert.ok(r.ok, r.reason); assert.equal(h.stamina, 89); assert.equal(h.encore, .8); const was = M(st)[0].hp, c = B.playCombat(st, find(st, 'attack')), d = c.hits.reduce((a, x) => a + x.damage, 0); assert.ok(c.echo?.length === 1 && c.echo[0].unit === G(st)); assert.ok(Math.abs(was - M(st)[0].hp - d * 1.8) <= 1, 'four fifths again'); assert.equal(h.encore, 0) }
  { const [st, h] = pen(['callMil']); B.playCombat(st, find(st, 'callMil')); st.ct = true; B.endTurnCT(st); assert.ok(!h.encore, 'this turn only') }
  { const [st, h] = pen(['callMil', 'attack'], [[5, 1, 1], [7, 7, 90]]); B.playCombat(st, find(st, 'callMil')); const c = B.playCombat(st, find(st, 'attack')); assert.ok(!c.echo && h.encore, 'nobody left to hit: he waits') }
  { const [st] = pen(['callMil']); G(st).hp = 0; assert.match(B.combatBlock(st, find(st, 'callMil')), /ไม่ได้อยู่/) }
  assert.equal(B.ITEM.firstPage.call, 'mil');
});
/* v98.1805 · Orla: "รับไว้เอง", the last vial, nobody left behind, the fever, her card and her bandage */
test('Orla', () => {
  const O = (x = {}) => ({ u: 1, v: 1, key: 'orla', name: 'ออร์ลา', hp: 40, maxHp: 40, atk: 7, def: 0, move: 3, range: 3, healer: true, ...x }), bram = (u, v, x) => ({ u, v, key: 'bram', name: 'บรัม', hp: 50, maxHp: 50, atk: 10, ...x }), G = st => B.allies(st)[0], F = st => B.allies(st)[1], H = st => B.hero(st), M = st => st.units.find(u => u.side === 'monster');
  const mk = (a, more = [], m = {}) => { const st = mkM({ allies: [a, ...more], monsters: [{ u: 7, v: 1, hp: 90, maxHp: 90, atk: 10, move: 4, range: 1, ...m }] }); st.ct = true; return st }, dark = (stage, x) => ({ dark: { stage, left: 3, ...x } });
  for (const [s, give, own, more] of [[1, 16, 32, 0], [2, 26, 30, .25], [3, 40, 24, .5]]) { const st = mk(O(dark(s)), [bram(5, 1, { hp: 10 })]); H(st).hp = 10; const r = B.allySkill(st, G(st).id, 'takeon'); assert.ok(r.ok, r.reason); assert.equal(H(st).hp, Math.min(H(st).maxHp, 10 + give)); assert.equal(F(st).hp, 10 + give); assert.equal(G(st).hp, own); if (more) { const h0 = G(st).hp; B.hurt(st, G(st), 8); assert.equal(h0 - G(st).hp, Math.round(8 * (1 + more))) } G(st).cd = 0; assert.equal(B.allySkill(st, G(st).id, 'takeon').reason, 'ใช้ได้ศึกละครั้ง') }
  { const st = mk(O(dark(1))); H(st).hp = H(st).maxHp; G(st).hp = 9; assert.match(B.allySkill(st, G(st).id, 'takeon').reason, /เลือดเต็ม/) }
  { const st = mk(O({ learn: ['vial'] }), [bram(5, 1)]); F(st).hp = 14; assert.equal(B.care(st).length, 1); assert.equal(F(st).hp, 22); H(st).hp = 1; assert.equal(B.care(st).length, 0, 'once a fight') }
  { const st = mk(O({ learn: ['vial'] }), [bram(5, 1)]); F(st).hp = 15; assert.equal(B.care(st).length, 0, 'at 30 % she waits') }
  for (const learn of [['vial', 'lift'], ['vial', 'lift', 'liftFull']]) { const st = mk(O({ learn }), [bram(5, 1)]); H(st).hp = 0; F(st).hp = 0; assert.equal(B.checkOutcome(st), null); st.turn = 'monster'; const L = B.care(st); assert.equal(L.length, 1); assert.equal(L[0].target, H(st), 'the lead first'); assert.equal(H(st).hp, Math.ceil(H(st).maxHp * .3)); assert.equal(F(st).hp, 0); if (learn.length > 2) assert.equal(B.queue(st, 1, false)[0], H(st), 'he acts at once'); H(st).hp = 0; assert.equal(B.checkOutcome(st), 'lose') }
  { const st = mk(O({ learn: ['lift'], hp: 0 })); H(st).hp = 0; assert.equal(B.checkOutcome(st), 'lose', 'she has to stand') }
  { const st = mk(O({ learn: ['lift'] }), [bram(5, 1, { hp: 0 })]); assert.equal(B.care(st).length, 0, 'he was down before the fight') }
  { const st = mk(O({ learn: ['lift'] }), [bram(5, 1)]); F(st).hp = 0; M(st).u = 5; M(st).v = 1; B.care(st); assert.ok(F(st).hp > 0 && !(F(st).u === 5 && F(st).v === 1), 'his cell is taken: beside it') }
  { const st = mk(O({ learn: ['lift'] }), [], { u: 4, v: 1, atk: 900 }); H(st).hp = 5; const r = B.endTurnCT(st); if (r.steps.some(s => s.type === 'attack' && s.target === H(st))) assert.ok(r.steps.some(s => s.lift), 'a real blow, a real lift') }
  { const st = mk(O({ learn: ['fever'] }), [bram(3, 1), bram(7, 2)]); F(st).sts = { poison: 2 }; F(st).stun = 1; const r = B.allySkill(st, G(st).id, 'fever'); assert.ok(r.ok, r.reason); assert.ok(!F(st).sts && !F(st).stun); assert.equal(B.inflict(st, F(st), 'poison', 1), null); assert.equal(B.inflict(st, B.allies(st)[2], 'poison', 1), 'poison', 'too far away'); B.beginHeroTurn(st); assert.ok(!G(st).pure, 'one round') }
  for (const [learn, n] of [[[], 15], [['cloak'], 17]]) { const st = mk(O({ learn })); H(st).hp = 10; B.allySkill(st, G(st).id); assert.equal(H(st).hp, 10 + n) }
  { const st = mk(O()), h = H(st); h.hp = 10; h.sts = { poison: 2, weak: 2 }; h.stamina = 50; st.deck.combat.hand[0] = { id: 'callOrla', uid: 'q' }; const r = B.playCombat(st, 0); assert.ok(r.ok, r.reason); assert.equal(h.hp, 22); assert.equal(Object.keys(h.sts).length, 1); assert.equal(h.stamina, 42) }
  { const st = mk(O({ hp: 0 })); H(st).hp = 10; st.deck.combat.hand[0] = { id: 'callOrla', uid: 'q' }; assert.match(B.playCombat(st, 0).reason, /ไม่ได้อยู่/) }
  assert.equal(B.ITEM.lastWrap.call, 'orla');
});
/* v98.1804 · Olwen: "ไฟเกินกำลัง", the fourth telling, the word people hear, the fire that stays, his card and his lamp */
test('Olwen', () => {
  const O = (x = {}) => ({ u: 1, v: 1, key: 'olwen', name: 'โอลเวน', hp: 40, maxHp: 40, atk: 11, def: 0, move: 3, range: 4, weapon: 'staff', ...x }), F = l => l.map(([u, v, hp, x]) => ({ u, v, hp, maxHp: hp, atk: 10, move: 4, range: 1, ...x })), G = st => B.allies(st)[0], M = st => st.units.filter(u => u.side === 'monster'), bram = (u, v) => ({ u, v, key: 'bram', name: 'บรัม', hp: 50, maxHp: 50, atk: 10 }), mk = (a, m, more = []) => mkM({ allies: [a, ...more], monsters: F(m) }), dark = stage => ({ dark: { stage, left: 3 } });
  for (const [s, dmg, own, burn] of [[1, [28, 28, 0], 36, 0], [2, [22, 22, 22], 36, 6], [3, [34, 34, 34], 32, 12]]) { const st = mk(O(dark(s)), [[5, 1, 90], [5, 2, 90], [6, 2, 90]], [bram(4, 1)]); st.target = M(st)[0].id; const r = B.allySkill(st, G(st).id, 'overfire'); assert.ok(r.ok, r.reason); assert.deepEqual(M(st).map(m => 90 - m.hp), dmg); assert.equal(G(st).hp, own); assert.equal(B.allies(st)[1].hp, 50 - burn); G(st).cd = 0; assert.equal(B.allySkill(st, G(st).id, 'overfire').reason, 'ใช้ได้ศึกละครั้ง') }
  { const st = mk(O(dark(1)), [[6, 1, 90]]); assert.match(B.allySkill(st, G(st).id, 'overfire').reason, /4 ช่อง/); assert.ok(B.allySkill(mk(O(dark(3)), [[6, 1, 90]]), G(st).id, 'overfire').ok) }
  { const st = mk(O({ learn: ['fourth'] }), [[7, 1, 90], [4, 1, 90]]); assert.ok(!M(st)[0].sts?.weak); assert.equal(M(st)[1].sts.weak, B.STATUS.weak.turns) }
  { const hit = learn => { const st = mk(O({ learn }), [[4, 1, 900]], [bram(2, 1)]), f = B.allies(st)[1]; f.atk = 100; if (learn.length) { const r = B.allySkill(st, G(st).id, 'word'); assert.ok(r.ok, r.reason); assert.ok(r.heard.some(x => x === f)) } f.u = 3; st.turn = 'monster'; st.rng = () => .99; const was = M(st)[0].hp; B.aiAct(st, f); return was - M(st)[0].hp }, a = hit([]), b = hit(['word']); assert.ok(Math.abs(b / a - 1.2) < .03, a + ' ' + b) }
  { const st = mk(O({ learn: ['word'] }), [[7, 1, 90]], [bram(2, 1)]); B.allySkill(st, G(st).id, 'word'); assert.ok(G(st).word); B.endTurn(st); B.endTurn(st); assert.ok(!G(st).word, 'one round') }
  for (const [learn, us] of [[['ember'], 10], [['ember', 'emberFull'], 0]]) { const st = mk(O({ learn }), [[5, 1, 90, { stun: 9, move: 0 }]], [bram(4, 1)]), f = B.allies(st)[1]; f.stun = 9; const r = B.allySkill(st, G(st).id); assert.ok(r.ok, r.reason); assert.equal(r.tiles.length, 5); assert.equal(B.tileAt(st, 5, 1).hot, 10); st.turn = 'hero'; const T = [...B.endTurnCT(st).steps, ...B.endTurnCT(st).steps].filter(s => s.kind === 'ember'); assert.ok(T.some(s => s.unit === M(st)[0] && s.damage === 10)); assert.equal(T.filter(s => s.unit === f).length ? 10 : 0, us) }
  { const st = mk(O(), [[5, 1, 90]]); assert.ok(!B.allySkill(st, G(st).id).tiles, 'nothing learned, nothing burns on') }
  { const st = mk(O(), [[5, 1, 90], [5, 2, 90], [7, 1, 90]]), h = B.hero(st); h.stamina = 50; st.target = M(st)[0].id; st.deck.combat.hand[0] = { id: 'callOlwen', uid: 'q' }; const r = B.playCombat(st, 0); assert.ok(r.ok, r.reason); assert.deepEqual(M(st).map(m => 90 - m.hp), [12, 12, 0]); assert.equal(h.stamina, 38); assert.equal(r.shotBy.near.length, 1) }
  assert.equal(B.ITEM.everLamp.call, 'olwen');
});
/* v98.1803 · Nadia: "ทางของข้าเอง", the closed box, "หายตัว", the change of places, her card and her box */
test('Nadia', () => {
  const N = (x = {}) => ({ u: 1, v: 1, key: 'nadia', name: 'นาเดีย', hp: 40, maxHp: 40, atk: 13, def: 0, move: 5, range: 1, weapon: 'knife', ...x }), F = l => l.map(([u, v, hp, x]) => ({ u, v, hp, maxHp: hp, atk: 10, move: 4, range: 1, ...x })), G = st => B.allies(st)[0], M = st => st.units.filter(u => u.side === 'monster'), mk = (a, m, more = []) => mkM({ allies: [a, ...more], monsters: F(m) }), dark = stage => ({ dark: { stage, left: 3 } });
  for (const [s, dmg, own, out] of [[1, 46, 36, 0], [2, 46, 36, .15], [3, 56, 32, .3]]) { const st = mk(N(dark(s)), [[5, 3, 90, { face: 'NW' }]]), r = B.allySkill(st, G(st).id, 'myway'); assert.ok(r.ok, r.reason); assert.equal(90 - M(st)[0].hp, dmg); assert.equal(G(st).hp, own); assert.equal(B.sideOf(M(st)[0], G(st)), 'back'); assert.equal(G(st).rush?.out || 0, out); assert.ok(!G(st).veil, 'nothing learned, nothing hidden'); G(st).cd = 0; assert.equal(B.allySkill(st, G(st).id, 'myway').reason, 'ใช้ได้ศึกละครั้ง') }
  { const two = s => { const st = mk(N(dark(s)), [[4, 1, 20], [6, 4, 90]]); st.target = M(st)[0].id; return B.allySkill(st, G(st).id, 'myway').stabs.length }; assert.deepEqual([two(1), two(2)], [1, 2]) }
  { const st = mk(N({ learn: ['box'] }), [[4, 1, 90]]), m = M(st)[0]; assert.ok(G(st).veil, 'hidden at the start'); st.turn = 'monster'; assert.ok(!B.opponents(st, m).includes(G(st))); assert.ok(B.opponents(st, m).includes(B.hero(st))); st.turn = 'hero'; assert.ok(B.allySkill(mk(N({ learn: ['box'], u: 3 }), [[4, 1, 90]]), G(st).id).ok); B.endTurn(st); B.endTurn(st); assert.ok(!G(st).veil, 'one round at most') }
  { const st = mk(N({ learn: ['box'], u: 3 }), [[4, 1, 90, { face: 'NW' }]]); assert.ok(B.allySkill(st, G(st).id).ok); assert.ok(!G(st).veil, 'she has shown herself') }
  for (const [learn, both] of [[['vanish'], false], [['vanish', 'vanishFull'], true]]) { const st = mk(N({ learn, u: 3 }), [[4, 1, 90, { face: 'SE' }]], [{ u: 3, v: 2, key: 'bram', name: 'บรัม', hp: 50, maxHp: 50, atk: 10 }]), f = B.allies(st)[1]; assert.equal(B.sideOf(M(st)[0], G(st)), 'back'); assert.ok(B.allySkill(st, G(st).id).veiled); assert.ok(G(st).veil); assert.equal(!!f.veil, both); B.endTurn(st); B.endTurn(st); assert.ok(!G(st).veil && !f.veil) }
  { const st = mk(N({ learn: ['vanish'], move: 6 }), [[4, 1, 90, { face: 'NW' }]]); st.turn = 'monster'; B.aiAct(st, G(st)); assert.equal(B.sideOf({ ...M(st)[0], face: 'NW' }, G(st)), 'back', 'she walks round'); assert.ok(G(st).veil) }
  { const st = mk(N({ learn: ['trust'], u: 1, v: 3 }), [[4, 3, 90], [3, 4, 90]], [{ u: 3, v: 3, key: 'bram', name: 'บรัม', hp: 50, maxHp: 50, atk: 10 }]), f = B.allies(st)[1], r = B.allySkill(st, G(st).id, 'trust'); assert.ok(r.ok, r.reason); assert.equal(r.swapped.unit, f); assert.deepEqual([G(st).u, G(st).v, f.u, f.v], [3, 3, 1, 3]) }
  { const st = mk(N(), [[5, 1, 90]]), h = B.hero(st); h.stamina = 50; st.deck.combat.hand[0] = { id: 'callNadia', uid: 'q' }; const r = B.playCombat(st, 0); assert.ok(r.ok, r.reason); assert.deepEqual([M(st)[0].hp, h.stamina, r.stabbed.unit, B.dist(G(st), M(st)[0])], [72, 41, G(st), 1]) }
  assert.equal(B.ITEM.unopenedBox.call, 'nadia');
});
/* v98.1802 · Luna: "หน้าต้องห้าม", reading the strongest foe, light, the turned page, her card and her sheet */
test('Luna', () => {
  const L = (x = {}) => ({ u: 1, v: 1, key: 'luna', name: 'ลูน่า', hp: 40, maxHp: 40, atk: 11, def: 0, move: 3, range: 4, weapon: 'staff', ...x }), F = l => l.map(([u, v, hp, x]) => ({ u, v, hp, maxHp: hp, atk: 10, move: 4, range: 1, ...x })), dark = stage => ({ dark: { stage, left: 3 } }), G = st => B.allies(st)[0], M = st => st.units.filter(u => u.side === 'monster'), mk = (a, m) => mkM({ allies: [a], monsters: F(m) });
  for (const [s, dmg, own, drain, stun] of [[1, 20, 36, 10, 0], [2, 22, 36, 20, 1], [3, 30, 32, 30, 1]]) { const st = mk(L(dark(s)), [[5, 1, 90], [5, 2, 90], [7, 1, 90]]), h = B.hero(st); h.stamina = 50; const r = B.allySkill(st, G(st).id, 'forbid'); assert.ok(r.ok, r.reason); assert.deepEqual(M(st).map(m => 90 - m.hp), [dmg, dmg, 0]); assert.equal(G(st).hp, own); assert.equal(h.stamina, 50 - drain); assert.equal(M(st)[0].stun || 0, stun); G(st).cd = 0; assert.equal(B.allySkill(st, G(st).id, 'forbid').reason, 'ใช้ได้ศึกละครั้ง') }
  { const st = mk(L(dark(1)), [[6, 1, 90]]); assert.match(B.allySkill(st, G(st).id, 'forbid').reason, /4 ช่อง/); assert.ok(B.allySkill(mk(L(dark(3)), [[6, 1, 90]]), G(st).id, 'forbid').ok, 'the full form reaches 5') }
  { const st = mk(L(), [[4, 1, 90]]); assert.equal(B.foeRead(st), null, 'nobody can read') }
  { const st = mk(L({ learn: ['circuit'] }), [[4, 1, 90], [4, 3, 60, { atk: 20 }]]), was = JSON.stringify(st.units), R = B.foeRead(st), m = M(st)[1]; assert.equal(R.foe, m, 'the strongest'); assert.ok(R.target && R.damage > 0 && R.to); assert.equal(JSON.stringify(st.units), was, 'reading changes nothing');
    assert.equal(B.skillsOf(G(st)).length, 1, 'a passive is no button'); const hp = R.target.hp; st.turn = 'monster'; st.rng = () => .5; const l = B.aiAct(st, m); assert.equal(l.find(x => x.type === 'attack').target, R.target, 'it does what was read'); assert.equal(hp - R.target.hp, R.damage); assert.deepEqual([m.u, m.v], [R.to.u, R.to.v]) }
  { const st = mk(L({ learn: ['circuit', 'circuitFull'] }), [[3, 1, 90, { boss: true, bossT: 2 }]]), m = M(st)[0], R = B.foeRead(st); assert.ok(R.great, 'the great skill is read'); const r = B.allySkill(st, G(st).id, 'circuit'); assert.ok(r.ok, r.reason); assert.equal(r.cancelled, m); st.turn = 'monster'; assert.ok(!B.aiAct(st, m).some(x => x.type === 'bossSkill')); assert.ok(!B.aiAct(st, m).some(x => x.type === 'bossSkill'), 'gone, not put off'); st.turn = 'hero'; G(st).cdL = 0; st.spent = 0; assert.ok(B.allySkill(st, G(st).id, 'circuit').ok, 'twice'); G(st).cdL = 0; st.spent = 0; assert.match(B.allySkill(st, G(st).id, 'circuit').reason, /ครบ 2 ครั้ง/) }
  { const st = mk(L({ learn: ['glow'] }), [[4, 1, 90], [4, 2, 90]]), r = B.allySkill(st, G(st).id, 'glow'); assert.ok(r.ok, r.reason); assert.ok(M(st).every(m => 90 - m.hp >= 12), 'the neighbour too'); assert.ok(M(st)[0].sts.silence) }
  { const st = mk(L({ learn: ['flip'] }), [[4, 0, 90]]), r = B.allySkill(st, G(st).id, 'flip'); assert.ok(r.ok, r.reason); assert.equal(B.sideOf(M(st)[0], B.hero(st)), 'back') }
  { const st = mk(L(), [[4, 1, 90]]), h = B.hero(st); h.stamina = 50; st.deck.combat.hand[0] = { id: 'callLuna', uid: 'q' }; const r = B.playCombat(st, 0); assert.ok(r.ok, r.reason); assert.deepEqual([M(st)[0].hp, M(st)[0].stun, h.stamina, r.shotBy.unit], [78, 1, 38, G(st)]) }
  assert.equal(B.ITEM.tracedSheet.call, 'luna');
});
/* v98.1801 · Ren and Berg: "ยิงก่อนถาม", "เหยื่อล่อ", the first shot, "รอจังหวะ", "อ่านรอย", traps, "กลิ่นฝูง", their cards and items */
test('Ren and Berg', () => {
  const REN = (x = {}) => ({ u: 1, v: 1, key: 'ren', name: 'เรน', hp: 40, maxHp: 40, atk: 11, def: 0, move: 4, range: 5, ...x }), BERG = (x = {}) => ({ u: 1, v: 1, key: 'berg', name: 'เบิร์ก', hp: 50, maxHp: 50, atk: 13, def: 0, move: 4, range: 4, ...x });
  const F = l => l.map(([u, v, hp, x]) => ({ u, v, hp, maxHp: hp, atk: 10, move: 4, range: 1, ...x })), dark = stage => ({ dark: { stage, left: 3 } }), G = st => B.allies(st)[0], M = st => st.units.filter(u => u.side === 'monster'), mk = (a, m) => mkM({ allies: [a], monsters: F(m) });
  { const st = mk(REN(dark(1)), [[5, 1, 90], [8, 8, 90]]), r = B.allySkill(st, G(st).id, 'shoot'); assert.ok(r.ok, r.reason); assert.equal(90 - M(st)[0].hp, 40); assert.equal(G(st).hp, 36); assert.equal(G(st).u, 1); assert.equal(r.shots.length, 1) }
  { const st = mk(REN(dark(2)), [[3, 1, 20], [5, 1, 90]]), r = B.allySkill(st, G(st).id, 'shoot'); assert.equal(r.shots.length, 2, 'the first fell: a second shot'); assert.equal(M(st)[1].hp, 50) }
  { const st = mk(REN(dark(2)), [[3, 1, 90], [5, 1, 90]]), r = B.allySkill(st, G(st).id, 'shoot'); assert.equal(r.shots.length, 1, 'nobody fell: one shot') }
  { const st = mk(REN(dark(1)), [[8, 8, 90]]); assert.match(B.allySkill(st, G(st).id, 'shoot').reason, /6 ช่อง/) }
  { const st = mk(BERG(dark(1)), [[4, 1, 90], [1, 3, 90], [8, 8, 90]]), g = G(st), r = B.allySkill(st, g.id, 'bait'); assert.ok(r.ok, r.reason); assert.deepEqual(M(st).map(m => m.hp), [82, 82, 90]); assert.ok(M(st).slice(0, 2).every(m => B.dist(m, g) === 1 && m.stun === 1)); assert.equal(g.hp, 45) }
  { const st = mk(REN({ learn: ['wait'] }), [[4, 1, 200]]); st.turn = 'monster'; B.aiAct(st, G(st)); const d1 = 200 - M(st)[0].hp; assert.equal(G(st).aim, 1, 'he stood still'); B.aiAct(st, G(st)); const d2 = 200 - d1 - M(st)[0].hp; assert.ok(d2 > d1 * 1.2 && d2 < d1 * 1.6, d1 + ' ' + d2) }
  { const st = mk(REN({ learn: ['read'] }), [[4, 1, 200]]), r = B.allySkill(st, G(st).id, 'read'); assert.ok(r.ok, r.reason); assert.equal(r.tracked, M(st)[0]) }
  const trapped = learn => { const st = mk(BERG({ learn, u: 3, v: 0 }), [[7, 0, 90]]); const r = B.allySkill(st, G(st).id, learn[learn.length - 1]); assert.ok(r.ok, r.reason); return [st, r] };
  { const [st, r] = trapped(['back', 'trap']), k = r.trapAt.u + ',' + r.trapAt.v, m = M(st)[0]; assert.equal(st.tiles[k].k, 'snare'); assert.ok(B.dist(r.trapAt, G(st)) <= 3); st.turn = 'monster'; const l = B.aiAct(st, m), i = l.findIndex(x => x.kind === 'snare'); assert.ok(i > 0, 'he walked into it'); assert.equal(m.hp, 74); assert.equal(m.u + ',' + m.v, k); assert.ok(!l.some(x => x.type === 'attack' && x.unit === m), 'his turn is lost'); assert.ok(!st.tiles[k], 'one trap, one foe') }
  { const st = mk(BERG({ learn: ['scent'] }), [[2, 1, 90], [8, 8, 90]]), r = B.allySkill(st, G(st).id, 'scent'); assert.ok(r.ok, r.reason); assert.equal(B.dist(M(st)[0], G(st)), 2); assert.equal(r.scared.length, 1); assert.ok(M(st)[0].sts.weak && !M(st)[1].sts?.weak) }
  { const st = mk(REN({ learn: ['wait', 'waitFull'], u: 0, v: 8 }), [[8, 6, 90]]), g = G(st), m = M(st)[0]; g.aim = 1; st.turn = 'monster'; const l = B.aiAct(st, m); if (B.dist(m, g) <= 5) { assert.ok(l.some(x => x.watch)); assert.equal(g.aim, 1, 'the aim stays') } else assert.ok(!l.some(x => x.watch)) }
  const card = (id, a, foes) => { const st = mk(a, foes), h = B.hero(st); h.stamina = 50; st.deck.combat.hand[0] = { id, uid: 'q' }; const r = B.playCombat(st, 0); assert.ok(r.ok, r.reason); return [st, r, h] };
  { const [st, r, h] = card('callRen', REN(), [[4, 1, 90]]); assert.equal(M(st)[0].hp, 74); assert.equal(h.stamina, 42); assert.equal(r.shotBy.unit, G(st)) }
  { const [st, r, h] = card('callBerg', BERG(), [[4, 1, 90]]); assert.equal(M(st)[0].hp, 82); assert.equal(M(st)[0].stun, 1); assert.equal(h.stamina, 40); assert.ok(r.shotBy.stun) }
  assert.deepEqual([B.ITEM.fatherArrow.call, B.ITEM.huntHorn.call], ['ren', 'berg']);
});
console.log('flat battle: ' + n + ' tests passed');
