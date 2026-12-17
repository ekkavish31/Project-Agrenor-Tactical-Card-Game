/* v98.1516 · TOWN GEN 2D — the 3D village generator's layout rules, laid out straight onto the 2D village map (village-town.html?town=<id>) with the existing 2D pictures
   (creator 17 Dec 2026: "กลับมาทำ 2D asset ต่อ" · "ตัวเจนเมืองออโต้ จะทำไงได้บ้าง" → "เริ่มเลย").
   What it carries over from js/town3d/towngen.js (docs: .claude/skills/agrenor-town-gen):
     • roads first, and few of them: two winding streets cross at the fountain plaza, a few side streets branch off them (T junctions), one road runs out to the gate
     • zones say what a place is (landmarks on the plaza rim, houses further out, fields beyond), they are not blocks cut by roads
     • houses stand shoulder to shoulder along a street on ONE building line, door square to the road, a short path from door to road
     • behind a house: its back garden (vegetable beds / grass), some fenced (tier share like fencePlan) · open ground beyond the houses becomes crop fields
   What is different in 2D (fixed camera): a picture has only two facings — as drawn (its door looks down-right, toward +u · the engine calls it 'SW') or mirrored
     (door down-left, toward +v · 'SE'; mirroring is the engine's normal way). So a street running along u has its houses on its −v side only (mirrored, door onto it)
     and one running along v on its −u side (as drawn). The engine's own door point (door(o)) lies on the other face, so every building gets an `entry` in front of its
     real door. The other side of a
     street shows the BACK GARDENS of the next row, or fields — never the back of a house with its door turned away from the road.
   Pictures: per town from the asset catalog (js/asset-catalog-3d.js `src` = the 2D picture each 3D model was made from, with role / biome / tier / style tags),
     the Fernvale pictures as the fallback. Houses wear npc-house-1…8 (by the Fernvale place that owns that picture) or a town picture (log home, row house, miner home).
   Output: exactly what TownMaps.fromSub returns (base · places · roads · exits · spawn · acts · pictures · links …) + layout.assets (house art, red frames, fences)
     + `ground` (soil / clover patches painted once on a town with no saved ground). The editor edits it like any town; a saved copy of the town wins (own saves '@<town>').
   Pure (no DOM): tools/test-town-gen-2d.cjs · preview tools/shot-town-gen-2d.cjs.
   API: TownGen2D.build(spec, opt) → { map, stats } · TownGen2D.PIC (picture widths) · TownGen2D.ROLE_OF (anchor → catalog role) */
(function (root) {
  'use strict';
  /* ---------- world geometry of village-town.html (keep in step with project() / inv() / center() / door() there) ---------- */
  const MX = 44.8, MY = 25.2;
  const proj = (u, v) => ({ x: 2240 + (u - v) * 28, y: 1232 + (u + v) * 14 });
  const inMap = (u, v, m = 0) => { const p = proj(u, v); return p.x > 12 + m * 28 && p.x < 4468 - m * 28 && p.y > 26 + m * 14 && p.y < 2494 - m * 14 };
  /* ---------- settlement size → town radius (cells) · streets · houses ---------- */
  const SIZE = { hamlet: { R: 28, side: 1, houses: 7 }, village: { R: 40, side: 3, houses: 16 }, town: { R: 46, side: 4, houses: 24 }, capital: { R: 52, side: 6, houses: 32 } };
  /* anchor (js/town-walk-maps.js ANCHOR · TownBuilder.ROLE) → catalog role · Fernvale picture id used when the catalog has none for this town */
  const ROLE_OF = { 'at:inn': ['inn', 'inn'], 'at:shop': ['shop', 'shop'], 'at:hall': ['hall', null], 'at:temple': ['temple', 'temple'], 'at:guild': ['guild', 'guild'], 'at:museum': ['hall', null],
    'at:lodge': ['house', null], 'at:depot': ['warehouse', null], 'at:mine': ['mine', null], 'at:gate': ['gate', null], 'at:wall': ['gate', null] };
  /* drawn width (world px at 100 %) and the picture's front-corner share from its left edge (ax) — Fernvale values (village-town.html artSpecs / NPC_HOUSE_SPEC × 0.73) */
  const FERN = { inn: [780, .31], guild: [1000, .40], healer: [840, .43], shop: [720, .29], market: [740, .29], temple: [660, .31], forge: [800, .34], house: [720, .29] };
  const NPC_W = [664, 625, 544, 663, 491, 484, 462, 764].map(w => Math.round(w * .73));
  const NPC_ART = ['npc10', 'npc1', 'npc2', 'npc6', 'npc9', 'npc0', 'npc5', 'npc4'];   /* the Fernvale place that wears npc-house-(i+1) (village-town.html NPC_HOUSE_OF) → data.buildings[id].art */
  /* drawn width by catalog role for the town pictures (buildings/towns/*.webp are 1000–1774 px files of different building sizes) */
  const ROLE_W = { inn: 760, hall: 720, guild: 760, temple: 660, shop: 640, healer: 720, warehouse: 680, gate: 620, work: 660, farm: 680, water: 460, house: 470, mine: 520 };
  const WIDE = { 'lakenhold-rowhouse': 330, 'lakenhold-shop': 470, 'lakenhold-arcane-tower': 460, 'thornwatch-log-home': 470, 'deepcairn-miner-home': 440 };
  /* roles with no Fernvale picture and no town picture for this town: a ready building picture (docs/art-ready.json) instead of the engine's fallback house */
  const SPARE = { hall: ['assets/objects/house-01.webp', 660], house: ['assets/village-town/buildings/house-02.webp', 470], warehouse: ['assets/village-town/buildings/house-03.webp', 500],
    mine: ['assets/village-town/buildings/deepcairn-mine-portal.webp', 430], gate: ['assets/village-town/buildings/mirnul-gatehouse.webp', 400] };
  /* small stations: a prop picture (they used to fall back to the full-size house picture) */
  const SMALL = { 'at:board': ['assets/village-town/decor/v1-notice-board.webp', 170], 'at:people': ['assets/village-town/decor/market-stall-red.webp', 250], 'at:rest': ['assets/village-town/props/picnic-bench.webp', 170],
    'at:fire': ['assets/village-town/decor/trail-cairn.webp', 120], 'at:camp': ['assets/village-town/decor/trail-tent.webp', 220], 'at:faith': ['assets/village-town/props/angel-statue.webp', 150], 'at:tower': ['assets/village-town/decor/trail-watch-platform.webp', 250] };
  const PIC = { FERN, NPC_W, ROLE_W, WIDE, SPARE, SMALL };
  const NAME = { 'at:inn': 'โรงเตี๊ยม', 'at:shop': 'ร้านค้า', 'at:hall': 'ศาลาว่าการ', 'at:temple': 'วิหาร', 'at:guild': 'สำนักสมาคม', 'at:museum': 'พิพิธภัณฑ์', 'at:lodge': 'ที่พัก', 'at:depot': 'คลังเสบียง', 'at:mine': 'ปากเหมือง', 'at:gate': 'ประตู/ท่า', 'at:wall': 'ประตูกำแพง',
    'at:tower': 'ลานหอคอย', 'at:board': 'กระดานข่าว', 'at:people': 'ลานคนในเมือง', 'at:rest': 'ที่พักเหนื่อย', 'at:fire': 'กองไฟเล่าเรื่อง', 'at:camp': 'ค่ายพัก', 'at:faith': 'ที่พักผู้แสวงบุญ' };
  const BIG = ['at:inn', 'at:shop', 'at:hall', 'at:temple', 'at:guild', 'at:museum', 'at:lodge', 'at:depot', 'at:mine', 'at:gate', 'at:wall'];
  const ROOF = ['#a75939', '#ac5735', '#944937', '#4d7b78', '#aa6039', '#b65d45'];
  /* fenced share by tier (the 3D fencePlan table: 20 / 30 / 40 / 50 %, cap 45 %) */
  const FENCE_SHARE = { hamlet: .2, village: .3, town: .4, capital: .45 };
  /* ---------- seeded random ---------- */
  const strSeed = s => { let h = 7; for (const c of String(s)) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0; return h };
  function rng(seed) { let s = seed | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
  const r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000;
  /* ---------- roads: polylines in world cells [[u,v],…] with a half width (cells) ---------- */
  function segDist(u, v, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy, t = l2 ? Math.max(0, Math.min(1, ((u - a[0]) * dx + (v - a[1]) * dy) / l2)) : 0; return Math.hypot(u - (a[0] + dx * t), v - (a[1] + dy * t)) }
  const roadGap = (roads, u, v) => { let m = 1e9; for (const r of roads) for (let i = 1; i < r.pts.length; i++) m = Math.min(m, segDist(u, v, r.pts[i - 1], r.pts[i]) - r.hw); return m };
  /* a street along one axis ('u' = v stays about constant), from t0 to t1 at offset `at`, bending gently (amp) — sampled every ~3 cells */
  function street(axis, at, t0, t1, amp, R, k) {
    const pts = [], n = Math.max(2, Math.round(Math.abs(t1 - t0) / 3)), ph = R() * 6.28, f = .55 + R() * .5, lean = (R() * 2 - 1) * amp * .5;
    for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, s = i / n, off = at + Math.sin(ph + s * 3.14 * f) * amp + lean * (s - .5) * 2; pts.push(axis === 'u' ? [t, off] : [off, t]) }
    return pts;
  }
  /* point and tangent at arc length t along a polyline */
  function along(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { len: L[L.length - 1], at(t) { let i = 1; while (i < pts.length - 1 && L[i] < t) i++; const a = pts[i - 1], b = pts[i], l = L[i] - L[i - 1] || 1, k = Math.max(0, Math.min(1, (t - L[i - 1]) / l)); return { u: a[0] + (b[0] - a[0]) * k, v: a[1] + (b[1] - a[1]) * k, tu: (b[0] - a[0]) / l, tv: (b[1] - a[1]) / l } } } }
  /* ---------- the catalog: which picture each role uses in this town ---------- */
  function picturesFor(spec, ctx, R) {
    const C = ctx.catalog || root.AssetCatalog3D, out = { role: {}, houses: [] };
    const cx = C ? C.contextFor(spec.id) : { tier: spec.tier, biome: spec.biome, style: 'talchor', season: 'summer' };
    if (spec.tier && cx) cx.tier = spec.tier === 'capital' ? 'capital' : cx.tier;
    /* every 2D picture so far is Talchor art (ART-DIRECTION §1.5): a realm with no picture of its own borrows Talchor's for the same biome / size */
    const pool = c => C ? C.ENTRIES.filter(e => e.kind === 'building' && e.src && !e.only && (!C.fits || C.fits(e, c))) : [];
    const strict = pool(cx), loose = cx ? pool({ ...cx, style: 'talchor' }) : [], byRole = r => { const a = strict.filter(e => e.role === r); return a.length ? a : loose.filter(e => e.role === r) };
    const list = [...new Set([...strict, ...loose])];
    const widthOf = e => { const f = e.src.split('/').pop().replace(/\.\w+$/, ''); for (const [k, w] of Object.entries(WIDE)) if (f.startsWith(k)) return w; return ROLE_W[e.role] || 640 };
    for (const role of ['inn', 'hall', 'guild', 'temple', 'shop', 'healer', 'warehouse', 'gate', 'mine', 'water']) {
      const c = byRole(role).filter(e => /buildings\/towns\//.test(e.src)); if (c.length) { const e = c[Math.floor(R() * c.length)]; out.role[role] = { file: 'assets/' + e.src, width: widthOf(e), ax: .5, id: e.id } }
    }
    /* houses: the town's own pictures (log home, row houses, miner home) and the 8 village houses that fit its biome */
    for (const e of byRole('house')) { const m = /npc-house-(\d)/.exec(e.src); if (m) out.houses.push({ npc: +m[1], width: NPC_W[+m[1] - 1], ax: .5, id: e.id }); else out.houses.push({ file: 'assets/' + e.src, width: widthOf(e), ax: .5, id: e.id, own: true }) }
    if (!out.houses.some(h => !h.own)) for (let i = 1; i <= 8; i++) out.houses.push({ npc: i, width: NPC_W[i - 1], ax: .5, id: 'npc-house-' + i, borrowed: true });   /* too few town houses: the village houses fill in */
    out.ctx = cx; return out;
  }
  /* ---------- build ---------- */
  function build(spec, opt = {}) {
    if (!spec) return null;
    const seed = opt.seed != null ? opt.seed : strSeed(spec.seedKey || spec.id), R = rng(seed), S = SIZE[spec.tier] || SIZE.village, RR = S.R;
    const P = picturesFor(spec, opt, rng(seed + 17));
    const roads = [], boxes = [], places = [], ground = [], plots = [];
    /* plaza: at the middle, a little off, a fountain (the 'square' place) */
    const pz = { u: r2((R() * 2 - 1) * 2), v: r2((R() * 2 - 1) * 2), r: spec.tier === 'hamlet' ? 5 : 6.5 };
    boxes.push({ u0: pz.u - pz.r - 1.5, u1: pz.u + pz.r + 1.5, v0: pz.v - pz.r - 1.5, v1: pz.v + pz.r + 1.5, kind: 'plaza' });
    /* 1 · ROADS — the two main streets cross at the plaza (each bends a little) · the gate road continues one of them out to the map edge (toward the camera: +u or +v) */
    const gateAxis = R() < .5 ? 'u' : 'v', HW = { main: 2.1, lane: 1.5 };
    const aU = street('u', pz.v, -RR + R() * 4, RR - R() * 3, 1.2 + R() * .8, R), aV = street('v', pz.u, -RR + R() * 4, RR - R() * 3, 1.2 + R() * .8, R);
    roads.push({ pts: aU, hw: HW.main, kind: 'main', axis: 'u' }, { pts: aV, hw: HW.main, kind: 'main', axis: 'v' });
    const gStreet = gateAxis === 'u' ? aU : aV, gEnd = gStreet[gStreet.length - 1], gOut = [];
    { let u = gEnd[0], v = gEnd[1]; for (let i = 0; i < 40 && inMap(u, v, 1.5); i++) { gOut.push([r2(u), r2(v)]); if (gateAxis === 'u') u += 1.6; else v += 1.6 } }
    if (gOut.length > 1) roads.push({ pts: gOut, hw: HW.main, kind: 'main', axis: gateAxis, gate: true });
    const exitAt = gOut.length ? gOut[gOut.length - 1] : gEnd;
    /* side streets: parallel to a main street, ~17–20 cells away (one row of houses + gardens in between), branching off the other main street (T junction) */
    const sides = [], gapRow = () => 17 + R() * 3;
    const sideSlots = [['u', -1], ['v', -1], ['u', 1], ['v', 1], ['u', -2], ['v', -2]].slice(0, S.side);
    for (const [ax, k] of sideSlots) {
      const base = ax === 'u' ? pz.v : pz.u, off = base + k * (Math.abs(k) === 2 ? 2 * 17.5 : gapRow()); if (Math.abs(off) > RR - 4) continue;
      const cross = ax === 'u' ? pz.u : pz.v, dir = R() < .5 ? -1 : 1, far = cross + dir * (RR - 2 - R() * 5), near = cross - dir * (2 + R() * 6);   /* runs from just past the main street to one side */
      const pts = street(ax, off, Math.min(near, far), Math.max(near, far), .8 + R() * .8, R); sides.push(pts); roads.push({ pts, hw: HW.lane, kind: 'lane', axis: ax });
    }
    const tidy = r => r.pts.map(([u, v]) => [r2(u), r2(v)]);
    for (const r of roads) r.pts = tidy(r);
    /* 2 · BUILDINGS along the streets — front side only: an 'u' street keeps its houses on its −v side (door toward +v: picture mirrored = engine 'SE'), a 'v' street on its −u side (door toward +u: as drawn = 'SW') */
    const okBox = (b, pad = .4) => b.u0 > -RR - 6 && b.u1 < RR + 6 && b.v0 > -RR - 6 && b.v1 < RR + 6 && [[b.u0, b.v0], [b.u1, b.v0], [b.u0, b.v1], [b.u1, b.v1]].every(([u, v]) => inMap(u, v, 3))
      && !boxes.some(o => b.u0 < o.u1 + pad && b.u1 > o.u0 - pad && b.v0 < o.v1 + pad && b.v1 > o.v0 - pad);
    const offRoad = (b, m) => { for (let u = b.u0; u <= b.u1 + 1e-6; u += Math.max(.5, (b.u1 - b.u0) / 6)) for (let v = b.v0; v <= b.v1 + 1e-6; v += Math.max(.5, (b.v1 - b.v0) / 6)) if (roadGap(roads, u, v) < m) return false; return true };
    /* the picture's ground diamond (local axes: lu along the place's own u, lv along its own v; SW = world axes, SE swaps them) */
    const dims = pic => { const L = pic.width / 28; return { lu: Math.max(3, L * (pic.ax ?? .5)), lv: Math.max(3, L * (1 - (pic.ax ?? .5))) } };
    /* try to put a building of picture `pic` on street r at arc length t: its front edge on the building line (road edge + path) */
    function tryFront(r, t, pic, setback) {
      const A = along(r.pts), ax = r.axis, face = ax === 'u' ? 'SE' : 'SW', { lu, lv } = dims(pic);
      const W = lv, D = lu;   /* world extent along the street / across it: the door face runs along the street (its length is the picture's right share, 1 − ax) */
      if (t - W / 2 < .5 || t + W / 2 > A.len - .5) return null;
      const line = r.hw + setback;   /* road centre → front edge (one building line: the nearest bend of the street under the whole front decides) */
      let lo = 1e9, mid = A.at(t);
      for (let k = -W / 2; k <= W / 2 + 1e-6; k += W / 6) { const p = A.at(t + k); lo = Math.min(lo, ax === 'u' ? p.v : p.u) }
      const b = ax === 'u' ? { u0: mid.u - W / 2, u1: mid.u + W / 2, v0: lo - line - D, v1: lo - line } : { u0: lo - line - D, u1: lo - line, v0: mid.v - W / 2, v1: mid.v + W / 2 };
      if (!okBox(b) || !offRoad(b, .5)) return null;
      return { b, face, front: ax === 'u' ? 'v' : 'u', W, D, lu, lv, pic, road: r, t };
    }
    /* walk each street from the plaza outward, both directions, placing buildings shoulder to shoulder */
    const frontage = [];
    for (const r of roads) { if (r.gate) continue; const A = along(r.pts), c = (() => { let best = 0, bd = 1e9; for (let t = 0; t <= A.len; t += .5) { const p = A.at(t), d = Math.hypot(p.u - pz.u, p.v - pz.v); if (d < bd) { bd = d; best = t } } return best })();
      frontage.push({ r, A, from: c, dir: 1, at: c + (r.kind === 'main' ? pz.r + 3 : 3) }, { r, A, from: c, dir: -1, at: c - (r.kind === 'main' ? pz.r + 3 : 3) }) }
    /* landmarks first, on the plaza rim: the arms' front sides nearest the plaza (behind the fountain as seen from the camera) */
    const need = (spec.need || []).filter(a => BIG.includes(a));
    const wet = /lake|coast/.test(P.ctx?.biome || '') || /waterfront/.test(spec.layout || '');
    const wantLm = need.map(a => { let [role, fern] = ROLE_OF[a] || ['house', null]; if (a === 'at:gate' && wet && P.role.water) role = 'water'; const own = P.role[role]; const pic = own ? own : fern && FERN[fern] ? { width: FERN[fern][0], ax: FERN[fern][1], fern } : SPARE[role] ? { file: SPARE[role][0], width: SPARE[role][1], ax: .5 } : { width: ROLE_W[role] || 640, ax: .5, plain: true }; return { a, pic } })
      .sort((x, y) => y.pic.width - x.pic.width);
    const take = (slot, pic, setback) => {
      const at0 = slot.at;
      for (; slot.at > .5 && slot.at < slot.A.len - .5; slot.at += slot.dir * .5) {
        const W = dims(pic)[slot.r.axis === 'u' ? 'lu' : 'lv'], q = tryFront(slot.r, slot.at + slot.dir * W / 2, pic, setback);
        if (q) { boxes.push({ ...q.b, kind: 'bld' }); slot.at += slot.dir * (q.W + .6 + R() * .5); return q }
      }
      slot.at = at0; return null;
    };
    const lmSlots = frontage.filter(f => f.r.kind === 'main').sort((a, b) => a.dir - b.dir);
    let si = 0;
    for (const L of wantLm) { let q = null; for (let k = 0; k < lmSlots.length && !q; k++) { q = take(lmSlots[si % lmSlots.length], L.pic, 2.6); si++ }
      for (const f of frontage) if (!q) q = take(f, L.pic, 2.4);   /* the plaza rim is full: the nearest free frontage anywhere */
      if (q) plots.push({ ...q, anchor: L.a }) }
    /* SMALL STATIONS (board · people · rest …) on the plaza rim toward the camera (+u +v), never on a road */
    const smalls = (spec.need || []).filter(a => !BIG.includes(a)), small = [];
    smalls.forEach((a, i) => { for (let k = 0; k < 60; k++) { const ang = .2 + (i * 1.1 + k * .37) % 1.6, rad = pz.r + 2 + (k % 5), u = pz.u + Math.cos(ang) * rad, v = pz.v + Math.sin(ang) * rad, b = { u0: u - 1.2, u1: u + 1.2, v0: v - 1.2, v1: v + 1.2 };
      if (!okBox(b, .3) || !offRoad(b, .3)) continue; boxes.push({ ...b, kind: 'small' }); small.push({ a, u, v }); break } });
    /* houses: nearest street slots first, a gap now and then (a garden lot), until the town has its houses */
    const wantH = Math.max(spec.houses || 0, S.houses); let hn = 0, guard = 0;
    const hPick = () => { const own = P.houses.filter(h => h.own), npc = P.houses.filter(h => !h.own); return own.length && R() < (npc.some(h => h.borrowed) ? .5 : .35) ? own[Math.floor(R() * own.length)] : npc[Math.floor(R() * npc.length)] || own[0] };
    while (hn < wantH && guard++ < 400) {
      const open = frontage.filter(f => f.at > 1 && f.at < f.A.len - 1); if (!open.length) break;
      open.sort((a, b) => Math.abs(a.at - a.from) * (a.r.kind === 'main' ? 1 : 1.15) - Math.abs(b.at - b.from) * (b.r.kind === 'main' ? 1 : 1.15));
      const f = open[0]; if (R() < .12) { f.at += f.dir * (4 + R() * 4); continue }   /* an empty lot: grass / a garden between houses */
      const q = take(f, hPick(), 1.8 + R() * .5); if (q) { plots.push({ ...q, house: ++hn }) } else f.at = f.dir > 0 ? f.A.len + 1 : -1;   /* nothing fits further along this side: close it */
    }
    /* 3 · BACK GARDENS behind each house (opposite its street): soil beds or clover · some fenced (tier share, houses only) · then crop FIELDS on open ground beyond the houses */
    const fenceShare = FENCE_SHARE[spec.tier] || .3, gardens = [];
    for (const p of plots) {
      const depth = 3 + R() * 3, b = p.b, g = p.front === 'v' ? { u0: b.u0 + .3, u1: b.u1 - .3, v0: b.v0 - depth, v1: b.v0 - .3 } : { u0: b.u0 - depth, u1: b.u0 - .3, v0: b.v0 + .3, v1: b.v1 - .3 };
      if (!okBox(g, .2) || !offRoad(g, .4)) continue; boxes.push({ ...g, kind: 'garden' });
      const kind = p.house ? (R() < .55 ? 'soil' : 'clover') : 'clover'; gardens.push({ ...g, kind, of: p }); ground.push({ mat: kind, ...g });
      p.fenced = !!p.house && R() < fenceShare;
    }
    /* fields: sample the open ring between the houses and the forest, square to the nearest street */
    const fields = [];
    for (let i = 0; i < 160 && fields.length < (spec.tier === 'hamlet' ? 3 : 6); i++) {
      const a = R() * 6.283, rad = RR * (.55 + R() * .45), u = pz.u + Math.cos(a) * rad, v = pz.v + Math.sin(a) * rad, w = 6 + R() * 5, d = 4 + R() * 4;
      const f = { u0: u - w / 2, u1: u + w / 2, v0: v - d / 2, v1: v + d / 2 }; if (!okBox(f, 1.2) || !offRoad(f, 1.2)) continue;
      boxes.push({ ...f, kind: 'field' }); fields.push(f); ground.push({ mat: R() < .7 ? 'soil' : 'drygrass', ...f, rows: true });
    }
    /* district gates (TB3): at the far ends of the main streets (away from the town gate) */
    const linkAt = [];
    for (const [i, L] of (spec.links || []).entries()) { const r = i % 2 ? aV : aU, p0 = r[0], u = p0[0] - (r === aU ? -1.5 : 2.5), v = p0[1] - (r === aU ? 2.5 : -1.5); linkAt.push({ L, u, v }) }
    /* ---------- output in the village format (TownMaps.fromSub shape) ---------- */
    const base = [], placesOut = {}, acts = {}, pictures = {}, buildings = {}, fence = { pieces: {}, places: {} }, links = {};
    const sq = proj(pz.u, pz.v);
    base.push(['square', 'ลานกลางเมือง', r3(sq.x / MX), r3((sq.y + 6.8 * 14) / MY), 1.7, 1.7, 35, '#82b6b5']); placesOut.square = { x: r3(sq.x / MX), y: r3((sq.y + 6.8 * 14) / MY), facing: 'SW' };
    /* a place's centre from its picture's ground box: the picture's front corner sits at (centre ± o.d) → see village-town.html homeSpriteRect / artRect */
    const placeAt = (q, half) => {
      const b = q.b, bu = (b.u0 + b.u1) / 2, bv = (b.v0 + b.v1) / 2;
      const c = q.face === 'SW' ? { u: b.u1, v: b.v1 - half } : { u: b.u1 - half, v: b.v1 };   /* the picture's bottom (front) corner sits on the box's front corner (u1, v1) */
      const p = proj(c.u, c.v); return { x: r3(p.x / MX), y: r3((p.y + (half * 2) * 14) / MY), c };
    };
    let n = 0;
    for (const q of plots) {
      const half = Math.max(2.2, Math.min(5.4, q.pic.width / 150)), pos = placeAt(q, half), i = n++;
      let id, name;
      if (q.anchor) { id = q.anchor.replace('at:', ''); name = NAME[q.anchor] || id; acts[id] = [q.anchor] }
      else { id = 'npc-house' + q.house; name = 'บ้านในเมือง ' + q.house; acts[id] = [] }
      base.push([id, name, pos.x, pos.y, r2(half / 2), r2(half / 2), q.anchor ? 94 : 70, ROOF[i % ROOF.length]]);
      /* entry: in front of the real door, the middle of the face that looks onto the street (local axes of the place: SE swaps u / v) */
      const b = q.b, h2 = x => Math.round(x * 2) / 2, ent = q.front === 'v' ? { du: 1.5, dv: h2((b.u0 + b.u1) / 2 - pos.c.u) } : { du: 1.5, dv: h2((b.v0 + b.v1) / 2 - pos.c.v) };
      placesOut[id] = { x: pos.x, y: pos.y, facing: q.face, entry: ent };
      const B = buildings[id] = {};
      /* red frame (walk block): the picture's ground box less a margin all round, in world cells from the place centre (PieceGeometry.footprint: world axes, not mirrored) */
      { const b = q.b, m = .16; B.block = true; B.fw = r2((b.u1 - b.u0) * (1 - 2 * m)); B.fh = r2((b.v1 - b.v0) * (1 - 2 * m)); B.blockU = r2((b.u0 + b.u1) / 2 - pos.c.u); B.blockV = r2((b.v0 + b.v1) / 2 - pos.c.v) }
      if (q.pic.npc) { B.art = NPC_ART[q.pic.npc - 1]; B.sx = .73; B.sy = .73 }
      else if (q.pic.file) { const key = 'pic-' + q.pic.file.split('/').pop().replace(/\.\w+$/, ''); pictures[key] = { file: q.pic.file, width: q.pic.width }; if (q.anchor) pictures[id] = { file: q.pic.file, width: q.pic.width }; else B.art = key }
      if (q.fenced) fence.places[id] = { sides: { back: 'wood', left: R() < .5 ? 'wood' : 'hedge', right: 'wood', front: 'none' } };
      q.id = id;
    }
    small.forEach(s => { const id = s.a.replace('at:', ''), p = proj(s.u, s.v); if (SMALL[s.a]) pictures[id] = { file: SMALL[s.a][0], width: SMALL[s.a][1] }; base.push([id, NAME[s.a] || id, r3(p.x / MX), r3((p.y + 2.4 * 14) / MY), .6, .6, 40, '#8a7a5a']); placesOut[id] = { x: r3(p.x / MX), y: r3((p.y + 2.4 * 14) / MY), facing: 'SW' }; acts[id] = [s.a] });
    /* plaza paving + one short footpath from every door to its street (worn grass, walkable) */
    ground.push({ mat: 'plaza-slab', disc: { u: r2(pz.u), v: r2(pz.v), r: pz.r + 1.5 } });
    for (const q of plots) { const b = q.b, line = q.front === 'v' ? [[(b.u0 + b.u1) / 2, b.v1 + .4], [(b.u0 + b.u1) / 2, b.v1 + q.road.hw + 2.6]] : [[b.u1 + .4, (b.v0 + b.v1) / 2], [b.u1 + q.road.hw + 2.6, (b.v0 + b.v1) / 2]];
      ground.push({ mat: 'road-worn', line: line.map(([u, v]) => [r2(u), r2(v)]), w: 1.1 }) }
    let spawnAt = null;
    for (const { L, u, v } of linkAt) { const id = 'link-' + L.id, p = proj(u, v); pictures[id] = { file: 'assets/village-town/decor/signpost.webp', width: 150 }; base.push([id, 'ทางไป' + L.name, r3(p.x / MX), r3((p.y + 2.8 * 14) / MY), .8, .6, 70, '#8a7a5a']); placesOut[id] = { x: r3(p.x / MX), y: r3((p.y + 2.8 * 14) / MY), facing: 'SW' }; acts[id] = ['at:link:' + L.id]; links[id] = L.id; if (L.id === spec.from) spawnAt = proj(u, v + 3.8) }   /* just past the gate's door (centre + o.d 1.2 + 2) */
    const roadsOut = [], kinds = [];
    for (const r of roads) { roadsOut.push(r.pts.map(([u, v]) => { const p = proj(u, v); return { x: Math.round(p.x), y: Math.round(p.y), w: r.kind === 'main' ? .745 : .5 } })); kinds.push(r.kind === 'main' ? 'main' : 'lane') }
    const ep = proj(exitAt[0], exitAt[1]), pct = (x, lo, hi) => Math.max(lo, Math.min(hi, x)), sp = spawnAt || proj(exitAt[0] - (gateAxis === 'u' ? 3 : 0), exitAt[1] - (gateAxis === 'v' ? 3 : 0));
    const exits = [['ทางเข้าออกหมู่บ้าน', 51, 5], ['ประตูหมู่บ้าน', 92, 10], ['ทางเข้าออกหมู่บ้าน', 94, 52], ['ทางเข้าออกหมู่บ้าน', 92, 87], ['ประตูหมู่บ้าน', r3(pct(ep.x / MX, 2, 98)), r3(pct(ep.y / MY, 2, 98))], ['ทางเข้าออกหมู่บ้าน', 6, 17]];
    const map = {
      gen2d: true, seed, acts, pictures, links, district: spec.district || null, districtName: spec.districtName || '', terrain: [], ground,
      id: spec.id, name: spec.name, base, exits, EXIT_ON: [false, false, false, false, true, false], spawn: { x: sp.x, y: sp.y },
      layout: { version: 1, grid: 1, places: placesOut, exits: {}, roads: roadsOut, kinds, links: [], assets: { buildings, fence } }
    };
    const stats = { houses: hn, landmarks: plots.filter(p => p.anchor).length, need: need.length, missing: need.filter(a => !plots.some(p => p.anchor === a)), roads: roads.length, fenced: plots.filter(p => p.fenced).length, gardens: gardens.length, fields: fields.length, theme: P.ctx, boxes, plaza: pz, plots: plots.map(p => ({ id: p.id, face: p.face, front: p.front, b: p.b, pic: p.pic.file || p.pic.fern || (p.pic.npc ? 'npc-house-' + p.pic.npc : 'plain') })) };
    return { map, stats };
  }
  root.TownGen2D = { build, picturesFor, SIZE, ROLE_OF, PIC, proj };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TownGen2D;
})(typeof window !== 'undefined' ? window : globalThis);
