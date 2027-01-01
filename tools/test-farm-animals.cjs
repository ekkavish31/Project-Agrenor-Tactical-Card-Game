/* v98.1818 · the animals of the farm (js/farm-animals.js): hearts, care, sizes, food, weather, illness without death, young ones, old saves. */
const assert = require('node:assert/strict');
const g = { day: 1, minutes: 480, village: { coins: 5000, materials: {}, bag: {} } };
globalThis.WorldState = { game: () => g, commit: () => { }, advance: m => { g.minutes += m } };
const Gd = require('../js/garden.js') && globalThis.Garden || globalThis.Garden, A = require('../js/farm-animals.js');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++ }, eq = (a, b, m) => { assert.deepEqual(a, b, m); n++ };
const dry = () => { while (Gd.rain(g.day) || Gd.season(g.day)[0] === 'winter') g.day++ }, farm = () => { const G = Gd.of({ id: 'f' + n }); G.have.barn = true; G.last = g.day; G.ground.fill('soil'); return G };
const pass = (G, k = 1) => { const out = []; for (let i = 0; i < k; i++) { g.day++; out.push(...Gd.tick(G)) } return out };
dry(); let G = farm();
/* buying, names, hearts */
eq(Gd.buyAnimal(G, 'cow'), ''); eq(Gd.buyAnimal(G, 'chicken'), ''); eq(G.animals.map(A.hearts), [2, 2]); ok(new Set(G.animals.map(a => a.name)).size === 2);
eq(A.rename(G, 0, '  <b>ทองดี</b>" '), ''); eq(G.animals[0].name, 'bทองดี/b', 'no markup in a name'); eq(A.rename(G, 0, 'ทองดี'), ''); ok(A.rename(G, 1, 'ทองดี')); ok(A.rename(G, 1, '  '));
/* the trough: three days, hay first and then wheat */
ok(/ฟางหมด/.test(A.feed(G).why)); G.hay = 4; G.basket.wheat = 5; eq(A.feed(G).minutes, 5); eq([G.trough, G.hay, G.basket.wheat], [6, 0, 3]); ok(/เต็ม/.test(A.feed(G).why));
/* one day of care */
eq(A.next(G.animals[0]), 'pat'); eq(A.care(G, 0).act, 'pat'); eq(A.care(G, 0).act, 'brush'); ok(A.care(G, 0).why, 'nothing more today'); eq(A.care(G, 1).act, 'pat'); ok(A.care(G, 1).why, 'a hen is not brushed');
pass(G); eq(G.animals.map(a => a.pts), [22, 21]); eq(G.trough, 4); eq(G.animals.map(a => a.ready), [1, 1]); eq(G.basket.milk || 0, 0, 'the milk waits in the cow');
eq(A.care(G, 0).key, 'milk'); eq(G.basket.milk, 2); eq(A.care(G, 1).key, 'egg'); eq(A.care(G, 0).act, 'pat');
/* sizes by hearts; gold only from eight */
const size = (pts, d) => A.sizeOf({ pts, name: 'x' }, d); eq([0, 39, 40, 69, 70].map(p => size(p, 1)), [0, 0, 1, 1, 2]); const gold = p => Array.from({ length: 2000 }, (_, d) => size(p, d) === 3).filter(Boolean).length / 2000; eq(gold(79), 0); ok(Math.abs(gold(85) - .1) < .03); ok(Math.abs(gold(100) - .3) < .04);
eq(['egg', 'egg_m', 'egg_l', 'egg_g'].map(k => Gd.GOODS[k].sell), [5, 7, 9, 15].map((x, i) => Math.round(5 * [1, 1.3, 1.7, 3][i])));
/* recipes take small, medium, large; never gold */
G.basket = { milk: 1, milk_m: 1, milk_g: 4 }; ok(!Gd.canMake(G, 'cheese')); G.basket.milk_l = 2; eq(Gd.make(G, 'cheese'), ''); eq(G.basket, { milk_g: 4, milk_l: 1, cheese: 1 });
/* left alone for a month: ill, no produce, never dead; medicine; a week of food heals as well */
G.trough = 0; G.hay = 0; G.basket = {}; let log = pass(G, 30); eq(G.animals.length, 2, 'nobody dies'); ok(G.animals.every(a => a.sick && a.pts === 0)); eq(log.filter(x => /ป่วย/.test(x)).length, 2, 'told once each');
g.village.coins = 30; eq(A.care(G, 0).act, 'cure'); eq(g.village.coins, 5); ok(A.care(G, 0, 'cure').why); ok(A.care(G, 1).why, 'no money for the second'); G.basket.herb = 2; eq(A.care(G, 1).act, 'cure'); eq(G.basket.herb, undefined); g.village.coins = 5000;
G.animals[0].sick = 1; G.trough = 99; G.eggs = []; pass(G, 7); eq(G.animals[0].sick, 0, 'well again after a week of food');
/* the meadow: grass on a dry day, rain is disliked, two wet days make ill; helpers bring them in */
dry(); G = farm(); Gd.buyAnimal(G, 'sheep'); G.trough = 0; eq(A.gate(G).minutes, 5); ok(G.out); pass(G); eq([G.animals[0].pts, G.animals[0].hungry], [21, 0], 'grass feeds');
G.trough = 50; while (!Gd.rain(g.day)) g.day++; G.last = g.day; let p0 = G.animals[0].pts; A.fix(G); pass(G); eq(G.animals[0].pts, p0 - 3);
{ const H = farm(); Gd.buyAnimal(H, 'sheep'); H.out = true; while (!Gd.rain(g.day)) g.day++; H.hay = 9; const o = []; A.night(H, g.day, 1, o); eq(H.animals[0].pts, 20, 'helpers bring them in'); ok(H.hay < 9, 'and fill the trough') }
/* young ones: a hen sits on an egg, a cow carries a calf */
dry(); G = farm(); Gd.buyAnimal(G, 'chicken'); Gd.buyAnimal(G, 'cow'); ok(/ไข่/.test(A.hatch(G))); G.basket.egg_l = 1; eq(A.hatch(G), ''); ok(/หัวใจ/.test(A.breed(G, 1))); G.animals[1].pts = 80; const c0 = g.village.coins; eq(A.breed(G, 1), ''); eq(c0 - g.village.coins, 90); ok(A.breed(G, 1)); eq(A.room(G), 4);
const keep = k => { for (let i = 0; i < k; i++) { G.trough = 50; pass(G) } }; keep(3); let b = G.animals.find(a => a.grow); ok(b?.kind === 'chicken' && b.pts >= 40, 'a better egg, a closer chick'); eq(A.next(b), 'pat'); keep(5); ok(!b.grow); eq(G.animals.length, 3); keep(2); b = G.animals[3]; eq(b.kind, 'cow'); ok(b.grow === 10 && b.pts >= 30 && !G.animals[1].due); keep(10); ok(!b.grow);
while (A.room(G) > 0) Gd.buyAnimal(G, 'goat'); ok(Gd.buyAnimal(G, 'goat')); G.basket.egg = 1; ok(/เต็ม/.test(A.hatch(G)));
/* an older save: mood becomes hearts, hay lies in the trough, twice is the same */
const old = { id: 'old', garden: { animals: [{ kind: 'cow', name: 'วัวตัวที่ 1', mood: 8, day0: 1, pat: 0 }], hay: 5, last: g.day, basket: {}, have: {}, fert: 0, compostDay: 1 } }; let O = Gd.of(old); eq([O.animals[0].pts, O.trough, O.hay, 'mood' in O.animals[0]], [80, 3, 2, false]); O = Gd.of(old); eq([O.trough, O.hay], [3, 2]);
console.log('farm animals: ' + n + ' checks passed');
