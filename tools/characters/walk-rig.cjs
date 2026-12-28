/* v98.1733 · see how a walk made by js/walk-rig.js looks: one row per person, the standing picture first, then every second picture of the step cycle. Use it after a change in js/walk-rig-data.js.
   node tools/characters/walk-rig.cjs <out.png> <id-sw|id-ne,...> [zoom = 1]     e.g. gus-sw,cook-ne   (a body of js/town-folk-kit.js is found by its own name; the person with the same name: npc:gus-sw) */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), ROOT = path.join(__dirname, '../..'), [, , out, list, zoom = '1'] = process.argv;
if (!out || !list) { console.log('node tools/characters/walk-rig.cjs <out.png> <id-sw,id-ne,...> [zoom]'); process.exit(1) }
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (q.url === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<body>') } if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
(async () => {
  await new Promise(r => server.listen(0, r)); const b = await chromium.launch(), p = await b.newPage(); await p.goto('http://localhost:' + server.address().port + '/');
  for (const f of ['char-size', 'asset-manifest-play', 'town-folk-kit-data', 'town-folk-kit', 'town-folk', 'walk-rig-data', 'walk-rig', 'villager-draw']) await p.addScriptTag({ url: '/js/' + f + '.js' });
  const url = await p.evaluate(async ([list, Z]) => {
    const W = 180 * Z, H = 300 * Z, c = document.createElement('canvas'); c.width = 9 * W; c.height = list.length * H; const g = c.getContext('2d'); g.fillStyle = '#8a9a72'; g.fillRect(0, 0, c.width, c.height);
    for (const [j, name] of list.entries()) {
      const [, npc, id, d] = /^(npc:)?(.+)-(sw|ne)$/.exec(name), look = !npc && TownFolk.LOOKS.find(l => l.recipe.body === id), sprite = look ? look.id : id, rig = WalkRig.of(sprite, d, look?.recipe); if (!rig) throw Error('no rig for ' + name);
      let im = null; for (let t = 0; t < 100 && !(im = VillagerDraw.sprites(sprite)[d + '-stand'])?.naturalWidth; t++) await new Promise(r => setTimeout(r, 100));
      for (let i = 0; i < 9; i++) g.drawImage(i ? WalkRig.view(im, rig, d, (i - 1) * 2).im : im, 102, 80, 180, 300, i * W, j * H, W, H);
    }
    return c.toDataURL();
  }, [list.split(','), +zoom]);
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await b.close(); server.close(); console.log(out);
})().catch(e => { console.error(e.message); process.exit(1) });
