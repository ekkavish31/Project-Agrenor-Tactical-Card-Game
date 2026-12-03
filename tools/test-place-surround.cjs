/* v98.1336 · node tools/test-place-surround.cjs — dressing around a sub-map floor (js/place-surround.js) */
'use strict'; global.window = global; const P = require('../js/place-surround.js'), fs = require('fs'), path = require('path');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
const S = 45, project = (u, v) => ({ x: 1100 + (u - v) * S, y: 700 + (u + v) * S / 2 }), F = { w: 12, d: 11 };
for (const biome of ['temperate', 'forest', 'snow']) {
  const a = P.layout({ F, project, biome, seed: 5 }), b = P.layout({ F, project, biome, seed: 5 }), c = P.layout({ F, project, biome, seed: 6 });
  ok(a.length > 60 && a.length <= 260, biome + ': a rich ring (' + a.length + ')'); ok(JSON.stringify(a) === JSON.stringify(b), biome + ': deterministic'); ok(JSON.stringify(a) !== JSON.stringify(c), biome + ': seed changes it');
  ok(a.every(o => Math.abs(o.u) > F.w || o.v < -F.d || o.v > F.d + 1), biome + ': nothing on the floor');
  ok(a.every(o => { const p = project(o.u, o.v); return p.x >= 30 && p.x <= 2170 && p.y >= 60 && p.y <= 1390 }), biome + ': all inside the canvas');
  ok(!a.some(o => Math.abs(o.u) < 3.2 && o.v > F.d - 2 && o.v < F.d + 12), biome + ': the exit corridor is clear');
  ok(!a.some(o => o.layer === 'tall' && o.v > F.d + 1 && o.v < F.d + 7), biome + ': no tall tree hides the front of the plaza');
  ok(a.every(o => fs.existsSync(path.join(__dirname, '..', o.art.replace(/^img:/, '')))), biome + ': every picture exists');
  ok(['tall', 'mid', 'low'].every(l => a.some(o => o.layer === l)), biome + ': tall + mid + low layers');
}
/* v98.1337 · the default is a painted scene (blurred), the sprite ring is opt-in */
{ const towns = ['fernvale', 'northgate', 'deepcairn', 'thornwatch', 'lakenhold', 'willowshore', 'brookmere', 'haven', 'vinehollow', 'nirasa', 'nolasa', 'palasa', 'nulasa', ''], kinds = ['market', 'forge', 'guild', 'home', 'town'];
  for (const t of towns) for (const k of kinds) { const src = P.backdropSrc(t, k); if (!src) { ok(['nirasa', 'nolasa', 'palasa', 'nulasa', 'fernvale', ''].includes(t) || ['market', 'forge', 'guild', 'home'].includes(k), 'plain green only where no scene of its own: ' + t + '/' + k); continue } ok(fs.existsSync(path.join(__dirname, '..', src)), 'scene exists for ' + (t || '(none)') + '/' + k + ' → ' + src) }
  ok(P.backdropSrc('northgate', 'town').endsWith('northgate.webp') && P.backdropSrc('nulasa', 'town') === '' && P.backdropSrc('', 'market') === '' && P.backdropSrc('fernvale', 'town') === '', 'town scene first · then the kind') }
ok(P.biomeOf('northgate') === 'snow' && P.biomeOf('deepcairn') === 'snow' && P.biomeOf('thornwatch') === 'forest' && P.biomeOf('lakenhold') === 'temperate' && P.biomeOf('x', 'snow') === 'snow', 'biome by town');
ok(P.layout({ F: { w: 6, d: 5 }, project, biome: 'temperate', seed: 1 }).length > 60, 'a small map is dressed too');
console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
