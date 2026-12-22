// Street plans of the Talchor towns (22 Dec 2026 · user: "ผังของ fernvale เอาไปปรับใช้กับ เมืองอื่นๆ ใน talchor ด้วย").
// Fernvale's layout, adapted to each town: a square with a ring street, streets that leave the ring from its corners, an outer
// street that closes the blocks, places with their fronts on a street, and houses filling the rest of every block.
// The other realms keep the winding roads of their 2D plan (town.js). Places, ids, services and district gates do not change.
//
// Every plan is one pinwheel, turned into its own town by: which way it turns (mirror), how far each street runs (D), where the
// gate stands, which outer corners stay open, extra lanes, and what stands where.
//   side n / e / s / w = the row of fronts on that side of the square. It starts at the square and runs on along the street that
//   leaves its far corner. put: { id: [side, t] } = the middle of the front, t metres along that row from the square's middle.
const A = 11.5, W = 4.6, LANE = 3.4;   // ring centre line, street width, outer street width
const KERB = A + W / 2;
const TURN = { n: ([x, z]) => [x, z], e: ([x, z]) => [-z, x], s: ([x, z]) => [-x, -z], w: ([x, z]) => [z, -x] };

export const STREETS = {
  // a mill village on the stream road: long west side, open corner to the fields
  brookmere: { D: { n: 46, e: 44, s: 48, w: 54 }, gate: 's', open: ['ne'], homes: 30,
    put: { hall: ['n', 0], shop: ['n', 21], inn: ['e', 4], 'npc-house1': ['s', -2], 'npc-house2': ['s', 14], 'npc-house3': ['s', 29], 'npc-house4': ['w', 0], 'npc-house5': ['w', 16] } },
  // turned the other way, the toll fort stands by the landing at the end of the east street
  willowshore: { mirror: true, D: { n: 44, e: 48, s: 46, w: 50 }, gate: 's', open: ['sw'], homes: 30,
    put: { hall: ['n', 1], shop: ['n', 21], inn: ['e', 4], gate: ['w', 32], 'npc-house1': ['s', -2], 'npc-house2': ['s', 14], 'npc-house3': ['w', 0], 'npc-house4': ['w', 14] } },
  // a mining village: the mine closes the long north street
  deepcairn: { D: { n: 58, e: 42, s: 44, w: 44 }, gate: 's', open: ['se', 'nw'], homes: 24,
    put: { hall: ['n', 1], shop: ['w', 1], inn: ['e', 4], mine: ['e', 42] } },
  // a hunters' camp: one half of the loop only, the forest gate to the north
  thornwatch: { mirror: true, D: { n: 46, e: 40, s: 40, w: 44 }, gate: 's', open: ['sw', 'se', 'nw'], homes: 12,
    put: { hall: ['n', 2], inn: ['e', 4], shop: ['w', 0], lodge: ['s', 0], gate: ['e', 36] } },
  // a border fort: a regular, closed square of streets under the wall
  northgate: { D: { n: 48, e: 48, s: 48, w: 48 }, gate: 's', open: [], homes: 36,
    put: { hall: ['n', 1], faith: ['n', 27], inn: ['e', 4], depot: ['w', 1] } },
  // the capital: big blocks, the cathedral on the axis of the square
  lakenhold: { D: { n: 62, e: 62, s: 58, w: 66 }, gate: 's', open: [], homes: 52, lanes: [[[-A, 36], [-66, 36]], [[A, -38], [62, -38]]],
    put: { temple: ['n', 2], museum: ['n', 34], guild: ['e', 4], tower: ['e', 27], inn: ['s', 2], hall: ['s', 23], shop: ['w', -2], gate: ['s', 44] } },
  'lakenhold~harbor': { mirror: true, D: { n: 54, e: 58, s: 54, w: 60 }, gate: 's', open: ['nw'], homes: 50, lanes: [[[A, -34], [58, -34]]],
    put: { market: ['n', 1], 'npc-house1': ['e', 0], 'npc-house2': ['e', 14], 'npc-house3': ['s', -2], 'npc-house4': ['s', 12], 'npc-house5': ['w', -2], 'npc-house6': ['w', 12] } },
  // terraced lanes: short blocks, twice the lanes
  'lakenhold~lanes': { D: { n: 60, e: 60, s: 60, w: 60 }, gate: 's', open: [], homes: 60,
    lanes: [[[-A, 36], [-60, 36]], [[A, -36], [60, -36]], [[36, A], [36, 60]], [[-36, -A], [-36, -60]]],
    put: { 'npc-house1': ['n', -2], 'npc-house2': ['n', 11], 'npc-house3': ['n', 24], 'npc-house4': ['e', -2], 'npc-house5': ['e', 11], 'npc-house6': ['s', -2], 'npc-house7': ['s', 11], 'npc-house8': ['w', -2], 'npc-house9': ['w', 11] } },
};

// where the open-air places stand: on the square's rim (inside the ring, clear of the fountain) or out by a street
const RIM = { board: [-6.6, -6.6], rest: [6.6, 6.6], fire: [6.6, -6.6], people: [-5.5, 5.5] };

export function streetPlan(key, places) {   // places = the town's place ids in its 2D plan
  const T = STREETS[key]; if (!T) return null;
  const { D } = T, sx = T.mirror ? -1 : 1, M = ([x, z]) => [+(sx * x).toFixed(2), +z.toFixed(2)];
  const half = Math.max(D.n, D.e, D.s, D.w) + 30, end = half - 5;
  const out = { n: [A, -D.n], e: [D.e, A], s: [-A, D.s], w: [-D.w, -A] };            // where each street meets the outer street
  const from = { n: [A, -A], e: [A, A], s: [-A, A], w: [-A, -A] };
  const edge = { n: [A, -end], e: [end, A], s: [-A, end], w: [-end, -A] };
  const links = places.filter(id => /^link-/.test(id)), linkSide = {};
  ['e', 'w', 'n'].slice(0, links.length).forEach((k, i) => { linkSide[k] = links[i] });
  const roads = [], add = (ctrl, w, type) => roads.push({ ctrl: ctrl.map(M), w, type, sharp: true });
  add([edge[T.gate], out[T.gate], from[T.gate]], W, 'cobble');                       // the gate street first (towngen: the gate stands at road 0's start)
  add([[-A, -A], [A, -A], [A, A], [-A, A], [-A, -A]], W, 'cobble');
  for (const k of 'nesw') if (k !== T.gate) add([from[k], linkSide[k] ? edge[k] : out[k]], W, 'cobble');
  // the outer street, corner by corner
  const corner = { ne: [[A, -D.n], [D.e, -D.n], [D.e, A]], se: [[D.e, A], [D.e, D.s], [-A, D.s]], sw: [[-A, D.s], [-D.w, D.s], [-D.w, -A]], nw: [[-D.w, -A], [-D.w, -D.n], [A, -D.n]] };
  for (const [k, c] of Object.entries(corner)) if (!T.open.includes(k)) add(c, LANE, 'dirt');
  for (const l of T.lanes || []) add(l, LANE, 'dirt');
  const put = {};
  for (const [id, [side, t]] of Object.entries(T.put)) { const f = TURN[side]([0, 1]); put[id] = { front: M(TURN[side]([-t, -KERB])), face: M(f) } }
  const spots = {}, near = (k, d, o) => { const [x, z] = edge[k], l = Math.hypot(x, z) || 1; return k === 'n' || k === 's' ? [x + o, z - Math.sign(z) * d] : [x - Math.sign(x) * d, z + o] };
  for (const id of places) {
    const b = id.replace(/\d+$/, '');
    if (RIM[b]) spots[id] = M(RIM[b]);
    else if (b === 'camp') spots[id] = M(near('s', 14, 8));                          // tents outside the last houses, by the gate street
    else if (b === 'wall') spots[id] = M([A, -(end - 8)]);                           // the wall tower ends the north street
  }
  for (const [k, id] of Object.entries(linkSide)) spots[id] = M(near(k, 2, 0));
  if (places.some(id => /^wall/.test(id))) add([out.n, [A, -(end - 13)]], W, 'cobble');
  const g = edge[T.gate], gate = M(g);
  return { roads, put, spots, gate, spawn: M(near(T.gate, 6, 0)), half, homes: T.homes, core: T.mirror ? [-D.e, -D.n, D.w, D.s] : [-D.w, -D.n, D.e, D.s], villageR: Math.min(Math.hypot(Math.max(D.e, D.w), Math.max(D.n, D.s)) + 12, end - 4) };
}
