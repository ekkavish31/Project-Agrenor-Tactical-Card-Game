/* v98.1802 · node tools/test-class-flow.cjs — the order of the class cards decides how a job plays: card 1 fills the force, card 2 is let loose, card 3 twists it (js/flat-battle.js RELEASE), and the own cards of the ten recipes. */
'use strict';
const path = require('path'), J = f => require(path.join(__dirname, '..', 'js', f)); global.window = global;
const TD = J('tactics-decks.js'), B = J('flat-battle.js'), P = J('progression.js'); let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m) } };
const N = { W: 'warrior', R: 'ranger', M: 'mage', C: 'cleric', O: 'rogue', G: 'guardian' }, F = k => [...k].map(c => N[c]);
const foe = (u, v, o = {}) => ({ u, v, name: 's', kind: 'slime', hp: 200, maxHp: 200, atk: 10, move: 1, face: 'SE', ...o });
const mk = (key, o = {}) => B.create({ bounds: { u0: 0, v0: 0, u1: 12, v1: 12 }, kindAt: () => 'normal', cards: true, ct: true, rng: () => .42, deckConfig: TD.STARTER, hero: { u: 5, v: 5, name: 'h', hp: 60, maxHp: 100, stamina: 100, move: 3, atk: 10, flow: key && F(key), lines: key && [...new Set(F(key))], ...o.hero }, allies: o.allies || [], monsters: o.monsters || [foe(6, 5)] });
const play = (st, id) => { st.deck.combat.hand[0] = { id, uid: 'x' + Math.random(), used: false }; st.spent = 0; B.hero(st).stamina = 100; const r = B.playCombat(st, 0); if (!r.ok) console.log('  not played', id, r.reason); return r };
const round = st => B.endTurnCT(st).steps || [], pip = st => B.hero(st).pips, full = (key, o) => { const st = mk(key, o); B.hero(st).pips = 2; return st };
/* no flow: nothing changes */
{ const st = mk('W'); play(st, 'attack'); ok(!B.hero(st).flow && !pip(st), 'one class card: no flow yet'); const s2 = mk(null); play(s2, 'attack'); ok(!pip(s2), 'no class: no flow') }
/* card 1 */
{ let st = mk('WW'); play(st, 'attack'); ok(pip(st) === 1, 'Warrior: a melee hit'); const r = play(st, 'attack'); ok(pip(st) === 2 && r.flowFull && !r.released, 'two pips = full, the filling card lets nothing loose'); const q = play(st, 'attack'); ok(q.released.text === 'ฟันกวาด' && pip(st) === 0, 'the next attack card lets it loose');
  st = mk('RW', { monsters: [foe(8, 5)] }); play(st, 'spell'); ok(pip(st) === 1, 'Ranger: from two cells or more'); st = mk('RW'); play(st, 'attack'); ok(!pip(st), 'Ranger: not next to it');
  st = mk('MW'); play(st, 'spell'); play(st, 'spell'); ok(pip(st) === 1, 'Mage: the same spell twice counts once'); play(st, 'frost'); ok(pip(st) === 2, 'Mage: another spell');
  st = mk('CW'); play(st, 'mend'); play(st, 'guard'); ok(pip(st) === 2, 'Cleric: a heal, a guard'); const g = play(st, 'guard'); ok(!g.released && pip(st) === 2, 'a guard card does not let it loose');
  st = mk('OW', { monsters: [foe(6, 5, { face: 'NE' })] }); play(st, 'dive'); ok(pip(st) === 1, 'Rogue: a leap'); 
  st = mk('GW'); round(st); ok(pip(st) >= 1, 'Guardian: a blow taken') }
/* card 2 */
{ let st = full('WW', { monsters: [foe(6, 5), foe(7, 5)] }), r = play(st, 'attack'); ok(r.hits.filter(x => x.notes[0] === 'ปล่อยท่า').map(x => x.damage).join() === '12,12', 'sweep: both, 12');
  st = full('WR', { monsters: [foe(6, 5), foe(10, 5)] }); r = play(st, 'attack'); ok(r.hits.at(-1).damage === 16 && r.hits.at(-1).target.u === 10 && r.statuses?.some(x => x.kind === 'bind'), 'pin shot: the farthest, bound');
  st = full('WM'); r = play(st, 'attack'); ok(r.hits.at(-1).damage === 7 && r.tiles?.[0].k === 'fire' && r.statuses.some(x => x.kind === 'weak'), 'burst: 7, weak, fire');
  st = full('WC', { allies: [{ u: 5, v: 6, key: 'kier', name: 'k', hp: 10, maxHp: 50, atk: 5, move: 3, range: 1 }] }); r = play(st, 'attack'); ok(B.hero(st).hp === 70 && B.allies(st)[0].hp === 20, 'grace: +10 each');
  st = full('WO', { monsters: [foe(6, 5, { face: 'NW' })] }); r = play(st, 'attack'); const h = B.hero(st), t = B.monster(st); ok(r.vanish && h.evade === 1 && h.ambush === 1.4 && B.dist(h, t) === 1, 'vanish: behind it, evades, ×1.4'); r = play(st, 'backstab'); ok(r.hits[0].notes.some(n => /ข้างหลัง/.test(n)), 'and the next blow really comes from behind');
  st = full('WG'); r = play(st, 'attack'); ok(r.flowPushed && B.monster(st).u === 7 && B.hero(st).guard === 10, 'slam: pushed, guard 10') }
/* card 3 */
{ let st = full('WWW', { monsters: [foe(6, 5, { hp: 5 }), foe(9, 9)] }), r = play(st, 'attack'); ok(r.refund && st.spent === 0 && pip(st) === 1, 'Warrior third: a kill gives the crystal back');
  st = full('WWR', { monsters: [foe(8, 5)] }); const s = round(st); ok(s.some(x => x.type === 'release' && x.out.released) && !pip(st), 'Ranger third: goes off by itself at the one who comes near');
  st = full('WWM', { monsters: [foe(6, 5), foe(5, 9)] }); r = play(st, 'attack'); ok(r.hits.at(-1).damage === 6 && r.hits.at(-1).target.v === 9, 'Mage third: again elsewhere, half');
  st = full('WWC'); r = play(st, 'attack'); ok(B.hero(st).hp === 68 && B.hero(st).ambush === 1.2, 'Cleric third: +8, ×1.2'); st = full('WWO'); r = play(st, 'attack'); ok(pip(st) === 1 && r.hits.at(-1).damage === 8, 'Rogue third: one pip stays, 70 %'); st = full('WWG'); r = play(st, 'attack'); ok(B.hero(st).counter === 1, 'Guardian third: a counter') }
/* the ten recipes */
{ ok(P.RECIPE.length === 10 && P.RECIPE.every(k => TD.COMBAT['job' + k]?.rule && B.cardRule('job' + k) && P.ownCard(F(k)) === 'job' + k && !TD.allowed('job' + k)), 'ten cards, each dealt to its own order only, never in a deck'); ok(P.ownCard(F('WOM')) === 'mixWMS' && P.ownCard(F('WWW')) === '' , 'any other order keeps the card of its mix');
  for (const k of P.RECIPE) { ok(TD.jobWhy([...new Set(F(k))], 'job' + k) === '' && TD.jobWhy(['warrior'], 'job' + k), k + ': only that mix may play it') }
  let st = mk('WMO', { monsters: [foe(8, 5)] }), r = play(st, 'jobWMO'); ok(r.leap && r.tiles?.some(x => x.u === 5 && x.v === 5), 'WMO: fire where he stood');
  st = mk('MOW', { monsters: [foe(7, 5), foe(5, 8), foe(5, 4, { hp: 199 })] }); st.target = B.monsters(st)[0].id; r = play(st, 'jobMOW'); ok(r.swap && r.hits.some(x => x.target !== r.target && x.damage >= 10), 'MOW: swapped, the decoy bursts');
  st = mk('OWM', { monsters: [foe(6, 5), foe(5, 6), foe(4, 5)] }); r = play(st, 'jobOWM'); ok(new Set(r.hits.map(x => x.target)).size === 3, 'OWM: three foes'); st = mk('OWM'); r = play(st, 'jobOWM'); ok(r.hits.length === 3, 'OWM: three on one');
  st = mk('GWG'); round(st); const owed = B.hero(st).owed, t = B.monsters(st)[0]; ok(owed > 0, 'GWG: remembers what he took ' + owed); r = play(st, 'jobGWG'); ok(r.hits[0].notes.includes('คืนแรง +' + Math.min(24, owed)), 'GWG: gives it back');
  st = mk('RGM', { monsters: [foe(9, 5)] }); r = play(st, 'jobRGM'); ok(B.hero(st).tower === 10 && !B.move(st, { u: 5, v: 6 }).ok, 'RGM: he stays'); const s = round(st); ok(s.some(x => x.type === 'release' && x.out.tower) && B.monsters(st)[0].hp <= 190, 'RGM: shoots who comes near'); ok(!B.hero(st).tower, 'RGM: over at his next turn');
  st = mk('MGR', { monsters: [foe(8, 5)] }); r = play(st, 'jobMGR'); ok(r.tiles?.filter(x => x.k === 'stone' && x.u === 9).length === 3, 'MGR: three pillars behind it');
  st = mk('CWW'); play(st, 'mend'); r = play(st, 'jobCWW'); ok(r.hits[0].notes.some(n => /รับศีล \+\d/.test(n)), 'CWW: heals become force'); st = mk('CWW', { hero: { hp: 100 } }); r = play(st, 'jobCWW'); ok(!r.hits[0].notes.some(n => /รับศีล/.test(n)), 'CWW: nothing healed, nothing added');
  st = mk('OCO', { monsters: [foe(8, 5)], allies: [{ u: 8, v: 6, key: 'kier', name: 'k', hp: 10, maxHp: 50, atk: 5, move: 3, range: 1 }] }); r = play(st, 'jobOCO'); ok(B.allies(st)[0].hp === 20 && r.ultHeal?.length === 1, 'OCO: the friend beside it is healed');
  st = mk('ROR', { monsters: [foe(8, 5)] }); r = play(st, 'jobROR'); ok(r.retreat && B.hero(st).evade === 1, 'ROR: back, and hidden'); st = mk('ROR'); r = play(st, 'jobROR'); ok(!!B.hero(st).evade === (B.dist(B.hero(st), B.monster(st)) > 2), 'ROR: not hidden next to a foe');
  st = mk('GCC', { allies: [{ u: 5, v: 6, key: 'kier', name: 'k', hp: 10, maxHp: 50, atk: 5, move: 3, range: 1 }], monsters: [foe(5, 7)] }); r = play(st, 'jobGCC'); ok(r.covers === B.allies(st)[0], 'GCC: stands in for the hurt one'); const hp = B.allies(st)[0].hp; round(st); ok(B.allies(st)[0].hp === hp, 'GCC: the friend is not hurt') }
/* every order, a whole fight without an error, and the texts */
const all = [...'WRMCOG'].flatMap(a => [...'WRMCOG'].flatMap(b => [...'WRMCOG'].map(c => a + b + c)));
for (const k of all) { const st = mk(k, { monsters: [foe(7, 5, { hp: 400 }), foe(5, 7, { hp: 400 })], allies: [{ u: 4, v: 5, key: 'kier', name: 'k', hp: 30, maxHp: 50, atk: 5, move: 3, range: 1 }] }); let rel = 0;
  for (let i = 0; i < 8 && !st.outcome; i++) { for (const id of ['spell', 'attack', 'frost', 'guard', 'mend', 'spell', 'line', 'dive', 'attack', 'attack']) { if (st.outcome || st.turn !== 'hero') break; st.deck.combat.hand[0] = { id, uid: 'z', used: false }; st.spent = 0; B.hero(st).stamina = 100; const r = B.playCombat(st, 0); if (r.released) rel++ } if (st.outcome) break; rel += round(st).filter(x => x.type === 'release').length } const h = B.hero(st); ok(rel > 0 && [h.hp, h.pips, h.guard || 0].every(Number.isFinite), k + ': plays, lets loose ' + rel) }
ok(P.LINES.every(l => B.FLOW_TH[l]?.length === 3), 'a sentence for each class in each slot');
console.log(`class flow: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
