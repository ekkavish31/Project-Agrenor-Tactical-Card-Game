/* v98.1301 · RealmMap — Nor'Chorthal's polities on the IN-GAME world grid (MAIN-STORY-CANON §M) · creator 1 Dec 2026: border plan step 1.
   BORDERS FOLLOW THE LAND. The canon zones (js/story-map-world.js ZONES) say who holds what; near a border (BAND hexes) the line is re-drawn by
     letting each side grow from its own interior with terrain costs: crossing a river, a ridge or a range is expensive, so the border settles on
     rivers, ridgelines and mountain walls. Towns are pinned to their realm, so canon §M (who borders whom · which town is where) never changes —
     only the exact line moves (shapes were never canon).
   (Step 2, unnamed villages strewn over the map, was taken out on 27 Dec 2026: the user wants only places one can really enter.)
   Works on whatever grid the world map uses (js/world-scale.js geo: scale k + crop origin o).
   API: RealmMap.realms(world, geo) → Map(tileKey → realm id | null) · realmAtCell(c, r, k, o) (zones only) */
(function (root) {
  'use strict';
  const NB = [[[1, 0], [-1, 0], [0, -1], [-1, -1], [0, 1], [-1, 1]], [[1, 0], [-1, 0], [1, -1], [0, -1], [1, 1], [0, 1]]];
  /* cost of stepping INTO a hex, by biome (js/world-gen.js BIOME) · RIVER = extra for crossing a river line */
  const COST = { grass: 1, sand: 1.2, forest: 1.6, stone: 2, snow: 2, hills: 2.4, swamp: 2.4, ash: 3, highland: 4.5, mountain: 9, volcano: 12 };
  const P = { RIVER: 6, BAND: 5 };   /* tuning (tools/test-world-borders.cjs measures how often a border sits on a river or a ridge) */
  const key = (c, r) => c + ',' + r;
  const realmAtCell = (c, r, k = 1, o = [0, 0]) => root.StoryMapWorld?.realmAtCell(c, r, k, o) ?? null;
  /* the borders go by the ground they were drawn on (js/world-gen.js relay) */
  const ground = t => t.was || t.biome, wet = t => t.wet ?? !!t.river;
  let memo = null;
  function realms(world, geo) {
    const g = geo || root.WorldScale?.geo || { k: 1, o: [0, 0] }, tag = world.seed + '|' + g.k + '|' + g.o + '|' + JSON.stringify(P) + JSON.stringify(COST);
    if (memo && memo.tag === tag && memo.world === world) return memo.map;
    const T = world.tiles, land = t => t && t.biome !== 'water', band = P.BAND * g.k;
    const poly = new Map(); for (const t of Object.values(T)) if (land(t)) poly.set(t, realmAtCell(t.c, t.r, g.k, g.o));
    const nb = t => NB[t.r & 1].map(([dc, dr]) => T[key(t.c + dc, t.r + dr)]).filter(land);
    /* hexes within BAND of another zone may change side */
    const dB = new Map(), q = [];
    for (const [t, z] of poly) if (nb(t).some(n => poly.get(n) !== z)) { dB.set(t, 0); q.push(t) }
    for (let h = 0; h < q.length; h++) { const t = q[h], d = dB.get(t); if (d >= band) continue; for (const n of nb(t)) if (!dB.has(n)) { dB.set(n, d + 1); q.push(n) } }
    const pins = new Map(); for (const p of [...(world.towns || []).filter(t => !t.at), ...(world.home ? [world.home] : [])]) {   /* v98.1636 · a small place (`at`) lies in whatever realm holds the ground: it never pulls the border */
      const t = T[key(p.c, p.r)]; if (land(t)) pins.set(t, poly.get(t)) }
    /* a small realm with no interior (Palfren) keeps all of its zone */
    const inner = {}; for (const [t, z] of poly) if (!dB.has(t) || dB.get(t) >= band) inner[z] = (inner[z] || 0) + 1;
    for (const [t, z] of poly) if (z && (inner[z] || 0) < 12 * g.k * g.k) pins.set(t, z);
    const out = new Map(), best = new Map(), heap = [];
    const push = (d, t, z) => { heap.push([d, t, z]); let k = heap.length - 1; while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, rr = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (rr < heap.length && heap[rr][0] < heap[m][0]) m = rr; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m } } return top };
    for (const [t, z] of poly) { const fixed = pins.has(t) || !dB.has(t) || dB.get(t) >= band; if (fixed) { const zz = pins.has(t) ? pins.get(t) : z; out.set(t, zz); best.set(t, 0); push(0, t, zz) } }
    while (heap.length) {
      const [d, t, z] = pop(); if (d > best.get(t) || out.get(t) !== z) continue;
      for (const n of nb(t)) { if (pins.has(n) || !dB.has(n) || dB.get(n) >= band) continue; const nd = d + (COST[ground(n)] || 2) + (wet(t) !== wet(n) ? P.RIVER : 0); if (nd < (best.get(n) ?? Infinity)) { best.set(n, nd); out.set(n, z); push(nd, n, z) } }
    }
    /* snap to the land: rivers and ridges cut the band into pockets; a pocket that reaches the interior of only ONE realm (without crossing a river
       or a ridge) belongs to that realm, so the border runs along the river / the ridge. Pockets open to two realms keep the grown line above. */
    const barrier = t => wet(t) || /mountain|highland|volcano/.test(ground(t)), inBand = t => dB.has(t) && dB.get(t) < band && !pins.has(t);
    const seen = new Set();
    for (const t0 of out.keys()) {
      if (seen.has(t0) || !inBand(t0) || barrier(t0)) continue;
      const comp = [], touch = new Set(); seen.add(t0); const st = [t0];
      while (st.length) { const t = st.pop(); comp.push(t); for (const n of nb(t)) { if (barrier(n)) continue; if (!inBand(n)) { touch.add(out.get(n)); continue } if (!seen.has(n)) { seen.add(n); st.push(n) } } }
      if (touch.size === 1) { const z = [...touch][0]; for (const t of comp) out.set(t, z) }
    }
    for (const t of out.keys()) { if (!inBand(t) || !barrier(t)) continue; const v = {}; for (const n of nb(t)) if (!barrier(n)) v[out.get(n)] = (v[out.get(n)] || 0) + 1; const top = Object.entries(v).sort((a, b) => b[1] - a[1])[0]; if (top) out.set(t, top[0] === 'null' ? null : top[0]) }
    /* a small realm (a city-state) is its zone and no more: it never grows into its neighbours' land */
    for (const [t, z] of out) if (z && (inner[z] || 0) < 12 * g.k * g.k && poly.get(t) !== z) out.set(t, poly.get(t));
    /* v98.1488 · an approved capital, port or fort (js/realm-proposals.js · canon §M14) stands in its own realm: when the land is re-read and the line
       moves past one, the line bends around its hex (one hex only — the border does not bulge). Their cells are on the k2 grid (k 2, origin [0, 8]). */
    { const K2G = { k: 2, o: [0, 8], cols: 242, rows: 208 }, sameK2 = g.k === 2 && g.o[0] === 0 && g.o[1] === 8;
      for (const o of root.REALM_PROPOSALS || []) {
        if (!o.approved || !o.realm || o.c == null) continue;
        const [c, r] = sameK2 ? [o.c, o.r] : root.WorldScale ? root.WorldScale.convertCell(o.c, o.r, K2G, g) : [o.c, o.r], t = T[key(c, r)];
        if (land(t) && out.has(t)) out.set(t, o.realm);
      } }
    const map = new Map(); for (const [t, z] of out) map.set(key(t.c, t.r), z);
    memo = { tag, world, map }; return map;
  }
  root.RealmMap = { P, COST, realms, realmAtCell };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.RealmMap;
})(typeof window !== 'undefined' ? window : globalThis);
