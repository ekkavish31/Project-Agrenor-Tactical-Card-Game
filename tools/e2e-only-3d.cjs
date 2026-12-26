/* node tools/e2e-only-3d.cjs [--shots <dir>] [--only town|lost|place|fight|slow|webgl|game]      (parts can run side by side)
   v98.1595 · 3D of the latest version only (user, 24 Dec 2026). The browser says it is a player's (navigator.webdriver = false) and has the old setting '2d' saved.
     town    first tries of many files fail → the town still comes up in 3D, with the clay models, never through the 2D page
     lost    a model that is not there → the message, on the 3D page; the older model is not asked for
     place   the same for the inside of a place, with a way back to the town
     fight   a fight opens on its 3D field without asking for it (?look= is not given), also when a file is lost: the message, also with the old ?look=2d in the address
     slow    a fight whose files take 16 s waits behind its cover (it used to open in 2D after 12 s)
     webgl   a browser without WebGL 2 → the message in the town, in a place and in a fight
     game    in the real game: a place that fails lifts the cover, "กลับหมู่บ้าน" leads back, the next visit loads it anew
   Software WebGL. Not in tools/run-tests.sh. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SAVE = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/saves/v98.1413-late.json'), 'utf8'));
const arg = n => (i => i > 0 ? process.argv[i + 1] : null)(process.argv.indexOf(n)), SHOTS = arg('--shots'), ONLY = arg('--only');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let fails = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) fails++; return c };
const until = async (f, s) => { for (const t = Date.now(); Date.now() - t < s * 1000;) { try { const v = await f(); if (v) return v } catch (e) { } await new Promise(r => setTimeout(r, 500)) } return null };
const CLAY = /3d-clay2\/building-shop-fv\.clay\.gz/, FIGHT = 'battle-field.html?battle=1&embed=1&cine=0&seed=4102&r=5&biome=grass&hhp=60&hmax=60';

(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async (o = {}) => {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); p.setDefaultTimeout(120000); p.got = []; p.on('request', q => p.got.push(q.url())); p.on('pageerror', e => console.log('  page error: ' + e.message.slice(0, 200)));
    await p.goto(BASE + 'tools/fixtures/saves/v98.1413-late.json'); await p.evaluate(kv => { for (const [a, v] of Object.entries(kv)) localStorage.setItem(a, v) }, { ...SAVE.keys, 'fernvale-view-v1': '2d', 'fernvale-art-v1': 'classic' });
    await p.addInitScript(noGl => { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); addEventListener('message', e => { if (e.data?.type === 'agrenor-battle-ready') window.__ready = 1 });
      if (noGl) { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a) } } }, !!o.noGl); return p };
  const shot = async (p, n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: `${SHOTS}/${n}.jpg`, type: 'jpeg', quality: 88, timeout: 60000 }) } };
  const failed = f => f.evaluate(() => document.getElementById('only3dFail')?.querySelector('h2').textContent), no2d = p => !p.got.some(u => /village-town\.html\?.*view=2d/.test(u));
  const PARTS = {
    async town() {
      const p = await open(), hit = new Map(); let n = 0;
      await p.route(/assets\/village-town\/.*\.(gz|webp|json)/, r => { const u = r.request().url(), k = hit.get(u) || 0; hit.set(u, k + 1); return !k && n++ % 5 === 0 ? (n % 2 ? r.abort() : r.fulfill({ status: 503 })) : r.continue() });
      await p.goto(BASE + 'village-town.html?view=2d&q=low'); ok(!!await until(() => p.evaluate(() => !!window.__townDrawnAt), 170), 'town: comes up although every fifth file failed at first');
      ok(/village-3d\.html/.test(p.url()) && !p.got.some(u => /village-place/.test(u)), 'town: 3D, whatever the old setting and ?view=2d say'); ok(p.got.some(u => CLAY.test(u)) && !p.got.some(u => /3d-r18\/building-shop-fv\.glb/.test(u)), 'town: the newest models, also on the low setting and with the old "classic" setting');
      ok(await p.evaluate(() => !document.getElementById('view2d')), 'town: no button to 2D'); await shot(p, 'town');
    },
    async lost() {
      const p = await open(); await p.route(CLAY, r => r.fulfill({ status: 404 })); await p.goto(BASE + 'village-town.html?q=low');
      const t = await until(() => failed(p), 120); ok(!!t, 'lost: the message is shown · ' + t); ok(/village-3d\.html/.test(p.url()) && no2d(p) && !p.got.some(u => /3d-r18\/building-shop-fv\.glb/.test(u)), 'lost: no 2D page, no older model'); await shot(p, 'lost');
      await p.unroute(CLAY); p.got.length = 0; await p.click('#only3dFail .main'); ok(!!await until(() => p.got.some(u => CLAY.test(u)), 60), 'lost: "ลองใหม่" loads again');
    },
    async place() {
      const p = await open(); await p.route(/inside-r20\/inside-equipment/, r => r.fulfill({ status: 404 })); await p.goto(BASE + 'village-place.html?place=market&view=2d');
      ok(!!await until(() => failed(p), 120), 'place: the message is shown'); ok(await p.evaluate(() => !!window.Place3D && !document.querySelector('#only3dFail .out').hidden), 'place: the 2D map did not come back, there is a way out'); await shot(p, 'place');
    },
    async fight() {
      const p = await open(); await p.goto(BASE + FIGHT); ok(!!await until(() => p.evaluate(() => window.__ready), 170), 'fight: opens'); ok(await p.evaluate(() => !!FieldR18.ready && !!FieldLive.on), 'fight: on the 3D field, asked for by nobody'); await shot(p, 'fight');
      const q = await open(); await q.route(/3d-(clay2|r18)\/.*\.gz/, r => r.fulfill({ status: 404 })); await q.goto(BASE + FIGHT + '&look=2d'); ok(!!await until(() => failed(q), 120), 'fight: a lost file is told'); ok(await q.evaluate(() => !FieldR18.settled), 'fight: it did not open without its place');
    },
    async slow() {
      const p = await open(), t0 = Date.now(); await p.route(/3d-(clay2|r18)\/.*\.gz/, async r => { const left = 16000 - (Date.now() - t0); if (left > 0) await new Promise(k => setTimeout(k, left)); await r.continue().catch(() => { }) });
      await p.goto(BASE + FIGHT); await until(() => Date.now() - t0 > 14500, 20); ok(await p.evaluate(() => !window.__ready && !document.getElementById('only3dFail')), 'slow: after 14 s the fight still waits'); await shot(p, 'slow');
      ok(!!await until(() => p.evaluate(() => window.__ready && FieldLive.on), 170), 'slow: then it opens in 3D');
    },
    async webgl() {
      for (const [n, u] of [['town', 'village-town.html'], ['place', 'village-place.html?place=forge'], ['fight', FIGHT]]) { const p = await open({ noGl: true }); await p.goto(BASE + u); const t = await until(() => failed(p), 40); ok(/เปิดภาพ 3D ไม่ได้/.test(t || ''), `webgl: ${n} says that 3D cannot be drawn`); if (n === 'town') await shot(p, 'webgl') }
    },
    async game() {
      const p = await open(), BAD = /inside-r20\/inside-/; await p.route(BAD, r => r.fulfill({ status: 404 })); await p.goto(BASE + 'index.html?skipTitle=1');
      const town = () => p.frames().find(f => /village-3d\.html/.test(f.url())), room = () => p.frames().find(f => /village-place\.html/.test(f.url()));
      if (!ok(!!await until(() => town().evaluate(() => !!window.__townDrawnAt), 170), 'game: the town is up')) return;
      const enter = async () => { await town().evaluate(() => { V3D.lite(true); const P = V3D.PLACES.find(P => P.key === 'forge'); V3D.H.x = P.stand[0]; V3D.H.z = P.stand[1]; V3D.askEntry(P) }); await until(() => town().evaluate(() => { const y = document.getElementById('entryYes'); y?.click(); return !!y }), 5) };
      await enter(); ok(!!await until(() => failed(room()), 120), 'game: the forge says it cannot be loaded');
      ok(!!await until(() => p.evaluate(() => !document.body.classList.contains('scene-loading')), 10), 'game: the cover is lifted'); await shot(p, 'game');
      await p.unroute(BAD); await room().evaluate(() => document.querySelector('#only3dFail .out').click()); ok(!!await until(() => p.evaluate(() => document.querySelectorAll('#villageTownLayer iframe')[1].hidden), 20), 'game: back in the town');
      await enter(); ok(!!await until(() => room().evaluate(() => !!window.Place3D?.room), 120), 'game: the next visit loads the forge anew, in 3D');
    },
  };
  await Promise.all(Object.entries(PARTS).filter(([k]) => !ONLY || k === ONLY).map(([k, f]) => f().catch(e => ok(false, k + ': ' + e.message.slice(0, 300)))));
  await b.close(); server.close(); console.log(fails ? fails + ' FAILED' : 'e2e-only-3d: all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
