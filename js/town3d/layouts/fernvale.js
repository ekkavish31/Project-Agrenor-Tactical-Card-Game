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

// every place of the 2D village: [id, kind, model, x %, y %, facing]. Models: the 3D model of the picture the 2D village draws
// for that place (Hotel V5 = the inn picture, Guild V1 = the adventurers' guild, *-a = village-town/<place>.webp).
// the heroes' home yard as the painting shows it (assets/village-town/buildings/house-hero.webp): wood shed and canvas
// awning at the west end, weapon rack, shield, workbench and crates along the long wall, training dummy and chopping
// stumps out in the yard, crates under the lean-to beside the door. [model, x, z, rot] in the house's GLB frame
// (tools/buildings/hero_house.py: GLB x = builder x, z = −builder y); towngen turns them with the house.
const HERO_YARD = [
  ['hero-woodshed', -5.7, 0.25], ['hero-awning', -7.85, 3.8],
  ['hero-weapon-rack', -2.0, 3.5], ['hero-shield', -0.5, 3.55], ['hero-workbench', 1.6, 3.8],
  ['hero-barrel', -3.6, 3.65], ['hero-sack', -7.6, 3.3], ['hero-barrel', -8.5, 4.4],
  ['hero-training-dummy', -3.2, 7.4, 0.3], ['hero-chopping-stumps', 0.6, 7.6], ['hero-bush', -6.2, 6.8], ['hero-bush', 3.4, 6.9],
  // the painting's lean-to stands right of the door; in the 3D village the door path and the road take that side (and on the
  // front half its roof hides the door), so only its crates and sacks come, stacked by the door gable's front corner
  ['hero-crate-stack', 5.5, 3.2], ['hero-crate', 6.1, 2.3, 0.4], ['hero-sack', 4.7, 4.0], ['hero-sack', 6.3, 3.6],
  ['hero-flower-pot', 3.3, 3.6], ['hero-flower-pot', 4.75, -0.9],
];
const P2D = [   // in placing order: a place that does not fit moves a little, so the small ones near the square go first
  ['shop', 'shop', 'building-shop-fv', 40.126, 36.000889, SE],
  ['inn', 'inn', 'hotel-v5', 31.25, 30.888889, SW],
  ['healer', 'healer', 'building-healer-fv', 65, 28.444444, SW],
  ['market', 'market', 'building-market-fv', 58.125, 37.222222, SW],
  ['temple', 'temple', 'building-temple-a', 48.75, 22.777778, SW],
  ['forge', 'smith', 'building-forge-fv', 77.1875, 48.833333, SW],
  ['guild', 'guild', 'guild-v1', 5.9375, 56.722222, SE],                       // custom-mvq8veu1 สมาคมนักผจญภัย
  ['lin', 'house', 'building-house-mira-b', 78.75, 21.444444, SE],             // custom-mvqaxpl5 บ้านคุณยายลิน
  ['mira', 'house', 'building-house-mira-a', 20.9375, 19.5, SE],               // custom-mvqfrlx9 บ้านคุณครูมิรา
  ['may', 'bakery', 'building-bakery-a', 23.75, 43.111111, SW],                // custom-mvqg7qer บ้านป้าเมย์คนทำขนมปัง
  ['home', 'house', 'building-house-hero-a', 14.375, 25.888889, SE],           // custom-mvqgnp43 บ้านของเรา
  ...[['npc1', 74.375, 66.777778], ['npc3', 22.5, 67.333333], ['npc4', 55, 71.777778], ['npc6', 68.75, 84], ['npc7', 61.875, 77.888889],
    ['npc8', 36.875, 54.555556], ['npc9', 29.375, 47.888889], ['npc10', 43.75, 60.666667], ['npc11', 67.5, 60.666667], ['npc12', 29.375, 73.444444],
    ['npc13', 41.25, 84], ['npc14', 15, 60.666667], ['npc15', 81.25, 72.888889]]
    .map(([id, x, y], i) => [id, 'house', ['building-villager-1', 'building-villager-2', 'building-villager-3', 'building-villager-4', 'building-villager-5',
      'building-villager-6', 'building-villager-7', 'building-villager-8', 'building-cottage-green', 'building-cottage-timber', 'building-house-tall-half',
      'building-house-plaster-green', 'building-farmhouse-long'][i], x, y, SW]),
];

// fences of the plan (17 Dec 2026 · handoff "ระบบรั้วในเมือง 3D"): the 2D village fences 9 of its 24 places, mostly in front
// of the house. Places not named here may still get one by the town rules (towngen fencePlan: village 30 %, cap 45 %).
const FENCES = {
  inn: { type: 'iron', shape: 'court' }, temple: { type: 'iron', shape: 'ring' }, guild: { type: 'stone', shape: 'court' }, forge: { type: 'wood', shape: 'court' },
  mira: { type: 'hedge', shape: 'front' }, home: { type: 'hedge', shape: 'front' },
  npc8: { type: 'picket', shape: 'front' }, npc9: { type: 'picket', shape: 'front' }, npc14: { type: 'picket', shape: 'front' },
  npc7: { type: 'rail', shape: 'paddock' }, npc13: { type: 'rail', shape: 'paddock' },
};
export const FERNVALE = {
  half: 92, plazaR: 11, plazaShape: 'square', villageR: 76,   // the 2D square is a paved square, not a ring
  extraHomes: 10,
  tidy: 30, gateEnds: [[0, 0], [5, 1]],   // the two gates of the 2D village (EXIT_ON): south-west (16 %, 94 %) and north-east (92 %, 10 %)   // a few more cottages along the roads than the 2D village has
  // west of the heroes' home (screen left = −x, +z): kept free for a farm later, a light wood for now (user, 17 Dec)
  // (18 Dec: east edge moved 6 m west so the home's own yard, wood shed and awning of the painting, fits beside it)
  reserve: [{ at: [-77.5, 28], h: [10.5, 20], wood: 0.45 }],
  roads,
  fixed: P2D.map(([id, kind, model, x, y, face]) => ({ id, kind, model, at: fromPct(x, y), face, ...(FENCES[id] ? { fence: FENCES[id] } : {}), ...(id === 'home' ? { yard: HERO_YARD } : {}) })),
  fences: { house: ['picket', 'hedge', 'wood'] },   // Fernvale's own house fence kinds (rural, lake country)
  props: [],
  // models that are not in village-town/3d (paths in the asset repo)
  files: { 'hotel-v5': { glb: 'village-town/hotel-v5/Hotel-v5.glb.gz', site: 'village-town/hotel-v5/site.json' },
    'guild-v1': { glb: 'village-town/guild-v1/Guild-v1.glb.gz', site: 'village-town/guild-v1/site.json' } },
};
