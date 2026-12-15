/* node tools/e2e-autoplay-run.cjs [--minutes 12] [--from <prologue step id>] [--save <fixture.json>] [--write] [--shots]
   TODO S1 · "เล่นต่อเนื่อง" — the REAL game is played by the developer autoplay bot (js/dev-window.js · DevWindow.fast()) the way a player would,
   without anyone pressing anything, and the run is watched for the things a person would notice:
     · default: New Game from the title menu (fresh storage) → "press any key" → prologue narration → name form → the village → the prologue steps …
     · --from <id>: a saved game (tools/fixtures/saves/v98.1300-early.json) put at that prologue step (to look at one place quickly)
     · --save <file>: any fixture save as it is (e.g. tools/fixtures/saves/v98.1413-late.json for the main story / world map)
   Every 5 s it samples: day · hour · prologue step · main-quest step · which game frame is visible · the bot's last action · hero position in the village.
   It reports:
     R1 page errors (top page or any frame)                       R2 stalls: the story step and the hero did not change for 3 minutes (a dead end / freeze for a player)
     R3 bot gaps: the bot said "nothing to press" for 60 s        R4 long main-thread blocks (Long Tasks ≥ 200 ms) while playing
     R5 the route: each step reached and the time it took (prologue → world map → home …)    R6 battles: where and how long (the bot's Auto at ×3)
   --write → docs/audit/AUTOPLAY-RUN-TH.md · --shots → a JPEG at each stall in /tmp/autoplay-*.jpg. REPORT ONLY: exit code 1 only on page errors.
   Starts its own static server. Sound and video are not fetched. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), argv = process.argv, arg = k => { const i = argv.indexOf(k); return i > 0 ? argv[i + 1] : null };
const MIN = +(arg('--minutes') || 12), FROM = arg('--from'), SAVE = arg('--save'), WRITE = argv.includes('--write'), SHOTS = argv.includes('--shots');
const EARLY = path.join(__dirname, 'fixtures/saves/v98.1300-early.json');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
const wait = ms => new Promise(r => setTimeout(r, ms));
const mmss = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');

(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.route(/\.(mp3|ogg|wav|m4a|mp4|webm)(\?|$)/, r => r.abort());
  await ctx.addInitScript(() => { try { window.__lt = []; new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.duration >= 200) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]) }).observe({ type: 'longtask', buffered: true }) } catch (e) { } });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
  p.on('console', m => { if (m.type() === 'error' && /Uncaught|TypeError|ReferenceError|SyntaxError/.test(m.text())) errs.push('frame: ' + m.text().slice(0, 160)) });
  let label = 'New Game';
  await p.goto(BASE + 'tools/fixtures/saves/x');
  if (FROM || SAVE) {
    const fx = JSON.parse(fs.readFileSync(SAVE ? path.resolve(SAVE) : EARLY, 'utf8')), keys = { ...fx.keys };
    if (FROM) { const g = JSON.parse(keys['three-card-forge-v4']); g.minutes = 9 * 60; const ids = await (async () => { const q = await ctx.newPage(); await q.goto(BASE + 'index.html?skipTitle=1'); await q.waitForFunction(() => window.Story?.steps?.length, null, { timeout: 40000 }); const a = await q.evaluate(() => Story.steps.map(s => s.id)); await q.close(); return a })();
      const k = ids.indexOf(FROM); if (k < 0) throw new Error('no prologue step ' + FROM); g.village.story = { ...g.village.story, v: 6, mode: 'active', i: k, data: {}, closed: false }; keys['three-card-forge-v4'] = JSON.stringify(g); label = 'เซฟที่ขั้น ' + FROM }
    else label = 'เซฟ ' + path.basename(SAVE);
    await p.evaluate(kv => { localStorage.clear(); for (const [a, v] of Object.entries(kv)) localStorage.setItem(a, v) }, keys);
    await p.goto(BASE + 'index.html?skipTitle=1'); await wait(9000);
  } else {
    await p.evaluate(() => { localStorage.clear(); sessionStorage.clear() });
    await p.goto(BASE + 'index.html'); await wait(5000);
    await p.locator('#titleScreen button[data-act="new"]').click({ timeout: 20000 });
  }
  await p.waitForFunction(() => !!window.DevWindow, null, { timeout: 30000 }); await p.evaluate(() => DevWindow.fast());
  const t0 = Date.now(), samples = [], stalls = [], gaps = [], route = [];
  let lastKey = '', since = 0, gapSince = null, lastStep = null, fight = null; const fights = [];
  while (Date.now() - t0 < MIN * 60000) {
    await wait(5000);
    const s = await p.evaluate(() => {
      const o = {}; try { o.day = s.day; o.hour = Math.floor((s.minutes || 0) / 60) % 24 } catch (e) { }
      try { const v = Story.state(); o.mode = v?.mode; o.step = v?.mode === 'active' ? Story.steps[v.i]?.id : v?.mode } catch (e) { }
      try { o.mq = window.MainQuests?.current?.(s)?.id || null } catch (e) { }
      o.frame = [...document.querySelectorAll('iframe')].filter(f => f.offsetParent && f.getBoundingClientRect().width > 200).map(f => f.src.split('/').pop().split('?')[0]).pop() || (document.getElementById('titleScreen') ? 'title' : 'index');
      try { o.bot = DevWindow.log()[0] || '' } catch (e) { }
      try { const f = [...document.querySelectorAll('iframe')].find(x => { try { return x.contentWindow.ResumeHook && /village-town/.test(x.src) } catch (e) { return false } }); const h = f?.contentWindow.ResumeHook.get(); if (h) o.hero = [Math.round(h.u * 10) / 10, Math.round(h.v * 10) / 10] } catch (e) { }
      try { o.lt = window.__lt.length } catch (e) { }
      return o;
    }).catch(e => ({ err: e.message.slice(0, 80) }));
    s.t = Math.round((Date.now() - t0) / 1000); samples.push(s);
    const stepKey = (s.step || '') + '|' + (s.mq || '') + '|' + s.frame;
    if (stepKey !== lastStep) { route.push({ t: s.t, step: s.step, mq: s.mq, frame: s.frame, day: s.day }); lastStep = stepKey }
    const fighting = /ต่อสู้|การต่อสู้|ผลการต่อสู้/.test(s.bot || '');
    if (fighting) { if (!fight) fight = { t: s.t, step: s.step, mq: s.mq }; } else if (fight) { fights.push({ ...fight, sec: s.t - fight.t }); fight = null }
    const key = stepKey + '|' + JSON.stringify(s.hero || '') + '|' + s.day + '|' + s.hour + (fighting ? '|' + s.t : '');   /* a battle in progress is not a stall (its length is listed under R6) */
    if (key !== lastKey) { lastKey = key; since = s.t } else if (s.t - since >= 180 && !stalls.find(x => x.since === since)) {
      stalls.push({ since, step: s.step, mq: s.mq, frame: s.frame, bot: s.bot, hero: s.hero });
      if (SHOTS) await p.screenshot({ path: '/tmp/autoplay-stall-' + since + '.jpg', type: 'jpeg', quality: 70 }).catch(() => { });
    }
    if (/ไม่เห็นสิ่งที่ต้องกด/.test(s.bot || '')) { if (gapSince == null) gapSince = s.t; else if (s.t - gapSince >= 60 && !gaps.find(g => g.since === gapSince)) gaps.push({ since: gapSince, step: s.step, frame: s.frame }) } else gapSince = null;
    process.stdout.write(mmss(s.t) + ' ' + JSON.stringify(s) + '\n');
  }
  const lt = await p.evaluate(() => window.__lt || []).catch(() => []);
  const end = samples[samples.length - 1] || {};
  await p.screenshot({ path: '/tmp/autoplay-end.jpg', type: 'jpeg', quality: 70 }).catch(() => { });
  await b.close(); server.close();
  const E = [...new Set(errs)];
  const L = [];
  L.push('# บอทเล่นต่อเนื่อง (S1) · ' + new Date().toISOString().slice(0, 10), '',
    'สร้างโดย `node tools/e2e-autoplay-run.cjs' + (FROM ? ' --from ' + FROM : '') + (SAVE ? ' --save ' + SAVE : '') + ' --minutes ' + MIN + ' --write` · เริ่มจาก: ' + label + ' · บอท ⏩ เร่ง (js/dev-window.js) · เบราว์เซอร์ headless ไม่มี GPU (เวลาเป็นค่าเทียบ ไม่ใช่เครื่องจริง)', '',
    '## สรุป', '',
    '- เล่นไป ' + MIN + ' นาที · จบที่วัน ' + (end.day ?? '?') + ' · บทนำขั้น `' + (end.step ?? '?') + '` · เควสหลัก `' + (end.mq ?? '-') + '` · หน้า `' + (end.frame ?? '?') + '`',
    '- R1 ข้อผิดพลาดในหน้า: ' + (E.length ? E.length + ' แบบ' : '0'),
    '- R2 จุดค้าง (ขั้นเควสและตัวเอกไม่ขยับ 3 นาที): ' + (stalls.length || 0),
    '- R3 บอทไม่เห็นปุ่มให้กด ≥ 60 วินาที: ' + (gaps.length || 0),
    '- R4 งานหนักบล็อกเธรดหลัก ≥ 200 ms: ' + lt.length + ' ครั้ง' + (lt.length ? ' · นานสุด ' + Math.max(...lt.map(x => x[1])) + ' ms' : ''), '');
  if (fight) fights.push({ ...fight, sec: (end.t || 0) - fight.t, open: true });
  L.push('- R6 การต่อสู้: ' + fights.length + ' ครั้ง' + (fights.length ? ' · ' + fights.map(f => (f.step || f.mq || '?') + ' ' + mmss(f.sec) + (f.open ? ' (ยังไม่จบ)' : '')).join(' · ') + ' (บอท Auto · ความเร็ว ×3 · เวลาจริงบนเครื่องไม่มี GPU)' : ''), '');
  if (E.length) L.push('## R1 ข้อผิดพลาด', '', ...E.map(e => '- `' + e.replace(/`/g, "'") + '`'), '');
  if (stalls.length) L.push('## R2 จุดค้าง', '', ...stalls.map(x => '- ' + mmss(x.since) + ' · ขั้น `' + x.step + '` · เควสหลัก `' + (x.mq || '-') + '` · หน้า `' + x.frame + '` · บอท: ' + x.bot + ' · ตัวเอก ' + JSON.stringify(x.hero || null)), '');
  if (gaps.length) L.push('## R3 บอทไม่เห็นปุ่ม', '', ...gaps.map(x => '- ' + mmss(x.since) + ' · ขั้น `' + x.step + '` · หน้า `' + x.frame + '`'), '');
  L.push('## R5 เส้นทางที่เล่นผ่าน', '', '| เวลา | วัน | บทนำ | เควสหลัก | หน้า |', '|---|---|---|---|---|', ...route.map(r => '| ' + mmss(r.t) + ' | ' + (r.day ?? '') + ' | ' + (r.step ?? '') + ' | ' + (r.mq ?? '') + ' | ' + r.frame + ' |'), '');
  console.log('\n' + L.join('\n'));
  if (WRITE) { fs.mkdirSync(path.join(ROOT, 'docs/audit'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'docs/audit/AUTOPLAY-RUN-TH.md'), L.join('\n')); console.log('→ docs/audit/AUTOPLAY-RUN-TH.md') }
  process.exit(E.length ? 1 : 0);
})().catch(e => { console.error('FAIL', e.message); process.exit(2) });
