// Fernvale's fixed plan (17 Dec 2026), read off the village illustration assets/v03/village-map.webp (1672 × 941):
// the landmarks and the roads stand where the picture has them; the generator fills in the villager houses,
// gardens, decor, fields and the wood around them, so those may differ from the picture (it does not show them).
// Points are pixels of that picture. The picture is the game's 2:1 map view (camera yaw 0 in render.html), so
// screen right = ground (+x, −z) and screen down = ground (+x, +z); the fountain is the origin.
const O = [836, 442], C = 0.109;   // fountain pixel · metres per pixel (the plaza ring and the inn come out at their kit sizes)
export const px = ([X, Y]) => { const u = X - O[0], v = Y - O[1]; return [+(C * (u / 2 + v)).toFixed(2), +(C * (v - u / 2)).toFixed(2)] };
const road = (pts, w, type) => ({ ctrl: pts.map(px), w, type });

export const FERNVALE = {
  half: 72, plazaR: 14, villageR: 60,
  roads: [
    road([[-120, 470], [200, 470], [450, 468], [700, 450], [836, 442], [1000, 452], [1300, 515], [1500, 500], [1790, 470]], 5.2, 'cobble'),   // west bridge – square – east bridge
    road([[836, 442], [845, 600], [860, 760], [880, 1060]], 4.2, 'cobble'),               // south
    road([[836, 442], [700, 385], [520, 300], [330, 235], [150, 185], [-80, 150]], 4.4, 'cobble'),   // north-west past the inn to the old bridge
    road([[836, 442], [980, 330], [1150, 260], [1400, 165], [1560, 40], [1620, -80]], 4.0, 'dirt'),  // north-east past the blue chapel
    road([[836, 442], [700, 560], [560, 720], [420, 840], [260, 1000]], 3.8, 'dirt'),      // south-west past the domed temple to the bridge
    road([[836, 442], [1000, 560], [1200, 700], [1380, 820], [1560, 990]], 3.8, 'dirt'),   // south-east past the forge
    road([[836, 442], [842, 290]], 5.0, 'cobble'),                                        // up to the hall steps
  ],
  // landmarks where the picture has them; face: 'plaza' turns the door to the square (r: how far out), otherwise to the nearest road
  fixed: [
    { kind: 'hall', model: 'building-fernvale-hall', at: px([845, 165]), face: 'plaza', r: 27.5 },   // door at the top of the cobbled way up from the square,
    { kind: 'inn', model: 'building-fernvale-inn', at: px([440, 175]) },
    { kind: 'temple', model: 'building-temple-a', at: px([480, 640]) },
    { kind: 'healer', model: 'building-chapel-blue', at: px([1235, 165]) },
    { kind: 'shop', model: 'building-shop-a', at: px([640, 360]) },
    { kind: 'market', model: 'building-market-a', at: px([1090, 365]) },
    { kind: 'market2', model: 'building-market-b', at: px([1250, 430]) },
    { kind: 'smith', model: 'building-forge-a', at: px([1150, 660]) },
    { kind: 'house', model: 'building-house-hero-b', at: px([235, 305]) },
    { kind: 'house', model: 'building-house-mira-a', at: px([355, 375]) },
    { kind: 'house', model: 'building-cottage-timber', at: px([1385, 390]) },
    { kind: 'house', model: 'building-house-tall-half', at: px([1280, 700]) },
  ],
  // the market stalls right of the square and the trees in the wedges round it (rot: omitted = front to the fountain)
  props: [
    ...[[1010, 330, 'red'], [1175, 300, 'blue'], [1215, 370, 'red'], [1040, 410, 'blue'], [1160, 455, 'red'], [1300, 455, 'blue']]
      .map(([X, Y, c]) => ({ model: `street-market-stall-${c}`, at: px([X, Y]) })),
    ...[[690, 300], [980, 255], [700, 520], [975, 520], [760, 590], [930, 600], [560, 410], [1080, 520], [610, 250], [470, 520]]
      .map(([X, Y], i) => ({ model: ['tree-oak', 'tree-round', 'tree-broadleaf'][i % 3], at: px([X, Y]), tree: true })),
  ],
};
