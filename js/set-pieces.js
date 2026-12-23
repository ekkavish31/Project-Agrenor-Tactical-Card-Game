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
      { who: 'darren', emo: 'worry', text: 'ตัวเล็กตัวนั้นกลางห้อง… ดำกว่าตัวอื่น และมีเส้นอะไรบาง ๆ โยงไปหาก้อนหิว มันไม่ได้พุ่งใส่เจ้าก่อน — เจ้ารู้ใช่ไหมว่ามันคือใคร อย่าฟันให้แรงเกิน'}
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
     โถงรากไม้ · เจ้าไม้เฒ่าป่าตะวันออก (อุโมงค์เหมืองเก่าหลังธอร์นวอตช์ · เฟส 1 · แบบที่ผู้สร้างอนุมัติ 23 ธ.ค. 2026) — ฉากลองเล่น ยังไม่มีเควสไหนเรียก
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

  const SCENES = { hungerPit, convoyPass, campDefense, moonGuard, dragonLair, goatStreet, festivalRaid, trainingYard, ruinHut, wallFront, rootHall };
  /* v98.1299 · taller ground for the editor's play-test: levels 3..8 (the fixed scenes only use 1 and 2) */
  for (let i = 3; i <= 8; i++) TILE[i] = { k: 'normal', level: i };
  /* v98.1299 · ?labscene=1&scene=__lab — the Editor's play-test (battleground.html 🧪) fights on a chunk drawn in the lab: the page writes the scene to sessionStorage, this adds it. Never saved, never listed. */
  try { if (/[?&]labscene=1/.test(root.location?.search || '')) { const o = JSON.parse(root.sessionStorage.getItem('agrenor-lab-scene') || 'null'); if (o && Array.isArray(o.map)) SCENES.__lab = o } } catch (e) { }

  /* ---------- ข้อมูลช่อง ---------- */
  /* v98.1436 · TODO §61 B4 (S3): a prop takes as many cells as its picture covers at the 1.6× battle cell (FIELD_K 2.4 ÷ FIELD_ART_K 1.5).
     Measured drawn width ÷ cell width (window.FieldPropBox): market stalls 1.7–2.0 · veg stand 2.0 · trees / wagon / fallen tree / broken wall 2.1–2.9 → a 2×2 block;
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
  /* หน่วยเริ่มต้นแบบทั่วไป (town-battle ใช้สร้างจริง · เทสต์/ตัวจำลองใช้ตรง ๆ) */
  function units(sc) { return { hero: { ...sc.hero }, allies: sc.allies.map(a => ({ ...a })), enemies: sc.enemies.map(e => ({ ...e })) } }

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
    return {
      /* ดาเมจที่บอสได้รับ: ปมหิวยังอยู่ = เหลือ 40% */
      dmgMod(st, tgt, d, notes) {
        if (!tgt.boss || tgt.side !== 'monster' || !sc.rootShield) return d; const n = roots(st).length; if (!n) return d;
        notes.push((sc.anchorName || 'ปมหิว') + ' ' + n + ' จุดยังป้อนอยู่ −' + Math.round((1 - sc.rootShield) * 100) + '%'); return Math.max(1, Math.round(d * sc.rootShield));
      },
      /* v98.1558 · the boss is still fed: companions leave it alone and cut the anchors (js/flat-battle.js aiActCore) */
      shielded(st, tgt) { return !!(tgt.boss && tgt.side === 'monster' && sc.rootShield && roots(st).length) },
      /* ยังมีคลื่นที่ยังไม่มา = ยังไม่ชนะแม้ศัตรูตอนนี้หมด (ฉากป้องกัน) */
      pending(st) { const W = sc.waves; return !!(W && W.count && (st.waveN || 0) < W.count) },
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
        /* ปมป้อนบอส */
        if (b && rs.length && r > 1 && sc.rootHeal) { const h = Math.min(b.maxHp - b.hp, sc.rootHeal * rs.length); if (h > 0) { b.hp += h; st.log.push((sc.anchorName || 'ปมหิว') + ' ' + rs.length + ' จุดป้อน' + (sc.bossName || 'ก้อนหิว') + ' +' + h); steps.push({ type: 'say', unit: b, text: '🩸 ' + (sc.anchorName || 'ปมหิว') + ' ' + rs.length + ' จุดป้อน' + (sc.bossName || 'ก้อนหิว') + ' +' + h, heal: h }) } }
        /* ตัดปมครบ: บอสเสียหลัก 1 ตา */
        if (b && (sc.anchorKind || sc.rootShield) && !rs.length && !st.rootsCut && sc.cutText !== false) { st.rootsCut = true; talk('cut', TK.cut, b); if (sc.cutStun !== false) b.stun = 1; st.log.push(sc.cutLog || ((sc.anchorName || 'ปมหิว') + 'ขาดหมด — ' + (sc.bossName || 'ก้อนหิว') + 'เสียหลัก!')); steps.push({ type: 'say', unit: b, text: sc.cutSay || ('✂ ตัดอาหารมันได้แล้ว — ' + (sc.bossName || 'ก้อนหิว') + 'เสียหลัก! ตอนนี้ฟันมันได้เต็มแรง'), big: true }) }
        if (sc.shore && b) { shoreTurn(st, b, r, steps); if (st.outcome) return steps }
        /* คลื่นสัตว์ทมิฬ: ประกาศก่อน 1 รอบ */
        const W = sc.waves; if (W && !(W.needAnchor && !rs.length) && (!W.count || (st.waveN || 0) < W.count)) {
          if (!sc.shore && r >= W.first - 1 && (r - W.first + 1) % W.everyRounds === 0 && r < W.first + W.everyRounds * 9) steps.push({ type: 'say', unit: who, text: sc.waveHint || sc.hints[2] });
          if (r >= W.first && (r - W.first) % W.everyRounds === 0) {
            const alive = st.units.filter(u => u.side === 'monster' && u.kind === W.kind && (W.capBy !== 'wave' || u.fromWave) && api.alive(u)).length; let room = W.cap - alive; const wi = st.waveN = (st.waveN || 0) + 1, per = Array.isArray(W.per) ? W.per[Math.min(wi - 1, W.per.length - 1)] : W.per;
            for (const m of W.mouths) if (!m.horn || rs.some(x => x.sceneId === m.horn)) /* v98.1554 · a mouth may belong to one horn: that horn silenced = nobody comes from there */ for (let i = 0; i < per && room > 0; i++) { const p = nearestFree(st, m); if (!p) continue; const nu = api.mk(W.kind, p, { fromWave: r }); if (nu) { st.units.push(nu); room--; st.log.push(sc.waveLog || 'สัตว์ทมิฬไหลลงมาจากอุโมงค์เหนือ'); steps.push({ type: 'spawn', unit: nu, text: sc.waveSay || 'สัตว์ทมิฬมาเสริม!' }) } }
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
    const boss = sc.enemies.find(e => e.boss);
    if (sc.obj.type === 'boss') { if (!boss) err.push('boss scene needs a boss') } else if (sc.obj.type === 'defend') { if (!(sc.obj.cells || []).length || sc.obj.cells.some(c => !walk(sc, c.u, c.v))) err.push('defend cells must be open ground'); if (!(sc.obj.turns > 0)) err.push('defend needs turns') } else if (sc.obj.type === 'rout') { if (!(sc.enemies || []).length) err.push('rout scene needs enemies') } else err.push('unknown objective ' + sc.obj.type);
    return err;
  }
  /* ---------- v98.596 · แก้แผนที่ฉากตายตัวด้วย Editor (✏ ฉากตายตัว ในแท็บ ⚔ สนามต่อสู้) ----------
     localStorage 'set-piece-edits-v1' = { [sceneId]: { R?, map?, hero?, allies?, enemies? } } — ค่าที่แก้ "ทับ" ค่าในโค้ดเฉพาะฟิลด์นั้น (กติกา · บทพูด · เป้าหมาย ยังมาจากโค้ด) · ⬆ Push เข้า GAME_SETTINGS ให้ทุกเครื่อง
     SetPieces.get(id) = ฉากหลังทับแล้ว (เกมใช้ตัวนี้) · SetPieces.base(id) = ค่าในโค้ดล้วน · SetPieces.edits() = ค่าที่แก้ทั้งหมด */
  const EDIT_KEY = 'set-piece-edits-v1';
  const edits = () => { try { const o = JSON.parse(root.localStorage?.getItem(EDIT_KEY) || '{}'); return o && typeof o === 'object' ? o : {} } catch (e) { return {} } };
  const FIELDS = ['R', 'map', 'hero', 'allies', 'enemies'];
  function merged(id) { const b = SCENES[id]; if (!b) return null; const e = edits()[id]; if (!e || typeof e !== 'object') return b; const o = { ...b };
    for (const f of FIELDS) if (e[f] != null) o[f] = e[f];
    /* an edit that does not describe a valid square map is ignored (never break the fight for a bad draft) */
    const n = 2 * o.R + 1; if (!Array.isArray(o.map) || o.map.length !== n || o.map.some(r => typeof r !== 'string' || r.length !== n)) return b; return o }
  const api = { SCENES, get: merged, base: id => SCENES[id] || null, edits, EDIT_KEY, FIELDS, cell, walk, units, rules, validate, makeGrid, TILE, FOOT };
  root.SetPieces = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
