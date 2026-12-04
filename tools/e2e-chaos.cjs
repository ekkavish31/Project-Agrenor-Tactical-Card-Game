/* node tools/e2e-chaos.cjs [--only <scenario>] [--seed N] [--write] [--check | --write-baseline]
   Master Audit ข้อ 16 "ความทนทาน (Robustness)" · ชั้นที่ 2 = บอทป่วน (ชั้นที่ 1 = tools/audit-robustness.cjs สแกนโค้ด).
   Boots the REAL game from a saved game, does what an impatient player does, then checks the rules that must always hold:
     I1 no page error (top page or any frame)
     I2 the game answers the keyboard again afterwards: Esc×3 to close what is open, then holding a move key (D / A / W / S) moves the hero in the village
        (village iframe ResumeHook.get() u/v changes) — the "เอ๋อ" check
     I3 no pile-up: at most one <dialog open> on the top page · no cutscene still playing 25 s after the chaos (keys skip it)
     I4 the save still parses and keeps its day / coins / story step (no reset, no NaN)
   Scenarios (each on a fresh page · fixed seed → the same presses every run):
     spam-click  60 fast clicks on random visible buttons/HUD icons of the page and the village frame (35 ms apart) + Enter/Space/Esc bursts
     tab-hide    the tab is hidden 6 s (another tab in front · visibilitychange) twice, once in the middle of walking
     resize      12 window sizes in 2 s (phone landscape … wide)
     key-mash    200 random keys from the game's own set (WASD arrows Space Enter Esc E Q Tab digits) 15 ms apart
     reload-mid  the page reloads while a prologue cutscene plays (save at step goats), then the game must come back to that step
   --write → docs/audit/CHAOS-BOT-TH.md · findings ✗ → tools/lib/audit-baseline.cjs (tool e2e-chaos). ~3 min. REPORT ONLY. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), argv = process.argv, arg = k => { const i = argv.indexOf(k); return i > 0 ? argv[i + 1] : null };
const LATE = path.join(__dirname, 'fixtures/saves/v98.1413-late.json'), EARLY = path.join(__dirname, 'fixtures/saves/v98.1300-early.json');
const ONLY = arg('--only'); let seed = +(arg('--seed') || 7);
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff };
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
const F = [], rows = [], add = (sc, inv, text) => F.push({ sev: '✗', key: inv + ':' + sc, text: sc + ' · ' + text });
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch();
  async function boot(fixFile, patch) {
    const fx = JSON.parse(fs.readFileSync(fixFile, 'utf8')), keys = { ...fx.keys };
    if (patch) { const g = JSON.parse(keys['three-card-forge-v4']); patch(g); keys['three-card-forge-v4'] = JSON.stringify(g) }
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(), er = [];
    p.on('pageerror', e => er.push('page: ' + e.message.slice(0, 140)));
    p.on('console', m => { if (m.type() === 'error' && /Uncaught|TypeError|ReferenceError|SyntaxError|RangeError/.test(m.text())) er.push('frame: ' + m.text().slice(0, 140)) });
    await p.goto(BASE + 'tools/fixtures/saves/x'); await p.evaluate(kv => { localStorage.clear(); for (const [a, v] of Object.entries(kv)) localStorage.setItem(a, v) }, keys);
    await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForTimeout(9000);
    return { ctx, p, er };
  }
  const village = p => p.frames().find(f => /village-town\.html/.test(f.url()) && !/battle=1/.test(f.url()));
  const heroAt = async p => { const f = village(p); if (!f) return null; return f.evaluate(() => window.ResumeHook?.ready?.() ? window.ResumeHook.get() : null).catch(() => null) };
  const settle = async p => { /* a player closes what is open: Esc a few times, skips a scene with Esc / Enter */
    for (let t = 0; t < 30; t++) {
      const st = await p.evaluate(() => ({ cs: !!window.Cutscene?.isPlaying?.(), qa: !!document.querySelector('.qa-go'), dlg: document.querySelectorAll('dialog[open]').length, card: !!document.querySelector('.ck-reveal') })).catch(() => ({}));
      if (!st.cs && !st.qa && !st.dlg && !st.card) return true;
      if (st.qa) await p.keyboard.press('Enter'); else if (st.card) { const c = p.locator('button', { hasText: 'เก็บเข้าสมุดผนึก' }).first(); if (await c.isVisible().catch(() => false)) await c.click().catch(() => { }); else await p.keyboard.press('Enter') }
      else await p.keyboard.press(t % 2 ? 'Enter' : 'Escape');
      await p.waitForTimeout(600);
    }
    return false;
  };
  const responsive = async p => { /* I2: some move key moves the hero */
    const a = await heroAt(p); if (!a) return { ok: null, why: 'ไม่มี iframe หมู่บ้าน/ResumeHook (อยู่หน้าอื่น?)' };
    for (const k of ['d', 'a', 's', 'w']) { await p.keyboard.down(k); await p.waitForTimeout(700); await p.keyboard.up(k); await p.waitForTimeout(250);
      const z = await heroAt(p); if (z && (Math.abs(z.u - a.u) + Math.abs(z.v - a.v)) > 0.05) return { ok: true, why: 'เดินด้วยปุ่ม ' + k.toUpperCase() + ' ได้' } }
    return { ok: false, why: 'กด D/A/S/W ค้าง 0.7 วิ ตัวเอกไม่ขยับ', focus: await p.evaluate(() => document.activeElement?.tagName + (document.activeElement?.id ? '#' + document.activeElement.id : '')) };
  };
  const saveOk = async (p, before) => { const g = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('three-card-forge-v4')) } catch (e) { return 'BAD' } });
    if (!g || g === 'BAD') return 'เซฟอ่านไม่ได้';
    const bad = [['day', g.day], ['coins', g.village?.coins], ['minutes', g.minutes]].filter(([, v]) => !Number.isFinite(+v)).map(([k]) => k); if (bad.length) return 'ค่าในเซฟไม่ใช่ตัวเลข: ' + bad.join(' ');
    if (before && g.day < before.day) return `วันในเซฟถอยหลัง ${before.day} → ${g.day}`;
    if (before && (g.village?.story?.i ?? 0) < (before.i ?? 0) && g.village?.story?.mode === before.mode) return `ขั้นเรื่องถอยหลัง ${before.i} → ${g.village?.story?.i}`;
    return null };
  const snapSave = p => p.evaluate(() => { try { const g = JSON.parse(localStorage.getItem('three-card-forge-v4')); return { day: g.day, i: g.village?.story?.i, mode: g.village?.story?.mode } } catch (e) { return null } });
  async function check(sc, p, er, extra = '') {
    const s1 = await settle(p);
    const r = await responsive(p);
    const dlg = await p.evaluate(() => document.querySelectorAll('dialog[open]').length).catch(() => 0);
    const cs = await p.evaluate(() => !!window.Cutscene?.isPlaying?.()).catch(() => false);
    const sv = await saveOk(p, sc.before);
    if (er.length) add(sc.id, 'I1', 'error: ' + [...new Set(er)].slice(0, 3).join(' | '));
    if (r.ok === false) add(sc.id, 'I2', r.why + ' · โฟกัส ' + r.focus);
    if (!s1 || cs) add(sc.id, 'I3', cs ? 'คัทซีนยังเล่นอยู่หลังกด Esc/Enter 30 ครั้ง (ค้าง)' : 'ปิดหน้าต่างด้วย Esc/Enter ไม่หมดใน 30 ครั้ง');
    if (dlg > 1) add(sc.id, 'I3', 'หน้าต่าง <dialog> เปิดซ้อน ' + dlg + ' อัน');
    if (sv) add(sc.id, 'I4', sv);
    rows.push({ id: sc.id, ok: !er.length && r.ok !== false && s1 && !cs && dlg <= 1 && !sv, er: er.length, resp: r.why, dlg, extra });
  }
  const clickables = p => p.evaluate(() => { const out = []; const vis = e => { const r = e.getBoundingClientRect(); if (r.width < 6 || r.height < 6) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? { x, y } : null };
    for (const e of document.querySelectorAll('button:not([disabled]),[data-hud],.hud-ico,[role=button]')) { const v = vis(e); if (v && !/เริ่มใหม่ทั้งหมด|ลบ|delete|reset/i.test(e.textContent)) out.push(v) }
    for (const fr of document.querySelectorAll('iframe')) { if (fr.hidden) continue; const R = fr.getBoundingClientRect(); try { for (const e of fr.contentDocument.querySelectorAll('button:not([disabled]),.hud-ico,[data-hud]')) { const r = e.getBoundingClientRect(); if (r.width < 6 || /เริ่มใหม่|ลบ/.test(e.textContent)) continue; out.push({ x: R.left + r.left + r.width / 2, y: R.top + r.top + r.height / 2 }) } } catch (x) { } }
    return out.slice(0, 80) });
  const SC = [
    { id: 'spam-click', fix: LATE, run: async p => { for (let t = 0; t < 60; t++) { const cs = await clickables(p); if (cs.length) { const c = cs[Math.floor(rnd() * cs.length)]; await p.mouse.click(c.x, c.y).catch(() => { }) } if (t % 10 === 9) for (const k of ['Enter', 'Space', 'Escape']) await p.keyboard.press(k); await wait(35) } } },
    { id: 'tab-hide', fix: LATE, run: async (p, ctx) => { for (let n = 0; n < 2; n++) { if (n) await p.keyboard.down('d'); const o = await ctx.newPage(); await o.goto('about:blank'); await o.bringToFront(); await wait(6000);
        const hid = await p.evaluate(() => document.visibilityState); await o.close(); await p.bringToFront(); if (n) await p.keyboard.up('d'); await wait(800); this_hidden.push(hid) } } },
    { id: 'resize', fix: LATE, run: async p => { const S = [[667, 375], [1920, 1080], [812, 375], [1024, 768], [568, 320], [1366, 768], [740, 360], [1280, 720], [915, 412], [2560, 1080], [800, 600], [1280, 720]]; for (const [w, h] of S) { await p.setViewportSize({ width: w, height: h }); await wait(160) } } },
    { id: 'key-mash', fix: LATE, run: async p => { const K = ['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter', 'Escape', 'e', 'q', 'Tab', '1', '2', '3']; for (let t = 0; t < 200; t++) { await p.keyboard.press(K[Math.floor(rnd() * K.length)]); await wait(15) } } },
    { id: 'reload-mid', fix: EARLY, patch: 'goats', run: async p => { await p.waitForFunction(() => window.Cutscene?.isPlaying?.(), null, { timeout: 20000 }).catch(() => { }); await wait(1200); await p.reload(); await wait(9000) } }
  ];
  const this_hidden = [];
  for (const sc of SC) {
    if (ONLY && sc.id !== ONLY) continue;
    let patch = null; if (sc.patch) { const fx = JSON.parse(fs.readFileSync(sc.fix, 'utf8')); patch = g => { g.minutes = 9 * 60; g.village.story = { ...g.village.story, v: 6, mode: 'active', i: sc.stepIndex, data: {}, closed: false } } }
    if (sc.patch) { const { ctx, p } = await boot(LATE); sc.stepIndex = await p.evaluate(id => Story.steps.findIndex(s => s.id === id), sc.patch).catch(() => -1); await ctx.close() }
    const { ctx, p, er } = await boot(sc.fix, patch);
    await settle(p); sc.before = await snapSave(p);
    process.stdout.write('· ' + sc.id + ' … ');
    try { await sc.run(p, ctx) } catch (e) { er.push('bot: ' + e.message.slice(0, 120)) }
    await check(sc, p, er, sc.id === 'tab-hide' ? 'visibility ระหว่างซ่อน: ' + this_hidden.join(',') : '');
    console.log(rows.at(-1).ok ? 'ok' : 'FAIL', '·', rows.at(-1).resp, rows.at(-1).extra || '');
    await ctx.close();
  }
  await b.close(); server.close();
  for (const f of F) console.log('  ✗ ' + f.text);
  if (argv.includes('--write')) {
    let o = `# บอทป่วน (Master Audit ข้อ 16 ความทนทาน · ชั้นที่ 2)\n\n> \`node tools/e2e-chaos.cjs --write\` · ${new Date().toISOString().slice(0, 10)} · เกมจริงจากเซฟ \`tools/fixtures/saves/\` · seed ${arg('--seed') || 7}\n\n| สถานการณ์ | ผล | หลังป่วน: เดินด้วยคีย์ | หมายเหตุ |\n|---|---|---|---|\n`;
    for (const r of rows) o += `| ${r.id} | ${r.ok ? '✓' : '✗'} | ${r.resp} | ${r.extra || ''}${r.er ? ' · error ' + r.er : ''} |\n`;
    o += `\n## ข้อพบ\n${F.map(f => '- ✗ ' + f.text).join('\n') || 'ไม่พบ'}\n\n## กฎที่ตรวจ\nI1 ไม่มี error · I2 หลังป่วน (Esc ปิดของที่เปิด) กดปุ่มเดินแล้วตัวเอกขยับ · I3 ไม่มีหน้าต่างซ้อน/คัทซีนค้าง · I4 เซฟอ่านได้ ไม่ถอยหลัง\n\n## ⏸ ยังไม่ครอบ\n- แผนที่โลก · สนามรบ · ร้าน/บริการ · ทางแยก (บอทยังป่วนแค่หมู่บ้าน+คัทซีนบทนำ)\n- จอสัมผัส (แตะรัว · สองนิ้ว) · จอย\n- ปิดแท็บ/เบราว์เซอร์กลางการเซฟ (เขียน localStorage ไม่ครบ)\n`;
    fs.writeFileSync(path.join(ROOT, 'docs/audit/CHAOS-BOT-TH.md'), o); console.log('written docs/audit/CHAOS-BOT-TH.md');
  }
  require('./lib/audit-baseline.cjs').run('e2e-chaos', F, argv);
  console.log(rows.filter(r => r.ok).length + ' ok · ' + rows.filter(r => !r.ok).length + ' fail');
})().catch(e => { console.error(e); process.exit(1) });
