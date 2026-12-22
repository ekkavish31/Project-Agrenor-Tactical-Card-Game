/* v98.1551 · Does a fixed scene really offer different ways to win? Plays one scene with several PLANS (routes / orders of targets) and prints them side by side.
     node tools/simulate-tactics.cjs [scene=convoyPass] [runs=12] [level=8,12]        MAPS=<path of another set-pieces.js> to compare with an older layout
   A plan = the hero's list of goals, done in order: a cell to reach ({u,v}) or an enemy to kill ('horn1', 'cap', or '*' = the nearest). The companions follow the hero while
   walking and charge once the target is within 4 cells. The bot plays its strongest card each time, so it stays below a careful player: read the numbers AGAINST each other. */
'use strict';
const path = require('path'), J = f => path.join(__dirname, '..', 'js', f);
global.window = global;
const D = require(J('tactics-decks.js')); require(J('elements.js'));
const B = require(J('flat-battle.js')), P = require(J('progression.js')), SP = require(process.env.MAPS ? path.resolve(process.env.MAPS) : J('set-pieces.js'));
const ID = process.argv[2] || 'convoyPass', RUNS = +process.argv[3] || 12, LEVELS = (process.argv[4] || '8,12').split(',').map(Number), SC = SP.get(ID);
const PLANS = { convoyPass: {
  'ตีตัวใกล้สุด': ['*'],
  'บุกถนนกลาง → หัวหน้า': ['cap'],
  'ผาเหนือ → หัวหน้า': [{ u: -5, v: -5 }, 'ape', 'horn1', { u: 5, v: -5 }, 'cap'],
  'ร่องน้ำใต้ → หัวหน้า': [{ u: -3, v: 2 }, 'g4', 'horn2', 'cap'],
  'ตัดแตรทั้งคู่ก่อน': [{ u: -5, v: -5 }, 'ape', 'horn1', 'horn2', 'cap'] } }[ID] || { 'ตีตัวใกล้สุด': ['*'] };
/* monster numbers from js/monster-dex.js (generated from the game's own table) */
require(J('monster-dex.js')); const MON = global.MONSTER_DEX;
const ALLY = { kier: { hp: 48, atk: 13, move: 4, range: 1, el: 'fire' }, bram: { hp: 54, atk: 12, move: 4, range: 1, def: 2, el: 'earth' }, luna: { hp: 44, atk: 11, move: 3, range: 4, el: 'fusion' } };
let seed = 1; const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 };
function save(lv) {
  const weapon = lv <= 3 ? { id: 1, kind: 'sword', recipe: 'sword', quality: 1 } : lv <= 6 ? { id: 1, kind: 'sword', recipe: 'fangBlade', quality: 2 } : { id: 1, kind: 'sword', recipe: 'frostBlade', quality: 3 }, pts = 2 * (lv - 1);
  const g = { fatigue: 20, inventory: [weapon], equipped: 1, village: { character: { level: lv, xp: 0, points: 0, stats: { strength: Math.ceil(pts / 2), endurance: Math.floor(pts / 2), precision: 0, knowledge: 0 } } } }; P.sync(g); return g }
function deck(lv) { const d = JSON.parse(JSON.stringify(D.STARTER)); Object.assign(d.combat, { skill: 1, line: 2, formation: 1, quake: 2, counter: 1 }); for (let l = 2; l <= lv; l++) for (const c of P.LEVEL_CARDS[l] || []) d.combat[c.id] = (d.combat[c.id] || 0) + c.n; try { return D.validate(d) } catch (e) { return d } }
function start(lv) {
  const g = save(lv), bh = P.battleHero(g, P.ZONE_RECIPES), fs = P.foeScale(lv), n = lv <= 3 ? 1 : lv <= 6 ? 2 : 3;
  const mon = (kind, e) => { const T = MON[kind], hp = Math.round(T.hp * (e.hp || 1) * fs.hp); return { kind, name: e.name || T.name, boss: !!e.boss, hp, maxHp: hp, atk: Math.round(T.atk * fs.atk * (e.boss ? 1.15 : 1)), move: T.move, range: e.range || 1, el: T.el, iq: Math.min(3, (T.iq || 0) + (e.boss ? 1 : 0)), shove: !!T.shove, passive: !!T.passive } };
  const st = B.create({ bounds: { u0: -SC.R, v0: -SC.R, u1: SC.R, v1: SC.R }, kindAt: (u, v) => SP.cell(SC, u, v).k, levelAt: (u, v) => SP.cell(SC, u, v).level, cards: true, ct: true, rng, deckConfig: deck(lv), objective: { ...SC.obj },
    hero: { ...SC.hero, hp: g.maxHp, maxHp: g.maxHp, el: 'earth', stamina: bh.st, stMax: bh.stMax, power: bh.power, spell: bh.spell, crit: bh.crit, armor: bh.armor },
    allies: ['kier', 'bram', 'luna'].slice(0, n).map((k, i) => { const a = ALLY[k], hp = a.hp + 4 * (lv - 2); return { key: k, name: k, hp, maxHp: hp, atk: a.atk + lv - 2, armor: a.def || 0, move: a.move, range: a.range, el: a.el, order: 'charge', ...SC.allies[i] } }),
    monsters: SC.enemies.filter(e => !e.mystery).map(e => ({ u: e.u, v: e.v, ...mon(e.kind, e), ct: e.ct, sceneId: e.id, hold: e.hold || 0, stay: !!e.stay, post: e.post || null })) });
  for (const u of st.units) if (u.side === 'monster') { u.speed = Math.max(5, Math.min(10, 5 + (u.move || 3))); u.ct = u.ct ?? u.speed * 3 } else if (u.id !== 'hero') { u.speed = 8; u.ct = 40 }
  let w = 0; st.rules = SP.rules(SC, { alive: u => u.hp > 0, free: (s, u, v) => !s.units.some(x => x.hp > 0 && x.u === u && x.v === v), mk: (kind, pos, ex) => ({ id: 'wave' + ++w, side: 'monster', ai: true, ...pos, ...ex, ...mon(kind, {}), def: 1, speed: 8, ct: 16 }) });
  return st }
function fight(lv, plan) {
  const st = start(lv), h = B.hero(st), goals = [...plan]; let stuck = 0;
  const goal = () => { for (; goals.length > 1; goals.shift()) { const g = goals[0]; if (typeof g === 'string') { if (g === '*' || st.units.some(x => x.sceneId === g && x.hp > 0)) break } else if (B.dist(h, g) > 1 && stuck < 6) break; stuck = 0 } return goals[0] };
  let foes = 0;
  for (let t = 0; t < 40 && !st.outcome; t++) {
    stuck++; const g0 = goal(); for (const a of B.allies(st)) a.order = g0 === '*' || (typeof g0 === 'string' && st.units.some(x => x.sceneId === g0 && B.dist(x, h) <= 4)) ? 'charge' : 'follow';
    for (let k = 0; k < 8 && B.crystals(st) && !st.outcome; k++) {
      const g = goal(), foe = typeof g === 'string' ? st.units.find(x => x.sceneId === g && x.hp > 0) : null; st.target = foe ? foe.id : null;
      let best = -1, bv = 5; st.deck.combat.hand.forEach((c, i) => { if (!c || B.combatBlock(st, i)) return; const r = B.CARD[c.id]; let v; if (r.self) v = r.heal && h.hp < h.maxHp * .45 ? 60 : r.restore && h.stamina < 30 ? 25 : 1; else { const pv = B.preview(st, i); v = pv ? (pv.total || 0) * (pv.kill ? 1.6 : 1) : 0 } if (v > bv) { bv = v; best = i } });
      if (best >= 0) { B.playCombat(st, best); continue }
      if (st.acted) break;
      const to = foe || (g === '*' ? B.monsters(st).filter(B.alive).sort((a, b) => B.dist(h, a) - B.dist(h, b))[0] : g); if (!to) break;
      const f = B.distField(st, to), d = e => f.get(e.u + ',' + e.v) ?? 1e6;
      if (st.mp < 2) { const m = st.deck.movement.hand.map((c, i) => [c, i]).filter(([c]) => c && D.MOVE[c.id].stamina <= h.stamina).sort((a, b) => D.MOVE[b[0].id].move - D.MOVE[a[0].id].move)[0]; if (m && B.crystals(st)) B.playMove(st, m[1]) }
      let pick = null; for (const e of B.reach(st, h, st.mp).values()) if (d(e) < d(pick || h)) pick = e;
      if (!pick) break; if (!B.move(st, { u: pick.u, v: pick.v })?.ok && h.u !== pick.u) break;
    }
    if (st.outcome) break; B.endTurnCT(st);
  }
  return { win: st.outcome === 'win', t: st.turns, hp: Math.max(0, h.hp) / h.maxHp, down: B.allies(st).filter(a => a.hp <= 0).length, waves: st.units.filter(x => x.fromWave).length, left: st.units.filter(x => x.side === 'monster' && x.hp > 0).length } }
if (!B.distField) throw Error('flat-battle.js must export distField');
const rows = []; for (const lv of LEVELS) for (const [name, plan] of Object.entries(PLANS)) { seed = 7; const r = Array.from({ length: RUNS }, () => fight(lv, plan)), avg = k => r.reduce((a, x) => a + x[k], 0) / RUNS;
  rows.push({ level: lv, plan: name, win: Math.round(avg('win') * 100) + '%', turns: avg('t').toFixed(1), heroHp: Math.round(avg('hp') * 100) + '%', alliesDown: avg('down').toFixed(1), reinforcements: avg('waves').toFixed(1) }) }
console.table(rows);
