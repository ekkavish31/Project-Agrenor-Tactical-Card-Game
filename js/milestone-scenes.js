/* v98.1273 · TODO §48.1 / §48.4 — a short cutscene (the prologue's own player, js/story-fx.js Cutscene) when the main story reaches a milestone
   (js/main-story.js STAGES). Before this the milestones were only a "📰" toast. Each scene ends with WHERE to go next (48.4).
   Spoiler level follows the stage (MAIN-STORY-CANON S0–S3): no name before its reveal (Serrien = release · rangers = release/C7 · ก้อนหิว = S3).
   Plays once per stage (flag ms_<stage> in village.main.flags) · never during the prologue · old saves already past a stage do not replay it.
   API: MilestoneScenes.after(g, prevStageId) — call after MainStory.check(g); MilestoneScenes.SCENES (data, for tests). */
(function (root) {
  'use strict';
  const BG = id => 'assets/scenes/dialogue/' + id + '.webp';
  const SCENES = {
    signs: { bg: BG('village-gate'), tint: 'day', card: { kicker: 'เรื่องหลัก', title: 'สงครามเริ่มส่งเสียง' }, lines: [
      { who: null, fx: ['motes'], text: 'เช้าวันนั้นมีกระดาษแผ่นใหม่ติดอยู่ที่ประตูหมู่บ้าน ตราประทับของนครหลวงยังไม่แห้งดี' },
      { who: 'elder', face: 'worry', text: 'ใบเรียกพล… ข้าไม่คิดว่าจะได้เห็นมันในเฟิร์นเวลอีก ข่าวจากด่านเมียร์นูลว่าแนวรบเปิดแล้ว' },
      { who: 'mom', face: 'worry', text: 'ราคาเกลือขึ้นสองรอบในเดือนเดียว … แม่ไม่ได้ห้ามลูกไปไหน แต่ช่วงนี้ไปไหนก็บอกแม่ก่อนนะ' },
      { who: 'S', text: 'ผู้แสวงบุญที่เดินผ่านเมื่อวานเล่าเรื่องแปลก ๆ ด้วย … ว่าเทพไม่ได้จากไป แค่หลับอยู่' },
      { who: null, text: '📍 กระดานข่าวในเมืองต่าง ๆ มีข่าวสงคราม · ด่านเมียร์นูล (ทางเหนือ) มีผู้แสวงบุญและผู้อพยพ · วิลโลว์ชอร์มีเรือนพยาบาล' }
    ] },
    wake: { bg: BG('forest-camp'), tint: 'night', fx: ['stars', 'fireflies'], card: { kicker: 'เรื่องหลัก', title: 'ปลอกคอเริ่มส่งเสียง' }, lines: [
      { who: null, text: 'คืนนั้นข้างกองไฟ Mip นอนขดอยู่ข้างเท้า ปลอกเล็ก ๆ ที่คอของมันเรืองแสงจาง ๆ เป็นจังหวะเหมือนหายใจ' },
      { who: null, flash: '#9fd8ff', text: 'แล้วมีเสียงแผ่วมาก ไม่ใช่เสียงของ Mip … "…ยังอยู่… ข้ายังอยู่ตรงนี้"' },
      { who: 'B', face: 'worry', text: 'ได้ยินไหม … เสียงนั่นมาจากปลอกคอ' },
      { who: null, text: '📍 เข้าเมืองไหนก็ได้แล้วฟังปลอกคอ · ธอร์นวอตช์ (ทางตะวันออก) มีร่องรอยสำนักเก่าที่ชายป่า · พิพิธภัณฑ์ชอราซาสอนอ่านลายวงจร — ดูแถบเรื่องหลักแล้วเดินตาม ◆' }
    ] },
    release: { bg: BG('deepcairn'), tint: 'dusk', card: { kicker: 'เรื่องหลัก', title: 'เหมืองที่ปิด แต่ยังมีเสียงขุด' }, lines: [
      { who: null, text: 'ข่าวจากดีปแคร์นมาถึงพร้อมกับเกวียนหุ้มเหล็กที่ผ่านถนนหลวงตอนรุ่งสาง ไม่มีใครบอกว่ามันไปไหน' },
      { who: 'darren', face: 'worry', text: 'ชั้นล่างปิดต่อสาธารณะ … ข้าได้รับคำสั่งให้ยืนตรงนี้ แต่ข้าไม่ได้หูหนวก' },
      { who: null, text: 'คืนนั้นเสียงในปลอกคอพูดยาวกว่าทุกครั้ง มันอยากบอกชื่อของตัวเอง — ถ้าคุณพร้อมจะฟัง' },
      { who: null, text: '📍 ดีปแคร์น (ทางเหนือ): ไปฟังเสียงที่ปากเหมือง · เสียงในปลอกคออยากคุยด้วย · ธอร์นวอตช์มีคนแปลกหน้ามาจากป่า — เดินตาม ◆' }
    ] },
    chase: { bg: BG('thornwatch'), tint: 'day', card: { kicker: 'เรื่องหลัก', title: 'ตามรอย' }, lines: [
      { who: null, fx: ['leaves', 'motes'], text: 'สัตว์ป่าแถวชายป่าเปลี่ยนไป ฝูงแกะหันหน้าไปทางเดียวกัน หมาป่านอนนิ่งแต่ไม่หลับ ทุกตัวมองไปทางเหนือ — ทางดีปแคร์น' },
      { who: 'mierris', text: 'บันทึกเก่าของเราเล่าถึงเมืองหนึ่งที่เคยขุดแบบเดียวกันนี้ … คนนอกป่าลืมแม้แต่ชื่อของมันไปแล้ว' },
      { who: null, text: '📍 ถ้า Mip หนีไปแล้ว เริ่มตามรอยที่ประตูชายป่าธอร์นวอตช์ · ไปดูปากเหมืองชั้นล่างที่ดีปแคร์นด้วยตาตัวเอง — เดินตาม ◆' }
    ] },
    mine: { bg: BG('northgate'), tint: 'dusk', fx: ['embers'], card: { kicker: 'เรื่องหลัก', title: 'สัตว์ทมิฬถึงแนวรบ' }, lines: [
      { who: null, shake: true, text: 'ข่าวจากด่านเมียร์นูลมาพร้อมคนเจ็บจากทั้งสองฝั่ง สัตว์ตาควันเข้าค่ายของใครก็ได้ มันไม่เลือกข้าง' },
      { who: 'helga', face: 'worry', text: 'คนของเราเรียกมันว่าการลงโทษ ทหารของเจ้าเรียกมันว่ากลอุบาย … ข้าว่าทั้งสองฝั่งกำลังผิด' },
      { who: 'irene', face: 'worry', text: 'ไข้ทมิฬระยะแรกยังช่วยได้ ถ้ามาหาข้าเร็วพอ … คนที่ตาเป็นควันหนาแล้ว ข้าทำได้แค่ให้เขานอนสบาย' },
      { who: null, text: '📍 ด่านเมียร์นูล: ขึ้นกำแพงด่านดูแนวรบ (◆) · วิลโลว์ชอร์: เรือนพยาบาล · ดีปแคร์น: ปากเหมืองชั้นล่าง' }
    ] },
    climax: { bg: BG('deep-mine'), tint: 'night', card: { kicker: 'เรื่องหลัก', title: 'ปากเหมืองชั้นล่าง' }, lines: [
      { who: 'darren', face: 'worry', text: 'ไม้ขวางถูกยกออกหมดแล้ว … ข้างล่างมีคนที่ยังรอให้ใครสักคนเรียกชื่อ ถ้าเจ้าจะลงไป ข้าจะลงด้วยถึงชั้นสาม' },
      { who: 'B', text: 'ทุกอย่างที่เราเก็บมาตลอดทาง … คงต้องใช้ข้างล่างนั่นแหละ' },
      { who: null, text: '📍 ไปที่ดีปแคร์น แล้วเดินไปที่ปากเหมือง (◆) — จุดตัดสินใจสุดท้าย · เตรียมยาและทีมให้พร้อม' }
    ] }
  };
  /* v98.1331 · TODO 48.14 A1: the collar was already released / broke before this milestone (early release · fed too much) — the voice cannot "want to say its name" any more.
     Only facts from Canon A10 + js/endings.js earlyReleasePages (the blue light stays beside you · Mip ran toward the mine); no name. */
  const RELEASED = { bg: BG('deepcairn'), tint: 'dusk', card: { kicker: 'เรื่องหลัก', title: 'เหมืองที่ปิด แต่ยังมีเสียงขุด' }, lines: [
    { who: null, text: 'ข่าวจากดีปแคร์นมาถึงพร้อมกับเกวียนหุ้มเหล็กที่ผ่านถนนหลวงตอนรุ่งสาง ไม่มีใครบอกว่ามันไปไหน' },
    { who: 'darren', face: 'worry', text: 'ชั้นล่างปิดต่อสาธารณะ … ข้าได้รับคำสั่งให้ยืนตรงนี้ แต่ข้าไม่ได้หูหนวก' },
    { who: null, flash: '#9fd8ff', text: 'แสงสีฟ้าจาง ๆ ที่ลอยข้างไหล่คุณมาตั้งแต่คืนที่ Mip วิ่งหายไป หันไปทางเดียวกับที่มันไป — ทางดีปแคร์น' },
    { who: null, text: '📍 ดีปแคร์น (ทางเหนือ): ไปฟังเสียงที่ปากเหมือง · ธอร์นวอตช์มีคนแปลกหน้ามาจากป่า — เดินตาม ◆' }
  ] };
  const ORDER = ['signs', 'wake', 'release', 'chase', 'mine', 'climax'];
  function after(g, prev) {
    try {
      const M = root.MainStory, CS = root.Cutscene || (() => { try { return root.top !== root ? root.top.Cutscene : null } catch (e) { return null } })(); if (!M || !CS || !g?.village) return false; if (g.village.story?.mode === 'active') return false;
      const now = M.stage(g).id; if (!prev || now === prev || !SCENES[now]) return false;
      const flag = 'ms_' + now; if (M.flag(g, flag)) return false; M.set(g, flag, true);
      const rel = M.flag(g, 'finaleRelease'); let sc = now === 'release' && rel ? RELEASED : SCENES[now];
      if (sc === RELEASED && rel === 'trade') sc = { ...sc, lines: sc.lines.map((l, i) => i === 2 ? { ...l, text: 'ตราผู้วางรากในกระเป๋าอุ่นขึ้นเมื่อคุณหันไปทางเดียวกับที่ Mip วิ่งหายไป — ทางดีปแคร์น' } : l) };   /* v98.1669 · he went into the seal: no blue light beside you */
      CS.play(sc); return true;
    } catch (e) { return false }
  }
  /* old saves already at a later stage: mark the passed stages so nothing replays */
  function seed(g) { try { const M = root.MainStory; if (!M || !g?.village?.main) return; const i = M.index(g); for (const id of ORDER) { const k = M.STAGES.findIndex(s => s.id === id); if (k >= 0 && k <= i && !M.flag(g, 'ms_' + id)) M.set(g, 'ms_' + id, true) } } catch (e) { } }
  /* v98.1274 · TODO §48.4: which town the story points at now (a gold ◆ over it on the world map · js/world-map.js) — null when nothing is due (intro / free / after the end) */
  const GOAL = { signs: 'northgate', wake: 'thornwatch', release: 'deepcairn', chase: 'deepcairn', mine: 'northgate', climax: 'deepcairn' };
  function goal(g) { try { if (root.MainQuests) { const q = root.MainQuests.current(g); return q && !q.wait ? root.MainQuests.goal(g) : null }   /* v98.1328 · the walked main quest (js/main-quests.js) decides the ◆ town */
    const M = root.MainStory; if (!M || !g?.village?.main) return null; const id = M.stage(g).id; if (id === 'chase' && M.flag(g, 'pitSeen')) return M.flag(g, 'mipRan') && !M.flag(g, 'trailStep') ? 'thornwatch' : null; if (id === 'mine' && num(M.flag(g, 'frontStep')) >= 3) return 'deepcairn'; return GOAL[id] || null } catch (e) { return null } }
  const num = x => Number.isFinite(+x) ? +x : 0;
  root.MilestoneScenes = { RELEASED, SCENES, ORDER, GOAL, goal, after, seed };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.MilestoneScenes;
})(typeof window !== 'undefined' ? window : globalThis);
