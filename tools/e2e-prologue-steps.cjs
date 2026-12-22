/* node tools/e2e-prologue-steps.cjs [--step <id>] [--write] [--check | --write-baseline]
   Master Audit ข้อ 4–5 · บอทไล่บทนำทีละขั้น (v98.1414 · ขยาย Master Audit ข้อ (4)): for EVERY step of the prologue (Story.steps of js/story-quests.js)
   a saved game is put at that step (tools/fixtures/saves/v98.1300-early.json with village.story.i = the step) and the REAL game is booted at two hours
   (09:00 · 20:00) the way a player continues a save — cutscenes are skipped and card windows closed like a player would — then:
     B1 no page error                                   B2 the game stays on that step (or finishes it by itself because its check() holds — said, not failed)
     B3 the step tells where to go: Story.questTargets() (person · place · quest spot · exit) or a world-map / menu step
     B4 the village shows at least one gold ◆ or quest object for it (TownQuest.targets() · objects()) at one of the two hours (20:00 is tried only when 09:00 shows nothing) — none at both = a dead-end candidate
     B5 the tracker shows the step's title
   It does NOT walk / talk / fight for the player yet (that part of "play to the end" is still open: TODO ขยาย Master Audit (4)).
   --write → docs/audit/PROLOGUE-BOT-TH.md · findings → BL (tools/lib/audit-baseline.cjs) tool e2e-prologue-steps. ~25 s per step. REPORT ONLY. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const BL = require('./lib/audit-baseline.cjs');
const ROOT = path.join(__dirname, '..'), FIX = path.join(__dirname, 'fixtures/saves/v98.1300-early.json');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null };
const ONLY = arg('--step'), HOURS = [9, 20], WAIT = +(process.env.BOT_WAIT || 8000);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
const findings = [], add = (sev, key, text) => findings.push({ sev, key, text });

(async () => {
  const fx = JSON.parse(fs.readFileSync(FIX, 'utf8'));
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  /* v98.1523 · VIEW=3d runs the same steps on the 3D Fernvale (village-3d.html · software WebGL) */
  const VIEW3D = process.env.VIEW === '3d', { chromium } = require('playwright'), b = await chromium.launch(VIEW3D ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {});
  /* the list of steps, from the game itself */
  let steps; { const c = await b.newContext(), p = await c.newPage(); await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForFunction(() => window.Story?.steps?.length, null, { timeout: 30000 }); steps = await p.evaluate(() => Story.steps.map(s => ({ id: s.id, title: s.title || '', place: s.place || null, talk: s.talk || null, world: /แผนที่โลก/.test(s.hint || '') }))); await c.close() }
  const rows = [];
  for (let k = 0; k < steps.length; k++) {
    const S = steps[k]; if (ONLY && S.id !== ONLY) continue;
    const per = [];
    for (const h of HOURS) {
      if (h !== HOURS[0] && per.length && !per[0].err && per[0].i === k && per[0].marks?.length && !per[0].er.length) break;   /* the second hour only when the first one showed nothing (halves the run) */
      const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(), er = [];
      p.on('pageerror', e => er.push(e.message.slice(0, 140)));
      p.on('console', m => { if (m.type() === 'error' && /Uncaught|TypeError|ReferenceError|SyntaxError/.test(m.text())) er.push('frame: ' + m.text().slice(0, 140)) });
      const g = JSON.parse(fx.keys['three-card-forge-v4']); g.minutes = h * 60; g.village.story = { ...g.village.story, v: 7, mode: 'active', i: k, data: {}, closed: false };
      const keys = { ...fx.keys, 'three-card-forge-v4': JSON.stringify(g), ...(VIEW3D ? { 'fernvale-view-v1': '3d' } : {}) };
      await p.goto(BASE + 'tools/fixtures/saves/x'); await p.evaluate(kv => { localStorage.clear(); for (const [a, v] of Object.entries(kv)) localStorage.setItem(a, v) }, keys);
      await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForTimeout(WAIT * (VIEW3D ? 2 : 1));
      let skips = 0;   /* a player skips the step's opening scene and closes the card windows */
      for (let t = 0; t < 12; t++) {
        const busy = await p.evaluate(() => !!window.Cutscene?.isPlaying?.()).catch(() => false);
        /* quest announcement · card-get window · tips card: only a button that is really ON TOP is pressed (the tips card can sit under a cutscene — a player cannot press it either) */
        const top = await p.evaluate(() => { for (const b of document.querySelectorAll('button')) { if (!/เข้าใจแล้ว|เก็บเข้าสมุดผนึก/.test(b.textContent)) continue; const r = b.getBoundingClientRect(); if (r.width < 4) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2, e = document.elementFromPoint(x, y); if (e && (e === b || b.contains(e))) return { x, y } } return null }).catch(() => null);
        if (top) { await p.mouse.click(top.x, top.y); await p.waitForTimeout(1200); continue }
        if (!busy) break; skips++; const sk = p.locator('text=ข้ามฉาก').first(); if (t % 2 === 0 && await sk.isVisible().catch(() => false)) await sk.click({ timeout: 2000 }).catch(() => { }); else await p.mouse.click(640, 640);   /* skip, then click the text box like a player (the last line of a scene waits for a click; skip alone does not close it) */
        await p.waitForTimeout(1500);
      }
      await p.waitForTimeout(1500);
      const r = await p.evaluate(__K => {
        const st = Story.state(), id = Story.steps[st?.i]?.id ?? (st?.mode === 'done' ? 'done' : null);
        let qt = null; try { qt = Story.questTargets() } catch (e) { qt = { err: e.message } }
        const f = [...document.querySelectorAll('iframe')].find(x => { try { return x.contentWindow.TownQuest } catch (e) { return false } }), w = f?.contentWindow;
        let marks = null; try { marks = w ? [...w.TownQuest.targets().map(t => t.label), ...w.TownQuest.objects().map(o => o.label || o.kind || 'ของเควส')].slice(0, 4) : null } catch (e) { marks = ['err:' + e.message] }   /* ◆ markers + quest objects walking in the village (runaway goats have no ◆, an edge arrow points at them) */
        const prev = Story.steps[st?.i - 1]; let prevDone = false; try { prevDone = !!(prev?.check && prev.check(st.data?.[prev.id] || {})) } catch (e) { }
        const chain = (from, to) => { for (let j = from; j < to; j++) { const x = Story.steps[j], d = st.data?.[x.id] || {}; let ok = false; try { ok = !!(x.skip?.(d) || x.check?.(d)) } catch (e) { } if (!ok) return false } return true };   /* every step passed on the way finished by itself: its check() holds now (caveBack / return: at home) or its skip() is on (hospital: Kier not hurt) */
        return { chainOk: (k0 => st && st.i > k0 && chain(k0, st.i))(__K), acts: (Story.steps[st?.i]?.acts || []).length, i: st?.i, id, mode: st?.mode, qt: qt && { npc: qt.npc || [], place: qt.place || [], spots: (qt.spots || []).length, exit: !!qt.exit, err: qt.err }, marks, frame: w ? (w.location.pathname.split('/').pop()) : null, title: Story.trackerInfo?.().title || '', prevDone, scene: !!window.Cutscene?.isPlaying?.() };
      }, k).catch(e => ({ err: e.message }));
      await ctx.close();
      per.push({ h, er: [...new Set(er)], skips, ...r });
    }
    const key = id => `${id}:${S.id}`;
    for (const x of per) for (const e of x.er.slice(0, 2)) add('✗', key('B1') + ':' + x.h + ':' + e.replace(/[^A-Za-z]/g, '').slice(0, 30), `${x.h}:00 error: ${e}`);
    for (const x of per) if (x.err) add('✗', key('B1') + ':' + x.h + ':read', `${x.h}:00 อ่านสถานะไม่ได้: ${x.err}`);
    const moved = per.filter(x => !x.err && x.i !== k);
    for (const x of moved) { if (x.i < k) add('✗', key('B2') + ':' + x.h, `${x.h}:00 ถอยไปขั้น ${x.id} (i=${x.i})`); else if (!x.chainOk) add('⚠', key('B2') + ':' + x.h, `${x.h}:00 ข้ามไปขั้น ${x.id} (i=${x.i}) ทันทีที่โหลด`) }
    const here = per.filter(x => !x.err && x.i === k);
    const told = here.some(x => x.qt && !x.qt.err && (x.qt.npc.length || x.qt.place.length || x.qt.spots || x.qt.exit));
    const MENU_OK = { bread: 'กินขนมปังจากสมุดผนึก (ไอคอน ตัวเรา/สมุด) — ขั้นสอนเมนู ไม่มีที่ให้เดินไป (อ่านยืนยัน 4 ธ.ค.)', raid: 'ศึกเริ่มจากปุ่ม "⚔ ปกป้องหมู่บ้าน!" บนตัวบอกทาง (acts) — ขั้นต่อสู้ ไม่ใช่การเดิน (อ่านยืนยัน 4 ธ.ค. · ข้อ 4 "กดปุ่ม" ให้ผู้ใช้ตัดสินว่าต้องเดินไปไหม)' };
    if (here.length && !told && !S.world) { if (MENU_OK[S.id]) console.log(`   · ${S.id}: ${MENU_OK[S.id]}`); else if (here.some(x => x.acts)) add('⚠', key('B3'), 'ไม่บอกที่ไป มีแต่ปุ่มบนตัวบอกทาง — อ่านยืนยัน'); else add('⚠', key('B3'), 'ไม่บอกที่ไป (questTargets ว่าง) และไม่มีปุ่ม — ผู้สมัครทางตัน อ่านยืนยัน') }
    if (here.length && told && here.every(x => !x.marks?.length) && !S.world) add('⚠', key('B4'), `ไม่มี ◆ ในหมู่บ้านทั้ง ${HOURS.join(':00 และ ')}:00 — เป้า ${JSON.stringify(here[0].qt)} (คนไม่อยู่/ในห้อง?)`);
    for (const x of here) if (S.title && x.title !== S.title && !x.scene) add('⚠', key('B5') + ':' + x.h, `${x.h}:00 ตัวบอกทางแสดง "${x.title}" ไม่ใช่ "${S.title}"`);
    const mine = findings.filter(f => f.key.split(':')[1] === S.id);
    rows.push({ k, S, per, mine });
    console.log(`${mine.some(f => f.sev === '✗') ? '✗' : mine.length ? '⚠' : '✓'} ${String(k).padStart(2)} ${S.id} — ` + per.map(x => `${x.h}:00 ${x.err ? 'อ่านไม่ได้' : (x.i === k ? '' : '→' + x.id + ' ') + '◆' + (x.marks ? x.marks.length : '—') + (x.skips ? ' ข้ามฉาก' + x.skips : '')}`).join(' · ') + (mine.length ? '\n' + mine.map(f => `     ${f.sev} [${f.key.split(':')[0]}] ${f.text}`).join('\n') : ''));
  }
  await b.close(); server.close();
  const X = findings.filter(f => f.sev === '✗').length, W = findings.length - X;
  console.log(`\nบทนำ ${rows.length} ขั้น · ✗ ${X} · ⚠ ${W}`);
  if (process.argv.includes('--write')) {
    const md = s => String(s).replace(/\|/g, '\\|');
    let o = `# บอทไล่บทนำทีละขั้น (Master Audit ข้อ 4–5)\n\n> สร้างโดย \`node tools/e2e-prologue-steps.cjs --write\` · ${new Date().toISOString().slice(0, 10)} · เซฟฐาน \`tools/fixtures/saves/v98.1300-early.json\` ตั้งไว้ที่แต่ละขั้น · เปิดเกมจริงตอน ${HOURS.map(h => h + ':00').join(' และ ')} · ข้ามฉาก/ปิดหน้าต่างการ์ดแบบผู้เล่น · รายงานอย่างเดียว\n\n`;
    o += `## สรุป\n- ${rows.length} ขั้น · **✗ ${X}** · ⚠ ${W}\n- ✗ = error / ถอยขั้น · ⚠ = ผู้สมัครทางตันที่ต้องอ่านยืนยัน (ไม่มี ◆ ทั้งสองเวลา · ไม่บอกที่ไป · ข้ามขั้นเอง · ตัวบอกทางไม่ตรง)\n- ⏸ ยังไม่ทำ: บอทเดิน/คุย/สู้เองจนจบขั้น (เล่นต่อเนื่องถึงตอนจบ)\n\n`;
    o += `| # | ขั้น | ชื่อ | ${HOURS.map(h => h + ':00').join(' | ')} | ผล |\n|---|---|---|${HOURS.map(() => '---').join('|')}|---|\n`;
    for (const { k, S, per, mine } of rows) o += `| ${k} | \`${S.id}\` | ${md(S.title)} | ${per.map(x => x.err ? 'อ่านไม่ได้' : md(`${x.i === k ? '' : '→ ' + x.id + ' · '}◆ ${x.marks ? x.marks.length : '—'}${x.marks?.length ? ' (' + x.marks.join(', ') + ')' : ''}`)).join(' | ')} | ${mine.length ? mine.map(f => f.sev + ' ' + f.key.split(':')[0]).join(' ') : '✓'} |\n`;
    o += `\n## ข้อพบ\n` + (findings.length ? findings.map(f => `- ${f.sev} \`${f.key.split(':')[1]}\` [${f.key.split(':')[0]}] ${f.text}`).join('\n') : '- ไม่มี') + '\n';
    fs.writeFileSync(path.join(ROOT, 'docs/audit/PROLOGUE-BOT-TH.md'), o); console.log('wrote docs/audit/PROLOGUE-BOT-TH.md');
  }
  BL.run('e2e-prologue-steps', findings);
  if (!process.argv.includes('--check') && !process.argv.includes('--write-baseline') && X) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1) });
