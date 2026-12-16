// Agrenor town generator · village layout from a seed (prototype, 16 Dec 2026)
// Design (creator): a few winding village roads, not a grid. Buildings sit along or set back from a road and turn
// their door to it (any direction: the map is full 3D), with one short footpath from the door to the road.
// Sides and backs are grass, gardens, fences, trees or neighbours. Zones only say what kind of place an area is:
// the landmark core around the fountain plaza, housing further out.
// Units are metres on the ground plane: x and z as in the GLB (Y up). Pure data out, no three.js here, so the
// editor can load the same layout later and move things.
//   generate(seed, info) → { roads, plaza, paths, buildings, props, lamps, trees }
//   info[model] = { min:[x,z], max:[x,z], door:{x,z,nx,nz} | null }   (from the GLB bounds + site.json)

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 };
}

export const TOWN = {   // one of each landmark, unique homes once, villager houses repeat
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
  villager: ['Kit-villager-1', 'Kit-villager-2', 'Kit-villager-3', 'Kit-villager-4', 'Kit-villager-5', 'Kit-villager-6', 'Kit-villager-7', 'Kit-villager-8'],
  villagers: 60,   // cap: street rows fill until the village edge or this many
};

// yard prop pools per building kind: [model, weight]; front = may stand beside the door (never on the path)
export const YARDS = {
  villager: [['hero-flower-pot', 3], ['hero-bush', 3], ['hero-barrel', 2], ['hero-crate', 2], ['hero-sack', 1], ['hero-chopping-stumps', 1], ['mira-planter', 2], ['mira-lupins', 2], ['mira-flower-bush', 2], ['mira-garden-bench', 1], ['hero-woodshed', 0.6], ['hero-crate-stack', 1]],
  hero: [['hero-weapon-rack', 3], ['hero-training-dummy', 3], ['hero-chopping-stumps', 2], ['hero-woodshed', 2], ['hero-barrel', 2], ['hero-crate-stack', 2], ['hero-workbench', 2], ['hero-flower-pot', 1], ['hero-bush', 1]],
  mira: [['mira-garden-bench', 2], ['mira-lupins', 3], ['mira-planter', 3], ['mira-flower-bush', 3], ['mira-scroll-barrel', 2], ['mira-book-stack', 1], ['mira-sign-post', 1]],
  market: [['market-stall-cloth', 3], ['market-stall-goods', 3], ['market-stall-produce', 3], ['market-fruit-crate', 2], ['market-orange-crate', 2], ['market-grain-sacks', 2], ['market-barrel', 2], ['market-chalkboard', 1]],
  shop: [['hero-crate', 2], ['hero-crate-stack', 2], ['market-barrel', 2], ['market-chalkboard', 2], ['hero-sack', 1], ['hero-flower-pot', 1]],
  bakery: [['market-grain-sacks', 3], ['hero-sack', 2], ['hero-flower-pot', 2], ['market-barrel', 1], ['mira-planter', 1], ['hero-chopping-stumps', 1]],
  healer: [['mira-lupins', 3], ['mira-planter', 3], ['mira-flower-bush', 2], ['mira-garden-bench', 2], ['mira-scroll-barrel', 1]],
  temple: [['mira-flower-bush', 3], ['mira-planter', 2], ['mira-garden-bench', 2], ['mira-lupins', 2]],
  forge: [['hero-barrel', 2], ['hero-crate-stack', 2], ['hero-sack', 1], ['hero-chopping-stumps', 2], ['hero-workbench', 2], ['hero-lean-to', 1], ['hero-weapon-rack', 1]],
};
const COUNT = { villager: [2, 6], hero: [6, 9], mira: [6, 9], market: [6, 10], shop: [3, 6], bakery: [3, 6], healer: [4, 7], temple: [3, 6], forge: [4, 7] };
const MAX_PROPS = 14, FENCE = 'mira-fence';

// ---------------------------------------------------------------- geometry helpers
const rot = (x, z, t) => [x * Math.cos(t) + z * Math.sin(t), -x * Math.sin(t) + z * Math.cos(t)];   // three.js rotation.y
const angOf = (x, z) => Math.atan2(-z, x);
const len = (x, z) => Math.hypot(x, z);
function catmull(pts, step) {
  const out = [], P = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]], n = Math.max(2, Math.ceil(len(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]); return out;
}
function obb(cx, cz, hx, hz, t) { const a = rot(1, 0, t), b = rot(0, 1, t); return { c: [cx, cz], h: [hx, hz], ax: [a, b], t } }
function obbHit(A, B) {
  for (const ax of [...A.ax, ...B.ax]) {
    const d = Math.abs((B.c[0] - A.c[0]) * ax[0] + (B.c[1] - A.c[1]) * ax[1]);
    const ra = A.h[0] * Math.abs(A.ax[0][0] * ax[0] + A.ax[0][1] * ax[1]) + A.h[1] * Math.abs(A.ax[1][0] * ax[0] + A.ax[1][1] * ax[1]);
    const rb = B.h[0] * Math.abs(B.ax[0][0] * ax[0] + B.ax[0][1] * ax[1]) + B.h[1] * Math.abs(B.ax[1][0] * ax[0] + B.ax[1][1] * ax[1]);
    if (d > ra + rb) return false;
  }
  return true;
}
function obbDist(O, x, z) {   // distance from a point to the box (0 inside)
  const dx = x - O.c[0], dz = z - O.c[1];
  const u = Math.abs(dx * O.ax[0][0] + dz * O.ax[0][1]) - O.h[0], v = Math.abs(dx * O.ax[1][0] + dz * O.ax[1][1]) - O.h[1];
  return len(Math.max(u, 0), Math.max(v, 0));
}
function obbPoints(O, step = 1) {
  const pts = [], nx = Math.max(1, Math.ceil(2 * O.h[0] / step)), nz = Math.max(1, Math.ceil(2 * O.h[1] / step));
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
    const u = -O.h[0] + 2 * O.h[0] * i / nx, v = -O.h[1] + 2 * O.h[1] * j / nz;
    pts.push([O.c[0] + u * O.ax[0][0] + v * O.ax[1][0], O.c[1] + u * O.ax[0][1] + v * O.ax[1][1]]);
  }
  return pts;
}
function segDist(px, pz, a, b) {
  const vx = b[0] - a[0], vz = b[1] - a[1], L = vx * vx + vz * vz || 1, t = Math.max(0, Math.min(1, ((px - a[0]) * vx + (pz - a[1]) * vz) / L));
  return len(px - a[0] - vx * t, pz - a[1] - vz * t);
}

// ---------------------------------------------------------------- generator
export function generate(seed, info, opt = {}) {
  const R = rng(seed), pick = a => a[Math.floor(R() * a.length)], rr = (a, b) => a + (b - a) * R();
  const S = opt.half || 64, plaza = { x: 0, z: 0, r: opt.plazaR || 11 }, plaza0 = plaza.r - 1;
  const wpick = list => { let s = 0; for (const [, w] of list) s += w; let x = R() * s; for (const [m, w] of list) { if ((x -= w) <= 0) return m } return list[0][0] };

  // 1 · roads: a main road through the plaza, a branch from the plaza, lanes off them
  const dirAt = (a, r, j) => [Math.cos(a + rr(-j, j)) * r, Math.sin(a + rr(-j, j)) * r];
  const a0 = R() * Math.PI * 2, a1 = a0 + Math.PI + rr(-0.5, 0.5);
  const roads = [];
  const addRoad = (ctrl, w, type) => { const pts = catmull(ctrl, 0.5); roads.push({ w, type, pts, ctrl }); return roads[roads.length - 1] };
  addRoad([dirAt(a0, S * 1.5, 0), dirAt(a0, S * 0.72, 0.2), dirAt(a0, S * 0.36, 0.25), [0, 0], dirAt(a1, S * 0.36, 0.25), dirAt(a1, S * 0.72, 0.2), dirAt(a1, S * 1.5, 0)], 5.2, 'cobble');
  const ab = a0 + (R() < 0.5 ? 1 : -1) * Math.PI / 2 + rr(-0.35, 0.35);
  addRoad([[0, 0], dirAt(ab, 20, 0.2), dirAt(ab, 36, 0.3), dirAt(ab, 50 + rr(0, 8), 0.3)], 3.8, 'dirt');
  // lanes: leave a road part-way along it, sideways, and wander off
  const lane = (road, t0, side, L, w) => {
    const i = Math.floor(road.pts.length * t0), p = road.pts[i], q = road.pts[Math.min(i + 2, road.pts.length - 1)];
    const ta = angOf(q[0] - p[0], q[1] - p[1]), a = ta + side * Math.PI / 2 + rr(-0.12, 0.12);   // leave square to the road
    const ctrl = [p]; let cur = p, ang = a;
    for (let k = 0; k < 3; k++) { ang += k ? rr(-0.25, 0.25) : 0; cur = [cur[0] + Math.cos(ang) * L / 3, cur[1] - Math.sin(ang) * L / 3]; ctrl.push(cur) }
    return addRoad(ctrl, w, 'dirt');
  };
  const other = -Math.sign(Math.sin(ab - a0)) || 1;   // the side of the main road the branch does not use
  if (R() < 0.75) addRoad([dirAt(ab + Math.PI, plaza0, 0), dirAt(ab + Math.PI, 18, 0.2), dirAt(ab + Math.PI, 32 + rr(0, 8), 0.3)], 3.4, 'dirt');   // a shorter branch opposite
  lane(roads[0], rr(0.29, 0.35), other, rr(30, 40), 3);   // one lane to each side of the main road, so both halves get streets
  lane(roads[0], rr(0.65, 0.71), -other, rr(26, 36), 3);
  if (R() < 0.7) lane(roads[1], rr(0.45, 0.65), R() < 0.5 ? 1 : -1, rr(24, 34), 2.6);

  const samples = []; roads.forEach((r, ri) => r.pts.forEach((p, i) => { const q = r.pts[Math.min(i + 1, r.pts.length - 1)], o = r.pts[Math.max(i - 1, 0)]; samples.push({ x: p[0], z: p[1], ri, i, tx: q[0] - o[0], tz: q[1] - o[1] }) }));
  const nearRoad = (x, z) => { let best = null, bd = 1e9; for (const s of samples) { const d = len(s.x - x, s.z - z) - roads[s.ri].w / 2; if (d < bd) { bd = d; best = s } } return { d: bd, s: best } };
  const inMap = (x, z, m = 3) => Math.abs(x) < S - m && Math.abs(z) < S - m;

  // arc length along every road, so rows can walk it in metres
  for (const r of roads) { r.acc = [0]; for (let i = 1; i < r.pts.length; i++) r.acc.push(r.acc[i - 1] + len(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1])); r.L = r.acc[r.acc.length - 1] }
  const roadAt = (r, s) => {
    let lo = 0, hi = r.acc.length - 1; s = Math.max(0, Math.min(r.L, s));
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (r.acc[m] <= s) lo = m; else hi = m }
    const p = r.pts[lo], q = r.pts[hi], f = (s - r.acc[lo]) / ((r.acc[hi] - r.acc[lo]) || 1), o = r.pts[Math.max(lo - 2, 0)], n = r.pts[Math.min(hi + 2, r.pts.length - 1)];
    const tl = len(n[0] - o[0], n[1] - o[1]) || 1;
    return { x: p[0] + (q[0] - p[0]) * f, z: p[1] + (q[1] - p[1]) * f, tx: (n[0] - o[0]) / tl, tz: (n[1] - o[1]) / tl };
  };

  const blocks = [], paths = [], buildings = [], props = [], lamps = [], trees = [], plots = [], fields = [];
  const pathHit = (x, z, m) => paths.some(p => p.pts.some((a, k) => k && segDist(x, z, p.pts[k - 1], a) < m));
  const inPlot = (x, z, m = 0) => plots.some(P => obbDist(P.o, x, z) < m);
  const inField = (x, z, m = 0) => fields.some(F => obbDist(F, x, z) < m);
  const VR = opt.villageR || S * 0.74;   // houses stay inside this radius; fields and the wood lie beyond

  // model geometry in its own frame: door, box, and the width a house takes along its street
  const geom = model => {
    const I = info[model], d = I.door || { x: 0, z: I.max[1], nx: 0, nz: 1 };
    const hx = (I.max[0] - I.min[0]) / 2, hz = (I.max[1] - I.min[1]) / 2, bcx = (I.max[0] + I.min[0]) / 2, bcz = (I.max[1] + I.min[1]) / 2;
    const lat = [-d.nz, d.nx], w = 2 * (hx * Math.abs(lat[0]) + hz * Math.abs(lat[1])), dl = (d.x - bcx) * lat[0] + (d.z - bcz) * lat[1];
    // how far the box reaches past the door toward the street once fit() steps it back 1.3 m (porches, side wings)
    const front = hx * Math.abs(d.nx) + hz * Math.abs(d.nz) + (bcx - d.x) * d.nx + (bcz - d.z) * d.nz - 1.3;
    return { I, d, hx, hz, bcx, bcz, lat, w, dl, front };
  };

  // 2 · one building at a door spot, turned so its door looks along `face`; footpath to the road (or the plaza)
  function fit(model, kind, door, face, margin, toPlaza, nb) {   // nb: the row neighbour, the only block allowed `margin` close
    const G = geom(model), d = G.d;
    const t = angOf(face[0], face[1]) - angOf(d.nx, d.nz);
    const dl = rot(d.x, d.z, t), pos = [door[0] - dl[0] - face[0] * 1.3, door[1] - dl[1] - face[1] * 1.3];
    const bc = rot(G.bcx, G.bcz, t), O = obb(pos[0] + bc[0], pos[1] + bc[1], G.hx, G.hz, t), M = obb(O.c[0], O.c[1], G.hx + margin, G.hz + margin, t);
    const pts = obbPoints(O, 1.2);
    if (!pts.every(([x, z]) => inMap(x, z, 4))) return null;
    const Mw = obb(O.c[0], O.c[1], G.hx + Math.max(margin, 1.6), G.hz + Math.max(margin, 1.6), t);   // others (backs, other streets) keep a lane of grass
    if (blocks.some(B => obbHit(B === nb ? M : Mw, B.m) || obbHit(O, B.o))) return null;
    if (pts.some(([x, z]) => nearRoad(x, z).d < 0.7 || len(x - plaza.x, z - plaza.z) < plaza.r + 0.8)) return null;
    if (pts.some(([x, z]) => pathHit(x, z, 0.9) || inPlot(x, z, 0.2))) return null;
    let end;
    if (toPlaza) end = [door[0] * plaza.r / len(...door), door[1] * plaza.r / len(...door)];
    else { const nr = nearRoad(door[0], door[1]), s = nr.s, w = roads[s.ri].w / 2, dd = len(door[0] - s.x, door[1] - s.z) || 1; if (nr.d > 14) return null; end = [s.x + (door[0] - s.x) / dd * w * 0.8, s.z + (door[1] - s.z) / dd * w * 0.8] }
    for (let k = 0; k <= 10; k++) { const x = door[0] + (end[0] - door[0]) * k / 10, z = door[1] + (end[1] - door[1]) * k / 10; if (blocks.some(B => obbDist(B.o, x, z) < 0.6)) return null }
    const b = { model, kind, x: +pos[0].toFixed(3), z: +pos[1].toFixed(3), rot: +t.toFixed(4), door: door.map(v => +v.toFixed(2)), face: face.map(v => +v.toFixed(3)) };
    blocks.push({ o: O, m: M, b }); buildings.push(b); paths.push({ pts: [door, end], w: toPlaza ? 2.2 : 1.3, of: buildings.length - 1 });
    return b;
  }
  // landmarks: random spots by zone (plaza rim, core, edge), square to their road
  function tryPlace(model, kind, mode) {
    for (let at = 0; at < 1500; at++) {
      if (mode === 'plaza' && at === 300) mode = 'core';   // big landmark that does not fit the rim: by a road near it
      let door, face;
      if (mode === 'plaza') {
        const a = R() * Math.PI * 2, r = plaza.r + rr(1.2, 2.4);
        door = [Math.cos(a) * r, Math.sin(a) * r]; face = [-Math.cos(a), -Math.sin(a)];
      } else {
        const s = pick(samples), r = roads[s.ri], dc = len(s.x, s.z);
        if (mode === 'core' && (dc < plaza.r + 4 || dc > 34)) continue;
        if (mode === 'edge' && (dc < 24 || dc > VR)) continue;
        if (mode === 'home' && (dc < plaza.r + 8 || dc > VR - 6)) continue;
        const tl = len(s.tx, s.tz) || 1, side = R() < 0.5 ? 1 : -1, n = [-s.tz / tl * side, s.tx / tl * side];
        const back = rr(1.6, 2.6);
        door = [s.x + n[0] * (r.w / 2 + back), s.z + n[1] * (r.w / 2 + back)]; face = [-n[0], -n[1]];
      }
      const b = fit(model, kind, door, face, kind === 'hero' || kind === 'mira' ? 1.2 : 1.8, mode === 'plaza');
      if (b) return b;
    }
    return null;
  }
  const fountain = { model: 'Kit-fountain-a', kind: 'fountain', x: 0, z: 0, rot: +(R() * Math.PI * 2).toFixed(3) };
  buildings.push(fountain);
  for (const L of TOWN.landmarks) if (L.where === 'plaza') tryPlace(pick(L.models), L.kind, 'plaza');

  // 3 · street rows: walk each road side, put buildings shoulder to shoulder on one building line
  //     (one setback per street side, door square to the road, a small even gap), until the village edge.
  //     Shops, bakery and healer join the rows near the plaza, the forge near the edge, the two named homes anywhere.
  const queue = [...TOWN.landmarks.filter(L => L.where !== 'plaza').map(L => ({ ...L, model: pick(L.models) })), ...TOWN.homes.map(H => ({ ...H, where: 'home', model: pick(H.models) }))];
  const wants = dc => queue.findIndex(q => (q.where === 'core' && dc < 32 && R() < 0.45) || (q.where === 'edge' && dc > 26 && R() < 0.3) || (q.where === 'home' && dc > plaza.r + 10 && R() < 0.12));
  let last = null, homes = 0;
  const nextHome = () => { let m; do { m = pick(TOWN.villager) } while (m === last); return m };
  for (const [ri, road] of roads.entries()) for (const side of [1, -1]) {
    const sb = ri === 0 ? rr(1.4, 1.9) : rr(1.1, 1.6), gap = ri === 0 ? [0.7, 1.3] : [0.9, 2.0];
    let s = 1, nb = null;
    while (s < road.L - 2 && homes < TOWN.villagers) {
      const P0 = roadAt(road, s + 3), d0 = len(P0.x, P0.z), qi = wants(d0), q = qi >= 0 ? queue[qi] : null;
      const m = q ? q.model : nextHome(), kind = q ? q.kind : 'villager', G = geom(m), sc = s + G.w / 2, P = roadAt(road, sc), dc = len(P.x, P.z);
      if (dc > VR || dc < plaza.r + 5) { s += 2; nb = null; continue }
      const n = [-P.tz * side, P.tx * side], face = [-n[0], -n[1]], t = angOf(face[0], face[1]) - angOf(G.d.nx, G.d.nz);
      const wl = rot(G.lat[0], G.lat[1], t), sg = Math.sign(wl[0] * P.tx + wl[1] * P.tz) || 1, Q = roadAt(road, sc + sg * G.dl);
      const off = road.w / 2 + Math.max(0.4, sb - G.front);   // every box front on the same building line
      const door = [Q.x + n[0] * off, Q.z + n[1] * off];
      const b = fit(m, kind, door, face, q && kind !== 'hero' && kind !== 'mira' ? 0.9 : 0.4, false, nb);
      if (b) { nb = blocks[blocks.length - 1]; if (q) queue.splice(qi, 1); else { last = m; homes++ } s += G.w + rr(...gap) + (q ? 0.8 : 0) } else s += 0.8;
    }
  }
  for (const q of queue) tryPlace(q.model, q.kind, q.where);   // whatever did not find a place in a row

  // 4 · back gardens: a plot the width of the house behind it, fenced on the back and sides, laid out in rows
  //     (vegetable beds, flower beds, a small orchard or a work yard). Neighbouring plots line up into strips.
  const propR = m => { const I = info[m]; return I ? Math.max(I.max[0] - I.min[0], I.max[1] - I.min[1]) / 2 : 0.5 };
  const addProp = (m, x, z, a, r, extra = {}) => props.push({ model: m, x: +x.toFixed(2), z: +z.toFixed(2), rot: +a.toFixed(3), r: r ?? propR(m), ...extra });
  const free = (x, z, r, own) => inMap(x, z, 2) && nearRoad(x, z).d > r + 0.4 && len(x, z) > plaza.r + r + 0.3 &&
    !blocks.some(B => obbDist(B.o, x, z) < r + 0.25) && !pathHit(x, z, r + 0.7) && !props.some(p => len(p.x - x, p.z - z) < r + p.r + 0.15) &&
    !(own && len(x - own.door[0], z - own.door[1]) < r + 1.4);
  const ext = (O, ax) => O.h[0] * Math.abs(O.ax[0][0] * ax[0] + O.ax[0][1] * ax[1]) + O.h[1] * Math.abs(O.ax[1][0] * ax[0] + O.ax[1][1] * ax[1]);
  const PLOT = [['veg', 4], ['flower', 2], ['orchard', 2], ['yard', 2]];
  const fenceSeg = info[FENCE] ? Math.max(info[FENCE].max[0] - info[FENCE].min[0], info[FENCE].max[1] - info[FENCE].min[1]) : 2.4;
  const fenceLong = info[FENCE] ? (info[FENCE].max[0] - info[FENCE].min[0]) >= (info[FENCE].max[1] - info[FENCE].min[1]) : true;
  const fenceRun = (a, b) => {   // fence segments from a to b, skipping any that would double a neighbour's
    const L = len(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / (fenceSeg * 0.98))), ang = angOf(b[0] - a[0], b[1] - a[1]) - (fenceLong ? 0 : Math.PI / 2);
    for (let k = 0; k < n; k++) {
      const f = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f;
      if (props.some(p => p.fence && len(p.x - x, p.z - z) < 0.9)) continue;
      if (nearRoad(x, z).d < 0.5 || pathHit(x, z, 0.6) || blocks.some(B => obbDist(B.o, x, z) < 0.3)) continue;
      addProp(FENCE, x, z, ang, 0.3, { fence: true });
    }
  };
  for (const B of blocks) {
    const b = B.b; if (!['villager', 'hero', 'mira'].includes(b.kind)) continue;
    const f = b.face, rg = [-f[1], f[0]], O = B.o, ef = ext(O, f), er = ext(O, rg) + 0.35;
    let P = null;
    for (const depth of [rr(6, 8.5), 4.5, 3.2]) {
      const c = [O.c[0] - f[0] * (ef + 0.4 + depth / 2), O.c[1] - f[1] * (ef + 0.4 + depth / 2)], o = { c, h: [er, depth / 2], ax: [rg, f] };
      const pts = obbPoints(o, 1);
      if (!pts.every(([x, z]) => inMap(x, z, 3))) continue;
      if (pts.some(([x, z]) => nearRoad(x, z).d < 0.4 || pathHit(x, z, 0.5) || len(x, z) < plaza.r + 1)) continue;
      if (blocks.some(Q => obbHit(o, Q.o)) || plots.some(Q => obbHit({ c, h: [er - 0.15, depth / 2 - 0.15], ax: o.ax }, Q.o))) continue;
      P = { o, kind: wpick(PLOT), of: b.model, f, rg }; break;
    }
    if (!P) continue;
    if (P.o.h[1] < 2 && P.kind === 'orchard') P.kind = 'flower';
    plots.push(P);
    const { c, h } = P.o, at = (u, v) => [c[0] + rg[0] * u - f[0] * v, c[1] + rg[1] * u - f[1] * v];   // u across, v away from the house
    const ang = angOf(rg[0], rg[1]);
    // fence: back edge and both sides, from the house corner outward
    fenceRun(at(-h[0], -h[1] + 0.2), at(-h[0], h[1])); fenceRun(at(-h[0], h[1]), at(h[0], h[1])); fenceRun(at(h[0], h[1]), at(h[0], -h[1] + 0.2));
    const W = 2 * h[0] - 1.2, D = 2 * h[1] - 1.2;
    if (P.kind === 'veg' && info['kit-garden-bed']) {   // beds in straight rows, long side across the plot
      const bw = 1.75, bd = 1.25, nu = Math.max(1, Math.floor(W / (bw + 0.5))), nv = Math.max(1, Math.floor(D / (bd + 0.6)));
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const [x, z] = at((i - (nu - 1) / 2) * W / nu, (j - (nv - 1) / 2) * D / nv); addProp('kit-garden-bed', x, z, ang, 0.7, { plot: true }) }
    } else if (P.kind === 'flower') {
      const nu = Math.max(1, Math.floor(W / 2.6));
      for (let i = 0; i < nu; i++) { const [x, z] = at((i - (nu - 1) / 2) * W / nu, D / 2 - 0.9); addProp(i % 2 && info['mira-lupins'] ? 'mira-lupins' : 'kit-flower-bed', x, z, ang, 0.9, { plot: true }) }
      if (D > 3) { const [x, z] = at(0, -D / 2 + 1); addProp('mira-garden-bench', x, z, ang + Math.PI, 0.9, { plot: true }) }
    } else if (P.kind === 'orchard') {
      const nu = Math.max(1, Math.floor(W / 4.2));
      for (let i = 0; i < nu; i++) { const [x, z] = at((i - (nu - 1) / 2) * W / nu, 0); trees.push({ model: pick(['tree-round', 'tree-blossom', 'tree-round-b']), x: +x.toFixed(2), z: +z.toFixed(2), s: +rr(0.5, 0.6).toFixed(2), a: +(R() * 6.28).toFixed(2) }) }
    } else {   // work yard along the back fence
      const pool = ['street-woodpile', 'hero-woodshed', 'street-rain-barrel', 'street-wheelbarrow', 'hero-chopping-stumps', 'street-hay-bales', 'hero-crate-stack'].filter(m => info[m]);
      let u = -W / 2;
      while (u < W / 2 - 0.5 && pool.length) { const m = pick(pool), r = propR(m); if (u + 2 * r > W / 2 + 0.3) break; const [x, z] = at(u + r, D / 2 - r + 0.2); addProp(m, x, z, ang + Math.PI, r, { plot: true }); u += 2 * r + 0.4 }
    }
  }

  // 5 · yards: landmarks keep their themed props; houses get one or two by the door or the side walls
  for (const B of blocks) {
    const b = B.b, pool = YARDS[b.kind]; if (!pool) continue;
    const home = ['villager', 'hero', 'mira'].includes(b.kind);
    const [lo, hi] = home ? [1, 3] : COUNT[b.kind]; let want = Math.min(MAX_PROPS, Math.round(rr(lo, hi))), placed = 0;
    const f = b.face, rgt = [-f[1], f[0]], O = B.o, ef = ext(O, f), er = ext(O, rgt);
    for (let at = 0; at < 160 && placed < want; at++) {
      const m = wpick(pool), r = propR(m);
      const side = b.kind === 'market' && R() < 0.6 ? 3 : home ? (R() < 0.6 ? 3 : 1 + Math.floor(R() * 2)) : Math.floor(R() * (R() < 0.2 ? 4 : 3));
      const off = (home ? 0.3 : rr(0.6, 2.2)) + r;
      let x, z, a;
      if (side === 0) { const u = rr(-er, er); x = O.c[0] - f[0] * (ef + off) + rgt[0] * u; z = O.c[1] - f[1] * (ef + off) + rgt[1] * u; a = angOf(-f[0], -f[1]) }
      else if (side < 3) { const sg = side === 1 ? -1 : 1, u = rr(-ef, ef); x = O.c[0] + rgt[0] * sg * (er + off) + f[0] * u; z = O.c[1] + rgt[1] * sg * (er + off) + f[1] * u; a = angOf(rgt[0] * sg, rgt[1] * sg) }
      else { const sg = R() < 0.5 ? -1 : 1, u = home ? rr(1.1, 1.6) : rr(1.8, er + 1); x = b.door[0] + rgt[0] * sg * u + f[0] * (home ? 0.4 : rr(0, 2.5)); z = b.door[1] + rgt[1] * sg * u + f[1] * (home ? 0.4 : rr(0, 2.5)); a = angOf(f[0], f[1]) }
      if (!free(x, z, r, home ? null : b) || inPlot(x, z, r)) continue;
      if (home && side === 3 && len(x - b.door[0], z - b.door[1]) < r + 0.8) continue;
      a += (home ? 0 : Math.PI / 2 * Math.floor(R() * 4)) * (m.includes('stall') || m.includes('bench') || m.includes('rack') || m.includes('chalk') ? 0 : 1) + rr(-0.08, 0.08);
      const ma = info[m]?.front ?? 0;
      addProp(m, x, z, a - Math.PI / 2 + ma, r, { of: b.model }); placed++;
    }
  }

  // 6 · street furniture: lamp posts at an even beat on both sides of the main road and the branch,
  //     an avenue of street trees where the frontage is open, a sign at each lane mouth, the plaza ring
  const LAMP = info['street-lamp-post'] ? 'street-lamp-post' : null;
  const edgeAt = (road, s, side, off) => { const P = roadAt(road, s); return [P.x - P.tz * side * (road.w / 2 + off), P.z + P.tx * side * (road.w / 2 + off), P] };
  for (const [ri, road] of roads.entries()) {
    if (ri > 1) continue;
    for (let s = 6, k = 0; s < road.L; s += 14, k++) {
      const side = k % 2 ? 1 : -1, [x, z, P] = edgeAt(road, s, side, 0.55);
      if (len(x, z) < plaza.r + 1 || len(x, z) > VR + 6 || !inMap(x, z, 3) || blocks.some(B => obbDist(B.o, x, z) < 0.6) || pathHit(x, z, 0.8)) continue;
      lamps.push({ x: +x.toFixed(2), z: +z.toFixed(2) });
      if (LAMP) addProp(LAMP, x, z, angOf(P.tx, P.tz), 0.35, { lamp: true }); else props.push({ model: null, x, z, r: 0.35 });
    }
  }
  for (const [ri, road] of roads.entries()) for (const side of [1, -1]) {   // street trees: same beat, same species per street
    const sp = ri === 0 ? 'tree-round' : pick(['tree-round-b', 'tree-broadleaf', 'tree-round']), beat = ri === 0 ? 9 : 10;
    for (let s = 4 + (side > 0 ? beat / 2 : 0); s < road.L; s += beat) {
      const [x, z] = edgeAt(road, s, side, 1.4), dc = len(x, z);
      if (dc < plaza.r + 4 || dc > VR + 10 || !inMap(x, z, 3)) continue;
      if (nearRoad(x, z).d < 1.1 || blocks.some(B => obbDist(B.o, x, z) < 2.4) || pathHit(x, z, 1.6) || inPlot(x, z, 1) || props.some(p => len(p.x - x, p.z - z) < p.r + 1.4) || trees.some(t => len(t.x - x, t.z - z) < 4)) continue;
      trees.push({ model: sp, x: +x.toFixed(2), z: +z.toFixed(2), s: +rr(0.5, 0.56).toFixed(2), a: +(R() * 6.28).toFixed(2), street: true });
    }
  }
  for (const road of roads.slice(2)) {
    const p = road.pts[6], q = road.pts[8], tl = len(q[0] - p[0], q[1] - p[1]) || 1, x = p[0] + (q[1] - p[1]) / tl * (road.w / 2 + 0.8), z = p[1] - (q[0] - p[0]) / tl * (road.w / 2 + 0.8);
    const sign = info['street-signpost'] ? 'street-signpost' : 'mira-sign-post';
    if (free(x, z, 0.4)) addProp(sign, x, z, angOf(q[0] - p[0], q[1] - p[1]), 0.4);
  }
  for (let k = 0; k < 12; k++) {   // plaza ring: bench, planter, bench, lamp … evenly round the fountain
    const a = k / 12 * Math.PI * 2, r = plaza.r - 1.3, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (samples.some(s => s.ri === 0 && len(s.x - x, s.z - z) < 4.5) || samples.some(s => s.ri === 1 && len(s.x - x, s.z - z) < 3.5) || pathHit(x, z, 1.6)) continue;
    const m = k % 3 === 2 && LAMP ? LAMP : k % 3 === 1 ? 'mira-garden-bench' : pick(['kit-flower-bed', 'mira-planter', 'mira-flower-bush'].filter(m => info[m]));
    if (m === LAMP) lamps.push({ x: +x.toFixed(2), z: +z.toFixed(2) });
    addProp(m, x, z, angOf(-x, -z) - Math.PI / 2, propR(m), { plaza: true });
  }

  // 7 · fields in the open ground between and beyond the houses: rectangles square to the nearest road, crop rows on the ground
  for (let at = 0; at < 600 && fields.length < (opt.fields ?? 11); at++) {
    const a = R() * Math.PI * 2, r = rr(plaza.r + 16, S - 8), cx = Math.cos(a) * r, cz = Math.sin(a) * r, nr = nearRoad(cx, cz);
    if (nr.d < 2 || nr.d > 28) continue;
    const tl = len(nr.s.tx, nr.s.tz) || 1, ax = [nr.s.tx / tl, nr.s.tz / tl], F = { c: [cx, cz], h: [rr(6, 10), rr(4.5, 7)], ax: [ax, [-ax[1], ax[0]]], crop: pick(['wheat', 'wheat', 'green', 'soil']) };
    const pts = obbPoints(F, 1.5);
    if (!pts.every(([x, z]) => inMap(x, z, 3)) || pts.some(([x, z]) => nearRoad(x, z).d < 1 || pathHit(x, z, 1) || inPlot(x, z, 1) || inField(x, z, 1.5))) continue;
    if (blocks.some(B => obbHit(F, B.m))) continue;
    fields.push(F);
  }

  // 8 · trees: almost none loose inside the village (streets and orchards have theirs), a mixed wood outside
  const WOOD = [['tree-oak', 3], ['tree-broadleaf', 3], ['tree-round', 2], ['tree-pine', 2], ['tree-fir', 2], ['tree-conifer', 1], ['tree-old-oak', 0.5], ['tree-autumn', 0.5]].filter(([m]) => info[m]);
  for (let gx = -S - 14; gx <= S + 14; gx += 4.6) for (let gz = -S - 14; gz <= S + 14; gz += 4.6) {
    const x = gx + rr(-1.8, 1.8), z = gz + rr(-1.8, 1.8), dc = len(x, z), near = Math.min(...blocks.map(B => obbDist(B.o, x, z)));
    const p = dc > S - 10 ? 0.85 : dc > VR + 8 ? 0.45 : near > 12 ? 0.08 : 0;
    if (R() > p) continue;
    const s = rr(0.55, 0.8), r = 3 * s;
    if (nearRoad(x, z).d < r + 1 || dc < plaza.r + 3 || near < r + 1.5 || pathHit(x, z, r + 0.5) || inPlot(x, z, r * 0.6) || inField(x, z, r * 0.5) || props.some(q => len(q.x - x, q.z - z) < r * 0.5 + q.r)) continue;
    if (trees.some(t => len(t.x - x, t.z - z) < (t.s + s) * 2.6)) continue;
    trees.push({ model: WOOD.length ? wpick(WOOD) : null, x: +x.toFixed(2), z: +z.toFixed(2), s: +s.toFixed(2), k: Math.floor(R() * 3), a: +(R() * 6.28).toFixed(2) });
  }

  return {
    seed, half: S, plaza, roads: roads.map(r => ({ w: r.w, type: r.type, ctrl: r.ctrl.map(p => p.map(v => +v.toFixed(2))), pts: r.pts.filter((_, i) => i % 2 === 0 || i === r.pts.length - 1).map(p => p.map(v => +v.toFixed(2))) })),
    paths: paths.map(p => ({ w: p.w, pts: p.pts.map(q => q.map(v => +v.toFixed(2))) })),
    buildings, props: props.filter(p => p.model).map(({ r, ...p }) => p), lamps, trees,
    plots: plots.map(P => ({ kind: P.kind, c: P.o.c.map(v => +v.toFixed(2)), h: P.o.h.map(v => +v.toFixed(2)), ax: P.o.ax.map(a => a.map(v => +v.toFixed(4))) })),
    fields: fields.map(F => ({ crop: F.crop, c: F.c.map(v => +v.toFixed(2)), h: F.h.map(v => +v.toFixed(2)), ax: F.ax.map(a => a.map(v => +v.toFixed(4))) })),
    stats: { placed: buildings.length, homes: buildings.filter(b => b.kind === 'villager').length, plots: plots.length, fields: fields.length, maxHomes: TOWN.villagers },
  };
}
