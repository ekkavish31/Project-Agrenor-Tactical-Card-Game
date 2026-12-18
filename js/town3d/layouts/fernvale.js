// Fernvale's fixed plan (17 Dec 2026). The user's rule: every place stands where the game's 2D village puts it
// (js/village-layout-v67.js VillageDefaultLayout: places x/y % of the map, facing SW/SE, roads in map pixels), and the
// look follows the Fernvale of the prologue pictures (assets/new-game-prologue/images/fernvale-square.webp: a rural
// village of half-timber cottages round a fountain square). Decor, density and extra outer houses may differ.
// The old village illustration is no longer a reference (the user had it deleted).
//
// 2D village frame (js/village-grid.js): map 4480 × 2520 px, project(u, v) = (2240 + (u − v)·28, 1232 + (u + v)·14).
// The 3D town uses the same 2:1 camera, so ground x = u·CELL, z = v·CELL; CELL = 1.19 m (Hotel V5 at the village's own
// scale, js/building-3d.js VILLAGE_PX_PER_M). The square (50 %, 46 %) is the origin.
const CELL = 1.19, MW = 4480, MH = 2520;
const uv = (X, Y) => [(X / 28 + Y / 14) / 2, (Y / 14 - X / 28) / 2];
const SQ = uv(0.5 * MW - 2240, 0.46 * MH - 1232);
export const fromPx = (X, Y) => { const [u, v] = uv(X - 2240, Y - 1232); return [+((u - SQ[0]) * CELL).toFixed(2), +((v - SQ[1]) * CELL).toFixed(2)] };
export const fromPct = (x, y) => fromPx(x / 100 * MW, y / 100 * MH);
const SW = [0, 1], SE = [1, 0];   // a 2D sprite facing SW looks toward the screen's lower left = +z; SE = +x

// roads of VillageDefaultLayout (map pixels) with their kinds; the first one is the main road (gates go at its ends)
const R2D = [
  [[[2604, 602], [2212, 798], [1260, 322], [728, 588], [1680, 1064], [2212, 798], [2856, 1120], [3248, 924], [2604, 602]], 'main'],
  [[[1680, 1064], [2324, 1386], [2800, 1148]], 'main'],
  [[[3668, 1526], [2856, 1120], [2828, 1134]], 'main'],
  [[[700, 2366], [2492, 1470], [2324, 1386]], 'exit'],
  [[[112, 1260], [1008, 812]], 'main'],
  [[[3528, 616], [4200, 280], [4116, 238]], 'main'],
  [[[3668, 630], [3192, 868], [3332, 938]], 'main'],
  [[[532, 1050], [2744, 2156]], 'lane'],
  [[[224, 1512], [1736, 2268]], 'lane'],
  [[[2492, 1470], [3472, 1960]], 'lane'],
];
const W = { main: 4.6, exit: 4.6, lane: 3.0 };
const order = [3, 0, 1, 2, 4, 5, 6, 7, 8, 9];   // the exit road first: the generator puts the village gate at the ends of road 0
const roads = order.map(i => { const [pts, k] = R2D[i]; return { ctrl: pts.map(([X, Y]) => fromPx(X, Y)), w: W[k], type: k === 'lane' ? 'dirt' : 'cobble', sharp: true } });

// every place of the 2D village: [id, kind, model, facing, flipArt, [X, Y, width]]. Models: the 3D model of the picture the 2D village
// draws for that place (Hotel V5 = the inn picture, Guild V1 = the adventurers' guild, *-a = village-town/<place>.webp).
// 18 Dec 2026 (user: "the important buildings of 3D Fernvale are not where 2D has them"). A 2D place is NOT drawn centred on its
// x, y: a house stands with its front on that point and the big pictures sit well off it, so models centred on x, y came out
// 4–20 m off (and a place that did not fit was then nudged up to 20 m more). Now each model's centre stands on the centre of the
// ground its 2D picture covers, read from the picture itself: X, Y, width in map px = the middle of the picture's visible pixels,
// its lowest pixel minus width / 4 (the diamond under the picture, js/village-footprint.js autoFromArt). Measured by
// tools/fernvale-2d-spots.cjs from the game's 2D village (js/village-layout-v67.js); run it again after moving a 2D place.
// The plan never nudges them (exact). Facing: the 2D picture is drawn mirrored when (facing SE) ≠ flipArt (js/town-ux.js art()),
// and a mirrored picture shows its front on the SE side, so the model faces the way the picture does.
const P2D = [   // in placing order: the landmarks first (they never move), then the houses
  ['inn', 'inn', 'hotel-v5', 'SW', 0, [1494,  533,  1040]],
  ['temple', 'temple', 'building-temple-a', 'SW', 0, [2286,  486,  638]],
  ['healer', 'healer', 'building-healer-fv', 'SW', 0, [2992,  568,  683]],
  ['market', 'market', 'building-market-fv', 'SW', 0, [2660,  727,  695]],
  ['shop', 'shop', 'building-shop-fv', 'SE', 0, [1734,  751,  681]],
  ['forge', 'smith', 'building-forge-fv', 'SW', 0, [3519,  1031,  676]],
  ['guild', 'guild', 'guild-v1', 'SE', 1, [296,  1221,  979]],   // custom-mvq8veu1 สมาคมนักผจญภัย
  ['lin', 'house', 'building-house-mira-b', 'SE', 1, [3906,  500,  493]],   // custom-mvqaxpl5 บ้านคุณยายลิน
  ['mira', 'house', 'building-house-mira-a', 'SE', 0, [888,  369,  311]],   // custom-mvqfrlx9 บ้านคุณครูมิรา
  ['may', 'bakery', 'building-bakery-a', 'SW', 1, [1123,  966,  363]],   // custom-mvqg7qer บ้านป้าเมย์คนทำขนมปัง
  ['home', 'house', 'building-house-hero-a', 'SE', 1, [609,  499,  363]],   // custom-mvqgnp43 บ้านของเรา
  ...[['npc1', [3279,  1579,  234]], ['npc3', [955,  1574,  306]], ['npc4', [2411,  1665,  394]], ['npc6', [3027,  1993,  314]], ['npc7', [2719,  1853,  256]], ['npc8', [1613,  1260,  234]], ['npc9', [1263,  1094,  271]], ['npc10', [1907,  1397,  343]], ['npc11', [2971,  1405,  314]], ['npc12', [1263,  1728,  307]], ['npc13', [1795,  1973,  394]], ['npc14', [619,  1397,  343]], ['npc15', [3587,  1724,  271]]]
    .map(([id, pic], i) => [id, 'house', ['building-villager-1', 'building-villager-2', 'building-villager-3', 'building-villager-4', 'building-villager-5',
      'building-villager-6', 'building-villager-7', 'building-villager-8', 'building-cottage-green', 'building-cottage-timber', 'building-house-tall-half',
      'building-house-plaster-green', 'building-farmhouse-long'][i], 'SW', 0, pic]),
];
const shownFace = (facing, flip) => ((facing === 'SE') !== !!flip ? SE : SW);

// fences of the plan (17 Dec 2026 · handoff "ระบบรั้วในเมือง 3D"): the 2D village fences 9 of its 24 places, mostly in front
// of the house. Places not named here may still get one by the town rules (towngen fencePlan: village 30 %, cap 45 %).
const FENCES = {
  inn: { type: 'iron', shape: 'court' }, temple: { type: 'iron', shape: 'ring' }, guild: { type: 'stone', shape: 'court' }, forge: { type: 'wood', shape: 'court' },
  mira: { type: 'hedge', shape: 'front' }, home: { type: 'hedge', shape: 'front' },
  npc8: { type: 'picket', shape: 'front' }, npc9: { type: 'picket', shape: 'front' }, npc14: { type: 'picket', shape: 'front' },
  npc7: { type: 'rail', shape: 'paddock' }, npc13: { type: 'rail', shape: 'paddock' },
};
export const FERNVALE = {
  mapCentre: fromPx(MW / 2, MH / 2),   // the middle of the 2D village map (fernvale-3d.html ?map lays the two over each other)
  half: 92, plazaR: 11, plazaShape: 'square', villageR: 76,   // the 2D square is a paved square, not a ring
  extraHomes: 10,
  homesFrom: 60,   // 18 Dec 2026: the extra cottages only outside the 2D village (its places reach ~60 m from the square), never between its houses
  tidy: 30, gateEnds: [[0, 0], [5, 1]],   // the two gates of the 2D village (EXIT_ON): south-west (16 %, 94 %) and north-east (92 %, 10 %)   // a few more cottages along the roads than the 2D village has
  // west of the heroes' home (screen left = −x, +z): kept free for a farm later, a light wood for now (user, 17 Dec)
  reserve: [{ at: [-74.5, 28], h: [13.5, 20], wood: 0.45 }],
  roads,
  fixed: P2D.map(([id, kind, model, facing, flip, [X, Y, w]]) => ({ id, kind, model, at: fromPx(X, Y), face: shownFace(facing, flip), exact: true,
    width2d: +(w / 28 * CELL).toFixed(2), ...(FENCES[id] ? { fence: FENCES[id] } : {}) })),   // width2d: the picture's ground, u + v sides (m)
  fences: { house: ['picket', 'hedge', 'wood'] },   // Fernvale's own house fence kinds (rural, lake country)
  props: [],
  // models that are not in village-town/3d (paths in the asset repo)
  files: { 'hotel-v5': { glb: 'village-town/hotel-v5/Hotel-v5.glb.gz', site: 'village-town/hotel-v5/site.json' },
    'guild-v1': { glb: 'village-town/guild-v1/Guild-v1.glb.gz', site: 'village-town/guild-v1/site.json' } },
};
