/* node tools/test-no-hidden-reset.cjs — Master Audit ข้อ 16 (ความทนทาน) · regression of the save wipe found by tools/e2e-chaos.cjs key-mash (v98.1418).
   The old forge screen (<main> of index.html, with the "เริ่มใหม่ทั้งหมด" button) lies UNDER the village layer. It could take the keyboard focus,
   and Enter → (game confirm window) → Enter wiped the whole save (day 40 → 1, coins 80, prologue again).
   Pass = (1) while the village is shown, nothing inside <main> can take the focus (main is inert)
          (2) a confirm that wipes something (ล้าง / ลบ / เริ่มใหม่ …) starts on ยกเลิก: Enter alone answers NO
          (3) a plain confirm still answers YES on Enter. Boots the real game from the late fixture (~25 s). Exit 1 on fail. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), FIX = path.join(__dirname, 'fixtures/saves/v98.1413-late.json');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
(async () => {
  const fx = JSON.parse(fs.readFileSync(FIX, 'utf8')); const bad = [];
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch();
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage();
    await p.goto(BASE + 'tools/fixtures/saves/x'); await p.evaluate(kv => { localStorage.clear(); for (const [a, v] of Object.entries(kv)) localStorage.setItem(a, v) }, fx.keys);
    await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForFunction(() => window.ResumeHook || document.getElementById('villageTownLayer'), null, { timeout: 40000 }); await p.waitForTimeout(8000);
    const r1 = await p.evaluate(() => { const host = document.getElementById('villageTownLayer'), main = document.querySelector('body > main'), btn = [...main.querySelectorAll('button')].find(x => /เริ่มใหม่ทั้งหมด/.test(x.textContent));
      btn?.focus(); return { shown: !!host && !host.hidden, inert: !!main.inert, focused: document.activeElement === btn } });
    if (!r1.shown) bad.push('หมู่บ้านไม่ได้แสดงหลังบูต (ทดสอบข้อ 1 ไม่ได้)');
    else if (r1.focused || !r1.inert) bad.push('ปุ่ม "เริ่มใหม่ทั้งหมด" ใต้หมู่บ้านยังรับโฟกัสคีย์บอร์ดได้ (main.inert=' + r1.inert + ')');
    /* close what the boot opened (the late save gets a signature-card gift: #itemGet takes Enter while it is up) */
    for (let t = 0, calm = 0; t < 40 && calm < 5; t++) { if (await p.evaluate(() => !!document.querySelector('#itemGet,.ck-reveal,.qa-go,#gameDialog'))) { calm = 0; await p.keyboard.press('Enter') } else calm++; await p.waitForTimeout(1000) }
    for (const [msg, want] of [['ล้างความคืบหน้าและเริ่มใหม่?', false], ['ไปต่อไหม?', true]]) {
      await p.evaluate(m => { window.__gd = 'pending'; window.GameDialog.confirm(m).then(v => window.__gd = v) }, msg); await p.waitForTimeout(700);
      await p.keyboard.press('Enter'); await p.waitForTimeout(250);
      const got = await p.evaluate(() => window.__gd);
      if (got !== want) bad.push(`กล่องยืนยัน "${msg}" กด Enter ได้ ${got} (ควรได้ ${want})`);
      await p.evaluate(() => document.querySelector('#gameDialog [data-no]')?.click());
    }
    const day = await p.evaluate(() => s.day); if (day !== JSON.parse(fx.keys['three-card-forge-v4']).day) bad.push('วันในเกมเปลี่ยนระหว่างเทสต์: ' + day);
    await ctx.close();
  } catch (e) { bad.push('error: ' + e.message.slice(0, 200)) }
  await b.close(); server.close();
  console.log((bad.length ? '✗ ' : '✓ ') + 'test-no-hidden-reset: ' + (bad.join(' · ') || 'ปุ่มใต้หมู่บ้านโฟกัสไม่ได้ · ยืนยันแบบล้างเริ่มที่ยกเลิก · ยืนยันธรรมดา Enter = ตกลง'));
  process.exit(bad.length ? 1 : 0);
})();
