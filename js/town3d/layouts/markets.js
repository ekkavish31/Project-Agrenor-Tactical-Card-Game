// Markets per town (20 Dec 2026 · user: "market ควรมีหลายๆแบบ … สำหรับแต่ละเมืองที่มี ไม่ให้ซ้ำกัน ทั้งตัวอาคาร, เขตที่ดิน, ของตกแต่งในพื้นที่ดิน").
// Every town with a market has its own market hall (tools/buildings/market_hall.py recipe), its own land plot look and its own
// yard goods. Fernvale's market (building-market-fv, rebuilt from the 2D painting) is dressed in fernvale-plan.json with
// MARKET_YARD.fernvale. The five generated capitals get their market hall as a new place in their market district ('~market'),
// beside the district's item shop (each town's own shop, item_shops.py); Lakenhold's stands in the lake harbour district.
// yard = [model, x, z, rot] in the market's GLB frame (x right, +z out of the main door), turned with the building.
const Q = Math.PI / 2;
export const MARKET_YARD = {
  fernvale: [['market-fernvale-fruit-crates', -7.15, 4.85], ['market-fernvale-flower-crate', -2.35, 6.35], ['market-fernvale-flower-crate', -1.35, 6.4], ['market-fernvale-grain-sacks', 2.2, 5.75], ['market-fernvale-barrel', 3, 5.35], ['market-fernvale-crate-stack', 2.9, 6.35], ['market-fernvale-chalkboard', 5.3, 5.8], ['market-fernvale-barrel', 6.55, -2.1], ['market-fernvale-barrel', -7, 3.55], ['market-fernvale-herb-pots', -6.2, 5.8], ['market-fernvale-grain-sacks', 6.6, 3.8, Q], ['market-fernvale-crate-stack', 6.65, -4.5, Q]],
  haven: [['market-haven-net-rack', -7.4, 3.4, Q], ['market-haven-rowboat', 7.6, -1.8, Q], ['market-haven-fish-crates', -1.8, 6.5], ['market-haven-fish-crates', 2.3, 6.4], ['market-haven-rope-coil', 6.5, 5.8], ['market-haven-lobster-pots', 7.4, 3.4], ['market-haven-lobster-pots', -6.6, -3.8], ['market-haven-rope-coil', -6.6, 6]],
  nirasa: [['market-nirasa-cargo-net', -6.3, 4.8], ['market-nirasa-jar-rack', 6.3, 4.5, Q], ['market-nirasa-bales', -6.1, -2, Q], ['market-nirasa-cargo-net', 6.6, -3.2], ['market-nirasa-hand-cart', 2.6, 5.6], ['market-nirasa-jar-rack', -2.8, 5.5]],
  nolasa: [['market-nolasa-caravan', -6.6, 3, Q], ['market-nolasa-hay-bales', -5, 6.2], ['market-nolasa-trough', 5.2, 6], ['market-nolasa-spice-sacks', 4.4, 7], ['market-nolasa-hay-bales', 7.8, -3, Q], ['market-nolasa-spice-sacks', -2.2, 7]],
  palasa: [['market-palasa-balance', -5.7, 4.8], ['market-palasa-sack-stack', 5.8, 4.5], ['market-palasa-wine-barrels', -5.6, -3, Q], ['market-palasa-veg-cart', 2.6, 5.6], ['market-palasa-sack-stack', -2.4, 5.2, Q], ['market-palasa-pumpkins', 5.6, -3.8]],
  nulasa: [['market-nulasa-fur-frame', -4.8, 5.2], ['market-nulasa-sledge', 6.2, -3.5, Q], ['market-nulasa-firewood', -4.3, -2.8, Q], ['market-nulasa-ingot-crates', 6, 5.6], ['market-nulasa-fur-frame', 4.8, 6.6, Q], ['market-nulasa-firewood', -2.4, 6.6]],
  lakenhold: [['market-lakenhold-money-changer', 6.2, 5], ['market-lakenhold-flower-stand', -6.8, 2.2, Q], ['market-lakenhold-crest-board', 5.8, -3, Q], ['market-lakenhold-flower-stand', 1.2, 5.9], ['market-lakenhold-crate-cart', -6.4, -3.2, Q]],
};
// land plot look per town (towngen lotPlan: surf / apron / edge / mood / walk)
const LOT = {
  haven: { surf: 'shingle', apron: 'sand', edge: 'logs', mood: 'rustic', walk: 'gravel' },          // quay fish hall: beach pebbles, sand, log edge
  nirasa: { surf: 'sandstone', apron: 'terracotta', edge: 'kerb', mood: 'tidy', walk: 'sandstone' }, // southern arcade: sandstone court
  nolasa: { surf: 'earth', apron: 'gravel', edge: 'logs', mood: 'rustic', walk: 'gravel' },         // caravan barn: trodden earth yard
  palasa: { surf: 'flag', apron: 'brick', edge: 'brick', mood: 'garden', walk: 'flag' },            // grain exchange: flagstones, brick border
  nulasa: { surf: 'slate', apron: 'cobble', edge: 'stones', mood: 'rustic', walk: 'cobble' },       // northern lodge: slate and boulders
  lakenhold: { surf: 'flag', apron: 'whitetile', edge: 'kerb', mood: 'grand', walk: 'whitetile' },  // royal hall: pale flags, tiled forecourt
};
// which station of which map is the town's market: [district, station id]
const AT = { haven: ['market', 'market'], nirasa: ['market', 'market'], nolasa: ['market', 'market'], palasa: ['market', 'market'], nulasa: ['market', 'market'], lakenhold: ['harbor', 'market'] };

// the market's own look for a station of a town map (TMAP = TownMaps.get()), or null
export function marketPlace(TMAP, id) {
  const a = AT[TMAP.id]; if (!a || a[0] !== TMAP.district || a[1] !== id) return null;
  return { model: 'building-market-' + TMAP.id, kind: 'market', lot: LOT[TMAP.id], yard: MARKET_YARD[TMAP.id] };
}
// the market hall is a place the 2D map has no station for: a new fixed place near the square, trading like the shop
export function extraMarket(TMAP, cat) {
  const a = AT[TMAP.id]; if (!a || a[0] !== TMAP.district || a[1] !== 'market' || !cat.byId('building-market-' + TMAP.id)) return null;
  if (TMAP.acts && !TMAP.acts.market) TMAP.acts.market = ['at:shop'];
  return { id: 'market', kind: 'market', model: 'building-market-' + TMAP.id, at: [0, -17], plot: [19, 15], face: [0, 1], name: TMAP.id === 'lakenhold' ? 'ตลาดหลวงริมท่า' : 'ตลาด', ...marketPlace(TMAP, 'market') };
}
