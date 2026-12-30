/* v98.1778 · SIGNS YOU WALK TO — the nine "which sign is right?" steps of js/side-quests.js (stretch) are no longer picked from a list: a small place opens and you go and look.
     follow   three trails lead away; every sign you look at says something and shows the next one. A wrong trail ends somewhere and costs time.   (รอยเท้าแรก · ลานหินกระเทาะ · ทางแยกรอยล้อ · อวนผืนที่ห้า · รอยเท้าในดงไม้)
     lake     row to the islands: each one draws the line the light is seen along; go where the lines cross.   (แสงจากสามเกาะ)
     beacon   carry fuel to the hearth: feel it in the hand before you burn it.   (หอสัญญาณแรก)
     books    look at both log books and what they were written beside, then lay them side by side.   (สมุดเวรสองเล่ม)
     raft     get under the canvas while the raftman walks his deck.   (ท่าแพท้ายบ้าน)
   play(title, { ctx, text, options, right }) → true (found; the caller tells `right.text`) | false (walked away: the step stays). The endings of wrong ways are the `miss` texts of js/side-quests.js. Pure, no DOM (tools/test-track-walks.cjs). New texts are PROPOSALS. */
(function (root) {
  'use strict';
  const tell = text => ({ who: null, text });
  const px = q => ({ x: q.c + .5 * (q.r & 1), y: q.r * .866 });
  const cube = (c, r) => { const x = c - (r - (r & 1)) / 2; return [x, r, -x - r] };
  const dist = (a, b) => { const p = cube(a.c, a.r), q = cube(b.c, b.r); return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])) };
  const missOf = (p, v) => p.options.find(o => o.value === v)?.miss || '';
  const OPEN = ['#############', '#..........##', '#...........#', '#....#.......', '.............', '#....#.......', '#...........#', '#..........##', '#############'];

  /* ---------- three trails ---------- each: value → [icon, name, [c, r, what you see] …] */
  const TRAILS = {
    'รอยเท้าแรก': { biome: 'forest', sub: 'รอยขาดตรงพื้นหิน · เดินดูร่องรอยรอบๆ ว่าอันไหนเป็นของตัวใหญ่', ways: {
      deer: ['🦌', 'รอยกีบ', [3, 6, 'รอยกีบเล็กสองแฉก ก้าวสั้นและสม่ำเสมอ ไม่ได้วิ่งหนีอะไร'], [6, 7, 'รอยกีบเลี้ยวลงไปทางลำธาร'], [9, 6]],
      twig: ['🌿', 'กิ่งไม้หัก', [2, 2, 'กิ่งหักปลายแห้งสีเทา'], [1, 6, 'กิ่งหักอีกอัน ล้มไปทางเดียวกับลม'], [4, 7]],
      bark: ['🌲', 'ต้นไม้ถลอก', [4, 3, 'เปลือกไม้ถลอกสูงเหนือหัว ยางยังเหนียวติดนิ้ว'], [7, 2, 'อีกต้น สูงกว่าเดิม ห่างกันหนึ่งช่วงกระโดด'], [10, 4]] } },
    'ลานหินกระเทาะ': { biome: 'forest', sub: 'รอยเท้าหลายขนาดปนกัน · ดูว่ารอยไหนเดินออกไปจากลานจริง', ways: {
      big: ['🐾', 'รอยใหญ่', [3, 2, 'รอยใหญ่กดลึกเท่ากันทุกก้าว เหมือนเดินช้าๆ'], [6, 1, 'รอยเริ่มโค้งกลับ'], [5, 7]],
      pile: ['🪨', 'กองหิน', [4, 5, 'หินขนาดเท่ากันซ้อนไว้เป็นระเบียบ'], [7, 6, 'อีกกอง วางไว้หลังตอไม้ มองเห็นทางเข้าลานพอดี'], [9, 7]],
      small: ['🐾', 'รอยเล็ก', [3, 4, 'รอยเล็กเท่าฝ่ามือเด็ก เดินเตาะแตะ'], [7, 4, 'รอยใหญ่สองคู่มาเดินขนาบรอยเล็ก'], [11, 3]] } },
    'ทางแยกรอยล้อ': { biome: 'hills', sub: 'เกวียนที่ตามหาบรรทุกข้าวหนัก และออกมาตอนกลางคืน · เดินดูรอยล้อแต่ละทาง', ways: {
      hay: ['🛞', 'รอยล้อ', [3, 6, 'รอยตื้น มีฟางหล่นอยู่ข้างทาง'], [6, 7, 'ฟางหล่นหนาขึ้นเรื่อยๆ'], [9, 6]],
      deep: ['🛞', 'รอยล้อ', [4, 4, 'รอยลึก มีรอยเท้าคนเดินนำหน้าล้อ'], [7, 3, 'รอยเท้าหยุดทุกสิบก้าว เหมือนคนคลำทางในที่มืด'], [11, 3]],
      road: ['🛞', 'รอยล้อ', [3, 2, 'รอยลึก ล้อหมุนเร็วและตรง'], [7, 1, 'รอยเลี้ยวขึ้นถนนใหญ่'], [10, 1]] } },
    'อวนผืนที่ห้า': { biome: 'swamp', sub: 'อวนขาดกางอยู่บนหาด · เดินดูว่าอะไรทำมันขาด', ways: {
      edge: ['🧵', 'รอยขาด', [3, 2, 'รอยขาดตรงๆ ที่ขอบอวน ปลายด้ายเปื่อยแล้ว'], [6, 1]],
      slime: ['💧', 'เมือกใส', [4, 5, 'เมือกใสติดรอบรูกลม ยังไม่แห้ง'], [6, 7, 'เมือกหยดเป็นทาง ห่างกันเท่าๆ กัน'], [10, 6]],
      scale: ['🐟', 'เกล็ดปลา', [4, 3, 'เกล็ดปลาตัวใหญ่ ติดอยู่ข้างรูที่ขาด'], [8, 2, 'เกล็ดอีกสองแผ่นตรงชายน้ำ'], [11, 3]] } },
    'รอยเท้าในดงไม้': { biome: 'forest', night: true, sub: 'รอยแดงเพิ่งหายไปสี่รอย · เดินตามรอยใหม่ในดงไม้', ways: {
      boot: ['👢', 'รอยรองเท้า', [3, 2, 'รอยรองเท้าหนังคู่ใหญ่ เดินตรงไปที่ต้นไม้แล้วหยุดนาน'], [7, 1]],
      cane: ['🐾', 'รอยเล็ก', [4, 4, 'รอยเท้าเล็กๆ มีรูกลมอยู่ข้างขวาทุกก้าว'], [7, 5, 'รูกลมรูนี้มีน้ำมันหยดอยู่ข้างๆ ต้นไม้ตรงหน้าไม่มีรอยแดงแล้ว'], [11, 4]],
      drag: ['🍂', 'รอยลาก', [3, 6, 'รอยลากยาวบนใบไม้ มีสีแดงติดอยู่นิดหน่อย'], [6, 7, 'รอยลากมุดเข้าใต้พุ่มไม้เตี้ยๆ'], [9, 7]] } }
  };
  async function follow(p, T) {
    let L = null; const sign = (v, i) => { const [icon, name, ...pts] = T.ways[v], [c, r, see] = pts[i];
      return { id: v, c, r, icon, name, async run() {
        if (i < pts.length - 1) { L?.add(sign(v, i + 1)); p.ctx.say?.(icon + ' ' + see, 5200); return 'gone' }
        if (v === p.right.id) return 'finish:found'; p.ctx.passTime(1); p.ctx.say?.(missOf(p, v), 6500); return 'gone' } } };
    return await p.ctx.area({ title: p.title, sub: T.sub, biome: T.biome, seed: 7780, dang: 0, foes: ['wolf'], map: OPEN, lit: true, spots: Object.keys(T.ways).map(v => sign(v, 0)), onStep(pos, live) { L = live; return null } }) === 'found';
  }

  /* ---------- the light on the lake ---------- */
  const WATER = ['.............', '.............', '.............', '.............', '.............', '.............', '.............', '.............', '.............'];
  const LIGHT = { c: 3, r: 6 }, ISLES = [{ id: 'n', c: 3, r: 0, name: 'เกาะเหนือ', see: 'จากหาดกรวด แสงอยู่ทางใต้ตรงหน้าพอดี' }, { id: 'e', c: 11, r: 6, name: 'เกาะตะวันออก', see: 'จากบนก้อนหิน แสงอยู่ทางตะวันตกตรงๆ และไกลมาก' }, { id: 's', c: 7, r: 8, name: 'เกาะใต้', see: 'หันหน้าไปทางเหนือ แสงเยื้องไปทางซ้ายมือ' }];
  const NAMED = [{ v: 'bay', c: 9, r: 4, icon: '🌾', name: 'อ่าวตื้น' }, { v: 'mid', c: 6, r: 4, icon: '🌊', name: 'กลางน้ำ' }];
  /* the hexes a line of sight passes, from the island through the light to the edge of the map */
  const sight = o => { const a = px(o), b = px(LIGHT), n = Math.hypot(b.x - a.x, b.y - a.y), S = new Set(); for (let t = .5; t < 20; t += .1) { const x = a.x + (b.x - a.x) / n * t, y = a.y + (b.y - a.y) / n * t, r = Math.round(y / .866), c = Math.round(x - .5 * (r & 1)); if (r < 0 || r > 8 || c < 0 || c > 12) break; if (c !== o.c || r !== o.r) S.add(c + ',' + r) } return S };
  async function lake(p) {
    const seen = new Set(), lines = Object.fromEntries(ISLES.map(o => [o.id, sight(o)]));
    return await p.ctx.area({ title: p.title, sub: 'พายไปดูจากแต่ละเกาะ แล้วไปที่ที่เส้นสายตาตัดกัน', biome: 'lake', seed: 7781, dang: 0, foes: ['wolf'], map: WATER, lit: true,
      road: (c, r) => { const n = [...seen].filter(i => lines[i].has(c + ',' + r)).length; return n > 1 ? '#a8ecff' : n ? '#4f9fc4' : (c + r) % 2 ? '#24506b' : '#214a63' }, status: () => ' · ดูแล้ว ' + seen.size + '/3 เกาะ',
      spots: [...ISLES.map(o => ({ ...o, icon: '🪨', async run() { seen.add(o.id); p.ctx.say?.('🔵 ' + o.see + (seen.size === 2 ? ' · เส้นสายตาตัดกันแล้ว' : ''), 5200); return 'stay' } })), ...NAMED.map(o => ({ ...o, async run() { p.ctx.passTime(1); p.ctx.say?.(missOf(p, o.v), 6500); return 'gone' } }))],
      onStep(pos) { if ([...seen].filter(i => lines[i].has(pos.c + ',' + pos.r)).length > 1) return 'finish:found'; if (pos.c !== LIGHT.c || pos.r !== LIGHT.r) return null; p.ctx.say?.('น้ำตรงนี้มืดสนิท แต่ไกลออกไปเหมือนมีแสง · ต้องดูจากเกาะให้รู้ทิศก่อน'); return null } }) === 'found';
  }

  /* ---------- the first beacon ---------- */
  const FUEL = { snow: { c: 3, r: 2, icon: '🌲', name: 'กิ่งสนบนหิมะ', feel: 'หนักกว่าที่เห็น เกล็ดน้ำแข็งละลายใส่ถุงมือ' }, moss: { c: 9, r: 1, icon: '🌿', name: 'ตะไคร่บนกำแพง', feel: 'นุ่มและเย็น บีบแล้วมีน้ำซึมออกมา' }, stair: { c: 9, r: 6, icon: '🪵', name: 'แผ่นไม้ใต้บันได', feel: 'เบาและกรอบ เคาะแล้วเสียงใส' } };
  async function beacon(p) {
    let hand = null, L = null;
    const pile = v => { const F = FUEL[v]; return { id: v, c: F.c, r: F.r, icon: F.icon, name: F.name, async run() { const old = hand; hand = v; if (old) L?.add(pile(old)); p.ctx.say?.(F.icon + ' ' + F.feel + ' · เอาไปที่เตา หรือไปหยิบอย่างอื่นแทนก็ได้', 5200); return 'gone' } } };
    return await p.ctx.area({ title: p.title, sub: 'หาของแห้งมารองฟืน · หยิบแล้วลองสัมผัสดูก่อนเอาไปใส่เตา', biome: 'snow', seed: 7782, dang: 0, foes: ['wolf'], map: OPEN, lit: true, onStep(pos, live) { L = live; return null }, status: () => hand ? ' · ถือ' + FUEL[hand].name : ' · มือว่าง',
      spots: [...Object.keys(FUEL).map(pile), { c: 6, r: 4, icon: '🔥', name: 'เตาหอสัญญาณ', async run() { if (!hand) { p.ctx.say?.('โทบีเป่าเตาจนแก้มแดง · ในมือคุณยังไม่มีอะไร'); return 'stay' } if (hand === p.right.id) return 'finish:found'; p.ctx.say?.(missOf(p, hand), 6500); p.ctx.passTime(1); hand = null; return 'stay' } }] }) === 'found';
  }

  /* ---------- two log books ---------- */
  async function books(p) {
    const seen = new Set(), look = (id, c, r, icon, name, text) => ({ c, r, icon, name, async run() { seen.add(id); p.ctx.say?.(icon + ' ' + text, 6500); return 'stay' } });
    return await p.ctx.area({ title: p.title, sub: 'หาว่าทำไมสองเล่มลงวันที่ไม่ตรงกัน · ดูของรอบกว้าน แล้วเอาสมุดมาวางเทียบที่โต๊ะ', biome: 'hills', seed: 7783, dang: 0, foes: ['wolf'], map: OPEN, lit: true,
      spots: [look('dawn', 3, 2, '📕', 'สมุดทาลชอร์', 'หน้าปกในเขียนว่า "ขึ้นหน้าใหม่เมื่อฟ้าสาง" ทุกเวรเริ่มด้วยคำว่าเช้า'), look('night', 9, 2, '📗', 'สมุดอูราทาล', 'หัวกระดาษทุกหน้าพิมพ์ว่า "เที่ยงคืนถึงเที่ยงคืน"'), look('sign', 3, 6, '✍', 'รายชื่อเวร', missOf(p, 'sign').split(' คุณปิดสมุด')[0]), look('toll', 9, 6, '🪙', 'กล่องค่าผ่านทาง', missOf(p, 'toll').split(' คุณปิดสมุด')[0]),
        { c: 6, r: 4, icon: '📖', name: 'โต๊ะ', async run() { if (seen.has('dawn') && seen.has('night')) return 'finish:found'; p.ctx.say?.(seen.has('dawn') || seen.has('night') ? 'เล่มเดียวเทียบกับอะไรไม่ได้ · ไปดูสมุดของอีกฝั่งก่อน' : 'ทั้งสองคนยืนกอดอกรอ · ยังไม่มีอะไรให้วางเทียบ'); return 'stay' } }] }) === 'found';
  }

  /* ---------- the night raft ---------- */
  const PIER = ['#############', '##..#...#..##', '#...........#', '..#...#...#..', '.............', '..#...#...#..', '#...........#', '##..#...#..##', '#############'];
  const BEAT = [[7, 6], [6, 6], [5, 6], [5, 5], [5, 4], [5, 3], [5, 2], [6, 2], [7, 2], [7, 3], [7, 4], [7, 5]];
  async function raft(p) {
    for (;;) {
      let n = 0; const at = () => ({ c: BEAT[n % BEAT.length][0], r: BEAT[n % BEAT.length][1] }), M = { icon: '🏮', name: 'คนถ่อแพ' };
      const wrong = (v, c, r, icon, name) => ({ c, r, icon, name, async run() { p.ctx.passTime(3); p.ctx.say?.(missOf(p, v), 6500); return 'gone' } });
      const r = await p.ctx.area({ title: p.title, sub: 'คนถ่อเดินวนตรวจแพทุกก้าวที่คุณเดิน · อยู่ห่างตะเกียงของเขาอย่างน้อย 2 ช่อง แล้วหาทางไปกับแพ', biome: 'swamp', seed: 7784, dang: 0, foes: ['wolf'], map: PIER, lit: true,
        spots: [{ id: 'man', kind: 'mark', ...at(), ...M }, wrong('boat', 3, 7, '🛶', 'เรือเล็ก'), wrong('swim', 3, 1, '🌊', 'ลงว่ายน้ำ'), { c: 12, r: 4, icon: '⛺', name: 'ผ้าใบบนแพ', run: async () => 'finish:found' }],
        onStep(pos, live) { if (dist(pos, at()) <= 1) return 'finish:seen'; n++; live.put('man', at().c, at().r, M); return dist(pos, at()) <= 1 ? 'finish:seen' : null } });
      if (r === 'found') return true; if (r !== 'seen') return false;
      p.ctx.passTime(1); await p.ctx.scene('', [tell('แสงตะเกียงส่องมาโดนเท้า คุณทำทีเป็นคนเดินเล่นแล้วเลี้ยวกลับ รออยู่หนึ่งชั่วโมงจนเขาเลิกมองมาทางนี้')]);
    }
  }

  const PLAYS = { 'แสงจากสามเกาะ': lake, 'หอสัญญาณแรก': beacon, 'สมุดเวรสองเล่ม': books, 'ท่าแพท้ายบ้าน': raft };
  for (const k of Object.keys(TRAILS)) PLAYS[k] = p => follow(p, TRAILS[k]);
  const has = t => !!PLAYS[t];
  async function play(title, p) { if (p.text) await p.ctx.scene(title, [tell(p.text)]); return PLAYS[title]({ ...p, title }) }
  const api = { PLAYS, TRAILS, ISLES, LIGHT, FUEL, BEAT, PIER, sight, dist, has, play };
  root.TrackWalks = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
