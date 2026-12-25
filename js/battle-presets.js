/* v98.1655 · ready-made events of the battle check (battle-check.html, tab "เหตุการณ์"; user, 25 Dec 2026: "ขอปุ่ม preset event ตายตัว เช่น รวมพลทหารก่อนไปรบ, การเดินทัพ, event อื่นๆ").
   One button = the place, who stands where, and what they do, second by second. Nothing is random. Preview only: no rule of the battle and nothing of the story is read here.
   Cells are [u, v] from the middle of the scene: +u = down to the right on the screen, +v = down to the left; people who look SE or SW show their faces.
   LIST[id] = { name, about, place, zoom, cast: [[who, u, v, dir, mark?], …], run(K) }   who = a monster kind, 'ally:<key>' or 'hero' · place = a value of the check's place list
     K (js/battle-check.js, sceneKit): wait(ms) · walk(mark, du, dv, speed) · go(mark, u, v, speed) · hit([[from, to, damage], …], gap) · pose(mark, pose) · face(mark, dir) · fx(kind, to, from, level) · skill(mark, to) · boss(mark, turn) · fell(marks) · all(prefix)
     a mark names one fighter; all('r') gives every fighter whose mark begins with r */
(function (root) {
  'use strict';
  const KILL = 999, line = (who, mark, u, vs, dir) => vs.map((v, i) => [who, u, v, dir, mark + (i + 1)]), five = [-4, -2, 0, 2, 4], seq = async (list, f) => { for (const x of list) await f(x) };
  const LIST = {
    rally: { name: 'รวมพลทหารก่อนไปรบ', about: 'ทหารหลวงสองแถวยืนตรง นายทัพเดินตรวจแถว แล้วทั้งกองยื่นดาบขานรับพร้อมกัน', place: 'grass', zoom: .76,
      cast: [['ally:bram', -3, 3, 'NE', 'b'], ['hero', 5, 1, 'SW', 'gh'], ...[-3, -1, 1, 3].map((u, i) => ['soldier', u, 0, 'SW', 'f' + i]), ...[-3, -1, 1, 3].map((u, i) => ['soldier', u, -2, 'SW', 'g' + i])],
      async run(K) { await K.wait(500); await K.go('b', 3, 3, 2.6); await K.go('b', 0, 3, 3); K.face('b', 'NE'); await K.wait(500); K.pose('b', 'windup'); await K.wait(500); K.pose(K.all('f'), 'strike'); await K.wait(180); K.pose(K.all('g'), 'strike'); await K.wait(1500); K.pose([...K.all('f'), ...K.all('g'), 'b'], 'idle'); await K.wait(700) } },
    march: { name: 'การเดินทัพ', about: 'กองทหารสิบนาย แถวเรียงสอง เดินเข้าสนามแล้วหยุดพร้อมกัน', place: 'grass+town', zoom: .76,
      cast: [['hero', -1, 0, 'SE', 'rh'], ...[0, 1, 2, 3, 4].flatMap(i => [0, 1].map(k => ['soldier', -2 - i, k * 2 - 1, 'SE', 'r' + i + k]))],
      async run(K) { await K.wait(400); await K.walk(K.all('r'), 6, 0, 1.6); await K.wait(900) } },
    standoff: { name: 'สองทัพเผชิญหน้า', about: 'ทหารหลวงกับทหารนูเลทเดินเข้าหากัน แล้วตั้งท่าคุมเชิง', place: 'hills', zoom: .72,
      cast: [['hero', -6, 1, 'SE', 'h'], ...line('soldier', 'r', -5, five, 'SE'), ...line('nulethSoldier', 'n', 5, five, 'NW')],
      async run(K) { await K.wait(400); await Promise.all([K.walk(K.all('r'), 3, 0, 1.8), K.walk('h', 3, 0, 1.8), K.walk(K.all('n'), -3, 0, 1.8)]); await K.wait(300); K.pose([...K.all('r'), ...K.all('n')], 'guard'); await K.wait(1800); K.pose([...K.all('r'), ...K.all('n')], 'idle'); await K.wait(300) } },
    charge: { name: 'ประจัญบานกลางทุ่ง', about: 'สองทัพวิ่งเข้าปะทะพร้อมกัน แลกดาบสองรอบ แล้วแนวของนูเลทแตก', place: 'grass', zoom: .76,
      cast: [['hero', -6, 1, 'SE', 'h'], ...line('soldier', 'r', -5, five, 'SE'), ...line('nulethSoldier', 'n', 5, five, 'NW')],
      async run(K) { const R = K.all('r'), N = K.all('n'); await K.wait(400); await Promise.all([K.walk(R, 5, 0, 4.4), K.walk('h', 3, 0, 3), K.walk(N, -4, 0, 4.4)]); await K.hit(R.map((r, i) => [r, N[i], 6]), 90); await K.hit(N.map((n, i) => [n, R[i], i === 1 ? KILL : 6]), 90); await K.hit(R.flatMap((r, i) => i === 1 ? [] : [[r, N[i], i === 4 ? 6 : KILL]]), 120); await Promise.all([K.go('n2', 6, -3, 4.6), K.go('n5', 6, 4, 4.6)]); await K.wait(600) } },
    ambush: { name: 'โจรป่าซุ่มโจมตี', about: 'คณะเดินทางเดินอยู่กลางป่า โจรป่ากรูออกมาจากสี่ทาง แล้วโดนสวนกลับ', place: 'forest', zoom: .84,
      cast: [['hero', -3, 0, 'SE', 'h'], ['ally:kier', -3, 2, 'SE', 'k'], ['ally:luna', -5, 0, 'SE', 'l'], ['bandit', 4, 0, 'NW', 'x1'], ['bandit', 0, -5, 'SW', 'x2'], ['bandit', -1, 5, 'NE', 'x3'], ['bandit', 5, -3, 'NW', 'x4']],
      async run(K) { await K.wait(300); await K.walk(['h', 'k', 'l'], 3, 0, 2.4); await K.wait(250); await Promise.all([K.go('x1', 1, 0, 5), K.go('x2', -2, -1, 5), K.go('x3', 0, 3, 5), K.go('x4', 2, -3, 5)]); await K.hit([['x1', 'h', 5], ['x2', 'l', 5], ['x3', 'k', 5]], 120); await K.hit([['h', 'x1', KILL], ['k', 'x3', KILL], ['l', 'x2', KILL]], 220); await K.go('x4', 6, -5, 5.4); await K.wait(500) } },
    hold: { name: 'ตั้งแนวรับฝูงหมาป่า', about: 'ทหารห้านายยกโล่รับ ฝูงหมาป่าหิมะพุ่งชนแนวเป็นระลอก', place: 'snow', zoom: .8,
      cast: [['hero', -4, 1, 'SE', 'h'], ...line('soldier', 'r', -2, five, 'SE'), ...line('frostWolf', 'w', 5, [-4, 0, 4], 'NW'), ...line('frostWolf', 'y', 6, [-2, 2], 'NW')],
      async run(K) { const R = K.all('r'); await K.wait(300); K.pose(R, 'guard'); await K.wait(500); await K.walk(K.all('w'), -6, 0, 6); await K.hit([['w1', 'r1', 5], ['w2', 'r3', 5], ['w3', 'r5', 5]], 110); await K.hit([['r1', 'w1', KILL], ['r3', 'w2', KILL], ['r5', 'w3', KILL]], 110); await K.walk(K.all('y'), -7, 0, 6); await K.hit([['y1', 'r2', 5], ['y2', 'r4', 5]], 110); await K.hit([['r2', 'y1', KILL], ['r4', 'y2', KILL]], 110); await K.wait(500) } },
    barrage: { name: 'ระดมเวท', about: 'จอมเวทสามคนยิงไฟ น้ำแข็ง และสายฟ้าใส่กองกำลังนูเลท ปิดท้ายด้วยแสงศักดิ์สิทธิ์', place: 'sand', zoom: .76,
      cast: [['hero', -4, 0, 'SE', 'h'], ['ally:luna', -4, -3, 'SE', 'l'], ['ally:olwen', -4, 3, 'SE', 'o'], ...line('nulethSoldier', 'n', 3, [-3, 0, 3], 'NW'), ...line('nulethSoldier', 'm', 5, [-2, 2], 'NW')],
      async run(K) { await K.wait(300); await K.walk([...K.all('n'), ...K.all('m')], -1, 0, 2); await seq([['fire', 'n1', 'l'], ['ice', 'n3', 'o'], ['lightning', 'n2', 'h']], async ([k, to, by]) => { K.pose(by, 'windup'); await K.wait(380); K.fx(k, to, by, 3); await K.wait(750); K.pose(by, 'idle') }); K.pose(['h', 'l', 'o'], 'windup'); await K.wait(500); K.fx('holy', 'n2', 'h', 5); await K.wait(900); K.fell([...K.all('n'), ...K.all('m')]); await K.wait(1300); K.pose(['h', 'l', 'o'], 'idle'); await K.wait(300) } },
    boss: { name: 'ล้อมบอสยักษ์', about: 'พรรคพวกห้าคนล้อมโกเล็มหิน บอสทุบพื้น แล้วทุกคนรุมกลับ', place: 'ash', zoom: .8,
      cast: [['golem', 0, 0, 'SW', 'z'], ['hero', 0, 2, 'NE', 'h'], ['ally:bram', -2, 0, 'SE', 'b'], ['ally:kier', 2, 0, 'NW', 'k'], ['ally:mil', 2, -3, 'NW', 'm'], ['ally:luna', -3, 4, 'NE', 'l']],
      async run(K) { await K.wait(300); await K.boss('z', 0); await K.wait(300); await K.hit([['b', 'z', 6], ['h', 'z', 6], ['k', 'z', 6], ['l', 'z', 6]], 260); await K.hit([['m', 'z', 6]], 0); await K.wait(300) } },
    retreat: { name: 'ถอยทัพ', about: 'ทหารหลวงวิ่งถอย สองนายหันกลับมาตั้งรับ ให้ที่เหลือหนีทัน', place: 'swamp', zoom: .76,
      cast: [['hero', 1, 0, 'SE', 'rh'], ...line('soldier', 'r', 0, [-3, -1, 1, 3], 'SE'), ...line('soldier', 'g', -2, [-1, 1], 'SE'), ...line('nulethSoldier', 'n', -6, [-3, -1, 1, 3], 'SE')],
      async run(K) { await K.wait(300); await Promise.all([K.walk(K.all('r'), 6, 0, 3.4), K.walk(K.all('g'), 2, 0, 3).then(() => { K.face(K.all('g'), 'NW'); K.pose(K.all('g'), 'guard') }), K.walk(['n2', 'n3'], 5, 0, 3), K.walk(['n1', 'n4'], 4, 0, 2.4)]); await K.hit([['n2', 'g1', 6], ['n3', 'g2', 6]], 140); await K.hit([['g1', 'n2', KILL], ['g2', 'n3', KILL]], 140); await K.walk(K.all('g'), 5, 0, 3.4); await K.wait(400) } },
    victory: { name: 'ฉลองชัยชนะ', about: 'ศัตรูคนสุดท้ายล้มลง ทั้งกองทัพยกอาวุธโห่ร้อง', place: 'grass', zoom: .8,
      cast: [['hero', 0, 0, 'SE', 'h'], ['nulethSoldier', 1, 0, 'NW', 'n'], ['ally:bram', -2, -2, 'SE', 'a1'], ['ally:kier', -2, 2, 'SE', 'a2'], ...[[-4, -3], [-4, -1], [-4, 1], [-4, 3]].map(([u, v], i) => ['soldier', u, v, 'SE', 's' + i])],
      async run(K) { await K.wait(400); await K.hit([['h', 'n', KILL]], 0); await K.wait(500); K.pose('h', 'windup'); await K.wait(350); K.pose(K.all('a'), 'windup'); await K.wait(250); K.pose(K.all('s'), 'strike'); await K.wait(900); K.pose(K.all('s'), 'idle'); await K.wait(250); K.pose(K.all('s'), 'strike'); await K.wait(1100); K.pose(['h', ...K.all('a'), ...K.all('s')], 'idle'); await K.wait(500) } }
  };
  if (typeof module === 'object' && module.exports) module.exports = { LIST }; else root.BattlePresets = { LIST };
})(typeof window === 'object' ? window : globalThis);
