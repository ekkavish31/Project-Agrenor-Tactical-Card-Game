/* v97.43 · T1: the settlements of the valley as data (docs/TODO.md "T ที่อยู่ เมือง แฟคชั่น และการปกครอง").
   size: village · town · city  — decides the defence (village watch · town guard · city garrison with a general) and the land price.
   realm: the polity the town belongs to (v98.1291 · MAIN-STORY-CANON §M · zone ids of js/story-map-world.js ZONES) — ruler is who runs it day to day.
   ruler: the faction that governs it (js/factions.js) — your standing with it changes prices there.
   goods: what is cheap there (made locally) and what is dear (brought in) — the base for trade runs later (T6 / L3).
   land: weekly rent for a plot inside the walls (T4) · outside the walls land is free but raided (T5).
   farmland: the village has fields to rent for a farm (v97.77 · the user: farming only where a place has land for it, or outside towns).
   Fernvale is the home village; the other three are the towns placed on the world map by js/world-gen.js (TOWNS). */
(function (root) {
  'use strict';
  const SIZE = {
    village: { name: 'หมู่บ้าน', defence: 'ยามหมู่บ้าน', guards: 2, safety: .55 },
    town: { name: 'เมือง', defence: 'กองยามประจำเมือง', guards: 8, safety: .75 },
    city: { name: 'เมืองใหญ่', defence: 'กองทหารรักษาการณ์และแม่ทัพ', guards: 30, safety: .92 }
  };
  const GOODS = { food: 'เสบียง', potion: 'ยาฟื้นฟู', iron: 'แท่งเหล็ก', wood: 'ไม้', fish: 'ปลาเค็ม', salt: 'เกลือ', cloth: 'ผ้าทอ', herbs: 'สมุนไพร', fur: 'ขนสัตว์', ore: 'แร่', dye: 'ผ้าย้อมสี', crystal: 'ผลึก', wine: 'ไวน์' };
  const SETTLEMENTS = {
    /* v98.1318 · the neighbours' capitals (Canon M14 · names N2) open as menu towns — roles from Canon M3–M5; Nulasa (Nuleth) keeps its gate shut to Talchor while the war lasts (js/world-map.js) */
    nirasa: { name: 'นครเนียราซา', size: 'city', realm: 'lakeState', ruler: 'merchants', leader: 'สภาเรือแห่งเนียร์ทาล', land: 40, cheap: ['fish', 'salt'], dear: ['iron', 'wood'], neighbour: true,
      text: 'เมืองริมทะเลสาบที่เรือทุกลำต้องผ่านก่อนลงทะเล ท่าน้ำมีโซ่กั้นสองชั้น — ชั้นหนึ่งไว้เก็บค่าผ่าน อีกชั้นไว้ให้เห็นว่าเก็บได้' },
    nolasa: { name: 'นครโนลาซา', size: 'city', realm: 'westPlains', ruler: 'merchants', leader: 'สมาคมนายกองคาราวาน', land: 50, cheap: ['cloth', 'salt'], dear: ['fish', 'potion'], neighbour: true,
      text: 'เมืองตลาดกลางทุ่งกว้าง ลานจอดคาราวานใหญ่กว่าตัวเมือง ลมพัดธงสัญญาค้าบนเสาทุกต้นจนเสียงผ้าดังทั้งวัน' },
    palasa: { name: 'นครฟาลาซา', size: 'city', realm: 'riverConf', ruler: 'merchants', leader: 'สภาสมาพันธ์อูราทาล', land: 50, farmland: true, cheap: ['food', 'wine'], dear: ['iron', 'ore'], neighbour: true,
      text: 'เมืองที่ประชุมของสมาพันธ์ ริมแม่น้ำและยุ้งข้าวเรียงเป็นแถว ห้องสภาไม่มีเก้าอี้หัวโต๊ะ — ทุกหมู่บ้านนั่งระดับเดียวกัน' },
    nulasa: { name: 'นครนูลาซา', size: 'city', realm: 'frostmere', ruler: 'north', leader: 'ราชสำนักนูเลท', land: 60, cheap: ['fur', 'iron'], dear: ['food', 'herbs'], neighbour: true, enemyGate: true,
      text: 'นครหลวงของนูเลทบนที่ราบริมแม่น้ำ กำแพงหินเทาสูงกว่าเมืองใดในทาลชอร์ ระฆังบนหอดังทุกรุ่งอรุณ' },
    fernvale: { name: 'หมู่บ้านเฟิร์นเวล', size: 'village', realm: 'aldren', farmland: true, ruler: 'village', leader: 'ผู้ใหญ่บ้านโอเรน', land: 15, cheap: ['wood', 'herbs', 'food'], dear: ['salt', 'ore'],
      text: 'หมู่บ้านบ้านเกิดริมป่า มีโรงตีเหล็ก ตลาดเล็ก และสมาคมนักผจญภัย' },
    brookmere: { name: 'หมู่บ้านบรู๊คเมียร์', size: 'village', realm: 'aldren', farmland: true, ruler: 'village', leader: 'ผู้ใหญ่บ้านแอนนา', land: 12, cheap: ['food', 'cloth'], dear: ['iron', 'potion'],
      text: 'หมู่บ้านเกษตรเล็ก ๆ ริมลำธาร ทุ่งดอกไม้ล้อมรอบ ผู้คนรู้จักเฟิร์นเวลดี และมีคนรับจ้างเกี่ยวข้าวให้หมู่บ้านใกล้เคียงเป็นฤดู' },
    haven: { name: 'ท่าเรือฟาลเฟรน', size: 'city', realm: 'saltHaven', ruler: 'merchants', leader: 'สภาพ่อค้าแห่งท่าเรือ', land: 60, cheap: ['fish', 'salt', 'potion'], dear: ['wood', 'fur'],
      text: 'เมืองท่าเสียงดัง กลิ่นปลาเค็มและเกลือทะเล เรือสินค้าจอดเรียงเต็มท่า รอกยกของและเครื่องหมายคลังสินค้าติดทุกโกดัง' },
    northgate: { name: 'ด่านเมียร์นูล', size: 'town', realm: 'aldren', ruler: 'garrison', leader: 'แม่ทัพเฝ้าด่าน', land: 30, cheap: ['iron', 'ore', 'fur'], dear: ['food', 'herbs'],
      text: 'ด่านหินบนช่องเขา ทหารเฝ้าทางขึ้นเหนือ นักเดินทาง พ่อค้า และผู้แสวงบุญแวะพักก่อนข้ามเขา' },
    /* v97.72 · the Kingdom of Talchor (docs/PROPOSAL-SETTLEMENTS.md): its royal capital on the lake, and villages around the plain.
       v98.1291 · which polity each town belongs to is `realm` (MAIN-STORY-CANON §M): Vinehollow = the southern river federation · Palfren = a city-state.
       Chorasa is the "เมืองใหญ่" the villagers talk about — closed until the prologue is over (js/world-map.js). */
    lakenhold: { name: 'นครหลวงชอราซา', size: 'city', realm: 'aldren', ruler: 'crown', leader: 'เจ้าเมืองผู้ปกครองแทนพระราชา', land: 80, cheap: ['dye', 'cloth', 'potion'], dear: ['food', 'wood', 'fur', 'crystal'],
      text: 'นครหลวงแห่งราชอาณาจักรทาลชอร์ ริมทะเลสาบ กำแพงสูง สะพานหิน หอคอยเวท พิพิธภัณฑ์ และตลาดที่ใหญ่ที่สุดในที่ราบ', capital: true },
    willowshore: { name: 'หมู่บ้านวิลโลว์ชอร์', size: 'village', realm: 'aldren', farmland: true, ruler: 'crown', leader: 'ผู้ใหญ่บ้านมาร์ติน', land: 12, cheap: ['fish', 'cloth', 'food'], dear: ['iron', 'wood'],
      text: 'หมู่บ้านชาวประมงใต้ต้นหลิว เรือพายจอดเรียงริมทะเลสาบ มีเรือข้ามฟากไปนครหลวง เรือนพยาบาลของผู้ลี้ภัย และเรือจากอีกฝั่งของทะเลสาบแวะมาเป็นระยะ' },
    deepcairn: { name: 'หมู่บ้านดีปแคร์น', size: 'village', realm: 'aldren', ruler: 'crown', leader: 'หัวหน้าคนงานเหมืองโบดิล', land: 10, cheap: ['ore', 'crystal', 'iron'], dear: ['food', 'herbs', 'wine'],
      text: 'หมู่บ้านคนงานเหมืองบนลานหิน เสียงค้อนดังทั้งวัน ปากเหมืองเรืองแสงจาง ๆ ตอนกลางคืน' },
    thornwatch: { name: 'ธอร์นวอตช์', size: 'village', realm: 'aldren', ruler: 'guild', leader: 'ผู้ดูแลค่ายของสมาคม', land: 8, cheap: ['fur', 'herbs', 'wood'], dear: ['salt', 'potion', 'cloth'],
      text: 'ค่ายรั้วไม้ของสมาคมนักผจญภัยเชิงเขาตะวันออก หน้าปากอุโมงค์เหมืองเก่าที่เล่ากันว่าทะลุถึงป่าใหญ่ จุดพักสุดท้ายของนายพรานและนักสำรวจ — สมาคมดูแลเฉพาะค่าย ไม่ได้เป็นเจ้าของป่า' },
    vinehollow: { name: 'หมู่บ้านไวน์ฮอลโลว์', size: 'village', realm: 'riverConf', farmland: true, ruler: 'temple', leader: 'นักบวชผู้ดูแลศาลเจ้า', land: 12, cheap: ['wine', 'food'], dear: ['fish', 'cloth'],
      text: 'หมู่บ้านไร่องุ่นบนดินแดงทางใต้ มีบ่อน้ำร้อนข้างศาลเจ้าเก่า ไอน้ำลอยขึ้นทุกเช้า' },
    /* v98.1636 · the first small places of the living world (pilot, 25 Dec 2026): the river fort Talmir of js/realm-proposals.js (fort_aldren_riverConf) and two hamlets.
       The hamlets' names and every line are proposals until the creator picks them (docs/TODO.md) · the ids never change */
    talmir: { name: 'ป้อมทาลมีร์', size: 'village', realm: 'aldren', ruler: 'garrison', leader: 'นายด่านแห่งทาลมีร์', land: 14, cheap: ['iron', 'food'], dear: ['cloth', 'potion'], fort: true,
      text: 'ป้อมหินหอคู่ริมน้ำใต้นครหลวง สะพานไม้ทอดไปถึงฝั่งอูราทาล กลางน้ำมีโซ่เส้นใหญ่ขึงค้างอยู่ครึ่งทาง' },
    logham: { name: 'บ้านรอยขวาน', size: 'village', realm: 'aldren', ruler: 'village', leader: 'หัวหน้าคนตัดไม้', land: 7, cheap: ['wood', 'herbs'], dear: ['salt', 'iron'], hamlet: true,
      text: 'บ้านไม้ซุงไม่กี่หลังรอบลานเลื่อยในป่าใต้นครหลวง กลิ่นยางไม้มาถึงก่อนเสียงเลื่อย' },
    raftham: { name: 'บ้านแพสองฝั่ง', size: 'village', realm: 'aldren', ruler: 'village', leader: 'ผู้ใหญ่ท่าแพ', land: 7, cheap: ['fish', 'food'], dear: ['iron', 'cloth'], hamlet: true,
      text: 'หมู่บ้านท่าแพริมแม่น้ำ ชาวบ้านข้ามไปทำนาอีกฝั่งทุกเช้า และกลับมาพร้อมแพลำสุดท้ายตอนเย็น' }
  };
  /* v97.72 · people you meet in the new places: [name, role, lines] (lines may use {name} for the hero) */
  /* v98.1367 · N6 — PERMANENT IDs for the town people (TODO §41): ASCII, never reused, so their memory (agrenor-mind-v1 L3/L4) survives a rename of the Thai name. Key = town → Thai name as written in LOCALS.
     A new local needs a row here (tools/test-local-people.cjs fails otherwise). People who come from the story cast (js/story-cast.js CAST) already have their own ids. */
  const LOCAL_ID = {
    lakenhold: { 'อาจารย์ซีลัส': 'lakenhold.silas', 'ท่านหญิงโอเดตต์': 'lakenhold.odette', 'จ่าฮาโรลด์': 'lakenhold.harold' },
    willowshore: { 'ป้ากรีตา': 'willowshore.greta', 'ลุงเฟอร์กัส': 'willowshore.fergus' },
    deepcairn: { 'โบดิล': 'deepcairn.bodil', 'เทลมา': 'deepcairn.telma' },
    thornwatch: { 'เรนัลด์': 'thornwatch.renald', 'ไอวี': 'thornwatch.ivy' },
    brookmere: { 'ผู้ใหญ่บ้านแอนนา': 'brookmere.anna', 'ลุงโอดริก': 'brookmere.odric' },
    northgate: { 'ผู้กองโรว์แลนด์': 'northgate.rowland', 'โทบี': 'northgate.toby' },
    haven: { 'นายวาเลน': 'haven.valen', 'เจ้าท่ามาร์ลา': 'haven.marla' },
    nirasa: { 'นายเรือเซลด้า': 'nirasa.selda', 'ยายฮัลดา': 'nirasa.halda' },
    nolasa: { 'นายกองเดเมียน': 'nolasa.damien', 'เด็กหญิงลีส': 'nolasa.lis' },
    nulasa: { 'ขุนนางอิงวาร์': 'nulasa.ingvar', 'ป้าซิกเน': 'nulasa.signe', 'ช่างตีเหล็กบรานน์': 'nulasa.brann', 'ซันนา': 'nulasa.sanna' },   /* v98.1457 · ผู้สร้างอนุมัติ 13 ธ.ค. 2026 (docs/PROPOSAL-NULASA-LOCALS-TH.md) */
    palasa: { 'ผู้แทนเอดริน': 'palasa.edrin', 'ป้าเมริล': 'palasa.meril' },
    vinehollow: { 'นักบวชเบเนดิกต์': 'vinehollow.benedict', 'ซาบีน': 'vinehollow.sabine' },
    talmir: { 'นายด่าน': 'talmir.warden', 'นายท่าอูราทาล': 'talmir.wharf' },
    logham: { 'หัวหน้าคนตัดไม้': 'logham.foreman', 'ยายท้ายหมู่บ้าน': 'logham.granny' },
    raftham: { 'ผู้ใหญ่ท่าแพ': 'raftham.elder', 'คนถ่อแพ': 'raftham.rafter' }
  };
  const localId = (town, name) => LOCAL_ID[town]?.[name] || null, localIds = town => Object.values(LOCAL_ID[town] || {});
  const LOCALS = {
    lakenhold: [['อาจารย์ซีลัส', 'นักเวทแห่งหอคอย', ['มิรายังสอนเด็ก ๆ อยู่ที่เฟิร์นเวลหรือ? บอกนางด้วยว่าหอคอยยังเก็บห้องทดลองของนางไว้… ห้องที่ไหม้ไปครึ่งหนึ่งคืนเดียวกับที่ปีกห้องสมุดไฟลุกนั่นแหละ', 'เวทไม่ใช่ของเล่น แต่ก็ไม่ใช่ของต้องห้าม หอคอยรับคนที่อยากเรียนจริงเสมอ']],
      ['ท่านหญิงโอเดตต์', 'นักโบราณคดีของพิพิธภัณฑ์', ['ผลึกเรืองแสงพวกนั้น … ไม่มีใครรู้ว่ามันเรืองเพราะอะไร ถ้าเจออีกเอามาให้ข้าดูก่อนใคร', 'จารึกที่พบในป่าตะวันออกใช้ตัวอักษรที่ไม่มีใครอ่านออก แต่ลายเส้นบางเส้นซ้ำกันอย่างจงใจ']],
      ['จ่าฮาโรลด์', 'ทหารหน้าประตูเมือง', ['คนจากเฟิร์นเวลรึ? หมู่บ้านเล็กแต่ส่งของดีมาเสมอ ผ่านไปได้', 'ในเมืองหลวงอย่าเดินเข้าย่านริมน้ำตอนกลางคืนคนเดียว']]],
    willowshore: [['ป้ากรีตา', 'แม่ค้าปลา ญาติของโจ', ['เจ้ารู้จักโจหรือ? เด็กคนนั้นออกไปตกปลาที่เฟิร์นเวลแล้วไม่ยอมกลับมาเลย', 'ปลาทะเลสาบหวานกว่าปลาทะเล ไม่เชื่อลองชิมดู']],
      ['ลุงเฟอร์กัส', 'คนพายเรือข้ามฟาก', ['ข้ามไปนครหลวงสิบสองชั่วโมง ถ้าลมดีก็เร็วกว่านั้น', 'บางคืนกลางทะเลสาบมีแสงสะท้อนขึ้นมาจากใต้น้ำ ผมไม่เคยพายเข้าไปใกล้']]],
    deepcairn: [['โบดิล', 'หัวหน้าคนงานเหมือง', ['ขาดคนงานทุกวัน ถ้าอยากได้เงินจริงก็มาจับพลั่ว', 'ปล่องเงียบ — ชั้นล่างของเหมืองเรา — ปิดไว้แล้ว ไม่ใช่เพราะแร่หมด']],
      ['เทลมา', 'ช่างเจียผลึก', ['ผลึกที่นี่ราคาขึ้นทุกเดือน พ่อค้าจากนครหลวงมากว้านซื้อไม่หยุด', 'ผลึกบางก้อนอุ่นเหมือนมีชีวิต … ข้าไม่ชอบจับนาน ๆ']]],
    thornwatch: [['เรนัลด์', 'ผู้ดูแลค่ายของสมาคม', ['เกินรั้วนี้ไปเป็นป่าเชิงเขา ลึกเข้าไปมีปากอุโมงค์เหมืองเก่า เขาว่าทะลุถึงป่าใหญ่อีกฟากเขา ลงชื่อไว้ก่อนออก จะได้รู้ว่าใครไม่กลับมา', 'สมาคมจ่ายดีสำหรับแผนที่ชายป่า แต่ไม่มีใครจ่ายให้ศพ']],
      ['ไอวี', 'นายพรานหญิง', ['รอยเท้าสัตว์ในป่าลึกใหญ่กว่าที่ควรจะเป็น', 'ข้าตามกวางเข้าไปสองวัน วันที่สามรู้สึกว่ามีอะไรตามข้าอยู่ เลยกลับ']]],
    /* v98.1318 · ชาวบ้านธรรมดาของเมืองที่เคยมีแต่ตัวละครเรื่องหลัก/ไม่มีใคร (เนื้อหาเกม ไม่ใช่ canon) */
    brookmere: [['ผู้ใหญ่บ้านแอนนา', 'ผู้ใหญ่บ้านบรู๊คเมียร์', ['คนเฟิร์นเวลหรือ? ฝากความคิดถึงถึงโอเรนด้วย เราแลกเมล็ดพันธุ์กันทุกต้นฤดู', 'ทุ่งดอกไม้นี่ไม่ได้ปลูกไว้สวย ผึ้งของเราต้องกิน แล้วผึ้งก็ช่วยผสมเกสรให้ข้าวสาลี']],
      ['ลุงโอดริก', 'ชาวนาเลี้ยงผึ้ง', ['รังผึ้งปีนี้เต็ม ถ้าเจ้ามีขวดเปล่า ข้าแบ่งน้ำผึ้งให้ได้', 'ข้าไม่เคยเดินไกลกว่านครหลวง และไม่คิดจะเดิน']]],
    northgate: [['ผู้กองโรว์แลนด์', 'นายทหารประจำด่าน', ['ใบผ่านทางพร้อมไหม? ไม่ใช่ข้าไม่ไว้ใจ ข้าแค่ไม่ไว้ใจใครทั้งนั้นช่วงนี้', 'ด่านนี้สร้างไว้กันหิมะกับโจร ไม่ได้สร้างไว้กันกองทัพ']],
      ['โทบี', 'เด็กส่งสารของกองทหาร', ['ข้าวิ่งจากกำแพงไปค่ายวันละยี่สิบรอบ! ขาข้าแข็งกว่าทหารอีก', 'พี่ไปนครหลวงบ่อยไหม? ข้าอยากเห็นหอคอยสักครั้ง']]],
    haven: [['นายวาเลน', 'สมาชิกสภาพ่อค้า', ['ฟาลเฟรนขายให้ทุกคนที่จ่ายตรงเวลา — นั่นแหละความเป็นกลางของเรา', 'เรือจากเนียร์ทาลเก็บค่าผ่านปากน้ำแพงขึ้นทุกเดือน ข้าเลยให้คาราวานโนลูทวิ่งทางบกแทน']],
      ['เจ้าท่ามาร์ลา', 'ผู้ดูแลท่าเรือ', ['เรือทุกลำต้องจดชื่อ จดสินค้า จดว่าไปไหน — ข้าจำได้ทุกลำ', 'ข้าวจากอูราทาลมาทางเรือเล็กตามแม่น้ำ ถ้าน้ำลดก็มาช้า ถ้ามาช้าราคาขนมปังก็ขึ้น']]],
    nirasa: [['นายเรือเซลด้า', 'ผู้เก็บค่าผ่านปากน้ำ', ['ทาลชอร์บ่นเรื่องค่าผ่านทุกเดือน แต่ก็ส่งเรือมาทุกเดือน', 'น้ำในทะเลสาบไม่มีเจ้าของ แต่ปากน้ำมี — นั่นคือสิ่งเดียวที่เรามี']],
      ['ยายฮัลดา', 'แม่ค้าปลาย่าง', ['ปลาจากทะเลสาบกลางตัวโตกว่าปลาทะเล เพราะมันไม่ต้องหนีอะไร', 'คนทาลชอร์ชอบถามว่าเราอยู่ข้างไหน เราอยู่ข้างเรือ']]],
    nolasa: [['นายกองเดเมียน', 'นายกองคาราวาน', ['ถนนหลวงของทาลชอร์มีด่านทุกสองวันเดิน ทางของเรามีแค่ลม', 'สัญญาค้าคือกฎหมายเดียวที่ทุกเมืองในทุ่งยอมรับ']],
      ['เด็กหญิงลีส', 'คนเลี้ยงอูฐ', ['อูฐตัวนี้ชื่อลมใต้ มันจำทางกลับบ้านได้ดีกว่าหนู', 'พ่อหนูบอกว่าถ้าสงครามทางเหนือหยุดเมื่อไร เกลือจะถูกลงครึ่งหนึ่ง']]],
    /* v98.1457 · นครนูลาซา (เปิดหลังสงครามจบ · enemyGate): ผู้สร้างอนุมัติ 13 ธ.ค. 2026 — บทไม่บอกว่าใครชนะ ใช้ได้ทุกตอนจบ */
    nulasa: [['ขุนนางอิงวาร์', 'ข้าราชสำนักผู้ดูแลประตูเมือง', ['คนจากทาลชอร์หรือ? ราชสำนักสั่งให้เปิดประตู ข้าก็เปิด แต่อย่าคิดว่าทุกคนในเมืองนี้จะยิ้มให้เจ้า', 'สงครามจบบนกระดาษเร็วกว่าในใจคน ให้เวลาเมืองนี้สักหน่อย']],
      ['ป้าซิกเน', 'แม่ค้าขนสัตว์ในตลาดเหนือ', ['ขนสัตว์ที่นี่ถูกกว่าทางใต้ครึ่งหนึ่ง แต่ขนมปังแพงกว่าสองเท่า — เจ้าว่าแลกกันไหมล่ะ', 'ลูกชายข้ากลับมาจากด่านเมื่อเดือนก่อน ไม่พูดสักคำว่าเห็นอะไรมา ข้าก็ไม่ถาม']],
      ['ช่างตีเหล็กบรานน์', 'ช่างตีเหล็กที่เคยหลอมอาวุธให้ทัพ', ['ทั้งปีผมตีแต่หัวหอก ตอนนี้มีคนมาสั่งผาลไถ ผมดีใจกว่าที่คิด', 'เหล็กจากเหมืองทางเหนือแข็ง แต่เปราะเมื่อหนาวจัด ช่างที่ดีต้องรู้ว่าจะตีตอนไหน']],
      ['ซันนา', 'เด็กหญิงที่ช่วยแม่หาบน้ำ', ['พี่มาจากทางใต้ใช่ไหม? ที่นั่นหิมะตกบ้างไหม', 'พ่อหนูกลับมาบ้านแล้ว แม่บอกว่าหน้าหนาวนี้จะได้กินข้าวด้วยกันครบทุกคน']]],
    palasa: [['ผู้แทนเอดริน', 'ผู้แทนหมู่บ้านในสภาสมาพันธ์', ['ทุกหมู่บ้านมีเสียงเท่ากัน — ช้าหน่อย แต่ไม่มีใครถูกลืม', 'ข้าวของเราเลี้ยงสองฝั่งของสงคราม เราไม่ภูมิใจ แต่ก็ไม่ปล่อยให้ใครอดตาย']],
      ['ป้าเมริล', 'คนดูแลยุ้งข้าว', ['ยุ้งนี้ไม่เคยเต็มตั้งแต่สงครามเริ่ม แต่ก็ไม่เคยว่าง', 'ถ้าเจ้ามาจากไวน์ฮอลโลว์ ฝากบอกนักบวชเบเนดิกต์ว่ายุ้งเรายังรอไวน์ของเขาอยู่']]],
    vinehollow: [['นักบวชเบเนดิกต์', 'ผู้ดูแลศาลเจ้า', ['บ่อน้ำร้อนนี้อุ่นมาตั้งแต่ก่อนมีหมู่บ้าน ชาวบ้านเชื่อว่าเป็นพรจากใต้พิภพ', 'ทางใต้ไกลออกไปคือแดนภูเขาไฟ อย่าเดินทางไปโดยไม่มีน้ำติดตัว']],
      ['ซาบีน', 'เจ้าของไร่องุ่น', ['ไวน์ปีนี้หวานกว่าทุกปี ดินแดงตรงนี้ปลูกอะไรก็งาม', 'พ่อค้าจากนครหลวงชอบไวน์เรา แต่ต่อราคาเก่งเหลือเกิน']]],
    talmir: [['นายด่าน', 'นายด่านฝั่งทาลชอร์', ['สะพานเปิดตั้งแต่ฟ้าสางจนไฟหอติด หลังจากนั้นต้องมีเหตุผล', 'ป้อมนี้มีหอสองหอ แต่มีกาน้ำชาใบเดียว ข้าเลยรู้ข่าวทั้งสองหอ']],
      ['นายท่าอูราทาล', 'นายท่าฝั่งอูราทาล', ['ข้านั่งฝั่งนี้มาสิบปี มองหน้านายด่านทุกวัน แต่ยังไม่เคยกินข้าวด้วยกัน', 'เรือข้าวต้องรอน้ำขึ้น คนต้องรอเรือ ส่วนข้ารอทั้งสองอย่าง']]],
    logham: [['หัวหน้าคนตัดไม้', 'หัวหน้าลานเลื่อย', ['ไม้ดีต้องตัดหน้าหนาว ใครบอกตัดได้ทั้งปี คนนั้นขายไม้ชื้น', 'เดินในลานนี้ ฟังเสียงก่อนก้าว ถ้าเสียงเลื่อยหยุด ให้หยุดด้วย']],
      ['ยายท้ายหมู่บ้าน', 'คนแก่ที่สุดในหมู่บ้าน', ['ต้นใหญ่ท้ายบ้านนั่นยายเคยปีนตอนมันสูงเท่าหลังคา', 'เก็บเห็ดได้ แต่อย่าเก็บดอกแรก เหลือไว้ให้มันจำทาง']]],
    raftham: [['ผู้ใหญ่ท่าแพ', 'คนดูแลท่าแพ', ['เชือกทุกเส้นข้าตรวจเองทุกเช้า คนขึ้นแพจะได้ไม่ต้องคิดถึงมัน', 'น้ำตรงกลางแรงกว่าที่เห็น เด็กข้ามได้เฉพาะตอนข้ายืนอยู่ตรงนี้']],
      ['คนถ่อแพ', 'คนถ่อแพข้ามฟาก', ['ไปกลับวันละสิบสองเที่ยว ผมจำแม่น้ำได้ดีกว่าหน้าคน', 'ถ้าได้ยินเสียงไม้กระทบน้ำสองที แปลว่าผมใกล้ถึงแล้ว']]]
  };
  const BASE = { food: 2.5, potion: 18, inn: 12 };
  /* local price of a good: cheap −25 % · dear +35 % · then your standing with the ruler (−5 % a step) */
  /* v97.54 · T6 phase 2: prices move week to week (seeded by town, good and week: ×0.8…×1.25) — the market news says where */
  const week = () => { try { return Math.floor(((root.WorldState?.game?.()?.day) || 1) / 7) } catch (e) { return 0 } };
  /* v98.489 · the story's world (war / after-ending) moves prices too — js/story-world.js */
  const storyMult = (id, good) => { try { return root.StoryWorld ? root.StoryWorld.mult(id, good) : 1 } catch (e) { return 1 } };
  function swing(id, good, w = week()) { return swing0(id, good, w) * (good === 'inn' ? 1 : storyMult(id, good)) }
  function swing0(id, good, w = week()) { if (good === 'inn') return 1; let h = 0; for (const c of id + ':' + good + ':' + w) h = Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0; h ^= h >>> 13; return .8 + ((h >>> 0) % 1000) / 1000 * .45 }
  function news(id) { const T = SETTLEMENTS[id]; if (!T) return ''; let best = null; for (const k of Object.keys(TRADE)) { const v = swing(id, k); if (!best || Math.abs(v - 1) > Math.abs(best[1] - 1)) best = [k, v] } return best && Math.abs(best[1] - 1) > .12 ? (best[1] > 1 ? '📈 ' + GOODS[best[0]] + 'ขาดตลาดที่' + T.name + ' ราคาสูงขึ้น' : '📉 ' + GOODS[best[0]] + 'ล้นตลาดที่' + T.name + ' ราคาตก') + ' (สัปดาห์นี้)' : '' }
  /* ---------- v97.56 · T8 governance lite: each settlement runs one policy for a month (seeded), or the one you petitioned for ----------
     tax_high prices ×1.1 · tax_low ×0.95 · trade sell ×1.1 and buy ×0.97 · safety thieves caught more (law) and fewer ambushes on the way in · festival inn half price.
     Petition (standing "นับถือ" 50+ with the ruler, 80 💰): choose next month's policy — stored in the game save (village.policy[id]). */
  const POLICIES = {
    tax_high: { name: 'ขึ้นภาษี', icon: '💰', text: 'ราคาของทุกอย่าง +10%' },
    tax_low: { name: 'ลดภาษี', icon: '🪙', text: 'ราคาของทุกอย่าง −5%' },
    trade: { name: 'ส่งเสริมการค้า', icon: '⚖', text: 'ขายสินค้าได้ราคาดีขึ้น 10% · ซื้อถูกลง 3%' },
    safety: { name: 'เข้มงวดความปลอดภัย', icon: '🛡', text: 'ลักของถูกจับง่ายขึ้น · โจรซุ่มแถวนี้น้อยลง' },
    festival: { name: 'เทศกาลประจำเมือง', icon: '🎉', text: 'โรงเตี๊ยมลดครึ่งราคา · ผู้คนคึกคัก' }
  };
  const month = () => { try { return Math.floor(((root.WorldState?.game?.()?.day) || 1) / 28) } catch (e) { return 0 } };
  function policy(id) {
    let o = null; try { o = root.WorldState?.game?.()?.village?.policy?.[id] } catch (e) { }
    if (o && o.month === month()) return o.id;
    const keys = Object.keys(POLICIES); let h = month() * 2654435761 >>> 0; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 2246822507) >>> 0; return keys[h % keys.length];
  }
  /* v97.68 · T8 phase 2: a seat on Fernvale's council (standing 60 with the village and 3 village projects built).
     A councillor sets Fernvale's policy free of charge and takes a weekly share of the village chest — the policy decides how much,
     and how the villagers feel about it (high tax pays most but costs standing). Stored in the game save: village.council. */
  const COUNCIL_PAY = { tax_high: 45, tax_low: 10, trade: 30, safety: 20, festival: 15 };
  const COUNCIL_REP = { tax_high: -3, tax_low: 3, trade: 1, safety: 1, festival: 3 };
  const gm = () => { try { return root.WorldState?.game?.() } catch (e) { return null } };
  const councillor = () => !!gm()?.village?.council;
  function councilWhy() {
    const g = gm(), F = root.Factions, VP = root.VillageProjects; if (!g) return 'ยังไม่ได้เริ่มเกม'; if (g.village.council) return 'เป็นสมาชิกสภาอยู่แล้ว';
    const rep = F?.rep('village') || 0; if (rep < 60) return 'ต้องมีชื่อเสียงกับหมู่บ้านเฟิร์นเวล 60 (ตอนนี้ ' + rep + ')';
    const built = VP ? Object.keys(VP.PROJECTS).filter(k => VP.has(k)).length : 0; if (built < 3) return 'ต้องช่วยสร้างโครงการพัฒนาหมู่บ้าน 3 อย่าง (ตอนนี้ ' + built + ')';
    return '';
  }
  function joinCouncil() { if (councilWhy()) return false; const g = gm(); g.village.council = { since: g.day || 1, week: g.day || 1 }; try { root.WorldState.commit?.() } catch (e) { } return true }
  function councilSettle() {
    const g = gm(), c = g?.village?.council, out = []; if (!c) return out;
    while ((g.day || 1) - c.week >= 7) { const p = policy('fernvale'); g.village.coins = (g.village.coins || 0) + COUNCIL_PAY[p]; root.Factions?.add('village', COUNCIL_REP[p], 'นโยบาย' + POLICIES[p].name + 'ของสภา'); out.push(`🪑 ส่วนแบ่งจากสภาหมู่บ้าน +${COUNCIL_PAY[p]} 💰 · ชาวบ้าน${COUNCIL_REP[p] < 0 ? 'บ่นเรื่อง' : 'ชอบ'}${POLICIES[p].name}`); c.week += 7 }
    if (out.length) try { root.WorldState.commit?.() } catch (e) { } return out;
  }
  function petition(id, pol) {
    const T = SETTLEMENTS[id], F = root.Factions, g = root.WorldState?.game?.(); if (!T || !POLICIES[pol] || !g) return 'ไม่มีนโยบายนี้';
    if (id === 'fernvale' && g.village.council) { (g.village.policy ||= {})[id] = { id: pol, month: month() }; try { root.WorldState.commit?.() } catch (e) { } return '' }   /* the council decides */
    if ((F?.rep(T.ruler) || 0) < 50) return 'ต้องมีชื่อเสียง "นับถือ" (50) กับ' + (F?.FACTIONS[T.ruler]?.name || T.ruler);
    if ((g.village.coins || 0) < 80) return 'ค่าธรรมเนียมยื่นคำร้อง 80 💰';
    g.village.coins -= 80; (g.village.policy ||= {})[id] = { id: pol, month: month() }; try { root.WorldState.commit?.() } catch (e) { } return '';
  }
  function petitionPanel(id) {
    return new Promise(res => {
      const T = SETTLEMENTS[id]; if (!T) return res(); document.getElementById('stPet')?.remove(); const d = document.createElement('div'); d.id = 'stPet';
      d.style.cssText = 'position:fixed;inset:0;z-index:2150;display:grid;place-items:center;background:#05080dcc;font-family:VillageThai,"Noto Sans Thai",system-ui,sans-serif';
      const draw = msg => {
      const cur = policy(id), F = root.Factions, rep = F?.rep(T.ruler) || 0, home = id === 'fernvale', seat = home && councillor(), cw = home && !seat ? councilWhy() : '';
      const share = k => seat ? ` <small>· ส่วนแบ่ง ${COUNCIL_PAY[k]} 💰/สัปดาห์ · ชาวบ้าน ${COUNCIL_REP[k] > 0 ? '+' : ''}${COUNCIL_REP[k]}</small>` : '';
      d.innerHTML = `<div style="width:min(580px,94vw);max-height:92vh;overflow:auto;padding:16px 18px;border-radius:16px;background:linear-gradient(#f3e6c6,#e2cfa2);color:#3a2a14;box-shadow:0 24px 60px #000c">
        <button data-x style="float:right;background:none;border:0;font-size:20px;cursor:pointer">✕</button><h2 style="margin:0 0 4px;font:800 21px AgThai,Georgia,'Noto Sans Thai',serif">${seat ? '🪑 สภาหมู่บ้านเฟิร์นเวล' : '📜 ยื่นคำร้องต่อ' + T.leader}</h2>
        <p style="margin:0 0 8px;font-size:13px;color:#6a5030">${seat ? 'คุณเป็นสมาชิกสภา · เลือกนโยบายของเดือนนี้ได้ฟรี · ได้ส่วนแบ่งทุกสัปดาห์ตามนโยบาย' : `เลือกนโยบายของ${T.name}ไปจนจบเดือนนี้ · ต้องมีชื่อเสียง "นับถือ" (50) กับ${F?.FACTIONS[T.ruler]?.name || T.ruler} (ตอนนี้ ${rep}) · ค่าธรรมเนียม 80 💰`}</p><p class="msg" style="font-size:13px;margin:4px 0">${msg || ''}</p>
        ${Object.entries(POLICIES).map(([k, P]) => `<button data-p="${k}" ${k === cur ? 'disabled' : ''} style="display:block;width:100%;text-align:left;margin:4px 0;padding:8px 10px;border-radius:9px;border:1px solid #7a4b06;background:${k === cur ? '#d8c8a0' : 'linear-gradient(#f0c560,#c9902e)'};color:#2a1a06;font:600 13px inherit;font-family:inherit;cursor:pointer">${P.icon} <b>${P.name}</b> — ${P.text}${k === cur ? ' (ตอนนี้)' : ''}${share(k)}</button>`).join('')}
        ${home && !seat ? `<div style="margin-top:10px;padding:9px 10px;border-radius:10px;background:#fff8;font-size:13px"><b>🪑 เข้าสภาหมู่บ้าน</b> — ตั้งนโยบายเฟิร์นเวลได้เองฟรี และได้ส่วนแบ่งรายสัปดาห์ · ต้องมีชื่อเสียงกับหมู่บ้าน 60 และช่วยสร้างโครงการพัฒนาหมู่บ้าน 3 อย่าง<br><button data-join ${cw ? 'disabled' : ''} style="margin-top:6px;padding:6px 11px;border-radius:8px;border:1px solid #7a4b06;background:linear-gradient(#f0c560,#c9902e);font:600 13px inherit;font-family:inherit;cursor:pointer;${cw ? 'opacity:.45' : ''}">🪑 ขอเข้าสภา</button> <small style="color:${cw ? '#a0442a' : '#3a7a2a'}">${cw || '✔ คุณสมบัติครบ'}</small></div>` : ''}</div>`;
      };
      draw(id === 'fernvale' ? councilSettle().join('<br>') : ''); document.body.append(d);
      d.onclick = e => { if (e.target === d || e.target.closest('[data-x]')) { d.remove(); return res() } if (e.target.closest('[data-join]')) { if (joinCouncil()) { root.Factions?.add('village', 2, 'ได้รับเลือกเข้าสภาหมู่บ้าน'); draw('🪑 ยินดีด้วย คุณได้เป็นสมาชิกสภาหมู่บ้านเฟิร์นเวลแล้ว') } return } const b = e.target.closest('[data-p]'); if (!b || b.disabled) return; const w = petition(id, b.dataset.p); if (w) d.querySelector('.msg').textContent = '✖ ' + w; else { d.remove(); res(b.dataset.p) } };
    });
  }
  const polMult = (id, good) => { const p = policy(id); return p === 'tax_high' ? 1.1 : p === 'tax_low' ? .95 : p === 'trade' ? .97 : p === 'festival' && good === 'inn' ? .5 : 1 };
  function price(id, good, base) {
    const T = SETTLEMENTS[id]; if (!T) return base; const F = root.Factions;
    const local = T.cheap.includes(good) ? .75 : T.dear.includes(good) ? 1.35 : 1;
    return Math.max(1, Math.round(base * local * swing(id, good) * polMult(id, good) * (F ? F.priceMult(T.ruler) : 1) * (T.capital ? 1 - .03 * (root.Offices?.perk?.(wsave(), 'royal') || 0) : 1)));
  }
  const wsave = () => { try { return root.WorldState?.world?.() } catch (e) { return null } };   /* v97.72 · the royal guard's discount reads the world save */
  const info = id => { const T = SETTLEMENTS[id]; return T && { ...T, id, sizeInfo: SIZE[T.size] } };
  function card(id) {
    const T = info(id); if (!T) return ''; const F = root.Factions, R = F?.FACTIONS[T.ruler], tier = F?.tier(T.ruler);
    const g = list => list.map(k => GOODS[k] || k).join(' · ');
    return `<div style="font-size:12.5px;line-height:1.7;margin:6px 0;padding:8px 10px;border-radius:10px;background:#0001">🏛 <b>${T.sizeInfo.name}</b> · ปกครองโดย ${T.neighbour ? '🏳 ' + T.leader : (R ? R.icon + ' ' + R.name : T.ruler) + ' (' + T.leader + ')'}${tier ? ` · ชื่อเสียงของคุณ: <b style="color:${tier[2]}">${tier[1]}</b>` : ''}<br>🛡 ${T.sizeInfo.defence} · ⬇ ของถูก: ${g(T.cheap)} · ⬆ ของแพง: ${g(T.dear)}<br>📜 นโยบายเดือนนี้: ${POLICIES[policy(id)].icon} <b>${POLICIES[policy(id)].name}</b> — ${POLICIES[policy(id)].text}<br>🏠 เช่าที่ในเมือง ${T.land} 💰/สัปดาห์ · นอกเมืองจับจองฟรีแต่เสี่ยงโดนบุก</div>`;
  }
  /* ---------- v97.44 · T6 lite: trade goods between towns ----------
     Buy where a good is made (cheap), sell where it is brought in (dear). Selling pays 80 % of the local price. Cargo lives in the world
     save (S.cargo) and is limited by the wagon (CARGO_MAX). A trade of 5+ units raises standing with the merchants. */
  const TRADE = { fish: 6, salt: 8, cloth: 10, iron: 6, fur: 12, ore: 7, herbs: 5, wood: 4, dye: 14, crystal: 20, wine: 11 };   /* v97.72 · dye, crystal, wine */
  const CARGO_MAX = 12, WAGON = [[150, 'เกวียนสองล้อ', 20], [300, 'เกวียนใหญ่ลากด้วยวัว', 30]], ESCORT = { cost: 30, days: 3 };
  const cargoMax = S => (S.wagon ? WAGON[S.wagon - 1][2] : CARGO_MAX) + 5 * (root.Offices?.perk?.(S, 'harbor') || 0) + (root.Progression?.craft?.('cargo') || 0);   /* v97.68 · harbour office */
  function wagonUp(S) { const w = WAGON[S.wagon || 0]; if (!w || (S.gold || 0) < w[0]) return false; S.gold -= w[0]; S.wagon = (S.wagon || 0) + 1; return true }
  const escorted = S => (S.escortUntil || 0) >= (root.WorldState?.game?.()?.day || 1) || (root.Offices?.perk?.(S, 'garrison') || 0) >= 4;   /* v97.68 · a vice-general's soldiers ride along */
  const escortCost = () => Math.round(ESCORT.cost * (1 - (root.Progression?.craft?.('guard') || 0)));
  function hireEscort(S) { const c = escortCost(); if ((S.gold || 0) < c) return false; S.gold -= c; S.escortUntil = (root.WorldState?.game?.()?.day || 1) + ESCORT.days - 1; return true }
  /* T6 phase 2: losing a fight (or fleeing) on the road costs part of the cargo — little when escorted */
  function loseCargo(S, share) { const out = []; share *= 1 - (root.Progression?.craft?.('keep') || 0); for (const k of Object.keys(S.cargo || {})) { const n = Math.ceil(S.cargo[k] * share); if (!n) continue; S.cargo[k] -= n; if (S.cargo[k] <= 0) delete S.cargo[k]; out.push(GOODS[k] + ' ' + n) } return out }
  const sideOre = (id, k, p) => { try { return root.SideQuests?.orePrice?.(root.WorldState?.game?.(), id, k, p) ?? p } catch (e) { return p } };   /* v98.1634 · Bodil's short road (js/side-quests.js) */
  const buyPrice = (id, k) => sideOre(id, k, price(id, k, TRADE[k]));
  /* v98.1808 · a Rogue sells dearer (Progression.craft), but never so dear that buying and selling in the same town pays */
  const sellPrice = (id, k) => { const p = sideOre(id, k, sellPrice0(id, k)), up = (root.Progression?.craft?.('sell') || 0); return up ? Math.max(p, Math.min(Math.round(p * (1 + up)), buyPrice(id, k) - 1)) : p }, sellPrice0 = (id, k) => { const T = SETTLEMENTS[id]; if (!T) return 0; const local = T.cheap.includes(k) ? .75 : T.dear.includes(k) ? 1.35 : 1; return Math.max(1, Math.floor(TRADE[k] * local * swing(id, k) * (policy(id) === 'trade' ? 1.1 : 1) * (1 + .05 * (root.Offices?.perk?.((() => { try { return root.WorldState?.world?.() } catch (e) { return null } })(), 'eye') || 0)) * .8)) };
  const load = S => Object.values(S.cargo || {}).reduce((a, n) => a + n, 0);
  function trade(id, S, k, n) {   /* n > 0 buy, n < 0 sell · returns the gold moved or 0 */
    S.cargo ||= {}; if (!TRADE[k] || !SETTLEMENTS[id]) return 0;
    if (n > 0) { n = Math.min(n, cargoMax(S) - load(S), Math.floor((S.gold || 0) / buyPrice(id, k))); if (n <= 0) return 0; const c = n * buyPrice(id, k); S.gold -= c; S.cargo[k] = (S.cargo[k] || 0) + n; if (n >= 5) root.Factions?.add('merchants', 1, 'ซื้อ' + GOODS[k] + 'ที่' + SETTLEMENTS[id].name); return -c }
    n = Math.min(-n, S.cargo[k] || 0); if (n <= 0) return 0; const g = n * sellPrice(id, k); S.gold += g; S.traded = (S.traded || 0) + n; S.cargo[k] -= n; if (!S.cargo[k]) delete S.cargo[k]; if (n >= 5) root.Factions?.add('merchants', 1, 'ขาย' + GOODS[k] + 'ที่' + SETTLEMENTS[id].name); return g;
  }
  /* the market panel (one overlay, used by the world map's towns and Fernvale's market) — resolves when closed */
  function tradePanel(id, S, onChange) {
    return new Promise(res => {
      const T = SETTLEMENTS[id]; if (!T) return res(); document.getElementById('stTrade')?.remove();
      const d = document.createElement('div'); d.id = 'stTrade';
      d.style.cssText = 'position:fixed;inset:0;z-index:2100;display:grid;place-items:center;background:#05080dcc;font-family:VillageThai,"Noto Sans Thai",system-ui,sans-serif';
      const draw = () => {
        const rows = Object.keys(TRADE).map(k => { const have = S.cargo?.[k] || 0, tag = T.cheap.includes(k) ? '<span style="color:#3a7a2a">⬇ ถูก</span>' : T.dear.includes(k) ? '<span style="color:#a0442a">⬆ แพง</span>' : '';
          return `<tr><td>${GOODS[k]} ${tag}</td><td style="text-align:right">${buyPrice(id, k)}</td><td style="text-align:right">${sellPrice(id, k)}</td><td style="text-align:center">${have}</td>
            <td><button data-k="${k}" data-n="1">ซื้อ 1</button><button data-k="${k}" data-n="5">ซื้อ 5</button><button data-k="${k}" data-n="-1" ${have ? '' : 'disabled'}>ขาย 1</button><button data-k="${k}" data-n="-99" ${have ? '' : 'disabled'}>ขายหมด</button></td></tr>` }).join('');
        d.innerHTML = `<div style="width:min(760px,96vw);max-height:92vh;overflow:auto;padding:16px 18px;border-radius:16px;background:linear-gradient(#f3e6c6,#e2cfa2);color:#3a2a14;box-shadow:0 24px 60px #000c">
          <button data-x style="float:right;background:none;border:0;font-size:20px;cursor:pointer">✕</button><h2 style="margin:0 0 4px;font:800 22px AgThai,Georgia,'Noto Sans Thai',serif"><img src="assets/icons/menu/trade.webp" alt="" style="width:30px;height:30px;vertical-align:middle;margin-right:6px">ตลาดสินค้า · ${T.name}</h2>
          <p style="margin:0 0 10px;font-size:13px;color:#6a5030">ซื้อของที่เมืองนี้ผลิตเอง แล้วไปขายเมืองที่ขาดแคลน · ขายได้ 80% ของราคาท้องถิ่น · 💰 ${S.gold} · เกวียน ${load(S)}/${cargoMax(S)}${escorted(S) ? ' · 🛡 มีคนคุ้มกันถึงวันที่ ' + S.escortUntil : ''}</p>${news(id) ? `<p style="margin:0 0 8px;font-size:13px;color:#7a3a10">${news(id)}</p>` : ''}
          ${(n => n && `<p style="margin:0 0 8px;font-size:13px;color:#3a5a2a">${n}</p>`)(root.Progression?.craftNote?.('sell', 'cargo', 'keep', 'guard') || '')}<div style="margin:0 0 8px">${WAGON[S.wagon || 0] ? `<button data-w style="margin:2px;padding:5px 10px;border-radius:8px;border:1px solid #7a4b06;background:#e8d29a;font:600 12.5px inherit;font-family:inherit;cursor:pointer">🛒 ซื้อ${WAGON[S.wagon || 0][1]} (จุ ${WAGON[S.wagon || 0][2]}) ${WAGON[S.wagon || 0][0]}💰</button>` : ''}<button data-e style="margin:2px;padding:5px 10px;border-radius:8px;border:1px solid #7a4b06;background:#e8d29a;font:600 12.5px inherit;font-family:inherit;cursor:pointer">🛡 จ้างคุ้มกัน ${ESCORT.days} วัน ${escortCost()}💰</button></div>
          <table style="width:100%;border-collapse:collapse;font-size:13.5px"><tr style="text-align:left;color:#7a6040"><th>สินค้า</th><th style="text-align:right">ซื้อ</th><th style="text-align:right">ขาย</th><th>มี</th><th></th></tr>${rows}</table></div>`;
        d.querySelectorAll('button[data-k]').forEach(b => { b.style.cssText = 'margin:2px;padding:4px 8px;border-radius:7px;border:1px solid #7a4b06;background:linear-gradient(#f0c560,#c9902e);color:#2a1a06;font:600 12px inherit;font-family:inherit;cursor:pointer'; if (b.disabled) b.style.opacity = .45 });
      };
      draw(); d.dataset.keyOwner = 1; document.body.append(d);   /* v98.1429 · the village / place walk keys stop while it is up (joyBusy) */
      const close = () => { removeEventListener('keydown', key, true); d.remove(); res() }, key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() } };
      addEventListener('keydown', key, true);
      d.onclick = e => { if (e.target === d || e.target.closest('[data-x]')) return close(); if (e.target.closest('[data-w]')) { if (wagonUp(S)) { onChange?.(0); draw() } return } if (e.target.closest('[data-e]')) { if (hireEscort(S)) { onChange?.(0); draw() } return } const b = e.target.closest('button[data-k]'); if (!b || b.disabled) return; const g = trade(id, S, b.dataset.k, +b.dataset.n); if (g) { onChange?.(g); draw() } };
    });
  }
  /* v98.1291 · MAIN-STORY-CANON §M: the polities of Nor'Chorthal (role names — the official names are not set yet) */
  const REALMS = { aldren: 'ราชอาณาจักรทาลชอร์', frostmere: 'ราชอาณาจักรนูเลท', westPlains: 'รัฐโนลูท', lakeState: 'รัฐเนียร์ทาล', riverConf: 'สมาพันธ์อูราทาล', saltHaven: 'นครรัฐการค้าฟาลเฟรน', autonomous: 'เขตปกครองตนเองเท็กเซีย' };
  const realmOf = id => REALMS[SETTLEMENTS[id]?.realm] || '';
  root.Settlements = { LOCAL_ID, localId, localIds, REALMS, realmOf, LOCALS, POLICIES, policy, petition, petitionPanel, COUNCIL_PAY, COUNCIL_REP, councillor, councilWhy, joinCouncil, councilSettle, SIZE, GOODS, SETTLEMENTS, BASE, price, info, card, TRADE, CARGO_MAX, WAGON, ESCORT, escortCost, cargoMax, wagonUp, escorted, hireEscort, loseCargo, swing, news, buyPrice, sellPrice, load, trade, tradePanel };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Settlements;
})(typeof window !== 'undefined' ? window : globalThis);
