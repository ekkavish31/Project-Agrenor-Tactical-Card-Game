/* v92.12 · World map of Agrenor — pure logic (browser + node). Seeded hex map (pointy-top, odd-r offset rows), biomes from value noise,
   one river, the home village, three rumoured destinations, roads out of the village, and encounters placed so that the shortest route to any
   destination meets 3–4 battles (plus random ones off the route). The fog itself is just a per-tile `known` level kept by the journey code:
   0 = hidden (black), 1 = explored (dim, remembered), 2 = visible now. */
(function (root) {
  'use strict';
  const NC = root.NORCHORTAL || null;   // v95.22: the real map of Nor'Chorthal (js/world-norchorthal.js); without it the old random map
  const TK = NC?.time || 1;   /* v98.1488 · the lore scale (the game map js/world-norchorthal-k2.js since 27 Dec 2026, and ?world=lore): a hex is 17.4 km instead of 12, so every step takes ×1.45 the hours (creator's choice 15 Dec 2026: walking speed stays the same). 1 on the old maps ?world=1 and ?world=2x */
  const COLS = NC ? NC.cols : 30, ROWS = NC ? NC.rows : 22, SC = NC?.scale || 1;   /* v98.612 · SC = 2 when the half-size-hex world is on (js/world-scale.js): every distance below that means "hexes" is multiplied by it */
  const BIOME = {
    grass: { name: 'ทุ่งหญ้า', cost: 2, pass: true },
    forest: { name: 'ป่า', cost: 3, pass: true },
    hills: { name: 'เนินเขา', cost: 4, pass: true, sight: 1 },
    mountain: { name: 'ภูเขา', cost: Infinity, pass: false },
    water: { name: 'ทะเลสาบ', cost: Infinity, pass: false },
    swamp: { name: 'บึง', cost: 4, pass: true },
    snow: { name: 'ทุ่งหิมะ', cost: 3, pass: true },
    sand: { name: 'หาดทราย', cost: 2, pass: true },
    ash: { name: 'ทุ่งเถ้าภูเขาไฟ', cost: 3, pass: true },
    stone: { name: 'ลานดินหิน', cost: 3, pass: true },
    highland: { name: 'เขาสูง', cost: 5, pass: true, sight: 2 },
    volcano: { name: 'ลาวา', cost: Infinity, pass: false }
  };
  const ROAD_COST = 1;   /* only used to LAY the roads (so they stay where every save has them); travel time uses ROAD_SPEED below */
  /* v98.1525 · walking speed by ground (creator 19 Dec 2026): main road ×1.5 · side road ×1.25 · anything else ×1 — a road hex takes the land's own hours ÷ its speed,
     so the cheapest path keeps to the roads and only cuts across country when that really saves time. Main roads = the ways from Fernvale to the capitals (icon 'city');
     the other town roads are side roads. Rivers are bridged on a road (no +2). */
  const ROAD_SPEED = { main: 1.5, lane: 1.25 };
  /* PACE scales every travel hour. 1 = the creator's rule as given (land keeps its hours, so a road trip now takes ~1.6× the old flat-1-h road hexes);
     0.62 would keep road trips as long as before but make off-road walking ~38 % quicker (against the 15 Dec choice "walking speed stays"). */
  const PACE = 1;
  let laying = false;
  /* monsters by biome (keys of town-battle MON) */
  const FOES = { grass: ['bandit', 'wolf', 'charger', 'thornHog', 'pest'], forest: ['wolf', 'bandit', 'bat', 'sporeCap', 'webSpinner', 'forestBear'], hills: ['kobold', 'bandit', 'bat', 'rockApe', 'stoneScorpion'], swamp: ['slime', 'bat', 'wisp', 'swampCroc', 'leech'], snow: ['wolf', 'kobold'], sand: ['bandit', 'slime', 'gull', 'sandCrab', 'sandCentipede'], ash: ['kobold', 'bat', 'bandit'], stone: ['kobold', 'bandit', 'wolf'], highland: ['snowKobold', 'bat', 'wolf'], snow: ['frostWolf', 'snowKobold', 'yeti', 'snowOwl', 'iceStag'] }   /* v98.1324 · note: 'snow' is listed twice in this table — the LAST one wins, so new snow monsters go here */;   // v94.03: bats and gulls fly (ignore heights)
  const DESTS = [
    { id: 'den', name: 'ถ้ำจ่าฝูง', biome: 'forest', boss: 'wolf', icon: 'cave', rumor: 'พรานเล่าว่าเสียงหอนดังมาจากถ้ำลึกกลางป่า ใครเข้าไปไม่เคยกลับมา', reward: 120 },
    { id: 'mine', name: 'เหมืองหินร้าง', biome: 'hills', boss: 'golem', icon: 'mine', rumor: 'คนงานเหมืองหนีออกมากลางดึก บอกว่าหินในเหมืองลุกขึ้นเดินได้', reward: 160 },
    { id: 'ruin', name: 'วิหารจมบึง', biome: 'swamp', boss: 'slime', icon: 'ruin', rumor: 'ระฆังวิหารเก่าในบึงหมอกดังเองทุกคืนข้างแรม', reward: 140 },
    { id: 'frost', name: 'ศาลโบราณในถ้ำเขาหิมะ', biome: 'snow', boss: 'frostQueen', icon: 'cave', rumor: 'นายพรานที่ข้ามเขาเล่าว่าบนยอดหิมะมีปากถ้ำที่ลมหายใจเย็นเยียบพัดออกมา ข้างในมีเสาหินสลักลายที่ไม่มีใครอ่านออก', reward: 220, real: true }
  ];

  /* ---------- seeded random + value noise ---------- */
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  function noise(seed) {
    const R = rng(seed), G = 16, grid = Array.from({ length: (G + 1) * (G + 1) }, () => R()), at = (x, y) => grid[(y % G) * (G + 1) + (x % G)];
    const s = t => t * t * (3 - 2 * t);
    return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = s(x - xi), fy = s(y - yi), a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy };
  }
  function fbm(n, x, y) { let v = 0, amp = .55, f = 1, tot = 0; for (let o = 0; o < 4; o++) { v += n(x * f, y * f) * amp; tot += amp; amp *= .5; f *= 2 } return v / tot }

  /* ---------- hex geometry (odd-r offset) ---------- */
  const key = (c, r) => c + ',' + r;
  const inside = (c, r) => c >= 0 && r >= 0 && c < COLS && r < ROWS;
  const NB = [[[1, 0], [-1, 0], [0, -1], [-1, -1], [0, 1], [-1, 1]], [[1, 0], [-1, 0], [1, -1], [0, -1], [1, 1], [0, 1]]];
  function neighbors(c, r) { return NB[r & 1].map(([dc, dr]) => [c + dc, r + dr]).filter(([a, b]) => inside(a, b)) }
  function cube(c, r) { const x = c - (r - (r & 1)) / 2, z = r; return [x, -x - z, z] }
  function dist(a, b) { const p = cube(a.c, a.r), q = cube(b.c, b.r); return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])) }
  function within(c, r, n) { const out = []; for (let rr = r - n; rr <= r + n; rr++) for (let cc = c - n - 1; cc <= c + n + 1; cc++) if (inside(cc, rr) && dist({ c, r }, { c: cc, r: rr }) <= n) out.push([cc, rr]); return out }

  function stepCost(t) { if (!t || !BIOME[t.biome].pass) return Infinity; return (t.road ? (laying ? ROAD_COST : BIOME[t.biome].cost / (ROAD_SPEED[t.road] || ROAD_SPEED.lane) * PACE) : (BIOME[t.biome].cost + (t.river ? 2 : 0)) * (laying ? 1 : PACE)) * TK / SC }   /* v98.1301 · hours: a half-size hex (SC = 2) takes half the time — the same trip takes the same time on both maps (creator 1 Dec) */
  /* cheapest path (Dijkstra) from a to b; ok(tile) may restrict the tiles (e.g. only known ones) */
  /* v98.1301 · numeric Dijkstra (cell index = r·COLS + c, typed arrays): the k = 2 map has ~50,000 hexes. b = null → the whole tree from a. */
  function arr(w) { if (w._arr && w._arr.length === COLS * ROWS) return w._arr; const A = new Array(COLS * ROWS); for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) A[r * COLS + c] = w.tiles[key(c, r)]; Object.defineProperty(w, '_arr', { value: A, enumerable: false, configurable: true, writable: true }); return A }
  function path(w, a, b, ok = () => true) {   // v95.22: binary heap
    const A = arr(w), N = COLS * ROWS, start = a.r * COLS + a.c, goal = b ? b.r * COLS + b.c : -1, best = new Float64Array(N).fill(Infinity), from = new Int32Array(N).fill(-1);
    const hd = [], hi = []; best[start] = 0;
    const push = (d, i) => { hd.push(d); hi.push(i); let x = hd.length - 1; while (x) { const p = (x - 1) >> 1; if (hd[p] <= hd[x]) break; [hd[p], hd[x]] = [hd[x], hd[p]]; [hi[p], hi[x]] = [hi[x], hi[p]]; x = p } };
    const pop = () => { const d = hd[0], i = hi[0], ld = hd.pop(), li = hi.pop(); if (hd.length) { hd[0] = ld; hi[0] = li; let x = 0; for (;;) { const l = 2 * x + 1, r = l + 1; let m = x; if (l < hd.length && hd[l] < hd[m]) m = l; if (r < hd.length && hd[r] < hd[m]) m = r; if (m === x) break; [hd[m], hd[x]] = [hd[x], hd[m]]; [hi[m], hi[x]] = [hi[x], hi[m]]; x = m } } return [d, i] };
    push(0, start);
    while (hd.length) {
      const [d0, ci] = pop(); if (ci === goal) break; if (d0 > best[ci]) continue; const cc = ci % COLS, cr = (ci - cc) / COLS;
      for (const [dc, dr] of NB[cr & 1]) {
        const nc = cc + dc, nr = cr + dr; if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue; const ni = nr * COLS + nc, t = A[ni]; if (!t || (ni !== goal && !ok(t))) continue;
        const sc = stepCost(t); if (sc === Infinity) continue; const d = d0 + sc; if (best[ni] <= d) continue;
        best[ni] = d; from[ni] = ci; push(d, ni);
      }
    }
    const tree = { start, best, from }; if (!b) return tree;   /* the whole tree (fromMap reuses it for many targets) */
    return trace(tree, b);
  }
  function trace(tree, b) {
    const { start, best, from } = tree, goal = b.r * COLS + b.c; if (!(best[goal] < Infinity)) return null;
    const out = []; for (let i = goal; i >= 0; i = from[i]) { out.unshift({ c: i % COLS, r: (i - i % COLS) / COLS }); if (i === start) break }
    return out;
  }



  /* ---------- generation ---------- */
  /* v98.1525 · the whole map is BUILT with the old road cost (laying), so roads, towns and encounters stay exactly where saves have them; only travel uses the new speeds */
  /* lands: false = the ground as it was before 27 Dec 2026 (tools, the comparison page) */
  function generate(seed = (Math.random() * 1e9) | 0, { lands = true } = {}) { laying = true; try { const w = gen(seed); return lands ? relay(w) : w } finally { laying = false } }
  /* 27 Dec 2026 · the ground of the main world map v6.9 (NC.lands, baked by tools/world-map-3d/bake-lands.mjs), laid last: towns, roads, places and what waits on a hex
     stay where they are. t.was / t.wet = the ground and river before: danger() and the borders (js/realm-map.js) still go by them */
  function relay(w) {
    const L = NC?.lands; if (!L || !w.real) return w;
    for (const t of Object.values(w.tiles)) {
      const b = LETTER[L.land[t.r][t.c]], river = L.river[t.r][t.c] === '1' && !t.poi;
      if (river !== !!t.river) { t.wet = !!t.river; t.river = river }
      if (!b || b === t.biome || t.poi && !t.poi.town && t.poi.id !== 'home') continue;
      t.was = t.biome; t.biome = b; const foes = FOES[b];
      if (foes && t.enc?.foe && !foes.includes(t.enc.foe)) t.enc.foe = foes[(t.c * 31 + t.r * 17) % foes.length];   /* one that lives on the new ground, the same every time */
    }
    return w;
  }
  function gen(seed) {
    if (NC) return fromMap(seed);
    for (let attempt = 0; attempt < 12; attempt++) { const w = tryGenerate(seed + attempt * 7919); if (w) return w }
    throw new Error('world generation failed');
  }
  function tryGenerate(seed) {
    const R = rng(seed), nE = noise(seed ^ 0x51ed), nM = noise(seed ^ 0x9e37), tiles = {};
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const x = c / COLS * 5, y = r / ROWS * 4, edge = Math.min(c, r, COLS - 1 - c, ROWS - 1 - r);
      let e = fbm(nE, x + 3.1, y + 7.7); const m = fbm(nM, x + 11.3, y + 1.9);
      if (edge < 2) e = e * .7 + (edge === 0 ? .35 : .15);                            // rim of mountains around the known world
      let b = 'grass';
      if (e > .7) b = 'mountain'; else if (e > .6) b = 'hills'; else if (e < .3) b = 'water'; else if (e < .34) b = 'sand';
      else if (m > .6 && e < .45) b = 'swamp'; else if (m > .5) b = 'forest';
      if (r < ROWS * .22 && b !== 'water' && b !== 'mountain') b = r < ROWS * .12 || R() < .5 ? 'snow' : b;
      tiles[key(c, r)] = { c, r, biome: b, elev: e, moist: m, road: false, river: false, enc: null, poi: null };
    }
    const T = (c, r) => tiles[key(c, r)];
    /* village: a grass tile near the south-centre */
    let home = null, hb = 1e9;
    for (const t of Object.values(tiles)) { if (!['grass', 'forest'].includes(t.biome)) continue; const d = Math.abs(t.c - COLS / 2) * 1.2 + Math.abs(t.r - ROWS * .7) + R(); if (d < hb) { hb = d; home = t } }
    if (!home) return null;
    for (const [c, r] of within(home.c, home.r, 1)) { const t = T(c, r); if (!BIOME[t.biome].pass) t.biome = 'grass' }
    home.biome = 'grass'; home.poi = { id: 'home', name: 'หมู่บ้านเฟิร์นเวล', icon: 'village' };
    /* river: from the highest hills tile downhill until water or the edge */
    const peaks = Object.values(tiles).filter(t => t.biome === 'hills').sort((a, b) => b.elev - a.elev);
    if (peaks.length) { let cur = peaks[Math.floor(R() * Math.min(4, peaks.length))]; const seen = new Set(); for (let i = 0; i < 40 && cur; i++) { seen.add(key(cur.c, cur.r)); if (cur.biome === 'water') break; if (cur !== home) cur.river = true; const next = neighbors(cur.c, cur.r).map(([c, r]) => T(c, r)).filter(t => !seen.has(key(t.c, t.r))).sort((a, b) => a.elev - b.elev)[0]; if (!next || next.elev > cur.elev + .03) break; cur = next } }
    /* destinations: one per kind, 8–14 hexes away, on (or turned into) its biome, reachable */
    const w = { seed, cols: COLS, rows: ROWS, tiles, home: { c: home.c, r: home.r }, dests: [] };
    for (const d of DESTS.filter(x => !x.real)) {
      const cands = Object.values(tiles).filter(t => !t.poi && !t.enc && BIOME[t.biome].pass && dist(t, home) >= 8 && dist(t, home) <= 14 && w.dests.every(o => dist(o, t) >= 6));
      cands.sort((a, b) => (b.biome === d.biome) - (a.biome === d.biome) || R() - .5);
      let placed = null;
      for (const t of cands.slice(0, 30)) { const p = path(w, home, t); if (p && p.length >= 8) { placed = t; break } }
      if (!placed) return null;
      placed.biome = d.biome; placed.poi = { ...d }; for (const [c, r] of within(placed.c, placed.r, 1)) { const t = T(c, r); if (!t.poi && t.biome === 'water') t.biome = 'sand' }
      w.dests.push({ ...d, c: placed.c, r: placed.r });
    }
    /* the road out of the village: 3 tiles toward the centre of the map ("leave the village first") */
    let cur = home; home.road = 'main';
    for (let i = 0; i < 3; i++) { const next = neighbors(cur.c, cur.r).map(([c, r]) => T(c, r)).filter(t => BIOME[t.biome].pass && !t.road).sort((a, b) => Math.abs(a.r - ROWS / 2) - Math.abs(b.r - ROWS / 2) + (R() - .5) * .5)[0]; if (!next) break; next.road = 'main'; cur = next }
    /* encounters: guaranteed battles along each shortest route, then extras */
    const occupied = t => t.enc || t.poi || dist(t, home) < 2;
    for (const d of w.dests) {
      const p = path(w, home, d); if (!p) return null;
      const L = p.length, marks = [.28, .5, .72].map(f => Math.round((L - 1) * f));
      for (const i of marks) {
        const base = T(p[i].c, p[i].r), spots = [base, ...neighbors(base.c, base.r).map(([c, r]) => T(c, r))].filter(t => BIOME[t.biome].pass && !occupied(t));
        const t = spots[0]; if (t) t.enc = { type: 'battle', foe: pick(R, FOES[t.biome] || FOES.grass) };
      }
      const mid = T(p[Math.round(L * .6)].c, p[Math.round(L * .6)].r), nearMid = [mid, ...neighbors(mid.c, mid.r).map(([c, r]) => T(c, r))].find(t => BIOME[t.biome].pass && !occupied(t));
      if (nearMid) nearMid.enc = { type: 'camp' };
    }
    const extras = ['battle', 'battle', 'battle', 'chest', 'chest', 'shrine', 'merchant', 'trap', 'oldmap'];
    for (const t of Object.values(tiles)) {
      if (!BIOME[t.biome].pass || occupied(t) || R() > .11) continue;
      const type = pick(R, extras); t.enc = type === 'battle' ? { type, foe: pick(R, FOES[t.biome] || FOES.grass), hidden: R() < .4 } : { type };   // hidden battles only show when you are next to them
    }
    placeTowns(w, seed);
    return w;
  }
  /* ---------- v95.22 · Nor'Chorthal from the author's map: fixed land, rivers, Fernvale, destinations and towns; the seed only places encounters ---------- */
  const LETTER = { r: 'stone', H: 'highland', w: 'water', g: 'grass', f: 'forest', h: 'hills', m: 'mountain', M: 'mountain', n: 'snow', s: 'swamp', d: 'sand', a: 'ash', v: 'volcano' };
  function fromMap(seed) {
    const R = rng(seed), tiles = {};
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const ch = NC.grid[r][c], b = LETTER[ch] || 'water';
      tiles[key(c, r)] = { c, r, biome: b, elev: ch === 'M' ? .9 : ch === 'm' ? .75 : .4, moist: .5, road: false, river: NC.river[r][c] === '1' && BIOME[b].pass, enc: null, poi: null };
    }
    const T = (c, r) => tiles[key(c, r)];
    /* the nearest passable hex to a mark (optionally preferring a biome) */
    const near = (m, n) => { const o = []; for (let r = m[1] - n; r <= m[1] + n; r++) for (let c = m[0] - n - 1; c <= m[0] + n + 1; c++) { const t = tiles[key(c, r)]; if (t) o.push(t) } return o };
    const snap = (m, want) => { let best = null, bd = 1e9; for (const t of (near(m, 10 * SC).some(t => BIOME[t.biome].pass) ? near(m, 10 * SC) : Object.values(tiles))) {   /* v98.1301 · look near the mark first (the k = 2 map has ~50,000 hexes) */ if (!BIOME[t.biome].pass) continue; const d = dist(t, { c: m[0], r: m[1] }) + (want && !want.includes(t.biome) ? 3 : 0); if (d < bd) { bd = d; best = t } } return best };
    const home = snap(NC.marks.home, ['grass']);
    for (const [c, r] of within(home.c, home.r, 1)) { const t = T(c, r); if (t.biome !== 'water' && !BIOME[t.biome].pass) t.biome = 'hills' }
    home.biome = 'grass'; home.river = false; home.poi = { id: 'home', name: 'หมู่บ้านเฟิร์นเวล', icon: 'village' };
    /* v95.24: the country around Fernvale stays temperate (grass, woods, hills, the range) — no snow, beach or ash within ~15 hexes */
    for (const [c, r] of within(home.c, home.r, 9 * SC)) { const t = T(c, r); if (t.biome === 'snow' || t.biome === 'ash') t.biome = 'hills'; else if (t.biome === 'sand') t.biome = 'grass' }
    const w = { seed, cols: COLS, rows: ROWS, tiles, home: { c: home.c, r: home.r }, dests: [], towns: [], real: 'norchorthal' };
    for (const d of DESTS) {
      const t = snap(NC.marks[d.id], [d.biome]); if (!t) continue;
      t.biome = d.biome; t.river = false; t.poi = { ...d }; w.dests.push({ ...d, c: t.c, r: t.r });
    }
    for (const d of TOWNS) {
      if (d.at) continue;   /* after everything else, so a saved world keeps its roadside places */
      const m = NC.marks[d.id] || (d.mark && (SC > 1 && root.WorldScale ? root.WorldScale.convertCell(d.mark[0], d.mark[1], 1, root.WorldScale.geo || SC) : d.mark)); if (!m) continue; const t = snap(m, d.biomes); if (!t || t.poi) continue;
      t.poi = { id: 'town:' + d.id, town: d.id, name: d.name, icon: d.icon || 'town' }; t.river = false; w.towns.push({ ...d, c: t.c, r: t.r });
    }
    /* v98.1301 · one search from Fernvale serves every target until the land or the roads change */
    let tree = null; const hpath = t => trace(tree || (tree = path(w, home, null)), t);
    /* every destination and town must be reachable: where a range or a channel cuts one off, open a pass (mountain → hills) or a ford (water → beach) on the cheapest way through */
    const cut = [...w.dests, ...w.towns].filter(t => !hpath(t)); tree = null;   /* one search finds every cut-off place, then each gets its pass */
    for (const t of cut) {
      if (path(w, home, t)) continue;
      const keep = { m: BIOME.mountain, w: BIOME.water }; BIOME.mountain = { ...keep.m, pass: true, cost: 9 }; BIOME.water = { ...keep.w, pass: true, cost: 14 };
      const p = path(w, home, t); BIOME.mountain = keep.m; BIOME.water = keep.w;
      if (p) for (const q of p) { const x = T(q.c, q.r); if (x.biome === 'mountain') x.biome = 'hills'; else if (x.biome === 'water') { x.biome = 'sand'; x.river = false } }
    }
    /* roads: Fernvale to every town, along the cheapest way */
    for (const tw of w.towns) { const p = path(w, home, tw), k = tw.icon === 'city' ? 'main' : 'lane'; if (p) for (const q of p) { const x = T(q.c, q.r); if (x.road !== 'main') x.road = k } }
    tree = null;
    /* encounters: battles along the way to each destination, a camp half way, then a sprinkle of everything */
    const occupied = t => t.enc || t.poi || t.road || dist(t, home) < 2 * SC;
    for (const d of w.dests) {
      const p = hpath(d); if (!p) continue;
      const L = p.length;
      for (const f of [.3, .5, .7, .85]) { const base = T(p[Math.round((L - 1) * f)].c, p[Math.round((L - 1) * f)].r), t = [base, ...neighbors(base.c, base.r).map(([c, r]) => T(c, r))].find(x => BIOME[x.biome].pass && !occupied(x)); if (t) t.enc = { type: 'battle', foe: pick(R, FOES[t.biome] || FOES.grass) } }
      const mid = T(p[Math.round(L * .55)].c, p[Math.round(L * .55)].r), nm = [mid, ...neighbors(mid.c, mid.r).map(([c, r]) => T(c, r))].find(x => BIOME[x.biome].pass && !occupied(x)); if (nm) nm.enc = { type: 'camp' };
    }
    /* v95.26 · landmarks every 5–10 hexes so the long roads have places in them: caravan camps (type id 'hamlet', kept for old saves; the map shows only villages one can enter), outposts, lookout towers, ruins, wayside shrines.
       They stay on the map (enc.landmark) — visit them as often as you like; ruins are explored once (an area map). */
    const NAMES = { hamlet: ['ค่ายหนองเกวียน', 'ค่ายโคกหญ้า', 'ค่ายท่าไม้', 'ค่ายริมห้วย', 'ค่ายเนินลม', 'ค่ายไร่ปลาย', 'ค่ายกอไผ่', 'ค่ายทุ่งแดง', 'ค่ายหินลาด', 'ค่ายต้นโพธิ์', 'ค่ายสามแยก', 'ค่ายน้ำใส'],
      outpost: ['ด่านสะพานหิน', 'ด่านทางแยก', 'ด่านริมน้ำ', 'ด่านเชิงเขา', 'ด่านลมเหนือ', 'ด่านประตูทุ่ง'], tower: ['หอสังเกตการณ์เก่า', 'หอไฟบนเนิน', 'ยอดชมทิวเขา', 'หอหินร้าง', 'หอระฆังร้าง'],
      ruins: ['ซากป้อมโบราณ', 'ซากศาลาหิน', 'ซากหมู่บ้านร้าง', 'ซากวิหารเล็ก', 'ซากหอคอยล้ม', 'ซากสะพานเก่า', 'ซากคฤหาสน์'] };
    const used = {}, nameOf = k => { const L = NAMES[k], n = used[k] = (used[k] || 0) + 1; return L[(n - 1) % L.length] + (n > L.length ? ' ' + ['', '', 'ใต้', 'เหนือ', 'ตะวันออก', 'ตะวันตก'][Math.min(5, Math.ceil(n / L.length))] : '') };
    const lm = [], cand = Object.values(tiles).filter(t => BIOME[t.biome].pass && !t.poi && !t.enc && dist(t, home) >= 4 * SC);
    for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1));[cand[i], cand[j]] = [cand[j], cand[i]] }
    for (const t of cand) {
      if (lm.some(m => dist(m, t) < 6 * SC) || [...w.dests, ...w.towns].some(m => dist(m, t) < 4 * SC)) continue;
      const b = t.biome, wet = t.river || neighbors(t.c, t.r).some(([c, r]) => T(c, r).river);
      const nearRoad = t.road || neighbors(t.c, t.r).some(([c, r]) => T(c, r).road);
      let type = (b === 'highland' || b === 'hills') && R() < .4 ? 'tower' : nearRoad && R() < .75 ? 'outpost' : (b === 'grass' || b === 'forest') && (wet || R() < .45) ? 'hamlet' : ['forest', 'stone', 'swamp', 'grass', 'ash', 'hills'].includes(b) && R() < .45 ? 'ruins' : R() < .5 ? 'shrine' : b === 'grass' || b === 'forest' ? 'hamlet' : 'tower';
      if (b === 'snow') type = R() < .5 ? 'shrine' : 'ruins';
      t.enc = { type, landmark: true, name: type === 'shrine' ? 'ศาลริมทาง' : nameOf(type) }; lm.push(t);
    }
    w.landmarks = lm.map(t => ({ c: t.c, r: t.r, type: t.enc.type, name: t.enc.name }));
    const extras = ['battle', 'battle', 'chest', 'chest', 'shrine', 'merchant', 'trap', 'oldmap', 'camp'];
    for (const t of Object.values(tiles)) { if (!BIOME[t.biome].pass || occupied(t) || R() > .03) continue; const type = pick(R, extras); t.enc = type === 'battle' ? { type, foe: pick(R, FOES[t.biome] || FOES.grass), hidden: R() < .4 } : { type } }
    /* v98.1636 · the small places (TOWNS `at`): their own hex, then a lane to the nearest road — with no random numbers, so nothing else on the map moves */
    if (SC === 2) for (const d of TOWNS) { const t = d.at && T(d.at[0], d.at[1]); if (!t || t.poi) continue;
      if (!BIOME[t.biome].pass) t.biome = 'grass'; t.river = false; t.enc = null; const p = path(w, home, t); if (!p) continue;
      for (const q of p) { const x = T(q.c, q.r); if (!x.road) { x.road = 'lane'; if (x.enc && !x.enc.landmark) x.enc = null } }
      t.poi = { id: 'town:' + d.id, town: d.id, name: d.name, icon: 'town' }; w.towns.push({ ...d, c: t.c, r: t.r }) }
    return w;
  }

  /* v94 · settlements outside Fernvale: where the village's visitors come from (js/village-life.js `from`). Safe stops on the map: inn, shop,
     rumours, and the travellers who are away from Fernvale that day. Placed after everything else with their own random stream, so a saved
     world keeps its roads, destinations and encounters. A town that finds no spot is simply left out. */
  const TOWNS = [
    { id: 'brookmere', name: 'หมู่บ้านบรู๊คเมียร์', min: 3, max: 6, side: 'west', biomes: ['grass', 'forest'] },
    { id: 'haven', name: 'ท่าเรือฟาลเฟรน', min: 7, max: 13, side: 'coast', biomes: ['sand', 'grass'] },
    { id: 'northgate', name: 'ด่านเมียร์นูล', min: 6, max: 12, side: 'north', biomes: ['hills', 'snow', 'grass'] },
    /* v97.72 · the Kingdom of Talchor (js/settlements.js): placed after the old three so their spots stay where saves left them.
       mark = where they sit on the real map (the lake south-west of Fernvale, the stony north, the foot of the eastern pass, the red southern plain) */
    { id: 'lakenhold', name: 'นครหลวงชอราซา', min: 8, max: 16, side: 'lake', biomes: ['grass', 'forest', 'sand'], mark: [65, 71], icon: 'city' },
    { id: 'willowshore', name: 'หมู่บ้านวิลโลว์ชอร์', min: 5, max: 14, side: 'lake', biomes: ['grass', 'swamp', 'sand'], mark: [54, 71] },
    { id: 'deepcairn', name: 'หมู่บ้านดีปแคร์น', min: 4, max: 12, side: 'north', biomes: ['stone', 'hills'], mark: [76, 32] },
    { id: 'thornwatch', name: 'ธอร์นวอตช์', min: 5, max: 14, side: 'east', biomes: ['hills', 'forest', 'stone'], mark: [81, 44] },
    { id: 'vinehollow', name: 'หมู่บ้านไวน์ฮอลโลว์', min: 4, max: 12, side: 'south', biomes: ['grass', 'hills'], mark: [74, 88] },
    /* v98.1318 · the neighbours' capitals (Canon M14/N2 · marks = js/realm-proposals.js cap_* base cells) — after the old towns so their spots stay */
    { id: 'nirasa', name: 'นครเนียราซา', min: 10, max: 40, side: 'lake', biomes: ['grass', 'forest', 'sand'], mark: [51, 80], icon: 'city' },
    { id: 'nolasa', name: 'นครโนลาซา', min: 10, max: 40, side: 'west', biomes: ['grass', 'forest'], mark: [24, 54], icon: 'city' },
    { id: 'palasa', name: 'นครฟาลาซา', min: 10, max: 40, side: 'south', biomes: ['grass', 'forest'], mark: [75, 81], icon: 'city' },
    { id: 'nulasa', name: 'นครนูลาซา', min: 10, max: 40, side: 'north', biomes: ['grass', 'snow', 'hills'], mark: [17, 28], icon: 'city' },
    /* v98.1636 · small places of the living world, on a hex of their own (real map only): the river fort where js/realm-proposals.js has it, and two hamlets */
    { id: 'talmir', name: 'ป้อมทาลมีร์', at: [131, 130] }, { id: 'logham', name: 'บ้านรอยขวาน', at: [134, 127] }, { id: 'raftham', name: 'บ้านแพสองฝั่ง', at: [142, 117] }
  ];
  function placeTowns(w, seed) {
    const R = rng(seed ^ 0x70b5), T = (c, r) => w.tiles[key(c, r)], home = w.home; w.towns = [];
    const nearWater = t => neighbors(t.c, t.r).some(([c, r]) => T(c, r).biome === 'water');
    for (const d of TOWNS) {
      if (d.at) continue;   /* only on the real map (below) */
      const score = t => (d.side === 'west' ? t.c - home.c : d.side === 'north' ? t.r - home.r : d.side === 'east' ? home.c - t.c : d.side === 'south' ? home.r - t.r : nearWater(t) ? -20 : 0) + (d.biomes.includes(t.biome) ? -3 : 0) + R() * 2;
      const cands = Object.values(w.tiles).filter(t => !t.poi && BIOME[t.biome].pass && dist(t, home) >= d.min && dist(t, home) <= d.max && w.dests.every(o => dist(o, t) >= 3) && w.towns.every(o => dist(o, t) >= 4)).sort((a, b) => score(a) - score(b));
      const spot = cands.slice(0, 20).find(t => path(w, home, t)); if (!spot) continue;
      spot.poi = { id: 'town:' + d.id, town: d.id, name: d.name, icon: d.icon || 'town' }; spot.enc = null;
      w.towns.push({ ...d, c: spot.c, r: spot.r });
    }
  }
  const pick = (R, a) => a[Math.floor(R() * a.length)];
  /* how deep into the fog a tile is: 0 at the village … 1 at the far rim (monsters get tougher) */
  /* (by the ground a hex had before relay(): a town in the new snow is no more dangerous than it was, creator 27 Dec 2026) */
  /* the heights are dangerous however close they are: high slopes +0.2, snow +0.4 on the real map */
  /* v98.1593 · Fernvale moved next to the capital (lore v15): the northern towns are farther from it now, but no more dangerous than before —
     a town counts as the distance it used to have */
  const CALM = { thornwatch: 18, deepcairn: 44, northgate: 90 };
  const deep = (w, t) => { let d = dist(t, w.home); if (w.real) for (const x of w.towns) if (CALM[x.id]) d = Math.min(d, dist(t, x) + CALM[x.id] * SC / 2); return d };
  function danger(w, t) { return Math.min(1, deep(w, t) / (w.real ? 70 * SC : 14) + (w.real ? ({ highland: .2, snow: .4, stone: .05 }[t.was && BIOME[t.was].pass ? t.was : t.biome] || 0) : 0)) }

  generate.real = NC ? 'norchorthal' : null;
  /* v98.1584 · every hex you can walk to from Fernvale (Nor'Qrad shuts some land off): a Set of keys, kept per world */
  const REACH = new WeakMap();
  function reach(w) {
    let s = REACH.get(w); if (s) return s; s = new Set([key(w.home.c, w.home.r)]); const q = [[w.home.c, w.home.r]];
    while (q.length) { const [c, r] = q.pop(); for (const [a, b] of neighbors(c, r)) { const k = key(a, b); if (!s.has(k) && BIOME[w.tiles[k].biome].pass) { s.add(k); q.push([a, b]) } } }
    REACH.set(w, s); return s;
  }
  const api = { reach, ROAD_SPEED, PACE, SCALE: SC, KM: NC?.km || 1, TIME: TK, COLS, ROWS, BIOME, FOES, DESTS, TOWNS, rng, key, inside, neighbors, dist, within, stepCost, path, generate, danger };
  root.WorldGen = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
