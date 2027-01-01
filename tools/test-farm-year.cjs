/* node tools/test-farm-year.cjs — birthdays, tastes, requests, the rules of the four festivals (js/farm-year.js) */
'use strict';
const game = { day: 1, minutes: 600, village: { coins: 0, bag: {}, materials: {} } };
global.s = game; global.WorldState = { game: () => game, commit() { } };
require('../js/farm-animals.js'); require('../js/garden.js'); require('../js/village-life.js'); const Y = require('../js/farm-year.js'), g = global.Garden;
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('✗ ' + m) } };
const L = global.VillageLife?.P || {};
for (const id in Y.PEOPLE) { const [s, d, a, b] = Y.PEOPLE[id]; ok(L[id], id + ' is a real villager'); ok(g.GOODS[a] && g.GOODS[b] && a !== b, id + ' likes real produce'); ok(d >= 1 && d <= 28 && !Y.today(Y.at(s, d)), id + ' has a birthday off the festival days') }
ok(new Set(Object.values(Y.PEOPLE).map(p => p[0] + p[1])).size === Object.keys(Y.PEOPLE).length, 'no two birthdays on one day');
for (const k of Object.values(Y.MATES)) ok(g.GOODS[k], k + ' exists');
ok(Y.birthday('hilda', Y.at('autumn', 11)) && Y.birthday('hilda', Y.at('autumn', 11) + 112), 'a birthday comes back every year');
const w = (k, d = 1) => Y.giftWorth('hilda', k, d).aff; ok(w('pumpkin') === 2 && w('carrot') === 1 && w('egg') === .5 && w('egg_g') === 1.5, 'gifts by taste and size'); ok(w('pumpkin', Y.at('autumn', 11)) === 4, 'a birthday doubles');
/* the seasons agree with the garden */
for (let d = 1; d < 300; d += 7) ok(g.season(d)[0] === Y.seasonOf(d) && g.seasonDay(d) === Y.seasonDay(d), 'season of day ' + d);
/* requests */
const v = { vj: { reqs: [] }, bag: {} }, G = { basket: {}, animals: [], best: {} }; let asks = 0;
for (let d = 1; d <= 224; d++) { const r = Y.nextAsk(v, G, d); if (!r) continue; asks++; const C = g.CROPS[r.need.veg]; ok(C && C.seasons.includes(Y.seasonOf(d)) && 28 - Y.seasonDay(d) + 1 >= C.days, 'day ' + d + ' asks for something that can still ripen'); ok(r.reward.coins > C.sell * r.need.n, 'pays more than a sale'); ok(L[r.who], 'asked by a villager'); v.vj.reqs = [{ ...r, done: true }] }
ok(asks > 20, 'requests keep coming (' + asks + ')'); ok(!Y.askable(G, 5).some(x => x[1] === 'egg') && Y.askable({ animals: [{ kind: 'chicken' }] }, 5).some(x => x[1] === 'egg'), 'eggs are asked for only when hens are kept');
v.vj.reqs = [{ farm: true, until: 500, done: false }]; ok(!Y.nextAsk(v, G, 300), 'one request at a time');
{ const v = { bag: { veg_egg_l: 2, veg_egg: 1 } }, G = { basket: { egg: 1, egg_g: 1 } }; ok(Y.have(v, G, 'egg') === 5, 'counts basket and bag'); ok(Y.pay(v, G, 'egg', 3) && G.basket.egg_g === 1 && v.bag.veg_egg_l === 1 && !v.bag.veg_egg, 'the smallest go first'); ok(!Y.pay(v, G, 'egg', 9) && G.basket.egg_g === 1, 'never takes part of a payment') }
/* festivals */
ok(Object.values(Y.FESTS).length === 4 && ['spring', 'summer', 'autumn', 'winter'].every(s => Object.values(Y.FESTS).filter(F => Y.seasonOf(F.from) === s).length === 1), 'one festival a season');
{ const v = {}; const d = Y.at('winter', 21); ok(!Y.openNow(v, d, 900) && Y.openNow(v, d, 1100) === 'lamps', 'the lamps wait for the evening'); const r = Y.finish(v, 'lamps', d, 3); ok(r.coins === 90 && v.coins === 90 && !Y.openNow(v, d, 1100) && Y.openNow(v, d + 112, 1100) === 'lamps', 'once a year') }
ok(Y.nextFest(1).id === 'walk' && Y.nextFest(1).left === 13 && Y.nextFest(Y.at('winter', 22)).id === 'walk' && Y.nextFest(Y.at('autumn', 25)).left === 0, 'the next festival');
for (let y = 0; y < 12; y++) { const d = y * 112 + 50, P = Y.pot(d), not = new Set(P.tips.map(t => t.not)); ok(not.size === 3 && !not.has(P.want) && new Set(P.tips.map(t => t.who)).size === 3, 'the three tips leave one answer, year ' + y); const J = Y.judges(d); ok(new Set(J.map(j => j.want)).size === 3, 'three judges, three wishes') }
{ const d = 50, want = Y.pot(d).want, k = Y.FLAVOUR[want][0], other = Object.keys(Y.FLAVOUR).find(f => f !== want); ok(Y.potScore(d, { best: { [k]: 3 } }, k) === 3 && Y.potScore(d, {}, Y.FLAVOUR[other][0]) === 1, 'the pot');
  const J = Y.judges(d), items = J.map(j => Y.FLAVOUR[j.want][0]), best = Object.fromEntries(items.map(i => [i, 3])); ok(Y.tableScore(d, { best }, items).rank === 3, 'a table that reads the judges wins'); ok(Y.tableScore(d, { best: {} }, items).rank === 2 || items.some(i => !g.CROPS[i]), 'poor produce comes second'); ok(Y.tableScore(d, { best }, []).rank === 0, 'an empty table'); ok(Y.tableScore(d, { best }, [items[0], items[0], items[0]]).rank <= 1, 'three of one kind please one judge') }
{ const b = Y.bring({ bag: { veg_egg: 1, potion: 2, veg_wool: 3 } }, { basket: { egg_g: 1, pumpkin: 1 }, best: { pumpkin: 2 } }); ok(b.join() === 'egg_g,pumpkin', 'brings the best piece of each kind: ' + b) }
/* the walk and the lamps can be won, and can go wrong */
ok(Y.scares(20).length === 3 && Y.calmStart(0) < 60 && Y.calmStart(10) === 95, 'calm'); ok(Y.walkRank(0, 5) === 3 && Y.walkRank(3, 5) === 1 && Y.walkRank(0, 0) === 2, 'ranks of the walk');
{ let c = Y.calmStart(1); for (let i = 0; i < 3; i++) c -= Y.WALK.scare; ok(c <= 0, 'never patting ends in a bolt'); let gusts = 0, f = 100; for (let t = 0; t < 150; t += .1) { const w = Y.gust(20, t); gusts += w ? .1 : 0; f = Y.flameStep(f, .1, !w, w); if (w && !Y.warn(20, t - 1.7) && !Y.gust(20, t - .2)) ok(Y.warn(20, t - .5), 'a gust is announced') } ok(gusts > 15 && gusts < 60, 'some wind: ' + gusts.toFixed(0) + ' s'); ok(f < 40, 'one flame does not last the whole night: ' + f.toFixed(0)); let h = 100; for (let t = 0; t < 4; t += .1) h = Y.flameStep(h, .1, true, true); ok(h <= 0, 'running in the wind puts it out') }
{ const C = Y.calendar(Y.at('autumn', 11)); ok(C.length === 28 && C[10].today && C[10].births[0].id === 'hilda' && C[21].fest.id === 'harvest' && !C[20].fest, 'the calendar page') }
console.log(bad ? `FAIL ${bad} of ${n}` : `PASS ${n}`); process.exit(bad ? 1 : 0);
