/* THE FARM'S YEAR (farm overhaul part 3) — what the days of the year hold for the farm and the village: birthdays, what people like from the farm,
   requests for produce, and the four festivals. Rules only, no DOM (tools/test-farm-year.cjs). Played in the 3D town by js/fest-play.js, shown by js/farm-book.js.
   Save: game.village.fy = { ask: { day of the last request }, fest: { <id>: year it was played } } · a request itself sits in the village journal (village.vj.reqs).
   The harvest festival is in the story; the other three, the birthdays, the tastes and every number are proposals. */
(function (root) {
  'use strict';
  const SEASONS = ['spring', 'summer', 'autumn', 'winter'], DAYS = 28, YEAR = DAYS * 4;
  const at = (s, d) => SEASONS.indexOf(s) * DAYS + d;                        // day of the year 1 … 112
  const dayOfYear = d => (Math.max(1, d) - 1) % YEAR + 1, yearOf = d => Math.floor((Math.max(1, d) - 1) / YEAR), seasonOf = d => SEASONS[Math.floor((dayOfYear(d) - 1) / DAYS)], seasonDay = d => (dayOfYear(d) - 1) % DAYS + 1;
  const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return h >>> 0 };
  const Gd = () => root.Garden;

  /* ---------- birthdays and tastes ---------- a taste = produce without its size (egg_l counts as egg) */
  const PEOPLE = {
    oren: ['winter', 9, 'herb', 'soup'], may: ['spring', 6, 'flour', 'egg'], bryn: ['summer', 20, 'wheat', 'cheese'], hilda: ['autumn', 11, 'pumpkin', 'carrot'], pip: ['spring', 19, 'goatmilk', 'strawberry'],
    gus: ['winter', 16, 'potato', 'cheese'], marta: ['autumn', 4, 'soup', 'potato'], tom: ['summer', 3, 'potato', 'omelette'], lin: ['winter', 25, 'herb', 'jam'], mira: ['spring', 25, 'jam', 'herb'], saf: ['summer', 10, 'herb', 'cabbage'],
    ken: ['autumn', 17, 'omelette', 'potato'], ella: ['spring', 11, 'wool', 'yarn'], joe: ['summer', 25, 'tomato', 'fish'], shep: ['winter', 4, 'wool', 'goatcheese'], pim: ['summer', 7, 'strawberry', 'jam'], dork: ['winter', 13, 'soup', 'egg'],
    vera: ['autumn', 8, 'koi', 'yarn'], graven: ['autumn', 1, 'cheese', 'koi'], tess: ['spring', 3, 'strawberry', 'herb'], finn: ['summer', 17, 'jam', 'omelette'], mother: ['autumn', 20, 'soup', 'herb'],
  };
  /* companions: a small liking for food from the farm; what they love and hate stays in js/bond.js */
  const MATES = { kier: 'omelette', sigrid: 'cheese', bram: 'soup', luna: 'jam', ren: 'carrot', berg: 'potato', olwen: 'goatcheese', nadia: 'strawberry', mil: 'omelette', orla: 'soup', sib: 'jam' };
  const plain = k => String(k).replace(/^veg_/, '').replace(/_[mlg]$/, '');
  const birthday = (id, d) => { const p = PEOPLE[id]; return !!p && at(p[0], p[1]) === dayOfYear(d) };
  const taste = (id, key) => { const k = plain(key), p = PEOPLE[id]; return p ? (k === p[2] ? 'love' : k === p[3] ? 'like' : 'none') : MATES[id] === k ? 'like' : 'none' };
  /* how much closer a villager gets from one piece of produce · bigger and golden pieces please more · a birthday doubles it */
  function giftWorth(id, key, d) { const t = taste(id, key), size = /_g$/.test(key) ? 1 : /_l$/.test(key) ? .5 : 0, n = (t === 'love' ? 2 : t === 'like' ? 1 : .5) + size; return { taste: t, aff: birthday(id, d) ? n * 2 : n, birthday: birthday(id, d) } }

  /* ---------- requests ---------- one open at a time, a new one four days after the last; only what the season or the farm can give */
  const ASK_EVERY = 4, ASK_DAYS = 10;
  const ASKS = { may: ['wheat', 'egg', 'strawberry'], marta: ['potato', 'carrot', 'tomato', 'cabbage', 'pumpkin'], saf: ['herb'], ella: ['wool'], bryn: ['wheat'], oren: ['herb', 'cabbage'], mother: ['lettuce', 'carrot', 'herb'], pim: ['strawberry'], joe: ['tomato', 'potato'], tess: ['herb', 'lettuce'] };
  function askable(G, d) {
    const g = Gd(), s = seasonOf(d), out = []; if (!g) return out;
    for (const [who, list] of Object.entries(ASKS)) for (const k of list) {
      const C = g.CROPS[k]; if (C ? C.seasons.includes(s) && DAYS - seasonDay(d) + 1 >= C.days : (G?.animals || []).some(a => g.ANIMALS[a.kind].product === k)) out.push([who, k]);
    } return out;
  }
  function nextAsk(v, G, d) {
    const fy = v.fy ||= {}, open = (v.vj?.reqs || []).some(r => r.farm && !r.done && r.until >= d); if (open || !G || d - (fy.ask ?? d - ASK_EVERY) < ASK_EVERY) return null;
    const list = askable(G, d); if (!list.length) return null; const [who, k] = list[hash('ask:' + d) % list.length], X = Gd().GOODS[k], C = Gd().CROPS[k], n = C ? Math.max(3, C.yield * 2) : 3; fy.ask = d;
    return { key: 'farm:' + d, farm: true, who, title: `${X.name} ${n} ชิ้น`, hint: `นำ${X.name} ${n} ชิ้นไปให้ ภายในวันที่ ${seasonDay(d + ASK_DAYS)}`, need: { veg: k, n }, reward: { coins: Math.round(X.sell * n * 1.6) + 10 }, day: d, until: d + ASK_DAYS, done: false };
  }
  /* pieces at hand, in the basket of the farm and in the bag, smallest first */
  const pieces = (v, G, k) => { const out = []; for (const sfx of ['', '_m', '_l', '_g']) { for (const [o, key] of [[G?.basket, k + sfx], [v.bag, 'veg_' + k + sfx]]) if (o?.[key] > 0) out.push([o, key, o[key]]) } return out };
  const have = (v, G, k) => pieces(v, G, k).reduce((a, x) => a + x[2], 0);
  function pay(v, G, k, n) { if (have(v, G, k) < n) return false; for (const [o, key, q] of pieces(v, G, k)) { const t = Math.min(n, q); if ((o[key] -= t) <= 0) delete o[key]; if (!(n -= t)) break } return true }

  /* ---------- the four festivals ---------- */
  const FESTS = {
    walk: { name: 'วันจูงสัตว์', from: at('spring', 14), to: at('spring', 14), open: 8, close: 18, host: 'pip', what: 'จูงสัตว์ของเราเดินรอบหมู่บ้าน' },
    pot: { name: 'วันหม้อรวม', from: at('summer', 14), to: at('summer', 14), open: 8, close: 20, host: 'may', what: 'ช่วยป้าเมย์หาของที่ซุปยังขาด' },
    harvest: { name: 'เทศกาลเก็บเกี่ยว', from: at('autumn', 22), to: at('autumn', 28), open: 8, close: 20, host: 'hilda', what: 'จัดโต๊ะประกวดผลผลิต 3 อย่าง' },
    lamps: { name: 'คืนส่งโคม', from: at('winter', 21), to: at('winter', 21), open: 18, close: 24, host: 'gus', what: 'จุดโคมหน้าบ้านก่อนลมพัดไฟดับ' },
  };
  const played = (v, id, d) => v?.fy?.fest?.[id] === yearOf(d), onDay = (F, d) => dayOfYear(d) >= F.from && dayOfYear(d) <= F.to;
  const today = d => Object.keys(FESTS).find(k => onDay(FESTS[k], d)) || null;
  function openNow(v, d, minutes) { const k = today(d), F = FESTS[k], h = minutes / 60; return k && !played(v, k, d) && h >= F.open && h < F.close ? k : null }
  const nextFest = d => Object.entries(FESTS).map(([id, F]) => ({ id, ...F, left: onDay(F, d) ? 0 : (F.from - dayOfYear(d) + YEAR) % YEAR })).sort((a, b) => a.left - b.left)[0];
  /* result 0 … 3 → what it brings · the caller adds the affection */
  const PRIZE = { walk: [0, 20, 50, 90], pot: [0, 20, 40, 70], harvest: [0, 20, 50, 120], lamps: [0, 20, 50, 90] }, NAME = [0, 1, 2, 4];
  function finish(v, id, d, rank) { ((v.fy ||= {}).fest ||= {})[id] = yearOf(d); const coins = PRIZE[id][rank], rep = NAME[rank]; v.coins = (v.coins || 0) + coins; return { rank, coins, rep } }

  /* flavours: the pot misses one of them, each judge looks for one */
  const FLAVOUR = { sweet: ['strawberry', 'pumpkin', 'jam'], fresh: ['lettuce', 'tomato', 'cabbage', 'herb'], filling: ['potato', 'carrot', 'wheat', 'flour', 'soup'], rich: ['egg', 'milk', 'goatmilk', 'cheese', 'goatcheese', 'omelette'] }, KEYS = Object.keys(FLAVOUR);
  const flavour = k => KEYS.find(f => FLAVOUR[f].includes(plain(k))) || null;
  const pick = (list, seed) => list[hash(seed) % list.length], shuffled = (list, seed) => list.map((x, i) => [hash(seed + ':' + i), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  /* how good one piece is, 0 … 3: the stars a crop has earned on this farm, the size of an animal's gift, 2 for what the kitchen made */
  function quality(G, k) { const g = Gd(), p = plain(k); return g?.CROPS[p] ? Math.max(1, Math.min(3, G?.best?.[p] || 1)) : /_g$/.test(k) ? 3 : /_[ml]$/.test(k) || g?.MADE[p] ? 2 : 1 }
  /* what can be carried to a festival: one piece of each kind, best first */
  const bring = (v, G) => { const seen = {}; for (const [o, pre] of [[G?.basket, ''], [v.bag, 'veg_']]) for (const key in o || {}) { if (!(o[key] > 0) || pre && !key.startsWith(pre)) continue; const k = key.slice(pre.length), p = plain(k); if (!flavour(k)) continue; if (!seen[p] || quality(G, k) > quality(G, seen[p])) seen[p] = k } return Object.values(seen).sort((a, b) => quality(G, b) - quality(G, a) || (a < b ? -1 : 1)) };
  const payExact = (v, G, k) => { for (const [o, key] of [[G?.basket, k], [v.bag, 'veg_' + k]]) if (o?.[key] > 0) { if (--o[key] <= 0) delete o[key]; return true } return false };

  /* the pot: three people, each tells one thing; only together they leave a single answer */
  function pot(d) {
    const y = yearOf(d), want = pick(KEYS, 'pot:' + y), not = shuffled(KEYS.filter(k => k !== want), 'not:' + y), who = shuffled(['marta', 'bryn', 'tom', 'mother', 'lin'], 'who:' + y).slice(0, 3);
    return { want, tips: who.map((id, i) => ({ who: id, not: not[i] })) };
  }
  const potScore = (d, G, k) => flavour(k) === pot(d).want ? Math.min(3, 1 + quality(G, k)) : 1;
  /* the table: three judges, three different flavours; order does not matter */
  function judges(d) { const y = yearOf(d), f = shuffled(KEYS, 'judge:' + y); return ['oren', 'may', 'saf'].map((who, i) => ({ who, want: f[i] })) }
  function tableScore(d, G, items) {
    const J = judges(d), left = [...items], marks = J.map(j => { const i = left.map((k, n) => [flavour(k) === j.want ? quality(G, k) : -1, n]).sort((a, b) => b[0] - a[0])[0]; if (!i || i[0] < 0) return { ...j, item: null, mark: 0 }; const item = left.splice(i[1], 1)[0]; return { ...j, item, mark: 1 + quality(G, item) } });
    const sum = marks.reduce((a, m) => a + m.mark, 0); return { marks, sum, rank: sum >= 9 ? 3 : sum >= 6 ? 2 : sum >= 3 ? 1 : 0 };
  }
  /* the walk: an animal keeps its calm better the closer it is; it startles at some of the stops */
  const WALK = { stops: 6, scares: 3, scare: 34, pat: 24, hurry: 9, rest: 3, low: 40 };
  const calmStart = hearts => Math.min(100, 55 + hearts * 4), scares = d => shuffled([0, 1, 2, 3, 4, 5], 'scare:' + yearOf(d)).slice(0, WALK.scares).sort();
  const calmStep = (calm, dt, moving) => Math.max(0, Math.min(100, calm + (moving ? calm < WALK.low ? -WALK.hurry : 0 : WALK.rest) * dt));
  const walkRank = (bolts, hearts) => Math.max(1, 3 - bolts - (hearts < 2 ? 1 : 0));
  /* the lamps: a flame in the hand, a wind that comes and goes · the eight doors are 200 m apart in all, 45 s of walking, about a minute with the gusts */
  const LAMPS = { n: 8, time: 95, burn: 1.4, still: .5, run: 26 };
  const gust = (d, t) => { const k = Math.floor(t / 9); return k > 0 && hash('wind:' + yearOf(d) + ':' + k) % 10 < 6 && t % 9 > 3.2 && t % 9 < 6.6 }, warn = (d, t) => !gust(d, t) && gust(d, t + 1.6);
  const flameStep = (f, dt, moving, wind) => Math.max(0, f - (wind ? moving ? LAMPS.run : LAMPS.still : LAMPS.burn) * dt);
  const lampRank = lit => lit >= 8 ? 3 : lit >= 6 ? 2 : lit >= 3 ? 1 : 0;

  /* ---------- the calendar ---------- one season: what each day holds */
  function calendar(d) {
    const first = d - seasonDay(d) + 1, names = root.VillageLife?.P || {};
    return Array.from({ length: DAYS }, (_, i) => { const n = first + i, f = today(n); return { n: i + 1, day: n, today: n === d, past: n < d, fest: f && { id: f, name: FESTS[f].name, done: false }, births: Object.keys(PEOPLE).filter(id => birthday(id, n)).map(id => ({ id, name: id === 'mother' ? 'แม่' : names[id]?.name || id })) } });
  }
  const api = { DAYS, YEAR, PEOPLE, MATES, FESTS, FLAVOUR, WALK, LAMPS, ASK_EVERY, ASK_DAYS, at, dayOfYear, yearOf, seasonOf, seasonDay, plain, birthday, taste, giftWorth, askable, nextAsk, have, pay, payExact, today, openNow, played, nextFest, finish, flavour, quality, bring, pot, potScore, judges, tableScore, calmStart, calmStep, scares, walkRank, gust, warn, flameStep, lampRank, calendar };
  root.FarmYear = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
