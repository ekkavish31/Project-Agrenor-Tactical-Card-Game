/* v94.06 · F2 ความก้าวหน้าและอุปกรณ์ — shared by index.html (the game) and world-map.html / battle-field.html (iframes).
   v95.00 · balance pass: the hero's growth now counts in card battles (js/flat-battle.js reads power / spell / crit / armor / stMax).
   • Hero level (s.village.character.level/xp, need = 60 + 40 × level → Lv2 100, Lv5 ≈ 600 total, Lv10 2,340 total):
     each level gives HP max +4 (s.maxHp), stamina max +5 (s.maxStamina), +2 stat points. Cards unlock at set levels
     (LEVEL_CARDS — the height cards come first) — queued in s.village.levelUnlocks and revealed through StarterKit.unlock.
   • Stats count in battle as well as at the forge: กำลัง +1 damage on weapon cards · ความรู้ +1 on element cards ·
     ความประณีต +2 % critical · ความอึด +4 battle stamina. Level: +1 weapon damage every 2 levels, armour +1 every 3 levels.
   • Companions (s.village.party[i].level/xp, need = level × 80): HP max +4 and ATK +1 per level.
   • Gear stars ★1–★3: from craft quality (q3+ ★2, q5 ★3) or the recipe's own tier (zone recipes need zone drops).
     Weapon bonus on weapon cards = kind base + (quality − 1) + (★ − 1) × 2.
   • Battle XP (world map): 15 + danger × 25, elite +20, boss 80, +3 per kill; companions who fought get 80%.
   Pure functions on the save object → tests in tools/test-progression.cjs. */
(function (root) {
  'use strict';
  const BASE_HP = 60, HP_PER = 4, BASE_ST = 100, ST_PER = 5, BASE_ATK = 12, BASE_DEF = 3, ALLY_HP_PER = 4;
  const LEVEL_CARDS = {
    2: [{ group: 'combat', id: 'climb', n: 1 }],
    3: [{ group: 'combat', id: 'rockfall', n: 1 }],
    4: [{ group: 'combat', id: 'perch', n: 1 }, { group: 'combat', id: 'evade', n: 1 }],
    5: [{ group: 'combat', id: 'aimed', n: 1 }],
    6: [{ group: 'combat', id: 'whirl', n: 1 }, { group: 'combat', id: 'firstAid', n: 1 }],
    7: [{ group: 'combat', id: 'dive', n: 1 }],
    8: [{ group: 'combat', id: 'backstab', n: 1 }],
    9: [{ group: 'combat', id: 'tide', n: 1 }],
    10: [{ group: 'combat', id: 'twin', n: 1 }, { group: 'combat', id: 'wall', n: 1 }],
    /* v98.1645 · the deep mine starts at Lv.11 and the climax is at Lv.12–14 */
    11: [{ group: 'combat', id: 'whirlpool', n: 1 }],
    12: [{ group: 'combat', id: 'rootLine', n: 1 }],
    13: [{ group: 'combat', id: 'shadowPierce', n: 1 }],
    14: [{ group: 'combat', id: 'iceRam', n: 1 }]
  };
  /* weapon base ATK by kind (the father's knife is the weakest) */
  const KIND_ATK = { knife: 0, hammer: 1, sword: 2, axe: 2, spear: 2, rapier: 1, bow: 1, staff: 1, tome: 1 };
  /* zone recipes: added to the forge's RECIPES by the game page; `goods` are bag items (world-map drops) */
  const ZONE_RECIPES = {
    fangBlade: { art: 1, name: 'ดาบเขี้ยวหมาป่า', kind: 'sword', level: 2, cost: { iron: 2, coal: 1, wood: 1 }, goods: { wolfFang: 2 }, sell: 70, xp: 30, star: 2, zone: 'ป่า · ทุ่งหญ้า (หมาป่า)' },
    crystalHammer: { art: 1, name: 'ค้อนผลึกแร่', kind: 'hammer', level: 3, cost: { iron: 3, coal: 2 }, goods: { crystalShard: 2 }, sell: 95, xp: 40, star: 2, zone: 'เนินเขา · บึง (โคโบลด์ สไลม์ โกเล็ม)' },
    /* v98.66 · chaos weapons: they need several chaos items from EVOLVED monsters (js/chaos.js) */
    chaosFang: { art: 1, chaos: 'dark', name: 'เขี้ยวโกลาหล', kind: 'sword', level: 3, cost: { iron: 3, coal: 2 }, goods: { chaosShardDark: 4, wolfFang: 2 }, sell: 190, xp: 70, star: 3, zone: 'ได้จากมอนวิวัฒน์สายราตรี (หมาป่าเงา)' },
    chaosMaul: { art: 1, chaos: 'earth', name: 'ค้อนแก่นโกลาหล', kind: 'hammer', level: 4, cost: { iron: 4, coal: 3 }, goods: { chaosCoreEarth: 2, chaosShardEarth: 3, crystalShard: 2 }, sell: 260, xp: 90, star: 3, zone: 'ได้จากมอนวิวัฒน์สายผืนดิน (โกเล็ม)' },
    rimeChaosBlade: { art: 1, chaos: 'ice', name: 'ดาบน้ำค้างโกลาหล', kind: 'sword', level: 4, cost: { iron: 3, coal: 2, wood: 1 }, goods: { chaosCoreIce: 2, chaosShardIce: 3, frostFur: 1 }, sell: 250, xp: 90, star: 3, zone: 'ได้จากมอนวิวัฒน์สายน้ำแข็ง (เยติ)' },
    /* v98.1426 · เกราะเฟส 1 (TODO §60 U5 · docs/PROPOSAL-EQUIPMENT-SLOTS-TH.md) — ช่องเดียว g.equippedArmor · armor/ahp = ค่าที่ให้ · ไม่เข้าออร์เดอร์รายวัน (kind 'armor') */
    clothVest: { name: 'เสื้อบุผ้าช่างฝึก', kind: 'armor', armor: 1, ahp: 0, level: 1, cost: { iron: 1, wood: 2 }, sell: 30, xp: 15, zone: 'ช่างตี (เริ่มต้น)' },
    wolfJerkin: { name: 'เสื้อหนังหมาป่า', kind: 'armor', armor: 1, ahp: 6, level: 2, cost: { iron: 1, wood: 1 }, goods: { wolfFang: 2 }, sell: 55, xp: 25, zone: 'ป่า · ทุ่งหญ้า (หมาป่า)' },
    chainMail: { name: 'เกราะโซ่ช่างตี', kind: 'armor', armor: 2, ahp: 0, level: 2, cost: { iron: 4, coal: 2 }, sell: 70, xp: 30, zone: 'ช่างตี' },
    scorpionScale: { name: 'เกราะเกล็ดแมงป่องหิน', kind: 'armor', armor: 2, ahp: 8, level: 3, cost: { iron: 2, coal: 1 }, goods: { scorpionTail: 3, rockBit: 2 }, sell: 100, xp: 40, zone: 'แมงป่องหิน · เศษหิน' },
    snowCloak: { name: 'เสื้อคลุมขนหิมะ', kind: 'armor', armor: 1, ahp: 14, level: 3, cost: { wood: 1 }, goods: { frostFur: 3, owlFeather: 2 }, sell: 90, xp: 35, zone: 'ทุ่งหิมะ' },
    crystalMail: { name: 'เกราะผลึกแร่', kind: 'armor', armor: 3, ahp: 0, level: 3, cost: { iron: 3, coal: 2 }, goods: { crystalShard: 3 }, sell: 130, xp: 45, zone: 'เนินเขา · บึง' },
    frostPlate: { name: 'เกราะน้ำค้างแข็งหนา', kind: 'armor', armor: 3, ahp: 10, level: 4, cost: { iron: 3, coal: 2 }, goods: { iceCore: 1, frostFur: 2, pearl: 1 }, sell: 170, xp: 60, zone: 'ทุ่งหิมะ + หาดทราย' },
    /* v98.1428 · เฟส 2 เครื่องประดับ (ร่าง AI · ผู้สร้างอนุมัติแล้ว 5 ธ.ค. 2026 (v98.1432) · docs/PROPOSAL-EQUIPMENT-SLOTS-TH.md) — ช่องเดียว g.equippedTrinket · ไม่มีธาตุ · ไม่เข้าออร์เดอร์รายวัน (kind 'trinket')
       ค่า: tpow = การ์ดอาวุธ +N · tcrit = คริติคอล · tst = แรงในสนามรบ · ahp = HP · armor = เกราะ */
    fangCharm: { name: 'จี้เขี้ยวหมาป่า', kind: 'trinket', tpow: 1, level: 1, cost: { iron: 1 }, goods: { wolfFang: 3 }, sell: 40, xp: 15, zone: 'ป่า · ทุ่งหญ้า (หมาป่า)' },
    owlPin: { name: 'เข็มกลัดขนนกเค้า', kind: 'trinket', tcrit: .04, level: 2, cost: { iron: 1 }, goods: { owlFeather: 3 }, sell: 50, xp: 20, zone: 'ทุ่งหิมะ (นกเค้า)' },
    silkCord: { name: 'สายรัดใยแมงมุม', kind: 'trinket', tst: 8, level: 2, cost: { wood: 1 }, goods: { spiderSilk: 4 }, sell: 45, xp: 20, zone: 'ป่าลึก (แมงมุม)' },
    pearlBand: { name: 'กำไลไข่มุก', kind: 'trinket', ahp: 8, level: 3, cost: { iron: 1, coal: 1 }, goods: { pearl: 2 }, sell: 85, xp: 35, zone: 'หาดทราย' },
    glowChain: { name: 'สร้อยผลึกเรืองแสง', kind: 'trinket', armor: 1, tst: 4, level: 3, cost: { iron: 2, coal: 1 }, goods: { glowCrystal: 2, crystalShard: 1 }, sell: 95, xp: 40, zone: 'เนินเขา · บึง' },
    /* v98.1645 · zone weapons for the seven kinds that only had a basic one (values: proposal doc, Arze 25 Dec 2026 "ตามที่เสนอเลย x2").
       A weapon may carry: ahp HP · armor · tcrit critical · tst battle stamina · tspell element cards · art: own picture assets/weapons/<key>.webp once it exists (js/weapons.js) */
    tuskAxe: { name: 'ขวานงาหมูป่า', kind: 'axe', art: 1, ahp: 6, level: 3, cost: { iron: 3, coal: 2 }, goods: { boarTusk: 2 }, sell: 95, xp: 40, star: 2, zone: 'ทุ่งหญ้า (หมูป่า)' },
    shellSpear: { name: 'หอกปล้องตะขาบ', kind: 'spear', art: 1, tst: 6, level: 3, cost: { iron: 2, wood: 2 }, goods: { centipedeShell: 2 }, sell: 95, xp: 40, star: 2, zone: 'หาดทราย (ตะขาบทราย)' },
    stingRapier: { name: 'เรเพียร์เหล็กไน', kind: 'rapier', art: 1, tcrit: .04, level: 3, cost: { iron: 3, coal: 2 }, goods: { scorpionTail: 2, quill: 2 }, sell: 110, xp: 40, star: 2, zone: 'แมงป่องหิน · เม่นหนาม' },
    antlerBow: { name: 'ธนูเขากวางหิมะ', kind: 'bow', art: 1, tcrit: .03, level: 3, cost: { wood: 2 }, goods: { antlerIce: 1, spiderSilk: 2 }, sell: 100, xp: 40, star: 2, zone: 'ทุ่งหิมะ (กวางน้ำแข็ง) · ป่าลึก (แมงมุม)' },
    wispStaff: { name: 'ไม้เท้าเถ้าพราย', kind: 'staff', art: 1, tspell: 2, level: 3, cost: { wood: 3, coal: 1 }, goods: { wispAsh: 3 }, sell: 95, xp: 40, star: 2, zone: 'บึง (ดวงไฟพราย)' },
    crocTome: { name: 'ตำราปกหนังจระเข้', kind: 'tome', art: 1, tspell: 1, armor: 1, level: 3, cost: { wood: 2, iron: 1 }, goods: { crocHide: 1, batWing: 2 }, sell: 95, xp: 40, star: 2, zone: 'บึง (จระเข้) · เหมือง (ค้างคาว)' },
    boneKnife: { name: 'มีดกระดูกราตรี', kind: 'knife', art: 1, tcrit: .05, level: 3, cost: { iron: 2, coal: 1 }, goods: { boneCharm: 2, batWing: 2 }, sell: 90, xp: 40, star: 2, zone: 'หมาป่าเงา · ค้างคาว' },
    hornAxe: { name: 'ขวานเขาหิมะถล่ม', kind: 'axe', art: 1, ahp: 10, level: 4, cost: { iron: 4, coal: 2 }, goods: { yetiHorn: 1, frostFur: 1 }, sell: 170, xp: 55, star: 3, zone: 'ทุ่งหิมะ (เยติ)' },
    clawSpear: { name: 'หอกก้ามปูยักษ์', kind: 'spear', art: 1, armor: 1, tst: 4, level: 4, cost: { iron: 3, wood: 2 }, goods: { crabClaw: 3, pearl: 1 }, sell: 165, xp: 55, star: 3, zone: 'หาดทราย (ปูทราย)' },
    fangRapier: { name: 'เรเพียร์เขี้ยวน้ำแข็ง', kind: 'rapier', art: 1, tcrit: .06, level: 4, cost: { iron: 3, coal: 2 }, goods: { frostFang: 2, iceCore: 1 }, sell: 175, xp: 55, star: 3, zone: 'ทุ่งหิมะ (จ่าฝูงน้ำแข็ง เยติ)' },
    owlBow: { name: 'ธนูปีกเค้าเงียบ', kind: 'bow', art: 1, tcrit: .05, level: 4, cost: { wood: 4, iron: 1 }, goods: { owlFeather: 3, spiderSilk: 2 }, sell: 165, xp: 55, star: 3, zone: 'ทุ่งหิมะ (นกเค้า) · ป่าลึก (แมงมุม)' },
    shardStaff: { name: 'ไม้เท้าผลึกพราย', kind: 'staff', art: 1, tspell: 3, level: 4, cost: { wood: 3, coal: 2 }, goods: { crystalShard: 3, wispAsh: 2 }, sell: 175, xp: 55, star: 3, zone: 'เนินเขา · บึง' },
    boneTome: { name: 'ตำราปกกระดูก', kind: 'tome', art: 1, tspell: 2, ahp: 6, level: 4, cost: { wood: 2, iron: 1 }, goods: { boneCharm: 2, leechSkin: 2 }, sell: 165, xp: 55, star: 3, zone: 'หมาป่าเงา · บึง (ปลิง)' },
    /* v98.1645 · armour and trinkets from drops that had no use */
    bearCoat: { name: 'เสื้อหนังหมี', kind: 'armor', armor: 1, ahp: 10, level: 2, cost: { iron: 1 }, goods: { bearPelt: 2 }, sell: 65, xp: 28, zone: 'ป่า (หมี)' },
    leechCoat: { name: 'เสื้อหนังปลิงกันน้ำ', kind: 'armor', armor: 1, ahp: 8, level: 2, cost: { wood: 1 }, goods: { leechSkin: 4 }, sell: 55, xp: 25, zone: 'บึง (ปลิง)' },
    crocMail: { name: 'เกราะหนังจระเข้', kind: 'armor', armor: 2, ahp: 10, level: 3, cost: { iron: 2 }, goods: { crocHide: 2 }, sell: 105, xp: 40, zone: 'บึง (จระเข้)' },
    quillVest: { name: 'เสื้อหนามเม่น', kind: 'armor', armor: 2, ahp: 8, level: 3, cost: { iron: 2 }, goods: { quill: 4, bearPelt: 1 }, sell: 105, xp: 40, zone: 'เม่นหนาม · หมี' },
    sporeCloak: { name: 'ผ้าคลุมสปอร์', kind: 'armor', armor: 1, ahp: 4, tspell: 1, level: 3, cost: { wood: 1 }, goods: { sporeCap: 4, spiderSilk: 2 }, sell: 95, xp: 38, zone: 'ป่าลึก (เห็ดพิษ แมงมุม)' },
    crabPlate: { name: 'เกราะกระดองปู', kind: 'armor', armor: 3, ahp: 8, level: 4, cost: { iron: 3, coal: 2 }, goods: { crabClaw: 3 }, sell: 160, xp: 55, zone: 'หาดทราย (ปูทราย)' },
    shellPlate: { name: 'เกราะปล้องตะขาบ', kind: 'armor', armor: 3, ahp: 5, tst: 5, level: 4, cost: { iron: 3, coal: 2 }, goods: { centipedeShell: 4 }, sell: 160, xp: 55, zone: 'หาดทราย (ตะขาบทราย)' },
    packPlate: { name: 'เกราะเขี้ยวจ่าฝูง', kind: 'armor', armor: 4, ahp: 8, level: 5, cost: { iron: 4, coal: 3 }, goods: { frostFang: 3, yetiHorn: 1, iceCore: 1 }, sell: 230, xp: 75, zone: 'ทุ่งหิมะ (จ่าฝูงน้ำแข็ง เยติ)' },
    pebbleRing: { name: 'แหวนหินกลม', kind: 'trinket', armor: 1, level: 1, cost: { iron: 1 }, goods: { rockBit: 4 }, sell: 35, xp: 15, zone: 'เนินเขา (ลิงหิน)' },
    driftKnot: { name: 'เครื่องรางไม้ทะเล', kind: 'trinket', tst: 5, ahp: 3, level: 1, cost: { wood: 1 }, goods: { driftwood: 3 }, sell: 35, xp: 15, zone: 'หาดทราย' },
    lampCharm: { name: 'ตะเกียงโคโบลด์ซ่อม', kind: 'trinket', tspell: 1, level: 2, cost: { iron: 1 }, goods: { koboldLamp: 2 }, sell: 60, xp: 22, zone: 'ทุ่งหิมะ (โคโบลด์หิมะ)' },
    /* v98.1648 · gear from the bosses (js/boss-gear.js hands it over). reward:1 = never in the pattern book · story:'root' = shown once the old tree fell · tpow on a weapon = weapon cards +N */
    rootStaff: { story: 'root', name: 'ไม้เท้ารากเฒ่า', kind: 'staff', art: 1, tspell: 3, level: 3, cost: { wood: 3, coal: 1 }, goods: { oldHeart: 1 }, sell: 180, xp: 55, star: 3, zone: 'อุโมงค์เหมืองเก่า (เจ้าไม้เฒ่า)' },
    rootBow: { story: 'root', name: 'ธนูรากเฒ่า', kind: 'bow', art: 1, tcrit: .05, level: 3, cost: { wood: 3, iron: 1 }, goods: { oldHeart: 1 }, sell: 180, xp: 55, star: 3, zone: 'อุโมงค์เหมืองเก่า (เจ้าไม้เฒ่า)' },
    oldSprig: { reward: 1, name: 'กิ่งอ่อนเจ้าไม้เฒ่า', kind: 'trinket', ahp: 12, level: 99, cost: {}, sell: 90, xp: 0, zone: 'อุโมงค์เหมืองเก่า' },
    banditAxe: { reward: 1, name: 'ขวานหัวหน้าโจร', kind: 'axe', art: 1, tpow: 1, ahp: 6, level: 99, cost: {}, sell: 150, xp: 0, star: 3, zone: 'โรงสีเก่า' },
    millerVest: { reward: 1, name: 'เสื้อหนังช่างโม่', kind: 'armor', armor: 2, ahp: 10, level: 99, cost: {}, sell: 110, xp: 0, zone: 'โรงสีเก่า' },
    keeperMaul: { reward: 1, name: 'ค้อนข้อหินผู้เฝ้า', kind: 'hammer', art: 1, ahp: 12, level: 99, cost: {}, sell: 170, xp: 0, star: 3, zone: 'โถงใต้ทะเลสาบ' },
    calmCrystal: { reward: 1, name: 'ผลึกที่ไม่ดับ', kind: 'trinket', tspell: 2, level: 99, cost: {}, sell: 120, xp: 0, zone: 'โถงใต้ทะเลสาบ' },
    yetiPike: { reward: 1, name: 'หอกเขาเยติ', kind: 'spear', art: 1, tst: 10, level: 99, cost: {}, sell: 180, xp: 0, star: 3, zone: 'ป้อมหิมะเก่า' },
    fireCloak: { reward: 1, name: 'ผ้าคลุมผู้เฝ้าไฟ', kind: 'armor', armor: 2, ahp: 14, level: 99, cost: {}, sell: 140, xp: 0, zone: 'ป้อมหิมะเก่า' },
    shrineRapier: { reward: 1, name: 'เรเพียร์ศาลหิมะ', kind: 'rapier', art: 1, tspell: 1, tcrit: .04, level: 99, cost: {}, sell: 200, xp: 0, star: 3, zone: 'ศาลโบราณในถ้ำเขาหิมะ' },
    /* v98.1673 · ของมือรอง (kind 'offhand' · hold = ท่าถือ) — ค่าตามร่างที่ผู้สร้างเลือก 26 ธ.ค. 2026 · ใช้คู่กับอาวุธมือเดียวเท่านั้น (offhandOk) */
    rimShield: { name: 'โล่ไม้ขอบเหล็ก', kind: 'offhand', hold: 'shield', gplus: 2, level: 1, cost: { iron: 1, wood: 3 }, sell: 35, xp: 15, zone: 'ช่างตีเหล็ก' },
    clawShield: { name: 'โล่ก้ามปู', kind: 'offhand', hold: 'shield', art: 1, armor: 1, gplus: 2, level: 3, cost: { iron: 2 }, goods: { crabClaw: 3 }, sell: 95, xp: 40, zone: 'หาดทราย (ปู)' },
    crystalShield: { name: 'โล่ผลึกแร่', kind: 'offhand', hold: 'shield', art: 1, armor: 2, gplus: 3, level: 4, cost: { iron: 4, coal: 2 }, goods: { crystalShard: 3 }, sell: 165, xp: 60, zone: 'เนินเขา · บึง' },
    wispOrb: { name: 'ลูกแก้วพราย', kind: 'offhand', hold: 'orb', art: 1, tspell: 1, level: 2, cost: { coal: 1 }, goods: { wispAsh: 2, glowCrystal: 1 }, sell: 60, xp: 22, zone: 'บึง (พรายไฟ) · เนินเขา' },
    iceOrb: { name: 'ลูกแก้วแก่นน้ำแข็ง', kind: 'offhand', hold: 'orb', art: 1, tspell: 3, level: 4, cost: { coal: 2 }, goods: { iceCore: 2, pearl: 1 }, sell: 170, xp: 60, zone: 'ทุ่งหิมะ + หาดทราย' },
    gladeChain: { name: 'สร้อยแก่นป่า', kind: 'trinket', ahp: 6, tst: 6, level: 3, cost: { iron: 1 }, goods: { gladeCore: 1 }, sell: 100, xp: 40, zone: 'ป่า (เจ้าป่ากวางงาม)' },
    rotRing: { name: 'แหวนแก่นหนอง', kind: 'trinket', armor: 1, tcrit: .02, level: 3, cost: { iron: 1 }, goods: { bogCore: 1 }, sell: 100, xp: 40, zone: 'บึง (แม่ปลิงบึง)' },
    frostBlade: { art: 1, name: 'ดาบน้ำค้างแข็ง', kind: 'sword', level: 4, cost: { iron: 3, coal: 2, wood: 1 }, goods: { frostFur: 1, pearl: 1 }, sell: 130, xp: 55, star: 3, zone: 'ทุ่งหิมะ + หาดทราย' },
    /* v98.1466 · เฟส D R2 (ผู้สร้างสั่ง "เปิด" 14 ธ.ค. 2026): สูตรผสมแร่ Xyriel ที่กัสได้มาจากคำสั่งกองทัพ — เปิดเมื่อช่วยกัสที่โรงตีหรือขอดูวิธีผสม (ทางแยก gusOrders · ธง r2Gus help/learn)
       ค่าเทียบของเดิม: เกราะ = เกราะผลึกแร่ (armor 3 · Lv.3) + HP 6 (เบากว่า · น้อยกว่าเกราะน้ำค้าง Lv.4 ที่ HP 10) · ดาบ = ระดับเดียวกับดาบน้ำค้างแข็ง (★3 · Lv.4) */
    xyrielMail: { story: 'xyriel', name: 'เกราะผสมแร่ Xyriel', kind: 'armor', armor: 3, ahp: 6, level: 3, cost: { iron: 3, coal: 2 }, goods: { crystalShard: 2 }, sell: 140, xp: 50, zone: 'สูตรของกัส (คำสั่งเกราะกองทัพ) · ผลึกแร่จากเนินเขา/บึง' },
    xyrielBlade: { art: 1, story: 'xyriel', name: 'ดาบผสมแร่ Xyriel', kind: 'sword', level: 4, cost: { iron: 3, coal: 2, wood: 1 }, goods: { crystalShard: 3 }, sell: 150, xp: 55, star: 3, zone: 'สูตรของกัส (คำสั่งเกราะกองทัพ) · ผลึกแร่จากเนินเขา/บึง' }
  };
  /* v98.1466 · a story recipe shows / can be chosen only after the story opened it (no story field = always open) */
  const STORY_RECIPE = { xyriel: g => { try { return ['help', 'learn'].includes(root.MainStory?.flag(g, 'r2Gus')) } catch (e) { return false } }, root: g => !!g?.village?.bossGear?.oldHeart };
  function recipeOpen(r, g) { return !r?.reward && (!r?.story || !!STORY_RECIPE[r.story]?.(g)) }

  const ch = g => { const v = g.village ||= {}; const c = v.character ||= { level: 1, xp: 0, points: 0, stats: {} }; c.level ||= 1; c.xp ||= 0; c.points ??= 0; return c };
  const heroLevel = g => ch(g).level;
  const heroMaxHp = lv => BASE_HP + HP_PER * (Math.max(1, lv) - 1);
  const heroMaxStamina = lv => BASE_ST + ST_PER * (Math.max(1, lv) - 1);
  const heroNeed = lv => 60 + 40 * lv;
  const allyNeed = lv => lv * 80;

  /* make s.maxHp / s.maxStamina match the level (old saves) */
  function sync(g) { const lv = heroLevel(g); g.maxHp = heroMaxHp(lv); g.maxStamina = heroMaxStamina(lv); if (Number.isFinite(g.hp) && g.hp > g.maxHp) g.hp = g.maxHp; return g }

  /* add hero XP; returns the levels reached (e.g. [3, 4]) — HP/stamina grow and heal by the gain, cards are queued */
  function gainHero(g, xp) {
    const c = ch(g), ups = []; c.xp += Math.max(0, Math.round(xp || 0));
    while (c.xp >= heroNeed(c.level)) { c.xp -= heroNeed(c.level); c.level++; c.points += 2; ups.push(c.level) }
    if (ups.length) {
      const before = g.maxHp || heroMaxHp(c.level - ups.length);
      sync(g);
      g.hp = Math.min(g.maxHp, (Number.isFinite(g.hp) ? g.hp : before) + (g.maxHp - before));
      const q = g.village.levelUnlocks ||= [];
      for (const lv of ups) if (LEVEL_CARDS[lv]) q.push({ level: lv, cards: LEVEL_CARDS[lv] });
    }
    return ups;
  }
  /* v98.1387 · being carried home after a defeat costs experience: `frac` of the XP the CURRENT level needs, never more than the XP held (no de-levelling).
     dry = true → only returns the amount (to show it in the defeat report before it is taken). */
  function loseHeroXp(g, frac, dry) {
    const c = ch(g), lost = Math.min(c.xp, Math.max(0, Math.round(heroNeed(c.level) * (frac || 0))));
    if (!dry) c.xp -= lost; return lost;
  }
  /* companion member object from the party list {key,name,hp,max,…}; returns levels reached */
  function gainAlly(m, xp) {
    m.level ||= 1; m.xp ||= 0; m.xp += Math.max(0, Math.round(xp || 0)); const ups = [];
    while (m.xp >= allyNeed(m.level)) { m.xp -= allyNeed(m.level); m.level++; m.max = (m.max || 40) + ALLY_HP_PER; m.hp = (m.hp || 0) + ALLY_HP_PER; ups.push(m.level) }
    return ups;
  }
  const allyAtk = m => Math.max(0, (m?.level || 1) - 1);

  /* ---------- gear ---------- */
  /* inside a frame (world map) the forge recipes live on the game page */
  function hostRecipes() { try { let w = root; for (let i = 0; i < 4 && w.parent && w.parent !== w; i++) { w = w.parent; if (w.Progression?.recipes) return w.Progression.recipes } } catch (e) { } return null }
  function recipeOf(item, recipes) { const R = recipes || api.recipes || hostRecipes() || {}; return R[item?.recipe] || R[item?.kind] || ZONE_RECIPES[item?.recipe] || null }
  function stars(item, recipes) {
    if (!item) return 0; const q = item.quality || 1, r = recipeOf(item, recipes);
    return Math.min(3, Math.max(r?.star || 1, q >= 5 ? 3 : q >= 3 ? 2 : 1));
  }
  const starText = (item, recipes) => '★'.repeat(stars(item, recipes));
  function weaponAtk(item, recipes) { if (!item) return 0; return (KIND_ATK[item.kind] ?? 1) + ((item.quality || 1) - 1) + (stars(item, recipes) - 1) }
  function equipped(g) { return (g.inventory || []).find(x => x.id === g.equipped) || null }
  const stat = (g, k) => Math.max(0, ch(g).stats?.[k] || 0);
  /* ---------- v97.18 · jobs (docs/TODO.md "อาชีพและอาวุธ"): any weapon in any job · a job changes stats, gives one passive and teaches
     its cards (kept when you change job; v98.1675: Lv.2, 4, 5, 7). The look comes from the same hero picture: outfit colour (hue/sat/light of the
     green cloak), an aura and an emblem. Base jobs open when the prologue is over; rogue needs Lv.3 in ranger; guardian (seal: true) opens with the seal of its trial (js/side-quests.js guardSeal). ---------- */
  /* v98.1715 · job names are English (user, 27 Dec 2026: the Thai ones were long and looked dated); descriptions stay Thai, and a Thai sentence puts a space round the name */
  const JOBS = {
    adventurer: { name: 'Adventurer', icon: '✦', col: '#8a9a6a', desc: 'ยังไม่เลือกทาง · ทุกอย่างสมดุล', passive: 'ไม่มี', mods: {}, look: null, cards: [] },
    warrior: { name: 'Warrior', titles: ['Warrior', 'Warlord', 'Blademaster'], icon: '⚔', col: '#c8402e', desc: 'ประชิดตัว ทนทาน', passive: 'การ์ดโจมตีประชิด +3', mods: { power: 2, armor: 1, hp: 8 }, tiers: [{ meleePlus: 3 }, { meleePlus: 5 }, { meleePlus: 8 }], tierText: ['การ์ดประชิด +3', 'การ์ดประชิด +5', 'การ์ดประชิด +8'], look: { hue: 4, sat: .5, light: 0, aura: 'ember' }, cards: ['skill', 'whirl', 'riposteCut', 'stormBlade'] },
    ranger: { name: 'Ranger', titles: ['Ranger', 'Trailblazer', 'Eagle Eye'], icon: '➶', col: '#3f8f3a', desc: 'ระยะไกล แม่นยำ', passive: 'การ์ดระยะไกล ระยะ +1', mods: { crit: .06 }, tiers: [{ rangePlus: 1 }, { rangePlus: 1, rangedMult: 1.15 }, { rangePlus: 2, rangedMult: 1.25 }], tierText: ['การ์ดไกล ระยะ +1', 'ไกล ระยะ +1 แรง +15%', 'ไกล ระยะ +2 แรง +25%'], look: { hue: 105, sat: .42, light: .02, aura: 'leaf' }, cards: ['snipe', 'dive', 'arrowRain', 'sunfall'] },
    mage: { name: 'Mage', titles: ['Mage', 'Archmage', 'Starweaver'], icon: '✶', col: '#7a4fd0', desc: 'พลังธาตุ ตัวบาง', passive: 'การ์ดธาตุแรงขึ้น ×1.15', mods: { spell: 3, hp: -6 }, tiers: [{ spellMult: 1.15 }, { spellMult: 1.25 }, { spellMult: 1.4 }], tierText: ['การ์ดธาตุ ×1.15', 'การ์ดธาตุ ×1.25', 'การ์ดธาตุ ×1.4'], look: { hue: 272, sat: .55, light: .02, aura: 'spark' }, cards: ['thunder', 'frost', 'chainCast', 'spellCollapse'] },
    cleric: { name: 'Cleric', titles: ['Cleric', 'Lightbearer', 'Dawncaller'], icon: '✚', col: '#d8c06a', desc: 'ฟื้นฟูและปกป้อง', passive: 'การ์ดฟื้นฟู/ป้องกัน ได้ผล ×1.4', mods: { spell: 1, hp: 4 }, tiers: [{ supportMult: 1.4 }, { supportMult: 1.6 }, { supportMult: 2 }], tierText: ['ฟื้นฟู/ป้องกัน ×1.4', 'ฟื้นฟู/ป้องกัน ×1.6', 'ฟื้นฟู/ป้องกัน ×2'], look: { hue: 44, sat: .22, light: .5, aura: 'halo' }, cards: ['mend', 'bless', 'cleanseLight', 'dawnWard'] },
    rogue: { name: 'Rogue', titles: ['Rogue', 'Shade', 'Phantom'], icon: '☾', col: '#4a4f74', desc: 'ลอบตี ฉวยจังหวะ', passive: 'ตีด้านหลัง/ข้าง แรงขึ้นอีก ×1.15', mods: { crit: .1, armor: -1 }, tiers: [{ flankPlus: 1.15 }, { flankPlus: 1.25 }, { flankPlus: 1.5, meleePlus: 9 }], tierText: ['ตีข้าง/หลัง ×1.15', 'ตีข้าง/หลัง ×1.25', 'ตีข้าง/หลัง ×1.5 · ประชิด +9'], look: { hue: 232, sat: .22, light: -.14, aura: 'shadow' }, cards: ['backstab', 'ambush', 'shadowFlip', 'moonless'], need: ['ranger', 3] },
    guardian: { name: 'Guardian', titles: ['Guardian', 'Bulwark', 'Colossus'], icon: '⛨', col: '#4f7fb0', desc: 'กำแพงของทีม', passive: 'การ์ดป้องกัน +4 · เกราะหนา', mods: { armor: 2, hp: 12, power: -1 }, tiers: [{ guardPlus: 4 }, { guardPlus: 6 }, { guardPlus: 10 }], tierText: ['การ์ดป้องกัน +4', 'การ์ดป้องกัน +6', 'การ์ดป้องกัน +10'], look: { hue: 208, sat: .42, light: .06, aura: 'shield' }, cards: ['wall', 'formation', 'coverShield', 'lastRampart'], seal: true }
  };
  /* v98.1675 · job tiers (owner 26 Dec): every line has 9 levels — Basic 1–3 · Advance 4–6 · Expert 7–9. One line alone climbs to Expert;
     or 2–3 Advance lines are mixed (c.job = main line, c.mix = the others): 2 lines use the Advance values, 3 lines the Basic values but keep every line's cards.
     v98.1769 (owner 30 Dec): the third line opens when the MAIN line is Expert (Lv.7); the lines mixed in need Lv.4. A trio worn by an older save stays on until it is changed.
     Job points go to the main line. Changing is free outside a battle. */
  const JOB_MAX = 9, JOB_ADV = 4, JOB_EXPERT = 7, MIX_MAX = 3, CARD_LV = [2, 4, 5, 7], jobNeed = lv => 50 * lv, TIER_TH = ['Basic', 'Advance', 'Expert'];
  const tierOf = lv => lv >= JOB_EXPERT ? 2 : lv >= JOB_ADV ? 1 : 0;
  const teach = (g, id, lv) => { const n = CARD_LV.indexOf(lv), cid = n >= 0 && JOBS[id]?.cards[n]; if (cid) (g.village.levelUnlocks ||= []).push({ level: 'job', job: id, cards: [{ group: 'combat', id: cid, n: 1 }] }) };
  function climb(j) { const ups = []; while (j.lv < JOB_MAX && j.jp >= jobNeed(j.lv)) { j.jp -= jobNeed(j.lv); j.lv++; ups.push(j.lv) } return ups }
  /* saves from the 5-level system: a line already at Lv.5 gets the Advance card it would have learned there, and the points saved up at the old top count */
  function jobsOf(g) {
    const c = ch(g); c.jobs ||= {}; c.job ||= 'adventurer'; c.mix ||= [];
    /* v98.1772 · c.seals = the lines whose trial was passed (JOBS[id].seal). A save from before the trials keeps Guardian if it had it open: Warrior Lv.3, or the line already walked or worn */
    if (!c.seals) { const f = id => Array.isArray(c.found) && c.found.some(m => MIX[m]?.lines?.includes(id)); c.seals = (c.jobs.warrior?.lv || 1) >= 3 || c.jobs.guardian || c.job === 'guardian' || c.mix.includes('guardian') || f('guardian') ? { guardian: true } : {} }
    if (c.jobRev !== 2) { c.jobRev = 2; for (const id of Object.keys(c.jobs)) { const j = c.jobs[id]; if (!JOBS[id] || !(j?.lv >= 5)) continue; teach(g, id, 5); j.jp ||= 0; for (const lv of climb(j)) teach(g, id, lv) } }
    /* v98.1681 · the mixes this save has worn at least once (js/jobs-ui.js shows the rest as ???); the one worn now always counts, so older saves keep it */
    const now = mixOf([c.job, ...c.mix])?.id; c.found = Array.isArray(c.found) ? c.found : []; if (now && !c.found.includes(now)) c.found.push(now);
    return c }
  function jobLevel(g, id) { return jobsOf(g).jobs[id]?.lv || 1 }
  function jobOpen(g, id) { const J = JOBS[id]; if (!J) return false; if (id === 'adventurer') return !g.who; if (closedWhy(g, id)) return false; if (g.who && innateOf(g, g.who) === id) return true; const st = g.village?.story; if (st && st.mode === 'active') return false;   // the prologue comes first
    if (J.seal && !hasSeal(g, id)) return false; return !J.need || teamLevel(g, J.need[0]) >= J.need[1] }
  /* the seal of a line is the TEAM's: earned once, open to everyone who can walk that line */
  const hasSeal = (g, id) => !JOBS[id]?.seal || !!jobsOf(teamOf(g)).seals[id];
  function giveSeal(g, id) { if (!JOBS[id]?.seal || hasSeal(g, id)) return false; jobsOf(teamOf(g)).seals[id] = true; return true }
  /* v98.1780 · classes of the whole team (system approved 31 Dec 2026, docs: "ระบบคลาสและความสัมพันธ์ของสหาย").
     Everyone carries one class from the start (INNATE). personOf(g, key) gives the save as THAT person sees it: every job function of this file takes it in place of g.
     A companion's lines live in village.classOf[key] (same shape as village.character: job, mix, jobs, found), so leaving the party for the bench keeps them.
     CLOSED = the lines a companion does not accept yet, and what he says about it; they open through the relationship (part 2 of the system), in the order written */
  const INNATE = { kier: 'warrior', sigrid: 'warrior', bram: 'guardian', luna: 'mage', ren: 'ranger', berg: 'ranger', olwen: 'mage', nadia: 'rogue', mil: 'warrior', orla: 'cleric' };
  const CLOSED = {
    bram: { rogue: 'ตัวข้าใหญ่เกินจะแอบใคร', mage: 'ตะเกียงดวงเดียวข้ายังจุดไม่ค่อยติดเลย' },
    kier: { cleric: 'บทสวดน่ะ ไว้ให้คนที่รอเพื่อนเป็นสวดเถอะ', mage: 'นั่งเรียนทั้งวันหรือ ข้าขอวิ่งรอบเมืองดีกว่า' },
    sigrid: { cleric: 'ข้าเคยเริ่มสวดครั้งหนึ่ง แล้วพูดไม่จบ', mage: 'ลมหนาวแบบบ้านข้า ข้าไม่อยากเรียกมันมา' },
    luna: { guardian: 'ให้ข้าวางสมุดลงแล้วไปยืนข้างหน้าหรือ ยังก่อนนะ', warrior: 'ดาบหนักกว่าหนังสือตั้งเยอะ' },
    ren: { guardian: 'ยืนรอให้เขาตีก่อนหรือ ข้ายิงก่อนเสมอ', cleric: 'ข้ายังสวดให้ใครไม่ได้ ตราบที่ข้ายังโกรธอยู่' },
    berg: { mage: 'ผลึกพวกนั้น ข้าไม่แตะ' },
    olwen: { cleric: 'ไฟของข้าทำคนเจ็บมาแล้ว จะเอาไปรักษาใครได้', rogue: 'ข้าเก็บความลับไม่เก่ง มันเห็นบนหน้าหมด' },
    nadia: { guardian: 'ยืนอยู่กับที่น่ะ คนแบบข้าไม่ทำกัน', cleric: 'ข้าไม่สาบานกับวิหารไหนทั้งนั้น' },
    mil: { guardian: 'ถ้าข้ามัวยืนเฝ้าประตู แล้วใครจะจดเรื่องล่ะ' },
    orla: { rogue: 'ข้าโกหกไม่เป็น และไม่อยากเป็นด้วย', warrior: 'มือคู่นี้มีไว้ปิดแผล ไม่ใช่เปิดแผล' }
  };
  const teamOf = g => g?.team || g;
  const sisterLeads = g => { try { return (teamOf(g).village?.heroVariant || root.HeroVariant?.get?.()) === 'female' } catch (e) { return false } };
  /* the class someone was born to: the brother a Warrior, the sister a Mage, whichever of them leads */
  const innateOf = (g, key) => key === 'hero' ? (sisterLeads(g) ? 'mage' : 'warrior') : key === 'sib' ? (sisterLeads(g) ? 'warrior' : 'mage') : INNATE[key] || null;
  const whoOf = g => g?.who || 'hero';
  function personOf(g, key) {
    g = teamOf(g); if (!key || key === 'hero') return g; const own = innateOf(g, key); if (!own) return null; const v = g.village ||= {}, all = v.classOf ||= {};
    const c = all[key] ||= { job: own, mix: [], jobs: {}, found: [], seals: {}, jobRev: 2 };
    return { team: g, who: key, village: { character: c, story: v.story, main: v.main } };
  }
  const teamKeys = g => { const v = teamOf(g).village || {}; return ['hero', ...[...(v.party || []), ...(v.bench || [])].map(m => m.key).filter((k, i, A) => innateOf(g, k) && A.indexOf(k) === i)] };
  /* what a companion says about a line he does not accept ('' = he can walk it) */
  const closedWhy = (g, id) => CLOSED[whoOf(g)]?.[id] || '';
  /* the lead's own class is put on when the prologue ends */
  function startClass(g) { g = teamOf(g); const c = jobsOf(g); if (c.job !== 'adventurer' || !['done', 'off'].includes(g.village?.story?.mode)) return false; c.job = innateOf(g, 'hero'); c.mix = []; return true }
  /* PROMOTION: reaching Lv.4 / Lv.7 makes a line ready; a quest of that line, done once for the whole team, makes it Advance / Expert. A line whose quest is not built yet promotes by its level.
     done = the quest is over, or the story has left it behind (nobody is held back by a quest that is gone) */
  const TRIAL = { guardian: { 1: { quest: 'โล่สองบาน', where: 'โบดิลที่กองไฟในดีปแคร์น', open: g => !root.MainStory?.atLeast || !!root.MainStory.atLeast(teamOf(g), 'release'), done: g => { const F = teamOf(g).village?.main?.flags || {}; return +(F.sq_guard3 || 0) >= 2 || !!root.MainStory?.atLeast?.(teamOf(g), 'climax') } } } };
  const trialOf = (g, id, n) => { const T = TRIAL[id]?.[n]; return T && !T.done(g) ? T : null };
  /* the rank a line really has: its level's, held back by the first quest still open */
  function rankOf(g, id) { const top = tierOf(jobLevel(g, id)); for (let n = 1; n <= top; n++) if (trialOf(g, id, n)) return n - 1; return top }
  /* the promotion this line waits for: { n, name, quest, where } or null */
  function promotion(g, id) { const r = rankOf(g, id), T = tierOf(jobLevel(g, id)) > r ? trialOf(g, id, r + 1) : null; return T ? { n: r + 1, name: TIER_TH[r + 1], quest: T.quest, where: T.where, open: T.open(g), text: T.open(g) ? 'ไปหา' + T.where : 'เควสนี้เปิดเมื่อเรื่องหลักเดินไปไกลกว่านี้' } : null }
  /* the highest level anyone in the team has in a line (a promotion quest appears for the first who gets there) */
  const teamLevel = (g, id) => Math.max(0, ...teamKeys(g).map(k => { const p = personOf(g, k); return p && (k === 'hero' || p.village.character.jobs[id] || p.village.character.job === id) ? jobLevel(p, id) : 0 }));
  function jobWhy(g, id) { const J = JOBS[id]; if (!J) return 'ไม่มีอาชีพนี้'; { const w = closedWhy(g, id); if (w) return 'ยังไม่ยอมเป็น: "' + w + '"' } if (g.who && innateOf(g, g.who) === id) return ''; if (g.village?.story?.mode === 'active' && id !== 'adventurer') return 'เปิดหลังจบบทนำ'; if (!hasSeal(g, id)) return 'รับตราจากฟรีดา ที่สมาคมในเฟิร์นเวล'; if (J.need && teamLevel(g, J.need[0]) < J.need[1]) return 'ต้องมีคนในทีมเป็น ' + JOBS[J.need[0]].name + ' Lv.' + J.need[1]; return '' }
  function setJob(g, id) { if (!jobOpen(g, id)) return false; const c = jobsOf(g), n = c.mix.indexOf(id); if (n >= 0 && c.mix.length > 1 && rankOf(g, id) < 2) return false; if (n >= 0 && rankOf(g, id) < 1) return false; if (n >= 0) c.mix[n] = c.job; else if (c.job !== id) c.mix = []; c.job = id; return true }   /* a mixed-in line trades places with the main one; any other line starts alone */
  /* why line `id` cannot be mixed in now ('' = it can) */
  function mixWhy(g, id) { const c = jobsOf(g), w = jobWhy(g, id); if (id === 'adventurer' || !JOBS[id]) return 'ผสมไม่ได้'; if (w) return w; if (c.job === id) return 'เป็นสายหลักอยู่แล้ว'; if (c.mix.includes(id)) return 'ผสมอยู่แล้ว';
    if (c.job === 'adventurer' || rankOf(g, c.job) < 1) return promotion(g, c.job) ? 'สายหลักต้องเลื่อนเป็น Advance ก่อน' : 'สายหลักต้องถึง Lv.' + JOB_ADV; if (jobLevel(g, id) < JOB_ADV) return 'ต้องถึง Lv.' + JOB_ADV; if (c.mix.length >= MIX_MAX - 1) return 'ผสมได้สูงสุด ' + MIX_MAX + ' สาย'; if (c.mix.length && rankOf(g, c.job) < 2) return 'ผสมสายที่ 3 ได้เมื่อสายหลักถึง Lv.' + JOB_EXPERT; return '' }
  function addMix(g, id) { if (mixWhy(g, id)) return false; jobsOf(g).mix.push(id); return true }
  function dropMix(g, id) { const c = jobsOf(g), n = c.mix.indexOf(id); if (n < 0) return false; c.mix.splice(n, 1); return true }
  /* v98.1681 · the paths of the job page: a single line has one name per tier (known once the line is that high; Basic is known from the start), a mix is known once worn */
  const mixFound = (g, id) => jobsOf(g).found.includes(id), tierFound = (g, line, n) => rankOf(g, line) >= n;
  function foundCount(g) { const L = Object.keys(JOBS).filter(k => JOBS[k].titles); return { n: L.reduce((a, k) => a + 1 + rankOf(g, k), 0) + Object.keys(MIX).filter(id => mixFound(g, id)).length, all: L.length * 3 + Object.keys(MIX).length } }
  /* what lines `L` (first = main) need before they can be worn together: [{ line, lv, now, ok }] · the prologue gate is told by jobWhy */
  function pathNeeds(g, L) { const out = []; for (const id of L) { const J = JOBS[id], lv = L.length > 2 && id === L[0] ? JOB_EXPERT : JOB_ADV; if (J.need && !(g.who && innateOf(g, g.who) === id) && teamLevel(g, J.need[0]) < J.need[1]) out.push({ line: J.need[0], lv: J.need[1], now: teamLevel(g, J.need[0]), ok: false, opens: id }); if (L.length > 1) { const main = id === L[0], T = main && jobLevel(g, id) >= lv && rankOf(g, id) < tierOf(lv) ? promotion(g, id) : null; out.push({ line: id, lv, now: jobLevel(g, id), ok: jobLevel(g, id) >= lv && !T, ...(T ? { quest: T.quest } : {}) }) } } return out }
  const pathOpen = (g, L) => L.length > 0 && L.length <= MIX_MAX && new Set(L).size === L.length && L.every(id => JOBS[id]?.titles && jobOpen(g, id)) && pathNeeds(g, L).every(n => n.ok);
  /* wear a whole path in one step; `fresh` = a mix worn for the first time */
  function wearPath(g, L) { if (!pathOpen(g, L)) return null; const c = jobsOf(g), m = mixOf(L), fresh = !!m && !c.found.includes(m.id); c.job = L[0]; c.mix = L.slice(1); jobsOf(g); return { mix: m, fresh } }
  /* the lines worn now, the tier their passives work at, and whether the Expert card may be played */
  function jobLines(g) { const c = jobsOf(g); return c.job === 'adventurer' ? [] : [c.job, ...c.mix.filter(id => JOBS[id] && id !== c.job)].slice(0, MIX_MAX) }
  function jobTier(g) { const L = jobLines(g); return !L.length ? 0 : L.length === 1 ? rankOf(g, L[0]) : L.length === 2 ? 1 : 0 }
  /* job points from a won fight: the main line levels up (max 9) and teaches its cards at Lv.2, 4, 5 and 7 (queued like level cards) */
  function gainJob(g, jp) {
    const c = jobsOf(g), id = c.job; if (id === 'adventurer') return { id, ups: [] }; const j = c.jobs[id] ||= { lv: 1, jp: 0 };
    j.jp = (j.jp || 0) + Math.max(0, Math.round(jp || 0)); const ups = climb(j); if (!g.who) for (const lv of ups) teach(g, id, lv);   /* companions carry no deck */
    return { id, ups, ready: ups.length ? promotion(g, id) : null };
  }
  /* v98.1676 · every mix of lines is a job of its own: a name, one signature card (id = the key, rule in js/flat-battle.js CARD, played only while that very mix is worn)
     and one trait: when `on` happens, `do` is given (js/flat-battle.js TRAIT). Order of the lines worn does not matter. */
  const MIX = {
    mixWR: { name: 'Strider', desc: 'ไล่ต้อนจากไกล ปิดฉากด้วยคมดาบ', lines: ['warrior', 'ranger'], on: 'kill', do: { st: 10 } },
    mixWM: { name: 'Spellblade', desc: 'คมดาบที่มีวงจรเวทไหลอยู่ข้างใน', lines: ['warrior', 'mage'], on: 'spell', do: { ambush: 1.15 } },
    mixWC: { name: 'Crusader', desc: 'บุกแนวหน้าและยังยืนได้เสมอ', lines: ['warrior', 'cleric'], on: 'melee', do: { heal: 3 } },
    mixWS: { name: 'Shadowblade', desc: 'ฟันสองครั้งก่อนอีกฝ่ายจะหันทัน', lines: ['warrior', 'rogue'], on: 'back', do: { st: 4 } },
    mixWG: { name: 'Vanguard', desc: 'นำหน้าทั้งแถวและไม่ถอย', lines: ['warrior', 'guardian'], on: 'turn', do: { guard: 4 } },
    mixRM: { name: 'Spellbow', desc: 'ศรทุกดอกมีเวทเดินทางไปด้วย', lines: ['ranger', 'mage'], on: 'spell', do: { status: ['weak', 0.25] } },
    mixRC: { name: 'Warden', desc: 'ป่าให้ชีวิตแก่คนที่รู้จักขอ', lines: ['ranger', 'cleric'], on: 'turn', do: { heal: 3 } },
    mixRS: { name: 'Stalker', desc: 'เหยื่อไม่เคยรู้ว่าถูกตามมา', lines: ['ranger', 'rogue'], on: 'start', do: { ambush: 1.4 } },
    mixRG: { name: 'Sentinel', desc: 'เห็นก่อน ยิงก่อน และยืนอยู่จนเช้า', lines: ['ranger', 'guardian'], on: 'ranged', do: { guard: 4 } },
    mixMC: { name: 'Sage', desc: 'รู้ว่าเวทใดทำลาย และเวทใดเยียวยา', lines: ['mage', 'cleric'], on: 'heal', do: { focus: 1.2 } },
    mixMS: { name: 'Illusionist', desc: 'สิ่งที่เห็นไม่ใช่สิ่งที่อยู่ตรงนั้น', lines: ['mage', 'rogue'], on: 'kill', do: { evade: 1 } },
    mixMG: { name: 'Geomancer', desc: 'ก่อกำแพงด้วยถ้อยคำ', lines: ['mage', 'guardian'], on: 'spell', do: { guard: 4 } },
    mixCS: { name: 'Apothecary', desc: 'ยากับพิษต่างกันแค่ปริมาณ', lines: ['cleric', 'rogue'], on: 'crit', do: { heal: 8 } },
    mixCG: { name: 'Templar', desc: 'โล่หนึ่งใบสำหรับทุกคนข้างหลัง', lines: ['cleric', 'guardian'], on: 'turn', do: { teamHeal: 2 } },
    mixSG: { name: 'Shadowguard', desc: 'ยืนอยู่ในที่ที่ไม่มีใครสังเกต', lines: ['rogue', 'guardian'], on: 'start', do: { counter: 1, guard: 8 } },
    mixWRM: { name: 'Warmaster', desc: 'ใช้ทุกอย่างที่สนามรบมีให้', lines: ['warrior', 'ranger', 'mage'], on: 'switch', do: { guard: 3 } },
    mixWRC: { name: 'Banneret', desc: 'พาทุกคนไปถึงปลายทาง', lines: ['warrior', 'ranger', 'cleric'], on: 'kill', do: { teamHeal: 4 } },
    mixWRS: { name: 'Packlord', desc: 'ล่าเป็นฝูงแม้จะมาคนเดียว', lines: ['warrior', 'ranger', 'rogue'], on: 'kill', do: { ambush: 1.3 } },
    mixWRG: { name: 'Captain', desc: 'สั่งครั้งเดียว ทั้งแนวขยับพร้อมกัน', lines: ['warrior', 'ranger', 'guardian'], on: 'start', do: { teamGuard: 8 } },
    mixWMC: { name: 'Paladin', desc: 'ดาบ เวท และแสงในคนคนเดียว', lines: ['warrior', 'mage', 'cleric'], on: 'switch', do: { heal: 3 } },
    mixWMS: { name: 'Mirage Blade', desc: 'ฟันจริงหนึ่ง ฟันลวงสาม', lines: ['warrior', 'mage', 'rogue'], on: 'crit', do: { focus: 1.25 } },
    mixWMG: { name: 'Rune Knight', desc: 'เกราะที่มีสายฟ้าวิ่งอยู่ข้างใน', lines: ['warrior', 'mage', 'guardian'], on: 'melee', do: { guard: 3 } },
    mixWCS: { name: 'Redeemer', desc: 'ช่วยคนด้วยมือที่เพิ่งถือดาบ', lines: ['warrior', 'cleric', 'rogue'], on: 'back', do: { heal: 4 } },
    mixWCG: { name: 'Marshal', desc: 'ที่ใดมีแสงนี้ ที่นั่นยังมีแนวรบ', lines: ['warrior', 'cleric', 'guardian'], on: 'guard', do: { heal: 3 } },
    mixWSG: { name: 'Strategist', desc: 'ชนะศึกก่อนที่ศึกจะเริ่ม', lines: ['warrior', 'rogue', 'guardian'], on: 'kill', do: { guard: 8 } },
    mixRMC: { name: 'Stargazer', desc: 'เงียบพอจะได้ยินว่าท้องฟ้าพูดอะไร', lines: ['ranger', 'mage', 'cleric'], on: 'ranged', do: { heal: 3 } },
    mixRMS: { name: 'Trickster', desc: 'กับดักที่ดีที่สุดคือสิ่งที่เหยื่ออยากเชื่อ', lines: ['ranger', 'mage', 'rogue'], on: 'crit', do: { evade: 1 } },
    mixRMG: { name: 'Skywarden', desc: 'หอคอยอยู่ตรงที่เขายืน', lines: ['ranger', 'mage', 'guardian'], on: 'start', do: { focus: 1.3 } },
    mixRCS: { name: 'Herbalist', desc: 'มียาสำหรับทุกอย่าง รวมถึงคนที่ไม่ยอมหลับ', lines: ['ranger', 'cleric', 'rogue'], on: 'turn', do: { st: 4 } },
    mixRCG: { name: 'Grovekeeper', desc: 'ป่าทั้งป่ายืนอยู่ข้างหลังเขา', lines: ['ranger', 'cleric', 'guardian'], on: 'heal', do: { guard: 4 } },
    mixRSG: { name: 'Trapper', desc: 'รู้ว่าศัตรูจะเหยียบตรงไหน', lines: ['ranger', 'rogue', 'guardian'], on: 'ranged', do: { status: ['bind', 0.2] } },
    mixMCS: { name: 'Mooncaller', desc: 'ยืมแสงจากดวงจันทร์และไม่เคยคืน', lines: ['mage', 'cleric', 'rogue'], on: 'spell', do: { heal: 2 } },
    mixMCG: { name: 'Lightbinder', desc: 'ขังแสงไว้ในผลึกเพื่อวันที่มืดที่สุด', lines: ['mage', 'cleric', 'guardian'], on: 'guard', do: { focus: 1.15 } },
    mixMSG: { name: 'Mirrorkeeper', desc: 'ทุกการโจมตีมีทางกลับ', lines: ['mage', 'rogue', 'guardian'], on: 'switch', do: { focus: 1.15 } },
    mixCSG: { name: 'Nightwatcher', desc: 'ตื่นอยู่เพื่อให้คนอื่นได้หลับ', lines: ['cleric', 'rogue', 'guardian'], on: 'low', do: { heal: 6 } }
  };
  const ON_TH = { start: 'เริ่มการต่อสู้', turn: 'ต้นเทิร์นทุกครั้ง', low: 'ต้นเทิร์นเมื่อ HP ต่ำกว่า 40%', kill: 'ล้มศัตรูด้วยการ์ด', spell: 'ใช้การ์ดธาตุ', melee: 'ตีด้วยการ์ดประชิด', ranged: 'ตีด้วยการ์ดระยะไกล', heal: 'ใช้การ์ดที่ฟื้น HP', guard: 'ใช้การ์ดที่ให้ป้องกัน', switch: 'สลับใช้การ์ดคนละสาย', crit: 'ตีติดคริติคอล', back: 'ตีจากข้างหลัง' };
  const ST_TH = { weak: 'อ่อนแรง', bind: 'ติดเถาวัลย์' };
  const DO_TH = { guard: n => 'ป้องกัน +' + n, heal: n => 'ฟื้น HP ' + n, st: n => 'แรง +' + n, focus: n => 'การ์ดธาตุใบถัดไป ×' + n, ambush: n => 'ตีครั้งถัดไป ×' + n, evade: () => 'หลบการโจมตีครั้งถัดไป', counter: () => 'สวนกลับ 1 ครั้ง', teamGuard: n => 'ทีมในระยะ 3 ป้องกัน +' + n, teamHeal: n => 'ทีมในระยะ 3 ฟื้น HP ' + n, status: a => 'มีโอกาส ' + Math.round(a[1] * 100) + '% ทำให้เป้า' + ST_TH[a[0]] };
  const traitText = m => m ? ON_TH[m.on] + ' → ' + Object.entries(m.do).map(([k, v]) => DO_TH[k](v)).join(' · ') : '';
  const mixOf = L => { if (!L || L.length < 2) return null; const id = Object.keys(MIX).find(k => MIX[k].lines.length === L.length && MIX[k].lines.every(x => L.includes(x))); return id ? { id, ...MIX[id] } : null };
  /* the name of the job worn now: a line's own title at its tier, or the name of the mix */
  function className(g) { const c = jobsOf(g), L = jobLines(g), m = mixOf(L); return m ? m.name : L.length ? JOBS[L[0]].titles[rankOf(g, L[0])] : JOBS[c.job]?.name || JOBS.adventurer.name }
  function jobCombat(g) { const id = jobsOf(g).job, J = JOBS[id] || JOBS.adventurer, L = jobLines(g), tier = jobTier(g); return { id, mods: J.mods || {}, pass: J.tiers?.[tier] || {}, passes: L.length > 1 ? L.map(k => ({ line: k, ...JOBS[k].tiers[tier] })) : null, lines: L, tier, look: J.look, icon: J.icon, col: J.col, name: J.name, lv: jobLevel(g, id) } }
  /* what the card battle uses (js/flat-battle.js): bonus damage on weapon cards / element cards, crit chance, armour, stamina cap */
  /* v98.1426 · armour piece worn (g.equippedArmor = inventory id) → { armor, hp } */
  function armorBonus(g, recipes) { const it = (g.inventory || []).find(x => x.id === g.equippedArmor && x.kind === 'armor'); const r = it ? recipeOf(it, recipes) : null; return { item: it || null, armor: r?.armor || 0, hp: r?.ahp || 0, st: r?.tst || 0, spell: r?.tspell || 0 } }
  /* v98.1645 · what the weapon in hand gives besides its bonus damage */
  function weaponBonus(g, recipes) { const it = equipped(g), r = it ? recipeOf(it, recipes) : null; return { power: r?.tpow || 0, crit: r?.tcrit || 0, st: r?.tst || 0, hp: r?.ahp || 0, armor: r?.armor || 0, spell: r?.tspell || 0 } }
  /* one short line of what a recipe gives (the smith's book) */
  function recipeText(r) { return r ? [r.armor && 'เกราะ +' + r.armor, r.ahp && 'HP +' + r.ahp, r.tpow && 'การ์ดอาวุธ +' + r.tpow, r.tspell && 'การ์ดธาตุ +' + r.tspell, r.tcrit && 'คริติคอล +' + Math.round(r.tcrit * 100) + '%', r.tst && 'แรงในสนามรบ +' + r.tst, r.gplus && 'การ์ดป้องกัน +' + r.gplus].filter(Boolean).join(' · ') : '' }
  /* v98.1428 · เฟส 2: เครื่องประดับ (g.equippedTrinket) + เกราะของเพื่อนร่วมทีม (s.village.party[i].armor = inventory id · ชิ้นหนึ่งสวมได้คนเดียว) */
  function trinketBonus(g, recipes) { const it = (g.inventory || []).find(x => x.id === g.equippedTrinket && x.kind === 'trinket'); const r = it ? recipeOf(it, recipes) : null; return { item: it || null, power: r?.tpow || 0, crit: r?.tcrit || 0, st: r?.tst || 0, hp: r?.ahp || 0, armor: r?.armor || 0, spell: r?.tspell || 0 } }
  function allyArmor(g, m, recipes) { const it = m?.armor != null ? (g.inventory || []).find(x => x.id === m.armor && x.kind === 'armor') : null; const r = it ? recipeOf(it, recipes) : null; return { item: it || null, armor: r?.armor || 0, hp: r?.ahp || 0 } }
  /* v98.1673 · THE OFF HAND (g.equippedOff = inventory id): a shield or an orb (kind 'offhand'), a second one-handed blade, or a tome — beside a ONE-HANDED main weapon only.
     The slot is remembered, but the piece counts (and is "worn") only while the main weapon leaves the hand free: offhandItem is the one place that decides. */
  const ONE_HAND = ['knife', 'sword', 'rapier'], OFF_KINDS = ['offhand', 'tome', ...ONE_HAND];
  const offhandFree = g => ONE_HAND.includes(equipped(g)?.kind);
  const offhandOk = (g, it) => !!it && offhandFree(g) && it.id !== g.equipped && OFF_KINDS.includes(it.kind);
  function offhandItem(g) { if (g.equippedOff == null) return null; const it = (g.inventory || []).find(x => x.id === g.equippedOff); return offhandOk(g, it) ? it : null }
  function wearOffhand(g, id) { if (id == null) { g.equippedOff = null; return true } if (!offhandOk(g, (g.inventory || []).find(x => x.id === id))) return false; g.equippedOff = id; return true }
  /* what one piece gives in the off hand: a blade or a book lends half its own bonus (at least 1), without its specials (crit, HP …) */
  function offhandGives(it, recipes) {
    const o = { item: it || null, hold: null, power: 0, spell: 0, armor: 0, guard: 0 }; if (!it) return o;
    if (it.kind === 'offhand') { const r = recipeOf(it, recipes) || {}; return { ...o, hold: r.hold || 'shield', power: r.tpow || 0, spell: r.tspell || 0, armor: r.armor || 0, guard: r.gplus || 0 } }
    const half = Math.max(1, Math.floor(weaponAtk(it, recipes) / 2)); return it.kind === 'tome' ? { ...o, hold: 'tome', spell: half } : { ...o, hold: 'dual', power: half };
  }
  const offhandBonus = (g, recipes) => offhandGives(offhandItem(g), recipes);
  /* the recipe id when the piece has its own picture (assets/tactics/<recipe>.webp) */
  const artOf = (it, recipes) => it?.kind === 'knife' && it.recipe === 'oldKnife' ? 'oldKnife' : recipeOf(it, recipes)?.art ? it.recipe : null;
  /* what is seen in the left hand: hold = dual | shield | tome | orb · wk = the weapon kind in it · art = its own picture */
  function offhandLook(g, recipes) { const O = offhandBonus(g, recipes); return O.hold ? { hold: O.hold, wk: O.item.kind === 'offhand' ? O.hold : O.item.kind, art: artOf(O.item, recipes) } : null }
  const offhandText = o => [o.armor && 'เกราะ +' + o.armor, o.power && 'การ์ดอาวุธ +' + o.power, o.spell && 'การ์ดธาตุ +' + o.spell, o.guard && 'การ์ดป้องกัน +' + o.guard].filter(Boolean).join(' · ');
  /* who wears this inventory piece: 'hero' · the companion's key · null */
  function wornBy(g, id) { if (id == null) return null; if (g.equipped === id || g.equippedArmor === id || g.equippedTrinket === id || offhandItem(g)?.id === id) return 'hero'; const m = (g.village?.party || []).find(p => p.armor === id); return m ? m.key : null }
  /* put an armour piece on someone ('hero' or a companion key) — taken off whoever wore it first; id null = take off */
  function wearArmor(g, who, id) {
    const it = id == null ? null : (g.inventory || []).find(x => x.id === id && x.kind === 'armor'); if (id != null && !it) return false;
    if (it) { if (g.equippedArmor === id) g.equippedArmor = null; for (const p of g.village?.party || []) if (p.armor === id) delete p.armor }
    if (who === 'hero') g.equippedArmor = it ? id : null; else { const m = (g.village?.party || []).find(p => p.key === who); if (!m) return false; if (it) m.armor = id; else delete m.armor }
    return true;
  }
  /* v98.1780 · what a class changes on a companion in battle. His own figures (js/town-battle.js ALLY) already ARE his innate class at Basic, so only the difference to that is given:
     stats of the main line minus those of the innate one, and the passives of the lines worn (the same approved values as the lead's; best single line, never added up). */
  function allyClass(g, key) {
    const p = personOf(g, key); if (!p || key === 'hero') return null; const J = jobCombat(p), own = innateOf(g, key), a = J.mods, b = JOBS[own].mods, base = JOBS[own].tiers[0], d = k => (a[k] || 0) - (b[k] || 0), o = {};
    for (const line of J.lines) for (const [k, v] of Object.entries(JOBS[line].tiers[J.tier])) { const mult = /Mult$|^flank/.test(k), w = line === own ? mult ? v / (base[k] || 1) : v - (base[k] || 0) : v; o[k] = Math.max(o[k] ?? (mult ? 1 : 0), w) }
    for (const k of Object.keys(o)) { o[k] = Math.round(o[k] * 1000) / 1000; if (o[k] === (/Mult$|^flank/.test(k) ? 1 : 0)) delete o[k] }
    return { lines: J.lines, lineLv: J.lines.map(l => jobLevel(p, l)), tier: J.tier, cls: className(p), power: d('power'), spell: d('spell'), armor: d('armor'), hp: d('hp'), crit: Math.round(d('crit') * 1000) / 1000, pass: o };
  }
  function allyClasses(g) { const o = {}; for (const m of teamOf(g).village?.party || []) { const c = allyClass(g, m.key); if (c) o[m.key] = c } return o }
  function allyGear(g, recipes) { const o = {}; for (const m of g.village?.party || []) { const A = allyArmor(g, m, recipes); if (A.item) o[m.key] = { armor: A.armor, hp: A.hp } } return o }
  function heroCombat(g, recipes) {
    const AB = armorBonus(g, recipes), TB = trinketBonus(g, recipes), WB = weaponBonus(g, recipes), OB = offhandBonus(g, recipes);
    AB.armor += TB.armor + WB.armor + OB.armor; WB.power += OB.power; WB.spell += OB.spell; AB.hp += TB.hp + WB.hp; TB.crit += WB.crit; TB.st += WB.st + AB.st;
    const lv = heroLevel(g), w = equipped(g), wb = weaponAtk(w, recipes);
    const power = wb + Math.floor((lv - 1) / 3) + Math.floor(stat(g, 'strength') / 2) + WB.power, 
      /* v98.1645 · a staff or a tome also lends half its bonus to the element cards, so its quality is worth something to a caster */
      spell = Math.floor(stat(g, 'knowledge') / 2) + Math.floor((lv - 1) / 3) + AB.spell + TB.spell + WB.spell + (['staff', 'tome'].includes(w?.kind) ? Math.floor(wb / 2) : 0);
    const armor = Math.floor((lv - 1) / 3), stMax = (g.maxStamina || heroMaxStamina(lv)) + 4 * stat(g, 'endurance');
    const J = jobCombat(g).mods;   /* v97.18: the job's stat changes */
    const TM = root.Titles?.mods(g) || {};   /* v98.41: equipped titles (js/titles.js) */
    { const AM = root.Chaos?.affixMods(w?.affix) || {}; for (const k of Object.keys(AM)) TM[k] = (TM[k] || 0) + AM[k] }   /* v98.66 · the weapon's chaos affix (js/chaos.js) */
    return { power: power + (J.power || 0) + (TM.power || 0) + TB.power, spell: spell + (J.spell || 0) + (TM.spell || 0), crit: Math.min(.35, .02 * stat(g, 'precision') + (J.crit || 0) + (TM.crit || 0) + TB.crit), armor: Math.max(0, armor + (J.armor || 0) + (TM.armor || 0) + AB.armor), stMax: stMax + (TM.st || 0) + TB.st, level: lv, weapon: wb, atk: BASE_ATK + power + (J.power || 0) + (TM.power || 0) + TB.power, def: BASE_DEF + armor + (TM.armor || 0) + AB.armor, hpMod: (J.hp || 0) + (TM.hp || 0) + AB.hp, guard: OB.guard + (jc => Math.max(0, ...(jc.passes || [jc.pass]).map(p => p.guardPlus || 0)))(jobCombat(g)) };
  }
  /* the hero as sent into a battle frame: combat profile + the stamina to start with (tired heroes start lower) */
  function battleHero(g, recipes) {
    const c = heroCombat(g, recipes);
    const j = jobCombat(g);   /* v97.18: job id, passive and look go into the battle (the arena page does not load this file) */
    const gear = equipped(g), wk = gear?.kind;   /* v98.332 · the lead fights with what he carries: the father's knife until he forges something else */
    const OG = offhandBonus(g, recipes).guard;   /* the shield's own card bonus stays whichever line a card takes its passive from (js/flat-battle.js wearLine) */
    return { weaponArt: artOf(gear, recipes), offhand: offhandLook(g, recipes), weapon: ['knife', 'sword', 'axe', 'hammer', 'staff', 'bow', 'spear', 'rapier', 'tome'].includes(wk) ? wk : undefined, power: c.power, spell: c.spell, crit: c.crit, armor: c.armor, stMax: c.stMax, st: Math.max(20, Math.round(c.stMax)), hpMod: c.hpMod, job: j.id, jobLv: j.lv, lines: j.lines, lineLv: j.lines.map(l => jobLevel(g, l)), tier: j.tier, cls: className(g), ...(mixOf(j.lines) ? { trait: (({ id, name, on, do: d }) => ({ card: id, name, on, do: d }))(mixOf(j.lines)) } : {}), allyGear: allyGear(g, recipes), allyClass: allyClasses(g), ...(j.passes ? { passes: j.passes, gearGuard: OG || undefined } : j.pass), guardPlus: (j.passes ? OG : c.guard) || undefined, look: j.look ? { ...j.look, icon: j.icon, col: j.col, name: j.name, lines: j.lines, tier: j.tier } : null };   /* lines, tier: the worn pieces (js/job-look.js) */
  }
  /* v98.1779 · what the companions' own quests have unlocked (js/side-quests.js writes the flags, js/flat-battle.js LEARN is what each does). A save that ended a part before has it at once; whoever answered the old crossroad about the deserter has part 2 */
  const allyLearned = g => { const F = g?.village?.main?.flags || {}, n = k => +(F[k] || 0), b = []; if (n('sq_bram1') >= 3) b.push('count'); if (n('sq_bram2') >= 2 || F.bramChoice) b.push('calm'); if (n('sq_bram3') >= 2) b.push('gate'); return b.length ? { bram: b } : {} };
  const battleParam = (g, recipes) => { const L = Object.entries(allyLearned(g)).map(([k, v]) => k + ':' + v.join('.')).join(','); return 'hero=' + encodeURIComponent(JSON.stringify(battleHero(g, recipes))) + (L ? '&learn=' + encodeURIComponent(L) : '') + (root.Bond?.param(g) || '') };
  /* missing materials for a recipe (materials in v.materials, goods in v.bag) — '' when enough */
  function recipeMissing(v, r) {
    const out = [], GN = root.ADVENTURE_DATA?.GOODS || {}, MN = api.materials || {};
    for (const [k, n] of Object.entries(r.cost || {})) if ((v.materials?.[k] || 0) < n) out.push((MN[k]?.name || k) + ' ' + n);
    for (const [k, n] of Object.entries(r.goods || {})) if ((v.bag?.[k] || 0) < n) out.push((GN[k]?.name || k) + ' ' + n);
    return out.join(' · ');
  }
  function spendRecipe(v, r) {
    for (const [k, n] of Object.entries(r.cost || {})) v.materials[k] = (v.materials[k] || 0) - n;
    const b = v.bag ||= {}; for (const [k, n] of Object.entries(r.goods || {})) { b[k] = (b[k] || 0) - n; if (b[k] <= 0) delete b[k] }
  }
  /* small summary for the character panel */
  function statsHtml(g) {
    const lv = heroLevel(g), c = heroCombat(g, api.recipes), next = Object.keys(LEVEL_CARDS).map(Number).find(n => n > lv), w = equipped(g);
    const D = root.TacticsDecks?.COMBAT || {}, nm = x => D[x.id]?.name || x.id;
    return `<p class="small">♥ HP สูงสุด <b>${heroMaxHp(lv)}</b> · ϟ แรงในสนามรบ <b>${c.stMax}</b> · ⚔ การ์ดอาวุธ <b>+${c.power}</b> · ✧ การ์ดธาตุ <b>+${c.spell}</b> · ⛨ เกราะ <b>${c.armor}</b>${c.guard ? ' · 🛡 การ์ดป้องกัน <b>+' + c.guard + '</b>' : ''} · คริติคอล <b>${Math.round(15 + c.crit * 100)}%</b><br>${w ? 'อาวุธ ' + starText(w, api.recipes) + ' +' + c.weapon : 'ไม่มีอาวุธ'}${next ? ' · Lv.' + next + ' ได้การ์ด ' + LEVEL_CARDS[next].map(nm).join(', ') : ''}</p>`;
  }
  /* v95.00 · monsters keep up a little with the hero (danger still decides most): HP +7 % and hits +5 % per hero level above 3 */
  const foeScale = lv => { const k = Math.max(0, lv - 3); return { hp: 1 + .07 * k, atk: 1 + .05 * k } };   /* from Lv4 on: early levels feel the growth */
  function battleXp(o = {}) { return Math.round(o.boss ? 80 : 15 + (o.dang || 0) * 25 + (o.elite ? 20 : 0)) + 3 * (o.kills || 0) }

  const api = { INNATE, CLOSED, TRIAL, innateOf, personOf, teamOf, teamKeys, teamLevel, closedWhy, startClass, rankOf, promotion, allyClass, allyLearned, hasSeal, giveSeal, ONE_HAND, OFF_KINDS, offhandFree, offhandOk, offhandItem, wearOffhand, offhandGives, offhandBonus, offhandLook, artOf, offhandText, MIX, mixOf, traitText, className, weaponBonus, recipeText, recipeOpen, STORY_RECIPE, armorBonus, trinketBonus, allyArmor, allyGear, wornBy, wearArmor, JOBS, JOB_MAX, JOB_ADV, JOB_EXPERT, MIX_MAX, CARD_LV, TIER_TH, tierOf, mixWhy, addMix, dropMix, jobLines, jobTier, mixFound, tierFound, foundCount, pathNeeds, pathOpen, wearPath, jobNeed, jobLevel, jobOpen, jobWhy, setJob, gainJob, jobCombat, jobsOf, BASE_HP, HP_PER, BASE_ST, ST_PER, LEVEL_CARDS, KIND_ATK, ZONE_RECIPES, heroLevel, loseHeroXp, heroMaxHp, heroMaxStamina, heroNeed, allyNeed, sync, gainHero, gainAlly, allyAtk, stars, starText, weaponAtk, equipped, heroCombat, battleHero, battleParam, foeScale, recipeMissing, spendRecipe, battleXp, statsHtml };
  root.Progression = api;
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return }

  /* =================== the game page (index.html): recipes, XP hook, card reveals =================== */
  if (typeof document === 'undefined' || typeof s === 'undefined' || typeof RECIPES === 'undefined') return;
  for (const [k, r] of Object.entries(ZONE_RECIPES)) if (!RECIPES[k]) RECIPES[k] = r;
  api.recipes = RECIPES; if (typeof MATERIALS !== 'undefined') api.materials = MATERIALS;
  sync(s);
  if (typeof gainCharacterXP === 'function') gainCharacterXP = function (n) { const ups = gainHero(s, n); if (ups.length) { try { s.log = 'เลเวลอัป! Lv.' + ups[ups.length - 1] + ' · HP สูงสุด ' + s.maxHp } catch (e) { } } return ups };
  function busyNow() {
    if (document.querySelector('.ck-reveal') || root.Cutscene?.isPlaying?.() || root.TitleScreen?.active) return true;
    try { if (root.VillageTown?.frame?.contentDocument?.getElementById('wmBattle')) return true } catch (e) { }
    return !!document.getElementById('storyBattle');
  }
  let showing = false;
  setInterval(() => {
    if (typeof s !== 'undefined' && s?.village && startClass(s)) { try { save() } catch (e) { } }
    const q = s?.village?.levelUnlocks; if (showing || !q?.length || document.hidden || busyNow() || !root.StarterKit?.unlock) return;   /* v98.1429 · R3: a level-up card waits until the player is looking (tab / screen back) */
    const next = q.shift(); showing = true; try { save() } catch (e) { }
    const CH = next.level === 'chaos', J = next.level === 'job' && JOBS[next.job];   /* v97.18: a job level teaches its card */
    Promise.resolve(root.StarterKit.unlock(next.cards, CH ? { kicker: '✷ แก่นโกลาหล · Grat', title: 'การ์ดธาตุโกลาหล', text: 'สะสมแก่นจากมอนวิวัฒน์ครบตามกำหนด · ความโกลาหลตอบรับคุณ' } : J ? { kicker: 'อาชีพ ' + J.icon + ' ' + J.name, title: next.cards.some(c => root.TacticsDecks?.JOB_LINE?.[c.id]?.[1] === 2) ? 'ท่าไม้ตาย Expert' : 'ทักษะประจำอาชีพ', text: ({ 1: 'ใช้ได้เมื่อใส่สาย' + J.name + ' ทั้งแบบสายเดียวและแบบผสม', 2: 'ใช้ได้เมื่อเป็น Expert สาย' + J.name + ' สายเดียว · ครั้งเดียวต่อการต่อสู้' })[root.TacticsDecks?.JOB_LINE?.[next.cards[0]?.id]?.[1]] || 'เรียนแล้วติดตัว ใช้ได้แม้เปลี่ยนอาชีพ' } : { kicker: 'เลเวลอัป · Lv.' + next.level, title: 'การ์ดใหม่จากประสบการณ์', text: 'HP สูงสุด ' + heroMaxHp(next.level) + ' · แรงสูงสุด ' + heroMaxStamina(next.level) })).finally(() => { showing = false });
  }, 1500);
})(typeof globalThis !== 'undefined' ? globalThis : this);
