/* v98.1308 · TODO §48.7 step 4 (creator 1 Dec 2026 "เริ่มขั้น 4 เลย"): what the borders of Nor'Chorthal (Canon §M / M14) DO on the world map.
   Pure rules (no DOM) — js/world-map.js asks them on every step; tools/test-realm-rules.cjs checks them.
   • crossing(from, to, ctx) — stepping from one realm into another:
       - on a ROAD the border post stops you: pay the toll (none into the autonomous foothills, none into unclaimed land); no money → turned back.
         Off the road there is no post — but the wild way is where ambushes are (danger()).
       - into FROSTMERE while the war is on (war stage ≥ 1): it is the enemy's land — the walk stops and asks first (ctx.ask).
   • danger(ctx) — a multiplier for the ambush chance of one hex: safer near a town of the realm, riskier on the frontier and in unclaimed land,
     much riskier inside Nuleth during the war; the war front (Talchor ↔ Nuleth) gets riskier as the war grows.
   • foe(ctx, pick) — near the war front, or inside Nuleth at war, some ambushes are soldiers instead of beasts.
   No names are invented: the posts are named by role ("ด่านของทาลชอร์"). */
(function (root) {
  'use strict';
  const NAME = { aldren: 'ทาลชอร์', frostmere: 'นูเลท', westPlains: 'รัฐโนลูท', lakeState: 'รัฐเนียร์ทาล', riverConf: 'สมาพันธ์อูราทาล', saltHaven: 'ฟาลเฟรน', autoNE: 'เท็กเซีย · นูลคอร์', autoE: 'เท็กเซีย · คอรัล์ม', autoSE: 'เท็กเซีย · ไดคอร์' };
  const auto = z => /^auto/.test(z || '');
  /* toll by the realm you ENTER (a city-state asks little; the war kingdom asks a lot of foreigners) */
  const TOLL = { aldren: 6, westPlains: 6, lakeState: 8, riverConf: 5, saltHaven: 4, frostmere: 12 };
  function crossing(from, to, ctx = {}) {
    if (from === to || to === undefined) return null;
    const war = ctx.war || 0, road = !!ctx.road;
    if (to === null) return { kind: 'leave', msg: 'ออกจากเขต' + (NAME[from] || '') + ' — ที่นี่ไม่มีใครปกครอง' };
    if (auto(to)) return { kind: 'enter', msg: 'เข้าเขตปกครองตนเองเท็กเซีย — หมู่บ้านดูแลกันเอง ไม่มีด่าน', toll: 0 };
    if (to === 'frostmere' && war >= 1) return { kind: 'enemy', ask: true, msg: 'ข้างหน้าคือแดนนูเลท — สงครามยังไม่จบ ทหารลาดตระเวนของฝ่ายเหนือจะไม่ถามว่าเจ้ามาจากไหน', toll: road ? TOLL.frostmere : 0 };
    if (to === 'aldren') return { kind: 'home', msg: 'กลับเข้าเขตทาลชอร์' + (road ? ' — ทหารด่านโบกให้ผ่าน คนของราชอาณาจักรไม่เสียค่าผ่าน' : ''), toll: 0 };   /* the hero is from Fernvale: Talchor's own posts let them through */
    if (!road) return { kind: 'enter', msg: 'เข้าเขต' + NAME[to] + ' ทางป่า — ไม่ผ่านด่าน', toll: 0 };
    if (ctx.free) return { kind: 'enter', msg: 'เข้าเขต' + NAME[to] + ' — ด่านนี้ไม่เก็บค่าผ่านแล้ว', toll: 0 };   /* v98.1639 · js/side-quests.js noToll */
    const toll = TOLL[to] ?? 6;
    return { kind: 'post', msg: '🏰 ด่านของ' + NAME[to] + ' — ค่าผ่าน ' + toll + ' 💰', toll };
  }
  /* ctx: { realm, frontier (hexes to the nearest other realm, in 12-km units), nearTown (km to the nearest town of the same realm), war, front (km to the Talchor–Nuleth line),
          kr (v98.1488 · how much longer the map's hexes are than the 12-km ones these limits were tuned on: 1.45 in the lore-scale preview, so the limits cover the same hexes) } */
  function danger(ctx = {}) {
    const z = ctx.realm, war = ctx.war || 0, kr = ctx.kr || 1; let m = 1;
    if (z === null) m *= 1.4; else if (auto(z)) m *= 1.1;
    if (ctx.nearTown != null && ctx.nearTown < 40 * kr) m *= .7; else if (ctx.frontier != null && ctx.frontier < 3) m *= 1.25;
    if (z === 'frostmere' && war >= 1) m *= 1.3 + .15 * war;
    if (ctx.front != null && ctx.front < 60 * kr && war >= 2) m *= 1 + .1 * war;
    return Math.round(m * 100) / 100;
  }
  function foe(ctx = {}, pick) {
    const war = ctx.war || 0, kr = ctx.kr || 1, inEnemy = ctx.realm === 'frostmere' && war >= 1, atFront = ctx.front != null && ctx.front < 60 * kr && war >= 2;
    if ((inEnemy || atFront) && (ctx.roll ?? Math.random()) < (inEnemy ? .6 : .35)) return 'nulethSoldier';   /* v98.1317 · the north's patrol, not ทาลชอร์'s royal soldier */
    return pick;
  }
  root.RealmRules = { NAME, TOLL, crossing, danger, foe };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.RealmRules;
})(typeof window !== 'undefined' ? window : globalThis);
