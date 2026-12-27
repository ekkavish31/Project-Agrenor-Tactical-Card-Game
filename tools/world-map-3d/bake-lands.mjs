// node tools/world-map-3d/bake-lands.mjs : gives the hexes of js/world-norchorthal-k2.js the ground of the main map v6.9 → NORCHORTAL_K2.lands { land, river }.
// land = a letter for every hex that changes ('.' = as it was), river = 1 where a river runs. js/world-gen.js relay() lays it over the finished world.
// Run after game-lands.py or a new hex map (tools/build-world-norchorthal-k2.py runs it). Needs python3 with PIL.
import fs from 'fs'; import vm from 'vm'; import { execFileSync } from 'child_process'; import { repaint } from './repaint.mjs';
const R = new URL('../../', import.meta.url).pathname, FILE = R + 'js/world-norchorthal-k2.js'; globalThis.window = globalThis;
for (const f of ['world-norchorthal', 'world-norchorthal-k2', 'world-scale', 'world-gen']) vm.runInThisContext(fs.readFileSync(R + 'js/' + f + '.js', 'utf8'));
const J = JSON.parse(fs.readFileSync(R + 'data/world-r20/lands.json')), raw = execFileSync('python3', ['-c', 'from PIL import Image;import sys;sys.stdout.buffer.write(Image.open(sys.argv[1]).convert("L").tobytes())', R + 'data/world-r20/lands.webp'], { maxBuffer: 1e8 }), L = { w: J.w, h: J.h };
J.tiles.forEach((n, i) => { const v = L[n] = new Float32Array(J.w * J.h), ox = (i % J.across) * J.w, oy = Math.floor(i / J.across) * J.h; for (let y = 0; y < J.h; y++) for (let x = 0; x < J.w; x++) v[y * J.w + x] = raw[(oy + y) * J.w * J.across + ox + x] / 255 });
const G = WorldGen, w = G.generate(1, { lands: false }), LET = { grass: 'g', forest: 'f', hills: 'h', snow: 'n', highland: 'H', ash: 'a', swamp: 's' }, changed = repaint(w, G, L, { x0: -20, z0: -20, s: .5 }), at = new Map(changed.map(q => [q.t, LET[q.to]]));
if ([...at.values()].some(l => !l)) throw Error('a ground without a letter');
const rows = f => Array.from({ length: w.rows }, (_, r) => Array.from({ length: w.cols }, (_, c) => f(w.tiles[c + ',' + r])).join(''));
const K = { ...NORCHORTAL_K2, lands: { land: rows(t => at.get(t) || '.'), river: rows(t => t.river ? '1' : '0') } }, src = fs.readFileSync(FILE, 'utf8');
fs.writeFileSync(FILE, src.slice(0, src.indexOf('window.NORCHORTAL_K2=')) + 'window.NORCHORTAL_K2=' + JSON.stringify(K) + ';\n'); console.log(changed.length + ' hexes on new ground');
