/* v98.1353 · node tools/test-town-builder.cjs — generated towns (js/town-builder.js): deterministic · playable (checker clean) · only READY pictures + code stand-ins · varied (sizes · facings · roads) */
'use strict'; global.window = global; const fs = require('fs'), path = require('path'), R = f => path.join(__dirname, '..', f);
require(R('js/settlements.js')); require(R('js/town-services.js')); require(R('js/placeable-art.js')); const TW = require(R('js/town-walk-maps.js')), TB = require(R('js/town-builder.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
const width = Object.fromEntries(PLACEABLE_ART.items.map(i => [i.sub, i.sw]));
const ready = JSON.parse(fs.readFileSync(R('docs/art-ready.json'), 'utf8')).ready.map(r => ({ key: r.key, role: r.role, biome: r.biome, width: width[r.key] })), readyKeys = new Set(ready.map(r => r.key));
const towns = Object.keys(Settlements.SETTLEMENTS).filter(t => !TW.TOWNS.includes(t) && t !== 'fernvale');
ok(towns.length >= 8, 'every town without a hand map gets one (' + towns.length + ')');
for (const t of towns) {
  const sp = TB.specFor(t, { TownWalkMaps: TW }), a = TB.build(sp, ready), b = TB.build(sp, ready), m = a.map;
  ok(JSON.stringify(a.map) === JSON.stringify(b.map), t + ': deterministic'); ok(a.issues.length === 0, t + ': checker clean ' + a.issues.join(','));
  const arts = [...m.stations.map(s => s.art), ...m.props.map(p => p.art)]; ok(arts.every(x => /^code:/.test(x) || readyKeys.has(x)), t + ': only READY pictures or code stand-ins: ' + arts.filter(x => !/^code:/.test(x) && !readyKeys.has(x)).join(','));
  for (const n of sp.need) if (TB.ROLE[n]) ok(m.stations.some(s => s.actions.includes(n)), t + ': has ' + n);
  const w = new Set(m.stations.filter(s => s.face).map(s => s.w + 'x' + s.d)); ok(w.size >= 6, t + ': plot sizes differ (' + w.size + ')');
  const faces = new Set(m.stations.map(s => s.face)); ok(faces.has('S') && faces.has('E'), t + ': buildings face SW and SE');
  const services = m.stations.filter(s => s.actions.length && TB.ROLE[s.actions[0]]?.kind === 'building'); ok(services.filter(s => s.face === 'S' || s.face === 'E').length >= Math.ceil(services.length * .5), t + ': most services face a visible side');
  ok(m.roads.length >= 4 && m.roads.some(r => r.kind === 'cross') && m.roads.some(r => r.kind === 'lane'), t + ': roads cross / fork (' + m.roads.length + ')');
  ok(m.stations.some(s => s.actions.includes('at:board')) && m.exit.v > 0, t + ': board + exit');
}
ok(TB.build(TB.specFor('haven', { TownWalkMaps: TW }), []).issues.length === 0, 'with NO ready pictures it still builds (code stand-ins only)');
ok(JSON.stringify(TB.build(TB.specFor('haven', { TownWalkMaps: TW }), ready).map) !== JSON.stringify(TB.build(TB.specFor('brookmere', { TownWalkMaps: TW }), ready).map), 'different towns look different');
console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
