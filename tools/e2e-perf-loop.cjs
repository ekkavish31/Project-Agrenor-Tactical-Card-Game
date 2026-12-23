/* v98.1574 · the 3D performance check (perf-check.html) and the full-loop autoplay test (index.html?sandbox=1), run in a real browser.
     node tools/e2e-perf-loop.cjs perf [scene ids]   default: town-fernvale,battle-grass,world · every scene must open and give numbers
     node tools/e2e-perf-loop.cjs loop [steps]       default: 2,3,4,5,6 · every step must pass; the fight is played on the live 3D field
   Both must leave the player's save exactly as it was. Not part of run-tests.sh: 1 to 5 minutes each. This machine draws 3D on its processor, so the fps
   here mean nothing; the loop therefore hides most models of the town (V3D.lite) and draws the battle field once in 40 frames. */
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
let chromium; try { ({ chromium } = require('playwright')) } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')) }
const ROOT = path.join(__dirname, '..'), [mode = 'perf', pick] = process.argv.slice(2), SAVE = 'tools/fixtures/saves/v98.1413-late.json';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
(async () => {
  await new Promise(r => server.listen(0, r)); const base = 'http://localhost:' + server.address().port + '/';
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await browser.newContext({ viewport: { width: 480, height: 270 } }), errors = [];
  await ctx.route(/\.(mp3|ogg|wav|m4a|mp4|webm)(\?|$)/, r => r.abort()); const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message));
  const blank = () => p.goto(base + 'no-such-page'), read = () => p.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => !/^projectA\.(autoTest|perfReports)$/.test(k)).sort()));
  try {
    await blank(); await p.evaluate(kv => { for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v) }, { ...JSON.parse(fs.readFileSync(path.join(ROOT, SAVE), 'utf8')).keys, 'fernvale-view-v1': '3d' }); const before = await read();
    if (mode === 'perf') {
      const ids = (pick || 'town-fernvale,battle-grass,world').split(','); await p.goto(base + 'perf-check.html?run=quick&move=4000&look=r19&only=' + ids);
      await p.waitForFunction(() => PerfCheck.report(), null, { timeout: 120000 * ids.length, polling: 500 }); const R = await p.evaluate(() => PerfCheck.report()); console.log(await p.evaluate(() => PerfCheck.text()));
      assert.deepEqual(R.scenes.map(s => s.id).sort(), [...ids].sort()); for (const s of R.scenes) { assert.ok(s.ok, s.name + ': ' + s.err); assert.ok(s.move.frames > 0 && s.load > 0 && s.mb > 1, s.name + ' has numbers'); if (s.kind !== 'world') assert.ok(s.is3d && s.move.tris > 1e5 && s.mem.tex > 1e6, s.name + ' is measured as 3D') }
    } else {
      const steps = pick || '2,3,4,5,6'; await p.goto(base + 'index.html?skipTitle=1&sandbox=1&slow=2&look=r19&steps=' + steps); const end = Date.now() + 480000; let R = null, now = '';
      while (!R && Date.now() < end) {
        await p.waitForTimeout(1000);
        for (const f of p.frames()) if (/village-3d|battle-field/.test(f.url())) await f.evaluate(() => {
          if (window.V3D && !window.__light) { window.__light = 1; V3D.lite(true); V3D.R.setPixelRatio(.25) }
          const G = window.FieldLive?.on && FieldLive.gl; if (G && !G.__thin) { G.__thin = 1; const draw = G.scene; let n = 0; G.scene = () => n++ % 40 ? false : draw() }
        }).catch(() => { });
        const s = await p.evaluate(() => ({ r: window.AutoTest?.result(), now: document.querySelector('#autoTest .now')?.textContent })).catch(() => ({})); R = s.r; if (s.now && s.now !== now) console.log('… ' + (now = s.now));
      }
      assert.ok(R, 'the loop must end'); console.log(await p.evaluate(() => AutoTest.text())); assert.deepEqual(R.rows.filter(r => r.st === 'no'), []); assert.deepEqual(R.errors, []);
      if (steps.split(',').includes('5')) assert.match(R.rows[4].info, /3D/, 'the fight is played on the 3D field');
    }
    await blank(); assert.equal(await read(), before, 'the save must not change'); assert.deepEqual(errors, []); console.log('PASS e2e-perf-loop ' + mode);
  } finally { await browser.close(); server.close() }
})().catch(e => { console.error('FAIL', e.message); process.exit(1) });
