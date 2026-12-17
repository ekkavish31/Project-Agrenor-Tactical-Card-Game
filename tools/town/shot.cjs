// node shot.cjs <www folder> <seed> <out folder> [views JSON] [extra page query, e.g. town=deepcairn&season=winter]
// Renders tools/town/render.html (copied to <www>/r.html with towngen.js) in headless Chromium and writes
// one PNG per view plus layout-<seed>.json. Default views: overview from 4 directions + a close look at the plaza.
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const [root, seed = '1', out = '.', vj, qs = ''] = process.argv.slice(2);
const views = vj && vj !== '-' ? JSON.parse(vj) : [
  { name: 'overview-yaw0', yaw: 0 }, { name: 'overview-yaw90', yaw: 90 }, { name: 'overview-yaw180', yaw: 180 }, { name: 'overview-yaw270', yaw: 270 },
  { name: 'plaza-yaw0', yaw: 0, ppu: 30 }, { name: 'plaza-yaw180', yaw: 180, ppu: 30 },
  { name: 'houses-yaw0', yaw: 0, ppu: 42, focus: 'home' }, { name: 'houses-yaw90', yaw: 90, ppu: 42, focus: 'home' },
];
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' };
const s = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1536, height: 1024 } });
  p.on('console', m => console.log('console', m.text())); p.on('pageerror', e => console.log('err', e.message));
  await p.goto(`http://localhost:${s.address().port}/r.html?seed=${seed}&pr=2${qs ? '&' + qs : ''}`); await p.waitForFunction('window.DONE', null, { timeout: 600000 });
  fs.mkdirSync(out, { recursive: true });
  const L = await p.evaluate('window.LAYOUT'); fs.writeFileSync(path.join(out, `layout-${seed}.json`), JSON.stringify(L));
  fs.writeFileSync(path.join(out, 'info.json'), JSON.stringify(await p.evaluate('window.INFO')));
  console.log('placed', JSON.stringify(L.stats), 'props', L.props.length, 'trees', L.trees.length, 'roads', L.roads.length);
  for (const v of views) {
    if (v.focus) { const b = v.focus === 'home' ? L.buildings.filter(b => ['villager', 'mira', 'house'].includes(b.kind))[3] : L.buildings.find(b => b.kind === v.focus); if (b) { v.cx = b.x; v.cz = b.z } }
    const t = Date.now(), d = await p.evaluate(v => window.shot(v), v);
    fs.writeFileSync(path.join(out, `${qs ? qs.replace(/[^a-z0-9]+/gi, '-') + '-' : ''}seed${seed}-${v.name}.png`), Buffer.from(d.split(',')[1], 'base64')); console.log(v.name, Date.now() - t, 'ms');
  }
  await b.close(); s.close();
});
