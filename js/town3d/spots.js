// v98.1708 · The places of a 3D town where people do something, for the townspeople's day (js/town-routine.js).
// Read from the town's own plan, so a town that gets a new well, stall or garden bed is used by its people at once.
//   { kind, u, v (where he stands, free ground that can be walked to), fu, fv (what he looks at) }
//   { kind: 'door', of (kind of building), id, u, v, cu, cv (its middle), free (a home nobody of the story lives in) }
const KINDS = [   // a model may be several things; `side` = where he stands: in front of it (1), behind it (-1: the seller), the nearest free ground (0)
  ['water', /street-well|hand-pump|water-jars|fountain|lake-pool/, 0], ['wash', /wash-?(tub|house)|laundry/, 0],
  ['stall', /market-stall|street-market-stall|veg-stand|fruit-stall|display-(table|cart)|cloth-rack|broth-stall|fur-(stand|frame)|rug-stand|spice-table|stall-equipment|fish-rack|money-changer|merchant-tent|physic-stall|auction-table|scales-table|tool-rack|pelt-rack/, 1],
  ['sell', /market-stall|street-market-stall|veg-stand|fruit-stall|display-table|broth-stall|fur-stand|rug-stand|spice-table|stall-equipment|money-changer|physic-stall|auction-table|scales-table/, -1],
  ['garden', /garden-raised|kit-garden-bed|garden-crop|garden-flower-bed|kit-flower-bed|herb-(planter|rack)|rice-mats|vine-arbour/, 1], ['wood', /chopping|woodpile|workbench|woodshed|farm-stump|firewood/, 0],
  ['forge', /anvil|quench|grindstone|forge-(bench|coal|ingots|orepile|wheels|anchor)|ore-(cart|trough|scale)/, 0], ['animal', /chicken-coop|hay-bales|-trough|farm-pond|farm-gate/, 0],
  ['quay', /scape-(quay|pier|crane|slipway|bollard|ferry|raft|barge)|rowboat|net-(rack|bench|post)|mooring|boat-rack|chain-(inner|brass|heap)|lobster-pots/, 0], ['cart', /street-cart|wagon|sledge|hand-cart|veg-cart|wheel-stack/, 0],
  ['goods', /crate|barrel|sack|pallet|trade-chest|cargo|cases|jar-r|flour|bales/, 0], ['board', /notice-board|orders-board|proclamation-board|crest-board|map-shelter|law-stele|contract-post|signpost/, 1],
  ['seat', /street-bench|garden-bench|healer-.*bench|log-seat|bonfire/, 1], ['lamp', /street-lamp|lamp-post|dock-lamp|granite-lamp|brick-lamp|lake-lamp|paper-lamp/, 0], ['guard', /sentry-box|war-(brazier|barricade|weapon-rack|spear-stack)/, 0], ['gate', /town-gate|tolltower/, 0]
];
const GAP = { garden: 2.4, goods: 2.4, quay: 3, seat: 1.6, lamp: 1, stall: 1.4, sell: 1.4 };   // m between two spots of one kind

export function townSpots(L, { NAV, toU, toV, heart = [0, 0], named = () => null }) {
  // ground that can be reached from the middle of the town (walled gardens without a gate, islands and roofs are not)
  const N = NAV.N, seen = new Uint8Array(N * N), at = NAV.nearestFree(...heart, 14), q = at ? [at[1] * N + at[0]] : []; if (at) seen[q[0]] = 1;
  while (q.length) { const k = q.pop(), i = k % N, j = (k / N) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (NAV.ok(i + a, j + b)) { const m = (j + b) * N + i + a; if (!seen[m]) { seen[m] = 1; q.push(m) } } }
  const ground = (x, z, r) => { let best = null, bd = 1e9; const [ci, cj] = NAV.cellOf(x, z), n = Math.ceil(r / NAV.step); for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) { if (!NAV.ok(i, j) || !seen[j * N + i]) continue; const [a, b] = NAV.centre(i, j), d = Math.hypot(a - x, b - z); if (d < bd && d <= r) { bd = d; best = [a, b] } } return best };
  const out = [], put = {}, add = (kind, p, face, more) => { if (!p) return; const gap = GAP[kind] ?? 1; if ((put[kind] ||= []).some(o => Math.hypot(o[0] - p[0], o[1] - p[1]) < gap)) return; put[kind].push(p); out.push({ kind, u: toU(p[0]), v: toV(p[1]), fu: toU(face[0]), fv: toV(face[1]), ...more }) };
  for (const P of [...L.props, ...L.buildings.filter(b => /fountain/.test(b.model)), ...(L.lamps || []).map(l => Array.isArray(l) ? { model: 'street-lamp', x: l[0], z: l[1] } : { model: 'street-lamp', ...l })]) {
    if (!P.model || !isFinite(P.x)) continue; const rot = P.rot || 0;
    for (const [kind, re, side] of KINDS) { if (!re.test(P.model)) continue; const big = /fountain|pool/.test(P.model), d = side * 1.1, x = P.x + Math.sin(rot) * d, z = P.z + Math.cos(rot) * d;
      if (big) { for (let a = 0; a < 4; a++) { const t = a * Math.PI / 2 + .4; add(kind, ground(P.x + Math.cos(t) * 3.4, P.z + Math.sin(t) * 3.4, 3), [P.x, P.z]) } continue }
      add(kind, ground(x, z, side ? 1.3 : 2.2), [P.x, P.z]) } }
  // along the roads (the sweeper, the patrol): the verge, not the middle · and places to stand about on the square
  for (const r of L.roads || []) { let run = 0; for (let i = 1; i < r.pts.length; i++) { const [a, b] = [r.pts[i - 1], r.pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); run += l; if (run < 7 || !l) continue; run = 0; const s = i % 2 ? 1 : -1, w = r.w / 2 - .5, nx = -(b[1] - a[1]) / l * s * w, nz = (b[0] - a[0]) / l * s * w; add('road', ground(b[0] + nx, b[1] + nz, 1.2), [b[0] + nx * 1.6, b[1] + nz * 1.6]) } }
  const F = L.buildings.find(b => /fountain/.test(b.model)), c = F ? [F.x, F.z] : heart, R = Math.min(12, Math.max(6, (L.plaza?.r || 6) - 1.5));
  for (const k of [.62, 1]) for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4 + k; add('square', ground(c[0] + Math.cos(t) * R * k, c[1] + Math.sin(t) * R * k, 1.5), c) }
  L.buildings.forEach((b, i) => { if (!b.door || /fountain/.test(b.model)) return; const f = b.face || [0, 1], p = ground(b.door[0] + f[0] * .6, b.door[1] + f[1] * .6, 3); if (!p) return; const P = named(b);
    out.push({ kind: 'door', of: b.kind === 'smith' ? 'forge' : b.kind === 'lodge' ? 'inn' : b.kind, id: P?.id || b.id || 'house-' + i, free: !P?.lived, u: toU(p[0]), v: toV(p[1]), cu: toU(b.x), cv: toV(b.z) }) });
  return out;
}
