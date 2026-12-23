/* node tools/test-door-glow.cjs · v98.1563 · 2D village: the mouse over a building draws no outline and opens no place card; the light at its entrance brightens instead.
   The same rule on the 3D page is checked in its source (the 3D town is too heavy for this suite; played by tools/e2e-village-3d.cjs). */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), ROOT = path.join(__dirname, '..');
let fails = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) fails++ };
const src = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
for (const f of ['village-3d.html', 'village-town.html', 'js/town-ux.js', 'js/town-menu.js', 'js/town3d/hud3d.js', 'css/ivory-ui.css']) ok(!/townPreview/.test(src(f)), f + ': no place card');
ok(/makeDoorGlow\(THREE, S, PLACES/.test(src('village-3d.html')) && /DOORS\?\.update\(/.test(src('village-3d.html')), 'village-3d.html: lights at the doors, updated every frame');
{ const g = src('js/door-glow.js'); ok(!/pow\(/.test(g.slice(g.indexOf('vec4 doorGlow'), g.indexOf('const IDLE')).replace(/\/\/.*/g, '')), 'the shared GLSL has no pow() (undefined for negative numbers)') }
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
(async () => {
  await new Promise(r => server.listen(0, r));
  const { chromium } = require('playwright'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), er = []; p.on('pageerror', e => er.push(e.message));
  await p.goto(`http://localhost:${server.address().port}/village-town.html?view=2d`); await p.waitForFunction(() => window.__townDrawnAt, null, { timeout: 120000 });
  await p.waitForFunction(() => document.elementFromPoint(640, 700) === cv, null, { timeout: 60000 });   // the loading cover is gone (the camera tours the map behind it)
  await p.evaluate(() => {   // stand a few steps from the inn, its entrance on the screen; record what is stamped
    window.__st = new Map(); const s = DoorGlow.stamp; DoorGlow.stamp = (g, x, y, on, du, dv) => { __st.set(Math.round(x) + ',' + Math.round(y), on); s(g, x, y, on, du, dv) };
    const o = locations.find(o => o.id === 'inn'), d = TownUX.entryPoint(o), n = TownUX.wayIn(o), q = project(d.u - n.du * .2, d.v - n.dv * .2);   // the light lies a fifth of a cell in front of the door
    hero.u = d.u + 5; hero.v = d.v + 5; focusHero();
    window.__at = () => { const k = scale * zoom; return { x: (q.x - WORLD_W / 2) * k + W / 2 + pan.x, y: (q.y - WORLD_H / 2) * k + H / 2 + pan.y, key: Math.round(q.x) + ',' + Math.round(q.y) } } });
  await p.mouse.move(640, 700); await p.waitForTimeout(2500); const at = await p.evaluate(() => __at());   // the camera has settled
  const state = () => p.evaluate(key => ({ on: __st.get(key), hovered, outlined: locations.filter(o => TownUX.art(o)?.im._townHovered).length, card: !!document.getElementById('townPreview') }), at.key);
  const a = await state();
  await p.mouse.move(at.x, at.y); await p.waitForFunction(k => __st.get(k) === 1, at.key, { timeout: 20000 }).catch(() => { }); const c = await state();
  ok(a.on === 0, 'the inn door has its light, soft, before pointing: ' + JSON.stringify(a));
  ok(c.hovered === 'inn' && c.on === 1, 'pointing at the inn brightens it: ' + JSON.stringify(c));
  ok(!c.outlined && !c.card, 'no outline on any building, no card');
  ok(!er.length, 'no page error ' + er.slice(0, 2).join(' | '));
  await b.close(); server.close(); process.exit(fails ? 1 : 0);
})();
