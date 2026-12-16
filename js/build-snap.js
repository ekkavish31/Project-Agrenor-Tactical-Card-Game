/* v98.1485 · BUILD MODE like The Sims (creator 15 Dec 2026): pieces snap to each other, never overlap, and draw in the right order by their ground boxes.
   Pure math, no DOM (node tests: tools/test-build-snap.cjs). World cells: project(u, v) = (2240 + (u − v)·28, 1232 + (u + v)·14) — larger u + v = nearer the camera.
   A box = { u0, u1, v0, v1 } on the ground. A piece = a list of boxes (an L / U shaped frame is several boxes).

   place(opt) — where a dragged piece lands:
     opt.parts   boxes of the moving piece RELATIVE to its anchor (its red frame; or its blue frame when it does not block)
     opt.want    { u, v } raw anchor under the mouse (not snapped)
     opt.grid    { u, v } the same anchor snapped to the grid (the caller's 1×1 / 2×2 lattice)
     opt.others  [{ id, parts: [world boxes] }] everything it may touch (red frames of the other pieces, buildings, the 3D fence)
     opt.step    grid step in cells (fallback search) · opt.tol edge-snap reach in cells (0 = off) · opt.collide false = may overlap (stack mode)
   1. EDGE SNAP: an edge of the piece within `tol` of an edge of a neighbour it faces becomes flush with it (touching) or in line with it (rows);
      otherwise the anchor sits on the grid.
   2. COLLISION: when the spot overlaps a red frame, the piece is pushed out to the nearest spot that touches the box it hit (flush), else the nearest free grid spot.
   Returns { u, v, free, hits (ids at the final spot), wanted (ids that blocked the wanted spot), guides: [{ axis, at, kind, id }] }.

   order(items, opt) — the draw order of pieces from their ground boxes (back → front). items need .fp (blue frame) and .y (screen depth key).
     A is BEHIND B when A's box ends before B's starts on u or on v (and not the other way round); pieces whose boxes overlap keep the old order (y).
     Kept the old order (y) wherever the boxes say nothing, so a map whose pieces never overlap on screen looks exactly as before. */
(function (root) {
  'use strict';
  const EPS = 1e-3;
  const box = (b, u = 0, v = 0) => ({ u0: b.u0 + u, u1: b.u1 + u, v0: b.v0 + v, v1: b.v1 + v });
  const partsOf = fp => !fp ? [] : Array.isArray(fp) ? fp : fp.parts && fp.parts.length ? fp.parts : [fp];
  const hit = (a, b) => a.u0 < b.u1 - EPS && b.u0 < a.u1 - EPS && a.v0 < b.v1 - EPS && b.v0 < a.v1 - EPS;
  const bounds = ps => ({ u0: Math.min(...ps.map(p => p.u0)), u1: Math.max(...ps.map(p => p.u1)), v0: Math.min(...ps.map(p => p.v0)), v1: Math.max(...ps.map(p => p.v1)) });
  const at = (parts, u, v) => parts.map(p => box(p, u, v));
  function hitsAt(parts, u, v, others) {
    const mine = at(parts, u, v), out = [];
    for (const o of others) if (partsOf(o.parts).some(q => mine.some(m => hit(m, q)))) out.push(o.id);
    return out;
  }
  const r4 = x => Math.round(x * 1e4) / 1e4 || 0;

  /* candidates on one axis: shifts that make the piece flush with / in line with a neighbour's edge. a = 'u' | 'v'; M = the piece's bounds at the wanted spot */
  function edgeShifts(M, others, a, tol) {
    const b = a === 'u' ? 'v' : 'u', A0 = a + '0', A1 = a + '1', B0 = b + '0', B1 = b + '1', out = [];
    for (const o of others) for (const q of partsOf(o.parts)) {
      const side = Math.min(M[B1], q[B1]) - Math.max(M[B0], q[B0]);   // > 0: they face each other along a · ≤ 0: they are side by side along b (gap = −side)
      if (side > -tol) {
        out.push({ d: q[A1] - M[A0], kind: 'flush', at: q[A1], id: o.id });   // the piece right after q
        out.push({ d: q[A0] - M[A1], kind: 'flush', at: q[A0], id: o.id });   // the piece right before q
      }
      if (side <= EPS && side > -1.5) {                                        // a row: line up with the neighbour next to it
        out.push({ d: q[A0] - M[A0], kind: 'align', at: q[A0], id: o.id });
        out.push({ d: q[A1] - M[A1], kind: 'align', at: q[A1], id: o.id });
      }
    }
    return out.filter(c => Math.abs(c.d) <= tol + EPS);
  }
  function bestShift(list) {
    let best = null;
    for (const c of list) { const w = Math.abs(c.d) * (c.kind === 'flush' ? .8 : 1); if (!best || w < best.w - EPS) best = { ...c, w } }
    return best;
  }

  function place(opt) {
    const parts = partsOf(opt.parts), others = (opt.others || []).filter(o => partsOf(o.parts).length), want = opt.want, grid = opt.grid || want;
    const tol = opt.tol ?? .35, step = opt.step || .5, collide = opt.collide !== false;
    if (!parts.length) return { u: grid.u, v: grid.v, free: true, hits: [], wanted: [], guides: [] };
    let u = grid.u, v = grid.v;
    const guides = [];
    if (tol > 0) {
      const M = box(bounds(parts), want.u, want.v);
      const su = bestShift(edgeShifts(M, others, 'u', tol)), sv = bestShift(edgeShifts(M, others, 'v', tol));
      if (su) { u = want.u + su.d; guides.push({ axis: 'u', at: r4(su.at), kind: su.kind, id: su.id }) }
      if (sv) { v = want.v + sv.d; guides.push({ axis: 'v', at: r4(sv.at), kind: sv.kind, id: sv.id }) }
    }
    u = r4(u); v = r4(v);
    const wanted = hitsAt(parts, u, v, others);
    if (!collide || !wanted.length) return { u, v, free: !wanted.length, hits: wanted, wanted, guides };
    /* pushed out: every spot that makes one of the piece's boxes flush with a box it hits, keeping the other axis */
    const cands = [], mine = at(parts, u, v);
    for (const o of others) for (const q of partsOf(o.parts)) for (const m of mine) {
      if (!hit(m, q)) continue;
      cands.push({ u: u + (q.u1 - m.u0), v }, { u: u - (m.u1 - q.u0), v }, { u, v: v + (q.v1 - m.v0) }, { u, v: v - (m.v1 - q.v0) });
    }
    const dist = c => Math.hypot(c.u - want.u, c.v - want.v);
    let best = null;
    for (const c of cands) { c.u = r4(c.u); c.v = r4(c.v); if (best && dist(c) >= best.d - EPS) continue; if (!hitsAt(parts, c.u, c.v, others).length) best = { ...c, d: dist(c), how: 'push' } }
    /* the push-outs of the pushed spot (a piece squeezed between two neighbours) */
    if (!best) for (const c0 of cands.slice(0, 64)) {
      const m2 = at(parts, c0.u, c0.v);
      for (const o of others) for (const q of partsOf(o.parts)) for (const m of m2) {
        if (!hit(m, q)) continue;
        for (const c of [{ u: c0.u + (q.u1 - m.u0), v: c0.v }, { u: c0.u - (m.u1 - q.u0), v: c0.v }, { u: c0.u, v: c0.v + (q.v1 - m.v0) }, { u: c0.u, v: c0.v - (m.v1 - q.v0) }]) {
          c.u = r4(c.u); c.v = r4(c.v);
          if (best && dist(c) >= best.d - EPS) continue;
          if (!hitsAt(parts, c.u, c.v, others).length) best = { ...c, d: dist(c), how: 'push' };
        }
      }
    }
    /* last resort: the nearest free grid spot around the snapped one */
    if (!best) {
      for (let r = 1; r <= (opt.maxRing || 40); r++) {
        if (best && (r - 1) * step > best.d + step) break;
        for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) {
          if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
          const c = { u: r4(grid.u + i * step), v: r4(grid.v + j * step) }, d = dist(c);
          if (best && d >= best.d - EPS) continue;
          if (!hitsAt(parts, c.u, c.v, others).length) best = { ...c, d, how: 'grid' };
        }
      }
    }
    if (!best) return { u, v, free: false, hits: wanted, wanted, guides };
    return { u: best.u, v: best.v, free: true, hits: [], wanted, guides: best.how === 'push' ? guides.filter(g => g.kind === 'flush') : [], pushed: true };
  }

  /* -1: a is behind b · 1: a is in front of b · 0: the boxes do not say (they overlap or sit side by side) */
  function rel1(a, b) {
    const ab = a.u1 <= b.u0 + EPS || a.v1 <= b.v0 + EPS, ba = b.u1 <= a.u0 + EPS || b.v1 <= a.v0 + EPS;
    return ab && !ba ? -1 : ba && !ab ? 1 : 0;
  }
  function relation(fa, fb) {
    const A = partsOf(fa), B = partsOf(fb);
    if (!A.length || !B.length) return 0;
    const r = rel1(bounds(A), bounds(B));
    if (r || (A.length === 1 && B.length === 1)) return r;
    let back = 0, front = 0;                                           // composite boxes (L / U frames): the pairs of their boxes vote
    for (const p of A) for (const q of B) { const s = rel1(p, q); if (s < 0) back++; else if (s > 0) front++ }
    return back && !front ? -1 : front && !back ? 1 : 0;
  }
  /* sort back → front. opt.near(a, b) = false skips a pair (pictures far apart on screen). Ties and pieces without a box: by y (the old rule). */
  function order(items, opt = {}) {
    const n = items.length;
    if (n < 2) return items.slice();
    const byY = items.map((it, i) => i).sort((i, j) => (items[i].y - items[j].y) || i - j);
    const rank = new Array(n); byY.forEach((i, k) => rank[i] = k);
    const after = items.map(() => []), deg = new Array(n).fill(0), near = opt.near;
    for (let i = 0; i < n; i++) {
      if (!items[i].fp) continue;
      for (let j = i + 1; j < n; j++) {
        if (!items[j].fp || (near && !near(items[i], items[j]))) continue;
        const r = relation(items[i].fp, items[j].fp);
        if (r < 0) { after[i].push(j); deg[j]++ } else if (r > 0) { after[j].push(i); deg[i]++ }
      }
    }
    const out = [], done = new Array(n).fill(false);
    /* Kahn: always take the ready piece that comes first by y; a cycle (should not happen with ground boxes) breaks at the first by y */
    for (let k = 0; k < n; k++) {
      let pick = -1;
      for (const i of byY) if (!done[i] && deg[i] === 0) { pick = i; break }
      if (pick < 0) for (const i of byY) if (!done[i]) { pick = i; break }
      done[pick] = true; out.push(items[pick]);
      for (const j of after[pick]) deg[j]--;
    }
    return out;
  }

  const api = { place, order, relation, hitsAt, partsOf, bounds, overlap: hit, EPS };
  root.BuildSnap = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
