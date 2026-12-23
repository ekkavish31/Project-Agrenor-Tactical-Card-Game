/* v92.13 · battle-field.html — a light, code-drawn battle field for journeys on the world map (no village art to load).
   It plays host to js/town-battle.js by providing the few globals the village page normally gives it:
   cv, W, H, scale, zoom, pan, WORLD_W, WORLD_H, project(u,v), inv(x,y), world(e), locations, center(o), blockedBase(u,v), TownPaint.matsAt(points).
   The field is a (2R+1)² lattice square (R = ?r, default 7) (same lattice as the village) filled per biome with blocking props (trees, rocks, water, pillars),
   slow ground (mud, snow drifts, scree, sand) and cover (tall grass, reeds, bushes), plus a darker frame of scenery around it.
   ?biome=forest|grass|hills|swamp|snow|sand · ?night=1 · ?seed= · ?poi=den|mine|ruin (boss dressing)
   v94: the ground has height (js/terrain-height.js, levels 0–3 by biome: grass gentle, hills/snow steeper) drawn by js/terrain-height-art.js —
   the one terrain renderer for the 2.5D fields. project(u,v) lifts by the level under (u,v), so props and fighters stand on the ground;
   window.FieldHeight.level(u,v) feeds the battle rules (flat-battle.js levelAt). ?flat=1 turns heights off.
   v96.00 · FFT-style field: half-level heights (rule levels 0–4 in 0.5 steps, ramps and stairs), stone forts, rivers with bridges, broken walls,
   cells in front of a unit are redrawn over it (occlusion) and the hidden unit shows as a ghost, animated water, cast shadows and a colour grade,
   v97.01 · bigger field (R = 1.7 × ?r, up to 13 → 27×27), trees ×2 in size AND grid: a tree / pine / dead tree is a 2×2 block of blocked cells
   (c.big = {id, anchor, kind}; anchor = its smallest-u/v cell, drawn at the block centre) and there are far fewer of them (MIX.big = share of the field covered).
   the camera turns in quarter turns (Q / E or the ⟲ ⟳ buttons) and a unit panel (live portrait, HP, stats, height) sits bottom right. */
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
/* v98.316 · while the view turns, TURN = { th, pu, pv }: every position is rotated by the angle th about the pivot (old-view coords) before it is projected, so sprites orbit upright while the ground (a flat picture) is turned with the matching matrix */
let TURN = null;
/* the free 3D camera (js/field-live.js, ?cam=3d): while it is on, every point of the lattice is placed by it */
const LIVE = () => window.FieldLive?.on ? window.FieldLive : null, liveY = px => px / (TerrainHeight.LEVEL_PX * TerrainHeight.STEP) * window.FieldLive.LV;
/* v98.1100 · ART ROTATION follows the camera: when the turn animation passes 45° (the middle of the 90° turn) every view-dependent picture (unit facing, market stall variants) switches to the NEW view right then, while the ground goes on turning — it used to switch only after the animation ended, which looked like a late pop */
const effRot = () => LIVE() ? LIVE().quarter() : (TURN && Math.abs(TURN.th) >= Math.PI / 4 ? ROT + TURN.d + 4 : ROT) & 3;
function rv(u, v) { if (LIVE()) return LIVE().rot(u, v); const r = rotUV(u, v); if (!TURN) return r; const c = Math.cos(TURN.th), s = Math.sin(TURN.th), du = r.u - TURN.pu, dv = r.v - TURN.pv; return { u: TURN.pu + du * c - dv * s, v: TURN.pv + du * s + dv * c } }
/* a point z height units (TerrainHeight levels) above the flat lattice */
function projectZ(u, v, z) { if (LIVE()) return LIVE().pt(u, v, liveY(z * TerrainHeight.LEVEL_PX)); const p = projectFlat(u, v); return { x: p.x, y: p.y - z * TerrainHeight.LEVEL_PX } }
function projectFlat(u, v) { if (LIVE()) return LIVE().pt(u, v, 0); const r = rv(u, v); return { x: OXc + (r.u - r.v) * HWc, y: OYc + (r.u + r.v) * HHc } }
function invFlat(x, y) { if (LIVE()) return LIVE().pick(x, y); const a = (x - OXc) / HWc, b = (y - OYc) / HHc; return unrotUV((a + b) / 2, (b - a) / 2) }
/* depth for painter's order in view space (bigger = nearer the viewer) */
window.FieldDepth = (u, v) => { const r = rv(u, v); return r.u + r.v };
/* v98.284 · the same turned coordinates, and a prop's footprint in them (box rule of js/depth-style.js: in front when beyond the front edge on either axis) */
window.FieldRot = (u, v) => rv(u, v);
const propFp = (c, big) => { const s = big ? 2 : 1, a = rv(c.u, c.v), b = rv(c.u + s, c.v + s); return { u0: Math.min(a.u, b.u), u1: Math.max(a.u, b.u), v0: Math.min(a.v, b.v), v1: Math.max(a.v, b.v) } };
/* lifted by the ground height; between two walkable cells the lift eases across the edge so a walk up a step reads as a step, not a teleport */
function project(u, v) { if (LIVE()) return LIVE().pt(u, v, window.FieldHeight ? liveY(FieldHeight.liftAt(u, v)) : 0); const p = projectFlat(u, v); return window.FieldHeight ? { x: p.x, y: p.y - FieldHeight.liftAt(u, v) } : p }
function inv(x, y) { if (window.FieldHeight) { const c = FieldHeight.hit(x, y, window.TownBattle?.reach?.()); if (c) return { u: c.u + .5, v: c.v + .5 } } return invFlat(x, y) }
function world(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - W / 2 - pan.x) / (scale * zoom) + WORLD_W / 2, y: (e.clientY - r.top - H / 2 - pan.y) / (scale * zoom) + WORLD_H / 2 } }
const locations = [{ id: 'square', name: 'สนาม' }];
function center() { return { u: 0, v: 0 } }

/* ---------- field generation ---------- */
/* v98.492 · ?scene=<id> (js/set-pieces.js): a FIXED field — the map is drawn by hand, no random props, no random heights */
const SCENE = window.SetPieces && FQ.get('scene') ? window.SetPieces.get(FQ.get('scene')) : null;
const LAY = !SCENE && window.FieldR18Layout || null;   /* v98.1546 · a hand-laid R18 field (js/field-r18-layouts.js, trial: ?look=r18): its own size and cells, its ground and props photographed from a 3D scene (js/field-r18.js) */
const POI = FQ.get('poi') || SCENE?.poi || null;   /* v98.570 · a set-piece can dress its own ground (poi 'town' = cobbled street) */
const FIELD = (function () {
  const biome = ['forest', 'grass', 'hills', 'swamp', 'snow', 'sand'].includes(FQ.get('biome')) ? FQ.get('biome') : 'grass';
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
  const R = SCENE ? SCENE.R : LAY ? LAY.R : Math.max(6, Math.min(13, Math.round((+FQ.get('r') || 7) * 1.7))), cells = new Map(), key = (u, v) => u + ',' + v;
  const S = LAY ? LAY.S : Math.min(6, Math.round(R * .45)), OPEN = 2;   // where each side gathers (town-battle reads window.FieldGap = S)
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
  if (LAY) for (const c of cells.values()) { const t = LAY.cell(c.u, c.v); c.k = t.k; c.prop = t.prop; c.big = null }
  /* scenery beyond the field (never part of the fight) */
  const outer = [];
  for (let u = -R - 7; u <= R + 7; u++) for (let v = -R - 7; v <= R + 7; v++) { if (Math.abs(u) <= R && Math.abs(v) <= R) continue; const x = rnd(); outer.push({ u, v, prop: x < .12 ? MIX.props[Math.floor(rnd() * MIX.props.length)] : x < .20 ? 'tuft' : null, seed: rnd() }) }
  return { biome, R, S, cells, outer, MIX, rnd, key, night: FQ.get('night') === '1' || !!SCENE?.night };
})();
/* v95.19: repaint the ground once the painted terrain textures have loaded */
window.FieldDiorama?.ready?.().then(ok => { if (ok) groundCanvas = null });
window.FieldRepaint = () => { groundCanvas = null };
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
  if (SCENE) { for (let i = 0; i < n * n; i++) { const c = window.SetPieces.cell(SCENE, (i % n) - R, ((i / n) | 0) - R); map.levels[i] = (c.level || 0) * ST; if (map.ramp) map.ramp[i] = 0; if (map.stair) map.stair[i] = 0; if (map.water) map.water[i] = 0; if (map.mat) map.mat[i] = 0; map.flat[i] = c.level ? 0 : 1 } if (Array.isArray(SCENE.ground) && SCENE.ground.length === n * n) map.ground = SCENE.ground.slice(); if (Array.isArray(SCENE.water) && map.water) for (let i = 0; i < n * n; i++) if (SCENE.water[i]) map.water[i] = 1 }   /* v98.492 · fixed heights from the scene map · v98.1301 · + per-cell ground pictures / water (the Editor play-test's lab chunk) */
  if (poi === 'patch') { const bed = (lu, lv) => lu % 3 !== 2 && lu > 0 && lu < n - 1 && lv > 0 && lv < n - 1; for (let i = 0; i < n * n; i++) { map.levels[i] = 0; if (map.ramp) map.ramp[i] = 0; if (map.stair) map.stair[i] = 0; map.flat[i] = bed(i % n, (i / n) | 0) ? 1 : 0 } }   /* v98.332 · a dead-flat garden: soil beds (planting rows) between grass walkways, no random heights */
  map.origin = { u: -R, v: -R };                        // local lattice → field cells (−R … R)
  const cellAt = i => FIELD.cells.get(FIELD.key((i % n) - R, ((i / n) | 0) - R));
  if (window.FieldDiorama && !SCENE && !LAY) {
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
  function liftAt(u, v) {
    const cu = Math.floor(u), cv = Math.floor(v), L = sub(cu, cv), fu = u - cu - .5, fv = v - cv - .5;
    let y = T.surfaceAt(map, u, v) * PX;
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
    if (liveV !== LIVE().ver) { liveV = LIVE().ver; liveQ = []; for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) liveQ.push({ u, v, d: FieldDepth(u + .5, v + .5), quad: FieldCellQuad(u, v).q }); liveQ.sort((a, b) => b.d - a.d) }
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
  return { map, get view() { return view }, get meta() { return meta }, setView, hit, sub, level, liftAt, lift: (u, v) => sub(u, v) * PX, R, n, STEP: ST };
})();

function blockedBase(u, v) { const c = FIELD.cells.get(FIELD.key(Math.floor(u), Math.floor(v))); return !c || c.k === 'blocked' }
/* v96: points come from project(u+.5, v+.5); match them back to their own cell first (a tall cell in front would win a screen hit test) */
const TownPaint = { matsAt: pts => { const own = new Map(); for (const c of FIELD.cells.values()) { const p = project(c.u + .5, c.v + .5); own.set(Math.round(p.x) + ',' + Math.round(p.y), c) }
  return pts.map(p => { let c = own.get(Math.round(p.x) + ',' + Math.round(p.y)); if (!c) { const q = inv(p.x, p.y); c = FIELD.cells.get(FIELD.key(Math.floor(q.u), Math.floor(q.v))) } return !c ? null : c.k === 'slow' ? FIELD.MIX.slowMat : c.k === 'cover' ? FIELD.MIX.coverMat : null }) } };
/* water, walls and forts already read as obstacles: no red blocked tint over them */
window.FieldCellTint = (u, v, k, col) => { const F = window.FieldHeight; if (!F || k !== 'blocked') return col; if (window.FieldR18?.r19 && FieldR18.ready) return null;   /* v98.1558 · R19: a closed cell shows its own wall, rock or cliff */
  const i = (v + F.R) * F.n + u + F.R, M = F.map; return M.water?.[i] || M.mat?.[i] ? null : (() => { const c = FIELD.cells.get(FIELD.key(u, v)); return c && (c.prop || c.big) ? (window.FieldR18?.ready ? null : 'rgba(210,60,60,.14)') : col })() };

/* v98.618 · the ground picture is as big as the whole field (3742×2564 px) but is shown at ~½ size on screen: scaling it down every frame cost 20–30 ms (a slideshow on a weak GPU).
   Now a reduced copy (⅔ · ½ · ⅓ · ¼ — the smallest that is still ≥ the on-screen size) is made ONCE per zoom step and that is blitted instead. */
const lodMap = new WeakMap();
function drawGround(g, gc) {
  if (gc.fw) { g.imageSmoothingQuality = 'high'; g.drawImage(gc, gc.ox, gc.oy, gc.fw, gc.fh); return }   /* an R18 photograph has more pixels than the field, so a camera close-up stays sharp */
  const t = g.getTransform(), sc = Math.hypot(t.a, t.b); let ls = 1;
  if (sc < .72) ls = sc < .3 ? .34 : sc < .45 ? .5 : .75;   // never smaller than the screen size → no blur
  if (ls === 1) { g.drawImage(gc, gc.ox, gc.oy); return }
  let m = lodMap.get(gc); if (!m) lodMap.set(gc, m = new Map());
  let c = m.get(ls); if (!c) { c = document.createElement('canvas'); c.width = Math.max(1, Math.round(gc.width * ls)); c.height = Math.max(1, Math.round(gc.height * ls)); const q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(gc, 0, 0, c.width, c.height); m.set(ls, c) }
  g.drawImage(c, 0, 0, c.width, c.height, gc.ox, gc.oy, gc.width, gc.height);
}
/* ---------- painting ---------- */
const GROUND = { forest: ['#5f7a3e', '#6b8746', '#56703a'], grass: ['#7ea055', '#8cb062', '#729650'], hills: ['#a39168', '#b09e74', '#958560'], swamp: ['#55654a', '#5f7052', '#4b5a41'], snow: ['#dfe7ef', '#eef3f8', '#ced9e3'], sand: ['#d6c08c', '#e0cc99', '#c9b47f'] };
const SLOWC = { mud: ['#6b5236', '#7a5f3f'], snow: ['#f7fbff', '#e6eef6'], sand: ['#c9a96a', '#d8ba7c'] }, COVERC = { forest: '#3f6a2e', grass: '#5c8f3a', hills: '#6f7f3e', swamp: '#4f6a3a', snow: '#6f8a6a', sand: '#9a9a50' };
let groundCanvas = null;
function diamond(ctx, u, v, pad = 0) { const L = window.FieldHeight ? FieldHeight.lift(u, v) : 0, P = (x, y) => { const q = projectFlat(x, y); return { x: q.x, y: q.y - L } }, a = P(u, v), b = P(u + 1, v), c = P(u + 1, v + 1), d = P(u, v + 1); ctx.beginPath(); ctx.moveTo(a.x, a.y - pad); ctx.lineTo(b.x + pad, b.y); ctx.lineTo(c.x, c.y + pad); ctx.lineTo(d.x - pad, d.y); ctx.closePath() }
function paintGround() {
  if (window.FieldR18?.ready) { const p = FieldR18.ground(ROT); if (p) { groundCanvas = p; p.ox = OXc - FieldR18.GX; p.oy = OYc + HHc - FieldR18.GY; p.fw = 2 * FieldR18.GX; p.fh = 2 * FieldR18.GY; return } FieldR18.want(ROT) }
  const F = FIELD, ext = F.R + 8, cs = [project(-ext, ext), project(ext, -ext), project(-ext, -ext), project(ext, ext)];   // v96: any camera turn
  const x0 = Math.floor(Math.min(...cs.map(p => p.x))) - 40, x1 = Math.ceil(Math.max(...cs.map(p => p.x))) + 40, y0 = Math.floor(Math.min(...cs.map(p => p.y))) - 140, y1 = Math.ceil(Math.max(...cs.map(p => p.y))) + 40;
  groundCanvas = document.createElement('canvas'); groundCanvas.width = x1 - x0; groundCanvas.height = y1 - y0; groundCanvas.ox = x0; groundCanvas.oy = y0;
  const t = groundCanvas.getContext('2d'); t.translate(-x0, -y0);
  const pal = GROUND[F.biome];
  if (window.FieldHeight && window.FieldDiorama) {   /* v95.18 · the field as a floating diorama */
    FieldDiorama.ramp?.(window.__rampStyle || window.BgField?.current?.rampStyle || (() => { try { return localStorage.getItem('project-a-ramp') } catch (e) { } })() || 'auto');
    FieldDiorama.paint(t, FieldHeight.view, { biome: F.biome, poi: POI });
    /* v97.01: slow ground (mud / snow drift / sand) is the painted ground texture; the old colour + dabs only while it loads */
    const SLOWTEX = { mud: 'mud', snow: 'snowd', sand: 'sandc' }[F.MIX.slowMat];
    for (const c of F.cells.values()) if (c.k === 'slow') { const col = SLOWC[F.MIX.slowMat], pat = FieldDiorama.pattern(t, SLOWTEX, FieldHeight.lift(c.u, c.v) / TerrainHeight.LEVEL_PX); diamond(t, c.u, c.v, -2);
      if (pat) { t.globalAlpha = .92; t.fillStyle = pat; t.fill(); t.globalAlpha = 1; t.strokeStyle = 'rgba(0,0,0,.25)'; t.lineWidth = 1; t.stroke(); continue }
      t.globalAlpha = .7; t.fillStyle = col[0]; t.fill(); t.globalAlpha = 1; const p = project(c.u + .5, c.v + .5); for (let i = 0; i < 4; i++) { t.fillStyle = col[1]; t.beginPath(); t.ellipse(p.x + (F.rnd() - .5) * 30, p.y + (F.rnd() - .5) * 12, 4 + F.rnd() * 5, 2 + F.rnd() * 2, 0, 0, 7); t.fill() } }
    return;
  }
  t.fillStyle = pal[0]; t.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let i = 0; i < 2600; i++) { const x = x0 + F.rnd() * (x1 - x0), y = y0 + F.rnd() * (y1 - y0); t.fillStyle = pal[1 + (i & 1)]; t.globalAlpha = .5; t.beginPath(); t.ellipse(x, y, 4 + F.rnd() * 10, 2 + F.rnd() * 5, 0, 0, 7); t.fill() }
  t.globalAlpha = 1;
  /* v94: the raised ground (terraces, earth lips, rock cliffs) — one renderer for every outdoor field */
  if (window.FieldHeight) {
    const M = FieldHeight.map, base = pal[0], sh = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = x => Math.max(0, Math.min(255, Math.round(x * k))).toString(16).padStart(2, '0'); return '#' + c(n >> 16) + c(n >> 8 & 255) + c(n & 255) };
    const rock = F.biome === 'snow' ? TerrainHeightArt.PALETTES.snow : F.biome === 'sand' ? TerrainHeightArt.PALETTES.sand : TerrainHeightArt.PALETTES.rock;
    const palette = { top: [0, 1, 2, 3].map(l => sh(base, 1 + .07 * l)), lip: F.biome === 'snow' ? '#a8b6c2' : '#7a5f3e', cliff: rock.cliff, line: 'rgba(0,0,0,.13)' };
    const pools = new Uint8Array(M.w * M.h); for (const c of F.cells.values()) if (c.prop === 'pool') pools[(c.v - M.origin.v) * M.w + (c.u - M.origin.u)] = 1;
    const vary = new Array(M.w * M.h).fill(0).map(() => .95 + F.rnd() * .08);
    TerrainHeightArt.draw(t, { ...M, blocked: pools }, { palette, grid: true, tint: i => sh(palette.top[Math.min(3, M.levels[i] >> 1)], vary[i]) });
  }
  for (const c of F.cells.values()) {
    if (c.k === 'slow') { const col = SLOWC[F.MIX.slowMat]; diamond(t, c.u, c.v, 3); t.fillStyle = col[0]; t.fill(); const p = project(c.u + .5, c.v + .5); for (let i = 0; i < 5; i++) { t.fillStyle = col[1]; t.beginPath(); t.ellipse(p.x + (F.rnd() - .5) * 34, p.y + (F.rnd() - .5) * 14, 5 + F.rnd() * 6, 2 + F.rnd() * 3, 0, 0, 7); t.fill() } if (F.MIX.slowMat === 'mud') { t.strokeStyle = 'rgba(30,20,10,.35)'; t.lineWidth = 1; t.beginPath(); t.ellipse(p.x, p.y, 12, 4, 0, 0, 7); t.stroke() } }
  }
  /* soft shading toward the edge of the field */
  const cpt = project(.5, .5), rg = t.createRadialGradient(cpt.x, cpt.y, 160, cpt.x, cpt.y, 700); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(0,0,0,.45)'); t.fillStyle = rg; t.fillRect(x0, y0, x1 - x0, y1 - y0);
}
/* v97.01 · props use the painted art already in the repo (village nature set + old tactics props), a variant per cell seed;
   cactus and dead trees have no picture yet, so they (and any picture still loading) fall back to the code drawing below.
   [file, size in world px, 'h' = height or 'w' = width] */
const PA = 'assets/', PROP_ART = {
  tuft: { _: [['tactics/props/wildflower-tuft', 36, 'w']] },
  /* trees are ×2 (v97.01): a 2×2-cell block each */
  tree: { forest: [['tactics/tree', 248, 'h'], ['village-town/nature/broadleaf', 248, 'h'], ['village-town/nature/old-oak', 240, 'h'], ['village-town/nature/tree-round', 208, 'h'], ['village-town/nature/w1-oak-tree', 248, 'h']],
    _: [['tactics/tree', 256, 'h'], ['village-town/nature/broadleaf', 256, 'h'], ['village-town/nature/tree-round', 216, 'h'], ['village-town/nature/tree-round-2', 200, 'h'], ['village-town/nature/tree-blossom', 236, 'h'], ['village-town/nature/w1-autumn-tree', 236, 'h']] },
  pine: { snow: [['village-town/edge/snow-pine-m', 264, 'h'], ['village-town/edge/snow-pine-l', 280, 'h'], ['village-town/nature/w1-snow-pine', 272, 'h']], _: [['tactics/props/pine', 280, 'h'], ['village-town/nature/tree-conifer', 256, 'h'], ['village-town/nature/w1-fir-tree', 268, 'h']] },
  rock: { snow: [['village-town/edge/snow-rock-m', 54, 'w'], ['village-town/edge/snow-rock-s', 44, 'w']], hills: [['tactics/rock', 54, 'w'], ['tactics/props/standstone', 64, 'h'], ['village-town/nature/rock-cluster', 56, 'w']],
    sand: [['tactics/rock', 52, 'w'], ['tactics/props/standstone', 62, 'h']], forest: [['tactics/props/mossrock', 54, 'w'], ['village-town/nature/rock-cluster', 56, 'w'], ['tactics/decor/mushrooms', 46, 'w'], ['tactics/props/log', 56, 'w'], ['tactics/stump', 46, 'w']],
    swamp: [['tactics/props/mossrock', 52, 'w'], ['village-town/edge/coast-rocks-s', 56, 'w'], ['tactics/props/log', 54, 'w'], ['tactics/stump', 44, 'w']], _: [['tactics/rock', 52, 'w'], ['tactics/props/mossrock', 52, 'w'], ['village-town/nature/rock-cluster', 56, 'w']] },
  boulder: { snow: [['village-town/edge/snow-rock-l', 66, 'w']], _: [['tactics/rock', 64, 'w'], ['tactics/props/mossrock', 64, 'w']] },
  bush: { snow: [['village-town/edge/frozen-bush', 46, 'w']], _: [['village-town/nature/bush-small', 46, 'w'], ['tactics/props/bush', 52, 'w'], ['village-town/nature/w1-bush-flowers', 54, 'w']] },
  pillar: { _: [['tactics/props/b1-ruined-pillar', 124, 'h'], ['tactics/pillar', 112, 'h']] },
  wagon: { _: [['tactics/props/b1-wrecked-wagon', 190, 'w']] }, fallentree: { _: [['tactics/props/b1-fallen-tree', 200, 'w']] }, brokenwall: { _: [['tactics/props/b1-broken-wall', 190, 'w']] },
  tent: { _: [['tactics/props/b1-tent-ruin', 84, 'w']] }, bones: { _: [['tactics/props/b1-bone-pile', 80, 'w']] }, iceblock: { _: [['tactics/props/b1-ice-block', 70, 'w']] }, barricade: { _: [['tactics/props/b1-barricade', 82, 'w']] },
  deadtree: { _: [['village-town/nature/w1-dead-tree', 236, 'h'], ['village-town/nature/w1-swamp-willow', 236, 'h'], ['tactics/props/deadtree', 208, 'h']] },
  /* v98.562 · the pumpkin garden (poi=patch) now uses the real pictures: pumpkin plants (assets/crops), hay bale, picket fence piece, scarecrow */
  pumpkinPlant: { _: [['crops/pumpkin-4', 74, 'w'], ['crops/pumpkin-3', 68, 'w'], ['crops/pumpkin-4', 70, 'w']] }, hay: { _: [['village-town/decor/hay', 54, 'w']] }, fence: { _: [['village-town/decor/fence-picket', 62, 'w']] }, scarecrow: { _: [['scarecrow', 104, 'h']] },
  /* v98.570 · town dressing for the street scenes (set-pieces TILE letters H S T k r z c L w V B F) — the village's own pictures */
  house: { _: [['village-town/inn', 176, 'w'], ['village-town/shop', 176, 'w'], ['village-town/healer', 176, 'w']] },
  stallR: { _: [['village-town/decor/market-stall-red', 104, 'w']] }, stallB: { _: [['village-town/decor/market-stall-blue', 104, 'w']] }, crates: { _: [['interior/crate-stack', 58, 'w']] },
  barrel: { _: [['interior/keg', 44, 'w'], ['village-town/decor/v1-rain-barrel', 42, 'w']] }, sacks: { _: [['interior/sack-pile', 56, 'w']] }, cart: { _: [['village-town/decor/cart', 90, 'w']] },
  lamp: { _: [['village-town/decor/lamp-post', 25, 'w']] }, well: { _: [['village-town/decor/well', 66, 'w']] }, vegstand: { _: [['village-town/decor/v1-veg-stand', 86, 'w']] },
  bench: { _: [['village-town/decor/bench', 66, 'w']] }, flowerbox: { _: [['village-town/decor/flower-box', 56, 'w']] },
  cactus: { _: [['tactics/props/b1-cactus', 84, 'h'], ['tactics/props/cactus', 72, 'h']] }   // deadtree / cactus pictures are planned (docs/ART-TODO.md): code drawing until they exist
};
const PIMG = {};
function propImg(f) {
  let im = PIMG[f]; if (im) return im.ok ? im : null;
  im = PIMG[f] = new Image(); im.onload = () => {   /* the picture's base = lowest opaque row, so it stands on the cell centre */
    try { const c = document.createElement('canvas'), w = c.width = 64, h = c.height = Math.max(8, Math.round(64 * im.naturalHeight / im.naturalWidth)), q = c.getContext('2d'); q.drawImage(im, 0, 0, w, h); const d = q.getImageData(0, 0, w, h).data; let b = h - 1; for (; b > 0; b--) { let hit = false; for (let x = 0; x < w; x++) if (d[(b * w + x) * 4 + 3] > 40) { hit = true; break } if (hit) break } im.base = (b + 1) / h } catch (e) { im.base = .97 }
    im.ok = true }; im.src = PA + f + '.webp'; return null;
}
function propSpec(kind, s) { const set = PROP_ART[kind]; if (!set) return null; const list = set[FIELD.biome] || set._, sp = list[Math.floor(s * 997) % list.length] || null; if (!sp) return null; const r = window.AssetSize?.get(PA + sp[0] + '.webp'); return r ? [sp[0], Math.round(r * AssetSize.heroPx('battle')), sp[2]] : sp }   /* v98.576 · a picture's own size next to the hero (js/asset-size.js) wins over the table */
/* v98.1090 · stable world-facing stalls: SW/NE art; SE/NW are horizontal mirrors.
   rotUV maps SW → NW → NE → SE. Preserve each seed's original facing at ROT=0. */
function marketStallView(kind, seed, rotation = effRot()) {
  if (kind !== 'stallR' && kind !== 'stallB') return null;
  const mirrored = seed * 1000 % 2 < 1, direction = (((rotation % 4) + 4) % 4 + (mirrored ? 3 : 0)) % 4;
  const rear = direction === 1 || direction === 2;
  return { file: 'village-town/decor/market-stall-' + (kind === 'stallR' ? 'red' : 'blue') + (rear ? '-ne' : ''), flip: direction === 1 || direction === 3, rear };
}
// Warm both views together; late rear downloads keep the existing front as a fallback.
for (const color of ['red', 'blue']) for (const side of ['', '-ne']) propImg('village-town/decor/market-stall-' + color + side);
/* drawn size of a prop (for depth and occlusion boxes) */
/* v98.1546 · R18: the photograph of the thing on cell c, or null (2D picture) */
window.FieldR18Rot = () => ROT;
const r18Pic = c => window.FieldR18?.ready && c ? FieldR18.sprite(c, effRot()) : null;
function r18Draw(ctx, p, sp, t, s) { ctx.save(); ctx.translate(p.x, p.y); if (sp.sway) ctx.transform(1, 0, Math.sin(t * .0012 + s * 9) * .009 * sp.sway, 1, 0, 0); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(sp.pic, sp.dx, sp.dy, sp.w, sp.h); ctx.restore() }
function propBox(kind, s, big) { const b = propBox0(kind, s, big); return { w: b.w * AK, h: b.h * AK } }
window.FieldPropBox = propBox;   /* v98.1437 · read by the footprint check (S3) and tests */
const CODE_BOX = { pumpkinPlant: { w: 58, h: 46 }, hay: { w: 58, h: 44 }, fence: { w: 60, h: 46 }, scarecrow: { w: 46, h: 96 } };   /* v98.332 · code-drawn garden props */
function propBox0(kind, s, big) { const sp = propSpec(kind, s), im = sp && propImg(sp[0]); if (CODE_BOX[kind]) return CODE_BOX[kind]; if (!im) return big ? { w: 104, h: 190 } : { w: 52, h: 95 }; const ar = im.naturalWidth / im.naturalHeight; return sp[2] === 'h' ? { w: sp[1] * ar, h: sp[1] } : { w: sp[1], h: sp[1] / ar } }
/* props are drawn every frame so they can sway; painter's order by view depth together with the units */
function prop(ctx, kind, u, v, s, now, big) {
  const sp = propSpec(kind, s), facing = marketStallView(kind, s), front = sp && propImg(sp[0]), im = facing ? (propImg(facing.file) || front) : front, c = big ? .5 : 0, p = project(u + .5 + c, v + .5 + c), sw = Math.sin(now * .0012 + s * 9) * 1.5;
  if (im) {
    const b = propBox(kind, s, big), tall = !facing && b.h > 90, flip = facing ? facing.flip : s * 1000 % 2 < 1, rx = big ? Math.min(78, b.w * .3) : Math.min(30, b.w * .42);
    /* v98.325 · no ground shadow under props: it made trees, logs and barricades look like they float */
    ctx.save(); ctx.translate(p.x, p.y + 3); if (tall) ctx.transform(1, 0, sw * (big ? .003 : .006), 1, 0, 0); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(im, -b.w / 2, -b.h * (front?.base || im.base), b.w, b.h); ctx.restore(); return;
  }
  if (big) { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(2, 2); ctx.translate(-p.x, -p.y); propCode(ctx, kind, u, v, s, now, p, sw); ctx.restore(); return }
  propCode(ctx, kind, u, v, s, now, p, sw);
}
/* the code drawings (no picture yet, or still loading) */
function propCode(ctx, kind, u, v, s, now, p, sw) {
  if (['wagon', 'fallentree', 'brokenwall'].includes(kind)) kind = 'boulder'; else if (['tent', 'bones', 'iceblock', 'barricade'].includes(kind)) kind = 'rock';
  const shadow = () => { };   /* v98.325 · props have no ground shadow */
  if (kind === 'tree' || kind === 'pine' || kind === 'deadtree') {
    const h = 64 + s * 26; shadow(20, 8);
    ctx.fillStyle = '#5a3d22'; ctx.fillRect(p.x - 3, p.y - h * .35, 6, h * .37);
    if (kind === 'deadtree') { ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(p.x, p.y - h * .3); ctx.lineTo(p.x + sw, p.y - h * .85); ctx.moveTo(p.x, p.y - h * .55); ctx.lineTo(p.x - 14, p.y - h * .75); ctx.moveTo(p.x + sw * .5, p.y - h * .65); ctx.lineTo(p.x + 12, p.y - h * .8); ctx.stroke(); return }
    const snow = kind === 'pine' && FIELD.biome === 'snow', tiers = kind === 'pine' ? 3 : 0;
    if (tiers) for (let k = 0; k < 3; k++) { const y = p.y - h * (.3 + k * .22), w = 22 - k * 5; ctx.fillStyle = k % 2 ? '#2f5a36' : '#3a6b40'; ctx.beginPath(); ctx.moveTo(p.x + sw * (k + 1) * .4, y - h * .3); ctx.lineTo(p.x + w, y); ctx.lineTo(p.x - w, y); ctx.closePath(); ctx.fill(); if (snow) { ctx.fillStyle = '#f2f6fa'; ctx.beginPath(); ctx.moveTo(p.x + sw * (k + 1) * .4, y - h * .3); ctx.lineTo(p.x + w * .45, y - h * .14); ctx.lineTo(p.x - w * .45, y - h * .14); ctx.closePath(); ctx.fill() } }
    else { for (const [dx, dy, r, c] of [[-10, -.62, 17, '#3d6b30'], [10, -.66, 16, '#467a36'], [0, -.82, 19, '#4f8a3c'], [-4, -.7, 12, '#5c9a46']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(p.x + dx + sw, p.y + h * dy, r, 0, 7); ctx.fill() } ctx.fillStyle = 'rgba(255,255,200,.12)'; ctx.beginPath(); ctx.arc(p.x - 6 + sw, p.y - h * .88, 9, 0, 7); ctx.fill() }
  } else if (kind === 'rock' || kind === 'boulder') {
    const r = kind === 'boulder' ? 22 : 15; shadow(r, r * .4);
    ctx.fillStyle = '#8a857c'; ctx.beginPath(); ctx.moveTo(p.x - r, p.y); ctx.lineTo(p.x - r * .6, p.y - r * 1.1); ctx.lineTo(p.x + r * .2, p.y - r * 1.4); ctx.lineTo(p.x + r, p.y - r * .5); ctx.lineTo(p.x + r * .8, p.y + 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6d6961'; ctx.beginPath(); ctx.moveTo(p.x + r * .2, p.y - r * 1.4); ctx.lineTo(p.x + r, p.y - r * .5); ctx.lineTo(p.x + r * .8, p.y + 2); ctx.lineTo(p.x + r * .1, p.y); ctx.closePath(); ctx.fill();
    if (FIELD.biome === 'snow') { ctx.fillStyle = '#f4f8fb'; ctx.beginPath(); ctx.ellipse(p.x - r * .2, p.y - r * 1.15, r * .45, r * .18, -.3, 0, 7); ctx.fill() }
  } else if (kind === 'bush') { shadow(16, 6); for (const [dx, dy, r] of [[-8, -8, 10], [8, -9, 10], [0, -14, 11]]) { ctx.fillStyle = '#4e7f36'; ctx.beginPath(); ctx.arc(p.x + dx + sw * .5, p.y + dy, r, 0, 7); ctx.fill() } }
  else if (kind === 'cactus') { shadow(10, 4); ctx.fillStyle = '#5c8a46'; ctx.fillRect(p.x - 5, p.y - 40, 10, 40); ctx.fillRect(p.x - 15, p.y - 28, 6, 14); ctx.fillRect(p.x + 9, p.y - 32, 6, 16) }
  else if (kind === 'pool') { diamond(ctx, u, v, -4); const gr = ctx.createLinearGradient(p.x - 28, p.y - 14, p.x + 28, p.y + 14); gr.addColorStop(0, '#2f5866'); gr.addColorStop(1, '#3f6f7c'); ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = `rgba(200,235,255,${.25 + .15 * Math.sin(now * .002 + s * 7)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(p.x + sw * 2, p.y, 10, 3, 0, 0, 7); ctx.stroke() }
  else if (kind === 'pillar') { shadow(14, 6); ctx.fillStyle = '#bdb5a5'; ctx.fillRect(p.x - 9, p.y - 70, 18, 70); ctx.fillStyle = '#a39b8b'; ctx.fillRect(p.x + 2, p.y - 70, 7, 70); ctx.fillStyle = '#cfc7b7'; ctx.fillRect(p.x - 13, p.y - 76, 26, 8); ctx.fillStyle = 'rgba(70,100,60,.6)'; ctx.fillRect(p.x - 9, p.y - 30, 6, 30) }
  else if (kind === 'pumpkinPlant') {   /* v98.332 · a fat pumpkin on its vine with big leaves */
    const k = 0.9 + s * .25, cx = p.x, cy = p.y;
    ctx.strokeStyle = '#3f6a2a'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 24 * k, cy + 2); ctx.quadraticCurveTo(cx - 8, cy - 6 + sw * .3, cx + 4, cy - 10 * k); ctx.stroke();
    for (const [dx, dy, r, a] of [[-22, -3, 9, -.4], [22, -4, 10, .5], [-6, -20, 8, -.8], [10, -22, 8, .6]]) { ctx.fillStyle = '#4c8434'; ctx.save(); ctx.translate(cx + dx * k + sw * .4, cy + dy * k); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, r * 1.2, r * .8, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#356a24'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke(); ctx.restore() }
    const R2 = 17 * k; ctx.fillStyle = '#d8741c'; ctx.beginPath(); ctx.ellipse(cx, cy - R2 * .72, R2, R2 * .78, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#b25a10'; ctx.lineWidth = 1.6; for (const f of [-.55, -.18, .18, .55]) { ctx.beginPath(); ctx.ellipse(cx, cy - R2 * .72, R2 * Math.abs(f) + 1, R2 * .78, 0, -1.4, 1.4); ctx.stroke() }
    ctx.fillStyle = 'rgba(255,230,160,.35)'; ctx.beginPath(); ctx.ellipse(cx - R2 * .35, cy - R2 * 1.05, R2 * .28, R2 * .16, -.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a7a2a'; ctx.fillRect(cx - 2, cy - R2 * 1.62, 4, 7)
  } else if (kind === 'hay') {   /* hay bale */
    const w = 24; ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.ellipse(p.x, p.y - 8, w, 14, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#dcb95e'; ctx.fillRect(p.x - w, p.y - 22, w * 2, 16); ctx.beginPath(); ctx.ellipse(p.x, p.y - 22, w, 11, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a6a26'; ctx.lineWidth = 1.5; for (const dx of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(p.x + dx, p.y - 30); ctx.lineTo(p.x + dx, p.y - 6); ctx.stroke() }
  } else if (kind === 'fence') {   /* wooden fence: two posts and two rails */
    ctx.fillStyle = '#7a5530'; ctx.fillRect(p.x - 26, p.y - 40, 6, 42); ctx.fillRect(p.x + 20, p.y - 40, 6, 42); ctx.fillStyle = '#946a3c'; ctx.fillRect(p.x - 26, p.y - 34, 52, 5); ctx.fillRect(p.x - 26, p.y - 18, 52, 5);
    ctx.fillStyle = '#5c3f22'; ctx.fillRect(p.x - 26, p.y - 29, 52, 2); ctx.fillRect(p.x - 26, p.y - 13, 52, 2)
  } else if (kind === 'scarecrow') {
    ctx.strokeStyle = '#6a4a28'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 62); ctx.moveTo(p.x - 24, p.y - 46); ctx.lineTo(p.x + 24, p.y - 46); ctx.stroke();
    ctx.fillStyle = '#9a4a3a'; ctx.beginPath(); ctx.moveTo(p.x - 12, p.y - 48); ctx.lineTo(p.x + 12, p.y - 48); ctx.lineTo(p.x + 8, p.y - 22 + sw * .3); ctx.lineTo(p.x - 8, p.y - 22 + sw * .3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e0c488'; ctx.beginPath(); ctx.arc(p.x, p.y - 62, 8, 0, 7); ctx.fill(); ctx.fillStyle = '#5a3a1c'; ctx.fillRect(p.x - 12, p.y - 70, 24, 4); ctx.fillRect(p.x - 7, p.y - 78, 14, 9);
    ctx.fillStyle = '#2a1a0a'; ctx.fillRect(p.x - 4, p.y - 64, 2, 2); ctx.fillRect(p.x + 2, p.y - 64, 2, 2)
  }
  else if (kind === 'tuft') { ctx.strokeStyle = 'rgba(40,70,30,.55)'; ctx.lineWidth = 1.5; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(p.x + i * 4, p.y); ctx.lineTo(p.x + i * 5 + sw, p.y - 8); ctx.stroke() } }
}
/* tall grass / reeds in front of whoever stands there: painted clumps (v97.01), the old blades only while the picture loads */
const COVER_ART = { forest: [['tactics/decor/fern', 62], ['tactics/ground/tallgrass', 64]], grass: [['tactics/ground/tallgrass', 64], ['village-town/nature/tall-grass', 58]], hills: [['tactics/ground/tallgrass', 60]],
  swamp: [['tactics/ground/tallgrass', 62], ['tactics/decor/fern', 56]], snow: [['terrain/decal/grass-tufts', 58]], sand: [['tactics/ground/tallgrass', 56]] };
function cover(ctx, c, now) {
  const p = project(c.u + .5, c.v + .5), set = COVER_ART[FIELD.biome] || COVER_ART.grass, sp = set[Math.floor(c.seed * 997) % set.length], im = propImg(sp[0]);
  if (im) {
    const w = sp[1] * AK * (.9 + (c.seed * 13 % 1) * .25), h = w * im.naturalHeight / im.naturalWidth, sway = Math.sin(now * .002 + c.seed * 9) * .05;
    ctx.save(); ctx.translate(p.x + (c.seed * 7 % 1 - .5) * 8, p.y + 5); ctx.transform(1, 0, sway, 1, 0, 0); if (c.seed * 31 % 1 < .5) ctx.scale(-1, 1);
    ctx.drawImage(im, -w / 2, -h * (im.base || .97), w, h); ctx.restore(); return;
  }
  const col = COVERC[FIELD.biome];
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const x = p.x - 20 + i * 5 + (c.seed * 7 % 3), sw = Math.sin(now * .002 + i + c.seed * 6) * 2.5, h = 12 + ((i * 7 + c.seed * 13) % 7); ctx.beginPath(); ctx.moveTo(x, p.y + 6 - Math.abs(i - 4) * 1.2); ctx.quadraticCurveTo(x + sw * .5, p.y - h * .5, x + sw, p.y - h); ctx.stroke() }
}

/* ---------- v96 · water shimmer, occlusion, camera turns, unit panel ---------- */
function waterFx(ctx, now) {
  const F = window.FieldHeight; if (!F || !window.FieldDiorama) return; const V = F.view, n = F.n;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const m of F.meta) {
    if (!m.water) continue; const hi = [[1, 0], [0, 1], [1, 1]].some(([da, db]) => { const a = m.a + da, b = m.b + db; return a < n && b < n && !V.water[b * n + a] && V.levels[b * n + a] > V.levels[m.i] });
    const c = { x: (m.quad[0].x + m.quad[2].x) / 2, y: (m.quad[0].y + m.quad[2].y) / 2 }, s = (m.i * 9301 + 49297) % 233280 / 233280;
    for (let k = 0; k < 3; k++) { const ph = now * .0016 + s * 6.3 + k * 2.1, a = (Math.sin(ph) + 1) / 2; if (hi && k) continue;
      const x = c.x + Math.sin(s * 40 + k * 3) * 12 + Math.sin(now * .0005 + k) * 3, y = c.y + Math.cos(s * 30 + k * 5) * 4 - (hi ? 4 : 0);
      ctx.strokeStyle = `rgba(210,240,255,${.12 + a * .4})`; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x - 4 - a * 3, y); ctx.lineTo(x + 4 + a * 3, y); ctx.stroke();
      if (a > .92) { ctx.fillStyle = `rgba(255,255,255,${(a - .92) * 10})`; ctx.fillRect(x - 1, y - 1, 2, 2) } }
  }
  ctx.restore();
}
/* a logical cell's outline on its (possibly sloped) top, for town-battle's highlights */
/* v98.1401 · the 4 screen corners of a cell on its real (sloped) surface + whether it is sloped — the white corner marks follow the slope with this */
window.FieldCellQuad = window.FieldHeight ? (u, v) => { const F = FieldHeight, i = (v + F.R) * F.n + u + F.R, c = i >= 0 && i < F.n * F.n && u >= -F.R && u <= F.R ? TerrainHeight.corners(F.map, i) : [0, 0, 0, 0], P = projectZ;
  return { q: [P(u, v, c[0]), P(u + 1, v, c[1]), P(u + 1, v + 1, c[2]), P(u, v + 1, c[3])], sloped: !(c[0] === c[1] && c[1] === c[2] && c[2] === c[3]) } } : null;
window.FieldCellPoly = window.FieldHeight ? (g, u, v) => { const F = FieldHeight, i = (v + F.R) * F.n + u + F.R, c = i >= 0 && i < F.n * F.n && u >= -F.R && u <= F.R ? TerrainHeight.corners(F.map, i) : [0, 0, 0, 0];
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
/* entities that can hide behind higher cells in front of them: units (from town-battle) and standing props */
function occluders(ents) {
  const F = window.FieldHeight, out = []; if (!F || !window.FieldDiorama) return out;
  if (window.FieldR18?.ready && FieldR18.r19) {   /* v98.1558 · R19: the cliff in front of a fighter is cut from the photograph */
    const rot = effRot(), X = OXc, Y = OYc + HHc; if (TURN) return out;
    for (const e of ents) if (e.unit) for (const m of F.meta) { if (m.d <= e.d + .02 || m.x1 < e.x0 || m.x0 > e.x1 || m.top > e.foot - 3) continue; let a = m.a, b = m.b; for (let t = 0; t < rot; t++) { const na = b; b = F.n - 1 - a; a = na }
      const q = FieldR18.tile(a - F.R, b - F.R, rot); if (!q) continue; const put = ctx => ctx.drawImage(q.pic, X + q.x, Y + q.y, q.w, q.h); e.unit._occT = true; (e.unit._occTiles ||= []).push(put); out.push({ d: m.d, y: m.top, draw: ctx => { ctx.save(); ctx.beginPath(); ctx.rect(e.x0, e.y0, e.x1 - e.x0, e.foot + 8 - e.y0); ctx.clip(); put(ctx); ctx.restore() } }) }
    return out;
  }
  for (const e of ents) for (const m of F.meta) {
    if (m.water || m.d <= e.d + .02 || m.x1 < e.x0 || m.x0 > e.x1 || m.top > e.foot - 3) continue;
    if (e.unit) { e.unit._occT = true; (e.unit._occTiles ||= []).push(ctx => { const t = FieldDiorama.tile(F.view, m.i); if (t) ctx.drawImage(t.canvas, t.x, t.y) }) }   /* v98.1439 · §61 D2: the ground pieces in front of the unit, for its see-through silhouette (js/battle-ghost-gl.js) */
    out.push({ d: m.d, y: m.top, draw: ctx => { const t = FieldDiorama.tile(F.view, m.i); if (!t) return; ctx.save(); ctx.beginPath(); ctx.rect(e.x0, e.y0, e.x1 - e.x0, e.foot + 8 - e.y0); ctx.clip(); ctx.drawImage(t.canvas, t.x, t.y); ctx.restore() } });
  }
  return out;
}
/* v98.327 · a prop that stands in front of a unit stays solid — only a soft aura of transparency opens around the unit behind it */
let HOLE_CV = null;
function cellProp(ctx, kind, u, v, s, now, big) { const cut = window.FieldR18?.r19 && FieldR18.ready && FIELD.cells.get(FIELD.key(u, v))?._r19; if (cut) return r18Draw(ctx, project(u + .5, v + .5), cut, now, s); const sp = !big && r18Pic(FIELD.cells.get(FIELD.key(u, v))); return sp ? r18Draw(ctx, project(u + .5, v + .5), sp, now, s) : prop(ctx, kind, u, v, s, now, big) }
function propAura(ctx, c, e, t, bg) {
  const hs = c._holes, k = c._ha ?? 0;
  if (!hs || k < .02) return cellProp(ctx, c.prop, c.u, c.v, c.seed, t, bg);
  /* v98.618 · only the patch around the hidden unit(s) goes through the offscreen buffer (the prop was copied WHOLE: a house = a full-screen buffer every frame);
     the rest of the prop is drawn straight onto the canvas with that patch clipped out (even-odd). */
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of hs) { x0 = Math.min(x0, q.x - q.r); y0 = Math.min(y0, q.y - q.r); x1 = Math.max(x1, q.x + q.r); y1 = Math.max(y1, q.y + q.r) }
  x0 = Math.floor(x0 - 2); y0 = Math.floor(y0 - 2); x1 = Math.ceil(x1 + 2); y1 = Math.ceil(y1 + 2);
  const sc = Math.max(.4, Math.min(2, ctx.getTransform().a)), w = x1 - x0, h = y1 - y0, W2 = Math.ceil(w * sc), H2 = Math.ceil(h * sc), BIG = 6000;
  ctx.save(); ctx.beginPath(); ctx.rect(-BIG, -BIG, 2 * BIG, 2 * BIG); ctx.rect(x0, y0, w, h); ctx.clip('evenodd'); cellProp(ctx, c.prop, c.u, c.v, c.seed, t, bg); ctx.restore();
  HOLE_CV = HOLE_CV || document.createElement('canvas'); if (HOLE_CV.width < W2 || HOLE_CV.height < H2) { HOLE_CV.width = Math.max(HOLE_CV.width, W2); HOLE_CV.height = Math.max(HOLE_CV.height, H2) }
  const o = HOLE_CV.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, W2 + 2, H2 + 2); o.setTransform(sc, 0, 0, sc, -x0 * sc, -y0 * sc);
  o.save(); o.beginPath(); o.rect(x0, y0, w, h); o.clip(); cellProp(o, c.prop, c.u, c.v, c.seed, t, bg); o.restore();
  o.globalCompositeOperation = 'destination-out';
  for (const q of hs) { const gr = o.createRadialGradient(q.x, q.y, q.r * .35, q.x, q.y, q.r); gr.addColorStop(0, `rgba(0,0,0,${k})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = gr; o.fillRect(q.x - q.r, q.y - q.r, q.r * 2, q.r * 2) }
  ctx.drawImage(HOLE_CV, 0, 0, W2, H2, x0, y0, W2 / sc, H2 / sc);
}
/* standing props inside the field are drawn by town-battle together with the units, sorted by depth (v96: view depth + occluders) */
/* v98.1550 · keep a fighter's thrown shadow on the ground it stands on: on stepped ground, clip to the cells round (u, v) that lie at the same height (no water, no lower or higher step). Flat all round = no clip. */
window.FieldShadowClip = (g, u, v) => {
  const F = window.FieldHeight; if (!F) return; const p = rotUV(u, v), R = F.R, at = (a, b) => { if (!F.meta._at) { F.meta._at = new Map(); for (const m of F.meta) F.meta._at.set(m.a + ',' + m.b, m) } return F.meta._at.get(a + ',' + b) };
  const a0 = Math.floor(p.u) + R, b0 = Math.floor(p.v) + R, own = at(a0, b0); if (!own) return;
  const lv = (m, k) => m.quad[k].y - ((m.a + (k === 1 || k === 2 ? 1 : 0)) + (m.b + (k > 1 ? 1 : 0))) * HHc, h = [0, 1, 2, 3].map(k => lv(own, k)), lo = Math.min(...h) - 3, hi = Math.max(...h) + 3;
  const ok = []; let all = true; for (let da = -1; da <= 2; da++) for (let db = -2; db <= 1; db++) { const m = at(a0 + da, b0 + db); if (!m) continue; const good = !m.water && [0, 1, 2, 3].some(k => { const y = lv(m, k); return y >= lo && y <= hi }) && [0, 1, 2, 3].every(k => Math.abs(lv(m, k) - h[0]) < HHc); good ? ok.push(m) : all = false }
  if (all || !ok.length) return;
  g.beginPath(); for (const m of ok) { m.quad.forEach((q, k) => k ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.closePath() } g.clip();
};
window.TownBattleExtras = () => {
  if (LIVE()) return liveFronts();
  const out = [], ents = [], D = window.FieldDepth;
  const props = [];
  /* v98.1558 · R19: everything that stands on the field is cut from the photograph, cell by cell (rim walls and tall grass too); nothing is drawn twice while the picture turns */
  const R19 = window.FieldR18?.ready && FieldR18.r19;
  if (R19 && !TURN) for (const q of FieldR18.things(effRot())) { const c = FIELD.cells.get(FIELD.key(q.u, q.v)), o = q.big ? 1 : .5, p = project(q.u + .5, q.v + .5), d = D(q.u + o, q.v + o) + .01, e = { d, x0: p.x + q.dx + 6, x1: p.x + q.dx + q.w - 6, y0: p.y + q.dy, foot: p.y, cell: c }; c._r19 = q; out.push({ y: p.y, d, fp: propFp(c, q.big), box: { x0: e.x0, x1: e.x1, y0: e.y0, foot: e.foot }, label: c.prop || 'r19', draw: (ctx, t) => propAura(ctx, c, e, t, q.big) }); ents.push(e); props.push(e) }
  if (!R19) for (const c of FIELD.cells.values()) if (c.prop && c.prop !== 'pool') { const bg = !!c.big, o = bg ? 1 : .5, p = project(c.u + o, c.v + o), d = D(c.u + o, c.v + o) + .01, b = propBox(c.prop, c.seed, bg), rp = bg ? null : r18Pic(c), e = rp ? { d, x0: p.x + rp.dx + 8, x1: p.x + rp.dx + rp.w - 8, y0: p.y + rp.dy, foot: p.y } : { d, x0: p.x - b.w / 2, x1: p.x + b.w / 2, y0: p.y - b.h, foot: p.y }; e.cell = c; out.push({ y: p.y, d, fp: propFp(c, bg), box: { x0: e.x0, x1: e.x1, y0: e.y0, foot: e.foot }, label: c.prop, draw: (ctx, t) => propAura(ctx, c, e, t, bg) }); ents.push(e); props.push(e) }
  /* v98.1546 · R18: fence, trees and the farmhouse round the field are always wholly behind or wholly in front of everyone on it */
  if (window.FieldR18?.ready) for (const q of FieldR18.scenery(effRot())) out.push({ d: D(q.u, q.v) + (q.front ? 1e3 : -1e3), draw: (ctx, t) => r18Draw(ctx, project(q.u, q.v), q.sp, t, q.u) });
  /* v97.01: tall grass is sorted with everyone else (it used to be drawn last, over units and trees standing behind it) */
  if (!R19) for (const c of FIELD.cells.values()) if (c.k === 'cover') out.push({ d: D(c.u + .5, c.v + .5) + .005, draw: (ctx, t) => cover(ctx, c, t) });
  const st = window.TownBattle?.state?.(); if (st) for (const u of st.units) { u._occ = false; u._occT = false; u._occTiles = null; if (u.hp <= 0 && u.deadAt) continue; const p = project(u.vu, u.vv), h = 128 * (u.boss ? 1.3 : 1), e = { unit: u, d: D(u.vu, u.vv), x0: p.x - 38, x1: p.x + 38, y0: p.y - h, foot: p.y };
    ents.push(e) }   /* v98.327 · no see-through ghost of a unit any more: ground in front hides it, props open a soft aura around it */
  /* v97.08 · a tree / rock standing in front of a unit or of the cell under the pointer fades out (Triangle Strategy style), smoothly */
  const hv = hoverCell && (() => { const p = project(hoverCell.u + .5, hoverCell.v + .5); return { d: D(hoverCell.u + .5, hoverCell.v + .5), x: p.x, y: p.y } })(), us = ents.filter(e => e.unit), now = performance.now(), dt = Math.min(.1, (now - (fadeT || now)) / 1000); fadeT = now;
  for (const q of props) {
    const hs = []; for (const e of us) if (q.d > e.d + .02 && q.x0 < e.x1 - 10 && q.x1 > e.x0 + 10 && q.y0 < e.foot - 20 && q.foot > e.y0 + 30) hs.push({ x: (e.x0 + e.x1) / 2, y: e.foot - 52, r: 74 });
    if (hv && q.d > hv.d + .02 && hv.x > q.x0 && hv.x < q.x1 && hv.y > q.y0 && hv.y < q.foot) hs.push({ x: hv.x, y: hv.y - 16, r: 56 });
    const c = q.cell; if (hs.length) c._holes = hs; c._ha = (c._ha ?? 0) + ((hs.length ? 1 : 0) - (c._ha ?? 0)) * Math.min(1, dt * 9); if (!hs.length && c._ha < .02) c._holes = null }
  const occ = occluders(ents); const eds = window.FieldEdit?.items ? window.FieldEdit.items() : []; return out.concat(occ, eds);   /* BG editor rings sort with the units and props (v98.327) */
};
/* free camera: what stands between the camera and each fighter, laid over that fighter (thinned out round the body, so nobody is lost behind a rock) */
function liveFronts() {
  const st = window.TownBattle?.state?.(), L = LIVE(); if (!st || L.bird() > .5) return []; const list = [], us = [];
  for (const u of st.units) { u._occ = false; u._occTiles = null; if (u.hp <= 0 && u.deadAt) continue; const y = liveY(FieldHeight.liftAt(u.vu, u.vv)), p = L.px(u.vu, u.vv, y), m = p.s * scale * zoom * (u.boss ? 1.4 : 1), w = 190 * m, h = 205 * m;
    if (p.x < -w || p.x > W + w || p.y < -h || p.y > H + h) continue; list.push({ x: p.x - w / 2, y: p.y - h * .9, w, h, foot: [(u.vu - .5) * L.CELL, y, (u.vv - .5) * L.CELL] }); us.push(u) }
  if (!list.length) return []; const F = L.gl.fronts(list), dpr = devicePixelRatio;
  return us.flatMap((u, i) => { const c = F.out[i], q = list[i]; return c ? [{ d: window.FieldDepth(u.vu, u.vv) + 1e-4, draw: g => { g.save(); g.setTransform(dpr, 0, 0, dpr, pan.x * dpr, pan.y * dpr); g.drawImage(F.pic, c.x, c.y, c.w, c.h, q.x, q.y, q.w, q.h); g.restore() } }] : [] });
}
let fadeGround = null, fadeAt = 0, fadeT = 0, fadeMat = null;
/* v97.14 · FFT-style turn: the whole field rotates in the ground plane. A turn of the ground by θ is an affine map on screen,
   M(θ) = P·R(θ)·P⁻¹ (P = screen vectors of one lattice step along u and v), applied to the canvas with the Web Animations API
   around the field centre: the old view turns 45°, the view swaps at the midpoint, the new view turns the last 45° into place.
   The sense of the turn is measured, not assumed: a cell's screen position before and after the swap tells which way is continuous.
   Reduced motion keeps the plain swap. */
let turning = false;
/* v98.314 · the cell at the middle of the screen stays at the middle of the screen when the view turns */
function centreCell() { const k = scale * zoom, c = invFlat(-pan.x / k + WORLD_W / 2, -pan.y / k + WORLD_H / 2); return { u: c.u, v: c.v } }
function recentre(c) { const k = scale * zoom, p = projectFlat(c.u, c.v); pan.x = -(p.x - WORLD_W / 2) * k; pan.y = -(p.y - WORLD_H / 2) * k }
function turnView(d) {
  if (!window.FieldHeight || turning) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return turnNow(d);
  const cc = centreCell(), pv = rotUV(cc.u, cc.v);   /* pivot = the cell in the middle of the screen */
  turning = true; for (const u of window.TownBattle?.state?.()?.units || []) u._occ = false;
  TURN = { th: 0, pu: pv.u, pv: pv.v, target: (d > 0 ? 1 : -1) * Math.PI / 2, t0: performance.now(), dur: 560, d, cc };
}
/* ground picture turned about the pivot: s' = sp + M (s − sp), M = A·R(th)·A⁻¹ (A = the iso map of one lattice step) */
function turnMat(th, pu, pv) {
  const A = [HWc, -HWc, HHc, HHc], det = A[0] * A[3] - A[1] * A[2], Ai = [A[3] / det, -A[1] / det, -A[2] / det, A[0] / det], c = Math.cos(th), s = Math.sin(th), R = [c, -s, s, c];
  const mul = (X, Y) => [X[0] * Y[0] + X[1] * Y[2], X[0] * Y[1] + X[1] * Y[3], X[2] * Y[0] + X[3] * Y[2], X[2] * Y[1] + X[3] * Y[3]], M = mul(mul(A, R), Ai), sp = { x: OXc + (pu - pv) * HWc, y: OYc + (pu + pv) * HHc };
  return [M[0], M[2], M[1], M[3], sp.x - (M[0] * sp.x + M[1] * sp.y), sp.y - (M[2] * sp.x + M[3] * sp.y)];   // canvas transform(a, b, c, d, e, f)
}
function stepTurn(now) {
  const p = Math.min(1, (now - TURN.t0) / TURN.dur), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  TURN.th = TURN.target * e; if (p < 1) return;
  const T = TURN, pOld = projectFlat(T.cc.u, T.cc.v); fadeMat = turnMat(T.th, T.pu, T.pv); fadeGround = groundCanvas; fadeAt = now; TURN = null;
  ROT = (ROT + T.d + 4) & 3; try { localStorage.setItem('projectA.fieldRot', ROT) } catch (e) { }
  FieldHeight.setView(); groundCanvas = null; for (const u of window.TownBattle?.state?.()?.units || []) u._occ = false;
  const pNew = projectFlat(T.cc.u, T.cc.v), dx = pNew.x - pOld.x, dy = pNew.y - pOld.y, k = scale * zoom;   /* the new view is the turned one shifted by (dx, dy): shift pan / camera back so nothing jumps */
  if (fadeMat) { fadeMat[4] += dx; fadeMat[5] += dy }
  pan.x -= dx * k; pan.y -= dy * k; window.TownBattle?.shiftCam?.(dx, dy); turning = false;
}
function turnNow(d) {
  fadeGround = groundCanvas; fadeAt = performance.now(); fadeMat = null;
  const cc = centreCell(); ROT = (ROT + d + 4) & 3; recentre(cc); try { localStorage.setItem('projectA.fieldRot', ROT) } catch (e) { }
  FieldHeight.setView(); groundCanvas = null; for (const u of window.TownBattle?.state?.()?.units || []) u._occ = false;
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
/* v98.252 · camera turn control, bottom right, all pictures (v98.279: the user's HUD object set — assets/ui/hud/*, css/hud-art.css; was battle-controls-v34 + battle-compass-frame|rose.webp and its rose turns with the view (N E S W) */
const compass = document.createElement('div'); compass.id = 'fieldCompass';
compass.innerHTML = `<style>#fieldCompass{position:fixed;right:14px;bottom:14px;z-index:58;display:flex;align-items:center;gap:2px;user-select:none;transform:scale(.8);transform-origin:100% 100%}
#fieldCompass .hudb{--s:60px}
#fieldCompass .cmp{position:relative;width:112px;height:112px;filter:drop-shadow(0 4px 8px #000a)}#fieldCompass .cmp img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#fieldCompass .cmp .ro,#fieldCompass .cmp .nn,#fieldCompass .cmp .nn span{transition:transform .55s cubic-bezier(.3,1.4,.5,1)}
#fieldCompass .cmp .nn{position:absolute;inset:0;pointer-events:none}#fieldCompass .cmp .nn span{position:absolute;left:50%;top:9%;width:20px;height:20px;margin-left:-10px;display:grid;place-items:center;font:700 15px/1 Georgia,'Times New Roman',serif;color:#ffe9a8;text-shadow:0 0 3px #000,0 0 3px #000,0 1px 2px #000}
@media (max-width:820px){#fieldCompass{bottom:14px}#fieldCompass .hudb{--s:46px}#fieldCompass .cmp{width:84px;height:84px}}</style>
<button class="hudb hudb-rot-left" data-d="-1" title="หมุนกล้องซ้าย (Q)" aria-label="หมุนกล้องซ้าย"></button><div class="cmp"><img class="fr" src="assets/ui/hud/compass-frame.webp" alt=""><img class="ro" src="assets/ui/hud/compass-rose.webp" alt=""><div class="nn"><span>N</span></div></div><button class="hudb hudb-rot-right" data-d="1" title="หมุนกล้องขวา (E)" aria-label="หมุนกล้องขวา"></button>`;
let roseTurn = ROT * 90; const syncRose = () => { const el = compass.querySelector('.ro'); if (!el) return; let target = ROT * 90; while (target - roseTurn > 180) target -= 360; while (target - roseTurn < -180) target += 360; roseTurn = target; el.style.transform = 'rotate(' + target + 'deg)'; const nn = compass.querySelector('.nn'); if (nn) { nn.style.transform = 'rotate(' + target + 'deg)'; nn.firstChild.style.transform = 'rotate(' + -target + 'deg)' } };
if (window.FieldHeight && !window.FieldLive) { document.body.append(compass); syncRose() }
const turnBy = d => { if (window.FieldLive) return; turnView(d); setTimeout(syncRose, 40); setTimeout(syncRose, 700) };
compass.querySelectorAll('button').forEach(b => b.onclick = () => turnBy(+b.dataset.d));
addEventListener('keydown', e => { if (e.target.closest?.('input,textarea') || e.repeat) return; const k = e.key.toLowerCase(); if (k === 'q') turnBy(-1); else if (k === 'e') turnBy(1) });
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
function resize() { W = innerWidth; H = innerHeight; cv.width = Math.round(W * devicePixelRatio); cv.height = Math.round(H * devicePixelRatio); cv.style.width = W + 'px'; cv.style.height = H + 'px'; scale = Math.max(.7, Math.min(1.4, Math.min(W / 900, H / 620))) }
addEventListener('resize', resize); resize();
window.applyRenderScale = () => { cv.width = Math.round(W * devicePixelRatio); cv.height = Math.round(H * devicePixelRatio) };   /* v98.574 · js/perf-scale.js lowers the resolution when frames are slow (the fights had no such safety net) */
for (const ev of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart']) addEventListener(ev, e => { if (ev !== 'pointermove' || e.buttons) window.__fieldTouchAt = performance.now() }, { capture: true, passive: true });
/* one frame with the free camera: the 3D place · what lies on the ground · everything standing · the fighters and effects */
function frameLive(t) {
  const L = LIVE(), dpr = devicePixelRatio, k = dpr * scale * zoom; L.step(performance.now()); L.gl.scene();
  const lay = pic => { g.setTransform(dpr, 0, 0, dpr, pan.x * dpr, pan.y * dpr); g.imageSmoothingQuality = 'high'; g.drawImage(pic, 0, 0, W, H) }, world_ = () => g.setTransform(k, 0, 0, k, dpr * (W / 2 + pan.x) - WORLD_W / 2 * k, dpr * (H / 2 + pan.y) - WORLD_H / 2 * k);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = window.FieldR18?.fill || '#2c3a1c'; g.fillRect(0, 0, cv.width, cv.height); lay(L.gl.picture());
  world_(); window.TownBattle?.draw?.(g, t, 'ground'); lay(L.gl.cover()); world_(); window.TownBattle?.draw?.(g, t, 'rest');
  g.setTransform(1, 0, 0, 1, 0, 0); if (window.FieldDiorama) FieldDiorama.grade(g, cv.width, cv.height, FIELD.biome, FIELD.night); if (FIELD.night) { g.fillStyle = 'rgba(14,20,55,.16)'; g.fillRect(0, 0, cv.width, cv.height) }
  panel(t);
}
function frame(t) {
  OCC.frame++;
  window.__feDirtyGround = () => { groundCanvas = null };   // BG Editor: repaint the ground (blocked-cell tint) after a prop moved
requestAnimationFrame(frame);
  /* v98.1168 · while a battle-talk (Hilda before the pumpkin fight…) is open the arena is a still backdrop: it repaints at ~20 fps instead of every frame (the full repaint — ground, tilt-shift, props, spotlight — cost ~25 ms/frame and made the typing and portraits stutter) */
  if (window.BattleTalk?.busy?.() && t - (frame.talkT || 0) < 48) return; frame.talkT = t;
  /* v98.1169 · CALM VIEW: while it is the player's turn and nothing is moving (no walk, effect, floating number or camera move) the arena repaints at ~30 fps instead of 60+: the picture is the same, half the GPU / fill work
     (the big fight maps were raster-bound and dipped hard). Any click, key, wheel or drag gives the full rate back for half a second. */
  if (window.TownBattle?.calm?.() && t - (frame.calmT || 0) < 30 && performance.now() - (window.__fieldTouchAt || 0) > 500) return; frame.calmT = t;
  if (TURN) stepTurn(performance.now());
  if (!LIVE() && !groundCanvas) paintGround();
  window.TownBattle?.pre?.();
  if (LIVE()) return frameLive(t);
  const dio = window.FieldDiorama && window.FieldHeight;
  g.setTransform(1, 0, 0, 1, 0, 0); if (groundCanvas?.fw) { g.fillStyle = window.FieldR18?.fill || '#2c3a1c'; g.fillRect(0, 0, cv.width, cv.height) } else if (dio) FieldDiorama.sky(g, cv.width, cv.height, FIELD.biome, FIELD.night, FQ.get('poi')); else { g.fillStyle = FIELD.biome === 'snow' ? '#9aa8b5' : '#1a2016'; g.fillRect(0, 0, cv.width, cv.height) }
  const k = devicePixelRatio * scale * zoom; g.setTransform(k, 0, 0, k, devicePixelRatio * (W / 2 + pan.x) - WORLD_W / 2 * k, devicePixelRatio * (H / 2 + pan.y) - WORLD_H / 2 * k);
  const tm = TURN ? turnMat(TURN.th, TURN.pu, TURN.pv) : null; if (tm) { g.save(); g.transform(...tm) }   /* the ground picture turns with the view; units and props below are placed (upright) with the same turn */
  if (groundCanvas) drawGround(g, groundCanvas);
  if (dio && tm) waterFx(g, t);
  if (tm) g.restore();
  if (fadeGround) { const a = 1 - (performance.now() - fadeAt) / 320; if (a <= 0) { fadeGround = null; fadeMat = null } else { g.save(); if (fadeMat) g.transform(...fadeMat); g.globalAlpha = a; drawGround(g, fadeGround); g.restore() } }
  if (dio && !tm) waterFx(g, t);
  const props = [];
  if (!dio) for (const o of FIELD.outer) if (o.prop) props.push([o.prop, o.u, o.v, o.seed]);   // a floating field has no land beyond its edge
  if (!dio) for (const c of FIELD.cells.values()) if (c.prop === 'pool') props.push([c.prop, c.u, c.v, c.seed]);   // flat water stays on the ground (the diorama paints pools as real water)
  props.sort((a, b) => window.FieldDepth(a[1] + .5, a[2] + .5) - window.FieldDepth(b[1] + .5, b[2] + .5));
  for (const p of props) { if (p[0] === 'pool') prop(g, ...p, t) }
  for (const p of props) { if (p[0] !== 'pool') prop(g, ...p, t) }
  if (FQ.get('edit') !== '1') window.TiltShift?.apply(g, cv, { top: .16, bottom: .14 });   /* v98.575 · Octopath tilt-shift (in-canvas) */
  window.TownBattle?.draw?.(g, t);
  g.setTransform(1, 0, 0, 1, 0, 0); if (dio) FieldDiorama.grade(g, cv.width, cv.height, FIELD.biome, FIELD.night);
  if (FIELD.night) { g.fillStyle = window.FieldR18?.r19 && FieldR18.ready ? 'rgba(14,20,55,.16)' : 'rgba(10,18,55,.42)'; /* the R19 photograph is already taken at night */ g.fillRect(0, 0, cv.width, cv.height) }
  panel(t);
}
requestAnimationFrame(frame);
