/* v98.1540 · the old 2D hero pictures (assets/tactics/hero_<dir>_*.webp + the dark-haired imported idles mvkgx1xj / mvkgz7yh) were deleted
   (owner 21 Dec 2026: "ลบภาพ 2d สำรอง" — they kept showing up instead of the semi-SD walk the game uses). Fails if any game script / page / data names them again. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), RX = /hero_(se|sw|ne|nw)_[a-z0-9_-]*\.webp|mvkgx1xj|mvkgz7yh/;
const files = [...fs.readdirSync(ROOT).filter(f => f.endsWith('.html')), ...fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f), ...fs.readdirSync(path.join(ROOT, 'data')).filter(f => /\.(js|json)$/.test(f)).map(f => 'data/' + f)];
let bad = 0;
for (const f of files) { const s = fs.readFileSync(path.join(ROOT, f), 'utf8'), m = s.match(RX); if (m) { bad++; console.log('✗ ' + f + ' names old hero art: ' + m[0]) } }
if (bad) process.exit(1);
console.log('no old 2D hero art named in ' + files.length + ' files');
