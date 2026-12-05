/* node tools/e2e-chaos.cjs [--only <scenario>] [--seed N] [--repeat N] [--write] [--check | --write-baseline]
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
     overlay-keys the village map (M) is open; move keys + E / Space must not walk the hero or enter a place under it (I5)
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
    /* a save that goes BACK (day drops / save removed) records who did it: the stack is reported with I4 */
    await ctx.addInitScript(() => { const K = 'three-card-forge-v4', S = Storage.prototype, set = S.setItem, rm = S.removeItem;
      /* kept in sessionStorage: a reload (new game / slot load) would wipe a window variable */
      const note = (why) => { try { const a = JSON.parse(sessionStorage.getItem('chaos.drop') || '[]'); a.push(why + ' @ ' + location.pathname + '\n' + (new Error().stack || '').split('\n').slice(2, 9).join('\n')); set.call(sessionStorage, 'chaos.drop', JSON.stringify(a)) } catch (e) { } };
      S.setItem = function (k, v) { if (this === localStorage && k === K) { try { const o = JSON.parse(localStorage.getItem(K)), n = JSON.parse(v); if (o && n && n.day < o.day) note('day ' + o.day + '→' + n.day) } catch (e) { } } return set.call(this, k, v) };
      S.removeItem = function (k) { if (this === localStorage && k === K) note('removeItem'); return rm.call(this, k) };
      const S2 = S.setItem; S.setItem = function (k, v) { if (this === sessionStorage && /newgame|pendingSlot|PENDING|pending/i.test(k) && k !== 'chaos.drop') note('sessionStorage ' + k + '=' + String(v).slice(0, 60)); return S2.call(this, k, v) } });
    if (process.env.CHAOS_NOAUDIO) await ctx.route(/\.(mp3|ogg|wav|m4a|mp4|webm)(\?|$)/, r => r.abort());
    p.on('pageerror', e => er.push('page: ' + e.message.slice(0, 140)));
    if (process.env.CHAOS_DEBUG) { await ctx.addInitScript(() => { if (window !== window.top) return; const d = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, 'src'); Object.defineProperty(HTMLIFrameElement.prototype, 'src', { configurable: true, get() { return d.get.call(this) }, set(v) { if (/place/.test(String(v))) console.log('[src set] @' + Math.round(performance.timeOrigin + performance.now()) + ' ' + String(v).slice(0, 60) + ' ' + new Error().stack.split('\n').slice(2, 5).map(z => z.trim().replace(/https?:\/\/[^/]+\//, '')).join(' < ')); d.set.call(this, v) } }) });
      p.on('console', m => { if (/^\[(src set|msg)\]/.test(m.text())) console.log('{node ' + Date.now() + '} ' + m.text()) });
      await ctx.addInitScript(() => { if (window !== window.top) return; let last = ''; window.addEventListener('message', e => { const m = e.data; if (m?.source === 'project-a-place') { const k = m.type + (m.type === 'loadprogress' ? '' : ' ' + JSON.stringify(m).slice(0, 80)); if (k !== last) console.log('[msg] ' + Math.round(performance.now()) + ' ' + k + (m.type === 'loadprogress' ? ' ' + m.value : '')); last = k } }, true) }); p.on('framenavigated', f => { if (f !== p.mainFrame() && /place/.test(f.url())) console.log('[frame nav] ' + f.url().slice(-50)) }) }
    if (process.env.CHAOS_DEBUG) { const pend = new Map(); p.on('request', r => { pend.set(r.url(), Date.now()) }); p.on('requestfinished', r => pend.delete(r.url())); p.on('requestfailed', r => { console.log('\n[req failed]', r.url().slice(-70), r.failure()?.errorText); pend.delete(r.url()) }); p.__pend = pend }
    p.on('framenavigated', f => { if (f === p.mainFrame() && process.env.CHAOS_DEBUG) console.log('\n[nav] ' + f.url()) });
    p.on('console', m => { if (m.type() === 'error' && /Uncaught|TypeError|ReferenceError|SyntaxError|RangeError/.test(m.text())) er.push('frame: ' + m.text().slice(0, 140)) });
    await p.goto(BASE + 'tools/fixtures/saves/x'); await p.evaluate(kv => { localStorage.clear(); for (const [a, v] of Object.entries(kv)) localStorage.setItem(a, v) }, keys);
    await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForTimeout(9000);
    return { ctx, p, er };
  }
  const village = p => p.frames().find(f => /village-town\.html/.test(f.url()) && !/battle=1/.test(f.url()));
  const heroAt = async p => { const f = village(p); if (!f) return null; return f.evaluate(() => window.ResumeHook?.ready?.() ? window.ResumeHook.get() : null).catch(() => null) };
  const settle = async p => { /* a player closes what is open: Esc a few times, skips a scene with Esc / Enter */
    /* a place that is still loading (the mash pressed Space at a door) — a player waits for it; stuck longer than 25 s is a finding (I3) */
    /* headless Chromium draws WebGL on the CPU (one core at 100 % while the village, the place and the HUD all render): (a place loads in ~4 s here too; 30–60 s readings before 5 Dec 2026 were the race fixed below)
       where a real device takes ~5 s, so the limit is 90 s and a load over 20 s is only noted (measure on a real device: docs/USER-TODO.md ⑫) */
    /* v98.1425 · the limit is measured in TIME from the first moment the cover is seen: a door press from the mash can land just after the chaos ends (the cover
       appears 0.3 s after settle starts) — the old loop saw "no cover", skipped the wait, then saw the cover and called it stuck after 0 s (false ✗ "ค้างเกิน 90 วิ") */
    const isLoading = () => p.evaluate(() => document.body.classList.contains('scene-loading')).catch(() => false);
    let loading = await isLoading(); if (!loading) { await p.waitForTimeout(800); loading = await isLoading() }
    const t0 = Date.now(); while (loading && Date.now() - t0 < 90000) { await p.waitForTimeout(500); loading = await isLoading() }
    if (Date.now() - t0 > 20000) slowLoad = Math.round((Date.now() - t0) / 1000);
    if (loading) { stuckLoad = true;
      if (process.env.CHAOS_DEBUG) { console.log('\n{node ' + Date.now() + ' settle began ' + t0 + '} [load stuck]', await p.evaluate(() => [...document.querySelectorAll('#villageTownLayer > *')].map(e => e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 30) + (e.hidden ? ' hidden' : '') + (e.querySelector?.('.gl-pct') ? ' pct=' + e.querySelector('.gl-pct').textContent + ' step=' + e.querySelector('.gl-step')?.textContent + ' mip=' + e.querySelector('.mip-track')?.dataset.mipState + ' cls=' + e.querySelector('.mip-track')?.className : '') + (e.tagName === 'IFRAME' ? ' src=' + e.src.split('/').pop().slice(0, 50) : '')).join('\n')));
        for (const f of p.frames()) if (/village-place/.test(f.url())) console.log('[place gate]', await f.evaluate(async () => ({ t: Math.round(performance.now()), origin: Math.round(performance.timeOrigin), nav: (n => n && { fetch: Math.round(n.fetchStart), req: Math.round(n.requestStart), resp: Math.round(n.responseStart), end: Math.round(n.responseEnd) })(performance.getEntriesByType('navigation')[0]), rs: document.readyState, gateOpen: window.__imgGateOpen, veil: !!document.getElementById('imgGateVeil'), vis: document.visibilityState, raf: await Promise.race([new Promise(r => requestAnimationFrame(() => r('raf ok'))), new Promise(r => setTimeout(() => r('raf NONE 2s'), 2000))]) })).catch(e => e.message));
        for (const f of p.frames()) if (/village-place/.test(f.url())) console.log('[place globals]', await f.evaluate(() => ({ ES: typeof EditorStore, PG: !!document.getElementById('playGuardCss'), sc: [...document.scripts].map(x => x.src.split('/').pop().split('?')[0]).join(',') })).catch(e => e.message));
        console.log('[panel]', await p.evaluate(() => { const d = document.getElementById('panel'); return d?.open ? (document.getElementById('panelTitle')?.textContent + ' · ' + d.className + ' · html ' + d.innerHTML.length + ' · canvases ' + d.querySelectorAll('canvas').length) : 'closed' }));
        const bodyClass = await p.evaluate(() => document.body.className); console.log('[body]', bodyClass);
        console.log('[lag top]', await p.evaluate(() => new Promise(r => { const t = performance.now(); let n = 0, worst = 0, last = t; const iv = setInterval(() => { const x = performance.now(); worst = Math.max(worst, x - last - 50); last = x; if (++n >= 20) { clearInterval(iv); r('worst setInterval lag ' + Math.round(worst) + 'ms over 1s · rAF?') } }, 50) })));
        try { const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.start'); await p.waitForTimeout(3000); const { profile } = await c.send('Profiler.stop');
          const self = new Map(), dt = profile.timeDeltas || [], byId = new Map(profile.nodes.map(n => [n.id, n])); (profile.samples || []).forEach((id, i) => { const n = byId.get(id), f = n.callFrame, k = (f.functionName || '(anon)') + ' ' + (f.url || '').split('/').pop().split('?')[0] + ':' + f.lineNumber; self.set(k, (self.get(k) || 0) + (dt[i] || 0)) });
          console.log('[profile top]\n' + [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => '  ' + Math.round(v / 1000) + 'ms ' + k).join('\n')) } catch (e) { console.log('[profile]', e.message) }
        console.log('[cpu]', require('child_process').execSync('top -b -n1 | head -15').toString().split('\n').slice(6, 14).join('\n'));
        await p.waitForTimeout(30000); for (const f of p.frames()) if (/village-place/.test(f.url())) console.log('[place +30s]', await f.evaluate(() => document.readyState + ' scripts=' + document.scripts.length).catch(e => e.message));
        console.log('[fetch test]', await p.evaluate(() => Promise.race([fetch('js/play-guard.js?x=' + Math.random()).then(r => 'ok ' + r.status), new Promise(r => setTimeout(() => r('HANG 4s'), 4000))])).catch(e => e.message));
        try { const c = await p.context().newCDPSession(p); const m = await c.send('Runtime.evaluate', { expression: '1' }); console.log('[cdp ok]') } catch (e) { console.log('[cdp]', e.message) }
        console.log('[pending]', [...(p.__pend || new Map()).entries()].sort((a, b) => a[1] - b[1]).slice(0, 12).map(([u, t]) => u.split('/').pop().slice(0, 50) + ' ' + Math.round((Date.now() - t) / 1000) + 's').join(' · '));
        for (const f of p.frames()) if (/village-place/.test(f.url())) console.log('[place frame]', f.url().slice(-60), await f.evaluate(() => ({ rs: document.readyState, html: document.documentElement.outerHTML.length, scripts: document.scripts.length, last: [...document.scripts].slice(-2).map(x => (x.src || x.textContent.slice(0, 40)).split('/').pop()), res: performance.getEntriesByType('resource').length, nav: performance.getEntriesByType('navigation')[0]?.responseEnd })).catch(e => e.message)) }
      return false }
    for (let t = 0; t < 30; t++) {
      const st = await p.evaluate(() => ({ cs: !!window.Cutscene?.isPlaying?.(), qa: !!document.querySelector('.qa-go'), dlg: document.querySelectorAll('dialog[open]').length, card: !!document.querySelector('.ck-reveal,#itemGet,#vsv') })).catch(() => ({}));
      /* windows INSIDE the visible game frame (the village "enter?" modal, the village map M) — a player closes them with Esc too */
      const f = village(p); st.inner = f ? await f.evaluate(() => document.querySelectorAll('dialog[open]').length + (document.getElementById('townMap') ? 1 : 0)).catch(() => 0) : 0;
      if (!st.cs && !st.qa && !st.dlg && !st.card && !st.inner) return true;
      if (st.qa) await p.keyboard.press('Enter'); else if (st.card) await p.keyboard.press(t % 3 === 2 ? 'Space' : 'Enter');   /* keyboard only: a window a keyboard / pad player cannot close is the bug */
      else if (st.inner && !st.dlg && !st.cs) await p.keyboard.press('Escape'); else await p.keyboard.press(t % 2 ? 'Enter' : 'Escape');
      await p.waitForTimeout(600);
    }
    return false;
  };
  const responsive = async p => { /* I2: some move key moves the hero */
    const place = await p.evaluate(() => [...document.querySelectorAll('iframe')].some(f => !f.hidden && f.getClientRects().length && /village-place|place-interior/.test(f.src))).catch(() => false);
    if (place) return { ok: null, why: 'อยู่ในสถานที่ (กดเข้าประตูระหว่างป่วน) · ยังไม่ตรวจการเดินในสถานที่' };
    const a = await heroAt(p); if (!a) return { ok: null, why: 'ไม่มี iframe หมู่บ้าน/ResumeHook (อยู่หน้าอื่น?)' };
    for (const k of ['d', 'a', 's', 'w']) { await p.keyboard.down(k); await p.waitForTimeout(700); await p.keyboard.up(k); await p.waitForTimeout(250);
      const z = await heroAt(p); if (z && (Math.abs(z.u - a.u) + Math.abs(z.v - a.v)) > 0.05) return { ok: true, why: 'เดินด้วยปุ่ม ' + k.toUpperCase() + ' ได้' } }
    return { ok: false, why: 'กด D/A/S/W ค้าง 0.7 วิ ตัวเอกไม่ขยับ', focus: await p.evaluate(() => document.activeElement?.tagName + (document.activeElement?.id ? '#' + document.activeElement.id : '')) };
  };
  const saveOk = async (p, before) => { const g = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('three-card-forge-v4')) } catch (e) { return 'BAD' } });
    if (!g || g === 'BAD') return 'เซฟอ่านไม่ได้';
    const bad = [['day', g.day], ['coins', g.village?.coins], ['minutes', g.minutes]].filter(([, v]) => !Number.isFinite(+v)).map(([k]) => k); if (bad.length) return 'ค่าในเซฟไม่ใช่ตัวเลข: ' + bad.join(' ');
    if (before && g.day < before.day) { const w = await p.evaluate(() => [...(window.__chaosDrop || []), ...JSON.parse(sessionStorage.getItem('chaos.drop') || '[]')].join('\n---\n')).catch(() => ''); if (w) console.log('\n[day drop]\n' + w); return `วันในเซฟถอยหลัง ${before.day} → ${g.day}` + (w ? ' · ' + w.split('\n').slice(0, 3).join(' ').slice(0, 200) : '') }
    if (before && (g.village?.story?.i ?? 0) < (before.i ?? 0) && g.village?.story?.mode === before.mode) return `ขั้นเรื่องถอยหลัง ${before.i} → ${g.village?.story?.i}`;
    return null };
  const snapSave = p => p.evaluate(() => { try { const g = JSON.parse(localStorage.getItem('three-card-forge-v4')); return { day: g.day, i: g.village?.story?.i, mode: g.village?.story?.mode } } catch (e) { return null } });
  let stuckLoad = false, slowLoad = 0;
  async function check(sc, p, er, extra = '') {
    stuckLoad = false; slowLoad = 0;
    const s1 = await settle(p);
    const r = await responsive(p);
    const dlg = await p.evaluate(() => document.querySelectorAll('dialog[open]').length).catch(() => 0);
    const cs = await p.evaluate(() => !!window.Cutscene?.isPlaying?.()).catch(() => false);
    const sv = await saveOk(p, sc.before);
    if (process.env.CHAOS_DEBUG) console.log('\n[after] ', await p.evaluate(() => { try { return 'same s: ' + (s === window.__origS) + ' · s.day=' + s.day + ' orig.day=' + window.__origS?.day + ' story=' + JSON.stringify(s.village?.story).slice(0, 100) + ' coins=' + s.village?.coins + ' TitleScreen=' + JSON.stringify(window.TitleScreen) } catch (e) { return e.message } }));
    if (process.env.CHAOS_DEBUG) console.log('\n[ItemGet.show]\n' + (await p.evaluate(() => (window.__chaosIG || []).join('\n')).catch(() => '')));
    if (er.length) add(sc.id, 'I1', 'error: ' + [...new Set(er)].slice(0, 3).join(' | '));
    if (r.ok === false) r.state = await p.evaluate(() => { const l = [...document.querySelectorAll('.gl, [class*=gl-]')].find(e => e.querySelector?.('.gl-bar') && !e.hidden && e.getClientRects().length); const fr = [...document.querySelectorAll('iframe')].filter(f => !f.hidden && f.getClientRects().length).map(f => f.id || f.src.split('/').pop().slice(0, 40));
      return (l ? 'จอโหลดค้าง ' + (l.querySelector('.gl-pct')?.textContent || '') + ' mip=' + (l.querySelector('.mip-track')?.dataset.mipState || '-') + ' · ' : '') + 'iframe ที่เห็น: ' + fr.join(',') + (document.body.classList.contains('scene-loading') ? ' · body.scene-loading' : '') }).catch(() => '');
    if (r.ok === false) { add(sc.id, 'I2', r.why + ' · โฟกัส ' + r.focus + (r.state ? ' · ' + r.state : '')); if (process.env.CHAOS_SHOTS) await p.screenshot({ path: path.join(process.env.CHAOS_SHOTS, sc.id + '-' + Date.now() + '.png') }).catch(() => { }) }
    if (!s1 && process.env.CHAOS_DEBUG) console.log('\n[stuck]', await p.evaluate(() => ({ n: document.querySelectorAll('#itemGet').length, cls: document.querySelector('#itemGet')?.className, h: document.querySelector('#itemGet h2')?.textContent, btn: document.querySelector('#itemGet .ig-btn')?.textContent, act: document.activeElement?.outerHTML.slice(0, 160), dlg: [...document.querySelectorAll('dialog[open]')].map(d => d.id), ck: !!document.querySelector('.ck-reveal'), vsv: !!document.querySelector('#vsv'), cs: !!window.Cutscene?.isPlaying?.(), qa: !!document.querySelector('.qa-go') })).catch(e => e.message));
    if (stuckLoad) add(sc.id, 'I3', 'จอโหลดสถานที่ค้างเกิน 90 วิ'); else if (!s1 || cs) add(sc.id, 'I3', cs ? 'คัทซีนยังเล่นอยู่หลังกด Esc/Enter 30 ครั้ง (ค้าง)' : 'ปิดหน้าต่างด้วย Esc/Enter ไม่หมดใน 30 ครั้ง');
    if (dlg > 1) add(sc.id, 'I3', 'หน้าต่าง <dialog> เปิดซ้อน ' + dlg + ' อัน');
    if (sv) add(sc.id, 'I4', sv);
    rows.push({ id: sc.id, ok: !F.some(f => f.key.endsWith(':' + sc.id)) && !er.length && r.ok !== false && s1 && !stuckLoad && !cs && dlg <= 1 && !sv, er: er.length, resp: r.why, dlg, extra: [extra, slowLoad ? `⚠ โหลดสถานที่ ${slowLoad} วิ (headless · วัดเครื่องจริง)` : ''].filter(Boolean).join(' · ') });
  }
  const clickables = p => p.evaluate(() => { const out = []; const vis = e => { const r = e.getBoundingClientRect(); if (r.width < 6 || r.height < 6) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? { x, y } : null };
    for (const e of document.querySelectorAll('button:not([disabled]),[data-hud],.hud-ico,[role=button]')) { const v = vis(e); if (v && !/เริ่มใหม่ทั้งหมด|ลบ|delete|reset/i.test(e.textContent)) out.push(v) }
    for (const fr of document.querySelectorAll('iframe')) { if (fr.hidden) continue; const R = fr.getBoundingClientRect(); try { for (const e of fr.contentDocument.querySelectorAll('button:not([disabled]),.hud-ico,[data-hud]')) { const r = e.getBoundingClientRect(); if (r.width < 6 || /เริ่มใหม่|ลบ/.test(e.textContent)) continue; out.push({ x: R.left + r.left + r.width / 2, y: R.top + r.top + r.height / 2 }) } } catch (x) { } }
    return out.slice(0, 80) });
  const SC = [
    { id: 'spam-click', fix: LATE, run: async p => { for (let t = 0; t < 60; t++) { const cs = await clickables(p); if (cs.length) { const c = cs[Math.floor(rnd() * cs.length)]; await p.mouse.click(c.x, c.y).catch(() => { }) } if (t % 10 === 9) for (const k of ['Enter', 'Space', 'Escape']) await p.keyboard.press(k); await wait(35) } } },
    /* headless Chromium keeps a background tab "visible", so the hide is emulated in every frame: document.hidden / visibilityState = hidden + visibilitychange (timers and requestAnimationFrame still run — the real browser also slows them) */
    { id: 'tab-hide', fix: LATE, run: async p => { const vis = h => Promise.all(p.frames().map(f => f.evaluate(h => { try { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => h ? 'hidden' : 'visible' }); document.dispatchEvent(new Event('visibilitychange')); if (h) window.dispatchEvent(new Event('blur')); else window.dispatchEvent(new Event('focus')) } catch (e) { } }, h).catch(() => { })));
        for (let n = 0; n < 2; n++) { if (n) await p.keyboard.down('d'); await vis(true); await wait(6000); this_hidden.push(await p.evaluate(() => document.visibilityState)); await vis(false); if (n) await p.keyboard.up('d'); await wait(800) } } },
    { id: 'resize', fix: LATE, run: async p => { const S = [[667, 375], [1920, 1080], [812, 375], [1024, 768], [568, 320], [1366, 768], [740, 360], [1280, 720], [915, 412], [2560, 1080], [800, 600], [1280, 720]]; for (const [w, h] of S) { await p.setViewportSize({ width: w, height: h }); await wait(160) } } },
    { id: 'key-mash', fix: LATE, run: async p => { const K = ['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter', 'Escape', 'e', 'q', 'Tab', '1', '2', '3']; const log = []; for (let t = 0; t < 200; t++) { const k = K[Math.floor(rnd() * K.length)]; log.push(k); await p.keyboard.press(k); await wait(15);
        if (process.env.CHAOS_DEBUG === 'keys' && t % 5 === 4) { const d = await p.evaluate(() => { try { const g = JSON.parse(localStorage.getItem('three-card-forge-v4')); return g.day + ' ' + (document.querySelector('#titleScreen,.title-screen')?.offsetParent ? 'TITLE ' : '') + [...document.querySelectorAll('dialog[open],.ck-reveal,#itemGet,#vsv')].map(e => e.id || e.className).join(',') } catch (e) { return 'x' } }); console.log('   ', t, log.slice(-5).join(' '), '→', d) } } } },
    /* v98.1429 · I5 a window that is up owns the keys: the village map (M) is opened, then move keys and the act keys (E / Space) are held —
       the hero must not walk under it and nothing must be entered (found 5 Dec 2026: D / W walked and E / Space entered a house under the map) */
    { id: 'overlay-keys', fix: LATE, run: async p => { const f = village(p); if (!f) return; await p.keyboard.press('m'); await wait(1500);
        const open = () => f.evaluate(() => !!document.getElementById('townMap')).catch(() => false);
        if (!await open()) { add('overlay-keys', 'I5', 'กด M แล้วแผนที่หมู่บ้านไม่เปิด (ทดสอบต่อไม่ได้)'); return }
        const a = await heroAt(p); for (const k of ['d', 'w', 'a', 'e', 'Space']) { await p.keyboard.down(k); await wait(700); await p.keyboard.up(k); await wait(250) }
        const z = await heroAt(p), place = await p.evaluate(() => document.body.classList.contains('scene-loading') || [...document.querySelectorAll('iframe')].some(x => !x.hidden && x.getClientRects().length && /village-place|place-interior/.test(x.src))).catch(() => false);
        if (a && z && Math.abs(z.u - a.u) + Math.abs(z.v - a.v) > 0.05) add('overlay-keys', 'I5', 'แผนที่หมู่บ้านเปิดอยู่ แต่ปุ่มเดินพาตัวเอกเดินข้างใต้');
        if (place) add('overlay-keys', 'I5', 'แผนที่หมู่บ้านเปิดอยู่ แต่ E/Space พาเข้าสถานที่ข้างใต้');
        if (!await open()) add('overlay-keys', 'I5', 'ปุ่มเดิน/E/Space ปิดแผนที่หมู่บ้านไปเอง (ควรปิดด้วย Esc/M เท่านั้น)');
        await p.keyboard.press('Escape'); await wait(500) } },
    { id: 'reload-mid', fix: EARLY, patch: 'goats', run: async p => { await p.waitForFunction(() => window.Cutscene?.isPlaying?.(), null, { timeout: 20000 }).catch(() => { }); await wait(1200); await p.reload(); await wait(9000) } }
  ];
  const this_hidden = [], REPEAT = Math.max(1, +(arg('--repeat') || 1)), seed0 = seed, rate = {};
  /* v98.1429 · --repeat N: the chaos is timing-dependent (a run can pass by luck) → every scenario N times with seeds seed, seed+1, … and the rate of failures is reported (no baseline check then) */
  for (let rep = 0; rep < REPEAT; rep++) for (const sc of SC) {
    if (ONLY && sc.id !== ONLY) continue;
    if (REPEAT > 1) { seed = seed0 + rep; process.stdout.write('[' + (rep + 1) + '/' + REPEAT + ' seed ' + seed + '] ') }
    const nF = F.length;
    let patch = null; if (sc.patch) { const fx = JSON.parse(fs.readFileSync(sc.fix, 'utf8')); patch = g => { g.minutes = 9 * 60; g.village.story = { ...g.village.story, v: 6, mode: 'active', i: sc.stepIndex, data: {}, closed: false } } }
    if (sc.patch) { const { ctx, p } = await boot(LATE); sc.stepIndex = await p.evaluate(id => Story.steps.findIndex(s => s.id === id), sc.patch).catch(() => -1); await ctx.close() }
    const { ctx, p, er } = await boot(sc.fix, patch);
    await settle(p); sc.before = await snapSave(p);
    if (process.env.CHAOS_DEBUG) await p.evaluate(() => { const IG = window.ItemGet; if (IG?.show) { const o = IG.show; IG.show = (l, opt) => { (window.__chaosIG = window.__chaosIG || []).push((l || []).map(x => (x.key || x.id) + '×' + (x.n || 1)).join('+') + ' · ' + new Error().stack.split('\n').slice(2, 5).map(z => z.trim().replace(/https?:\/\/[^/]+\//, '')).join(' < ')); return o(l, opt) } } });
    if (process.env.CHAOS_DEBUG) console.log('\n[boot] memory', await p.evaluate(() => { try { return 's.day=' + s.day + ' story=' + s.village?.story?.mode + '/' + s.village?.story?.i + ' · LS day=' + JSON.parse(localStorage.getItem('three-card-forge-v4')).day } catch (e) { return e.message } }));
    if (process.env.CHAOS_DEBUG) await p.evaluate(() => { try { window.__origS = s; let d = s.day; Object.defineProperty(s, 'day', { configurable: true, enumerable: true, get: () => d, set: v => { if (v < d) (window.__chaosDrop = window.__chaosDrop || []).push('s.day ' + d + '→' + v + '\n' + new Error().stack.split('\n').slice(2, 14).join('\n')); d = v } }) } catch (e) { (window.__chaosDrop = window.__chaosDrop || []).push('hook failed ' + e.message) } });
    process.stdout.write('· ' + sc.id + ' … ');
    if (process.env.CHAOS_DEBUG) console.log('{node ' + Date.now() + '} run start'); try { await sc.run(p, ctx) } catch (e) { er.push('bot: ' + e.message.slice(0, 120)) } if (process.env.CHAOS_DEBUG) console.log('{node ' + Date.now() + '} run end');
    await check(sc, p, er, sc.id === 'tab-hide' ? 'visibility ระหว่างซ่อน: ' + this_hidden.join(',') : '');
    console.log(rows.at(-1).ok ? 'ok' : 'FAIL', '·', rows.at(-1).resp, rows.at(-1).extra || '');
    { const r = rate[sc.id] ||= { n: 0, fail: 0, why: new Set() }; r.n++; if (!rows.at(-1).ok) { r.fail++; F.slice(nF).forEach(f => r.why.add(f.key.split(':')[0])) } }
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
  if (REPEAT > 1) { console.log('\nอัตราเจอ (' + REPEAT + ' รอบ):'); for (const [id, r] of Object.entries(rate)) console.log(`  ${id}: ล้ม ${r.fail}/${r.n}${r.why.size ? ' · ' + [...r.why].join(' ') : ''}`) }
  else require('./lib/audit-baseline.cjs').run('e2e-chaos', F, argv);
  console.log(rows.filter(r => r.ok).length + ' ok · ' + rows.filter(r => !r.ok).length + ' fail');
})().catch(e => { console.error(e); process.exit(1) });
