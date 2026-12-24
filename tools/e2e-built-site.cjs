/* node tools/build-site.cjs && node tools/e2e-built-site.cjs [--only visit|deploy|stale|slow|cut|lost|offline|place|fight|game] [--place market,forge,…] [--shots <dir>]      (parts can run side by side)
   24 Dec 2026 · plays the BUILT site (_site/, with the fingerprints of the 3D files) with its service worker on, as a player's browser gets it from Cloudflare. The other
   e2e tests use localhost, where the game takes the service worker off. The server here answers as agrenor.localhost (a browser trusts it, the game does not take it for a developer's machine) with the rules of _headers and ETags; faults are made
   in the server, because the browser's own request interception does not see what the service worker asks.
     visit    first visit: every 3D file is asked for with its fingerprint, none is missing · second visit: the pictures come from the worker, no 3D file is sent again
     deploy   a new version is put up (one 3D picture and one model changed): the next visit shows both, the worker drops the older picture, the rest is not sent again
     stale    the server answers one new address with other bytes (a version half way up): the worker does not keep them
     slow     every 3D file waits 3 s before it is sent, at most 12 at a time: the town waits and comes up
     cut      every fifth 3D file breaks off half way or answers 503 the first time: the town comes up, nothing broken stays in the worker's store
     lost     a model, then a picture, that is not there: the message; when it is back "ลองใหม่" brings the town
     offline  the line drops while the town loads, and comes back: the town goes on
     place · fight · game   the insides of the places, a fight and the game itself open from the built site
   Software WebGL. Not in tools/run-tests.sh. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), crypto = require('crypto'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SITE = path.join(ROOT, '_site'), SAVE = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/saves/v98.1413-late.json'), 'utf8'));
const arg = n => (i => i > 0 ? process.argv[i + 1] : null)(process.argv.indexOf(n)), SHOTS = arg('--shots'), ONLY = arg('--only');
if (!fs.existsSync(path.join(SITE, 'index.html'))) { console.error('no _site/: run node tools/build-site.cjs first'); process.exit(2) }
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const LINE = /const VERSIONS = (\{.*?\});/, F3 = 'js/town3d/fetch3d.js', PRINTS = JSON.parse((fs.readFileSync(path.join(SITE, F3), 'utf8').match(LINE) || [])[1] || 'null');
if (!PRINTS) { console.error('_site/ has no fingerprints'); process.exit(2) }
let fails = 0; const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, s) => { for (const t = Date.now(); Date.now() - t < s * 1000;) { try { const v = await f(); if (v) return v } catch (e) { } await wait(500) } return null };
const is3d = f => f in PRINTS, PIC = /\.(webp|png|jpe?g)$/;

/** one site per part, so that faults and changed files do not meet */
async function site() {
  const S = { log: [], swap: new Map(), fault: null, down: false, etag: new Map() };
  const server = http.createServer(async (q, r) => {
    const u = new URL(q.url, 'http://x'), f = decodeURIComponent(u.pathname).slice(1) || 'index.html', full = path.join(SITE, f), rec = { f, v: u.searchParams.get('v'), status: 0, bytes: 0, at: Date.now() };
    if (S.down) return q.socket.destroy(); S.log.push(rec);
    if (!full.startsWith(SITE) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) { rec.status = 404; r.writeHead(404); return r.end() }
    const body = S.swap.get(f) || fs.readFileSync(full), etag = '"' + crypto.createHash('md5').update(body).digest('hex') + '"';
    const head = { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', etag, 'cache-control': f.startsWith('assets/') ? 'public, max-age=600' : /\.html$|^sw\.js$|game-version\.js$/.test(f) ? 'no-cache' : 'public, max-age=0, must-revalidate' };
    const bad = S.fault && await S.fault(f, rec);
    if (S.down) return q.socket.destroy();
    if (bad === 'cut') { rec.status = -1; r.writeHead(200, { ...head, 'content-length': body.length }); r.write(body.subarray(0, body.length >> 1)); return setTimeout(() => q.socket.destroy(), 50) }
    if (bad) { rec.status = bad; r.writeHead(bad); return r.end() }
    if (q.headers['if-none-match'] === etag) { rec.status = 304; r.writeHead(304, head); return r.end() }
    rec.status = 200; rec.bytes = body.length; r.writeHead(200, { ...head, 'content-length': body.length }); r.end(q.method === 'HEAD' ? undefined : body);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); S.base = 'http://agrenor.localhost:' + server.address().port + '/';
  /* a profile on the disk, as a player has: a private window keeps only a little in memory and would ask for every model again */
  S.open = async () => { const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'built-site-')), ctx = await chromium.launchPersistentContext(dir, { viewport: { width: 1280, height: 720 }, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server'] });
    await ctx.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); addEventListener('message', e => { if (e.data?.type === 'agrenor-battle-ready') window.__ready = 1 }) }); opened.push([ctx, dir]); return ctx };
  const opened = []; S.ctx = await S.open();
  await S.ctx.addInitScript(kv => { if (!localStorage.getItem('e2e-seeded')) { localStorage.setItem('e2e-seeded', 1); for (const [a, v] of Object.entries(kv)) localStorage.setItem(a, v) } }, { ...SAVE.keys, 'fernvale-view-v1': '2d', 'fernvale-art-v1': 'classic' });
  /* the version page registers the worker; wait for it, so that the visit that is looked at goes through it */
  S.worker = async p => { await p.goto(S.base + 'progress.html'); await p.evaluate(async () => { const v = await (await fetch('js/game-version.js')).text(); await navigator.serviceWorker.register('sw.js?v=' + encodeURIComponent(v.match(/v:'([^']+)'/)[1])); await navigator.serviceWorker.ready }); return until(() => p.evaluate(() => !!navigator.serviceWorker.controller), 15) };
  S.page = async () => { const p = await S.ctx.newPage(); p.setDefaultTimeout(120000); p.on('pageerror', e => console.log('  page error: ' + e.message.slice(0, 200))); return p };
  S.visit = async (p, url = 'village-town.html?q=low', s = 170) => { S.log.length = 0; const t = Date.now(); await p.goto(S.base + url); const up = await until(() => p.evaluate(() => !!window.__townDrawnAt), s); S.took = ((Date.now() - t) / 1000).toFixed(0); return !!up };
  S.of3d = () => S.log.filter(e => is3d(e.f)); S.sent = () => S.of3d().filter(e => e.status === 200);
  /** off the drawn town (drawing by the processor keeps a page busy for minutes) */
  S.rest = async p => { await wait(2000); await p.goto(S.base + 'progress.html') };
  S.store = p => p.evaluate(async () => { const c = await caches.open('agrenor-assets-perm'); return (await c.keys()).map(k => k.url) });
  /** pictures in the worker's store whose bytes are not those of the fingerprint in their address */
  S.wrong = p => p.evaluate(async () => { const c = await caches.open('agrenor-assets-perm'), bad = []; let n = 0; for (const k of await c.keys()) { const v = new URL(k.url).searchParams.get('v'); if (!/^[0-9a-f]{10}$/.test(v || '')) continue; n++; const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', await (await c.match(k)).arrayBuffer()))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 10); if (h !== v) bad.push(k.url) } return { n, bad } });
  S.close = async () => { for (const [c, dir] of opened) { await c.close(); fs.rmSync(dir, { recursive: true, force: true }) } server.closeAllConnections(); server.close() };
  return S;
}
const failed = p => p.evaluate(() => document.getElementById('only3dFail')?.querySelector('h2').textContent);

/** every 3D file that was asked for carries its fingerprint, and nothing asked for is missing on the site */
function own(S, ok, n) {
  const A = S.of3d(), plain = [...new Set(A.filter(e => e.v !== PRINTS[e.f]).map(e => e.f))], none = [...new Set(S.log.filter(e => e.status === 404).map(e => e.f))];
  ok(A.length && !plain.length, `${n}: every 3D file has its fingerprint · ${A.length} · without: ${plain.length} ${plain.slice(0, 5)}`); ok(!none.length, n + ': nothing is missing · ' + none.slice(0, 5));
}

const PARTS = {
  async visit(S, ok, shot) {
    const p = await S.page(); ok(await S.worker(p), 'the service worker runs the page');
    ok(await S.visit(p), 'first visit: the town is up · ' + S.took + ' s'); await shot(p, 'visit');
    const A = S.of3d(), plain = [...new Set(S.log.filter(e => /^assets\/(village-town\/(3d|inside-r|battle-r18|hotel-v5|guild-v1)|terrain\/ground\/)/.test(e.f) && e.v !== PRINTS[e.f]).map(e => e.f))], none = [...new Set(S.log.filter(e => e.status === 404).map(e => e.f))];
    ok(A.length > 50 && !plain.length, `every 3D file has its fingerprint · ${A.length} files, ${(A.reduce((n, e) => n + e.bytes, 0) / 1e6).toFixed(0)} MB · without: ${plain.length} ${plain.slice(0, 5)}`);
    ok(!none.length, 'nothing is missing on the site · ' + none.slice(0, 8)); ok(!S.log.some(e => /view=2d|village-place/.test(e.f)), 'no 2D page');
    await S.rest(p); const w = await S.wrong(p); ok(w.n > 10 && !w.bad.length, `worker store: ${w.n} pictures of 3D scenes, all true to their fingerprint`);
    ok(await S.visit(p), 'second visit: up · ' + S.took + ' s'); const again = S.sent(); ok(!again.length, `second visit: no 3D file sent again · ${again.length} · ${[...new Set(again.map(e => e.f))].slice(0, 4)}`);
  },
  async deploy(S, ok, shot) {
    const p = await S.page(); await S.worker(p); if (!ok(await S.visit(p), 'old version: the town is up')) return; await S.rest(p);
    const pic = S.of3d().find(e => PIC.test(e.f)).f, model = S.of3d().find(e => /\.gz$/.test(e.f)).f, now = {};
    /* the same picture and model with other bytes: a chunk that readers skip (webp) and another gzip level */
    const old = fs.readFileSync(path.join(SITE, pic)), extra = Buffer.from('JUNK\x04\0\0\0test', 'latin1'), np = Buffer.concat([old, extra]); np.writeUInt32LE(np.length - 8, 4); now[pic] = np;
    const om = fs.readFileSync(path.join(SITE, model)), z = require('zlib'); now[model] = om[0] === 31 && om[1] === 139 ? z.gzipSync(z.gunzipSync(om), { level: 1 }) : om;
    const next = { ...PRINTS }; for (const [f, b] of Object.entries(now)) { S.swap.set(f, b); next[f] = crypto.createHash('sha256').update(b).digest('hex').slice(0, 10) }
    ok(Object.keys(now).every(f => next[f] !== PRINTS[f]), 'changed: ' + pic + ' · ' + model);
    S.swap.set(F3, Buffer.from(fs.readFileSync(path.join(SITE, F3), 'utf8').replace(LINE, () => 'const VERSIONS = ' + JSON.stringify(next) + ';')));
    S.swap.set('js/game-version.js', Buffer.from(fs.readFileSync(path.join(SITE, 'js/game-version.js'), 'utf8').replace(/v:'[^']+'/, "v:'v99.1'")));
    ok(await S.visit(p), 'new version: the town is up'); const sent = [...new Set(S.sent().map(e => e.f))].sort();
    ok(String(sent) === String(Object.keys(now).sort()), 'only the changed files are sent · ' + sent); ok(S.sent().every(e => e.v === next[e.f]), 'under their new address');
    await S.rest(p); const kept = (await S.store(p)).filter(u => u.includes(pic)); ok(kept.length === 1 && kept[0].endsWith(next[pic]), 'the older picture is gone from the worker\'s store · ' + kept.length);
  },
  async stale(S, ok) {
    const p = await S.page(); await S.worker(p); const pic = Object.keys(PRINTS).find(f => PIC.test(f)), url = pic + '?v=' + PRINTS[pic], ask = () => p.evaluate(async u => (await (await fetch(u, { cache: 'reload' })).blob()).size, url), kept = async () => (await S.store(p)).some(u => u.endsWith(url));
    S.swap.set(pic, Buffer.from('the older picture')); await ask(); await wait(1000); ok(!await kept(), 'other bytes under the new address are not kept · ' + pic);
    S.swap.clear(); await ask(); ok(await until(kept, 10), 'the right ones are');
  },
  async slow(S, ok, shot) {
    const p = await S.page(); await S.worker(p); let on = 0; S.fault = async f => { if (!is3d(f)) return; while (on >= 12) await wait(50); on++; await wait(1000); on-- };
    const t = S.visit(p, undefined, 300); await wait(20000); ok(!await failed(p) && !await p.evaluate(() => window.__townDrawnAt), 'after 20 s it still waits, no message'); await shot(p, 'slow'); ok(await t, 'then the town is up · ' + S.took + ' s'); ok(/village-3d\.html/.test(p.url()), 'on the 3D page');
  },
  async cut(S, ok, shot) {
    const p = await S.page(); await S.worker(p); const seen = new Set(); let n = 0, bad = 0; S.fault = f => { if (!is3d(f) || seen.has(f)) return; seen.add(f); if (n++ % 5) return; return ++bad % 2 ? 'cut' : 503 };
    ok(await S.visit(p), `the town is up although ${bad} files broke at first · ${S.took} s`); await S.rest(p); const w = await S.wrong(p); ok(w.n > 10 && !w.bad.length, `nothing broken in the worker's store · ${w.n} pictures · ${w.bad.slice(0, 3)}`);
  },
  async lost(S, ok, shot) {
    const p = await S.page(); await S.worker(p); await S.visit(p); const picked = [S.of3d().find(e => /3d-clay2\/building-.*\.gz$/.test(e.f)), S.of3d().find(e => PIC.test(e.f))]; await p.close();
    for (const e of picked) { const ctx = S.ctx; S.ctx = await S.open(); const q = await S.page(); await S.worker(q);
      S.fault = f => f === e.f ? 404 : 0; await q.goto(S.base + 'village-town.html?q=low'); const t = await until(() => failed(q), 120); ok(!!t && /village-3d\.html/.test(q.url()), e.f + ' missing: the message · ' + t); await shot(q, 'lost');
      S.fault = null; await q.click('#only3dFail .main'); ok(!!await until(() => q.evaluate(() => !!window.__townDrawnAt), 170), 'it is back, "ลองใหม่": the town is up'); await S.ctx.close(); S.ctx = ctx }
  },
  async offline(S, ok, shot) {
    const p = await S.page(); await S.worker(p); let n = 0; S.fault = async f => { if (is3d(f)) { n++; await wait(100) } };
    const t = S.visit(p, undefined, 230); await until(() => n > 60, 60); S.down = true; await S.ctx.setOffline(true); await wait(20000); ok(!await p.evaluate(() => window.__townDrawnAt), 'the line is down for 20 s at file ' + n + ' · message: ' + await failed(p)); await shot(p, 'offline');
    S.down = false; await S.ctx.setOffline(false); ok(await t, 'the line is back: the town is up by itself · ' + S.took + ' s'); await S.rest(p); ok(!(await S.wrong(p)).bad.length, 'nothing broken in the store');
  },
  async place(S, ok, shot) {
    const p = await S.page(); await S.worker(p);
    for (const n of (arg('--place') || 'market,forge,home,guild,inn,temple,shop').split(',')) { await S.rest(p); S.log.length = 0; await p.goto(S.base + 'village-place.html?place=' + n); ok(!!await until(() => p.evaluate(() => !!window.Place3D?.room), 170), n + ' is up in 3D'); await shot(p, 'place-' + n); own(S, ok, n) }
  },
  async fight(S, ok, shot) {
    const p = await S.page(); await S.worker(p); S.log.length = 0; await p.goto(S.base + 'battle-field.html?battle=1&embed=1&cine=0&seed=4102&r=5&biome=grass&hhp=60&hmax=60'); ok(!!await until(() => p.evaluate(() => window.__ready && FieldLive.on), 170), 'the fight is up in 3D'); await shot(p, 'fight'); own(S, ok, 'fight');
  },
  async game(S, ok, shot) {
    const p = await S.page(); await S.worker(p); S.log.length = 0; await p.goto(S.base + 'index.html?skipTitle=1'); const town = () => p.frames().find(f => /village-3d\.html/.test(f.url()));
    ok(!!await until(() => town().evaluate(() => !!window.__townDrawnAt), 170), 'the game opens in the 3D town'); await shot(p, 'game'); own(S, ok, 'game');
  },
};
(async () => {
  for (const [k, f] of Object.entries(PARTS)) { if (ONLY && k !== ONLY) continue; const S = await site(), ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + k + ': ' + t); if (!c) fails++; return !!c };
    const shot = async (p, n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: `${SHOTS}/${n}.jpg`, type: 'jpeg', quality: 88, timeout: 60000 }).catch(e => console.log('  no picture: ' + e.message.slice(0, 80))) } };
    try { await f(S, ok, shot) } catch (e) { ok(false, e.message.slice(0, 300)) } await S.close() }
  console.log(fails ? fails + ' FAILED' : 'e2e-built-site: passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
