// node build.cjs [folder with the json files] → index.html (inlines the six data files into world-map-3d.src.html)
// the json files are kept in the project files (world-map-3d/sources-v6.3/), not in the repo
const fs = require('fs'), path = require('path'), D = __dirname, IN = process.argv[2] || D;
let s = fs.readFileSync(path.join(D, 'world-map-3d.src.html'), 'utf8');
for (const [mark, file] of [['DATA', 'data'], ['PAINT', 'paint'], ['TEX', 'tex'], ['TILE', 'tile'], ['NORTH', 'north'], ['SKIN', 'skin']]) s = s.replace('/*' + mark + '*/', () => fs.readFileSync(path.join(IN, file + '.json'), 'utf8'));
fs.writeFileSync(path.join(D, 'index.html'), s);
