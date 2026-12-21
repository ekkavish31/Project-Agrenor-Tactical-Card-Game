// node build.cjs → index.html (inlines data.json, paint.json, tex.json and tile.json into world-map-3d.src.html)
// the four json files are kept in the project files (world-map-3d/sources-v5.2/), not in the repo
const fs = require('fs'), path = require('path'), D = __dirname;
const src = fs.readFileSync(path.join(D, 'world-map-3d.src.html'), 'utf8');
const rd = f => fs.readFileSync(path.join(D, f), 'utf8');
fs.writeFileSync(path.join(D, 'index.html'), src.replace('/*DATA*/', () => rd('data.json')).replace('/*PAINT*/', () => rd('paint.json')).replace('/*TEX*/', () => rd('tex.json')).replace('/*TILE*/', () => rd('tile.json')));
