/* Agrenor 3D asset catalog (v98.1495 · 16 Dec 2026 · batch 2 v98.1496 · batch 3 v98.1497 · batch 4 v98.1498 · batch 5 v98.1499 · batch 7 v98.1501 · batch 8 v98.1503 · batch 9 v98.1504 · batch 10–11 v98.1505) — every 3D model in assets/village-town/3d/ with tags that say where it
   belongs, so a town generator can vary each town and still stay on its realm's look.
   Scheme and rules: docs/ASSET-CATALOG-3D-TH.md · realm looks: docs/ART-DIRECTION-SETTLEMENTS-TH.md §3–4 · roles: TOWN-BUILDER TB1.
   Tags
     kind    building | prop | tree
     role    what it is (house inn shop smith bakery healer market temple guild hall warehouse gate wall fence tower fountain · street light sign work goods yard garden farm water plaza festival military civic · tree; festival = fair-day dressing, placed only when the town holds a festival; military = guard/army pieces; civic = law, tax and rule)
     with    building roles it dresses (props) — 'any' = every yard/street
     place   place types it stands in: plaza street market yard-home yard-work garden farm roadside gate waterfront forest-edge camp temple-grounds
     style   realm looks it fits: common (borrowed by every realm, ART-DIRECTION §1.5) talchor nuleth nirtal noluth urathal palfren texia
     biome   any temperate snow coast forest swamp mine lake plain
     tier    settlement sizes it may appear in: hamlet village town capital camp
     season  any spring summer autumn winter: an entry fits when it lists 'any' or the town's season (default summer, snow towns winter)
     sig     signature: always placed with its `with` building when that building is placed (forge → anvil)
     group   variants of one thing; a town uses one member of a group so two towns differ (market-a/b/c)
     w       weight for random picks (default 1) · max  most per map (default unlimited) · file  path under assets/
   Use
     AssetCatalog3D.contextFor('fernvale')                         → { style, biome, tier, season }
     AssetCatalog3D.list({ kind: 'prop', with: 'forge' }, ctx)      → entries that fit the town
     AssetCatalog3D.pick({ kind: 'tree', place: 'plaza' }, ctx, seed, used)   → one entry, seeded, weighted, no repeats while others fit
     AssetCatalog3D.dress('forge', ctx, seed, n)                    → signature props + n fillers for a building's yard
     AssetCatalog3D.variant('market', ctx, seed)                    → the building variant this town uses for a role */
(function (root) {
  'use strict';
  const DIR = 'village-town/3d/';
  const ALL_TIERS = ['hamlet', 'village', 'town', 'capital', 'camp'], SETTLED = ['hamlet', 'village', 'town', 'capital'];
  /* ---------- entries (compact: defaults per group, then the differences) ---------- */
  const E = [];
  const add = (base, rows) => { for (const r of rows) E.push(Object.assign({}, base, r)) };
  /* buildings · tools/buildings/kit.py recipes + villager.py + landmarks.py */
  const INN_TOWNS = [
    ['deepcairn', 'mining village · small L plan · tall stone plinth · sooty · ore cart'],
    ['lakenhold', 'royal capital · U plan · three storeys · blue banners'],
    ['thornwatch', "hunters' lodge · log walls · shake roof · antlers · pelt rack"],
    ['northgate', 'mountain-pass fort · long steep slate wings · supply cart'],
    ['brookmere', 'Talchor mill village · T plan · moss-green shutters · brown tiles · millstones'],
    ['willowshore', 'Talchor lake village · long hall · blue slate · lakeside deck on piles · rowboat'],
    ['haven', 'Palfren sea port · tall narrow warehouse inn · lime-white · slate · hoist beam · warehouse marks'],
    ['vinehollow', 'Urathal vineyard village · thatch · terracotta walls · grape pergola · wine jars · cloth sign'],
    ['palasa', 'Urathal river capital · H plan · three storeys · dark barrel tiles · granary on staddle stones'],
    ['nirasa', 'Nirtal toll port · green-blue shingles · sea-green trim · deck on piles · toll chain · buoys'],
    ['nolasa', 'Noluth caravan capital · wide low T · honey brick · striped awning · trade pennants'],
    ['nulasa', 'Nuleth northern capital · compact block · steep dark slate · granite · belfry · wall plaque'],
  ];
  const B = { kind: 'building', style: ['talchor'], biome: ['any'], tier: SETTLED, season: ['any'], place: ['street', 'plaza'] };
  add(B, [
    { id: 'building-market-a', role: 'market', group: 'market', place: ['market', 'plaza'], src: 'village-town/market.webp', note: 'Fernvale market · half-timber + red tile' },
    { id: 'building-market-b', role: 'market', group: 'market', place: ['market', 'plaza'], biome: ['temperate', 'forest'], note: 'wide timber market hall · green tile' },
    { id: 'building-market-c', role: 'market', group: 'market', place: ['market', 'plaza'], style: ['talchor', 'nuleth'], biome: ['snow', 'mine'], tier: ['town', 'capital'], note: 'northern stone market · steep slate' },
    { id: 'building-forge-a', role: 'smith', group: 'smith', src: 'village-town/forge.webp', note: 'stone + half-timber · open hearth shed' },
    { id: 'building-forge-b', role: 'smith', group: 'smith', style: ['talchor', 'nuleth'], biome: ['snow', 'mine'], note: 'low stone forge · slate' },
    { id: 'building-shop-a', role: 'shop', group: 'shop', src: 'village-town/shop.webp' },
    { id: 'building-bakery-a', role: 'bakery', group: 'bakery', tier: ['village', 'town', 'capital'] },
    { id: 'building-healer-a', role: 'healer', group: 'healer', src: 'village-town/healer.webp', note: 'blue-grey tile = faith / healing (ART-DIRECTION R1)' },
    { id: 'building-market-fv', role: 'market', group: 'market', place: ['market', 'plaza'], only: ['fernvale'], src: 'village-town/market.webp', note: 'Fernvale market · rebuilt from the painting by tools/buildings/market_hall.py (Hotel parts, 20 Dec); its goods are MARKET_YARD.fernvale in layouts/markets.js' },
    // 20 Dec 2026 · each market town its own market hall (tools/buildings/market_hall.py recipes · lot + yard in js/town3d/layouts/markets.js)
    { id: 'building-market-haven', role: 'market', group: 'market-quay', place: ['market', 'waterfront'], tier: ['capital'], only: ['haven'], note: 'quay fish hall on a boardwalk · slate-blue tiles · pent arcade · hoist' },
    { id: 'building-market-nirasa', role: 'market', group: 'market-arcade', place: ['market', 'plaza'], tier: ['capital'], only: ['nirasa'], note: 'ochre arcaded hall · five round arches · teal hip roof' },
    { id: 'building-market-nolasa', role: 'market', group: 'market-barn', place: ['market', 'plaza'], tier: ['capital'], only: ['nolasa'], note: 'caravan barn · board-and-batten · cupola · striped tents' },
    { id: 'building-market-palasa', role: 'market', group: 'market-exchange', place: ['market', 'plaza'], tier: ['capital'], only: ['palasa'], note: 'grain exchange on columns · brick-infill hall · bell cupola · outside stair' },
    { id: 'building-market-nulasa', role: 'market', group: 'market-lodge', place: ['market', 'plaza'], tier: ['capital'], only: ['nulasa'], note: 'log lodge on a stone plinth · steep slate · braziers · fur gallery' },
    { id: 'building-market-lakenhold', role: 'market', group: 'market-royal', place: ['market', 'waterfront'], tier: ['capital'], only: ['lakenhold'], note: 'royal stone hall · pointed arcade · stepped gable · clock tower' },
    { id: 'building-shop-fv', role: 'shop', group: 'shop', only: ['fernvale'], src: 'village-town/shop.webp', note: 'Fernvale item shop · built by tools/buildings/item_shop.py (Hotel parts, 19 Dec), not the kit recipe; its goods are SHOP_YARD in layouts/fernvale.js' },
    /* one item shop per town (tools/buildings/item_shops.py, 20 Dec 2026): each its own body, land plot (fence · lot surface, apron, edge)
       and yard ([model, x, z, rot] in the GLB frame, front = +z), read by layouts/town.js */
    { id: 'building-shop-brookmere', role: 'shop', group: 'shop', style: ['common'], tier: ALL_TIERS, only: ['brookmere'], src: 'village-town/shop.webp', fence: {type: 'hedge', shape: 'front'}, lot: {surf: 'lawn', apron: 'flag', edge: 'hedge'}, yard: [['shop-brookmere-cloth-rack', -3.6, 4.3, 0], ['street-wheelbarrow', 3.6, 3.9, 0.5], ['market-fruit-crate', 1.5, 3.7, 0], ['hero-flower-pot', -1.6, 3.5, 0], ['street-rain-barrel', 4.6, -2.4, 0]], note: 'fieldstone, hip roof, green awnings' },
    { id: 'building-shop-willowshore', role: 'shop', group: 'shop', style: ['common'], tier: ALL_TIERS, only: ['willowshore'], src: 'village-town/shop.webp', fence: {type: 'picket', shape: 'front'}, lot: {surf: 'sand', apron: 'gravel', edge: 'stones'}, yard: [['trade-fish-rack', -3.4, 4.6, 0], ['shop-willowshore-net-post', 3.3, 4.4, 0], ['decor-rowboat', 5.2, 1.0, 1.57], ['hero-barrel', 2.0, 3.9, 0], ['hero-sack', -1.5, 3.6, 0]], note: 'gable to the street, clapboard, porch deck' },
    { id: 'building-shop-deepcairn', role: 'shop', group: 'shop', style: ['common'], tier: ALL_TIERS, only: ['deepcairn'], src: 'village-town/shop.webp', fence: {type: 'wood', shape: 'court'}, lot: {surf: 'gravel', apron: 'slate', edge: 'stones'}, yard: [['kit-ore-cart', -3.8, 4.2, 0.3], ['shop-deepcairn-tool-rack', 3.4, 3.9, 0], ['shop-deepcairn-oil-barrels', 1.3, 3.9, 0], ['war-supply-crates', -4.8, -1.0, 1.57]], note: 'dark stone, steep slate, crystal sign' },
    { id: 'building-shop-thornwatch', role: 'shop', group: 'shop', style: ['common'], tier: ALL_TIERS, only: ['thornwatch'], src: 'village-town/shop.webp', fence: {type: 'rail', shape: 'front'}, lot: {surf: 'earth', apron: 'mulch', edge: 'logs'}, yard: [['shop-thornwatch-pelt-rack', -3.2, 3.6, 0], ['street-woodpile', 3.6, 2.0, 1.57], ['decor-trail-bedroll-pack', 1.6, 3.7, 0], ['hero-chopping-stumps', -4.6, 0.4, 0]], note: 'log cabin, plank roof, counter flap' },
    { id: 'building-shop-lakenhold', role: 'shop', group: 'shop', style: ['common'], tier: ALL_TIERS, only: ['lakenhold'], src: 'village-town/shop.webp', fence: {type: 'iron', shape: 'front'}, lot: {surf: 'flag', apron: 'cobble', edge: 'kerb'}, yard: [['kit-street-lamp', -3.3, 3.6, 0], ['garden-stone-planter', 2.9, 3.4, 0], ['shop-lakenhold-display-cart', 0.8, 4.4, 0], ['decor-banner-pole', -1.8, 3.9, 0]], note: '3 storeys, ashlar, oriel, iron balcony' },
    { id: 'building-shop-haven', role: 'shop', group: 'shop', style: ['common'], tier: ALL_TIERS, only: ['haven'], src: 'village-town/shop.webp', fence: {type: 'iron', shape: 'court'}, lot: {surf: 'cobble', apron: 'slate', edge: 'kerb'}, yard: [['shop-haven-salt-barrels', -2.4, 4.0, 0], ['shop-haven-rope-crates', 2.4, 4.2, 0], ['trade-trade-chest', 0.2, 4.6, 0]], note: 'tall whitewash warehouse, hoist, loading doors' },
    { id: 'building-shop-nirasa', role: 'shop', group: 'shop', style: ['common'], tier: ALL_TIERS, only: ['nirasa'], src: 'village-town/shop.webp', fence: {type: 'rail', shape: 'front'}, lot: {surf: 'sandstone', apron: 'glaze', edge: 'kerb'}, yard: [['shop-nirasa-buoy-post', -3.8, 4.4, 0], ['decor-canal-mooring-posts', 3.6, 4.8, 0], ['plant-reeds', 4.8, -1.8, 0], ['trade-goods-pallet', 1.2, 4.6, 0.3]], note: 'sea-green clapboard on a sandstone footing, balcony' },
    { id: 'building-shop-nolasa', role: 'shop', group: 'shop', style: ['common'], tier: ALL_TIERS, only: ['nolasa'], src: 'village-town/shop.webp', fence: {type: 'stone', shape: 'court'}, lot: {surf: 'earth', apron: 'brick', edge: 'stones'}, yard: [['trade-caravan-wagon', -4.6, 4.8, 0.2], ['shop-nolasa-spice-sacks', 2.0, 4.0, 0], ['street-hay-bales', 5.2, 2.6, 1.2], ['trade-scales-table', -0.6, 4.2, 0]], note: 'honey brick, flat parapet roof, striped awnings' },
    { id: 'building-shop-palasa', role: 'shop', group: 'shop', style: ['common'], tier: ALL_TIERS, only: ['palasa'], src: 'village-town/shop.webp', fence: {type: 'stone', shape: 'ring'}, lot: {surf: 'terracotta', apron: 'flag', edge: 'flowers'}, yard: [['shop-palasa-amphora-rack', -4.0, 4.6, 0], ['shop-palasa-vine-arbour', 3.2, 5.2, 0], ['garden-stone-planter', -1.8, 5.0, 0], ['mira-garden-bench', 5.6, 1.2, -1.57]], note: 'stone plinth, wraparound veranda, thatch hip' },
    { id: 'building-shop-vinehollow', role: 'shop', group: 'shop', style: ['common'], tier: ALL_TIERS, only: ['vinehollow'], src: 'village-town/shop.webp', fence: {type: 'hedge', shape: 'court'}, lot: {surf: 'meadow', apron: 'terracotta', edge: 'flowers'}, yard: [['shop-vinehollow-barrel-cradle', -3.5, 4.0, 0], ['market-barrel', 3.8, 3.6, 0], ['street-cart', 4.8, -0.6, 1.57], ['garden-stone-planter', 1.4, 3.8, 0]], note: 'terracotta, barrel tiles, vine pergola, cellar door' },
    { id: 'building-shop-nulasa', role: 'shop', group: 'shop', style: ['common'], tier: ALL_TIERS, only: ['nulasa'], src: 'village-town/shop.webp', fence: {type: 'wood', shape: 'ring'}, lot: {surf: 'snow', apron: 'slate', edge: 'stones'}, yard: [['shop-nulasa-fur-sled', -3.4, 4.6, 0.2], ['street-woodpile', 3.8, 3.0, 0], ['war-brazier', 1.4, 4.6, 0], ['shop-nulasa-wind-screen', -5.0, 0.8, 1.57]], note: 'granite and logs, very steep slate, windbreak porch' },
    { id: 'building-forge-fv', role: 'smith', group: 'smith', only: ['fernvale'], src: 'village-town/forge.webp', note: "Fernvale forge · built by tools/buildings/forge.py (Hotel parts, 20 Dec), not the kit recipe: open work shed with the hearth, wood-store bay, west lean-to; its yard is site.json 'yard' / FORGE_YARD in layouts/fernvale.js" },
    { id: 'building-healer-fv', role: 'healer', group: 'healer', only: ['fernvale'], src: 'village-town/healer.webp', note: 'Fernvale clinic at 2D-map size' },
    /* temples (tools/buildings/temples.py · 20 Dec 2026, user: every town that has a temple gets its own building, plot and yard decor).
       `yard` = the temple's own decor [model, x, z, rot] in its GLB frame (door side +z), placed with it by towngen like HERO_YARD;
       `fence` = its plot boundary (fencePlan). Town-only (`only`) models win over the theme's pick (layouts/town.js modelFor). */
    { id: 'building-temple-a', role: 'temple', group: 'temple', place: ['plaza', 'temple-grounds'], tier: ['village', 'town', 'capital'], max: 1, only: ['fernvale'], src: 'village-town/temple.webp',
      note: 'Fernvale · the 2D original: marble cross plan, red ribbed dome, four domed bell towers, angel stair', fence: { type: 'iron', shape: 'ring' },
      yard: [['temple-herb-altar', -11.4, 12.0], ['kit-flower-bed', 11.6, 12.5], ['street-bench', 11.6, 6.0, -1.571], ['garden-stone-planter', -11.4, 5.0], ['kit-street-lamp', -11.2, 16.6], ['kit-street-lamp', 11.2, 16.6]] },
    { id: 'building-temple-lakenhold', role: 'temple', group: 'temple', place: ['plaza', 'temple-grounds'], tier: ['town', 'capital'], max: 1, only: ['lakenhold'],
      note: 'Lakenhold · golden-dome basilica: twin onion-capped towers, transept, apse, blue-slate roofs, blue banners', fence: { type: 'hedge', shape: 'ring' },
      yard: [['temple-lake-obelisk', -9.2, 18.6], ['temple-lake-obelisk', 9.2, 18.6], ['temple-lake-pool', 14.0, 6.0, 1.571], ['kit-statue', -14.0, 6.0], ['decor-banner-pole', -14.0, 16.5], ['decor-banner-pole', 14.0, 16.5], ['kit-street-lamp', -14.0, -6.0], ['kit-street-lamp', 14.0, -6.0]] },
    { id: 'building-temple-northgate', role: 'temple', group: 'temple', place: ['plaza', 'temple-grounds', 'street'], tier: ['village', 'town'], max: 1, only: ['northgate'],
      note: 'Northgate · granite pass temple: front bell tower with slate spire, steep snow roof, buttresses, rose window, braziers', fence: { type: 'stone', shape: 'side' },
      yard: [['temple-prayer-cairn', -6.4, 12.4], ['decor-trail-cairn', 6.6, 12.4], ['temple-frost-brazier', -8.4, 6.0], ['street-bench', -8.8, 1.5, 1.571], ['street-woodpile', -8.8, -3.0, 1.571]] },
    { id: 'building-fountain-a', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['common'], max: 1, src: 'village-town/fountain.webp' },
    /* v98.1530 · one fountain per town map (tools/buildings/fountains.py recipe = map id; js/town3d/fountains.js picks it and the plaza look) */
    { id: 'building-fountain-fernvale', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['talchor'], only: ['fernvale'], max: 1, src: 'village-town/fountain.webp' },
    { id: 'building-fountain-brookmere', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['talchor'], only: ['brookmere'], max: 1 },
    { id: 'building-fountain-willowshore', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['talchor'], only: ['willowshore'], max: 1 },
    { id: 'building-fountain-deepcairn', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['talchor'], only: ['deepcairn'], max: 1 },
    { id: 'building-fountain-northgate', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['talchor'], only: ['northgate'], max: 1 },
    { id: 'building-fountain-lakenhold', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['talchor'], only: ['lakenhold'], max: 1 },
    { id: 'building-fountain-lakenhold-harbor', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['talchor'], only: ['lakenhold'], max: 1 },
    { id: 'building-fountain-lakenhold-lanes', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['talchor'], only: ['lakenhold'], max: 1 },
    { id: 'building-fountain-haven', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['palfren'], only: ['haven'], max: 1 },
    { id: 'building-fountain-haven-market', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['palfren'], only: ['haven'], max: 1 },
    { id: 'building-fountain-haven-hall', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['palfren'], only: ['haven'], max: 1 },
    { id: 'building-fountain-vinehollow', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['urathal'], only: ['vinehollow'], max: 1 },
    { id: 'building-fountain-palasa', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['urathal'], only: ['palasa'], max: 1 },
    { id: 'building-fountain-palasa-market', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['urathal'], only: ['palasa'], max: 1 },
    { id: 'building-fountain-palasa-hall', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['urathal'], only: ['palasa'], max: 1 },
    { id: 'building-fountain-nirasa', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['nirtal'], only: ['nirasa'], max: 1 },
    { id: 'building-fountain-nirasa-market', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['nirtal'], only: ['nirasa'], max: 1 },
    { id: 'building-fountain-nirasa-hall', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['nirtal'], only: ['nirasa'], max: 1 },
    { id: 'building-fountain-nolasa', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['noluth'], only: ['nolasa'], max: 1 },
    { id: 'building-fountain-nolasa-market', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['noluth'], only: ['nolasa'], max: 1 },
    { id: 'building-fountain-nolasa-hall', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['noluth'], only: ['nolasa'], max: 1 },
    { id: 'building-fountain-nulasa', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['nuleth'], only: ['nulasa'], max: 1 },
    { id: 'building-fountain-nulasa-market', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['nuleth'], only: ['nulasa'], max: 1 },
    { id: 'building-fountain-nulasa-hall', role: 'fountain', group: 'fountain', place: ['plaza'], style: ['nuleth'], only: ['nulasa'], max: 1 },
    { id: 'building-house-hero-a', role: 'house', group: 'house-hero', place: ['street', 'yard-home'], only: ['fernvale'], note: "the heroes' home · built by tools/buildings/hero_house.py (Hotel parts, 18 Dec), not the kit recipe; its yard is HERO_YARD in layouts/fernvale.js" },
    { id: 'building-house-hero-b', role: 'house', group: 'house', place: ['street', 'yard-home'], biome: ['temperate', 'forest', 'plain', 'lake', 'coast'] },
    { id: 'building-house-mira-a', role: 'house', group: 'house', place: ['street', 'garden'], biome: ['temperate', 'forest', 'plain', 'lake', 'coast'] },
    { id: 'building-house-mira-b', role: 'house', group: 'house', place: ['street', 'garden', 'waterfront'], style: ['talchor'], biome: ['coast', 'lake'], note: 'plaster + blue slate · harbour' },
    /* batch 13 · homes and chapels so generated towns stop repeating (kit.py recipes, no single 2D source; tools/town theme.js) */
    { id: 'building-cottage-green', role: 'house', group: 'house', place: ['street', 'yard-home', 'garden'], biome: ['temperate', 'forest', 'plain', 'lake', 'coast'], tier: ['hamlet', 'village', 'town'], note: 'stone cottage · green tile · ivy' },
    { id: 'building-cottage-timber', role: 'house', group: 'house', place: ['street', 'yard-home'], biome: ['temperate', 'forest', 'plain', 'lake', 'coast'], tier: ['hamlet', 'village', 'town'], note: 'small half-timber cottage · steep red tile' },
    { id: 'building-house-tall-half', role: 'house', group: 'house', place: ['street', 'market'], biome: ['temperate', 'forest', 'plain', 'lake', 'coast'], tier: ['village', 'town', 'capital'], note: 'tall half-timber on stone · jetty' },
    { id: 'building-house-plaster-green', role: 'house', group: 'house', place: ['street'], biome: ['temperate', 'forest', 'plain', 'lake', 'coast'], tier: ['village', 'town', 'capital'], note: 'two storeys · plaster upper · green tile · porch' },
    { id: 'building-farmhouse-long', role: 'house', group: 'house', place: ['street', 'farm', 'yard-home'], biome: ['temperate', 'plain', 'forest', 'lake'], tier: ['hamlet', 'village'], note: 'long timber farmhouse with an open shed' },
    { id: 'building-house-shopfront', role: 'house', group: 'house', place: ['street', 'market'], biome: ['temperate', 'forest', 'plain', 'lake', 'coast'], tier: ['village', 'town', 'capital'], note: 'home over a small shop · green awning' },
    { id: 'building-cottage-blue', role: 'house', group: 'house', place: ['street', 'waterfront', 'yard-home'], style: ['talchor'], biome: ['lake', 'coast'], note: 'stone cottage · blue slate · porch' },
    { id: 'building-house-blue-half', role: 'house', group: 'house', place: ['street', 'waterfront'], style: ['talchor'], biome: ['lake', 'coast'], tier: ['village', 'town', 'capital'], note: 'half-timber · blue slate' },
    { id: 'building-north-cottage', role: 'house', group: 'house', place: ['street', 'yard-home'], style: ['talchor', 'nuleth'], biome: ['snow', 'mine'], tier: ['hamlet', 'village', 'town', 'camp'], note: 'grey stone · snowy slate' },
    { id: 'building-north-house', role: 'house', group: 'house', place: ['street'], style: ['talchor'], biome: ['snow', 'mine'], tier: ['village', 'town', 'capital'], note: 'two storeys · snowy red tile' },
    { id: 'building-north-longhouse', role: 'house', group: 'house', place: ['street', 'yard-work', 'farm'], style: ['talchor', 'nuleth'], biome: ['snow', 'mine'], tier: ['hamlet', 'village', 'town', 'camp'], note: 'long stone house · open shed · slate' },
    { id: 'building-north-tall', role: 'house', group: 'house', place: ['street'], style: ['talchor'], biome: ['snow', 'mine'], tier: ['town', 'capital'], note: 'tall all-stone house · dark slate' },
    { id: 'building-log-cabin', role: 'house', group: 'house', place: ['street', 'forest-edge', 'yard-home'], biome: ['forest', 'mine', 'snow'], tier: ['hamlet', 'village', 'camp'], note: 'small log cabin · green tile · porch' },
    { id: 'building-log-house', role: 'house', group: 'house', place: ['street', 'forest-edge'], biome: ['forest', 'temperate'], tier: ['hamlet', 'village', 'camp'], note: 'log house · two dormers' },
    { id: 'building-log-lodge', role: 'house', group: 'house', place: ['street', 'forest-edge'], biome: ['forest', 'temperate'], tier: ['hamlet', 'village', 'town', 'camp'], note: 'log ground floor · plaster upper storey · porch' },
    { id: 'building-log-longhouse', role: 'house', group: 'house', place: ['street', 'forest-edge'], biome: ['forest', 'snow', 'mine'], tier: ['hamlet', 'village', 'camp'], note: 'long log house · slate roof · lean-to' },
    { id: 'building-log-hut', role: 'house', group: 'house', place: ['street', 'forest-edge', 'yard-home'], biome: ['forest', 'temperate'], tier: ['hamlet', 'village', 'camp'], note: 'small steep-roof log hut · ivy' },
    { id: 'building-chapel', role: 'temple', group: 'temple', place: ['plaza', 'temple-grounds', 'street'], biome: ['temperate', 'forest', 'plain', 'lake', 'coast'], tier: ['hamlet', 'village'], max: 1, note: 'village chapel · stone · blue-green tile' },
    { id: 'building-chapel-north', role: 'temple', group: 'temple', place: ['plaza', 'temple-grounds', 'street'], style: ['talchor', 'nuleth'], biome: ['snow', 'mine'], tier: ['hamlet', 'village', 'town'], max: 1, note: 'northern chapel · grey stone · snowy slate' },
    /* batch 2 · the other Talchor towns (buildings/towns/*.webp): snow-dusted tiles and slate, grey stone */
    { id: 'building-deepcairn-inn', role: 'inn', group: 'inn-north', biome: ['snow', 'mine'], tier: ['village', 'town'], src: 'village-town/buildings/towns/deepcairn-inn.webp' },
    { id: 'building-deepcairn-hall', role: 'hall', group: 'hall', biome: ['snow', 'mine'], tier: ['village', 'town'], max: 1, src: 'village-town/buildings/towns/deepcairn-hall.webp' },
    { id: 'building-deepcairn-miner', role: 'house', group: 'house', place: ['street', 'yard-home'], style: ['talchor', 'nuleth'], biome: ['snow', 'mine'], tier: ['hamlet', 'village', 'town', 'camp'], src: 'village-town/buildings/towns/deepcairn-miner-home.webp' },
    /* R20 · the town hall of each town outside Talchor in its realm's master art (docs/ART-MASTER-REALMS-TH.md · builders/realm_*.py) */
    ...[['haven', 'palfren'], ['nulasa', 'nuleth'], ['nirasa', 'nirtal'], ['nolasa', 'noluth'], ['palasa', 'urathal'], ['vinehollow', 'urathal']]
      .map(([t, style]) => ({ id: 'building-hall-' + t, role: 'hall', group: 'hall', style: [style], only: [t], max: 1, note: 'town hall · ' + style + ' master art' })),
    { id: 'building-northgate-hall', role: 'hall', group: 'hall', biome: ['snow', 'mine'], tier: ['town', 'capital'], max: 1, src: 'village-town/buildings/towns/northgate-hall.webp' },
    { id: 'building-northgate-depot', role: 'warehouse', group: 'warehouse', place: ['street', 'gate', 'yard-work'], style: ['talchor', 'nuleth'], biome: ['snow', 'mine'], tier: ['town', 'capital', 'camp'], src: 'village-town/buildings/towns/northgate-depot.webp' },
    /* batch 3 · Lakenhold (lake capital), Thornwatch (forest camp), Talmir (river-ford fort), Willowshore (lake village), the mills */
    { id: 'building-lakenhold-inn', role: 'inn', group: 'inn', biome: ['lake', 'temperate'], tier: ['town', 'capital'], src: 'village-town/buildings/towns/lakenhold-inn.webp', note: '3 storeys · many windows · grand stair' },
    { id: 'building-lakenhold-shop', role: 'shop', group: 'shop', biome: ['lake', 'temperate'], tier: ['town', 'capital'], src: 'village-town/buildings/towns/lakenhold-shop.webp', note: '3 storeys · blue awning shop front' },
    { id: 'building-lakenhold-rowhouse-a', role: 'house', group: 'rowhouse', place: ['street', 'market'], biome: ['lake', 'temperate'], tier: ['town', 'capital'], src: 'village-town/buildings/towns/lakenhold-rowhouse-a.webp', note: 'tall narrow · bay window · ground-floor shop' },
    { id: 'building-lakenhold-rowhouse-b', role: 'house', group: 'rowhouse', place: ['street', 'market'], biome: ['lake', 'temperate'], tier: ['town', 'capital'], src: 'village-town/buildings/towns/lakenhold-rowhouse-b.webp', note: 'tall narrow · stepped gable' },
    { id: 'building-lakenhold-rowhouse-c', role: 'house', group: 'rowhouse', place: ['street', 'market'], biome: ['lake', 'temperate'], tier: ['town', 'capital'], src: 'village-town/buildings/towns/lakenhold-rowhouse-c.webp', note: 'tall narrow · ivy · two awnings' },
    { id: 'building-lakenhold-arcane-tower', role: 'guild', group: 'tower', place: ['plaza'], biome: ['lake', 'temperate'], tier: ['capital'], max: 1, src: 'village-town/buildings/towns/lakenhold-arcane-tower.webp', note: 'round tower · two balconies · blue cone roof' },
    // 19 Dec 2026 · each guild town its own guild (create-agrenor-building scripts/guild.py recipes; Fernvale keeps Guild V1)
    { id: 'building-guild-lakenhold', role: 'guild', group: 'guild-hq', place: ['plaza'], biome: ['lake', 'temperate'], tier: ['capital'], max: 1, only: ['lakenhold'], src: 'objects/adventurer-guild.webp', note: 'guild headquarters · pale ashlar + plaster · blue slate hip roofs · bell tower · symmetric' },
    { id: 'building-guild-thornwatch', role: 'guild', group: 'guild-lodge', place: ['camp', 'plaza'], biome: ['forest'], tier: ['hamlet', 'village', 'camp'], max: 1, only: ['thornwatch'], src: 'objects/adventurer-guild.webp', note: 'guild lodge · round logs · shingle roof · porch · antlers · watchtower' },
    { id: 'building-lakenhold-museum', role: 'hall', group: 'museum', place: ['plaza'], biome: ['lake', 'temperate'], tier: ['capital'], max: 1, src: 'village-town/buildings/towns/lakenhold-museum.webp', note: 'column portico · hip roofs · cupola' },
    { id: 'building-thornwatch-inn', role: 'inn', group: 'inn-log', biome: ['forest'], tier: ['hamlet', 'village', 'camp'], src: 'village-town/buildings/towns/thornwatch-inn.webp', note: 'log walls · porch' },
    { id: 'building-thornwatch-log-home', role: 'house', group: 'house-log', place: ['street', 'yard-home', 'forest-edge', 'camp'], biome: ['forest', 'snow'], tier: ALL_TIERS, src: 'village-town/buildings/towns/thornwatch-log-home.webp' },
    { id: 'building-talmir-customs', role: 'hall', group: 'customs', place: ['gate', 'street'], tier: ['town', 'camp'], max: 1, src: 'village-town/buildings/towns/talmir-customs-house.webp', note: 'border customs · blue awning' },
    { id: 'building-talmir-toll-fort', role: 'gate', group: 'fort', place: ['gate', 'roadside'], tier: ['town', 'camp'], max: 1, src: 'village-town/buildings/towns/talmir-toll-fort.webp', note: 'two stone towers either side of the gate hall' },
    { id: 'building-willowshore-infirmary', role: 'healer', group: 'healer', only: ['willowshore'], biome: ['lake', 'coast', 'temperate'], src: 'village-town/buildings/towns/willowshore-infirmary.webp', note: 'healer.py willowshore (20 Dec 2026) · whitewashed timber hall, blue slate, three canvas wards' },
    /* one healer house per town that has one (tools/buildings/healer.py · 20 Dec 2026 · user: no two towns alike in building, plot or yard) */
    { id: 'building-healer-lakenhold', role: 'healer', group: 'healer', only: ['lakenhold'], place: ['plaza', 'street'], biome: ['lake', 'temperate', 'any'], tier: ['capital'], max: 1, note: 'royal hospital · two storeys grey ashlar, blue slate hips, loggia, bell cupola' },
    { id: 'building-healer-northgate', role: 'healer', group: 'healer', only: ['northgate'], biome: ['snow', 'any'], tier: ['town', 'camp'], max: 1, note: 'garrison infirmary · low grey stone, steep slate, end chimneys, stretcher shed' },
    { id: 'building-healer-nirasa', role: 'healer', group: 'healer', only: ['nirasa'], place: ['waterfront', 'street'], biome: ['coast', 'lake', 'any'], tier: ['capital'], max: 1, note: 'harbour clinic on piles · white plaster, blue timber, verandah, lookout' },
    { id: 'building-willowshore-ferry-shelter', role: 'water', group: 'ferry', place: ['waterfront'], biome: ['lake', 'coast'], tier: ['hamlet', 'village', 'town'], max: 1, src: 'village-town/buildings/towns/willowshore-ferry-shelter.webp', note: 'open pavilion on a plank deck · walkable' },
    { id: 'building-brookmere-watermill', role: 'work', group: 'mill', place: ['waterfront', 'farm'], biome: ['temperate', 'lake', 'forest'], tier: ['hamlet', 'village', 'town'], max: 1, src: 'village-town/buildings/towns/brookmere-watermill.webp', note: 'needs a stream on its wheel side' },
    { id: 'building-talchor-sawmill', role: 'work', group: 'sawmill', place: ['yard-work', 'forest-edge'], biome: ['forest', 'temperate'], tier: ['village', 'town', 'camp'], max: 1, src: 'village-town/buildings/towns/talchor-sawmill.webp', note: 'open saw shed + log pile' },
    { id: 'building-fernvale-mill-granary', role: 'farm', group: 'mill', place: ['farm', 'street'], biome: ['temperate', 'plain'], tier: ['hamlet', 'village', 'town'], max: 1, src: 'village-town/buildings/towns/fernvale-mill-granary.webp', note: 'granary + windmill tower' },
    { id: 'building-chapel-blue', role: 'temple', group: 'chapel', place: ['plaza', 'temple-grounds'], biome: ['temperate', 'lake', 'coast'], tier: ['village', 'town'], max: 1, note: 'blue-slate chapel with bell tower' },
    /* the inn of each town · Hotel V5 family (.claude/skills/create-agrenor-building/scripts/hotel.py recipes, standard
       references/variety.md · 20 Dec 2026): one per town, `only` that town, so the town's 2D inn place always gets its own
       (js/town3d/layouts/town.js prefers it). Fernvale keeps Hotel V5 itself (layouts/fernvale.js). Shared atlas agrenor-atlas-v1 */
    ...INN_TOWNS.map(([t, note]) => ({ id: 'building-inn-' + t, role: 'inn', group: 'inn-v5', style: ['common'], tier: ALL_TIERS, only: [t], note })),
    ...[1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ id: 'building-villager-' + i, role: 'house', group: 'house', place: ['street', 'yard-home', 'garden'], tier: ['hamlet', 'village', 'town'], biome: ['temperate', 'forest', 'plain', 'lake', 'coast'], src: `village-town/buildings/npc-house-${i}.webp` })),
    /* regional villager houses · tools/buildings/regional_houses.py (20 Dec 2026): homes for the realms that had none of their own
       (ART-DIRECTION-SETTLEMENTS §3 R2–R6), plus two more Talchor shapes. Different footprint, storeys, roof form and entrance per house */
    ...[['ura-veranda', 'terracotta plaster on a river-stone plinth · thatch hip · veranda'], ['ura-longhouse', 'long single storey · thatch · porch on posts · cloth hangings'],
      ['ura-granary-home', 'house + raised granary on staddle stones under one thatch'], ['ura-twostorey', 'two storeys · timber gallery on two sides · thatch hip']]
      .map(([n, note]) => ({ id: 'building-' + n, role: 'house', group: 'house', place: ['street', 'yard-home', 'farm'], style: ['urathal'], biome: ['plain', 'temperate', 'lake', 'swamp'], note })),
    ...[['nol-courtyard', 'honey brick + lime-wash · flat roof · walled court with a wagon arch · pennant'], ['nol-flat', 'two storeys stepped back · roof terrace · vigas'],
      ['nol-tilehouse', 'low honey-tile hip · brick arcade porch']]
      .map(([n, note]) => ({ id: 'building-' + n, role: 'house', group: 'house', place: ['street', 'yard-home', 'market'], style: ['noluth'], biome: ['plain', 'temperate'], note })),
    ...[['nir-clapboard', 'sea-green clapboard on sandstone · low upturned shingles · buoys'], ['nir-balcony', 'two storeys · iron-railed balcony'],
      ['nir-pilehouse', 'raised on dark timber piles · long porch · stair'],
      /* 24 Dec 2026 · more homes, each with its own shape, paint and trade (user: the houses outside Talchor look bland) */
      ['nir-boathouse', 'boat builder · double gates in sandstone · dwelling above · lake blue'], ['nir-twin', 'two hulls side by side · cream · slate porch'], ['nir-lookout', 'pilot · three-storey watch tower + low wing · white'],
      ['nir-corner', 'two hulls at right angles · planked porch in the angle · rust red'], ['nir-netloft', 'netmaker · long, low, bare boards · net loft over the door'], ['nir-captain', 'skipper · two storeys · full bay · railed porches · lake blue'], ['nir-cottage', 'ferryman · small ochre cottage · porch under the roof']]
      .map(([n, note]) => ({ id: 'building-' + n, role: 'house', group: 'house', place: ['street', 'waterfront', 'yard-home'], style: ['nirtal'], biome: ['lake', 'coast', 'swamp', 'temperate'], note })),
    ...[['pal-narrow', 'three storeys · gable to the street · hoist beam · loading doors'], ['pal-warehouse-home', 'twin gables · loading arch · warehouse mark'],
      ['pal-corner', 'corner tower wing with hip roof + two-storey wing'], ['pal-merchant', 'white stepped gable · warm tile · merchant front'],
      ['pal-captain', 'low white house · stepped gable · captain\'s porch'], ['pal-step', 'narrow white house · stepped gable to the street']]
      .map(([n, note]) => ({ id: 'building-' + n, role: 'house', group: 'house', place: ['street', 'waterfront', 'market'], style: ['palfren'], biome: ['coast', 'lake'], tier: ['village', 'town', 'capital'], note })),
    ...[['nul-granite', 'granite + log upper · very steep snowy slate · wind porch'], ['nul-loghouse', 'long two storeys · snow dormers · woodpile shelter'],
      ['nul-porch', 'single storey granite · steep slate down low · gabled wind porch'],
      ['nul-tall', 'tall granite + log upper · steep snowy roof'], ['nul-house', 'two storeys · logs on granite · snow-kick eaves']]
      .map(([n, note]) => ({ id: 'building-' + n, role: 'house', group: 'house', place: ['street', 'yard-home'], style: ['nuleth'], biome: ['snow', 'mine'], note })),
    { id: 'building-tal-semi', role: 'house', group: 'house', place: ['street', 'yard-home'], biome: ['temperate', 'forest', 'plain', 'lake', 'coast'], tier: ['village', 'town', 'capital'], note: 'semi-detached pair cottage · two doors · red tile' },
    { id: 'building-tal-bay', role: 'house', group: 'house', place: ['street', 'garden'], biome: ['temperate', 'forest', 'plain', 'lake'], note: 'stone + half-timber · two-storey bay window · green tile hip' },
  ]);
  /* one forge per town (tools/buildings/forge.py + forge_recipes.py, 20 Dec 2026 · user: every town's forge different in body, plot and yard).
     Each body's site.json carries `plot` (size, fence model, surface, gate side) and `yard` ([prop, x, z, rot], GLB frame, door side +z).
     Not placed in any town map yet: a later pass adds forge places to the towns (user chose models first, 20 Dec). */
  const FG = { kind: 'building', role: 'smith', group: 'smith', tier: SETTLED, season: ['any'], place: ['street', 'yard-work'] };
  add(FG, [
    { id: 'building-forge-brookmere', only: ['brookmere'], style: ['talchor'], biome: ['temperate'], note: "farrier's forge · long low half-timber · green tiles · lean-to shed · hedge" },
    { id: 'building-forge-willowshore', only: ['willowshore'], style: ['talchor'], biome: ['lake'], note: 'one storey · white boards · hipped blue slate · lake deck · picket' },
    { id: 'building-forge-deepcairn', only: ['deepcairn'], style: ['talchor'], biome: ['mine'], note: 'all stone · steep grey slate · shed on the west · ore pile and cart · no fence' },
    { id: 'building-forge-northgate', only: ['northgate'], style: ['talchor'], biome: ['snow'], note: 'garrison armoury forge · long stone + half-timber · armour racks · blue banner · stone court' },
    { id: 'building-forge-thornwatch', only: ['thornwatch'], style: ['talchor'], biome: ['forest'], tier: ALL_TIERS, note: 'log forge · terracotta · log lean-to · charcoal kiln · rail fence' },
    { id: 'building-forge-lakenhold', only: ['lakenhold'], style: ['talchor'], biome: ['lake'], note: 'royal smithy · stone + plaster · hipped blue slate · stone arcade · iron railing' },
    { id: 'building-forge-haven', only: ['haven'], style: ['palfren'], biome: ['coast'], note: 'tall white-washed warehouse forge · hoist beam · anchors · flagstones' },
    { id: 'building-forge-nirasa', only: ['nirasa'], style: ['nirtal'], biome: ['lake'], note: 'green clapboard on sandstone · low green roof · deck · buoy sign · boardwalk' },
    { id: 'building-forge-nolasa', only: ['nolasa'], style: ['noluth'], biome: ['plain'], note: 'honey brick · low hipped honey tiles · striped canvas work area · trade flag · wheels' },
    { id: 'building-forge-palasa', only: ['palasa'], style: ['urathal'], biome: ['plain'], note: 'red plaster on river stone · hipped dark tiles · water wheel works the bellows' },
    { id: 'building-forge-vinehollow', only: ['vinehollow'], style: ['urathal'], biome: ['plain'], note: 'small red-plaster forge · straw-coloured roof · barrel hoops for the wine · vine trellis' },
    { id: 'building-forge-nulasa', only: ['nulasa'], style: ['nuleth'], biome: ['snow'], note: 'granite + log upper · very steep dark slate · closed porch · carved wall sign · palisade' },
  ]);
  for (const e of E) e.file = DIR + e.id + '.glb.gz';
  /* props · hero_house.py / mira_house.py / market.py / kit.py / street.py */
  const P = { kind: 'prop', style: ['common'], biome: ['any'], tier: ALL_TIERS, season: ['any'] };
  add(P, [
    /* street furniture (street.py · batch 1 · decor/*.webp) */
    { id: 'street-well', role: 'water', with: ['any'], place: ['plaza', 'street', 'yard-home', 'farm'], max: 2, src: 'village-town/decor/well.webp' },
    { id: 'street-notice-board', role: 'sign', with: ['guild', 'hall', 'inn'], place: ['plaza', 'street', 'gate'], max: 2, src: 'village-town/decor/v1-notice-board.webp' },
    { id: 'street-signpost', role: 'sign', with: ['any'], place: ['roadside', 'gate', 'street'], max: 2, src: 'village-town/decor/signpost.webp' },
    { id: 'street-woodpile', role: 'yard', with: ['house', 'inn', 'smith', 'bakery'], place: ['yard-home', 'yard-work', 'camp'], biome: ['any'], src: 'village-town/decor/woodpile.webp', w: 1.5 },
    { id: 'street-cart', role: 'goods', with: ['market', 'smith', 'shop', 'farm'], place: ['market', 'street', 'yard-work', 'farm', 'roadside'], max: 3, src: 'village-town/decor/cart.webp' },
    { id: 'street-hay-bales', role: 'farm', with: ['farm', 'smith', 'house'], place: ['farm', 'yard-work', 'yard-home'], biome: ['temperate', 'plain', 'forest', 'any'], tier: ['hamlet', 'village', 'town', 'camp'], src: 'village-town/decor/hay.webp' },
    { id: 'street-rain-barrel', role: 'water', with: ['house', 'bakery', 'healer', 'shop'], place: ['yard-home', 'garden', 'street'], src: 'village-town/decor/v1-rain-barrel.webp' },
    { id: 'street-wheelbarrow', role: 'farm', with: ['house', 'farm'], place: ['garden', 'farm', 'yard-home'], tier: ['hamlet', 'village', 'town'], src: 'village-town/decor/v1-wheelbarrow.webp' },
    /* batch 2 street furniture */
    { id: 'street-lamp-post', role: 'light', with: ['any'], place: ['street', 'plaza', 'market', 'gate', 'temple-grounds'], tier: ['village', 'town', 'capital'], w: 1.5, src: 'village-town/decor/lamp-post.webp' },
    { id: 'street-bench', role: 'plaza', with: ['fountain', 'temple', 'any'], place: ['plaza', 'garden', 'street', 'temple-grounds', 'waterfront'], tier: ['village', 'town', 'capital'], src: 'village-town/decor/bench.webp' },
    { id: 'street-market-stall-red', role: 'goods', with: ['market'], place: ['market', 'plaza'], tier: ['village', 'town', 'capital'], group: 'stall', src: 'village-town/decor/market-stall-red.webp' },
    { id: 'street-market-stall-blue', role: 'goods', with: ['market'], place: ['market', 'plaza'], tier: ['village', 'town', 'capital'], group: 'stall', style: ['talchor'], src: 'village-town/decor/market-stall-blue.webp', note: 'Talchor blue accent' },
    { id: 'street-town-gate-stone', kind: 'prop', role: 'gate', with: ['gate'], place: ['gate'], style: ['talchor'], tier: ['town', 'capital'], max: 2, src: 'village-town/decor/v1-town-gate-stone.webp', note: 'opening 3.2 m between the towers is walkable' },
    { id: 'street-town-gate-timber', role: 'gate', with: ['gate'], place: ['gate'], style: ['talchor'], tier: ['hamlet', 'village', 'town'], biome: ['temperate', 'forest', 'plain', 'lake', 'coast'], max: 2, src: 'village-town/decor/v1-town-gate-timber.webp' },
    /* batch 4 · walls, fences and gates (tools/buildings/walls.py): straight pieces are 4 m segments that chain end to end */
    { id: 'wall-fence-picket', role: 'fence', with: ['house', 'any'], place: ['yard-home', 'garden', 'perimeter'], biome: ['temperate', 'lake', 'coast', 'plain'], tier: ['hamlet', 'village', 'town'], src: 'village-town/decor/fence-picket.webp', note: 'white-washed · 4 m segment' },
    { id: 'wall-fence-wood', role: 'fence', with: ['house', 'farm', 'any'], place: ['yard-home', 'yard-work', 'garden', 'perimeter'], biome: ['temperate', 'forest', 'lake', 'plain', 'mine'], tier: ['hamlet', 'village', 'town', 'camp'], src: 'village-town/props/picket-fence.webp', note: 'dark plank · 4 m segment' },
    { id: 'wall-fence-rail', role: 'fence', with: ['farm', 'any'], place: ['farm', 'roadside', 'perimeter'], biome: ['temperate', 'plain', 'forest', 'snow', 'mine', 'lake'], src: 'objects/fence-wood-long.webp', note: 'field fence · 4 m segment' },
    { id: 'wall-fence-iron', role: 'fence', with: ['temple', 'hall', 'guild', 'house'], place: ['garden', 'plaza', 'temple-grounds'], tier: ['town', 'capital'], src: 'village-town/props/iron-fence.webp', note: 'railing on a stone plinth · 4 m segment' },
    { id: 'wall-stone-wall-low', role: 'wall', with: ['farm', 'house', 'any'], place: ['farm', 'garden', 'roadside', 'perimeter'], src: 'village-town/decor/stone-wall-low.webp', note: 'dry stone · 4 m segment' },
    { id: 'wall-palisade', role: 'wall', with: ['gate', 'any'], place: ['perimeter', 'camp'], biome: ['forest', 'snow', 'mine', 'temperate', 'swamp'], tier: ['hamlet', 'village', 'camp'], src: 'world/watchtower.webp', note: 'sharpened stakes · 4 m segment' },
    { id: 'wall-city-wall', role: 'wall', with: ['gate'], place: ['perimeter'], style: ['talchor', 'nuleth'], tier: ['town', 'capital'], note: 'curtain wall with walkway · 4 m segment' },
    { id: 'wall-city-wall-tower', role: 'tower', with: ['gate'], place: ['perimeter'], style: ['talchor', 'nuleth'], tier: ['town', 'capital'], note: 'square tower for a joint' },
    { id: 'wall-city-wall-tower-round', role: 'tower', with: ['gate'], place: ['perimeter'], style: ['talchor', 'nuleth'], tier: ['town', 'capital'], note: 'round corner tower · slate cone' },
    { id: 'wall-gatehouse', role: 'gate', with: ['gate'], place: ['gate'], style: ['talchor', 'nuleth'], tier: ['town', 'capital'], max: 1, src: 'village-town/buildings/mirnul-gatehouse.webp', note: 'arch 3 m wide is walkable · pairs with wall-city-wall' },
    { id: 'wall-village-gate', role: 'gate', with: ['gate'], place: ['gate'], biome: ['temperate', 'forest', 'plain', 'lake'], tier: ['hamlet', 'village'], max: 1, src: 'scenes/dialogue/village-gate.webp', note: 'pairs with wall-fence-wood / wall-palisade' },
    { id: 'wall-gate-mine', role: 'gate', with: ['gate'], place: ['gate'], biome: ['mine'], tier: ['hamlet', 'village', 'town', 'camp'], max: 1, src: 'village-town/decor/gate-mine.webp' },
    { id: 'wall-gate-forest', role: 'gate', with: ['gate'], place: ['gate', 'forest-edge'], biome: ['forest'], tier: ['hamlet', 'village', 'camp'], max: 1, src: 'village-town/decor/gate-forest.webp' },
    { id: 'wall-gate-swamp', role: 'gate', with: ['gate'], place: ['gate'], biome: ['swamp'], tier: ['hamlet', 'village', 'camp'], max: 1, src: 'village-town/decor/gate-swamp.webp' },
    { id: 'wall-gate-coast', role: 'gate', with: ['gate'], place: ['gate', 'waterfront'], biome: ['coast'], tier: ['hamlet', 'village', 'town'], max: 1, src: 'village-town/decor/gate-coast.webp' },
    { id: 'wall-gate-ruins', role: 'gate', with: ['any'], place: ['roadside', 'forest-edge'], tier: ['camp'], max: 1, src: 'village-town/decor/gate-ruins.webp', note: 'ancient ruin entrance, not a lived-in town gate' },
    { id: 'wall-gate-frost', role: 'gate', with: ['gate'], place: ['gate'], biome: ['snow'], tier: ['hamlet', 'village', 'camp'], max: 1, src: 'village-town/decor/gate-frost.webp' },
    { id: 'wall-watchtower', role: 'tower', with: ['gate', 'any'], place: ['roadside', 'perimeter', 'camp'], biome: ['forest', 'temperate', 'plain', 'snow', 'mine'], max: 1, src: 'world/watchtower.webp', note: 'with its own palisade ring' },
    /* batch 5 · low plants (tools/buildings/trees.py, foliage atlas v2) */
    { id: 'plant-bush', role: 'garden', with: ['any'], place: ['garden', 'yard-home', 'street', 'roadside', 'forest-edge', 'plaza'], biome: ['temperate', 'forest', 'plain', 'lake', 'coast'], src: 'village-town/nature/bush-small.webp', file: 'village-town/3d/plant-bush.glb' },
    { id: 'plant-juniper', role: 'garden', with: ['any'], place: ['garden', 'yard-home', 'roadside', 'forest-edge', 'gate'], biome: ['snow', 'mine', 'forest'], note: 'low dark-green juniper · cold hills (20 Dec 2026)' },
    { id: 'plant-bush-flowers', role: 'garden', with: ['house', 'inn', 'temple', 'healer', 'any'], place: ['garden', 'yard-home', 'plaza', 'temple-grounds'], biome: ['temperate', 'plain', 'lake', 'coast'], season: ['spring', 'summer'], tier: SETTLED, src: 'village-town/nature/w1-bush-flowers.webp', file: 'village-town/3d/plant-bush-flowers.glb' },
    { id: 'plant-hedge', role: 'garden', with: ['house', 'temple', 'hall', 'any'], place: ['garden', 'yard-home', 'perimeter', 'plaza'], biome: ['temperate', 'plain', 'lake', 'coast'], tier: SETTLED, src: 'village-town/decor/hedge-row.webp', file: 'village-town/3d/plant-hedge.glb', note: '4 m long, chains like a fence' },
    { id: 'plant-reeds', role: 'water', with: ['any'], place: ['waterfront'], biome: ['swamp', 'lake', 'coast', 'temperate'], src: 'village-town/nature/w1-reeds.webp', file: 'village-town/3d/plant-reeds.glb', note: 'no blocker · water edge only' },
    { id: 'plant-tall-grass', role: 'garden', with: ['any'], place: ['roadside', 'forest-edge', 'farm', 'camp'], biome: ['temperate', 'plain', 'forest', 'swamp', 'lake'], season: ['spring', 'summer', 'autumn'], src: 'village-town/nature/tall-grass.webp', file: 'village-town/3d/plant-tall-grass.glb', note: 'no blocker' },
    /* batch 7 · festival + trail props (tools/buildings/decor2.py → decor-*.glb) */
    { id: 'decor-festival-bell-game', role: 'festival', with: ['any'], place: ['plaza', 'market'], tier: ['village', 'town', 'capital'], max: 1, src: 'village-town/decor/festival-bell-game.webp', note: 'bell-ringing game stall' },
    { id: 'decor-festival-flower-arch', role: 'festival', with: ['any'], place: ['plaza', 'street', 'temple-grounds', 'garden'], tier: SETTLED, max: 2, src: 'village-town/decor/festival-flower-arch.webp', note: 'walk-through arch (posts block)' },
    { id: 'decor-festival-lantern-line', role: 'festival', with: ['any'], place: ['plaza', 'street', 'market', 'waterfront'], tier: SETTLED, src: 'village-town/decor/festival-lantern-line.webp', note: 'paper lanterns on a rope between two posts' },
    { id: 'decor-festival-pennant-line', role: 'festival', with: ['any'], place: ['plaza', 'street', 'market'], tier: SETTLED, src: 'village-town/decor/festival-pennant-line.webp', note: 'cloth pennants between two posts' },
    { id: 'decor-festival-ribbon-pole', role: 'festival', with: ['any'], place: ['plaza'], tier: SETTLED, max: 1, src: 'village-town/decor/festival-ribbon-pole.webp', note: 'maypole-style ribbon pole' },
    { id: 'decor-festival-stage', role: 'festival', with: ['any'], place: ['plaza', 'market'], tier: ['village', 'town', 'capital'], max: 1, src: 'village-town/decor/festival-stage.webp', note: 'walkable plank stage with steps' },
    { id: 'decor-trail-bedroll-pack', role: 'yard', place: ['camp', 'roadside', 'forest-edge'], tier: ['camp'], with: ['any'], src: 'village-town/decor/trail-bedroll-pack.webp', note: 'bedroll + backpack' },
    { id: 'decor-trail-cairn', role: 'sign', place: ['roadside', 'forest-edge', 'camp'], tier: ALL_TIERS, with: ['any'], biome: ['temperate', 'forest', 'plain', 'snow', 'mine'], src: 'village-town/decor/trail-cairn.webp', note: 'stacked stones with a red cloth' },
    { id: 'decor-trail-map-shelter', role: 'sign', place: ['roadside', 'gate', 'camp'], tier: ALL_TIERS, with: ['gate', 'any'], max: 1, src: 'village-town/decor/trail-map-shelter.webp', note: 'route map under a little roof' },
    { id: 'decor-trail-milestone', role: 'sign', place: ['roadside', 'gate'], tier: ALL_TIERS, with: ['any'], src: 'village-town/decor/trail-milestone.webp', note: 'stone with a carved compass star' },
    { id: 'decor-trail-tent', role: 'yard', place: ['camp', 'forest-edge'], tier: ['camp'], with: ['any'], biome: ['temperate', 'forest', 'plain', 'swamp', 'lake', 'coast'], src: 'village-town/decor/trail-tent.webp', note: 'olive canvas A-frame' },
    { id: 'decor-trail-watch-platform', role: 'tower', place: ['camp', 'roadside', 'forest-edge', 'perimeter'], tier: ['hamlet', 'village', 'camp'], with: ['any'], max: 1, src: 'village-town/decor/trail-watch-platform.webp', note: 'raised plank lookout with ladder' },
    /* batch 8 · farm crops (9 kinds × growth stage 1 sprout … 4 ripe, one plot cell each) + garden pieces (tools/buildings/garden.py → garden-*.glb) */
    { id: 'garden-crop-cabbage-1', role: 'farm', group: 'crop-cabbage', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake', 'snow'], tier: ALL_TIERS, src: 'crops/cabbage-1.webp', note: 'growth stage 1/4' },
    { id: 'garden-crop-cabbage-2', role: 'farm', group: 'crop-cabbage', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake', 'snow'], tier: ALL_TIERS, src: 'crops/cabbage-2.webp', note: 'growth stage 2/4' },
    { id: 'garden-crop-cabbage-3', role: 'farm', group: 'crop-cabbage', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake', 'snow'], tier: ALL_TIERS, src: 'crops/cabbage-3.webp', note: 'growth stage 3/4' },
    { id: 'garden-crop-cabbage-4', role: 'farm', group: 'crop-cabbage', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake', 'snow'], tier: ALL_TIERS, src: 'crops/cabbage-4.webp', note: 'growth stage 4/4' },
    { id: 'garden-crop-carrot-1', role: 'farm', group: 'crop-carrot', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake', 'forest'], tier: ALL_TIERS, src: 'crops/carrot-1.webp', note: 'growth stage 1/4' },
    { id: 'garden-crop-carrot-2', role: 'farm', group: 'crop-carrot', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake', 'forest'], tier: ALL_TIERS, src: 'crops/carrot-2.webp', note: 'growth stage 2/4' },
    { id: 'garden-crop-carrot-3', role: 'farm', group: 'crop-carrot', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake', 'forest'], tier: ALL_TIERS, src: 'crops/carrot-3.webp', note: 'growth stage 3/4' },
    { id: 'garden-crop-carrot-4', role: 'farm', group: 'crop-carrot', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake', 'forest'], tier: ALL_TIERS, src: 'crops/carrot-4.webp', note: 'growth stage 4/4' },
    { id: 'garden-crop-herb-1', role: 'farm', group: 'crop-herb', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['any'], tier: ALL_TIERS, src: 'crops/herb-1.webp', note: 'growth stage 1/4' },
    { id: 'garden-crop-herb-2', role: 'farm', group: 'crop-herb', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['any'], tier: ALL_TIERS, src: 'crops/herb-2.webp', note: 'growth stage 2/4' },
    { id: 'garden-crop-herb-3', role: 'farm', group: 'crop-herb', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['any'], tier: ALL_TIERS, src: 'crops/herb-3.webp', note: 'growth stage 3/4' },
    { id: 'garden-crop-herb-4', role: 'farm', group: 'crop-herb', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['any'], tier: ALL_TIERS, src: 'crops/herb-4.webp', note: 'growth stage 4/4' },
    { id: 'garden-crop-lettuce-1', role: 'farm', group: 'crop-lettuce', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake', 'coast'], tier: ALL_TIERS, src: 'crops/lettuce-1.webp', note: 'growth stage 1/4' },
    { id: 'garden-crop-lettuce-2', role: 'farm', group: 'crop-lettuce', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake', 'coast'], tier: ALL_TIERS, src: 'crops/lettuce-2.webp', note: 'growth stage 2/4' },
    { id: 'garden-crop-lettuce-3', role: 'farm', group: 'crop-lettuce', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake', 'coast'], tier: ALL_TIERS, src: 'crops/lettuce-3.webp', note: 'growth stage 3/4' },
    { id: 'garden-crop-lettuce-4', role: 'farm', group: 'crop-lettuce', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake', 'coast'], tier: ALL_TIERS, src: 'crops/lettuce-4.webp', note: 'growth stage 4/4' },
    { id: 'garden-crop-potato-1', role: 'farm', group: 'crop-potato', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'snow', 'mine', 'forest'], tier: ALL_TIERS, src: 'crops/potato-1.webp', note: 'growth stage 1/4' },
    { id: 'garden-crop-potato-2', role: 'farm', group: 'crop-potato', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'snow', 'mine', 'forest'], tier: ALL_TIERS, src: 'crops/potato-2.webp', note: 'growth stage 2/4' },
    { id: 'garden-crop-potato-3', role: 'farm', group: 'crop-potato', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'snow', 'mine', 'forest'], tier: ALL_TIERS, src: 'crops/potato-3.webp', note: 'growth stage 3/4' },
    { id: 'garden-crop-potato-4', role: 'farm', group: 'crop-potato', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'snow', 'mine', 'forest'], tier: ALL_TIERS, src: 'crops/potato-4.webp', note: 'growth stage 4/4' },
    { id: 'garden-crop-pumpkin-1', role: 'farm', group: 'crop-pumpkin', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'forest'], tier: ALL_TIERS, src: 'crops/pumpkin-1.webp', note: 'growth stage 1/4' },
    { id: 'garden-crop-pumpkin-2', role: 'farm', group: 'crop-pumpkin', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'forest'], tier: ALL_TIERS, src: 'crops/pumpkin-2.webp', note: 'growth stage 2/4' },
    { id: 'garden-crop-pumpkin-3', role: 'farm', group: 'crop-pumpkin', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'forest'], tier: ALL_TIERS, src: 'crops/pumpkin-3.webp', note: 'growth stage 3/4' },
    { id: 'garden-crop-pumpkin-4', role: 'farm', group: 'crop-pumpkin', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'forest'], tier: ALL_TIERS, src: 'crops/pumpkin-4.webp', note: 'growth stage 4/4' },
    { id: 'garden-crop-strawberry-1', role: 'farm', group: 'crop-strawberry', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake'], tier: ALL_TIERS, src: 'crops/strawberry-1.webp', note: 'growth stage 1/4' },
    { id: 'garden-crop-strawberry-2', role: 'farm', group: 'crop-strawberry', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake'], tier: ALL_TIERS, src: 'crops/strawberry-2.webp', note: 'growth stage 2/4' },
    { id: 'garden-crop-strawberry-3', role: 'farm', group: 'crop-strawberry', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake'], tier: ALL_TIERS, src: 'crops/strawberry-3.webp', note: 'growth stage 3/4' },
    { id: 'garden-crop-strawberry-4', role: 'farm', group: 'crop-strawberry', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake'], tier: ALL_TIERS, src: 'crops/strawberry-4.webp', note: 'growth stage 4/4' },
    { id: 'garden-crop-tomato-1', role: 'farm', group: 'crop-tomato', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'coast'], tier: ALL_TIERS, src: 'crops/tomato-1.webp', note: 'growth stage 1/4' },
    { id: 'garden-crop-tomato-2', role: 'farm', group: 'crop-tomato', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'coast'], tier: ALL_TIERS, src: 'crops/tomato-2.webp', note: 'growth stage 2/4' },
    { id: 'garden-crop-tomato-3', role: 'farm', group: 'crop-tomato', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'coast'], tier: ALL_TIERS, src: 'crops/tomato-3.webp', note: 'growth stage 3/4' },
    { id: 'garden-crop-tomato-4', role: 'farm', group: 'crop-tomato', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'coast'], tier: ALL_TIERS, src: 'crops/tomato-4.webp', note: 'growth stage 4/4' },
    { id: 'garden-crop-wheat-1', role: 'farm', group: 'crop-wheat', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake'], tier: ALL_TIERS, src: 'crops/wheat-1.webp', note: 'growth stage 1/4' },
    { id: 'garden-crop-wheat-2', role: 'farm', group: 'crop-wheat', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake'], tier: ALL_TIERS, src: 'crops/wheat-2.webp', note: 'growth stage 2/4' },
    { id: 'garden-crop-wheat-3', role: 'farm', group: 'crop-wheat', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake'], tier: ALL_TIERS, src: 'crops/wheat-3.webp', note: 'growth stage 3/4' },
    { id: 'garden-crop-wheat-4', role: 'farm', group: 'crop-wheat', with: ['house', 'any'], place: ['farm', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'lake'], tier: ALL_TIERS, src: 'crops/wheat-4.webp', note: 'growth stage 4/4' },
    { id: 'garden-scarecrow', role: 'farm', with: ['any'], place: ['farm'], max: 2, src: 'scarecrow.webp' },
    { id: 'garden-raised-vegetable-bed', role: 'garden', with: ['any'], place: ['garden', 'yard-home', 'farm'], src: 'village-town/decor/raised-vegetable-bed.webp' },
    { id: 'garden-flower-bed', role: 'garden', with: ['any'], place: ['garden', 'plaza', 'yard-home', 'temple-grounds'], src: 'village-town/decor/flower-bed.webp' },
    { id: 'garden-flower-box', role: 'garden', with: ['any'], place: ['street', 'yard-home', 'plaza', 'market'], src: 'village-town/decor/flower-box.webp' },
    { id: 'garden-chicken-coop', role: 'farm', with: ['any'], place: ['yard-home', 'farm'], max: 2, src: 'village-town/decor/backyard-chicken-coop.webp' },
    { id: 'garden-pond-lilies', role: 'water', with: ['any'], place: ['garden', 'farm', 'forest-edge', 'waterfront'], max: 1, src: 'village-town/decor/pond-lilies.webp' },
    { id: 'garden-garden-pond', role: 'water', with: ['any'], place: ['garden', 'plaza', 'temple-grounds'], max: 1, tier: ['town', 'capital'], src: 'village-town/garden-pond.webp' },
    { id: 'garden-stone-planter', role: 'garden', with: ['any'], place: ['plaza', 'street', 'temple-grounds'], tier: ['town', 'capital'], src: 'village-town/decor/chorasa-stone-planter.webp' },
    /* batch 9 · trade (tools/buildings/trade.py → trade-*.glb) · pieces with no src are procedural */
    { id: 'trade-stall-equipment', role: 'goods', place: ['market', 'plaza'], with: ['market', 'smith', 'guild'], tier: ['town', 'capital'], max: 1, note: 'weapons and gear' },
    { id: 'trade-stall-materials', role: 'goods', place: ['market', 'yard-work'], with: ['market', 'smith'], tier: SETTLED, max: 1, note: 'ingots, planks, coal' },
    { id: 'trade-orders-board', role: 'goods', place: ['market', 'plaza', 'gate'], with: ['market', 'guild', 'hall'], tier: ['village', 'town', 'capital'], max: 1, note: 'trade orders / requests board' },
    { id: 'trade-crates-barrel', role: 'goods', place: ['market', 'yard-work', 'street', 'waterfront', 'gate'], with: ['any'], tier: ALL_TIERS, src: 'village-town/props/crates-barrel.webp' },
    { id: 'trade-veg-stand', role: 'goods', place: ['market', 'street', 'plaza'], with: ['market', 'any'], biome: ['temperate', 'plain', 'lake', 'coast', 'forest'], tier: ALL_TIERS, src: 'village-town/decor/v1-veg-stand.webp' },
    { id: 'trade-fish-rack', role: 'goods', place: ['waterfront', 'yard-work'], with: ['any'], biome: ['coast', 'lake', 'swamp'], tier: ALL_TIERS, src: 'village-town/decor/willowshore-fish-rack.webp' },
    { id: 'trade-ore-trough', role: 'goods', place: ['yard-work', 'market'], with: ['smith', 'any'], biome: ['mine', 'snow'], tier: ALL_TIERS, src: 'village-town/decor/deepcairn-ore-trough.webp' },
    { id: 'trade-caravan-wagon', role: 'goods', place: ['market', 'gate', 'roadside', 'camp'], with: ['market', 'inn', 'any'], tier: ALL_TIERS, max: 2, note: 'covered wagon of a travelling trader' },
    { id: 'trade-scales-table', role: 'goods', place: ['market'], with: ['market'], tier: ['village', 'town', 'capital'], max: 1, note: 'brass balance, weights, ledger' },
    { id: 'trade-merchant-tent', role: 'goods', place: ['market', 'plaza', 'camp'], with: ['market', 'any'], tier: ALL_TIERS, max: 2, note: 'striped canvas trading tent' },
    { id: 'trade-sack-pile', role: 'goods', place: ['market', 'yard-work', 'farm', 'waterfront'], with: ['market', 'any'], tier: ALL_TIERS, note: 'grain sacks' },
    { id: 'trade-goods-pallet', role: 'goods', place: ['market', 'waterfront', 'gate', 'yard-work'], with: ['warehouse', 'market', 'any'], tier: ['town', 'capital', 'camp'], note: 'crates and barrel under a rope net' },
    { id: 'trade-money-changer', role: 'goods', place: ['market', 'plaza'], with: ['market'], tier: ['town', 'capital'], max: 1, note: 'coin table under a parasol' },
    { id: 'trade-trade-chest', role: 'goods', place: ['market', 'yard-work', 'camp'], with: ['market', 'any'], tier: ALL_TIERS, max: 1, note: 'open chest of coins' },
    /* batch 10 · war / military (tools/buildings/war.py → war-*.glb) · procedural, no 2D source */
    { id: 'war-weapon-rack', role: 'military', place: ['yard-work', 'gate', 'camp'], with: ['smith', 'gate', 'guild'], tier: ALL_TIERS, max: 2, note: 'swords, spears and shields on a rack' },
    { id: 'war-training-dummy', role: 'military', place: ['yard-work', 'camp', 'perimeter'], with: ['guild', 'gate'], tier: ALL_TIERS, max: 3, note: 'straw training dummy with a shield' },
    { id: 'war-archery-target', role: 'military', place: ['yard-work', 'camp', 'perimeter'], with: ['guild', 'gate'], tier: ALL_TIERS, max: 2, note: 'archery butt with arrows' },
    { id: 'war-army-tent', role: 'military', place: ['camp', 'perimeter'], with: ['gate', 'any'], tier: ['town', 'capital', 'camp'], max: 4, note: 'army ridge tent with a red pennant' },
    { id: 'war-catapult', role: 'military', place: ['camp', 'perimeter', 'gate'], with: ['gate'], tier: ['capital', 'camp'], max: 1, note: 'siege catapult with stones' },
    { id: 'war-ballista', role: 'military', place: ['perimeter', 'gate', 'camp'], with: ['gate'], tier: ['town', 'capital', 'camp'], max: 2, note: 'ballista on a turning post' },
    { id: 'war-barricade', role: 'military', place: ['gate', 'perimeter', 'camp', 'street'], with: ['gate', 'any'], tier: ALL_TIERS, max: 4, note: 'stake barricade (cheval de frise), only in wartime or at a gate' },
    { id: 'war-banner', role: 'military', place: ['camp', 'gate', 'plaza'], with: ['gate', 'hall'], tier: ALL_TIERS, max: 2, note: 'tall war banner on a stone foot' },
    { id: 'war-brazier', role: 'military', place: ['gate', 'camp', 'perimeter'], with: ['gate', 'any'], tier: ALL_TIERS, max: 3, note: 'iron fire brazier on legs' },
    { id: 'war-spear-stack', role: 'military', place: ['camp', 'gate', 'yard-work'], with: ['gate', 'guild'], tier: ALL_TIERS, max: 3, note: 'spears stacked in a teepee, shield leaning' },
    { id: 'war-supply-crates', role: 'military', place: ['camp', 'yard-work', 'gate'], with: ['warehouse', 'gate', 'any'], tier: ALL_TIERS, max: 2, note: 'army crates, barrel, arrow bundle, sack' },
    /* batch 11 · governance / civic (tools/buildings/gov.py → gov-*.glb) · procedural, no 2D source */
    { id: 'gov-proclamation-board', role: 'civic', place: ['plaza', 'gate', 'market'], with: ['hall', 'any'], tier: ALL_TIERS, max: 1, note: 'roofed board with decrees and the realm crest' },
    { id: 'gov-podium', role: 'civic', place: ['plaza'], with: ['hall', 'fountain'], tier: ['town', 'capital'], max: 1, note: 'speaker\'s platform with lectern and banners (walkable)' },
    { id: 'gov-stocks', role: 'civic', place: ['plaza', 'market'], with: ['hall', 'any'], tier: ['village', 'town', 'capital'], max: 1, note: 'the stocks (pillory) with a bench' },
    { id: 'gov-tax-desk', role: 'civic', place: ['gate', 'market', 'plaza'], with: ['hall', 'gate', 'market'], tier: ['town', 'capital'], max: 1, note: 'tax collector desk: ledger, coins, strongbox' },
    { id: 'gov-sentry-box', role: 'civic', place: ['gate', 'perimeter'], with: ['gate', 'hall'], tier: ['town', 'capital', 'camp'], max: 2, note: 'guard booth with spear and lantern' },
    { id: 'gov-flagpole', role: 'civic', place: ['plaza', 'gate'], with: ['hall', 'gate'], tier: ALL_TIERS, max: 1, note: 'realm flag on a stepped stone base' },
    { id: 'gov-boundary-stone', role: 'civic', place: ['roadside', 'perimeter', 'gate'], with: ['any'], tier: ALL_TIERS, max: 1, note: 'carved boundary stone with the crest' },
    { id: 'gov-law-stele', role: 'civic', place: ['plaza', 'temple-grounds'], with: ['hall', 'temple'], tier: ['town', 'capital'], max: 1, note: 'engraved law tablet on a plinth' },
    { id: 'gov-throne-dais', role: 'civic', place: ['plaza'], with: ['hall'], tier: ['capital'], max: 1, note: 'lord\'s seat on a dais under a red canopy (hall interiors or open-air court)' },
    /* batch 12 · canal, outdoor stairs and the last yard props (tools/buildings/decor3.py → decor-*.glb) · bridges/stairs run along x (-nw picture), turn a quarter for -ne */
    { id: 'decor-canal-bridge-stone', role: 'water', place: ['waterfront', 'street'], with: ['any'], tier: ['town', 'capital'], max: 3, src: 'village-town/decor/canal-bridge-stone-nw.webp', note: 'humped stone canal bridge, walkable deck' },
    { id: 'decor-canal-bridge-wood', role: 'water', place: ['waterfront', 'street', 'garden', 'forest-edge'], with: ['any'], tier: ALL_TIERS, max: 3, src: 'village-town/decor/canal-bridge-wood-nw.webp', note: 'arched timber footbridge, walkable deck' },
    { id: 'decor-canal-drain', role: 'water', place: ['waterfront'], with: ['any'], tier: ['town', 'capital'], max: 2, src: 'village-town/decor/canal-drain-sw.webp', note: 'stone drain outlet with an iron grate' },
    { id: 'decor-canal-hand-pump', role: 'water', place: ['waterfront', 'street', 'yard-home', 'plaza'], with: ['house', 'any'], tier: ALL_TIERS, max: 2, src: 'village-town/decor/canal-hand-pump.webp', note: 'iron hand pump on a stone block' },
    { id: 'decor-canal-mooring-posts', role: 'water', place: ['waterfront'], with: ['warehouse', 'any'], tier: ALL_TIERS, max: 3, src: 'village-town/decor/canal-mooring-posts.webp', note: 'two bollards with rope' },
    { id: 'decor-canal-sluice-gate', role: 'water', place: ['waterfront', 'farm'], with: ['farm', 'any'], tier: ALL_TIERS, max: 1, src: 'village-town/decor/canal-sluice-gate.webp', note: 'timber sluice gate with gear and crank' },
    { id: 'decor-canal-waterwheel', role: 'water', place: ['waterfront', 'yard-work', 'farm'], with: ['farm', 'warehouse'], tier: ALL_TIERS, max: 1, src: 'village-town/decor/canal-waterwheel.webp', note: 'free-standing water wheel on an A-frame' },
    { id: 'decor-outdoor-stairs-stone', role: 'street', place: ['street', 'plaza', 'temple-grounds'], with: ['any'], tier: ['town', 'capital'], max: 2, src: 'village-town/decor/outdoor-stairs-stone-nw.webp', note: 'five stone steps up to a terrace, walkable' },
    { id: 'decor-outdoor-stairs-ruin', role: 'street', place: ['forest-edge', 'roadside', 'temple-grounds'], with: ['any'], tier: ALL_TIERS, max: 1, src: 'village-town/decor/outdoor-stairs-ruin-nw.webp', note: 'broken mossy stone steps, walkable' },
    { id: 'decor-stepping-stones', role: 'garden', place: ['garden', 'yard-home', 'waterfront', 'forest-edge'], with: ['house', 'any'], tier: ALL_TIERS, max: 2, src: 'village-town/decor/stepping-stones.webp', note: 'five flat stones in grass (decor only, walk over)' },
    { id: 'decor-chopping-block', role: 'yard', place: ['yard-home', 'yard-work'], with: ['house', 'smith', 'any'], tier: ALL_TIERS, max: 1, src: 'village-town/decor/v1-chopping-block.webp', note: 'stump with an axe and split logs' },
    { id: 'decor-laundry-line', role: 'yard', place: ['yard-home'], with: ['house', 'inn'], tier: ALL_TIERS, max: 1, src: 'village-town/decor/v1-laundry-line.webp', note: 'washing on a line, basket' },
    { id: 'decor-rowboat', role: 'water', place: ['waterfront'], with: ['any'], tier: ALL_TIERS, biome: ['coast', 'lake', 'swamp'], max: 2, src: 'village-town/decor/v1-rowboat.webp', note: 'rowboat with oar and net (on the bank or moored)' },
    { id: 'decor-banner-pole', role: 'street', place: ['street', 'plaza', 'gate', 'market'], with: ['any'], tier: ['town', 'capital'], max: 4, src: 'village-town/decor/banner-pole.webp', note: 'blue banner with a gold star on a pole' },
    /* landmark signatures (kit.py YARDS) */
    { id: 'kit-anvil-stand', role: 'work', with: ['smith'], sig: true, place: ['yard-work'] },
    { id: 'kit-quench-barrel', role: 'work', with: ['smith'], sig: true, place: ['yard-work'] },
    { id: 'kit-coal-pile', role: 'work', with: ['smith'], place: ['yard-work'] },
    { id: 'kit-ore-cart', role: 'work', with: ['smith'], place: ['yard-work', 'roadside'], biome: ['any'], w: 1.4 },
    { id: 'kit-sign-forge', role: 'sign', with: ['smith'], sig: true, place: ['yard-work', 'street'], style: ['talchor'] },
    /* forge yard props (tools/buildings/forge.py PROPS, 20 Dec 2026) · each forge's site.json `yard` places its own set */
    ...['anvil', 'quench', 'grindstone', 'bench', 'tools', 'woodpile', 'barrels', 'keg', 'coal', 'ingots'].map(n => ({ id: 'forge-' + n, role: 'work', with: ['smith'], place: ['yard-work'] })),
    { id: 'forge-weapons', role: 'military', with: ['smith', 'gate'], place: ['yard-work'], tier: ['town', 'capital', 'camp'], note: 'swords and spears on a rack' },
    { id: 'forge-armor', role: 'military', with: ['smith'], place: ['yard-work'], tier: ['town', 'capital'], note: 'armour stand' },
    { id: 'forge-horseshoe', role: 'work', with: ['smith', 'farm'], place: ['yard-work', 'roadside'], tier: ['hamlet', 'village', 'town'], note: "farrier's post and hitching rail" },
    { id: 'forge-orepile', role: 'work', with: ['smith'], place: ['yard-work'], biome: ['mine', 'snow'], note: 'ore heap on a short rail' },
    { id: 'forge-anchor', role: 'water', with: ['smith', 'warehouse'], place: ['yard-work', 'waterfront'], biome: ['coast', 'lake'], note: "ship's anchor on a trestle, chain coil" },
    { id: 'forge-kiln', role: 'work', with: ['smith'], place: ['yard-work', 'forest-edge', 'camp'], biome: ['forest'], note: 'smoking charcoal kiln' },
    { id: 'forge-hoops', role: 'work', with: ['smith'], place: ['yard-work'], style: ['urathal'], note: 'barrel hoops on a rack (wine country)' },
    { id: 'forge-wheels', role: 'goods', with: ['smith', 'market'], place: ['yard-work', 'roadside'], style: ['noluth', 'common'], biome: ['plain'], note: 'spare caravan wheels on a rack' },
    { id: 'forge-screen', role: 'yard', with: ['smith', 'house'], place: ['yard-work', 'yard-home'], style: ['nuleth', 'talchor'], biome: ['snow', 'forest'], note: 'log wind screen' },
    { id: 'forge-buoy', role: 'sign', with: ['smith'], place: ['yard-work', 'waterfront'], style: ['nirtal'], note: 'painted buoy hung as a sign' },
    { id: 'forge-trellis', role: 'garden', with: ['smith', 'house'], place: ['yard-work', 'garden'], biome: ['plain', 'temperate'], note: 'vine trellis' },
    { id: 'forge-banner', role: 'civic', with: ['smith', 'hall'], place: ['yard-work', 'street'], tier: ['town', 'capital'], note: 'banner on a pole (default blue)' },
    { id: 'forge-flag', role: 'civic', with: ['smith', 'market'], place: ['yard-work', 'street'], style: ['noluth'], note: 'striped trade-contract flag' },
    ...[['banner', 'northgate'], ['banner', 'lakenhold'], ['banner', 'nulasa'], ['armor', 'northgate'], ['armor', 'lakenhold'], ['flag', 'nolasa']]
      .map(([n, t]) => ({ id: `forge-${n}-${t}`, role: n === 'armor' ? 'military' : 'civic', with: ['smith'], place: ['yard-work'], only: [t], note: n + " in the town's colours" })),
    { id: 'kit-shop-awning-blue', role: 'goods', with: ['shop'], sig: true, place: ['street'], style: ['talchor'] },
    { id: 'kit-display-table', role: 'goods', with: ['shop', 'market'], sig: true, place: ['street', 'market'] },
    { id: 'kit-sign-shop', role: 'sign', with: ['shop'], sig: true, place: ['street'], style: ['talchor'] },
    { id: 'kit-bread-oven', role: 'work', with: ['bakery'], sig: true, place: ['yard-work'] },
    { id: 'kit-flour-sacks', role: 'goods', with: ['bakery', 'market'], sig: true, place: ['yard-work', 'market'] },
    { id: 'kit-bread-table', role: 'goods', with: ['bakery'], place: ['street', 'market'] },
    { id: 'kit-sign-bakery', role: 'sign', with: ['bakery'], sig: true, place: ['street'], style: ['talchor'] },
    { id: 'kit-herb-rack', role: 'work', with: ['healer'], sig: true, place: ['garden', 'yard-work'] },
    { id: 'kit-herb-pots', role: 'garden', with: ['healer', 'house'], place: ['garden', 'street'] },
    { id: 'kit-garden-bed', role: 'garden', with: ['healer', 'bakery', 'house'], place: ['garden', 'yard-home'], biome: ['temperate', 'forest', 'plain', 'coast', 'any'] },
    { id: 'kit-sign-healer', role: 'sign', with: ['healer'], sig: true, place: ['street'], style: ['talchor'] },
    { id: 'kit-sign-market', role: 'sign', with: ['market'], sig: true, place: ['market'], style: ['talchor'] },
    { id: 'kit-sign-temple', role: 'sign', with: ['temple'], sig: true, place: ['temple-grounds'], style: ['talchor'] },
    { id: 'kit-brazier', role: 'light', with: ['temple', 'guild', 'gate'], place: ['temple-grounds', 'gate', 'camp', 'plaza'] },
    { id: 'kit-statue', role: 'plaza', with: ['temple', 'fountain'], place: ['plaza', 'temple-grounds'], tier: ['town', 'capital'], max: 2 },
    { id: 'kit-offering-table', role: 'plaza', with: ['temple'], sig: true, place: ['temple-grounds'], style: ['talchor'] },
    { id: 'kit-street-lamp', role: 'light', with: ['any'], place: ['street', 'plaza', 'market', 'temple-grounds'], tier: ['village', 'town', 'capital'], w: 1.5 },
    { id: 'kit-flower-bed', role: 'garden', with: ['fountain', 'temple', 'house'], place: ['plaza', 'garden', 'temple-grounds'], biome: ['temperate', 'forest', 'plain', 'coast', 'lake', 'any'] },
    /* market goods (market.py) */
    ...['stall-produce', 'stall-goods', 'stall-cloth'].map(p => ({ id: 'market-' + p, role: 'goods', with: ['market'], sig: p === 'stall-produce', place: ['market', 'plaza'], tier: ['village', 'town', 'capital'], group: 'stall' })),
    ...['fruit-crate', 'orange-crate', 'grain-sacks', 'barrel'].map(p => ({ id: 'market-' + p, role: 'goods', with: ['market', 'shop', 'inn'], place: ['market', 'street', 'yard-work'] })),
    { id: 'market-chalkboard', role: 'sign', with: ['market', 'inn', 'shop'], place: ['market', 'street'] },
    { id: 'market-shop-awning', role: 'goods', with: ['market'], place: ['market', 'street'], style: ['talchor'] },
    /* home yards (hero_house.py, mira_house.py) */
    ...['crate', 'crate-stack', 'barrel', 'sack'].map(p => ({ id: 'hero-' + p, role: 'goods', with: ['any'], place: ['yard-home', 'yard-work', 'market', 'street'] })),
    ...['woodshed', 'lean-to', 'workbench', 'chopping-stumps'].map(p => ({ id: 'hero-' + p, role: 'yard', with: ['house', 'smith'], place: ['yard-home', 'yard-work'] })),
    { id: 'hero-awning', role: 'yard', with: ['house', 'shop'], place: ['yard-home', 'street'], style: ['talchor'] },
    ...['weapon-rack', 'training-dummy', 'shield'].map(p => ({ id: 'hero-' + p, role: 'yard', with: ['guild', 'smith', 'house'], place: ['yard-work', 'camp'], max: 2 })),
    ...['flower-pot', 'bush'].map(p => ({ id: 'hero-' + p, role: 'garden', with: ['any'], place: ['yard-home', 'street', 'garden', 'plaza'] })),
    ...['garden-bench', 'planter', 'flower-bush', 'lupins'].map(p => ({ id: 'mira-' + p, role: 'garden', with: ['house', 'healer', 'fountain'], place: ['garden', 'plaza', 'yard-home'], biome: ['temperate', 'forest', 'plain', 'coast', 'lake', 'any'] })),
    /* the item shop's goods (item_shop.py, 19 Dec 2026): placed only by its own yard (SHOP_YARD in layouts/fernvale.js) for now, so the
       generated towns stay as they are; drop `only` to let other towns' shops use them */
    ...['display-table', 'goods-crate', 'flower-barrel', 'basket', 'barrels'].map(p => ({ id: 'shop-' + p, role: 'goods', with: ['shop'], place: ['street', 'market'], only: ['fernvale'] })),
    /* each town shop's own goods (item_shops.py) */
    ...['cloth-rack'].map(n => ({ id: 'shop-brookmere-' + n, role: 'goods', with: ['shop'], place: ['street', 'market'], only: ['brookmere'] })),
    ...['net-post'].map(n => ({ id: 'shop-willowshore-' + n, role: 'goods', with: ['shop'], place: ['street', 'market'], only: ['willowshore'] })),
    ...['oil-barrels', 'tool-rack'].map(n => ({ id: 'shop-deepcairn-' + n, role: 'goods', with: ['shop'], place: ['street', 'market'], only: ['deepcairn'] })),
    ...['pelt-rack'].map(n => ({ id: 'shop-thornwatch-' + n, role: 'goods', with: ['shop'], place: ['street', 'market'], only: ['thornwatch'] })),
    ...['display-cart'].map(n => ({ id: 'shop-lakenhold-' + n, role: 'goods', with: ['shop'], place: ['street', 'market'], only: ['lakenhold'] })),
    ...['rope-crates', 'salt-barrels'].map(n => ({ id: 'shop-haven-' + n, role: 'goods', with: ['shop'], place: ['street', 'market'], only: ['haven'] })),
    ...['buoy-post'].map(n => ({ id: 'shop-nirasa-' + n, role: 'goods', with: ['shop'], place: ['street', 'market'], only: ['nirasa'] })),
    ...['spice-sacks'].map(n => ({ id: 'shop-nolasa-' + n, role: 'goods', with: ['shop'], place: ['street', 'market'], only: ['nolasa'] })),
    ...['amphora-rack', 'vine-arbour'].map(n => ({ id: 'shop-palasa-' + n, role: 'goods', with: ['shop'], place: ['street', 'market'], only: ['palasa'] })),
    ...['barrel-cradle'].map(n => ({ id: 'shop-vinehollow-' + n, role: 'goods', with: ['shop'], place: ['street', 'market'], only: ['vinehollow'] })),
    ...['fur-sled', 'wind-screen'].map(n => ({ id: 'shop-nulasa-' + n, role: 'goods', with: ['shop'], place: ['street', 'market'], only: ['nulasa'] })),
    /* temple yard decor (temples.py): placed only by its temple's own `yard` list above (role plaza keeps them out of random lot decor) */
    { id: 'temple-herb-altar', role: 'plaza', with: ['temple'], place: ['temple-grounds'], only: ['fernvale'], max: 1, note: "Sister Orla's earth altar: herb pots, candles, offering bowl" },
    { id: 'temple-lake-pool', role: 'plaza', with: ['temple'], place: ['temple-grounds'], only: ['lakenhold'], max: 1, note: 'marble reflecting pool with lotus pads · 6 × 2.2 m' },
    { id: 'temple-lake-obelisk', role: 'plaza', with: ['temple'], place: ['temple-grounds'], only: ['lakenhold'], max: 2, note: 'marble obelisk, gold cap, royal blue plaque' },
    { id: 'temple-frost-brazier', role: 'plaza', with: ['temple'], place: ['temple-grounds'], only: ['northgate'], max: 2, note: 'iron brazier on a granite drum · fire fx' },
    { id: 'temple-prayer-cairn', role: 'plaza', with: ['temple'], place: ['temple-grounds'], only: ['northgate'], max: 1, note: "pilgrims' cairn with prayer ribbons and a sun stone" },
    /* healer yards, one set per town (tools/buildings/healer.py <town>:<prop> · 20 Dec 2026) */
    ...[['fernvale', { sign: 'sign', 'herb-planter': 'garden', bench: 'garden', basin: 'water' }], ['lakenhold', { sign: 'sign', 'stretcher-cart': 'work', 'bay-tub': 'garden', trough: 'water' }],
      ['willowshore', { sign: 'sign', 'laundry-line': 'yard', 'wash-tub': 'work', 'cot-stack': 'goods' }], ['northgate', { sign: 'sign', 'supply-sled': 'goods', brazier: 'light', woodstack: 'work' }],
      ['nirasa', { sign: 'sign', rowboat: 'water', 'water-jars': 'goods', 'net-rack': 'work' }]]
      .flatMap(([t, P]) => Object.entries(P).map(([p, role]) => ({ id: `healer-${t}-${p}`, role, with: ['healer'], place: ['garden', 'yard-work', 'street'], only: [t], ...(p === 'sign' ? { sig: true } : {}) }))),
    { id: 'shop-lean-to', role: 'yard', with: ['shop'], place: ['yard-work'], only: ['fernvale'], note: 'tiled store shed against a gable · the painting has it on the east gable' },
    // 20 Dec 2026 · market yard goods per town (market_hall.py · placed by layouts/markets.js MARKET_YARD)
    ...['barrel', 'chalkboard', 'crate-stack', 'flower-crate', 'fruit-crates', 'grain-sacks', 'herb-pots'].map(p => ({ id: 'market-fernvale-' + p, role: 'goods', with: ['market'], place: ['market'], only: ['fernvale'] })),
    ...['fish-crates', 'lobster-pots', 'net-rack', 'rope-coil', 'rowboat'].map(p => ({ id: 'market-haven-' + p, role: 'goods', with: ['market'], place: ['market'], only: ['haven'] })),
    ...['bales', 'cargo-net', 'hand-cart', 'jar-rack'].map(p => ({ id: 'market-nirasa-' + p, role: 'goods', with: ['market'], place: ['market'], only: ['nirasa'] })),
    ...['caravan', 'hay-bales', 'spice-sacks', 'trough'].map(p => ({ id: 'market-nolasa-' + p, role: 'goods', with: ['market'], place: ['market'], only: ['nolasa'] })),
    ...['balance', 'pumpkins', 'sack-stack', 'veg-cart', 'wine-barrels'].map(p => ({ id: 'market-palasa-' + p, role: 'goods', with: ['market'], place: ['market'], only: ['palasa'] })),
    ...['firewood', 'fur-frame', 'ingot-crates', 'sledge'].map(p => ({ id: 'market-nulasa-' + p, role: 'goods', with: ['market'], place: ['market'], only: ['nulasa'] })),
    ...['crate-cart', 'crest-board', 'flower-stand', 'money-changer'].map(p => ({ id: 'market-lakenhold-' + p, role: 'goods', with: ['market'], place: ['market'], only: ['lakenhold'] })),
    { id: 'mira-fence', role: 'garden', with: ['house'], place: ['garden', 'yard-home'] },
    { id: 'mira-sign-post', role: 'sign', with: ['house', 'shop'], place: ['garden', 'street'] },
    ...['book-stack', 'scroll-barrel'].map(p => ({ id: 'mira-' + p, role: 'goods', with: ['house', 'guild', 'shop'], place: ['yard-home', 'street'], max: 2 })),
  ]);
  /* fence run pieces (17 Dec 2026 · towngen fencePlan): 2 m and 1 m lengths, an end / corner post and an open gate for each fence
     kind, so a yard's fence fits its plot exactly. place 'fence-run' keeps them out of yard and street picks: only fencePlan places them */
  for (const base of ['wall-fence-picket', 'wall-fence-wood', 'wall-fence-rail', 'wall-fence-iron', 'wall-stone-wall-low', 'plant-hedge']) {
    const e0 = E.find(e => e.id === base);
    for (const sfx of ['-2', '-1', '-post', '-gate']) {
      if (base === 'plant-hedge' && sfx === '-post') continue;
      E.push({ ...e0, id: base + sfx, place: ['fence-run'], with: ['any'], file: undefined, max: undefined, w: undefined, src: e0.src,
        note: { '-2': '2 m piece', '-1': '1 m piece', '-post': 'end / corner post', '-gate': 'open gate · opening walkable' }[sfx] });
    }
  }
  for (const e of E) if (!e.file) e.file = DIR + e.id + '.glb';
  /* trees · trees.py (foliage atlas agrenor-foliage-v3) · nature/*.webp */
  const T = { kind: 'tree', role: 'tree', style: ['common'], tier: ALL_TIERS, with: ['any'] };
  add(T, [
    { id: 'tree-oak', place: ['plaza', 'roadside', 'forest-edge', 'farm', 'yard-home'], biome: ['temperate', 'forest', 'plain'], season: ['spring', 'summer'], group: 'oak', src: 'village-town/nature/w1-oak-tree.webp', w: 1.6 },
    { id: 'tree-broadleaf', place: ['roadside', 'forest-edge', 'farm', 'garden'], biome: ['temperate', 'forest', 'plain', 'lake'], season: ['spring', 'summer'], group: 'oak', src: 'village-town/nature/broadleaf.webp', w: 1.4 },
    { id: 'tree-old-oak', place: ['plaza', 'forest-edge', 'temple-grounds'], biome: ['temperate', 'forest'], season: ['spring', 'summer'], max: 1, src: 'village-town/nature/old-oak.webp', note: 'one ancient tree per map: a landmark' },
    { id: 'tree-round', place: ['plaza', 'street', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'coast', 'lake'], season: ['spring', 'summer'], group: 'round', src: 'village-town/nature/tree-round.webp', w: 1.5 },
    { id: 'tree-round-b', place: ['plaza', 'street', 'garden', 'yard-home'], biome: ['temperate', 'plain', 'coast', 'lake'], season: ['spring', 'summer'], group: 'round', src: 'village-town/nature/tree-round-2.webp', w: 1.5 },
    { id: 'tree-autumn', place: ['plaza', 'roadside', 'forest-edge', 'garden'], biome: ['temperate', 'forest', 'plain'], season: ['autumn'], src: 'village-town/nature/w1-autumn-tree.webp' },
    { id: 'tree-blossom', place: ['plaza', 'garden', 'temple-grounds', 'street'], biome: ['temperate', 'plain', 'lake'], season: ['spring'], tier: SETTLED, max: 3, src: 'village-town/nature/tree-blossom.webp' },
    { id: 'tree-dead', place: ['roadside', 'forest-edge'], biome: ['swamp', 'mine', 'plain', 'snow'], season: ['autumn', 'winter'], tier: ['hamlet', 'camp'], max: 1, src: 'village-town/nature/w1-dead-tree.webp', note: 'never inside a lived-in town (ART-DIRECTION §1.2: no run-down look)' },
    { id: 'tree-grove', place: ['forest-edge', 'roadside'], biome: ['temperate', 'forest'], season: ['spring', 'summer'], src: 'village-town/nature/w1-oak-grove.webp' },
    { id: 'tree-willow', place: ['waterfront', 'plaza', 'garden'], biome: ['swamp', 'lake', 'coast'], season: ['spring', 'summer', 'autumn'], max: 3, src: 'village-town/nature/w1-swamp-willow.webp', note: 'by water only (Willowshore)' },
    { id: 'tree-pine', place: ['forest-edge', 'roadside', 'camp'], biome: ['forest', 'mine', 'snow', 'temperate'], season: ['any'], group: 'pine', src: 'village-town/nature/pine.webp', w: 1.3 },
    { id: 'tree-pine-b', place: ['forest-edge', 'roadside', 'camp', 'street'], biome: ['forest', 'mine', 'temperate'], season: ['any'], group: 'pine', src: 'village-town/props/pine-tree.webp' },
    { id: 'tree-conifer', place: ['forest-edge', 'roadside', 'plaza', 'camp'], biome: ['forest', 'mine', 'snow'], season: ['any'], group: 'fir', src: 'village-town/nature/tree-conifer.webp' },
    { id: 'tree-fir', place: ['forest-edge', 'roadside', 'camp'], biome: ['forest', 'mine', 'snow'], season: ['any'], group: 'fir', src: 'village-town/nature/w1-fir-tree.webp' },
    { id: 'tree-snow-pine', place: ['forest-edge', 'roadside', 'plaza', 'camp', 'gate'], biome: ['snow'], season: ['winter'], src: 'village-town/nature/w1-snow-pine.webp', w: 2 },
    /* batch 5 · species with no 2D picture, to widen each biome's choice */
    { id: 'tree-maple', place: ['plaza', 'roadside', 'forest-edge', 'garden'], biome: ['temperate', 'forest', 'lake'], season: ['autumn'], group: 'autumn', note: 'red maple · autumn only' },
    { id: 'tree-birch', place: ['roadside', 'forest-edge', 'garden', 'waterfront'], biome: ['temperate', 'forest', 'lake', 'mine'], season: ['spring', 'summer'], group: 'birch', w: 1.3, note: 'white bark · cool north-temperate' },
    { id: 'tree-cypress', place: ['plaza', 'street', 'temple-grounds', 'garden', 'roadside'], biome: ['plain', 'coast', 'temperate'], season: ['any'], group: 'cypress', note: 'columnar · lines a road or a temple walk' },
    { id: 'tree-apple', place: ['farm', 'yard-home', 'garden'], biome: ['temperate', 'plain', 'lake'], season: ['summer', 'autumn'], tier: ['hamlet', 'village', 'town'], group: 'orchard', w: 1.4, note: 'orchard tree with fruit' },
    { id: 'tree-sapling', place: ['street', 'garden', 'yard-home', 'plaza', 'roadside'], biome: ['temperate', 'plain', 'lake', 'forest', 'coast'], season: ['spring', 'summer'], group: 'young', note: 'young broadleaf · fills narrow spots' },
    /* 20 Dec 2026 · regional variants (user: more tree variety that still suits each town's style) · no 2D picture */
    { id: 'tree-linden', place: ['street', 'plaza', 'roadside', 'temple-grounds'], biome: ['temperate', 'lake', 'plain'], season: ['spring', 'summer'], group: 'linden', w: 1.4, note: 'tall oval lime tree · the classic street and square tree' },
    { id: 'tree-beech', place: ['forest-edge', 'plaza', 'roadside'], biome: ['temperate', 'forest'], season: ['spring', 'summer'], group: 'beech', w: 1.5, note: 'smooth grey bark · deep green dome' },
    { id: 'tree-copper-beech', place: ['plaza', 'garden', 'temple-grounds'], biome: ['temperate', 'lake'], season: ['spring', 'summer', 'autumn'], tier: SETTLED, group: 'beech', max: 1, note: 'wine-red leaves · one showpiece per town' },
    { id: 'tree-elm', place: ['roadside', 'street', 'farm', 'forest-edge'], biome: ['temperate', 'plain', 'lake'], season: ['spring', 'summer'], group: 'elm', w: 1.2, note: 'tall trunk, wide flat-topped crown · lines roads and fields' },
    { id: 'tree-hazel', place: ['garden', 'yard-home', 'forest-edge', 'roadside'], biome: ['temperate', 'forest', 'lake'], season: ['spring', 'summer'], group: 'shrub-tree', note: 'low multi-stem hazel clump' },
    { id: 'tree-blossom-b', place: ['plaza', 'garden', 'temple-grounds', 'street'], biome: ['temperate', 'plain', 'lake'], season: ['spring'], tier: SETTLED, group: 'blossom', max: 3, note: 'wide spreading cherry · spring only' },
    { id: 'tree-autumn-gold', place: ['plaza', 'roadside', 'forest-edge', 'garden', 'street'], biome: ['temperate', 'forest', 'plain', 'lake'], season: ['autumn'], group: 'autumn', note: 'yellow-gold autumn crown with orange patches' },
    { id: 'tree-birch-gold', place: ['roadside', 'forest-edge', 'garden', 'waterfront'], biome: ['temperate', 'forest', 'lake', 'mine', 'snow'], season: ['autumn'], group: 'birch', note: 'white bark · golden autumn birch' },
    { id: 'tree-alder', place: ['waterfront', 'roadside', 'forest-edge'], biome: ['lake', 'swamp', 'coast', 'temperate'], season: ['spring', 'summer'], group: 'alder', w: 1.3, note: 'dark oval crown · grows by water' },
    { id: 'tree-poplar', place: ['roadside', 'street', 'farm', 'waterfront'], biome: ['plain', 'lake', 'temperate'], season: ['spring', 'summer', 'autumn'], group: 'poplar', w: 1.3, note: 'Lombardy poplar · leafy column lining roads and fields' },
    { id: 'tree-olive', place: ['plaza', 'garden', 'yard-home', 'farm', 'street', 'temple-grounds'], style: ['urathal', 'noluth', 'palfren'], biome: ['plain', 'coast'], season: ['any'], group: 'olive', w: 1.6, note: 'silver-green olive · warm south and west only' },
    { id: 'tree-umbrella-pine', place: ['plaza', 'roadside', 'forest-edge', 'street', 'temple-grounds'], style: ['urathal', 'noluth', 'palfren'], biome: ['plain', 'coast'], season: ['any'], group: 'umbrella', w: 1.4, note: 'stone pine · tall bare trunk, flat parasol crown' },
    { id: 'tree-holm-oak', place: ['plaza', 'street', 'roadside', 'forest-edge'], biome: ['coast', 'plain'], season: ['any'], group: 'oak', w: 1.4, note: 'evergreen oak · dense dark dome' },
    { id: 'tree-windswept-pine', place: ['forest-edge', 'roadside', 'waterfront'], biome: ['coast'], season: ['any'], group: 'pine', w: 1.6, note: 'sea pine bent by the wind · coast only' },
    { id: 'tree-spruce', place: ['forest-edge', 'roadside', 'camp', 'gate'], biome: ['forest', 'mine', 'snow'], season: ['spring', 'summer', 'autumn'], group: 'fir', w: 1.4, note: 'tall narrow dark spruce' },
    { id: 'tree-larch', place: ['forest-edge', 'roadside', 'camp'], biome: ['mine', 'forest', 'snow'], season: ['spring', 'summer'], group: 'larch', note: 'light-green airy conifer of the cold hills' },
    { id: 'tree-snow-spruce', place: ['forest-edge', 'roadside', 'camp', 'gate', 'plaza'], biome: ['snow'], season: ['winter'], group: 'snow', w: 1.6, note: 'narrow spruce under heavy snow' },
    { id: 'tree-snow-fir-young', place: ['street', 'plaza', 'yard-home', 'garden', 'gate', 'roadside'], biome: ['snow'], season: ['winter'], group: 'snow', w: 1.4, note: 'small snowy fir · street and yard tree of winter towns' },
    { id: 'tree-birch-winter', place: ['roadside', 'forest-edge', 'garden', 'street', 'plaza'], biome: ['snow'], season: ['winter'], group: 'birch', note: 'bare white birch with snow on its twigs' },
    { id: 'tree-rowan', place: ['garden', 'yard-home', 'street', 'roadside'], biome: ['mine', 'snow', 'forest', 'temperate'], season: ['summer', 'autumn'], tier: ['hamlet', 'village', 'town', 'camp'], group: 'rowan', note: 'small tree with red berry clusters · northern yards' },
  ]);
  for (const e of E) if (!e.file) e.file = DIR + e.id + '.glb';
  /* ---------- towns: style per ART-DIRECTION-SETTLEMENTS §9.1 · biome per town-builder BIOME_OF + place sheets §7 ---------- */
  const TOWNS = {
    fernvale: { style: 'talchor', biome: 'temperate', tier: 'village' }, brookmere: { style: 'talchor', biome: 'temperate', tier: 'village' },
    lakenhold: { style: 'talchor', biome: 'lake', tier: 'capital' }, willowshore: { style: 'talchor', biome: 'lake', tier: 'village' },
    deepcairn: { style: 'talchor', biome: 'mine', tier: 'village' }, northgate: { style: 'talchor', biome: 'snow', tier: 'town' },
    thornwatch: { style: 'talchor', biome: 'forest', tier: 'camp' }, haven: { style: 'palfren', biome: 'coast', tier: 'capital' },
    vinehollow: { style: 'urathal', biome: 'plain', tier: 'village' }, palasa: { style: 'urathal', biome: 'plain', tier: 'capital' },
    nirasa: { style: 'nirtal', biome: 'lake', tier: 'capital' }, nolasa: { style: 'noluth', biome: 'plain', tier: 'capital' },
    nulasa: { style: 'nuleth', biome: 'snow', tier: 'capital' },
    talmir: { style: 'talchor', biome: 'temperate', tier: 'town' },   /* river-ford border forts (js/realm-proposals.js fort_* 'Talmir') */
  };
  /* biome 'mine' and 'snow' are both cold hills: snow-only trees may stand in a mine village, not the other way round */
  const BIOME_ALSO = { mine: ['snow'], lake: ['temperate'], coast: [], swamp: [], snow: [], forest: ['temperate'], plain: ['temperate'], temperate: [] };   /* trees list real biomes only, never 'any' */
  const SEASON_OF = { snow: 'winter' };   /* default look of a town: summer, snow towns winter · pass { season } to change it */
  function contextFor(town, over) {
    const t = TOWNS[town] || { style: 'talchor', biome: 'temperate', tier: 'village' };
    return Object.assign({ town, season: SEASON_OF[t.biome] || 'summer' }, t, over || {});
  }
  /* ---------- does an entry fit a town? (style · biome · tier · season · only) ---------- */
  const has = (list, v) => !list || list.includes(v);
  function fits(e, ctx) {
    if (!ctx) return true;
    if (e.only && !e.only.includes(ctx.town)) return false;
    if (ctx.style && !(e.style.includes('common') || e.style.includes(ctx.style))) return false;
    if (ctx.biome && !(e.biome.includes('any') || e.biome.includes(ctx.biome) || (BIOME_ALSO[ctx.biome] || []).some(b => e.biome.includes(b)))) return false;
    if (ctx.tier && !has(e.tier, ctx.tier)) return false;
    if (ctx.season && !(e.season.includes('any') || e.season.includes(ctx.season))) return false;
    return true;
  }
  function match(e, q) {
    if (!q) return true;
    if (q.id && e.id !== q.id) return false;
    if (q.kind && e.kind !== q.kind) return false;
    if (q.role && e.role !== q.role) return false;
    if (q.group && e.group !== q.group) return false;
    if (q.place && !(e.place || []).includes(q.place)) return false;
    if (q.with && !((e.with || []).includes(q.with) || (e.with || []).includes('any'))) return false;
    if (q.sig !== undefined && !!e.sig !== q.sig) return false;
    return true;
  }
  const list = (q, ctx) => E.filter(e => match(e, q) && fits(e, ctx));
  /* seeded random (mulberry32) so a town looks the same on every visit */
  function rng(seed) { let a = (typeof seed === 'string' ? [...seed].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) : seed | 0) >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
  /* pick: weighted, avoids ids in `used` (a Map id → count or a Set) while anything unused fits, and respects max */
  function pick(q, ctx, seed, used) {
    const R = typeof seed === 'function' ? seed : rng(seed ?? 1), n = id => used ? (used.get ? used.get(id) || 0 : used.has(id) ? 1 : 0) : 0;
    let c = list(q, ctx).filter(e => !e.max || n(e.id) < e.max); if (!c.length) return null;
    const fresh = c.filter(e => !n(e.id)); if (fresh.length) c = fresh;
    let t = R() * c.reduce((s, e) => s + (e.w || 1), 0);
    for (const e of c) { t -= e.w || 1; if (t <= 0) return note(e, used) } return note(c[c.length - 1], used);
  }
  function note(e, used) { if (used) used.set ? used.set(e.id, (used.get(e.id) || 0) + 1) : used.add(e.id); return e }
  /* the variant of a building role this town uses: one per town, stable, differs between towns where more than one fits */
  function variant(role, ctx, seed) {
    const c = list({ kind: 'building', role }, ctx).filter(e => !e.only); if (!c.length) return null;
    const R = rng(String(seed ?? '') + '|' + (ctx?.town || '') + '|' + role); return c[Math.floor(R() * c.length)];
  }
  /* yard dressing for a building role: every signature prop that fits the town, then n fillers from `with` */
  function dress(role, ctx, seed, n = 3) {
    const R = rng(String(seed ?? '') + '|dress|' + role), used = new Map(), out = [];
    for (const e of list({ kind: 'prop', with: role, sig: true }, ctx)) if ((e.with || []).includes(role)) out.push(note(e, used));
    for (let i = 0; i < n; i++) { const e = pick({ kind: 'prop', with: role }, ctx, R, used); if (e) out.push(e) }
    return out;
  }
  const VOCAB = {
    kind: ['building', 'prop', 'tree'],
    role: ['house', 'inn', 'shop', 'smith', 'bakery', 'healer', 'market', 'temple', 'guild', 'hall', 'warehouse', 'gate', 'wall', 'fence', 'tower', 'fountain', 'street', 'light', 'sign', 'work', 'goods', 'yard', 'garden', 'farm', 'water', 'plaza', 'festival', 'military', 'civic', 'tree'],
    with: ['any', 'house', 'inn', 'shop', 'smith', 'bakery', 'healer', 'market', 'temple', 'guild', 'hall', 'fountain', 'farm', 'gate', 'warehouse'],
    place: ['plaza', 'street', 'market', 'yard-home', 'yard-work', 'garden', 'farm', 'roadside', 'gate', 'waterfront', 'forest-edge', 'camp', 'temple-grounds', 'perimeter', 'fence-run'],
    style: ['common', 'talchor', 'nuleth', 'nirtal', 'noluth', 'urathal', 'palfren', 'texia'],
    biome: ['any', 'temperate', 'snow', 'coast', 'forest', 'swamp', 'mine', 'plain', 'lake'],
    tier: ALL_TIERS, season: ['any', 'spring', 'summer', 'autumn', 'winter'],
  };
  root.AssetCatalog3D = { ENTRIES: E, TOWNS, VOCAB, contextFor, fits, list, pick, variant, dress, rng, byId: id => E.find(e => e.id === id) || null };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.AssetCatalog3D;
})(typeof window !== 'undefined' ? window : globalThis);
