/* v98.1554 · Does a fixed scene really offer different ways to win? Plays one scene with several PLANS (routes / orders of targets) and prints them side by side.
     node tools/simulate-tactics.cjs [scene=convoyPass] [runs=12] [level=8,12]   (one process per level runs faster)     MAPS=<path of another set-pieces.js> to compare with an older layout
   A plan = the hero's list of goals, done in order: a cell to reach ({u,v}) or an enemy to kill ('horn1', 'cap', or '*' = the nearest). The companions follow the hero while
   walking and charge once the target is within 4 cells. The bot plays its strongest card each time, so it stays below a careful player: read the numbers AGAINST each other. */
'use strict';
const path = require('path'), J = f => path.join(__dirname, '..', 'js', f);
global.window = global;
const D = require(J('tactics-decks.js')); require(J('elements.js'));
const B = require(J('flat-battle.js')), P = require(J('progression.js')), SP = require(process.env.MAPS ? path.resolve(process.env.MAPS) : J('set-pieces.js'));
const ID = process.argv[2] || 'convoyPass', RUNS = +process.argv[3] || 12, LEVELS = (process.argv[4] || '8,12').split(',').map(Number);
/* tf:choke / tf:ledge = the random fields of js/tactic-fields.js: a new field and a new team every fight · BIOME=forest the land · DANG=.5 the danger of the place · N=4 foes (default: what the world map sends) */
const TF = ID.startsWith('tf:') && require(J('tactic-fields.js')), DANG = +(process.env.DANG || .5);
let SC = TF ? null : SP.get(ID);
const BIOME = process.env.BIOME || 'forest';
function nextField(problem, k) {
  let s = 1000 + k * 7919; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) r();
  global.document ||= { getElementById: () => null }; const all = require(J('world-gen.js')).FOES?.[BIOME] || global.WorldGen.FOES[BIOME], n = +process.env.N || Math.max(2, Math.min(5, 2 + Math.round(DANG * 2))); let t;
  for (let i = 0; i < 4000; i++) { t = TF.plan({ biome: BIOME, foe: all[Math.floor(r() * all.length)], n, allowed: all, dang: DANG, rnd: r, river: problem === 'bridge', road: problem === 'road', ambush: problem === 'ring' }); if (t.tf.startsWith(problem)) break } if (!t.tf.startsWith(problem)) throw Error(problem + ' is not used in ' + BIOME);
  const [p, seed, edge] = t.tf.split(':'), sc = TF.get(p, +seed, +edge, BIOME), at = TF.place(sc, t.kinds); const bad = TF.check(sc); if (bad.length) throw Error(bad.join() + sc.map.join('\n')); const [one, two] = sc.ways;
  SC = { ...sc, enemies: t.kinds.map((kind, i) => ({ id: at[i].role + i, kind, ...at[i], hp: i ? 1.2 + DANG * .6 : (1.4 + DANG * .8) * .85, range: MON[kind].range || 1 })) }; return { short: one, long: two } }
const mid = (path, q) => { const c = path[Math.floor(path.length * q)]; return { u: c.u, v: c.v } }, shooter = () => { const l = SC.enemies.find(e => e.role === 'lookout'); return l ? [l.id] : [] }, gate = () => { const l = SC.enemies.find(e => e.role === 'gate'); return l ? [l.id] : [] };
const TF_PLANS = {
  'ตีตัวใกล้สุด': () => ['*'],
  'ล้มตัวเฝ้าก่อน': () => [...gate(), '*'],
  'เก็บตัวยิงก่อน': () => ({ go: [...shooter(), '*'], allies: 'charge' }),
  'อ้อมทางยาว รวมพลแล้วเก็บตัวยิง': w => [{ ...mid(w.long, .5), regroup: 1 }, ...shooter(), '*'],
  'อ้อมทางยาวแล้วตีจากด้านข้าง': w => ({ go: [mid(w.long, .6), '*'], allies: 'charge' }),
  'ยันหน้าทางเข้า ให้พวกมันออกมา': w => ({ go: [{ ...mid(w.short, .15), wait: 2 }, '*'], allies: 'charge' }) };
/* goals: 'id' = kill it · '*' = the nearest foe · '*kind' = every one of that kind, nearest first · {u,v} = walk there · {u,v,hold:1} = stand there to the end · {u,v,wait:n} = stand there until round n · {u,v,regroup:1} = wait there for the companions
   {u,v,pull:1} = stand on a lever of sc.tide until it is pulled · lure: {u,v} = while the boss is on dry ground, wait there
   send: { 0: {u,v} } = the first companion walks to that winch of sc.chain and stays · until: 'climbs' = only as long as something may still climb out of the river
   run: 1 = on the way to a cell he walks first and fights only with what is left (without it he stops to hit whatever is in reach)
   spare: 1 = (the captain of milPen) weaken him, then leave the last blow to Mil
   allies (default: follow while walking, charge at a target): 'guard' = they stay where they start · 'charge' = always */
const GATE_AT = [{ u: -1, v: 2 }, { u: 0, v: 4 }, { u: 1, v: 2 }];   /* Bram stands in the gate */
const DOOR_AT = [{ u: -1, v: 2 }, { u: 0, v: 3 }, { u: 1, v: 2 }], DOOR = {
  'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: DOOR_AT },
  'ห้องใกล้ กลาง ไกล': { go: [{ u: 3, v: 2 }, { u: -3, v: -1 }, 'keys', { u: 4, v: -4 }, { u: 0, v: 2, hold: 1 }], allies: 'charge', at: DOOR_AT },
  'ห้องไกลก่อน': { go: ['keys', { u: 4, v: -4 }, { u: -3, v: -1 }, { u: 3, v: 2 }, { u: 0, v: 2, hold: 1 }], allies: 'charge', at: DOOR_AT },
  'ตัวเอกไปห้องไกล เพื่อนไปกลางกับใกล้': { go: ['keys', { u: 4, v: -4 }, { u: 0, v: 2, hold: 1 }], allies: 'charge', at: DOOR_AT, send: { 0: { u: -3, v: -1 }, 2: { u: 3, v: 2 } } } };
/* v98.1798 · Kier's scenes. at[0] = Kier; locked armour: nobody but a hit from the side or the back counts */
const ALONE_AT = [{ u: 0, v: -3 }, { u: 1, v: 4 }, { u: 0, v: 5 }], TRIAL_AT = [{ u: 0, v: 3 }, { u: 1, v: 4 }, { u: -2, v: 4 }], NIGHT = { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge' }, 'ตัวเอกล่อ เพื่อนอ้อม': { go: [{ u: 0, v: 1, wait: 2 }, '*'], allies: 'charge' } };
const ROAD_AT = [{ u: 0, v: 3 }, { u: -3, v: 1 }, { u: 3, v: 1 }], ROAD_PLAN = { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: ROAD_AT }, 'เฝ้าช่องกลางคนเดียว': { go: [{ u: 0, v: 0, hold: 1 }], allies: 'charge', at: ROAD_AT }, 'เพื่อนเฝ้าซ้ายขวา เรากันช่องกลาง': { go: [{ u: 0, v: -1, hold: 1 }], allies: 'charge', at: ROAD_AT, send: { 1: { u: -4, v: 0 }, 2: { u: 4, v: 0 } } } };
const PLANS = {
 /* v98.1817 · the trials of the classes (js/quests-class.js): the lead alone with lent cards */
 sealWarrior: { 'ตีตัวใกล้สุด': ['*'], 'ฝ่ากลางไปหาหัวหน้า': { go: ['cap'], run: 1 }, 'อ้อมข้าง': { go: [{ u: 4, v: 1 }, { u: 3, v: -3 }, 'cap'], run: 1 } },
 sealRanger: { 'ยืนยิงที่เดิม': ['*'], 'ขึ้นเนินแล้วยิง': { go: [{ u: -3, v: 3, hold: 1 }] , run: 1 } },
 sealMage: { 'ตัวใกล้สุด': ['*dummy'], 'ตามลำดับ': ['d1', 'd2', 'd3', 'd4'], 'ไปหาตัวที่แพ้การ์ดในมือ': { go: ['*'], suit: 1 } },
 sealCleric: { 'ตีตัวใกล้สุด': ['*'], 'ยืนข้างคนเจ็บ ไม่ฟื้น': { go: [{ u: 0, v: -3, hold: 1 }] }, 'ยืนข้างคนเจ็บ แล้วฟื้น': { go: [{ u: 0, v: -3, hold: 1 }], tend: 1 } },
 knightNight: NIGHT, knightNightFew: NIGHT, knightNightKier: NIGHT, knightNightKierFew: NIGHT,
 /* v98.1803 · Nadia (WHO=nadia) */
nadiaQuay: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 3, v: -1 }, { u: -4, v: 4 }, { u: -2, v: 4 }] } },
nadiaRope: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: -5 }, { u: -1, v: 3 }, { u: 1, v: 3 }] }, 'ตามเชือก': { go: ['*'], rope: 'one', allies: 'charge', at: [{ u: 0, v: -5 }, { u: -1, v: 3 }, { u: 1, v: 3 }] }, 'ให้เพื่อนไปรอก่อน': { go: ['*'], rope: 'two', allies: 'charge', at: [{ u: 0, v: -5 }, { u: -1, v: 3 }, { u: 1, v: 3 }] } },
nadiaRopeLate: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: -5 }, { u: -1, v: 3 }, { u: 1, v: 3 }] }, 'ตามเชือก': { go: ['*'], rope: 'one', allies: 'charge', at: [{ u: 0, v: -5 }, { u: -1, v: 3 }, { u: 1, v: 3 }] } },
 /* v98.1804 · Olwen (WHO=olwen) */
 olwenForge: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: -1, v: 4 }, { u: -1, v: 2 }, { u: 1, v: 2 }] }, 'ซ่อมคนเดียว': { go: ['*'], rope: 'one', allies: 'charge', at: [{ u: -1, v: 4 }, { u: -1, v: 2 }, { u: 1, v: 2 }] }, 'ให้เพื่อนไปรอก่อน': { go: ['*'], rope: 'two', allies: 'charge', at: [{ u: -1, v: 4 }, { u: -1, v: 2 }, { u: 1, v: 2 }] } },
 olwenWild: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: 0 }, { u: -1, v: 4 }, { u: 1, v: 4 }] }, 'ดับคนเดียว': { go: [{ u: 4, v: 2 }, { u: 4, v: -3 }, { u: -4, v: -3 }, { u: -4, v: 2 }, { u: 0, v: 1, hold: 1 }], put: 1, allies: 'charge', at: [{ u: 0, v: 0 }, { u: -1, v: 4 }, { u: 1, v: 4 }] }, 'แบ่งกันคนละกอง': { go: [{ u: 4, v: -3 }, { u: -4, v: -3 }, { u: 4, v: 2 }, { u: -4, v: 2 }, { u: 0, v: 1, hold: 1 }], put: 2, allies: 'charge', at: [{ u: 0, v: 0 }, { u: -1, v: 4 }, { u: 1, v: 4 }] } },
 /* v98.1806 · Mil (WHO=mil) */
 milRoad: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 1, v: 3 }, { u: -1, v: 3 }, { u: 0, v: 4 }] } },
 milFold: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: 2 }, { u: -1, v: 0 }, { u: 1, v: 0 }] }, 'ยืนเฝ้าประตูเอง': { go: [{ u: 0, v: 2, hold: 1 }], allies: 'charge', at: [{ u: 1, v: 3 }, { u: -1, v: 0 }, { u: 1, v: 0 }] } },
 milHunters: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: 4 }, { u: -1, v: 4 }, { u: 1, v: 4 }] }, 'ยืนอยู่กับที่': { go: [{ u: 0, v: 3, hold: 1 }], soft: 1, allies: 'charge', at: [{ u: 0, v: 4 }, { u: -1, v: 4 }, { u: 1, v: 4 }] }, 'เดินนำไปล่อ': { go: [{ u: -3, v: -1, hold: 1 }], soft: 1, allies: 'charge', at: [{ u: 0, v: 4 }, { u: -1, v: 4 }, { u: 1, v: 4 }] } },
 ...Object.fromEntries(['milPen', 'milPenAlone'].map(k => [k, { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: 3 }, { u: 1, v: 4 }, { u: -2, v: 4 }] }, 'ตีลูกน้อง แล้วยืนรอ': { go: ['*soldier', { u: 0, v: 1, wait: 9 }, '*'], allies: 'charge', at: [{ u: 0, v: 3 }, { u: 1, v: 4 }, { u: -2, v: 4 }] }, 'ตรงไปหาหัวหน้า': { go: ['cap', '*'], allies: 'charge', at: [{ u: 0, v: 3 }, { u: 1, v: 4 }, { u: -2, v: 4 }] }, 'เว้นหัวหน้าให้มิล': { go: ['*soldier', 'cap'], spare: 1, allies: 'charge', at: [{ u: 0, v: 3 }, { u: 1, v: 4 }, { u: -2, v: 4 }] } }])),
 /* v98.1805 · Orla (WHO=orla) */
 orlaBed: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: -1, v: -3 }, { u: -2, v: -1 }, { u: 2, v: -1 }] }, 'ยืนข้างอย่างเดียว': { go: ['*'], soft: 1, allies: 'charge', at: [{ u: -1, v: -3 }, { u: -2, v: -1 }, { u: 2, v: -1 }] }, 'ยืนเฝ้าเปล': { go: [{ u: 0, v: -3, hold: 1 }], soft: 1, allies: 'charge', at: [{ u: -1, v: -3 }, { u: -2, v: -1 }, { u: 2, v: -1 }] } },
 orlaNight: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: 0 }, { u: -1, v: 4 }, { u: 1, v: 4 }] }, 'รักษาคนเดียว': { go: [{ u: 4, v: 0 }, { u: 0, v: -3 }, { u: -4, v: 0 }, { u: 0, v: 1, hold: 1 }], put: 1, allies: 'charge', at: [{ u: 0, v: 0 }, { u: -1, v: 4 }, { u: 1, v: 4 }] }, 'แบ่งกันคนละคน': { go: [{ u: 4, v: 0 }, { u: -4, v: 0 }, { u: 0, v: -3 }, { u: 0, v: 1, hold: 1 }], put: 2, allies: 'charge', at: [{ u: 0, v: 0 }, { u: -1, v: 4 }, { u: 1, v: 4 }] } },
 ...Object.fromEntries(['orlaPost', 'orlaPostIll'].map(k => [k, { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: -1, v: 2 }, { u: -1, v: -1 }, { u: 1, v: -1 }] }, 'รักษาคนเดียว': { go: ['*'], ward: 1, allies: 'charge', at: [{ u: -1, v: 2 }, { u: -1, v: -1 }, { u: 1, v: -1 }] }, 'แบ่งฝั่งกัน': { go: ['*'], ward: 2, allies: 'charge', at: [{ u: -1, v: 2 }, { u: -1, v: -1 }, { u: 1, v: -1 }] } }])),
 olwenRoad: ROAD_PLAN, olwenRoadShaky: ROAD_PLAN,
 /* v98.1802 · Luna (WHO=luna) */
 lunaRuin: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: 4 }, { u: -1, v: 4 }, { u: 1, v: 4 }] } },
 lunaPage: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: 0 }, { u: -1, v: 4 }, { u: 1, v: 4 }] }, 'ปิดจุดคนเดียว ขวา บน ซ้าย': { go: [{ u: 4, v: -1 }, { u: 0, v: -4 }, { u: -4, v: -1 }], allies: 'charge', at: [{ u: 0, v: 0 }, { u: -1, v: 4 }, { u: 1, v: 4 }] }, 'แบ่งกันไป': { go: [{ u: 4, v: -1 }, { u: 0, v: -4 }], allies: 'charge', send: { 1: { u: -4, v: -1 } }, at: [{ u: 0, v: 0 }, { u: -1, v: 4 }, { u: 1, v: 4 }] }, 'ยืนปิดทีละจุด': { go: [{ u: 4, v: -1 }, { u: 0, v: -4 }, { u: -4, v: -1 }], put: 1, allies: 'charge', at: [{ u: 0, v: 0 }, { u: -1, v: 4 }, { u: 1, v: 4 }] }, 'ยืนปิดคนละจุด': { go: [{ u: 4, v: -1 }, { u: 0, v: -4 }, { u: -4, v: -1 }], put: 2, allies: 'charge', at: [{ u: 0, v: 0 }, { u: -1, v: 4 }, { u: 1, v: 4 }] } },
 lunaVault: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: 4 }, { u: -1, v: 4 }, { u: 1, v: 4 }] } },
 lunaVaultHeld: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: -4 }, { u: -1, v: 4 }, { u: 1, v: 4 }] }, 'ไปแก้มัดก่อน': { go: [{ u: 0, v: -3 }, '*'], allies: 'charge', at: [{ u: 0, v: -4 }, { u: -1, v: 4 }, { u: 1, v: 4 }] } },
 /* v98.1799 · Sigrid (WHO=sigrid) */
 renThree: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 1, v: 3 }, { u: -1, v: 3 }, { u: 0, v: 4 }] } },
 renWrongMan: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: -4, v: -1 }, { u: -1, v: 4 }, { u: 1, v: 4 }] }, 'ยืนขวาง แล้วพาออก': { go: [{ u: 1, v: -2, wait: 4 }, 'w1', 'w2', 'w3', { u: 4, v: 4 }, { u: 5, v: 4 }], allies: 'charge', at: [{ u: -4, v: -1 }, { u: -1, v: 4 }, { u: 1, v: 4 }] } },
 pineGrave: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: -3 }, { u: 1, v: 4 }, { u: -1, v: 4 }] }, 'ทางกลางไปหาเบิร์ก': { go: [{ u: 0, v: -2 }, '*'], allies: 'charge', at: [{ u: 0, v: -3 }, { u: 1, v: 4 }, { u: -1, v: 4 }] }, 'อ้อมโคลนไปหาเบิร์ก': { go: [{ u: -3, v: 1 }, { u: -1, v: -3 }, '*'], allies: 'charge', at: [{ u: 0, v: -3 }, { u: 1, v: 4 }, { u: -1, v: 4 }] } },
 emptyDen: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: -1, v: 5 }, { u: 1, v: 5 }, { u: 1, v: 4 }] } },
 shadowPack: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 1, v: 3 }, { u: -1, v: 3 }, { u: 0, v: 4 }] } },
 shadowPackLate: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: -1 }, { u: -1, v: 3 }, { u: 1, v: 3 }] }, 'ไปหาเรน': { go: [{ u: 0, v: 0 }, '*'], allies: 'charge', at: [{ u: 0, v: -1 }, { u: -1, v: 3 }, { u: 1, v: 3 }] } },
 bergBait: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: 5 }, { u: -1, v: 3 }, { u: 1, v: 3 }] }, 'ปลุกซ้ายแล้วขวา': { go: [{ u: -3, v: -1 }, { u: 3, v: -1 }, { u: 0, v: 4 }], allies: 'charge', at: [{ u: 0, v: 5 }, { u: -1, v: 3 }, { u: 1, v: 3 }] }, 'ปลุกคนละข้าง แล้วไล่หมาป่า': { go: [{ u: 3, v: -1 }, { u: 0, v: 4 }], allies: 'charge', send: { 1: { u: -3, v: -1 } }, at: [{ u: 0, v: 5 }, { u: -1, v: 3 }, { u: 1, v: 3 }] }, 'ปลุกคนเดียวแล้วถอย': { go: [{ u: -3, v: -1 }, { u: 0, v: 4 }], allies: 'charge', at: [{ u: 0, v: 5 }, { u: -1, v: 3 }, { u: 1, v: 3 }] } },
 stampede: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: 1 }, { u: -1, v: 4 }, { u: 1, v: 4 }] }, 'ยืนข้างเบิร์ก': { go: [{ u: 1, v: 1, hold: 1 }], allies: 'charge', at: [{ u: 0, v: 1 }, { u: -1, v: 4 }, { u: 1, v: 4 }] } },
 'stampede.123': { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: 1 }, { u: -1, v: 4 }, { u: 1, v: 4 }] }, 'ยืนข้างเบิร์ก': { go: [{ u: 1, v: 1, hold: 1 }], allies: 'charge', at: [{ u: 0, v: 1 }, { u: -1, v: 4 }, { u: 1, v: 4 }] } },
 'stampede.456': { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: 1 }, { u: -1, v: 4 }, { u: 1, v: 4 }] }, 'ยืนข้างเบิร์ก': { go: [{ u: 1, v: 1, hold: 1 }], allies: 'charge', at: [{ u: 0, v: 1 }, { u: -1, v: 4 }, { u: 1, v: 4 }] } },
 sigridPass: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: -1 }, { u: 1, v: 4 }, { u: 0, v: 5 }] }, 'ไปยืนข้างซิกริดแล้วอยู่': { go: [{ u: 0, v: 0, hold: 1 }], allies: 'charge', at: [{ u: 0, v: -1 }, { u: 1, v: 4 }, { u: 0, v: 5 }] } },
 sigridWolves: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: -3 }, { u: 1, v: 4 }, { u: 0, v: 5 }] }, 'ช่องกลางไปหาซิกริด': { go: [{ u: 0, v: -2 }, '*'], allies: 'charge', at: [{ u: 0, v: -3 }, { u: 1, v: 4 }, { u: 0, v: 5 }] }, 'ช่องขวาไปหาซิกริด': { go: [{ u: 4, v: 0 }, { u: 1, v: -3 }, '*'], allies: 'charge', at: [{ u: 0, v: -3 }, { u: 1, v: 4 }, { u: 0, v: 5 }] } },
 sigridSeventh: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 1, v: 1 }, { u: 1, v: 3 }, { u: -1, v: 3 }] }, 'ยืนข้างไอนาร์': { go: [{ u: 0, v: 0, hold: 1 }], allies: 'charge', at: [{ u: 1, v: 1 }, { u: 1, v: 3 }, { u: -1, v: 3 }] } },
 northGate: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: [{ u: 0, v: 3 }, { u: 1, v: 2 }, { u: 1, v: 1 }] }, 'ซ้ายใกล้ กลาง ขวา': { go: [{ u: -3, v: 0 }, { u: 0, v: -2 }, { u: -4, v: -3 }, { u: 4, v: -3 }, { u: 3, v: 0 }, { u: 0, v: 1, hold: 1 }], allies: 'charge', at: [{ u: 0, v: 3 }, { u: 1, v: 2 }, { u: 1, v: 1 }] }, 'แบ่งกันไป': { go: [{ u: -3, v: 0 }, { u: -4, v: -3 }, { u: 0, v: -2 }, { u: 0, v: 1, hold: 1 }], allies: 'charge', at: [{ u: 0, v: 3 }, { u: 1, v: 2 }, { u: 1, v: 1 }], send: { 1: { u: 3, v: 0 }, 2: { u: 4, v: -3 } } } },
 kierAlone: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: ALONE_AT }, 'ช่องซ้ายไปหาเคียร์': { go: [{ u: -2, v: 0 }, { u: 0, v: -2 }, '*'], allies: 'charge', at: ALONE_AT }, 'ช่องขวาไปหาเคียร์': { go: [{ u: 2, v: 0 }, { u: 0, v: -2 }, '*'], allies: 'charge', at: ALONE_AT } },
 kierTrial: { 'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: TRIAL_AT }, 'ตรงไปหาหัวหน้า': { go: ['cap', '*'], allies: 'charge', at: TRIAL_AT }, 'ยืนรอ ให้เพื่อนไป': { go: [{ u: -1, v: 3, wait: 8 }, '*'], allies: 'charge', at: TRIAL_AT } },
 stoneDoorHelp: DOOR, stoneDoorShut: DOOR,
 closedGate: {
  'ตีตัวใกล้สุด': { go: ['*'], allies: 'charge', at: GATE_AT },
  'ไปหาทีละคน ซ้าย กลาง ขวา': { go: [{ u: -3, v: 0 }, { u: 0, v: -2 }, { u: 3, v: 0 }, { u: 0, v: 3, hold: 1 }], allies: 'charge', at: GATE_AT },
  'กลาง แล้วขวา เพื่อนไปซ้าย': { go: [{ u: 0, v: -2 }, { u: 3, v: 0 }, { u: 0, v: 3, hold: 1 }], allies: 'charge', at: GATE_AT, send: { 0: { u: -3, v: 0 } } },
  'ทีมแยกสามทาง': { go: [{ u: 1, v: -1 }, { u: 0, v: 3, hold: 1 }], allies: 'charge', at: GATE_AT, send: { 0: { u: -3, v: -1 }, 2: { u: 3, v: 0 } } } },
 denMouth: { 'ตีตัวใกล้สุด': ['*'], 'ขึ้นเนินขวาก่อน': [{ u: 4, v: -2, wait: 3 }, '*'], 'ตั้งรับที่ทางเข้า': [{ u: 0, v: 5, wait: 3 }, '*'] },
 denHall: { 'ตีตัวใกล้สุด': ['*'], 'ยันช่องแคบตะวันตก': [{ u: -4, v: 2, wait: 3 }, '*'], 'ตั้งรับที่ทางเข้า': [{ u: 0, v: 6, wait: 3 }, '*'] },
 denLair: { 'ตีตัวใกล้สุด': ['*'], 'บุกจ่าฝูงตรง ๆ': ['boss'], 'อ้อมทางลาดตะวันตก': [{ u: -5, v: -1 }, 'boss'], 'ตั้งรับที่คอทางเข้า': [{ u: -1, v: 5, wait: 4 }, '*'], 'ล้มลูกฝูงก่อน': ['w1', 'w2', 'w3', 'boss'] },
 convoyPass: {
  'ตีตัวใกล้สุด': ['*'],
  'บุกถนนกลาง → หัวหน้า': ['cap'],
  'ผาเหนือ → หัวหน้า': [{ u: -5, v: -5 }, 'ape', 'horn1', { u: 5, v: -5 }, 'cap'],
  'ร่องน้ำใต้ → หัวหน้า': [{ u: -3, v: 2 }, 'g4', 'horn2', 'cap'],
  'ตัดแตรทั้งคู่ก่อน': [{ u: -5, v: -5 }, 'ape', 'horn1', 'horn2', 'cap'] },
 hungerPit: {
  'ตีตัวใกล้สุด': ['*'],
  'บุกบอสทันที': ['boss'],
  'ปมกลาง → ตะวันตก → ตะวันออก': ['rootC', 'rootW', 'rootE', { u: 0, v: -1, regroup: 1 }, 'boss'],
  'ปมตะวันตก → ตะวันออก → กลาง': ['rootW', 'rootE', 'rootC', { u: 0, v: -1, regroup: 1 }, 'boss'],
  'ตัดกลางกับตะวันตก แล้วบุก': ['rootC', 'rootW', { u: 0, v: -1, regroup: 1 }, 'boss'] },
 dragonLair: {
  'ตีตัวใกล้สุด': ['*'],
  'บุกมังกรทันที': ['boss'],
  'วนขอบปล่องจากตะวันตก': ['coreW', 'coreN', 'coreE', 'boss'],
  'วนขอบปล่องจากตะวันออก': ['coreE', 'coreN', 'coreW', 'boss'],
  'ตัดสองข้าง แล้วบุก': ['coreW', 'coreE', 'boss'] },
 campDefense: {
  'ไล่ตีตัวใกล้สุด': ['*'],
  'ล้อมเตียงไว้': { go: [{ u: 0, v: 1, hold: 1 }], allies: 'guard', at: [{ u: 0, v: -1 }, { u: 1, v: 0 }, { u: -1, v: 0 }] },
  'อุดช่องรั้ว': { go: [{ u: 1, v: 3, hold: 1 }], allies: 'guard', at: [{ u: 0, v: -3 }, { u: 3, v: 0 }, { u: -3, v: 0 }] },
  'ตัวเอกคุมเนินเหนือ เพื่อนเฝ้าในรั้ว': { go: [{ u: 0, v: -3, hold: 1 }], allies: 'charge' } },
 moonGuard: {
  'ไล่ตีตัวใกล้สุด': ['*'],
  'อุดบันไดสามทาง': { go: [{ u: 0, v: -2, hold: 1 }], allies: 'guard', at: [{ u: -2, v: 0 }, { u: 2, v: 0 }, { u: 0, v: 2 }] },
  'ล่อเข้าวงแสง': { go: [{ u: 0, v: -1, hold: 1 }], allies: 'guard', at: [{ u: -1, v: 0 }, { u: 1, v: 0 }, { u: 0, v: 1 }] } },
 festivalRaid: {
  'ตีตัวใกล้สุด': ['*'],
  'ยึดเวที': [{ u: 4, v: 1, wait: 5 }, '*'],
  'รอในซอกแผง': [{ u: -4, v: 2, wait: 5 }, '*'],
  'ล้มหมาก่อน': ['*wolf', '*'] },
 rootHall: {
  'ตีตัวใกล้สุด': ['*'],
  'บุกลำต้นทันที': ['boss'],
  'โค่น + หลบแนวฟาด': { go: ['boss'], dodge: 1, allies: 'charge' },
  'ตัดรากหน้า 1 เส้น แล้วโค่น + หลบ': { go: ['rootA', 'boss'], dodge: 1 },
  'ตัดรากคู่หน้า แล้วโค่น + หลบ': { go: ['rootA', 'rootB', 'boss'], dodge: 1 },
  'ค้ำแทนราก เหนือ → กลาง → ใต้': [{ u: -1, v: -4, spot: 1 }, { u: 2, v: 0, spot: 1 }, { u: -1, v: 4, spot: 1 }, 'boss'],
  'ค้ำแทนราก กลางก่อน': [{ u: 2, v: 0, spot: 1 }, { u: -1, v: -4, spot: 1 }, { u: -1, v: 4, spot: 1 }, 'boss'] },
 millStore: {
  'ตีตัวใกล้สุด': ['*'],
  'บุกหัวหน้าทันที': ['boss'],
  'บุกหัวหน้า ใช้การ์ดเงียบ': { go: ['boss'], quiet: 1 },
  'พังแตรก่อน แล้วโค่น': ['horn', 'boss'],
  'โม่ → หมา → ยาม → แตร → หัวหน้า': [{ u: -2, v: 1, bar: 1 }, 'd1', 'n1', 'horn', 'boss'],
  'หมุนโม่ แล้วบุก': [{ u: -2, v: 1, bar: 1 }, 'boss'],
  'ลงกลอนเหนือ → พังแตร → หัวหน้า': { go: [{ u: 3, v: -5, bar: 1 }, 'horn', 'boss'], quiet: 1 },
  'ทางคุย: ลงกลอน 2 บาน แล้วพังแตร': { go: ['n1', { u: 3, v: -5, bar: 1 }, 'horn', { u: 3, v: 5, bar: 1 }, 'boss'], quiet: 1 } },
 sluiceHall: {
  'ตีตัวใกล้สุด': ['*'],
  'บุกผู้เฝ้าทันที': ['boss'],
  'ฆ่าปลิงก่อน แล้วล่อลงแอ่ง': { go: ['*leech', 'boss'], lure: { u: -2, v: 0 }, wait: { u: -4, v: 0 }, allies: 'charge' },
  'คันโยก เหนือ → ประตู → ใต้': { go: [{ u: 0, v: -5, pull: 1 }, { u: 5, v: 0, pull: 1 }, { u: 0, v: 5, pull: 1 }, 'boss'] },
  'คันโยก เหนือ → ใต้ → ประตู': { go: [{ u: 0, v: -5, pull: 1 }, { u: 0, v: 5, pull: 1 }, { u: 5, v: 0, pull: 1 }, 'boss'] },
  'คันโยก ประตูก่อน': { go: [{ u: 5, v: 0, pull: 1 }, { u: 0, v: -5, pull: 1 }, { u: 0, v: 5, pull: 1 }, 'boss'] },
  'ดึงเหนือ แล้วล่อลงแอ่ง': { go: [{ u: 0, v: -5, pull: 1 }, 'boss'], lure: { u: 0, v: -3 }, wait: { u: 0, v: -5 }, allies: 'charge' } },
 sunkStair: {
  'ตีตัวใกล้สุด': ['*'],
  'ลุยแอ่งไปหาตัวใหญ่': ['big', '*'],
  'รอบนขั้นแห้ง': [{ u: -4, v: 0, wait: 4 }, '*'] },
 pillarRoom: {
  'ตีตัวใกล้สุด': ['*'],
  'บุกรูปสลักทันที': ['stone', '*'],
  'ฆ่าปลิงก่อน แล้วล่อรูปสลักลงแอ่ง': { go: ['*leech', 'stone'], lure: { u: -2, v: -2 }, wait: { u: -4, v: -2 }, allies: 'charge' } },
 leverRoom: {
  'ตีตัวใกล้สุด': ['*'],
  'คันโยก ตะวันตก → เหนือ → ใต้': [{ u: -3, v: 4, pull: 1 }, { u: 3, v: -4, pull: 1 }, { u: 3, v: 4, pull: 1 }, '*'],
  'คันโยก เหนือ → ใต้ → ตะวันตก': [{ u: 3, v: -4, pull: 1 }, { u: 3, v: 4, pull: 1 }, { u: -3, v: 4, pull: 1 }, '*'] },
 leverRoomKnown: {
  'ตีตัวใกล้สุด': ['*'],
  'ดึงคันโยกเหนือ': [{ u: 3, v: -4, pull: 1 }, '*'] },
 fortWall: { 'ตีตัวใกล้สุด': ['*'], 'จุดไฟก่อน': [{ u: 3, v: 4, fire: 'wall' }, '*'], 'ล้มหมาป่าก่อน': ['*frostWolf', '*frostWolf', '*'] },
 fortYard: { 'ตีตัวใกล้สุด': ['*'], 'บุกเยติก่อน': ['y1', '*'], 'จุดไฟสองกอง': { loop: 1, go: [{ u: 0, v: -3, fire: 'north' }, { u: 0, v: 3, fire: 'south' }] }, 'ล้มหมาป่าก่อน แล้วจุดไฟ': { first: ['w1', 'w2'], loop: 1, go: [{ u: 0, v: -3, fire: 'north' }, { u: 0, v: 3, fire: 'south' }] } },
 fortTower: { 'ตีตัวใกล้สุด': ['*'], 'จุดไฟสัญญาณ': { loop: 1, go: [{ u: 2, v: 0, fire: 'top' }] }, 'ล้มสองตัวหน้า แล้วจุดไฟ': { first: ['k1', 'k2'], loop: 1, go: [{ u: 2, v: 0, fire: 'top' }] } },
 snowFort: {
  'ตีตัวใกล้สุด': ['*'],
  'บุกเยติทันที': ['boss'],
  'ล้มหมาป่าก่อน แล้วโค่น': ['*frostWolf', 'boss'],
  'ไฟ เหนือ → ใต้ → ตะวันออก': { loop: 1, go: [{ u: 1, v: -3, fire: 'north' }, { u: 1, v: 3, fire: 'south' }, { u: 4, v: 0, fire: 'gate' }] },
  'ไฟ ตะวันออกก่อน': { loop: 1, go: [{ u: 4, v: 0, fire: 'gate' }, { u: 1, v: -3, fire: 'north' }, { u: 1, v: 3, fire: 'south' }] },
  'ล้มลูกฝูงก่อน แล้วจุดไฟ': { first: ['*frostWolf', '*snowKobold'], loop: 1, go: [{ u: 1, v: -3, fire: 'north' }, { u: 1, v: 3, fire: 'south' }, { u: 4, v: 0, fire: 'gate' }] },
  'จุดไฟหนึ่งกอง แล้วสู้ข้างไฟ': [{ u: 1, v: -3, fire: 'north' }, '*'] },
 raftLanding: {
  'ค้อนทันที': { go: [{ u: 0, v: 0, hold: 1 }], allies: 'charge' },
  'ล้มที่ปลายท่า แล้วค้อน': { first: ['*leech', '*leech', '*leech'], go: [{ u: 0, v: 0, hold: 1 }], allies: 'charge' },
  'ลงแพ': { go: [{ u: -1, v: 4, hold: 1 }], allies: 'guard' } },
 winchBridge: {
  'ตีตัวใกล้สุด': ['*'],
  'บุกปูก่อน': ['crab', '*'],
  'ตัวเอกหมุนกว้านใกล้ เพื่อนคุมสะพาน': { go: [{ u: -4, v: -3, hold: 1 }], allies: 'charge', until: 'climbs' },
  'เพื่อนหมุนกว้านใกล้ ตัวเอกตี': { go: ['*'], allies: 'charge', until: 'climbs', send: { 0: { u: -4, v: -3 } } },
  'ตอกสลักทันที เพื่อนคุม': { go: [{ u: 0, v: -1, hold: 1 }], allies: 'charge' },
  'ล้มชุดแรก แล้วตอกสลัก': { first: ['crab', 'l1', 'l2'], go: [{ u: 0, v: -1, hold: 1 }], allies: 'charge' },
  'เพื่อนหมุนใกล้ ตัวเอกตอกสลัก': { go: [{ u: 0, v: -1, hold: 1 }], allies: 'charge', send: { 0: { u: -4, v: -3 } } },
  'ล้มชุดแรก แล้วหมุนสองฝั่ง': { first: ['crab', 'l1', 'l2'], go: [{ u: 4, v: -3, hold: 1 }], allies: 'charge', send: { 0: { u: -4, v: -3 } } } },
 millYard: {
  'ตีตัวใกล้สุด': ['*'],
  'ล้มหัวหน้าเวรก่อน': ['cap', '*'],
  'ตีทีละคน ใช้การ์ดเงียบ': { go: ['m1', 'cap', '*'], quiet: 1 },
  'พังแตร แล้วลงกลอน': { go: ['m1', 'horn', { u: 0, v: -4, bar: 1 }, '*'], quiet: 1 } },
 millWheel: {
  'ตีตัวใกล้สุด': ['*'],
  'หมุนโม่ แล้วตี': [{ u: -2, v: 1, bar: 1 }, '*'],
  'หมุนโม่ → แตร → ลงกลอน': [{ u: -2, v: 1, bar: 1 }, 'd1', 'horn', { u: 4, v: -3, bar: 1 }, '*'],
  'ล้มหัวหน้าเวรก่อน': ['cap', '*'] },
 millSacks: {
  'ตีตัวใกล้สุด': ['*'],
  'ตีทีละคน ใช้การ์ดเงียบ': { go: ['d1', 'n1', 's1', 'cap', '*'], quiet: 1 },
  'พังแตร แล้วตี': { go: ['d1', 'horn', '*'], quiet: 1 },
  'ลงกลอนเหนือ → แตร → ลงกลอนใต้': { go: ['n1', { u: 1, v: -4, bar: 1 }, 'horn', { u: 1, v: 4, bar: 1 }, '*'], quiet: 1 } },
 shedSiege: {
  'ตีตัวใกล้สุด': ['*'],
  'อุดประตูใต้': [{ u: 0, v: 0, wait: 7 }, '*'],
  'อุดผนังตะวันออก': [{ u: 2, v: -1, wait: 7 }, '*'] },
 mouthProp: {
  'ตีตัวใกล้สุด': ['*'],
  'ค้ำใกล้ก่อน': { loop: 1, go: [{ u: 3, v: -3, spot: 1 }, { u: 3, v: 3, spot: 1 }, { u: -1, v: 3, spot: 1 }, { u: -1, v: -3, spot: 1 }, '*'] },
  'ค้ำปากทางก่อน': { loop: 1, go: [{ u: -1, v: -3, spot: 1 }, { u: -1, v: 3, spot: 1 }, { u: 3, v: 3, spot: 1 }, { u: 3, v: -3, spot: 1 }, '*'] } },
 railHall: {
  'ตีตัวใกล้สุด': ['*'],
  'หักไม้กลางโถงก่อน': { go: ['pA', '*'], dodge: 1 },
  'ตั้งรับที่ปากทาง': { go: [{ u: -3, v: 0, wait: 4 }, '*'], dodge: 1 } },
 ruinHut: {
  'ตีตัวใกล้สุด': ['*'],
  'ตั้งรับในกระท่อม': [{ u: -2, v: 0, wait: 6 }, '*'],
  'ยึดเนินหลังกระท่อม': [{ u: 3, v: -4, wait: 6 }, '*'] },
 wallFront: {
  'ตีตัวใกล้สุด': ['*'],
  'อุดช่องประตู': [{ u: 0, v: 2, wait: 6 }, '*'],
  'ยืนบนเชิงเทิน': [{ u: -4, v: 3, wait: 6 }, '*'],
  'ออกประตูเล็กไปตีขนาบ': [{ u: 6, v: 0 }, '*'] } }[{ hungerPitVoice: "hungerPit", hungerPitSeal: "hungerPit", mouthPropHard: 'mouthProp', railHallLeak: 'railHall', rootHallSoft: 'rootHall', millYardAlert: 'millYard', sunkStairFew: 'sunkStair', pillarRoomFew: 'pillarRoom', leverRoomFew: 'leverRoom', leverRoomKnownFew: 'leverRoomKnown' }[ID] || ID.replace(/^hungerPit.*$/, "hungerPit").replace(/^((?:snow)?[fF]ort(?:Wall|Yard|Tower)?)(Early|Men)?(Far)?$/, '$1')] || { 'ตีตัวใกล้สุด': ['*'] };
if (process.env.RUN) for (const k of Object.keys(PLANS)) if (!Array.isArray(PLANS[k]) && PLANS[k].go.some(g => typeof g === 'object')) PLANS[k + ' · เดินก่อนตี'] = { ...PLANS[k], run: 1 };
if (process.env.PLANS) Object.assign(PLANS, JSON.parse(process.env.PLANS));
/* monster numbers from js/monster-dex.js (generated from the game's own table) */
require(J('monster-dex.js')); const MON = global.MONSTER_DEX;
const ALLY = { kier: { hp: 48, atk: 13, move: 4, range: 1, el: 'fire' }, bram: { hp: 54, atk: 12, move: 4, range: 1, def: 2, el: 'earth' }, luna: { hp: 44, atk: 11, move: 3, range: 4, el: 'fusion' }, sigrid: { hp: 56, atk: 15, move: 5, range: 1, def: 2, el: 'ice' }, ren: { hp: 40, atk: 11, move: 4, range: 5, el: 'wind' }, berg: { hp: 50, atk: 13, move: 4, range: 4, el: 'earth' }, nadia: { hp: 42, atk: 13, move: 5, range: 1, el: 'dark' }, olwen: { hp: 40, atk: 11, move: 3, range: 4, el: 'fire' }, orla: { hp: 40, atk: 7, move: 3, range: 3, el: 'earth', healer: true }, mil: { hp: 42, atk: 10, move: 5, range: 1, el: 'wind' } }, STAR = process.env.WHO || 'kier';   /* WHO=sigrid: she takes Kier's place in the team */
let seed = 1; const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 };
function save(lv) {
  const weapon = lv <= 3 ? { id: 1, kind: 'sword', recipe: 'sword', quality: 1 } : lv <= 6 ? { id: 1, kind: 'sword', recipe: 'fangBlade', quality: 2 } : { id: 1, kind: 'sword', recipe: 'frostBlade', quality: 3 }, pts = 2 * (lv - 1);
  const g = { fatigue: 20, inventory: [weapon], equipped: 1, village: { character: { level: lv, xp: 0, points: 0, stats: { strength: Math.ceil(pts / 2), endurance: Math.floor(pts / 2), precision: 0, knowledge: 0 } } } }; P.sync(g); return g }
function deck(lv) { const d = JSON.parse(JSON.stringify(D.STARTER)); Object.assign(d.combat, { skill: 1, line: 2, formation: 1, quake: 2, counter: 1 }); for (let l = 2; l <= lv; l++) for (const c of P.LEVEL_CARDS[l] || []) d.combat[c.id] = (d.combat[c.id] || 0) + c.n; try { return D.validate(d) } catch (e) { return d } }
function start(lv, at) {
  const g = save(lv), bh = P.battleHero(g, P.ZONE_RECIPES), fs = P.foeScale(lv), n = lv <= 3 ? 1 : lv <= 6 ? 2 : 3;
  const mon = (kind, e) => { const T = MON[kind], hp = Math.round(T.hp * (e.hp || 1) * fs.hp); return { kind, name: e.name || T.name, boss: !!e.boss, hp, maxHp: hp, atk: Math.round(T.atk * fs.atk * (e.boss ? 1.15 : 1) * (e.atkMul ?? 1)), move: T.move, range: e.range || 1, el: e.el || T.el, iq: Math.min(3, (T.iq || 0) + (e.boss ? 1 : 0)), shove: !!T.shove, passive: !!(T.passive || e.passive) } };
  const st = B.create({ bounds: { u0: -SC.R, v0: -SC.R, u1: SC.R, v1: SC.R }, kindAt: (u, v) => SP.cell(SC, u, v).k, levelAt: (u, v) => SP.cell(SC, u, v).level, cards: true, ct: true, rng, deckConfig: SC.lend ? SC.lend.deck : deck(lv), objective: { ...SC.obj },
    hero: { ...SC.hero, hp: g.maxHp, maxHp: g.maxHp, el: 'earth', ...(SC.lend ? { weapon: SC.lend.weapon } : {}), stamina: bh.st, stMax: bh.stMax, power: bh.power, spell: bh.spell, crit: bh.crit, armor: bh.armor },
    allies: SC.solo ? [] : [STAR, ...['kier', 'bram', 'luna'].filter(k => k !== STAR && (k !== 'kier' || STAR === 'bram' || STAR === 'luna'))].slice(0, n).map((k, i) => { const a = ALLY[k], hp = a.hp + 4 * (lv - 2); return { key: k, name: k, hp, maxHp: hp, atk: a.atk + lv - 2, armor: a.def || 0, move: a.move, range: a.range, el: a.el, order: 'charge', ...(k === STAR && process.env.LEARN ? { learn: process.env.LEARN.split(',') } : {}), ...(k === STAR && process.env.SWORD ? k === 'sigrid' ? { atk: a.atk + lv - 1, hp: hp + 4, maxHp: hp + 4 } : { atk: a.atk + lv, hp: hp + 2, maxHp: hp + 2 } : {}), ...SC.allies[i], ...(at?.[i] && SP.walk(SC, at[i].u, at[i].v) ? at[i] : {}) } }),
    monsters: SC.enemies.filter(e => !e.mystery).map(e => ({ u: e.u, v: e.v, ...mon(e.kind, e), ct: e.ct, sceneId: e.id, prop: !!e.prop, hold: e.hold || 0, stay: !!e.stay, post: e.post || null, role: e.role || null, ...(e.straps ? { straps: true, hp: e.straps, maxHp: e.straps } : {}) })) });
  for (const e of SC.enemies) if (e.fp > 1) { const u = st.units.find(x => x.sceneId === e.id); if (u) u.fp = e.fp }   /* a boss drawn ≥ 1.5× fills a block in the game too (js/town-battle.js BIG_SCALE) */
  for (const u of st.units) if (u.side === 'monster') { u.speed = Math.max(5, Math.min(10, 5 + (u.move || 3))); u.ct = u.ct ?? u.speed * 3 } else if (u.id !== 'hero') { u.speed = 8; u.ct = 40 }
  let w = 0; st.rules = SP.rules(SC, { alive: u => u.hp > 0, free: (s, u, v) => !s.units.some(x => x.hp > 0 && x.u === u && x.v === v), hurt: B.hurt, mk: (kind, pos, ex) => ({ id: 'wave' + ++w, side: 'monster', ai: true, ...pos, ...ex, ...mon(kind, {}), def: 1, speed: 8, ct: 16 }) }); st.rules.setup?.(st);
  return st }
function fight(lv, plan) {
  const P0 = Array.isArray(plan) ? { go: plan } : plan, st = start(lv, P0.at), h = B.hero(st), goals = [...P0.go]; let stuck = 0, jam = 0;
  const near = L => L.filter(B.alive).sort((a, b) => B.dist(h, a) - B.dist(h, b))[0], find = g => g === '*' ? near(B.monsters(st).filter(m => !m.passive)) || near(B.monsters(st).filter(m => !m.prop)) : g[0] === '*' ? near(B.monsters(st).filter(m => m.kind === g.slice(1))) : st.units.find(x => x.sceneId === g && x.hp > 0);
  /* the tide (sc.tide): the boss is on dry ground → wait on our bank while the basin is dry, step down when the water is about to rise, so that he follows into it */
  const lureTo = foe => !P0.lure || !(foe?.boss || SC.tide?.stone?.includes(foe?.sceneId)) || st.rules.wet(st, foe.u, foe.v) ? null : st.tide?.high || st.tide?.left === 1 ? P0.lure : P0.wait || P0.lure;
  const goal = () => { if (P0.suit) { const W = global.ElementWheel, els = st.deck.combat.hand.filter(Boolean).map(c => B.CARD_EL[c.id]).filter(Boolean), m = near(B.monsters(st).filter(x => els.some(e => W.mult(e, x.el) >= 1.3))) || near(B.monsters(st)); return m ? m.sceneId : '*' } if (P0.ward) { const L = Object.keys(st.ward?.on || {}).map(b => SC.ward.beds[b]).sort((a, b) => B.dist(h, a) - B.dist(h, b)); P0.send = P0.ward === 2 && L[1] ? { 1: L[1] } : {}; if (P0.ward === 2 && L[2]) P0.send[2] = L[2]; return L[0] || '*' }
    if (P0.soft && P0.go[0] === '*') { const x = near(B.monsters(st).filter(m => m.hp > 0)); return x ? [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, b]) => ({ u: x.u + a, v: x.v + b })).filter(c => c.u === h.u && c.v === h.v || SP.cell(SC, c.u, c.v).k !== 'blocked' && !st.units.some(y => y.hp > 0 && y.u === c.u && y.v === c.v)).sort((a, b) => B.dist(h, a) - B.dist(h, b))[0] || { u: h.u, v: h.v } : '*' }
    if (P0.put) { const D = st.marks?.done || [], L = SC.marks.spots.map((c, i) => ({ ...c, i })).filter(c => !D.includes(c.i)), G = P0.go.map(g => L.find(c => c.u === g.u && c.v === g.v)).filter(Boolean); if (P0.put === 2) P0.send = Object.fromEntries(G.slice(1, 3).map((c, i) => [i + 1, { u: c.u, v: c.v }])); if (G.length) return G[0]; P0.send = {}; return P0.go[P0.go.length - 1] } if (P0.rope) { const n = st.marks?.done.length || 0, L = SC.marks.spots; if (P0.rope === 'two') P0.send = L[n + 1] ? { 1: L[n + 1] } : {}; return L[n] || '*' } if (P0.until && (st.chain?.sent || 0) >= SC.chain.climbs) return '*'; if (P0.first) { const f = P0.first.find(find); if (f) return f } if (P0.loop && SC.wind) { const aim = SC.wind.fires.find(f => f.id === st.wind?.aim); return P0.go.find(g => !st.wind?.lit[g.fire]) || (aim ? P0.go.find(g => g.fire === aim.id) : '*') } if (P0.loop) return P0.go.find(g => !st.shore?.props.some(p => p.u === g.u && p.v === g.v)) || '*'; for (; goals.length > 1; goals.shift()) { const g = goals[0]; if (typeof g === 'string') { if (g === '*' || find(g)) break } else if (g.bar) { const N = st.noise, dr = SC.noise.doors.find(d => d.u === g.u && d.v === g.v); if (!(dr ? N?.barred[dr.id] : N?.mill > 0)) break } else if (g.pull) { const L = SC.tide.levers.find(d => d.u === g.u && d.v === g.v); if (!st.tide?.pulled[L.id]) break } else if (g.fire) { if (!st.wind?.lit[g.fire]) break } else if (g.spot) { if (!st.shore?.props.some(p => p.u === g.u && p.v === g.v)) break } else if (g.wait ? (st.round || 0) < g.wait : g.regroup ? stuck < 8 && B.allies(st).some(x => x.hp > 0 && B.dist(x, h) > 3) || B.dist(h, g) > (P0.run ? 0 : 1) && stuck < (P0.run ? 8 : 6) : B.dist(h, g) > (P0.run ? 0 : 1) && stuck < (P0.run ? 8 : 6)) break; stuck = 0 } return goals[0] };
  for (let t = 0; t < 40 && !st.outcome; t++) {
    stuck++; const g0 = goal(), at0 = h.u + ',' + h.v; for (const a of B.allies(st)) a.order = P0.allies || (jam >= 2 /* boxed in by the companions: send them off, as a player would */ || g0 === '*' || (typeof g0 === 'string' && find(g0) && (find(g0).boss && plan.length > 1 || B.dist(find(g0), h) <= 4)) ? 'charge' : 'follow');
    if (P0.spare) { const c = st.units.find(x => x.sceneId === 'cap' && x.hp > 0), m = B.allies(st).find(x => x.key === 'mil' && x.hp > 0), few = B.monsters(st).filter(x => x.hp > 0).length === 1; for (const a of B.allies(st)) if (a !== m) a.order = c && (few || c.hp < c.maxHp * .5) ? 'guard' : 'charge'; if (c && m) { st.target = c.id; if (!B.skillBlock(st, m)) B.allySkill(st, m.id) } if (st.outcome) break }
    if (P0.send) for (const [i, to] of Object.entries(P0.send)) { const x = B.allies(st)[i]; if (!x || x.hp <= 0) continue; if (P0.until && (st.chain?.sent || 0) >= SC.chain.climbs) { x.order = 'charge'; continue }   /* the player walks this companion to a winch and leaves it there on guard */
      x.order = 'guard'; const f = B.distField(st, to), d = e => f.get(e.u + ',' + e.v) ?? 1e6; let e = null; for (const c of B.reach(st, x, x.move).values()) if (d(c) < d(e || x)) e = c; if (e) { x.u = e.u; x.v = e.v } }
    const bad = (u, v) => P0.dodge && /^(lash|fall)$/.test(B.tileAt(st, u, v)?.k || '');   /* dodge: step off announced cells first, never walk onto them */
    if (bad(h.u, h.v)) { const m = st.deck.movement.hand.map((c, i) => [c, i]).filter(([c]) => c && D.MOVE[c.id].stamina <= h.stamina).sort((a, b) => D.MOVE[a[0].id].move - D.MOVE[b[0].id].move)[0]; if (m) { B.playMove(st, m[1]); const foe = typeof g0 === 'string' && find(g0), safe = [...B.reach(st, h, st.mp).values()].filter(e => !bad(e.u, e.v)).sort((a, b) => foe ? B.dist(a, foe) - B.dist(b, foe) || a.cost - b.cost : a.cost - b.cost)[0]; if (safe) B.move(st, { u: safe.u, v: safe.v }) } }
    let ran = false; for (let k = 0; k < 12 && B.crystals(st) && !st.outcome; k++) {
      const g = goal(), foe = typeof g === 'string' ? find(g) : null; st.target = foe ? foe.id : null;
      let best = -1, bv = 5; st.deck.combat.hand.forEach((c, i) => { if (!c || B.combatBlock(st, i)) return; const r = B.CARD[c.id]; let v; if (r.self) v = P0.tend && r.heal && B.dist(h, SC.keep.at) <= 1 && (st.keep?.hp ?? SC.keep.hp) <= SC.keep.hp - 8 ? 60 : r.heal && h.hp < h.maxHp * .45 ? 60 : r.restore && h.stamina < 30 ? 25 : 1; else { const pv = B.preview(st, i); v = pv ? (pv.total || 0) * (pv.kill ? 1.6 : 1) : 0; if (P0.quiet && SP.loud(r) && !(st.noise?.mill > 0) && (st.noise?.n || 0) >= SC.noise.max - 1 && B.monsters(st).some(m => m.kind === 'alarmHorn' && m.hp > 0)) v = 0 /* quiet: never the card that sounds the horn */ } if (P0.spare && foe?.sceneId === 'cap' && !r.self && (B.preview(st, i)?.total || 0) * 1.6 >= foe.hp) v = 0; if (v > bv) { bv = v; best = i } });
      /* locked armour: walk to its side first, as a player would */
      if (foe?.straps && B.sideOf(foe, h) === 'front' && !st.acted) { const e = [...B.reach(st, h, st.mp).values()].filter(e => B.dist(e, foe) === 1 && B.sideOf(foe, e) !== 'front').sort((a, b) => a.cost - b.cost)[0]; if (e && B.move(st, { u: e.u, v: e.v })?.ok) continue; if (B.dist(h, foe) <= 1 && st.mp < 2) { const m = st.deck.movement.hand.map((c, i) => [c, i]).filter(([c]) => c && D.MOVE[c.id].stamina <= h.stamina)[0]; if (m && B.playMove(st, m[1])?.ok) continue } }
      if (P0.soft || P0.run && g && typeof g === 'object' && (h.u !== g.u || h.v !== g.v) && !ran && !st.acted) best = -1; if (best >= 0) { B.playCombat(st, best); continue }
      if (st.acted) break; if (ran) break;
      const to = lureTo(foe) || foe || g; if (!to || typeof to === 'string' || (h.u === to.u && h.v === to.v)) break;
      const f = B.distField(st, to), d = e => f.get(e.u + ',' + e.v) ?? 1e6;
      if (st.mp < 2) { const m = st.deck.movement.hand.map((c, i) => [c, i]).filter(([c]) => c && D.MOVE[c.id].stamina <= h.stamina).sort((a, b) => D.MOVE[b[0].id].move - D.MOVE[a[0].id].move)[0]; if (m && B.crystals(st)) B.playMove(st, m[1]) }
      let pick = null; for (const e of B.reach(st, h, st.mp).values()) if (d(e) < d(pick || h) && !bad(e.u, e.v)) pick = e;
      if (!pick) { if (P0.run && !ran) { ran = true; continue } break } if (!B.move(st, { u: pick.u, v: pick.v })?.ok && h.u !== pick.u) break;
    }
    jam = h.u + ',' + h.v === at0 && !st.acted ? jam + 1 : 0; if (st.outcome) break; B.endTurnCT(st);
  }
  if (process.env.LOG) console.log(st.log.join('\n'), '\n----', st.outcome); if (process.env.DEBUG && !st.outcome) console.log(plan.toString(), JSON.stringify(goals[0]), st.units.filter(u => u.hp > 0).map(u => (u.sceneId || u.key || u.id) + '@' + u.u + ',' + u.v + ' hp' + u.hp + (u.order || '')).join(' '));
  if (process.env.WHERE && st.rescue) console.log(st.rescue.people.map((p, i) => p.in ? 'in' : p.u + ',' + p.v + (p.up ? 'up' : '') + (p.held ? 'held' : '')).join(' | '), st.units.filter(x => x.side === 'monster' && x.hp > 0).map(x => x.u + ',' + x.v).join(' '));   /* WHERE=1: who was left outside */
  return { freed: st.freed ?? st.units.filter(x => x.straps && x.hp <= 0).length, out: st.rescue ? st.rescue.people.filter(p => p.in).length : 0, by: st.wonBy, buried: st.shore?.buried ? 1 : 0, win: st.outcome === 'win', open: !st.outcome, t: st.turns, hp: Math.max(0, h.hp) / h.maxHp, down: B.allies(st).filter(a => a.hp <= 0).length, waves: st.units.filter(x => x.fromWave).length, left: st.units.filter(x => x.side === 'monster' && x.hp > 0).length } }
if (!B.distField) throw Error('flat-battle.js must export distField');
/* FIELDS=40 with tf: = does reading the field pay? On every field the best plan is chosen from one half of the fights and scored on the other half, against "hit the nearest" on the same field */
if (TF && process.env.FIELDS) { for (const lv of LEVELS) { const names = Object.keys(TF_PLANS), F = +process.env.FIELDS, sum = { near: 0, best: 0, use: {} };
    for (let k = 0; k < F; k++) { const w = nextField(ID.slice(3), k), s = names.map((nm, i) => { const r = []; for (let j = 0; j < RUNS; j++) { seed = 7 + j * 101 + k * 13; r.push(fight(lv, TF_PLANS[nm](w)).win ? 1 : 0) } const h = RUNS >> 1, av = l => l.reduce((a, b) => a + b, 0) / l.length; return { nm, a: av(r.slice(0, h)) - i * 1e-6, b: av(r.slice(h)) } });
      const best = s.slice().sort((x, y) => y.a - x.a)[0]; sum.near += s[0].b; sum.best += best.b; sum.use[best.nm] = (sum.use[best.nm] || 0) + 1 }
    console.log(ID, 'danger', DANG, 'L' + lv, '· nearest', Math.round(sum.near / F * 100) + '%', '· best plan of the field', Math.round(sum.best / F * 100) + '%', JSON.stringify(sum.use)) } process.exit() }
const rows = []; for (const lv of LEVELS) for (const [name, plan] of Object.entries(TF ? TF_PLANS : PLANS)) { seed = 7; const r = Array.from({ length: RUNS }, (_, k) => { if (!TF) return fight(lv, plan); const w = nextField(ID.slice(3), k); return fight(lv, plan(w)) }), avg = k => r.reduce((a, x) => a + x[k], 0) / RUNS;
  rows.push({ level: lv, plan: name, win: Math.round(avg('win') * 100) + '%', turns: avg('t').toFixed(1), heroHp: Math.round(avg('hp') * 100) + '%', alliesDown: avg('down').toFixed(1), reinforcements: avg('waves').toFixed(1), unfinished: r.filter(x => x.open).length, ...(SC?.beside || SC?.trial || SC?.locked || SC?.keep || SC?.marks || SC?.beat || SC?.calm || SC?.ward || SC?.face ? { by: ['hurt', 'taken', 'open', 'shut', 'calm', 'led', 'mine', 'free', 'some', 'alive', 'fell', 'beat', 'sleep'].map(b => [b, r.filter(x => x.win && x.by === b).length]).filter(x => x[1]).map(x => x[0] + ' ' + Math.round(x[1] / RUNS * 100) + '%').join(' '), freed: avg('freed').toFixed(1) } : {}), ...(SC?.rescue ? { out: avg('out').toFixed(1), allIn: Math.round(r.filter(x => x.by === 'open').length / RUNS * 100) + '%' } : {}) }) }
if (process.env.BRIEF) { console.log(ID + ' ' + (process.env.MAPS ? 'old' : 'new')); for (const r of rows) console.log(' L' + r.level + ' ' + r.win.padStart(4) + ' t' + r.turns + ' hp' + r.heroHp + ' down' + r.alliesDown + ' +' + r.reinforcements + (r.allIn ? ' ออก' + r.out + ' ครบ' + r.allIn : '') + (r.by ? ' ' + r.by + ' freed' + r.freed : '') + (r.unfinished ? ' ∞' + r.unfinished : '') + '  ' + r.plan) } else console.table(rows);
