/* v98.1701 · F2 opens / closes it (one key; Ctrl+Shift+D still works), and so does ตั้งค่า → เครื่องมือผู้พัฒนา (js/settings.js). Every game page must load this file: the 3D town and
   the 3D world map did not, so the key was lost while one of them had the keyboard focus (user, 27 Dec 2026: "CTRL SHIFT D แล้วมันไม่เรียก").
   v98.1473 · Developer window — Ctrl+Shift+D anywhere in the game (the village / place / battle frames hand the key to the top page).
   Buttons: ▶ เล่นแทน (the game plays itself at normal pace) · ⏩ เร่ง (the same, fast: short pauses, battle speed ×3, cutscenes fast-forward)
            ⏹ หยุด · 📊 ตรวจประสิทธิภาพ (js/speed-check.js · SpeedCheck.start() in the visible game frame — its only trigger since v98.1473).
   The autoplay bot does what a player does, one step per tick, looking at every same-origin frame (deepest first):
     game windows (confirm / alert: never says yes to a question that wipes something) · the quest announcement · cutscenes · NPC talk (sometimes asks a random topic)
     · item / victory / battle-talk / facing / condition screens (Enter) · lesson cards (เข้าใจแล้ว) · any choice list (a random choice) · a place card at a door (the highlighted button)
     · battles (TownBattle.dev.auto: the battle's own Auto, also in the tutorial fights) · free walking: the quest tracker's "เดินอัตโนมัติ", else TownQuest.guide().
   v98.1574 · 3D town (village-3d.html), free battle camera and rooms: the bot looks around while it walks and fights (js/bench-drive.js), strolls when the quest gives no target
     (a villager, then a building, then the next one) and walks out of a room again. DevWindow.assist() = only the answers (windows, talk, fights): js/auto-test.js does the walking.
   What it did is listed in the window (last 12 steps). Nothing is saved by this file; the game saves as it always does. */
(function () {
  'use strict';
  const isChord = e => (e.key === 'F2' && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.metaKey) || e.ctrlKey && e.shiftKey && !e.altKey && !e.metaKey && (e.code === 'KeyD' || e.key === 'D' || e.key === 'd');
  let TOP = window;
  try { if (window.top !== window && window.top.document) TOP = window.top } catch (e) { TOP = window }
  /* key-ok: F2 and Ctrl+Shift+D (developer window) — no game key uses them */
  addEventListener('keydown', e => {
    if (!isChord(e)) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return;
    try { (TOP.DevWindow || window.DevWindow)?.toggle() } catch (x) { }
  }, true);
  if (TOP !== window) return;   // inside a game frame: only the key forwarder above

  /* ---------- frames and visibility ---------- */
  function frames() {
    const out = [], walk = (w, depth) => { let d; try { d = w.document; if (!d || !d.body) return } catch (e) { return } out.push({ w, d, depth }); for (let i = 0; i < w.frames.length; i++) walk(w.frames[i], depth + 1) };
    walk(window, 0); return out.sort((a, b) => b.depth - a.depth);
  }
  const shown = el => {
    if (!el || !el.isConnected || el.closest('[hidden]')) return false;
    const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false;
    const w = el.ownerDocument.defaultView;
    for (let x = el; x && x.nodeType === 1; x = x.parentElement) { const s = w.getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false }
    return frameShown(w);
  };
  function frameShown(w) {
    if (w === window) return true;
    let fe; try { fe = w.frameElement } catch (e) { return false } if (!fe) return false;
    const r = fe.getBoundingClientRect(); if (r.width < 50 || r.height < 50) return false;
    const pw = fe.ownerDocument.defaultView, hit = fe.ownerDocument.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (hit && hit !== fe && !hit.closest?.('#devWin,#devBadge')) { const s = pw.getComputedStyle(fe); if (s.display === 'none' || s.visibility === 'hidden') return false }
    for (let x = fe; x && x.nodeType === 1; x = x.parentElement) { const s = pw.getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false }
    return frameShown(pw);
  }
  /* the element is really on top where a player would click it (not covered by another layer) */
  function onTop(el) {
    if (!shown(el)) return false;
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, d = el.ownerDocument;
    if (x < 0 || y < 0 || x > d.defaultView.innerWidth || y > d.defaultView.innerHeight) return false;
    const hit = d.elementFromPoint(x, y); return !!hit && (el === hit || el.contains(hit) || !!hit.closest?.('#devWin,#devBadge'));
  }
  const $ = (d, sel) => { for (const el of d.querySelectorAll(sel)) if (shown(el)) return el; return null };
  const btns = (root) => [...root.querySelectorAll('button,[role=button]')].filter(b => !b.disabled && b.getAttribute('aria-disabled') !== 'true' && onTop(b));
  const label = b => (b.textContent || b.title || b.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
  /* buttons a player would not press to move the game on: close / cancel / not now / wipe the save / leave */
  const CANCEL = /^(✕|×|x)$|ปิด|ยกเลิก|ยังไม่|ไม่ใช่ตอนนี้|ไว้ก่อน|^กลับ|ข้าม|ล้าง|ลบ|เริ่มใหม่|รีเซ็ต|ทิ้ง|หนี|ยอมแพ้|ออกจากเกม|สำรองเซฟ|นำเข้าเซฟ/;
  const isCancel = b => CANCEL.test(label(b)) || /(^|[\s-])(x|close|no|cancel|back|sec-x|nt-x|stk-x)([\s-]|$)/.test(String(b.className)) || b.hasAttribute('data-close') || b.hasAttribute('data-no');
  const RISKY = /ล้าง|ลบ|เริ่มใหม่|ทิ้ง|รีเซ็ต|reset|delete|ขาย|หนี|ยอมแพ้/i;

  /* ---------- input a player gives ---------- */
  function press(w, key) {
    const d = w.document, t = (d.activeElement && d.activeElement !== d.body && d.activeElement.isConnected) ? d.activeElement : d.body;
    const code = key === ' ' ? 'Space' : key.length === 1 ? 'Key' + key.toUpperCase() : key;
    for (const type of ['keydown', 'keyup']) t.dispatchEvent(new w.KeyboardEvent(type, { key, code, bubbles: true, cancelable: true }));
  }
  function click(b) {
    const w = b.ownerDocument.defaultView, r = b.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0, pointerId: 1, pointerType: 'mouse', isPrimary: true };
    try { b.dispatchEvent(new w.PointerEvent('pointerdown', o)); b.dispatchEvent(new w.MouseEvent('mousedown', o)); b.dispatchEvent(new w.PointerEvent('pointerup', o)); b.dispatchEvent(new w.MouseEvent('mouseup', o)) } catch (e) { }
    b.click();
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- the bot ---------- */
  let mode = null, assist = false, timer = 0, lastWalk = 0, lastAct = '', same = 0, battleOn = new WeakSet();
  const log = [];
  function note(t) { if (t === lastAct) { same++; if (log[0]) log[0].n = same + 1; render(); return } lastAct = t; same = 0; log.unshift({ t, at: new Date(), n: 1 }); if (log.length > 12) log.pop(); render() }

  const RULES = [
    /* v98.1483 · New Game (js/title-screen.js): the loading screen's "press any key" gate · the prologue narration · the two-siblings name form (a random lead, default names).
       Without this the bot waited for ever on "กดปุ่มใดก็ได้เพื่อไปต่อ" after New Game (found by tools/e2e-autoplay-run.cjs) */
    (f) => { if (f.w !== window) return;
      const gate = $(f.d, '.gl-press'); if (gate) { press(f.w, 'Enter'); return 'หน้าโหลด "กดปุ่มใดก็ได้" → กด' }
      const nm = $(f.d, '#titleScreen .ts-name'); if (nm) { const go = nm.querySelector('.ts-go');
        if (go && !go.disabled) { click(go); return 'ตั้งชื่อสองพี่น้อง → เริ่มการผจญภัย' }
        const g = pick([...nm.querySelectorAll('.ts-g')].filter(shown)); if (g) { click(g); return 'เลือกตัวเอกนำแบบสุ่ม: ' + label(g).slice(0, 20) } return }
      const st = $(f.d, '#titleScreen .ts-story'); if (st) { press(f.w, 'Enter'); st.dispatchEvent(new f.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); return 'บทนำเปิดเกม → ถัดไป' } },
    /* v98.1483 · menu steps of the prologue (no ◆ to walk to): "หิวแล้ว" (bread) = open the seal book → ของใช้ → ใช้ the bread, as its hint says */
    (f) => { if (f.w !== window || typeof f.w.openPanel !== 'function') return; let id = ''; try { const st = f.w.Story?.state?.(); id = st?.mode === 'active' ? f.w.Story.steps[st.i]?.id : '' } catch (e) { }
      if (id !== 'bread' || $(f.d, '#cutscene,#questAnnouncement,#gameDialog')) return;
      const use = [...f.d.querySelectorAll('#panel[open] [data-use]')].find(b => /bread|mayBread|smallPumpkin/i.test(b.dataset.use)) || f.d.querySelector('#panel[open] [data-use]');
      if (use && onTop(use)) { click(use); setTimeout(() => { try { f.d.getElementById('panel')?.close() } catch (e) { } }, 1500); return 'สมุดผนึก → ใช้ "' + use.dataset.use + '" (ขั้นหิวแล้ว)' }
      if (!$(f.d, '#panel[open]')) { try { f.w.openPanel('bag'); return 'เปิดสมุดผนึก (ขั้นหิวแล้ว)' } catch (e) { } } },
    /* game windows replacing alert / confirm */
    (f) => { const g = $(f.d, '#gameDialog'); if (!g) return; const msg = label(g.querySelector('p') || g); const no = g.querySelector('[data-no]'), ok = g.querySelector('[data-ok]');
      if (no && RISKY.test(msg)) { click(no); return 'ตอบ "ยกเลิก": ' + msg.slice(0, 40) } click(ok); return 'ตอบ "ตกลง": ' + msg.slice(0, 40) },
    (f) => { const q = $(f.d, '#questAnnouncement'); if (!q) return; const b = btns(q).filter(b => !isCancel(b)).pop(); if (b) click(b); else press(f.w, 'Enter'); return 'ประกาศเควส → ถัดไป' },
    (f) => { const c = $(f.d, '#cutscene'); if (!c) return; const opt = [...c.querySelectorAll('.cs-ask .cs-opt:not(.quiet)')].filter(b => !b.disabled); if (opt.length) { const b = pick(opt); b.click(); return 'ฉากสนทนา → เลือกแบบสุ่ม: "' + b.innerText.split('\n')[0].slice(0, 30) + '"' } press(f.w, 'Enter'); return 'ฉากเนื้อเรื่อง → ถัดไป' },
    (f) => { const t = $(f.d, '#npcTalk'); if (!t) return; const ask = btns(t.querySelector('[data-ask]') || t).filter(b => t.querySelector('[data-ask]')?.contains(b));
      if (ask.length && Math.random() < .25 && !t.dataset.devAsked) { t.dataset.devAsked = '1'; const b = pick(ask); click(b); return 'คุยกับ NPC → ถามเรื่อง "' + label(b).slice(0, 24) + '" (สุ่ม)' }
      const n = t.querySelector('.nt-next'); if (n && onTop(n)) click(n); else press(f.w, 'Enter'); return 'คุยกับ NPC → ถัดไป' },
    (f) => { for (const id of ['#btTalk', '#itemGet', '#vsv', '#fbCond', '#fbFace']) { const e = $(f.d, id); if (e) { press(f.w, 'Enter'); return { '#btTalk': 'บทพูดในการต่อสู้', '#itemGet': 'ได้ไอเทม', '#vsv': 'หน้าสรุปผลการต่อสู้', '#fbCond': 'เช็กเงื่อนไขการต่อสู้', '#fbFace': 'เลือกทิศหันหน้า' }[id] + ' → ถัดไป' } } },
    /* lesson / tip cards: their one "เข้าใจแล้ว" */
    (f) => { for (const e of f.d.querySelectorAll('#fbCoach,#tipCard,.game-tip,.starter-kit,#starterKit')) { if (!shown(e)) continue; const bs = btns(e).filter(b => !/^(✕|×)$/.test(label(b)) && !b.hasAttribute('data-prev')), b = bs.find(b => b.hasAttribute('data-next')) || bs[0];   /* v98.1480 · a paged tip card: always forward (it used to press ‹ ย้อน on page 2 and loop forever) */ if (b) { click(b); return 'บทเรียน/คำแนะนำ' + (e.id ? ' #' + e.id : '') + ' → "' + label(b).slice(0, 20) + '"' } } },
    /* a choice list or any open window: a random choice when it offers several, else the highlighted / only button */
    (f) => {
      const wins = [...f.d.querySelectorAll('dialog[open],[role=dialog],[aria-modal=true],.wm-modal,.place-card,#placeCard,#villageDialog')].filter(shown);
      for (const e of wins.reverse()) {
        if (e.closest('#devWin')) continue;
        const go = btns(e).filter(b => !isCancel(b) && !RISKY.test(label(b))); if (!go.length) continue;
        const choice = go.filter(b => b.matches('[data-pick],[data-choice],[data-opt],[data-ch],.choice,.cr-choice,.opt,.acts button,li button'));
        const quest = choice.find(b => /^\s*[◆⑂]/.test(label(b)));   /* a quest (◆) or crossroad (⑂) entry comes first: the player follows the story */
        if (quest) { click(quest); return 'เลือกเรื่องเควส: "' + label(quest).slice(0, 30) + '"' }
        if (choice.length > 1) { const b = pick(choice); click(b); return 'เลือกแบบสุ่ม: "' + label(b).slice(0, 30) + '" (จาก ' + choice.length + ')' }
        const hi = go.find(b => /primary|main|ok|next|go|cta|hot|default/.test(String(b.className)) || b === e.ownerDocument.activeElement) || (go.length === 1 ? go[0] : choice[0]);
        if (hi) { click(hi); return 'กด "' + label(hi).slice(0, 30) + '"' }
        const b = pick(go); click(b); return 'เลือกแบบสุ่ม: "' + label(b).slice(0, 30) + '" (จาก ' + go.length + ')';
      }
    },
    /* battle: the battle's own Auto plays the hero's turns (also in the tutorial fights) */
    (f) => { const B = f.w.TownBattle; if (!B || !B.active?.() || !frameShown(f.w)) return; const st = B.state?.(); if (!st || st.outcome) return 'ต่อสู้ · รอผล';
      if (B.dev && !B.dev.auto()) { B.dev.auto(true); return 'ต่อสู้ → เปิด Auto ให้เล่นแทน' } return 'ต่อสู้ · Auto กำลังเล่น' },
  ];
  function walkStep(f) {   /* the village: follow the quest */
    const w = f.w; if (!w.TownQuest || !frameShown(w) || w.TownBattle?.active?.()) return;
    let walking = false; try { walking = !!w.eval('typeof path!=="undefined"&&path&&path.length>0') } catch (e) { }
    if (walking) { lastWalk = performance.now(); return 'กำลังเดินไปเป้าหมาย' }
    if (performance.now() - lastWalk < (mode === 'fast' ? 700 : 2000)) return 'รอ';
    lastWalk = performance.now();
    const tr = window.document.querySelector('#storyTracker .ib.primary');
    if (tr && onTop(tr)) { click(tr); return 'เดินอัตโนมัติไปเป้าเควส ◆' }
    let tg = []; try { tg = w.TownQuest.targets() || [] } catch (e) { }
    const npc = tg.find(m => m.npc && m.npc.id); if (npc && w.TownNPC?.talk) { w.TownNPC.talk(npc.npc.id); return 'เดินไปคุยกับ ' + (npc.label || npc.npc.id) }
    try { if (w.TownQuest.guide()) return 'เดินไปเป้าเควส ◆' } catch (e) { }
    return stroll(w) || 'ไม่มีเป้าเควสในหมู่บ้าน · รอ';
  }
  /* v98.1574 · the quest has nowhere to go: talk to somebody, visit a building, and so on in turn */
  let strolls = 0;
  function stroll(w) {
    const n = strolls++;
    if (n % 2 === 0) { const who = pick((w.TownNPC?.list?.() || []).filter(x => !x.inside && !x.hidden && !x.mute)); if (who) { w.TownNPC.talk(who.id); return 'เดินเล่น → ไปคุยกับ ' + (who.name || who.id) } }
    const o = pick((w.Village25D?.getLocations?.() || []).filter(x => x.id !== 'square')); if (!o) return null;
    const own = (w.locations || []).find(x => x.id === o.id) || o; w.Village25D.travel(own); return 'เดินเล่น → เข้า' + (o.name || o.id);
  }
  /* a room (place-interior.html): one talk, then out through its door */
  const roomTalk = new WeakSet();
  function roomStep(f) {
    const w = f.w; if (!w.Interior || !w.Interactables || !frameShown(w)) return;
    if (w.Interior.hero?.path?.length) { lastWalk = performance.now(); return 'ในอาคาร · กำลังเดิน' }
    if (performance.now() - lastWalk < (mode === 'fast' ? 900 : 2200)) return 'รอ';
    lastWalk = performance.now();
    const who = !roomTalk.has(w) && pick([...w.Interior.people.keys()]); roomTalk.add(w);
    if (who) { w.Interior.talk(who); return 'ในอาคาร → คุยกับ ' + who }
    const out = w.Interactables.all().find(i => i.kind === 'exit'); if (out) { out.run(); return 'ในอาคาร → ออกไปข้างนอก' }
  }
  /* the camera is part of what a player does in 3D: a look to the side now and then, during walks and fights */
  let lookAt = 0;
  function look(fs) {
    const t = performance.now(); if (!window.BenchDrive || t - lookAt < 5000) return; const f = fs.find(f => BenchDrive.is3d(f.w) && frameShown(f.w)); if (!f) return; lookAt = t;
    const rad = (Math.random() < .5 ? -1 : 1) * (Math.PI / 4 + Math.random() * Math.PI / 4), t0 = t; let done = 0;
    const go = now => { const k = Math.min(1, Math.max(0, now - t0) / 1200), at = rad * k * k * (3 - 2 * k); try { BenchDrive.turn(f.w, at - done) } catch (e) { return } done = at; if (k < 1 && mode) requestAnimationFrame(go) }; requestAnimationFrame(go);
  }
  /* v98.1483 · a sub-map (village-place.html · market / forge / house …): the tracker's "เดินอัตโนมัติ" walks up to the quest person inside, or to the gate */
  function placeStep(f) {
    const w = f.w; if (!w.PlaceGuide || !frameShown(w)) return;
    let walking = false; try { walking = !!w.eval('typeof path!=="undefined"&&path&&path.length>0') } catch (e) { }
    if (walking) { lastWalk = performance.now(); return 'แผนที่ย่อย · กำลังเดิน' }
    if (performance.now() - lastWalk < (mode === 'fast' ? 900 : 2200)) return 'รอ';
    lastWalk = performance.now();
    const tr = window.document.querySelector('#storyTracker .ib.primary');
    if (tr && onTop(tr)) { click(tr); return 'แผนที่ย่อย → เดินอัตโนมัติ (หาคนในเควส / ทางออก)' }
    if (w.PlaceGuide.toExit()) return 'แผนที่ย่อย → เดินไปทางออก';
    return 'แผนที่ย่อย · รอ';
  }
  function mapStep(f) {   /* the world map: walk toward the goal of the story (the gold arrow) */
    const M = f.w.WorldMap; if (!M || !M.goal || !frameShown(f.w)) return;
    if (M.busy() || M.modal?.()) { lastWalk = performance.now(); return 'แผนที่โลก · กำลังเดิน/มีหน้าต่าง' }
    if (performance.now() - lastWalk < (mode === 'fast' ? 500 : 1500)) return 'รอ';
    lastWalk = performance.now();
    let d = M.goal(), at = M.state()?.pos;
    if (!d) {   /* the main story's town (js/main-quests.js goal) */
      try { const MQ = f.w.MainQuests || window.MainQuests, WS = f.w.WorldState || window.WorldState, tid = MQ?.goal?.(WS?.game?.()), t = tid && (M.world().towns || []).find(x => x.id === tid); if (t) d = { id: tid, name: t.name, c: t.c, r: t.r } } catch (e) { }
    }
    if (!d) {   /* nothing to go to (e.g. "gain levels first"): explore — a random step nearby, the road brings fights and events */
      if (!at) return 'แผนที่โลก · ไม่มีเป้าหมาย · รอ';
      const r = 1 + Math.floor(Math.random() * 3), a = Math.random() * Math.PI * 2;
      M.step({ c: at.c + Math.round(Math.cos(a) * r), r: at.r + Math.round(Math.sin(a) * r) }); return 'แผนที่โลก · ไม่มีเป้าหมาย → เดินสำรวจรอบ ๆ';
    }
    if (at && at.c === d.c && at.r === d.r) {   /* standing on the goal: go in (home village button, or the town's own enter button) */
      const b = [...f.d.querySelectorAll('#wmVillage,#wmHud button')].find(b => /เข้า/.test(label(b)) && onTop(b));
      if (b) { click(b); return 'แผนที่โลก → "' + label(b).slice(0, 24) + '"' }
      return 'แผนที่โลก · ถึง ' + d.name + ' แล้ว · รอ';
    }
    M.step({ c: d.c, r: d.r }); return 'แผนที่โลก → เดินไป ' + d.name;
  }
  function tick() {
    if (!mode) return;
    let did = null;
    try {
      const fs = frames();
      /* v98.1480 · a teaching tour (#gtour) owns the screen: the bot skips it with Esc like a player may, and never walks meanwhile (it used to walk the hero into a shop mid-lesson → the lesson lost its target) */
      const tour = fs.find(f => { try { return !!f.w.document.getElementById('gtour') } catch (e) { return false } });
      if (tour) { if (performance.now() - (tick.tourAt || 0) > 3000) { tick.tourAt = performance.now(); tick.tourN = (tick.tourN || 0) + 1;   /* v98.1483 · Esc first; a tour that Esc does not close (a cutscene under it holds the keys) is clicked like a player does: its box = next */
        const bx = tour.w.document.querySelector('#gtour .box'); if (tick.tourN % 2 === 0 && bx && shown(bx)) { click(bx); note('บทสอน → คลิกที่กล่องข้อความ') } else { press(tour.w, 'Escape'); note('บทสอน → ข้าม (Esc)') } } else note('บทสอนกำลังเล่น · รอ'); timer = setTimeout(tick, mode === 'fast' ? 220 : 900); return }
      outer: for (const R of RULES) for (const f of fs) { const r = R(f); if (r) { did = r; break outer } }
      if (!assist) look(fs);
      if (!did && !assist) for (const f of fs) { const r = mapStep(f) || walkStep(f) || placeStep(f) || roomStep(f); if (r) { did = r; break } }
    } catch (e) { did = '⚠ ' + e.message }
    note(did || 'ไม่เห็นสิ่งที่ต้องกด · รอ');
    timer = setTimeout(tick, mode === 'fast' ? 220 : 900);
  }
  function setMode(m, only) {
    clearTimeout(timer); mode = m || null; assist = !!only;
    for (const f of frames()) { try { const B = f.w.TownBattle; if (B?.dev && !mode && B.dev.auto()) B.dev.auto(false) } catch (e) { } }
    note(mode === 'fast' ? '⏩ เริ่มเร่งเล่นแทน' : mode ? '▶ เริ่มเล่นแทน' : '⏹ หยุดเล่นแทน');
    if (mode) timer = setTimeout(tick, 300);
  }
  /* battle speed for fast-forward reaches battles that open later too (js/town-battle.js SPD() reads it) */
  window.__devBattleSpeed = () => mode === 'fast' ? 3 : 0;

  /* ---------- performance check (js/speed-check.js) in the visible game frame ---------- */
  function perf() {
    let t = null, area = 0;
    for (const f of frames()) { try { if (!f.w.SpeedCheck || !frameShown(f.w)) continue; const fe = f.w.frameElement, r = fe ? fe.getBoundingClientRect() : { width: innerWidth, height: innerHeight }, a = r.width * r.height * (1 + f.depth * .01); if (a > area) { area = a; t = f.w } } catch (e) { } }
    t = t || window; if (!t.SpeedCheck) { note('⚠ หน้านี้ไม่มีตัวตรวจประสิทธิภาพ'); return }
    if (t.SpeedCheck.running()) { note('ตรวจประสิทธิภาพกำลังทำงานอยู่'); return }
    if (t.SpeedCheck.hudOn()) { t.SpeedCheck.stop(); note('ปิดผลตรวจประสิทธิภาพ'); return }
    t.SpeedCheck.start(); note('📊 เริ่มตรวจประสิทธิภาพ (' + (t === window ? 'หน้าหลัก' : t.location.pathname.split('/').pop()) + ')');
  }

  /* ---------- the window (Vibe Agrenor: paper, gold, stitched leather) ---------- */
  let win = null, badge = null;
  const CSS = `#devWin{position:fixed;left:14px;top:96px;z-index:2147483000;width:340px;box-sizing:border-box;padding:4px 6px 6px;border:30px solid transparent;border-image:url(assets/ui/va-frame.webp) 128 fill/30px stretch;filter:drop-shadow(0 12px 22px #000a);color:#4a2e12;font:13px/1.45 VillageThai,AgThai,"Noto Sans Thai",system-ui,sans-serif;user-select:none}
#devWin[hidden],#devBadge[hidden]{display:none!important}#devWin .hd{display:flex;align-items:center;gap:6px;cursor:move;margin:-8px 0 8px;font-weight:800;font-size:15px}#devWin .hd small{font-weight:400;color:#7a5a2a}#devWin .hd .x{all:unset;margin-left:auto;font-size:18px;color:#7a3b22;cursor:pointer;padding:0 4px}
#devWin .row{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}
#devWin .row.two{grid-template-columns:1fr 1fr;margin-top:6px}
#devWin .row button,#devWin .perf{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:center;min-height:38px;padding:0 6px;border:8px solid transparent;border-image:url(assets/ui/battle-btn.webp) 14 fill/8px stretch;color:#fff3d2;white-space:nowrap;font:700 13px/1 VillageThai,"Noto Sans Thai",AgThai,sans-serif;text-shadow:0 1px 0 #000a;transition:transform .12s,filter .12s}
#devWin .row button.on,#devWin .perf{border-image-source:url(assets/ui/battle-btn-hot.webp);color:#2a1a05;text-shadow:none}#devWin .perf{width:100%;margin-top:6px}
#devWin button:hover{filter:brightness(1.15);transform:translateY(-1px)}#devWin button:active{transform:translateY(1px)}#devWin button:focus-visible{outline:2px solid #ffd77a;outline-offset:2px}
#devWin .st{margin-top:8px;padding:6px 8px;border-radius:6px;background:#fff8e6c0;border:1px solid #c9a865;font-size:12px;max-height:180px;overflow:auto}#devWin .st div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#devWin .st div:first-child{font-weight:700}#devWin .st i{font-style:normal;color:#9a7a4a}
#devWin .hint{margin-top:6px;color:#7a5a2a;font-size:11px}
#devBadge{position:fixed;left:14px;bottom:14px;z-index:2147483000;display:flex;gap:4px;align-items:center;padding:2px 4px 2px 10px;border:8px solid transparent;border-image:url(assets/ui/va-frame.webp) 128 fill/8px stretch;color:#4a2e12;filter:drop-shadow(0 4px 10px #0008);font:700 12px VillageThai,"Noto Sans Thai",system-ui,sans-serif}#devBadge button{all:unset;cursor:pointer;padding:2px 8px;border:6px solid transparent;border-image:url(assets/ui/battle-btn-hot.webp) 14 fill/6px stretch;color:#2a1a05}`;
  function build() {
    if (win) return win;
    const s = document.createElement('style'); s.id = 'devWinCss'; s.textContent = CSS; document.head.append(s);
    win = document.createElement('section'); win.id = 'devWin'; win.hidden = true; win.setAttribute('aria-label', 'หน้าต่างนักพัฒนา');
    win.innerHTML = `<div class="hd"><span>🛠 Developer</span><small>F2</small><button class="x" title="ปิดหน้าต่าง (เล่นแทนยังทำงานต่อ)" aria-label="ปิด">✕</button></div>
<div class="row"><button data-m="play" title="ให้เกมเล่นแทนผู้เล่น ความเร็วปกติ">▶ เล่นแทน</button><button data-m="fast" title="เล่นแทนแบบเร่ง: กดเร็ว · ต่อสู้ ×3">⏩ เร่ง</button><button data-m="" title="หยุดเล่นแทน">⏹ หยุด</button></div>
<button class="perf" title="วัด fps · การกระตุก · INP · เวลาโหลด · การ์ดจอ แล้วคัดลอกผลได้">📊 ตรวจประสิทธิภาพ</button>
<div class="row two"><button data-go="perf" title="เปิดเมือง สนามรบ และแผนที่โลกทีละฉาก แล้วสรุปว่าเครื่องนี้เล่นไหวไหม">ตรวจฉาก 3D</button><button data-go="loop" title="ให้เกมเดิน คุย เข้าอาคาร และสู้จนจบเอง บนสำเนาเซฟ">ทดสอบครบวงจร</button></div>
<button class="perf" data-open="battle-check.html" title="พรีวิว: ดูทุกตัว ทุกท่า ทุกอาวุธ และทุก VFX ของสนามรบทีละเฟรม เปิดในแท็บใหม่ ไม่แตะเซฟ">พรีวิวท่าและ VFX</button>
<button class="perf" data-open="town-life.html" title="เลือกเมือง จุด อีเวนต์ และคนเดิน แล้วเสกชาวเมืองออกมา เปิดในแท็บใหม่ ไม่แตะเซฟ">จำลองชีวิตเมือง</button>
<div class="st" aria-live="polite"></div><div class="hint">เล่นแทน: กดบทสนทนา · เลือกตัวเลือกแบบสุ่ม · ต่อสู้ด้วย Auto · เดินตาม ◆ เควส · ไม่มีเควสจะเดินเล่น คุย และเข้าอาคาร</div>`;
    document.body.append(win);
    win.querySelector('.x').onclick = () => toggle(false);
    win.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m));
    win.querySelector('.perf').onclick = perf; win.querySelectorAll('[data-open]').forEach(b => b.onclick = () => window.open(b.dataset.open, 'agrenor-check'));
    win.querySelectorAll('[data-go]').forEach(b => b.onclick = () => PerfTools[b.dataset.go]());
    const h = win.querySelector('.hd'); let drag = null;
    h.onpointerdown = e => { if (e.target.closest('button')) return; const r = win.getBoundingClientRect(); drag = { dx: e.clientX - r.left, dy: e.clientY - r.top }; h.setPointerCapture(e.pointerId) };
    h.onpointermove = e => { if (!drag) return; win.style.left = Math.max(0, Math.min(innerWidth - 60, e.clientX - drag.dx)) + 'px'; win.style.top = Math.max(0, Math.min(innerHeight - 40, e.clientY - drag.dy)) + 'px' };
    h.onpointerup = () => { drag = null };
    badge = document.createElement('div'); badge.id = 'devBadge'; badge.hidden = true; badge.innerHTML = '<span></span><button title="เปิดหน้าต่างนักพัฒนา">🛠</button><button title="หยุดเล่นแทน">⏹</button>';
    const [ob, sb] = badge.querySelectorAll('button'); ob.onclick = () => toggle(true); sb.onclick = () => setMode(null);
    document.body.append(badge); render(); return win;
  }
  function render() {
    if (!win) return;
    win.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', (b.dataset.m || null) === mode && !!mode));
    const st = win.querySelector('.st'); st.innerHTML = '';
    if (!log.length) st.textContent = 'ยังไม่ได้เริ่ม';
    for (const l of log) { const d = document.createElement('div'), i = document.createElement('i'); i.textContent = l.at.toLocaleTimeString('th-TH', { hour12: false }) + ' '; d.append(i, l.t + (l.n > 1 ? ' ×' + l.n : '')); d.title = l.t; st.append(d) }
    badge.hidden = !mode || !win.hidden; badge.querySelector('span').textContent = mode === 'fast' ? '⏩ กำลังเร่งเล่นแทน' : '▶ กำลังเล่นแทน';
  }
  function toggle(on) { build(); win.hidden = on == null ? !win.hidden : !on; render() }
  window.DevWindow = { toggle, open: () => toggle(true), close: () => toggle(false), play: () => setMode('play'), fast: () => setMode('fast'), assist: () => setMode('fast', true), stop: () => setMode(null), perf, mode: () => mode, log: () => log.map(l => l.t) };
})();
