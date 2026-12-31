// v95.00 · Balance simulator for the world-map card battle (js/flat-battle.js) with the current progression (js/progression.js).
// A greedy player: hits with the strongest playable card, heals when low, otherwise plays a move card and walks to the nearest foe.
// Usage: [CT=1] node tools/simulate-flat.cjs [runs=300]   (CT=1: FFT speed-gauge turn order, v97)   → win rate, turns, HP left per hero level × danger
const path = require('path');
global.window = global;
const D = require(path.join(__dirname, '..', 'js', 'tactics-decks.js'));
require(path.join(__dirname, '..', 'js', 'elements.js'));
const B = require(path.join(__dirname, '..', 'js', 'flat-battle.js'));
const P = require(path.join(__dirname, '..', 'js', 'progression.js'));
const RUNS = +process.argv[2] || 300;
/* v98.1467 · §65 card forge balance: SIM_STARS=1..6 puts every combat card at that many stars · SIM_CHIP=keen|cheap|range|<status chip> adds that chip to every card (js/card-forge.js derive) */
if (process.env.SIM_STARS || process.env.SIM_CHIP) {
  require(path.join(__dirname, '..', 'js', 'card-forge.js'));
  const cards = {}; for (const id of Object.keys(D.COMBAT)) cards[id] = { s: +process.env.SIM_STARS || 1, ...(process.env.SIM_CHIP ? { mod: process.env.SIM_CHIP } : {}) };
  const save = { village: { cardUp: { dust: 0, chips: {}, cards } } }; global.WorldState = { game: () => save };
  B.applyForge();
}

/* v98.1482 · §33/§65: the numbers come from the game files themselves (no hand copy that drifts):
   monsters = const MON in js/town-battle.js (same reader as tools/build-monster-dex.cjs) · friends = ALLY_STATS in js/village-life.js (hp · atk · move · range · def).
   The friends' element is not in the game data (the battle gives it from the party record) → the same defaults as before. */
const fs = require('fs');
const readObj = (file, head, end) => { const src = fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'), a = src.indexOf(head), b = src.indexOf(end, a); if (a < 0 || b < 0) throw new Error('simulate-flat: ' + head + ' not found in ' + file); return src.slice(a + head.length - 1, b + end.length - 1) };
const MON_ALL = new Function('return ' + readObj('town-battle.js', 'const MON = {', '\n  };'))();
const ALLY_SRC = readObj('village-life.js', 'const ALLY_STATS = {', '\n  };');
const allyNum = (k, f) => { const m = ALLY_SRC.match(new RegExp('\\n\\s*' + k + ': \\{[^\\n]*?\\b' + f + ': ([0-9.]+)')); return m ? +m[1] : 0 };
const ALLY_EL = { kier: 'fire', bram: 'earth', luna: 'fusion' };
const ALLY = Object.fromEntries(['kier', 'bram', 'luna'].map(k => [k, { hp: allyNum(k, 'hp'), atk: allyNum(k, 'atk'), move: allyNum(k, 'move'), range: allyNum(k, 'range') || 1, def: allyNum(k, 'def'), el: ALLY_EL[k] }]));
const FOES = (process.env.SIM_FOES || 'bandit,wolf,slime,kobold,bat').split(',').filter(k => MON_ALL[k]);
const MON = Object.fromEntries(FOES.map(k => [k, MON_ALL[k]]));
const IQ = Object.fromEntries(Object.entries(MON_ALL).map(([k, m]) => [k, m.iq | 0]));
for (const k of Object.keys(ALLY)) if (!ALLY[k].hp || !ALLY[k].atk) throw new Error('simulate-flat: ALLY_STATS.' + k + ' not read');
if (process.env.SIM_SHOW) { console.log('monsters', MON); console.log('friends', ALLY) }

let seed = 1; const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 };
const pick = a => a[Math.floor(rng() * a.length)];

/* the hero at a level: weapon and stat points of a typical player */
function heroSave(lv) {
  const weapon = lv <= 1 ? { id: 1, kind: 'knife', recipe: 'oldKnife', quality: 1 } : lv <= 3 ? { id: 1, kind: 'sword', recipe: 'sword', quality: 1 } : lv <= 6 ? { id: 1, kind: 'sword', recipe: 'fangBlade', quality: 2 } : { id: 1, kind: 'sword', recipe: 'frostBlade', quality: 3 };
  const pts = 2 * (lv - 1), stats = { strength: Math.ceil(pts / 2), endurance: Math.floor(pts / 2), precision: 0, knowledge: 0 };
  const g = { fatigue: 20, inventory: [weapon], equipped: 1, village: { character: { level: lv, xp: 0, points: 0, stats } } };
  P.sync(g); return g;
}
function deckFor(lv) {
  const d = JSON.parse(JSON.stringify(D.STARTER));
  d.combat.skill = 1; d.combat.line = 2; d.combat.formation = 1; d.combat.quake = 2; d.combat.counter = 1;   // the intro's cards
  for (let l = 2; l <= lv; l++) for (const c of P.LEVEL_CARDS[l] || []) d.combat[c.id] = (d.combat[c.id] || 0) + c.n;
  /* v98.1332 · SIM_KIT=1 adds the weapon line's own cards (2 each) — compare a weapon with / without its line */
  if (process.env.SIM_KIT && process.env.SIM_WEAPON) for (const [id, ws] of Object.entries(D.WEAPON_ONLY)) if (ws.includes(process.env.SIM_WEAPON)) d.combat[id] = 2;
  try { return D.validate(d) } catch (e) { return d }
}
function fight(lv, dang) {
  const g = heroSave(lv), bh = P.battleHero(g, P.ZONE_RECIPES), allyN = lv <= 3 ? 1 : lv <= 6 ? 2 : 3;
  const allies = ['kier', 'bram', 'luna'].slice(0, allyN).map((k, i) => { const a = ALLY[k], alv = Math.max(1, lv - 1); return { u: 1, v: 4 + i, key: k, name: k, hp: a.hp + 4 * (alv - 1), maxHp: a.hp + 4 * (alv - 1), atk: a.atk + alv - 1, armor: a.def || 0, move: a.move, range: a.range, el: a.el, order: 'charge' } });
  const fs = P.foeScale(lv), n = Math.max(2, Math.min(5, 2 + Math.round(dang * 2) + (rng() < .25 ? 1 : 0))), mult = (1.4 + dang * .8) * fs.hp, main = pick(FOES);
  const monsters = Array.from({ length: n }, (_, i) => { const k = i && rng() > .6 ? pick(FOES) : main, T = MON[k], m = i ? (1.2 + dang * .6) * fs.hp : mult; return { u: 8 + (i % 2), v: 2 + i * 1.5 | 0, name: k, hp: Math.round(T.hp * m), maxHp: Math.round(T.hp * m), atk: Math.round(T.atk * fs.atk), move: T.move, el: T.el, fly: !!T.fly, iq: process.env.IQ === '0' ? 0 : IQ[k] || 0 } });
  const st = B.create({ bounds: { u0: 0, v0: 0, u1: 10, v1: 9 }, kindAt: () => 'normal', cards: true, ct: !!process.env.CT, rng, deckConfig: deckFor(lv),
    hero: { u: 2, v: 5, ...(process.env.SIM_WEAPON ? { weapon: process.env.SIM_WEAPON } : {}), hp: g.maxHp, maxHp: g.maxHp, el: 'earth', stamina: bh.st, stMax: bh.stMax, power: bh.power, spell: bh.spell, crit: bh.crit, armor: bh.armor }, allies, monsters });
  const h = B.hero(st);
  for (let turn = 0; turn < 40 && !st.outcome; turn++) {
    for (let guard = 0; guard < 8 && B.crystals(st) && !st.outcome; guard++) {
      const hand = st.deck.combat.hand; let best = -1, bestV = -1;
      for (let i = 0; i < hand.length; i++) { if (!hand[i] || B.combatBlock(st, i)) continue; const r = B.CARD[hand[i].id]; let v = r.self ? (r.heal && h.hp < h.maxHp * .45 ? 40 : r.aura?.heal && h.hp < h.maxHp * .45 ? 30 : r.restore && h.stamina < 30 ? 25 : r.aura?.amp && !h.ambush ? 7 : r.guard || r.aura?.guard ? 4 : 1) : (r.dmg + (r.perLevel || 0)) * (r.hits || 1) + (r.aoe ? 6 : 0) + (B.CARD_STATUS?.[hand[i].id] ? B.statusP(h, B.CARD_STATUS[hand[i].id][1]) * 8 : 0);   /* v98.1332: a status is worth ~8 damage */ if (v > bestV) { bestV = v; best = i } }
      if (best >= 0 && bestV > 5) { B.playCombat(st, best); continue }
      if (!st.acted && !B.targets(st, h, 1).length) {
        const mv = st.deck.movement.hand.map((c, i) => [c, i]).filter(([c]) => c && D.MOVE[c.id].stamina <= h.stamina).sort((a, b) => D.MOVE[b[0].id].move - D.MOVE[a[0].id].move)[0];
        if (mv && st.mp < 3) { B.playMove(st, mv[1]); }
        const r = B.reach(st, h, st.mp); let to = null, bd = 1e9;
        for (const e of r.values()) { const d = Math.min(...B.monsters(st).filter(B.alive).map(m => B.dist(e, m))); if (d >= 1 && d < bd) { bd = d; to = e } }
        if (to && (to.u !== h.u || to.v !== h.v)) { B.move(st, { u: to.u, v: to.v }); continue }
      }
      if (best >= 0) { B.playCombat(st, best); continue }
      break;
    }
    if (st.outcome) break;
    if (process.env.CT) { B.endTurnCT(st); continue }
    B.alliesTurn(st); if (st.outcome) break;
    B.endTurn(st); B.monsterTurn(st);
  }
  return { win: st.outcome === 'win', turns: st.turns, hp: Math.max(0, h.hp) / h.maxHp, down: B.allies(st).filter(a => !B.alive(a)).length };
}

/* v98.1795 · class cards: SIM_JOBS=1 [CT=1] node tools/simulate-flat.cjs [runs] → a Master Lv.10 of one line · two lines (2 + 1 cards) · three lines. SIM_CARDS=2: a Veteran Lv.10 instead (pure or two lines).
   Same hero level, same foes (SIM_HARD makes them tougher); the deck is 4 attacks, 2 guards, 2 rests + the line cards those class cards teach. The player weighs real damage (preview), splash, healing and guard. */
if (process.env.SIM_JOBS) {
  const LINES = ['warrior', 'ranger', 'mage', 'cleric', 'rogue', 'guardian'], WPN = { warrior: 'sword', ranger: 'bow', mage: 'staff', cleric: 'staff', rogue: 'knife', guardian: 'sword' }, LV = +process.env.SIM_LV || 8, HARD = +process.env.SIM_HARD || 1.9;
  const setup = lines => { const g = heroSave(LV); P.wearCards(g, lines, 10);
    const stats = g.village.character.stats, w = WPN[lines[0]]; if (w === 'staff') { stats.knowledge = stats.strength; stats.strength = 0 } g.inventory[0].kind = w; P.sync(g);
    const combat = { attack: 4, guard: 2, rest: 2 }; for (const l of new Set(lines)) { const n = lines.filter(x => x === l).length, C = P.JOBS[l].cards; for (const i of [[0, 1], [2, 0], [0, 1]].slice(0, n).flat()) if (D.styleOk(w, C[i])) combat[C[i]] = (combat[C[i]] || 0) + 1 }
    { const sum = Object.values(combat).reduce((x, y) => x + y, 0), min = Math.max(14, D.SIZE.combat.min); if (sum < min) combat.attack += min - sum }   /* the same deck size for every build */
    return { g, w, deck: D.validate({ movement: D.STARTER.movement, combat }) } };
  const worth = (st, h, i) => { const id = st.deck.combat.hand[i].id, r = B.CARD[id], foes = B.monsters(st).filter(B.alive), near = foes.filter(m => B.dist(m, h) <= 3).length;
    if (r.self) { B.wearLine(st, h, id, null); const A = r.aura || {}, us = r.aura ? st.units.filter(u => u.side === h.side && B.alive(u) && B.dist(u, h) <= A.r) : [h], heal = (r.heal || A.heal || 0) * (h.supportMult || 1), guard = ((r.guard || A.guard || 0) + (r.guard || A.guard ? h.guardPlus || 0 : 0)) * (h.supportMult || 1);
      return us.reduce((a, u) => a + Math.min(u.maxHp - u.hp, heal) * (u === h ? 1.2 : .8) + (near && !(u.guard > 0) ? guard * (u === h ? .6 : .3) : 0), 0) + (r.restore && h.stamina < 35 ? 25 : 0) + (r.ambush && !h.ambush ? 9 : 0) + (r.counter && near ? 6 : 0) }
    const pv = B.preview(st, i); if (!pv) return 0; const t = pv.target, one = pv.perHit, more = r.aoe ? foes.filter(m => m !== t && B.dist(m, r.aoe === 'self' ? h : t) <= 1).length : 0;
    return Math.min(pv.total, t.hp) + (pv.kill ? 12 : 0) + more * one * .85 + (B.CARD_STATUS[id] ? 6 * B.CARD_STATUS[id][1] : 0) + (r.guardAfter || 0) * .5 + (r.counterAfter ? 6 : 0) + (r.evadeAfter ? 8 : 0) + (r.focusAfter ? 3 : 0) + (r.slowAll ? 2 : 0) + (r.turnAway && t.hp > pv.total ? 14 * (B.crystals(st) - 1) * (h.flankPlus || 1) : 0) - r.st * .15 };
  const jobFight = B0 => { const { g, w, deck } = B0, bh = P.battleHero(g, P.ZONE_RECIPES), fs = P.foeScale(LV), hp = g.maxHp + bh.hpMod;
    const allies = ['kier', 'luna'].map((k, i) => { const a = ALLY[k]; return { u: 1, v: 4 + i, key: k, name: k, hp: a.hp + 4 * (LV - 2), maxHp: a.hp + 4 * (LV - 2), atk: a.atk + LV - 2, armor: a.def || 0, move: a.move, range: a.range, el: a.el, order: 'charge' } });
    const monsters = Array.from({ length: +process.env.SIM_N || 5 }, (_, i) => { const k = pick(FOES), T = MON[k], m = HARD * fs.hp; return { u: 8 + i % 2, v: 2 + i * 1.5 | 0, name: k, hp: Math.round(T.hp * m), maxHp: Math.round(T.hp * m), atk: Math.round(T.atk * fs.atk * (+process.env.SIM_ATK || 1)), move: T.move, el: T.el, fly: !!T.fly, iq: IQ[k] || 0 } });
    const st = B.create({ bounds: { u0: 0, v0: 0, u1: 10, v1: 9 }, kindAt: () => 'normal', cards: true, ct: !!process.env.CT, rng, deckConfig: deck, hero: { ...bh, u: 2, v: 5, weapon: w, hp, maxHp: hp, el: 'earth', stamina: bh.st }, allies, monsters }), h = B.hero(st); let dealt = 0, switched = 0;
    for (let turn = 0; turn < 40 && !st.outcome; turn++) {
      for (let n = 0; n < 8 && B.crystals(st) && !st.outcome; n++) {
        let best = -1, bv = 5; st.deck.combat.hand.forEach((c, i) => { if (B.combatBlock(st, i)) return; const v = worth(st, h, i); if (v > bv) { bv = v; best = i } });
        if (best >= 0) { const r = B.playCombat(st, best); dealt += r.hits.reduce((a, x) => a + x.damage, 0); if (r.switched) switched++; continue }
        const R = w === 'bow' || w === 'staff' ? 3 : 1; if (B.targets(st, h, R).length) break;
        const mv = st.deck.movement.hand.map((c, i) => [c, i]).filter(([c]) => D.MOVE[c.id].stamina <= h.stamina).sort((a, b) => D.MOVE[b[0].id].move - D.MOVE[a[0].id].move)[0]; if (mv && st.mp < 3) B.playMove(st, mv[1]);
        let to = null, bd = 1e9; const foes = B.monsters(st).filter(B.alive); for (const e of B.reach(st, h, st.mp).values()) { const d = Math.abs(Math.min(...B.monsters(st).filter(B.alive).map(m => B.dist(e, m))) - R) - (R === 1 ? foes.reduce((a, m) => Math.max(a, B.dist(e, m) === 1 ? { back: .5, side: .25 }[B.sideOf(m, e)] || 0 : 0), 0) : 0); if (d < bd) { bd = d; to = e } }
        if (!to || (to.u === h.u && to.v === h.v)) break; B.move(st, { u: to.u, v: to.v }) }
      if (st.outcome) break; if (process.env.CT) { B.endTurnCT(st); continue } B.alliesTurn(st); if (st.outcome) break; B.endTurn(st); B.monsterTurn(st) }
    return { win: st.outcome === 'win', turns: st.turns, hp: Math.max(0, h.hp) / h.maxHp, dealt, switched } };
  const builds = [], N = +process.env.SIM_CARDS || 3; for (const a of LINES) for (const b of LINES) if (N === 2) builds.push([a, b]); else for (const c of LINES) builds.push([a, b, c]);
  if (process.env.SIM_MAIN) builds.splice(0, builds.length, ...builds.filter(L => process.env.SIM_MAIN.split(',').includes(L[0])));
  if (process.env.SIM_ONLY) builds.splice(0, builds.length, ...process.env.SIM_ONLY.split(',').map(x => x.split('+')));   /* SIM_ONLY=rogue,rogue+warrior */
  const all = builds.map(L => { const S = setup(L), o = { n: new Set(L).size, lines: L.join('+'), win: 0, turns: 0, hp: 0, dealt: 0, sw: 0 }; for (let i = 0; i < RUNS; i++) { const r = jobFight(S); o.win += r.win; o.turns += r.turns; o.hp += r.hp; o.dealt += r.dealt / r.turns; o.sw += r.switched } for (const k of ['turns', 'hp', 'dealt', 'sw', 'win']) o[k] = +(o[k] / RUNS).toFixed(2); return o });
  const mean = (L, k) => +(L.reduce((a, x) => a + x[k], 0) / L.length).toFixed(3), row = (name, L) => ({ path: name, builds: L.length, win: mean(L, 'win'), turns: mean(L, 'turns'), hpLeft: mean(L, 'hp'), dmgPerTurn: mean(L, 'dealt'), switches: mean(L, 'sw') });
  console.table([1, 2, 3].filter(n => all.some(x => x.n === n)).map(n => row(['one line', 'two lines', 'three lines'][n - 1], all.filter(x => x.n === n))));
  console.table(LINES.filter(l => all.some(x => x.lines.split('+')[0] === l)).flatMap(l => [1, 2, 3].filter(n => all.some(x => x.n === n)).map(n => row(l + ' first, lines ' + n, all.filter(x => x.n === n && x.lines.split('+')[0] === l)))));
  if (process.env.SIM_SHOW) console.table(all); process.exit(0);
}

const rows = [];
for (const lv of [1, 2, 3, 5, 7, 10]) for (const dang of [.1, .4, .7, 1]) {
  let w = 0, t = 0, hp = 0, down = 0;
  for (let i = 0; i < RUNS; i++) { const r = fight(lv, dang); w += r.win; t += r.turns; hp += r.hp; down += r.down }
  rows.push({ level: lv, danger: dang, win: Math.round(w / RUNS * 100) + '%', turns: (t / RUNS).toFixed(1), hpLeft: Math.round(hp / RUNS * 100) + '%', alliesDown: (down / RUNS).toFixed(2) });
}
console.table(rows);
