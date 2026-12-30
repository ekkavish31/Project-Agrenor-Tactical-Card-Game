/* v98.1777 · THE CHASE, PLAYED — the three steps "ตามรอย" of the main story (js/main-quests.js trail1–3) are walked, not only told. The story, its texts and its flags stay in js/story-cast.js (st:trail).
     trail1  read the prints: each one points somewhere, two prints lie ahead, only the one in that direction is Mip's. The wind covers them after a while (then a shepherd shows the way, three hours later).
     trail2  the big tree at Willowshore: wolves that still walk their rounds. Two cells away = unseen. Seen = a fight (lost: the step stays).
     trail3  the last prints before the snow covers them: the old road is long but firm, deep snow is short but one step counts as two. Too late = wait for daylight, the road is found all the same.
   play(id, { g, ctx }) → { ok: true } | { left: true } | { lost: true }. ctx = { area, scene, say, passTime, battle }. Pure, no DOM (tools/test-chase-walks.cjs). Texts are PROPOSALS until the creator approves them. */
(function (root) {
  'use strict';
  const tell = text => ({ who: null, text });
  const cube = (c, r) => { const x = c - (r - (r & 1)) / 2; return [x, r, -x - r] };
  const dist = (a, b) => { const p = cube(a.c, a.r), q = cube(b.c, b.r); return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])) };
  /* the direction as it looks on the screen */
  const DIR = ['ขวา', 'ขวาล่าง', 'ล่าง', 'ซ้ายล่าง', 'ซ้าย', 'ซ้ายบน', 'บน', 'ขวาบน'];
  const dir = (a, b) => { const x = q => q.c + .5 * (q.r & 1), t = Math.atan2((b.r - a.r) * .866, x(b) - x(a)); return DIR[(Math.round(t / (Math.PI / 4)) + 8) % 8] };

  /* ---------- 1 · รอยเท้าที่ชายป่า ---------- */
  const WOOD = ['##..###..#.##', '#..#......#.#', '#.....#.....#', '..#.......#..', '.............', '..#.#........', '#.....#..#..#', '#..#......#.#', '###..##.##.##'];
  const PRINTS = [{ c: 2, r: 4 }, { c: 4, r: 2 }, { c: 6, r: 5 }, { c: 9, r: 3 }, { c: 11, r: 6 }], SHEEP = [null, { c: 4, r: 6 }, { c: 7, r: 1 }, { c: 8, r: 7 }, { c: 11, r: 1 }], WIND = 28;
  async function trail1(p) {
    let left = WIND, at = 0, L = null, to = '';
    const print = i => ({ id: 'p' + i, ...PRINTS[i], icon: '🐾', name: 'รอยเท้า', async run() {
      if (i === PRINTS.length - 1) return 'finish:found';
      L?.drop('s' + i); at = i + 1; to = dir(PRINTS[i], PRINTS[at]); L?.add(print(at)); L?.add(sheep(at));
      p.ctx.say?.('🐾 รอยเล็กและลึกที่ปลายเท้า เหมือนมันวิ่ง · ปลายเท้าหันไปทาง <b>' + to + '</b>', 5200); return 'gone' } });
    const sheep = i => ({ id: 's' + i, ...SHEEP[i], icon: '🐾', name: 'รอยเท้า', async run() { left = Math.max(1, left - 3); p.ctx.say?.('🐑 รอยกีบแกะที่วิ่งหนีออกจากคอก ไม่ใช่ Mip · รอยก่อนหน้าหันไปทาง <b>' + to + '</b>', 5200); return 'gone' } });
    const r = await p.ctx.area({ title: 'ชายป่าธอร์นวอตช์', sub: 'ดูว่าปลายเท้าหันไปทางไหน แล้วหารอยถัดไปทางนั้น · รอยแกะปนอยู่ด้วย', biome: 'forest', seed: 7761, dang: 0, foes: ['wolf'], map: WOOD, spots: [print(0)],
      status: () => ' · ' + (to ? 'รอยล่าสุดหันไปทาง' + to : 'เริ่มจากรอยแรกข้างหน้า') + ' · ลมจะกลบรอยใน ' + left + ' ก้าว',
      onStep(pos, live) { L = live; if (--left > 0) return null; const q = PRINTS[PRINTS.length - 1]; return at === PRINTS.length - 1 && pos.c === q.c && pos.r === q.r ? 'finish:found' : 'finish:late' } });
    if (r === 'late') { p.ctx.passTime?.(3); await p.ctx.scene('🐾 ตามรอย', [tell('ลมพัดใบไม้ทับรอยจนมองไม่ออก คุณเดินวนอยู่สามชั่วโมง จนคนเลี้ยงสัตว์คนหนึ่งกวักมือเรียกไปดูรอยที่ขอบทุ่งของเขา')]) }
    return r === 'found' || r === 'late' ? { ok: true } : { left: true };
  }

  /* ---------- 2 · ต้นไม้ใหญ่ที่วิลโลว์ชอร์ ---------- */
  const TREE = ['#############', '#....#..#...#', '..#.......#.#', '....#..#.....', '.............', '....#..#.....', '..#.......#.#', '#....#..#...#', '#############'];
  const PACK = [[[3, 2], [3, 3], [3, 4], [3, 5], [3, 6], [3, 5], [3, 4], [3, 3]], [[6, 6], [6, 5], [6, 4], [6, 3], [6, 2], [6, 3], [6, 4], [6, 5]], [[9, 2], [9, 3], [9, 4], [9, 5], [9, 6], [9, 5], [9, 4], [9, 3]]], FUR = { c: 12, r: 4 };
  async function trail2(p) {
    let n = 0; const at = i => { const q = PACK[i][n % PACK[i].length]; return { c: q[0], r: q[1] } }, W = { icon: '🐺', name: 'หมาป่า' };
    const near = pos => PACK.some((_, i) => dist(pos, at(i)) <= 1);
    const r = await p.ctx.area({ title: 'ดงไม้ริมวิลโลว์ชอร์', sub: 'หมาป่าเดินวนขึ้นลงทีละช่องเมื่อคุณก้าว · อยู่ห่างอย่างน้อย 2 ช่อง ไม่งั้นต้องสู้ทั้งฝูง', biome: 'forest', seed: 7762, dang: .7, foes: ['wolf'], map: TREE, lit: true,
      spots: [...PACK.map((_, i) => ({ id: 'w' + i, kind: 'mark', ...at(i), ...W })), { id: 'z0', kind: 'mark', c: 11, r: 3, icon: '🐺', name: 'นอนนิ่ง' }, { id: 'z1', kind: 'mark', c: 11, r: 5, icon: '🐺', name: 'นอนนิ่ง' }, { ...FUR, icon: '🌳', name: 'ต้นไม้ใหญ่', run: async () => 'finish:found' }],
      onStep(pos, live) { if (near(pos)) return 'finish:seen'; n++; PACK.forEach((_, i) => live.put('w' + i, at(i).c, at(i).r, W)); if (near(pos)) return 'finish:seen'; return null } });
    if (r === 'found') return { ok: true }; if (r !== 'seen') return { left: true };
    await p.ctx.scene('🐾 ตามรอย', [{ who: null, shake: true, text: 'กิ่งไม้หักใต้เท้า หมาป่าทั้งฝูงหันมาพร้อมกัน' }]);
    return await p.ctx.battle('wolf', .7, { n: 3, obj: '', title: 'ฝูงหมาป่าในดงไม้' }) === 'win' ? { ok: true } : { lost: true };
  }

  /* ---------- 3 · ปลายรอยก่อนหิมะกลบ ---------- */
  const PASS = ['#############', '##.......####', '#..#.##....##', '...#.....#...', '......#......', '...##....#...', '#.....##...##', '##.......####', '#############'];
  const WAY = [[0, 4], [1, 4], [2, 4], [2, 3], [2, 2], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [7, 2], [7, 3], [7, 4], [8, 4], [8, 5], [8, 6], [9, 6], [10, 6], [10, 5], [11, 4], [12, 4]], SNOW = 20, END = { c: 12, r: 4 };
  const firm = (c, r) => WAY.some(q => q[0] === c && q[1] === r), cost = q => firm(q.c, q.r) ? 1 : 2;
  async function trail3(p) {
    let left = SNOW; const marks = [[2, 2], [4, 1], [6, 1], [7, 3], [9, 6]], FP = { icon: '🐾', name: '' };
    const r = await p.ctx.area({ title: 'ช่องเขาหน้าด่านเมียร์นูล', sub: 'ไปให้ถึงรอยสุดท้ายก่อนหิมะกลบ · ถนนสีเข้มอ้อมแต่นับ 1 ช่วง หิมะลึกตัดตรงแต่นับ 2 ช่วง', biome: 'snow', seed: 7763, dang: 0, foes: ['wolf'], map: PASS, lit: true, road: (c, r) => firm(c, r) ? '#8b7a62' : null,
      spots: [...marks.map((q, i) => ({ id: 'm' + i, kind: 'mark', c: q[0], r: q[1], ...FP })), { ...END, icon: '🐾', name: 'รอยสุดท้าย', run: async () => 'finish:found' }],
      status: () => ' · หิมะจะกลบรอยใน ' + Math.max(0, left) + ' ช่วง',
      onStep(pos, live) { left -= cost(pos); if (pos.c === END.c && pos.r === END.r && left >= 0) return 'finish:found'; marks.forEach((_, i) => { if (left < (marks.length - i) * SNOW / (marks.length + 1)) live.drop('m' + (marks.length - 1 - i)) });
        if (left <= 0) return 'finish:late'; if (left <= 5 && left + cost(pos) > 5) p.ctx.say?.('❄ รอยเหลือแค่เงาจาง ๆ แล้ว'); return null } });
    if (r === 'late') { p.ctx.passTime?.(4); await p.ctx.scene('🐾 ปลายรอย', [tell('หิมะกลบรอยจนขาวไปทั้งช่องเขา คุณหลบลมใต้ชะง่อนหินอยู่สี่ชั่วโมง พอลมซา พื้นหิมะก็ยุบให้เห็นแนวถนนสายเก่าทีละช่วง')]) }
    return r === 'found' || r === 'late' ? { ok: true } : { left: true };
  }

  const PLAYS = { trail1, trail2, trail3 };
  const play = (id, p) => PLAYS[id] && p.ctx.area ? PLAYS[id](p) : Promise.resolve({ ok: true });
  const api = { PLAYS, play, dist, dir, WOOD, PRINTS, SHEEP, WIND, TREE, PACK, FUR, PASS, WAY, SNOW, END, cost };
  root.ChaseWalks = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
