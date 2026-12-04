/* node tools/test-cutscene-keys.cjs — keyboard after the quest announcement (TODO "คีย์บอร์ด/จอยค้างในคัทซีนหลังหน้าต่างประกาศเควส" · Master Audit ข้อ 5/14).
   A save at prologue step `goats` opens the scene goatsLook (js/story-quests.js) together with the quest announcement (js/quest-announcement.js).
   The player presses "เข้าใจแล้ว" with the KEYBOARD (Enter) and then presses Enter / Space — the scene must move on WITHOUT a mouse click.
   Pass = the cutscene text (or the scene itself) changes after the key presses. Boots the real game (~30 s). Exit 1 on fail. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), FIX = path.join(__dirname, 'fixtures/saves/v98.1300-early.json');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
(async () => {
  const fx = JSON.parse(fs.readFileSync(FIX, 'utf8'));
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch(); let ok = false, why = '';
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(), er = [];
    p.on('pageerror', e => er.push(e.message.slice(0, 140)));
    const steps = ['goats'];
    await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForFunction(() => window.Story?.steps?.length, null, { timeout: 40000 });
    const k = await p.evaluate(id => Story.steps.findIndex(s => s.id === id), steps[0]);
    const g = JSON.parse(fx.keys['three-card-forge-v4']); g.minutes = 9 * 60; g.village.story = { ...g.village.story, v: 6, mode: 'active', i: k, data: {}, closed: false };
    await p.evaluate(kv => { localStorage.clear(); for (const [a, v] of Object.entries(kv)) localStorage.setItem(a, v) }, { ...fx.keys, 'three-card-forge-v4': JSON.stringify(g) });
    await p.goto(BASE + 'index.html?skipTitle=1');
    /* wait for the quest announcement button */
    const btn = p.locator('.qa-go').first();
    await btn.waitFor({ state: 'visible', timeout: 40000 });
    await p.waitForFunction(() => { const b = document.querySelector('.qa-go'); return b && !b.disabled }, null, { timeout: 20000 });
    const playing0 = await p.evaluate(() => !!window.Cutscene?.isPlaying?.());
    if (!playing0) { why = 'ไม่มีคัทซีนเล่นพร้อมหน้าต่างประกาศ (เปลี่ยนลำดับแล้ว?) — ตรวจไม่ได้'; throw 0 }
    /* the keyboard player: Enter on the focused button (it is focused when it shows), until the announcement is gone */
    for (let t = 0; t < 6 && await btn.isVisible().catch(() => false); t++) { await p.keyboard.press('Enter'); await p.waitForTimeout(600) }
    if (await btn.isVisible().catch(() => false)) { why = "Enter ปิดหน้าต่างประกาศไม่ได้ · โฟกัส = " + await p.evaluate(() => { const a = document.activeElement; return a ? a.tagName + (a.id ? "#" + a.id : "") + (a.className ? "." + String(a.className).split(" ")[0] : "") : "-" }); throw 0 }
    await p.waitForTimeout(1500);   /* the bridge moves focus at 0 / 250 ms after a change */
    const text = () => p.evaluate(() => { const e = document.querySelector('.cs-text,.cs-box'); return (window.Cutscene?.isPlaying?.() ? '▶' : '■') + (e?.textContent || '').trim().slice(0, 60) });
    const t0 = await text(), focus = await p.evaluate(() => { const a = document.activeElement; return a ? a.tagName + (a.id ? '#' + a.id : '') + (a.className ? '.' + String(a.className).split(' ')[0] : '') : '-' });
    for (let t = 0; t < 3; t++) { await p.keyboard.press(t === 1 ? 'Space' : 'Enter'); await p.waitForTimeout(900) }
    const t1 = await text();
    ok = t1 !== t0; why = (ok ? 'คีย์พาฉากไปต่อได้' : 'กด Enter/Space 3 ครั้ง ฉากไม่ไปต่อ') + ` · โฟกัสหลังปิดหน้าต่าง = ${focus} · ก่อน "${t0}" · หลัง "${t1}"` + (er.length ? ' · page error: ' + er[0] : '');
    if (ok) {   /* the scene ends by keyboard (Esc = skip to the next part, Enter = the last line) → the village gets the keyboard back (WASD with no click) */
      for (let t = 0; t < 30 && await p.evaluate(() => !!window.Cutscene?.isPlaying?.()); t++) { await p.keyboard.press(t % 2 ? 'Enter' : 'Escape'); await p.waitForTimeout(500) }
      const still = await p.evaluate(() => !!window.Cutscene?.isPlaying?.()); await p.waitForTimeout(1200);
      const back = await p.evaluate(() => { const a = document.activeElement, open = document.querySelector('dialog[open],.qa-go'); return { tag: a?.tagName || '-', id: a?.id || '', other: !!open, hostHidden: !!document.querySelector('#villageHost,#townHost')?.hidden } });
      if (still) { ok = false; why += ' · ✗ คีย์บอร์ดปิดฉากไม่ได้ใน 30 ครั้ง' }
      else if (back.other) why += ' · หลังฉาก: มีหน้าต่างอื่นต่อ (ไม่ตรวจโฟกัสหมู่บ้าน)';
      else if (back.tag !== 'IFRAME') { ok = false; why += ` · ✗ ฉากจบแล้วโฟกัสไม่กลับเข้าหมู่บ้าน (อยู่ที่ ${back.tag}${back.id ? '#' + back.id : ''}) → WASD ต้องคลิกก่อน` }
      else why += ' · ฉากจบแล้วโฟกัสกลับเข้า iframe ' + (back.id || '');
    }
  } catch (e) { if (e !== 0) why = 'error: ' + (e.message || e).toString().slice(0, 200) }
  console.log((ok ? '✓ ' : '✗ ') + 'test-cutscene-keys: ' + why);
  await b.close(); server.close(); process.exit(ok ? 0 : 1);
})();
