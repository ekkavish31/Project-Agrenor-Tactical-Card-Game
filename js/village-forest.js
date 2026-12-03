/* v97.47 · the edge of the map is a dense forest around Fernvale (user's choice until walls/palisades get art — docs/TODO.md V9).
   • The village outline: per angular sector (from the middle of all places) the farthest footprint corner + a margin, smoothed.
   • Outside it, out to the world edge, tree clusters are scattered (seeded, so the forest is the same every visit): broadleaf, old oak,
     round trees, pines, conifers, a blossom tree now and then, bushes and rock clusters underneath.
   • Kept clear: the exit roads (a corridor along each dirt road to the six gates and the dock), the biome patches at the gates
     (snow, sand, sea, swamp — js/village-biomes.js has its own props there), painted water, roads and footprints.
   • The forest belt blocks walking (blocks(u,v)), except those corridors — so the gates are the only ways out.
   objects() feeds the depth-sorted draw list of village-town.html, like TownBiome.objects(). */
(function (root) {
  'use strict';
  const TREES = [['broadleaf', 230, 5], ['old-oak', 250, 3], ['tree-round', 190, 4], ['tree-round-2', 175, 3], ['pine', 215, 4], ['tree-conifer', 200, 3], ['tree-blossom', 185, .35], ['w1-oak-tree', 235, 3], ['w1-oak-grove', 250, 1.5], ['w1-fir-tree', 215, 2], ['w1-autumn-tree', 215, .8]];
  const UNDER = [['bush-small', 74, 5], ['rock-cluster', 66, 2], ['tall-grass', 64, 3], ['w1-bush-flowers', 80, 3]];
  let imgTimer = 0; const img = {}; for (const [n] of [...TREES, ...UNDER]) { const im = new Image(); im.onload = () => { clearTimeout(imgTimer); imgTimer = setTimeout(() => { try { terrainDirty = true } catch (e) { } }, 500) };   /* v98.241 · one ground repaint after the last tree picture arrives, not one per picture (each repaint is 0.1–2 s) */ im.src = 'assets/village-town/nature/' + n + '.webp'; img[n] = im }
  const SECT = 48, MARGIN = 230, CORRIDOR = 190;
  let rim = null, items = null, mid = null, roadsAt = null;
  const STY = { back: 0, thin: 0, wall: false, poly: null };   /* v98.1386 · town enclosure (js/town-enclosure.js): trees start `back` px beyond the rim and a share `thin` of them is left out */
  const rng = s => () => { s = Math.imul(s ^ s >>> 15, 2246822507) + 0x9e3779b9 | 0; return ((s >>> 0) % 100000) / 100000 };
  const pick = (list, r) => { const tot = list.reduce((a, x) => a + x[2], 0); let k = r() * tot; for (const x of list) if ((k -= x[2]) <= 0) return x; return list[0] };
  /* screen-space distance with the iso squash undone (y × 2) */
  const sd = (ax, ay, bx, by) => Math.hypot(ax - bx, (ay - by) * 2);
  function outline() {
    const locs = root.locations || (typeof locations !== 'undefined' ? locations : []); if (!locs.length) return false;
    const pts = [];
    for (const o of locs) { const e = typeof estate === 'function' ? estate(o) : null; if (!e) { const c = center(o), p = project(c.u, c.v); pts.push(p); continue }
      for (const [u, v] of [[e.left, e.back], [e.right, e.back], [e.right, e.front], [e.left, e.front]]) { const c = canonical(o, e.u + u, e.v + v); pts.push(project(c.u, c.v)) } }
    mid = { x: pts.reduce((a, p) => a + p.x, 0) / pts.length, y: pts.reduce((a, p) => a + p.y, 0) / pts.length };
    const R = new Array(SECT).fill(0);
    for (const p of pts) { const a = Math.atan2((p.y - mid.y) * 2, p.x - mid.x), k = ((Math.round(a / (2 * Math.PI) * SECT) % SECT) + SECT) % SECT, d = sd(p.x, p.y, mid.x, mid.y); for (const j of [-1, 0, 1]) { const kk = (k + j + SECT) % SECT; R[kk] = Math.max(R[kk], d * (j ? .92 : 1)) } }
    const S = R.map((_, i) => (R[(i + SECT - 1) % SECT] + 2 * R[i] + R[(i + 1) % SECT]) / 4 + MARGIN);
    rim = S; return true;
  }
  const rimAt = (x, y) => { const a = Math.atan2((y - mid.y) * 2, x - mid.x), f = ((a / (2 * Math.PI) * SECT) % SECT + SECT) % SECT, i = Math.floor(f), t = f - i; return rim[i] * (1 - t) + rim[(i + 1) % SECT] * t };
  function corridorDist(x, y) {   /* distance to the nearest exit road (dirt roads to the gates) */
    const lines = typeof roadExitLines !== 'undefined' ? roadExitLines : []; let best = 1e9;
    for (const L of lines) for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], dx = b.x - a.x, dy = (b.y - a.y) * 2, l2 = dx * dx + dy * dy || 1; let t = ((x - a.x) * dx + (y - a.y) * 2 * dy) / l2; t = Math.max(0, Math.min(1, t)); best = Math.min(best, Math.hypot(x - (a.x + dx * t), (y - a.y) * 2 - dy * t)) }
    try { for (const e of exitDoors()) { if (e.off) continue; const p = project(e.u, e.v); best = Math.min(best, sd(x, y, p.x, p.y) * .5)   /* v98.20 · a wider clearing around the two town gates */ } } catch (e) { }
    return best;
  }
  /* v98.1386 · walled town: the forest starts beyond a STRAIGHT-sided wall line (convex hull of the village outline, y squashed ×2) — never inside it, never touching it */
  function computeHull() {
    if (!rim && !outline()) return null; const P = [];
    for (let i = 0; i < 180; i++) { const a = i / 180 * Math.PI * 2, r = rimAt(mid.x + Math.cos(a) * 1000, mid.y + Math.sin(a) * 500); P.push([mid.x + Math.cos(a) * r, (mid.y + Math.sin(a) * r / 2) * 2]) }
    P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p) }
    for (const p of [...P].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p) }
    lo.pop(); up.pop(); let H = lo.concat(up);
    /* merge near-collinear / tiny edges so the wall has a few long straight runs */
    let ch = true; while (ch && H.length > 7) { ch = false; let bi = -1, bm = 1e9; for (let i = 0; i < H.length; i++) { const a = H[(i + H.length - 1) % H.length], b = H[i], c = H[(i + 1) % H.length], m = Math.abs(cr(a, b, c)) / (Math.hypot(c[0] - a[0], c[1] - a[1]) || 1); if (m < bm) { bm = m; bi = i } } if (bm < 55) { H.splice(bi, 1); ch = true } }
    STY.poly = H.map(p => ({ x: p[0], y: p[1] / 2 })); return STY.poly;
  }
  const inPoly = (x, y) => { const Q = STY.poly, yy = y * 2; let c = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const a = Q[i], b = Q[j], ay = a.y * 2, by = b.y * 2; if ((ay > yy) !== (by > yy) && x < (b.x - a.x) * (yy - ay) / (by - ay) + a.x) c = !c } return c };
  function polyDist(x, y) { const Q = STY.poly; let best = 1e9; for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], dx = b.x - a.x, dy = (b.y - a.y) * 2, l2 = dx * dx + dy * dy || 1; let t = ((x - a.x) * dx + (y - a.y) * 2 * dy) / l2; t = Math.max(0, Math.min(1, t)); best = Math.min(best, Math.hypot(x - (a.x + dx * t), (y - a.y) * 2 - dy * t)) } return best }
  /* is this world pixel forest ground? (outside the village outline, not in a corridor, not a gate biome, not water / road) */
  function forestAt(x, y) {
    if (!rim && !outline()) return false;
    if (STY.wall) { if (!STY.poly && !computeHull()) return false; if (inPoly(x, y)) return false } else if (sd(x, y, mid.x, mid.y) < rimAt(x, y)) return false;
    if (root.TownBiome?.at?.(x, y)) return false;
    const P = root.TownPaint; if (P && P.walk(x, y) !== 0) return false;
    try { if (roadHit(x, y, 60)) return false } catch (e) { }
    return corridorDist(x, y) > CORRIDOR;
  }
  function canopyHidesRoad(x, y, w) {   /* the crown spans about w wide and w tall above the trunk point */
    try { for (const f of [.2, .45, .7, .95]) for (const dx of [-.3, 0, .3]) if (roadHit(x + dx * w, y - f * w, 6)) return true } catch (e) { }
    return false;
  }
  function build() {
    if (!outline()) return [];
    const r = rng(97047), out = [], W = WORLD_W, H = WORLD_H, step = 78;
    for (let y = 30; y < H + 40; y += step * .5) for (let x = 20; x < W; x += step) {
      const jx = x + (r() - .5) * step * .9 + ((y / (step * .5)) & 1 ? step / 2 : 0), jy = y + (r() - .5) * step * .45;
      if (!forestAt(jx, jy)) { r(); r(); continue }
      const depth = STY.wall && STY.poly ? polyDist(jx, jy) : sd(jx, jy, mid.x, mid.y) - rimAt(jx, jy);   /* thinner at the forest edge, dense inside */
      if (depth < 120 && r() < .45) continue;
      if (depth < STY.back || (STY.thin && r() < STY.thin)) continue;
      const T = pick(TREES, r), w = T[1] * (.8 + r() * .45), tree = { n: T[0], x: jx, y: jy, w, flip: r() < .5, tree: true };
      /* v98.1344 · a tree whose crown would hide a road (the trunk stands just below it on screen) is left out — the random draws stay the same, so the rest of the forest does not move */
      const hides = canopyHidesRoad(jx, jy, w);
      if (!hides) out.push(tree);
      if (r() < .55) { const U = pick(UNDER, r), a = r() * 6.283, u = { n: U[0], x: jx + Math.cos(a) * 46, y: jy + 12 + Math.sin(a) * 18, w: U[1] * (.8 + r() * .5), flip: r() < .5 }; if (!hides) out.push(u) }
    }
    return out;
  }
  function objects() {
    if (!items) { items = build(); }
    return items.filter(q => img[q.n]?.complete && img[q.n].naturalWidth).map(q => ({ x: q.x, y: q.y, draw: g => { const im = img[q.n], h = q.w * im.naturalHeight / im.naturalWidth;
    /* v98.844 · 950 forest pieces were drawn every frame; a piece completely off the screen is skipped (same picture — it could not be seen anyway) */
    { const m = g.getTransform(), s = Math.hypot(m.a, m.b) || 1, sx = m.a * q.x + m.c * q.y + m.e, sy = m.b * q.x + m.d * q.y + m.f, hw = q.w * s * .6 + 60, top = h * .93 * s + 60, bot = h * .07 * s + 60; if (sx + hw < 0 || sx - hw > g.canvas.width || sy + bot < 0 || sy - top > g.canvas.height) return }
    g.save(); g.translate(q.x, q.y); if (q.flip) g.scale(-1, 1); TownArt.draw(g, im, null, [-q.w / 2, -h * .93, q.w, h], null); g.restore() } }));
  }
  /* walking: the forest belt is closed (only the exit corridors lead out) */
  /* v98.199 · walking asks "is this forest?" for thousands of points per click (A* + line-of-sight samples at 1/48 cell). The old cache was keyed by the exact
     float pair as a string, so the fine samples never hit it and forestAt() (road distance, exit corridors, biome, paint) ran each time: 60 % of a path search.
     Now the answer is stored per 8 px world cell in a typed array (looked up by integer index) and forestAt() is evaluated once at the cell centre. */
  const CELL = 8; let grid = null, GW = 0, GH = 0;
  function blocks(u, v) {
    const p = project(u, v), W = WORLD_W, H = WORLD_H;
    if (!(p.x >= 0 && p.y >= 0 && p.x < W && p.y < H)) return forestAt(p.x, p.y);
    if (!grid || GW !== (W / CELL | 0) + 1 || GH !== (H / CELL | 0) + 1) { GW = (W / CELL | 0) + 1; GH = (H / CELL | 0) + 1; grid = new Uint8Array(GW * GH) }
    const cx = p.x / CELL | 0, cy = p.y / CELL | 0, i = cy * GW + cx; let b = grid[i];
    if (!b) { b = forestAt(cx * CELL + CELL / 2, cy * CELL + CELL / 2) ? 2 : 1; grid[i] = b }
    return b === 2;
  }
  /* v98.1386 · the wall line: straight runs along the hull, sampled every `step` px · gap = a gate / road / biome patch / painted ground / off the map */
  function ring(step) {
    const Q = STY.poly || computeHull(); if (!Q) return null; const out = [];
    for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], L = Math.hypot(b.x - a.x, (b.y - a.y) * 2), n = Math.max(1, Math.round(L / step));
      for (let k = 0; k < n; k++) { const t = k / n, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t; let gap = x < 20 || y < 20 || x > WORLD_W - 20 || y > WORLD_H - 20 || corridorDist(x, y) < 85;
        if (!gap) { try { if (root.TownBiome?.at?.(x, y)) gap = true; const P = root.TownPaint; if (P && P.walk(x, y) !== 0) gap = true; if (roadHit(x, y, 50)) gap = true;
          /* water (sea / lake / painted) inside the line is its own border: no wall in front of it */
          if (!gap && P) for (const f of [.12, .25, .4]) { const wx = x + (mid.x - x) * f, wy = y + (mid.y - y) * f; if (P.walk(wx, wy) < 0) { gap = true; break } } } catch (e) { } }
        out.push({ x, y, gap, corner: k === 0 }) } }
    return { pts: out, mid: { x: mid.x, y: mid.y } };
  }
  root.VillageForest = { get sty() { return STY }, ring, style: o => { Object.assign(STY, o || {}); STY.poly = null; items = null; grid = null }, objects, blocks, forestAt, reset: () => { rim = null; items = null; grid = null }, get count() { return items?.length || 0 } };
})(window);
