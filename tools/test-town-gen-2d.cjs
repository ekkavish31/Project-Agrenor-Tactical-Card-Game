/* v98.1516 · node tools/test-town-gen-2d.cjs — the 2D town generator (js/town-gen-2d.js) on every generated town and district:
   deterministic · every needed service placed · nothing overlaps · every building faces its street (door toward +v = mirrored 'SE' / toward +u = as drawn 'SW') on the street's front side
   and stays off every road · houses and services wear real pictures (no engine fallback house) · output has the TownMaps.fromSub shape · TownMaps.get uses it. */
'use strict'; global.window = global; const path = require('path'), R = f => path.join(__dirname, '..', f);
require(R('js/settlements.js')); require(R('js/town-services.js')); const TW = require(R('js/town-walk-maps.js')), TB = require(R('js/town-builder.js'));
require(R('js/asset-catalog-3d.js')); const G = require(R('js/town-gen-2d.js'));
TB.install(TW); const TM = require(R('js/town-maps.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
const seg = (u, v, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((u - a[0]) * dx + (v - a[1]) * dy) / l)) : 0; return Math.hypot(u - a[0] - dx * t, v - a[1] - dy * t) };
const inv = (x, y) => ({ u: ((x - 2240) / 28 + (y - 1232) / 14) / 2, v: ((y - 1232) / 14 - (x - 2240) / 28) / 2 });
const towns = Object.keys(Settlements.SETTLEMENTS).filter(t => t !== 'fernvale' && !TW.TOWNS.includes(t));
ok(towns.length >= 8, 'generated towns: ' + towns.length);
const specs = [];
for (const t of towns) { const D = TB.districtsFor(t, { TownWalkMaps: TW }); if (D) for (const d of D) specs.push([t + '~' + d.id, TB.specFor(t, { TownWalkMaps: TW, district: d.id })]); else specs.push([t, TB.specFor(t, { TownWalkMaps: TW })]) }
for (const [name, sp] of specs) {
  const a = G.build(sp), b = G.build(sp), m = a.map, S = a.stats;
  ok(JSON.stringify(m) === JSON.stringify(b.map), name + ': deterministic');
  ok(!S.missing.length, name + ': every service placed (missing ' + S.missing.join(',') + ')');
  ok(S.houses >= Math.min(5, sp.houses || 5), name + ': houses ' + S.houses);
  /* shape (what village-town.html reads) */
  ok(Array.isArray(m.base) && m.base[0][0] === 'square' && m.layout?.places?.square && m.exits.length === 6 && m.EXIT_ON[4] === true && m.spawn && m.acts, name + ': fromSub shape');
  ok(m.base.every(r => r[2] >= 2 && r[2] <= 98 && r[3] >= 2 && r[3] <= 98), name + ': every place on the map (2–98 %)');
  ok(new Set(m.base.map(r => r[0])).size === m.base.length, name + ': unique place ids');
  for (const n of sp.need) ok(Object.values(m.acts).some(x => x.includes(n)), name + ': anchor ' + n);
  /* layout rules */
  const bld = S.boxes.filter(x => x.kind === 'bld');
  let over = 0; for (let i = 0; i < bld.length; i++) for (let j = i + 1; j < bld.length; j++) { const p = bld[i], q = bld[j]; if (p.u0 < q.u1 - .05 && p.u1 > q.u0 + .05 && p.v0 < q.v1 - .05 && p.v1 > q.v0 + .05) over++ }
  ok(over === 0, name + ': no two buildings overlap (' + over + ')');
  const roads = m.layout.roads.map((r, i) => ({ pts: r.map(p => { const c = inv(p.x, p.y); return [c.u, c.v] }), hw: m.layout.kinds[i] === 'main' ? 2.1 : 1.5 }));
  let onRoad = 0, wrongSide = 0;
  for (const p of S.plots) {
    const b = p.b; for (let u = b.u0; u <= b.u1; u += .5) for (let v = b.v0; v <= b.v1; v += .5) if (roads.some(r => r.pts.some((q, k) => k && seg(u, v, r.pts[k - 1], q) < r.hw + .2))) { onRoad++; u = 1e9; break }
    /* the door side faces a street: a road within reach just in front (SW: +v, SE: +u) */
    const fx = p.front === 'v' ? (b.u0 + b.u1) / 2 : b.u1 + 3.5, fy = p.front === 'v' ? b.v1 + 3.5 : (b.v0 + b.v1) / 2;
    if (!roads.some(r => r.pts.some((q, k) => k && seg(fx, fy, r.pts[k - 1], q) < r.hw + 2.2))) wrongSide++;
  }
  ok(onRoad === 0, name + ': no building on a road (' + onRoad + ')');
  ok(wrongSide === 0, name + ': every door looks onto a street (' + wrongSide + ')');
  ok(S.plots.every(p => (p.face === 'SE' && p.front === 'v') || (p.face === 'SW' && p.front === 'u')), name + ': picture facing matches its street (door toward +v = mirrored SE · +u = as drawn SW)');
  ok(S.plots.every(p => m.layout.places[p.id]?.entry), name + ': every building has an entry at its real door');
  /* pictures: houses wear npc-house art or a town picture · services a picture of their own · red frames */
  const B = m.layout.assets.buildings;
  ok(Object.keys(m.acts).filter(id => /^npc-house/.test(id)).every(id => B[id] && B[id].art && (/^npc\d+$/.test(B[id].art) || m.pictures[B[id].art])), name + ': every house has its picture');
  ok(Object.keys(B).every(id => B[id].block && B[id].fw > 1 && B[id].fh > 1), name + ': every building has a red frame');
  const plain = S.plots.filter(p => p.pic === 'plain'); ok(!plain.length, name + ': no building left on the engine fallback picture');
  ok(m.ground.some(g => g.mat === 'plaza-slab') && m.ground.filter(g => g.line).length === S.plots.length, name + ': paved plaza + one footpath per building');
}
/* houses vary (not all one picture) and towns differ */
const hv = G.build(TB.specFor('brookmere', { TownWalkMaps: TW })).map.layout.assets.buildings; ok(new Set(Object.values(hv).map(b => b.art).filter(Boolean)).size >= 4, 'brookmere houses wear 4+ different pictures');
ok(JSON.stringify(G.build(TB.specFor('haven', { TownWalkMaps: TW })).map.layout.roads) !== JSON.stringify(G.build(TB.specFor('vinehollow', { TownWalkMaps: TW })).map.layout.roads), 'different towns, different roads');
/* the game uses it (TownMaps.get) for generated towns, the 4 hand-made towns keep their plans */
ok(TM.get('brookmere')?.gen2d === true, 'TownMaps.get(brookmere) = 2D generator');
ok(!TM.get('deepcairn')?.gen2d, 'TownMaps.get(deepcairn) = hand-made plan, untouched');
const hd = TM.get('haven', 'market'); ok(hd?.gen2d && hd.links && Object.keys(hd.links).length >= 1, 'a capital district gets district gates');
console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
