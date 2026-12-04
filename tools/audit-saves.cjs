/* node tools/audit-saves.cjs [--name <fixture>] [--check | --write-baseline]
   Master Audit ข้อ 6 · เซฟเก่า (v98.1414): loads every old save in tools/fixtures/saves/*.json into TODAY's game and checks nothing is lost.
   Fixtures: real saves made by older versions (tools/make-save-fixture.cjs · v98.913 → now) + hand-made shapes older than the git history (legacy-*).
   For each fixture: a fresh browser profile gets the fixture's localStorage keys → index.html?skipTitle=1 (the game reads the save as a player's would)
   → checks → reload → the same checks again + nothing changed between the two loads (a migration that runs twice duplicates or loses things).
     S1 no page error (main page, and uncaught errors in the game frames)     S2 schema = SaveSchema.LATEST · village.version 8
     S3 hero name · coins · day kept                                          S4 bag: no item count went down
     S5 cards: no count in cardPool went down (except the documented starter swap of starter-kit.js:20)
     S6 prologue: the same STEP ID as in the old version (the save stores an index — a step inserted since then moves old saves)
     S7 main story stage kept                                                  S8 the second load = the first (idempotent)
     S9 hand-made expectations of legacy-* (migrated fields · village memory keeps only valid events)
   REPORT ONLY. Starts its own static server. Findings ✗ → BL (tools/lib/audit-baseline.cjs) · tool name audit-saves. ~15 s per fixture. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const BL = require('./lib/audit-baseline.cjs');
const ROOT = path.join(__dirname, '..'), DIR = path.join(__dirname, 'fixtures/saves');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null };
const ONLY = arg('--name');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
const findings = [], add = (sev, key, text) => findings.push({ sev, key, text });
const WAIT = +(process.env.SAVE_WAIT || 9000);

/* what the game holds after a load: only fields a player would miss (the clock moves by itself, so minutes are not compared) */
const READ = () => {
  const v = s.village || {}, st = v.story || null, steps = window.Story?.steps || [];
  let mind = null; for (const f of [window, ...Array.from(window.frames)]) { try { if (f.VillageMind?.create) { const m = f.VillageMind.create().state; mind = { v: m.v ?? null, events: (m.events || []).length }; break } } catch (e) { } }   /* the village frame's own loader (js/village-mind.js migrate) */
  return { schema: s.schema ?? null, latest: window.SaveSchema?.LATEST ?? null, vver: v.version ?? null, mode: s.mode, hero: v.heroName ?? null, coins: v.coins ?? null, day: s.day, wins: s.wins, essence: s.essence, levels3: (s.levels || []).slice(0, 3),
    bag: v.bag || {}, pool: v.cardPool || null, starterRev: v.starterRev ?? null, gearOk: (v.companions || []).every(c => !c.gear || !!c.gear.kind), settings: !!v.settings,
    story: st ? { v: st.v, mode: st.mode, i: st.i, id: steps[st.i]?.id ?? null } : null, stepIdx: Object.fromEntries(steps.map((x, i) => [x.id, i])), prevDone: (() => { const x = st && steps[st.i - 1]; try { return !!(x && typeof x.check === 'function' && x.check(st.data?.[x.id] || {})) } catch (e) { return false } })(), xp: (v.character?.xp || 0) + (v.character?.level || 1) * 1000, main: v.main?.stage ?? null, mind };
};

(async () => {
  const files = fs.readdirSync(DIR).filter(f => f.endsWith('.json') && (!ONLY || f === ONLY + '.json')).sort();
  if (!files.length) { console.error('ไม่มี fixture ใน ' + path.relative(ROOT, DIR)); process.exit(2) }
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch(); const rows = [];
  for (const file of files) {
    const fx = JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8')), N = fx.name, ex = fx.expect || {};
    const did = fx.did || [], want = { step: ex.storyStep || (did.find(d => /^prologue:/.test(d)) || '').slice(9) || null, main: (did.find(d => /^main:/.test(d)) || '').slice(5) || null };
    const before = (() => { try { return JSON.parse(fx.keys['three-card-forge-v4'] || 'null') } catch (e) { return null } })();
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(), er = [];
    p.on('pageerror', e => er.push(e.message.slice(0, 140)));
    p.on('console', m => { if (m.type() === 'error' && /Uncaught|TypeError|ReferenceError|SyntaxError/.test(m.text())) er.push('frame: ' + m.text().slice(0, 140)) });
    await p.goto(BASE + 'tools/fixtures/saves/' + file);   /* same origin, so localStorage is the game's */
    await p.evaluate(k => { localStorage.clear(); for (const [a, v] of Object.entries(k)) localStorage.setItem(a, v) }, fx.keys);
    const loads = [];
    for (let n = 0; n < 2; n++) { if (n) await p.reload(); else await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForTimeout(WAIT);
      for (let k = 0; k < 6; k++) { const btn = p.locator('button', { hasText: 'เก็บเข้าสมุดผนึก' }).first(); if (!(await btn.isVisible().catch(() => false))) break; await btn.click().catch(() => { }); await p.waitForTimeout(1500) }   /* close the card-get windows a catch-up shows (js/starter-kit.js sigOne waits for the player's button), as a player would */
      loads.push(await p.evaluate(READ).catch(e => ({ err: e.message }))) }
    await ctx.close();
    const [a, c] = loads, bad = (sec, id, text) => add('✗', `${sec}:${N}:${id}`, text);
    if (a.err || c.err) { bad('S1', 'read', 'อ่านสถานะเกมไม่ได้ — ' + (a.err || c.err)); rows.push([N, '✗ โหลดไม่ขึ้น']); continue }
    for (const e of [...new Set(er)].slice(0, 3)) bad('S1', e.replace(/[^A-Za-z]/g, '').slice(0, 40), 'error ตอนโหลด: ' + e);
    if (a.schema !== a.latest) bad('S2', 'schema', `schema ${a.schema} ≠ ${a.latest}`);
    if (a.vver !== 8) bad('S2', 'village', `village.version ${a.vver} ≠ 8`);
    const bv = before?.village;
    if (bv?.heroName && a.hero !== bv.heroName) bad('S3', 'hero', `ชื่อตัวเอก "${bv.heroName}" → "${a.hero}"`);
    if (bv && Number.isFinite(bv.coins) && a.coins < bv.coins) bad('S3', 'coins', `เงิน ${bv.coins} → ${a.coins}`);
    if (before && Number.isFinite(before.day) && before.village && a.day < before.day) bad('S3', 'day', `วัน ${before.day} → ${a.day}`);
    for (const [k, n] of Object.entries(bv?.bag || {})) if ((a.bag[k] || 0) < n) bad('S4', k, `กระเป๋า ${k} ${n} → ${a.bag[k] || 0}`);
    const starterSwap = bv?.starterKit === 1 && (bv.starterRev || 0) < 3;   /* documented: starter-kit.js:20 replaces the untouched OLD starter */
    if (!starterSwap) for (const g of ['movement', 'combat']) for (const [k, n] of Object.entries(bv?.cardPool?.[g] || {})) if ((a.pool?.[g]?.[k] || 0) < n) bad('S5', g + '.' + k, `การ์ด ${g}.${k} ${n} → ${a.pool?.[g]?.[k] || 0}`);
    if (want.step === 'done') { if (a.story?.mode !== 'done') bad('S6', 'done', `บทนำจบแล้วในเซฟเดิม แต่ตอนนี้ mode = ${a.story?.mode} (ขั้น ${a.story?.id})`) }
    else if (want.step && a.story?.id !== want.step) {   /* a step whose check() already holds at home (caveBack: !onWorld) finishes by itself on load — one step ahead is play, not a lost position */
      const wi = a.stepIdx?.[want.step] ?? -1;
      if (!(a.prevDone && a.story?.i === wi + 1)) bad('S6', want.step, `บทนำ: เซฟเดิมอยู่ขั้น "${want.step}" → โหลดแล้วอยู่ขั้น "${a.story?.id}" (i=${a.story?.i})`);
      else console.log(`   · ${N}: ขั้น "${want.step}" ผ่านเองตอนโหลด (check() จริงที่บ้าน) → "${a.story?.id}"`) }
    if (want.main && a.main !== want.main) bad('S7', want.main, `เรื่องหลัก ${want.main} → ${a.main}`);
    for (const k of ['schema', 'hero', 'coins', 'day', 'bag', 'pool', 'story', 'main', 'starterRev']) { const x = JSON.stringify(a[k]), y = JSON.stringify(c[k]); if (x !== y) bad('S8', k, `โหลดครั้งที่สองไม่เท่าครั้งแรก (${k}): ${x.slice(0, 160)} → ${y.slice(0, 160)}`) }
    if (ex.day != null && a.day !== ex.day) bad('S9', 'day', `วัน ${ex.day} → ${a.day}`);
    if (ex.essence != null && a.essence !== ex.essence) bad('S9', 'essence', `แก่นพลัง ${ex.essence} → ${a.essence}`);
    if (ex.essenceToXp && !(a.essence === 0 && a.xp > 1000)) bad('S9', 'essenceXp', `แก่นพลังเดิมต้องกลายเป็น EXP (village-core.js:22) · essence ${a.essence} · xp ${a.xp - 1000}`);
    if (ex.wins != null && a.wins !== ex.wins) bad('S9', 'wins', `ชนะ ${ex.wins} → ${a.wins}`);
    if (ex.levels3 && JSON.stringify(a.levels3) !== JSON.stringify(ex.levels3)) bad('S9', 'levels', `เลเวล ${ex.levels3} → ${a.levels3}`);
    if (ex.mode && a.mode !== ex.mode) bad('S9', 'mode', `mode ${ex.mode} → ${a.mode}`);
    if (ex.starterRev != null && a.starterRev !== ex.starterRev) bad('S9', 'starterRev', `starterRev → ${a.starterRev}`);
    if (fx.scenario === 'legacy' && N === 'legacy-schema12') { if (!a.gearOk) bad('S9', 'gear', 'อุปกรณ์เพื่อนร่วมทางที่ไม่มีชนิดยังค้าง'); if (!a.settings) bad('S9', 'settings', 'ไม่มี village.settings') }
    if (ex.mindEvents != null) { if (!a.mind?.v) add('⚠', `S9:${N}:mind`, 'ความจำชาวบ้านยังไม่ถูกเขียนใหม่หลังโหลด (migrate ไม่ได้รัน) — ไม่ได้ตรวจ'); else if (a.mind.events !== ex.mindEvents) bad('S9', 'mind', `ความจำชาวบ้าน: เหตุการณ์ที่ใช้ได้ ${ex.mindEvents} → ${a.mind.events}`) }
    const mine = findings.filter(f => f.key.split(':')[1] === N);
    rows.push([N, `${fx.from?.version || fx.from?.rev} · ${fx.scenario}`, mine.filter(f => f.sev === '✗').length ? '✗ ' + mine.filter(f => f.sev === '✗').length : '✓', `บทนำ ${a.story?.id ?? '—'} (${a.story?.mode ?? '—'}) · เรื่องหลัก ${a.main ?? '—'} · เงิน ${a.coins} · วัน ${a.day}`]);
    console.log((mine.some(f => f.sev === '✗') ? '✗ ' : '✓ ') + N + (mine.length ? '\n' + mine.map(f => `   ${f.sev} [${f.key.split(':')[0]}] ${f.text}`).join('\n') : ''));
  }
  await b.close(); server.close();
  console.log(`\nเซฟ ${files.length} ไฟล์ · ✗ ${findings.filter(f => f.sev === '✗').length} · ⚠ ${findings.filter(f => f.sev !== '✗').length}`);
  BL.run('audit-saves', findings);
  if (!process.argv.includes('--check') && !process.argv.includes('--write-baseline') && findings.some(f => f.sev === '✗')) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1) });
