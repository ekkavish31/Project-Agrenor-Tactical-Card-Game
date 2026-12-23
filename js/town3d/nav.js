// Walk grid + path finding for the 3D town pages (17 Dec 2026).
// The ground is sampled on a square grid (STEP m); a cell is free when a walker of radius `rad` standing on its centre
// touches no collision block (townBlocks().hit). findPath() runs A* (8 neighbours, no corner cutting) and then pulls the
// path straight wherever the line between two points stays on free cells, so the hero walks in long straight legs.
// 19 Dec 2026: with `speedAt(x, z)` (js/town3d/road-speed.js: main road ×1.5, lane ×1.25, else ×1) A* counts TIME, not metres,
// and a straight leg is only kept when it is no slower than the way it replaces — so walkers keep to the roads and cut a
// corner only where the shortcut really saves time.
// v98.1564 · where the town has steps and porches (W.raised), a leg may not go up or down more than a foot can (W.climb): walkers use the stairs.

export function walkGrid(W, half, { step = 0.5, rad = 0.35, speedAt = null } = {}) {
  const N = Math.ceil(half * 2 / step), free = new Uint8Array(N * N), high = new Uint8Array(N * N), slow = new Float32Array(N * N).fill(1);   // slow = 1 / speed
  let vmax = 1;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = -half + (i + 0.5) * step, z = -half + (j + 0.5) * step;
    free[j * N + i] = W.hit(x, z, rad) ? 0 : 1;
    if (W.raised?.(x, z, 0.8)) high[j * N + i] = 1;
    if (speedAt) { const v = speedAt(x, z) || 1; slow[j * N + i] = 1 / v; if (v > vmax) vmax = v }
  }
  // the ground of a box looked at again, after something there came or went (farm3d.js)
  function refresh(x0, z0, x1, z1) {
    const [i0, j0] = cellOf(x0, z0), [i1, j1] = cellOf(x1, z1);
    for (let j = Math.max(0, j0); j <= Math.min(N - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(N - 1, i1); i++) free[j * N + i] = W.hit(...centre(i, j), rad) ? 0 : 1;
  }
  const cellOf = (x, z) => [Math.floor((x + half) / step), Math.floor((z + half) / step)];
  const centre = (i, j) => [-half + (i + 0.5) * step, -half + (j + 0.5) * step];
  const ok = (i, j) => i >= 0 && j >= 0 && i < N && j < N && free[j * N + i] === 1;

  // the free cell nearest to (x, z), searched in growing rings (a door spot can sit just inside a wall block)
  function nearestFree(x, z, maxR = 12) {
    const [ci, cj] = cellOf(x, z);
    if (ok(ci, cj)) return [ci, cj];
    for (let r = 1; r <= maxR / step; r++) {
      let best = null, bd = 1e9;
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r || !ok(ci + di, cj + dj)) continue;
        const [px, pz] = centre(ci + di, cj + dj), d = (px - x) ** 2 + (pz - z) ** 2;
        if (d < bd) { bd = d; best = [ci + di, cj + dj] }
      }
      if (best) return best;
    }
    return null;
  }
  // straight line on free cells only (sampled every half cell)
  function clear(ax, az, bx, bz) {
    const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / (step * 0.5));
    let up = false;
    for (let k = 1; k < n; k++) { const [i, j] = cellOf(ax + (bx - ax) * k / n, az + (bz - az) * k / n); if (!ok(i, j)) return false; if (high[j * N + i]) up = true }
    return !up || W.climb(ax, az, bx, bz);
  }
  // time (in cell units at speed 1) to walk the straight line a → b, by the ground under it
  function lineTime(ax, az, bx, bz) {
    const d = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(d / (step * 0.5)));
    let t = 0; for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, [i, j] = cellOf(ax + (bx - ax) * f, az + (bz - az) * f); t += slow[j * N + i] }
    return t * d / n / step;
  }
  // A* from (ax, az) to (bx, bz) → [[x, z], …] (empty when there is no way); the last point is the free spot nearest the goal
  function findPath(ax, az, bx, bz) {
    const s = nearestFree(ax, az, 3), g = nearestFree(bx, bz);
    if (!s || !g) return [];
    const S = s[1] * N + s[0], G = g[1] * N + g[0];
    if (S === G) return [centre(...g)];
    const gs = new Float32Array(N * N).fill(Infinity), from = new Int32Array(N * N).fill(-1), closed = new Uint8Array(N * N);
    const heap = [], push = (f, k) => { heap.push([f, k]); let c = heap.length - 1; while (c) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break;[heap[p], heap[c]] = [heap[c], heap[p]]; c = p } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { const l = 2 * c + 1, r = l + 1; let m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break;[heap[m], heap[c]] = [heap[c], heap[m]]; c = m } } return top };
    const h = k => { const dx = Math.abs(k % N - g[0]), dz = Math.abs(((k / N) | 0) - g[1]); return (Math.max(dx, dz) + 0.414 * Math.min(dx, dz)) / vmax };
    gs[S] = 0; push(h(S), S);
    let found = false, guard = 0;
    while (heap.length && guard++ < 400000) {
      const [, k] = pop(); if (closed[k]) continue; closed[k] = 1;
      if (k === G) { found = true; break }
      const i = k % N, j = (k / N) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ni = i + di, nj = j + dj; if (!ok(ni, nj)) continue;
        if (di && dj && (!ok(i + di, j) || !ok(i, j + dj))) continue;   // no squeezing past a corner
        if (high[k] && high[nj * N + ni] && !W.climb(...centre(i, j), ...centre(ni, nj))) continue;
        const nk = nj * N + ni, ng = gs[k] + (di && dj ? 1.414 : 1) * (slow[k] + slow[nk]) / 2;
        if (ng < gs[nk]) { gs[nk] = ng; from[nk] = k; push(ng + h(nk), nk) }
      }
    }
    if (!found) return [];
    const ks = []; for (let k = G; k !== -1; k = from[k]) ks.push(k);
    ks.reverse();
    const cells = ks.map(k => centre(k % N, (k / N) | 0));
    // string pulling: keep a point only when the straight line past it is blocked (or, on roads, slower than the way it replaces)
    const out = []; let a = [ax, az], ga = 0;
    const ok2 = k => clear(a[0], a[1], cells[k][0], cells[k][1]) && (!speedAt || lineTime(a[0], a[1], cells[k][0], cells[k][1]) <= gs[ks[k]] - ga + 0.05);
    for (let k = 1; k < cells.length; k++) if (!ok2(k)) { out.push(cells[k - 1]); a = cells[k - 1]; ga = gs[ks[k - 1]] }
    out.push(cells[cells.length - 1]);
    return out;
  }
  const speedOf = (x, z) => { const [i, j] = cellOf(x, z); return i >= 0 && j >= 0 && i < N && j < N ? 1 / slow[j * N + i] : 1 };
  return { N, step, free, refresh, ok, cellOf, centre, nearestFree, clear, findPath, speedOf, lineTime };
}
