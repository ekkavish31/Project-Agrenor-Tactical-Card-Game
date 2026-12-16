#!/usr/bin/env node
/* v98.1487 · render the hero's house model with the village camera (and export it).
   node tools/models/shot-house.cjs <outdir> ["query"]      needs Playwright + three (THREE_DIR = folder with node_modules/three, default /tmp/glb)
   writes <outdir>/house.png (+ hero-house.glb and site.json when the query has glb=1) and prints the camera record. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const out = path.resolve(process.argv[2] || '/tmp/hero-house'), q = process.argv[3] || '';
const three = path.join(process.env.THREE_DIR || '/tmp/glb', 'node_modules/three');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };
const file = u => u.startsWith('/three/') ? path.join(three, u.slice(7)) : path.join(__dirname, u === '/' ? 'hero-house.html' : u);
fs.mkdirSync(out, { recursive: true });
const s = http.createServer((rq, r) => { const f = file(decodeURIComponent(rq.url.split('?')[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1600, height: 1300 } });
  p.on('pageerror', e => console.log('err', e.message)); p.on('console', m => m.type() === 'error' && console.log('console', m.text()));
  await p.goto(`http://localhost:${s.address().port}/hero-house.html?${q}`); await p.waitForFunction('window.DONE', null, { timeout: 600000 });
  const info = await p.evaluate('window.INFO'); console.log(JSON.stringify({ ...info, site: undefined }));
  const d = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/png')); fs.writeFileSync(path.join(out, 'house.png'), Buffer.from(d.split(',')[1], 'base64'));
  if (/glb=1/.test(q)) { fs.writeFileSync(path.join(out, 'hero-house.glb'), Buffer.from(await p.evaluate('window.GLB'), 'base64')); fs.writeFileSync(path.join(out, 'site.json'), JSON.stringify({ ...info.site, cam: info.cam }, null, 1)) }
  await b.close(); s.close();
});
