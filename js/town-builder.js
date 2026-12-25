/* v98.1353 · TOWN BUILDER — a town SPEC → a walkable map (TODO 48.15 TB4 · creator 3 Dec 2026: "ทำตัวสร้างเมืองอัตโนมัติ").
   Output has exactly the shape of TownWalkMaps.MAPS[...] (js/town-walk-maps.js), so the sub-map engine (village-place.html), the world map's town menu and the editor (js/place-build.js) take it as it is,
   and a hand-edited copy (place-maps-v1) still wins over the generated one.
   RULES (creator):
     • the AI uses ONLY pictures from the READY list (all 3 ticks · js/art-ready.js → docs/art-ready.json), from any town (no "fernvale-only"). Where no ready picture fits a role the builder uses a
       code-drawn stand-in (`code:bld:…` house · `code:crate`) marked temp:true — never a picture that has not passed the checks.
     • deterministic: seed = town id (+ attempt) → the same map every time · it retries with the next seed until the checker (validate) finds nothing.
     • layouts: plaza (done) · avenue · lanes · camp · waterfront (water band + quay) · hillside (slope + terraces) done v98.1379 · hamlet (later — falls back to plaza).
   Pure (no DOM): tools/test-town-builder.cjs · tools/build-town-maps.cjs.
   API: TIERS · ROLE · specFor(town, ctx) · build(spec, ready) → { map, issues, seed } · validate(map) → [issues] · install(TownWalkMaps, ready) (browser: registers every town that has no hand map) */
(function (root) {
  'use strict';
  /* tier → floor size (cells) · how many plain houses · decoration density (per 100 cells of open floor) */
  const TIERS = { hamlet: { w: 8, d: 7, houses: 2, dens: 5 }, village: { w: 12, d: 11, houses: 5, dens: 7 }, town: { w: 14, d: 12, houses: 8, dens: 8 }, capital: { w: 16, d: 14, houses: 12, dens: 9 } };
  /* every anchor a station can carry (js/town-walk-maps.js ANCHOR values) → label · kind · footprint (w × d cells) · size class */
  const ROLE = {
    'at:inn': { n: 'โรงเตี๊ยม', kind: 'building', w: 3.2, d: 2.8, staff: 'f1' }, 'at:shop': { n: 'ร้านค้า', kind: 'building', w: 2.6, d: 2.4, staff: 'm1' }, 'at:hall': { n: 'ศาลาว่าการ', kind: 'building', w: 3.4, d: 2.8 },
    'at:temple': { n: 'วิหาร', kind: 'building', w: 3.6, d: 3 }, 'at:guild': { n: 'สำนักสมาคม', kind: 'building', w: 3.4, d: 3 }, 'at:museum': { n: 'พิพิธภัณฑ์', kind: 'building', w: 3, d: 2.6 },
    'at:lodge': { n: 'ที่พัก', kind: 'building', w: 2.4, d: 2 }, 'at:depot': { n: 'คลังเสบียง', kind: 'building', w: 2.8, d: 2.2, staff: 'm2' }, 'at:mine': { n: 'ปากเหมือง', kind: 'building', w: 3, d: 2 },
    'at:gate': { n: 'ประตู/ท่า', kind: 'building', w: 2.8, d: 1.6 }, 'at:wall': { n: 'ประตูกำแพง', kind: 'building', w: 3.2, d: 1.6 }, 'at:tower': { n: 'ลานหอคอย', kind: 'prop', w: 1.4, d: 1.4 },
    'at:board': { n: 'กระดานข่าว', kind: 'prop', w: 1, d: .8 }, 'at:people': { n: 'ลานคนในเมือง', kind: 'prop', w: 1.4, d: .9 }, 'at:rest': { n: 'ที่พักเหนื่อย', kind: 'prop', w: 1.2, d: 1.2 },
    'at:fire': { n: 'กองไฟเล่าเรื่อง', kind: 'prop', w: 1.2, d: 1.2 }, 'at:camp': { n: 'ค่ายพัก', kind: 'prop', w: 2, d: 1.8 }, 'at:faith': { n: 'ที่พักผู้แสวงบุญ', kind: 'prop', w: 1.2, d: 1.2 }
  };
  const BASE = ['at:inn', 'at:shop', 'at:hall', 'at:board', 'at:people', 'at:rest'];   /* every town offers these (the town menu's inn · food/potion/trade · hall · rumours · people) */
  /* style (realm look) → code-drawn stand-in colours */
  const STYLE = { common: { wall: '#e3d0a2', side: '#c9b383', roof: '#b5532f', roofD: '#8f3f22' }, stone: { wall: '#a39d90', side: '#857f73', roof: '#6b7078', roofD: '#555a62' }, timber: { wall: '#8d6a45', side: '#755736', roof: '#6a4a34', roofD: '#503625' },
    snow: { wall: '#9d9a94', side: '#807d77', roof: '#e8eef3', roofD: '#c4ced6' }, port: { wall: '#ece6d8', side: '#cfc8b6', roof: '#5d7390', roofD: '#475a74' }, river: { wall: '#9a7d58', side: '#7d6445', roof: '#5f8a52', roofD: '#486c3f' } };
  const STYLE_OF = { fernvale: 'common', brookmere: 'timber', lakenhold: 'stone', willowshore: 'port', deepcairn: 'stone', northgate: 'snow', thornwatch: 'timber', haven: 'port', vinehollow: 'river', nirasa: 'port', nolasa: 'timber', palasa: 'river', nulasa: 'snow', talmir: 'stone', logham: 'timber', raftham: 'port' };
  const BIOME_OF = { northgate: 'snow', deepcairn: 'snow', nulasa: 'snow', thornwatch: 'forest', brookmere: 'forest', willowshore: 'coast', haven: 'coast', nirasa: 'coast', lakenhold: 'any', logham: 'forest', raftham: 'coast' };
  const LAYOUT_OF = { haven: 'waterfront', willowshore: 'waterfront', northgate: 'avenue', deepcairn: 'hillside', nirasa: 'waterfront', thornwatch: 'camp', palasa: 'plaza', nolasa: 'avenue', raftham: 'waterfront', logham: 'camp' };
  const hash = (a, b, c) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 };
  const strSeed = s => { let h = 7; for (const c of String(s)) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0; return h };
  const strSeed2 = strSeed;
  const num = (x, d = 0) => Number.isFinite(+x) ? +x : d;
  /* ---------- spec from what the game already knows about a town ---------- */
  function specFor(town, ctx = {}) {
    const ST = ctx.Settlements || root.Settlements, SV = ctx.TownServices || root.TownServices, TW = ctx.TownWalkMaps || root.TownWalkMaps, S = ST?.SETTLEMENTS?.[town]; if (!S) return null;
    const tier = S.size === 'city' ? 'capital' : S.size === 'town' ? 'town' : 'village', anchors = [...BASE];
    for (const sv of (SV?.SVC?.[town] || [])) { const a = TW?.ANCHOR?.['svc:' + sv.key]; if (a && ROLE[a] && !anchors.includes(a)) anchors.push(a) }
    if (S.enemyGate) anchors.push('at:wall');
    const spec = { id: town, name: S.name, tier, style: STYLE_OF[town] || 'common', biome: BIOME_OF[town] || 'any', layout: LAYOUT_OF[town] || 'plaza', need: anchors, houses: TIERS[tier].houses };
    if (ctx.district === undefined) return spec;
    /* v98.1484 · TB3: one DISTRICT of a capital (a separate Fernvale-type map joined to the others by district gates) */
    const D = districtsFor(town, ctx), d = D && (D.find(x => x.id === ctx.district) || D[0]); if (!d) return spec;
    const moved = D.flatMap(x => x.take || []), hand = !!TW?.TOWNS?.includes(town);
    spec.need = d.main ? anchors.filter(a => hand || !moved.includes(a)) : anchors.filter(a => !hand && (d.take || []).includes(a));
    if (!d.main) spec.layout = d.layout || 'plaza';
    Object.assign(spec, { district: d.id, districtName: d.name, main: !!d.main, houses: d.houses, seedKey: d.main ? town : town + '~' + d.id, links: D.filter(x => x.id !== d.id && (d.main || x.main)).map(x => ({ id: x.id, name: x.name })) });
    return spec;
  }
  /* v98.1484 · TODO 48.15 TB3 — DISTRICTS of a capital (approved density, docs/TOWN-BUILDER-STANDARD-TH.md §4: a capital / city-state = 3–4 districts joined together).
     The first district ('main') is the one the town gate opens on (its hand-made map for the 4 hand-made towns); the others are generated. `take` = the anchors that move
     out of the main district into this one (generated towns only — a hand-made main map keeps all of its stations). District NAMES are plain descriptions (not canon names) [proposal].
     Towns / villages stay one map (the standard allows a town 1–2: not split yet). */
  const DISTRICTS = {
    capital: [{ id: 'main', name: 'ย่านประตูเมือง', main: true, houses: 5 }, { id: 'market', name: 'ย่านตลาด', layout: 'lanes', houses: 8, take: ['at:shop', 'at:guild', 'at:depot', 'at:lodge'] }, { id: 'hall', name: 'ย่านศาลากลาง', layout: 'avenue', houses: 5, take: ['at:hall', 'at:temple', 'at:museum', 'at:tower', 'at:faith'] }],
    /* the hand-made capital (lakenhold): its hand map stays the main district with every service · two more districts of homes from docs/ART-SETTLEMENTS-GAZETTEER-TH.md (lake harbour · row-house lanes) */
    hand: [{ id: 'main', name: 'ย่านจัตุรัส', main: true }, { id: 'harbor', name: 'ย่านท่าเรือทะเลสาบ', layout: 'waterfront', houses: 6 }, { id: 'lanes', name: 'ตรอกบ้านแถว', layout: 'lanes', houses: 9 }]
  };
  function districtsFor(town, ctx = {}) {
    const ST = ctx.Settlements || root.Settlements, TW = ctx.TownWalkMaps || root.TownWalkMaps, S = ST?.SETTLEMENTS?.[town]; if (!S || S.size !== 'city' || town === 'fernvale') return null;
    return (TW?.TOWNS?.includes(town) ? DISTRICTS.hand : DISTRICTS.capital).map(d => ({ ...d }));
  }
  /* v98.1484 · TB3: the GATES to the other districts — small stations (id 'link-<district>', anchor 'at:link:<district>') set where the hero can walk to them, as far from the town gate
     (and from each other) as the floor allows. Works on a generated plan and on a hand-made one (stations · floor · exit). Returns the number placed. */
  function addLinks(map, links, seed = 1) {
    const F = map.floor, ST = map.stations || (map.stations = []), ex = map.exit || { u: 0, v: F.d }, R = k => hash(seed, k, 29), w = 1.6, d = 1.2, out = [];
    const roads = map.roads || [], clash = (u, v) => ST.some(o => Math.abs(u - o.u) < (w + o.w) / 2 + .6 && Math.abs(v - o.v) < (d + o.d) / 2 + .6);
    const reach = (() => { const tmp = { floor: F, exit: ex, stations: ST }; return (u, v) => { const r = reachSet(tmp), k = Math.round(u / .5) + ',' + Math.round(v / .5); return r.has(k) } })();
    const Z = map.terrain || [], zone = (u, v) => Z.some(z => u + w / 2 + 1.5 > z.u0 && u - w / 2 - 1.5 < z.u1 && v + d / 2 + 1.5 > z.v0 && v - d / 2 - 1.5 < z.v1);   /* never in / next to the water · slope · camp fire */
    let n = 0;
    for (const L of links || []) {
      const cand = [];
      for (let i = 0; i < 260; i++) { const u = (R(i) * 2 - 1) * (F.w - 1.4), v = -F.d + 1 + R(400 + i) * (2 * F.d - 3); if (Math.abs(u) + w / 2 > F.w - 1.2 || v - d / 2 < -F.d + 1 || zone(u, v) || clash(u, v) || (roads.length && roadGap(roads, u, v) < w / 2 + .2)) continue;
        const far = Math.hypot(u - ex.u, v - ex.v), apart = out.length ? Math.min(...out.map(o => Math.hypot(u - o.u, v - o.v))) : 99, edge = Math.min(F.w - Math.abs(u), v + F.d); cand.push([far + Math.min(apart, 10) * 1.2 - edge * .8, u, v]) }
      cand.sort((a, b) => b[0] - a[0]);
      for (const [, u, v] of cand) { const s = { id: 'link-' + L.id, name: 'ทางไป' + L.name, actions: ['at:link:' + L.id], link: L.id, u: +u.toFixed(2), v: +v.toFixed(2), w, d, door: { du: 0, dv: d / 2 + 1.1 }, art: 'code:crate', width: 140, temp: true };
        ST.push(s); if (reach(s.u + s.door.du, s.v + s.door.dv)) { out.push(s); n++; break } ST.pop() }
    }
    return n;
  }
  /* ---------- pick pictures from the ready list ---------- */
  const fits = (a, biome) => a.meta ? (a.meta.biome === 'any' || a.meta.biome === biome) : (!a.biome || a.biome === 'any' || a.biome === biome);
  const roleOf = a => a.role || a.meta?.role;
  function pool(ready, role, biome) { return (ready || []).filter(a => roleOf(a) === role && fits(a, biome)) }
  const pickFrom = (list, r) => list.length ? list[Math.floor(r * list.length) % list.length] : null;
  /* a code-drawn building: size in half-extents + wall / roof colours (village-place.html codeArt 'bld:') */
  const bldArt = (w, d, style, h, face) => { const c = STYLE[style] || STYLE.common; return `code:bld:${w}:${d}:${h || 80}:${c.wall}:${c.side}:${c.roof}:${c.roofD}:${face || 'S'}` };
  /* ---------- organic layout: roads first, plots along them (creator 3 Dec: not symmetric · different plot sizes · roads wrap plots · some buildings touch · 4-way / 3-way / curves · doors face SW or SE) ---------- */
  const lerp = (a, b, t) => a + (b - a) * t;
  function polyLen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L }
  function pointAt(pts, t) { let acc = 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc + l >= t || i === pts.length - 1) { const k = l ? Math.min(1, Math.max(0, (t - acc) / l)) : 0; return { u: lerp(a[0], b[0], k), v: lerp(a[1], b[1], k), tu: l ? (b[0] - a[0]) / l : 1, tv: l ? (b[1] - a[1]) / l : 0 } } acc += l } return { u: pts[0][0], v: pts[0][1], tu: 1, tv: 0 } }
  function segDist(u, v, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy, t = l2 ? Math.max(0, Math.min(1, ((u - a[0]) * dx + (v - a[1]) * dy) / l2)) : 0; return Math.hypot(u - (a[0] + dx * t), v - (a[1] + dy * t)) }
  const roadGap = (roads, u, v) => { let m = 1e9; for (const r of roads) for (let i = 1; i < r.pts.length; i++) m = Math.min(m, segDist(u, v, r.pts[i - 1], r.pts[i]) - r.w / 2); return m };
  /* the road network by layout template · returns [{pts, w, kind}] — main road starts at the exit, bends, forks (3-way) and is crossed (4-way) */
  function makeRoads(spec, F, R) {
    const j = (k, a) => (R(k) * 2 - 1) * a, ex = R(1) * 3 - 1.5, roads = [], heartV = lerp(-F.d * .15, F.d * .1, R(2)), heartU = j(3, 2.2), L = spec.layout || 'plaza';
    const wob = (u0, v0, u1, v1, n, amp, k) => { const pts = [[u0, v0]]; for (let i = 1; i < n; i++) { const t = i / n; pts.push([lerp(u0, u1, t) + j(k + i, amp), lerp(v0, v1, t) + j(k + 20 + i, amp * .8)]) } pts.push([u1, v1]); return pts };
    roads.push({ pts: wob(ex, F.d + .8, heartU, heartV, 3, 1.4, 10), w: 2.6, kind: 'main' });                       /* exit → heart */
    const topU = heartU + j(4, 3), topV = -F.d + 2.2 + R(5) * 1.5;
    roads.push({ pts: wob(heartU, heartV, topU, topV, L === 'avenue' ? 1 : 3, L === 'lanes' ? 2.2 : 1.1, 30), w: L === 'avenue' ? 2.6 : 2.0, kind: 'main' });   /* heart → back (the main road continues) */
    const cy = lerp(heartV + 1.5, F.d - 4, R(6));                                                                       /* the cross street (4-way with the main road) */
    const mainU = lerp(ex, heartU, Math.max(0, Math.min(1, (F.d + .8 - cy) / Math.max(1, F.d + .8 - heartV))));
    roads.push({ pts: [[-F.w + 1.2, cy + j(7, 2)], [lerp(-F.w, mainU, .5), cy + j(8, 1.4)], [mainU, cy], [lerp(F.w, mainU, .5), cy + j(9, 1.4)], [F.w - 1.2, cy + j(10, 2)]], w: 1.8, kind: 'cross' });
    const side = R(11) > .5 ? 1 : -1;                                                                                  /* a lane that forks off the heart (3-way) and curves to a back corner */
    roads.push({ pts: wob(heartU, heartV, side * (F.w - 2.6), -F.d + 3 + R(12) * 3, 3, 1.8, 50), w: 1.5, kind: 'lane' });
    if (spec.tier !== 'village' && spec.tier !== 'hamlet') roads.push({ pts: wob(mainU, cy, -side * (F.w - 2.4), F.d - 3 - R(13) * 2, 3, 1.6, 70), w: 1.5, kind: 'lane' });   /* a second lane on the other side (town / capital) */
    if (spec.tier === 'capital') roads.push({ pts: wob(side * (F.w - 2.6), -F.d + 4.5, side * (F.w - 2.6), cy, 2, 1.4, 90), w: 1.4, kind: 'lane' });
    if (L === 'lanes') roads.push({ pts: wob(-side * (F.w - 2), -F.d + 3.5, heartU, heartV - 1, 3, 2.2, 110), w: 1.4, kind: 'lane' });
    /* v98.1379 · step 4 — terrain zones (u/v rectangles, no plots inside): waterfront = water along the back + a quay lane along its shore · hillside = a rocky slope on one side + terrace lanes · camp = open ring around a fire */
    const zones = [];
    if (L === 'waterfront') { const wv = -F.d + 2.6 + R(14) * 1.2; zones.push({ kind: 'water', u0: -F.w, u1: F.w, v0: -F.d - 1, v1: wv }); roads.push({ pts: [[-F.w + 1.2, wv + 1.5], [lerp(-F.w, heartU, .5), wv + 1.8 + j(15, .5)], [heartU, wv + 1.6], [lerp(F.w, heartU, .5), wv + 1.8 + j(16, .5)], [F.w - 1.2, wv + 1.5]], w: 1.8, kind: 'quay' }) }
    if (L === 'hillside') { const sd = R(17) > .5 ? 1 : -1, e = sd * (F.w - 3.2 - R(18) * 1.2); zones.push({ kind: 'slope', u0: Math.min(e, sd * F.w), u1: Math.max(e, sd * F.w), v0: -F.d, v1: F.d - 5 }); for (const f of [.3, .6]) roads.push({ pts: wob(heartU, lerp(-F.d, F.d, f), e - sd * 1.6, lerp(-F.d, F.d, f) - 1.5, 2, 1, 120 + f * 10), w: 1.3, kind: 'terrace' }) }
    if (L === 'camp') zones.push({ kind: 'fire', u0: heartU - 1.4, u1: heartU + 1.4, v0: heartV - 1.2, v1: heartV + 1.2 });
    return { roads, zones, heart: { u: heartU, v: heartV }, exit: { u: ex, v: F.d - .6 } };
  }
  function layoutOrganic(spec, ready, seed) {
    const T = TIERS[spec.tier] || TIERS.village, F = { w: T.w, d: T.d, tex: spec.biome === 'snow' || spec.biome === 'forest' ? 'soil' : 'grass', walls: false }, R = k => hash(seed, k, 11);
    const { roads, zones, heart, exit } = makeRoads(spec, F, R), stations = [], props = [], used = [], style = spec.style, biome = spec.biome, bld = pool(ready, 'building', biome);
    const inZone = (u, v, w, d) => zones.some(z => u + w / 2 > z.u0 && u - w / 2 < z.u1 && v + d / 2 > z.v0 && v - d / 2 < z.v1);
    const inside = (u, v, w, d) => Math.abs(u) + w / 2 <= F.w - .3 && v - d / 2 >= -F.d + .2 && v + d / 2 <= F.d - .7 && !inZone(u, v, w, d);
    const clash = (u, v, w, d, pad) => used.some(o => Math.abs(u - o.u) < (w + o.w) / 2 + pad && Math.abs(v - o.v) < (d + o.d) / 2 + pad);
    const offRoad = (u, v, w, d, m) => { for (const [a, b] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) if (roadGap(roads, u + a * w / 2, v + b * d / 2) < m) return false; return true };
    /* ---- plots along every road, both sides · sizes differ · now and then a second building touches the first ---- */
    const plots = [];
    const sizes = [[2, 1.8], [2.4, 2.1], [2.8, 2.4], [3.2, 2.6], [3.6, 3], [2.6, 3.1]];
    const sizeOf = k => { const b = sizes[Math.floor(R(k) * sizes.length)]; return [b[0] * (.9 + R(k + 1) * .25), b[1] * (.9 + R(k + 2) * .25)] };
    function tryPlot(road, p, side, along, k, shift) {
      const nu = -p.tv * side, nv = p.tu * side, [bw, bd] = sizeOf(k), toU = -nu, toV = -nv, face0 = Math.abs(toV) >= Math.abs(toU) ? (toV > 0 ? 'S' : 'N') : (toU > 0 ? 'E' : 'W'), face = spec.village ? (face0 === 'N' ? 'S' : face0 === 'W' ? 'E' : face0) : face0;   /* village map (Fernvale engine): buildings only face SW (S) or SE (E) — one on the far side of a road turns its back to it */
      const w = face === 'S' || face === 'N' ? bw : bd, d = face === 'S' || face === 'N' ? bd : bw, ext = Math.abs(nu) * w / 2 + Math.abs(nv) * d / 2, off = road.w / 2 + .35 + R(k + 3) * .5 + ext;
      const u = p.u + nu * off + p.tu * (shift || 0), v = p.v + nv * off + p.tv * (shift || 0);
      if (!inside(u, v, w, d) || clash(u, v, w, d, .15) || !offRoad(u, v, w, d, .3)) return null;
      const jit = (R(k + 4) - .5) * .8, door = face === 'S' ? { du: jit, dv: d / 2 + 1.9 } : face === 'E' ? { du: w / 2 + 1.9, dv: jit } : face === 'N' ? { du: jit, dv: -(d / 2 + 1.9) } : { du: -(w / 2 + 1.9), dv: jit };
      const pl = { u: +u.toFixed(2), v: +v.toFixed(2), w: +w.toFixed(2), d: +d.toFixed(2), face, door, visible: face === 'S' || face === 'E', road, along: w * (face === 'S' || face === 'N' ? 1 : 0) + d * (face === 'E' || face === 'W' ? 1 : 0), p, side }; used.push(pl); plots.push(pl); return pl;
    }
    let kk = 200; const need = spec.need.filter(a => ROLE[a]?.kind === 'building').length + spec.houses;
    for (let pass = 0; pass < 4 && plots.length < need + 3; pass++) for (const road of roads) { const len = polyLen(road.pts); for (let t = 1.2 + pass * 1.1 + R(kk++) * 1.5; t < len - 1; t += 2.6 + R(kk++) * 2.4) for (const side of [-1, 1]) {
      if (R(kk++) < .22) continue; const p = pointAt(road.pts, t), a = tryPlot(road, p, side, 0, kk += 5);
      if (a && R(kk++) < .45) tryPlot(road, p, side, 0, kk += 5, a.along / 2 + 1.8 + .15) } }                               /* the neighbour touches (gap .15) → the road wraps both */
    /* ---- who lives where: the grandest need the biggest plot that FACES us (SW / SE), the rest are houses ---- */
    const near = pl => Math.hypot(pl.u - heart.u, pl.v - heart.v), area = x => x.w * x.d;
    const services = [...spec.need].filter(a => ROLE[a]?.kind === 'building').sort((a, b) => (ROLE[b].w * ROLE[b].d) - (ROLE[a].w * ROLE[a].d));
    const free = plots.slice(), take = (vis) => { const c = free.filter(x => !vis || x.visible).sort((a, b) => (area(b) - area(a)) * .55 + (near(a) - near(b)) * .45); return c[0] };
    let hn = 0; const mk = (pl, id, name, anchors, art, width, staff, temp, flip) => { const s = { id, name, actions: [].concat(anchors), u: pl.u, v: pl.v, w: pl.w, d: pl.d, door: pl.door, art, width, face: pl.face }; if (flip) s.f = true; if (staff) s.vendor = { kind: staff }; if (temp) s.temp = true; stations.push(s) };
    /* v98.1375 · variety (creator 3 Dec 2026): some buildings are the CODE-drawn ones even when ready pictures exist — services lean to pictures, houses mix ~40% code */
    const artFor = (pl, i, role) => { const pic = pickFrom(bld, R(600 + i)); if (pic && R(650 + i) >= (role ? .22 : .4)) return { art: pic.key, width: num(pic.width, 450), temp: false, flip: pl.face === 'E' || pl.face === 'W' };
      return { art: bldArt(+(pl.w / 2).toFixed(2), +(pl.d / 2).toFixed(2), style, role ? 94 : 70 + Math.round(R(700 + i) * 22), pl.face), width: 480, temp: !pic, flip: false } };
    services.forEach((a, i) => { const pl = take(true) || take(false); if (!pl) return; free.splice(free.indexOf(pl), 1); const r = artFor(pl, i, true); mk(pl, a.replace('at:', ''), ROLE[a].n, [a], r.art, r.width, ROLE[a].staff, r.temp, r.flip) });
    free.forEach((pl, i) => { if (hn >= spec.houses) { used.splice(used.indexOf(pl), 1); return } const r = artFor(pl, 40 + i, false); mk(pl, 'house' + (++hn), 'บ้านในเมือง ' + hn, [], r.art, r.width, null, r.temp, r.flip) });
    /* ---- small stations (board · people · rest …): by the road, near the heart, never on it ---- */
    const smalls = spec.need.filter(a => ROLE[a]?.kind === 'prop'), spots = [];
    for (let i = 0; i < 120; i++) { const a = R(900 + i) * Math.PI * 2, r = 2.6 + R(1940 + i) * (i < 40 ? 4.5 : 9); spots.push([heart.u + Math.cos(a) * r * 1.3, heart.v + Math.sin(a) * r * .9]) }
    smalls.forEach((a, i) => { const r = ROLE[a]; const p = spots.find(([u, v]) => inside(u, v, r.w, r.d) && !clash(u, v, r.w + .4, r.d + .4, .3) && roadGap(roads, u, v) > r.w / 2 + .5 && roadGap(roads, u, v) < 3.5) || spots.find(([u, v]) => inside(u, v, r.w, r.d) && !clash(u, v, r.w + .4, r.d + .4, .3) && roadGap(roads, u, v) > r.w / 2 + .3); if (!p) return;
      used.push({ u: p[0], v: p[1], w: r.w, d: r.d }); stations.push({ id: a.replace('at:', ''), name: r.n, actions: [a], u: +p[0].toFixed(2), v: +p[1].toFixed(2), w: r.w, d: r.d, door: { du: 0, dv: r.d / 2 + 1.1 }, art: 'code:crate', width: 140, temp: true }) });
    /* ---- decoration from the READY list only ---- */
    const deco = pool(ready, 'deco', biome), prop = pool(ready, 'prop', biome), fence = pool(ready, 'fence', biome);
    const find = re => deco.find(a => re.test(a.key)) || prop.find(a => re.test(a.key));
    const centre = find(/well|fountain/), lamp = find(/lamp/), bench = find(/bench/), flowers = find(/flower/), banner = find(/banner/), trees = deco.filter(a => /tree|oak|pine|bush|grove/.test(a.key)), low = [...prop, ...deco].filter(a => !/tree|oak|pine|grove|lamp/.test(a.key));
    const add = (a, u, v, s = 1) => { if (a && inside(u, v, 1.2, 1) && !clash(u, v, 1.2, 1, .05) && roadGap(roads, u, v) > .25) { props.push({ art: a.key, u: +u.toFixed(2), v: +v.toFixed(2), s, ...(a.width ? { width: a.width } : {}) }); used.push({ u, v, w: 1.2, d: 1 }); return true } return false };
    if (centre && !clash(heart.u, heart.v, 2.2, 2.2, 0)) { props.push({ art: centre.key, u: +heart.u.toFixed(2), v: +heart.v.toFixed(2), s: 1, ...(centre.width ? { width: centre.width } : {}) }); used.push({ u: heart.u, v: heart.v, w: 2.2, d: 2.2 }) }
    for (const road of roads) { const len = polyLen(road.pts); for (let t = 2 + R(kk++) * 2; t < len - 1; t += 4.2 + R(kk++) * 2) { const p = pointAt(road.pts, t), side = R(kk++) < .5 ? 1 : -1, off = road.w / 2 + .5; if (lamp && R(kk++) < .75) add(lamp, p.u - p.tv * side * off, p.v + p.tu * side * off, .5); if (bench && R(kk++) < .22) add(bench, p.u + p.tv * side * (off + .7), p.v - p.tu * side * (off + .7)) } }
    for (const pl of plots) if (R(kk++) < .55) { const fl = R(kk++) < .5 ? flowers : (R(kk++) < .6 ? banner : low.length ? pickFrom(low, R(kk++)) : null); if (fl) add(fl, pl.u + pl.door.du * .72 + (R(kk++) - .5) * 2, pl.v + pl.door.dv * .72 + (R(kk++) - .5) * 2, .9) }
    const dens = Math.round(T.w * T.d * T.dens / 55);
    for (let i = 0, tries = 0; i < dens && tries < dens * 14; tries++) { const u = (R(1000 + tries) * 2 - 1) * (F.w - 1), v = -F.d + 1 + R(1400 + tries) * (2 * F.d - 2), edge = Math.abs(u) > F.w - 3.5 || v < -F.d + 3.5, a = edge && trees.length ? pickFrom(trees, R(1800 + tries)) : pickFrom(low.concat(trees.length ? [] : []), R(1800 + tries)); if (a && add(a, u, v, edge ? 1 : .85)) i++ }
    for (const f of fence.slice(0, 3)) for (const pl of plots.slice(0, 4)) if (R(kk++) < .4) add(f, pl.u - pl.door.du * .3 + pl.w * .6, pl.v - pl.door.dv * .3 - pl.d * .6, 1);
    return { name: spec.name, sub: 'สร้างอัตโนมัติ (' + spec.layout + ') · ' + spec.tier, kind: 'town', town: spec.id, generated: true, temp: stations.some(s => s.temp), floor: F, terrain: zones, exit, roads: roads.map(r => ({ pts: r.pts.map(q => [+q[0].toFixed(2), +q[1].toFixed(2)]), w: r.w, kind: r.kind })), stations, props };
  }
  /* ---------- the checker (same rules as tools/check-town-maps.cjs) ---------- */
  function validate(m) {
    const bad = [], F = m.floor, ST = m.stations || [], blocks = (u, v) => ST.some(s => Math.abs(u - s.u) < s.w / 2 - .01 && Math.abs(v - s.v) < s.d / 2 - .01), inF = (u, v) => Math.abs(u) <= F.w && v >= -F.d && v <= F.d + 1, STEP = .5;
    for (const s of ST) { if (!(Math.abs(s.u) + s.w / 2 <= F.w + .5 && s.v - s.d / 2 >= -F.d - .5 && s.v + s.d / 2 <= F.d + 1)) bad.push('out:' + s.id); for (const t of ST) if (t.id < s.id && Math.abs(s.u - t.u) < (s.w + t.w) / 2 - .6 && Math.abs(s.v - t.v) < (s.d + t.d) / 2 - .6) bad.push('overlap:' + s.id + '/' + t.id) }
    const k = (u, v) => Math.round(u / STEP) + ',' + Math.round(v / STEP), seen = reachSet(m);
    for (const s of ST) { const d = s.door || { du: 0, dv: 1.6 }, u = s.u + d.du, v = s.v + d.dv; if (!inF(u, v)) bad.push('door-out:' + s.id); else if (blocks(u, v)) bad.push('door-blocked:' + s.id); else if (!seen.has(k(u, v))) bad.push('door-unreachable:' + s.id) }
    if (m.main !== false && !ST.some(s => (s.actions || []).includes('at:board'))) bad.push('no-board');   /* v98.1484 · only the main district needs the notice board */
    for (const L of m.links || []) if (!ST.some(s => s.link === L.id)) bad.push('no-link:' + L.id);
    return bad;
  }
  /* the walkable half-cells reached from the exit (flood fill) — keys 'u2,v2' (u, v × 2 rounded) */
  function reachSet(m) {
    const F = m.floor, ST = m.stations || [], STEP = .5, blocks = (u, v) => ST.some(s => Math.abs(u - s.u) < s.w / 2 - .01 && Math.abs(v - s.v) < s.d / 2 - .01), inF = (u, v) => Math.abs(u) <= F.w && v >= -F.d && v <= F.d + 1;
    const k = (u, v) => Math.round(u / STEP) + ',' + Math.round(v / STEP), seen = new Set(), q = [[m.exit.u, Math.min(m.exit.v, F.d + .5)]]; seen.add(k(...q[0]));
    while (q.length) { const [u, v] = q.pop(); for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = u + du * STEP, b = v + dv * STEP; if (!inF(a, b) || seen.has(k(a, b)) || blocks(a, b)) continue; seen.add(k(a, b)); q.push([a, b]) } }
    return seen;
  }
  /* build with retries: the next seed until the checker is happy (or the best of 24 tries) */
  function build(spec, ready) {
    if (!spec) return null; const base = strSeed2(spec.seedKey || spec.id); let best = null;
    for (let a = 0; a < 24; a++) { const m = layoutOrganic(spec, ready, base + a); if (spec.district) { m.district = spec.district; m.main = spec.main; m.links = spec.links; m.name = spec.name + ' · ' + spec.districtName; addLinks(m, spec.links, base + a) } const issues = validate(m); if (!best || issues.length < best.issues.length) best = { map: m, issues, seed: base + a }; if (!issues.length) break }
    return best;
  }
  const cache = new Map();
  /* browser: the maps for every town that has no hand-made one · TownWalkMaps asks canBuild / build lazily (js/town-walk-maps.js) */
  function install(TW, ctx = {}) {
    const ready = () => ctx.ready ? ctx.ready() : (root.ArtReady ? root.ArtReady.ready().map(r => ({ key: r.key, role: r.meta.role, biome: r.meta.biome, width: r.width })) : []);
    TW.builder = { canBuild: t => t !== 'fernvale' && !TW.TOWNS.includes(t) && !!specFor(t, { TownWalkMaps: TW }), build: t => { const sp = specFor(t, { TownWalkMaps: TW }); if (!sp) return null; const r = ready(), key = t + '|' + r.map(a => a.key).join(','); if (cache.has(key)) return cache.get(key); const b = build(sp, r); cache.set(key, b?.map || null); return b?.map || null } };
  }
  root.TownBuilder = { TIERS, ROLE, STYLE, BASE, DISTRICTS, specFor, districtsFor, addLinks, build, validate, install, layoutOrganic, makeRoads, bldArt };
  if (root.TownWalkMaps && typeof document !== 'undefined') install(root.TownWalkMaps);   /* browser: load town-walk-maps.js first */
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TownBuilder;
})(typeof window !== 'undefined' ? window : globalThis);
