/* node tools/perf-report.cjs [--write] [--only <scenario>]
   TODO "รายงานประสิทธิภาพ" · the part a machine without a person can measure. Plays the REAL pages in headless Chromium and writes, per scenario:
     load    ms until the game is usable (title menu / village frame ready / battle canvas) · requests · MB downloaded (by kind: images · JS · other)
     main    Long Tasks ≥ 50 ms while opening (count · total · longest) — the "freeze while opening" a player feels
     memory  JS heap used after opening (performance.memory, Chrome) · DOM nodes · open frames
     play    frames per second over 6 s of idle play (requestAnimationFrame) and the slowest frame — on THIS machine (no GPU: software drawing)
   Scenarios: title (New Game screen) · continue-late (a late save → village) · phone-late (the same on a phone screen 844×390, CPU ×4 slower)
              · world (world-map.html with the late save) · battle (battle-field.html, 2 allies vs 2 foes) · village-battle (village-town.html?battle=1)
   The numbers are comparisons between versions on the same machine, not what a player's phone shows: on a real device use the developer window
   (Ctrl+Shift+D → 📊 ตรวจประสิทธิภาพ). --write → docs/audit/PERF-REPORT-TH.md. REPORT ONLY (exit 0 unless the tool breaks). Sound / video are not fetched. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), argv = process.argv, arg = k => { const i = argv.indexOf(k); return i > 0 ? argv[i + 1] : null };
const WRITE = argv.includes('--write'), ONLY = arg('--only');
const LATE = path.join(__dirname, 'fixtures/saves/v98.1413-late.json');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
const wait = ms => new Promise(r => setTimeout(r, ms));
const q = encodeURIComponent;

async function scenario(b, BASE, name, opt) {
  const ctx = await b.newContext(opt.phone ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 720 } });
  await ctx.route(/\.(mp3|ogg|wav|m4a|mp4|webm)(\?|$)/, r => r.abort());
  await ctx.addInitScript(() => { try { window.__lt = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push(e.duration) }).observe({ type: 'longtask', buffered: true }) } catch (e) { } });
  const p = await ctx.newPage(), errs = [], req = { n: 0, img: 0, js: 0, other: 0 };
  p.on('pageerror', e => errs.push(e.message.slice(0, 120)));
  p.on('response', async r => { try { if (!r.ok()) return; const u = r.url(), len = +(r.headers()['content-length'] || 0) || (await r.body().catch(() => Buffer.alloc(0))).length; req.n++; if (/\.(webp|png|jpe?g|svg|gif)(\?|$)/.test(u)) req.img += len; else if (/\.js(\?|$)/.test(u)) req.js += len; else req.other += len } catch (e) { } });
  if (opt.save) { await p.goto(BASE + 'tools/fixtures/saves/x'); await p.evaluate(kv => { localStorage.clear(); for (const [a, v] of Object.entries(kv)) localStorage.setItem(a, v) }, JSON.parse(fs.readFileSync(opt.save, 'utf8')).keys) }
  let cdp = null; if (opt.cpu) { cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: opt.cpu }) }
  const t0 = Date.now(); req.n = 0; req.img = req.js = req.other = 0;
  await p.goto(BASE + opt.url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  let ready = null;
  try { await p.waitForFunction(opt.ready, null, { timeout: 120000, polling: 250 }); ready = Date.now() - t0 } catch (e) { }
  await wait(3000);   /* what loads right after the first usable frame */
  const main = await p.evaluate(() => { const a = window.__lt || []; return { n: a.length, sum: Math.round(a.reduce((x, y) => x + y, 0)), max: Math.round(Math.max(0, ...a)) } }).catch(() => ({}));
  const play = await p.evaluate(() => new Promise(res => { const d = []; let last = 0; const t0 = performance.now(); const f = now => { if (last) d.push(now - last); last = now; if (now - t0 < 6000) requestAnimationFrame(f); else res({ fps: Math.round(d.length / ((now - t0) / 1000) * 10) / 10, worst: Math.round(Math.max(0, ...d)), slow: d.filter(x => x > 50).length }) }; requestAnimationFrame(f) })).catch(() => ({}));
  const mem = await p.evaluate(() => { const c = w => { let n = 0; try { n = w.document.getElementsByTagName('*').length; for (let i = 0; i < w.frames.length; i++) n += c(w.frames[i]) } catch (e) { } return n }; let fr = 0; const k = w => { try { for (let i = 0; i < w.frames.length; i++) { fr++; k(w.frames[i]) } } catch (e) { } }; k(window); return { heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, dom: c(window), frames: fr } }).catch(() => ({}));
  if (cdp) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }).catch(() => { });
  await ctx.close();
  const MB = x => Math.round(x / 104857.6) / 10;
  return { name, label: opt.label, ready, req: req.n, mb: MB(req.img + req.js + req.other), img: MB(req.img), js: MB(req.js), other: MB(req.other), main, play, mem, errs: [...new Set(errs)] };
}

(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch();
  const villageReady = () => { try { const f = [...document.querySelectorAll('iframe')].find(x => /village-town\.html/.test(x.src) && !/battle=1/.test(x.src)); return !!f?.contentWindow?.ResumeHook?.ready?.() } catch (e) { return false } };
  const S = [
    ['title', { label: 'หน้าเมนูเริ่มเกม (New Game)', url: 'index.html', ready: () => !!document.querySelector('#titleScreen button[data-act="new"]') }],
    ['continue-late', { label: 'เล่นต่อจากเซฟท้ายเกม → หมู่บ้าน (จอคอม)', url: 'index.html?skipTitle=1', save: LATE, ready: villageReady }],
    ['phone-late', { label: 'เล่นต่อจากเซฟท้ายเกม → หมู่บ้าน (จอมือถือแนวนอน · CPU ช้าลง ×4)', url: 'index.html?skipTitle=1', save: LATE, ready: villageReady, phone: true, cpu: 4 }],
    ['world', { label: 'แผนที่โลก (world-map.html)', url: 'world-map.html', save: LATE, ready: () => !!window.WorldMap?.state?.() }],
    ['battle', { label: 'สนามรบ (battle-field.html · 2 ต่อ 2)', url: 'battle-field.html?battle=1&embed=1&r=5&biome=grass&ms=' + q('wolf*1.2,golem*1') + '&party=' + q('luna:44:44:charge:1,kier:50:50:charge:1'), ready: () => !!window.TownBattle?.active?.() }],
    ['village-battle', { label: 'ต่อสู้ในหมู่บ้าน (village-town.html?battle=1)', url: 'village-town.html?battle=1&embed=1&r=5&title=' + q('บอส') + '&ms=' + q('golem*1.2') + '&party=' + q('bram:54:54:charge:1,mil:50:50:charge:1'), ready: () => !!window.TownBattle?.active?.() }],
  ];
  const rows = [];
  for (const [n, o] of S) { if (ONLY && n !== ONLY) continue; const r = await scenario(b, BASE, n, o); rows.push(r); console.log(JSON.stringify(r)) }
  await b.close(); server.close();
  const s = x => x == null ? '—' : (x / 1000).toFixed(1) + ' วิ';
  const L = ['# รายงานประสิทธิภาพ (เครื่องทดสอบ) · ' + new Date().toISOString().slice(0, 10), '',
    'สร้างโดย `node tools/perf-report.cjs --write` · Chromium headless **ไม่มี GPU** (วาดด้วย CPU) บนเครื่องคลาวด์ 4 คอร์ · ไฟล์เสิร์ฟจากเครื่องเดียวกัน (ไม่มีเวลาเน็ต) · ไม่โหลดเสียง/วิดีโอ',
    'ใช้เทียบก่อน-หลังระหว่างเวอร์ชันบนเครื่องเดียวกัน **ไม่ใช่ตัวเลขของเครื่องผู้เล่น** · บนเครื่องจริงใช้ Ctrl+Shift+D → 📊 ตรวจประสิทธิภาพ', '',
    '| ฉาก | พร้อมเล่น | คำขอ | ดาวน์โหลด MB (ภาพ/JS/อื่น) | งานค้าง ≥50ms (ครั้ง · รวม · นานสุด) | fps 6 วิ (เฟรมช้าสุด) | JS heap MB · DOM · เฟรม | error |', '|---|---|---|---|---|---|---|---|',
    ...rows.map(r => `| ${r.label} | ${s(r.ready)} | ${r.req} | ${r.mb} (${r.img}/${r.js}/${r.other}) | ${r.main.n ?? '—'} · ${r.main.sum ?? '—'} ms · ${r.main.max ?? '—'} ms | ${r.play.fps ?? '—'} (${r.play.worst ?? '—'} ms) | ${r.mem.heap ?? '—'} · ${r.mem.dom ?? '—'} · ${r.mem.frames ?? '—'} | ${r.errs.length ? r.errs.join(' · ').replace(/\|/g, '/') : '0'} |`), ''];
  console.log('\n' + L.join('\n'));
  if (WRITE) { fs.mkdirSync(path.join(ROOT, 'docs/audit'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'docs/audit/PERF-REPORT-TH.md'), L.join('\n')); console.log('→ docs/audit/PERF-REPORT-TH.md') }
})().catch(e => { console.error('FAIL', e.message); process.exit(2) });
