/* v98.1816 · สมุดพ่อค้าและการต่อราคา (Arze อนุมัติตัวเลข 1 ม.ค. 2027) · กติกาล้วน ไม่มีหน้าจอ (หน้าจอ = js/trade-ui.js) · ราคาตั้งต้นและการย้ายของยังเป็นของ js/settlements.js
   ต่อราคา: ยอดรวมครบ MIN เหรียญ · พ่อค้ายอม 5–8 % (+2 % เมื่อ 5 ชิ้นขึ้นไป) ไม่เกิน MAX · อดทน 3 ขั้นต่อสินค้าต่อเมืองต่อวัน: เสนอต่ำ −1 ต่ำเกินไปมาก −2 หมดแล้วราคาเต็มถึงพรุ่งนี้
   ของที่ซื้อจากเมืองนี้ ขายคืนเมืองนี้ได้ไม่เกินที่จ่ายไป และไม่ต่อราคา
   เก็บในเซฟโลก S.trader = { seen:{เมือง:{d:วัน,b:{},s:{}}}, log:[[ซื้อ+/ขาย−จำนวน,สินค้า,เมือง,เหรียญ,วัน,กำไร|null]], cost:{สินค้า:[จำนวน,ทุนรวม]}, here:{เมือง:{สินค้า:[จำนวน,จ่ายรวม]}}, pat:{'เมือง|สินค้า|ฝั่ง':[วัน,ที่เหลือ]}, won } */
(function (root) {
  'use strict';
  const MIN = 20, MAX = .10, PAT = 3, LOG = 30, HOURS = 16;
  const ST = () => root.Settlements, R = () => root.TradeRoads || { town: {}, road: {} };
  const day = () => { try { return root.WorldState?.game?.()?.day || 1 } catch (e) { return 1 } }, week = d => Math.floor(d / 7);
  const book = S => { const t = S.trader ||= {}; for (const k of ['seen', 'cost', 'here', 'pat']) t[k] ||= {}; t.log ||= []; t.won ||= 0; return t };
  const have = (S, k) => S.cargo?.[k] || 0;

  /* ---- prices written down: a visit notes today's prices; they hold for the week, later they are old; a town never seen is hearsay (what it makes and lacks, without this week's swing) */
  function note(S, id) { const s = ST(), b = {}, v = {}; for (const k in s.TRADE) { b[k] = s.buyPrice(id, k); v[k] = s.sellPrice(id, k) } book(S).seen[id] = { d: day(), b, s: v } }
  function known(S, id, k) {
    const s = ST(), x = book(S).seen[id]; if (x?.s?.[k]) return { v: x.s[k], sure: week(x.d) === week(day()), ago: day() - x.d };
    const T = s.SETTLEMENTS[id]; return { v: Math.max(1, Math.floor(s.TRADE[k] * (T.cheap.includes(k) ? .75 : T.dear.includes(k) ? 1.35 : 1) * .8)), sure: false, ago: null };
  }

  /* ---- what the pieces cost us, and which of them were bought in this very town. Goods can be lost on the road without a word here, so a count is never believed above what the cart holds */
  const clip = (S, r, k) => { const q = r[k]; if (!q) return [0, 0]; const h = have(S, k); if (!h) delete r[k]; else if (q[0] > h) r[k] = [h, q[1] * h / q[0]]; return r[k] || [0, 0] };
  const paidHere = (S, id, k) => clip(S, book(S).here[id] ||= {}, k);
  const own = (S, id, k, n) => { const [q] = paidHere(S, id, k); return Math.max(0, n - (have(S, k) - q)) };   /* how many of n would be pieces bought here */
  const unitCost = (S, k) => { const [q, c] = clip(S, book(S).cost, k); return q ? c / q : ST().TRADE[k] };
  function full(S, id, k, side, n) {
    const s = ST(); if (side === 'buy') return s.buyPrice(id, k) * n;
    const u = s.sellPrice(id, k), m = own(S, id, k, n), [q, c] = paidHere(S, id, k); return m ? u * (n - m) + Math.min(u * m, Math.floor(c / q * m)) : u * n;
  }

  /* ---- bargaining */
  const key = (id, k, side) => id + '|' + k + '|' + side;
  const patience = (S, id, k, side) => { const p = book(S).pat[key(id, k, side)]; return p && p[0] === day() ? p[1] : PAT };
  function wear(S, id, k, side, n) { const p = book(S).pat; for (const x in p) if (p[x][0] !== day()) delete p[x]; return (p[key(id, k, side)] = [day(), Math.max(0, patience(S, id, k, side) - n)])[1] }
  function give(id, k, side, n) { let h = day(); for (const c of key(id, k, side)) h = Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0; h ^= h >>> 15; return Math.min(MAX, .05 + (h >>> 0) % 4 / 100 + (n >= 5 ? .02 : 0)) }
  /* the last price the merchant says yes to */
  function last(S, id, k, side, n) { const f = full(S, id, k, side, n), g = give(id, k, side, n); if (side === 'sell' && own(S, id, k, n)) return f; return side === 'buy' ? Math.ceil(f * (1 - g) - 1e-9) : Math.max(f, Math.min(Math.floor(f * (1 + g) + 1e-9), ST().buyPrice(id, k) * n - 1)) }
  /* why the merchant will not bargain: '' | few | shut | here */
  const why = (S, id, k, side, n) => side === 'sell' && own(S, id, k, n) ? 'here' : patience(S, id, k, side) <= 0 ? 'shut' : full(S, id, k, side, n) < MIN || last(S, id, k, side, n) === full(S, id, k, side, n) ? 'few' : '';
  /* we lay down `me`, the merchant asked `ask` → { r: yes | near | no | angry | shut, ask, pat } */
  function offer(S, id, k, side, n, me, ask) {
    const f = last(S, id, k, side, n), w = side === 'buy' ? 1 : -1, gap = (f - me) * w / full(S, id, k, side, n); let r = 'yes';
    if (gap > 0) { const mad = gap > .10, left = wear(S, id, k, side, mad ? 2 : 1); if (!mad) ask = side === 'buy' ? Math.max(f, Math.floor((ask + f) / 2)) : Math.min(f, Math.ceil((ask + f) / 2)); r = left <= 0 ? 'shut' : mad ? 'angry' : gap < .03 ? 'near' : 'no' }
    return { r, ask, pat: patience(S, id, k, side) };
  }

  /* ---- the deal itself: n pieces for `total` coins. Settlements.trade moves the goods (and its rules for the merchants' guild), the difference to its own price is given back here → coins in (+) or out (−), 0 = nothing happened */
  function deal(S, id, k, side, n, total) {
    const s = ST(), t = book(S), before = have(S, k), c0 = side === 'sell' ? unitCost(S, k) : 0, mine = side === 'sell' ? own(S, id, k, n) : 0, f = full(S, id, k, side, n);
    clip(S, t.cost, k); for (const x in t.here) clip(S, t.here[x], k);
    total = side === 'buy' ? Math.min(f, Math.max(total ?? f, last(S, id, k, side, n))) : Math.max(0, Math.min(total ?? f, last(S, id, k, side, n)));
    const g = s.trade(id, S, k, side === 'buy' ? n : -n), m = Math.abs(have(S, k) - before); if (!g || !m) return 0;
    const sum = m === n ? total : Math.round(total * m / n); S.gold += side === 'buy' ? -sum - g : sum - g;
    let won = null;
    if (side === 'buy') for (const r of [t.cost, t.here[id] ||= {}]) { const q = r[k] || (r === t.cost && before ? [before, before * s.TRADE[k]] : [0, 0]); r[k] = [q[0] + m, q[1] + sum] }
    else { won = Math.round(sum - c0 * m); t.won += won; const cut = (r, x) => { const q = r[k]; if (q && q[0] > x) r[k] = [q[0] - x, q[1] * (q[0] - x) / q[0]]; else delete r[k] }; cut(t.cost, m); if (t.here[id] && mine) cut(t.here[id], mine); for (const x in t.here) clip(S, t.here[x], k) }
    t.log.unshift([side === 'buy' ? m : -m, k, id, side === 'buy' ? -sum : sum, day(), won]); t.log.length = Math.min(t.log.length, LOG);
    return side === 'buy' ? -sum : sum;
  }

  /* ---- where to go: the best load for every town on the trade map, by profit per day on the road */
  const road = (a, b) => R().road[a + '|' + b] || R().road[b + '|' + a] || null, days = h => Math.max(1, Math.ceil(h / HOURS));
  const open = (S, id) => { const T = ST().SETTLEMENTS[id]; return !!T && !!R().town[id] && (!T.enemyGate || !!book(S).seen[id]) };
  const risk = e => e < .8 ? 'ทางเงียบ' : e < 2 ? 'ทางมีศัตรูบ้าง' : 'ทางอันตราย';
  function trips(S, id) {
    const s = ST(), out = [], room = s.cargoMax(S) - s.load(S); if (!R().town[id]) return out;
    for (const t in R().town) { const w = t !== id && open(S, t) && road(id, t); if (!w) continue; let best = null;
      for (const k in s.TRADE) { const b = s.buyPrice(id, k), x = known(S, t, k), c = Math.min(room, Math.floor((S.gold || 0) / b)), p = (x.v - b) * c; if (p > 0 && (!best || p > best.p)) best = { t, k, n: c, b, s: x.v, p, sure: x.sure, ago: x.ago, d: days(w[0]), risk: risk(w[1]) } }
      if (best) out.push(best) }
    return out.sort((a, b) => b.p / b.d - a.p / a.d);
  }
  root.TradeBook = { MIN, MAX, PAT, book, note, known, unitCost, full, patience, last, why, offer, deal, road, open, trips, own };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TradeBook;
})(typeof window !== 'undefined' ? window : globalThis);
