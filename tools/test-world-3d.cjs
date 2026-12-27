/* node tools/test-world-3d.cjs · v98.1633 · the 3D world map (js/world3d/) has all it needs, without a browser:
   heights unpack and cover the hexes, every town and place of the game has models, every model has a picture, and the page starts it. */
const fs = require('fs'), path = require('path'), zlib = require('zlib'), assert = require('assert'), root = path.join(__dirname, '..'), at = f => path.join(root, f), json = f => JSON.parse(fs.readFileSync(at(f), 'utf8'));
global.window = global; global.location = { search: '' };
for (const f of ['world-norchorthal', 'world-norchorthal-k2', 'world-scale', 'world-gen']) (0, eval)(fs.readFileSync(at('js/' + f + '.js'), 'utf8'));
const w = WorldGen.generate(1), b = zlib.gunzipSync(fs.readFileSync(at('data/world-r20/heights.bin.gz'))), n = b.readUInt32LE(0), H = JSON.parse(b.subarray(4, 4 + n)); let o = 4 + n;
for (const k of ['near', 'far']) { const g = H[k]; assert(b.length >= o + 2 * g.w * g.h, k + ' heights are cut short'); o += 2 * g.w * g.h }
assert.strictEqual(o, b.length, 'heights: bytes left over');
const g = H.near; assert(g.x0 <= 0 && g.z0 <= 0 && g.x0 + (g.w - 1) * g.s >= w.cols * 2 && g.z0 + (g.h - 1) * g.s >= (w.rows - 1) * Math.sqrt(3), 'heights do not reach the edge of the game map');
const places = json('data/world-r20/places.json'), T = json('data/world-r20/minis.json'), names = new Set(Object.values(places).flat(2));
for (const p of [{ id: 'home' }, ...w.towns, ...w.dests]) assert(places[p.id] || places[p.icon], 'no models for ' + p.id);
for (const t of ['hamlet', 'caravan', 'outpost', 'tower', 'ruins', 'shrine', 'camp', 'merchant']) assert(places[t], 'no models for ' + t);
for (const x of [...names, 'tree-oak', 'tree-round', 'tree-round-b', 'tree-birch', 'tree-pine', 'tree-pine-b', 'plant-bush', 'farm-boulder', 'farm-rocks']) { const q = T.items[x]; assert(q, 'no picture of ' + x); assert(q.p.length % 3 === 0 && q.p.every(p => p[0] >= 0 && p[1] >= 0 && p[0] + p[2] <= T.w && p[1] + p[2] <= T.h), x + ': picture outside the sheet') }
const page = fs.readFileSync(at('world-map.html'), 'utf8'); assert(/window\.World3D = /.test(page) && page.indexOf('window.World3D') < page.indexOf('js/world-map.js'), 'world-map.html must choose 3D before js/world-map.js runs');
if (fs.existsSync(at('assets/village-town'))) for (const f of ['minis-day.webp', 'minis-night.webp']) assert(fs.existsSync(at('assets/village-town/3d-world/' + f)), 'missing ' + f);
console.log('test-world-3d: passed · ' + names.size + ' models in ' + Object.keys(places).length + ' kinds of place');
