// v94.06 · F2 progression (js/progression.js): hero levels, card unlock queue, companion levels, gear stars, recipes, battle XP.
const path = require('path');
const P = require(path.join(__dirname, '..', 'js', 'progression.js'));
global.window = global; require(path.join(__dirname, '..', 'js', 'flat-battle.js'));
const FB = global.FlatBattle;
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
const game = () => ({ hp: 50, inventory: [], village: { character: { level: 1, xp: 0, points: 0, stats: {} }, materials: { iron: 5, coal: 3, wood: 2 }, bag: { wolfFang: 2 } } });

// hero levels
let g = game(); P.sync(g);
ok(g.maxHp === 60 && g.maxStamina === 100, 'level 1: HP 60, stamina 100');
let ups = P.gainHero(g, 99); ok(!ups.length && g.village.character.xp === 99, 'below 100 XP: no level');
ups = P.gainHero(g, 1); ok(ups[0] === 2 && g.maxHp === 64 && g.maxStamina === 105 && g.hp === 54, 'level 2: HP max +4 (and heals +4), stamina +5');
ok(g.village.character.points === 2, 'stat points +2 per level');
ok(g.village.levelUnlocks.length === 1 && g.village.levelUnlocks[0].level === 2, 'card unlock queued at level 2');
ups = P.gainHero(g, 200 + 300); ok(ups.join() === '3,4' && g.maxHp === 72, 'multi-level gain');
ok(P.heroCombat(g).power === 1 && P.heroCombat(g).armor === 1, 'level 4: weapon cards +1 (every 3 levels), armour +1');
ok(P.heroNeed(1) === 100 && P.heroNeed(2) === 140 && P.heroNeed(9) === 420, 'XP curve 60 + 40 × level');
for (let lv = 2; lv <= 10; lv++) for (const c of P.LEVEL_CARDS[lv] || []) ok(FB.CARD[c.id], `level ${lv} card ${c.id} works in the flat battle`);
const old = game(); old.hp = 99; old.village.character.level = 3; P.sync(old); ok(old.maxHp === 68 && old.hp === 68, 'old save synced from its level');

// companions
const m = { key: 'bram', hp: 54, max: 54 };
ok(!P.gainAlly(m, 79).length && P.gainAlly(m, 1)[0] === 2 && m.max === 58 && m.hp === 58, 'companion level 2: HP +4');
ok(P.allyAtk(m) === 1 && P.allyAtk({}) === 0, 'companion ATK +1 per level');

// gear
const R = { sword: { kind: 'sword' }, hammer: { kind: 'hammer' }, ...P.ZONE_RECIPES };
ok(P.stars({ kind: 'sword', recipe: 'sword', quality: 1 }, R) === 1 && P.stars({ kind: 'sword', recipe: 'sword', quality: 3 }, R) === 2 && P.stars({ kind: 'sword', recipe: 'sword', quality: 5 }, R) === 3, 'stars from quality');
ok(P.stars({ kind: 'sword', recipe: 'frostBlade', quality: 1 }, R) === 3 && P.stars({ kind: 'sword', recipe: 'fangBlade', quality: 1 }, R) === 2, 'zone recipes give their tier');
ok(P.weaponAtk({ kind: 'knife', quality: 1 }, R) === 0 && P.weaponAtk({ kind: 'sword', recipe: 'sword', quality: 1 }, R) === 2, 'knife weakest, sword +2');
ok(P.weaponAtk({ kind: 'sword', recipe: 'fangBlade', quality: 2 }, R) === 2 + 1 + 1, 'quality and stars add ATK');
g = game(); g.inventory = [{ id: 7, kind: 'sword', recipe: 'sword', quality: 1 }]; g.equipped = 7;
ok(P.heroCombat(g, R).atk === 14, 'equipped sword adds to hero ATK');
ok(P.starText({ kind: 'sword', recipe: 'sword', quality: 4 }, R) === '★★', 'star text');

// stats count in battle (v95.00)
g = game(); g.village.character.stats = { strength: 4, knowledge: 2, precision: 3, endurance: 2 }; P.sync(g);
let c = P.heroCombat(g);
ok(c.power === 2 && c.spell === 1 && Math.abs(c.crit - .06) < 1e-9 && c.stMax === 108, 'strength/knowledge/precision/endurance → power, spell, crit, battle stamina');
g.fatigue = 50; const bh = P.battleHero(g); ok(bh.st === bh.stMax, 'fatigue is switched off: the hero starts at full stamina (v98.294)');
ok(/^hero=/.test(P.battleParam(g)) && JSON.parse(decodeURIComponent(P.battleParam(g).slice(5))).power === 2, 'battle param carries the profile');
ok(P.LEVEL_CARDS[2][0].id === 'climb' && P.LEVEL_CARDS[3][0].id === 'rockfall' && P.LEVEL_CARDS[4].some(x => x.id === 'perch'), 'height cards come first (Lv2–4)');
ok(P.foeScale(3).hp === 1 && P.foeScale(10).hp > 1.4 && P.foeScale(10).atk > 1.3, 'monsters grow from Lv4 on');

// the card battle reads the profile (js/flat-battle.js)
{
  const D = require(path.join(__dirname, '..', 'js', 'tactics-decks.js'));
  const mk = (hero, mon = {}) => FB.create({ bounds: { u0: 0, v0: 0, u1: 6, v1: 6 }, kindAt: () => 'normal', cards: true, rng: () => .99, deckConfig: D.STARTER, hero: { u: 3, v: 3, stamina: 100, ...hero }, monsters: [{ u: 4, v: 3, hp: 300, maxHp: 300, atk: 9, ...mon }] });
  const hit = (hero, id) => { const st = mk(hero); st.deck.combat.hand[0] = { id, uid: 't' }; const m = FB.monsters(st)[0]; FB.playCombat(st, 0); return 300 - m.hp };
  ok(hit({ power: 5 }, 'attack') === hit({}, 'attack') + 5, 'power adds to weapon cards');
  ok(hit({ power: 5 }, 'thunder') === hit({}, 'thunder') && hit({ spell: 3 }, 'thunder') === hit({}, 'thunder') + 3, 'spell adds to element cards only');
  const st = mk({ armor: 3 }); const h = FB.hero(st), b = h.hp; FB.hurt(st, h, 10); ok(b - h.hp === 7, 'armour reduces each hit');
  const st2 = mk({}, { passive: true }); FB.endTurn(st2); FB.monsterTurn(st2); ok(FB.hero(st2).hp === 60, 'a passive scarecrow never hits back');
  const st3 = mk({ stMax: 130, stamina: 125 }); FB.endTurn(st3); FB.monsterTurn(st3); ok(FB.hero(st3).stamina === 130, 'stamina refills up to stMax');
}

// recipes with zone goods
g = game();
ok(P.recipeMissing(g.village, P.ZONE_RECIPES.fangBlade) === '', 'fang blade affordable with 2 fangs');
ok(/crystalShard|ผลึก/.test(P.recipeMissing(g.village, P.ZONE_RECIPES.crystalHammer)), 'crystal hammer needs crystal shards');
P.spendRecipe(g.village, P.ZONE_RECIPES.fangBlade);
ok(g.village.materials.iron === 3 && !g.village.bag.wolfFang, 'spending removes materials and goods');
for (const [k, r] of Object.entries(P.ZONE_RECIPES)) {
  // v98.1648 · boss rewards (reward:1, js/boss-gear.js) are handed over, never forged: no goods, and never open in the pattern book
  if (r.reward) { ok(!r.goods && !P.recipeOpen(r, game()) && r.sell > 0 && (r.kind !== 'armor' || (r.armor >= 1 && r.armor <= 4 && !r.star)), `boss reward ${k} is never forged and has sane stats`); continue }
  if (r.kind === 'armor') {
    // v98.1429 · armour phase 1 (docs/PROPOSAL-EQUIPMENT-SLOTS-TH.md): its own rule — +1..+3 armour (cap from the proposal),
    // anything above level 2 or from a wild zone needs zone goods; smithy-only pieces (zone 'ช่างตี…') may use plain materials
    ok(r.armor >= 1 && r.armor <= 4 && r.ahp >= 0 && r.level >= 1 && r.sell > 0, `armour recipe ${k} has sane stats`);
    ok(/^ช่างตี/.test(r.zone) || (r.goods && Object.keys(r.goods).length), `armour recipe ${k} from a zone needs zone goods`);
    ok(!r.star, `armour recipe ${k} has no weapon star`);
  } else if (r.kind !== 'trinket' && r.kind !== 'offhand') ok(r.star >= 2 && r.goods && r.level >= 2, `zone recipe ${k} is tiered`);
}
{ const A = Object.values(P.ZONE_RECIPES).filter(r => r.kind === 'armor'); ok(A.length >= 14, 'armour: 8 of phase 1 + 8 of v98.1645'); }
/* v98.1428 · armour (phase 1) and trinkets (phase 2) are not star-tiered weapons: they need a level, a price, and give only their own values (no element) */
for (const [k, r] of Object.entries(P.ZONE_RECIPES)) if (['armor', 'trinket', 'offhand'].includes(r.kind)) ok(r.level >= 1 && r.sell > 0 && !r.chaos && !r.element && (r.armor || r.ahp || r.tpow || r.tcrit || r.tst || r.tspell || r.gplus), `gear recipe ${k} has a level, a price and a value`);
/* v98.1673 · the off hand (g.equippedOff): beside a one-handed main weapon only · a second blade / a tome lends half its bonus, at least 1 · old saves have no slot */
{ const inv = [{ id: 1, kind: 'sword', recipe: 'frostBlade', quality: 3 }, { id: 2, kind: 'spear', recipe: 'spear', quality: 1 }, { id: 3, kind: 'offhand', recipe: 'crystalShield', quality: 1 }, { id: 4, kind: 'offhand', recipe: 'iceOrb', quality: 1 }, { id: 5, kind: 'tome', recipe: 'tome', quality: 5 }, { id: 6, kind: 'knife', recipe: 'oldKnife', quality: 1 }, { id: 7, kind: 'armor', recipe: 'chainMail' }];
  const g = { equipped: 1, inventory: inv, village: { character: { level: 1, xp: 0, points: 0, stats: {} }, party: [] } }, c0 = P.heroCombat(g), h0 = P.battleHero(g);
  ok(P.offhandItem(g) === null && h0.offhand === null && !h0.guardPlus, 'a save without the slot fights as before');
  const wear = id => { ok(P.wearOffhand(g, id), 'off hand takes item ' + id); return P.heroCombat(g) };
  let c = wear(3); ok(c.armor === c0.armor + 2 && c.def === c0.def + 2 && c.guard === 3 && c.power === c0.power && P.battleHero(g).guardPlus === 3 && P.battleHero(g).offhand.hold === 'shield' && P.wornBy(g, 3) === 'hero', 'a shield gives armour and guard');
  c = wear(4); ok(c.spell === c0.spell + 3 && c.armor === c0.armor && P.battleHero(g).offhand.hold === 'orb' && P.wornBy(g, 3) === null, 'an orb gives element power and replaces the shield');
  c = wear(5); ok(c.spell === c0.spell + Math.floor(P.weaponAtk(inv[4]) / 2) && c.power === c0.power && P.battleHero(g).weapon === 'sword', 'a tome lends half');
  c = wear(6); ok(c.power === c0.power + 1 && c.atk === c0.atk + 1 && P.battleHero(g).offhand.art === 'oldKnife', 'a second blade lends at least 1');
  ok(!P.wearOffhand(g, 1) && !P.wearOffhand(g, 2) && !P.wearOffhand(g, 7) && !P.wearOffhand(g, 99) && g.equippedOff === 6, 'not the main weapon itself, a two-handed one, armour or a missing item');
  g.equipped = 2; ok(P.offhandItem(g) === null && P.wornBy(g, 6) === null && P.battleHero(g).offhand === null && !P.wearOffhand(g, 3), 'a two-handed main weapon leaves no hand free');
  { const q = { inventory: [{ id: 1, kind: 'sword', recipe: 'sword' }, { id: 2, kind: 'offhand', recipe: 'clawShield' }, { id: 3, kind: 'offhand', recipe: 'rimShield' }], equipped: 1, equippedOff: 2, village: {} }, L = P.offhandLook(q);
    ok(L.hold === 'shield' && L.art === 'clawShield' && P.artOf(q.inventory[2]) === null, 'the picture in the left hand: its own when the piece has one, the wooden shield otherwise');
    for (const [id, r] of Object.entries(P.ZONE_RECIPES || {})) if (r.kind === 'offhand' && r.art) ok(require('fs').existsSync(path.join(__dirname, '..', 'assets/tactics', id + '.webp')), id + ' has its picture'); }
  g.equipped = null; ok(P.offhandItem(g) === null, 'bare hands: no off hand'); g.equipped = 6; ok(P.offhandItem(g) === null, 'the off-hand blade moved to the main hand counts once');
  g.equipped = 1; ok(P.wearOffhand(g, null) && P.heroCombat(g).power === c0.power, 'taken off');
  g.village.character.job = 'guardian'; P.wearOffhand(g, 3); ok(P.battleHero(g).guardPlus === 7, 'the guardian passive adds to the shield');
  ok(Object.values(P.ZONE_RECIPES).filter(r => r.kind === 'offhand').every(r => ['shield', 'orb'].includes(r.hold)), 'every off-hand piece says how it is held') }
{ const g = { inventory: [{ id: 1, kind: 'trinket', recipe: 'owlPin' }, { id: 2, kind: 'armor', recipe: 'chainMail' }], village: { character: { level: 1, xp: 0, points: 0, stats: {} }, party: [{ key: 'bram', hp: 40, max: 40 }] } };
  const c0 = P.heroCombat(g).crit; g.equippedTrinket = 1; ok(Math.abs(P.heroCombat(g).crit - c0 - .04) < 1e-9, 'trinket adds its crit');
  ok(P.wearArmor(g, 'bram', 2) && g.village.party[0].armor === 2 && P.wornBy(g, 2) === 'bram', 'a companion wears armour');
  ok(P.allyGear(g).bram?.armor === 2, 'allyGear carries the companion armour');
  P.wearArmor(g, 'hero', 2); ok(g.equippedArmor === 2 && g.village.party[0].armor == null, 'one armour piece, one wearer'); }

// battle XP: 3–4 ordinary wins reach level 2
const win = P.battleXp({ dang: .3, kills: 2 });
ok(win >= 25 && win <= 40, 'ordinary win ≈ 25–40 XP (' + win + ')');
ok(P.battleXp({ boss: true }) > P.battleXp({ dang: 1, elite: true }), 'boss gives the most');
ok(Math.ceil(100 / win) >= 3 && Math.ceil(100 / win) <= 4, 'level 2 after 3–4 wins');

// v98.1387 · defeat costs XP: 30 % of the current level's need, never more than held, never de-levels
{ const q = game(); P.sync(q); q.village.character.level = 3; q.village.character.xp = 50; const need = P.heroNeed ? P.heroNeed(3) : 60 + 40 * 3;
  ok(P.loseHeroXp(q, .3, true) === Math.min(50, Math.round(need * .3)) && q.village.character.xp === 50, 'loseHeroXp dry run reports the amount and takes nothing');
  const lost = P.loseHeroXp(q, .3); ok(lost > 0 && q.village.character.xp === 50 - lost && q.village.character.level === 3, 'loseHeroXp takes the amount, keeps the level');
  const z = game(); P.sync(z); ok(P.loseHeroXp(z, .3) === 0 && z.village.character.xp === 0 && z.village.character.level === 1, 'no XP held → loses nothing (cannot go negative)'); }
// the return flare is a map-only, non-loot, shop-able item
{ global.window = global; require(path.join(__dirname, '..', 'js', 'adventure-data.js')); const AD = global.ADVENTURE_DATA, f2 = AD && AD.CONSUMABLES.returnFlare;
  ok(f2 && f2.use === 'แผนที่' && f2.noLoot && f2.price > 0 && !f2.gift, 'returnFlare: map-use, no random loot, has a price'); }
/* v98.1675 · job tiers: 9 levels, Expert alone or 2–3 Advance lines */
{ const mk = jobs => { const g = game(); P.sync(g); g.village.character.jobs = jobs; g.village.character.job = Object.keys(jobs)[0]; g.village.character.jobRev = 2; return g }, bh = g => P.battleHero(g, P.ZONE_RECIPES);
  const D = require(path.join(__dirname, '..', 'js', 'tactics-decks.js'));
  for (const [id, J] of Object.entries(P.JOBS)) if (id !== 'adventurer') { ok(J.tiers.length === 3 && J.tierText.length === 3 && J.cards.length === 4, id + ': three tiers, four cards'); J.cards.forEach((c, n) => ok(D.COMBAT[c] && D.JOB_LINE[c]?.[0] === id && (D.JOB_LINE[c][1] || 0) === Math.max(0, n - 1), id + ': card ' + c + ' is registered to the line')) }
  let g = mk({ warrior: { lv: 1, jp: 0 } }); P.gainJob(g, 1050); ok(P.jobLevel(g, 'warrior') === 7 && P.jobTier(g) === 2, '1,050 points reach Expert');
  ok(g.village.levelUnlocks.filter(x => x.level === 'job').map(x => x.cards[0].id).join() === 'skill,whirl,riposteCut,stormBlade', 'cards at Lv.2, 4, 5, 7'); ok(bh(g).meleePlus === 8 && bh(g).tier === 2 && !bh(g).passes, 'Expert passive'); P.gainJob(g, 9999); ok(P.jobLevel(g, 'warrior') === 9, 'Lv.9 is the top');
  g = mk({ warrior: { lv: 4, jp: 0 }, mage: { lv: 4, jp: 0 }, ranger: { lv: 7, jp: 0 }, cleric: { lv: 4, jp: 0 }, rogue: { lv: 3, jp: 0 } });
  ok(!P.addMix(g, 'rogue') && /Lv\.4/.test(P.mixWhy(g, 'rogue')), 'a Basic line cannot be mixed'); ok(P.addMix(g, 'mage') && bh(g).passes.length === 2 && bh(g).passes[0].meleePlus === 5 && bh(g).passes[1].spellMult === 1.25, 'two lines: Advance values');
  ok(bh(g).meleePlus === undefined && P.jobCombat(g).mods.power === 2, 'stats only from the main line'); ok(!P.addMix(g, 'ranger') && /Lv\.7/.test(P.mixWhy(g, 'ranger')) && !P.pathOpen(g, ['warrior', 'mage', 'ranger']) && P.pathOpen(g, ['ranger', 'mage', 'warrior']), 'the third line waits for an Expert main line'); g.village.character.jobs.warrior.lv = 7; ok(P.addMix(g, 'ranger') && P.jobTier(g) === 0 && bh(g).passes[2].rangePlus === 1 && !bh(g).passes[2].rangedMult, 'three lines: Basic values'); ok(!P.addMix(g, 'cleric'), 'three lines at most');
  ok(!P.setJob(g, 'mage') && P.jobLines(g)[0] === 'warrior', 'an Advance line cannot lead three'); g.village.character.jobs.mage.lv = 7; P.setJob(g, 'mage'); ok(P.jobLines(g).join() === 'mage,warrior,ranger', 'a mixed line trades places with the main one'); P.dropMix(g, 'warrior'); ok(P.jobLines(g).length === 2); P.setJob(g, 'cleric'); ok(P.jobLines(g).join() === 'cleric', 'another line starts alone');
  g = mk({ mage: { lv: 5, jp: 0 }, cleric: { lv: 4, jp: 10 } }); delete g.village.character.jobRev; delete g.village.levelUnlocks; P.jobsOf(g); P.jobsOf(g); ok(P.jobTier(g) === 1 && g.village.levelUnlocks.length === 1 && g.village.levelUnlocks[0].cards[0].id === 'chainCast', 'old save at Lv.5: Advance, and its new card once'); }
/* v98.1676 · a name for every form of the job system */
{ const M = Object.values(P.MIX), J = Object.entries(P.JOBS).filter(([id]) => id !== 'adventurer').map(x => x[1]), names = [...J.flatMap(j => j.titles), ...M.map(m => m.name)];
  ok(names.length === 53 && new Set(names).size === 53, '53 different names'); ok(new Set(M.map(P.traitText)).size === 35 && M.every(m => !/undefined|NaN/.test(P.traitText(m))), '35 different traits');
  const g = game(); P.sync(g); Object.assign(g.village.character, { jobRev: 2, job: 'mage', mix: ['warrior'], jobs: { mage: { lv: 4, jp: 0 }, warrior: { lv: 4, jp: 0 } } }); ok(P.className(g) === P.MIX.mixWM.name, 'the order of the lines does not matter');
  const h = P.battleHero(g, P.ZONE_RECIPES); ok(h.trait.card === 'mixWM' && h.cls === P.MIX.mixWM.name, 'sent into the battle'); P.dropMix(g, 'warrior'); ok(P.className(g) === P.JOBS.mage.titles[1] && !P.battleHero(g, P.ZONE_RECIPES).trait, 'alone: the title of the tier') }
/* v98.1681 · the job page: paths stay ??? until walked, and one step wears a whole path */
{ const mk = c => { const g = game(); P.sync(g); Object.assign(g.village.character, { jobRev: 2, job: 'adventurer', mix: [], jobs: {} }, c); return g }, lv = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { lv: v, jp: 0 }]));
  let g = mk({}); ok(P.foundCount(g).n === 6 && P.foundCount(g).all === 53, 'a new save knows the six Basic names only'); ok(!P.wearPath(g, ['rogue']) && P.pathNeeds(g, ['rogue'])[0].line === 'ranger', 'a closed line says what opens it');
  g = mk({ job: 'warrior', jobs: lv({ warrior: 5, mage: 4, ranger: 3 }) }); ok(P.tierFound(g, 'warrior', 1) && !P.tierFound(g, 'warrior', 2) && !P.mixFound(g, 'mixWM'), 'tiers by level, a mix only once worn');
  ok(!P.wearPath(g, ['warrior', 'ranger']) && P.jobLines(g).join() === 'warrior' && !P.mixFound(g, 'mixWR'), 'a refused path changes nothing'); let r = P.wearPath(g, ['mage', 'warrior']); ok(r.fresh && r.mix.id === 'mixWM' && P.jobLines(g).join() === 'mage,warrior' && P.mixFound(g, 'mixWM'), 'found, first line = main line');
  P.wearPath(g, ['warrior']); ok(P.mixFound(g, 'mixWM') && !P.wearPath(g, ['warrior', 'mage']).fresh, 'stays found after taking it off'); ok(JSON.parse(JSON.stringify(g)).village.character.found.join() === 'mixWM', 'kept in the save');
  g = mk({ job: 'cleric', mix: ['mage'], jobs: lv({ cleric: 4, mage: 4 }) }); ok(P.mixFound(g, 'mixMC'), 'an older save knows the mix it is wearing'); ok(!P.wearPath(g, ['cleric', 'cleric']) && !P.wearPath(g, []), 'no doubled or empty path');
  g = mk({ job: 'cleric', mix: ['mage', 'rogue'], jobs: lv({ cleric: 4, mage: 4, rogue: 4, ranger: 3 }) }); ok(P.jobLines(g).length === 3 && P.mixOf(P.jobLines(g)) && P.wearPath(g, ['cleric', 'mage']) && !P.wearPath(g, ['cleric', 'mage', 'rogue']), 'an older save keeps its trio until it changes');
  g = mk({ jobs: lv({ warrior: 9 }) }); g.village.story = { ...(g.village.story || {}), mode: 'active' }; ok(!P.wearPath(g, ['warrior']), 'closed during the prologue') }
/* v98.1772 · Guardian opens with the seal of its trial; a save that had it open keeps it */
{ const mk = c => { const g = game(); P.sync(g); Object.assign(g.village.character, c); return g }, lv = n => ({ lv: n, jp: 0 });
  let g = mk({}); ok(!P.jobOpen(g, 'guardian') && /ฟรีดา/.test(P.jobWhy(g, 'guardian')) && !P.wearPath(g, ['guardian']), 'a new save has to earn the seal'); g.village.character.jobs = { warrior: lv(5) }; ok(!P.jobOpen(g, 'guardian'), 'Warrior levels no longer open it');
  ok(P.giveSeal(g, 'guardian') && !P.giveSeal(g, 'guardian') && P.jobOpen(g, 'guardian') && !P.jobWhy(g, 'guardian') && P.setJob(g, 'guardian'), 'the seal opens the line, once'); ok(P.hasSeal(JSON.parse(JSON.stringify(g)), 'guardian'), 'kept in the save');
  for (const c of [{ jobs: { warrior: lv(3) } }, { jobs: { guardian: lv(1) } }, { job: 'guardian' }, { job: 'mage', mix: ['guardian'] }]) ok(P.jobOpen(mk(c), 'guardian'), 'old save keeps Guardian: ' + JSON.stringify(c)); ok(!P.jobOpen(mk({ jobs: { warrior: lv(2) } }), 'guardian') && !P.giveSeal(mk({}), 'mage'), 'nothing for free') }
/* v98.1685 · an off-hand shield keeps its card bonus whichever line a card takes its passive from */
{ const FB = require(path.join(__dirname, '..', 'js', 'flat-battle.js')), g = game(); P.sync(g); Object.assign(g.village.character, { jobRev: 2, job: 'warrior', mix: ['guardian'], jobs: { warrior: { lv: 4, jp: 0 }, guardian: { lv: 4, jp: 0 } } });
  const h = P.battleHero(g, P.ZONE_RECIPES); ok(h.passes.length === 2 && !h.guardPlus && !h.gearGuard, 'no shield, nothing extra'); ok(P.heroCombat(g, P.ZONE_RECIPES).guard === 6, 'the stats page shows the guardian line of a mix'); ok(typeof FB.create === 'function') }
/* v98.1780 · classes of the whole team: a class each from the start, team-wide seals and promotions, closed lines, what a class changes in battle */
{ const lv = n => ({ lv: n, jp: 0 }), mk = (flags = {}) => { const g = game(); P.sync(g); Object.assign(g.village.character, { jobRev: 2, job: 'warrior', mix: [], jobs: {} }); g.village.story = { mode: 'done' }; g.village.main = { flags }; g.village.party = ['kier', 'bram', 'luna', 'orla'].map(key => ({ key, name: key, level: 1, hp: 50, max: 50 })); g.village.bench = [{ key: 'berg', name: 'berg' }]; return g };
  const WEAR = /"line":(\{[^}]*\})/.exec(require('fs').readFileSync(path.join(__dirname, '..', 'js', 'companion-wear-data.js'), 'utf8'))[1];
  ok(Object.keys(JSON.parse(WEAR)).sort().join() === Object.keys(P.INNATE).sort().join(), 'every companion has a class'); for (const [k, c] of Object.entries(P.CLOSED)) ok(!c[P.INNATE[k]] && Object.keys(c).length <= 2 && Object.keys(c).every(id => P.JOBS[id]), k + ': own class open, at most two closed');
  let g = mk(), b = P.personOf(g, 'bram'), k = P.personOf(g, 'kier'); ok(P.jobLines(b).join() === 'guardian' && P.className(b) === 'Guardian' && P.jobLines(P.personOf(g, 'berg')).join() === 'ranger', 'born to a class, on the bench too'); ok(P.jobLines(g).join() === 'warrior', 'the lead is untouched');
  ok(P.jobOpen(b, 'guardian') && !P.jobOpen(k, 'guardian') && !P.jobOpen(g, 'guardian'), 'his own class needs no seal, the others do'); P.giveSeal(g, 'guardian'); ok(P.jobOpen(k, 'guardian') && P.jobOpen(g, 'guardian'), 'one seal opens it for the team'); ok(!P.jobOpen(P.personOf(g, 'luna'), 'guardian') && /ยังไม่ยอม/.test(P.jobWhy(P.personOf(g, 'luna'), 'guardian')) && !P.wearPath(P.personOf(g, 'luna'), ['guardian']), 'a closed line stays closed and says why');
  ok(!P.jobOpen(b, 'adventurer') && !P.setJob(b, 'adventurer'), 'a companion is never without a class');
  ok(P.wearPath(k, ['guardian']) && P.jobLines(P.personOf(JSON.parse(JSON.stringify(g)), 'kier')).join() === 'guardian', 'worn and saved'); const own = P.allyClass(mk(), 'kier'); ok(!own.power && !own.hp && !own.armor && !Object.keys(own.pass).length, 'his own class at Basic changes nothing'); const kg = P.allyClass(g, 'kier'); ok(kg.power === -3 && kg.armor === 1 && kg.hp === 4 && kg.pass.guardPlus === 4, 'another class gives the difference ' + JSON.stringify(kg));
  g = mk(); b = P.personOf(g, 'bram'); const r = P.gainJob(b, 300); ok(P.jobLevel(b, 'guardian') === 4 && r.ready?.quest === 'โล่สองบาน' && P.rankOf(b, 'guardian') === 0 && P.jobTier(b) === 0, 'Lv.4 waits for the promotion'); ok(!(g.village.levelUnlocks || []).length, 'no cards for a companion'); ok(P.teamLevel(g, 'guardian') === 4 && P.jobLevel(g, 'guardian') === 1, 'the team has reached Lv.4, the lead has not');
  b.village.character.jobs.warrior = lv(4); ok(!P.pathOpen(b, ['guardian', 'warrior']) && P.pathNeeds(b, ['guardian', 'warrior'])[0].quest && P.mixWhy(b, 'warrior') === 'สายหลักต้องเลื่อนเป็น Advance ก่อน', 'no mix before the promotion'); ok(P.pathOpen(b, ['warrior', 'guardian']), 'a mixed-in line needs Lv.4 only');
  g.village.main.flags.sq_guard3 = 2; ok(P.rankOf(b, 'guardian') === 1 && !P.promotion(b, 'guardian') && P.wearPath(b, ['guardian', 'warrior']), 'one quest promotes the line for everyone'); ok(P.allyClass(g, 'bram').pass.guardPlus === 2 && P.allyClass(g, 'bram').pass.meleePlus === 5, 'Advance gives the step up from Basic'); ok(P.battleHero(g).allyClass.bram.cls === P.className(b), 'sent into the battle');
  g = mk(); g.village.character.job = 'adventurer'; g.village.story.mode = 'active'; ok(!P.startClass(g), 'no class during the prologue'); g.village.story.mode = 'done'; g.village.heroVariant = 'female'; ok(P.startClass(g) && P.jobsOf(g).job === 'mage' && P.innateOf(g, 'sib') === 'warrior' && !P.startClass(g), 'the sister starts as a Mage, once'); }
console.log(`progression: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
