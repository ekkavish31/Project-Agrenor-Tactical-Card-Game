/* v98.493 · ฉากต่อสู้ตายตัว (set-piece) — ไม่สุ่ม เหมือนฉากไร่ฟักทอง แต่ใช้กับบอสและทางแยกสำคัญ
   ต่างจากการต่อสู้ทั่วไปที่สร้างสนามสุ่มจาก seed + วางหน่วยตามมุม — ฉากตายตัวกำหนดเองทั้งหมด:
     • สนาม: แผนที่ (กำแพง พื้นสูง ที่กำบัง โคลน) วาดด้วยโค้ดใน SCENES[id].map → field-host.js ใช้แทนสนามสุ่ม · ทุกครั้งที่สู้เหมือนกัน
     • ตำแหน่งเริ่ม: ตัวเอก/เพื่อน/ศัตรูทุกตัว (hero · allies · enemies) · ศัตรูเริ่มได้เปรียบ (ตาเริ่มก่อน · จำนวนเยอะ · ยึดที่สูง)
     • กติกาเฉพาะฉาก (rules): onHeroTurn(st) ทุกรอบ → เสริมกำลัง/ฟื้นเลือด/ประกาศ · dmgMod(st, เป้า, ดาเมจ) ปรับดาเมจ — ผู้เล่นต้อง "อ่านกติกา" ถึงชนะได้ ไม่ใช่แค่ตีแรงกว่า
     • เป้าหมาย (obj): boss = ล้มบอสตัวเดียวก็ชนะ (ลูกน้อง/วัตถุอื่นไม่ต้องล้างหมด) · ไม่มีทางหนี (noFlee)
   ใช้: ?scene=<id> ที่ battle-field.html (js/world-map.js ส่งมาให้เมื่อ battle(..., { scene })) · ใช้ร่วมกับ node: SetPieces.validate(scene) · SetPieces.units(scene) → หน่วยเริ่มต้น · SetPieces.cell(scene,u,v)
   เทสต์: tools/test-set-pieces.cjs · จำลองสมดุล: tools/simulate-hunger.cjs (SCENE=1) */
(function (root) {
  'use strict';
  /* ---------- วาดแผนที่ด้วยสี่เหลี่ยม: พิกัด u,v ∈ [−R, R] (v ลบ = เหนือ) ---------- */
  function makeGrid(R, ops, fill = '#') {
    const n = 2 * R + 1, g = Array.from({ length: n }, () => Array(n).fill(fill));
    const put = (u, v, ch) => { if (Math.abs(u) <= R && Math.abs(v) <= R) g[v + R][u + R] = ch };
    for (const [ch, u0, v0, u1, v1] of ops) for (let v = Math.min(v0, v1); v <= Math.max(v0, v1); v++) for (let u = Math.min(u0, u1); u <= Math.max(u0, u1); u++) put(u, v, ch);
    return g.map(r => r.join(''));
  }
  /* ตัวอักษร: t เต็นท์ · f รั้วไม้ · p เสาหิน · # กำแพง(boulder) · . พื้น · + ที่กำบัง(เศษหิน) · ~ โคลนเลือดช้า · 1 2 พื้นสูงระดับ 1/2 · b กำแพงกระดูก */
  const TILE = { '#': { k: 'blocked', prop: 'boulder' }, b: { k: 'blocked', prop: 'bones' }, '.': { k: 'normal' }, '+': { k: 'cover' }, '~': { k: 'slow' }, 1: { k: 'normal', level: 1 }, 2: { k: 'normal', level: 2 }, t: { k: 'blocked', prop: 'tent' }, f: { k: 'blocked', prop: 'barricade' }, p: { k: 'blocked', prop: 'pillar' },
    /* v98.569 · town dressing (street / plaza scenes): x = wall with no picture · H house · S red stall · T blue stall · k crates · r barrel · z sacks · c cart · y hay · L lamp post · w well · V veg stand · B bench (cover) · F flower box (cover) */
    M: { k: 'blocked', level: 4 }, m: { k: 'blocked', level: 1, prop: 'boulder' }, n: { k: 'blocked', level: 1 },   /* v98.1554 · M cliff top (no picture: the ground itself rises) · m rocks on a low rise · n the same rise, bare (outer rim) */
    o: { k: 'blocked', prop: 'boulder' },   /* v98.1595 · a millstone (2×2, drawn whole by js/field-r19.js · rocks in the 2D field) */
    A: { k: 'blocked', prop: 'tree' }, a: { k: 'blocked', prop: 'rock' }, e: { k: 'blocked', prop: 'bush' }, D: { k: 'blocked', prop: 'deadtree' }, Q: { k: 'blocked', prop: 'pine' }, i: { k: 'blocked', prop: 'iceblock' }, j: { k: 'blocked', prop: 'cactus' }, W: { k: 'blocked' }, I: { k: 'normal' },   /* v98.1635 · big tree 2×2 · small rock / log · bush · dead tree 2×2 · pine 2×2 · ice · cactus · W water · I bridge (js/tactic-fields.js) */
    '=': { k: 'normal' },   /* v98.1639 · a plank deck over deep water W (js/field-r19.js draws both) */
    O: { k: 'blocked' },   /* v98.1725 · a thing of the room (chest, camp fire) stands here: `decor` of js/field-r19-scenes.js */
    x: { k: 'blocked' }, H: { k: 'blocked', prop: 'house' }, S: { k: 'blocked', prop: 'stallR' }, T: { k: 'blocked', prop: 'stallB' }, k: { k: 'blocked', prop: 'crates' }, r: { k: 'blocked', prop: 'barrel' }, z: { k: 'blocked', prop: 'sacks' }, c: { k: 'blocked', prop: 'cart' }, y: { k: 'blocked', prop: 'hay' }, L: { k: 'blocked', prop: 'lamp' }, w: { k: 'blocked', prop: 'well' }, V: { k: 'blocked', prop: 'vegstand' }, B: { k: 'cover', prop: 'bench' }, F: { k: 'cover', prop: 'flowerbox' } };

  /* ===================================================================================================
     ก้นเหมือง · ก้อนหิว — "ตัดอาหารของมัน" (Canon A12): ก้อนหิวมีปมหิว 3 จุดป้อนมันอยู่ · ตราบที่ปมยังอยู่ มันเจ็บน้อยลงครึ่งหนึ่งและฟื้นเลือดทุกรอบ
     ศัตรูได้เปรียบ: บอสยึดที่สูง (ระดับ 2) เริ่มก่อน · สัตว์ทมิฬไหลมาจากอุโมงค์ทางเหนือทุก 4 รอบ ตีขนาบทางด้านข้าง · ผู้เล่นเข้ามาทางอุโมงค์แคบด้านใต้
     คำตอบ (ต้องคิด): ตัดปมก่อนบอส · ใช้เศษหิน/เสากันคลื่นสัตว์ · แบ่งทีมกดสองข้าง · อย่าปีนขึ้นที่สูงไปสู้บอสทั้งที่ปมยังอยู่
     =================================================================================================== */
  const R9 = 12;   /* v98.494 · ขยายจาก 9 → 12 (สนาม 25×25) */
  /* v98.1558 · redrawn for tactics: 25×25 → 17×17 · each side root now feeds its own tunnel (mouths[].horn): cut it and nobody comes from there · the west gallery ramps up to the boss level, the centre stair is shorter but fights uphill · side rooms have two-cell doors with cover */
  const hungerPit = {
    id: 'hungerPit', name: 'ก้นเหมือง · ก้อนหิว', R: 8, biome: 'hills', noFlee: true, obj: { type: 'boss' },
    map: [
      'MMMMMMMMMMMMMMMMn',
      'M...MM22222MM...n',
      'M...M2222222M...n',
      'M.11M2222222M...n',
      'M.1222222222M.+.n',
      'M...MMM111MMM...n',
      'M..#mmm111mmm#..n',
      'M..##.......##..n',
      'M...+.......+...n',
      'M...+.......+...n',
      'M..##.p...p.##..n',
      'M..##..~~~..##..n',
      'n......~~~......n',
      'nnm#..+...+..#mnn',
      'nnnnmm.....mmnnnn',
      'nnnnnnm...mnnnnnn',
      'nnnnnnnnnnnnnnnnn'
    ],
    hero: { u: 0, v: 6 }, allies: [{ u: -1, v: 6 }, { u: 1, v: 6 }, { u: 0, v: 7 }],
    enemies: [
      { id: 'boss', kind: 'hunger', u: 0, v: -6, boss: true, hp: .75, atkMul: .85, range: 3, name: 'ก้อนหิว', ct: 28 },
      { id: 'rootW', kind: 'hungerRoot', u: -7, v: 1, hp: 1, name: 'ปมหิวตะวันตก' },
      { id: 'rootE', kind: 'hungerRoot', u: 6, v: -4, hp: 1, name: 'ปมหิวตะวันออก' },
      { id: 'rootC', kind: 'hungerRoot', u: 0, v: 3, hp: 1, name: 'ปมหิวกลางห้อง' },
      /* v98.1266 · TODO §47 3.10 / Story Rework §06 step 3: Mip, tied to the hunger by a black thread, stands in the room in the SHAPE of a blight beast. It cannot die (mystery · like the goat of the prologue): beat it to 1 HP — or finish the room — and the shape drops; Mip is SEPARATED, never killed. atkMul = it hits lightly. */
      { id: 'mipDark', kind: 'murk', artKind: 'mipDark', u: 0, v: -1, hp: .75, atkMul: .45, name: 'Mip (ติดรอยทมิฬ)', ct: 18, mystery: true },
      { id: 'm1', kind: 'murk', u: -6, v: 0, hp: 1, ct: 30, hold: 4 },
      { id: 'm2', kind: 'murk', u: 6, v: -1, hp: 1, ct: 22, hold: 4 }
    ],
    waves: { everyRounds: 4, first: 4, mouths: [{ u: -6, v: -7, horn: 'rootW' }, { u: 6, v: -7, horn: 'rootE' }], kind: 'murk', per: 1, cap: 1 },   // คลื่นแรกรอบที่ 4 แล้วทุก 4 รอบ · มีสัตว์ทมิฬในสนามไม่เกิน 3 ตัว
    rootHeal: 5,                // ปมหนึ่งจุดป้อนบอส +5 HP ต่อรอบ · v98.1457 เป้าผู้สร้าง 13 ธ.ค.: บอทเก่ง 100% · บอททั่วไป 47–68% ที่เลเวล 8–14 (เดิม hp 1.07 · heal 4 · wave cap 3 = 53–66% / 0–12%)
    rootShield: .5,             // ดาเมจที่บอสได้รับเหลือ 50% ตราบที่ยังมีปม
    talk: { reveal: [{ who: null, text: 'ร่างดำที่ยืนกลางห้องสะดุ้ง แล้วเปลือกของสัตว์ทมิฬก็หลุดออกเหมือนหนังที่ลอกเป็นแผ่น เส้นสีดำบาง ๆ ที่ลากจากปลอกคอไปหาก้อนหิวสั่นสะเทือนแต่ยังไม่ขาด — ข้างใน คือ Mip ตัวเล็ก ตาเงามืดแต่ยังกระดิกหูตามเสียงเรียกของคุณ' }, { who: 'mage', emo: 'worry', text: 'แสงสีฟ้าจาง ๆ ลอยมาข้างไหล่คุณ "เส้นนั่นยังผูกมันอยู่… ตัดมันตอนข้าอ่านวงจรให้ ไม่ใช่ตอนนี้ — เจ้าทำถูกแล้วที่ไม่ฆ่ามัน"' }, { who: null, text: 'Mip หลบไปหลังเสาหินแล้วหายเข้าเงามืด — ยังอยู่ในห้องนี้ แค่ไม่ใช่ศัตรูอีกแล้ว' }],
      soft: [{ who: null, text: 'ก่อนศึกจะจบ ร่างดำของสัตว์ทมิฬกลางห้องหลุดออกเอง ข้างในคือ Mip ตัวสั่น เส้นสีดำที่ผูกปลอกคอไว้กับก้อนหิวยังไม่ขาด แต่มันไม่ได้สู้อีกแล้ว' }],
      rounds: { 4: [{ who: 'darren', emo: 'worry', text: 'ได้ยินไหม — สัตว์ทมิฬไหลลงมาจากอุโมงค์เหนือ! อย่ายืนกลางที่โล่งให้มันขนาบ' }] },   /* v98.1021 · event at the first wave (round 4) */
      cut: [{ who: 'darren', emo:'happy', text: 'ปมขาดหมดแล้ว! มันเสียหลัก — ฟันเลย ตอนนี้แหละ!' }], half: [{ who: 'hero', emo: 'worry', text: 'มันยังไม่ล้ม… ยังมีแรงเหลือ!' }, { who: 'darren', emo: 'neutral', text: 'อย่าเผลอ ครึ่งหลังมันจะดิ้นแรงกว่าเดิม' }],
      win: [{ who: 'darren', emo: 'worry', text: 'มันหยุดแล้ว… แต่นี่แค่ตัดอาหารมันชั่วคราว อย่าเพิ่งคิดว่าจบ' }, { who: 'darren', emo: 'neutral', text: 'ข้าจะเขียนรายงานส่งขึ้นไปว่าเหมืองยังปลอดภัย … เหมือนทุกฉบับที่ผ่านมา ไม่มีใครอ่านอยู่แล้ว' }], lose: [{ who: 'darren', emo: 'worry', text: 'ถอยออกมา…! ไว้ค่อยกลับมาใหม่ตอนเตรียมพร้อมกว่านี้' }] },
    intro: [
      { who: null, text: 'ห้องกลางก้นเหมืองมืดและชื้น เส้นเลือดสีม่วงขดไปตามพื้นเข้าหาที่สูงด้านเหนือ — ก้อนหิวอยู่ตรงนั้น และมันมองลงมา' },
      { who: 'darren', text: 'สามจุดบนพื้นนั่น… ปมที่มันใช้กินกิเลสของคนข้างบน ถ้ายังอยู่ เจ้าฟันมันไม่เข้าหรอก — ตัดอาหารมันก่อน' },
      { who: 'darren', emo: 'worry', text: 'ตัวใหญ่ที่ยืนกลางห้อง… ดำกว่าตัวอื่น และมีเส้นอะไรบาง ๆ โยงไปหาก้อนหิว มันไม่ได้พุ่งใส่เจ้าก่อน — เจ้ารู้ใช่ไหมว่ามันคือใคร อย่าฟันให้แรงเกิน'}
    ],
    hints: [
      'ก้อนหิวเจ็บน้อยลงครึ่งหนึ่งตราบที่ปมหิวยังอยู่ และมันดูดเลือดคืนจากปมทุกรอบ — ตัดปมก่อนแล้วค่อยล้มมัน',
      'ปมหิวมี 3 จุด: ห้องข้างตะวันตก ปลายโถงตะวันออก และกลางห้อง (โคลนเลือด เดินช้า) — ตัดปมข้างไหน อุโมงค์ข้างนั้นก็เงียบ',
      'ทุก 4 รอบ สัตว์ทมิฬไหลมาจากอุโมงค์เหนือสองทาง — ยืนรับที่ช่องเข้าห้องข้างซึ่งมีเศษหินกำบัง อย่าให้ถูกขนาบกลางที่โล่ง',
      'ขึ้นหาก้อนหิวได้สองทาง: บันไดกลางใกล้สุดแต่ต้องตีจากที่ต่ำ · ทางลาดโถงตะวันตกพาขึ้นไปยืนระดับเดียวกับมัน'
    ]
  };

  /* ===================================================================================================
     ช่องเขาขบวนนักโทษ — ทางแยกสำคัญ (อีเวนต์ "ขบวนนักโทษ" ตอนสะกดรอยแล้วถูกจับได้): ผู้คุมซุ่มอยู่บนที่สูง มีแตรเรียกกำลังเสริม 2 ตัว
     ศัตรูได้เปรียบ: จำนวนเยอะ · หัวหน้ายึดที่สูง (ระดับ 2) · ทุก 3 รอบแตรเรียกโจรมาเสริมจากฝั่งตะวันออก (ไม่เกิน 4)
     คำตอบ (ต้องคิด): ตัดแตรก่อน (เสียงดังเรียกกำลังเสริมต่อไม่ได้) แล้วค่อยกดหัวหน้า · ใช้โขดหินกั้นทางเดี่ยวให้พวกมันมาทีละตัว · อย่าปีนที่สูงตอนยังโดนล้อม
     =================================================================================================== */
  /* v98.1554 · redrawn for tactics: 21×21 open canyon → 17×17 with THREE ways in, each with its own price
       ถนนกลาง   shortest · one-cell gate (0,−2) between two barricades · under the stone-thrower on the ledge
       ชะง่อนผาเหนือ  level 3 ledge above the road: takes the thrower and the north horn, comes down BEHIND the captain · narrow, a fall costs 15 HP
       ร่องน้ำใต้  long and muddy, out of the thrower's reach · the south horn · a side stair (2,0)–(2,1) opens behind the gate
     Guards keep their posts (`hold` = wakes when a foe is that near, or its `post` mates wake; `stay` = never leaves the spot) — the player picks the order of the fights, the horns are the clock. */
  const R7 = 8;
  const convoyPass = {
    id: 'convoyPass', name: 'ช่องเขาขบวนนักโทษ', R: R7, biome: 'hills', noFlee: true, obj: { type: 'boss' }, anchorKind: 'alarmHorn',
    map: [
      'MMMMMMMMMMMMMMMMM',
      'MMMMMMMMMMMMMMMMM',
      'MMMM333333333MMMM',   // v −6 · the ledge
      'MMM233333333322MM',
      'MM11MMMMMMMMM12MM',   // v −4 · stairs up (west) and down (east)
      'm....+..f.+..122M',
      '.............1222',   // v −2 · the road and its gate
      '......+.f+...122M',
      '....mmmmmm1m..11m',   // v  0 · the rock spine and the side stair
      '....mmmmmm1m.....',
      'm...+..~...mm....',
      'mm..m..~+.......m',   // v  3 · the gully
      'nmm...m+..+..mmmm',
      'nnmmmmmm...mmmnnn',
      'nnnnnnnmmmmmnnnnn',
      'nnnnnnnnnnnnnnnnn',
      'nnnnnnnnnnnnnnnnn'
    ],
    hero: { u: -6, v: -1 }, allies: [{ u: -7, v: -2 }, { u: -7, v: 0 }, { u: -6, v: 1 }],
    enemies: [
      { id: 'cap', kind: 'bandit', u: 7, v: -2, boss: true, hp: 3.4, name: 'ผู้คุมขบวน', ct: 26, hold: 4 },
      { id: 'horn1', kind: 'alarmHorn', u: 2, v: -6, hp: 1, name: 'แตรสัญญาณเหนือ' },
      { id: 'horn2', kind: 'alarmHorn', u: 3, v: 4, hp: 1, name: 'แตรสัญญาณใต้' },
      { id: 'g1', kind: 'bandit', u: 1, v: -2, hp: 1, name: 'ยามด่าน', ct: 28, hold: 3, post: 'gate' },
      { id: 'g2', kind: 'bandit', u: 2, v: -1, hp: 1, name: 'ยามด่าน', ct: 24, hold: 3, post: 'gate' },
      { id: 'ape', kind: 'rockApe', u: 0, v: -5, hp: 1, name: 'ลิงขว้างหินของผู้คุม', ct: 30, range: 4, stay: true },
      { id: 'g4', kind: 'bandit', u: 2, v: 3, hp: .9, name: 'ยามร่องน้ำ', ct: 26, hold: 4 },
      { id: 'g5', kind: 'wolf', u: -1, v: -2, hp: 1.2, name: 'หมาล่าของผู้คุม', ct: 32 }
    ],
    waves: { everyRounds: 3, first: 4, mouths: [{ u: 8, v: -2, horn: 'horn1' }, { u: 8, v: 1, horn: 'horn2' }], kind: 'bandit', per: 1, cap: 5, needAnchor: true, capBy: 'wave' }, waveHint: 'เสียงแตรดังจากฝั่งตะวันออก — รอบหน้าโจรจะมาเสริม',
    cutStun: false, cutSay: '📯 แตรเงียบแล้ว — กำลังเสริมเรียกไม่ได้อีก เหลือแต่หัวหน้ากับพวกที่อยู่ตรงนี้', cutLog: 'แตรสัญญาณถูกทำลาย — ไม่มีกำลังเสริมอีก',
    talk: { rounds: { 4: [{ who: 'helga', emo: 'worry', text: 'แตรดังแล้ว! พวกเสริมกำลังลงมาจากหน้าผาตะวันออก — ตัดแตรให้เร็วที่สุด' }] },   /* v98.1021 · event at the first horn call (round 4 since v98.1554) */
      cut: [{ who: 'helga', emo: 'happy', text: 'แตรเงียบแล้ว! ไม่มีใครมาเสริมอีก เหลือแค่พวกที่ยืนอยู่ตรงนี้' }], half: [{ who: 'hero', emo: 'angry', text: 'หัวหน้าเริ่มเสียกระบวนแล้ว — กดต่อ!' }],
      win: [{ who: 'helga', emo: 'worry', text: 'เปิดเกวียนเถอะ… คนข้างในต้องได้ออกมาสูดอากาศสักที' }, { who: 'helga', emo: 'neutral', text: 'ถ้าพวกเขาถาม บอกว่าผู้แสวงบุญรอรุ่งอรุณเปิดให้ … ไม่ใช่ทหาร ไม่ใช่สมาคม แค่คนที่รอเหมือนกัน' }], lose: [{ who: 'helga', emo: 'worry', text: 'ถอย! ถอยไปทางช่องเขาก่อน!' }] },
    intro: [
      { who: null, text: 'ช่องเขาแคบ ขบวนเกวียนเหล็กดำจอดอยู่บนเนินสูงฝั่งตะวันออก — ผู้คุมรู้ว่าคุณสะกดรอยมาและเตรียมซุ่มไว้แล้ว' },
      { who: 'helga', text: 'พวกเขามีแตรสองตัว เป่าทีเดียวคนที่เหลือจะมาหมด… ทำให้แตรเงียบก่อน' }
    ],
    hints: [
      'แตร 2 ตัวเรียกกำลังเสริมตัวละทางทุก 3 รอบ ทำลายตัวไหนทางนั้นก็เงียบ · ล้มผู้คุมขบวนได้เมื่อไรก็ชนะทันที — จะตัดแตรก่อน หรือบุกหัวหน้าก่อนแตรดัง เลือกได้',
      'ทางไปมี 3 ทาง: ถนนกลางสั้นสุดแต่ต้องผ่านด่านทีละคนใต้ลิงขว้างหิน · ชะง่อนผาเหนือได้ที่สูงและลงหลังหัวหน้า แต่ตกแล้วเจ็บ · ร่องน้ำใต้อ้อมและเป็นโคลน แต่ลิงขว้างไม่ถึง',
      'ยามเฝ้าอยู่กับที่จนกว่าคุณจะเข้าใกล้หรือตีพวกมัน — ล่อออกมาทีละกลุ่มได้ และผลักศัตรูตกหน้าผาหรือชนด่านไม้ได้',
      'เสียงแตรดังจากฝั่งตะวันออก — โจรกำลังมาเสริมจากหน้าผา'
    ]
  };

  /* ===================================================================================================
     ค่ายผู้อพยพ · ผู้ป่วยล้ม (อีเวนต์ "ผู้อพยพที่ป่วย"): รั้วไม้ล้อมค่าย มีช่องทางเข้า 4 ช่อง · ผู้ป่วยนอนกลางค่าย (ช่องป้องกัน) — สัตว์ทมิฬถูกอาการของเธอดึงมา
     ศัตรูได้เปรียบ: มาจากสามทิศ คลื่นละมากขึ้น (1 → 1 → 2 → 2 ต่อทาง) · ถ้ามีตัวไหนเหยียบช่องผู้ป่วยได้ = แพ้ · ต้องอยู่ครบ 8 รอบ
     คำตอบ (ต้องคิด): ใช้ตัวคนอุดช่องรั้ว (เหนือ ตะวันออก ใต้) ไม่ให้ไหลเข้าใน · ยืนที่ลังกำบังหลังช่อง · ฆ่าตัวที่มาก่อนคลื่นถัดไป · อย่าไล่ออกนอกรั้ว
     =================================================================================================== */
  const R7c = 10, campOps = [['.', -10, -10, 10, 10], ['f', -5, -5, 5, -5], ['f', -5, 5, 5, 5], ['f', -5, -5, -5, 5], ['f', 5, -5, 5, 5], ['.', 0, -5, 0, -5], ['.', 5, 0, 5, 0], ['.', 0, 5, 0, 5], ['.', -5, 0, -5, 0],
    ['t', -3, -3, -2, -3], ['t', 3, 3, 3, 3], ['+', 2, -3, 2, -3], ['+', -2, 3, -2, 3], ['+', 3, -2, 3, -2], ['+', -3, 2, -3, 2], ['+', 0, -2, 0, -2], ['+', 0, 2, 0, 2], ['~', -9, -9, -8, -8], ['~', 8, 8, 9, 9], ['#', -8, 4, -8, 4], ['#', 8, -4, 8, -4], ['#', -7, -7, -7, -7], ['#', 7, 7, 7, 7]];
  /* v98.1558 · redrawn for tactics: 21×21 → 15×15 · the four gaps differ (hill · wide with mud outside · one cell · the back) · four people can close the bed off completely, fewer have to hold the gaps */
  const campDefense = {
    id: 'campDefense', name: 'ค่ายผู้อพยพ · ผู้ป่วยล้ม', R: 7, biome: 'grass', noFlee: true, night: true, obj: { type: 'defend', turns: 8, cells: [{ u: 0, v: 0 }], leash: 6 },
    map: [
      '##...........##',
      '#......1......#',
      '...~..111..~...',
      '...ffff1ffff...',
      '...f...1...f...',
      '...ft.....tf...',
      '...f.k...k.f~~.',
      '...........+~~.',
      '...f.k...k..~~.',
      '...f......tf...',
      '...f...+...f...',
      '...fffff.fff...',
      '.......~~~.....',
      '#......~~.....#',
      '##...........##'
    ],
    hero: { u: -1, v: 0 }, allies: [{ u: 0, v: -2 }, { u: 1, v: 0 }, { u: 0, v: 2 }],
    enemies: [
      { id: 'm1', kind: 'murk', u: -6, v: -6, hp: 1, ct: 12 },
      { id: 'm2', kind: 'murk', u: 6, v: 6, hp: 1, ct: 12 }
    ],
    waves: { everyRounds: 2, first: 2, count: 5, mouths: [{ u: 0, v: -7 }, { u: 7, v: 0 }, { u: 0, v: 7 }], kind: 'murk', per: [1, 2, 2, 3, 3], cap: 9, capBy: 'wave' },
    waveHint: 'เสียงคำรามจากนอกรั้ว — คลื่นต่อไปกำลังมาจากสามทิศ',
    talk: { rounds: { 4: [{ who: 'irene', emo: 'worry', text: 'ลมหายใจเธอตื้นลงแล้ว… อย่าให้มันเข้ามาใกล้เตียงเด็ดขาด!' }], 7: [{ who: 'irene', emo: 'happy', text: 'อีกนิดเดียว! สีหน้าเธอดีขึ้นแล้ว ทนอีกหน่อย!' }] },
      win: [{ who: 'irene', emo: 'happy', text: 'เธอหายใจสม่ำเสมอแล้ว… ขอบคุณ ถ้าไม่มีพวกคุณ ข้าคงรักษาไม่ทัน' }, { who: 'irene', emo: 'neutral', text: 'ข้าจะไปล้างมือก่อน… มือสั่นมาตั้งแต่ชั่วโมงที่แล้ว เพิ่งรู้ตัวเดี๋ยวนี้เอง' }], lose: [{ who: 'irene', emo: 'worry', text: 'ไม่ทัน… เธอ—' }] },
    intro: [{face:'surprised', who: 'irene', text: 'ผู้ป่วยอยู่กลางค่าย — อย่าให้มันเหยียบถึงที่เธอนอน! รั้วมีช่องแค่สี่ช่อง ใช้ตัวคนอุดไว้' }],
    hints: [
      'ป้องกันเธอไว้ 8 รอบ — ถ้าสัตว์ทมิฬตัวไหนเหยียบช่องกลางค่ายได้ เท่ากับแพ้ (ผู้ป่วยอยู่ตรงกลางรั้ว)',
      'รั้วมี 4 ช่อง: เหนืออยู่บนเนิน ยืนสูงกว่าได้เปรียบ · ตะวันออกกว้างแต่มีโคลนขวางหน้า · ใต้แคบช่องเดียว · ตะวันตกไม่มีใครมาทางนั้นก่อน',
      'คนครบสี่ยืนล้อมเตียงได้มิดทุกด้าน · คนน้อยกว่านั้นให้ออกไปอุดช่องรั้ว จะได้มีเวลาก่อนมันถึงเตียง — อย่าไล่ออกนอกรั้ว'
    ]
  };

  /* ===================================================================================================
     คืนจันทร์ม่วง · เฝ้า Mip (อีเวนต์ "พิธีคืนจันทร์ม่วง"): แท่นหินกลางลาน Mip ขดอยู่บนแท่น (ช่องป้องกัน) ปลอกคอสั่นเป็นจังหวะ
     ศัตรูได้เปรียบ: มาสามทาง (ตะวันตก ตะวันออก เหนือ) · เสาหินกั้นให้ศัตรูไหลเข้าช่องแคบพร้อมกัน · ผู้เล่นมีทางถอยด้านใต้เท่านั้น
     คำตอบ (ต้องคิด): ปลอกคอ Mip ปล่อยแสงทุกรอบที่ 3 และ 6 ทำดาเมจศัตรูรอบแท่น (รัศมี 2) — ล่อให้ศัตรูเข้ามาใกล้แท่นก่อนถึงจังหวะ แล้วเก็บที่เหลือ
     =================================================================================================== */
  const R6 = 9;   /* v98.494 · ขยายจาก 6 → 9 (ลาน 19×19) */
  /* v98.1558 · redrawn for tactics: 19×19 → 15×15 · the altar stands on a level-2 terrace with one-cell stairs on four sides: hold the stair heads, or let them up and use the light · bigger waves to match */
  const moonGuard = {
    id: 'moonGuard', name: 'คืนจันทร์ม่วง · เฝ้า Mip', R: 7, biome: 'hills', noFlee: true, night: true, obj: { type: 'defend', turns: 7, cells: [{ u: 0, v: 0 }], leash: 5 },
    map: [
      '##...........##',
      '#......+......#',
      '....p.....p....',
      '....p..+..p....',
      '.......1.......',
      '.....p222p.....',
      '.~~..22222..~~.',
      '.~~.1222221.~~.',
      '.~~..22222..~~.',
      '.....p222p.....',
      '......+1+......',
      '....#.....#....',
      '...##..+..##...',
      '####.......####',
      '#####.....#####'
    ],
    hero: { u: 0, v: 1 }, allies: [{ u: -1, v: 1 }, { u: 1, v: 1 }, { u: 0, v: 2 }],
    enemies: [
      { id: 'm1', kind: 'murk', u: -7, v: -1, hp: 1, ct: 24 },
      { id: 'm2', kind: 'murk', u: 7, v: -1, hp: 1, ct: 26 }
    ],
    waves: { everyRounds: 2, first: 2, count: 3, mouths: [{ u: -7, v: -2 }, { u: 7, v: -2 }, { u: 0, v: -7 }], kind: 'murk', per: [2, 2, 3], cap: 10, capBy: 'wave' },
    pulses: [{ rounds: [3, 6], at: { u: 0, v: 0 }, radius: 2, dmg: 16, text: '✦ ปลอกคอของ Mip ส่องแสงม่วงเป็นวง', warn: 'ปลอกคอของ Mip สั่นแรงขึ้น — อีกรอบเดียวมันจะส่องแสงทำร้ายสิ่งที่อยู่ใกล้แท่น' }],
    waveHint: 'สัตว์ทมิฬกำลังมาอีกระลอกจากตะวันตก ตะวันออก และเหนือ',
    talk: { rounds: { 3: [{ who: 'helga', emo: 'worry', text: 'ได้ยินไหม… ประกายที่คอมันสั่นแรงขึ้นทุกที' }], 5: [{ who: 'helga', emo:'worry', text: 'อีกสองรอบ! พระจันทร์กำลังลง — อย่าให้ใครแตะแท่น!' }] },
      win: [{ who: 'helga', emo: 'happy', text: 'พระจันทร์ลงแล้ว… เจ้าตัวเล็กหลับไปแล้ว ปลอดภัยแล้ว' }, { who: 'helga', emo: 'happy', text: 'ข้าสวดมาทั้งคืนจนเสียงแหบ … ถ้าเทพยังหลับอยู่ คืนนี้ท่านคงได้ยินเสียงข้าบ้างแหละ' }], lose: [{ who: 'helga', emo: 'worry', text: 'ไม่…! เจ้าตัวเล็ก—' }] },
    intro: [{face:'surprised', who: 'helga', text: 'เสียงสวดหยุดแล้ว… เจ้าตัวเล็กสั่นอยู่บนแท่น — ปกป้องมันจนกว่าพระจันทร์จะลง' }],
    hints: [
      'ปกป้อง Mip บนแท่นกลางลานไว้ 7 รอบ — ถ้าสัตว์ทมิฬตัวไหนเหยียบแท่นได้ เท่ากับแพ้',
      'ปลอกคอของ Mip ส่องแสงทำดาเมจทั่วลานยกพื้น (รัศมี 2) ที่รอบ 3 และ 6 — จะปล่อยให้มันขึ้นมาก่อนถึงรอบนั้นแล้วเก็บด้วยแสงก็ได้',
      'ลานยกพื้นขึ้นได้ทางบันไดสี่ด้าน ด้านละช่อง — ยืนหัวบันไดตีลงได้แรงกว่า และผลักมันตกลานให้เจ็บได้',
      'ปลอกคอของ Mip สั่นแรงขึ้น — แสงใกล้มา'
    ]
  };

  /* ===================================================================================================
     ปากปล่องใต้ · มังกรดำจ้าววิญญาณ (Byrexael-Cean · v98.511 · docs/DRAGON-BYREXAEL-TH.md): สัตว์ปฐมกาลที่ตื่นเพราะตะกอนวิญญาณล้นปล่อง — ไม่ใช่ปีศาจ มันป้องกันถิ่น
     "ตัดแก่นตะกอนวิญญาณ" (เหมือนที่คนยุคเก่ารับมือสัตว์ระดับมหันตภัย: เบี่ยงทาง ผนึก ไม่ใช่รบประจัญบานล้วน ๆ): แก่น 3 จุดป้อนมังกร (มังกรเจ็บน้อยลงครึ่งหนึ่ง + ฟื้นเลือดทุกรอบ)
     ศัตรูได้เปรียบ: บอสอยู่ที่สูง (ระดับ 2) · ลมหายใจไฟดำ/เสียงคร่ำครวญ/หางฟาดทุก 3 รอบ (ประกาศก่อน 1 รอบ) · สัตว์ทมิฬไหลจากแก่นทุก 4 รอบ · ลาวาช้าขวางทาง
     คำตอบ: แยกทีมตัดแก่นสามจุด · อย่าปีนที่สูงตอนแก่นยังอยู่ · ใช้เสา/เศษหินบังลมหายใจ · ตัวบางอย่ายืนรวมกลุ่มตอนเสียงคร่ำครวญ (ใบ้)
     =================================================================================================== */
  const R11 = 11;
  /* v98.1558 · redrawn for tactics: 23×23 → 17×17 · the dragon sits in the MIDDLE of the crater: the outer rim is long but out of its breath (4), the inner ring is short and burns · each side core owns one rift */
  const dragonLair = {
    id: 'dragonLair', name: 'ปากปล่องใต้ · มังกรดำจ้าววิญญาณ', R: 8, biome: 'hills', noFlee: true, night: true, obj: { type: 'boss' }, anchorKind: 'soulCore', anchorName: 'แก่นตะกอนวิญญาณ', bossName: 'มังกร',
    map: [
      'MMMMMMMMMMMMMMMMn',
      'MMMM....+....MMMn',
      'MM..............n',
      'M...mm.....mm...n',
      'M..m...111...m..n',
      'M~~m..22222..m~~n',
      'M~~..m22222m..~~n',
      'M..m..22222..m..n',
      'M..+...111...+..n',
      'M...m.......m...n',
      'M...mm..+..mm...n',
      'MM....m...m....Mn',
      'nn..+.m...m.+..nn',
      'nnn...........nnn',
      'nnnnm.......mnnnn',
      'nnnnnnm...mnnnnnn',
      'nnnnnnnnnnnnnnnnn'
    ],
    hero: { u: 0, v: 6 }, allies: [{ u: -1, v: 6 }, { u: 1, v: 6 }, { u: 0, v: 7 }],
    enemies: [
      { id: 'boss', kind: 'byrexael', u: 0, v: -2, boss: true, hp: .7, range: 3, name: 'มังกรดำจ้าววิญญาณ', ct: 28 },
      { id: 'coreW', kind: 'soulCore', u: -7, v: -4, hp: 1, name: 'แก่นตะกอนตะวันตก' },
      { id: 'coreE', kind: 'soulCore', u: 7, v: -4, hp: 1, name: 'แก่นตะกอนตะวันออก' },
      { id: 'coreN', kind: 'soulCore', u: 0, v: -6, hp: 1, name: 'แก่นตะกอนหลังที่สูง' },
      { id: 'm1', kind: 'murk', u: -6, v: 1, hp: 1, ct: 30, hold: 4 },
      { id: 'm2', kind: 'murk', u: 6, v: 1, hp: 1, ct: 22, hold: 4 }
    ],
    waves: { everyRounds: 5, first: 5, mouths: [{ u: -5, v: -6, horn: 'coreW' }, { u: 5, v: -6, horn: 'coreE' }], kind: 'murk', per: 1, cap: 1 },
    waveLog: 'สัตว์ทมิฬหลุดออกมาจากรอยแตกข้างแก่นตะกอน',
    rootHeal: 6, rootShield: .35,   /* v98.1457 · เป้าผู้สร้าง 13 ธ.ค.: บอทเก่ง (ทำลายแก่นก่อน) ชนะ 99–100% · บอททั่วไป 23–47% ที่เลเวล 8–14 (tools/simulate-scene.cjs · เดิม hp 1.12 · heal 5 · shield .5 · wave cap 2 = 46–69% / 31–43%) */
    cutLog: 'แก่นตะกอนสลายหมด — มังกรหายใจสะดุดและทรุดลง!', cutSay: '✦ แก่นตะกอนสลายหมดแล้ว — มังกรสะดุ้งและทรุดตัวลง! ตอนนี้ฟันมันได้เต็มแรง',
    talk: { rounds: { 5: [{ who: 'mierris', emo: 'worry', text: 'ตะกอนหลุดออกมาจากรอยแตกอีกแล้ว — สัตว์ทมิฬ! อย่าให้มันต้อนเรารวมกลุ่ม' }] },   /* v98.1021 · event at the first murk wave (round 5) */
      cut: [{ who: 'mierris', emo: 'happy', text: 'แก่นสุดท้ายสลายแล้ว! มันสะดุ้ง — ตอนนี้ดาบของเจ้าเจ็บมันได้เต็มที่' }], half: [{ who: 'mierris', emo: 'worry', text: 'อย่าลืมว่ามันไม่ได้โกรธเจ้า… มันแค่เจ็บ จบเร็วที่สุดคือเมตตาที่สุด' }],
      win: [{ who: 'mierris', emo: 'worry', text: 'มันหลับตาแล้ว… ตะกอนที่กดมันไว้หายไปแล้ว ขอบคุณที่ไม่ปล่อยให้มันทุกข์ไปมากกว่านี้' }], lose: [{ who: 'mierris', emo: 'worry', text: 'ถอยจากปล่อง…! มันยังไม่ยอมเรา' }] },
    intro: [
      { who: null, text: 'ปากปล่องทางใต้ร้อนจนอากาศสั่น บนเนินหินดำที่สูงกว่าพื้นปล่องมีบางอย่างขดอยู่ — เกล็ดเงาเหมือนแก้วภูเขาไฟ รอยแตกเรืองส้มวิ่งไปตามหลังที่ยกขึ้นลงช้า ๆ มันเก่ากว่าอาณาจักรทุกแห่ง และมันตื่นแล้ว' },
      { who: 'mierris', text: 'มันไม่ได้โกรธเจ้า… มันหวงถิ่นของมัน และตะกอนที่ล้นอยู่รอบปล่องกำลังกดมันอยู่ — ตัดแก่นทั้งสามก่อน ไม่งั้นดาบเจ้าก็แค่ทำให้มันเจ็บ' }
    ],
    hints: [
      'มังกรแทบไม่เจ็บและฟื้นเลือดทุกรอบตราบที่แก่นตะกอนวิญญาณยังอยู่ — ตัดแก่นให้หมดก่อนแล้วค่อยล้มมัน',
      'มังกรอยู่กลางปล่อง แก่นอยู่รอบนอก 3 จุด: ตะวันตก ตะวันออก และหลังที่สูง — เดินชิดขอบปล่องไกลกว่าแต่พ้นลมหายใจไฟ (ระยะ 4) ตัดผ่านวงในใกล้กว่าแต่โดนเผา',
      'สัตว์ทมิฬหลุดจากรอยแตกข้างแก่นตะวันตกและตะวันออกทุก 5 รอบ — ตัดแก่นข้างไหน รอยแตกข้างนั้นก็เงียบ',
      'อย่าขึ้นที่สูงของมังกรตอนแก่นยังอยู่ · เสียงคร่ำครวญทำให้ใช้เวทไม่ได้ ถือไพ่ธรรมดาเผื่อไว้'
    ]
  };

  /* ===================================================================================================
     ถนนกลางเมือง · จับแพะของปิ๊บ (เควสบทนำ): ฉากตายตัวแทนลานน้ำพุ — ลานหินปูในเมือง บ้าน 3 หลังเรียงหลังสนาม แผงตลาด ถังไม้ ลังกระสอบ โคม ม้านั่ง
     ไม่มีกติกาพิเศษ: ล้างแพะ 2 ตัวก็ชนะ (ตัวเอกกับน้องสู้ไม่ตาย) · ม้านั่ง/กล่องดอกไม้ = ที่กำบัง
     =================================================================================================== */
  const RG = 6;
  const goatStreet = {
    id: 'goatStreet', name: 'ลานกลางเมืองเฟิร์นเวล', R: RG, biome: 'grass', poi: 'town', noFlee: true, obj: { type: 'rout' },
    map: makeGrid(RG, [
      ['.', -5, -5, 5, 5],
      ['x', -5, -5, 5, -5], ['F', 0, -5, 0, -5], ['L', -2, -5, -2, -5], ['L', 2, -5, 2, -5], ['S', -4, -6, -4, -6], ['T', 3, -6, 3, -6], ['w', 0, 0, 0, 0],     // v98.619 · ลานกลางเมืองแบบสมมติ ไม่มีตึก (เบากว่า): แถวกล่องดอกไม้/โคมหลังสนาม + บ่อน้ำกลางลาน
      ['S', -6, -4, -6, -4], ['r', -5, -2, -5, -2], ['T', -6, -1, -6, -1], ['k', -5, 2, -5, 2], ['V', -6, 3, -6, 3],   // แผงตลาดฝั่งตะวันตก
      ['r', 5, -4, 5, -4], ['T', 5, -3, 5, -3], ['c', 5, 0, 5, 0], ['S', 5, 1, 5, 1], ['y', 5, 4, 5, 4],                                    // ฝั่งตะวันออก
      ['L', -3, -3, -3, -3], ['L', 3, -3, 3, -3], ['L', -3, 3, -3, 3], ['L', 3, 3, 3, 3],         // โคมริมถนน
      ['B', -2, 1, -2, 1], ['B', 2, 1, 2, 1], ['F', -1, -4, -1, -4], ['F', 1, -4, 1, -4], ['F', 0, 2, 0, 2], ['k', 3, -1, 3, -1], ['z', -3, -1, -3, -1]
    ], 'x'),
    hero: { u: 0, v: 4 }, allies: [{ u: -1, v: 4 }, { u: 1, v: 4 }, { u: 0, v: 3 }],
    enemies: [
      { id: 'g1', kind: 'goat', u: -2, v: -2, hp: .625, name: 'แพะของปิ๊บ', ct: 24 },
      { id: 'g2', kind: 'goat', u: 2, v: -1, hp: .625, name: 'แพะของปิ๊บ', ct: 28 },
      { id: 'g3', kind: 'goat', u: 0, v: -3, hp: .8, name: 'แพะแปลกตา', ct: 20, mystery: true }   /* v98.573 · Mip in a goat's shape: it cannot die — when beaten it drops the shape and runs (js/town-battle.js · mysteryCheck) */
    ],
    hints: [],
    talk: {
      start: [{ who: null, text: 'ลานกลางเมืองเฟิร์นเวลวุ่นวายเพราะแพะสองตัวของปิ๊บ — แต่ท่ามกลางพวกมัน มีแพะอีกตัวยืนนิ่งอยู่ ขนขาวผิดปกติ และมองมาทางคุณไม่วางตา' }, { who: 'hero', emo: 'worry', text: 'แพะของปิ๊บมีแค่สองตัวไม่ใช่เหรอ… แล้วตัวนั้นมาจากไหน?' }],
      reveal: [{ who: null, text: 'แพะตัวที่สามทรุดลง — แล้วร่างของมันก็ไหวเหมือนผิวน้ำ ขนขาวหดเป็นสีน้ำตาลอ่อน เหลือสัตว์ตัวเล็กหน้าตาเหมือนจิ้งจอก' }, { who: 'hero', emo: 'worry', text: 'นั่นมัน… ไม่ใช่แพะ!?' }, { who: 'mip', emo: 'worry', name: '???', text: 'กี๊…!' }, { who: null, text: 'มันสะบัดหัวมองคุณแวบหนึ่ง มีประกายสีฟ้าวาบที่คอ แล้ววิ่งหายไปทางปลายถนน' }, { who: 'hero', emo:'worry', text: 'เดี๋ยว! … ไปแล้วเหรอ เอาเถอะ — แพะของปิ๊บยังเหลืออีก!' }],
      soft: [{ who: null, text: 'แพะตัวที่สามสะดุ้ง แล้วร่างของมันก็ไหวเหมือนผิวน้ำ — สัตว์ตัวเล็กสีน้ำตาลอ่อนมองคุณแวบหนึ่ง' }, { who: 'mip', emo: 'worry', name: '???', text: 'กี๊…!' }, { who: 'hero', emo: 'worry', text: 'ตัวอะไรกันนั่น…' }, { who: null, text: 'มันสะบัดหัวมองคุณแวบหนึ่ง มีประกายสีฟ้าวาบที่คอ แล้ววิ่งหายไปทางปลายถนน' }],
      win: [{ who: 'hero', emo: 'happy', text: 'ครบแล้ว! เอาแพะกลับไปคืนปิ๊บ… ส่วนตัวที่สามนั่น ไม่รู้จะเล่าให้ใครฟังดี' }, { who: 'sib', emo: 'happy', text: 'เล่าให้ปิ๊บฟังสิ เดี๋ยวพรุ่งนี้มันจะกลายเป็นแพะสามหัวพ่นไฟ' }]
    }
  };
  /* ===================================================================================================
     v98.1335 · TODO §48.13 "ฉากศึกตายตัวของเควส" — the two fights inside main-quest steps (js/main-quests.js) get a fixed field instead of a random one.
     No new story: who and what are the step's own (wild animals around the old hut at Thornwatch's forest edge · blighted wolves at the foot of Mirnul's wall).
     No talk lines — only tactical hints (UI text).
     กระท่อมเก่าชายป่า (ขั้น "ร่องรอยสำนักชายป่า"): ซากเสากระท่อมกลางลาน · เศษหินในกระท่อมเป็นที่กำบัง · ฝูงสัตว์ป่าออกจากชายป่าสองทาง
     คำตอบ: เข้าไปยืนในซากกระท่อม ให้เสาบังด้านข้าง · อย่าแยกกันไกล หมาป่าเร็ว
     =================================================================================================== */
  const RH = 8;
  /* v98.1558 · redrawn for tactics: 17×17 → 15×15 · shelter in the ruin (safe, slow) or the knoll behind it (fast, open) · a muddy creek slows whoever crosses */
  const ruinHut = {
    id: 'ruinHut', name: 'กระท่อมเก่าชายป่า', R: 7, biome: 'forest', obj: { type: 'rout' },
    map: [
      '###..........##',
      '##............#',
      '#.......1222..#',
      '#..pp+pp122....',
      '...p...p.11....',
      '...p...p...~...',
      '...p...p...~~..',
      '...pp+pp....~~.',
      '............~~.',
      '..+...+....~~..',
      '#..........~...',
      '##............#',
      '###..........##',
      '####........###',
      '#####......####'
    ],                                                               // โคลน · เนินหลังกระท่อม
    hero: { u: -2, v: 5 }, allies: [{ u: -3, v: 5 }, { u: -1, v: 5 }, { u: -2, v: 6 }],
    enemies: [
      { id: 'w1', kind: 'wolf', u: -4, v: -6, hp: 1.85, ct: 18 },
      { id: 'w2', kind: 'wolf', u: 5, v: -5, hp: 1.85, ct: 20 },
      { id: 'w3', kind: 'wolf', u: 0, v: -6, hp: 1.85, ct: 22 }
    ],   /* hp ×1.85 = the random quest fight's (1.4 + danger .55 × .8) — a scene field gets mult 1 in world-map battle() */
    hints: [
      'สัตว์ป่ารอบกระท่อมเก่า — ล้มให้หมด',
      'ในซากกระท่อมมีกำแพงบังด้านข้าง เข้าไปยืนรับแล้วมันจะมาได้ทีละตัว · เนินด้านหลังตีลงได้แรงขึ้นและจบเร็วกว่า แต่โดนล้อมได้',
      'หมาป่าวิ่งเร็ว — ลำธารโคลนทางตะวันออกถ่วงมันได้ · อย่าแยกทีมไกลกัน'
    ]
  };
  /* เชิงกำแพงด่าน (ขั้น "บนกำแพงด่าน"): แนวเครื่องกีดขวางหน้ากำแพงมีช่องประตูช่องเดียว · หุบเขาด้านเหนือเป็นโคลน · สัตว์ทมิฬวิ่งลงมาจากหุบ
     คำตอบ: ยืนอุดช่องประตูให้มันเข้ามาทีละตัว · ใช้ที่กำบังหลังแนว */
  const RW = 9;
  /* v98.1558 · redrawn for tactics: 19×19 → 15×15 · gate in the middle, sally port in the east, two level-2 parapets reached only from behind */
  const wallFront = {
    id: 'wallFront', name: 'เชิงกำแพงด่าน', R: 7, biome: 'hills', obj: { type: 'rout' },
    map: [
      'MMM...MMM...MMn',
      'MM....MMM....Mn',
      'M......m......n',
      '...~~.....~....',
      '..~~~....~~~...',
      '...~~..+..~~...',
      '..+.........+..',
      '...............',
      'ffffff...ff.fff',
      '2222......1.222',
      '2222.+...+..222',
      '221..........12',
      '..1....+.....1.',
      '...............',
      'nnnnnnnnnnnnnnn'
    ],   // หุบเขา: โคลน · หิน
    hero: { u: 0, v: 4 }, allies: [{ u: -1, v: 4 }, { u: 1, v: 4 }, { u: 0, v: 5 }],
    enemies: [
      { id: 'b1', kind: 'blightWolf', u: -4, v: -6, hp: 1.95, ct: 16 },
      { id: 'b2', kind: 'blightWolf', u: 4, v: -6, hp: 1.95, ct: 18 },
      { id: 'b3', kind: 'blightWolf', u: 2, v: -5, hp: 1.95, ct: 20 }
    ],   /* ×1.95 = 1.4 + danger .7 × .8 */
    hints: [
      'สัตว์ทมิฬวิ่งลงมาจากหุบเขา — ล้มให้หมด',
      'แนวเครื่องกีดขวางมีช่องใหญ่กลางแนวกับประตูเล็กฝั่งตะวันออก — อุดช่องใหญ่ให้มันเข้ามาทีละตัว หรือออกประตูเล็กไปตีขนาบให้จบเร็ว',
      'เชิงเทินสองข้างสูงสองระดับ ขึ้นได้ทางบันไดด้านหลังเท่านั้น ยิงหรือตีลงได้แรงขึ้น'
    ]
  };
  /* v98.1813 · the war job at the pass (js/war-front.js): the same slope, the gap three cells wide is the only way in on foot for most; the sally port in the east lets a team out to their flank — and a soldier in.
     hold: 2 = a foe has to stand in the gap two whole rounds before the line is lost · brace: the lead with guard up beside that foe starts the count again · habits: the soldiers keep their habit (front shield) though the scene has rules */
  const wallGap = {
    id: 'wallGap', name: 'ช่องกำแพงเหนือ', R: 7, biome: 'hills', noFlee: true, obj: { type: 'defend', turns: 6, hold: 2, brace: true, habits: true, cells: [{ u: 0, v: 1 }, { u: -1, v: 1 }, { u: 1, v: 1 }], leash: 5, text: 'กันช่องกำแพง (ช่องสีทอง) ไว้ 6 รอบ อย่าให้ศัตรูยืนในช่องครบ 2 รอบ' },
    map: wallFront.map,
    hero: { u: 0, v: 2 }, allies: [{ u: -1, v: 2 }, { u: 1, v: 2 }, { u: 0, v: 3 }],
    enemies: [
      { id: 'n1', kind: 'nulethSoldier', u: -2, v: -5, hp: 1.5, ct: 20 },
      { id: 'n2', kind: 'nulethSoldier', u: 1, v: -5, hp: 1.5, ct: 22 }
    ],
    waves: { everyRounds: 2, first: 2, count: 2, mouths: [{ u: -3, v: -6 }, { u: 2, v: -5 }], kind: 'nulethSoldier', per: [1, 1], cap: 8, capBy: 'wave', as: { hpMul: 1.5 } },
    waveHint: 'เสียงแตรดังมาจากหุบเขา ทหารนูเลทกำลังมาอีกระลอก', waveLog: 'ทหารนูเลทลงมาจากหุบเขา', waveSay: 'ทหารนูเลทมาเพิ่ม!',
    hints: [
      'กันช่องกำแพงไว้ 6 รอบ ศัตรูมา 3 ระลอก ถ้ามีใครเข้ามายืนในช่อง ต้องล้มหรือผลักมันออกก่อนครบ 2 รอบ ถ้าตัวเอกตั้งป้องกันยืนติดมันไว้ เวลาจะเริ่มนับใหม่',
      'ทหารนูเลทยกโล่รับด้านหน้า ตีข้างหรือหลังแรงกว่า · ประตูเล็กฝั่งตะวันออกออกไปตีขนาบได้ แต่ระวังช่องว่างไม่มีคนเฝ้า',
      'เชิงเทินสองข้างสูงสองระดับ ขึ้นได้ทางบันไดด้านหลัง ยิงลงมาได้แรงขึ้น'
    ]
  };
  /* ===================================================================================================
     v98.1362 · TODO §42 B5 — the last two fights that still ran on the village page (village-town.html?battle=1) now have FIXED fields on battle-field.html, like every other fight:
       • festivalRaid = the festival night raid of the prologue (bandits + wolves on the village square) — the same square as goatStreet, different fight (not "imm": the hero can fall; may retreat)
       • trainingYard = the scarecrow yard (dummies that never fight back) — a small walled yard with hay, benches (cover) and lamps; may retreat any time
     =================================================================================================== */
  /* v98.1558 · redrawn for tactics: own map now (was the goat square) · the festival stage (level 2, one way up at a time) or the stall alley; charging the open square is the losing plan */
  const festivalRaid = {
    id: 'festivalRaid', name: 'คืนเทศกาล · โจรป่าบุก', R: 6, biome: 'grass', poi: 'town', night: true, obj: { type: 'rout' },
    map: [
      'xxxxxxxxxxxxx',
      'xx.x..F..x.xx',
      'x...........x',
      'xS..k...r...x',
      'x....B......x',
      'xk.x...w..11x',
      'x..........2x',
      'xr.z..F..122x',
      'x.........22x',
      'xk.....B..12x',
      'x..L.....L..x',
      'x...........x',
      'xxxxxxxxxxxxx'
    ],
    hero: { u: -1, v: 4 }, allies: [{ u: -2, v: 4 }, { u: 0, v: 4 }, { u: -1, v: 5 }],
    enemies: [
      { id: 'b1', kind: 'bandit', u: -2, v: -4, hp: 1.2, ct: 22 },
      { id: 'w1', kind: 'wolf', u: 0, v: -4, hp: 1.1, ct: 18 },
      { id: 'b2', kind: 'bandit', u: 4, v: -4, hp: 1.2, ct: 26 },
      { id: 'w2', kind: 'wolf', u: 2, v: -4, hp: 1.1, ct: 20 }
    ],
    hints: [
      'โจรกับหมาป่ามาจากด้านเหนือของลาน — อย่าวิ่งสวนเข้าไปกลางลาน รอให้มันเข้ามาหาทีละตัว',
      'เวทีเทศกาลฝั่งตะวันออกเป็นที่สูง ตีลงได้แรงขึ้น · ซอกแผงฝั่งตะวันตกบังด้านข้างให้'
    ]
  };
  const RT = 5;
  /* v98.1558 · redrawn for tactics: three stations — push into a fence · height · push off a ledge */
  const trainingYard = {
    id: 'trainingYard', name: 'ลานฝึกหุ่นฟาง', R: 5, biome: 'grass', poi: 'town', obj: { type: 'rout' },
    map: [
      'xxxxxxxxxxx',
      'xfffffffffx',
      'xf....y22fx',
      'xf.....12fx',
      'xf...f.1.fx',
      'xf...f...fx',
      'xf.B...y.fx',
      'xf.......fx',
      'xf.L...L.fx',
      'xx.......xx',
      'xxxxxxxxxxx'
    ],
    hero: { u: 0, v: 3 }, allies: [{ u: -1, v: 3 }, { u: 1, v: 3 }, { u: 0, v: 4 }],
    enemies: [
      { id: 'd1', kind: 'dummy', u: -1, v: -1, hp: 1, ct: 30 },
      { id: 'd2', kind: 'dummy', u: 3, v: -2, hp: 1, ct: 30 },
      { id: 'd3', kind: 'dummy', u: 2, v: 0, hp: 1, ct: 30 }
    ],
    hints: [
      'ลานฝึก 3 ฐาน: หุ่นกลางลาน ลองผลักให้ชนรั้ว · หุ่นหน้าขั้นบันได ลองตีจากที่สูงลงมา · หุ่นบนแท่น ขึ้นไปผลักให้ตกลงมา',
      'ออกจากลานเมื่อไรก็ได้ หุ่นไม่ตีกลับ'
    ]
  };
  /* ===================================================================================================
     โถงรากไม้ · เจ้าไม้เฒ่าป่าตะวันออก (อุโมงค์เหมืองเก่าหลังธอร์นวอตช์ · เฟส 1 · แบบที่ผู้สร้างอนุมัติ 23 ธ.ค. 2026) — ด่านจบของเควสชุดทะเลสาบ (js/side-quests.js lake)
     "ภูเขาหนัก": รากพยุงเพดานอยู่ 4 เส้น · รากขาด = ช่องรอบราก 3×3 ขึ้นเตือน แล้วเพดานถล่มต้นรอบถัดไป โดนทุกฝ่าย
     ชนะได้สองทาง: โค่น (HP หมด · รากคู่หน้าอยู่ใต้เพดานเดียวกับลำต้น ตัดแล้วเพดานลงใส่มันเอง) หรือ ค้ำแทนราก (ยืนที่จุดค้ำข้ามรอบ ครบ 3 จุด ต้นไม้จะคลายราก)
     รากฟาด: ทุกต้นรอบประกาศแนวหนึ่งแถว แล้วฟาดต้นรอบถัดไป · ไม้ค้ำที่อยู่ในแนวรับแรงได้ sc.shore.wood ครั้ง
     =================================================================================================== */
  const rootHall = {
    id: 'rootHall', name: 'โถงรากไม้ · เจ้าไม้เฒ่า', R: 7, biome: 'hills', poi: 'mine', noFlee: true, obj: { type: 'boss', text: 'โค่นเจ้าไม้เฒ่า หรือตั้งไม้ค้ำแทนราก 3 จุด' }, bossName: 'เจ้าไม้เฒ่า', cutText: false,
    map: [
      'nnnnnnnnnnnnnnn',
      'nMMMMMMMMMMMMMn',
      'nMMm......mMMMn',
      'nMm........mMMn',
      'nM..+...+...mMn',
      'nM....mm.....Mn',
      'nM....m.....mMn',
      'nM...........Mn',
      'nM...........Mn',
      'nM..+.~~.....Mn',
      'nM...~~~+...mMn',
      'nMm...~....mMMn',
      'nMMm......mMMMn',
      'nMMMMMMMMMMMMMn',
      'nnnnnnnnnnnnnnn'
    ],
    hero: { u: -4, v: 0 }, allies: [{ u: -4, v: -1 }, { u: -4, v: 1 }, { u: -5, v: 0 }],
    enemies: [
      { id: 'boss', kind: 'treant', u: 4, v: 0, fp: 2, boss: true, hp: 1, range: 2, name: 'เจ้าไม้เฒ่าป่าตะวันออก', ct: 20 },
      { id: 'rootA', kind: 'oldRoot', u: 4, v: -1, hp: 1, name: 'รากค้ำหน้าลำต้น (เหนือ)' },
      { id: 'rootB', kind: 'oldRoot', u: 4, v: 2, hp: 1, name: 'รากค้ำหน้าลำต้น (ใต้)' },
      { id: 'rootN', kind: 'oldRoot', u: 1, v: -4, hp: 1, name: 'รากค้ำผนังเหนือ' },
      { id: 'rootS', kind: 'oldRoot', u: 1, v: 4, hp: 1, name: 'รากค้ำผนังใต้' },
      { id: 's1', kind: 'sporeCap', u: 1, v: 0, hp: 1, ct: 30 }
    ],
    shore: { kind: 'oldRoot', spots: [{ u: -1, v: -4 }, { u: 2, v: 0 }, { u: -1, v: 4 }], wood: 2, lash: .9, fall: 1.5, cut: .10, crush: .22 },
    waves: { everyRounds: 3, first: 3, mouths: [{ u: 3, v: -4 }, { u: 3, v: 4 }], kind: 'sporeCap', per: 1, cap: 3 },
    waveLog: 'เห็ดพิษเดินงอกขึ้นจากรากเก่า', waveSay: 'เห็ดพิษเดินงอกขึ้นมา!',
    intro: [{ who: null, text: 'รากไม้หนาเท่าลำตัวคนแทงทะลุหินลงมาเต็มโถง ลมจากป่าอีกฟากลอดเข้ามาทางช่องแคบหลังลำต้น รากพวกนี้ขวางทางอยู่ แต่ก็เป็นสิ่งเดียวที่ยังรับน้ำหนักเพดานไว้' }],
    hints: [
      'ชนะได้สองทาง: โค่นเจ้าไม้เฒ่า หรือตั้งไม้ค้ำแทนรากให้ครบ 3 จุด (ช่องสีฟ้า) แล้วมันจะคลายรากเอง',
      'ตั้งไม้ค้ำ: ให้ตัวเอกหรือเพื่อนยืนบนช่องสีฟ้าจนขึ้นรอบใหม่ · รากฟาดโดนไม้ค้ำได้ ไม้ 1 ต้นรับได้ 2 ครั้ง',
      'รากฟาด: ช่องสีส้มคือแนวที่จะโดนตอนขึ้นรอบใหม่ ออกจากแนวก่อนจบตา',
      'รากค้ำขาดเมื่อไร ช่องสีแดงรอบรากจะถล่มตอนขึ้นรอบใหม่ โดนทั้งเราและมัน · รากสองเส้นหน้าลำต้นอยู่ใต้เพดานเดียวกับเจ้าไม้เฒ่า'
    ]
  };

  /* ===================================================================================================
     v98.1587 · Thornwatch's side quests (js/side-quests.js · docs: Phase 1, approved 23 Dec 2026) — the old mine's ROOF rule without a boss (shore.roof):
       a timber holds the 3×3 round it · broken → red warning → falls at the start of the next round on both sides · rubble stays as cover
       kobolds knock at the timber you stand by · mouthProp: a spot cracks every other round, and whoever stands on it props it in time
     =================================================================================================== */
  const shedSiege = {
    id: 'shedSiege', name: 'เพิงหน้าปากอุโมงค์', R: 7, biome: 'forest', obj: { type: 'defend', turns: 7, cells: [{ u: 0, v: -2 }], leash: 5, text: 'กันช่างสำรวจในเพิง (ช่องสีทอง) ไว้ 7 เทิร์น หรือล้มโคโบลด์ให้หมด' },
    map: [
      '###..........##',
      '##............#',
      '#.............#',
      '....~.........#',
      '....~ppppp.....',
      '....~p...p.....',
      '.....p...+.....',
      '.....pp.pp.....',
      '...............',
      '..+.........+..',
      '...............',
      '......+........',
      '#.............#',
      '##...........##',
      '####.......####'
    ],
    hero: { u: -1, v: 3 }, allies: [{ u: 0, v: 3 }, { u: 1, v: 3 }, { u: 0, v: 4 }],
    enemies: [
      { id: 'k1', kind: 'kobold', u: 6, v: -5, hp: 1.5, ct: 14 },
      { id: 'k2', kind: 'kobold', u: 7, v: -1, hp: 1.5, ct: 10 },
      { id: 'k3', kind: 'kobold', u: 6, v: 2, hp: 1.5, ct: 14 },
      { id: 'k4', kind: 'kobold', u: -6, v: -4, hp: 1.5, ct: 8 }
    ],
    intro: [{ who: null, text: 'หินถล่มปิดปากอุโมงค์จนมิด ข้างกันมีเพิงไม้หลังหนึ่ง คนข้างในเอาไหล่ดันประตูไว้ โคโบลด์สี่ตัวเดินวนอยู่รอบเพิง' }],
    hints: [
      'กันโคโบลด์ไม่ให้เหยียบช่องสีทองในเพิง 7 เทิร์น หรือล้มมันให้หมดก่อนก็ได้',
      'เพิงมีทางเข้าสองทาง คือประตูทางใต้ (ช่องเดียว) และผนังพังทางตะวันออก · ยืนอุดสองช่องนี้ไว้ได้ก็ปลอดภัย',
      'คนยิงไกลยืนในเพิงแล้วยิงข้ามคนอุดประตูได้'
    ]
  };
  const mouthProp = {
    id: 'mouthProp', name: 'ค้ำปากอุโมงค์', R: 7, biome: 'hills', poi: 'mine', obj: { type: 'defend', turns: 99, cells: [{ u: 5, v: 0 }], leash: 7, text: 'ตั้งไม้ค้ำให้ครบ 4 ต้น (ช่องสีฟ้า) และกันช่างสำรวจไว้ (ช่องสีทอง)' },
    map: [
      'nnnnnnnnnnnnnnn',
      'nMMMMMMMMMMMMMn',
      '...mMMMMMMMMMMn',
      '.....m.....mMMn',
      '............mMn',
      '.............Mn',
      '....+........Mn',
      '.............Mn',
      '....+........Mn',
      '.............Mn',
      '............mMn',
      '.....m.....mMMn',
      '...mMMMMMMMMMMn',
      'nMMMMMMMMMMMMMn',
      'nnnnnnnnnnnnnnn'
    ],
    hero: { u: 1, v: 0 }, allies: [{ u: 2, v: -1 }, { u: 2, v: 1 }, { u: 3, v: 0 }],
    enemies: [
      { id: 'k1', kind: 'kobold', u: -7, v: -2, hp: .9, ct: 10 },
      { id: 'k2', kind: 'kobold', u: -7, v: 2, hp: .9, ct: 10 },
      { id: 'b1', kind: 'bat', u: -7, v: 0, hp: .9, ct: 4 }
    ],
    shore: { roof: true, all: true, spots: [{ u: -1, v: -3 }, { u: -1, v: 3 }, { u: 3, v: -3 }, { u: 3, v: 3 }], wood: 1, fall: 16, crush: .5, crack: 3, smash: ['kobold'] },
    waves: { everyRounds: 3, first: 3, count: 2, mouths: [{ u: -7, v: -1 }, { u: -7, v: 1 }], kind: 'kobold', per: 1, cap: 5 },
    waveLog: 'โคโบลด์ได้ยินเสียงตอกไม้ จึงวิ่งมาดู', waveSay: 'โคโบลด์มาเพิ่ม!', waveHint: 'มีเสียงเท้าดังเข้ามาใกล้',
    intro: [{ who: null, text: 'หินก้อนใหญ่ถูกงัดออกไปแล้ว เหลือเพดานปากอุโมงค์ที่ร้าวเป็นทาง ช่างสำรวจคุกเข่ากางแผนที่อยู่กลางปากทาง คอยบอกว่าไม้ต้นไหนต้องตั้งตรงไหน' }],
    hints: [
      'ตั้งไม้ค้ำให้ครบ 4 ต้น: ให้ตัวเอกหรือเพื่อนยืนบนช่องสีฟ้าจนขึ้นรอบใหม่',
      'ช่องสีแดงคือเพดานที่จะถล่มตอนขึ้นรอบใหม่ โดนทั้งเราและศัตรู · ถ้ามีคนยืนบนช่องสีฟ้ากลางวงนั้นทัน เพดานจะไม่ถล่ม',
      'โคโบลด์ที่ยืนติดไม้ค้ำจะทุบไม้ อย่าปล่อยให้มันอยู่ใกล้ไม้ที่ตั้งแล้ว',
      'ถ้าศัตรูเหยียบช่องสีทองที่ช่างสำรวจอยู่ เท่ากับแพ้'
    ]
  };
  const mouthPropHard = { ...mouthProp, id: 'mouthPropHard', shore: { ...mouthProp.shore, wood: 2 }, hints: [...mouthProp.hints, 'ไม้เนื้อแข็งที่ตัดมาทนได้ 2 ครั้ง'] };
  const railHall = {
    id: 'railHall', name: 'โถงรางเก่า', R: 7, biome: 'hills', poi: 'mine', obj: { type: 'rout' },
    map: [
      'nnnnnnnnnnnnnnn',
      'nMMMMMMMMMMMMMn',
      'nMMm.....mMMMMn',
      'nMm.......k.mMn',
      'nM..........mMn',
      'nM...mm......Mn',
      'nM...m.......Mn',
      'nM...........Mn',
      'nM...........Mn',
      'nM...m.......Mn',
      'nM...mm.+....Mn',
      'nM.........+mMn',
      'nMm.......mMMMn',
      'nMMMMMMMMMMMMMn',
      'nnnnnnnnnnnnnnn'
    ],
    hero: { u: -4, v: 0 }, allies: [{ u: -4, v: -1 }, { u: -4, v: 1 }, { u: -5, v: 0 }],
    enemies: [
      { id: 'pA', kind: 'mineProp', u: 1, v: 0, hp: 1, prop: true, name: 'ไม้ค้ำกลางโถง' },
      { id: 'pB', kind: 'mineProp', u: 2, v: -3, hp: 1, prop: true, name: 'ไม้ค้ำข้างลังเก่า' },
      { id: 'pC', kind: 'mineProp', u: 3, v: 3, hp: 1, prop: true, name: 'ไม้ค้ำมุมใต้' },
      { id: 'k1', kind: 'kobold', u: 3, v: -1, hp: 1.5, ct: 14 },
      { id: 'k2', kind: 'kobold', u: 4, v: 1, hp: 1.5, ct: 10 },
      { id: 'k3', kind: 'kobold', u: 2, v: 2, hp: 1.5, ct: 14 },
      { id: 'b1', kind: 'bat', u: 5, v: -2, hp: 1.3, ct: 24 },
      { id: 'b2', kind: 'bat', u: 5, v: 3, hp: 1.3, ct: 24 }
    ],
    shore: { roof: true, spots: [], chest: { u: 3, v: -4 }, wood: 1, fall: 20, crush: .6, smash: ['kobold'] },
    intro: [{ who: null, text: 'รางเหล็กขึ้นสนิมทอดหายไปในความมืด ไม้ค้ำสามต้นรับเพดานไว้ เสียงขูดหินหยุดลงทันทีที่แสงไฟของคุณส่องถึง' }],
    hints: [
      'ล้มศัตรูให้หมด · ไม้ค้ำไม่นับเป็นศัตรู แต่ตีให้หักได้',
      'ไม้ค้ำหักแล้ว ช่องสีแดงรอบไม้จะถล่มตอนขึ้นรอบใหม่ โดนทั้งเราและมัน · ล่อมันมายืนใต้เพดานแล้วค่อยหักไม้ก็ได้',
      'โคโบลด์จะทุบไม้ค้ำต้นที่เรายืนอยู่ข้างๆ อย่ายืนแช่ใต้ไม้',
      'ลังเก่ามุมเหนือยังมีของอยู่ ถ้าเพดานตรงนั้นถล่มจะเก็บของไม่ได้'
    ]
  };
  const railHallLeak = { ...railHall, id: 'railHallLeak',
    enemies: [...railHall.enemies, { id: 'g1', kind: 'bandit', u: 4, v: -3, hp: 1.2, ct: 18 }, { id: 'g2', kind: 'bandit', u: 5, v: 1, hp: 1.2, ct: 18 }],
    intro: [{ who: null, text: 'มีแสงตะเกียงอยู่ก่อนแล้วในโถงราง โจรสองคนกำลังแบ่งของกับพวกโคโบลด์ คนหนึ่งถือแผนที่ลอกมือแบบเดียวกับที่คุณส่งให้สมาคม' }] };
  /* ===================================================================================================
     คลังใต้โรงสีเก่า · หัวหน้าโจร (เฟส 2 ชุด 1 · เฟิร์นเวล–บรู๊คเมียร์ · แบบที่ผู้สร้างอนุมัติ 24 ธ.ค. 2026) — ฉากลองเล่น ยังไม่มีเควสไหนเรียก
     "เสียง": การ์ดและท่าที่ดัง (loud) เพิ่มเสียงใบละ 1 · หัวหน้าที่ตื่นแล้วตะโกนเพิ่มอีกรอบละ 1 · เสียงครบ sc.noise.max ตอนขึ้นรอบใหม่ = แตรดัง โจรออกมาจากประตูที่ยังเปิดอยู่บานละคน และทุกคนตื่น
     คันโม่: มีคนของเรายืนค้างข้ามรอบ → โม่หมุน 3 รอบ เสียงของเราถูกกลบ · ประตู: ยืนค้างข้ามรอบ → ลงกลอน ไม่มีใครออกมาจากบานนั้นอีก
     ชนะสองทาง: ล้มหัวหน้า หรือ พังแตรและลงกลอนทั้งสองประตู (เขายอมคุย · st.wonBy = 'talk')
     =================================================================================================== */
  const millStore = {
    id: 'millStore', name: 'คลังใต้โรงสีเก่า · หัวหน้าโจร', R: 7, biome: 'hills', poi: 'mine', noFlee: true, obj: { type: 'boss', text: 'ล้มหัวหน้าโจร หรือพังแตรแล้วลงกลอนประตูทั้งสองบาน' }, bossName: 'หัวหน้าโจร', anchorKind: 'alarmHorn', cutText: false,
    map: [
      'nnnnnnnnnnnnnnn',
      'nMMMMMMMMMMMMMn',
      'nM..zz.k....zMn',
      'nM.....k.....Mn',
      'nM..r....+..zMn',
      'nM.zz........Mn',
      'nM..z.oo..111Mn',
      'nM....oo..111Mn',
      'nM..z.....111Mn',
      'nM.zz..+.....Mn',
      'nM.......+..zMn',
      'nM..r..k.....Mn',
      'nM.....k....zMn',
      'nMMMMMMMMMMMMMn',
      'nnnnnnnnnnnnnnn'
    ],
    hero: { u: -4, v: 0 }, allies: [{ u: -4, v: -1 }, { u: -4, v: 1 }, { u: -5, v: 0 }],
    enemies: [
      { id: 'boss', kind: 'bandit', u: 4, v: 0, boss: true, hp: 3.2, name: 'หัวหน้าโจร', ct: 20, hold: 3 },
      { id: 'horn', kind: 'alarmHorn', u: 5, v: 1, hp: 1, name: 'แตรเรียกพวก' },
      { id: 'n1', kind: 'bandit', u: 1, v: -3, hp: 1, name: 'ยามเหนือ', ct: 26, hold: 3 },
      { id: 's1', kind: 'bandit', u: 1, v: 3, hp: 1, name: 'ยามใต้', ct: 26, hold: 3 },
      { id: 'd1', kind: 'wolf', u: 2, v: 0, hp: 1.1, name: 'หมาเฝ้าคลัง', ct: 30, hold: 3 }
    ],
    noise: { max: 3, mill: 3, lever: { u: -2, v: 1 }, doors: [{ id: 'north', name: 'ประตูเหนือ', u: 3, v: -5 }, { id: 'south', name: 'ประตูใต้', u: 3, v: 5 }], kind: 'bandit', hp: 1, cap: 4 },
    intro: [{ who: null, text: 'ใต้พื้นโรงสีมีห้องกว้างกว่าตัวโรงสีข้างบน กระสอบตราเฟิร์นเวลกับบรู๊คเมียร์กองปนกันจนถึงเพดาน หัวหน้าโจรนั่งนับกระสอบอยู่ข้างแตรทองเหลือง หลังประตูสองบานมีเสียงคนเล่นลูกเต๋า' }],
    hints: [
      'ชนะได้สองทาง: ล้มหัวหน้าโจร หรือพังแตรแล้วลงกลอนประตูทั้งสองบาน เขาจะยอมคุย',
      'การ์ดที่มีรูประฆังทำให้เกิดเสียง 1 ขีด · เสียงครบ 3 ขีดตอนขึ้นรอบใหม่ แตรจะดัง โจรออกมาจากประตูที่ยังเปิดอยู่บานละคน',
      'คันโม่และประตู (ช่องสีฟ้า): ให้ตัวเอกหรือเพื่อนยืนบนช่องจนขึ้นรอบใหม่ · โม่หมุนกลบเสียงได้ 3 รอบ · ประตูที่ลงกลอนแล้วไม่มีใครออกมาอีก',
      'ยามอยู่กับที่จนกว่าคุณจะเข้าใกล้ 3 ช่องหรือแตรดัง · หัวหน้าที่ตื่นแล้วจะตะโกน เพิ่มเสียงรอบละ 1 ขีด · แตรพังแล้วเสียงไม่มีผลอีก'
    ]
  };
  /* v98.1598 · the rooms before the store (side quest "กระสอบที่เบาลง"): the same noise rule, one part at a time — the yard: horn + one gate · the mill: + the lever · the sack store: two doors, no lever.
     No boss: noise.caller = the guard who shouts once awake. Won by clearing the guards, or by breaking the horn and barring every door (st.wonBy = 'sealed'). The horn is a prop: it never has to be cleared. */
  const ROOM_HINTS = [
    'ล้มยามให้หมด หรือพังแตรแล้วลงกลอนประตูทุกบาน ยามที่เหลือจะยอมวางอาวุธ',
    'การ์ดที่มีรูประฆังทำให้เกิดเสียง 1 ขีด · เสียงครบ 3 ขีดตอนขึ้นรอบใหม่ แตรจะดัง โจรออกมาจากประตูที่ยังเปิดอยู่บานละคน',
    'ยามอยู่กับที่จนกว่าคุณจะเข้าใกล้หรือแตรดัง · หัวหน้าเวรที่ตื่นแล้วจะตะโกน เพิ่มเสียงรอบละ 1 ขีด' ];
  const DOOR_HINT = 'ประตู (ช่องสีฟ้า): ให้ตัวเอกหรือเพื่อนยืนบนช่องจนขึ้นรอบใหม่ ประตูจะลงกลอน ไม่มีใครออกมาอีก';
  const millYard = {
    id: 'millYard', name: 'ลานเกวียนหน้าโรงสี', R: 6, biome: 'hills', obj: { type: 'rout', text: 'ล้มยามให้หมด หรือพังแตรแล้วลงกลอนประตู' },
    map: [
      'nnnnnnnnnnnnn',
      'nMMMMMMMMMMMn',
      'nM..k....z.Mn',
      'nf.........fn',
      'nf.y.c..+..fn',
      'nf.........fn',
      'nf...y..c..fn',
      'nf.........fn',
      'nf.+..k....fn',
      'nf.......y.fn',
      'nf.........fn',
      'nffff...ffffn',
      'nnnnnnnnnnnnn'
    ],
    hero: { u: 0, v: 4 }, allies: [{ u: -1, v: 4 }, { u: 1, v: 4 }, { u: 0, v: 5 }],
    enemies: [
      { id: 'horn', kind: 'alarmHorn', u: 2, v: -4, hp: 1, prop: true, name: 'แตรเรียกพวก' },
      { id: 'cap', kind: 'bandit', u: 0, v: -3, hp: 1.1, name: 'หัวหน้าเวรลานเกวียน', ct: 24, hold: 3 },
      { id: 'w1', kind: 'bandit', u: -3, v: -1, hp: .85, name: 'ยามข้างเกวียน', ct: 26, hold: 3 },
      { id: 'e1', kind: 'bandit', u: 3, v: -1, hp: .85, name: 'ยามข้างกองฟาง', ct: 26, hold: 3 },
      { id: 'm1', kind: 'bandit', u: 0, v: -1, hp: .8, name: 'คนขนกระสอบ', ct: 22, hold: 2 }
    ],
    noise: { max: 3, mill: 0, lever: null, caller: 'cap', doors: [{ id: 'gate', name: 'ประตูโรงสี', u: 0, v: -4 }], kind: 'bandit', hp: 1, cap: 2 },
    intro: [{ who: null, text: 'ใบพัดโรงสีหักไปสองใบ แต่รอยล้อเกวียนหน้าประตูยังใหม่ ยามสี่คนยืนห่างกันพอที่จะไม่เห็นหน้ากัน แต่ใกล้พอที่จะได้ยินเสียงกัน' }],
    hints: [ROOM_HINTS[0], ROOM_HINTS[1], DOOR_HINT, ROOM_HINTS[2]]
  };
  /* the driver was handed over: the gang noticed that he did not come back */
  const millYardAlert = { ...millYard, id: 'millYardAlert', enemies: [...millYard.enemies.map(e => ({ ...e, hp: Math.max(1, e.hp) })), { id: 'd1', kind: 'wolf', u: 1, v: 1, hp: 1, name: 'หมาเฝ้าลาน', ct: 28, hold: 3 }], noise: { ...millYard.noise, start: 1 },
    intro: [{ who: null, text: 'คนขับเกวียนไม่กลับมาตามเวลา ในลานจึงมีหมาเพิ่มมาหนึ่งตัว และยามทุกคนหันหน้าออกถนน' }] };
  const millWheel = {
    id: 'millWheel', name: 'ห้องโม่', R: 6, biome: 'hills', poi: 'mine', obj: { type: 'rout', text: 'ล้มยามให้หมด หรือพังแตรแล้วลงกลอนประตู' },
    map: [
      'nnnnnnnnnnnnn',
      'nMMMMMMMMMMMn',
      'nM..z...k..Mn',
      'nM.........Mn',
      'nM..r...z..Mn',
      'nM...oo....Mn',
      'nM...oo....Mn',
      'nM.........Mn',
      'nM..k...z..Mn',
      'nM.........Mn',
      'nM..k...r..Mn',
      'nMMMMMMMMMMMn',
      'nnnnnnnnnnnnn'
    ],
    hero: { u: -4, v: 0 }, allies: [{ u: -4, v: -1 }, { u: -4, v: 1 }, { u: -4, v: 2 }],
    enemies: [
      { id: 'horn', kind: 'alarmHorn', u: 4, v: 2, hp: 1, prop: true, name: 'แตรเรียกพวก' },
      { id: 'cap', kind: 'bandit', u: 3, v: 0, hp: 1.2, name: 'หัวหน้าเวรห้องโม่', ct: 24, hold: 3 },
      { id: 'n1', kind: 'bandit', u: 1, v: -3, hp: .9, name: 'คนเฝ้ากระสอบ', ct: 26, hold: 3 },
      { id: 's1', kind: 'bandit', u: 1, v: 3, hp: .9, name: 'คนกวาดแป้ง', ct: 26, hold: 3 },
      { id: 'd1', kind: 'wolf', u: 1, v: 0, hp: 1, name: 'หมาเฝ้าโม่', ct: 28, hold: 2 }
    ],
    noise: { max: 3, mill: 3, lever: { u: -2, v: 1 }, caller: 'cap', doors: [{ id: 'east', name: 'ประตูตะวันออก', u: 4, v: -3 }], kind: 'bandit', hp: 1, cap: 2 },
    intro: [{ who: null, text: 'โม่หินตั้งอยู่กลางห้อง คันโม่ขึ้นเงาเพราะมีคนจับทุกวัน โรงสีนี้ควรจะร้างไปแล้ว แต่แป้งบนพื้นยังขาวอยู่' }],
    hints: [ROOM_HINTS[0], ROOM_HINTS[1], 'คันโม่ (ช่องสีฟ้า): ยืนบนช่องจนขึ้นรอบใหม่ โม่จะหมุนกลบเสียงของเรา 3 รอบ', DOOR_HINT, ROOM_HINTS[2]]
  };
  const millSacks = {
    id: 'millSacks', name: 'คลังกระสอบ', R: 6, biome: 'hills', poi: 'mine', obj: { type: 'rout', text: 'ล้มยามให้หมด หรือพังแตรแล้วลงกลอนประตูทั้งสองบาน' },
    map: [
      'nnnnnnnnnnnnn',
      'nMMMMMMMMMMMn',
      'nM....z....Mn',
      'nM.zz.z.zz.Mn',
      'nM.z.....z.Mn',
      'nM...k.k...Mn',
      'nM.........Mn',
      'nM...k.k...Mn',
      'nM.z.....z.Mn',
      'nM.zz.z.zz.Mn',
      'nM....z....Mn',
      'nMMMMMMMMMMMn',
      'nnnnnnnnnnnnn'
    ],
    hero: { u: -4, v: 0 }, allies: [{ u: -4, v: -1 }, { u: -4, v: 1 }, { u: -3, v: 0 }],
    enemies: [
      { id: 'horn', kind: 'alarmHorn', u: 4, v: 0, hp: 1, prop: true, name: 'แตรเรียกพวก' },
      { id: 'cap', kind: 'bandit', u: 3, v: 0, hp: 1.2, name: 'หัวหน้าเวรคลัง', ct: 24, hold: 3 },
      { id: 'n1', kind: 'bandit', u: 1, v: -3, hp: 1, name: 'ยามประตูเหนือ', ct: 26, hold: 2 },
      { id: 's1', kind: 'bandit', u: 1, v: 3, hp: 1, name: 'ยามประตูใต้', ct: 26, hold: 2 },
      { id: 'd1', kind: 'wolf', u: 0, v: 0, hp: 1, name: 'หมาเฝ้ากระสอบ', ct: 30, hold: 2 }
    ],
    noise: { max: 3, mill: 0, lever: null, caller: 'cap', doors: [{ id: 'north', name: 'ประตูเหนือ', u: 1, v: -4 }, { id: 'south', name: 'ประตูใต้', u: 1, v: 4 }], kind: 'bandit', hp: 1, cap: 3 },
    intro: [{ who: null, text: 'กระสอบซ้อนกันสูงท่วมหัวจนกลายเป็นทางเดินแคบๆ ห้องนี้ไม่มีโม่ เสียงฝีเท้าของคุณเองดังกว่าที่คิด' }],
    hints: [ROOM_HINTS[0], ROOM_HINTS[1], DOOR_HINT, ROOM_HINTS[2]]
  };
  /* ===================================================================================================
     โถงใต้ทะเลสาบ · ผู้เฝ้าประตูน้ำ (เฟส 2 ชุด 2 · วิลโลว์ชอร์–ชอราซา · แบบที่ผู้สร้างอนุมัติ 24 ธ.ค. 2026) — ห้องสุดท้ายของด่านในเควส "แสงที่ไม่มีใครพายเข้าใกล้" (js/side-quests.js lakeArea)
     "น้ำขึ้นลง" (sc.tide): พื้นระดับ 0 คือแอ่งน้ำ · น้ำเปลี่ยนระดับทุก tide.every รอบ บอกล่วงหน้า 1 รอบ · น้ำขึ้น = แอ่งเดินช้า ไฟใช้ไม่ได้ ปลิงออกจากท่อ
     ผู้เฝ้า: ยืนบนที่แห้งโดนแค่ tide.dry ของดาเมจ · ยืนในแอ่งตอนน้ำขึ้น ข้อต่อเปิด โดน tide.wet เท่า
     คันโยก: มีคนของเรายืนค้างข้ามรอบโดยไม่มีศัตรูยืนติด → ดึงแล้ว น้ำค้างระดับเดิมอีก 1 รอบ และผู้เฝ้าตื่น (โซ่เส้นเดียว ดึงได้รอบละอัน)
     ชนะสองทาง: ล้มผู้เฝ้า (แสงดับ) หรือดึงคันโยกครบ (แสงยังอยู่ · st.wonBy = 'sluice')
     =================================================================================================== */
  const sluiceHall = {
    id: 'sluiceHall', name: 'โถงใต้ทะเลสาบ · ผู้เฝ้าประตูน้ำ', R: 7, biome: 'hills', poi: 'mine', noFlee: true, obj: { type: 'boss', text: 'ล้มผู้เฝ้า หรือดึงคันโยก 3 อัน' }, bossName: 'ผู้เฝ้าประตูน้ำ',
    map: [
      'nnnnnnnnnnnnnnn',
      'nMMMMMMMMMMMMMn',
      'nM111m111m111Mn',
      'nM11111m11111Mn',
      'nM111.....111Mn',
      'nM11...+...11Mn',
      'nM11.p...p.11Mn',
      'nM11.......11Mn',
      'nM11.p...p.11Mn',
      'nM11...+...11Mn',
      'nM111.....111Mn',
      'nM11111m11111Mn',
      'nM111m111m111Mn',
      'nMMMMMMMMMMMMMn',
      'nnnnnnnnnnnnnnn'
    ],
    hero: { u: -4, v: 0 }, allies: [{ u: -4, v: -1 }, { u: -4, v: 1 }, { u: -5, v: 0 }],
    enemies: [
      { id: 'boss', kind: 'golem', u: 4, v: 0, boss: true, hp: 1.7, atkMul: .8, name: 'ผู้เฝ้าประตูน้ำ', ct: 20, hold: 4 },
      { id: 'l1', kind: 'leech', u: 1, v: -2, hp: 1, ct: 24, hold: 3 },
      { id: 'l2', kind: 'leech', u: 1, v: 2, hp: 1, ct: 24, hold: 3 }
    ],
    tide: { every: 2, dry: .1, wet: 2, levers: [{ id: 'north', name: 'คันโยกเหนือ', u: 0, v: -5 }, { id: 'south', name: 'คันโยกใต้', u: 0, v: 5 }, { id: 'east', name: 'คันโยกประตู', u: 5, v: 0 }], kind: 'leech', mouths: [{ u: 2, v: -3 }, { u: 2, v: 3 }], cap: 3 },
    intro: [{ who: null, text: 'บันไดพาลงมาถึงโถงหินที่กว้างกว่าตลาดชอราซา ผลึกบนเพดานส่องแสงสีฟ้าลงมาในน้ำ รูปสลักหินหน้าประตูน้ำหันหน้ามาช้าๆ พื้นตรงกลางโถงยังเปียก และน้ำกำลังกลับมา' }],
    hints: [
      'ชนะได้สองทาง: ล้มผู้เฝ้าประตูน้ำ หรือดึงคันโยก (ช่องสีฟ้า) ให้ครบ 3 อัน',
      'ผู้เฝ้าแข็งมากเมื่อยืนบนที่แห้ง · ล่อหรือผลักลงแอ่งกลางโถงตอนน้ำขึ้น ข้อต่อจะเปิดและเจ็บเป็นสองเท่า',
      'น้ำขึ้นลงทุก 2 รอบ และเตือนก่อน 1 รอบ · น้ำขึ้น: แอ่งเดินช้า ใช้ไฟไม่ได้ และปลิงออกมาจากท่อ',
      'คันโยก: ให้ตัวเอกหรือเพื่อนยืนบนช่องจนขึ้นรอบใหม่ โดยไม่มีศัตรูยืนติดอยู่ · ดึงได้รอบละอัน แล้วน้ำจะค้างระดับเดิมต่ออีก 1 รอบ'
    ]
  };
  /* v98.1632 · the rooms before the keeper: the same tide, no boss. Won by clearing the room (leeches still come with every high water) or, in the lever room, by pulling its levers (st.wonBy = 'sluice').
     tide.stone = statues with the keeper's joints: hard on dry stone (tide.dry), open in the water (tide.wet).
     …Few = the fishers moved their nets away from the nest: one leech less. leverRoomKnown = Silas read the slab: only one lever turns this gate. */
  const TIDE_HINT = 'น้ำขึ้นลงทุก 2 รอบ และเตือนก่อน 1 รอบ · น้ำขึ้น: แอ่งเดินช้า ใช้ไฟไม่ได้ และปลิงออกมาจากท่อ', STONE_HINT = 'รูปสลักแข็งเมื่อยืนบนที่แห้ง · ผลักหรือล่อลงแอ่งตอนน้ำขึ้น ข้อต่อจะเปิดและเจ็บมากขึ้น';
  const sunkStair = {
    id: 'sunkStair', name: 'บันไดจม', R: 6, biome: 'hills', poi: 'mine', obj: { type: 'rout', text: 'ล้มปลิงให้หมด' },
    map: [
      'nnnnnnnnnnnnn',
      'nMMMMMMMMMMMn',
      'nM11m...m11Mn',
      'nM111...111Mn',
      'nM11.....11Mn',
      'nM1..+...11Mn',
      'nM11.....11Mn',
      'nM1...+..11Mn',
      'nM11.....11Mn',
      'nM111...111Mn',
      'nM11m...m11Mn',
      'nMMMMMMMMMMMn',
      'nnnnnnnnnnnnn'
    ],
    hero: { u: -4, v: 0 }, allies: [{ u: -4, v: -1 }, { u: -4, v: 1 }, { u: -4, v: 2 }],
    enemies: [
      { id: 'big', kind: 'leech', u: 3, v: 0, hp: 1.6, name: 'ปลิงตัวใหญ่', ct: 22, hold: 3 },
      { id: 'l1', kind: 'leech', u: 1, v: -2, hp: 1, ct: 26, hold: 3 },
      { id: 'l2', kind: 'leech', u: 1, v: 2, hp: 1, ct: 26, hold: 3 }
    ],
    tide: { every: 2, dry: 1, wet: 1, levers: [], kind: 'leech', mouths: [{ u: 0, v: -4 }, { u: 0, v: 4 }], cap: 3 },
    intro: [{ who: null, text: 'บันไดหินหายลงไปในน้ำตรงขั้นที่สิบสอง แล้วโผล่ขึ้นอีกฝั่ง คราบตะไคร่บนผนังบอกว่าน้ำเพิ่งลดลงไปเมื่อครู่' }],
    hints: ['ล้มปลิงให้หมด ก่อนน้ำพาตัวใหม่ออกมา', TIDE_HINT, 'ยืนบนขั้นที่แห้งตอนน้ำขึ้น แล้วให้ปลิงเดินขึ้นมาหาเอง']
  };
  const pillarRoom = {
    id: 'pillarRoom', name: 'โถงเสา', R: 6, biome: 'hills', poi: 'mine', obj: { type: 'rout', text: 'ล้มรูปสลักและปลิงให้หมด' },
    map: [
      'nnnnnnnnnnnnn',
      'nMMMMMMMMMMMn',
      'nM111111111Mn',
      'nM1..p.p..1Mn',
      'nM1.......1Mn',
      'nM1.p...p.1Mn',
      'nM111111111Mn',
      'nM1.p...p.1Mn',
      'nM1.......1Mn',
      'nM1..p.p..1Mn',
      'nM111111111Mn',
      'nMMMMMMMMMMMn',
      'nnnnnnnnnnnnn'
    ],
    hero: { u: -4, v: 0 }, allies: [{ u: -4, v: -1 }, { u: -4, v: 1 }, { u: -4, v: 2 }],
    enemies: [
      { id: 'stone', kind: 'golem', u: 2, v: 0, hp: .5, atkMul: .6, name: 'รูปสลักเฝ้าสะพาน', ct: 20, hold: 4 },
      { id: 'l1', kind: 'leech', u: 1, v: -2, hp: 1, ct: 26, hold: 3 },
      { id: 'l2', kind: 'leech', u: 1, v: 2, hp: 1, ct: 26, hold: 3 }
    ],
    tide: { every: 2, dry: .4, wet: 1.5, stone: ['stone'], levers: [], kind: 'leech', mouths: [{ u: 0, v: -2 }, { u: 0, v: 2 }], cap: 2 },
    intro: [{ who: null, text: 'สะพานหินแคบๆ พาดข้ามโถงที่มีเสาแปดต้น กลางสะพานมีรูปสลักยืนขวางอยู่ เท้าของมันแห้งสนิท ทั้งที่ทุกอย่างรอบตัวเปียก' }],
    hints: ['ล้มรูปสลักและปลิงให้หมด', STONE_HINT, TIDE_HINT]
  };
  const leverRoom = {
    id: 'leverRoom', name: 'ห้องคันโยก', R: 6, biome: 'hills', poi: 'mine', obj: { type: 'rout', text: 'ดึงคันโยก หรือล้มให้หมด' },
    map: [
      'nnnnnnnnnnnnn',
      'nMMMMMMMMMMMn',
      'nM111...111Mn',
      'nM111...111Mn',
      'nM1m.....m1Mn',
      'nM11..+..11Mn',
      'nM11.....11Mn',
      'nM11..+..11Mn',
      'nM1m.....m1Mn',
      'nM111...111Mn',
      'nM111...111Mn',
      'nMMMMMMMMMMMn',
      'nnnnnnnnnnnnn'
    ],
    hero: { u: -4, v: 0 }, allies: [{ u: -4, v: -1 }, { u: -4, v: 1 }, { u: -3, v: 0 }],
    enemies: [
      { id: 'stone', kind: 'golem', u: 4, v: 0, hp: .5, atkMul: .6, name: 'รูปสลักเฝ้าคันโยก', ct: 20, hold: 3 },
      { id: 'l1', kind: 'leech', u: 0, v: -3, hp: 1, ct: 26, hold: 3 },
      { id: 'l2', kind: 'leech', u: 0, v: 3, hp: 1, ct: 26, hold: 3 }
    ],
    tide: { every: 2, dry: .4, wet: 1.5, stone: ['stone'], levers: [{ id: 'west', name: 'คันโยกตะวันตก', u: -3, v: 4 }, { id: 'north', name: 'คันโยกเหนือ', u: 3, v: -4 }, { id: 'south', name: 'คันโยกใต้', u: 3, v: 4 }], kind: 'leech', mouths: [{ u: 1, v: -2 }, { u: 1, v: 2 }], cap: 3 },
    intro: [{ who: null, text: 'โซ่สามเส้นหายเข้าไปในผนังคนละด้าน คันโยกแต่ละอันมีรอยมือจับจนหินเรียบ คนที่เคยทำงานที่นี่ต้องดึงมันทุกวัน' }],
    hints: ['ดึงคันโยก (ช่องสีฟ้า) ให้ครบ หรือล้มศัตรูให้หมดก็ได้', 'คันโยก: ยืนบนช่องจนขึ้นรอบใหม่ โดยไม่มีศัตรูยืนติดอยู่ · ดึงได้รอบละอัน แล้วน้ำจะค้างระดับเดิมต่ออีก 1 รอบ', STONE_HINT, TIDE_HINT]
  };
  const leverRoomKnown = { ...leverRoom, id: 'leverRoomKnown', obj: { type: 'rout', text: 'ดึงคันโยกเหนือ หรือล้มให้หมด' }, tide: { ...leverRoom.tide, levers: leverRoom.tide.levers.filter(l => l.id === 'north') }, hints: ['ซีลัสอ่านไว้แล้ว: ประตูห้องนี้ต่อกับคันโยกเหนืออันเดียว', ...leverRoom.hints.slice(1)] };
  const fewLeech = sc => ({ ...sc, id: sc.id + 'Few', enemies: sc.enemies.filter(e => e.id !== 'l2'), tide: { ...sc.tide, cap: sc.tide.cap - 1 } });
  const sunkStairFew = fewLeech(sunkStair), pillarRoomFew = fewLeech(pillarRoom), leverRoomFew = fewLeech(leverRoom), leverRoomKnownFew = fewLeech(leverRoomKnown);
  /* ===================================================================================================
     ลานป้อมหิมะเก่า · เยติจ่าฝูง (เฟส 2 ชุด 3 · ด่านเมียร์นูล–ดีปแคร์น · แบบที่ผู้สร้างอนุมัติ 24 ธ.ค. 2026) — ห้องสุดท้ายของป้อม (js/side-quests.js fort)
     "ลมพายุ" (sc.wind): ต้นรอบทุกรอบตั้งแต่รอบ 2 ลมผลักทุกคนรวมศัตรูไปทางเดียวกัน wind.push ช่อง · ลูกศรบอกทิศของรอบถัดไป · ทิศวนตาม wind.dirs
     ไม่โดนลม: มีกำแพงหรือก้อนหินอยู่ต้นลมติดตัว · อยู่รอบกองไฟที่ติดอยู่ (wind.warm ช่อง) · เยติจ่าฝูง (boss)
     จุดไฟ: คนของเรายืนที่ช่องข้างเตาจนขึ้นรอบใหม่ โดยไม่มีศัตรูติดอยู่ (จุดได้พร้อมกันหลายกอง)
     เยติขว้างหิมะทุก wind.snow รอบ (เตือนก่อน 1 รอบ): ไฟกองที่ใกล้มันที่สุดดับ เว้นแต่มีคนของเรายืนบัง → คนนั้นเจ็บ wind.ball แทน
     ชนะสองทาง: โค่นเยติ หรือไฟติดครบทุกกองค้าง wind.keep รอบ (st.wonBy = 'fire')
     =================================================================================================== */
  const snowFort = {
    id: 'snowFort', name: 'ลานในป้อม · เยติจ่าฝูง', R: 7, biome: 'snow', noFlee: true, obj: { type: 'boss', text: 'โค่นเยติ หรือรักษาไฟ 3 กอง' }, bossName: 'เยติจ่าฝูง',
    map: [
      'nnnnnnnnnnnnnnn',
      'nMMMM##MMMMMMMn',
      'nM...........Mn',
      'nM.nn...x..n.Mn',
      'nM.n.........Mn',
      'nM....#...#..Mn',
      'nM.#.........Mn',
      'nM.....n....xMn',
      'nM.#.........Mn',
      'nM....#...#..#n',
      'nM.n.........#n',
      'nM.nn...x..n.Mn',
      'nM...........Mn',
      'nMMMMMMMMM#MMMn',
      'nnnnnnnnnnnnnnn'
    ],
    hero: { u: -4, v: 0 }, allies: [{ u: -5, v: -1 }, { u: -5, v: 1 }, { u: -5, v: 0 }],
    enemies: [
      { id: 'boss', kind: 'yeti', u: 3, v: 0, boss: true, hp: 6.3, atkMul: .68, name: 'เยติจ่าฝูง', ct: 20, hold: 4 },
      { id: 'w1', kind: 'frostWolf', u: 1, v: -2, hp: .7, ct: 26, hold: 3 },
      { id: 'w2', kind: 'frostWolf', u: 1, v: 2, hp: .7, ct: 26, hold: 3 },
      { id: 'k1', kind: 'snowKobold', u: 4, v: -3, hp: .7, ct: 22, hold: 3 }
    ],
    wind: { push: 2, dirs: ['W', 'S', 'W', 'N'], warm: 1, snow: 3, ball: 8, keep: 2, fires: [{ id: 'north', name: 'เตาเหนือ', u: 1, v: -3, at: { u: 1, v: -4 } }, { id: 'south', name: 'เตาใต้', u: 1, v: 3, at: { u: 1, v: 4 } }, { id: 'gate', name: 'เตาตะวันออก', u: 4, v: 0, at: { u: 5, v: 0 } }] },
    intro: [{ who: null, text: 'กำแพงป้อมพังเป็นช่วง ๆ ลมลอดเข้ามาทุกทิศจนหิมะบนลานเปลี่ยนรูปทุกอึดใจ เตาเหล็กสามใบยังตั้งอยู่ที่เดิม กลางลานมีบางอย่างลุกขึ้นยืน มันสูงกว่าประตู' }],
    hints: [
      'ชนะได้สองทาง: โค่นเยติจ่าฝูง หรือจุดไฟให้ติดครบ 3 กองค้างไว้ 2 รอบ',
      'ลมพัดทุกต้นรอบ ผลักทุกคนรวมทั้งศัตรู 2 ช่อง · ลูกศรบอกทิศของรอบถัดไป · หลบหลังกำแพงหรือหินทางต้นลม หรือยืนข้างกองไฟ',
      'จุดไฟ: ยืนบนช่องข้างเตา (สีฟ้า) จนขึ้นรอบใหม่ โดยไม่มีศัตรูยืนติดอยู่ · หลายคนจุดพร้อมกันได้',
      'เยติขว้างหิมะดับไฟกองที่ใกล้มันที่สุดทุก 3 รอบ · มีคนของเรายืนที่ช่องข้างเตา ไฟจะไม่ดับ แต่คนนั้นเจ็บแทน'
    ]
  };
  /* ===================================================================================================
     v98.1639 · the bridge of fort Talmir (side quest "กว้านสองด้าม"): the river chain (sc.chain).
     Whoever of ours stands at a winch when a round starts, with no foe right beside it, holds the chain tight for that round: nothing climbs out of the river, but the one turning cannot attack.
     Two ways to end it, and the way IS the player's answer (choices by playing, Arze 25 Dec 2026):
       both winches held in the same round pull the chain up one notch; chain.keep notches = the chain stays up (st.wonBy = 'chain');
       standing at the pin on the mid-bridge post knocks it loose; pin.keep rounds = the chain sinks for good (st.wonBy = 'drop'). The chain hangs slack meanwhile, so the river keeps sending.
     The river sends chain.climbs groups, and a tight chain turns a group away for good. Everything driven off = nobody is in the way: one round at a winch or at the pin settles it; chain.quiet rounds without an answer = st.wonBy 'clear' (the quest asks in the talk).
     =================================================================================================== */
  const winchBridge = {
    id: 'winchBridge', name: 'สะพานป้อมทาลมีร์', R: 7, biome: 'hills', noFlee: true, obj: { type: 'rout', text: 'ยกโซ่ขึ้นให้สุด หรือปลดโซ่ทิ้ง' },
    map: [
      'nnnnWWWWWWWnnnn',
      'nM##WWWWWWW##Mn',
      'nM..WWWWWWW..Mn',
      'nM.xWWWWWWWx.Mn',
      'nM..WWWWWWW..Mn',   // v -3 · the winches stand on the banks
      'n#..WWWWWWW..#n',
      'n...=======...n',
      'n...=======...n',   // v 0 · the bridge
      'n...=======...n',
      'n#..WWWWWWW..#n',
      'n.+.WWWWWWW.+.n',
      'n...WWWWWWW...n',
      'nm#.WWWWWWW.#mn',
      'nnnnWWWWWWWnnnn',
      'nnnnWWWWWWWnnnn'
    ],
    hero: { u: -5, v: 0 }, allies: [{ u: -5, v: -1 }, { u: -5, v: 1 }, { u: -6, v: 0 }],
    enemies: [
      { id: 'crab', kind: 'sandCrab', u: 2, v: 0, hp: .8, atkMul: .8, ct: 16, name: 'ปูก้ามยักษ์' },
      { id: 'l1', kind: 'leech', u: 0, v: -1, ct: 20 },
      { id: 'l2', kind: 'leech', u: 0, v: 1, ct: 20 }
    ],
    chain: { every: 2, climbs: 3, per: 2, cap: 5, keep: 3, kind: 'leech', winches: [{ id: 'west', name: 'กว้านฝั่งทาลชอร์', u: -4, v: -3, at: { u: -4, v: -4 } }, { id: 'east', name: 'กว้านฝั่งอูราทาล', u: 4, v: -3, at: { u: 4, v: -4 } }], mouths: [{ u: -1, v: -1 }, { u: 3, v: 1 }, { u: 4, v: 3 }, { u: -4, v: 3 }],
      pin: { id: 'pin', name: 'สลักโซ่', u: 0, v: -1, at: { u: 0, v: -2 }, keep: 3 }, quiet: 6, up: 'ยกโซ่ขึ้น: ศัตรูรอบป้อมน้อยลง พักที่ป้อมฟรี', down: 'ปลดโซ่ทิ้ง: เข้าอูราทาลไม่เสียค่าผ่านด่าน เสบียงถูกลง' },
    intro: [{ who: null, text: 'โซ่หย่อนลงไปในน้ำ แล้วกระตุกเอง มีอะไรบางอย่างเกาะมันขึ้นมา ราวสะพานเปียกเป็นรอยยาว กว้านสองตัวอยู่คนละฝั่ง และไม่มีใครยืนอยู่ที่ตัวไหนเลย' }],
    hints: [
      'โซ่จะอยู่หรือไป ตัดสินกันตรงนี้: หมุนกว้านพร้อมกันสองฝั่ง 3 รอบเพื่อยกโซ่ หรือยืนตอกสลักกลางสะพาน 3 รอบเพื่อปลดทิ้ง',
      'หมุนกว้าน: ยืนบนช่องสีฟ้าข้างกว้านจนขึ้นรอบใหม่ โดยไม่มีศัตรูยืนติด · รอบนั้นโซ่ตึง ไม่มีอะไรปีนขึ้นสะพาน แต่คนหมุนโจมตีไม่ได้',
      'สัตว์น้ำขึ้นมาอีก 3 ฝูง ทุก 2 รอบ · ฝูงที่เจอโซ่ตึงจะว่ายหนีไปเลย หมุนฝั่งเดียวก็พอ · ล้มหมดแล้วทำทางไหนก็ใช้แค่รอบเดียว',
      'สั่งเพื่อนไปยืนที่กว้านได้ด้วยปุ่ม 🎮 แล้วสั่งตั้งรับ 🛡 ให้อยู่ตรงนั้น'
    ]
  };
  /* ===================================================================================================
     v98.1641 · the half-built landing (side quest "แพที่กลับมาเอง"): a place where you choose by touching a thing (sc.touch).
     The foes sleep at the end of the pier and the companions keep still until they wake. touch.leave = step on it and you go (st.wonBy = its id), nobody has to fight.
     touch.work = the hammer: taking it up wakes them; with every foe down, standing there does the work (st.wonBy = its id). Foes down and touch.quiet rounds without an answer = 'clear' (the quest asks in the talk).
     =================================================================================================== */
  const raftLanding = {
    id: 'raftLanding', name: 'ท่าน้ำครึ่งเดียว', R: 6, biome: 'forest', obj: { type: 'rout', text: 'หยิบค้อนต่อท่าให้เสร็จ หรือลงแพไปรับผู้ใหญ่ท่าแพ' },
    map: [
      'nnnnnnWWWWWWW',
      'n#.e..WWWWWWW',
      'n....aWWWWWWW',
      'n.k...WWWWWWW',
      'n.....WWWWWWW',
      'n.....====WWW',
      'n.....====WWW',   // v 0 · the pier
      'n.....WWWWWWW',
      'n..+..WWWWWWW',
      'n.....WWWWWWW',
      'ne....WWWWWWW',   // v 4 · the raft lies here
      'n#.a..WWWWWWW',
      'nnnnnnWWWWWWW'
    ],
    hero: { u: -4, v: 1 }, allies: [{ u: -5, v: 0 }, { u: -5, v: 2 }, { u: -5, v: 1 }],
    enemies: [
      { id: 'l1', kind: 'leech', u: 3, v: 0, ct: 22, hold: 2, post: 'pier' },
      { id: 'l2', kind: 'leech', u: 3, v: -1, ct: 22, hold: 2, post: 'pier' },
      { id: 'l3', kind: 'leech', u: 2, v: -1, ct: 22, hold: 2, post: 'pier' }
    ],
    touch: { quiet: 6,
      work: { id: 'build', name: 'ค้อน', u: 0, v: 0, text: 'ต่อท่าคืนนี้: ใช้ไม้ 4 ต้องสู้ เดินทางรอบท่าแพเร็วขึ้นเท่าตัว' },
      leave: { id: 'raft', name: 'ลงแพ', u: -1, v: 4, text: 'พาผู้ใหญ่ท่าแพมาดู: ไม่ต้องสู้ โรงเตี๊ยมและเสบียงที่นั่นถูกลง' } },
    hints: [
      'เลือกด้วยการเดินไปหา: ค้อนอยู่บนท่า แพจอดอยู่ริมฝั่งด้านล่าง',
      'ตัวที่เกาะปลายท่ายังหลับอยู่ มันตื่นเมื่อเข้าใกล้หรือหยิบค้อน'
    ]
  };
  const raftLandingPoor = { ...raftLanding, id: 'raftLandingPoor', look: 'raftLanding', touch: { ...raftLanding.touch, work: { ...raftLanding.touch.work, name: 'ค้อน (ไม้ไม่พอ)', off: 'ไม้ไม่พอ ต้องมีไม้ 4 ถึงจะต่อท่าได้' } } };
  /* v98.1634 · the rooms before the leader: the same wind, no snowballs. Won by clearing the room, or with every brazier of it burning for wind.keep rounds (st.wonBy = 'fire').
     …Early = the party did not turn back with the patrol and is there before the storm: no gust before round 4. …Far = seen from the third beacon: the gust after the next one is known too. …Men = two soldiers on the wall hold their shields before the fires: the first two snowballs that nobody blocks do nothing. */
  const WIND_HINT = 'ทุกต้นรอบลมผลักทุกคน 2 ช่อง รวมทั้งศัตรู · ลูกศรบอกทิศของรอบถัดไป · หลังหิน กำแพง หรือข้างกองไฟ ไม่โดนลม', FIRE_HINT = 'จุดไฟ: ยืนบนช่องข้างเตาจนขึ้นรอบใหม่ โดยไม่มีศัตรูยืนติดอยู่';
  const fortWall = {
    id: 'fortWall', name: 'กำแพงนอก', R: 6, biome: 'snow', obj: { type: 'rout', text: 'ล้มศัตรูให้หมด' },
    map: [
      'nnnnnnnnnnnnn',
      'n.....MMMM#Mn',
      'n..#..M...#Mn',
      'n.....#....Mn',
      'n#....M..n.Mn',
      'n.........nMn',
      'n...#......Mn',
      'n.........nMn',
      'n#....M..n.Mn',
      'n.....#....Mn',
      'n..#..M...xMn',
      'n.....MM#MMMn',
      'nnnnnnnnnnnnn'
    ],
    hero: { u: -4, v: 0 }, allies: [{ u: -5, v: -1 }, { u: -5, v: 1 }, { u: -5, v: 0 }],
    enemies: [
      { id: 'k1', kind: 'snowKobold', u: 2, v: -1, hp: 1.4, ct: 22, hold: 2 },
      { id: 'k2', kind: 'snowKobold', u: 2, v: 1, hp: 1.4, ct: 22, hold: 2 },
      { id: 'w1', kind: 'frostWolf', u: 1, v: -3, hp: 1.4, ct: 26, hold: 2 },
      { id: 'w2', kind: 'frostWolf', u: 1, v: 3, hp: 1.4, ct: 26, hold: 2 }
    ],
    wind: { push: 2, dirs: ['W', 'W', 'S', 'E', 'N'], warm: 1, snow: 99, ball: 0, keep: 99, fires: [{ id: 'wall', name: 'เตาหลังกำแพง', u: 3, v: 4, at: { u: 4, v: 4 } }] },
    intro: [{ who: null, text: 'กำแพงนอกเหลือครึ่งเดียว หิมะกองสูงถึงเอวทางฝั่งที่ลมพัดเข้า มีรอยเท้าสามนิ้วเดินเลาะกำแพงไปทางช่องที่พัง' }],
    hints: ['ล้มศัตรูให้หมด', WIND_HINT, FIRE_HINT]
  };
  const fortYard = {
    id: 'fortYard', name: 'ลานเปิด', R: 6, biome: 'snow', obj: { type: 'rout', text: 'ล้มศัตรู หรือจุดไฟ 2 กอง' },
    map: [
      'nnnnnnnnnnnnn',
      'nMMMMMMMMMMMn',
      'nM....x....Mn',
      'nM.........Mn',
      'nM..#...#..Mn',
      'nM.........Mn',
      'nM....n....Mn',
      'nM.........Mn',
      'nM..#...#..Mn',
      'nM.........Mn',
      'nM....x....Mn',
      'nMMMM#MMMMMMn',
      'nnnnnnnnnnnnn'
    ],
    hero: { u: -4, v: 0 }, allies: [{ u: -4, v: -1 }, { u: -4, v: 1 }, { u: -4, v: 2 }],
    enemies: [
      { id: 'w1', kind: 'frostWolf', u: 3, v: -2, hp: 1.1, ct: 24, hold: 2 },
      { id: 'w2', kind: 'frostWolf', u: 3, v: 2, hp: 1.1, ct: 24, hold: 2 },
      { id: 'w3', kind: 'frostWolf', u: 4, v: 0, hp: 1.1, ct: 28, hold: 3 },
      { id: 'y1', kind: 'yeti', u: 3, v: 0, hp: .9, name: 'เยติหนุ่ม', ct: 20, hold: 3 }
    ],
    wind: { push: 2, dirs: ['N', 'W', 'S', 'W'], warm: 1, snow: 99, ball: 0, keep: 1, fires: [{ id: 'north', name: 'เตาเหนือ', u: 0, v: -3, at: { u: 0, v: -4 } }, { id: 'south', name: 'เตาใต้', u: 0, v: 3, at: { u: 0, v: 4 } }] },
    intro: [{ who: null, text: 'ลานนี้ไม่มีหลังคาและแทบไม่มีที่บัง ลมพัดหิมะเป็นแนวเฉียงข้ามไปมา ฝูงหมาป่านอนขดอยู่ฝั่งโน้น โดยมีเยติหนุ่มนั่งเฝ้า' }],
    hints: ['ชนะได้โดยล้มศัตรูทั้งหมด หรือจุดไฟติดทั้งสองกองค้างไว้ 1 รอบ', WIND_HINT, FIRE_HINT]
  };
  const fortTower = {
    id: 'fortTower', name: 'ยอดหอสัญญาณ', R: 5, biome: 'snow', obj: { type: 'rout', text: 'ล้มศัตรู หรือจุดไฟสัญญาณ' },
    map: [
      'nnnnnnnnnnn',
      'nMMM#MMMMMn',
      'nM.......Mn',
      'nM.#...#.Mn',
      'nM.......#n',
      'nM......xMn',
      'nM.......Mn',
      'nM.#...#.Mn',
      'nM.......Mn',
      'nMMMMM#MMMn',
      'nnnnnnnnnnn'
    ],
    hero: { u: -3, v: 0 }, allies: [{ u: -3, v: -1 }, { u: -3, v: 1 }, { u: -3, v: 2 }],
    enemies: [
      { id: 'k1', kind: 'snowKobold', u: 2, v: -1, hp: 1.7, ct: 22, hold: 1 },
      { id: 'k2', kind: 'snowKobold', u: 2, v: 1, hp: 1.7, ct: 22, hold: 1 },
      { id: 'k3', kind: 'snowKobold', u: 1, v: 3, hp: 1.7, ct: 26, hold: 2 },
      { id: 'k4', kind: 'snowKobold', u: 1, v: -3, hp: 1.7, ct: 26, hold: 2 },
      { id: 'w1', kind: 'frostWolf', u: 2, v: -3, hp: 1.6, ct: 24, hold: 1 },
      { id: 'w2', kind: 'frostWolf', u: 2, v: 3, hp: 1.6, ct: 24, hold: 1 }
    ],
    wind: { push: 3, dirs: ['W', 'N', 'W', 'S'], warm: 1, snow: 99, ball: 0, keep: 2, fires: [{ id: 'top', name: 'ไฟสัญญาณ', u: 2, v: 0, at: { u: 3, v: 0 } }] },
    intro: [{ who: null, text: 'บนยอดหอลมแรงจนต้องคุกเข่าเดิน เตาสัญญาณยังตั้งอยู่ริมขอบ โคโบลด์สี่ตัวกำลังงัดขาเหล็กของมันออกทีละข้าง โดยมีหมาป่าสองตัวเฝ้าให้' }],
    hints: ['ชนะได้โดยล้มศัตรูทั้งหมด หรือจุดไฟสัญญาณค้างไว้ 2 รอบ', 'บนยอดหอลมแรงกว่าข้างล่าง ผลัก 3 ช่อง · ลูกศรบอกทิศของรอบถัดไป · หลังหินหรือข้างกองไฟไม่โดนลม', FIRE_HINT]
  };
  const windKin = (sc, tag, w, hint) => ({ ...sc, id: sc.id + tag, look: sc.look || sc.id, wind: { ...sc.wind, ...w }, hints: [...sc.hints, hint] });
  const early = sc => windKin(sc, 'Early', { start: 4 }, 'มาถึงก่อนพายุ: ลมเริ่มพัดในรอบที่ 4'), far = sc => windKin(sc, 'Far', { far: true }, 'เห็นแนวหิมะจากหอสัญญาณที่สาม: รู้ทิศลมล่วงหน้า 2 รอบ'), men = sc => windKin(sc, 'Men', { men: 2 }, 'ทหารสองคนถือโล่อยู่บนกำแพง ช่วยบังหิมะให้กองไฟได้ 2 ครั้ง');
  const fortWallEarly = early(fortWall), fortWallFar = far(fortWall), fortWallEarlyFar = far(fortWallEarly), fortYardEarly = early(fortYard), fortYardFar = far(fortYard), fortYardEarlyFar = far(fortYardEarly), fortTowerFar = far(fortTower), snowFortMen = men(snowFort), snowFortFar = far(snowFort), snowFortMenFar = far(snowFortMen);
  const rootHallSoft = { ...rootHall, id: 'rootHallSoft', shore: { ...rootHall.shore, wood: 1 }, hints: rootHall.hints.map(h => h.replace('ไม้ 1 ต้นรับได้ 2 ครั้ง', 'ไม้ล้มที่เก็บมารับได้ครั้งเดียว')) };
  /* v98.1669 · the last room remembers (js/deep-mine.js sceneId):
       Freed = three or more miners were brought out first: nobody feeds the root in the middle, it is already dead, and the hunger itself is thinner
       Voice = the collar was opened for nothing in return: Serrien holds the black thread once, so Mip's dark shape breaks sooner
       Seal  = Serrien put his last strength into the founder's seal and is gone: no voice in this fight, the seal answers instead */
  const pitKin = (sc, tag, o) => ({ ...sc, id: sc.id + tag, look: 'hungerPit', ...o });
  const pitFreed = sc => pitKin(sc, 'Freed', { enemies: sc.enemies.filter(e => e.id !== 'rootC').map(e => e.boss ? { ...e, hp: .62 } : e),
    intro: [sc.intro[0], { who: 'darren', text: 'ปมกลางห้องแห้งไปแล้ว… คนที่เจ้าพาขึ้นไป มันเคยกินจากพวกเขา เหลืออีกสองปม ตัดให้หมดก่อน แล้วค่อยฟันตัวมัน' }, ...sc.intro.slice(2)],
    hints: [sc.hints[0], 'เหลือปมหิว 2 จุด: ห้องข้างตะวันตก และปลายโถงตะวันออก — ตัดปมข้างไหน อุโมงค์ข้างนั้นก็เงียบ', ...sc.hints.slice(2)] });
  const pitVoice = sc => pitKin(sc, 'Voice', { enemies: sc.enemies.map(e => e.id === 'mipDark' ? { ...e, hp: .4 } : e),
    intro: [...sc.intro, { who: 'mage', emo: 'worry', text: 'แสงสีฟ้าลอยไปหยุดหน้าร่างดำนั้น "ข้าจะจับเส้นนี้ไว้ให้ ได้ครั้งเดียว… มันจะเหลือแรงสู้เจ้าน้อยลง"' }],
    hints: [...sc.hints, 'เซอร์เรียนจับเส้นที่ผูก Mip ไว้: ร่างดำของ Mip แตกง่ายกว่าเดิม'] });
  const pitSeal = sc => pitKin(sc, 'Seal', { talk: { ...sc.talk, reveal: [sc.talk.reveal[0], { who: null, text: 'ตราในมือคุณอุ่นขึ้นมาเอง ไม่มีเสียงใครบอกว่าทำถูกหรือผิด มีแต่แสงจางๆ ที่ชี้ไปตามเส้นสีดำ' }, sc.talk.reveal[2]] } });
  const hungerPitFreed = pitFreed(hungerPit), hungerPitVoice = pitVoice(hungerPit), hungerPitSeal = pitSeal(hungerPit), hungerPitFreedVoice = pitVoice(hungerPitFreed), hungerPitFreedSeal = pitSeal(hungerPitFreed);
  /* v98.1679 · who comes down with the hero (js/endings.js helpers · scene id 'hungerPitFreed.north.village'): each group does ONE thing, once it is there nobody has to command it.
       crown = Darren's shields hold the tunnels: the beasts come two waves later · light = the lamps thin the feeding: the shielded boss takes more · shadow = the hunters cut the veins at night: a root feeds less
       north = the pilgrims throw from the stairs every third round · village = bandages from Fernvale every fourth round */
  const PIT_HELP = {
    crown: sc => ({ waves: { ...sc.waves, first: sc.waves.first + sc.waves.everyRounds * 2 }, says: { who: 'darren', text: 'ข้าพาโล่มาสองบาน จะยันปากอุโมงค์ไว้ให้นานที่สุด ข้างหลังเจ้าจะเงียบไปอีกพักใหญ่' }, hint: 'อัศวินของดาร์เรนยันอุโมงค์ไว้: สัตว์ทมิฬมาช้าลงสองระลอก' }),
    /* v98.1682 · the men in the dull armour tire (js/deep-mine.js tired): one wave held, and the flask of the one who cannot get up */
    crownTired: sc => ({ waves: { ...sc.waves, first: sc.waves.first + sc.waves.everyRounds }, aid: { kind: 'mend', first: 6, every: 99, part: .15, text: 'ยาของอัศวินที่ลุกไม่ไหว' }, says: { who: 'darren', emo: 'worry', text: 'ข้าพามาสองคน แต่คนหนึ่งนั่งลงตั้งแต่บันไดขั้นที่ยี่สิบแล้ว เกราะชุดใหม่นั่น… เขาฝากยาไว้ให้เจ้า บอกว่าเขาคงไม่ได้ใช้' }, hint: 'อัศวินที่สวมเกราะชุดใหม่หมดแรงเร็ว: สัตว์ทมิฬมาช้าลงแค่ระลอกเดียว และรอบที่ 6 ทีมฟื้นเลือดเล็กน้อยครั้งเดียว' }),
    /* v98.1685 · the hero knows what it was called before (js/mip-name.js) */
    name: sc => ({ enemies: sc.enemies.map(e => e.id === 'mipDark' ? { ...e, hp: Math.round(e.hp * 60) / 100 } : e), says: { who: 'mip', pose: 'waver', text: 'คุณเรียกคำแรกของชื่อเก่า "เมียร์" ร่างดำชะงักกลางก้าว เหมือนมีใครเรียกมันจากอีกห้องหนึ่ง' }, hint: 'Mip จำต้นชื่อของตัวเองได้: ร่างดำของ Mip แตกง่ายขึ้น' }),
    /* v98.1798 · the knights Kier and the lead cut out of their armour (js/quests-kier.js mineNight) */
    knights: sc => ({ waves: { ...sc.waves, first: sc.waves.first + sc.waves.everyRounds }, says: { who: 'darren', text: 'คนที่เจ้าตัดเกราะออกให้เมื่อคืน เขาขอลงมาเอง ไม่มีเกราะสักคน แต่ขอยันปากอุโมงค์ให้หนึ่งรอบ' }, hint: 'อัศวินที่ออกจากเกราะได้ยันอุโมงค์ไว้: สัตว์ทมิฬมาช้าลงหนึ่งระลอก' }),
    /* v98.1804 · the people of the mountain road Olwen kept open (js/quests-olwen.js road) */
    texia: sc => ({ waves: { ...sc.waves, first: sc.waves.first + sc.waves.everyRounds }, says: { who: 'olwen', text: 'คนเท็กเซียยันปากอุโมงค์ให้หนึ่งรอบ พวกเขาไม่เคยลงเขามาช่วยใครเลยนะ รู้ไหม' }, hint: 'คนเท็กเซียยันอุโมงค์ไว้: สัตว์ทมิฬมาช้าลงหนึ่งระลอก' }),
    light: () => ({ rootShield: .65, says: { who: 'mierris', text: 'ตะเกียงของเราทำให้มันกินไม่ถนัด ฟันมันตอนนี้ยังไม่ดีที่สุด แต่ก็ไม่เสียเปล่าแล้ว' }, hint: 'ตะเกียงของผู้เฝ้าแสง: ก้อนหิวเจ็บมากขึ้นแม้ปมยังอยู่ (ลด 35% แทน 50%)' }),
    shadow: () => ({ rootHeal: 2, says: { who: 'lorrik', text: 'เราลงมาก่อนแล้วเมื่อคืน เส้นที่ป้อนมันขาดไปครึ่งหนึ่ง อีกครึ่งเจ้าจัดการเอง' }, hint: 'นักล่าเงาตัดเส้นเลี้ยงไว้: ปมหิวป้อนเลือดก้อนหิวน้อยลง' }),
    north: () => ({ aid: { kind: 'throw', first: 3, every: 3, part: .2, text: 'ผู้แสวงบุญขว้างหินจากบันได' }, says: { who: 'helga', text: 'พวกเราสู้ไม่เป็น แต่ขว้างหินเป็นทุกคน เจ้าอย่ายืนบังบันไดก็แล้วกัน' }, hint: 'คนของเฮลกาขว้างหินใส่ศัตรูที่อ่อนแรงที่สุดทุก 3 รอบ (ไม่โดนก้อนหิวและ Mip)' }),
    village: () => ({ aid: { kind: 'mend', first: 4, every: 4, part: .15, text: 'ผ้าพันแผลจากเฟิร์นเวล' }, says: { who: null, text: 'ก่อนลงมา มีคนวางตะกร้าไว้ที่หัวบันได ผ้าพันแผลม้วนเรียบร้อยทุกม้วน แบบที่คนเฟิร์นเวลม้วน' }, hint: 'ผ้าพันแผลจากเฟิร์นเวล: ทุก 4 รอบ ทีมฟื้นเลือดเล็กน้อย' })
  };
  const helped = {};
  function pitHelp(id) {
    if (helped[id]) return helped[id]; const [b, ...L] = id.split('.'), sc = SCENES[b]; if (!sc || sc.look !== 'hungerPit' && b !== 'hungerPit' || !L.length || L.some(h => !PIT_HELP[h])) return null;
    let o = { ...sc, look: 'hungerPit' }; const aids = [];
    for (const h of L) { const { says, hint, aid, ...x } = PIT_HELP[h](o); if (aid) aids.push(aid); o = { ...o, ...x, intro: [...o.intro, says], hints: [...o.hints, hint] } }
    return helped[id] = { ...o, id, aids };
  }
  /* ===================================================================================================
     v98.1725 · ดันเจียนข้างทาง ถ้ำจ่าฝูง (js/dungeons.js) — three rooms that are WALKED first and fought in second (js/dungeon-walk.js): the hero enters at the start cells,
       and the foes listed here only come out when the walk meets them. Without &walk= each room is an ordinary fixed fight, so the bots and the picture checks can play it.
       O = the closed cell of a thing of the room (chest, camp fire), dressed in js/field-r19-scenes.js
     denMouth: open ground with a rock in the middle · denHall: a narrow west passage and a wide east one round a rock wall · denLair: the pack leader on its ledge, a low middle and two side ramps
     =================================================================================================== */
  const denMouth = {
    id: 'denMouth', name: 'ปากถ้ำจ่าฝูง', R: 7, biome: 'forest', obj: { type: 'rout' },
    map: [
      'MMMMMMMMMMMMMMM',
      'MMMMMM...MMMMMM',
      'MMMMm.....mMMMM',
      'nMMm.+....1mMMn',
      'nMm....m..11OMn',
      'nm....mmm..11mn',
      'nm+...#mm...1mn',
      'n......#...+..n',
      '#..~~.........#',
      '#.~~~...#.....n',
      '##.~~..###..+##',
      'n##....+##..##n',
      'nn#.........#nn',
      'nn##.......##nn',
      'nnnn#.....#nnnn'
    ],
    hero: { u: 0, v: 6 }, allies: [{ u: -1, v: 6 }, { u: 1, v: 6 }, { u: 0, v: 7 }],
    enemies: [{ id: 'w1', kind: 'wolf', u: -4, v: -2, hp: .8, ct: 20 }, { id: 'w2', kind: 'wolf', u: 4, v: 0, hp: .8, ct: 12 }],
    intro: [], hints: []
  };
  const denHall = {
    id: 'denHall', name: 'โพรงรอยเล็บ', R: 7, biome: 'hills', obj: { type: 'rout' },
    map: [
      'nnnnnnnnnnnnnnn',
      'nMMMMMMMM...MMn',
      'nMMMm..mM...mMn',
      'nMMm....mm...Mn',
      'nMm..+...+...Mn',
      'nM.......mm..mn',
      'nM..m..+.mM...n',
      'nM.mMm..mMM.+.n',
      'nm.mMMmmMMm...n',
      'n..mMMMMMm...mn',
      'n...mMMMm....Mn',
      'nm+..mmm..~~.Mn',
      'nMm.......~.mMn',
      'nMMO.....+.mMMn',
      'nnMMnn...MMMnnn'
    ],
    hero: { u: 0, v: 6 }, allies: [{ u: -1, v: 6 }, { u: 1, v: 6 }, { u: 0, v: 7 }],
    enemies: [{ id: 'w1', kind: 'wolf', u: -4, v: -2, hp: .85, ct: 18 }, { id: 'w2', kind: 'wolf', u: 5, v: 0, hp: .85, ct: 24 }, { id: 'w3', kind: 'wolf', u: 4, v: -3, hp: .7, ct: 8 }],
    intro: [], hints: []
  };
  const denLair = {
    id: 'denLair', name: 'รังจ่าฝูง', R: 7, biome: 'hills', noFlee: true, obj: { type: 'boss' },
    map: [
      'nnnnnnnnnnnnnnn',
      'nMMMMMMMMMMMMMn',
      'nMMO22222b2MMMn',
      'nMm.12222221mMn',
      'nM..1222222..Mn',
      'nM..mm11mmm..mn',
      'nm...m11mb....n',
      'n.............n',
      'n..+.....#..+.n',
      'nm..mm..~~#...n',
      'nM..mMm.~~...mn',
      'nMm..mm.....mMn',
      'nMMm.....+.mMMn',
      'nMMMm.....mMMMn',
      'nnnnnn...nnnnnn'
    ],
    hero: { u: 0, v: 6 }, allies: [{ u: -1, v: 6 }, { u: 1, v: 6 }, { u: 0, v: 7 }],
    enemies: [
      { id: 'boss', kind: 'wolf', u: 0, v: -4, boss: true, hp: 4, name: 'จ่าฝูง', ct: 10, hold: 7, post: 'pack' },
      { id: 'w1', kind: 'wolf', u: -4, v: -2, hp: 1.1, ct: 24, hold: 6, post: 'pack' }, { id: 'w2', kind: 'wolf', u: 5, v: -1, hp: 1.1, ct: 16, hold: 6, post: 'pack' },
      { id: 'w3', kind: 'wolf', u: 3, v: -4, hp: 1.1, ct: 6, hold: 6, post: 'pack' }
    ],
    intro: [], hints: []
  };

  /* ===================================================================================================
     v98.1772 · the yard behind the guild (side quest "ตราสาย Guardian"): hold a gap while four children walk behind you (sc.passing).
     Nobody counts kills. At the start of every round from the 2nd, one child reaches the far fence (st.passing.n); all of them there = win (st.wonBy = 'passed').
     A goat on the children's path (the gold cells, obj defend) = lost. More goats come out of the pen while the children walk. With no goat left standing the children still finish their walk.
     =================================================================================================== */
  const guardYard = {
    id: 'guardYard', name: 'ลานหลังสมาคม', R: 6, biome: 'grass', poi: 'town', obj: { type: 'defend', turns: 99, cells: [-2, -1, 0, 1, 2].map(u => ({ u, v: 4 })), leash: 4, text: 'กันช่องรั้วไว้จนเด็กเดินถึงรั้วครบ 4 คน' }, noFlee: true,
    map: [
      'xxxxxxxxxxxxx',
      'xf.........fx',
      'x...........x',
      'x..k.....y..x',
      'x...........x',
      'x...........x',
      'x+.........+x',   // v 0
      'xffff...ffffx',   // v 1 · the gap: three cells wide
      'x...........x',
      'x...........x',
      'x...........x',   // v 4 · the children's path
      'xfffffffffffx',
      'xxxxxxxxxxxxx'
    ],
    hero: { u: 0, v: 2 }, allies: [{ u: -1, v: 2 }, { u: 1, v: 2 }, { u: 0, v: 3 }],
    enemies: [
      { id: 'g1', kind: 'goat', u: -2, v: -4, hp: 1, name: 'แพะในคอก', ct: 14 },
      { id: 'g2', kind: 'goat', u: 1, v: -4, hp: 1, name: 'แพะในคอก', ct: 18 },
      { id: 'g3', kind: 'goat', u: 2, v: -3, hp: 1, name: 'แพะในคอก', ct: 10 }
    ],
    passing: { n: 4, from: 2, row: 4, u0: -5, u1: 5 },
    waves: { kind: 'goat', first: 3, everyRounds: 1, per: 1, cap: 4, count: 2, mouths: [{ u: -4, v: -4 }] },
    waveHint: 'ยังมีแพะอีกตัวกำลังวิ่งออกจากคอก', waveSay: 'แพะวิ่งออกจากคอกมาอีกตัว!', waveLog: 'แพะวิ่งออกจากคอก',
    intro: [{ who: null, text: 'เชือกคอกขาด แพะทั้งฝูงหันมาพร้อมกัน เด็กสี่คนยืนตัวแข็งอยู่ข้างหลังคุณ รั้วที่ปลอดภัยอยู่อีกฝั่งของลาน' }],
    hints: [
      'ไม่ต้องล้มแพะให้หมด ยืนอุดช่องรั้วสามช่องไว้ เด็กจะเดินถึงรั้วรอบละหนึ่งคน',
      'ถ้าแพะเหยียบช่องสีทองที่เด็กเดินอยู่ เด็กจะปีนรั้วหนี แล้วต้องลองใหม่',
      'มีแพะวิ่งออกจากคอกมาเพิ่มอีกสองตัว · การ์ดป้องกันช่วยให้ยืนได้นานขึ้น'
    ]
  };

  /* ===================================================================================================
     v98.1775 · side quest "ค่าหัวผู้หนีทัพ" (js/side-quests.js · Bram, part 2): talk a man round while the others hold the door (sc.sway)
     Edwin stands in the last stall. Whoever of the team stands on a gold cell at the start of a round talks to him: Bram counts 2, anyone else 1 (one voice at a time), and cannot strike that round. `need` reached = he lays the sword down = win (st.wonBy = 'calm').
     A hunter on a gold cell takes him = lost. Nobody counts kills. Barn reached first = the team already holds the door; reached last = the hunters are close and the team stands outside.
     =================================================================================================== */
  const BARN = [
    'xxxxxxxxxxxxx',
    'xyyyxxxxxyyyx',   // v -5 · Edwin at (0,-5)
    'xyyff...ffyyx',   // v -4 · the gold cells
    'x..ff...ff..x',
    'x..fff..ff..x',   // v -2 · the stall's door: two cells wide
    'x...........x',
    'x.k.......r.x',   // v 0
    'x...........x',
    'x..y.....y..x',
    'x...........x',
    'xk.........kx',
    'xxxx.....xxxx',   // v 5 · the barn's door
    'xxxxxxxxxxxxx'
  ];
  const SWAY = { at: { u: 0, v: -5 }, name: 'เอ็ดวิน', pic: 'assets/enemies/soldier.webp', best: 'bram', bestN: 2, lines: [
    ['bram', 'วางลงก่อน เดี๋ยวบาดมือตัวเอง', 'เอ็ดวิน: อย่าเข้ามา ข้าไม่กลับไป!'], ['bram', 'ข้าไม่ได้มาพาเจ้ากลับ ข้ามายืนตรงนี้เฉยๆ', 'เอ็ดวิน: ... บรัม?'], ['bram', 'หันมามองข้า ไม่ต้องมองพวกนั้น', 'เอ็ดวิน: มือข้าสั่น ข้าวางไม่ลง']] };
  const barnBase = { R: 6, biome: 'grass', poi: 'town', noFlee: true, map: BARN,
    waveHint: 'ได้ยินเสียงม้าอีกตัวข้างนอก', waveSay: 'คนของนักล่าค่าหัวตามมาอีกคน!', waveLog: 'คนของนักล่าค่าหัวเข้ามาทางประตูโรงนา' };
  const barnHints = w => [w, 'บรัมจะเดินไปคุยเอง ช่องสีทองคือที่ยืนคุย คนที่คุยอยู่โจมตีไม่ได้ในรอบนั้น', 'ถ้านักล่าค่าหัวเหยียบช่องสีทอง เขาจะลากเอ็ดวินไป แล้วต้องลองใหม่ · ยืนอุดช่องคอกสองช่องไว้'];
  const barnEarly = { ...barnBase, id: 'barnEarly', name: 'โรงนาร้าง · มาถึงก่อน',
    obj: { type: 'defend', turns: 99, cells: [0, -1, 1].map(u => ({ u, v: -4 })), leash: 3, text: 'กันช่องคอกไว้จนบรัมพูดให้เอ็ดวินวางดาบ' },
    hero: { u: 0, v: -2 }, allies: [{ u: 1, v: -2 }, { u: 0, v: -3 }, { u: 1, v: -3 }], at: { bram: { u: 0, v: -4 } },
    enemies: [{ id: 'hunter', kind: 'bandit', u: 0, v: 4, hp: 1.3, name: 'นักล่าค่าหัว', ct: 10 }, { id: 'man1', kind: 'bandit', u: -2, v: 5, hp: .8, name: 'คนของนักล่าค่าหัว', ct: 4 }],
    sway: { ...SWAY, need: 6 }, waves: { kind: 'bandit', first: 4, everyRounds: 1, per: 1, cap: 4, count: 1, mouths: [{ u: 1, v: 5 }] },
    intro: [{ who: null, text: 'คุณมาถึงก่อน เอ็ดวินยืนหลังชนฝา ถือดาบยามด้วยมือที่สั่น ข้างนอกมีเสียงเกือกม้าใกล้เข้ามา' }],
    hints: barnHints('ไม่ต้องล้มใคร กันช่องคอกไว้จนเอ็ดวินยอมฟัง') };
  const barnLate = { ...barnBase, id: 'barnLate', name: 'โรงนาร้าง · มาถึงทีหลัง',
    obj: { type: 'defend', turns: 99, cells: [0, -1, 1].map(u => ({ u, v: -4 })), leash: 5, text: 'แทรกเข้าไปกันช่องคอก แล้วให้บรัมพูดกับเอ็ดวิน' },
    hero: { u: 0, v: -1 }, allies: [{ u: 1, v: -1 }, { u: -1, v: -1 }, { u: 2, v: -1 }], at: {},
    enemies: [{ id: 'hunter', kind: 'bandit', u: 0, v: 3, hp: 1.3, name: 'นักล่าค่าหัว', ct: 14 }, { id: 'man1', kind: 'bandit', u: -2, v: 2, hp: .8, name: 'คนของนักล่าค่าหัว', ct: 8 }, { id: 'man2', kind: 'bandit', u: 3, v: 3, hp: .8, name: 'คนของนักล่าค่าหัว', ct: 6 }],
    sway: { ...SWAY, need: 8 },
    intro: [{ who: null, text: 'ม้าของนักล่าค่าหัวผูกอยู่หน้าประตูแล้ว คุณวิ่งแทรกเข้าไปยืนระหว่างเขากับคอกในสุด เอ็ดวินยกดาบยามขึ้นใส่ทุกคนพร้อมกัน' }],
    hints: barnHints('พวกเขามากันครบแล้ว อุดช่องคอกให้ทัน แล้วซื้อเวลาให้บรัมพูด') };
  /* v98.1775 · "เวรยามคืนหนึ่ง" (Guardian, part 2): the third watch. Stayed at the post = the pack is met at the gap of the fence; went to listen at the mine = the wolves are already among the tents */
  const watchFence = { id: 'watchFence', name: 'รั้วค่ายคนงาน · ยามสาม', R: 6, biome: 'hills', noFlee: true,
    obj: { type: 'defend', turns: 6, cells: [-1, 0, 1].map(u => ({ u, v: 4 })), leash: 4, text: 'กันช่องรั้วไว้ 6 รอบ อย่าให้หมาป่าถึงหน้าเต็นท์' },
    map: ['xxxxxxxxxxxxx', 'x...........x', 'x..a.....e..x', 'x...........x', 'x.....+.....x', 'x...........x', 'x...........x', 'xffff...ffffx', 'x...........x', 'x...........x', 'xt.........tx', 'xxtx.....xtxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 2 }, allies: [{ u: -1, v: 2 }, { u: 1, v: 2 }, { u: 0, v: 3 }],
    enemies: [{ id: 'w1', kind: 'wolf', u: -2, v: -4, ct: 10 }, { id: 'w2', kind: 'wolf', u: 0, v: -5, ct: 14 }, { id: 'w3', kind: 'wolf', u: 2, v: -4, ct: 6 }],
    waves: { kind: 'wolf', first: 3, everyRounds: 2, per: 1, cap: 4, count: 2, mouths: [{ u: 0, v: -5 }] },
    waveHint: 'มีเสียงหอนตอบมาจากเชิงเขา', waveSay: 'หมาป่ามาเพิ่มอีกตัว!', waveLog: 'หมาป่าลงมาจากเชิงเขา',
    intro: [{ who: null, text: 'ทั้งฝูงมาพร้อมกัน แต่คุณยืนอยู่ที่ช่องรั้วก่อนแล้ว ข้างหลังมีเต็นท์เรียงกัน และไม่มีใครตื่น' }],
    hints: ['ยืนอุดช่องรั้วสามช่องไว้ ครบ 6 รอบฟ้าจะสว่าง', 'ถ้าหมาป่าเหยียบช่องสีทองหน้าเต็นท์ จะต้องเริ่มยามสามใหม่', 'ล้มทั้งฝูงก่อนครบเวลาก็ผ่าน'] };
  const watchCamp = { id: 'watchCamp', name: 'กลางค่ายคนงาน · ยามสาม', R: 6, biome: 'hills', noFlee: true,
    obj: { type: 'survive', turns: 5, text: 'ยืนหยัดกลางค่าย 5 รอบ จนคนงานจุดคบครบ' },
    map: ['xxxxxxxxxxxxx', 'xff.......ffx', 'x...........x', 'x..t.....t..x', 'x...........x', 'x....t.t....x', 'x....t.t....x', 'x...........x', 'x...........x', 'x..t.....t..x', 'x...........x', 'xff.......ffx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 1 }, allies: [{ u: 0, v: -1 }, { u: 1, v: 1 }, { u: -1, v: 1 }],
    enemies: [{ id: 'w1', kind: 'wolf', u: -4, v: -4, ct: 4 }, { id: 'w2', kind: 'wolf', u: 4, v: -4, ct: 8 }, { id: 'w3', kind: 'wolf', u: -4, v: 4, ct: 0 }, { id: 'w4', kind: 'wolf', u: 4, v: 4, ct: 2 }],
    waves: { kind: 'wolf', first: 4, everyRounds: 2, per: 1, cap: 4, count: 1, mouths: [{ u: 0, v: -4 }] },
    waveHint: 'มีเสียงหอนตอบมาจากเชิงเขา', waveSay: 'หมาป่ามาเพิ่มอีกตัว!', waveLog: 'หมาป่าลอดรั้วเข้ามา',
    intro: [{ who: null, text: 'คุณวิ่งกลับมาถึงกลางค่าย หมาป่าเข้ามาทั้งสี่มุมแล้ว คนงานคนหนึ่งโผล่หัวออกจากเต็นท์แล้วรีบมุดกลับ' }],
    hints: ['อย่าให้โดนล้อม หันหลังชนเต็นท์ไว้ หมาป่าจะเข้าได้น้อยทาง', 'ครบ 5 รอบคนงานจะจุดคบล้อมค่ายเสร็จ แล้วหมาป่าจะหนี', 'ล้มทั้งฝูงก่อนครบเวลาก็ผ่าน'] };

  /* ===================================================================================================
     v98.1779 · side quest "แม่ที่ป่วย" (js/side-quests.js · Bram, part 3): lead one person out through the guards (sc.escort)
     He / she is not a unit: at the start of every round from the 2nd the person walks up to `step` cells after the hero and stops beside him. Standing on (or beside the hero on) a green cell = win, st.wonBy = that exit's id.
     A guard beside the person while nobody of the team stands beside = one grip; two rounds in a row = taken = lost. The guards marked `grab` and all who come later go for the person. Bram keeps beside the person by himself (an order to guard or follow wins over that).
     Left = short, most guards stand there. Right = long, fewer. …Late = you stayed past the second bell: one more guard, and help comes sooner. edwin… = Edwin walks out · mum… = his mother is taken home from the cell.
     =================================================================================================== */
  const GATE = [
    'xxxxxxxxxxxxx',
    'xf..........x',   // v -5 · right exit (4..5)
    'xf..........x',
    'x...ff.ff...x',   // v -3
    'x....k......x',
    'x...........x',   // v -1 · left exit (-5, -1..0)
    'x..ff...r...x',   // v 0
    'x...........x',
    'x..k.....+..x',
    'xff.......ffx',   // v 3
    'xxx.......xxx',
    'xxxx.....xxxx',   // v 5 · the door of the temple / the cell
    'xxxxxxxxxxxxx'
  ];
  const gateRun = (id, name, who, exits, late, text) => ({ id, name, R: 6, biome: 'grass', poi: 'town', noFlee: true, night: true, map: GATE,
    obj: { type: 'escort', cells: exits.flatMap(e => e.cells), text },
    hero: { u: 0, v: 3 }, allies: [{ u: -1, v: 3 }, { u: 1, v: 3 }, { u: 2, v: 4 }], at: { bram: { u: 0, v: 4 } },
    enemies: [
      { id: 'g1', kind: 'soldier', u: -4, v: -2, hp: .6, atkMul: .75, name: 'ยามประตูเหนือ', ct: 8 }, { id: 'g2', kind: 'soldier', u: -3, v: 1, hp: .6, atkMul: .75, name: 'ยามประตูเหนือ', ct: 4 },
      { id: 'g3', kind: 'soldier', u: 0, v: -3, hp: .6, atkMul: .75, name: 'ยามถือตะเกียง', ct: 10, grab: true },
      ...(late ? [{ id: 'g4', kind: 'soldier', u: 4, v: -1, hp: .6, atkMul: .75, name: 'ยามเวรสอง', ct: 6, grab: true }] : [])],
    escort: { ...who, at: { u: 0, v: 5 }, step: 3, hold: 2, exits, by: 'bram' },
    waves: { kind: 'soldier', first: late ? 3 : 4, everyRounds: 3, per: 1, cap: 4, count: 2, mouths: [{ u: 1, v: -5 }], as: { name: 'ยามเวรสอง', hpMul: .6, atkMul: .75 } },
    waveHint: 'มีเสียงฝีเท้าวิ่งลงบันไดหอ', waveSay: 'ยามเวรสองวิ่งลงมาอีกคน!', waveLog: 'ยามเวรสองวิ่งลงบันไดหอ',
    intro: [{ who: null, text: late ? 'ระฆังที่สองดังไปแล้ว ยามเต็มลานและทุกคนถือตะเกียง บรัมก้าวออกไปยืนข้างหน้าก่อนใคร' : 'ระฆังดังเร็วกว่าที่บรัมนับไว้ ยามวิ่งลงมาจากกำแพง บรัมก้าวออกไปยืนข้างหน้าก่อนใคร' }],
    hints: [who.name + 'จะเดินตามคุณรอบละ 3 ช่อง นำทางไปถึงช่องสีเขียวฝั่งใดก็ได้ ไม่ต้องล้มยาม', 'ให้มีคนของเรายืนติดกับ' + who.name + 'เสมอ ถ้ายามเข้าประชิดตอนไม่มีใครอยู่ข้าง ๆ สองรอบติดกัน จะถูกจับไป', exits.map(e => e.side + ' · ' + e.name).join(' — ')] });
  const EXIT_L = { id: 'post', side: 'ทางซ้าย', cells: [{ u: -5, v: -1 }, { u: -5, v: 0 }] }, EXIT_R = { id: 'pier', side: 'ทางขวา', cells: [{ u: 5, v: -5 }, { u: 4, v: -5 }] };
  const EDWIN = { name: 'เอ็ดวิน', pic: 'assets/enemies/soldier.webp', lines: ['บรัม เจ้าเลือดออก!', 'ข้างหลังเจ้า ข้ายังอยู่'] }, MUM = { name: 'แม่ของเอ็ดวิน', folk: { body: 'mother', head: 'silvercrop', dress: 'rose', seam: [0, 6] }, lines: ['ยายเดินได้ ไม่ต้องอุ้ม', 'พ่อตัวใหญ่ เลือดออกแล้วนะลูก'] };
  const EX_EDWIN = [{ ...EXIT_L, name: 'ป้อมยาม: ใกล้แต่ยามเยอะ เอ็ดวินจะมอบตัวกับบรัม' }, { ...EXIT_R, name: 'ท่าเรือ: ไกลแต่ยามน้อย เอ็ดวินจะลงเรือไปวิลโลว์ชอร์' }], EX_MUM = [{ ...EXIT_L, name: 'ตรงกลับวิหาร: ใกล้แต่ยามเยอะ' }, { ...EXIT_R, name: 'อ้อมทางท่าเรือ: ไกลแต่ยามน้อย' }];
  const edwinRun = gateRun('edwinRun', 'ลานประตูเหนือ · ขาออก', EDWIN, EX_EDWIN, false, 'พาเอ็ดวินไปถึงช่องสีเขียว ซ้ายป้อมยาม หรือขวาท่าเรือ'), edwinRunLate = gateRun('edwinRunLate', 'ลานประตูเหนือ · หลังระฆังที่สอง', EDWIN, EX_EDWIN, true, 'พาเอ็ดวินไปถึงช่องสีเขียว ซ้ายป้อมยาม หรือขวาท่าเรือ'),
    mumRun = gateRun('mumRun', 'ลานประตูเหนือ · ขากลับ', MUM, EX_MUM, false, 'พาแม่ของเอ็ดวินกลับวิหาร ถึงช่องสีเขียวฝั่งใดก็ได้'), mumRunLate = gateRun('mumRunLate', 'ลานประตูเหนือ · หลังระฆังที่สอง', MUM, EX_MUM, true, 'พาแม่ของเอ็ดวินกลับวิหาร ถึงช่องสีเขียวฝั่งใดก็ได้');

  /* ===================================================================================================
     v98.1779 · "โล่สองบาน" (js/side-quests.js · Guardian, part 3): the line the player put together by day is used the same night
     Five places beside the gate are the workers': every pair that fits holds one (tile f = a cupboard door, blocked), every missing pair leaves a gap the team has to watch. doorLine0 … doorLine5 = pairs that hold.
     =================================================================================================== */
  const LINE_AT = [-4, 4, -3, 3, -5], doorLine = n => { const held = LINE_AT.slice(0, n), row = 'x' + Array.from({ length: 11 }, (_, i) => i - 5).map(u => held.includes(u) ? 'f' : LINE_AT.includes(u) || Math.abs(u) < 2 ? '.' : 'f').join('') + 'x';
    return { id: 'doorLine' + n, name: 'แถวประตูตู้ · ตกดึก', R: 6, biome: 'hills', noFlee: true, night: true, workers: held.map(u => ({ u, v: 1 })),
      obj: { type: 'defend', turns: 6, cells: [0, -1, 1, -2, 2, -3, 3, -4, 4].map(u => ({ u, v: 4 })), leash: 4, text: 'กันแถวไว้ 6 รอบ อย่าให้ด้วงหินถึงช่องสีทองหน้าเต็นท์' },
      map: ['xxxxxxxxxxxxx', 'x...........x', 'x..a.....a..x', 'x...........x', 'x.....+.....x', 'x...........x', 'x...........x', row, 'x...........x', 'x...........x', 'x...........x', 'xt...t.t...tx', 'xxxxxxxxxxxxx'],
      hero: { u: 0, v: 2 }, allies: [{ u: -1, v: 2 }, { u: 1, v: 2 }, { u: 0, v: 3 }], at: {},
      enemies: [[-2, -4, 8], [0, -5, 12], [2, -4, 6], [1, -3, 4]].map(([u, v, ct], i) => ({ id: 'b' + i, kind: 'pest', u, v, ct, hp: 2, atkMul: 2, name: 'ด้วงหิน' })),
      waves: { kind: 'pest', first: 2, everyRounds: 1, per: 1, cap: 6, count: 3, mouths: [{ u: -4, v: -5 }, { u: 4, v: -5 }], as: { name: 'ด้วงหิน', hpMul: 2, atkMul: 2 } },
      waveHint: 'กองหินยังขยับอยู่ ข้างในมีอีก', waveSay: 'ด้วงหินมุดออกจากกองหินมาอีก!', waveLog: 'ด้วงหินมุดออกจากกองหิน',
      intro: [{ who: null, text: 'หินชั้นบนถล่มลงมาปิดทางเข้าค่าย รังที่อยู่ข้างในแตกออกพร้อมกัน' + (n ? ' ประตูตู้ ' + n + ' บานยกขึ้นตั้งก่อนที่ใครจะสั่ง' : ' คนงานถอยไปหลังเต็นท์กันหมด') }],
      hints: [n === 5 ? 'คนงานถือครบทุกช่อง เหลือช่องกลางให้ทีมของคุณ' : 'คนงานถือไว้ ' + n + ' ช่อง · ช่องที่ว่างอีก ' + (5 - n) + ' ช่องกับช่องกลาง คุณต้องคอยอุดเอง', 'ถ้าด้วงหินเหยียบช่องสีทอง จะต้องตั้งแถวใหม่', 'ครบ 6 รอบหรือล้มหมดทั้งรังก็ผ่าน'] } };
  const LINES6 = Object.fromEntries([0, 1, 2, 3, 4, 5].map(n => ['doorLine' + n, doorLine(n)]));

  /* ===================================================================================================
     v98.1796 · "คืนที่ประตูปิด" (js/bond-dark.js · Bram at −7): three travellers run from bandits towards the old gate that Bram is about to shut (sc.rescue)
     They are not units. Each crouches where he / she is until somebody of the team stands beside; from the next round on they run for the gate by themselves, `step` cells a round. A bandit beside one with nobody of the team beside = held, no step.
     All in before `turns` rounds are over, then the lead beside Bram = win, st.wonBy 'open'. Time over with somebody still outside = win, st.wonBy 'shut'. Bram does not leave the gate.
     =================================================================================================== */
  const closedGate = { id: 'closedGate', name: 'ด่านเก่าริมทาง · กลางดึก', R: 6, biome: 'grass', poi: 'town', noFlee: true, night: true,
    obj: { type: 'escort', cells: [{ u: 0, v: 3 }, { u: -1, v: 3 }, { u: 1, v: 3 }, { u: -1, v: 4 }, { u: 1, v: 4 }], text: 'พาคนเดินทางทั้งสามเข้าประตูให้ครบใน 5 รอบ แล้วไปยืนข้างบรัม' },
    map: ['xxxxxxxxxxxxx', 'x...........x', 'x..k........x', 'x......ff...x', 'x...........x', 'x.r.......k.x', 'x...........x', 'x...+...+...x', 'x...........x', 'x...........x', 'xffff...ffffx', 'xxxx.....xxxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 2 }, allies: [{ u: -1, v: 2 }, { u: 1, v: 2 }, { u: 0, v: 3 }], at: { bram: { u: 0, v: 4 } },
    enemies: [{ id: 'r1', kind: 'bandit', u: -4, v: -4, ct: 6 }, { id: 'r2', kind: 'bandit', u: 0, v: -5, ct: 10 }, { id: 'r3', kind: 'bandit', u: 4, v: -4, ct: 4 }],
    rescue: { turns: 5, step: 3, by: 'bram', people: [
      { name: 'คนส่งจดหมาย', at: { u: -4, v: 0 }, folk: { body: 'courier', head: 'twists', dress: 'rust', tone: 'brown', hair: 'm-black' } },
      { name: 'หญิงแบกห่อผ้า', at: { u: 0, v: -3 }, folk: { body: 'mother', head: 'silvercrop', dress: 'rose', seam: [0, 6] } },
      { name: 'คนขายหม้อ', at: { u: 4, v: 0 }, folk: { body: 'carpenter', head: 'flatcap', dress: 'wine', tone: 'deep', scarf: 'umberc' } }] },
    intro: [{ who: null, text: 'เสียงวิ่งบนถนนดิน คนเดินทางสามคนหนีโจรมาทางด่าน บรัมยืนอยู่ที่ช่องประตูแล้ว มือข้างหนึ่งจับบานไม้' }, { who: 'bram', text: 'ประตูต้องปิด … ข้ารู้ว่ามันต้องปิด' }],
    hints: ['ให้ใครสักคนในทีมไปยืนติดกับคนเดินทาง เขาจะลุกวิ่งเข้าประตูเอง รอบละ 3 ช่อง', 'ถ้าโจรประชิดเขาโดยไม่มีคนของเราอยู่ข้าง ๆ เขาจะวิ่งไม่ได้', 'ครบ 5 รอบบรัมจะปิดประตู'] };

  /* ===================================================================================================
     v98.1797 · "ประตูที่เปิดไว้" (js/side-quests.js · Bram, part 5): two leaves of stone slide together, Bram stands between them (sc.rescue, like closedGate, with `strain` instead of a number of rounds)
     strain = what he can still bear: −1 a round, no loss in every second round while a friend stands beside him, −1 more while a soldier (sc.rescue.push) stands there and pushes. 0 = the door shuts, whoever is out is out.
     Three rooms: near = three people, middle = two hurt ones who walk 2 cells a round, far = two behind a grating, the warder has the key (person.lock = his id). Reaching one of a group (person.group) gets the whole group up.
     stoneDoorHelp = the soldiers of part 4 hold the right leaf (more strain) · stoneDoorShut = they come down to close it and are only driven back, never killed · '<id>.b0110000' = going back once for those still inside (1 = still there).
     =================================================================================================== */
  const CAPTIVES = [
    { group: 'near', name: 'คนขุดแร่หนุ่ม', at: { u: 3, v: 1 }, step: 3, folk: { body: 'courier', head: 'twists', dress: 'rust', tone: 'brown', hair: 'm-black' } },
    { group: 'near', name: 'หญิงแบกแร่', at: { u: 4, v: 1 }, step: 3, folk: { body: 'mother', head: 'silvercrop', dress: 'slate', seam: [0, 6] } },
    { group: 'near', name: 'ชายถือตะเกียงดับ', at: { u: 4, v: 2 }, step: 3, folk: { body: 'lamplighter', head: 'goatee', dress: 'slate', tone: 'olive' } },
    { group: 'mid', name: 'ชายขาเจ็บ', at: { u: -4, v: -1 }, step: 2, folk: { body: 'carpenter', head: 'flatcap', dress: 'wine', tone: 'deep', scarf: 'umberc' } },
    { group: 'mid', name: 'ชายพันแขน', at: { u: -4, v: -2 }, step: 2, folk: { body: 'cobbler', head: 'moustache', dress: 'navy', tone: 'tan' } },
    { group: 'far', name: 'คนครัวของเหมือง', at: { u: 4, v: -5 }, step: 3, lock: 'keys', folk: { body: 'sweeper', head: 'topknot', dress: 'forest', tone: 'olive', hair: 'm-black' } },
    { group: 'far', name: 'ชายที่จำทางได้', at: { u: 5, v: -4 }, step: 3, lock: 'keys', folk: { body: 'cobbler', head: 'goatee', dress: 'rust', tone: 'olive' } }];
  const DOOR_WORDS = { all: 'ออกมาครบแล้ว ปล่อยได้แล้ว', gather: 'ทุกคนออกมาแล้ว · ไปบอกบรัมที่ประตู', shut: 'ข้า … ไม่ไหวแล้ว', shutAlone: 'บานหินเลื่อนมาชนกัน', left: (n, k) => 'ยังอยู่ข้างใน ' + n + ' คน · ข้ายังไหวอีก ' + k, inside: 'ลอดประตูออกมาแล้ว', bar: 'ศัตรูขวางอยู่', run: 'กำลังเดินไปที่ประตู', gate: (n, m, k) => `ออกมาแล้ว ${n}/${m} · บรัมยังทนได้อีก ${k}`, locked: 'ติดลูกกรง ต้องล้มผู้คุมที่ถือกุญแจก่อน' };
  const stoneDoor = (id, help) => ({ id, name: 'ทางลงชั้นล่าง · บานหินสองบาน', R: 6, biome: 'hills', poi: 'mine', look: 'stoneDoor', noFlee: true, ...(help ? { workers: [{ u: 1, v: 4 }, { u: 2, v: 4 }] } : {}),
    obj: { type: 'escort', cells: [{ u: 0, v: 2 }, { u: -1, v: 3 }, { u: 1, v: 3 }], text: 'พาคนทั้งเจ็ดออกมาก่อนบรัมหมดแรง แล้วไปยืนข้างเขา' },
    map: ['xxxxxxxxxxxxx', 'xxxxxxx.....x', 'xxxxxxx.....x', 'xxxxxx..xxxxx', 'x....x..xxxxx', 'x.......xxxxx', 'x....x..x...x', 'xxxxxx......x', 'xxx.....x...x', 'x...........x', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 1 }, allies: [{ u: -1, v: 2 }, { u: 1, v: 2 }, { u: 1, v: 3 }], at: { bram: { u: 0, v: 3 } },
    enemies: [{ id: 'm1', kind: 'murk', u: 0, v: -2, hp: .7, ct: 6 }, { id: 'm2', kind: 'murk', u: -3, v: 0, hp: .7, ct: 8 }, { id: 'm3', kind: 'bat', u: 4, v: 0, ct: 4 }, { id: 'keys', kind: 'soldier', u: 2, v: -4, ct: 2, name: 'ผู้คุมถือกุญแจ', hp: .5, atkMul: .75, hold: 1 }],
    rescue: { strain: help ? 14 : 12, by: 'bram', words: DOOR_WORDS, people: CAPTIVES, ...(help ? {} : { push: 'ทหารด่าน' }) },
    ...(help ? {} : { waves: { kind: 'soldier', first: 3, everyRounds: 2, per: 1, cap: 4, count: 2, mouths: [{ u: -5, v: 3 }, { u: 5, v: 3 }], as: { name: 'ทหารด่าน', hpMul: .6, atkMul: .75 } },
      waveHint: 'มีเสียงรองเท้าทหารลงมาจากบันไดข้าง', waveSay: 'ทหารด่านมาปิดประตูตามคำสั่ง!', waveLog: 'ทหารด่านวิ่งลงมาจากบันไดข้าง' }),
    intro: [{ who: null, text: 'บานหินสองบานเลื่อนเข้าหากัน บรัมทิ้งค้อน เอาโล่ขัดบานซ้าย แล้วเอาหลังยันบานขวา ช่องที่เหลือกว้างเท่าตัวเขาพอดี' }, { who: 'bram', text: 'บานนี้ไม่มีกว้านฝั่งเรา … ดี ข้าเบื่อกว้านแล้ว' },
      ...(help ? [{ who: null, text: 'ทหารสองนายวิ่งมาถึง คนหน้าสุดคือคนที่เคยปล่อยมือจากกว้าน เขาไม่ได้ถามอะไร แค่เอาไหล่ยันบานขวา' }] : [])],
    hints: ['เดินไปยืนติดคนในห้องไหน คนทั้งห้องจะลุกเดินออกมาเอง · ห้องขวาใกล้ ห้องซ้ายมีคนเจ็บเดินช้า ห้องบนผู้คุมถือกุญแจ', 'บรัมเหนื่อยลงทุกรอบ ถ้ามีเพื่อนยืนติดเขาไว้ เขาจะทนได้นานขึ้น', help ? 'ทหารด่านช่วยยันบานขวาอยู่ บรัมทนได้นานกว่าปกติ' : 'ทหารจะลงมาดันบานปิด อย่าให้เข้าถึงตัวบรัม'] });
  const stoneDoorHelp = stoneDoor('stoneDoorHelp', true), stoneDoorShut = stoneDoor('stoneDoorShut', false), backs = {};
  /* the one way back in: only those still there, the warder is gone, two shadows, half of the strength */
  function doorBack(id) {
    if (backs[id]) return backs[id]; const m = /^(stoneDoorHelp|stoneDoorShut)\.b([01]{7})$/.exec(id); if (!m || !m[2].includes('1')) return null; const b = m[1] === 'stoneDoorHelp' ? stoneDoorHelp : stoneDoorShut, { waves, ...o } = b;
    return backs[id] = { ...o, id, enemies: [{ id: 'm1', kind: 'murk', u: 0, v: -2, ct: 6 }, { id: 'm2', kind: 'murk', u: 1, v: 0, ct: 8 }], obj: { ...b.obj, text: 'พาคนที่เหลือออกมาก่อนบรัมหมดแรง แล้วไปยืนข้างเขา' },
      rescue: { ...b.rescue, push: null, strain: 7, people: CAPTIVES.filter((p, i) => m[2][i] === '1').map(({ lock, ...p }) => p) },
      intro: [{ who: 'bram', text: 'ข้านับแล้ว ยังไม่ครบ … ไปเถอะ ข้ายืนได้อีกรอบเดียว' }], hints: ['ทุกคนที่เหลือเดินออกมาเองเมื่อมีคนไปถึง', 'เที่ยวนี้เที่ยวสุดท้าย'] };
  }

  /* ===================================================================================================
     v98.1798 · Kier (js/bond-dark.js · js/quests-kier.js). Three small rules, told in the goal line (goalLine):
     sc.beside {who, turns} "kierAlone": he fights alone in the ravine and does not move away. The lead beside him before `turns` rounds are over = st.wonBy 'open', else 'shut'. The fight always goes on until the foes are down.
     sc.trial {who, boss} "kierTrial": the knights' trial ground. When the captain falls: Kier beside him, or two cells away with the lead not beside him = wonBy 'led', else 'mine'.
     sc.locked {turns} "knightNight": men in armour that does not open. Their HP are the straps (two, Kier three) (straps in js/flat-battle.js hurt): one is cut by every hit from the side or the back, nothing else does anything, nobody dies.
       After `turns` rounds those still locked walk down into the mine: wonBy 'free' (all out) or 'some' (st.freed = how many got out). knightNightFew = one of them had been warned · knightNightKier(Few) = Kier is one of them.
     =================================================================================================== */
  const kierAlone = { id: 'kierAlone', name: 'ซอกเขาเหนือค่าย', R: 6, biome: 'hills', noFlee: true, look: 'watchFence',
    obj: { type: 'rout', text: 'ฝ่าไปยืนข้างเคียร์ก่อนครบ 4 รอบ แล้วล้มศัตรูให้หมด' },
    map: ['xxxxxxxxxxxxx', 'xxx.......xxx', 'xx.........xx', 'x...........x', 'x...........x', 'x...........x', 'xxx..xxx..xxx', 'xx...xxx...xx', 'x...........x', 'x...........x', 'xx.........xx', 'xxx.......xxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 4 }, allies: [{ u: -1, v: 4 }, { u: 1, v: 4 }, { u: 0, v: 5 }], at: { kier: { u: 0, v: -3 } },
    enemies: [{ id: 'm1', kind: 'murk', u: -2, v: -4, hp: .7, atkMul: .8, ct: 6 }, { id: 'm2', kind: 'murk', u: 2, v: -4, hp: .7, atkMul: .8, ct: 4 }, { id: 'm3', kind: 'murk', u: 0, v: -5, hp: .7, atkMul: .8, ct: 2 }, { id: 'm4', kind: 'murk', u: -3, v: 1, hp: .7, atkMul: .8, ct: 8 }, { id: 'm5', kind: 'murk', u: 3, v: 1, hp: .7, atkMul: .8, ct: 8 }],
    beside: { who: 'kier', turns: 4 },
    intro: [{ who: null, text: 'ซอกเขาแคบลงแล้วกว้างออก เคียร์อยู่ไกลสุดตรงกลาง ล้อมด้วยเงาดำสามตัว เขาไม่ได้ร้องเรียกใคร' }, { who: 'kier', text: 'ข้าทำเองได้!' }],
    hints: ['ช่องซ้ายกับช่องขวามีตัวขวางช่องละหนึ่ง เลือกทางเดียวแล้วฝ่าไปให้ถึงเขา', 'ไปยืนติดเคียร์ให้ทันก่อนครบ 4 รอบ ช่องไหนข้างเขาก็ได้'] };
  const kierTrial = { id: 'kierTrial', name: 'สนามทดสอบของกองอัศวินเหมือง', R: 6, biome: 'snow', poi: 'town', noFlee: true, look: 'guardYard',
    obj: { type: 'rout', text: 'ล้มคนของกองให้ครบ ใครยืนข้างหัวหน้าตอนเขาล้มคือคนที่ผ่าน' },
    map: ['xxxxxxxxxxxxx', 'xfffffffffffx', 'xf.........fx', 'xf.........fx', 'xf...k.k...fx', 'xf.........fx', 'xf.........fx', 'xf..k...k..fx', 'xf.........fx', 'xf.........fx', 'xf.........fx', 'xfffffffffffx', 'xxxxxxxxxxxxx'],
    hero: { u: -1, v: 4 }, allies: [{ u: 0, v: 3 }, { u: 1, v: 4 }, { u: -2, v: 4 }], at: { kier: { u: 0, v: 3 } },
    enemies: [{ id: 't1', kind: 'soldier', name: 'คนของกอง', u: 0, v: 1, hp: .55, atkMul: .7, ct: 2 }, { id: 't2', kind: 'soldier', name: 'คนของกอง', u: 1, v: -1, hp: .55, atkMul: .7, ct: 4 }, { id: 't3', kind: 'soldier', name: 'คนของกอง', u: -1, v: -3, hp: .55, atkMul: .7, ct: 6 }, { id: 'cap', kind: 'soldier', name: 'หัวหน้าชุด', u: 0, v: -4, hp: 1.6, ct: 0, stay: true }],
    trial: { who: 'kier', boss: 'cap' },
    intro: [{ who: 'sqKnight', text: 'ดาบทื่อทั้งสนาม ล้มคือออก ข้าดูคนเดียวคือคนที่มาถึงตัวข้า' }, { who: 'kier', text: 'สามคนแรกข้าเอง … หรือเจ้าอยากได้ก็พูดมา' }],
    hints: ['เปิดทางให้เคียร์ก็ได้ ตีให้อ่อนแล้วปล่อยเขาล้มเอง หรือจะแย่งไปถึงหัวหน้าก่อนก็ได้', 'ถ้าเคียร์อยู่ใกล้หัวหน้าชุดกว่าคุณตอนเขาล้ม นับว่าเคียร์ผ่าน'] };
  const LOCKED = [{ id: 'k1', u: -3, v: 0, ct: 4 }, { id: 'k2', u: 3, v: 0, ct: 6 }, { id: 'k3', u: 0, v: -3, ct: 2 }, { id: 'k4', u: -1, v: -4, ct: 0 }];
  const knightNight = (id, few, kier) => ({ id, name: 'ลานใต้ดินของกองอัศวิน', R: 6, biome: 'hills', poi: 'mine', look: 'stoneDoor', noFlee: true,
    obj: { type: 'rout', text: 'ตัดสายรัดเกราะให้ครบทุกคนก่อนครบ 8 รอบ' },
    map: ['xxxxxxxxxxxxx', 'xxxx.....xxxx', 'xx.........xx', 'x...........x', 'x...........x', 'x..x.....x..x', 'x...........x', 'x...........x', 'x..x.....x..x', 'x...........x', 'xx.........xx', 'xxxx.....xxxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 3 }, allies: [{ u: -1, v: 3 }, { u: 1, v: 3 }, { u: 0, v: 4 }],
    enemies: [...(kier ? [{ id: 'kier', kind: 'soldier', name: 'เคียร์ในเกราะ', u: 0, v: 0, ct: 8, atkMul: .8, straps: 3 }] : []), ...LOCKED.slice(0, (few ? 3 : 4) - (kier ? 1 : 0)).map(e => ({ ...e, kind: 'soldier', name: 'อัศวินในเกราะล็อก', atkMul: .7, straps: 2 }))],
    locked: { turns: 8 },
    intro: [{ who: null, text: 'อัศวินยืนเรียงอยู่กลางลาน ไม่มีใครถอดหมวกเกราะ เสียงหายใจของพวกเขาตรงกันทุกคน' }, ...(few ? [{ who: null, text: 'คนหนึ่งนั่งอยู่ที่บันไดโดยไม่มีเกราะ เขายกมือให้คุณ เขาเชื่อเรื่องที่คุณเอามาให้ดูในค่าย' }] : []),
      kier ? { who: 'sib', text: 'คนหน้าสุด … ก้าวแบบนั้นข้าจำได้' } : { who: 'kier', text: 'นับสามแล้ววิ่งพร้อมกันนะ หนึ่ง … เอ้า เจ้านับสิ ข้าจะรอ' }],
    hints: ['สายรัดเกราะอยู่ข้างลำตัวกับกลางหลัง ตีจากข้างหน้าไม่มีผล ให้คนหนึ่งล่อไว้ข้างหน้าแล้วอีกคนอ้อม', 'เลือดของพวกเขาคือจำนวนสายรัด ขาดครบแล้วเกราะหลุด ไม่มีใครตาย', 'ครบ 8 รอบ คนที่เกราะยังล็อกอยู่จะเดินลงไปข้างล่าง'] });
  const KNIGHTS = Object.fromEntries([['knightNight'], ['knightNightFew', 1], ['knightNightKier', 0, 1], ['knightNightKierFew', 1, 1]].map(a => [a[0], knightNight(...a)]));

  /* ===================================================================================================
     v98.1799 · Sigrid (js/bond-dark.js · js/quests-sigrid.js)
     sc.beside.hold N "sigridPass" (−7): reaching her is not enough, the lead has to stand beside her at the start of N rounds, not in a row (st.beside.held). sc.beside.words = what is said. "sigridWolves" (part 2) = the plain rule: reach her in time.
     sc.keep {at, name, hp, hit, by, folk} "sigridSeventh" (part 4): a hurt man who does not leave his place and is no unit. Foes walk to him; every foe beside him at the start of a round takes `hit` of his HP, half of it while `by` or the lead stands beside him.
       Foes all down = win, wonBy 'alive' | 'fell'. He never ends the fight.
     "northGate" (part 5): sc.rescue with strain, held by Sigrid. The people are families (n = how many), 34 in all.
     =================================================================================================== */
  const PASS_WORDS = { fell: 'เธอล้มลงก่อนที่ใครจะไปถึง', open: '… เจ้ายังอยู่', late: 'เห็นไหม ข้าอยู่คนเดียวได้', call: ['กลับไป! ข้าไม่ได้ขอให้มา', 'ข้าบอกให้กลับ เจ้าหูหนวกหรือ', 'ถอยไป คนข้างข้าไม่เคยได้กลับบ้าน'], goal: 'ยืนหลังชนหลังกับซิกริด', done: 'เธอไม่ไล่แล้ว', miss: 'ไปไม่ทันเธอ' };
  const sigridPass = { id: 'sigridPass', name: 'ช่องเขาเหนือค่าย · หิมะตก', R: 6, biome: 'snow', noFlee: true, look: 'sigridPass',
    obj: { type: 'rout', text: 'ยืนติดซิกริดให้ครบ 3 รอบ แม้เธอจะไล่ แล้วล้มหมาป่าให้หมด' },
    map: ['xxxxxxxxxxxxx', 'xxxx.....xxxx', 'xxx.......xxx', 'xx.........xx', 'xx.........xx', 'xxx.......xxx', 'xxx.......xxx', 'xx..x...x..xx', 'xx.........xx', 'x...........x', 'x...........x', 'xx.........xx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 4 }, allies: [{ u: -1, v: 4 }, { u: 1, v: 4 }, { u: 0, v: 5 }], at: { sigrid: { u: 0, v: -1 } },
    enemies: [{ id: 'w1', kind: 'frostWolf', u: -2, v: -3, hp: .8, atkMul: .65, ct: 6 }, { id: 'w2', kind: 'frostWolf', u: 2, v: -3, hp: .8, atkMul: .65, ct: 4 }, { id: 'w3', kind: 'frostWolf', u: 0, v: -5, hp: .8, atkMul: .65, ct: 2 }, { id: 'w4', kind: 'frostWolf', u: -3, v: 1, hp: .7, atkMul: .65, ct: 6 }, { id: 'w5', kind: 'frostWolf', u: 3, v: 1, hp: .7, atkMul: .65, ct: 6 }],
    beside: { who: 'sigrid', turns: 7, hold: 3, words: PASS_WORDS },
    waves: { kind: 'frostWolf', first: 3, everyRounds: 2, per: 1, cap: 5, count: 2, mouths: [{ u: -2, v: -5 }, { u: 2, v: -5 }], as: { name: 'หมาป่าน้ำแข็ง', hpMul: .6, atkMul: .65 } }, waveHint: 'มีเสียงหอนตอบกลับมาจากอีกฟากของช่องเขา', waveSay: 'หมาป่าลงมาเพิ่ม!', waveLog: 'หมาป่าลงมาจากช่องเขา',
    intro: [{ who: null, text: 'ช่องเขาแคบพอให้คนคนเดียวยืนขวางได้ ซิกริดเลือกตรงนั้น เธอไม่ได้ก่อไฟ และไม่ได้บอกใครว่าจะมา' }, { who: 'sigrid', text: 'ข้าบอกแล้วว่าไม่ต้องตามมา' }],
    hints: ['ยืนติดซิกริดตอนเริ่มรอบ นับหนึ่งรอบ ไม่ต้องติดกันสามรอบรวดก็ได้', 'เธอไม่ออกจากช่องเขา หมาป่าจะลงมาอีกสองระลอก'] };
  const sigridWolves = { id: 'sigridWolves', name: 'ทางขึ้นเหนือ · เนินใต้ด่านเก่า', R: 6, biome: 'snow', noFlee: true, look: 'sigridPass',
    obj: { type: 'rout', text: 'ฝ่าไปยืนข้างซิกริดก่อนครบ 5 รอบ แล้วล้มหมาป่าให้หมด' },
    map: ['xxxxxxxxxxxxx', 'xxx.......xxx', 'xx.........xx', 'x...........x', 'x...........x', 'xx.........xx', 'xx..xx.xx..xx', 'xx..xx.xx..xx', 'x...........x', 'x...........x', 'xx.........xx', 'xxx.......xxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 4 }, allies: [{ u: -1, v: 4 }, { u: 1, v: 4 }, { u: 0, v: 5 }], at: { sigrid: { u: 0, v: -3 } },
    enemies: [{ id: 'w1', kind: 'frostWolf', u: -2, v: -3, hp: .8, atkMul: .8, ct: 6 }, { id: 'w2', kind: 'frostWolf', u: 2, v: -3, hp: .8, atkMul: .8, ct: 4 }, { id: 'w3', kind: 'frostWolf', u: 0, v: -5, hp: .8, atkMul: .8, ct: 2 }, { id: 'w4', kind: 'frostWolf', u: 0, v: 0, hp: 1, atkMul: .8, ct: 8 }, { id: 'w5', kind: 'frostWolf', u: -4, v: 0, hp: .7, atkMul: .8, ct: 6 }],
    beside: { who: 'sigrid', turns: 5, words: { ...PASS_WORDS, open: 'เจ้าขึ้นมาทำไม … ดี อยู่ข้างซ้ายข้าไว้', late: 'ข้าไหว ดูถุงเสบียงเถอะ', call: ['ดูถุงเสบียงก่อน! ข้าไหว', 'ข้าเคยเจอมากกว่านี้', 'อย่าทิ้งถุง!'], goal: 'ไปยืนข้างซิกริด', done: 'ถึงตัวซิกริดแล้ว' } },
    intro: [{ who: null, text: 'หมาป่ารอให้ถุงเสบียงถุงสุดท้ายพ้นเนินก่อน แล้วปิดทางทั้งข้างหน้าข้างหลัง ซิกริดยืนอยู่บนเนินคนเดียวกลางวงล้อม' }, { who: 'sigrid', text: 'หกตัว … ไม่ ห้า ข้านับเงาตัวเองไปด้วย' }],
    hints: ['ช่องกลางสั้นที่สุดแต่แคบ ช่องขวาไม่มีตัวขวางแต่ไกลกว่า', 'ไปยืนติดซิกริดก่อนครบ 5 รอบ ช่องไหนข้างเธอก็ได้'] };
  const sigridSeventh = { id: 'sigridSeventh', name: 'กระท่อมคนตัดฟืน · ริมลำธารแข็ง', R: 6, biome: 'snow', noFlee: true, look: 'sigridPass',
    obj: { type: 'rout', text: 'ล้มสัตว์ทมิฬให้หมด โดยให้ไอนาร์ยังหายใจอยู่' },
    map: ['xxxxxxxxxxxxx', 'xxxx.....xxxx', 'xx.........xx', 'x...........x', 'x....ff.....x', 'x...f.......x', 'x...f.......x', 'x...........x', 'x..x.....x..x', 'x...........x', 'xx.........xx', 'xxxx.....xxxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 3 }, allies: [{ u: 1, v: 3 }, { u: -1, v: 3 }, { u: 0, v: 4 }], at: { sigrid: { u: 1, v: 1 } },
    enemies: [{ id: 'm1', kind: 'murk', u: 4, v: -2, hp: .8, atkMul: .8, ct: 8 }, { id: 'm2', kind: 'murk', u: -4, v: 1, hp: .8, atkMul: .8, ct: 6 }, { id: 'm3', kind: 'murk', u: 1, v: -5, hp: .8, atkMul: .8, ct: 4 }, { id: 'm4', kind: 'murk', u: 5, v: 1, hp: .8, atkMul: .8, ct: 2 }],
    waves: { kind: 'murk', first: 3, everyRounds: 2, per: 1, cap: 5, count: 2, mouths: [{ u: -1, v: -5 }, { u: 4, v: 3 }], as: { name: 'สัตว์ทมิฬ', hpMul: .6, atkMul: .8 } }, waveHint: 'มีเงาไหลลงมาตามลำธารแข็งอีก', waveSay: 'สัตว์ทมิฬมาเพิ่ม!', waveLog: 'สัตว์ทมิฬขึ้นมาจากลำธาร',
    keep: { name: 'ไอนาร์', at: { u: 0, v: -1 }, hp: 30, hit: 10, by: 'sigrid', folk: { body: 'carpenter', head: 'goatee', dress: 'slate', tone: 'pale', scarf: 'umberc' }, words: { stand: 'ออกไป ข้าไม่ต้องให้เจ้าบัง', hurt: 'ข้าเคยเจ็บกว่านี้ … ตอนพวกเจ้าทิ้งข้าไว้', fell: 'ไอนาร์ล้มลง มือยังจับหอกอยู่' } },
    intro: [{ who: null, text: 'ชายขาเจ็บนั่งพิงผนังกระท่อม มือจับหอกหัก เขาเห็นซิกริดแล้วหันหน้าไปทางอื่น' }, { who: 'sigrid', text: 'ไอนาร์ ลุกไหวไหม' }, { who: 'sqEinar', text: 'หกปี เจ้าเพิ่งถามวันนี้' }],
    hints: ['ศัตรูจะเดินไปหาไอนาร์ ยืนติดเขาไว้ ให้ซิกริดหรือคุณอยู่ข้างเขา เขาจะเจ็บครึ่งเดียว', 'เขาลุกไม่ได้ ช่องข้างเขามีแค่สองด้านที่เดินเข้าถึง'] };
  const NORTH = [
    { n: 9, name: 'ครอบครัวคนทำขนมปัง', at: { u: -4, v: 0 }, step: 3, folk: { body: 'mother', head: 'silvercrop', dress: 'rose', seam: [0, 6] } }, { n: 8, name: 'คนจากโรงเลื่อย', at: { u: 4, v: 0 }, step: 3, folk: { body: 'carpenter', head: 'flatcap', dress: 'wine', tone: 'deep', scarf: 'umberc' } },
    { n: 7, name: 'เด็กกับครู', at: { u: 0, v: -3 }, step: 2, folk: { body: 'lamplighter', head: 'goatee', dress: 'slate', tone: 'olive' } }, { n: 6, name: 'คนหามเปล', at: { u: -4, v: -4 }, step: 3, folk: { body: 'cobbler', head: 'moustache', dress: 'navy', tone: 'tan' } }, { n: 4, name: 'คนเลี้ยงแกะ', at: { u: 4, v: -4 }, step: 3, folk: { body: 'courier', head: 'twists', dress: 'rust', tone: 'brown', hair: 'm-black' } }];
  const northGate = { id: 'northGate', name: 'กำแพงเหนือ · ประตูใหญ่', R: 6, biome: 'snow', poi: 'town', noFlee: true, night: true, look: 'northGate',
    obj: { type: 'escort', cells: [{ u: 0, v: 2 }, { u: -1, v: 3 }, { u: 1, v: 3 }], text: 'พาคนทั้ง 34 คนลอดประตูก่อนซิกริดหมดแรง แล้วไปยืนใกล้เธอ' },
    map: ['xxxxxxxxxxxxx', 'xx.........xx', 'x...........x', 'x...x...x...x', 'x...........x', 'x...........x', 'x...........x', 'x...........x', 'xffff...ffffx', 'xffff...ffffx', 'xxxx.....xxxx', 'xxxx.....xxxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 1 }, allies: [{ u: -1, v: 2 }, { u: 1, v: 2 }, { u: 1, v: 1 }], at: { sigrid: { u: 0, v: 3 } },
    enemies: [{ id: 'm1', kind: 'murk', u: -2, v: -2, hp: .7, ct: 6 }, { id: 'm2', kind: 'murk', u: 2, v: -2, hp: .7, ct: 8 }, { id: 'm3', kind: 'frostWolf', u: 0, v: -5, hp: .8, ct: 4 }, { id: 'm4', kind: 'murk', u: 5, v: -2, hp: .7, ct: 2 }],
    rescue: { strain: 11, by: 'sigrid', people: NORTH, words: { all: 'ครบ … สามสิบสี่', gather: 'ลอดประตูครบแล้ว · กลับมายืนใกล้ซิกริด', shut: 'ข้ายันได้ … ข้ายัน …', shutAlone: 'บานประตูร่วงลงมา', left: (n, k) => 'ยังอยู่ข้างนอก ' + n + ' กลุ่ม · ข้ายันได้อีก ' + k, inside: 'ลอดประตูแล้ว', bar: 'ศัตรูขวางอยู่', run: 'กำลังวิ่งมาที่ประตู', gate: (n, m, k) => `ลอดประตูแล้ว ${n}/${m} กลุ่ม · ซิกริดยันได้อีก ${k}` } },
    intro: [{ who: null, text: 'โซ่เส้นใหญ่ขาด ประตูเหล็กทั้งบานหล่นลงมา ซิกริดทิ้งขวานแล้วเอาไหล่ขวารับไว้ ข้างนอกยังมีคนอยู่สามสิบสี่คน' }, { who: 'sigrid', text: 'ไปต่อ! ข้ายันได้ … ข้ายันได้' }],
    hints: ['ไปยืนติดคนกลุ่มไหน ทั้งกลุ่มจะลุกวิ่งมาที่ประตูเอง · เด็กกับครูวิ่งช้ากว่าใคร', 'ซิกริดเหนื่อยลงทุกรอบ ถ้ามีเพื่อนยืนติดเธอไว้ เธอจะทนได้นานขึ้น', 'หมดแรงเมื่อไร ประตูจะลงมา คนที่เหลือต้องอ้อมทางเขา'] };

  /* ===================================================================================================
     v98.1801 · Ren and Berg (js/bond-dark.js · js/quests-ren-berg.js). Three small rules:
     sc.first {who} "renThree": who draws the first blood of the fight decides, st.wonBy 'ren' | 'kept'.
     sc.aim {who, hit, hp, need} "renWrongMan" (−7): sc.escort, and from the 2nd round on Ren shoots at that man every round unless somebody of the team (not Ren) stands in the line, or a rock does.
       Once the lead stood in the line `need` times he lowers the bow and the way out opens. The man down = win, wonBy 'shut'. Ren stays where he stands and shoots nobody else by himself.
     sc.snares [{u, v}]: Berg's traps lie there from the start (js/flat-battle.js tile 'snare'): foes are held, friends have to walk round, and so do the people who run (sc.rescue).
     "stampede" (Berg, part 5) = sc.beside.hold; "stampede.135" = the places where the player laid the traps before (SETS).
     =================================================================================================== */
  const renThree = { id: 'renThree', name: 'ชายป่าตะวันออก · หมาป่าสามตัว', R: 6, biome: 'forest', noFlee: true, look: 'pineWood',
    obj: { type: 'rout', text: 'ล้มหมาป่าสามตัว ให้เรนยิงก่อน หรือกันเขาไว้ข้างหลัง' },
    map: ['xxxxxxxxxxxxx', 'xxx.......xxx', 'xx.........xx', 'x....#......x', 'x..+.....#..x', 'x...........x', 'x.....#.....x', 'x...........x', 'x..#.....+..x', 'x...........x', 'xx.........xx', 'xxx.......xxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 3 }, allies: [{ u: 1, v: 3 }, { u: -1, v: 3 }, { u: 0, v: 4 }], at: { ren: { u: 1, v: 3 } },
    enemies: [{ id: 'w1', kind: 'wolf', u: 0, v: -3, ct: 4 }, { id: 'w2', kind: 'wolf', u: -3, v: -4, ct: 2 }, { id: 'w3', kind: 'wolf', u: 3, v: -4, ct: 0 }],
    first: { who: 'ren', id: 'ren', mine: 'ดอกแรกเป็นของเรน', other: 'มีคนลงมือก่อนเรน', goal: 'ยังไม่มีใครลงมือ · เรนรออยู่ว่าคุณจะให้เขายิงก่อนไหม' },
    intro: [{ who: null, text: 'หมาป่าสามตัวเดินออกมาจากแนวต้นไม้ เรนน้าวสายธนูค้างไว้แล้ว เขามองคุณแวบหนึ่ง' }, { who: 'ren', text: 'สามตัวพอดี … ให้ข้าไหม' }],
    hints: ['ถ้าเรนเป็นคนแรกที่ทำให้หมาป่าเจ็บ ถือว่าคุณให้เขายิงก่อน', 'ถ้าคุณหรือเพื่อนลงมือก่อน ถือว่ากันเขาไว้ข้างหลัง ผ่านได้ทั้งสองทาง'] };
  const renWrongMan = { id: 'renWrongMan', name: 'โขดหินเหนือลำธาร · ก่อนมืด', R: 6, biome: 'forest', noFlee: true, look: 'pineWood',
    obj: { type: 'escort', cells: [{ u: 5, v: 3 }, { u: 5, v: 4 }, { u: 5, v: 5 }], text: 'ยืนขวางแนวยิงของเรน แล้วพาชายคนนั้นไปถึงช่องสีเขียว' },
    map: ['xxxxxxxxxxxxx', 'x...........x', 'x...........x', 'x....#......x', 'x...........x', 'x........#..x', 'x...........x', 'x...#.......x', 'x.......#...x', 'x...........x', 'x...........x', 'xx..........x', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 4 }, allies: [{ u: -1, v: 4 }, { u: 1, v: 4 }, { u: 0, v: 5 }], at: { ren: { u: -4, v: -1 } },
    enemies: [{ id: 'w1', kind: 'wolf', u: 4, v: -4, hp: .8, atkMul: .8, ct: 4, grab: true }, { id: 'w2', kind: 'wolf', u: 5, v: -1, hp: .8, atkMul: .8, ct: 2 }, { id: 'w3', kind: 'wolf', u: 1, v: -5, hp: .8, atkMul: .8, ct: 0 }],
    escort: { name: 'คนขายของเก่า', folk: { body: 'carpenter', head: 'goatee', dress: 'slate', tone: 'tan', scarf: 'umberc' }, lines: ['ข้าซื้อเข็มขัดนี่มา! ข้าไม่ได้ฆ่าใคร!', 'เขายิงข้าจริง ๆ หรือ'], at: { u: 2, v: -2 }, step: 2, hold: 5, by: '', exits: [{ id: 'open', side: 'ทางขวา', name: 'ทางลงลำธาร', cells: [{ u: 5, v: 3 }, { u: 5, v: 4 }, { u: 5, v: 5 }] }] },
    aim: { who: 'ren', hit: 10, hp: 30, need: 3 },
    waves: { kind: 'wolf', first: 4, everyRounds: 3, per: 1, cap: 3, count: 1, mouths: [{ u: 5, v: -5 }], as: { name: 'หมาป่า', hpMul: .7, atkMul: .8 } }, waveHint: 'มีเสียงหอนใกล้เข้ามา', waveSay: 'หมาป่ามาเพิ่ม!', waveLog: 'หมาป่าลงมาจากโขดหิน',
    intro: [{ who: null, text: 'ชายคนหนึ่งยกมือสองข้างอยู่กลางลานหิน บนโขดฝั่งตรงข้าม เรนน้าวสายธนูจนสุด' }, { who: 'ren', text: 'มันคาดเข็มขัดของพ่อ … ถอยไป อย่ามายืนตรงนั้น' }],
    hints: ['เรนจะยิงชายคนนั้นทุกรอบ เว้นแต่มีคนหรือก้อนหินขวางแนวระหว่างเขาสองคน', 'ตัวคุณเองต้องยืนขวางให้ครบ 3 รอบ เรนถึงจะลดธนูลง', 'ชายคนนั้นเดินตามคุณรอบละ 2 ช่อง'] };
  const GRAVE_WORDS = { fell: 'เบิร์กล้มลงข้างหลุมศพ', open: '… ลุกแล้ว ลุกแล้ว', late: 'ข้าลุกเองได้ … ช้าไปก้าวหนึ่งเหมือนเดิม', call: ['ข้าควรลุกตั้งแต่คืนนั้น', 'พาเรนถอยไป', 'ขาข้าไม่ฟัง …'], goal: 'ไปดึงเบิร์กลุกจากหลุมศพ', done: 'เบิร์กลุกขึ้นแล้ว', miss: 'เบิร์กลุกขึ้นมาเอง' };
  const pineGrave = { id: 'pineGrave', name: 'หลุมศพใต้ต้นสน · ตกค่ำ', R: 6, biome: 'forest', noFlee: true, night: true, look: 'pineGrave',
    obj: { type: 'rout', text: 'ไปยืนข้างเบิร์กก่อนครบ 5 รอบ แล้วล้มหมาป่าให้หมด' },
    map: ['xxxxxxxxxxxxx', 'xxxx.....xxxx', 'xx....O....xx', 'x...........x', 'x...........x', 'x..#.....#..x', 'x...........x', 'x...~~.~~...x', 'x...~~.~~...x', 'x...........x', 'xx.........xx', 'xxx.......xxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 4 }, allies: [{ u: -1, v: 4 }, { u: 1, v: 4 }, { u: 0, v: 5 }], at: { berg: { u: 0, v: -3 }, ren: { u: 2, v: 4 } },
    enemies: [{ id: 's1', kind: 'shadowWolf', u: -2, v: -4, hp: .7, atkMul: .7, ct: 6 }, { id: 's2', kind: 'shadowWolf', u: 3, v: -3, hp: .7, atkMul: .7, ct: 4 }, { id: 'w1', kind: 'wolf', u: 0, v: 0, ct: 8 }, { id: 'w2', kind: 'wolf', u: -4, v: 0, ct: 2 }],
    beside: { who: 'berg', turns: 5, words: GRAVE_WORDS },
    intro: [{ who: null, text: 'เทียนที่เบิร์กจุดไว้ดับพร้อมกันทั้งแถว ตาสีแดงสองคู่ลืมขึ้นในความมืดหลังต้นสน เบิร์กยังคุกเข่าอยู่ เขาไม่ได้หยิบธนู' }],
    hints: ['ไปยืนติดเบิร์กก่อนครบ 5 รอบ', 'ทางกลางสั้นแต่มีหมาป่าขวาง สองข้างเป็นโคลน เดินช้ากว่า'] };
  const pineGraveRen = { ...pineGrave, id: 'pineGraveRen', at: { ren: { u: 0, v: -3 } }, obj: { type: 'rout', text: 'ไปยืนข้างเรนก่อนครบ 5 รอบ แล้วล้มหมาป่าให้หมด' },
    beside: { who: 'ren', turns: 5, words: { fell: 'เรนล้มลงข้างหลุมศพของพ่อ', open: '… ข้าได้ยินแล้ว ข้าลุกแล้ว', late: 'ข้าลุกเองได้', call: ['ขออีกเดี๋ยวเดียว', 'พ่อเลือกลุง …', 'ข้ายังนับไม่จบ'], goal: 'ไปดึงเรนลุกจากหลุมศพ', done: 'เรนลุกขึ้นแล้ว', miss: 'เรนลุกขึ้นมาเอง' } },
    intro: [{ who: null, text: 'ตะเกียงของคนเก็บของป่าดับวูบ ตาสีแดงสองคู่ลืมขึ้นในความมืดหลังต้นสน เรนยังคุกเข่าอยู่ เขาไม่ได้หยิบธนู' }], hints: ['ไปยืนติดเรนก่อนครบ 5 รอบ', pineGrave.hints[1]] };
  const emptyDen = { ...denLair, id: 'emptyDen', name: 'ถ้ำที่ว่างแล้ว', look: 'denLair', boss: undefined,
    obj: { type: 'rout', text: 'ล้มหมาป่ารุ่นใหม่ในถ้ำให้หมด' }, at: { berg: { u: -1, v: 5 } },
    enemies: [{ id: 'w1', kind: 'blightWolf', u: 0, v: -2, hp: .9, ct: 8 }, { id: 'w2', kind: 'blightWolf', u: -4, v: -2, hp: .9, ct: 6 }, { id: 'w3', kind: 'blightWolf', u: 5, v: -1, hp: .9, ct: 4 }, { id: 'w4', kind: 'wolf', u: 0, v: 1, atkMul: 1.2, ct: 10, name: 'หมาป่าตาขุ่น' }],
    waves: { kind: 'wolf', first: 3, everyRounds: 2, per: 1, cap: 3, count: 2, mouths: [{ u: -5, v: 0 }, { u: 6, v: 0 }], as: { name: 'หมาป่าตาขุ่น', hpMul: .8, atkMul: 1.2 } }, waveHint: 'มีเสียงเล็บครูดหินดังมาจากซอกข้างถ้ำ', waveSay: 'หมาป่าตาขุ่นมุดออกมาจากซอกหิน!', waveLog: 'หมาป่าตาขุ่นออกมาจากซอกหิน',
    intro: [{ who: null, text: 'ถ้ำที่ควรจะว่างกลับอุ่น หมาป่าในนั้นไม่ขู่ ไม่ถอย และไม่มองหน้ากันเองเลย' }, { who: 'berg', text: 'ฝูงที่ไม่มีจ่า … ไม่ควรล่าเป็นวงแบบนี้' }],
    hints: ['หมาป่าตาขุ่นจะมุดออกมาจากซอกหินซ้ายขวาอีกสองครั้ง', 'พวกมันดุกว่าหมาป่าธรรมดา แต่เลือดน้อยกว่า'] };
  const PACK_MAP = ['xxxxxxxxxxxxx', 'xxx.......xxx', 'xx...#.#...xx', 'x...........x', 'x..+.....+..x', 'x...........x', 'x....#.#....x', 'x...........x', 'x..~~...~~..x', 'x...........x', 'xx.........xx', 'xxx.......xxx', 'xxxxxxxxxxxxx'];
  const shadowPack = { id: 'shadowPack', name: 'สันเขาใต้จันทร์ · ฝูงเงา', R: 6, biome: 'forest', noFlee: true, night: true, look: 'pineWood', map: PACK_MAP,
    obj: { type: 'rout', text: 'ล้มฝูงหมาป่าเงาให้หมด' },
    hero: { u: 0, v: 3 }, allies: [{ u: 1, v: 3 }, { u: -1, v: 3 }, { u: 0, v: 4 }], at: { ren: { u: 1, v: 3 } },
    enemies: [{ id: 'lead', kind: 'shadowWolf', u: 0, v: -3, hp: 1.5, ct: 4, name: 'หมาป่าเงาหูแหว่ง' }, { id: 's1', kind: 'shadowWolf', u: -3, v: -2, hp: .8, atkMul: .8, ct: 6 }, { id: 's2', kind: 'shadowWolf', u: 3, v: -2, hp: .8, atkMul: .8, ct: 2 }],
    waves: { kind: 'shadowWolf', first: 3, everyRounds: 2, per: 1, cap: 4, count: 1, mouths: [{ u: 0, v: -5 }], as: { name: 'หมาป่าเงา', hpMul: .7, atkMul: .8 } }, waveHint: 'เงาอีกเงาหนึ่งแยกตัวออกจากต้นไม้', waveSay: 'หมาป่าเงามาเพิ่ม!', waveLog: 'หมาป่าเงาออกมาจากแนวต้นไม้',
    intro: [{ who: 'ren', text: 'ตัวหูแหว่ง … มีรอยธนูเก่าที่ไหล่ ดอกนั้นของพ่อ' }, { who: 'ren', text: 'ข้าไม่ยิงก่อนนะ ข้ารอเจ้า' }],
    hints: ['หมาป่าเงาเดินไกล อย่าปล่อยเรนยืนคนเดียว', 'จะมีมาเพิ่มอีกหนึ่งตัว'] };
  const shadowPackLate = { ...shadowPack, id: 'shadowPackLate', name: 'สันเขาใต้จันทร์ · เรนอยู่คนเดียว', at: { ren: { u: 0, v: -1 } },
    obj: { type: 'rout', text: 'ไปยืนข้างเรนก่อนครบ 4 รอบ แล้วล้มฝูงหมาป่าเงาให้หมด' },
    beside: { who: 'ren', turns: 4, words: { fell: 'เรนล้มลงกับหิมะบาง ๆ บนสันเขา', open: 'เจ้า … ตามรอยข้ามาได้หรือ', late: 'ลูกธนูหมดแล้ว … ข้านับผิด', call: ['อย่าเข้ามา! มันเป็นของข้า!', 'เหลืออีกสามดอก …', 'ดอกสุดท้ายแล้ว'], goal: 'ไปยืนข้างเรน', done: 'ถึงตัวเรนแล้ว', miss: 'ไปไม่ทันเรน' } },
    intro: [{ who: null, text: 'เรนยืนหลังพิงก้อนหินกลางสันเขา รอบตัวเขามีลูกธนูปักดินอยู่เจ็ดดอก ไม่มีดอกไหนโดน' }], hints: ['ไปยืนติดเรนก่อนครบ 4 รอบ', 'เขาไม่ออกจากที่เดิม'] };
  const bergBait = { id: 'bergBait', name: 'ทางป่าลึก · กับดักรอบกองไฟ', R: 6, biome: 'forest', noFlee: true, night: true, look: 'pineWood',
    obj: { type: 'escort', cells: [{ u: 0, v: 4 }, { u: -1, v: 5 }, { u: 1, v: 5 }], text: 'พาคนเดินทางสองคนฝ่ากับดักออกมาใน 9 รอบ แล้วไปยืนข้างเบิร์ก' },
    map: ['xxxxxxxxxxxxx', 'x...........x', 'x...........x', 'x...........x', 'x...#...#...x', 'x...........x', 'x...........x', 'x...........x', 'x..#.....#..x', 'x...........x', 'xxx.......xxx', 'xxxx.....xxxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 3 }, allies: [{ u: -1, v: 3 }, { u: 1, v: 3 }, { u: 1, v: 4 }], at: { berg: { u: 0, v: 5 } }, snares: [{ u: -3, v: 0 }, { u: -2, v: 1 }, { u: 0, v: 0 }, { u: 0, v: 1 }, { u: 2, v: 1 }, { u: 3, v: 0 }, { u: 5, v: 1 }, { u: -5, v: 1 }],
    enemies: [{ id: 'w1', kind: 'wolf', u: -5, v: -5, ct: 6 }, { id: 'w2', kind: 'wolf', u: 5, v: -5, ct: 4 }, { id: 'w3', kind: 'shadowWolf', u: 0, v: -5, hp: .7, atkMul: .8, ct: 0 }],
    rescue: { turns: 9, step: 3, by: 'berg', people: [{ name: 'คนขายเกลือ', at: { u: -3, v: -2 }, folk: { body: 'courier', head: 'twists', dress: 'rust', tone: 'brown', hair: 'm-black' } }, { name: 'หญิงเก็บสมุนไพร', at: { u: 3, v: -2 }, folk: { body: 'mother', head: 'silvercrop', dress: 'rose', seam: [0, 6] } }],
      words: { all: '… ทั้งสองคน', gather: 'ออกมาครบแล้ว · ไปยืนข้างเบิร์ก', shut: 'ฝูงมาถึงกองไฟแล้ว', shutAlone: 'ฝูงมาถึงกองไฟแล้ว', inside: 'พ้นกับดักแล้ว', left: (n, k) => 'ยังอยู่ข้างกองไฟ ' + n + ' คน · เหลือ ' + k + ' รอบ' } },
    intro: [{ who: null, text: 'คนเดินทางสองคนหลับอยู่ข้างกองไฟที่เบิร์กก่อให้ รอบกองไฟมีกับดักแปดอัน เขาไม่ได้บอกใครเลย' }, { who: 'berg', text: 'ฝูงจะลงมาเอง … ข้าคำนวณไว้แล้ว พวกเขาจะไม่เจ็บมาก' }],
    hints: ['ไปยืนติดคนเดินทาง เขาจะตื่นแล้ววิ่งอ้อมกับดักออกมาเอง รอบละ 3 ช่อง', 'คนของเราเหยียบช่องกับดักไม่ได้ ต้องอ้อม ส่วนหมาป่าเหยียบแล้วจะหยุดหนึ่งตา', 'ครบ 9 รอบฝูงจะถึงกองไฟ'] };
  /* the six places where a trap may lie (js/quests-ren-berg.js lets the player lay three of them) */
  const SETS = [{ u: -3, v: -2 }, { u: 0, v: -2 }, { u: 3, v: -2 }, { u: -2, v: -4 }, { u: 2, v: -4 }, { u: 0, v: 0 }];
  const stampede = { id: 'stampede', name: 'ทางป่าหลังเหมือง · ฝูงแตกตื่น', R: 6, biome: 'forest', noFlee: true, look: 'pineWood',
    obj: { type: 'rout', text: 'ยืนข้างเบิร์กให้ครบ 3 รอบ แล้วล้มสัตว์ที่ลงมาให้หมด' },
    map: ['xxxxxxxxxxxxx', 'xxx.......xxx', 'xx.........xx', 'x....#.#....x', 'x...........x', 'x..#.....#..x', 'x...........x', 'xxx.......xxx', 'xxxx.....xxxx', 'xxx.......xxx', 'xx.........xx', 'xxx.......xxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 4 }, allies: [{ u: -1, v: 4 }, { u: 1, v: 4 }, { u: 0, v: 5 }], at: { berg: { u: 0, v: 1 } },
    enemies: [{ id: 'b1', kind: 'blightWolf', u: -3, v: -4, ct: 8 }, { id: 'b2', kind: 'blightWolf', u: 3, v: -4, ct: 6 }, { id: 'b3', kind: 'blightApe', u: 0, v: -4, ct: 4 }, { id: 'b4', kind: 'blightWolf', u: 0, v: -5, ct: 2 }],
    beside: { who: 'berg', turns: 7, hold: 3, words: { fell: 'เบิร์กล้มลงกลางทาง', open: '… เจ้าก้าวมาถึงก่อนข้าจะล้มอีก', late: 'ไปกันแล้วใช่ไหม … ดี', call: ['พาคนไป! ข้าอยู่เอง', 'คราวนี้ข้าไม่ช้า ไปสิ!', 'อย่าหันมา!'], goal: 'ยืนข้างเบิร์ก', done: 'เบิร์กไม่ได้ยืนคนเดียวแล้ว', miss: 'ไปไม่ทันเบิร์ก' } },
    waves: { kind: 'blightWolf', first: 2, everyRounds: 1, per: 1, cap: 7, count: 3, mouths: [{ u: -2, v: -5 }, { u: 2, v: -5 }], as: { name: 'หมาป่าทมิฬ', hpMul: .7 } }, waveHint: 'พื้นสั่น ข้างหลังยังมีมาอีก', waveSay: 'สัตว์ลงมาอีกระลอก!', waveLog: 'สัตว์แตกตื่นลงมาจากสันเขา',
    intro: [{ who: null, text: 'สัตว์ทั้งป่าวิ่งลงมาจากสันเขาพร้อมกัน เชลยแถวสุดท้ายยังข้ามลำธารไม่ครบ เบิร์กเดินสวนพวกเขาขึ้นไปยืนตรงคอทาง' }, { who: 'berg', text: 'ทางนี้แคบ คนเดียวก็พอ' }],
    hints: ['ยืนติดเบิร์กตอนเริ่มรอบ นับหนึ่งรอบ ให้ครบ 3 ใน 7 รอบ ไม่ต้องติดกันก็ได้', 'ถ้าเบิร์กล้ม หรือไม่มีใครยืนข้างเขาทันเวลา เขาจะไม่ได้กลับมา'] };
  const laid = {};
  function trapsLaid(id) { if (laid[id]) return laid[id]; const m = /^stampede\.([1-6]{1,3})$/.exec(id); return m ? laid[id] = { ...stampede, id, snares: [...new Set(m[1])].map(n => SETS[n - 1]), hints: [...stampede.hints, 'กับดักที่วางไว้จะหยุดสัตว์ตัวที่เหยียบหนึ่งตา คนของเราเดินผ่านช่องนั้นไม่ได้'] } : null }

  /* ===================================================================================================
     v98.1802 · Luna (js/quests-luna.js · js/bond-dark.js). One rule for all three:
     sc.marks {spots, by, keep, held, turns, teach, words}: cells of the old circuit. Whoever stands on one when a round begins has finished it (by = only that person can; she walks to them herself unless she is ordered to guard or follow).
       all finished = win, wonBy 'open' · every foe down first = 'calm' (the rest is done in peace) · she falls = 'fell' · `turns` rounds over = 'shut'
       keep = she kneels in the middle and does nothing · held = she is tied until one of us stands beside her · teach = after the first one she reads the strongest foe ("อ่านวงจร")
     "lunaRuin" (part 1) · "lunaPage" (−7) · "lunaVault" / "lunaVaultHeld" (part 5)
     =================================================================================================== */
  const lunaRuin = { id: 'lunaRuin', name: 'ซากใต้เนิน · ห้องลายสี่ผนัง', R: 6, biome: 'hills', poi: 'mine', noFlee: true, look: 'pillarRoom',
    obj: { type: 'escort', cells: [], text: 'กันหินเฝ้าซากไว้ จนลูน่าคัดลายครบ 4 จุด' },
    map: ['nnnnnnnnnnnnn', 'nMMMMMMMMMMMn', 'nM.........Mn', 'nM..p...p..Mn', 'nM.........Mn', 'nM.........Mn', 'nM...p.p...Mn', 'nM.........Mn', 'nM..p...p..Mn', 'nM.........Mn', 'nM.........Mn', 'nMMM.....MMMn', 'nnnnnnnnnnnnn'],
    hero: { u: 0, v: 3 }, allies: [{ u: -1, v: 4 }, { u: 1, v: 4 }, { u: 0, v: 5 }], at: { luna: { u: 0, v: 4 } },
    enemies: [{ id: 'g1', kind: 'golem', u: 0, v: -3, hp: .5, atkMul: .6, ct: 2, name: 'หินเฝ้าซาก' }, { id: 'g2', kind: 'golem', u: -4, v: -1, hp: .4, atkMul: .6, ct: 4, name: 'หินเฝ้าซาก' }, { id: 'g3', kind: 'golem', u: 4, v: -1, hp: .4, atkMul: .6, ct: 0, name: 'หินเฝ้าซาก' }],
    marks: { by: 'luna', teach: 'circuit', spots: [{ u: -3, v: 2 }, { u: 3, v: 2 }, { u: -3, v: -1 }, { u: 3, v: -1 }], words: { unit: 'ลาย', did: 'คัดแล้ว', first: 'ลายนี้คือคำสั่งของพวกมัน … ข้าเห็นแล้วว่าตัวใหญ่จะเดินไปไหน!', next: ['อีกแผ่นเดียว … ไม่ใช่ สามแผ่น', 'อย่าชนข้อศอกข้านะ', 'แผ่นสุดท้าย!'], all: 'ครบแล้ว! หินหยุดเดินแล้ว ดูสิ!', fell: 'ลูน่าล้มทับสมุดของตัวเอง', goal: 'ลูน่าคัดลาย' } },
    waves: { kind: 'golem', first: 3, everyRounds: 2, per: 1, cap: 3, count: 3, mouths: [{ u: 0, v: -4 }], as: { name: 'หินเฝ้าซาก', hpMul: .35, atkMul: .6 } }, waveHint: 'รูปสลักอีกตัวกะพริบตา', waveSay: 'หินอีกก้อนลุกแล้ว!', waveLog: 'หินเฝ้าซากก้าวออกจากผนัง',
    intro: [{ who: null, text: 'ผนังสี่ด้านมีลายคนละแบบ พอลูน่าแตะปลายนิ้วลงบนลายแรก หินที่ดูเหมือนรูปสลักก็หันหน้ามาพร้อมกัน' }, { who: 'luna', text: 'ข้าต้องคัดให้ครบทั้งสี่ … กันพวกมันไว้หน่อยได้ไหม' }],
    hints: ['ลูน่าเดินไปหาช่องสีเขียวเอง ยืนครบรอบแล้วจะคัดเสร็จหนึ่งลาย', 'คัดลายแรกได้ เธอจะเริ่มอ่านออกว่าหินตัวที่แรงที่สุดจะไปไหน'] };
  const lunaPage = { id: 'lunaPage', name: 'ข้างค่าย · หน้าที่ไม่ควรมีใครอ่าน', R: 6, biome: 'forest', noFlee: true, night: true, look: 'pineWood',
    obj: { type: 'escort', cells: [], text: 'ยืนปิดจุดวงจรให้ครบ 3 จุด ก่อนมันลามถึงค่าย' },
    map: ['xxxxxxxxxxxxx', 'xxx.......xxx', 'xx.........xx', 'x...........x', 'x...#...#...x', 'x...........x', 'x...........x', 'x...........x', 'x..#.....#..x', 'x...........x', 'xx.........xx', 'xxx.......xxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 4 }, allies: [{ u: -1, v: 4 }, { u: 1, v: 4 }, { u: 0, v: 5 }], at: { luna: { u: 0, v: 0 } },
    enemies: [{ id: 'm1', kind: 'murk', u: -3, v: -1, hp: .7, atkMul: .8, ct: 6, name: 'เงาจากหน้ากระดาษ' }, { id: 'm2', kind: 'murk', u: 3, v: -1, hp: .7, atkMul: .8, ct: 4, name: 'เงาจากหน้ากระดาษ' }, { id: 'm3', kind: 'murk', u: 0, v: -3, hp: .7, atkMul: .8, ct: 0, name: 'เงาจากหน้ากระดาษ' }],
    marks: { keep: 'luna', turns: 8, spots: [{ u: -4, v: -1 }, { u: 4, v: -1 }, { u: 0, v: -4 }], words: { unit: 'จุดวงจร', did: 'ปิดแล้ว', next: ['ข้าหยุดอ่านไม่ได้ …', 'มันอ่านข้าอยู่', 'อย่ามองที่หน้ากระดาษ!'], all: '… เงียบแล้ว ข้าได้ยินเสียงเจ้าแล้ว', shut: 'แสงลามถึงผ้าใบของค่ายแล้ว', fell: 'ลูน่าล้มลงกลางวงจร', goal: 'ปิดจุดวงจร' } },
    waves: { kind: 'murk', first: 3, everyRounds: 2, per: 1, cap: 4, count: 2, mouths: [{ u: 0, v: -5 }], as: { name: 'เงาจากหน้ากระดาษ', hpMul: .6, atkMul: .8 } }, waveHint: 'หน้ากระดาษพลิกเอง มีบางอย่างกำลังออกมา', waveSay: 'เงาอีกตัวลุกขึ้นจากเส้นหมึก!', waveLog: 'เงาออกมาจากหน้ากระดาษ',
    intro: [{ who: null, text: 'เส้นแสงสีม่วงลากออกจากสมุดของลูน่าไปบนพื้นหญ้า เธอคุกเข่าอยู่กลางวง ปากขยับโดยไม่มีเสียง' }, { who: 'luna', text: '… อีกบรรทัดเดียว … อีกบรรทัดเดียว' }],
    hints: ['ยืนบนช่องสีเขียวให้ถึงต้นรอบถัดไป จุดนั้นจะปิด เพื่อนช่วยยืนแทนได้', 'แยกกันไปคนละจุดจะเร็วกว่า ครบ 8 รอบวงจรจะถึงค่าย'] };
  const lunaVault = { id: 'lunaVault', name: 'ห้องวงจรใต้เหมือง', R: 6, biome: 'hills', poi: 'mine', noFlee: true, look: 'lunaVault',
    obj: { type: 'escort', cells: [], text: 'คุ้มกันลูน่าไปอ่านวงจรให้ครบ 4 จุด' },
    map: ['nnnnnnnnnnnnn', 'nMMMMMMMMMMMn', 'nMM.......MMn', 'nM.........Mn', 'nM..p...p..Mn', 'nM.........Mn', 'nM...p.p...Mn', 'nM.........Mn', 'nM.........Mn', 'nMM..p.p..MMn', 'nMM.......MMn', 'nMMM.....MMMn', 'nnnnnnnnnnnnn'],
    hero: { u: 0, v: 3 }, allies: [{ u: -1, v: 4 }, { u: 1, v: 4 }, { u: 0, v: 5 }], at: { luna: { u: 0, v: 4 } },
    enemies: [{ id: 's1', kind: 'soldier', u: -3, v: -1, ct: 6, name: 'ทหารเสบียงหลวง' }, { id: 's2', kind: 'soldier', u: 3, v: -1, ct: 4, name: 'ทหารเสบียงหลวง' }, { id: 'g1', kind: 'golem', u: 0, v: -2, hp: .6, atkMul: .7, ct: 0, name: 'หินเฝ้าวงจร' }],
    marks: { by: 'luna', spots: [{ u: -3, v: 1 }, { u: 3, v: 1 }, { u: -3, v: -2 }, { u: 3, v: -2 }], words: { unit: 'วงจร', did: 'อ่านจบแล้ว', first: 'บรรทัดนี้บอกให้มันหายใจ … ข้าลบแล้ว', next: ['บรรทัดนี้บอกให้มันหิว', 'บรรทัดนี้ชื่อคน … ข้าจะจำไว้ให้', 'เหลือบรรทัดเดียว'], all: 'จบหน้าแล้ว … ไม่มีหน้าถัดไป', fell: 'ลูน่าล้มลง มือยังกดอยู่บนเส้นวงจร', goal: 'ลูน่าอ่านวงจร' } },
    waves: { kind: 'soldier', first: 3, everyRounds: 2, per: 1, cap: 3, count: 3, mouths: [{ u: 0, v: -4 }], as: { name: 'ทหารเสบียงหลวง', hpMul: .6, atkMul: .8 } }, waveHint: 'มีเสียงรองเท้าบูตวิ่งลงบันได', waveSay: 'ทหารมาเพิ่ม!', waveLog: 'ทหารเสบียงหลวงลงมาจากบันไดด้านใน',
    intro: [{ who: null, text: 'ใต้เหมืองชั้นที่ไม่มีในแผนที่ มีห้องหนึ่งที่ผนังทุกด้านเต็มไปด้วยลายเดียวกับในสมุดของลูน่า และมันกำลังสว่างขึ้นช้า ๆ' }, { who: 'luna', text: 'ข้าอ่านจากข้างในได้ … ขอแค่อย่าให้ใครมาพลิกหน้าก่อนข้าอ่านจบ' }],
    hints: ['ลูน่าเดินไปหาช่องสีเขียวเอง ยืนครบรอบแล้วจะอ่านจบหนึ่งจุด', 'จะมีทหารลงมาเพิ่มอีกสามครั้ง อย่าให้ใครถึงตัวเธอ'] };
  const lunaVaultHeld = { ...lunaVault, id: 'lunaVaultHeld', at: { luna: { u: 0, v: -4 } }, obj: { ...lunaVault.obj, text: 'ไปยืนข้างลูน่าเพื่อแก้มัด แล้วคุ้มกันเธออ่านวงจรให้ครบ 4 จุด' },
    marks: { ...lunaVault.marks, held: true, words: { ...lunaVault.marks.words, loose: 'เจ้ามาจริงด้วย … ขอสมุดข้าคืนก่อน แล้วค่อยกอด', tied: 'ไปแก้มัดลูน่า' } }, waves: { ...lunaVault.waves, mouths: [{ u: 0, v: -3 }] },
    intro: [{ who: null, text: 'ลูน่านั่งอยู่หลังโต๊ะในสุดของห้อง ข้อมือข้างหนึ่งล่ามไว้กับขาโต๊ะ รอบตัวมีกระดาษที่เธอถูกสั่งให้คัด ทุกแผ่นมีเส้นเบี้ยวอยู่เส้นหนึ่ง' }, { who: 'luna', text: 'ข้าคัดผิดให้พวกเขาทุกแผ่นเลย! … แต่พวกเขาเริ่มจับได้แล้ว' }],
    hints: ['ไปยืนติดลูน่าก่อน เธอถึงจะลุกได้', 'หลังแก้มัด เธอจะเดินไปหาช่องสีเขียวเอง ยืนครบรอบแล้วจะอ่านจบหนึ่งจุด'] };

  /* ===================================================================================================
     v98.1803 · Nadia (js/quests-nadia.js). "nadiaQuay" (part 2): she stands behind them before anyone turns round.
     "nadiaRope" / "nadiaRopeLate" (part 5): sc.marks with keep (she holds the rope on a ledge nobody reaches) and two more options:
       order = only the spot where the rope hangs now counts, then she moves it · tell = the next spot is seen too (whoever trusted her knows where to wait)
     =================================================================================================== */
  const nadiaQuay = { id: 'nadiaQuay', name: 'ท่าเรือชอราซา · คนซื้อข่าว', R: 6, biome: 'forest', noFlee: true, night: true, look: 'nadiaQuay',
    obj: { type: 'rout', text: 'ล้มคนของเกรเวนที่ท่าเรือ' },
    map: ['nnnnnnWWWWWWW', 'n#....WWWWWWW', 'n..#..WWWWWWW', 'n.....WWWWWWW', 'n..+..WWWWWWW', 'n.....====WWW', 'n.....====WWW', 'n.....WWWWWWW', 'n.#...WWWWWWW', 'n....+WWWWWWW', 'n.....WWWWWWW', 'n#...#WWWWWWW', 'nnnnnnWWWWWWW'],
    hero: { u: -3, v: 4 }, allies: [{ u: -4, v: 4 }, { u: -2, v: 4 }, { u: -3, v: 5 }], at: { nadia: { u: 3, v: -1 } },
    enemies: [{ id: 'b1', kind: 'bandit', u: 0, v: 0, hp: 1.2, face: 'SW', ct: 0, name: 'คนซื้อข่าว' }, { id: 'b2', kind: 'bandit', u: -2, v: 0, face: 'SW', ct: 6, name: 'คนคุมท่า' }, { id: 'b3', kind: 'bandit', u: -4, v: -1, face: 'SW', ct: 4, name: 'คนคุมท่า' }, { id: 'b4', kind: 'bandit', u: -2, v: -3, hp: .8, face: 'SW', ct: 0, name: 'คนคุมท่า' }],
    intro: [{ who: null, text: 'สามคนหันมาที่คุณพร้อมกัน ตรงที่นาเดียยืนอยู่เมื่อครู่ไม่มีใครแล้ว' }, { who: 'nadia', text: 'ถามว่าใครส่งข้ามาหรือ หันมาถามทางนี้สิ' }],
    hints: ['นาเดียยืนอยู่ข้างหลังพวกเขาแล้ว แทงจากข้างหลังแรงกว่า 1.2 เท่า', 'กันพวกมันไว้ทางนี้ อย่าให้หันกลับไปหาเธอพร้อมกันหมด'] };
  const nadiaRope = { id: 'nadiaRope', name: 'ใต้เหมือง · เชือกเส้นเดียว', R: 6, biome: 'hills', poi: 'mine', noFlee: true, look: 'nadiaRope',
    obj: { type: 'escort', cells: [], text: 'ยืนใต้เชือกของนาเดียเมื่อขึ้นรอบใหม่ เพื่อส่งคนขึ้นไปให้ครบ 4 เที่ยว' },
    map: ['nnnnnnnnnnnnn', 'nMMMMM.MMMMMn', 'nMMMMMMMMMMMn', 'nM.........Mn', 'nM..p...p..Mn', 'nM.........Mn', 'nM.........Mn', 'nM...p.p...Mn', 'nM.........Mn', 'nM.........Mn', 'nMM.......MMn', 'nMMM.....MMMn', 'nnnnnnnnnnnnn'],
    hero: { u: 0, v: 3 }, allies: [{ u: -1, v: 3 }, { u: 1, v: 3 }, { u: 0, v: 4 }], at: { nadia: { u: 0, v: -5 } },
    enemies: [{ id: 'm1', kind: 'murk', u: -3, v: -2, hp: .9, atkMul: .8, ct: 4, name: 'เงาใต้เหมือง' }, { id: 'm2', kind: 'murk', u: 3, v: -2, hp: .9, atkMul: .8, ct: 2, name: 'เงาใต้เหมือง' }, { id: 'm3', kind: 'murk', u: 0, v: -3, hp: .9, atkMul: .8, ct: 0, name: 'เงาใต้เหมือง' }],
    marks: { keep: 'nadia', order: true, tell: true, turns: 9, spots: [{ u: -2, v: 2 }, { u: 2, v: 1 }, { u: -2, v: -1 }, { u: 2, v: -3 }], words: { unit: 'เที่ยว', did: 'ขึ้นไปแล้ว', first: 'คนแรกขึ้นแล้ว ข้าจะย้ายเชือกไปตรงที่บอกไว้', next: ['เพดานตรงนี้ไม่ไหวแล้ว ย้าย!', 'อย่ามองขึ้นมา มองพื้น', 'เที่ยวสุดท้าย เร็วกว่านี้ได้ไหม'], all: 'ครบแล้ว … ทีนี้พวกเจ้าก็ขึ้นมา', shut: 'เพดานถล่มลงมาตรงที่เชือกห้อยอยู่', fell: 'เชือกหลุดจากมือเธอ', goal: 'ส่งคนขึ้นเชือก' } },
    waves: { kind: 'murk', first: 3, everyRounds: 2, per: 1, cap: 3, count: 3, mouths: [{ u: -4, v: 1 }, { u: 4, v: 1 }], as: { name: 'เงาใต้เหมือง', hpMul: .6, atkMul: .7 } }, waveHint: 'มีเสียงหินครูดอยู่ในผนัง', waveSay: 'มันออกมาจากรอยแยก!', waveLog: 'เงาลอดออกมาจากผนังที่ร้าว',
    intro: [{ who: null, text: 'พื้นไหวอีกครั้ง ทางออกหายไปในฝุ่น แล้วเชือกเส้นหนึ่งก็ตกลงมาจากความมืดข้างบน ตรงจุดที่นาเดียเคยบอกให้รอพอดี' }, { who: 'nadia', text: 'ทีละคน ข้ามีเชือกเส้นเดียวกับแขนสองข้าง' }],
    hints: ['ยืนบนช่องสีเขียวให้ถึงต้นรอบถัดไป เชือกจะพาคนขึ้นไปหนึ่งเที่ยว แล้วย้ายที่', 'ช่องเขียวอีกช่องคือที่ที่เชือกจะไปต่อ ให้เพื่อนไปรอก่อนได้'] };
  const nadiaRopeLate = { ...nadiaRope, id: 'nadiaRopeLate', marks: { ...nadiaRope.marks, tell: false, turns: 7, words: { ...nadiaRope.marks.words, first: 'คนแรกขึ้นแล้ว … ข้าจะย้ายเชือก มองหาเอาเองนะ' } },
    intro: [{ who: null, text: 'พื้นไหวอีกครั้ง ทางออกหายไปในฝุ่น เชือกเส้นหนึ่งตกลงมาจากความมืดข้างบน ไม่มีใครบอกคุณไว้ก่อนว่ามันจะมา' }, { who: 'nadia', text: 'จะยืนสงสัยข้าต่อ หรือจะจับเชือก' }],
    hints: ['ยืนบนช่องสีเขียวให้ถึงต้นรอบถัดไป เชือกจะพาคนขึ้นไปหนึ่งเที่ยว แล้วย้ายที่', 'เธอยังไม่ได้บอกว่าเชือกจะย้ายไปไหน กระจายกันยืนไว้'] };

  /* ===================================================================================================
     v98.1804 · Olwen (js/quests-olwen.js · js/bond-dark.js). Burning ground = st.tiles 'fire' with hot (js/flat-battle.js "ไฟไม่ยอมดับ").
     "olwenForge" (part 3): sc.marks with keep, and embers.lay: every round he throws fire at the foe nearest to him, one round later it has crept a cell further. It burns us too.
     "olwenWild" (−7): embers.wild: the ground round every spot that nobody put out burns, wider from round `grow` on · marks.then = afterwards one of us has to stand beside him.
     "olwenRoad" / "olwenRoadShaky" (part 5): sc.beat {by, rounds, strain, line, hold, gaps: [{ stand, cells }]}: whoever stands on a spot when a round begins calls the beat, his fire shuts that gap for `hold` rounds.
       A foe that gets down to the road (v ≥ line) is one too many; `strain` of them and he burns the whole pass at once and falls asleep ('sleep'). Until round `rounds` = 'beat'.
     =================================================================================================== */
  const olwenForge = { id: 'olwenForge', name: 'เตาเก่าเชิงเขา', R: 6, biome: 'hills', noFlee: true, look: 'olwenForge',
    obj: { type: 'escort', cells: [], text: 'ยืนตรงช่องสีเขียวเมื่อขึ้นรอบใหม่ เพื่อซ่อมเตาให้ครบ 4 ขั้น' },
    map: ['nnnnnnnnnnnnn', 'nMMMMMMMMMMMn', 'nMMM.....MMMn', 'nM.........Mn', 'nM..#...#..Mn', 'n...........n', 'n...........n', 'n..+.....+..n', 'n...........n', 'nM..O.O.O..Mn', 'nM.........Mn', 'nMMMM...MMMMn', 'nnnnnnnnnnnnn'],
    hero: { u: 0, v: 1 }, allies: [{ u: -1, v: 2 }, { u: 1, v: 2 }, { u: 1, v: 4 }], at: { olwen: { u: -1, v: 4 } },
    enemies: [{ id: 'k1', kind: 'kobold', u: 0, v: -3, ct: 4 }, { id: 'k2', kind: 'kobold', u: -4, v: -1, ct: 2 }, { id: 'k3', kind: 'kobold', u: 4, v: -1, ct: 0 }],
    embers: { by: 'olwen', lay: 1, hot: 6 },
    marks: { keep: 'olwen', order: true, tell: true, turns: 10, spots: [{ u: -2, v: 2 }, { u: 0, v: 2 }, { u: 2, v: 2 }, { u: 0, v: 2 }], words: { spot: 'เตาของโอลเวน', unit: 'ขั้น', did: 'เสร็จ', first: 'ลมเข้าแล้ว! ทีนี้ไปที่ทั่ง', next: ['อย่าเหยียบไฟข้า มันไม่รู้จักใคร', 'ชุบเลย เร็ว ก่อนมันเย็น', 'กลับไปที่ทั่ง ทีสุดท้าย'], all: 'ได้ยินไหม … เสียงเหมือนของพ่อเลย', shut: 'ถ่านในเตาเย็นลงหมดแล้ว', fell: 'โอลเวนล้มลงข้างเตา', goal: 'ซ่อมเตา' } },
    waves: { kind: 'kobold', first: 3, everyRounds: 2, per: 1, cap: 3, count: 3, mouths: [{ u: 0, v: -4 }], as: { name: 'โคโบลด์ขุดแร่', hpMul: .6, atkMul: .7 } }, waveHint: 'มีเสียงเล็บขูดหินอยู่หลังเนิน', waveSay: 'มันมาเพิ่มอีกแล้ว!', waveLog: 'โคโบลด์ปีนออกมาจากรูหลังเตา',
    intro: [{ who: null, text: 'พอถ่านก้อนแรกติดไฟ รูหลังเตาก็มีตาโผล่ขึ้นมาทีละคู่ พวกมันอยู่ที่นี่มานานกว่าที่ใครคิด' }, { who: 'olwen', text: 'เจ้าซ่อม ข้ากัน … แล้วอย่ายืนใกล้ไฟข้านะ มันยังไม่รู้จักใคร ฮึก' }],
    hints: ['ซ่อมตามช่องสีเขียวทีละขั้น ยืนให้ถึงต้นรอบถัดไป เพื่อนช่วยยืนแทนได้', 'ไฟของโอลเวนลงตรงศัตรูที่ใกล้เขาที่สุด แล้วลามอีกหนึ่งช่องในรอบถัดไป มันไหม้เราด้วย'] };
  const olwenWild = { id: 'olwenWild', name: 'กลางหมู่บ้าน · ไฟที่ใหญ่เกินตัว', R: 6, biome: 'town', noFlee: true, night: true, look: 'olwenWild',
    obj: { type: 'escort', cells: [], text: 'ยืนดับไฟให้ครบ 4 กองก่อนลามถึงบ้าน แล้วไปยืนข้างโอลเวน' },
    map: ['xxxxxxxxxxxxx', 'xx.........xx', 'x...........x', 'x...........x', 'x....F.F....x', 'x...........x', 'x...........x', 'x...........x', 'x....z.k....x', 'x...........x', 'x...........x', 'xx.........xx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 4 }, allies: [{ u: -1, v: 4 }, { u: 1, v: 4 }, { u: 0, v: 5 }], at: { olwen: { u: 0, v: 0 } },
    enemies: [{ id: 'w1', kind: 'wisp', u: -2, v: -3, ct: 4, name: 'ไฟที่หลุดมือ' }, { id: 'w2', kind: 'wisp', u: 2, v: -3, ct: 2, name: 'ไฟที่หลุดมือ' }, { id: 'w3', kind: 'wisp', u: 0, v: -4, ct: 0, name: 'ไฟที่หลุดมือ' }],
    embers: { by: 'olwen', wild: 1, grow: 5, hot: 6 },
    marks: { keep: 'olwen', then: true, turns: 9, spots: [{ u: -4, v: 2 }, { u: 4, v: 2 }, { u: -4, v: -3 }, { u: 4, v: -3 }], words: { spot: 'กองไฟ', unit: 'กองไฟ', did: 'ดับแล้ว', next: ['มันไม่ฟังข้า … มันไม่เคยฟังข้า', 'ถอยไป! ข้าคุมมันไม่อยู่', 'ปีกเดียว … ข้าบอกว่าแค่ปีกเดียว'], beside: 'ดับครบแล้ว ไปยืนข้างเขา', all: '… เจ้าไม่กลัวหรือ ยืนใกล้ข้าขนาดนี้', shut: 'ไฟแตะชายคาบ้านหลังแรกแล้ว', fell: 'โอลเวนล้มลงกลางกองไฟของตัวเอง', goal: 'ดับไฟ' } },
    waves: { kind: 'wisp', first: 3, everyRounds: 2, per: 1, cap: 3, count: 3, mouths: [{ u: 0, v: -5 }], as: { name: 'ไฟที่หลุดมือ', hpMul: .8, atkMul: .8 } }, waveHint: 'เปลวไฟรอบตัวเขาม้วนขึ้นอีกครั้ง', waveSay: 'ไฟแตกออกมาอีกดวง!', waveLog: 'ไฟแตกออกจากกองใหญ่',
    intro: [{ who: null, text: 'ลานกลางหมู่บ้านสว่างเหมือนกลางวัน โอลเวนยืนอยู่กลางวงไฟ แขนสองข้างยกค้าง ไม่กล้าเอาลง' }, { who: 'olwen', text: 'ข้าแค่จะให้มันอุ่น … ข้าแค่จะให้มันอุ่น' }],
    hints: ['ยืนบนช่องสีเขียวให้ถึงต้นรอบถัดไป ไฟกองนั้นจะดับ เพื่อนช่วยยืนแทนได้', 'พื้นรอบกองไฟไหม้ทุกคนที่ยืน ยิ่งช้าไฟยิ่งกว้าง'] };
  const olwenRoad = { id: 'olwenRoad', name: 'ช่องเขาตะวันออก · ไฟที่นับจังหวะ', R: 6, biome: 'hills', noFlee: true, look: 'olwenRoad',
    obj: { type: 'escort', cells: [], text: 'ยืนบอกจังหวะให้โอลเวนจุดไฟปิดช่องเขา อย่าให้ศัตรูลงถึงถนนจนครบ 8 รอบ' },
    map: ['nnnnnnnnnnnnn', 'nM.........Mn', 'nM.........Mn', 'nM.........Mn', 'nM.MMM.MMM.Mn', 'nM.........Mn', 'nM.........Mn', 'nM...#.#...Mn', 'nM.........Mn', 'nM.........Mn', 'n...........n', 'n...........n', 'nnnnnnnnnnnnn'],
    hero: { u: 0, v: 1 }, allies: [{ u: -3, v: 1 }, { u: 3, v: 1 }, { u: 1, v: 3 }], at: { olwen: { u: 0, v: 3 } },
    enemies: [{ id: 'e1', kind: 'blightWolf', u: -4, v: -4, ct: 2 }, { id: 'e2', kind: 'blightApe', u: 0, v: -4, ct: 0 }, { id: 'e3', kind: 'blightWolf', u: 4, v: -4, ct: 2 }, { id: 'e4', kind: 'murk', u: 1, v: -5, ct: 0 }],
    beat: { by: 'olwen', rounds: 8, strain: 4, line: 5, hold: 2, gaps: [{ name: 'ช่องซ้าย', stand: { u: -4, v: 0 }, cells: [{ u: -4, v: -2 }] }, { name: 'ช่องกลาง', stand: { u: 0, v: 0 }, cells: [{ u: 0, v: -2 }] }, { name: 'ช่องขวา', stand: { u: 4, v: 0 }, cells: [{ u: 4, v: -2 }] }],
      words: { lit: ['หนึ่ง สอง สาม … ปิด!', 'หายใจ แล้วค่อยปล่อย … ปิด!', 'ตรงนั้น พอดีมือ!'], none: 'บอกข้าสิว่าช่องไหน ข้าจุดเองไม่ได้ ข้าจะจุดมากไป', slip: 'มันลงไปถึงถนนแล้ว!', beat: 'ครบแล้ว … ข้านับครบ ไม่เกินสักจังหวะเดียว', sleep: 'พอแล้ว ข้าปิดเอง … ทั้งเขานี่แหละ', fell: 'โอลเวนทรุดลง ไฟในช่องเขาดับหมด', goal: 'ปิดช่องเขา' } },
    waves: { kind: 'blightWolf', first: 3, everyRounds: 2, per: 1, cap: 6, count: 3, mouths: [{ u: -4, v: -5 }, { u: 0, v: -5 }, { u: 4, v: -5 }], as: { name: 'หมาป่าทมิฬ', hpMul: .7, atkMul: .8 } }, waveHint: 'มีเสียงหอนรับกันจากหลังเขา', waveSay: 'ฝูงใหม่มาแล้ว!', waveLog: 'สัตว์ทมิฬวิ่งลงมาจากหลังเขา',
    intro: [{ who: null, text: 'ข้างหลังคือถนนที่คนอพยพเดินต่อกันยาวจนมองไม่เห็นหัวแถว ข้างหน้าคือช่องเขาสามช่อง กับเสียงที่กำลังลงมา' }, { who: 'olwen', text: 'ข้าทำไฟใหญ่ได้ ใครก็รู้ … วันนี้ข้าขอทำไฟเล็ก ๆ ที่ลงถูกที่ เจ้าบอกจังหวะให้ข้าหน่อย' }],
    hints: ['ยืนบนช่องสีเขียวหลังช่องเขาให้ถึงต้นรอบถัดไป โอลเวนจะจุดไฟปิดช่องนั้น 2 รอบ', 'เขาจุดได้รอบละช่อง สลับกันยืนสองช่อง แล้วกันช่องที่เหลือด้วยมือ'] };
  const olwenRoadShaky = { ...olwenRoad, id: 'olwenRoadShaky', beat: { ...olwenRoad.beat, hold: 1, strain: 4 },
    intro: [{ who: null, text: 'ข้างหลังคือถนนที่คนอพยพเดินต่อกันยาวจนมองไม่เห็นหัวแถว ข้างหน้าคือช่องเขาสามช่อง มือของโอลเวนสั่นตั้งแต่ยังไม่ได้จุดไฟ' }, { who: 'olwen', text: 'ข้ายังไม่ได้บอกความจริงกับใครเลยสักคน … แล้วไฟมันจะเชื่อข้าได้ยังไง' }],
    hints: ['ยืนบนช่องสีเขียวหลังช่องเขาให้ถึงต้นรอบถัดไป โอลเวนจะจุดไฟปิดช่องนั้นได้รอบเดียว', 'มือเขาสั่น ไฟดับเร็ว กันด้วยมือให้มาก'] };

  /* ===================================================================================================
     v98.1805 · Orla (js/quests-orla.js · js/bond-dark.js)
     "orlaBed" (part 2): sc.calm {bed, stay, strain}: angry villagers walk to the northern soldier's bed. One of us standing beside a villager when a round begins, and nobody having hurt him since the last, talks him down; after `stay` rounds he goes home.
       Everyone at the bedside when a round begins pulls once; `strain` pulls and the soldier is dragged out ('taken'). A villager struck down = 'hurt', nobody struck down = 'calm'. Companions stand beside people here, they do not strike.
     "orlaNight" (−7): sc.marks with keep, then and need: every patient takes two rounds of care.
     "orlaPost" / "orlaPostIll" (part 5): sc.ward {beds, come: [[round, bed, who]], wait, by}: whoever stands on a bed's spot when a round begins treats the one who lies there; nobody for `wait` rounds and that one is lost. wonBy 'open' = at most one lost, else 'some'.
     =================================================================================================== */
  const VILLAGER = { kind: 'bandit', atkMul: .35, hp: .8 };
  const orlaBed = { id: 'orlaBed', name: 'หน้าวิหารเฟิร์นเวล · เปลของทหารเหนือ', R: 6, biome: 'town', noFlee: true, look: 'orlaBed',
    obj: { type: 'escort', cells: [], text: 'ยืนข้างชาวบ้านให้ใจเย็นลงครบทุกคน อย่าทำใครล้ม และอย่าให้ถึงเปล' },
    map: ['xxxxxxxxxxxxx', 'xxxxx...xxxxx', 'xxx...x...xxx', 'xx.........xx', 'x..z.....k..x', 'x...........x', 'x...........x', 'x..F.....F..x', 'x...........x', 'x...........x', 'xx.........xx', 'xxx.......xxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: -1 }, allies: [{ u: -2, v: -1 }, { u: 2, v: -1 }, { u: 1, v: -3 }], at: { orla: { u: -1, v: -3 } },
    enemies: [{ id: 'v1', ...VILLAGER, u: 0, v: 2, ct: 4, name: 'คนตัดฟืน' }, { id: 'v2', ...VILLAGER, u: -3, v: 3, ct: 2, name: 'พ่อที่ลูกไม่กลับมา' }, { id: 'v3', ...VILLAGER, u: 3, v: 3, ct: 2, name: 'หนุ่มโรงสี' }, { id: 'v4', ...VILLAGER, u: -1, v: 4, ct: 0, name: 'คนเลี้ยงแพะ' }, { id: 'v5', ...VILLAGER, u: 2, v: 4, ct: 0, name: 'ช่างไม้' }],
    calm: { by: 'orla', bed: { u: 0, v: -4 }, stay: 2, strain: 9, words: { listen: ['… ข้าไม่ได้มาหาเรื่องเจ้า', 'หลบไปเถอะ ข้าขอร้อง', 'ลูกข้าอยู่ในกองเดียวกับพวกเจ้า …'], home: ['ช่างเถอะ … ข้าจะกลับบ้าน', 'ข้าเหนื่อยแล้ว', 'อย่าให้มันออกมาเดินก็แล้วกัน'], anger: 'เจ็บนะ! เจ้าเข้าข้างมันหรือ!', fell: 'วางเขาลงตรงนี้ ข้าดูให้ … ไม่ว่าใครล้ม ข้าดูให้ทั้งนั้น', pull: 'มีคนถึงเปลแล้ว!', calm: 'ขอบใจนะ … ไม่มีใครต้องนอนเพิ่มอีกคน', hurt: 'เงียบลงแล้ว … แต่ข้ามีคนไข้เพิ่ม', taken: 'พวกเขาลากเปลออกไปแล้ว ตามข้ามา เร็ว!' } },
    intro: [{ who: null, text: 'คนห้าคนเดินขึ้นมาจากทางตลาด คลุมหัวกันทุกคน ในมือมีมีดที่ใช้ทำงานทุกวัน ออร์ลายืนอยู่หน้าเปล มือยังเปียกน้ำล้างแผล' }, { who: 'orla', text: 'อย่าทำใครเจ็บนะ เตียงข้าเต็มแล้ว' }],
    hints: ['ยืนติดชาวบ้านให้ถึงต้นรอบถัดไป ครบ 2 รอบเขาจะกลับบ้าน เพื่อนจะไปยืนข้างคนอื่นให้เอง', 'ถ้าตีใคร เขาจะโกรธและต้องเริ่มนับใหม่ คนที่ถึงเปลจะเริ่มลากทหารออกไป'] };
  const orlaNight = { id: 'orlaNight', name: 'กระท่อมชายป่า · คนไข้สามคน', R: 6, biome: 'forest', noFlee: true, night: true, look: 'orlaNight',
    obj: { type: 'escort', cells: [], text: 'รักษาคนไข้ 3 คนแทนออร์ลาก่อนรุ่งเช้า คนละ 2 รอบ แล้วไปยืนข้างเธอ' },
    map: ['xxxxxxxxxxxxx', 'xxx.......xxx', 'xx.........xx', 'x..#.....#..x', 'x...........x', 'x...........x', 'x...........x', 'x...........x', 'x..#.....#..x', 'x...........x', 'xx.........xx', 'xxx.......xxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 4 }, allies: [{ u: -1, v: 4 }, { u: 1, v: 4 }, { u: 0, v: 5 }], at: { orla: { u: 0, v: 0 } },
    enemies: [{ id: 'n1', kind: 'blightWolf', u: -2, v: -4, hp: .7, atkMul: .7, ct: 4 }, { id: 'n2', kind: 'blightWolf', u: 2, v: -4, hp: .7, atkMul: .7, ct: 2 }],
    marks: { keep: 'orla', then: true, need: 2, turns: 8, spots: [{ u: -4, v: 0 }, { u: 4, v: 0 }, { u: 0, v: -3 }], words: { spot: 'คนไข้ของออร์ลา', unit: 'คนไข้', did: 'พ้นคืนนี้แล้ว', half: 'ป้อนยาแล้ว ต้องเฝ้าอีกหนึ่งรอบ', next: ['ข้าลุกไหว … ขอเวลาข้านิดเดียว', 'คนริมประตู … เขากลืนเองไม่ได้', 'อย่าเพิ่งนอน ยังเหลืออีกคน'], beside: 'ครบทุกคนแล้ว ไปหาเธอ', all: '… ครบหรือ ครบจริง ๆ หรือ', shut: 'ฟ้าสาง … ข้าไปเอง ข้าบอกแล้วว่าข้าไปเอง', fell: 'ออร์ลาหมดสติไปแล้ว', goal: 'รักษาคนไข้' } },
    waves: { kind: 'blightWolf', first: 3, everyRounds: 2, per: 1, cap: 3, count: 3, mouths: [{ u: 0, v: -5 }], as: { name: 'หมาป่าทมิฬ', hpMul: .6, atkMul: .7 } }, waveHint: 'มีตัวอะไรดมอยู่หลังกระท่อม', waveSay: 'มันได้กลิ่นไข้!', waveLog: 'หมาป่าทมิฬเดินออกมาจากแนวป่า',
    intro: [{ who: null, text: 'ออร์ลานั่งพิงเสาอยู่กลางลาน ตะเกียงล้มอยู่ข้างตัว คนไข้สามคนยังรอยาถ้วยของคืนนี้' }, { who: 'orla', text: 'ข้าไม่ได้ล้ม … ข้าแค่นั่ง ยังไม่เสร็จเลย' }],
    hints: ['ยืนบนช่องสีเขียวของคนไข้ให้ครบ 2 รอบ เพื่อนช่วยยืนแทนได้ และผลัดกันได้', 'ออร์ลาอยู่กลางลาน อย่าปล่อยให้อะไรถึงตัวเธอ'] };
  const PATIENTS = ['คนงานเหมือง', 'เด็กชายจากเกวียน', 'ทหารหลวง', 'หญิงชรา', 'ทหารเหนือ', 'คนขับเกวียน', 'พี่เลี้ยงเด็ก'];
  const POST_COME = [[1, 0], [1, 2], [2, 1], [3, 3], [5, 0], [6, 2], [7, 1]].map(([r, b], i) => [r, b, PATIENTS[i]]);
  const orlaPost = { id: 'orlaPost', name: 'หน้าเหมือง · จุดรักษาของออร์ลา', R: 6, biome: 'hills', noFlee: true, look: 'orlaPost',
    obj: { type: 'escort', cells: [], text: 'ยืนรักษาคนไข้ข้างเปล ให้รอดอย่างน้อย 6 จาก 7 คน' },
    map: ['nnnnnnnnnnnnn', 'nMMMM...MMMMn', 'nM.........Mn', 'nM.........Mn', 'nM.#.....#.Mn', 'n...........n', 'n...........n', 'n...........n', 'n...........n', 'nM.........Mn', 'nM.........Mn', 'nMMM.....MMMn', 'nnnnnnnnnnnnn'],
    hero: { u: 0, v: 1 }, allies: [{ u: -1, v: -1 }, { u: 1, v: -1 }, { u: 1, v: 2 }], at: { orla: { u: -1, v: 2 } },
    enemies: [{ id: 'p1', kind: 'blightWolf', u: -1, v: -5, hp: .8, atkMul: .8, ct: 2 }, { id: 'p2', kind: 'blightWolf', u: 1, v: -5, hp: .8, atkMul: .8, ct: 0 }],
    ward: { by: 'orla', beds: [{ u: -4, v: 0 }, { u: 4, v: 0 }, { u: -3, v: 3 }, { u: 3, v: 3 }], come: POST_COME, wait: 1, need: 6, words: { come: 'ถูกหามเข้ามา', did: ['พ้นแล้ว คนต่อไป', 'หายใจตามข้า … ดี', 'เก็บผ้าไว้ให้คนหลังด้วย'], lost: 'เรามาไม่ทัน', open: 'ไม่มีใครเรียกชื่อข้าอีกแล้ว … เงียบดีจัง', some: 'เงียบแล้ว … ข้าจะจำชื่อคนที่ไม่ทันไว้ให้', goal: 'รักษาแล้ว' } },
    waves: { kind: 'blightWolf', first: 3, everyRounds: 2, per: 1, cap: 3, count: 3, mouths: [{ u: 0, v: -5 }], as: { name: 'หมาป่าทมิฬ', hpMul: .7, atkMul: .8 } }, waveHint: 'มีเสียงเล็บบนหินดังมาจากปากเหมือง', waveSay: 'มันออกมาอีกแล้ว!', waveLog: 'สัตว์ทมิฬวิ่งออกมาจากปากเหมือง',
    intro: [{ who: null, text: 'เปลสี่เปล หม้อต้มยาหนึ่งใบ กับคนเจ็บที่ถูกหามออกมาจากเหมืองไม่ขาดสาย ไม่มีใครถามว่าใครเป็นคนของฝ่ายไหน' }, { who: 'orla', text: 'ใครมือว่าง ไปยืนข้างเปลเลย ไม่ต้องเก่ง แค่อยู่ตรงนั้น' }],
    hints: ['ยืนบนช่องสีเขียวข้างเปลให้ถึงต้นรอบถัดไป คนไข้คนนั้นจะพ้นขีดอันตราย ออร์ลาเดินไปหาคนไข้เอง', 'คนไข้รอได้ไม่กี่รอบ ดูเลขที่เป้าหมาย สั่งเพื่อนไปยืนอีกฝั่ง อย่ารวมกันอยู่ฝั่งเดียว'] };
  const orlaPostIll = { ...orlaPost, id: 'orlaPostIll', at: { orla: { u: 0, v: 3 } }, ward: { ...orlaPost.ward, ill: 1, wait: 2, words: { ...orlaPost.ward.words, open: 'ข้านอนฟังอยู่ … ข้าไม่ได้ยินใครร้องเลย', some: 'ข้าได้ยินทุกอย่างนะ … อย่าโทษตัวเอง' } },
    intro: [{ who: null, text: 'เปลที่ห้าเป็นของออร์ลาเอง เธอลุกไม่ขึ้นมาตั้งแต่เมื่อคืน แต่คนเจ็บยังถูกหามออกมาจากเหมืองไม่ขาดสาย' }, { who: 'orla', text: 'หม้อซ้ายก่อน แล้วค่อยพันแผล … ข้าบอก เจ้าทำ' }],
    hints: ['ยืนบนช่องสีเขียวข้างเปลให้ถึงต้นรอบถัดไป คนไข้คนนั้นจะพ้นขีดอันตราย วันนี้ออร์ลาลุกไปรักษาเองไม่ได้', 'คนไข้รอได้ไม่กี่รอบ ดูเลขที่เป้าหมาย สั่งเพื่อนไปยืนอีกฝั่ง อย่ารวมกันอยู่ฝั่งเดียว'] };

  /* ===================================================================================================
     v98.1806 · Mil (js/quests-mil.js · js/bond-dark.js)
     "milRoad" (part 1): sc.first: whose blow opens the page, st.wonBy 'mil' | 'kept'.
     "milFold" (part 2): sc.keep: the shepherd's boy at the open gate; Mil was told to stay with him and runs off to see the fight. 'alive' | 'fell'.
     "milHunters" (−7): sc.face {who, to, need, turns}: Mil walks up to the hunters' leader. Beside him when a round begins, `need` times, and nobody struck down = 'open'. Somebody struck down, Mil down or `turns` over = 'shut'. Companions stand by, they do not strike.
     "milPen" / "milPenAlone" (part 5): sc.trial with by: Mil has to be the one who fells the captain = 'led', else 'mine'.
     =================================================================================================== */
  const milRoad = { id: 'milRoad', name: 'ทางป่าเฟิร์นเวล · หน้าแรกของมิล', R: 6, biome: 'forest', noFlee: true, look: 'pineWood',
    obj: { type: 'rout', text: 'ล้มโจรดักทางให้หมด มิลจะจดว่าใครลงมือก่อน' },
    map: ['xxxxxxxxxxxxx', 'xxx.......xxx', 'xx.........xx', 'x...#....#..x', 'x...........x', 'x..+.....+..x', 'x...........x', 'x....#......x', 'x...........x', 'x...........x', 'xx.........xx', 'xxx.......xxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 3 }, allies: [{ u: 1, v: 3 }, { u: -1, v: 3 }, { u: 0, v: 4 }], at: { mil: { u: 1, v: 3 } },
    enemies: [{ id: 'r1', kind: 'bandit', u: 0, v: -2, hp: .9, atkMul: .8, ct: 4 }, { id: 'r2', kind: 'bandit', u: -3, v: -3, hp: .8, atkMul: .8, ct: 2 }, { id: 'r3', kind: 'bandit', u: 2, v: -3, hp: .8, atkMul: .8, ct: 0 }],
    first: { who: 'mil', id: 'mil', mine: 'บรรทัดแรกเป็นของมิล', other: 'บรรทัดแรกไม่ใช่ของมิล', goal: 'ยังไม่มีใครลงมือ · มิลเหน็บปากกาไว้ที่หู ยังไม่รู้ว่าจะจดหรือจะฟัน' },
    intro: [{ who: null, text: 'โจรสามคนก้าวออกมาขวางทาง มิลหยิบสมุดออกมาก่อนดาบ' }, { who: 'mil', text: 'เดี๋ยว ๆ ๆ ขอเปิดหน้าใหม่ก่อน! … เอาละ เริ่มได้!' }],
    hints: ['ถ้ามิลเป็นคนแรกที่ทำให้โจรเจ็บ บรรทัดแรกจะเป็นเรื่องของเขา', 'ถ้าคุณหรือเพื่อนลงมือก่อน เขาจะจดเรื่องของคุณ ผ่านได้ทั้งสองทาง'] };
  const milFold = { id: 'milFold', name: 'คอกแกะเหนือเฟิร์นเวล · ประตูที่ไม่มีคนเฝ้า', R: 6, biome: 'grass', noFlee: true, look: 'milFold',
    obj: { type: 'rout', text: 'ล้มหมาป่าให้หมด โดยให้หนุ่มเลี้ยงแกะที่ประตูคอกปลอดภัย' },
    map: ['xxxxxxxxxxxxx', 'xxx.......xxx', 'xx.........xx', 'x...........x', 'x...#...#...x', 'x...........x', 'x...........x', 'x...........x', 'x...........x', 'xfffff.fffffx', 'xf.........fx', 'xfffffffffffx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: -1 }, allies: [{ u: 0, v: 2 }, { u: -1, v: 0 }, { u: 1, v: 0 }], at: { mil: { u: 0, v: 2 } },
    enemies: [{ id: 'w1', kind: 'wolf', u: -4, v: -3, hp: .9, atkMul: .8, ct: 6 }, { id: 'w2', kind: 'wolf', u: 4, v: -3, hp: .9, atkMul: .8, ct: 4 }, { id: 'w3', kind: 'wolf', u: 0, v: -5, hp: .9, atkMul: .8, ct: 2 }, { id: 'w4', kind: 'wolf', u: 2, v: -5, hp: .9, atkMul: .8, ct: 0 }],
    waves: { kind: 'wolf', first: 2, everyRounds: 2, per: 1, cap: 6, count: 2, mouths: [{ u: -5, v: 1 }, { u: 5, v: 1 }], as: { name: 'หมาป่า', hpMul: .7, atkMul: .8 } }, waveHint: 'หญ้าสูงสองข้างคอกไหวทั้งที่ไม่มีลม', waveSay: 'มันอ้อมมาทางประตู!', waveLog: 'หมาป่าอ้อมมาจากทุ่งข้างคอก',
    keep: { name: 'หนุ่มเลี้ยงแกะ', at: { u: 0, v: 3 }, hp: 24, hit: 8, by: 'mil', folk: { body: 'courier', head: 'twists', dress: 'rust', tone: 'brown', hair: 'm-black' }, words: { fell: 'หนุ่มเลี้ยงแกะล้มลงข้างประตู แกะวิ่งออกไปทั้งคอก' } },
    talk: { rounds: { 2: [{ who: 'mil', text: 'ตรงนั้นกำลังสนุกเลย … ข้าขอไปดูใกล้ ๆ นิดเดียว ประตูมันไม่เดินหนีไปไหนหรอก!' }] } },
    intro: [{ who: null, text: 'ในเรื่องที่มิลเล่า หมาป่าสามสิบตัวหนีไปเพราะเห็นหน้าคุณ หมาป่าจริงไม่ได้ฟังเรื่องนั้น' }, { who: 'hero', text: 'มิล เฝ้าประตูไว้ อย่าออกจากตรงนี้' }, { who: 'mil', text: 'ได้! วางใจข้าเลย!' }],
    hints: ['หมาป่าเดินตรงไปที่ประตูคอก ถ้ามีใครยืนขวางหน้าหนุ่มเลี้ยงแกะ มันจะเข้าไม่ถึงตัวเขา', 'มิลอยู่เฝ้าได้ไม่นาน สั่งเขาให้เฝ้าจุด หรือกลับไปที่ประตูเอง'] };
  const HUNTER = { kind: 'bandit', name: 'นักล่าค่าหัว', hp: 1.6, atkMul: .55 };
  const milHunters = { id: 'milHunters', name: 'ข้างค่าย · คนที่เชื่อทุกคำที่มิลเขียน', R: 6, biome: 'forest', noFlee: true, night: true, look: 'milCamp',
    obj: { type: 'escort', cells: [], text: 'พามิลไปยืนข้างหัวหน้านักล่าค่าหัวให้ครบ 2 รอบ โดยไม่ล้มใครเลย' },
    map: ['xxxxxxxxxxxxx', 'xxx.......xxx', 'xx.........xx', 'x...........x', 'x..##...##..x', 'x...........x', 'x...........x', 'x...#...#...x', 'x...........x', 'x...........x', 'xx.........xx', 'xxx.......xxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 3 }, allies: [{ u: 0, v: 4 }, { u: -1, v: 4 }, { u: 1, v: 4 }], at: { mil: { u: 0, v: 4 } },
    enemies: [{ id: 'boss', kind: 'bandit', name: 'หัวหน้านักล่าค่าหัว', u: 0, v: -4, hp: 2, atkMul: .4, ct: 0, stay: true }, { id: 'h1', ...HUNTER, u: -1, v: -1, ct: 4 }, { id: 'h2', ...HUNTER, u: 1, v: -1, ct: 2 }, { id: 'h3', ...HUNTER, u: -3, v: 0, ct: 0 }, { id: 'h4', ...HUNTER, u: 3, v: 0, ct: 0 }],
    face: { who: 'mil', to: 'boss', need: 2, turns: 9, words: { near: 'ข้าแต่งเอง! ทุกบรรทัดเลย! เขาไม่เคยทำ!', open: 'เจ้าเดินฝ่าคนของข้ามา เพื่อบอกว่าเจ้าโกหกงั้นหรือ … เก็บดาบ พวกเรา', felled: 'มีคนล้มแล้ว ที่เหลือเลิกฟัง', fell: 'มิลล้มลงก่อนจะได้พูด', late: 'พอแล้ว ไม่มีใครอยากฟังนิทานทั้งคืน', call: ['ข้าต้องไปให้ถึงคนนั้น คนที่ถือกระดาษ!', 'หลบหน่อย! ข้ามาคุย! ข้ามาคุยเฉย ๆ!', 'อย่าทำพวกเขาล้มนะ เดี๋ยวมันจะเป็นเรื่องจริง!'], goal: 'มิลยืนข้างหัวหน้า' } },
    intro: [{ who: null, text: 'คนห้าคนล้อมค่ายไว้ หัวหน้าของพวกเขาถือกระดาษแผ่นหนึ่ง ลายมือบนนั้นเป็นของมิล' }, { who: 'mil', text: 'หน้านั้น … ข้าเขียนให้เจ้าดูน่ากลัวไปหน่อย ข้าไม่คิดว่าจะมีใครเชื่อ' }],
    hints: ['มิลเดินไปหาหัวหน้าเอง เปิดทางให้เขาด้วยการยืนขวาง ผลัก หรือรักษา อย่าล้มใคร', 'มิลต้องยืนติดหัวหน้าตอนเริ่มรอบ 2 ครั้ง ไม่ต้องติดกันก็ได้'] };
  const milPen = { id: 'milPen', name: 'ทางเกวียนหน้าเหมือง · หน้าของมิล', R: 6, biome: 'hills', noFlee: true, look: 'olwenRoad',
    obj: { type: 'rout', text: 'ล้มผู้คุมขบวนให้หมด โดยให้มิลเป็นคนล้มหัวหน้า' },
    map: ['nnnnnnnnnnnnn', 'nMMM.....MMMn', 'nM.........Mn', 'nM.........Mn', 'n....#.#....n', 'n...........n', 'n...........n', 'n...........n', 'n..#.....#..n', 'n...........n', 'nM.........Mn', 'nMMM.....MMMn', 'nnnnnnnnnnnnn'],
    hero: { u: -1, v: 4 }, allies: [{ u: 0, v: 3 }, { u: 1, v: 4 }, { u: -2, v: 4 }], at: { mil: { u: 0, v: 3 } },
    enemies: [{ id: 'g1', kind: 'soldier', name: 'ผู้คุมขบวน', u: -2, v: 0, hp: .7, atkMul: .8, ct: 4 }, { id: 'g2', kind: 'soldier', name: 'ผู้คุมขบวน', u: 2, v: 0, hp: .7, atkMul: .8, ct: 2 }, { id: 'g3', kind: 'soldier', name: 'ผู้คุมขบวน', u: 0, v: -2, hp: .7, atkMul: .8, ct: 0 }, { id: 'cap', kind: 'soldier', name: 'หัวหน้าขบวน', u: 0, v: -4, hp: 1.7, ct: 0, stay: true }],
    trial: { who: 'mil', boss: 'cap', by: 1, goal: 'ให้มิลเป็นคนล้มหัวหน้าขบวน', done: 'มิลล้มหัวหน้าขบวนด้วยมือตัวเอง', other: 'คนอื่นล้มหัวหน้าขบวนไปแล้ว' },
    intro: [{ who: null, text: 'มิลปิดสมุดกลางหน้า เสียบปากกาไว้บนหูของคุณ แล้วชักดาบออกมาทั้งสองเล่ม' }, { who: 'mil', text: 'วันนี้เจ้าจดบ้าง ข้าจะไปอยู่ในเรื่อง' }],
    hints: ['ตีหัวหน้าให้อ่อนแรงได้ แต่คนสุดท้ายที่ฟันเขาต้องเป็นมิล ใช้ท่าของมิลหรือการ์ด "เรียกมิล" ก็นับ', 'ถ้าใกล้ล้มแล้ว สั่งเพื่อนคนอื่นให้ตามคุณหรือเฝ้าจุดไว้ก่อน'] };
  const milPenAlone = { ...milPen, id: 'milPenAlone', waves: { kind: 'soldier', first: 3, everyRounds: 2, per: 1, cap: 5, count: 2, mouths: [{ u: -1, v: -5 }, { u: 1, v: -5 }], as: { name: 'ผู้คุมขบวน', hpMul: .6, atkMul: .8 } }, waveHint: 'มีเสียงล้อเกวียนอีกคันดังมาจากหลังโค้ง', waveSay: 'คนคุมมาเพิ่ม!', waveLog: 'ผู้คุมจากเกวียนคันหลังวิ่งมาสมทบ',
    intro: [{ who: null, text: 'ไม่มีใครมาช่วย เพราะไม่มีใครเคยได้อ่านหน้านั้น มิลปิดสมุด เสียบปากกาไว้บนหูของคุณ แล้วชักดาบออกมาทั้งสองเล่ม' }, { who: 'mil', text: 'ข้าขายหน้านั้นไปแล้ว วันนี้ข้าจะเขียนใหม่ ด้วยอย่างอื่น' }] };

  /* ===================================================================================================
     v98.1818 · the trials of five classes (js/quests-class.js, approved 1 Jan 2027). The lead is alone (solo) and is lent the weapon and the cards of the class (lend), so that the trial shows how the class plays; nothing is lost.
     Warrior sc.dash (fell the leader in time) · Ranger sc.runners (nobody may stand beside you) · Mage sc.suit (only the right element counts) · Cleric sc.keep with rounds (the hurt one lives) · Rogue sc.eyes (behind the guards, take it, out)
     =================================================================================================== */
  const MOVES = { step: 2, walk: 7, run: 3 }, lendOf = (weapon, combat, movement = MOVES) => ({ weapon, deck: { movement, combat } });
  const sparring = kier => ({ id: kier ? 'sealWarriorKier' : 'sealWarrior', name: 'ลานซ้อมหลังสมาคม · แนวคู่ซ้อม', R: 6, biome: 'grass', poi: 'town', noFlee: true, solo: true, look: 'guardYard', lend: lendOf('sword', { attack: 7, skill: 2, whirl: 2, guard: 2, rest: 2 }),
    obj: { type: 'leader', text: 'ล้มหัวหน้าคู่ซ้อมให้ทันใน 6 รอบ' },
    map: ['xxxxxxxxxxxxx', 'xfffffffffffx', 'xf.........fx', 'xf.........fx', 'xf.........fx', 'xf..k...k..fx', 'xf..k...k..fx', 'xf..k...k..fx', 'xf.........fx', 'xf.........fx', 'xf.........fx', 'xfffffffffffx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 4 }, allies: [],
    enemies: [{ id: 's1', kind: 'soldier', name: kier ? 'เคียร์ในหมวกซ้อม' : 'คู่ซ้อมแนวหน้า', u: 0, v: 0, hp: .8, atkMul: .5, ct: 4 }, { id: 's2', kind: 'soldier', name: 'คู่ซ้อมแนวหน้า', u: -1, v: -1, hp: .75, atkMul: .5, ct: 2 }, { id: 's3', kind: 'soldier', name: 'คู่ซ้อมแนวหน้า', u: 1, v: -1, hp: .75, atkMul: .5, ct: 2 }, { id: 'cap', kind: 'soldier', name: 'หัวหน้าคู่ซ้อม', u: 0, v: -4, hp: 1.2, atkMul: .5, ct: 0, stay: true }],
    dash: { who: 'cap', turns: 6 },
    intro: [{ who: 'sqWarrior', text: 'ดาบไม้ทุกเล่ม ฉันนับหก ถ้ายังไม่ถึงคนข้างหลัง ก็เริ่มใหม่' }],
    hints: ['ไม่ต้องล้มทุกคน ล้มหัวหน้าคนเดียวก็จบ', 'ตรงกลางสั้นแต่มีคนยืนขวาง ทางข้างยาวกว่าแต่โล่ง'] });
  const sealWarrior = sparring(0), sealWarriorKier = sparring(1);
  const sealRanger = { id: 'sealRanger', name: 'ชายป่าเฟิร์นเวล · แพะแบกเป้าฟาง', R: 6, biome: 'forest', noFlee: true, solo: true, look: 'pineWood', lend: lendOf('bow', { attack: 7, snipe: 3, backShot: 3, rest: 2 }),
    obj: { type: 'rout', text: 'ล้มเป้าให้ครบ 4 ตัวก่อนมันถึงตัวคุณ' },
    map: ['xxxxxxxxxxxxx', 'xx.........xx', 'x...........x', 'x..#.....#..x', 'x...........x', 'x...........x', 'x.....~.....x', 'x....~~~....x', 'x..1........x', 'x.121.......x', 'x.111....#..x', 'xx.........xx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 4 }, allies: [],
    enemies: [{ id: 'r1', kind: 'goat', name: 'แพะแบกเป้า', u: 0, v: -5, hp: .9, atkMul: .3, ct: 0 }, { id: 'r2', kind: 'goat', name: 'แพะแบกเป้า', u: 4, v: -4, hp: .9, atkMul: .3, ct: 0 }],
    waves: { kind: 'goat', first: 3, everyRounds: 2, per: 1, cap: 4, count: 2, mouths: [{ u: 0, v: -5 }], as: { name: 'แพะแบกเป้า', hpMul: .9, atkMul: .3 } }, waveHint: 'มีเสียงกระดิ่งดังมาจากแนวต้นไม้', waveSay: 'มาอีกตัวแล้ว!', waveLog: 'แพะแบกเป้าอีกตัววิ่งออกมาจากแนวต้นไม้',
    runners: {},
    intro: [{ who: 'sqRanger', text: 'เป้าที่อยู่เฉยๆ ใครก็ยิงถูก ตัวนี้มันหิว และคุณมีแครอทอยู่ในกระเป๋า' }],
    hints: ['ต้นรอบของคุณ ถ้ามีแพะยืนติดตัวคุณ ถือว่าไม่ผ่าน', 'ขึ้นเนินทางซ้ายยิงได้แรงขึ้น หรือจะยิงแล้วถอยไปเรื่อยๆ ก็ได้'] };
  const sealMage = { id: 'sealMage', name: 'ลานซ้อมหลังสมาคม · หุ่นสี่ธาตุ', R: 6, biome: 'grass', poi: 'town', noFlee: true, solo: true, look: 'guardYard', lend: lendOf('staff', { flame: 3, frost: 3, thunder: 2, gust: 3, tide: 3, rest: 2 }),
    obj: { type: 'rout', text: 'ล้มหุ่นทั้ง 4 ตัวด้วยธาตุที่มันแพ้ ใน 9 รอบ' },
    map: ['xxxxxxxxxxxxx', 'xfffffffffffx', 'xf.........fx', 'xf.........fx', 'xf.........fx', 'xf...k.k...fx', 'xf.........fx', 'xf...k.k...fx', 'xf.........fx', 'xf.........fx', 'xf.........fx', 'xfffffffffffx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 3 }, allies: [],
    enemies: [{ id: 'd1', kind: 'dummy', name: 'หุ่นใบไม้ (พฤกษา)', el: 'nature', u: -3, v: 1, hp: .35 }, { id: 'd2', kind: 'dummy', name: 'หุ่นเปียก (น้ำ)', el: 'water', u: 3, v: 1, hp: .35 }, { id: 'd3', kind: 'dummy', name: 'หุ่นถ่านแดง (ไฟ)', el: 'fire', u: -2, v: -3, hp: .35 }, { id: 'd4', kind: 'dummy', name: 'หุ่นขนลุก (โกลาหล)', el: 'chaos', u: 2, v: -3, hp: .35 }],
    suit: { turns: 9 },
    intro: [{ who: 'sqMage', text: 'หุ่นสี่ตัว สี่ธาตุ ใช้ผิดตัวมันจะยืนเฉยๆ แล้วดูเหมือนหัวเราะ' }],
    hints: ['ไฟเผาใบไม้ น้ำแข็งแช่น้ำ น้ำดับไฟ ลมพัดความโกลาหลให้กระจาย', 'ผิดธาตุไม่เข้าเลย ลองชี้ที่หุ่นก่อนกดการ์ด จะเห็นว่าเข้าหรือไม่'] };
  const PUPIL = { kind: 'bandit', name: 'ศิษย์วิหารใส่หน้ากาก', hp: .6, atkMul: .4 };
  const sealCleric = { id: 'sealCleric', name: 'หน้าวิหารเฟิร์นเวล · คนเจ็บหนึ่งคน', R: 6, biome: 'town', noFlee: true, solo: true, look: 'orlaBed', lend: lendOf('staff', { mend: 4, bless: 4, attack: 3, push: 3, rest: 2 }),
    obj: { type: 'rout', text: 'ดูแลคนเจ็บให้รอดครบ 6 รอบ ไม่ต้องล้มใคร' },
    map: ['xxxxxxxxxxxxx', 'xxxxx...xxxxx', 'xxx.......xxx', 'xx.........xx', 'x..z.....k..x', 'x...........x', 'x...........x', 'x..F.....F..x', 'x...........x', 'x...........x', 'xx.........xx', 'xxx.......xxx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: -2 }, allies: [],
    enemies: [{ id: 'p1', ...PUPIL, u: -2, v: 3, ct: 2 }, { id: 'p2', ...PUPIL, u: 2, v: 3, ct: 0 }],
    keep: { name: 'คนเจ็บ', at: { u: 0, v: -4 }, hp: 30, hit: 6, rounds: 6, bleed: 5, folk: { body: 'carpenter', head: 'goatee', dress: 'slate', tone: 'pale', scarf: 'umberc' }, words: { fell: 'คนเจ็บหลับตาลง แล้วแอบลืมข้างหนึ่งดูคุณ', done: 'ครบหกรอบแล้ว คนเจ็บลุกขึ้นบิดขี้เกียจ' } },
    waves: { kind: 'bandit', first: 3, everyRounds: 2, per: 1, cap: 3, count: 2, mouths: [{ u: 0, v: 5 }], as: { name: PUPIL.name, hpMul: PUPIL.hp, atkMul: PUPIL.atkMul } }, waveHint: 'มีศิษย์อีกคนกำลังผูกหน้ากาก', waveSay: 'มาอีกคนแล้ว!', waveLog: 'ศิษย์วิหารอีกคนวิ่งออกมาจากมุมถนน',
    intro: [{ who: 'sqPriest', text: 'เขาเสียเลือดทุกรอบ และมีคนอยากลากเขาไป ข้าจะนับถึงหก' }],
    hints: ['ยืนติดคนเจ็บแล้วใช้การ์ดฟื้นฟู เขาจะฟื้นไปพร้อมกับคุณ', 'มีคุณยืนติดอยู่ คนเจ็บโดนแค่ครึ่งเดียว ผลักคนที่เข้ามาออกไปก็ได้'] };
  /* the yard behind the guild, walked and never fought in (js/dungeons.js guild · js/dungeon-walk.js): O = where a teacher or a thing of theirs stands */
  const sealYard = { id: 'sealYard', name: 'ลานหลังสมาคม', R: 6, biome: 'grass', poi: 'town', noFlee: true, obj: { type: 'rout', text: 'เดินไปหาครูของสายที่อยากลอง' },
    map: ['xxxxxxxxxxxxx', 'xfffOffffOffx', 'xfOO.O..O..fx', 'xf.O.......fx', 'xO.........fx', 'xfO........fx', 'xf.........fx', 'xO.........fx', 'xfO........fx', 'xO.........fx', 'xO..........x', 'xffffffffffxx', 'xxxxxxxxxxxxx'],
    hero: { u: 1, v: 1 }, allies: [], enemies: [{ id: 'g1', kind: 'soldier', u: 0, v: 0 }] };
  const sealRogue = { id: 'sealRogue', name: 'ลานซ้อมหลังสมาคม · ถุงของฟรีดา', R: 6, biome: 'grass', poi: 'town', noFlee: true, solo: true, look: 'guardYard', lend: lendOf('knife', { rest: 7, guard: 4, attack: 3 }, { step: 4, walk: 6, run: 2 }),
    obj: { type: 'escort', cells: [{ u: 0, v: -4 }], text: 'อ้อมหลังยามไปหยิบถุง แล้วกลับออกมาทางเดิม' },
    map: ['xxxxxxxxxxxxx', 'xfffffffffffx', 'xf...k.k...fx', 'xf.........fx', 'xf..k...k..fx', 'xf.........fx', 'xf.k..k..k.fx', 'xf.........fx', 'xf..k...k..fx', 'xf.........fx', 'xf.........fx', 'xfffffffffffx', 'xxxxxxxxxxxxx'],
    hero: { u: 0, v: 4 }, allies: [],
    enemies: [{ id: 'g1', kind: 'soldier', name: 'ยามซ้อม', u: -2, v: 1, passive: true }, { id: 'g2', kind: 'soldier', name: 'ยามซ้อม', u: 2, v: -1, passive: true }, { id: 'g3', kind: 'soldier', name: 'ยามซ้อม', u: 0, v: -2, passive: true }],
    eyes: { far: 4, lives: 2, take: { u: 0, v: -4 }, out: { u: 0, v: 4 }, turn: { g1: ['SW', 'SE', 'SW', 'NW'], g2: ['SE', 'SW', 'NW', 'SW'], g3: ['SW', 'NW', 'NE', 'SE'] } },
    intro: [{ who: 'sqRogue', text: 'ไม่ต้องล้มใคร ถ้าล้มแปลว่ามีคนเห็นคุณแล้ว' }],
    hints: ['สีแดงคือที่ยามมองเห็นตอนนี้ เส้นประคือที่เขาจะหันไปต้นรอบหน้า', 'วิ่งผ่านสีแดงได้ แต่อย่าหยุดยืน · โดนเห็นได้หนึ่งครั้ง ครั้งที่สองต้องเริ่มใหม่'] };

  const SCENES = { sealWarrior, sealWarriorKier, sealRanger, sealMage, sealCleric, sealRogue, sealYard, milRoad, milFold, milHunters, milPen, milPenAlone, orlaBed, orlaNight, orlaPost, orlaPostIll, olwenForge, olwenWild, olwenRoad, olwenRoadShaky, nadiaQuay, nadiaRope, nadiaRopeLate, lunaRuin, lunaPage, lunaVault, lunaVaultHeld, renThree, renWrongMan, pineGrave, pineGraveRen, emptyDen, shadowPack, shadowPackLate, wallGap, bergBait, stampede, ...LINES6, sigridPass, sigridWolves, sigridSeventh, northGate, kierAlone, kierTrial, ...KNIGHTS, stoneDoorHelp, stoneDoorShut, closedGate, edwinRun, edwinRunLate, mumRun, mumRunLate, barnEarly, barnLate, watchFence, watchCamp, guardYard, denMouth, denHall, denLair, hungerPitFreed, hungerPitVoice, hungerPitSeal, hungerPitFreedVoice, hungerPitFreedSeal, raftLanding, raftLandingPoor, hungerPit, convoyPass, campDefense, moonGuard, dragonLair, goatStreet, festivalRaid, trainingYard, ruinHut, wallFront, rootHall, rootHallSoft, shedSiege, mouthProp, mouthPropHard, railHall, railHallLeak, millYard, millYardAlert, millWheel, millSacks, millStore, sluiceHall, sunkStair, sunkStairFew, pillarRoom, pillarRoomFew, leverRoom, leverRoomFew, leverRoomKnown, leverRoomKnownFew, snowFort, snowFortMen, snowFortFar, snowFortMenFar, winchBridge, fortWall, fortWallEarly, fortWallFar, fortWallEarlyFar, fortYard, fortYardEarly, fortYardFar, fortYardEarlyFar, fortTower, fortTowerFar };
  /* v98.1299 · taller ground for the editor's play-test: levels 3..8 (the fixed scenes only use 1 and 2) */
  for (let i = 3; i <= 8; i++) TILE[i] = { k: 'normal', level: i };
  /* v98.1299 · ?labscene=1&scene=__lab — the Editor's play-test (battleground.html 🧪) fights on a chunk drawn in the lab: the page writes the scene to sessionStorage, this adds it. Never saved, never listed. */
  try { if (/[?&]labscene=1/.test(root.location?.search || '')) { const o = JSON.parse(root.sessionStorage.getItem('agrenor-lab-scene') || 'null'); if (o && Array.isArray(o.map)) SCENES.__lab = o } } catch (e) { }
  /* v98.1819 · a walking page of a quest (js/walk-stage.js) */
  try { if (/[?&]scene=__walk/.test(root.location?.search || '')) { const o = JSON.parse(root.sessionStorage.getItem('agrenor-walk-stage') || 'null'); if (o && Array.isArray(o.map)) SCENES.__walk = o } } catch (e) { }

  /* ---------- ข้อมูลช่อง ---------- */
  /* v98.1436 · TODO §61 B4 (S3): a prop takes as many cells as its picture covers at the 1.6× battle cell (FIELD_K 2.4 ÷ FIELD_ART_K 1.5).
     Measured drawn width ÷ cell width: market stalls 1.7–2.0 · veg stand 2.0 · trees / wagon / fallen tree / broken wall 2.1–2.9 → a 2×2 block;
     everything else 0.5–1.3 → one cell. The letter in the map is the block's ANCHOR (its smallest u and v); the block covers u..u+1 × v..v+1 and is drawn at its centre
     (same 2×2 "big" block as the random maps' trees, js/field-host.js · js/bg-field.js). A covered cell's own letter is ignored (validate() reports it). */
  const FOOT = { stallR: 2, stallB: 2, vegstand: 2, tree: 2, pine: 2, deadtree: 2, wagon: 2, fallentree: 2, brokenwall: 2 };
  const blockCache = new WeakMap();
  function blocksOf(sc) {
    let b = blockCache.get(sc.map); if (b) return b; b = new Map(); let id = 0; const R = sc.R;
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const t = TILE[sc.map[v + R][u + R]]; if (!t || FOOT[t.prop] !== 2) continue; const k = u + ',' + v; if (b.has(k)) continue; id++;
      for (let dv = 0; dv < 2; dv++) for (let du = 0; du < 2; du++) { const a = u + du, c = v + dv; if (Math.abs(a) > R || Math.abs(c) > R) continue; const kk = a + ',' + c; if (!b.has(kk)) b.set(kk, { id, anchor: !du && !dv, kind: t.prop, at: [u, v] }) } }
    blockCache.set(sc.map, b); return b;
  }
  function cell(sc, u, v) {
    const R = sc.R; if (Math.abs(u) > R || Math.abs(v) > R) return { k: 'blocked', level: 0, prop: 'boulder' };
    const ch = sc.map[v + R][u + R], t = TILE[ch] || TILE['.'], bk = blocksOf(sc).get(u + ',' + v);
    if (bk) { const a = TILE[sc.map[bk.at[1] + R][bk.at[0] + R]]; return { k: 'blocked', level: a.level || 0, prop: bk.anchor ? bk.kind : null, ch, big: { id: bk.id, anchor: bk.anchor, kind: bk.kind } } }
    return { k: t.k, level: t.level || 0, prop: t.prop || null, ch };
  }
  const walk = (sc, u, v) => cell(sc, u, v).k !== 'blocked';
  const lowCell = (sc, u, v) => walk(sc, u, v) && cell(sc, u, v).level === 0;   /* the basin of a scene with a tide */
  /* หน่วยเริ่มต้นแบบทั่วไป (town-battle ใช้สร้างจริง · เทสต์/ตัวจำลองใช้ตรง ๆ) */
  function units(sc) { return { hero: { ...sc.hero }, allies: sc.allies.map(a => ({ ...a })), enemies: sc.enemies.map(e => ({ ...e })) } }

  /* which cards are heard: heavy blows, shoves, area hits, thunder, fire and falling rock · quiet: plain blades, arrows, ice, light, healing */
  const LOUD_FX = new Set(['lightning', 'fire', 'earth', 'blunt']);
  const loud = c => !!c && !c.self && !c.guard && !c.healAll && !!(c.push || c.aoe || c.throwBack || c.bumpDmg || (c.big || 1) >= 1.4 || LOUD_FX.has(c.fx));
  /* ---------- กติกาของฉาก ----------
     api = { alive(u), mk(kind, pos, extra) → หน่วยใหม่ที่ผูกภาพแล้ว (ตัวเรียกให้), free(u,v) → ช่องว่าง? } ; ผลคือรายการ step สำหรับเล่นภาพ */
  function rules(sc, api) {
    const AK = sc.anchorKind || 'hungerRoot', isRoot = u => u.kind === AK, roots = st => st.units.filter(u => u.side === 'monster' && isRoot(u) && api.alive(u)), boss = st => st.units.find(u => u.boss && u.side === 'monster');
    const nearestFree = (st, p) => { for (let r = 0; r <= 4; r++) for (let du = -r; du <= r; du++) for (let dv = -r; dv <= r; dv++) { if (Math.max(Math.abs(du), Math.abs(dv)) !== r) continue; const u = p.u + du, v = p.v + dv; if (walk(sc, u, v) && api.free(st, u, v)) return { u, v } } return null };
    /* v98.1586 · the old mine: a ceiling that rests on roots and timbers (sc.shore) · tiles 'fall' / 'lash' are warnings only, the blow lands at the start of the next round */
    const around = p => { const o = []; for (let du = -1; du <= 1; du++) for (let dv = -1; dv <= 1; dv++) if (walk(sc, p.u + du, p.v + dv)) o.push({ u: p.u + du, v: p.v + dv }); return o };
    function shoreTurn(st, b, r, steps) {
      const S = sc.shore, W = st.shore = st.shore || { props: [], cut: {}, fall: [], lash: null }, T = st.tiles = st.tiles || {}, k = c => c.u + ',' + c.v, at = c => st.units.find(x => { const f = x.fp || 1; return api.alive(x) && c.u >= x.u && c.u < x.u + f && c.v >= x.v && c.v < x.v + f });   /* the trunk is a 2×2 block */
      const blow = (u, raw) => api.hurt ? api.hurt(st, u, raw).damage : (u.hp = Math.max(0, u.hp - Math.round(raw)), Math.round(raw)), warn = (c, kind) => { if (T[k(c)]?.k !== 'stone' && T[k(c)]?.k !== 'fall') T[k(c)] = { k: kind, t: 2 } };
      const collapseSoon = p => { W.fall.push({ u: p.u, v: p.v }) };
      /* 1 · what was announced last round lands now */
      if (W.lash) { const hits = []; for (const c of W.lash) { const x = at(c); if (x && x.side === 'hero') hits.push({ target: x, damage: blow(x, b.atk * S.lash), notes: [] }); const P = W.props.find(q => k(q) === k(c)); if (P && --P.hp <= 0) { W.props.splice(W.props.indexOf(P), 1); delete T[k(c)]; W.broke = P } }
        st.log.push('รากฟาดพื้น' + (hits.length ? ' (' + hits.map(h => h.target.name + ' −' + h.damage).join(', ') + ')' : ' ไม่โดนใคร')); steps.push({ type: 'bossSkill', unit: b, name: 'รากฟาด', fx: 'earth', hits, cells: W.lash }); W.lash = null; if (W.broke) { steps.push({ type: 'say', unit: b, text: 'ไม้ค้ำหักแล้ว 1 ต้น!', big: true }); collapseSoon(W.broke); W.broke = null } }
      const landing = W.down || []; W.down = null;
      for (const p of landing) { const hits = []; for (const c of around(p)) { delete T[k(c)]; const x = at(c); if (!x || x.kind === S.kind || hits.some(h => h.target === x)) continue; hits.push({ target: x, damage: x === b ? blow(x, b.maxHp * S.crush) : blow(x, b.atk * S.fall), notes: [] }) }
        for (const c of around(p)) { if (at(c) || S.spots.some(q => k(q) === k(c))) continue; T[k(c)] = { k: k(c) === k(p) ? 'stone' : 'rubble', t: 999 } }
        st.log.push('เพดานถล่ม' + (hits.length ? ' (' + hits.map(h => h.target.name + ' −' + h.damage).join(', ') + ')' : '')); steps.push({ type: 'bossSkill', unit: b, name: 'เพดานถล่ม', fx: 'earth', hits, cells: around(p) }) }
      if (!api.alive(b)) { st.outcome = 'win'; st.wonBy = 'fell'; return }
      if (!api.alive(st.units[0])) { st.outcome = 'lose'; return }
      /* 2 · somebody has held a spot through the round: the timber stands */
      for (const q of S.spots) { if (W.props.some(x => k(x) === k(q))) continue; const x = at(q); if (!x || x.side !== 'hero' || r < 2) continue; W.props.push({ u: q.u, v: q.v, hp: S.wood }); st.log.push(x.name + ' ตั้งไม้ค้ำ'); steps.push({ type: 'say', unit: x, text: 'ตั้งไม้ค้ำแล้ว ' + W.props.length + '/' + S.spots.length, big: true }) }
      if (W.props.length === S.spots.length) { st.outcome = 'win'; st.wonBy = 'shore'; steps.push({ type: 'say', unit: b, text: 'เจ้าไม้เฒ่าคลายราก ทางเปิดแล้ว', big: true }); return }
      /* 3 · roots cut since last round: they hurt the tree, and their ceiling comes down next round */
      for (const x of st.units) if (x.kind === S.kind && !api.alive(x) && !W.cut[x.sceneId || x.id]) { W.cut[x.sceneId || x.id] = 1; b.hp = Math.max(1, b.hp - Math.round(b.maxHp * S.cut)); collapseSoon(x); steps.push({ type: 'say', unit: b, text: 'รากค้ำขาด! เพดานกำลังจะถล่ม ออกจากช่องสีแดง', big: true }) }
      if (W.fall.length) { W.down = W.fall; W.fall = []; for (const p of W.down) for (const c of around(p)) { delete T[k(c)]; warn(c, 'fall') } }
      /* 4 · the next lash: the row or column that holds most of our side (the hero counts a little more) */
      const ours = st.units.filter(x => x.side === 'hero' && api.alive(x)); let best = null;
      for (const ax of ['v', 'u']) for (const val of new Set(ours.map(x => x[ax]))) { const n = ours.filter(x => x[ax] === val).reduce((a, x) => a + (x.id === 'hero' ? 1.5 : 1), 0) + W.props.filter(x => x[ax] === val).length * .6 + (ax === (r % 2 ? 'v' : 'u') ? .4 : 0) - (W.last === ax + val ? 1 : 0); if (!best || n > best.n) best = { ax, val, n } }
      if (best && r >= 2) { W.last = best.ax + best.val; W.lash = []; for (let i = -sc.R; i <= sc.R; i++) { const c = best.ax === 'v' ? { u: i, v: best.val } : { u: best.val, v: i }; if (walk(sc, c.u, c.v) && at(c) !== b) W.lash.push(c) } for (const c of W.lash) warn(c, 'lash') }
    }
    /* v98.1587 · the same roof without a boss: timbers that stand from the start are units (prop: true), the ones we set are W.props */
    function roofTurn(st, r, steps, who) {
      const S = sc.shore, W = st.shore = st.shore || { props: [], cut: {}, fall: [], lash: null }, T = st.tiles = st.tiles || {}, k = c => c.u + ',' + c.v, at = c => st.units.find(x => api.alive(x) && x.u === c.u && x.v === c.v);
      const near = (a, b, n) => Math.max(Math.abs(a.u - b.u), Math.abs(a.v - b.v)) <= n, isSpot = c => S.spots.some(q => k(q) === k(c)), set = q => W.props.some(x => k(x) === k(q));
      const blow = (u, raw) => api.hurt ? api.hurt(st, u, raw).damage : (u.hp = Math.max(0, u.hp - Math.round(raw)), Math.round(raw)), foes = () => st.units.filter(x => x.side === 'monster' && !x.prop && api.alive(x));
      const prop = (q, x) => { W.props.push({ u: q.u, v: q.v, hp: S.wood }); st.log.push(x.name + ' ตั้งไม้ค้ำ'); steps.push({ type: 'say', unit: x, text: 'ตั้งไม้ค้ำแล้ว ' + W.props.length + '/' + S.spots.length, big: true }) };
      const landing = W.down || []; W.down = null; for (const key in T) if (T[key].k === 'fall') delete T[key];
      if (r >= 2) for (const q of S.spots) { const x = at(q); if (!set(q) && x?.side === 'hero') prop(q, x) }   /* first the timbers: held in time = that roof does not fall */
      for (const p of landing) { if (set(p)) { st.log.push('ค้ำทัน เพดานไม่ถล่ม'); continue }
        const hits = []; for (const c of around(p)) { const x = at(c); if (!x || x.prop) continue; hits.push({ target: x, damage: x.side === 'monster' ? blow(x, x.maxHp * S.crush) : blow(x, S.fall), notes: [] }) }
        for (const c of around(p)) if (!at(c) && !isSpot(c)) T[k(c)] = { k: k(c) === k(p) ? 'stone' : 'rubble', t: 999 };
        if (S.chest && near(S.chest, p, 1)) { W.buried = true; st.log.push('ลังเก่าถูกหินทับ') }
        st.log.push('เพดานถล่ม' + (hits.length ? ' (' + hits.map(h => h.target.name + ' −' + h.damage).join(', ') + ')' : '')); steps.push({ type: 'bossSkill', unit: who, name: 'เพดานถล่ม', fx: 'earth', hits, cells: around(p) }) }
      if (!api.alive(st.units[0])) { st.outcome = 'lose'; return }
      if (S.all && W.props.length === S.spots.length) { st.outcome = 'win'; st.wonBy = 'propped'; return }
      if (!S.all && !foes().length) { st.outcome = 'win'; return }
      /* kobolds knock at a timber: one of ours that they stand beside · an old one when one of us stands under it */
      const knock = foes().filter(x => (S.smash || []).includes(x.kind));
      for (const p of W.props.slice()) { const x = knock.find(m => near(m, p, 1)); if (!x) continue; st.log.push(x.name + ' ทุบไม้ค้ำ'); if (--p.hp > 0) { steps.push({ type: 'say', unit: x, text: 'ทุบไม้ค้ำ!' }); continue } W.props.splice(W.props.indexOf(p), 1); W.fall.push({ u: p.u, v: p.v }); steps.push({ type: 'say', unit: x, text: 'ไม้ค้ำหักแล้ว 1 ต้น!', big: true }) }
      for (const p of st.units.filter(x => x.prop && api.alive(x))) { const x = knock.find(m => near(m, p, 2)); if (!x || !st.units.some(h => h.side === 'hero' && api.alive(h) && near(h, p, 1))) continue; p.hp = Math.max(0, p.hp - Math.ceil(p.maxHp / 2)); st.log.push(x.name + ' ทุบ' + p.name); steps.push({ type: 'say', unit: x, text: 'ทุบไม้ค้ำที่เรายืนอยู่!' }) }
      for (const p of st.units) if (p.prop && !api.alive(p) && !W.cut[p.sceneId || p.id]) { W.cut[p.sceneId || p.id] = 1; W.fall.push({ u: p.u, v: p.v }); steps.push({ type: 'say', unit: who, text: 'ไม้ค้ำหัก! เพดานกำลังจะถล่ม ออกจากช่องสีแดง', big: true }) }
      if (S.crack && r % S.crack === 0) { const open = S.spots.filter(q => !set(q)); if (open.length) { const q = open[(r / S.crack) % open.length]; if (!W.fall.some(p => k(p) === k(q))) W.fall.push({ u: q.u, v: q.v }) } }
      if (W.fall.length) { W.down = W.fall; W.fall = []; for (const p of W.down) for (const c of around(p)) if (T[k(c)]?.k !== 'stone') T[k(c)] = { k: 'fall', t: 2 } }
    }
    /* v98.1594 · a guarded store: noise calls the guards (sc.noise) */
    const noiseOf = st => st.noise = st.noise || { n: sc.noise.start || 0, max: sc.noise.max, mill: 0, barred: {} };
    const quietNow = st => !!(st.noise && st.noise.mill > 0), hornUp = st => st.units.some(u => u.kind === 'alarmHorn' && api.alive(u));
    /* b = who shouts and speaks for the gang: the boss, or in a room without one the guard noise.caller (null once he is down) */
    function noiseTurn(st, b, r, steps) {
      const S = sc.noise, N = noiseOf(st), voice = b || st.units.find(x => x.side === 'monster' && !x.prop && x.kind !== 'alarmHorn' && api.alive(x)) || st.units[0], on = c => st.units.find(x => x.side === 'hero' && api.alive(x) && x.u === c.u && x.v === c.v), horn = st.units.find(u => u.kind === 'alarmHorn');
      N.horn = hornUp(st); if (N.mill > 0) N.mill--;
      if (r >= 2) {
        const x = S.lever && on(S.lever); if (x) { if (!N.mill) steps.push({ type: 'say', unit: x, text: 'โม่หมุนแล้ว เสียงของเราถูกกลบ ' + S.mill + ' รอบ', big: true }); N.mill = S.mill; st.log.push(x.name + ' หมุนโม่') }
        for (const d of S.doors) { const y = !N.barred[d.id] && on(d); if (!y) continue; N.barred[d.id] = 1; st.log.push(y.name + ' ลงกลอน' + d.name); steps.push({ type: 'say', unit: y, text: 'ลงกลอน' + d.name + 'แล้ว ' + Object.keys(N.barred).length + '/' + S.doors.length, big: true }) }
      }
      if (!N.horn && !N.told) { N.told = 1; N.n = 0; steps.push({ type: 'say', unit: voice, text: 'แตรพังแล้ว เรียกพวกไม่ได้อีก', big: true }); st.log.push('แตรพังแล้ว') }
      if (!N.horn && S.doors.length && S.doors.every(d => N.barred[d.id])) { st.outcome = 'win'; st.wonBy = S.caller ? 'sealed' : 'talk'; steps.push({ type: 'say', unit: voice, text: S.caller ? 'ไม่มีใครมาช่วยแล้ว… พวกเราวางอาวุธ' : 'พอแล้ว! ข้ายอมคุย', big: true }); return }
      if (!N.horn) return;
      if (b?.woke && r >= 2 && !quietNow(st)) { N.n = Math.min(S.max, N.n + 1); steps.push({ type: 'say', unit: b, text: 'มีคนบุก! เป่าแตรเร็ว!' }); st.log.push(b.name + ' ตะโกน เสียง ' + N.n + '/' + S.max) }
      if (N.n < S.max) return;
      N.n = 0; N.blasts = (N.blasts || 0) + 1; st.log.push('แตรดัง'); steps.push({ type: 'say', unit: horn, text: 'แตรดังแล้ว!', big: true });
      for (const u of st.units) if (u.side === 'monster' && u.hold) u.woke = true;
      let room = S.cap - st.units.filter(u => u.fromWave && api.alive(u)).length;
      for (const d of S.doors) { if (N.barred[d.id] || room <= 0) continue; const p = nearestFree(st, d), nu = p && api.mk(S.kind, p, { fromWave: r }); if (!nu) continue; st.units.push(nu); room--; st.log.push('โจรออกมาจาก' + d.name); steps.push({ type: 'spawn', unit: nu, text: 'โจรออกมาจาก' + d.name }) }
    }
    /* v98.1631 · the hall under the lake: the water rises and falls (sc.tide) · low ground = level 0 */
    const wetAt = (st, u, v) => !!(sc.tide && st.tide?.high && lowCell(sc, u, v));
    const stony = u => !!(sc.tide && u.side === 'monster' && (u.boss || sc.tide.stone?.includes(u.sceneId)));   /* hard on dry stone, open in the water */
    const tideOf = st => st.tide = st.tide || { high: false, left: sc.tide.every, pulled: {} };
    function tideTurn(st, b, r, steps) {
      const S = sc.tide, N = tideOf(st), hu = st.units.find(u => u.side === 'hero'), who = b || hu; if (r < 2) return;
      const man = d => st.units.find(x => x.side === 'hero' && api.alive(x) && x.u === d.u && x.v === d.v), beset = d => st.units.find(x => x.side === 'monster' && api.alive(x) && Math.abs(x.u - d.u) + Math.abs(x.v - d.v) <= 1);
      const held = S.levers.filter(d => !N.pulled[d.id] && man(d)), lv = held.find(d => !beset(d)); if (!lv && held.length) { const x = man(held[0]); st.log.push(x.name + ' ถูกขวาง ดึงคันโยกไม่ได้'); steps.push({ type: 'say', unit: x, text: 'มีตัวขวางอยู่ ดึงคันโยกไม่ได้' }) }
      if (lv) { if (b) b.woke = true; const x = man(lv), n = Object.keys(N.pulled).length + 1; N.pulled[lv.id] = 1; N.left++; st.log.push(x.name + ' ดึง' + lv.name + ' ' + n + '/' + S.levers.length); steps.push({ type: 'say', unit: x, text: 'ดึง' + lv.name + 'แล้ว ' + n + '/' + S.levers.length, big: true });
        if (n === S.levers.length) { st.outcome = 'win'; st.wonBy = 'sluice'; steps.push({ type: 'say', unit: who, text: b ? 'ประตูน้ำปิดสนิท ผู้เฝ้ากลับไปยืนที่เดิม' : 'โซ่เลื่อน ประตูห้องถัดไปเปิดแล้ว', big: true }); return } }
      if (--N.left <= 0) { N.high = !N.high; N.left = S.every; st.log.push(N.high ? 'น้ำขึ้น' : 'น้ำลง'); steps.push({ type: 'say', unit: hu, text: N.high ? 'น้ำขึ้นแล้ว!' : 'น้ำลงแล้ว ข้ามแอ่งได้', big: true });
        if (N.high) { for (const k in st.tiles || {}) { const [u, v] = k.split(',').map(Number); if (st.tiles[k].k === 'fire' && lowCell(sc, u, v)) delete st.tiles[k] }
          let room = S.cap - st.units.filter(u => u.side === 'monster' && u.kind === S.kind && api.alive(u)).length; for (const m of S.mouths) { if (room <= 0) break; const p = nearestFree(st, m), nu = p && api.mk(S.kind, p, { fromWave: r }); if (!nu) continue; st.units.push(nu); room--; st.log.push('ปลิงออกมาจากท่อ'); steps.push({ type: 'spawn', unit: nu, text: 'ปลิงออกมากับน้ำ!' }) } } }
      else if (N.left === 1) steps.push({ type: 'say', unit: hu, text: N.high ? 'รอบหน้าน้ำจะลง' : 'รอบหน้าน้ำจะขึ้น' });
    }
    /* v98.1639 · the river chain of fort Talmir (sc.chain) */
    const chainOf = st => st.chain = st.chain || { by: [], taut: false, notch: 0, pin: 0, still: 0, sent: 0, left: sc.chain.every, at: 0 };
    function chainTurn(st, r, steps) {
      const S = sc.chain, N = chainOf(st), hu = st.units.find(u => u.side === 'hero'); if (r < 2) return;
      const man = d => st.units.find(x => x.side === 'hero' && api.alive(x) && !x.stun && x.u === d.u && x.v === d.v), beset = d => st.units.some(x => x.side === 'monster' && api.alive(x) && Math.abs(x.u - d.u) + Math.abs(x.v - d.v) <= 1);
      const held = []; for (const w of S.winches) { const x = man(w); if (!x) continue; if (beset(w)) { st.log.push(x.name + ' ถูกขวาง หมุนกว้านไม่ได้'); steps.push({ type: 'say', unit: x, text: 'มีตัวขวางอยู่ หมุนกว้านไม่ได้' }) } else held.push(x) }
      N.by = held.map(x => x.id); N.taut = held.length > 0;
      const calm = N.sent >= S.climbs && !st.units.some(x => x.side === 'monster' && api.alive(x) && !x.prop), P = S.pin, px = P && man(P);
      if (px) { if (beset(P)) { st.log.push(px.name + ' ถูกขวาง ตอกสลักไม่ได้'); steps.push({ type: 'say', unit: px, text: 'มีตัวขวางอยู่ ตอกสลักไม่ได้' }) } else { N.by.push(px.id); N.pin = calm ? P.keep : N.pin + 1; st.log.push('สลักขยับ ' + N.pin + '/' + P.keep);
        if (N.pin >= P.keep) { st.outcome = 'win'; st.wonBy = 'drop'; N.taut = false; steps.push({ type: 'say', unit: px, text: 'สลักหลุดแล้ว โซ่จมลงไปพร้อมกับทุกอย่างที่เกาะมันอยู่', big: true }); return } steps.push({ type: 'say', unit: px, text: 'สลักขยับ ' + N.pin + '/' + P.keep, big: true }) } }
      if (calm && !held.length && !px && ++N.still >= S.quiet) { st.outcome = 'win'; st.wonBy = 'clear'; return }
      if (calm && !held.length && N.still === 1) steps.push({ type: 'say', unit: hu, text: 'ไม่มีอะไรขวางแล้ว ไปที่กว้านเพื่อยกโซ่ หรือไปที่สลักเพื่อปลดทิ้ง', big: true });
      if (held.length === S.winches.length || calm && held.length) { N.notch = calm ? S.keep : N.notch + 1; st.log.push('โซ่ขึ้น ' + N.notch + '/' + S.keep); if (N.notch >= S.keep) { st.outcome = 'win'; st.wonBy = 'chain'; steps.push({ type: 'say', unit: hu, text: 'โซ่เข้าที่แล้ว สัตว์น้ำปล่อยมือแล้วจมหายไป', big: true }); return } steps.push({ type: 'say', unit: hu, text: 'สองฝั่งหมุนพร้อมกัน โซ่ขึ้น ' + N.notch + '/' + S.keep, big: true }) }
      if (N.sent >= S.climbs) return;
      if (--N.left > 0) { if (N.left === 1 && !N.taut) steps.push({ type: 'say', unit: hu, text: 'มีเสียงขูดโซ่ใต้สะพาน รอบหน้าจะมีตัวปีนขึ้นมา' }); return }
      N.left = S.every; N.sent++;
      if (N.taut) { st.log.push('โซ่ตึง ฝูงที่ ' + N.sent + ' ปีนไม่ได้'); steps.push({ type: 'say', unit: held[0], text: 'โซ่ตึง ฝูงนี้ปีนไม่ขึ้น ว่ายหนีไปแล้ว', big: true }); return }
      let room = S.cap - st.units.filter(u => u.side === 'monster' && api.alive(u)).length;
      for (let i = 0; i < S.per; i++) { const m = S.mouths[N.at++ % S.mouths.length], p = room > 0 && nearestFree(st, m), nu = p && api.mk(S.kind, p, { fromWave: r }); if (!nu) continue; st.units.push(nu); room--; st.log.push('ปลิงปีนโซ่ขึ้นมา'); steps.push({ type: 'spawn', unit: nu, text: 'ปลิงปีนโซ่ขึ้นมา!' }) }
    }
    /* v98.1641 · things to touch (sc.touch) */
    /* v98.1775 · someone to talk round (sc.sway): one voice a round, whoever of the best is there speaks first */
    const swayOf = st => st.sway = st.sway || { n: 0, by: [], said: 0 };
    const onGold = (st, u) => (st.obj?.cells || []).some(c => c.u === u.u && c.v === u.v);
    function swayTurn(st, r, steps) {
      const S = sc.sway, N = swayOf(st), on = st.units.filter(u => u.side === 'hero' && api.alive(u) && onGold(st, u)), who = on.find(u => u.key === S.best) || on.find(u => u.id !== 'hero') || on[0]; N.by = who ? [who.id] : [];
      if (r < 2) return; if (!who) { steps.push({ type: 'say', unit: st.units.find(u => u.side === 'hero'), text: 'ยังไม่มีใครยืนคุยกับ' + S.name }); return }
      const best = who.key === S.best; N.n = Math.min(S.need, N.n + (best ? S.bestN : 1)); st.log.push(who.name + ' พูดกับ' + S.name + ' ' + N.n + '/' + S.need);
      if (N.n >= S.need) { st.outcome = 'win'; st.wonBy = 'calm'; steps.push({ type: 'say', unit: who, text: S.name + 'วางดาบลงกับพื้น', big: true }); return }
      const L = S.lines[N.said % S.lines.length]; N.said++; steps.push({ type: 'say', unit: who, text: (best ? L[1] : 'ฟังบรัมหน่อย เขามาหาเจ้านะ') + ' · ' + L[2] + ' ' + N.n + '/' + S.need, big: true });
    }
    /* v98.1779 · one person to lead out (sc.escort) */
    const escortOf = st => st.escort = st.escort || { u: sc.escort.at.u, v: sc.escort.at.v, grip: 0, said: 0 };
    /* Bram stays beside the person; the guards who came for him / her try to get beside too */
    function escortSeek(st, u) { const N = escortOf(st), mine = u.side === 'hero'; if (mine ? u.key !== sc.escort.by || u.control || ['guard', 'follow'].includes(u.order) : !goesFor(u)) return null; if (beside(u, N)) return [{ u: u.u, v: u.v }];
      const C = [[0, -1], [1, 0], [-1, 0], [0, 1]].map(([a, b]) => ({ u: N.u + a, v: N.v + b })).filter(c => walk(sc, c.u, c.v) && api.free(st, c.u, c.v)); return C.length ? C : null }
    const beside = (a, b) => Math.abs(a.u - b.u) + Math.abs(a.v - b.v) === 1;
    const goesFor = u => !!u.fromWave || !!sc.enemies.find(e => e.id === u.sceneId)?.grab;
    function escortTurn(st, r, steps) {
      const S = sc.escort, N = escortOf(st), hu = st.units.find(u => u.id === 'hero') || st.units.find(u => u.side === 'hero'), k = (u, v) => u + ',' + v; if (r < 2) return;
      /* 1 · the guards' grip is judged where everybody stood at the end of the round */
      const foe = st.units.find(x => x.side === 'monster' && api.alive(x) && beside(x, N)), ours = st.units.some(x => x.side === 'hero' && api.alive(x) && beside(x, N));
      if (foe && !ours) { N.grip++; st.log.push(foe.name + ' คว้า' + S.name + ' ' + N.grip + '/' + S.hold); if (N.grip >= S.hold) { st.outcome = 'lose'; steps.push({ type: 'say', unit: foe, text: 'จับตัวได้แล้ว!', big: true }); return } steps.push({ type: 'say', unit: foe, text: 'คว้าแขน' + S.name + 'ไว้! รอบนี้ต้องมีคนไปยืนข้าง ๆ', big: true }); return }   /* held: no step this round */
      N.grip = 0;
      /* 2 · the person walks after the hero */
      const busy = (u, v) => st.units.some(x => api.alive(x) && x.u === u && x.v === v), foeAt = (u, v) => st.units.some(x => x.side === 'monster' && api.alive(x) && x.u === u && x.v === v), from = new Map([[k(N.u, N.v), null]]), q = [{ u: N.u, v: N.v, d: 0 }]; let goal = null;
      while (q.length && !goal) { const c = q.shift(); if (beside(c, hu) && (!busy(c.u, c.v))) { goal = c; break } for (const [a, b] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const u = c.u + a, v = c.v + b; if (from.has(k(u, v)) || !walk(sc, u, v) || foeAt(u, v)) continue; from.set(k(u, v), c); q.push({ u, v, d: c.d + 1 }) } }
      if (goal) { const path = []; for (let c = goal; c; c = from.get(k(c.u, c.v))) path.unshift(c); let i = Math.min(S.step, path.length - 1); while (i > 0 && busy(path[i].u, path[i].v)) i--; N.u = path[i].u; N.v = path[i].v }
      /* 3 · out? */
      const E = S.exits.find(e => e.cells.some(c => c.u === N.u && c.v === N.v || beside(N, hu) && c.u === hu.u && c.v === hu.v));
      if (E && sc.aim && aimOf(st).stood < sc.aim.need) { steps.push({ type: 'say', unit: hu, text: 'เรนยังเล็งอยู่ ต้องยืนขวางเขาก่อน ' + aimOf(st).stood + '/' + sc.aim.need, big: true }); return }
      if (E) { st.outcome = 'win'; st.wonBy = E.id; steps.push({ type: 'say', unit: hu, text: 'พา' + S.name + 'ออกมาได้แล้ว', big: true }); return }
      if (N.said < S.lines.length && r % 2 === 1) steps.push({ type: 'say', unit: st.units.find(u => u.key === S.by && api.alive(u)) || hu, text: S.name + ': ' + S.lines[N.said++] });
    }
    /* v98.1801 · Ren aims at the man who is led out (sc.aim) */
    const aimOf = st => st.aimed = st.aimed || { hp: sc.aim.hp, stood: 0 };
    /* the cells strictly between two places, on the straight line */
    function between(a, b) { const n = Math.max(Math.abs(a.u - b.u), Math.abs(a.v - b.v)), L = []; for (let i = 1; i < n; i++) L.push({ u: Math.round(a.u + (b.u - a.u) * i / n), v: Math.round(a.v + (b.v - a.v) * i / n) }); return L }
    function aimTurn(st, r, steps) {
      const S = sc.aim, N = aimOf(st), a = keyed(st, S.who), E = escortOf(st); if (r < 2 || !a || !api.alive(a) || a.stun || N.stood >= S.need) return; const L = between(a, E), x = L.map(c => st.units.find(x => x.side === 'hero' && x !== a && api.alive(x) && x.u === c.u && x.v === c.v)).filter(Boolean), me = x.find(x => x.id === 'hero');
      if (me) { N.stood++; steps.push({ type: 'say', unit: a, text: N.stood >= S.need ? '… เจ้าไม่ถอยจริง ๆ ด้วย' : 'ถอยไป! ข้าไม่ได้อยากยิงเจ้า · ขวางแล้ว ' + N.stood + '/' + S.need, big: true }); return }
      if (x.length) { steps.push({ type: 'say', unit: a, text: 'หลบไป!' }); return } if (L.some(c => cell(sc, c.u, c.v).k === 'blocked')) { steps.push({ type: 'say', unit: a, text: 'ก้อนหินบังอยู่ …' }); return }
      N.hp -= S.hit; st.log.push(a.name + ' ยิง' + sc.escort.name + ' −' + S.hit); if (N.hp > 0) { steps.push({ type: 'say', unit: a, text: 'ลูกธนูเฉี่ยว' + sc.escort.name + ' −' + S.hit + ' · เหลือ ' + N.hp, big: true }); return }
      st.outcome = 'win'; st.wonBy = 'shut'; steps.push({ type: 'say', unit: a, text: 'เขาล้มลง … เรนลดธนูลงช้า ๆ', big: true });
    }
    /* v98.1796 · people who run for a gate once somebody reached them (sc.rescue) */
    const rescueOf = st => st.rescue = st.rescue || { shut: false, strain: sc.rescue.strain || 0, people: sc.rescue.people.map(p => ({ u: p.at.u, v: p.at.v, up: false, in: false, held: false })) };
    /* passing by is enough: whoever ends a walk beside a crouching traveller gets him / her on the feet; the lead beside Bram with everybody in = over */
    const RW = { all: 'ครบสาม … ข้านับแล้ว ประตูยังเปิดอยู่', gather: 'เข้ามาครบแล้ว · ไปยืนข้างบรัมที่ประตู', shut: 'ข้าปิดแล้ว', shutAlone: 'ประตูปิดลง', left: (n, k) => 'ยังอยู่ข้างนอก ' + n + ' คน · เหลือ ' + k + ' รอบ', inside: 'เข้าประตูแล้ว', ...(sc.rescue?.words || {}) };
    /* behind a grating until the one with the key is down */
    const locked = (st, i) => { const L = sc.rescue.people[i].lock; return !!L && st.units.some(x => x.sceneId === L && api.alive(x)) };
    const rescueLeft = st => sc.rescue.strain ? Math.max(0, rescueOf(st).strain) : Math.max(0, sc.rescue.turns - (st.round || 1) + 1);
    /* the stone door has three cells before it and friends may fill them: two cells away is near enough there */
    const home = (u, by) => beside(u, by) || !!sc.rescue.strain && Math.abs(u.u - by.u) + Math.abs(u.v - by.v) <= 2;
    /* a soldier who came to shut the door walks to Bram; once beside him he stays and fights */
    const outBy = (st, u) => { const by = st.units.find(x => x.key === sc.rescue.by && api.alive(x)); return !by || beside(u, by) };
    function wake(st, i) { const S = sc.rescue, N = rescueOf(st), G = S.people[i].group; if (locked(st, i)) return; S.people.forEach((q, j) => { const p = N.people[j]; if (p.up || p.in || j !== i && (!G || q.group !== G)) return; p.up = true; st.log.push(q.name + 'ลุกขึ้นวิ่ง') }) }
    function reached(st, u) { const N = rescueOf(st), S = sc.rescue; N.people.forEach((p, i) => { if (!p.in && !p.up && beside(u, p)) wake(st, i) }); if (u.id === 'hero' && N.people.every(p => p.in)) { const by = st.units.find(x => x.key === S.by && api.alive(x)); if (by && home(u, by)) { st.outcome = 'win'; st.wonBy = 'open' } } }
    const outside = st => rescueOf(st).people.filter(p => !p.in);
    function rescueTurn(st, r, steps) {
      const S = sc.rescue, N = rescueOf(st), hu = st.units.find(u => u.id === 'hero') || st.units.find(u => u.side === 'hero'), by = st.units.find(u => u.key === S.by && api.alive(u)), k = (u, v) => u + ',' + v, gold = new Set(sc.obj.cells.map(c => k(c.u, c.v)));
      if (r < 2) return; let inNow = 0;
      N.people.forEach((p, i) => {
        if (p.in) return; const near = side => st.units.find(x => x.side === side && api.alive(x) && beside(x, p)), ours = near('hero'), foe = near('monster'), was = p.up;
        if (ours && !p.up) wake(st, i); p.locked = locked(st, i);
        p.held = !!(foe && !ours); if (!p.up || p.held) { if (p.held && was) steps.push({ type: 'say', unit: foe, text: 'ขวาง' + S.people[i].name + 'ไว้!' }); return }
        const block = (u, v) => st.units.some(x => x.side === 'monster' && api.alive(x) && x.u === u && x.v === v) || st.tiles?.[u + ',' + v]?.k === 'snare', full = (u, v) => st.units.some(x => api.alive(x) && x.u === u && x.v === v) || N.people.some(q => q !== p && !q.in && q.u === u && q.v === v);
        const from = new Map([[k(p.u, p.v), null]]), q = [{ u: p.u, v: p.v }]; let goal = null;
        while (q.length && !goal) { const c = q.shift(); if (gold.has(k(c.u, c.v))) { goal = c; break } for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const u = c.u + a, v = c.v + b; if (from.has(k(u, v)) || !walk(sc, u, v) || block(u, v)) continue; from.set(k(u, v), c); q.push({ u, v }) } }
        if (!goal) return; const path = []; for (let c = goal; c; c = from.get(k(c.u, c.v))) path.unshift(c);
        const step = S.people[i].step || S.step; if (path.length - 1 <= step) { p.in = true; p.u = goal.u; p.v = goal.v; inNow++; st.log.push(S.people[i].name + RW.inside); return }
        let j = step; while (j > 0 && full(path[j].u, path[j].v)) j--; p.u = path[j].u; p.v = path[j].v;
      });
      const left = outside(st).length;
      if (S.strain && left) { const near = st.units.filter(x => by && x !== by && api.alive(x) && beside(x, by)), push = S.push ? near.filter(x => x.side === 'monster' && x.fromWave).length ? 1 : 0 : 0; N.strain -= (near.some(x => x.side === 'hero') && r % 2 ? 0 : 1) + push; if (push) steps.push({ type: 'say', unit: by, text: 'ทหารดันบานเข้ามา บรัมเหนื่อยเร็วขึ้น!' }) }
      if (!left) { if (!by) { st.outcome = 'win'; st.wonBy = 'shut'; return } if (home(hu, by)) { st.outcome = 'win'; st.wonBy = 'open'; steps.push({ type: 'say', unit: by, text: RW.all, big: true }); return } if (inNow || r % 2 === 0) steps.push({ type: 'say', unit: by, text: RW.gather, big: true }); return }
      if (S.strain ? N.strain <= 0 || !by : r > S.turns) { N.shut = true; st.outcome = 'win'; st.wonBy = 'shut'; steps.push({ type: 'say', unit: by || hu, text: by ? RW.shut : RW.shutAlone, big: true }); return }
      steps.push({ type: 'say', unit: by || hu, text: RW.left(left, rescueLeft(st)), big: true });
    }
    /* v98.1798 · Kier's rules (sc.beside · sc.trial · sc.locked) */
    const besideOf = st => st.beside = st.beside || { done: '' }, keyed = (st, k) => st.units.find(x => x.side === 'hero' && x.key === k);
    const besideLeft = st => Math.max(0, sc.beside.turns - (st.round || 1) + 1), foesUp = st => st.units.some(x => x.side === 'monster' && api.alive(x));
    function besideSet(st, v) { besideOf(st).done = v; st.wonBy = v; if (!foesUp(st)) st.outcome = 'win' }
    const BW = { fell: 'เขาล้มลงก่อนที่ใครจะไปถึง', open: 'เจ้าตามมาทันได้อย่างไร', late: 'เห็นไหม ข้าไม่ต้องรอใคร', call: ['ข้าทำเองได้!'], goal: 'ไปยืนข้างเคียร์', done: 'ถึงตัวเคียร์แล้ว', miss: 'ไปไม่ทันเขา', ...(sc.beside?.words || {}) };
    function besideTurn(st, r, steps) {
      const N = besideOf(st), he = keyed(st, sc.beside.who); if (N.done) return; const hu = st.units.find(u => u.id === 'hero') || st.units.find(u => u.side === 'hero');
      if (!he || !api.alive(he)) { besideSet(st, 'shut'); steps.push({ type: 'say', unit: hu, text: BW.fell, big: true }); return }
      const near = beside(hu, he), need = sc.beside.hold || 0; if (need && near && r > 1) N.held = (N.held || 0) + 1;
      if (near && (!need || N.held >= need)) { besideSet(st, 'open'); steps.push({ type: 'say', unit: he, text: BW.open, big: true }); return }
      if (r > sc.beside.turns) { besideSet(st, 'shut'); steps.push({ type: 'say', unit: he, text: BW.late, big: true }); return }
      if (r > 1) steps.push({ type: 'say', unit: he, text: BW.call[(r - 2) % BW.call.length] + (need ? ' · ยืนข้างแล้ว ' + (N.held || 0) + '/' + need : '') + ' · เหลืออีก ' + besideLeft(st) + ' รอบ' });
    }
    /* v98.1802 · cells of the old circuit that somebody has to finish (sc.marks) */
    const marksOf = st => st.marks = st.marks || { done: [], held: !!sc.marks.held }, marksLeft = st => { const L = sc.marks.spots.filter((c, i) => !marksOf(st).done.includes(i)); return sc.marks.order ? L.slice(0, sc.marks.tell ? 2 : 1) : L }, marker = st => keyed(st, sc.marks.by || sc.marks.keep);
    const markCells = st => { if (st.obj) st.obj = { ...st.obj, cells: (marksOf(st).held || marksOf(st).near) && marker(st) ? [...Array(9)].map((_, i) => ({ u: marker(st).u + i % 3 - 1, v: marker(st).v + (i / 3 | 0) - 1 })).filter(c => beside(c, marker(st)) && walk(sc, c.u, c.v)) : marksLeft(st).map(c => ({ u: c.u, v: c.v })) } };
    function loosen(st) { const N = marksOf(st), she = marker(st); if (!N.held || !she || !st.units.some(x => x !== she && x.side === 'hero' && api.alive(x) && beside(x, she))) return false; N.held = false; if (she.tied) { she.control = true; she.tied = 0 } markCells(st); st.log.push(she.name + ' หลุดจากเชือกแล้ว'); return true }
    const by1 = (st, she) => st.units.some(x => x !== she && x.side === 'hero' && api.alive(x) && beside(x, she));
    function marksTurn(st, r, steps) {
      const S = sc.marks, N = marksOf(st), W = S.words, she = marker(st), hu = st.units.find(u => u.id === 'hero') || st.units.find(u => u.side === 'hero'), end = (v, text) => { st.outcome = 'win'; st.wonBy = v; steps.push({ type: 'say', unit: she && api.alive(she) ? she : hu, text, big: true }) };
      if (!she || !api.alive(she)) { if (S.keep) return end('shut', W.fell); if (!N.fell) { N.fell = 1; st.obj = { ...st.obj, cells: [] }; steps.push({ type: 'say', unit: hu, text: W.fell + ' · ล้มศัตรูที่เหลือ', big: true }) } return }
      if (loosen(st) || N.free) { N.free = 0; steps.push({ type: 'say', unit: she, text: W.loose, big: true }); return }
      if (N.held || r < 2) { markCells(st); return }
      let got = 0; const now = N.done.length; S.spots.forEach((c, i) => { if (N.done.includes(i) || S.order && i !== now) return; const x = st.units.find(x => x.side === 'hero' && api.alive(x) && x.u === c.u && x.v === c.v && (!S.by || x === she)); if (!x) return; if (S.need && ((N.work ||= {})[i] = (N.work[i] || 0) + 1) < S.need) { steps.push({ type: 'say', unit: x, text: W.half }); return } N.done.push(i); got++; st.log.push(x.name + ': ' + W.unit + ' ' + W.did + ' ' + N.done.length + '/' + S.spots.length) });
      markCells(st); if (N.done.length === S.spots.length) { if (!S.then || by1(st, she)) return end('open', W.all); if (!N.near) { N.near = 1; markCells(st); steps.push({ type: 'say', unit: she, text: W.beside, big: true }); return } }
      if (S.turns && r > S.turns) return end('shut', W.shut);
      if (got && N.done.length === got && S.teach && !(she.learn || []).some(x => x.startsWith(S.teach))) she.learn = [...(she.learn || []), S.teach];
      const left = S.turns ? ' · เหลืออีก ' + (S.turns - r + 1) + ' รอบ' : '';
      if (got) steps.push({ type: 'say', unit: she, text: (N.done.length === got && W.first || W.next[(N.done.length - 1) % W.next.length]) + ' · ' + W.unit + W.did + ' ' + N.done.length + '/' + S.spots.length + left, big: true }); else if (left) steps.push({ type: 'say', unit: she, text: W.next[r % W.next.length] + left });
    }
    /* v98.1806 · Mil walks up to the one who holds the page (sc.face) */
    const faceTo = st => st.faced = st.faced || { n: 0 }, faceMan = st => st.units.find(x => x.sceneId === sc.face.to), felledAny = st => st.units.some(x => x.side === 'monster' && !api.alive(x));
    function faceTurn(st, r, steps) {
      const S = sc.face, N = faceTo(st), W = S.words, he = keyed(st, S.who), man = faceMan(st), end = (v, unit, text) => { st.outcome = 'win'; st.wonBy = v; steps.push({ type: 'say', unit, text, big: true }) };
      if (felledAny(st)) return end('shut', st.units.find(x => x.side === 'monster' && api.alive(x)) || lead(st), W.felled); if (!he || !api.alive(he)) return end('shut', lead(st), W.fell); if (r < 2) return;
      if (beside(he, man)) { N.n++; if (N.n >= S.need) return end('open', man, W.open); steps.push({ type: 'say', unit: he, text: W.near + ' ' + N.n + '/' + S.need, big: true }); if (r > S.turns) end('shut', man, W.late); return }
      if (r > S.turns) return end('shut', man, W.late); steps.push({ type: 'say', unit: he, text: W.call[r % W.call.length] + ' · เหลืออีก ' + (S.turns - r + 1) + ' รอบ' });
    }
    const faceSeek = (st, u) => { if (u.side !== 'hero') return null; const stay = c => Object.assign(c, { still: true }), he = keyed(st, sc.face.who), here = [{ u: u.u, v: u.v }], to = u === he ? faceMan(st) : he; if (['guard'].includes(u.order) || !to || beside(u, to)) return stay(here);
      const C = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, b]) => ({ u: to.u + a, v: to.v + b })).filter(c => walk(sc, c.u, c.v) && api.free(st, c.u, c.v)); return stay(C.length ? C : here) };
    /* v98.1805 · Orla: people who only have to be talked down (sc.calm) and beds that fill up (sc.ward) */
    const calmOf = st => st.calm = st.calm || { pull: 0, hurt: 0 }, crowd = st => st.units.filter(x => x.side === 'monster' && api.alive(x)), lead = st => st.units.find(u => u.id === 'hero') || st.units.find(u => u.side === 'hero');
    function calmTurn(st, r, steps) {
      const S = sc.calm, N = calmOf(st), W = S.words, she = keyed(st, S.by), sayer = she && api.alive(she) ? she : lead(st), end = v => { st.outcome = 'win'; st.wonBy = v; steps.push({ type: 'say', unit: sayer, text: W[v], big: true }) };
      const down = st.units.filter(x => x.side === 'monster' && x.hp <= 0 && !x.home).length; if (down > N.hurt) { N.hurt = down; steps.push({ type: 'say', unit: sayer, text: W.fell, big: true }); for (const x of crowd(st)) x.eased = 0 }
      if (r > 1) { let i = r; for (const x of crowd(st)) { if (x.hp < (x.was ?? x.maxHp)) { x.eased = 0; steps.push({ type: 'say', unit: x, text: W.anger }); continue }
          if (!st.units.some(y => y.side === 'hero' && api.alive(y) && beside(y, x))) continue; x.eased = (x.eased || 0) + 1; i++;
          if (x.eased >= S.stay) { x.hp = 0; x.home = 1; st.log.push(x.name + ' กลับบ้าน'); steps.push({ type: 'say', unit: x, text: W.home[i % W.home.length], home: x }) } else steps.push({ type: 'say', unit: x, text: W.listen[i % W.listen.length] }) }
        const at = crowd(st).filter(x => beside(x, S.bed)); if (at.length) { N.pull += at.length; st.log.push('เปลถูกลาก ' + N.pull + '/' + S.strain); if (N.pull >= S.strain) return end('taken'); steps.push({ type: 'say', unit: at[0], text: W.pull + ' ' + N.pull + '/' + S.strain, big: true }) } }
      for (const x of crowd(st)) x.was = x.hp; if (!crowd(st).length) end(N.hurt ? 'hurt' : 'calm');
    }
    const calmSeek = (st, u) => { const S = sc.calm; if (u.side === 'monster') { if (beside(u, S.bed)) return [{ u: u.u, v: u.v }]; const C = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, b]) => ({ u: S.bed.u + a, v: S.bed.v + b })).filter(c => walk(sc, c.u, c.v) && api.free(st, c.u, c.v)); return C.length ? C : null }
      const stay = c => Object.assign(c, { still: true }); if (u.order === 'guard') return stay([{ u: u.u, v: u.v }]);
      const mine = crowd(st).filter(x => beside(x, u)), alone = crowd(st).filter(x => !st.units.some(y => y !== u && y.side === 'hero' && api.alive(y) && beside(y, x))); if (mine.some(x => alone.includes(x)) || !alone.length) return stay([{ u: u.u, v: u.v }]);
      const C = alone.flatMap(x => [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, b]) => ({ u: x.u + a, v: x.v + b }))).filter(c => walk(sc, c.u, c.v) && api.free(st, c.u, c.v)); return stay(C.length ? C : [{ u: u.u, v: u.v }]) };
    const wardOf = st => st.ward = st.ward || { on: {}, i: 0, ok: 0, lost: 0 }, wardCells = st => { if (st.obj) st.obj = { ...st.obj, cells: Object.keys(wardOf(st).on).map(b => ({ ...sc.ward.beds[b] })) } };
    function wardTurn(st, r, steps) {
      const S = sc.ward, N = wardOf(st), W = S.words, she = keyed(st, S.by), sayer = she && api.alive(she) ? she : lead(st), all = S.come.length;
      if (r > 1) for (const [b, p] of Object.entries(N.on)) { const c = S.beds[b], x = st.units.find(x => x.side === 'hero' && api.alive(x) && x.u === c.u && x.v === c.v);
        if (x) { delete N.on[b]; N.ok++; st.log.push(x.name + ' รักษา' + p.who); steps.push({ type: 'say', unit: x === lead(st) ? sayer : x, text: W.did[N.ok % W.did.length] + ' · รอดแล้ว ' + N.ok + '/' + all, big: true }) } else if (r - p.at > S.wait) { delete N.on[b]; N.lost++; st.log.push(p.who + ' ไม่รอด'); steps.push({ type: 'say', unit: sayer, text: p.who + ' … ' + W.lost, big: true }) } }
      while (N.i < all && S.come[N.i][0] <= r && !N.on[S.come[N.i][1]]) { const [, b, who] = S.come[N.i++]; N.on[b] = { who, at: r }; if (r > 1) steps.push({ type: 'say', unit: sayer, text: who + W.come }) }
      wardCells(st); if (N.i === all && !Object.keys(N.on).length) { st.outcome = 'win'; st.wonBy = N.ok >= S.need ? 'open' : 'some'; steps.push({ type: 'say', unit: sayer, text: W[st.wonBy], big: true }) }
    }
    /* v98.1804 · Olwen's fire on the ground (sc.embers) and the gaps he shuts to the beat (sc.beat). The clock of a tile runs down right after this (js/flat-battle.js beginHeroTurn), so 3 = two rounds */
    const lit = (st, u, v, t, x) => { if (!walk(sc, u, v) || st.tiles?.[u + ',' + v] && st.tiles[u + ',' + v].k !== 'fire') return; (st.tiles ||= {})[u + ',' + v] = { k: 'fire', t, hot: sc.embers?.hot || 6, ...x } }, CROSS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
    function embersTurn(st, r, steps) {
      const S = sc.embers, he = keyed(st, S.by), T = st.tiles ||= {}; if (!he || !api.alive(he) || st.outcome) return;
      if (S.lay) { for (const [k, x] of Object.entries(T)) if (x.k === 'fire' && x.laid === r - 1) { const [u, v] = k.split(',').map(Number); for (const [a, b] of CROSS.slice(1)) if (!T[(u + a) + ',' + (v + b)]) lit(st, u + a, v + b, 2, {}) }
        const t = r > 1 && st.units.filter(x => x.side === 'monster' && api.alive(x)).sort((p, q) => Math.abs(p.u - he.u) + Math.abs(p.v - he.v) - Math.abs(q.u - he.u) - Math.abs(q.v - he.v))[0]; if (t) { for (const [a, b] of CROSS) lit(st, t.u + a, t.v + b, 3, { laid: r }); st.log.push(he.name + ' ทิ้งไฟไว้ใต้เท้า' + t.name) } }
      if (S.wild) { const n = r >= S.grow ? 2 : 1, done = marksOf(st).done; for (const k in T) if (T[k].k === 'fire' && done.includes(T[k].of)) delete T[k]; sc.marks.spots.forEach((c, i) => { if (done.includes(i)) return; for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) if (Math.abs(a) + Math.abs(b) <= n) lit(st, c.u + a, c.v + b, 2, { of: i }) }) }
    }
    const beatOf = st => st.beat = st.beat || { slip: 0, i: 0 };
    function beatTurn(st, r, steps) {
      const S = sc.beat, N = beatOf(st), W = S.words, he = keyed(st, S.by), hu = st.units.find(u => u.id === 'hero') || st.units.find(u => u.side === 'hero'), end = (v, unit, text) => { st.outcome = 'win'; st.wonBy = v; steps.push({ type: 'say', unit, text, big: true }) }, T = st.tiles ||= {};
      if (st.obj) st.obj = { ...st.obj, cells: S.gaps.map(g => g.stand) }; if (r < 2) return;
      if (!he || !api.alive(he)) return end('sleep', hu, W.fell);
      const past = st.units.filter(x => x.side === 'monster' && api.alive(x) && x.v >= S.line); for (const x of past) { x.hp = 0; N.slip++; st.log.push(x.name + ' ลงถึงถนน ' + N.slip + '/' + S.strain) }
      if (past.length) steps.push({ type: 'say', unit: hu, text: W.slip + ' ' + N.slip + '/' + S.strain, big: true, hits: past });
      if (N.slip >= S.strain) { for (const x of st.units) if (x.side === 'monster') x.hp = 0; return end('sleep', he, W.sleep) }
      if (r > S.rounds) return end('beat', he, W.beat);
      const at = st.units.filter(x => x.side === 'hero' && api.alive(x) && x !== he).sort((p, q) => (q.id === 'hero') - (p.id === 'hero')), dark = g => g.cells.some(c => !(T[c.u + ',' + c.v]?.t > 1)), g = S.gaps.filter(dark).map(g => ({ g, i: at.findIndex(x => x.u === g.stand.u && x.v === g.stand.v) })).filter(x => x.i >= 0).sort((p, q) => p.i - q.i)[0]?.g;
      if (g) { for (const c of g.cells) if (!st.units.some(x => api.alive(x) && x.u === c.u && x.v === c.v)) T[c.u + ',' + c.v] = { k: 'fire', t: S.hold + 1, hot: 6, safe: 1, wall: 1 }; st.log.push(he.name + ' จุดไฟปิด' + g.name); steps.push({ type: 'say', unit: he, text: W.lit[N.i++ % W.lit.length] + ' · ' + g.name }) } else if (r === 2) steps.push({ type: 'say', unit: he, text: W.none });
    }
    /* v98.1799 · a hurt man who stays where he is (sc.keep) */
    const keepOf = st => st.keep = st.keep || { hp: sc.keep.hp }, guarded = st => st.units.some(x => x.side === 'hero' && api.alive(x) && (x.key === sc.keep.by || x.id === 'hero') && beside(x, sc.keep.at));
    function keepTurn(st, r, steps) {
      if (sc.keep.rounds && r > 1) { const S = sc.keep, N = keepOf(st), hu = st.units.find(u => u.id === 'hero'); N.hp = Math.max(0, N.hp - S.bleed); st.log.push(S.name + 'เสียเลือด −' + S.bleed) ; if (N.hp <= 0) { st.outcome = 'lose'; steps.push({ type: 'say', unit: hu, text: S.words.fell, big: true }); return } }   /* v98.1818 · the trial of the Cleric */
      const S = sc.keep, N = keepOf(st), W = S.words || {}; if (r < 2 || N.hp <= 0) return; const foes = st.units.filter(x => x.side === 'monster' && api.alive(x) && beside(x, S.at)), safe = guarded(st), hu = st.units.find(u => u.id === 'hero') || st.units.find(u => u.side === 'hero');
      if (!foes.length) return; const d = foes.length * Math.round(S.hit * (safe ? .5 : 1)); N.hp = Math.max(0, N.hp - d); if (S.rounds && !N.hp) st.outcome = 'lose'; st.log.push(S.name + ' −' + d + (safe ? ' (มีคนบัง)' : ''));
      steps.push(N.hp > 0 ? { type: 'say', unit: foes[0], text: S.name + ' −' + d + ' · เหลือ ' + N.hp } : { type: 'say', unit: hu, text: W.fell || S.name + 'ล้มลง', big: true });
    }
    /* ---------- v98.1818 · the trials of the classes ---------- */
    /* a healing card played beside the hurt one helps both */
    const tend = (st, rule) => { const S = sc.keep, N = keepOf(st), h = (rule?.heal || 0) + (rule?.aura?.heal || 0), hu = st.units.find(u => u.id === 'hero'); if (!h || !beside(hu, S.at) || N.hp <= 0) return; const d = Math.min(S.hp - N.hp, h); N.hp += d; st.log.push(S.name + ' +' + d) };
    /* what a guard sees: the cells straight before him, one wider on each side from the second on; walls and crates hide what is behind them */
    const AHEAD = { SE: [1, 0], NW: [-1, 0], SW: [0, 1], NE: [0, -1] };
    const lookFrom = (e, dir) => { const [a, b] = AHEAD[dir], L = []; for (const w of [0, -1, 1]) for (let d = w ? 2 : 1; d <= sc.eyes.far; d++) { const u = e.u + a * d + b * w, v = e.v + b * d + a * w; if (!walk(sc, u, v)) break; L.push({ u, v }) } return L };
    const eyesOf = st => st.eyes = st.eyes || { taken: false, seen: 0 }, dirAt = (id, r) => { const L = sc.eyes.turn[id]; return L[(Math.max(1, r) - 1) % L.length] };
    const eyesAt = (st, r) => sc.enemies.filter(e => sc.eyes.turn[e.id]).flatMap(e => lookFrom(e, dirAt(e.id, r)));
    const turnGuards = st => { for (const u of st.units) if (sc.eyes.turn[u.sceneId]) u.face = u.dir = u.frontDir = dirAt(u.sceneId, st.round || 1) };
    /* seen: the first time is a warning, the second ends it */
    function spotted(st, why) { const N = eyesOf(st); N.seen++; st.log.push(why || 'ยามเห็นคุณแล้ว ' + N.seen + '/' + sc.eyes.lives); if (N.seen >= sc.eyes.lives) st.outcome = 'lose' }
    function trialTurn(st, r, steps) {
      const hu = st.units.find(u => u.id === 'hero'), left = n => n - r + 1, over = text => { st.outcome = 'lose'; steps.push({ type: 'say', unit: hu, text, big: true }) };
      if (sc.keep?.rounds && !st.outcome && r > sc.keep.rounds) { st.outcome = 'win'; st.wonBy = 'alive'; steps.push({ type: 'say', unit: hu, text: sc.keep.words.done, big: true }) }
      if (sc.runners && st.units.some(x => x.side === 'monster' && api.alive(x) && beside(x, hu))) over('แพะถึงตัวคุณแล้ว มันกินแครอทหมดในคำเดียว');
      const T = sc.dash?.turns || sc.suit?.turns; if (T && r > T) over('หมดเวลาแล้ว ลองใหม่ได้'); else if (T && left(T) <= 2) steps.push({ type: 'say', unit: hu, text: left(T) === 1 ? 'รอบสุดท้ายแล้ว' : 'เหลืออีก ' + left(T) + ' รอบ' });
      if (sc.eyes) { turnGuards(st); if (r > 1 && eyesAt(st, r).some(c => c.u === hu.u && c.v === hu.v)) { spotted(st); steps.push({ type: 'say', unit: hu, text: st.outcome ? 'ยามเห็นคุณครั้งที่สอง ต้องเริ่มใหม่' : 'ยามหันมาเห็นคุณ! อีกครั้งเดียวต้องเริ่มใหม่', big: true }) } }
    }
    const keepSeek = (st, u) => { const S = sc.keep; if (u?.side !== 'monster' || u.ranged || keepOf(st).hp <= 0) return null; if (beside(u, S.at)) return [{ u: u.u, v: u.v }]; const C = [[0, -1], [1, 0], [-1, 0], [0, 1]].map(([a, b]) => ({ u: S.at.u + a, v: S.at.v + b })).filter(c => walk(sc, c.u, c.v) && api.free(st, c.u, c.v)); return C.length ? C : null };
    const lockedLeft = st => Math.max(0, sc.locked.turns - (st.round || 1) + 1), lockedUp = st => st.units.filter(x => x.straps && api.alive(x));
    function lockedTurn(st, r, steps) {
      const up = lockedUp(st), hu = st.units.find(u => u.id === 'hero') || st.units.find(u => u.side === 'hero'), all = st.units.filter(x => x.straps).length;
      if (up.length && r > sc.locked.turns) { st.freed = all - up.length; st.kierOut = !up.some(x => x.sceneId === 'kier'); st.outcome = 'win'; st.wonBy = 'some'; steps.push({ type: 'say', unit: up[0], text: 'คนที่เหลือเดินลงไปข้างล่างพร้อมกัน', big: true }); return }
      if (up.length && lockedLeft(st) <= 3) steps.push({ type: 'say', unit: up[0] || hu, text: 'พวกเขาจะเดินลงไปในอีก ' + lockedLeft(st) + ' รอบ', big: true });
    }
    const touchOf = st => st.touch = st.touch || { awake: false, still: 0, done: null };
    const answer = (st, id) => { touchOf(st).done = id; st.outcome = 'win'; st.wonBy = id };
    function touchTurn(st, r, steps) {
      const S = sc.touch, N = touchOf(st), foes = st.units.filter(x => x.side === 'monster' && api.alive(x)), hu = st.units.find(u => u.id === 'hero') || st.units.find(u => u.side === 'hero'), at = hu.u === S.work.u && hu.v === S.work.v;
      if (at && S.work.off) { steps.push({ type: 'say', unit: hu, text: S.work.off, big: true }) }
      else if (at && !foes.length) { answer(st, S.work.id); return }
      else if (at && !N.awake) { steps.push({ type: 'say', unit: hu, text: 'ตอกตะปูตัวแรก ใต้ท่ามีอะไรขยับ พวกมันตื่นแล้ว!', big: true }); for (const x of foes) x.woke = true }
      if (foes.some(x => x.woke)) N.awake = true;
      if (!foes.length) { if (N.still++ === 0) steps.push({ type: 'say', unit: hu, text: 'ท่าโล่งแล้ว ' + (S.work.off ? 'ลงแพได้เลย' : 'หยิบค้อนต่อท่า หรือลงแพก็ได้'), big: true }); if (N.still > S.quiet) answer(st, 'clear') }
    }
    /* v98.1634 · the old snow fort: the wind (sc.wind). Everyone who is not in the lee, by a fire or as heavy as the boss is blown along; the arrow of the next round is known */
    const WIND = { E: [1, 0, 'ตะวันออก'], W: [-1, 0, 'ตะวันตก'], S: [0, 1, 'ใต้'], N: [0, -1, 'เหนือ'] };
    const gale = st => st.wind = st.wind || { i: 0, lit: {}, keep: 0, snow: sc.wind.snow, aim: null, men: sc.wind.men || 0 };
    const warmAt = (st, u, v) => sc.wind.fires.some(f => gale(st).lit[f.id] && Math.max(Math.abs(u - f.at.u), Math.abs(v - f.at.v)) <= sc.wind.warm);
    const lee = (st, u, v, D) => { const a = cell(sc, u - D[0], v - D[1]); return a.k === 'blocked' || a.level > cell(sc, u, v).level };
    const sheltered = (st, x, D) => !!(x.boss || x.prop || (x.fp || 1) > 1 || warmAt(st, x.u, x.v) || lee(st, x.u, x.v, D));
    function windTurn(st, b, r, steps) {
      const S = sc.wind, N = gale(st), hu = st.units.find(u => u.side === 'hero'), who = b || hu; if (r < 2) return;
      const man = d => st.units.find(x => x.side === 'hero' && api.alive(x) && x.u === d.u && x.v === d.v), beset = d => st.units.some(x => x.side === 'monster' && api.alive(x) && Math.abs(x.u - d.u) + Math.abs(x.v - d.v) <= 1);
      /* 1 · fires: whoever stood by a brazier through the round lights it */
      for (const f of S.fires) { const x = !N.lit[f.id] && man(f); if (!x) continue; if (beset(f)) { steps.push({ type: 'say', unit: x, text: 'มีตัวขวางอยู่ จุดไฟไม่ได้' }); continue } N.lit[f.id] = r; if (b) b.woke = true; st.log.push(x.name + ' จุด' + f.name); steps.push({ type: 'say', unit: x, text: f.name + 'ติดแล้ว', big: true }) }
      /* 2 · the snowball announced last round */
      if (b && api.alive(b) && b.woke) { const lit = S.fires.filter(f => N.lit[f.id]), near = L => L.sort((p, q) => Math.abs(p.at.u - b.u) + Math.abs(p.at.v - b.v) - Math.abs(q.at.u - b.u) - Math.abs(q.at.v - b.v))[0];
        if (N.aim) { const f = S.fires.find(x => x.id === N.aim), g = man(f); N.aim = null; N.snow = S.snow;
          if (N.lit[f.id]) { if (g) { const d = api.hurt ? api.hurt(st, g, S.ball).damage : (g.hp = Math.max(0, g.hp - S.ball), S.ball); st.log.push(g.name + ' บังหิมะให้' + f.name + ' −' + d); steps.push({ type: 'say', unit: g, text: g.name + 'บังหิมะไว้ ไฟยังไม่ดับ', big: true, hits: [g] }) } else if (N.men > 0) { N.men--; st.log.push('ทหารบนกำแพงบังหิมะให้' + f.name); steps.push({ type: 'say', unit: hu, text: 'ทหารบนกำแพงกางโล่บังหิมะให้' + f.name, big: true }) } else { delete N.lit[f.id]; st.log.push('หิมะดับ' + f.name); steps.push({ type: 'say', unit: b, text: 'หิมะก้อนใหญ่ดับ' + f.name, big: true }) } } }
        else if (lit.length && --N.snow <= 0) { N.aim = near(lit).id; steps.push({ type: 'say', unit: b, text: 'เยติปั้นหิมะ เล็งไปที่' + near(lit).name }) } }
      if (!api.alive(hu)) { st.outcome = 'lose'; return }
      /* 3 · all fires burn */
      if (S.fires.every(f => N.lit[f.id])) { if (++N.keep > S.keep) { st.outcome = 'win'; st.wonBy = 'fire'; steps.push({ type: 'say', unit: who, text: b ? 'ทั้งลานสว่างและอุ่น เยติถอยออกไปทางกำแพงที่พัง' : 'ไฟติดแล้ว ศัตรูถอยออกไปจากแสง', big: true }); return } steps.push({ type: 'say', unit: hu, text: 'ไฟติดครบ รักษาไว้อีก ' + (S.keep - N.keep + 1) + ' รอบ', big: true }) } else N.keep = 0;
      /* 4 · the gust: those farthest down the wind go first, so nobody runs into a neighbour who is about to move */
      if (r < (S.start || 2)) return;
      const D = WIND[S.dirs[N.i % S.dirs.length]], moves = [];
      for (const x of st.units.filter(u => api.alive(u) && !sheltered(st, u, D)).sort((p, q) => (q.u - p.u) * D[0] + (q.v - p.v) * D[1])) { const path = [{ u: x.u, v: x.v }];
        for (let i = 0; i < S.push; i++) { const u = x.u + D[0], v = x.v + D[1], c = cell(sc, u, v); if (c.k === 'blocked' || c.level > cell(sc, x.u, x.v).level || !api.free(st, u, v)) break; x.u = u; x.v = v; path.push({ u, v }); if (warmAt(st, u, v)) break }
        if (path.length > 1) moves.push({ unit: x, path }) }
      N.i++; if (moves.length) { st.log.push('ลมพัดไปทาง' + D[2] + ' ผลัก ' + moves.length + ' คน'); steps.push({ type: 'blown', dir: S.dirs[(N.i - 1) % S.dirs.length], moves, text: 'ลมพัดไปทาง' + D[2] }) }
    }
    return {
      /* the wind of the next gust, and who stands safe from it (js/town-battle.js draws both) */
      windNext(st, k = 0) { return sc.wind && (st.round || 1) + 1 + k >= (sc.wind.start || 2) ? sc.wind.dirs[(gale(st).i + k) % sc.wind.dirs.length] : null },
      leeAt(st, u, v) { const d = this.windNext(st); return !!d && (warmAt(st, u, v) || lee(st, u, v, WIND[d])) },
      /* a card or companion skill was used (js/flat-battle.js playCombat · allySkill) */
      onSelf(st, rule) { if (sc.keep?.rounds) tend(st, rule) },
      onCard(st, rule) { const S = sc.noise; if (!S || !loud(rule) || quietNow(st) || !hornUp(st)) return; const N = noiseOf(st); N.n = Math.min(S.max, N.n + 1); st.log.push('เสียงดัง ' + N.n + '/' + S.max) },
      /* ดาเมจที่บอสได้รับ: ปมหิวยังอยู่ = เหลือ 40% */
      /* the tide: which cells are under water now · fire does not burn in it (js/flat-battle.js kind · combatBlock · skillBlock · itemBlock) */
      wet: (st, u, v) => wetAt(st, u, v),
      /* the one who turns a winch this round has no hand free (js/flat-battle.js aiActCore) */
      busy: (st, u) => !!(sc.ward?.ill && u?.key === sc.ward.by || sc.marks && u?.key && (u.key === sc.marks.keep || u.key === sc.marks.by && marksOf(st).held) || sc.aim && u?.key === sc.aim.who && !u.control || sc.chain && u && st.chain?.by.includes(u.id) || sc.sway && u && (st.sway?.by.includes(u.id) || u.key === sc.sway.best && !u.control && onGold(st, u)) || sc.beat && u?.key === sc.beat.by || sc.touch && u && !u.control && !touchOf(st).awake && !st.units.some(x => x.side === 'monster' && x.woke)),   /* + nobody starts a fight before the player chose (sc.touch) */
      /* v98.1775 · the one he listens to walks to a gold cell by itself (js/flat-battle.js aiActCore); an order to guard or follow keeps it back */
      /* v98.1818 · a blow that does nothing, and why ('' = it counts) · look: only asked, nobody struck yet */
      noHarm(st, tgt, el, look) { if (sc.suit) { const W = root.ElementWheel || (typeof require === 'function' ? require('./elements.js') : null); return W && el && W.mult(el, tgt.el) >= 1.3 ? '' : 'ผิดธาตุ ไม่เข้าเลย' } if (sc.eyes && sc.eyes.turn[tgt.sceneId]) { if (!look) { spotted(st, 'ยามตะโกนเรียกเพื่อน'); eyesOf(st).news = 'ยามตะโกนเรียกเพื่อน นับว่าเห็นคุณหนึ่งครั้ง' } return 'ห้ามทำร้ายยาม เขาจะเห็นคุณทันที' } return '' },
      eyes: st => sc.eyes ? { now: eyesAt(st, st.round || 1), next: eyesAt(st, (st.round || 1) + 1) } : null,
      setup(st) { if (sc.dash) for (const u of st.units) if (u.sceneId === sc.dash.who) u.leader = true; if (sc.eyes) turnGuards(st); if (sc.ward?.ill) { const she = keyed(st, sc.ward.by); if (she) she.control = false } if (sc.beat) { const he = keyed(st, sc.beat.by); if (he) he.control = false; st.obj = { ...st.obj, cells: sc.beat.gaps.map(g => g.stand) } } if (sc.marks) { const she = marker(st); if (she && sc.marks.then) she.aside = 1; if (she?.control && (sc.marks.keep || sc.marks.held)) { she.control = false; if (sc.marks.held) she.tied = 1 } markCells(st) } for (const c of sc.snares || []) (st.tiles ||= {})[c.u + ',' + c.v] = { k: 'snare', t: 99, dmg: 10, pass: 0 } },
      seek: (st, u) => sc.face ? faceSeek(st, u) : sc.calm ? calmSeek(st, u) : sc.ward ? u?.key === sc.ward.by && u.side === 'hero' && !sc.ward.ill && !['guard', 'follow'].includes(u.order) && Object.keys(wardOf(st).on).length ? Object.keys(wardOf(st).on).map(b => sc.ward.beds[b]).filter(c => c.u === u.u && c.v === u.v || api.free(st, c.u, c.v)) : null : sc.beat ? u?.side === 'monster' && !u.ranged && !st.units.some(x => x.side === 'hero' && api.alive(x) && beside(x, u)) ? [-4, -2, 0, 2, 4].map(x => ({ u: x, v: sc.beat.line })) : null : sc.marks ? sc.marks.by && u?.key === sc.marks.by && u.side === 'hero' && !marksOf(st).held && !['guard', 'follow'].includes(u.order) && marksLeft(st).length ? marksLeft(st) : null : sc.aim && u?.key === sc.aim.who && u.side === 'hero' ? [{ u: u.u, v: u.v }] : sc.keep ? keepSeek(st, u) : sc.rescue?.push && u?.fromWave && u.side === 'monster' && !outBy(st, u) ? sc.obj.cells : sc.beside && u?.key === sc.beside.who && u.side === 'hero' && !besideOf(st).done ? [{ u: u.u, v: u.v }] : sc.rescue ? u?.key === sc.rescue.by && u.side === 'hero' ? [{ u: u.u, v: u.v }] : null : sc.escort ? escortSeek(st, u) : sc.sway && u?.key === sc.sway.best && !['guard', 'follow'].includes(u.order) && !onGold(st, u) ? st.obj.cells : null,
      /* nobody walks through the person who is led out (js/flat-battle.js kind) */
      taken: (st, u, v) => sc.calm ? sc.calm.bed.u === u && sc.calm.bed.v === v : sc.keep ? sc.keep.at.u === u && sc.keep.at.v === v : sc.rescue ? outside(st).some(p => p.u === u && p.v === v) : !!sc.escort && escortOf(st).u === u && escortOf(st).v === v,
      autoFights: !!sc.marks?.by,
      escortAt: st => sc.face || sc.beat || sc.calm || sc.ward ? st.units.find(u => u.id === 'hero') : sc.marks ? !sc.marks.by || marksOf(st).held ? st.units.find(u => u.id === 'hero') : null : sc.escort ? escortOf(st) : null,
      keepAt: st => sc.keep ? { ...sc.keep.at, hp: keepOf(st).hp } : null,
      rescueLeft: st => sc.rescue ? rescueLeft(st) : 0,
      /* the state of the scene's own goal in one line (js/town-battle.js goal box) */
      goalLine(st) {
        if (sc.eyes) { const N = eyesOf(st); return (N.taken ? 'ได้ถุงแล้ว กลับไปช่องที่เริ่ม' : 'ไปหยิบถุงหลังลาน') + ' · ถูกเห็น ' + N.seen + '/' + sc.eyes.lives }
        if (sc.dash) return 'เหลืออีก ' + Math.max(0, sc.dash.turns - (st.round || 1) + 1) + ' รอบ';
        if (sc.suit) return 'หุ่นที่ยังยืนอยู่ ' + st.units.filter(x => x.side === 'monster' && api.alive(x)).length + ' ตัว · เหลืออีก ' + Math.max(0, sc.suit.turns - (st.round || 1) + 1) + ' รอบ';
        if (sc.runners) return 'เป้าที่ยังไม่ล้ม ' + (st.units.filter(x => x.side === 'monster' && api.alive(x)).length + sc.waves.count - (st.waveN || 0)) + ' ตัว';
        if (sc.keep?.rounds) { const N = keepOf(st); return sc.keep.name + ' HP ' + N.hp + '/' + sc.keep.hp + ' · เหลืออีก ' + Math.max(0, sc.keep.rounds - (st.round || 1) + 1) + ' รอบ' + (guarded(st) ? ' · คุณยืนติดเขาอยู่' : '') }
        if (sc.face) { const N = faceTo(st), S = sc.face; return S.words.goal + ' ' + N.n + '/' + S.need + ' · เหลืออีก ' + Math.max(0, S.turns - (st.round || 1) + 1) + ' รอบ · ' + (felledAny(st) ? 'มีคนล้มแล้ว' : 'ยังไม่มีใครล้ม') }
        if (sc.trial?.by) { const cap = st.units.find(x => x.sceneId === sc.trial.boss); return !cap || api.alive(cap) ? sc.trial.goal : cap.felledBy === sc.trial.who ? sc.trial.done : sc.trial.other }
        if (sc.calm) { const N = calmOf(st); return 'ยังโกรธอยู่ ' + crowd(st).length + ' คน · ' + (N.hurt ? 'ล้มไป ' + N.hurt + ' คน' : 'ยังไม่มีใครล้ม') + ' · เปลถูกลาก ' + N.pull + '/' + sc.calm.strain }
        if (sc.ward) { const N = wardOf(st), S = sc.ward; return S.words.goal + ' ' + N.ok + '/' + S.come.length + (N.lost ? ' · ไม่ทัน ' + N.lost : '') + (Object.keys(N.on).length ? ' · รออยู่ ' : '') + Object.entries(N.on).map(([b, p]) => p.who + ' (' + Math.max(0, S.wait - ((st.round || 1) - p.at) + 1) + ' รอบ)').join(' ') }
        if (sc.beat) { const N = beatOf(st), S = sc.beat; return S.words.goal + ' เหลืออีก ' + Math.max(0, S.rounds - (st.round || 1) + 1) + ' รอบ · ลงถึงถนน ' + N.slip + '/' + S.strain }
        if (sc.marks) { const N = marksOf(st), S = sc.marks; return N.fell ? S.words.fell + ' · ล้มศัตรูที่เหลือ' : N.held ? S.words.tied : N.near ? S.words.beside + (S.turns ? ' · เหลืออีก ' + Math.max(0, S.turns - (st.round || 1) + 1) + ' รอบ' : '') : S.words.goal + ' ' + N.done.length + '/' + S.spots.length + (S.turns ? ' · เหลืออีก ' + Math.max(0, S.turns - (st.round || 1) + 1) + ' รอบ' : '') }
        if (sc.beside) { const d = besideOf(st).done; return (d ? (d === 'open' ? BW.done : BW.miss) + ' · ล้มศัตรูที่เหลือ' : BW.goal + (sc.beside.hold ? ' ' + (besideOf(st).held || 0) + '/' + sc.beside.hold + ' รอบ · เหลืออีก ' : 'ในอีก ') + besideLeft(st) + ' รอบ') }
        if (sc.first) return st.firstBy ? (st.firstBy === 'kept' ? sc.first.other : sc.first.mine) + ' · ล้มศัตรูที่เหลือ' : sc.first.goal;
        if (sc.aim) { const N = aimOf(st); return 'ขวางแนวยิงของเรน ' + Math.min(N.stood, sc.aim.need) + '/' + sc.aim.need + ' รอบ · ' + sc.escort.name + ' HP ' + N.hp + '/' + sc.aim.hp + (N.stood >= sc.aim.need ? ' · เรนลดธนูแล้ว พาเขาไปช่องสีเขียว' : '') }
        if (sc.keep) { const N = keepOf(st); return N.hp > 0 ? sc.keep.name + ' HP ' + N.hp + '/' + sc.keep.hp + (guarded(st) ? ' · มีคนยืนบัง เจ็บครึ่งเดียว' : ' · ไม่มีใครยืนบัง') : sc.keep.name + 'ล้มแล้ว · ล้มศัตรูที่เหลือ' }
        if (sc.locked) { const all = st.units.filter(x => x.straps).length; return 'เกราะหลุดแล้ว ' + (all - lockedUp(st).length) + '/' + all + ' คน · เหลืออีก ' + lockedLeft(st) + ' รอบ' }
        return '' },
      rescueAt: st => sc.rescue ? rescueOf(st).people : null,
      /* stepping on the thing that takes you away answers at once (js/flat-battle.js move) */
      news(st) { const N = st.eyes, t = N?.news; if (t) N.news = ''; return t || '' },
      onStep(st, u) { if (sc.eyes && u?.id === 'hero' && !st.outcome) { const N = eyesOf(st), on = p => p.u === u.u && p.v === u.v; if (eyesAt(st, st.round || 1).some(on)) { spotted(st); if (!st.outcome) N.news = 'ยามเห็นคุณแล้ว! อีกครั้งเดียวต้องเริ่มใหม่' } if (st.outcome) return; if (!N.taken && on(sc.eyes.take)) { N.taken = true; N.news ||= 'หยิบถุงได้แล้ว กลับไปทางที่เข้ามา'; st.obj = { ...st.obj, cells: [sc.eyes.out] }; st.log.push('หยิบถุงได้แล้ว') } else if (N.taken && on(sc.eyes.out)) { st.outcome = 'win'; st.wonBy = 'out' } return }
        if (sc.marks?.then && st.marks?.near && u?.side === 'hero' && !st.outcome) { const he = marker(st); if (he && api.alive(he) && u !== he && beside(u, he)) { st.outcome = 'win'; st.wonBy = 'open'; st.log.push(he.name + ': “' + sc.marks.words.all + '”') } } if (sc.marks?.held && u?.side === 'hero' && !st.outcome && loosen(st)) marksOf(st).free = 1; if (sc.beside && !sc.beside.hold && u?.id === 'hero' && !st.outcome && !besideOf(st).done) { const he = keyed(st, sc.beside.who); if (he && api.alive(he) && beside(u, he)) besideSet(st, 'open') } if (sc.rescue && u?.side === 'hero' && !st.outcome) reached(st, u); const L = sc.touch?.leave; if (L && u?.id === 'hero' && u.u === L.u && u.v === L.v && !st.outcome) answer(st, L.id) },
      fireBlock(st, rule, from, to) { if (to && sc.sway && this.busy(st, from)) return 'กำลังพูดกับ' + sc.sway.name + 'อยู่ รอบนี้โจมตีไม่ได้'; if (to && sc.chain && this.busy(st, from)) return 'กำลังหมุนกว้านอยู่ รอบนี้โจมตีไม่ได้'; return rule?.fx === 'fire' && [from, to].some(x => x && wetAt(st, x.u, x.v)) ? 'น้ำท่วมแอ่งอยู่ ใช้ไฟไม่ได้' : '' },
      dmgMod(st, tgt, d, notes) {
        if (stony(tgt)) { if (wetAt(st, tgt.u, tgt.v)) { notes.push('ข้อต่อเปิด ×' + (sc.tide.wet || 1)); return Math.round(d * (sc.tide.wet || 1)) } notes.push('หินแห้งแข็ง −' + Math.round((1 - sc.tide.dry) * 100) + '%'); return Math.max(1, Math.round(d * sc.tide.dry)) }
        if (sc.first && tgt.side === 'monster' && !st.firstBy) { st.firstBy = st.actor?.key === sc.first.who ? sc.first.id : 'kept'; st.log.push(st.firstBy === 'kept' ? sc.first.other : sc.first.mine) }
        if (!tgt.boss || tgt.side !== 'monster' || !sc.rootShield) return d; const n = roots(st).length; if (!n) return d;
        notes.push((sc.anchorName || 'ปมหิว') + ' ' + n + ' จุดยังป้อนอยู่ −' + Math.round((1 - sc.rootShield) * 100) + '%'); return Math.max(1, Math.round(d * sc.rootShield));
      },
      /* v98.1558 · the boss is still fed: companions leave it alone and cut the anchors (js/flat-battle.js aiActCore) */
      shielded(st, tgt) { return stony(tgt) ? !wetAt(st, tgt.u, tgt.v) : !!(tgt.boss && tgt.side === 'monster' && sc.rootShield && roots(st).length) },
      /* ยังมีคลื่นที่ยังไม่มา = ยังไม่ชนะแม้ศัตรูตอนนี้หมด (ฉากป้องกัน) */
      pending(st) {
        if (sc.beat || sc.calm || sc.ward || sc.face || sc.keep?.rounds || sc.eyes) return true;
        if (sc.marks) { if (sc.marks.turns) return true; const she = marker(st); st.wonBy = she && api.alive(she) ? 'calm' : 'fell' }
        if (sc.first) st.wonBy = st.firstBy || 'kept';
        if (sc.beside) { const he = keyed(st, sc.beside.who); if (!besideOf(st).done && !(he && api.alive(he))) besideOf(st).done = st.wonBy = 'shut'; return !besideOf(st).done }
        if (sc.trial?.by) st.wonBy = st.units.find(x => x.sceneId === sc.trial.boss)?.felledBy === sc.trial.who ? 'led' : 'mine'; else if (sc.trial) { const he = keyed(st, sc.trial.who), cap = st.units.find(x => x.sceneId === sc.trial.boss); const far = x => Math.max(Math.abs(x.u - cap.u), Math.abs(x.v - cap.v)), hu = st.units.find(x => x.id === 'hero'); st.wonBy = he && api.alive(he) && cap && (far(he) <= 1 || far(he) <= 2 && far(hu) > 1) ? 'led' : 'mine' }
        if (sc.locked) { st.wonBy = 'free'; st.kierOut = true }
        if (sc.keep) st.wonBy = keepOf(st).hp > 0 ? 'alive' : 'fell';
        if (sc.shore?.all || sc.passing || sc.sway || sc.escort || sc.rescue) return true; if (sc.chain || sc.touch) return true;   /* ends at a winch, at the pin (chainTurn) or at a thing to touch (touchTurn) */  const W = sc.waves; return !!(W && W.count && (st.waveN || 0) < W.count) },
      /* ต้นรอบของตัวเอก (เรียกจาก flat-battle runCT) */
      onHeroTurn(st) {
        const steps = [], r = st.round = (st.round || 0) + 1, b = boss(st), rs = roots(st), hu = st.units.find(u => u.side === 'hero'), who = b || hu;
        if (sc.obj.type === 'boss' && (!b || !api.alive(b))) return steps;
        const TK = sc.talk || {}, talk = (key, lines, unit) => { st.talked = st.talked || {}; if (!lines || st.talked[key]) return; st.talked[key] = 1; steps.push({ type: 'talk', lines, unit: unit || who }) };
        if (TK.rounds?.[r]) talk('r' + r, TK.rounds[r]);
        if (b && b.hp > 0 && b.hp <= b.maxHp * .5 && r > 1) talk('half', TK.half, b);
        if (!(sc.hints?.length)) { /* scenes without hints (the goat street) have only talk */ } else
        if (r === 1) steps.push({ type: 'say', unit: who, text: sc.hints[0], big: true });
        if (sc.hints?.length && r === 2) steps.push({ type: 'say', unit: who, text: sc.hints[1] });
        /* คลื่นไฟ/ชีพจร: ตามรอบที่กำหนด ทำดาเมจรอบจุดศูนย์กลาง (ผู้เล่นล่อศัตรูเข้ามาแล้วใช้จังหวะ) */
        for (const P of sc.pulses || []) if (P.rounds.includes(r)) { const hit = st.units.filter(u => u.side === 'monster' && api.alive(u) && Math.max(Math.abs(u.u - P.at.u), Math.abs(u.v - P.at.v)) <= P.radius); for (const u of hit) u.hp = Math.max(0, u.hp - P.dmg); steps.push({ type: 'say', unit: who, text: P.text + (hit.length ? ' (โดน ' + hit.length + ' ตัว −' + P.dmg + ')' : ' (ไม่มีศัตรูในรัศมี)'), big: true, hits: hit }); st.log.push(P.text + ' −' + P.dmg + ' x' + hit.length) }
        if (sc.pulses && r === Math.min(...sc.pulses.flatMap(x => x.rounds)) - 1) steps.push({ type: 'say', unit: who, text: sc.pulses[0].warn || sc.hints[3] });
        if (sc.rootHeal === undefined && !sc.rootShield) { /* scenes without a shield: nothing to feed */ }
        /* v98.1679 · the people who came down with the hero (sc.aids, PIT_HELP): they never touch the boss, an anchor or a mystery (Mip) */
        for (const A of sc.aids || []) if (r >= A.first && (r - A.first) % A.every === 0) {
          if (A.kind === 'throw') { const t = st.units.filter(u => u.side === 'monster' && api.alive(u) && !u.boss && !u.mystery && !u.prop && !isRoot(u)).sort((p, q) => p.hp - q.hp)[0]; if (t) { const d = Math.min(t.hp, Math.max(1, Math.round(t.maxHp * A.part))); t.hp -= d; st.log.push(A.text + ' ' + t.name + ' −' + d); steps.push({ type: 'say', unit: t, text: A.text + ' −' + d, big: true, hits: [t] }) } }
          else { let sum = 0; for (const u of st.units) if (u.side === 'hero' && api.alive(u)) { const h = Math.min(u.maxHp - u.hp, Math.round(u.maxHp * A.part)); if (h > 0) { u.hp += h; sum += h } } if (sum) { st.log.push(A.text + ' +' + sum); steps.push({ type: 'say', unit: hu, text: A.text + ' ทีมฟื้นเลือด', big: true, heal: Math.round(hu.maxHp * A.part) }) } }
        }
        /* ปมป้อนบอส */
        if (b && rs.length && r > 1 && sc.rootHeal) { const h = Math.min(b.maxHp - b.hp, sc.rootHeal * rs.length); if (h > 0) { b.hp += h; st.log.push((sc.anchorName || 'ปมหิว') + ' ' + rs.length + ' จุดป้อน' + (sc.bossName || 'ก้อนหิว') + ' +' + h); steps.push({ type: 'say', unit: b, text: '🩸 ' + (sc.anchorName || 'ปมหิว') + ' ' + rs.length + ' จุดป้อน' + (sc.bossName || 'ก้อนหิว') + ' +' + h, heal: h }) } }
        /* ตัดปมครบ: บอสเสียหลัก 1 ตา */
        if (b && (sc.anchorKind || sc.rootShield) && !rs.length && !st.rootsCut && sc.cutText !== false) { st.rootsCut = true; talk('cut', TK.cut, b); if (sc.cutStun !== false) b.stun = 1; st.log.push(sc.cutLog || ((sc.anchorName || 'ปมหิว') + 'ขาดหมด — ' + (sc.bossName || 'ก้อนหิว') + 'เสียหลัก!')); steps.push({ type: 'say', unit: b, text: sc.cutSay || ('✂ ตัดอาหารมันได้แล้ว — ' + (sc.bossName || 'ก้อนหิว') + 'เสียหลัก! ตอนนี้ฟันมันได้เต็มแรง'), big: true }) }
        if (sc.shore?.roof) { roofTurn(st, r, steps, hu); if (st.outcome) return steps }
        else if (sc.shore && b) { shoreTurn(st, b, r, steps); if (st.outcome) return steps }
        if (sc.noise) { noiseTurn(st, b || st.units.find(u => u.sceneId && u.sceneId === sc.noise.caller && api.alive(u)) || null, r, steps); if (st.outcome) return steps }
        if (sc.tide) { tideTurn(st, b, r, steps); if (st.outcome) return steps }
        if (sc.chain) { chainTurn(st, r, steps); if (st.outcome) return steps }
        if (sc.touch) { touchTurn(st, r, steps); if (st.outcome) return steps }
        if (sc.sway) { swayTurn(st, r, steps); if (st.outcome) return steps }
        if (sc.aim) { aimTurn(st, r, steps); if (st.outcome) return steps }
        if (sc.escort) { escortTurn(st, r, steps); if (st.outcome) return steps }
        if (sc.rescue) { rescueTurn(st, r, steps); if (st.outcome) return steps }
        if (sc.beside) { besideTurn(st, r, steps); if (st.outcome) return steps }
        if (sc.marks) { marksTurn(st, r, steps); if (st.outcome) return steps }
        if (sc.embers) embersTurn(st, r, steps);
        if (sc.face) { faceTurn(st, r, steps); if (st.outcome) return steps }
        if (sc.calm) { calmTurn(st, r, steps); if (st.outcome) return steps }
        if (sc.ward) { wardTurn(st, r, steps); if (st.outcome) return steps }
        if (sc.beat) { beatTurn(st, r, steps); if (st.outcome) return steps }
        if (sc.keep) { keepTurn(st, r, steps); if (st.outcome) return steps }
        trialTurn(st, r, steps); if (st.outcome) return steps;
        if (sc.locked) { lockedTurn(st, r, steps); if (st.outcome) return steps }
        if (sc.passing && r >= sc.passing.from) { const S = sc.passing, N = st.passing = st.passing || { n: 0 }; N.n++; st.log.push('เด็กถึงรั้ว ' + N.n + '/' + S.n);
          if (N.n >= S.n) { st.outcome = 'win'; st.wonBy = 'passed'; steps.push({ type: 'say', unit: hu, text: 'เด็กถึงรั้วครบทุกคนแล้ว', big: true }); return steps }
          steps.push({ type: 'say', unit: hu, text: 'เด็กถึงรั้วแล้ว ' + N.n + '/' + S.n, big: true }) }
        if (sc.wind) { windTurn(st, b, r, steps); if (st.outcome) return steps }
        /* คลื่นสัตว์ทมิฬ: ประกาศก่อน 1 รอบ */
        const W = sc.waves; if (W && !(W.needAnchor && !rs.length) && (!W.count || (st.waveN || 0) < W.count)) {
          if (!sc.shore && r >= W.first - 1 && (r - W.first + 1) % W.everyRounds === 0 && r < W.first + W.everyRounds * 9) steps.push({ type: 'say', unit: who, text: sc.waveHint || sc.hints[2] });
          if (r >= W.first && (r - W.first) % W.everyRounds === 0) {
            const alive = st.units.filter(u => u.side === 'monster' && u.kind === W.kind && (W.capBy !== 'wave' || u.fromWave) && api.alive(u)).length; let room = W.cap - alive; const wi = st.waveN = (st.waveN || 0) + 1, per = Array.isArray(W.per) ? W.per[Math.min(wi - 1, W.per.length - 1)] : W.per;
            for (const m of W.mouths) if (!m.horn || rs.some(x => x.sceneId === m.horn)) /* v98.1554 · a mouth may belong to one horn: that horn silenced = nobody comes from there */ for (let i = 0; i < per && room > 0; i++) { const p = nearestFree(st, m); if (!p) continue; const nu = api.mk(W.kind, p, { fromWave: r, ...(W.as?.hpMul ? { hpMul: W.as.hpMul } : {}) }); if (nu && W.as) { if (W.as.name) nu.name = W.as.name; if (W.as.atkMul) nu.atk = Math.max(1, Math.round(nu.atk * W.as.atkMul)) } if (nu) { st.units.push(nu); room--; st.log.push(sc.waveLog || 'สัตว์ทมิฬไหลลงมาจากอุโมงค์เหนือ'); steps.push({ type: 'spawn', unit: nu, text: sc.waveSay || 'สัตว์ทมิฬมาเสริม!' }) } }
          }
        }
        return steps;
      }
    };
  }

  /* ---------- ตรวจความถูกต้องของฉาก (node) ---------- */
  function validate(sc) {
    const err = [], n = 2 * sc.R + 1; if (sc.map.length !== n || sc.map.some(r => r.length !== n)) err.push('map must be ' + n + '×' + n); if (err.length) return err;
    for (const r of sc.map) for (const ch of r) if (!TILE[ch]) err.push('unknown tile ' + ch);
    /* v98.1436 · a 2×2 prop must fit on the board and cover only open ground or plain wall (no other prop, no step) */
    if (!err.length) for (const [k, bk] of blocksOf(sc)) { if (bk.anchor) { const [u, v] = bk.at; if (u + 1 > sc.R || v + 1 > sc.R) err.push(bk.kind + ' at ' + k + ' sticks out of the board') } else { const [u, v] = k.split(',').map(Number), ch = sc.map[v + sc.R][u + sc.R]; if (!['.', 'x', '#'].includes(ch)) err.push(bk.kind + ' block at ' + bk.at + ' covers ' + ch + ' at ' + k) } }
    const where = [['hero', sc.hero], ...sc.allies.map((a, i) => ['ally' + i, a]), ...sc.enemies.map(e => ['enemy ' + e.id, e]), ...(sc.waves ? sc.waves.mouths.map((m, i) => ['mouth' + i, m]) : [])]; const seen = new Set();
    for (const [nm, p] of where) { if (!walk(sc, p.u, p.v)) err.push(nm + ' stands in a wall (' + p.u + ',' + p.v + ')'); const k = p.u + ',' + p.v; if (nm !== 'hero' && seen.has(k) && !/mouth/.test(nm)) err.push(nm + ' shares a cell ' + k); if (!/mouth/.test(nm)) seen.add(k) }
    /* ทุกช่องเดินได้ต้องติดกัน + ก้าวสูงต่ำไม่เกิน 1 ระดับ */
    const R = sc.R, cells = []; for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (walk(sc, u, v)) cells.push([u, v]);
    const start = sc.hero, key = (u, v) => u + ',' + v, vis = new Set([key(start.u, start.v)]), q = [[start.u, start.v]];
    while (q.length) { const [u, v] = q.pop(); for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = u + du, b = v + dv; if (!walk(sc, a, b) || vis.has(key(a, b))) continue; if (Math.abs(cell(sc, a, b).level - cell(sc, u, v).level) > 1) continue; vis.add(key(a, b)); q.push([a, b]) } }
    for (const e of sc.enemies) if (!vis.has(key(e.u, e.v)) && !e.boss) err.push('enemy ' + e.id + ' unreachable from the hero start');
    if (sc.noise) for (const p of [sc.noise.lever, ...sc.noise.doors].filter(Boolean)) if (!vis.has(key(p.u, p.v))) err.push('noise spot unreachable ' + p.u + ',' + p.v);
    if (sc.tide) for (const p of [...sc.tide.levers, ...sc.tide.mouths]) if (!vis.has(key(p.u, p.v))) err.push('tide spot unreachable ' + p.u + ',' + p.v);
    if (sc.touch) for (const p of [sc.touch.work, sc.touch.leave]) if (!vis.has(key(p.u, p.v))) err.push('thing to touch unreachable ' + p.u + ',' + p.v);
    if (sc.chain) for (const p of [...sc.chain.winches, ...(sc.chain.pin ? [sc.chain.pin] : []), ...sc.chain.mouths]) if (!vis.has(key(p.u, p.v))) err.push('chain spot unreachable ' + p.u + ',' + p.v);
    for (const c of sc.snares || []) if (!vis.has(key(c.u, c.v))) err.push('trap in a wall ' + c.u + ',' + c.v);
    if (sc.marks) { for (const c of sc.marks.spots) if (!vis.has(key(c.u, c.v))) err.push('circuit spot in a wall ' + c.u + ',' + c.v); if (!sc.at?.[sc.marks.by || sc.marks.keep]) err.push('nobody for the circuit') }
    if (sc.beat) { for (const g of sc.beat.gaps) for (const c of [g.stand, ...g.cells]) if (!vis.has(key(c.u, c.v))) err.push('gap in a wall ' + c.u + ',' + c.v); if (!sc.at?.[sc.beat.by]) err.push('nobody for the fire') }
    if (sc.calm && (!sc.at?.[sc.calm.by] || ![[0, 1], [1, 0], [-1, 0], [0, -1]].some(([a, b]) => vis.has(key(sc.calm.bed.u + a, sc.calm.bed.v + b))))) err.push('nobody can reach the bed');
    if (sc.face && (!sc.at?.[sc.face.who] || !sc.enemies.some(e => e.id === sc.face.to))) err.push('nobody to walk up to');
    if (sc.ward) { for (const c of sc.ward.beds) if (!vis.has(key(c.u, c.v))) err.push('bed in a wall ' + c.u + ',' + c.v); if (!sc.at?.[sc.ward.by]) err.push('nobody for the ward'); if (sc.ward.come.some(([, b]) => !sc.ward.beds[b])) err.push('patient without a bed') }
    if (sc.aim && !sc.at?.[sc.aim.who]) err.push('nobody aims');
    if (sc.eyes) { for (const p of [sc.eyes.take, sc.eyes.out]) if (!vis.has(key(p.u, p.v))) err.push('thing to take unreachable ' + p.u + ',' + p.v); for (const k of Object.keys(sc.eyes.turn)) if (!sc.enemies.some(e => e.id === k)) err.push('no guard ' + k) }
    if (sc.dash && !sc.enemies.some(e => e.id === sc.dash.who)) err.push('nobody leads');
    if (sc.lend && !(sc.lend.weapon && sc.lend.deck)) err.push('lend needs a weapon and a deck');
    if (sc.keep && !vis.has(key(sc.keep.at.u, sc.keep.at.v))) err.push('the kept man stands in a wall');
    if (sc.beside && !(sc.at?.[sc.beside.who] && vis.has(key(sc.at[sc.beside.who].u, sc.at[sc.beside.who].v)))) err.push('nobody to stand beside');
    if (sc.wind) for (const f of sc.wind.fires) { if (!vis.has(key(f.u, f.v))) err.push('fire spot unreachable ' + f.u + ',' + f.v); if (walk(sc, f.at.u, f.at.v) || Math.abs(f.at.u - f.u) + Math.abs(f.at.v - f.v) !== 1) err.push('brazier ' + f.id + ' must be a wall cell beside its spot') }
    const boss = sc.enemies.find(e => e.boss);
    if (sc.obj.type === 'boss') { if (!boss) err.push('boss scene needs a boss') } else if (sc.obj.type === 'defend') { if (!(sc.obj.cells || []).length || sc.obj.cells.some(c => !walk(sc, c.u, c.v))) err.push('defend cells must be open ground'); if (!(sc.obj.turns > 0)) err.push('defend needs turns') } else if (sc.obj.type === 'escort') { for (const at of sc.eyes || sc.face || sc.marks || sc.beat || sc.calm || sc.ward ? [] : sc.rescue ? sc.rescue.people.map(p => p.at) : [sc.escort?.at]) if (!at || !vis.has(key(at.u, at.v))) err.push('escort needs a person on open ground'); for (const c of sc.obj.cells || []) if (!vis.has(key(c.u, c.v))) err.push('exit unreachable ' + c.u + ',' + c.v) } else if (sc.obj.type === 'survive') { if (!(sc.obj.turns > 0)) err.push('survive needs turns') } else if (sc.obj.type === 'leader' && sc.dash) { } else if (sc.obj.type === 'rout') { if (!(sc.enemies || []).length) err.push('rout scene needs enemies') } else err.push('unknown objective ' + sc.obj.type);
    return err;
  }
  /* ---------- v98.596 · แก้แผนที่ฉากตายตัวด้วย Editor (✏ ฉากตายตัว ในแท็บ ⚔ สนามต่อสู้) ----------
     localStorage 'set-piece-edits-v1' = { [sceneId]: { R?, map?, hero?, allies?, enemies? } } — ค่าที่แก้ "ทับ" ค่าในโค้ดเฉพาะฟิลด์นั้น (กติกา · บทพูด · เป้าหมาย ยังมาจากโค้ด) · ⬆ Push เข้า GAME_SETTINGS ให้ทุกเครื่อง
     SetPieces.get(id) = ฉากหลังทับแล้ว (เกมใช้ตัวนี้) · SetPieces.base(id) = ค่าในโค้ดล้วน · SetPieces.edits() = ค่าที่แก้ทั้งหมด */
  const EDIT_KEY = 'set-piece-edits-v1';
  const edits = () => { try { const o = JSON.parse(root.localStorage?.getItem(EDIT_KEY) || '{}'); return o && typeof o === 'object' ? o : {} } catch (e) { return {} } };
  const FIELDS = ['R', 'map', 'hero', 'allies', 'enemies'];
  function merged(id) { if (String(id).includes('.')) return pitHelp(id) || doorBack(id) || trapsLaid(id); const b = SCENES[id]; if (!b) return null; const e = edits()[id]; if (!e || typeof e !== 'object') return b; const o = { ...b };
    for (const f of FIELDS) if (e[f] != null) o[f] = e[f];
    /* an edit that does not describe a valid square map is ignored (never break the fight for a bad draft) */
    const n = 2 * o.R + 1; if (!Array.isArray(o.map) || o.map.length !== n || o.map.some(r => typeof r !== 'string' || r.length !== n)) return b; return o }
  const api = { SETS, SCENES, lowCell, get: merged, base: id => SCENES[id] || null, PIT_HELP, edits, EDIT_KEY, FIELDS, cell, walk, units, rules, loud, validate, makeGrid, TILE, FOOT };
  root.SetPieces = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
