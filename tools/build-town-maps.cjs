/* v98.1352 · node tools/build-town-maps.cjs [--svg <dir>] — builds the generated maps (js/town-builder.js) for every town without a hand-made map, from the READY list (docs/art-ready.json),
   checks them and prints a table. --svg <dir> writes a top-down sketch (roads · plots · doors) per town for a quick look. Exit 1 when a map still has issues after the retries. */
'use strict'; global.window = global; const fs = require('fs'), path = require('path'), R = f => path.join(__dirname, '..', f);
require(R('js/settlements.js')); require(R('js/town-services.js')); require(R('js/placeable-art.js')); const TW = require(R('js/town-walk-maps.js')), TB = require(R('js/town-builder.js'));
const ready = (() => { try { return JSON.parse(fs.readFileSync(R('docs/art-ready.json'), 'utf8')).ready } catch (e) { return [] } })();
const width = Object.fromEntries((PLACEABLE_ART.items || []).map(i => [i.sub, i.sw || i.tw])); const list = ready.map(r => ({ key: r.key, role: r.role, biome: r.biome, width: width[r.key] }));
const svgDir = process.argv.includes('--svg') ? process.argv[process.argv.indexOf('--svg') + 1] : null; if (svgDir) fs.mkdirSync(svgDir, { recursive: true });
let bad = 0; console.log('ready pictures:', list.length, '· buildings among them:', list.filter(a => a.role === 'building').length);
for (const town of Object.keys(Settlements.SETTLEMENTS)) {
  if (TW.TOWNS.includes(town) || town === 'fernvale') continue; const sp = TB.specFor(town, { TownWalkMaps: TW }); if (!sp) continue; const b = TB.build(sp, list), m = b.map;
  const faces = { S: 0, E: 0, N: 0, W: 0 }; for (const s of m.stations) if (s.face) faces[s.face]++;
  console.log(town.padEnd(12), sp.tier.padEnd(8), sp.layout.padEnd(7), 'stations', String(m.stations.length).padStart(2), 'props', String(m.props.length).padStart(3), 'roads', m.roads.length, 'faces', JSON.stringify(faces), b.issues.length ? '✗ ' + b.issues.slice(0, 3).join(',') : '✓', 'seed+' + (b.seed - TB.build.length * 0));
  if (b.issues.length) bad++;
  if (svgDir) { const F = m.floor, S = 24, W = (F.w * 2 + 2) * S, H = (F.d * 2 + 2) * S, X = u => (u + F.w + 1) * S, Y = v => (v + F.d + 1) * S;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" style="background:#3f6b36"><rect x="${X(-F.w)}" y="${Y(-F.d)}" width="${F.w * 2 * S}" height="${(F.d * 2 + 1) * S}" fill="#4f7a3c" stroke="#fff3"/>`;
    for (const r of m.roads) s += `<polyline fill="none" stroke="#b9a883" stroke-linecap="round" stroke-linejoin="round" stroke-width="${r.w * S}" points="${r.pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}"/>`;
    for (const p of m.props) s += `<circle cx="${X(p.u)}" cy="${Y(p.v)}" r="${S * .35}" fill="${/tree|oak|pine|bush|grove/.test(p.art) ? '#1f4d22' : /lamp/.test(p.art) ? '#ffd24a' : /fence|hedge|wall/.test(p.art) ? '#6b8a3a' : '#c07090'}"/>`;
    for (const st of m.stations) { s += `<rect x="${X(st.u - st.w / 2)}" y="${Y(st.v - st.d / 2)}" width="${st.w * S}" height="${st.d * S}" fill="${st.actions.length ? '#c9783a' : '#8d6a45'}" stroke="#2a1a0a"/><text x="${X(st.u)}" y="${Y(st.v)}" font-size="9" fill="#fff" text-anchor="middle">${st.id}</text><circle cx="${X(st.u + st.door.du)}" cy="${Y(st.v + st.door.dv)}" r="4" fill="#ffd200"/>` }
    s += `<circle cx="${X(m.exit.u)}" cy="${Y(m.exit.v)}" r="6" fill="#4fc3ff"/></svg>`; fs.writeFileSync(path.join(svgDir, town + '.svg'), s) }
}
process.exit(bad ? 1 : 0);
