// v98.1473 · Developer window (js/dev-window.js): Ctrl+Shift+D opens it (also when the key is pressed inside the village frame), "📊 ตรวจประสิทธิภาพ" runs the speed check
// (js/speed-check.js — its only trigger now: no Ctrl+Shift+P, no Settings button, no ?perf=1) and ⏩ plays the game for the player from an early save
// (quest window, tips, the walk to the village gate, the gate card → the world map).
// Run: node tools/e2e-dev-window.cjs   (needs Playwright + Chromium; serves the repo itself) · ~2 min
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const serve = () => new Promise(r => { const s = http.createServer((q, res) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end() } res.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res) }); s.listen(0, () => r(s)) });
const FIX = path.join(__dirname, 'fixtures/saves/v98.1300-early.json');
(async () => {
  const server = await serve(), base = 'http://localhost:' + server.address().port + '/', browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage();
  await ctx.route(/\.(mp3|ogg|wav|m4a|mp4|webm)(\?|$)/, r => r.abort());
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(base + 'tools/fixtures/saves/x'); await p.evaluate(kv => { localStorage.clear(); for (const [a, v] of Object.entries(kv)) localStorage.setItem(a, v) }, JSON.parse(fs.readFileSync(FIX, 'utf8')).keys);
  await p.goto(base + 'index.html?skipTitle=1'); await p.waitForTimeout(9000);
  const village = () => p.frames().find(f => /village-town\.html/.test(f.url()) && !/battle=1/.test(f.url()));
  const isOpen = () => p.evaluate(() => { const w = document.getElementById('devWin'); return !!w && !w.hidden });

  /* 1 · the old triggers are gone */
  assert.ok(await p.evaluate(() => !!window.SpeedCheck && !window.GameSettings?.perf), 'SpeedCheck must load, GameSettings.perf must be gone');
  await p.keyboard.press('Control+Shift+P'); await p.waitForTimeout(800);
  assert.ok(!(await Promise.all(p.frames().map(f => f.evaluate(() => !!window.SpeedCheck && (SpeedCheck.running() || SpeedCheck.hudOn())).catch(() => false)))).some(Boolean), 'Ctrl+Shift+P must not start the check any more');
  await p.evaluate(() => openSettings()); await p.waitForTimeout(400); assert.equal(await p.locator('text=📊 วัดประสิทธิภาพ').count(), 0, 'Settings must not have the old button'); await p.keyboard.press('Escape'); await p.evaluate(() => document.querySelector('dialog[open]')?.close?.());
  console.log('ok old triggers removed');

  /* 2 · Ctrl+Shift+D opens / closes it, also from inside the village frame */
  await p.keyboard.press('Control+Shift+D'); await p.waitForTimeout(300); assert.ok(await isOpen(), 'Ctrl+Shift+D opens the window');
  await p.keyboard.press('Control+Shift+D'); await p.waitForTimeout(300); assert.ok(!(await isOpen()), 'Ctrl+Shift+D again closes it');
  for (const on of [true, false]) { await p.keyboard.press('F2'); await p.waitForTimeout(300); assert.equal(await isOpen(), on, 'F2 opens and closes the window') }
  await village().evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'D', code: 'KeyD', ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true }))); await p.waitForTimeout(300);
  assert.ok(await isOpen(), 'the key pressed in the village frame opens it on the top page');
  for (const t of ['▶ เล่นแทน', '⏩ เร่ง', '⏹ หยุด', '📊 ตรวจประสิทธิภาพ']) assert.equal(await p.locator('#devWin button', { hasText: t }).count(), 1, 'button ' + t);
  console.log('ok Ctrl+Shift+D window');

  /* 3 · ⏩ plays: closes the quest window and tips, walks to the gate, takes the road → the world map, and walks toward the story goal */
  await p.locator('#devWin button', { hasText: '⏩ เร่ง' }).click();
  let onMap = false; for (let i = 0; i < 60 && !onMap; i++) { await p.waitForTimeout(2000); onMap = p.frames().some(f => /world-map\.html/.test(f.url())) && await p.evaluate(() => DevWindow.log().some(t => /แผนที่โลก/.test(t))) }
  const log = await p.evaluate(() => DevWindow.log()); console.log('  bot: ' + log.slice(0, 6).join(' | '));
  assert.ok(onMap, 'autoplay must reach the world map and walk there');
  assert.ok(!(await p.evaluate(() => document.getElementById('devBadge').hidden)) === (await p.evaluate(() => document.getElementById('devWin').hidden)), 'badge only while the window is closed');
  await p.locator('#devWin button', { hasText: '⏹ หยุด' }).click(); assert.equal(await p.evaluate(() => DevWindow.mode()), null);
  console.log('ok autoplay village → world map');

  /* 4 · 📊 runs the modern speed check in the visible game frame */
  await p.locator('#devWin button', { hasText: '📊 ตรวจประสิทธิภาพ' }).click();
  const grab = async () => (await Promise.all(p.frames().map(f => f.evaluate(() => [...document.querySelectorAll('div')].map(d => d.textContent).find(t => /✅ เสร็จ/.test(t) && /ตอนเล่น:/.test(t)) || '').catch(() => '')))).find(Boolean) || '';
  let txt = ''; for (let i = 0; i < 50 && !txt; i++) { await p.waitForTimeout(2000); txt = await grab() }
  assert.match(txt, /ตอนเล่น: [\d.]+ fps/); assert.match(txt, /การตอบสนอง \(INP\):/); assert.match(txt, /รีเฟรช ~\d+ Hz/); assert.match(txt, /WebGPU:/); assert.match(txt, /เปิดเกม \(LoAF\):/);
  console.log('ok speed check report');
  assert.deepEqual(errs, [], errs.join('|')); console.log('dev window e2e: all cases passed'); await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1) });
