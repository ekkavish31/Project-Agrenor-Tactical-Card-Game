/* v92.08 · Flat-grid card battle (plan: docs/TODO.md). v94: heights below.
   v92.15: melee — the hero plus companions (create({allies:[…]}), AI-controlled, act at the end of the player phase via alliesTurn) against a
   group of monsters (create({monsters:[…]}); each acts in monsterTurn). Win = every monster down; lose = the hero down (companions can fall).
   Cards (create({cards:true})): the old deck contents (TacticsDecks: 4 move cards, 6 combat cards) drive the hero — a move card adds its points to
   st.mp, a combat card hits with the old damage numbers (sword 18, spell 14 …). v92.09 flat rules: 2 action crystals a turn (any mix), a used or
   discarded card leaves the hand and the hand is refilled only when the hero's next turn starts; discarding any number of cards at once costs
   1 crystal and gives STAMINA_PER_DISCARD stamina per card (v98.1006: replaced by crystalStamina / redrawHand). Without `cards` the plain atk/def duel of v92.07 is kept.
   Pure logic (works in the browser and in node). The map only has to answer kindAt(u,v) with one of the four terrain kinds:
     normal  ปกติ      cost 1
     slow    เดินช้า    cost 2 to enter
     cover   กำบัง     cost 1, damage taken −30 %
     blocked กีดขวาง   cannot enter
   Turn: the side to act has `mp` movement points (spent per cell entered, by terrain) and one attack; attacking ends its movement.
   v94 heights (create({levelAt(u,v)}) — the world-map fields use js/terrain-height.js; without levelAt everything is level 0):
     v96: levelAt may return half levels (0, 0.5 … 4: the field stores half steps) — every rule below works on the fractional value
     • walking: climb up at most 1 level (+1 movement point per level), jump down at most 2 · the ปีนป่าย card: up 2 / down 3 and no uphill cost
     • melee (range 1) only reaches a target at most 1 level up or down · ranged cards ignore height
     • height bonus: +10 % damage per level above the target, −10 % per level below (max ±30 %) · ยึดที่สูง doubles it for the percher
     • กระโจนฟาด strikes down any number of levels (+25 %/level, max 3; same level ×0.85) · หินถล่ม needs higher ground (8 +6 per level, range 3, slows)
     • ทุบธรณี: targets below take ×1.5, targets 2+ levels above are out of reach · push/pull: a shove down 2+ levels costs 5 HP per level */
(function (root) {
  'use strict';
  const KINDS = {
    normal: { cost: 1, name: 'ปกติ' },
    slow: { cost: 2, name: 'เดินช้า' },
    cover: { cost: 1, name: 'กำบัง', reduce: .3 },
    blocked: { cost: Infinity, name: 'กีดขวาง' }
  };
  const key = (u, v) => u + ',' + v, DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  /* v98.368 · footprint (st.fp = 2 in village fights, docs/TODO.md §17): a unit's (u,v) is the top-left cell of its fp×fp block; two blocks 'touch' at anchor distance fp,
     so the gap-aware distance below keeps every range number meaning what it always did (touching = 1, one cell between = 2 …) */
  /* v98.1438 · §61 S4/B5: footprints may differ per unit (a 2×2 boss among 1×1 people) — the distance is the gap between the two blocks
     (each block = u..u+fp−1 × v..v+fp−1), so it equals the old formula when both are the same size, and "touching" is still 1 whatever the sizes */
  const gapAxis = (a0, fa, b0, fb) => Math.max(0, b0 - (a0 + fa - 1), a0 - (b0 + fb - 1));
  const dist = (a, b) => { const fa = a.fp || 1, fb = b.fp || 1; if (fa < 2 && fb < 2) return Math.abs(a.u - b.u) + Math.abs(a.v - b.v); return gapAxis(a.u, fa, b.u, fb) + gapAxis(a.v, fa, b.v, fb) };
  /* a unit bigger than the field's own footprint (a 2×2 boss on a 1×1 field) is never pushed, pulled or knocked */
  const isBig = (st, x) => (x?.fp || 1) > (st.fp || 1);
  const alive = u => !!u && u.hp > 0;

  function create(o) {
    const b = o.bounds, st = {
      bounds: { u0: b.u0, v0: b.v0, u1: b.u1, v1: b.v1 },
      kindAt: o.kindAt || (() => 'normal'), levelAt: o.levelAt || null,
      units: [
        { id: 'hero', side: 'hero', name: 'ฮีโร่', hp: 60, maxHp: 60, atk: 12, def: 3, move: 4, range: 1, ...o.hero },
        ...(o.allies || []).map((a, i) => ({ id: 'ally' + i, side: 'hero', ai: true, name: 'เพื่อน', hp: 40, maxHp: 40, atk: 10, def: 0, move: 4, range: 1, ...a })),
        ...(o.monsters || [o.monster || {}]).map((m, i) => ({ id: i ? 'monster' + (i + 1) : 'monster', side: 'monster', ai: true, name: 'มอนสเตอร์', hp: 40, maxHp: 40, atk: 9, def: 1, move: 4, range: 1, ...m }))
      ],
      turn: 'hero', turns: 1, mp: 0, acted: false, outcome: null, log: []
    };
    if (o.fp > 1) { st.fp = o.fp | 0; for (const u of st.units) u.fp = st.fp }   /* v98.368 */
    st.mp = st.units[0].move; if (o.objective) st.obj = o.objective;
    if (o.ct) { st.ct = true;   /* the hero first, then his friends, then the foes */
      const r = o.rng || Math.random; for (const u of st.units) { u.speed = u.speed || (u.id === 'hero' ? 8 : 8); u.ct = u.id === 'hero' ? 100 : u.side === 'hero' ? 55 + Math.floor(r() * 40) : Math.floor(r() * u.speed * 5) } st.active = st.units[0] }
    if (o.cards) {
      applyForge();   /* v98.955 */
      const TD = deckLib(); if (!TD) throw new Error('TacticsDecks missing');
      const h = st.units[0];
      Object.assign(h, { atk: 0, def: 0, stamina: 100, guard: 0, weapon: 'sword', ...o.hero });
      st.units.forEach((u, i) => { if (i) { if (u.def === 1 && u.side === 'monster') u.def = 0; u.guard = u.guard || 0 } });
      st.cards = true; st.rng = o.rng || Math.random; st.deck = TD.create(o.deckConfig || TD.DEFAULT, st.rng); st.mp = 0; applyWeapon(st);
      if (h.trait?.card && CARD[h.trait.card]) { const p = st.deck.combat.draw; p.splice(Math.max(0, p.length - Math.floor(st.rng() * 3)), 0, { id: h.trait.card, uid: h.trait.card + '-0', used: false }) }   /* v98.1676 · the mixed job's own card is among the first three drawn after the opening hand */
      { const U = h.ult && Object.keys(ULT).find(id => TD.JOB_LINE[id][0] === h.ult[0]), D = st.deck.combat; if (U && ![...D.draw, ...D.hand].some(c => c.id === U)) D.draw.splice(Math.max(0, D.draw.length - 2 - Math.floor(st.rng() * 3)), 0, { id: U, uid: U + '-0', used: false }) }   /* v98.1795 · the ultimate of a Master Lv.10 is dealt the same way */
      st.crystalMax = o.crystals || CRYSTALS; st.spent = 0; st.bag = o.bag ? { ...o.bag } : null; st.itemHand = []; st.itemsUsed = {}; st.itemTurn = 0; if (st.bag) itemDraw(st); st.drawn = [...st.deck.movement.hand, ...st.deck.combat.hand].map(c => c.uid);
    }
    { const h = st.units[0]; h.flow = Array.isArray(h.flow) && h.flow.length > 1 && h.flow.length < 4 && h.flow.every(l => RELEASE[l]) ? h.flow : null; h.pips = h.flow ? TUNE.start[h.flow[0]] || 0 : 0; h.slip = 1; h.from0 = { u: h.u, v: h.v } }   /* v98.1802 */
    if (st.cards) { openLearned(st); st.traitTurn = trait(st, ['start', 'turn']) }
    return st;
  }
  /* critical hits (card mode): hero 15 %, monster 8 %, ×1.5 damage */
  const CRIT = { hero: .15, ally: .12, monster: .08, mult: 1.5 };
  const CRYSTALS = 2, CRYSTAL_STAMINA = 15, HAND = { movement: 4, combat: 6 };
  /* v95.00 · the hero's growth in card battles: weapon cards add h.power (level, weapon, strength), element cards add h.spell (knowledge) */
  const SPELL_CARDS = new Set(['jobMOW', 'jobMGR', 'jobOCO', 'mixWM', 'mixRM', 'mixRC', 'mixMC', 'mixMS', 'mixMG', 'mixCG', 'mixWRC', 'mixWMC', 'mixWMG', 'mixWCG', 'mixRMC', 'mixRMS', 'mixRMG', 'mixRCG', 'mixMCS', 'mixMCG', 'mixMSG', 'mixCSG', 'chainCast', 'spellCollapse', 'windBlade', 'smite', 'emberBurst', 'spell', 'thunder', 'frost', 'flame', 'gust', 'tide', 'pull', 'quake', 'rockfall', 'chaosBolt', 'chaosRend', 'shadowDrain', 'sleepMist', 'lightningArc', 'lightLance', 'vortex', 'tideSurge', 'markBrand', 'markBurst', 'toxicSpread', 'thornBind', 'emberTrail', 'frostPath', 'stonePillar', 'runeBolt', 'stoneSpike', 'galeLance', 'holyRay', 'chillWave', 'blinkBolt', 'windStep', 'emberDash', 'staffNova', 'weakCurse', 'sealGlyph', 'sunderRune', 'inkPoison', 'whirlpool', 'rootLine', 'shadowPierce', 'iceRam', 'boltRod', 'vineLash', 'propRoot', 'gateWave', 'yardGust']);
  /* v98.1560 · THE LEVEL of a spell's picture, 1–5 (looks only, js/vfx-great-gl.js · method: .claude/skills/spell-vfx-levels): 1 = staff / tome basics and small tricks · 2 = the ordinary spell cards (not listed) · 3 = strong or wide ·
     4 = the strongest cards · 5 = a companion's or a boss's great skill. A new spell card that is not listed is level 2. */
  const SPELL_LEVEL = {
    spellCollapse: 5, sunfall: 5, stormBlade: 5, moonless: 5, dawnWard: 5, lastRampart: 5,   /* v98.1675 · the six ultimates */
    gust: 1, pull: 1, hookSwap: 1, markBrand: 1, toxicSpread: 1, vortex: 1,
    flame: 3, whirl: 3, emberBurst: 3, chillWave: 3, frostPath: 3, staffNova: 3, markBurst: 3, groundPound: 3, stoneSpike: 3, galeLance: 3, tideSurge: 3, lightningArc: 3, rockfall: 3, holyRay: 3,
    quake: 4, smite: 4, chaosBolt: 4, chaosRend: 4
  };
  const ITEM_LEVEL = { firebomb: 3, iceBomb: 3, thunderJar: 3, holyWater: 3, oilFlask: 2, hookRope: 1, flashPowder: 1, glueFlask: 1, trapSpike: 1 };
  const spellLevel = (id, item) => item ? ITEM_LEVEL[item] || 2 : SPELL_LEVEL[id] || (SPELL_CARDS.has(id) || CARD[id] ? 2 : 1);
  const cardBonus = (h, id) => Math.max(0, SPELL_CARDS.has(id) ? h.spell || 0 : h.power || 0) + (h.meleePlus && CARD[id] && CARD[id].range === 1 && !CARD[id].self ? h.meleePlus : 0);
  const jobMult = (h, id) => (SPELL_CARDS.has(id) ? (h.spellMult || 1) * (h.weapon === 'staff' ? STAFF_SPELL : 1) : 1) * (CARD[id]?.range > 1 && h.rangedMult || 1);   /* v97.18: mage · v98.1332: a staff in hand ×1.15 on spell cards */
  /* v98.1332 · weapon lines (owner 2 Dec "ตามที่เสนอ"): staff = attack spells + team buffs (spell cards ×1.15) · tome = curses / control (card status chance ×1.3) · bow = physical shots */
  const STAFF_SPELL = 1.15, TOME_STATUS = 1.3;
  const statusP = (h, p) => h && h.weapon === 'tome' ? Math.min(1, p * TOME_STATUS) : p;
  const crystals = st => Math.max(0, (st.crystalMax || CRYSTALS) - (st.spent || 0));
  function cardEvent(st, type, group, cards) { if (cards.length) (st.deck.cardEvents ||= []).push({ type, group, cards: cards.map(c => ({ ...c })), seq: st.deck.cardSeq = (st.deck.cardSeq || 0) + 1 }) }
  /* take card `index` out of the hand into the discard pile (no refill — that waits for the next turn) */
  function spend(st, group, index) { const p = st.deck[group], c = p.hand.splice(index, 1)[0]; if (!c.loan && !(group === 'combat' && CARD[c.id]?.once)) p.discard.push({ ...c, used: false }); cardEvent(st, 'discard', group, [c]); return c }
  /* start of the hero's turn: refill both hands (reshuffling the discard pile when the draw pile runs out), crystals back to full */
  function refill(st) { const drawn = fillHands(st); st.emergency = 0; st.redrawn = 0; st.attacks = 0; st.lineTurn = null; st.spent = 0; st.itemTurn = 0; st.drawn = drawn; if (st.bag) itemDraw(st); return drawn }
  function fillHands(st) {
    const TD = deckLib(), drawn = [];
    for (const group of ['movement', 'combat']) {
      const p = st.deck[group], got = [];
      while (p.hand.length < HAND[group]) {
        if (!p.draw.length) { if (!p.discard.length) break; p.draw = TD.shuffle(p.discard.map(c => ({ ...c, used: false })), st.rng || Math.random); p.discard = []; p.cycles++; cardEvent(st, 'shuffle', group, p.draw) }
        const c = p.draw.pop(); c.used = false; p.hand.push(c); got.push(c);
      }
      cardEvent(st, 'draw', group, got); drawn.push(...got.map(c => c.uid));
    }
    ensureLoan(st, drawn); return drawn;
  }
  /* v98.332 · loaned cards (the pumpkin fight: Hilda lends two element cards): always in the combat hand at the start of every turn, never enter the discard pile */
  function ensureLoan(st, drawn) {
    const L = st.loan; if (!L) return; const p = st.deck.combat;
    for (const id of L.cards) {
      if (p.hand.some(c => c.id === id)) continue;
      if (p.hand.length >= HAND.combat) { const k = p.hand.map(c => !c.loan).lastIndexOf(true); if (k >= 0) p.draw.push(p.hand.splice(k, 1)[0]) }
      const c = { id, uid: 'loan-' + id + '-' + (L.n = (L.n || 0) + 1), used: false, loan: true }; p.hand.push(c); drawn.push(c.uid);
    }
  }
  /* v98.1006 · the hero in card battles: 2 crystals do anything (walk 2 · hit 2 · mix) — an attack no longer ends walking, so `acted` stays false for him; every other unit keeps the old one-action rule */
  const heroActed = st => { if (st.cards && st.turn === 'hero') { st.attacks = (st.attacks || 0) + 1; return } st.acted = true; st.mp = 0 };   /* st.attacks = hits/items this turn: a walk can be undone only before the first one */
  function deckLib() { return root.TacticsDecks || (typeof require === 'function' ? require('./tactics-decks.js') : null) }
  /* flat versions of the old combat cards: range in cells, raw damage, stamina cost (numbers from tactics-core cardInfo, sword) */
  const MELEE_W = ['sword', 'knife', 'rapier', 'spear', 'axe', 'hammer', 'log'];
  const CARD = {
    /* v98.1675 · job line cards (js/progression.js JOBS · who may play them: TacticsDecks.JOB_LINE) · once = one time per battle */
    riposteCut: { weapon: MELEE_W, range: 1, dmg: 18, st: 20, counterAfter: 1, fx: 'sword' }, stormBlade: { weapon: MELEE_W, range: 1, dmg: 30, st: 24, aoe: 'self', push: 1, once: 1, fx: 'sword', big: 1.7 },
    arrowRain: { weapon: ['bow'], range: 4, dmg: 10, st: 16, aoe: 'splash', slowAll: 1, arc: true, fx: 'arrow' }, sunfall: { weapon: ['bow'], range: 6, dmg: 38, st: 24, pierce: 2, pierceAll: true, once: 1, fx: 'arrow', big: 1.7 },
    chainCast: { range: 4, dmg: 12, st: 14, focusAfter: 1.2, fx: 'arcane' }, spellCollapse: { range: 4, dmg: 28, st: 24, aoe: 'splash', statusAll: 1, once: 1, fx: 'arcane', big: 1.7 },
    cleanseLight: { self: true, aura: { r: 2, heal: 8, douse: 1 }, st: 12, fx: 'heal' }, dawnWard: { self: true, aura: { r: 4, heal: 24, guard: 10 }, st: 24, once: 1, fx: 'heal', big: 1.6 },
    shadowFlip: { weapon: MELEE_W, range: 3, dmg: 12, st: 14, leap: true, turnAway: 1, evadeAfter: 1, fx: 'knife' }, moonless: { weapon: MELEE_W, range: 4, dmg: 34, st: 24, leap: true, behind: 20, evadeAfter: 1, once: 1, fx: 'knife', big: 1.7 },
    coverShield: { self: true, aura: { r: 1, guard: 10 }, st: 10, fx: 'shield' }, lastRampart: { self: true, aura: { r: 3, guard: 18 }, counter: true, st: 24, once: 1, fx: 'shield', big: 1.6 },
    /* v98.1676 · signature cards of the 35 mixed jobs (js/progression.js MIX) */
    mixWR: { range: 3, dmg: 20, st: 18, leap: true, slow: 1, fx: 'sword', big: 1.35 },
    mixWM: { range: 2, dmg: 22, st: 18, push: 1, fx: 'fire', big: 1.35 },
    mixWC: { range: 1, dmg: 22, st: 18, drain: 8, fx: 'holy', big: 1.35 },
    mixWS: { range: 1, dmg: 8, hits: 2, st: 18, behind: 6, fx: 'knife', big: 1.35 },
    mixWG: { range: 1, dmg: 20, st: 18, push: 2, guardAfter: 8, fx: 'blunt', big: 1.35 },
    mixRM: { range: 5, dmg: 18, st: 18, chain: { r: 2, p: 1 }, fx: 'arcane', big: 1.35 },
    mixRC: { range: 4, dmg: 16, st: 16, seed: 1, fx: 'nature', big: 1.35 },
    mixRS: { range: 4, dmg: 22, st: 18, retreat: 1, evadeAfter: 1, fx: 'arrow', big: 1.35 },
    mixRG: { range: 4, dmg: 18, st: 16, slow: 1, guardAfter: 8, fx: 'arrow', big: 1.35 },
    mixMC: { range: 4, dmg: 18, st: 18, aoe: 'splash', drain: 6, fx: 'holy', big: 1.35 },
    mixMS: { range: 4, dmg: 18, st: 18, swap: true, turnAway: 1, fx: 'dark', big: 1.35 },
    mixMG: { range: 3, dmg: 18, st: 16, pillar: true, guardAfter: 8, fx: 'earth', big: 1.35 },
    mixCS: { range: 3, dmg: 16, st: 16, drain: 8, fx: 'nature', big: 1.35 },
    mixCG: { self: true, aura: { r: 2, guard: 10, heal: 8 }, st: 16, fx: 'shield', big: 1.35 },
    mixSG: { range: 1, dmg: 20, st: 18, counterAfter: 1, guardAfter: 8, fx: 'parry', big: 1.35 },
    mixWRM: { range: 3, dmg: 5, hits: 3, st: 16, fx: 'arcane', big: 1.35 },
    mixWRC: { self: true, aura: { r: 2, heal: 6, amp: 1.2 }, st: 14, fx: 'heal', big: 1.35 },
    mixWRS: { range: 3, dmg: 13, st: 16, leap: true, team: 5, fx: 'knife', big: 1.35 },
    mixWRG: { range: 4, dmg: 13, st: 16, team: 5, slow: 1, fx: 'arrow', big: 1.35 },
    mixWMC: { range: 2, dmg: 15, st: 16, drain: 5, focusAfter: 1.15, fx: 'holy', big: 1.35 },
    mixWMS: { range: 3, dmg: 15, st: 16, leap: true, evadeAfter: 1, fx: 'arcane', big: 1.35 },
    mixWMG: { range: 1, dmg: 13, st: 16, aoe: 'self', statusAll: 1, guardAfter: 6, fx: 'lightning', big: 1.35 },
    mixWCS: { range: 1, dmg: 17, st: 16, drain: 7, behind: 6, fx: 'knife', big: 1.35 },
    mixWCG: { self: true, aura: { r: 3, guard: 8, amp: 1.2 }, st: 16, fx: 'shield', big: 1.35 },
    mixWSG: { range: 1, dmg: 16, st: 16, push: 1, turnAway: 1, guardAfter: 6, fx: 'blunt', big: 1.35 },
    mixRMC: { range: 4, dmg: 13, st: 16, aoe: 'splash', drain: 5, arc: true, fx: 'holy', big: 1.35 },
    mixRMS: { range: 4, dmg: 15, st: 16, pull: 1, evadeAfter: 1, fx: 'arcane', big: 1.35 },
    mixRMG: { range: 5, dmg: 14, st: 16, pillar: true, guardAfter: 5, fx: 'earth', big: 1.35 },
    mixRCS: { range: 4, dmg: 11, st: 14, drain: 4, fx: 'arrow', big: 1.35 },
    mixRCG: { range: 3, dmg: 13, st: 16, guardAfter: 7, fx: 'nature', big: 1.35 },
    mixRSG: { range: 3, dmg: 14, st: 16, retreat: 1, slowAll: 1, aoe: 'splash', fx: 'blunt', big: 1.35 },
    mixMCS: { range: 4, dmg: 15, st: 16, drain: 6, fx: 'dark', big: 1.35 },
    mixMCG: { self: true, aura: { r: 2, guard: 8, heal: 4 }, focus: 1.2, st: 16, fx: 'shield', big: 1.35 },
    mixMSG: { self: true, mirror: true, guard: 10, st: 14, fx: 'shield', big: 1.35 },
    mixCSG: { self: true, ward: true, guard: 6, heal: 8, st: 16, fx: 'shield', big: 1.35 },
    /* v98.1802 · the own cards of the ten show recipes (js/progression.js RECIPE: these three class cards in this order), dealt in place of the mixed job's card. New keys, all in recipeAfter below:
       trail (fire on the cell he left) · swapBlast (hits those round the place he swapped out of) · scatter n (n blows, each on another foe, the rest on the target) · payback (+ the damage taken since his last turn, at most n) ·
       tower (shoots each foe that ends its turn within 4, he stays put) · rampart (three pillars in a row behind the target) · oath (+ half of what the team was healed this turn, at most n) · healNear (friends beside the target) · hide n (dodges the next hit if no foe is within n) · cover (takes a friend's hits, less 30 %) */
    jobWMO: { range: 3, dmg: 15, st: 16, leap: true, trail: 1, fx: 'fire', big: 1.35 },
    jobMOW: { range: 4, dmg: 13, st: 16, swap: true, swapBlast: 10, fx: 'arcane', big: 1.35 },
    jobOWM: { range: 1, dmg: 6, st: 16, scatter: 3, fx: 'knife', big: 1.35 },
    jobGWG: { range: 1, dmg: 14, st: 16, payback: 24, fx: 'blunt', big: 1.35 },
    jobRGM: { self: true, guard: 6, tower: 10, st: 16, fx: 'shield', big: 1.35 },
    jobMGR: { range: 4, dmg: 13, st: 16, rampart: 1, slow: 1, fx: 'earth', big: 1.35 },
    jobCWW: { range: 1, dmg: 15, st: 16, oath: 16, fx: 'holy', big: 1.35 },
    jobOCO: { range: 4, dmg: 8, st: 16, aoe: 'splash', statusAll: 1, healNear: 10, arc: true, fx: 'nature', big: 1.35 },
    jobROR: { range: 5, dmg: 16, st: 16, retreat: 2, hide: 2, fx: 'arrow', big: 1.35 },
    jobGCC: { self: true, guard: 10, cover: 3, st: 14, fx: 'shield', big: 1.35 },
    attack: { range: 1, dmg: 18, st: 12, fx: 'sword' }, skill: { range: 1, dmg: 30, st: 22, fx: 'sword', big: 1.45 },
    spell: { range: 4, dmg: 14, st: 12, fx: 'arcane' }, thunder: { range: 4, dmg: 14, st: 14, fx: 'lightning' }, frost: { range: 4, dmg: 13, st: 12, fx: 'ice' },
    flame: { range: 1, dmg: 22, st: 16, fx: 'fire' }, gust: { range: 3, dmg: 7, st: 10, push: 1, fx: 'wind' }, push: { range: 1, dmg: 9, st: 8, push: 1, fx: 'blunt' },
    pull: { range: 3, dmg: 6, st: 8, pull: 1, fx: 'arcane' }, line: { range: 1, dmg: 16, st: 12, fx: 'spear' }, quake: { range: 1, dmg: 10, st: 16, fx: 'earth', aoe: 'splash' },
    aimed: { range: 1, dmg: 26, st: 20, fx: 'rapier' }, whirl: { range: 1, dmg: 14, st: 14, fx: 'wind', aoe: 'self' }, twin: { range: 1, dmg: 10, st: 12, hits: 2, fx: 'knife' },
    guard: { self: true, guard: 8, st: 0, fx: 'shield' }, standWatch: { self: true, guard: 8, brace: 1, st: 4, fx: 'shield' },   /* v98.1795 · given by the quest โล่สองบาน */
    callRen: { self: true, shotAlly: 'ren', dmg: 16, reach: 6, st: 8, fx: 'arrow' },   /* v98.1801 · given by the quest หลุมศพใต้ต้นสน (numbers approved 31 Dec 2026): Ren shoots the foe you point at */
    callLuna: { self: true, shotAlly: 'luna', dmg: 12, stun: 1, reach: 6, st: 12, fx: 'ice' },   /* v98.1802 · given by the quest ตีพิมพ์หรือเผา: her ice spear at the foe you point at (damage, stun, stamina approved 31 Dec 2026) */
    callMil: { self: true, echoAlly: 'mil', echo: .8, st: 10, fx: 'wind' },   /* v98.1806 · given by the quest เงินปิดปาก (numbers approved 31 Dec 2026): your next attack card this turn is played again by Mil at 80 % */
    callOrla: { self: true, mendAlly: 'orla', mend: 12, cureOne: 1, st: 8, fx: 'heal' },   /* v98.1805 · given by the quest คนที่หายไปทุกคืน (numbers approved 31 Dec 2026): Orla heals you and takes one bad status off, wherever she stands */
    callOlwen: { self: true, shotAlly: 'olwen', dmg: 12, reach: 6, splashAlly: 1, st: 12, fx: 'fire' },   /* v98.1804 · given by the quest ขอโทษครูมิรา (damage, stamina approved 31 Dec 2026): his fire on the foe you point at and whoever stands beside it */
    callNadia: { self: true, backAlly: 'nadia', dmg: 18, st: 9, fx: 'knife' },   /* v98.1803 · given by the quest ขึ้นเกวียนเกรเวน (numbers approved 31 Dec 2026): Nadia stands behind the foe you point at and stabs */
    callBerg: { self: true, snareAlly: 'berg', dmg: 8, stun: 1, st: 10, fx: 'arrow' },   /* the same quest: Berg pins the foe nearest to you */
    callSigrid: { self: true, guard: 5, callAlly: 'sigrid', counter: 1, st: 8, fx: 'shield' },   /* v98.1799 · given by the quest คนที่เจ็ด: she comes to your side, both get the guard, you strike back once (numbers approved 31 Dec 2026) */
    callKier: { self: true, dashAlly: 'kier', dmg: 16, st: 8, fx: 'sword' },   /* v98.1798 · given by the quest ลำธารเดิม: Kier dashes to the foe you point at (numbers approved 31 Dec 2026) */
    callBram: { self: true, guard: 8, callAlly: 'bram', st: 6, fx: 'shield' },   /* v98.1797 · given by the quest คนออกคำสั่ง: Bram runs to your side, both get the guard (numbers approved 31 Dec 2026) */
    /* v92.13 flat versions of the reaction / position cards */
    evade: { self: true, evade: 1, st: 8, fx: 'wind' }, counter: { self: true, counter: 1, st: 10, fx: 'parry' }, ambush: { self: true, ambush: 1.6, st: 10, fx: 'arcane' },
    firstAid: { self: true, heal: 14, st: 0, fx: 'heal' }, backstab: { range: 1, dmg: 18, st: 12, behind: 12, fx: 'knife' }, dive: { range: 3, dmg: 16, st: 14, leap: 1, fx: 'blunt' },
    tide: { range: 2, dmg: 10, st: 10, push: 1, fx: 'water' }, formation: { range: 1, dmg: 14, st: 12, guardAfter: 6, fx: 'sword' }, wall: { self: true, guard: 14, st: 6, fx: 'shield' },
    /* v94 height cards (numbers from tactics-core) */
    rockfall: { range: 3, dmg: 8, perLevel: 6, high: 1, slow: 1, st: 10, fx: 'earth' }, perch: { self: true, guard: 6, perch: 2, st: 6, fx: 'shield' }, climb: { self: true, climb: 1, st: 6, fx: 'wind' },
    /* v98.66 · Grat (chaos) cards, unlocked by chaos items from evolved monsters (js/chaos.js) */
    chaosBolt: { range: 4, dmg: 16, st: 14, fx: 'arcane' }, chaosRend: { range: 1, dmg: 14, st: 16, fx: 'arcane', aoe: 'splash' }, chaosWard: { self: true, guard: 12, st: 8, fx: 'shield' },
    rest: { self: true, restore: 30, st: 0, fx: 'heal' }, mend: { self: true, heal: 16, st: 10, fx: 'heal' },
    /* v98.496 · new cards (every rule uses mechanics that already exist): cleave/shieldBash (front line) · volley/snipe (ranger) · smite/bless (cleric) · shadowStep (rogue) · emberBurst (mage) · warCry (anyone) */
    cleave: { range: 1, dmg: 20, st: 18, fx: 'sword', aoe: 'splash', big: 1.2 }, shieldBash: { range: 1, dmg: 10, st: 10, push: 1, guardAfter: 8, fx: 'blunt' },
    volley: { range: 4, dmg: 8, st: 14, hits: 2, fx: 'spear' }, snipe: { range: 5, dmg: 22, st: 18, fx: 'rapier' },
    smite: { range: 3, dmg: 18, st: 14, fx: 'arcane' }, bless: { self: true, guard: 10, heal: 8, st: 8, fx: 'heal' },
    shadowStep: { range: 3, dmg: 14, st: 14, behind: 10, leap: 1, fx: 'knife' }, emberBurst: { range: 3, dmg: 13, st: 14, aoe: 'splash', fx: 'fire' },
    warCry: { self: true, guard: 6, restore: 30, st: 0, fx: 'shield' },
    /* v98.1019 · SIGNATURE cards of the two siblings (story unlocks, js/starter-kit.js unlockSignature) — every rule uses mechanics that already exist
       brother: rush in (leap) — Light = one target, hits hard · Heavy = splash round the target, a little harder · sister: special magic from afar — Light = one target + a status · Heavy = splash + a status on everyone hit */
    sigLightM: { range: 3, dmg: 24, st: 14, leap: 1, behind: 6, fx: 'sigLightM' }, sigHeavyM: { range: 3, dmg: 26, st: 20, leap: 1, aoe: 'splash', big: 1.4, fx: 'sigHeavyM' },
    sigLightF: { range: 4, dmg: 20, st: 14, fx: 'sigLightF' }, sigHeavyF: { range: 4, dmg: 22, st: 20, aoe: 'splash', statusAll: 1, big: 1.3, fx: 'sigHeavyF' },
    /* v98.1033 · round A of docs/PROPOSAL-CARDS-MONSTERS-ITEMS-TH.md (E0 = tiny new rule keys, no new board mechanics):
       evadeAfter (dodge the next hit) · turnAway (target turns its back → next side hit counts as behind) · pierce (also hits the foe in the line behind) · drain (heal the user) · chain (bounces to the nearest foe) */
    ghostStep: { range: 2, dmg: 10, st: 12, leap: 1, evadeAfter: 1, fx: 'knife' }, sweepFoot: { range: 1, dmg: 10, st: 10, turnAway: 1, slow: 1, fx: 'blunt' },
    windBlade: { range: 3, dmg: 8, st: 14, hits: 2, push: 1, fx: 'wind' }, lightLance: { range: 4, dmg: 14, st: 14, pierce: 2, fx: 'spear' },
    shadowDrain: { range: 3, dmg: 10, st: 12, drain: 6, fx: 'arcane' }, sleepMist: { range: 3, dmg: 4, st: 14, aoe: 'splash', statusAll: 1, fx: 'ice' },
    lightningArc: { range: 4, dmg: 14, st: 14, chain: { p: .6, r: 2 }, fx: 'lightning' },
    /* v98.1306 · round B of docs/PROPOSAL-CARDS-MONSTERS-ITEMS-TH.md (E1 = collision; the bump itself exists since v98.1166):
       push: n (pushed n cells, stops at the first obstacle) · bumpDmg (collision damage instead of BUMP_DMG) · bumpStatus (status on a collision) · bounce (the unit it is slammed into is hurt too)
       vortex: r (every other foe within r+1 cells of the target is pulled one cell toward it) · douse (puts out burning on the target and on our side in the line) */
    knockback: { range: 1, dmg: 12, st: 14, push: 2, bumpDmg: 18, fx: 'blunt' }, wallSlam: { range: 1, dmg: 8, st: 12, push: 1, bumpDmg: 22, bumpStatus: 'shock', fx: 'blunt' },
    bounceBall: { range: 1, dmg: 12, st: 14, push: 2, bounce: 8, fx: 'blunt' }, vortex: { range: 4, dmg: 6, st: 10, vortex: 1, fx: 'wind' },
    tideSurge: { range: 3, dmg: 9, st: 14, push: 2, douse: 1, fx: 'water' },
    /* v98.1321 · rounds C–E of the same proposal (balance: damage per stamina within the range of the existing cards of the same tier · see docs/CHANGELOG-TH.md):
       through (dash to the cell behind the target) · retreat n (step back n cells after the hit) · upLevel (bonus per level the target stands higher) · followUp (bonus if the target was moved this turn)
       team (each ally next to the target adds a hit) · swap · throwBack n (throw the adjacent foe behind you) · mark / burst (brand stacks ≤3 · burst per brand) · seed (drains 4/turn for 2 turns back to the user)
       self: ward (dodge for you + allies next to you) · mirror (the next RANGED hit is sent back ×1.5) · focus (the next spell card ×1.4) · baton (nearest ally: guard 8 + next hit ×1.3) */
    slipCut: { range: 3, dmg: 13, st: 14, through: 1, behind: 8, fx: 'knife' }, hitRun: { range: 1, dmg: 14, st: 12, retreat: 2, fx: 'sword' },
    pierceDash: { range: 4, dmg: 9, st: 18, leap: 1, pierce: 2, pierceAll: 1, fx: 'blunt' },   /* v98.1348 · boss reward (จ่าฝูงหมาป่า): dash into the first foe and run through up to 2 more in the same line · 9 each */
    rushLine: { range: 4, dmg: 14, st: 14, leap: 1, push: 1, fx: 'blunt' }, vault: { range: 3, dmg: 12, st: 14, leap: 1, upLevel: 6, fx: 'blunt' },
    hookSwap: { range: 3, dmg: 6, st: 10, swap: 1, fx: 'arcane' }, throwOver: { range: 1, dmg: 12, st: 14, throwBack: 3, fx: 'blunt' },
    teamStrike: { range: 1, dmg: 14, st: 16, team: 8, fx: 'sword' }, followUp: { range: 1, dmg: 12, st: 12, followUp: 10, fx: 'knife' },
    markBrand: { range: 4, dmg: 6, st: 10, mark: 1, fx: 'arcane' }, markBurst: { range: 4, dmg: 8, st: 14, burst: 12, fx: 'arcane' },
    toxicSpread: { range: 3, dmg: 4, st: 12, fx: 'arcane' }, thornBind: { range: 4, dmg: 8, st: 14, seed: 1, fx: 'arcane' },
    wardVeil: { self: true, ward: 1, st: 12, fx: 'shield' }, mirrorCoat: { self: true, mirror: 1, st: 10, fx: 'shield' },
    calmMind: { self: true, guard: 6, focus: 1.4, st: 6, fx: 'arcane' }, passBaton: { self: true, baton: 1, st: 8, fx: 'heal' },
    /* v98.1322 · E5: tile (fire / ice on the target's cell + tileR around it, 2 rounds) · pillar (a stone pillar on the free cell behind the target, 2 rounds — push it into the pillar next) */
    emberTrail: { range: 3, dmg: 12, st: 16, tile: 'fire', tileR: 0, fx: 'fire' }, frostPath: { range: 3, dmg: 10, st: 16, tile: 'ice', tileR: 1, fx: 'ice' },
    stonePillar: { range: 3, dmg: 8, st: 14, pillar: 1, fx: 'earth' },
    /* v98.1329 · new set (owner: "attack · move · attack+move · spell · spell+move · weapon cards …"): weapon = only usable while holding one of those weapons (element = the weapon's) · momentum (from a move card) adds to the next attack */
    crossSlash: { range: 1, dmg: 11, st: 16, hits: 2, weapon: ['sword'], fx: 'sword' }, vitalStab: { range: 1, dmg: 14, st: 12, behind: 14, weapon: ['knife', 'rapier'], fx: 'rapier' },
    spearReach: { range: 2, dmg: 16, st: 16, pierce: 1, weapon: ['spear'], fx: 'spear' }, axeSweep: { range: 1, dmg: 15, st: 18, aoe: 'self', big: 1.1, weapon: ['axe'], fx: 'blunt' },
    groundPound: { range: 1, dmg: 16, st: 18, aoe: 'splash', slow: 1, weapon: ['hammer'], fx: 'earth' }, pinShot: { range: 5, dmg: 12, st: 14, weapon: ['bow'], fx: 'arrow' },
    staffSpin: { range: 1, dmg: 10, st: 10, push: 1, guardAfter: 6, weapon: ['staff'], fx: 'blunt' }, runeBolt: { range: 4, dmg: 12, st: 14, mark: 1, weapon: ['tome'], fx: 'arcane' },
    lunge: { range: 2, dmg: 15, st: 14, leap: 1, pierce: 1, fx: 'spear' }, tumbleCut: { range: 1, dmg: 12, st: 14, retreat: 1, evadeAfter: 1, fx: 'knife' },
    stoneSpike: { range: 3, dmg: 14, st: 14, slow: 1, fx: 'earth' }, galeLance: { range: 4, dmg: 12, st: 14, pierce: 2, fx: 'wind' },
    holyRay: { range: 4, dmg: 13, st: 14, drain: 6, fx: 'arcane' }, chillWave: { range: 3, dmg: 9, st: 16, aoe: 'splash', statusAll: 1, fx: 'ice' },
    blinkBolt: { range: 4, dmg: 12, st: 14, retreat: 2, fx: 'arcane' }, windStep: { range: 3, dmg: 10, st: 14, through: 1, behind: 6, fx: 'wind' },
    emberDash: { range: 3, dmg: 12, st: 16, leap: 1, fx: 'fire' },
    /* v98.1332 · weapon lines: bow = physical shots · staff = attack spells + team buffs (aura: { r, guard, heal, amp } on the hero and every ally within r) · tome = curses / control (seal · sunder are new statuses)
       arc = a lobbed shot: no cover −30 % and no low-ground penalty */
    pierceShot: { range: 5, dmg: 13, st: 14, pierce: 2, weapon: ['bow'], fx: 'arrow' }, arcShot: { range: 6, dmg: 14, st: 14, arc: 1, weapon: ['bow'], fx: 'arrow' },
    fireArrow: { range: 5, dmg: 12, st: 14, weapon: ['bow'], fx: 'fire' }, backShot: { range: 4, dmg: 12, st: 12, retreat: 2, weapon: ['bow'], fx: 'arrow' },
    rapidShot: { range: 4, dmg: 8, st: 16, hits: 3, weapon: ['bow'], fx: 'arrow' },
    staffNova: { range: 4, dmg: 13, st: 16, aoe: 'splash', weapon: ['staff'], fx: 'arcane' }, empowerAura: { self: true, aura: { r: 2, amp: 1.3 }, st: 10, weapon: ['staff'], fx: 'arcane' },
    shieldAura: { self: true, aura: { r: 2, guard: 8 }, st: 12, weapon: ['staff'], fx: 'shield' }, vigorAura: { self: true, restore: 20, aura: { r: 2, heal: 8 }, st: 0, weapon: ['staff'], fx: 'heal' },
    staffCrack: { range: 1, dmg: 14, st: 12, weapon: ['staff'], fx: 'blunt' },
    weakCurse: { range: 4, dmg: 7, st: 14, aoe: 'splash', statusAll: 1, weapon: ['tome'], fx: 'arcane' }, sealGlyph: { range: 4, dmg: 11, st: 12, weapon: ['tome'], fx: 'arcane' },
    sunderRune: { range: 4, dmg: 11, st: 12, weapon: ['tome'], fx: 'earth' }, inkPoison: { range: 4, dmg: 10, st: 12, weapon: ['tome'], fx: 'arcane' },
    tomeSlam: { range: 1, dmg: 14, st: 12, weapon: ['tome'], fx: 'blunt' },
    /* v98.1645 · Lv.11–14 cards · one more own card for each melee weapon · a lightning and a nature spell (only mechanics that already exist) */
    whirlpool: { range: 3, dmg: 12, st: 14, drain: 6, fx: 'water' },
    rootLine: { range: 3, dmg: 10, st: 16, aoe: 'splash', slow: 1, fx: 'nature' },
    shadowPierce: { range: 4, dmg: 12, st: 14, pierce: 1, fx: 'dark' },
    iceRam: { range: 1, dmg: 12, st: 12, push: 1, guardAfter: 6, fx: 'ice' },
    boltRod: { range: 3, dmg: 12, st: 14, fx: 'lightning' },
    vineLash: { range: 3, dmg: 11, st: 12, pull: 1, fx: 'nature' },
    /* v98.1648 · cards found in the dungeons of the side quests (js/boss-gear.js) · push with aoe 'self' pushes everyone it hits */
    propRoot: { range: 3, dmg: 8, st: 16, seed: 1, pillar: 1, fx: 'nature' }, sackSwing: { range: 2, dmg: 12, st: 12, slow: 1, fx: 'blunt' },
    gateWave: { range: 3, dmg: 11, st: 16, push: 3, fx: 'water' }, yardGust: { range: 1, dmg: 10, st: 14, aoe: 'self', push: 1, fx: 'ice' },
    guardCut: { range: 1, dmg: 15, st: 14, guardAfter: 8, weapon: ['sword'], fx: 'sword' },
    plateCrack: { range: 1, dmg: 14, st: 16, weapon: ['hammer'], fx: 'blunt' },
    quickSlit: { range: 1, dmg: 9, st: 14, hits: 2, retreat: 1, weapon: ['knife'], fx: 'knife' },
    fencerTouch: { range: 1, dmg: 14, st: 14, evadeAfter: 1, weapon: ['rapier'], fx: 'rapier' },
    logSplit: { range: 1, dmg: 24, st: 20, big: 1.3, weapon: ['axe'], fx: 'blunt' },
    spearLine: { range: 2, dmg: 12, st: 14, push: 1, guardAfter: 4, weapon: ['spear'], fx: 'spear' }
  };
  const hero = st => st.units[0];
  const monsters = st => st.units.filter(u => u.side === 'monster'), allies = st => st.units.filter((u, i) => i && u.side === 'hero');
  const monster = st => monsters(st).find(alive) || monsters(st)[0];
  const actor = st => st.turn === 'hero' ? hero(st) : (st.cur && alive(st.cur) ? st.cur : monster(st));
  const opponents = (st, u) => st.units.filter(x => x.side !== u.side && alive(x) && !((x.veil || x.aside) && u.side === 'monster') && !(x.prop && u.id !== 'hero' && st.turn !== 'ally') && !(u.sts?.taunt && !u.boss && x !== st.units[0] && alive(st.units[0])));   /* v98.1587 · a standing roof timber (prop): only the player's own hands strike it */
  /* nearest living opponent (falls back to any opponent so old callers still get a unit) */
  const foe = (st, u) => opponents(st, u).sort((a, b) => dist(u, a) - dist(u, b))[0] || st.units.find(x => x.side !== u.side);
  /* v97.22 · win conditions beyond a rout (st.obj): survive N turns · escape (the hero reaches an exit cell) · defend a cell for N turns
     (a foe standing on it = lost) · leader (only the marked leader has to fall). A rout always wins too. */
  const OBJ_TEXT = { rout: 'ล้มศัตรูทั้งหมด', survive: 'อยู่รอดให้ครบ {n} เทิร์น', escape: 'พาตัวเอกไปถึงทางออก (ช่องเขียว)', defend: 'ป้องกันจุดสีทอง {n} เทิร์น', leader: 'ล้มหัวหน้า', boss: 'ล้ม{boss}' };
  const objText = st => st.obj?.text || (OBJ_TEXT[st.obj?.type || 'rout'] || OBJ_TEXT.rout).replace('{n}', st.obj?.turns || '').replace('{boss}', st.units?.find(u => u.boss && u.side === 'monster')?.name || 'หัวหน้า');
  function checkOutcome(st) {
    if (st.outcome) return st.outcome; const o = st.obj; if (o?.hold) { const inGap = monsters(st).filter(m => alive(m) && o.cells.some(c => m.u === c.u && m.v === c.v)), h = hero(st); if (!inGap.length) st.heldAt = null; else if (o.brace && alive(h) && h.guard > 0 && inGap.some(m => dist(m, h) <= 1)) st.heldAt = st.turns }   /* o.brace: the lead standing guarded beside him holds the line, the count starts again */
    if (!alive(hero(st))) { if (!liftBy(st)) st.outcome = 'lose' }   /* v98.1805 · while Orla can still lift him the fight is not lost: care() does it at the end of this blow */
    /* v98.1813 · obj.hold: N = a guarded gap is lost only when foes have stood in it for N whole rounds (the war job at the wall); without it, one step is enough */
    else if (o?.type === 'defend' && o.cells?.some(c => monsters(st).some(m => alive(m) && m.u === c.u && m.v === c.v)) && (!o.hold || st.turns - (st.heldAt ??= st.turns) >= o.hold)) st.outcome = 'lose';
    else if (o?.type === 'boss') { if (!monsters(st).some(m => m.boss && alive(m))) st.outcome = 'win' }   /* v98.492 · set-piece boss scenes: the boss falling ends it (its roots and wave units do not have to be cleared) */
    else if (!monsters(st).some(m => alive(m) && !m.mystery && !m.prop) && !(st.rules?.pending?.(st))) st.outcome = 'win';   /* v98.573 · the odd goat (Mip) never has to be cleared */   /* v98.492 · a set-piece with waves still to come is not won yet */
    else if (o?.type === 'leader' && !monsters(st).some(m => m.leader && alive(m))) st.outcome = 'win';
    else if ((o?.type === 'survive' || o?.type === 'defend') && st.turns > o.turns) st.outcome = 'win';
    else if (o?.type === 'escape' && o.cells?.some(c => c.u === hero(st).u && c.v === hero(st).v)) st.outcome = 'win';
    else if (st.flee?.cells?.some(c => c.u === hero(st).u && c.v === hero(st).v)) st.outcome = 'flee';   /* v98.357 · the ONLY way to leave a fight early: reach the marked flee area */
    return st.outcome }
  /* v98.1805 · what Orla does without being asked (js/flat-battle.js LEARN.orla): she lifts the first of the team who falls, the lead before anyone, and gives her last vial to the first who drops under 30 %. Once a fight each, only while she stands.
     Called when a blow is over (runCT, and `cared` round everything the player does). → steps of type 'heal' for the page (lift / vial tell which) */
  const liftBy = st => st.ct && st.cards && !st.lifted && allies(st).find(a => alive(a) && learned(a).some(x => x.lift)) || null;
  const healPlus = a => a.key === 'orla' && a.learn?.includes('cloak') ? 2 : 0;   /* ผ้าคลุมเฝ้าไข้: every healing of hers +2 */
  function care(st) {
    const out = []; if (!st.ct || !st.cards || st.outcome) return out; const team = [hero(st), ...allies(st)], a = liftBy(st), f = a && team.find(u => u.hp <= 0 && !u.wasDown);
    if (f) { const L = learned(a).find(x => x.lift); st.lifted = 1;
      if (st.units.some(o => o !== f && alive(o) && overlap(st, o, f.u, f.v))) { let b = null; for (let u = st.bounds.u0; u <= st.bounds.u1; u++) for (let v = st.bounds.v0; v <= st.bounds.v1; v++) { const d = dist({ u, v }, f); if ((!b || d < b.d) && free(st, u, v, f)) b = { u, v, d } } if (b) { f.u = b.u; f.v = b.v } }
      f.hp = Math.ceil(f.maxHp * L.lift); if (L.act && !(f === hero(st) && st.turn === 'hero')) f.ct = Math.max(100, ...st.units.filter(alive).map(u => (u.ct || 0) + 1));
      st.log.push(a.name + ' พยุง ' + f.name + ' ให้ลุกขึ้น +' + f.hp); out.push({ unit: a, type: 'heal', target: f, heal: f.hp, lift: L.act ? 2 : 1, name: L.name }) }
    const n = !st.vialed && allies(st).find(x => alive(x) && learned(x).some(y => y.vial)), V = n && learned(n).find(y => y.vial), w = V && team.find(u => alive(u) && u.hp < u.maxHp * V.under);
    if (w) { st.vialed = 1; const b = w.hp; w.hp = Math.min(w.maxHp, w.hp + V.vial + healPlus(n)); st.log.push(n.name + ' ให้' + V.name + ' ' + w.name + ' +' + (w.hp - b)); out.push({ unit: n, type: 'heal', target: w, heal: w.hp - b, vial: 1, name: V.name }) }
    checkOutcome(st); return out;
  }
  const cared = fn => (st, ...x) => { const out = fn(st, ...x), l = out?.ok ? care(st) : []; if (l.length) out.cared = l; return out };
  const insideCell = (st, u, v) => u >= st.bounds.u0 && u <= st.bounds.u1 && v >= st.bounds.v0 && v <= st.bounds.v1;
  /* an anchor is valid when the whole fp×fp block lies inside the arena */
  const inside = (st, u, v, f = st.fp || 1) => { return insideCell(st, u, v) && insideCell(st, u + f - 1, v + f - 1) };
  /* v98.1322 · E5 field tiles (st.tiles 'u,v' → { k: 'fire' | 'ice' | 'stone', t: rounds left }): stone = a pillar (blocked) · ice = slippery (slow ground) · fire = burns whoever starts a turn on it.
     They count down at the start of every round (beginHeroTurn) and are gone at 0. */
  const tileAt = (st, u, v) => st.tiles?.[u + ',' + v] || null;
  function kind(st, u, v) { if (!insideCell(st, u, v)) return 'blocked'; const T = st.tiles && st.tiles[u + ',' + v]; if (T) { if (T.k === 'stone' || T.wall) return 'blocked'; if (T.k === 'ice') return 'slow'; if (T.k === 'rubble') return 'cover' } if (st.rules?.taken?.(st, u, v)) return 'blocked'; /* v98.1779 · the person who is led out of a fixed scene */ const k = st.kindAt(u, v); if (k !== 'blocked' && st.rules?.wet?.(st, u, v)) return 'slow' /* v98.1631 · the tide of a fixed scene */; return KINDS[k] ? k : 'normal' }
  function setTile(st, u, v, k, t) { if (!insideCell(st, u, v) || st.kindAt(u, v) === 'blocked') return false; (st.tiles ||= {})[u + ',' + v] = { k, t }; return true }
  /* a block costs as much as its worst cell (any blocked cell blocks it) */
  const cost = (st, u, v, f = st.fp || 1) => { if (f < 2) return KINDS[kind(st, u, v)].cost; let c = 0; for (let i = 0; i < f; i++) for (let j = 0; j < f; j++) c = Math.max(c, KINDS[kind(st, u + i, v + j)].cost); return c };
  const overlap = (st, x, u, v, f = st.fp || 1) => { const fx = x.fp || st.fp || 1; return x.u < u + f && u < x.u + fx && x.v < v + f && v < x.v + fx };   /* v98.1438 · two blocks of any sizes */
  function free(st, u, v, self, f = self?.fp || st.fp || 1) { return inside(st, u, v, f) && cost(st, u, v, f) < Infinity && !st.units.some(x => x !== self && alive(x) && overlap(st, x, u, v, f)) }
  /* ---------- heights (v94) ---------- */
  const lv = (st, u, v) => (st.levelAt ? st.levelAt(u, v) || 0 : 0);
  /* may `unit` step from (fu,fv) onto (tu,tv)? (unit null = any walker without the climb card) */
  function climbOk(st, unit, fu, fv, tu, tv) { if (unit?.fly) return true; const d = lv(st, tu, tv) - lv(st, fu, fv), c = unit?.climb ? 1 : 0; return d > 0 ? d <= 1 + c : -d <= 2 + c }
  const upCost = (st, unit, fu, fv, tu, tv) => unit?.climb || unit?.fly ? 0 : Math.max(0, lv(st, tu, tv) - lv(st, fu, fv));
  const gap = (st, a, b) => lv(st, a.u, a.v) - lv(st, b.u, b.v);      // > 0: a stands higher
  function heightMult(st, a, t) { const d = Math.max(-3, Math.min(3, gap(st, a, t))); if (!d) return 1; const k = (d > 0 && a.perch) || (d < 0 && t.perch) ? .2 : .1; return Math.max(.4, 1 + k * d) }
  /* ---------- Kaelam elements (v94.02, js/elements.js): the attack's element vs the target's element ---------- */
  const EW = () => root.ElementWheel || (typeof require === 'function' ? require('./elements.js') : null);
  const WEAPON_EL = { bow: 'wind', axe: 'earth', tome: 'light', sword: 'fire', hammer: 'earth', staff: 'fusion', unarmed: 'earth', log: 'earth', knife: 'wind', spear: 'wind', rapier: 'water' };
  const CARD_EL = { jobWMO: 'fire', jobMOW: 'dark', jobOWM: 'dark', jobGWG: 'earth', jobMGR: 'earth', jobCWW: 'light', jobOCO: 'nature', jobROR: 'wind', mixWM: 'fire', mixWC: 'light', mixWS: 'dark', mixWG: 'earth', mixRM: 'fusion', mixRC: 'nature', mixRS: 'dark', mixMC: 'light', mixMS: 'dark', mixMG: 'earth', mixCS: 'nature', mixCG: 'light', mixWRM: 'fusion', mixWRC: 'light', mixWRS: 'dark', mixWMC: 'light', mixWMS: 'dark', mixWMG: 'wind', mixWCS: 'dark', mixWCG: 'light', mixWSG: 'dark', mixRMC: 'light', mixRMS: 'dark', mixRMG: 'earth', mixRCS: 'nature', mixRCG: 'nature', mixMCS: 'dark', mixMCG: 'light', mixMSG: 'dark', mixCSG: 'dark', thunder: 'lightning', frost: 'ice', flame: 'fire', gust: 'wind', quake: 'earth', aimed: 'light', spell: 'fusion', tide: 'water', push: 'earth', pull: 'wind', rockfall: 'earth', whirl: 'wind', chaosBolt: 'chaos', chaosRend: 'chaos', chaosWard: 'chaos', ghostStep: 'dark', sweepFoot: 'earth', windBlade: 'wind', lightLance: 'light', shadowDrain: 'dark', sleepMist: 'water', lightningArc: 'lightning', knockback: 'earth', wallSlam: 'earth', bounceBall: 'earth', vortex: 'wind', tideSurge: 'water', slipCut: 'wind', hitRun: 'wind', rushLine: 'earth', pierceDash: 'earth', vault: 'wind', hookSwap: 'wind', throwOver: 'earth', teamStrike: 'earth', followUp: 'wind', markBrand: 'light', markBurst: 'light', toxicSpread: 'nature', thornBind: 'nature', emberTrail: 'fire', frostPath: 'ice', stonePillar: 'earth', lunge: 'wind', tumbleCut: 'wind', stoneSpike: 'earth', galeLance: 'wind', holyRay: 'light', chillWave: 'ice', blinkBolt: 'fusion', windStep: 'wind', emberDash: 'fire', fireArrow: 'fire', staffNova: 'fusion', weakCurse: 'dark', sealGlyph: 'light', sunderRune: 'earth', inkPoison: 'nature', staffCrack: 'lightning', whirlpool: 'water', rootLine: 'nature', shadowPierce: 'dark', iceRam: 'ice', boltRod: 'lightning', vineLash: 'nature', propRoot: 'nature', sackSwing: 'earth', gateWave: 'water', yardGust: 'ice' };
  const FX_EL = { fire: 'fire', ice: 'ice', lightning: 'lightning', wind: 'wind', earth: 'earth', holy: 'light', heal: 'light', water: 'water', arcane: 'fusion', dark: 'dark', nature: 'nature', chaos: 'chaos' };
  /* v98.1556 · a spell is drawn in its own element: the cards written with the common 'arcane' picture take the one of their element (looks only — damage and element are unchanged) */
  const EL_FX = { light: 'holy', dark: 'dark', nature: 'nature', chaos: 'chaos' };
  for (const id of Object.keys(CARD)) { const c = CARD[id], v = c.fx === 'arcane' && !c.self && (id === 'smite' ? 'holy' : EL_FX[CARD_EL[id]]); if (v) c.fx = v }
  const WEAPON_TH = { sword: 'ดาบ', knife: 'มีด', rapier: 'เรเพียร์', spear: 'หอก', axe: 'ขวาน', hammer: 'ค้อน', staff: 'ไม้เท้า', bow: 'ธนู', tome: 'ตำรา', log: 'ท่อนไม้', unarmed: 'มือเปล่า' };
  const cardEl = (id, h) => CARD_EL[id] || WEAPON_EL[h.weapon] || 'earth';
  function elOf(u) { return u.el || null }
  function elMult(st, el, tgt, notes) { const W = EW(); st.blowEl = el; if (!W || !el) return 1; const m = W.mult(el, elOf(tgt)); if (m !== 1) notes.push(W.note(el, elOf(tgt))); if (W.isSecret(el)) W.reveal(el); return m }
  const heightNote = m => m > 1 ? 'ที่สูง +' + Math.round((m - 1) * 100) + '%' : m < 1 ? 'ต่ำกว่า −' + Math.round((1 - m) * 100) + '%' : '';
  /* a melee blow (range 1) needs the two cells within one level of each other */
  const meleeOk = (st, a, t) => Math.abs(gap(st, a, t)) <= (a.fly || t.fly ? 3 : 1);   // flyers reach any height
  /* a cell at the top of a 2+ drop: standing there invites a shove off the cliff */
  const ledge = (st, u, v) => DIRS.some(([du, dv]) => inside(st, u + du, v + dv) && lv(st, u, v) - lv(st, u + du, v + dv) >= 2);

  /* v98.1796 · "ปิดประตู" (DARK.bram): the companion who has shut the door · shutOut = that one when `unit` is a friend left outside and the door is shut for good (full stage) */
  const doorOf = st => st.units.find(u => u.side === 'hero' && u.door && alive(u));
  const shutOut = (st, unit) => { const D = unit.side === 'hero' && doorOf(st); return D && D !== unit && D.door.lock && dist(unit, D) > 1 ? D : null };
  /* v98.1801 · Berg's trap (tile 'snare', T.pass = the full form): a friend does not walk over it unless it is the full form; a foe does not see it */
  const snareShut = (st, unit, u, v) => { const T = unit.side === 'hero' && st.tiles?.[u + ',' + v]; return !!T && T.k === 'snare' && !T.pass };
  /* a foe walks along `path`: the first trap on it holds him there → the cut path and what the trap did, or null */
  function snared(st, u, path) {
    if (u.side !== 'monster' || !st.tiles || u.fly) return null; const i = path.findIndex((c, k) => k > 0 && st.tiles[c.u + ',' + c.v]?.k === 'snare'); if (i < 0) return null;
    const c = path[i], T = st.tiles[c.u + ',' + c.v]; if (!free(st, c.u, c.v, u)) return null; delete st.tiles[c.u + ',' + c.v]; return { path: path.slice(0, i + 1), at: c, dmg: T.dmg };
  }
  /* cells `unit` can reach with `budget` movement points → Map key → { u, v, cost, from } */
  function reach(st, unit, budget = st.mp) {
    const F = unit.fp || st.fp || 1, best = new Map([[key(unit.u, unit.v), { u: unit.u, v: unit.v, cost: 0, from: null, fp: unit.fp }]]), open = [best.get(key(unit.u, unit.v))];   /* v98.1438 · entries carry the walker's fp so dist(entry, foe) is block-aware */
    if (unit.sts?.bind) return best;   /* bound: no step for anyone, hero or not */
    const K = unit.side === 'monster' ? st.units.filter(x => x.side === 'hero' && x.shelter && x.shelterWall && alive(x)) : [];   /* v98.1797 · nobody hostile walks through the cells beside the one who keeps the door open */
    const easy = unit.side === 'hero' && st.ease >= (st.turns || 1);   /* v98.1801 · "รู้ทางกลับ" (Berg) */
    const D = shutOut(st, unit);   /* v98.1796 · the closed door lets no friend in */
    while (open.length) {
      open.sort((a, b) => a.cost - b.cost); const c = open.shift();
      for (const [du, dv] of DIRS) {
        const u = c.u + du, v = c.v + dv; if (!free(st, u, v, unit) || !climbOk(st, unit, c.u, c.v, u, v) || snareShut(st, unit, u, v) || D && dist({ u, v, fp: unit.fp }, D) <= 1 || K.length && K.some(x => dist({ u, v, fp: unit.fp }, x) <= 1)) continue;
        const n = c.cost + (easy ? Math.min(1, cost(st, u, v, F)) : cost(st, u, v, F)) + upCost(st, unit, c.u, c.v, u, v); if (n > budget) continue;
        const k = key(u, v), old = best.get(k); if (old && old.cost <= n) continue;
        const e = { u, v, cost: n, from: key(c.u, c.v), fp: unit.fp }; best.set(k, e); open.push(e);
      }
    }
    return best;
  }
  /* movement cost from every cell to `goal` (terrain-aware, units ignored) — the monster follows it around walls instead of getting stuck */
  function distField(st, goal) {
    const best = new Map([[key(goal.u, goal.v), 0]]), open = [{ u: goal.u, v: goal.v, c: 0 }];
    while (open.length) {
      open.sort((a, b) => a.c - b.c); const c = open.shift(); if (c.c > best.get(key(c.u, c.v))) continue;
      for (const [du, dv] of DIRS) {
        const u = c.u + du, v = c.v + dv; if (!inside(st, u, v) || cost(st, u, v) === Infinity || !climbOk(st, null, u, v, c.u, c.v)) continue;
        const n = c.c + cost(st, c.u, c.v) + upCost(st, null, u, v, c.u, c.v), k = key(u, v), old = best.get(k); if (old !== undefined && old <= n) continue;
        best.set(k, n); open.push({ u, v, c: n });
      }
    }
    return best;
  }
  function pathTo(map, to) { const out = []; for (let e = map.get(key(to.u, to.v)); e; e = e.from ? map.get(e.from) : null) out.unshift({ u: e.u, v: e.v }); return out }

  function canMove(st, to) {
    if (st.outcome) return { ok: false, reason: 'จบการต่อสู้แล้ว' };
    const u = actor(st); if (st.acted) return { ok: false, reason: 'โจมตีแล้ว เดินต่อไม่ได้' };
    const r = reach(st, u), e = r.get(key(to.u, to.v));
    if (!e || (to.u === u.u && to.v === u.v)) return { ok: false, reason: 'ไปช่องนั้นไม่ได้' };
    return { ok: true, cost: e.cost, path: pathTo(r, to) };
  }
  function move(st, to) {
    const c = canMove(st, to); if (!c.ok) return c;
    const u = actor(st), pv = c.path[c.path.length - 2] || u; u.face = faceOf(pv, to); u.u = to.u; u.v = to.v; st.mp -= c.cost;
    st.log.push(u.name + ' เดิน ' + c.cost + ' แต้ม'); if (st.obj?.type === 'escape' && u === hero(st)) checkOutcome(st); st.rules?.onStep?.(st, u);
    return { ok: true, path: c.path, cost: c.cost };
  }
  /* facing on the lattice (+u = SE, +v = SW, −u = NW, −v = NE) — used by แทงข้างหลัง */
  const mid = (x, k) => x[k] + ((x.fp || 1) - 1) / 2;   /* v98.1438 · centre of a unit's block (anchor for 1×1) — facing and back/side read whole blocks */
  function faceOf(a, b) { const du = mid(b, 'u') - mid(a, 'u'), dv = mid(b, 'v') - mid(a, 'v'); return Math.abs(du) >= Math.abs(dv) ? (du >= 0 ? 'SE' : 'NW') : (dv > 0 ? 'SW' : 'NE') }
  /* v97.08 · FFT facing: hitting a unit from behind ×1.2, from the side ×1.1 (front ×1). The defender's face is where it last walked / struck,
     or the direction the player picked at the end of the hero's turn. */
  const FACE_V = { SE: [1, 0], NW: [-1, 0], SW: [0, 1], NE: [0, -1] }, SIDE = { back: 1.2, side: 1.1 };
  function sideOf(t, a) { const f = FACE_V[t?.face]; if (!f) return 'front'; const du = mid(a, 'u') - mid(t, 'u'), dv = mid(a, 'v') - mid(t, 'v'), along = du * f[0] + dv * f[1], perp = Math.abs(du * f[1] - dv * f[0]); if (!du && !dv) return 'front'; return along >= perp && along > 0 ? 'front' : -along >= perp ? 'back' : 'side' }
  /* the HP nothing but a clean hit takes: v98.1798 · a man in locked armour (t.straps) loses one strap to a hit from the side or the back and nothing to anything else */
  const floorOf = t => t.straps ? t.hp : t.immortal ? 1 : 0;
  function sideMult(st, a, t, notes) { if (!st.cards) return 1; const s = sideOf(t, a); if (t.straps) t.cutSide = s; const m = (SIDE[s] || 1) * (s !== 'front' && a.flankPlus ? a.flankPlus : 1) * (s !== 'front' && isLead(a) ? 1 + bondOf(st, 'nadia') / 100 : 1); if (m !== 1 && notes) notes.push((s === 'back' ? 'ด้านหลัง' : 'ด้านข้าง') + ' ×' + Math.round(m * 100) / 100); return m }
  function targets(st, att, range = att.range) { return opponents(st, att).filter(t => dist(att, t) <= range && (range > 1 || meleeOk(st, att, t))).sort((a, b) => dist(att, a) - dist(att, b)) }
  function damageFor(st, att, tgt) {
    let d = Math.max(1, att.atk - tgt.def), notes = [];
    if (kind(st, tgt.u, tgt.v) === 'cover') { d = Math.max(1, Math.round(d * (1 - KINDS.cover.reduce))); notes.push('กำบัง −30%') }
    return { damage: d, notes };
  }
  /* one hit of `raw` damage on tgt: cover −30 %, then the guard pool soaks it up. Returns { damage, notes } (damage = HP actually lost) */
  /* ---------- v97.19 · status effects (unit.sts = {kind: turns left}) tied to elements and monster kinds ----------
     burn 🔥 / poison ☠: HP lost at the start of the unit's own turn · sleep 💤: skips its turns, a hit wakes it · silence 🔇: no element
     cards or skills · weak ⬇: hits ×0.75 · freeze and shock reuse the old stun (skip a turn) and slow (−2 move). */
  const STATUS = { burn: { name: 'ไหม้', icon: '🔥', dot: 4, turns: 2 }, poison: { name: 'พิษ', icon: '☠', dot: 3, turns: 3 }, sleep: { name: 'หลับ', icon: '💤', turns: 2 }, silence: { name: 'ใบ้', icon: '🔇', turns: 2 }, weak: { name: 'อ่อนแรง', icon: '⬇', turns: 2 }, freeze: { name: 'แข็ง', icon: '❄' }, shock: { name: 'ชา', icon: '⚡' }, bind: { name: 'ติดเถาวัลย์', icon: '🌿', turns: 1 }, mark: { name: 'ตรา', icon: '✦', turns: 3 }, toxin: { name: 'พิษทวี', icon: '☣', dot: 3, turns: 3 }, seed: { name: 'เมล็ดดูด', icon: '🌱', dot: 4, turns: 2 }, seal: { name: 'ผนึก', icon: '🔒', turns: 2 }, sunder: { name: 'เกราะแตก', icon: '💔', turns: 2 }, open: { name: 'เปิดช่อง', icon: '🎯', turns: 1 }, taunt: { name: 'ยั่วยุ', icon: '💢', turns: 2 } };   /* v98.1332 · seal: its hits ×0.5 · sunder: armour ignored and hits on it ×1.2 */   /* v98.331 · bind: no walking until it ends */
  const CARD_STATUS = { jobOCO: ['poison', .9], mixWM: ['burn', 0.6], mixCS: ['poison', 0.9], mixWMG: ['shock', 0.5], mixRCS: ['sleep', 0.55], mixRCG: ['bind', 0.8], mixMCS: ['silence', 0.5], spellCollapse: ['weak', .7], boltRod: ['shock', .55], plateCrack: ['sunder', .8], fireArrow: ['burn', .7], staffCrack: ['shock', .6], weakCurse: ['weak', .8], sealGlyph: ['seal', 1], sunderRune: ['sunder', 1], inkPoison: ['poison', .85], tomeSlam: ['seal', .7], pinShot: ['bind', .5], chillWave: ['freeze', .25], emberDash: ['burn', .5], frostPath: ['freeze', .35], toxicSpread: ['toxin', .85], thornBind: ['bind', 1], flame: ['burn', .5], emberBurst: ['burn', .6], snipe: ['weak', .35], frost: ['freeze', .35], thunder: ['shock', .45], tide: ['weak', .4], quake: ['weak', .3], gust: ['silence', .3], chaosBolt: ['weak', .5], chaosRend: ['silence', .4], sigLightF: ['weak', .75], sigHeavyF: ['shock', .6], shadowDrain: ['weak', .9], sleepMist: ['sleep', .55], lightningArc: ['shock', .4] };
  /* v98.955 · CARD FORGE (js/card-forge.js): stars / element / mod chip change a card's rule. CARD, CARD_STATUS and CARD_EL are rebuilt from the untouched originals each time a battle is created, so nothing sticks between fights. */
  const CARD_BASE = JSON.parse(JSON.stringify(CARD)), CARD_STATUS_BASE = JSON.parse(JSON.stringify(CARD_STATUS)), CARD_EL_BASE = { ...CARD_EL };
  function applyForge() {
    const F = root.CardForge;
    for (const id of Object.keys(CARD_BASE)) {
      let d = null; try { d = F && F.derive && F.derive(id, CARD_BASE[id]) } catch (e) { d = null }
      CARD[id] = d ? d.rule : JSON.parse(JSON.stringify(CARD_BASE[id]));
      if (d && d.status) CARD_STATUS[id] = d.status; else if (CARD_STATUS_BASE[id]) CARD_STATUS[id] = CARD_STATUS_BASE[id]; else delete CARD_STATUS[id];
      if (d && d.el) CARD_EL[id] = d.el; else if (CARD_EL_BASE[id]) CARD_EL[id] = CARD_EL_BASE[id]; else delete CARD_EL[id];
    }
  }
  /* v98.1324 · more monster traits (proposal §4): thorns hurt whoever hits them in melee · drain heals the attacker · shell = armour from the start */
  const MON_THORN = { thornHog: 4 }, MON_DRAIN = { leech: 4, bogMother: 8 }, MON_ARMOR = { sandCrab: 3, gladeStag: 2 }, MON_ANCHOR = { gladeStag: 1 };   /* anchor = cannot be pushed / pulled / thrown (and so never bumps) */
  /* v98.1784 · temporary statuses the companions give the lead by closeness (js/bond.js, approved 31 Dec 2026). st.bond = { key: number } from the address;
     each works only while that companion stands in this fight. One-shot ones are ticked off in st.bondUsed. */
  const BOND_NAME = { kier: 'ไปก่อนเลย', sigrid: 'หลังชนหลัง', bram: 'ข้ากันไว้แล้ว', luna: 'อ่านให้แล้ว', ren: 'เล็งตามข้า', berg: 'ทางนี้ปลอดภัย', olwen: 'ไฟของเพื่อน', nadia: 'จุดบอด', sib: 'รู้ใจกัน' };
  const isLead = u => u?.id === 'hero';
  const bondOf = (st, key) => st.bond?.[key] && st.units.some(u => u.key === key && u.side === 'hero' && alive(u)) ? st.bond[key] : 0;
  const bondOnce = (st, key) => st.bondUsed?.[key] ? 0 : bondOf(st, key);
  const bondTick = (st, key) => { (st.bondUsed ||= {})[key] = 1 };
  const bondStep = st => { const n = bondOf(st, 'berg'); if (n && st.turns <= n) st.mp += 1 };
  function setBond(st, map) { st.bond = map || null; if (!st.bond) return; st.bondUsed = {}; bondStep(st); for (const k of Object.keys(BOND_NAME)) if (bondOf(st, k)) st.log.push(st.units.find(u => u.key === k).name + ': “' + BOND_NAME[k] + '”') }
  const bondArmor = (st, u) => { const n = isLead(u) ? bondOf(st, 'sigrid') : 0; return n && opponents(st, u).filter(o => dist(o, u) <= 1).length >= 2 ? n : 0 };
  const critOf = (st, h) => CRIT.hero + (h.crit || 0) + bondOf(st, 'ren') / 100;
  /* the first weapon / element card of the fight: extra damage on its first hit */
  const bondHit = (st, id, notes) => { const k = SPELL_CARDS.has(id) ? 'luna' : 'kier', n = bondOnce(st, k); if (n) notes.push(BOND_NAME[k] + ' +' + n); return n };
  /* the first card of the fight costs less: the difference comes straight back */
  const bondSave = (st, h, cost) => { const n = Math.min(cost || 0, bondOnce(st, 'sib')); if (n > 0) { bondTick(st, 'sib'); h.stamina += n; st.log.push(BOND_NAME.sib + ' ใช้แรงน้อยลง ' + n) } };
  const armorOf = u => u.armor || (u.side === 'monster' && MON_ARMOR[u.kind]) || 0;
  const MON_PUSH = { forestBear: 1, charger: 1, iceStag: 2, swampCroc: -1 };   /* v98.1323 · round B monsters (docs/PROPOSAL-CARDS-MONSTERS-ITEMS-TH.md §4) */
  const MON_STATUS = { gladeStag: ['bind', .5], bogMother: ['weak', .35], sandCrab: ['bind', .35], sandCentipede: ['poison', .4],  hunger: ['weak', .35], murk: ['poison', .25], pumpkinBoss: ['bind', .9],  slime: ['poison', .3], wolf: ['poison', .2], bat: ['sleep', .2], shadowWolf: ['sleep', .2], golem: ['weak', .3], frostWolf: ['freeze', .2], yeti: ['freeze', .25], frostQueen: ['freeze', .35], snowKobold: ['silence', .2], sporeCap: ['poison', .5], webSpinner: ['bind', .35], rockApe: ['weak', .15], stoneScorpion: ['poison', .35], wisp: ['burn', .5], snowOwl: ['sleep', .4], kobold: ['silence', .15], bandit: ['weak', .15], fakeCaptain: ['weak', .15] };
  function inflict(st, t, k, chance = 1, notes) {
    if (!st.cards || !alive(t) || !STATUS[k] || (st.rng || Math.random)() >= chance) return null;
    if (t.side === 'hero' && st.units.some(u => u.pure?.who.includes(t.id) && alive(u))) return null;   /* v98.1805 · "รู้ที่มาของไข้" */
    if (k === 'bind' && t.bindSafe) return null;   /* v98.1635 · just freed: one free turn before the next vines */
    if (k === 'freeze') t.stunBy = null; if (k === 'freeze') t.stun = 1; else if (k === 'shock') t.slowed = 1; else (t.sts ||= {})[k] = STATUS[k].turns;
    if (st.actor && st.actor !== t) (t.stsBy ||= {})[k] = st.actor.id;   /* v98.1482 · §37: who put the status on (poison / burn damage is credited to them in the report) */
    st.log.push(t.name + ' ติดสถานะ' + STATUS[k].name); notes?.push(STATUS[k].icon + ' ' + STATUS[k].name); return k;
  }
  /* v98.1635 · vines hold through ONE whole turn of the bound unit (they used to be ticked off as that turn began, so they never held anyone in a CT fight).
     Called when a unit's turn is over: the vines let go, and the unit cannot be bound again before it has had a free turn. */
  function letGo(u) { if (!u) return; if (u.hushUsed) { u.hushed = 0; u.hushUsed = 0 } if (!u.sts?.bind) { u.bindSafe = 0; return } delete u.sts.bind; if (!Object.keys(u.sts).length) delete u.sts; u.bindSafe = 1 }
  /* start of a unit's own turn: damage over time, count down; true = asleep (skip the turn) */
  function tickStatus(st, u, steps) {
    const s = u.sts; if (!s) return false; let skip = false;
    for (const k of Object.keys(s)) { if (k === 'bind') continue; const S = STATUS[k]; if (S.dot && alive(u)) { const d = Math.max(0, Math.min(u.hp - floorOf(u), k === 'toxin' ? S.dot * (4 - Math.min(3, s[k])) : k === 'burn' && isLead(u) ? Math.round(S.dot * (1 - bondOf(st, 'olwen') / 2)) : S.dot)); u.hp -= d;
        if (k === 'seed' && d > 0) { const by = st.units.find(x => x.id === u.seedBy && alive(x)); if (by) by.hp = Math.min(by.maxHp, by.hp + d) }
        if (k === 'toxin' && !alive(u)) { const nx = st.units.find(x => x !== u && x.side === u.side && alive(x) && dist(x, u) <= 1 && !x.sts?.toxin); if (nx) { (nx.sts ||= {}).toxin = STATUS.toxin.turns; st.log.push('พิษทวีลามไป ' + nx.name) } } st.log.push(u.name + ' ' + S.name + ' −' + d); steps?.push({ unit: u, type: 'dot', kind: k, damage: d, by: u.stsBy?.[k] }) } if (k === 'sleep') skip = true; if (--s[k] <= 0) delete s[k] }
    if (!s.mark) u.marks = 0; if (!Object.keys(s).length) delete u.sts; checkOutcome(st); return skip && alive(u);
  }
  /* ---------- v98.1804 · HABITS: each common monster has one way of fighting that one way of playing beats. Only in fights where the lead wears two class cards or more (h.flow):
     the prologue, early fights and fixed scenes with rules of their own (st.rules, js/set-pieces.js) stay as they were. Beating a habit = "เปิดช่อง" until the monster's next turn: the habit is off and every hit on it is ×1.25. ---------- */
  /* v98.1813 · every number that decides which fight suits which class. Measured with a bot over all 216 jobs × 8 kinds of fight: a job should win some kinds of fight and lose others, and no job should win or lose them all.
     deal / take = by the first card, damage dealt / taken · mix = one small correction per job (three cards in order), dealt ×(1+b), taken ×(1−b), in % → jobs. The tuning scripts are in the project files (class-variety-2026-12-31/source). */
  const TUNE = { open: 1.45, shell: .5, dodge: .6, adapt: .45, pack: .25, rush: .22, brace: 14, pierce: .7, slip: .5, long: 1.4, gPip: 1, gHit: 8, gGuard: 3, cHeal: 8, wHit: 14, rHit: 16, mHit: 9, rStab: 8, third: .9, echo: .85,
    deal: { guardian: .76, ranger: 1.1, mage: 1.08, rogue: 1.04 }, take: { warrior: .9, ranger: .84, mage: .92, cleric: .94 }, start: { ranger: 2 },
    mix: Object.fromEntries(Object.entries({ '-25': 'RRR', '-15': 'CGC OOO RGR', '-14': 'MGM', '-13': 'MMG WOO', '-12': 'CMC RMR RRG RRO RWR', '-11': 'CGG OOG OOW ROR WWG', '-10': 'RCR WCG WOW', '-9': 'GGW GWC RRC WGW WOC', '-8': 'GMW GOW WMG WOG', '-7': 'CCG CRC GOC GOO GWM MOC', '-6': 'CGM CGO CGR CMM GCW GRC MGG MMC WCC WCW WGG', '-5': 'CCM CMG GMC GMM GOG GWG GWW MOW MRC OWG WWW', '-4': 'COG GGG GGR GWR OGW OOC RWM WRG', '-3': 'COC GCR GGC MGW MMO MOO RRM RWO', '-2': 'CCC COW CRM CWC GMG MCM MCR MMW MOM OOR WGC WGM', '-1': 'CCO MCG MOR OCW OMO WCR', '1': 'CRG CWG GGM MCO MCW MGC OOM ORO RWC WOM WWC WWM', '2': 'CGW GCG GGO ORG OWM OWO WOR', '3': 'CCR CMO CMR CMW CWM GRR MCC MMM MRM MWM MWW OCC OMR OMW OWR RMC WGR WMC WMW', '4': 'CCW CRR GCM GRG GRW GWO MRG MRW OCG OCO OGC OGO OWC WCM WGO', '5': 'COM COR GCO GOR MGR MRO ORR ORW RGC RGG RWG RWW WRC', '6': 'GMR GRM MGO MRR OCR ROC WRW', '7': 'CRW GCC MMR MWR OMM RMO ROO WCO', '8': 'CWW GMO OGG OMC OWW RCM RCW RMG RMW ROG ROW WRM', '9': 'CWO CWR ORC RGO', '10': 'GOM OCM RCO ROM WMM WMR WRR', '11': 'GRO RCG RGW', '12': 'MWO WRO', '13': 'OGR OMG WMO WWR', '14': 'CRO RMM WWO', '15': 'RGM', '20': 'OGM' }).flatMap(([b, L]) => L.split(' ').map(k => [k, b / 100]))) }, pct = x => Math.round(Math.abs(x) * 100) + '%';
  const READ_SHARE = .5;
  const HABIT = {
    shell: { name: 'ตั้งรับหน้า', tell: `ตีจากด้านหน้าเบาลง ${pct(1 - TUNE.shell)}`, beat: 'ตีจากข้างหรือหลัง', line: 'rogue' },
    pack: { name: 'ล่าเป็นฝูง', tell: `โจมตีแรงขึ้น ${pct(TUNE.pack)} ต่อเพื่อนฝูงในระยะ 2 (สูงสุด ${pct(TUNE.pack * 2)})`, beat: 'ใช้การ์ดใบเดียวตีโดน 2 ตัวขึ้นไป', line: 'warrior' },
    dodge: { name: 'หลบไว', tell: `ตีประชิดเบาลง ${pct(1 - TUNE.dodge)}`, beat: 'ตีจากระยะ 2 ช่องขึ้นไป หรือตีตอนถูกตรึงหรือเดินช้า', line: 'ranger' },
    adapt: { name: 'จำทาง', tell: `โดนการ์ดใบเดิมซ้ำเบาลง ${pct(1 - TUNE.adapt)}`, beat: 'ใช้การ์ดธาตุสองใบที่ต่างกันต่อกัน (การ์ดไม่ซ้ำ 3 ใบติด นับว่าอ่านทางได้ แต่ไม่เปิดช่อง)', line: 'mage' },
    venom: { name: 'แผลพิษ', tell: `ป้องกันรับแรงมันได้แค่ ${pct(1 - TUNE.pierce)} ติดพิษทุกครั้ง`, beat: 'ฟื้น HP ให้คนที่ติดพิษ พิษจะหายด้วย', line: 'cleric' },
    rush: { name: 'พุ่งชน', tell: `เดินก่อนตี แรงขึ้น ${pct(TUNE.rush)} ต่อช่อง (สูงสุด ${pct(TUNE.rush * 3)})`, beat: `รับด้วยป้องกันหรือสวนกลับ มันจะเจ็บ ${TUNE.brace} และไม่ได้แรงพุ่ง`, line: 'guardian' } };
  /* the stance of the first card: a Ranger's card hits harder from afar, the first blow a Rogue takes each round only grazes him */
  /* one small number per job (three class cards in order): dealt x(1+b), taken x(1-b), so that no set is strong or weak in every fight */
  const MIX_LETTER = { warrior: 'W', ranger: 'R', mage: 'M', cleric: 'C', rogue: 'O', guardian: 'G' }, mixBal = h => h.flow?.length === 3 && TUNE.mix[h.flow.map(l => MIX_LETTER[l]).join('')] || 0;
  const stanceHit = (st, t, src) => src !== st.units[0] || !src.flow ? 1 : (src.flow[0] === 'ranger' && dist(src, t) >= 3 ? TUNE.long : 1) * (TUNE.deal[src.flow[0]] || 1) * (1 + mixBal(src));
  const MON_HABIT = { golem: 'shell', sandCrab: 'shell', soldier: 'shell', nulethSoldier: 'shell', stoneScorpion: 'shell', wolf: 'pack', frostWolf: 'pack', blightWolf: 'pack', kobold: 'pack', snowKobold: 'pack', blightBeetle: 'pack',
    bat: 'dodge', blightBat: 'dodge', gull: 'dodge', wisp: 'dodge', snowOwl: 'dodge', shadowWolf: 'dodge', bandit: 'adapt', slime: 'adapt', murk: 'adapt', rockApe: 'adapt', blightApe: 'adapt',
    webSpinner: 'venom', sporeCap: 'venom', leech: 'venom', sandCentipede: 'venom', swampCroc: 'venom', charger: 'rush', forestBear: 'rush', iceStag: 'rush', yeti: 'rush' };
  const habitOf = (st, u) => u?.side === 'monster' && st.units[0].flow && (!st.rules || st.obj?.habits) && !u.passive && MON_HABIT[u.kind] || null;
  /* v98.1814 · READING THE FIGHT: a foe whose habit was answered once counts as read, also when that very hit felled it. Half of the foes with a habit = "อ่านทางขาด" (js/world-map.js pays for it) */
  function readOf(st) { const foes = st.units.filter(u => u.side === 'monster' && (u.wasRead || habitOf(st, u))), read = foes.filter(u => u.wasRead).length; return { n: foes.length, read, need: Math.ceil(foes.length * READ_SHARE), full: foes.length > 0 && read >= Math.ceil(foes.length * READ_SHARE) } }
  function crack(st, m) { m.wasRead = 1; if (!alive(m) || m.sts?.open) return; (m.sts ||= {}).open = STATUS.open.turns; (st.cracked ||= []).push(m); st.log.push(m.name + ' เสียท่า เปิดช่อง') }
  /* what the habit does to ONE hit of the player's side: { m, note, beat } · changes nothing */
  function habitHit(st, t, src, id, first) {
    if (t.sts?.open) return { m: TUNE.open, note: 'เปิดช่อง ×' + TUNE.open }; const k = habitOf(st, t);
    if (k === 'shell') return sideOf(t, src) === 'front' ? { m: TUNE.shell, note: 'ตั้งรับหน้า −' + Math.round(100 - 100 * TUNE.shell) + '%' } : { m: 1, beat: 1 };
    if (k === 'dodge') return dist(src, t) >= 2 || t.sts?.bind || t.slowed ? { m: 1, beat: 1 } : { m: TUNE.dodge, note: 'หลบไว −' + Math.round(100 - 100 * TUNE.dodge) + '%' };
    if (k === 'adapt' && id && t.seen) return t.seen === id ? { m: TUNE.adapt, note: 'จำทาง −' + Math.round(100 - 100 * TUNE.adapt) + '%' } : SPELL_CARDS.has(id) && SPELL_CARDS.has(t.seen) ? { m: 1, beat: 1 } : { m: 1 };
    return { m: 1 } }
  const habitAtk = (st, a, t) => { const k = habitOf(st, a); if (!k || a.sts?.open) return 1; return k === 'pack' ? 1 + TUNE.pack * Math.min(2, st.units.filter(x => x !== a && alive(x) && MON_HABIT[x.kind] === 'pack' && x.side === a.side && dist(x, a) <= 2).length) : k === 'rush' && !(t.guard > 0 || t.counter) ? 1 + TUNE.rush * Math.min(3, a.ran || 0) : 1 };
  /* after a monster's blow has landed on t (t0 = what he had up before it) */
  function habitStruck(st, a, t, t0, r) { const k = habitOf(st, a); if (!k || a.sts?.open) return;
    if (k === 'rush' && a.ran && (t0.guard > 0 || t0.counter)) { a.hp = Math.max(a.immortal ? 1 : 0, a.hp - TUNE.brace); crack(st, a); r.notes.push('รับแรงพุ่งได้'); r.notes.braced = TUNE.brace }
    if (k === 'venom' && r.damage > 0 && alive(t)) { if (!t.sts?.poison) inflict(st, t, 'poison', 1, r.notes); if (t.sts?.poison) (t.stsBy ||= {}).poison = a.id } }
  /* the ground each first card reads: the step that fills gives both pips */
  const GROUND_TH = { warrior: 'ต้อนเป้าจนมุม (ข้างหลังเป้าเดินต่อไม่ได้)', ranger: 'ยิงจากที่สูงกว่าเป้า', mage: 'เป้ายืนบนไฟ น้ำแข็ง หรือพื้นเดินช้า', cleric: 'ช่วยทีมขณะยืนในที่กำบัง', rogue: 'ตีออกจากที่กำบัง', guardian: 'ยืนสูงกว่าศัตรูที่ตีมา' };
  const weakMult = u => u.sts?.seal ? .5 : u.sts?.weak ? .75 : 1;
  function hurt(st, tgt, raw, o) {
    { const no = tgt.side === 'monster' && st.rules?.noHarm?.(st, tgt, st.blowEl); if (no) return { damage: 0, notes: [no] } }   /* v98.1817 · the trials of the classes: a dummy of another element, a guard nobody has to fell */
    if (tgt.straps) { const cut = tgt.cutSide && tgt.cutSide !== 'front' && tgt.hp > 0 ? 1 : 0; delete tgt.cutSide; tgt.hp -= cut; return { damage: cut, notes: [cut ? tgt.hp > 0 ? 'สายรัดขาด เหลืออีก ' + tgt.hp + ' เส้น' : 'เกราะหลุดแล้ว' : 'เกราะด้านหน้ากันไว้ ต้องตีจากข้างหรือหลัง'] } }
    /* v98.1779 · "ประตูไม่ปิด": whoever stands beside the companion who holds the door is not hit, he takes it, less 30 % · notes.took = who took it (the screen shows it on him) */
    { const g = tgt.side === 'hero' && !o?.took && st.units.find(u => u !== tgt && u.side === 'hero' && u.shelter && alive(u) && dist(u, tgt) <= 1);
      if (g) { const r = hurt(st, g, raw * (1 - (g.shelterCut ?? LEARN.bram.gate.cut)), { ...o, took: true }), notes = [g.name + 'รับแทน −' + r.damage]; notes.took = { unit: g, damage: r.damage }; st.log.push(g.name + ' รับแทน ' + tgt.name + ' −' + r.damage); return { damage: 0, notes } } }
    if (st.coverFor === tgt && !o?.took && alive(hero(st))) { const h = hero(st), r = hurt(st, h, raw * .7, { ...o, took: true }), notes = [h.name + 'รับแทน −' + r.damage]; notes.took = { unit: h, damage: r.damage }; st.log.push(h.name + ' รับแทน ' + tgt.name + ' −' + r.damage); return { damage: 0, notes } }   /* v98.1802 */
    const door = tgt.side === 'hero' && !o?.took && doorOf(st), doorIn = door && (tgt === door || dist(tgt, door) <= 1); if (door) raw *= doorIn ? 1 - door.door.cut : 1 + door.door.out;
    const rush = tgt.side === 'hero' && !o?.took && st.units.find(u => u.side === 'hero' && u.rush && alive(u)), open = rush ? (tgt === rush ? rush.rush.self : rush.rush.out) : 0; if (open) raw *= 1 + open;   /* v98.1798 · "ไม่หันกลับ" */
    const hush = tgt.side === 'hero' && st.cur?.side === 'monster' && st.cur.hushed; if (hush) { raw *= 1 - hush; st.cur.hushUsed = 1 }   /* v98.1806 · "เรื่องเล่าเกินจริง" */
    const prey = tgt.side === 'monster' && st.units.find(u => u.track?.t === tgt && alive(u)); if (prey) raw *= 1 + prey.track.by;   /* v98.1801 · "อ่านรอย" */
    const told = tgt.side === 'monster' && st.actor?.side === 'hero' && st.units.find(u => u.word?.who.includes(st.actor.id) && alive(u)); if (told) raw *= 1 + told.word.by;   /* v98.1804 · "คำที่คนฟัง" */
    let hb = null; if (tgt.side === 'monster' && st.units[0].flow && !o?.plain) { const src = st.actor?.side === 'hero' ? st.actor : st.units[0], id = src === st.units[0] ? st.cardNow?.id : null, same = id && tgt.seenN === st.cardNow.n;
      hb = habitHit(st, tgt, src, same ? null : id, tgt.dodgeT !== st.turns); raw *= hb.m * (id ? stanceHit(st, tgt, src) : 1); tgt.dodgeT = st.turns; if (id && !same) { if (src === st.units[0]) { tgt.seenRow = tgt.seen && tgt.seen !== id ? (tgt.seenRow || 1) + 1 : 1; if (tgt.seenRow >= 3 && habitOf(st, tgt) === 'adapt') tgt.wasRead = 1 } tgt.seen = id; tgt.seenN = st.cardNow.n } }   /* v98.1804 */
    const slip = tgt.slip && tgt.flow?.[0] === 'rogue' && st.actor?.side === 'monster' && TUNE.slip < 1; if (slip) { raw *= TUNE.slip; tgt.slip = 0 } if (tgt === st.units[0] && tgt.flow && st.actor?.side === 'monster') raw *= (TUNE.take[tgt.flow[0]] || 1) * (1 - mixBal(tgt));
    let d = Math.max(1, Math.round(raw)), notes = []; if (slip) notes.push('เฉียดไป −' + Math.round(100 - 100 * TUNE.slip) + '%'); if (hb?.note) notes.push(hb.note);
    if (hush) notes.push('ลังเลเพราะข่าวลือ −' + Math.round(hush * 100) + '%');
    if (told) notes.push('คำที่คนฟัง +' + Math.round(told.word.by * 100) + '%');
    if (prey) notes.push('อ่านรอย +' + Math.round(prey.track.by * 100) + '%');
    if (open) notes.push((tgt === rush ? ({ kier: 'พุ่งเกินแนว +', orla: 'รับไว้เอง +' })[rush.key] || 'เปิดช่องให้ตี +' : 'แนวขาด +') + Math.round(open * 100) + '%');
    if (door && (doorIn || door.door.out)) notes.push(doorIn ? 'หลังประตู −' + Math.round(door.door.cut * 100) + '%' : 'อยู่นอกประตู +' + Math.round(door.door.out * 100) + '%');
    if (st.rules?.dmgMod) d = Math.max(1, st.rules.dmgMod(st, tgt, d, notes) | 0);   /* v98.492 · set-piece rules (js/set-pieces.js) */
    if (kind(st, tgt.u, tgt.v) === 'cover' && !o?.arc) { d = Math.max(1, Math.round(d * (1 - KINDS.cover.reduce))); notes.push('กำบัง −30%') }
    if (st.cards && tgt.sts?.sunder) { d = Math.round(d * 1.2); notes.push('เกราะแตก ×1.2') }
    const ar = armorOf(tgt) + bondArmor(st, tgt); if (st.cards && ar > 0 && d > 1 && o?.pierce) notes.push('ทะลุเกราะ'); else if (st.cards && ar > 0 && d > 1 && !tgt.sts?.sunder) { const a = Math.min(ar, d - 1); d -= a; notes.push('เกราะ −' + a) }   /* v95.00: DEF of the hero (level) and of armoured companions */
    if (st.turn !== 'hero' && tgt === hero(st)) { tgt.took = (tgt.took || 0) + d; if (tgt.flow?.[0] === 'guardian' && (tgt.hitN = (tgt.hitN || 0) + 1) <= TUNE.gPip) tgt.pips = Math.min(pipsOf(tgt), (tgt.pips || 0) + (st.actor?.side === 'monster' && lv(st, tgt.u, tgt.v) > lv(st, st.actor.u, st.actor.v) ? 2 : 1)) }   /* v98.1802 · what the guard stops counts too */
    if (tgt.guard > 0) { const k = st.actor?.side === 'monster' && habitOf(st, st.actor) === 'venom' && !st.actor.sts?.open ? 1 - TUNE.pierce : 1, a = Math.min(tgt.guard, Math.round(d * k)); tgt.guard -= a; d -= a; notes.push('ป้องกัน −' + a) }
    if (d > 0 && isLead(tgt)) { const n = bondOnce(st, 'bram'); if (n) { bondTick(st, 'bram'); d = Math.max(1, Math.round(d * (1 - n / 100))); notes.push(BOND_NAME.bram + ' −' + n + '%') } }
    tgt.hp = Math.max(tgt.immortal ? 1 : 0, tgt.hp - d); if (tgt.hp <= 0 && st.actor) tgt.felledBy = st.actor.key || st.actor.id;   /* v98.331 · u.immortal (prologue tutorials): HP never below 1 */ if (d > 0 && tgt.sts?.sleep) { delete tgt.sts.sleep; notes.push('ตื่น') }
    if (hb?.beat && st.actor?.side !== 'monster' && (!st.actor || st.actor === st.units[0])) crack(st, tgt);
    return { damage: d, notes };
  }
  function attack(st) {
    if (st.outcome) return { ok: false, reason: 'จบการต่อสู้แล้ว' };
    if (st.acted) return { ok: false, reason: 'โจมตีไปแล้วในเทิร์นนี้' };
    const a = actor(st), t = targets(st, a)[0]; st.actor = a;
    if (!t) return { ok: false, reason: 'ศัตรูอยู่นอกระยะ' };
    if (st.cards && a.side === 'hero') return { ok: false, reason: 'ใช้ไพ่โจมตี' };
    a.face = faceOf(a, t);
    if (st.cards && t.evade) { t.evade = 0; st.acted = true; st.mp = 0; st.log.push(t.name + ' ก้าวหลบ ' + a.name + ' พลาด'); return { ok: true, damage: 0, target: t, notes: ['หลบ'], evaded: true } }
    const crit = st.cards && (st.rng || Math.random)() < (a.side === 'monster' ? CRIT.monster : CRIT.ally + (a.critPlus || 0) + firstShot(a)), aim = st.cards ? aimOf(a) : 0, hm = st.cards ? heightMult(st, a, t) : 1, en = [], em = st.cards ? elMult(st, a.el, t, en) : 1, sm = sideMult(st, a, t, en), r = st.cards ? hurt(st, t, a.atk * (1 + aim) * (a.kind === 'pumpkinBoss' && dist(a, t) > 1 ? .55 : 1) * hm * em * sm * weakMult(a) * (crit ? CRIT.mult : 1), aim ? { pierce: true } : undefined) : damageFor(st, a, t); if (aim) r.notes.push('รอจังหวะ +' + Math.round(aim * 100) + '%'); if (st.cards && r.damage > 0 && MON_STATUS[a.kind] && (a.kind !== 'pumpkinBoss' || dist(a, t) > 1)) inflict(st, t, MON_STATUS[a.kind][0], MON_STATUS[a.kind][1], r.notes); r.notes.push(...en); if (crit) r.notes.unshift('คริติคอล'); if (hm !== 1) r.notes.push(heightNote(hm)); if (!st.cards) t.hp = Math.max(t.immortal ? 1 : 0, t.hp - r.damage); st.acted = true; st.mp = 0;
    st.log.push(a.name + ' ตี ' + t.name + ' −' + r.damage + (r.notes.length ? ' (' + r.notes.join(', ') + ')' : ''));
    let counter = 0;
    if (st.cards && t.counter && alive(t) && dist(a, t) <= 1) { t.counter = 0; const c = hurt(st, a, 12); counter = c.damage; st.log.push(t.name + ' สวนกลับ −' + counter) }
    checkOutcome(st);
    return { ok: true, damage: r.damage, target: t, notes: r.notes, crit, counter };
  }
  /* ---------- v97 · CT turn order (FFT queue): every unit has a speed and a gauge; the first to reach 100 acts, then pays 100.
     Companions and monsters act on their own turn (AI); the hero keeps the card hand and the crystals. create({ct:true}) turns it on. ---------- */
  const spd = u => Math.max(1, u.speed || 8);
  /* who acts next on a copy of the gauges: ties go to the faster unit, then to the list order (hero first) */
  function pickNext(list, g) {
    for (let guard = 0; guard < 400; guard++) {
      let best = null; for (const u of list) { if (g.get(u) >= 100 && (!best || g.get(u) > g.get(best) || (g.get(u) === g.get(best) && spd(u) > spd(best)))) best = u }
      if (best) return best; for (const u of list) g.set(u, g.get(u) + spd(u));
    }
    return list[0];
  }
  /* the next `n` actors from now (the one acting right now first when `withActive`) */
  function queue(st, n = 8, withActive = true) {
    const list = st.units.filter(alive), g = new Map(list.map(u => [u, u.ct || 0])), out = [];
    if (withActive && st.active && alive(st.active)) out.push(st.active);
    if (withActive && st.active && g.has(st.active) && st.turn === 'hero' && st.active === hero(st)) g.set(st.active, (st.active.ct || 0) - 100);   // the hero's gauge is paid when the turn ends
    while (out.length < n && list.length) { const u = pickNext(list, g); g.set(u, g.get(u) - 100); out.push(u) }
    return out;
  }
  /* the shelter lasts one round; the full form two (a.shelterN = rounds still to come) */
  const shelterEnd = a => { if (a.shelterN > 0) a.shelterN--; else { a.shelter = 0; a.shelterWall = 0 } };
  const doorStep = (a, own) => { for (const k of ['door', 'rush', 'track', 'word', 'pure']) if (a[k] && !!a[k].own === !!own && --a[k].n <= 0) a[k] = null };
  /* v98.1803 · Nadia: no foe can aim at whoever carries `veil` { n rounds, own (given in her own turn), by (hers, over a friend), first (only until she acts) } */
  const unveil = (st, a) => { if (a.veil) { a.veil = null; for (const f of st.units) if (f.veil?.by === a.id) f.veil = null } };
  const veilStep = (st, a, own) => { if (a.veil && !a.veil.by && !!a.veil.own === !!own && --a.veil.n <= 0) unveil(st, a) };
  function vanish(st, a, back, own) { const L = back && alive(a) && learned(a).find(x => x.veil); if (!L) return false; a.veil = { n: 1, own: !!own }; if (L.friend) for (const f of st.units) if (f !== a && f.side === 'hero' && alive(f) && dist(f, a) <= 1) f.veil = { n: 1, by: a.id }; st.log.push(a.name + ' ' + L.name); return true }
  function beginHeroTurn(st) {
    st.turn = 'hero'; st.cur = null; st.turns++; checkOutcome(st); st.acted = false; st.mp = 0; st.emergency = 0; st.redrawn = 0; { const h = hero(st); if (h?.stepPlus) { st.mp += h.stepPlus; h.stepPlus = 0 } }
    if (st.tiles) for (const k of Object.keys(st.tiles)) if (--st.tiles[k].t <= 0) delete st.tiles[k];
    flowTurn(st);
    if (st.cards) { const h = hero(st); h.guard = 0; if (h.brace) h.brace--; if (h.perch && --h.perch <= 0) h.perch = 0; for (const a of allies(st)) { if (a.cd) a.cd--; if (a.cdL) a.cdL--; if (a.shelter === 'hero') shelterEnd(a); doorStep(a, 0); veilStep(st, a, 0); if (a.leaveIn && --a.leaveIn <= 0) { st.left = a; st.units.splice(st.units.indexOf(a), 1); st.log.push(a.name + ' ออกเดินต่อ') } } bondStep(st); refill(st); st.traitTurn = trait(st, h.hp < h.maxHp * .4 ? ['turn', 'low'] : ['turn']) }
  }
  /* after the hero ends the turn: run the AI units' turns in CT order until the hero is up again. Returns the steps (type 'turn' marks each unit's start) */
  const spent = u => !!(u && u.mystery && (u._rev || (u.hp <= 1 && u.hp < u.maxHp)));
  /* v98.1720 · what the SCREEN shows of a fight. The rules settle a whole round before its first picture moves, so every step carries `after` = the look of the field once that step has happened;
     the battle page shows the old look until the blow lands, then the look of that step — never the result of a blow that has not fallen yet (js/town-battle.js cover / reveal). */
  const LOOK = ['hp', 'maxHp', 'name', 'el', 'stun', 'stunBy', 'slowed', 'guard', 'marks', 'evade', 'counter', 'perch', 'climb', 'mirror', 'focus', 'ambush', 'stamina', 'bossT', 'aim', 'pips', 'veil'];
  const lookOf = u => { const o = { sts: u.sts && { ...u.sts } }; for (const k of LOOK) o[k] = u[k]; return o };
  const look = st => ({ units: new Map(st.units.map(u => [u, lookOf(u)])), tiles: st.tiles && Object.fromEntries(Object.entries(st.tiles).map(([k, t]) => [k, { ...t }])), log: st.log.slice(-6), outcome: st.outcome });
  function stepList(st) {
    const a = []; Object.defineProperty(a, 'push', { value(...x) { for (const s of x) if (s?.type === 'attack' && s.unit?._swept) { s.swept = s.unit._swept; s.unit._swept = null } for (const s of x) if (s && !s.after) Object.defineProperty(s, 'after', { value: look(st) }); return Array.prototype.push.apply(a, x) } }); return a;
  }
  function runCT(st) {
    const steps = stepList(st);
    for (let guard = 0; guard < 300 && !st.outcome; guard++) {
      const list = st.units.filter(alive), g = new Map(list.map(u => [u, u.ct || 0])), u = pickNext(list, g);
      for (const x of list) x.ct = g.get(x); if (u !== hero(st)) u.ct -= 100; st.active = u;   // the hero pays when his turn ends
      /* v97.19: burns / poison tick, sleepers lose the turn · v98.1322: a unit that starts its turn on a burning tile catches fire */
      if (tileAt(st, u.u, u.v)?.k === 'spike' && u.side === 'monster') { delete st.tiles[u.u + ',' + u.v]; const sp = hurt(st, u, 12); (u.sts ||= {}).bind = STATUS.bind.turns; st.log.push(u.name + ' เหยียบกับดักหนาม −' + sp.damage + ' · ติดเถาวัลย์'); steps.push({ unit: u, type: 'tile', kind: 'spike', damage: sp.damage }); if (!alive(u)) { checkOutcome(st); continue } }
      { const T = tileAt(st, u.u, u.v); if (T?.k === 'fire' && T.hot) { if (!(T.safe && u.side === 'hero')) { const d = Math.max(0, Math.min(u.hp - floorOf(u), T.hot)); if (d > 0) { u.hp -= d; st.log.push(u.name + ' ยืนบนไฟที่ไม่ยอมดับ −' + d); steps.push({ unit: u, type: 'tile', kind: 'ember', damage: d }); steps.push(...care(st)); checkOutcome(st); if (st.outcome) break; if (!alive(u)) continue } } }
      else if (T?.k === 'fire' && !u.sts?.burn) { (u.sts ||= {}).burn = STATUS.burn.turns; st.log.push(u.name + ' ยืนบนเปลวไฟ ติดไหม้'); steps.push({ unit: u, type: 'tile', kind: 'fire' }) } }
      if (u.sts) { const slept = tickStatus(st, u, steps); steps.push(...care(st)); if (st.outcome) break; if (!alive(u)) continue; if (slept) { st.log.push(u.name + ' หลับอยู่'); steps.push({ unit: u, type: 'sleep' }); if (u === hero(st)) u.ct -= 100; continue } }
      if (spent(u)) continue;   /* v98.1428 · the odd goat (Mip) beaten down to 1 HP has lost its shape: it never acts again (it used to act from a turn computed before the reveal — the "invisible unit" that hit the hero) */
      if (u === hero(st)) { if (st.rules?.onHeroTurn) steps.push(...(st.rules.onHeroTurn(st) || []), ...care(st)); beginHeroTurn(st); steps.push({ type: 'turn', unit: u }); return steps }   /* v98.492 · scene rules: round start */
      st.turn = 'monster'; st.cur = u; steps.push({ type: 'turn', unit: u }); if (u.side === 'hero') { u.guard = 0; u.ranOn = 0; if (u.shelter === 'own') shelterEnd(u); doorStep(u, 1); veilStep(st, u, 1) }
      if (u.side === 'hero' && u.control && !u.autoCtl && !u.stun && st.cards) { beginAllyTurn(st, u); steps.push({ type: 'control', unit: u }); return steps }   /* v97.15 · the player commands this one */
      if (u.side === 'monster' && (evoEventTurn(st, u, steps) || evolveCheck(st, u, steps))) { st.cur = null; continue }   /* v98.58 · evolution eats the turn (v98.331: the scripted pumpkin event first) */
      steps.push(...aiAct(st, u)); letGo(u); st.cur = null; steps.push(...care(st)); checkOutcome(st); if (u.side === 'monster') flowWatch(st, u, steps);
    }
    return steps;
  }
  /* ---------- v97.15 · controlled companions (B14): an unlocked companion (unit.control) gets its own turn like FFT —
     move (its own move points), then one action: a basic attack or its signature skill (no crystal, the usual cooldown) —
     and ends the turn facing a way the player picks. unit.autoCtl hands it back to the AI. ---------- */
  function beginAllyTurn(st, u) { st.turn = 'ally'; st.cur = u; u.at0 = { u: u.u, v: u.v }; u.watched = 0; st.acted = false; st.mp = (u.slowed ? Math.max(1, u.move - 2) : u.move) + (u.stepPlus || 0); u.slowed = 0; u.stepPlus = 0; st.active = u }
  function allyHit(st, id) {
    if (st.turn !== 'ally' || st.outcome) return { ok: false, reason: 'ไม่ใช่ตาเพื่อน' }; const u = st.cur; if (st.acted) return { ok: false, reason: 'ทำไปแล้วในเทิร์นนี้' };
    const t = st.units.find(x => x.id === id && alive(x)); if (!t || !targets(st, u).includes(t)) return { ok: false, reason: 'ศัตรูอยู่นอกระยะ (' + u.range + ' ช่อง)' };
    const at = strike(st, u, t); u._swept = null; st.acted = true; st.mp = 0; const more = alive(t) ? [] : runOn(st, u); return { ok: true, target: t, ...at, ...(more.length ? { more } : {}) };
  }
  function allyEstimate(st, u, t, at = u) { if (t.straps) return sideOf(t, at) === 'front' ? 0 : 1; const W = EW(), raw = u.atk * heightMult(st, at, t) * (W && u.el ? W.mult(u.el, elOf(t)) : 1) * (SIDE[sideOf(t, at)] || 1); return Math.max(1, Math.round(raw) - (t.armor || 0) - Math.min(t.guard || 0, Math.round(raw) - 1)) }
  /* click an enemy on a companion's turn: hit it from here, or the cell to walk to first (prefers the back, then the cheapest) */
  function allyPlan(st, id) {
    if (st.turn !== 'ally' || st.acted) return { reason: 'ทำไปแล้วในเทิร์นนี้' }; const u = st.cur, t = st.units.find(x => x.id === id && alive(x)); if (!t) return { reason: 'ไม่มีเป้านี้' };
    if (targets(st, u).includes(t)) return { est: allyEstimate(st, u, t), kill: allyEstimate(st, u, t) >= t.hp };
    let best = null; const u0 = u.u, v0 = u.v;
    for (const e of reach(st, u, st.mp).values()) { if (e.cost === 0) continue; u.u = e.u; u.v = e.v; const ok = targets(st, u).includes(t); u.u = u0; u.v = v0; if (!ok) continue;
      const sd = sideOf(t, e), sc = (sd === 'back' ? 10 : sd === 'side' ? 4 : 0) + (t.straps && sd !== 'front' ? 30 : 0) - e.cost * .5 + lv(st, e.u, e.v) - lv(st, t.u, t.v); if (!best || sc > best.sc) best = { sc, to: { u: e.u, v: e.v }, est: allyEstimate(st, u, t, e) } }
    return best ? { to: best.to, est: best.est, kill: best.est >= t.hp } : { reason: 'เข้าไม่ถึงเป้านี้ในเทิร์นนี้' };
  }
  function allySkillNow(st, skId) {
    if (st.turn !== 'ally' || st.acted) return { ok: false, reason: 'ทำไปแล้วในเทิร์นนี้' }; const u = st.cur, sp = st.spent; st.turn = 'hero'; st.spent = 0;
    st.ownTurn = true; let r; try { r = allySkill(st, u.id, skId) } finally { st.turn = 'ally'; st.spent = sp; st.ownTurn = false }
    if (r.ok) { st.acted = true; st.mp = 0 } return r;
  }
  function allyAuto(st) { const u = st.cur; st.turn = 'monster'; const s = aiAct(st, u); st.turn = 'ally'; st.acted = true; st.mp = 0; checkOutcome(st); return s }
  function endAllyTurn(st) {
    if (st.turn !== 'ally' || st.outcome) return { ok: false, steps: [] };
    if (st.cur?.at0) { settleAim(st.cur, st.cur.at0); st.cur.at0 = null } letGo(st.cur); st.turn = 'monster'; st.cur = null; st.acted = false; st.mp = 0; checkOutcome(st);
    return { ok: true, steps: st.outcome ? [] : runCT(st) };
  }
  /* CT version of endTurn: the hero's end-of-turn effects, then every AI turn until the hero's next one */
  function endTurnCT(st) {
    if (st.outcome) return { ok: false, steps: [] };
    if (st.cards && st.turn === 'hero') { const h = hero(st); h.stamina = Math.min(h.stMax || 100, h.stamina + 10); h.climb = 0; h.encore = 0 }
    st.turn = 'monster'; st.acted = false; st.mp = 0; letGo(hero(st)); hero(st).ct -= 100;
    return { ok: true, steps: runCT(st) };
  }
  function endTurn(st) {
    if (st.outcome) return { ok: false, reason: 'จบการต่อสู้แล้ว' };
    if (st.cards && st.turn === 'hero') { const h = hero(st); h.stamina = Math.min(h.stMax || 100, h.stamina + 10); h.climb = 0; h.encore = 0 }
    if (st.turn === 'hero') for (const u of st.units) if (u.side === 'hero' && u.sts?.bind) { delete u.sts.bind; if (!Object.keys(u.sts).length) delete u.sts }   /* v98.331 · vines let go after one of your turns */
    st.turn = st.turn === 'hero' ? 'monster' : 'hero'; if (st.turn === 'hero') { st.turns++; checkOutcome(st) }
    st.acted = false; st.mp = st.cards && st.turn === 'hero' ? 0 : actor(st).move;
    if (st.turn === 'hero') flowTurn(st);
    if (st.cards && st.turn === 'hero') { const h = hero(st); h.guard = 0; if (h.brace) h.brace--; if (h.perch && --h.perch <= 0) h.perch = 0; for (const a of allies(st)) { a.guard = 0; shelterEnd(a); doorStep(a, 0); veilStep(st, a, 0); if (a.cd) a.cd--; if (a.cdL) a.cdL-- } refill(st); st.traitTurn = trait(st, h.hp < h.maxHp * .4 ? ['turn', 'low'] : ['turn']) }
    return { ok: true, turn: st.turn };
  }
  /* one AI unit (monster or companion): pick the opponent it can reach soonest (terrain-aware), walk toward it within its own move points
     (a ranged unit stops as soon as the target is in range), then hit it if in range. Returns animation steps. */
  /* หินถล่ม slows: the next move of a slowed unit is 2 points shorter */
  /* v98.1586 · a companion standing on ground that is about to be struck (scene warnings 'lash' / 'fall') steps off it first, to a cell it can still fight from if there is one */
  const warned = (st, u, v) => { const k = tileAt(st, u, v)?.k; return k === 'lash' || k === 'fall' || k === 'fire' && !!tileAt(st, u, v).hot && !tileAt(st, u, v).safe };
  function stepClear(st, u) {
    if (u.side !== 'hero' || !alive(u) || u.stun || !st.tiles || !warned(st, u.u, u.v)) return null; let best = null;
    const r = reach(st, u, u.move); for (const e of r.values()) { if (e.cost === 0 || warned(st, e.u, e.v)) continue; const n = opponents(st, u).filter(t => dist(e, t) <= u.range).length, sc = e.cost - (n ? 6 : 0); if (!best || sc < best.sc) best = { sc, e } }
    if (!best) return null; const path = pathTo(r, best.e), pv = path[path.length - 2] || u; u.face = faceOf(pv, best.e); u.u = best.e.u; u.v = best.e.v; return { unit: u, type: 'move', path } }
  function aiAct(st, u) { u.ran = 0; const m0 = u.move, at0 = u.side === 'hero' && !u.at0 ? { u: u.u, v: u.v, stun: u.stun } : null; if (at0) u.watched = 0; if (u.stepPlus) { u.move += u.stepPlus; u.stepPlus = 0 } let l; try { l = aiActW(st, u) } finally { u.move = m0 } if (at0) settleAim(u, at0); const k = l.filter(x => x.type === 'attack').pop(); return u.side === 'hero' && k?.unit === u && !alive(k.target) ? [...l, ...runOn(st, u)] : l }
  function aiActW(st, u) { const s = stepClear(st, u); if (!s) return aiAct0(st, u); const m = u.move; u.move = 0; try { return [s, ...aiAct0(st, u)] } finally { u.move = m } }
  /* v98.1798 · "ไม่รอใคร" (Kier, part 2; full form part 5): his foe fell, so he walks on up to `after` cells and strikes once more at `part` of his strength. Once a turn.
     Full form: a companion beside him comes along one cell, the lead beside him gets one walking point next turn. → steps for the page */
  function runOn(st, u) {
    const L = learned(u).find(x => x.after), steps = stepList(st); if (!L || u.ranOn || st.outcome || !alive(u) || u.stun || u.shelter || u.door || u.sts?.bind) return steps;
    const u0 = u.u, v0 = u.v, r = reach(st, u, L.after); let b = null;
    for (const e of r.values()) { if (warned(st, e.u, e.v)) continue; u.u = e.u; u.v = e.v; const t = targets(st, u).sort((x, y) => x.hp - y.hp)[0]; u.u = u0; u.v = v0; if (t && (!b || t.hp < b.t.hp || t === b.t && e.cost < b.e.cost)) b = { e, t } }
    if (!b) return steps; u.ranOn = 1; const by = L.pull ? st.units.filter(f => f !== u && f.side === 'hero' && alive(f) && dist(f, u) <= 1) : [];
    if (b.e.cost > 0) { const path = pathTo(r, b.e); u.u = b.e.u; u.v = b.e.v; steps.push({ unit: u, type: 'move', path });
      for (const f of by) { if (isLead(f)) { f.stepPlus = 1; continue } if (f.stun || f.shelter || f.door || f.sts?.bind || st.rules?.busy?.(st, f)) continue; const q = reach(st, f, 1); let c = null; for (const e of q.values()) if (dist(e, u) < dist(c || f, u) && !warned(st, e.u, e.v)) c = e; if (c) { const path = pathTo(q, c); f.u = c.u; f.v = c.v; steps.push({ unit: f, type: 'move', path }) } } }
    const atk = u.atk; u.atk = Math.max(1, Math.round(atk * L.part)); st.log.push(u.name + ' ' + L.name); let at; try { at = strike(st, u, b.t) } finally { u.atk = atk }
    steps.push({ unit: u, type: 'attack', ranOn: true, target: b.t, damage: at.damage, notes: at.notes, crit: at.crit, evaded: !!at.evaded, counter: at.counter || 0, fall: at.fall, knock: at.knock }); return steps;
  }
  /* v98.1801 · the trap bites: `dmg`, and he loses this turn (stepped on it himself) or the next one (frightened into it) */
  function trapBite(st, u, dmg, stun) { const h = hurt(st, u, dmg); if (stun && alive(u)) { u.stun = 1; u.stunBy = 'bind' } st.log.push(u.name + ' เหยียบกับดัก −' + h.damage); checkOutcome(st); return h.damage }
  /* an AI unit has walked `path`: Berg's trap may hold him on the way, Ren may shoot at him as he comes into reach ("รอจังหวะ" full form). true = his turn is over */
  function walked(st, u, path, steps) {
    const sn = snared(st, u, path), from = path[0]; if (sn) { path = sn.path; const pv = path[path.length - 2] || from; u.face = faceOf(pv, sn.at); u.u = sn.at.u; u.v = sn.at.v } u.ran = path.length - 1; steps.push({ unit: u, type: 'move', path });
    if (sn) { const damage = trapBite(st, u, sn.dmg, 0); steps.push({ unit: u, type: 'tile', kind: 'snare', damage }) }
    if (u.side === 'monster' && alive(u) && !st.outcome) for (const a of allies(st)) { const L = alive(a) && a.aim && !a.watched && !a.stun && !a.sts?.sleep && learned(a).find(x => x.watch); if (!L || dist({ ...from, fp: u.fp }, a) <= a.range || dist(u, a) > a.range) continue;
      a.watched = 1; const atk = a.atk, aim = a.aim, face = u.face; a.atk = Math.max(1, Math.round(atk * L.watch)); a.aim = 0; let at; try { at = strike(st, a, u) } finally { a.atk = atk; a.aim = aim } u.face = face; st.actor = u; st.log.push(a.name + ' ยิงสวน');
      steps.push({ unit: a, type: 'attack', watch: true, target: u, damage: at.damage, notes: at.notes, crit: at.crit, evaded: !!at.evaded, counter: 0 }); if (!alive(u) || st.outcome) break }
    return !!sn || !alive(u) || !!st.outcome;
  }
  /* "รอจังหวะ": a turn in which he does not move makes the next arrow stronger, kept until he shoots · at = where his turn began */
  const settleAim = (u, at) => { if (alive(u) && !at.stun && u.u === at.u && u.v === at.v && learned(u).some(x => x.aim)) u.aim = 1 };
  function aiAct0(st, u) { if (!u?.slowed) return aiActCore(st, u); const m = u.move; u.move = Math.max(1, m - 2); u.slowed = 0; try { return aiActCore(st, u) } finally { u.move = m } }
  function aiActCore(st, u) {
    const steps = stepList(st), opp = opponents(st, u); st.actor = u; if (!alive(u) || !opp.length || st.outcome || u.passive) return steps;   /* passive = the training-ground scarecrow */
    if (u.stun) { u.stunBy = null; u.stun = 0; steps.push({ unit: u, type: 'stun' }); return steps }
    /* v98.1775 · a companion with somewhere to be (js/set-pieces.js sc.sway): walks there first, strikes only what is beside the way */
    if (u.shelter || u.door) { steps.push({ unit: u, type: 'hold' }); const t = targets(st, u)[0]; if (t) { const at = strike(st, u, t); steps.push({ unit: u, type: 'attack', target: t, damage: at.damage, notes: at.notes, crit: at.crit, evaded: !!at.evaded, counter: at.counter || 0, fall: at.fall, knock: at.knock }) } return steps }   /* v98.1779 · he holds the door: he stays */
    { const go = st.rules?.seek?.(st, u); if (go) { const r = reach(st, u, u.move), F = go.map(c => distField(st, c)), far = e => Math.min(...F.map(f => f.get(key(e.u, e.v)) ?? 1e6)); let b = null, bs = 1e9; for (const e of r.values()) { const x = far(e) + e.cost * .01; if (x < bs) { bs = x; b = e } }
      if (b && (b.u !== u.u || b.v !== u.v)) { const path = pathTo(r, b), pv = path[path.length - 2] || u; u.face = faceOf(pv, b); u.u = b.u; u.v = b.v; steps.push({ unit: u, type: 'move', path }) }
      const t = !go.still && targets(st, u)[0]; if (t) { const at = strike(st, u, t); steps.push({ unit: u, type: 'attack', target: t, damage: at.damage, notes: at.notes, crit: at.crit, evaded: !!at.evaded, counter: at.counter || 0, fall: at.fall, knock: at.knock }) }
      return steps } }
    if (u.side === 'hero' && st.rules?.busy?.(st, u)) { steps.push({ unit: u, type: 'hold' }); return steps }   /* v98.1639 · turning a winch (js/set-pieces.js sc.chain) */
    if (u.side === 'monster' && (u.hold || u.stay) && guardPost(st, u, steps)) return steps;   /* v98.1554 */
    if (u.boss && u.side === 'monster' && bossTurn(st, u, steps)) return steps;   /* v97.20 */
    /* a healer companion mends the most hurt friend in reach (walking closer if needed) instead of attacking */
    if (u.side === 'hero' && u.healer) {
      const hurtF = st.units.filter(f => f.side === 'hero' && alive(f) && f.hp < f.maxHp * .7).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (hurtF) {
        if (dist(u, hurtF) > u.range) { const r = reach(st, u, u.move); let best = null; for (const e of r.values()) if (dist(e, hurtF) <= u.range && (!best || e.cost < best.cost)) best = e; if (!best) for (const e of r.values()) if (!best || dist(e, hurtF) < dist(best, hurtF)) best = e; if (best && (best.u !== u.u || best.v !== u.v)) { const path = pathTo(r, best); u.u = best.u; u.v = best.v; steps.push({ unit: u, type: 'move', path }) } }
        if (dist(u, hurtF) <= u.range) { const b = hurtF.hp; hurtF.hp = Math.min(hurtF.maxHp, hurtF.hp + 12 + healPlus(u)); st.log.push(u.name + ' รักษา ' + hurtF.name + ' +' + (hurtF.hp - b)); steps.push({ unit: u, type: 'heal', target: hurtF, heal: hurtF.hp - b }); return steps }
      }
    }
    /* v97.22 · a raid on a defend objective: a foe that can step onto the guarded cell this turn takes it (and wins) */
    if (u.side === 'monster' && st.obj?.hold && st.obj.cells.some(c => c.u === u.u && c.v === u.v)) { const t = targets(st, u).sort((a, b) => a.hp - b.hp)[0]; steps.push({ unit: u, type: 'hold' }); if (t) { st.cur = u; const at = strike(st, u, t); steps.push({ unit: u, type: 'attack', target: t, damage: at.damage, notes: at.notes, crit: at.crit, evaded: !!at.evaded, counter: at.counter || 0, fall: at.fall, knock: at.knock }) } return steps }   /* he stands in the gap and fights from there */
    if (u.side === 'monster' && st.obj?.type === 'defend') { const r = reach(st, u, u.move), g = st.obj.cells.map(c => r.get(key(c.u, c.v))).find(Boolean);
      if (g) { const path = pathTo(r, g), pv = path[path.length - 2] || u; u.face = faceOf(pv, g); u.u = g.u; u.v = g.v; st.log.push(u.name + ' บุกยึดจุดป้องกัน!'); walked(st, u, path, steps); return steps } }
    if (u.side === 'monster' && (u.iq | 0) >= 1) return smartAct(st, u, steps);   /* v97.01 · tactics by intelligence */
    /* v98.1803 · "หายตัว" (Nadia): she walks round to a back she can reach */
    if (u.side === 'hero' && (!u.order || u.order === 'charge') && !st.obj?.leash && learned(u).some(x => x.veil)) { const r = reach(st, u, u.move), u0 = u.u, v0 = u.v; let b = null;
      for (const e of r.values()) { if (warned(st, e.u, e.v)) continue; u.u = e.u; u.v = e.v; for (const t of targets(st, u, 1)) if (sideOf(t, u) === 'back') { const sc = (t.id === st.target ? -100 : 0) + e.cost + t.hp / 200; if (!b || sc < b.sc) b = { e, t, sc } } u.u = u0; u.v = v0 }
      if (b) { if (b.e.cost > 0) { const path = pathTo(r, b.e); u.u = b.e.u; u.v = b.e.v; steps.push({ unit: u, type: 'move', path }) } st.cur = u; const at = strike(st, u, b.t); steps.push({ unit: u, type: 'attack', target: b.t, damage: at.damage, notes: at.notes, crit: at.crit, evaded: !!at.evaded, counter: at.counter || 0, fall: at.fall, knock: at.knock }); return steps } }
    let tgt = targets(st, u).find(t => t.id === st.target && u.side === 'hero') || targets(st, u)[0], field = null;
    /* companion orders: guard = hold the ground (+6 guard, hit only what is already in range) · follow = stay by the hero */
    if (u.side === 'hero' && u.order === 'guard') { u.guard = Math.max(u.guard || 0, 6); steps.push({ unit: u, type: 'hold' }); if (tgt) { const at = strike(st, u, tgt); steps.push({ unit: u, type: 'attack', target: tgt, damage: at.damage, notes: at.notes, crit: at.crit, evaded: !!at.evaded, counter: at.counter || 0, fall: at.fall, knock: at.knock }) } return steps }
    if (u.side === 'hero' && u.order === 'follow' && !tgt) {
      const h = hero(st), r = reach(st, u, u.move); let bestE = null, bestS = 1e9;
      for (const e of r.values()) { const near = opponents(st, u).filter(o => dist(o, e) <= u.range && dist(o, h) <= 3); const sc = near.length ? -100 + dist(e, h) : Math.abs(dist(e, h) - 1) * 10 + e.cost * .1; if (sc < bestS) { bestS = sc; bestE = e } }
      if (bestE && (bestE.u !== u.u || bestE.v !== u.v)) { const path = pathTo(r, bestE), pv = path[path.length - 2] || u; u.face = faceOf(pv, bestE); u.u = bestE.u; u.v = bestE.v; steps.push({ unit: u, type: 'move', path }) }
      tgt = targets(st, u).find(o => dist(o, h) <= 3); if (tgt) { const at = strike(st, u, tgt); steps.push({ unit: u, type: 'attack', target: tgt, damage: at.damage, notes: at.notes, crit: at.crit, evaded: !!at.evaded, counter: at.counter || 0, fall: at.fall, knock: at.knock }) }
      return steps;
    }
    /* v98.494 · defend scenes with a leash: a companion on "charge" holds the camp (within `leash` cells of the guarded cell) instead of chasing foes out into the dark */
    if (u.side === 'hero' && st.obj?.type === 'defend' && st.obj.leash && st.obj.cells?.[0] && (!u.order || u.order === 'charge')) {
      const g = st.obj.cells[0], L = st.obj.leash, r = reach(st, u, u.move), nearO = opp.slice().sort((a, b) => dist(a, g) - dist(b, g))[0]; let bestE = null, bestS = 1e9;
      for (const e of r.values()) { if (dist(e, g) > L) continue; const hit = opp.some(o => dist(o, e) <= u.range && dist(o, g) <= L + 1); const sc = hit ? -100 + dist(e, g) * .4 + e.cost * .1 : (nearO ? dist(e, nearO) : Math.max(0, dist(e, g) - 2)) * 10 + e.cost * .1; if (sc < bestS) { bestS = sc; bestE = e } }
      if (bestE && (bestE.u !== u.u || bestE.v !== u.v)) { const path = pathTo(r, bestE), pv = path[path.length - 2] || u; u.face = faceOf(pv, bestE); u.u = bestE.u; u.v = bestE.v; steps.push({ unit: u, type: 'move', path }) }
      tgt = targets(st, u).find(o => dist(o, g) <= L + 1); if (tgt) { st.cur = u; const at = strike(st, u, tgt); steps.push({ unit: u, type: 'attack', target: tgt, damage: at.damage, notes: at.notes, crit: at.crit, evaded: !!at.evaded, counter: at.counter || 0, fall: at.fall, knock: at.knock }) }
      return steps;
    }
    if (!tgt) {
      let best = 1e9;
      for (const o of opp) { const f = distField(st, o), d = f.get(key(u.u, u.v)); const sc = (d === undefined ? 1e6 : d) + o.hp / 200 + (u.side === 'hero' && st.rules?.shielded?.(st, o) ? 40 : 0) /* v98.1558 · companions go for what feeds a shielded boss first */; if (sc < best) { best = sc; tgt = o; field = f } }
      const r = reach(st, u, u.move), dOf = (a, b) => { const x = field.get(key(a, b)); return x === undefined ? 1e6 : x };
      let bestE = null, bestD = dOf(u.u, u.v), bestC = 0;
      for (const e of r.values()) { const up = lv(st, e.u, e.v) - lv(st, tgt.u, tgt.v), inR = dist(e, tgt) <= u.range && (u.range > 1 || Math.abs(up) <= 1), d = inR ? -100 + (u.range > 1 ? -dist(e, tgt) : 0) - 2 * Math.max(-2, Math.min(3, up)) + (!u.fly && ledge(st, e.u, e.v) ? 1.5 : 0) : dOf(e.u, e.v) + (!u.fly && ledge(st, e.u, e.v) ? .5 : 0);   /* v94: in reach, prefer the higher cell · v94.03: keep off cliff edges */ if (d < bestD || (d === bestD && e.cost < bestC)) { bestE = e; bestD = d; bestC = e.cost } }
      if (bestE && (bestE.u !== u.u || bestE.v !== u.v)) { const path = pathTo(r, bestE), pv = path[path.length - 2] || u; u.face = faceOf(pv, bestE); u.u = bestE.u; u.v = bestE.v; st.log.push(u.name + ' เดิน'); if (walked(st, u, path, steps)) return steps }
      tgt = targets(st, u)[0];
    }
    if (tgt) { st.cur = u; const at = strike(st, u, tgt); steps.push({ unit: u, type: 'attack', target: tgt, damage: at.damage, notes: at.notes, crit: at.crit, evaded: !!at.evaded, counter: at.counter || 0, fall: at.fall, knock: at.knock }) }
    return steps;
  }
  /* ---------- v98.1554 · guards of a fixed scene keep their posts (fields on the unit, from js/set-pieces.js enemies) ----------
     hold: N  = stands still until a foe is within N cells or it has been hurt; then it fights as usual for the rest of the battle, and so do the guards sharing its `post`
     stay     = never leaves its spot: hits what comes into range (a stone-thrower on a ledge)
     → true when the turn is used up */
  function guardPost(st, u, steps) {
    if (u.hold && !u.woke && (u.hp < u.maxHp || opponents(st, u).some(o => dist(o, u) <= u.hold))) for (const f of st.units) if (f === u || (u.post && f.side === u.side && f.post === u.post)) f.woke = true;
    if (u.hold && u.woke) return false;
    const tgt = targets(st, u).sort((a, b) => a.hp - b.hp)[0];
    if (!tgt) { u.face = faceOf(u, foe(st, u)); steps.push({ unit: u, type: 'hold' }); return true }
    st.cur = u; const at = strike(st, u, tgt); steps.push({ unit: u, type: 'attack', target: tgt, damage: at.damage, notes: at.notes, crit: at.crit, evaded: !!at.evaded, counter: at.counter || 0, fall: at.fall, knock: at.knock }); return true;
  }
  /* ---------- v97.20 · boss mechanics (B1): FFT-style tells and specials ----------
     • enrage once under 50 % HP: hits ×1.25, +1 move · • every 3rd turn a special, announced the turn before ("⚠ กำลังรวบรวมพลัง"):
       frost queen: blizzard (3 cells, everyone next to the target, freeze 50 %) · from higher ground: rock throw (4 cells, +15 % per level down)
       · else: ground slam (everyone within 2 cells, +30 % on lower ground) — when nothing fits, the boss just fights normally */
  function bossTurn(st, u, steps) {
    st.actor = u;
    if (!u.enraged && u.hp <= u.maxHp * .5) { u.enraged = true; u.atk = Math.round(u.atk * 1.25); if (u.move !== 0) u.move = (u.move || 3) + 1;   /* 0 = rooted, stays put */ st.log.push(u.name + ' คลั่ง! พลังโจมตีเพิ่มขึ้น'); steps.push({ unit: u, type: 'phase' }) }
    u.bossT = (u.bossT || 0) + 1;
    if (u.bossT % 3 === 2) { st.log.push(u.name + ' กำลังรวบรวมพลัง…'); steps.push({ unit: u, type: 'charge' }); return false }
    if (u.bossT % 3 !== 0) return false;
    const opp = opponents(st, u), hitAll = (list, mult, name, fx, extra) => { const hits = []; for (const o of list) { const r = hurt(st, o, u.atk * mult(o) * weakMult(u)); if (extra) extra(o, r); hits.push({ target: o, damage: r.damage, notes: r.notes }) }
      st.log.push(u.name + ' ใช้ ' + name + ' (' + hits.map(h => h.target.name + ' −' + h.damage).join(', ') + ')'); steps.push({ unit: u, type: 'bossSkill', name, fx, hits }); checkOutcome(st); return true };
    /* v98.489 · ก้อนหิว (boss of the Deepcairn mine · docs/lore/MAIN-STORY-CANON.md A4): it only hungers. Three specials in turn, each announced the turn before —
       กลืนกิน: bites the weakest foe within 3 and feeds on it (heals 60 % of the damage, weakens) · หนวดกวาด: everyone within 3 cells (its reach), poison · เสียงเรียกหิว: a fallen สัตว์ทมิฬ gets up at half health (no fallen one → it devours instead) */
    /* v98.511 · มังกรดำจ้าววิญญาณ (Byrexael-Cean · docs/DRAGON-BYREXAEL-TH.md): ลมหายใจไฟดำ (3 ตัวใกล้สุดในระยะ 4 · ไหม้) · เสียงคร่ำครวญของวิญญาณ (ทุกคนในระยะ 6 · ใบ้/อ่อนแรง) · หางฟาด (ใกล้ตัว) */
    const P = bossPlan(st, u, u.bossT), H = P && P.hits; if (!P) return false;
    if (P.id === 'call') { const f = P.fallen; f.hp = Math.max(1, Math.round(f.maxHp * .5)); f.stun = 0; f.revived = (f.revived | 0) + 1;
      st.log.push(u.name + ' ใช้ เสียงเรียกหิว — ' + f.name + ' ลุกขึ้นอีกครั้ง'); steps.push({ unit: u, type: 'bossSkill', name: P.name, fx: 'dark', hits: [], revive: [f] }); return true }
    if (!H.length) return false; if (P.turn) u.face = faceOf(u, P.turn);
    if (P.id === 'sweep') return hitAll(H, () => .55, P.name, 'dark', o => inflict(st, o, 'poison', .45));
    if (P.id === 'devour') { let fed = 0; const ok = hitAll(H, () => .9, P.name, 'dark', (o, r) => { fed += Math.round((r.damage || 0) * .6); inflict(st, o, 'weak', .6) });
      if (ok && fed > 0) { u.hp = Math.min(u.maxHp, u.hp + fed); const last = steps[steps.length - 1]; if (last) last.heal = fed; st.log.push(u.name + ' ดูดกลืนพลังชีวิต +' + fed) } return ok }
    if (P.id === 'breath') return hitAll(H, () => .85, P.name, 'fire', o => inflict(st, o, 'burn', .75));
    if (P.id === 'wail') return hitAll(H, () => .3, P.name, 'dark', o => { inflict(st, o, 'silence', .7); inflict(st, o, 'weak', .5) });
    if (P.id === 'tail') return hitAll(H, () => .75, P.name, 'blunt');
    if (P.id === 'blizzard') return hitAll(H, () => .55, P.name, 'ice', o => inflict(st, o, 'freeze', .5));
    if (P.id === 'rock') return hitAll(H, o => .9 * (1 + .15 * Math.min(4, gap(st, u, o))), P.name, 'earth');
    return hitAll(H, o => .6 * (gap(st, u, o) >= 1 ? 1.3 : 1), P.name, 'earth');
  }
  /* v98.1734 · WHAT THE GREAT SKILL WILL BE and whom it takes, for everyone where he stands now. bossTurn() plays exactly this, and js/battle-danger.js shows it on the ground the turn before.
     → { id, name, hits, turn (the one it faces) } · T = the boss's own turn number (every third one is a great skill) */
  function bossPlan(st, u, T) {
    const opp = opponents(st, u), k = (Math.floor(T / 3) - 1) % 3, within = r => opp.filter(o => dist(o, u) <= r), weakest = r => within(r).sort((a, b) => a.hp - b.hp)[0], P = (id, name, hits, turn) => ({ id, name, hits, turn });
    if (u.kind === 'hunger') {
      const fallen = k === 2 && st.units.find(f => f.side === 'monster' && f.kind === 'murk' && f.hp <= 0 && !st.units.some(o => alive(o) && o.u === f.u && o.v === f.v));
      if (fallen) return { ...P('call', 'เสียงเรียกหิว', []), fallen };
      if (k === 1) { const sw = within(3); if (sw.length) return P('sweep', 'หนวดกวาด', sw) }
      const t = weakest(3); if (t) return P('devour', 'กลืนกิน', [t], t);
    }
    if (u.kind === 'byrexael') {
      if (k === 0) { const sw = within(4).sort((a, b) => dist(a, u) - dist(b, u)).slice(0, 3); if (sw.length) return P('breath', 'ลมหายใจไฟดำ', sw, sw[0]) }
      if (k === 1) { const sw = within(6); if (sw.length) return P('wail', 'เสียงคร่ำครวญของวิญญาณ', sw) }
      const near = within(2); if (near.length) return P('tail', 'หางฟาด', near);
    }
    if (u.kind === 'frostQueen') { const t = weakest(3); if (t) return P('blizzard', 'พายุน้ำแข็ง', opp.filter(o => dist(o, t) <= 1), t) }
    const low = opp.filter(o => dist(o, u) <= 4 && gap(st, u, o) >= 1).sort((a, b) => gap(st, u, b) - gap(st, u, a))[0];
    if (low) return P('rock', 'ขว้างหินจากที่สูง', [low], low);
    return P('slam', 'ทุบพื้น', within(2));
  }
  /* ---------- v97.01 · monster tactics by intelligence (u.iq): 0 brute (nearest foe) · 1 hunts the weak and finishes kills · 2 goes for supports,
     the hero when he is low, focuses wounded foes, keeps out of crossfire, ranged units kite, flees when almost dead · 3 also protects its own
     weak/ranged friends with its body, trades on threat, flees earlier and recovers while out of reach ---------- */
  /* v98.1635 · monsters of a tactic field (js/tactic-fields.js) carry a role and play together; monsters without one act as before
       combo    a foe that is held, asleep or frozen is hit first: the others follow up on what the web or the owl did
       ground   a heavy one looks for the side from which its blow sends the foe off a ledge (or into something hard)
       gate     the guard does not leave its gap (2 cells) unless somebody hurts it from out of its reach
       lookout  the shooter keeps its high place while there is anyone to shoot from it */
  const held = o => !!(o.stun || o.sts?.bind || o.sts?.sleep);
  function blowOff(st, u, e, o) {   /* what a push from cell e does to o: levels fallen, or −1 = it hits something */
    const n = u.shove ? 1 : MON_PUSH[u.kind] || 0; if (n < 1 || o.fly || isBig(st, o) || dist(e, o) !== 1) return 0;
    const a = o.u + Math.sign(o.u - e.u), b = o.v + (o.u === e.u ? Math.sign(o.v - e.v) : 0), drop = inside(st, a, b) ? lv(st, o.u, o.v) - lv(st, a, b) : 0;
    if (free(st, a, b, o)) return drop >= 2 ? drop : 0; return MON_PUSH[u.kind] > 0 ? -1 : 0;
  }
  function roleCells(st, u, cells, canHit, opp) {
    if (!u.role) return cells; u.home ||= { u: u.u, v: u.v };
    if (u.role === 'gate') { const near = cells.filter(e => dist(e, u.home) <= 2), hits = near.some(e => opp.some(o => canHit(e, o))); if (hits || u.hp >= u.maxHp) return near.length ? near : cells }
    if (u.role === 'lookout') { const top = lv(st, u.home.u, u.home.v), high = cells.filter(e => lv(st, e.u, e.v) >= top); if (high.some(e => opp.some(o => canHit(e, o)))) return high }
    return cells;
  }
  const FLEE_AT = { 2: .22, 3: .35 }, FLANK = { 1: [5, 2], 2: [14, 6], 3: [22, 9] };
  function smartAct(st, u, steps) {
    const iq = u.iq | 0, opp = opponents(st, u), friends = st.units.filter(f => f.side === u.side && alive(f) && f !== u), W = EW();
    const reachMap = reach(st, u, u.move), all = [...reachMap.values()], fields = new Map(opp.map(o => [o, distField(st, o)]));
    const exposure = (e, except) => opp.reduce((n, o) => n + (o !== except && dist(o, e) <= (o.move || 4) + (o.range || 1) ? 1 : 0), 0);
    const est = (o, e) => { const raw = u.atk * heightMult(st, { u: e.u, v: e.v }, o) * (W && u.el ? W.mult(u.el, elOf(o)) : 1) * (SIDE[sideOf(o, e)] || 1); return Math.max(1, Math.round(raw) - (o.armor || 0) - Math.min(o.guard || 0, Math.round(raw) - 1)) };
    const canHit = (e, o) => dist(e, o) <= u.range && (u.range > 1 || Math.abs(lv(st, e.u, e.v) - lv(st, o.u, o.v)) <= (u.fly || o.fly ? 3 : 1));
    const cells = roleCells(st, u, all, canHit, opp);
    const move = e => { if (e.u === u.u && e.v === u.v) return; const path = pathTo(reachMap, e), pv = path[path.length - 2] || u; u.face = faceOf(pv, e); u.u = e.u; u.v = e.v; st.log.push(u.name + ' เดิน'); return walked(st, u, path, steps) };
    const hpF = u.hp / u.maxHp, fleeAt = FLEE_AT[Math.min(3, iq)] || 0;
    /* 1. almost dead and clever: get out of every foe's reach, then catch a breath */
    if (fleeAt && hpF < fleeAt && (u.fled || 0) < 3 && opp.length) {
      const near = e => Math.min(...opp.map(o => dist(o, e))), safe = e => near(e) * 2 + (kind(st, e.u, e.v) === 'cover' ? 2 : 0) + lv(st, e.u, e.v) * .5 - e.cost * .1 - exposure(e) * 1.5;
      let best = null; for (const e of cells) if (!best || safe(e) > safe(best)) best = e;
      if (best && near(best) >= near(u) + 2) {
        u.fled = (u.fled || 0) + 1; st.log.push(u.name + ' ถอยหนี'); if (move(best)) return steps;
        if (!opp.some(o => dist(o, u) <= (o.move || 4) + (o.range || 1))) { const g = Math.max(1, Math.round(u.maxHp * .1)), b = u.hp; u.hp = Math.min(u.maxHp, u.hp + g); st.log.push(u.name + ' พักฟื้น +' + (u.hp - b)); steps.push({ unit: u, type: 'heal', target: u, heal: u.hp - b }) }
        return steps;
      }
    }
    /* 2. how much do we want each foe? */
    const want = (o, e) => {
      const e1 = est(o, e), frac = o.hp / o.maxHp; let sc = 0;
      if (e1 >= o.hp) sc += 80;
      sc += (1 - frac) * (iq >= 2 ? 45 : 25);
      if (iq >= 2) { if (o.healer) sc += 50; if (o.range > 1) sc += 18; if (o === hero(st)) sc += o.hp <= e1 * 2 ? 70 : 10 }
      if (iq >= 3) sc += (o.atk || 0) * .6;
      if (W && u.el && iq >= 1) sc += (W.mult(u.el, elOf(o)) - 1) * 30;
      return sc - (o.armor || 0) * 2;
    };
    const guardWeak = iq >= 3 && hpF > .5 ? friends.filter(f => f.hp < f.maxHp * .5 || f.range > 1) : [];
    let pick = null;
    for (const o of opp) for (const e of cells) {
      if (!canHit(e, o)) continue;
      let sc = want(o, e) - e.cost * .1;
      if (u.role) { if (held(o)) sc += 30; const b = blowOff(st, u, e, o); if (b) sc += b < 0 ? 12 : 20 + 10 * b }
      if (iq >= 2) { sc -= exposure(e, o) * 2.5; if (kind(st, e.u, e.v) === 'cover') sc += 3; sc += (lv(st, e.u, e.v) - lv(st, o.u, o.v)) * 2.5 }
      /* v97.14 · flanking by intelligence: 1 takes the back when it is about as easy · 2 walks round for it · 3 even more (back ×1.2, side ×1.1) */
      { const sd = sideOf(o, e); sc += (FLANK[Math.min(3, iq)] || [0, 0])[sd === 'back' ? 0 : sd === 'side' ? 1 : 2] || 0; if (o.straps) sc += sd === 'front' ? -20 : 20 }
      if (iq >= 2 && u.range > 1) sc += Math.min(...opp.map(x => dist(x, e))) * 1.2;            // kite: stay as far from everyone as the range allows
      if (u.range > 1 && iq >= 2 && opp.some(x => x !== o && x.range <= 1 && dist(x, e) <= 1)) sc -= 8;
      for (const f of guardWeak) { const thr = opp.slice().sort((a, b) => dist(a, f) - dist(b, f))[0]; if (thr && dist(e, thr) + dist(e, f) <= dist(f, thr) + 1 && dist(e, thr) < dist(f, thr)) sc += 25 }   // stand between the weak friend and its attacker
      if (!pick || sc > pick.sc) pick = { o, e, sc };
    }
    if (pick) { if (move(pick.e)) return steps; st.cur = u; const at = strike(st, u, pick.o); steps.push({ unit: u, type: 'attack', target: pick.o, damage: at.damage, notes: at.notes, crit: at.crit, evaded: !!at.evaded, counter: at.counter || 0, fall: at.fall, knock: at.knock }); return steps }
    /* 3. nobody in reach: close in on the foe worth the most, keeping with the pack and out of crossfire */
    let tgt = null, bs = -1e9;
    for (const o of opp) { const f = fields.get(o), d = f.get(key(u.u, u.v)), sc = want(o, u) - (d === undefined ? 1e3 : d) * 3; if (sc > bs) { bs = sc; tgt = o } }
    if (!tgt) return steps;
    const f = fields.get(tgt), dOf = e => { const x = f.get(key(e.u, e.v)); return x === undefined ? 1e6 : x };
    let bestE = null, bestS = 1e9;
    for (const e of cells) { let sc = dOf(e) + e.cost * .05; if (iq >= 2) { sc += exposure(e) * 1.2; const near = friends.length ? Math.min(...friends.map(x => dist(x, e))) : 0; sc += near * .4 } if (sc < bestS) { bestS = sc; bestE = e } }
    if (bestE && move(bestE)) return steps;
    const inR = targets(st, u).sort((a, b) => want(b, u) - want(a, u))[0];
    if (inR) { st.cur = u; const at = strike(st, u, inR); steps.push({ unit: u, type: 'attack', target: inR, damage: at.damage, notes: at.notes, crit: at.crit, evaded: !!at.evaded, counter: at.counter || 0, fall: at.fall, knock: at.knock }) }
    /* v97.14 · a clever monster that only walked turns to face the nearest foe, so its back is not left open */
    else if (iq >= 2) { const n = opp.slice().sort((a, b) => dist(a, u) - dist(b, u))[0]; if (n) u.face = faceOf(u, n) }
    return steps;
  }
  /* v98.1799 · "หมาป่าตัวสุดท้าย" (Sigrid, part 2; full form part 5): with two foes or more beside her one swing reaches them all, each at `sweep` of her strength.
     Full form: a friend who stands beside her counts too, the swing also reaches the foes beside that friend. → the others the swing takes, or null */
  function sweepOf(st, a, t) {
    const L = a.side === 'hero' && learned(a).find(x => x.sweep); if (!L || dist(a, t) > 1) return null; const by = [a, ...(L.friend ? st.units.filter(f => f !== a && f.side === 'hero' && alive(f) && dist(f, a) <= 1) : [])];
    const others = opponents(st, a).filter(o => o !== t && alive(o) && by.some(b => dist(b, o) <= 1)); return others.length ? { others, part: L.sweep, name: L.name } : null;
  }
  /* v98.1801 · Ren: the first arrow of the fight, and the one he waited for (each counts once) */
  const firstShot = a => { if (a.side !== 'hero' || a.shotOnce) return 0; const L = learned(a).find(x => x.firstCrit); if (!L) return 0; a.shotOnce = 1; return L.firstCrit };
  const aimOf = a => { if (!a.aim) return 0; a.aim = 0; return learned(a).find(x => x.aim)?.aim || 0 };
  function strike(st, a, t) {
    st.actor = a; const back = sideOf(t, a) === 'back'; if (a.veil) unveil(st, a);
    const keep = { acted: st.acted, mp: st.mp, turn: st.turn, cur: st.cur };
    st.cur = a; st.acted = false; if (a.side === 'hero') st.turn = 'monster';   // let attack() resolve for this attacker
    const at = (() => { a.face = faceOf(a, t);
      if (st.cards && t.evade) { t.evade = 0; st.log.push(t.name + ' ก้าวหลบ ' + a.name + ' พลาด'); return { ok: true, damage: 0, target: t, notes: ['หลบ'], evaded: true } }
      if (st.cards && t.mirror && dist(a, t) > 1) { t.mirror = 0; const back = hurt(st, a, a.atk * 1.5); st.log.push(t.name + ' สะท้อนการโจมตีกลับ −' + back.damage); return { ok: true, damage: 0, target: t, notes: ['สะท้อน −' + back.damage], evaded: true, reflected: back.damage } }
      const amb = a.id !== 'hero' && a.ambush ? a.ambush : 1, sweep = st.cards ? sweepOf(st, a, t) : null, part = sweep ? sweep.part : 1; if (amb !== 1) a.ambush = 0;
      const crit = st.cards && (st.rng || Math.random)() < (a.side === 'monster' ? CRIT.monster : CRIT.ally + (a.critPlus || 0) + firstShot(a)), aim = st.cards ? aimOf(a) : 0, hm = st.cards ? heightMult(st, a, t) : 1, en = [], em = st.cards ? elMult(st, a.el, t, en) : 1, sm = sideMult(st, a, t, en), b4 = { guard: t.guard || 0, counter: t.counter }, r = st.cards ? hurt(st, t, a.atk * habitAtk(st, a, t) * amb * part * (1 + aim) * (a.kind === 'pumpkinBoss' && dist(a, t) > 1 ? .55 : 1) * hm * em * sm * weakMult(a) * (crit ? CRIT.mult : 1), aim ? { pierce: true } : undefined) : damageFor(st, a, t); if (aim) r.notes.push('รอจังหวะ +' + Math.round(aim * 100) + '%'); if (st.cards && r.damage > 0 && MON_STATUS[a.kind] && (a.kind !== 'pumpkinBoss' || dist(a, t) > 1)) inflict(st, t, MON_STATUS[a.kind][0], MON_STATUS[a.kind][1], r.notes); r.notes.push(...en); if (crit) r.notes.unshift('คริติคอล'); if (hm !== 1) r.notes.push(heightNote(hm)); if (!st.cards) t.hp = Math.max(t.immortal ? 1 : 0, t.hp - r.damage);
      st.log.push(a.name + ' ตี ' + t.name + ' −' + r.damage + (r.notes.length ? ' (' + r.notes.join(', ') + ')' : ''));
      habitStruck(st, a, t, b4, r);
      let swept; if (sweep) { swept = sweep.others.map(o => { if (o.evade) { o.evade = 0; return { target: o, damage: 0, notes: ['หลบ'] } } const no = [], h = hurt(st, o, a.atk * amb * part * heightMult(st, a, o) * elMult(st, a.el, o, no) * sideMult(st, a, o, no) * weakMult(a)); h.notes.push(...no); return { target: o, damage: h.damage, notes: h.notes } }); a._swept = swept; st.log.push(a.name + ' ' + sweep.name + ' ' + swept.map(x => x.target.name + ' −' + x.damage).join(' · ')) }
      let counter = 0; if (st.cards && t.counter && alive(t) && dist(a, t) <= 1) { t.counter = 0; counter = hurt(st, a, 12).damage; st.log.push(t.name + ' สวนกลับ −' + counter) }
      /* v94: heavy monsters (shove) knock a target standing at a ledge off it — down 2+ levels costs 5 HP per level */
      let fall = null; if (st.cards && a.shove && alive(t) && !t.fly && !isBig(st, t) && dist(a, t) <= 1 && st.levelAt) { const fu = t.u, fv = t.v, du = Math.sign(t.u - a.u), dv = du ? 0 : Math.sign(t.v - a.v), nu = t.u + du, nv = t.v + dv; if (free(st, nu, nv, t) && lv(st, fu, fv) - lv(st, nu, nv) >= 2) { const drop = lv(st, fu, fv) - lv(st, nu, nv), fd = Math.min(t.hp - floorOf(t), Math.round(5 * drop)); t.u = nu; t.v = nv; t.hp -= fd; fall = { from: { u: fu, v: fv }, drop, damage: fd }; r.notes.push('ผลักตก ' + drop + ' ระดับ −' + fd); st.log.push(a.name + ' ผลัก ' + t.name + ' ตกลงไป −' + fd) } }
      /* v98.1323 · monsters that knock the target back (n cells · bumps when blocked) or drag it in (−1) — MON_PUSH */
      let knock = null; const kn = st.cards && MON_PUSH[a.kind]; if (kn && alive(t) && r.damage > 0 && !t.fly && !fall) { const from = { u: t.u, v: t.v }, o = {};
        if (kn < 0) { if (shove(st, t, a, -1)) knock = { from, pull: true } } else { let k = 0; for (; k < kn; k++) { const sv = shove(st, t, a, 1); if (sv) continue; if (sv === false || !t.brace) bump(st, t, o); break }   /* v98.1645 · nailed to the ground: no push and no collision */
          if (k || o.bump) knock = { from, bump: o.bump ? o.bump.damage : 0 } }
        if (knock) { r.notes.push(knock.pull ? 'ถูกลากเข้า' : knock.bump ? 'กระเด็นชน −' + knock.bump : 'กระเด็น'); st.log.push(t.name + (knock.pull ? ' ถูกลากเข้าหา ' : ' กระเด็นจาก ') + a.name) } }
      if (st.cards && MON_DRAIN[a.kind] && r.damage > 0 && alive(a)) { const b0 = a.hp; a.hp = Math.min(a.maxHp, a.hp + MON_DRAIN[a.kind]); if (a.hp > b0) r.notes.push('ดูดเลือด +' + (a.hp - b0)) }
      if (st.cards && t.thorns && a.side === 'monster' && dist(a, t) <= 1) { const th = hurt(st, a, t.thorns.dmg); r.notes.push('โดนหนามเสื้อ −' + th.damage); if (--t.thorns.n <= 0) t.thorns = null }
      if (st.cards && MON_THORN[t.kind] && a.side === 'hero' && dist(a, t) <= 1 && r.damage > 0) { const th = hurt(st, a, MON_THORN[t.kind]); r.notes.push('โดนหนาม −' + th.damage); st.log.push(a.name + ' โดนหนาม −' + th.damage) }
      return { ok: true, damage: r.damage, target: t, notes: r.notes, crit, counter, fall, knock, ...(swept ? { swept } : {}) } })();
    st.acted = keep.acted; st.mp = keep.mp; st.turn = keep.turn; st.cur = keep.cur; if (at.damage > 0) vanish(st, a, back, true); checkOutcome(st);
    return at;
  }
  /* companion signature skills (from the old SIGNATURE cards), ordered by the player for 1 crystal, then a cooldown of 3 player turns */
  /* look = the skill's own picture (js/vfx-ally-gl.js) · fx stays the weapon: its element and its hit sound */
  const ALLY_SKILL = {
    bram: { id: 'wall', name: 'กำแพงโล่', guard: 14, near: 8, fx: 'shield' },
    luna: { id: 'frost', name: 'หอกน้ำแข็ง', range: 4, dmg: 13, stun: 1, fx: 'ice' },
    kier: { id: 'whirl', name: 'ดาบหมุน', range: 1, dmg: 14, aoe: 'self', fx: 'wind' },
    mil: { id: 'twin', name: 'สองคมต่อเนื่อง', range: 1, dmg: 10, hits: 2, fx: 'knife', look: 'allyTwin' },
    /* v92.17 recruits from the inn and the village */
    sigrid: { id: 'cleave', name: 'ผ่าขวานหนัก', range: 1, dmg: 22, push: 1, fx: 'blunt', look: 'allyAxe' },
    ren: { id: 'aimed', name: 'ธนูเล็งจุดตาย', range: 5, dmg: 22, fx: 'arrow', look: 'allyAim' },
    olwen: { id: 'flame', name: 'ระเบิดไฟนิรันดร์', range: 4, dmg: 14, aoe: 'splash', fx: 'fire' },
    nadia: { id: 'backstab', name: 'แทงเงา', range: 1, dmg: 26, fx: 'knife', look: 'allyShade' },
    orla: { id: 'mendAll', name: 'พรแห่งผืนดิน', healAll: 15, fx: 'heal' },
    berg: { id: 'snare', name: 'ลูกดอกตรึง', range: 4, dmg: 12, stun: 1, fx: 'arrow', look: 'allySnare' },
    /* v98.1019 · the OTHER sibling (key 'sib') fights with the signature the lead does not use — set per battle by setSignature(level, leadIsFemale) */
    get sib() {
      if (!SIG.level) return undefined;
      if (SIG.femaleLead) return SIG.level >= 2 ? { id: 'sigHeavyM', name: 'ฟันทลายแนว', range: 1, dmg: 20, aoe: 'splash', fx: 'sigHeavyM' } : { id: 'sigLightM', name: 'ก้าวแหวกแนว', range: 1, dmg: 20, fx: 'sigLightM' };
      return SIG.level >= 2 ? { id: 'sigHeavyF', name: 'คลื่นเวทตรึงศัตรู', range: 4, dmg: 15, aoe: 'splash', status: ['shock', .5], fx: 'sigHeavyF' } : { id: 'sigLightF', name: 'ศรเวทตามติด', range: 4, dmg: 14, status: ['weak', .7], fx: 'sigLightF' };
    }
  };
  /* v98.1779 · what a companion's own quest unlocks, one thing per part (standard approved 31 Dec 2026 02:08, numbers too). unit.learn = the ids he has (js/progression.js allyLearned) ·
     start = a status at the opening of the fight · the others are extra skills: same crystal, same shared cooldown as his first one, so one is chosen */
  const LEARN = {
    bram: {
      count: { id: 'count', name: 'นับให้ครบ', start: true, near: 4, desc: 'เริ่มศึก คนที่ยืนติดบรัมได้เกราะ 4' },
      calm: { id: 'calm', name: 'วางลงก่อน', range: 2, calm: true, status: ['weak', 1], fx: 'shield', desc: 'ศัตรู 1 ตัวในระยะ 2 ช่องอ่อนแรงแน่นอน' },
      gate: { id: 'gate', name: 'ประตูไม่ปิด', shelter: true, cut: .3, fx: 'shield', desc: 'ยืนอยู่กับที่ 1 รอบ รับดาเมจแทนคนที่ยืนติดเขา ดาเมจลดลง 30%' },
      /* v98.1797 · the full form (part 5, nobody was ever left behind): takes the place of 'gate' */
      gateFull: { id: 'gate', name: 'ประตูไม่ปิด', shelter: true, cut: .3, rounds: 2, wall: true, over: 'gate', fx: 'shield', desc: 'ยืนอยู่กับที่ 2 รอบ รับดาเมจแทนคนที่ยืนติดเขา ดาเมจลดลง 30% · ศัตรูเดินผ่านช่องข้างตัวเขาไม่ได้' }
    },
    /* v98.1798 · Kier (numbers approved 31 Dec 2026, https://claude.ai/artifact/7LwQsHP2TE4bqu6DmdWrS4) */
    kier: {
      lead: { id: 'lead', name: 'นำทาง', start: true, step: 1, brace: 8, desc: 'รอบแรก คุณเดินได้เพิ่ม 1 ช่อง · คุณกับเคียร์ได้ป้องกัน 8' },
      norest: { id: 'norest', name: 'ไม่รอใคร', passive: true, after: 2, part: .8, desc: 'เมื่อเคียร์ล้มศัตรู เขาเดินต่อได้ 2 ช่องแล้วตีอีกครั้งที่ 80% · รอบละครั้ง' },
      verse: { id: 'verse', name: 'สวดหนึ่งวรรค', mend: 18, near: 2, fx: 'heal', desc: 'ฟื้น HP 18 ให้เพื่อนที่เจ็บที่สุดในระยะ 2 ช่อง' },
      norestFull: { id: 'norest', name: 'ไม่รอใคร', passive: true, after: 2, part: .8, pull: 1, over: 'norest', desc: 'เมื่อเคียร์ล้มศัตรู เขาเดินต่อได้ 2 ช่องแล้วตีอีกครั้งที่ 80% · รอบละครั้ง · คนที่ยืนติดเขาได้เดินตามอีก 1 ช่อง' }
    },
    /* v98.1799 · Sigrid (numbers approved 31 Dec 2026, the same table) */
    sigrid: {
      seven: { id: 'seven', name: 'เหรียญเจ็ดกอง', start: true, all: 3, desc: 'เริ่มศึก ทุกคนได้ป้องกัน 3' },
      last: { id: 'last', name: 'หมาป่าตัวสุดท้าย', passive: true, sweep: .7, desc: 'มีศัตรูติดตัว 2 ตัวขึ้นไป ซิกริดฟันโดนทุกตัวที่ติด แรง 70%' },
      prayer: { id: 'prayer', name: 'บทที่สวดจบ', cleanse: true, near: 2, ward: 5, fx: 'heal', desc: 'เพื่อนในระยะ 2 ช่องหายสถานะร้าย และได้ป้องกัน 5' },
      lastFull: { id: 'last', name: 'หมาป่าตัวสุดท้าย', passive: true, sweep: .7, friend: 1, over: 'last', desc: 'ซิกริดฟันโดนศัตรูทุกตัวที่ติดเธอและติดเพื่อนที่ยืนข้างเธอ แรง 70% เมื่อโดนได้ 2 ตัวขึ้นไป' }
    },
    /* v98.1801 · Ren and Berg (numbers approved 31 Dec 2026, the same table) */
    ren: {
      first: { id: 'first', name: 'นัดแรก', passive: true, firstCrit: .4, desc: 'ลูกธนูดอกแรกของศึก โอกาสคริติคอล +40%' },
      wait: { id: 'wait', name: 'รอจังหวะ', passive: true, aim: .45, desc: 'ตาไหนเรนไม่ขยับ ดอกถัดไปแรงขึ้น 45% และทะลุเกราะ' },
      read: { id: 'read', name: 'อ่านรอย', range: 5, track: .3, fx: 'arrow', desc: 'ศัตรู 1 ตัวในระยะ 5 ช่อง โดนทุกคนแรงขึ้น 30% 1 รอบ' },
      waitFull: { id: 'wait', name: 'รอจังหวะ', passive: true, aim: .45, watch: .6, over: 'wait', desc: 'ตาไหนเรนไม่ขยับ ดอกถัดไปแรงขึ้น 45% และทะลุเกราะ · ระหว่างรอ ยิงสวนศัตรูตัวแรกที่เดินเข้าระยะ แรง 60%' }
    },
    /* v98.1802 · Luna (numbers approved 31 Dec 2026, the same table) · foresee = foeRead() tells what the strongest foe is about to do (js/battle-danger.js shows it) */
    luna: {
      circuit: { id: 'circuit', name: 'อ่านวงจร', passive: true, foresee: true, desc: 'เห็นล่วงหน้าว่าศัตรูตัวที่แรงที่สุดจะเดินไปไหน และจะตีใคร' },
      glow: { id: 'glow', name: 'แสงจากหน้ากระดาษ', range: 4, dmg: 12, aoe: 'splash', status: ['silence', 1], fx: 'holy', desc: 'ศัตรู 1 ตัวในระยะ 4 ช่อง −12 และใบ้ · ตัวที่ติดกันโดนด้วย' },
      flip: { id: 'flip', name: 'หน้าที่สลับ', range: 4, flip: true, fx: 'arcane', desc: 'ศัตรู 1 ตัวในระยะ 4 ช่อง หันหลังให้เรา' },
      circuitFull: { id: 'circuit', name: 'อ่านวงจร', foresee: true, cancel: 2, over: 'circuit', fx: 'arcane', desc: 'เห็นล่วงหน้าว่าศัตรูตัวที่แรงที่สุดจะทำอะไร · กดเพื่อยกเลิกสิ่งที่มันจะทำในตาถัดไป ได้ศึกละ 2 ครั้ง' }
    },
    /* v98.1806 · Mil (numbers approved 31 Dec 2026, the same table) · copy = the last skill a friend used, at that part of its strength (st.noted, js/flat-battle.js noted) · hush = the strongest foe's first blow */
    mil: {
      noted: { id: 'noted', name: 'จดไว้แล้ว', copy: .9, fx: 'knife', desc: 'ใช้ท่าพิเศษล่าสุดของเพื่อนซ้ำ แรง 90% · ถ้ายังไม่มีใครใช้ท่า จะใช้การ์ดโจมตีล่าสุดของคุณแทน' },
      tale: { id: 'tale', name: 'เรื่องเล่าเกินจริง', start: true, hush: .5, desc: 'ศัตรูที่แรงที่สุดตีครั้งแรกเบาลง 50%' },
      watch: { id: 'watch', name: 'คนเฝ้าประตู', pair: 12, fx: 'shield', desc: 'มิลกับเพื่อนที่ยืนติดกัน 1 คน (คนที่เจ็บที่สุด) ได้ป้องกัน 12' },
      notedFull: { id: 'noted', name: 'จดไว้แล้ว', copy: .9, first: 1, over: 'noted', fx: 'knife', desc: 'ใช้ท่าพิเศษล่าสุดของเพื่อนซ้ำ · ครั้งแรกของศึกแรงเท่าต้นฉบับ ครั้งต่อไป 90%' }
    },
    /* v98.1805 · Orla (numbers approved 31 Dec 2026, the same table) · vial and lift happen by themselves (care), once a fight each · act = the lifted one is next to act */
    orla: {
      vial: { id: 'vial', name: 'ยาขวดสุดท้าย', passive: true, vial: 8, under: .3, desc: 'คนแรกในทีมที่ HP ต่ำกว่า 30% ฟื้น HP 8 ทันที · ศึกละครั้ง' },
      lift: { id: 'lift', name: 'ไม่ทิ้งใคร', passive: true, lift: .3, desc: 'คนแรกในทีมที่ล้ม ออร์ลาพยุงให้ลุกขึ้นด้วย HP 30% · ศึกละครั้ง · ออร์ลาต้องยังยืนอยู่' },
      fever: { id: 'fever', name: 'รู้ที่มาของไข้', purge: true, near: 3, fx: 'heal', desc: 'เพื่อนในระยะ 3 ช่องหายสถานะร้ายทั้งหมด และไม่ติดอีก 1 รอบ' },
      liftFull: { id: 'lift', name: 'ไม่ทิ้งใคร', passive: true, lift: .3, act: 1, over: 'lift', desc: 'คนแรกในทีมที่ล้ม ออร์ลาพยุงให้ลุกขึ้นด้วย HP 30% และได้ลงมือทันที · ศึกละครั้ง · ออร์ลาต้องยังยืนอยู่' }
    },
    /* v98.1804 · Olwen (numbers approved 31 Dec 2026, the same table) · ember = the ground his fire blast leaves burning for `rounds`, whoever begins a turn on it loses `hot` · safe = not us */
    olwen: {
      fourth: { id: 'fourth', name: 'เล่าครั้งที่สี่', start: true, sap: 1, desc: 'เริ่มศึก ศัตรูตัวที่ใกล้โอลเวนที่สุดอ่อนแรง 1 รอบ' },
      word: { id: 'word', name: 'คำที่คนฟัง', near: 2, boost: .2, fx: 'fire', desc: 'เพื่อนในระยะ 2 ช่องตีแรงขึ้น 20% 1 รอบ' },
      ember: { id: 'ember', name: 'ไฟไม่ยอมดับ', passive: true, plus: 5, hot: 10, rounds: 2, desc: 'ระเบิดไฟของโอลเวนแรงขึ้น 5 และทิ้งไฟไว้บนพื้น 2 รอบ ใครเริ่มตาบนไฟเสีย HP 10 รวมถึงฝ่ายเราด้วย' },
      emberFull: { id: 'ember', name: 'ไฟไม่ยอมดับ', passive: true, plus: 5, hot: 10, rounds: 2, safe: 1, over: 'ember', desc: 'ระเบิดไฟของโอลเวนแรงขึ้น 5 และทิ้งไฟไว้บนพื้น 2 รอบ ศัตรูที่เริ่มตาบนไฟเสีย HP 10 · ไฟไม่ไหม้ฝ่ายเรา' }
    },
    /* v98.1803 · Nadia (numbers approved 31 Dec 2026, the same table) · veil = no foe can aim at her */
    nadia: {
      box: { id: 'box', name: 'ไม่เปิดกล่อง', start: true, hide: 1, desc: 'เริ่มศึก ศัตรูเล็งนาเดียไม่ได้จนกว่าเธอจะลงมือครั้งแรก ไม่เกิน 1 รอบ' },
      vanish: { id: 'vanish', name: 'หายตัว', passive: true, veil: 1, desc: 'แทงจากข้างหลังสำเร็จ ศัตรูเล็งเธอไม่ได้ 1 รอบ' },
      trust: { id: 'trust', name: 'เชื่อก่อนถาม', swap: 4, fx: 'wind', desc: 'สลับที่กับเพื่อนที่โดนล้อมที่สุดในระยะ 4 ช่อง' },
      vanishFull: { id: 'vanish', name: 'หายตัว', passive: true, veil: 1, friend: 1, over: 'vanish', desc: 'แทงจากข้างหลังสำเร็จ ศัตรูเล็งเธอและเพื่อนที่ยืนติดเธอไม่ได้ 1 รอบ' }
    },
    berg: {
      back: { id: 'back', name: 'รู้ทางกลับ', start: true, ease: 2, desc: '2 รอบแรก พื้นเดินยากไม่ทำให้ทีมช้าลง' },
      trap: { id: 'trap', name: 'วางกับดัก', trap: 3, max: 1, dmg: 16, fx: 'earth', desc: 'วางในระยะ 3 ช่อง บนทางที่ศัตรูจะเดินมา ใครเหยียบโดน 16 และหยุด 1 ตา · มีได้ 1 อัน พวกเราเดินข้ามไม่ได้' },
      scent: { id: 'scent', name: 'กลิ่นฝูง', scare: 3, sapAll: 1, fx: 'wind', desc: 'ศัตรูทุกตัวในระยะ 3 ช่องถอยออกไป 1 ช่อง และอ่อนแรง' },
      trapFull: { id: 'trap', name: 'วางกับดัก', trap: 3, max: 2, pass: 1, dmg: 16, over: 'trap', fx: 'earth', desc: 'วางในระยะ 3 ช่อง บนทางที่ศัตรูจะเดินมา ใครเหยียบโดน 16 และหยุด 1 ตา · มีได้ 2 อัน พวกเราเดินข้ามได้' }
    }
  };
  /* v98.1796 · the dark side of a bond (approved 31 Dec 2026, https://claude.ai/artifact/D8W8MVRJpEZwtRAok7JjsC): a strong thing a companion does when he no longer trusts the lead. unit.dark = { stage 1–3, left: uses until the bond falls } (js/bond.js dark).
     cut / out = damage taken behind / outside the door · self = the share of his own max HP it costs · n = rounds · lock = nobody outside may step in. Once a fight, one crystal. Stage 3: he also refuses one order in four. */
  const DARK = {
    bram: { id: 'shut', name: 'ปิดประตู', dark: true, near: 2, fx: 'shield', stages: [
      { dmg: 14, cut: .5, n: 1, out: 0, self: .1 },
      { dmg: 14, cut: .5, n: 1, out: .25, self: .1, stun: 1 },
      { dmg: 24, cut: .65, n: 2, out: .5, self: .2, stun: 1, lock: true }],
      desc: (S, pc) => `ศัตรูในระยะ 2 ช่อง −${S.dmg}${S.stun ? ' และหยุด 1 เทิร์น' : ''} · บรัมกับคนที่ยืนติดเขาโดนเบาลง ${pc(S.cut)} ${S.n} รอบ · ใช้ได้ศึกละครั้ง`,
      cost: (S, pc) => `HP บรัม −${pc(S.self)}` + (S.out ? ` · คนนอกประตูโดนแรงขึ้น ${pc(S.out)}${S.lock ? ' และเข้ามาไม่ได้' : ''}` : '') },
    /* v98.1798 · chain = how many foes at most: each next one only if the one before fell · vuln / out = damage he / the others take more, for one round */
    kier: { id: 'dash', name: 'ไม่หันกลับ', dark: true, dash: 5, fx: 'sword', stages: [
      { dmg: 32, chain: 1, self: .1 },
      { dmg: 38, chain: 2, self: .1, vuln: .5 },
      { dmg: 46, chain: 3, self: .2, vuln: .5, out: .25 }],
      desc: (S, pc) => `พุ่งไปหาศัตรู 1 ตัวในระยะ 5 ช่อง −${S.dmg}${S.chain > 1 ? ' · ถ้าล้ม พุ่งต่อได้อีก ' + (S.chain - 1) + ' ตัว' : ''} · ใช้ได้ศึกละครั้ง`,
      cost: (S, pc) => `HP เคียร์ −${pc(S.self)}` + (S.vuln ? ` · เคียร์โดนแรงขึ้น ${pc(S.vuln)} 1 รอบ` : '') + (S.out ? ` · เพื่อนทุกคนโดนแรงขึ้น ${pc(S.out)} 1 รอบ` : '') },
    /* v98.1799 · near = the swing's reach · hurt = what a friend beside her takes (never the last HP) */
    sigrid: { id: 'alone', name: 'ไม่ต้องมีใคร', dark: true, swing: 2, fx: 'blunt', stages: [
      { dmg: 22, self: .1 },
      { dmg: 32, self: .1, hurt: 6 },
      { dmg: 30, self: .2, hurt: 12, stun: 1 }],
      desc: (S, pc) => `เหวี่ยงขวานรอบตัว ศัตรูทุกตัวในระยะ 2 ช่อง −${S.dmg}${S.stun ? ' และหยุด 1 เทิร์น' : ''} · ใช้ได้ศึกละครั้ง`,
      cost: (S, pc) => `HP ซิกริด −${pc(S.self)}` + (S.hurt ? ` · คนที่ยืนติดเธอโดน ${S.hurt}` : '') },
    /* v98.1801 · shot = how far · chain, vuln, out as Kier's */
    ren: { id: 'shoot', name: 'ยิงก่อนถาม', dark: true, fx: 'arrow', look: 'allyAim', stages: [
      { shot: 6, dmg: 40, chain: 1, self: .1 },
      { shot: 6, dmg: 40, chain: 2, self: .1, vuln: .5 },
      { shot: 7, dmg: 52, chain: 2, self: .2, vuln: .5, out: .25 }],
      desc: (S, pc) => `ยิงศัตรู 1 ตัวในระยะ ${S.shot} ช่อง −${S.dmg}${S.chain > 1 ? ' · ถ้าล้ม ยิงต่ออีก 1 ตัว' : ''} · ใช้ได้ศึกละครั้ง`,
      cost: (S, pc) => `HP เรน −${pc(S.self)}` + (S.vuln ? ` · เรนโดนแรงขึ้น ${pc(S.vuln)} 1 รอบ` : '') + (S.out ? ` · เพื่อนทุกคนโดนแรงขึ้น ${pc(S.out)} 1 รอบ` : '') },
    /* v98.1802 · burst = how far the page reaches: the foe you point at and whoever stands beside it · drain = what it takes from the lead's stamina */
    luna: { id: 'forbid', name: 'หน้าต้องห้าม', dark: true, fx: 'arcane', stages: [
      { burst: 4, dmg: 20, self: .1, drain: 10 },
      { burst: 4, dmg: 22, self: .1, drain: 20, stun: 1 },
      { burst: 5, dmg: 30, self: .2, drain: 30, stun: 1 }],
      desc: (S, pc) => `วงจรระเบิดใส่ศัตรู 1 ตัวในระยะ ${S.burst} ช่อง และตัวที่ติดกัน −${S.dmg}${S.stun ? ' และหยุด 1 เทิร์น' : ''} · ใช้ได้ศึกละครั้ง`,
      cost: (S, pc) => `HP ลูน่า −${pc(S.self)} · แรงของคุณ −${S.drain}` },
    /* v98.1806 · dash and chain as Kier's · drain = what it takes from the lead's stamina, as Luna's */
    mil: { id: 'finish', name: 'แต่งให้จบสวย', dark: true, fx: 'sword', stages: [
      { dash: 3, dmg: 40, chain: 1, self: .1 },
      { dash: 3, dmg: 54, chain: 1, self: .1, drain: 15 },
      { dash: 4, dmg: 48, chain: 2, self: .2, drain: 30 }],
      desc: (S, pc) => `แย่งบทพระเอก ฟันศัตรู 1 ตัวในระยะ ${S.dash} ช่อง −${S.dmg}${S.chain > 1 ? ' · ถ้าล้ม ฟันต่ออีก 1 ตัว' : ''} · ใช้ได้ศึกละครั้ง`,
      cost: (S, pc) => `HP มิล −${pc(S.self)}` + (S.drain ? ` · แรงของคุณ −${S.drain}` : '') },
    /* v98.1805 · give = what everybody but her gets back · vuln as Kier's */
    orla: { id: 'takeon', name: 'รับไว้เอง', dark: true, fx: 'heal', stages: [
      { give: 16, self: .2 },
      { give: 26, self: .25, vuln: .25 },
      { give: 40, self: .4, vuln: .5 }],
      desc: (S, pc) => `ทุกคนยกเว้นออร์ลาฟื้น HP ${S.give} · ใช้ได้ศึกละครั้ง`,
      cost: (S, pc) => `HP ออร์ลา −${pc(S.self)}` + (S.vuln ? ` · ออร์ลาโดนแรงขึ้น ${pc(S.vuln)} 1 รอบ` : '') },
    /* v98.1804 · blaze = how far he throws it · r = how wide it opens · burn = what a friend inside the circle loses */
    olwen: { id: 'overfire', name: 'ไฟเกินกำลัง', dark: true, fx: 'fire', stages: [
      { blaze: 4, r: 1, dmg: 28, self: .1 },
      { blaze: 4, r: 2, dmg: 22, self: .1, burn: 6 },
      { blaze: 5, r: 2, dmg: 34, self: .2, burn: 12 }],
      desc: (S, pc) => `ไฟระเบิดใส่ศัตรูในระยะ ${S.blaze} ช่อง กว้างรอบเป้า ${S.r} ช่อง −${S.dmg} · ใช้ได้ศึกละครั้ง`,
      cost: (S, pc) => `HP โอลเวน −${pc(S.self)}` + (S.burn ? ` · เพื่อนที่ยืนในวงไฟ −${S.burn}` : '') },
    /* v98.1803 · way = how far she can be from the back she stabs · out = what all her friends take more, for one round */
    nadia: { id: 'myway', name: 'ทางของข้าเอง', dark: true, fx: 'knife', look: 'allyShade', stages: [
      { way: 8, dmg: 46, chain: 1, self: .1 },
      { way: 8, dmg: 46, chain: 2, self: .1, out: .15 },
      { way: 8, dmg: 56, chain: 2, self: .2, out: .3 }],
      desc: (S, pc) => `โผล่ไปแทงข้างหลังศัตรู 1 ตัวในระยะ ${S.way} ช่อง −${S.dmg}${S.chain > 1 ? ' · ถ้าล้ม แทงต่ออีก 1 ตัว' : ''} · ใช้ได้ศึกละครั้ง`,
      cost: (S, pc) => `HP นาเดีย −${pc(S.self)}` + (S.out ? ` · เพื่อนทุกคนโดนแรงขึ้น ${pc(S.out)} 1 รอบ` : '') },
    /* lure = every foe this near comes to him, into the traps round his feet */
    berg: { id: 'bait', name: 'เหยื่อล่อ', dark: true, lure: 3, stun: 1, fx: 'earth', stages: [
      { dmg: 8, self: .1 },
      { dmg: 12, self: .15, vuln: .25 },
      { dmg: 18, self: .25, vuln: .5 }],
      desc: (S, pc) => `ศัตรูทุกตัวในระยะ 3 ช่องวิ่งเข้ากับดักรอบตัวเบิร์ก −${S.dmg} และหยุด 1 เทิร์น · ใช้ได้ศึกละครั้ง`,
      cost: (S, pc) => `HP เบิร์ก −${pc(S.self)}` + (S.vuln ? ` · เบิร์กโดนแรงขึ้น ${pc(S.vuln)} 1 รอบ` : '') }
  }, REFUSE = .25;
  function darkOf(a) {
    const D = DARK[a?.key], S = D?.stages[(a.dark?.stage | 0) - 1]; if (!S) return null; const pc = x => Math.round(x * 100) + '%', left = a.dark.left || 0;
    return { ...D, ...S, desc: D.desc(S, pc), cost: D.cost(S, pc), warn: a.dark.warn || (left > 1 ? `ใช้อีก ${left} ครั้ง ความสัมพันธ์จะลด` : 'ใช้ครั้งนี้ ความสัมพันธ์จะลด') };
  }
  const learned = a => { const L = (a?.learn || []).map(id => LEARN[a.key]?.[id]).filter(Boolean); return L.filter(x => !L.some(y => y.over && y !== x && y.over === x.id)) };
  const skillsOf = a => [ALLY_SKILL[a?.key], ...learned(a).filter(x => !x.start && !x.passive), darkOf(a)].filter(Boolean);
  const skillOf = (a, id) => id ? skillsOf(a).find(x => x.id === id) : ALLY_SKILL[a?.key];
  /* v98.1812 · a skill given by a quest rests on its own clock, the signature skill (and the dark move) on theirs (approved 1 Jan 2027) */
  const isLearned = (a, sk) => !!sk && !sk.dark && learned(a).some(x => x.id === sk.id), restOf = (a, sk) => (isLearned(a, sk) ? a.cdL : a.cd) || 0;
  const openLearned = st => { for (const a of allies(st)) if (!alive(a)) a.wasDown = 1; for (const a of allies(st)) for (const x of learned(a)) if (x.start && alive(a)) if (x.hide) { a.veil = { n: x.hide, first: 1 }; st.log.push(a.name + ': “' + x.name + '”') } else if (x.sap) { const o = opponents(st, a).filter(alive).sort((p, q) => dist(p, a) - dist(q, a) || p.hp - q.hp)[0]; if (o) { (o.sts ||= {}).weak = STATUS.weak.turns; st.log.push(a.name + ': “' + x.name + '” ' + o.name + ' อ่อนแรง') } } else if (x.hush) { const o = strongest(st); if (o) { o.hushed = x.hush; st.log.push(a.name + ': “' + x.name + '” ' + o.name + ' ลังเล') } } else if (x.ease) { st.ease = x.ease; st.log.push(a.name + ': “' + x.name + '”') } else if (x.all) { for (const f of st.units) if (f.side === 'hero' && alive(f)) f.guard = Math.max(f.guard || 0, x.all); st.log.push(a.name + ': “' + x.name + '”') } else if (x.step) { st.mp += x.step; if (x.brace) for (const f of [a, hero(st)]) f.guard = Math.max(f.guard || 0, x.brace); st.log.push(a.name + ': “' + x.name + '”') } else for (const f of st.units) if (f !== a && f.side === 'hero' && alive(f) && dist(f, a) <= 1) f.guard = Math.max(f.guard || 0, x.near) };
  const SIG = { level: 0, femaleLead: false };
  const setSignature = (level, femaleLead) => { SIG.level = Math.max(0, Math.min(2, level | 0)); SIG.femaleLead = !!femaleLead };
  const SKILL_CD = 3;
  /* v98.1798 · a companion dashes to a foe: the nearest free cell beside it that can be walked to within `n` steps · null = no way */
  function dashSpot(st, a, t, n) { const u0 = a.u, v0 = a.v, r = reach(st, a, n); let b = null; for (const e of r.values()) { if (b && e.cost >= b.cost) continue; a.u = e.u; a.v = e.v; const ok = dist(a, t) <= 1 && meleeOk(st, a, t); a.u = u0; a.v = v0; if (ok) b = e } return b && { to: b, path: pathTo(r, b) } }
  const dashTo = (st, a, n, walk) => { const L = opponents(st, a).filter(o => alive(o) && dist(o, a) <= n && dashSpot(st, a, o, walk)).sort((x, y) => dist(x, a) - dist(y, a) || x.hp - y.hp); return L.find(o => o.id === st.target) || L[0] || null };
  function dashHit(st, a, t, dmg, walk) { const S = dashSpot(st, a, t, walk), path = S.to.cost > 0 ? S.path : []; a.u = S.to.u; a.v = S.to.v; a.face = faceOf(a, t); const h = hurt(st, t, dmg); return { target: t, path, damage: h.damage, notes: h.notes } }
  const mendWho = (st, a, n) => st.units.filter(f => f.side === 'hero' && f !== a && alive(f) && f.hp < f.maxHp && dist(f, a) <= n).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0] || null;
  const friendsIn = (st, a, n) => st.units.filter(f => f.side === 'hero' && f !== a && alive(f) && dist(f, a) <= n);
  /* v98.1801 · Ren and Berg */
  const shotAt = (st, a, n) => { const L = opponents(st, a).filter(o => alive(o) && dist(o, a) <= n).sort((x, y) => dist(x, a) - dist(y, a) || x.hp - y.hp); return L.find(o => o.id === st.target) || L[0] || null };
  /* where Berg lays the trap: on the way of the foe you point at (else the nearest one) to the nearest of us (or, when that way is out of his reach, to himself) */
  function trapSpot(st, a, sk) {
    const us = st.units.filter(x => x.side === 'hero' && alive(x)), L = opponents(st, a).filter(o => alive(o) && !o.fly && !o.passive).sort((x, y) => (y.id === st.target) - (x.id === st.target) || dist(x, a) - dist(y, a));
    for (const o of L) for (const goal of new Set([us.slice().sort((x, y) => dist(x, o) - dist(y, o))[0], a])) { const f = distField(st, goal); let c = { u: o.u, v: o.v }, d = f.get(key(c.u, c.v));
      for (let i = 0; i < 40 && d > 0; i++) { let n = null; for (const [du, dv] of DIRS) { const x = f.get(key(c.u + du, c.v + dv)); if (x !== undefined && x < d) { d = x; n = { u: c.u + du, v: c.v + dv } } } if (!n) break; c = n; if (dist(c, a) <= sk.trap && free(st, c.u, c.v, null) && !st.tiles?.[c.u + ',' + c.v]) return c } }
    return null;
  }
  /* v98.1804 · "ไฟไม่ยอมดับ" (Olwen): the cells his blast covered go on burning; other things on the ground (a trap, a pillar) stay */
  const leaveFire = (st, c, E) => { const L = []; for (const [du, dv] of [[0, 0], ...DIRS]) { const u = c.u + du, v = c.v + dv, T = tileAt(st, u, v); if (T && T.k !== 'fire') continue; if (setTile(st, u, v, 'fire', E.rounds)) { Object.assign(st.tiles[u + ',' + v], { hot: E.hot, safe: E.safe || 0 }); L.push({ u, v, k: 'fire' }) } } return L };
  /* v98.1803 · where Nadia comes out: a free cell beside the foe, its back first, then its side */
  function waySpot(st, a, t) { const u0 = a.u, v0 = a.v, R = { back: 0, side: 10, front: 20 }; let b = null; for (let du = -4; du <= 4; du++) for (let dv = -4; dv <= 4; dv++) { a.u = t.u + du; a.v = t.v + dv; if (dist(a, t) !== 1 || !free(st, a.u, a.v, a) || !meleeOk(st, a, t)) continue; const side = sideOf(t, a), sc = R[side] + (Math.abs(a.u - u0) + Math.abs(a.v - v0)) / 100 + (warned(st, a.u, a.v) ? 5 : 0); if (!b || sc < b.sc) b = { u: a.u, v: a.v, side, sc } } a.u = u0; a.v = v0; return b }
  const wayTo = (st, a, n) => { const L = opponents(st, a).filter(o => alive(o) && dist(o, a) <= n && waySpot(st, a, o)).sort((x, y) => dist(x, a) - dist(y, a) || x.hp - y.hp); return L.find(o => o.id === st.target) || L[0] || null };
  function wayHit(st, a, t, dmg, own) { const s = waySpot(st, a, t), from = { u: a.u, v: a.v }; unveil(st, a); a.u = s.u; a.v = s.v; a.face = faceOf(a, t); const h = hurt(st, t, dmg), veiled = h.damage > 0 && vanish(st, a, s.side === 'back', own); return { target: t, from, to: { u: s.u, v: s.v }, side: s.side, damage: h.damage, notes: h.notes, veiled } }
  /* whom she changes places with: the friend with the most foes beside him, then the most hurt */
  const swapWho = (st, a, n) => { const by = f => opponents(st, a).filter(o => dist(o, f) <= 1).length; return friendsIn(st, a, n).filter(f => !f.shelter && !f.door && !f.stay && (f.fp || 1) === (a.fp || 1) && !st.rules?.busy?.(st, f)).sort((x, y) => by(y) - by(x) || x.hp / x.maxHp - y.hp / y.maxHp)[0] || null };
  /* v98.1806 · "จดไว้แล้ว" (Mil): st.noted = { sk, by } the last skill another companion was told to use (never a dark one, never Luna's one-time cancel); until there is one, the lead's last attack card.
     → that skill with its numbers at sk.copy (full form: the first time in a fight at full strength) */
  const note = (st, a, sk) => { if (a.key !== 'mil' && !sk.dark && !sk.cancel) st.noted = { sk, by: a.name } };
  function notedOf(st, a, sk) {
    const N = st.noted; if (!N) return null; const k = sk.first && !a.notedFull ? 1 : sk.copy, o = { ...N.sk, name: sk.name + ': ' + N.sk.name, copied: N, part: k, over: undefined };
    for (const f of ['dmg', 'healAll', 'mend', 'guard', 'ward', 'pair']) if (o[f]) o[f] = Math.max(1, Math.round(o[f] * k)); for (const f of ['cut', 'track', 'boost']) if (o[f]) o[f] = Math.round(o[f] * k * 100) / 100;
    if (N.sk.guard) o.near = Math.max(1, Math.round(N.sk.near * k)); return o;
  }
  function skillBlock(st, a, skId) {
    if (!st.cards) return 'ไม่ได้เปิดโหมดไพ่'; if (st.outcome) return 'จบการต่อสู้แล้ว'; if (st.turn !== 'hero') return 'ไม่ใช่ตาคุณ';
    if (!a || !alive(a) || a.side !== 'hero' || a === hero(st)) return 'สั่งไม่ได้'; let sk = skillOf(a, skId); if (!sk) return 'ไม่มีท่าพิเศษ'; if (sk.copy && !(sk = notedOf(st, a, sk))) return 'ยังไม่มีท่าให้จด ให้เพื่อนใช้ท่าก่อน';
    if (sk.dark && a.darkUsed) return 'ใช้ได้ศึกละครั้ง'; if (sk.cancel && a.cancelUsed >= sk.cancel) return 'ใช้ครบ ' + sk.cancel + ' ครั้งแล้วในศึกนี้'; if (restOf(a, sk) > 0) return 'รออีก ' + restOf(a, sk) + ' เทิร์น'; if (a.sts?.silence) return '🔇 ใบ้ ใช้ท่าพิเศษไม่ได้'; if (!crystals(st)) return 'คริสตัลหมดแล้วในเทิร์นนี้';
    if (sk.dash) { if (a.sts?.bind || a.stun) return 'ขยับไม่ได้'; if (!dashTo(st, a, sk.dash, sk.dash + 2)) return 'ไม่มีศัตรูที่พุ่งถึงในระยะ ' + sk.dash + ' ช่อง' }
    if (sk.way) { if (a.sts?.bind || a.stun) return 'ขยับไม่ได้'; if (!wayTo(st, a, sk.way)) return 'ไม่มีศัตรูที่ไปถึงข้างหลังได้ในระยะ ' + sk.way + ' ช่อง' }
    if (sk.swap) { if (a.sts?.bind || a.stun) return 'ขยับไม่ได้'; if (!swapWho(st, a, sk.swap)) return 'ไม่มีเพื่อนในระยะ ' + sk.swap + ' ช่อง' }
    if (sk.swing && !opponents(st, a).some(o => alive(o) && dist(o, a) <= sk.swing)) return 'ไม่มีศัตรูในระยะ ' + sk.swing + ' ช่อง';
    if (sk.give && !st.units.some(u => u !== a && u.side === 'hero' && alive(u) && u.hp < u.maxHp)) return 'คนอื่นยังเลือดเต็ม';
    if ((sk.cleanse || sk.purge) && !friendsIn(st, a, sk.near).length) return 'ไม่มีเพื่อนในระยะ ' + sk.near + ' ช่อง';
    if ((sk.shot || sk.burst || sk.blaze) && !shotAt(st, a, sk.shot || sk.burst || sk.blaze)) return 'ไม่มีศัตรูในระยะ ' + (sk.shot || sk.burst || sk.blaze) + ' ช่อง';
    if (sk.boost && !friendsIn(st, a, sk.near).length) return 'ไม่มีเพื่อนในระยะ ' + sk.near + ' ช่อง';
    if (sk.cancel) { const R = foeRead(st); if (!R || R.idle) return 'ตานี้ไม่มีท่าให้ยกเลิก' }
    if ((sk.lure || sk.scare) && !opponents(st, a).some(o => alive(o) && dist(o, a) <= (sk.lure || sk.scare))) return 'ไม่มีศัตรูในระยะ ' + (sk.lure || sk.scare) + ' ช่อง';
    if (sk.trap && !trapSpot(st, a, sk)) return 'ไม่มีที่วางในระยะ ' + sk.trap + ' ช่อง';
    if (sk.mend && !mendWho(st, a, sk.near)) return 'ไม่มีเพื่อนที่เจ็บในระยะ ' + sk.near + ' ช่อง';
    if (sk.range && !targets(st, a, sk.range).length) return 'ไม่มีศัตรูในระยะ ' + sk.range + ' ช่อง';
    if (sk.range && st.rules?.fireBlock) { const L = targets(st, a, sk.range), why = st.rules.fireBlock(st, sk, a, L.find(x => x.id === st.target) || L[0]); if (why) return why }
    if (sk.healAll && !st.units.some(u => u.side === 'hero' && alive(u) && u.hp < u.maxHp)) return 'ทุกคนยังเลือดเต็ม';
    return '';
  }
  function allySkill(st, id, skId) {
    const a = st.units.find(u => u.id === id), why = skillBlock(st, a, skId); if (why) return { ok: false, reason: why }; st.actor = a;
    const own = st.ownTurn, sk0 = skillOf(a, skId), sk = sk0.copy ? notedOf(st, a, sk0) : sk0, out = { ok: true, ally: a, skill: sk0.id, name: sk.name, fx: sk.fx, look: sk.look, hits: [], shielded: [] }; if (sk0.copy) { out.copied = { by: sk.copied.by, part: sk.part }; a.notedFull = 1 }
    st.spent++;
    if (!sk.dark && a.dark?.stage === 3 && (st.rng || Math.random)() < REFUSE) { out.refused = true; st.log.push(a.name + ' ไม่ทำตามคำสั่ง'); return out }
    if (isLearned(a, sk0)) a.cdL = SKILL_CD; else a.cd = SKILL_CD; note(st, a, sk0);
    if (sk.dash) { a.darkUsed = 1; out.price = Math.min(a.hp - 1, Math.round(a.maxHp * sk.self)); a.hp -= out.price; out.dashes = [];
      for (let i = 0; i < sk.chain && !st.outcome; i++) { const t = dashTo(st, a, sk.dash, sk.dash + 2); if (!t) break; const d = dashHit(st, a, t, sk.dmg, sk.dash + 2); out.dashes.push(d); out.hits.push(d); checkOutcome(st); if (alive(t)) break }
      if (sk.drain) { const H = hero(st); out.drained = Math.min(H.stamina || 0, sk.drain); H.stamina = (H.stamina || 0) - out.drained } out.target = out.dashes[0].target; if (sk.vuln) a.rush = { self: sk.vuln, out: sk.out || 0, n: 1, own: !!own };
      st.log.push(a.name + ' ' + sk.name + ' −' + out.hits.reduce((x, h) => x + h.damage, 0)); return out }
    if (a.veil && !sk.swap) unveil(st, a);
    if (sk.way) { a.darkUsed = 1; out.price = Math.min(a.hp - 1, Math.round(a.maxHp * sk.self)); a.hp -= out.price; out.stabs = [];
      for (let i = 0; i < sk.chain && !st.outcome; i++) { const t = wayTo(st, a, sk.way); if (!t) break; const d = wayHit(st, a, t, sk.dmg, own); out.stabs.push(d); out.hits.push(d); checkOutcome(st); if (alive(t)) break }
      out.target = out.stabs[0].target; if (sk.out) a.rush = { self: 0, out: sk.out, n: 1, own: !!own };
      st.log.push(a.name + ' ' + sk.name + ' −' + out.hits.reduce((x, h) => x + h.damage, 0)); return out }
    if (sk.swap) { const f = swapWho(st, a, sk.swap), A = { u: a.u, v: a.v }, B = { u: f.u, v: f.v }; a.u = B.u; a.v = B.v; f.u = A.u; f.v = A.v; if (a.veil?.first) unveil(st, a); out.swapped = { unit: f, from: A, to: B }; st.log.push(a.name + ' ' + sk.name + ' สลับที่กับ ' + f.name); return out }
    if (sk.swing) { a.darkUsed = 1; out.swing = true; out.price = Math.min(a.hp - 1, Math.round(a.maxHp * sk.self)); a.hp -= out.price; out.friends = [];
      for (const o of opponents(st, a)) if (alive(o) && dist(o, a) <= sk.swing) { const h = hurt(st, o, sk.dmg); if (sk.stun && alive(o)) { o.stun = 1; o.stunBy = 'bind' } out.hits.push({ target: o, damage: h.damage, notes: h.notes }) }
      if (sk.hurt) for (const f of friendsIn(st, a, 1)) { const d = Math.min(f.hp - 1, sk.hurt); if (d > 0) { f.hp -= d; out.friends.push({ unit: f, damage: d }) } }
      st.log.push(a.name + ' ' + sk.name + ' −' + out.hits.reduce((x, h) => x + h.damage, 0)); checkOutcome(st); return out }
    if (sk.shot) { a.darkUsed = 1; out.price = Math.min(a.hp - 1, Math.round(a.maxHp * sk.self)); a.hp -= out.price; out.shots = [];
      for (let i = 0; i < sk.chain && !st.outcome; i++) { const t = shotAt(st, a, sk.shot); if (!t) break; a.face = faceOf(a, t); const h = hurt(st, t, sk.dmg), d = { target: t, damage: h.damage, notes: h.notes }; out.shots.push(d); out.hits.push(d); checkOutcome(st); if (alive(t)) break }
      out.target = out.shots[0].target; if (sk.vuln) a.rush = { self: sk.vuln, out: sk.out || 0, n: 1, own: !!own };
      st.log.push(a.name + ' ' + sk.name + ' −' + out.hits.reduce((x, h) => x + h.damage, 0)); return out }
    if (sk.burst) { a.darkUsed = 1; out.burst = true; out.price = Math.min(a.hp - 1, Math.round(a.maxHp * sk.self)); a.hp -= out.price; const H = hero(st), t = shotAt(st, a, sk.burst); out.target = t; a.face = faceOf(a, t); out.drained = Math.min(H.stamina || 0, sk.drain); H.stamina = (H.stamina || 0) - out.drained;
      for (const o of opponents(st, a).filter(o => alive(o) && (o === t || dist(o, t) <= 1))) { const h = hurt(st, o, sk.dmg); if (sk.stun && alive(o)) { o.stun = 1; o.stunBy = 'bind' } out.hits.push({ target: o, damage: h.damage, notes: h.notes }) }
      st.log.push(a.name + ' ' + sk.name + ' −' + out.hits.reduce((x, h) => x + h.damage, 0)); checkOutcome(st); return out }
    if (sk.blaze) { a.darkUsed = 1; out.blaze = sk.r; out.price = Math.min(a.hp - 1, Math.round(a.maxHp * sk.self)); a.hp -= out.price; out.friends = []; const t = shotAt(st, a, sk.blaze), c = { u: t.u, v: t.v }; out.target = t; a.face = faceOf(a, t);
      for (const o of opponents(st, a).filter(o => alive(o) && (o === t || dist(o, c) <= sk.r))) { const h = hurt(st, o, sk.dmg); out.hits.push({ target: o, damage: h.damage, notes: h.notes }) }
      if (sk.burn) for (const f of st.units) if (f !== a && f.side === 'hero' && alive(f) && dist(f, c) <= sk.r) { const d = Math.min(f.hp - 1, sk.burn); if (d > 0) { f.hp -= d; out.friends.push({ unit: f, damage: d }) } }
      st.log.push(a.name + ' ' + sk.name + ' −' + out.hits.reduce((x, h) => x + h.damage, 0)); checkOutcome(st); return out }
    if (sk.boost) { out.heard = friendsIn(st, a, sk.near); a.word = { by: sk.boost, who: out.heard.map(f => f.id), n: 1, own: !!own }; st.log.push(a.name + ' ' + sk.name); return out }
    if (sk.give) { a.darkUsed = 1; out.took = true; out.price = Math.min(a.hp - 1, Math.round(a.maxHp * sk.self)); a.hp -= out.price; out.heals = [];
      for (const f of st.units) if (f !== a && f.side === 'hero' && alive(f) && f.hp < f.maxHp) { const b = f.hp; f.hp = Math.min(f.maxHp, f.hp + sk.give + healPlus(a)); out.heals.push({ unit: f, heal: f.hp - b }) }
      if (sk.vuln) a.rush = { self: sk.vuln, out: 0, n: 1, own: !!own }; st.log.push(a.name + ' ' + sk.name + ' +' + out.heals.reduce((x, h) => x + h.heal, 0)); return out }
    if (sk.purge) { const L = friendsIn(st, a, sk.near); out.purged = L.map(f => { const cured = !!(f.sts || f.stun || f.slowed); delete f.sts; f.stun = 0; f.slowed = 0; return { unit: f, cured } }); a.pure = { who: L.map(f => f.id), n: 1, own: !!own }; st.log.push(a.name + ' ' + sk.name); return out }
    if (sk.cancel) { const R = foeRead(st), t = R.foe; a.cancelUsed = (a.cancelUsed || 0) + 1; if (t.boss && ((t.bossT || 0) + 1) % 3 === 0) t.bossT++; t.stun = 1; t.stunBy = 'bind'; a.face = faceOf(a, t); out.cancelled = t; st.log.push(a.name + ' ' + sk.name + ' ' + t.name + ' หยุดกลางท่า'); return out }
    if (sk.lure) { a.darkUsed = 1; out.price = Math.min(a.hp - 1, Math.round(a.maxHp * sk.self)); a.hp -= out.price; out.lured = [];
      for (const o of opponents(st, a).filter(o => alive(o) && dist(o, a) <= sk.lure).sort((x, y) => dist(x, a) - dist(y, a))) { let path = [];
        if (dist(o, a) > 1 && !MON_ANCHOR[o.kind] && !isBig(st, o)) { const R = reach(st, o, sk.lure * 3); let b = null; for (const e of R.values()) if (dist(e, a) <= 1 && (!b || e.cost < b.cost)) b = e; if (b) { path = pathTo(R, b); o.u = b.u; o.v = b.v; o.face = faceOf(o, a) } }
        const h = hurt(st, o, sk.dmg); if (alive(o)) { o.stun = 1; o.stunBy = 'bind' } const d = { target: o, path, damage: h.damage, notes: h.notes }; out.lured.push(d); out.hits.push(d) }
      if (sk.vuln) a.rush = { self: sk.vuln, out: 0, n: 1, own: !!own }; st.log.push(a.name + ' ' + sk.name + ' −' + out.hits.reduce((x, h) => x + h.damage, 0)); checkOutcome(st); return out }
    if (sk.dark) { a.darkUsed = 1; out.shut = true; a.hp = Math.max(1, a.hp - (out.price = Math.min(a.hp - 1, Math.round(a.maxHp * sk.self)))); a.door = { cut: sk.cut, out: sk.out, n: sk.n, lock: !!sk.lock, own: !!own };
      for (const o of opponents(st, a)) if (alive(o) && dist(o, a) <= sk.near) { const h = hurt(st, o, sk.dmg); if (sk.stun && alive(o)) { o.stun = 1; o.stunBy = 'bind' } out.hits.push({ target: o, damage: h.damage, notes: h.notes }) }
      st.log.push(a.name + ' ' + sk.name + ' −' + out.hits.reduce((x, h) => x + h.damage, 0)); checkOutcome(st); return out }
    if (sk.trap) { const c = trapSpot(st, a, sk), mine = Object.keys(st.tiles ||= {}).filter(k => st.tiles[k].k === 'snare'); while (mine.length >= sk.max) delete st.tiles[mine.shift()];
      st.tiles[c.u + ',' + c.v] = { k: 'snare', t: 99, dmg: sk.dmg, pass: sk.pass || 0 }; out.trapAt = c; a.face = faceOf(a, c); st.log.push(a.name + ' ' + sk.name); return out }
    if (sk.scare) { out.scared = []; for (const o of opponents(st, a).filter(o => alive(o) && dist(o, a) <= sk.scare).sort((x, y) => dist(y, a) - dist(x, a))) { const from = { u: o.u, v: o.v }; if (sk.sapAll) (o.sts ||= {}).weak = STATUS.weak.turns; if (!shove(st, o, a, 1)) continue; const d = { unit: o, from }, k = o.u + ',' + o.v, T = st.tiles?.[k]; if (T?.k === 'snare') { delete st.tiles[k]; d.damage = trapBite(st, o, T.dmg, 1) } out.scared.push(d) } st.log.push(a.name + ' ' + sk.name + ' ถอย ' + out.scared.length + ' ตัว'); return out }
    if (sk.mend) { const f = mendWho(st, a, sk.near), b = f.hp; f.hp = Math.min(f.maxHp, f.hp + Math.round(sk.mend * (a.pass?.supportMult || 1))); out.heals = [{ unit: f, heal: f.hp - b }]; st.log.push(a.name + ' ' + sk.name + ' ' + f.name + ' +' + (f.hp - b)); return out }
    if (sk.healAll) { out.heals = []; for (const f of st.units) if (f.side === 'hero' && alive(f)) { const b = f.hp; f.hp = Math.min(f.maxHp, f.hp + Math.round(sk.healAll * (a.pass?.supportMult || 1)) + healPlus(a)); if (f.hp > b) out.heals.push({ unit: f, heal: f.hp - b }) } st.log.push(a.name + ' ' + sk.name); return out }
    /* v98.1780 · a companion's class on his own skill (unit.pass, js/progression.js allyClass) */
    const P = a.pass || {}, sup = n => Math.round((n + (P.guardPlus || 0)) * (P.supportMult || 1)), force = (sk.dmg || 0) + (sk.aoe === 'splash' ? learned(a).find(x => x.plus)?.plus || 0 : 0) + (sk.range === 1 ? P.meleePlus || 0 : 0), aim = sk.range > 1 && sk.dmg ? aimOf(a) : 0, pw = (1 + aim) * Math.max(1, sk.range > 1 ? P.rangedMult || 1 : 1, ['staff', 'tome'].includes(a.weapon) ? P.spellMult || 1 : 1);
    if (sk.guard) { a.guard = Math.max(a.guard || 0, sup(sk.guard)); out.shielded.push({ unit: a, guard: a.guard }); for (const f of st.units) if (f !== a && f.side === 'hero' && alive(f) && dist(f, a) <= 1) { f.guard = Math.max(f.guard || 0, sup(sk.near)); out.shielded.push({ unit: f, guard: f.guard }) } st.log.push(a.name + ' ' + sk.name); return out }
    if (sk.pair) { const f = friendsIn(st, a, 1).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]; for (const u of [a, f]) if (u) { u.guard = Math.max(u.guard || 0, sup(sk.pair)); out.shielded.push({ unit: u, guard: u.guard }) } st.log.push(a.name + ' ' + sk.name); return out }
    if (sk.cleanse) { out.cleansed = friendsIn(st, a, sk.near).map(f => { const cured = !!(f.sts || f.stun || f.slowed); delete f.sts; f.stun = 0; f.slowed = 0; f.guard = Math.max(f.guard || 0, sup(sk.ward)); return { unit: f, guard: f.guard, cured } }); st.log.push(a.name + ' ' + sk.name); return out }
    if (sk.shelter) { a.shelter = own ? 'own' : 'hero'; a.shelterN = (sk.rounds || 1) - 1; a.shelterCut = sk.cut; a.shelterWall = sk.wall ? 1 : 0; out.door = true; st.log.push(a.name + ' ' + sk.name); return out }
    const inR = targets(st, a, sk.range), t = inR.find(x => x.id === st.target) || inR[0], behind = sideOf(t, a) === 'back'; out.target = t; a.face = faceOf(a, t);
    if (sk.flip) { t.face = { SE: 'NW', NW: 'SE', SW: 'NE', NE: 'SW' }[faceOf(t, hero(st))]; out.flipped = t; st.log.push(a.name + ' ' + sk.name + ' ' + t.name + ' หันหลังให้'); return out }
    if (sk.track) { a.track = { t, by: sk.track, n: 1, own: !!own }; out.tracked = t; st.log.push(a.name + ' ' + sk.name + ' ' + t.name); return out }
    if (sk.calm) { const k = inflict(st, t, sk.status[0], sk.status[1]); out.calm = true; out.statuses = k ? [{ unit: t, kind: k }] : []; st.rules?.onCard?.(st, sk); st.log.push(a.name + ' ' + sk.name + ' ' + t.name); return out }
    const list = sk.aoe === 'self' ? inR.filter(o => dist(o, a) <= 1) : sk.aoe === 'splash' ? opponents(st, a).filter(o => o === t || dist(o, t) <= 1) : [t];
    for (const o of list) for (let i = 0; i < (sk.hits || 1); i++) { if (!alive(o)) break; const crit = (st.rng || Math.random)() < CRIT.ally + (a.critPlus || 0) + (sk.range > 1 ? firstShot(a) : 0), en = [], r = hurt(st, o, force * pw * heightMult(st, a, o) * elMult(st, FX_EL[sk.fx] || a.el, o, en) * (crit ? CRIT.mult : 1), aim ? { pierce: true } : undefined); r.notes.push(...en); out.hits.push({ target: o, damage: r.damage, notes: r.notes, crit }) }
    { const E = sk.aoe === 'splash' && learned(a).find(x => x.hot); if (E) out.tiles = leaveFire(st, t, E) }   /* v98.1804 */
    if (sk.range === 1 && out.hits.some(h => h.damage > 0)) out.veiled = vanish(st, a, behind, own);
    if (sk.stun && alive(t)) { t.stun = 1; t.stunBy = sk.fx === 'ice' ? null : 'bind';   /* v98.1562 · what holds him: ice, or a snare (the body then shows bonds, not ice) */ out.stun = t }
    if (sk.status) { out.statuses = []; for (const o of list) { const k = alive(o) && inflict(st, o, sk.status[0], sk.status[1]); if (k) out.statuses.push({ unit: o, kind: k }) } }   /* v98.1019 */
    if (sk.push && alive(t)) { const sv = shove(st, t, a, 1); out.moved = !!sv; if (sv === false) bump(st, t, out) }
    st.rules?.onCard?.(st, sk);
    st.log.push(a.name + ' ' + sk.name + ' −' + out.hits.reduce((x, h) => x + h.damage, 0)); checkOutcome(st);
    if (out.hits.some(x => !alive(x.target))) { const more = runOn(st, a); if (more.length) out.more = more }
    return out;
  }
  /* v98.1802 · "อ่านวงจร" (Luna): what the strongest foe does in its next turn if everybody stays where he is now. It is not guessed: the foe really acts, on a copy of the fight.
     → null (nobody reads) | { by, foe, to (the cell it walks to) | null, target, damage, great (name of a boss's great skill), charge, idle } */
  function copyFight(st) {
    const seen = new Map(), P = Object.prototype, copy = x => {
      if (!x || typeof x !== 'object') return x; if (seen.has(x)) return seen.get(x); let o;
      if (Array.isArray(x)) { seen.set(x, o = []); for (const y of x) o.push(copy(y)); return o }
      if (x instanceof Map) { seen.set(x, o = new Map()); for (const [k, y] of x) o.set(k, copy(y)); return o }
      if (Object.getPrototypeOf(x) !== P) return x;
      seen.set(x, o = {}); for (const k of Object.keys(x)) { const d = Object.getOwnPropertyDescriptor(x, k); o[k] = d.get ? x[k] : copy(d.value) } return o };
    seen.set(st.rules, st.rules); seen.set(st.log, []); return copy(st);
  }
  const strongest = st => monsters(st).filter(m => alive(m) && !m.prop && !m.passive && (m.atk || 0) > 0).sort((x, y) => (y.boss ? 1 : 0) - (x.boss ? 1 : 0) || y.atk - x.atk || y.hp - x.hp)[0] || null;
  function foeRead(st) {
    if (!st?.cards || st.outcome) return null; const by = allies(st).find(a => alive(a) && learned(a).some(x => x.foresee)), foe = by && strongest(st); if (!foe) return null;
    const out = { by, foe, to: null, target: null, damage: 0, great: null, charge: false, idle: false }; if (foe.stun || foe.sts?.sleep) return { ...out, idle: true };
    const c = copyFight(st), f = c.units.find(u => u.id === foe.id); c.rng = () => .5; c.turn = 'monster'; c.cur = f; const l = aiAct(c, f), mine = x => st.units.find(u => u.id === x?.id) || null;
    for (const s of l) { if (s.unit !== f) continue; if (s.type === 'move') out.to = { u: f.u, v: f.v }; else if (s.type === 'charge') out.charge = true; else if (s.type === 'bossSkill') { out.great = s.name; out.target = mine(s.hits?.[0]?.target); out.damage = s.hits?.[0]?.damage || 0 } else if (s.type === 'attack' && !out.target) { out.target = mine(s.target); out.damage = s.damage || 0 } }
    out.idle = !out.to && !out.target && !out.great && !out.charge; return out;
  }
  function setOrder(st, id, order) { const a = st.units.find(u => u.id === id && u.side === 'hero' && u !== hero(st)); if (a && ['charge', 'follow', 'guard'].includes(order)) a.order = order; return a }
  /* companions act at the end of the player phase (before endTurn) */
  function alliesTurn(st) { const steps = stepList(st); if (st.outcome || st.turn !== 'hero') return steps; for (const a of allies(st)) { if (!alive(a)) continue; steps.push(...aiAct(st, a)); if (st.outcome) break } return steps }
  /* ---------- v98.58 · evolution (วิวัฒน์) — a monster that carries `u.evo` (the next form, built by the host from its monster table) may evolve
     in the middle of the fight. The odds and triggers are HIDDEN from the player: a little each round from round 2 · wounded (≤ 50 % HP) ·
     packmates already fallen · the hero close to death. Once per monster, never a boss, at most 2 per battle. The change eats that monster's turn.
     u.evo = { kind, name, hp, atk, move, iq, shove, el, fly } → the unit becomes the next form with its stats (HP keeps at least 70 % of the new max). */
  function evoChance(st, u) {
    let p = 0; const h = hero(st);
    if ((st.turns || 1) >= 2) p += .012;
    if (u.hp <= u.maxHp * .5) p += .05;
    p += Math.min(.1, .035 * monsters(st).filter(x => x !== u && !alive(x)).length);
    if (h && h.hp <= h.maxHp * .35) p += .03;
    return Math.min(.25, p);
  }
  /* v98.331 · event evolution (not random): units of a group with `evoGroup` — after the FIRST of them is hurt, one of the others (chosen at random among the unhurt) evolves on the next monster phase. Used by the pumpkin patch tutorial. */
  function evoEventPick(st) {
    if (st.evoEventDone) return;
    if (st.evoEventTarget) { const t0 = st.units.find(x => x.id === st.evoEventTarget); if (t0 && alive(t0) && !t0.evolved) return; st.evoEventTarget = null }   /* the chosen one fell first: choose again */
    const g = monsters(st).filter(m => m.evoGroup && !m.evolved);
    if (!g.some(m => m.hp < m.maxHp || !alive(m))) return;
    const pool = g.filter(m => alive(m) && m.evo && m.hp >= m.maxHp), any = g.filter(m => alive(m) && m.evo), pick = pool.length ? pool : any;
    if (!pick.length) { st.evoEventDone = true; return }
    st.evoEventTarget = pick[Math.floor((st.rng || Math.random)() * pick.length)].id;
  }
  function evoEventTurn(st, u, steps) {
    evoEventPick(st);
    if (st.evoEventTarget === u.id && u.evo && !u.evolved && alive(u)) { st.evoEventTarget = null; st.evoEventDone = true; return evolveNow(st, u, steps) }
    return false;
  }
  function evolveNow(st, u, steps) {
    const e = u.evo, from = { kind: u.kind, name: u.name, hp: u.hp, maxHp: u.maxHp, atk: u.atk };
    const frac = u.maxHp ? u.hp / u.maxHp : 1;
    u.kind = e.kind; u.name = '✦ ' + e.name; u.maxHp = e.hp; u.hp = Math.min(e.hp, Math.max(Math.round(e.hp * .7), Math.round(e.hp * frac)));
    u.atk = e.atk; u.move = e.move; u.iq = Math.max(u.iq || 0, e.iq || 0); u.shove = !!e.shove; u.el = e.el; u.fly = !!e.fly;
    u.passive = !!e.passive; u.range = e.range || u.range || 1; u.evoGroup = null; u.evolved = true; u.evoFrom = from.kind; u.evoTier = e.tier || 1; u.evoLine = e.line || e.el; u.evo = null; st.evoCount = (st.evoCount || 0) + 1; u.sts = {};
    st.log.push(from.name + ' วิวัฒน์เป็น ' + e.name + '!');
    steps.push({ unit: u, type: 'evolve', from, to: { kind: e.kind, name: e.name, hp: u.hp, maxHp: u.maxHp, atk: u.atk } });
    return true;
  }
  function evolveCheck(st, u, steps, rnd) {
    if (!u.evo || u.evolved || u.boss || u.evoGroup || u.side !== 'monster' || (st.evoCount || 0) >= 2) return false;
    if ((rnd ? rnd() : Math.random()) >= evoChance(st, u)) return false;
    return evolveNow(st, u, steps);
  }
  /* the enemy phase: every living monster acts in turn, then the player phase starts. Returns the steps (for animation). */
  function monsterTurn(st) {
    const steps = stepList(st);
    if (st.outcome || st.turn !== 'monster') return steps;
    evoEventPick(st);
    for (const m of monsters(st)) { if (!alive(m) || spent(m)) continue; if (st.evoEventTarget === m.id && m.evo && !m.evolved) { st.evoEventTarget = null; st.evoEventDone = true; st.cur = m; evolveNow(st, m, steps); continue } if (m.sts && tickStatus(st, m, steps)) { steps.push({ unit: m, type: 'sleep' }); continue } if (!alive(m) || st.outcome) { if (st.outcome) break; continue } st.cur = m; if (evolveCheck(st, m, steps)) continue; steps.push(...aiAct(st, m)); letGo(m); if (st.outcome) break }
    st.cur = null;
    if (!st.outcome) endTurn(st);
    return steps;
  }
  /* ---------- cards ---------- */
  function playMove(st, index) {
    if (!st.cards || st.outcome || st.turn !== 'hero') return { ok: false, reason: 'ไม่ใช่ตาคุณ' };
    if (st.acted) return { ok: false, reason: 'โจมตีแล้ว เดินต่อไม่ได้' };
    const TD = deckLib(), h = hero(st), card = st.deck.movement.hand[index];
    if (!card) return { ok: false, reason: 'ไม่มีไพ่ใบนี้' };
    if (!crystals(st)) return { ok: false, reason: 'คริสตัลหมดแล้วในเทิร์นนี้' };
    if (h.tower) return { ok: false, reason: 'ตั้งหออยู่ เดินไม่ได้จนถึงเทิร์นหน้า' };
    if (h.sts?.bind) return { ok: false, reason: '🌿 ติดเถาวัลย์ เดินไม่ได้ (เทิร์นนี้)' };
    const def = TD.MOVE[card.id]; const cost = stepCost(st, h, def); if (h.stamina < cost) return { ok: false, reason: 'แรงไม่พอ (ต้อง ' + cost + ')' };
    spend(st, 'movement', index); st.spent++; h.stamina -= cost; bondSave(st, h, cost); st.mp += def.move;
    /* v98.1329 · move cards with a side effect */ if (def.climb) h.climb = 1; if (def.guard) h.guard = Math.max(h.guard || 0, def.guard); if (def.restore) h.stamina = Math.min(h.stMax || 100, h.stamina + def.restore); if (def.momentum) h.momentum = def.momentum;
    st.log.push('ไพ่ ' + def.name + ' +' + def.move + ' แต้มเดิน'); const step = flowStep(st, h, def);
    return { ok: true, card: card.id, uid: card.uid, name: def.name, move: def.move, step };
  }
  /* ---------- v98.496 · bag cards in battle ("การ์ดกระเป๋า": the adventurers' guild enchants a bag so each consumable becomes a card — docs/lore) ----------
     st.bag = { key: count } handed in by the page · st.itemHand = up to 3 keys drawn from it · using one costs a crystal (one item per turn) · st.itemsUsed = what to take out of the real bag afterwards */
  const ITEM = {
    mayBread: { heal: 10, restore: 20, fx: 'heal' },   /* v98.1022 · ขนมปังป้าเมย์ (4 ก้อนตอนเริ่มเกม) = กฎเดียวกับขนมปังเดินทาง */
    potion: { heal: 25, fx: 'heal' }, bigPotion: { heal: 50, fx: 'heal' }, elixir: { heal: 80, restore: 50, fx: 'heal' }, tonic: { restore: 40, fx: 'heal' }, bread: { heal: 10, restore: 20, fx: 'heal' },
    /* v98.1808 · what the farm's kitchen makes (js/garden.js MADE, put in the bag there) is food for a fight too */
    veg_soup: { aura: { r: 1, heal: 15 }, fx: 'heal' }, veg_omelette: { restore: 30, focus: 1.15, fx: 'heal' }, veg_cheese: { heal: 22, guard: 6, fx: 'heal' }, veg_goatcheese: { heal: 16, cure: 1, fx: 'heal' }, veg_jam: { heal: 10, move: 2, fx: 'heal' },
    mushroomSoup: { heal: 20, restore: 30, fx: 'heal' }, energyDrink: { restore: 70, fx: 'heal' }, bandage: { heal: 16, cure: 1, fx: 'heal' }, antidote: { heal: 6, cure: 1, fx: 'heal' },
    stoneSkin: { guard: 30, fx: 'shield' }, guardCharm: { guard: 20, fx: 'shield' }, smokeBomb: { evade: 1, fx: 'wind' }, whetstone: { ambush: 1.6, fx: 'arcane' },
    firebomb: { el: 'fire', range: 4, dmg: 22, fx: 'fire', status: ['burn', .6] }, iceBomb: { el: 'ice', range: 4, dmg: 18, fx: 'ice', status: ['freeze', .5] }, thunderJar: { el: 'wind', range: 4, dmg: 20, fx: 'lightning', status: ['shock', .5] },
    holyWater: { el: 'light', range: 3, dmg: 24, fx: 'holy' }, poisonDart: { el: 'nature', range: 5, dmg: 14, fx: 'spear', status: ['poison', .85] }, oilFlask: { el: 'fire', range: 3, dmg: 12, fx: 'fire', aoe: 1, status: ['burn', .8] },
    flashPowder: { el: 'light', range: 3, dmg: 6, fx: 'holy', status: ['freeze', 1] },
    /* v98.1033 · round A items */
    antiShock: { cure: 1, guard: 6, fx: 'shield' }, antiSilence: { cure: 1, restore: 15, fx: 'heal' }, wakeSalt: { cure: 1, fx: 'heal' }, echoBell: { cure: 1, restore: 30, fx: 'heal' }, guardBalm: { guard: 14, fx: 'shield' },
    mendKit: { heal: 20, cure: 1, fx: 'heal' }, bigStew: { heal: 30, fx: 'heal' }, sleepDart: { el: 'water', range: 4, dmg: 6, fx: 'spear', status: ['sleep', .6] }, glueFlask: { el: 'nature', range: 3, dmg: 4, fx: 'nature', status: ['bind', .9] },
    /* v98.1327 · the other 11 items of the proposal §5: move (+walking points) · pullN (drag n cells) · blast (push every adjacent foe 1) · thorns (next 3 melee hits taken: −4 to the attacker)
       coat (the next attack card adds a status) · focus (next spell ×) · ward (dodge: you + allies next to you) · spike (a trap on the target's cell: −12 + bind when its turn starts there) · flare (weakens foes within n) */
    hasteDust: { move: 2, fx: 'wind' }, hookRope: { el: 'earth', range: 3, dmg: 4, pullN: 2, fx: 'arcane' }, bangPetard: { blast: 1, fx: 'earth' }, thornCloak: { guard: 10, thorns: 4, fx: 'shield' },
    emberOil: { coat: ['burn', .7], fx: 'fire' }, frostSalve: { coat: ['freeze', .4], fx: 'ice' }, venomOil: { coat: ['poison', .9], fx: 'arcane' }, focusTea: { focus: 1.3, fx: 'arcane' },
    wardTag: { ward: 1, fx: 'shield' }, trapSpike: { el: 'earth', range: 3, dmg: 2, spike: 1, fx: 'earth' }, flareStone: { flare: 2, fx: 'arcane' },
    /* v98.1645 · team items: the hero and every ally within aura.r (heal · amp = next hit × · cure) · brace n: cannot be pushed or pulled for n rounds */
    shareBrew: { aura: { r: 1, heal: 12 }, fx: 'heal' }, teamTonic: { aura: { r: 1, cure: 1 }, fx: 'heal' }, rallyHorn: { aura: { r: 2, amp: 1.25 }, fx: 'arcane' }, groundNail: { brace: 2, fx: 'earth' },
    /* v98.1796 · Bram went away on good terms: blown once in the whole game, he comes back for three rounds (st.mkAlly = the page makes the unit) */
    firstPage: { call: 'mil', n: 3, fx: 'sword' },   /* v98.1806 · the same from Mil */
    lastWrap: { call: 'orla', n: 3, fx: 'heal' },   /* v98.1805 · the same from Orla */
    everLamp: { call: 'olwen', n: 3, fx: 'fire' },   /* v98.1804 · the same from Olwen */
    unopenedBox: { call: 'nadia', n: 3, fx: 'knife' },   /* v98.1803 · the same from Nadia */
    guardWhistle: { call: 'bram', n: 3, fx: 'shield' },
    fatherArrow: { call: 'ren', n: 3, fx: 'arrow' }, huntHorn: { call: 'berg', n: 3, fx: 'arrow' }, tracedSheet: { call: 'luna', n: 3, fx: 'arcane' },   /* v98.1801 · Ren's and Berg's */
    seventhPile: { call: 'sigrid', n: 3, fx: 'blunt' },   /* v98.1799 · the same from Sigrid */
    oldWoodSword: { call: 'kier', n: 3, fx: 'sword' }   /* v98.1798 · the same from Kier */
  };
  const ITEM_NAME = { veg_soup: 'ซุปผักรวม', veg_omelette: 'ไข่เจียวสมุนไพร', veg_cheese: 'ชีส', veg_goatcheese: 'ชีสนมแพะ', veg_jam: 'แยมสตรอว์เบอร์รี', shareBrew: 'ยาหม้อแบ่งกันดื่ม', teamTonic: 'ยาล้างพิษหม้อใหญ่', rallyHorn: 'แตรปลุกใจ', groundNail: 'ตะปูยึดพื้น', guardWhistle: 'นกหวีดยาม', oldWoodSword: 'ดาบไม้เล่มเก่า', seventhPile: 'เหรียญกองที่เจ็ด', fatherArrow: 'ลูกธนูของพ่อ', huntHorn: 'เขาสัตว์เป่าเรียก', tracedSheet: 'กระดาษคัดลายแผ่นแรก', unopenedBox: 'กล่องที่ไม่เคยเปิด', everLamp: 'ตะเกียงที่ไม่ดับ', lastWrap: 'ผ้าพันแผลผืนสุดท้าย', firstPage: 'หน้าสมุดหน้าแรก', mayBread: 'ขนมปังป้าเมย์', potion: 'ยาฟื้นฟู', bigPotion: 'ยาฟื้นฟูชั้นดี', elixir: 'น้ำอมฤต', tonic: 'ชาเรี่ยวแรง', bread: 'ขนมปังเดินทาง', mushroomSoup: 'ซุปเห็ดอุ่น ๆ', energyDrink: 'น้ำผึ้งป่าเข้มข้น', bandage: 'ผ้าพันแผลสะอาด', antidote: 'ยาถอนพิษ', stoneSkin: 'ยาผิวศิลา', guardCharm: 'เครื่องรางคุ้มกัน', smokeBomb: 'ระเบิดควัน', whetstone: 'หินลับมีด', firebomb: 'ระเบิดไฟ', iceBomb: 'ระเบิดน้ำแข็ง', thunderJar: 'โถสายฟ้า', holyWater: 'น้ำมนต์', poisonDart: 'ลูกดอกพิษ', oilFlask: 'ขวดน้ำมันไฟ', flashPowder: 'ผงแสงวาบ', antiShock: 'ยาแก้ชา', antiSilence: 'ลูกอมแก้ใบ้', wakeSalt: 'เกลือปลุกสติ', echoBell: 'กระดิ่งเรียกสติ', guardBalm: 'ยาทาเกราะแข็ง', mendKit: 'ชุดเย็บแผลเดินทาง', bigStew: 'ซุปเนื้อเต็มชาม', sleepDart: 'ลูกดอกกล่อมหลับ', glueFlask: 'ขวดกาวเหนียว', hasteDust: 'ผงเร่งฝีเท้า', hookRope: 'เชือกเกี่ยวเหล็ก', bangPetard: 'ประทัดไล่สัตว์', thornCloak: 'เสื้อคลุมหนาม', emberOil: 'น้ำมันลุกไหม้', frostSalve: 'ขี้ผึ้งเยือกเย็น', venomOil: 'น้ำมันพิษ', focusTea: 'ชาตั้งสมาธิ', wardTag: 'ป้ายเครื่องรางม่านกัน', trapSpike: 'กับดักหนามพื้น', flareStone: 'หินส่องแสงวาบ' };
  const itemRule = k => ITEM[k] || null;
  function itemDraw(st) {
    const bag = st.bag || {}, held = {}; for (const k of st.itemHand || []) held[k] = (held[k] || 0) + 1;
    const pool = []; for (const [k, n] of Object.entries(bag)) if (ITEM[k]) for (let i = 0; i < Math.max(0, n - (st.itemsUsed?.[k] || 0) - (held[k] || 0)); i++) pool.push(k);
    const hand = st.itemHand ||= []; while (hand.length < 3 && pool.length) { const i = Math.floor((st.rng || Math.random)() * pool.length); hand.push(pool.splice(i, 1)[0]) }
    return hand;
  }
  const auraUnits = (st, r) => { const h = hero(st); return st.units.filter(u => u.side === h.side && alive(u) && dist(u, h) <= r) };
  const callAt = st => { const h = hero(st); for (let r = 1; r < 4; r++) for (let du = -r; du <= r; du++) for (let dv = -r; dv <= r; dv++) if (Math.max(Math.abs(du), Math.abs(dv)) === r && free(st, h.u + du, h.v + dv, h)) return { u: h.u + du, v: h.v + dv }; return null };
  function itemBlock(st, index) {
    if (!st.cards) return 'ไม่ได้เปิดโหมดไพ่'; if (st.outcome) return 'จบการต่อสู้แล้ว'; if (st.turn !== 'hero') return 'ไม่ใช่ตาคุณ';
    const k = st.itemHand?.[index], r = k && ITEM[k]; if (!r) return 'ไม่มีการ์ดใบนี้';
    if (!crystals(st) && !itemFree(st, hero(st))) return 'คริสตัลหมดแล้วในเทิร์นนี้'; if (st.itemTurn) return 'ใช้ไอเทมได้ครั้งเดียวต่อเทิร์น';
    const h = hero(st);
    if (r.heal && !r.cure && !r.restore && !r.guard && h.hp >= h.maxHp) return 'HP เต็มแล้ว';
    if (r.cure && !r.heal) { if (!h.sts) return 'ไม่มีสถานะผิดปกติให้รักษา' } else if (r.cure && r.heal && h.hp >= h.maxHp && !h.sts) return 'ไม่มีอะไรต้องรักษา';
    if (r.aura) { const T = auraUnits(st, r.aura.r); if (r.aura.heal && !T.some(u => u.hp < u.maxHp)) return 'HP เต็มกันหมดแล้ว'; if (r.aura.cure && !T.some(u => u.sts || u.stun || u.slowed)) return 'ไม่มีสถานะผิดปกติให้รักษา' }
    if (r.call && (!st.mkAlly || st.units.some(u => u.key === r.call) || !callAt(st))) return 'ตอนนี้ไม่มีที่ให้เขามายืน';
    if (r.dmg && !itemTarget(st, r)) return 'ศัตรูอยู่นอกระยะ (' + itemReach(h, r, st) + ' ช่อง)';
    return r.dmg && st.rules?.fireBlock?.(st, r, h, itemTarget(st, r)) || '';
  }
  const ITEM_CRAFT = 3, itemCraft = (st, h) => !!h.flow && (st.itemN || 0) < ITEM_CRAFT;   /* the class helps with the first three items of a fight */
  const itemFree = (st, h) => itemCraft(st, h) && h.flow[0] === 'rogue' && !(st.turns - st.freeItem < 2);   /* v98.1811 · a Rogue's free item: every other turn */
  const itemReach = (h, r, st) => reachOf(h, r) + (h.flow?.[0] === 'ranger' && (!st || itemCraft(st, h)) ? 2 : 0);
  function itemTarget(st, r) { const h = hero(st), inR = targets(st, h, itemReach(h, r, st)), pick = inR.find(t => t.id === st.target); return pick || inR[0] || null }
  function useItem(st, index) {
    const why = itemBlock(st, index); if (why) return { ok: false, reason: why }; st.actor = hero(st);
    const k = st.itemHand[index], r = ITEM[k], h = hero(st), name = ITEM_NAME[k] || k;
    st.itemHand.splice(index, 1); (st.itemsUsed ||= {})[k] = (st.itemsUsed[k] || 0) + 1; st.itemTurn = 1; if (itemFree(st, h)) st.freeItem = st.turns; else st.spent++;
    const out = { ok: true, item: true, card: k, uid: 'item-' + k, name, fx: r.fx, self: !r.dmg, big: 1, hits: [] };
    if (!r.dmg) {
      if (r.guard) { h.guard = Math.max(h.guard, r.guard); out.guard = h.guard }
      if (r.restore) { h.stamina = Math.min(h.stMax || 100, h.stamina + r.restore); out.restore = r.restore }
      if (r.heal) { const b = h.hp; h.hp = Math.min(h.maxHp, h.hp + r.heal); out.heal = h.hp - b }
      if (r.cure && h.sts) { out.cured = Object.keys(h.sts); delete h.sts; if (h.stun) h.stun = 0; h.slowed = 0 }
      if (r.evade) { h.evade = 1; out.evade = true } if (r.ambush) { h.ambush = r.ambush; out.ambush = true }
      if (r.move) { st.mp += r.move; out.move = r.move } if (r.focus) { h.focus = r.focus; out.focus = r.focus } if (r.coat) { h.coat = r.coat; out.coat = r.coat[0] }
      if (r.thorns) { h.thorns = { dmg: r.thorns, n: 3 }; out.thorns = r.thorns }
      if (r.ward) { out.warded = st.units.filter(u => u.side === h.side && alive(u) && (u === h || dist(u, h) <= 1)); for (const u of out.warded) u.evade = 1 }
      if (r.aura) { const A = r.aura; out.aura = auraUnits(st, A.r); for (const u of out.aura) { if (A.heal) { const b = u.hp; u.hp = Math.min(u.maxHp, u.hp + A.heal); if (u === h) out.heal = u.hp - b } if (A.amp) u.ambush = Math.max(u.ambush || 0, A.amp); if (A.cure) { delete u.sts; u.stun = 0; u.slowed = 0 } } }
      if (r.brace) { h.brace = r.brace; out.brace = r.brace }
      if (r.call) { const u = st.mkAlly(r.call, callAt(st)); u.leaveIn = r.n; st.units.push(u); out.called = u; st.log.push(u.name + ' กลับมาช่วย ' + r.n + ' รอบ') }
      if (r.blast) { out.pushed = []; for (const o of opponents(st, h)) { if (dist(o, h) > 1 || !alive(o)) continue; const from = { u: o.u, v: o.v }, o2 = {}, sv = shove(st, o, h, 1); if (sv) out.pushed.push({ unit: o, from }); else if (sv === false) { bump(st, o, o2, 6); if (o2.bump) (out.bumps ||= []).push(o2.bump) } } }
      if (r.flare) { out.statuses = []; for (const o of opponents(st, h)) if (alive(o) && dist(o, h) <= r.flare) { const k2 = inflict(st, o, 'weak', 1); if (k2) out.statuses.push({ unit: o, kind: k2 }) } }
      st.log.push(h.name + ' ใช้' + name + (out.heal ? ' ฟื้น ' + out.heal : '') + (out.restore ? ' แรง +' + out.restore : '') + (out.guard ? ' ป้องกัน ' + out.guard : '') + (out.cured ? ' · รักษาสถานะ' : '')); flowItem(st, h, r, out);
      return out;
    }
    const t = itemTarget(st, r); heroActed(st); h.face = faceOf(h, t); out.target = t;
    const hit = (u, mult) => { const en = [], em = elMult(st, r.el, u, en), rr = hurt(st, u, r.dmg * mult * em); out.hits.push({ target: u, damage: rr.damage, notes: [...en, ...rr.notes], crit: false }); if (r.status && alive(u)) { const sk = inflict(st, u, r.status[0], r.status[1]); if (sk && u === t) out.status = { unit: u, kind: sk } } };
    hit(t, 1); if (r.aoe || r.el && h.flow?.[0] === 'mage' && itemCraft(st, h)) for (const o of opponents(st, h)) if (o !== t && dist(o, t) <= (r.aoe || 1)) hit(o, r.aoe ? .7 : .5);
    if (r.pullN && alive(t)) { const from = { u: t.u, v: t.v }; let k = 0; for (; k < r.pullN; k++) if (!shove(st, t, h, -1)) break; if (k) { out.moved = true; out.pulledFrom = from } }
    if (r.spike && alive(t) && setTile(st, t.u, t.v, 'spike', 3)) out.tiles = [{ u: t.u, v: t.v, k: 'spike' }];
    st.log.push(h.name + ' ใช้' + name + ' −' + out.hits.reduce((a, x) => a + x.damage, 0)); flowItem(st, h, r, out); checkOutcome(st); return out;
  }
  function cardRule(id) { return CARD[id] || null }
  /* v98.1330 · the BASIC weapon attack (โจมตีด้วยอาวุธ · ท่าโจมตีหนัก) follows the weapon in hand: bow / staff / tome reach far but hit lighter (staff / tome count as spells),
     spear reaches 2, hammer / axe hit harder for more stamina, knife / rapier are cheaper and better from behind. Applied after the forge (stars) — CARD is per page, one hero. */
  const WEAPON_BASIC = { bow: { range: 4, dm: .78, fx: 'arrow' }, spear: { range: 2, dm: .95, fx: 'spear' }, hammer: { dm: 1.17, ds: 3, fx: 'blunt' }, axe: { dm: 1.11, ds: 2, fx: 'blunt' },
    knife: { dm: .9, ds: -2, behind: 6, fx: 'knife' }, rapier: { dm: .9, ds: -1, behind: 6, fx: 'rapier' }, staff: { range: 3, dm: .78, spell: 1, fx: 'arcane' }, tome: { range: 4, dm: .72, spell: 1, fx: 'arcane' } };
  function applyWeapon(st) { const w = st && st.units?.[0]?.weapon, P = WEAPON_BASIC[w];
    for (const id of ['attack', 'skill']) { if (!CARD[id]) continue; if (!CARD[id]._base) Object.defineProperty(CARD[id], '_base', { value: JSON.parse(JSON.stringify(CARD[id])), enumerable: false }); const b = CARD[id]._base, r = CARD[id];
      for (const k of Object.keys(r)) delete r[k]; Object.assign(r, JSON.parse(JSON.stringify(b)));
      if (P) { if (P.range) r.range = id === 'skill' && P.range > 2 ? P.range + 1 : P.range; r.dmg = Math.round(b.dmg * P.dm); r.st = b.st + (P.ds || 0) * (id === 'skill' ? 2 : 1); if (P.behind) r.behind = P.behind + (id === 'skill' ? 2 : 0); r.fx = P.fx; r.adapt = w }
      if (P?.spell) SPELL_CARDS.add(id); else SPELL_CARDS.delete(id) }
    return w }
  function combatBlock(st, index) {
    if (!st.cards) return 'ไม่ได้เปิดโหมดไพ่';
    if (st.outcome) return 'จบการต่อสู้แล้ว'; if (st.turn !== 'hero') return 'ไม่ใช่ตาคุณ';
    const TD = deckLib(), c = st.deck.combat.hand[index]; if (!c) return 'ไม่มีไพ่ใบนี้';
    const rule = CARD[c.id]; if (!rule) return TD.COMBAT[c.id].name + ' ยังไม่รองรับในสนามแบน';
    { const sw = TD.styleWhy?.(hero(st).weapon, c.id); if (sw) return sw }   /* v98.1330 · attack styles (js/tactics-decks.js) */
    { const jw = TD.jobWhy?.(hero(st).lines, c.id, hero(st).ult); if (jw) return jw }   /* v98.1675 · cards of a job line */
    if (rule.once && st.onceUsed?.[c.id]) return 'ใช้ได้ครั้งเดียวต่อการต่อสู้ (ใช้ไปแล้ว)';
    if (rule.weapon && !rule.weapon.includes(hero(st).weapon)) return 'ต้องถือ' + rule.weapon.map(w => WEAPON_TH[w] || w).join('/') + ' (ตอนนี้ถือ' + (WEAPON_TH[hero(st).weapon] || hero(st).weapon || 'มือเปล่า') + ')';
    if (hero(st).sts?.silence && SPELL_CARDS.has(c.id)) return '🔇 ใบ้ ใช้การ์ดธาตุไม่ได้ (' + hero(st).sts.silence + ' เทิร์น)';
    if (!crystals(st)) return 'คริสตัลหมดแล้วในเทิร์นนี้';
    { const F = st.loan?.force, tg = F && !F.done && !rule.self ? pickTarget(st, rule) : null; if (tg && tg.kind === F.on && c.id !== F.card) return F.why }   /* v98.332 · Hilda's lesson: the first hit on a pumpkin must be the wrong element */
    const h = hero(st); if (h.stamina < rule.st) return 'แรงไม่พอ (ต้อง ' + rule.st + ')';
    if (rule.echoAlly) { const a = allies(st).find(x => x.key === rule.echoAlly && alive(x)); if (!a) return 'มิลไม่ได้อยู่ในศึกนี้'; if (a.stun || a.sts?.sleep) return a.name + ' ยังลงมือไม่ได้'; if (hero(st).encore) return a.name + ' รอการ์ดโจมตีใบถัดไปอยู่แล้ว' }
    if (rule.mendAlly) { const a = allies(st).find(x => x.key === rule.mendAlly && alive(x)), h = hero(st); if (!a) return 'เธอไม่ได้อยู่ในศึกนี้'; if (a.stun || a.sts?.sleep) return a.name + ' ยังลงมือไม่ได้'; if (h.hp >= h.maxHp && !h.sts && !h.slowed) return 'เลือดเต็มและไม่มีสถานะร้าย' }
    if (rule.shotAlly || rule.snareAlly) { const a = allies(st).find(x => x.key === (rule.shotAlly || rule.snareAlly) && alive(x)); if (!a) return 'เขาไม่ได้อยู่ในศึกนี้'; if (a.stun || a.sts?.sleep) return a.name + ' ยังลงมือไม่ได้'; if (rule.shotAlly && !shotAt(st, a, rule.reach)) return 'ไม่มีศัตรูในระยะ ' + rule.reach + ' ช่องจาก' + a.name }
    if (rule.backAlly) { const a = allies(st).find(x => x.key === rule.backAlly && alive(x)); if (!a) return 'เธอไม่ได้อยู่ในศึกนี้'; if (a.stun || a.sts?.bind || a.sts?.sleep) return a.name + 'ขยับไม่ได้'; if (!wayTo(st, a, 99)) return 'ไม่มีศัตรูที่เธอไปถึงได้' }
    if (rule.dashAlly) { const a = allies(st).find(x => x.key === rule.dashAlly && alive(x)); if (!a) return 'เขาไม่ได้อยู่ในศึกนี้'; if (a.stun || a.sts?.bind || a.sts?.sleep || a.shelter || a.door) return a.name + ' ขยับไม่ได้'; if (!dashTo(st, a, 99, 99)) return a.name + ' ไปไม่ถึงศัตรูตัวไหนเลย' }
    if (!rule.self && !pickTarget(st, rule)) return rule.high && targets(st, h, reachOf(h, rule)).length ? 'ต้องยืนสูงกว่าเป้าอย่างน้อย 1 ระดับ' : rule.range === 1 && opponents(st, h).some(o => dist(h, o) <= 1) ? 'ต่างระดับเกินระยะประชิด' : 'ศัตรูอยู่นอกระยะ (' + reachOf(h, rule) + ' ช่อง)';
    return st.rules?.fireBlock?.(st, rule, h, rule.self ? null : pickTarget(st, rule)) || '';
  }
  /* the chosen target (st.target = unit id, set by clicking a monster) if it is in range, else the nearest one in range */
  /* v97.18 · job passives on the hero: rangePlus (ranger) · meleePlus (warrior) · spellMult (mage) · supportMult (cleric) · flankPlus (rogue) · guardPlus (guardian) */
  const reachOf = (h, rule) => rule.range > 1 ? rule.range + (h.passes ? Math.max(0, ...h.passes.map(p => p.rangePlus || 0)) : h.rangePlus || 0) : rule.range;
  /* v98.1675 · mixed job lines (h.passes = one passive set per line): a card takes the bonus of ONE line, the one that helps it most (the ranger's when only his reach gets there).
     The chosen set is put on the hero as the ordinary passive fields, so every rule below reads them the same way. Returns the line (null = no line helps). */
  const PASS_KEYS = ['rangePlus', 'rangedMult', 'meleePlus', 'spellMult', 'supportMult', 'flankPlus', 'guardPlus'];
  function wearLine(st, h, id, t) {
    if (!h.passes) return null; const rule = CARD[id], flat = SPELL_CARDS.has(id) ? h.spell || 0 : h.power || 0, side = t && !rule.self && sideOf(t, h) !== 'front', far = t && !rule.self && rule.range > 1 && dist(h, t) > rule.range;
    const gain = p => {
      if (rule.self) { const G = rule.guard || rule.aura?.guard || 0, H = rule.heal || rule.aura?.heal || 0; return G * (p.supportMult || 1) + (G ? p.guardPlus || 0 : 0) + H * (p.supportMult || 1) - G - H }
      if (far) return p.rangePlus ? 1 : 0;
      const b = Math.max(1, rule.dmg + flat); return (b + (rule.range === 1 ? p.meleePlus || 0 : 0)) * (SPELL_CARDS.has(id) ? p.spellMult || 1 : 1) * (rule.range > 1 ? p.rangedMult || 1 : 1) * (side ? p.flankPlus || 1 : 1) - b };
    let best = null, bv = 1e-6; for (const p of h.passes) { const v = gain(p); if (v > bv) { bv = v; best = p } }
    for (const k of PASS_KEYS) { if (best?.[k]) h[k] = best[k]; else delete h[k] } if (h.gearGuard) h.guardPlus = (h.guardPlus || 0) + h.gearGuard; return best?.line || null }
  /* playing cards of two different lines in one turn gives stamina back: 3 with two lines, 5 with three */
  const SWITCH_ST = { 2: 3, 3: 5 };
  function lineSwitch(st, h, id, used, out) { const own = deckLib()?.JOB_LINE?.[id]?.[0], line = h.passes?.some(p => p.line === own) ? own : used; if (!h.passes || !line) return;
    if (st.lineTurn && st.lineTurn !== line) { out.changed = true; const b = h.stamina; h.stamina = Math.min(h.stMax || 100, h.stamina + (SWITCH_ST[h.passes.length] || 0)); out.switched = h.stamina - b; if (out.switched) st.log.push('สลับสาย แรง +' + out.switched) } st.lineTurn = line }
  function pickTarget(st, rule) { const h = hero(st), inR = targets(st, h, reachOf(h, rule)).filter(t => rule.high ? gap(st, h, t) >= rule.high : rule.leap ? gap(st, h, t) >= (rule.upLevel ? -2 : -1) : rule.aoe === 'splash' ? gap(st, t, h) < 2 : true), pick = inR.find(t => t.id === st.target); return pick || inR[0] || null }
  function setTarget(st, id) { const t = st.units.find(u => u.id === id && u.side === 'monster' && alive(u)); st.target = t ? t.id : null; return t || null }
  /* v98.1795 · ULTIMATES (table approved 31 Dec 2026): the first card of a Master Lv.10 decides the move, a second / third card of the same line makes its numbers 30 / 15 % bigger,
     one of another line adds its own small effect after it. h.ult = the three lines in order */
  const ULT = { stormBlade: 1, sunfall: 1, spellCollapse: 1, dawnWard: 1, moonless: 1, lastRampart: 1 };
  function ruleOf(h, id) { const r = CARD[id]; if (!ULT[id] || !h.ult) return r; const k = 1 + (h.ult[1] === h.ult[0] ? .3 : 0) + (h.ult[2] === h.ult[0] ? .15 : 0); if (k === 1) return r;
    const n = x => Math.round(x * k + 1e-9), A = r.aura; return { ...r, ...(r.dmg ? { dmg: n(r.dmg) } : {}), ...(A ? { aura: { ...A, ...(A.heal ? { heal: n(A.heal) } : {}), ...(A.guard ? { guard: n(A.guard) } : {}) } } : {}) } }
  const ULT_ADD = {
    warrior: (st, h, n, out) => { const o = opponents(st, h).filter(alive).sort((a, b) => dist(a, h) - dist(b, h))[0]; if (o) out.hits.push({ target: o, damage: hurt(st, o, [12, 6][n]).damage, notes: ['ฟันตาม'], crit: false, splash: true }) },
    ranger: (st, h, n, out) => { const o = opponents(st, h).filter(x => alive(x) && dist(x, h) <= 6).sort((a, b) => dist(b, h) - dist(a, h))[0]; if (o) out.hits.push({ target: o, damage: hurt(st, o, [10, 5][n]).damage, notes: ['ยิงซ้ำ'], crit: false, splash: true }) },
    mage: (st, h, n, out) => { for (const o of opponents(st, h).filter(alive).sort((a, b) => dist(a, h) - dist(b, h)).slice(0, 2 - n)) { const k = inflict(st, o, 'weak', 1); if (k) (out.statuses ||= []).push({ unit: o, kind: k }) } },
    cleric: (st, h, n, out) => { const f = st.units.filter(u => u.side === h.side && u !== h && alive(u)).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; for (const u of [h, f]) if (u) { const b = u.hp; u.hp = Math.min(u.maxHp, u.hp + [10, 5][n]); (out.ultHeal ||= []).push({ unit: u, n: u.hp - b }) } },
    rogue: (st, h, n) => { h.ambush = Math.max(h.ambush || 0, [1.4, 1.2][n]) },
    guardian: (st, h, n, out) => { for (const u of st.units) if (u.side === h.side && alive(u) && dist(u, h) <= 1) u.guard = Math.max(u.guard || 0, 0) + [10, 5][n]; out.guard = h.guard } };
  function ultAdd(st, h, id, out) { if (!ULT[id] || !h.ult || !out.ok) return; const got = []; h.ult.slice(1).forEach((l, i) => { if (l !== h.ult[0]) { ULT_ADD[l](st, h, i, out); got.push(ULT_TH[l][i]) } }); if (got.length) st.log.push('ท่าสุดยอดเสริม: ' + got.join(' · ')); checkOutcome(st) }
  const ULT_TH = { warrior: [12, 6].map(n => 'ฟันตามศัตรูที่ใกล้ที่สุด แรง ' + n), ranger: [10, 5].map(n => 'ยิงซ้ำศัตรูที่ไกลที่สุดในระยะ 6 แรง ' + n), mage: ['ศัตรูที่ใกล้ที่สุด 2 ตัวอ่อนแรง', 'ศัตรูที่ใกล้ที่สุดอ่อนแรง'], cleric: [10, 5].map(n => 'ตัวเองกับเพื่อนที่เจ็บที่สุดฟื้น HP ' + n), rogue: [1.4, 1.2].map(n => 'ตีครั้งถัดไป ×' + n), guardian: [10, 5].map(n => 'ตัวเองกับเพื่อนที่ติดกันป้องกัน +' + n) };
  /* what the ultimate of these three cards does, for the class page and the battle card */
  function ultInfo(L) { const id = Object.keys(ULT).find(k => deckLib()?.JOB_LINE?.[k]?.[0] === L[0]); return id ? { id, rule: ruleOf({ ult: L }, id), adds: L.slice(1).map((l, i) => l === L[0] ? 'แรงขึ้น ' + [30, 15][i] + '%' : ULT_TH[l][i]) } : null }
  /* v98.1676 · the trait of a mixed job (h.trait = { name, on, do }): checked at the start of the fight, at the start of each of the hero's turns and after each card. Returns what it gave (null = nothing) */
  function trait(st, when, t) {
    const h = hero(st), T = h.trait; if (!T || !when.includes(T.on) || !alive(h) || st.outcome) return null; const D = T.do, got = [], team = st.units.filter(u => u.side === h.side && alive(u) && dist(u, h) <= 3);
    if (D.guard) { h.guard = (h.guard || 0) + D.guard; got.push('ป้องกัน +' + D.guard) }
    if (D.heal && h.hp < h.maxHp) { const b = h.hp; h.hp = Math.min(h.maxHp, h.hp + D.heal); got.push('HP +' + (h.hp - b)) }
    if (D.st) { const b = h.stamina; h.stamina = Math.min(h.stMax || 100, h.stamina + D.st); if (h.stamina > b) got.push('แรง +' + (h.stamina - b)) }
    if (D.focus && !(h.focus >= D.focus)) { h.focus = D.focus; got.push('สมาธิ ×' + D.focus) }
    if (D.ambush && !(h.ambush >= D.ambush)) { h.ambush = D.ambush; got.push('เสริมพลัง ×' + D.ambush) }
    if (D.evade && !h.evade) { h.evade = 1; got.push('พร้อมหลบ') }
    if (D.counter && !h.counter) { h.counter = 1; got.push('พร้อมสวน') }
    if (D.teamGuard) { for (const u of team) u.guard = (u.guard || 0) + D.teamGuard; got.push('ทีมป้องกัน +' + D.teamGuard) }
    if (D.teamHeal && team.some(u => u.hp < u.maxHp)) { for (const u of team) u.hp = Math.min(u.maxHp, u.hp + D.teamHeal); got.push('ทีม HP +' + D.teamHeal) }
    if (D.status && t && alive(t) && inflict(st, t, D.status[0], D.status[1])) got.push(STATUS[D.status[0]].name);
    if (!got.length) return null; st.log.push(T.name + ': ' + got.join(' · ')); return got }
  /* v98.1806 · "เรียกมิล": the next attack card of this turn is played once more by Mil: every foe it hurt and who still stands takes `encore` of what it took (armour was counted already). Nobody left standing = he keeps waiting.
     → out.echo = steps for the page */
  function echo(st, out) {
    const h = hero(st), k = h.encore, a = k && allies(st).find(x => x.key === 'mil' && alive(x)); if (!k || !out.ok || out.self || st.outcome || !a) return out;
    const T = new Map(); for (const x of out.hits) if (x.target.side === 'monster' && alive(x.target) && x.damage > 0) T.set(x.target, (T.get(x.target) || 0) + x.damage); if (!T.size) return out;
    h.encore = 0; const steps = stepList(st), was = st.actor; st.actor = a;
    for (const [t, d] of T) { a.face = faceOf(a, t); const r = hurt(st, t, d * k, { pierce: true, plain: true }); st.log.push(a.name + ' ฟันซ้ำ ' + t.name + ' −' + r.damage); checkOutcome(st); steps.push({ unit: a, type: 'attack', echo: true, target: t, damage: r.damage, notes: ['เล่นซ้ำ ' + Math.round(k * 100) + '%', ...r.notes.filter(n => n !== 'ทะลุเกราะ')], crit: false, evaded: false, counter: 0 }); if (st.outcome) break }
    st.actor = was; out.echo = steps; return out;
  }
  function playCombat(st, index) { return echo(st, playOne(st, index)) }
  /* v98.1803 · CLASS FLOW (approved by Arze, 1 Jan 2027): the ORDER of the class cards decides how a job plays. h.flow = the lines in order (two or three of them).
     card 1 = what fills his force (h.pips, two at most) · card 2 = what the next attack card lets loose once it is full · card 3 = a twist on that. No button: it all comes from the cards played.
     Rules and numbers: the table of the proposal "ทำให้ 216 อาชีพเล่นต่างกันจริง". Texts for the class page and the battle HUD: FLOW_TH */
  const PIPS = 2;
  const FLOW_TH = {
    warrior: ['ตีประชิดโดน', `ดึงศัตรูรอบเป้าในระยะ 2 เข้ามา 1 ช่อง แล้วฟันกวาดเป้ากับตัวที่ติดกัน แรง ${TUNE.wHit}`, 'ปล่อยแล้วพุ่งไปฟันศัตรูอีกตัวในระยะ 4 แรง 10 ถ้าล้มใครได้ คริสตัล +1 (เทิร์นละครั้ง)'],
    ranger: ['ตีโดนจากระยะ 2 ช่องขึ้นไป (ระยะ 4 ขึ้นไปได้ 2 ขีด)', `ยิงตัวที่ไกลที่สุดในระยะ 6 แรง ${TUNE.rHit} และตรึงไว้`, 'ปล่อยแล้วถอย 2 ช่อง (ถ้าโผล่ข้างหลังจะไม่ถอย) และยิงศัตรู 2 ตัวแรกที่จบเทิร์นในระยะ 4 แรง 10'],
    mage: ['ใช้การ์ดธาตุไม่ซ้ำใบก่อน', `ระเบิดรอบเป้า แรง ${TUNE.mHit} ทำให้อ่อนแรง และทิ้งไฟไว้บนพื้น`, `ท่าเกิดซ้ำที่ศัตรูอีกตัว แรง ${pct(TUNE.echo)}`],
    cleric: ['ใช้การ์ดฟื้นฟูหรือป้องกัน (ถ้าช่วยเพื่อนด้วยได้ 2 ขีด)', `ทีมในระยะ 3 ฟื้น HP ${TUNE.cHeal}`, 'เพื่อนที่เจ็บที่สุดฟื้น HP 8 และตีครั้งถัดไป ×1.2 (ไม่มีเพื่อนก็ได้เอง)'],
    rogue: ['ตีจากด้านข้าง กระโจนตี เดินมา 2 ช่องขึ้นไปแล้วตี หรือใช้การ์ดซุ่มหรือหลบ (ตีจากข้างหลังได้ 2 ขีด) ตีจนแรงเต็มจะแทงซ้ำ 8 และฟื้น HP 8', 'โผล่ไปข้างหลังเป้า หลบครั้งถัดไป และตีครั้งถัดไป ×1.4', `ปล่อยได้ตั้งแต่แรง 1 ขีด แต่ท่าแรง ${pct(TUNE.third)}`],
    guardian: ['โดนโจมตีครั้งแรกของรอบ (กันได้ก็นับ)', `กระแทกแรง ${TUNE.gHit} บวกครึ่งหนึ่งของป้องกันที่มี (สูงสุด +10) ผลัก 1 ช่อง ตัวเองกับเพื่อนที่ติดกันป้องกัน +${TUNE.gGuard} และยั่วยุศัตรูในระยะ 3 ให้ตีตัวเองเทิร์นถัดไป`, 'ปล่อยแล้วป้องกัน +8 และสวนกลับ 1 ครั้ง'] };
  const RELEASE_TH = { warrior: 'ฟันกวาด', ranger: 'ศรตรึง', mage: 'ระเบิดเวท', cleric: 'แสงโอบทีม', rogue: 'โผล่ข้างหลัง', guardian: 'กระแทกโล่' }, RELEASE_FX = { warrior: 'sword', ranger: 'arrow', mage: 'arcane', cleric: 'heal', rogue: 'dark', guardian: 'blunt' };
  /* the stance of the first card, and the small correction of the whole job — for the class page */
  const STANCE_TH = { warrior: `โดนตีเบาลง ${pct(1 - TUNE.take.warrior)}`, ranger: `เริ่มศึกแรงเต็ม · ตีแรงขึ้น ${pct(TUNE.deal.ranger - 1)} (ยิงจากระยะ 3 ขึ้นไป ${pct(TUNE.deal.ranger * TUNE.long - 1)}) · โดนตีเบาลง ${pct(1 - TUNE.take.ranger)}`, mage: `ตีแรงขึ้น ${pct(TUNE.deal.mage - 1)} · โดนตีเบาลง ${pct(1 - TUNE.take.mage)}`, cleric: `โดนตีเบาลง ${pct(1 - TUNE.take.cleric)}`, rogue: `ตีแรงขึ้น ${pct(TUNE.deal.rogue - 1)} · โดนตีครั้งแรกของรอบเบาลง ${pct(1 - TUNE.slip)}`, guardian: `ตีเบาลง ${pct(1 - TUNE.deal.guardian)}` };
  const mixText = key => { const b = TUNE.mix[key] || 0; return b ? `สมดุลของอาชีพนี้: ตี${b > 0 ? 'แรงขึ้น' : 'เบาลง'} ${pct(b)} โดนตี${b > 0 ? 'เบาลง' : 'แรงขึ้น'} ${pct(b)}` : '' };
  const pipsOf = h => h.flow?.[2] === 'rogue' ? 1 : PIPS;   /* how many pips make it full */
  const flowPush = (o, from, out, key = 'flowPushed') => { const a = out[key] ||= [], x = a.find(y => y.unit === o); if (!x) a.push({ unit: o, from }) };
  const mates = (st, h, r) => st.units.filter(u => u.side === h.side && alive(u) && dist(u, h) <= r);
  const flowHit = (st, o, n, out) => { if (alive(o)) out.hits.push({ target: o, damage: hurt(st, o, n).damage, notes: ['ปล่อยท่า'], crit: false, splash: true }) };
  const flowHeal = (u, n, out) => { const b = u.hp; u.hp = Math.min(u.maxHp, u.hp + Math.round(n)); if (u.hp > b) (out.ultHeal ||= []).push({ unit: u, n: u.hp - b }) };
  const flowSt = (st, o, k, out) => { if (!alive(o)) return; const got = inflict(st, o, k, 1); if (got) (out.statuses ||= []).push({ unit: o, kind: got }) };
  /* k = its strength (1 · TUNE.third with a Rogue third · TUNE.echo for the Mage's echo) */
  const RELEASE = {
    warrior: (st, h, t, k, out) => { for (const o of opponents(st, h).filter(x => x !== t && alive(x) && dist(x, t) === 2)) { const from = { u: o.u, v: o.v }; if (shove(st, o, t, -1)) flowPush(o, from, out, 'flowPulled') } for (const o of opponents(st, h).filter(x => alive(x) && dist(x, t) <= 1)) flowHit(st, o, TUNE.wHit * k, out) },
    ranger: (st, h, t, k, out) => { const o = opponents(st, h).filter(x => alive(x) && dist(x, h) <= 6).sort((a, b) => dist(b, h) - dist(a, h))[0]; if (o) { flowHit(st, o, TUNE.rHit * k, out); flowSt(st, o, 'bind', out) } },
    mage: (st, h, t, k, out) => { for (const o of opponents(st, h).filter(x => alive(x) && dist(x, t) <= 1)) { flowHit(st, o, TUNE.mHit * k, out); flowSt(st, o, 'weak', out) } if (!(h.u === t.u && h.v === t.v) && setTile(st, t.u, t.v, 'fire', 2)) (out.tiles ||= []).push({ u: t.u, v: t.v, k: 'fire' }) },
    cleric: (st, h, t, k, out) => { for (const u of mates(st, h, 3)) flowHeal(u, TUNE.cHeal * k, out) },
    rogue: (st, h, t, k, out) => { const o = alive(t) ? t : opponents(st, h).filter(x => alive(x) && dist(x, h) <= 4).sort((a, b) => dist(a, h) - dist(b, h))[0];
      const spot = o && !h.tower && !h.sts?.bind && DIRS.map(([du, dv]) => ({ u: o.u + du, v: o.v + dv })).find(e => sideOf(o, e) === 'back' && free(st, e.u, e.v, h) && Math.abs(lv(st, e.u, e.v) - lv(st, o.u, o.v)) <= 1);
      if (spot && (spot.u !== h.u || spot.v !== h.v)) { out.vanish = { from: out.vanish?.from || { u: h.u, v: h.v }, to: spot }; h.u = spot.u; h.v = spot.v } if (o) h.face = faceOf(h, o);
      h.evade = 1; h.ambush = Math.max(h.ambush || 0, Math.round((1 + .4 * k) * 100) / 100); out.evade = true },
    guardian: (st, h, t, k, out) => { if (!st.rules || st.obj?.habits) for (const o of opponents(st, h)) if (alive(o) && !o.boss && dist(o, h) <= 3) flowSt(st, o, 'taunt', out); flowHit(st, t, (TUNE.gHit + Math.min(10, Math.floor((h.guard || 0) / 2))) * k, out); if (alive(t)) { const from = { u: t.u, v: t.v }; if (shove(st, t, h, 1)) flowPush(t, from, out) } for (const u of mates(st, h, 1)) u.guard = Math.max(0, u.guard || 0) + Math.round(TUNE.gGuard * k); out.guard = h.guard } };
  /* v98.1811 · the second card's move reads the FIELD too: one more thing when the ground is right (js/flat-battle.js FIELD_TH) · before: where everybody stood */
  const FIELD_TH = { warrior: 'ศัตรูที่ยืนติดสิ่งกีดขวางโดนเพิ่ม 6', ranger: 'ยืนสูงกว่าเป้า แรงเพิ่มระดับละ 4 (สูงสุด 8)', mage: 'เป้าอยู่บนไฟ น้ำแข็ง หรือพื้นเดินช้า ไฟลามอีก 4 ช่องรอบเป้า', cleric: 'เพื่อนที่ยืนในที่กำบังได้ป้องกัน +6', rogue: 'โผล่ข้างที่กำบังหรือสิ่งกีดขวาง ไฟหรือพิษล้างออกและฟื้น HP 6', guardian: 'เป้าที่ถูกผลักไม่ไปเพราะมีสิ่งกีดขวาง อ่อนแรงและเดินช้าลง' };
  const near4 = (st, x, ok) => DIRS.some(([du, dv]) => { const u = x.u + du, v = x.v + dv, b = st.bounds; return (!b || u >= b.u0 && u <= b.u1 && v >= b.v0 && v <= b.v1) && ok(kind(st, u, v)) })   /* the edge of the field is no obstacle */, walled = (st, x) => near4(st, x, k => k === 'blocked');
  function fieldBonus(st, h, t, b, out, p) { let got = false;
    if (b === 'warrior') { for (const o of [...new Set(out.hits.filter(x => x.notes?.[0] === 'ปล่อยท่า').map(x => x.target))]) if (alive(o) && walled(st, o)) { flowHit(st, o, 6, out); got = true } }
    else if (b === 'ranger') { const x = [...out.hits].reverse().find(x => x.notes?.[0] === 'ปล่อยท่า'), d = x ? lv(st, h.u, h.v) - lv(st, x.target.u, x.target.v) : 0; if (d > 0 && alive(x.target)) { flowHit(st, x.target, Math.min(8, 4 * d), out); got = true } }
    else if (b === 'mage') { if (p.tile) for (const [du, dv] of DIRS) { const u = t.u + du, v = t.v + dv; if (!st.units.some(x => x.side === h.side && alive(x) && x.u === u && x.v === v) && kind(st, u, v) !== 'blocked' && setTile(st, u, v, 'fire', 2)) { (out.tiles ||= []).push({ u, v, k: 'fire' }); got = true } } }
    else if (b === 'cleric') { for (const u of mates(st, h, 3)) if (kind(st, u.u, u.v) === 'cover') { u.guard = Math.max(0, u.guard || 0) + 6; if (u === h) out.guard = h.guard; got = true } }
    else if (b === 'rogue') { if (out.vanish && near4(st, h, k => k === 'blocked' || k === 'cover')) { if (h.sts) { delete h.sts.burn; delete h.sts.poison } flowHeal(h, 6, out); got = true } }
    else if (b === 'guardian') { if (alive(t) && !t.boss && walled(st, t) && !(out.flowPushed || []).some(x => x.unit === t)) { flowSt(st, t, 'weak', out); t.slowed = 1; got = true } }
    if (got) { out.field = b; st.log.push('ได้เปรียบจากสนาม: ' + FIELD_TH[b]) } }
  function release(st, h, t, out, p = {}) {
    const [, b, c] = h.flow; h.pips = 0; out.released = { line: b, text: RELEASE_TH[b], fx: RELEASE_FX[b] }; RELEASE[b](st, h, t, c === 'rogue' ? TUNE.third : 1, out); fieldBonus(st, h, t, b, out, p);
    if (c === 'mage') { const o = opponents(st, h).filter(x => alive(x) && x !== t && dist(x, h) <= 6).sort((x, y) => dist(x, t) - dist(y, t))[0]; if (o) RELEASE[b](st, h, o, TUNE.echo, out) }
    if (c === 'cleric') { const f = allies(st).filter(alive).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0] || h; if (f) { flowHeal(f, 8, out); f.ambush = Math.max(f.ambush || 0, 1.2) } }
    if (c === 'guardian') { h.counter = 1; out.counter = true; h.guard = Math.max(0, h.guard || 0) + 8; out.guard = h.guard }
    if (c === 'ranger') { h.watch = 2; if (b !== 'rogue' && !h.tower && !h.sts?.bind) { const from = { u: h.u, v: h.v }; let n = 0; while (n < 2 && shove(st, h, t, 1)) n++; if (n) out.flowBack = { from, to: { u: h.u, v: h.v } } } }
    /* the lunge: another foe, or the same one if he stands behind it (Rogue second) or is alone with it */
    if (c === 'warrior') { const L = opponents(st, h).filter(x => alive(x) && dist(x, h) <= 4).sort((x, y) => (x === t) - (y === t) || dist(x, h) - dist(y, h)), o = b === 'rogue' && alive(t) ? t : L[0];
      if (o) { const near = dist(o, h) <= 1, s = near || h.tower || h.sts?.bind ? null : leapSpot(st, h, o), ok = near || s && Math.abs(lv(st, s.u, s.v) - lv(st, o.u, o.v)) <= 1; if (ok) { const from = { u: h.u, v: h.v }; if (s) { h.u = s.u; h.v = s.v } h.face = faceOf(h, o); out.lunge = { from, to: { u: h.u, v: h.v }, target: o, damage: hurt(st, o, 10).damage, moved: !!s } } } }
    st.log.push(h.name + ' ปล่อยท่า ' + RELEASE_TH[b]); checkOutcome(st) }
  const teamHp = st => st.units.reduce((a, u) => a + (u.side === 'hero' && alive(u) ? u.hp : 0), 0);
  const careOf = st => allies(st).reduce((a, u) => a + (alive(u) ? u.hp + (u.guard || 0) : 0), 0);
  /* v98.1808 · the first class card also decides how he uses ITEMS, the third how he uses MOVE cards (the first one of a turn). Same h.flow, no button */
  const ITEM_TH = { warrior: 'ใช้ไอเทมแล้วตีครั้งถัดไป ×1.25', ranger: 'ไอเทมขว้างไกลขึ้น 2 ช่อง และเป้าเดินช้าลงในเทิร์นถัดไป', mage: 'ไอเทมธาตุลามไปโดนศัตรูที่ติดกับเป้า แรงครึ่งหนึ่ง', cleric: 'ไอเทมฟื้นฟู ป้องกัน หรือล้างสถานะ แบ่งให้เพื่อนในระยะ 2 ครึ่งหนึ่ง', rogue: 'ใช้ไอเทมไม่เสียคริสตัล เทิร์นเว้นเทิร์น', guardian: 'ใช้ไอเทมแล้วป้องกัน +8' };
  const STEP_TH = { warrior: 'การ์ดโจมตีใบถัดไปแรง +4', ranger: 'เดินได้เพิ่ม 1 ช่อง และปีนต่างระดับได้ 2', mage: 'การ์ดโจมตีใบถัดไปมีโอกาส 40% ทำให้ช็อก', cleric: 'ตัวเองกับเพื่อนที่ติดกันฟื้น HP 5', rogue: 'การ์ดเดินไม่เสียแรง และตีครั้งถัดไป ×1.15', guardian: 'ป้องกัน +5' };
  const STEP_SAY = { warrior: 'แรงส่ง +4', ranger: 'เดินเพิ่ม 1', mage: 'เคลือบสายฟ้า', cleric: '', rogue: 'ซุ่ม ×1.15', guardian: 'ตั้งรับ +5' };
  const stepFirst = (st, h) => !!h.flow?.[2] && st.stepTurn !== st.turns, stepCost = (st, h, def) => stepFirst(st, h) && h.flow[2] === 'rogue' ? 0 : def.stamina;
  function flowStep(st, h, def) {
    if (!stepFirst(st, h)) return null; st.stepTurn = st.turns; const l = h.flow[2], out = { line: l, text: STEP_TH[l], say: STEP_SAY[l] };
    if (l === 'warrior') h.momentum = (h.momentum || 0) + 4; else if (l === 'ranger') { st.mp += 1; h.climb = 1 } else if (l === 'mage') h.coat ||= ['shock', .4];
    else if (l === 'cleric') { for (const u of mates(st, h, 1)) flowHeal(u, 5, out) } else if (l === 'rogue') h.ambush = Math.max(h.ambush || 0, 1.15); else { h.guard = Math.max(0, h.guard || 0) + 5; out.guard = h.guard }
    return out }
  /* every item fills one pip; a Cleric first who shares it with a friend fills both */
  function flowItem(st, h, r, out) {
    const l = h.flow?.[0]; if (!l || !itemCraft(st, h)) return; st.itemN = (st.itemN || 0) + 1; let n = 1;
    if (l === 'warrior') { h.ambush = Math.max(h.ambush || 0, 1.25); out.ambushed = 1.25 } else if (l === 'guardian') { h.guard = Math.max(0, h.guard || 0) + 8; out.guard = h.guard }
    else if (l === 'ranger' && r.dmg) { const t = out.target; if (t && alive(t) && !t.boss) { t.slowed = 1; out.hobbled = t } }
    else if (l === 'cleric' && (r.heal || r.guard || r.cure)) for (const u of mates(st, h, 2)) { if (u === h) continue; let got = false; if (r.heal && u.hp < u.maxHp) { flowHeal(u, r.heal / 2, out); got = true } if (r.guard) { u.guard = Math.max(0, u.guard || 0) + Math.round(r.guard / 2); got = true } if (r.cure && u.sts) { delete u.sts; u.slowed = 0; got = true } if (got) { n = 2; (out.shared ||= []).push(u) } }
    const need = pipsOf(h); if (n && (h.pips || 0) < need) { h.pips = Math.min(need, (h.pips || 0) + n); if (h.pips >= need) out.flowFull = true } }
  function flowPre(st, h, id) { const r = CARD[id], t = r && !r.self ? pickTarget(st, r) : null; return { t, side: t ? sideOf(t, h) : 'front', dist: t ? dist(h, t) : 0, came: h.from0 ? dist(h, h.from0) : 0, at: { u: h.u, v: h.v }, foes: opponents(st, h).filter(alive).length, hp: teamHp(st), care: careOf(st),
    tAt: t && { u: t.u, v: t.v }, high: t ? lv(st, h.u, h.v) - lv(st, t.u, t.v) : 0, tile: !!t && (!!tileAt(st, t.u, t.v) || kind(st, t.u, t.v) === 'slow'), cover: kind(st, h.u, h.v) === 'cover', sick: st.units.filter(u => u.side === h.side && alive(u) && u.sts?.poison).map(u => ({ u, hp: u.hp })) } }
  /* does this card fill the force of the first line? */
  function flowGain(st, h, id, out, p) { const r = CARD[id], hit = out.hits.some(x => x.target === out.target && x.damage > 0);
    switch (h.flow[0]) { case 'warrior': return hit && (r.range === 1 || !!r.leap); case 'ranger': return hit && (p.dist >= 4 ? 2 : p.dist >= 2); case 'mage': return SPELL_CARDS.has(id) && h.lastSpell !== id;
      case 'cleric': return (r.heal || r.drain || r.guard || r.guardAfter || r.healNear || r.aura?.heal || r.aura?.guard) ? careOf(st) > p.care || out.covers ? 2 : 1 : 0; case 'rogue': return r.evade || r.ambush || r.evadeAfter ? 1 : hit && (p.side === 'back' ? 2 : p.side !== 'front' || !!r.leap || p.came >= 2) } return false }
  function groundOk(st, h, p, out) { const t = out.target; switch (h.flow[0]) {
    case 'warrior': { if (!t || !p.tAt) return false; const du = p.tAt.u - h.u, dv = p.tAt.v - h.v, a = Math.abs(du) >= Math.abs(dv), u = p.tAt.u + (a ? Math.sign(du) : 0), v = p.tAt.v + (a ? 0 : Math.sign(dv)); return !free(st, u, v, t) }
    case 'ranger': return p.high > 0; case 'mage': return p.tile; default: return p.cover } }
  const hit1 = out => out.hits.some(x => x.target === out.target && x.damage > 0);   /* v98.1808 · a Rogue first who fills his force with a blow stabs again (8) and gets his breath back (HP +8) */
  function flowAfter(st, h, id, out, p) {
    if (h.flow && !st.outcome) { const r = CARD[id];
      const need = pipsOf(h), n0 = flowGain(st, h, id, out, p) | 0, n = n0 && n0 < PIPS && groundOk(st, h, p, out) ? PIPS : n0;
      if ((h.pips || 0) >= need && !r.self && out.target) { release(st, h, out.target, out, p);
        if (h.flow[2] === 'warrior' && opponents(st, h).filter(alive).length < p.foes && st.refund !== st.turns) { st.refund = st.turns; st.spent = Math.max(0, st.spent - 1); out.refund = true; st.log.push('ล้มศัตรูได้ คริสตัล +1') } }
      else if ((h.pips || 0) < need && n) { h.pips = Math.min(need, (h.pips || 0) + n); if (h.pips >= need) { out.flowFull = true; if (h.flow[0] === 'rogue' && hit1(out)) { flowHeal(h, TUNE.rStab, out); flowHit(st, out.target, TUNE.rStab, out); checkOutcome(st) } } } }
    if (SPELL_CARDS.has(id)) h.lastSpell = id }
  const healSum = (st, p) => { st.healed = (st.healed || 0) + Math.max(0, teamHp(st) - p.hp) };
  /* the start of his turn: what lasted "until his next turn" ends */
  function flowTurn(st) { const h = hero(st); h.tower = 0; h.watch = 0; st.coverFor = null; st.healed = 0; h.slip = 1; h.hitN = 0; h.from0 = { u: h.u, v: h.v }; h.owed = h.took || 0; h.took = 0 }
  /* after a foe's turn: the tower shoots each, the watch of a Ranger third the first two */
  function flowWatch(st, u, steps) { const h = hero(st); if (st.outcome || !alive(h) || !alive(u) || dist(u, h) > 4 || h.stun || h.sts?.sleep) return; const go = f => { const out = { hits: [], target: u }; f(out); checkOutcome(st); if (out.hits.length || out.released) steps.push({ type: 'release', unit: h, target: u, out }) };
    if (h.tower) go(out => { out.tower = true; out.hits.push({ target: u, damage: hurt(st, u, h.tower, { arc: true }).damage, notes: ['ตั้งหอ'], crit: false }); st.log.push('หอยิง ' + u.name + ' −' + out.hits[0].damage) });
    if (h.watch && !st.outcome && alive(u)) { h.watch--; go(out => { out.watch = true; out.hits.push({ target: u, damage: hurt(st, u, 10, { arc: true }).damage, notes: ['เล็งรอ'], crit: false }); st.log.push(h.name + ' ยิงรับ ' + u.name + ' −' + out.hits[0].damage) }) } }
  /* the own cards of the ten recipes: what playCard does not know */
  const owed = (st, h, r) => r.payback ? Math.min(r.payback, h.owed || 0) : r.oath ? Math.min(r.oath, Math.floor((st.healed || 0) / 2)) : 0;
  function recipeAfter(st, h, id, out, p) {
    const r = CARD[id], t = out.target, add = (o, n, why) => { if (o && alive(o)) out.hits.push({ target: o, damage: hurt(st, o, n).damage, notes: [why], crit: false, splash: true }) }, pow = (r?.dmg || 0) + cardBonus(h, id); if (!r) return;
    if (r.trail && (p.at.u !== h.u || p.at.v !== h.v) && setTile(st, p.at.u, p.at.v, 'fire', 2)) (out.tiles ||= []).push({ ...p.at, k: 'fire' });
    if (r.swapBlast && t) for (const o of opponents(st, h)) if (o !== t && alive(o) && dist(o, out.swap ? out.swap.hero.from : t) <= 1) add(o, (r.swapBlast + cardBonus(h, id)) * jobMult(h, id), 'ระเบิดร่างลวง');
    if (r.scatter && t) { const near = opponents(st, h).filter(o => o !== t && alive(o) && dist(o, h) <= 2).sort((a, b) => dist(a, h) - dist(b, h)); for (let i = 1; i < r.scatter; i++) { const o = near[i - 1] || t; add(o, pow * sideMult(st, h, o), 'คมเงา') } }
    if (r.tower) { h.tower = r.tower; st.mp = 0; st.attacks = (st.attacks || 0) + 1; out.tower = true; st.log.push('ตั้งหอ ยิงศัตรูที่จบเทิร์นในระยะ 4') }
    if (r.rampart && t) { const du = t.u - p.at.u, dv = t.v - p.at.v, su = Math.abs(du) >= Math.abs(dv) ? Math.sign(du) : 0, sv = su ? 0 : Math.sign(dv); for (const k of [0, -1, 1]) { const u = t.u + su + (su ? 0 : k), v = t.v + sv + (su ? k : 0); if (free(st, u, v, null) && setTile(st, u, v, 'stone', 2)) (out.tiles ||= []).push({ u, v, k: 'stone' }) } }
    if (r.healNear && t) for (const u of st.units) if (u.side === h.side && alive(u) && dist(u, t) <= 1) flowHeal(u, r.healNear * (h.supportMult || 1), out);
    if (r.hide && !opponents(st, h).some(o => alive(o) && dist(o, h) <= r.hide)) { h.evade = 1; out.evade = true }
    if (r.cover) { const a = allies(st).filter(x => alive(x) && dist(x, h) <= r.cover).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]; if (a) { st.coverFor = a; out.covers = a; st.log.push(h.name + ' ยืนรับแทน ' + a.name + ' จนถึงเทิร์นหน้า') } }
    checkOutcome(st) }
  function habitAfter(st, h, out, p) { if (!h.flow) return;
    const hitBy = new Set([...out.hits.filter(x => x.damage > 0).map(x => x.target), ...(out.lunge ? [out.lunge.target] : [])]); if (hitBy.size > 1) for (const m of hitBy) if (habitOf(st, m) === 'pack') crack(st, m);
    if (h.flow.includes('warrior')) { const ring = opponents(st, h).filter(m => alive(m) && dist(m, h) <= 1); if (ring.length > 1) for (const m of hitBy) if (habitOf(st, m) === 'pack') crack(st, m) }   /* v98.1808 · a Warrior in the middle of the pack */
    for (const { u, hp } of p.sick) if (u.hp > hp && u.sts?.poison) { const by = st.units.find(x => x.id === u.stsBy?.poison); delete u.sts.poison; (out.cured ||= []).push(u); st.log.push(u.name + ' พิษหาย'); if (by && habitOf(st, by) === 'venom') crack(st, by) }
    for (const m of st.cracked || []) if (alive(m)) (out.statuses ||= []).push({ unit: m, kind: 'open' }); st.cracked = null }
  function playOne(st, index) {
    const h = hero(st), id = st.deck?.combat.hand[index]?.id, pre = flowPre(st, h, id); st.cracked = null; st.cardNow = { id, n: st.cardN = (st.cardN || 0) + 1 }; let out;
    try { out = playCard(st, index); ultAdd(st, h, id, out); if (out.ok) { recipeAfter(st, h, id, out, pre); flowAfter(st, h, id, out, pre); habitAfter(st, h, out, pre); healSum(st, pre) } } finally { st.cardNow = null } if (!out.ok || !h.trait) return out;
    const r = CARD[id], hit = out.hits.some(x => x.damage > 0), w = [];
    if (SPELL_CARDS.has(id)) w.push('spell'); if (hit) w.push(r.range > 1 ? 'ranged' : 'melee');
    if (out.hits.some(x => x.target !== h && !alive(x.target))) w.push('kill'); if (out.hits.some(x => x.crit && !x.splash)) w.push('crit'); if (hit && out.side === 'back') w.push('back');
    if (r.heal || r.aura?.heal || r.drain) w.push('heal'); if (r.self && (r.guard || r.aura?.guard) || r.guardAfter) w.push('guard'); if (out.changed) w.push('switch');
    const got = trait(st, w, out.target); if (got) out.trait = got; return out }
  /* v98.1797 · a card that calls a companion: he runs the shortest way to a free cell beside the lead (however far) and gets the same guard. Whoever holds a door, is bound or stunned stays where he is and is only guarded; no way = the same */
  function callAlly(st, h, key, guard) {
    const a = allies(st).find(x => x.key === key && alive(x)); if (!a) return null; a.guard = Math.max(a.guard || 0, guard); const out = { unit: a, path: [], guard: a.guard };
    if (dist(a, h) > 1 && !a.shelter && !a.door && !a.stun && !a.sts?.bind && !a.sts?.sleep) {
      const r = reach(st, a, 99); let best = null; for (const e of r.values()) if (dist(e, h) <= 1 && !warned(st, e.u, e.v) && (!best || e.cost < best.cost)) best = e;
      if (best) { out.path = pathTo(r, best); a.u = best.u; a.v = best.v; a.face = h.face }
    }
    st.log.push(a.name + (out.path.length ? ' วิ่งมายืนข้างคุณ' : key === 'bram' ? ' ยกโล่ขึ้น' : ' ตั้งท่ารับ') + ' · ป้องกัน ' + a.guard); return out;
  }
  function playCard(st, index) {
    const why = combatBlock(st, index); if (why) return { ok: false, reason: why }; st.actor = hero(st);
    const TD = deckLib(), h = hero(st), t = pickTarget(st, CARD[st.deck.combat.hand[index].id]) || foe(st, h), c0 = st.deck.combat.hand[index], id = c0.id, rule = ruleOf(h, id), name = TD.COMBAT[id].name;
    /* v98.1007 · Hilda's pumpkin lesson: the FIRST card played at the wrong element (any card, any pumpkin / pest) works and the companion scolds; every later one is refused —
       no effect, no crystal, no card spent — until the fight ends. loan.noBad = {} switches it on. */
    const NB = st.loan?.noBad;
    if (NB && !rule.self && t && elMult(st, cardEl(id, h), t, []) < 1) { if (NB.used) return { ok: false, scold: true, card: id, kind: t.kind, reason: 'ยังไม่ได้ใช้ไพ่ · ไม่เสียคริสตัลและไพ่' }; NB.fresh = 1 }
    spend(st, 'combat', index); st.spent++; h.stamina -= rule.st; bondSave(st, h, rule.st); if (rule.once) (st.onceUsed ||= {})[id] = 1;
    const out = { ok: true, card: id, uid: c0.uid, name, fx: rule.fx, self: !!rule.self, big: rule.big || 1, hits: [] };
    if (NB?.fresh) { NB.fresh = 0; NB.used = 1; out.scoldFirst = true }
    { const used = wearLine(st, h, id, rule.self ? null : t); if (used) out.line = used; lineSwitch(st, h, id, used, out) }
    if (rule.self) {
      if (rule.guard) { h.guard = Math.max(h.guard, Math.round((rule.guard + (h.guardPlus || 0)) * (h.supportMult || 1))); out.guard = h.guard }
      if (rule.brace) { h.brace = Math.max(h.brace || 0, rule.brace); out.brace = rule.brace }
      if (rule.callAlly) { const r = callAlly(st, h, rule.callAlly, rule.guard); if (r) out.ran = r }
      if (rule.echoAlly) { const a = allies(st).find(x => x.key === rule.echoAlly && alive(x)); if (a) { h.encore = rule.echo; out.penned = a; st.log.push(a.name + ' รอจดการ์ดโจมตีใบถัดไป') } }
      if (rule.mendAlly) { const a = allies(st).find(x => x.key === rule.mendAlly && alive(x)); if (a) { const b = h.hp, k = Object.keys(h.sts || {})[0]; h.hp = Math.min(h.maxHp, h.hp + rule.mend); a.face = faceOf(a, h); out.mended = { unit: a, heal: h.hp - b, cured: k || (h.slowed ? 'shock' : '') }; if (k) { delete h.sts[k]; if (!Object.keys(h.sts).length) delete h.sts } else h.slowed = 0; st.log.push(a.name + ' รักษาคุณ +' + (h.hp - b)) } }
      if (rule.shotAlly || rule.snareAlly) { const a = allies(st).find(x => x.key === (rule.shotAlly || rule.snareAlly) && alive(x)), t = a && (rule.shotAlly ? shotAt(st, a, rule.reach) : opponents(st, h).filter(alive).sort((x, y) => dist(x, h) - dist(y, h) || x.hp - y.hp)[0]);
        if (t) { a.face = faceOf(a, t); const d = hurt(st, t, rule.dmg); if (rule.stun && alive(t)) { t.stun = 1; t.stunBy = rule.fx === 'ice' ? null : 'bind' } out.shotBy = { unit: a, target: t, damage: d.damage, notes: d.notes, stun: !!rule.stun && alive(t) }; if (rule.splashAlly) out.shotBy.near = opponents(st, a).filter(o => o !== t && alive(o) && dist(o, t) <= 1).map(o => { const x = hurt(st, o, rule.dmg); return { target: o, damage: x.damage, notes: x.notes } }); out.target = t; checkOutcome(st); st.log.push(a.name + (rule.stun ? ' ตรึง ' : ' ยิง ') + t.name + ' −' + d.damage) } }
      if (rule.backAlly) { const a = allies(st).find(x => x.key === rule.backAlly && alive(x)), t = a && wayTo(st, a, 99); if (t) { out.stabbed = { unit: a, ...wayHit(st, a, t, rule.dmg, false) }; out.target = t; checkOutcome(st); st.log.push(a.name + ' แทงข้างหลัง ' + t.name + ' −' + out.stabbed.damage) } }
      if (rule.dashAlly) { const a = allies(st).find(x => x.key === rule.dashAlly && alive(x)), t = a && dashTo(st, a, 99, 99); if (t) { out.dashed = { unit: a, ...dashHit(st, a, t, rule.dmg, 99) }; out.target = t; checkOutcome(st); st.log.push(a.name + ' พุ่งไปหา ' + t.name + ' −' + out.dashed.damage); if (!alive(t)) { const more = runOn(st, a); if (more.length) out.dashed.more = more } } }
      if (rule.restore) { h.stamina = Math.min(h.stMax || 100, h.stamina + rule.restore); out.restore = rule.restore }
      if (rule.heal) { const b = h.hp; h.hp = Math.min(h.maxHp, h.hp + Math.round(rule.heal * (h.supportMult || 1))); out.heal = h.hp - b }
      if (rule.perch) { h.perch = rule.perch; out.perch = true } if (rule.climb) { h.climb = 1; out.climb = true } if (rule.evade) { h.evade = 1; out.evade = true } if (rule.counter) { h.counter = 1; out.counter = true } if (rule.ambush) { h.ambush = rule.ambush; out.ambush = true }
      if (rule.ward) { out.warded = st.units.filter(u => u.side === h.side && alive(u) && (u === h || dist(u, h) <= 1)); for (const u of out.warded) u.evade = 1; st.log.push(name + ' (หลบการโจมตีครั้งถัดไป ' + out.warded.length + ' คน)') }
      if (rule.mirror) { h.mirror = 1; out.mirror = true; st.log.push(name + ' (สะท้อนการโจมตีระยะไกลครั้งถัดไป ×1.5)') }
      if (rule.focus) { h.focus = rule.focus; out.focus = rule.focus; st.log.push(name + ' (การ์ดธาตุใบถัดไป ×' + rule.focus + ')') }
      if (rule.aura) { const A = rule.aura, sm = h.supportMult || 1; out.aura = st.units.filter(u => u.side === h.side && alive(u) && dist(u, h) <= A.r);
        for (const u of out.aura) { if (A.guard) u.guard = Math.max(u.guard || 0, Math.round((A.guard + (u === h ? h.guardPlus || 0 : 0)) * sm)); if (A.heal) u.hp = Math.min(u.maxHp, u.hp + Math.round(A.heal * sm)); if (A.amp) u.ambush = Math.max(u.ambush || 0, A.amp) }
        if (A.douse) { out.doused = out.aura.filter(u => u.sts?.burn); for (const u of out.doused) delete u.sts.burn }
        if (A.guard) out.guard = h.guard; st.log.push(name + ' → ' + out.aura.length + ' คน (' + [A.guard && 'ป้องกัน ' + A.guard, A.heal && 'ฟื้น ' + A.heal, A.amp && 'ตีครั้งถัดไป ×' + A.amp].filter(Boolean).join(' · ') + ')') }
      if (rule.baton) { const al = st.units.filter(u => u.side === h.side && u !== h && alive(u)).sort((a, b) => dist(a, h) - dist(b, h))[0]; if (al) { al.guard = Math.max(al.guard || 0, 8); al.ambush = 1.3; out.baton = { unit: al }; st.log.push(name + ' → ' + al.name + ' (ป้องกัน 8 · ตีครั้งถัดไป ×1.3)') } else out.baton = null }
      st.rules?.onSelf?.(st, rule);
      st.log.push(name + (out.guard ? ' ป้องกัน ' + out.guard : out.heal ? ' ฟื้น ' + out.heal : out.restore ? ' แรง +' + out.restore : out.perch ? ' (ยึดที่สูง · โบนัสความสูง ×2)' : out.climb ? ' (ตานี้ปีนต่างระดับได้ 2 · ขึ้นเนินไม่เสียแต้ม)' : out.evade ? ' (หลบการโจมตีครั้งถัดไป)' : out.counter ? ' (สวนกลับเมื่อโดนตี)' : out.ambush ? ' (ตีครั้งถัดไป ×1.6)' : ''));
      return out;
    }
    if (rule.dmg && (!st.noted || st.noted.lead)) st.noted = { lead: 1, by: h.name, sk: { id: 'noted', name, range: rule.range, dmg: rule.dmg, hits: rule.hits, aoe: rule.aoe, fx: rule.fx } };   /* v98.1806 */
    heroActed(st);
    const d0 = gap(st, h, t);   // height difference before a dive moves the hero
    if (rule.leap) { const spot = leapSpot(st, h, t); if (spot) { out.leap = { from: { u: h.u, v: h.v }, to: spot }; h.u = spot.u; h.v = spot.v } }
    if (rule.through) { const du = t.u - h.u, dv = t.v - h.v, su = Math.abs(du) >= Math.abs(dv) ? Math.sign(du) : 0, sv = su ? 0 : Math.sign(dv), to = { u: t.u + su, v: t.v + sv };
      if (free(st, to.u, to.v, h) && Math.abs(lv(st, to.u, to.v) - lv(st, t.u, t.v)) <= 1) { out.leap = { from: { u: h.u, v: h.v }, to }; h.u = to.u; h.v = to.v; out.through = true } }
    h.face = faceOf(h, t);
    let bonus = 0, mult = 1; const extra = [];
    if (h.momentum) { bonus += h.momentum; extra.push('แรงส่ง +' + h.momentum); h.momentum = 0 }
    if (rule.followUp && t._mvT === st.turns) { bonus += rule.followUp; extra.push('ต่อยอด +' + rule.followUp) }
    if (rule.burst && t.marks) { bonus += rule.burst * t.marks; extra.push('ตรา ×' + t.marks) }
    if (h.focus && SPELL_CARDS.has(id)) { mult *= h.focus; extra.push('สมาธิ ×' + h.focus); h.focus = 0 }
    if (rule.behind && t.face && faceOf(t, h) !== t.face) { bonus = rule.behind; extra.push('ข้างหลัง +' + rule.behind) }
    { const n = owed(st, h, rule); if (n) { bonus += n; extra.push((rule.oath ? 'รับศีล +' : 'คืนแรง +') + n) } }   /* v98.1802 */
    if (h.ambush) { mult = h.ambush; extra.push((h.ambush === 1.6 ? 'ซุ่ม' : 'เสริมพลัง') + ' ×' + h.ambush); h.ambush = 0 }
    if (rule.leap) { const k = d0 > 0 ? 1 + .25 * Math.min(3, d0) : .85; mult *= k; extra.push(d0 > 0 ? 'กระโจนจากที่สูง ×' + k.toFixed(2) : 'ระดับเดียวกัน ×0.85') }
    else { const hm = heightMult(st, h, t); if (hm !== 1 && !(rule.arc && hm < 1)) { mult *= hm; extra.push(heightNote(hm)) } }
    if (h.weapon === 'staff' && SPELL_CARDS.has(id)) extra.push('ไม้เท้า ×' + STAFF_SPELL);
    if (rule.perLevel) bonus += Math.round(rule.perLevel * Math.max(0, d0));
    if (rule.upLevel && d0 < 0) { bonus += rule.upLevel * -d0; extra.push('ขึ้นสูง +' + rule.upLevel * -d0) }
    if (rule.aoe === 'splash' && d0 >= 1) { mult *= 1.5; extra.push('ต่ำกว่า ×1.5') }
    out.target = t; { const F = st.loan?.force; if (F && !F.done && id === F.card && t.kind === F.on) F.done = true }
    out.side = t.face ? sideOf(t, h) : 'front'; const sm = sideMult(st, h, t, extra), first = bondHit(st, id, extra); if (first) bondTick(st, SPELL_CARDS.has(id) ? 'luna' : 'kier');
    for (let i = 0; i < (rule.hits || 1); i++) {
      if (!alive(t)) break;
      const crit = (st.rng || Math.random)() < critOf(st, h), en = [], em = elMult(st, cardEl(id, h), t, en), r = hurt(st, t, (rule.dmg + bonus + (i ? 0 : first) + cardBonus(h, id)) * mult * sm * em * jobMult(h, id) * weakMult(h) * (crit ? CRIT.mult : 1), rule); out.hits.push({ target: t, damage: r.damage, notes: [...extra, ...en, ...r.notes], crit });
    }
    /* area cards: ดาบหมุน hits everyone next to the hero, ทุบธรณี everyone next to the target */
    if (rule.aoe) { const c = rule.aoe === 'self' ? h : t; for (const o of opponents(st, h)) { if (o === t || dist(o, c) > 1) continue; const g2 = gap(st, h, o); if (rule.aoe === 'splash' && g2 <= -2) continue; const crit = (st.rng || Math.random)() < critOf(st, h), r = hurt(st, o, (rule.dmg + cardBonus(h, id)) * (rule.aoe === 'splash' ? (g2 >= 1 ? 1.5 : 1) * (h.ambush || 1) : mult) * sideMult(st, h, o) * (crit ? CRIT.mult : 1)); out.hits.push({ target: o, damage: r.damage, notes: r.notes, crit, splash: true }) } }
    if (rule.pierce) { const du = Math.abs(t.u - h.u) >= Math.abs(t.v - h.v) ? Math.sign(t.u - h.u) : 0, dv = du ? 0 : Math.sign(t.v - h.v); for (let k = 1; k < rule.pierce + 1 && (rule.pierceAll || !out.pierced); k++) { const o = opponents(st, h).find(x => x !== t && x.u === t.u + du * k && x.v === t.v + dv * k); if (o) { const r = hurt(st, o, (rule.dmg + cardBonus(h, id)) * mult * sm * elMult(st, cardEl(id, h), o, [])); out.hits.push({ target: o, damage: r.damage, notes: ['ทะลุ', ...r.notes], crit: false, splash: true }); out.pierced = o } } }
    if (rule.chain) { const nx = opponents(st, h).filter(x => x !== t && dist(x, t) <= rule.chain.r).sort((a, b) => dist(a, t) - dist(b, t))[0]; if (nx && (st.rng || Math.random)() < rule.chain.p) { const r = hurt(st, nx, (rule.dmg + cardBonus(h, id)) * .8 * elMult(st, cardEl(id, h), nx, [])); out.hits.push({ target: nx, damage: r.damage, notes: ['เด้งต่อ', ...r.notes], crit: false, splash: true }); out.chained = nx; if (CARD_STATUS[id] && r.damage > 0) { const k = inflict(st, nx, CARD_STATUS[id][0], statusP(h, CARD_STATUS[id][1])); if (k) (out.statuses ||= []).push({ unit: nx, kind: k }) } } }
    if (rule.team) { for (const al of st.units.filter(u => u.side === h.side && u !== h && alive(u) && dist(u, t) <= 1)) { if (!alive(t)) break; const r = hurt(st, t, rule.team); out.hits.push({ target: t, damage: r.damage, notes: [al.name + ' ตีเสริม', ...r.notes], crit: false, by: al }); (out.team ||= []).push(al) } }
    if (rule.burst) { t.marks = 0; if (t.sts) delete t.sts.mark }
    if (rule.mark && alive(t)) { t.marks = Math.min(3, (t.marks || 0) + 1); (t.sts ||= {}).mark = STATUS.mark.turns; out.marked = { unit: t, n: t.marks }; st.log.push(t.name + ' ติดตรา ' + t.marks + ' ชั้น') }
    if (rule.seed && alive(t)) { (t.sts ||= {}).seed = STATUS.seed.turns; t.seedBy = h.id; (out.statuses ||= []).push({ unit: t, kind: 'seed' }) }
    const rooted = t.side === 'monster' && MON_ANCHOR[t.kind]; if (rooted && (rule.swap || rule.throwBack)) out.rooted = true;
    if (rule.swap && alive(t) && !rooted) { const a0 = { u: h.u, v: h.v }, b0 = { u: t.u, v: t.v }; h.u = b0.u; h.v = b0.v; t.u = a0.u; t.v = a0.v; t._mvT = st.turns; out.swap = { hero: { from: a0, to: b0 }, target: { from: b0, to: a0 } } }
    if (rule.throwBack && alive(t) && !rooted) { const su = Math.sign(h.u - t.u), sv = su ? 0 : Math.sign(h.v - t.v), b0 = { u: t.u, v: t.v };
      for (let k = rule.throwBack; k >= 1; k--) { const u = h.u + su * k, v = h.v + sv * k; if (!free(st, u, v, t)) continue; let ok = true; for (let j = 1; j < k; j++) if (kind(st, h.u + su * j, h.v + sv * j) === 'blocked') ok = false; if (!ok) continue;
        t.u = u; t.v = v; t._mvT = st.turns; const drop = Math.max(0, lv(st, b0.u, b0.v) - lv(st, u, v)), fd = drop ? Math.min(t.hp - floorOf(t), 5 * drop) : 0; if (fd > 0) t.hp -= fd; out.thrown = { from: b0, to: { u, v }, fall: fd }; st.log.push(t.name + ' ถูกเหวี่ยงไป ' + k + ' ช่อง' + (fd ? ' ตก −' + fd : '')); break } }
    if (rule.tile) { out.tiles = []; const R = rule.tileR || 0; for (let du = -R; du <= R; du++) for (let dv = -R; dv <= R; dv++) { if (Math.abs(du) + Math.abs(dv) > R) continue; const u = t.u + du, v = t.v + dv; if (setTile(st, u, v, rule.tile, 2)) out.tiles.push({ u, v, k: rule.tile }) } st.log.push((rule.tile === 'fire' ? 'เปลวไฟลุกบนพื้น ' : 'พื้นเป็นน้ำแข็งลื่น ') + out.tiles.length + ' ช่อง (2 เทิร์น)') }
    if (rule.pillar && alive(t)) { const du = t.u - h.u, dv = t.v - h.v, su = Math.abs(du) >= Math.abs(dv) ? Math.sign(du) : 0, sv = su ? 0 : Math.sign(dv), u = t.u + su, v = t.v + sv;
      if (free(st, u, v, null) && setTile(st, u, v, 'stone', 2)) { out.tiles = [{ u, v, k: 'stone' }]; st.log.push('เสาหินผุดขึ้นข้างหลัง ' + t.name + ' (2 เทิร์น)') } }
    if (h.coat && alive(t) && out.hits.some(x => x.target === t && x.damage > 0)) { const k2 = inflict(st, t, h.coat[0], h.coat[1]); if (k2) (out.statuses ||= []).push({ unit: t, kind: k2 }); out.coated = h.coat[0]; h.coat = null }
    { const th = MON_THORN[t.kind]; if (th && dist(h, t) <= 1 && out.hits.some(x => x.target === t && x.damage > 0)) { const r = hurt(st, h, th); out.thorns = r.damage; st.log.push(h.name + ' โดนหนาม −' + r.damage) } }
    if (rule.drain) { const b0 = h.hp, got = out.hits.some(x => x.damage > 0) ? rule.drain : 0; h.hp = Math.min(h.maxHp, h.hp + got); out.drain = h.hp - b0 }
    if (rule.evadeAfter) { h.evade = 1; out.evade = true }
    if (rule.counterAfter) { h.counter = 1; out.counter = true }
    if (rule.focusAfter) { h.focus = rule.focusAfter; out.focus = rule.focusAfter }
    if (rule.turnAway && alive(t)) { const OPP = { SE: 'NW', NW: 'SE', SW: 'NE', NE: 'SW' }; t.face = OPP[faceOf(t, h)]; out.turned = t }
    if (rule.guardAfter) { h.guard = Math.max(h.guard, rule.guardAfter); out.guard = h.guard }
    const total = out.hits.reduce((a, x) => a + x.damage, 0);
    st.log.push(h.name + ' ' + name + ' −' + total + (out.hits[0]?.notes.length ? ' (' + out.hits[0].notes.join(', ') + ')' : ''));
    if (rule.douse) { const du = Math.sign(t.u - h.u), dv = Math.sign(t.v - h.v), line = u => u === t || (u.side === h.side && (du ? u.v === h.v && Math.sign(u.u - h.u) !== -du && Math.abs(u.u - h.u) <= Math.abs(t.u - h.u) : u.u === h.u && Math.sign(u.v - h.v) !== -dv && Math.abs(u.v - h.v) <= Math.abs(t.v - h.v)));
      out.doused = st.units.filter(u => alive(u) && u.sts?.burn && line(u)); for (const u of out.doused) delete u.sts.burn }
    if (rule.vortex) { out.pulled = []; for (const o of opponents(st, h)) { if (o === t || !alive(o) || dist(o, t) > rule.vortex + 1) continue; const from = { u: o.u, v: o.v }; if (shove(st, o, t, -1)) out.pulled.push({ unit: o, from }) } if (out.pulled.length) st.log.push('วงวนดูด ' + out.pulled.length + ' ตัว') }
    if (alive(t) && (rule.push || rule.pull)) { const fu = t.u, fv = t.v, n = rule.pull ? 1 : Math.max(1, rule.push | 0); let steps = 0;
      for (let k = 0; k < n; k++) { const behind = rule.push ? blocker(st, t, h) : null, sv = shove(st, t, h, rule.push ? 1 : -1); if (sv) { steps++; continue } if (sv === null) { out.rooted = true; break }
        if (rule.push) { bump(st, t, out, rule.bumpDmg); if (out.bump && rule.bumpStatus && alive(t)) { const k2 = inflict(st, t, rule.bumpStatus, 1); if (k2) (out.statuses ||= []).push({ unit: t, kind: k2 }) }
          if (rule.bounce && behind && alive(behind)) { const r2 = hurt(st, behind, rule.bounce); out.hits.push({ target: behind, damage: r2.damage, notes: ['โดนชนกระดอน', ...r2.notes], crit: false, splash: true }); out.bounce = { unit: behind, damage: r2.damage } } }
        break }
      out.moved = steps > 0; if (steps) out.pushSteps = steps; if (out.moved) { const drop = lv(st, fu, fv) - lv(st, t.u, t.v); if (drop >= 2 && !t.fly) { const fd = Math.min(t.hp - floorOf(t), Math.round(5 * drop)); t.hp -= fd; out.fall = { drop, damage: fd }; st.log.push(t.name + ' ตกลง ' + drop + ' ระดับ −' + fd) } } }
    if (rule.push && rule.aoe === 'self') { out.pulled = []; for (const o of new Set(out.hits.filter(x => x.splash).map(x => x.target))) { if (!alive(o)) continue; const from = { u: o.u, v: o.v }, sv = shove(st, o, h, 1); if (sv) out.pulled.push({ unit: o, from }); else if (sv === false) bump(st, o, out) } }   /* v98.1648 */
    if (rule.slow && alive(t)) { t.slowed = 1; out.slowed = t }
    if (rule.slowAll) for (const o of new Set(out.hits.filter(x => x.damage > 0).map(x => x.target))) if (alive(o)) { o.slowed = 1; out.slowed ||= o }
    if (rule.retreat) { const from = { u: h.u, v: h.v }; let k = 0; for (; k < rule.retreat; k++) if (!shove(st, h, t, 1)) break; if (k) out.retreat = { from, to: { u: h.u, v: h.v } } }
    if (CARD_STATUS[id] && out.hits.some(x => x.target === t && x.damage > 0)) { const k = inflict(st, t, CARD_STATUS[id][0], statusP(h, CARD_STATUS[id][1])); if (k) out.status = { unit: t, kind: k } }   /* v97.19 */
    if (CARD_STATUS[id] && rule.statusAll) { out.statuses = []; for (const o of new Set(out.hits.filter(x => x.damage > 0 && x.target !== t).map(x => x.target))) { const k = inflict(st, o, CARD_STATUS[id][0], statusP(h, CARD_STATUS[id][1])); if (k) out.statuses.push({ unit: o, kind: k }) } }   /* v98.1019 · splash cards that mark everyone they hit */
    st.rules?.onCard?.(st, rule);
    checkOutcome(st);
    return out;
  }
  /* ---------- v97 · damage preview (no side effects: no crit, nothing consumed, secret elements stay secret) ---------- */
  function soak(st, tgt, raw, guardLeft, o) {
    let d = Math.max(1, Math.round(raw)); const notes = [];
    if (kind(st, tgt.u, tgt.v) === 'cover' && !o?.arc) { d = Math.max(1, Math.round(d * (1 - KINDS.cover.reduce))); notes.push('กำบัง −30%') }
    if (st.cards && tgt.sts?.sunder) { d = Math.round(d * 1.2); notes.push('เกราะแตก ×1.2') }
    if (st.cards && armorOf(tgt) > 0 && d > 1 && !tgt.sts?.sunder) { const a = Math.min(armorOf(tgt), d - 1); d -= a; notes.push('เกราะ −' + a) }
    if (guardLeft.v > 0) { const a = Math.min(guardLeft.v, d); guardLeft.v -= a; d -= a; notes.push('ป้องกัน −' + a) }
    return { damage: d, notes };
  }
  /* what combat card `index` would do to the target it would pick now: { target, perHit, hits, total, kill, notes, critTotal } · { self:true } for self cards · null when nothing in range */
  function preview(st, index) {
    const c = st.deck?.combat.hand[index], rule = c && ruleOf(hero(st), c.id); if (!rule) return null; if (rule.self) return { self: true };
    const h = hero(st), t = pickTarget(st, rule); if (!t) return null; wearLine(st, h, c.id, t);
    const d0 = gap(st, h, t), notes = []; let bonus = 0, mult = 1;
    if (rule.behind && t.face && faceOf(t, h) !== t.face) { bonus = rule.behind; notes.push('ข้างหลัง +' + rule.behind) }
    { const n = owed(st, h, rule); if (n) { bonus += n; notes.push((rule.oath ? 'รับศีล +' : 'คืนแรง +') + n) } }
    if (h.ambush) { mult *= h.ambush; notes.push((h.ambush === 1.6 ? 'ซุ่ม' : 'เสริมพลัง') + ' ×' + h.ambush) }
    if (rule.leap) { const k = d0 > 0 ? 1 + .25 * Math.min(3, d0) : .85; mult *= k; notes.push(d0 > 0 ? 'กระโจนจากที่สูง ×' + k.toFixed(2) : 'ระดับเดียวกัน ×0.85') }
    else { const hm = heightMult(st, h, t); if (hm !== 1 && !(rule.arc && hm < 1)) { mult *= hm; notes.push(heightNote(hm)) } }
    if (h.weapon === 'staff' && SPELL_CARDS.has(c.id)) notes.push('ไม้เท้า ×' + STAFF_SPELL);
    if (rule.perLevel) bonus += Math.round(rule.perLevel * Math.max(0, d0));
    if (rule.aoe === 'splash' && d0 >= 1) { mult *= 1.5; notes.push('ต่ำกว่า ×1.5') }
    const W = EW(), el = cardEl(c.id, h), em = W && el ? W.mult(el, elOf(t)) : 1; if (em !== 1 && !W.isSecret(el)) notes.push(W.note(el, elOf(t)));
    mult *= sideMult(st, h, t, notes);
    const first = bondHit(st, c.id, notes), k1 = mult * em * jobMult(h, c.id), raw = (rule.dmg + bonus + cardBonus(h, c.id)) * k1, guard = { v: t.guard || 0 }, n = rule.hits || 1, hb = h.flow ? i => { const x = habitHit(st, t, h, i ? null : c.id, !i && t.dodgeT !== st.turns); return { ...x, m: x.m * stanceHit(st, t, h) } } : () => ({ m: 1 }); let total = 0, last = null; { const x = hb(0); if (x.note) notes.push(x.note); if (x.beat) notes.push('แก้ทางได้') }
    for (let i = 0; i < n; i++) { last = soak(st, t, (raw + (i ? 0 : first * k1)) * hb(i).m, guard, rule); total += last.damage }
    if (h.flow && h.pips >= pipsOf(h)) notes.push('ปล่อยท่า' + RELEASE_TH[h.flow[1]]);   /* v98.1802 */
    if (t.straps) { total = sideOf(t, h) === 'front' ? 0 : Math.min(t.hp, n); delete t.cutSide; notes.length = 0; notes.push(total ? 'ตัดสายรัดได้ ' + total + ' เส้น' : 'ตีด้านหน้าไม่มีผล') }
    { const no = st.rules?.noHarm?.(st, t, el, true); if (no) { total = 0; last = { damage: 0, notes: [] }; notes.length = 0; notes.push(no) } }
    const all = [...new Set([...notes, ...(last?.notes || [])])];
    return { target: t, perHit: last ? last.damage : 0, hits: n, total, kill: total >= t.hp, notes: all, critTotal: Math.round(total * CRIT.mult) };
  }
  /* ---------- v97 · Auto: the next thing the hero should do this turn ({type:'combat'|'moveCard'|'walk'|'end', …}) ---------- */
  /* v98.1779 · leading a person out: walk to the nearest exit, but wait when he / she is far behind */
  function leadOut(st) {
    const h = hero(st), P = st.rules?.escortAt?.(st), C = st.obj?.type === 'escort' && st.obj.cells; if (!P || !C || dist(h, P) > 4 || C.some(c => c.u === h.u && c.v === h.v)) return null;
    if (st.mp <= 0) { let pick = null; if (crystals(st)) st.deck.movement.hand.forEach((c, i) => { const m = deckLib().MOVE[c.id]; if (m && h.stamina >= m.stamina && (!pick || m.move > pick.m)) pick = { i, m: m.move } }); return pick ? { type: 'moveCard', index: pick.i } : null }
    const F = C.map(c => distField(st, c)), far = e => Math.min(...F.map(f => f.get(key(e.u, e.v)) ?? 1e6)); let b = null, bs = far(h); for (const e of reach(st, h).values()) { const x = far(e) + e.cost * .01; if (x < bs) { bs = x; b = e } }
    return b && (b.u !== h.u || b.v !== h.v) ? { type: 'walk', to: { u: b.u, v: b.v } } : null;
  }
  function autoPlan(st) {
    if (!st.cards || st.outcome || st.turn !== 'hero') return { type: 'end' };
    const h = hero(st), foes = opponents(st, h).filter(x => !x.prop); if (!foes.length) return leadOut(st) || { type: 'end' };
    const TD = deckLib(), left = crystals(st), hand = st.deck.combat.hand;
    { /* v98.1332 · staff team cards: buff before the hit when an ally stands close · team heal / shield when someone near is hurt */
      const near = r => st.units.filter(u => u.side === h.side && alive(u) && dist(u, h) <= r.aura.r), auraAt = test => hand.findIndex((c, k) => { const r = CARD[c.id]; return r?.aura && test(r, near(r)) && !combatBlock(st, k) });
      let i = left ? auraAt((r, g) => (r.aura.heal || r.aura.guard) && g.some(u => u.hp < u.maxHp * .45) && g.length > 1) : -1; if (i >= 0) return { type: 'combat', index: i };
      i = left >= 2 && !st.acted ? auraAt((r, g) => r.aura.amp && !h.ambush && g.length > 1 && foes.some(o => dist(o, h) <= 4)) : -1; if (i >= 0) return { type: 'combat', index: i } }
    if (left && !st.acted) {   // 1. the hit that does the most (a kill counts triple)
      let best = null;
      hand.forEach((c, i) => { const r = CARD[c.id]; if (!r || r.self || combatBlock(st, i)) return; const pv = preview(st, i); if (!pv || pv.self) return; const sc = pv.total * (pv.kill ? 3 : 1) - r.st * .3; if (!best || sc > best.sc) best = { i, sc } });
      if (best) return { type: 'combat', index: best.i };
    }
    if (left && h.hp < h.maxHp * .4) {   // 2. hurt: heal / guard / dodge
      const i = hand.findIndex((c, k) => { const r = CARD[c.id]; return r?.self && (r.heal || r.guard || r.evade || r.counter || r.aura?.heal || r.aura?.guard) && !combatBlock(st, k) }); if (i >= 0) return { type: 'combat', index: i };
    }
    if (left && h.stamina < 25) { const i = hand.findIndex((c, k) => CARD[c.id]?.restore && !combatBlock(st, k)); if (i >= 0) return { type: 'combat', index: i } }
    if (st.obj?.type === 'escort') { const go = leadOut(st); if (go || !st.rules?.autoFights) return go || { type: 'end' } }
    if (!st.acted) {   // 3. close in: walk with the points we have, else spend a crystal on the biggest move card
      const reachR = Math.max(1, ...hand.map((c, i) => { const r = CARD[c.id]; return r && !r.self && h.stamina >= r.st ? r.range : 0 }));
      let best = null, bs = 1e9;
      for (const o of foes) { const f = distField(st, o), cur = f.get(key(h.u, h.v)) ?? 1e6; if (st.mp > 0) for (const e of reach(st, h).values()) { const d = f.get(key(e.u, e.v)) ?? 1e6, inR = dist(e, o) <= reachR && (reachR > 1 || Math.abs(gap(st, e, o)) <= 1), sc = (inR ? -100 : 0) + d + e.cost * .05 + (inR && reachR > 1 ? -dist(e, o) * -.5 : 0); if (sc < bs && (e.u !== h.u || e.v !== h.v) && (inR ? dist(h, o) > reachR || Math.abs(gap(st, h, o)) > 1 : d < cur)) { bs = sc; best = { type: 'walk', to: { u: e.u, v: e.v } } } } }
      if (best) return best;
      if (left && st.mp === 0 && foes.every(o => dist(h, o) > reachR)) {
        let pick = null; st.deck.movement.hand.forEach((c, i) => { const m = TD.MOVE[c.id]; if (m && h.stamina >= m.stamina && (!pick || m.move > pick.m)) pick = { i, m: m.move } });
        if (pick) return { type: 'moveCard', index: pick.i };
      }
    }
    return { type: 'end' };
  }
  /* ---------- v97.08 · one-click play: the game picks the card ----------
     autoAttack(st, id): the best way to hit that enemy this turn — a combat card from here, or walk (with the points left, or a move card)
       to a cell from where a card reaches it. → {index, to?, moveCard?, pv} | {reason}
     autoWalk(st, to): walk there with the points left, else the smallest move card that makes it reachable. → {moveCard?} | {reason} */
  function bestHit(st, h, id) {
    let best = null; const keep = st.target; st.target = id;
    st.deck.combat.hand.forEach((c, i) => { const r = CARD[c.id]; if (!r || r.self || combatBlock(st, i)) return; if (pickTarget(st, r)?.id !== id) return; const pv = preview(st, i); if (!pv || pv.self) return;
      const sc = pv.total * (pv.kill ? 3 : 1) - r.st * .3; if (!best || sc > best.sc) best = { index: i, sc, pv } });
    st.target = keep; return best;
  }
  /* v98.1006 · NO walk-and-attack in one click: a hit is offered only when a card in hand reaches the foe from where the hero stands. Out of reach → {reason} saying WHY and what to do (walk next to it first).
     Walking itself is separate: a move card (1 crystal + stamina), or the one-cell emergency step when no move card can be played at all. */
  function emergencyOk(st) {
    if (!st.cards || st.outcome || st.turn !== 'hero' || st.emergency) return false;
    const h = hero(st), TD = deckLib(); if (h.sts?.bind) return false;
    return !st.deck.movement.hand.some(c => { const m = TD.MOVE[c.id]; return m && h.stamina >= m.stamina });   /* no usable move card: empty hand, or not enough stamina for every one */
  }
  function playEmergency(st) {
    if (!emergencyOk(st)) return { ok: false, reason: st.emergency ? 'เดินฉุกเฉินใช้ไปแล้วในเทิร์นนี้' : 'ยังมีไพ่เดินที่ใช้ได้ — ใช้ไพ่เดินแทน' };
    st.emergency = 1; st.mp += 1; st.log.push('เดินฉุกเฉิน +1 ช่อง'); return { ok: true, move: 1 };
  }
  function attackWhy(st, id) {
    if (!st.cards || st.outcome || st.turn !== 'hero') return 'ไม่ใช่ตาคุณ';
    const h = hero(st), t = st.units.find(u => u.id === id && alive(u)); if (!t) return 'ไม่มีเป้านี้';
    if (!crystals(st)) return 'คริสตัลหมดแล้วในเทิร์นนี้';
    if (bestHit(st, h, id)) return '';
    const TD = deckLib(), canWalk = h.sts?.bind ? false : (st.mp > 0 || st.deck.movement.hand.some(c => { const m = TD.MOVE[c.id]; return m && h.stamina >= m.stamina }) || emergencyOk(st));
    const anyCard = st.deck.combat.hand.some(c => { const r = CARD[c.id]; return r && !r.self && h.stamina >= r.st });
    if (!anyCard) return 'ไม่มีไพ่โจมตีที่ใช้ได้ตอนนี้ (แรงไม่พอหรือไม่มีไพ่) · ดูดซับคริสตัลเพื่อฟื้นแรง หรือหลอมคริสตัลสลับไพ่ใหม่';
    if (!canWalk) return 'อยู่ไกลเกินระยะไพ่ และเดินไม่ได้ (ไม่มีไพ่เดินที่ใช้ได้ / แรงไม่พอ)';
    return 'อยู่ไกลเกินระยะไพ่โจมตี — ต้องเดินเข้าไปใกล้ก่อน (ใช้ไพ่เดิน) แล้วค่อยเลือกไพ่โจมตี';
  }
  function autoAttack(st, id) {
    if (!st.cards || st.outcome || st.turn !== 'hero') return { reason: 'ไม่ใช่ตาคุณ' };
    const h = hero(st), t = st.units.find(u => u.id === id && alive(u)); if (!t) return { reason: 'ไม่มีเป้านี้' };
    if (!crystals(st)) return { reason: 'คริสตัลหมดแล้วในเทิร์นนี้' };
    const here = bestHit(st, h, id); if (here) return { index: here.index, pv: here.pv };
    return { reason: attackWhy(st, id) };
  }
  /* v98.244 · the move card in hand that reaches farthest (stamina + a crystal available) → {index, move, name} | null — its range is shown as the yellow layer and a click beyond the free walk plays exactly this card */
  function farMove(st) {
    if (!st.cards || st.outcome || st.turn !== 'hero' || st.acted || !crystals(st)) return null;
    const h = hero(st), TD = deckLib(); let best = null;
    st.deck.movement.hand.forEach((c, i) => { const m = TD.MOVE[c.id]; if (!m || h.stamina < m.stamina) return; if (!best || m.move > best.move) best = { index: i, move: m.move, name: m.name } });
    return best;
  }
  /* v98.1078 · walking with up to TWO steps this turn (the two-layer range): every way to add walking points — one move card (1 crystal + its stamina),
     two move cards (2 crystals, stamina for both), a move card then the emergency step (allowed only when no other move card is usable after it),
     or the emergency step alone (no usable move card). The emergency step stays once per turn, so "emergency ×2" never appears.
     moveSteps(st) → [{move, stamina, steps:[{uid,id,move}|{emergency:true,move:1}]}] */
  function moveSteps(st) {
    if (!st.cards || st.outcome || st.turn !== 'hero' || st.acted) return [];
    const h = hero(st); if (h.sts?.bind) return [];
    const TD = deckLib(), cr = crystals(st), hand = st.deck.movement.hand, out = [];
    const usable = (stam, skip) => hand.map((c, i) => ({ c, i, m: TD.MOVE[c.id] })).filter(x => x.m && x.i !== skip && stam >= x.m.stamina);
    const step = x => ({ uid: x.c.uid, id: x.c.id, move: x.m.move });
    if (cr >= 1) for (const x of usable(h.stamina)) {
      out.push({ move: x.m.move, stamina: x.m.stamina, steps: [step(x)] });
      const rest = usable(h.stamina - x.m.stamina, x.i);
      if (cr >= 2) for (const y of rest) if (y.i > x.i) out.push({ move: x.m.move + y.m.move, stamina: x.m.stamina + y.m.stamina, steps: [step(x), step(y)] });
      if (!st.emergency && !rest.length) out.push({ move: x.m.move + 1, stamina: x.m.stamina, steps: [step(x), { emergency: true, move: 1 }] });
    }
    if (emergencyOk(st)) out.push({ move: 1, stamina: 0, steps: [{ emergency: true, move: 1 }] });
    return out;
  }
  const better = (a, b) => !b || a.move > b.move || (a.move === b.move && a.stamina < b.stamina);
  /* the farthest one-step and two-step options → { one, two } (either may be null) */
  function movePlan(st) { let one = null, two = null; for (const o of moveSteps(st)) { if (o.steps.length === 1) { if (better(o, one)) one = o } else if (better(o, two)) two = o } return { one, two } }
  /* the cheapest option that reaches `to` (fewest steps, then the shortest card, then the least stamina) → option | null */
  function walkPlan(st, to) {
    const h = hero(st), k = key(to.u, to.v);
    const opts = moveSteps(st).sort((a, b) => a.steps.length - b.steps.length || a.move - b.move || a.stamina - b.stamina);
    for (const o of opts) if (reach(st, h, st.mp + o.move).has(k)) return o;
    return null;
  }
  function autoWalk(st, to) {
    if (!st.cards || st.outcome || st.turn !== 'hero') return { reason: 'ไม่ใช่ตาคุณ' };
    if (st.acted) return { reason: 'โจมตีแล้ว เดินต่อไม่ได้' };
    const h = hero(st), k = key(to.u, to.v); if (to.u === h.u && to.v === h.v) return { reason: 'ยืนอยู่ตรงนี้แล้ว' };
    if (st.mp > 0 && reach(st, h).has(k)) return { moveCard: null };
    const adj = Math.abs(to.u - h.u) + Math.abs(to.v - h.v) === 1 && reach(st, h, 1).has(k);
    if (emergencyOk(st) && adj) return { emergency: true };   /* v98.1006 · no move card can be played: one free cell */
    if (!crystals(st)) return { reason: 'คริสตัลหมดแล้ว · เดินไม่ถึง' };
    const TD = deckLib(); let pick = null;
    st.deck.movement.hand.forEach((c, i) => { const m = TD.MOVE[c.id]; if (!m || h.stamina < m.stamina) return; if (!reach(st, h, st.mp + m.move).has(k)) return; if (!pick || m.move < pick.move || (m.move === pick.move && m.stamina < pick.stamina)) pick = { i, move: m.move, stamina: m.stamina } });
    return pick ? { moveCard: pick.i } : { reason: emergencyOk(st) ? 'เดินไม่ได้ไกลกว่า 1 ช่อง (เดินฉุกเฉิน: แรงไม่พอใช้ไพ่เดิน หรือไม่มีไพ่เดิน) · คลิกช่องที่ติดกับตัวเอก' : st.deck.movement.hand.length ? 'ไกลเกินไพ่เดินที่มี หรือแรงไม่พอ' : 'ไม่มีไพ่เดินในมือ' };
  }
  /* v98.1006 · spend 1 crystal: +CRYSTAL_STAMINA stamina (works with 2 crystals too) */
  function crystalStamina(st) {
    if (!st.cards || st.outcome || st.turn !== 'hero') return { ok: false, reason: 'ไม่ใช่ตาคุณ' };
    if (!crystals(st)) return { ok: false, reason: 'คริสตัลหมดแล้วในเทิร์นนี้' };
    const h = hero(st); if (h.stamina >= (h.stMax || 100)) return { ok: false, reason: 'แรงเต็มแล้ว' };
    st.spent++; const b = h.stamina; h.stamina = Math.min(h.stMax || 100, h.stamina + CRYSTAL_STAMINA); st.log.push('ดูดซับคริสตัล แรง +' + (h.stamina - b));
    return { ok: true, stamina: h.stamina - b };
  }
  /* v98.1006 · spend 1 crystal: put the whole hand (both groups; loaned cards stay) into the discard pile and draw a fresh hand. Once per turn. */
  function redrawHand(st) {
    if (!st.cards || st.outcome || st.turn !== 'hero') return { ok: false, reason: 'ไม่ใช่ตาคุณ' };
    if (st.redrawn) return { ok: false, reason: 'จั่วมือใหม่ได้ 1 ครั้งต่อเทิร์น' };
    if (!crystals(st)) return { ok: false, reason: 'คริสตัลหมดแล้วในเทิร์นนี้' };
    st.spent++; st.redrawn = 1;
    for (const g of ['movement', 'combat']) { const p = st.deck[g]; for (let i = p.hand.length - 1; i >= 0; i--) if (!p.hand[i].loan) spend(st, g, i) }
    const drawn = fillHands(st); st.drawn = [...(st.drawn || []), ...drawn];
    st.log.push('หลอมคริสตัล สลับไพ่ใหม่ทั้งมือ'); return { ok: true, drawn };
  }
  /* dive: a free cell next to the target, the one closest to where the hero stands */
  function leapSpot(st, h, t) { let best = null; for (const [du, dv] of DIRS) { const u = t.u + du, v = t.v + dv; if (!free(st, u, v, h) && !(u === h.u && v === h.v)) continue; const d = Math.abs(u - h.u) + Math.abs(v - h.v); if (!best || d < best.d) best = { u, v, d } } return best && { u: best.u, v: best.v } }
  /* v98.1166 · COLLISION: a push that cannot move the target because something is in the way (blocked cell, another unit, a wall 2+ levels higher, the map edge) slams it into the obstacle:
     it takes BUMP_DMG extra damage and is STUNNED (skips its next turn). A pull never collides. out.bump = {damage} for the UI. */
  const BUMP_DMG = 8;
  /* the unit standing in the cell a push would move t into (for bounce) */
  function blocker(st, t, from) { const du = t.u - from.u, dv = t.v - from.v, su = Math.abs(du) >= Math.abs(dv) ? Math.sign(du) : 0, sv = su ? 0 : Math.sign(dv); return st.units.find(x => x !== t && alive(x) && overlap(st, x, t.u + su, t.v + sv)) || null }
  function bump(st, t, out, dmg = BUMP_DMG) {
    if (!alive(t)) return; const d = Math.max(0, Math.min(t.hp - floorOf(t), dmg));
    t.hp -= d; t.stun = 1; out.bump = { unit: t, damage: d }; st.log.push(t.name + ' ชนสิ่งกีดขวาง −' + d + ' · มึนงง (สตันท์)');
  }
  /* push (dir 1) the target one cell away from `from`, or pull (dir −1) it one cell toward; stays put when blocked */
  function shove(st, t, from, dir) {
    if ((t.side === 'monster' && MON_ANCHOR[t.kind]) || isBig(st, t)) return null;   /* v98.1438 · a 2×2 boss does not budge either */   /* v98.1325 · rooted: does not move, and does not count as a collision */
    if (t.brace && st.turn !== 'hero') return null;   /* v98.1645 · ตะปูยึดพื้น (his own step back still works) */
    const du = t.u - from.u, dv = t.v - from.v, su = Math.abs(du) >= Math.abs(dv) ? Math.sign(du) : 0, sv = su ? 0 : Math.sign(dv);
    const nu = t.u + su * dir, nv = t.v + sv * dir;
    if (dir < 0 && nu === from.u && nv === from.v) return false;
    if (!free(st, nu, nv, t) || lv(st, nu, nv) - lv(st, t.u, t.v) > 1) return false;
    t.u = nu; t.v = nv; t._mvT = st.turns; return true;
  }
  const setLoan = (st, L) => { st.loan = L; if (st.cards) { const drawn = []; ensureLoan(st, drawn); st.drawn = [...(st.drawn || []), ...drawn] } };
  /* v98.359 · what can be played right now (for the card chooser next to a clicked target / cell):
     attackOptions(st, id) → the attack cards in hand that reach this foe from where the hero stands, best damage first (with the damage preview)
     walkOptions(st, to)   → { free } when the walking points already in hand reach the cell · else { cards:[move cards that would reach it] } */
  function attackOptions(st, id) {
    if (!st.cards || st.outcome || st.turn !== 'hero' || st.acted) return [];
    const h = hero(st), keep = st.target, out = []; st.target = id;
    st.deck.combat.hand.forEach((c, i) => { const r = CARD[c.id]; if (!r || r.self || combatBlock(st, i)) return; if (pickTarget(st, r)?.id !== id) return; const pv = preview(st, i); if (!pv || pv.self) return; out.push({ index: i, uid: c.uid, id: c.id, pv, stamina: r.st, el: cardEl(c.id, h) }) });
    st.target = keep; return out.sort((a, b) => b.pv.total - a.pv.total);
  }
  function walkOptions(st, to) {
    if (!st.cards || st.outcome || st.turn !== 'hero') return { reason: 'ไม่ใช่ตาคุณ' };
    const h = hero(st), TD = deckLib(), key = to.u + ',' + to.v, free = st.mp > 0 ? reach(st, h, st.mp).get(key) : null;
    if (free && free.cost > 0) return { free: true, cost: free.cost, cards: [] };
    if (!crystals(st)) return { reason: 'คริสตัลหมดแล้วในเทิร์นนี้' };
    const cards = []; st.deck.movement.hand.forEach((c, i) => { const m = TD.MOVE[c.id]; if (!m || h.stamina < m.stamina) return; const e = reach(st, h, st.mp + m.move).get(key); if (e && e.cost > 0) cards.push({ index: i, uid: c.uid, id: c.id, name: m.name, move: m.move, stamina: m.stamina, cost: e.cost }) });
    return { cards };
  }
  /* v98.1326 · COMBO TAGS (proposal §1 "shared properties"): what a card does to the board, read from its rule — shown on the hand preview and the new-card window, so the player sees which cards chain (push → bump / follow-up, brand → burst …) */
  function cardTags(id) { const r = CARD[id]; if (!r) return []; const t = [];
    if (r.push) t.push('ผลัก'); if (r.pull || r.vortex) t.push('ดึง'); if (r.bumpDmg || r.bounce || r.pillar) t.push('ชน'); if (r.swap) t.push('สลับ'); if (r.throwBack) t.push('เหวี่ยง');
    if (r.mark) t.push('ตรา'); if (r.burst) t.push('ใช้ตรา'); if (r.followUp) t.push('ต่อยอด'); if (r.team || r.baton || r.ward || r.aura) t.push('ทีม'); if (r.arc) t.push('ยิงโค้ง');
    if (r.leap || r.through || r.retreat) t.push('เคลื่อนที่'); if (r.aoe || r.vortex || r.pierce || r.chain || r.tileR) t.push('วงกว้าง'); if (r.tile || r.pillar) t.push('พื้น');
    if (r.weapon) t.push('อาวุธ: ' + r.weapon.map(w => WEAPON_TH[w] || w).join('/')); if (r.behind) t.push('ข้างหลัง'); if (r.high || r.perLevel || r.upLevel || r.perch || r.climb) t.push('ความสูง'); if (CARD_STATUS[id] || r.seed || r.slow || r.turnAway) t.push('สถานะ');
    if (r.guard || r.evade || r.evadeAfter || r.counter || r.mirror || r.guardAfter) t.push('ตั้งรับ'); if (r.heal || r.drain || r.restore || r.aura?.heal) t.push('ฟื้นฟู'); if (r.ambush || r.focus || r.aura?.amp) t.push('เสริมพลัง'); if (r.aura?.guard) t.push('ตั้งรับ');
    return t }
  const api = { readOf, TUNE, STANCE_TH, mixText, FIELD_TH, itemFree, itemCraft, ITEM_CRAFT, ITEM_TH, STEP_TH, itemReach, stepCost, HABIT, MON_HABIT, habitOf, habitHit, GROUND_TH, PIPS, pipsOf, FLOW_TH, RELEASE_TH,restOf, aiAct, care, waySpot, foeRead, dashTo, DARK, darkOf, doorOf, ruleOf, ultInfo, setBond, BOND_NAME, look, lookOf, stepList, WEAPON_TH, trait, reachOf, wearLine, shove, bossTurn, bossPlan, leapSpot, isSpell: id => SPELL_CARDS.has(id), spellLevel, SPELL_LEVEL, ITEM_LEVEL, STAFF_SPELL, TOME_STATUS, statusP, CARD_STATUS, applyWeapon, WEAPON_BASIC, cardTags, tileAt, setTile, setSignature, applyForge, cardEl, baseRule: id => CARD_BASE[id] || null, ITEM, ITEM_NAME, itemRule, itemDraw, itemBlock, useItem: cared(useItem), free, inside, insideCell, cost, overlap, isBig, attackOptions, walkOptions, setLoan, farMove, moveSteps, movePlan, walkPlan, evoChance, evolveCheck, evolveNow, objText, OBJ_TEXT, STATUS, inflict, tickStatus, beginAllyTurn, allyHit: cared(allyHit), allyPlan, allySkillNow: cared(allySkillNow), allyAuto, endAllyTurn, allyEstimate, preview, autoPlan, autoAttack, autoWalk, sideOf, faceOf, FACE_V, queue, runCT, endTurnCT, beginHeroTurn, SPELL_CARDS, cardBonus, WEAPON_EL, CARD_EL, lv, climbOk, heightMult, gap, meleeOk, ALLY_SKILL, LEARN, learned, skillsOf, SKILL_CD, skillBlock, allySkill: cared(allySkill), setOrder, monsters, allies, opponents, alliesTurn, aiAct, pickTarget, setTarget, checkOutcome, CRIT, CRYSTALS, CRYSTAL_STAMINA, HAND, crystals, refill, crystalStamina, redrawHand, emergencyOk, playEmergency: cared(playEmergency), attackWhy, CARD, cardRule, combatBlock, playMove: cared(playMove), playCombat: cared(playCombat), hurt, KINDS, distField, create, hero, monster, actor, foe, kind, reach, pathTo, canMove, move: cared(move), targets, damageFor, attack, endTurn, monsterTurn, dist, alive };
  root.FlatBattle = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
