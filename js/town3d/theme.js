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
  const wood = T({ place: 'forest-edge' }), street = T({ place: 'street' }).concat(T({ place: 'plaza' })), orchard = T({ place: 'garden' });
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
    roadside: ids({ kind: 'prop', place: 'roadside' }).filter(e => !['tree', 'gate', 'wall', 'fence'].includes(e.role)).map(e => e.id),
    fieldProps: ids({ kind: 'prop', place: 'farm' }).filter(e => /scarecrow|hay|cart|wheelbarrow/.test(e.id)).map(e => e.id),
    crops: snow ? ['soil', 'green', 'soil'] : ctx.biome === 'plain' ? ['wheat', 'wheat', 'wheat', 'green'] : ['wheat', 'wheat', 'green', 'soil'],
    ground: snow ? 'snow' : ctx.biome === 'mine' ? 'rock' : ctx.biome === 'plain' ? 'dry' : 'grass',
  };
  if (ctx.tier === 'camp' || ctx.tier === 'hamlet') K.plazaFeatures = K.plazaFeatures.filter(m => !/gov-|statue/.test(m));
  return K;
}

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
  for (const t of ['picket', 'wood', 'rail', 'iron', 'stone', 'hedge']) FENCE_PIECES(t).forEach(m => s.add(m));   // houses by kind + every landmark fence
  s.delete(null); s.delete(undefined);
  return [...s];
}
