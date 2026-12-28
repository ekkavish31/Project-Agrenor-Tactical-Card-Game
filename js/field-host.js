/* v92.13 · battle-field.html — the battle field for journeys on the world map: its map, its camera maths and its frame loop.
   It plays host to js/town-battle.js by providing the few globals the village page normally gives it:
   cv, W, H, scale, zoom, pan, WORLD_W, WORLD_H, project(u,v), inv(x,y), world(e), locations, center(o), blockedBase(u,v), TownPaint.matsAt(points).
   The field is a (2R+1)² lattice square (R = ?r, default 7) (same lattice as the village) filled per biome with blocking props (trees, rocks, water, pillars),
   slow ground (mud, snow drifts, scree, sand) and cover (tall grass, reeds, bushes), plus a darker frame of scenery around it.
   ?biome=forest|grass|hills|swamp|snow|sand · ?night=1 · ?seed= · ?poi=den|mine|ruin (boss dressing)
   This file makes the MAP (cells, heights, rivers, walls) and draws nothing of the place itself: what is seen is always the live 3D place (js/field-r19.js · js/field-live.js).
   v98.1662 · the code-drawn 2D field is gone for good (user, 26 Dec 2026). Do not bring a drawn ground, prop or backdrop back here: tools/test-no-2d-field.cjs fails if it returns.
   The ground has height (js/terrain-height.js): project(u,v) lifts by the level under (u,v), so fighters stand on it; window.FieldHeight.level(u,v) feeds the battle rules (flat-battle.js levelAt). ?flat=1 turns heights off.
   v96.00 · half-level heights (rule levels 0–4 in 0.5 steps, ramps and stairs), stone forts, rivers with bridges, broken walls (js/field-diorama.js).
   v97.01 · bigger field (R = 1.7 × ?r, up to 13 → 27×27); a tree / pine / dead tree is a 2×2 block of blocked cells (c.big = {id, anchor, kind}; anchor = its smallest-u/v cell).
   A unit panel (live portrait, HP, stats, height) sits in the battle HUD. */
'use strict';
const FQ = new URLSearchParams(location.search);
/* v97.01: the grid is 1.5× bigger on screen (cell 42×21 half-diamond instead of 28×14, height step 13.5 px) so neighbouring units no longer overlap; sprites keep their size.
   ?k= overrides it (1 = the old size). Everything that reads cell size takes it from FIELD_K */
const FK = window.FIELD_K || 1.5; window.FIELD_K = FK;
/* v98.1434 · §61 S2: the ART scale — props, cover clumps and the height step are sized to the people (who never read FIELD_K), not to the cell: bigger cells leave them their size */
const AK = window.FIELD_ART_K || 1.5; window.FIELD_ART_K = AK;
const HWc = 28 * FK, HHc = 14 * FK, OXc = 2240 * FK, OYc = 1232 * FK;
if (window.TerrainHeight) TerrainHeight.LEVEL_PX = 9 * AK;
const WORLD_W = 4480 * FK, WORLD_H = 2520 * FK;
const cv = document.getElementById('world'), g = cv.getContext('2d');
let W = innerWidth, H = innerHeight, scale = 1, zoom = 1, pan = { x: 0, y: 0 };
/* v96: the view can be turned by quarter turns around the field centre (0.5, 0.5): one turn maps (u, v) → (1 − v, u) */
let ROT = 0; try { ROT = (+localStorage.getItem('projectA.fieldRot') || 0) & 3 } catch (e) { }
function rotUV(u, v, t = ROT) { for (let k = 0; k < t; k++) { const a = 1 - v; v = u; u = a } return { u, v } }
function unrotUV(u, v, t = ROT) { for (let k = 0; k < t; k++) { const a = v; v = 1 - u; u = a } return { u, v } }
/* the free 3D camera (js/field-live.js): while it is on, every point of the lattice is placed by it */
const LIVE = () => window.FieldLive?.on ? window.FieldLive : null, liveY = px => px / (TerrainHeight.LEVEL_PX * TerrainHeight.STEP) * window.FieldLive.LV;
/* quarter of the camera: the pictures of the fighters (which way they face) follow it */
const effRot = () => LIVE() ? LIVE().quarter() : ROT;
function rv(u, v) { if (LIVE()) return LIVE().rot(u, v); return rotUV(u, v) }
/* a point z height units (TerrainHeight levels) above the flat lattice */
function projectZ(u, v, z) { if (LIVE()) return LIVE().pt(u, v, liveY(z * TerrainHeight.LEVEL_PX)); const p = projectFlat(u, v); return { x: p.x, y: p.y - z * TerrainHeight.LEVEL_PX } }
function projectFlat(u, v) { if (LIVE()) return LIVE().pt(u, v, 0); const r = rv(u, v); return { x: OXc + (r.u - r.v) * HWc, y: OYc + (r.u + r.v) * HHc } }
function invFlat(x, y) { if (LIVE()) return LIVE().pick(x, y); const a = (x - OXc) / HWc, b = (y - OYc) / HHc; return unrotUV((a + b) / 2, (b - a) / 2) }
/* depth for painter's order in view space (bigger = nearer the viewer) */
window.FieldDepth = (u, v) => { const r = rv(u, v); return r.u + r.v };
/* v98.284 · the same turned coordinates */
window.FieldRot = (u, v) => rv(u, v);
/* lifted by the ground height; between two walkable cells the lift eases across the edge so a walk up a step reads as a step, not a teleport */
function project(u, v) { if (LIVE()) return LIVE().pt(u, v, window.FieldHeight ? liveY(FieldHeight.liftAt(u, v)) : 0); const p = projectFlat(u, v); return window.FieldHeight ? { x: p.x, y: p.y - FieldHeight.liftAt(u, v) } : p }
function inv(x, y) { if (window.FieldHeight) { const c = FieldHeight.hit(x, y, window.TownBattle?.reach?.()); if (c) return { u: c.u + .5, v: c.v + .5 } } return invFlat(x, y) }
function world(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - W / 2 - pan.x) / (scale * zoom) + WORLD_W / 2, y: (e.clientY - r.top - H / 2 - pan.y) / (scale * zoom) + WORLD_H / 2 } }
const locations = [{ id: 'square', name: 'สนาม' }];
function center() { return { u: 0, v: 0 } }

/* ---------- field generation ---------- */
/* v98.492 · ?scene=<id> (js/set-pieces.js): a FIXED field — the map is drawn by hand, no random props, no random heights */
const SCENE = window.SetPieces && FQ.get('scene') ? window.SetPieces.get(FQ.get('scene')) : window.TacticFields?.fromQuery(FQ) || null;   /* v98.1635 · ?tf= a random field built round a problem (js/tactic-fields.js) */
const POI = FQ.get('poi') || SCENE?.poi || null;   /* v98.570 · a set-piece can dress its own ground (poi 'town' = cobbled street) */
const FIELD = (function () {
  const LIKE = { ash: 'hills', volcano: 'hills', stone: 'hills', highland: 'hills' }, asked = LIKE[FQ.get('biome')] || FQ.get('biome');   /* v98.1635 · lands shaped like the hills; their own look is in js/field-r19-scenes.js WILD */
  const biome = ['forest', 'grass', 'hills', 'swamp', 'snow', 'sand'].includes(asked) ? asked : 'grass';
  let a = (+FQ.get('seed') || (Math.random() * 1e9) | 0) >>> 0; window.FieldSeed = a;   /* v98.340 · the battle snapshot (town-battle.js) keeps the seed so a resumed fight gets the same field */
  const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  /* share of cells: small blocking prop (1×1), big trees (share of the field COVERED by 2×2 trees), slow ground, cover */
  const MIX = {
    forest: { block: .04, big: .08, props: ['rock', 'rock', 'bush', 'tent', 'barricade'], bigProps: ['tree', 'tree', 'fallentree', 'wagon'], slow: .06, cover: .16, slowMat: 'mud', coverMat: 'moss' },
    grass: { block: .03, big: .03, props: ['rock', 'bush', 'barricade', 'bones'], bigProps: ['tree', 'tree', 'wagon', 'fallentree'], slow: .03, cover: .16, slowMat: 'mud', coverMat: 'clover' },
    hills: { block: .10, big: .03, props: ['rock', 'rock', 'boulder', 'bones'], bigProps: ['brokenwall', 'wagon'], slow: .12, cover: .07, slowMat: 'sand', coverMat: 'moss' },
    swamp: { block: .09, big: .04, props: ['pool', 'bones'], bigProps: ['deadtree', 'fallentree'], slow: .22, cover: .12, slowMat: 'mud', coverMat: 'moss' },
    snow: { block: .03, big: .05, props: ['rock', 'iceblock', 'iceblock', 'tent'], bigProps: ['pine', 'pine', 'wagon'], slow: .2, cover: .05, slowMat: 'snow', coverMat: 'moss' },
    sand: { block: .06, big: .02, props: ['rock', 'cactus', 'cactus', 'bones'], bigProps: ['wagon', 'brokenwall'], slow: .12, cover: .06, slowMat: 'sand', coverMat: 'clover' }
  }[biome];
  /* v97.01: the field is 1.7× wider than the ?r the host asks for (r 7 → R 12 = 25×25 instead of 15×15; r 5 → R 9) */
  const R = SCENE ? SCENE.R : Math.max(6, Math.min(13, Math.round((+FQ.get('r') || 7) * 1.7))), cells = new Map(), key = (u, v) => u + ',' + v;
  const S = Math.min(6, Math.round(R * .45)), OPEN = 2;   // where each side gathers (town-battle reads window.FieldGap = S)
  for (let u = -R; u <= R; u++) for (let v = -R; v <= R; v++) {
    const x = rnd(); let k = 'normal', prop = null;
    if (x < MIX.block * .45) { k = 'blocked'; prop = MIX.props[Math.floor(rnd() * MIX.props.length)] }
    else if (x < MIX.block * .45 + MIX.slow) k = 'slow'; else if (x < MIX.block * .45 + MIX.slow + MIX.cover * .5) k = 'cover';
    cells.set(key(u, v), { u, v, k, prop, seed: rnd() });
  }
  /* boss dressing: pillars (ruin), rails + rocks (mine), bones (den) on the rim */
  const poi = POI;
  /* v98.332 · poi=patch: a pumpkin garden (the prologue pumpkin fight). A fence round the rim with a gap on each start side, big pumpkin plants in loose rows, hay bales,
     a scarecrow in the middle — all code-drawn props (below) until real art exists. Same seed → same garden (the quest pins ?seed=4102). */
  if (poi === 'patch') {
    for (const c of cells.values()) { c.k = 'normal'; c.prop = null }   /* plain ground only: no mud / tall grass / random props */
    for (const c of cells.values()) {
      const rim = Math.abs(c.u) === R || Math.abs(c.v) === R, gap = (Math.abs(c.u) <= 1 || Math.abs(c.v) <= 1);
      if (rim && !gap) { c.k = 'blocked'; c.prop = 'fence'; continue }
      if (Math.abs(c.u) > R - 1 || Math.abs(c.v) > R - 1) continue;
      const row = (c.u + R) % 3 === 0 && Math.abs(c.v) < R - 2;   /* planting rows */
      const x = rnd();
      if (row && x < .34 && Math.abs(c.u) + Math.abs(c.v) > 3) { c.k = 'blocked'; c.prop = 'pumpkinPlant' }
      else if (!row && x < .035) { c.k = 'blocked'; c.prop = 'hay' }
      else if (!row && x < .2 && c.k === 'normal') c.prop = 'tuft'   /* v98.573 · wild flower tufts on the grass walkways (walkable decoration, real picture) */
      else if (row && c.k === 'normal') c.k = 'normal';
    }
    const sc = cells.get(key(0, 0)); if (sc) { sc.k = 'blocked'; sc.prop = 'scarecrow' }
  } else
  if (poi) for (const c of cells.values()) if ((Math.abs(c.u) === R || Math.abs(c.v) === R) && rnd() < .16) { c.k = 'blocked'; c.prop = poi === 'ruin' ? 'pillar' : poi === 'mine' ? 'boulder' : 'deadtree' }
  /* keep the two start corners open and carve a lane between them so the fight can always happen */
  const starts = [[-S, S], [S, -S]];   // each side's gathering area stays open
  for (const [su, sv] of starts) for (let du = -OPEN; du <= OPEN; du++) for (let dv = -OPEN; dv <= OPEN; dv++) { const c = cells.get(key(su + du, sv + dv)); if (c && c.k === 'blocked') { c.k = 'normal'; c.prop = null } }
  /* v97.01 · big trees: 2×2 blocks of blocked cells with a free cell all around them (so they never wall the field off) */
  const bigKinds = MIX.bigProps || [];
  if (bigKinds.length && MIX.big) {
    const want = Math.round(MIX.big * .45 * (2 * R + 1) * (2 * R + 1) / 4), nearStart = (u, v) => starts.some(([a, b]) => Math.abs(u - a) <= OPEN + 2 && Math.abs(v - b) <= OPEN + 2);
    for (let t = 0, made = 0; t < want * 40 && made < want; t++) {
      const u = -R + ((rnd() * 2 * R) | 0), v = -R + ((rnd() * 2 * R) | 0); let ok = true;
      for (let du = -1; du <= 2 && ok; du++) for (let dv = -1; dv <= 2 && ok; dv++) { const c = cells.get(key(u + du, v + dv)); if (!c) continue; const inner = du >= 0 && du <= 1 && dv >= 0 && dv <= 1; if (inner ? (c.k !== 'normal' || nearStart(c.u, c.v)) : c.k === 'blocked') ok = false }
      if (!ok) continue;
      const kind = bigKinds[(rnd() * bigKinds.length) | 0], id = ++made, sd = rnd();
      for (let du = 0; du < 2; du++) for (let dv = 0; dv < 2; dv++) { const c = cells.get(key(u + du, v + dv)); c.k = 'blocked'; c.big = { id, anchor: !du && !dv, kind }; c.prop = c.big.anchor ? kind : null; c.seed = sd }
    }
  }
  const reach = () => { const seen = new Set([key(-S, S)]), q = [[-S, S]]; while (q.length) { const [u, v] = q.pop(); for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = cells.get(key(u + du, v + dv)); if (!c || c.k === 'blocked' || seen.has(key(c.u, c.v))) continue; seen.add(key(c.u, c.v)); q.push([c.u, c.v]) } } return seen.has(key(S, -S)) };
  if (!reach()) { let u = -S, v = S; while (u !== S || v !== -S) { if (u !== S && (v === -S || rnd() < .5)) u++; else v--; const c = cells.get(key(u, v)); if (c.k === 'blocked') { c.k = rnd() < .5 ? 'slow' : 'normal'; c.prop = null } } }
  /* the lane carve above may have opened one cell of a big tree: then the whole tree goes */
  { const gr = new Map(); for (const c of cells.values()) if (c.big) (gr.get(c.big.id) || gr.set(c.big.id, []).get(c.big.id)).push(c);
    for (const cs of gr.values()) if (cs.some(c => c.k !== 'blocked')) for (const c of cs) { if (c.k === 'blocked') c.k = 'normal'; c.prop = null; c.big = null } }
  if (SCENE) for (const c of cells.values()) { const t = window.SetPieces.cell(SCENE, c.u, c.v); c.k = t.k; c.prop = t.prop; c.big = t.big ? { id: 9000 + t.big.id, anchor: t.big.anchor, kind: t.big.kind } : null; if (t.big) c.seed = (t.big.id * .618) % 1 }   /* v98.492 · the hand-drawn map replaces everything above */
  /* scenery beyond the field (never part of the fight) */
  const outer = [];
  for (let u = -R - 7; u <= R + 7; u++) for (let v = -R - 7; v <= R + 7; v++) { if (Math.abs(u) <= R && Math.abs(v) <= R) continue; const x = rnd(); outer.push({ u, v, prop: x < .12 ? MIX.props[Math.floor(rnd() * MIX.props.length)] : x < .20 ? 'tuft' : null, seed: rnd() }) }
  return { biome, R, S, cells, outer, MIX, rnd, key, night: FQ.get('night') === '1' || !!SCENE?.night };
})();
window.FieldR = FIELD.R; window.FieldGap = FIELD.S;
/* ---------- heights (v94 · v96 half levels) ---------- */
window.FieldHeight = (function () {
  if (!window.TerrainHeight || FQ.get('flat') === '1') return null;
  const R = FIELD.R, n = 2 * R + 1, S = FIELD.S, T = TerrainHeight, PX = T.LEVEL_PX, ST = T.STEP, poi = POI;
  const zone = poi === 'mine' ? 'hills' : FIELD.biome;
  const SEV = { grass: .5, forest: .55, hills: .85, swamp: .25, snow: .75, sand: .4 };   // v95.18: battle fields are hillier than the world around them
  const fseed = 'field:' + (FQ.get('seed') || Math.floor(FIELD.rnd() * 1e9)) + ':' + FIELD.biome;
  const blocked = (lu, lv) => { const c = FIELD.cells.get(FIELD.key(lu - R, lv - R)); return !c || c.k === 'blocked' };
  const map = T.forScene({ w: n, h: n, seed: fseed, biome: poi === 'patch' ? .08 : SEV[zone] ?? .5, blocked, entries: [{ u: R - S, v: R + S }, { u: R + S, v: R - S }] });
  if (SCENE) { for (let i = 0; i < n * n; i++) { const c = window.SetPieces.cell(SCENE, (i % n) - R, ((i / n) | 0) - R); map.levels[i] = (c.level || 0) * ST; if (map.ramp) map.ramp[i] = 0; if (map.stair) map.stair[i] = 0; if (map.water) map.water[i] = 0; if (map.mat) map.mat[i] = 0; map.flat[i] = c.level ? 0 : 1 } if (Array.isArray(SCENE.ground) && SCENE.ground.length === n * n) map.ground = SCENE.ground.slice(); if (Array.isArray(SCENE.mat)) map.mat = SCENE.mat.map(x => x || 0); if (SCENE.tactic && !map.water) map.water = Array(n * n).fill(0); if (Array.isArray(SCENE.water) && map.water) for (let i = 0; i < n * n; i++) if (SCENE.water[i]) map.water[i] = 1 }   /* v98.492 · fixed heights from the scene map · v98.1301 · + per-cell ground pictures / water (the Editor play-test's lab chunk) */
  if (poi === 'patch') { const bed = (lu, lv) => lu % 3 !== 2 && lu > 0 && lu < n - 1 && lv > 0 && lv < n - 1; for (let i = 0; i < n * n; i++) { map.levels[i] = 0; if (map.ramp) map.ramp[i] = 0; if (map.stair) map.stair[i] = 0; map.flat[i] = bed(i % n, (i / n) | 0) ? 1 : 0 } }   /* v98.332 · a dead-flat garden: soil beds (planting rows) between grass walkways, no random heights */
  map.origin = { u: -R, v: -R };                        // local lattice → field cells (−R … R)
  const cellAt = i => FIELD.cells.get(FIELD.key((i % n) - R, ((i / n) | 0) - R));
  if (window.FieldDiorama && !SCENE) {
    const near = (u, v) => [[R - S, R + S], [R + S, R - S]].some(([a, b]) => Math.abs(u - a) <= 3 && Math.abs(v - b) <= 3);
    const seed = [...fseed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
    /* v95.18 high ground (v96: some plateaus are stone forts) · v96 rivers with bridges, broken walls, pools as real water */
    FieldDiorama.landforms(map, { seed, keep: near, count: poi === 'patch' ? 0 : Math.round(({ hills: 3, snow: 3, grass: 2, forest: 2, sand: 2, swamp: 1 }[zone] || 2) * Math.min(2.5, n * n / 225)), fort: poi === 'ruin' ? .8 : { hills: .5, snow: .4, sand: .35 }[zone] ?? .2 });
    for (const i of map.stairs || []) { const c = cellAt(i); if (c && c.k === 'blocked') { c.k = 'normal'; c.prop = null } }
    const st = FieldDiorama.structures(map, { seed, keep: near, biome: FIELD.biome, poi, scale: Math.min(2.5, n * n / 225), pools: i => cellAt(i)?.prop === 'pool' });
    for (const i of st.clear) { const c = cellAt(i); if (c) { c.k = 'normal'; c.prop = null } }
    for (const i of st.block) { const c = cellAt(i); if (c) { c.k = 'blocked'; c.prop = null } }
  }
  /* v97.01 · a big tree stands on one flat 2×2 patch: drop it if a stair, bridge, wall, pool or road took one of its cells, else level the patch */
  { const gr = new Map(); for (const c of FIELD.cells.values()) if (c.big) (gr.get(c.big.id) || gr.set(c.big.id, []).get(c.big.id)).push(c);
    for (const cs of gr.values()) {
      const idx = cs.map(c => (c.v + R) * n + c.u + R), at = (k, i) => map[k] ? map[k][i] : 0;
      const bad = cs.some(c => c.k !== 'blocked' || (c.big.anchor && c.prop !== c.big.kind)) || idx.some(i => at('water', i) || at('mat', i) || at('stair', i) || at('ramp', i) || (!SCENE && map.flat[i]));   /* v98.1436 · a fixed scene's 2×2 props stand on its flat street on purpose */
      if (bad) cs.forEach((c, j) => { const i = idx[j]; if (!at('water', i) && !at('mat', i)) { c.k = 'normal'; map.blocked[i] = 0 } c.prop = null; c.big = null });
      else { const lo = Math.min(...idx.map(i => map.levels[i])); for (const i of idx) { map.levels[i] = lo; if (map.ramp) map.ramp[i] = 0 } }
    } }
  const sub = (u, v) => T.levelAt(map, Math.floor(u), Math.floor(v)) ?? 0;
  const level = (u, v) => sub(u, v) / ST;               // rule levels for flat-battle (0, 0.5, 1 … 4)
  const ramp = (u, v) => { const i = (Math.floor(v) + R) * n + Math.floor(u) + R; return map.ramp && i >= 0 && i < n * n ? map.ramp[i] : 0 };
  /* 27 Dec 2026 (user: bridges must not be flat, but people still walk over them): the deck of a bridge is raised and bowed. Only the look: level() and the rules keep the cell's own height.
     deck(u, v) = the bridge that cell belongs to: { alongV: people walk along v, lo, hi: its first and last line of cells, open: +1 / −1 when that end stops over water (a landing), h, base: height in cells of the middle and of the ends }
     archIn(cu, cv, u, v) = how much higher (sub-levels) the deck of cell (cu, cv) is at (u, v) · arch(u, v) = the same anywhere, with the short ramp on the bank */
  const DECKS = new Map(), CELLH = 28 * FK * Math.SQRT2 * Math.cos(Math.PI / 6) / (2 * PX) * ST, FLATB = FQ.get('soft') === '0';
  const idx = (u, v) => Math.abs(u) <= R && Math.abs(v) <= R ? (v + R) * n + u + R : -1, chAt = (u, v) => SCENE.map?.[v + R]?.[u + R], river = () => !!(SCENE && window.FieldR19?.river);
  const isDeck = (u, v) => { const i = idx(u, v); return i >= 0 && (map.mat?.[i] === 2 || river() && chAt(u, v) === '=') }, isWater = (u, v) => { u = Math.max(-R, Math.min(R, u)); v = Math.max(-R, Math.min(R, v)); return !!map.water?.[idx(u, v)] || river() && chAt(u, v) === 'W' };
  function deck(u, v) {
    if (FLATB || !isDeck(u, v)) return null; const k = u + ',' + v; if (DECKS.has(k)) return DECKS.get(k);
    const run = [[u, v]], seen = new Set([k]); let side = 0; for (const [a, b] of run) for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = a + du, q = b + dv, j = p + ',' + q; if (isDeck(p, q)) { if (!seen.has(j)) { seen.add(j); run.push([p, q]) } } else if (isWater(p, q)) side += du ? 1 : -1 }
    const alongV = side >= 0, at = run.map(c => c[alongV ? 1 : 0]), lo = Math.min(...at), hi = Math.max(...at), len = hi - lo + 1, land = t => run.some(c => c[alongV ? 1 : 0] === (t > 0 ? hi : lo) && !isWater(...(alongV ? [c[0], c[1] + t] : [c[0] + t, c[1]]))), a = land(-1), b = land(1), open = a && !b ? 1 : b && !a ? -1 : 0;
    const h = open ? .30 : Math.min(.80, .20 + .10 * len), D = { alongV, lo, hi, len, open, h, base: open ? .06 : h * (len === 1 ? .62 : len === 2 ? .4 : .18) }; for (const c of run) DECKS.set(c.join(), D); return D;
  }
  function archIn(cu, cv, u, v) { const D = deck(cu, cv); if (!D) return 0; let s = Math.max(0, Math.min(1, ((D.alongV ? v : u) - D.lo) / D.len)); if (D.open) { if (D.open < 0) s = 1 - s; return (D.base + (D.h - D.base) * Math.sin(s * Math.PI / 2)) * CELLH } return (D.base + (D.h - D.base) * 4 * s * (1 - s)) * CELLH }
  const RAMPB = .36;   /* cells: how far the ramp of a bridge reaches onto the bank */
  function arch(u, v) { const cu = Math.floor(u), cv = Math.floor(v); if (deck(cu, cv)) return archIn(cu, cv, u, v); if (FLATB) return 0; let y = 0;
    for (const [du, dv, e] of [[1, 0, cu + 1 - u], [-1, 0, u - cu], [0, 1, cv + 1 - v], [0, -1, v - cv]]) { if (e >= RAMPB) continue; const D = deck(cu + du, cv + dv); if (D && D.alongV === !!dv && !isWater(cu, cv)) y = Math.max(y, archIn(cu + du, cv + dv, du ? cu + (du > 0 ? 1 : 0) : u, dv ? cv + (dv > 0 ? 1 : 0) : v) * (1 - e / RAMPB)) } return y }
  /* 27 Dec 2026 (user: no flat fields): open ground swells and sinks a little. It dies out towards steps, slopes, water, bridges and boards, so a rule level still reads as a step. Only the look, like the bridges.
     swell(u, v) = how much higher (sub-levels) the ground is at (u, v) */
  const HUMPS = new Map(), SWELL = .34 / 1.592 * CELLH, hsh = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7 + n * 7.3) * 43758.5453; return s - Math.floor(s) }, ease = t => t * t * (3 - 2 * t);
  const hump = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = ease(x - i), b = ease(y - j); return (hsh(i, j) * (1 - a) + hsh(i + 1, j) * a) * (1 - b) + (hsh(i, j + 1) * (1 - a) + hsh(i + 1, j + 1) * a) * b };
  /* 0 … 1 at the corner where the cells (a − 1 … a, b − 1 … b) meet */
  function free(a, b) { const k = a + ',' + b; if (HUMPS.has(k)) return HUMPS.get(k); const F = window.FieldR19, q = t => Math.max(-R, Math.min(R, t)); let k1 = 1, L = null;
    for (const [u, v] of [[a, b], [a - 1, b], [a, b - 1], [a - 1, b - 1]].map(p => p.map(q))) { const l = level(u, v), m = map.mat?.[idx(u, v)] || 0; if (L == null) L = l; if (l !== L || ramp(u, v) || isWater(u, v) || isDeck(u, v) || m > 2 || F?.plank && l >= F.plank) { k1 = 0; break } if (m === 1 || F?.paved?.(u, v, l)) k1 = Math.min(k1, .55) }
    HUMPS.set(k, k1); return k1 }
  function swell(u, v) { if (FLATB) return 0; const a = Math.floor(u), b = Math.floor(v), f = ease(u - a), g = ease(v - b), k = (free(a, b) * (1 - f) + free(a + 1, b) * f) * (1 - g) + (free(a, b + 1) * (1 - f) + free(a + 1, b + 1) * f) * g; return k ? k * SWELL * Math.max(0, Math.min(1, hump(u * .42 + 3.7, v * .42 + 8.1) * 1.5 - .25)) : 0 }
  /* a cell's four corners on the ground, bridges included */
  function cornersAt(u, v) { const i = idx(u, v), c = i >= 0 ? T.corners(map, i) : [0, 0, 0, 0], D = deck(u, v); const at4 = [[u, v], [u + 1, v], [u + 1, v + 1], [u, v + 1]]; if (!D) return i < 0 ? c : c.map((y, k) => y + swell(...at4[k])); return at4.map((p, k) => c[k] + (D.len === 1 ? archIn(u, v, u + .5, v + .5) * .9 : archIn(u, v, ...p))) }
  function liftAt(u, v) {
    const cu = Math.floor(u), cv = Math.floor(v), L = sub(cu, cv), fu = u - cu - .5, fv = v - cv - .5;
    let y = (T.surfaceAt(map, u, v) + arch(u, v) + swell(u, v)) * PX;
    if (ramp(cu, cv)) return y;
    for (const [f, du, dv] of [[fu, Math.sign(fu), 0], [fv, 0, Math.sign(fv)]]) {
      const e = Math.abs(f); if (e < .3 || !(du || dv) || ramp(cu + du, cv + dv)) continue;
      const N = T.levelAt(map, cu + du, cv + dv); if (N == null || Math.abs(N - L) > ST) continue;
      y += (N - L) * PX * .5 * ((e - .3) / .2);         // half way at the shared edge, so a walk up a step reads as a step
    }
    return y;
  }
  /* the view map (turned with the camera) and its cells' screen boxes, for hit tests and occlusion */
  let view = null, meta = null;
  function setView() {
    view = window.FieldDiorama ? FieldDiorama.rotate(map, ROT) : map; meta = [];
    const P = (a, b, z) => ({ x: OXc + (a - R - b + R) * HWc, y: OYc + (a - R + b - R) * HHc - z * PX });
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) {
      const i = b * n + a, c = T.corners(view, i).map(z => view.water && view.water[i] ? z - (FieldDiorama?.WATER || .8) : z);
      meta.push({ i, a, b, d: a + b - 2 * R + 1, x0: P(a, b + 1, 0).x, x1: P(a + 1, b, 0).x, top: Math.min(P(a, b, c[0]).y, P(a + 1, b, c[1]).y, P(a, b + 1, c[3]).y), water: view.water && view.water[i],
        quad: [P(a, b, c[0]), P(a + 1, b, c[1]), P(a + 1, b + 1, c[2]), P(a, b + 1, c[3])] });
    }
    meta.sort((p, q) => p.d - q.d || p.a - q.a);
  }
  setView();
  const inQuad = (q, x, y) => { let s = 0; for (let k = 0; k < 4; k++) { const a = q[k], b = q[(k + 1) & 3], c = (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x); if (c !== 0) { if (s && Math.sign(c) !== s) return false; s = Math.sign(c) } } return true };
  /* screen point (world px) → the front-most logical cell whose top contains it; with `prefer` (a Map of 'u,v' → reachable cell, the blue
     highlights, which are drawn over everything) a highlighted cell hidden behind higher ground still wins the click */
  let liveQ = null, liveV = -1;
  function hitLive(x, y, prefer) {
    if (liveV !== LIVE().ver) { liveV = LIVE().ver; liveQ = []; for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) liveQ.push({ u, v, h: liftAt(u + .5, v + .5), d: FieldDepth(u + .5, v + .5), quad: FieldCellQuad(u, v).q }); liveQ.sort((a, b) => b.h - a.h || b.d - a.d) }   // the look goes downwards, so of the cells under the pointer the highest is the one that is seen
    let first = null; for (const c of liveQ) { if (!inQuad(c.quad, x, y)) continue; const o = { u: c.u, v: c.v }; if (!prefer) return o; if (!first) first = o; const e = prefer.get?.(c.u + ',' + c.v); if (e && e.cost > 0) return o }
    return first;
  }
  function hit(x, y, prefer) {
    if (LIVE()) return hitLive(x, y, prefer);
    let first = null;
    for (let k = meta.length - 1; k >= 0; k--) { const m = meta[k]; if (!inQuad(m.quad, x, y)) continue; let a = m.a, b = m.b; for (let t = 0; t < ROT; t++) { const na = b; b = n - 1 - a; a = na }
      const c = { u: a - R, v: b - R }; if (!prefer) return c; if (!first) first = c; const e = prefer.get?.(c.u + ',' + c.v); if (e && e.cost > 0) return c }
    return first;
  }
  return { map, get view() { return view }, get meta() { return meta }, setView, hit, sub, level, deck, archIn, arch, swell, cornersAt, liftAt, lift: (u, v) => sub(u, v) * PX, R, n, STEP: ST };
})();

function blockedBase(u, v) { const c = FIELD.cells.get(FIELD.key(Math.floor(u), Math.floor(v))); return !c || c.k === 'blocked' }
/* v96: points come from project(u+.5, v+.5); match them back to their own cell first (a tall cell in front would win a screen hit test) */
const TownPaint = { matsAt: pts => { const own = new Map(); for (const c of FIELD.cells.values()) { const p = project(c.u + .5, c.v + .5); own.set(Math.round(p.x) + ',' + Math.round(p.y), c) }
  return pts.map(p => { let c = own.get(Math.round(p.x) + ',' + Math.round(p.y)); if (!c) { const q = inv(p.x, p.y); c = FIELD.cells.get(FIELD.key(Math.floor(q.u), Math.floor(q.v))) } return !c ? null : c.k === 'slow' ? FIELD.MIX.slowMat : c.k === 'cover' ? FIELD.MIX.coverMat : null }) } };
/* water, walls and forts already read as obstacles: no red blocked tint over them */
window.FieldCellTint = (u, v, k, col) => { const F = window.FieldHeight; if (!F || k !== 'blocked') return col; if (LIVE()) return null;   /* v98.1558 · R19: a closed cell shows its own wall, rock or cliff */
  const i = (v + F.R) * F.n + u + F.R, M = F.map; return M.water?.[i] || M.mat?.[i] ? null : (() => { const c = FIELD.cells.get(FIELD.key(u, v)); return c && (c.prop || c.big) ? 'rgba(210,60,60,.14)' : col })() };

/* a logical cell's outline on its (possibly sloped) top, for town-battle's highlights */
/* v98.1401 · the 4 screen corners of a cell on its real (sloped) surface + whether it is sloped — the white corner marks follow the slope with this */
window.FieldCellQuad = window.FieldHeight ? (u, v) => { const F = FieldHeight, c = F.cornersAt(u, v), P = projectZ;
  return { q: [P(u, v, c[0]), P(u + 1, v, c[1]), P(u + 1, v + 1, c[2]), P(u, v + 1, c[3])], sloped: !(c[0] === c[1] && c[1] === c[2] && c[2] === c[3]) } } : null;
window.FieldCellPoly = window.FieldHeight ? (g, u, v) => { const F = FieldHeight, c = F.cornersAt(u, v);
  const P = projectZ, q = [P(u, v, c[0]), P(u + 1, v, c[1]), P(u + 1, v + 1, c[2]), P(u, v + 1, c[3])];
  g.beginPath(); g.moveTo(q[0].x, q[0].y); for (let k = 1; k < 4; k++) g.lineTo(q[k].x, q[k].y); g.closePath() } : null;
/* v98.325 · FieldOcc — ONE exact occlusion rule for everything drawn ON the ground (grid lines, cell tints, reach / range highlights, selection frames, editor rings), shared by the battle and the BG editor:
   a cell's overlay is clipped away wherever a taller cell IN FRONT of it (greater view depth) covers it. FieldOcc.draw(g, u, v, fn) runs fn() with that clip applied. */
const OCC = { frame: -1, built: -2, cells: new Map(), raised: [] };
function occHull(pts) { pts.sort((a, b) => a.x - b.x || a.y - b.y); const cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x), lo = [], up = []; for (const q of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q) } for (let i = pts.length - 1; i >= 0; i--) { const q = pts[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q) } lo.pop(); up.pop(); return lo.concat(up) }
function occBuild() {
  const F = window.FieldHeight, T = window.TerrainHeight; OCC.cells.clear(); OCC.raised = []; OCC.built = OCC.frame; if (!F || !T || !F.map) return;
  const PX = T.LEVEL_PX, n = F.n, Rr = F.R;
  for (let v = -Rr; v <= Rr; v++) for (let u = -Rr; u <= Rr; u++) {
    const c = T.corners(F.map, (v + Rr) * n + u + Rr), P = (x, y) => projectFlat(x, y), q = [P(u, v), P(u + 1, v), P(u + 1, v + 1), P(u, v + 1)], avg = (c[0] + c[1] + c[2] + c[3]) / 4, mx = Math.max(...c);
    const top = LIVE() ? [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b], k) => projectZ(u + a, v + b, c[k])) : q.map((a, k) => ({ x: a.x, y: a.y - c[k] * PX })), xs = top.map(a => a.x), ys = top.map(a => a.y), info = { u, v, d: window.FieldDepth(u + .5, v + .5), avg, mx, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
    OCC.cells.set(u + ',' + v, info);
    if (mx > .05) { info.hull = occHull(top.concat(q.map(a => ({ x: a.x, y: a.y })))); OCC.raised.push(info) }   /* top face + the body down to the ground line */
  }
}
function occOf(u, v) {
  if (LIVE()) { if (OCC.live !== LIVE().ver) { occBuild(); OCC.live = LIVE().ver } } else if (OCC.built !== OCC.frame) occBuild();
  const me = OCC.cells.get(u + ',' + v); if (!me) return [];
  const out = []; for (const n of OCC.raised) { if (n.d <= me.d + .4 || n.avg <= me.avg + .2 || n.x1 < me.x0 || n.x0 > me.x1 || n.y1 < me.y0 || n.y0 > me.y1) continue; out.push(n.hull) } return out;
}
window.FieldOcc = { draw(g, u, v, fn) { const hs = occOf(u, v); if (!hs.length) return fn(); g.save(); for (const h of hs) { g.beginPath(); g.rect(-1e5, -1e5, 2e5, 2e5); g.moveTo(h[0].x, h[0].y); for (let i = 1; i < h.length; i++) g.lineTo(h[i].x, h[i].y); g.closePath(); g.clip('evenodd') } try { return fn() } finally { g.restore() } }, hidden: (u, v) => occOf(u, v).length > 0 };
/* v98.1550 · keep a fighter's thrown shadow on the ground it stands on: on stepped ground, clip to the cells round (u, v) that lie at the same height (no water, no lower or higher step). Flat all round = no clip. */
window.FieldShadowClip = (g, u, v) => {
  const F = window.FieldHeight; if (!F) return; const p = rotUV(u, v), R = F.R, at = (a, b) => { if (!F.meta._at) { F.meta._at = new Map(); for (const m of F.meta) F.meta._at.set(m.a + ',' + m.b, m) } return F.meta._at.get(a + ',' + b) };
  const a0 = Math.floor(p.u) + R, b0 = Math.floor(p.v) + R, own = at(a0, b0); if (!own) return;
  const lv = (m, k) => m.quad[k].y - ((m.a + (k === 1 || k === 2 ? 1 : 0)) + (m.b + (k > 1 ? 1 : 0))) * HHc, h = [0, 1, 2, 3].map(k => lv(own, k)), lo = Math.min(...h) - 3, hi = Math.max(...h) + 3;
  const ok = []; let all = true; for (let da = -1; da <= 2; da++) for (let db = -2; db <= 1; db++) { const m = at(a0 + da, b0 + db); if (!m) continue; const good = !m.water && [0, 1, 2, 3].some(k => { const y = lv(m, k); return y >= lo && y <= hi }) && [0, 1, 2, 3].every(k => Math.abs(lv(m, k) - h[0]) < HHc); good ? ok.push(m) : all = false }
  if (all || !ok.length) return;
  g.beginPath(); for (const m of ok) { m.quad.forEach((q, k) => k ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.closePath() } g.clip();
};
window.TownBattleExtras = () => LIVE() ? liveFronts() : [];
/* free camera: what stands between the camera and each fighter, laid over that fighter (thinned out round the body, so nobody is lost behind a rock) */
function liveFronts() {
  const st = window.TownBattle?.state?.(), L = LIVE(); if (!st || L.bird() > .5) return []; const list = [], us = [];
  for (const u of st.units) { u._occ = false; u._occTiles = null; if (u.hp <= 0 && u.deadAt) continue; const y = liveY(FieldHeight.liftAt(u.vu, u.vv)), p = L.px(u.vu, u.vv, y), m = p.s * scale * zoom * (u.boss ? 1.4 : 1), w = 190 * m, h = 205 * m;
    if (p.x < -w || p.x > W + w || p.y < -h || p.y > H + h) continue;
    // Evolved monsters cast a floor halo below and beside the feet. Extend
    // the foreground patch without changing the portrait's see-through area.
    const halo = u.evolved || u.kind === 'pumpkinBoss' ? 1.8 : 1;
    list.push({ x: p.x - w * halo / 2, y: p.y - h * .9, w: w * halo, h: h * halo, halo, foot: [(u.vu - .5) * L.CELL, y, (u.vv - .5) * L.CELL] }); us.push(u) }
  if (!list.length) return []; const F = L.gl.fronts(list), dpr = devicePixelRatio;
  return us.flatMap((u, i) => { const c = F.out[i], q = list[i]; return c ? [{ d: window.FieldDepth(u.vu, u.vv) + 1e-4, draw: g => { g.save(); g.setTransform(dpr, 0, 0, dpr, pan.x * dpr, pan.y * dpr); g.drawImage(F.pic, c.x, c.y, c.w, c.h, q.x, q.y, q.w, q.h); g.restore() } }] : [] });
}
/* units face by their walk direction in the field (SE = +u …); on screen that direction turns with the camera */
const DIRS4 = ['SE', 'SW', 'NW', 'NE'];
window.viewDir = d => { const i = DIRS4.indexOf(d); return i < 0 ? d : DIRS4[(i + effRot()) & 3] };
const ui = document.createElement('div'); ui.id = 'fieldUi'; ui.innerHTML = `<style>
#fieldUi{position:fixed;right:12px;top:12px;z-index:39;display:flex;flex-direction:column-reverse;align-items:flex-end;gap:8px;font:13px VillageThai,system-ui,sans-serif;color:#f3e9c9;pointer-events:none}
#fieldUi .turn{display:flex;gap:6px;pointer-events:auto}#fieldUi button{width:38px;height:38px;border-radius:50%;border:1px solid #b9c48a88;background:#1b302ae6;color:#f3e9c9;font:18px AgThai,system-ui;cursor:pointer}
#fieldUi button:hover{background:#2d4a40}#fieldUi .unit{display:none;gap:10px;align-items:center;min-width:250px;padding:8px 12px 8px 8px;border-radius:12px;background:linear-gradient(90deg,#14231ff2,#1b302ae6);border:1px solid #b9c48a55;box-shadow:0 6px 18px #0008}
#fieldUi canvas{width:72px;height:72px;border-radius:10px;border:2px solid #d8c890;background:#0b120f}#fieldUi .unit.foe canvas{border-color:#e2705f}#fieldUi b{font-size:15px}#fieldUi small{color:#cdd7bf}
#fieldUi .cell{display:none;padding:5px 10px;border-radius:9px;background:#14231fe6;border:1px solid #b9c48a44;font-size:12.5px;color:#e6dcc0}
#fieldUi .hp{height:7px;border-radius:4px;background:#0008;overflow:hidden;margin:4px 0 3px}#fieldUi .hp i{display:block;height:100%;background:#6fd18a}#fieldUi .unit.foe .hp i{background:#e2705f}
/* v98.283 · unit info card = the user's info frame (assets/ui/frames/info-ally|info-foe): live portrait in its window (7.9 % … 31 % across), text to the right */
#fieldUi .unit{position:relative;display:none;width:350px;height:136px;min-width:0;padding:11px 16px 11px 34%;box-sizing:border-box;border:0;border-radius:0;background:url(assets/ui/frames/info-ally.webp) center/100% 100% no-repeat;box-shadow:none;filter:drop-shadow(0 6px 10px #000a)}#fieldUi .unit.foe{background-image:url(assets/ui/frames/info-foe.webp)}
#fieldUi .unit canvas,#fieldUi .unit.foe canvas{position:absolute;left:7.9%;top:17.7%;width:23.1%;height:62.7%;border:0;border-radius:2px}
#fieldUi .unit b{font-size:14px}#fieldUi .unit .stats{font-size:11.5px;line-height:1.3}
@media (max-width:820px){#fieldUi .unit{width:290px;height:112px;padding:8px 12px 8px 34%}#fieldUi canvas{width:23.1%;height:62.7%}}</style>
<div class="unit"><canvas width="144" height="144"></canvas><div><b></b> <small class="side"></small><div class="hp"><i></i></div><small class="stats"></small></div></div>
`;
if (window.FieldHeight) document.body.append(ui);
/* v98.326 · ทดลองสนาม: this run came from the BG editor's test button — a small pill to go back to editing */
if (FQ.get('testplay') === '1') {
  const b = document.createElement('button'); b.type = 'button'; b.id = 'testBack'; b.textContent = '🧪 โหมดทดลองสนาม · ↩ กลับไปแก้สนาม';
  b.style.cssText = 'position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:100000;padding:6px 14px;border-radius:999px;border:1px solid #7fd08f;background:#1d3a28f2;color:#f4fff5;font:600 13px AgThai,system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px #0008';
  b.onclick = () => { let u = ''; try { u = sessionStorage.getItem('fe-test-return') || '' } catch (e) { } if (!u) { const q = new URLSearchParams(location.search); q.delete('testplay'); q.set('edit', '1'); u = location.pathname + '?' + q.toString() } location.href = u };
  document.body.append(b);
}
let hoverCell = null; cv.addEventListener('pointermove', e => { const w = world(e), c = inv(w.x, w.y); hoverCell = { u: Math.floor(c.u), v: Math.floor(c.v) } }); cv.addEventListener('pointerleave', () => hoverCell = null);
let panelAt = 0;
function panel(now) {
  if (now - panelAt < 150 || !window.FieldHeight) return;
  if (new URLSearchParams(location.search).get('edit') === '1') { ui.querySelectorAll('.cell,.unit').forEach(x => x.style.display = 'none'); return }   /* v98.311 · BG editor: no game hover chips */ panelAt = now;
  const st = window.TownBattle?.state?.(), box = ui.querySelector('.unit') || document.querySelector('#fbUnitSlot .unit'); if (!box) return;
  { const slot = document.getElementById('fbUnitSlot'); if (slot && box.parentNode !== slot) slot.append(box) }   /* v98.1079 · the unit panel lives inside the compact battle HUD */
  if (!st) { box.style.display = 'none'; return }
  const alive = st.units.filter(u => u.hp > 0), u = (hoverCell && alive.find(x => x.u === hoverCell.u && x.v === hoverCell.v)) || (st.turn === 'ally' && st.cur && alive.includes(st.cur) && st.cur) || (st.target && alive.find(x => x.id === st.target)) || alive.find(x => x.id === 'hero') || alive[0];
  /* v97.08 · the cell under the pointer: height and ground type */
  { let ci = ui.querySelector('.cell'); if (!ci) { ci = document.createElement('div'); ci.className = 'cell'; ui.append(ci) }
    const k = hoverCell && window.TownBattle?.cells?.()?.get(hoverCell.u + ',' + hoverCell.v), occ = hoverCell && alive.some(x => x.u === hoverCell.u && x.v === hoverCell.v);
    if (!k || occ) ci.style.display = 'none'; else { const L = FieldHeight.level(hoverCell.u, hoverCell.v), KN = { normal: 'พื้นปกติ', slow: 'เดินช้า (2 แต้ม)', cover: 'กำบัง · โดนตี −30%', blocked: 'เดินผ่านไม่ได้' };
      ci.style.display = 'block'; ci.textContent = `ช่อง ▲${Number.isInteger(L) ? L : L.toFixed(1)} · ${KN[k] || k}` } }
  if (!u) { box.style.display = 'none'; return }
  if (u.id === 'hero') { box.style.display = 'none'; return }   /* v98.1100 · the lead's own numbers are the HP / stamina bars right under (no second copy) */
  box.style.display = 'flex'; box.classList.toggle('foe', u.side === 'monster');
  const L = FieldHeight.level(u.u, u.v), stats = [u.atk > 0 && 'ATK ' + Math.round(u.atk), u.move != null && 'เดิน ' + u.move, u.range != null && 'ระยะ ' + u.range, u.guard && 'โล่ ' + u.guard, u.stun && 'แข็ง', u.fly && 'บิน'].filter(Boolean);
  box.querySelector('b').textContent = u.name || u.id; box.querySelector('.side').textContent = u.side === 'monster' ? (u.boss ? 'บอส' : 'ศัตรู') : u.id === 'hero' ? 'ตัวเอก' : 'เพื่อน';
  box.querySelector('.hp i').style.width = Math.max(0, Math.min(100, u.hp / (u.maxHp || u.hp) * 100)) + '%'; box.querySelector('.stats').textContent = `HP ${Math.ceil(u.hp)}/${u.maxHp} · ` + stats.join(' · ');
  /* live portrait: the unit cut out of the battle view itself */
  const pc = box.querySelector('canvas'), q = pc.getContext('2d'), p = project(u.vu, u.vv), dpr = devicePixelRatio, k = scale * zoom * dpr;
  const sx = ((p.x - WORLD_W / 2) * scale * zoom + W / 2 + pan.x) * dpr, sy = ((p.y - 82 - WORLD_H / 2) * scale * zoom + H / 2 + pan.y) * dpr, half = 46 * k;
  q.fillStyle = '#0b120f'; q.fillRect(0, 0, 144, 144); try { q.drawImage(cv, sx - half, sy - half, half * 2, half * 2, 0, 0, 144, 144) } catch (e) { }
  const vg = q.createRadialGradient(72, 72, 40, 72, 72, 100); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); q.fillStyle = vg; q.fillRect(0, 0, 144, 144);
}

/* ---------- frame ---------- */
const BLANK = '#1b2026';
function resize() { W = innerWidth; H = innerHeight; cv.width = Math.round(W * devicePixelRatio); cv.height = Math.round(H * devicePixelRatio); cv.style.width = W + 'px'; cv.style.height = H + 'px'; scale = Math.max(.7, Math.min(1.4, Math.min(W / 900, H / 620))) }
addEventListener('resize', resize); resize();
window.applyRenderScale = () => { cv.width = Math.round(W * devicePixelRatio); cv.height = Math.round(H * devicePixelRatio) };   /* v98.574 · js/perf-scale.js lowers the resolution when frames are slow (the fights had no such safety net) */
for (const ev of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart']) addEventListener(ev, e => { if (ev !== 'pointermove' || e.buttons) window.__fieldTouchAt = performance.now() }, { capture: true, passive: true });
/* one frame with the free camera: the 3D place · what lies on the ground · everything standing · the fighters and effects */
function frameLive(t) {
  const L = LIVE(), dpr = devicePixelRatio, k = dpr * scale * zoom; L.step(performance.now()); L.gl.scene();
  L.gl.stats.frames = (L.gl.stats.frames || 0) + 1;
  const lay = pic => { g.setTransform(dpr, 0, 0, dpr, pan.x * dpr, pan.y * dpr); g.imageSmoothingQuality = 'high'; g.drawImage(pic, 0, 0, W, H) }, world_ = () => g.setTransform(k, 0, 0, k, dpr * (W / 2 + pan.x) - WORLD_W / 2 * k, dpr * (H / 2 + pan.y) - WORLD_H / 2 * k);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = window.FieldR18?.fill || BLANK; g.fillRect(0, 0, cv.width, cv.height); lay(L.gl.picture());
  world_(); window.TownBattle?.draw?.(g, t, 'ground'); lay(L.gl.cover()); window.FieldImpact?.stand?.(g, t); world_(); window.TownBattle?.draw?.(g, t, 'rest');
  g.setTransform(1, 0, 0, 1, 0, 0); if (window.FieldDiorama) FieldDiorama.grade(g, cv.width, cv.height, FIELD.biome, FIELD.night); if (FIELD.night) { g.fillStyle = 'rgba(14,20,55,.16)'; g.fillRect(0, 0, cv.width, cv.height) }
  { const o = L.gl.overcast?.() || 0, a = L.gl.air?.(); if (o > .02) { g.fillStyle = `rgba(52,66,88,${(o * .10).toFixed(3)})`; g.fillRect(0, 0, cv.width, cv.height) } if (a) lay(a) }   /* v98.1679 · rain, snow and leaves in front of the fighters (js/field-live-air.js) */
  panel(t);
}
function frame(t) {
  OCC.frame++;
  requestAnimationFrame(frame);
  LIVE()?.gl?.pace?.(t);
  /* v98.1168 · while a battle-talk (Hilda before the pumpkin fight…) is open the arena is a still backdrop: it repaints at ~20 fps instead of every frame */
  if (window.BattleTalk?.busy?.() && t - (frame.talkT || 0) < 48) return; frame.talkT = t;
  /* v98.1169 · CALM VIEW: while it is the player's turn and nothing is moving (no walk, effect, floating number or camera move) the arena repaints at ~30 fps instead of 60+: the picture is the same, half the GPU / fill work
     (the big fight maps were raster-bound and dipped hard). Any click, key, wheel or drag gives the full rate back for half a second. */
  if (window.TownBattle?.calm?.() && t - (frame.calmT || 0) < 30 && performance.now() - (window.__fieldTouchAt || 0) > 500) return; frame.calmT = t;
  window.TownBattle?.pre?.();
  if (LIVE()) return frameLive(t);
  /* no 3D place (yet): players see the loading cover (js/only-3d.js). A test browser that did not ask for 3D gets this blank ground with the people and the HUD on it, never a drawn scene */
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = BLANK; g.fillRect(0, 0, cv.width, cv.height);
  const k = devicePixelRatio * scale * zoom; g.setTransform(k, 0, 0, k, devicePixelRatio * (W / 2 + pan.x) - WORLD_W / 2 * k, devicePixelRatio * (H / 2 + pan.y) - WORLD_H / 2 * k);
  window.TownBattle?.draw?.(g, t); panel(t);
}
requestAnimationFrame(frame);
