/* node tools/shot-va-windows.cjs --out <dir>   (Master Audit ข้อ 9 · HUD / VA · v98.1414 · ขยาย Master Audit ข้อ (5))
   Opens every window a player can open and takes one picture of each, then writes <dir>/index.html = one contact sheet for the creator to look at.
     title screen · run slots · name window · HUD icons of the village (each one clicked) · pause menu (Esc) · game dialog · card-get window · victory / defeat
   Each picture is labelled VA ✓ when the window (or a panel inside it) uses the VA frame (assets/ui/va-frame.webp border-image), else "ยังไม่ใช่ VA" —
   a hint for the eye, not a verdict (a window can be VA by design without that file). Pictures are NOT committed (skill master-audit: screenshots stay out of the repo).
   Save: tools/fixtures/saves/v98.1413-late.json (prologue done, at home). Starts its own static server. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null };
const OUT = path.resolve(arg('--out') || path.join(require('os').tmpdir(), 'va-shots'));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
/* is any visible element (in any same-origin frame) drawn with the VA frame? */
const VA_PROBE = () => { const seen = []; const walk = w => { try { for (const el of w.document.querySelectorAll('body *')) { const cs = w.getComputedStyle(el); if (/va-frame/.test(cs.borderImageSource) && el.getBoundingClientRect().width > 60 && cs.visibility !== 'hidden' && cs.display !== 'none') seen.push(el.id || el.className || el.tagName) } for (const f of w.document.querySelectorAll('iframe')) walk(f.contentWindow) } catch (e) { } }; walk(window); return [...new Set(seen)].slice(0, 3) };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const fx = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/saves/v98.1413-late.json'), 'utf8'));
  const { chromium } = require('playwright'), b = await chromium.launch(), shots = [];
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(), er = [];
  p.on('pageerror', e => er.push(e.message.slice(0, 120)));
  const snap = async (name, title) => { await p.waitForTimeout(900); const file = String(shots.length + 1).padStart(2, '0') + '-' + name + '.png'; await p.screenshot({ path: path.join(OUT, file) }); const va = await p.evaluate(VA_PROBE).catch(() => []); shots.push({ file, title, va }); console.log((va.length ? 'VA ✓ ' : '      ') + file + ' — ' + title) };
  const closeAll = async () => { for (const t of ['ปิด', 'ยกเลิก']) { const c = p.getByRole('button', { name: t, exact: true }).first(); if (await c.isVisible().catch(() => false)) { await c.click({ timeout: 2000 }).catch(() => { }); await p.waitForTimeout(400) } }   /* the run-slot window closes only with its button */
    for (let i = 0; i < 3; i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(400) } await p.evaluate(() => { for (const d of document.querySelectorAll('dialog[open]')) d.close() }).catch(() => { }) };
  await p.goto(BASE + 'tools/fixtures/saves/x'); await p.evaluate(k => { localStorage.clear(); for (const [a, v] of Object.entries(k)) localStorage.setItem(a, v) }, fx.keys);
  /* title */
  await p.goto(BASE + 'index.html'); await p.waitForTimeout(9000); await p.keyboard.press('Space'); await p.waitForTimeout(2500); await snap('title', 'หน้าเริ่มเกม');
  for (const [txt, name, title] of [['Load', 'runs-load', 'เลือก Run (Load)'], ['Options', 'title-options', 'Options (จากหน้าแรก)'], ['Extra', 'title-extra', 'Extra (จากหน้าแรก)']]) {
    const el = p.locator('#titleScreen').getByText(txt, { exact: true }).first(); if (await el.isVisible().catch(() => false)) { await el.click({ timeout: 3000 }).catch(() => { }); await p.waitForTimeout(800); await snap(name, title); await closeAll() } else console.log('      (ไม่พบปุ่ม ' + txt + ' ในหน้าแรก)');
  }
  /* in game */
  await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForTimeout(10000);
  for (let t = 0; t < 4; t++) { const c = p.locator('button', { hasText: 'เก็บเข้าสมุดผนึก' }).first(); if (!(await c.isVisible().catch(() => false))) break; await c.click(); await p.waitForTimeout(1200) }
  await snap('village', 'หมู่บ้าน (HUD)');
  const frame = p.frames().find(f => /village-town\.html/.test(f.url()));
  const icons = frame ? await frame.evaluate(() => [...document.querySelectorAll('.hud-ico[data-hud]')].map(e => ({ id: e.dataset.hud, label: (e.getAttribute('title') || e.innerText || '').trim().slice(0, 20) }))) : [];
  await p.keyboard.press('Escape'); await snap('pause-menu', 'เมนูหยุด (Esc)'); await closeAll();
  const clickIcon = id => frame.evaluate(id => document.querySelector(`.hud-ico[data-hud="${id}"]`)?.click(), id).catch(() => { });
  const subItems = () => frame.evaluate(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 20 && r.height > 10 && getComputedStyle(e).visibility !== 'hidden' }; const m = [...document.querySelectorAll('.hud-menu button, .hud-sub button, .hud-pop button, [class*="hud"][class*="menu"] button')].filter(vis); return m.map(b => b.textContent.trim().slice(0, 24)) }).catch(() => []);
  for (const ic of icons.filter(x => x.id !== 'go').concat(icons.filter(x => x.id === 'go'))) {
    await clickIcon(ic.id); await p.waitForTimeout(1500);
    const subs = await subItems();
    if (!subs.length) { await snap('hud-' + ic.id, 'ไอคอน ' + (ic.label || ic.id)); await closeAll(); await p.waitForTimeout(600); continue }
    for (const t of subs) {   /* a HUD icon that opens a small menu: open every item of it */
      await frame.evaluate(t => { const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim().slice(0, 24) === t); b?.click() }, t).catch(() => { }); await p.waitForTimeout(1800);
      await snap('hud-' + ic.id + '-' + subs.indexOf(t), (ic.label || ic.id).split('·')[0].trim() + ' › ' + t); await closeAll(); await p.waitForTimeout(600);
      if (ic.id === 'go') break;
      await clickIcon(ic.id); await p.waitForTimeout(900);
    }
    await closeAll();
  }
  await p.evaluate(() => { window.GameDialog?.confirm?.('ทดสอบหน้าต่างยืนยัน — ข้อความตัวอย่าง') }).catch(() => { }); await snap('dialog', 'หน้าต่างยืนยัน (GameDialog)'); await closeAll();
  await p.evaluate(() => { window.StarterKit?.unlock?.([{ group: 'combat', id: 'thunder', n: 1 }], { kicker: 'ทดสอบ', title: 'ได้การ์ด' }) }).catch(() => { }); await snap('card-get', 'ได้การ์ด'); { const c = p.locator('button', { hasText: 'เก็บเข้าสมุดผนึก' }).first(); if (await c.isVisible().catch(() => false)) await c.click() } await closeAll();
  for (const [win, name, title] of [[true, 'victory', 'ชนะ (Victory)'], [false, 'defeat', 'แพ้']]) {
    const ok = await p.evaluate(w => { const V = window.VictoryScreen; if (!V?.show) return false; try { V.show({ defeat: !w, title: w ? 'ชนะ' : 'แพ้', goal: 'ทดสอบหน้าต่าง', kills: 2, turns: 5, gold: w ? 30 : 0, loot: w ? ['เขี้ยวหมาป่า ×1'] : [], members: [] }); return true } catch (e) { return false } }, win).catch(() => false);
    if (ok) { await snap(name, title); await closeAll() } else console.log('      (เปิด ' + title + ' จากหน้านี้ไม่ได้ — VictoryScreen.show ไม่มี/ล้ม)');
  }
  await b.close(); server.close();
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  fs.writeFileSync(path.join(OUT, 'index.html'), `<!doctype html><meta charset="utf-8"><title>หน้าต่างทั้งหมด · เทียบแบบ VA</title><style>body{font:14px system-ui;background:#2b2118;color:#f3e6c8;margin:16px}h1{font-size:18px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:14px}figure{margin:0;background:#3a2c20;padding:8px;border-radius:6px}img{width:100%;display:block}figcaption{padding:6px 2px}.va{color:#9be29b}.no{color:#f0b070}</style><h1>หน้าต่างทั้งหมด (${shots.length}) · Master Audit ข้อ 9 · ${new Date().toISOString().slice(0, 10)}</h1><p>ป้าย "VA ✓" = มีแผงที่ใช้กรอบ assets/ui/va-frame.webp อยู่บนจอ (เครื่องดูให้ ไม่ใช่คำตัดสิน) · ผู้สร้างดูแล้วบอกว่าหน้าไหนต้องทำเป็น VA</p>${er.length ? '<p class="no">error ระหว่างถ่าย: ' + esc([...new Set(er)].slice(0, 3).join(' | ')) + '</p>' : ''}<div class="g">${shots.map(s => `<figure><img src="${s.file}"><figcaption>${esc(s.title)} · <span class="${s.va.length ? 'va' : 'no'}">${s.va.length ? 'VA ✓' : 'ยังไม่ใช่ VA'}</span></figcaption></figure>`).join('')}</div>`);
  console.log(`\n${shots.length} ภาพ · VA ✓ ${shots.filter(s => s.va.length).length} → ${path.join(OUT, 'index.html')}` + (er.length ? ` · page errors ${er.length}` : ''));
})().catch(e => { console.error(e); process.exit(1) });
