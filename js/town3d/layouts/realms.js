// The towns outside Talchor (24 Dec 2026 · user: "ออกแบบผัง ในมาตรฐานเดียวกันกับ ผังเมืองใน Talchore"): one drawn plan per map, each with its own
// centre from its lore (docs/ART-SETTLEMENTS-GAZETTEER-TH.md), in the same form as layouts/talchor.js. Metres, x = east, z = south.
// DRAFT until the user approves the drawings (node tools/town/draw-plans.mjs): nothing in the game reads this file yet.
// Next to the talchor.js fields: title / core (what the centre is), marks = what is still to be laid as pieces or sculpted:
//   [label, x, z, w, d, kind]   kind: 'new' = a model to sculpt · 'piece' = laid from models we have
// A place: id → [x, z, front width, depth, face, { model, kind, label }]; ids of the 2D plan keep their id (quests use them).
const MAIN = 4.6, WIDE = 7, LANE = 3;
const road = (ctrl, w = MAIN) => ({ ctrl, w, type: w === LANE ? 'dirt' : 'cobble', sharp: true });
const arc = (r, a0, a1, c = [0, 0], rz = r) => { const n = Math.max(6, Math.round(Math.abs(a1 - a0) / 9)); return Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [+(c[0] + r * Math.cos(a)).toFixed(2), +(c[1] + rz * Math.sin(a)).toFixed(2)] }) };
const ray = (deg, r0, r1) => { const a = deg * Math.PI / 180; return [r0, r1].map(r => [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)]) };
const round = (deg, r, w, d, o) => { const a = deg * Math.PI / 180; return [(r + d / 2) * Math.cos(a), (r + d / 2) * Math.sin(a), w, d, Math.atan2(-Math.sin(a), -Math.cos(a)), o] };
const box = (x0, z0, x1, z1) => ({ poly: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], hard: true });
const B = 'building-';
const PAL = ['pal-narrow', 'pal-merchant', 'pal-corner', 'pal-step', 'pal-warehouse-home', 'pal-captain'].map(m => B + m), NUL = ['nul-tall', 'nul-loghouse', 'nul-house', 'nul-granite', 'nul-porch'].map(m => B + m);
const NIR = ['nir-balcony', 'nir-clapboard', 'nir-pilehouse'].map(m => B + m), NOL = ['nol-courtyard', 'nol-flat', 'nol-tilehouse'].map(m => B + m), URA = ['ura-twostorey', 'ura-veranda', 'ura-longhouse', 'ura-granary-home'].map(m => B + m);

export const REALM_TOWNS = {
  // ================================================================ Palfren: one port, three quarters along the same sea front
  haven: { title: 'ฟาลเฟรน · ย่านท่าเรือ', core: 'ลานปั้นจั่นหน้าท่าเรือ ถนนโกดังเลียบทะเล ตรอกแคบลาดลงจากเนิน', half: 92, heart: [0, 18], homes: PAL, step: 10.5, max: 46,
    roads: [road([[-92, 30], [92, 30]], WIDE), road([[0, -92], [0, 30]]), road([[-66, -34], [66, -34]]), ...[-60, -34, 34, 60].map(x => road([[x, -34], [x, 30]], LANE))],
    places: { inn: [-23.4, 15.4, 19, 15.6, 'e'], smith: [22.4, 16, 13, 13, 'w', { model: B + 'forge-haven', kind: 'smith', label: 'ช่างซ่อมเรือ' }] },
    spots: { board: [-8, 6], people: [6, 12], rest: [9, 23.6], 'link-market': [-84, 30], 'link-hall': [84, 30] }, gate: [0, -84, 'n'], spawn: [0, -76],
    courts: [[-14.6, 3, 29.2, 23, 'flag'], [-88, 4, 24, 20, 'sand']], fields: [],
    scape: { water: [{ poly: [[-150, 38], [60, 38], [60, 60], [88, 60], [88, 38], [150, 38], [150, 150], [-150, 150]], hard: true }], far: ['s'], terr: [{ z: -12, h: 1.575, x0: -72, x1: 72, ramps: [[0, 2.6, 13], [-60, 1.9, 12], [-34, 1.9, 12], [34, 1.9, 12], [60, 1.9, 12]] }] },
    marks: [['ท่าหินกับปั้นจั่น', 0, 50, 8, 24, 'piece'], ['ท่าไม้', -30, 48, 4, 20, 'piece'], ['ท่าไม้', -56, 48, 4, 20, 'piece'], ['ท่าไม้', 32, 48, 4, 20, 'piece'], ['ราวตากปลาและนาเกลือ', -76, 14, 22, 18, 'piece'], ['หอสัญญาณท่า', 74, 50, 9, 9, 'new']] },
  'haven~market': { title: 'ฟาลเฟรน · ย่านตลาด', core: 'อ่างเรือกลางตลาด เรือประมงเข้ามาขายถึงขอบลาน', half: 92, heart: [0, -14], homes: PAL, step: 10.5, max: 50,
    roads: [road([[-92, -16], [92, -16]]), road([[-26, -16], [-26, 22]]), road([[26, -16], [26, 22]]), road([[-56, 22], [56, 22]]), road([[-56, -54], [-56, 60]], LANE), road([[56, -54], [56, 60]], LANE), road([[-56, -54], [56, -54]], LANE), road([[-56, 60], [56, 60]], LANE)],
    places: { market: [0, -25.2, 16.4, 10.4, 's', { model: B + 'market-haven', kind: 'market', label: 'ตลาดปลา' }], shop: [35.4, 3, 8, 11, 'w'], apoth: [-36.4, 3, 9, 12, 'e', { model: B + 'pal-corner', kind: 'shop', label: 'ร้านยา' }] },
    spots: { 'link-main': [84, -16] }, gate: [-84, -16, 'w'], spawn: [-76, -16], courts: [[-22, -13, 44, 5, 'flag']], fields: [],
    scape: { water: [box(-19, -7, 19, 15), box(-5, 14, 5, 150)] },
    marks: [['สะพานหิน', 0, 22, 12, 6, 'piece'], ['สะพานไม้', 0, 60, 12, 4, 'piece'], ['แผงผ้าใบหลากสี', -13, -10.6, 14, 4, 'piece'], ['แผงผ้าใบหลากสี', 13, -10.6, 14, 4, 'piece'], ['เรือขายปลา', -10, -3, 9, 4, 'piece'], ['เรือขายปลา', 10, -3, 9, 4, 'piece']] },
  'haven~hall': { title: 'ฟาลเฟรน · ย่านสภาพ่อค้า', core: 'ลานสภาเปิดออกทะเล บันไดกว้างลงน้ำ ธงตราแต่ละตระกูล', half: 92, heart: [0, 8], homes: PAL, step: 11.5, max: 40,
    roads: [road([[-92, 34], [92, 34]], WIDE), road([[-27, 34], [-27, -40]]), road([[27, 34], [27, -40]]), road([[-58, -40], [58, -40]]), road([[-58, -40], [-58, 34]], LANE), road([[58, -40], [58, 34]], LANE), road([[0, -92], [0, -40]])],
    places: { hall: [0, -21, 16, 13, 's'] }, spots: { 'link-main': [-84, 34] }, gate: [0, -84, 'n'], spawn: [0, -76],
    courts: [[-23, -13, 46, 43, 'flag']], fields: [], scape: { water: [{ poly: [[-150, 42], [150, 42], [150, 150], [-150, 150]], hard: true }], far: ['s'] },
    marks: [['แถวเสาธงตระกูล', -17, 8, 3, 30, 'piece'], ['แถวเสาธงตระกูล', 17, 8, 3, 30, 'piece'], ['บันไดลงน้ำ', 0, 44, 24, 5, 'new'], ['ท่าเรือสภา', -40, 50, 5, 16, 'piece'], ['ท่าเรือสภา', 40, 50, 5, 16, 'piece'], ['ตาชั่งพ่อค้า', 0, 8, 5, 5, 'piece']] },

  // ================================================================ Nuleth: the grey-walled capital on the river plain
  nulasa: { title: 'นูลาซา · ย่านประตูเมือง', core: 'หอระฆังรุ่งอรุณ ถนนวงแหวนล้อมรอบ', half: 92, heart: [0, 0], homes: NUL, step: 11, max: 46, ground: 'snow', walls: [[-74, 74, 74, 74], [-74, -74, -74, 74], [74, -74, 74, 74], [-74, -74, 74, -74]],
    roads: [road(arc(20, 0, 360)), road([[0, 92], [0, 20]], WIDE), road([[0, -20], [0, -92]]), road([[-20, 0], [-92, 0]]), road([[20, 0], [50, 0]]), road(arc(50, 0, 360), LANE)],
    places: { inn: round(135, 23.6, 18, 15), smith: round(-45, 23.6, 15, 12, { model: B + 'forge-nulasa', kind: 'smith', label: 'ช่างเหล็ก' }) },
    spots: { wall: [0, 66], board: [-9, 9], people: [9, 7], rest: [10, -9], 'link-market': [-84, 0], 'link-hall': [0, -84] }, gate: [0, 84, 's'], spawn: [0, 80],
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
    places: { inn: [-16.4, -1.4, 19, 15, 's'] }, spots: { board: [-4.6, 5.4], people: [6, 7], rest: [22, 9], 'link-market': [84, -16], 'link-hall': [0, -84] }, gate: [-84, -16, 'w'], spawn: [-80, -16],
    courts: [[4, -10, 26, 17, 'flag']], fields: [], scape: { water: [{ ell: [0, 52, 40, 34], hard: true }, { poly: [[-150, 80], [150, 80], [150, 150], [-150, 150]] }], far: ['s'] },
    marks: [['หอค่าผ่าน', -31, 76, 8, 8, 'new'], ['หอค่าผ่าน', 31, 76, 8, 8, 'new'], ['โซ่ชั้นใน', 0, 74, 52, 1.6, 'new'], ['โซ่ชั้นนอก ขัดเงา', 0, 81, 58, 2.4, 'new'], ['บ้านบนเสา', -25, 44, 9, 9, 'piece'], ['บ้านบนเสา', 25, 44, 9, 9, 'piece'], ['ทางไม้', -34.8, 44, 11, 3, 'piece'], ['ทางไม้', 34.8, 44, 11, 3, 'piece'], ['ท่าตรวจเรือ', 0, 28, 7, 18, 'piece'], ['ลานตรวจสินค้า', 17, -2, 14, 8, 'piece']] },
  'nirasa~market': { title: 'เนียราซา · ย่านตลาด', core: 'เกาะตลาดกลางคลอง ข้ามสะพานได้สองฝั่ง', half: 92, heart: [0, 0], homes: NIR, step: 11, max: 48,
    roads: [road([[-92, 0], [92, 0]]), road([[-37, -31], [37, -31], [37, 31], [-37, 31], [-37, -31]]), road([[-64, -58], [64, -58]], LANE), road([[-64, 58], [64, 58]], LANE), road([[-64, -58], [-64, 58]], LANE), road([[64, -58], [64, 58]], LANE), road([[-37, -31], [-37, -58]], LANE), road([[37, 31], [37, 58]], LANE)],
    places: { market: [-9.6, -8.6, 13, 9.6, 's', { model: B + 'market-nirasa', kind: 'market', label: 'ตลาดปลา' }], shop: [8.6, -8.4, 11, 9.4, 's'] }, spots: { 'link-main': [-84, 0] }, gate: [84, 0, 'e'], spawn: [76, 0],
    courts: [[-18, 3, 36, 11, 'flag']], fields: [], scape: { water: [box(-30, -25, 30, -16), box(-30, 16, 30, 25), box(-30, -25, -21, 25), box(21, -25, 30, 25), box(-4, -150, 4, -24), box(-4, 24, 4, 150)] },
    marks: [['สะพานหิน', -25.5, 0, 12, 6, 'piece'], ['สะพานหิน', 25.5, 0, 12, 6, 'piece'], ['สะพานไม้', 0, -31, 11, 5, 'piece'], ['สะพานไม้', 0, 31, 11, 5, 'piece'], ['สะพานไม้', 0, -58, 11, 4, 'piece'], ['สะพานไม้', 0, 58, 11, 4, 'piece'], ['กองเกลือ', -10, 8.6, 13, 7, 'piece'], ['แผงปลา', 9, 8.6, 14, 7, 'piece']] },
  'nirasa~hall': { title: 'เนียราซา · ย่านสภาเรือ', core: 'สภาเรือบนแหลมหินกลางทะเลสาบ เรือจอดขนาบสองข้าง', half: 92, heart: [18, 0], homes: NIR, step: 11, max: 42,
    roads: [road([[10, 92], [10, -62]], WIDE), road([[-92, 0], [34.6, 0]]), road([[-58, -32], [10, -32]], LANE), road([[-58, 32], [10, 32]], LANE), road([[-26, -62], [-26, 62]]), road([[-58, -62], [-58, 62]], LANE), road([[-58, -62], [10, -62]], LANE), road([[-58, 62], [10, 62]], LANE)],
    places: { hall: [45, 0, 13, 13, 'w'] }, spots: { 'link-main': [10, 84] }, gate: [-84, 0, 'w'], spawn: [-76, 0], courts: [[18, -9, 18, 18, 'flag']], fields: [],
    scape: { water: [{ poly: [[20, -150], [20, -12], [54, -12], [54, 12], [20, 12], [20, 150], [150, 150], [150, -150]], hard: true }], far: ['e'] },
    marks: [['ท่าเรือสภา', 40, -26, 38, 5, 'piece'], ['ท่าเรือสภา', 40, 26, 38, 5, 'piece'], ['ปั้นจั่นยกเรือ', 24, -44, 8, 8, 'piece'], ['แถวเสาทองเหลือง', 27, -7, 16, 2, 'piece'], ['แถวเสาทองเหลือง', 27, 7, 16, 2, 'piece']] },

  // ================================================================ Noluth: the caravan city of the open plain
  nolasa: { title: 'โนลาซา · ย่านประตูเมือง', core: 'ลานสัญญา ตาชั่งใหญ่กลางสี่แยก ลานคาราวานล้อมเมือง', half: 96, heart: [0, 0], homes: NOL, step: 13, max: 34, ground: 'dry',
    roads: [road([[-20, -20], [20, -20], [20, 20], [-20, 20], [-20, -20]]), road([[-96, 0], [-20, 0]], WIDE), road([[20, 0], [96, 0]], WIDE), road([[0, -96], [0, -20]], WIDE), road([[0, 20], [0, 96]], WIDE), road([[-48, -48], [48, -48], [48, 48], [-48, 48], [-48, -48]], LANE)],
    places: { inn: [-32, -17.4, 23, 16, 'e'], smith: [29.6, 16, 18.6, 10.6, 'w', { model: B + 'forge-nolasa', kind: 'smith', label: 'ช่างล้อเกวียน' }] }, spots: { board: [-11, 11], people: [10, -9], rest: [12, 11], 'link-market': [-88, 0], 'link-hall': [0, -88] }, gate: [0, 88, 's'], spawn: [0, 80],
    courts: [[-16.6, -16.6, 33.2, 33.2, 'sandstone'], [-90, -90, 38, 82, 'earth'], [54, -90, 36, 82, 'earth'], [-90, 8, 38, 82, 'earth'], [54, 8, 36, 82, 'earth']], fields: [], scape: { water: [] },
    marks: [['ตาชั่งสัญญา', 0, 0, 7, 7, 'new'], ...[[-71, -49], [72, -49], [-71, 49], [72, 49]].map(([x, z]) => ['วงเกวียนกับกองไฟ', x, z, 24, 24, 'piece']), ['ซุ้มประตูอิฐ', 0, 56, 11, 4, 'new'], ['ซุ้มประตูอิฐ', 0, -56, 11, 4, 'new'], ['ซุ้มประตูอิฐ', -56, 0, 4, 11, 'new'], ['ซุ้มประตูอิฐ', 56, 0, 4, 11, 'new']] },
  'nolasa~market': { title: 'โนลาซา · ย่านตลาด', core: 'ตลาดผ้าทรงสามเหลี่ยม ถนนคาราวานสามสายมาบรรจบ', half: 92, heart: [0, 8], homes: NOL, step: 13, max: 36, ground: 'dry',
    roads: [road([[0, -36], [38, 28], [-38, 28], [0, -36]]), road([[-92, 28], [-38, 28]], WIDE), road([[38, 28], [92, 28]], WIDE), road([[0, -92], [0, -36]], WIDE), road([[-38, 28], [-38, 62], [38, 62], [38, 28]], LANE), road([[0, -62], [-62, -62], [-62, 28]], LANE), road([[0, -62], [62, -62], [62, 28]], LANE)],
    places: { market: [0, 6, 13, 12.4, 's', { model: B + 'market-nolasa', kind: 'market', label: 'ตลาดผ้า' }], shop: [0, 36.6, 13, 9.6, 'n'] }, spots: { 'link-main': [84, 28] }, gate: [-84, 28, 'w'], spawn: [-76, 28],
    courts: [[-16, 14, 32, 10.6, 'sandstone'], [-54, -22, 24, 26, 'earth']], fields: [], scape: { water: [] },
    marks: [['ราวผ้าและกันสาด', -21, 20.6, 11, 6, 'piece'], ['ราวผ้าและกันสาด', 21, 20.6, 11, 6, 'piece'], ['ลานเสาธงสัญญา', 0, -13.4, 12, 13, 'piece'], ['คอกสัตว์และรางน้ำ', -42, -9, 20, 22, 'piece']] },
  'nolasa~hall': { title: 'โนลาซา · ย่านสมาคมนายกอง', core: 'ลานวงรีเดินขบวนคาราวาน ป่าเสาธงตรงกลาง', half: 92, heart: [0, 0], homes: NOL, step: 13, max: 34, ground: 'dry',
    roads: [road(arc(42, 0, 360, [0, 0], 25), WIDE), road([[0, 25], [0, 92]], WIDE), road([[42, 0], [92, 0]], WIDE), road([[-42, 0], [-70, 0]]), road([[-70, -54], [70, -54]], LANE), road([[-70, 56], [70, 56]], LANE), road([[-70, -54], [-70, 56]], LANE), road([[70, -54], [70, 56]], LANE)],
    places: { hall: [0, -35.6, 15, 13, 's'] }, spots: { 'link-main': [0, 84] }, gate: [84, 0, 'e'], spawn: [76, 0], courts: [[-24, -10, 48, 20, 'sandstone']], fields: [], scape: { water: [] },
    marks: [['ป่าเสาธงสัญญา', 0, 0, 40, 13, 'piece'], ['โรงเกวียน', -28, -39, 18, 11, 'new'], ['คอกสัตว์', 28, -39, 18, 11, 'piece']] },

  // ================================================================ Urathal: the river confederation
  palasa: { title: 'ฟาลาซา · ย่านประตูเมือง', core: 'ท่าแพริมแม่น้ำ เสาวัดระดับน้ำ แถวยุ้งข้าว', half: 92, heart: [-22, 0], homes: URA, step: 12.5, max: 34, ground: 'dry',
    roads: [road([[-22, -92], [-22, 92]]), road([[-33, 0], [92, 0]]), road([[-22, -36], [58, -36]], LANE), road([[58, -36], [58, 38]], LANE), road([[-70, 38], [58, 38]], LANE), road([[-22, 64], [40, 64], [40, 38]], LANE), road([[-22, -62], [40, -62], [40, -36]], LANE)],
    places: { inn: [-6.4, 12.6, 19, 17.6, 'n'], smith: [18, 9, 17, 10.6, 'n', { model: B + 'forge-palasa', kind: 'smith', label: 'ช่างเหล็กเล็ก' }] }, spots: { board: [-16.6, -5.6], people: [-28, 7], rest: [-28, -8], 'link-market': [84, 0], 'link-hall': [-22, -84] }, gate: [-22, 84, 's'], spawn: [-22, 76],
    courts: [[-34, -13, 9, 26, 'slate']], fields: [[-76, -40, 24, 60, 'green'], [-78, 14, 18, 30, 'green'], [-78, 66, 22, 34, 'green'], [76, -40, 24, 50, 'wheat'], [76, 40, 24, 56, 'green']],
    scape: { water: [{ line: [[-50, -120], [-45, -50], [-46, 0], [-42, 45], [-48, 120]], w: 19 }] },
    marks: [...[0, 1, 2, 3, 4].map(i => ['ยุ้งข้าวเสาหิน', -9 + i * 12.4, -18, 10, 12, 'new']), ['เสาวัดน้ำ', -34, -6, 3, 3, 'new'], ['ท่าแพ', -40, 0, 10, 6, 'piece'], ['ระหัดน้ำ', -38, -24, 6, 6, 'piece'], ['สะพานไม้', -43, 38, 24, 5, 'piece']] },
  'palasa~market': { title: 'ฟาลาซา · ย่านตลาด', core: 'ตลาดบนทางยกยาว คลองชลประทานขนาบ นาข้าวล้อม', half: 92, heart: [0, 0], homes: URA, step: 12.5, max: 34, ground: 'dry',
    roads: [road([[-92, 0], [92, 0]], WIDE), road([[-34, -40], [-34, 40]]), road([[36, -40], [36, 40]]), road([[-66, -40], [68, -40]], LANE), road([[-66, 40], [68, 40]], LANE)],
    places: { market: [-6, -9.4, 14, 10, 's', { model: B + 'market-palasa', kind: 'market', label: 'ตลาดข้าวและไวน์' }], shop: [14, 10.4, 14, 12.4, 'n'] }, spots: { 'link-main': [-84, 0] }, gate: [84, 0, 'e'], spawn: [76, 0],
    courts: [[-30, 4.4, 34, 11, 'terracotta'], [6, -15, 25, 10.6, 'terracotta']], fields: [[-46, -72, 44, 26, 'green'], [4, -74, 44, 24, 'green'], [52, -72, 40, 26, 'wheat'], [-46, 72, 44, 26, 'wheat'], [4, 74, 44, 24, 'green'], [52, 72, 40, 26, 'green']],
    scape: { water: [{ line: [[-120, -20], [-40, -20.6], [40, -20], [120, -20.6]], w: 5.6 }, { line: [[-120, 21], [-40, 20.6], [40, 21], [120, 20.6]], w: 5.6 }] },
    marks: [...[[-34, -20], [36, -20], [-34, 21], [36, 21]].map(([x, z]) => ['สะพาน', x, z, 6, 9, 'piece']), ['แผงผักและธัญพืช', -14, 9, 26, 6, 'piece'], ['ถังไวน์', 19, -9, 20, 6, 'piece'], ['ระหัดน้ำ', -52, -20, 6, 6, 'piece'], ['ระหัดน้ำ', 54, 21, 6, 6, 'piece']] },
  'palasa~hall': { title: 'ฟาลาซา · ย่านสภา', core: 'สภาทรงกลมไม่มีหัวโต๊ะ ถนนหกสายเข้าหกประตูเท่ากัน', half: 92, heart: [0, 0], homes: URA, step: 12.5, max: 36, ground: 'dry',
    roads: [road(arc(26, 0, 360)), ...[90, 270].map(a => road(ray(a, 26, 92))), ...[30, 150, 210, 330].map(a => road(ray(a, 26, 58))), road(arc(58, 0, 360), LANE)],
    places: { hall: [0, 0, 22, 22, 's'] }, spots: { 'link-main': [0, 84] }, gate: [0, -84, 'n'], spawn: [0, -76], courts: [], square: { c: [0, 0], h: [16, 16], r: 23 }, fields: [[-74, -74, 24, 24, 'green'], [74, -74, 24, 24, 'green'], [-74, 74, 24, 24, 'wheat'], [74, 74, 24, 24, 'wheat']], scape: { water: [] },
    marks: [['สภาทรงกลม 6 ประตู', 0, 0, 22, 22, 'new']] },
  vinehollow: { title: 'ไวน์ฮอลโลว์', core: 'บ่อน้ำร้อนกับศาลเจ้าเก่า ไร่องุ่นขั้นบันไดด้านหลัง', half: 88, heart: [0, 8], homes: URA, step: 13, max: 16, ground: 'dry',
    roads: [road(arc(23, 0, 360)), road([[0, 23], [0, 88]]), road([[0, -23], [0, -58]], LANE), road(arc(52, 20, 160), LANE), road([[-23, 0], [-54, 6], [-48.9, 17.8]], LANE), road([[23, 0], [54, 6], [48.9, 17.8]], LANE)],
    places: { hall: round(-140, 26.6, 12, 12), inn: round(-38, 26.6, 21, 16), shop: round(48, 26.6, 13, 10.6), smith: round(135, 26.6, 15, 11, { model: B + 'forge-vinehollow', kind: 'smith', label: 'ช่างถังไม้' }) }, spots: { board: [-9, 17], people: [9, 16.4], rest: [14, 2] }, gate: [0, 80, 's'], spawn: [0, 72],
    courts: [], square: { c: [0, 0], h: [14, 14], r: 20 }, fields: [[-30, -52, 44, 11, 'vine'], [30, -52, 44, 11, 'vine'], [-34, -70, 52, 13, 'vine'], [34, -70, 52, 13, 'vine'], [-72, -20, 22, 34, 'vine'], [72, -20, 22, 34, 'vine'], [-70, 52, 26, 30, 'vine'], [70, 52, 26, 30, 'wheat']],
    scape: { water: [{ ell: [0, 4, 10, 7] }], terr: [{ z: -43, h: 1.575, x0: -58, x1: 58, ramps: [[0, 1.9, 12]] }, { z: -61, h: 1.575, x0: -62, x1: 62, ramps: [] }] },
    marks: [['บ่อน้ำร้อน', 0, 4, 20, 14, 'new'], ['ศาลเจ้าเก่า', 0, -11, 9, 9, 'new'], ['ลานบดองุ่น', -63, 22, 12, 9, 'piece']] },
};

// ---------------------------------------------------------------- houses: shoulder to shoulder on one line along every street, nearest the heart first
const FACE = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] }, vec = f => typeof f === 'number' ? [Math.cos(f), Math.sin(f)] : FACE[f];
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
