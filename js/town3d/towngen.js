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

import { DEFAULT_THEME } from './theme.js';
export { themeFor, themeModels, DEFAULT_THEME } from './theme.js';
// a theme says which models a town uses (theme.js): DEFAULT_THEME is the hand-made Fernvale prototype,
// themeFor(AssetCatalog3D, town, seed) builds one from the 3D asset catalog for any town, realm, biome and size
export const TOWN = { landmarks: DEFAULT_THEME.landmarks, homes: DEFAULT_THEME.homes, villager: DEFAULT_THEME.villager, villagers: DEFAULT_THEME.villagers };
export const YARDS = DEFAULT_THEME.yards;
const MAX_PROPS = 14;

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
  const K0 = opt.theme || DEFAULT_THEME, has = m => !!(m && info[m]);   // models the page could not load are left out
  const K = { ...K0, landmarks: K0.landmarks.map(L => ({ ...L, models: L.models.filter(has) })).filter(L => L.models.length),
    homes: K0.homes.map(H => ({ ...H, models: H.models.filter(has) })).filter(H => H.models.length), villager: K0.villager.filter(has) };
  const isHome = k => K.homeKinds.includes(k), FENCE = has(K.fence) ? K.fence : null;
  const LAY = opt.layout || null;   // a fixed plan (layouts/*.js): its roads and landmarks, the rest generated
  const S = opt.half || LAY?.half || 64, plaza = { x: 0, z: 0, r: opt.plazaR || LAY?.plazaR || 11, ...(LAY?.plazaShape ? { shape: LAY.plazaShape } : {}) }, plaza0 = plaza.r - 1;
  const wpick = list => { let s = 0; for (const [, w] of list) s += w; let x = R() * s; for (const [m, w] of list) { if ((x -= w) <= 0) return m } return list[0][0] };

  // 1 · roads: a main road through the plaza, a branch from the plaza, lanes off them
  const dirAt = (a, r, j) => [Math.cos(a + rr(-j, j)) * r, Math.sin(a + rr(-j, j)) * r];
  const a0 = R() * Math.PI * 2, a1 = a0 + Math.PI + rr(-0.5, 0.5);
  const roads = [];
  const straight = (ctrl, step) => { const out = []; for (let i = 1; i < ctrl.length; i++) { const [a, b] = [ctrl[i - 1], ctrl[i]], n = Math.max(1, Math.ceil(len(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]) } out.push(ctrl[ctrl.length - 1]); return out };
  const addRoad = (ctrl, w, type, sharp) => { const pts = sharp ? straight(ctrl, 0.5) : catmull(ctrl, 0.5); roads.push({ w, type, pts, ctrl }); return roads[roads.length - 1] };
  if (LAY) for (const r of LAY.roads) addRoad(r.ctrl.map(p => [...p]), r.w, r.type, r.sharp);   // sharp: straight legs (the 2D village's grid roads)
  if (LAY?.tidy) tidyRoads(roads, LAY.gateEnds || [[0, 0]], LAY.tidy, plaza, straight);   // dead ends run on to the next road
  else {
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
  }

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
  const VR = opt.villageR || LAY?.villageR || S * 0.74;   // houses stay inside this radius; fields and the wood lie beyond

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
  function fit(model, kind, door, face, margin, toPlaza, nb, rg = 0.7) {   // rg: how near the road a box may come (fixed plans: a little over the kerb)   // nb: the row neighbour, the only block allowed `margin` close
    const G = geom(model), d = G.d;
    const t = angOf(face[0], face[1]) - angOf(d.nx, d.nz);
    const dl = rot(d.x, d.z, t), pos = [door[0] - dl[0] - face[0] * 1.3, door[1] - dl[1] - face[1] * 1.3];
    const bc = rot(G.bcx, G.bcz, t), O = obb(pos[0] + bc[0], pos[1] + bc[1], G.hx, G.hz, t), M = obb(O.c[0], O.c[1], G.hx + margin, G.hz + margin, t);
    const pts = obbPoints(O, 1.2);
    if (!pts.every(([x, z]) => inMap(x, z, 4))) return null;
    const Mw = obb(O.c[0], O.c[1], G.hx + Math.max(margin, 1.6), G.hz + Math.max(margin, 1.6), t);   // others (backs, other streets) keep a lane of grass
    if (blocks.some(B => obbHit(B === nb ? M : Mw, B.m) || obbHit(O, B.o))) return null;
    if (pts.some(([x, z]) => nearRoad(x, z).d < rg || len(x - plaza.x, z - plaza.z) < plaza.r + 0.8)) return null;
    if (pts.some(([x, z]) => pathHit(x, z, 0.9) || inPlot(x, z, 0.2))) return null;
    let end = null;
    if (toPlaza === 'none') end = null;   // a fixed plan building with its own facing: no path is made for it
    else if (toPlaza) end = [door[0] * plaza.r / len(...door), door[1] * plaza.r / len(...door)];
    else { const nr = nearRoad(door[0], door[1]), s = nr.s, w = roads[s.ri].w / 2, dd = len(door[0] - s.x, door[1] - s.z) || 1; if (nr.d > 14) return null; end = [s.x + (door[0] - s.x) / dd * w * 0.8, s.z + (door[1] - s.z) / dd * w * 0.8] }
    if (end) for (let k = 0; k <= 10; k++) { const x = door[0] + (end[0] - door[0]) * k / 10, z = door[1] + (end[1] - door[1]) * k / 10; if (blocks.some(B => obbDist(B.o, x, z) < 0.6)) return null }
    const b = { model, kind, x: +pos[0].toFixed(3), z: +pos[1].toFixed(3), rot: +t.toFixed(4), door: door.map(v => +v.toFixed(2)), face: face.map(v => +v.toFixed(3)) };
    blocks.push({ o: O, m: M, b }); buildings.push(b); if (end) paths.push({ pts: [door, end], w: toPlaza ? 2.2 : 1.3, of: buildings.length - 1 });
    return b;
  }
  // landmarks: random spots by zone (plaza rim, core, edge), square to their road
  function tryPlace(model, kind, mode) {
    for (let at = 0; at < 1500; at++) {
      if (mode === 'plaza' && at === 300) mode = 'core';   // big landmark that does not fit the rim: by a road near it
      if (at === 900 && mode !== 'home') mode = 'any';      // still nothing: any road inside the village
      let door, face;
      if (mode === 'plaza') {
        const a = R() * Math.PI * 2, r = plaza.r + rr(1.2, 2.4);
        door = [Math.cos(a) * r, Math.sin(a) * r]; face = [-Math.cos(a), -Math.sin(a)];
      } else {
        const s = pick(samples), r = roads[s.ri], dc = len(s.x, s.z);
        if (mode === 'core' && (dc < plaza.r + 4 || dc > 34)) continue;
        if (mode === 'edge' && (dc < 24 || dc > VR)) continue;
        if (mode === 'home' && (dc < plaza.r + 8 || dc > VR - 6)) continue;
        if (mode === 'any' && (dc < plaza.r + 4 || dc > VR)) continue;
        const tl = len(s.tx, s.tz) || 1, side = R() < 0.5 ? 1 : -1, n = [-s.tz / tl * side, s.tx / tl * side];
        const back = rr(1.6, 2.6);
        door = [s.x + n[0] * (r.w / 2 + back), s.z + n[1] * (r.w / 2 + back)]; face = [-n[0], -n[1]];
      }
      const fr = Math.max(0, geom(model).front); door = [door[0] - face[0] * fr, door[1] - face[1] * fr];   // a porch or forecourt stays off the road
      const b = fit(model, kind, door, face, isHome(kind) ? 1.2 : 1.8, mode === 'plaza');
      if (b) return b;
    }
    return null;
  }
  // a fixed landmark: near its spot in the plan, door square to the nearest road (or to the square); nudged if it does not fit
  function placeFixed(model, F) {
    const G = geom(model);
    for (let at = 0; at < 200; at++) {
      const j = Math.min(at, 60) * 0.35, px = F.at[0] + (at ? rr(-j, j) : 0), pz = F.at[1] + (at ? rr(-j, j) : 0), dp = len(px - plaza.x, pz - plaza.z) || 1, nr = nearRoad(px, pz);
      let door, face, toPlaza = false;
      if (Array.isArray(F.face)) {   // the plan gives the facing (the 2D village's SW / SE): the model's centre goes on the spot
        face = F.face; const d = G.d, dist = (d.x - G.bcx) * d.nx + (d.z - G.bcz) * d.nz; door = [px + face[0] * dist, pz + face[1] * dist];
        const nr = nearRoad(...door); toPlaza = nr.d > 12 ? 'none' : false;
      } else if (F.face === 'plaza' || dp - plaza.r < nr.d) {
        const r = F.r || plaza.r + rr(1.2, 2.0); door = [plaza.x + (px - plaza.x) / dp * r, plaza.z + (pz - plaza.z) / dp * r]; face = [-(px - plaza.x) / dp, -(pz - plaza.z) / dp]; toPlaza = true;
      } else {
        const s = nr.s, w = roads[s.ri].w / 2, tl = len(s.tx, s.tz) || 1; let n = [-s.tz / tl, s.tx / tl];
        if (n[0] * (px - s.x) + n[1] * (pz - s.z) < 0) n = [-n[0], -n[1]];
        const back = rr(1.6, 2.4); door = [s.x + n[0] * (w + back), s.z + n[1] * (w + back)]; face = [-n[0], -n[1]];
      }
      if (!Array.isArray(F.face)) { const fr = Math.max(0, G.front); door = [door[0] - face[0] * fr, door[1] - face[1] * fr] }
      const b = fit(model, F.kind, door, face, F.margin ?? (Array.isArray(F.face) ? 0.3 : 1.2), toPlaza, null, Array.isArray(F.face) ? -1.2 : 0.7);
      if (b) { b.fixed = true; return b }
    }
    return null;
  }
  if (has(K.fountain)) buildings.push({ model: K.fountain, kind: 'fountain', x: 0, z: 0, rot: +(R() * Math.PI * 2).toFixed(3) });
  const fixedKinds = new Set(), missed = [];
  if (LAY) for (const F of LAY.fixed) {
    const m = has(F.model) ? F.model : K.landmarks.find(L => L.kind === F.kind)?.models[0];
    if (m && placeFixed(m, F)) { if (!isHome(F.kind)) fixedKinds.add(F.kind.replace(/\d+$/, '')) } else missed.push(F.kind);
  }
  K.landmarks = K.landmarks.filter(L => !fixedKinds.has(L.kind));
  // reserved land of the plan (open ground or a light wood kept for later, e.g. a farm): a block nothing is built on
  const reserves = (LAY?.reserve || []).map(Z => ({ o: obb(Z.at[0], Z.at[1], Z.h[0], Z.h[1], Z.t || 0), wood: Z.wood ?? 0 }));
  for (const Z of reserves) blocks.push({ o: Z.o, m: Z.o, b: { kind: 'reserve' } });
  if (LAY?.extraHomes != null) K.villagers = Math.min(K.villagers, LAY.extraHomes);
  // fixed props and trees of the plan (market stalls, the trees round the square): blocks first, so the rows leave them room
  const fixedProps = [];
  if (LAY) for (const P of LAY.props || []) {
    if (!has(P.model)) continue;
    const I = info[P.model], t = P.rot ?? Math.atan2(-P.at[0], -P.at[1]), sc = P.tree ? 0.45 : 1;   // a tree blocks only round its trunk
    const hx = (I.max[0] - I.min[0]) / 2 * sc, hz = (I.max[1] - I.min[1]) / 2 * sc, bc = rot((I.max[0] + I.min[0]) / 2 * sc, (I.max[1] + I.min[1]) / 2 * sc, t);
    const O = obb(P.at[0] + bc[0], P.at[1] + bc[1], hx, hz, t);
    if (blocks.some(B => obbHit(O, B.o)) || nearRoad(...O.c).d < Math.min(hx, hz)) continue;
    blocks.push({ o: O, m: obb(O.c[0], O.c[1], hx + 0.6, hz + 0.6, t), b: { kind: 'prop' } }); fixedProps.push({ ...P, rot: t });
  }
  for (const L of K.landmarks) if (L.where === 'plaza') tryPlace(pick(L.models), L.kind, 'plaza');

  // 3 · street rows: walk each road side, put buildings shoulder to shoulder on one building line
  //     (one setback per street side, door square to the road, a small even gap), until the village edge.
  //     Shops, bakery and healer join the rows near the plaza, the forge near the edge, the two named homes anywhere.
  const queue = [...K.landmarks.filter(L => L.where !== 'plaza').map(L => ({ ...L, model: pick(L.models) })), ...K.homes.map(H => ({ ...H, where: 'home', model: pick(H.models) }))];
  const wants = dc => queue.findIndex(q => (q.where === 'core' && dc < 32 && R() < 0.45) || (q.where === 'edge' && dc > 26 && R() < 0.3) || (q.where === 'home' && dc > plaza.r + 10 && R() < 0.12));
  let last = null, homes = 0;
  const nextHome = () => { let m, k = 0; do { m = pick(K.villager) } while (m === last && K.villager.length > 1 && ++k < 20); return m };
  for (const [ri, road] of roads.entries()) for (const side of [1, -1]) {
    const sb = ri === 0 ? rr(1.4, 1.9) : rr(1.1, 1.6), gap = ri === 0 ? [0.7, 1.3] : [0.9, 2.0];
    let s = 1, nb = null;
    while (s < road.L - 2 && homes < K.villagers) {
      const P0 = roadAt(road, s + 3), d0 = len(P0.x, P0.z), qi = wants(d0), q = qi >= 0 ? queue[qi] : null;
      if (!q && !K.villager.length) { s += 2; continue }
      const m = q ? q.model : nextHome(), kind = q ? q.kind : K.homeKinds[0], G = geom(m), sc = s + G.w / 2, P = roadAt(road, sc), dc = len(P.x, P.z);
      if (dc > VR || dc < plaza.r + 5) { s += 2; nb = null; continue }
      const n = [-P.tz * side, P.tx * side], face = [-n[0], -n[1]], t = angOf(face[0], face[1]) - angOf(G.d.nx, G.d.nz);
      const wl = rot(G.lat[0], G.lat[1], t), sg = Math.sign(wl[0] * P.tx + wl[1] * P.tz) || 1, Q = roadAt(road, sc + sg * G.dl);
      const off = road.w / 2 + Math.max(0.4, sb - G.front);   // every box front on the same building line
      const door = [Q.x + n[0] * off, Q.z + n[1] * off];
      const b = fit(m, kind, door, face, q && !isHome(kind) ? 0.9 : 0.4, false, nb);
      if (b) { nb = blocks[blocks.length - 1]; if (q) queue.splice(qi, 1); else { last = m; homes++ } s += G.w + rr(...gap) + (q ? 0.8 : 0) } else s += 0.8;
    }
  }
  for (const q of queue) tryPlace(q.model, q.kind, q.where);   // whatever did not find a place in a row

  // 4 · back gardens: a plot the width of the house behind it, fenced on the back and sides, laid out in rows
  //     (vegetable beds, flower beds, a small orchard or a work yard). Neighbouring plots line up into strips.
  const propR = m => { const I = info[m]; return I ? Math.max(I.max[0] - I.min[0], I.max[1] - I.min[1]) / 2 : 0.5 };
  const addProp = (m, x, z, a, r, extra = {}) => props.push({ model: m, x: +x.toFixed(2), z: +z.toFixed(2), rot: +a.toFixed(3), r: r ?? propR(m), ...extra });
  for (const P of fixedProps) if (P.tree) trees.push({ model: P.model, x: P.at[0], z: P.at[1], a: P.rot, s: 1, fixed: true }); else addProp(P.model, P.at[0], P.at[1], P.rot, undefined, { fixed: true });
  const free = (x, z, r, own) => inMap(x, z, 2) && nearRoad(x, z).d > r + 0.4 && len(x, z) > plaza.r + r + 0.3 &&
    !blocks.some(B => obbDist(B.o, x, z) < r + 0.25) && !pathHit(x, z, r + 0.7) && !props.some(p => len(p.x - x, p.z - z) < r + p.r + 0.15) &&
    !(own && len(x - own.door[0], z - own.door[1]) < r + 1.4);
  const ext = (O, ax) => O.h[0] * Math.abs(O.ax[0][0] * ax[0] + O.ax[0][1] * ax[1]) + O.h[1] * Math.abs(O.ax[1][0] * ax[0] + O.ax[1][1] * ax[1]);
  const PLOT = K.plot.kinds.filter(([, w]) => w > 0);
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
    const b = B.b; if (!isHome(b.kind) || !FENCE && !PLOT.length) continue;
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
    if (FENCE) { fenceRun(at(-h[0], -h[1] + 0.2), at(-h[0], h[1])); fenceRun(at(-h[0], h[1]), at(h[0], h[1])); fenceRun(at(h[0], h[1]), at(h[0], -h[1] + 0.2)) }
    const W = 2 * h[0] - 1.2, D = 2 * h[1] - 1.2;
    const crops = (K.plot.crops || []).filter(has);
    if (P.kind === 'veg' && crops.length) {   // crop rows: one kind per row, a cell every 0.8 m, a raised bed at the house end
      const nu = Math.max(1, Math.floor(W / 0.8)), nv = Math.max(1, Math.floor((D - 1.4) / 1.0));
      if (has(K.plot.bed)) { const [x, z] = at(0, -D / 2 + 0.5); addProp(K.plot.bed, x, z, ang, 0.7, { plot: true }) }
      for (let j = 0; j < nv; j++) { const kind = pick(crops).replace(/-[34]$/, ''); for (let i = 0; i < nu; i++) { const [x, z] = at((i - (nu - 1) / 2) * W / nu, -D / 2 + 1.6 + j * 1.0); const m = has(kind + '-4') && R() < 0.6 ? kind + '-4' : has(kind + '-3') ? kind + '-3' : kind + '-4'; if (has(m)) addProp(m, x, z, R() * 6.28, 0.3, { plot: true }) } }
    } else if (P.kind === 'veg' && has(K.plot.bed)) {   // beds in straight rows, long side across the plot
      const bw = 1.75, bd = 1.25, nu = Math.max(1, Math.floor(W / (bw + 0.5))), nv = Math.max(1, Math.floor(D / (bd + 0.6)));
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const [x, z] = at((i - (nu - 1) / 2) * W / nu, (j - (nv - 1) / 2) * D / nv); addProp(K.plot.bed, x, z, ang, 0.7, { plot: true }) }
    } else if (P.kind === 'flower') {
      const nu = Math.max(1, Math.floor(W / 2.6));
      const fl = (K.plot.flower || []).filter(has);
      for (let i = 0; i < nu && fl.length; i++) { const [x, z] = at((i - (nu - 1) / 2) * W / nu, D / 2 - 0.9); addProp(fl[i % fl.length], x, z, ang, 0.9, { plot: true }) }
      if (D > 3 && has(K.bench)) { const [x, z] = at(0, -D / 2 + 1); addProp(K.bench, x, z, ang + Math.PI, 0.9, { plot: true }) }
    } else if (P.kind === 'orchard') {
      const nu = Math.max(1, Math.floor(W / 4.2));
      for (let i = 0; i < nu; i++) { const [x, z] = at((i - (nu - 1) / 2) * W / nu, 0); trees.push({ model: pick(K.plot.orchard.filter(has).length ? K.plot.orchard.filter(has) : ['tree-round']), x: +x.toFixed(2), z: +z.toFixed(2), s: +rr(0.5, 0.6).toFixed(2), a: +(R() * 6.28).toFixed(2) }) }
    } else {   // work yard along the back fence
      const pool = K.plot.yard.filter(has);
      let u = -W / 2;
      while (u < W / 2 - 0.5 && pool.length) { const m = pick(pool), r = propR(m); if (u + 2 * r > W / 2 + 0.3) break; const [x, z] = at(u + r, D / 2 - r + 0.2); addProp(m, x, z, ang + Math.PI, r, { plot: true }); u += 2 * r + 0.4 }
    }
  }

  // 5 · yards: landmarks keep their themed props; houses get one or two by the door or the side walls
  for (const B of blocks) {
    const b = B.b, pool = (K.yards[b.kind] || []).filter(([m]) => has(m)); if (!pool.length) continue;
    const home = isHome(b.kind), sigs = ((K.sig || {})[b.kind] || []).filter(has);
    const [lo, hi] = home && K === K0 && !K0.ctx ? [1, 3] : K.count[b.kind] || [1, 3]; let want = Math.min(MAX_PROPS, Math.round(rr(lo, hi))), placed = 0;
    const f = b.face, rgt = [-f[1], f[0]], O = B.o, ef = ext(O, f), er = ext(O, rgt);
    for (let at = 0; at < 160 && placed < want; at++) {
      const m = placed < sigs.length ? sigs[placed] : wpick(pool), r = propR(m);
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
  const LAMP = has(K.lamp) ? K.lamp : null;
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
    const ST = K.streetTrees.filter(has); if (!ST.length) continue;
    const sp = ri === 0 ? ST[0] : pick(ST), beat = ri === 0 ? 9 : 10;
    for (let s = 4 + (side > 0 ? beat / 2 : 0); s < road.L; s += beat) {
      const [x, z] = edgeAt(road, s, side, 1.4), dc = len(x, z);
      if (dc < plaza.r + 4 || dc > VR + 10 || !inMap(x, z, 3)) continue;
      if (nearRoad(x, z).d < 1.1 || blocks.some(B => obbDist(B.o, x, z) < 2.4) || pathHit(x, z, 1.6) || inPlot(x, z, 1) || props.some(p => len(p.x - x, p.z - z) < p.r + 1.4) || trees.some(t => len(t.x - x, t.z - z) < 4)) continue;
      trees.push({ model: sp, x: +x.toFixed(2), z: +z.toFixed(2), s: +rr(0.5, 0.56).toFixed(2), a: +(R() * 6.28).toFixed(2), street: true });
    }
  }
  for (const road of roads.slice(2)) {
    const p = road.pts[6], q = road.pts[8], tl = len(q[0] - p[0], q[1] - p[1]) || 1, x = p[0] + (q[1] - p[1]) / tl * (road.w / 2 + 0.8), z = p[1] - (q[0] - p[0]) / tl * (road.w / 2 + 0.8);
    const sign = has(K.sign) ? K.sign : 'mira-sign-post';
    if (free(x, z, 0.4)) addProp(sign, x, z, angOf(q[0] - p[0], q[1] - p[1]), 0.4);
  }
  for (let k = 0; k < 12; k++) {   // plaza ring: bench, planter, bench, lamp … evenly round the fountain
    const a = k / 12 * Math.PI * 2, r = plaza.r - 1.3, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (samples.some(s => s.ri === 0 && len(s.x - x, s.z - z) < 4.5) || samples.some(s => s.ri === 1 && len(s.x - x, s.z - z) < 3.5) || pathHit(x, z, 1.6)) continue;
    const ring = K.ring.filter(has), m = k % 3 === 2 && LAMP ? LAMP : k % 3 === 1 && has(K.bench) ? K.bench : ring.length ? pick(ring) : null; if (!m) continue;
    if (m === LAMP) lamps.push({ x: +x.toFixed(2), z: +z.toFixed(2) });
    addProp(m, x, z, angOf(-x, -z) - Math.PI / 2, propR(m), { plaza: true });
  }

  // 6b · plaza features (notice board, proclamation board, flag, well, statue …) on the plaza edge; gates where the main road
  //      leaves the village, with wall or fence stubs either side; roadside pieces (milestone, cairn, cart …) out past the houses
  { const F = (K.plazaFeatures || []).filter(has), n = Math.min(F.length, opt.features ?? 3), used = new Set();
    for (let at = 0, k = 0; at < 400 && k < n; at++) {
      const m = pick(F); if (used.has(m)) continue; const r = propR(m), a = R() * Math.PI * 2, d = plaza.r + r + rr(0.4, 2.2), x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (!free(x, z, r) || inPlot(x, z, r)) continue;
      addProp(m, x, z, angOf(-x, -z) - Math.PI / 2, r, { plaza: true }); used.add(m); k++;
    } }
  const gates = [];
  if (has(K.gate)) for (const [ri, end] of LAY?.gateEnds || [[0, 0], [0, 1], [1, 1]]) {   // a plan names its gate road ends
    const road = roads[ri]; if (!road) continue;
    let s = end ? road.L : 0; const step = end ? -0.5 : 0.5;
    while (s >= 0 && s <= road.L) { const P = roadAt(road, s); if (len(P.x, P.z) < VR + 7) break; s += step }
    if (len(roadAt(road, s).x, roadAt(road, s).z) < VR) continue;   // the road ends inside the village: no gate
    const m = K.gate, I = info[m], hw = (I.max[0] - I.min[0]) / 2;
    let P = roadAt(road, s);   // step outward until the gate clears the last houses
    for (let k = 0; k < 80 && s >= 0 && s <= road.L && blocks.some(B => obbDist(B.o, P.x, P.z) < hw + 1) && inMap(P.x, P.z, hw + 1); k++) { s -= step; P = roadAt(road, s) }
    if (!inMap(P.x, P.z, hw + 1) || blocks.some(B => obbDist(B.o, P.x, P.z) < hw + 1)) continue;
    const t = Math.atan2(P.tx, P.tz);
    props.push({ model: m, x: +P.x.toFixed(2), z: +P.z.toFixed(2), rot: +t.toFixed(3), r: hw, gate: true }); gates.push(P);
    if (has(K.wallSeg)) { const W = info[K.wallSeg], sl = Math.max(W.max[0] - W.min[0], W.max[1] - W.min[1]), along = (W.max[0] - W.min[0]) >= (W.max[1] - W.min[1]);
      for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
        const u = hw + sl * (k + 0.5) - 0.1, x = P.x + P.tz * sd * u, z = P.z - P.tx * sd * u;
        if (!inMap(x, z, 2) || nearRoad(x, z).d < 0.5 || blocks.some(B => obbDist(B.o, x, z) < 1) || trees.some(q => len(q.x - x, q.z - z) < 1.5)) break;
        props.push({ model: K.wallSeg, x: +x.toFixed(2), z: +z.toFixed(2), rot: +(t + (along ? 0 : Math.PI / 2)).toFixed(3), r: sl / 2, fence: true });
      } }
  }
  { const RS = (K.roadside || []).filter(has); let n = 0;
    for (const [ri, road] of roads.entries()) for (let s = 10 + rr(0, 8); s < road.L && RS.length && n < (opt.roadside ?? 8); s += rr(14, 24)) {
      const side = R() < 0.5 ? 1 : -1, m = pick(RS), r = propR(m), [x, z, P] = edgeAt(road, s, side, r + 0.6), dc = len(x, z);
      if (dc < VR - 4 || gates.some(G => len(G.x - x, G.z - z) < 6) || !free(x, z, r) || inPlot(x, z, r)) continue;
      addProp(m, x, z, angOf(P.tx, P.tz) + (R() < 0.5 ? 0 : Math.PI), r, { roadside: true }); n++;
    } }

  // 7 · fields in the open ground between and beyond the houses: rectangles square to the nearest road, crop rows on the ground
  for (let at = 0; at < 600 && fields.length < (opt.fields ?? 11); at++) {
    const a = R() * Math.PI * 2, r = rr(plaza.r + 16, S - 8), cx = Math.cos(a) * r, cz = Math.sin(a) * r, nr = nearRoad(cx, cz);
    if (nr.d < 2 || nr.d > 28) continue;
    const tl = len(nr.s.tx, nr.s.tz) || 1, ax = [nr.s.tx / tl, nr.s.tz / tl], F = { c: [cx, cz], h: [rr(6, 10), rr(4.5, 7)], ax: [ax, [-ax[1], ax[0]]], crop: pick(K.crops) };
    const pts = obbPoints(F, 1.5);
    if (!pts.every(([x, z]) => inMap(x, z, 3)) || pts.some(([x, z]) => nearRoad(x, z).d < 1 || pathHit(x, z, 1) || inPlot(x, z, 1) || inField(x, z, 1.5))) continue;
    if (blocks.some(B => obbHit(F, B.m))) continue;
    fields.push(F);
  }

  { const FP = (K.fieldProps || []).filter(has);   // a scarecrow, hay or a cart on some fields
    for (const F of fields) { if (!FP.length || R() < 0.4) continue; const m = pick(FP), r = propR(m), u = rr(-F.h[0] + r + 1, F.h[0] - r - 1), v = rr(-F.h[1] + r + 1, F.h[1] - r - 1);
      const x = F.c[0] + F.ax[0][0] * u + F.ax[1][0] * v, z = F.c[1] + F.ax[0][1] * u + F.ax[1][1] * v; if (free(x, z, r)) addProp(m, x, z, R() * 6.28, r, { field: true }) } }

  // 8 · trees: almost none loose inside the village (streets and orchards have theirs), a mixed wood outside
  const WOOD = K.wood.filter(([m]) => info[m]);
  for (let gx = -S - 14; gx <= S + 14; gx += 4.6) for (let gz = -S - 14; gz <= S + 14; gz += 4.6) {
    const x = gx + rr(-1.8, 1.8), z = gz + rr(-1.8, 1.8), dc = len(x, z), near = Math.min(...blocks.filter(B => B.b.kind !== 'reserve').map(B => obbDist(B.o, x, z))), Z = reserves.find(Z => obbDist(Z.o, x, z) === 0);
    const p = Z ? Z.wood : dc > S - 10 ? 0.85 : dc > VR + 8 ? 0.45 : near > 12 ? 0.08 : 0;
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
    theme: K.name, ground: K.ground || 'grass', stats: { placed: buildings.length, homes: buildings.filter(b => isHome(b.kind)).length, plots: plots.length, fields: fields.length, maxHomes: K.villagers, props: props.length, ...(LAY ? { fixed: buildings.filter(b => b.fixed).length, missed } : {}) },
  };
}

// a fixed plan by name (js/town3d/layouts/<name>.js exports <NAME>), e.g. loadLayout('fernvale')
// A drawn plan (the 2D village) leaves road ends hanging a few metres short of the next road. tidy: a road end that is no
// gate and stops within `reach` m of another road runs on along its own line until it meets that road (or the plaza);
// when its own line misses, it turns square onto the nearest road. Ends already on a road (< 1.5 m) stay as they are.
function tidyRoads(roads, gates, reach, plaza, straight) {
  const segs = (r) => { const o = []; for (let i = 1; i < r.ctrl.length; i++) o.push([r.ctrl[i - 1], r.ctrl[i]]); return o };
  const near = (x, z, skip) => { let best = null; roads.forEach((r, j) => { if (j === skip) return; for (const [a, b] of segs(r)) {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l));
    const q = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(x - q[0], z - q[1]) - r.w / 2; if (!best || d < best.d) best = { d, q } } }); return best };
  const cast = (p, dir, skip) => { let best = null; roads.forEach((r, j) => { if (j === skip) return; for (const [a, b] of segs(r)) {   // ray p + t·dir against segment a–b
    const ex = b[0] - a[0], ez = b[1] - a[1], den = dir[0] * ez - dir[1] * ex; if (Math.abs(den) < 1e-6) continue;
    const wx = a[0] - p[0], wz = a[1] - p[1], t = (wx * ez - wz * ex) / den, u = (wx * dir[1] - wz * dir[0]) / den;
    if (t > 0.5 && u >= -0.02 && u <= 1.02 && (!best || t < best.t)) best = { t, q: [p[0] + dir[0] * t, p[1] + dir[1] * t] } } }); return best };
  roads.forEach((r, i) => {
    const c = r.ctrl, loop = Math.hypot(c[0][0] - c[c.length - 1][0], c[0][1] - c[c.length - 1][1]) < 0.5;
    if (loop) return;
    for (const e of [0, 1]) {
      if (gates.some(([ri, end]) => ri === i && end === e)) continue;
      const p = e ? c[c.length - 1] : c[0], q0 = e ? c[c.length - 2] : c[1], n = near(p[0], p[1], i);
      if (Math.hypot(p[0], p[1]) - plaza.r < 2) continue;
      if (!n || n.d < 1.5 || n.d > reach) continue;
      const L = Math.hypot(p[0] - q0[0], p[1] - q0[1]) || 1, dir = [(p[0] - q0[0]) / L, (p[1] - q0[1]) / L];
      const hit = cast(p, dir, i), to = hit && hit.t < Math.max(reach, n.d * 1.6) ? hit.q : n.q;
      if (e) c.push(to); else c.unshift(to);
      r.pts = straight(c, 0.5); r.tidied = (r.tidied || 0) + 1;
    }
  });
}

export async function loadLayout(name) { return name ? (await import(`./layouts/${name}.js`))[name.toUpperCase()] || null : null }
