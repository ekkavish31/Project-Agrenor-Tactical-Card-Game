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
const BACK = 2.2;   // grass kept round a building toward buildings of other streets (was 1.6 until 18 Dec 2026: backs of two streets jammed together)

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
  const isHome = k => K.homeKinds.includes(k);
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
  if (!LAY) {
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
    const Mw = obb(O.c[0], O.c[1], G.hx + Math.max(margin, BACK), G.hz + Math.max(margin, BACK), t);   // others (backs, other streets) keep a lane of grass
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
        if (mode === 'home' && (dc < Math.max(plaza.r + 8, LAY?.homesFrom || 0) || dc > VR - 6)) continue;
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
  // a place of a fixed plan that copies a 2D village (18 Dec 2026, user: "2D has coordinates, land plots and facings, follow them"):
  // the model stands in its 2D land plot F.plot (m along x, z; F.at = its middle), door toward F.face, its back on the back edge
  // of the plot, centred side to side, and shrunk (never grown) until it fits. Nothing nudges it; what comes later keeps clear.
  function placeExact(model, F) {
    const G = geom(model), d = G.d, t = angOf(F.face[0], F.face[1]) - angOf(d.nx, d.nz);
    const c = Math.abs(Math.cos(t)), sn = Math.abs(Math.sin(t)), ex = G.hx * c + G.hz * sn, ez = G.hx * sn + G.hz * c;
    const s = F.plot ? Math.min(1, F.plot[0] / (2 * ex), F.plot[1] / (2 * ez)) : 1;
    // back to the back of the plot, like the 2D pictures: a house stands at the back of its land with the yard in front of the door
    const [fx, fz] = F.face, back = F.plot ? Math.max(0, Math.abs(F.plot[0] / 2 * fx) + Math.abs(F.plot[1] / 2 * fz) - (ex * Math.abs(fx) + ez * Math.abs(fz)) * s) : 0;
    const C = [F.at[0] - fx * back, F.at[1] - fz * back];
    const bc = rot(G.bcx, G.bcz, t), pos = [C[0] - bc[0] * s, C[1] - bc[1] * s], dd = rot(d.x, d.z, t), door = [pos[0] + dd[0] * s, pos[1] + dd[1] * s];
    const O = obb(C[0], C[1], G.hx * s, G.hz * s, t), M = obb(C[0], C[1], G.hx * s + 0.3, G.hz * s + 0.3, t);
    const b = { model, kind: F.kind, x: +pos[0].toFixed(3), z: +pos[1].toFixed(3), rot: +t.toFixed(4), ...(s < 0.999 ? { s: +s.toFixed(3) } : {}),
      door: door.map(v => +v.toFixed(2)), face: F.face.map(v => +v.toFixed(3)), fixed: true, ...(F.id ? { id: F.id } : {}), ...(F.fence ? { fence: F.fence } : {}), ...(F.job ? { job: F.job } : {}), ...(F.yard ? { ownYard: true } : {}), ...(F.lot ? { lotSet: F.lot } : {}) };
    blocks.push({ o: O, m: M, b }); buildings.push(b);
    const nr = nearRoad(door[0], door[1]);   // a footpath from the door to its road, as the 2D village walks it
    if (nr.d < 14) { const sg = nr.s, w = roads[sg.ri].w / 2, l = len(door[0] - sg.x, door[1] - sg.z) || 1; paths.push({ pts: [door, [sg.x + (door[0] - sg.x) / l * w * 0.8, sg.z + (door[1] - sg.z) / l * w * 0.8]], w: 1.3, of: buildings.length - 1 }) }
    return b;
  }
  // a place on a street (talchor.js): the middle of its front at F.front on the kerb line, facing the street, set back as far as
  // its own yard props reach; when something is in the way it slides along the street, nearest free spot first
  function placeFront(model, F) {
    const G = geom(model), d = G.d, f = F.face, along = [-f[1], f[0]], dist = (d.x - G.bcx) * d.nx + (d.z - G.bcz) * d.nz, half = G.hx * Math.abs(d.nx) + G.hz * Math.abs(d.nz);
    const yardF = Math.max(0, ...(F.yard || []).map(([, x, z]) => (x - G.bcx) * d.nx + (z - G.bcz) * d.nz + 0.6 - half)), back = Math.max(1.8, yardF + 0.6);
    for (let k = 0; k < 60; k++) for (const more of [0, 1.5, 3]) {
      const s = Math.ceil(k / 2) * (k % 2 ? 0.6 : -0.6), c = [F.front[0] + along[0] * s - f[0] * (back + half + more), F.front[1] + along[1] * s - f[1] * (back + half + more)];
      // the box middle on c: the door point fit() wants lies 1.3 m before the model's door, shifted sideways by the door's own offset
      const dl = G.dl, t = angOf(f[0], f[1]) - angOf(d.nx, d.nz), wl = rot(G.lat[0], G.lat[1], t);
      const door = [c[0] + f[0] * (dist + 1.3) + wl[0] * dl, c[1] + f[1] * (dist + 1.3) + wl[1] * dl];
      const b = fit(model, F.kind, door, f, 0.9, false);
      if (b) { b.fixed = true; if (F.id) b.id = F.id; if (F.fence) b.fence = F.fence; if (F.yard) b.ownYard = true; if (F.lot) b.lotSet = F.lot; return b }
    }
    return null;
  }
  // a fixed landmark: near its spot in the plan, door square to the nearest road (or to the square); nudged if it does not fit
  function placeFixed(model, F) {
    if (F.exact) return placeExact(model, F);
    if (F.front) return placeFront(model, F);
    const G = geom(model);
    // a big landmark with its own yard (temples, 20 Dec 2026): when its front (stair, forecourt) would reach past the front of
    // its 2D plot, its spot steps back by the difference, so the stair stays off the road and the fence has room
    let sx = F.at[0], sz = F.at[1];
    if (F.yard && Array.isArray(F.face) && F.plot) {
      const [fx, fz] = F.face, reach = G.hx * Math.abs(fx) + G.hz * Math.abs(fz), half = Math.abs(F.plot[0] / 2 * fx) + Math.abs(F.plot[1] / 2 * fz), back = Math.max(0, reach - half + 1.5);
      sx -= fx * back; sz -= fz * back;
    }
    for (let at = 0; at < 200; at++) {
      const j = Math.min(at, 60) * 0.35, px = sx + (at ? rr(-j, j) : 0), pz = sz + (at ? rr(-j, j) : 0), dp = len(px - plaza.x, pz - plaza.z) || 1, nr = nearRoad(px, pz);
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
      if (b) { b.fixed = true; if (F.id) b.id = F.id; if (F.fence) b.fence = F.fence; if (F.job) b.job = F.job; if (F.yard) b.ownYard = true; if (F.lot) b.lotSet = F.lot; return b }
    }
    return null;
  }
  const PLN = LAY?.scape ? LAY : null;   // a fully drawn plan (layouts/talchor.js): its own centre, fields, gates and pieces; nothing random but yards, verges and wood
  if (has(K.fountain) && !PLN) buildings.push({ model: K.fountain, kind: 'fountain', x: 0, z: 0, rot: +(R() * Math.PI * 2).toFixed(3) });
  const fixedKinds = new Set(), missed = [], yardProps = [];
  if (LAY) for (const F of LAY.fixed) {
    const m = has(F.model) ? F.model : K.landmarks.find(L => L.kind === F.kind)?.models[0];
    const fb = m && placeFixed(m, F);
    if (fb) { if (!isHome(F.kind)) fixedKinds.add(F.kind.replace(/\d+$/, '')) } else missed.push(F.kind);
    // the building's own yard (the props its painting shows round it): [model, x, z, rot] in the building's GLB frame,
    // turned and moved with the building wherever placeFixed put it
    if (fb && F.yard) for (const [pm, x, z, a = 0] of F.yard) { const p = rot(x * (fb.s || 1), z * (fb.s || 1), fb.rot); yardProps.push({ model: pm, at: [fb.x + p[0], fb.z + p[1]], rot: fb.rot + a, own: fb }) }
  }
  K.landmarks = K.landmarks.filter(L => !fixedKinds.has(L.kind));
  // a plan building with its own yard is one of a kind (the heroes' home): its model is not reused for other houses
  const own = new Set(buildings.filter(b => b.ownYard).map(b => b.model));
  if (own.size) { K.homes = K.homes.map(H => ({ ...H, models: H.models.filter(m => !own.has(m)) })).filter(H => H.models.length); K.villager = K.villager.filter(m => !own.has(m)) }
  // reserved land of the plan (open ground or a light wood kept for later, e.g. a farm): a block nothing is built on
  const reserves = (LAY?.reserve || []).map(Z => ({ o: obb(Z.at[0], Z.at[1], Z.h[0], Z.h[1], Z.t || 0), wood: Z.wood ?? 0 }));
  for (const Z of reserves) blocks.push({ o: Z.o, m: Z.o, b: { kind: 'reserve' } });
  if (LAY?.extraHomes != null) K.villagers = Math.min(K.villagers, LAY.extraHomes);
  if (LAY?.fences) K.fences = { ...(K.fences || {}), ...LAY.fences };   // a plan may name its own house fence kinds
  // the plan's own pieces (bridges, quays, walls, the centre's things): they stand exactly as drawn; what comes later keeps clear
  if (PLN) for (const { free: loose, ...P } of PLN.pieces) { if (!has(P.model)) { missed.push(P.model); continue }
    const I = info[P.model], k = (P.s || 1) / 2, c = rot((I.max[0] + I.min[0]) * k, (I.max[1] + I.min[1]) * k, P.rot), hx = (I.max[0] - I.min[0]) * k, hz = (I.max[1] - I.min[1]) * k, O = obb(P.x + c[0], P.z + c[1], hx, hz, P.rot);
    props.push({ ...P, plan: true, r: Math.min(hx, hz) + 0.2 }); if (!loose) blocks.push({ o: O, m: O, b: { kind: 'reserve' } }) }
  if (PLN) for (const F of PLN.fields) fields.push(F);
  if (PLN) for (const t of PLN.trees) if (has(t.model)) trees.push(t);
  // fixed props and trees of the plan (market stalls, the trees round the square): blocks first, so the rows leave them room
  const fixedProps = [];
  if (LAY) for (const P of [...yardProps, ...(LAY.props || [])]) {
    if (!has(P.model)) continue;
    const I = info[P.model], t = P.rot ?? Math.atan2(-P.at[0], -P.at[1]), sc = P.tree ? 0.45 : 1;   // a tree blocks only round its trunk
    const hx = (I.max[0] - I.min[0]) / 2 * sc, hz = (I.max[1] - I.min[1]) / 2 * sc, bc = rot((I.max[0] + I.min[0]) / 2 * sc, (I.max[1] + I.min[1]) / 2 * sc, t);
    const O = obb(P.at[0] + bc[0], P.at[1] + bc[1], hx, hz, t);
    // a yard prop may touch its own building and the other pieces of the same yard (crates under the lean-to)
    if (blocks.some(B => (!P.own || (B.b !== P.own && B.b.yardOf !== P.own)) && obbHit(O, B.o)) || nearRoad(...O.c).d < Math.min(hx, hz)) continue;
    blocks.push({ o: O, m: obb(O.c[0], O.c[1], hx + 0.6, hz + 0.6, t), b: { kind: 'prop', ...(P.own ? { yardOf: P.own } : {}) } }); const { own, ...Q } = P; fixedProps.push({ ...Q, rot: t, ...(own ? { of: own.model } : {}) });
  }
  for (const L of K.landmarks) if (L.where === 'plaza') tryPlace(pick(L.models), L.kind, 'plaza');

  // 3 · street rows: walk each road side, put buildings shoulder to shoulder on one building line
  //     (one setback per street side, door square to the road, a small even gap), until the village edge.
  //     Shops, bakery and healer join the rows near the plaza, the forge near the edge, the two named homes anywhere.
  const queue = [...K.landmarks.filter(L => L.where !== 'plaza').map(L => ({ ...L, model: pick(L.models) })), ...K.homes.map(H => ({ ...H, where: 'home', model: pick(H.models) }))];
  const wants = dc => queue.findIndex(q => (q.where === 'core' && dc < 32 && R() < 0.45) || (q.where === 'edge' && dc > 26 && R() < 0.3) || (q.where === 'home' && dc > plaza.r + 10 && R() < 0.12));
  let last = null, homes = 0;
  const nextHome = () => { let m, k = 0; do { m = pick(K.villager) } while (m === last && K.villager.length > 1 && ++k < 20); return m };
  // a street plan (talchor.js: LAY.core = the box of the outer street) fills its blocks and leaves the land outside to fields and wood
  const inCore = (x, z, m = 0) => !LAY?.core || (x > LAY.core[0] - m && z > LAY.core[1] - m && x < LAY.core[2] + m && z < LAY.core[3] + m);
  for (const pass of LAY?.core ? [1] : [0]) for (const [ri, road] of roads.entries()) for (const side of [1, -1]) {
    const sb = ri === 0 ? rr(1.4, 1.9) : rr(1.1, 1.6), gap = ri === 0 ? [0.7, 1.3] : [0.9, 2.0];
    let s = 1, nb = null;
    while (s < road.L - 2 && homes < K.villagers) {
      const P0 = roadAt(road, s + 3), d0 = len(P0.x, P0.z), qi = wants(d0), q = qi >= 0 ? queue[qi] : null;
      if (!q && !K.villager.length) { s += 2; continue }
      const m = q ? q.model : nextHome(), kind = q ? q.kind : K.homeKinds[0], G = geom(m), sc = s + G.w / 2, P = roadAt(road, sc), dc = len(P.x, P.z);
      if (dc > VR || dc < plaza.r + 5 || (!q && dc < (LAY?.homesFrom || 0))) { s += 2; nb = null; continue }   // homesFrom: a fixed plan's own houses fill the middle
      if (pass && Math.min(Math.abs(P.tx), Math.abs(P.tz)) > 0.05) { s += 1; nb = null; continue }   // round a street corner
      const n = [-P.tz * side, P.tx * side], face = [-n[0], -n[1]], t = angOf(face[0], face[1]) - angOf(G.d.nx, G.d.nz);
      const wl = rot(G.lat[0], G.lat[1], t), sg = Math.sign(wl[0] * P.tx + wl[1] * P.tz) || 1, Q = roadAt(road, sc + sg * G.dl);
      const off = road.w / 2 + Math.max(0.4, sb - G.front);   // every box front on the same building line
      const door = [Q.x + n[0] * off, Q.z + n[1] * off];
      if (pass === 1 && !inCore(door[0] + n[0] * 6, door[1] + n[1] * 6)) { s += 2; nb = null; continue }
      const b = fit(m, kind, door, face, q && !isHome(kind) ? 0.9 : 0.55, false, nb);   // houses at least 1.1 m apart (18 Dec 2026: roofs touched at 0.8 m)
      if (b) { nb = blocks[blocks.length - 1]; if (q) queue.splice(qi, 1); else { last = m; homes++ } s += G.w + rr(...gap) + (q ? 0.8 : 0) } else s += 0.8;
    }
  }
  for (const q of queue) tryPlace(q.model, q.kind, q.where);   // whatever did not find a place in a row

  // 4 · back gardens: a plot the width of the house behind it, fenced on the back and sides, laid out in rows
  //     (vegetable beds, flower beds, a small orchard or a work yard). Neighbouring plots line up into strips.
  const propR = m => { const I = info[m]; return I ? Math.max(I.max[0] - I.min[0], I.max[1] - I.min[1]) / 2 : 0.5 };
  const addProp = (m, x, z, a, r, extra = {}) => props.push({ model: m, x: +x.toFixed(2), z: +z.toFixed(2), rot: +a.toFixed(3), r: r ?? propR(m), ...extra });
  for (const P of fixedProps) if (P.tree) trees.push({ model: P.model, x: P.at[0], z: P.at[1], a: P.rot, s: 1, fixed: true }); else addProp(P.model, P.at[0], P.at[1], P.rot, undefined, { fixed: true, ...(P.of ? { of: P.of } : {}) });
  const free = (x, z, r, own) => inMap(x, z, 2) && nearRoad(x, z).d > r + 0.4 && len(x, z) > plaza.r + r + 0.3 &&
    !blocks.some(B => obbDist(B.o, x, z) < r + 0.25) && !pathHit(x, z, r + 0.7) && !props.some(p => len(p.x - x, p.z - z) < r + p.r + 0.15) &&
    !(own && len(x - own.door[0], z - own.door[1]) < r + 1.4);
  const ext = (O, ax) => O.h[0] * Math.abs(O.ax[0][0] * ax[0] + O.ax[0][1] * ax[1]) + O.h[1] * Math.abs(O.ax[1][0] * ax[0] + O.ax[1][1] * ax[1]);
  const PLOT = K.plot.kinds.filter(([, w]) => w > 0);
  for (const B of blocks) {
    const b = B.b; if (!isHome(b.kind) || !PLOT.length) continue;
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
    plots.push(P); B.plot = P;
    const { c, h } = P.o, at = (u, v) => [c[0] + rg[0] * u - f[0] * v, c[1] + rg[1] * u - f[1] * v];   // u across, v away from the house
    const ang = angOf(rg[0], rg[1]);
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

  // 4b · lot boxes: every building's land plot, widened until it meets its neighbours (lotBoxes below)
  lotBoxes({ K, blocks, plots, nearRoad, isHome, plaza, ext });
  // 4c · fences on the lot edges: which yards get one, what kind and what shape (fencePlan below)
  const fenceSegs = [];
  fencePlan({ debug: opt.fenceDebug, buildings, fenceSegs, K, R, has, info, blocks, props, paths, roads, plots, isHome, nearRoad, pathHit, addProp, inMap, plaza, ext, LAY });

  // 4d · land plots dressed (18 Dec 2026, user: every plot gets a defined, decorated lot that suits the place): lotPlan below
  const lots = lotPlan({ K, R, has, info, blocks, plots, paths, buildings, props, pathHit, nearRoad, isHome, plaza, ext, free, inPlot, addProp, propR, wpick, rr, pick, fenceSegs });
  if (PLN) lots.push(...PLN.courts);
  const inLot = (x, z, m = 0) => lots.some(T => obbDist(T, x, z) < m);   // fields and the wood keep off the lots

  // 5 · yards: landmarks keep their themed props; houses get one or two by the door or the side walls
  for (const B of blocks) {
    const b = B.b, pool = (K.yards[b.kind] || []).filter(([m]) => has(m)); if (!pool.length || b.ownYard) continue;   // a plan yard is already dressed
    const home = isHome(b.kind), sigs = ((K.sig || {})[b.kind] || []).filter(has);
    const [lo, hi] = home && K === K0 && !K0.ctx ? [1, 3] : K.count[b.kind] || [1, 3]; let want = Math.max(0, Math.min(MAX_PROPS - (B.lotDecor || 0), Math.round(rr(lo, hi)) - (home ? B.lotDecor || 0 : 0))), placed = 0;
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
      if (B.lotG && !inLotBox(B.lotG.o, x, z, Math.min(r, 0.4))) continue;   // a yard prop stays on its own lot (18 Dec 2026)
      if (fenceSegs.some(([p, q]) => segDist(x, z, p, q) < r + 0.2)) continue;
      if (home && side === 3 && len(x - b.door[0], z - b.door[1]) < r + 0.8) continue;
      a += (home ? 0 : Math.PI / 2 * Math.floor(R() * 4)) * (m.includes('stall') || m.includes('bench') || m.includes('rack') || m.includes('chalk') ? 0 : 1);   // square to the building, no jitter (tidy rows)
      const ma = info[m]?.front ?? 0;
      addProp(m, x, z, a - Math.PI / 2 + ma, r, { of: b.model, bi: buildings.indexOf(b) }); placed++;
    }
  }

  // 6 · street furniture: lamp posts at an even beat on both sides of the main road and the branch,
  //     an avenue of street trees where the frontage is open, a sign at each lane mouth, the plaza ring
  const LAMP = PLN && has('kit-street-lamp') ? 'kit-street-lamp' : has(K.lamp) ? K.lamp : null;
  const edgeAt = (road, s, side, off) => { const P = roadAt(road, s); return [P.x - P.tz * side * (road.w / 2 + off), P.z + P.tx * side * (road.w / 2 + off), P] };
  for (const [ri, road] of roads.entries()) {
    if (PLN ? road.type !== 'cobble' : ri > 1) continue;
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
      if (nearRoad(x, z).d < 1.1 || blocks.some(B => obbDist(B.o, x, z) < 2.4) || pathHit(x, z, 1.6) || inPlot(x, z, 1) || inLot(x, z, 1.2) || props.some(p => len(p.x - x, p.z - z) < p.r + 1.4) || trees.some(t => len(t.x - x, t.z - z) < 4)) continue;
      trees.push({ model: sp, x: +x.toFixed(2), z: +z.toFixed(2), s: +rr(0.5, 0.56).toFixed(2), a: +(R() * 6.28).toFixed(2), street: true });
    }
  }
  for (const road of roads.slice(2)) {
    const p = road.pts[6], q = road.pts[8], tl = len(q[0] - p[0], q[1] - p[1]) || 1, x = p[0] + (q[1] - p[1]) / tl * (road.w / 2 + 0.8), z = p[1] - (q[0] - p[0]) / tl * (road.w / 2 + 0.8);
    const sign = has(K.sign) ? K.sign : 'mira-sign-post';
    if (free(x, z, 0.4)) addProp(sign, x, z, angOf(q[0] - p[0], q[1] - p[1]), 0.4);
  }
  for (let k = PLN ? 12 : 0; k < 12; k++) {   // plaza ring: bench, planter, bench, lamp … evenly round the fountain
    const a = k / 12 * Math.PI * 2, r = plaza.r - 1.3, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (samples.some(s => s.ri === 0 && len(s.x - x, s.z - z) < 4.5) || samples.some(s => s.ri === 1 && len(s.x - x, s.z - z) < 3.5) || pathHit(x, z, 1.6)) continue;
    const ring = K.ring.filter(has), m = k % 3 === 2 && LAMP ? LAMP : k % 3 === 1 && has(K.bench) ? K.bench : ring.length ? pick(ring) : null; if (!m) continue;
    if (m === LAMP) lamps.push({ x: +x.toFixed(2), z: +z.toFixed(2) });
    addProp(m, x, z, angOf(-x, -z) - Math.PI / 2, propR(m), { plaza: true });
  }

  // 6b · plaza features (notice board, proclamation board, flag, well, statue …) on the plaza edge; gates where the main road
  //      leaves the village, with wall or fence stubs either side; roadside pieces (milestone, cairn, cart …) out past the houses
  { const F = (K.plazaFeatures || []).filter(has), n = PLN ? 0 : Math.min(F.length, opt.features ?? 3), used = new Set();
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
  for (let at = 0; !PLN && at < 600 && fields.length < (opt.fields ?? 11); at++) {
    const a = R() * Math.PI * 2, r = rr(plaza.r + 16, S - 8), cx = Math.cos(a) * r, cz = Math.sin(a) * r, nr = nearRoad(cx, cz);
    if (nr.d < 2 || nr.d > 28) continue;
    const tl = len(nr.s.tx, nr.s.tz) || 1, ax = [nr.s.tx / tl, nr.s.tz / tl], F = { c: [cx, cz], h: [rr(6, 10), rr(4.5, 7)], ax: [ax, [-ax[1], ax[0]]], crop: pick(K.crops) };
    const pts = obbPoints(F, 1.5);
    if (!pts.every(([x, z]) => inMap(x, z, 3)) || pts.some(([x, z]) => nearRoad(x, z).d < 1 || pathHit(x, z, 1) || (LAY?.core && inCore(x, z, 4)) || inPlot(x, z, 1) || inLot(x, z, 1) || inField(x, z, 1.5))) continue;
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
    if (PLN?.keep && dc < PLN.keep + 3) continue;
    const p = Z ? Z.wood : PLN?.keep ? 0.8 : dc > S - 10 ? 0.85 : dc > VR + 8 ? 0.45 : near > 12 ? 0.08 : 0;
    if (R() > p) continue;
    const s = rr(0.55, 0.8), r = 3 * s;
    if (nearRoad(x, z).d < r + 1 || dc < plaza.r + 3 || near < r + 1.5 || pathHit(x, z, r + 0.5) || inPlot(x, z, r * 0.6) || inLot(x, z, r * 0.9) || inField(x, z, r * 0.5) || props.some(q => len(q.x - x, q.z - z) < r * 0.5 + q.r)) continue;
    if (trees.some(t => len(t.x - x, t.z - z) < (t.s + s) * 2.6)) continue;
    trees.push({ model: WOOD.length ? wpick(WOOD) : null, x: +x.toFixed(2), z: +z.toFixed(2), s: +s.toFixed(2), k: Math.floor(R() * 3), a: +(R() * 6.28).toFixed(2) });
  }

  return {
    seed, half: S, plaza, roads: roads.map(r => ({ w: r.w, type: r.type, ctrl: r.ctrl.map(p => p.map(v => +v.toFixed(2))), pts: r.pts.filter((_, i) => i % 2 === 0 || i === r.pts.length - 1).map(p => p.map(v => +v.toFixed(2))) })),
    paths: paths.map(p => ({ w: p.w, ...(p.mat ? { mat: p.mat } : {}), pts: p.pts.map(q => q.map(v => +v.toFixed(2))) })),
    lots,
    buildings, props: props.filter(p => p.model).map(({ r, ...p }) => p), lamps, trees,
    plots: plots.map(P => ({ kind: P.kind, c: P.o.c.map(v => +v.toFixed(2)), h: P.o.h.map(v => +v.toFixed(2)), ax: P.o.ax.map(a => a.map(v => +v.toFixed(4))) })),
    fields: fields.map(F => ({ crop: F.crop, c: F.c.map(v => +v.toFixed(2)), h: F.h.map(v => +v.toFixed(2)), ax: F.ax.map(a => a.map(v => +v.toFixed(4))) })),
    ...(PLN ? { scape: PLN.scape, ...(PLN.square ? { square: PLN.square } : {}) } : {}),
    theme: K.name, ground: LAY?.ground || K.ground || 'grass', stats: { placed: buildings.length, homes: buildings.filter(b => isHome(b.kind)).length, plots: plots.length, fenced: buildings.filter(b => b.fenced).length, fences: props.filter(p => p.fence && !p.post).length, lots: lots.length, lotDecor: props.filter(p => p.lot).length, fields: fields.length, maxHomes: K.villagers, props: props.length, ...(LAY ? { fixed: buildings.filter(b => b.fixed).length, missed } : {}) },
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

// ---------------------------------------------------------------- fences (17 Dec 2026 · handoff "ระบบรั้วในเมือง 3D", user chose the whole proposal)
// Which yard gets a fence, in this order: `fence` written in the plan > the building's role (inn, temple, forge …) >
// the owner's job > an ordinary house by town size (hamlet 20 % · village 30 % · town 40 % · capital 50 %).
// No more than 45 % of the houses are fenced, a town uses at most 3 kinds of house fence, and one street (district)
// keeps one kind. Shapes: front (a low garden fence before the house) · back (round the back garden) · ring (all round)
// · court (a yard in front, closed by the house wall) · paddock (a field pen beside or behind the house).
// A run = 4 m pieces, then 2 m and 1 m, a post on every corner and open end (hedges need none), an open gate where the
// footpath crosses (1.6 m house gate, 3 m court gate, 4 m field gate), 0.5 m clear of every road, never on a path,
// and two yards that touch share one line instead of two.
export const FENCE_TYPES = {
  picket: { base: 'wall-fence-picket', gate: 1.6, post: true }, wood: { base: 'wall-fence-wood', gate: 1.6, post: true },
  rail: { base: 'wall-fence-rail', gate: 4.0, post: true }, iron: { base: 'wall-fence-iron', gate: 3.0, post: true },
  stone: { base: 'wall-stone-wall-low', gate: 1.6, post: true }, hedge: { base: 'plant-hedge', gate: 1.6, post: false, stub: 0.7 },
};
export const FENCE_ROLES = {   // landmark roles: the fence each one usually has, how often, and its shape
  inn: { type: 'iron', shape: 'court', p: 0.7 }, temple: { type: 'iron', shape: 'ring', p: 0.8 }, guild: { type: 'stone', shape: 'court', p: 0.7 },
  hall: { type: 'iron', shape: 'court', p: 0.7 }, smith: { type: 'wood', shape: 'court', p: 0.6 }, healer: { type: 'hedge', shape: 'front', p: 0.5 },
  farm: { type: 'rail', shape: 'paddock', p: 0.9 }, work: { type: 'wood', shape: 'court', p: 0.4 }, warehouse: { type: 'wood', shape: 'court', p: 0.4 },
};
export const FENCE_JOBS = { farmer: { type: 'rail', shape: 'paddock' }, herder: { type: 'rail', shape: 'paddock' }, herbalist: { type: 'hedge', shape: 'front' },
  gardener: { type: 'picket', shape: 'front' }, carpenter: { type: 'wood', shape: 'back' }, mason: { type: 'stone', shape: 'front' } };
export const FENCE_TIER = { hamlet: 0.2, village: 0.3, town: 0.4, capital: 0.5, camp: 0 };
const fenceModels = (type, has) => {
  const T = FENCE_TYPES[type]; if (!T || !has(T.base)) return null;
  const m = { type, ...T, pieces: [[4, T.base], [2, T.base + '-2'], [1, T.base + '-1']].filter(([, n]) => has(n)) };
  m.postM = T.post && has(T.base + '-post') ? T.base + '-post' : null; m.gateM = has(T.base + '-gate') ? T.base + '-gate' : null;
  return m;
};
function fencePlan(E) {
  const { K, R, has, info, blocks, props, paths, plots, isHome, nearRoad, pathHit, addProp, inMap, plaza, ext } = E;
  const F = K.fences || {}, tier = K.ctx?.tier || 'village';
  const L2 = (x, z) => Math.hypot(x, z), ang = (x, z) => Math.atan2(-z, x);
  const rotv = (x, z, t) => [x * Math.cos(t) + z * Math.sin(t), -x * Math.sin(t) + z * Math.cos(t)];
  const sd = (px, pz, a, b) => { const vx = b[0] - a[0], vz = b[1] - a[1], l = vx * vx + vz * vz || 1, t = Math.max(0, Math.min(1, ((px - a[0]) * vx + (pz - a[1]) * vz) / l)); return L2(px - a[0] - vx * t, pz - a[1] - vz * t) };
  const runs = [];   // lines already fenced: a touching yard shares them
  const houseTypes = (F.house || ['picket']).filter(t => fenceModels(t, has)).slice(0, 3);
  const district = new Map();   // road index → the house fence kind of that street
  const homes = blocks.filter(B => isHome(B.b.kind)), cap = Math.floor(homes.length * (F.cap ?? 0.45));
  let fencedHomes = 0;
  const choose = B => {
    const b = B.b;
    if (b.fence === false) return null;
    if (b.fence) return { shape: 'front', ...b.fence, why: 'plan' };
    if (b.kind === 'fountain' || b.kind === 'reserve' || b.kind === 'prop') return null;
    const role = (F.roles || FENCE_ROLES)[b.kind];
    if (role) return R() < (role.p ?? 1) ? { ...role, why: 'role' } : null;
    if (b.job && FENCE_JOBS[b.job]) return { ...FENCE_JOBS[b.job], why: 'job' };
    if (!isHome(b.kind) || !houseTypes.length || R() >= (F.chance ?? FENCE_TIER[tier] ?? 0.3)) return null;
    const ri = nearRoad(b.door[0], b.door[1]).s.ri;
    if (!district.has(ri)) district.set(ri, houseTypes[district.size % houseTypes.length]);
    return { type: district.get(ri), shape: R() < 0.7 ? 'front' : 'back', why: 'house' };
  };
  // the corners of a shape in the building's frame (u across, v outward from the door) → lines with an optional gate
  const shapeLines = (B, spec, M) => {
    const b = B.b, f = b.face, rg = [-f[1], f[0]], O = B.o, ef = ext(O, f), er = ext(O, rg), c = O.c;
    const W = (u, v) => [c[0] + rg[0] * u + f[0] * v, c[1] + rg[1] * u + f[1] * v];
    const du = (b.door[0] - c[0]) * rg[0] + (b.door[1] - c[1]) * rg[1];
    const toRoad = nearRoad(b.door[0], b.door[1]).d;   // door → road edge
    const gw = M.gate + (M.stub ? 2 * M.stub : 0);
    if (spec.shape === 'back') {
      const P = B.plot; if (!P) return null;
      const { c: pc, h } = P.o, pf = P.f, prg = P.rg, at = (u, v) => [pc[0] + prg[0] * u - pf[0] * v, pc[1] + prg[1] * u - pf[1] * v];
      return [[{ a: at(-h[0], -h[1] + 0.2), b: at(-h[0], h[1]), open: [1, 0] }, { a: at(-h[0], h[1]), b: at(h[0], h[1]), gate: 0.5 }, { a: at(h[0], h[1]), b: at(h[0], -h[1] + 0.2), open: [0, 1] }]];
    }
    if (spec.shape === 'paddock' || spec.shape === 'side') {   // a pen (paddock) or a walled yard (side) beside the house
      const out = [], sizes = spec.shape === 'paddock' ? [[7, 6], [5, 5]] : [[6, Math.min(2 * ef, 9)], [4.5, Math.min(2 * ef, 6)]];
      for (const sh of [0, 1.5, 3]) for (const [dw, dd] of sizes) for (const sg of [1, -1]) {   // either side, its front in line with the house front (or set back when the house front is on the road, 18 Dec 2026)
        const u0 = sg * (er + (spec.shape === 'side' ? 0.1 : 0.8)), u1 = u0 + sg * dw, v0 = ef - 0.3 - sh, v1 = ef - 0.3 - sh - dd;
        const P = [W(u0, v0), W(u1, v0), W(u1, v1), W(u0, v1)];
        const o = { c: W((u0 + u1) / 2, (v0 + v1) / 2), h: [dw / 2, dd / 2], ax: [rg, f] };
        if (blocks.some(Q => Q !== B && Q.b.kind !== 'reserve' && obbHitF(o, Q.o)) || plots.some(Q => obbHitF(o, Q.o))) continue;
        out.push([{ a: P[0], b: P[1], gate: 0.5 }, { a: P[1], b: P[2] }, { a: P[2], b: P[3] }, { a: P[3], b: P[0] }]);
      }
      return out;
    }
    // free depth in front of the door: walk out along the facing until the road is 0.5 m away (the plan's SW / SE
    // facings do not always look at the nearest road, so the distance to it is not the room in front)
    const vd = (b.door[0] - c[0]) * f[0] + (b.door[1] - c[1]) * f[1];
    let room = 0; while (room < 8 && nearRoad(...W(du, vd + room + 0.2)).d > 0.55) room += 0.2;
    if (E.debug) E.debug.push([b.id || b.kind, "room" + spec.shape, +room.toFixed(1), "er", +er.toFixed(1), "ef", +ef.toFixed(1), "vd", +vd.toFixed(1)]);
    const out = [], gate = uw => (Math.max(-uw + gw / 2 + 0.3, Math.min(uw - gw / 2 - 0.3, du)) + uw) / (2 * uw);
    if (spec.shape === 'front' || spec.shape === 'court') {
      const [lo, hi] = spec.shape === 'court' ? [2.4, 6] : [1.2, 2.4], v0 = Math.min(ef, vd) - 0.1;
      for (let d = Math.min(hi, room); d >= lo - 1e-6; d -= 0.4)
        for (const uw of spec.shape === 'court' ? [er + 1.2, er + 0.6, er + 0.2, er] : [er + 0.3, er]) {
          const A = W(-uw, v0), Bp = W(-uw, vd + d), Cp = W(uw, vd + d), D = W(uw, v0);
          out.push([{ a: A, b: Bp, open: [1, 0] }, { a: Bp, b: Cp, gate: gate(uw) }, { a: Cp, b: D, open: [0, 1] }]);
        }
      // last try: the front line alone (no returns to the house), as most fences of the 2D village are
      if (spec.shape === 'front') for (let d = Math.min(2.4, room); d >= 1.0 - 1e-6; d -= 0.4) { for (const uw of [er + 0.3, er, er - 0.6]) out.push([{ a: W(-uw, vd + d), b: W(uw, vd + d), gate: gate(uw) }]);
        for (const w of [gw + 4.2, gw + 2.2]) out.push([{ a: W(du - w / 2, vd + d), b: W(du + w / 2, vd + d), gate: 0.5 }]) }   // a short garden fence centred on the gate
      return out;
    }
    if (spec.shape === 'ring') {
      const vb = -ef - 1.4;
      // a landmark with its own yard decor (temples) rings it wide enough to keep that decor inside
      for (let d = Math.min(b.ownYard ? 5 : 3.5, room); d >= 1.4 - 1e-6; d -= 0.4) for (const m of b.ownYard ? [3.4, 2.6, 1.4, 0.9] : [1.4, 0.9]) {
        const uw = er + m, P = [W(-uw, vd + d), W(uw, vd + d), W(uw, -ef - m), W(-uw, -ef - m)];
        out.push([{ a: P[0], b: P[1], gate: gate(uw) }, { a: P[1], b: P[2] }, { a: P[2], b: P[3] }, { a: P[3], b: P[0] }]);
      }
      return out;
    }
    return null;
  };
  // the same shapes laid on the building's lot (lotBoxes): the fence follows the lot edge 0.12 m inside it, so fence, ground
  // and the neighbour's lot line up; the side runs of a front or court fence come back to the house front
  const lotLines = (B, shape, M) => {
    const G = B.lotG; if (!G || !['front', 'court', 'back', 'ring'].includes(shape)) return [];
    const b = B.b, f = b.face, rg = [-f[1], f[0]], c = B.o.c, W = (u, v) => [c[0] + rg[0] * u + f[0] * v, c[1] + rg[1] * u + f[1] * v];
    const k = 0.12, uL = G.uL - k, uR = G.uR - k, vF = G.vF - k, vB = -G.vB + k, ef = G.ef;
    const du = (b.door[0] - c[0]) * rg[0] + (b.door[1] - c[1]) * rg[1], vd = (b.door[0] - c[0]) * f[0] + (b.door[1] - c[1]) * f[1];
    const gw = M.gate + (M.stub ? 2 * M.stub : 0), gate = (Math.max(-uL + gw / 2 + 0.3, Math.min(uR - gw / 2 - 0.3, du)) + uL) / (uL + uR);
    const v0 = Math.min(ef, vd) - 0.1, fr = vF - (vd < ef - 0.5 ? ef - 0.6 : Math.max(ef, vd));   // a door in a porch or under steps: the porch counts as yard
    if (shape === 'front' || shape === 'court') {
      if (fr < (shape === 'court' ? 2.0 : 0.9)) return [];
      return [Object.assign([{ a: W(-uL, v0), b: W(-uL, vF), open: [1, 0] }, { a: W(-uL, vF), b: W(uR, vF), gate }, { a: W(uR, vF), b: W(uR, v0), open: [0, 1] }], { lot: 1 })];
    }
    if (shape === 'back') {
      if (-ef + 0.1 - vB < 1.2) return [];
      return [Object.assign([{ a: W(-uL, -ef + 0.1), b: W(-uL, vB), open: [1, 0] }, { a: W(-uL, vB), b: W(uR, vB), gate: 0.5 }, { a: W(uR, vB), b: W(uR, -ef + 0.1), open: [0, 1] }], { lot: 1 })];
    }
    if (fr < 0.9 || -ef - vB < 0.6) return [];   // ring
    return [Object.assign([{ a: W(-uL, vF), b: W(uR, vF), gate }, { a: W(uR, vF), b: W(uR, vB) }, { a: W(uR, vB), b: W(-uL, vB) }, { a: W(-uL, vB), b: W(-uL, vF) }], { lot: 1 })];
  };
  // a line → pieces; a gate leaves its opening (gate model in it) at fraction g along the line
  const piecesOf = (ln, M, own) => {
    const out = [], La = L2(ln.b[0] - ln.a[0], ln.b[1] - ln.a[1]); if (La < 0.6) return out;
    const dx = (ln.b[0] - ln.a[0]) / La, dz = (ln.b[1] - ln.a[1]) / La, P = s => [ln.a[0] + dx * s, ln.a[1] + dz * s];
    const inward = own ? [own.c[0] - (ln.a[0] + ln.b[0]) / 2, own.c[1] - (ln.a[1] + ln.b[1]) / 2] : [0, 0];
    const t0 = ang(dx, dz), side = rotv(0, -1, t0), tIn = side[0] * inward[0] + side[1] * inward[1] >= 0 ? t0 : t0 + Math.PI;   // leaves swing into the yard
    const fill = (s0, s1) => {   // whole pieces, longest first; a last bit under 1 m is left as a gap at the post
      let s = s0;
      while (s1 - s > 0.55) {
        const pc = M.pieces.find(([l]) => l <= s1 - s + 0.25) || M.pieces[M.pieces.length - 1];
        const l = Math.min(pc[0], s1 - s + 0.25); if (pc[0] > s1 - s + 0.25) break;
        const [x, z] = P(s + l / 2); out.push({ m: pc[1], x, z, t: t0, len: l, a: P(s), b: P(s + l) }); s += l;
      }
    };
    if (ln.gate != null && M.gateM && La > M.gate + (M.stub ? 2 * M.stub : 0) + 0.4) {
      const gw = M.gate + (M.stub ? 2 * M.stub : 0) + (M.post ? 0.5 : 0), gc = Math.max(gw / 2, Math.min(La - gw / 2, ln.gate * La));
      fill(0, gc - gw / 2); const [x, z] = P(gc); out.push({ m: M.gateM, x, z, t: tIn, gate: true, len: gw, a: P(gc - gw / 2), b: P(gc + gw / 2) }); fill(gc + gw / 2, La);
    } else fill(0, La);
    return out;
  };
  const okPiece = (p, B) => {
    for (let k = 0; k <= 4; k++) {
      const x = p.a[0] + (p.b[0] - p.a[0]) * k / 4, z = p.a[1] + (p.b[1] - p.a[1]) * k / 4;
      if (!inMap(x, z, 1.5)) return 'map'; if (nearRoad(x, z).d < 0.5) return 'road'; if (L2(x - plaza.x, z - plaza.z) < plaza.r + 0.5) return 'plaza';
      if (!p.gate && pathHit(x, z, 0.45)) return 'path';
      if (blocks.some(Q => Q !== B && Q.b.kind !== 'reserve' && obbDistF(Q.o, x, z) < 0.25)) return 'block';
    }
    return '';
  };
  // where a footpath crosses a line, that line's gate goes (paths run door → road, not always square to the house)
  const crossAt = ln => { for (const p of paths) for (let k = 1; k < p.pts.length; k++) { const t = segX(ln.a, ln.b, p.pts[k - 1], p.pts[k]); if (t != null) return t } return null };
  const shared = (p) => runs.some(r => sd(p.a[0], p.a[1], r.a, r.b) < 0.5 && sd(p.b[0], p.b[1], r.a, r.b) < 0.5);
  const order = [...blocks].sort((A, B) => (B.b.fence ? 2 : FENCE_ROLES[B.b.kind] ? 1 : 0) - (A.b.fence ? 2 : FENCE_ROLES[A.b.kind] ? 1 : 0));
  for (const B of order) {
    const b = B.b; if (!b || !b.door) continue;
    if (isHome(b.kind) && fencedHomes >= cap && !b.fence) continue;
    const spec = choose(B); if (!spec) continue;
    if (E.debug && spec.why === 'plan') E.debug.push([b.id, 'spec', JSON.stringify(spec), 'toRoad', +nearRoad(b.door[0], b.door[1]).d.toFixed(2)]);
    const M = fenceModels(spec.type, has) || (spec.why !== 'plan' && houseTypes[0] ? fenceModels(houseTypes[0], has) : null); if (!M) continue;
    // try the asked shape, then simpler ones (a court that does not fit becomes a front fence; front falls back to back)
    const tries = [spec.shape, ...({ court: ['side', 'front'], ring: ['court', 'side', 'front'], front: ['back', 'side'], paddock: ['back'], back: [], side: ['front'] }[spec.shape] || [])];
    let done = null;
    for (const shape of tries) {
      const onLot = lotLines(B, shape, M), lotOnly = B.lotG && (spec.why === 'house' || spec.why === 'job') && !['paddock', 'side'].includes(shape);   // a plain house fence keeps to its lot or is left out
      const cands = [...onLot, ...(lotOnly ? [] : shapeLines(B, { ...spec, shape }, M) || [])];
      for (const lines of cands) {
      const own = { c: B.o.c };
      for (const ln of lines) { const t = crossAt(ln); if (t != null) ln.gate = t }
      const pcs = lines.flatMap(ln => piecesOf(ln, M, shape === 'back' && B.plot ? { c: B.plot.o.c } : own).map(p => ({ ...p, ln })));
      const bad = pcs.map(p => okPiece(p, B)).filter(Boolean);
      if (E.debug) E.debug.push([b.id || b.kind, shape, lines.length, pcs.length, bad.join(',')]);
      if (!pcs.length || bad.length) continue;
      done = { shape, lines, pcs, lot: !!lines.lot }; break;
      }
      if (done) break;
    }
    if (!done) continue;
    for (const p of done.pcs) {
      if (!p.gate && shared(p)) continue;
      addProp(p.m, p.x, p.z, p.t, 0.3, { fence: true, of: b.model, bi: E.buildings.indexOf(b), ...(p.gate ? { gateOf: b.model } : {}) });
    }
    if (M.postM) {   // a post on every corner and open end, one per spot
      const pts = []; for (const ln of done.lines) { pts.push(ln.a, ln.b) }
      for (const p of done.pcs) if (p.gate) { /* the gate piece has its own posts */ }
      for (const [x, z] of pts) {
        if (props.some(q => q.post && L2(q.x - x, q.z - z) < 0.4) || nearRoad(x, z).d < 0.3) continue;
        addProp(M.postM, x, z, 0, 0.3, { fence: true, post: true, bi: E.buildings.indexOf(b) });
      }
    }
    for (const ln of done.lines) { runs.push(ln); E.fenceSegs?.push([ln.a, ln.b]) }
    // a fence that could not follow the lot (a fixed plan's lot over the kerb, a court cut short by a road): the lot follows
    // the fence instead, so the fence is its border; only where the reshaped lot keeps off the other lots
    const G = B.lotG;
    if (G && !done.lot && ['front', 'court', 'ring', 'back'].includes(done.shape)) {
      const f = b.face, rg = [-f[1], f[0]], c = B.o.c, uv = p => [(p[0] - c[0]) * rg[0] + (p[1] - c[1]) * rg[1], (p[0] - c[0]) * f[0] + (p[1] - c[1]) * f[1]];
      const P = done.lines.flatMap(ln => [uv(ln.a), uv(ln.b)]), us = P.map(p => p[0]), vs = P.map(p => p[1]), k = 0.12;
      const uL = Math.max(G.er, -Math.min(...us) + k), uR = Math.max(G.er, Math.max(...us) + k);
      // a door under a porch: the fence may cross the porch steps, the lot then ends at the fence
      const vd = uv(b.door)[1], vF = done.shape === 'back' ? G.vF : Math.max(vd + 0.3, Math.max(...vs) + k), vB = done.shape === 'back' || done.shape === 'ring' ? Math.max(G.ef, -Math.min(...vs) + k) : G.vB;
      const o = G.box(uL, uR, vB, vF), sh = { c: o.c, h: [o.h[0] - 0.03, o.h[1] - 0.03], ax: o.ax };
      if (!blocks.some(Q => Q !== B && Q.lotG && obbHitF(sh, Q.lotG.o))) Object.assign(G, { uL, uR, vB, vF, o, fd: Math.max(0, vF - G.ef), bd: Math.max(0, vB - G.ef) });
    }
    b.fenced = { type: M.type, shape: done.shape, why: spec.why };
    if (isHome(b.kind)) fencedHomes++;
  }
}
function segX(a, b, c, d) {   // fraction along a→b where it crosses c→d, or null
  const r = [b[0] - a[0], b[1] - a[1]], q = [d[0] - c[0], d[1] - c[1]], den = r[0] * q[1] - r[1] * q[0]; if (Math.abs(den) < 1e-9) return null;
  const t = ((c[0] - a[0]) * q[1] - (c[1] - a[1]) * q[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
  return t > 0.02 && t < 0.98 && u >= 0 && u <= 1 ? t : null;
}
function inLotBox(O, x, z, r = 0) { const dx = x - O.c[0], dz = z - O.c[1]; return Math.abs(dx * O.ax[0][0] + dz * O.ax[0][1]) <= O.h[0] - r && Math.abs(dx * O.ax[1][0] + dz * O.ax[1][1]) <= O.h[1] - r }
function obbHitF(A, B) {
  for (const ax of [...A.ax, ...B.ax]) {
    const d = Math.abs((B.c[0] - A.c[0]) * ax[0] + (B.c[1] - A.c[1]) * ax[1]);
    const ra = A.h[0] * Math.abs(A.ax[0][0] * ax[0] + A.ax[0][1] * ax[1]) + A.h[1] * Math.abs(A.ax[1][0] * ax[0] + A.ax[1][1] * ax[1]);
    const rb = B.h[0] * Math.abs(B.ax[0][0] * ax[0] + B.ax[0][1] * ax[1]) + B.h[1] * Math.abs(B.ax[1][0] * ax[0] + B.ax[1][1] * ax[1]);
    if (d > ra + rb) return false;
  }
  return true;
}
function obbDistF(O, x, z) { const dx = x - O.c[0], dz = z - O.c[1], u = Math.abs(dx * O.ax[0][0] + dz * O.ax[0][1]) - O.h[0], v = Math.abs(dx * O.ax[1][0] + dz * O.ax[1][1]) - O.h[1]; return Math.hypot(Math.max(u, 0), Math.max(v, 0)) }

// ---------------------------------------------------------------- land plots (18 Dec 2026 · user: "every plot gets a defined,
// beautiful lot: random fence, a lot surface that suits the place (grass, stone, tile …), decor, dense detail and variety")
// Every building gets a lot: a rectangle square to it from its front strip (to 0.3 m off the road) over the house and its
// back garden, as wide as the gaps to its neighbours allow. The town's look (theme K.lots, from LOT_LOOKS in theme.js)
// gives the yard surface, the front strip (apron), the footpath material, the edge where no fence stands and a decor
// mood (cottage · tidy · rustic · garden · grand) whose props stand by the door, at the front corners, beside the house
// and on open ground behind it. Lots never overlap another lot, building or back garden; decor never blocks a door,
// path or road (free()). The ground painter (scene.js) draws surface, apron and edge; props go in `props` with lot: true.
const LOT_ROLE = { temple: 'paved', hall: 'paved', guild: 'paved', inn: 'paved', market: 'paved', shop: 'apron', bakery: 'apron', healer: 'garden',
  smith: 'work', forge: 'work', warehouse: 'work', work: 'work', farm: 'work' };
const LOT_MOOD = { temple: 'grand', hall: 'grand', guild: 'grand', inn: 'tidy', shop: 'tidy', bakery: 'tidy', healer: 'garden', smith: 'rustic', forge: 'rustic',
  warehouse: 'rustic', work: 'rustic', farm: 'rustic' };
const LOT_MAX = { 'garden-pond-lilies': 1, 'decor-laundry-line': 2, 'street-well': 2, 'garden-chicken-coop': 2, 'kit-statue': 2, 'decor-chopping-block': 2, 'decor-stepping-stones': 3 };
// lot boxes first (18 Dec 2026, user: "each plot's buildings, props, ground and fences in the right place, tidy"): every lot
// starts as wide as its house (and its back garden), then all lots widen together, 0.1 m a step on each side, until they meet
// a neighbour's lot, a building, a road or the square. Neighbours in a row so share one boundary at the middle of their gap,
// with no sliver of grass between; the fences (fencePlan) are then laid on these edges, and the decor (lotPlan) inside them.
function lotBoxes(E) {
  const { K, blocks, plots, nearRoad, isHome, plaza, ext } = E;
  if (!K.lots) return [];
  const order = blocks.filter(B => B.b?.door && !['fountain', 'reserve', 'prop'].includes(B.b.kind))
    .sort((A, B) => (isHome(A.b.kind) ? 1 : 0) - (isHome(B.b.kind) ? 1 : 0));
  const rim = (o, step = 0.5) => { const pts = []; for (const [a, bb] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) {
    const n = Math.max(1, Math.ceil(2 * Math.max(o.h[0], o.h[1]) / step)); for (let k = 0; k < n; k++) { const t = k / n, su = a[0] + (bb[0] - a[0]) * t, sv = a[1] + (bb[1] - a[1]) * t;
      pts.push([o.c[0] + o.ax[0][0] * o.h[0] * su + o.ax[1][0] * o.h[1] * sv, o.c[1] + o.ax[0][1] * o.h[0] * su + o.ax[1][1] * o.h[1] * sv]) } } return pts };
  const shrink = (o, k) => ({ c: o.c, h: [o.h[0] - k, o.h[1] - k], ax: o.ax });
  const lots = [];
  for (const B of order) {
    const b = B.b, f = b.face, rg = [-f[1], f[0]], O = B.o, ef = ext(O, f), er = ext(O, rg), c = O.c, home = isHome(b.kind);
    const W = (u, v) => [c[0] + rg[0] * u + f[0] * v, c[1] + rg[1] * u + f[1] * v];
    const box = (uL, uR, vB, vF) => ({ c: W((uR - uL) / 2, (vF - vB) / 2), h: [(uL + uR) / 2, (vB + vF) / 2], ax: [rg, f] });
    const kerb = b.fixed ? -1.3 : 0;   // a fixed plan's building may stand a little over the kerb (fit rg), its lot too
    const clear = (x, z, m = 0.3) => nearRoad(x, z).d > m + kerb && Math.hypot(x - plaza.x, z - plaza.z) > plaza.r + 0.4;
    const hitsOther = o => blocks.some(Q => Q !== B && Q.b.yardOf !== b && obbHitF(o, Q.o)) || lots.some(T => obbHitF(o, shrink(T.o, 0.03))) || plots.some(P => P !== B.plot && obbHitF(o, P.o));
    // front strip: walk out from the box front while the strip stays off the road (room for a fence 0.5 m clear), the square and other buildings
    let fd = 0; const cap = home ? 3.5 : 7;
    while (fd < cap) { const v = ef + fd + 0.2, ok = [-1, -0.5, 0, 0.5, 1].every(s => { const [x, z] = W(s * er, v); return clear(x, z, 0.45) && !blocks.some(Q => Q !== B && Q.b.yardOf !== b && obbDistF(Q.o, x, z) < 0.15) }); if (!ok) break; fd += 0.2 }
    fd = Math.max(0, fd - 0.1);
    // back: the back garden when there is one, else open ground behind the house
    let bds = [home ? 3.2 : 4.5, 2.2, 1.2, 0.5, 0], smin = 0;
    if (B.plot) { const P = B.plot.o, vfar = (P.c[0] - c[0]) * f[0] + (P.c[1] - c[1]) * f[1] - P.h[1]; bds = [-vfar - ef]; smin = Math.max(0, P.h[0] - er) }
    let got = null;
    for (const [bd, f2] of [...bds.map(bd => [bd, fd]), [0, fd], [0, 0]]) {
      const o = box(er + smin, er + smin, ef + bd, ef + f2);
      if (!rim(o).every(([x, z]) => clear(x, z, 0.25)) || hitsOther(shrink(o, 0.06))) continue;
      got = { o, uL: er + smin, uR: er + smin, vB: ef + bd, vF: ef + f2, fd: f2, bd }; break;
    }
    if (!got) continue;
    lots.push({ B, ...got, ef, er, W, box, clear, home, cap: home ? 1.6 : 2.6, done: [0, 0] });
  }
  // widen together: each round every lot tries 0.1 m more on each side
  for (let round = 0; round < 26; round++) {
    let grew = false;
    for (const T of lots) for (const sd of [0, 1]) {
      if (T.done[sd] || (sd ? T.uR : T.uL) - T.er >= T.cap) continue;
      const uL = T.uL + (sd ? 0 : 0.1), uR = T.uR + (sd ? 0.1 : 0), o = T.box(uL, uR, T.vB, T.vF);
      const edge = sd ? [T.W(uR, -T.vB), T.W(uR, T.vF)] : [T.W(-uL, -T.vB), T.W(-uL, T.vF)];
      const pts = []; for (let k = 0; k <= 8; k++) pts.push([edge[0][0] + (edge[1][0] - edge[0][0]) * k / 8, edge[0][1] + (edge[1][1] - edge[0][1]) * k / 8]);
      const B = T.B, hit = !pts.every(([x, z]) => T.clear(x, z, 0.25)) || blocks.some(Q => Q !== B && Q.b.kind !== 'reserve' && Q.b.yardOf !== B.b && obbHitF(shrink(o, 0.06), Q.o) && !obbHitF(shrink(T.o, 0.06), Q.o)) ||
        lots.some(U => U !== T && obbHitF(shrink(o, 0.02), shrink(U.o, 0.02))) || plots.some(P => P !== B.plot && obbHitF(shrink(o, 0.06), P.o)) || blocks.some(Q => Q.b.kind === 'reserve' && obbHitF(o, Q.o));
      if (hit) { T.done[sd] = 1; continue }
      T.uL = uL; T.uR = uR; T.o = o; grew = true;
    }
    if (!grew) break;
  }
  for (const T of lots) T.B.lotG = T;
  return lots;
}
function lotPlan(E) {
  const { K, R, has, blocks, plots, paths, buildings, props, pathHit, nearRoad, isHome, plaza, ext, free, inPlot, addProp, propR, wpick, rr, pick } = E;
  const LK = K.lots; if (!LK) return [];
  const out = [], used = new Map(), FS = E.fenceSegs || [];
  const W2 = (list, fb) => { const l = (list || []).filter(([, w]) => w > 0); return l.length ? wpick(l) : fb };
  const order = blocks.filter(B => B.lotG);
  for (const B of order) {
    const b = B.b, f = b.face, rg = [-f[1], f[0]], O = B.o, ef = ext(O, f), er = ext(O, rg), c = O.c, home = isHome(b.kind);
    const W = (u, v) => [c[0] + rg[0] * u + f[0] * v, c[1] + rg[1] * u + f[1] * v];
    const G = B.lotG, o = G.o, fd = G.fd, bd = G.bd, uw = Math.min(G.uL, G.uR), sm = uw - er;
    // the look: yard surface, apron, edge, footpath, mood
    const role = home ? 'home' : LOT_ROLE[b.kind.replace(/\d+$/, '')] || 'apron';
    let surf = role === 'paved' ? W2(LK.paved, 'flag') : role === 'work' ? W2(LK.work, 'earth') : R() < (LK.paveShare || 0) ? W2(LK.paved, 'flag') : W2(LK.home, 'lawn');
    if (role === 'garden') surf = W2(LK.home, 'lawn');
    let apron = home ? W2(LK.apron, null) : role === 'work' ? W2(LK.work, null) : W2(LK.paved, null);
    if (apron === surf || fd < 0.4) apron = null;
    const edge = b.fenced && ['front', 'court', 'ring', 'back'].includes(b.fenced.shape) ? 'fence' : b.lotSet?.edge || (role === 'paved' ? 'kerb' : W2(LK.edge, 'none'));
    const bi = buildings.indexOf(b), path = paths.find(p => p.of === bi);
    const paved = /flag|slate|sandstone|cobble|brick|terracotta|whitetile|glaze/;
    if (path) path.mat = paved.test(apron || '') && R() < 0.6 ? apron : paved.test(surf) ? surf : W2(LK.walk, 'gravel');
    let mood = home ? W2(LK.moods, 'cottage') : LOT_MOOD[b.kind.replace(/\d+$/, '')] || 'tidy';
    // a plan place may set its own lot look (19 Dec 2026, user: each town's guild has its own land plot): surface, apron, edge, mood
    const LS = b.lotSet; if (LS) { if (LS.surf) surf = LS.surf; if (LS.apron !== undefined) apron = LS.apron; if (LS.mood) mood = LS.mood; if (path && LS.walk) path.mat = LS.walk }
    const D = (LK.decor || {})[mood] || {}, cand = sp => (D[sp] || []).filter(m => has(m) && (used.get(m) || 0) < (LOT_MAX[m] ?? 1e9));
    // decor, spot by spot; each prop must stand free (off roads, paths, doors, other props) and inside the lot
    let n = 0; const inside = (x, z, r) => obbDistF({ c: o.c, h: [o.h[0] - r, o.h[1] - r], ax: o.ax }, x, z) === 0;
    // like free(), but a prop may stand against its own house wall (planters under the windows)
    const lfree = (x, z, r) => nearRoad(x, z).d > r + 0.3 && !blocks.some(Q => obbDistF(Q.o, x, z) < (Q === B ? r * 0.55 : r + 0.25)) && !pathHit(x, z, r + 0.45) &&
      !props.some(p => Math.hypot(p.x - x, p.z - z) < r + p.r + 0.1) && Math.hypot(x - b.door[0], z - b.door[1]) > r + 0.9 && !FS.some(([a, q]) => segDist(x, z, a, q) < r + 0.2);
    const put = (m, u, v, a) => { const r = propR(m), [x, z] = W(u, v); if (!inside(x, z, Math.min(r, 0.3)) || !lfree(x, z, r) || inPlot(x, z, r * 0.6)) return false;
      addProp(m, x, z, a, r, { lot: true, of: b.model, bi: buildings.indexOf(b) }); used.set(m, (used.get(m) || 0) + 1); n++; return true };
    const du = (b.door[0] - c[0]) * rg[0] + (b.door[1] - c[1]) * rg[1], faceA = Math.atan2(-f[1], f[0]) - Math.PI / 2, sideA = sg => Math.atan2(-rg[1] * sg, rg[0] * sg) - Math.PI / 2;
    if (fd >= 0.7 && cand('door').length) {   // a matching pair either side of the door
      const m = pick(cand('door')), r = propR(m), v = ef + Math.min(fd * 0.5, 0.9);
      for (const sg of [-1, 1]) put(m, du + sg * (0.95 + r), v, faceA);
    }
    if (fd >= 0.45 && cand('front').length) {   // a row under the front windows: one kind per house, an even beat, the door left clear
      const m = pick(cand('front')), r = propR(m), step = Math.max(1.3, 2 * r + 0.5);
      if (r < 0.55) for (let u = -er + r + 0.3; u <= er - r - 0.3; u += step) if (Math.abs(u - du) > r + 1.2) put(m, u, ef + r + 0.05, faceA);
    }
    if (fd >= 0.6) for (const sg of [-1, 1]) { const cs = cand('corner'); if (!cs.length || R() < 0.15) continue;   // front corners
      const m = pick(cs), r = propR(m); put(m, sg * (uw - r - 0.15), ef + fd - r - 0.1, faceA) }
    if (sm >= 0.6) for (const sg of [-1, 1]) { const cs = cand('side'); if (!cs.length || R() < 0.25) continue;   // beside the house
      const m = pick(cs), r = propR(m); if (r * 2 > sm + 0.6) continue; put(m, sg * (er + sm / 2), rr(-ef + r, ef - r), sideA(-sg)) }
    if (!B.plot && bd >= 1.8 && cand('back').length && R() < 0.75) {   // open ground behind
      const m = pick(cand('back')), r = propR(m); if (r < bd / 2 + 0.6) put(m, rr(-er * 0.5, er * 0.5), -ef - bd / 2, faceA + (R() < 0.5 ? 0 : Math.PI)) }
    // a clipped hedge along the lot sides (the 'hedge' edge), where there is room beside the house
    let edgeOut = edge;
    if (edge === 'hedge') { const H = [[2, 'plant-hedge-2'], [1, 'plant-hedge-1']].filter(([, m]) => has(m)); let k = 0;
      if (H.length && sm >= 0.45) for (const sg of [-1, 1]) { let v = ef + fd - 0.4; while (v > -ef - bd + 0.6) { const pc = H.find(([l]) => l <= v - (-ef - bd) - 0.3); if (!pc) break; const [x, z] = W(sg * (uw - 0.25), v - pc[0] / 2);
        if (free(x, z, 0.3) && !inPlot(x, z, 0.1)) { addProp(pc[1], x, z, Math.atan2(-f[1], f[0]), 0.3, { lot: true, edge: true, of: b.model, bi: buildings.indexOf(b) }); k++ } v -= pc[0] } }
      if (!k) edgeOut = 'flowers' }
    B.lotDecor = n;
    const rec = { of: b.id || b.model, bi: buildings.indexOf(b), kind: b.kind, c: o.c.map(v => +v.toFixed(2)), h: o.h.map(v => +v.toFixed(2)), ax: o.ax.map(a => a.map(v => +v.toFixed(4))), surf, edge: edgeOut, mood };
    if (apron) { const A = G.box(G.uL, G.uR, -ef, ef + fd); rec.apron = { surf: apron, c: A.c.map(v => +v.toFixed(2)), h: A.h.map(v => +v.toFixed(2)) } }
    b.lot = { surf, apron, edge: edgeOut, mood };
    out.push(rec);
  }
  return out;
}
