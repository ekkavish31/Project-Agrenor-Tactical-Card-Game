// No exact rectangles on the ground (27 Dec 2026 · user: yards, harbours, surfaces with ruler-straight square edges look mass-made; but the plan must stay readable).
// The baked plans keep their places. This changes the shapes only, once, before the land and the ground picture are made:
//   softLots(L)    every yard, apron and field gets its own outline: four corners each worn round to its own size, an edge that wanders a little. It stays inside
//                  its old rectangle and stays whole where it meets a street or a house, with a rounded nook between them. o.soft(x, z) = metres to the edge (< 0 inside)
//   softWater(L)   walled water (quays, basins, canals): round corners, a shore that bows; the quay stones, bollards and moored boats follow
// ?soft=0 = the plan as drawn, for comparing only.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smin = (a, b, k) => { const h = clamp(.5 + (b - a) / (2 * k), 0, 1); return b + (a - b) * h - k * h * (1 - h) };
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), e = t => t * t * (3 - 2 * t), u = e(x - i), v = e(y - j); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v };
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) };
const OFF = () => typeof location !== 'undefined' && new URLSearchParams(location.search).get('soft') === '0';

/** o's outline as a distance, sampled once on a fine board. size: how round (m), sway: how far the edge wanders in (m), near(x, z): metres to what it must stay joined to */
function outline(o, size, sway, near) {
  const [a, b] = o.h, [u, v] = o.ax, st = Math.max(.2, Math.min(.5, Math.min(a, b) / 8)), nx = Math.ceil((a + 1.6) * 2 / st) + 1, nz = Math.ceil((b + 1.6) * 2 / st) + 1, A = (nx - 1) * st / 2, B = (nz - 1) * st / 2, D = new Float32Array(nx * nz);
  const R = [0, 1, 2, 3].map(k => Math.min(a, b, size * (.55 + .9 * hash(o.c[0] + k * 7.3, o.c[1] - k * 3.1))));
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const p = i * st - A, q = j * st - B, x = o.c[0] + u[0] * p + v[0] * q, z = o.c[1] + u[1] * p + v[1] * q, r = R[(p > 0 ? 1 : 0) + (q > 0 ? 2 : 0)], P = Math.abs(p) - a, Q = Math.abs(q) - b, rect = Math.max(P, Q);
    const round = Math.hypot(Math.max(P + r, 0), Math.max(Q + r, 0)) + Math.min(Math.max(P + r, Q + r), 0) - r, wander = sway * (noise(x * .21 + 11, z * .21) * 1.15 + noise(x * .7, z * .7 + 23) * .35 - .25);
    let d = round + Math.max(0, wander); if (d > -2.5 && rect < 1) d = Math.max(rect, smin(d, near(x, z), Math.min(2.4, size))); D[j * nx + i] = d }
  const at = (x, z) => { const dx = x - o.c[0], dz = z - o.c[1], s = clamp((dx * u[0] + dz * u[1] + A) / st, 0, nx - 1.001), t = clamp((dx * v[0] + dz * v[1] + B) / st, 0, nz - 1.001), i = Math.floor(s), j = Math.floor(t), k = j * nx + i, f = s - i, g = t - j;
    const far = Math.max(Math.abs(dx * u[0] + dz * u[1]) - A, Math.abs(dx * v[0] + dz * v[1]) - B, 0); return (D[k] * (1 - f) + D[k + 1] * f) * (1 - g) + (D[k + nx] * (1 - f) + D[k + nx + 1] * f) * g + far };
  return at;
}
/** the outline as a ring of points, k metres inside it, about `step` metres apart */
export function ringOf(o, k = 0, step = .5) {
  const [u, v] = o.ax, [a, b] = o.h, n = Math.max(12, Math.round(4 * (a + b) / .35)), pts = [];
  for (let i = 0; i < n; i++) { const t = i / n * 8, s = Math.floor(t / 2), f = t / 2 - s, p = [f * 2 - 1, 1, 1 - f * 2, -1][s] * a, q = [-1, f * 2 - 1, 1, 1 - f * 2][s] * b, W = m => [o.c[0] + u[0] * p * m + v[0] * q * m, o.c[1] + u[1] * p * m + v[1] * q * m];
    let lo = 0, hi = 1; for (let c = 0; c < 9; c++) { const m = (lo + hi) / 2; o.soft(...W(m)) < -k ? lo = m : hi = m } pts.push(W(lo)) }
  const out = [pts[0]]; for (const p of pts) { const e = out[out.length - 1]; if (Math.hypot(p[0] - e[0], p[1] - e[1]) >= step) out.push(p) } return out;
}

export function softLots(L) {
  if (OFF() || !L?.lots) return;
  const cells = new Map(), K = (i, j) => i * 1000 + j, file = (x0, x1, z0, z1, f) => { for (let i = Math.floor((x0 - 4) / 6); i <= Math.floor((x1 + 4) / 6); i++) for (let j = Math.floor((z0 - 4) / 6); j <= Math.floor((z1 + 4) / 6); j++) (cells.get(K(i, j)) || cells.set(K(i, j), []).get(K(i, j))).push(f) };
  for (const r of [...L.roads, ...(L.paths || [])]) for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i], w = r.w / 2; file(Math.min(a[0], b[0]) - w, Math.max(a[0], b[0]) + w, Math.min(a[1], b[1]) - w, Math.max(a[1], b[1]) + w, (x, z) => segD(x, z, a, b) - w) }
  if (L.square) { const { c, r } = L.square; file(c[0] - r, c[0] + r, c[1] - r, c[1] + r, (x, z) => Math.hypot(x - c[0], z - c[1]) - r) }
  const near = (x, z) => { let d = 9; for (const f of cells.get(K(Math.floor(x / 6), Math.floor(z / 6))) || []) d = Math.min(d, f(x, z)); return d };
  const farm = L.farm?.fence, onFarm = o => !!farm && o.c[0] > farm[0][0] - 1 && o.c[0] < farm[1][0] + 1 && o.c[1] > farm[0][1] - 1 && o.c[1] < farm[1][1] + 1;
  const give = (o, size, sway) => { if (Math.min(...o.h) > .45) o.soft = outline(o, Math.min(size, Math.min(...o.h) * .72), Math.min(sway, Math.min(...o.h) * .16), near) };
  for (const f of L.lots) { if (onFarm(f)) continue;
    if (f.mood === 'court') { if (f.surf !== 'gravel' && f.surf !== 'earth') give(f, clamp(Math.min(...f.h) * .48, 4, 10), clamp(Math.min(...f.h) * .12, 1, 2.4)) }   // open yards of gravel and earth wander by themselves (courtDist)
    else give(f, f.edge === 'fence' ? 1.5 : 3, f.edge === 'fence' ? .25 : .8);
    if (f.apron) { const A = { ...f.apron, ax: f.ax }; give(A, 1.7, .45); if (A.soft) f.apron.soft = A.soft } }
  for (const f of L.fields || []) if (!f.tiles && !onFarm(f)) give(f, 6, 2);
}

// ---- walled water
const STEP = 1, EDGE = 26;
export function softWater(L) {
  const water = L?.scape?.water, hard = (water || []).filter(o => o.hard && o.poly); if (OFF() || !hard.length || hard.some(o => o.soft)) return;
  const H = L.half + EDGE, n = Math.round(2 * H / STEP) + 1, at = i => -H + i * STEP, inP = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [e, f] = P[j]; if (b > z !== f > z && x < (e - a) * (z - b) / (f - b) + a) c = !c } return c };
  const deep = (x, z) => Math.max(...hard.map(({ poly: P }) => { let d = 1e9; for (let i = 0; i < P.length; i++) d = Math.min(d, segD(x, z, P[i], P[(i + 1) % P.length])); return inP(x, z, P) ? d : -d }));
  let D = new Float32Array(n * n); const D0 = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) D0[j * n + i] = D[j * n + i] = clamp(deep(at(i), at(j)), -9, 9);
  // round every corner, both ways: the distance is smoothed; where two canals overlap the seam goes with it
  const G = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map(k => [k, Math.exp(-k * k / 12)]), sum = G.reduce((s, g) => s + g[1], 0);
  for (const dir of [1, n]) { const E = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let s = 0; for (const [k, w] of G) { const p = clamp((dir === 1 ? i : j) + k, 0, n - 1); s += w * D[dir === 1 ? j * n + p : p * n + i] } E[j * n + i] = s / sum } D = E }
  const look = (F, x, z) => { const s = clamp((x + H) / STEP, 0, n - 1.001), t = clamp((z + H) / STEP, 0, n - 1.001), i = Math.floor(s), j = Math.floor(t), k = j * n + i, f = s - i, g = t - j; return (F[k] * (1 - f) + F[k + 1] * f) * (1 - g) + (F[k + n] * (1 - f) + F[k + n + 1] * f) * g };
  // what the shore may not take: streets, houses, everything that stands on land near it. There the old line holds
  const HOLD = [...L.roads.flatMap(r => r.pts.filter((_, i) => i % 3 === 0).map(p => [p[0], p[1], r.w / 2 + .9])), ...L.buildings.map(b => [b.x, b.z, 5])];
  const near = new Uint8Array(n * n); for (const [x, z, r] of HOLD) for (let j = Math.floor((z - r + H) / STEP); j <= (z + r + H) / STEP; j++) for (let i = Math.floor((x - r + H) / STEP); i <= (x + r + H) / STEP; i++) if (i >= 0 && j >= 0 && i < n && j < n && Math.hypot(at(i) - x, at(j) - z) <= r) near[j * n + i] = 1;
  // piers, bridges, sea steps, slipways and cranes were set to the old line: it stays where they are, and eases away from it beside them
  const FAST = L.props.filter(p => /^scape-(pier|bridge|nir-|pal-seasteps|crane|slipway|stairs)/.test(p.model)), ease = (x, z) => { let d = 1e9; for (const p of FAST) d = Math.min(d, Math.hypot(p.x - x, p.z - z)); const t = clamp((d - 5) / 15, 0, 1); return t * t * (3 - 2 * t) };
  // the shore bows out into the water in long, lazy curves: more along a sea front, little in a canal (6 m from the middle there is no room)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, x = at(i), z = at(j); let room = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) room = Math.max(room, look(D0, x + a * 10, z + b * 10));
    const wide = clamp((room - 4) / 5, .16, 1); D[k] -= wide * 3.2 * clamp(noise(x * .052 + 3.7, z * .052 + 8.1) * 1.5 - .3, 0, 1); const e = ease(x, z); if (e < 1 && Math.abs(D0[k]) < 8) D[k] = D0[k] + (D[k] - D0[k]) * e; if (near[k] && D0[k] <= 0) D[k] = Math.min(D[k], D0[k], -.05) }
  for (let k = 0; k < n * n; k++) if (Math.abs(D[k]) < .02) D[k] = D[k] < 0 ? -.02 : .02;
  const f = (x, z) => look(D, x, z), f0 = (x, z) => look(D0, x, z), grad = (F, x, z) => { const a = F(x + .7, z) - F(x - .7, z), b = F(x, z + .7) - F(x, z - .7), l = Math.hypot(a, b) || 1; return [a / l, b / l] };   // points into the water
  // the new shore line, by marching squares, joined to rings and lines
  const next = new Map(), key = p => Math.round(p[0] * 200) + ',' + Math.round(p[1] * 200);
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], V = c.map(([a, b]) => D[b * n + a] || 1e-6), cut = [];
    for (let e = 0; e < 4; e++) { const p = V[e], q = V[(e + 1) % 4]; if (p > 0 !== q > 0) { const t = p / (p - q), [a, b] = c[e], [g, h] = c[(e + 1) % 4]; cut.push([[at(a) + (g - a) * t * STEP, at(b) + (h - b) * t * STEP], p > 0]) } }
    for (let e = 0; e < cut.length; e += 2) { const [A, B] = cut[e][1] ? [cut[e], cut[e + 1]] : [cut[e + 1], cut[e]]; next.set(key(B[0]), [B[0], A[0]]) } }
  const lines = []; { const heads = new Set(next.keys()); for (const [, b] of next.values()) heads.delete(key(b)); const walk = k => { const P = []; let s = next.get(k); while (s) { next.delete(k); P.push(s[0]); k = key(s[1]); const e = s[1]; s = next.get(k); if (!s) P.push(e) } if (P.length > 3) lines.push(P) }; for (const k of heads) walk(k); while (next.size) walk(next.keys().next().value) }
  // quay stones along it, wherever the plan had one near; the water lies on the right hand of a stone's own x axis
  const old = L.props.filter(p => p.model === 'scape-quay'), had = (x, z) => old.some(p => Math.hypot(p.x - x, p.z - z) < 4.6), stones = [];
  for (const P of lines) { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); let i = 0; const on = s => { while (i < S.length - 2 && S[i + 1] < s) i++; while (i && S[i] > s) i--; const t = clamp((s - S[i]) / (S[i + 1] - S[i] || 1), 0, 1); return [P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t] }, len = S[S.length - 1];
    for (let s = 0; s < len - .5;) { let l = 4; const bend = () => { const a = on(s), b = on(Math.min(len, s + l)), m = on(Math.min(len, s + l / 2)); return Math.hypot(m[0] - (a[0] + b[0]) / 2, m[1] - (a[1] + b[1]) / 2) }; while (l > 1.6 && bend() > .13) l -= .4;
      const a = on(s), b = on(Math.min(len, s + l)), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; let d = [b[0] - a[0], b[1] - a[1]]; const g = grad(f, x, z); if (-d[1] * g[0] + d[0] * g[1] < 0) d = [-d[0], -d[1]];
      if (Math.max(Math.abs(x), Math.abs(z)) < L.half + 16 && had(x, z)) stones.push({ model: 'scape-quay', x: +x.toFixed(2), z: +z.toFixed(2), rot: +Math.atan2(-d[1], d[0]).toFixed(4), plan: true, len: +(l / 4).toFixed(3) }); s += l } }
  if (old.length) L.props = [...L.props.filter(p => p.model !== 'scape-quay'), ...stones];
  // what stood at the edge goes with it; boats keep clear of the new shore
  for (const p of L.props) { if (/^scape-(quay|pier|bridge|nir-|pal-seasteps|crane|retaining|stairs|slipway)|^wall-/.test(p.model)) continue; const a = f0(p.x, p.z), boat = /barge|ferry|rowboat|lilies/.test(p.model) && a > .3;
    if (boat) { const want = Math.min(a, /barge|ferry/.test(p.model) ? 2.6 : 1.5); for (let k = 0; k < 24 && f(p.x, p.z) < want; k++) { const g = grad(f, p.x, p.z); p.x = +(p.x + g[0] * .25).toFixed(2); p.z = +(p.z + g[1] * .25).toFixed(2) } }
    else if (a <= .1 && a > -1.9 && /bollard|rope|lamp/.test(p.model)) for (let k = 0; k < 20 && f(p.x, p.z) < a - .15; k++) { const g = grad(f, p.x, p.z); p.x = +(p.x + g[0] * .2).toFixed(2); p.z = +(p.z + g[1] * .2).toFixed(2) } }
  const first = hard[0]; L.scape.water = [...water.filter(o => !hard.includes(o)), { hard: true, soft: f, lines, poly: first.poly, was: f0 }];
}

/** Long piers: laid as one straight stick in the plan. A single one now runs out in a slow bend, and some end in a cross landing; what lies on it or beside it goes along.
 *  Twin piers (the harbour's main landing) and short ones stay straight. */
export function softPiers(L) {
  const all = (L?.props || []).filter(p => /^scape-pier/.test(p.model)); if (OFF() || all.length < 4) return;
  const land = [...L.roads.flatMap(r => r.pts), ...L.buildings.map(b => [b.x, b.z])], toLand = (x, z) => Math.min(...land.map(p => Math.hypot(p[0] - x, p[1] - z))), left = new Set(all), add = [];
  for (const p of all) { if (!left.has(p)) continue; const d = [Math.sin(p.rot), Math.cos(p.rot)], C = [p]; left.delete(p);
    for (let more = true; more;) { more = false; for (const q of left) if (q.model === p.model && Math.abs(Math.sin(q.rot - p.rot)) < .02 && C.some(o => Math.abs(Math.hypot(q.x - o.x, q.z - o.z) - 4) < .3) && Math.abs((q.x - p.x) * d[1] - (q.z - p.z) * d[0]) < .3) { C.push(q); left.delete(q); more = true } }
    if (C.length < 4) continue; const along = o => (o.x - p.x) * d[0] + (o.z - p.z) * d[1]; C.sort((a, b) => along(a) - along(b));
    if (toLand(C[0].x, C[0].z) > toLand(C[C.length - 1].x, C[C.length - 1].z)) { C.reverse(); d[0] *= -1; d[1] *= -1 }
    const a = C[0], n = C.length, len = n * 4, sx = d[1], sz = -d[0], W = /wide/.test(p.model) ? 5 : 2.6, st = o => [(o.x - a.x) * d[0] + (o.z - a.z) * d[1] + 2, (o.x - a.x) * sx + (o.z - a.z) * sz];   // s from the shore end, t to the side
    if (all.some(o => { const [s, t] = st(o); return !C.includes(o) && s > 0 && s < len + 2 && Math.abs(t) < 8 })) continue;
    const spot = all.filter(o => !C.includes(o)).map(st).filter(([s]) => s > -4 && s < len + 4), gap = k => Math.min(30, ...spot.filter(([, t]) => t * k > 0).map(([, t]) => Math.abs(t))), A = gap(1), B = gap(-1);
    const h = hash(a.x + 3, a.z), side = Math.abs(A - B) < 3 ? h < .5 ? -1 : 1 : A > B ? 1 : -1, free = Math.max(A, B) > 14, bend = len * (.09 + .05 * hash(a.z, a.x)) * side * (W > 4 ? .75 : 1) * (free ? 1 : .5), off = s => { const k = clamp((s - 3) / (len - 3), 0, 1.15); return bend * k * k }, turn = s => Math.atan((off(s + .5) - off(s - .5)));
    const go = (o, spin = 1) => { const [s, t] = st(o), m = off(s) + t; o.x = +(a.x + d[0] * (s - 2) + sx * m).toFixed(3); o.z = +(a.z + d[1] * (s - 2) + sz * m).toFixed(3); o.rot = (o.rot || 0) + spin * turn(s) };
    const S = L.props.filter(o => { if (C.includes(o) || /^scape-(quay|pier)/.test(o.model)) return false; const [s, t] = st(o); return s > 3.5 && s < len + 4 && Math.abs(t) < W / 2 + 4 });
    const end = S.some(o => { const [s, t] = st(o); return s > len - .5 && Math.abs(t) < 3.5 }); S.forEach(o => go(o)); C.forEach((o, i) => { go(o); if (i % 2) o.y = .012 });
    if (!end && free && W < 4) { const e = len + 1.15, q = { ...C[n - 1], x: a.x + d[0] * (e - 2) + sx * (off(e) + side * .9), z: a.z + d[1] * (e - 2) + sz * (off(e) + side * .9), rot: C[n - 1].rot + Math.PI / 2, y: .02 };   // the cross landing at the head
      add.push(q); for (const o of S) { const u = Math.hypot(o.x - q.x, o.z - q.z); if (/boat|barge|raft|ferry/.test(o.model) && u < 3.6) { o.x -= d[0] * (3.8 - u); o.z -= d[1] * (3.8 - u) } } } }
  L.props.push(...add);
}
