/* v98.1328 · MAIN QUESTS — the main story after the prologue, played like the prologue (creator 2 Dec 2026: "fewest button presses · the story moves
   through play · to the standard of the prologue quests" · TODO §48.13).
   Before: the mid/late story moved through town-menu buttons that answered with a text box, and each study needed the SAME button on THREE
   different days (ruin · circuit · faith · trail · front · pit). Now each of those is one quest step you walk to:
     • a tracker says where to go (js/story-quests.js shows it once the prologue is done) · a gold ◆ floats over the town on the world map
       (js/milestone-scenes.js goal) and over the station inside a walkable town (village-place.html)
     • reaching the town opens its walk map straight away; walking onto the ◆ station starts the step (no menu)
     • the step plays in the prologue's cutscene player (faces · backdrop · effects) and some steps have a fight in the middle
     • a step in a menu town, or a step that can happen anywhere (the voice in the collar), starts on arrival
   NO NEW STORY: every line a step tells comes from the existing content (js/story-cast.js run() · js/endings.js), so the flags the endings and the
   milestone gates read are written by the same code as before, the same number of times. The only new text is the tracker's directions,
   the sibling's one-line nudge and the fight titles.
   Old saves: a step whose flags are already set is done. The town buttons these steps replace are hidden (js/story-cast.js services → OWNED).
   API (pure, no DOM — tools/test-main-quests.cjs):
     STEPS · OWNED · current(g) → step | wait | null · stepAt(g, town) · goal(g) → town id · tracker(g) → {chapter,title,goal,hint,progress}
     play(g, step, ctx) → 'done' | 'lost' | 'skip' — ctx = { S, run(key) → {lines}, battle(foe, dang, o) → 'win'|…, scene(title, pages), toast, collar(), finale() } */
(function (root) {
  'use strict';
  const MS = () => root.MainStory;
  /* the same rules as js/endings.js (collarHeld · collarDecisionReady · ready), read from the flags so the tracker on the game page needs no endings.js */
  const held = g => !!fl(g, 'mipJoined') && !fl(g, 'finaleRelease');
  const E = () => ({ collarHeld: held, collarDecisionReady: g => held(g) && at(g, 'release') && num(fl(g, 'serrienHeard')) >= 2, ready: g => !!MS()?.is(g, 'climax') && !fl(g, 'ending') });
  const num = x => Number.isFinite(+x) ? +x : 0;
  const fl = (g, k) => MS()?.flag(g, k);
  const at = (g, id) => !!MS()?.atLeast(g, id);
  const TOWN = { northgate: 'ด่านเมียร์นูล', thornwatch: 'ธอร์นวอตช์', lakenhold: 'นครหลวงชอราซา', deepcairn: 'ดีปแคร์น', willowshore: 'วิลโลว์ชอร์' };
  /* a line of the old text box → cutscene pages: the words in quotes are said by `who`, the rest is told (no speaker) */
  function pages(line, who) {
    const t = String(line || '').replace(/^[^\sก-๛A-Za-z"“]+\s*/u, '').trim(); if (!t) return [];
    if (/^✦/.test(String(line))) return [];
    const out = [], re = /["“]([^"”]+)["”]/g; let last = 0, m;
    while ((m = re.exec(t))) { const pre = t.slice(last, m.index).replace(/[\s—:–-]+$/, '').trim(); if (pre) out.push({ who: null, text: pre }); out.push({ who: who || null, text: '"' + m[1].trim() + '"' }); last = re.lastIndex }
    const rest = t.slice(last).replace(/^[\s—:–-]+/, '').trim(); if (rest) out.push({ who: null, text: rest });
    return out;
  }
  /* run an old town-button key n times (the SAME code and flags as before) and keep its lines */
  function runTimes(ctx, key, n) { const lines = []; for (let i = 0; i < n; i++) { const r = ctx.run(key) || {}; lines.push(...(r.lines || [])) } return lines }
  /* v98.1777 · the chase is walked first (js/chase-walks.js), then told as before · left or lost = nothing is written, the step stays */
  async function chase(g, ctx, id, title) {
    const W = root.ChaseWalks, r = W ? await W.play(id, { g, ctx }) : { ok: true }; if (!r?.ok) return r?.lost ? { lost: true } : { left: true };
    const L = runTimes(ctx, 'st:trail', 1); await ctx.scene(title, L.flatMap(l => pages(l))); return { lines: L };
  }
  const notes = lines => lines.filter(l => /^✦/.test(String(l)));
  /* ---------- the steps, in story order ---------- */
  const STEPS = [
    { id: 'faith', stage: 'signs', chapter: 'สงครามเริ่มส่งเสียง', title: 'คำของผู้แสวงบุญ', town: 'northgate', at: 'at:faith', who: 'helga', whoName: 'พี่น้องเฮลกา',
      goal: 'ไปด่านเมียร์นูล (ทางเหนือ) แล้วเดินไปที่พักผู้แสวงบุญ', hint: 'พี่น้องเฮลกาจุดเทียนอยู่ที่นั่น · เดินไปที่ ◆ ในด่าน',
      done: g => num(fl(g, 'faithVisits')) >= 3,
      nudge: 'คนจากทางเหนือมาถึงด่านเยอะขึ้นทุกวัน … ไปฟังเขาเล่าเองดีกว่าฟังข่าวลือ',
      async play(g, ctx) { const n = 3 - num(fl(g, 'faithVisits')); const L = runTimes(ctx, 'st:faith', n); await ctx.scene('🕯 คำของผู้แสวงบุญ', L.flatMap(l => pages(l, 'helga'))); return { lines: L } } },
    { id: 'camp', stage: 'signs', chapter: 'สงครามเริ่มส่งเสียง', title: 'ค่ายผู้อพยพ', town: 'northgate', at: 'at:camp',
      goal: 'แบ่งอาหารให้ค่ายผู้อพยพในด่านเมียร์นูล', hint: 'ค่ายอยู่ในกำแพงด่าน · เดินไปที่ ◆',
      done: g => num(fl(g, 'campHelped')) >= 1,
      async play(g, ctx) { const L = runTimes(ctx, 'st:camp', 1); await ctx.scene('⛺ ค่ายผู้อพยพ', L.flatMap(l => pages(l))); return { lines: L } } },
    { id: 'voice1', stage: 'wake', chapter: 'ปลอกคอเริ่มส่งเสียง', title: 'เสียงในปลอกคอ', town: 'any',
      goal: 'พักในเมืองไหนก็ได้ แล้วตั้งใจฟังปลอกคอของ Mip', hint: 'เข้าเมืองใดก็ได้ ฉากจะเริ่มเอง',
      when: g => !!E()?.collarHeld(g), done: g => num(fl(g, 'serrienHeard')) >= 1 || !E()?.collarHeld(g),
      async play(g, ctx) { const r = ctx.collar() || { lines: [] }; await ctx.scene('🦊 เสียงในปลอกคอ', r.lines.flatMap(l => pages(l, null))); return r } },
    { id: 'ruin', stage: 'wake', chapter: 'ปลอกคอเริ่มส่งเสียง', title: 'ร่องรอยสำนักชายป่า', town: 'thornwatch', at: 'at:gate',
      goal: 'ไปธอร์นวอตช์ (ทางตะวันออก) แล้วออกประตูชายป่าไปดูกระท่อมเก่า', hint: 'เดินไปที่ประตูชายป่า (◆) · ระวังสัตว์ป่าแถวนั้น',
      done: g => num(fl(g, 'ruinStudy')) >= 3,
      nudge: 'เสียงในปลอกคอพูดถึงคนสมัยก่อน … ที่ชายป่าธอร์นวอตช์มีกระท่อมที่เคยมีคนสอนหนังสือ',
      async play(g, ctx) {
        const L = [];
        if (num(fl(g, 'ruinStudy')) < 1) { const a = runTimes(ctx, 'st:ruin', 1); L.push(...a); await ctx.scene('🏚 ร่องรอยสำนักชายป่า', a.flatMap(l => pages(l))) }
        if (!fl(g, 'mq_ruinWon')) {
          await ctx.scene('', [{ who: null, text: 'มีเสียงกิ่งไม้หักรอบกระท่อม ฝูงสัตว์ป่าที่ทำรังแถวนี้ไม่ชอบให้ใครเข้าใกล้' }]);
          const r = await ctx.battle('wolf', .55, { n: 3, obj: '', title: 'สัตว์ป่าชายขอบ', scene: 'ruinHut' }); if (r !== 'win') return { lost: true, lines: L };
          MS().set(g, 'mq_ruinWon', true);
        }
        const b = runTimes(ctx, 'st:ruin', Math.max(0, 3 - num(fl(g, 'ruinStudy')))); L.push(...b); await ctx.scene('', b.flatMap(l => pages(l))); return { lines: L } } },
    { id: 'voice2', stage: 'wake', chapter: 'ปลอกคอเริ่มส่งเสียง', title: 'เสียงในปลอกคอ (2)', town: 'any',
      goal: 'พักในเมืองไหนก็ได้ แล้วฟังปลอกคออีกครั้ง', hint: 'เข้าเมืองใดก็ได้ ฉากจะเริ่มเอง',
      when: g => !!E()?.collarHeld(g) && num(fl(g, 'ruinStudy')) >= 3, done: g => num(fl(g, 'serrienHeard')) >= 2 || !E()?.collarHeld(g),
      async play(g, ctx) { const r = ctx.collar() || { lines: [] }; await ctx.scene('🦊 เสียงในปลอกคอ', r.lines.flatMap(l => pages(l, null))); return r } },
    { id: 'circuit', stage: 'wake', chapter: 'ปลอกคอเริ่มส่งเสียง', title: 'ลายวงจรในพิพิธภัณฑ์', town: 'lakenhold', at: 'at:museum',
      goal: 'ไปนครหลวงชอราซา เดินไปพิพิธภัณฑ์ เทียบลายวงจรกับท่านหญิงโอเดตต์', hint: 'พิพิธภัณฑ์อยู่ริมจัตุรัส (◆) · เรียนสามบทติดกันในวันเดียว',
      done: g => num(fl(g, 'vaelari')) >= 3,
      async play(g, ctx) { const L = runTimes(ctx, 'st:circuit', 3 - num(fl(g, 'vaelari'))); await ctx.scene('📜 ลายวงจร', L.flatMap(l => pages(l))); return { lines: L } } },
    { id: 'pit', stage: 'release', chapter: 'การปลดปล่อย', title: 'เสียงขุดใต้ดีปแคร์น', town: 'deepcairn', at: 'at:mine', who: 'darren', whoName: 'เซอร์ดาร์เรน',
      goal: 'ไปดีปแคร์น (ทางเหนือ) แล้วเดินไปปากเหมือง ฟังเสียงจากชั้นล่าง', hint: 'ปากเหมืองอยู่ท้ายหมู่บ้าน (◆) · เซอร์ดาร์เรนเฝ้าอยู่',
      done: g => num(fl(g, 'pitListen')) >= 2,
      nudge: 'เกวียนหุ้มเหล็กพวกนั้นไปทางดีปแคร์น … ไปดูเองว่าข้างล่างนั่นมีอะไร',
      async play(g, ctx) { const L = runTimes(ctx, 'st:pit', 2 - num(fl(g, 'pitListen'))); await ctx.scene('⛏ ปากเหมืองชั้นล่าง', L.flatMap(l => pages(l))); return { lines: L } } },
    { id: 'collarTalk', stage: 'release', chapter: 'การปลดปล่อย', title: 'คุยกับเสียงในปลอกคอ', town: 'any',
      goal: 'เสียงในปลอกคออยากบอกชื่อของมัน — เข้าเมืองไหนก็ได้แล้วฟัง', hint: 'ตัดสินใจได้ภายหลัง: "ยังก่อน" ไม่มีโทษ · คุยต่อได้ที่กองไฟในเมือง',
      when: g => !!E()?.collarDecisionReady(g), done: g => !!fl(g, 'mq_collarTalk') || !E()?.collarHeld(g),
      async play(g, ctx) { MS().set(g, 'mq_collarTalk', true); await ctx.collarTalk(); return { lines: [] } } },
    { id: 'trail1', stage: 'chase', chapter: 'ตามรอย', title: 'รอยเท้าที่ชายป่า', town: 'thornwatch', at: 'at:gate',
      goal: 'Mip หนีไปแล้ว — เริ่มตามรอยที่ประตูชายป่าธอร์นวอตช์', hint: 'เดินไปที่ประตูชายป่า (◆) · อ่านทิศจากปลายเท้าทีละรอย',
      when: g => !!fl(g, 'mipRan') && !!fl(g, 'finaleRelease'), done: g => num(fl(g, 'trailStep')) >= 1,
      play: (g, ctx) => chase(g, ctx, 'trail1', '🐾 ตามรอย') },
    { id: 'trail2', stage: 'chase', chapter: 'ตามรอย', title: 'ขนสีเทาที่วิลโลว์ชอร์', town: 'willowshore',
      goal: 'รอยพาไปทางวิลโลว์ชอร์ — เดินทางไปที่นั่น', hint: 'ถึงเมืองแล้วจะเริ่มเอง · หมาป่าเดินวนอยู่ ย่องผ่านหรือเตรียมทีมไว้สู้',
      when: g => num(fl(g, 'trailStep')) >= 1, done: g => num(fl(g, 'trailStep')) >= 2,
      play: (g, ctx) => chase(g, ctx, 'trail2', '🐾 ตามรอย') },
    { id: 'trail3', stage: 'chase', chapter: 'ตามรอย', title: 'ปลายรอย', town: 'northgate', at: 'at:gate',
      goal: 'ตามรอยขึ้นเหนือไปด่านเมียร์นูล ดูที่ประตูกำแพงด่าน', hint: 'เดินไปที่ประตูกำแพงด่าน (◆) · ไปให้ถึงปลายรอยก่อนหิมะกลบ',
      when: g => num(fl(g, 'trailStep')) >= 2, done: g => num(fl(g, 'trailStep')) >= 3,
      play: (g, ctx) => chase(g, ctx, 'trail3', '🐾 ปลายรอย') },
    { id: 'front', stage: 'mine', chapter: 'สัตว์ทมิฬถึงแนวรบ', title: 'บนกำแพงด่าน', town: 'northgate', at: 'at:wall',
      goal: 'ไปด่านเมียร์นูล แล้วขึ้นกำแพงด่านดูแนวรบ', hint: 'ประตูกำแพงด่าน (◆) · เตรียมทีมให้พร้อมสู้',
      when: g => num(MS()?.war(g)) >= 4, done: g => num(fl(g, 'frontStep')) >= 3,
      nudge: 'ข่าวว่าสัตว์ตาควันเข้าค่ายทั้งสองฝั่ง … ถ้าอยากรู้ว่าจริงไหม ต้องไปดูที่กำแพงด่าน',
      async play(g, ctx) {
        const L = [];
        if (num(fl(g, 'frontStep')) < 1) { const a = runTimes(ctx, 'st:front', 1); L.push(...a); await ctx.scene('🏔 บนกำแพงด่าน', a.flatMap(l => pages(l))) }
        if (!fl(g, 'mq_frontWon')) {
          await ctx.scene('', [{ who: null, shake: true, text: 'สัตว์ตัวหนึ่งในหุบเขาหันมาทางกำแพง แล้วทั้งฝูงก็พุ่งตามมา — ทหารบนกำแพงตะโกนเรียกทุกคนที่ถืออาวุธได้' }]);
          const r = await ctx.battle('blightWolf', .7, { n: 3, obj: '', title: 'สัตว์ทมิฬที่เชิงกำแพง', scene: 'wallFront' }); if (r !== 'win') return { lost: true, lines: L };
          MS().set(g, 'mq_frontWon', true);
        }
        const b = runTimes(ctx, 'st:front', Math.max(0, 3 - num(fl(g, 'frontStep')))); L.push(...b); await ctx.scene('', b.flatMap(l => pages(l))); return { lines: L } } },
    { id: 'finale', stage: 'climax', chapter: 'ไคลแมกซ์', title: 'ลงชั้นล่าง', town: 'deepcairn', at: 'at:mine',
      goal: 'ไปดีปแคร์น เดินไปปากเหมือง แล้วลงชั้นล่าง', hint: 'จุดตัดสินใจสุดท้าย · เตรียมยาและทีมให้พร้อมก่อนเดินไปที่ ◆',
      when: g => !!E()?.ready(g), done: g => !!fl(g, 'ending'),
      async play(g, ctx) { await ctx.finale(); return { lines: [] } } }
  ];
  /* the town buttons a step replaces (js/story-cast.js services hides them while this file is loaded) */
  const OWNED = ['faith', 'ruin', 'circuit', 'pit', 'trail', 'front', 'collar', 'finale'];
  const avail = (g, s) => at(g, s.stage) && (!s.when || s.when(g));
  /* gates of js/main-story.js check(): what the NEXT milestone waits for, so the tracker can say it (never a clock) */
  function waitFor(g) {
    const M = MS(); if (!M?.state || !g?.village?.main) return null; const id = M.stage(g).id, lv = num(g.village.character?.level) || 1;
    const W = { free: 5, signs: 7, wake: 9, release: 10, chase: 11, mine: 12 }[id]; if (!W) return null;
    return { level: W, now: lv };
  }
  function current(g) {
    if (!g?.village?.main || g.village.story?.mode === 'active' || fl(g, 'ending')) return null;
    for (const s of STEPS) if (avail(g, s) && !s.done(g)) return s;
    const w = waitFor(g); return w ? { id: 'wait', wait: true, ...w } : null;
  }
  /* the step that starts in this town (a step for "any" town starts in every town) */
  function stepAt(g, town) { const s = current(g); return s && !s.wait && (s.town === town || s.town === 'any') ? s : null }
  function goal(g) { const s = current(g); return s && !s.wait && s.town !== 'any' ? s.town : null }
  function tracker(g) {
    const s = current(g); if (!s) return null; const M = MS();
    if (s.wait) return { chapter: M.stage(g).name, title: 'ออกเดินทางหาประสบการณ์', goal: 'รับค่าหัว ช่วยคนตามทางแยก สำรวจป่าและถ้ำ จนถึงเลเวล ' + s.level, hint: 'เรื่องหลักจะเดินต่อเองเมื่อพร้อม · ตอนนี้เลเวล ' + s.now, progress: Math.min(1, s.now / s.level), town: null };
    const i = STEPS.filter(x => x.stage === s.stage).indexOf(s), n = STEPS.filter(x => x.stage === s.stage).length;
    return { chapter: s.chapter + ' · ' + (i + 1) + '/' + n, title: s.title, goal: s.goal, hint: s.hint, progress: null, town: s.town === 'any' ? null : s.town, townName: TOWN[s.town] || null, nudge: s.nudge || null, id: s.id };
  }
  /* play one step: its scenes (and fight) through ctx. Returns 'done' when its flags are written, 'lost' when the fight was lost (try again later) */
  async function play(g, s, ctx) {
    if (!s || s.wait || s.done(g)) return 'skip';
    const card = tracker(g);   /* v98.1421 · the card of THIS step, kept for the "สำเร็จ" seal (after play its flags are written and tracker() shows the next step) */
    if (s.nudge && !fl(g, 'mq_n_' + s.id)) { MS().set(g, 'mq_n_' + s.id, true); try { await ctx.scene('', [{ who: 'S', text: s.nudge }]) } catch (e) { } }
    const r = await s.play(g, ctx) || {};
    for (const n of notes(r.lines || [])) ctx.toast?.(n);
    if (r.left) { ctx.toast?.(s.at ? 'รอยยังอยู่ · กลับมาตามต่อได้ที่ ◆' : 'รอยยังอยู่ · ออกจากเมืองแล้วเข้ามาใหม่เพื่อตามต่อ'); return 'left' }
    if (r.lost) { ctx.toast?.(s.at || s.town === 'any' ? 'ยังผ่านไปไม่ได้ — พักให้หายแล้วกลับมาที่ ◆ อีกครั้ง' : 'ยังผ่านไปไม่ได้ — พักให้หาย ออกจากเมืองแล้วเข้ามาใหม่เพื่อลองอีกครั้ง'); return 'lost' }
    /* v98.1421 · the seal on the quest card (js/story-quests.js stampDone · plays quest-done) — the quest card lives on the top page */
    let S = null; try { S = root.Story?.stampDone ? root.Story : root.top?.Story } catch (e) { }
    if (S?.stampDone) { try { await S.stampDone(card) } catch (e) { } } else { try { root.Sfx?.play?.('quest-done') } catch (e) { } }
    return 'done';
  }
  const api = { STEPS, OWNED, TOWN, pages, current, stepAt, goal, tracker, play, waitFor };
  root.MainQuests = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
