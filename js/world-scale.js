/* v98.612/613 · WorldScale — a world map with TWICE as many hexes each way (k = 2: four times as many hexes), drawn at the SAME hex size next to the characters, so the world is twice as wide and tall and there is room for many more places.
   window.NORCHORTAL (js/world-norchorthal.js, 150×130 hexes of 12 km) is re-sampled into 300×260 hexes of 6 km: every new hex takes the terrain letter / river flag of the OLD hex whose centre
   is nearest to its own centre (so shorelines, ranges and rivers keep their shape), and every mark (Fernvale, the mine, the towns …) moves to the new hex nearest to the old one.
   v98.1301: DEFAULT ON — and the default k = 2 world is js/world-norchorthal-k2.js (re-read from the painting, cropped to Nor'Chorthal, origin = base cell of its corner).
   Switch: URL ?world=1 (old 150×130 map) · ?world=2x (old full map re-sampled ×2) · localStorage 'projectA.worldScale' = '1' / '2x' · ?world=lore (v98.1487 preview, js/world-lore.js).
   Must be loaded AFTER js/world-norchorthal.js and BEFORE js/world-gen.js.   WorldScale.up(NC, k) · WorldScale.convertCell(c, r, from, to) · WorldScale.want
   Saves: a world-map save remembers its scale (S.worldScale); js/world-map.js converts position / explored hexes when the scale differs. */
(function (root) {
  'use strict';
  const SQ3 = Math.sqrt(3);
  /* hex centres (pointy-top, odd rows pushed right by half a hex), in units where the old hex radius is 1 / the new one is 1/k */
  const cx = (c, r, R) => SQ3 * R * (c + .5 * (r & 1)) + SQ3 * R / 2, cy = (r, R) => 1.5 * R * r;
  function nearest(x, y, R, cols, rows) {   /* the hex of radius R (cols×rows) whose centre is nearest to (x, y) */
    const r0 = Math.round(y / (1.5 * R)); let best = null, bd = 1e18;
    for (let r = r0 - 1; r <= r0 + 1; r++) { if (r < 0 || r >= rows) continue; const c = Math.round((x - SQ3 * R / 2) / (SQ3 * R) - .5 * (r & 1)); for (let cc = c - 1; cc <= c + 1; cc++) { if (cc < 0 || cc >= cols) continue; const d = (cx(cc, r, R) - x) ** 2 + (cy(r, R) - y) ** 2; if (d < bd) { bd = d; best = [cc, r] } } }
    return best || [Math.max(0, Math.min(cols - 1, Math.round(x / (SQ3 * R)))), Math.max(0, Math.min(rows - 1, r0))];
  }
  /* a cell of one world grid → the nearest cell of another. A grid is a scale k (1 = the old 150×130 map) or a geometry { k, o: [c0, r0], cols, rows }
     (v98.1301: the cropped half-size-hex world NORCHORTAL_K2 starts at base cell origin o). A plain number means that scale with no crop. */
  const geoOf = g => typeof g === 'number' ? { k: g, o: [0, 0] } : { k: g?.k || 1, o: g?.o || [0, 0], cols: g?.cols, rows: g?.rows };
  function convertCell(c, r, from, to) {
    const F = geoOf(from), T = geoOf(to); if (F.k === T.k && F.o[0] === T.o[0] && F.o[1] === T.o[1]) return [c, r];
    const N = root.NORCHORTAL_BASE || root.NORCHORTAL; if (!N) return [c, r];
    const base = N.scale ? N.cols / N.scale : N.cols, baseRows = N.scale ? N.rows / N.scale : N.rows;
    const xb = cx(c, r, 1 / F.k) + SQ3 * F.o[0], yb = cy(r, 1 / F.k) + 1.5 * F.o[1];
    return nearest(xb - SQ3 * T.o[0], yb - 1.5 * T.o[1], 1 / T.k, T.cols || Math.round(base * T.k), T.rows || Math.round(baseRows * T.k));
  }
  /* the centre of a cell of grid g in base units (old hex radius 1) — for systems that read the painting / the canon zones (js/story-map-world.js) */
  function baseXY(c, r, g) { const G = geoOf(g); return [cx(c, r, 1 / G.k) + SQ3 * G.o[0], cy(r, 1 / G.k) + 1.5 * G.o[1]] }
  function up(NC, k) {
    const cols = NC.cols * k, rows = NC.rows * k, Ro = 1, Rn = 1 / k, grid = [], river = [];
    for (let r = 0; r < rows; r++) {
      let g = '', rv = ''; const y = cy(r, Rn);
      for (let c = 0; c < cols; c++) { const [oc, or] = nearest(cx(c, r, Rn), y, Ro, NC.cols, NC.rows); g += NC.grid[or][oc]; rv += NC.river[or][oc] }
      grid.push(g); river.push(rv);
    }
    const marks = {}; for (const [id, m] of Object.entries(NC.marks || {})) marks[id] = nearest(cx(m[0], m[1], Ro), cy(m[1], Ro), Rn, cols, rows);
    return { ...NC, cols, rows, km: NC.km / k, scale: k, grid, river, marks };
  }
  /* v98.1301 · the DEFAULT world is now the cropped half-size-hex Nor'Chorthal re-read from the painting (js/world-norchorthal-k2.js · TODO §48 · creator 1 Dec 2026).
     ?world=1 (or localStorage 'projectA.worldScale' = '1') = the old 150×130 map · ?world=2x = the old full map re-sampled ×2 (no crop) */
  let want = 2, full = false;
  try { const q = new URLSearchParams(root.location?.search || '').get('world'), ls = root.localStorage?.getItem('projectA.worldScale'); if (q === '1' || (!q && ls === '1')) want = 1; if (q === '2x' || (!q && ls === '2x')) full = true } catch (e) { }
  /* v98.1487 · ?world=lore = PREVIEW of the world re-read at the Lore Companion scale (js/world-lore.js: base hex 17.4 km, half-size hex 8.7 km, travel time ×1.45,
     Nor'Qrad a long unbroken range · creator 15–16 Dec 2026). Not the default: world-map.html loads js/world-lore.js only with this URL, and the preview keeps its own saves (js/world-state.js) */
  let lore = false; try { lore = new URLSearchParams(root.location?.search || '').get('world') === 'lore' && !!root.NORCHORTAL_LORE } catch (e) { }
  if (lore) { root.NORCHORTAL = root.NORCHORTAL_LORE; root.NORCHORTAL_K2 = root.NORCHORTAL_LORE_K2 || null }
  root.NORCHORTAL_BASE = root.NORCHORTAL || null;
  if (want === 2 && root.NORCHORTAL && !root.NORCHORTAL.scale) root.NORCHORTAL = !full && root.NORCHORTAL_K2 ? root.NORCHORTAL_K2 : up(root.NORCHORTAL, 2);
  const cur = root.NORCHORTAL, geo = { k: cur?.scale || 1, o: cur?.origin || [0, 0], cols: cur?.cols, rows: cur?.rows };
  root.WorldScale = { want, lore, scale: geo.k, geo, up, convertCell, baseXY, nearest };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.WorldScale;
})(typeof window !== 'undefined' ? window : globalThis);
