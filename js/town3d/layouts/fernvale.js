// Fernvale's fixed plan (17 Dec 2026). The user's rule: every place stands where the game's 2D village puts it
// (js/village-layout-v67.js VillageDefaultLayout: places x/y % of the map, facing SW/SE, roads in map pixels), and the
// look follows the Fernvale of the prologue pictures (assets/new-game-prologue/images/fernvale-square.webp: a rural
// village of half-timber cottages round a fountain square). Decor, density and extra outer houses may differ.
// The old village illustration is no longer a reference (the user had it deleted).
//
// 2D village frame (js/village-grid.js): map 4480 × 2520 px, project(u, v) = (2240 + (u − v)·28, 1232 + (u + v)·14).
// The 3D town uses the same 2:1 camera, so ground x = u·CELL, z = v·CELL; CELL = 1.19 m (Hotel V5 at the village's own
// scale, js/building-3d.js VILLAGE_PX_PER_M). The middle of the square is the origin.
import { MARKET_YARD } from './markets.js';   // 20 Dec 2026 · the market's goods (MARKET_YARD.fernvale)

const CELL = 1.19, MW = 4480, MH = 2520;
const uv = (X, Y) => [(X / 28 + Y / 14) / 2, (Y / 14 - X / 28) / 2];
// the square's middle (Village25D.center of 'square' = (−6, −6) cells): x, y % of a 2D place is its front point, the centre lies
// (w + d) · 14 px behind it (village-town.html center()). Until 18 Dec 2026 the origin was the square's front point, 4 m off.
const SQ = [-6, -6];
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
// the item shop's goods as the painting shows them (assets/village-town/shop.webp, tools/buildings/item_shop.py, 19 Dec 2026): a flower
// barrel at the sign corner, a crate and a basket by the door, a table of fruit, baskets, barrels and a crate of cloth under the
// awning. [model, x, z, rot] in the shop's GLB frame (door side = +z). The painting's tiled lean-to (shop-lean-to) stands on the
// east gable, which in Fernvale backs onto a road, so it is left out here.
// 19 Dec 2026 · the guild's training yard (the dummies, targets, rack and banners of the 2D painting) inside its low stone
// wall west of the hall (user: every town's guild has its own building, land plot and yard decor). [model, x, z, rot] in the
// Guild V1 GLB frame. Patched into fernvale-plan.json by hand (props of: 'guild-v1' + a lot of earth), not re-baked.
const GUILD_YARD = [['war-training-dummy', -13.88, 0.21, -1.571], ['war-training-dummy', -15.98, -1.69, -1.571], ['war-training-dummy', -16.18, 1.81, -1.571],
  ['war-archery-target', -13.18, -3.09], ['war-archery-target', -15.48, -3.09], ['hero-weapon-rack', -12.48, 1.01, -1.571],
  ['war-banner', -12.58, 4.01, -1.571], ['war-banner', -16.88, 4.01, -1.571]];
const SHOP_YARD = [
  ['shop-flower-barrel', -6.3, 3.0], ['shop-goods-crate', -5.0, 4.1, 0.2], ['shop-basket', -4.4, 4.25], ['shop-display-table', 0.0, 4.15],
  ['shop-basket', 1.3, 4.35], ['shop-barrels', 2.5, 4.15], ['shop-goods-crate', 3.9, 4.2, -0.3],
];
// the healer's yard (tools/buildings/healer.py fernvale, 20 Dec 2026): a gothic standing sign and a wash basin either side of the
// steps, raised herb beds and stone benches on both flanks (the painting assets/village-town/healer.webp shows no yard, so these
// follow the healer plot rules: garden mood, signature herbs). [model, x, z, rot] in the healer's GLB frame (door side = +z).
const HEALER_YARD = [
  ['healer-fernvale-sign', -2.9, 8.3], ['healer-fernvale-basin', 4.0, 8.0], ['healer-fernvale-herb-planter', -9.6, 4.6, Math.PI / 2],
  ['healer-fernvale-herb-planter', -9.6, 0.8, Math.PI / 2], ['healer-fernvale-bench', -9.5, -3.0], ['healer-fernvale-herb-planter', 11.2, 4.8, Math.PI / 2],
  ['healer-fernvale-bench', 11.3, 0.6],
];
// the smithy's yard as the painting shows it (assets/village-town/forge.webp, tools/buildings/forge.py, 20 Dec 2026): anvil and
// quench tub in front of the open hearth shed, bench, wood pile and grindstone along the east, barrels, tools and ingots by the door.
// [model, x, z, rot] in the forge's GLB frame (door side = +z); the same list is in Forge-fernvale.site.json (yard).
const FORGE_YARD = [
  ['forge-anvil', 6.3, 1.5], ['forge-quench', 4.6, 3.3], ['forge-bench', 8.4, -0.2], ['forge-woodpile', 10.7, -0.3], ['forge-grindstone', 10.6, 3.1, 1.571], ['forge-barrels', -3.3, 5.3], ['forge-keg', -2.2, 6.0], ['forge-tools', 1.7, 5.0], ['forge-ingots', 3.1, 5.5], ['forge-coal', 8.6, 2.6],
];
// the temple's own decor (tools/buildings/temples.py, 20 Dec 2026): the same list as its catalog entry (js/asset-catalog-3d.js
// building-temple-a `yard`); the page loads the catalog as a classic script, this module reads it from there
const TEMPLE_YARD = (globalThis.AssetCatalog3D?.byId('building-temple-a')?.yard) || [];
// every place of the 2D village: [id, kind, model, facing, land plot [u0, v0, w, h]]. Models: the 3D model of the picture the 2D
// village draws for that place (Hotel V5 = the inn picture, Guild V1 = the adventurers' guild, *-a = village-town/<place>.webp).
// 18 Dec 2026 (user: "2D has coordinates, land plots and facings that show clearly, follow them"): facing and land plot are the 2D
// village's own, read by tools/fernvale-2d-spots.cjs from village-town.html (Village25D.center + VillageFootprint.worldRect, grid
// cells). The x, y % of js/village-layout-v67.js is a place's FRONT point, not its centre, which is why centring the models on
// it put them 4–20 m off. Each model stands in the middle of its plot, door to its facing (SW = +z, SE = +x, door() in
// village-town.html; flipArt only mirrors the 2D picture), shrunk until it fits the plot, never nudged (exact).
// Run the tool again and paste its numbers here after moving or resizing a place in the 2D village.
const P2D = [   // in placing order: the landmarks first, then the houses
  ['inn', 'inn', 'hotel-v5', 'SW', [-48,  -13,  21.5,  15]],
  ['temple', 'temple', 'building-temple-a', 'SW', [-33,  -36,  14.5,  18]],
  ['healer', 'healer', 'building-healer-fv', 'SW', [-18.5,  -41.5,  20,  10.5]],
  ['market', 'market', 'building-market-fv', 'SW', [-14,  -27.5,  19,  10.5]],
  ['shop', 'shop', 'building-shop-fv', 'SE', [-26.25,  -13,  7,  11]],
  ['forge', 'smith', 'building-forge-fv', 'SW', [9,  -33.5,  16.5,  16.5]],
  ['guild', 'guild', 'guild-v1', 'SE', [-45,  19.5,  13.5,  26]],   // custom-mvq8veu1 สมาคมนักผจญภัย
  ['lin', 'house', 'building-house-mira-b', 'SE', [-10.5,  -59.5,  9,  18]],   // custom-mvqaxpl5 บ้านคุณยายลิน
  ['mira', 'house', 'building-house-mira-a', 'SE', [-58.5,  -10,  6.5,  7]],   // custom-mvqfrlx9 บ้านคุณครูมิรา
  ['may', 'bakery', 'building-bakery-a', 'SW', [-34,  6.5,  8.5,  7.5]],   // custom-mvqg7qer บ้านป้าเมย์คนทำขนมปัง
  ['home', 'house', 'building-house-hero-a', 'SE', [-60.5,  -2.5,  8.5,  8]],   // custom-mvqgnp43 บ้านของเรา
  ...[['npc1', [29,  -10.5,  8,  10.5]], ['npc3', [-12,  31.5,  8,  10.5]], ['npc4', [18,  9.5,  8,  10.5]], ['npc6', [40,  9.5,  8,  10.5]], ['npc7', [29,  9.5,  8,  10.5]], ['npc8', [-13.5,  8.5,  9,  10.5]], ['npc9', [-24,  8.5,  8,  10.5]], ['npc10', [-1,  8.5,  8,  10.5]], ['npc11', [18,  -10.5,  8,  10.5]], ['npc12', [-1,  31.5,  8,  10.5]], ['npc13', [18,  31.5,  8,  10.5]], ['npc14', [-24,  31.5,  8,  10.5]], ['npc15', [40,  -10.5,  8,  10.5]]]
    .map(([id, plot], i) => [id, 'house', ['building-villager-1', 'building-villager-2', 'building-villager-3', 'building-villager-4', 'building-villager-5',
      'building-villager-6', 'building-villager-7', 'building-villager-8', 'building-cottage-green', 'building-cottage-timber', 'building-house-tall-half',
      'building-house-plaster-green', 'building-farmhouse-long'][i], 'SW', plot]),
];
// a 2D land plot (grid cells, world axes) → its middle (m, plan frame) and size along x, z (m)
const plotOf = ([u0, v0, w, h]) => ({ at: [+((u0 + w / 2 - SQ[0]) * CELL).toFixed(2), +((v0 + h / 2 - SQ[1]) * CELL).toFixed(2)], size: [+(w * CELL).toFixed(2), +(h * CELL).toFixed(2)] });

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
  // (18 Dec: east edge moved 6 m west so the home's own yard, wood shed and awning of the painting, fits beside it)
  // (26 Dec: the guild's walled training yard, GUILD_YARD, is kept free too, or an extra cottage takes the room of its wall)
  reserve: [{ at: [-73.45, 32.05], h: [10.5, 20], wood: 0.45 }, { at: [-40.9, 60.4], h: [4.7, 3.2] }],
  roads,
  fixed: P2D.map(([id, kind, model, facing, rect]) => { const P = plotOf(rect);
    return { id, kind, model, at: P.at, plot: P.size, face: facing === 'SE' ? SE : SW, exact: true, ...(FENCES[id] ? { fence: FENCES[id] } : {}), ...(id === 'home' ? { yard: HERO_YARD } : {}), ...(id === 'shop' ? { yard: SHOP_YARD } : {}), ...(id === 'forge' ? { yard: FORGE_YARD } : {}), ...(id === 'temple' ? { yard: TEMPLE_YARD } : {}), ...(id === 'guild' ? { yard: GUILD_YARD, lot: { surf: 'earth', mood: 'rustic' } } : {}), ...(id === 'healer' ? { yard: HEALER_YARD } : {}), ...(id === 'market' ? { yard: MARKET_YARD.fernvale } : {}) } }),
  fences: { house: ['picket', 'hedge', 'wood'] },   // Fernvale's own house fence kinds (rural, lake country)
  props: [],
  // models that are not in village-town/3d (paths in the asset repo)
  files: { 'hotel-v5': { glb: 'village-town/hotel-v5/Hotel-v5.glb.gz', site: 'village-town/hotel-v5/site.json' },
    'guild-v1': { glb: 'village-town/guild-v1/Guild-v1.glb.gz', site: 'village-town/guild-v1/site.json' } },
};
