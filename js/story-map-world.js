/* v98.505 · แผนที่โลกของแท็บเส้นเรื่อง = ภาพวาดของผู้เขียน 2 ชั้น (ข้อมูลล้วน ไม่วาดเอง)
   • WORLD  docs/lore/maps/world-wide.webp (1870×841)  — ทั้งโลกแนวกว้าง (หมู่เกาะตะวันตก · มหาพงไพรตะวันออก · แดนภูเขาไฟใต้)
   • CLOSE  docs/lore/maps/norchorthal-close.webp (1500×1049) — Nor'Chorthal ใกล้ ๆ · วางทับบนภาพโลกที่ (651,167) ขนาด 732×512 (ซูม 2.05×) — จัดตำแหน่งด้วย template matching (NCC 0.85)
   • ที่ตั้งสถานที่ = ช่อง hex จริงของเกม (js/world-norchorthal.js · marks + js/world-gen.js TOWNS.mark) แปลงเป็นพิกัดภาพโลก: X = 540 + 4.0·(c+.5·(r&1)+.5)·√3 · Y = 44 + 4.0·(1+1.5·r) (ฟิตกับภาพ NCC 0.98)
     deepmine / ruinsite ไม่มี mark ในเกม = ตำแหน่งที่เลือกใกล้ดีปแคร์น / ธอร์นวอตช์ · ย้ายหมุดเองได้ในแท็บ (ลากหมุด → เก็บในเบราว์เซอร์ / ส่งออก JSON)
   • GREY = โหนดเทา กดไม่ได้ · placeholder:true = ตัวยึดที่ยังไม่มีชื่อใน canon · loc:'approx' = ตำแหน่งบนแผนที่เป็นสมมติ · ZONES = โซนอาณาจักร (โดยประมาณ)
   ใช้: StoryMapWorld.{W,H,IMG,CLOSE,WPOS,GREY,ZONES,ROADS,LABELS,hex(c,r),inRect(x,y),isLandHex(c,r)} */
(function (root) {
  'use strict';
  const NC = root.NORCHORTAL_BASE || root.NORCHORTAL || (typeof require === 'function' ? (() => { try { global.window = global; require('./world-norchorthal.js'); return global.NORCHORTAL } catch (e) { return null } })() : null);
  const W = 1870, H = 841, IMG = 'docs/lore/maps/world-wide.webp';
  const CLOSE = { src: 'docs/lore/maps/norchorthal-close-hd.webp', x: 651, y: 167, w: 732, h: 512, natW: 1596, natH: 1124 };   /* v98.508 · เย็บจากภาพ 4 มุม NW/NE/SW/SE ที่เจ้าของส่ง (ขยายแล้ว ~1.07×) — ภาพเดิมยังอยู่ที่ norchorthal-close.webp */
  const hex = (c, r) => [Math.round(540 + 4.0 * (c + .5 * (r & 1) + .5) * Math.sqrt(3)), Math.round(44 + 4.0 * (1 + 1.5 * r))];
  const tile = (c, r) => NC && c >= 0 && r >= 0 && c < NC.cols && r < NC.rows ? NC.grid[r][c] : 'w';
  const isLandHex = (c, r) => tile(c, r) !== 'w';
  const MARK = { fernvale: NC?.marks.home || [69, 68], brookmere: NC?.marks.brookmere || [35, 66], haven: NC?.marks.haven || [54, 99], northgate: NC?.marks.northgate || [46, 24], lakenhold: [65, 71], willowshore: [54, 71], deepcairn: [79, 35], thornwatch: [81, 44], vinehollow: [74, 88], deepmine: [78, 33], ruinsite: [84, 47], nirasa: [49, 76], nolasa: [24, 54], palasa: [75, 81], nulasa: [17, 28],
    talmir: [65, 73], logham: [67, 72], raftham: [70, 66] };   /* v98.1636 · the small places of js/world-gen.js TOWNS `at`; the raft hamlet stands on the border river, so its pin is one hex inside the coarse zone of its realm */
    /* v98.1328 · + the neighbours' capitals (js/settlements.js · js/world-gen.js marks) */
  const WPOS = Object.fromEntries(Object.entries(MARK).map(([k, m]) => [k, hex(m[0], m[1])]));
  const g = (id, n, ic, kind, x, y, r, src, more = {}) => ({ id, n, ic, kind, x, y, r, src, ...more });
  const GREY = [
    g('frostmere', 'นูเลท', '❄', 'kingdom', 790, 150, 'อาณาจักรมนุษย์ทางเหนือ · คู่สงครามของทาลชอร์ที่ฝั่งด่านเมียร์นูล · ศาสนา "นิกายรอรุ่งอรุณ" · ตำแหน่งเป็นโดยประมาณ', 'MAIN-STORY-CANON A1 · §H (ชื่อที่เจ้าของมอบให้ตั้ง 14 พ.ย.)', { zone: 'frostmere' }),
    g('southKingdom', 'ผู้คนแดนภูเขาไฟใต้ (ยังไม่ตั้งชื่อ)', '🌋', 'kingdom', 1030, 735, "ตัวยึดตำแหน่งแดนภูเขาไฟ Chel'Koranor — canon ยังไม่ระบุว่ามีอาณาจักร/ชื่ออะไร", 'ตัวยึดตามคำสั่งเจ้าของ 15 พ.ย. (ไม่ใช่ canon)', { placeholder: true, zone: 'south' }),
    g('westIsles', 'ชุมชนหมู่เกาะตะวันตก (ยังไม่ตั้งชื่อ)', '⛵', 'kingdom', 458, 380, "ตัวยึดตำแหน่งหมู่เกาะ Duna'Pharinor — canon ยังไม่ระบุอาณาจักร", 'ตัวยึดตามคำสั่งเจ้าของ 15 พ.ย. (ไม่ใช่ canon)', { placeholder: true, zone: 'westIsles' }),
    g('islePort', 'เมืองท่าเกาะ (ยังไม่ตั้งชื่อ)', '⚓', 'city', 398, 595, 'ตัวยึดตำแหน่ง', 'ตัวยึด (ไม่ใช่ canon)', { placeholder: true, zone: 'westIsles' }),
    g('eastIsleKingdom', 'เกาะตะวันออก (ยังไม่ตั้งชื่อ)', '🏝', 'kingdom', 1318, 770, 'ตัวยึดตำแหน่งเกาะเล็กนอกฝั่งตะวันออกเฉียงใต้', 'ตัวยึด (ไม่ใช่ canon)', { placeholder: true }),
    g('elu', 'นครแห่งแสง', '☀', 'city', 1745, 300, "เล่าลือ/ผู้เฝ้าแสงมาจากที่นี่ (Elu'Aetharas ในเอกสารพัฒนา · 13°N 66°E) — จุดเรืองแสงเหลืองในมหาพงไพรตะวันออก · ตำแหน่งบนภาพเป็นการอ่านจากภาพ ไม่ใช่พิกัดทางการ", 'WORLD-GEOGRAPHY · MAIN-STORY-CANON C2', { loc: 'approx' }),
    g('sacredTree', 'ต้นไม้ศักดิ์สิทธิ์', '🌳', 'wonder', 1690, 235, "Shael'Mier'Tas · คุ้มครองและชีวิต (18°N 67°E) · ตำแหน่งบนภาพเป็นสมมติ", 'WORLD-GEOGRAPHY', { loc: 'approx' }),
    g('darkCity', 'นครมืด', '?', 'legend', 1815, 560, 'เรื่องเล่าถึงนครมืดในมหาพงไพร — ไม่ใช่หลักฐานว่ารู้ที่ตั้ง (ตำแหน่งสมมติ)', 'CURRENT-ERA-CANON §B', { loc: 'approx' }),
    g('sixCities', 'หกเมือง', '?', 'legend', 1852, 470, "ต้นทางของนักล่าเงา (Duum'Lorien) — ลึกไปทางตะวันออกของมหาพงไพรกว่านครแห่งแสงมาก มีเมืองท่าติดทะเลตะวันออก (Lore v15 · เลยขอบภาพนี้ วางที่ขอบขวาเป็นทิศ)", 'MAIN-STORY-CANON C1/C3 · Lore v15 LAE10/LAE13', { loc: 'approx' }),
    g('worldTree', 'ต้นไม้โลก', '🌌', 'wonder', 70, 420, "Shael'Itharas · กลไกชำระวิญญาณ · ชายขอบโลกตะวันตกไกล (นอกภาพนี้ · วางที่ขอบซ้ายเป็นทิศ)", 'WORLD-GEOGRAPHY', { loc: 'approx' }),
    /* v98.1253 · เพื่อนบ้านของทาลชอร์ (Story Rework §02) · v98.1291: เป็น canon แล้ว (MAIN-STORY-CANON §M · ผู้สร้าง 1 ธ.ค.) — ชื่อทางการยังไม่ตั้ง · มีเขตของตัวเอง */
    g('lakePolity', 'รัฐเนียร์ทาล', '⛵', 'kingdom', 821, 576, 'ถือทางน้ำ พึ่งการค้า · เห็นผ่านใบผ่านท่าและเรือยาที่วิลโลว์ชอร์ · เปิดทางพลเรือนไม่เท่ากับให้ขนทหาร', 'Canon §M · ชื่อ §N1', { placeholder: false, loc: 'approx', zone: 'lakeState' }),
    g('westPlains', 'รัฐโนลูท', '🐎', 'kingdom', 682, 432, 'พึ่งคาราวานและสัญญาค้า · แข่งกับทาลชอร์โดยไม่ต้องรบ · เห็นผ่านเส้นคาราวานอ้อมด่าน', 'Canon §M · ชื่อ §N1', { placeholder: false, loc: 'approx', zone: 'westPlains' }),
    g('riverConf', 'สมาพันธ์อูราทาล', '🌾', 'kingdom', 1028, 600, 'ถือเสบียงและทางขนส่ง สมาชิกไม่จำเป็นต้องเห็นตรงกัน · เห็นผ่านใบส่งข้าวแยกพลเรือน/กองทัพ', 'Canon §M · ชื่อ §N1', { placeholder: false, loc: 'approx', zone: 'riverConf' }),
  ];
  /* v98.1306 · TODO §48.7 step 3: PROPOSED capitals / ports / forts (js/realm-proposals.js · tools/build-realm-proposals.cjs) — grey dashed pins, not canon until approved
     (docs/lore/REALM-PROPOSALS-TH.md). Mirnul (already canon) is not repeated. */
  { const PR = root.REALM_PROPOSALS || (typeof require === 'function' ? (() => { try { return require('./realm-proposals.js') } catch (e) { return null } })() : null), IC = { capital: '🏛', port: '⚓', fort: '🏰' };
    for (const o of PR || []) if (o.type !== 'existing') GREY.push(g('prop_' + o.id, (o.approved ? '' : 'ข้อเสนอ: ') + (o.name || ((o.kind === 'fort' ? o.label : o.kind === 'capital' ? 'เมืองหลวง' : 'เมืองท่า') + ' (ยังไม่ตั้งชื่อ)')), IC[o.kind] || '◇', o.kind === 'fort' ? 'wonder' : 'city', o.px[0], o.px[1], o.n + ' · ' + o.why, o.approved ? 'MAIN-STORY-CANON §M14 · §N1 · ' + o.id + (o.name ? '' : ' (ยังไม่ตั้งชื่อ)') : 'ข้อเสนอ · ตัวยึด (รออนุมัติ · REALM-PROPOSALS-TH.md · ' + o.id + ')', { placeholder: !o.name, loc: 'approx', proposal: o.id, zone: o.realm })) }   /* v98.1307 · approved = canon (§M14), still unnamed */
  /* โซน (hex โดยประมาณ → พิกัดภาพ) · hexPts ใช้วาดบน canvas ตัดด้วยแผ่นดิน */
  const Z = (n, c, hexPts, r, src, more = {}) => ({ n, c, hex: hexPts, pts: hexPts.map(([a, b]) => hex(a, b)), r, src, ...more });
  const ZONES = {
    /* v98.1291 · Canon M (creator 1 Dec 2026 · "ปรับทุกอย่างเป็น canon"): Nor'Chorthal = 7 political units (the creator's concept map, laid on the real picture).
       Topology is canon (who borders whom · which town is where); shapes and areas are NOT to scale (Reference §01). Order: big areas first, enclaves last. */
    aldren: Z('ราชอาณาจักรทาลชอร์', '#f0b43c', [[40, 32], [44, 22], [50, 21], [58, 26], [66, 27], [72, 29], [77, 30], [84, 41], [83, 52], [79, 58], [72, 64], [68, 72], [63, 75], [55, 74], [46, 73], [37, 70], [31, 69], [34, 63], [40, 60], [46, 56], [52, 50], [52, 40], [46, 34]], 'ราชอาณาจักรมนุษย์ · นครหลวงชอราซา · ถือทะเลสาบกลางทั้งสองฝั่ง (ชอราซา · วิลโลว์ชอร์) · ด่านเมียร์นูล ดีปแคร์น เฟิร์นเวล บรู๊คเมียร์ (หมู่บ้านปกครองตนเอง) ธอร์นวอตช์ (ค่ายสมาคมชายแดนตะวันออก) · ขอบเขตโดยประมาณ ไม่อิงมาตราส่วน', 'MAIN-STORY-CANON §M', { lab: [58, 44] }),
    westPlains: Z('รัฐโนลูท', '#8cc85a', [[10, 40], [30, 40], [40, 32], [46, 34], [52, 40], [52, 50], [46, 56], [40, 60], [34, 63], [31, 69], [24, 76], [20, 84], [22, 92], [20, 100], [8, 90], [4, 60]], 'พึ่งคาราวานและสัญญาค้า · ชื่อเชิงพื้นที่บอกบทบาท ไม่ใช่ชื่อทางการ', 'MAIN-STORY-CANON §M', { lab: [16, 70] }),
    lakeState: Z('รัฐเนียร์ทาล', '#5ac8be', [[31, 69], [37, 70], [46, 73], [55, 74], [51, 78], [52, 84], [50, 90], [46, 92], [48, 106], [36, 108], [20, 100], [22, 92], [20, 84], [24, 76]], 'ถือทะเลสาบและปากน้ำตะวันตกเฉียงใต้ที่ทะเลสาบกลางไหลออกทะเล → คุมทางน้ำออกทะเลของทาลชอร์ · พึ่งการค้า', 'MAIN-STORY-CANON §M', { lab: [38, 84] }),
    riverConf: Z('สมาพันธ์อูราทาล', '#e6825f', [[55, 74], [63, 75], [68, 72], [72, 64], [79, 58], [84, 70], [87, 85], [88, 94], [84, 100], [72, 105], [61, 104], [58, 96], [52, 92], [50, 90], [52, 84], [51, 78]], 'หลายชุมชนร่วมมือกัน ถือเสบียงและทางขนส่ง · ไวน์ฮอลโลว์ (ศาลเจ้าปกครอง) เป็นสมาชิก', 'MAIN-STORY-CANON §M', { lab: [72, 98] }),
    saltHaven: Z('นครรัฐการค้าฟาลเฟรน', '#b478dc', [[50, 95], [58, 95], [59, 102], [51, 103]], 'นครท่าที่สภาพ่อค้าปกครอง · เป็นอิสระ ค้าได้หลายฝ่าย', 'MAIN-STORY-CANON §M', { lab: [52, 108] }),
    autoNE: Z('เท็กเซีย · นูลคอร์ (เขตปกครองตนเอง · หลายชุมชน)', '#a08c78', [[69, 22], [75, 11], [96, 10], [100, 22], [93, 35], [84, 41], [77, 30], [72, 29]], 'หลายชุมชน ไม่ใช่รัฐเดียว · ไม่ยืนยันอธิปไตย', 'MAIN-STORY-CANON §M', { hatch: true, lab: [88, 18] }),
    autoE: Z('เท็กเซีย · คอรัล์ม (เขตปกครองตนเอง · หลายชุมชน)', '#a08c78', [[84, 41], [93, 35], [102, 43], [103, 57], [93, 65], [79, 58], [83, 52]], 'หลายชุมชน ไม่ใช่รัฐเดียว', 'MAIN-STORY-CANON §M', { hatch: true, lab: [94, 52] }),
    autoSE: Z('เท็กเซีย · ไดคอร์ (เขตปกครองตนเอง · หลายชุมชน)', '#a08c78', [[79, 58], [93, 65], [97, 84], [88, 94], [87, 85], [84, 70]], 'หลายชุมชน ไม่ใช่รัฐเดียว', 'MAIN-STORY-CANON §M', { hatch: true, lab: [88, 82] }),
    frostmere: Z('ราชอาณาจักรนูเลท', '#5aa4f0', [[2, 0], [80, 0], [75, 11], [69, 22], [72, 29], [66, 27], [58, 26], [50, 21], [44, 22], [40, 32], [30, 40], [14, 40], [2, 30]], 'ราชอาณาจักรมนุษย์ทางเหนือ คู่สงครามของทาลชอร์ · ขอบเขตโดยประมาณ ไม่อิงมาตราส่วน', 'MAIN-STORY-CANON §H · §M', { lab: [30, 6] }),
    south: Z("Chel'Koranor · แดนภูเขาไฟ (ยังไม่กำหนดผู้คน/รัฐ · ตัวยึด)", '#ff8a4a', [[10, 108], [110, 108], [110, 129], [10, 129]], 'ไม่ใช่ canon', 'ตัวยึด', { dashed: true, lab: [60, 126] }),
    westIsles: Z("หมู่เกาะ Duna'Pharinor · ชุมชนเกาะ (ยังไม่กำหนดรัฐ · ตัวยึด)", '#38d0c0', [[-60, 20], [8, 20], [8, 129], [-60, 129]], 'ไม่ใช่ canon', 'ตัวยึด', { dashed: true, lab: [-30, 6] }),
    wild: Z('มหาพงไพร · ดินแดนร้าง', '#7fd878', [[112, 20], [170, 10], [170, 110], [112, 110]], 'ไม่มีอาณาจักรที่ยืนยัน · ถูกมองว่าเป็นดินแดนร้าง', 'CURRENT-ERA-CANON §B', { hatch: true, lab: [150, 4] })
  };
  const centroid = pts => pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
  const LABELS = [...Object.entries(ZONES).map(([k, z]) => ({ t: z.n, c: z.c, p: (z.lab ? hex(z.lab[0], z.lab[1]) : centroid(z.pts).map(Math.round)), zone: k })), { t: "Nul'Duum · แดนหนาว", c: '#e8f0f8', p: [820, 60], region: true }, { t: "Dhai-Nor'Qrad", c: '#e8f0f8', p: [1330, 330], region: true }, { t: "Chel'Koranor", c: '#ffd9c0', p: [1040, 805], region: true }, { t: "Duna'Pharinor", c: '#c8f0ff', p: [300, 250], region: true }];
  const ROADS = [['fernvale', 'lakenhold'], ['fernvale', 'northgate'], ['fernvale', 'deepcairn'], ['fernvale', 'thornwatch'], ['fernvale', 'willowshore'], ['lakenhold', 'willowshore'], ['lakenhold', 'brookmere'], ['brookmere', 'haven'], ['willowshore', 'vinehollow'], ['haven', 'vinehollow'], ['deepcairn', 'northgate'], ['northgate', 'thornwatch'], ['deepcairn', 'deepmine'], ['thornwatch', 'ruinsite']];
  const inRect = (x, y, R = CLOSE) => x >= R.x && x <= R.x + R.w && y >= R.y && y <= R.y + R.h;
  /* v98.1295 · Canon §M on the IN-GAME world map (js/world-map.js): which polity a world hex belongs to.
     (c, r) = a hex of the world map at scale k (js/world-scale.js: 1 = the 150×130 map, 2 = the half-size-hex map) → the same point on this picture → the zone that holds it.
     Enclaves first (Palfren inside the south), then the rest. Uses only ZONES + hex(): independent of which NORCHORTAL is loaded. */
  const POLITICAL = ['saltHaven', 'autoNE', 'autoE', 'autoSE', 'aldren', 'frostmere', 'westPlains', 'lakeState', 'riverConf'];
  const inPoly = (x, y, P) => { let o = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) o = !o } return o };
  function realmAtCell(c, r, k = 1, o = [0, 0]) { const x = 540 + 4 * Math.sqrt(3) * ((c + .5 * (r & 1) + .5) / k + o[0]), y = 48 + 6 * (r / k + o[1]);   /* v98.1301 · o = base cell of the grid's corner (cropped world) */ for (const z of POLITICAL) if (inPoly(x, y, ZONES[z].pts)) return z; return null }
  const REALM_OF_ZONE = z => /^auto/.test(z || '') ? 'autonomous' : z;   /* the three foothill strips are one kind of land (js/settlements.js REALMS.autonomous) */
  const api = { W, H, IMG, CLOSE, hex, isLandHex, MARK, WPOS, GREY, ZONES, ROADS, LABELS, inRect, POLITICAL, realmAtCell, REALM_OF_ZONE };
  root.StoryMapWorld = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
