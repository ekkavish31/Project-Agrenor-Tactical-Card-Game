/* node tools/test-hotel-v5-collision.cjs   (v98.1475)
   Fernvale hotel (`inn`) walls follow the Hotel V5 model, not the old picture's hand-painted red frame:
     1 the layout's inn red frame is exactly what tools/hotel-v5-collision.cjs makes from hotel-v5/site.json
     2 in the real village: inside every model wall = blocked · the front stairs, both porch decks' open strip and the
       ground just outside the back / side walls = walkable · the inn's door is free and the hero can walk to it from the spawn
   Exit code 1 on any failure. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'); let bad = 0; const fail = m => { bad++; console.log('✗ ' + m) }, pass = m => console.log('✓ ' + m);
const SITE = path.join(ROOT, 'assets/village-town/hotel-v5/site.json');
if (!fs.existsSync(SITE)) { console.log('✗ assets/ missing — run node tools/fetch-assets.cjs'); process.exit(1) }
try { execFileSync('node', [path.join(__dirname, 'hotel-v5-collision.cjs'), '--check'], { stdio: 'pipe' }); pass('inn red frame = Hotel V5 model boxes') }
catch (e) { fail('inn red frame is not the one tools/hotel-v5-collision.cjs makes (run it)') }

const { toCell } = require('./hotel-v5-collision.cjs'), site = JSON.parse(fs.readFileSync(SITE, 'utf8'));
const walls = site.blocks.filter(b => b.role === 'wall');
/* site metres: [u, v, expect blocked, label] */
const probes = [
  ...walls.map((b, i) => [b.x, b.y, true, 'inside wall ' + (i + 1)]),
  ...walls.map((b, i) => [b.x + b.w / 2 - .4, b.y + b.d / 2 - .4, true, 'inside corner of wall ' + (i + 1)]),
  [-0.65, -8.5, false, 'front stairs'],
  [-0.65, -9.6, false, 'in front of the stairs'],
  [5.3, -2.1, false, 'right porch deck, front strip'],
  [-7.7, -7.1, false, 'left porch deck, front strip'],
  [-0.65, 5.145 + 1.0, false, 'behind the main wing'],
  [-11.584 - 1.0, -1.34, false, 'outside the left wing'],
  [10.98 + 1.0, 3.7, false, 'outside the right wing'],
  [6.51, 6.765 + 1.0, false, 'behind the right wing'],
];

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0]); const f = path.join(ROOT, p === '/' ? 'index.html' : p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
(async () => {
  await new Promise(r => srv.listen(0, r));
  const { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  try {
    await p.goto('http://localhost:' + srv.address().port + '/village-town.html'); await p.waitForTimeout(8000);
    const pts = probes.map(([u, v, want, label]) => ({ ...toCell(u, v), want, label }));
    const r = await p.evaluate(pts => {
      const o = locations.find(x => x.id === 'inn'), c = center(o), d = door(o);
      return { door: { free: !blockedFree(d.u, d.v), path: findPath(hero, d).length },
        res: pts.map(q => ({ label: q.label, want: q.want, got: !!blockedFree(c.u + q.u, c.v + q.v) })) };
    }, pts);
    for (const q of r.res) (q.got === q.want ? pass : fail)(q.label + ' → ' + (q.got ? 'blocked' : 'walkable'));
    (r.door.free ? pass : fail)('inn door spot is walkable');
    (r.door.path ? pass : fail)('hero can walk from the spawn to the inn door (' + r.door.path + ' points)');
  } catch (e) { fail('browser: ' + e.message) }
  await b.close(); srv.close();
  console.log(bad ? bad + ' failed' : 'PASS hotel V5 collision'); process.exit(bad ? 1 : 0);
})();
