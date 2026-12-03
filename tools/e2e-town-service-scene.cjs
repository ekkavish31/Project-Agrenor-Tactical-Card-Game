/* v98.1335 · node tools/e2e-town-service-scene.cjs — TODO §48.13 "ปุ่มบริการเมืองเล่าเป็นฉาก": a town service's result is told in the prologue's
   cutscene player (not a text box). Plays the real game: world map → Vinehollow (a menu town) → ♨ แช่บ่อน้ำร้อน → the cutscene plays · no page errors. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 800 } }), er = [];
  p.on('pageerror', e => er.push(e.message));
  try {
    await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForTimeout(10000);
    await p.evaluate(() => { s.village.story = Object.assign(s.village.story || {}, { mode: 'done', closed: false }); MainStory.check(s); save() });
    await p.reload(); await p.waitForTimeout(10000);
    await p.evaluate(() => VillageTown.resumeWorld()); await p.waitForTimeout(9000);
    const W = p.frames().find(f => /world-map\.html/.test(f.url())); ok(!!W, 'world map open');
    await W.evaluate(() => { const S = WorldMap.state(); S.gold = 500; S.hp = S.maxHp });
    W.evaluate(() => { WorldMap.townVisit({ town: 'vinehollow', name: 'ไวน์ฮอลโลว์' }) });
    let clicked = false;
    for (let i = 0; i < 60 && !clicked; i++) {
      await p.waitForTimeout(500);
      if (await p.evaluate(() => Cutscene.isPlaying())) { await p.mouse.click(720, 600); continue }   /* a crossroad told first */
      clicked = await W.evaluate(() => { const bt = [...document.querySelectorAll('.wm-modal button')].find(x => /บ่อน้ำร้อน/.test(x.innerText) && !x.disabled); if (bt) { bt.click(); return true } return false });
    }
    ok(clicked, 'the ♨ service button was offered and pressed');
    let cs = false; for (let i = 0; i < 20 && !cs; i++) { await p.waitForTimeout(400); cs = await p.evaluate(() => !!Cutscene.isPlaying()) }
    ok(cs, 'the service result plays in the cutscene player');
    if (process.env.SP) await p.screenshot({ path: process.env.SP + '/service-scene.png' });
    for (let i = 0; i < 30 && await p.evaluate(() => Cutscene.isPlaying()); i++) { await p.mouse.click(720, 600); await p.waitForTimeout(500) }
    const back = await W.evaluate(() => !![...document.querySelectorAll('.wm-modal button')].find(x => /บ่อน้ำร้อน/.test(x.innerText)));
    ok(back, 'after the scene the town menu is back');
    ok(!er.length, 'no page errors' + (er.length ? ': ' + er.slice(0, 2).join(' | ') : ''));
  } catch (e) { ok(false, 'crashed: ' + e.message) } finally { await b.close(); server.close() }
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
