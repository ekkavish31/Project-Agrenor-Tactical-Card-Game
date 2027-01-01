/* v98.1817 · farm tools (js/farm-tools.js): reach of the four levels, the right tool for a tile, one stroke, its minutes, the forge. */
const assert = require('node:assert/strict');
const g = { day: 1, minutes: 480, village: { coins: 5000, materials: { iron: 50, coal: 30 }, bag: { crystalShard: 6, iceCore: 2 } } };
globalThis.WorldState = { game: () => g, commit: () => { }, advance: m => { g.minutes += m } };
const Gd = require('../js/garden.js'), FT = require('../js/farm-tools.js');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++ }, eq = (a, b, m) => { assert.deepEqual(a, b, m); n++ };
const set = o => { g.village.tools = o }, { FW, FN } = Gd;
/* reach: every level, every tile, every direction: full size, on the field, unique, with the tile itself first */
for (let lv = 1; lv <= 4; lv++) for (let i = 0; i < FN; i++) for (const d of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const c = FT.cells(i, lv, d); if (c.length !== FT.REACH[lv] || c[0] !== i || new Set(c).size !== c.length || c.some(x => x < 0 || x >= FN)) assert.fail(`reach lv${lv} tile ${i} dir ${d}: ${c}`) } n++;
eq(FT.cells(22, 2, [0, 1]), [22, 23, 24], 'away from the worker'); eq(FT.cells(22, 2, [1, 0]), [22, 32, 42]); eq(FT.cells(29, 2, [0, 1]), [29, 27, 28], 'at the rim the shape slides back'); eq(FT.cells(22, 4, [0, 1]).length, 9);
/* a clean field of one's own making */
while (Gd.rain(g.day) || Gd.season(g.day)[0] !== 'spring') g.day++;
const P = { id: 't', own: true }, G = Gd.of(P); G.ground.fill('grass'); G.last = g.day;
eq(FT.jobOf(G, 0), 'hoe'); for (const [k, t] of [['weed', 'sickle'], ['branch', 'axe'], ['stump', 'axe'], ['rock', 'hammer']]) { G.ground[9] = k; eq(FT.jobOf(G, 9), t) } G.ground[9] = 'grass';
set({}); let r = FT.use(G, 0, { dir: [0, 1] }); eq([r.tool, r.tiles, r.minutes], ['hoe', [0], 5]); eq(G.ground[0], 'soil');
set({ hoe: 4 }); r = FT.use(G, 0, { dir: [1, 0] }); eq(r.tool, 'seed', 'a tilled tile asks for a seed'); ok(/เลือกเมล็ด/.test(r.why));
r = FT.use(G, 1, { dir: [0, 1] }); eq(r.tiles.length, 9); eq(r.minutes, 5, 'a wide stroke takes no longer');
r = FT.use(G, 1, { dir: [0, 1], seed: 'lettuce' }); eq([r.tool, r.tiles.length], ['seed', 9]); eq(Gd.status(G).thirsty, 9);
set({ hoe: 4, can: 2 }); r = FT.use(G, 1, { dir: [0, 1] }); eq([r.tool, r.tiles], ['can', [1, 2, 3]]); eq(FT.use(G, 1, {}).why, null, 'watered already');
r = FT.use(G, 1, { tool: 'manure', dir: [0, 1] }); eq([r.tool, r.tiles.length], ['manure', 9], 'what is held goes first when it has work there');
r = FT.use(G, 50, { tool: 'can', dir: [0, 1] }); eq(r.tool, 'hoe', 'a tool with nothing to do there is changed for the right one');
/* coins run out in the middle of a wide sowing: it stops, and says what was sown */
for (let i = 40; i < 50; i++) { G.ground[i] = 'soil'; G.plots[i] = null } const c0 = g.village.coins; g.village.coins = 9; G.seeds = {}; r = FT.use(G, 41, { seed: 'lettuce', dir: [0, 1] }); eq(r.tiles.length, 2); eq(g.village.coins, 1); g.village.coins = c0;
/* the sickle reaps, pulls dead plants and weeds in one stroke · heavy pieces take longer, less with a better tool */
set({ sickle: 2 }); for (const i of [1, 2, 3]) Object.assign(G.plots[i], { ripe: true }); G.plots[3].ripe = false; G.plots[3].dead = true; r = FT.use(G, 1, { dir: [0, 1] }); eq([r.tiles.length, r.what, G.basket.lettuce >= 4, G.plots[3]], [3, 'harvest', true, null]);
G.ground[60] = 'stump'; G.plots[60] = null; set({}); eq(FT.use(G, 60).minutes, 20); G.ground[60] = 'stump'; set({ axe: 4 }); r = FT.use(G, 60); eq(r.minutes, 5); ok(/ไม้ 3/.test(r.say), r.say);
for (const [m, D] of Object.entries(Gd.LOOSE)) ok(FT.TOOLS[FT.looseTool(D)], m); eq(FT.looseTool(Gd.LOOSE['farm-boulder']), 'hammer'); eq(FT.looseTool(Gd.LOOSE['farm-log']), 'axe');
/* a day's work: 70 tiles by hand, nearly six hours · with the best can less than one */
for (const [lv, max] of [[1, 350], [4, 60]]) { set({ can: lv }); for (let i = 0; i < FN; i++) { G.ground[i] = 'soil'; G.plots[i] = { crop: 'herb', g: 1, dry: 0, w: 0 } } let m = 0; for (let i = 0; i < FN; i++) { const q = FT.use(G, i, { tool: 'can', dir: [0, 1] }); if (q.tool === 'can') m += q.minutes } ok(m <= max && m > max / 2, 'level ' + lv + ': ' + m + ' min'); eq(Gd.status(G).thirsty, 0) }
const t0 = g.minutes; FT.spend(15); eq(g.minutes, t0 + 15);
/* the forge */
set({}); g.village.coins = 5000; for (let lv = 2; lv <= 4; lv++) { const N = FT.needs('hoe'); eq(N.to, lv); ok(N.ok); eq(FT.upgrade('hoe'), ''); eq(FT.level('hoe'), lv) }
eq(g.village.coins, 700); eq(g.village.materials.iron, 12); eq(g.village.materials.coal, 11); eq(g.village.bag, {}); ok(/ดีที่สุด/.test(FT.upgrade('hoe'))); g.village.coins = 10; ok(/เหรียญ 290/.test(FT.upgrade('can')), FT.upgrade('can')); eq(FT.level('can'), 1); ok(FT.upgrade('seed'), 'a bag cannot be forged');
const AD = (() => { const w = globalThis; try { require('../js/adventure-data.js') } catch (e) { } return w.ADVENTURE_DATA })(); if (AD?.AREAS) for (const k of ['crystalShard', 'iceCore']) ok(Object.values(AD.AREAS).some(a => (a.goods || []).includes(k)), k + ' can be found');
console.log('farm tools: ' + n + ' checks passed');
