// The towns outside Talchor (24 Dec 2026 · user: "ออกแบบผัง ในมาตรฐานเดียวกันกับ ผังเมืองใน Talchore"): one drawn plan per map, each with its own
// centre from its lore (docs/ART-SETTLEMENTS-GAZETTEER-TH.md), in the same form as layouts/talchor.js. Metres, x = east, z = south.
// Approved as drawings by the user (24 Dec 2026; draw them again with node tools/town/draw-plans.mjs). streetPlan() of talchor.js reads both files.
// Next to the talchor.js fields: title / core (what the centre is), marks = the ground kept free of houses for the centre's pieces:
//   [label, x, z, w, d, kind]   walls = lines of city wall, opened where a street crosses · the pieces themselves are in PIECES below
// A place: id → [x, z, front width, depth, face, { model, kind, label }]; ids of the 2D plan keep their id (quests use them).
import { PI, TURN, MAIN, WIDE, LANE, vec, road, round, P, run, tiles, ring, wall, tower, lamps } from './parts.js';
const arc = (r, a0, a1, c = [0, 0], rz = r) => { const n = Math.max(6, Math.round(Math.abs(a1 - a0) / 9)); return Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [+(c[0] + r * Math.cos(a)).toFixed(2), +(c[1] + rz * Math.sin(a)).toFixed(2)] }) };
const ray = (deg, r0, r1) => { const a = deg * Math.PI / 180; return [r0, r1].map(r => [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)]) };
const box = (x0, z0, x1, z1) => ({ poly: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], hard: true });
// Nirasa's bay: an ellipse with a quay all round, its points 4 m apart so that every quay stone lies on one side of it
const BAY = (() => { const at = a => [40 * Math.cos(a), 52 + 34 * Math.sin(a)], N = 2000, L = [0]; for (let i = 1; i <= N; i++) { const p = at((i - 1) / N * 2 * PI), q = at(i / N * 2 * PI); L.push(L[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])) }
  const n = Math.round(L[N] / 4); let i = 0; return Array.from({ length: n }, (_, k) => { while (L[i] < L[N] * k / n) i++; return at(i / N * 2 * PI).map(v => +v.toFixed(2)) }) })();
const B = 'building-';
const PAL = ['pal-narrow', 'pal-fisher', 'pal-merchant', 'pal-row', 'pal-corner', 'pal-lookout', 'pal-step', 'pal-ropemaker', 'pal-warehouse-home', 'pal-captain'].map(m => B + m), NUL = ['nul-tall', 'nul-trapper', 'nul-loghouse', 'nul-watch', 'nul-house', 'nul-elbow', 'nul-granite', 'nul-twin', 'nul-porch'].map(m => B + m);
const NIR = ['nir-captain', 'nir-cottage', 'nir-lookout', 'nir-clapboard', 'nir-twin', 'nir-boathouse', 'nir-balcony', 'nir-netloft', 'nir-corner', 'nir-pilehouse'].map(m => B + m), NOL = ['nol-terrace', 'nol-courtyard', 'nol-weaver', 'nol-watch', 'nol-flat', 'nol-stable', 'nol-gatehome', 'nol-tilehouse', 'nol-potter'].map(m => B + m), URA = ['ura-twostorey', 'ura-vintner', 'ura-corner', 'ura-veranda', 'ura-twin', 'ura-perch', 'ura-longhouse', 'ura-cook', 'ura-granary-home'].map(m => B + m);

export const REALM_TOWNS = {
  // ================================================================ Palfren: one port, three quarters along the same sea front
  haven: { title: 'ฟาลเฟรน · ย่านท่าเรือ', core: 'ลานปั้นจั่นหน้าท่าเรือ ถนนโกดังเลียบทะเล ตรอกแคบลาดลงจากเนิน', half: 92, heart: [0, 18], homes: PAL, step: 10.5, max: 46,
    roads: [road([[-92, 30], [92, 30]], WIDE), road([[0, -92], [0, 30]]), road([[-66, -34], [66, -34]]), ...[-60, -34, 34, 60].map(x => road([[x, -34], [x, 30]], LANE))],
    places: { inn: [-23.4, 15.4, 19, 15.6, 'e'], smith: [22.4, 16, 13, 13, 'w', { model: B + 'forge-haven', kind: 'smith', label: 'ช่างซ่อมเรือ' }] },
    spots: { board: [-8, 6, 0], people: [6, 12], rest: [9, 23.6, PI], 'link-market': [-84, 30], 'link-hall': [84, 30] }, gate: [0, -84, 'n', 'wall-village-gate'], spawn: [0, -76],
    courts: [[-16.4, 3, 32.8, 23.5, 'flag'], [-88, 4, 24, 20, 'sand']], fields: [],
    scape: { water: [{ poly: [[-150, 38], [60, 38], [60, 60], [88, 60], [88, 38], [150, 38], [150, 150], [-150, 150]], hard: true }], far: ['s'], terr: [{ z: -12, h: 1.575, x0: -72, x1: 72, ramps: [[0, 2.6, 13], [-60, 1.9, 12], [-34, 1.9, 12], [34, 1.9, 12], [60, 1.9, 12]] }] },
    marks: [['ท่าหินกับปั้นจั่น', 0, 50, 8, 24, 'piece'], ['ท่าไม้', -30, 48, 4, 20, 'piece'], ['ท่าไม้', -56, 48, 4, 20, 'piece'], ['ท่าไม้', 32, 48, 4, 20, 'piece'], ['ราวตากปลาและนาเกลือ', -76, 14, 22, 18, 'piece'], ['หอสัญญาณท่า', 74, 50, 9, 9, 'new']] },
  'haven~market': { title: 'ฟาลเฟรน · ย่านตลาด', core: 'อ่างเรือกลางตลาด เรือประมงเข้ามาขายถึงขอบลาน', half: 92, heart: [0, -14], homes: PAL, step: 10.5, max: 50,
    roads: [road([[-92, -16], [92, -16]]), road([[-26, -16], [-26, 22]]), road([[26, -16], [26, 22]]), road([[-56, 22], [56, 22]]), road([[-56, -54], [-56, 60]], LANE), road([[56, -54], [56, 60]], LANE), road([[-56, -54], [56, -54]], LANE), road([[-56, 60], [56, 60]], LANE)],
    places: { market: [0, -25.2, 16.4, 10.4, 's', { model: B + 'market-haven', kind: 'market', label: 'ตลาดปลา' }], shop: [35.4, 3, 8, 11, 'w'], apoth: [-36.4, 3, 9, 12, 'e', { model: B + 'pal-corner', kind: 'shop', label: 'ร้านยา' }] },
    spots: { 'link-main': [84, -16] }, gate: [-84, -16, 'w', 'wall-village-gate'], spawn: [-76, -16], courts: [[-22, -13, 44, 5, 'flag']], fields: [],
    scape: { water: [box(-19, -7, 19, 15), box(-5, 14, 5, 150)] },
    marks: [['สะพานหิน', 0, 22, 12, 6, 'piece'], ['สะพานไม้', 0, 60, 12, 4, 'piece'], ['แผงผ้าใบหลากสี', -13, -10.6, 14, 4, 'piece'], ['แผงผ้าใบหลากสี', 13, -10.6, 14, 4, 'piece'], ['เรือขายปลา', -10, -3, 9, 4, 'piece'], ['เรือขายปลา', 10, -3, 9, 4, 'piece']] },
  'haven~hall': { title: 'ฟาลเฟรน · ย่านสภาพ่อค้า', core: 'ลานสภาเปิดออกทะเล บันไดกว้างลงน้ำ ธงตราแต่ละตระกูล', half: 92, heart: [0, 8], homes: PAL, step: 11.5, max: 40,
    roads: [road([[-92, 34], [92, 34]], WIDE), road([[-27, 34], [-27, -40]]), road([[27, 34], [27, -40]]), road([[-58, -40], [58, -40]]), road([[-58, -40], [-58, 34]], LANE), road([[58, -40], [58, 34]], LANE), road([[0, -92], [0, -40]])],
    places: { hall: [0, -21, 16, 13, 's'] }, spots: { 'link-main': [-84, 34] }, gate: [0, -84, 'n', 'wall-village-gate'], spawn: [0, -76],
    courts: [[-24.6, -13, 49.2, 43.4, 'flag']], fields: [], scape: { water: [{ poly: [[-150, 42], [150, 42], [150, 150], [-150, 150]], hard: true }], far: ['s'] },
    marks: [['แถวเสาธงตระกูล', -17, 8, 3, 30, 'piece'], ['แถวเสาธงตระกูล', 17, 8, 3, 30, 'piece'], ['บันไดลงน้ำ', 0, 44, 24, 5, 'new'], ['ท่าเรือสภา', -40, 50, 5, 16, 'piece'], ['ท่าเรือสภา', 40, 50, 5, 16, 'piece'], ['ตาชั่งพ่อค้า', 0, 8, 5, 5, 'piece']] },

  // ================================================================ Nuleth: the grey-walled capital on the river plain
  nulasa: { title: 'นูลาซา · ย่านประตูเมือง', core: 'หอระฆังรุ่งอรุณ ถนนวงแหวนล้อมรอบ', half: 92, heart: [0, 0], homes: NUL, step: 11, max: 46, ground: 'snow', walls: [[-74, 74, 74, 74], [-74, -74, -74, 74], [74, -74, 74, 74], [-74, -74, 74, -74]],
    roads: [road(arc(20, 0, 360)), road([[0, 92], [0, 20]], WIDE), road([[0, -20], [0, -92]]), road([[-20, 0], [-92, 0]]), road([[20, 0], [50, 0]]), road(arc(50, 0, 360), LANE)],
    places: { inn: round(135, 23.6, 18, 15), smith: round(-45, 23.6, 15, 12, { model: B + 'forge-nulasa', kind: 'smith', label: 'ช่างเหล็ก' }) },
    spots: { wall: [0, 66], board: [-9, 9, PI * .75], people: [9, 7], rest: [10, -9, -PI / 4], 'link-market': [-84, 0], 'link-hall': [0, -84] }, gate: [0, 84, 's'], spawn: [0, 80],
    courts: [], square: { c: [0, 0], h: [10, 10], r: 17 }, fields: [], scape: { water: [], snow: true },
    marks: [['หอระฆัง', 0, 0, 9, 9, 'new'], ['โรงเสบียงหน้าหนาว', 21.6, 21.6, 13, 11, 'new', 45], ['ค่ายทหาร', -21.6, -21.6, 13, 11, 'new', 45], ['ประตูหินสองชั้น', 0, 74, 16, 8, 'piece'], ['ประตูกำแพงเหนือ', 0, -74, 11, 5, 'piece'], ['ประตูกำแพงตะวันตก', -74, 0, 5, 11, 'piece']] },
  'nulasa~market': { title: 'นูลาซา · ย่านตลาด', core: 'ลานเลื่อนกวาดหิมะ เตาไฟกลางลาน ตลาดในร่ม ท่าเรือแม่น้ำ', half: 92, heart: [0, 0], homes: NUL, step: 11, max: 46, ground: 'snow', walls: [[-46, -76, 76, -76], [76, -76, 76, 76], [-46, 76, 76, 76]],
    roads: [road([[-46, -16], [25, -16]]), road([[-46, 16], [25, 16]]), road([[25, -46], [25, 46]]), road([[25, 0], [92, 0]]), road([[-46, -46], [-46, 46]]), road([[-46, -46], [56, -46]], LANE), road([[-46, 46], [56, 46]], LANE), road([[56, -46], [56, 46]], LANE), road([[0, 92], [0, 46]])],
    places: { market: [-2, -25, 12, 11, 's', { model: B + 'market-nulasa', kind: 'market', label: 'ตลาดในร่ม' }], shop: [-2, 24.6, 10, 11.4, 'n'] },
    spots: { 'link-main': [84, 0] }, gate: [0, 84, 's'], spawn: [0, 76], courts: [[-40, -12.6, 61, 25.2, 'flag']], fields: [],
    scape: { water: [{ line: [[-66, -120], [-62, -50], [-66, 0], [-61, 50], [-66, 120]], w: 17 }], snow: true },
    marks: [['เตาไฟใหญ่', -8, 0, 6, 6, 'piece'], ['แผงขนสัตว์', -26, -7, 16, 4, 'piece'], ['แผงขนสัตว์', -26, 7, 16, 4, 'piece'], ['ลานจอดเลื่อน', 12, 0, 13, 16, 'piece'], ['ท่าเรือแม่น้ำ', -55, 0, 10, 6, 'piece'], ['ประตูกำแพงใต้', 0, 76, 11, 5, 'piece'], ['ประตูกำแพงตะวันออก', 76, 0, 5, 11, 'piece']] },
  'nulasa~hall': { title: 'นูลาซา · ย่านราชสำนัก', core: 'ลานสวนสนามไต่ขึ้นสองชั้นสู่วังหินบนเนิน', half: 92, heart: [0, 24], homes: NUL, step: 11, max: 40, ground: 'snow', walls: [[-76, -76, 76, -76], [-76, -76, -76, 76], [76, -76, 76, 76]],
    roads: [road([[0, 92], [0, -34]], WIDE), road([[-60, 50], [92, 50]]), road([[-34, 50], [-34, -8]]), road([[34, 50], [34, -8]]), road([[-60, -8], [60, -8]]), road([[-60, -8], [-60, 50]], LANE), road([[60, -8], [60, 50]], LANE)],
    places: { hall: [0, -45, 13, 13, 's'] }, spots: { 'link-main': [0, 84] }, gate: [84, 50, 'e'], spawn: [72, 50],
    courts: [[-30, 14, 26, 32, 'flag'], [4, 14, 26, 32, 'flag'], [-30, -37, 60, 9, 'flag']], fields: [], scape: { water: [], snow: true, terr: [{ z: 5, h: 1.575, x0: -70, x1: 70, ramps: [[0, 3.6, 12], [-34, 2.6, 12], [34, 2.6, 12], [-60, 1.9, 12], [60, 1.9, 12]] }, { z: -23, h: 1.575, x0: -70, x1: 70, ramps: [[0, 3.6, 12]] }] },
    marks: [['ปีกวังหิน', -20, -46, 22, 13, 'new'], ['ปีกวังหิน', 20, -46, 22, 13, 'new'], ['แถวธงแดงเลือดนก', -7, 30, 3, 28, 'piece'], ['แถวธงแดงเลือดนก', 7, 30, 3, 28, 'piece'], ['ลานฝึก', -19, 30, 16, 22, 'piece'], ['ลานฝึก', 19, 30, 16, 22, 'piece'], ['ประตูกำแพงตะวันออก', 76, 50, 5, 11, 'piece']] },

  // ================================================================ Nirtal: the lake gate every ship must pass
  nirasa: { title: 'เนียราซา · ย่านประตูเมือง', core: 'อ่าวครึ่งวงกลม โซ่กั้นท่าสองชั้น หอค่าผ่านคู่', half: 92, heart: [0, 10], homes: NIR, step: 11, max: 42,
    roads: [road([[-46, 74], ...arc(46, 180, 360, [0, 52], 40), [46, 74]]), road([[0, 12], [0, -92]]), road([[-92, -16], [92, -16]]), road([[-46, 52], [-46, -48]], LANE), road([[46, 52], [46, -48]], LANE), road([[-46, -48], [46, -48]], LANE), road([[-74, -16], [-74, 52], [-46, 52]], LANE), road([[74, -16], [74, 52], [46, 52]], LANE)],
    places: { inn: [-16.4, -1.4, 19, 15, 's'], smith: [54.6, 21, 15.6, 11, 'w', { model: B + 'forge-nirasa', kind: 'smith', label: 'ช่างโซ่และสมอ' }] }, spots: { board: [-4.6, 5.4, 0], people: [6, 7], rest: [22, 9, PI], 'link-market': [84, -16], 'link-hall': [0, -84] }, gate: [-84, -16, 'w', 'wall-village-gate'], spawn: [-80, -16],
    courts: [[4, -10, 26, 17, 'flag']], fields: [], scape: { water: [{ poly: BAY, hard: true }, { poly: [[-150, 80], [150, 80], [150, 150], [-150, 150]] }], far: ['s'] },
    marks: [['หอค่าผ่าน', -31, 76, 8, 8, 'new'], ['หอค่าผ่าน', 31, 76, 8, 8, 'new'], ['โซ่ชั้นใน', 0, 74, 52, 1.6, 'new'], ['โซ่ชั้นนอก ขัดเงา', 0, 81, 58, 2.4, 'new'], ['บ้านบนเสา', -25, 44, 9, 9, 'piece'], ['บ้านบนเสา', 25, 44, 9, 9, 'piece'], ['ทางไม้', -34.8, 44, 11, 3, 'piece'], ['ทางไม้', 34.8, 44, 11, 3, 'piece'], ['ท่าตรวจเรือ', 0, 28, 7, 18, 'piece'], ['ลานตรวจสินค้า', 17, -2, 14, 8, 'piece']] },
  'nirasa~market': { title: 'เนียราซา · ย่านตลาด', core: 'เกาะตลาดกลางคลอง ข้ามสะพานได้สองฝั่ง', half: 92, heart: [0, 0], homes: NIR, step: 11, max: 48,
    roads: [road([[-92, 0], [92, 0]]), road([[-37, -31], [37, -31], [37, 31], [-37, 31], [-37, -31]]), road([[-64, -58], [64, -58]], LANE), road([[-64, 58], [64, 58]], LANE), road([[-64, -58], [-64, 58]], LANE), road([[64, -58], [64, 58]], LANE), road([[-37, -31], [-37, -58]], LANE), road([[37, 31], [37, 58]], LANE)],
    places: { market: [-9.6, -8.6, 13, 9.6, 's', { model: B + 'market-nirasa', kind: 'market', label: 'ตลาดปลา' }], shop: [8.6, -8.4, 11, 9.4, 's'] }, spots: { 'link-main': [-84, 0] }, gate: [84, 0, 'e', 'wall-village-gate'], spawn: [76, 0],
    courts: [[-18, 3, 36, 11, 'flag']], fields: [], scape: { water: [box(-30, -25, 30, -16), box(-30, 16, 30, 25), box(-30, -25, -21, 25), box(21, -25, 30, 25), box(-4, -150, 4, -24), box(-4, 24, 4, 150)] },
    marks: [['สะพานหิน', -25.5, 0, 12, 6, 'piece'], ['สะพานหิน', 25.5, 0, 12, 6, 'piece'], ['สะพานไม้', 0, -31, 11, 5, 'piece'], ['สะพานไม้', 0, 31, 11, 5, 'piece'], ['สะพานไม้', 0, -58, 11, 4, 'piece'], ['สะพานไม้', 0, 58, 11, 4, 'piece'], ['กองเกลือ', -10, 8.6, 13, 7, 'piece'], ['แผงปลา', 9, 8.6, 14, 7, 'piece']] },
  'nirasa~hall': { title: 'เนียราซา · ย่านสภาเรือ', core: 'สภาเรือบนแหลมหินกลางทะเลสาบ เรือจอดขนาบสองข้าง', half: 92, heart: [18, 0], homes: NIR, step: 11, max: 42,
    roads: [road([[10, 92], [10, -62]], WIDE), road([[-92, 0], [34.6, 0]]), road([[-58, -32], [10, -32]], LANE), road([[-58, 32], [10, 32]], LANE), road([[-26, -62], [-26, 62]]), road([[-58, -62], [-58, 62]], LANE), road([[-58, -62], [10, -62]], LANE), road([[-58, 62], [10, 62]], LANE)],
    places: { hall: [45, 0, 13, 13, 'w'] }, spots: { 'link-main': [10, 84] }, gate: [-84, 0, 'w', 'wall-village-gate'], spawn: [-76, 0], courts: [[18, -9, 18, 18, 'flag']], fields: [],
    scape: { water: [{ poly: [[20, -150], [20, -12], [54, -12], [54, 12], [20, 12], [20, 150], [150, 150], [150, -150]], hard: true }], far: ['e'] },
    marks: [['ท่าเรือสภา', 40, -26, 38, 5, 'piece'], ['ท่าเรือสภา', 40, 26, 38, 5, 'piece'], ['ปั้นจั่นยกเรือ', 24, -44, 8, 8, 'piece'], ['แถวเสาทองเหลือง', 27, -7, 16, 2, 'piece'], ['แถวเสาทองเหลือง', 27, 7, 16, 2, 'piece']] },

  // ================================================================ Noluth: the caravan city of the open plain
  nolasa: { title: 'โนลาซา · ย่านประตูเมือง', core: 'ลานสัญญา ตาชั่งใหญ่กลางสี่แยก ลานคาราวานล้อมเมือง', half: 96, heart: [0, 0], homes: NOL, step: 13, max: 34, ground: 'dry',
    roads: [road([[-20, -20], [20, -20], [20, 20], [-20, 20], [-20, -20]]), road([[-96, 0], [-20, 0]], WIDE), road([[20, 0], [96, 0]], WIDE), road([[0, -96], [0, -20]], WIDE), road([[0, 20], [0, 96]], WIDE), road([[-48, -48], [48, -48], [48, 48], [-48, 48], [-48, -48]], LANE)],
    places: { inn: [-32, -17.4, 23, 16, 'e'], smith: [29.6, 16, 18.6, 10.6, 'w', { model: B + 'forge-nolasa', kind: 'smith', label: 'ช่างล้อเกวียน' }] }, spots: { board: [-11, 11, PI * .75], people: [10, -9], rest: [12, 11, -PI * .75], 'link-market': [-88, 0], 'link-hall': [0, -88] }, gate: [0, 88, 's'], spawn: [0, 80],
    courts: [[-16.6, -16.6, 33.2, 33.2, 'sandstone'], [-90, -90, 38, 82, 'earth'], [54, -90, 36, 82, 'earth'], [-90, 8, 38, 82, 'earth'], [54, 8, 36, 82, 'earth']], fields: [], scape: { water: [] },
    marks: [['ตาชั่งสัญญา', 0, 0, 7, 7, 'new'], ...[[-71, -49], [72, -49], [-71, 49], [72, 49]].map(([x, z]) => ['วงเกวียนกับกองไฟ', x, z, 24, 24, 'piece']), ['ซุ้มประตูอิฐ', 0, 56, 11, 4, 'new'], ['ซุ้มประตูอิฐ', 0, -56, 11, 4, 'new'], ['ซุ้มประตูอิฐ', -56, 0, 4, 11, 'new'], ['ซุ้มประตูอิฐ', 56, 0, 4, 11, 'new']] },
  'nolasa~market': { title: 'โนลาซา · ย่านตลาด', core: 'ตลาดผ้าทรงสามเหลี่ยม ถนนคาราวานสามสายมาบรรจบ', half: 92, heart: [0, 8], homes: NOL, step: 13, max: 36, ground: 'dry',
    roads: [road([[0, -36], [38, 28], [-38, 28], [0, -36]]), road([[-92, 28], [-38, 28]], WIDE), road([[38, 28], [92, 28]], WIDE), road([[0, -92], [0, -36]], WIDE), road([[-38, 28], [-38, 62], [38, 62], [38, 28]], LANE), road([[0, -62], [-62, -62], [-62, 28]], LANE), road([[0, -62], [62, -62], [62, 28]], LANE)],
    places: { market: [0, 6, 13, 12.4, 's', { model: B + 'market-nolasa', kind: 'market', label: 'ตลาดผ้า' }], shop: [0, 36.6, 13, 9.6, 'n'] }, spots: { 'link-main': [84, 28] }, gate: [-84, 28, 'w', 'scape-nol-gate'], spawn: [-76, 28],
    courts: [[-16, 14, 32, 10.6, 'sandstone'], [-54, -22, 24, 26, 'earth']], fields: [], scape: { water: [] },
    marks: [['ราวผ้าและกันสาด', -21, 20.6, 11, 6, 'piece'], ['ราวผ้าและกันสาด', 21, 20.6, 11, 6, 'piece'], ['ลานเสาธงสัญญา', 0, -13.4, 12, 13, 'piece'], ['คอกสัตว์และรางน้ำ', -42, -9, 20, 22, 'piece']] },
  'nolasa~hall': { title: 'โนลาซา · ย่านสมาคมนายกอง', core: 'ลานวงรีเดินขบวนคาราวาน ป่าเสาธงตรงกลาง', half: 92, heart: [0, 0], homes: NOL, step: 13, max: 34, ground: 'dry',
    roads: [road(arc(42, 0, 360, [0, 0], 25), WIDE), road([[0, 25], [0, 92]], WIDE), road([[42, 0], [92, 0]], WIDE), road([[-42, 0], [-70, 0]]), road([[-70, -54], [70, -54]], LANE), road([[-70, 56], [70, 56]], LANE), road([[-70, -54], [-70, 56]], LANE), road([[70, -54], [70, 56]], LANE)],
    places: { hall: [0, -35.6, 15, 13, 's'] }, spots: { 'link-main': [0, 84] }, gate: [84, 0, 'e', 'scape-nol-gate'], spawn: [76, 0], courts: [[-24, -10, 48, 20, 'sandstone']], fields: [], scape: { water: [] },
    marks: [['ป่าเสาธงสัญญา', 0, 0, 40, 13, 'piece'], ['โรงเกวียน', -28, -39, 18, 11, 'new'], ['คอกสัตว์', 28, -39, 18, 11, 'piece']] },

  // ================================================================ Urathal: the river confederation
  palasa: { title: 'ฟาลาซา · ย่านประตูเมือง', core: 'ท่าแพริมแม่น้ำ เสาวัดระดับน้ำ แถวยุ้งข้าว', half: 92, heart: [-22, 0], homes: URA, step: 12.5, max: 34, ground: 'dry',
    roads: [road([[-22, -92], [-22, 92]]), road([[-33, 0], [92, 0]]), road([[-22, -36], [58, -36]], LANE), road([[58, -36], [58, 38]], LANE), road([[-70, 38], [58, 38]], LANE), road([[-22, 64], [40, 64], [40, 38]], LANE), road([[-22, -62], [40, -62], [40, -36]], LANE)],
    places: { inn: [-6.4, 12.6, 19, 17.6, 'n'], smith: [18, 9, 17, 10.6, 'n', { model: B + 'forge-palasa', kind: 'smith', label: 'ช่างเหล็กเล็ก' }] }, spots: { board: [-16.6, -5.6, PI], people: [-28, 7], rest: [-28, -8, PI / 2], 'link-market': [84, 0], 'link-hall': [-22, -84] }, gate: [-22, 84, 's', 'street-town-gate-timber'], spawn: [-22, 76],
    courts: [[-34, -13, 9, 26, 'slate']], fields: [[-76, -40, 24, 60, 'green'], [-78, 14, 18, 30, 'green'], [-78, 66, 22, 34, 'green'], [76, -40, 24, 50, 'wheat'], [76, 40, 24, 56, 'green']],
    scape: { water: [{ line: [[-50, -120], [-45, -50], [-46, 0], [-42, 45], [-48, 120]], w: 19 }] },
    marks: [...[0, 1, 2, 3, 4].map(i => ['ยุ้งข้าวเสาหิน', -9 + i * 12.4, -18, 10, 12, 'new']), ['เสาวัดน้ำ', -34, -6, 3, 3, 'new'], ['ท่าแพ', -40, 0, 10, 6, 'piece'], ['ระหัดน้ำ', -38, -24, 6, 6, 'piece'], ['สะพานไม้', -43, 38, 24, 5, 'piece']] },
  'palasa~market': { title: 'ฟาลาซา · ย่านตลาด', core: 'ตลาดบนทางยกยาว คลองชลประทานขนาบ นาข้าวล้อม', half: 92, heart: [0, 0], homes: URA, step: 12.5, max: 34, ground: 'dry',
    roads: [road([[-92, 0], [92, 0]], WIDE), road([[-34, -40], [-34, 40]]), road([[36, -40], [36, 40]]), road([[-66, -40], [68, -40]], LANE), road([[-66, 40], [68, 40]], LANE)],
    places: { market: [-6, -9.4, 14, 10, 's', { model: B + 'market-palasa', kind: 'market', label: 'ตลาดข้าวและไวน์' }], shop: [14, 10.4, 14, 12.4, 'n'] }, spots: { 'link-main': [-84, 0] }, gate: [84, 0, 'e', 'street-town-gate-timber'], spawn: [76, 0],
    courts: [[-30, 4.4, 34, 11, 'terracotta'], [6, -15, 25, 10.6, 'terracotta']], fields: [[-46, -72, 44, 26, 'green'], [4, -74, 44, 24, 'green'], [52, -72, 40, 26, 'wheat'], [-46, 72, 44, 26, 'wheat'], [4, 74, 44, 24, 'green'], [52, 72, 40, 26, 'green']],
    scape: { water: [{ line: [[-120, -20], [-40, -20.6], [40, -20], [120, -20.6]], w: 5.6 }, { line: [[-120, 21], [-40, 20.6], [40, 21], [120, 20.6]], w: 5.6 }] },
    marks: [...[[-34, -20], [36, -20], [-34, 21], [36, 21]].map(([x, z]) => ['สะพาน', x, z, 6, 9, 'piece']), ['แผงผักและธัญพืช', -14, 9, 26, 6, 'piece'], ['ถังไวน์', 19, -9, 20, 6, 'piece'], ['ระหัดน้ำ', -52, -20, 6, 6, 'piece'], ['ระหัดน้ำ', 54, 21, 6, 6, 'piece']] },
  'palasa~hall': { title: 'ฟาลาซา · ย่านสภา', core: 'สภาทรงกลมไม่มีหัวโต๊ะ ถนนหกสายเข้าหกประตูเท่ากัน', half: 92, heart: [0, 0], homes: URA, step: 12.5, max: 36, ground: 'dry',
    roads: [road(arc(26, 0, 360)), ...[90, 270].map(a => road(ray(a, 26, 92))), ...[30, 150, 210, 330].map(a => road(ray(a, 26, 58))), road(arc(58, 0, 360), LANE)],
    places: { hall: [0, 0, 22, 22, 's', { model: B + 'council-palasa', kind: 'hall' }] }, spots: { 'link-main': [0, 84] }, gate: [0, -84, 'n', 'street-town-gate-timber'], spawn: [0, -76], courts: [], square: { c: [0, 0], h: [16, 16], r: 23 }, fields: [[-74, -74, 24, 24, 'green'], [74, -74, 24, 24, 'green'], [-74, 74, 24, 24, 'wheat'], [74, 74, 24, 24, 'wheat']], scape: { water: [] },
    marks: [['สภาทรงกลม 6 ประตู', 0, 0, 22, 22, 'new']] },
  vinehollow: { title: 'ไวน์ฮอลโลว์', core: 'บ่อน้ำร้อนกับศาลเจ้าเก่า ไร่องุ่นขั้นบันไดด้านหลัง', half: 88, heart: [0, 8], homes: URA, step: 13, max: 16, ground: 'dry',
    roads: [road(arc(23, 0, 360)), road([[0, 23], [0, 88]]), road([[0, -23], [0, -58]], LANE), road(arc(52, 20, 160), LANE), road([[-23, 0], [-54, 6], [-48.9, 17.8]], LANE), road([[23, 0], [54, 6], [48.9, 17.8]], LANE)],
    places: { hall: round(-140, 26.6, 12, 12), inn: round(-38, 26.6, 21, 16), shop: round(48, 26.6, 13, 10.6), smith: round(135, 26.6, 15, 11, { model: B + 'forge-vinehollow', kind: 'smith', label: 'ช่างถังไม้' }) }, spots: { board: [-9, 17, PI], people: [9, 16.4], rest: [14, 2, -PI / 2] }, gate: [0, 80, 's', 'street-town-gate-timber'], spawn: [0, 72],
    courts: [], square: { c: [0, 0], h: [14, 14], r: 20 }, fields: [[-30, -52, 44, 11, 'vine'], [30, -52, 44, 11, 'vine'], [-34, -70, 52, 13, 'vine'], [34, -70, 52, 13, 'vine'], [-72, -20, 22, 34, 'vine'], [72, -20, 22, 34, 'vine'], [-70, 52, 26, 30, 'vine'], [70, 52, 26, 30, 'wheat']],
    scape: { water: [{ ell: [0, 4, 10, 7] }], terr: [{ z: -43, h: 1.575, x0: -58, x1: 58, ramps: [[0, 1.9, 12]] }, { z: -61, h: 1.575, x0: -62, x1: 62, ramps: [] }] },
    marks: [['บ่อน้ำร้อน', 0, 4, 20, 14, 'new'], ['ศาลเจ้าเก่า', 0, -11, 9, 9, 'new'], ['ลานบดองุ่น', -63, 22, 12, 9, 'piece']] },
};

// ---------------------------------------------------------------- what stands in each centre: { zone, trees, pieces } per map
const F = { free: true };   // in the water or over it: may touch other things
const quay = (...pts) => pts.slice(1).flatMap((b, i) => run('scape-quay', 4, pts[i], b));   // the water lies to the right of the way the line runs
const many = (model, list, o) => list.map(([x, z, a = 0]) => P(model, x, z, a, o));
const boats = list => many('decor-rowboat', list, F), bollards = list => many('scape-bollard', list);
/** a pen of rails, its opening in the middle of one side */
const pen = (x, z, w, d, open = 's') => { const a = [x - w / 2, z - d / 2], b = [x + w / 2, z - d / 2], c = [x + w / 2, z + d / 2], e = [x - w / 2, z + d / 2], gap = L => ({ gaps: [[L / 2 - 2, L / 2 + 2]] });
  return [['n', a, b, w], ['e', b, c, d], ['s', c, e, w], ['w', e, a, d]].flatMap(([side, p, q, L]) => run('wall-fence-rail', 4, p, q, side === open ? gap(L) : {})) };
/** a caravan's night camp: wagons in a ring round their fire */
const camp = (x, z, a0) => [P('scape-bonfire', x, z), ...ring(5, 9.6, (X, Z, a) => P('market-nolasa-caravan', X, Z, a), a0, [x, z]), ...ring(5, 4, (X, Z, a) => P('scape-log-seat', X, Z, a), a0 + .6, [x, z]),
  P('war-army-tent', x - 12, z + 13, 2.4), P('trade-merchant-tent', x + 12.4, z + 13, -2.4), P('market-nolasa-hay-bales', x + 12.6, z - 12.6, .5), P('market-nolasa-trough', x - 11, z - 13.4), P('shop-nolasa-spice-sacks', x + 13, z - 8, -1)];

const dockLamps = list => list.map(([x, z]) => P('scape-pal-dock-lamp', x, z));
const PIECES = {
  haven: { zone: { x: 0, z: 18, r: 24 },
    pieces: () => [...quay([-106, 38], [60, 38], [60, 60], [88, 60], [88, 38], [106, 38]), ...[-2.6, 2.6].flatMap(x => tiles('scape-pier-wide', 4, [x, 37], [x, 61])), P('scape-crane', 0, 55), ...[-30, -56, 32].flatMap(x => tiles('scape-pier', 4, [x, 37], [x, 57])),
      P('scape-barge', -8.6, 51, PI / 2, F), P('scape-ferry', 8.8, 48, PI / 2, F), ...boats([[-26.6, 46, 1.5], [-33.4, 52, 1.7], [-52.6, 44, 1.4], [-59.4, 50, 1.6], [28.6, 45, 1.6], [35.4, 51, 1.5], [18, 60, .5]]), ...bollards([[-6.4, 37.2], [6.4, 37.2], [-14, 37.2], [14, 37.2], [-22, 37.2], [22, 37.2], [44, 37.2], [-44, 37.2]]),
      P('scape-pal-signal', 74, 50), P('market-haven-rope-coil', 66, 55), P('shop-haven-rope-crates', 82, 55, .4),
      ...[8, 12.4].flatMap(z => [-84, -80, -76, -72, -68].map(x => P('trade-fish-rack', x, z))), ...many('market-haven-net-rack', [[-84, 17.4], [-79.6, 17.4], [-75.2, 17.4]]), ...many('shop-haven-salt-barrels', [[-70, 17.6], [-67, 17.6, 1]]), P('market-haven-rowboat', -82, 21.6, .2), ...many('scape-pal-salt-bay', [[-86, 5.6], [-82.8, 5.6]]), P('scape-pal-brine-row', -77, 21.6), P('market-haven-fish-crates', -72, 21.4, .2),
      ...many('decor-banner-pole', [[-4.6, 4.4], [4.6, 4.4], [-4.6, 25], [4.6, 25]]),
      // west half: the great anchor with seats around it, the harbourmaster's booth · east half: the fish auction, the hoist and the goods it lifts
      P('scape-pal-anchor-monument', -8.2, 14.4), ...ring(4, 4.1, (x, z, a) => P('street-bench', x, z, a), PI / 4, [-8.2, 14.4]), ...ring(4, 4.1, (x, z, a) => P('mira-planter', x, z, a), 0, [-8.2, 14.4]), P('scape-pal-harbour-desk', -12.6, 21.6, 'e'), P('market-haven-net-rack', -13.4, 7, 'e'), P('market-haven-rope-coil', -13.2, 10, .5), P('market-haven-lobster-pots', -9.2, 23.6),
      P('scape-pal-auction-table', 12.2, 8.4, 'w'), P('market-haven-fish-crates', 12.6, 12.2, 1.5), P('scape-pal-hoist-frame', 11.4, 17.4, 'w'), P('scape-pal-marked-cases', 12.8, 21.4, 'w'), P('trade-goods-pallet', 7.6, 18.6, .1), P('scape-pal-physic-stall', 7.6, 4.6), P('scape-pal-brine-row', -11.8, 4.6), P('scape-pal-marked-cases', 6.2, 21.6, 'w'), P('trade-scales-table', 8.6, 9.6, 'w'), P('market-haven-rope-coil', 5.6, 15.4), P('scape-pal-marked-cases', -40.6, 35.6, .1), P('scape-pal-brine-row', 40.6, 35.6), P('trade-goods-pallet', 48, 35.6, .2),
      ...dockLamps([[-13.6, 3.6], [13.6, 3.6], [-13.6, 25.4], [13.6, 25.4], [-24, 35.4], [24, 35.4], [-48, 35.4], [56, 35.4]])],
    trees: [['tree-umbrella-pine', -36, 8, .7], ['tree-windswept-pine', 66, 45, .7], ['tree-olive', 41, 20, .7], ['tree-umbrella-pine', -64, -2, .7]] },
  'haven~market': { zone: { x: 0, z: -2, r: 25 },
    pieces: () => [...quay([-19, -7], [19, -7], [19, 15], [5, 15], [5, 105]), ...quay([-5, 105], [-5, 15], [-19, 15], [-19, -7]), P('scape-bridge-stone', 0, 22, PI / 2), P('scape-bridge-timber', 0, 60),
      P('scape-pal-foreign-goods', -18.4, -10.4, 'n'), P('market-stall-cloth', -13.6, -10.6, 'n'), P('scape-pal-physic-stall', -9.4, -10.4, 'n'), P('scape-pal-auction-table', 9.8, -10.2, 'n'), P('market-stall-produce', 14.4, -10.6, 'n'), P('scape-pal-foreign-goods', 18.8, -10.4, 'n'), ...many('market-haven-fish-crates', [[-4.6, -9.6], [4.6, -9.6, .2], [-2.4, -9.8, .1]]), P('trade-scales-table', 1.4, -9.8, 'n'),
      P('scape-barge', -10, 9, 0, F), P('scape-ferry', 11, 9.4, PI, F), ...boats([[-12, -4.6, .05], [-6.6, 1, .2], [8, -4.6, 3.1], [13.4, 1.6, 3.4], [2, 40, 1.5], [-2, 50, 1.6], [2.4, 72, 1.5]]),
      ...many('market-haven-lobster-pots', [[-20.8, -3, 'e'], [20.8, 6, 'w']]), ...many('market-haven-net-rack', [[-21.2, 5, 'e'], [21.2, 0, 'w']]), P('market-haven-rope-coil', -20.6, 10), P('scape-pal-marked-cases', -21, 1, 'e'), P('scape-pal-brine-row', 21, 9.4, 'w'), P('scape-pal-marked-cases', 21.2, -4, 'w'), P('scape-pal-hoist-frame', -14.4, 17.8), P('scape-pal-marked-cases', 17.6, 17.8, .1), ...bollards([[-20, -5], [20, -5], [-20, 13], [20, 13], [-14, 16], [14, 16]]), ...dockLamps([[-21.6, -13.2], [21.6, -13.2], [-9.4, 17.6], [9.4, 17.6]])],
    trees: [['tree-umbrella-pine', 14.6, 19 + 8, .6], ['tree-olive', -14.6, 27.4, .7], ['tree-willow', 11.4, 46, .55]] },
  'haven~hall': { zone: { x: 0, z: 10, r: 25 },
    pieces: () => [...quay([-106, 42], [106, 42]), P('scape-pal-seasteps', 0, 44, 0, F), ...[-17, 17].flatMap(x => [-7, -1, 5, 11, 17, 23].map((z, i) => P(i % 2 ? 'decor-banner-pole' : 'scape-pal-crest-stand', x, z, x < 0 ? 'e' : 'w'))), ...[-40, 40].flatMap(x => tiles('scape-pier', 4, [x, 41], [x, 57])),
      P('market-palasa-balance', 0, 8, 0, { s: 1.6 }), ...ring(8, 6.4, (x, z, a) => P('street-bench', x, z, a), PI / 8, [0, 8]), ...ring(4, 6.4, (x, z, a) => P('mira-planter', x, z, a), PI / 4, [0, 8]), ...[-4.6, 4.6].map(x => P('scape-pal-crest-stand', x, -10.6)), ...many('kit-flower-bed', [[-9.6, -6], [9.6, -6], [-9.6, 22], [9.6, 22]]), P('trade-scales-table', 8.4, -9.4, .3), P('mira-planter', -10, -11.6), P('mira-planter', 10, -11.6), P('scape-pal-harbour-desk', -10.8, 26.4), P('scape-pal-foreign-goods', 9, 26.4), P('scape-pal-physic-stall', 4.4, 26.6), P('scape-pal-marked-cases', -7.4, 26.6), ...[-14.6, 14.6].flatMap(x => [8.4, 20].map(z => P('street-bench', x, z, x < 0 ? 'e' : 'w'))), P('scape-pal-hoist-frame', -30.4, 38.9), P('scape-pal-marked-cases', 29.6, 39),
      P('scape-ferry', -44.6, 50, PI / 2, F), P('scape-barge', 44.4, 51, PI / 2, F), ...boats([[-36.4, 48, 1.5], [36.4, 47, 1.6], [-62, 49, .3], [62, 50, 2.9]]), ...bollards([[-15, 41.2], [15, 41.2], [-26, 41.2], [26, 41.2], [-52, 41.2], [52, 41.2]]),
      P('trade-goods-pallet', -33, 39.6), P('trade-crates-barrel', 33, 39.6), P('market-haven-rope-coil', 47, 39.8), ...dockLamps([[-22, -12], [22, -12], [-22, 29], [22, 29], [-14, 29], [14, 29], [-7.6, -6.4], [7.6, -6.4], [-9.4, 18], [9.4, 18]])],
    trees: [['tree-umbrella-pine', -13.6, 3, .55], ['tree-umbrella-pine', 13.6, 3, .55], ['tree-olive', -13.6, 14, .6], ['tree-olive', 13.6, 14, .6]] },

  nulasa: { zone: { x: 0, z: 0, r: 24 },
    pieces: () => [P('scape-nul-belltower', 0, 0), P('scape-nul-granary', 21.6, 21.6, -PI * .75), P('scape-nul-barracks', -21.6, -21.6, PI / 4), ...[-6.2, 6.2].flatMap(x => [P('wall-city-wall-tower', x, 82), P('wall-city-wall', x, 78, PI / 2)]),
      ...[[5.4, 15], [15, 5.4]].flatMap(([a, b]) => [[a, b], [-a, b], [a, -b], [-a, -b]]).map(([x, z]) => P('war-banner', x, z, Math.abs(x) > Math.abs(z) ? 'e' : 's')), ...ring(4, 7.6, (x, z) => P('kit-brazier', x, z), 0), ...ring(8, 11.4, (x, z, a) => P('street-bench', x, z, a), PI / 8).filter(p => Math.hypot(p.x + 9, p.z - 9) > 4 && Math.hypot(p.x - 10, p.z + 9) > 3),
      P('market-nulasa-sledge', 12.4, 9.6, .7), P('market-nulasa-firewood', -12.6, -9.4, .8), P('war-weapon-rack', -11.4, -12.4, PI / 4), P('market-nulasa-ingot-crates', 11.6, -12.8, .4), P('war-brazier', -4.8, 68), P('war-brazier', 4.8, 68), P('war-brazier', -4.4, -69), P('war-brazier', 4.4, -69), P('gov-sentry-box', 7.4, 69, PI), P('gov-sentry-box', -7.4, 69, PI),
      ...lamps([[-16.2, 16.2], [16.2, 16.2], [-16.2, -16.2], [16.2, -16.2]].map(([x, z]) => [x * .72, z * .72]).filter(([x, z]) => x * z > 0))],
    trees: [['tree-snow-spruce', -64, 64, .9], ['tree-snow-pine', 64, 64, .9], ['tree-snow-spruce', 64, -64, .9], ['tree-snow-pine', -64, -64, .9], ['tree-snow-fir-young', -58, 66, .8], ['tree-snow-fir-young', 66, -56, .8]] },
  'nulasa~market': { zone: { x: -8, z: 0, r: 26 },
    pieces: () => [P('scape-bonfire', -8, 0, 0, { s: 1.35 }), ...ring(7, 5, (x, z, a) => P('scape-log-seat', x, z, a), .3, [-8, 0]), ...[-1, 1].flatMap(k => [-37, -32.6, -28.2, -23.8, -19.4].map((x, i) => P(i % 2 ? 'market-nulasa-fur-frame' : ['market-stall-cloth', 'market-stall-goods', 'street-market-stall-red'][(i / 2 + (k > 0)) % 3], x, k * 8.2, k < 0 ? 's' : 'n', i % 2 ? { s: 1.25 } : {}))),
      ...[-6, -2, 2, 6].flatMap((z, i) => [8.4, 12.6, 16.8].map((x, j) => P((i + j) % 3 ? 'market-nulasa-sledge' : 'shop-nulasa-fur-sled', x, z))), ...many('market-nulasa-firewood', [[4.4, -10.6], [2, -10.6], [4.4, 10.6]]), P('market-nulasa-ingot-crates', -38, 1, .3), P('shop-nulasa-wind-screen', -38.4, -3, 'e'), P('war-supply-crates', 18, 10.8, .2),
      ...tiles('scape-pier-wide', 4, [-50, 0], [-62, 0]), P('scape-barge', -64.4, 6.4, PI / 2, F), ...boats([[-59.6, -5.4, 1.5], [-64, -14, 1.7]]), ...bollards([[-56.6, 3.4], [-56.6, -3.4]]), P('trade-goods-pallet', -51, 4.8, .2), P('trade-crates-barrel', -51.4, -4.8), ...many('war-banner', [[-38.6, -11], [-38.6, 11], [19.6, -11], [19.6, 11]]),
      ...many('kit-brazier', [[-14.6, 9.6], [-14.6, -9.6], [6, -8], [6, 8]])],
    trees: [['tree-snow-spruce', 66, 66, .9], ['tree-snow-pine', 66, -66, .9], ['tree-snow-fir-young', -53, 16, .8], ['tree-snow-pine', -53, -24, .8], ['tree-snow-spruce', -53, 34, .8]] },
  'nulasa~hall': { zone: { x: 0, z: 26, r: 26 },
    pieces: () => [P('scape-nul-palacewing', -20, -46), P('scape-nul-palacewing', 20, -46), ...[-6.6, 6.6].flatMap(x => [16.6, 23, 29.4, 35.8, 42.2].map(z => P('war-banner', x, z, x < 0 ? 'e' : 'w'))),
      ...[-25, -20, -15].flatMap(x => [22, 28].map(z => P('war-training-dummy', x, z))), P('war-weapon-rack', -28.8, 25, 'e'), P('war-weapon-rack', -28.8, 30, 'e'), P('war-spear-stack', -27.4, 36), P('war-supply-crates', -13, 41.6, .2), P('war-army-tent', -24, 41, PI),
      ...[14, 18, 22, 26].map(x => P('war-archery-target', x, 17.4)), P('war-weapon-rack', 28.8, 30, 'w'), P('war-weapon-rack', 28.8, 35, 'w'), P('war-barricade', 16, 33), P('war-barricade', 23, 33), P('war-spear-stack', 27.4, 24), P('war-army-tent', 24, 41, PI), P('war-supply-crates', 13, 41.6, -.3),
      ...many('war-brazier', [[-5.4, 12.4], [5.4, 12.4], [-5.4, -14.6], [5.4, -14.6], [-9, -36], [9, -36], [-28.6, -29.4], [28.6, -29.4]]), ...many('war-banner', [[-14, -36.4], [14, -36.4], [-26, -36.4], [26, -36.4]]), ...many('kit-brazier', [[-10, 33], [10, 33]]),
      ...[-6.6, 6.6].flatMap(x => [1, -13.4, -19].map(z => P('war-banner', x, z, x < 0 ? 'e' : 'w'))), P('war-ballista', -13, -1, 0), P('war-ballista', 13, -1, 0), P('war-ballista', -24, -1, 0), P('war-ballista', 24, -1, 0), ...many('kit-statue', [[-12, -14.6], [12, -14.6]], { s: 1.3 }), ...[-22, -27, 22, 27].map(x => P('street-bench', x, -11.8, 'n')), P('war-supply-crates', -28, 1), P('war-supply-crates', 28, 1), P('gov-sentry-box', -8.6, -26.4, 0), P('gov-sentry-box', 8.6, -26.4, 0)],
    trees: [['tree-snow-spruce', -46, -44, .9], ['tree-snow-spruce', 46, -44, .9], ['tree-snow-pine', -40, -56, .9], ['tree-snow-pine', 40, -56, .9], ['tree-snow-fir-young', -38, -32, .8], ['tree-snow-fir-young', 38, -32, .8], ...[-28, -21, -14.6, 14.6, 21, 28].map(x => ['tree-snow-spruce', x, -18.6, .55]), ...[-19, 19].map(x => ['tree-snow-fir-young', x, 0, .8])] },

  nirasa: { zone: { x: 0, z: 14, r: 26 },
    pieces: () => [...BAY.map((p, i) => [p, BAY[(i + 1) % BAY.length]]).filter(([a, b]) => (a[1] + b[1]) / 2 < 79).flatMap(([a, b]) => run('scape-quay', 4, a, b)),
      P('scape-nir-tolltower', -31, 76, PI / 2, F), P('scape-nir-tolltower', 31, 76, -PI / 2, F), P('scape-nir-chain-inner', 0, 74, 0, F), P('scape-nir-chain-brass', 0, 81, 0, F), P(B + 'nir-pilehouse', -25, 44, PI), P(B + 'nir-pilehouse', 25, 44, 0), ...[-1, 1].flatMap(k => tiles('scape-pier', 4, [k * 43.4, 44], [k * 28.4, 44])),
      ...tiles('scape-pier-wide', 4, [0, 17], [0, 37]), P('scape-ferry', 5.6, 28, PI / 2, F), P('scape-barge', -5.4, 31, PI / 2, F), ...boats([[-15, 38, .4], [14, 41, 2.6], [-24, 53, .2], [22, 56, 3], [-8, 60, 1], [30, 38, 2.4], [-31, 38.6, .7]]), ...bollards([[-5, 16.8], [5, 16.8], [-41.4, 47.4], [41.4, 47.4]]),
      ...many('market-nirasa-cargo-net', [[13, -6], [16.4, -5, .4]]), ...many('market-nirasa-bales', [[20.6, -7, .1], [23, -6.4, 1.4], [27, -2, 1.5]]), P('market-nirasa-hand-cart', 14, .6, .3), P('trade-scales-table', 9.6, 1.4, 's'), P('market-nirasa-jar-rack', 28.4, -7, 'w'), P('trade-goods-pallet', 26.4, 3, .2), P('trade-crates-barrel', 19, 2.4, .5), P('trade-stall-equipment', 8, -7.4, 's'), P('shop-nirasa-buoy-post', 5, -4), P('healer-nirasa-water-jars', 23, 1.4),
      P('forge-anchor', 49.4, 30.2, 'w'), P('forge-buoy', 51.2, 30.4, 'w'), P('forge-coal', 53, 30.4, 'w'), P('forge-ingots', 48.9, 13.2, 'w'),
      ...many('market-haven-net-rack', [[-41.8, 58, 'w'], [41.8, 58, 'e'], [-41, 38, 'e'], [41, 38, 'w']]), ...lamps([[-7.4, 9.6], [7.4, 9.8], [-24, 13.4], [25.6, 13.8], [29.4, -9.4]])],
    trees: [['tree-willow', -30, 11, .55], ['tree-willow', 34, 8, .55], ['tree-windswept-pine', -58, 74, .7], ['tree-windswept-pine', 58, 74, .7], ['tree-alder', -60, 62, .6]] },
  'nirasa~market': { zone: { x: 0, z: 0, r: 25 },
    pieces: () => [...quay([21, -16], [-21, -16], [-21, 16], [21, 16], [21, -16]), ...quay([-4, 105], [-4, 25], [-30, 25], [-30, -25], [-4, -25], [-4, -105]), ...quay([4, -105], [4, -25], [30, -25], [30, 25], [4, 25], [4, 105]),
      ...[-25.5, 25.5].map(x => P('scape-bridge-stone', x, 0, PI / 2)), ...[-31, 31].map(z => P('scape-bridge-timber', 0, z)), ...[-58, 58].map(z => P('scape-bridge-foot', 0, z)),
      ...many('shop-haven-salt-barrels', [[-16, 11.8], [-13, 12, 1], [-10, 11.8, .2]]), ...many('trade-sack-pile', [[-15.6, 7], [-11.6, 6.6, .6], [-7.6, 8, 1.2]]), P('trade-scales-table', -7, 11.4), P('market-nirasa-hand-cart', -4, 6.6, .4), P('market-nirasa-bales', -4, 12.4), ...[5.4, 9.4, 13.4].map(x => P('trade-fish-rack', x, 12.2)), P('trade-stall-equipment', 6.4, 6.6, 'n'), P('trade-stall-equipment', 11.4, 6.6, 'n'), P('market-stall-produce', 16, 7.6, 'w'), P('market-haven-fish-crates', 2.6, 11.8, .2), ...many('shop-nirasa-buoy-post', [[-19.4, 5], [19.2, -5, PI]]),
      P('scape-ferry', -11, -20.6, 0, F), P('scape-barge', 12, 20.6, 0, F), ...boats([[-14, 20.8, .1], [14, -20.4, 3.1], [-25.6, 13, 1.5], [25.4, -13, 1.6], [0, -42, 1.5], [1, 46, 1.6], [0, 70, 1.5], [0, -72, 1.6]]), ...bollards([[-19.8, 14.8], [19.8, 14.8], [-19.8, -14.8], [19.8, -14.8]]), ...lamps([[-16.6, 3.8], [16.6, 3.6], [-16.8, -3.4]])],
    trees: [['tree-willow', -33.4, 26 + 16, .55], ['tree-willow', 33, -42, .55], ['tree-alder', 9.4, 46, .55], ['tree-alder', -9.4, -46, .55]] },
  'nirasa~hall': { zone: { x: 24, z: 0, r: 25 },
    pieces: () => [...quay([20, 105], [20, 12], [54, 12], [54, -12], [20, -12], [20, -105]), ...[-26, 26].flatMap(z => tiles('scape-pier-wide', 4, [19, z], [59, z])), ...tiles('scape-pier-wide', 4, [19, -44], [31, -44]), P('scape-crane', 25, -44, PI / 2),
      ...[-7, 7].flatMap(z => [...lamps([[20.4, z], [28, z], [35.6, z]]), ...bollards([[24.2, z], [31.8, z]])]), P('street-bench', 22.4, -5, 's'), P('street-bench', 30, -5, 's'), P('street-bench', 22.4, 5, 'n'), P('street-bench', 30, 5, 'n'), ...many('shop-nirasa-buoy-post', [[37.4, -9.6], [37.4, 9.4]]),
      P('scape-ferry', 40, -21.6, 0, F), P('scape-barge', 38, 30, 0, F), P('scape-barge', 44, -30, PI, F), P('scape-ferry', 48, 21.6, PI, F), P('scape-ferry', 38, -47, .3, F), ...boats([[30, 21.8, .1], [28, -30, 3], [26, 40, .8], [25, 52, 1.4], [26, -58, 1.2]]), ...bollards([[19, -22], [19, 22], [19, -30], [19, 30], [19, 40], [19, -52]]),
      ...many('market-nirasa-cargo-net', [[16.4, -47], [16.6, -41]]), P('market-nirasa-bales', 16.2, 20), P('market-haven-net-rack', 16.8, 38, 'w'), P('market-haven-net-rack', 16.8, -56, 'w'), P('trade-goods-pallet', 16.6, 46)],
    trees: [['tree-windswept-pine', 50, -9.6, .5], ['tree-windswept-pine', 50.4, 9.6, .5], ['tree-willow', 17, 60, .5], ['tree-willow', 17, -72, .5]] },

  nolasa: { zone: { x: 0, z: 0, r: 24 },
    pieces: () => [P('scape-nol-scales', 0, 0), ...[-56, 56].flatMap(k => [P('scape-nol-gate', 0, k), P('scape-nol-gate', k, 0, PI / 2)]), ...[-71, 72].flatMap((x, i) => [-70, -31, 30, 69].flatMap((z, j) => camp(x, z, i * .5 + j * .4))),
      ...many('forge-flag-nolasa', [[-15, -15], [15, -15], [-15, 15], [15, 15], [-6, -6], [6, -6], [-6, 6], [6, 6]]), P('trade-merchant-tent', -12.6, -8, 'e'), P('market-stall-cloth', -12.6, -3, 'e'), P('market-stall-goods', 13, 3.4, 'w'), P('market-nolasa-spice-sacks', -10, -11.6), P('shop-nolasa-spice-sacks', 13, -1, 'w'), P('trade-caravan-wagon', 2, -13.4), P('trade-goods-pallet', -4, -13.6, .2), P('market-nolasa-trough', -2, 14), P('market-nolasa-hay-bales', 3.6, 14.2),
      ...many('street-bench', [[-7.6, 0, 'e'], [7.6, 0, 'w']])],
    trees: [['tree-olive', -25, 25, .75], ['tree-olive', 25, -25, .75], ['tree-cypress', -25, -29, .6], ['tree-cypress', 26, 27, .6]] },
  'nolasa~market': { zone: { x: 0, z: 12, r: 26 },
    pieces: () => [...[-1, 1].flatMap(k => [...[17.8, 21.6, 25.4].map(x => P('decor-laundry-line', k * x, 22.2)), P('market-stall-cloth', k * 18.6, 17, 's'), P('street-market-stall-red', k * 23, 17, 's')]), ...[-12.6, -8.6, 8.6, 12.6].map((x, i) => P(i % 2 ? 'market-stall-cloth' : 'trade-merchant-tent', x, 16.6, 's')), ...[-13, -8.4, 8.4, 13].map(x => P('decor-festival-pennant-line', x, 23.4)),
      P('gov-boundary-stone', 0, -13.4), ...ring(9, 4.6, (x, z) => P('forge-flag-nolasa', x, z), .2, [0, -13.4]), ...pen(-42, -9, 20, 20, 's'), P('market-nolasa-trough', -46, -15), P('farm-trough', -39, -16), ...many('market-nolasa-hay-bales', [[-50, -7, 1.5], [-34.4, -13, 1.5]]), P('market-nolasa-caravan', -43, -5, .2), P('street-hay-bales', -49, -14, .4),
      P('market-nolasa-spice-sacks', -5, 16), P('shop-nolasa-spice-sacks', 5, 16), P('market-nolasa-spice-sacks', 3, 21.6, .5), P('trade-scales-table', -3, 20.6), ...lamps([[-15.4, 24], [15.4, 24]])],
    trees: [['tree-olive', 11.6, -5, .65], ['tree-olive', -11.6, -5, .65], ['tree-cypress', 9.4, -26, .55], ['tree-cypress', -9.4, -26, .55]] },
  'nolasa~hall': { zone: { x: 0, z: 0, r: 26 },
    pieces: () => [...[-6.4, 0, 6.4].flatMap((z, j) => Array.from({ length: j === 1 ? 8 : 7 }, (_, i) => P((i + j) % 3 ? 'forge-flag-nolasa' : 'decor-festival-ribbon-pole', (i - (j === 1 ? 3.5 : 3)) * 5.6, z, (i % 3) * .3))), ...many('street-bench', [[-14, 3.2], [14, 3.2], [-8.4, -3.2, PI], [8.4, -3.2, PI], [0, 3.2]]),
      P('scape-nol-wagonshed', -28, -39), ...pen(28, -39, 18, 11, 's'), P('market-nolasa-trough', 24, -42.6), P('market-nolasa-hay-bales', 33, -42.6), P('street-hay-bales', 21.6, -36.6, 1.5), P('market-nolasa-caravan', 30, -37.6), P('forge-wheels', -40.4, -37, .3), ...many('market-nolasa-caravan', [[-46, 27, .5], [46, -27, .5]]), P('trade-caravan-wagon', 47, 26, -.5)],
    trees: [['tree-olive', -17, -33.4, .65], ['tree-olive', 15, -33.4, .65], ['tree-cypress', -11, -36, .55], ['tree-cypress', 11, -36, .55]] },

  palasa: { zone: { x: -22, z: 0, r: 26 },
    pieces: () => [...[0, 1, 2, 3, 4].map(i => P('scape-ura-ricebarn', -9 + i * 12.4, -18)), P('scape-ura-floodmark', -33.4, -6), ...tiles('scape-pier-wide', 4, [-34.4, 0], [-46.4, 0]), P('scape-ura-raft', -41, 5.4, PI / 2, F), P('scape-ura-raft', -44, -5.4, -PI / 2, F), P('scape-ura-raft', -46, 19, .1, F), P('decor-canal-waterwheel', -38.4, -24, PI / 2, { ...F, s: 1.9 }), ...tiles('scape-pier-wide', 4, [-54.4, 38], [-30.4, 38]),
      ...many('market-palasa-sack-stack', [[-32.6, 8.6], [-30, 10.4, .5], [-4, -11], [9.6, -11, .3]]), P('market-palasa-veg-cart', -28.6, 12 - .8, .3), P('trade-sack-pile', -32.6, 11.4), P('trade-goods-pallet', -32.4, -11.4), P('market-palasa-wine-barrels', -29, -11.6), P('street-bench', -26.6, 3.6, 'w'), ...bollards([[-35.4, 3.6], [-35.4, -3.4]]), P('market-palasa-veg-cart', 22, -11, .2), P('market-palasa-pumpkins', 34.4, -11),
      ...many('scape-lilies', [[-50, 10], [-41, -15, 1], [-39.6, 26, 2]], { ...F, y: -.35 }), ...lamps([[-25.6, -12.4], [-25.6, 12.4], [-18.4, -3.6]])],
    trees: [['tree-willow', -33.8, 20, .6], ['tree-willow', -33.6, -33, .6], ['tree-olive', -15, 4.6 + 24, .6], ['tree-willow', -56, 6, .6]] },
  'palasa~market': { zone: { x: 0, z: 0, r: 26 },
    pieces: () => [...[[-34, -20.5], [36, -20], [-34, 20.7], [36, 21]].map(([x, z]) => P('scape-bridge-timber', x, z, PI / 2)), ...[-26.6, -21.8, -17, -12.2].map((x, i) => P(i % 2 ? 'market-stall-produce' : 'trade-veg-stand', x, 7.4, 'n')), P('market-palasa-veg-cart', -6.4, 7.6, .2), ...many('market-palasa-pumpkins', [[-25, 12.4], [-22.6, 13, .4], [-3, 7]]), ...many('market-palasa-sack-stack', [[-18.6, 12.6], [-16, 13, .3], [-1, 12.6]]), P('trade-sack-pile', -12, 12.6), P('trade-scales-table', -8, 12.8), P('market-palasa-balance', 1.4, 7.4, PI),
      ...[10, 13.6, 17.2].map(x => P('market-palasa-wine-barrels', x, -12.6)), P('shop-palasa-amphora-rack', 21, -13, 's'), P('shop-palasa-amphora-rack', 24, -13, 's'), P('shop-vinehollow-barrel-cradle', 28, -12, .1), P('shop-palasa-vine-arbour', 12, -7.4), P('shop-palasa-vine-arbour', 17, -7.4), P('market-stall-goods', 23, -7.6, 's'), P('trade-crates-barrel', 28, -7.4),
      P('decor-canal-waterwheel', -52, -20.6, 0, { ...F, s: 1.7 }), P('decor-canal-waterwheel', 54, 20.8, 0, { ...F, s: 1.7 }), ...boats([[-14, -20.4, .05], [14, 20.6, 3.1]]), ...lamps([[-29, 5.6], [3, 14.4], [7, -5.4], [30, -5.4]])],
    trees: [['tree-willow', -44, -14.6, .55], ['tree-willow', 46, 14.8, .55], ['tree-olive', -25, -10, .65], ['tree-olive', 27, 10, .65]] },
  'palasa~hall': { zone: { x: 0, z: 0, r: 26 },
    pieces: () => [...ring(6, 16.4, (x, z, a) => P('shop-palasa-vine-arbour', x, z, a), 0), ...ring(6, 14, (x, z) => P('kit-street-lamp', x, z), PI / 6 + .32), ...ring(12, 20, (x, z, a, i) => P(i % 2 ? 'kit-flower-bed' : 'mira-planter', x, z, a), PI / 12), P('shop-palasa-amphora-rack', -4, -18.6, 's')],
    trees: Array.from({ length: 6 }, (_, i) => ['tree-olive', +(20.6 * Math.cos(i * PI / 3)).toFixed(2), +(20.6 * Math.sin(i * PI / 3)).toFixed(2), .6]) },
  vinehollow: { zone: { x: 0, z: 2, r: 26 },
    pieces: () => [P('scape-ura-hotspring', 0, 4, 0, F), P('scape-ura-shrine', 0, -11), ...many('shop-palasa-vine-arbour', [[-14.4, -7, 1.1], [14.4, -7, -1.1]]), P('street-bench', -13.4, 6, 'e'), P('street-bench', 0, 15.6, 'n'), ...many('kit-flower-bed', [[-7.6, -14], [7.6, -14]]), ...lamps([[-5, -8], [5, -8], [-12.6, 13], [12.8, 12.8]]),
      ...many('shop-vinehollow-barrel-cradle', [[-66.6, 20], [-66.6, 23], [-66.6, 26]]), ...many('market-palasa-wine-barrels', [[-62.6, 26], [-59.6, 26]]), P('hero-barrel', -62, 18.6), P('hero-barrel', -60.8, 18.4), P('market-palasa-veg-cart', -61.6, 22, .3), P('shop-basket', -58.4, 20)],
    trees: [['tree-willow', -14.6, 12.4, .5], ['tree-olive', 15, 8, .6], ['tree-cypress', -9.6, -17, .5], ['tree-cypress', 9.6, -17, .5]] },
};
/** city wall along T.walls: towers at both sides of every street through it, a round tower at each corner */
const cityWall = T => { const corner = new Map(), out = [];
  for (const [ax, az, bx, bz] of T.walls) { const L = Math.hypot(bx - ax, bz - az), u = [(bx - ax) / L, (bz - az) / L], holes = [];
    for (const r of T.roads) r.ctrl.slice(1).forEach((q, i) => { const p = r.ctrl[i], s = v => (v[0] - ax) * -u[1] + (v[1] - az) * u[0], a = s(p), b = s(q); if (a * b > 0 || a === b) return;
      const k = a / (a - b), t = (p[0] + (q[0] - p[0]) * k - ax) * u[0] + (p[1] + (q[1] - p[1]) * k - az) * u[1]; if (t > 4 && t < L - 4 && !holes.includes(t)) holes.push(t) });
    holes.sort((a, b) => a - b); out.push(...wall([ax, az], [bx, bz], holes.map(t => [t - 7.4, t + 7.4]))); for (const t of holes) for (const k of [-5.9, 5.9]) out.push(P('wall-city-wall-tower', ax + u[0] * (t + k), az + u[1] * (t + k)));
    for (const [x, z] of [[ax, az], [bx, bz]]) corner.set(x + ',' + z, tower(x, z)) }
  return [...out, ...corner.values()] };
/** the stone front of every terrace, open where a street climbs it */
const terraces = T => (T.scape.terr || []).flatMap(t => { const holes = t.ramps.map(([x, hw]) => [x - hw - 2.6, x + hw + 2.6]).sort((a, b) => a[0] - b[0]), ends = [t.x0, ...holes.flat(), t.x1], out = [];
  for (let k = 0; k < ends.length; k += 2) { const L = ends[k + 1] - ends[k], n = Math.ceil(L / 4 - .1); for (let i = 0; i < n; i++) out.push(P('scape-retaining', ends[k] + (i + .5) * L / n, t.z + .45)) }   // never a gap between two pieces
  return out });
for (const [id, T] of Object.entries(REALM_TOWNS)) Object.assign(T, PIECES[id], { pieces: () => [...(T.walls ? cityWall(T) : []), ...terraces(T), ...PIECES[id].pieces()] });

// ---------------------------------------------------------------- houses: shoulder to shoulder on one line along every street, nearest the heart first
const corners = b => { const [fx, fz] = b.f, w = b.w / 2, d = b.d / 2; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [b.x - fz * w * i + fx * d * j, b.z + fx * w * i + fz * d * j]) };
export const apart = (a, b, gap = 0) => { const A = corners(a), C = corners(b); for (const [p, q] of [[A, C], [C, A]]) for (let i = 0; i < 2; i++) { const e = [p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]], l = Math.hypot(...e), u = [-e[1] / l, e[0] / l], r = P => { const s = P.map(c => c[0] * u[0] + c[1] * u[1]); return [Math.min(...s), Math.max(...s)] }, [k, m] = r(p), [n, o] = r(q); if (k > o + gap || n > m + gap) return true } return false };
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) };
export const roadGap = (T, x, z) => Math.min(...T.roads.flatMap(r => r.ctrl.slice(1).map((p, i) => seg(x, z, r.ctrl[i], p) - r.w / 2)));
export const onBox = (b, step = 1) => { const out = [], n = Math.ceil(b.w / step), m = Math.ceil(b.d / step), [fx, fz] = b.f; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = (i / n - .5) * b.w, v = (j / m - .5) * b.d; out.push([b.x - fz * u + fx * v, b.z + fx * u + fz * v]) } return out };
export const placeBox = ([x, z, w, d, f]) => ({ x, z, w, d, f: vec(f) });
/** land = makeScape({ half, scape }) or null · returns [[x, z, face angle] …] */
export function housesFor(T, land) {
  const taken = [...Object.values(T.places).map(placeBox), ...T.marks.map(([, x, z, w, d, , turn = 0]) => ({ x, z, w, d, f: vec((90 + turn) * Math.PI / 180) })), ...(T.courts || []).map(([x, z, w, d]) => ({ x: x + w / 2, z: z + d / 2, w, d, f: [0, 1] })), ...T.fields.map(([x, z, w, d]) => ({ x, z, w, d, f: [0, 1] })),
    ...(T.square ? [{ x: 0, z: 0, w: T.square.r * 1.9, d: T.square.r * 1.9, f: [0, 1] }] : []), ...(T.scape.terr || []).map(t => ({ x: (t.x0 + t.x1) / 2, z: t.z, w: t.x1 - t.x0, d: 2.4, f: [0, 1] })), ...(T.walls || []).map(([a, b, c, d]) => ({ x: (a + c) / 2, z: (b + d) / 2, w: Math.abs(c - a) + 3, d: Math.abs(d - b) + 3, f: [0, 1] })),
    ...Object.entries(T.spots).filter(([id]) => /^link/.test(id)).map(([, [x, z]]) => ({ x, z, w: 9, d: 9, f: [0, 1] })), { x: T.gate[0], z: T.gate[1], w: 10, d: 10, f: [0, 1] }];
  const W = T.step - 1, D = 10.6, all = [];
  for (const r of T.roads) for (let i = 1; i < r.ctrl.length; i++) { const a = r.ctrl[i - 1], b = r.ctrl[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    for (const s of [1, -1]) for (let t = 0; t <= L; t += .5) { const o = s * (r.w / 2 + 1.4 + D / 2); all.push({ x: a[0] + u[0] * t - u[1] * o, z: a[1] + u[1] * t + u[0] * o, w: W, d: D, f: [u[1] * s, -u[0] * s] }) } }
  const h = T.heart, out = []; all.sort((p, q) => Math.hypot(p.x - h[0], p.z - h[1]) - Math.hypot(q.x - h[0], q.z - h[1]));
  for (const b of all) { if (out.length >= T.max) break; if (Math.max(...corners(b).flat().map(Math.abs)) > T.half - 5 || !taken.every(o => apart(o, b, .9))) continue;
    if (!onBox(b, 1.5).every(([x, z]) => roadGap(T, x, z) > .9 && !(land && land.wet(x, z) > -1.6))) continue; taken.push(b); out.push(b) }
  return out.map(b => [+b.x.toFixed(2), +b.z.toFixed(2), +Math.atan2(b.f[1], b.f[0]).toFixed(4)]);
}
