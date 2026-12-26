/* v98.1574 · full-loop autoplay test (Settings → "ทดสอบเล่นครบวงจร" = index.html?skipTitle=1&sandbox=1): the real game plays one round by itself and says what worked.
     walk the 3D town while the camera turns → talk to villagers → in and out of buildings → a fight to its end → the world map
   It plays on a COPY of the save (js/bench-probe.js keeps every write in memory), in which the prologue is over and it is 10 in the morning, so nothing is locked.
   Windows, talk and the fight are answered by the autoplay bot (DevWindow.assist · js/dev-window.js); this file decides where to go and checks that it happened.
   Loads right after bench-probe.js, before the game reads the save. Without a sandbox it does nothing. AutoTest.result() = the last result. */
(function () {
  'use strict';
  if (window !== window.top || !window.__AG_BENCH || !/[?&]sandbox=1\b/.test(location.search)) return;
  const SAVE = 'three-card-forge-v4', KEEP = 'projectA.autoTest', Q = new URLSearchParams(location.search), SLOW = +Q.get('slow') || 1, ONLY = Q.get('steps')?.split(',');   // for the test tool: longer waits on a machine with no graphics chip · only these steps
  let started = false;
  try { const g = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (g?.village) { started = true; g.minutes = 600; g.hp = Math.max(g.hp || 0, 90); if (g.village.story) Object.assign(g.village.story, { mode: 'done', fight: null }); localStorage.setItem(SAVE, JSON.stringify(g)) } } catch (e) { console.warn('[auto-test] save copy', e) }
  for (const k of ['projectA.resume', 'projectA.battleSnap', 'projectA.wmFight', 'town-walk-legacy']) localStorage.removeItem(k);
  localStorage.setItem('fernvale-view-v1', '3d');

  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function until(what, fn, sec) { const end = performance.now() + sec * 1000 * SLOW; for (;;) { let v = null; try { v = fn() } catch (e) { } if (v) return v; if (performance.now() > end) throw Error(what + ' ไม่เกิดขึ้นใน ' + sec * SLOW + ' วินาที' + blocker()); await wait(150) } }
  const T = () => window.VillageTown, town = () => T().frame.contentWindow, V = () => town().V3D, inTown = () => T().getScene() === 'town' && !T().onWorld() && !!V();
  const WINDOWS = 'dialog[open],#cutscene,#questAnnouncement,#gameDialog,#itemGet,#npcTalk:not([hidden])', openWindow = () => document.querySelector(WINDOWS) || town().document.querySelector('dialog[open],#npcTalk:not([hidden])'), quiet = () => !openWindow();
  /* what stood in the way, for the report */
  function blocker() { try { const e = openWindow(); return ' (' + T().getScene() + (e ? ' · หน้าต่างค้าง ' + (e.id || e.className || e.tagName) + ': ' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) : '') + ')' } catch (e) { return '' } }
  /* walk to a place; a talk or a window met on the way ends the walk, so set out again when the hero stands still */
  let left = 0; const setOut = P => {
    const now = performance.now(), v = inTown() && V(); if (!v || !quiet() || town().eval('path.length')) return;
    const there = Math.hypot(v.H.x - P.stand[0], v.H.z - P.stand[1]) < 3;   // at the door: the way in is opening, a second knock would send him in twice
    if (now - left > (there ? 20000 : 4000) * SLOW) { left = now; v.goPlace(P) }
  };
  /* out through the door like a player: the room's own exit, or the walk to the gate of a sub-map */
  let asked = 0; const goOut = () => {
    if (inTown()) return true; if (performance.now() - asked < 6000 || !T().isMarketReady()) return false; asked = performance.now();
    const w = T().marketFrame.contentWindow; if (w.PlaceGuide) w.PlaceGuide.toExit(); else w.Interactables?.all().find(i => i.kind === 'exit')?.run(); return false;
  };
  /* frames of one part of the round, counted in the page that draws it */
  const speed = {};
  async function timed(name, w, job) { const M = w.BenchMeter; M?.start(); try { return await job() } finally { try { const r = M?.stop(); if (r?.frames) (speed[name] ||= []).push(...r.dts) } catch (e) { } } }

  const STEPS = [
    ['เปิดเมือง 3D', async () => { if (!started) throw Error('ยังไม่มีเซฟ · เริ่มเกมก่อน แล้วเปิดจากตั้งค่า'); await until('เมือง 3D', () => !window.TitleScreen?.active && T()?.isTownReady() && inTown() && town().__townDrawnAt, 120); DevWindow.assist(); await wait(1500); await until('หน้าต่างต้อนรับปิด', quiet, 60); return V().PLACES.length + ' สถานที่' }],
    ['เดินในเมืองพร้อมหมุนกล้อง', async () => {
      const w = town(), v = V(); let metres = 0, legs = 0; const angle = () => Math.atan2(v.C.position.x - v.H.x, v.C.position.z - v.H.z), a0 = angle(); let turned = 0;
      await timed('เมือง', w, async () => { for (let i = 0; i < 3; i++) { const x = v.H.x, z = v.H.z; if (!BenchDrive.walkOn(w, i)) continue; const stop = performance.now() + 25000 * SLOW; let last = performance.now();
        while (w.eval('path.length') && performance.now() < stop) { const t = performance.now(); BenchDrive.turn(w, (t - last) / 1000 * .5); last = t; const d = angle() - a0; turned = Math.max(turned, Math.abs(Math.atan2(Math.sin(d), Math.cos(d)))); await wait(30) }
        const d = Math.hypot(v.H.x - x, v.H.z - z); metres += d; if (d > 3) legs++ } });
      if (!legs) throw Error('ตัวเอกไม่ขยับ'); if (turned < .3) throw Error('กล้องไม่หมุน'); return 'เดิน ' + legs + ' ช่วง รวม ' + Math.round(metres) + ' ม. · กล้องหมุนได้' }],
    ['คุยกับชาวบ้าน', async () => {
      const w = town(), H = w.hero, all = w.TownNPC.list().filter(n => !n.inside && !n.hidden && !n.mute).sort((a, b) => Math.hypot(a.u - H.u, a.v - H.v) - Math.hypot(b.u - H.u, b.v - H.v)); if (!all.length) throw Error('ไม่มีชาวบ้านอยู่นอกบ้าน');
      const met = []; let why = null; for (const n of all.slice(0, 4)) { if (met.length === 2) break; try { w.TownNPC.talk(n.id); await until('หน้าต่างคุยกับ' + n.name, () => { const b = w.document.getElementById('npcTalk') || document.getElementById('npcTalk'); return b && !b.hidden }, 40); await until('จบบทคุย', quiet, 40); met.push(n.name || n.id) } catch (e) { why = e } }
      if (!met.length) throw why; return met.join(' · ') }],
    ['เข้าและออกจากอาคาร', async () => {
      const seen = []; for (const key of ['inn', 'market', 'shop']) {
        const P = V().PLACES.find(p => p.key === key); if (!P) continue; await until('กลับมาในเมือง', () => goOut() && quiet(), 40);
        await until('เข้า' + P.name, () => /^place:/.test(T().getScene()) ? T().isMarketReady() : void setOut(P), 90); const w = T().marketFrame.contentWindow; await wait(1200); await timed('ในอาคาร', w, () => wait(2500));
        await until('ออกจาก' + P.name, goOut, 60); seen.push(P.name) }
      if (!seen.length) throw Error('ไม่พบอาคารที่เข้าได้'); return seen.join(' · ') }],
    ['ต่อสู้จนจบ', async () => {
      const fr = document.createElement('iframe'); fr.id = 'autoTestBattle'; fr.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:900';
      fr.src = BattleLauncher.url('wild', { biome: 'grass', seed: 4100, m: 'wolf', ms: 'wolf*1,slime*1', hhp: 100, hmax: 100, title: 'ทดสอบเล่น ·', ...(Q.get('look') ? { look: Q.get('look') } : {}), raw: BattleLauncher.heroQuery(WorldState.game()) });
      let on; const end = new Promise(r => { on = e => { if (e.source === fr.contentWindow && e.data?.type === 'agrenor-battle') r(e.data) }; addEventListener('message', on) });
      try { await BattleLauncher.mount(fr); const w = fr.contentWindow; let flat = false; const res = await timed('สนามรบ', w, async () => { let r = null; end.then(x => { r = x }); return until('จบการต่อสู้', () => { flat = !BenchDrive.is3d(w); BenchDrive.turn(w, .06); return r }, 300) });
        if (flat && w.FieldR18) throw Error('สนามรบ 3D โหลดไม่ทันจบศึก' + (w.FieldR18.failed ? ' (' + w.FieldR18.failed + ')' : '')); const word = { win: 'ชนะ', lose: 'แพ้', flee: 'หนี' }[res.outcome] || res.outcome; return word + ' ใน ' + (res.turns || '?') + ' เทิร์น · ' + (flat ? 'สนามรบพื้นว่าง เพราะเบราว์เซอร์ทดสอบไม่ได้ขอภาพ 3D' : 'สนามรบ 3D หมุนกล้องได้') }
      finally { removeEventListener('message', on); fr.remove(); window.VictoryScreen?.fightUI?.(false) } }],
    ['ออกไปแผนที่โลก', async () => {
      await until('กลับมาในเมือง', () => goOut() && quiet(), 40); const G = V().PLACES.find(p => p.gate); const w = await until('แผนที่โลก', () => { if (!T().onWorld()) return void setOut(G); return T().onWorld() && T().frame.contentWindow.WorldMap && T().frame.contentWindow }, 90); await wait(2000);
      const M = w.WorldMap, at = { ...M.state().pos }, moved = () => { const p = M.state().pos; return p.c !== at.c || p.r !== at.r };
      await timed('แผนที่โลก', w, async () => { const near = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1]]; for (const [c, r] of near) { if (moved()) break; if (!M.busy() && !M.modal()) M.step({ c: at.c + c, r: at.r + r }); await wait(1800 * Math.min(3, SLOW)) } await until('ตัวเอกเดินบนแผนที่', moved, 20) }); return 'เดินบนแผนที่ได้' }]
  ];

  /* ---------- the panel ---------- */
  let box = null, result = null;
  const CSS = `#autoTest{position:fixed;right:14px;top:86px;z-index:2147483000;width:350px;box-sizing:border-box;padding:0 6px 4px;border:30px solid transparent;border-image:url(assets/ui/va-frame.webp) 128 fill/30px stretch;color:#4a2e12;font:14px/1.5 AgThai,VillageThai,"Noto Sans Thai",system-ui,sans-serif;pointer-events:none}
#autoTest b{display:block;font-size:17px;color:#6b2418}#autoTest ol{margin:6px 0;padding:0;list-style:none}#autoTest li{padding:3px 0 3px 22px;position:relative;color:#7a5a2a}#autoTest li::before{content:"";position:absolute;left:4px;top:11px;width:8px;height:8px;border-radius:50%;box-shadow:inset 0 0 0 2px #b8943f}
#autoTest li.now{color:#4a2e12;font-weight:700}#autoTest li.now::before{background:#b8943f}#autoTest li.ok{color:#365a22}#autoTest li.ok::before{background:#4d7a34;box-shadow:none}#autoTest li.no{color:#9b2816}#autoTest li.no::before{background:#a5331f;box-shadow:none}
#autoTest li small{display:block;font-weight:400;color:#6e4a1e}#autoTest .at-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#autoTest button{pointer-events:auto;cursor:pointer;padding:4px 10px;border:8px solid transparent;border-image:url(assets/ui/battle-btn.webp) 14 fill/8px stretch;background:none;color:#fff3d2;font:700 14px/1.2 AgThai,VillageThai,sans-serif}`;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e };
  function paint(rows, title, note) {
    if (!box) { const st = el('style'); st.textContent = CSS; document.head.append(st); box = el('aside'); box.id = 'autoTest'; box.setAttribute('aria-live', 'polite'); document.body.append(box) }
    const ol = el('ol'), acts = el('div', 'at-acts'), back = el('button', '', result ? 'กลับเข้าเกมจริง' : 'หยุดและกลับเข้าเกมจริง'); for (const r of rows) { const li = el('li', r.st, r.name); if (r.info) li.append(el('small', '', r.info)); ol.append(li) }
    back.onclick = () => { location.href = 'index.html' }; acts.append(back);
    if (result) { const c = el('button', '', 'คัดลอกผล'); c.onclick = async () => { try { await navigator.clipboard.writeText(text(result)); c.textContent = 'คัดลอกแล้ว' } catch (e) { c.textContent = 'คัดลอกไม่ได้' } }; const again = el('button', '', 'ทดสอบอีกครั้ง'); again.onclick = () => location.reload(); acts.append(c, again) }
    box.replaceChildren(el('b', '', title), ...(note ? [el('span', '', note)] : []), ol, acts);
  }
  function text(R) { const n = PerfAdvice.fmt.n0; return ['== ทดสอบเล่นครบวงจร · ' + R.v + ' · ' + new Date(R.at).toLocaleString('th-TH') + ' ==', R.title, ...R.rows.map(r => ({ ok: 'ผ่าน', skip: 'ข้าม' }[r.st] || 'ไม่ผ่าน') + ' · ' + r.name + (r.info ? ': ' + r.info : '')), ...R.speed.map(s => 'fps ' + s.name + ': เฉลี่ย ' + n(s.fps) + ' · แย่สุด 1% ' + n(s.low1)), ...(R.quality ? ['คุณภาพภาพในเมืองตอนจบ: ' + R.quality] : []), ...(R.errors.length ? ['ข้อผิดพลาด:', ...R.errors.map(e => '- ' + e)] : ['ไม่มีข้อผิดพลาดในโค้ด'])].join('\n') }
  async function run() {
    const rows = STEPS.map(([name]) => ({ name, st: '', info: '' })); let quality = ''; paint(rows, 'กำลังทดสอบเล่นครบวงจร', 'เล่นบนสำเนาเซฟ เซฟจริงไม่เปลี่ยน');
    for (const [i, [, job]] of STEPS.entries()) {
      if (ONLY && i && !ONLY.includes(String(i + 1))) { rows[i].st = 'skip'; rows[i].info = 'ข้าม'; continue }
      rows[i].st = 'now'; paint(rows, 'กำลังทดสอบเล่นครบวงจร', 'เล่นบนสำเนาเซฟ เซฟจริงไม่เปลี่ยน');
      try { rows[i].info = await job(); rows[i].st = 'ok' } catch (e) { rows[i].info = e.message; rows[i].st = 'no' }
      try { quality = V()?.quality?.() || quality } catch (e) { }
      if (i === 0 && rows[0].st === 'no') { for (const r of rows.slice(1)) { r.st = 'no'; r.info = 'ไม่ได้ทดสอบ' } break }
      if (rows[i].st === 'no' && i < 5) { try { if (/^place:/.test(T().getScene())) T().open(); town().document.querySelectorAll('dialog[open]').forEach(d => d.close()) } catch (e) { } }   // one failed part must not take the next ones with it
    }
    DevWindow.stop(); const bad = rows.filter(r => r.st === 'no').length, ran = rows.filter(r => r.st !== 'skip').length, errors = [...new Set(__AG_BENCH.errors)];
    const spd = Object.entries(speed).map(([name, d]) => ({ name, ...BenchMeter.stats(d) }));
    result = { v: window.GAME_VERSION?.v || '', at: Date.now(), title: bad ? 'ไม่ผ่าน ' + bad + ' จาก ' + ran + ' ข้อ' : errors.length ? 'เล่นครบทุกข้อ แต่พบข้อผิดพลาดในโค้ด ' + errors.length + ' แบบ' : 'ผ่านครบ ' + ran + ' ข้อ', rows, speed: spd, quality, errors };
    try { __AG_REAL.set(KEEP, JSON.stringify(result)) } catch (e) { }
    paint([...rows, ...spd.map(s => ({ st: s.fps >= 30 ? 'ok' : 'no', name: 'fps ' + s.name, info: 'เฉลี่ย ' + Math.round(s.fps) + ' · แย่สุด 1% ' + Math.round(s.low1) }))], result.title, errors[0] || ''); console.log(text(result));
  }
  window.AutoTest = { result: () => result, text: () => result && text(result) };
  addEventListener('load', () => run().catch(e => { console.error('[auto-test]', e) }));
})();
