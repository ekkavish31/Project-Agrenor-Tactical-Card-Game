/* v98.1815 · bargaining and the trader's notebook (js/trade-book.js): nobody gets more than 10 %, no coins out of nothing, old saves work */
const assert = require('node:assert/strict'); let D = 1; const G = { village: {}, get day() { return D } }; globalThis.WorldState = { game: () => G, commit() { } };
const S = require('../js/settlements.js'); globalThis.Settlements = S; require('../js/trade-roads.js'); const B = require('../js/trade-book.js'); let n = 0; const ok = (v, m) => { assert.ok(v, m); n++ };
const towns = Object.keys(S.SETTLEMENTS), goods = Object.keys(S.TRADE), fresh = (o = {}) => ({ gold: 1000, cargo: {}, ...o });
/* the limit: 5–10 %, never under for selling, never above what the merchant asks for the good */
for (D of [1, 9, 23]) for (const t of towns) for (const k of goods) for (const q of [1, 4, 5, 12]) { const s = fresh({ cargo: { [k]: 12 } }), b = B.full(s, t, k, 'buy', q), v = B.full(s, t, k, 'sell', q), lb = B.last(s, t, k, 'buy', q), lv = B.last(s, t, k, 'sell', q);
  assert.ok(lb <= b && lb >= b * .9 - 1e-6, `buy ${t} ${k} ${q}: ${lb}/${b}`); assert.ok(lv >= v && lv <= v * 1.1 + 1e-6, `sell ${t} ${k} ${q}: ${lv}/${v}`);
  /* buy at the very best price and sell back the same day: never a gain, also with older pieces in the cart */
  const x = fresh({ cargo: { [k]: 2 } }); const m = Math.min(q, 10), paid = -B.deal(x, t, k, 'buy', m, 0), got = B.deal(x, t, k, 'sell', m, 1e9); const twoOld = Math.min(2, m);
  const y = fresh(); const p2 = -B.deal(y, t, k, 'buy', m, 0), g2 = B.deal(y, t, k, 'sell', m, 1e9); assert.ok(g2 <= p2, `gain ${t} ${k}: ${p2} → ${g2}`); assert.equal(y.gold, 1000 - p2 + g2); assert.ok(got <= paid + twoOld * S.sellPrice(t, k) * 1.1 + 1) } n += 3; D = 1;
/* patience: 3 a day, low −1, far too low −2, then full price until tomorrow */
{ const s = fresh(), t = 'fernvale', k = 'dye', f = B.full(s, t, k, 'buy', 5), l = B.last(s, t, k, 'buy', 5); ok(l < f); let r = B.offer(s, t, k, 'buy', 5, l - 1, f); ok(r.pat === 2 && r.r === 'near' && r.ask < f && r.ask >= l); r = B.offer(s, t, k, 'buy', 5, 1, r.ask); ok(r.r === 'shut' && r.pat === 0); ok(B.why(s, t, k, 'buy', 5) === 'shut'); D = 2; ok(B.why(s, t, k, 'buy', 5) === '' && B.patience(s, t, k, 'buy') === 3); D = 1; ok(B.offer(fresh(), t, k, 'buy', 5, l, f).r === 'yes'); ok(B.why(s, t, 'wood', 'buy', 1) === 'few') }
/* the window cannot be talked into a better price than the limit; too little money buys fewer */
{ const s = fresh(); const l = B.last(s, 'haven', 'salt', 'buy', 5); ok(B.deal(s, 'haven', 'salt', 'buy', 5, 1) === -l && s.cargo.salt === 5 && s.gold === 1000 - l); ok(B.why(s, 'haven', 'salt', 'sell', 5) === 'here'); ok(B.deal(fresh({ gold: 0 }), 'haven', 'salt', 'buy', 1) === 0);
  const u = l / 5; D = 3; const g = B.deal(s, 'lakenhold', 'salt', 'sell', 5); ok(s.trader.won === Math.round(g - u * 5)); ok(s.trader.log.length === 2 && s.trader.log[0][0] === -5); ok(!s.trader.here.haven.salt && !s.cargo.salt); D = 1 }
/* goods lost on the road do not stay in the book */
{ const s = fresh(); B.deal(s, 'haven', 'fish', 'buy', 6); const u = B.unitCost(s, 'fish'); s.cargo.fish = 2; ok(Math.abs(B.unitCost(s, 'fish') - u) < 1e-9 && s.trader.cost.fish[0] === 2); delete s.cargo.fish; ok(B.unitCost(s, 'fish') === S.TRADE.fish && B.own(s, 'haven', 'fish', 0) === 0) }
/* prices: seen this week = sure, later = old, never = hearsay that does not give away this week's swing */
{ const s = fresh(); const h = B.known(s, 'lakenhold', 'fur'); ok(!h.sure && h.ago === null); B.note(s, 'lakenhold'); ok(B.known(s, 'lakenhold', 'fur').sure && B.known(s, 'lakenhold', 'fur').v === S.sellPrice('lakenhold', 'fur')); D = 9; ok(!B.known(s, 'lakenhold', 'fur').sure && B.known(s, 'lakenhold', 'fur').ago === 8); D = 1; ok(JSON.stringify(JSON.parse(JSON.stringify(s))) === JSON.stringify(s)) }
/* trips: a real load, within money and room, never to a shut gate; a hamlet off the map gives none */
for (const t of towns) { const s = fresh({ gold: 90 }); for (const x of B.trips(s, t)) { assert.ok(x.p === (x.s - x.b) * x.n && x.n <= S.cargoMax(s) && x.n * x.b <= 90 && !S.SETTLEMENTS[x.t].enemyGate && x.d >= 1); n++ } } ok(B.trips(fresh(), 'fernvale').length > 2); ok(B.trips(fresh(), 'logham').length === 0);
/* the roads of the trade map are those of the world */
{ const now = require('./trade-cards/roads.cjs').build(), R = globalThis.TradeRoads; assert.deepEqual(JSON.parse(JSON.stringify(now)), JSON.parse(JSON.stringify(R))); n++ }
console.log('trade book: ' + n + ' checks passed');
