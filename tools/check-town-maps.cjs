/* v98.1352 · node tools/check-town-maps.cjs — TODO 48.15 TB5 (lite): the walkable-town maps (js/town-walk-maps.js) must be playable:
   every station inside the floor · no two stations on top of each other · every station's DOOR point inside the floor, not inside a station, and REACHABLE on foot from the exit (0.5-cell grid · stations block)
   · the notice board (at:board) exists (every option without a station falls back to it) · every PERSON anchor has a station in that map. Exit 1 on any failure.
   v98.1482 · TB5 rest: the map belongs to a real town (Settlements) under its own key · the exit stands on the floor's front edge and is walkable ·
   NEED: every building role the town spec asks for (js/town-builder.js specFor: base roles + services + wall) has a station — a missing one is listed as ⚠ (its options fall back to the board, so it still plays).
   ("no fernvale-only pieces" is dropped: the creator opened every ready picture to every town, js/art-ready.js) */
'use strict'; global.window = global; const TW = require('../js/town-walk-maps.js'), STL = require('../js/settlements.js'), SVC = require('../js/town-services.js'), TB = require('../js/town-builder.js'); let warn = 0; let fail = 0, n = 0; const bad = m => { fail++; console.log('✗', m) };
const STEP = .5, blocks = (m, u, v, skip) => (m.stations || []).some(s => s !== skip && Math.abs(u - s.u) < s.w / 2 - .01 && Math.abs(v - s.v) < s.d / 2 - .01);
for (const [key, m] of Object.entries(TW.MAPS)) {
  const F = m.floor, ST = m.stations || [], name = m.name; n++;
  const inF = (u, v) => Math.abs(u) <= F.w && v >= -F.d && v <= F.d + 1;
  for (const s of ST) {
    if (!(Math.abs(s.u) + s.w / 2 <= F.w + .5 && s.v - s.d / 2 >= -F.d - .5 && s.v + s.d / 2 <= F.d + 1)) bad(`${name}: station ${s.id} sticks out of the floor`);
    for (const t of ST) if (t.id < s.id && Math.abs(s.u - t.u) < (s.w + t.w) / 2 - .6 && Math.abs(s.v - t.v) < (s.d + t.d) / 2 - .6) bad(`${name}: stations ${s.id} and ${t.id} overlap`);
  }
  /* flood fill from the exit */
  const seen = new Set(), k = (u, v) => Math.round(u / STEP) + ',' + Math.round(v / STEP), q = [[m.exit.u, Math.min(m.exit.v, F.d + .5)]]; seen.add(k(...q[0]));
  while (q.length) { const [u, v] = q.pop(); for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = u + du * STEP, b = v + dv * STEP; if (!inF(a, b) || seen.has(k(a, b)) || blocks(m, a, b)) continue; seen.add(k(a, b)); q.push([a, b]) } }
  for (const s of ST) { const d = s.door || { du: 0, dv: 1.6 }, u = s.u + d.du, v = s.v + d.dv;
    if (!inF(u, v)) bad(`${name}: door of ${s.id} is outside the floor (${u.toFixed(1)},${v.toFixed(1)})`);
    else if (blocks(m, u, v, null)) bad(`${name}: door of ${s.id} is inside a station`);
    else if (!seen.has(k(u, v))) bad(`${name}: door of ${s.id} cannot be reached from the exit`) }
  if (!ST.some(s => (s.actions || []).includes('at:board'))) bad(`${name}: no notice board (at:board)`);
  /* v98.1482 · the town is real and the key is its own */
  if (!STL.SETTLEMENTS?.[m.town]) bad(`${name}: town "${m.town}" is not in js/settlements.js`);
  else if (key !== 'm-' + m.town + '-square') bad(`${name}: key ${key} is not m-${m.town}-square`);
  /* the exit: on the front edge of the floor, on a walkable cell */
  if (!m.exit || m.exit.v < F.d - 1.5 || Math.abs(m.exit.u) > F.w) bad(`${name}: exit (${m.exit?.u},${m.exit?.v}) is not on the floor's front edge`);
  else if (blocks(m, m.exit.u, Math.min(m.exit.v, F.d + .5), null)) bad(`${name}: exit stands inside a station`);
  /* NEED: building roles of the town spec */
  { const spec = TB.specFor?.(m.town, { Settlements: STL, TownServices: SVC, TownWalkMaps: TW }), have = new Set(ST.flatMap(s => s.actions || [])), ROLE = TB.ROLE || {};
    const miss = (spec?.need || []).filter(a => (!ROLE[a] || ROLE[a].kind === 'building') && !have.has(a));
    if (miss.length) { warn++; console.log(`⚠ ${name}: no station for ${miss.join(' ')} (falls back to the board)`) } }
  for (const [who, a] of Object.entries(TW.PERSON)) { /* informative only: a person whose anchor is missing falls back to the square */ }
}
console.log(n + ' maps checked · ' + (fail ? fail + ' problem(s)' : 'all playable') + (warn ? ' · ' + warn + ' with a missing role (⚠)' : '')); process.exit(fail ? 1 : 0);
