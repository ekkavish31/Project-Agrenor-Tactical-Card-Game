/* node tools/test-building-3d.cjs   (v98.1477 · 3D buildings in the map editor · js/building-3d.js)
     1 camera math: the main door sits on the anchor pixel · ground is 2:1 · cells() = tools/hotel-v5-collision.cjs for the same mapping
     2 in the editor (village-town.html?edit=1 · needs a server on :8810 and assets/):
       a 🟥 "กรอบแดงตามโมเดล" on the inn makes exactly the red frame the layout ships (the Hotel V5 boxes)
       b with "follow the model" on, turning the facing rebuilds the frame; turning back gives the shipped frame again
       c ↻ render the Hotel V5 .glb turned 90° in WebGL, use it (push mocked): new picture registered with its model,
         every model wall is blocked and the ground in front of the turned main door is walkable
   Add --no-render to skip 2c (it loads the 25 MB model). Exit code 1 on any failure. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let bad = 0; const fail = m => { bad++; console.log('✗ ' + m) }, pass = m => console.log('✓ ' + m);
const B3 = require('../js/building-3d.js');
const SITE = path.join(ROOT, 'assets/village-town/hotel-v5/site.json');
if (!fs.existsSync(SITE)) { console.log('✗ assets/ missing — run node tools/fetch-assets.cjs'); process.exit(1) }
const site = JSON.parse(fs.readFileSync(SITE, 'utf8'));

/* 1 · math */
{
 const cam = B3.BUILTIN.inn.cam, [x, y] = B3.siteToImage(cam, -0.65, -7.62);
 Math.abs(x - cam.ax * cam.W) < 1e-6 && Math.abs(y - cam.ay * cam.H) < 1e-6 ? pass('main door on the anchor pixel') : fail('door at ' + x + ',' + y);
 const a = B3.siteToImage(cam, 0, 0), b = B3.siteToImage(cam, 1, 0);
 Math.abs(Math.abs((b[0] - a[0]) / (b[1] - a[1])) - 2) < 1e-9 ? pass('ground drawn 2:1') : fail('ground slope ' + (b[0] - a[0]) / (b[1] - a[1]));
 const turned = { ...cam, yaw: Math.PI / 2 }, d = B3.turn(Math.PI / 2, -0.65, 7.62); turned.fx = d[0]; turned.fz = d[1];
 const t = B3.siteToImage(turned, -0.65, -7.62);
 Math.abs(t[0] - cam.ax * cam.W) < 1e-6 && Math.abs(t[1] - cam.ay * cam.H) < 1e-6 ? pass('turned door still on the anchor') : fail('turned door ' + t);
 const H5 = require('./hotel-v5-collision.cjs'), A = B3.fromPoints((u, v) => { const c = H5.toCell(u, v); return [c.u, c.v] });
 const mine = B3.cells(site, A), theirs = H5.cells(site);
 JSON.stringify(mine.map(String).sort()) === JSON.stringify(theirs.map(String).sort()) ? pass('cells() = hotel-v5-collision.cjs (' + mine.length + ')') : fail('cells() differs: ' + mine.length + ' vs ' + theirs.length);
 const inv = B3.invert(A), back = B3.apply(inv, ...B3.apply(A, 3, -2));
 Math.hypot(back[0] - 3, back[1] + 2) < 1e-9 ? pass('affine inverse') : fail('inverse ' + back);
}

/* 2 · editor */
(async () => {
 let chromium; try { ({ chromium } = require('playwright')) } catch (e) { console.log('✗ playwright missing'); process.exit(1) }
 const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 try {
  const p = await b.newPage({ viewport: { width: 1500, height: 950 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8810/village-town.html?edit=1', { waitUntil: 'load', timeout: 120000 });
  await p.waitForFunction(() => window.VillageAssetEdit && window.Building3D && document.images.length, null, { timeout: 60000 });
  await p.waitForTimeout(4000);
  await p.evaluate(async () => {
   window.__pushed = []; GitHubPush.config = () => ({ token: 'test' });
   GitHubPush.commit = async (m, f) => { const fs = await f(); window.__pushed.push(...fs.map(x => x.path)); return 'test000' };
   VillageAssetEdit.enter('inn'); await new Promise(r => setTimeout(r, 800));
  });
  const same = () => p.evaluate(() => { const z = VillageAssetEdit.detail.ov('bld:inn').zb || [], L = VillageDefaultLayout.assets.buildings.inn.zb; const A = new Set(z.map(String)), B = new Set(L.map(String)); return { n: z.length, diff: [...A].filter(x => !B.has(x)).length + [...B].filter(x => !A.has(x)).length } });
  if (!(await p.$('#m3dRed'))) fail('no 🧊 section in the inn building tab');
  await p.click('#m3dRed'); await p.waitForTimeout(600);
  let s = await same(); s.diff === 0 && s.n === 661 ? pass('🟥 from model = shipped inn red frame (661)') : fail('red frame from model differs: ' + JSON.stringify(s));
  await p.click('#bFacing'); await p.waitForTimeout(1500);
  s = await same(); s.diff > 0 ? pass('facing SE → frame rebuilt (' + s.n + ' cells)') : fail('frame did not follow the facing');
  await p.click('#bFacing'); await p.waitForTimeout(1500);
  s = await same(); s.diff === 0 ? pass('facing back → shipped frame again') : fail('facing back differs ' + JSON.stringify(s));
  if (!process.argv.includes('--no-render')) {
   await p.click('#m3dTurn'); await p.click('[data-yaw="90"]'); await p.click('#m3dGo');
   await p.waitForFunction(() => /ภาพ \d|✗/.test(document.querySelector('#m3dMsg').textContent), null, { timeout: 280000 });
   await p.click('#m3dUse');
   await p.waitForFunction(() => /✓|✗/.test(document.querySelector('#m3dMsg').textContent), null, { timeout: 60000 });
   const r = await p.evaluate(async () => {
    const msg = document.querySelector('#m3dMsg').textContent, t = VillageAssetEdit.detail.ov('bld:inn'), site = await Building3D.loadSite('assets/village-town/hotel-v5/site.json');
    const rec = TownUX.snapshot?.()?.assets?.assets?.find(a => a.id === 'inn-90'), o = locations.find(x => x.id === 'inn'), c = center(o);
    /* site metres → world cells through the same matrix the editor used */
    const d = (() => { let hit = null; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage = function (...a) { if (!hit) { const n = a.length; hit = { m: g.getTransform(), x: a[n - 4], y: a[n - 3], w: a[n - 2], h: a[n - 1] } } }; try { building(o) } finally { delete g.drawImage; g.restore() } return hit })();
    const A = Building3D.siteToLocal(rec.m3d.cam, d, c), at = (x, y) => { const [u, v] = Building3D.apply(A, x, y); return VillageAssetEdit.blockedAt(u + c.u, v + c.v) };
    const walls = site.blocks.filter(b => b.role === 'wall');
    return { msg, art: t.art, z3d: t.z3d, pushed: window.__pushed, rec: !!rec?.m3d, yaw: rec?.m3d?.cam?.yaw, walls: walls.map(w => at(w.x, w.y)), front: [at(-0.65, -9.6), at(-0.65, -10.4)] };
   });
   /^✓/.test(r.msg) ? pass('rendered 90° and used') : fail('render/use: ' + r.msg);
   r.art === 'inn-90' && r.rec && Math.abs(r.yaw - Math.PI / 2) < 1e-6 ? pass('picture inn-90 registered with its model (yaw 90°)') : fail('registration ' + JSON.stringify(r).slice(0, 300));
   r.pushed.length === 1 && /models\/inn\/inn-90\.webp$/.test(r.pushed[0]) ? pass('pushed only the new picture (model + boxes already in assets)') : fail('pushed ' + r.pushed);
   r.walls.every(Boolean) ? pass('turned model: every wall blocked') : fail('turned walls blocked ' + r.walls);
   r.front.every(x => !x) ? pass('turned model: ground in front of the main door walkable') : fail('front of door blocked ' + r.front);
  }
  errs.length ? fail('page errors: ' + errs.slice(0, 3).join(' | ')) : pass('no page errors');
 } finally { await b.close() }
 console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message); process.exit(1) });
