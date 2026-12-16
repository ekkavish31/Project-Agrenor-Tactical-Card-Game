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
  villagers: 16,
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
  const S = opt.half || 64, plaza = { x: 0, z: 0, r: opt.plazaR || 11 };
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
    const ta = angOf(q[0] - p[0], q[1] - p[1]), a = ta + side * Math.PI / 2 + rr(-0.3, 0.3);
    const ctrl = [p]; let cur = p, ang = a;
    for (let k = 0; k < 3; k++) { ang += rr(-0.45, 0.45); cur = [cur[0] + Math.cos(ang) * L / 3, cur[1] - Math.sin(ang) * L / 3]; ctrl.push(cur) }
    return addRoad(ctrl, w, 'dirt');
  };
  const other = -Math.sign(Math.sin(ab - a0)) || 1;   // lanes go to the side the branch does not
  lane(roads[0], rr(0.27, 0.36), other, rr(30, 40), 3);
  lane(roads[0], rr(0.64, 0.73), R() < 0.5 ? other : -other, rr(26, 36), 3);
  if (R() < 0.7) lane(roads[1], rr(0.45, 0.65), R() < 0.5 ? 1 : -1, rr(24, 34), 2.6);

  const samples = []; roads.forEach((r, ri) => r.pts.forEach((p, i) => { const q = r.pts[Math.min(i + 1, r.pts.length - 1)], o = r.pts[Math.max(i - 1, 0)]; samples.push({ x: p[0], z: p[1], ri, i, tx: q[0] - o[0], tz: q[1] - o[1] }) }));
  const nearRoad = (x, z) => { let best = null, bd = 1e9; for (const s of samples) { const d = len(s.x - x, s.z - z) - roads[s.ri].w / 2; if (d < bd) { bd = d; best = s } } return { d: bd, s: best } };
  const inMap = (x, z, m = 3) => Math.abs(x) < S - m && Math.abs(z) < S - m;

  const blocks = [], paths = [], buildings = [], props = [], lamps = [], trees = [];
  const pathHit = (x, z, m) => paths.some(p => p.pts.some((a, k) => k && segDist(x, z, p.pts[k - 1], a) < m));

  // 2 · buildings: door toward the nearest road (or the plaza), one footpath, never on a road
  function tryPlace(model, kind, mode) {
    const I = info[model], d = I.door || { x: 0, z: (I.max[1]), nx: 0, nz: 1 };
    const hx = (I.max[0] - I.min[0]) / 2, hz = (I.max[1] - I.min[1]) / 2, bcx = (I.max[0] + I.min[0]) / 2, bcz = (I.max[1] + I.min[1]) / 2;
    const margin = kind === 'villager' || kind === 'hero' || kind === 'mira' ? 1.9 : 2.3;
    for (let at = 0; at < 1500; at++) {
      let door, face;
      if (mode === 'plaza' && at === 300) mode = 'core';   // big landmark that does not fit the rim: by a road near it
      if (mode === 'plaza') {   // around the fountain plaza, door to the fountain
        const a = R() * Math.PI * 2, r = plaza.r + rr(1.2, 3);
        door = [Math.cos(a) * r, Math.sin(a) * r]; face = [-Math.cos(a), -Math.sin(a)];
      } else {
        const s = pick(samples), r = roads[s.ri], dc = len(s.x, s.z);
        if (mode === 'core' && (dc < plaza.r + 4 || dc > 38)) continue;
        if (mode === 'edge' && (dc < 26 || dc > 50)) continue;
        if (mode === 'home' && (dc < 22 || R() > Math.min(1, 40 / dc) ** 1.5)) continue;   // housing clusters toward the middle
        const tl = len(s.tx, s.tz) || 1, side = R() < 0.5 ? 1 : -1, n = [-s.tz / tl * side, s.tx / tl * side];
        const back = mode === 'home' ? (R() < 0.3 ? rr(7, 13) : rr(2.2, 6)) : rr(1.8, 4.5);   // some houses stand back
        door = [s.x + n[0] * (r.w / 2 + back), s.z + n[1] * (r.w / 2 + back)];
        const j = mode === 'home' ? rr(-0.22, 0.22) : rr(-0.08, 0.08);
        face = rot(-n[0], -n[1], j);
      }
      const t = angOf(face[0], face[1]) - angOf(d.nx, d.nz);
      const dl = rot(d.x, d.z, t), pos = [door[0] - dl[0] - face[0] * 1.3, door[1] - dl[1] - face[1] * 1.3];
      const bc = rot(bcx, bcz, t), O = obb(pos[0] + bc[0], pos[1] + bc[1], hx, hz, t), M = obb(O.c[0], O.c[1], hx + margin, hz + margin, t);
      const pts = obbPoints(O, 1.2);
      if (!pts.every(([x, z]) => inMap(x, z, 4))) continue;
      if (blocks.some(B => obbHit(M, B.m))) continue;
      if (pts.some(([x, z]) => nearRoad(x, z).d < 0.7 || len(x - plaza.x, z - plaza.z) < plaza.r + 0.8)) continue;
      if (pts.some(([x, z]) => pathHit(x, z, 0.9))) continue;
      // footpath: from the step to the nearest road edge (or the plaza rim)
      let end;
      if (mode === 'plaza') end = [door[0] * plaza.r / len(...door), door[1] * plaza.r / len(...door)];
      else { const nr = nearRoad(door[0], door[1]), s = nr.s, w = roads[s.ri].w / 2, dd = len(door[0] - s.x, door[1] - s.z) || 1; end = [s.x + (door[0] - s.x) / dd * w * 0.8, s.z + (door[1] - s.z) / dd * w * 0.8]; if (nr.d > 14) continue }
      const mid = [(door[0] + end[0]) / 2 + rr(-0.4, 0.4), (door[1] + end[1]) / 2 + rr(-0.4, 0.4)], ppts = [door, mid, end];
      let bad = false;
      for (let k = 0; k <= 10 && !bad; k++) { const x = door[0] + (end[0] - door[0]) * k / 10, z = door[1] + (end[1] - door[1]) * k / 10; bad = blocks.some(B => obbDist(B.o, x, z) < 0.6) }
      if (bad) continue;
      const b = { model, kind, x: +pos[0].toFixed(3), z: +pos[1].toFixed(3), rot: +t.toFixed(4), door: door.map(v => +v.toFixed(2)), face: face.map(v => +v.toFixed(3)) };
      blocks.push({ o: O, m: M, b }); buildings.push(b); paths.push({ pts: ppts, w: mode === 'plaza' ? 2.2 : 1.3, of: buildings.length - 1 });
      return b;
    }
    return null;
  }
  const fountain = { model: 'Kit-fountain-a', kind: 'fountain', x: 0, z: 0, rot: +(R() * Math.PI * 2).toFixed(3) };
  buildings.push(fountain);
  for (const L of TOWN.landmarks) tryPlace(pick(L.models), L.kind, L.where);
  for (const H of TOWN.homes) tryPlace(pick(H.models), H.kind, 'home');
  let last = null;
  for (let k = 0; k < TOWN.villagers; k++) { let m; do { m = pick(TOWN.villager) } while (m === last); last = m; tryPlace(m, 'villager', 'home') }

  // 3 · yards: props on the sides and back, a few beside the door; fences behind some houses
  const propR = m => { const I = info[m]; return I ? Math.max(I.max[0] - I.min[0], I.max[1] - I.min[1]) / 2 : 0.5 };
  const free = (x, z, r, own) => inMap(x, z, 2) && nearRoad(x, z).d > r + 0.4 && len(x, z) > plaza.r + r + 0.3 &&
    !blocks.some(B => obbDist(B.o, x, z) < r + 0.25) && !pathHit(x, z, r + 0.7) && !props.some(p => len(p.x - x, p.z - z) < r + p.r + 0.15) &&
    !(own && len(x - own.door[0], z - own.door[1]) < r + 1.4);
  for (const B of blocks) {
    const b = B.b, pool = YARDS[b.kind]; if (!pool) continue;
    const [lo, hi] = COUNT[b.kind]; let want = Math.min(MAX_PROPS, Math.round(rr(lo, hi))), placed = 0;
    const f = b.face, rgt = [-f[1], f[0]];
    for (let at = 0; at < 160 && placed < want; at++) {
      const m = wpick(pool), r = propR(m);
      // side of the building: 0 back, 1 left, 2 right, 3 front corner (beside the door)
      const side = b.kind === 'market' && R() < 0.6 ? 3 : Math.floor(R() * (R() < 0.2 ? 4 : 3));
      const O = B.o, ext = (ax) => B.o.h[0] * Math.abs(O.ax[0][0] * ax[0] + O.ax[0][1] * ax[1]) + O.h[1] * Math.abs(O.ax[1][0] * ax[0] + O.ax[1][1] * ax[1]);
      const ef = ext(f), er = ext(rgt), off = rr(0.6, 2.2) + r;
      let x, z, a;
      if (side === 0) { const u = rr(-er, er); x = O.c[0] - f[0] * (ef + off) + rgt[0] * u; z = O.c[1] - f[1] * (ef + off) + rgt[1] * u; a = angOf(-f[0], -f[1]) }
      else if (side < 3) { const sg = side === 1 ? -1 : 1, u = rr(-ef, ef); x = O.c[0] + rgt[0] * sg * (er + off) + f[0] * u; z = O.c[1] + rgt[1] * sg * (er + off) + f[1] * u; a = angOf(rgt[0] * sg, rgt[1] * sg) }
      else { const sg = R() < 0.5 ? -1 : 1, u = rr(1.8, er + 1); x = b.door[0] + rgt[0] * sg * u + f[0] * rr(0, 2.5); z = b.door[1] + rgt[1] * sg * u + f[1] * rr(0, 2.5); a = angOf(f[0], f[1]) }
      if (!free(x, z, r, b)) continue;
      a += Math.PI / 2 * Math.floor(R() * 4) * (m.includes('stall') || m.includes('bench') || m.includes('rack') || m.includes('chalk') ? 0 : 1) + rr(-0.15, 0.15);
      const ma = info[m]?.front ?? 0;   // models face +z; turn so the front looks away from the wall
      props.push({ model: m, x: +x.toFixed(2), z: +z.toFixed(2), rot: +(a - Math.PI / 2 + ma).toFixed(3), r, of: b.model }); placed++;
    }
    // fence behind about half the houses: a straight run of segments parallel to the back wall
    if (['villager', 'hero', 'mira'].includes(b.kind) && info[FENCE] && R() < 0.55) {
      const I = info[FENCE], segL = Math.max(I.max[0] - I.min[0], I.max[1] - I.min[1]) * 0.98, long = (I.max[0] - I.min[0]) >= (I.max[1] - I.min[1]);
      const O = B.o, ef = O.h[0] * Math.abs(O.ax[0][0] * f[0] + O.ax[0][1] * f[1]) + O.h[1] * Math.abs(O.ax[1][0] * f[0] + O.ax[1][1] * f[1]);
      const er = O.h[0] * Math.abs(O.ax[0][0] * rgt[0] + O.ax[0][1] * rgt[1]) + O.h[1] * Math.abs(O.ax[1][0] * rgt[0] + O.ax[1][1] * rgt[1]);
      const back = ef + rr(3, 4.5), half = er + rr(1.5, 3), n = Math.max(2, Math.round(2 * half / segL));
      const ta = angOf(rgt[0], rgt[1]) - (long ? 0 : Math.PI / 2);
      for (let k = 0; k < n; k++) {
        const u = -half + segL * (k + 0.5) * (2 * half / (n * segL)), x = O.c[0] - f[0] * back + rgt[0] * u, z = O.c[1] - f[1] * back + rgt[1] * u;
        if (!free(x, z, 0.35)) continue;
        props.push({ model: FENCE, x: +x.toFixed(2), z: +z.toFixed(2), rot: +ta.toFixed(3), r: 0.35, of: b.model, fence: true });
      }
    }
  }

  // 4 · roadside: lamp posts along the main road and branch, a sign at each lane mouth, benches and flowers on the plaza
  for (const [ri, road] of roads.entries()) {
    if (ri > 1) continue;
    let side = 1;
    for (let i = 10; i < road.pts.length; i += 34) {
      const p = road.pts[i], q = road.pts[Math.min(i + 1, road.pts.length - 1)], tl = len(q[0] - p[0], q[1] - p[1]) || 1;
      const x = p[0] - (q[1] - p[1]) / tl * side * (road.w / 2 + 0.7), z = p[1] + (q[0] - p[0]) / tl * side * (road.w / 2 + 0.7);
      side = -side;
      if (len(x, z) < plaza.r + 1 || !inMap(x, z, 3) || blocks.some(B => obbDist(B.o, x, z) < 1) || pathHit(x, z, 1)) continue;
      lamps.push({ x: +x.toFixed(2), z: +z.toFixed(2) }); props.push({ model: null, x, z, r: 0.3 });
    }
  }
  for (const road of roads.slice(2)) {
    const p = road.pts[6], q = road.pts[8], tl = len(q[0] - p[0], q[1] - p[1]) || 1, x = p[0] + (q[1] - p[1]) / tl * (road.w / 2 + 0.8), z = p[1] - (q[0] - p[0]) / tl * (road.w / 2 + 0.8);
    if (free(x, z, 0.4)) props.push({ model: 'mira-sign-post', x: +x.toFixed(2), z: +z.toFixed(2), rot: +angOf(q[0] - p[0], q[1] - p[1]).toFixed(3), r: 0.4 });
  }
  for (let k = 0; k < 10; k++) {
    const a = k / 10 * Math.PI * 2 + rr(-0.1, 0.1), r = plaza.r - 1.4, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (samples.some(s => s.ri === 0 && len(s.x - x, s.z - z) < 4.5) || samples.some(s => s.ri === 1 && len(s.x - x, s.z - z) < 3.5) || pathHit(x, z, 1.6)) continue;
    const m = k % 2 ? 'mira-garden-bench' : pick(['mira-flower-bush', 'mira-planter', 'mira-lupins']);
    props.push({ model: m, x: +x.toFixed(2), z: +z.toFixed(2), rot: +(angOf(-x, -z) - Math.PI / 2).toFixed(3), r: propR(m), plaza: true });
  }

  // 5 · trees (placeholders: no 3D trees exist yet) · thin inside the village, a wood around it
  for (let gx = -S - 14; gx <= S + 14; gx += 4.2) for (let gz = -S - 14; gz <= S + 14; gz += 4.2) {
    const x = gx + rr(-1.8, 1.8), z = gz + rr(-1.8, 1.8), dc = len(x, z), near = Math.min(...blocks.map(B => obbDist(B.o, x, z)));
    const p = near > 16 ? (dc > S - 14 ? 0.75 : 0.38) : near > 7 ? 0.16 : 0.07;
    if (R() > p) continue;
    const s = rr(0.8, 1.35), r = 1.6 * s;
    if (nearRoad(x, z).d < r + 0.8 || dc < plaza.r + 3 || near < r + 1.2 || pathHit(x, z, r + 0.5) || props.some(q => len(q.x - x, q.z - z) < r + q.r)) continue;
    if (trees.some(t => len(t.x - x, t.z - z) < (t.s + s) * 1.3)) continue;
    trees.push({ x: +x.toFixed(2), z: +z.toFixed(2), s: +s.toFixed(2), k: Math.floor(R() * 3), a: +(R() * 6.28).toFixed(2) });
  }

  return {
    seed, half: S, plaza, roads: roads.map(r => ({ w: r.w, type: r.type, ctrl: r.ctrl.map(p => p.map(v => +v.toFixed(2))), pts: r.pts.filter((_, i) => i % 2 === 0 || i === r.pts.length - 1).map(p => p.map(v => +v.toFixed(2))) })),
    paths: paths.map(p => ({ w: p.w, pts: p.pts.map(q => q.map(v => +v.toFixed(2))) })),
    buildings, props: props.filter(p => p.model).map(({ r, ...p }) => p), lamps, trees,
    stats: { placed: buildings.length, wanted: 1 + TOWN.landmarks.length + TOWN.homes.length + TOWN.villagers },
  };
}
