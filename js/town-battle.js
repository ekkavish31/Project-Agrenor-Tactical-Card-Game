/* v92.09 · ?battle=1 — flat-grid card battle (phase 2) drawn on top of the village map. Hero vs one monster.
   Map: a square of lattice cells around the plaza (?u=&v=&r= to move/resize). Terrain comes from the map itself:
   buildings/fences/outside = กีดขวาง (blocked, via blockedBase); painted ground: water/pond = กีดขวาง, mud/snow/sand = เดินช้า, moss/clover = กำบัง.
   Cards: the old deck (TacticsDecks contents) and the old card faces (CardStudio). Rules in flat-battle.js: 2 crystals a turn, hands refill when
   the hero's turn starts, discard several cards for stamina (1 crystal).
   Old art reused: hero poses per direction (TACTICS_SPRITES + HeroMotion + equipment anchors), monster clips (MonsterArt), skill VFX (BattleVFX).
   Sizes follow the old formulas (body = cell × 1.6, monster × its scale × clip renderHeight) times one global factor SIZE (?size=). ?m=wolf|slime|kobold|golem
   v92.09 cinematics (Fire Emblem / HD-2D feel, all code-drawn, no new images): camera director (frames both units, pushes in on attacks),
   letterbox bars, spotlight that dims the scene around the two fighters, hit stop, screen shake, camera roll kick, white hit flash,
   impact light pools, warm light rays + dust motes, popping damage numbers, slow-motion finishing blow. ?cine=0 turns the cinematics off.
   v92.11: hero attack poses = the new idle frame moved in code (the old windup/strike/hit/guard pictures are a different outfit; ?oldposes=1 brings
   them back) · procedural battle sounds (BattlePolish) · smaller arena (r 5), fighters start closer, monster HP ×1.6 (?hp=). */
(function () {
  'use strict';
  const Q = new URLSearchParams(location.search), ON = Q.get('battle') === '1', EDIT = Q.get('edit') === '1';   /* v98.311 · EDIT = the BG editor owns the pointer + keys: the game's own walk / attack / hover cursor are OFF */
  if (!ON) {
    window.TownBattle = { active: () => false };
    /* v92.12: the way out of the village — a button to the world map (not in the editor) */
    /* (v92.13: the way to the world map is now an icon in the town's top-right icon row — town-ux.js) */
    return;
  }
  const V = '98.1826';   // v98.1453 · merged Arz living poses / held items (feature/arz-living-1448) · v98.1452 · merged rear-view (NE) attack pictures of the male lead (PR 87) · v98.1449 · restored v98.1438–1439 (2×2 boss footprint · HP bars never overlap · WebGL see-through silhouette) onto main · v98.1446 · action poses cast / victory · v98.1444 · hero stances by weapon · v98.1437 · PMM merge main 1436 · v98.1436 · §61 S3/B4 set-piece props take cells by their picture (stalls 2×2) · v98.1435 · PMM merge main 1434 · §61 S1+S2 battle cells ×1.6 (FIELD_K 2.4) · v98.1433 · §61 G1 grid off by default + path line · v98.1430 · merge: main's v98.1429 (phase-2 gear · codex) + Robustness R3/R4 (village map owns the walk keys · tab-hidden timers) + battle busy test
  const SLOW = ['mud', 'snow', 'sand', 'swamp', 'sand-coarse'], COVER = ['moss', 'clover', 'forest'], WATER = ['water', 'pond'];   /* v98.543 · new ground materials: swamp · coarse sand slow like mud · sand · forest floor covers like moss */
  const COL = { normal: null, slow: 'rgba(170,110,40,.38)', cover: 'rgba(60,170,80,.38)', blocked: 'rgba(210,60,60,.32)' };
  /* v98.139 · the ONE size multiplier of this battle map (the biome, js/map-scale.js) for hero, allies, villagers and monsters; sizes against each other = ⚖ Scale Lineup */
  const MAPK = window.MapScale ? MapScale.get('battle', Q.get('biome') || 'grass') : 1;
  let FP = 1, OFF = .5;   /* v98.368 · footprint of one unit in lattice cells (2 in village fights, 1 on battle-field.html) and where its centre sits from its anchor cell */
  const OF = x => (x?.fp || FP) / 2, BIG_SCALE = 1.5;   /* v98.1438 · §61 S4/B5: a unit's own footprint (a 2×2 boss on a 1×1 field) sets where its centre sits */
  const setFP = () => { FP = (Q.has('fp') ? +Q.get('fp') : window.FieldOcc ? 1 : 2) > 1 ? 2 : 1; OFF = FP / 2 };
  const CW = 56, SIZE = +Q.get('size') || 1.5, UNIT = CW * SIZE;           // old camera.w ≙ one lattice cell, scaled once for the village
  const MON = {
    bandit: { name: 'โจรป่า', hp: 34, iq: 2, move: 3, atk: 8, scale: 1, fx: 'sword', img: 'bandit', shove: true , el: 'earth' },
    wolf: { name: 'หมาป่า', hp: 26, iq: 1, move: 4, atk: 7, scale: .9, fx: 'knife', img: 'wolf' , el: 'wind' },
    slime: { name: 'สไลม์แร่', hp: 40, iq: 0, move: 2, atk: 8, scale: .85, fx: 'blunt', img: 'slime' , el: 'water' },
    kobold: { name: 'โคโบลด์ขุดแร่', hp: 30, iq: 1, move: 3, atk: 9, scale: .9, fx: 'blunt', img: 'kobold' , el: 'earth' },
    golem: { name: 'โกเล็มหิน', hp: 95, iq: 0, move: 2, atk: 15, scale: 1.3, fx: 'blunt', img: 'golem', shove: true , el: 'earth' },
    bat: { name: 'ค้างคาวถ้ำ', hp: 22, iq: 1, move: 5, atk: 7, scale: .8, fx: 'knife', img: 'bat', fly: true, el: 'dark' },
    gull: { name: 'นกนางนวลยักษ์', hp: 26, iq: 0, move: 5, atk: 8, scale: .9, fx: 'wind', img: 'gull', fly: true, el: 'wind' },
    /* v95.25 · the snow heights of Dhai-Nor'Qrad */
    frostWolf: { name: 'หมาป่าน้ำแข็ง', hp: 34, iq: 1, move: 4, atk: 9, scale: .95, fx: 'ice', img: 'frost-wolf', el: 'ice' },
    snowKobold: { name: 'โคโบลด์หิมะ', hp: 32, iq: 1, move: 3, atk: 10, scale: .9, fx: 'blunt', img: 'snow-kobold', el: 'ice' },
    yeti: { name: 'เยติ', hp: 70, iq: 1, move: 3, atk: 13, scale: 1.2, fx: 'blunt', img: 'yeti', shove: true, el: 'ice' },
    frostQueen: { name: 'ราชินีน้ำแข็ง', hp: 120, iq: 3, move: 3, atk: 16, scale: 1.25, fx: 'ice', img: 'frost-queen', range: 3, el: 'ice' },
    shadowWolf: { name: 'หมาป่าเงา', hp: 44, iq: 2, move: 5, atk: 11, scale: 1.05, fx: 'knife', img: 'shadow-wolf' , el: 'dark' },
    /* v95.00: the training-ground scarecrow (does not move or hit back) */
    /* v98.331 · prologue tutorials (docs/TODO.md §14): (v98.1401 note: every unit below now has a real picture in assets/enemies/ — js/code-monsters.js is no longer used by any MON entry; kept only as a spare).
       goat = Pip's goat (light counter-attacks) · pumpkin = the harvest pumpkin (stands still; 2–3 hits; pops into a pumpkin to collect) · pumpkinBoss = the one that evolves (event, never random) · pest = crop pest (one hit) */
    goat: { name: 'แพะของปิ๊บ', hp: 24, iq: 1, move: 4, atk: 3, scale: .8, fx: 'blunt', img: 'goat', el: 'earth' },   /* v98.361 · painted (assets/enemies/animations/goat) */
    pumpkin: { name: 'ฟักทองในไร่', hp: 30, iq: 0, move: 0, atk: 0, scale: .75, fx: 'blunt', img: 'pumpkin', passive: true, loot: true, evoGroup: 'pumpkin', el: 'earth' },
    pumpkinBoss: { name: 'บอสฟักทอง', hp: 70, iq: 1, move: 2, atk: 6, scale: 1.05, fx: 'blunt', img: 'pumpkinBoss', range: 3, el: 'earth' },
    pest: { name: 'ด้วงกินใบ', hp: 9, iq: 0, move: 3, atk: 2, scale: .5, fx: 'knife', img: 'pest', el: 'wind' },
    /* v98.488 · mine of Deepcairn (docs/lore/MAIN-STORY-CANON.md · §H): murk = สัตว์ทมิฬ (infected beast) · hunger = ก้อนหิว (boss) — real pictures exist (assets/enemies/*); js/code-monsters.js is a spare only */
    murk: { name: 'สัตว์ทมิฬ', hp: 38, iq: 1, move: 4, atk: 9, scale: .95, fx: 'knife', img: 'murk', el: 'dark' },
    mipDark: { name: 'Mip (ติดรอยทมิฬ)', hp: 38, iq: 1, move: 4, atk: 9, fx: 'knife', el: 'dark', scale: 1.4, img: 'mipDark' },
    alarmHorn: { name: 'แตรสัญญาณ', hp: 30, iq: 0, move: 0, atk: 0, scale: .85, fx: 'blunt', img: 'alarmHorn', passive: true, el: 'earth' },
    byrexael: { name: 'มังกรดำจ้าววิญญาณ', hp: 170, iq: 2, move: 1, atk: 13, scale: 2.3, fx: 'fire', img: 'byrexael', range: 3, shove: true, el: 'fire' },
    soulCore: { name: 'แก่นตะกอนวิญญาณ', hp: 46, iq: 0, move: 0, atk: 0, scale: .95, fx: 'blunt', img: 'soulCore', passive: true, el: 'dark' },
    treant: { name: 'เจ้าไม้เฒ่า', hp: 205, iq: 0, move: 0, atk: 13, scale: 2.1, fx: 'nature', img: 'treant', range: 2, el: 'nature' },   /* v98.1586 · rootHall (trial): numbers are a proposal, wait for the creator */
    mineProp: { name: 'ไม้ค้ำเก่า', hp: 24, iq: 0, move: 0, atk: 0, scale: 1.1, fx: 'blunt', img: 'mine-timber', spritePortrait: true, passive: true, el: 'earth' },   /* v98.1587 · railHall: a roof timber that can be broken */
    oldRoot: { name: 'รากค้ำเพดาน', hp: 38, iq: 0, move: 0, atk: 0, scale: 1.25, fx: 'nature', img: 'oldRoot', spritePortrait: true, passive: true, el: 'nature' },
    hungerRoot: { name: 'ปมหิว', hp: 42, iq: 0, move: 0, atk: 0, scale: .9, fx: 'blunt', img: 'hungerRoot', passive: true, el: 'dark' },
    hunger: { name: 'ก้อนหิว', hp: 150, iq: 2, move: 2, atk: 14, scale: 1.7, fx: 'blunt', img: 'hunger', range: 3, shove: true, el: 'dark' },
    /* v98.1033 · round A monsters (docs/PROPOSAL-CARDS-MONSTERS-ITEMS-TH.md §4) — stand-in pictures from existing sprites until their own are painted */
    soldier: { name: 'ทหารหลวง', hp: 36, iq: 2, move: 3, atk: 9, scale: 1, fx: 'sword', img: 'soldier', shove: true, el: 'earth' },
    nulethSoldier: { name: 'ทหารลาดตระเวนนูเลท', hp: 34, iq: 2, move: 4, atk: 9, scale: 1, fx: 'sword', img: 'nulethSoldier', spritePortrait: true, shove: true, el: 'water' },
    fakeCaptain: { name: 'กัปตันปลอม', hp: 34, iq: 2, move: 3, atk: 8, scale: 1, fx: 'sword', img: 'fakeCaptain', shove: true, el: 'earth' },   /* v98.1722 · a rogue in a stolen officer's coat (boss of a roadside dungeon that is not built yet, docs/TODO.md) · numbers are the bandit's until the creator gives his own */
    /* v98.1318 · สัตว์ทมิฬ (Canon: beasts touched by รอยทมิฬ — smoke-dark eyes, hungrier, not evil): infected forms of beasts the land already has.
       Stand-ins: the beast's own picture tinted dusky violet until each has its own art. More of them where the infection is strong (js/world-map.js blightFoe). */
    blightWolf: { name: 'หมาป่าทมิฬ', hp: 30, iq: 1, move: 4, atk: 9, scale: .92, fx: 'knife', img: 'blightWolf', spritePortrait: true, el: 'dark' },
    blightBat: { name: 'ค้างคาวทมิฬ', hp: 24, iq: 1, move: 5, atk: 8, scale: .82, fx: 'knife', img: 'blightBat', spritePortrait: true, fly: true, el: 'dark' },
    blightApe: { name: 'ลิงทมิฬ', hp: 36, iq: 1, move: 3, atk: 9, scale: .97, fx: 'blunt', img: 'blightApe', spritePortrait: true, range: 4, shove: true, el: 'dark' },
    blightBeetle: { name: 'ด้วงทมิฬ', hp: 16, iq: 0, move: 3, atk: 5, scale: .62, fx: 'knife', img: 'blightBeetle', el: 'dark' },
    sporeCap: { name: 'เห็ดพิษเดิน', hp: 28, iq: 1, move: 2, atk: 7, scale: .85, fx: 'nature', img: 'sporeCap', range: 2, el: 'nature' },
    webSpinner: { name: 'แมงมุมป่า', hp: 30, iq: 1, move: 3, atk: 8, scale: .9, fx: 'spear', img: 'webSpinner', range: 3, el: 'nature' },
    rockApe: { name: 'ลิงขว้างหิน', hp: 32, iq: 1, move: 3, atk: 8, scale: .95, fx: 'blunt', img: 'rockApe', range: 4, shove: true, el: 'earth' },
    /* v98.1323 · round B monsters (docs/PROPOSAL-CARDS-MONSTERS-ITEMS-TH.md §4): knock back / drag in on a hit (MON_PUSH in js/flat-battle.js) · no own picture yet = a tinted stand-in sprite */
    forestBear: { name: 'หมีป่า', hp: 62, iq: 1, move: 2, atk: 12, scale: 1.12, fx: 'blunt', img: 'forestBear', spritePortrait: true, el: 'earth' },
    charger: { name: 'หมูป่าพุ่งชน', hp: 38, iq: 1, move: 3, atk: 9, scale: .95, fx: 'blunt', img: 'charger', spritePortrait: true, el: 'earth' },
    iceStag: { name: 'กวางหิมะเขาน้ำแข็ง', hp: 48, iq: 1, move: 4, atk: 11, scale: 1.02, fx: 'ice', img: 'iceStag', spritePortrait: true, el: 'ice' },
    swampCroc: { name: 'จระเข้บึง', hp: 52, iq: 1, move: 2, atk: 11, range: 2, scale: 1.05, fx: 'knife', img: 'swampCroc', spritePortrait: true, el: 'water' },
    /* v98.1324 · more proposal §4 monsters (thorns · drain · shell · poison) — tinted stand-in sprites until their own pictures exist */
    thornHog: { name: 'เม่นหนามเหล็ก', hp: 34, iq: 0, move: 2, atk: 6, scale: .7, fx: 'knife', img: 'thornHog', spritePortrait: true, el: 'earth' },
    leech: { name: 'ปลิงยักษ์', hp: 26, iq: 0, move: 3, atk: 6, scale: .8, fx: 'knife', img: 'leech', spritePortrait: true, el: 'water' },
    sandCrab: { name: 'ปูก้ามยักษ์', hp: 44, iq: 1, move: 2, atk: 10, scale: .9, fx: 'blunt', img: 'sandCrab', spritePortrait: true, el: 'water' },
    sandCentipede: { name: 'ตะขาบทราย', hp: 40, iq: 1, move: 5, atk: 9, scale: .78, fx: 'knife', img: 'sandCentipede', spritePortrait: true, el: 'earth' },
    /* v98.1325 · area minibosses (forest / swamp): rooted / draining — stand-in sprites until their own pictures exist */
    gladeStag: { name: 'เจ้าป่ากวางงาม', hp: 100, iq: 2, move: 3, atk: 12, scale: 1.25, fx: 'nature', img: 'gladeStag', spritePortrait: true, range: 2, el: 'nature' },
    bogMother: { name: 'แม่ปลิงบึง', hp: 110, iq: 1, move: 2, atk: 10, scale: 1.3, fx: 'knife', img: 'bogMother', spritePortrait: true, el: 'water' },
    stoneScorpion: { name: 'แมงป่องหิน', hp: 36, iq: 1, move: 3, atk: 10, scale: .85, fx: 'knife', img: 'stoneScorpion', el: 'earth' },
    wisp: { name: 'ไฟพราย', hp: 20, iq: 1, move: 4, atk: 9, scale: .7, fx: 'fire', img: 'wisp', range: 3, fly: true, el: 'fire' },
    snowOwl: { name: 'นกเค้าหิมะ', hp: 26, iq: 1, move: 5, atk: 8, scale: .85, fx: 'wind', img: 'snowOwl', range: 3, fly: true, el: 'ice' },
    dummy: { name: 'หุ่นฟาง', hp: 40, iq: 0, move: 0, atk: 0, scale: 1, fx: 'blunt', img: '../scarecrow', passive: true, el: 'earth' }
  };
  /* v98.1405 · Master Audit: monsters marked spritePortrait have no card portrait (en-<kind>.webp → 404 in the duel window) — js/battle-portrait.js asks here for the sprite instead */
  window.FbMonSprite = k => { const a = MON[k]; return a?.spritePortrait ? 'assets/enemies/' + a.img + '.webp' : null };
  /* v98.58 · evolution (วิวัฒน์): the next form of a monster, fought mid-battle (rules + hidden odds: js/flat-battle.js evolveCheck). Data only — add a pair to give another monster a next form. */
  const EVOLVE = { pumpkin: ['pumpkinBoss', 3], wolf: ['shadowWolf', 1], frostWolf: ['yeti', 2], snowKobold: ['yeti', 2], kobold: ['golem', 2] };   /* [next form, tier: 1 → elite · 2 → mini-boss · 3 → boss] — the tier decides the chaos item it leaves (js/chaos.js) */
  const MK = MON[Q.get('m')] ? Q.get('m') : 'bandit', MT = MON[MK];
  const NIGHT = Q.get('night') === '1', ATKX = +Q.get('atk') || 1, HST = Q.get('hst') != null ? Math.max(0, Math.min(100, +Q.get('hst'))) : 100;
  const EMBED = Q.get('embed') === '1', TITLE = Q.get('title') || '', HHP = +Q.get('hhp') || 0, HMAX = +Q.get('hmax') || 60, HPRO = (() => { try { return JSON.parse(Q.get('hero') || 'null') || {} } catch (e) { return {} } })();   /* v95.00: js/progression.js battleHero() — power, spell, crit, armor, stMax, st */
  const CINE = Q.get('cine') !== '0' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, OLDPOSE = Q.get('oldposes') === '1', HPX = +Q.get('hp') || 1.6;
  /* v92.15 melee: companions (old roster, old pictures assets/tactics/<key>_<se|ne>_<pose>.webp) and monster groups
     ?party=bram:54:54,luna:44:44 (key:hp:max) · ?ms=wolf*1.5,wolf*1.5,bandit*1.4 (kind*hp multiplier) */
  const ALLY = {
    bram: { name: 'บรัม', hp: 54, atk: 12, move: 4, range: 1, fx: 'blunt', def: 2 },
    luna: { name: 'ลูน่า', hp: 44, atk: 11, move: 3, range: 4, fx: 'arcane' },
    kier: { name: 'เคียร์', hp: 48, atk: 13, move: 4, range: 1, fx: 'sword' },
    mil: { name: 'มิล', hp: 42, atk: 10, move: 5, range: 1, fx: 'knife' }
  };
  /* v92.17: recruits from the village (village-life.js, loaded by battle-field.html) */
  for (const [k, v] of Object.entries(window.VillageLife?.ALLY_STATS || {})) if (!ALLY[k]) ALLY[k] = v;
  const ALLY_ART = ['bram', 'luna', 'kier', 'mil'];   /* v97.78: kier has his new battle sheets (SW + NE own, SE/NW mirrored) */
  const ALLY_OWN = { bram: ['se', 'sw', 'ne', 'nw'], luna: ['se', 'sw', 'ne', 'nw'], kier: ['se', 'sw', 'ne', 'nw'] };   /* v97.65: allies that have their own picture for every diagonal (the rest are mirrored in code) */
  const LEARNT = Object.fromEntries((Q.get('learn') || '').split(',').filter(Boolean).map(x => { const [k, v] = x.split(':'); return [k, (v || '').split('.')] }));   /* v98.1779 */
  const DARKP = Object.fromEntries((Q.get('dark') || '').split(',').filter(Boolean).map(x => { const [k, stage, left, last, cold, worn] = x.split('.'); return [k, { stage: +stage || 1, left: +left || 3, ...(last === '1' ? { warn: 'ใช้ครั้งนี้ เขาจะจากไปตลอด' } : {}), cold: cold === '1', ...(worn === '1' ? { worn: 1 } : {}) }] }));   /* v98.1796 · js/bond.js param */
  const PARTY = (Q.get('party') ?? (EMBED ? '' : 'bram,luna')).split(',').filter(Boolean).map(x => { const [key, hp, max, order, lv, ctl] = x.split(':'); return ALLY[key] ? { key, hp: +hp || ALLY[key].hp, max: +max || ALLY[key].hp, order: order || 'charge', level: Math.max(1, +lv || 1), control: key !== 'sib' && (ctl === '1' || Q.get('ctl') === '1') } : null }).filter(Boolean);
  /* v98.492 · ?scene=<id>: a FIXED set-piece fight (js/set-pieces.js) — hand-drawn field, fixed starts, scene rules */
  const SCENE = window.SetPieces && Q.get('scene') ? window.SetPieces.get(Q.get('scene')) : null;
  const WALK = window.DungeonWalk?.on ? window.DungeonWalk : null;   /* v98.1725 · ?walk=: a dungeon room — walked first (js/dungeon-walk.js), fought in second */
  const GROUP = (Q.get('ms') || (EMBED ? MK : [MK, MK, 'bandit'].join(','))).split(',').filter(Boolean).map(x => { const [kind, mult] = x.split('*'); return MON[kind] ? { kind, mult: +mult || HPX } : null }).filter(Boolean);
  const TF = !SCENE && window.TacticFields?.fromQuery(Q) || null, TFP = TF ? window.TacticFields.place(TF, GROUP.map(g => g.kind)) : null;   /* v98.1635 · ?tf=: a random fight on a field with a problem — its own starting cells and posts, all other rules as usual */
  /* v98.281 · status icons = the user's picture set (assets/ui/status/<name>.webp, tools/build-status-icons.py); dedicated painted icons include sleep, silence, stun, shock and weakness */
  const STI = { burn: 'burn', poison: 'poison', freeze: 'freeze', stun: 'stun', shock: 'shock', slowed: 'slow', weak: 'weak', sleep: 'sleep', silence: 'silence', bind: 'root' };
  const stiSrc = k => STI[k] ? 'assets/ui/status/' + STI[k] + '.webp' : null;
  const stiHtml = (k, title) => { const s = stiSrc(k); return s ? `<img class="sti" src="${s}" alt="" draggable="false"${title ? ` title="${title}"` : ''}>` : `<span${title ? ` title="${title}"` : ''}>${(FB.STATUS[k] || {}).icon || ''}</span>` };
  let PROBE = null;   /* v98.1643 · battle-check.html is watching (probeHold, __SANDBOX.probe). Null in play */
  let FB = null, TD = null, ready = false, userCam = false, st = null, cells = null, busy = false, reachMap = null, farMap = null, farMap2 = null, farInfo = null, inspectU = null, inspectMap = null, hoverU = null, pickU = null;   /* v98.358 · hoverU: the unit under the pointer (white edge + info window) · pickU: the unit last clicked (grey crystal over its head) */
  let windFx = null;   /* the last gust (sc.wind) */
  let texts = [], anims = [], effects = [], hud = null, hand = null, seenUids = new Set();
  const wait = ms => new Promise(r => setTimeout(r, ms / SPD()));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* raise BODY_REV when a picture of the leads or companions is redrawn under its old name: a browser or the service worker keeps the old one otherwise */
  const BODY_REV = 'v98.1809', imgs = new Map(); function im(src) { let i = imgs.get(src); if (!i) { i = new Image(); i.src = /^assets\/(?:tactics\/|characters\/hero-)/.test(src) && !src.includes('?') ? src + '?r=' + BODY_REV : src; imgs.set(src, i) } return i.complete && i.naturalWidth ? i : null }

  /* ---------- loading (only on ?battle=1, so the plain village stays light) ---------- */
  /* all battle scripts are requested at once; async=false keeps their execution order */
  function loadScript(src) { return new Promise(res => { const s = document.createElement('script'); s.src = src + '?v=' + V; s.async = false; s.onload = () => res(true); s.onerror = () => res(false); document.head.append(s) }) }
  function loadCss(href) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href + '?v=' + V; document.head.append(l) }
  async function boot() {
    loadCss('css/card-studio.css'); loadCss('css/card-face.css'); loadCss('css/battle-hud-art.css'); loadCss('css/battle-leather.css');
    const want = { 'js/hero-attacks.js': 'HeroAttacks', 'js/hero-stances.js': 'HeroStances', 'js/offhand.js': 'OffHand', 'js/grip-hands.js': 'GripHands', 'js/weapon-anchors.js': 'WeaponAnchors', 'js/companion-attacks.js': 'CompanionAttacks', 'js/companion-stance.js': 'CompanionStance', 'js/battle-hud-art.js': 'BattleHudArt', 'js/battle-leather.js': 'BattleLeather', 'js/battle-danger.js': 'BattleDanger', 'js/unit-light-gl.js': 'UnitLight', 'js/card-face.js': 'CardFace', 'js/set-pieces.js': 'SetPieces', 'js/elements.js': 'ElementWheel', 'js/tactics-decks.js': 'TacticsDecks', 'js/flat-battle.js': 'FlatBattle', 'js/monster-animation.js': 'MonsterArt', 'js/battle-vfx.js': 'BattleVFX', 'js/battle-polish.js': 'BattlePolish', 'js/card-design.js': 'CARD_DESIGN', 'js/adventure-data.js': 'ADVENTURE_DATA', 'js/card-studio.js': 'CardStudio', 'js/job-look.js': 'JobLook', 'js/party-talk.js': 'PartyTalk', 'js/code-monsters.js': 'CodeMonsters', 'js/status-fx.js': 'StatusFX', 'js/vfx-gl.js': 'VfxGL', 'js/vfx-lightning-gl.js': 'LightningGL', 'js/vfx-lightning-call-gl.js': 'LightningCallGL', 'js/vfx-ice-gl.js': 'IceGL', 'js/vfx-ice-ray-gl.js': 'IceRayGL', 'js/vfx-water-gl.js': 'WaterGL', 'js/vfx-water-lance-gl.js': 'WaterLanceGL', 'js/vfx-wind-gl.js': 'WindGL', 'js/vfx-earth-gl.js': 'EarthGL', 'js/vfx-holy-gl.js': 'HolyGL', 'js/vfx-dark-gl.js': 'DarkGL', 'js/vfx-arcane-gl.js': 'ArcaneGL', 'js/vfx-heal-gl.js': 'HealGL', 'js/vfx-melee-gl.js': 'MeleeGL', 'js/vfx-evolve-gl.js': 'EvolveGL', 'js/vfx-aid-gl.js': 'AidGL', 'js/vfx-elem-gl.js': 'ElemGL', 'js/vfx-fire-big-gl.js': 'FireBigGL', 'js/vfx-great-gl.js': 'GreatGL', 'js/vfx-sig-gl.js': 'SigGL', 'js/vfx-ally-gl.js': 'AllyGL', 'js/vfx-blast-gl.js': 'BlastGL', 'js/vfx-status-gl.js': 'StatusGL', 'js/vfx-kit.js': 'VfxKit', 'js/battle-portrait.js': 'BattlePortrait', 'js/battle-faces.js': 'BattleFaces', 'js/dialogue-fx.js': 'DialogueFX', 'js/story-data.js': 'STORY_DATA', 'js/battle-talk.js': 'BattleTalk', 'js/portrait-scale.js': 'PortraitScale', 'js/portrait-facing.js': 'PortraitFacing', 'js/head-arrow.js': 'HeadArrow', 'js/battle-text.js': 'BattleText' };
    await Promise.all(Object.keys(want).filter(s => !window[want[s]]).map(loadScript));
    FB = window.FlatBattle; TD = window.TacticsDecks; ready = !!(FB && TD);
    for (const sets of Object.values(window.HeroAttacks?.SETS || {})) for (const set of Object.values(sets)) set.srcs.forEach(im);
    window.HeroAttacks?.backFiles().forEach(im); window.HeroAttacks?.midFiles().forEach(im);
    for (const pose of ['windup','strike']) im('assets/characters/hero-female/attack/'+pose+'-ne.webp');
    window.HeroStances?.preload(); window.OffHand?.preload(); window.JobLook?.preload(HPRO.look, window.HeroVariant?.get?.()); PARTY.forEach(q => window.JobLook?.preloadAlly(q.key, HPRO.allyClass?.[q.key]?.tier ?? JobLook.tierOf(q.level), HPRO.allyClass?.[q.key]?.lines)); window.BattleText?.preload();
    for (const { key } of PARTY) { for (const set of Object.values(window.HeroAttacks?.SETS[key] || {})) set.backSrcs?.forEach(im); if (HEALERS.has(key)) for (const d of ['sw', 'ne']) for (const n of [1, 2]) im(healSrc(key, d, n)) }   /* v98.1720 */
    for (const { key } of PARTY) if (window.CompanionAttacks?.has(key)) im(window.CompanionAttacks.files(key));
    for (const { key } of PARTY) if (window.WeaponAnchors?.get(key, 'victory', 'SW')) { im(cheerSrc(key)); im(cheerSrc(key, true)) }
    window.MonsterArt?.preload?.([...new Set(GROUP.map(g => g.kind))], ['idle', 'walk', 'windup', 'strike', 'cast', 'special', 'hit', 'down', 'loot']);
  }
  /* embedded (world map): a black veil until the arena is ready, then tell the parent */
  let veil0 = null;
  if (EMBED) { veil0 = document.createElement('div'); veil0.style.cssText = 'position:fixed;inset:0;z-index:100;background:#07080c;display:flex;align-items:center;justify-content:center;color:#ffe2a8;font:italic 800 22px AgThai,system-ui,sans-serif;letter-spacing:3px;transition:opacity .4s'; veil0.textContent = 'PREPARING BATTLE…'; addEventListener('DOMContentLoaded', () => document.body.append(veil0)) }
  /* v98.576 · WARM-UP: the arena is not announced as ready (the cover stays) until every animation clip of the monsters in this fight and every prop picture of the field has been
     downloaded and decoded (at most ~3.5 s) — the first strike / first walk / first hit of each creature used to be a stall in the middle of the fight */
  async function warmEffects() {
    if (!window.VfxGL?.warm || EDIT || Q.get('warm') === '1') return;
    for (const name of ['MeleeGL', 'ImpactGL', 'StatusGL', 'BlastGL']) window[name]?.ready?.();
    for (const name of ['shield', 'death', 'parry']) window.AidGL?.ready?.(name);
    const prepare = (kind, level) => {
      if (!kind) return;
      window.VfxKit?.timingOf?.(kind, level);
      if (level && level !== 2) {
        if (kind === 'fire') window.FireBigGL?.ready();
        else if (window.GreatGL?.EL?.[kind]) window.GreatGL.ready(kind);
      }
    };
    const deck = st.deck?.combat;
    for (const card of [...(deck?.hand || []), ...(deck?.draw || []), ...(deck?.discard || [])]) {
      prepare(FB.CARD?.[card.id]?.fx, FB.spellLevel?.(card.id));
    }
    for (const u of st.units) {
      prepare(u.fx || MON[u.kind]?.fx, 1);
      if (u.boss || u.evolved || EVOLVE[u.kind]) {
        window.EvolveGL?.ready?.(); window.EvolveGL?.prepareAura?.();
      }
    }
    await window.VfxGL.warm();
  }
  // Prepare the corrected poses during arena loading, one at a time, without
  // extending the existing timeout or fetching frames for absent companions.
  async function warmStances() {
    if (!window.CompanionStance || !window.JobLook?.allyReady) return;
    const pending = [];
    for (const { key, level } of PARTY) {
      if (key !== 'bram' && key !== 'sigrid') continue;
      const set = window.HeroAttacks?.SETS[key]?.slash2;
      if (set) for (const src of [...set.srcs, ...set.backSrcs]) pending.push({ key, src, tier: HPRO.allyClass?.[key]?.tier ?? JobLook.tierOf(level) });
    }
    const stop = performance.now() + 2500;
    while (pending.length && performance.now() < stop) {
      const n = JobLook.allyReady() ? pending.findIndex(a => im(a.src)) : -1;
      if (n >= 0) {
        const { key, src, tier } = pending.splice(n, 1)[0];
        JobLook.ally(im(src), src, key, tier);
      }
      await new Promise(resolve => setTimeout(resolve, n < 0 ? 40 : 0));
    }
  }
  async function warmThen(fn) {
    prog(.55);
    try {
      const effects = warmEffects().catch(e => console.warn('[battle warm]', e.message));
      const kinds = [...new Set((st?.units || []).filter(u => u.side === 'monster').map(u => u.artKind || u.kind))], jobs = kinds.map(k => window.MonsterArt?.prepare?.(k)).filter(Boolean);
      const props = (async () => { for (let i = 0; i < 35; i++) { try { if (Object.values(PIMG).every(x => x.ok || x.complete)) break } catch (e) { break } await wait(100) } })();
      await Promise.race([Promise.all([...jobs, props, effects, warmStances()]), wait(3500)]);
    } catch (e) { }
    prog(.85); fn();
  }
  /* v98.1219 · the battle HUD pictures (buttons · bars · portrait frames · compass · icons) are started by js/ui-preload.js — the cover stays until they have decoded (at most ~3 s), so the HUD never pops in after the arena (v98.1220: no short cap — the HUD must be complete before the fight is shown) */
  // The loading screen and the arena have separate lifetimes. Do not run the
  // first turn, dialogue or cinematic while either cover is still visible.
  let revealArena;
  const arenaVisible = new Promise(resolve => { revealArena = resolve });
  function revealAfterCover() {
    try {
      if (EMBED && parent !== window && parent.document.getElementById('qbCut')) {
        requestAnimationFrame(revealAfterCover);
        return;
      }
    } catch { /* An external host cannot expose its overlay. */ }
    requestAnimationFrame(revealArena);
  }
  function arenaReady() { if (window.UIPreload && !window.UIPreload.done) { if (!arenaReady._w) { arenaReady._w = 1; window.UIPreload.ready().then(arenaReady) } return }
    if (window.FieldR18 && !FieldR18.settled) { if (!arenaReady._r) { arenaReady._r = 1; let had = 0; const beat = setInterval(() => { const k = FieldR18.progress || 0; prog(.85 + .14 * k); if (k > had) { had = k; window.Only3D?.moved() } if (veil0) veil0.textContent = 'กำลังโหลดสนามรบ 3D ' + Math.round(k * 100) + '%' }, 1000); FieldR18.done.then(() => { clearInterval(beat); FieldR18.settled = true; arenaReady() }) } return }   /* v98.1595 · the cover stays until the 3D place is ready, however long that takes; what cannot be made is told by js/only-3d.js · the beat keeps the cover of the page around it waiting too */
    prog(1); if (EMBED) try { parent.postMessage({ type: 'agrenor-battle-ready', warm: Q.get('warm') === '1' }, '*') } catch (e) { }
    /* v98.1331 · the veil fades AFTER the parent's cover has started to lift (it used to fade at the same moment: "PREPARING BATTLE…" flashed through the opening shards) */
    if (veil0) setTimeout(() => { if (!veil0) return; veil0.textContent = ''; veil0.style.opacity = '0'; setTimeout(() => { veil0?.remove(); revealAfterCover() }, 450) }, Q.get('warm') === '1' ? 0 : 700);
    else revealAfterCover();
  }
  const prog = p => { if (EMBED) try { parent.postMessage({ type: 'agrenor-battle-progress', p }, '*') } catch (e) { } };   /* v98.1331 · feeds the encounter cut's loading bar */
  prog(.12); boot();
  /* v98.252 · while a fight is on screen the story tracker of the main page is hidden (body.fb-open) */
  try { if (window.top !== window) { const tb = window.top.document.body; tb.classList.add('fb-open'); addEventListener('pagehide', () => tb.classList.remove('fb-open')) } } catch (e) { }

  /* ---------- arena ---------- */
  function build() {
    setFP();
    const sq = locations.find(o => o.id === 'square') || locations[0], c = center(sq);
    const r = window.FieldR || +Q.get('r') || (GROUP.length + PARTY.length > 2 ? 7 : 5), cu = Math.floor(+Q.get('u') || c.u), cv = Math.floor(+Q.get('v') || c.v);
    const b = { u0: cu - r, v0: cv - r, u1: cu + r, v1: cv + r }, list = [];
    for (let u = b.u0; u <= b.u1; u++) for (let v = b.v0; v <= b.v1; v++) list.push({ u, v, p: project(u + .5, v + .5) });
    const mats = window.TownPaint?.matsAt ? TownPaint.matsAt(list.map(c => c.p)) : list.map(() => null);
    cells = new Map();
    list.forEach((c, i) => {
      const m = mats[i]; let k = 'normal';
      if (blockedBase(c.u + .5, c.v + .5)) k = 'blocked';
      else if (WATER.includes(m)) k = 'blocked';
      else if (SLOW.includes(m)) k = 'slow';
      else if (COVER.includes(m)) k = 'cover';
      cells.set(c.u + ',' + c.v, k);
    });
    const okA = (u, v) => { for (let i = 0; i < FP; i++) for (let j = 0; j < FP; j++) if ((cells.get((u + i) + ',' + (v + j)) || 'blocked') === 'blocked') return false; return true };   /* the whole footprint must stand on open ground */
    const spot = (cu0, cv0) => { let best = null, bd = 1e9; for (const [key, k] of cells) { const [u0, v0] = key.split(',').map(Number); if (k === 'blocked' || !okA(u0, v0)) continue; const [u, v] = key.split(',').map(Number), d = Math.hypot(u - cu0, v - cv0); if (d < bd) { bd = d; best = { u, v } } } return best };
    const SP = p => ({ u: cu + p.u, v: cv + p.v }), gap = window.FieldGap || (r >= 7 ? 4 : Math.min(r - 1, 3)), hs = SCENE || TF ? SP((SCENE || TF).hero) : spot(cu - gap, cv + gap), ms = SCENE ? SP(SCENE.enemies[0]) : TFP?.[0] ? SP(TFP[0]) : spot(cu + gap, cv - gap);   // diagonal opposites: contact by turn 1–2
    /* the rest of each side gathers on the free cells nearest its leader */
    const taken = new Set([hs.u + ',' + hs.v, ms.u + ',' + ms.v]);
    /* v97.01: units gather around their leader but never packed shoulder to shoulder: each keeps at least one free cell from every other unit
       (spacing 2 by king-move distance); only when the area is too tight does it fall back to 1, then 0 */
    const near = (o, sp0 = 2) => {   /* v98.249 · sp0 = the spacing we try first (king-move cells); big monsters ask for more so their pictures do not pile onto each other */
      const pts = [...taken].map(k => k.split(',').map(Number)); let best = null;
      for (let sp = Math.max(sp0, FP); sp >= (FP > 1 ? FP : 0) && !best; sp--) { let bd = 1e9;
        for (const [key, k] of cells) { if (k === 'blocked' || taken.has(key)) continue; const [u, v] = key.split(',').map(Number); if (!okA(u, v)) continue; if (pts.some(([a, b]) => Math.max(Math.abs(u - a), Math.abs(v - b)) < sp)) continue;
          const d = Math.hypot(u - o.u, v - o.v) + Math.random() * .6; if (d < bd) { bd = d; best = { u, v } } } }
      if (best) taken.add(best.u + ',' + best.v); return best };
    const sibWeapon = () => { try { return Q.get('sibw') || window.top.s.village.sibGear?.kind || 'log' } catch (e) { return Q.get('sibw') || 'log' } };   /* v98.472 · until the forged sword: a firewood log (ท่อนไม้ฟืน) */   /* v98.332 · the forged sword of the follower */
    let partyGear = [];
    try { partyGear = window.WorldState?.game()?.village?.party || [] } catch (e) { }
    const allyWeapon = key => {
      if (key === 'sib') return sibWeapon();
      const equipped = partyGear.find(member => member.key === key)?.gear?.kind;
      return equipped || ALLYW[key] || NPCW[window.VillageLife?.P?.[key]?.look?.weapon];
    };
    const AGr = p => { const a = HPRO.allyGear?.[p.key] || {}; return { armor: +a.armor || 0, hp: +a.hp || 0, atk: +a.atk || 0, range: +a.range || 0, crit: +a.crit || 0 } };   /* v98.1428 · เฟส 2: เกราะที่เพื่อนร่วมทีมสวม (Progression.battleHero → hero.allyGear) */
    /* v98.1780 · the class a companion wears (js/progression.js allyClass): the difference to his own class, and the passives that fit how he fights */
    const CLS = p => HPRO.allyClass?.[p.key] || null, clsHp = p => +CLS(p)?.hp || 0, clsArmor = p => +CLS(p)?.armor || 0;
    const clsAtk = p => { const A = ALLY[p.key], c = CLS(p), base = A.atk + (p.level - 1) + (AGr(p).atk || 0); if (!c) return base; const cast = ['staff', 'tome'].includes(allyWeapon(p.key)), P = c.pass || {}; return Math.max(1, Math.round((base + (+(cast ? c.spell : c.power) || 0) + (A.range === 1 ? P.meleePlus || 0 : 0)) * Math.max(1, cast ? P.spellMult || 1 : 1, A.range > 1 ? P.rangedMult || 1 : 1))) };
    const clsUnit = p => { const c = CLS(p); return c ? { lines: c.lines, lineLv: c.lineLv, jobLv: c.jobLv, tier: c.tier, cls: c.cls, critPlus: +c.crit || 0, pass: c.pass || {}, flankPlus: c.pass?.flankPlus } : {} };
    const worn = u => { if (u.dark?.worn && u.hp > 0) u.hp = Math.min(u.hp, Math.ceil(u.maxHp / 2)); return u };   /* v98.1805 · Orla at −9 has been nursing people all night: she starts at half */
    const allyUnit = (p, at) => worn({ ...at, key: p.key, learn: LEARNT[p.key], ...(DARKP[p.key] ? { dark: DARKP[p.key] } : {}), weapon: allyWeapon(p.key), kind: 'ally', name: ALLY[p.key].name, ...clsUnit(p), critPlus: (clsUnit(p).critPlus || 0) + AGr(p).crit, hp: p.hp > 0 ? Math.max(1, Math.min(p.max + AGr(p).hp + clsHp(p), p.hp + AGr(p).hp + clsHp(p))) : 0, maxHp: p.max + AGr(p).hp + clsHp(p), atk: clsAtk(p), level: p.level, def: Math.max(0, (ALLY[p.key].def || 0) + AGr(p).armor + clsArmor(p)), armor: Math.max(0, (ALLY[p.key].def || 0) + AGr(p).armor + clsArmor(p)), move: ALLY[p.key].move, range: ALLY[p.key].range + AGr(p).range + (ALLY[p.key].range > 1 ? CLS(p)?.pass?.rangePlus || 0 : 0), fx: ALLY[p.key].fx, healer: !!ALLY[p.key].healer, order: p.order, control: !!p.control, el: { blunt: 'earth', arcane: 'fusion', sword: 'fire', knife: 'wind', arrow: 'wind', fire: 'fire', holy: 'light' }[ALLY[p.key].fx] || 'earth' });
    const allies = (SCENE?.solo ? [] : PARTY).map((p, pi) => allyUnit(p, SCENE?.at?.[p.key] ? SP(SCENE.at[p.key]) : (SCENE || TF)?.allies[pi] ? SP((SCENE || TF).allies[pi]) : near(hs))).filter(a => a.hp > 0 && a.u != null);
    /* v98.1779 · whoever carries an opening status for those beside him (Bram, "นับให้ครบ") starts right beside the hero; a fixed scene keeps its own places */
    if (!SCENE) for (const a of allies) if (FB.learned(a).some(x => x.start && x.near)) { const free = [[FP, 0], [0, -FP], [0, FP], [-FP, 0]].map(([x, y]) => ({ u: hs.u + x, v: hs.v + y })).find(c => okA(c.u, c.v) && !allies.some(b => b !== a && Math.max(Math.abs(b.u - c.u), Math.abs(b.v - c.v)) < FP)); if (free) { taken.delete(a.u + ',' + a.v); a.u = free.u; a.v = free.v; taken.add(free.u + ',' + free.v) } }
    /* v98.492 · set-piece enemies: exact cells, stats from the scene (× the level scale in ?hp), the boss flagged for its specials */
    const sceneMons = () => SCENE.enemies.map(e => { const T = MON[e.kind]; if (!T) return null; return { ...SP(e), evo: null, variant: null, kind: e.kind, name: e.name || T.name, hp: Math.round(T.hp * (e.hp || 1) * HPX), maxHp: Math.round(T.hp * (e.hp || 1) * HPX), atk: Math.round(T.atk * ATKX * (e.boss ? 1.15 : 1) * (e.atkMul ?? 1)), move: T.move, boss: !!e.boss, iq: Math.min(3, (T.iq || 0) + (e.boss ? 1 : 0)), shove: !!T.shove, el: e.el || T.el, fly: !!T.fly, passive: !!(T.passive || e.passive), evoGroup: null, ct: e.ct, range: e.range || 1, hold: e.hold || 0, stay: !!e.stay, post: e.post || null, sceneId: e.id, artKind: e.artKind, ...(e.straps ? { straps: true, hp: e.straps, maxHp: e.straps } : {}), ...(e.prop ? { prop: true } : {}), ...(e.mystery ? { mystery: true, immortal: true } : {}) } }).filter(Boolean);
    /* v98.611 · the monsters start SCATTERED over the map — not all in one clump next to the leader every time. Each one takes a random free cell that is
       (1) at least `minK` cells (king-move) from every party member, so nobody starts in melee range, (2) spaced from the monsters already placed (bigger monsters want more room),
       and (3) preferring the cells with the most room around them. The party itself still starts together. A boss fight keeps the boss at the far corner. Falls back to the old clump if the map is too tight. */
    const minK = Math.max(3, Math.min(5, r - 2)) + (gap >= 4 ? 0 : 0), partyPts = () => [hs, ...allies].filter(Boolean);
    const scatter = (sp0 = 2) => {
      const P = partyPts(), placed = [...taken].map(k => k.split(',').map(Number)).filter(([a, b]) => !P.some(q => q.u === a && q.v === b)); let pool = [];
      for (let sp = Math.max(sp0, FP); sp >= 1 && !pool.length; sp--) for (const [key, k] of cells) {
        if (k === 'blocked' || taken.has(key)) continue; const [u, v] = key.split(',').map(Number); if (!okA(u, v)) continue;
        if (P.some(q => Math.max(Math.abs(u - q.u), Math.abs(v - q.v)) < minK)) continue;
        if (placed.some(([a, b]) => Math.max(Math.abs(u - a), Math.abs(v - b)) < sp)) continue;
        const room = placed.length ? Math.min(...placed.map(([a, b]) => Math.max(Math.abs(u - a), Math.abs(v - b)))) : 6;
        pool.push({ u, v, w: .4 + Math.min(room, 6) + Math.random() * 3 }) }
      if (!pool.length) return null; pool.sort((a, b) => b.w - a.w); const top = pool.slice(0, Math.max(3, Math.ceil(pool.length * .35))), at = top[Math.floor(Math.random() * top.length)];
      taken.add(at.u + ',' + at.v); return { u: at.u, v: at.v } };
    const mons = SCENE ? sceneMons() : GROUP.map((g, i) => { const T = MON[g.kind], sz0 = (T.scale || 1) >= 1.3 ? 4 : (T.scale || 1) >= 1.0 ? 3 : 2, at = TFP?.[i] ? SP(TFP[i]) : (i === 0 && TITLE.startsWith('บอส')) ? ms : (scatter(sz0) || (i ? near(ms, sz0) : ms)); if (!at) return null; const boss = i === 0 && TITLE.startsWith('บอส'); const EV = Q.get('evo') === '0' ? null : EVOLVE[g.kind], N = !boss && EV && MON[EV[0]], evo = N ? { kind: EV[0], tier: EV[1], line: N.el, name: N.name, hp: Math.round(N.hp * g.mult), atk: Math.round(N.atk * ATKX), move: N.move, iq: N.iq || 0, shove: !!N.shove, el: N.el, fly: !!N.fly, passive: !!N.passive, range: N.range || 1 } : null; return { ...at, evo, variant: boss ? null : NIGHT && ATKX > 1 ? 'fierce' : i === 0 && TITLE.startsWith('ยอดฝีมือ') ? 'elite' : null, kind: g.kind, name: (i === 0 && TITLE ? TITLE + ' ' : '') + T.name + (NIGHT && ATKX > 1 ? ' (ดุร้าย)' : ''), hp: Math.round(T.hp * g.mult), maxHp: Math.round(T.hp * g.mult), atk: Math.round(T.atk * ATKX * (boss ? 1.15 : 1)), move: T.move, boss, iq: Math.min(3, (T.iq || 0) + (boss ? 1 : 0)), shove: !!T.shove, el: T.el, fly: !!T.fly, passive: !!T.passive, evoGroup: T.evoGroup || null , range: T.range || 1, hold: TFP?.[i]?.hold || 0, post: TFP?.[i]?.post || null, role: TFP?.[i]?.role || null } }).filter(Boolean);
    /* v97.22: battle objective from the world map (?obj=survive:5 | escape | defend:4 | leader) */
    const objective = SCENE ? { ...SCENE.obj } : (() => { const [type, n] = (Q.get('obj') || '').split(':');
      if (type === 'survive') return { type, turns: Math.max(2, +n || 5) };
      if (type === 'leader' && mons.length > 1) { const L = mons[0]; L.leader = true; L.hp = L.maxHp = Math.round(L.maxHp * 1.3); if (!/หัวหน้า/.test(L.name)) L.name = 'หัวหน้า' + L.name; return { type } }
      if (type === 'defend') { const at = near(hs); return at ? { type, turns: Math.max(2, +n || 4), cells: [at] } : null }
      if (type === 'escape') { /* exits sit in one of the two side corners, across the hero–monster axis, so the hero must run past the fight */
        const corners = [{ u: b.u1, v: b.v1 }, { u: b.u0, v: b.v0 }], k = corners[Math.random() < .5 ? 0 : 1], out = [];
        for (const [key, kd] of cells) { if (kd === 'blocked' || taken.has(key)) continue; const [u, v] = key.split(',').map(Number); if ((u === b.u0 || u === b.u1 || v === b.v0 || v === b.v1) && Math.max(Math.abs(u - k.u), Math.abs(v - k.v)) <= 2) out.push({ u, v }) }
        return out.length ? { type, cells: out } : null }
      return null })();
    /* v94: the hero fights with the deck built at home (s.village.tacticDecks — the starter deck in a new game), not the full test deck */
    let deckConfig = TD.DEFAULT; try { const own = window.WorldState?.deck(); if (own) deckConfig = TD.validate(own) } catch (e) { }
    if (SCENE?.lend) { deckConfig = SCENE.lend.deck; Object.assign(HPRO, { weapon: SCENE.lend.weapon, weaponArt: null, offhand: null }) }   /* v98.1818 · the trial of a class lends its weapon and cards (js/set-pieces.js lend) */
    try { const v = window.WorldState?.game?.()?.village, fem = /female/.test(window.HeroVariant?.get?.() || ''); FB.setSignature?.(+v?.sigLevel || 0, fem) } catch (e) { }   /* v98.1019 · signature cards: the OTHER sibling's skill depends on who leads */
    st = FB.create({ fp: FP, bounds: b, kindAt: (u, v) => cells.get(u + ',' + v) || 'blocked', levelAt: window.FieldHeight ? (u, v) => FieldHeight.level(u, v) : null, deckConfig, cards: true, ct: true, bag: bagForBattle(),
      hero: { ...hs, el: (() => { try { return window.WorldState?.game().village.story?.element || 'fire' } catch (e) { return 'fire' } })(), name: window.WorldState?.heroName() || 'ฮีโร่', maxHp: HMAX + (HPRO.hpMod || 0), hp: Math.min(HMAX + (HPRO.hpMod || 0), (HHP || HMAX) + Math.max(0, HPRO.hpMod || 0)), ...Object.fromEntries(['rangePlus', 'meleePlus', 'spellMult', 'supportMult', 'flankPlus', 'guardPlus'].filter(k => HPRO[k]).map(k => [k, HPRO[k]])), ...(HPRO.gearGuard ? { gearGuard: +HPRO.gearGuard || 0 } : {}), ...(HPRO.rangedMult ? { rangedMult: HPRO.rangedMult } : {}), ...(Array.isArray(HPRO.passes) ? { passes: HPRO.passes } : {}), lines: HPRO.lines || [], lineLv: Array.isArray(HPRO.lineLv) ? HPRO.lineLv.map(n => +n || 1) : [], tier: HPRO.tier || 0, flow: Array.isArray(HPRO.flow) ? HPRO.flow : null, trait: HPRO.trait?.do && FB.CARD[HPRO.trait.card] ? HPRO.trait : null, ult: Array.isArray(HPRO.ult) && HPRO.ult.length === 3 ? HPRO.ult : null, jobLv: +HPRO.jobLv || 0, cls: HPRO.cls || '', job: HPRO.job || 'adventurer', weapon: HPRO.weapon || 'knife', weaponArt: HPRO.weapon && /^[a-zA-Z]+$/.test(HPRO.weaponArt || '') ? HPRO.weaponArt : null, offhand: HPRO.offhand && /^(dual|shield|tome|orb)$/.test(HPRO.offhand.hold) && /^[a-z]+$/.test(HPRO.offhand.wk || '') ? { hold: HPRO.offhand.hold, wk: HPRO.offhand.wk, art: /^[a-zA-Z]+$/.test(HPRO.offhand.art || '') ? HPRO.offhand.art : null } : null, look: HPRO.look || null, stamina: Number.isFinite(HPRO.st) ? HPRO.st : HST, stMax: HPRO.stMax || 100, power: HPRO.power || 0, spell: HPRO.spell || 0, crit: HPRO.crit || 0, armor: HPRO.armor || 0 }, allies, monsters: mons, objective });
    { const B = Object.fromEntries((Q.get('bond') || '').split(',').map(x => x.split(':')).filter(([k, n]) => k && +n > 0).map(([k, n]) => [k, +n])); if (Object.keys(B).length) FB.setBond?.(st, B) }   /* v98.1784 · js/bond.js param */
    /* v98.1796 · the guard whistle (js/flat-battle.js ITEM.guardWhistle): the one who went away on good terms comes for three rounds · ?call=key:level:hp */
    st.mkAlly = (key, pos) => { const [, lv, max] = (Q.get('call') || '').split(',').map(x => x.split(':')).find(x => x[0] === key) || []; const A = ALLY[key], m = +max || A.hp, u = { id: 'called-' + key, side: 'hero', ai: true, move: 4, guard: 0, ...allyUnit({ key, hp: m, max: m, level: +lv || 1, order: 'charge' }, pos), speed: 6, ct: 60, pose: 'idle' };
      if (st.fp > 1) u.fp = st.fp; delete u.dark; u.vu = u.u + OF(u); u.vv = u.v + OF(u); u.shown = u.hp; u.dir = u.face = u.frontDir = 'SE'; return u };
    if (Q.get('tut') === 'pumpkin') { FB.setLoan?.(st, { cards: ['tide', 'thunder'], noBad: {}, force: { card: 'thunder', on: 'pumpkin', done: false, why: 'ฮิลด้า: ลองใช้ ⚡ อัสนีบาต ตีฟักทองก่อน — ดูว่าตีเสียเปรียบธาตุเป็นอย่างไร' } }) }   /* v98.332 · Hilda lends 💧 tide (beats earth pumpkins) and ⚡ thunder (beats wind pests); the first hit on a pumpkin must be thunder (loses to earth ×0.7) */
    /* v97 CT: speed by unit (hero 8 · companions by key · monsters 5 + move) and a random head start for everyone but the hero */
    const SPD = { bram: 6, luna: 7, kier: 8, mil: 9 };
    for (const u of st.units) { if (u.id === 'hero') continue; u.speed = u.side === 'monster' ? Math.max(5, Math.min(10, Math.round(5 + (u.move || 3)))) : SPD[u.key] || 8; u.ct = SCENE ? (u.side === 'monster' ? (u.ct ?? u.speed * 3) : 40) : u.side === 'monster' ? Math.floor(Math.random() * u.speed * 5) : 55 + Math.floor(Math.random() * 40) }
    /* v98.1438 · §61 S4/B5: a monster whose picture is ≥ 1.5× (dragon 2.3 · hunger 1.7) takes a 2×2 block on the 1×1 battle field; if its start block is not free it moves to the nearest anchor that is */
    if (FP < 2) for (const u of st.units) if (u.side === 'monster' && (MON[u.kind]?.scale || 1) >= BIG_SCALE) { u.fp = 2; if (!FB.free(st, u.u, u.v, u)) { let best = null; for (let r = 1; r <= 4 && !best; r++) for (let du = -r; du <= r && !best; du++) for (let dv = -r; dv <= r; dv++) if (Math.max(Math.abs(du), Math.abs(dv)) === r && FB.free(st, u.u + du, u.v + dv, u)) { best = { u: u.u + du, v: u.v + dv }; break } if (best) { u.u = best.u; u.v = best.v } else u.fp = 1 } }
    for (const u of st.units) { u.vu = u.u + OF(u); u.vv = u.v + OF(u); u.shown = u.hp; u.dir = 'SE'; u.pose = 'idle'; if (u.side === 'monster') u.dir = dirTo(u, FB.hero(st)); else u.dir = dirTo(u, FB.monster(st)); u.face = u.dir; { const o = u.side === 'monster' ? FB.hero(st) : FB.monster(st), du = o.u - u.u, dv = o.v - u.v; u.frontDir = du >= dv ? 'SE' : 'SW'; u.dir = u.face = u.frontDir; u.idle0 = { u: u.u, v: u.v, face: u.face } } }   /* v98.1057 · the opening pose looks left/right only as SW / SE (never the back-facing NW / NE) */
    /* v97.08 · same-named enemies get a number (โจรป่า 1, โจรป่า 2 …) so the queue, the list and the log tell them apart */
    { const n = {}, k = {}; for (const u of FB.monsters(st)) n[u.name] = (n[u.name] || 0) + 1; for (const u of FB.monsters(st)) if (n[u.name] > 1) { k[u.name] = (k[u.name] || 0) + 1; u.label = u.name + ' ' + k[u.name] } for (const u of FB.monsters(st)) if (u.label) { u.name = u.label; delete u.label } }
    if (Q.get('imm') === '1') for (const u of st.units) if (u.side === 'hero' && (u.id === 'hero' || u.key === 'sib')) u.immortal = true;   /* v98.331 · prologue tutorials: HP can drop, never below 1 */
    pend = null; walks = [];
    st.arena = { cu, cv, r };
    /* v98.1424 · สารานุกรม: บันทึกว่าเจอสัตว์ประหลาดพวกนี้แล้ว (CodexUI อยู่ที่หน้าหลัก — เดินขึ้น parent) */
    try { const ks = [...new Set((st.units || []).filter(u => u.side === 'monster' && u.kind).map(u => u.kind))]; let w = window; for (let i = 0; i < 4 && ks.length; i++) { if (w.CodexUI) { w.CodexUI.see('mon', ks); break } if (w.parent === w) break; w = w.parent } } catch (e) { }
    texts = []; anims = []; effects = []; busy = false; seenUids.clear();
    if (Q.get('resume') === '1') applyResume(); else if (!WALK) makeFlee();
    if (SCENE) attachScene(); else if (TF && (TF.edge < 3 || auto) && Q.get('resume') !== '1') setTimeout(() => { try { toast(TF.name + ': ' + TF.hint) } catch (e) { } }, 5200);
  }
  if (EDIT) { const sx = document.createElement('style'); sx.textContent = '#fbBar,.fb-show,.fb-fly,.fb-banner,.fb-toast,#fbHand,#fbActions,#fbAlly,#fbHint,#fbIntro,#fbInspect,#fbDuel,#fbItems,#fbQueue,#fbLbTop,#fbLbBot,#fbFace,#fbCoach,#fbHud,#fbPause,#menuBtn{display:none!important}'; document.head.append(sx) }   /* v98.311 · BG editor: no game HUD */
  /* ---------- v98.492 · set-piece rules: the scene's functions (they live in js/set-pieces.js; the battle state keeps only plain data, so a resumed fight re-attaches them) ---------- */
  let waveN = 0;
  function mkSpawn(kind, pos, extra = {}) {
    const T = MON[kind]; if (!T) return null; const hp = Math.round(T.hp * HPX * (extra.hpMul || 1)), n = ++waveN, hero = FB.hero(st);
    const u = { id: 'wave' + n, side: 'monster', ai: true, ...pos, kind, name: T.name + ' ' + (n + 2), hp, maxHp: hp, atk: Math.round(T.atk * ATKX), def: 1, move: T.move, range: T.range || 1, boss: false, iq: T.iq || 0, shove: !!T.shove, el: T.el, fly: !!T.fly, passive: !!T.passive, evo: null, evoGroup: null, variant: null, ...extra };
    if (st.fp > 1) u.fp = st.fp; u.speed = Math.max(5, Math.min(10, Math.round(5 + (u.move || 3)))); u.ct = u.speed * 2; u.vu = u.u + OF(u); u.vv = u.v + OF(u); u.shown = u.hp; u.pose = 'idle'; u.dir = (hero.u - u.u >= hero.v - u.v) ? 'SE' : 'SW'; u.face = u.dir; return u;   /* v98.1057 · SW / SE only at the start */
  }
  function attachScene() {
    if (!SCENE || !st) return; st.rules = window.SetPieces.rules(SCENE, { alive: u => u.hp > 0, free: (s, u, v) => !s.units.some(x => x.hp > 0 && FB.overlap(s, x, u, v)), mk: mkSpawn, hurt: FB.hurt }); st.rules.setup?.(st);
    if (SCENE.shore) st.shore = st.shore || { props: [], cut: {}, fall: [], lash: null };
    if (Q.get('warm') !== '1') arenaVisible.then(() => {
      scenePanelBtn(); if (Q.get('resume') !== '1') scenePanel();
    });
  }
  /* v98.492 · the rules of a set-piece are shown BEFORE the fight (a panel to read, not floating text) and can be re-opened with the 📜 button */
  function scenePanel() {
    if (!SCENE || !(SCENE.intro?.length || SCENE.hints?.length) || document.getElementById('fbScenePanel')) return; const d = document.createElement('div'); d.id = 'fbScenePanel';
    d.style.cssText = 'position:fixed;inset:0;z-index:90;background:#05060aee;display:flex;align-items:center;justify-content:center;font-family:AgThai,system-ui,sans-serif';
    d.innerHTML = `<div style="width:min(620px,92vw);max-height:88vh;overflow:auto;padding:22px 26px;border-radius:16px;background:linear-gradient(#2a2234,#171320);border:2px solid #b49a5a;color:#f2e6c8;box-shadow:0 20px 60px #000c"><h2 style="margin:0 0 10px;font-size:22px;color:#ffd98a">⚔ ${esc(SCENE.name)}</h2><h3 style="margin:16px 0 6px;font-size:15px;color:#9fd4a8">📜 ต้องรู้ก่อนสู้</h3><ul style="margin:0 0 6px 18px;padding:0;line-height:1.6;font-size:14.5px">${(SCENE.hints || []).filter(h => !/^(เสียง|ปลอกคอของ Mip สั่น)/.test(h)).map(h => `<li>${esc(h)}</li>`).join('')}</ul><p style="font-size:12.5px;color:#a89c82;margin:10px 0 0">ฉากนี้ตายตัว ไม่สุ่ม — ศัตรูได้เปรียบ ต้องใช้กลยุทธ์ · เปิดอ่านซ้ำได้จากปุ่ม 📜 กติกาฉาก มุมซ้ายบน</p><div style="text-align:right;margin-top:16px"><button id="fbSceneGo" style="padding:9px 26px;border-radius:10px;border:2px solid #d8b46a;background:#c28a2c;color:#fff;font:700 16px AgThai,system-ui,sans-serif;cursor:pointer">เริ่มสู้</button></div></div>`;
    document.body.append(d); d.querySelector('#fbSceneGo').onclick = () => d.remove();
  }
  function scenePanelBtn() {
    if (!SCENE || !(SCENE.intro?.length || SCENE.hints?.length) || document.getElementById('fbSceneBtn')) return; const b = document.createElement('button'); b.id = 'fbSceneBtn'; b.textContent = '📜 กติกาฉาก'; b.title = SCENE.name;
    b.style.cssText = 'position:fixed;left:12px;bottom:14px;z-index:60;padding:5px 12px;border-radius:9px;border:1.5px solid #b49a5a;background:#1b1624dd;color:#ffe2a8;font:600 13px AgThai,system-ui,sans-serif;cursor:pointer'; b.onclick = scenePanel; document.body.append(b);
  }
  /* ---------- v98.357 · the way out of a fight ----------
     No "back to the world map" button and no flee entry in the menu: a fight can be left early only by walking the hero onto the FLEE AREA (3 blue cells, away from the enemies).
     None in the prologue fights (?tut=…), boss fights, escape-objective fights (they have their own exit) or when ?noflee=1. */
  /* v98.1725 · what a walked room needs of the fight (js/dungeon-walk.js) */
  const walkApi = () => ({ st: () => st, hero: () => FB.hero(st), allies: () => FB.allies(st), foes: () => FB.monsters(st), cells: () => cells, project: (u, v) => project(u, v), unit: UNIT, dirTo, sfx, camBack: () => { if (userCam) camBack() },
    busy: on => { busy = on; if (on) reachMap = farMap = farMap2 = null; hudSync() }, look: u => { lookU = u }, text: (u, s) => floatText(u, s), fight: () => { makeFlee(); startTurnShow(true) } });
  function makeFlee() {
    try {
      if (!EMBED || SCENE?.noFlee || Q.get('tut') || Q.get('noflee') === '1' || st.obj?.type === 'escape' || /^บอส/.test(Q.get('title') || '')) return;
      const h = FB.hero(st), ms = FB.monsters(st); if (!ms.length) return;
      const mc = { u: ms.reduce((a, m) => a + m.u, 0) / ms.length, v: ms.reduce((a, m) => a + m.v, 0) / ms.length };
      const free = (u, v) => cells.get(u + ',' + v) && cells.get(u + ',' + v) !== 'blocked' && !st.units.some(x => x.u === u && x.v === v);
      let best = null, bs = -1e9;
      for (const [key] of cells) { const [u, v] = key.split(',').map(Number); if (!free(u, v)) continue; const dh = Math.hypot(u - h.u, v - h.v), dm = Math.hypot(u - mc.u, v - mc.v); if (dh < 4 || dh > 8) continue; const sc = dm - dh * 1.2; if (sc > bs) { bs = sc; best = { u, v } } }
      if (!best) return; const zone = [best];
      for (const [du, dv] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { if (zone.length >= 3) break; const u = best.u + du, v = best.v + dv; if (free(u, v)) zone.push({ u, v }) }
      st.flee = { cells: zone }; setTimeout(() => { try { toast('ทางหนี: ช่องสีฟ้า — เดินตัวเอกไปถึงจึงจะหนีการต่อสู้ได้') } catch (e) { } }, 2500);
    } catch (e) { }
  }
  /* ---------- v98.340 · temporary save: the fight is snapshotted at every stable moment of the hero's turn and can be resumed exactly (js/resume.js) ----------
     Only the state of the rules (st) is stored — a few KB of JSON; the field comes back from the same seed, the pictures from the same URL (+ &resume=1). */
  const SNAP_KEY = 'projectA.battleSnap'; let snapT = 0;
  function snapNow() {
    if (!EMBED || WALK || Q.get('sandbox') === '1' || !st || !FB || reported || st.outcome || busy || facing || (st.turn !== 'hero' && !(st.turn === 'ally' && st.cur))) return;   /* v98.1461 · + a companion's turn the player commands (TODO §16) */
    try {
      const raw = JSON.parse(JSON.stringify(st, (k, v) => (k[0] === '_' || k === 'arena' || k === 'drawn' || k === 'cur' || k === 'active') ? undefined : v));
      if (raw.deck) delete raw.deck.cardEvents; raw.active = st.active && st.active.id; raw.cur = st.turn === 'ally' && st.cur ? st.cur.id : null;
      const q = new URLSearchParams(location.search); if (window.FieldSeed) q.set('seed', String(window.FieldSeed)); q.delete('resume');
      localStorage.setItem(SNAP_KEY, JSON.stringify({ t: Date.now(), page: location.pathname.split('/').pop(), search: '?' + q.toString(), coach: coachState.i, snap: raw }));
    } catch (e) { }
  }
  function snapSoon() { if (!EMBED) return; clearTimeout(snapT); snapT = setTimeout(snapNow, 250) }
  addEventListener('pagehide', snapNow); document.addEventListener('visibilitychange', () => { if (document.hidden) snapNow() });
  function applyResume() {
    try {
      const rec = JSON.parse(localStorage.getItem(SNAP_KEY) || 'null'); if (!rec?.snap) return false; const sn = rec.snap;
      const cur = new Map(st.units.map(u => [u.id, u])), out = sn.units.map(su => { const c = cur.get(su.id); if (c) { Object.assign(c, su); return c } return su });
      st.units.length = 0; st.units.push(...out);
      for (const k of Object.keys(sn)) if (!['units', 'active', 'deck', 'arena', 'drawn', 'cur'].includes(k)) st[k] = sn[k];
      if (sn.deck) Object.assign(st.deck, sn.deck);
      st.active = st.units.find(u => u.id === sn.active) || st.units[0]; st.drawn = []; st.cur = sn.cur ? st.units.find(u => u.id === sn.cur && u.hp > 0) || null : null; if (st.turn === 'ally' && !st.cur) st.turn = 'hero';
      for (const u of st.units) { u.vu = u.u + OF(u); u.vv = u.v + OF(u); u.shown = u.hp; u.walking = false; u._act = null; if (['windup', 'strike', 'cast', 'guard', 'hit'].includes(u.pose)) u.pose = 'idle' }
      for (const g of ['movement', 'combat']) for (const c of st.deck[g]?.hand || []) seenUids.add(c.uid);
      if (rec.coach) coachState.i = rec.coach; return true;
    } catch (e) { return false }
  }
  function refresh() { if (pickEl && (busy || !st || st.turn !== 'hero' || st.outcome)) closePick(); snapSoon(); if (TUT && !coachState.t0 && st) coachState.t0 = st.turns || 1; setTimeout(coach, 0); reachMap = !PROBE && (st.turn === 'hero' || st.turn === 'ally') && !st.acted && !st.outcome && st.mp > 0 ? FB.reach(st, FB.actor(st)) : null;
    /* v98.244 · second layer: where the farthest move card in hand would take you */
    if (inspectU && (inspectU.hp <= 0 || !st.units.includes(inspectU))) inspectU = null; inspectMap = inspectU && !st.outcome ? FB.reach(st, inspectU, inspectU.move ?? 4) : null; inspectSync();
    /* v98.1078 · two layers: green = the best ONE walking step (a move card, or the emergency step) · yellow = the best TWO steps (two move cards, or a card + the emergency step) */
    { const P = !PROBE && st.turn === 'hero' && FB.movePlan ? FB.movePlan(st) : null, a = FB.actor(st); farInfo = null; farMap = P?.one ? FB.reach(st, a, st.mp + P.one.move) : null; farMap2 = P?.two ? FB.reach(st, a, st.mp + P.two.move) : null } allyBar(); hudSync(); handSync() }
  /* ---------- camera director ----------
     cam = world point at the screen centre + zoom. Normal: frame both fighters (shifted right/up so the HUD and the hand don't cover them).
     Cinematic: push in on attacker + target. Shake and roll kick are added on top. */
  const cam = { x: 0, y: 0, z: 1.05, set: false }, kick = { shake: 0, shakeT: 0, shakeDur: 1, roll: 0 };
  /* v98.1702 · the camera glides to whoever acts next and stays with them (user, 27 Dec 2026).
     lookU = the unit whose step is being shown (the rules run ahead: st.active is already the next player turn) · shot = the pair of an ordinary blow · held = a unit picked in the queue holds the view until the next turn
     userZ = the zoom the player chose with the wheel (× the normal one): it stays when the camera moves on · vel = the speed of the glide */
  let lookU = null, shot = null, held = false, userZ = 1, wheeled = false; const vel = { x: 0, y: 0, z: 0 };
  /* the player's own view (drag / wheel) is given back to the director, from exactly where it is now, so nothing jumps */
  function camBack() {
    held = false; if (!userCam) return; userCam = false; if (wheeled) { userZ = zoom / baseZoom(); wheeled = false }
    const L = LIVE(); if (L) { const c = L.cam, p = L.mapP(c.u, c.v); cam.x = p.x; cam.y = p.y - UNIT * .5 } else { const k = scale * zoom; cam.x = WORLD_W / 2 - (pan.x - ox) / k; cam.y = WORLD_H / 2 - (pan.y + (W < 820 ? -30 : 40)) / k }
    cam.z = zoom; vel.x = vel.y = vel.z = 0;
  }
  /* go to a unit and wait until it is (nearly) in the middle: at least `min` ms, never longer than 1500 */
  async function camTo(u, min = 0) {
    camBack(); lookU = u; if (min) await wait(min); if (!cam.set || PROBE?.cam || EDIT) return;
    for (let i = 0; i < 25 - min / 60; i++) { const q = frameTarget(), k = scale * zoom; if (Math.hypot(q.x - cam.x, q.y - cam.y) * k < W * .05) return; await wait(60) }
  }
  let cine = null, lastPre = 0, light = 0, ox = 120;            // light: 0 normal … 1 full spotlight
  /* v98.1449 · the normal battle zoom = the one that draws the hero's picture as big on screen as the village map does (CharSize.heroScreenPx · same ⚖ factor, battle map multiplier MAPK) */
  function baseZoom() {
    try { const hs = UNIT * CharSize.DRAW.hero * MAPK * (window.CharScaleAdjust?.factor('battle', 'hero') || 1) * scale, z = CharSize.heroScreenPx(W, H) / hs; if (isFinite(z) && z > 0) return Math.max(.4, Math.min(3, z)) } catch (e) { }
    return 1.05 }
  /* the field editor (?edit=1) keeps the old fit-everyone zoom so the whole field can be worked on */
  function editFitZoom(dx, dy) { const narrow = W < 820; return Math.max(narrow ? .4 : .6, Math.min(1.35, Math.min((W - (narrow ? 20 : 330)) / (dx * scale), (H - (narrow ? 330 : 240)) / (dy * scale)))) }
  /* close-ups (cut-scenes · a unit picked in the queue) were tuned against the old fit zoom ≈ 1.05: keep the same push-in relative to the new base */
  const closeZ = z => z * Math.max(1, baseZoom() / 1.05);
  /* the free 3D camera (js/field-live.js) is told whom to look at in the flat px of the unturned field, so aiming never depends on where it already looks */
  const LIVE = () => window.FieldLive?.on ? window.FieldLive : null;
  const PROJ = (u, v) => project(u, v);
  function frameTarget() {
    const project = (u, v) => LIVE() ? LIVE().mapP(u, v) : PROJ(u, v);
    if (PROBE?.cam) { const q = PROBE.cam.on.map(u => project(u.vu, u.vv)); return { x: q.reduce((a, p) => a + p.x, 0) / q.length, y: q.reduce((a, p) => a + p.y, 0) / q.length - UNIT * .55, z: PROBE.cam.z } }   /* v98.1643 · battle-check.html */
    if (held && inspectU && inspectU.hp > 0 && !cine) { const p = project(inspectU.vu, inspectU.vv); return { x: p.x, y: p.y - UNIT * .5, z: closeZ(1.2) } }   /* v98.253 · a unit picked in the queue is centred and closer */
    if (cine) { const a = project(cine.a.vu, cine.a.vv), b = project(cine.b.vu, cine.b.vv); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - (cine.lift || UNIT * .75), z: closeZ(cine.z) } }
    if (shot) { const a = project(shot.a.vu, shot.a.vv), b = project(shot.b.vu, shot.b.vv); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - UNIT * .5, z: baseZoom() * userZ } }
    const pts = st.units.filter(u => u.hp > 0 || u.side === 'hero').map(u => project(u.vu, u.vv)), xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    /* v98.253 · the zoom must not change when the view is turned: the fit uses the WORST extent over the four camera turns (a 90° turn maps the basis (a,b) to (b,−a)) */
    let ex = x1 - x0, ey = y1 - y0;
    try { const o = project(0, 0), a = project(1, 0), b = project(0, 1), A = { x: a.x - o.x, y: a.y - o.y }, B = { x: b.x - o.x, y: b.y - o.y }, us = st.units.filter(u => u.hp > 0 || u.side === 'hero');
      if (us.length) for (const [p, q] of [[A, B], [B, { x: -A.x, y: -A.y }], [{ x: -A.x, y: -A.y }, { x: -B.x, y: -B.y }], [{ x: -B.x, y: -B.y }, A]]) { const X = us.map(u => u.vu * p.x + u.vv * q.x), Y = us.map(u => u.vu * p.y + u.vv * q.y); ex = Math.max(ex, Math.max(...X) - Math.min(...X)); ey = Math.max(ey, Math.max(...Y) - Math.min(...Y)) } } catch (e) { }
    /* v98.1434 · §61 S1: cells are bigger than the art (FIELD_K ÷ FIELD_ART_K, battle-field.html 2.4 ÷ 1.5) — fit the zoom as if the cells were art-sized, so people keep their size on screen,
       and centre on the one whose turn it is (the frame around everyone shrinks toward them by the same ratio; ratio 1 = the old framing) */
    const CR = Math.max(1, (window.FIELD_K || 1) / (window.FIELD_ART_K || window.FIELD_K || 1));
    /* v98.1449 · creator 12 Dec: the fight shows people as big as the village does (CharSize.heroScreenPx) instead of zooming out to fit everyone (old fit: clamp .4/.6 … 1.35).
       The frame centres between everyone when they fit on screen, and slides toward the one whose turn it is when they don't; drag / wheel still look around */
    const narrow = W < 820, z = EDIT ? editFitZoom(ex / CR + UNIT * 3, ey / CR + UNIT * 3) : baseZoom() * userZ, k = scale * z;
    const fit = Math.min(1, (W - (narrow ? 20 : 330)) / Math.max(1, (ex + UNIT * 2) * k), (H - (narrow ? 330 : 240)) / Math.max(1, (ey + UNIT * 2) * k));
    let mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    if (deploy) { const q = deploy.team.map(t => project(t.u + .5, t.v + .5)), n = q.length; return { x: q.reduce((s, p) => s + p.x, 0) / n, y: q.reduce((s, p) => s + p.y, 0) / n - UNIT, z } }   /* placing the team: look at the party */
    const a = lookU || ((st.turn === 'ally' && st.cur && st.cur.hp > 0) ? st.cur : (st.active && st.active.hp > 0 ? st.active : FB.hero(st))), pull = EDIT ? Math.max(0, Math.min(1 / CR, fit)) : lookU ? 0 : Math.max(0, Math.min(.3, fit));   /* v98.1702 · the one who acts is in the middle; while the player thinks, the frame leans a little toward the others */
    if (a && pull < 1) { const q = project(a.vu, a.vv); mx = q.x + (mx - q.x) * pull; my = q.y + (my - q.y) * pull }
    return { x: mx, y: my - UNIT * (H < 500 ? .62 : .5), z };   /* v98.1449 · short (phone landscape) screens look a little higher so the bigger hero's name plate stays on screen */
  }
  function focusCamera(instant) {
    const now = performance.now(), dt = Math.min(.1, (now - lastPre) / 1000 || .016); lastPre = now;
    const tg = frameTarget(), snap = instant || !cam.set || PROBE?.cam, k = snap ? 1 : 1 - Math.exp(-dt * (cine ? cine.speed : 3.5));
    if (snap || cine) { for (const q of ['x', 'y', 'z']) { cam[q] += (tg[q] - cam[q]) * k; vel[q] = 0 } }
    else { const v = SPD(), w = 8 * v, e = Math.exp(-w * dt), most = 2.4 * W / (scale * zoom) * v * 2 / w, far = Math.hypot(tg.x - cam.x, tg.y - cam.y), part = far > most ? most / far : 1;   /* a glide: starts softly, stops softly, never overshoots, and crosses a big field at a speed the eye can follow */
      for (const q of ['x', 'y', 'z']) { const d = (cam[q] - tg[q]) * (q === 'z' ? 1 : part), goal = cam[q] - d, c = vel[q] + w * d; cam[q] = goal + (d + c * dt) * e; vel[q] = (vel[q] - w * c * dt) * e } }
    cam.set = true;
    zoom = cam.z;
    let sx = 0, sy = 0, grow = 0; if (kick.shake > 0) { const e = now - kick.shakeT, f = Math.max(0, 1 - e / kick.shakeDur); if (f <= 0) kick.shake = 0; else { sx = (Math.random() * 2 - 1) * kick.shake * f; sy = (Math.random() * 2 - 1) * kick.shake * f * .7; if (LIVE()) grow = 2.1 * kick.shake * f * Math.max(1 / W, .7 / H) } }   /* v98.1656 · the live field is a picture of the screen's size: it comes a little closer while it shakes, so no empty strip shows at its edges */
    const narrow = W < 820; ox += ((PROBE?.cam ? 0 : cine ? cineOffset() : narrow ? 0 : 120) - ox) * k;
    if (LIVE()) { LIVE().aim(cam.x, cam.y + UNIT * .5, ox, narrow ? 30 : !cine && window.BattleLeather?.on ? -46 : -10); pan = { x: sx, y: sy } } else
    pan = { x: -(cam.x - WORLD_W / 2) * scale * zoom + ox + sx, y: -(cam.y - WORLD_H / 2) * scale * zoom + (PROBE?.cam ? 0 : narrow ? 30 : -40) + sy };
    light += ((cine ? (cine.soft ? .4 : 1) : 0) - light) * Math.min(1, dt * 6);
    kick.roll *= Math.exp(-dt * 7); cv.style.transform = Math.abs(kick.roll) > .02 || grow > .0005 ? `rotate(${kick.roll.toFixed(3)}deg) scale(${(1 + grow + Math.abs(kick.roll) * .03).toFixed(4)})` : '';
  }
  const CARD_W = 210;
  function cardX() { if (window.BattleLeather?.on) return -CARD_W; return W < 820 ? 12 : Math.max(12, Math.round(W / 3 - CARD_W / 2)) }
  /* screen x offset during a cut-scene: push the pair right until it clears the card (but keep it on screen) */
  function cineOffset() {
    if (W < 820) return 0;
    const a = project(cine.a.vu, cine.a.vv), b = project(cine.b.vu, cine.b.vv), k = scale * zoom, half = Math.abs(a.x - b.x) * k / 2 + UNIT * .9 * k;
    const need = cardX() + CARD_W + 28 + half - W / 2;
    return Math.max(120, Math.min(need, W / 2 - half - 12));
  }
  /* procedural battle audio from the old system (BattlePolish: synthesized + the recorded slash) */
  const SFXK = { sword: 'slash', knife: 'knife', spear: 'spear', rapier: 'rapier', blunt: 'hammer', fire: 'fire', ice: 'ice', lightning: 'lightning', arcane: 'magic', nature: 'magic', chaos: 'magic', holy: 'magic', dark: 'magic', wind: 'magic', earth: 'earth', heal: 'heal', shield: 'block', parry: 'block', sigLightM: 'slash', sigHeavyM: 'hammer', sigLightF: 'magic', sigHeavyF: 'lightning' };
  function sfx(kind, s = .6) {
    if (window.Sfx?.battle(kind, s)) return;   /* v98.297 · recorded Kenney sounds (CC0) first; the old synth is the fallback while a file is still loading */
    const P = window.BattlePolish; if (!P) return;
    try { if (kind === 'slash') P.sample('slash', s); else if (kind === 'swing') P.swing('sword'); else if (kind === 'step') P.footstep('stone'); else if (kind === 'victory') P.victory(true); else if (kind === 'lose') P.victory(false); else P.sound(kind, s) } catch (e) { }
  }
  try { window.Sfx?.strikeReady?.() } catch (e) { }
  try { window.Sfx?.preload(['page', 'card-slide', 'card-fan', 'mg-cast', 'mg-magic', 'mg-heal', 'mg-lightning', 'mg-fire', 'mg-earth', 'mg-shield', 'victory', 'defeat', 'hit-glass', 'hit-metal', 'hit-metal-light', 'draw-knife', 'knife', 'hit-wood-heavy', 'hit-plate', 'hit-metal-heavy', 'hit-punch', 'hit-soft', 'cloth', 'step-stone', 'hit-generic', 'chop', 'hit-punch-heavy']) } catch (e) { }
  /* v98.304 · ONE size for a monster: the ⚖ Scale Lineup measures the STATIC picture (figure height ÷ picture height). The animation frames are different pictures (other canvas, the figure fills more of it), so each monster's frames are scaled by
     (figure fill of the static picture) ÷ (figure fill of its first idle frame) × MON.k-style base — measured once per monster from the pixels, then every frame (walk, strike, down …) uses the same factor. Without this the animated bandit stood ~1.4× taller than the lineup says. */
  const fillCache = new Map();
  function fillOf(img, sx, sy, sw, sh) { try { const W = Math.min(128, sw), H = Math.max(1, Math.round(sh * W / sw)), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, sx, sy, sw, sh, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data; let top = -1, bot = -1; for (let y = 0; y < H; y++) { let any = false; for (let xx = 0; xx < W; xx++) if (d[(y * W + xx) * 4 + 3] > 24) { any = true; break } if (any) { if (top < 0) top = y; bot = y } } return top < 0 ? 0 : (bot - top + 1) / H } catch (e) { return 0 } }
  function monNorm(kind, T) {
    if (fillCache.has(kind)) return fillCache.get(kind); const stat = im('assets/enemies/' + (T?.img || kind) + '.webp'); const af0 = window.MonsterArt?.frame(T?.artAs || kind, 'SW', 0, 1, 0, 'norm-' + kind);
    if (!stat || !af0 || !af0.image || !af0.image.complete || !stat.complete) return 1;   /* not loaded yet: draw at 1 now, measure on a later frame */
    const fs = fillOf(stat, 0, 0, stat.naturalWidth, stat.naturalHeight), fa = fillOf(af0.image, af0.sx, af0.sy, af0.sw, af0.sh), k = fs > .1 && fa > .1 ? Math.max(.5, Math.min(1.6, fs / fa)) : 1;
    fillCache.set(kind, k); return k;
  }
  const recMute = {};
  /* v98.1262 · STATUS SOUNDS: a sting when a status takes hold (assets/audio/sfx/vfx/s-<kind>.mp3) and a short tick when burn / poison bite (t-<kind>.mp3) · tools/synth-vfx-sounds.py */
  const stSeen = new WeakMap(), stLast = {};
  function stSound(u) {
    const ks = Object.keys(u.sts || {}); if (u.stun) ks.push(u.stunBy || 'freeze'); if (u.slowed) ks.push('shock');
    const prev = stSeen.get(u); stSeen.set(u, new Set(ks)); if (!prev) return;
    const tn = performance.now();
    for (const k of ks) if (!prev.has(k) && !(tn - (stLast[k] || 0) < 350)) { stLast[k] = tn; window.Sfx?.recording?.('assets/audio/sfx/vfx/s-' + ({ open: 'weak', taunt: 'silence' }[k] || k) + '.mp3', SPD(), .9) }
  }   /* v98.1241 · kind → game time until which its WebGL recording is playing (the catalog element sound stays quiet) */
  function hitSound(fx, o = {}) { if (!((recMute[fx] || 0) > now())) sfx(SFXK[fx] || 'sword', o.big ? .85 : .6); if (o.crit || o.kill) { sfx('critical', .8); sfx('hammer', .55) } else if (o.big) sfx('hammer', .35) }
  function shake(px, ms) { if (!CINE || window.BattlePolish?.shake === false) return; kick.shake = Math.max(kick.shake, px); kick.shakeT = performance.now(); kick.shakeDur = ms }
  function roll(deg) { if (CINE) kick.roll += deg }
  /* game clock: freezes during hit stop so poses, clips and effects hold for a beat */
  /* v98.785 · BATTLE SPEED (⚙ ตั้งค่า · s.village.settings.speed: .75 / 1 / 1.5 / 2.2): the game clock runs `SPD()` × faster, the pauses (wait) and the walking shrink the same way, so poses, effects, hit stop and enemy turns all speed up together */
  let spdAt = 0, spdV = 1;
  function SPD() { const t = performance.now(); if (t - spdAt > 500) { spdAt = t; let v = 1; try { v = +window.WorldState?.game?.()?.village?.settings?.speed || 1 } catch (e) { } try { const q = +Q.get('speed'); if (q > 0) v = q } catch (e) { } try { const d = +window.top.__devBattleSpeed?.(); if (d > 0) v = d } catch (e) { } spdV = Math.max(.5, Math.min(3, v)) } return spdV }
  let gc = 0, gl = performance.now(), stopTo = 0;
  function now() { const t = performance.now(); if (t < stopTo) { gl = t; return gc } gc += (t - gl) * SPD(); gl = t; return gc }
  function hitStop(ms) { if (!CINE || !ms) return; const t = performance.now(), to = t + ms / SPD(); now(); if (to > stopTo) stopTo = to }   /* v98.1656 · two reasons to hold the same moment: the longer one counts */
  function bars(on) {
    let top = document.getElementById('fbLbTop'), bot = document.getElementById('fbLbBot');
    if (!top) { for (const id of ['fbLbTop', 'fbLbBot']) { const d = document.createElement('div'); d.id = id; d.className = 'fb-lb'; document.body.append(d) } top = document.getElementById('fbLbTop'); bot = document.getElementById('fbLbBot') }
    top.classList.toggle('on', on); bot.classList.toggle('on', on); document.body.classList.toggle('fb-cine', on);
  }
  /* run an action as a short cut-scene: bars in, push in on the pair, play, ease back out */
  /* v98.602 · the attack close-up zoom is only for STRONG hits (critical · a kill · big damage · bosses); ordinary attacks play at the normal camera. ?zoom=all brings the old behaviour back */
  const ZOOM_ALL = Q.get('zoom') === 'all';
  const cinemaIf = (cond, a, b, run, o) => (cond || ZOOM_ALL) ? cinematic(a, b, run, o) : pairShot(a, b, run);
  /* v98.1702 · an ordinary blow keeps the normal zoom: the camera only slides between the two, so the one who is hit is seen too */
  async function pairShot(a, b, run) { camBack(); const me = shot = { a, b }; try { return await run() } finally { if (shot === me) shot = null } }
  async function cinematic(a, b, run, o = {}) {
    if (!CINE) return pairShot(a, b, run);
    camBack(); cine = { a, b, lift: o.lift, z: Math.min(2.1, (o.z || 1.75)), speed: 7, soft: o.bars === false }; if (o.bars !== false) bars(true); hidePreview(); await wait(o.lead ?? 380);
    try { await run() } finally { await wait(o.tail ?? 220); cine = null; if (o.bars !== false) bars(false); camBack() }
  }
  /* lattice → screen direction: +u = SE, +v = SW, −u = NW, −v = NE */
  function dirTo(a, b) { const du = b.u - a.u, dv = b.v - a.v; return Math.abs(du) >= Math.abs(dv) ? (du >= 0 ? 'SE' : 'NW') : (dv > 0 ? 'SW' : 'NE') }
  function screenOf(unit) { const p = project(unit.vu, unit.vv), r = cv.getBoundingClientRect(); return { x: r.left + (p.x - WORLD_W / 2) * scale * zoom + W / 2 + pan.x, y: r.top + (p.y - WORLD_H / 2) * scale * zoom + H / 2 + pan.y } }

  /* ---------- styles ---------- */
  const css = document.createElement('style'); css.textContent = `
  #status,#help,#credit,.toolbar,#menuBtn,.town-icon-row{display:none!important}
  ${EMBED ? '.floatBtn,#townTools,#hudTop,.town-hud,.townux-top{display:none!important}' : ''}
  #fbHud{position:fixed;left:14px;top:14px;z-index:40;width:260px;background:#1b302af2;border:1px solid #b9c48a66;border-radius:12px;padding:10px 12px;color:#f3e9c9;font:13px AgThai,system-ui,"Noto Sans Thai",sans-serif;box-shadow:0 8px 30px #0008}
  #fbHud button{font:inherit;background:#c9893a;color:#fff;border:0;border-radius:7px;padding:6px 9px;cursor:pointer}#fbHud button:disabled{opacity:.4;cursor:default}
  #fbQueue{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:38;display:flex;gap:4px;align-items:center;pointer-events:none;font:11px AgThai,system-ui,"Noto Sans Thai",sans-serif;color:#f3e9c9}
  #fbQueue .qc{position:relative;width:54px;padding:3px 2px 6px;text-align:center;border-radius:8px;background:#14231fdd;border:1px solid #b9c48a55;overflow:hidden}#fbQueue .qc .ic{display:block;font-size:16px;line-height:18px}#fbQueue .qc b{display:block;font-weight:600;white-space:nowrap;overflow:hidden}
  #fbQueue .qc i{position:absolute;left:0;bottom:0;height:3px;background:#6fd18a}#fbQueue .qc.foe{border-color:#e2705f88}#fbQueue .qc.foe i{background:#e2705f}#fbQueue .qc.ally{border-color:#8fd0b0aa}
  #fbQueue .qc .fc{display:block;width:42px;height:42px;margin:0 auto 2px;border-radius:9px;background-color:#1a2b26;background-repeat:no-repeat;border:1px solid #d8b46a}#fbQueue .qc.foe .fc{border-color:#cfd8e6}#fbQueue .qc .ic{position:absolute;top:2px;right:3px;font-size:11px;line-height:11px;text-shadow:0 1px 2px #000}#fbQueue .qc.foe{border-color:#cfd8e6aa}#fbQueue .qc.hero,#fbQueue .qc.ally{border-color:#e6c36eaa}#fbQueue .qc.on{width:66px;border:2px solid #ffd25a;background:#2a3a1fee;transform:scale(1.05)}#fbQueue .arr{color:#ffd25a;font-size:18px;margin:0 2px}
  /* v98.283 · CT queue chips = the user's portrait frames (assets/ui/frames): gold = team · grey iron = foes · blue = the one being inspected · gem frame = whose turn it is. The picture window and the name plate are placed by the frame's own geometry (frames.json) */
  #fbQueue .qc{width:56px;height:64px;padding:0;border:0;border-radius:0;background:none;overflow:visible}#fbQueue .qc.on{width:72px;height:85px;border:0;background:none;transform:none}
  #fbQueue .qc::after{content:"";position:absolute;inset:0;z-index:1;background:url(assets/ui/frames/portrait-gold.webp) center/100% 100% no-repeat;pointer-events:none}
  #fbQueue .qc.foe::after{background-image:url(assets/ui/frames/portrait-grey.webp)}#fbQueue .qc.look::after{background-image:url(assets/ui/frames/portrait-blue.webp)}#fbQueue .qc.on::after{background-image:url(assets/ui/frames/portrait-gem.webp)}
  #fbQueue .qc .fc{position:absolute;left:15.6%;top:14.1%;width:68.3%;height:61.5%;margin:0;border:0;border-radius:2px}#fbQueue .qc.on .fc{left:15.1%;top:16.1%;width:69.7%;height:60.1%}
  #fbQueue .qc .ic{z-index:2;top:15%;right:17%}#fbQueue .qc b{position:absolute;left:2%;right:2%;bottom:5%;z-index:2;font-size:11px;line-height:12px;white-space:nowrap;color:#f6e7c1;text-align:center;text-shadow:0 1px 2px #000}
  #fbQueue .qc i{left:15.6%;bottom:25%;z-index:2;width:calc(var(--p) * .683%)!important;height:3px}#fbQueue .qc.on i{left:15.1%;width:calc(var(--p) * .697%)!important}#fbQueue .qc.look{box-shadow:none}
  #fbHud #fbAuto.on{background:#2f8a5a}
  #fbHud .bar{height:7px;background:#0006;border-radius:4px;overflow:hidden;margin:2px 0 6px;position:relative}#fbHud .bar i{display:block;height:100%;transition:width .35s}
  #fbHud .arow{margin:3px 0 5px}#fbHud .arow.down{opacity:.45}#fbHud .ord button.dk,#fbAlly button.dk{filter:hue-rotate(-32deg) saturate(1.25) brightness(.86)}#fbHud .ord{flex-wrap:wrap}#fbHud .ord button.dk small,#fbAlly button.dk small{display:block;font-size:11px;line-height:1.25;font-weight:500;white-space:normal}#fbHud .ord{display:flex;gap:3px;margin-top:2px}#fbHud .ord button{padding:2px 6px;font-size:12px;background:#33463e;border-radius:6px}#fbHud .ord button.on{background:#5d8a6e;box-shadow:inset 0 0 0 1px #bfe8c8}#fbHud .ord button.sk{flex:1;background:#6b4e9a;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #fbHud .grp{margin:6px 0 2px;color:#bba57f;font-size:11px;border-top:1px solid #ffffff1a;padding-top:4px}#fbHud .grp small{opacity:.7}
  /* v98.252 · battle info window + action row made of pictures (assets/ui/battle-*.webp, bar-*.webp, gem-*.webp; icons from assets/icons/pack) */
  #fbHud{width:300px;left:6px;top:6px;filter:drop-shadow(0 8px 14px #000a)}   /* v98.1056 · the code-drawn panel (green + brass edge) again: the painted-paper frame made the HUD blend into the scene */
  #fbHud .hd{display:flex;align-items:center;gap:6px}#fbHud .hd b{flex:1}
  #fbHud .bi{width:20px;height:20px;vertical-align:-5px;margin-right:4px}
  #fbHud #fbMin{width:30px;height:30px;padding:0;border-radius:0;background:url(assets/ui/battle-controls-v34.webp) no-repeat;background-size:400% 200%;background-position:33.333% 100%;filter:drop-shadow(0 2px 3px #000a)}#fbHud.min #fbMin{background-position:0 100%}
  #fbHud.min #fbGoal,#fbHud.min #fbLog,#fbHud.min .help,#fbHud.min #fbUnits .grp,#fbHud.min #fbUnits .arow,#fbHud.min #fbUnits .mini{display:none}
  #fbHud .bar{height:14px;box-sizing:border-box;background:none;border:4px solid transparent;border-image:url(assets/ui/battle-bar.webp) 8 fill/4px stretch;overflow:visible;margin:3px 0 7px}
  #fbHud .bar i,#fbHud .mini i{background-color:transparent!important;background-image:url(assets/ui/bar-green.webp)!important;background-size:auto 100%;border-radius:3px}
  #fbHud .bar i[style*="e8c34a"]{background-image:url(assets/ui/bar-yellow.webp)!important}#fbHud .bar i[style*="e2705f"],#fbHud .mini i[style*="e2705f"]{background-image:url(assets/ui/bar-red.webp)!important}#fbHud .bar i[style*="9cc8ff"]{background-image:url(assets/ui/bar-blue.webp)!important}
  #fbHud .gemi{width:24px;height:24px;margin-right:2px;vertical-align:-7px;filter:drop-shadow(0 0 4px #6fd6ff66)}
  #fbHud .ord button{background:none!important;border:6px solid transparent;border-image:url(assets/ui/battle-btn.webp) 14 fill/6px stretch;padding:0 6px;color:#fff3d2}#fbHud .ord button.on,#fbHud .ord button.sk{border-image-source:url(assets/ui/battle-btn-hot.webp);color:#2a1a05}
  #fbHud .mini{padding:0 2px}
  #fbQueue .qc{pointer-events:auto;cursor:pointer}#fbQueue .qc.look{box-shadow:0 0 0 2px #cfd8e6,0 0 12px #cfd8e6aa}
  #fbInspect{position:fixed;right:14px;top:112px;width:250px;z-index:41;box-sizing:border-box;padding:0;border:26px solid transparent;border-image:url(assets/ui/battle-panel.webp) 40 fill/26px stretch;color:#f3e9c9;font:13px AgThai,system-ui,"Noto Sans Thai",sans-serif;filter:drop-shadow(0 8px 14px #000a)}
  #fbInspect .x{position:absolute;right:-18px;top:-18px;width:26px;height:26px;border:0;background:url(assets/ui/battle-controls-v34.webp) no-repeat;background-size:400% 200%;background-position:66.666% 0;transform:rotate(45deg) scale(.9);cursor:pointer}
  #fbInspect .top{display:flex;gap:10px;align-items:center}#fbInspect .fc{flex:none;width:58px;height:58px;border-radius:9px;background-repeat:no-repeat;background-color:#1a2b26;border:2px solid #d8b46a}#fbInspect.foe .fc{border-color:#cfd8e6}
  #fbInspect .top>div{flex:1;min-width:0}#fbInspect b{display:block}#fbInspect small{color:#cdbf98;font-size:11px}
  #fbInspect .bar{height:12px;box-sizing:border-box;border:4px solid transparent;border-image:url(assets/ui/battle-bar.webp) 8 fill/4px stretch;margin:3px 0}#fbInspect .bar i{display:block;height:100%;background:url(assets/ui/bar-green.webp) !important;background-size:auto 100%!important;border-radius:3px}#fbInspect.foe .bar i{background:url(assets/ui/bar-red.webp) !important}
  #fbInspect .st{display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;margin-top:6px;font-size:12px}#fbInspect .st b{display:inline;color:#ffe2a8}#fbInspect .iq{display:block;margin-top:4px}#fbInspect .nx{display:block;margin-top:4px;color:#9fb0a0}
  #fbDuel{position:fixed;right:14px;top:292px;z-index:40;display:flex;flex-direction:column;align-items:flex-end;gap:4px;pointer-events:none;font-family:AgThai,system-ui,sans-serif;color:#f3e9c9}
  #fbDuel .dc{position:relative;display:flex;align-items:center;gap:9px;min-width:200px;max-width:240px;padding:6px 10px 6px 6px;border-radius:12px;background:linear-gradient(90deg,#14110fe6,#14110fb0);border:1px solid #fff2;box-shadow:0 4px 14px #0009;transition:opacity .25s}
  #fbDuel .dc.t{margin-right:18px;opacity:.96}#fbDuel .dc.foe{border-color:#c4563f88}
  #fbDuel .pf{position:relative;flex:none;width:108px;height:108px;border-radius:12px;overflow:hidden;border:3px solid var(--jc,#8a9a6a);background:#16130f center/cover no-repeat;box-shadow:0 0 0 1px #000a,0 0 12px var(--jc,#8a9a6a)66}
  #fbDuel .dc.t .pf{width:108px;height:108px}
  #fbDuel .pf::after{content:'';position:absolute;inset:0;pointer-events:none;border-radius:8px;transition:box-shadow .2s}
  #fbDuel .jb{position:absolute;left:-7px;top:-7px;z-index:2;width:22px;height:22px;border-radius:50%;background:var(--jc,#888);border:2px solid #1a140c;display:grid;place-items:center;font:700 12px AgThai,system-ui,"Segoe UI Symbol",sans-serif;font-style:normal;color:#fff8e8}
  #fbDuel .nm{flex:1;min-width:0}#fbDuel .nm b{display:block;font-size:14px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#fbDuel .nm small{display:block;font-size:11px;color:#cdbf98}
  #fbDuel .jms{position:absolute;left:0;right:0;bottom:-7px;display:flex;justify-content:center;gap:1px;z-index:2}#fbDuel .job-md{--m:40px}#fbDuel.min .job-md{--m:30px}
  .job-md{position:relative;display:block;flex:none;width:var(--m);height:var(--m)}.job-md img{display:block;width:100%;height:100%;filter:drop-shadow(0 1px 2px #000a)}.job-md b{position:absolute;right:-6%;bottom:5%;box-sizing:border-box;min-width:calc(var(--m)*.36);height:calc(var(--m)*.36);padding:0 2px;border-radius:99px;background:radial-gradient(circle at 40% 30%,#5b3a20,#26150a);box-shadow:0 0 0 1.5px #e8c574,0 1px 3px #000a;color:#fff3d0;font-weight:700;font-size:calc(var(--m)*.27);line-height:calc(var(--m)*.36);text-align:center;font-variant-numeric:tabular-nums}
  #fbDuel .nm{text-align:center}#fbDuel .dc{justify-content:center}   /* v98.1238 · the name under the portrait is centred */
  #fbDuel .hp{height:6px;margin:4px 0 2px;border-radius:4px;background:#0009;overflow:hidden}#fbDuel .hp i{display:block;height:100%;border-radius:4px;transition:width .3s}
  #fbDuel .mo{display:block;min-height:15px;font-style:normal;font-weight:700;font-size:12px;letter-spacing:.3px}
  #fbDuel .dc.m-attack .pf{animation:fbDuelPush .5s ease-out}#fbDuel .dc.m-attack .pf::before,#fbDuel .dc.m-hurt .pf::before,#fbDuel .dc.m-heal .pf::before,#fbDuel .dc.m-guard .pf::before{content:'';position:absolute;inset:-30%;z-index:3;pointer-events:none;border-radius:50%;opacity:0}#fbDuel .dc.m-attack .pf::before{background:radial-gradient(circle,#fff6c8 0,#ffb34799 35%,#0000 70%);animation:fbDuelFlash .45s ease-out}#fbDuel .dc.m-hurt .pf::before{background:radial-gradient(circle,#ffd0c8 0,#ff2a1aaa 40%,#0000 72%);animation:fbDuelFlash .4s ease-out}#fbDuel .dc.m-heal .pf::before{background:radial-gradient(circle,#e8ffe8 0,#6fe08a88 40%,#0000 72%);animation:fbDuelFlash .8s ease-out}#fbDuel .dc.m-guard .pf::before{background:radial-gradient(circle,#0000 40%,#9fd4ffcc 62%,#0000 78%);animation:fbDuelFlash .6s ease-out}#fbDuel .dc.m-hurt{animation:fbDuelShake .42s}#fbDuel .dc.m-attack .pf::after{box-shadow:inset 0 0 18px #ffb347dd}#fbDuel .dc.m-attack .mo{color:#ffcf7a}
  #fbDuel .dc.m-hurt .pf{animation:fbDuelShake .36s .04s}#fbDuel .dc.m-hurt .pf::after{box-shadow:inset 0 0 26px #ff2a1acc}#fbDuel .dc.m-hurt .mo{color:#ff9a8a}
  #fbDuel .dc.m-guard .pf::after{box-shadow:inset 0 0 22px #7fc4ffcc}#fbDuel .dc.m-guard .mo{color:#9fd4ff}
  #fbDuel .dc.m-heal .pf::after,#fbDuel .dc.m-win .pf::after{box-shadow:inset 0 0 22px #7fe08acc}#fbDuel .dc.m-heal .mo,#fbDuel .dc.m-win .mo{color:#9fefaa}
  #fbDuel .dc.m-down .pf{filter:grayscale(1) brightness(.6)}#fbDuel .dc.m-down .mo{color:#aaa}
  #fbDuel .vs{margin:-2px 36px -2px 0;font-size:15px;color:#e8c46a;text-shadow:0 1px 3px #000}
  #fbDuel .tools{pointer-events:auto;display:flex;gap:4px}#fbDuel .tools button{width:26px;height:22px;border-radius:7px;border:1px solid #fff3;background:#14110fcc;color:#e8d9aa;font-size:12px;cursor:pointer;padding:0}
  #fbDuel.min .dc{min-width:0;padding:4px}#fbDuel.min .nm{display:none}#fbDuel.min .pf,#fbDuel.min .dc.t .pf{width:60px;height:60px}#fbDuel.min .dc.t{margin-right:8px}#fbDuel.min .vs{margin-right:20px}
  @keyframes fbDuelFlash{0%{opacity:0;transform:scale(.5)}25%{opacity:1}100%{opacity:0;transform:scale(1.15)}}@keyframes fbDuelPush{0%{transform:scale(1)}35%{transform:scale(1.1)}100%{transform:scale(1)}}@keyframes fbDuelShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-6px) rotate(-2deg)}45%{transform:translateX(5px) rotate(2deg)}70%{transform:translateX(-3px)}}
  @media (max-width:860px),(max-height:560px){#fbDuel{top:auto;bottom:226px;right:6px}#fbDuel .dc{min-width:0}#fbDuel .nm{display:none}#fbDuel .pf{width:64px;height:64px}#fbDuel .dc.t .pf{width:64px;height:64px}#fbDuel .dc.t{margin-right:8px}}
  /* Compact duel portraits: actor and target share one responsive size and baseline.
     Hit flashes remain; the fold button switches both to equal small portraits. */
  #fbDuel:not(.min){--pw:clamp(72px,min(12vw,20vh),132px);top:84px;right:12px;flex-direction:row;align-items:flex-start;gap:0}
  #fbDuel:not(.min) .dc{flex-direction:column;align-items:stretch;gap:6px;min-width:0;max-width:none;padding:8px 10px 10px;width:calc(var(--pw) + 22px)}
  #fbDuel:not(.min) .dc.t{margin-right:0;width:calc(var(--pw) + 22px);margin-top:0}
  #fbDuel:not(.min) .pf{width:var(--pw);height:var(--pw);border-radius:16px}#fbDuel:not(.min) .dc.t .pf{width:var(--pw);height:var(--pw)}
  #fbDuel:not(.min) .nm b{font-size:18px}#fbDuel:not(.min) .nm small{font-size:12px}#fbDuel:not(.min) .hp{height:9px}#fbDuel:not(.min) .mo{font-size:15px;min-height:19px}
  #fbDuel:not(.min) .tools{position:absolute;right:0;bottom:-28px}
  /* v98.1077 · the two portrait cards (you vs the foe) sit ABOVE the camera compass (bottom right) at 70 % size (was top right, full size) */
  @media (min-width:861px) and (min-height:561px){#fbDuel:not(.min){top:auto;bottom:128px;right:14px;transform:scale(.7);transform-origin:100% 100%}}
  #fbDuel .cl{align-self:center;position:relative;width:70px;height:70px;margin:0 -14px;z-index:5;pointer-events:none;display:grid;place-items:center;font-size:30px;filter:drop-shadow(0 2px 4px #000)}
  #fbDuel .cl i{font-style:normal;opacity:.55}
  #fbDuel .cl.on i{opacity:1;animation:fbClash .55s ease-out}
  #fbDuel .cl.on::before,#fbDuel .cl.on::after{content:'';position:absolute;left:50%;top:50%;width:92px;height:5px;margin:-2px 0 0 -46px;border-radius:3px;background:linear-gradient(90deg,#0000,#fff8d8,#0000);animation:fbSlash .5s ease-out}
  #fbDuel .cl.on::after{transform:rotate(-52deg);animation-delay:.07s}#fbDuel .cl.on::before{transform:rotate(38deg)}
  #fbDuel .cl.k-guard i{color:#9fd4ff}#fbDuel .cl.k-heal i{color:#9fefaa}
  #fbDuel .dc.m-hurt .pf .rd,#fbDuel .dc.low .pf .rd{position:absolute;inset:0;z-index:4;pointer-events:none;border-radius:inherit;background:radial-gradient(circle,#ff3a2a00 30%,#ff2a1ab0 100%)}
  #fbDuel .dc.m-hurt .pf .rd{animation:fbRed .6s ease-in-out 1}
  #fbDuel .dc.low:not(.m-down) .pf .rd{animation:fbThrob 1.1s ease-in-out infinite}
  @keyframes fbRed{0%,100%{opacity:0}16%,50%,84%{opacity:1}33%,67%{opacity:.15}}
  @keyframes fbThrob{0%,100%{opacity:.1}50%{opacity:.75}}
  @keyframes fbClash{0%{transform:scale(.3) rotate(-30deg)}40%{transform:scale(1.5) rotate(8deg)}100%{transform:scale(1) rotate(0)}}
  @keyframes fbSlash{0%{opacity:0;width:20px}30%{opacity:1}100%{opacity:0;width:130px}}
  #fbDuel:not(.min) .dc.m-attack .pf{animation:fbDuelLunge .5s ease-out}#fbDuel:not(.min) .dc.t.m-attack .pf{animation:fbDuelLungeL .5s ease-out}
  @keyframes fbDuelLunge{0%{transform:translateX(0)}35%{transform:translateX(26px) scale(1.04)}100%{transform:translateX(0)}}@keyframes fbDuelLungeL{0%{transform:translateX(0)}35%{transform:translateX(-26px) scale(1.04)}100%{transform:translateX(0)}}
  @media (max-width:860px),(max-height:560px){#fbDuel:not(.min){--pw:clamp(64px,16vh,96px);top:auto;bottom:226px;right:6px}}
  @media (prefers-reduced-motion:reduce){#fbDuel .pf{animation:none!important}#fbDuel .rd,#fbDuel .cl i,#fbDuel .cl::before,#fbDuel .cl::after{animation:none!important}}
  @media (prefers-reduced-motion:reduce){#fbDuel .pf{animation:none!important}}
  #fbItems{position:fixed;left:50%;bottom:208px;transform:translateX(-50%);z-index:42;display:flex;gap:10px;align-items:flex-end;padding:10px 14px 8px;border-radius:14px;background:#14110fe8;border:1px solid #fff3;box-shadow:0 8px 24px #000a}#fbItems[hidden]{display:none}
  #fbItems .lbl{position:absolute;left:14px;top:-10px;font:700 11px AgThai,system-ui,sans-serif;background:#2a2118;color:#f6d79b;padding:1px 9px;border-radius:8px;border:1px solid #fff3}
  #fbItems .fb-card{width:96px}#fbActions #fbItemBtn{position:relative}#fbActions #fbItemBtn .n{margin-left:2px;min-width:18px;height:18px;border-radius:9px;background:#ffb347;color:#15131c;font-size:11px;display:grid;place-items:center}
  #fbActions{position:fixed;left:50%;bottom:148px;transform:translateX(-50%);z-index:41;display:flex;gap:4px;align-items:center;font:700 14px AgThai,system-ui,"Noto Sans Thai",sans-serif}
  #fbActions button{display:flex;align-items:center;gap:6px;min-height:44px;box-sizing:border-box;padding:0;border:12px solid transparent;border-width:11px 16px;border-image:url(assets/ui/battle-btn.webp) 14 fill/11px 16px stretch;background:none;border-radius:0;color:#fff3d2;font:inherit;text-shadow:0 1px 2px #000;cursor:pointer;filter:drop-shadow(0 3px 4px #000a);white-space:nowrap}
  #fbActions button:hover:not(:disabled),#fbActions #fbAuto.on{border-image-source:url(assets/ui/battle-btn-hot.webp);color:#2a1a05;text-shadow:none}#fbActions button:disabled{opacity:.45;cursor:default;filter:grayscale(.7) drop-shadow(0 3px 4px #000a)}
  #fbActions #fbBack[hidden]{display:none!important}#fbActions #fbBack{border-image-source:url(assets/ui/battle-btn-warn.webp)}#fbActions .bi{width:22px;height:22px}
  #fbActions #fbMenu.ico{width:48px;min-width:48px;height:48px;border:0;border-image:none;background:url(assets/ui/battle-controls-v34.webp) no-repeat;background-size:400% 200%;background-position:100% 0}
  body.fb-cine #fbActions{opacity:.35}body.fb-ally #fbActions{opacity:.25;pointer-events:none}
  @media (max-width:760px){#fbActions{bottom:118px;flex-wrap:wrap;justify-content:center;max-width:94vw}#fbHud{width:250px}}
  #fbHud .mini{position:relative;display:flex;justify-content:space-between;font-size:11.5px;padding:2px 5px 4px;margin:2px 0;border-radius:6px;background:#0003;cursor:default;overflow:hidden}#fbHud .mini i{position:absolute;left:0;bottom:0;height:3px}#fbHud .mini.down{opacity:.4}#fbHud .mini.tgt{outline:2px solid #ffd25a}#fbHud .mini[data-id^=monster]{cursor:pointer}
  #fbHud{max-height:calc(100vh - 210px);overflow:auto}
  /* v98.1079 · COMPACT HUD: a narrow summary (turn · goal · crystals · the unit under the pointer · HP/stamina) + chips; each section opens as its own modal */
  #fbHud{width:236px;padding:7px 9px;font-size:12px;max-height:none;overflow:visible;filter:none!important;box-shadow:0 6px 16px #000a}
  #fbHud .hd{gap:4px}#fbHud .hd b{font-size:13px}#fbHud .bi{width:16px;height:16px;vertical-align:-3px;margin-right:3px}
  #fbHud #fbGoal{font-size:11px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:2px 0 0!important}#fbHud #fbTurn{font-size:11.5px;margin:1px 0 4px!important}
  #fbHud .gemi{width:18px;height:18px;vertical-align:-5px}
  #fbHud .bar{height:10px;border-width:3px;border-image-width:3px;margin:2px 0 4px}
  #fbHud .chips{display:flex;gap:4px;margin:6px 0 2px}#fbHud .chips button{flex:1;padding:4px 4px;font-size:11.5px;border-radius:7px;background:#33463e;border:1px solid #b9c48a44;color:#f3e9c9;white-space:nowrap}#fbHud .chips button:hover{background:#41584d}
  #fbHud .fb-sec{display:none}
  #fbHud[data-open]::before{content:'';position:fixed;inset:0;background:#000a;z-index:59}
  #fbHud[data-open=team] .fb-sec[data-sec=team],#fbHud[data-open=foes] .fb-sec[data-sec=foes],#fbHud[data-open=log] .fb-sec[data-sec=log],#fbHud[data-open=help] .fb-sec[data-sec=help]{display:block;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;width:min(460px,92vw);max-height:78vh;overflow:auto;box-sizing:border-box;padding:12px 16px 14px;border-radius:14px;background:#1b302af8;border:1px solid #b9c48a99;box-shadow:0 18px 50px #000c;font-size:14px}
  #fbHud .sec-h{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding-bottom:6px;border-bottom:1px solid #ffffff22}#fbHud .sec-h b{flex:1;font-size:16px;color:#f6d79b}#fbHud .sec-h small{color:#bba57f;font-size:11.5px}
  #fbHud .sec-x{width:28px;height:28px;padding:0!important;border-radius:50%!important;background:#33463e!important;border:1px solid #b9c48a66!important;color:#f3e9c9!important}
  #fbHud .fb-sec .mini{font-size:13.5px;padding:5px 8px 7px;margin:4px 0}#fbHud .fb-sec .ord button{font-size:12.5px;padding:3px 8px}
  /* the unit panel of the field (live portrait · name · HP · stats) now lives inside the HUD, compact */
  #fbHud .unit{display:none;gap:8px;align-items:center;margin:4px 0 5px;padding:5px 7px;border-radius:9px;background:#0004;border:1px solid #b9c48a33}
  #fbHud .unit canvas{flex:none;width:48px;height:48px;border-radius:8px;border:2px solid #d8c890;background:#0b120f}#fbHud .unit.foe canvas{border-color:#e2705f}
  #fbHud .unit>div{flex:1;min-width:0}#fbHud .unit b{font-size:13px}#fbHud .unit .side{color:#cdd7bf;font-size:11px}
  #fbHud .unit .hp{height:6px;border-radius:4px;background:#0008;overflow:hidden;margin:3px 0 2px}#fbHud .unit .hp i{display:block;height:100%;background:#6fd18a}#fbHud .unit.foe .hp i{background:#e2705f}
  #fbHud .unit .stats{display:block;font-size:10.5px;line-height:1.25;color:#cdd7bf}
  #fbHud .gem{display:inline-block;width:14px;height:14px;margin-right:3px;transform:rotate(45deg) scale(.8);border-radius:3px;background:#3b4c55;border:1px solid #8fb7c9}
  #fbHud .gem.on{background:radial-gradient(circle at 35% 35%,#e6fbff,#56c8f5 55%,#1b6b99);box-shadow:0 0 8px #6fd6ff}
  #fbHand{position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:41;display:flex;align-items:flex-end;gap:10px;padding:8px 12px 6px;border-radius:16px;background:linear-gradient(#0000,#0b1512cc 35%);max-width:calc(100vw - 16px);font:12px AgThai,system-ui,"Noto Sans Thai",sans-serif;color:#f3e9c9}
  #fbHand .row{display:flex;gap:6px;align-items:flex-end}#fbHand .sep{width:1px;align-self:stretch;background:#ffffff33;margin:0 2px}
  #fbHand .lbl{position:absolute;left:0;right:0;top:-17px;text-align:center;font-size:11px;color:#cdbb8f;white-space:nowrap}
  .fb-el{position:absolute;z-index:3;top:-8px;right:-6px;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 13px AgThai,system-ui;box-shadow:0 2px 6px #000a}.fb-el.adv{background:#3fbf6a;color:#fff}.fb-el.dis{background:#c9503f;color:#fff}
  .fb-card{position:relative;width:84px;padding:0;border:0;background:none;cursor:pointer;transition:transform .16s,filter .16s;border-radius:9px}
  .fb-card .face{width:84px;aspect-ratio:750/1101;border-radius:8px;overflow:hidden;box-shadow:0 4px 10px #0008;background:#2a2a2a}
  .fb-card .face .gcard{width:100%}.fb-card .face>.fb-fallback{display:flex;flex-direction:column;height:100%;align-items:center;justify-content:center;color:#fff;font-size:11px}
  .fb-card .fb-tag{position:absolute;z-index:3;left:3px;right:3px;bottom:3px;padding:2px 3px;border-radius:5px;background:#101a17e6;color:#f6e7c1;font-size:10.5px;line-height:1.25;text-align:center}
  .fb-card .fb-tag b{display:block;font-size:11px;color:#fff}
  .fb-card:hover{transform:translateY(-10px)}
  .fb-card.off{filter:grayscale(.75) brightness(.7)}.fb-card.off:hover{transform:translateY(-4px)}
  .fb-card.new .face{box-shadow:0 0 0 2px #ffe08a,0 0 16px 4px #ffd25a}
  .fb-card.new::after{content:'ใหม่';position:absolute;top:-8px;right:-6px;background:#ffd25a;color:#2a1c00;font:700 10px AgThai,system-ui;padding:1px 6px;border-radius:999px;box-shadow:0 2px 6px #0007}
  .fb-card.picked{transform:translateY(-14px)}.fb-card.picked .face{box-shadow:0 0 0 3px #ff6a55,0 0 14px #ff6a55}
  .fb-card.picked::before{content:'✕';position:absolute;z-index:2;top:30%;left:50%;transform:translateX(-50%);font:700 30px AgThai,system-ui;color:#ff6a55;text-shadow:0 2px 6px #000}
  #fbHand.discarding .fb-card:not(.picked){filter:none}
  .fb-pile{position:relative;width:56px;height:82px;border-radius:8px;background:repeating-linear-gradient(45deg,#3c2b4a,#3c2b4a 6px,#46335a 6px,#46335a 12px);border:2px solid #c7a96a;box-shadow:3px 3px 0 #2a2131,6px 6px 0 #1e1824;display:flex;align-items:center;justify-content:center;flex-direction:column;font-weight:700;color:#f6e7c1;text-shadow:0 1px 2px #000}
  .fb-pile.discard{background:#2a2622;border-style:dashed;box-shadow:none}.fb-pile small{font-weight:400;font-size:12px;opacity:.85}   /* v98.1392 · §33 min 12px */
  .sti{width:16px;height:16px;vertical-align:-3px;display:inline-block}
  #fbBar{position:fixed;left:50%;bottom:190px;transform:translateX(-50%);z-index:42;background:#2b1712f2;border:1px solid #ff8a6a88;border-radius:10px;padding:8px 12px;color:#ffe9dc;font:13px AgThai,system-ui,"Noto Sans Thai",sans-serif;display:flex;gap:8px;align-items:center;box-shadow:0 6px 20px #0008}
  #fbBar button{font:inherit;border:0;border-radius:7px;padding:6px 10px;cursor:pointer;background:#d25a3c;color:#fff}#fbBar button.ghost{background:#5a4a44}#fbBar button:disabled{opacity:.45}
  .fb-show{position:fixed;z-index:43;width:210px;pointer-events:none;filter:drop-shadow(0 16px 26px rgba(0,0,0,.6));transition:opacity .2s}
  .fb-show .fb-tag{display:inline-block;margin:0 0 0 4px;padding:0 6px;border-radius:8px;background:rgba(255,215,130,.18);border:1px solid rgba(255,215,130,.45);color:#ffe3a6;font-size:11px;line-height:16px;vertical-align:1px}
  .fb-show .face{position:relative;border-radius:14px;overflow:hidden}.fb-show .face .gcard{width:100%}
  .fb-show.play{animation:fbIn .42s cubic-bezier(.2,1.5,.4,1) both}.fb-show.play .face{box-shadow:0 0 0 3px var(--tone),0 0 30px 6px var(--tone)}
  .fb-show.play .face::after{content:'';position:absolute;inset:-40%;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.55) 50%,transparent 60%);transform:translateX(-70%);animation:fbSweep .7s ease-out .12s both}
  .fb-show .say{margin-top:4px;padding:15px 30px;border-radius:0;background:url(assets/ui/frames/plate-gold.webp) center/100% 100% no-repeat;color:#f6e7c1;font:12px AgThai,system-ui,"Noto Sans Thai",sans-serif;text-align:center}
  .fb-show .say b{color:#ffd25a}
  .fb-show.out{animation:fbOut .45s cubic-bezier(.5,0,.75,0) forwards}
  @keyframes fbIn{0%{opacity:0;transform:translateY(30px) scale(.45) rotateY(80deg)}60%{opacity:1}100%{opacity:1;transform:none}}
  @keyframes fbOut{to{opacity:0;transform:translate(var(--tx),var(--ty)) scale(.25) rotate(var(--rot))}}
  @keyframes fbSweep{to{transform:translateX(70%)}}
  .fb-fly{position:fixed;z-index:44;pointer-events:none;width:84px;transition:transform .45s cubic-bezier(.3,.8,.3,1),opacity .45s}
  .fb-fly .face{width:84px;aspect-ratio:750/1101;border-radius:8px;overflow:hidden}.fb-fly .face .gcard{width:100%}
  .fb-toast{position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:45;padding:8px 18px;border-radius:999px;background:#101a17ee;color:#ffe9a8;font:700 16px AgThai,system-ui,"Noto Sans Thai",sans-serif;box-shadow:0 6px 20px #0008;animation:fbToast 1.6s ease forwards;pointer-events:none}
  @keyframes fbToast{0%{opacity:0;transform:translate(-50%,10px)}15%{opacity:1;transform:translate(-50%,0)}80%{opacity:1}100%{opacity:0}}
  .fb-lb{position:fixed;left:0;right:0;height:0;background:#000;z-index:39;transition:height .32s cubic-bezier(.3,.8,.3,1);pointer-events:none}
  #fbLbTop{top:0}#fbLbBot{bottom:0}.fb-lb.on{height:9vh}
  body.fb-cine #fbHand{transform:translate(-50%,40px);opacity:.35}body.fb-cine #fbHud{opacity:.35}
  #fbHand,#fbHud{transition:transform .3s,opacity .3s}
  #world{transform-origin:50% 50%;transition:none}
  .fb-banner{position:fixed;left:50%;top:30%;z-index:46;pointer-events:none;transform:translate(-50%,-50%)}
  .fb-banner span{display:block;font:italic 900 64px/1 AgThai,system-ui,"Noto Sans Thai",sans-serif;letter-spacing:2px;color:#fff3b0;-webkit-text-stroke:3px #5a1a00;text-shadow:0 0 18px #ff9a2a,0 6px 0 #7a2400,0 10px 24px #000a;animation:fbBan 1.1s cubic-bezier(.2,1.4,.4,1) forwards}
  .fb-banner.crit span{color:#ffe14d;transform:skewX(-12deg)}
  .fb-banner.win span{font:italic 900 76px/1.1 AgThai,system-ui,"Noto Sans Thai",sans-serif;letter-spacing:0;-webkit-text-stroke:0;color:#ffe9a8;text-shadow:0 0 22px #ff9a2a,0 4px 0 #7a2400,0 0 3px #5a1a00,0 10px 26px #000c;animation:fbBanWin 2.6s ease forwards}
  @keyframes fbBan{0%{opacity:0;transform:translateX(-120px) skewX(-18deg) scale(1.6)}18%{opacity:1;transform:translateX(0) skewX(-12deg) scale(1)}75%{opacity:1;transform:translateX(12px) skewX(-12deg)}100%{opacity:0;transform:translateX(160px) skewX(-18deg) scale(.9)}}
  @keyframes fbBanWin{0%{opacity:0;transform:scale(2.4)}12%{opacity:1;transform:scale(1);filter:none}85%{opacity:1}100%{opacity:0;transform:scale(1.05)}}
  @media (max-width:820px){.fb-banner span{font-size:40px}.fb-banner.win span{font-size:48px}}
  .fb-card.auto{transform:translateY(-12px)}.fb-card.auto .face{box-shadow:0 0 0 3px #ffd25a,0 0 18px 4px #ffd25a}
  #fbIntro{position:fixed;left:50%;top:38%;transform:translate(-50%,-50%);z-index:48;display:flex;flex-direction:column;align-items:center;gap:6px;padding:16px 34px;pointer-events:none;color:#f6ecd6;text-align:center;font-family:VillageThai,"Noto Sans Thai",system-ui,sans-serif;animation:fbIntroIn .5s cubic-bezier(.2,1.3,.4,1) both;background:linear-gradient(90deg,transparent,#0b1410e0 18%,#0b1410e0 82%,transparent);min-width:min(620px,92vw)}
  #fbIntro small{letter-spacing:.3em;color:#cdbb92;font-size:12px}#fbIntro b{font:900 34px/1.15 AgThai,Georgia,"Noto Sans Thai",serif;color:#ffe2a8;text-shadow:0 2px 0 #000,0 0 22px #ffb34a88}#fbIntro span{font-size:14px;color:#e9dcbc}
  #fbIntro.out{animation:fbIntroOut .5s ease both}@keyframes fbIntroIn{from{opacity:0;transform:translate(-50%,-50%) scale(1.3)}}@keyframes fbIntroOut{to{opacity:0;transform:translate(-50%,-60%)}}
  #fbAlly{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:45;display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:94vw;padding:10px 14px;border-radius:14px;background:#14231ff2;border:1px solid #ffd25a88;color:#f3e9c9;font:13px AgThai,system-ui,"Noto Sans Thai",sans-serif;box-shadow:0 10px 26px #000a}
  #fbAlly b{font-size:16px;color:#ffe2a8}#fbAlly small{color:#cdbb92}#fbAlly button{padding:8px 12px;border-radius:10px;border:1px solid #b9c48a66;background:#1b302a;color:#f3e9c9;font:600 13px inherit;font-family:inherit;cursor:pointer}#fbAlly button:disabled{opacity:.45;cursor:default}#fbAlly button.ok{background:#c9893a;border-color:#ffe2a8}
  body.fb-ally #fbHand{opacity:.25;pointer-events:none;transform:translate(-50%,60px)}
  /* v98.1411 · the lesson card in the VA style (creator 4 Dec: not a long bar): paper panel in the stitched-leather frame (assets/ui/va-frame.webp 9-slice) · narrow · text cut at 4 lines · VA button (battle-btn-hot.webp slice 14 / 8px) */
  #fbCoach{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:46;display:flex;flex-direction:column;align-items:stretch;gap:6px;width:min(500px,92vw);box-sizing:border-box;padding:4px 8px 2px;border:34px solid transparent;border-image:url(assets/ui/va-frame.webp) 128 fill/34px stretch;border-radius:0;background:none;box-shadow:none;filter:drop-shadow(0 12px 22px #000b);color:#4a2e12;font:clamp(16px,1.45vw,22px) AgThai,system-ui,"Noto Sans Thai",sans-serif}
  #fbCoach.on{animation:fbCoachIn .35s ease both}@keyframes fbCoachIn{from{opacity:0;transform:translate(-50%,-46%)}}#fbCoach small{white-space:nowrap;color:#8a5a14;font-weight:800;font-size:.8em;letter-spacing:.03em}#fbCoach span{min-width:0;line-height:1.5;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}
  #fbCoach button{align-self:flex-end;min-height:40px;padding:0 22px;border:8px solid transparent;border-image:url(assets/ui/battle-btn-hot.webp) 14 fill/8px stretch;border-radius:0;background:none;color:#2a1a05;font:800 .85em AgThai,system-ui,sans-serif;text-shadow:none;cursor:pointer;white-space:nowrap;filter:drop-shadow(0 3px 4px #0006)}#fbCoach button:hover{filter:brightness(1.07) drop-shadow(0 3px 4px #0006)}#fbCoach button.x{background:none;border:none;padding:4px 6px;color:#8a6a3a}
  #fbHint{position:fixed;left:50%;top:64px;transform:translate(-50%,-8px);z-index:46;padding:7px 14px;border-radius:999px;background:#14231ff2;border:1px solid #ffd25a88;color:#ffe9b0;font:600 13px AgThai,system-ui,"Noto Sans Thai",sans-serif;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis}#fbHint.on{opacity:1;transform:translate(-50%,0)}
  #fbFace{position:fixed;inset:0;z-index:47;pointer-events:none}#fbFace .tip{position:fixed;left:50%;top:64px;transform:translateX(-50%);padding:7px 16px;border-radius:999px;background:#14231ff2;border:1px solid #b9c48a88;color:#f3e9c9;font:600 14px AgThai,system-ui,"Noto Sans Thai",sans-serif}#fbFace .tip small{color:#cdbb92;font-weight:400;margin-left:6px}
  #fbFace [data-f]{position:fixed;width:var(--s,52px);height:var(--s,52px);margin:calc(var(--s,52px)/-2) 0 0 calc(var(--s,52px)/-2);padding:0;border:0;background:none;color:#f3e9c9;font:22px AgThai,system-ui;cursor:pointer;pointer-events:auto;display:grid;place-items:center;box-shadow:none;outline:none;transition:transform .12s,background .12s}#fbFace [data-f]:focus-visible{outline:2px solid #ffd978;outline-offset:2px;border-radius:50%}
  #fbFace [data-f] svg{display:block;overflow:visible;filter:drop-shadow(0 3px 5px #000a) brightness(.9);transition:filter .12s}#fbFace [data-f].on svg{filter:drop-shadow(0 0 9px #ffb080) brightness(1.2)}#fbFace [data-f] span{display:inline-block}#fbFace [data-f] img{width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 3px 6px #000a) brightness(.86) saturate(.85);transition:filter .12s}#fbFace [data-f].on img{filter:drop-shadow(0 0 10px #ffd978) brightness(1.12)}#fbFace [data-f].on{transform:scale(1.15)}#fbFace [data-f]:hover{transform:scale(1.2)}
  #fbFace .nj{display:block;width:100%;height:100%;animation:fbNudge 1.1s ease-in-out infinite alternate}@keyframes fbNudge{from{transform:translate(calc(var(--dx)*-.5),calc(var(--dy)*-.5))}to{transform:translate(calc(var(--dx)*.5),calc(var(--dy)*.5))}}@media (prefers-reduced-motion:reduce){#fbFace .nj{animation:none}}   /* v98.279 · the facing arrows slide in and out along their own axis (centre → tip, away from / towards the fighter) by 20 % of their length (58 px → 11.6 px) */
 #fbFace [data-f] .nj{position:relative}#fbFace [data-f] img.fi{position:absolute;width:auto;height:auto;max-width:none;object-fit:fill;pointer-events:none;filter:drop-shadow(0 3px 4px #000a);transition:none}#fbFace [data-f] img.s{display:none}#fbFace [data-f].on img.n{display:none}#fbFace [data-f].on img.s{display:block;filter:drop-shadow(0 0 4px #fff3b0) drop-shadow(0 0 12px #ffc83a) brightness(1.12)}#fbFace [data-f].on,#fbFace [data-f]:hover{transform:none}#fbFace [data-f].bk .nj{visibility:hidden}#fbFace canvas.fi{position:absolute;pointer-events:none}#fbFace canvas.s,#fbFace .on canvas.n{display:none}#fbFace .on canvas.s{display:block}
  #fbFace .aura{position:absolute;left:50%;top:50%;border-radius:50%;transform:translate(-50%,-50%);background:radial-gradient(closest-side,#fff0a8cc 0,#ffcf4fb0 38%,#ffb02e55 68%,#ffb02e00 100%);opacity:0;pointer-events:none;transition:opacity .12s;mix-blend-mode:screen}#fbFace [data-f].on .aura{opacity:1;animation:fbAura 1s ease-in-out infinite alternate}@keyframes fbAura{from{filter:brightness(.85) blur(1px)}to{filter:brightness(1.25) blur(3px)}}@media (prefers-reduced-motion:reduce){#fbFace .aura{animation:none!important}}   /* v98.632 · gold aura on the block being pointed at */
  #fbFace .bar{position:fixed;left:24px;top:446px;display:flex;gap:8px;pointer-events:auto}   /* v98.629 · off to the left so it never covers the facing wedges around the fighter */#fbFace .bar .hb{display:flex;flex-direction:column;align-items:center;gap:3px}#fbFace .bar .hudb{--s:58px}#fbFace .bar .hb span{color:#f3e9c9;font:600 12px AgThai,system-ui,"Noto Sans Thai",sans-serif;text-shadow:0 1px 3px #000}#fbFace .bar small{opacity:.7;font-weight:400}
  #fbPause{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#05080dcc;backdrop-filter:blur(3px)}#fbPause .box{display:flex;flex-direction:column;gap:8px;min-width:280px;max-width:92vw;padding:18px;border-radius:14px;background:#14231ff7;border:1px solid #b9c48a77;color:#f3e9c9;font:14px AgThai,system-ui,"Noto Sans Thai",sans-serif;box-shadow:0 16px 40px #000a}
  #fbPause b{font-size:18px}#fbPause small{color:#cdbb92}#fbPause button{padding:9px 14px;border-radius:10px;border:1px solid #b9c48a66;background:#1b302a;color:#f3e9c9;font:inherit;text-align:left;cursor:pointer}#fbPause button:hover:not(:disabled){background:#2d4a40}#fbPause button.warn{border-color:#e2705f88;color:#ffc2b4}#fbPause button:disabled{opacity:.45}#fbPause .keys{font-size:12.5px;line-height:1.7;color:#d8caa0;padding:6px 4px}#fbPause .opt{display:flex;flex-direction:column;gap:6px;font-size:13px;color:#d8caa0;padding:4px}#fbPause .opt[hidden]{display:none}#fbPause .opt label{display:flex;align-items:center;justify-content:space-between;gap:10px}#fbPause .opt label:has(input[type=checkbox]){justify-content:flex-start}
  @media (max-width:820px){#fbHud{width:200px;padding:7px 9px;font-size:12px}#fbHud .help{display:none}#fbHand{overflow-x:auto;justify-content:flex-start}.fb-card,.fb-card .face,.fb-fly,.fb-fly .face{width:58px}.fb-pile{width:40px;height:58px}#fbHand{gap:5px;padding:6px}.fb-card .fb-tag{font-size:9px}#fbBar{bottom:130px}}`;
  document.head.append(css);

  /* ---------- card faces (old CardStudio design) ---------- */
  const cardKey = (group, id) => (group === 'movement' ? 'm-' : 'a-') + id;
  /* cards that have no picture yet borrow a close one */
  const ART_SUB = { jobWMO: 'mixWMS', jobMOW: 'mixMS', jobOWM: 'mixWS', jobGWG: 'mixWG', jobRGM: 'mixRMG', jobMGR: 'mixMG', jobCWW: 'mixWC', jobOCO: 'mixCS', jobROR: 'mixRS', jobGCC: 'mixCG', mixWR: 'dash', mixWM: 'crossSlash', mixWC: 'crossSlash', mixWS: 'crossSlash', mixWG: 'formation', mixRM: 'snipe', mixRC: 'thornBind', mixRS: 'hitRun', mixRG: 'warCry', mixMC: 'spell', mixMS: 'shadowDrain', mixMG: 'stonePillar', mixCS: 'mend', mixCG: 'shieldAura', mixSG: 'guard', mixWRM: 'spell', mixWRC: 'warCry', mixWRS: 'dash', mixWRG: 'warCry', mixWMC: 'crossSlash', mixWMS: 'hitRun', mixWMG: 'shieldAura', mixWCS: 'mend', mixWCG: 'formation', mixWSG: 'formation', mixRMC: 'arcShot', mixRMS: 'snipe', mixRMG: 'arcShot', mixRCS: 'shadowDrain', mixRCG: 'shieldAura', mixRSG: 'thornBind', mixMCS: 'shadowDrain', mixMCG: 'stonePillar', mixMSG: 'shieldAura', mixCSG: 'mend', riposteCut: 'formation', stormBlade: 'whirl', arrowRain: 'arcShot', sunfall: 'snipe', chainCast: 'spell', spellCollapse: 'staffNova', cleanseLight: 'mend', dawnWard: 'bless', shadowFlip: 'shadowStep', moonless: 'ghostStep', coverShield: 'shieldAura', standWatch: 'wall', callBram: 'shieldAura', callKier: 'dash', callSigrid: 'shieldAura', callRen: 'snipe', callBerg: 'thornBind', callLuna: 'spell', callNadia: 'shadowStep', callOlwen: 'flame', callOrla: 'mend', callMil: 'formation', lastRampart: 'wall', backstab: 'twin', dive: 'dash', tide: 'gust', formation: 'skill', counter: 'guard', evade: 'creep', firstAid: 'mend', ambush: 'creep', thunder: 'spell', chaosBolt: 'spell', chaosRend: 'quake', chaosWard: 'guard', cleave: 'quake', shieldBash: 'wall', volley: 'line', snipe: 'aimed', smite: 'spell', bless: 'mend', shadowStep: 'twin', ghostStep: 'twin', sweepFoot: 'push', windBlade: 'gust', lightLance: 'line', shadowDrain: 'spell', sleepMist: 'frost', lightningArc: 'thunder', knockback: 'push', wallSlam: 'push', bounceBall: 'push', vortex: 'gust', tideSurge: 'tide', slipCut: 'twin', hitRun: 'attack', rushLine: 'dash', vault: 'dash', hookSwap: 'pull', throwOver: 'push', teamStrike: 'formation', followUp: 'twin', markBrand: 'spell', markBurst: 'spell', toxicSpread: 'spell', thornBind: 'spell', wardVeil: 'guard', mirrorCoat: 'guard', calmMind: 'guard', passBaton: 'mend', emberTrail: 'flame', frostPath: 'frost', stonePillar: 'quake', whirlpool: 'tide', rootLine: 'quake', shadowPierce: 'spell', iceRam: 'push', boltRod: 'thunder', vineLash: 'pull', guardCut: 'formation', plateCrack: 'quake', quickSlit: 'twin', fencerTouch: 'backstab', logSplit: 'skill', spearLine: 'line', crossSlash: 'twin', vitalStab: 'backstab', spearReach: 'line', axeSweep: 'whirl', groundPound: 'quake', pinShot: 'snipe', staffSpin: 'push', runeBolt: 'spell', lunge: 'line', tumbleCut: 'evade', stoneSpike: 'rockfall', galeLance: 'gust', holyRay: 'smite', chillWave: 'frost', blinkBolt: 'spell', windStep: 'gust', emberDash: 'flame', pierceShot: 'snipe', arcShot: 'snipe', fireArrow: 'snipe', backShot: 'snipe', rapidShot: 'line', staffNova: 'spell', empowerAura: 'skill', shieldAura: 'wall', vigorAura: 'mend', staffCrack: 'push', weakCurse: 'spell', sealGlyph: 'spell', sunderRune: 'spell', inkPoison: 'spell', tomeSlam: 'push', emberBurst: 'flame', warCry: 'guard', sigLightM: 'dash', sigHeavyM: 'skill', sigLightF: 'spell', sigHeavyF: 'thunder' };
  function faceHTML(group, id, mini) {
    const html = window.CardStudio?.renderCard(cardKey(group, id), { mini, fallbackArt: 'assets/cards/tactic-' + (ART_SUB[id] || id) + '.webp' });
    if (html) return html;
    const name = group === 'movement' ? TD.MOVE[id]?.name : TD.COMBAT[id]?.name;
    return `<div class="fb-fallback"><img src="assets/cards/tactic-${ART_SUB[id] || id}.webp" alt="" style="width:100%;height:60%;object-fit:cover"><b>${esc(name || id)}</b></div>`;
  }
  function cardName(group, id) { return group === 'movement' ? TD.MOVE[id]?.name : TD.COMBAT[id]?.name }
  function cardLine(group, id) {
    if (group === 'movement') { const m = TD.MOVE[id]; return 'เดิน ' + m.move + (m.stamina ? ' · แรง ' + m.stamina : '') + (m.note ? ' · ' + m.note : '') }
    const hu = FB.hero(st), r = FB.ruleOf(hu, id); if (!r) return 'ยังไม่รองรับ';
    const stc = (r.st ? ' · แรง ' + r.st : '') + (hu.ult && r.once && FB.ultInfo(hu.ult)?.id === id ? ' · ' + FB.ultInfo(hu.ult).adds.filter(x => !x.startsWith('แรงขึ้น')).join(' · ') : '').replace(/ · $/, '');
    if (/^job[A-Z]{3}$/.test(id)) return TD.COMBAT[id].rule;
    if (r.self && r.brace) return 'ป้องกัน ' + r.guard + ' · ผลักไม่ขยับจนถึงเทิร์นหน้า' + stc;
    if (r.self && r.guard && r.heal) return 'ป้องกัน ' + r.guard + ' · ฟื้น HP ' + r.heal + stc;
    if (r.self && r.guard && r.restore) return 'ป้องกัน ' + r.guard + ' · ฟื้นแรง ' + r.restore + stc;
    if (r.self && r.aura) { const A = r.aura; return [r.restore && 'แรง +' + r.restore, 'ทีมระยะ ' + A.r, A.guard && 'ป้องกัน ' + A.guard, A.heal && 'ฟื้น ' + A.heal, A.amp && 'ตีถัดไป ×' + A.amp, A.douse && 'ดับไฟ', r.counter && 'สวนกลับ 1 ครั้ง', r.once && 'ครั้งเดียวต่อการต่อสู้'].filter(Boolean).join(' · ') + stc }   /* v98.1332 · staff team cards */
    if (r.self) return (r.guard ? 'ป้องกัน ' + r.guard : r.heal ? 'ฟื้น HP ' + r.heal : r.evade ? 'หลบการตีครั้งถัดไป' : r.counter ? 'สวนกลับ 12 เมื่อโดนตี' : r.ambush ? 'ตีครั้งถัดไป ×1.6' : r.ward ? 'หลบครั้งถัดไป (เรา+เพื่อนข้างตัว)' : r.mirror ? 'สะท้อนการยิงครั้งถัดไป' : r.focus ? 'เวทใบถัดไป ×' + r.focus : r.baton ? 'ส่งพลังให้เพื่อน' : r.perch ? 'ยึดที่สูง' : r.climb ? 'ปีนได้ 2 ระดับ' : r.restore ? 'ฟื้นแรง ' + r.restore : 'ใช้กับตัวเอง') + stc;
    return 'พลัง ' + r.dmg + (r.hits ? '×' + r.hits : '') + ' · ระยะ ' + r.range + (r.behind ? ' · หลัง +' + r.behind : '') + (r.leap ? ' · กระโจน' : '') + (r.guardAfter ? ' · กัน ' + r.guardAfter : '') + (r.counterAfter ? ' · ตั้งท่าสวน' : '') + (r.focusAfter ? ' · เวทใบถัดไป ×' + r.focusAfter : '') + (r.evadeAfter ? ' · หลบครั้งถัดไป' : '') + (r.slowAll ? ' · เดินช้า' : '') + (r.once ? ' · ครั้งเดียวต่อการต่อสู้' : '') + stc;
  }
  function cardBlock(group, i) {
    if (busy) return 'รอสักครู่'; if (st.outcome) return 'จบการต่อสู้แล้ว'; if (st.turn !== 'hero') return 'ไม่ใช่ตาคุณ';
    if (!FB.crystals(st)) return 'คริสตัลหมดแล้วในเทิร์นนี้';
    if (group === 'movement') { const c = st.deck.movement.hand[i], m = TD.MOVE[c.id]; if (st.acted) return 'โจมตีแล้ว เดินต่อไม่ได้'; if (FB.hero(st).stamina < FB.stepCost(st, FB.hero(st), m)) return 'แรงไม่พอ (ต้อง ' + m.stamina + ')'; return '' }
    return FB.combatBlock(st, i);
  }

  /* ---------- HUD ---------- */
  /* v97.22 · win/lose line for the HUD, the opening banner and the pause menu */
  const goalLine = () => 'ชนะ: ' + FB.objText(st) + ' · แพ้: ' + FB.hero(st).name + ' ล้ม' + (st.obj?.type === 'defend' ? ' หรือศัตรูยืนบนจุดสีทอง' + (st.obj.hold ? 'ครบ ' + st.obj.hold + ' รอบ' : '') : '');
  const turnGoal = () => st.obj?.turns ? '/' + st.obj.turns : '';
  function hudMake() {
    const d = document.createElement('div'); d.id = 'fbHud';
    d.innerHTML = `<div class="hd"><img class="bi" src="assets/icons/pack/atk.webp" alt="" draggable="false"><b style="color:#f6d79b">สนามรบ · ไพ่</b></div><div id="fbGoal" style="margin:4px 0 0;color:#ffd98a;font-size:12px"></div><div id="fbTurn" style="margin:2px 0 6px;color:#bba57f"></div><div id="fbGems" style="margin:0 0 6px"></div><div id="fbUnitSlot"></div><div id="fbUnits"></div>
      <div style="display:flex;gap:6px;margin:8px 0;flex-wrap:wrap"><button id="fbEnd" title="Space"><img class="bi" src="assets/icons/pack/time.webp" alt="" draggable="false"><span>จบเทิร์น</span></button><button id="fbUndo" title="ย้อนการเดินก่อนโจมตี (Z)"><img class="bi" src="assets/icons/pack/time-back.webp" alt="" draggable="false"><span>ย้อนเดิน</span></button><button id="fbAuto" title="ให้ AI เล่นแทนฮีโร่ (A · กดอีกครั้งเพื่อหยุด)"><img class="bi" src="assets/icons/pack/speed.webp" alt="" draggable="false"><span>Auto</span></button><button id="fbCrSt" title="ดูดซับคริสตัล 1 ก้อน → ฟื้นแรง +15"><img class="bi" src="assets/icons/pack/refresh.webp" alt="" draggable="false"><span>ดูดซับคริสตัล · แรง +15</span></button><button id="fbCrDraw" title="หลอมคริสตัล 1 ก้อน → สลับไพ่ใหม่ทั้งมือ (1 ครั้ง/เทิร์น)"><img class="bi" src="assets/icons/pack/refresh.webp" alt="" draggable="false"><span>หลอมคริสตัล · สลับไพ่</span></button><button id="gridBtn" type="button" title="เปิด–ปิดกริด (G)" aria-label="เปิดหรือปิดกริด"><span>กริด</span></button><button id="fbMenu" title="เมนู (Esc)" class="ico" aria-label="เมนู"></button>${EMBED ? '' : ''}</div>
      <div class="fb-sec" data-sec="log"><div class="sec-h"><b>📜 บันทึกการต่อสู้</b><button class="sec-x" aria-label="ปิด">✕</button></div><div id="fbLog" style="max-height:60vh;overflow:auto;font-size:13px;color:#d8caa0"></div></div>
      <div class="fb-sec help" data-sec="help"><div class="sec-h"><b>❓ วิธีเล่น</b><button class="sec-x" aria-label="ปิด">✕</button></div><div style="font-size:13px;line-height:1.6;color:#cbd6bd">คลิกศัตรูในระยะ = เลือกไพ่โจมตีจากแถวไพ่ข้างตัว (ไกลเกิน = ต้องเดินเข้าไปก่อน เกมไม่พาเดินให้)<br>คลิกช่องฟ้า/เหลือง = เลือกไพ่เดินจากแถวไพ่ · Z ย้อนเดิน<br>จบเทิร์นแล้วเลือกทิศหันหน้า · ด้านหลังโดน ×1.2</div></div>`;
    document.body.append(d); hud = d;
    /* v98.1079 · compact HUD: each section (team · foes · log · how-to) opens as its own modal (chips row) · Esc / ✕ / click outside closes */
    { const close = () => { delete d.dataset.open }, open = k => { if (d.dataset.open === k) close(); else d.dataset.open = k };
      d.addEventListener('click', e => { const o = e.target.closest('[data-sec-open]'); if (o) { open(o.dataset.secOpen); return } if (e.target.closest('.sec-x')) { close(); return } if (d.dataset.open && e.target === d) close() });
      addEventListener('keydown', e => { if (e.key === 'Escape' && d.dataset.open) { e.preventDefault(); e.stopImmediatePropagation(); close() } }, true) }
    d.querySelector('#fbEnd').onclick = () => endHeroTurn();
    d.querySelector('#fbAuto').onclick = () => setAuto(!auto);
    const q = document.createElement('div'); q.id = 'fbQueue'; document.body.append(q);
    d.querySelector('#fbCrSt').onclick = () => crystalAct('stamina');
    d.querySelector('#fbCrDraw').onclick = () => crystalAct('draw');
    d.querySelector('#fbUndo').onclick = () => undoWalk();
    d.querySelector('#fbMenu').onclick = () => pauseMenu();
    d.querySelector('#gridBtn').onclick = () => gridSet(!GRID);
    /* v98.252 · the action buttons live in their own row above the cards; the info window can be folded */
    { const row = d.querySelector('#fbEnd').parentElement, acts = document.createElement('div'); acts.id = 'fbActions'; while (row.firstChild) acts.append(row.firstChild); row.remove(); document.body.append(acts); window.BattleHudArt?.mountControls(acts); window.BattleDanger?.mount(acts); gridSet(GRID);
      d.classList.remove('min'); try { localStorage.removeItem('projectA.fbHudMin') } catch (e) { } }   /* v98.1100 · no fold button: the HUD is compact already */
  }
  const loudCard = id => !!SCENE?.noise && window.SetPieces.loud(FB.CARD[id]);
  function noiseLine() { const S = SCENE?.noise; if (!S) return ''; const N = st.noise || { n: S.start || 0, mill: 0 }, dead = !st.units.some(u => u.kind === 'alarmHorn' && u.hp > 0);
    return `<div id="fbNoise" style="margin-top:4px;font-size:13px;color:${!dead && !N.mill && N.n >= S.max ? '#a8281a' : '#6a4a1c'};font-weight:600">🔔 เสียง ${dead ? 'แตรพังแล้ว ไม่มีผล' : '●'.repeat(N.n) + '○'.repeat(S.max - N.n) + (N.mill ? ' · โม่กลบเสียง ' + N.mill + ' รอบ' : N.n >= S.max ? ' · แตรจะดังรอบหน้า' : '')}</div>` }
  /* v98.1631 · the hall under the lake (js/set-pieces.js sc.tide): level, rounds left, levers pulled, and whether the keeper's joints are open */
  function tideLine() { const S = SCENE?.tide; if (!S) return ''; const N = st.tide || { high: false, left: S.every, pulled: {} }, b = st.units.find(u => u.boss && u.side === 'monster' && u.hp > 0), open = b && st.rules?.wet?.(st, b.u, b.v);
    return `<div id="fbTide" style="margin-top:4px;font-size:13px;color:${N.high ? '#0f6284' : '#6a4a1c'};font-weight:600">🌊 น้ำ${N.high ? 'ขึ้น' : 'ลง'} · อีก ${N.left} รอบน้ำจะ${N.high ? 'ลง' : 'ขึ้น'} ${S.levers.length ? ` · คันโยก ${Object.keys(N.pulled).length}/${S.levers.length}` : ''}${b ? `<br><span style="color:${open ? '#1f7a3f' : '#8a5a2a'}">${open ? 'ข้อต่อของผู้เฝ้าเปิดอยู่ ตีได้แรง' : 'ผู้เฝ้ายืนบนที่แห้ง ตีแทบไม่เข้า'}</span>` : ''}</div>` }
  /* v98.1634 · the snow fort (js/set-pieces.js sc.wind): where the next gust goes, the fires, and the snowball that is coming */
  const WIND_TH = { E: 'ตะวันออก', W: 'ตะวันตก', S: 'ใต้', N: 'เหนือ' };
  function windLine() { const S = SCENE?.wind; if (!S || !st.rules?.windNext) return ''; const N = st.wind || { lit: {}, keep: 0 }, d = st.rules.windNext(st), n = S.fires.filter(f => N.lit[f.id]).length, aim = S.fires.find(f => f.id === N.aim);
    return `<div id="fbWind" style="margin-top:4px;font-size:13px;color:#2f5878;font-weight:600">${d ? 'ต้นรอบหน้าลมพัดไปทาง' + WIND_TH[d] + (S.far ? '<br>รอบถัดไปทาง' + WIND_TH[st.rules.windNext(st, 1)] : '') : 'พายุยังมาไม่ถึง ลมเริ่มรอบที่ ' + S.start}<br><span style="color:#8a4a16">ไฟ ${n}/${S.fires.length}${N.men ? ` · โล่ทหาร ${N.men}` : ''}${N.keep ? ` · ค้างอีก ${Math.max(1, S.keep - N.keep + 1)} รอบ` : ''}</span>${aim ? `<br><span style="color:#a02c1c">เยติเล็งหิมะไปที่${aim.name}</span>` : ''}</div>` }
  /* v98.1639 · the river chain (js/set-pieces.js sc.chain): tight or slack, notches, and the groups still to come */
  function chainLine() { const S = SCENE?.chain; if (!S) return ''; const N = st.chain || { taut: false, notch: 0, sent: 0, left: S.every }, more = S.climbs - N.sent;
    return `<div id="fbChain" style="margin-top:4px;font-size:13px;color:${N.taut ? '#1f7a3f' : '#6a4a1c'};font-weight:600">⛓ โซ่${N.taut ? 'ตึง ไม่มีอะไรปีนขึ้นได้' : 'หย่อน'}<br><span style="color:#1f6a5a">${S.up} (${N.notch}/${S.keep})</span><br><span style="color:#8a4a16">${S.down} (${N.pin || 0}/${S.pin.keep})</span><br><span style="color:${!N.taut && more && N.left === 1 ? '#a02c1c' : '#2f5878'}">${more ? `ใต้น้ำยังมีอีก ${more} ฝูง · ฝูงต่อไปในอีก ${N.left} รอบ` : 'ไม่มีตัวไหนเหลือใต้น้ำแล้ว'}</span></div>` }
  /* v98.1641 · things to touch (js/set-pieces.js sc.touch): what each of them means, before you walk there */
  function touchLine() { const S = SCENE?.touch; if (!S) return ''; return `<div id="fbTouch" style="margin-top:4px;font-size:13px;font-weight:600"><span style="color:#8a4a16">${esc(S.work.name)} · ${esc(S.work.text)}</span><br><span style="color:#1f6a5a">${esc(S.leave.name)} · ${esc(S.leave.text)}</span></div>` }
  /* v98.1775 · the man who is being talked round (js/set-pieces.js sc.sway) */
  function swayLine() { const S = SCENE?.sway; if (!S) return ''; return `<div id="fbSway" style="margin-top:4px;font-size:13px;color:#1f6a5a;font-weight:600">${esc(S.name)}ใจเย็นลง ${st.sway?.n || 0}/${S.need} · บรัมพูดรอบละ ${S.bestN} คนอื่นรอบละ 1</div>` }
  /* unnamed people put together from parts (js/town-folk-kit.js) */
  const FOLKP = new Map(), WORKERS = [{ body: 'cobbler', head: 'moustache', dress: 'navy', tone: 'tan' }, { body: 'carpenter', head: 'flatcap', dress: 'wine', tone: 'deep', scarf: 'umberc' }, { body: 'sweeper', head: 'topknot', dress: 'forest', tone: 'olive', hair: 'm-black' }, { body: 'lamplighter', head: 'goatee', dress: 'slate', tone: 'olive' }, { body: 'courier', head: 'twists', dress: 'rust', tone: 'brown', hair: 'm-black' }];
  function folkPic(R, go, t) { const K = window.TownFolkKit; if (!K || !R) return null; const id = JSON.stringify(R); if (!FOLKP.has(id)) FOLKP.set(id, K.pictures(R)); const P = FOLKP.get(id), n = K.walks(R.body, 'sw'); return go && n && P['sw-walk' + (1 + Math.floor(t / 100) % n)] || P['sw-stand'] || null }
  /* v98.1779 · the person who is led out (js/set-pieces.js sc.escort) */
  function escortLine() { const S = SCENE?.escort; if (!S) return ''; const n = st.escort?.grip || 0; return `<div id="fbEscort" style="margin-top:4px;font-size:13px;color:${n ? '#b03a24' : '#1f6a5a'};font-weight:600">${esc(n ? S.name + 'ถูกคว้าแขน! ต้องมีคนไปยืนข้าง ๆ รอบนี้' : S.name + 'เดินตามคุณรอบละ ' + S.step + ' ช่อง · ให้มีคนยืนติดไว้เสมอ')}</div>` + S.exits.map(e => `<div style="font-size:12px;opacity:.85">${esc(e.side + ' · ' + e.name)}</div>`).join('') }
  /* v98.1796 · the people who run for the gate (js/set-pieces.js sc.rescue) */
  function rescueLine() { const S = SCENE?.rescue; if (!S) { const G = st.rules?.goalLine?.(st); return G ? `<div id="fbRescue" style="margin-top:4px;font-size:13px;color:#1f6a5a;font-weight:600">${G}</div>` : '' } const P = st.rules?.rescueAt?.(st) || [], n = P.filter(p => p.in).length, left = st.rules?.rescueLeft?.(st) || 0, W = S.words || {};
    return `<div id="fbRescue" style="margin-top:4px;font-size:13px;color:${n < P.length && left < 2 ? '#b03a24' : '#1f6a5a'};font-weight:600">${n === P.length ? W.gather || 'เข้ามาครบแล้ว · ไปยืนข้างบรัมที่ประตู' : W.gate ? W.gate(n, P.length, left) : `เข้าประตูแล้ว ${n}/${P.length} · บรัมจะปิดประตูในอีก ${left} รอบ`}</div>` + P.map((p, i) => p.in ? '' : `<div style="font-size:12px;opacity:.85">${esc(S.people[i].name + ' · ' + (p.held ? W.bar || 'โจรขวางอยู่' : p.up ? W.run || 'กำลังวิ่งเข้าประตู' : S.people[i].lock && st.units.some(x => x.sceneId === S.people[i].lock && x.hp > 0) ? W.locked : 'รอคนไปยืนข้าง ๆ'))}</div>`).join('') }
  /* v98.1772 · the children who walk behind you (js/set-pieces.js sc.passing) */
  function passLine() { const S = SCENE?.passing; if (!S) return ''; return `<div id="fbPass" style="margin-top:4px;font-size:13px;color:#1f6a5a;font-weight:600">เด็กถึงรั้วแล้ว ${st.passing?.n || 0}/${S.n} · ถึงรอบละหนึ่งคน</div>` }
  function hudSync() { return withHeld(hudSyncNow) }
  function hudSyncNow() { { const t = !busy && st?.rules?.news?.(st); if (t) toast(t) }
    if (!hud || !st) return;
    const h = FB.hero(st), m = FB.monster(st), bar = (v, max, col) => `<div class="bar"><i style="width:${Math.max(0, v / max * 100)}%;background:${col}"></i></div>`;
    const allyRow = u => { const o = u.order || 'charge';
      return `<div class="arow ${u.hp <= 0 ? 'down' : ''}"><div class="mini" data-id="${u.id}"><span>${esc(u.name)}${u.guard ? ' <small style="color:#9cc8ff">🛡' + u.guard + '</small>' : ''}${u.shelter ? ' <small style="color:#9cc8ff">ประตูไม่ปิด</small>' : ''}${u.door ? ' <small style="color:#ff9c8a">ปิดประตูอยู่</small>' : ''}${u.leaveIn ? ' <small style="color:#ffe08a">อยู่อีก ' + u.leaveIn + ' รอบ</small>' : ''}${u.stun ? ' ❄' : ''}</span><b>${u.hp > 0 ? u.shown + '/' + u.maxHp : 'ล้ม'}</b><i style="width:${Math.max(0, u.shown / u.maxHp * 100)}%;background:#7fc8a0"></i></div>` +
        (u.hp > 0 ? `<div class="ord">${u.control ? `<button data-ctl="${u.id}" class="${u.autoCtl ? '' : 'on'}" title="${u.autoCtl ? 'AI เล่นคนนี้ · คลิกเพื่อสั่งเองในตาของเขา' : 'สั่งเองในตาของเขา · คลิกเพื่อให้ AI เล่น'}">${u.autoCtl ? '🤖' : '🎮'}</button>` : ''}${[['charge', '⚔', 'บุก: เข้าหาศัตรูที่ใกล้สุด/เป้าที่เล็ง'], ['follow', '👣', 'ตาม: อยู่ใกล้ฮีโร่ ตีเฉพาะศัตรูที่เข้ามาใกล้'], ['guard', '🛡', 'ตั้งรับ: ไม่ขยับ ป้องกัน +6']].map(([k, ic, tt]) => `<button data-ally="${u.id}" data-order="${k}" class="${o === k ? 'on' : ''}" title="${tt}">${ic}</button>`).join('')}${FB.skillsOf(u).map(sk => { const why = FB.skillBlock(st, u, sk.id); return `<button class="sk${sk.dark ? ' dk' : ''}" data-skill="${u.id}" data-sk="${sk.id}" ${why || busy ? 'disabled' : ''} title="${esc(sk.name + (sk.desc ? ': ' + sk.desc : '') + (sk.dark ? ' · ' + sk.cost + ' · ' + sk.warn : '') + (why ? ' — ' + why : ''))}">✦ ${esc(sk.name)}${FB.restOf(u, sk) ? ' (' + FB.restOf(u, sk) + ')' : ''}${sk.dark ? `<small>${esc(u.darkUsed ? 'ใช้แล้วในศึกนี้' : sk.cost)}</small><small>${esc(u.darkUsed ? '' : sk.warn)}</small>` : ''}</button>` }).join('')}</div>` : '') + '</div>' };
    const lvb = u => window.FieldHeight && FB.lv(st, u.u, u.v) ? ` <small style="color:#cfe4ff">▲${FB.lv(st, u.u, u.v)}</small>` : '';
    const elb = u => { const W = window.ElementWheel, E = W?.info(u.el); return E ? ` <small class="fb-elb" style="color:${E.col}" title="${esc(W.name(u.el))}">${E.icon}${esc(W.name(u.el, true))}</small>` : '' };
    const IQN = ['ดุร้าย · พุ่งใส่ตัวใกล้สุด', 'เจ้าเล่ห์ · ล่าตัวอ่อนแอ จบตัวที่ใกล้ตาย', 'ชำนาญยุทธวิธี · เล็งตัวซัพพอต หลบกลางวงล้อม ถอยหนีตอนใกล้ตาย', 'จอมวางแผน · ใช้ตัวบังพวกอ่อนแอ ถอยไปฟื้นตัว'];
    const mini = (u, col) => `<div class="mini ${u.hp <= 0 ? 'down' : ''} ${st.target === u.id ? 'tgt' : ''}" data-id="${u.id}" title="${u.side === 'monster' ? esc(IQN[u.iq | 0]) : ''}"><span>${esc(u.name)}${elb(u)}${lvb(u)}</span><b>${u.hp > 0 ? u.shown + '/' + u.maxHp : 'ล้ม'}</b><i style="width:${Math.max(0, u.shown / u.maxHp * 100)}%;background:${col}"></i></div>`;
    hud.querySelector('#fbUnits').innerHTML =
      `<div>${esc(h.name)}${Object.keys(h.sts || {}).map(k => ' ' + stiHtml(k, esc(FB.STATUS[k].name) + ' ' + h.sts[k] + ' เทิร์น')).join('')} <span style="float:right">${h.shown}/${h.maxHp}${h.guard ? ' <small style="color:#9cc8ff"><img class="sti" src="assets/ui/status/guard.webp" alt="" draggable="false"> ' + h.guard + '</small>' : ''}</span></div>${bar(h.shown, h.maxHp, '#6fd18a')}` +
      `<div><small style="color:#bba57f">แรง</small> <span style="float:right">${h.stamina}/${h.stMax || 100}</span></div>${bar(h.stamina, h.stMax || 100, '#e8c34a')}` +
      `<div class="chips"><button data-sec-open="team">👥 ทีม ${FB.allies(st).filter(u => u.hp > 0).length + 1}</button><button data-sec-open="foes">☠ ศัตรู ${FB.monsters(st).filter(u => u.hp > 0 && !u.prop).length}</button></div>` +
      '<div class="fb-sec" data-sec="team"><div class="sec-h"><b>👥 ทีม</b><small>สั่งการ · ท่าพิเศษใช้ 1 คริสตัล</small><button class="sec-x" aria-label="ปิด">✕</button></div>' + (FB.allies(st).length ? FB.allies(st).map(u => allyRow(u)).join('') : '<small>ยังไม่มีเพื่อนร่วมทีม</small>') + '</div>' +
      '<div class="fb-sec" data-sec="foes"><div class="sec-h"><b>☠ ศัตรู</b><small>คลิกเพื่อเล็งเป้า</small><button class="sec-x" aria-label="ปิด">✕</button></div>' + FB.monsters(st).map(u => mini(u, '#e2705f')).join('') + '</div>';
    hud.querySelectorAll('#fbUnits [data-order]').forEach(e => e.onclick = () => { if (busy) return; FB.setOrder(st, e.dataset.ally, e.dataset.order); floatText(st.units.find(u => u.id === e.dataset.ally), { charge: 'CHARGE!', follow: 'FOLLOW', guard: 'HOLD' }[e.dataset.order], '#bfe8ff', true); hudSync() });
    hud.querySelectorAll('#fbUnits [data-skill]').forEach(e => e.onclick = () => allySkillAct(e.dataset.skill, e.dataset.sk));
    hud.querySelectorAll('#fbUnits [data-ctl]').forEach(e => e.onclick = () => { const u = st.units.find(x => x.id === e.dataset.ctl); if (!u) return; u.autoCtl = !u.autoCtl; floatText(u, u.autoCtl ? 'AI' : 'MANUAL', '#bfe8ff', true); hudSync() });
    hud.querySelectorAll('#fbUnits .mini[data-id^="monster"]').forEach(e => e.onclick = () => { if (st.turn === 'hero' && !busy) { FB.setTarget(st, e.dataset.id); hudSync(); handSync() } });
    hud.querySelector('#fbTurn').textContent = st.outcome ? (st.outcome === 'win' ? 'ชนะ!' : 'แพ้…') : st.turn === 'hero' ? `เทิร์น ${st.turns}${turnGoal()} · ตาคุณ · แต้มเดิน ${st.mp}` : st.turn === 'ally' && st.cur ? `เทิร์น ${st.turns}${turnGoal()} · ตาของ ${st.cur.name} · เดิน ${st.mp}` : `เทิร์น ${st.turns}${turnGoal()} · ตาศัตรู…`;
    hud.querySelector('#fbTurn').title = goalLine(); hud.querySelector('#fbGoal').innerHTML = '<img class="bi" src="assets/icons/pack/target.webp" alt="" draggable="false">' + esc(FB.objText(st)) + noiseLine() + tideLine() + windLine() + chainLine() + touchLine() + passLine() + swayLine() + escortLine() + rescueLine();
    const left = FB.crystals(st), max = st.crystalMax;
    hud.querySelector('#fbGems').innerHTML = '' + Array.from({ length: max }, (_, i) => `<img class="gemi" src="assets/ui/gem-${i < left ? 'on' : 'off'}.webp" alt="" draggable="false">`).join('');
    document.getElementById('fbEnd').disabled = busy || !!st.outcome || st.turn !== 'hero' || auto;
    document.getElementById('fbUndo').disabled = busy || !!st.outcome || st.turn !== 'hero' || st.acted || (st.attacks || 0) > 0 || !walks.length;
    { const a = document.getElementById('fbAuto'); a.disabled = noAuto(); a.title = noAuto() ? 'ปิดไว้ในบทฝึกต่อสู้' : ''; a.classList.toggle('on', auto); a.querySelector('span').textContent = auto ? 'หยุด Auto' : 'Auto'; window.BattleHudArt?.skinButton(a, auto ? 'stop' : 'auto', auto ? 'หยุด Auto' : 'Auto'); a.setAttribute('aria-pressed', String(auto)) }
    queueSync(); itemSync();
    { const off = busy || !!st.outcome || st.turn !== 'hero' || !left; document.getElementById('fbCrSt').disabled = off || FB.hero(st).stamina >= (FB.hero(st).stMax || 100); document.getElementById('fbCrDraw').disabled = off || !!st.redrawn }
    window.BattleLeather?.sync();
    hud.querySelector('#fbLog').innerHTML = st.log.slice(-6).reverse().map(x => '<div>' + esc(x) + '</div>').join('');
  }

  /* v97 · FFT turn queue (top centre): who acts next, the acting unit highlighted, with its HP */
  /* v98.1695 · the small frames show the whole head with its serious face (assets/portraits/face, made by tools/build-battle-faces.py); full = the large picture for the big panels */
  function headName(u) {
    if (u.side === 'monster') { const k = u.artKind || u.evoShow || u.kind; return window.BattlePortrait?.bossPortrait(u) ? 'boss-' + k : 'en-' + (MON[k]?.spritePortrait ? MON[k].img : MON[k]?.artAs || k) }
    const look = window.HeroVariant?.get?.() === 'female' ? 'female' : 'male';
    if (u === FB.hero(st) || u.id === 'hero') return 'hero-' + look; if (u.key === 'sib') return 'hero-' + (look === 'female' ? 'male' : 'female');
    return { elder: 'oren', graven: 'grev', mother: 'mom' }[u.key] || u.key;
  }
  function faceFor(u) { const big = faceFull(u), head = window.BattleFaces?.face(headName(u)); return { ...(head || big), full: big.src } }
  /* v98.253 · the face picture of a fighter with no head picture, and the source of the large ones */
  function faceFull(u) {
    if (window.BattlePortrait?.bossPortrait(u)) return BattlePortrait.face(u, 'idle');
    if (u.side === 'monster') {
      const art = MON[u.artKind || u.evoShow || u.kind];
      if (art?.spritePortrait) return { src: 'assets/enemies/' + art.img + '.webp', pos: '50% 100%', size: 'contain' };
    }
    if (u.side !== 'monster' && u !== FB.hero(st) && u.key !== 'sib' && window.BattlePortrait) {
      const face = BattlePortrait.face(u, 'idle'); if (face.kind === 'real') return face;
    }
    const lookNow = (() => { try { return window.HeroVariant?.get?.() === 'female' ? 'female' : 'male' } catch (e) { return 'male' } })(), otherLook = lookNow === 'female' ? 'male' : 'female';
    return u.side === 'monster' ? (MON[u.evoShow || u.kind]?.code && window.CodeMonsters ? { src: CodeMonsters.icon(u.evoShow || u.kind), pos: '50% 50%', size: '100%' } : { src: `assets/cards/portraits/en-${u.artKind || MON[u.evoShow || u.kind]?.artAs || u.evoShow || u.kind}.webp`, pos: '50% 28%', size: '150%' })
      : u === FB.hero(st) ? { src: `assets/portraits/hero-${lookNow}-neutral.webp`, pos: '50% 4%', size: '230%' }
      : u.key === 'sib' ? { src: `assets/portraits/hero-${otherLook}-neutral.webp`, pos: '50% 4%', size: '230%' }
      : ['kier', 'mil'].includes(u.key) ? { src: `assets/cards/portraits/u-${u.key}.webp`, pos: '50% 22%', size: '165%' }
      : { src: `assets/village-town/npc/${u.key}/se-stand.webp`, pos: '50% 9%', size: '285%' };   /* recruits have no card portrait: the head of their standing picture */
  }
  /* click a chip of the queue: the camera goes to that fighter, a small detail card opens, a grey crystal turns over its head and its cells for the NEXT turn are shown; click again / Esc / ✕ to close */
  function setInspect(u) { inspectU = (!u || u === inspectU || u.hp <= 0) ? null : u; camBack(); held = !!inspectU; cam.set = true; refresh(); queueSync() }
  /* v98.1804 · how this monster fights, and what beats it (HABIT in js/flat-battle.js) */
  const habitHtml = u => { const H = FB.HABIT[FB.habitOf(st, u)]; return H ? `<div class="hab"><b>${esc(H.name)}</b><span>${esc(H.tell)}</span><span class="beat">แก้ทาง: ${esc(H.beat)}</span>${u.sts?.open ? '<span class="now">เปิดช่องอยู่ โดนตีแรงขึ้น ' + Math.round(FB.TUNE.open * 100 - 100) + '%</span>' : ''}<span class="now">${u.wasRead ? 'อ่านทางตัวนี้ได้แล้ว' : 'ยังอ่านทางตัวนี้ไม่ได้'} · รวม ${FB.readOf(st).read}/${FB.readOf(st).n} (ครบ ${FB.readOf(st).need} ตัวได้โบนัสหลังชนะ)</span></div>` : '' };
  function inspectSync() {
    let d = document.getElementById('fbInspect');
    const U = hoverU && hoverU.hp > 0 ? hoverU : inspectU;
    if (!U) { d?.remove(); return }
    const u = U, f = faceFor(u), E = window.ElementWheel?.info(u.el), pct = Math.max(0, Math.min(100, (u.shown ?? u.hp) / u.maxHp * 100)), foe = u.side === 'monster';
    const IQ2 = ['ดุร้าย · พุ่งใส่ตัวใกล้สุด', 'เจ้าเล่ห์ · ล่าตัวอ่อนแอ', 'ชำนาญยุทธวิธี · เล็งตัวซัพพอต', 'จอมวางแผน · ใช้ตัวบังพวกอ่อนแอ'];
    if (!d) { d = document.createElement('div'); d.id = 'fbInspect'; document.body.append(d) }
    d.className = foe ? 'foe' : 'ally';
    d.innerHTML = `<button class="x" aria-label="ปิด" title="ปิด (Esc)"></button><div class="top"><span class="fc" style="background-image:url('${f.src}');background-position:${f.pos};background-size:${f.size}"></span><div><b>${esc(u.name)}</b><small>${E ? E.icon + ' ' : ''}${u.level ? 'Lv.' + u.level : ''}</small><div class="bar"><i style="width:${pct}%;background:${foe ? '#e2705f' : '#6fd18a'}"></i></div><small>${Math.round(u.shown ?? u.hp)}/${u.maxHp} HP</small></div></div>
      <div class="st"><span>เดิน <b>${u.move || '-'}</b></span><span>ระยะ <b>${u.range ?? '-'}</b></span><span>โจมตี <b>${u.atk ?? '-'}</b></span><span>ป้องกัน <b>${(u.def ?? u.armor) || 0}</b></span></div>${foe ? `<small class="iq">${esc(IQ2[u.iq | 0] || '')}</small>` : ''}${habitHtml(u)}<small class="nx">${U === inspectU ? 'ช่องที่เดินได้ตาต่อไปแสดงบนสนาม' : (U === pickU ? 'เลือกอยู่ (คริสตัลเทาเหนือหัว)' : 'ชี้อยู่ · คลิกเพื่อเลือก')}</small>`;
    d.querySelector('.x').hidden = U !== inspectU; d.querySelector('.x').onclick = () => setInspect(null);
  }
  /* v98.496 · bag cards: the consumables in the bag become cards in the fight (the adventurers' guild enchants every registered adventurer's bag — docs/lore/CURRENT-ERA-CANON) */
  function bagForBattle() { if (Q.get('tut') || Q.get('noitems') === '1') return null; try { const b = window.WorldState?.game().village.bag || {}, out = {}; for (const [k, n] of Object.entries(b)) if (n > 0 && window.FlatBattle?.ITEM?.[k]) out[k] = n; return Object.keys(out).length ? out : null } catch (e) { return null } }
  let itemOpen = false;
  const itemLine = k => { const r = FB.itemRule(k); if (!r) return ''; const o = []; if (r.dmg) o.push('พลัง ' + r.dmg + ' · ระยะ ' + (st ? FB.itemReach({ rangePlus: 0, flow: FB.hero(st).flow }, r, st) : r.range) + (r.aoe ? ' · ลามรอบเป้า' : '')); if (r.heal) o.push('ฟื้น HP ' + r.heal); if (r.restore) o.push('ฟื้นแรง ' + r.restore); if (r.guard) o.push('ป้องกัน ' + r.guard); if (r.cure) o.push('ล้างสถานะ'); if (r.evade) o.push('หลบครั้งถัดไป'); if (r.ambush) o.push('ตีครั้งถัดไป ×1.6'); if (r.call) o.push((({ kier: 'เคียร์', sigrid: 'ซิกริด', ren: 'เรน', berg: 'เบิร์ก', luna: 'ลูน่า' })[r.call] || 'บรัม') + 'มาช่วย ' + r.n + ' รอบ · ใช้ได้ครั้งเดียวในเกม'); if (r.status) o.push(({ burn: 'ติดไหม้', freeze: 'ตาพร่า/แช่แข็ง', shock: 'ช็อก', poison: 'ติดพิษ' })[r.status[0]] || ''); return o.join(' · ') };
  /* v98.1808 · food from the farm has no card of its own yet: a borrowed picture with its name */
  const FOOD_ART = { veg_soup: 'bigStew', veg_omelette: 'mushroomSoup', veg_cheese: 'bread', veg_goatcheese: 'bread', veg_jam: 'bread' };
  const itemFace = (k, mini) => window.CardStudio?.renderCard('c-' + k, { mini, fallbackArt: 'assets/cards/item/' + k + '.webp' }) || `<div class="fb-fallback" style="display:flex;align-items:flex-end;width:100%;height:${mini ? "100%" : "300px"};border-radius:8px;overflow:hidden;background:#2a1a0c url(assets/cards/item/${FOOD_ART[k] || k}.webp) center/cover"><b style="width:100%;padding:5px 3px;background:#1c1208d9;color:#ffe9b8;text-align:center;font-size:${mini ? 11 : 17}px">${esc(FB.ITEM_NAME[k] || k)}</b></div>`;
  const itemClass = () => { const l = st && FB.hero(st).flow?.[0]; const n = l ? FB.ITEM_CRAFT - (st.itemN || 0) : 0; return n > 0 ? ' · ' + l[0].toUpperCase() + l.slice(1) + ': ' + FB.ITEM_TH[l] + ' (อีก ' + n + ' ชิ้นในศึกนี้)' : '' };   /* v98.1808 · what the first class card does with items */
  function itemSync() {
    let btn = document.getElementById('fbItemBtn'), tray = document.getElementById('fbItems');
    const n = st?.itemHand?.length || 0;
    if (!st || !Object.keys(st.bag || {}).length) { btn?.remove(); tray?.remove(); return }
    if (!btn) { btn = document.createElement('button'); btn.id = 'fbItemBtn'; btn.title = 'การ์ดไอเทม — ของใช้ในสมุดผนึกเป็นการ์ด ใช้ได้เทิร์นละ 1 ใบ'; btn.onclick = () => { itemOpen = !itemOpen; itemSync() }; document.getElementById('fbActions')?.append(btn); window.Tips?.once?.('b_bagcards', 'การ์ดไอเทม', ['ของที่เจ้าเก็บไว้ในสมุดผนึกแสดงเป็นการ์ด — เวทแปลงของเป็นการ์ดที่สมาคมนักผจญภัยใส่ไว้ในสมุดตอนลงทะเบียนแรงก์ F ใครลงทะเบียนก็มีเหมือนกัน', 'กดปุ่ม 📖 ไอเทม แล้วเลือกการ์ด · ใช้ได้เทิร์นละ 1 ใบ และกินคริสตัล 1 ดวง', 'ใช้แล้วการ์ดหมดไปจากสมุดจริง (กลับมาได้ถ้าซื้อ/เก็บเพิ่ม)']) }
    btn.innerHTML = '<span>📖 ไอเทม</span><b class="n">' + n + '</b>'; delete btn.dataset.hudArt; window.BattleHudArt?.skinButton(btn, 'items', 'ไอเทม', n + ' ใบ'); btn.disabled = !n && !itemOpen;
    if (!tray) { tray = document.createElement('div'); tray.id = 'fbItems'; document.body.append(tray) }
    tray.hidden = !itemOpen || !n;
    tray.innerHTML = '<span class="lbl">การ์ดไอเทม · ใช้ได้เทิร์นละ 1' + itemClass() + '</span>' + (st.itemHand || []).map((k, i) => { const why = st.turn === 'hero' ? FB.itemBlock(st, i) : 'ไม่ใช่ตาคุณ', html = itemFace(k, true);
      return `<button class="fb-card item ${why ? 'off' : ''}" data-i="${i}" title="${esc((FB.ITEM_NAME[k] || k) + ' — ' + itemLine(k) + (why ? ' · ' + why : ''))}"><div class="face">${html}</div><span class="fb-tag"><b>${esc(FB.ITEM_NAME[k] || k)}</b>${esc(itemLine(k))}</span></button>` }).join('');
    tray.querySelectorAll('.fb-card').forEach(b => b.onclick = () => useItemCard(+b.dataset.i));
  }
  async function useItemCard(i) {
    if (!st || st.turn !== 'hero' || busy) return; const why = FB.itemBlock(st, i); if (why) { flash(why); return }
    const k = st.itemHand[i], before = FB.look(st), r = FB.useItem(st, i); if (!r.ok) { flash(r.reason); return } cover(before, r);
    hidePreview(); const pop = document.createElement('div'); pop.className = 'fb-show play'; pop.style.setProperty('--tone', r.self ? TONE.self : TONE.attack);
    pop.innerHTML = `<div class="face">${itemFace(k, false)}</div><div class="say"><b>${esc(r.name)}</b><br>${esc(itemLine(k))}</div>`; document.body.append(pop); { const s = sideSpot(210, 340); pop.style.left = s.x + 'px'; pop.style.top = s.y + 'px' } pop._shownAt = performance.now();
    busy = true; hudSync(); if (!r.self) walks = []; pend = null; markAuto();
    if (window.BattleLeather?.on) { BattleLeather.hurry(); BattleLeather.read(pop, SPD()).then(() => pop.remove()) } else wait(1600).then(() => pop.remove());
    try { await heroAction(r); if (r.echo) await echoShow(r.echo); if (r.cared) await playSteps(r.cared); } finally { uncover(); busy = false }   /* v98.1426 · Master Audit ข้อ 16 R2: an error inside the action must not leave the battle "busy" for good */
    refresh(); if (st.outcome) finish();
  }
  /* v98.494 · persistent portrait panel (left): the acting fighter and the one on the receiving end for the whole turn; the face follows the beat — attack · hurt · guard · heal · down.
     The mood comes from the pose the animation code already sets (BattlePortrait.mood) · real expression pictures when they exist, otherwise code-drawn job busts / CSS glow on a still picture */
  let duel = { a: null, t: null, sig: '' };
  const duelPref = k => { try { return localStorage.getItem('projectA.fbDuel' + k) === '1' } catch (e) { return false } };
  function duelTarget(act) {
    if (duel.t && duel.t.hp > 0 && st.units.includes(duel.t) && duel.t !== act) return duel.t;
    if (duel.t && duel.t.hp <= 0 && now() - (duel.tAt || 0) < 1400) return duel.t;   /* the fallen stays on screen a moment */
    if (act && act.side === 'hero') return FB.monsters(st).find(m => m.id === st.target && m.hp > 0) || FB.monster(st) || null;
    return null;
  }
  function duelTick(t) {
    const BP = window.BattlePortrait; let d = document.getElementById('fbDuel');
    if (!BP || !st || EDIT) { d?.remove(); return }
    const act = actUnit && actUnit.hp > 0 ? actUnit : (st.outcome ? FB.hero(st) : FB.queue(st, 1)[0]);
    if (!act) { d?.remove(); return }
    if (act !== duel.a) { duel.a = act; duel.t = null }
    const tg = st.outcome ? null : duelTarget(act), look = (() => { try { return window.HeroVariant?.get?.() === 'female' ? 'female' : 'male' } catch (e) { return 'male' } })();
    const min = duelPref('Min'), code = duelPref('Code'), win = st.outcome === 'win';
    const row = u => { const m = win && u.side !== 'monster' ? 'win' : BP.mood(u, t); return { u, m, hp: Math.round(u.shown ?? u.hp) } };
    const A = row(act), T = tg ? row(tg) : null;
    const sig = [A.u.id, A.m, A.hp, T && T.u.id, T && T.m, T && T.hp, min ? 1 : 0, code ? 1 : 0, look].join('|');
    if (d && d.dataset.sig === sig) return;
    if (!d) { d = document.createElement('div'); d.id = 'fbDuel'; document.body.append(d) }
    d.dataset.sig = sig; d.classList.toggle('min', min);
    const card = (R, role) => {
      const u = R.u, foe = u.side === 'monster', f = foe && !BP.bossPortrait(u) && MON[u.evoShow || u.kind]?.code && window.CodeMonsters ? { src: CodeMonsters.icon(u.evoShow || u.kind), pos: '50% 50%', size: '100%' } : BP.face(u, R.m, { look, code }), job = foe ? null : BP.jobOf(u), jc = foe ? '#c4563f' : (BP.JOB_COL[job] || '#8a9a6a'), pct = Math.max(0, Math.min(100, R.hp / u.maxHp * 100));
      const mine = !foe && u.lines?.length, jn = mine && u.cls || (!foe && window.Progression?.JOBS?.[job]?.name), jm = mine ? u.lines : null;   /* v98.1676 · the hero's own job name and one clay medal per line worn */
      return `<div class="dc ${role} ${foe ? 'foe' : 'ally'} m-${R.m}${pct > 0 && pct < 25 ? ' low' : ''}" style="--jc:${jc}"><span class="pf" style="background-image:url('${f.src}');background-position:${f.pos};background-size:${f.size}"><b class="rd"></b>${jm ? `<span class="jms" title="${esc(jn || '')}">${jobMedals(u)}</span>` : job ? `<i class="jb" title="${esc(jn || '')}">${BP.JOB_ICON[job]}</i>` : ''}</span><div class="nm"><b>${esc(u.name)}</b><small>${u.level ? 'Lv.' + u.level + ' ' : ''}${esc(jn || '')}</small><div class="hp"><i style="width:${pct}%;background:${foe ? '#e2705f' : '#6fd18a'}"></i></div><em class="mo">${BP.LABEL[R.m] || ''}</em></div></div>`;
    };
    const clash = T ? (A.m === 'attack' || T.m === 'hurt' ? 'attack' : A.m === 'guard' || T.m === 'guard' ? 'guard' : A.m === 'heal' ? 'heal' : '') : '', cIcon = clash === 'guard' ? '🛡' : clash === 'heal' ? '✚' : '⚔';
    d.innerHTML = card(A, 'a') + (T ? (min ? '<span class="vs">▾</span>' : `<span class="cl ${clash ? 'on k-' + clash : ''}"><i>${cIcon}</i></span>`) + card(T, 't') : '') + `<div class="tools"><button data-k="Min" title="ย่อ/ขยายพอร์เทรต">${min ? '▣' : '▭'}</button><button data-k="Code" title="สลับภาพจริง ↔ ภาพวาดตามอาชีพ (โค้ด)">${code ? '🖼' : '✎'}</button></div>`;
    d.querySelectorAll('.tools button').forEach(b => b.onclick = () => { try { localStorage.setItem('projectA.fbDuel' + b.dataset.k, duelPref(b.dataset.k) ? '0' : '1') } catch (e) { } d.dataset.sig = ''; });
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && inspectU) { e.preventDefault(); e.stopImmediatePropagation(); setInspect(null) } }, true);
  /* v98.1681 · one painted medal per job line worn, with the line's own level on its edge (also used by js/battle-leather.js) */
  const jobMedals = u => (u.lines || []).map((k, i) => !/^[a-z]+$/.test(k) ? '' : `<span class="job-md"><img src="assets/ui/jobs/medal-${k}.webp" alt="${window.Progression?.JOBS?.[k]?.name || ''}">${u.lineLv?.[i] > 1 ? `<b>${u.lineLv[i]}</b>` : ''}</span>`).join('');
  function queueSync() {
    const q = document.getElementById('fbQueue'); if (!q || !st) return;
    if (!q._wired) { q._wired = true; q.addEventListener('click', e => { const c = e.target.closest('.qc'); if (!c) return; const u = st.units.find(x => x.id === c.dataset.id); if (u) setInspect(u) }) }
    if (st.outcome || !st.units.some(u => u.hp > 0)) { q.innerHTML = ''; return }
    const list = FB.queue(st, 14).filter(u => !u.prop).slice(0, 9), act = actUnit && actUnit.hp > 0 ? actUnit : list[0], rest = list.filter(u => u !== act).slice(0, 8), chip = (u, on) => {
      const E = window.ElementWheel?.info(u.el), pct = Math.max(0, Math.min(100, u.hp / u.maxHp * 100)), side = u.side === 'monster' ? 'foe' : u === FB.hero(st) ? 'hero' : 'ally';
      const face = faceFor(u);
      /* v98.251 · the queue shows each fighter's face (cropped from their portrait); the element icon is a small badge */
      return `<div class="qc ${side} ${on ? 'on' : ''} ${inspectU === u ? 'look' : ''}" data-id="${u.id}" title="${esc(u.name)} · ${u.hp}/${u.maxHp}"><span class="fc" style="background-image:url('${face.src}'),none;background-position:${face.pos};background-size:${face.size}"></span><span class="ic">${E ? E.icon : ''}</span><b>${esc((() => { const m = u.name.match(/^(.*?)\s(\d+)$/), base = m ? m[1] : u.name, n = m ? ' ' + m[2] : ''; return (base.length > 7 ? base.slice(0, 6) + '…' : base) + n })())}</b><i style="width:${pct}%;--p:${pct}"></i></div>` };
    q.innerHTML = chip(act, true) + '<span class="arr">›</span>' + rest.map(u => chip(u, false)).join('');
  }
  /* ---------- hand ---------- */
  function handMake() {
    const d = document.createElement('div'); d.id = 'fbHand';
    d.innerHTML = `<div class="fb-pile draw" id="fbDraw">${window.BattleHudArt?.pileHTML('draw') || ''}</div><div class="row" id="fbMove" style="position:relative"><span class="lbl">ไพ่เดิน</span></div><div class="sep"></div><div class="row" id="fbCombat" style="position:relative"><span class="lbl">ไพ่ต่อสู้</span></div><div class="fb-pile discard" id="fbDiscard">${window.BattleHudArt?.pileHTML('discard') || ''}</div>`;
    document.body.append(d); hand = d; window.BattleHudArt?.reserveHand(d);
    /* v94.02 touch: the first tap shows the card (range, element tip), a second tap on the same card plays it */
    let armed = null; const touchy = () => window.Touch?.lastPointer?.() === 'touch';
    d.addEventListener('click', e => { const b = e.target.closest('.fb-card'); if (!b) return; if (touchy() && armed !== b.dataset.uid) { armed = b.dataset.uid; preview(b); return } armed = null; cardClick(b) });
    d.addEventListener('pointerover', e => { if (touchy()) return; const b = e.target.closest('.fb-card'); if (b && !busy && b !== pvOf) preview(b) });   /* the card that is open stays as it is: opening it changes what lies under a still pointer, which reports "over" again, and building it anew each time made it flicker and lose the click */
    d.addEventListener('pointerout', e => { if (touchy()) return; const b = e.target.closest('.fb-card'); if (b && !b.contains(e.relatedTarget)) hidePreview() });
    addEventListener('pointerdown', e => { if (touchy() && armed && !e.target.closest?.('.fb-card')) { armed = null; hidePreview() } }, true);
  }
  /* v94.02 · element tip: the card's element against the target it would hit (Kaelam chart: js/elements.js) */
  function elTip(group, id) {
    const W = window.ElementWheel; if (!W || group !== 'combat') return null; const r = FB.cardRule(id); if (!r || r.self) return null;
    const el = FB.CARD_EL[id] || FB.WEAPON_EL[FB.hero(st).weapon] || 'earth', alive = u => u && u.side === 'monster' && u.hp > 0,
      /* v98.598 · the ▲ / ▼ on a card is about the enemy the player has SELECTED right now (clicked → pickU / st.target), not about whichever one the game would pick by itself */
      tg = (alive(pickU) ? pickU : null) || (alive(st.units.find(u => u.id === st.target)) ? st.units.find(u => u.id === st.target) : null) || FB.pickTarget(st, r) || FB.monster(st);
    return W.tip(el, tg?.el);
  }
  /* v98.1622 · the reason on the card itself, in a word or two */
  const shortWhy = w => /ระยะ|ไกล/.test(w) ? 'ไกลไป' : /แรงไม่พอ/.test(w) ? 'แรงไม่พอ' : /คริสตัล/.test(w) ? 'คริสตัลหมด' : /โจมตีแล้ว/.test(w) ? 'โจมตีแล้ว' : w.length > 14 ? w.slice(0, 13) + '…' : w;
  function cardEl(group, c, i) {
    const why = st.turn === 'hero' ? cardBlock(group, i) : '';
    return `<button class="fb-card ${why ? 'off' : ''}" data-group="${group}" data-i="${i}" data-uid="${esc(c.uid)}" data-id="${esc(c.id)}" title="${esc(cardName(group, c.id) + ' — ' + cardLine(group, c.id) + (elTip(group, c.id)?.text ? ' · ' + elTip(group, c.id).text : '') + (why ? ' · ' + why : ''))}">${(() => { const e = elTip(group, c.id); return e?.cls ? `<span class="fb-el ${e.cls}">${e.cls === 'adv' ? '▲' : '▼'}</span>` : '' })()}${group === 'combat' && loudCard(c.id) ? '<span title="ทำให้เกิดเสียง 1 ขีด" style="position:absolute;z-index:4;right:2px;top:2px;font-size:15px;line-height:1;padding:2px;border-radius:6px;background:#101a17d9">🔔</span>' : ''}<div class="face">${faceHTML(group, c.id, true)}</div><span class="fb-tag"><b>${esc(cardName(group, c.id))}</b>${esc(cardLine(group, c.id))}</span>${why && !busy ? `<i class="bl-why">${esc(shortWhy(why))}</i>` : ''}</button>`;
  }
  function handSync() {
    if (!hand || !st) return;
    const d = st.deck, row = (id, group) => { const r = hand.querySelector(id), lbl = r.querySelector('.lbl'); r.innerHTML = ''; r.append(lbl); r.insertAdjacentHTML('beforeend', d[group].hand.map((c, i) => cardEl(group, c, i)).join('')) };
    row('#fbMove', 'movement'); row('#fbCombat', 'combat');
    window.BattleHudArt?.syncPile(hand.querySelector('#fbDraw'), d.movement.draw.length + d.combat.draw.length);
    window.BattleHudArt?.syncPile(hand.querySelector('#fbDiscard'), d.movement.discard.length + d.combat.discard.length);
    window.BattleLeather?.hand(hand); window.CardStudio?.fit(hand);
  }

  /* ---------- full card beside the action (never over the hero or the monster) ---------- */
  /* search the screen for the spot nearest the fight that covers neither unit, the HUD nor the hand */
  function sideSpot(w, h) {
    const vw = innerWidth, vh = innerHeight, k = scale * zoom, avoid = [];
    for (const u of st.units) { const s = screenOf(u), half = UNIT * .75 * k, tall = UNIT * 1.9 * k; avoid.push({ x0: s.x - half, x1: s.x + half, y0: s.y - tall, y1: s.y + UNIT * .3 * k, w: 40 }) }
    if (hud) { const r = hud.getBoundingClientRect(); avoid.push({ x0: r.left, x1: r.right, y0: r.top, y1: r.bottom, w: 3 }) }
    if (hand) { const r = hand.getBoundingClientRect(); avoid.push({ x0: r.left, x1: r.right, y0: r.top - 8, y1: r.bottom, w: 3 }) }
    const a = screenOf(FB.hero(st)), b = screenOf(FB.foe(st, FB.hero(st))), mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - UNIT * k;
    let best = null;
    for (let y = 60; y <= Math.max(60, vh - h - 10); y += 24) for (let x = 12; x <= Math.max(12, vw - w - 12); x += 24) {
      let c = 0; for (const r of avoid) { const ox = Math.max(0, Math.min(x + w, r.x1) - Math.max(x, r.x0)), oy = Math.max(0, Math.min(y + h, r.y1) - Math.max(y, r.y0)); c += ox * oy * r.w }
      c += Math.hypot(x + w / 2 - mx, y + h / 2 - my) * 20;
      if (!best || c < best.c) best = { x, y, c };
    }
    return best || { x: vw - w - 12, y: 70 };
  }
  let pv = null, pvOf = null;   /* pvOf = the hand card the full card stands for */
  function preview(b) {
    hidePreview(); pvOf = b; const group = b.dataset.group, id = b.dataset.id, why = cardBlock(group, +b.dataset.i);
    dmgShow = null; if (group === 'combat' && !why) { const d = FB.preview(st, +b.dataset.i); if (d && !d.self) dmgShow = d; window.BattleDanger?.aim(BattleDanger.card(FB, st, +b.dataset.i)) }
    if (group === 'combat') { const rr = FB.cardRule(id); rangeShow = rr && !rr.self ? FB.reachOf(FB.hero(st), rr) : 0; pushShow = null;
      /* v94.02 · push / pull forecast: where the target lands and how far it falls */
      if (rr && (rr.push || rr.pull) && window.FieldHeight) { const h = FB.hero(st), tg = FB.pickTarget(st, rr); if (tg) { const dir = rr.push ? 1 : -1, du = tg.u - h.u, dv = tg.v - h.v, su = Math.abs(du) >= Math.abs(dv) ? Math.sign(du) : 0, sv = su ? 0 : Math.sign(dv), nu = tg.u + su * dir, nv = tg.v + sv * dir, drop = FB.lv(st, tg.u, tg.v) - FB.lv(st, nu, nv), free = cells.get(nu + ',' + nv) && cells.get(nu + ',' + nv) !== 'blocked' && !st.units.some(x => x.hp > 0 && x.u === nu && x.v === nv) && drop >= -1; pushShow = free ? { u: nu, v: nv, drop, dmg: drop >= 2 ? 5 * drop : 0 } : { u: nu, v: nv, stuck: true } } } }
    pv = document.createElement('div'); pv.className = 'fb-show';
    pv.innerHTML = `<div class="face">${faceHTML(group, id, false)}</div><div class="say"><b>${esc(cardName(group, id))}</b>${group === 'combat' && FB.cardTags ? FB.cardTags(id).map(x => `<span class="fb-tag">${esc(x)}</span>`).join('') : ''}<br>${esc(cardLine(group, id))}${dmgShow ? `<br><b style="color:${dmgShow.kill ? '#ffe14d' : '#ffd0a0'}">≈ −${dmgShow.total}${dmgShow.kill ? ' · ล้ม!' : ''}</b> <small>${esc(dmgShow.target.name)}${dmgShow.notes.length ? ' · ' + esc(dmgShow.notes.join(', ')) : ''}</small>` : ''}${(() => { const e = elTip(group, id); return e?.text ? `<br><span style="color:${e.cls === 'adv' ? '#7fe08a' : e.cls === 'dis' ? '#ff9a8a' : '#cdbb92'}">${esc(e.text)}</span>` : '' })()}${why && st.turn === 'hero' ? '<br><span style="color:#ff9a8a">' + esc(why) + '</span>' : ''}</div>`;
    document.body.append(pv); window.CardStudio?.fit(pv); if (window.BattleLeather?.on) { BattleLeather.above(pv, b, { hit: dmgShow, why: why && st.turn === 'hero' ? why : '' }); BattleLeather.cost(why ? null : group === 'movement' ? TD.MOVE[id]?.stamina : FB.cardRule(id)?.st || 0); return } const s = sideSpot(210, 340); pv.style.left = s.x + 'px'; pv.style.top = s.y + 'px';
  }
  function hidePreview() { if (pv) { window.BattleLeather?.cost(null); window.BattleLeather?.low() } pv?.remove(); pv = pvOf = null; rangeShow = 0; pushShow = null; dmgShow = null; window.BattleDanger?.aim(null) }
  let rangeShow = 0, pushShow = null, dmgShow = null;
  const TONE = { movement: '#6fc3ff', attack: '#ff7a5c', self: '#7fe08a', magic: '#c39bff' };
  /* the played card pops up full size beside the fight, then flies into the discard pile. v98.1720 · the fight starts the moment the card opens and never waits for it (user 28 Dec 2026): nobody awaits done().
     at = its place when two cards are played together: they stand open side by side */
  function showPlay(group, id, text, fromEl, at = 0) {
    const big = pv && window.BattleLeather?.on ? pv.querySelector('.face').getBoundingClientRect() : null; hidePreview(); try { window.Sfx?.play('page', { vol: .9, rate: 1.1 }); setTimeout(() => window.Sfx?.play('card-slide', { vol: .5 }), 120) } catch (e) { }   /* v98.1165 · playing a card = a paper flip + a soft slide (was a table thud) */
    const r = FB.cardRule(id), tone = group === 'movement' ? TONE.movement : r?.self ? TONE.self : r?.range > 1 ? TONE.magic : TONE.attack;
    const el = document.createElement('div'); el.className = 'fb-show play'; el.style.setProperty('--tone', tone);
    el.innerHTML = `<div class="face">${faceHTML(group, id, false)}</div><div class="say"><b>${esc(cardName(group, id))}</b>${text ? '<br>' + esc(text) : ''}</div>`;
    document.body.append(el); window.CardStudio?.fit(el); const BL = window.BattleLeather?.on ? window.BattleLeather : null;
    /* a combat card plays as a cut-scene: the card stands at about one third from the left and the camera keeps the pair to its right */
    const s = CINE && group === 'combat' && !r?.self ? { x: cardX(), y: Math.max(70, H / 2 - 190) } : sideSpot(210, 340); el.style.left = s.x + at * 222 + 'px'; el.style.top = s.y + 'px'; /* v98.1680 · an attack: the name band (portrait, name of the move, card) slams in and stays until the blow lands · other cards rest beside the hero panel as before */
    const band = BL && fromEl && group === 'combat' && !r?.self; if (band) { fromEl.style.visibility = 'hidden'; BL.band(el, big || fromEl.getBoundingClientRect(), cardName(group, id), faceFor(FB.hero(st)).full); return { el, done: () => BL.bandOut(SPD()) } }
    if (BL) BL.rest(el, at);   /* v98.1622 · at the left edge, never over the fighters */
    if (fromEl) { const a = fromEl.getBoundingClientRect(), fc = fromEl.querySelector('.face'), reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; fromEl.style.visibility = 'hidden';
      /* v98.1078 · the card flies up out of the hand row to where it is shown big (it used to just appear there: hard to see which hand card was used) */
      if (fc && a.width && !reduced) { el.style.visibility = 'hidden'; el.classList.remove('play'); void el.offsetWidth; const tgt = el.querySelector('.face').getBoundingClientRect(), f = document.createElement('div'); f.className = 'fb-fly fb-fly-up'; f.innerHTML = fc.outerHTML; f.style.left = a.left + 'px'; f.style.top = a.top + 'px'; f.style.width = a.width + 'px'; f.querySelector('.face').style.width = '100%'; f.style.transformOrigin = '0 0'; f.style.transition = 'transform .34s cubic-bezier(.2,.8,.3,1)'; document.body.append(f);
        requestAnimationFrame(() => requestAnimationFrame(() => { f.style.transform = `translate(${tgt.left - a.left}px,${tgt.top - a.top}px) scale(${tgt.width / a.width}) rotate(0deg)` }));
        setTimeout(() => { f.remove(); el.style.visibility = ''; el.classList.add('play') }, 350) } }
    return { el, done: async () => { if (BL) return BL.throwAway(el, hand.querySelector('#fbDiscard'), SPD()); await wait(900); if (!el.isConnected) return; const pile = hand.querySelector('#fbDiscard').getBoundingClientRect(), me = el.getBoundingClientRect(); el.style.setProperty('--tx', (pile.left + pile.width / 2 - me.left - me.width / 2) + 'px'); el.style.setProperty('--ty', (pile.top + pile.height / 2 - me.top - me.height / 2) + 'px'); el.style.setProperty('--rot', (Math.random() * 30 - 15) + 'deg'); el.classList.remove('play'); el.classList.add('out'); await wait(460); el.remove() } };
  }
  /* small copies of hand cards flying somewhere (discard pile) */
  async function flyTo(els, target) {
    const t = target.getBoundingClientRect(), list = [];
    for (const e of els) { const r = e.getBoundingClientRect(), f = document.createElement('div'); f.className = 'fb-fly'; f.innerHTML = e.querySelector('.face').outerHTML; f.style.left = r.left + 'px'; f.style.top = r.top + 'px'; document.body.append(f); e.style.visibility = 'hidden'; list.push({ f, dx: t.left + t.width / 2 - r.left - r.width / 2, dy: t.top + t.height / 2 - r.top - r.height / 2 }) }
    await wait(20); list.forEach((x, i) => setTimeout(() => { x.f.style.transform = `translate(${x.dx}px,${x.dy}px) scale(.55) rotate(${(i % 2 ? 1 : -1) * 12}deg)`; x.f.style.opacity = '.2' }, i * 70));
    await wait(470 + list.length * 70); list.forEach(x => x.f.remove());
  }
  /* new cards come off the draw pile into their slots, one after another, and glow as "ใหม่" */
  async function drawShow(uids) {
    try { window.Sfx?.play('card-fan', { vol: .8 }) } catch (e) { }
    const pile = hand.querySelector('#fbDraw').getBoundingClientRect(), els = uids.map(u => hand.querySelector(`.fb-card[data-uid="${CSS.escape(u)}"]`)).filter(Boolean);
    els.forEach(e => { const r = e.getBoundingClientRect(); e.style.transition = 'none'; e.style.transform = `translate(${pile.left - r.left}px,${pile.top - r.top}px) scale(.6) rotateY(90deg)`; e.style.opacity = '0'; e.classList.add('new') });
    await wait(30);
    for (const e of els) { e.style.transition = 'transform .42s cubic-bezier(.2,1.3,.4,1),opacity .3s'; e.style.transform = ''; e.style.opacity = ''; await wait(110) }
    await wait(450); els.forEach(e => { e.style.transition = '' });
    setTimeout(() => els.forEach(e => e.classList.remove('new')), 2200);
  }
  function toast(t) { if (window.Toast) return window.Toast.show(t, { ms: 1700 }); const d = document.createElement('div'); d.className = 'fb-toast'; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 1700) }
  /* v97.12 · battle opening (B13, first part): the field's name and the win / lose rule come in, the camera looks at the enemy leader,
     then back to the party. Skipped when the arena is only warming up and with reduced motion (CINE off). */
  /* ---------- v98.573 · battle conversations (js/battle-talk.js) ---------- */
  const TALKED = new Set();
  const BOSS_KIND = !SCENE && !Q.get('tut') && TITLE.startsWith('บอส') ? GROUP[0]?.kind || null : null;   /* v98.1021 · a world-map boss fight with no scene of its own → js/battle-talk.js `bosses` */
  const scriptOf = key => (SCENE?.talk?.[key]) || (window.BattleTalk?.scripts?.[TUT]?.[key]) || ((BOSS_KIND || WALK?.boss) && window.BattleTalk?.bosses?.[BOSS_KIND || WALK.boss]?.[key]) || null;
  async function runTalk(lines, focus) {
    if (!lines?.length || !window.BattleTalk || EDIT) return;
    const f = focus && focus.vu !== undefined ? focus : null;
    if (f && CINE) await cinematic(f, f, () => window.BattleTalk.play(lines), { z: 1.35, bars: false, lead: 260, tail: 120 }); else await window.BattleTalk.play(lines);
  }
  async function openingTalk() {
    while (document.getElementById('fbScenePanel')) await wait(120);   /* the rules panel is read first */
    const lines = scriptOf('start') || (SCENE?.intro || []).map(l => ({ who: l.who, text: l.text, emo: l.emo }));
    await runTalk(lines);
  }
  /* once-only reactions in story fights: a friend goes down · the hero is hurt · the enemy side is half gone */
  async function eventTalk() {
    if (!(SCENE || TUT || BOSS_KIND) || !st || st.outcome) return;
    const once = (k, fn) => { if (TALKED.has(k)) return null; const r = fn(); if (r) TALKED.add(k); return r };
    const hero = FB.hero(st), L = [];
    const down = FB.allies(st).find(a => a.hp <= 0 && !TALKED.has('down' + a.key)); if (down) { TALKED.add('down' + down.key); const t = window.PartyTalk?.line(down.key, 'down'); if (t) L.push({ who: down.key, emo: 'worry', text: t }); L.push({ who: 'hero', emo: 'worry', text: 'ล้มไปแล้วหรือ… ไหวไหม? ข้าจะจัดการเอง!' }) }
    once('low', () => { if (hero.hp > 0 && hero.hp <= hero.maxHp * .3) { L.push({ who: 'hero', emo: 'worry', text: 'เจ็บชะมัด… แต่ยังไม่ล้ม' }); return 1 } });
    const mons = FB.monsters(st).filter(m => !m.mystery && !m.prop), tot = mons.reduce((a, m) => a + m.maxHp, 0), cur = mons.reduce((a, m) => a + Math.max(0, m.hp), 0);
    if (!SCENE?.talk?.half && tot && cur <= tot * .5) once('half', () => { const t = scriptOf('half'); if (t) { L.push(...t); return 1 } });
    if (L.length) await runTalk(L, hero);
  }
  async function endTalk() {
    if (!window.BattleTalk || EDIT) return; await wait(700);
    if (st.outcome === 'win' && SCENE && st.units.some(u => u.mystery && u.hp > 0 && !u._rev)) { for (const u of st.units.filter(u => u.mystery && u.hp > 0 && !u._rev)) await mysteryReveal(u, true) }
    const key = st.outcome === 'win' ? 'win' : st.outcome === 'lose' ? 'lose' : null, L = key && scriptOf(key); if (L) await runTalk(L);
  }
  /* the odd goat is Mip in disguise: it cannot die. Beaten (HP 1) it drops the shape, speaks, runs off the street and is gone */
  if (Q.get('dbg') === '1') window.__FB = { get st() { return st }, mysteryCheck: () => mysteryCheck(), eventTalk: () => eventTalk(), endTalk: () => endTalk(), runTalk: (l, f) => runTalk(l, f) };   /* test hook (tools/*) */

  /* v98.1292 · ?sandbox=1 — Editor play-test: the editor page (battleground.html) drives this to spawn monsters / allies / weapons / cards at will, make the hero unkillable, skip or rewind a turn. Never touches the real save (the page also passes nosave) */
  if (Q.get('sandbox') === '1') window.__SANDBOX = (() => { let n = 0, mark0 = null, armed = null;
    const alive = u => u.hp > 0, cellsFree = () => { const b = st.bounds, out = []; for (let u = b.u0; u <= b.u1; u++) for (let v = b.v0; v <= b.v1; v++) if (FB.free(st, u, v)) out.push({ u, v }); return out };
    const place = (u, v) => { if (u != null && v != null && FB.free(st, u, v)) return { u, v }; const f = cellsFree(); if (!f.length) return null; if (u != null) { f.sort((a, b) => Math.hypot(a.u - u, a.v - v) - Math.hypot(b.u - u, b.v - v)); return f[0] } return f[Math.floor(Math.random() * f.length)] };
    const finish = u => { u.vu = u.u + OF(u); u.vv = u.v + OF(u); u.shown = u.hp; u.pose = 'idle'; const o = u.side === 'monster' ? FB.hero(st) : FB.monster(st); u.dir = u.face = o ? dirTo(u, o) : 'SE'; u.frontDir = u.dir; u.guard = 0; if (st.fp) u.fp = st.fp; u.ct = Math.floor(Math.random() * u.speed * 5); st.units.push(u); return u };
    /* key-ok: Esc only disarms the sandbox spawn tool (armed is set by the editor, never in play) */
    addEventListener('keydown', e => { if (e.key === 'Escape' && armed) { armed = null; cv.style.cursor = ''; try { parent.postMessage({ type: 'sandbox-disarm' }, '*') } catch (x) { } } });
    return {
      ready: () => !!(st && TD && FB && st.deck),
      /* performance probe (TODO §46): fps(ms) → {avg,min,low1,frames,gl} · stress(n) = n wolves each carrying every status (burn poison freeze shock weak silence sleep bind) */
      fps(ms = 5000) { return new Promise(res => { const d = []; let last = performance.now(), t0 = last; const f = t => { d.push(t - last); last = t; if (t - t0 < ms) requestAnimationFrame(f); else { const s = d.slice(1).sort((a, b) => a - b), avg = s.reduce((a, b) => a + b, 0) / (s.length || 1), worst = s.slice(Math.floor(s.length * .99)); res({ frames: s.length, avg: +(1000 / avg).toFixed(1), min: +(1000 / (s[s.length - 1] || 1)).toFixed(1), low1: +(1000 / ((worst.reduce((a, b) => a + b, 0) / (worst.length || 1)) || 1)).toFixed(1), gl: !!(window.StatusGL && window.StatusGL.ready()) }) } }; requestAnimationFrame(f) }) },
      stress(n = 12) { let k = 0; for (let i = 0; i < n; i++) { const u = this.spawnMon('wolf', null, null, 50); if (!u) break; k++; u.sts = {}; for (const s of ['burn', 'poison', 'freeze', 'shock', 'weak', 'silence', 'sleep', 'bind']) u.sts[s] = 99 } refresh(); return k },
      /* click-to-place: arm({type:'mon'|'ally', key, mult}) → every click on a free cell spawns there until arm(null) */
      arm(spec) { armed = spec || null; cv.style.cursor = armed ? 'crosshair' : ''; return !!armed },
      get armed() { return armed },
      clickCell(g) { if (!armed) return false; const at = anchorAt(g); let r = null; if (FB.free(st, at.u, at.v)) r = armed.type === 'ally' ? this.spawnAlly(armed.key, at.u, at.v) : this.spawnMon(armed.key, at.u, at.v, armed.mult); try { parent.postMessage({ type: 'sandbox-spawn', ok: !!r, u: at.u, v: at.v }, '*') } catch (e) { } refresh(); return true },
      kinds: () => Object.entries(MON).map(([k, v]) => ({ key: k, name: v.name, hp: v.hp, art: v.artAs || k, img: v.img, code: !!v.code })),
      allyKeys: () => Object.entries(ALLY).filter(([k]) => k !== 'sib').map(([k, v]) => ({ key: k, name: v.name })),
      cardKeys: () => ({ movement: Object.keys(TD.MOVE), combat: Object.keys(TD.COMBAT) }),
      cardList: () => [...Object.entries(TD.MOVE).map(([id, c]) => ({ id, name: c.name || id, group: 'movement' })), ...Object.entries(TD.COMBAT).map(([id, c]) => ({ id, name: c.name || id, group: 'combat' }))],
      deckInfo: () => ({ movement: { hand: st.deck.movement.hand.length, draw: st.deck.movement.draw.length, discard: st.deck.movement.discard.length }, combat: { hand: st.deck.combat.hand.length, draw: st.deck.combat.draw.length, discard: st.deck.combat.discard.length } }),
      spawnMon(kind, u, v, mult) { const T = MON[kind], at = T && place(u, v); if (!at) return null; const m = +mult || 1;
        return finish({ id: 'sbm' + (++n), side: 'monster', ai: true, kind, name: T.name, hp: Math.round(T.hp * m), maxHp: Math.round(T.hp * m), atk: T.atk, def: 0, move: T.move, range: T.range || 1, iq: T.iq || 0, shove: !!T.shove, el: T.el, fly: !!T.fly, passive: !!T.passive, evoGroup: T.evoGroup || null, speed: Math.max(5, Math.min(10, Math.round(5 + (T.move || 3)))), ...at }) },
      spawnAlly(key, u, v) { const A = ALLY[key], at = A && place(u, v); if (!at) return null;
        return finish({ id: 'sba' + (++n), side: 'hero', ai: true, key, kind: 'ally', name: A.name, hp: A.hp, maxHp: A.hp, atk: A.atk, level: 1, def: A.def || 0, armor: A.def || 0, move: A.move, range: A.range, fx: A.fx, healer: !!A.healer, order: 'charge', weapon: ALLYW[key] || NPCW[window.VillageLife?.P?.[key]?.look?.weapon], speed: { bram: 6, luna: 7, kier: 8, mil: 9 }[key] || 8, ...at }) },
      /* v98.1539 · bot / recording: play one combat card at a target (the same path as a click: FB.playCombat → heroAction) · let a unit attack another (unitAttack) */
      async step(u, v) { if (busy) return 'busy'; await heroMove({ u, v }); const h = FB.hero(st); return h.u === u && h.v === v ? 'ok' : 'no' },
      async play(id, targetId) { if (busy) return 'busy'; const h = FB.hero(st); h.stamina = Math.max(h.stamina, 100); if (targetId) st.target = targetId; this.giveCard(id, 'hand'); const i = st.deck.combat.hand.findIndex(c => c.id === id && /-sb/.test(c.uid)); const before = FB.look(st), r = FB.playCombat(st, i); if (!r.ok) return r.reason; cover(before, r); busy = true; try { await heroAction(r); if (r.echo) await echoShow(r.echo); if (r.cared) await playSteps(r.cared); } finally { uncover(); busy = false } refresh(); return 'ok' },
      async strike(aId, tId, dmg = 6) { const a = st.units.find(u => u.id === aId), t = st.units.find(u => u.id === tId); if (!a || !t || busy) return 'no'; const d = Math.min(t.hp, dmg); t.hp -= d; busy = true; try { await unitAttack(a, t, { damage: d, notes: [], crit: false }) } finally { busy = false; a.pose = 'idle'; t.pose = 'idle' } refresh(); return 'ok' },
      /* v98.1547 · make a monster change into its next form now (recording / checks): the same path as in a fight (FB.evolveNow → playSteps) */
      async evolve(id) { const u = st.units.find(x => x.id === id), E = u && EVOLVE[u.kind], N = E && MON[E[0]]; if (!N || busy) return 'no'; u.evo = { kind: E[0], tier: E[1], line: N.el, name: N.name, hp: N.hp, atk: N.atk, move: N.move, iq: N.iq || 0, shove: !!N.shove, el: N.el, fly: !!N.fly, passive: !!N.passive, range: N.range || 1 }; const steps = FB.stepList(st), before = FB.look(st); FB.evolveNow(st, u, steps); cover(before); busy = true; try { await playSteps0(steps) } finally { busy = false } refresh(); return 'ok' },
      /* v98.1548 · one effect on a unit, as the battle plays it (recording / checks) */
      fx(kind, toId, fromId, o = {}) { const t = st.units.find(u => u.id === toId), a = st.units.find(u => u.id === fromId) || t; if (!t) return false; if (o.pose) a.pose = o.pose; fx(kind, t, a, o); if (kind !== 'heal' || a === t) impact(t, kind, kind === 'heal' || kind === 'shield' ? false : { from: a }); return true },
      /* v98.1655 · the ready-made events of the check (js/battle-presets.js): walk(id, u, v, speed) = straight to a cell, no rule asked · clash([[from, to, damage], …], gap) = blows that fall together, gap ms apart · fell(id) */
      async walk(id, u, v, speed = 2.4) { const x = st.units.find(q => q.id === id); if (!x || x.hp <= 0) return 'no'; const from = { u: x.u, v: x.v }; x.u = u; x.v = v; x.pose = 'idle'; await walkAnim(x, [from, { u, v }], speed); x.walking = false; x.face = x.frontDir = x.dir; return 'ok' },
      async clash(list, gap = 100) { if (busy) return 'busy'; busy = true; try { await Promise.all(list.map(async ([aId, tId, dmg = 6], i) => { await wait(i * gap); const a = st.units.find(q => q.id === aId), t = st.units.find(q => q.id === tId); if (!a || !t || a.hp <= 0 || t.hp <= 0) return; const d = Math.min(t.hp, dmg); t.hp -= d; await unitAttack(a, t, { damage: Math.min(d, 12), notes: [], crit: false }); if (a.hp > 0) a.pose = 'idle'; if (t.hp > 0) t.pose = 'idle' })) } finally { busy = false } refresh(); return 'ok' },
      /* v98.1720 · what the SCREEN shows of a unit right now, and what the rules already know (tools/e2e-battle-timing.cjs) */
      seen(id) { const u = st.units.find(q => q.id === id), look = () => ({ hp: u.hp, stamina: u.stamina, guard: u.guard | 0, sts: Object.keys(u.sts || {}).concat(u.stun ? 'stun' : [], u.slowed ? 'shock' : []).sort().join() }); return u && { real: look(), shown: withHeld(look), pose: u.pose, walking: !!u.walking, flash: u.flashUntil || 0, t: now() } },
      fell(id) { const x = st.units.find(q => q.id === id); if (x && x.hp > 0) { x.hp = x.shown = 0; x.pose = 'hit'; x.deadAt = now(); refresh() } return !!x },
      /* v98.1562 · a companion's own skill, and a boss's great skill, through the real turn code (recording / checks) */
      async skill(id, targetId) { const a = st.units.find(u => u.id === id); if (!a || busy) return 'no'; a.cd = a.cdL = 0; st.spent = 0; st.turn = 'hero'; if (targetId) st.target = targetId; const why = FB.skillBlock(st, a); if (why) return why; await allySkillAct(id); return 'ok' },
      async boss(id, turn = 0) { const u = st.units.find(x => x.id === id); if (!u || busy) return 'no'; u.bossT = 2 + 3 * turn; /* v98.1643 · turn: which of its specials */ const steps = FB.stepList(st), before = FB.look(st); if (!FB.bossTurn(st, u, steps)) return 'no skill fits'; cover(before); busy = true; try { await playSteps(steps) } finally { busy = false } refresh(); return steps.map(s => s.type + ':' + (s.fx || '')).join() },
      /* v98.1643 · a unit gathers its blow (the light at the hand / tip / mouth), no strike follows (recording / checks) */
      async charge(id, ms = 900) { const u = st.units.find(x => x.id === id); if (!u) return 'no'; await (u.side === 'monster' ? monsterCharge : chargeAttack)(u, ms); u.pose = 'idle'; return 'ok' },
      /* v98.1643 · the battle animation check (js/battle-check.js) — probe(on): note how every weapon is drawn · look(id): that note + what the unit is doing · aim(ids, z): keep the camera on these units · pose(id, pose, dir) */
      probe(on) { const seen = new WeakMap(); PROBE = on ? { cam: null, body(img, x, y) {
        let d = seen.get(img); if (!d) { try { const c = document.createElement('canvas'); c.width = c.height = 96; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(img, 0, 0, 96, 96); d = q.getImageData(0, 0, 96, 96).data } catch (e) { return null } seen.set(img, d) }
        for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const X = Math.round(x * 96) + i, Y = Math.round(y * 96) + j; if (X >= 0 && Y >= 0 && X < 96 && Y < 96 && d[(Y * 96 + X) * 4 + 3] > 90) return true } return false } } : null; return !!on },
      aim(ids, z) { if (PROBE) PROBE.cam = ids ? { on: ids.map(id => st.units.find(u => u.id === id)).filter(Boolean), z: z || baseZoom() } : null },
      look(id) { const u = st.units.find(x => x.id === id); if (!u) return null; const t = now(); return { pose: u.pose, dir: u.dir, hp: u.hp, walking: !!u.walking, wp: u._wp || null, fx: effects.filter(e => e.by === u && t < e.start + e.duration).length, charging: glows.some(x => x.by === u && x.charge && t < x.t0 + x.dur), palm: !!u._palm, src: u._src } },
      running: () => { const t = now(); return effects.some(e => t < e.start + e.duration) || st.units.some(u => holding(u) || u._act || u.walking) },
      pose(id, pose, dir) { const u = st.units.find(x => x.id === id); if (!u) return; if (PROBE) PROBE.walk = null; u.walking = false; if (pose === 'walk') { if (PROBE) PROBE.walk = u; pose = 'idle' } u.idle0 = null; u._keep = null; u._act = pose === 'victory' ? { kind: 'victory' } : null; if (u._act) pose = 'idle'; u.face = u.dir = u.frontDir = dir; if (pose === 'down') u.hp = 0; else { u.hp = u.shown = u.maxHp; u.deadAt = 0 } u.pose = pose },
      status(id, k) { const u = st.units.find(x => x.id === id); if (u) { u.sts = k ? { [k]: 99 } : {}; refresh() } return !!u },
      evolves: () => Object.keys(EVOLVE), state: () => st,
      screen: id => { const u = st.units.find(x => x.id === id); return u ? screenOf(u) : null },
      setWeapon(w) { const h = FB.hero(st); h.weapon = w; h.weaponArt = null; h.offhand = null; FB.applyWeapon?.(st); refresh(); return h.weapon },
      setOffhand(o) { const h = FB.hero(st); h.offhand = window.OffHand?.valid(o) ? o : null; refresh(); return h.offhand },   /* v98.1673 · { hold, wk, art } */
      /* dest: 'hand' (now) · 'top' (drawn next) · 'deck' (shuffled into the draw pile) */
      giveCard(id, dest = 'hand') { const g = TD.MOVE[id] ? 'movement' : TD.COMBAT[id] ? 'combat' : null; if (!g) return false; const d = st.deck[g], c = { id, uid: id + '-sb' + (++n), used: false }; if (dest === 'hand') d.hand.push(c); else if (dest === 'top') d.draw.push(c); else d.draw.splice(Math.floor(Math.random() * (d.draw.length + 1)), 0, c); refresh(); return true },
      god(on) { for (const u of st.units) if (u.side === 'hero') u.immortal = !!on; st.sbGod = !!on; return !!on },
      heal() { for (const u of st.units) if (u.side === 'hero') { u.hp = u.maxHp; u.stamina = 100 } },
      killFoes() { for (const u of FB.monsters(st)) u.hp = 0 },
      clear() { const keep = st.units.filter(u => u.side === 'hero'); st.units.length = 0; st.units.push(...keep); st.outcome = null; refresh() },
      mark() { const raw = JSON.parse(JSON.stringify(st, (k, v) => (k[0] === '_' || k === 'arena' || k === 'drawn' || k === 'cur' || k === 'active') ? undefined : v)); raw.active = st.active && st.active.id; mark0 = raw; return true },
      skip() { if (st.outcome) st.outcome = null; this.mark(); try { FB.endTurnCT ? FB.endTurnCT(st) : FB.endTurn(st) } catch (e) { return e.message } refresh(); return 'ok' },
      units: () => st.units.filter(alive).map(u => ({ id: u.id, side: u.side, name: u.name, hp: u.hp, maxHp: u.maxHp, u: u.u, v: u.v, key: u.key, atk: u.atk, armor: u.armor || 0, lines: u.lines })),
      rewind() { const sn = mark0; if (!sn) return false; const cur = new Map(st.units.map(u => [u.id, u])), out = sn.units.map(su => { const c = cur.get(su.id); if (c) { for (const k of Object.keys(c)) if (!(k in su) && k[0] !== '_') delete c[k]; Object.assign(c, JSON.parse(JSON.stringify(su))); return c } return JSON.parse(JSON.stringify(su)) }); st.units.length = 0; st.units.push(...out);
        for (const k of Object.keys(sn)) if (!['units', 'active', 'deck', 'arena', 'drawn', 'cur'].includes(k)) st[k] = JSON.parse(JSON.stringify(sn[k])); if (sn.deck) Object.assign(st.deck, JSON.parse(JSON.stringify(sn.deck))); st.active = st.units.find(u => u.id === sn.active) || st.units[0]; st.drawn = []; st.cur = sn.cur ? st.units.find(u => u.id === sn.cur && u.hp > 0) || null : null; if (st.turn === 'ally' && !st.cur) st.turn = 'hero';
        for (const u of st.units) { u.vu = u.u + OF(u); u.vv = u.v + OF(u); u.shown = u.hp; u.walking = false; u._act = null; if (['windup', 'strike', 'cast', 'guard', 'hit'].includes(u.pose)) u.pose = 'idle' } st.outcome = null; busy = false; refresh(); return true }
    } })();  let mysteryBusy = false;
  async function mysteryCheck() {
    if (mysteryBusy || !st) return; const u = st.units.find(x => x.mystery && !x._rev && x.hp <= 1 && x.hp < x.maxHp); if (!u) return;
    mysteryBusy = true; try { await mysteryReveal(u, false) } finally { mysteryBusy = false }
  }
  async function mysteryReveal(u, soft) {
    await camTo(u, 120);   /* v98.1702 · the disguise falls in the middle of the screen, and the camera follows the run */
    u._rev = true; u.immortal = false; u.pose = 'idle'; u.mipForm = true; u.shown = 0; sfx('cast', .5); screenFlash('159,216,255', .35, 420);
    glows.push({ u: u.vu, v: u.vv, col: '159,216,255', r: UNIT * 1.8, t0: now(), dur: 1100 }); floatText(u, '✦', '#9fd8ff', false, true); hudSync();
    await wait(500); await runTalk((SCENE?.talk && (soft ? SCENE.talk.soft : SCENE.talk.reveal)) || [], u);
    /* run away from the hero along the nearest empty line, then fade */
    const h = FB.hero(st), du = Math.sign(u.u - h.u) || 1, dv = Math.sign(u.v - h.v) || -1, far = SCENE ? SCENE.R + 3 : 9;
    const to = Math.abs(u.u - h.u) >= Math.abs(u.v - h.v) ? { u: du * far, v: u.v } : { u: u.u, v: dv * far };
    u.dir = dirTo(u, to); u.walking = true; setTimeout(() => { u.deadAt = now() }, 450);
    await walkAnim(u, [{ u: u.u, v: u.v }, to], 7.5, 'run'); u.walking = false; lookU = null;
    u.hp = 0; try { FB.checkOutcome(st) } catch (e) { }
    refresh(); hudSync();
  }
  async function battleIntro() {
    const d = document.createElement('div'); d.id = 'fbIntro';
    d.innerHTML = `<small>${esc(({ forest: 'ป่า', grass: 'ทุ่งหญ้า', hills: 'เนินเขา', swamp: 'บึง', snow: 'ทุ่งหิมะ', sand: 'หาดทราย', ash: 'ทุ่งเถ้า', stone: 'ลานดินหิน', highland: 'เขาสูง' })[Q.get('biome')] || 'สนามรบ')}${Q.get('night') === '1' ? ' · กลางคืน' : ''}</small><b>${esc(TITLE || FB.monster(st)?.name || 'การต่อสู้')}</b><span>${esc(goalLine())}</span>`;
    document.body.append(d); sfx('cast', .3);
    const m = FB.monsters(st).find(u => u.hp > 0); if (m) await cinematic(m, m, () => wait(1900), { z: 1.45, lead: 260, tail: 160 }); else await wait(2000);
    /* v97.22 · show where the exits / the banner are before the first turn */
    const gc = st.obj?.cells; if (gc?.length) { const at = { vu: gc.reduce((a, c) => a + c.u, 0) / gc.length + .5, vv: gc.reduce((a, c) => a + c.v, 0) / gc.length + .5 }; d.querySelector('b').textContent = SCENE?.beat ? 'จุดบอกจังหวะ' : SCENE?.ward ? 'ข้างเปลคนไข้' : SCENE?.marks ? (SCENE.marks.held ? 'ลูน่า' : SCENE.marks.words.spot ? SCENE.marks.words.spot : SCENE.marks.keep ? 'เชือกของนาเดีย' : 'จุดของวงจร') : ['escape', 'escort'].includes(st.obj.type) ? 'ทางออก' : 'จุดที่ต้องป้องกัน'; await cinematic(at, at, () => wait(1500), { z: 1.3, lead: 260, tail: 160 }) }
    d.classList.add('out'); setTimeout(() => d.remove(), 600);
  }
  /* ---------- v98.1635 · placing the team before a hard random fight (approved by the user 24 Dec 2026) ----------
     Only on a tactic field with the most advantage for the monsters (edge 3): the player sees every foe first, then moves the party about inside the gold cells
     round the start. Click a friend, click a cell (an occupied one swaps them), then the button. Auto play skips it. */
  let deploy = null;
  function deployZone() {
    const h = FB.hero(st), foes = FB.monsters(st), team = [h, ...FB.allies(st).filter(a => a.hp > 0)], out = [];
    for (const [key, k] of cells) { if (k === 'blocked') continue; const [u, v] = key.split(',').map(Number), c = { u, v }; if (st.flee?.cells?.some(f => f.u === u && f.v === v)) continue;
      if (team.some(t => t.u === u && t.v === v) || Math.min(...team.map(t => FB.dist(t, c))) <= 2 && foes.every(m => FB.dist(m, c) >= 6) && FB.lv(st, u, v) === FB.lv(st, h.u, h.v)) out.push(c) }
    return out }
  function deployClick(wp) {
    const g0 = inv(wp.x, wp.y), at = { u: Math.floor(g0.u), v: Math.floor(g0.v) }, who = deploy.team.find(t => t.u === at.u && t.v === at.v), inZone = deploy.cells.some(c => c.u === at.u && c.v === at.v);
    const put = (t, c) => { t.u = c.u; t.v = c.v; t.vu = t.u + OF(t); t.vv = t.v + OF(t); t.idle0 = { u: t.u, v: t.v, face: t.face } };
    if (!deploy.pick) { if (who) { deploy.pick = who; pickU = who; sfx('cast', .15); say2() } return }
    if (who === deploy.pick) { deploy.pick = null; say2(); return }
    if (!inZone && !who) { toast('วางได้เฉพาะช่องสีทอง'); return }
    const from = { u: deploy.pick.u, v: deploy.pick.v }; if (who) put(who, from); put(deploy.pick, at); deploy.pick = null; pickU = null; sfx('cast', .15); say2() }
  const say2 = () => { const p = document.querySelector('#fbDeploy p'); if (p) p.textContent = deploy.pick ? 'ย้าย ' + deploy.pick.name + ' ไปช่องสีทองช่องไหน' : 'คลิกคนในทีม แล้วคลิกช่องสีทองที่จะให้ยืน' };
  function deployStage() {
    return new Promise(done => {
      deploy = { team: [FB.hero(st), ...FB.allies(st).filter(a => a.hp > 0)], cells: deployZone(), pick: null };
      const d = document.createElement('div'); d.id = 'fbDeploy'; d.style.cssText = 'position:fixed;left:50%;top:128px;transform:translateX(-50%);z-index:70;width:min(520px,90vw);padding:12px 18px;border-radius:14px;background:linear-gradient(#2a2234f2,#171320f2);border:2px solid #b49a5a;color:#f2e6c8;text-align:center;font-family:AgThai,system-ui,sans-serif;box-shadow:0 12px 40px #000a';
      d.innerHTML = `<style>#tipCard{display:none!important}</style><b style="font-size:17px;color:#ffd98a">จัดตำแหน่งทีม · ${esc(TF.name)}</b><div style="font-size:13.5px;margin:4px 0;color:#d8cba8">${esc(TF.hint)}</div><p style="font-size:14px;margin:6px 0 10px"></p><button style="padding:7px 24px;border-radius:10px;border:2px solid #d8b46a;background:#c28a2c;color:#fff;font:700 15px AgThai,system-ui,sans-serif;cursor:pointer">เริ่มสู้</button>`;
      document.body.append(d); say2(); d.querySelector('button').onclick = () => { d.remove(); deploy = null; pickU = null; done() } }) }
  async function startTurnShow(first) {
    if (first) {
      busy = true; hudSync();
      await arenaVisible;
      while (document.getElementById('fbScenePanel')) await wait(100);
      busy = false;
      if (FB.monsters(st).some(m => FB.habitOf(st, m))) window.Tips?.once('b_habit', 'นิสัยศัตรู', ['ศัตรูแต่ละชนิดสู้คนละแบบ ชี้ที่ตัวมันเพื่ออ่านนิสัยและวิธีแก้ทาง', 'แก้ถูกทางแล้วมันจะเปิดช่อง โดนตีแรงขึ้น ' + Math.round(FB.TUNE.open * 100 - 100) + '% จนถึงเทิร์นของมัน', 'อ่านทางได้ครึ่งกลุ่มแล้วชนะ ได้เงิน +25% และ EXP +20%']);   /* v98.1804 · 1814 */
    }
    walks = []; pend = null; lookU = null; camBack();
    if (first && CINE && Q.get('warm') !== '1' && !st.introDone) { st.introDone = true; busy = true; hudSync(); try { if (window.FieldR19?.grand && LIVE()?.sweep) { bars(true); try { await LIVE().sweep(window.FieldR19.auto ? 2000 : 4200) } finally { bars(false) } } await battleIntro() } finally { busy = false } }
    if (first && Q.get('warm') !== '1' && Q.get('resume') !== '1') { busy = true; hudSync(); try { await openingTalk() } finally { busy = false } }   /* v98.573 · the opening conversation (Disgaea-style window over the field) */
    if (first && TF?.edge === 3 && !auto && !TUT && !st.placed && Q.get('warm') !== '1' && Q.get('resume') !== '1') { st.placed = 1; busy = true; hudSync(); try { await deployStage() } finally { busy = false } }
    if (first) { const al = FB.allies(st).filter(a => a.hp > 0), cold = al.find(a => a.dark?.cold); if (cold) sayB = { unit: cold, text: ({ kier: 'บอกมาว่าตัวไหน ไม่ต้องบอกว่าทำไม' })[cold.key] || 'ข้างหลังข้าพอแล้ว ข้างหน้าไม่ใช่เรื่องของข้า', t0: now(), until: now() + 3600 };   /* v98.1796 · Bram from −6 on */ else if (al.length) say(al[Math.floor(Math.random() * al.length)], 'start') }
    if (first && !TUT && Q.get('warm') !== '1') battleTip();   /* v97.93 · C10: one new rule per battle, the first few battles after the prologue */
    if (!first) { busy = true; try { await mysteryCheck(); await eventTalk() } finally { busy = false } }
    if (first && st.turn === 'ally' && st.cur && !st.outcome) { refresh(); enterAlly(); return }   /* v98.1461 · resumed on a companion's turn: hand that companion back to the player */
    refresh(); const fresh = (st.drawn || []).filter(u => !seenUids.has(u) || !first); st.drawn.forEach(u => seenUids.add(u));
    toast(first ? 'BATTLE START · DRAW' : `TURN ${st.turns} · DRAW ${fresh.length}`);
    if (fresh.length) { busy = true; hudSync(); try { await drawShow(fresh) } finally { busy = false } refresh() }
    if (auto) autoTurn();
  }
  /* v97 Auto: the planner in flat-battle picks each step, the normal handlers animate it */
  async function autoTurn() {
    if (autoRun) return; autoRun = true;
    try {
      for (let i = 0; i < 14 && auto && !busy && st.turn === 'hero' && !st.outcome; i++) {
        const p = FB.autoPlan(st); if (p.type === 'end') break; await wait(380); if (!auto || busy) break;
        if (p.type === 'walk') await heroMove(p.to);
        else { const b = hand?.querySelector(`.fb-card[data-group="${p.type === 'combat' ? 'combat' : 'movement'}"][data-i="${p.index}"]`); if (!b) break; await cardClick(b) }
        await wait(200);
      }
    } finally { autoRun = false }
    if (auto && !busy && st.turn === 'hero' && !st.outcome) await endHeroTurn();
  }
  /* v98.354 · the first two fights (goat, pumpkin) teach the battle system: no Auto, for the leader or for the friends */
  /* v98.1473 · the developer window's autoplay (js/dev-window.js · TownBattle.dev.auto) may use Auto in the tutorial fights too */
  let devAuto = false;
  const noAuto = () => !devAuto && (['goat', 'pumpkin'].includes(Q.get('tut')) || Q.get('noauto') === '1');
  function setAuto(on) { if (on && noAuto()) { flash('บทฝึกต่อสู้ · ยังใช้ Auto ไม่ได้ ลองเล่นเองก่อน'); return } auto = on; hudSync(); if (on && !busy && st.turn === 'hero' && !st.outcome) autoTurn() }

  /* ---------- v98.1006 · spend a crystal: +15 stamina, or draw a fresh hand (replaces discarding cards) ---------- */
  async function crystalAct(kind) {
    if (!st || busy || st.outcome || st.turn !== 'hero') return;
    const r = kind === 'draw' ? FB.redrawHand(st) : FB.crystalStamina(st);
    if (!r.ok) { flash(r.reason); return }
    sfx('cast', .3); if (kind === 'draw') { floatText(FB.hero(st), 'สลับไพ่ใหม่', '#bfe8ff'); pend = null } else floatText(FB.hero(st), 'STAMINA +' + r.stamina, '#ffe08a');
    refresh();
  }

  /* ---------- playing cards ---------- */
  /* v98.1007 · the companion (sib) scolds the first wrong-element card, then refuses every later one (pumpkin quest only: loan.noBad) */
  const SCOLD_FIRST = [{ who: 'sib', emo: 'angry', text: '{callhero}! ฮิลด้าสอนแล้วไม่ใช่เหรอ ธาตุแพ้ทางตีไปก็เสียแรงเปล่า ๆ' }, { who: 'sib', emo: 'worry', text: 'ครั้งนี้ผ่านไป แต่คราวหน้าข้าไม่ให้ใช้ไพ่แพ้ทางอีกแล้วนะ' }];
  const SCOLD_NO = [{ who: 'sib', emo: 'angry', text: 'หยุดก่อน! ไพ่ใบนั้นแพ้ทางมัน ฮิลด้าสอนแล้วนะ — เลือกไพ่ธาตุที่ชนะทางสิ' }];
  /* one or two move cards at once: they open side by side and the walking points are there at once → true when all of them were played */
  function playMoves(uids) {
    const h = FB.hero(st), cards = uids.map(uid => st.deck.movement.hand.find(c => c.uid === uid)); if (!cards.length || cards.includes(undefined)) return false;
    const shows = cards.map((c, n) => showPlay('movement', c.id, cardLine('movement', c.id), handBtn('movement', c.uid), n)); let move = 0, why = '';
    cards.forEach((c, n) => { const r = why ? null : FB.playMove(st, st.deck.movement.hand.findIndex(x => x.uid === c.uid)); if (r?.ok) { move += r.move; if (r.step) { if (r.step.say) floatText(h, r.step.say, '#ffe08a', true); for (const x of r.step.ultHeal || []) { floatText(x.unit, '+' + x.n, '#7fe08a'); x.unit.shown = x.unit.hp } } shows[n].done() } else { why ||= r.reason; shows[n].el.remove() } });
    if (move) { h.pose = 'idle'; sfx('cast', .35); floatText(h, 'MOVE +' + move, '#9fd4ff', true) }
    if (why) flash(why); refresh(); return !why;
  }
  async function cardClick(b) {
    if (!st || st.turn !== 'hero') return;
    const group = b.dataset.group, i = +b.dataset.i, id = b.dataset.id, why = cardBlock(group, i);
    if (why) { flash(why); return }
    if (group === 'movement') { playMoves([b.dataset.uid]); return }
    const show = showPlay(group, id, cardLine(group, id), b), before = FB.look(st), r = FB.playCombat(st, i); cover(before, r);
    if (!r.ok && r.scold) {   /* v98.1007 · wrong-element card after the first time: the companion refuses, nothing is spent */
      uncover(); show.el.remove(); window.BattleLeather?.clear(); b.style.visibility = ''; busy = true; hudSync(); try { await runTalk(SCOLD_NO, FB.hero(st)) } finally { busy = false } refresh(); flash(r.reason); return }
    if (!r.ok) { uncover(); show.el.remove(); window.BattleLeather?.clear(); b.style.visibility = ''; flash(r.reason); return }
    STAT.cards[id] = (STAT.cards[id] || 0) + 1;
    busy = true; hudSync(); if (!r.self) walks = []; pend = null; markAuto();
    show.done();   /* runs by itself: the card is read, or the name band leaves, while the action plays */
    try { await heroAction(r); if (r.echo) await echoShow(r.echo); if (r.cared) await playSteps(r.cared); if (r.scoldFirst) await runTalk(SCOLD_FIRST, FB.hero(st)) } finally { uncover(); busy = false }
    refresh();
    if (st.outcome) finish();
  }
  async function chargeAttack(unit, duration = 560, up = '') {
    unit.pose = up && window.MonsterArt?.resolveClip?.(unit.artKind || unit.evoShow || unit.kind, unit.dir, up) ? up : 'windup';
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) glows.push({ by: unit, u: unit.vu, v: unit.vv, col: isBlackFire(unit) ? '150,80,255' : '255,210,110', r: UNIT * 1.2, charge: true, t0: now(), dur: duration });
    await wait(reduced ? Math.min(220, duration) : duration);
  }
  /* v98.1643 · THE WEAPON STAYS OUT UNTIL THE MOVE IS OVER (user 25 Dec 2026: "hit ปุปเก็บอาวุธเลย ดูแปลกๆ"). The turn goes on as before, but the fighter keeps the last picture of the blow — weapon in hand —
     until the effects he started have run out (at least 450 ms); drawUnit shows it. A step, a hit, a new action or a fall ends it at once. since = when the action began (effects a healer lays on others carry no sender). */
  function settle(u, since = Infinity) {
    if (u.side === 'hero' && u.hp > 0 && !u.walking && !st.outcome && ['strike', 'guard'].includes(u.pose)) {
      const t = now(); let until = t + 450; for (const e of effects) if (e.by === u || !e.by && e.start >= since) until = Math.max(until, e.start + e.duration);
      u._keep = { pose: u.pose, dir: u.dir, act: ['cast', 'heal'].includes(u._act?.kind) ? { ...u._act } : null, until: Math.min(until, t + 4500) };
      const bk = u.pose === 'strike' && !u._keep.act && window.HeroAttacks?.backMs?.(u.key === 'sib' || u === FB.hero(st) ? heroLookOf(u) : u.key || '', u.weapon || ALLYW[u.key], u.atkStyle, u.dir); if (bk) { u._keep.ret = u._keep.until; u._keep.until += bk }   /* v98.1809 · the drawn way back to the stance */
    }
    u.pose = 'idle';
  }
  const holding = u => { const H = u._keep; if (H && (now() >= H.until || u.hp <= 0 || u.walking || u._act || u.pose && u.pose !== 'idle')) u._keep = null; return u._keep || null };
  /* v98.958 · a monster's attack reads idle → CHARGE (windup held, body trembles and squats, a gold ring fills) → strike: every monster attack now has that visible build-up
     (650 ms · 800 ms when it is a full cut-scene hit · 900 ms for a boss or a hit of 20+), never shorter than the monster's own windup clip. */
  const isBlackFire = u => u?.side === 'monster' && u.kind === 'byrexael';   /* v98.1603 · the black dragon breathes black fire: js/vfx-gl.js blackFire */
  async function monsterCharge(u, duration) {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; u.pose = 'windup';
    if (!reduced) { u._chg = { t0: now(), dur: duration }; glows.push({ by: u, u: u.vu, v: u.vv, col: isBlackFire(u) ? '150,80,255' : '255,190,90', r: UNIT * 1.2, charge: true, t0: now(), dur: duration }) }
    try { await wait(reduced ? Math.min(220, duration) : duration) } finally { u._chg = null }
  }
  /* v98.1720 · wait on the GAME clock (it stands still during a hit stop, as the effects do) */
  async function until(t) { while (now() < t) await wait(Math.max(8, t - now())) }
  /* the others a blow reaches: each one's effect leaves early enough to touch at first + n × gap → [game time each one is hit] */
  function spread(kind, list, from, first, gap, o) {
    return list.map((u, n) => { if (!u) return first + n * gap; const lead = fxHit(kind, u, from, o), at = Math.max(now() + lead, first + n * gap); until(at - lead).then(() => fx(kind, u, from, o)); return at });
  }
  /* v98.1806 · "เรียกมิล": he plays the lead's card once more */
  async function echoShow(steps) { const u = steps[0].unit; sayB = { unit: u, text: 'แบบนี้ใช่ไหม', t0: now(), until: now() + 1800 }; await playSteps(steps); if (st.outcome) { victoryView(); banner('VICTORY!', 'win'); setTimeout(() => sfx('victory'), 400); await wait(1100) } }
  async function heroAction(r) {
    const h = FB.hero(st), m = r.target || FB.monster(st), jl = !r.item && jobOfCard(h, r.card); if (jl) h._crest = { id: jl, t0: now(), last: now() + 500 }; h._far = !r.leap && !!m && m !== h && FB.dist(h, m) > (h.weapon === 'spear' ? 2 : 1); h.atkStyle = TD?.STYLE?.[r.card] || null;   /* v98.1330 · slash / thrust pose from the card */
    if (r.self) { camBack();
      const drink = r.item && ['potion','bigPotion','elixir','tonic'].includes(r.card);
      if(drink) h._act={kind:'drink'};
      try {
      h.pose = r.guard ? 'guard' : 'idle'; const T0 = now(), got = fx(r.fx, h, h, { color: r.heal ? '#7fe08a' : '#f4d36a' }) || 0; if (r.card === 'climb') fx('climbUp', h); if (r.card === 'perch') fx('perchFlag', h);
      for (const u of r.aura || []) if (u !== h) fx(r.fx, u, u, { color: '#7fe08a' }); if (r.baton) fx('shield', r.baton.unit, r.baton.unit, {});
      await until(T0 + Math.max(260, got)); impact(h, r.fx, false); h.flashUntil = 0; uncover();   /* v98.1720 · the light has reached him: now the HP, the guard and the signs change */
      if (r.heal) { STAT.healed.hero = (STAT.healed.hero || 0) + r.heal; floatText(h, '+' + r.heal, '#7fe08a') } if (r.guard) floatText(h, 'GUARD ' + r.guard, '#9cc8ff'); if (r.restore) floatText(h, 'STAMINA +' + r.restore, '#ffe08a'); if (r.cured?.length) floatText(h, 'CURED', '#c8f0ff'); if (r.evade) floatText(h, 'EVADE READY', '#bfe8ff'); if (r.counter) floatText(h, 'COUNTER READY', '#ffd9a0'); if (r.ambush) floatText(h, 'AMBUSH ×1.6', '#d9b8ff'); if (r.ambushed) floatText(h, 'ซุ่ม ×' + r.ambushed, '#ffe08a', true); for (const u of r.shared || []) floatText(u, 'แบ่งให้', '#7fe08a', true); if (r.warded) for (const u of r.warded) floatText(u, 'EVADE READY', '#bfe8ff'); if (r.mirror) floatText(h, 'MIRROR', '#d8e8ff'); if (r.focus) floatText(h, 'FOCUS ×' + r.focus, '#ffe9a0'); if (r.tower) floatText(h, 'WATCHTOWER', '#ffe9a0'); if (r.covers) { fx('shield', r.covers, r.covers, {}); floatText(r.covers, 'COVERED', '#9cc8ff') } if (r.flowFull) floatText(h, 'READY', '#ffe08a', true); if (r.baton) { floatText(r.baton.unit, 'GUARD 8 · ×1.3', '#9cc8ff') }
      if (r.aura) for (const u of r.aura) if (u !== h) u.shown = u.hp; for (const u of r.doused || []) floatText(u, 'DOUSED', '#9fe0ff', true); if (r.switched) floatText(h, 'STAMINA +' + r.switched, '#ffe08a'); if (r.trait) floatText(h, r.trait.join(' · '), '#fff0b8', true); if (r.brace) floatText(h, 'STAND FIRM', '#ffd9a0', true); if (r.ran) { const u = r.ran.unit; if (r.ran.path.length) await walkAnim(u, r.ran.path); fx('shield', u, u, {}); floatText(u, 'GUARD ' + r.ran.guard, '#9cc8ff'); sayB = { unit: u, text: r.ran.unit.key === 'sigrid' ? r.ran.path.length ? 'หันหลังมาทางข้า' : 'ข้ายืนอยู่แล้ว' : r.ran.path.length ? 'มาแล้ว' : 'ข้าอยู่นี่', t0: now(), until: now() + 2200 } }
      if (r.shotBy) { const d = r.shotBy, u = d.unit; sayB = { unit: u, text: u.key === 'luna' ? 'หน้านี้ข้าคั่นไว้แล้ว' : u.key === 'olwen' ? 'หนึ่ง สอง... ตรงนั้น' : d.stun || u.key === 'berg' ? 'อยู่ตรงนั้นแหละ' : 'เห็นแล้ว', t0: now(), until: now() + 1800 }; await shotShow(u, d, !!st.outcome, null, u.key === 'luna' ? 'ice' : u.key === 'olwen' ? 'fire' : 'arrow'); if (d.near) for (const x of d.near) { const o = x.target; impact(o, 'fire', { big: true, from: u, kill: !!st.outcome && o.hp <= 0 }); o.hitUntil = now() + 440; floatText(o, '−' + x.damage, '#ffc08a', false, true); o.shown = o.hp; if (o.hp <= 0) o.deadAt = now() + 380; reveal(o); hudSync(); await wait(90) } if (d.stun) floatText(d.target, 'หยุด 1 ตา', '#ffe0a0', true); if (st.outcome) { victoryView(); banner('VICTORY!', 'win'); setTimeout(() => sfx('victory'), 400); await wait(1100) } }   /* v98.1801 */
      if (r.penned) { const u = r.penned; sayB = { unit: u, text: 'หน้านี้ว่างอยู่พอดี เอาเลย', t0: now(), until: now() + 2000 }; glows.push({ u: u.vu, v: u.vv, col: '255,214,120', r: UNIT * 1.5, t0: now(), dur: 900 }); floatText(u, 'ใบถัดไปออกซ้ำ', '#ffe9a0', true); await wait(420) }   /* v98.1806 */
      if (r.mended) { const d = r.mended, u = d.unit; sayB = { unit: u, text: 'อยู่นิ่ง ๆ ข้าจับไว้แล้ว', t0: now(), until: now() + 1800 }; u.dir = dirTo(u, h); u.pose = 'guard'; await wait(healPose(u) || 200); STAT.healed[statId(u)] = (STAT.healed[statId(u)] || 0) + d.heal; floatText(h, '+' + d.heal, '#7fe08a'); if (d.cured) floatText(h, 'หาย' + (FB.STATUS[d.cured]?.name || 'สถานะร้าย'), '#c8f0ff', true); u.pose = 'idle' }   /* v98.1805 */
      if (r.stabbed) { const d = r.stabbed, u = d.unit; sayB = { unit: u, text: 'อยู่ตรงนี้มาตั้งนานแล้ว', t0: now(), until: now() + 1800 }; await wayShow(u, d, !!st.outcome); if (st.outcome) { victoryView(); banner('VICTORY!', 'win'); setTimeout(() => sfx('victory'), 400); await wait(1100) } }   /* v98.1803 */
      if (r.dashed) { const d = r.dashed, u = d.unit; sayB = { unit: u, text: 'ไปก่อนละ', t0: now(), until: now() + 1800 }; await dashShow(u, d, !!st.outcome && !d.more); if (d.more) await playSteps(d.more); if (st.outcome) { victoryView(); banner('VICTORY!', 'win'); setTimeout(() => sfx('victory'), 400); await wait(1100) } }
      if (r.called) { const u = r.called; glows.push({ u: u.vu, v: u.vv, col: '255,214,120', r: UNIT * 1.8, t0: now(), dur: 900 }); floatText(u, u.name + ' กลับมาแล้ว', '#ffe08a', true); sayB = { unit: u, text: ({ kier: 'ยังเก็บมันไว้อีกหรือ … เอ้า ตัวไหนก่อน', sigrid: 'กองนี้ยังไม่มีเจ้าของ … ข้าคิดค่าจ้างสามรอบ', ren: 'เก็บไว้จริงด้วย … ดอกนี้ข้าไม่พลาดหรอก', berg: 'เสียงสั้นหนึ่งครั้ง ข้าก็มา', luna: 'แผ่นนั้นเส้นเบี้ยวนะ … แต่ข้าอ่านออก', orla: 'ผ้าผืนนั้นยังสะอาดอยู่ ดีแล้ว … ใครเจ็บบ้าง', mil: 'หน้านั้นข้าสะกดชื่อเจ้าผิดนะ … มา ข้าแก้ให้' })[u.key] || 'ได้ยินเสียงนกหวีด ข้าก็มา', t0: now(), until: now() + 3000 } }
      for (const x of r.hits || []) { fx('sword', h, x.target); floatText(x.target, '−' + x.damage, '#ffd0a0'); x.target.shown = x.target.hp } for (const x of r.statuses || []) floatText(x.unit, (FB.STATUS[x.kind]?.icon || '') + ' ' + (FB.STATUS[x.kind]?.name || ''), '#ffe08a', true); for (const x of r.ultHeal || []) { floatText(x.unit, '+' + x.n, '#7fe08a'); x.unit.shown = x.unit.hp }   /* v98.1795 · what the second and third class card add to an ultimate */
      h.shown = h.hp; hudSync(); await wait(520); h.pose = 'idle'; return;
      } finally { if(drink && h._act?.kind==='drink')h._act=null }
    }
    const last = !r.echo && !FB.monsters(st).some(u => u.hp > 0), kill = last, heavy = r.big > 1 || r.hits.reduce((a, x) => a + x.damage, 0) >= 20;
    /* v98.1539 / v98.1720 · the rules already took the HP: the targets LOOK unhurt until the blow lands (cover). What comes AFTER the blow (a crash, a fall, a throw) is counted apart, so the bar loses it — and the one it kills drops — only then */
    const late = new Map(), owe = u => late.get(u) || 0, add = (u, d) => { if (u && d) late.set(u, owe(u) + d) }, bu = r.bump && (r.bump.unit || m);
    for (const s of r.echo || []) add(s.target, s.damage);   /* v98.1806 · Mil's blow comes after */
    if (r.bump) add(bu, r.bump.damage); if (r.fall) add(m, r.fall.damage); if (r.thrown) add(m, r.thrown.fall); if (r.lunge) add(r.lunge.target, r.lunge.damage);
    const hits = r.hits.filter(x => !(r.bounce && x.target === r.bounce.unit && x.notes?.[0] === 'โดนชนกระดอน')), crash = r.hits.find(x => !hits.includes(x)); if (crash) add(crash.target, crash.damage);
    const pay = (u, d) => { late.set(u, Math.max(0, owe(u) - d)); u.shown = u.hp + owe(u); reveal(u); if (u.hp <= 0 && !owe(u) && !u.deadAt && u.side === 'monster') u.deadAt = now() + 380; hudSync() };
    if (!CV) holdHp(r.hits.map(x => x.target || m));
    h.dir = dirTo(h, m); h.pose = 'windup'; h._act = FB.isSpell?.(r.card) ? { kind: 'cast', frame: 1, card: r.card } : null;   /* v98.1720 · he draws back the moment the card opens, while the camera closes in */
    await cinemaIf(heavy || last || r.hits.some(x => x.crit || x.down || x.dead || (x.hp ?? 1) <= 0), h, m, async () => {
      if (r.leap) { const from = { vu: h.vu, vv: h.vv }; h.pose = 'windup'; await wait(160); const at = { vu: r.leap.to.u + OF(h), vv: r.leap.to.v + OF(h), _mh: h._mh }; if (window.SigGL?.ready('diveTrail')) { fx('diveTrail', at, from); await leapAnim(h, r.leap.to) } else { await leapAnim(h, r.leap.to); fx('diveTrail', m, from) } shake(9, 260) }
      h.dir = dirTo(h, m); h.pose = 'windup'; h._act = FB.isSpell?.(r.card) ? { kind: 'cast', frame: 1, card: r.card } : null; if (cine) { cine.z += .18; cine.speed = 4 } if (heavy) await chargeAttack(h, 560); else await wait(280);
      const PH = profOf(h); { h.pose = 'strike'; if (h._act) h._act.frame = 2; sfx(PH?.sfx || 'swing'); if (cine) cine.speed = 9; roll(dirSign(h, m) * (heavy ? 2.2 : 1.3) * (PH ? PH.roll / 1.4 : 1)); if (PH?.shake) shake(PH.shake, 140) }
      /* v98.1539 · ONE contact moment: a weapon blow lands when the swing / thrust reaches the target (profile strikeMs, the moment the strike picture shows the blade out),
         so its effect starts early enough to touch on that same ms; a spell / item lands when its own picture arrives. The flash, the number, the HP bar and the fall all wait for it —
         before, the number came at a fixed 45 % of the effect (up to 320 ms): after the swing for a blade, BEFORE the bolt arrived for a slow spell. */
      const lv = FB.spellLevel?.(r.card, r.item), fxo = { scale: r.big, level: lv, color: r.fx === 'arcane' ? '#b49ae8' : '#7cc5db' }, blade = !h._act && !r.item && PH && KFX_MELEE.has(r.fx) && r.card !== 'rockfall';
      if (blade) await wait(Math.max(0, PH.strikeMs - fxHit(r.fx, m, h, fxo)));
      const hitIn = r.card === 'rockfall' && !window.VfxKit?.timingOf?.('earth', 3)?.shake ? fx('rockfall', m) : fx(r.fx, m, h, r.card === 'rockfall' ? { ...fxo, drop: true } : fxo);
      const T0 = now(), GAP = hits.length > 1 ? 260 : 220, land = spread(r.fx, hits.map(x => x.splash && x.notes?.[0] !== 'ปล่อยท่า' ? x.target : null), h, T0 + hitIn, GAP, { scale: .8, level: 1 });
      let let0 = false; const letLoose = async at => { if (let0 || !r.released) return; let0 = true; glows.push({ u: h.vu, v: h.vv, col: '255,214,120', r: UNIT * 1.6, t0: now(), dur: 620 }); floatText(h, r.released.text, '#ffe08a', false, true); await wait(260); if (r.flowPulled) await Promise.all(r.flowPulled.map(p => walkAnim(p.unit, [{ u: p.from.u + OFF - .5, v: p.from.v + OFF - .5 }, { u: p.unit.u, v: p.unit.v }], 6, true))); const T = now() + fx(r.released.fx, at || h, h, { scale: 1.2, level: 3 }); await until(T) };   /* v98.1803 · CLASS FLOW lets go: its name over him first, then its own effect */
      for (const [n, x] of hits.entries()) {
        if (x.notes?.[0] === 'ปล่อยท่า') await letLoose(x.target);
        const tu = x.target || m, lastHit = n === hits.length - 1, done = !hits.slice(n + 1).some(y => (y.target || m) === tu), down = done && tu.hp + owe(tu) <= 0, fin = kill && lastHit && down;
        if (x.by) { x.by.dir = dirTo(x.by, tu); x.by.pose = 'strike'; sfx('swing'); until(Math.max(now(), land[n]) + 420).then(() => { if (x.by.pose === 'strike') settle(x.by) }) }   /* a friend who joins in strikes first, then the number */
        await until(x.by ? Math.max(land[n], now() + 110) : land[n]);
        tally(h, tu, x, done && tu.hp <= 0); if (r.item) { const A0 = statId(h); STAT.itemDmg[A0] = (STAT.itemDmg[A0] || 0) + Math.max(0, x.damage | 0) }   /* v98.1467 · §37: attack-item damage counted per fighter */
        impact(tu, r.fx, { big: heavy, crit: x.crit, kill: fin || down, from: h, great: lv >= 5 }); tu.hitUntil = now() + 460;
        if (fin) { hitStop(380); if (cine) cine.z = 2.3; shake(20, 600) } else if (down) { hitStop(240); shake(14, 420) } else if (x.crit) { hitStop(210); shake(17, 460) } else { hitStop(heavy ? 140 : 100); shake(heavy ? 13 : 8, heavy ? 380 : 280) }
        if (down) tu.deadAt = now() + 380;
        floatText(tu, '−' + x.damage, x.crit ? '#ffe14d' : heavy ? '#ffd27a' : '#ff9a8a', false, heavy || x.crit, { crit: x.crit }); if (x.notes?.[0] !== 'ปล่อยท่า') floatNotes(tu, x.notes);
        tu.shown = Math.max(tu.hp + owe(tu), tu.shown - x.damage); revealGround(); if (done) { reveal(tu); if (tu === bu && CV) CV.units.get(tu).stun = 0 } if (fin && CV) CV.outcome = st.outcome; hudSync(); if (lastHit) await wait(220);
      }
      await letLoose(null);
      for (const x of hits) (x.target || m).shown = (x.target || m).hp + owe(x.target || m); h.shown = h.hp + (r.thorns || 0); reveal(h); for (const x of r.ultHeal || []) { floatText(x.unit, '+' + x.n, '#7fe08a'); x.unit.shown = x.unit.hp } hudSync(); if (r.guard) floatText(h, 'GUARD ' + r.guard, '#9cc8ff', true);
      if (r.moved) { const from = { u: m.vu - .5, v: m.vv - .5 }; shake(6, 200); await walkAnim(m, [from, { u: m.u, v: m.v }], 5, r.bump ? 'bump' : r.fall ? 'fall' : true) }
      if (r.status) floatText(r.status.unit, (FB.STATUS[r.status.kind]?.icon || '') + ' ' + (FB.STATUS[r.status.kind]?.name || ''), '#ffe08a', true);
      for (const u of r.cured || []) floatText(u, 'พิษหาย', '#7fe08a', true); for (const x of r.statuses || []) floatText(x.unit, (FB.STATUS[x.kind]?.icon || '') + ' ' + (FB.STATUS[x.kind]?.name || ''), '#ffe08a', true);
      if (r.bump) { shake(11, 320); fx('fallDust', bu); floatText(bu, 'ชน −' + r.bump.damage, '#ffb08a', false, true); floatText(bu, '💫 สตันท์', '#ffe08a', true); pay(bu, r.bump.damage) }   /* v98.1166 · pushed into an obstacle */
      if (r.fall) { shake(12, 380); fx('fallDust', m); floatText(m, 'FALL −' + r.fall.damage, '#ffb08a', false, true); pay(m, r.fall.damage) }
      /* v98.1321 · the new card effects (rounds B–E): who else got moved / hit, and the hero's own repositioning */
      const slide = (u, from, to) => walkAnim(u, [{ u: from.u + OFF - .5, v: from.v + OFF - .5 }, { u: to.u, v: to.v }], 5, true);
      if (r.bounce) { fx('fallDust', r.bounce.unit); tally(h, r.bounce.unit, crash || r.bounce, r.bounce.unit.hp <= 0); r.bounce.unit.hitUntil = now() + 460; floatText(r.bounce.unit, 'BOUNCE −' + r.bounce.damage, '#ffb08a', false, true); pay(r.bounce.unit, r.bounce.damage) }
      if (r.pulled?.length) { shake(5, 240); await Promise.all(r.pulled.map(p => slide(p.unit, p.from, p.unit))) }
      for (const u of r.doused || []) { reveal(u); floatText(u, 'DOUSED', '#9fe0ff', true) }
      if (r.swap) { shake(6, 220); await Promise.all([slide(h, r.swap.hero.from, r.swap.hero.to), slide(m, r.swap.target.from, r.swap.target.to)]); floatText(m, 'SWAP', '#cfe4ff', true) }
      if (r.thrown) { shake(10, 320); await slide(m, r.thrown.from, r.thrown.to); fx('fallDust', m); if (r.thrown.fall) floatText(m, 'FALL −' + r.thrown.fall, '#ffb08a', false, true); pay(m, r.thrown.fall || 0) }
      if (r.counter) floatText(h, 'COUNTER READY', '#ffd9a0'); if (r.focus) floatText(h, 'FOCUS ×' + r.focus, '#ffe9a0'); if (r.evade) floatText(h, 'EVADE READY', '#bfe8ff'); if (r.switched) floatText(h, 'STAMINA +' + r.switched, '#ffe08a'); if (r.trait) floatText(h, r.trait.join(' · '), '#fff0b8', true);
      if (r.retreat) await slide(h, r.retreat.from, r.retreat.to);
      if (r.flowPushed) { shake(7, 260); await Promise.all(r.flowPushed.map(p => slide(p.unit, p.from, p.unit))) }
      if (r.vanish) { fx('dark', h, h, { level: 1 }); await wait(160); await slide(h, r.vanish.from, r.vanish.to); h.dir = dirTo(h, m) }
      if (r.flowBack) await slide(h, r.flowBack.from, r.flowBack.to);
      if (r.lunge) { const L = r.lunge, o = L.target; if (L.moved) { h.pose = 'windup'; await slide(h, L.from, L.to) } h.dir = dirTo(h, o); h.pose = 'strike'; sfx('swing'); await wait(fx('sword', o, h, { level: 2 })); impact(o, 'sword', { big: true, from: h }); tally(h, o, L, o.hp <= 0); o.hitUntil = now() + 420; floatText(o, '−' + L.damage, '#ffd27a', false, true); pay(o, L.damage); await wait(240) }
      if (r.field) floatText(h, 'ได้เปรียบสนาม', '#9fe8ff', true); if (r.ambushed) floatText(h, 'ซุ่ม ×' + r.ambushed, '#ffe08a', true); if (r.hobbled && r.hobbled.hp > 0) floatText(r.hobbled, 'เดินช้าลง', '#ffe08a', true); if (r.refund) floatText(h, 'CRYSTAL +1', '#9fe8ff', true); if (r.flowFull) floatText(h, 'READY', '#ffe08a', true); hudSync();   /* v98.1802 */
      if (r.marked) floatText(r.marked.unit, '✦ MARK ×' + r.marked.n, '#ffe9a0', true);
      if (r.rooted) floatText(m, 'ROOTED', '#c8f5a0', true);
      if (r.thorns) { floatText(h, 'THORNS −' + r.thorns, '#ff9a8a', false, true); h.hitUntil = now() + 300; h.shown = h.hp; hudSync() }
      if (kill) { h.pose = 'idle'; h._act = { kind: 'victory' }; victoryView(); banner('VICTORY!', 'win'); setTimeout(() => sfx('victory'), 400); await wait(1100) } else { await wait(260); settle(h); h._act = null } h.pose = 'idle';   /* v98.1544 · the casting pose stays to the end: clearing it first showed the old strike picture for a quarter second */
    }, { z: heavy ? 1.95 : 1.75, lead: r.leap || !heavy ? 160 : 60 });
  }
  /* effect text is English; the log keeps the Thai notes */
  /* dive: an arc through the air to the cell next to the target */
  function leapAnim(u, to) {
    return new Promise(res => { const f = { u: u.vu, v: u.vv }, t1 = { u: to.u + OF(u), v: to.v + OF(u) }, t0 = now(), dur = 380; u.dir = dirTo({ u: f.u, v: f.v }, { u: t1.u, v: t1.v });
      const tick = () => { const e = Math.min(1, (now() - t0) / dur); u.vu = f.u + (t1.u - f.u) * e; u.vv = f.v + (t1.v - f.v) * e; u.lift = Math.sin(e * Math.PI) * 46; if (e < 1) requestAnimationFrame(tick); else { u.lift = 0; res() } }; tick() });
  }
  /* v98.1566 · dodge: a quick step away, a beat, and back to the same cell (it used to jump there and back in one frame) */
  function dodgeAnim(u, du, dv) {
    return new Promise(res => { const o = { u: u.vu, v: u.vv }, t0 = now(), OUT = 130, HOLD = 130, BACK = 220;
      const tick = () => { const e = now() - t0, b = Math.min(1, Math.max(0, (e - OUT - HOLD) / BACK)), k = e < OUT ? 1 - Math.pow(1 - e / OUT, 3) : 1 - b * b * (3 - 2 * b);
        u.vu = o.u + du * k; u.vv = o.v + dv * k; u.lift = e < OUT ? Math.sin(Math.PI * e / OUT) * 9 : 0; if (b < 1) requestAnimationFrame(tick); else { u.vu = o.u; u.vv = o.v; u.lift = 0; res() } }; tick() });
  }
  const dirSign = (a, b) => (project(b.vu, b.vv).x >= project(a.vu, a.vv).x ? 1 : -1);
  /* hit: white flash on the sprite + a light pool on the ground at the target */
  const FXCOL = { fire: '255,140,60', ice: '150,220,255', lightning: '190,210,255', arcane: '200,160,255', nature: '170,230,90', chaos: '240,110,190', holy: '255,236,165', dark: '170,110,255', heal: '140,255,160', shield: '170,210,255', wind: '200,255,220', earth: '230,190,120', parry: '255,240,190', sigLightM: '255,232,160', sigHeavyM: '255,190,90', sigLightF: '170,190,255', sigHeavyF: '190,165,255' };
  /* one hit landing: sprite flash, light pool, spark burst, knock-back, zoom punch, speed lines, white frame on big hits */
  function impact(u, kind, o = {}) {
    if (typeof o === 'boolean') o = { big: o };
    const big = o.big || o.crit || o.kill, black = kind === 'fire' && isBlackFire(o.from), col = black ? '150,70,255' : FXCOL[kind] || '255,230,170';
    const offensive = !!o.from && kind !== 'heal' && kind !== 'shield' && kind !== 'parry';
    const enhanced = offensive && window.BattleVFX?.impactReady();
    if (enhanced) { const tier = BattleVFX.impactTier(o); fx('impactCore', u, o.from, { of: kind, tier, duration: BattleVFX.impactSpec(tier).duration, reducedMotion: !CINE }) }
    if (kind === 'fire' && offensive) smokeUp(u, 750);   /* v98.635 · fire hit → smoke wisps */
    u.flashUntil = now() + (big ? 190 : 120);
    if (window.FieldMotes && LIVE() && CINE) window.FieldImpact?.stir?.(u, col, o.kill ? 1.7 : big ? 1.35 : .9);   /* v98.1738 · the air round the blow (js/field-motes.js) */
    if (offensive && TINT[kind] && u.hp > 0) u.tint = { k: black ? 'blackfire' : kind, t0: now() };   /* v98.1209 · element tint (fire red · water/ice blue · lightning white) */
    glows.push({ u: u.vu, v: u.vv, col, r: UNIT * (enhanced ? .65 : big ? 1.8 : 1.2), t0: now(), dur: big ? 620 : 420 });
    if (o.sound !== false) { hitSound(kind, { big, crit: o.crit, kill: o.kill }); if (KFX_MELEE.has(kind) || kind === 'arrow') { const n = o.kill ? .8 : o.crit ? .62 : big ? .42 : 0; if (n) window.Sfx?.strike?.('steel', 0, n, 1.06 - .16 * n) } }   /* v98.1656 · a heavy, critical or last blow of a weapon carries the weight of steel */
    if (kind === 'heal' || kind === 'shield' && !o.from) return;
    if (!enhanced && CINE) burst(u, col, big ? 30 : 16, o.from, big);
    if (o.from && CINE) knock(u, o.from, big ? 16 : 9);
    if (!CINE) return;
    zoomPunch(big ? .24 : .12);
    /* v98.1680 · speed lines only where they mean something (user, 26 Dec 2026): a great skill = the full burst · a critical or a knock-out = a few thin ones · an ordinary hit = none. One set at a time, only at the blow */
    const great = o.great || /^sigHeavy/.test(kind); if ((great || o.crit || o.kill) && !speed.length) lines(u, great ? 520 : 380, !great);
    if (big && !enhanced) screenFlash('255,255,255', o.crit || o.kill ? .6 : .35, 150);
  }
  let glows = [], parts = [], speed = [], flashes = [];
  function burst(u, col, n, from, big) {
    const p = project(u.vu, u.vv), cy = p.y - UNIT * .75, base = from ? Math.atan2(cy - project(from.vu, from.vv).y + UNIT * .75, p.x - project(from.vu, from.vv).x) : -Math.PI / 2;
    for (let i = 0; i < n; i++) {
      const spark = i % 3 !== 2, an = base + (Math.random() - .5) * (spark ? 1.9 : 2.6), sp = (spark ? 420 : 220) * (.5 + Math.random()) * (big ? 1.35 : 1);
      parts.push({ of: u, x: p.x, y: cy, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - (spark ? 40 : 160), t0: now(), life: spark ? 260 + Math.random() * 200 : 520 + Math.random() * 300, col: spark ? '255,245,215' : col, spark, size: spark ? 2 + Math.random() * 1.5 : 2.5 + Math.random() * 3 });
    }
  }
  function knock(u, from, px) { const a = project(from.vu, from.vv), b = project(u.vu, u.vv), d = Math.hypot(b.x - a.x, b.y - a.y) || 1; u.kb = { x: (b.x - a.x) / d * px, y: (b.y - a.y) / d * px * .6, t0: now() } }
  function kbOff(u, t) { const k = u.kb; if (!k) return { x: 0, y: 0 }; const e = (t - k.t0) / 300; if (e >= 1) { u.kb = null; return { x: 0, y: 0 } } const f = e < .2 ? e / .2 : 1 - (e - .2) / .8; return { x: k.x * f, y: k.y * f } }
  function zoomPunch(a) { cam.z += a }
  function lines(u, ms, thin) { speed.push({ u, t0: now(), dur: ms, thin }) }
  function screenFlash(col, a, ms) { flashes.push({ col, a, t0: performance.now(), dur: ms }) }
  function banner(text, cls = '') { if (!CINE && cls !== 'win') return; const d = document.createElement('div'); d.className = 'fb-banner ' + cls; d.innerHTML = `<span>${esc(text)}</span>`; document.body.append(d); setTimeout(() => d.remove(), cls === 'win' ? 2600 : 1100) }
  async function heroMove(to) {
    const h0 = FB.actor(st), from = { u: h0.u, v: h0.v }, face = h0.face, dir = h0.dir;
    const mv = FB.move(st, to); if (!mv.ok) { flash(st.mp > 0 ? mv.reason : 'ใช้ไพ่เดินก่อน'); return }
    camBack(); walks.push({ from, face, dir, cost: mv.cost }); coachState.moved = true;
    busy = true; hudSync(); try { await walkAnim(h0, mv.path) } finally { busy = false } refresh(); if (st.outcome) finish();   /* v98.1643 · a step can be the answer (sc.touch: the raft) */
  }
  /* any AI attack (monster on hero/companion, companion on monster). Full cut-scene when the hero is hit, on crits, knock-outs and bosses;
     a quick push-in without bars otherwise so a big fight keeps moving */
  async function unitAttack(a, t, s) {
    a._far = FB.dist(a, t) > ((a.weapon || ALLYW[a.key]) === 'spear' ? 2 : 1); a.dir = dirTo(a, t); const M = window.MonsterArt, isMon = a.side === 'monster', fxk = isMon ? (MON[a.kind]?.fx || 'sword') : (a.fx || 'sword');
    const strikePose = isMon && a.kind === 'pumpkinBoss' && FB.dist(a, t) > 1 ? 'cast' : 'strike';
    const tw = isMon ? M?.timing?.(a.kind, a.dir, 'windup') : null, ts = isMon ? M?.timing?.(a.kind, a.dir, strikePose) : null;
    const S = s.after, late = (s.knock?.bump || 0) + (s.fall?.damage || 0), hpT = hpAfter(t, S), hpA = hpAfter(a, S), lose = Math.max(0, hpT) + late, isHero = t === FB.hero(st), down = lose <= 0, wins = (down || s.swept) && (S ? S.outcome : st.outcome) === 'win', guarded = s.notes.some(n => n.startsWith('ป้องกัน')), full = isHero || s.crit || down || a.boss; tally(a, t, s, hpT <= 0); if (!CV) holdHp([t, ...(s.counter ? [a] : []), ...(s.swept || []).map(x => x.target)]);
    await cinemaIf(s.crit || s.damage >= 20 || a.boss || (down && isHero), a, t, async () => {
      a.pose = 'windup'; if (cine) { cine.z += .12; cine.speed = 4 } if (isMon) await monsterCharge(a, Math.max(a.boss || s.damage >= 20 ? 900 : full ? 800 : 650, tw?.duration || 0)); else if (a.boss || s.damage >= 20) await chargeAttack(a, Math.max(560, Math.min(900, tw?.duration || 0))); else await wait(full ? 300 : 200);
      const PA = profOf(a); { a._hitAt = isMon ? Math.min(600, ts?.impactMs ?? 160) : 0; a.pose = strikePose; sfx(PA?.sfx || 'swing'); if (cine) cine.speed = 9; if (full) { roll(dirSign(a, t) * (PA ? PA.roll : 1.4)); if (PA?.shake) shake(PA.shake, 140) } }
      /* v98.1539 · contact = the monster clip's impact frame / the companion's swing reaching out (profile strikeMs) · the effect starts early enough to touch on that ms, the hit lands with it */
      const contact = isMon ? Math.min(600, ts?.impactMs ?? 160) : (PA?.strikeMs ?? 110), fxKind = guarded ? 'parry' : fxk, fxo = { color: isMon ? '#ffb36a' : '#9fd4ff', level: a.boss ? 4 : s.damage >= 14 ? 3 : a.maxHp <= 26 ? 1 : 2 }, lead = s.evaded ? 0 : fxHit(fxKind, t, a, fxo);
      await wait(Math.max(0, contact - lead - (s.evaded ? 90 : 0)));   /* v98.1566 · the dodge starts just before the blow arrives */
      if (s.evaded) { const len = Math.hypot(t.vu - a.vu, t.vv - a.vv) || 1, away = dodgeAnim(t, (t.vu - a.vu) / len * .38, (t.vv - a.vv) / len * .38); fx('wind', t, a, { level: 1 }); sfx('swing'); floatText(t, 'MISS', '#bfe8ff', false, true); await away; reveal(t, S); if (s.reflected) { floatText(a, '−' + s.reflected, '#ffd27a', false, true); a.hitUntil = now() + 420; a.shown = hpA; reveal(a, S); hudSync(); if (hpA <= 0) a.deadAt = now() + 300; await wait(260) } settle(a); return }
      fx(fxKind, t, a, fxo); await wait(lead); impact(t, fxKind, { big: s.crit || s.damage >= 12, crit: s.crit, kill: down && (isHero || wins), from: a });
      if (isHero && s.damage && CINE) screenFlash('255,30,20', s.crit || down ? .38 : .22, 320);
      t.pose = guarded ? 'guard' : 'hit'; t.hitUntil = now() + 420;
      if (down) { hitStop(isHero ? 380 : 240); shake(isHero ? 20 : 13, 500); if (t.side === 'monster') t.deadAt = now() + 380 } else if (s.crit) { hitStop(200); shake(16, 440) } else { hitStop(s.damage ? (full ? 110 : 80) : 60); shake(s.damage ? (full ? 10 : 6) : 4, 260) }
      floatText(t, s.damage ? '−' + s.damage : 'BLOCKED', s.damage ? (isMon ? '#ff9a8a' : '#ffe0a0') : '#9cc8ff', false, s.damage >= 12, { crit: s.crit }); floatNotes(t, late ? s.notes.filter(x => !/^(ผลักตก|กระเด็นชน)/.test(x)) : s.notes);
      for (const x of s.swept || []) { const o = x.target, ox = hpAfter(o, S); tally(a, o, x, ox <= 0); fx(fxk, o, a, { ...fxo, level: 2 }); impact(o, fxk, { from: a, kill: ox <= 0 && wins }); o.hitUntil = now() + 420; floatText(o, x.damage ? '−' + x.damage : 'MISS', '#ffe0a0', false, true); o.shown = ox; if (ox <= 0) o.deadAt = now() + 380; else o.pose = 'hit'; reveal(o, S) } if (s.swept) floatText(a, 'หมาป่าตัวสุดท้าย', '#cfe6ff', true);   /* v98.1799 */
      if (s.notes.took) { const k = s.notes.took, w = k.unit; fx('parry', w, a, { level: 2 }); w.pose = 'guard'; w.hitUntil = now() + 420; w.shown = Math.max(0, w.shown - k.damage); reveal(w, S); floatText(w, '−' + k.damage, '#ff9a8a', false, true); if (w.hp <= 0) floatText(w, 'DOWN', '#ff8a7a', true) }   /* v98.1779 */
      if (s.notes.braced) { a.hitUntil = now() + 420; fx('parry', a, t, { level: 2 }); floatText(a, '−' + s.notes.braced, '#ffd27a', false, true); floatText(a, '🎯 เปิดช่อง', '#ffe08a', true); if (hpA <= 0) a.deadAt = now() + 380 }   /* v98.1804 · the charge met a raised guard */
      if (down && t.side === 'hero' && !isHero) floatText(t, 'DOWN', '#ff8a7a', true);
      t.shown = lose; reveal(t, S); if (s.knock?.bump && CV) CV.units.get(t).stun = 0; revealGround(S); a.shown = hpA + (s.counter || 0); if (down && CV && S) CV.outcome = S.outcome; hudSync();
      await wait(full ? Math.max(300, Math.min(900, (ts?.duration || 500) - (ts?.impactMs ?? 160))) : 260);
      if (s.counter) { tally(t, a, { damage: s.counter, notes: [] }, hpA <= 0); t._far = a._far; t._hitAt = 60; t.dir = dirTo(t, a); t.pose = 'windup'; await wait(150); t.pose = 'strike'; sfx('swing'); await wait(Math.max(0, (profOf(t)?.strikeMs ?? 110) - fxHit('sword', a, t, {}))); await wait(fx('sword', a, t, {})); impact(a, 'sword', { from: t, big: true }); a.hitUntil = now() + 420; hitStop(120); shake(10, 300); floatText(a, '−' + s.counter, '#ffd27a', false, true); floatText(a, 'COUNTER', '#ffd9a0', true); a.shown = hpA; reveal(a, S); hudSync(); if (hpA <= 0) a.deadAt = now() + 300; await wait(420) }
      const land = d => { t.shown = Math.max(0, t.shown - d); reveal(t, S); if (t.shown <= 0 && t.side === 'monster') t.deadAt = now() + 380; hudSync() };
      if (s.knock && lose > 0) { shake(s.knock.bump ? 11 : 6, 260); await walkAnim(t, [{ u: s.knock.from.u + OFF - .5, v: s.knock.from.v + OFF - .5 }, { u: t.u, v: t.v }], 6, s.knock.bump ? 'bump' : true); if (s.knock.bump) { fx('fallDust', t); floatText(t, 'ชน −' + s.knock.bump, '#ffb08a', false, true); floatText(t, '💫 สตันท์', '#ffe08a', true) } land(s.knock.bump || 0) }   /* v98.1323 */
      if (s.fall) { shake(12, 380); await walkAnim(t, [s.fall.from, { u: t.u, v: t.v }], 6, 'fall'); fx('fallDust', t); floatText(t, 'FALL −' + s.fall.damage, '#ff9a8a', false, true); land(s.fall.damage) }   /* v94: knocked off a ledge */
      for (const x of s.swept || []) if (hpAfter(x.target, S) > 0) x.target.pose = 'idle'; settle(a); if (hpT > 0) { if (s.counter) settle(t); t.pose = 'idle' }
    }, full ? { z: 1.7 } : { z: 1.4, bars: false, lead: 170, tail: 90 });
    await mysteryCheck();
  }
  /* companion signature skill, ordered by the player */
  async function allySkillAct(id, sk) {
    if (busy || !st || st.turn !== 'hero') return;
    const before = FB.look(st), r = FB.allySkill(st, id, sk); if (!r.ok) { flash(r.reason); return }
    cover(before); busy = true; hudSync(); handSync(); try { await playSkill(r); if (r.cared) await playSteps(r.cared); if (r.more) await playSteps(r.more) } finally { uncover(); busy = false }
    refresh(); if (st.outcome) finish();
  }
  /* v98.1798 · Kier runs in and strikes on arrival (his dark move, the card "เรียกเคียร์") */
  async function dashShow(a, d, last, col) {
    const t = d.target; if (!CV) holdHp([t]); a.dir = dirTo(a, t); if (d.path.length > 1) { fx('wind', a, a, { level: 1 }); await walkAnim(a, d.path, 13) }
    a.dir = dirTo(a, t); a.pose = 'windup'; await wait(150); a.pose = 'strike'; sfx('swing'); const o = { level: 4, color: col || '#9fd4ff', scale: 1.2 }, lead = fxHit('sword', t, a, o); await wait(Math.max(0, (profOf(a)?.strikeMs ?? 110) - lead)); fx('sword', t, a, o); await wait(lead);
    const down = t.hp <= 0; impact(t, 'sword', { big: true, from: a, kill: down && last }); t.hitUntil = now() + 440; hitStop(down ? 220 : 120); shake(down ? 13 : 9, 360); floatText(t, '−' + d.damage, col ? '#ffb0a0' : '#ffe0a0', false, true); t.shown = t.hp; if (down) t.deadAt = now() + 380; reveal(t); hudSync(); await wait(240); settle(a) }
  /* v98.1803 · Nadia is gone from where she stood and comes out behind the foe */
  async function wayShow(a, d, last, col) {
    const t = d.target; if (!CV) holdHp([t]); const puff = () => glows.push({ u: a.vu, v: a.vv, col: '70,50,110', r: UNIT * 1.6, t0: now(), dur: 700 });
    puff(); a.gone = now(); await wait(240); a.vu = d.to.u + OFF; a.vv = d.to.v + OFF; a.dir = dirTo(a, t); a.gone = 0; puff(); a.pose = 'windup'; await wait(240); a.pose = 'strike'; sfx('swing'); const o = { level: 4, color: col || '#b9a0ff', scale: 1.2 }, lead = fxHit('knife', t, a, o); await wait(Math.max(0, (profOf(a)?.strikeMs ?? 110) - lead)); fx('knife', t, a, o); await wait(lead);
    const down = t.hp <= 0; impact(t, 'knife', { big: true, from: a, kill: down && last }); t.hitUntil = now() + 440; hitStop(down ? 220 : 120); shake(down ? 13 : 9, 360); floatText(t, '−' + d.damage, col ? '#ffb0a0' : '#ffe0a0', false, true); t.shown = t.hp; if (down) t.deadAt = now() + 380; reveal(t); hudSync(); if (d.veiled) floatText(a, 'หายตัว', '#cdbcff', true); await wait(260); settle(a) }
  /* v98.1801 · Ren or Berg shoots from where he stands (his dark move, the card that calls him) */
  async function shotShow(a, d, last, col, kind = 'arrow') {
    const t = d.target; if (!CV) holdHp([t]); a.dir = dirTo(a, t); a.pose = 'windup'; await wait(260); a.pose = 'strike'; sfx('swing'); const o = { level: 4, color: col || '#9fd4ff', scale: 1.2 }, lead = fxHit(kind, t, a, o); await wait(Math.max(0, (profOf(a)?.strikeMs ?? 110) - lead)); fx(kind, t, a, o); await wait(lead);
    const down = t.hp <= 0; impact(t, kind, { big: true, from: a, kill: down && last }); t.hitUntil = now() + 440; hitStop(down ? 220 : 120); shake(down ? 13 : 9, 360); floatText(t, '−' + d.damage, col ? '#ffb0a0' : '#ffe0a0', false, true); t.shown = t.hp; if (down) t.deadAt = now() + 380; reveal(t); hudSync(); await wait(260); settle(a) }
  /* the signature-skill cut-scene (ordered from the hero's turn for a crystal, or on a controlled companion's own turn) */
  async function playSkill(r) {
    const a = r.ally; sfx('cast', .5); toast(a.name + ' · ' + r.name); if (r.copied) sayB = { unit: a, text: 'ท่าของ' + r.copied.by + ' ข้าจดไว้แล้ว', t0: now(), until: now() + 2200 };   /* v98.1806 */
    const each = (list, kind, o, show) => Promise.all(list.map(async (x, n) => { await wait(n * 140); await wait(fx(kind, x.unit, x.unit, o)); impact(x.unit, kind, false); x.unit.flashUntil = 0; show(x); x.unit.shown = x.unit.hp; reveal(x.unit); hudSync() }));   /* v98.1720 · the number and the guard come when the light has reached that person */
    if (r.refused) {   /* v98.1796 · he does not listen */
      sayB = { unit: a, text: 'ข้าได้ยินแล้ว', t0: now(), until: now() + 2600 }; await cinematic(a, a, async () => { floatText(a, 'ไม่ทำตามคำสั่ง', '#ff9c8a', true); await wait(900) }, { z: 1.4, bars: false, lead: 160, tail: 100 });
    } else if (r.dashes) {   /* v98.1798 · "ไม่หันกลับ" */
      const last = !!st.outcome; await cinematic(a, r.target, async () => { floatText(a, '−' + r.price, '#ff9c8a'); a.shown = a.hp; reveal(a); glows.push({ u: a.vu, v: a.vv, col: '150,24,34', r: UNIT * 2, t0: now(), dur: 900 }); if (r.drained) floatText(FB.hero(st), 'STAMINA −' + r.drained, '#ffb0a0'); await wait(260);
        for (const [i, d] of r.dashes.entries()) await dashShow(a, d, last && i === r.dashes.length - 1, '#d8483a');
        if (a.rush) for (const u of st.units) if (u.side === 'hero' && u.hp > 0 && (u === a || a.rush.out)) floatText(u, 'โดนแรงขึ้น ' + Math.round((u === a ? a.rush.self : a.rush.out) * 100) + '%', '#ffb0a0', true); if (last && CV) CV.outcome = st.outcome; await wait(420) }, { z: 1.45, bars: false, lead: 220, tail: 160 });
      if (last) { victoryView(); banner('VICTORY!', 'win'); setTimeout(() => sfx('victory'), 400); await wait(1100) }
    } else if (r.stabs) {   /* v98.1803 · "ทางของข้าเอง" */
      const last = !!st.outcome; await cinematic(a, r.target, async () => { floatText(a, '−' + r.price, '#ff9c8a'); a.shown = a.hp; reveal(a); glows.push({ u: a.vu, v: a.vv, col: '150,24,34', r: UNIT * 2, t0: now(), dur: 900 }); await wait(200);
        for (const [i, d] of r.stabs.entries()) await wayShow(a, d, last && i === r.stabs.length - 1, '#d8483a');
        if (a.rush) for (const u of st.units) if (u.side === 'hero' && u.hp > 0 && u !== a) floatText(u, 'โดนแรงขึ้น ' + Math.round(a.rush.out * 100) + '%', '#ffb0a0', true); if (last && CV) CV.outcome = st.outcome; await wait(420) }, { z: 1.45, bars: false, lead: 220, tail: 160 });
      if (last) { victoryView(); banner('VICTORY!', 'win'); setTimeout(() => sfx('victory'), 400); await wait(1100) }
    } else if (r.swapped) {   /* v98.1803 · "เชื่อก่อนถาม" */
      const f = r.swapped.unit, go = (u, A, B) => walkAnim(u, [{ u: A.u + OFF - .5, v: A.v + OFF - .5 }, { u: B.u, v: B.v }], 9, true);
      await cinematic(a, f, async () => { a.dir = dirTo(a, f); await wait(200); fx('wind', a, a, { level: 1 }); await Promise.all([go(a, r.swapped.from, r.swapped.to), go(f, r.swapped.to, r.swapped.from)]); floatText(f, 'สลับที่', '#cfe4ff', true); await wait(420) }, { z: 1.4, bars: false, lead: 200, tail: 120 });
    } else if (r.swing) {   /* v98.1799 · "ไม่ต้องมีใคร": the axe goes all the way round her, whoever stands beside her is hit too */
      if (!CV) holdHp([...r.hits.map(x => x.target), ...r.friends.map(x => x.unit)]); const last = !!st.outcome;
      await cinematic(a, a, async () => { const t0 = now(); floatText(a, '−' + r.price, '#ff9c8a'); a.shown = a.hp; reveal(a); glows.push({ u: a.vu, v: a.vv, col: '120,20,40', r: UNIT * 3, t0: now(), dur: 1000 }); a.pose = 'windup'; await chargeAttack(a, 520); a.pose = 'strike'; sfx('swing'); shake(12, 360);
        for (const x of [...r.hits].sort((x, y) => FB.dist(x.target, a) - FB.dist(y.target, a))) { fx('sword', x.target, a, { level: 3, color: '#d8483a', scale: 1.2 }); impact(x.target, 'blunt', { big: true, from: a, kill: last && x.target.hp <= 0 }); x.target.hitUntil = now() + 440; floatText(x.target, '−' + x.damage, '#ffb0a0', false, true); x.target.shown = x.target.hp; if (x.target.hp <= 0) x.target.deadAt = now() + 380; else if (x.target.stun) floatText(x.target, 'ชะงัก', '#ffe0a0', true); reveal(x.target); hudSync(); await wait(110) }
        for (const x of r.friends) { x.unit.hitUntil = now() + 420; floatText(x.unit, '−' + x.damage, '#ff9a8a', false, true); x.unit.shown = x.unit.hp; reveal(x.unit); hudSync() }
        if (last && CV) CV.outcome = st.outcome; await wait(520); settle(a, t0) }, { z: 1.45, bars: false, lead: 240, tail: 160 });
      if (last) { victoryView(); banner('VICTORY!', 'win'); setTimeout(() => sfx('victory'), 400); await wait(1100) }
    } else if (r.shots) {   /* v98.1801 · "ยิงก่อนถาม": one arrow, a second if the first one fell */
      const last = !!st.outcome; await cinematic(a, r.target, async () => { floatText(a, '−' + r.price, '#ff9c8a'); a.shown = a.hp; reveal(a); glows.push({ u: a.vu, v: a.vv, col: '150,24,34', r: UNIT * 2, t0: now(), dur: 900 }); await wait(200);
        for (const [i, d] of r.shots.entries()) await shotShow(a, d, last && i === r.shots.length - 1, '#d8483a');
        if (a.rush) for (const u of st.units) if (u.side === 'hero' && u.hp > 0 && (u === a || a.rush.out)) floatText(u, 'โดนแรงขึ้น ' + Math.round((u === a ? a.rush.self : a.rush.out) * 100) + '%', '#ffb0a0', true); if (last && CV) CV.outcome = st.outcome; await wait(420) }, { z: 1.45, bars: false, lead: 220, tail: 160 });
      if (last) { victoryView(); banner('VICTORY!', 'win'); setTimeout(() => sfx('victory'), 400); await wait(1100) }
    } else if (r.lured) {   /* v98.1801 · "เหยื่อล่อ": they come to him, and the ground bites */
      if (!CV) holdHp(r.lured.map(x => x.target)); const last = !!st.outcome;
      await cinematic(a, a, async () => { const t0 = now(); floatText(a, '−' + r.price, '#ff9c8a'); a.shown = a.hp; reveal(a); glows.push({ u: a.vu, v: a.vv, col: '120,20,40', r: UNIT * 3, t0: now(), dur: 1100 }); a.pose = 'guard'; await wait(300);
        await Promise.all(r.lured.map(x => x.path.length > 1 ? walkAnim(x.target, x.path, 9) : null)); a.pose = 'strike'; sfx('swing'); shake(12, 360);
        for (const x of r.lured) { const o = x.target; fx('spear', o, a, { level: 2, color: '#d8483a' }); impact(o, 'spear', { big: true, from: a, kill: last && o.hp <= 0 }); o.hitUntil = now() + 440; floatText(o, '−' + x.damage, '#ffb0a0', false, true); o.shown = o.hp; if (o.hp <= 0) o.deadAt = now() + 380; else floatText(o, 'หยุด 1 ตา', '#ffe0a0', true); reveal(o); hudSync(); await wait(110) }
        if (last && CV) CV.outcome = st.outcome; await wait(520); settle(a, t0) }, { z: 1.45, bars: false, lead: 240, tail: 160 });
      if (last) { victoryView(); banner('VICTORY!', 'win'); setTimeout(() => sfx('victory'), 400); await wait(1100) }
    } else if (r.blaze) {   /* v98.1804 · "ไฟเกินกำลัง": more fire than he can hold, whoever stands in the circle is in it */
      if (!CV) holdHp([...r.hits.map(x => x.target), ...r.friends.map(x => x.unit)]); const last = !!st.outcome;
      await cinematic(a, r.target, async () => { const t0 = now(); a.dir = dirTo(a, r.target); floatText(a, '−' + r.price, '#ff9c8a'); a.shown = a.hp; reveal(a); glows.push({ u: a.vu, v: a.vv, col: '255,96,24', r: UNIT * 2.4, t0: now(), dur: 1100 }); a.pose = 'windup'; await chargeAttack(a, 620); a.pose = 'strike'; await wait(fx('fire', r.target, a, { level: 5, color: '#ff7a2a', scale: 1 + .4 * r.blaze }) || 260); sfx('cast', .8); shake(16, 460); glows.push({ u: r.target.vu, v: r.target.vv, col: '255,120,40', r: UNIT * (1.8 + 1.4 * r.blaze), t0: now(), dur: 1000 });
        for (const x of r.hits) { const o = x.target; impact(o, 'fire', { big: true, from: a, kill: last && o.hp <= 0 }); o.hitUntil = now() + 440; floatText(o, '−' + x.damage, '#ffb0a0', false, true); o.shown = o.hp; if (o.hp <= 0) o.deadAt = now() + 380; reveal(o); hudSync(); await wait(90) }
        for (const x of r.friends) { const f = x.unit; impact(f, 'fire', false); f.hitUntil = now() + 440; floatText(f, '−' + x.damage, '#ff9c8a', true); f.shown = f.hp; reveal(f); hudSync(); await wait(90) }
        if (last && CV) CV.outcome = st.outcome; await wait(520); settle(a, t0) }, { z: 1.4, bars: false, lead: 240, tail: 160 });
      if (last) { victoryView(); banner('VICTORY!', 'win'); setTimeout(() => sfx('victory'), 400); await wait(1100) }
    } else if (r.heard) {
      await cinematic(a, a, async () => { const t0 = now(); a.pose = 'windup'; await wait(320); for (const f of r.heard) { glows.push({ u: f.vu, v: f.vv, col: '255,170,90', r: UNIT * 1.5, t0: now(), dur: 900 }); floatText(f, 'แรงขึ้น 10%', '#ffd08a', true); await wait(120) } await wait(420); settle(a, t0) }, { z: 1.4, bars: false, lead: 220, tail: 120 });
    } else if (r.burst) {   /* v98.1802 · "หน้าต้องห้าม": the circuit under the foe opens; it drinks from her and from the lead */
      if (!CV) holdHp(r.hits.map(x => x.target)); const last = !!st.outcome, lead = FB.hero(st);
      await cinematic(a, r.target, async () => { const t0 = now(); a.dir = dirTo(a, r.target); floatText(a, '−' + r.price, '#ff9c8a'); a.shown = a.hp; reveal(a); if (r.drained) floatText(lead, 'STAMINA −' + r.drained, '#ffb0a0'); glows.push({ u: a.vu, v: a.vv, col: '110,30,150', r: UNIT * 2.4, t0: now(), dur: 1100 }); a.pose = 'windup'; await chargeAttack(a, 620); a.pose = 'strike'; const o = { level: 5, color: '#a23ad8', scale: 1.4 }; await wait(fx('arcane', r.target, a, o) || 260); sfx('cast', .8); shake(14, 420); glows.push({ u: r.target.vu, v: r.target.vv, col: '162,58,216', r: UNIT * 3, t0: now(), dur: 900 });
        for (const x of r.hits) { const o = x.target; impact(o, 'arcane', { big: true, from: a, kill: last && o.hp <= 0 }); o.hitUntil = now() + 440; floatText(o, '−' + x.damage, '#ffb0a0', false, true); o.shown = o.hp; if (o.hp <= 0) o.deadAt = now() + 380; else if (o.stun) floatText(o, 'หยุด 1 ตา', '#ffe0a0', true); reveal(o); hudSync(); await wait(100) }
        if (last && CV) CV.outcome = st.outcome; await wait(520); settle(a, t0) }, { z: 1.45, bars: false, lead: 240, tail: 160 });
      if (last) { victoryView(); banner('VICTORY!', 'win'); setTimeout(() => sfx('victory'), 400); await wait(1100) }
    } else if (r.flipped || r.cancelled) {
      const t = r.flipped || r.cancelled; await cinematic(a, t, async () => { const t0 = now(); a.dir = dirTo(a, t); a.pose = 'windup'; await wait(320); await wait(fx('arcane', t, a, { level: 2, color: '#9fd4ff' }) || 200); glows.push({ u: t.vu, v: t.vv, col: '150,200,255', r: UNIT * 1.6, t0: now(), dur: 900 }); if (r.flipped) t.dir = t.face; floatText(t, r.flipped ? 'หันหลังให้' : 'หยุดกลางท่า', '#cfe6ff', true); await wait(560); settle(a, t0) }, { z: 1.5, bars: false, lead: 200, tail: 120 });
    } else if (r.tracked) {
      await cinematic(a, r.tracked, async () => { const t0 = now(); a.dir = dirTo(a, r.tracked); a.pose = 'windup'; await wait(320); glows.push({ u: r.tracked.vu, v: r.tracked.vv, col: '255,214,120', r: UNIT * 1.6, t0: now(), dur: 1000 }); floatText(r.tracked, 'อ่านรอยแล้ว +15%', '#ffe08a', true); await wait(520); settle(a, t0) }, { z: 1.5, bars: false, lead: 200, tail: 120 });
    } else if (r.trapAt) {
      await cinematic(a, a, async () => { const t0 = now(); a.dir = dirTo(a, { vu: r.trapAt.u + .5, vv: r.trapAt.v + .5, u: r.trapAt.u, v: r.trapAt.v }); a.pose = 'guard'; await wait(260); glows.push({ u: r.trapAt.u + .5, v: r.trapAt.v + .5, col: '216,207,191', r: UNIT, t0: now(), dur: 900 }); sfx('blunt', .4); floatText(a, 'วางกับดัก', '#e8dcc0', true); await wait(560); settle(a, t0) }, { z: 1.4, bars: false, lead: 200, tail: 120 });
    } else if (r.scared) {
      if (!CV) holdHp(r.scared.map(x => x.unit)); const last = !!st.outcome;
      await cinematic(a, a, async () => { const t0 = now(); a.pose = 'guard'; glows.push({ u: a.vu, v: a.vv, col: '120,150,90', r: UNIT * 2.6, t0: now(), dur: 1000 }); await wait(260);
        await Promise.all(r.scared.map(async x => { floatText(x.unit, 'ถอย', '#d8e8b0', true); await walkAnim(x.unit, [{ u: x.from.u + OFF - .5, v: x.from.v + OFF - .5 }, { u: x.unit.u, v: x.unit.v }], 5, true); if (x.damage) { impact(x.unit, 'spear', false); floatText(x.unit, '−' + x.damage, '#ffb08a') } x.unit.shown = x.unit.hp; if (x.unit.hp <= 0) x.unit.deadAt = now() + 380; reveal(x.unit); hudSync() }));
        if (!r.scared.length) floatText(a, 'ไม่มีตัวไหนถอยได้', '#e8dcc0', true); if (last && CV) CV.outcome = st.outcome; await wait(420); settle(a, t0) }, { z: 1.4, bars: false, lead: 220, tail: 120 });
      if (last) { victoryView(); banner('VICTORY!', 'win'); setTimeout(() => sfx('victory'), 400); await wait(1100) }
    } else if (r.cleansed) {
      await cinematic(a, a, async () => { const t0 = now(); a.pose = 'guard'; await wait(healPose(a) || 200); await each(r.cleansed, 'heal', { color: '#cfe6ff' }, x => { if (x.cured) floatText(x.unit, 'หายสถานะร้าย', '#c8f0ff', true); floatText(x.unit, 'GUARD ' + x.guard, '#9cc8ff', true) }); await wait(400); settle(a, t0) }, { z: 1.4, bars: false, lead: 220, tail: 120 });
    } else if (r.shut) {   /* v98.1796 · "ปิดประตู": the shield comes down, dark; whoever stands near is thrown off, the line behind it closes */
      if (!CV) holdHp(r.hits.map(x => x.target)); const inside = st.units.filter(u => u.side === 'hero' && u.hp > 0 && FB.dist(u, a) <= 1), last = !!st.outcome;
      await cinematic(a, a, async () => { const t0 = now(); a.pose = 'windup'; await wait(320); a.pose = 'guard'; sfx('blunt', .8); shake(16, 460); glows.push({ u: a.vu, v: a.vv, col: '120,20,40', r: UNIT * 3, t0: now(), dur: 1100 });
        fx('shield', a, a, { color: '#8a2438', scale: 1.6 }); floatText(a, '−' + r.price, '#ff9c8a'); a.shown = a.hp; reveal(a);
        await wait(180); for (const x of r.hits) { impact(x.target, 'blunt', { big: true, from: a, kill: last && x.target.hp <= 0 }); x.target.hitUntil = now() + 440; floatText(x.target, '−' + x.damage, '#ffb0a0', false, true); x.target.shown = x.target.hp; if (x.target.hp <= 0) x.target.deadAt = now() + 380; else if (x.target.stun) floatText(x.target, 'ชะงัก', '#ffe0a0', true); reveal(x.target); hudSync(); await wait(90) }
        for (const u of inside) if (u !== a) { fx('shield', u, u, { color: '#8a2438' }); floatText(u, 'หลังประตู', '#ffc0b0', true) } if (last && CV) CV.outcome = st.outcome; await wait(520); settle(a, t0) }, { z: 1.45, bars: false, lead: 240, tail: 160 });
      if (last) { victoryView(); banner('VICTORY!', 'win'); setTimeout(() => sfx('victory'), 400); await wait(1100) }
    } else if (r.took) {   /* v98.1805 · "รับไว้เอง": what they had is on her now */
      await cinematic(a, a, async () => { const t0 = now(); a.pose = 'guard'; glows.push({ u: a.vu, v: a.vv, col: '150,24,34', r: UNIT * 2, t0: now(), dur: 900 }); await wait(healPose(a) || 200); floatText(a, '−' + r.price, '#ff9c8a'); a.shown = a.hp; reveal(a); hudSync(); await each(r.heals, 'heal', { color: '#d8605a' }, x => { STAT.healed[statId(a)] = (STAT.healed[statId(a)] || 0) + (x.heal | 0); floatText(x.unit, '+' + x.heal, '#7fe08a') }); if (a.rush) floatText(a, 'โดนแรงขึ้น ' + Math.round(a.rush.self * 100) + '%', '#ffb0a0', true); await wait(420); settle(a, t0) }, { z: 1.4, bars: false, lead: 220, tail: 120 });
    } else if (r.purged) {
      await cinematic(a, a, async () => { const t0 = now(); a.pose = 'guard'; await wait(healPose(a) || 200); await each(r.purged, 'heal', { color: '#cfe6ff' }, x => { if (x.cured) floatText(x.unit, 'หายสถานะร้าย', '#c8f0ff', true); floatText(x.unit, 'ไม่ติดสถานะ 1 รอบ', '#d8f0c0', true) }); await wait(400); settle(a, t0) }, { z: 1.4, bars: false, lead: 220, tail: 120 });
    } else if (r.heals) {
      await cinematic(a, a, async () => { const t0 = now(); a.pose = 'guard'; await wait(healPose(a) || 200); await each(r.heals, 'heal', { color: '#7fe08a' }, x => { STAT.healed[statId(a)] = (STAT.healed[statId(a)] || 0) + (x.heal | 0); floatText(x.unit, '+' + x.heal, '#7fe08a') }); await wait(400); settle(a, t0) }, { z: 1.4, bars: false, lead: 220, tail: 120 });
    } else if (r.door || r.calm) {   /* v98.1779 · Bram's own: he stands in the door · he talks a blow down */
      const list = r.door ? [a, ...st.units.filter(u => u !== a && u.side === 'hero' && u.hp > 0 && FB.dist(u, a) <= 1)] : [r.target];
      await cinematic(a, r.target || a, async () => { const t0 = now(); if (r.target) a.dir = dirTo(a, r.target); a.pose = 'guard'; await wait(220); await each(list.map(unit => ({ unit })), 'shield', {}, x => floatText(x.unit, r.calm ? (r.statuses.length ? FB.STATUS.weak.name : 'ไม่เป็นผล') : x.unit === a ? r.name : a.name + 'รับแทน', '#9cc8ff', true)); await wait(400); settle(a, t0) }, { z: 1.5, bars: false, lead: 220, tail: 120 });
    } else if (r.shielded.length) {
      await cinematic(a, a, async () => { const t0 = now(); a.pose = 'guard'; await wait(200); await each(r.shielded, 'shield', {}, x => floatText(x.unit, 'GUARD ' + x.guard, '#9cc8ff', true)); shake(6, 220); await wait(400); settle(a, t0) }, { z: 1.5, bars: false, lead: 220, tail: 120 });
    } else {
      const t = r.target, last = !FB.monsters(st).some(u => u.hp > 0), owe = u => (r.bump && u === t ? r.bump.damage : 0) + (r.bounce && u === r.bounce.unit ? r.bounce.damage : 0); if (!CV) holdHp(r.hits.map(x => x.target));
      await cinematic(a, t, async () => {
        a.dir = dirTo(a, t); a.pose = 'windup'; if (cine) { cine.z += .15; cine.speed = 4 } await chargeAttack(a); const PA = profOf(a); { a.pose = 'strike'; sfx(PA?.sfx || 'swing'); if (cine) cine.speed = 9; roll(dirSign(a, t) * 1.6 * (PA ? PA.roll / 1.4 : 1)); if (PA?.shake) shake(PA.shake, 140) }
        let land; { const fxo = { scale: 1.2, level: 5, color: '#9fd4ff' }, look = r.look && window.SigGL?.ready(r.look) ? r.look : r.fx, lead = fxHit(look, t, a, fxo); if (PA && KFX_MELEE.has(r.fx)) await wait(Math.max(0, PA.strikeMs - lead)); fx(look, t, a, fxo); land = spread(r.fx, r.hits.map(x => x.target === t ? null : x.target), a, now() + lead, 240, { level: 1 }) }   /* v98.1539 · the hit lands on the effect's contact */
        for (const [n, x] of r.hits.entries()) {
          const tu = x.target, done = !r.hits.slice(n + 1).some(y => y.target === tu), down = done && tu.hp + owe(tu) <= 0;
          await until(land[n]); impact(tu, r.fx, { big: true, crit: x.crit, kill: down && last, from: a, great: true }); tu.hitUntil = now() + 440;
          if (down) { tu.deadAt = now() + 380; hitStop(240); shake(14, 420) } else { hitStop(120); shake(10, 320) }
          floatText(tu, '−' + x.damage, x.crit ? '#ffe14d' : '#ffe0a0', false, true, { crit: x.crit }); tu.shown = Math.max(tu.hp + owe(tu), tu.shown - x.damage); revealGround(); if (done) { reveal(tu); if (r.bump && tu === t && CV) CV.units.get(tu).stun = 0 } if (down && last && CV) CV.outcome = st.outcome; hudSync(); if (n === r.hits.length - 1) await wait(200);
        }
        if (r.moved && t.hp > 0) { const from = { u: t.vu - .5, v: t.vv - .5 }; shake(6, 200); await walkAnim(t, [from, { u: t.u, v: t.v }], 5, r.bump ? 'bump' : true) }
        if (r.bump) { shake(11, 320); fx('fallDust', t); floatText(t, 'ชน −' + r.bump.damage, '#ffb08a', false, true); floatText(t, '💫 สตันท์', '#ffe08a', true); t.shown = t.hp; reveal(t); if (t.hp <= 0 && !t.deadAt) t.deadAt = now() + 380; hudSync() }   /* v98.1163 */
        if (r.bounce) { fx('fallDust', r.bounce.unit); floatText(r.bounce.unit, 'กระดอน −' + r.bounce.damage, '#ffb08a', false, true); r.bounce.unit.shown = r.bounce.unit.hp; hudSync() }   /* v98.1306 · round B */
        if (r.pulled?.length) { shake(5, 240); await Promise.all(r.pulled.map(p => walkAnim(p.unit, [{ u: p.from.u + OFF - .5, v: p.from.v + OFF - .5 }, { u: p.unit.u, v: p.unit.v }], 5, true))) }
        for (const u of r.doused || []) floatText(u, '💧 ดับไฟ', '#9fe0ff', true);
        for (const x of r.statuses || []) floatText(x.unit, (FB.STATUS[x.kind]?.icon || '') + ' ' + (FB.STATUS[x.kind]?.name || ''), '#ffe08a', true);
        if (r.stun && r.stun.hp > 0) { floatText(r.stun, r.fx === 'ice' ? 'FROZEN' : 'ตรึง', r.fx === 'ice' ? '#bfe8ff' : '#ffe0a0', true); if (r.fx === 'ice') glows.push({ u: r.stun.vu, v: r.stun.vv, col: '150,220,255', r: UNIT * 1.4, t0: now(), dur: 700 }) }
        for (const x of r.hits) x.target.shown = x.target.hp; hudSync();
        if (last) { const hv = FB.hero(st); if (hv && hv.hp > 0) hv._act = { kind: 'victory' }; victoryView(); banner('VICTORY!', 'win'); setTimeout(() => sfx('victory'), 400); await wait(1100) } else await wait(300); settle(a);
      }, { z: 1.75 });
    }
  }
  let actUnit = null, auto = false, autoRun = false;
  /* v97.28 · companions speak in battle (js/party-talk.js, their village voice): at the start, on a win, under 30 % HP and when they fall */
  let sayB = null;
  function say(u, kind) { if (EDIT) return; const t = u?.key && window.PartyTalk?.line(u.key, kind); if (t) sayB = { unit: u, text: t, t0: now(), until: now() + 2600 } }
  function talkCheck() { for (const a of FB.allies(st)) { if (a.hp <= 0 && !a._saidDown) { a._saidDown = a._saidLow = true; say(a, 'down') } else if (a.hp > 0 && a.hp <= a.maxHp * .3 && !a._saidLow) { a._saidLow = true; say(a, 'low') } } }
  function drawSay(g) {
    if (!sayB || now() > sayB.until) return; const u = sayB.unit, q = project(u.vu, u.vv), a = Math.min(1, (sayB.until - now()) / 300, (now() - sayB.t0) / 150);
    g.save(); g.globalAlpha = Math.max(0, a); g.font = '600 13px VillageThai,"Noto Sans Thai",system-ui'; const w = Math.min(280, g.measureText(sayB.text).width + 20), x = q.x - w / 2, y = q.y - UNIT * 2.45;
    g.fillStyle = 'rgba(250,242,220,.96)'; g.strokeStyle = '#5a3e18'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x, y, w, 26, 11); g.fill(); g.stroke(); g.beginPath(); g.moveTo(q.x - 6, y + 26); g.lineTo(q.x, y + 34); g.lineTo(q.x + 6, y + 26); g.fill();
    g.fillStyle = '#3a2810'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sayB.text, q.x, y + 13.5); g.restore();
  }
  /* ---------- v98.58 · evolution cut-in — Dragon-Ball-style power-up: the ground cracks and shakes, rocks and gold sparks rise, the screen darkens,
     lightning crawls over the body, a white-gold flash, the NEXT form appears wrapped in a flame aura (kept while it lives) ---------- */
  let bolts = [];
  function evoSparks(u, n, o = {}) {
    const p = project(u.vu, u.vv);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = UNIT * (o.r ?? .5) * Math.random();
      parts.push({ of: u, x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r * .45, vx: (Math.random() - .5) * 40, vy: -(120 + Math.random() * (o.up ?? 260)), t0: now(), life: 500 + Math.random() * 500, col: Math.random() < .6 ? '255,214,90' : '255,250,200', size: 2 + Math.random() * 3, spark: Math.random() < .6, float: true }) }
    if (o.rocks) for (let i = 0; i < o.rocks; i++) { const a = (Math.random() - .5) * 2.4; parts.push({ of: u, x: p.x + a * UNIT * .7, y: p.y, vx: a * 14, vy: -(90 + Math.random() * 150), t0: now(), life: 700 + Math.random() * 400, col: '150,130,100', size: 3 + Math.random() * 4, float: true }) }
  }
  function evoBolts(u, n) {
    const p = project(u.vu, u.vv), cy = p.y - UNIT * .7;
    for (let k = 0; k < n; k++) { const pts = [], a0 = Math.random() * 6.28; let x = p.x + Math.cos(a0) * UNIT * .25, y = cy + Math.sin(a0) * UNIT * .5;
      for (let i = 0; i < 6; i++) { pts.push([x, y]); x += (Math.random() - .5) * UNIT * .45; y += (Math.random() - .5) * UNIT * .55 }
      bolts.push({ of: u, pts, t0: now(), life: 160 + Math.random() * 120 }) }
  }
  function boltDraw(g, t, of) {
    bolts = bolts.filter(b => t - b.t0 < b.life); if (!bolts.length) return;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round';
    for (const b of bolts) { if (of !== undefined && (b.of || null) !== of) continue; const a = 1 - (t - b.t0) / b.life; for (const [w, c] of [[6, `rgba(255,200,60,${a * .35})`], [2.2, `rgba(255,255,230,${a})`]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); b.pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke() } }
    g.restore();
  }
  /* v98.1547 · the height of the monster on the field as drawn now (u._mh, noted by drawMonster) — js/vfx-evolve-gl.js fits the effect to it */
  const evoH = u => u._mh || UNIT * 1.15 * (MON[u.evoShow || u.kind]?.scale || 1);
  /* the persistent aura behind an evolved monster: a golden glow + licking flames */
  function evoAura(g, u, p, h, t) {
    if (!u.evolved || u.hp <= 0 || silPass || u.evoShow) return;   /* silPass: a mask holds the body alone · evoShow: still the old form */
    if (window.EvolveGL?.ready()) {   /* v98.1547 · a quiet flame on its own outline, in the colour of its element */
      const fade = u.evoSwap ? t - u.evoSwap : 1e9; if (fade < 700) return;   /* the change itself is still burning on the body */
      let mask = null; try { mask = silFn?.({ x: u.vu, y: u.vv }, true) } catch (_) { }
      g.save(); g.globalAlpha = 1; const ok = EvolveGL.aura(g, { t: t / 1000 % 600, x: p.x, y: p.y, h: evoH(u), s: UNIT / 217, el: u.el, mask, seed: (u.id.length * .37 + u.id.charCodeAt(u.id.length - 1) * .113) % 1 }); g.restore(); if (ok) return;
    }
    const cx = p.x, by = p.y, k = h / UNIT, pulse = .85 + .15 * Math.sin(t * .008 + u.id.length);
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(cx, by - h * .45, 0, cx, by - h * .45, h * .9); gr.addColorStop(0, `rgba(255,214,90,${.34 * pulse})`); gr.addColorStop(.6, `rgba(255,150,30,${.14 * pulse})`); gr.addColorStop(1, 'rgba(255,120,0,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(cx, by - h * .45, h * .62, h * .85, 0, 0, 7); g.fill();
    for (let i = 0; i < 7; i++) { const ph = t * .006 + i * 1.9, fx = cx + (i - 3) * h * .1, fh = h * (.45 + .25 * Math.abs(Math.sin(ph))) * (1 - Math.abs(i - 3) * .12);
      const fg = g.createLinearGradient(fx, by, fx, by - fh); fg.addColorStop(0, 'rgba(255,230,120,.55)'); fg.addColorStop(1, 'rgba(255,140,20,0)');
      g.fillStyle = fg; g.beginPath(); g.moveTo(fx - h * .07, by); g.quadraticCurveTo(fx + Math.sin(ph) * h * .08, by - fh * .6, fx, by - fh); g.quadraticCurveTo(fx + h * .06 + Math.sin(ph) * h * .05, by - fh * .5, fx + h * .07, by); g.fill() }
    g.restore();
    if (Math.random() < .12) evoSparks(u, 1, { r: .5, up: 160 });
  }
  /* v98.1547 · the change of form drawn by js/vfx-evolve-gl.js: the picture is swapped while the body is all light, so the two sizes never jump */
  async function playEvolveGL(s) {
    const u = s.unit, G = window.EvolveGL, t0 = now(), until = async ms => { while (now() - t0 < ms) await wait(Math.max(8, ms - (now() - t0))) };
    let h = 7; for (const c of String(u.id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    effects.push({ kind: 'evolve', unit: u, to: { x: u.vu, y: u.vv }, start: t0, duration: G.LIFE, h0: evoH(u), el: u.el, seed: h % 997 / 997 });
    sfx('cast', .7); for (let i = 0; i < 6; i++) { await until(i * 230); shake(2 + i * 1.6, 240); if (i === 3) sfx('cast', .5) }
    await until(G.SWAP);
    u.evoShow = null; u.evoSwap = now(); u.shown = hpAfter(u, s.after); reveal(u, s.after); shake(24, 520); sfx('critical', 1); hudSync();
    await until(G.SWAP + 420); banner('วิวัฒน์!  ' + s.to.name, 'crit');
    await until(G.SWAP + 1450); floatText(u, 'ATK ' + s.to.atk, '#ffd25a', false, true);   /* after the banner: the two names used to lie over each other */
    hint('⚠ ' + s.to.name + ' วิวัฒน์แล้ว! พลังเพิ่มขึ้นมาก');
    await until(G.LIFE - 900);
  }
  /* v98.1702 · a change of form (evolving, a boss enraged) is a close-up of that one unit: h = its height once changed, so the whole of it fits however big it becomes */
  const formShot = (u, h, run) => cinematic(u, u, run, { z: Math.min(1.5, H * .56 / (h * scale * closeZ(1))), lift: Math.max(UNIT * .75, h * .5), lead: 420, tail: 260 });
  async function playEvolve(s) {
    const u = s.unit; actUnit = u; u.pose = 'idle'; u.evoCharge = now();
    hint('…ตัวนี้ผิดปกติ');
    if (window.EvolveGL?.ready()) return playEvolveGL(s);
    sfx('swing', .4);
    // ① gather power: shake grows, dark vignette, sparks and rocks rise, the ground glows
    screenFlash('0,0,0', .5, 1700);
    for (let i = 0; i < 9; i++) {
      const k = i / 8; shake(5 + 13 * k, 260); evoSparks(u, 4 + i * 2, { rocks: i > 2 ? 2 : 0 });
      if (i % 2 === 0) glows.push({ u: u.vu, v: u.vv, col: '255,200,60', r: UNIT * (1 + k * 1.6), t0: now(), dur: 520 });
      if (i > 3) evoBolts(u, 2); if (i === 5) { floatText(u, '!!', '#ffe27a', false, true); sfx('swing', .6) }
      await wait(150);
    }
    // ② the burst: white-gold flash, the NEXT form appears
    screenFlash('255,248,210', 1, 700); shake(30, 700); sfx('swing', 1);
    evoSparks(u, 70, { r: 1.1, up: 480, rocks: 14 }); evoBolts(u, 9);
    for (const r of [1.6, 2.6, 3.8]) glows.push({ u: u.vu, v: u.vv, col: '255,220,100', r: UNIT * r, t0: now(), dur: 900 });
    u.evoShow = null; u.shown = hpAfter(u, s.after); reveal(u, s.after); u.flashUntil = now() + 500; hudSync();
    await wait(260);
    banner('วิวัฒน์!  ' + s.to.name, 'crit');
    floatText(u, s.to.name + ' ATK ' + s.to.atk, '#ffd25a', false, true);
    for (let i = 0; i < 4; i++) { evoSparks(u, 18, { r: .8, up: 380 }); evoBolts(u, 3); shake(10, 200); await wait(170) }
    hint('⚠ ' + s.to.name + ' วิวัฒน์แล้ว! พลังเพิ่มขึ้นมาก');
    await wait(500);
  }
  async function playSteps(steps) { try { await playSteps0(steps); await mysteryCheck() } finally { talkCheck() } }
  async function playSteps0(steps) { try { await playSteps1(steps) } finally { lookU = null; uncover() } }
  /* v98.1731 · great skills with pictures of their own (tools/characters/boss-sheets.py): clip <pose>Up while the boss gathers, then <pose>. A skill without a row = 'special'; 'strike' = the ordinary blow */
  const GREAT_ART = { frostQueen: {}, treant: {}, pumpkinBoss: {}, hunger: { 'หนวดกวาด': 'strike', 'เสียงเรียกหิว': 'special2' }, byrexael: { 'เสียงคร่ำครวญของวิญญาณ': 'special2', 'หางฟาด': 'special3' }, golem: { 'ขว้างหินจากที่สูง': 'special2' }, yeti: { 'ขว้างหินจากที่สูง': 'special2' } };
  const greatPose = (u, name) => { const R = GREAT_ART[u.artKind || u.evoShow || u.kind]; return R ? R[name] || 'special' : 'strike' };
  const LOOK = new Set(['move', 'attack', 'stun', 'dot', 'sleep', 'heal', 'charge', 'bossSkill', 'phase', 'evolve']);   /* steps a unit does or suffers in its own turn */
  async function playSteps1(steps) {
    const later = new Set(steps.filter(s => s.type === 'spawn').map(s => s.unit)), show = s => { revealAll(s.after); if (CV) for (const u of later) CV.units.delete(u) };   /* those who have not come in yet stay out of the picture */
    for (const s of steps) if (s.type === 'evolve') s.unit.evoShow = s.from.kind;   /* v98.58: keep showing the old form until the flash */
    for (const s of steps) {
      if ((s.after ? s.after.outcome : st.outcome) && s.type !== 'attack') continue;   /* v98.1720 · the outcome AS OF this step: the walk before the last blow is seen too */
      if (s.type === 'control') continue;
      if (s.type === 'turn') { actUnit = s.unit; hudSync(); if (s.unit !== FB.hero(st)) await camTo(s.unit, 260); else { camBack(); lookU = null } continue }
      if (LOOK.has(s.type) && s.unit && s.unit !== lookU) await camTo(s.unit);   /* fights without a turn queue, and what bites before the turn begins */
      if (s.type === 'bossSkill') s.unit._far = true;   /* a great skill is cast from where the boss stands: no drive at the target (monsterMotion) */
      if (s.type === 'move') await walkAnim(s.unit, s.path);
      else if (s.type === 'attack') await unitAttack(s.unit, s.target, s);
      else if (s.type === 'stun') { floatText(s.unit, 'FROZEN — SKIP', '#bfe8ff', true); await wait(420) }
      else if (s.type === 'dot') { { const d0 = s.damage | 0; if (s.unit.side === 'monster') { STAT.dotFoe += d0; foeRec(s.unit).dot += d0; const by = s.by != null && st.units.find(x => x.id === s.by); if (by && by.side !== 'monster') { const kb = statId(by); STAT.dotBy[kb] = (STAT.dotBy[kb] || 0) + d0 } } else { STAT.dotUs += d0; const k0 = statId(s.unit); STAT.taken[k0] = (STAT.taken[k0] || 0) + d0 } } const S = FB.STATUS[s.kind] || {};   /* v98.1019 · poison / burn damage counted for the report */ if (s.kind === 'burn') smokeUp(s.unit, 250); if (s.kind === 'burn' || s.kind === 'poison') window.Sfx?.recording?.('assets/audio/sfx/vfx/t-' + s.kind + '.mp3', SPD(), .9); s.unit.hitUntil = now() + 300; floatText(s.unit, (S.icon || '') + ' −' + s.damage, s.kind === 'burn' ? '#ffb070' : '#b6e07a', false, false, { dot: s.kind }); show(s); s.unit.shown = hpAfter(s.unit, s.after); hudSync(); if (s.unit.shown <= 0) s.unit.deadAt = now() + 300; await wait(420) }
      else if (s.type === 'tile') { if (s.damage) { impact(s.unit, s.kind === 'ember' ? 'fire' : 'spear', false); s.unit.hitUntil = now() + 300; floatText(s.unit, '−' + s.damage, '#ffb08a') } show(s); if (hpAfter(s.unit, s.after) <= 0) s.unit.deadAt = now() + 300; hudSync(); await wait(320) }   /* a spike trap or burning ground under his feet */
      else if (s.type === 'evolve') await formShot(s.unit, evoH({ ...s.unit, _mh: 0, evoShow: null }), () => playEvolve(s))
      else if (s.type === 'phase') { actUnit = s.unit; await formShot(s.unit, evoH(s.unit), async () => { banner('ENRAGED!', 'crit'); screenFlash('255,90,58', .35, 420); shake(16, 520); floatText(s.unit, 'คลั่ง! ATK ↑', '#ff8a6a', false, true); glows.push({ u: s.unit.vu, v: s.unit.vv, col: '255,90,60', r: UNIT * 1.8, t0: now(), dur: 900 }); await wait(800) }) }
      else if (s.type === 'charge') { floatText(s.unit, '⚠ กำลังรวบรวมพลัง', '#ffd25a', false, true); hint('⚠ ' + s.unit.name + ' จะใช้ท่าใหญ่ในตาหน้า · ' + (window.BattleDanger ? 'ถอยออกจากช่องสีส้ม' : 'กระจายตัว หรือถอยออกจากระยะ')); await monsterCharge(s.unit, 900); s.unit.pose = 'idle' }
      else if (s.type === 'bossSkill') { const a = s.unit, tg = s.hits[0]?.target || a; banner(s.name, 'crit');
        await cinematic(a, tg, async () => { const gp = greatPose(a, s.name); await chargeAttack(a, 680, gp + 'Up'); a.pose = gp; sfx('swing'); shake(18, 520); screenFlash(s.fx === 'ice' ? '191,232,255' : s.fx === 'dark' || s.fx === 'fire' && isBlackFire(a) ? '170,90,255' : '255,207,138', .3, 300);
          for (const f of s.revive || []) { f.deadAt = 0; f.shown = hpAfter(f, s.after); reveal(f, s.after); f.pose = 'idle'; floatText(f, 'ฟื้น!', '#d9a0ff', false, true); glows.push({ u: f.vu, v: f.vv, col: '170,90,255', r: UNIT * 1.6, t0: now(), dur: 900 }) }
          const look = window.VfxKit?.timingOf?.(s.fx) ? s.fx : 'earth';   /* v98.1560 · a boss's great skill = level 5 on the first target, its wave reaches the others; the blows land with it */
          const first = s.hits[0] ? now() + fx(look, s.hits[0].target, a, { scale: 1.2, level: 5 }) : 0, land = spread(look, s.hits.map((h, n) => n ? h.target : null), a, first, 180, { level: 1 });
          for (const [n, h] of s.hits.entries()) { await until(land[n]); impact(h.target, s.fx === 'ice' ? 'ice' : s.fx === 'fire' && isBlackFire(a) ? 'dark' : 'blunt', { big: true, from: a, great: true }); reveal(h.target, s.after); revealGround(s.after); h.target.hitUntil = now() + 440; floatText(h.target, '−' + h.damage, '#ffd27a', false, true); h.target.shown = hpAfter(h.target, s.after); if (h.target.shown <= 0) h.target.deadAt = now() + 380; hudSync() }
          if (s.heal) { await wait(180); a.shown = hpAfter(a, s.after); floatText(a, '+' + s.heal, '#c9a0ff', false, true); hudSync() }   /* it feeds on what it has bitten */
          await wait(380); a.pose = 'idle' }, { z: 1.5 }) }
      else if (s.type === 'release') {   /* v98.1802 · out of his turn: the tower or the watch shoots */
        const h = s.unit, o = s.out, t = s.target, kind = 'arrow'; await camTo(h); h.dir = dirTo(h, t); h.pose = 'strike'; floatText(h, o.watch ? 'OVERWATCH' : 'WATCHTOWER', '#ffe08a', false, true); await wait(220);
        for (const x of o.hits) { await until(now() + fx(kind, x.target, h, { level: 2 })); impact(x.target, kind, { from: h }); tally(h, x.target, x, hpAfter(x.target, s.after) <= 0); x.target.hitUntil = now() + 420; x.target.shown = hpAfter(x.target, s.after); reveal(x.target, s.after); if (x.target.shown <= 0 && !x.target.deadAt) x.target.deadAt = now() + 300; floatText(x.target, '−' + x.damage, '#ffd27a', false, true); hudSync(); await wait(200) }
        show(s); revealGround(s.after); hudSync(); await wait(260); settle(h) }
      else if (s.type === 'talk') await runTalk(s.lines, s.unit)
      else if (s.type === 'say') { if (s.text) { try { hint(s.text) } catch (e) { } if (s.big) banner(s.text.length > 26 ? s.text.slice(0, 26) + '…' : s.text, 'crit') } show(s); if (s.heal && s.unit) floatText(s.unit, '+' + s.heal, '#c9a0ff', false, true); hudSync(); await wait(s.big ? 1100 : 650); if (s.home) { s.home.shown = 0; s.home.deadAt = now(); refresh() } }
      else if (s.type === 'blown') { hint(s.text); windFx = { dir: s.dir, t0: now() }; await Promise.all(s.moves.map(m => walkAnim(m.unit, m.path, 6.5, true))) }
      else if (s.type === 'spawn') { const nu = s.unit; later.delete(nu); reveal(nu, s.after); nu.shown = hpAfter(nu, s.after); nu.vu = nu.u + OF(nu); nu.vv = nu.v + OF(nu); glows.push({ u: nu.vu, v: nu.vv, col: '170,90,255', r: UNIT * 1.6, t0: now(), dur: 900 }); floatText(nu, s.text || 'ใหม่!', '#d9a0ff', false, true); await wait(480) }
      else if (s.type === 'sleep') { floatText(s.unit, '💤 SLEEP — SKIP', '#c8c0ff', true); await wait(420) }
      else if (s.type === 'heal') { if (s.lift || s.vial) { s.target.deadAt = 0; banner(s.name, 'win'); if (s.lift) { sayB = { unit: s.unit, text: 'ลุกขึ้นมา ข้ายังไม่อนุญาต', t0: now(), until: now() + 2200 }; s.target.pose = 'idle' } } s.unit._far = true; s.unit.pose = 'strike'; await wait(healPose(s.unit)); await wait(fx('heal', s.target, s.unit, { color: '#7fe08a' })); impact(s.target, 'heal', false); s.target.flashUntil = 0; floatText(s.target, '+' + s.heal, '#7fe08a'); s.target.shown = hpAfter(s.target, s.after); reveal(s.target, s.after); hudSync(); await wait(650); settle(s.unit) }
      else if (s.type === 'hold') { s.unit.pose = 'guard'; setTimeout(() => { if (s.unit.pose === 'guard') s.unit.pose = 'idle' }, 700) }
      show(s);
    }
    for (const u of st.units) { u.vu = u.u + OF(u); u.vv = u.v + OF(u); if (u.face && u.hp > 0) u.dir = u.face }   /* v97.14: a unit that turned at the end (clever monsters) shows it */
  }
  async function endHeroTurn(forced) {
    if (busy || st.turn !== 'hero' || st.outcome || facing) return;
    pend = null; markAuto(); hidePreview();
    if (auto) faceNearest(FB.hero(st)); else if (!(await pickFacing(null, forced === true))) return;
    walks = []; busy = true; refresh();
    /* v98.1426 · Master Audit ข้อ 16 R2: the party / enemy phases run in try/finally — an error in one animation step no longer leaves the whole battle "busy" (no button answered) */
    let next = 'start';
    try {
      if (st.ct) { const before = FB.look(st), r = FB.endTurnCT(st); cover(before); await playSteps(r.steps); actUnit = null; next = 'ai' }
      else {
        const before = FB.look(st), allySteps = FB.alliesTurn(st); cover(before);
        if (allySteps.length) { toast('PARTY PHASE'); await wait(400); await playSteps(allySteps) } else uncover();
        if (!st.outcome) { FB.endTurn(st); refresh(); toast('ENEMY PHASE'); await wait(550); const b2 = FB.look(st), foeSteps = FB.monsterTurn(st); cover(b2); await playSteps(foeSteps) }
      }
    } finally { busy = false }
    if (st.outcome) { refresh(); finish(); return }
    if (next === 'ai') await afterAI(); else await startTurnShow(false);
  }
  /* embedded in the world map: hand the result back (also automatically a moment after the end) */
  /* v98.996 · battle statistics for the Victory report (page 2). Counted where each REAL hit is shown (never from previews). Ids: 'hero' · the party key · 'foe' */
  const STAT = { dotFoe: 0, dotUs: 0, dotBy: {}, itemDmg: {}, t0: Date.now(), dealt: {}, taken: {}, kills: {}, healed: {}, cards: {}, foes: {}, crit: 0, adv: 0, dis: 0, flank: 0, high: 0, max: null };
  const statId = u => u.side === 'monster' ? 'foe' : (u === FB.hero(st) ? 'hero' : (u.key || u.id));
  const foeRec = u => STAT.foes[u.id] ||= { total: 0, by: {}, dot: 0, killer: null };
  function tally(att, tgt, x, down) {
    try {
      const d = Math.max(0, x.damage | 0), A = statId(att), T = statId(tgt); STAT.dealt[A] = (STAT.dealt[A] || 0) + d; STAT.taken[T] = (STAT.taken[T] || 0) + d;
      if (tgt.side === 'monster' && att.side !== 'monster') { const f = foeRec(tgt); f.total += d; f.by[A] = (f.by[A] || 0) + d; if (down) f.killer = A }   /* v98.1168 · per-enemy record for the Victory › "ล้มศัตรู" page */
      if (att.side === 'monster') return;
      const ns = (x.notes || []).join('|'); if (x.crit) STAT.crit++; if (/ชนะ .+ ×/.test(ns)) STAT.adv++; else if (/แพ้ .+ ×/.test(ns)) STAT.dis++;
      if (/ด้านหลัง|ด้านข้าง|ข้างหลัง/.test(ns)) STAT.flank++; if (/ที่สูง \+|กระโจนจากที่สูง/.test(ns)) STAT.high++;
      if (down && tgt.side === 'monster') STAT.kills[A] = (STAT.kills[A] || 0) + 1; if (!STAT.max || d > STAT.max.dmg) STAT.max = { dmg: d, by: A };
    } catch (e) { }
  }
  function statOut() {
    try { const cards = Object.entries(STAT.cards).map(([id, n]) => [cardName('combat', id), n]).sort((a, b) => b[1] - a[1]);
      const foes = FB.monsters(st).map(u => { const r = STAT.foes[u.id] || { total: 0, by: {}, dot: 0, killer: null }, f = (() => { try { return faceFor(u) } catch (e) { return null } })(); return { id: u.id, name: u.name, src: f?.src || '', pos: f?.pos || '', size: f?.size || '', maxHp: u.maxHp, hp: Math.max(0, u.hp), down: u.hp <= 0, total: r.total, by: r.by, dot: r.dot, killer: r.killer, boss: !!u.boss } });
      return { foes, turns: st.turns, secs: Math.round((Date.now() - STAT.t0) / 1000), dealt: STAT.dealt, taken: STAT.taken, kills: STAT.kills, healed: STAT.healed, dotFoe: STAT.dotFoe, dotUs: STAT.dotUs, dotBy: STAT.dotBy, itemDmg: STAT.itemDmg, crit: STAT.crit, adv: STAT.adv, dis: STAT.dis, flank: STAT.flank, high: STAT.high, cards, items: Object.values(st.itemsUsed || {}).reduce((a, n) => a + n, 0), maxHit: STAT.max } } catch (e) { return null }
  }
  let reported = false;
  /* v98.1335 · objective check: the moment the fight (and its after-talk) ends, a VA paper window lists this fight's conditions with ✓ / ✗ — no waiting; "รับทราบ" (Space / Enter / click) then opens VICTORY or DEFEAT by whether they were met */
  function conditionCheck(outcome) {
    if (outcome !== 'win' && outcome !== 'lose') return Promise.resolve();
    if (!document.getElementById('fbCondCss')) { const c = document.createElement('style'); c.id = 'fbCondCss'; c.textContent = `#fbCond{position:fixed;inset:0;z-index:2900;display:grid;place-items:center;background:#0008;animation:fbCondIn .25s ease both}@keyframes fbCondIn{from{opacity:0}}#fbCond .cp{box-sizing:border-box;width:min(520px,94vw);padding:6px 10px 8px;border:44px solid transparent;border-image:url(assets/ui/va-frame.webp) 128 fill/44px stretch;color:#4a2e12;filter:drop-shadow(0 20px 30px #000b);font:15px VillageThai,"Noto Sans Thai",system-ui,sans-serif;text-align:center}#fbCond h3{margin:0 0 10px;font:800 21px/1.2 VillageThai,"Noto Sans Thai",system-ui,sans-serif;color:#7a3a14;letter-spacing:.04em}#fbCond ul{list-style:none;margin:0 0 12px;padding:0;display:grid;gap:7px;text-align:left}#fbCond li{display:flex;gap:10px;align-items:center;padding:8px 12px;border-radius:10px;background:#fff6dcaa;border:1px solid #b98a4a66;font-weight:700}#fbCond li b{flex:0 0 26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:16px;color:#fff}#fbCond li.ok b{background:#3f9a56}#fbCond li.no b{background:#b8402f}#fbCond li.no{color:#8a2a1e}#fbCond .rs{margin:0 0 12px;font-weight:800;font-size:16px}#fbCond .rs.ok{color:#2c6a3c}#fbCond .rs.no{color:#a3322a}#fbCond button{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;min-height:42px;min-width:150px;padding:0 22px;border:8px solid transparent;border-image:url(assets/ui/battle-btn-hot.webp) 14 fill/8px stretch;color:#2a1a05;font:700 16px/1 VillageThai,"Noto Sans Thai",system-ui,sans-serif}#fbCond button:hover{filter:brightness(1.12)}#fbCond button:focus-visible{outline:2px solid #6a3a10;outline-offset:2px}`; document.head.append(c) }
    const win = outcome === 'win', hero = FB.hero(st), o = st.obj, rows = [];
    const alive = hero.hp > 0, type = o?.type || 'rout', foesLeft = FB.monsters(st).some(m => m.hp > 0 && !m.mystery && !m.prop);
    let goalOk = win;
    if (!win) { if (type === 'defend' && alive) goalOk = false; else if (type === 'survive' && alive) goalOk = false }
    try { rows.push({ ok: goalOk, t: 'เป้าหมาย: ' + FB.objText(st) }) } catch (e) { rows.push({ ok: win, t: 'เป้าหมาย: ล้มศัตรูทั้งหมด' }) }
    if (type === 'rout' || type === 'leader') { const n = FB.monsters(st).filter(m => m.hp <= 0).length; rows.push({ ok: !foesLeft || win, t: 'ล้มศัตรูไปแล้ว ' + n + ' ตัว' }) }
    rows.push({ ok: alive, t: alive ? 'ตัวเอกยังยืนอยู่ (HP ' + hero.hp + ')' : 'ตัวเอกล้มลง' });
    const d = document.createElement('div'); d.id = 'fbCond';
    d.innerHTML = `<div class="cp"><h3>เช็กเงื่อนไขการต่อสู้</h3><ul>${rows.map(r => `<li class="${r.ok ? 'ok' : 'no'}"><b>${r.ok ? '✓' : '✗'}</b><span>${esc(r.t)}</span></li>`).join('')}</ul><div class="rs ${win ? 'ok' : 'no'}">${win ? 'ผ่านเงื่อนไข → VICTORY!' : 'ไม่ผ่านเงื่อนไข → DEFEAT…'}</div><button type="button">รับทราบ</button></div>`;
    document.body.append(d); sfx('cast', .3);
    return new Promise(res => { let on = true; const go = () => { if (!on) return; on = false; removeEventListener('keydown', key, true); d.remove(); res() }, key = e => { if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); go() } }; addEventListener('keydown', key, true); d.querySelector('button').onclick = go; d.querySelector('button').focus({ preventScroll: true }) });
  }
  function report(outcome) { if (WALK) return WALK.fought(outcome); if (reported || !EMBED) return; reported = true; try { localStorage.removeItem(SNAP_KEY) } catch (e) { } try { parent.postMessage({ type: 'agrenor-battle', outcome, hp: FB.hero(st).hp, kills: FB.monsters(st).filter(m => m.hp <= 0 && !m.prop).length, wonBy: st.wonBy || null, freed: st.freed ?? null, kierOut: !!st.kierOut, rescued: st.rescue?.people.map(p => !!p.in) || null, buried: !!st.shore?.buried, party: FB.allies(st).map(a => ({ key: a.key, hp: a.hp, order: a.order || 'charge' })), used: st.itemsUsed || {}, dark: FB.allies(st).filter(a => a.darkUsed).map(a => a.key), goal: (() => { try { return FB.objText(st) } catch (e) { return '' } })(), turns: st.turns, stat: statOut(), read: FB.readOf(st), evolved: FB.monsters(st).filter(m => m.evolved).map(m => ({ from: m.evoFrom, kind: m.kind, tier: m.evoTier || 1, line: m.evoLine || m.el, dead: m.hp <= 0 })) }, '*') } catch (e) { } }
  /* v98.1666 · the victory picture: a companion who stands in front of the hero on the screen (or is hidden by the hero) walks to the nearest free cell beside, and an open lesson card leaves the scene.
     The fight is over, so the step changes no rule. Called at the last blow and again by finish(), for fights that end another way. */
  function victoryView() {
    if (st.outcome !== 'win') return; document.getElementById('tipCard')?.remove();
    for (const u of [FB.hero(st), ...FB.allies(st)]) if (u && u.hp > 0) u._act = { kind: 'victory' };   // the whole team cheers, not only the lead
    const h = FB.hero(st); if (!h || h.hp <= 0) return;
    const hp = project(h.vu, h.vv), e = project(h.vu + 1, h.vv), s = project(h.vu, h.vv + 1), w = Math.max(Math.abs(e.x - hp.x), Math.abs(s.x - hp.x)), t = Math.max(Math.abs(e.y - hp.y), Math.abs(s.y - hp.y));   // one cell on the screen, whichever way the camera looks
    const over = (u, v) => { const p = project(u, v); return Math.abs(p.x - hp.x) < w * .9 && Math.abs(p.y - hp.y) < t * 3 };
    for (const a of FB.allies(st)) {
      if (a.hp <= 0 || a.walking || anims.some(x => x.unit === a) || !over(a.vu, a.vv)) continue;
      const off = { u: a.vu - a.u, v: a.vv - a.v }, seen = new Set([a.u + ',' + a.v]), queue = [[{ u: a.u, v: a.v }]]; let way = null;
      while (queue.length && !way) { const q = queue.shift(), c = q[q.length - 1]; if (q.length > 4) break;
        for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = { u: c.u + du, v: c.v + dv }, k = n.u + ',' + n.v; if (seen.has(k) || !FB.free(st, n.u, n.v, a)) continue; seen.add(k); if (!over(n.u + off.u, n.v + off.v)) { way = [...q, n]; break } queue.push([...q, n]) } }
      if (way) { a.u = way[way.length - 1].u; a.v = way[way.length - 1].v; walkAnim(a, way, 5) }
    }
  }
  function finish() {
    victoryView();
    if (st.outcome === 'win') { const al = FB.allies(st).filter(a => a.hp > 0); if (al.length) say(al[Math.floor(Math.random() * al.length)], 'win') }
    if (EMBED) { const f = hud?.querySelector('#fbFlee'); if (f) f.hidden = true; endTalk().then(() => WALK ? null : conditionCheck(st.outcome)).then(() => report(st.outcome)) }   /* v98.996 · no 'ไปต่อ' button: the host opens the Victory report (js/victory-screen.js) over this scene and removes the frame after its Continue */ hudSync(); handSync(); if (st.outcome === 'lose') { banner('DEFEAT…', 'win'); sfx('lose') } else if (!CINE) toast('VICTORY!') }
  function flash(msg) { floatText(FB.hero(st), msg) }
  /* v98.1582 · the numbers and words over a fighter: js/battle-text.js (one block per blow, in Thai) · o.crit, o.dot ('burn' …) · col / small / big are kept for the callers, the look comes from what happened */
  function floatText(unit, txt, col, small, big, o) { if (unit && window.BattleText) BattleText.push(texts, unit, txt, { ...o, t: now() }) }
  function floatNotes(unit, notes) { for (const n of notes || []) if (n !== 'คริติคอล') floatText(unit, n) }
  function walkAnim(unit, path, speed = 4.2, slide = false) { return new Promise(res => { anims.push({ unit, pts: path.slice(1), i: 0, res, speed, slide }) }) }
  /* v98.1566 · pace along the whole path (× the speed): a walk picks up over the first half cell and slows into the last one · a push starts hard and runs out (same total time as before)
     · 'fall' / 'bump' = even speed: the drop or the wall ends it, not friction */
  function pace(a, len) {
    let rem = len; for (let i = a.i + 1; i < a.pts.length; i++) rem += Math.hypot(a.pts[i].u - a.pts[i - 1].u, a.pts[i].v - a.pts[i - 1].v);
    a.total ??= rem; if (!(a.total > 0) || typeof a.slide === 'string') return 1;
    if (a.slide) return Math.max(.3, 1.9 * Math.sqrt(rem / a.total));
    return 1.12 * Math.min(1, .5 + (a.total - rem), .45 + 1.1 * rem);
  }

  /* ---------- v97.16 · battle coach for the prologue's fights (?tut=cave|raid|expedition): one tip at a time at the top of the screen;
     a tip with a check moves on by itself when the player has done it, the others have "ถัดไป". ---------- */
  const TUT = Q.get('tut'), coachState = { i: 0, moved: false, t0: 0 };
  /* v98.1372 · the lesson card has ONE button, "เข้าใจแล้ว" (it replaces ✕ and ถัดไป ▸): it closes THAT lesson step only. A step that waits for something the player does (a `done` condition) stays closed until it is met, then the next step pops up by itself; a step with no condition just moves on. Steps already understood stay closed when the fight is retried (per tab) — the old ✕ switched every lesson off for the whole fight. */
  const coachSeen = new Set(); try { for (const k of JSON.parse(sessionStorage.getItem('fbCoachSeen:' + TUT) || '[]')) coachSeen.add(k) } catch (e) { }
  const coachSave = () => { try { sessionStorage.setItem('fbCoachSeen:' + TUT, JSON.stringify([...coachSeen])) } catch (e) { } };
  const COACH = {
    cave: [
      { t: 'แถบบนสุดคือคิวเทิร์น · กรอบทองคือตัวที่ได้เล่นตอนนี้ — ตอนนี้ตาคุณ' },
      { t: 'คลิกช่องว่างเพื่อเดิน (เกมเลือกไพ่เดินให้เอง) · เดินพลาดกด Z หรือ ↶ ย้อนเดิน', done: () => coachState.moved },
      { t: 'คลิกศัตรูที่อยู่ในระยะ → แถวไพ่โจมตีที่ใช้ได้ขึ้นข้างตัวมัน (เห็นดาเมจโดยประมาณ) แล้วเลือกใบที่จะตี (ยังไม่ถึงระยะ ต้องเดินเข้าไปก่อน)', done: () => (st.attacks || 0) > 0 || st.acted },
      { t: '🔓 ปลดล็อกแล้ว: ปุ่ม Auto (ปุ่มที่เรืองแสง) — ให้เกมเล่นเทิร์นของตัวเอกให้ เลือกไพ่เดิน เลือกไพ่ตี และจบเทิร์นเอง กดอีกครั้งเพื่อหยุด · เหมาะกับศัตรูตัวเล็กที่ซ้ำๆ แต่เจอบอสหรือสนามอันตรายควรเล่นเอง', spot: '#fbAuto' },
      { t: 'กด จบเทิร์น (Space) แล้วเลือกทิศหันหน้า — หันเข้าหาศัตรู เพราะโดนตีจากด้านหลังแรงขึ้น ×1.2', done: () => st.turns > coachState.t0 },
      { t: 'ลูกศรใต้ตัวบอกทิศที่แต่ละตัวหัน · อ้อมไปตีศัตรูจากด้านหลังได้ ×1.2 · ล้มศัตรูให้หมดเพื่อชนะ' }],
    raid: [
      { t: 'ตัวเลข ▲ บนช่องคือความสูง · ยืนสูงกว่าเป้าตีแรงขึ้น · ชี้ช่องดูความสูงและชนิดพื้นที่มุมขวาบน' },
      { t: 'ไอคอนข้างชื่อศัตรูคือธาตุ · ธาตุชนะทาง ×1.3 แพ้ทาง ×0.7 · Esc → ◈ ตารางธาตุ' },
      { t: 'เพื่อนที่แผงซ้าย: ⚔ บุก · 👣 ตาม · 🛡 ยึด · ✦ ท่าพิเศษใช้ 1 คริสตัล' },
      { t: 'การ์ดตอบโต้/ก้าวหลบ ใช้ก่อนจบเทิร์น แล้วจะทำงานเองตอนศัตรูตีเข้ามา' }],
    /* v98.331 · the first two real fights (prologue quests): Pip's goats teach WALKING / DISTANCE / FACING · the pumpkin patch teaches ATTACKING / TARGETS / ELEMENTS */
    goat: [
      { t: 'ตอนนี้ตาคุณ — คลิกช่องว่างเพื่อเดินเข้าใกล้แพะ (เกมเลือกไพ่เดินให้เอง) · เดินพลาดกด Z ย้อนได้', done: () => coachState.moved },
      { t: 'แพะวิ่งหนีและขวิดสวนเบาๆ ได้ — ต้อนให้ชิดก่อนค่อยตี · คลิกแพะ แล้วเลือกไพ่โจมตีจากแถวไพ่ที่ขึ้นข้างตัวมัน (มีดาเมจโดยประมาณให้ดู)', done: () => (st.attacks || 0) > 0 || st.acted },
      { t: 'ลูกศรใต้ตัวคือทิศที่หัน · ตีจากด้านหลังแรงขึ้น ×1.2 · กด จบเทิร์น (Space) แล้วเลือกทิศหันหน้า', done: () => st.turns > coachState.t0 },
      { t: 'ตัวเอกทั้งสองยังไม่ล้มในเควสนี้ (เลือดลดได้แต่ไม่ต่ำกว่า 1) — ลองเดิน ตี และหันหน้าให้คล่องจนจับแพะครบ' }],
    pumpkin: [
      { t: '💧 ใบที่ 1 · คลื่นน้ำ (ไพ่ที่เรืองแสงในมือ) — ธาตุน้ำ ชนะ "ธาตุดิน" ซึ่งเป็นธาตุของฟักทอง · วิธีใช้: คลิกฟักทอง 1 ลูกบนสนาม แล้วคลิกไพ่ใบนี้ · ลูกศรเขียว ▲ มุมไพ่ = ได้เปรียบเป้าที่เลือกอยู่ (ดาเมจ ×1.3)', spot: 'tide' },
      { t: '⚡ ใบที่ 2 · อัสนีบาต — ธาตุสายฟ้า ชนะ "ธาตุลม" ซึ่งเป็นธาตุของด้วงกินใบ · วิธีใช้: คลิกด้วงตัวเล็ก แล้วคลิกไพ่ใบนี้ · ลองคลิกสลับฟักทอง ↔ ด้วง แล้วดูลูกศรบนไพ่เปลี่ยนตามเป้าที่เลือก (เขียว ▲ = ได้เปรียบ · แดง ▼ = เสียเปรียบ ×0.7)', spot: 'thunder' },
      { t: 'ลองดูเอง: ครั้งแรกให้ใช้ ⚡ อัสนีบาต ตีฟักทองก่อน (คลิกฟักทอง → ไพ่ที่เรืองแสง) จะได้เห็นว่าตีเสียเปรียบเป็นอย่างไร', spot: 'thunder', done: () => st.loan?.force?.done },
      { t: 'เห็นไหม? ธาตุสายฟ้าแพ้ผืนดิน ดาเมจเหลือ ×0.7 · จากนี้ใช้ 💧 คลื่นน้ำ ตีฟักทอง (×1.3) และ ⚡ ตีด้วง (×1.3) · ฟักทองลูกหนึ่งรับตีราว 2–3 ครั้ง', spot: 'tide', done: () => (st.log || []).filter(x => /ชนะ/.test(x)).length > 0 },
      { t: 'ด้วงกินใบ: ⚡ อัสนีบาต (ชนะทาง) ตีทีเดียวล้ม แต่ถ้าใช้ไพ่ผิดธาตุ (ลูกศรแดง ▼) มันจะทนได้ ต้องตีซ้ำ — กำจัดก่อนจะกัดกวนคุณ · ตีฟักทองจนล้ม มันจะเด้งเป็นฟักทอง (นับเป็นเก็บเกี่ยวแล้ว) แล้วค่อยๆ หายไป' },
      { t: 'ระวัง! ถ้าฟักทองลูกหนึ่งเริ่มสั่น มันอาจวิวัฒน์ — บอสฟักทองใช้เถาวัลย์ระยะไกลพันธนาการ (เดินไม่ได้ 1 เทิร์น) และตีระยะใกล้เบาๆ' },
      { t: 'ใช้ไพ่ธาตุที่ชนะทาง (ดูลูกศร ▲ บนไพ่หลังคลิกเป้า) และตีจากด้านหลัง ×1.2 · ไม่ต้องกลัว — ตัวเอกเลือดไม่ต่ำกว่า 1' }],
    expedition: [
      { t: 'แรงหมด? กด ดูดซับคริสตัล ฟื้นแรง +15 (ใช้ 1 คริสตัล) · หรือ หลอมคริสตัล สลับไพ่ใหม่ทั้งมือ (1 ครั้ง/เทิร์น)' },
      { t: 'หญ้าสูง/มอสคือกำบัง โดนตี −30% · ถอยไปยืนตอนเลือดน้อย' },
      { t: 'การ์ดปีนป่าย กระโจน หินถล่ม ใช้ความสูงให้ได้เปรียบ · ผลักศัตรูตกผาเสีย HP เพิ่ม' }]
  };
  function coach() {
    if (EDIT) return;
    const list = TUT && COACH[TUT]; let d = document.getElementById('fbCoach');
    if (!list || !st || st.outcome || coachState.i >= list.length) { d?.remove(); try { spotCard(null) } catch (e) { } return }
    const c = list[coachState.i]; if (c.done && c.done()) { coachState.i++; sfx('cast', .25); return coach() }
    if (coachSeen.has(coachState.i)) {   /* understood: a step with no condition is finished · a step that waits for an action stays closed until that action happens (then the next step appears above) */
      if (!c.done) { coachState.i++; return coach() }
      d?.remove(); try { spotCard(null) } catch (e) { } return
    }
    if (!d) { d = document.createElement('div'); d.id = 'fbCoach'; document.body.append(d); d.onclick = e => { if (e.target.closest('[data-c="ok"]')) { coachSeen.add(coachState.i); coachSave(); sfx('cast', .2); coach() } } }
    const html = `<small>📘 บทเรียน ${coachState.i + 1}/${list.length}</small><span>${esc(c.t)}</span><button data-c="ok" title="ปิดข้อนี้ — ข้อถัดไปจะขึ้นเองเมื่อถึงเงื่อนไข">เข้าใจแล้ว</button>`;
    if (d.dataset.k !== TUT + coachState.i) { d.dataset.k = TUT + coachState.i; d.innerHTML = html; d.classList.remove('on'); void d.offsetWidth; d.classList.add('on') }
    spotCard(c.spot);
  }
  /* v98.598 · the card the coach is talking about glows in the hand (re-applied after every hand redraw) */
  function spotCard(id) {
    if (!document.getElementById('fbSpotCss')) { const x = document.createElement('style'); x.id = 'fbSpotCss'; x.textContent = '#fbActions button.fb-spot{outline:3px solid #ffd77a;outline-offset:2px;box-shadow:0 0 22px #ffd77a,0 0 6px #fff8;animation:fbSpot 1.1s ease-in-out infinite}.fb-card.fb-spot{outline:3px solid #ffd77a;outline-offset:2px;box-shadow:0 0 22px #ffd77a,0 0 6px #fff8;animation:fbSpot 1.1s ease-in-out infinite;position:relative;z-index:5}@keyframes fbSpot{50%{box-shadow:0 0 34px #ffe9a8,0 0 10px #fff;transform:translateY(-4px)}}'; document.head.append(x) }
    document.querySelectorAll('.fb-spot').forEach(e => e.classList.remove('fb-spot')); if (id) document.querySelectorAll(String(id)[0] === '#' ? id : '.fb-card[data-id="' + id + '"]').forEach(e => e.classList.add('fb-spot'));   /* '#fbAuto' = any element by selector */
  }
  /* ---------- v97.15 · controlled companions (B14): on an unlocked companion's CT turn the battle waits for the player.
     Click a cell = walk (its own move points) · click an enemy = show the hit (≈ damage, walking in if needed), click again = do it ·
     ✦ = its signature skill (no crystal, usual cooldown) · 🤖 = let the AI play this one (also for later turns, until switched back) ·
     Space / ⏭ = end the turn and pick its facing. ---------- */
  /* v97.93 · C10 first-time tips for the battle rules (js/tips.js · numbers from js/flat-battle.js) — one new one per battle */
  const BATTLE_TIPS = [
    ['b_element', 'ธาตุแพ้ชนะ', ['ตีธาตุที่ชนะทาง แรงขึ้น ×1.3 · ตีธาตุที่แพ้ทาง เบาลง ×0.7', 'ดูธาตุของศัตรูได้ที่แผงข้อมูลยูนิต · ตารางธาตุ ◈ อยู่ในเมนูหมู่บ้าน', 'การ์ดเวทแต่ละใบมีธาตุของมัน เลือกใบที่ชนะทาง'], 'assets/icons/pack/fusion.webp'],
    ['b_height', 'ความสูงของสนาม', ['ยืนสูงกว่าเป้า ตีแรงขึ้น 10% ต่อระดับ · อยู่ต่ำกว่าก็เบาลง', 'ตีประชิดได้แค่ต่างระดับไม่เกิน 1 · การ์ดบางใบ เช่น กระโจนฟาด ตีลงจากที่สูงได้', 'ผลักศัตรูตกที่สูงทำดาเมจเพิ่ม'], 'assets/icons/pack/power-up.webp'],
    ['b_back', 'ตีจากด้านหลัง', ['ตีจากด้านหลังของเป้า แรงขึ้น ×1.2 · จากด้านข้าง ×1.1', 'ทุกตัวหันหน้าไปทางที่เดินหรือโจมตีล่าสุด · ตอนจบตาเลือกทิศที่จะหันได้', 'ศัตรูที่ฉลาดจะพยายามอ้อมไปตีหลังเราเหมือนกัน'], 'assets/icons/pack/target.webp']
  ];
  function battleTip() { const T = window.Tips; if (!T) return; for (const [k, title, lines, icon] of BATTLE_TIPS) if (!T.seen(k)) { setTimeout(() => T.once(k, title, lines, icon), 900); return } }
  let pendAlly = null;
  async function afterAI() { if (st.outcome) { refresh(); finish(); return } if (st.turn === 'ally') return enterAlly(); await startTurnShow(false) }
  function enterAlly() { window.Tips?.once('b_ally', 'สั่งเพื่อนร่วมทีม', ['เพื่อนที่ปลดล็อกแล้วรอให้คุณสั่งในตาของเขา', 'คลิกช่อง = เดิน · คลิกศัตรู = ดูดาเมจที่จะทำ คลิกซ้ำ = โจมตี', '✦ = ท่าประจำตัว · 🤖 = ให้ AI เล่นตัวนี้แทน · Space = จบตาแล้วเลือกทิศ'], 'assets/icons/menu/party.webp'); walks = []; pendAlly = null; pend = null; markAuto(); const u = st.cur; actUnit = u; document.body.classList.add('fb-ally'); hint('ตาของ ' + u.name + ' · คลิกช่องเพื่อเดิน · คลิกศัตรูเพื่อตี · Space จบเทิร์น'); floatText(u, 'YOUR MOVE', '#ffe08a', true); sfx('cast', .3); refresh() }
  function allyBar() {
    let d = document.getElementById('fbAlly'); const on = st && st.turn === 'ally' && !st.outcome && st.cur;
    if (!on) { d?.remove(); document.body.classList.remove('fb-ally'); return }
    if (!d) { d = document.createElement('div'); d.id = 'fbAlly'; document.body.append(d); d.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a || busy) return; if (a === 'end') endAllyTurn(); else if (a === 'undo') undoWalk(); else if (a === 'skill') allySkillCtl(e.target.closest('[data-a]').dataset.sk); else if (a === 'auto') allyAutoCtl() } }
    const u = st.cur;
    d.innerHTML = `<b>${esc(u.name)}</b><small>Lv.${u.level || 1} · เดิน ${st.mp} · ระยะ ${u.range}${st.acted ? ' · ทำแล้ว' : ''}</small>
      ${FB.skillsOf(u).map(sk => `<button data-a="skill" class="${sk.dark ? 'dk' : ''}" data-sk="${sk.id}" ${st.acted || FB.restOf(u, sk) || sk.dark && u.darkUsed || sk.cancel && u.cancelUsed >= sk.cancel ? 'disabled' : ''} title="${esc(sk.name + (sk.desc ? ': ' + sk.desc : ''))}">✦ ${esc(sk.name)}${FB.restOf(u, sk) ? ' (' + FB.restOf(u, sk) + ')' : ''}${sk.dark ? `<small>${esc(sk.cost)}</small><small>${esc(sk.warn)}</small>` : ''}</button>`).join('')}
      <button data-a="undo" ${st.acted || !walks.length ? 'disabled' : ''}>↶ ย้อนเดิน</button><button data-a="auto" title="ให้ AI เล่นคนนี้แทน (สลับกลับได้ที่แผงซ้าย)">🤖 AI เล่นแทน</button><button data-a="end" class="ok">⏭ จบเทิร์น <small>Space</small></button>`;
  }
  /* v98.368 · pointer → unit anchor: the nearest lattice corner (fp 2) or the cell under the pointer (fp 1); a unit's block is the cells u..u+FP-1 */
  const anchorAt = g => FP > 1 ? { u: Math.round(g.u) - FP / 2, v: Math.round(g.v) - FP / 2 } : { u: Math.floor(g.u), v: Math.floor(g.v) };
  const inBlock = (u, g) => { const f = u.fp || FP; return g.u >= u.u && g.u < u.u + f && g.v >= u.v && g.v < u.v + f };
  function allyClick(wp) {
    const g = inv(wp.x, wp.y), to = anchorAt(g);
    const m = FB.monsters(st).find(u => u.hp > 0 && (inBlock(u, g) || (() => { const p = project(u.vu, u.vv); return Math.abs(wp.x - p.x) < 30 && wp.y < p.y + 6 && wp.y > p.y - UNIT * 1.5 })()));
    if (m) return allyEnemy(m);
    pendAlly = null; heroMove(to);
  }
  async function allyEnemy(m) {
    if (pendAlly && pendAlly.id === m.id) { const p = pendAlly; pendAlly = null; if (p.to) { await heroMove(p.to); const u = st.cur; if (u.u !== p.to.u || u.v !== p.to.v) return }
      const u = st.cur, before = FB.look(st), r = FB.allyHit(st, m.id); if (!r.ok) { flash(r.reason); return } cover(before); walks = []; busy = true; hudSync(); try { await unitAttack(u, m, r); if (r.more) await playSteps(r.more); if (r.cared) await playSteps(r.cared); } finally { uncover(); busy = false } refresh(); if (st.outcome) finish(); return }
    FB.setTarget(st, m.id); const p = FB.allyPlan(st, m.id); if (p.reason) { pendAlly = null; flash(p.reason); return }
    pendAlly = { id: m.id, ...p }; floatText(m, '≈ −' + p.est + (p.kill ? ' ☠' : ''), p.kill ? '#ffe14d' : '#ffd0a0', true); hint((p.to ? 'เดินเข้าไปแล้วตี' : 'ตี') + ' ' + m.name + ' · คลิกอีกครั้งเพื่อยืนยัน'); hudSync();
  }
  async function allySkillCtl(sk) { const u = st.cur, before = FB.look(st), r = FB.allySkillNow(st, sk); if (!r.ok) { flash(r.reason); return } cover(before); walks = []; busy = true; hudSync(); try { await playSkill(r); if (r.cared) await playSteps(r.cared); if (r.more) await playSteps(r.more) } finally { uncover(); busy = false } refresh(); if (st.outcome) finish() }
  async function allyAutoCtl() { if (noAuto()) { flash('บทฝึกต่อสู้ · ยังใช้ Auto ไม่ได้'); return } const u = st.cur; u.autoCtl = true; busy = true; try { const before = FB.look(st), steps = FB.allyAuto(st); cover(before); await playSteps(steps) } finally { busy = false } await finishAlly(false) }
  async function endAllyTurn() { if (busy || st.turn !== 'ally' || facing) return; if (!(await pickFacing(st.cur))) return; await finishAlly(true) }
  async function finishAlly() { pendAlly = null; walks = []; busy = true; document.body.classList.remove('fb-ally'); try { const before = FB.look(st), r = FB.endAllyTurn(st); cover(before); refresh(); await playSteps(r.steps) } finally { actUnit = null; busy = false } await afterAI() }
  /* ---------- v97.08 · pause menu (Esc / ☰): restart, flee, element chart, controls — kept off the main HUD so they can't be hit by mistake ---------- */
  let pauseEl = null;
  function pauseMenu() {
    if (pauseEl) { pauseEl.remove(); pauseEl = null; return }
    if (!st || facing) return;
    const d = document.createElement('div'); d.id = 'fbPause'; pauseEl = d;
    const canAct = !busy && st.turn === 'hero' && !st.outcome;
    d.innerHTML = `<div class="box"><b>หยุดเกม</b><small>${esc(goalLine())}</small>
      <button data-a="resume">▶ เล่นต่อ</button><button data-a="log">📜 บันทึกการต่อสู้</button><button data-a="help">❓ วิธีเล่น</button><button data-a="el">◈ ตารางธาตุ</button><button data-a="keys">⌨ ปุ่มควบคุม</button><button data-a="opt">⚙ เสียงและภาพ</button>
      ${EMBED ? (st.flee ? '<p style="margin:6px 0;font-size:13px;color:#bfe8ff">🏃 หนีได้ที่ช่องสีฟ้า "ทางหนี" บนสนามเท่านั้น — พาตัวเอกเดินไปถึงช่องนั้น</p>' : '') : `<button data-a="new" class="warn">⟲ เริ่มการต่อสู้ใหม่</button>`}
      <div class="keys" hidden>คลิกศัตรู · Tab = เลือกเป้าและดูการ์ดที่ดีที่สุด<br>คลิกซ้ำ · Enter = โจมตีตามที่แสดง<br>คลิกช่อง = เดิน (ใช้ไพ่เดินให้เอง)<br>1–9 = ใช้ไพ่ต่อสู้ใบนั้น · Z / Backspace = ย้อนเดิน<br>Space = จบเทิร์น แล้วเลือกทิศด้วยลูกศร · A = Auto<br>Q / E = หมุนกล้อง · Esc = เมนูนี้</div>
      <div class="opt" hidden>${(() => { const P = window.BattlePolish || {}; return `<label>🔊 เสียงเอฟเฟกต์ <input type="range" min="0" max="1" step=".05" data-o="volume" value="${P.volume ?? .65}"></label><label>🎵 เพลง <input type="range" min="0" max="1" step=".05" data-o="musicVolume" value="${P.musicVolume ?? .3}"></label><label><input type="checkbox" data-o="shake" ${P.shake === false ? '' : 'checked'}> จอสั่นตอนโดนตี</label>` })()}</div></div>`;
    document.body.append(d);
    d.querySelectorAll('[data-o]').forEach(x => x.oninput = x.onchange = () => { window.BattlePolish?.set(x.dataset.o, x.type === 'checkbox' ? x.checked : +x.value); if (x.dataset.o === 'volume') sfx('sword', .5) });   /* v97.31 · B13 */
    d.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (e.target === d) a || pauseMenu(); if (!a) return;
      if (a === 'resume') pauseMenu(); else if (a === 'log' || a === 'help') { pauseMenu(); if (hud) hud.dataset.open = a } else if (a === 'el') { pauseMenu(); window.ElementWheel?.showChart() } else if (a === 'keys') d.querySelector('.keys').hidden = !d.querySelector('.keys').hidden;
      else if (a === 'opt') d.querySelector('.opt').hidden = !d.querySelector('.opt').hidden;
      else if (a === 'flee') { const b = e.target.closest('button'); if (b.dataset.sure) { pauseMenu(); if (!busy && st.turn === 'hero' && !st.outcome) report('flee') } else { b.dataset.sure = 1; b.textContent = 'กดอีกครั้งเพื่อหนี' } }
      else if (a === 'new') { const b = e.target.closest('button'); if (b.dataset.sure) { pauseMenu(); document.querySelectorAll('.fb-show,.fb-fly,#fbBar').forEach(x => x.remove()); build(); userCam = wheeled = held = false; lookU = shot = null; userZ = 1; cam.set = false; startTurnShow(true) } else { b.dataset.sure = 1; b.textContent = 'กดอีกครั้งเพื่อเริ่มใหม่' } } };
  }
  addEventListener('keydown', e => {
    if (EDIT || !ON || !st || facing || e.target.closest?.('input,textarea') || e.repeat) return;
    if (e.key === 'Escape') { if (pickEl) closePick(); else if (pauseEl) pauseMenu(); else if (pend) { pend = null; markAuto() } else if (!document.querySelector('dialog[open]')) pauseMenu(); return }
    if (pauseEl || busy || st.outcome) return;
    const k = e.key.toLowerCase();
    if (st.turn === 'ally') { if (k === ' ') { e.preventDefault(); endAllyTurn() } else if (k === 'z' || k === 'backspace') { e.preventDefault(); undoWalk() } else if (k === 'enter' && pendAlly) { e.preventDefault(); const m = st.units.find(u => u.id === pendAlly.id); if (m) allyEnemy(m) } else if (k === 'tab') { e.preventDefault(); const ms = FB.monsters(st).filter(m => m.hp > 0); const i = ms.findIndex(m => m.id === pendAlly?.id); pendAlly = null; if (ms.length) allyEnemy(ms[(i + 1) % ms.length]) } return }
    if (st.turn !== 'hero') return;
    if (k === ' ') { e.preventDefault(); endHeroTurn() }
    else if (k === 'z' || k === 'backspace') { e.preventDefault(); undoWalk() }
    else if (k === 'a') setAuto(!auto)
    else if (k === 'tab') { e.preventDefault(); const ms = FB.monsters(st).filter(m => m.hp > 0); if (!ms.length) return; const i = ms.findIndex(m => m.id === (pend?.id || st.target)); pend = null; onEnemy(ms[(i + (e.shiftKey ? ms.length - 1 : 1)) % ms.length]) }

    else if (/^[qwe]$/.test(k) && !e.ctrlKey && !e.metaKey && !e.altKey && window.BattleLeather?.on) { const b = hand && window.BattleLeather.nth(hand, 'qwe'.indexOf(k), '#fbMove'); if (b) cardClick(b) }
    else if (/^[1-9]$/.test(k)) { const b = hand && (window.BattleLeather ? window.BattleLeather.nth(hand, +k - 1) : hand.querySelectorAll('#fbCombat .fb-card')[+k - 1]); if (b) cardClick(b) }
  });
  function click(wp) {
    if (WALK?.walking) { const q = inv(wp.x, wp.y); return WALK.click({ u: Math.floor(q.u), v: Math.floor(q.v) }, q) }
    if (st && st.turn === 'ally' && !busy && !st.outcome && !facing) return allyClick(wp);
    if (!st || busy || st.outcome || st.turn !== 'hero' || facing) return;
    const g = inv(wp.x, wp.y), to = anchorAt(g);
    const m = FB.monsters(st).find(u => u.hp > 0 && (inBlock(u, g) || (() => { const p = project(u.vu, u.vv); return Math.abs(wp.x - p.x) < 30 && wp.y < p.y + 6 && wp.y > p.y - UNIT * 1.5 })()));
    closePick();
    if (m) { if (openAttackPick(m)) return; onEnemy(m); return }
    pend = null; markAuto(); if (openMovePick(to)) return; walkTo(to);
  }
  /* ---------- v98.359 · the card chooser ----------
     Click a foe that one or more cards in hand can hit from where you stand → a column of those cards (damage preview, element, stamina) opens beside it: pick one to attack.
     Click a cell you can reach → the move cards that would take you there open beside it: pick one, the hero walks. Out of reach → the old one-click planner (walk + attack). */
  let pickEl = null;
  function closePick() { pickEl?.remove(); pickEl = null }
  function pickCss() { if (document.getElementById('fbPickCss')) return; const c = document.createElement('style'); c.id = 'fbPickCss'; c.textContent = `#fbPick{position:fixed;z-index:70;width:238px;display:flex;flex-direction:column;gap:6px;padding:10px;border-radius:12px;background:linear-gradient(#2f2418f6,#1b140de6);border:1px solid #d8b46a;box-shadow:0 12px 30px #000a;font:13px VillageThai,system-ui,sans-serif;color:#f6e7bf;animation:fbPickIn .16s ease-out}@keyframes fbPickIn{from{opacity:0;transform:translateX(-8px)}}#fbPick h4{margin:0 0 2px;font:700 13px VillageThai,system-ui;color:#ffe2a8;display:flex;justify-content:space-between;gap:6px}#fbPick h4 i{font-style:normal;opacity:.7;font-weight:400;font-size:11px}#fbPick button.pk{display:grid;grid-template-columns:1fr auto;gap:1px 8px;text-align:left;padding:7px 9px;border-radius:8px;border:1px solid #8a6a2a;background:#3a2d1c;color:inherit;font:inherit;cursor:pointer}#fbPick button.pk:hover,#fbPick button.pk:focus-visible{background:#5a4528;border-color:#ffd88a;outline:0}#fbPick .pk b{font-weight:700}#fbPick .pk em{font-style:normal;color:#ffd0a0;font-weight:700}#fbPick .pk small{grid-column:1/-1;color:#c9b88f;font-size:11.5px}#fbPick .pk.best{border-color:#ffd25a}#fbPick.cards{width:auto;min-width:238px;max-width:min(560px,calc(100vw - 16px))}#fbPick button.pk.pkc{grid-template-columns:auto 1fr;align-items:center;gap:10px}#fbPick .pkf{display:flex;gap:5px}#fbPick .pkcard{position:relative;display:block;width:84px;flex:none}#fbPick .pkcard .fb-tag{position:absolute;z-index:3;left:3px;right:3px;bottom:3px;padding:2px 3px;border-radius:5px;background:#101a17e6;color:#f6e7c1;font-size:10.5px;line-height:1.25;text-align:center}#fbPick .pkcard .fb-tag b{display:block;font-size:11px;color:#fff}#fbPick .pkf .face{width:84px;aspect-ratio:750/1101;border-radius:8px;overflow:hidden;flex:none;box-shadow:0 3px 8px #0008}#fbPick.cards .pkt b{font-size:14px}#fbPick.cards .pkt em{color:#9a4a12!important}#fbPick.cards .pkt small{color:#6b5232!important}#fbPick .pkf .face .gcard{width:100%}#fbPick .pkt{display:grid;grid-template-columns:1fr auto;gap:2px 8px;align-content:center;min-width:120px}#fbPick .pkt small{grid-column:1/-1}#fbPick .pkgo{display:inline-block;margin-top:9px;padding:.45em 1.1em;border-radius:10px;border:1px solid #7a4b06;background:linear-gradient(#f0c560,#c9902e);color:#2a1a06;font-weight:800;font-size:1.02em;box-shadow:0 2px 6px #0007;white-space:nowrap}#fbPick .pk:hover .pkgo,#fbPick .pk:focus .pkgo{filter:brightness(1.1);box-shadow:0 0 0 2px #fff,0 2px 8px #0009}`; document.head.append(c) }
  function scrOf(vu, vv) { const q = project(vu, vv), k = scale * zoom, r = cv.getBoundingClientRect(); return { x: r.left + (q.x - WORLD_W / 2) * k + W / 2 + pan.x, y: r.top + (q.y - WORLD_H / 2) * k + H / 2 + pan.y } }
  function showPick(title, sub, rows, vu, vv) {
    pickCss(); closePick(); const el = pickEl = document.createElement('div'); el.id = 'fbPick';
    /* v98.1078 · each choice shows the card's own picture, as in the hand row (the hand card's face is copied; a card not in the hand is rendered) */
    const faceOf = f => { const b = handBtn(f.group, f.uid), fc = b?.querySelector('.face'), tg = b?.querySelector('.fb-tag'); return `<span class="pkcard">${fc ? fc.outerHTML : `<div class="face">${faceHTML(f.group, f.id, true)}</div>`}${tg ? tg.outerHTML : `<span class="fb-tag"><b>${esc(cardName(f.group, f.id))}</b>${esc(cardLine(f.group, f.id))}</span>`}</span>` };
    el.innerHTML = `<h4><span>${esc(title)}</span><i>${esc(sub)} · Esc ปิด</i></h4>` + rows.map((r, i) => `<button type="button" class="pk${r.faces?.length ? ' pkc' : ''}${i === 0 && r.best ? ' best' : ''}" data-i="${i}">${r.faces?.length ? `<span class="pkf">${r.faces.map(faceOf).join('')}</span><span class="pkt"><b>${esc(r.name)}</b><em>${esc(r.badge)}</em><small>${esc(r.note)}</small>${r.go ? `<span class="pkgo">${esc(r.go)}</span>` : ''}</span>` : `<b>${esc(r.name)}</b><em>${esc(r.badge)}</em><small>${esc(r.note)}</small>`}</button>`).join('');
    if (rows.some(r => r.faces?.length)) el.classList.add('cards');
    document.body.append(el); const p = scrOf(vu, vv), w = el.offsetWidth || 238, h = el.offsetHeight;
    el.style.left = Math.max(8, Math.min(innerWidth - w - 8, p.x + 56)) + 'px'; el.style.top = Math.max(70, Math.min(innerHeight - h - 150, p.y - h / 2 - 30)) + 'px';
    el.onclick = async e => { const b = e.target.closest('button.pk'); if (!b) return; const r = rows[+b.dataset.i]; closePick(); if (r?.run) await r.run() };
    el.addEventListener('pointerdown', e => e.stopPropagation()); el.querySelector('button.pk')?.focus({ preventScroll: true });
  }
  function openAttackPick(m) {
    const all = FB.attackOptions(st, m.id); if (!all.length) return false;
    const cnt = {}; for (const o of all) cnt[o.id] = (cnt[o.id] || 0) + 1; const opts = all.filter((o, i) => all.findIndex(x => x.id === o.id) === i);   /* identical copies are listed once (×n) */
    FB.setTarget(st, m.id); pickU = m; sfx('cast', .25); hudSync(); handSync(); pend = null; markAuto();
    const rows = opts.map((o, i) => { const E = window.ElementWheel?.info(o.el); return { name: (E ? E.icon + ' ' : '') + cardName('combat', o.id) + (cnt[o.id] > 1 ? ' ×' + cnt[o.id] : ''), badge: '≈ −' + o.pv.total + (o.pv.kill ? ' ☠' : ''), note: (o.pv.hits > 1 ? o.pv.hits + ' ครั้ง · ' : '') + (o.pv.notes.length ? o.pv.notes.join(' · ') + ' · ' : '') + 'แรง ' + o.stamina, best: i === 0, faces: [{ group: 'combat', uid: o.uid, id: o.id }],
      run: async () => { FB.setTarget(st, m.id); const b = handBtn('combat', o.uid); if (b) await cardClick(b) } } });
    showPick('ใช้ไพ่ไหนโจมตี ' + m.name + '?', 'ไพ่ที่ใช้ได้ ' + rows.length + ' ใบ', rows, m.vu, m.vv); return true;
  }
  function openMovePick(to) {
    const w = FB.walkOptions(st, to); if (w.reason || w.free) return false;
    if (!w.cards.length) {   /* v98.1078 · only two steps reach it (yellow layer): offer that pair, with both card pictures */
      const o = FB.walkPlan?.(st, to); if (!o || o.steps.length < 2) return false;
      const nm = s => s.emergency ? 'เดินฉุกเฉิน' : cardName('movement', s.id), cards = o.steps.filter(s => !s.emergency);
      showPick('ใช้ไพ่เดิน 2 ขั้น?', 'ช่องเหลือง', [{ name: o.steps.map(nm).join(' + '), badge: 'เดิน +' + o.move, note: 'ใช้ ' + cards.length + ' คริสตัล · แรง ' + o.stamina, best: true, go: 'ใช้ทั้ง ' + cards.length + ' ใบ ▶', faces: cards.map(s => ({ group: 'movement', uid: s.uid, id: s.id })), run: async () => { if (await playWalkSteps(o)) await heroMove(to) } }], to.u + OFF, to.v + OFF); return true;
    }
    const cnt = {}; for (const c of w.cards) cnt[c.id] = (cnt[c.id] || 0) + 1; const uniq = w.cards.filter((c, i) => w.cards.findIndex(x => x.id === c.id) === i);
    const rows = uniq.map((c, i) => ({ name: cardName('movement', c.id) + (cnt[c.id] > 1 ? ' ×' + cnt[c.id] : ''), badge: 'เดิน +' + c.move, note: 'ใช้ ' + c.cost + ' แต้ม · แรง ' + c.stamina, best: i === 0, faces: [{ group: 'movement', uid: c.uid, id: c.id }],
      run: async () => { const b = handBtn('movement', c.uid); if (!b) return; await cardClick(b); await heroMove(to) } }));
    showPick('ใช้ไพ่เดินใบไหน?', 'ถึงช่องนี้ได้ ' + rows.length + ' ใบ', rows, to.u + OFF, to.v + OFF); return true;
  }
  /* ---------- v97.08 · one-click play: the game picks the card ----------
     click an enemy: it becomes the target and the best card for it shows (gold); click it again to play — walking next to it first
     (with a move card if needed) when no card reaches it from here. Click a cell: walk there, playing the smallest move card that reaches it.
     Cards can still be played by hand as before. */
  let pend = null, walks = [], facing = null, faceDraw = null, tbHover = null;   /* faceDraw: while the facing wedges are up, the two BACK arrows (north side of the screen) are painted on the canvas BEHIND the fighter */
  const handBtn = (group, uid) => hand?.querySelector(`.fb-card[data-group="${group}"][data-uid="${uid}"]`);
  function markAuto() { hand?.querySelectorAll('.fb-card.auto').forEach(e => e.classList.remove('auto')); if (!pend) return; handBtn('combat', pend.combatUid)?.classList.add('auto'); if (pend.moveUid) handBtn('movement', pend.moveUid)?.classList.add('auto') }
  /* v98.1006 · clicking a foe no card can reach from here: NO walk-and-attack — say why and what to do (walk next to it first with a move card) */
  async function onEnemy(m) {
    FB.setTarget(st, m.id); sfx('cast', .25); hudSync(); handSync(); pend = null; markAuto();
    floatText(m, 'TARGET', '#ffd25a', true); flash(FB.attackWhy(st, m.id) || 'ไม่มีไพ่โจมตีที่ถึงเป้านี้');
  }
  async function walkTo(to) {
    const p = FB.autoWalk(st, to);
    if (!p.reason && p.moveCard == null && !p.emergency) { await heroMove(to); return }   /* the walking points already in hand reach it */
    const o = FB.walkPlan ? FB.walkPlan(st, to) : null;   /* v98.1078 · the cheapest one- or two-step way (green / yellow layer) */
    if (!o) { flash(p.reason || 'เดินไม่ถึง'); return }
    if (!(await playWalkSteps(o))) return;
    await heroMove(to);
  }
  /* plays the walking steps of a plan in order: move cards (they fly up from the hand) and/or the emergency step → false when one fails */
  /* v98.1100 · renamed (was a second `playSteps`, which silently REPLACED the enemy/ally turn animator above: ending the turn threw `o.steps is not iterable` and left the battle stuck with every button greyed) */
  async function playWalkSteps(o) {
    if (busy) return false; const uids = o.steps.filter(x => !x.emergency).map(x => x.uid); if (uids.length && !playMoves(uids)) return false;
    if (o.steps.some(x => x.emergency)) { const e = FB.playEmergency(st); if (!e.ok) { flash(e.reason); return false } floatText(FB.hero(st), 'เดินฉุกเฉิน +1', '#ffd25a', true); hint('เดินฉุกเฉิน: ไม่มีไพ่เดินที่ใช้ได้ — เดินฟรี 1 ช่อง (ไม่เสียคริสตัล)'); hudSync() }
    return true;
  }
  function hint(text) { let d = document.getElementById('fbHint'); if (!d) { d = document.createElement('div'); d.id = 'fbHint'; document.body.append(d) } d.textContent = text; d.classList.remove('on'); void d.offsetWidth; d.classList.add('on'); clearTimeout(hint.t); hint.t = setTimeout(() => d.classList.remove('on'), 4200) }
  /* ---------- v97.08 · undo a walk until the hero acts ---------- */
  function undoWalk() {
    if (busy || !st || (st.turn !== 'hero' && st.turn !== 'ally') || st.outcome) return;
    if (st.acted || (st.attacks || 0) > 0 || !walks.length) { flash(st.acted || (st.attacks || 0) > 0 ? 'โจมตีแล้ว ย้อนการเดินไม่ได้' : 'ยังไม่ได้เดิน'); return }
    const w = walks.pop(), h = FB.actor(st); h.u = w.from.u; h.v = w.from.v; h.vu = h.u + OF(h); h.vv = h.v + OF(h); h.face = w.face; h.dir = w.dir; st.mp += w.cost;
    pend = null; sfx('cast', .2); floatText(h, 'UNDO', '#bfe8ff', true); refresh();
  }
  /* ---------- v97.08 · FFT end of turn: pick where the hero faces (hits from behind ×1.2, from the side ×1.1) ---------- */
  const FACE_TIP = .87;   /* where the tip of a facing arrow ends, in cells from the fighter (its base is at .5) · was 1.1, too big */
  const FACES = [['SE', 1, 0], ['SW', 0, 1], ['NW', -1, 0], ['NE', 0, -1]];
  function faceNearest(u) { let best = null, bd = 1e9; for (const o of FB.opponents(st, u)) { const d = FB.dist(u, o); if (d < bd) { bd = d; best = o } } if (best) { u.face = u.dir = FB.faceOf(u, best) } }
  /* v98.632 · the facing marker = the user's 3D teal/gold arrow block (assets/fx/facing/<dir>-normal|selected.webp, anchors in facing-arrows.json). Its short base sits half a cell in front of the fighter, the sharp tip points along the cell edge (placed on the battle lattice and projected with the same camera as the units, so it scales with zoom). It slides in/out along its own axis by 20 % of its length, and the one being pointed at (the next choice) gets a pulsing gold aura + the 'selected' picture. */
  const FBLK = { NW: { b: [.6543, .6060], t: [.2600, .4089] }, NE: { b: [.3457, .6060], t: [.7400, .4089] }, SW: { b: [.6543, .4517], t: [.2600, .6489] }, SE: { b: [.3457, .4517], t: [.7400, .6489] } };
  function facingWedge(h, du, dv, f) {
    const at = (a, b) => screenOf({ vu: h.vu + du * a - dv * b, vv: h.vv + dv * a + du * b }), A = at(.5, 0), B = at(FACE_TIP, 0), mid = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
    /* v98.921 · the arrow PICTURE follows where the arrow really sits on the SCREEN (B − A), not the lattice name: on a map whose camera is turned the names no longer match the screen, and every arrow pointed one step counter-clockwise */
    if (LIVE()) {   /* v98.1657 · a solid block seen through the fight's own camera (js/facing-arrow-gl.js) */
      const L = LIVE(), r = cv.getBoundingClientRect(), foot = { u: h.vu, v: h.vv, y: window.FieldHeight ? liveY(FieldHeight.liftAt(h.vu, h.vv)) : 0 }, n = FacingArrowGL.make(L, foot, du, dv, false), s = n && FacingArrowGL.make(L, foot, du, dv, true);
      if (n && s) { const vx = n.to.x - n.from.x, vy = n.to.y - n.from.y, len = Math.hypot(vx, vy) || 1; for (const [c, k] of [[n.cv, 'n'], [s.cv, 's']]) { c.className = 'fi ' + k; c.style.cssText = `width:${n.w}px;height:${n.h}px;left:0;top:0` }
      return { back: vy < -len * .1 && L.bird() < .5, x: r.left + pan.x + n.x + n.w / 2, y: r.top + pan.y + n.y + n.h / 2, w: n.w, h: n.h, left: n.w / 2, top: n.h / 2, ang: Math.atan2(vy, vx), svg: '', pics: [n.cv, s.cv], raw: n, cell: len / .08 * .2 } } }
    const sk = (B.y - A.y < 0 ? 'N' : 'S') + (B.x - A.x < 0 ? 'W' : 'E'), K = FBLK[sk], vx = (K.t[0] - K.b[0]) * 128, vy = (K.t[1] - K.b[1]) * 128, s = Math.hypot(B.x - A.x, B.y - A.y) / Math.hypot(vx, vy), len = Math.hypot(vx, vy) * s, size = 128 * s;
    const ox = (.5 - (K.b[0] + K.t[0]) / 2) * size, oy = (.5 - (K.b[1] + K.t[1]) / 2) * size, bw = Math.abs(vx) * s + len * .5, bh = Math.abs(vy) * s + len * .5, nm = d => `assets/fx/facing/${sk.toLowerCase()}-${d}.webp`;
    const svg = `<u class="aura" style="width:${(len * 1.7).toFixed(1)}px;height:${(len * 1.05).toFixed(1)}px"></u><img class="fi n" src="${nm('normal')}" alt="" draggable="false" style="width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;left:calc(50% + ${(ox - size / 2).toFixed(1)}px);top:calc(50% + ${(oy - size / 2).toFixed(1)}px)"><img class="fi s" src="${nm('selected')}" alt="" draggable="false" style="width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;left:calc(50% + ${(ox - size / 2).toFixed(1)}px);top:calc(50% + ${(oy - size / 2).toFixed(1)}px)">`;
    return { back: B.y - A.y < 0, x: mid.x, y: mid.y, w: bw, h: bh, left: bw / 2, top: bh / 2, ang: Math.atan2(vy, vx), svg, cell: len / .08 * .2 };
  }
  /* v98.1058 · the back arrows (those that point up the screen) are drawn on the canvas just before the fighter, so the body covers them and they only show through its transparent parts */
  function drawFaceBack(g, t) {
    const fd = faceDraw; if (!fd) return; const h = fd.h;
    if (LIVE()) { const k = scale * zoom; for (const b of fd.btns || []) { if (!b.back || !b.pics) continue; const w = -Math.cos((performance.now() - fd.t0) / 1100 * Math.PI) * .1 * b.cell * .08 / .2, n = b.raw;   /* the block slides along its own axis, as the front ones do */
      g.drawImage(b.pics[fd.on === b.f ? 1 : 0], (n.x + Math.cos(b.ang) * w - W / 2) / k + WORLD_W / 2, (n.y + Math.sin(b.ang) * w - H / 2) / k + WORLD_H / 2, n.w / k, n.h / k) } return }
    for (const [f, du, dv] of FACES) {
      const at = (a, b) => project(h.vu + du * a - dv * b, h.vv + dv * a + du * b), A = at(.5, 0), B = at(FACE_TIP, 0); if (B.y - A.y >= 0) continue;
      const sk = 'N' + (B.x - A.x < 0 ? 'W' : 'E'), K = FBLK[sk], vx = (K.t[0] - K.b[0]) * 128, vy = (K.t[1] - K.b[1]) * 128, s = Math.hypot(B.x - A.x, B.y - A.y) / Math.hypot(vx, vy), len = Math.hypot(vx, vy) * s, size = 128 * s;
      const ox = (.5 - (K.b[0] + K.t[0]) / 2) * size, oy = (.5 - (K.b[1] + K.t[1]) / 2) * size, mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, ang = Math.atan2(vy, vx), nud = Math.sin(t / 1100 * Math.PI * 2 / 2) * .1 * len, on = fd.on === f;
      const pic = im('assets/fx/facing/' + sk.toLowerCase() + (on ? '-selected' : '-normal') + '.webp'); if (!pic) continue;
      g.save(); g.translate(mx + Math.cos(ang) * nud, my + Math.sin(ang) * nud);
      if (on) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, len * .85); gr.addColorStop(0, 'rgba(255,240,168,.75)'); gr.addColorStop(.5, 'rgba(255,200,70,.4)'); gr.addColorStop(1, 'rgba(255,176,46,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, len * .85, len * .52, 0, 0, 7); g.fill() }
      g.drawImage(pic, ox - size / 2, oy - size / 2, size, size); g.restore()
    }
  }
  function pickFacing(unit, forced) {
    return new Promise(res => {
      const h = unit || FB.hero(st), f0 = h.face, d0 = h.dir, c = screenOf(h), box = document.createElement('div'); box.id = 'fbFace';
      const btns = FACES.map(([f, du, dv]) => ({ f, ...facingWedge(h, du, dv, f) }));
      box.innerHTML = `<div class="tip">${forced ? 'หมดคริสตัลแล้ว — เลือกทิศที่จะหัน' : 'หันหน้าไปทางไหน?'} <small>ศัตรูตีจากด้านหลัง ×1.2 · ด้านข้าง ×1.1</small></div>` +
        btns.map(b => `<button data-f="${b.f}" style="left:${(b.x - b.left + b.w / 2).toFixed(1)}px;top:${(b.y - b.top + b.h / 2).toFixed(1)}px;width:${b.w.toFixed(1)}px;height:${b.h.toFixed(1)}px;margin:${(-b.h / 2).toFixed(1)}px 0 0 ${(-b.w / 2).toFixed(1)}px" title="หันไปทางนี้แล้วจบเทิร์น"><i class="nj" style="--dx:${(Math.cos(b.ang) * b.cell * .08).toFixed(1)}px;--dy:${(Math.sin(b.ang) * b.cell * .08).toFixed(1)}px">${b.svg}</i></button>`).join('') +
        `<div class="bar"><div class="hb"><button class="ok hudb hudb-check" title="จบเทิร์น (Enter)" aria-label="จบเทิร์น"></button><span>จบเทิร์น <small>Enter</small></span></div>${forced ? '' : '<div class="hb"><button class="no hudb hudb-x" title="ยกเลิก (Esc)" aria-label="ยกเลิก"></button><span>ยกเลิก <small>Esc</small></span></div>'}</div>`;
      document.body.append(box); facing = box; faceDraw = { h, on: null, btns, t0: performance.now() };
      if (btns[0].pics) {   /* v98.1657 · the blocks follow the camera while it is still settling on the fighter */
        const el = f => box.querySelector(`[data-f="${f}"]`), put = () => { for (const b of btns) { const e = el(b.f), i = e.firstElementChild; Object.assign(e.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px', margin: -b.h / 2 + 'px 0 0 ' + -b.w / 2 + 'px' }); e.classList.toggle('bk', b.back); i.style.setProperty('--dx', Math.cos(b.ang) * b.cell * .08 + 'px'); i.style.setProperty('--dy', Math.sin(b.ang) * b.cell * .08 + 'px'); i.replaceChildren(...b.pics) }
          const bar = box.querySelector('.bar'); bar.style.left = ''; const q = bar.getBoundingClientRect(), hit = btns.some(b => Math.abs(b.x - q.x - q.width / 2) < (b.w + q.width) / 2 && Math.abs(b.y - q.y - q.height / 2) < (b.h + q.height) / 2); if (hit) bar.style.left = Math.min(innerWidth - q.width / 2 - 12, Math.max(...btns.map(b => b.x + b.w / 2)) + q.width / 2 + 24) + 'px' };   /* the two buttons step aside when a block lies under them */
        let seen = LIVE().ver, px = pan.x, py = pan.y; put(); const follow = () => { if (facing !== box || !LIVE()) return; if (LIVE().ver !== seen || pan.x !== px || pan.y !== py) { seen = LIVE().ver; px = pan.x; py = pan.y; for (const b of btns) { const w = FACES.find(F => F[0] === b.f), n = facingWedge(h, w[1], w[2], b.f); if (n.pics) Object.assign(b, n) } put() } requestAnimationFrame(follow) }; requestAnimationFrame(follow) }
      box.querySelectorAll('[data-f]').forEach(b => { const w = btns.find(x => x.f === b.dataset.f); if (w && w.back) b.classList.add('bk') });
      const set = f => { h.face = f; h.dir = f; if (faceDraw) faceDraw.on = f; box.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', b.dataset.f === f)) };
      const done = ok => { removeEventListener('keydown', key, true); box.remove(); facing = null; faceDraw = null; if (!ok) { h.face = f0; h.dir = d0 } else sfx('cast', .3); res(ok) };
      const key = e => { const A = { ArrowRight: 0, ArrowDown: Math.PI / 2, ArrowLeft: Math.PI, ArrowUp: -Math.PI / 2 }[e.key];
        if (A != null) { e.preventDefault(); e.stopPropagation(); let best = null, bd = 9; for (const b of btns) { const d = Math.abs(Math.atan2(Math.sin(b.ang - A), Math.cos(b.ang - A))); if (d < bd) { bd = d; best = b } } set(best.f); return }
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); done(true) } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!forced) done(false) } };
      addEventListener('keydown', key, true);
      box.querySelectorAll('[data-f]').forEach(b => { b.onmouseenter = () => set(b.dataset.f); b.onclick = () => { set(b.dataset.f); done(true) } });
      box.querySelector('.ok').onclick = () => done(true); const no = box.querySelector('.no'); if (no) no.onclick = () => done(false);
      set(h.face || h.dir);
    });
  }

  /* ---------- effects (old BattleVFX images; code fallback = a ring) ---------- */
  const KFX_MELEE = new Set(['sword', 'knife', 'spear', 'rapier', 'blunt', 'slash', 'sigLightM', 'sigHeavyM']), KFX_BURST = { fire: '#ff9a4a', ice: '#bfe8ff', water: '#6fb2ec', lightning: '#e4dcff', earth: '#d9b27a', wind: '#a8e6c8', arcane: '#d49af0', holy: '#f6e08a' };
  const KIMG = {};   /* white sprites → tinted copies, cached by name+colour */
  function kimg(name, col) {
    const k = name + col; let c = KIMG[k]; if (c) return c.ok ? c : null; c = KIMG[k] = { ok: false };
    const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const q = cv.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, cv.width, cv.height); c.cv = cv; c.ok = true }; im.src = 'assets/fx/kenney/' + name + '.webp'; return null;
  }
  const kdraw = (g, name, col, x, y, w, rot, alpha) => { const c = kimg(name, col); if (!c || alpha <= 0) return; g.save(); g.globalAlpha = Math.min(1, alpha); g.translate(x, y); g.rotate(rot); g.drawImage(c.cv, -w / 2, -w / 2, w, w); g.restore() };
  /* v98.1539 · the ms after fx() starts at which its picture TOUCHES the target (a look's own clock → its contact share → the painted stamp's curve) ·
     callers land the hit (flash · number · fall) exactly then, and a melee blow starts its effect early enough that the contact meets the weapon's */
  function fxHit(kind, to, from, o = {}) {
    const tm = !o.duration && (from && from !== to || kind === 'heal') && window.VfxKit?.timingOf?.(kind, o.level); if (tm) return tm.hit;
    const dur = o.duration || (kind === 'heal' || kind === 'shield' ? 900 : 650), travel = !!(from && from !== to), K = window.VfxKit;
    const sp = SPECIAL_ART[kind], c = sp ? sp[1] + (1 - sp[1]) * (K?.contactOf?.(sp[0], false) ?? .12) : K?.contactOf ? K.contactOf(kind, travel) : .3;
    return Math.round(dur * Math.max(0, Math.min(1, c)));
  }
  /* v98.1656 · THE WEIGHT OF A HIT that is not on the picture: sound, the shaking of the field, the held moment, the light on the edge of the screen. All of it grows with the level of the spell (js/vfx-blast-gl.js level), never with the element. */
  const HIT_GAIN = [0, .24, .42, .64, .82, 1.26], HIT_SHAKE = [null, [3, 160], [7, 260], [14, 430], [21, 640], [30, 940]], HIT_HOLD = [0, 0, 60, 130, 180, 240], HIT_EDGE = [0, 0, 0, .10, .18, .28];
  function strikeWeight(kind, to, from, o, tm, hitMs) {
    const blade = KFX_MELEE.has(kind), lv = blade || kind === 'shield' || kind === 'parry' || kind === 'heal' ? 0 : window.BlastGL?.level({ kind, level: o.level }) || 0, own = window.SigGL?.has(kind);
    if (!lv || !tm.cast && !own) return; const key = own ? window.BlastGL.OWN[kind]?.[0] : kind, name = kind === 'fire' && isBlackFire(from) ? 'dark' : key, small = o.scale && o.scale < 1 ? .6 : 1;
    if (!own) window.Sfx?.recording?.('assets/audio/sfx/vfx/lv' + lv + '.mp3', SPD(), small);   /* the weight of the level, under the element's own recording */
    window.Sfx?.strike?.(name, hitMs / SPD(), HIT_GAIN[lv] * (own ? .7 : 1) * small, 1.08 - .035 * lv);
    if (small < 1) return;   /* those caught by the edge of it do not shake the field again */
    wait(hitMs).then(() => { shake(...HIT_SHAKE[lv]); hitStop(HIT_HOLD[lv]); if (CINE && HIT_EDGE[lv]) screenFlash(FXCOL[name] || '255,230,170', HIT_EDGE[lv], 260 + 60 * lv) });
    if (tm.end) wait(tm.end).then(() => { shake(HIT_SHAKE[lv][0] * .6, 460); window.Sfx?.strike?.(name, 0, HIT_GAIN[lv] * .55, .86) });   /* a great spell closes with a second, smaller blow */
  }
  function fx(kind, to, from, o = {}) {
    const tm = !o.duration && (from && from !== to || kind === 'heal') && window.VfxKit?.timingOf?.(kind, o.level);   /* heal: also when the healer heals himself */
    if (tm) { const rec = window.VfxKit?.soundOf?.(kind, o.level); const late = window.VfxKit?.soundWait?.(kind, o.level) || 0; if (rec && late) { recMute[kind] = now() + tm.life; wait(late).then(() => window.Sfx?.recording?.(rec, SPD())) } else if (rec && window.Sfx?.recording?.(rec, SPD())) recMute[kind] = now() + tm.life }   /* a look with its own timeline plays for tm.life; the fight waits only until the contact (tm.hit) */
    const dur = o.duration || (tm ? tm.life : kind === 'shield' ? 1150 : kind === 'heal' ? 900 : 650), hitMs = fxHit(kind, to, from, o);
    if (!tm && !o.duration) { const rec = window.VfxKit?.soundOf?.(kind, o.level); if (rec && window.Sfx?.recording?.(rec, SPD())) recMute[kind] = now() + dur + 250 }   /* v98.1262 · the ordinary attacks: the weapon's own recording, its strike on the same ms as the picture */
    if (tm) strikeWeight(kind, to, from, o, tm, hitMs);
    if (from && from !== to) { const act = duel.a; if (from === act) { duel.t = to; duel.tAt = now() } else if (to === act) { duel.t = from; duel.tAt = now() } }
    if (kind === 'heal' || kind === 'shield') { to.mood = kind === 'heal' ? 'heal' : 'guard'; to.moodUntil = now() + 1100 }
    effects.push({ kind, of: o.of, tier: o.tier, level: o.level, drop: o.drop, reducedMotion: o.reducedMotion, seed: (Math.random() * 1e6) | 0, scale: o.scale || 1, h: to._mh, color: o.color, to: { x: to.vu, y: to.vv }, from: from && from !== to ? { x: from.vu, y: from.vv } : null, by: from && from !== to ? from : null, black: kind === 'fire' && isBlackFire(from), start: now(), duration: dur });

    /* v98.332 · free CC0 light / slash sprites (Kenney Particle Pack, assets/fx/kenney) on top of the old effects: a sweep for melee, a flare + star + ring for elements */
    if (to && !o.noK) { const base = effects[effects.length - 1], col = KFX_BURST[kind];
      const visual = window.VfxKit?.choiceOf(kind);
      if (visual === 'atlas' || visual === 'painted8' || visual === 'drawnImpact' || visual === 'drawnSequence' || visual === 'paintedLight' || visual === 'fireball' || visual === 'lightningGL' || visual === 'lightningCall' || visual === 'iceGL' || visual === 'iceRay' || visual === 'waterGL' || visual === 'waterLance' || visual === 'windGL' || visual === 'webgl' || visual === 'earthGL' || visual === 'holyGL' || visual === 'darkGL' || visual === 'arcaneGL' || visual === 'natureGL' || visual === 'chaosGL' || visual === 'healGL' || SPECIAL_ART[kind]) return hitMs;
      if (KFX_MELEE.has(kind)) effects.push({ ...base, kind: 'kslash', color: '#fff0c0', duration: 380 });
      else if (col) effects.push({ ...base, kind: 'kburst', color: col, duration: 560 }) }
    return hitMs;
  }
  /* v94.03 · code-drawn effects for the height cards: rocks raining down, climb chevrons, the perch banner, landing dust, the dive streak */
  const HEIGHT_FX = {
    rockfall(g, e, t, p) { const R = n => ((e.seed * (n + 1) * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 6; i++) { const d = Math.max(0, Math.min(1, t * 1.6 - i * .1)), x = p.x + (R(i) - .5) * UNIT * .9, y0 = p.y - UNIT * 3.2, y = y0 + (p.y - UNIT * .3 - y0) * d * d, s = 6 + R(i + 9) * 9; g.globalAlpha = d >= 1 ? Math.max(0, 1 - (t - .6) * 3) : 1; g.fillStyle = i % 2 ? '#8a7f70' : '#6d6458'; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x - s * .3, y - s); g.lineTo(x + s, y - s * .4); g.lineTo(x + s * .6, y + s * .5); g.closePath(); g.fill() } if (t > .55) { const k = (t - .55) / .45; g.globalAlpha = 1 - k; g.fillStyle = 'rgba(170,150,120,.7)'; g.beginPath(); g.ellipse(p.x, p.y, Math.max(0, UNIT * (.4 + k * .8)), Math.max(0, UNIT * (.18 + k * .3)), 0, 0, 7); g.fill() } },
    climbUp(g, e, t, p) { g.strokeStyle = '#bfffd0'; g.lineWidth = 4; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const k = (t * 1.5 + i * .3) % 1, y = p.y - UNIT * (.3 + k * 1.6); g.globalAlpha = 1 - k; g.beginPath(); g.moveTo(p.x - 14, y + 8); g.lineTo(p.x, y - 4); g.lineTo(p.x + 14, y + 8); g.stroke() } },
    perchFlag(g, e, t, p) { g.globalAlpha = 1 - t; g.strokeStyle = '#ffd25a'; g.lineWidth = 3; g.beginPath(); g.ellipse(p.x, p.y, Math.max(0, UNIT * (.3 + t * .6)), Math.max(0, UNIT * (.14 + t * .28)), 0, 0, 7); g.stroke(); g.fillStyle = '#ffd25a'; g.fillRect(p.x + 18, p.y - UNIT * 1.6, 3, UNIT * 1.1); g.beginPath(); g.moveTo(p.x + 21, p.y - UNIT * 1.6); g.lineTo(p.x + 46, p.y - UNIT * 1.45 + Math.sin(t * 20) * 3); g.lineTo(p.x + 21, p.y - UNIT * 1.3); g.fill() },
    fallDust(g, e, t, p) { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28, r = UNIT * (.2 + t * .9); g.globalAlpha = (1 - t) * .8; g.fillStyle = '#b8a888'; g.beginPath(); g.arc(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * .45 - t * 10, 5 + t * 6, 0, 7); g.fill() } },
    diveTrail(g, e, t, p, a) { g.globalAlpha = 1 - t; const gr = g.createLinearGradient(a.x, a.y - UNIT, p.x, p.y - UNIT * .5); gr.addColorStop(0, 'rgba(255,240,180,0)'); gr.addColorStop(1, 'rgba(255,220,120,.9)'); g.strokeStyle = gr; g.lineWidth = 10 * (1 - t) + 2; g.beginPath(); g.moveTo(a.x, a.y - UNIT * 1.4); g.lineTo(p.x, p.y - UNIT * .5); g.stroke() }
  };
  /* v98.1019 · SIGNATURE card effects (code-drawn). Brother = rush-in cuts, white-gold · sister = special magic, blue-violet. `a` = the caster's screen point, `p` = the target's */
  const SIGR = e => n => ((e.seed * (n + 1) * 9301 + 49297) % 233280) / 233280;
  HEIGHT_FX.sigLightM = (g, e, t, p, a) => {   // a bright streak along the ground from the caster, then a crossing cut with sparks
    const b = a || { x: p.x - UNIT * 1.5, y: p.y }, R = SIGR(e), k = Math.min(1, t / .45); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    if (t < .6) { const gr = g.createLinearGradient(b.x, b.y, p.x, p.y); gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(1, 'rgba(255,236,170,.95)'); g.strokeStyle = gr; for (let i = 0; i < 3; i++) { g.globalAlpha = (1 - t / .6) * (i ? .5 : 1); g.lineWidth = (i ? 3 : 8) * (1 - t); const o = (i - 1) * 3; g.beginPath(); g.moveTo(b.x, b.y - UNIT * .45 + o); g.lineTo(b.x + (p.x - b.x) * k, b.y - UNIT * .45 + (p.y - b.y) * k + o); g.stroke() } }
    if (t > .35) { const u = (t - .35) / .65, cx = p.x, cy = p.y - UNIT * .6, L = UNIT * (.9 + u * .5); g.globalAlpha = 1 - u; g.strokeStyle = '#fff6d0'; g.lineWidth = 5 * (1 - u) + 1; for (const ang of [-.7, .55]) { g.beginPath(); g.moveTo(cx - Math.cos(ang) * L, cy - Math.sin(ang) * L); g.lineTo(cx + Math.cos(ang) * L, cy + Math.sin(ang) * L); g.stroke() }
      for (let i = 0; i < 8; i++) { const an = R(i) * 6.28, d = UNIT * (.3 + u * 1.1) * (.6 + R(i + 5) * .6); g.globalAlpha = (1 - u) * .9; g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(cx + Math.cos(an) * d, cy + Math.sin(an) * d * .6, 2.5 * (1 - u) + .5, 0, 7); g.fill() } }
  };
  /* v98.1547 · the change of form (js/vfx-evolve-gl.js) — the mask follows the form shown now: the old one, then the new one */
  HEIGHT_FX.evolve = (g, e, t, p) => { const u = e.unit; let mask = null; try { mask = silFn?.({ x: u.vu, y: u.vv }, true) } catch (_) { } window.EvolveGL?.draw(g, { t: t * e.duration / 1000, x: p.x, y: p.y, h: u.evoShow ? e.h0 : evoH(u), h0: e.h0, s: UNIT / 217, el: e.el, mask, seed: e.seed }) };
  HEIGHT_FX.sigHeavyM = (g, e, t, p, a) => {   // a gathering ring on the caster → a heavy crescent over the target + a ground shock ring with cracks
    const R = SIGR(e), s = e.scale || 1, b = a || p, cx = p.x, cy = p.y - UNIT * .15; g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    if (t < .4) { const u = t / .4; g.globalAlpha = (1 - u) * .8; g.strokeStyle = '#ffd98a'; g.lineWidth = 3; g.beginPath(); g.ellipse(b.x, b.y - UNIT * .4, UNIT * (1.1 - u * .8), UNIT * (1.1 - u * .8) * .5, 0, 0, 7); g.stroke() }
    if (t > .25) { const u = (t - .25) / .75, a1 = Math.PI * (1.1 + u * .55);
      g.globalAlpha = Math.min(1, (1 - u) * 1.4); g.strokeStyle = '#fff2c0'; g.lineWidth = 14 * (1 - u) * s + 2; g.beginPath(); g.arc(cx, cy - UNIT * .7, UNIT * 1.15 * s, Math.PI * 1.05, a1); g.stroke();
      g.globalAlpha = (1 - u) * .8; g.strokeStyle = '#ff9a3c'; g.lineWidth = 6 * (1 - u) * s; g.beginPath(); g.arc(cx, cy - UNIT * .7, UNIT * 1.15 * s, Math.PI * 1.05, a1); g.stroke();
      g.globalAlpha = (1 - u) * .85; g.strokeStyle = '#ffd27a'; g.lineWidth = 4 * (1 - u) + 1; g.beginPath(); g.ellipse(cx, cy, UNIT * (.3 + u * 1.9) * s, UNIT * (.3 + u * 1.9) * s * .45, 0, 0, 7); g.stroke();
      g.strokeStyle = '#fff0c0'; g.lineWidth = 2; for (let i = 0; i < 7; i++) { const an = R(i) * 6.28, d1 = UNIT * .25, d2 = UNIT * (.5 + u * 1.5) * (.7 + R(i + 4) * .5) * s; g.globalAlpha = (1 - u) * .8; g.beginPath(); g.moveTo(cx + Math.cos(an) * d1, cy + Math.sin(an) * d1 * .45); g.lineTo(cx + Math.cos(an) * d2, cy + Math.sin(an) * d2 * .45); g.stroke() } }
  };
  HEIGHT_FX.sigLightF = (g, e, t, p, a) => {   // a glow streaks directly to the target with a sparkle trail, then bursts into a ring and rays
    const R = SIGR(e), b = a || { x: p.x - UNIT * 2, y: p.y }, k = Math.min(1, t / .5), y0 = b.y - UNIT * 1.0, y1 = p.y - UNIT * .7, at = kk => ({ x: b.x + (p.x - b.x) * kk, y: y0 + (y1 - y0) * kk }); g.globalCompositeOperation = 'lighter';
    if (t < .55) { for (let i = 0; i < 9; i++) { const q = at(Math.max(0, k - i * .035)); g.globalAlpha = (1 - i / 9) * .7; g.fillStyle = i % 2 ? '#9fc4ff' : '#d4a8ff'; g.beginPath(); g.arc(q.x + (R(i) - .5) * 5, q.y + (R(i + 3) - .5) * 5, UNIT * .16 * (1 - i / 11), 0, 7); g.fill() }
      const o = at(k), gr = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, UNIT * .4); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(160,190,255,.9)'); gr.addColorStop(1, 'rgba(160,120,255,0)'); g.globalAlpha = 1; g.fillStyle = gr; g.beginPath(); g.arc(o.x, o.y, UNIT * .4, 0, 7); g.fill() }
    if (t > .45) { const u = (t - .45) / .55, cx = p.x, cy = p.y - UNIT * .7; g.globalAlpha = 1 - u; g.strokeStyle = '#cfe0ff'; g.lineWidth = 3 * (1 - u) + 1; g.beginPath(); g.ellipse(cx, cy + UNIT * .5, UNIT * (.2 + u * 1.0), UNIT * (.2 + u * 1.0) * .45, 0, 0, 7); g.stroke();
      for (let i = 0; i < 6; i++) { const an = i / 6 * 6.28 + u, L = UNIT * (.25 + u * .9); g.strokeStyle = i % 2 ? '#fff' : '#b8a0ff'; g.beginPath(); g.moveTo(cx + Math.cos(an) * L * .4, cy + Math.sin(an) * L * .4); g.lineTo(cx + Math.cos(an) * L, cy + Math.sin(an) * L); g.stroke() } }
  };
  HEIGHT_FX.sigHeavyF = (g, e, t, p, a) => {   // charging light on the caster → a rotating hexagram on the ground under the target + a beam of light falling in
    const R = SIGR(e), s = e.scale || 1, cx = p.x, cy = p.y, b = a || p; g.globalCompositeOperation = 'lighter';
    if (t < .3) { const u = t / .3, gr = g.createRadialGradient(b.x, b.y - UNIT * .9, 0, b.x, b.y - UNIT * .9, UNIT * .7); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(150,130,255,0)'); g.globalAlpha = (1 - u) * .9; g.fillStyle = gr; g.beginPath(); g.arc(b.x, b.y - UNIT * .9, UNIT * (.7 - u * .35), 0, 7); g.fill() }
    const u = Math.max(0, (t - .15) / .85), grow = Math.min(1, u * 2.2), fade = u < .55 ? 1 : 1 - (u - .55) / .45, rr = UNIT * 1.7 * s * grow, rot = u * 3;
    g.globalAlpha = fade * .9; g.strokeStyle = '#c9b8ff'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, rr, rr * .45, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(cx, cy, rr * .68, rr * .68 * .45, 0, 0, 7); g.stroke();
    g.strokeStyle = '#eaf2ff'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const an = rot + i / 6 * 6.28; g.beginPath(); g.moveTo(cx + Math.cos(an) * rr * .68, cy + Math.sin(an) * rr * .68 * .45); g.lineTo(cx + Math.cos(an + 2.09) * rr * .68, cy + Math.sin(an + 2.09) * rr * .68 * .45); g.stroke() }
    if (u > .3) { const w = (u - .3) / .7, gr = g.createLinearGradient(cx, cy - UNIT * 4, cx, cy); gr.addColorStop(0, 'rgba(180,160,255,0)'); gr.addColorStop(1, 'rgba(220,235,255,.9)'); g.globalAlpha = (1 - w) * .85; g.fillStyle = gr; g.fillRect(cx - UNIT * .5 * s * (1 - w * .5), cy - UNIT * 4, UNIT * s * (1 - w * .5), UNIT * 4) }
    for (let i = 0; i < 10; i++) { const an = R(i) * 6.28, d = rr * (.2 + R(i + 6) * .8); g.globalAlpha = fade * .8; g.fillStyle = '#e2d9ff'; g.beginPath(); g.arc(cx + Math.cos(an) * d, cy + Math.sin(an) * d * .45 - u * UNIT * 1.2 * R(i + 2), 2 + R(i) * 2, 0, 7); g.fill() }
  };
  HEIGHT_FX.kslash = (g, e, t, p, a) => {
    const names = ['slash_01', 'slash_02', 'slash_03', 'slash_04', 'scratch_01'], n = names[e.seed % names.length], ang = (e.from ? Math.atan2(p.y - a.y, p.x - a.x) : 0) + ((e.seed % 7) - 3) * .12 + (n === 'scratch_01' ? .6 : 0);
    const w = UNIT * (n === 'scratch_01' ? 1.5 : 1.25) * (.7 + t * .5), al = t < .25 ? t * 4 : 1 - (t - .25) / .75; g.globalCompositeOperation = 'lighter';
    kdraw(g, n, '#ffb35a', p.x, p.y - UNIT * .55, w * 1.15, ang, al * .55); kdraw(g, n, e.color, p.x, p.y - UNIT * .55, w, ang, al); kdraw(g, 'spark_05', '#fff6d8', p.x, p.y - UNIT * .55, UNIT * 1.1, 0, (1 - t) * .5 * (t < .5 ? 1 : .6)); };
  HEIGHT_FX.kburst = (g, e, t, p, a) => {
    const cy = p.y - UNIT * .55, al = t < .2 ? t * 5 : 1 - (t - .2) / .8; g.globalCompositeOperation = 'lighter';
    kdraw(g, 'circle_05', e.color, p.x, cy, UNIT * (.6 + t * 1.3), 0, al * .7); kdraw(g, 'magic_03', e.color, p.x, cy, UNIT * (.5 + t * .7), t * 2.2, al * .85);
    kdraw(g, 'flare_01', '#ffffff', p.x, cy, UNIT * (1.8 - t * .6), 0, al * .9); kdraw(g, 'star_04', '#fff6d8', p.x, cy, UNIT * (.4 + (1 - Math.abs(t - .3)) * .5), t * 1.4, al); if (e.kind === 'kburst' && e.color === '#e4dcff') kdraw(g, 'spark_05', '#e4dcff', p.x, cy - UNIT * .3, UNIT * 1.4, 0, al) };
  const SPECIAL_ART = {
    rockfall: ['earth', .34], climbUp: ['wind', 0],
    fallDust: ['blunt', 0], diveTrail: ['spear', 0],
    sigLightM: ['knife', .31], sigHeavyM: ['sword', .24],
    sigLightF: ['dark', 0], sigHeavyF: ['lightning', .26]
  };
  function specialArt(g, e, t, p, a) {
    if (window.SigGL?.has(e.kind) && window.SigGL.draw(e.kind, g, e, t, p, a, UNIT * (p.s || 1))) return true;   /* v98.1562 · the signature moves and the leap have their own pictures; the painted stand-ins below are only for machines without WebGL */
    const spec = SPECIAL_ART[e.kind];
    const battle = window.BattleVFX;
    if (!spec || !battle) return false;
    const [kind, strike] = spec;
    if (t < strike) {
      // A small illustrated charge or dust plume leads into the original hit beat.
      const q = a;
      if (e.kind === 'rockfall') return false; // Keep the falling rocks until the painted ground impact.
      return battle.stamp(g, 'particle/mote',
        q.x, q.y - UNIT * (.8 + (1 - t / strike) * .8), UNIT * .58,
        { alpha: Math.sin(t / strike * Math.PI) * .65 });
    }
    const keepSource = e.kind === 'diveTrail' || e.kind === 'sigLightF';
    return battle.draw({ ...e, kind, from: keepSource ? e.from : null }, (t - strike) / (1 - strike),
      p, keepSource || e.kind === 'sigHeavyM' ? a : p, g, { w: UNIT });
  }
  /* v98.1734 · one fighter alone, cut to a box of its own → {cv, x, y} in canvas pixels · made once in a frame, however many effects ask (js/field-live-hit.js: who stands before an effect) */
  let silT = 0, silM = null;
  function outlineOf(u) {
    const o = u._out ||= { cv: document.createElement('canvas') }; if (o.t === silT) return o.ok ? o : null; o.t = silT; o.ok = false; if (!silM) return null;
    const c = silFn?.({ x: u.vu, y: u.vv }, true); if (!c) return null; const p = project(u.vu, u.vv), k = silM.a, h = (u._mh || UNIT * 1.6) * (p.s || 1) * k, x = Math.max(0, Math.floor(p.x * k + silM.e - h * 1.35)), y = Math.max(0, Math.floor(p.y * k + silM.f - h * 1.9)), w = Math.min(c.width, Math.ceil(p.x * k + silM.e + h * 1.35)) - x, b = Math.min(c.height, Math.ceil(p.y * k + silM.f + h * .6)) - y;
    if (w < 2 || b < 2) return null; if (o.cv.width !== w || o.cv.height !== b) { o.cv.width = w; o.cv.height = b } const q = o.cv.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(c, -x, -y); o.x = x; o.y = y; o.ok = true; return o;
  }
  let silFn = null, silCv = null, stGLfail = false, silPass = false;   /* silPass: drawing only the figure for a mask — no HP / stamina bars, no job emblem (a glow along the outline would trace them) */
  const stKeys = u => { const k = Object.keys(u.sts || {}); if (u.stun) k.push(u.stunBy || 'freeze'); if (u.slowed) k.push('shock'); return k };
  const stGLon = () => !stGLfail && !!window.StatusGL?.ready?.() && window.BattlePolish?.quality !== 'low';   /* set by draw() each frame · see the silhouette note there */
  const GL_LOOKS = /^(fireball|lightningGL|lightningCall|iceGL|iceRay|waterGL|waterLance|windGL|earthGL|holyGL|darkGL|arcaneGL|natureGL|chaosGL|healGL|webgl)$/;
  const isGL = k => window.SigGL?.has(k) || GL_LOOKS.test(window.VfxKit?.choiceOf(k) || '');
  const gathering = (e, now) => { const tm = window.VfxKit?.timingOf?.(e.kind, e.level); return !!tm && now - e.start < (tm.cast ?? 900) };   /* the spell is still in the caster's hand (ms · fire and water leave at 420, the others at 900) · a weapon blow gathers nothing: its mask is the target from the start */
  const BODY_FX = new Set(['sword', 'knife', 'blunt', 'spear', 'rapier', 'arrow', 'impactCore']);   /* drawn round the point of contact, nothing of it lies on the ground */
  function fxDraw(g, now, only) {
    effects = effects.filter(e => now < e.start + e.duration);
    for (const e of only || effects) {
      const t = Math.min(1, (now - e.start) / e.duration), p = project(e.to.x, e.to.y), a = e.from ? project(e.from.x, e.from.y) : p;
      if (e.by && a && isGL(e.kind)) { const h = e.by._palm, f = e.by._feet, on = gathering(e, now), k = a.s || 1; if (h && (!e.palm || on)) e.palm = { x: a.x + h.x * k, y: a.y + h.y * k }; const q = e.by._grip; if (q && !e.grip && e.by.pose === 'strike') e.grip = { x: a.x + q.x * k, y: a.y + q.y * k, dx: q.dx, dy: q.dy }; if (f && (!e.feet || on)) e.feet = { x: a.x + f.x * k, y: a.y + f.y * k } }   /* v98.1544 · the spell gathers in the caster's hand and leaves from there; once it has left, its path stays · v98.1601 k: on the live 3D field a fighter is drawn at the size of the place he stands on (near3d), so the hand is that much farther from his feet */
      if (silFn && e.to && isGL(e.kind)) { try { e.maskCv = e.from && gathering(e, now) ? silFn(e.from, false, e.to) : silFn(e.to) } catch (_) { e.maskCv = null } }
      /* v98.1603 · an effect is as big as the place it stands on, like the fighters (near3d), and a weapon's blow lands on the middle of the BODY: before, both kept the flat size, so on the 3D field a cut landed at the shins (user, 24 Dec 2026) */
      const k3 = p.s || 1; if (e.h && k3 !== 1) { e.h0 ??= e.h; e.h = e.h0 * k3 }
      const hitP = BODY_FX.has(e.kind) && e.h ? { ...p, y: p.y - Math.max(-.35 * UNIT * k3, e.h * .5 - UNIT * k3 * .65) } : p;
      if (window.VfxGL && isGL(e.kind)) window.VfxGL.mood = window.BlastGL?.mood(e) || null;   /* v98.1656 · the light of an effect spreads, by its level (js/vfx-gl.js glow) */
      g.save(); let ok = specialArt(g, e, t, p, a);
      if (!ok && HEIGHT_FX[e.kind]) { HEIGHT_FX[e.kind](g, e, t, p, a); ok = true } if (!ok) try { ok = window.BattleVFX?.draw(e, t, hitP, a, g, { w: UNIT * k3, h: UNIT * k3 / 2 }) } catch (err) { ok = false }
      if (!ok) { g.globalAlpha = 1 - t; g.strokeStyle = e.color || '#ffd27a'; g.lineWidth = 4; g.beginPath(); g.ellipse(p.x, p.y - UNIT * .6, Math.max(0, UNIT * (.3 + t * .6)), Math.max(0, UNIT * (.18 + t * .35)), 0, 0, 7); g.stroke() }
      g.restore(); if (isGL(e.kind)) window.BlastGL?.draw(g, e, now - e.start, p, a, UNIT * k3); if (window.VfxGL) window.VfxGL.mood = null;
    }
  }

  /* ---------- drawing ---------- */
  /* v94: a cell outline sits on its own raised top (battle-field heights); the village has none */
  /* v98.312 · grid on/off (key G, remembered) + which cells are hidden behind taller ground in front of them */
  /* v98.1433 · §61 G1: grid lines OFF by default (reference look: only usable cells are coloured) — G / the กริด button still turns them on · new key so the old saved '1' (written on every start) does not keep them on */
  let GRID = (() => { try { return localStorage.getItem('project-a-field-grid2') === '1' } catch (e) { return false } })();
  function gridSet(on) { GRID = on; try { localStorage.setItem('project-a-field-grid2', on ? '1' : '0') } catch (_) { } const b = document.getElementById('gridBtn'); if (b) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.title = on ? 'ซ่อนลายกริด (G)' : 'แสดงลายกริด (G)' } }
  // Grid toggle is a normal action-row button, never a fixed overlay over cards.
  addEventListener('keydown', e => { if (e.key.toLowerCase() !== 'g' || e.repeat || e.ctrlKey || e.metaKey || e.target.closest?.('input,textarea,select')) return; gridSet(!GRID) });
  function gridHidden(cells) {
    const out = new Set(), FH = window.FieldHeight, DEP = window.FieldDepth; if (!FH?.lift || !DEP) return out;
    const F = window.projectFlat || project, raised = [], all = [];
    for (const key of cells.keys()) {
      const [u, v] = key.split(',').map(Number), L = FH.lift(u, v), a = F(u, v), b = F(u + 1, v), c = F(u + 1, v + 1), d = F(u, v + 1), xs = [a.x, b.x, c.x, d.x], ys = [a.y, b.y, c.y, d.y];
      const o = { key, d: DEP(u + .5, v + .5), L, cx: (Math.min(...xs) + Math.max(...xs)) / 2, cy: (Math.min(...ys) + Math.max(...ys)) / 2 - L, hw: (Math.max(...xs) - Math.min(...xs)) / 2, hh: (Math.max(...ys) - Math.min(...ys)) / 2 };
      { const ix = (v + FH.R) * FH.n + u + FH.R; if (FH.map?.ramp?.[ix]) out.add(key) }   /* sloped cells: their skewed outline reads as noise */   /* steps are drawn as treads + risers: no grid lines across them */
      all.push(o); if (L > 2) raised.push(o);
    }
    for (const c of all) for (const n of raised) {
      if (n === c || n.d <= c.d || n.L <= c.L + 2) continue;
      const rise = n.L - c.L;   /* the taller cell's body hangs from its top down to the level of c */
      for (let i = 0; i <= 4; i++) { const sy = rise * i / 4; if (Math.abs(c.cx - n.cx) / n.hw + Math.abs((c.cy - sy) - n.cy) / n.hh <= 1) { out.add(c.key); break } }
    }
    return out;
  }
  function poly(g, u, v) { if (FP > 1) { u += (FP - 1) / 2; v += (FP - 1) / 2 } return polyC(g, u, v) }   /* overlays on anchors: a one-cell diamond centred on the unit's centre */
  function polyF(g, u, v, k = FP) { if (k < 2) return polyC(g, u, v); const P = (x, y) => project(x, y), a = P(u, v), b = P(u + k, v), c = P(u + k, v + k), d = P(u, v + k); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath() }   /* the unit's whole footprint */
  function polyC(g, u, v) { if (window.FieldCellPoly) return FieldCellPoly(g, u, v); const L = window.FieldHeight ? FieldHeight.lift(u, v) : 0, F = window.projectFlat || project, P = (x, y) => { const q = F(x, y); return { x: q.x, y: q.y - L } }, a = P(u, v), b = P(u + 1, v), c = P(u + 1, v + 1), d = P(u, v + 1); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath() }
  let last = 0;
  function step(t) {
    const dt = Math.min(.1, Math.max(0, t - last) / 1000 || 0) * SPD(); last = t;
    for (const u of st.units) u.walking = false;
    for (let k = anims.length - 1; k >= 0; k--) {
      const a = anims[k], u = a.unit, tgt = a.pts[a.i];
      if (!tgt) { anims.splice(k, 1); a.res(); continue }
      const tu = tgt.u + OF(u), tv = tgt.v + OF(u), du = tu - u.vu, dv = tv - u.vv, len = Math.hypot(du, dv), sp = dt * a.speed * pace(a, len);
      if (!a.slide) { u.walking = true; if (len > .01) u.dir = Math.abs(du) >= Math.abs(dv) ? (du > 0 ? 'SE' : 'NW') : (dv > 0 ? 'SW' : 'NE') }
      if (len <= sp) { u.vu = tu; u.vv = tv; a.i++; if (!a.slide) sfx('step', .3) } else { u.vu += du / len * sp; u.vv += dv / len * sp }
    }
    WALK?.step(dt);
  }
  /* v98.1550 · a fighter's shadow comes from its own picture (js/unit-ground.js). pic = the picture being drawn; the shadows are laid down before anyone is drawn (groundPass), so nobody's shadow
     falls over somebody else's boots — they are one frame old, which cannot be seen. Side canvases (tint, status mask, ghost) get no shadow: it is not part of the body.
     No sun at night and down a mine: contact spots only. On stepped ground the thrown shadow stays on the fighter's own level (FieldShadowClip, js/field-host.js). */
  const SUN = NIGHT || SCENE?.night || Q.get('poi') === 'mine' || /^hungerPit/.test(SCENE?.id || '') ? 0 : 1;
  /* v98.1761 · THE SHADOW GOES WITH THE FEET (user, 30 Dec 2026: "ท่า NE … เท้าดูลอยจากพื้น"): a lunge away from the camera moves the body UP the screen; the shadow only followed sideways, so the figure left it behind and hung in the air.
     Only a real hop (pm.hop) parts them. */
  const groundY = (p, pm) => p.y + (pm.dy || 0) - (pm.hop || 0);
  /* THE LEAN KEEPS THE SOLES DOWN (user, same day: "NE ขาหน้ามันลอยทุกคนเลย"): turning the whole picture about the middle of the feet tipped one boot up off the ground (the front one in every wind-up, the rear one in every blow). The body now
     leans over feet that stay where they are: each row slides sideways by its height. A fall still turns. */
  const lean = (g, u, a) => { if (!a) return; if (u.hp <= 0) g.rotate(a); else g.transform(1, 0, -Math.tan(a), 1, 0, 0) };
  function shadow(g, p, r, pic) {
    if (!window.UnitGround) return oval(g, p, r);
    if (!barQ || g !== barQ.g || !barU) return;
    if (pic?.stride && pic.img && LIVE()?.bird() > .5 !== true) { UnitGround.spots(g, { x: p.x, y: p.y, a: g.globalAlpha, ...pic }); pic.spotted = true }
    const T = g.getTransform(); if (LIVE()) { const o = kbOff(barU, now()); barU._gs = { p, r, s: pic?.img ? { x: p.x, y: p.y, a: g.globalAlpha, sun: SUN, ...pic } : null, a: g.globalAlpha, ox: o.x, oy: o.y }; return }
    barU._gs = { p, r, s: pic?.img ? { x: p.x, y: p.y, a: g.globalAlpha, sun: SUN, ...pic } : null, a: g.globalAlpha, ox: T.e / T.a - barQ.e, oy: T.f / T.d - barQ.f } }
  /* free camera: people farther away are smaller · everything drawn for one fighter is scaled about the point where the fighter stands */
  function near3d(g, u) { const p = project(u.vu, u.vv); if (!p.s) return; g.translate(p.x, p.y); g.scale(p.s, p.s); g.translate(-p.x, -p.y) }
  function groundPass(g, units) {
    if (LIVE()?.bird() > .5) return;
    if (!window.UnitGround) return;
    for (const u of units) {
      const q = u._gs; if (!q) continue; u._gs = null; g.save();
      if (LIVE()) near3d(g, u); else if (q.s && SUN) { try { window.FieldShadowClip?.(g, u.vu, u.vv) } catch (e) { } }
      g.translate(q.ox, q.oy); if (!q.s || !UnitGround.draw(g, q.s)) { g.globalAlpha = q.a; oval(g, q.p, q.r) } g.restore() } }
  function oval(g, p, r) { g.fillStyle = '#0006'; g.beginPath(); g.ellipse(p.x, p.y, Math.max(0, r), Math.max(0, r * .45), 0, 0, 7); g.fill() }
  /* v98.1439 · §61 D1: during the painter pass the HP bars are queued and drawn after every unit, nudged up until no two overlap
     (the hero's bar stays where it is: its stamina bar and job emblem hang under it) — side-canvas redraws (tint · status mask) still draw at once */
  let barQ = null, barU = null;
  function barsFlush(g) { const Q = barQ; barQ = null; if (!Q) return; const placed = Q.filter(b => b.fixed); Q.filter(b => !b.fixed).sort((a, b) => b.by - a.by).forEach(b => { for (let k = 0; k < 6 && placed.some(o => Math.abs(o.x - b.x) < 48 && Math.abs(o.by - b.by) < 8); k++) { b.by -= 8; if (b.u?._bar) b.u._bar.y -= 8 } placed.push(b) }); for (const b of placed) if (!b.fixed) barDraw(g, b.x, b.by, b.frac, b.col) }
  function barDraw(g, x, by, frac, col) { const bw = 46, bx = x - bw / 2; g.fillStyle = '#000a'; g.fillRect(bx - 1, by - 1, bw + 2, 7); g.fillStyle = col; g.fillRect(bx, by, bw * Math.max(0, frac), 5) }
  function bar(g, p, top, frac, col) { if (silPass || WALK?.walking || window.FieldLive?.flying?.()) return; if (barU && barQ && g === barQ.g) { const T = g.getTransform(), q = project(barU.vu, barU.vv); if (!T.b && !T.c) barU._bar = { x: (p.x * T.a + T.e) / barQ.a - barQ.e - q.x, y: ((top - 8) * T.d + T.f) / barQ.d - barQ.f - q.y } }   /* where the numbers of js/battle-text.js stand */
    if (barQ && g === barQ.g && (() => { const T = g.getTransform(); return T.a === barQ.a && T.d === barQ.d && !T.b && !T.c })()) { const T = g.getTransform(), fixed = barU?.id === 'hero', e = { u: barU, x: p.x + T.e / T.a - barQ.e, by: top - 8 + T.f / T.d - barQ.f, frac, col, fixed }; barQ.push(e); if (!fixed) return } const bw = 46, bx = p.x - bw / 2, by = top - 8; g.fillStyle = '#000a'; g.fillRect(bx - 1, by - 1, bw + 2, 7); g.fillStyle = col; g.fillRect(bx, by, bw * Math.max(0, frac), 5) }
  /* v98.954 · stamina bar (แรง) directly under the HP bar — only the hero has stamina (u.stamina is a number); same x / width as bar(), 3 px high, gold; empties toward red when low */
  function staBar(g, p, top, u) { if (silPass || WALK?.walking) return;
    if (typeof u.stamina !== 'number' || u.hp <= 0) return; const cap = u.stMax || 100, f = Math.max(0, Math.min(1, u.stamina / cap)), bw = 46, bx = p.x - bw / 2, by = top - 8 + 7;
    g.fillStyle = '#000a'; g.fillRect(bx - 1, by - 1, bw + 2, 5); g.fillStyle = f < .2 ? '#e0703a' : '#e8c34a'; g.fillRect(bx, by, bw * f, 3)
  }
  /* hero: the old TACTICS_SPRITES poses (idle/walk/windup/strike/guard/hit/down) per direction, weapon drawn at the pose's hand anchor */
  /* TACTICS_SPRITES is a top-level const (not a window property) */
  let SPR_TABLE = null;   /* set while the sibling is drawn */
  function sprites() { return SPR_TABLE || (typeof TACTICS_SPRITES !== 'undefined' ? TACTICS_SPRITES : null) }
  /* v98.251 · every picture of a sprite table (idle / walk / poses, all directions) is requested once, so no frame is missing while the hero walks */
  function preloadSprites(T) { if (!T || T._pre) return; try { Object.defineProperty(T, '_pre', { value: true, enumerable: false }) } catch (e) { T._pre = 1 } for (const d of Object.values(T.directions || {})) for (const v of Object.values(d)) for (const f of (Array.isArray(v) ? v : [v])) if (f && f.src) im(f.src) }
  function heroFrame(u, t) {
    const A = sprites(); if (!A) return null; preloadSprites(A);
    const set = A.directions[u.dir] || A.directions.SE, name = u.hp <= 0 ? 'down' : u.walking ? 'walk' : u.pose || 'idle';
    if (name === 'walk') return window.HeroMotion?.frame(A, u.dir, t, true) || set.idle;
    if (name === 'idle') return window.HeroMotion?.frame(A, u.dir, t, false) || set.idle;
    /* v98.243 · the poses saved in the editor (windup / strike / guard / hit / down, per direction — set[pose+'Frames']) are played from the moment the pose starts and held on the last frame;
       only a pose the editor has no pictures for falls back to the still idle frame moved by poseMotion() */
    if (u._lp !== name) { u._lp = name; u._pt = t }
    const ed = set[name + 'Frames'];
    if(u._rdy&&ed?.length){u._edPose=true;return ed[0]} // idle-ready never advances a charge animation
    if (!OLDPOSE && ed?.length) { u._edPose = ed.length > 1; const e = t - (u._pt || t), total = ed.reduce((n, f) => n + (Number(f.ms) || 110), 0); return e >= total ? ed.at(-1) : (window.StudioWalks?.frame(ed, e) || ed[0]) }
    u._edPose = false;
    if (!OLDPOSE) return set.idleFrames?.[0] || set.idle;                 // action poses: still frame of the new outfit, moved by poseMotion()
    const fr = set[name + 'Frames']; if (fr?.length) return name === 'down' ? fr.at(-1) : (window.StudioWalks?.frame(fr, t) || fr[0]);
    return set[name] || set.idle;
  }
  /* v98.635 · smoke wisps on a fighter hit by fire / ticking burn damage: 1–3 of the painted wisp (assets/fx/smoke-wisp.webp) curl up from the body, grow, drift and fade (~2.4 s) */
  const SMOKES = [];
  function smokeUp(u, delay = 0) {
    if (!u || u.hp <= 0 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const n = 1 + Math.floor(Math.random() * 3), t0 = now() + delay, a0 = Math.random() * 6.28;
    for (let i = 0; i < n; i++) SMOKES.push({ u, t0: t0 + i * 260 + Math.random() * 120, dur: 2300 + Math.random() * 700, dx: (Math.random() - .5) * .8, rot: (((a0 / 6.28 + i / 3 + (Math.random() - .5) * .16) % 1 + 1) % 1 - .5) * 2.4, flip: Math.random() < .5, sz: .6 + Math.random() * .35, al: .35 + Math.random() * .45, sway: Math.random() * 6.28 });
  }
  /* each wisp is a STILL picture (never spins): its tilt is fixed, different for every wisp (about ±70°), some mirrored and each with its own opacity; it grows out of the body and floats up while fading in and out */
  function smokeDraw(g, t) {
    if (!SMOKES.length) return; const pic = im('assets/fx/smoke-wisp.webp'); if (!pic) return;
    for (let i = SMOKES.length - 1; i >= 0; i--) {
      const m = SMOKES[i], e = t - m.t0; if (e > m.dur || m.u.hp <= 0 && !m.u.deadAt) { SMOKES.splice(i, 1); continue } if (e < 0) continue;
      const k = e / m.dur, u = m.u, p = project(u.vu, u.vv), ko = kbOff(u, t), big = u.side === 'monster' ? (MON[u.evoShow || u.kind]?.scale || 1) : 1, ek = 1 - Math.pow(1 - k, 2);
      const w = UNIT * m.sz * (.28 + .85 * ek) * big, hh = w * pic.naturalHeight / pic.naturalWidth, x = p.x + ko.x + UNIT * m.dx * big * ek + Math.sin(k * 3 + m.sway) * UNIT * .05, y = p.y + ko.y - UNIT * big * (.6 + .95 * ek);
      g.save(); g.globalAlpha = Math.max(0, Math.min(1, k / .22, (1 - k) / .55)) * m.al; g.translate(x, y); g.rotate(m.rot); if (m.flip) g.scale(-1, 1); g.drawImage(pic, -w / 2, -hh / 2, w, hh); g.restore();
    }
  }
  /* v98.610 · when a fighter falls: (1) a grey aura on the ground around them that drains the colour of the scene for a moment, (2) pale smoke wisps rising from the body,
     (3) a bright soul wisp leaving the body with a tail. 2.2 s in all; the body itself slumps, goes grey and only then fades (see poseMotion / the unit loop). */
  function deathFx(g, u, t) {
    if (MON[u.kind]?.loot) return; const e = t - u.deadAt; if (e < 0 || e > 2300) return;
    const p = project(u.vu, u.vv), big = u.side === 'monster' ? (MON[u.evoShow || u.kind]?.scale || 1) : 1, R = UNIT * 2.3 * big, ak = e < 250 ? e / 250 : Math.max(0, 1 - (e - 250) / 1250);
    if (ak > 0) {
      g.save(); g.translate(p.x, p.y); g.scale(1, .5); g.globalCompositeOperation = 'saturation';
      let gr = g.createRadialGradient(0, 0, R * .1, 0, 0, R); gr.addColorStop(0, `rgba(128,128,128,${.95 * ak})`); gr.addColorStop(.65, `rgba(128,128,128,${.55 * ak})`); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
      g.globalCompositeOperation = 'source-over'; gr = g.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, `rgba(36,40,50,${.38 * ak})`); gr.addColorStop(1, 'rgba(36,40,50,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore();
    }
    let h = 7; for (const c of String(u.id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    let dm = null; if (silFn && window.VfxKit?.choiceOf?.('death') === 'webgl') { try { dm = silFn({ x: u.vu, y: u.vv }) } catch (_) { } }   /* v98.1257 · the dissolve needs the body's silhouette */
    if (window.VfxKit?.uses('death') && window.BattleVFX?.draw(
      { kind: 'death', seed: h, scale: big, h: u._mh && u._mh * (p.s || 1), maskCv: dm }, e / 2300, p, p, g, { w: UNIT * (p.s || 1) }
    )) return;
    for (let i = 0; i < 9; i++) {
      const k = (e - i * 110) / 1500; if (k < 0 || k > 1) continue; const rnd = ((h >> i) & 7) / 7, x = p.x + Math.sin(k * 5 + i * 1.7 + rnd * 6) * UNIT * .22 * (.4 + k), y = p.y - UNIT * .5 * big - k * UNIT * 1.9 * big, r = UNIT * (.16 + .2 * k) * big;
      g.save(); g.globalAlpha = Math.sin(Math.PI * k) * .5; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(238,241,248,.9)'); gr.addColorStop(1, 'rgba(180,186,204,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore();
    }
    const k = (e - 120) / 1700;
    if (k > 0 && k < 1) {
      g.save(); g.globalCompositeOperation = 'lighter'; const a = Math.sin(Math.PI * Math.min(1, k * 1.1));
      for (let j = 6; j >= 0; j--) { const kk = Math.max(0, k - j * .028), x = p.x + Math.sin(kk * 7) * UNIT * .18, y = p.y - UNIT * .6 * big - kk * UNIT * 2.4 * big, r = UNIT * (.2 - j * .02) * big;
        g.globalAlpha = a * (j ? .32 - j * .035 : .95); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(190,215,255,.65)'); gr.addColorStop(1, 'rgba(150,180,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
      g.restore();
    }
  }
  /* procedural action poses (code instead of pictures): lean back on windup, lunge + sword arc on strike, recoil on hit, crouch on guard, fall on down */
  /* Ready stance uses the saved windup picture without procedural bob, sway or
     scale. Foot/shadow anchors stay fixed; attack animation still runs normally. */
  function isReady(u) {
    try {
      if (!st || st.outcome || !FB || u.side !== 'hero' || u.hp <= 0 || u.walking || u.mipForm || (u.pose && u.pose !== 'idle')) return false;   /* our side only (owner 22 Nov: monsters stay in their idle) */
      if (u.sts && (u.sts.sleep || u.sts.freeze || u.sts.bind || u.sts.stun) || u.stun) return false;
      return true;   /* v98.959 · also the one whose turn it is (owner 22 Nov) — any fighter on our side that is just standing */
    } catch (e) { return false }
  }
  function readyMotion(u, t, still) {
    // The pose already contains bent knees. Keep its feet fixed on the shadow.
    return { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, wpn: 0 };
  }
  /* v98.1192 · ATTACK PROFILES (js/attack-profiles.js): slash / thrust / smash / jab by the weapon the fighter carries — timing, body lunge, weapon path, trail, camera, sound */
  const profOf = u => { const AP = window.AttackProfiles; if (!AP || !u || u.side === 'monster') return null; const wk = u.weapon || ALLYW[u.key]; return wk ? AP.get(AP.kindOf(wk)) : null };
  /* v98.1546 · NO JUMPS between poses: when the pose changes, what is left of the last lean / step runs out in ~60 ms instead of vanishing in one frame
     (the wind-up lean snapped upright the moment the blow started, the lunge snapped home when it ended) */
  function poseMotion(u, t) {
    const m = { ...poseTarget(u, t) }; if ((u.pose === 'windup' || u.pose === 'strike') && !u._rdy && u.hp > 0 && !u.walking && u.side !== 'monster' && window.HeroAttacks?.drawnBody?.(u.side === 'hero' && (u.key === 'sib' || u === FB.hero(st)) ? heroLookOf(u) : u.key || '', u.weapon || ALLYW[u.key], u.atkStyle, u.dir)) m.rot = 0;   /* v98.1809 · Arze: the lean skewed his proportions; the lunge is already in the pictures */
    const key = (u.hp <= 0 ? 'down' : u.walking ? 'walk' : u.pose || 'idle') + (u._rdy ? 'r' : ''), S = u._ms ||= {}, K = ['dx', 'dy', 'rot', 'sx', 'sy', 'hop']; m.hop ||= 0;   /* hop = the part of dy that is in the air: the shadow follows dy - hop */
    if (OLDPOSE || u._edPose) return m;
    if (S.key !== key) { const run = S.key && t - S.last < 200; S.r = run ? Object.fromEntries(K.map(k => [k, S.m[k] - m[k]])) : null; S.at = t; S.tau = key.startsWith('strike') ? 34 : key.startsWith('idle') || key.endsWith('r') ? 95 : 60; S.key = key }
    if (S.r) { const d = Math.exp(-(t - S.at) / S.tau); if (d < .02) S.r = null; else for (const k of K) m[k] += S.r[k] * d }
    S.m = m; S.last = t; return m;
  }
  /* v98.1546 · the PICTURE IS NEVER STRETCHED (owner 22 Dec 2026: "ระวังโค้ดขยับไปเปลี่ยนภาพต้นแบบจนสัดส่วนเพี้ยน"): a pose moves and leans the whole picture about the feet, sx = sy = 1.
     Only a fighter with no fallen picture of their own is still squashed into a slump. */
  /* v98.1566 · MONSTERS move their body too (they only changed picture): a small coil while charging, then a drive at the target that arrives on the clip's own contact moment (u._hitAt, set by unitAttack),
     a short hold and an eased way back. A shooter, or a blow at a target out of arm's reach, keeps its feet planted and only recoils (same rule as the fighters). Moves and leans only — never stretched. */
  function monsterMotion(u, t) {
    const m = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, wpn: 0 }, name = u.hp <= 0 ? 'down' : u.walking ? 'walk' : u.pose || 'idle';
    if (u._lp !== name) { u._lp = name; u._pt = t }
    if (OLDPOSE || (name !== 'windup' && name !== 'strike')) return m;
    const e = Math.max(0, t - u._pt), T = MON[u.evoShow || u.kind] || MT, fs = ['SE', 'NE'].includes(u.dir) ? 1 : -1, up = ['NE', 'NW'].includes(u.dir) ? -1 : 1, ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const far = u._far || ((T.range || 1) > 2 && !T.boss && !u.boss), size = Math.min(1.2, Math.max(.75, T.scale || 1)), bare = !/-windup$/.test(window.MonsterArt?.resolveClip(T.artAs || u.evoShow || u.kind, u.dir, 'windup')?.id || ''), coil = bare ? .11 : .05, back = (far ? .03 : bare ? .2 : .14) * UNIT * size, reach = .26 * UNIT * size;   /* reach: the muzzle touches the target; more and the head goes behind a target standing in front */
    let d, lean, hop = 0;   /* d = pixels toward the target */
    if (name === 'windup') { const k = ease(e / 320); d = -back * k; lean = (far ? -.02 : -coil) * k }   /* v98.1700 · bare: no wind-up picture of its own → the standing one coils deeper, so the charge can be read */
    else if (far) { const k = ease(e / 60), out = 1 - ease((e - 90) / 260); d = -back - 3 * k; d *= out; lean = -.03 * out }
    else {
      const hit = u._hitAt || 160, run = Math.min(130, hit), k = Math.min(1, Math.max(0, (e - (hit - run)) / run)), q = k * k * (3 - 2 * k), o = Math.min(1, Math.max(0, (e - hit - 110) / 300)), out = 1 - o * o * (3 - 2 * o);
      d = (-back + (back + reach) * q) * out; lean = (-coil + (.1 + coil) * q) * out; hop = -5 * Math.sin(Math.PI * k);
    }
    return Object.assign(m, { dx: fs * d, dy: up * d * .4 + hop, rot: fs * lean });
  }
  function poseTarget(u, t) {
    if (u.side === 'monster') return monsterMotion(u, t);
    const name = u.hp <= 0 ? 'down' : u.walking ? 'walk' : u.pose || 'idle';
    if (u._rdy && name === 'windup' && u.hp > 0) { if (u._lp !== name) { u._lp = name; u._pt = t } return u._stance && window.HeroStances ? window.HeroStances.breath(u, t) : readyMotion(u, t, !!u._edPose) }   /* v98.1444 · a stance picture breathes around the feet */
    if (u._lp !== name) { u._lp = name; u._pt = t }
    const e = t - (u._pt || t), fs = ['SE', 'NE'].includes(u.dir) ? 1 : -1, ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3), m = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, wpn: 0 };
    if (name === 'idle' && u.hp > 0 && !OLDPOSE) { const k = Math.sin(t * .0032 + (u.id?.length || 0) * 1.3) * .012; m.sy = 1 + k; m.sx = 1 - k * .5 }   /* v98.251 · a slow breath so a one-picture idle is not frozen */
    if (OLDPOSE || u._edPose) return m;   /* a multi-frame editor pose carries its own motion; a single picture still gets the lean / lunge */
    const PRF = !OLDPOSE ? profOf(u) : null;
    /* v98.1546 · FROM AFAR (bow, tome, any spell, any blow at a target out of arm's reach) the feet stay planted: a small draw back, then a short recoil AWAY from the target — no lunge (owner 22 Dec 2026: "ธนูหรือพวกโจมตีไกลไม่ควรโยกไปด้านหน้าเยอะ") */
    if ((name === 'windup' || name === 'strike') && (u._far || u._act?.kind === 'cast' || ['bow', 'tome'].includes(u.weapon || ALLYW[u.key]))) {
      const up = ['NE', 'NW'].includes(u.dir) ? 1 : -1;
      if (name === 'windup') { const k = ease(e / 260); return Object.assign(m, { dx: -fs * 2 * k, dy: up * .6 * k, rot: -fs * .025 * k, wpn: -fs * 75 * k }) }
      const k = ease(e / 60), d = 1 - ease((e - 90) / 260); return Object.assign(m, { dx: -fs * 3.5 * k * d, dy: up * 1.2 * k * d, rot: -fs * .035 * k * d, wpn: fs * (-75 + 170 * k) * d });
    }
    /* v98.1761 · AWAY FROM THE CAMERA the slide of the whole figure is cut to a third: both boots glided up the screen, off the ring and over whatever lies behind, which read as floating. The stride is in the pictures and the lean */
    const glide = ['NE', 'NW'].includes(u.dir) && PRF?.path !== 'line' ? .3 : 1;
    if (name === 'windup') { const k = ease(e / (PRF?.windMs || 200)); const h = 1 - Math.exp(-Math.max(0, e - 160) / 260), up = ['NE', 'NW'].includes(u.dir) ? 1 : -1;   /* v98.1546 · the coil keeps sinking while the blow is held (it stood still for up to half a second), one step back along the ground */
      Object.assign(m, { dx: -fs * (8 * k + 5 * h) * glide, dy: up * (2.5 * k + 1.5 * h) * glide, rot: -fs * (.10 * k + .05 * h), wpn: -fs * 75 * k }) }
    else if (name === 'strike' && PRF) { const k = ease(e / PRF.strikeMs), d = 1 - ease((e - PRF.strikeMs - PRF.hold) / 320), b = window.AttackProfiles.body(PRF, e, fs); const up = ['NE', 'NW'].includes(u.dir) ? -1 : 1, hop = (up < 0 ? 0 : -4) * Math.sin(Math.PI * Math.min(1, e / PRF.strikeMs)), F = window.HeroAttacks?.followOf(u.side === 'hero' && (u.key === 'sib' || u === FB.hero(st)) ? heroLookOf(u) : u.key || '', u.weapon || ALLYW[u.key], u.atkStyle, u.dir) || { px: 0, rot: 0 }, f = F.px ? Math.max(0, e - PRF.strikeMs - F.after) : 0, s = f && f < F.ms ? Math.sin(Math.PI * Math.sqrt(f / F.ms)) * (1 - f / F.ms * .4) : 0;   /* v98.1761 · the weight goes on into the blow and comes back (it stood dead still while the cloth settled) */
      Object.assign(m, { dx: (b.dx + fs * F.px * s) * glide, dy: up * (Math.abs(b.dx) + F.px * s) * .4 * glide + hop, hop, rot: b.rot + fs * F.rot * s, wpn: fs * (-75 + 170 * k) * d }) }
    else if (name === 'strike') { const k = ease(e / 90), d = 1 - ease((e - 220) / 320); Object.assign(m, { dx: fs * 18 * k * d, dy: -2 * k * d, rot: fs * .17 * k * d, wpn: fs * (-75 + 170 * k) * d }) }
    else if (name === 'hit') { const k = Math.exp(-e / 170); Object.assign(m, { dx: -fs * 9 * k, rot: -fs * .13 * k }) }
    else if (name === 'guard') { const k = ease(e / 130); Object.assign(m, { dx: -fs * 3 * k, wpn: -fs * 40 * k }) }
    else if (name === 'down') { const k = ease(e / 520); const own = u.key === 'sib' || u === FB.hero(st) || !!im(`assets/tactics/${u.key}_se_down.webp`); Object.assign(m, own ? { dy: 3 * k } : { rot: -fs * .2 * k, dy: 7 * k, sx: 1 + .07 * k, sy: 1 - .3 * k }) }   /* v98.610 · a slump (sink + squash), not lying sideways */
    return m;
  }
  function weapon(g, def, hand, left, top, size, angle) {
    const i = im(def.src); if (!i) return;
    const h = size * (def.scale || .63), w = h * def.size[0] / def.size[1];
    g.save(); g.translate(left + hand[0] * size, top + hand[1] * size); g.rotate(angle * Math.PI / 180); window.WeaponAnchors.shaft(g, i, def, w, h); g.restore();
  }
  /* v97.01: weapons the sprite sheet has no hand anchor for (axe, bow, knife, rapier, spear, tome) use the loose pictures in assets/tactics */
  const WEXTRA = { axe: { pivot: [.412, .8], size: [256, 768], scale: .62 }, knife: { pivot: [.5, .8], size: [256, 512], scale: .34 }, rapier: { pivot: [.5, .81], size: [256, 768], scale: .78 }, spear: { pivot: [.5, .72], size: [256, 1024], scale: 1.1 }, bow: { pivot: [.59, .5], size: [128, 320], scale: .6 }, 'bow-drawn': { pivot: [.8365, .5], size: [318, 320], scale: .6 }, tome: { pivot: [.5, .5], size: [160, 200], scale: .26 }, log: { pivot: [.5, .86], size: [160, 512], scale: .5 } };   /* v98.472 · log = ท่อนไม้ฟืน, the sibling's first weapon */
  // Visual identity is separate from the combat weapon type. Only the equipped heirloom uses these sprites.
  const weaponDef = (A, k, unit, carried = false) => { const key = k === 'knife' && unit?.weaponArt === 'oldKnife' ? (carried ? 'oldKnife-sheathed' : 'oldKnife') : k === 'bow' && unit?._drawn && !carried && im('assets/tactics/bow-drawn.webp') ? 'bow-drawn' : k, d = A.equipment[key] ? key : A.equipment[k] ? k : null, def = d ? A.equipment[d] : (WEXTRA[key] ? { src: `assets/tactics/${key}.webp`, ...WEXTRA[key] } : null); const own = unit?.weaponArt && unit.weaponArt !== 'oldKnife' && unit.weaponArt + (key === 'bow-drawn' ? '-drawn' : ''), mine = own && `assets/tactics/${own}.webp`, W0 = window.WeaponAnchors?.sized ? WeaponAnchors.sized(d || key, def) : def, W = W0 && mine && im(mine) ? (window.WeaponAnchors?.ownDef ? WeaponAnchors.ownDef(W0, own, im(mine)) : { ...W0, src: mine }) : W0, ak = carried ? 1 : unit?._artK || 1; return W && ak !== 1 ? { ...W, scale: (W.scale || .63) / ak } : W };   /* v98.1564 · _artK: the picture is drawn bigger to match the standing figure, the weapon in it keeps its length · v98.1539 · one length per weapon (WeaponAnchors.SCALE) */
  /* ---------- v97.48 · attack poses without hand anchors: the weapon floats in front of the fighter, the swing is a code-drawn trail ----------
     windup: weapon lifts behind the head and glows · strike: it swings over the top to the front with a light trail, a flash and (hammer/axe) a ground ring
     · guard: held up in front with a shimmer arc · hit: hangs loose. Allies carry their class weapon the same way. */
  const FLOATPOSE = ['windup', 'strike', 'guard', 'hit'], ALLYW = { bram: 'hammer', kier: 'sword', mil: 'knife', luna: 'staff', olwen: 'staff' };
  const wkind = k => ['hammer', 'axe', 'log'].includes(k) ? 'blunt' : ['spear', 'rapier'].includes(k) ? 'pierce' : ['staff', 'tome', 'bow'].includes(k) ? 'magic' : 'blade';
  const actState = (u, t) => { const act = u.hp <= 0 ? 'down' : u.walking ? 'walk' : (u.pose || 'idle'); return { act, e: u._lp === act ? Math.max(0, t - (u._pt || t)) : 0, fs: ['SE', 'NE'].includes(u.dir) ? 1 : -1 } };   /* v98.1700 · a pose that has just begun (poseTarget has not stamped it yet) is at 0: it still counted from the pose before, so a companion's blow opened with one frame of its LAST picture */
  const aEase = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3), aLerp = (a, b, k) => a + (b - a) * k;
  function floatPos(S, t) {   /* x: forward of the body centre (sprite widths) · y: down from the sprite top · a: degrees, tip up = 0, forward = + */
    const { act, e } = S; let x = .2, y = .4, a = 20, glow = 0;
    if (act === 'windup') { const k = aEase(e / 200); x = aLerp(.1, .03, k); y = aLerp(.34, .2, k); a = aLerp(-30, -88, k); glow = k }
    else if (act === 'strike') { const k = aEase(e / 90), d = 1 - aEase((e - 260) / 260); x = aLerp(.2, aLerp(.03, .27, k), d); y = aLerp(.4, aLerp(.2, .47, k), d); a = aLerp(20, aLerp(-88, 118, k), d) }
    else if (act === 'guard') { const k = aEase(e / 130); x = aLerp(.1, .25, k); y = aLerp(.4, .46, k); a = aLerp(40, 4, k) }
    else if (act === 'hit') { const k = Math.exp(-e / 170); x = .2 - .08 * k; y = .42 + .03 * k; a = 20 - 40 * k }
    return { x, y: y + Math.sin(t * .004) * .008, a, glow };
  }
  function actionWeapon(g, u, t, wkey, A, cx, top, size) { if (PROBE) u._wp = { how: 'float', pose: u.pose, dir: u.dir };
    const W = wkey && weaponDef(A, wkey, u), i = W && im(W.src); if (!i) return;
    const S = actState(u, t), P = floatPos(S, t), h = size * (W.scale || .63), w = h * W.size[0] / W.size[1], x = cx + S.fs * size * P.x, y = top + size * P.y;
    g.save();
    if (P.glow > 0) { const r = size * .22, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,230,170,${.45 * P.glow})`); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over' }
    g.translate(x, y); g.rotate(S.fs * (['NE', 'NW'].includes(u.dir) && P.a > 0 ? P.a * .4 : P.a) * Math.PI / 180); window.WeaponAnchors.shaft(g, i, W, w, h); g.restore();
  }
  /* v98.1192 · the trail follows the REAL path of the weapon tip (positions saved in device pixels while the weapon is drawn): slash = a wide fading crescent · thrust / jab = a thin straight streak with a bright point */
  function tipTrail(g, u, P, t, size) {
    if (window.MeleeGL || u.weapon === 'bow' || P.trail === 'line') return;   /* v98.1546 · the WebGL blow already draws the sweep; this second canvas arc lay beside it and ended in a white ball */   /* v98.1545 · a bow is drawn, not swung: the trail left a stray streak above the archer's head · v98.1546: a thrust left a white ball on the point */
    const pts = (u._tip || []).filter(p => t - p.t < (P.trail === 'line' ? 120 : 170) && p.t >= (u._pt || 0) && (!p.c || p.c === g.canvas)); if (pts.length < 2) return; const sc = g.getTransform().a || 1;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
    if (P.trail !== 'line') {   /* v98.1335 · SLASH / SMASH: the hero attack sets snap the weapon between a few pictures, so the raw tip points were 2–3 far-apart jumps (a jittery, stab-like line). The crescent is now ONE smooth curve from the first to the last tip point, bowed forward/up like a real swing, revealed head-first and tapered */
      const a0 = pts[0], b0 = pts[pts.length - 1], dx = b0.x - a0.x, dy = b0.y - a0.y, ch = Math.hypot(dx, dy);
      if (ch > size * sc * .16) {   /* v98.1546 · a weapon that has come to rest leaves no trail (the short thick stroke was a white ball on its tip) */
        const fwd = (u.dir === 'SE' || u.dir === 'NE') ? 1 : -1; let nx = dy / ch, ny = -dx / ch; if (nx * fwd * .7 - ny * .7 < -nx * fwd * .7 + ny * .7) { nx = -nx; ny = -ny }
        const bow = ch * (P.bulge ? Math.min(.7, P.bulge * 2.6) : .45), cx = (a0.x + b0.x) / 2 + nx * bow, cy = (a0.y + b0.y) / 2 + ny * bow;
        const reveal = Math.min(1, 1 - Math.pow(1 - Math.min(1, (t - a0.t) / 110), 2)), fade = Math.max(0, 1 - (t - b0.t) / 170), N = 26, n = Math.max(2, Math.round(N * reveal));
        const bz = f => { const v = 1 - f; return [v * v * a0.x + 2 * v * f * cx + f * f * b0.x, v * v * a0.y + 2 * v * f * cy + f * f * b0.y] };
        let prev = bz(0);
        for (let i = 1; i <= n; i++) { const f = i / N, q = bz(f), k = Math.sin(Math.PI * Math.min(1, f * .92 + .06)), w = .055 * size * sc * k;
          for (const [wm, al, col] of [[2.4, .16, '255,205,130'], [1, .55, '255,236,200'], [.38, .95, '255,255,248']]) { g.strokeStyle = `rgba(${col},${al * fade * (.35 + .65 * f / Math.max(.01, reveal))})`; g.lineWidth = Math.max(1, w * wm); g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(q[0], q[1]); g.stroke() }
          prev = q }
      }
      g.restore(); return;
    }
    for (let i = 1; i < pts.length; i++) { const k = i / (pts.length - 1), age = 1 - (t - pts[i].t) / 170, w = (P.trail === 'line' ? .012 : .05 * k) * size * sc;
      for (const [wm, al, col] of [[2.4, .16, '255,205,130'], [1, .55, '255,236,200'], [.38, .95, '255,255,248']]) { g.strokeStyle = `rgba(${col},${al * Math.max(0, age) * (P.trail === 'line' ? 1 : k)})`; g.lineWidth = Math.max(1, w * wm); g.beginPath(); g.moveTo(pts[i - 1].x, pts[i - 1].y); g.lineTo(pts[i].x, pts[i].y); g.stroke() } }
    const l = pts[pts.length - 1]; if (P.trail === 'line') { const r = size * sc * .035, gr = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, r); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = gr; g.beginPath(); g.arc(l.x, l.y, r, 0, 7); g.fill() }
    g.restore();
  }
  function actionTrail(g, u, t, wkey, cx, top, size, gy, cyN) {
    if (!wkey) return; const S = actState(u, t), { act, e, fs } = S; if (!['strike', 'guard'].includes(act)) return;
    const kind = wkind(wkey), cy = top + size * cyN, R = size * (kind === 'blunt' ? .34 : .4);
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    if (act === 'guard') {
      g.save(); g.translate(cx, cy); g.scale(fs, 1); for (const [r, al] of [[.3, .3], [.24, .18]]) { g.strokeStyle = `rgba(170,210,255,${(al + .12 * Math.sin(t * .012)) * aEase(e / 130)})`; g.lineWidth = 4; g.beginPath(); g.arc(size * .1, 0, size * r, -1.1, 1.1); g.stroke() } g.restore();
    } else if (e < 420) {
      const col = kind === 'blunt' ? '255,190,120' : kind === 'magic' ? '190,170,255' : '255,240,205', fade = e < 150 ? 1 : Math.max(0, 1 - (e - 150) / 250);
      if (kind === 'magic') {
        const P = floatPos(S, t), x = cx + fs * size * P.x, y = top + size * P.y, k = Math.min(1, e / 350);
        g.strokeStyle = `rgba(${col},${.8 * (1 - k)})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y, size * (.05 + .3 * k), 0, 7); g.stroke();
        const gr = g.createRadialGradient(x, y, 0, x, y, size * .2); gr.addColorStop(0, `rgba(${col},${.7 * (1 - k)})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, size * .2, 0, 7); g.fill();
      } else {
        g.save(); g.translate(cx, cy); g.scale(fs, 1);
        /* v98.244 · the swing is aimed along the way the attacker really faces on the grid (SE/SW = down-screen, NE/NW = up-screen): ph = that direction's screen angle in the mirrored frame */
        const ph = ['NE', 'NW'].includes(u.dir) ? -.46 : .46; g.rotate(ph);
        if (kind === 'pierce') { const len = size * .5 * aEase(e / 100); [[2.5, .5], [6, .35], [12, .2]].forEach(([wd, al]) => { g.strokeStyle = `rgba(${col},${al * fade})`; g.lineWidth = wd; g.beginPath(); g.moveTo(size * .08, size * .06); g.lineTo(size * .08 + len, size * .06); g.stroke() }) }
        else {
          const th0 = -2.4, th1 = .45, hd = th0 + (th1 - th0) * aEase(e / 110), tl = Math.max(th0, hd - 1.5), N = 16, wd = kind === 'blunt' ? 16 : 9;
          for (let j = 0; j < N; j++) { const a0 = tl + (hd - tl) * j / N, a1 = tl + (hd - tl) * (j + 1) / N, q = (j + 1) / N;
            for (const [wm, am, c] of [[2.2, .22, col], [1, .55, col], [.35, .95, '255,255,245']]) { g.strokeStyle = `rgba(${c},${am * q * fade})`; g.lineWidth = wd * wm * q; g.beginPath(); g.arc(0, 0, R, a0, a1 + .03); g.stroke() } }
        }
        g.restore();
        if (e > 70 && e < 260) {
          const k = (e - 70) / 190, ix = cx + fs * R * Math.cos(.45 + (['NE', 'NW'].includes(u.dir) ? -.46 : .46)), iy = cy + R * Math.sin(.45 + (['NE', 'NW'].includes(u.dir) ? -.46 : .46)), r = size * (.1 + .12 * k), gr = g.createRadialGradient(ix, iy, 0, ix, iy, r);
          gr.addColorStop(0, `rgba(255,250,225,${.8 * (1 - k)})`); gr.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = gr; g.beginPath(); g.arc(ix, iy, r, 0, 7); g.fill();
          if (kind === 'blunt') { g.strokeStyle = `rgba(255,220,170,${.55 * (1 - k)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(cx + fs * size * .3, gy, size * (.08 + .3 * k), size * (.03 + .1 * k), 0, 0, 7); g.stroke() }
        }
      }
    }
    g.restore();
  }
  /* v97.69 · recruits with a village picture but no battle sheet (look.sprite): the village stand/walk picture acts the fight in code (lean, lunge, recoil, crouch, fall from poseMotion)
     with the floating weapon + swing trail. Characters that have their own battle pictures (ALLY_ART) keep using those. */
  const NPCW = { sword: 'sword', axe: 'axe', bow: 'bow', staff: 'staff', dagger: 'knife', knife: 'knife', spear: 'spear', rapier: 'rapier', hammer: 'hammer', book: 'tome' };
  function drawNpcSprite(g, u, t, p, look, pm, UNITv, A, scaleK) {
    const sc = scaleK, size = 384 * sc * 84 / 330;   /* the 384 canvas of the picture as drawn by VillagerDraw (feet at y 360) */
    g.save(); if (u.hp <= 0) g.globalAlpha *= .5;
    g.translate(p.x + pm.dx, p.y + pm.dy - (u.lift || 0)); lean(g, u, pm.rot); g.scale(pm.sx, pm.sy);
    window.VillagerDraw(g, look, 0, 0, t, { walking: u.walking && u.hp > 0, face: u.dir, scale: sc });
    if ((u.flashUntil || 0) > t) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; window.VillagerDraw(g, look, 0, 0, t, { face: u.dir, scale: sc }) }
    g.restore();
    const wk = u.weapon || NPCW[look.weapon];
    if (A && wk && u.hp > 0 && FLOATPOSE.includes(actState(u, t).act)) {
      g.save(); g.translate(p.x + pm.dx, p.y + pm.dy - (u.lift || 0)); actionWeapon(g, u, t, wk, A, 0, -size * CharSize.FEET_Y / 384, size); actionTrail(g, u, t, wk, 0, -size * CharSize.FEET_Y / 384, size, 0, .56); g.restore();
    }
  }
  /* ---------- v97.18 · the job's look on the same hero picture (docs/TODO.md "อาชีพและอาวุธ") ----------
     outfit: the cloth pixels (the old green cloak, or the dull dark brown between shoulders and boots of the current outfit) take the job's hue / saturation / lightness — skin and hair stay;
     done once per picture and job, then cached · aura: code-drawn, behind and around the hero · emblem: the job sign next to the HP bar */
  const jobPic = (img, src, L) => window.JobLook ? JobLook.pic(img, src, L) : img;
  const jobAura = (g, u, p, size, t, front) => { if (silPass || u.hp <= 0) return; window.JobLook?.aura(g, u.look, p, size, t, front); if (!front) jobCrest(g, u, p, size, t) };
  /* v98.1696 · a card of a job the lead wears lights that line's ring and seal; they stay through the blow and fade after it */
  const jobOfCard = (u, id) => { const m = TD?.mixLines?.(id), k = m ? u.lines?.[0] : TD?.JOB_LINE?.[id]?.[0]; return k && u.lines?.includes(k) ? k : null };
  function jobCrest(g, u, p, size, t) {
    const c = u._crest; if (!c) return; if (['windup', 'strike', 'cast', 'guard'].includes(u.pose) && !u._rdy) c.last = Math.max(c.last, t);
    const out = 1 - (t - c.last - 250) / 450; if (out <= 0) { u._crest = null; return } window.JobLook?.cast?.(g, c.id, p, size, t, Math.min(1, (t - c.t0) / 180, out));
  }
  const medalPic = {};
  function jobEmblem(g, u, p, top) { if (silPass) return;
    const k = u.lines?.[0]; if (!u.look?.icon || !/^[a-z]+$/.test(k || '')) return; const n = u.jobLv, M = 30, x = p.x - 41, y = top - 7;   /* v98.1681 · the painted medal of the main line with its level on the edge */
    const im = medalPic[k] ||= Object.assign(new Image(), { src: `assets/ui/jobs/medal-${k}.webp` }); if (!im.complete || !im.naturalWidth) return;
    g.save(); g.imageSmoothingQuality = 'high'; g.drawImage(im, x - M / 2, y - M / 2, M, M);
    if (n) { const bx = x + 9, by = y + 9; g.beginPath(); g.arc(bx, by, 6.6, 0, 7); g.fillStyle = '#2c190c'; g.fill(); g.lineWidth = 1.3; g.strokeStyle = '#e8c574'; g.stroke(); g.fillStyle = '#fff3d0'; g.font = '700 10px AgThai,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, bx, by + .6) }
    g.restore();
  }
  /* v98.1131 · a weapon that is not in the hand is stowed on the BACK: facing the camera (SE / SW) it sits behind the body, peeking out beside the shoulder; facing away (NE / NW) the back is toward us, so it is drawn over the body.
     The caller draws it BEFORE the body for SE / SW and AFTER it for NE / NW. (Used for the lead, the sibling and the class weapon of every ally.) */
  function stowWeapon(g, u, A, wk, left, top, size, img, dirSrc, flipped) { if (PROBE) u._wp ||= { how: 'stow', pose: u.pose, dir: u.dir };
    const W = wk && weaponDef(A, wk, u, true); if (!W) return;
    /* v98.1194 · BODY-RELATIVE anchor (js/weapon-anchors.js): follows the figure of the picture that is drawn, frame by frame (idle + every walk frame) · layer: facing the camera = under the body · facing away = over it */
    if (window.WeaponAnchors && img) { const i3 = im(W.src), an = i3 && window.WeaponAnchors.stow(u.key || 'hero', wk, dirSrc || u.dir, W, img, !!flipped); if (an) { window.WeaponAnchors.draw(g, i3, W, an, size, left, top); return } } const away = ['NE', 'NW'].includes(u.dir), side = ['SE', 'NE'].includes(u.dir) ? -1 : 1, i2 = im(W.src); if (!i2) return;
    const h = size * (W.scale || .63) * .9, w = h * W.size[0] / W.size[1];
    const tipUp = ['spear', 'staff', 'bow'].includes(wk), flatBack = wk === 'tome';   // blades, hammers: point / edge down · spears (and staves): point up
    g.save(); g.translate(left + size * (.5 + side * (['knife', 'tome', 'bow'].includes(wk) ? .2 : away ? .06 : .15)), top + size * (flatBack ? .62 : wk === 'knife' ? .52 : tipUp ? .56 : .38)); g.rotate(flatBack ? 0 : (side * (away ? 38 : -38) + (tipUp ? 0 : 180)) * Math.PI / 180); window.WeaponAnchors.shaft(g, i2, W, w, h); g.restore()
  }
  /* v98.1544 · THE CASTING HAND: where the drawn picture holds out its hand, kept on the unit as an offset from its ground point (u._palm) · js/vfx-gl.js palmOf gathers the spell there.
     o = { p (ground point), T0 (the transform before the picture's own), size, left, top, at {x,y} (a marked point) | aw {an, Wd} + wk (the weapon in the hand) | img + flip (o.left/top hold the shown picture) | mir (the canvas itself is mirrored) (measured from the picture) } */
  const REACH = new WeakMap();   /* picture → { l, r: the hand on that side · f: the middle between the two soles } */
  function reachOf(img, faceLeft, cut) {   /* the farthest point of the figure on the side it faces, between the shoulder and the hip */
    const key = cut?.sw ? cut.sx + ',' + cut.sy : ''; let all = REACH.get(img); if (!all) REACH.set(img, all = {}); let r = all[key];   /* one entry per frame of a sheet */
    if (!r) {
      r = { l: null, r: null, f: null };
      try {
        const N = 96, c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d', { willReadFrequently: true }); cut?.sw ? q.drawImage(img, cut.sx, cut.sy, cut.sw, cut.sh, 0, 0, N, N) : q.drawImage(img, 0, 0, N, N); const d = q.getImageData(0, 0, N, N).data, on = (x, y) => d[(y * N + x) * 4 + 3] > 90;
        let y0 = N, y1 = -1; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (on(x, y)) { y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
        const a = Math.round(y0 + (y1 - y0) * .2), b = Math.round(y0 + (y1 - y0) * .58);
        for (let y = a; y < b; y++) for (let x = 0; x < N; x++) if (on(x, y)) { if (!r.l || x < r.l.x) r.l = { x, y }; if (!r.r || x > r.r.x) r.r = { x, y } }
        let f0 = N, f1 = -1; for (let y = Math.round(y1 - (y1 - y0) * .1); y <= y1; y++) for (let x = 0; x < N; x++) if (on(x, y)) { f0 = Math.min(f0, x); f1 = Math.max(f1, x) }
        if (f1 > f0) r.f = { x: (f0 + f1 + 1) / 2 / N, y: (y1 - (y1 - y0) * .045) / N };
        for (const k of ['l', 'r']) if (r[k]) r[k] = { x: (r[k].x + .5) / N, y: (r[k].y + .5) / N };
      } catch (e) { }
      all[key] = r;
    }
    return { hand: faceLeft ? r.l : r.r, feet: r.f };
  }
  /* v98.1643 · battle-check.html: how the weapon was really drawn this frame (u._wp), read by __SANDBOX.look. Off (null) in play. */
  function probeHold(g, u, o) {
    if (!o.aw) return;
    const A = o.aw.an, W = o.aw.Wd, r = A.a * Math.PI / 180, L = window.WeaponAnchors.tipLen(A, W) * .94, T = g.getTransform(), px = (x, y) => { const q = T.transformPoint(new DOMPoint(o.left + x * o.size, o.top + y * o.size)); return { x: q.x, y: q.y } };
    const fist = [A.hx ?? A.x, A.hy ?? A.y], long = o.stance || o.wk === 'staff' || o.wk === 'spear', along = k => [fist[0] + Math.sin(r) * L * k, fist[1] - Math.cos(r) * L * k], reach = long ? [-.4, -.2, 0, .2, .4, .6] : [0];   /* a shaft is held somewhere along its length */
    u._wp = { how: 'hand', pose: u.pose, dir: u.dir, wk: o.wk, fist: px(...fist), tip: px(A.x + Math.sin(r) * L, A.y - Math.cos(r) * L), on: o.img && !o.live /* the living stance draws the arm that holds the weapon by itself */ ? reach.some(k => PROBE.body(o.img, o.flip ? 1 - along(k)[0] : along(k)[0], along(k)[1])) : null };
  }
  function notePalm(g, u, o) {
    if (PROBE) probeHold(g, u, o);
    if (u.hp <= 0 || !['windup', 'strike', 'cast', 'guard'].includes(u.pose)) { u._palm = u._feet = u._grip = null; return }
    let at = o.at; const left = ['SW', 'NW'].includes(u.dir), R = o.img ? reachOf(o.img, left !== !!(o.flip || o.mir)) : null, M = o.T0.inverse().multiply(g.getTransform());
    const shown = q => ({ x: o.flip ? 1 - q.x : q.x, y: q.y }), world = q => { const w = M.transformPoint(new DOMPoint(o.left + q.x * o.size, o.top + q.y * o.size)); return { x: w.x - o.p.x, y: w.y - o.p.y } };
    u._feet = R?.feet ? world(shown(R.feet)) : null;
    if (!at && o.aw) { const A = o.aw.an, W = o.aw.Wd, tip = !['bow', 'tome'].includes(o.wk), L = tip ? window.WeaponAnchors.tipLen(A, W) * .94 : 0, r = A.a * Math.PI / 180; at = { x: A.x + Math.sin(r) * L, y: A.y - Math.cos(r) * L } }
    if (!at && R?.hand) at = shown(R.hand);
    u._palm = at ? world(at) : null; const A = o.aw?.an; u._grip = null; if (A) { const x = A.hx ?? A.x, y = A.hy ?? A.y, r = A.a * Math.PI / 180, q = world({ x, y }), e = world({ x: x + Math.sin(r) * .1, y: y - Math.cos(r) * .1 }), n = Math.hypot(e.x - q.x, e.y - q.y) || 1; u._grip = { ...q, dx: (e.x - q.x) / n, dy: (e.y - q.y) / n } }   /* the hand on the weapon and the way the weapon points: a thrust is drawn along them (js/vfx-melee-gl.js) */
  }
  /* v98.1673 · the second blade on the back: the first one's place mirrored about the spine, so the two cross */
  function crossStow(u, wk, def, img, flipped) { const WA = window.WeaponAnchors, a = WA.stow(u.key || 'hero', wk, u.dir, def, img, flipped), c = WA.landmarks(img).cx, cx = flipped ? 1 - c : c; return { ...a, x: 2 * cx - a.x, a: -a.a } }
  function drawHero(g, u, t) {
    const A = sprites(), p = project(u.vu, u.vv); let f = heroFrame(u, t); if (!A || !f) return;
    /* v98.1444 · STANCES (js/hero-stances.js): standing ready, the male lead holds the weapon he carries (pose by weapon group · bare guard without one) */
    /* v98.1446 · ACTION POSES: casting a spell card (wind-up → release) and the victory pose after the last blow; no picture → the old pose */
    const act = !OLDPOSE && u._act && (u._act.kind !== 'cast' || ['windup', 'strike'].includes(u.pose)) && u.hp > 0 && !u.walking && window.HeroStances?.action ? window.HeroStances.action(heroLookOf(u), u._act.kind === 'cast' && ['orb', 'tome'].includes(u.offhand?.hold) ? u.offhand.hold : u.weapon, u._act.kind, u._act.frame, u.dir, u._act.card) : null;
    const shift = !OLDPOSE && !act && u.hp > 0 && !u.walking && u._rdy && !u.weapon && window.ArzLiving?.shift(u,t) && window.HeroStances?.waiting?.(heroLookOf(u),u.dir,window.ArzLiving.waitPhase(u,t));
    if (!u._rdy || act || u.weapon || u.walking || u.hp <= 0) window.ArzLiving?.resetShift(u);
    const stance = act || shift || (!OLDPOSE && (u._rdy || (u.offhand && u.pose === 'guard')) && u.hp > 0 && !u.walking && window.HeroStances ? (u.offhand && window.OffHand?.stance(heroLookOf(u), u.offhand, u.dir)) || window.HeroStances.pick(heroLookOf(u), u.weapon, u.dir) : null);
    if (!OLDPOSE && !stance && !u.weapon && !u.walking && u.hp > 0 && heroLookOf(u) === 'female'
        && ['NE','NW'].includes(u.dir) && ['windup','strike'].includes(u.pose)) {
      const src = 'assets/characters/hero-female/attack/'+u.pose+'-ne.webp';
      if (im(src)) f = { src, flipImage:u.dir === 'NW' };
    }
    if (stance) f = { src: stance.src, flipImage: stance.flip }; u._stance = !!stance;
    /* v98.1205 · HERO ATTACK SETS (js/hero-attacks.js): the artist's 4-picture slash / thrust animations (facing left = SW, SE = mirrored) replace the old windup / strike picture for one-handed weapons */
    let atk = null; if (!OLDPOSE && !act && window.HeroAttacks && u.hp > 0 && !u._rdy && !u.walking && ['windup', 'strike'].includes(u.pose) && FLOATPOSE.includes(actState(u, t).act)) { const S0 = actState(u, t); const PRa = profOf(u); atk = window.HeroAttacks.pick(heroLookOf(u), u.weapon, u.pose, S0.e, PRa, u.dir, A.directions?.[u.dir], u.atkStyle, u._keep?.ret != null ? t - u._keep.ret : -1); if (atk) f = { ...f, src: atk.src, flipImage: atk.flip } }
    u._drawn = u.weapon === 'bow' && !(u.weaponArt && im('assets/tactics/' + u.weaponArt + '.webp') && !im('assets/tactics/' + u.weaponArt + '-drawn.webp')) && u.hp > 0 && !u.walking && (!!(stance && !act && !shift && heroLookOf(u) === 'female') || !!(atk && u.pose === 'windup'));   /* the string hand is at the chin in these pictures: the string goes with it, an arrow on it (tools/build-bow-drawn.py) */
    const artK = u._artK = window.CharScaleAdjust?.frameFactor?.(f.src) || 1;   /* v98.1564 · sets drawn at another scale (attack, cast, victory) are brought to the standing figure's size, feet fixed (js/character-scale-adjust-data.js frame) */
    const sizeId = heroLookOf(u) === 'female' ? 'hero-female' : 'hero';   /* v98.1577 · the sibling in the team takes the size of THEIR OWN look, not the lead's */
    const size = artK * UNIT * CharSize.DRAW.hero * MAPK * (window.CharScaleAdjust?.factor('battle', sizeId, window.CHARACTER_SCALE_ADJUST) || 1) * (window.CharScaleAdjust?.poseFactor(sizeId, u.hp <= 0 ? 'down' : u.walking ? 'walk' : atk ? atk.name : u.pose, window.CHARACTER_SCALE_ADJUST, u.dir) || 1), left = p.x - size * A.anchor[0], top = p.y - size * (A.anchor[1] - (window.CharScaleAdjust?.footShift?.(f.src) || 0));   /* v98.1207 · the attack sets take the size set for THEIR pose in 📐 เรียงท่า (fallback: the strike's size) */
    const idleLook = u.key === 'sib' && u.lines?.length === 1 && !u.walking && u.hp > 0 ? { standingId: u.lines[0] } : null;
    let i = jobPic(im(f.src), f.src, u.look || idleLook); if (i) u._lastPic = i; else i = u._lastPic || null; const dressed = i;   /* a frame that has not arrived yet shows the last one instead of nothing */
    let ox = 0; if (u.pose === 'hit') ox = Math.sin(t * .07) * 3;
    const live = stance && i && window.ArzLiving?.frame(i,stance.src,t);
    const pm = poseMotion(u,t);
    if(live && (u._rdy || u.pose==='idle')) Object.assign(pm,readyMotion(u,t,true));
    if(live)i=live.body;
    const heldLeft=left+(live?(stance.flip?-1:1)*(live.x+live.dx)*size:0),heldTop=top+(live?(live.y+live.dy)*size:0);
    const T0 = g.getTransform(); shadow(g, p, UNIT * .26, { img: im(f.src) || i, left: f.flipImage ? -(left - p.x + size) : left - p.x, top: top - p.y, w: size, h: size, flip: !!f.flipImage, x: p.x + pm.dx, y: groundY(p, pm), stride: u.pose === 'strike' || u.pose === 'windup', lift: u.lift }); g.save(); g.translate(ox, -(u.lift || 0)); if (u.hp <= 0) g.globalAlpha *= .6;
    g.translate(p.x + pm.dx, p.y + pm.dy); lean(g, u, pm.rot); g.scale(pm.sx, pm.sy); g.translate(-p.x, -p.y);
    const sword = () => { if (u.weapon && weaponDef(A, u.weapon, u)) weapon(g, weaponDef(A, u.weapon, u), f.right, left, top, size, (f.rotation || 0) + pm.wpn) };
    /* v97.01: standing ready or walking, the weapon is carried on the back (behind the body when facing the camera, over it when facing away); drawn in the hand only for actions */
    const carried = !stance && u.hp > 0 && (u.walking || !u.pose || u.pose === 'idle' || u._rdy), W = u.weapon && weaponDef(A, u.weapon, u), stW = stance?.anchor && W ? im(W.src) : null; if (stW && stance.anchor.f) stance.anchor = window.WeaponAnchors.gripped(stance.anchor, W);   /* v98.1131 · the ready stance (body in its windup pose) keeps the weapon stowed on the back: only a real attack takes it out */
    const onBack = () => stowWeapon(g, u, A, u.weapon, left, top, size, i, u.dir, !!f.flipImage);
    const faceAway = ['NE', 'NW'].includes(u.dir), useFloat = !OLDPOSE && !stance && !carried && u.hp > 0 && !!W && FLOATPOSE.includes(actState(u, t).act);   /* v97.48: floating weapon instead of the hand anchor */
    /* v98.1194 · the hero's own attack pictures (studio poses) with a hand anchor: weapon in the hand, anchors keyed 'hero-<look>' by the DISPLAYED direction (the picture as it appears, after its mirror) */
    const anchoredW = stance ? null : atk ? anchoredAttack(u, t, A, u.weapon, 'hero-' + heroLookOf(u), u.dir, u.pose, { cur: atk.anchorKey, direct: true, hold: atk.hold, reel: atk.reel }) : anchoredAttack(u, t, A, u.weapon, 'hero-' + heroLookOf(u), u.dir, u.pose);
    notePalm(g, u, { p, T0, size, left: heldLeft, top: heldTop, at: stance && !stW ? window.HeroStances.palmOf?.(stance) : null, aw: stW ? { an: stance.anchor, Wd: W } : anchoredW, stance: !!stW, live: !!live, wk: u.weapon, img: i, flip: !!f.flipImage });
    jobAura(g, u, p, size, t, false); if (PROBE) u._src = f.src;
    /* v98.1673 · the left hand: js/offhand.js says where it is in this picture; under the body seen from behind, over it seen from the front */
    const offAt = !OLDPOSE && u.offhand && u.hp > 0 && i && window.OffHand ? window.OffHand.at(u.offhand, { look: heroLookOf(u), dir: u.dir, stance: act || shift ? null : stance, atk, walk: u.walking ? f.src : null, hit: u.pose === 'hit' }) : null;
    const offDraw = () => { const O = u.offhand, def = O.hold === 'dual' ? weaponDef(A, O.wk, { weaponArt: O.art, _artK: artK }) : null; window.OffHand.draw(g, O, offAt, { size, left: heldLeft, top: heldTop, img: i, flip: !!f.flipImage, mirror: !!f.flipImage, k: artK, stow: offAt.stow && def ? crossStow(u, O.wk, def, i, !!f.flipImage) : null, own: O.art && !def ? im('assets/tactics/' + O.art + '.webp') : null, blade: def && { def, img: im(def.src) } }) };
    if (offAt && !offAt.over) offDraw();
    const aimed = u._drawn && !['NE', 'NW'].includes(u.dir), hands = an => { const s = Math.sin((an.a + 90) * Math.PI / 180) < 0 ? 1 : -1; return { ...an, layer: 'over', f: [[an.x + s * .377, an.y]] } };   /* facing the camera the drawn string and the arrow lie before the chest, both hands over them */
    if (stW && !aimed && !stance.over) window.HeroStances.drawUnder(g, stance, stW, W, size, heldLeft, heldTop);
    if (carried) { if (!['NE', 'NW'].includes(u.dir)) onBack() }
    else if (useFloat) { if (faceAway && !anchoredW) actionWeapon(g, u, t, u.weapon, A, p.x, top, size) }
    else if (OLDPOSE && f.rightBehind) sword();
    const above = x => window.JobLook?.over?.(g, dressed, x + (live ? live.x * size : 0), top + (live ? live.y * size : 0), size, t);   /* v98.1696 · hat top and Expert symbol: they rise above the 384 picture and go with the head */
    const body = () => { if (f.flipImage) { g.save(); g.translate(left + size / 2, 0); g.scale(-1, 1); g.drawImage(i, -size / 2, top, size, size); above(-size / 2); g.restore() } else { g.drawImage(i, left, top, size, size); above(left) } };
    if (anchoredW?.ghosts) { g.save(); anchoredW.ghosts.forEach((ga, j) => { g.globalAlpha = .34 * (1 - j / 6); window.WeaponAnchors.draw(g, anchoredW.wi, anchoredW.Wd, ga, size, left, top) }); g.restore() }
    if (anchoredW && u.pose === 'strike') pushTip(g, u, t, anchoredW, size, left, top);   /* v98.1539 · the swing trail starts with the strike: the wind-up tip (high above the head) made the crescent start off-screen */
    if (anchoredW && anchoredW.an.layer !== 'over') window.WeaponAnchors.draw(g, anchoredW.wi, anchoredW.Wd, anchoredW.an, size, left, top);
    const melt = atk && poseMelt(u, t, i, !!f.flipImage, size); if (melt) { const ms = melt.size || size, ml = p.x - ms * A.anchor[0], mt = p.y - ms * A.anchor[1]; g.save(); g.globalAlpha *= melt.k; if (melt.flip) { g.translate(2 * ml + ms, 0); g.scale(-1, 1) } g.drawImage(melt.i, ml, mt, ms, ms); g.restore() }
    if (i) { body(); if ((u.flashUntil || 0) > t) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .85; body(); body(); g.restore() } }
    if (stW && i && aimed) { window.WeaponAnchors.draw(g, stW, W, stance.anchor, size, heldLeft, heldTop); window.WeaponAnchors.fistDraw(g, i, !!f.flipImage, hands(stance.anchor), size, heldLeft, heldTop) }
    else if (stW && i && stance.over) { window.WeaponAnchors.draw(g, stW, W, stance.anchor, size, heldLeft, heldTop); window.WeaponAnchors.fistDraw(g, i, !!f.flipImage, { ...stance.anchor, layer: 'over' }, size, heldLeft, heldTop) }
    else if (stW && i) window.HeroStances.drawOver(g, stance, stW, W, size, heldLeft, heldTop);
    if (offAt?.over) offDraw();
    if(stance?.held){
      g.save();g.translate(heldLeft+size/2,heldTop);
      if(stance.flip)g.scale(-1,1);
      const [dx,dy] = stance.heldOffset || [0,0];
      g.drawImage(stance.held,(dx-.5)*size,dy*size,size,size);g.restore();
    }
    if (atk?.grip && anchoredW && i && window.HeroStances) { const gp = im(atk.grip); if (gp) window.HeroStances.drawOver(g, { grip: gp, anchor: anchoredW.an, flip: !!atk.flip }, anchoredW.wi, anchoredW.Wd, size, left, top) }   /* v98.1448 · rear-view attack pictures: the part of the weapon the purple guide shows in front of the body is drawn over it */
    if (carried) { if (['NE', 'NW'].includes(u.dir)) onBack() }
    else if (useFloat) { if (!faceAway && !anchoredW) actionWeapon(g, u, t, u.weapon, A, p.x, top, size); if (!anchoredW) actionTrail(g, u, t, u.weapon, p.x, top, size, p.y, .52); else if (anchoredW.PR && anchoredW.pose === 'strike') tipTrail(g, u, anchoredW.PR, t, size) }
    else if (OLDPOSE && !f.rightBehind) sword();
    if (anchoredW && anchoredW.an.layer === 'over') window.WeaponAnchors.draw(g, anchoredW.wi, anchoredW.Wd, anchoredW.an, size, left, top);
    if (anchoredW && atk && i && aimed) window.WeaponAnchors.fistDraw(g, i, !!f.flipImage, hands(anchoredW.an), size, left, top);
    if (anchoredW && (atk || anchoredW.an.hands) && i && u.weapon !== 'bow' && u.weapon !== 'tome') window.WeaponAnchors.fistDraw(g, i, !!f.flipImage, anchoredW.an, size, left, top);   /* v98.1546 · fingers round the handle */
    if (anchoredW && i) window.WeaponAnchors.coverDraw(g, i, !!f.flipImage, 'hero-' + heroLookOf(u), atk ? atk.anchorKey : u.pose, u.dir, size, left, top);   /* v98.1237 · painted cover mask: fingers / arm stay in front of the weapon */
    jobAura(g, u, p, size, t, true);
    g.restore();
    const barY = p.y - size / artK * (A.anchor[1] - .12) - size * (u._rise = window.JobLook?.rise?.(dressed) || 0); bar(g, p, barY, u.shown / u.maxHp, '#6fd18a'); staBar(g, p, barY, u); jobEmblem(g, u, p, barY);   /* the bars stay put when the picture's own factor changes */
  }
  /* monster: old MonsterArt clips (idle/walk/windup/strike/hit/down, SE/NE + mirror); static picture until the clip loads */
  /* companions: the old per-character pictures (<key>_<se|ne>_<idle|windup|strike|hit|guard|down>.webp), SW/NW mirrored, moved with poseMotion */
  let _assetById = null;
  function allyWalkPic(u, t) {
    const M = window.ASSET_MANIFEST, c = M?.studioAllyWalks?.[u.key]?.[u.dir]; if (!c?.frames?.length) return null;
    if (!_assetById) _assetById = new Map((M.assets || []).map(a => [a.id, a]));
    const total = c.frames.reduce((n, f) => n + (Number(f.ms) || 100), 0); let e = ((t + (u.id?.length || 0) * 90) % total + total) % total, fr = c.frames[0];
    for (const f of c.frames) { const ms = Number(f.ms) || 100; if (e < ms) { fr = f; break } e -= ms }
    const fa = _assetById.get(fr.assetId), src = (fa?.file || fr.src) + (fa?.artRevision ? '?r=' + fa.artRevision : ''); return im(src);
  }
  /* v98.1194 · the weapon IN THE HAND for a real attack picture (windup / strike / guard): anchor + profile solve (js/weapon-anchors.js · js/attack-profiles.js) → { an, Wd, wi, ghosts, PR, pose } | null */
  /* v98.1546 · the weapon TURNS IN THE FIST between two attack pictures instead of snapping to each one: the angle runs from the last picture's to this one's
     (a blow accelerates into the hit, a wind-up eases), keeps drifting back while it is held, and settles after the follow-through. ghosts = the same turn a moment earlier. */
  function swingTurn(u, t, key, an, PR, pose, hold) {
    const S = u._sw ||= {}, n = +(/:(\d)$/.exec(key)?.[1] || 0), set = key.replace(/:\d$/, ''), line = PR.path === 'line' || /^thrust/.test(set);   /* v98.1720 · in a thrust picture the shaft lies between both fists: it is aimed, never swung back over the shoulder (Luna's staff vanished behind her head) */
    if (S.key !== key) { const fs0 = ['SE', 'NE'].includes(u.dir) ? 1 : -1; S.from = S.key && S.set === set && t - S.last < 200 && n > 1 ? (n === 3 && hold === 1 ? S.to : S.a) : n === 1 && hold === 1 && pose === 'windup' && !line ? an.a + fs0 * 45 : null;   /* v98.1700 · a wind-up held on its first picture: the weapon is drawn back into it */
      S.key = key; S.set = set; S.at = t; S.to = an.a }   /* to: picture 2 of the strike is on screen for 2-3 frames only; the blow goes on from the angle it was drawn for, also when a slow machine showed one frame of it */
    S.last = t; const fs = ['SE', 'NE'].includes(u.dir) ? 1 : -1, lead = window.HeroAttacks?.LEAD_IN || 0, T = n > 4 ? window.HeroAttacks.groupOf(set).ms[n - 5] : n === 2 && pose === 'strike' ? PR.strikeMs * lead : n === 3 ? Math.max(45, PR.strikeMs * (hold === 1 ? .8 - lead : .8)) : 150;
    /* v98.1700 · a hand raised over the shoulder holds the weapon BEHIND the head (about 40° back): upright or leaning forward it read as half a wind-up */
    const fwd = ((fs * an.a + 180) % 360 + 360) % 360 - 180, raised = !line && n === hold && an.y < .34 && Math.abs(fwd) < 80, draw = line ? 2 : raised ? Math.min(75, Math.max(9, fwd + 40)) : 9;
    const ang = tt => { const e = Math.max(0, tt - S.at); let a = an.a;
      if (S.from != null) { let d = an.a - S.from; if (Math.abs(d) > 200) d -= Math.sign(d) * 360; const k = Math.min(1, e / T), q = n === 3 ? k * k * (2.2 - 1.2 * k) : n === 2 && pose === 'strike' ? .5 + .5 * k : 1 - Math.pow(1 - k, 3); a = S.from + d * q; if (n === 3 && k >= 1) a += Math.sign(d) * (line ? 1 : 7) * (1 - Math.exp(-(e - T) / 70)) }
      if (pose === 'windup') a -= fs * draw * (1 - Math.exp(-e / (draw > 9 ? 150 : 320))) - Math.sin(tt * .021) * .5;
      return a };
    S.a = ang(t); const G = []; if (n === 3 && t - S.at < T + 45 && !line) for (let j = 1; j <= 5; j++) { const tt = t - j * 11; if (tt < S.at) break; G.push({ ...an, a: ang(tt) }) }
    return { an: { ...an, a: S.a }, ghosts: G.length ? G : null };
  }
  /* v98.1785 · the same for a reel (js/hero-attacks.js REELS): each picture has its own angle, the blade turns to it while the picture is up, always the way the blow goes; held at the wind-up it sinks back a little */
  function reelTurn(u, t, key, an, PR, R) {
    const S = u._sw ||= {}, set = key.replace(/:\d+$/, ''), line = PR.path === 'line' || /^thrust/.test(set), fs = ['SE', 'NE'].includes(u.dir) ? 1 : -1;
    if (S.key !== key) { S.from = S.key && S.set === set && t - S.last < 200 ? S.a : null; S.key = key; S.set = set; S.at = t - Math.max(0, R.e) }   /* counted from when the picture came on, not from when it was first drawn (slow computers) */
    S.last = t; const T = Math.max(30, R.T);
    const ang = tt => { const e = Math.max(0, tt - S.at); let a = an.a; if (S.from != null) { const k = Math.min(1, e / T); a = S.from + (an.a - S.from) * (R.part === 'strike' ? k : 1 - Math.pow(1 - k, 2)) } if (R.part === 'wind') a -= fs * (line ? 2 : 8) * (1 - Math.exp(-e / 260)) - Math.sin(tt * .021) * .5; return a };
    S.a = ang(t); const G = []; if (R.part === 'strike' && !line) for (let j = 1; j <= 5; j++) { const tt = t - j * 11; if (tt < S.at) break; G.push({ ...an, a: ang(tt) }) }
    return { an: { ...an, a: S.a }, ghosts: G.length ? G : null };
  }
  function anchoredAttack(u, t, A0, wk, char, dirKey, pose, o) {   /* o = { cur, wind, direct } — picture-specific anchor keys (hero attack sets: 'slash:3' …) */
    const WA = window.WeaponAnchors, dead = u.hp <= 0 && pose === 'down';   /* v98.1283 · also the HIT pose and the FALL pose (the weapon lying on the floor beside the body) when an anchor was set in Editor › A.Studio › Animation › ⚔ โจมตี */
    if (OLDPOSE || !WA || !A0 || !wk || (u.hp <= 0 && !dead) || (!dead && (u._rdy || u.walking)) || !['windup', 'strike', 'guard', 'hit', 'down'].includes(pose) || (!dead && !FLOATPOSE.includes(actState(u, t).act))) return null;
    const aimed = pose === 'strike' && ['staff', 'spear', 'rapier', 'knife', 'oldKnife'].includes(wk) && WA.get(char, 'strike-point', dirKey);
    const an = (o && o.cur ? WA.get(char, o.cur, dirKey) : aimed || WA.get(char, pose, dirKey, wk)), Wd = an && weaponDef(A0, wk, u), wi = Wd && im(Wd.src); if (!an || !Wd || !wi) return null;
    const AP = window.AttackProfiles, PR = profOf(u), a0 = pose === 'strike' && AP && PR && !(o && o.direct) ? WA.get(char, (o && o.wind) || 'windup', dirKey, wk) : null, S0 = actState(u, t); let cur = an, ghosts = null;
    if (a0 && PR) { const h0 = { ...a0, h: a0.h || Wd.scale || .63 }, h1 = { ...an, h: an.h || Wd.scale || .63 }; cur = AP.solve(PR, h0, h1, S0.e, S0.fs); if (S0.e < PR.strikeMs + 60) { ghosts = []; for (let j = 1; j <= PR.smear; j++) { const ee = S0.e - j * 15; if (ee >= 0) ghosts.push(AP.solve(PR, h0, h1, ee, S0.fs)) } }
      /* v98.1643 · the picture of the blow is there at once: the weapon turns IN its fist instead of travelling to it from where the wind-up held it (Kier's sword flew loose beside him seen from behind) */
      if (u.key && u.key !== 'sib') { const inFist = x => ({ ...x, x: an.x, y: an.y }); cur = inFist(cur); ghosts = ghosts?.map(inFist) || null } }
    /* v98.1539 · an attack-set picture is shared by every weapon of its group, so its anchor's own size (h, set while placing ONE weapon — the rear pictures carried the sword's / spear's length)
       made a knife as long as a sword and a staff as long as a spear when facing away: the weapon keeps its OWN length in every picture and direction (owner 21 Dec 2026: "อาวุธผิดขนาด") */
    if (o && o.direct) {   /* hero attack sets: the picture carries the body, the weapon turns in its fist (swingTurn) */
      const own = x => ({ ...x, a0: x.a, h: Wd.scale || .63 }), sw = PR && wk !== 'bow' && wk !== 'tome' ? (o.reel ? reelTurn(u, t, o.cur, own(an), PR, o.reel) : swingTurn(u, t, o.cur, own(an), PR, pose, o.hold)) : { an: own(an), ghosts: null };
      cur = WA.gripped(sw.an, Wd); ghosts = sw.ghosts?.map(x => WA.gripped({ ...x, loose: 1 }, Wd)) || null }
    if ((an.s || an.f || an.e || an.axeWest != null) && !(o && o.direct)) { const near = x => WA.gripped({ ...x, a0: an.a, s: an.s, f: an.f, e: an.e, who: an.who, axeWest: an.axeWest }, Wd); cur = near(cur); ghosts = ghosts?.map(near) || null }   /* v98.1643 · a long shaft is held nearer its middle */
    return { an: cur, Wd, wi, ghosts, PR, pose };
  }
  /* remember where the weapon tip is on screen (device pixels) for the trail */
  function pushTip(g, u, t, aw, size, x0, y0) { const A = aw.an, L = window.WeaponAnchors.tipLen(A, aw.Wd) * size, r = A.a * Math.PI / 180, tp = g.getTransform().transformPoint(new DOMPoint(x0 + A.x * size + Math.sin(r) * L, y0 + A.y * size - Math.cos(r) * L)); (u._tip ||= []).push({ x: tp.x, y: tp.y, t, c: g.canvas }); if (u._tip.length > 14) u._tip.shift() }   /* v98.1539 · c: the fighter is drawn more than once a frame (field + silhouette / ghost passes on other canvases) — a trail joins only the points of its own canvas (mixing them drew a crescent from off-screen) */
  const heroLookOf = u => { try { const c = window.HeroVariant?.get?.() === 'female' ? 'female' : 'male'; return u.key === 'sib' ? (c === 'female' ? 'male' : 'female') : c } catch (e) { return 'male' } };
  /* v98.1546 · the last attack picture melts away under the new one (70 ms) so four pictures read as one movement */
  function poseMelt(u, t, i, flip, size) {
    const S = u._melt ||= {}; if (S.i !== i) { S.prev = S.i && t - S.last < 200 ? { i: S.i, flip: S.flip, size: S.size } : null; S.i = i; S.flip = flip; S.size = size; S.at = t } S.last = t;
    const k = 1 - (t - S.at) / 70; return S.prev && k > 0 && S.prev.flip === flip ? { ...S.prev, k: k * .5 } : null;
  }
  /* a bow of its own recipe is drawn only when it has a picture with the string pulled */
  const canDraw = (u, wk) => wk === 'bow' && !(u.weaponArt && im('assets/tactics/' + u.weaponArt + '.webp') && !im('assets/tactics/' + u.weaponArt + '-drawn.webp'));
  /* v98.1730 · companions wear the pieces of their own job too (more from level 4, the Expert symbol from 7) · shadow, fists and grips keep reading the plain picture */
  const allyWear = (u, img, src) => u._worn = window.JobLook?.ally && u.hp > 0 ? JobLook.ally(img, src || img.src, u.key, u.tier ?? JobLook.tierOf(u.level || 1), '', u.walking ? null : u.lines) : img;
  const footOffset = pic => window.JobLook?.footOffset?.(pic) || 0;
  const wornBar = (g, u, p, y, h) => bar(g, p, y - h * (window.JobLook?.rise?.(u._worn) || 0), u.shown / u.maxHp, '#7fc8a0');
  function drawCompanionAttack(g, u, t, p, pose) {
    const weapon = u.weapon || ALLYW[u.key], profile = profOf(u);
    const selected = window.HeroAttacks?.pick(u.key, weapon, pose, actState(u, t).e, profile, u.dir, null, u.atkStyle, u._keep?.ret != null ? t - u._keep.ret : -1);
    if (selected) {
      u._drawn = pose === 'windup' && canDraw(u, weapon);
      const picture = im(selected.src), A = sprites(), artK = u._artK = window.CharScaleAdjust?.frameFactor?.(selected.src) || 1;   /* v98.1577 · like the lead: the set is drawn at the standing figure's size, the weapon keeps its length */
      const aw = anchoredAttack(u, t, A, weapon, u.key, u.dir, pose, { cur: selected.anchorKey, direct: true, hold: selected.hold, reel: selected.reel });
      if (!picture || !aw) return false;
      const size = artK * UNIT * CharSize.DRAW.ally * MAPK * (window.CharScaleAdjust?.factor('battle', u.key) || 1) * (window.CharScaleAdjust?.poseFactor(u.key, selected.name, null, u.dir) || 1);
      const worn = allyWear(u, picture, selected.src), shift = footOffset(worn), shape = shift ? worn : picture;
      const left = -size / 2, top = -size * (.9375 + shift), pm = poseMotion(u, t);
      const T0 = g.getTransform(); shadow(g, p, UNIT * .24, { img: shape, left: selected.flip ? -(size + left) : left, top, w: size, h: size, flip: !!selected.flip, x: p.x + pm.dx, y: groundY(p, pm), stride: true, lift: u.lift });
      g.save(); g.translate(p.x + pm.dx, p.y + pm.dy - (u.lift || 0)); lean(g, u, pm.rot * .7); g.scale(pm.sx, pm.sy);   /* v98.1546 · the companions lean, step and coil like the lead (they only slid sideways) */
      notePalm(g, u, { p, T0, size, left, top, aw, wk: weapon, img: shape, flip: selected.flip });
      if (aw.ghosts) { g.save(); aw.ghosts.forEach((ga, j) => { g.globalAlpha = .34 * (1 - j / 6); window.WeaponAnchors.draw(g, aw.wi, aw.Wd, ga, size, left, top) }); g.restore() }
      if (aw.an.layer !== 'over') window.WeaponAnchors.draw(g, aw.wi, aw.Wd, aw.an, size, left, top);
      const melt = poseMelt(u, t, worn, !!selected.flip); if (melt) { g.save(); g.globalAlpha *= melt.k; if (melt.flip) { g.translate(size + 2 * left, 0); g.scale(-1, 1) } g.drawImage(melt.i, left, -size * (.9375 + footOffset(melt.i)), size, size); g.restore() }
      g.save(); if (selected.flip) { g.translate(size + 2 * left, 0); g.scale(-1, 1) }
      g.drawImage(worn, left, top, size, size); g.restore(); window.JobLook?.over?.(g, worn, left, top, size, t, !!selected.flip);
      if (selected.grip && aw.an.layer !== 'over') window.HeroStances?.drawOver(g, { grip: im(selected.grip), anchor: aw.an, flip: !!selected.flip }, aw.wi, aw.Wd, size, left, top);
      if (aw.an.layer === 'over') { window.WeaponAnchors.draw(g, aw.wi, aw.Wd, aw.an, size, left, top); if (weapon !== 'tome') window.WeaponAnchors.fistDraw(g, picture, !!selected.flip, u._drawn ? aw.an : { ...aw.an, f: weapon === 'bow' ? null : aw.an.f }, size, left, top) }
      if (pose === 'strike') pushTip(g, u, t, aw, size, left, top);
      g.restore();
      wornBar(g, u, p, p.y - size / artK * .8, size / artK);
      return true;
    }
    u._artK = 1; const art = window.CompanionAttacks?.pick(u.key, u.weapon, pose, u.dir);
    if (!art) return false;
    const sheet = im(art.file), WA = window.WeaponAnchors, A = sprites(), def = A && weaponDef(A, u.weapon, u);
    const weaponImage = def && im(def.src);
    if (!sheet || !WA || !weaponImage) return false;
    const scale = window.CharScaleAdjust;
    const size = UNIT * CharSize.DRAW.ally * MAPK * (scale?.factor('battle', u.key) || 1) * (scale?.poseFactor(u.key, pose, null, u.dir) || 1);
    const left = -size / 2, top = -size * .94, cell = sheet.naturalWidth / 4;
    // This fallback sheet mirrors the entire canvas, including the weapon.
    const pm = poseMotion(u, t), grip = u.key === 'sigrid' && weapon === 'axe'
      ? WA.gripped({ ...art.grip, axeWest: art.col < 2 }, def) : art.grip;
    const T0 = g.getTransform(); shadow(g, p, UNIT * .24, { img: sheet, sx: art.col * cell, sy: art.row * cell, sw: cell, sh: cell, left, top, w: size, h: size, flip: !!art.flip, x: p.x + pm.dx, y: groundY(p, pm), lift: u.lift });
    g.save();
    g.translate(p.x + pm.dx, p.y + pm.dy - (u.lift || 0)); lean(g, u, pm.rot * .7);
    if (art.flip) g.scale(-1, 1);
    notePalm(g, u, { p, T0, size, left, top, aw: { an: grip, Wd: def }, wk: weapon });
    WA.draw(g, weaponImage, def, grip, size, left, top);
    g.drawImage(sheet, art.col * cell, art.row * cell, cell, cell, left, top, size, size);
    g.restore();
    if (pose === 'strike') {
      g.save();
      g.translate(p.x + pm.dx, p.y + pm.dy - (u.lift || 0)); lean(g, u, pm.rot * .7);
      const tip = art.flip ? { ...grip, x: 1 - grip.x, a: -grip.a } : grip;
      pushTip(g, u, t, { an: tip, Wd: def }, size, left, top);
      g.restore();
    }
    bar(g, p, p.y - size * .8, u.shown / u.maxHp, '#7fc8a0');
    return true;
  }
  /* v98.1603 · STANDING READY with the weapon IN the hands (user, 24 Dec 2026: "Bram ทำท่าแปลกๆ"). Every companion since the pose review of 26 Dec 2026: before, all but Bram and Olwen waited with bare fists
     (Kier and Sigrid with one raised in the air) and the weapon on the back.
     Most wait in their own wind-up picture, which is a guard, and the fist is the one of js/weapon-anchors.js HOLD. READY_HOLD = who waits in another picture, [facing the camera (as SW), facing away (as NE)]:
       set 'slash2:4' = a picture of js/hero-attacks.js · cell [row, column] of the sheet assets/tactics/companion-attacks/<key>.webp · own = the pose of their own picture · x, y = the fist when the picture has no anchor of its own · of = only with these weapons.
     READY_TURN = how each kind of weapon is carried while waiting, degrees clockwise from "tip up", facing right: [toward the camera, away]. A null side = the usual picture. */
  const READY_HOLD = {
    bram: [{ set: 'slash2:1', a: 60, of: ['hammer', 'axe', 'log'] }, { set: 'slash2:1', a: 62, of: ['hammer', 'axe', 'log'] }],
    kier: [{ set: 'thrust:1' }, { set: 'slash:4', of: ['sword'] }],
    ren: [{ set: 'bowdraw', a: 0, of: ['bow'] }, { set: 'bowdraw', a: 0, of: ['bow'] }],   /* v98.1689 · at full draw, like the leads: in the wind-up picture the bow stood before his face */
    berg: [{ set: 'bowdraw', a: 0, of: ['bow'] }, { set: 'bowdraw', a: 0, of: ['bow'] }],
    /* v98.1720 · both fists round the shaft (user, 28 Dec 2026: the weapons were stuffed into guards drawn for empty hands) */
    sigrid: [{ set: 'slash2:4', a: 48, of: ['axe', 'hammer', 'log'] }, { set: 'slash2:4', a: 30, of: ['axe', 'hammer', 'log'] }],
    luna: [{ set: 'thrust2:1', a: 78, of: ['staff', 'spear'] }, { set: 'thrust2:1', a: 37, of: ['staff', 'spear'] }],
    olwen: [{ set: 'thrust2:1', a: 80, of: ['staff', 'spear'] }, { set: 'thrust2:1', a: 28, of: ['staff', 'spear'] }],
    orla: [{ set: 'thrust2:1', a: 80, of: ['staff', 'spear'] }, { set: 'thrust2:1', a: 37, of: ['staff', 'spear'] }]
  };
  const READY_TURN = { sword: [40, 28], axe: [24, 20], hammer: [24, 20], log: [24, 20], staff: [14, 12], spear: [14, 12], knife: [58, 50], oldKnife: [58, 50], rapier: [52, 44], bow: [0, 6], tome: [0, 0] };
  const CELLS = new WeakMap();   /* sheet → its cells as pictures of their own */
  function sheetCell(sheet, row, col) { let m = CELLS.get(sheet); if (!m) CELLS.set(sheet, m = {}); const n = row * 4 + col; if (!m[n]) { const c = m[n] = document.createElement('canvas'), w = c.width = c.height = sheet.naturalWidth / 4; c.getContext('2d').drawImage(sheet, col * w, row * w, w, w, 0, 0, w, w) } return m[n] }
  function readyPicture(u, wk) {   /* → { pic, flip, at (as shown), k (size of this picture) } | null */
    if (u._preAtk !== wk) { u._preAtk = wk; const S = window.HeroAttacks?.setFor(u.key, wk); if (S) [...S.srcs, ...(S.backSrcs || [])].forEach(im) }   /* v98.1730 · all eight attack pictures come while the fighter waits: the first blow seen from behind showed the old one-arm picture until they were there */
    const WA = window.WeaponAnchors, CS = window.CharScaleAdjust, right = ['SE', 'NE'].includes(u.dir), back = ['NE', 'NW'].includes(u.dir); let H = READY_HOLD[u.key]?.[back ? 1 : 0]; if (H?.of && !H.of.includes(wk)) H = null;
    const own = H?.own || 'windup', turn = H?.a ?? (READY_TURN[wk] || READY_TURN.sword)[back ? 1 : 0], a = right ? turn : wk === 'bow' ? 180 - turn : -turn;
    if (H?.set) { const f = window.HeroAttacks?.frameInfo(u.key, H.set, u.dir, true), pic = f && im(f.src), at = WA.get(u.key, f?.anchorKey || H.set, u.dir); return pic && at ? { pic, flip: !!f.flip, at: { ...at, a }, k: CS?.frameFactor?.(f.src) || 1 } : null }
    if (H?.cell) { const sheet = im(window.CompanionAttacks?.files(u.key)), flip = u.dir === 'SE' || u.dir === 'NW'; return sheet ? { pic: sheetCell(sheet, ...H.cell), flip, at: { x: flip ? 1 - H.x : H.x, y: H.y, a, layer: back ? 'under' : 'over' }, k: 1 } : null }
    const src = `assets/tactics/${u.key}_${u.dir.toLowerCase()}_${own}.webp`, pic = im(src), at = WA.get(u.key, own, u.dir, wk); return pic && at ? { pic, flip: false, at: { ...at, a }, k: (CS?.frameFactor?.(src) || 1) * (CS?.poseFactor(u.key, own, null, u.dir) || 1) } : null;
  }
  /* v98.1717 · the won fight: the companions' own cheer, the weapon in the raised fist. Two pictures each (front as SW, rear as NE, the others mirrored) on a canvas 1.25 × the standing one, so the arm fits (tools/cut-victory-poses.py) */
  const CHEER_K = 1.25, cheerSrc = (key, back) => `assets/tactics/${key}_${back ? 'ne' : 'sw'}_victory.webp`;
  function cheerPicture(u, wk) { const pic = im(cheerSrc(u.key, ['NE', 'NW'].includes(u.dir))), at = window.WeaponAnchors?.get(u.key, 'victory', u.dir, wk); return pic && at ? { pic, flip: u.dir === 'SE' || u.dir === 'NW', at, k: CHEER_K } : null }
  /* v98.1720 · a healing: the prayer, then the release (healPose starts it; only who has the pictures: Orla) */
  const HEALERS = new Set(['orla']), PRAY = 420, healSrc = (key, d, n) => `assets/tactics/companion-attacks/${key}/heal-${d}-${n}.webp`;
  function healPicture(u, t) { const back = ['NE', 'NW'].includes(u.dir), n = t - u._act.at < PRAY ? 1 : 2, src = healSrc(u.key, back ? 'ne' : 'sw', n), pic = im(src), at = window.WeaponAnchors?.get(u.key, 'heal:' + n, u.dir); return pic && at ? { pic, flip: u.dir === 'SE' || u.dir === 'NW', at, k: window.CharScaleAdjust?.frameFactor?.(src) || 1 } : null }
  function healPose(u) { if (!HEALERS.has(u.key) || !['staff', undefined].includes(u.weapon)) return 0; u._act = { kind: 'heal', at: now() }; u.pose = 'guard'; return PRAY }   /* → how long the prayer takes before the light comes */
  function drawReadyHold(g, u, t, p, special) {
    const wk = u.weapon || ALLYW[u.key], WA = window.WeaponAnchors, A = sprites(), cheer = special === 'victory'; if (!wk || !WA || !A) return false;
    const R = cheer ? cheerPicture(u, wk) : special === 'heal' ? healPicture(u, t) : readyPicture(u, wk); if (!R) return false; u._drawn = !special && READY_HOLD[u.key]?.[0]?.set === 'bowdraw' && canDraw(u, wk); const { pic, flip } = R, artK = u._artK = R.k, W = weaponDef(A, wk, u), wi = W && im(W.src); if (!wi) return false;
    const worn = allyWear(u, pic), shift = footOffset(worn), shape = shift ? worn : pic;
    const size = artK * UNIT * CharSize.DRAW.ally * MAPK * (window.CharScaleAdjust?.factor('battle', u.key) || 1), left = -size / 2, top = -size * (.9375 + shift), pm = poseMotion(u, t), an = WA.gripped(R.at, W);
    const T0 = g.getTransform(); shadow(g, p, UNIT * .24, { img: shape, left, top, w: size, h: size, flip, x: p.x + pm.dx, y: groundY(p, pm), lift: u.lift });
    g.save(); g.translate(p.x + pm.dx, p.y + pm.dy - (u.lift || 0)); lean(g, u, pm.rot * .5);
    notePalm(g, u, { p, T0, size, left, top, aw: { an, Wd: W }, wk, img: shape, flip });
    const body = () => { g.save(); if (flip) g.scale(-1, 1); g.drawImage(worn, left, top, size, size); g.restore() };
    if (an.layer !== 'over') WA.draw(g, wi, W, an, size, left, top);
    body(); if ((u.flashUntil || 0) > t) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .85; body(); body(); g.restore() } window.JobLook?.over?.(g, worn, left, top, size, t, flip);
    if (an.layer === 'over') { WA.draw(g, wi, W, an, size, left, top); if (wk !== 'tome') WA.fistDraw(g, pic, flip, an, size, left, top) }
    g.restore(); wornBar(g, u, p, p.y - size / artK * (cheer ? .97 : .8), size / artK); return true;
  }
  const VILLAGE_STAND = new Set(['ren', 'nadia', 'sigrid', 'orla', 'olwen']);   /* their standing picture is the village one */
  const standPic = u => im(VILLAGE_STAND.has(u.key) ? `assets/village-town/npc/${u.key}/${u.dir.toLowerCase()}-stand.webp` : `assets/tactics/${u.key}_${u.dir.toLowerCase()}_idle.webp`);
  function drawAlly(g, u, t) {
    let anchoredW = null; u._drawn = false;
    if (u.key === 'sib') {   /* v98.237 · the other hero is drawn by the lead's own routine (drawHero) on the sprite table of its look, so every picture the studio saved for it is used */
      const look = (() => { try { return window.HeroVariant?.get?.() === 'female' ? 'male' : 'female' } catch (e) { return 'female' } })(), tab = window.HeroVariant?.tableFor?.(look);
      if (tab) { SPR_TABLE = tab; try { drawHero(g, u, t) } finally { SPR_TABLE = null } return }
    }
    const p = project(u.vu, u.vv), back = ['NE', 'NW'].includes(u.dir), flip = ['SW', 'NW'].includes(u.dir), pose = u.hp <= 0 ? 'down' : u.walking ? 'idle' : (['windup', 'strike', 'hit', 'guard'].includes(u.pose) ? u.pose : 'idle');
    if (!OLDPOSE && ['victory', 'heal'].includes(u._act?.kind) && !u.walking && u.hp > 0 && drawReadyHold(g, u, t, p, u._act.kind)) return;
    if (!OLDPOSE && !u._rdy && !u.walking && drawCompanionAttack(g, u, t, p, pose)) return;
    if (!OLDPOSE && u._rdy && !u.walking && u.hp > 0 && drawReadyHold(g, u, t, p)) return;
    /* pose review 26 Dec 2026 · the companions that joined later walk and stand through the same drawing as the first four: the village drawing made them 11–14 % smaller and left their weapon out at every step */
    const team = !OLDPOSE && (ALLY_ART.includes(u.key) || VILLAGE_STAND.has(u.key) || u.key === 'berg');
    if (!ALLY_ART.includes(u.key) && !(team && pose === 'idle' && (allyWalkPic(u, t) || standPic(u))) && !(pose !== 'idle' && !u.walking && (im(`assets/tactics/${u.key}_${u.dir.toLowerCase()}_${pose}.webp`) || im(`assets/tactics/${u.key}_${back ? 'ne' : 'se'}_${pose}.webp`))) && window.VillagerDraw) { const look = window.VillageLife?.P?.[u.key]?.look || { coat: '#5a6a8a', hair: '#3a2a1a', weapon: 'sword' }, pm = poseMotion(u, t);
      if (look.sprite && !OLDPOSE) { drawNpcSprite(g, u, t, p, look, pm, UNIT, sprites(), UNIT * CharSize.DRAW.ally / CharSize.NPC_CANVAS_K * MAPK * (window.CharScaleAdjust?.factor('battle', u.key) || 1) * (window.CharScaleAdjust?.poseFactor(u.key, u.walking && u.hp > 0 ? 'walk' : pose, null, u.dir) || 1));   /* v98.126 · ×1.065 = same 1.45-UNIT canvas as bram/luna/mil, × the ⚖ size */ if (u.hp > 0) bar(g, p, p.y - UNIT * 1.25, u.shown / u.maxHp, '#7fc8a0'); return }
      g.save(); if (u.hp <= 0) g.globalAlpha *= .5; g.translate(pm.dx, pm.dy - (u.lift || 0)); VillagerDraw(g, look, p.x, p.y, t, { walking: u.walking, face: u.dir, scale: UNIT / 56 * .78, act: u.hp <= 0 ? 'sleep' : u.pose === 'strike' ? 'work' : '' });
      if ((u.flashUntil || 0) > t) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; VillagerDraw(g, look, p.x, p.y, t, { face: u.dir, scale: UNIT / 56 * .78 }) } g.restore(); if (u.hp > 0) bar(g, p, p.y - UNIT * 1.25, u.shown / u.maxHp, '#7fc8a0'); return }
    /* v97.65: allies with their own SW/NW pictures (ALLY_OWN) use them as they are; everyone else mirrors SE/NE */
    /* v98.254 · the pictures the editor holds for this ally: its own picture for THIS direction first (all four exist in the manifest), the mirrored one only as a fallback; while walking, the 12-frame walk saved in the editor (studioAllyWalks) */
    const dirPic = u.dir;
    const mirSrc = `assets/tactics/${u.key}_${back ? 'ne' : 'se'}_${pose}.webp`;
    let i = pose === 'idle' && VILLAGE_STAND.has(u.key) ? null : im(`assets/tactics/${u.key}_${dirPic.toLowerCase()}_${pose}.webp`), useFlip = false;
    if (!i && team && pose === 'idle') i = standPic(u);
    const walkPic = u.walking && u.hp > 0 ? allyWalkPic(u, t) : null; if (walkPic) i = walkPic;
    if (!i) { i = im(mirSrc) || im(`assets/tactics/${u.key}_${back ? 'ne' : 'se'}_idle.webp`); useFlip = flip }   /* v98.1541 · while a picture loads, fall back to the REAR idle when facing away (the front idle flashed for a frame: the ally turned their back on the foe) */
    if (!i) return shadow(g, p, UNIT * .24); const artK = u._artK = window.CharScaleAdjust?.frameFactor?.(i.src) || 1, size = artK * UNIT * CharSize.DRAW.ally * MAPK * (window.CharScaleAdjust?.factor('battle', u.key) || 1) * (window.CharScaleAdjust?.poseFactor(u.key, u.walking && u.hp > 0 ? 'walk' : pose, null, u.dir) || 1), pm = poseMotion(u, t);
    const worn = allyWear(u, i);
    shadow(g, p, UNIT * .24, { img: walkPic && u.key === 'sigrid' ? worn : i, left: -size / 2, top: -size * .94, w: size, h: size, flip: useFlip, x: p.x + pm.dx, y: groundY(p, pm), lift: u.lift });
    const T0 = g.getTransform(); g.save(); g.translate(p.x + pm.dx, p.y + pm.dy - (u.walking && !walkPic ? Math.sin(t * .0075) ** 2 * 1.5 : 0) - (u.lift || 0));   /* v98.1700 · the drawn walk carries its own steps: the 3 px hop six times a second over it shook the companions up and down */ lean(g, u, pm.rot * .7); if (useFlip) g.scale(-1, 1); if (u.hp <= 0) g.globalAlpha *= .5;
    /* v98.1186 · WEAPON ANCHORS (Editor › 🗡 จุดจับอาวุธ): a real attack picture with a hand anchor draws the class weapon IN the hand — under the body (the fingers close over the grip) or over it — instead of the floating weapon */
    anchoredW = anchoredAttack(u, t, sprites(), u.weapon || ALLYW[u.key], u.key, useFlip ? (back ? 'NE' : 'SE') : dirPic, pose);
    notePalm(g, u, { p, T0, size, left: -size / 2, top: -size * .94, aw: anchoredW, wk: u.weapon || ALLYW[u.key], img: i, mir: useFlip });
    const stowK = !OLDPOSE && u.hp > 0 && sprites() && (u.weapon || ALLYW[u.key]) && (u.walking || u._rdy || !FLOATPOSE.includes(actState(u, t).act)) ? (u.weapon || ALLYW[u.key]) : null, aAway = ['NE', 'NW'].includes(u.dir);   /* v98.1131 · the class weapon is stowed on the back unless the ally is really attacking */
    if (stowK && !aAway) stowWeapon(g, u, sprites(), stowK, -size / 2, -size * .94, size, i, useFlip ? (back ? 'NE' : 'SE') : u.dir, false);
    if (anchoredW?.ghosts) { g.save(); anchoredW.ghosts.forEach((ga, j) => { g.globalAlpha = .34 * (1 - j / 6); window.WeaponAnchors.draw(g, anchoredW.wi, anchoredW.Wd, ga, size, -size / 2, -size * .94) }); g.restore() }   /* v98.1192 · smear: faint copies of the weapon a few ms behind */
    if (anchoredW) pushTip(g, u, t, anchoredW, size, -size / 2, -size * .94);
    if (anchoredW && anchoredW.an.layer !== 'over') window.WeaponAnchors.draw(g, anchoredW.wi, anchoredW.Wd, anchoredW.an, size, -size / 2, -size * .94);
    g.drawImage(worn, -size / 2, -size * .94, size, size); { g.save(); if (useFlip) g.scale(-1, 1); window.JobLook?.over?.(g, worn, -size / 2, -size * .94, size, t, useFlip); g.restore() }
    if ((u.flashUntil || 0) > t) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .85; g.drawImage(worn, -size / 2, -size * .94, size, size); g.drawImage(worn, -size / 2, -size * .94, size, size) }
    if (anchoredW && anchoredW.an.layer === 'over') { window.WeaponAnchors.draw(g, anchoredW.wi, anchoredW.Wd, anchoredW.an, size, -size / 2, -size * .94); if (u.weapon !== 'tome' && !useFlip) window.WeaponAnchors.fistDraw(g, i, false, anchoredW.an, size, -size / 2, -size * .94) }   /* v98.1643 · fingers round the handle, like the attack sets */
    if (anchoredW) window.WeaponAnchors.coverDraw(g, i, false, u.key, pose, useFlip ? (back ? 'NE' : 'SE') : u.dir, size, -size / 2, -size * .94);
    if (stowK && aAway) stowWeapon(g, u, sprites(), stowK, -size / 2, -size * .94, size, i, useFlip ? (back ? 'NE' : 'SE') : u.dir, false);
    g.restore();
    { const A = sprites(), wk = u.weapon || ALLYW[u.key];   /* v97.48: class weapon floating in front + swing trail */
      if (!OLDPOSE && A && wk && u.hp > 0 && !u._rdy && FLOATPOSE.includes(actState(u, t).act)) { g.save(); g.translate(p.x + pm.dx, p.y + pm.dy - (u.lift || 0)); if (!anchoredW) actionWeapon(g, u, t, wk, A, 0, -size * .94, size); if (!anchoredW || pose === 'guard') actionTrail(g, u, t, wk, 0, -size * .94, size, 0, .56); g.restore(); if (anchoredW?.PR && anchoredW.pose === 'strike') tipTrail(g, u, anchoredW.PR, t, size) } }
    if (u.hp > 0) wornBar(g, u, p, p.y - size / artK * .8, size / artK);
  }
  function frozenMark(g, u, t) { if (!u.stun || u.stunBy || u.hp <= 0) return; const p = project(u.vu, u.vv); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(140,210,255,.28)'; g.beginPath(); g.ellipse(p.x, p.y, UNIT * .38, UNIT * .16, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(200,240,255,.8)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + t * .0005, x = p.x + Math.cos(a) * UNIT * .3, y = p.y + Math.sin(a) * UNIT * .12; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 4, y - 14 - (i % 3) * 5); g.stroke() } g.restore(); g.save(); g.font = '18px AgThai,system-ui'; g.textAlign = 'center'; g.fillText('❄', p.x, p.y - UNIT * 1.7); g.restore() }
  /* v98.573 · Mip after the goat's shape drops: the run cycle of assets/ui/mip-sheet.webp (12 cells · faces LEFT), drawn over a soft blue glint · v98.994 stands still (cell 3, same as js/mip-follower.js) while it is not walking, i.e. during the talk; it only runs when it flees */
  function mysteryGlint(g, u, t) {
    const p = project(u.vu, u.vv), k = .35 + Math.max(0, Math.sin(t * .004)) * .65; g.save(); g.fillStyle = '#9fd8ff'; g.strokeStyle = '#2b6fb0'; g.lineWidth = 1;
    for (const [dx, dy, r] of [[UNIT * .26, -UNIT * .95, 4.5], [-UNIT * .3, -UNIT * .62, 3.2]]) { g.globalAlpha = k; g.beginPath(); g.moveTo(p.x + dx, p.y + dy - r); g.lineTo(p.x + dx + r * .6, p.y + dy); g.lineTo(p.x + dx, p.y + dy + r); g.lineTo(p.x + dx - r * .6, p.y + dy); g.closePath(); g.fill(); g.stroke() } g.restore();
  }
  function drawMip(g, u, p0, t) {
    const sheet = im('assets/ui/mip-sheet.webp?v=2'), h = UNIT * 1.15; shadow(g, p0, UNIT * .2);
    if (!sheet) return; const run = !!u.walking, cw = sheet.naturalWidth / 12, f = run ? Math.floor(t / 70) % 12 : 3, bob = run ? 0 : Math.abs(Math.sin(t * .004)) * 1.5, right = /^(SE|NE)$/.test(u.dir || ''), fade = u.deadAt ? Math.max(0, 1 - (t - u.deadAt) / 1400) : 1;
    g.save(); g.globalAlpha = fade; g.translate(p0.x, p0.y - bob); if (right) g.scale(-1, 1); g.drawImage(sheet, f * cw, 0, cw, sheet.naturalHeight, -h / 2, -h * .92, h, h); g.restore();
    g.save(); g.globalAlpha = .5 * fade; g.fillStyle = '#9fd8ff'; for (let i = 0; i < 5; i++) { const a = t * .004 + i * 1.26; g.beginPath(); g.arc(p0.x + Math.cos(a) * h * .5, p0.y - h * .5 + Math.sin(a * 1.3) * h * .35, 2.2, 0, 7); g.fill() } g.restore();
  }
  /* v98.601 · defeated loot pumpkins: visible 1.6 s (the pop), fade out over 0.9 s, then gone */
  const lootFade = (u, T, t) => (u.hp <= 0 && T.loot && u.deadAt && t > u.deadAt) ? Math.max(0, Math.min(1, 1 - ((t - u.deadAt) - 1600) / 900)) : 1;
  const lootGone = (u, T, t) => u.hp <= 0 && T.loot && u.deadAt && t > u.deadAt && (t - u.deadAt) > 2500;
  /* v98.1601 · where a MONSTER's spell gathers and leaves from (user, 24 Dec 2026: the dragon's fire starts in its mouth, a held-out hand at the finger tips, a staff at its head).
     Read off the pictures, 0–1 of the frame as it is shown facing RIGHT (SE / NE; SW / NW mirror it): [view-pose] → one point per frame of the clip. A monster without a row = the farthest point of its figure on the side it faces (reachOf). */
  const CAST_AT = {
    rockApe: { 'se-windup': [[0.704, 0.309]], 'se-strike': [[0.923, 0.588]], 'ne-windup': [[0.748, 0.195]], 'ne-strike': [[0.914, 0.386]] },
    webSpinner: { 'se-windup': [[0.571, 0.855]], 'se-strike': [[0.588, 0.821]], 'ne-windup': [[0.599, 0.613]], 'ne-strike': [[0.58, 0.596]] },
    stoneScorpion: { 'se-windup': [[0.482, 0.579]], 'se-strike': [[0.729, 0.774]], 'ne-windup': [[0.511, 0.494]], 'ne-strike': [[0.723, 0.641]] },
    blightBeetle: { 'se-windup': [[0.574, 0.77]], 'se-strike': [[0.637, 0.86]], 'ne-windup': [[0.63, 0.591]], 'ne-strike': [[0.661, 0.604]] },
    mipDark: { 'se-windup': [[.77, .75]], 'se-strike': [[.71, .64]], 'ne-windup': [[.91, .53]], 'ne-strike': [[.86, .38]] },   /* mouth · v98.1727 the big shadow form */
    byrexael: { 'se-windup': [[.78, .36], [.71, .30]], 'se-strike': [[.93, .64], [.95, .69], [.79, .45]], 'se-cast': [[.93, .64], [.95, .69], [.79, .45]], 'se-specialUp': [[.73, .30]], 'se-special': [[.91, .76]], 'se-special2Up': [[.78, .36], [.71, .30]], 'se-special2': [[.71, .25]], 'se-special3Up': [[.78, .36]], 'se-special3': [[.90, .82]], 'ne-windup': [[.71, .26], [.68, .17]], 'ne-strike': [[.94, .37], [.95, .54], [.71, .25]], 'ne-cast': [[.94, .37], [.95, .54], [.71, .25]], 'ne-specialUp': [[.72, .20]], 'ne-special': [[.95, .61]], 'ne-special2Up': [[.71, .26], [.68, .17]], 'ne-special2': [[.71, .08]], 'ne-special3Up': [[.71, .26]], 'ne-special3': [[.93, .74]] },   /* mouth */
    hunger: { 'se-windup': [[.62, .69], [.61, .74]], 'se-strike': [[.92, .72], [.94, .79], [.87, .77]], 'se-cast': [[.92, .72], [.94, .79], [.87, .77]], 'se-specialUp': [[.66, .74], [.68, .67]], 'se-special': [[.81, .63], [.70, .66]], 'se-special2Up': [[.66, .74]], 'se-special2': [[.68, .67]], 'ne-windup': [[.76, .67], [.79, .38]], 'ne-strike': [[.93, .68], [.97, .78], [.87, .77]], 'ne-cast': [[.93, .68], [.97, .78], [.87, .77]], 'ne-specialUp': [[.72, .71], [.80, .60]], 'ne-special': [[.91, .53], [.77, .64]], 'ne-special2Up': [[.72, .71]], 'ne-special2': [[.80, .60]] },   /* the maw */
    frostQueen: { 'se-windup': [[.66, .32], [.23, .28]], 'se-strike': [[.875, .53]], 'se-cast': [[.61, .415]], 'se-guard': [[.675, .36]], 'se-special': [[.23, .28], [.69, .16], [.61, .415]], 'ne-windup': [[.69, .31], [.31, .27]], 'ne-strike': [[.86, .40]], 'ne-cast': [[.75, .35]], 'ne-guard': [[.73, .31]], 'ne-special': [[.31, .27], [.71, .16], [.75, .35]] },   /* head of the staff · the open hand when she casts */
    frostWolf: { 'se-windup': [[.90, .655], [.84, .87]], 'se-strike': [[.84, .87], [.92, .605]], 'ne-windup': [[.98, .29], [.885, .325]], 'ne-strike': [[.885, .325], [.90, .42]] },   /* muzzle */
    /* v98.1643 · the common ones too: the farthest point of a wolf was its brow or its nape, of a soldier the shield */
    wolf: { 'se-windup': [[.80, .71], [.76, .80]], 'se-strike': [[.75, .75], [.76, .76]], 'ne-windup': [[.82, .48], [.80, .58]], 'ne-strike': [[.91, .32], [.93, .32]] },   /* mouth */
    shadowWolf: { 'se-windup': [[.67, .79], [.68, .81]], 'se-strike': [[.71, .82], [.67, .83]], 'ne-windup': [[.69, .48], [.685, .49]], 'ne-strike': [[.70, .43], [.70, .51]] },
    murk: { 'se-windup': [[0.772, 0.723]], 'se-strike': [[0.764, 0.586]], 'ne-windup': [[0.842, 0.492]], 'ne-strike': [[0.804, 0.348]] },   /* mouth */
    soldier: { 'se-windup': [[0.554, 0.135]], 'se-strike': [[0.862, 0.846]], 'ne-windup': [[0.524, 0.041]], 'ne-strike': [[0.965, 0.254]] },   /* tip of the sword · the shield on the rear blow */
    nulethSoldier: { 'se-windup': [[0.562, 0.1]], 'se-strike': [[0.903, 0.827]], 'ne-windup': [[0.534, 0.091]], 'ne-strike': [[0.918, 0.32]] },   /* tip of the sword · the shield on the rear blow */
    fakeCaptain: { 'se-windup': [[0.434, 0.112]], 'se-strike': [[0.984, 0.791]], 'ne-windup': [[0.574, 0.074]], 'ne-strike': [[0.984, 0.706]] },   /* tip of the sword */
    kobold: { 'se-windup': [[.86, .58], [.38, .28]], 'se-strike': [[.83, .82], [.40, .46]], 'ne-windup': [[.86, .52], [.38, .30]], 'ne-strike': [[.85, .58], [.74, .40]] },   /* head of the pick */
    snowKobold: { 'se-windup': [[.92, .56], [.30, .15]], 'se-strike': [[.30, .15], [.90, .47]], 'ne-windup': [[.90, .50], [.60, .07]], 'ne-strike': [[.60, .07], [.89, .38]] },
    iceStag: { se: [[.83, .44]], ne: [[.81, .43]], 'se-strike': [[.69, .825]], 'ne-strike': [[.73, .63]] },   /* muzzle · one still picture per side and the blow */
    sporeCap: { 'se-windup': [[0.756, 0.724]], 'se-strike': [[0.634, 0.592]], 'ne-windup': [[0.765, 0.676]], 'ne-strike': [[0.634, 0.553]] },   /* front edge of the cap */
    wisp: { 'se-windup': [[0.581, 0.841]], 'se-strike': [[0.677, 0.899]], 'ne-windup': [[0.613, 0.812]], 'ne-strike': [[0.688, 0.582]] },   /* the bright core */
    snowOwl: { 'se-windup': [[0.672, 0.757]], 'se-strike': [[0.7, 0.776]], 'ne-windup': [[0.626, 0.517]], 'ne-strike': [[0.628, 0.568]] },   /* beak */
    gull: { 'se-windup': [[.65, .585], [.72, .595]], 'se-strike': [[.67, .59], [.75, .65]], 'ne-windup': [[.53, .31], [.55, .30]], 'ne-strike': [[.55, .27], [.595, .29]] }   /* beak */
  };
  /* f = { img, sx, sy, sw, sh (the frame in its sheet), flip (drawn mirrored), left, top, w, h (from the ground point), pose, frame } */
  function noteCast(u, kind, f) {
    if (u.hp <= 0 || !/^(windup|strike|cast|guard|special\w*)$/.test(u.pose || '')) { u._palm = null; return }
    const view = ['NE', 'NW'].includes(u.dir) ? 'ne' : 'se', left = ['SW', 'NW'].includes(u.dir), R = CAST_AT[kind], row = R && (R[view + '-' + f.pose] || R[view]); let q = null;
    if (row) { const [x, y] = row[Math.min(f.frame || 0, row.length - 1)]; q = { x: left ? 1 - x : x, y } }
    else { const h = reachOf(f.img, left !== !!f.flip, f).hand; if (h) q = { x: f.flip ? 1 - h.x : h.x, y: h.y } }
    if (!q) { u._palm = null; return }
    const x0 = f.flip ? -f.left - f.w : f.left;   /* left edge of the picture as it is shown */
    const x = x0 + q.x * f.w, y = f.top + (f.lift || 0) + q.y * f.h, m = f.pm, c = m ? Math.cos(m.rot) : 1, sn = m ? Math.sin(m.rot) : 0;
    u._palm = { x: x * c - y * sn + (m ? m.dx : 0), y: x * sn + y * c + (m ? m.dy : 0) - (f.lift || 0) };   /* the body leans and drives (monsterMotion): the point goes with it */
  }
  function drawMonster(g, u, t) {
    const p0 = project(u.vu, u.vv); if (u.mipForm) return drawMip(g, u, p0, t); const pm = poseMotion(u, t), v = { walking: u.walking, hitUntil: u.hitUntil || 0, guardUntil: 0, pose: u.pose };
    const sk = u.artKind || u.evoShow || u.kind, T = MON[sk] || MT, kind = MON[sk] ? sk : MK, mid = 'm:' + kind;   /* v98.320 · ONE size per species in the ⚖ Scale Lineup — a boss is the same picture, so it uses the same row (no separate boss row, no hidden multiplier) */   /* v98.58: evoShow = the old form until the flash */
    if (T.code && window.CodeMonsters?.has(kind)) {   /* v98.331 · code-drawn unit */
      const lift0 = 0, h = UNIT * 1.3 * (T.scale || 1) * MAPK * (window.CharScaleAdjust?.factor('battle', mid) || 1), hitMs = (u.hitUntil || 0) > t ? 420 - ((u.hitUntil || 0) - t) : null, atk = u.pose === 'strike' || u.pose === 'windup';
      if (lootGone(u, T, t)) return;   /* v98.601 · a beaten pumpkin pops up, then fades away — it does not stay on the field */
      shadow(g, { x: p0.x + pm.dx, y: p0.y }, UNIT * .26 * (T.scale || 1) * lootFade(u, T, t));
      if (u.hp <= 0 && T.loot && u.deadAt && t > u.deadAt) { g.save(); g.globalAlpha = lootFade(u, T, t); CodeMonsters.drawLoot(g, { x: p0.x, y: p0.y, h, t: t - u.deadAt }); g.restore(); return }   /* the pumpkin pops into a pumpkin to collect */
      u._mh = h * .95; evoAura(g, u, { x: p0.x, y: p0.y - lift0 }, h, t);
      g.save(); g.translate(p0.x + pm.dx + (hitMs != null ? Math.sin(t * .08) * 3 : 0), p0.y + pm.dy); g.rotate(pm.rot); if (['SW', 'NW'].includes(u.dir)) g.scale(-1, 1);
      CodeMonsters.draw(g, kind, { x: 0, y: 0, h, dir: u.dir, t, hp: u.hp, hit: atk ? t % 420 : hitMs, walking: !!u.walking, pose: atk ? 'attack' : u.pose, vine: atk && kind === 'pumpkinBoss', seed: u.id.length * 1.7 + (u.id.charCodeAt(u.id.length - 1) || 0), evoFlash: !!(u.evoCharge && t - u.evoCharge < 1800) });
      if ((u.flashUntil || 0) > t) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .6; CodeMonsters.draw(g, kind, { x: 0, y: 0, h, dir: u.dir, t, hp: u.hp, hit: null, walking: false, pose: 'idle', seed: 0 }) }
      g.restore(); if (u.hp > 0) bar(g, p0, p0.y - h * 1.02, u.shown / u.maxHp, '#e2705f'); return;
    }
    // A harvested pumpkin keeps its real loot pose after defeat; it is not a living unit.
    const isLoot = u.hp <= 0 && T.loot && u.deadAt && t > u.deadAt;
    if (lootGone(u, T, t)) return;
    const af = window.MonsterArt?.frame(T.artAs || kind, u.dir, isLoot ? { pose: 'loot' } : v, isLoot ? 1 : u.hp, t, 'fb-' + u.id);
    /* v97.26 · B3: fliers hover half a cell up and bob; their shadow stays on the ground, smaller as they rise */
    const lift = (u.fly || T.fly) && u.hp > 0 ? UNIT * (.42 + .07 * Math.sin(t * .005 + (u.id.length * 1.7))) : 0, p = { x: p0.x, y: p0.y - lift };
    const shR = UNIT * .26 * T.scale * (lift ? .7 - lift / UNIT * .3 : 1);
    if (af) {
      const h = UNIT * CharSize.MON.base * CharSize.MON.k * MAPK * (window.CharScaleAdjust?.factor('battle', mid) || 1) * monNorm(kind, T) * (af.renderHeight || 1) * (window.CharScaleAdjust?.poseFactor('enemy:' + kind, String(af.clipId || '').split('-').pop() || 'idle', null, u.dir) || 1), w = h * af.sw / af.sh, pv = af.pivot || [.5, .95]; shadow(g, p0, shR, { ...af.ground, img: af.image, sx: af.sx, sy: af.sy, sw: af.sw, sh: af.sh, left: -w * pv[0], top: -h * pv[1] - lift, w, h, flip: !!af.flip, x: p0.x + pm.dx, lift });   /* v98.1005 · the size set for this pose in 📐 เรียงท่า (entity enemy:<kind>) */
      u._mh = h * (af.barHeight || .85); evoAura(g, u, p, h, t);
      noteCast(u, T.artAs || kind, { img: af.image, sx: af.sx, sy: af.sy, sw: af.sw, sh: af.sh, flip: !!af.flip, left: -w * pv[0], top: -h * pv[1] - lift, w, h, pose: af.pose, frame: af.frame, pm, lift });
      const ex = u.evoCharge && t - u.evoCharge < 1800 && u.evoShow ? Math.sin(t * .09) * 3 : 0;
      g.save(); g.translate(p.x + ex + pm.dx, p.y + pm.dy); g.rotate(pm.rot); if (af.flip) g.scale(-1, 1); if (u.hp <= 0 && !isLoot) g.globalAlpha *= .55;
      const ai = u.variant || u.leader ? window.JobLook?.tint(af.image, JobLook.VARIANT[u.variant || 'elite']) || af.image : T.tint ? window.JobLook?.tint(af.image, T.tint) || af.image : af.image;   /* v97.26 · J6 */
      g.drawImage(ai, af.sx, af.sy, af.sw, af.sh, -w * pv[0], -h * pv[1], w, h);
      if ((u.flashUntil || 0) > t) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .85; for (let k = 0; k < 2; k++) g.drawImage(af.image, af.sx, af.sy, af.sw, af.sh, -w * pv[0], -h * pv[1], w, h) }
      g.restore();
      if (u.hp > 0) bar(g, p, p.y - h * (af.barHeight || .85), u.shown / u.maxHp, '#e2705f'); return;
    }
    const back = ['NE', 'NW'].includes(u.dir), i = im('assets/enemies/' + T.img + (back ? '-back' : '') + '.webp') || im('assets/enemies/' + T.img + '.webp'); if (!i) return shadow(g, p0, shR);
    const h = UNIT * CharSize.MON.base * MAPK * (window.CharScaleAdjust?.factor('battle', mid) || 1) * CharSize.MON.k, w = h * i.naturalWidth / i.naturalHeight; shadow(g, p0, shR, u.hp > 0 ? { img: i, left: -w / 2, top: -h - lift, w, h, flip: ['SE', 'NE'].includes(u.dir), x: p0.x + pm.dx, lift } : null);
    u._mh = h; evoAura(g, u, p, h, t);
    noteCast(u, kind, { img: i, flip: ['SE', 'NE'].includes(u.dir), left: -w / 2, top: -h - lift, w, h, pose: u.pose, pm, lift });
    g.save(); g.translate(p.x + pm.dx + ((u.hitUntil || 0) > t ? Math.sin(t * .08) * 4 : 0), p.y + pm.dy); g.rotate(pm.rot); if (['SE', 'NE'].includes(u.dir)) g.scale(-1, 1); if (u.hp <= 0) { g.rotate(Math.PI * .4); g.globalAlpha = .5 }
    g.drawImage(u.variant || u.leader ? window.JobLook?.tint(i, JobLook.VARIANT[u.variant || 'elite']) || i : T.tint ? window.JobLook?.tint(i, T.tint) || i : i, -w / 2, -h, w, h); g.restore(); bar(g, p, p.y - h, u.shown / u.maxHp, '#e2705f');
  }
  /* v98.282 · the user's ground pictures (js/ground-art.js): ring under the active / targeted fighter, frame on a cell, glowing corners on the hovered cell — all fitted to the grid cell (width = 2 half-widths, read from project()) */
  const cellW = (u, v) => LIVE() ? LIVE().CELL * LIVE().P * Math.SQRT2 * project(u + .5, v + .5).s : Math.abs(project(u + 1, v).x - project(u, v + 1).x);
  /* v98.308 · the ground art (cell frames, foot rings, hover corners, turn crystals) is drawn by code (js/ground-art-code.js) — smooth, bright, one source for the battle AND the BG editor. ?gart=pic or localStorage project-a-gart=pic brings the old picture sets back. */
  const CODE_ART = !!window.GroundArtCode && GroundArtCode.enabled(), RING_STYLE = window.GroundArtCode ? GroundArtCode.ringStyle() : 1;
  /* v98.324 · selection frames / hover corners sit on the ground: when taller ground stands in front of their cell they are mostly hidden (faint), they no longer glow through a cliff */
  const SEL_OUTLINE = !/[?&]selglow=0/.test(location.search);
  let HID_ALL = null; const behind = (u, v) => !!HID_ALL && HID_ALL.has(u + ',' + v);
  function cellFrame(g, name, u, v, k = FP) { if (LIVE()) return false; let r = false; const f = () => { r = cellFrame0(g, name, u, v, k) }; window.FieldOcc ? FieldOcc.draw(g, u, v, f) : f(); return r }
  function cellFrame0(g, name, u, v, k = 1) { if (CODE_ART) { const p = project(u + .5 * k, v + .5 * k), w = cellW(u, v) * 1.06 * k; return GroundArtCode.frame(g, name, p.x, p.y, w, w * .56, performance.now()) } const G = window.GroundArt; if (!G) return false; const p = project(u + .5 * k, v + .5 * k), w = cellW(u, v) * 1.06 * k; return G.frame(g, name, p.x, p.y, w, w * .56) }
  function footRing(g, unit, foe, t) { if (LIVE()) { const p = project(unit.vu, unit.vv); g.save(); g.translate(p.x, p.y); g.scale(1, Math.sin(LIVE().basis.el) / .5); GroundArtCode.ring(g, foe, 0, 0, cellW(unit.u, unit.v) * .72 * (unit.fp || FP), t, RING_STYLE); g.restore(); return true } if (CODE_ART) { const p = project(unit.vu, unit.vv); GroundArtCode.ring(g, foe, p.x, p.y + 1, cellW(unit.u, unit.v) * .98 * (unit.fp || FP), t, RING_STYLE); return true } const G = window.GroundArt; if (!G) return false; const p = project(unit.vu, unit.vv); return G.ring(g, foe, p.x, p.y + 1, cellW(unit.u, unit.v) * .98 * (unit.fp || FP), t) }
  /* bird's eye (js/field-live.js): a fighter is a portrait lying on its cell — gold or red edge for the side, HP under it, and a tip towards the way it faces (blows from behind hurt more) */
  function faceCrop(g, f, x, y, w) {
    const pic = im(f.src); g.fillStyle = '#16130f'; g.fillRect(x, y, w, w); if (!pic) return;
    const iw = pic.naturalWidth || pic.width, ih = pic.naturalHeight || pic.height, m = String(f.size || 'cover'), pc = m.match(/([\d.]+)%(?:\s+([\d.]+)%)?/), k = m === 'auto 100%' ? w / ih : pc ? w * pc[1] / 100 / iw : m === 'contain' ? Math.min(w / iw, w / ih) : Math.max(w / iw, w / ih);
    const dw = iw * k, dh = pc?.[2] && !m.startsWith('auto') ? w * pc[2] / 100 : ih * k, [px, py] = (String(f.pos || '50% 50%').match(/-?[\d.]+(?=%)/g) || [50, 50]).map(Number); g.save(); g.beginPath(); g.rect(x, y, w, w); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(pic, x + (w - dw) * px / 100, y + (w - dh) * (py ?? 50) / 100, dw, dh); g.restore();
  }
  const FACEV = { SE: [1, 0], NW: [-1, 0], SW: [0, 1], NE: [0, -1] };
  function drawToken(g, u, t) {
    if (u.deadAt && t > u.deadAt + 1400) return; const p = project(u.vu, u.vv), foe = u.side === 'monster', act = actUnit === u || (!actUnit && FB.queue(st, 1)[0] === u), w = L_CELL() * .66 * (u.fp || FP) * p.s, x = p.x - w / 2, y = p.y - w / 2, edge = foe ? '#e0523c' : u.id === 'hero' ? '#ffd25a' : '#6fd1b0', r = w * .14;
    g.save(); if (u.hp <= 0) g.globalAlpha *= Math.max(.15, 1 - (t - (u.deadAt || t)) / 1400);
    { const [du, dv] = FACEV[u.face || u.dir] || FACEV.SE, a = project(u.vu + du * .5, u.vv + dv * .5), an = Math.atan2(a.y - p.y, a.x - p.x), q = w * .5 * Math.max(1, Math.min(1.42, 1 / Math.max(Math.abs(Math.cos(an)), Math.abs(Math.sin(an))))); g.save(); g.translate(p.x, p.y); g.rotate(an); g.beginPath(); g.moveTo(q - 2, -w * .24); g.lineTo(q + w * .27, 0); g.lineTo(q - 2, w * .24); g.closePath(); g.fillStyle = edge; g.strokeStyle = '#120d08'; g.lineWidth = w * .035; g.fill(); g.stroke(); g.restore() }
    g.shadowColor = act ? '#fff3b0' : '#000b'; g.shadowBlur = (act ? 16 : 9) * (devicePixelRatio || 1); g.fillStyle = '#120d08'; g.beginPath(); g.roundRect(x - w * .06, y - w * .06, w * 1.12, w * 1.12, r); g.fill(); g.shadowBlur = 0; g.shadowColor = 'transparent';
    g.save(); g.beginPath(); g.roundRect(x, y, w, w, r * .7); g.clip(); try { faceCrop(g, faceFor(u), x, y, w) } catch (e) { } const k = tintK(u, t); if (k > .02) { g.globalAlpha *= k * .6; g.fillStyle = TINT[u.tint.k].c; g.fillRect(x, y, w, w) } g.restore();
    g.lineWidth = w * .055; g.strokeStyle = edge; g.beginPath(); g.roundRect(x - w * .02, y - w * .02, w * 1.04, w * 1.04, r * .8); g.stroke();
    if (u.hp > 0) { const bh = w * .11, by = y + w - bh * .6, f = Math.max(0, Math.min(1, (u.shown ?? u.hp) / u.maxHp)); g.fillStyle = '#0d0a07'; g.fillRect(x + w * .04, by, w * .92, bh); g.fillStyle = foe ? '#e2705f' : '#6fd18a'; g.fillRect(x + w * .06, by + bh * .2, w * .88 * f, bh * .6) }
    g.restore();
  }
  const L_CELL = () => LIVE().CELL * LIVE().P;
  /* v98.360 · draw(g, t, mode): the village page calls it twice per frame — 'ground' BEFORE its buildings/props are drawn (the grid, its colours and the markers lie on the ground, so every object stands over them
     and the grid shows through only where the picture is transparent) and 'rest' after (units, effects, HUD overlays). battle-field.html calls it once with no mode (it clips the ground overlays itself, FieldOcc). */
  /* v98.1209 · ELEMENT TINT — a unit hit by fire / water-ice / lightning is dyed for a moment: fire red, water icy blue, lightning white. The unit is drawn again on a side canvas, turned into a flat silhouette of the tint colour, and laid over the unit
     with the 'color' blend (hue + saturation of the dye, the unit's own light and dark kept — folds, face, gear stay readable) · lightning brightens with 'screen' and flickers. Cheap: only a box around that unit, only while the tint lasts. */
  const TINT = { fire: { c: '#ff2a10', mode: 'color', a: .92, add: '#ff5a1e', addA: .2, dur: 720 }, ice: { c: '#43bdff', mode: 'color', a: .9, add: '#c4f0ff', addA: .32, dur: 1700 }, lightning: { c: '#ffffff', mode: 'screen', a: .78, add: null, addA: 0, dur: 520, flicker: true } };
  TINT.water = TINT.ice;
  /* v98.1241 · the new WebGL elements dye the target too */
  Object.assign(TINT, { nature: { c: '#8ad23a', mode: 'color', a: .62, add: null, addA: 0, dur: 900 }, chaos: { c: '#ff4fb4', mode: 'color', a: .8, add: '#ffd0f0', addA: .2, dur: 900 }, earth: { c: '#c08038', mode: 'color', a: .75, add: null, addA: 0, dur: 900 }, holy: { c: '#ffe08a', mode: 'screen', a: .6, add: null, addA: 0, dur: 900 }, dark: { c: '#7a3cff', mode: 'color', a: .85, add: '#2a0a40', addA: .0, dur: 1300 }, arcane: { c: '#c070ff', mode: 'color', a: .8, add: '#f0d0ff', addA: .2, dur: 900 }, blackfire: { c: '#7a2cff', mode: 'color', a: .85, add: '#5a0818', addA: .3, dur: 900 }, wind: { c: '#9cffc8', mode: 'color', a: .6, add: '#e0fff0', addA: .25, dur: 700 } });
  let tintCv = null;
  function tintK(u, t) {
    const k = u.tint; if (!k) return 0; const d = TINT[k.k], el = t - k.t0; if (el < 0) return 0; if (el >= d.dur) { u.tint = null; return 0 }
    let a = Math.min(1, el / 70) * (1 - (el / d.dur) ** 2);
    if (d.flicker && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) a *= .72 + .28 * Math.abs(Math.sin(el * .045));
    return a;
  }
  /* v98.1539 · HP HOLD: FB settles a blow (HP, death) before it is shown. A held unit is drawn and listed with the HP it SHOWS (u.shown) — no fall pose, no grey,
     no lower number — until the animation's contact moment lowers u.shown. The swap lives only inside one draw / HUD pass, so the rules never see it; a hold ends by itself after 8 s. */
  function holdHp(units) { const until = now() + 8000; for (const u of units) if (u) { if (u.shown == null) u.shown = u.hp; u._hold = until } }
  /* v98.1720 · THE COVER: nothing about anyone changes on the screen before the blow that causes it has landed (user 28 Dec 2026) — HP, fall, statuses, guard, burning ground, the log.
     cover(look before the rules ran) → every draw and HUD pass shows that look (HP = u.shown) · reveal(unit, step.after) at the contact = this one now shows what the blow left · revealAll(step.after) at the end of a step · uncover() = the truth.
     Someone who is not in the look yet (a reinforcement) is not drawn before his own step. js/flat-battle.js look / stepList */
  let CV = null;
  function cover(before, r) { CV = before; const h0 = r?.ok && before.units.get(FB.hero(st)); if (h0) h0.stamina = FB.hero(st).stamina - (r.restore || 0) - (r.switched || 0);   /* what the card cost goes at once, what it gives comes with its effect */ for (const u of st.units) { const o = before.units.get(u); u._hold = 0; if (o) u.shown = o.hp } }
  function reveal(u, after) { if (CV && u) CV.units.set(u, after ? after.units.get(u) || FB.lookOf(u) : FB.lookOf(u)) }
  const revealGround = after => { if (CV) { CV.tiles = after ? after.tiles : st.tiles; CV.log = after ? after.log : st.log } };
  const hpAfter = (u, after) => after?.units.get(u)?.hp ?? u.hp;
  function revealAll(after) { if (!CV || !after) return; CV = { ...after, units: new Map(after.units) }; for (const [u, o] of after.units) u.shown = o.hp }
  function uncover() { if (!CV) return; CV = null; for (const u of st.units) { u.shown = u.hp; u._hold = 0; if (u.hp <= 0 && !u.deadAt && u.side === 'monster') u.deadAt = now() } }
  function withHeld(fn) {
    const t = now(), C = CV, held = st ? st.units.filter(u => u._hold > t && u.shown > u.hp && !C?.units.has(u)) : [], real = held.map(u => u.hp), put = (o, k, v) => { if (v === undefined) delete o[k]; else o[k] = v };
    const all = st && { units: st.units, tiles: st.tiles, log: st.log, outcome: st.outcome }, was = C ? st.units.filter(u => C.units.has(u)).map(u => [u, FB.lookOf(u)]) : [];
    held.forEach(u => { u.hp = u.shown });
    if (C) { for (const [u] of was) { const o = C.units.get(u); for (const k in o) put(u, k, o[k]); u.hp = u.shown ?? o.hp } st.units = was.map(x => x[0]); put(st, 'tiles', C.tiles); st.log = C.log; st.outcome = C.outcome }
    try { return fn() } finally {
      held.forEach((u, i) => { if (u.hp === u.shown) u.hp = real[i] });
      if (C) { for (const [u, o] of was) for (const k in o) put(u, k, o[k]); st.units = all.units; put(st, 'tiles', all.tiles); st.log = all.log; st.outcome = all.outcome }
    }
  }
  function draw(g, t0, mode) { return withHeld(() => drawField(g, t0, mode)) }
  function drawField(g, t0, mode) {
    if (!ready || typeof locations === 'undefined' || !locations.length) return;
    const t = now();
    if (!st) { if (mode === 'rest') return; build(); hudMake(); handMake(); if (!EDIT) window.BattleLeather?.start({ st: () => st, FB: () => FB, faceFor, stIcon: k => stiHtml(k), jobMedals, resync: () => { hudSync(); handSync() } }); cam.set = false; focusCamera(true); warmThen(arenaReady); if (WALK) WALK.start(walkApi()); else if (Q.get('warm') !== '1') startTurnShow(true) }
    if (mode !== 'rest') step(t);
    const h = FB.hero(st);
    /* v98.1734 · the pool of light lies on the ground, UNDER the people and whatever stands before them (it used to be laid over them: four lanterns side by side washed the bodies out); what falls on a body is painted by UnitLight. Without UnitLight as before */
    const lanterns = pool => { const lit = !!window.UnitLight?.seen; if (pool && !lit) return; g.save(); g.globalCompositeOperation = 'lighter'; const crew = FB.allies(st).concat(h).filter(u => u.hp > 0);
      for (const u of crew) { const q = project(u.vu, u.vv), fl = .85 + .15 * Math.sin(t * .013 + u.id.length) * Math.sin(t * .007), x = q.x + UNIT * .22, y = q.y - UNIT * .55, k = lit ? .85 / Math.sqrt(crew.filter(o => Math.abs(o.vu - u.vu) + Math.abs(o.vv - u.vv) < 1.6).length) : 1; let gr;
        if (pool || !lit) { gr = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, UNIT * 1.6); gr.addColorStop(0, `rgba(255,170,80,${.32 * fl * k})`); gr.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(q.x, q.y, UNIT * 1.6, UNIT * .8, 0, 0, 7); g.fill() }
        if (!pool) { const r = UNIT * (lit ? .2 : .42); gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,225,150,${.85 * fl})`); gr.addColorStop(.35, `rgba(255,170,70,${.35 * fl})`); gr.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() } }
      g.restore() };
    if (mode !== 'rest') {
    g.save();
    HID_ALL = gridHidden(cells); const hid = GRID ? HID_ALL : null;   /* v98.312 · grid lines only where nothing taller stands in front (no lines through cliffs / behind high ground) */
    const OV = (u, v, fn) => window.FieldOcc ? FieldOcc.draw(g, u, v, fn) : fn();   /* v98.325 · every ground overlay is clipped by taller ground in front (js/field-host.js FieldOcc) */
    for (const [key, k] of cells) {
      const [u, v] = key.split(',').map(Number), col = window.FieldCellTint ? FieldCellTint(u, v, k, COL[k]) : COL[k], lines = GRID && !hid.has(key);
      if (!col && !lines) continue;
      OV(u, v, () => { polyC(g, u, v); if (col) { g.fillStyle = col; g.fill() } if (lines) { g.lineWidth = 1; g.strokeStyle = k === 'blocked' ? 'rgba(255,120,120,.35)' : 'rgba(255,255,255,.22)'; g.stroke() } });
    }
    /* v98.1631 · the tide: water over the low cells while it is up · a dashed blue edge the round before it rises */
    if (SCENE?.tide && window.SetPieces) { const N = st.tide, soon = !N?.high && N?.left === 1, S = window.SetPieces; if (N?.high || soon) for (const key of cells.keys()) { const [u, v] = key.split(',').map(Number); const c = S.cell(SCENE, u, v); if (c.level || (c.k === 'blocked' && c.prop !== 'pillar')) continue;
      OV(u, v, () => { polyC(g, u, v); if (N.high) { g.fillStyle = `rgba(38,132,168,${.50 + .05 * Math.sin(t * .0016 + u * .9 + v * .6)})`; g.fill(); g.save(); polyC(g, u, v); g.clip(); const p = project(u + .5, v + .5), w = cellW(u, v); g.strokeStyle = 'rgba(196,240,255,.42)'; g.lineWidth = 1.4; for (let i = 0; i < 2; i++) { const f = (t * .00035 + (u * 7 + v * 13 + 60) % 5 / 5 + i * .5) % 1; g.globalAlpha = Math.sin(f * Math.PI); g.beginPath(); g.ellipse(p.x, p.y, w * (.12 + .36 * f), w * (.05 + .17 * f), 0, 0, 7); g.stroke() } g.restore() }
        else { g.fillStyle = 'rgba(60,170,215,.13)'; g.fill(); g.strokeStyle = 'rgba(140,215,250,.6)'; g.lineWidth = 1.5; g.setLineDash([5, 5]); g.stroke(); g.setLineDash([]) } }) } }
    /* v98.1322 · E5 field tiles: burning ground · slippery ice · a stone pillar (2 rounds) */
    if (st.tiles) for (const [kk, T] of Object.entries(st.tiles)) { const [u, v] = kk.split(',').map(Number), pul = .5 + .5 * Math.sin(t * .006 + u + v);
      if (/^(lash|fall|rubble)$/.test(T.k) || (T.k === 'stone' && st.shore)) continue;   /* drawn below, over the walking range */
      if (T.k === 'spike' || T.k === 'snare') { OV(u, v, () => { polyC(g, u, v); g.fillStyle = 'rgba(150,140,120,.35)'; g.fill(); g.strokeStyle = '#d8cfbf'; g.setLineDash([3, 3]); g.lineWidth = 1.5; g.stroke(); g.setLineDash([]) }); const p = project(u + .5, v + .5); g.save(); g.fillStyle = '#9a9384'; for (const [dx, dy] of [[-8, 0], [0, -4], [8, 0], [0, 4]]) { g.beginPath(); g.moveTo(p.x + dx - 3, p.y + dy); g.lineTo(p.x + dx, p.y + dy - 9); g.lineTo(p.x + dx + 3, p.y + dy); g.fill() } g.restore(); continue }
      OV(u, v, () => { polyC(g, u, v); g.fillStyle = T.k === 'fire' ? `rgba(255,120,40,${.30 + .22 * pul})` : T.k === 'ice' ? `rgba(170,225,255,${.40 + .12 * pul})` : 'rgba(120,112,100,.55)'; g.fill(); g.strokeStyle = T.k === 'fire' ? '#ffb070' : T.k === 'ice' ? '#e6f7ff' : '#d8cfbf'; g.lineWidth = 2; g.stroke() });
      if (T.k !== 'ice') { const p = project(u + .5, v + .5); g.save(); if (T.k === 'stone') { const w = 15, hh = 34; g.fillStyle = '#8a8274'; g.fillRect(p.x - w, p.y - hh, w * 2, hh); g.fillStyle = '#a79e8c'; g.beginPath(); g.ellipse(p.x, p.y - hh, w, w * .45, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.strokeRect(p.x - w, p.y - hh, w * 2, hh) }
        else { g.font = (16 + 4 * pul) + 'px system-ui,"Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.globalAlpha = .95; g.fillStyle = '#ffb060'; g.fillText('🔥', p.x, p.y + 2) } g.restore() } }
    if (inspectMap && !busy && !EDIT) { const foeI = inspectU.side === 'monster'; for (const e of inspectMap.values()) { if (e.cost === 0) continue; OV(e.u, e.v, () => { poly(g, e.u, e.v); g.fillStyle = foeI ? 'rgba(236,96,72,.30)' : 'rgba(150,200,255,.28)'; g.fill(); g.strokeStyle = foeI ? 'rgba(255,170,150,.9)' : 'rgba(200,225,255,.9)'; g.lineWidth = 1.5; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]) }) } }   /* next-turn cells of the picked fighter */
    /* v98.1078 · walking range in two layers: green = reached now or with one more walking step · yellow = needs two steps */
    if (!busy && !EDIT) { const inG = k => (reachMap && reachMap.has(k)) || (farMap && farMap.has(k));
      if (farMap2) for (const e of farMap2.values()) { if (e.cost === 0 || inG(e.u + ',' + e.v)) continue; OV(e.u, e.v, () => { poly(g, e.u, e.v); g.fillStyle = 'rgba(255,200,60,.10)'; g.fill(); g.strokeStyle = 'rgba(255,228,140,.6)'; g.lineWidth = 1.2; g.setLineDash([4, 4]); g.stroke(); g.setLineDash([]) }) }   /* v98.1433 · §61 G1: the two-step (yellow) cells are a light dashed outline, so the field is not covered in colour */
      const seen = new Set(); for (const M of [reachMap, farMap]) if (M) for (const e of M.values()) { const k = e.u + ',' + e.v; if (e.cost === 0 || seen.has(k)) continue; seen.add(k); OV(e.u, e.v, () => { poly(g, e.u, e.v); g.fillStyle = 'rgba(70,200,110,.34)'; g.fill(); g.strokeStyle = 'rgba(165,240,175,.85)'; g.lineWidth = 1.5; g.stroke() }) } }
    if (st.shore && st.tiles) for (const [kk, T] of Object.entries(st.tiles)) { const [u, v] = kk.split(',').map(Number), pul = .5 + .5 * Math.sin(t * .006 + u + v);
      /* v98.1586 · the old mine (js/set-pieces.js sc.shore): orange = the roots strike here next round · red = the ceiling comes down here next round · rubble stays as cover */
      if (T.k === 'lash' || T.k === 'fall') { const red = T.k === 'fall'; OV(u, v, () => { polyC(g, u, v); g.fillStyle = red ? `rgba(255,50,40,${.30 + .22 * pul})` : `rgba(255,150,40,${.24 + .16 * pul})`; g.fill(); g.strokeStyle = red ? '#ff9a8a' : '#ffd08a'; g.lineWidth = 2; g.setLineDash(red ? [] : [6, 4]); g.stroke(); g.setLineDash([]) }); continue }
      if (T.k === 'rubble' || (T.k === 'stone' && st.shore)) { const big = T.k === 'stone', i = im('assets/enemies/mine-rubble.webp'), p = project(u + .5, v + .5), w = cellW(u, v) * (big ? 1.25 : .72); if (i) g.drawImage(i, p.x - w / 2, p.y - w * .86, w, w); continue }
    }
    if (st.shore && SCENE?.shore) for (const c of SCENE.shore.spots) { const P = st.shore.props.find(x => x.u === c.u && x.v === c.v), pul = .5 + .5 * Math.sin(t * .005), p = project(c.u + .5, c.v + .5);
      OV(c.u, c.v, () => { polyC(g, c.u, c.v); if (!P) { g.fillStyle = `rgba(80,190,255,${.24 + .2 * pul})`; g.fill() } g.strokeStyle = '#a8e4ff'; g.lineWidth = 2.5; g.stroke() });
      if (P) { const i = im('assets/enemies/mine-timber.webp'), w = cellW(c.u, c.v) * 1.5; if (i) { g.save(); if (P.hp < SCENE.shore.wood) g.filter = 'brightness(.7) saturate(.7)'; g.drawImage(i, p.x - w / 2, p.y - w * .84, w, w); g.restore() } } }
    /* v98.1594 · a guarded store (js/set-pieces.js sc.noise): the mill's lever and the two doors */
    if (SCENE?.noise) for (const c of [...(SCENE.noise.lever ? [{ ...SCENE.noise.lever, lever: 1 }] : []), ...SCENE.noise.doors]) { const N = st.noise, done = c.lever ? N?.mill > 0 : N?.barred[c.id], pul = .5 + .5 * Math.sin(t * .005), p = project(c.u + .5, c.v + .5);
      OV(c.u, c.v, () => { polyC(g, c.u, c.v); g.fillStyle = done ? 'rgba(90,220,130,.22)' : `rgba(80,190,255,${.24 + .2 * pul})`; g.fill(); g.strokeStyle = done ? '#9df0b4' : '#a8e4ff'; g.lineWidth = 2.5; g.stroke() });
      const s = c.lever ? (done ? 'โม่หมุน ' + N.mill : 'คันโม่') : (done ? 'ลงกลอนแล้ว' : c.name); g.font = '700 13px AgThai,system-ui'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(10,8,6,.85)'; g.strokeText(s, p.x, p.y + 5); g.fillStyle = done ? '#c9ffd6' : '#e6f7ff'; g.fillText(s, p.x, p.y + 5) }
    if (SCENE?.touch) for (const c of [SCENE.touch.work, SCENE.touch.leave]) { const pul = .5 + .5 * Math.sin(t * .005);
      OV(c.u, c.v, () => { polyC(g, c.u, c.v); g.fillStyle = c.off ? 'rgba(150,150,150,.25)' : `rgba(80,190,255,${.24 + .2 * pul})`; g.fill(); g.strokeStyle = c.off ? '#b8b8b8' : '#a8e4ff'; g.lineWidth = 2.5; g.stroke() }) }
    if (SCENE?.chain) { const N = st.chain; window.FieldR18?.chain?.(!!N?.taut); for (const c of [...SCENE.chain.winches, SCENE.chain.pin]) { const x = st.units.find(q => q.hp > 0 && q.u === c.u && q.v === c.v), done = x && N?.by.includes(x.id), pul = .5 + .5 * Math.sin(t * .005);
      OV(c.u, c.v, () => { polyC(g, c.u, c.v); g.fillStyle = done ? 'rgba(90,220,130,.28)' : `rgba(80,190,255,${.24 + .2 * pul})`; g.fill(); g.strokeStyle = done ? '#9df0b4' : '#a8e4ff'; g.lineWidth = 2.5; g.stroke() }) } }
    if (SCENE?.tide) for (const c of SCENE.tide.levers) { const done = st.tide?.pulled[c.id], pul = .5 + .5 * Math.sin(t * .005);
      OV(c.u, c.v, () => { polyC(g, c.u, c.v); g.fillStyle = done ? 'rgba(90,220,130,.22)' : `rgba(80,190,255,${.24 + .2 * pul})`; g.fill(); g.strokeStyle = done ? '#9df0b4' : '#a8e4ff'; g.lineWidth = 2.5; g.stroke() }); }
    /* v98.1634 · the snow fort: arrows on the cells the next gust sweeps (cells in the lee stay clean) · the spots beside the braziers · flames */
    if (SCENE?.wind && st.rules?.windNext && !EDIT) { const N = st.wind || { lit: {} }, wd = st.rules.windNext(st), [du, dv] = { E: [1, 0], W: [-1, 0], S: [0, 1], N: [0, -1] }[wd] || [0, 0], pul = .5 + .5 * Math.sin(t * .005);
      if (wd) for (const [key, k] of cells) { if (k === 'blocked') continue; const [u, v] = key.split(',').map(Number); if (st.rules.leeAt(st, u, v)) continue;
        OV(u, v, () => { const f = (t * .0006) % 1 - .5, a = project(u + .5 + du * (f * .3 - .2), v + .5 + dv * (f * .3 - .2)), b = project(u + .5 + du * (f * .3 + .2), v + .5 + dv * (f * .3 + .2)), an = Math.atan2(b.y - a.y, b.x - a.x); g.save(); g.globalAlpha = .4 + .45 * Math.cos(f * Math.PI); g.strokeStyle = '#2f709c'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.moveTo(b.x - 6 * Math.cos(an - .6), b.y - 6 * Math.sin(an - .6)); g.lineTo(b.x, b.y); g.lineTo(b.x - 6 * Math.cos(an + .6), b.y - 6 * Math.sin(an + .6)); g.stroke(); g.restore() }) }
      for (const c of SCENE.wind.fires) { const lit = N.lit[c.id], aim = N.aim === c.id; OV(c.u, c.v, () => { polyC(g, c.u, c.v); g.fillStyle = aim ? `rgba(255,90,60,${.2 + .2 * pul})` : lit ? 'rgba(255,170,70,.25)' : `rgba(60,150,235,${.26 + .2 * pul})`; g.fill(); g.strokeStyle = aim ? '#ff8a6a' : lit ? '#ffc070' : '#2f86c8'; g.lineWidth = 2.5; g.stroke() }) } }
    WALK?.ground(g, OV, polyC, t);
    /* v97.22 · objective cells: green exits (escape) · a gold banner cell (defend) */
    if (deploy) for (const c of deploy.cells) OV(c.u, c.v, () => { const on = deploy.pick && deploy.pick.u === c.u && deploy.pick.v === c.v; polyC(g, c.u, c.v); g.fillStyle = on ? 'rgba(255,236,160,.70)' : 'rgba(236,160,40,.42)'; g.fill(); g.strokeStyle = 'rgba(92,52,8,.75)'; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#ffe2a0'; g.lineWidth = 2; g.stroke() });
    if (st.flee?.cells && !st.outcome) for (const c of st.flee.cells) { const pul = .5 + .5 * Math.sin(t * .005); OV(c.u, c.v, () => { polyC(g, c.u, c.v); g.fillStyle = `rgba(90,190,255,${.26 + .2 * pul})`; g.fill(); g.strokeStyle = '#bfe8ff'; g.lineWidth = 2.5; g.stroke() }) }
    /* v98.1818 · what the practice guards see: red = now, a red rim = after their next turn (js/set-pieces.js sc.eyes) */
    { const E = !EDIT && !st.outcome && st.rules?.eyes?.(st); if (E) { const pul = .5 + .5 * Math.sin(t * .005); for (const c of E.next) { polyC(g, c.u, c.v); g.strokeStyle = 'rgba(255,120,90,.9)'; g.lineWidth = 2; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]) } for (const c of E.now) { polyC(g, c.u, c.v); g.fillStyle = `rgba(230,50,40,${.3 + .16 * pul})`; g.fill() } } }
    if (st.obj?.cells) for (const c of st.obj.cells) { const esc_ = ['escape', 'escort'].includes(st.obj.type), pul = .5 + .5 * Math.sin(t * .005); polyC(g, c.u, c.v); g.fillStyle = esc_ ? `rgba(80,230,120,${.22 + .18 * pul})` : `rgba(255,200,60,${.25 + .2 * pul})`; g.fill(); g.strokeStyle = esc_ ? '#7dffa0' : '#ffd25a'; g.lineWidth = 2.5; g.stroke();
      const p = project(c.u + .5, c.v + .5); g.font = '16px AgThai,system-ui,"Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.fillText(esc_ ? '⇲' : '🚩', p.x, p.y + 5 - 3 * pul) }
    /* v94.02 · height of every cell you can reach (1–3; 0 = ground) */
    if (reachMap && !busy && window.FieldHeight) { g.font = '700 11px AgThai,system-ui'; g.textAlign = 'center'; for (const e of reachMap.values()) { const L = FB.lv(st, e.u, e.v); if (!L) continue; const p = project(e.u + OFF, e.v + OFF); g.fillStyle = 'rgba(10,20,40,.75)'; g.beginPath(); g.arc(p.x, p.y, 8, 0, 7); g.fill(); g.fillStyle = '#cfe4ff'; g.fillText('▲' + L, p.x, p.y + 4) } }
    if (pushShow && !busy) { poly(g, pushShow.u, pushShow.v); g.fillStyle = pushShow.stuck ? 'rgba(160,160,160,.35)' : pushShow.dmg ? 'rgba(255,60,40,.45)' : 'rgba(255,200,80,.35)'; g.fill(); const p = project(pushShow.u + .5, pushShow.v + .5); g.font = '800 13px AgThai,system-ui'; g.textAlign = 'center'; g.fillStyle = '#000a'; g.fillRect(p.x - 48, p.y - 30, 96, 18); g.fillStyle = pushShow.dmg ? '#ffb0a0' : '#ffe2a8'; g.fillText(pushShow.stuck ? 'ผลักไม่ได้' : pushShow.dmg ? 'ตก ' + pushShow.drop + ' ระดับ −' + pushShow.dmg : 'ไม่ตก', p.x, p.y - 17) }
    const tg = st.target && st.units.find(u => u.id === st.target && u.hp > 0);
    /* hovering a combat card: its reach around the hero in red */
    if (dmgShow && !busy && dmgShow.target.hp > 0) { const q = project(dmgShow.target.vu, dmgShow.target.vv), txt = '−' + dmgShow.total + (dmgShow.kill ? ' ☠' : ''); g.save(); g.font = '900 24px AgThai,system-ui,"Noto Sans Thai",sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#1a0d08e6'; g.fillStyle = dmgShow.kill ? '#ffe14d' : '#ffd0a0'; const y = q.y - UNIT * 1.75 - 4 * Math.sin(now() * .006); g.strokeText(txt, q.x, y); g.fillText(txt, q.x, y); g.restore() }
    if (rangeShow && !busy) for (const [key, k] of cells) { if (k === 'blocked') continue; const [u, v] = key.split(',').map(Number), d = Math.abs(u - h.u) + Math.abs(v - h.v); if (d < 1 || d > rangeShow) continue; OV(u, v, () => { poly(g, u, v); g.fillStyle = 'rgba(255,80,60,.26)'; g.fill(); g.strokeStyle = 'rgba(255,150,130,.7)'; g.lineWidth = 1.2; g.stroke() }) }
    if (!EDIT && !WALK?.walking) window.BattleDanger?.draw(g, { FB, st, t, busy: busy || PROBE, OV, poly: polyC, walk: k => !!(reachMap?.has(k) || farMap?.has(k)) });   /* v98.1734 · where the enemies can strike · where the great skill lands · what the card strikes */
    /* enemies some playable card can reach: red; the chosen target: gold */
    if (!busy && !EDIT && st.turn === 'hero' && !st.outcome) { const reachR = Math.max(0, ...st.deck.combat.hand.map((c, i) => !FB.combatBlock(st, i) && !FB.cardRule(c.id)?.self ? FB.reachOf(h, FB.cardRule(c.id)) : 0)); for (const mm of FB.monsters(st)) if (mm.hp > 0 && reachR && FB.dist(h, mm) <= reachR) { polyF(g, mm.u, mm.v, mm.fp || FP); g.strokeStyle = '#ff5a4a'; g.lineWidth = 3; g.stroke() } }
    if (tg) { if (!(cellFrame(g, 'red', tg.u, tg.v, tg.fp || FP) && footRing(g, tg, true, t))) { polyF(g, tg.u, tg.v, tg.fp || FP); g.strokeStyle = '#ffd25a'; g.lineWidth = 3.5; g.setLineDash([6, 4]); g.lineDashOffset = -t * .02; g.stroke(); g.setLineDash([]) } }
    /* v98.1489 · the green cell frames under the hero and the companions were removed (owner 16 Dec 2026); the hero's foot ring on his turn stays */
    if (st.turn === 'hero' && !st.outcome && !WALK?.walking) footRing(g, h, false, t);
    if (padOn && padCur && !busy && st.turn === 'hero' && !st.outcome) { const pu = .55 + .45 * Math.sin(t * .008); poly(g, padCur.u, padCur.v); g.fillStyle = `rgba(255,255,255,${.12 + .1 * pu})`; g.fill(); g.strokeStyle = `rgba(255,255,255,${.7 + .3 * pu})`; g.lineWidth = 3; g.stroke() }   /* v98.21 · stick / pad cursor */
    /* v98.1489 · the facing wedges on the ground (green for our side, red for enemies) were removed (owner 16 Dec 2026); facing still counts for back / side hits */
    if (st.turn === 'ally' && st.cur && st.cur.hp > 0) { if (!footRing(g, st.cur, false, t)) { polyF(g, st.cur.u, st.cur.v); g.strokeStyle = '#ffd25a'; g.lineWidth = 3; g.stroke() } }
    if (pendAlly?.to && !busy) { poly(g, pendAlly.to.u, pendAlly.to.v); g.fillStyle = 'rgba(255,210,90,.28)'; g.fill(); if (!cellFrame(g, 'yellow', pendAlly.to.u, pendAlly.to.v)) { g.strokeStyle = '#ffd25a'; g.lineWidth = 2.5; g.setLineDash([5, 4]); g.lineDashOffset = -t * .02; g.stroke(); g.setLineDash([]) } }
    if (pend?.to && !busy) { poly(g, pend.to.u, pend.to.v); g.fillStyle = 'rgba(255,210,90,.28)'; g.fill(); if (!cellFrame(g, 'yellow', pend.to.u, pend.to.v)) { g.strokeStyle = '#ffd25a'; g.lineWidth = 2.5; g.setLineDash([5, 4]); g.lineDashOffset = -t * .02; g.stroke(); g.setLineDash([]) } }
    const hc = tbHover || (typeof hoverCell !== 'undefined' ? hoverCell : null);
    if (!EDIT && hc && !busy && !st.outcome && st.turn === 'hero' && !padOn && cells.has(hc.u + ',' + hc.v)) { const G = CODE_ART ? window.GroundArtCode : window.GroundArt, p = project(hc.u + OFF, hc.v + OFF), w = cellW(hc.u, hc.v) * 1.06; OV(hc.u, hc.v, () => { poly(g, hc.u, hc.v); g.fillStyle = 'rgba(16,52,150,.62)'; g.fill(); g.strokeStyle = 'rgba(120,170,255,.95)'; g.lineWidth = 2; g.stroke(); { const Q = window.FieldCellQuad?.(hc.u, hc.v); if ((Q?.sloped || LIVE()) && G?.cornersQuad) G.cornersQuad(g, Q.q, t); else G?.corners(g, p.x, p.y, w, w * .56, t) } }) }   /* v98.1401: on a slope the corner marks follow the surface · v98.282 · glowing corners on the cell under the mouse · v98.1078: the cell itself turns dark blue */
    /* v98.1433 · §61 G1: the walking path to the cell under the pointer, drawn as a line from the actor (green / yellow range only) */
    if (!EDIT && !busy && !st.outcome && st.turn === 'hero' && FB.pathTo) { const pc = tbHover || (typeof hoverCell !== 'undefined' ? hoverCell : null) || (padOn && padCur), pk = pc && pc.u + ',' + pc.v, M = pk && [reachMap, farMap, farMap2].find(m => m && m.get(pk) && m.get(pk).cost > 0);
      if (M) { const pts = FB.pathTo(M, pc).map(c => project(c.u + OFF, c.v + OFF)); if (pts.length > 1 && !window.VfxGL?.route?.(g, pts, t, M === farMap2)) { g.save(); g.lineJoin = g.lineCap = 'round';
        for (const [w, c] of [[7, 'rgba(10,16,30,.55)'], [3.5, M === farMap2 ? '#ffe08a' : '#ffffff']]) { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.lineWidth = w; g.strokeStyle = c; g.stroke() }
        const a = pts[pts.length - 2], b = pts[pts.length - 1], an = Math.atan2(b.y - a.y, b.x - a.x), L = 11; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - L * Math.cos(an - .5), b.y - L * Math.sin(an - .5)); g.lineTo(b.x - L * Math.cos(an + .5), b.y - L * Math.sin(an + .5)); g.closePath(); g.fillStyle = M === farMap2 ? '#ffe08a' : '#ffffff'; g.strokeStyle = 'rgba(10,16,30,.7)'; g.lineWidth = 1.5; g.fill(); g.stroke(); g.restore() } } }
    g.restore();
    if (LIVE()) { const D = window.FieldDepth; g.save(); groundPass(g, [...st.units].sort((a, b) => D(a.vu, a.vv) - D(b.vu, b.vv))); g.restore() }   /* free camera: shadows lie on the ground, so stones and cliffs cover them */
    if (NIGHT) lanterns(true);
    }   /* end of the ground pass */
    if (mode === 'ground') return;
    if (CINE) spotlight(g, cine ? [cine.a, cine.b] : st.units.filter(u => u.hp > 0));
    glowDraw(g, t);
    /* a host page (battle-field.html) can hand in standing props so trees/rocks and units overlap by depth */
    /* v96: a host with view depth (battle-field.html) sorts by depth so cells in front of a unit can be drawn over it */
    const extras = window.TownBattleExtras?.() || [], DEP = window.FieldDepth, order = [...st.units.map(u => ({ unit: u, y: project(u.vu, u.vv).y, d: DEP ? DEP(u.vu, u.vv) : 0 })), ...extras].sort(DEP ? (a, b) => (a.d ?? 0) - (b.d ?? 0) : (a, b) => a.y - b.y);
    const stroll = !!WALK?.walking, selUnit = stroll ? null : inspectU || (st.turn === 'ally' && st.cur ? st.cur : st.turn === 'hero' ? h : null);
    /* v98.732 · ONE RULE: units (hero, allies, monsters — any character) are placed against props ONLY by the props' order frames (DepthStyle.walkerInFront), never by a layer number */
    if (window.DepthStyle?.fixWalkers && window.FieldRot && !/[?&]depthfix=0/.test(location.search)) { try { DepthStyle.fixWalkers(order, e => { if (!e.unit) return null; const r = FieldRot(e.unit.vu, e.unit.vv); return { u: r.u, v: r.v } }, e => e.fp || null) } catch (err) { } }
    window.__fieldOrder = order;
    /* v98.71 · until a unit moves, acts or is turned (u.face changes), it shows SW/SE (toward the camera) so the player sees who is there; the rules still use u.face */
    const frontShown = u => { const i = u.idle0; if (!i) return false; if (u.walking || (u.pose && u.pose !== 'idle') || u.u !== i.u || u.v !== i.v || u.face !== i.face || u.hp <= 0) { u.idle0 = null; return false } return true };
    /* v98.1234 · the TARGET drawn alone on a side canvas (its alpha = where the body is) so a WebGL effect can hide its BEHIND parts behind the character (see VfxGL o.mask) */
    silT++; silM = g.getTransform();
    silFn = (at, force, also) => {   /* the unit standing at `at`, drawn alone */
      if (!at || (!force && window.BattlePolish?.quality === 'low')) return null;
      const u = st.units.find(x => Math.abs(x.vu - at.x) < .01 && Math.abs(x.vv - at.y) < .01); if (!u) return null;
      const m = g.getTransform(); if (Math.abs(m.b) > 1e-6 || Math.abs(m.c) > 1e-6) return null;
      const cw = g.canvas.width, ch = g.canvas.height, o = kbOff(u, t);
      if (!silCv) silCv = document.createElement('canvas'); if (silCv.width !== cw || silCv.height !== ch) { silCv.width = cw; silCv.height = ch }
      const og = silCv.getContext('2d'), main = g;
      og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = 'source-over'; og.globalAlpha = 1; og.clearRect(0, 0, cw, ch);
      og.save(); og.setTransform(m); og.translate(o.x, o.y); if (LIVE()) near3d(og, u);   /* v98.1603 · the same size as the fighter on the live 3D field: a smaller mask left a small copy of the body in the light after a hit, and let the far half of the charge ring show through the legs */
      g = og; silPass = true; try { drawUnit(u) } finally { g = main; silPass = false }
      og.restore();
      const v = also && st.units.find(x => x !== u && Math.abs(x.vu - also.x) < .01 && Math.abs(x.vv - also.y) < .01);   /* the one standing next to the caster hides the far half of the ring too */
      if (v) { const o2 = kbOff(v, t); og.save(); og.setTransform(m); og.translate(o2.x, o2.y); if (LIVE()) near3d(og, v); g = og; silPass = true; try { drawUnit(v) } finally { g = main; silPass = false } og.restore() }
      return silCv;
    };
    /* v98.1257 · STATUS EFFECTS in WebGL (js/vfx-status-gl.js): drawn ON the fighter through its silhouette, after the fighter · the code-drawn StatusFX is the fallback (no WebGL / quality low / a failure) */
  let ghA = null, ghB = null; const GH_HALF = 1.7;   /* half width of the side-canvas box around a hidden unit (a margin, not a drawing size) */
  function ghostPass(u, t) {
    const m = g.getTransform(); if (Math.abs(m.b) > 1e-6 || Math.abs(m.c) > 1e-6) return;
    const o = kbOff(u, t), q = project(u.vu, u.vv), big = u.side === 'monster' ? (MON[u.evoShow || u.kind]?.scale || 1) : 1, cw = g.canvas.width, ch = g.canvas.height;
    const x0 = Math.max(0, Math.floor(m.a * (q.x + o.x - UNIT * GH_HALF * big) + m.e)), y0 = Math.max(0, Math.floor(m.d * (q.y + o.y - UNIT * 3.2 * big) + m.f));
    const w = Math.min(cw, Math.ceil(m.a * (q.x + o.x + UNIT * GH_HALF * big) + m.e)) - x0, h = Math.min(ch, Math.ceil(m.d * (q.y + o.y + UNIT * .6) + m.f)) - y0; if (w < 4 || h < 4) return;
    const prep = c => { c = c || document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(m.a, 0, 0, m.d, m.e - x0, m.f - y0); return c };
    ghA = prep(ghA); ghB = prep(ghB); const xa = ghA.getContext('2d'), xb = ghB.getContext('2d');
    for (const f of u._occTiles) f(xb);
    xa.save(); xa.translate(o.x, o.y); if (LIVE()) near3d(xa, u); const main = g; g = xa; try { drawUnit(u) } finally { g = main } xa.restore();
    const out = GhostGL.draw(ghA, ghB, u.side === 'monster' ? [240, 96, 84] : [110, 225, 200], 1); if (!out) return;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(out, x0, y0); g.restore();
  }
  const statusPass = (u, t, o) => {
    const k = stKeys(u); if (!k.length) return; const q = project(u.vu, u.vv), sh = UNIT * 1.3 * (u.side === 'monster' ? (MON[u.evoShow || u.kind]?.scale || 1) : 1) * (q.s || 1);
    let m = null; try { m = silFn ? silFn({ x: u.vu, y: u.vv }) : null } catch (_) { }
    if (!window.StatusGL.draw(g, k, q.x + o.x, q.y + o.y, sh, t, m, (u.id || '').length + 1, u.sts?.burn && isBlackFire(st.units.find(x => x.id === u.stsBy?.burn)))) stGLfail = true;
  };
  const tintPass = (u, t, o, fnDraw) => {   /* g is draw()'s own binding, so drawUnit(u) paints wherever g points */
      const k = tintK(u, t); if (k <= .02) return; const d = TINT[u.tint.k], m = g.getTransform(); if (Math.abs(m.b) > 1e-6 || Math.abs(m.c) > 1e-6) return;
      const q = project(u.vu, u.vv), big = (u.side === 'monster' ? (MON[u.evoShow || u.kind]?.scale || 1) : 1) * (q.s || 1), cw = g.canvas.width, ch = g.canvas.height;
      const bx = Math.max(0, Math.floor(m.a * (q.x + o.x - UNIT * 1.5 * big) + m.e)), by = Math.max(0, Math.floor(m.d * (q.y + o.y - UNIT * 3.1 * big) + m.f));
      const bw = Math.min(cw, Math.ceil(m.a * (q.x + o.x + UNIT * 1.5 * big) + m.e)) - bx, bh = Math.min(ch, Math.ceil(m.d * (q.y + o.y + UNIT * .7 * big) + m.f)) - by; if (bw < 4 || bh < 4) return;
      if (!tintCv) tintCv = document.createElement('canvas'); if (tintCv.width < cw || tintCv.height < ch) { tintCv.width = cw; tintCv.height = ch }
      const og = tintCv.getContext('2d'), main = g;
      og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = 'source-over'; og.globalAlpha = 1; og.clearRect(bx, by, bw, bh);
      og.save(); og.beginPath(); og.rect(bx, by, bw, bh); og.clip(); og.setTransform(m); og.translate(o.x, o.y); if (LIVE()) near3d(og, u);
      // An aura includes an opaque WebGL backdrop. Never use it as body alpha.
      const wasMask = silPass; g = og; silPass = true;
      try { fnDraw(u) } finally { g = main; silPass = wasMask }
      og.restore(); og.save(); og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = 'source-in'; og.fillStyle = d.c; og.fillRect(bx, by, bw, bh); og.restore();
      main.save(); main.setTransform(1, 0, 0, 1, 0, 0);
      main.globalCompositeOperation = d.mode; main.globalAlpha = Math.min(1, k * d.a); main.drawImage(tintCv, bx, by, bw, bh, bx, by, bw, bh);
      if (d.add) { main.globalCompositeOperation = 'screen'; main.globalAlpha = k * d.addA; main.drawImage(tintCv, bx, by, bw, bh, bx, by, bw, bh) }
      main.restore();
    };
    const drawUnit = u => { if (PROBE) { u._wp = null; if (PROBE.walk === u) u.walking = true } const ld = u.dir, H = holding(u), rdy = !H && isReady(u), lp = u.pose, la = u._act, fsh = !H && frontShown(u); if (H) { u.pose = H.pose; u.dir = H.dir; u._act = H.act }   /* v98.1643 · still holding the blow (settle) */
      if (rdy) { u.pose = 'windup'; u._rdy = true } if (fsh) { let sd = window.viewDir ? viewDir(u.frontDir) : u.frontDir; if (sd === 'NE') sd = 'SE'; else if (sd === 'NW') sd = 'SW';
        /* v98.1121 · the opening pose faces the ENEMY on screen: SW when the nearest opponent stands to the left of this unit on the screen, SE when to the right (only these two, never the backs) */
        try { const opp = FB.opponents(st, u).filter(o => o.hp > 0).sort((a, b) => FB.dist(u, a) - FB.dist(u, b))[0]; if (opp) { const dx = project(opp.vu, opp.vv).x - project(u.vu, u.vv).x; if (Math.abs(dx) > 2) sd = dx < 0 ? 'SW' : 'SE' } } catch (e) { }
        u.dir = sd } else if (window.viewDir) u.dir = viewDir(u.dir);   /* v98.1109 · the opening pose is chosen ON SCREEN: with the camera turned (saved view rotation) the old order (front dir → viewDir) showed the backs (NE / NW) — now always SW / SE */
      const SFX = window.StatusFX, sp = SFX && u.hp > 0 && (u.sts || u.stun || u.slowed) ? project(u.vu, u.vv) : null, sh = sp ? UNIT * 1.3 * (u.side === 'monster' ? (MON[u.evoShow || u.kind]?.scale || 1) : 1) : 0;   /* v98.397 · the status shows on the body (js/status-fx.js): bubbles, flames + smoke, ice … */
      if (sp && !silPass && !stGLon()) SFX.back(g, u, sp.x, sp.y, sh, t);
      const ch = u._chg && u.side === 'monster' && u.hp > 0 ? u._chg : null, pp = ch ? project(u.vu, u.vv) : null;   /* v98.958 · the charge before a monster strikes: tremble + squat that grows */
      if (ch) { const k = Math.min(1, Math.max(0, (now() - ch.t0) / Math.max(1, ch.dur))); g.save(); g.translate(pp.x + Math.sin(t * .09) * (.6 + 2.6 * k), pp.y); g.scale(1 + .035 * k, 1 - .07 * k); g.translate(-pp.x, -pp.y) }
      try { u === h ? drawHero(g, u, t) : u.side === 'hero' ? drawAlly(g, u, t) : (drawMonster(g, u, t), SFX || frozenMark(g, u, t), u.mystery && !u.mipForm && u.hp > 0 && mysteryGlint(g, u, t)) } finally { if (ch) g.restore(); u.dir = ld; if (H) { u.pose = lp; u._act = la } if (rdy) { u.pose = lp; u._rdy = false } }
      if (sp && !silPass && !stGLon()) SFX.front(g, u, sp.x, sp.y, sh, t) };
    { const T0 = g.getTransform(); barQ = []; barQ.g = g; barQ.a = T0.a; barQ.d = T0.d; barQ.e = T0.e / T0.a; barQ.f = T0.f / T0.d }
    if (!LIVE()) groundPass(g, order.filter(e => e.unit).map(e => e.unit));   /* v98.1550 */
    /* v98.1734 · the light of the place, its fires and the spells on the fighters (js/unit-light-gl.js) */
    const dying = u => u.deadAt && t > u.deadAt ? Math.max(0, Math.min(1, 1 - ((t - u.deadAt) / 1400 - .55) / .45)) : 1;
    if (window.UnitLight && LIVE()) { const m = g.getTransform(), cw = g.canvas.width, ch = g.canvas.height; UnitLight.frame({ L: LIVE(), t, effects, units: order.filter(e => e.unit && dying(e.unit) > 0).map(e => e.unit), lantern: u => NIGHT && u.side === 'hero' && u.hp > 0,
      box: u => { const q = project(u.vu, u.vv), o = kbOff(u, t), big = (u.side === 'monster' ? (MON[u.evoShow || u.kind]?.scale || 1) : 1) * (q.s || 1), x0 = Math.max(0, Math.floor(m.a * (q.x + o.x - UNIT * 1.5 * big) + m.e)), y0 = Math.max(0, Math.floor(m.d * (q.y + o.y - UNIT * 3.1 * big) + m.f)), x1 = Math.min(cw, Math.ceil(m.a * (q.x + o.x + UNIT * 1.5 * big) + m.e)), y1 = Math.min(ch, Math.ceil(m.d * (q.y + o.y + UNIT * .7 * big) + m.f)); return x1 - x0 > 4 && y1 - y0 > 4 ? [x0, y0, x1 - x0, y1 - y0] : null },
      paint: (x, u, dx, dy, k) => { const o = kbOff(u, t), main = g, was = silPass; x.setTransform(m.a * k, 0, 0, m.d * k, m.e * k + dx, m.f * k + dy); x.translate(o.x, o.y); near3d(x, u); g = x; silPass = true; try { drawUnit(u) } finally { g = main; silPass = was } } }) }
    for (const it of order) {
      if (!it.unit) { it.draw(g, t); continue }
      const u = it.unit, o = kbOff(u, t); barU = u; g.save(); g.translate(o.x, o.y); if (u.gone) g.globalAlpha = Math.max(0, 1 - (t - u.gone) / 220); else if ((CV?.units.get(u) || u).veil && u.hp > 0) g.globalAlpha = .5;   /* v98.1803 */
      if (LIVE()) { if (LIVE().bird() > .5) { drawToken(g, u, t); g.restore(); barU = null; if (u.hp > 0 && !u.deadAt) stSound(u); continue } near3d(g, u) }
      if (u.deadAt && t > u.deadAt && !MON[u.kind]?.loot) { const e = (t - u.deadAt) / 1400; g.globalAlpha = e < .55 ? 1 : Math.max(0, 1 - (e - .55) / .45); if ('filter' in g) { const k = Math.min(1, (t - u.deadAt) / 400); g.filter = 'grayscale(' + (.85 * k).toFixed(2) + ') brightness(' + (1 - .22 * k).toFixed(2) + ')' } }   /* v98.610 · stays solid while it slumps, goes grey, fades only at the end (it used to be see-through at once) */
      const isSel = u.hp > 0 && (u === selUnit || u === hoverU || u === pickU) && !u.deadAt; if (isSel && SEL_OUTLINE && u.side === 'monster') { g.shadowColor = '#fff'; g.shadowBlur = 6 * (devicePixelRatio || 1) }   /* v98.324 · the selected character: thin white edge + soft aura · v98.632: only on monsters now — the hero and companions have the head arrow instead */
      if (faceDraw && faceDraw.h === u) drawFaceBack(g, t); drawUnit(u); g.restore(); barU = null; window.UnitLight?.lay(g, u, dying(u)); if (u.tint) tintPass(u, t, o, drawUnit); if (stGLon() && u.hp > 0 && !u.deadAt) statusPass(u, t, o); if (u.hp > 0 && !u.deadAt) stSound(u);
    }
    if (stroll || LIVE()?.flying?.()) barQ = null; else barsFlush(g);   /* v98.1439 · D1 */
    g.save(); if (LIVE()) g.translate(0, UNIT * .72 * LIVE().bird());   /* seen from above there is no body: marks and effects sit on the portrait */
    smokeDraw(g, t);
    /* v98.1631 · the levers' names go over the 3D place (rocks and crystals would cut the letters), and step aside for whoever stands there */
    if (SCENE?.wind && !EDIT) for (const c of SCENE.wind.fires) { const lit = st.wind?.lit[c.id], q = project(c.at.u + .5, c.at.v + .5), w = cellW(c.at.u, c.at.v), y = q.y - w * .62;
      window.FieldR18?.hearth?.(c.at.u, c.at.v, !!lit);
      if (lit) { g.save(); const R = w * (.8 + .05 * Math.sin(t * .011)), gl = g.createRadialGradient(q.x, y, 0, q.x, y, R); gl.addColorStop(0, 'rgba(255,150,60,.38)'); gl.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gl; g.fillRect(q.x - R, y - R, 2 * R, 2 * R); g.restore() }
      if (!st.units.some(u => u.hp > 0 && u.u === c.u && u.v === c.v)) { const p = project(c.u + .5, c.v + .5), s = lit ? 'ยืนบังไฟ' : c.name; g.save(); g.font = '700 13px AgThai,system-ui'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(10,8,6,.85)'; g.strokeText(s, p.x, p.y + 5); g.fillStyle = lit ? '#ffe2b0' : '#e6f7ff'; g.fillText(s, p.x, p.y + 5); g.restore() } }
    if (windFx && t - windFx.t0 < 900) { const f = (t - windFx.t0) / 900, [du, dv] = { E: [1, 0], W: [-1, 0], S: [0, 1], N: [0, -1] }[windFx.dir], a0 = project(0, 0), b0 = project(du, dv), n = Math.hypot(b0.x - a0.x, b0.y - a0.y) || 1, dx = (b0.x - a0.x) / n, dy = (b0.y - a0.y) / n, R = SCENE?.R || 7; g.save(); g.globalAlpha = Math.sin(f * Math.PI) * .8; g.strokeStyle = '#fff'; g.lineWidth = 2; g.lineCap = 'round'; for (let i = 0; i < 60; i++) { const p = project((i * 7.3) % (2 * R) - R, (i * 4.7) % (2 * R) - R), k = (f + i * .37 % 1) * 160; g.beginPath(); g.moveTo(p.x + dx * k, p.y + dy * k - 14); g.lineTo(p.x + dx * (k + 26), p.y + dy * (k + 26) - 14); g.stroke() } g.restore() }
    if (SCENE?.sway && !EDIT) { const S = SCENE.sway, p = project(S.at.u + .5, S.at.v + .5), pic = im(S.pic), w = cellW(S.at.u, S.at.v) * .82, sh = st.wonBy === 'calm' ? 0 : Math.sin(t * .05) * .8; if (pic) { const h = w * (pic.naturalHeight || pic.height) / (pic.naturalWidth || pic.width); g.drawImage(pic, p.x - w / 2 + sh, p.y - h * .92, w, h); try { window.NamePlate?.draw(g, S.name, p.x, p.y - h * .95, { size: 13 }) } catch (e) { } } }
    for (const [S, N] of EDIT ? [] : [...(SCENE?.escort ? [[SCENE.escort, st.escort || SCENE.escort.at]] : []), ...(SCENE?.keep ? [[SCENE.keep, SCENE.keep.at]] : []), ...(SCENE?.rescue ? (st.rules?.rescueAt?.(st) || []).map((p, i) => [SCENE.rescue.people[i], { u: p.u, v: p.v, grip: p.held ? 1 : 0, in: p.in }]).filter(([S, N]) => !N.in || S._x && Math.abs(S._x.u - N.u) + Math.abs(S._x.v - N.v) > .1) : []), ...(WALK?.walking ? (WALK.people?.() || []).map(p => [p, { u: p.u, v: p.v, flip: p.flip }]) : [])]) { const X = (S._x ||= { u: N.u, v: N.v }); X.u += (N.u - X.u) * .06; X.v += (N.v - X.v) * .06; const go = Math.abs(N.u - X.u) + Math.abs(N.v - X.v) > .06, p = project(X.u + .5, X.v + .5), pic = S.pic ? im(S.pic) : folkPic(S.folk, go, t), w = cellW(X.u, X.v) * (S.pic ? .82 : 1.15), sh = N.grip ? Math.sin(t * .05) : 0; if (pic) { const h = w * (pic.naturalHeight || pic.height) / (pic.naturalWidth || pic.width); if (WALK?.walking) oval(g, p, w * .17); if (N.flip) { g.save(); g.translate(p.x, 0); g.scale(-1, 1); g.drawImage(pic, -w / 2, p.y - h * .92, w, h); g.restore() } else g.drawImage(pic, p.x - w / 2 + sh, p.y - h * .92, w, h); try { if (S.name) window.NamePlate?.draw(g, S.name, p.x, p.y - h * .95, { size: 13 }) } catch (e) { } } }
    /* the workers behind their cupboard doors (doorLine…) */
    if (SCENE?.workers && !EDIT) SCENE.workers.forEach((c, i) => { const p = project(c.u + .5, c.v + .95), pic = folkPic(WORKERS[i % WORKERS.length], false, t), w = cellW(c.u, c.v) * 1.15; if (pic) { const h = w * pic.height / pic.width; g.drawImage(pic, p.x - w / 2, p.y - h * .92, w, h) } });
    if (SCENE?.passing && !EDIT) { const S = SCENE.passing, n = st.passing?.n || 0;   /* one step along the path for every round, the first child is always the next to arrive */
      for (let i = 0; i < S.n; i++) { const home = i < n, u = home ? S.u1 : S.u0 + (S.u1 - S.u0) * Math.max(0, .62 - (i - n) * .22), at = home ? S.row - .9 * (i % 2) - .1 : S.row, x = (S._x ||= {}); x[i] = x[i] == null || st.passing == null ? u : x[i] + (u - x[i]) * .03; const go = Math.abs(u - x[i]) > .08, p = project(x[i] + .5 - (home ? .45 * i / S.n : 0), at + .5), pic = im('assets/village-town/npc/pip/se-' + (go && Math.floor(t / 180) % 2 ? 'walk1' : 'stand') + '.webp'), w = cellW(x[i], at) * 1.15; if (pic) { const h = w * (pic.naturalHeight || pic.height) / (pic.naturalWidth || pic.width); g.drawImage(pic, p.x - w / 2, p.y - h * .92, w, h) } } }
    const things = SCENE?.chain ? [...SCENE.chain.winches, SCENE.chain.pin] : SCENE?.touch ? [SCENE.touch.work, SCENE.touch.leave] : [];
    if (!EDIT) for (const c of things) { if (st.units.some(u => u.hp > 0 && u.u === c.u && u.v === c.v)) continue; const p = project(c.u + .5, c.v + .5); g.save(); g.font = '700 13px AgThai,system-ui'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(10,8,6,.85)'; g.strokeText(c.name, p.x, p.y + 5); g.fillStyle = '#e6f7ff'; g.fillText(c.name, p.x, p.y + 5); g.restore() }
    if (SCENE?.tide && !EDIT) for (const c of SCENE.tide.levers) { if (st.units.some(u => u.hp > 0 && u.u === c.u && u.v === c.v)) continue; const done = st.tide?.pulled[c.id], p = project(c.u + .5, c.v + .5), s = done ? 'ดึงแล้ว' : c.name; g.save(); g.font = '700 13px AgThai,system-ui'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(10,8,6,.85)'; g.strokeText(s, p.x, p.y + 5); g.fillStyle = done ? '#c9ffd6' : '#e6f7ff'; g.fillText(s, p.x, p.y + 5); g.restore() }
    /* v98.1399 · §42 E1 (ผู้ใช้เลือก ข): ชื่อเหนือหัวด้วย NamePlate เฉพาะหน่วยที่เลือก/ชี้เมาส์/แตะดู */
    if (window.NamePlate) { const seen = new Set(); for (const u of stroll || LIVE()?.flying?.() ? [] : [selUnit, hoverU, pickU]) { if (!u || seen.has(u) || !(u.hp > 0) || u.deadAt || !u.name || window.BattleText?.busy(texts, u, t)) continue; seen.add(u); const q = project(u.vu, u.vv); try { NamePlate.draw(g, u.name, q.x, q.y - UNIT * (2 + (u._rise || 0) * 2.1), { size: 13 }) } catch (e) { } } }
    for (const u of st.units) if (u.deadAt && t > u.deadAt) deathFx(g, u, t);   /* v98.610 · grey aura + smoke + the soul leaving the body */
    /* v96: units hidden behind higher ground show through as a ghost in normal colours (Tactics Ogre / Triangle Strategy style) */
    /* v98.1439 · §61 D2: a unit hidden by higher ground in front shows through as a tinted silhouette with a rim (team teal · enemies red) — only where the ground covers it; WebGL (js/battle-ghost-gl.js), no WebGL = nothing */
    if (window.GhostGL && !GhostGL.off) for (const u of st.units) if (u._occTiles?.length && u.hp > 0 && !u.deadAt) { try { ghostPass(u, t) } catch (e) { } }
    for (const u of st.units) if (u._occ && u.hp > 0) { const o = kbOff(u, t); g.save(); g.translate(o.x, o.y); g.globalAlpha = .78; drawUnit(u); g.restore() }
    /* v98.278 · the turn crystal over the head of whoever's turn it is: the user's own 8-frame art (gold = team, silver = monsters) — assets/fx/plumbob-ally|foe.webp, 8 frames of 100×160 (source sheet: art-production/plumbob-crystal-sheet-8x2.webp). No code-drawn glow any more: the picture carries its own light. */
    duelTick(t);
    if (!st.outcome && !stroll && !window.FieldLive?.flying?.()) { const au = actUnit && actUnit.hp > 0 ? actUnit : FB.queue(st, 1)[0];
      if (au && au.hp > 0 && !(au.deadAt && t > au.deadAt) && !window.BattleText?.busy(texts, au, t)) { const foe = au.side === 'monster', pic = im('assets/fx/plumbob-' + (foe ? 'foe' : 'ally') + '.webp'), ha = window.HeadArrow?.ready();
        if (ha) { /* v98.662 · whose turn it is = the head arrow (js/head-arrow.js): teal for the team, red for enemies; bobs 20 % of its own length */
          const q = project(au.vu, au.vv), ko = kbOff(au, t), big = foe ? (MON[au.evoShow || au.kind]?.scale || 1) : 1; HeadArrow.draw(g, q.x + ko.x, q.y + ko.y - UNIT * (1.42 * big + (au._rise || 0) * 2.1), UNIT * .74, t, { foe }) }
        else if (pic || CODE_ART) { const q = project(au.vu, au.vv), ko = kbOff(au, t), big = foe ? (MON[au.evoShow || au.kind]?.scale || 1) : 1, ph = UNIT * .98, pw = ph * 100 / 160, bob = Math.sin(t * .0042) * UNIT * .05, cx = q.x + ko.x, cy = q.y + ko.y - UNIT * (1.78 * big + .1) + bob;
          if (CODE_ART) GroundArtCode.crystal(g, cx, cy, ph * .8, t, foe ? 'foe' : 'ally'); else g.drawImage(pic, (Math.floor(t / 110) % 8) * 100, 0, 100, 160, cx - pw / 2, cy - ph / 2, pw, ph) } } }
    /* v98.253 · grey crystal (no ring) over the fighter picked in the queue */
    const crU = stroll ? null : inspectU || pickU;
    if (crU && crU.hp > 0) { const pic = im('assets/fx/plumbob-view.webp'); if (pic || CODE_ART) { const q = project(crU.vu, crU.vv), ko = kbOff(crU, t), big = crU.side === 'monster' ? (MON[crU.evoShow || crU.kind]?.scale || 1) : 1, pw = UNIT * .36, ph = pw * 96 / 64, cy = q.y + ko.y - UNIT * (1.72 * big + .1) + Math.sin(t * .0042 + 1) * UNIT * .05 - (actUnit === crU ? UNIT * .55 : 0);
      if (CODE_ART) GroundArtCode.crystal(g, q.x + ko.x, cy, ph * .8, t, 'view'); else g.drawImage(pic, (Math.floor(t / 85) % 12) * 64, 0, 64, 96, q.x + ko.x - pw / 2, cy - ph / 2, pw, ph) } }
    /* v97.32 · B13: at night the hero and companions carry lanterns — a warm flickering glow at hip height that lights the ground around them */
    if (NIGHT) lanterns(false);
    if (!busy) window.BattleDanger?.label(g, project, UNIT);
    drawSay(g); WALK?.over(g, t);
    /* v97.19 · status icons above the head (sleep, burn, poison, silence, weak, frozen, slowed) */
    g.save(); g.font = '15px AgThai,system-ui,"Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center';
    for (const u of st.units) { if (u.hp <= 0 || window.BattleText?.busy(texts, u, t)) continue; const ic = [u.leader ? '👑' : '', ...Object.keys(u.sts || {}).map(k => stiSrc(k) ? { k } : FB.STATUS[k]?.icon), u.stun ? { k: 'stun' } : '', u.slowed ? { k: 'slowed' } : ''].filter(Boolean); if (!ic.length) continue;
      const q = project(u.vu, u.vv), y = q.y - UNIT * 1.95 + Math.sin(t * .004) * 2, w = ic.length * 18 + 6; g.fillStyle = 'rgba(10,14,20,.7)'; g.beginPath(); g.roundRect?.(q.x - w / 2, y - 14, w, 20, 9); g.fill(); ic.forEach((x, k) => { const cx = q.x - w / 2 + 12 + k * 18; if (typeof x === 'string') g.fillText(x, cx, y + 1); else { const pic = im(stiSrc(x.k)); if (pic) g.drawImage(pic, cx - 8, y - 9, 17, 17); else g.fillText('•', cx, y + 1) } }) }
    g.restore();
    { const all = () => { chargeDraw(g, t); partDraw(g, t); boltDraw(g, t) }, rest = () => [...new Set([...glows.filter(x => x.by).map(x => x.by), ...parts.map(p => p.of), ...bolts.map(b => b.of)])].map(of => ({ of, draw: () => { chargeDraw(g, t, of || null); partDraw(g, t, of || null); boltDraw(g, t, of || null) } })); if (LIVE() && window.FieldImpact) { effects = effects.filter(e => t < e.start + e.duration); FieldImpact.wrap(g, effects, t, list => fxDraw(g, t, list), rest()) } else { fxDraw(g, t); all() } }   /* the 3D place stops the effect where it stands higher, and answers it (js/field-live-hit.js) */
    if (CINE) { speedDraw(g, t); atmosphere(g, t0); flashDraw(g) }
    if (texts.length && window.BattleText) {
      const T = g.getTransform(), dpr = devicePixelRatio || 1, bird = LIVE()?.bird() > .5;
      texts = BattleText.draw(g, texts, { t, px: T.a / dpr, box: { l: -T.e / T.a, t: (96 * dpr - T.f) / T.d, r: (g.canvas.width - T.e) / T.a, b: (g.canvas.height - T.f) / T.d },
        at: u => { const p = project(u.vu, u.vv), b = !bird && u._bar; return b ? { x: p.x + b.x, y: p.y + b.y } : { x: p.x, y: p.y - UNIT * (bird ? .7 : 1.6) } } });
    }
    g.restore();
  }
  /* ---------- HD-2D light (code-drawn) ----------
     spotlight: a dark veil in screen space with soft holes over the fighters; always a light vignette, deep during cut-scenes */
  let veil = null, veilKey = '';
  /* v98.1169 · the veil is soft, so it is built at HALF resolution (¼ of the pixels to fill) and only REBUILT when something it shows changed (a fighter moved, the light / zoom / pan changed);
     a still turn reuses last frame's veil — it was a full-screen gradient + one hole per unit + a full-screen blit every frame (the biggest single cost of the fight view). */
  function spotlight(g, units) {
    const dpr = devicePixelRatio || 1, w = Math.round(W * dpr), h = Math.round(H * dpr), S = .5, vw = Math.ceil(w * S), vh = Math.ceil(h * S);
    if (!veil) veil = document.createElement('canvas');
    const k = scale * zoom * dpr, base = .1 + light * .42 + (NIGHT ? .38 : 0), holes = [];
    for (const u of units) { const p = project(u.vu, u.vv); holes.push(Math.round(((p.x - WORLD_W / 2) * scale * zoom + W / 2 + pan.x) * dpr), Math.round(((p.y - UNIT * .7 - WORLD_H / 2) * scale * zoom + H / 2 + pan.y) * dpr)) }
    const key = w + 'x' + h + '|' + base.toFixed(3) + '|' + light.toFixed(2) + '|' + (NIGHT ? 1 : 0) + '|' + k.toFixed(3) + '|' + holes.join(',');
    if (veil.width !== vw || veil.height !== vh) { veil.width = vw; veil.height = vh; veilKey = '' }
    if (key !== veilKey) {
      veilKey = key;
      const v = veil.getContext('2d'); v.setTransform(S, 0, 0, S, 0, 0);
      v.globalCompositeOperation = 'source-over'; v.clearRect(0, 0, w, h);
      const vg = v.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .75); vg.addColorStop(0, NIGHT ? `rgba(8,14,48,${base * .8})` : `rgba(10,12,28,${base * .6})`); vg.addColorStop(1, NIGHT ? `rgba(4,6,24,${Math.min(.92, base + .25)})` : `rgba(6,6,16,${base + .2})`);
      v.fillStyle = vg; v.fillRect(0, 0, w, h);
      v.globalCompositeOperation = 'destination-out';
      for (let n = 0; n < holes.length; n += 2) {
        const x = holes[n], y = holes[n + 1], r = UNIT * 1.9 * k;
        const hg = v.createRadialGradient(x, y, r * .15, x, y, r); hg.addColorStop(0, `rgba(0,0,0,${.35 + light * .65})`); hg.addColorStop(1, 'rgba(0,0,0,0)');
        v.fillStyle = hg; v.beginPath(); v.arc(x, y, r, 0, 7); v.fill();
      }
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(veil, 0, 0, vw, vh, 0, 0, w, h); g.restore();
  }
  function glowDraw(g, t) {
    glows = glows.filter(x => t - x.t0 < x.dur);
    for (const x of glows) {
      if (x.by) continue;   /* v98.1643 · a charge gathers in the hand / at the weapon's tip / in the mouth: chargeDraw, over the fighters */
      const progress = (t - x.t0) / x.dur, p = project(x.u, x.v), a = x.charge ? .15 + progress * .85 : 1 - progress, r = x.r * (x.charge ? 1.3 - progress * .65 : .7 + .5 * progress);
      g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(p.x, p.y - UNIT * .2, 0, p.x, p.y - UNIT * .2, r);
      gr.addColorStop(0, `rgba(${x.col},${.55 * a})`); gr.addColorStop(1, `rgba(${x.col},0)`); g.fillStyle = gr; g.beginPath(); g.ellipse(p.x, p.y - UNIT * .2, Math.max(0, r), Math.max(0, r * .55), 0, 0, 7); g.fill(); g.restore();
    }
  }
  /* v98.1643 · THE LIGHT OF A CHARGE (user 25 Dec 2026: "ให้เกิดที่ปลายมือถ้ามือยื่นออกไป หรือปากมอนสเตอร์ หรือปลายอาวุธที่ยื่นออกไป"): it gathers at the point the fighter's picture holds out (u._palm: notePalm / noteCast)
     — before, a flat glow lay round the feet. It closes in and brightens until the blow leaves. */
  /* of: only what belongs to this fighter (js/field-live-hit.js draws them one fighter at a time, so those who stand before him stay before his sparks) */
  function chargeDraw(g, t, of) {
    for (const x of glows) {
      if (of !== undefined && (x.by || null) !== of) continue; const u = x.by, h = u?._palm; if (!h || u.hp <= 0 || u.pose !== 'windup') continue;
      const e = t - x.t0, k = Math.min(1, Math.max(0, e / x.dur)), p = project(u.vu, u.vv), o = kbOff(u, t), s = p.s || 1, X = p.x + o.x + h.x * s, Y = p.y + o.y + h.y * s, R = UNIT * s;
      g.save(); g.globalCompositeOperation = 'lighter';
      const orb = (r, a, col) => { const q = g.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill() };
      orb(R * (.62 - .26 * k), .2 + .4 * k, x.col); orb(R * (.05 + .1 * k) * (1 + .12 * Math.sin(e * .03)), .35 + .6 * k, '255,248,225');
      g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const q = (e / 420 + i / 9) % 1, a = i * 2.4, r0 = R * .62 * (1 - q), r1 = r0 + R * .09 * (1 - q); g.strokeStyle = `rgba(${x.col},${Math.sin(Math.PI * q) * (.35 + .5 * k)})`; g.lineWidth = 1.8 * s; g.beginPath(); g.moveTo(X + Math.cos(a) * r0, Y + Math.sin(a) * r0); g.lineTo(X + Math.cos(a) * r1, Y + Math.sin(a) * r1); g.stroke() }   /* streaks drawn in */
      g.restore();
    }
  }
  function partDraw(g, t, of) {
    parts = parts.filter(p => t - p.t0 < p.life);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      if (of !== undefined && (p.of || null) !== of) continue; const e = (t - p.t0) / 1000, a = 1 - (t - p.t0) / p.life, x = p.x + p.vx * e, y = p.y + p.vy * e + (p.float ? 0 : 520 * e * e);
      if (p.spark) { const vx = p.vx, vy = p.vy + 1040 * e, l = Math.hypot(vx, vy) || 1, len = 10 + 18 * a; g.strokeStyle = `rgba(${p.col},${a})`; g.lineWidth = p.size; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - vx / l * len, y - vy / l * len); g.stroke() }
      else { g.fillStyle = `rgba(${p.col},${a * .9})`; g.beginPath(); g.arc(x, y, p.size * (.6 + .4 * a), 0, 7); g.fill() }
    }
    g.restore();
  }
  /* anime impact lines converging on the one being hit (screen space) */
  function speedDraw(g, t) {
    speed = speed.filter(s => t - s.t0 < s.dur); if (!speed.length) return;
    g.save(); g.setTransform(devicePixelRatio || 1, 0, 0, devicePixelRatio || 1, 0, 0);
    for (const s of speed) {
      const a = 1 - (t - s.t0) / s.dur, p = project(s.u.vu, s.u.vv), cx = (p.x - WORLD_W / 2) * scale * zoom + W / 2 + pan.x, cy = (p.y - UNIT * .75 - WORLD_H / 2) * scale * zoom + H / 2 + pan.y, R = Math.hypot(W, H);
      const r0 = (s.thin ? 390 : 150) + (1 - a) * 60, wide = s.thin ? .45 : 1; g.fillStyle = `rgba(255,255,255,${(s.thin ? .34 : .5) * a})`;
      /* thin lines leave the fighters clear: a line that would cross one is not drawn */
      const keep = s.thin ? st.units.filter(u => u !== s.u && u.hp > 0).map(u => { const q = project(u.vu, u.vv), dx = (q.x - WORLD_W / 2) * scale * zoom + W / 2 + pan.x - cx, dy = (q.y - UNIT * .75 - WORLD_H / 2) * scale * zoom + H / 2 + pan.y - cy; return { an: Math.atan2(dy, dx), half: Math.atan2(UNIT * .95 * scale * zoom, Math.hypot(dx, dy)) } }) : [];
      for (let i = 0; i < 40; i++) { const an = (i / 40) * Math.PI * 2 + ((i * 7919) % 13) * .03, w = (.006 + ((i * 31) % 7) * .002) * wide; if (keep.some(k => Math.abs(Math.atan2(Math.sin(an - k.an), Math.cos(an - k.an))) < k.half)) continue; const r1 = r0 + ((i * 53) % 9) * 14; g.beginPath(); g.moveTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1); g.lineTo(cx + Math.cos(an - w) * R, cy + Math.sin(an - w) * R); g.lineTo(cx + Math.cos(an + w) * R, cy + Math.sin(an + w) * R); g.closePath(); g.fill() }
    }
    g.restore();
  }
  function flashDraw(g) {
    const t = performance.now(); flashes = flashes.filter(f => t - f.t0 < f.dur); if (!flashes.length) return;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    for (const f of flashes) { const a = f.a * (1 - (t - f.t0) / f.dur); if (f.col === '255,255,255') { g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(0, 0, g.canvas.width, g.canvas.height) } else { const w = g.canvas.width, h = g.canvas.height, gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .7); gr.addColorStop(0, `rgba(${f.col},0)`); gr.addColorStop(1, `rgba(${f.col},${a * 1.6})`); g.fillStyle = gr; g.fillRect(0, 0, w, h) } }
    g.restore();
  }
  /* warm light shafts from the upper left + dust motes drifting through them (Octopath-style air) */
  function atmosphere(g, t) {
    g.save(); g.setTransform(devicePixelRatio || 1, 0, 0, devicePixelRatio || 1, 0, 0); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const x = W * (.08 + i * .22) + Math.sin(t * .00012 + i * 1.7) * 40, w = 60 + i * 26, a = (.035 + .02 * Math.sin(t * .0004 + i)) * (1 - light * .5);
      const gr = g.createLinearGradient(x, 0, x + H * .5, H); gr.addColorStop(0, `rgba(255,225,160,${a})`); gr.addColorStop(.7, `rgba(255,210,140,${a * .4})`); gr.addColorStop(1, 'rgba(255,210,140,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x, -10); g.lineTo(x + w, -10); g.lineTo(x + w + H * .55, H); g.lineTo(x + H * .55, H); g.closePath(); g.fill();
    }
    for (let i = 0; i < 26; i++) {
      const sp = .006 + (i % 5) * .002, x = (i * 137.5 + t * sp * 3) % (W + 40) - 20, y = (i * 89.3 + Math.sin(t * .0006 + i) * 30 + t * sp) % H, r = 1 + (i % 3) * .7;
      g.fillStyle = `rgba(255,236,190,${.18 + .14 * Math.sin(t * .002 + i)})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    g.restore();
  }
  /* the page's own pointerup is replaced by TownUX, so the battle listens for a plain click itself (no drag = click) */
  /* v98.1078 · the cell under the mouse, tracked here so it works in village fights too (field-host.js keeps its own hoverCell on the battle-field page) */
  cv.addEventListener('pointermove', e => { try { const w = world(e); tbHover = anchorAt(inv(w.x, w.y)) } catch (x) { tbHover = null } }); cv.addEventListener('pointerleave', () => { tbHover = null });
  { let down = null; cv.addEventListener('pointerdown', e => { if (e.button === 0) down = { x: e.clientX, y: e.clientY } }, true);
    /* v98.358 · pointing at a character / monster: white edge + a short info window; clicking marks it with the grey crystal */
    const unitAt = wp => { let best = null, by = -1e9; for (const u of st.units) { if (u.hp <= 0 || u.deadAt) continue; const g0 = inv(wp.x, wp.y), p = project(u.vu, u.vv); const same = inBlock(u, g0), box = !(LIVE()?.bird() > .5) && Math.abs(wp.x - p.x) < 30 && wp.y < p.y + 6 && wp.y > p.y - UNIT * 1.5; if ((same || box) && p.y > by) { best = u; by = p.y } } return best };
    cv.addEventListener('pointermove', e => { if (!st || e.pointerType === 'touch') return; const u = unitAt(world(e)); if (u !== hoverU) { hoverU = u; cv.style.cursor = u ? 'pointer' : ''; inspectSync() } });
    cv.addEventListener('pointerleave', () => { if (hoverU) { hoverU = null; inspectSync() } });
    cv.addEventListener('pointerdown', e => { if (e.button !== 0 || !st) return; const u = unitAt(world(e)); if (u && u !== pickU) { pickU = u; sfx('cast', .15); inspectSync(); if (u.side === 'monster' && u.hp > 0) { try { FB.setTarget(st, u.id) } catch (e) { } } handSync() } else if (!u && pickU && !hoverU) { /* clicking the ground keeps the mark: it clears when that unit acts or falls */ } }, true);
    cv.addEventListener('pointerup', e => { if (e.button !== 0 || !down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5; down = null; if (LIVE()?.moved()) { /* the view was turned */ } else if (moved && !LIVE()) { userCam = true; try { follow = false } catch (e) { } } else if (!EDIT) { if (window.__SANDBOX?.armed) window.__SANDBOX.clickCell(inv(world(e).x, world(e).y)); else if (deploy) deployClick(world(e)); else click(world(e)) } }, true);
    cv.addEventListener('wheel', () => { if (LIVE()) return; userCam = wheeled = true; try { follow = false } catch (e) { } }, true) }
  /* runs before the frame's camera transform: TownUX re-centres on the village hero every frame, so the arena has to win after it */
  function pre() { if (st && userCam) { try { follow = false } catch (e) { } }   /* v98.354 · zoom / drag: the village must not pull the camera back to the hero's house */
    if (st && (!userCam || cine)) focusCamera(); else if (kick.roll) { kick.roll = 0; cv.style.transform = '' } }

  /* ---------- v98.21 · stick / gamepad / keys (js/touch-controls.js): a tile cursor on the grid ----------
     stick = move the cursor one tile every 150 ms along the floor axes · A = click that tile (walk / target / attack) · hold A = ring (attack the target · end turn · undo · auto)
     LB / RB = next / previous enemy (like Tab). Mouse use hides the cursor again. */
  let padCur = null, padOn = false, padAt = 0;
  const padHeroCell = () => { const h = FB.hero(st); return { u: Math.floor(h.u), v: Math.floor(h.v) } };
  /* v98.628 · out of crystals = the turn is over: the facing picker opens by itself (no cancel) and picking a direction ends the turn */
  setInterval(() => { if (!ON || !st || EDIT || busy || facing || pauseEl || st.outcome || st.turn !== 'hero' || FB.crystals(st) > 0) return; if (document.hidden) return; endHeroTurn(true) }, 350);
  const padReady = () => st && !busy && !st.outcome && st.turn === 'hero' && !facing && !pauseEl;
  function padStep(v) {
    if (!padReady()) return; const now = performance.now(); if (now < padAt) return; padAt = now + 150;
    if (!padCur) padCur = padHeroCell();
    let du = v.x / 2 + v.y, dv = v.y - v.x / 2; const l = Math.hypot(du, dv) || 1; du /= l; dv /= l;
    const m = Math.max(Math.abs(du), Math.abs(dv)), su = Math.abs(du) > m * .45 ? Math.sign(du) : 0, sv = Math.abs(dv) > m * .45 ? Math.sign(dv) : 0;
    const nu = padCur.u + su, nv = padCur.v + sv; if (cells.has(nu + ',' + nv)) padCur = { u: nu, v: nv }; padOn = true;
  }
  const padEnemyAt = c => c && FB.monsters(st).find(u => u.hp > 0 && inBlock(u, { u: c.u + .5, v: c.v + .5 }));
  function padConfirm() { if (!padReady()) return; if (!padCur) padCur = padHeroCell(); padOn = true; const p = project(padCur.u + OFF, padCur.v + OFF); click({ x: p.x, y: p.y - 4 }) }
  function padTarget(d) {
    if (!padReady()) return; const ms = FB.monsters(st).filter(m => m.hp > 0); if (!ms.length) return;
    const i = ms.findIndex(m => m.id === (pend?.id || st.target)), m = ms[i < 0 ? (d < 0 ? ms.length - 1 : 0) : (i + (d < 0 ? ms.length - 1 : 1)) % ms.length]; pend = null; padOn = true; padCur = { u: Math.floor(m.u), v: Math.floor(m.v) }; onEnemy(m);
  }
  function padContext() {
    if (!padReady() || !padOn && !padCur) return padReady() ? { kind: 'cell', id: 'cell', icon: 'map', label: 'เลื่อนเคอร์เซอร์ด้วยจอยสติ๊ก', options: padOptions() } : null;
    const c = padCur || padHeroCell(), m = padEnemyAt(c), tg = st.target && st.units.find(u => u.id === st.target && u.hp > 0);
    const label = m ? (pend && pend.id === m.id ? 'โจมตี ' : 'เล็ง ') + (m.name || m.label || m.kind || m.id) : 'เดินไปช่องนี้';
    return { kind: 'cell', id: 'cell', icon: m ? 'battle' : 'map', label, options: padOptions(!!tg) };
  }
  function padOptions(hasTarget) {
    const o = [];
    if (hasTarget !== false) o.push({ label: 'โจมตีเป้าหมาย', icon: 'battle', run: () => { const t = st.target && st.units.find(u => u.id === st.target && u.hp > 0); if (t) { pend = null; onEnemy(t); setTimeout(() => padReady() && onEnemy(t), 60) } } });
    o.push({ label: 'จบเทิร์น', icon: 'calendar', run: () => endHeroTurn() }, { label: 'ย้อนเดิน', icon: 'guard', run: () => undoWalk() }, { label: 'ออโต้', icon: 'gear', run: () => setAuto(!auto) });
    return o;
  }
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') padOn = false }, true);
  window.TownBattle = { floatText, dev: { auto: on => { if (on == null) return auto; devAuto = !!on; setAuto(!!on); return auto } }, units: () => st?.units, outline: u => outlineOf(u), userCam: zoomed => { userCam = true; if (zoomed) wheeled = true }, refocus: () => { cam.set = false; userCam = wheeled = false; userZ = 1 }, camera: () => ({ on: held ? inspectU : cine ? cine.b : shot ? shot.b : lookU || FB.actor(st), user: userCam, close: !!cine, zoom: cam.z / baseZoom() }), tint: (u, k) => { if (u && TINT[k]) u.tint = { k, t0: now() } }, calm: () => !!st && !busy && !cine && Math.abs(vel.x) + Math.abs(vel.y) < 6 && st.turn === 'hero' && !anims.length && !effects.length && !texts.length, fx: (k, a, b, o) => fx(k, a, b, o), shiftCam: (dx, dy) => { cam.x += dx; cam.y += dy }, pad: { menuOpen: () => !!(pauseEl || facing), cursor: () => padCur, step: padStep, confirm: padConfirm, target: padTarget, context: padContext, end: () => padReady() && endHeroTurn(), undo: () => !busy && undoWalk(), auto: () => setAuto(!auto), ready: padReady }, pre, active: () => ON, click, draw, state: () => st, reach: () => (busy ? null : reachMap), cells: () => cells, hero: () => st && FB.hero(st), monster: () => st && FB.monster(st), target: id => st && FB.setTarget(st, id),
    act: { undo: undoWalk, walkTo, attackPlan: id => st && FB.autoAttack(st, id), skill: allySkillAct, order: (id, o) => { FB.setOrder(st, id, o); hudSync() }, move: heroMove, end: endHeroTurn, card: (group, i) => { const b = hand?.querySelector(`.fb-card[data-group="${group}"][data-i="${i}"]`); return b ? cardClick(b) : null }, crystal: crystalAct }, busy: () => busy };
})();
