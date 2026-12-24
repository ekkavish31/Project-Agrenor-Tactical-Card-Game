// Agrenor town theme · which models a generated town uses, read from the 3D asset catalog (js/asset-catalog-3d.js)
// so every town varies but stays on its realm, biome, size and season (16 Dec 2026).
//   themeFor(cat, town, seed, over) → K   (cat = window.AssetCatalog3D or require('js/asset-catalog-3d.js') in node)
//   DEFAULT_THEME                         → the prototype's hand-made Fernvale theme (Kit-* review names)
//   themeModels(K)                        → every model name K may ask for (the render page loads these)
// Model names in a catalog theme are catalog ids (building-market-a, hero-barrel, tree-oak …): the render page loads
// glb/<id>.glb + glb/<id>.site.json. Generator kinds are catalog roles (market temple shop bakery healer smith inn hall
// guild warehouse work farm) plus 'house' for homes.

export const DEFAULT_THEME = {
  name: 'fernvale (prototype)',
  landmarks: [
    { kind: 'market', models: ['Kit-market-a', 'Kit-market-b', 'Kit-market-c'], where: 'plaza' },
    { kind: 'temple', models: ['Kit-temple-a'], where: 'plaza' },
    { kind: 'shop', models: ['Kit-shop-a'], where: 'core' },
    { kind: 'bakery', models: ['Kit-bakery-a'], where: 'core' },
    { kind: 'healer', models: ['Kit-healer-a'], where: 'core' },
    { kind: 'forge', models: ['Kit-forge-a', 'Kit-forge-b'], where: 'edge' },
  ],
  homes: [
    { kind: 'hero', models: ['Kit-house-hero-a', 'Kit-house-hero-b'] },
    { kind: 'mira', models: ['Kit-house-mira-a', 'Kit-house-mira-b'] },
  ],
  homeKinds: ['villager', 'hero', 'mira'],
  villager: ['Kit-villager-1', 'Kit-villager-2', 'Kit-villager-3', 'Kit-villager-4', 'Kit-villager-5', 'Kit-villager-6', 'Kit-villager-7', 'Kit-villager-8'],
  villagers: 60,
  yards: {
    villager: [['hero-flower-pot', 3], ['hero-bush', 3], ['hero-barrel', 2], ['hero-crate', 2], ['hero-sack', 1], ['hero-chopping-stumps', 1], ['mira-planter', 2], ['mira-lupins', 2], ['mira-flower-bush', 2], ['mira-garden-bench', 1], ['hero-woodshed', 0.6], ['hero-crate-stack', 1]],
    hero: [['hero-weapon-rack', 3], ['hero-training-dummy', 3], ['hero-chopping-stumps', 2], ['hero-woodshed', 2], ['hero-barrel', 2], ['hero-crate-stack', 2], ['hero-workbench', 2], ['hero-flower-pot', 1], ['hero-bush', 1]],
    mira: [['mira-garden-bench', 2], ['mira-lupins', 3], ['mira-planter', 3], ['mira-flower-bush', 3], ['mira-scroll-barrel', 2], ['mira-book-stack', 1], ['mira-sign-post', 1]],
    market: [['market-stall-cloth', 3], ['market-stall-goods', 3], ['market-stall-produce', 3], ['market-fruit-crate', 2], ['market-orange-crate', 2], ['market-grain-sacks', 2], ['market-barrel', 2], ['market-chalkboard', 1]],
    shop: [['hero-crate', 2], ['hero-crate-stack', 2], ['market-barrel', 2], ['market-chalkboard', 2], ['hero-sack', 1], ['hero-flower-pot', 1]],
    bakery: [['market-grain-sacks', 3], ['hero-sack', 2], ['hero-flower-pot', 2], ['market-barrel', 1], ['mira-planter', 1], ['hero-chopping-stumps', 1]],
    healer: [['mira-lupins', 3], ['mira-planter', 3], ['mira-flower-bush', 2], ['mira-garden-bench', 2], ['mira-scroll-barrel', 1]],
    temple: [['mira-flower-bush', 3], ['mira-planter', 2], ['mira-garden-bench', 2], ['mira-lupins', 2]],
    forge: [['hero-barrel', 2], ['hero-crate-stack', 2], ['hero-sack', 1], ['hero-chopping-stumps', 2], ['hero-workbench', 2], ['hero-lean-to', 1], ['hero-weapon-rack', 1]],
  },
  sig: {},
  count: { villager: [2, 6], hero: [6, 9], mira: [6, 9], market: [6, 10], shop: [3, 6], bakery: [3, 6], healer: [4, 7], temple: [3, 6], forge: [4, 7] },
  fountain: 'Kit-fountain-a', fence: 'mira-fence', fences: { house: ['picket', 'hedge', 'wood'] }, lamp: 'street-lamp-post', bench: 'mira-garden-bench', sign: 'street-signpost',
  ring: ['kit-flower-bed', 'mira-planter', 'mira-flower-bush'],
  plot: { kinds: [['veg', 4], ['flower', 2], ['orchard', 2], ['yard', 2]], bed: 'kit-garden-bed', crops: [], flower: ['kit-flower-bed', 'mira-lupins'],
    orchard: ['tree-round', 'tree-blossom', 'tree-round-b'], yard: ['street-woodpile', 'hero-woodshed', 'street-rain-barrel', 'street-wheelbarrow', 'hero-chopping-stumps', 'street-hay-bales', 'hero-crate-stack'] },
  streetTrees: ['tree-round', 'tree-round-b', 'tree-broadleaf'],
  wood: [['tree-oak', 3], ['tree-broadleaf', 3], ['tree-round', 2], ['tree-pine', 2], ['tree-fir', 2], ['tree-conifer', 1], ['tree-old-oak', 0.5], ['tree-autumn', 0.5]],
  plazaFeatures: [], gate: null, wallSeg: null, roadside: [], fieldProps: [], crops: ['wheat', 'wheat', 'green', 'soil'],
  ground: 'grass',
  lots: null,   // filled below from LOT_LOOKS.talchor
};

const WHERE = { market: 'plaza', temple: 'plaza', hall: 'plaza', guild: 'plaza', shop: 'core', bakery: 'core', healer: 'core', inn: 'core', smith: 'edge', warehouse: 'edge', work: 'edge', farm: 'edge' };
// which landmark roles a settlement of each size has (each role once; a capital gets a second inn and shop)
const ROLES = {
  hamlet: ['smith', 'inn'],
  village: ['market', 'temple', 'shop', 'bakery', 'healer', 'smith', 'inn', 'work', 'farm'],
  town: ['market', 'temple', 'hall', 'shop', 'bakery', 'healer', 'smith', 'inn', 'warehouse', 'work'],
  capital: ['market', 'temple', 'hall', 'guild', 'shop', 'shop', 'bakery', 'healer', 'smith', 'inn', 'inn', 'warehouse', 'hall'],
  camp: ['inn', 'smith', 'warehouse'],
};
const YARD_PLACE = { house: ['yard-home', 'garden'], market: ['market'], temple: ['temple-grounds', 'garden'], hall: ['plaza', 'street'], guild: ['yard-work', 'plaza'],
  shop: ['street', 'market'], bakery: ['yard-work', 'street'], healer: ['garden', 'yard-work'], inn: ['yard-home', 'yard-work', 'street'], smith: ['yard-work'],
  warehouse: ['yard-work'], work: ['yard-work', 'farm'], farm: ['farm', 'yard-work'] };
const NOT_IN_YARDS = ['festival', 'military', 'civic', 'fence', 'wall', 'gate', 'tower', 'tree', 'light', 'fountain', 'plaza', 'house'];
// Trees per region (20 Dec 2026, user: more tree variants that still suit each town's style). The catalog decides which trees
// may grow in a town (biome · season · style); this table gives each region its own character among them:
//   lead   street trees in order of preference: the main road takes the first one the town has (towngen: ST[0])
//   w      weight factor for the wood round the town (tree id without 'tree-' → factor; 1 when not listed)
//   orchard  garden-plot trees when the region has its own (else every catalog garden tree)
// Keyed 'style|biome' first, then 'biome'.
const REGION_TREES = {
  temperate: { lead: ['linden', 'round', 'round-b'], w: { linden: 1.4, beech: 1.3, alder: 0.5 } },
  lake: { lead: ['poplar', 'linden', 'round'], w: { alder: 2, birch: 1.5, poplar: 1.4, pine: 0.6, 'pine-b': 0.6 } },
  'nirtal|lake': { lead: ['alder', 'poplar', 'birch'], w: { alder: 2.6, birch: 2, poplar: 1.6, oak: 0.5, grove: 0.4, pine: 0.4, 'pine-b': 0.4 } },
  forest: { lead: ['linden', 'conifer'], w: { beech: 1.6, spruce: 2, fir: 1.4, larch: 1.2 } },
  mine: { lead: ['conifer', 'rowan', 'pine-b'], w: { spruce: 2.2, larch: 1.6, birch: 0.8 } },
  snow: { lead: ['snow-fir-young', 'snow-pine'], w: { 'snow-spruce': 1.6, 'birch-winter': 0.8 } },
  'nuleth|snow': { lead: ['birch-winter', 'snow-fir-young'], w: { 'snow-spruce': 2.2, 'birch-winter': 1.6, pine: 0.6 } },
  coast: { lead: ['holm-oak', 'umbrella-pine', 'round'], w: { 'windswept-pine': 2.4, 'umbrella-pine': 1.6, 'holm-oak': 1.4 } },
  plain: { lead: ['poplar', 'elm', 'round'], w: { poplar: 1.8, elm: 1.6, alder: 0.3, pine: 0.4, 'pine-b': 0.4, birch: 0.5 } },
  'urathal|plain': { lead: ['cypress', 'olive', 'umbrella-pine'], w: { 'umbrella-pine': 2.4, 'holm-oak': 1.6, elm: 0.8, alder: 0.3, hazel: 0.6, oak: 0.6, grove: 0.5, beech: 0.4, pine: 0.3, 'pine-b': 0.3, birch: 0.3 },
    orchard: ['olive', 'apple'] },
  'noluth|plain': { lead: ['poplar', 'elm', 'umbrella-pine'], w: { poplar: 1.6, elm: 2, 'umbrella-pine': 1.2, alder: 0.3, beech: 0.5, pine: 0.3, 'pine-b': 0.3, birch: 0.4 } },
};
const COUNT = { house: [1, 3], market: [7, 11], temple: [3, 6], hall: [3, 6], guild: [3, 6], shop: [3, 6], bakery: [3, 6], healer: [4, 7], inn: [3, 6], smith: [4, 7], warehouse: [3, 6], work: [3, 5], farm: [3, 6] };

export function themeFor(cat, town, seed = 1, over = {}) {
  const ctx = cat.contextFor(town, over), R = cat.rng(String(seed) + '|theme|' + town), used = new Map();
  const ids = q => cat.list(q, ctx).filter(e => !e.only || e.only.includes(ctx.town));
  const one = (q, fb) => { const e = cat.pick(q, ctx, R, used); return e ? e.id : fb };
  // buildings: one variant of each landmark role, homes = every house model that fits (the row walk mixes them)
  const roles = ROLES[ctx.tier] || ROLES.village, landmarks = [], seen = new Set();
  for (const role of roles) {
    const all = ids({ kind: 'building', role }).filter(e => !e.only && !seen.has(e.id));
    if (!all.length) continue;
    const e = all[Math.floor(R() * all.length)]; seen.add(e.id);
    landmarks.push({ kind: role, models: [e.id], where: WHERE[role] || 'core' });
  }
  const houses = ids({ kind: 'building', role: 'house' }).filter(e => e.group !== 'house-hero' || (e.only || []).includes(ctx.town));
  const homes = houses.filter(e => (e.only || []).includes(ctx.town)).map(e => ({ kind: 'house', models: [e.id] }));
  const villager = houses.filter(e => !e.only).map(e => e.id);
  // yards: props that dress each role in its own kind of place (houses: garden and yard props only)
  const yards = {}, sig = {}, count = {};
  for (const role of [...new Set([...landmarks.map(L => L.kind), 'house'])]) {
    const pool = new Map();
    for (const pl of YARD_PLACE[role] || ['street']) for (const e of ids({ kind: 'prop', with: role, place: pl })) {
      if (NOT_IN_YARDS.includes(e.role) || e.role === 'water' && role !== 'house' || /^garden-crop-|^decor-trail-|watch|tent|stage/.test(e.id)) continue;
      const own = (e.with || []).includes(role) ? 3 : 1;
      pool.set(e.id, Math.max(pool.get(e.id) || 0, own * (e.w || 1)));
    }
    yards[role] = [...pool];
    sig[role] = ids({ kind: 'prop', with: role, sig: true }).filter(e => (e.with || []).includes(role)).map(e => e.id);
    count[role] = COUNT[role] || [3, 6];
  }
  const T = q => ids({ kind: 'tree', ...q }).filter(e => !e.max).map(e => [e.id, (e.w || 1) * (e.id === 'tree-grove' ? 0.4 : 1)]);   // one-off trees (max) are not wood fill
  const RT = REGION_TREES[ctx.style + '|' + ctx.biome] || REGION_TREES[ctx.biome] || {}, short = m => m.replace(/^tree-/, '');
  const wood = T({ place: 'forest-edge' }).map(([m, w]) => [m, w * (RT.w?.[short(m)] ?? 1)]);
  const lead = m => { const i = (RT.lead || []).indexOf(short(m)); return i < 0 ? 99 : i };
  const street = T({ place: 'street' }).concat(T({ place: 'plaza' })).sort((a, b) => lead(a[0]) - lead(b[0]));   // stable: the rest keep catalog order
  const garden = T({ place: 'garden' }), own = garden.filter(([m]) => (RT.orchard || []).includes(short(m))), orchard = own.length ? own : garden;
  const crops = ['cabbage', 'carrot', 'herb', 'lettuce', 'potato', 'pumpkin', 'strawberry', 'tomato'].filter(k => ids({ kind: 'prop', group: 'crop-' + k }).length);
  const snow = ctx.biome === 'snow' || ctx.season === 'winter';
  const K = {
    name: town, ctx, landmarks, homes, homeKinds: ['house'], villager: villager.length ? villager : ['building-villager-1'],
    villagers: { hamlet: 12, village: 40, town: 60, capital: 80, camp: 10 }[ctx.tier] ?? 50,
    yards, sig, count,
    fountain: one({ kind: 'building', role: 'fountain' }, null),
    fence: snow ? 'wall-fence-wood' : one({ role: 'fence', place: 'yard-home' }, 'mira-fence'),
    fences: fenceSet(ids, R, snow, ctx),
    lamp: one({ role: 'light', place: 'street' }, null), bench: one({ role: 'plaza', place: 'plaza', id: 'street-bench' }, 'mira-garden-bench'),
    sign: 'street-signpost',
    ring: ids({ kind: 'prop', place: 'plaza', role: 'garden' }).map(e => e.id),
    plot: {
      kinds: snow ? [['veg', 2], ['yard', 4], ['flower', 1]] : [['veg', 4], ['flower', 2], ['orchard', orchard.length ? 2 : 0], ['yard', 2]],
      bed: ids({ id: 'garden-raised-vegetable-bed' }).length ? 'garden-raised-vegetable-bed' : 'kit-garden-bed',
      crops: crops.flatMap(k => [3, 4].map(s => `garden-crop-${k}-${s}`)),
      flower: ids({ kind: 'prop', role: 'garden', place: 'garden' }).filter(e => /flower|lupin|bed/.test(e.id) && !/vegetable/.test(e.id)).map(e => e.id),
      orchard: orchard.map(([m]) => m),
      yard: ids({ kind: 'prop', with: 'house', place: 'yard-home' }).filter(e => ['yard', 'farm', 'water', 'goods'].includes(e.role)).map(e => e.id),
    },
    streetTrees: [...new Set(street.map(([m]) => m))],
    wood: wood.length ? wood : [['tree-pine', 1]],
    plazaFeatures: ids({ kind: 'prop', place: 'plaza' }).filter(e => ['civic', 'sign', 'water'].includes(e.role) || e.id === 'kit-statue').map(e => e.id),
    gate: one({ role: 'gate', place: 'gate' }, null),
    wallSeg: ['town', 'capital'].includes(ctx.tier) ? one({ role: 'wall', place: 'perimeter', id: 'wall-city-wall' }, null) : one({ role: 'fence', place: 'perimeter' }, null),
    roadside: ids({ kind: 'prop', place: 'roadside' }).filter(e => !['tree', 'gate', 'wall', 'fence'].includes(e.role)).filter(e => ctx.style === 'talchor' || e.id !== 'wall-watchtower').map(e => e.id),
    fieldProps: ids({ kind: 'prop', place: 'farm' }).filter(e => /scarecrow|hay|cart|wheelbarrow/.test(e.id)).map(e => e.id),
    crops: snow ? ['soil', 'green', 'soil'] : ctx.biome === 'plain' ? ['wheat', 'wheat', 'wheat', 'green'] : ['wheat', 'wheat', 'green', 'soil'],
    ground: snow ? 'snow' : ctx.biome === 'mine' ? 'rock' : ctx.biome === 'plain' ? 'dry' : 'grass',
  };
  K.lots = lotLook(ctx, ids);
  if (ctx.tier === 'camp' || ctx.tier === 'hamlet') K.plazaFeatures = K.plazaFeatures.filter(m => !/gov-|statue/.test(m));
  return K;
}

// ---------------------------------------------------------------- land plots (18 Dec 2026 · user: every plot gets a
// defined, decorated lot: random fence, a yard surface that suits the place (grass, stone, tile …), decor, dense detail)
// A look per region: the yard surface of a house, the strip between its front and the street (apron), the paved
// surface of a landmark, the footpath, the lot edge where no fence stands, and the decor moods. Weights, seeded per town.
// Surface names are painted by js/town3d/scene.js (LOT_PAINT): lawn meadow dry earth mulch gravel shingle sand snow ·
// flag slate sandstone cobble brick terracotta whitetile glaze. Edge: kerb brick stones flowers hedge logs none.
export const LOT_LOOKS = {
  talchor:  { home: [['lawn', 5], ['meadow', 2], ['gravel', 1.5], ['earth', 1]], apron: [['flag', 3], ['gravel', 2], ['brick', 1], ['lawn', 1.5]],
    paved: [['flag', 3], ['cobble', 2], ['brick', 1.5]], work: [['earth', 3], ['gravel', 2]], walk: [['flag', 3], ['stepping', 3], ['gravel', 2], ['brick', 1]],
    edge: [['flowers', 3], ['kerb', 2], ['stones', 1.5], ['hedge', 1.5], ['none', 1]], moods: [['cottage', 3], ['tidy', 2], ['rustic', 2], ['garden', 2]] },
  lake:     { home: [['lawn', 4], ['shingle', 2.5], ['meadow', 1.5]], apron: [['slate', 3], ['shingle', 2], ['lawn', 1]],
    paved: [['slate', 3], ['flag', 2], ['cobble', 1]], work: [['shingle', 3], ['earth', 1.5]], walk: [['slate', 3], ['stepping', 2], ['shingle', 2]],
    edge: [['kerb', 2.5], ['flowers', 2], ['hedge', 1.5], ['stones', 1]], moods: [['tidy', 3], ['cottage', 2], ['garden', 2], ['rustic', 1]] },
  mine:     { home: [['earth', 3], ['gravel', 3], ['meadow', 1]], apron: [['slate', 3], ['gravel', 2]],
    paved: [['slate', 3], ['cobble', 2]], work: [['earth', 3], ['gravel', 2]], walk: [['slate', 3], ['gravel', 2], ['stepping', 1]],
    edge: [['stones', 3], ['kerb', 2], ['logs', 1.5], ['none', 1]], moods: [['rustic', 4], ['tidy', 2]] },
  snow:     { home: [['snow', 4], ['slate', 2], ['gravel', 1]], apron: [['slate', 4], ['gravel', 1.5]],
    paved: [['slate', 3], ['cobble', 2]], work: [['snow', 2], ['earth', 2]], walk: [['slate', 3], ['gravel', 1]],
    edge: [['stones', 3], ['kerb', 2], ['logs', 1.5]], moods: [['rustic', 3], ['tidy', 3]] },
  forest:   { home: [['mulch', 3], ['meadow', 3], ['earth', 2]], apron: [['earth', 2], ['mulch', 2], ['stepping', 1]],
    paved: [['flag', 2], ['earth', 2]], work: [['earth', 3], ['mulch', 1]], walk: [['stepping', 3], ['earth', 2], ['mulch', 1]],
    edge: [['logs', 3], ['stones', 2], ['none', 1]], moods: [['rustic', 4], ['garden', 1]] },
  coast:    { home: [['sand', 3], ['lawn', 2], ['shingle', 2]], apron: [['whitetile', 3], ['terracotta', 2], ['sand', 1]],
    paved: [['whitetile', 3], ['terracotta', 2], ['flag', 1]], work: [['sand', 3], ['shingle', 2]], walk: [['whitetile', 2], ['shingle', 2], ['stepping', 1]],
    edge: [['kerb', 3], ['flowers', 2], ['stones', 1]], moods: [['tidy', 3], ['garden', 2], ['rustic', 1]] },
  urathal:  { home: [['dry', 3], ['gravel', 2], ['terracotta', 1.5], ['lawn', 1]], apron: [['terracotta', 4], ['sandstone', 2]],
    paved: [['terracotta', 3], ['sandstone', 2]], work: [['earth', 2], ['dry', 2]], walk: [['terracotta', 3], ['sandstone', 2], ['gravel', 1]],
    edge: [['brick', 3], ['flowers', 2], ['stones', 1]], moods: [['garden', 3], ['tidy', 2], ['rustic', 1]] },
  noluth:   { home: [['dry', 3], ['sandstone', 2], ['gravel', 1]], apron: [['sandstone', 4], ['terracotta', 1]],
    paved: [['sandstone', 4], ['terracotta', 1]], work: [['earth', 2], ['dry', 2]], walk: [['sandstone', 3], ['gravel', 1]],
    edge: [['kerb', 3], ['stones', 2]], moods: [['tidy', 3], ['rustic', 1]] },
  nirtal:   { home: [['lawn', 4], ['gravel', 1.5]], apron: [['glaze', 3], ['flag', 2]],
    paved: [['glaze', 3], ['flag', 2]], work: [['gravel', 2], ['earth', 1]], walk: [['glaze', 2], ['flag', 2], ['stepping', 1]],
    edge: [['kerb', 3], ['flowers', 3], ['hedge', 1]], moods: [['garden', 3], ['tidy', 3]] },
};
// which look a town uses: its biome when that has its own look (snow, mine, lake, forest, coast), else its realm style
const lookKey = ctx => ['snow', 'mine', 'forest'].includes(ctx.biome) ? ctx.biome : LOT_LOOKS[ctx.style] && ctx.style !== 'talchor' ? ctx.style
  : ['lake', 'coast'].includes(ctx.biome) ? ctx.biome : 'talchor';
// decor moods → props by spot: door (either side of the door), corner (front corners of the lot), side (the strip beside
// the house), back (open lawn behind the house). Each list is filtered to the models the town's catalog allows.
export const LOT_DECOR = {
  cottage: { front: ['garden-flower-box', 'hero-flower-pot', 'kit-herb-pots'], door: ['hero-flower-pot', 'mira-planter', 'kit-herb-pots'], corner: ['plant-bush-flowers', 'mira-flower-bush', 'garden-flower-box'], side: ['mira-garden-bench', 'street-rain-barrel', 'plant-bush'], back: ['decor-laundry-line', 'garden-chicken-coop', 'decor-stepping-stones'] },
  tidy: { front: ['garden-flower-box', 'mira-planter', 'plant-bush'], door: ['mira-planter', 'garden-flower-box', 'garden-stone-planter'], corner: ['plant-bush', 'hero-bush', 'garden-stone-planter'], side: ['street-bench', 'plant-bush'], back: ['decor-stepping-stones', 'street-well'] },
  rustic: { front: ['hero-flower-pot', 'hero-barrel', 'street-rain-barrel'], door: ['hero-barrel', 'hero-flower-pot', 'hero-crate'], corner: ['hero-bush', 'plant-bush', 'hero-sack'], side: ['street-woodpile', 'hero-chopping-stumps', 'street-rain-barrel', 'decor-chopping-block'], back: ['decor-laundry-line', 'garden-chicken-coop', 'street-well'] },
  garden: { front: ['mira-lupins', 'garden-flower-box', 'plant-bush-flowers', 'kit-herb-pots'], door: ['hero-flower-pot', 'garden-flower-box', 'kit-herb-pots'], corner: ['plant-bush-flowers', 'mira-flower-bush', 'mira-lupins', 'kit-flower-bed'], side: ['mira-garden-bench', 'plant-bush-flowers'], back: ['garden-pond-lilies', 'decor-stepping-stones', 'mira-garden-bench'] },
  grand: { front: ['garden-stone-planter', 'plant-bush'], door: ['garden-stone-planter', 'mira-planter'], corner: ['kit-street-lamp', 'garden-stone-planter', 'plant-bush'], side: ['street-bench', 'plant-bush-flowers'], back: ['kit-statue', 'street-well'] },
};
const FLOWERY = /flower|lupin|planter|herb|pond/;
function lotLook(ctx, ids) {
  const key = lookKey(ctx), L = LOT_LOOKS[key], snow = ctx.biome === 'snow' || ctx.season === 'winter';
  const ok = id => !!ids({ id }).length && !(snow && FLOWERY.test(id) && id !== 'garden-stone-planter');
  const decor = {};
  for (const [mood, spots] of Object.entries(LOT_DECOR)) { decor[mood] = {}; for (const [sp, list] of Object.entries(spots)) decor[mood][sp] = list.filter(ok) }
  // bigger towns pave more: the share of house yards laid with the paved surface instead of the home one
  const paveShare = { hamlet: 0, village: 0.08, town: 0.2, capital: 0.35, camp: 0 }[ctx.tier] ?? 0.1;
  const moods = ctx.tier === 'capital' || ctx.tier === 'town' ? [...L.moods, ['grand', 1.5]] : L.moods;
  return { key, ...L, moods, decor, paveShare, snow };
}
DEFAULT_THEME.lots = { key: 'talchor', ...LOT_LOOKS.talchor, decor: LOT_DECOR, paveShare: 0.08 };

// the town's fence kinds (towngen fencePlan): up to 3 house kinds from the catalog entries that fit this town
// (yard-home fences and the clipped hedge), the realm look first; landmark roles keep their own (FENCE_ROLES)
const FENCE_ID = { 'wall-fence-picket': 'picket', 'wall-fence-wood': 'wood', 'wall-fence-iron': 'iron', 'wall-fence-rail': 'rail', 'wall-stone-wall-low': 'stone', 'plant-hedge': 'hedge' };
function fenceSet(ids, R, snow, ctx) {
  const fit = [...ids({ role: 'fence', place: 'yard-home' }), ...ids({ role: 'wall', place: 'garden' }), ...ids({ id: 'plant-hedge' })].map(e => FENCE_ID[e.id]).filter(Boolean);
  let kinds = [...new Set(fit)];
  if (snow) kinds = kinds.filter(k => k !== 'hedge' && k !== 'picket');
  for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]] }
  return { house: (kinds.length ? kinds : ['wood']).slice(0, 3) };
}
export const FENCE_PIECES = t => { const b = { picket: 'wall-fence-picket', wood: 'wall-fence-wood', rail: 'wall-fence-rail', iron: 'wall-fence-iron', stone: 'wall-stone-wall-low', hedge: 'plant-hedge' }[t];
  return b ? [b, b + '-2', b + '-1', b + '-gate', ...(t === 'hedge' ? [] : [b + '-post'])] : [] };

export function themeModels(K) {
  const s = new Set([K.fountain, K.fence, K.lamp, K.bench, K.sign, K.gate, K.wallSeg, ...K.villager, ...K.ring, ...K.streetTrees, ...K.plazaFeatures, ...K.roadside, ...K.fieldProps,
    K.plot.bed, ...K.plot.crops, ...K.plot.flower, ...K.plot.orchard, ...K.plot.yard]);
  for (const L of [...K.landmarks, ...K.homes]) L.models.forEach(m => s.add(m));
  for (const k in K.yards) K.yards[k].forEach(([m]) => s.add(m));
  for (const k in K.sig || {}) K.sig[k].forEach(m => s.add(m));
  K.wood.forEach(([m]) => s.add(m));
  for (const t of ['picket', 'wood', 'rail', 'iron', 'stone', 'hedge']) FENCE_PIECES(t).forEach(m => s.add(m));
  for (const mood of Object.values(K.lots?.decor || {})) for (const list of Object.values(mood)) list.forEach(m => s.add(m));   // lot decor (lotPlan)   // houses by kind + every landmark fence
  s.delete(null); s.delete(undefined);
  return [...s];
}
