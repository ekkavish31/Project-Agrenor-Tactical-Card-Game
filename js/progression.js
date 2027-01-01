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
     its cards (kept when you change job). The look comes from the same hero picture: outfit colour (hue/sat/light of the
     green cloak), an aura and an emblem. Base jobs open when the prologue is over; rogue needs someone in the team at Ranger Lv.5; guardian (seal: true) opens with the seal of its trial (js/side-quests.js guardSeal). ---------- */
  /* v98.1715 · job names are English (user, 27 Dec 2026: the Thai ones were long and looked dated); descriptions stay Thai, and a Thai sentence puts a space round the name */
  const JOBS = {
    adventurer: { name: 'Adventurer', icon: '✦', col: '#8a9a6a', desc: 'ยังไม่เลือกทาง · ทุกอย่างสมดุล', passive: 'ไม่มี', mods: {}, look: null, cards: [] },
    warrior: { name: 'Warrior', titles: ['Warrior', 'Warlord', 'Blademaster'], icon: '⚔', col: '#c8402e', desc: 'ประชิดตัว ทนทาน', passive: 'การ์ดโจมตีประชิด +3', mods: { power: 2, armor: 1, hp: 8 }, tiers: [{ meleePlus: 3 }, { meleePlus: 5 }, { meleePlus: 8 }], tierText: ['การ์ดประชิด +3', 'การ์ดประชิด +5', 'การ์ดประชิด +8'], look: { hue: 4, sat: .5, light: 0, aura: 'ember' }, cards: ['skill', 'whirl', 'riposteCut', 'stormBlade'] },
    ranger: { name: 'Ranger', titles: ['Ranger', 'Trailblazer', 'Eagle Eye'], icon: '➶', col: '#3f8f3a', desc: 'ระยะไกล แม่นยำ', passive: 'การ์ดระยะไกล ระยะ +1', mods: { crit: .06 }, tiers: [{ rangePlus: 1 }, { rangePlus: 1, rangedMult: 1.15 }, { rangePlus: 2, rangedMult: 1.25 }], tierText: ['การ์ดไกล ระยะ +1', 'ไกล ระยะ +1 แรง +15%', 'ไกล ระยะ +2 แรง +25%'], look: { hue: 105, sat: .42, light: .02, aura: 'leaf' }, cards: ['snipe', 'dive', 'arrowRain', 'sunfall'] },
    mage: { name: 'Mage', titles: ['Mage', 'Archmage', 'Starweaver'], icon: '✶', col: '#7a4fd0', desc: 'พลังธาตุ ตัวบาง', passive: 'การ์ดธาตุแรงขึ้น ×1.15', mods: { spell: 3, hp: -6 }, tiers: [{ spellMult: 1.15 }, { spellMult: 1.25 }, { spellMult: 1.4 }], tierText: ['การ์ดธาตุ ×1.15', 'การ์ดธาตุ ×1.25', 'การ์ดธาตุ ×1.4'], look: { hue: 272, sat: .55, light: .02, aura: 'spark' }, cards: ['thunder', 'frost', 'chainCast', 'spellCollapse'] },
    cleric: { name: 'Cleric', titles: ['Cleric', 'Lightbearer', 'Hierophant'], icon: '✚', col: '#d8c06a', desc: 'ฟื้นฟูและปกป้อง', passive: 'การ์ดฟื้นฟู/ป้องกัน ได้ผล ×1.4', mods: { spell: 1, hp: 4 }, tiers: [{ supportMult: 1.4 }, { supportMult: 1.6 }, { supportMult: 2 }], tierText: ['ฟื้นฟู/ป้องกัน ×1.4', 'ฟื้นฟู/ป้องกัน ×1.6', 'ฟื้นฟู/ป้องกัน ×2'], look: { hue: 44, sat: .22, light: .5, aura: 'halo' }, cards: ['mend', 'bless', 'cleanseLight', 'dawnWard'] },
    rogue: { name: 'Rogue', titles: ['Rogue', 'Shade', 'Phantom'], icon: '☾', col: '#4a4f74', desc: 'ลอบตี ฉวยจังหวะ', passive: 'ตีด้านหลัง/ข้าง แรงขึ้นอีก ×1.15', mods: { crit: .1, armor: -1 }, tiers: [{ flankPlus: 1.15 }, { flankPlus: 1.25 }, { flankPlus: 1.5, meleePlus: 9 }], tierText: ['ตีข้าง/หลัง ×1.15', 'ตีข้าง/หลัง ×1.25', 'ตีข้าง/หลัง ×1.5 · ประชิด +9'], look: { hue: 232, sat: .22, light: -.14, aura: 'shadow' }, cards: ['backstab', 'ambush', 'shadowFlip', 'moonless'], need: ['ranger', 5] },
    guardian: { name: 'Guardian', titles: ['Guardian', 'Bulwark', 'Colossus'], icon: '⛨', col: '#4f7fb0', desc: 'กำแพงของทีม', passive: 'การ์ดป้องกัน +4 · เกราะหนา', mods: { armor: 2, hp: 12, power: -1 }, tiers: [{ guardPlus: 4 }, { guardPlus: 6 }, { guardPlus: 10 }], tierText: ['การ์ดป้องกัน +4', 'การ์ดป้องกัน +6', 'การ์ดป้องกัน +10'], look: { hue: 208, sat: .42, light: .06, aura: 'shield' }, cards: ['wall', 'formation', 'coverShield', 'lastRampart'], seal: true }
  };
  /* v98.1795 · CLASS CARDS (table approved by the owner, 31 Dec 2026; replaces the 9-level lines, the Advance / Expert promotions and c.mix).
     Everyone has three slots: c.cards = the lines placed, in order (1 card = Novice, 2 = Veteran, 3 = Master; the same line may be placed again). Lv.10 opens the next slot.
     A job = its cards in order, written as a key of letters ('WM' = Warrior then Mage). c.lvl[key] = { lv, jp } is remembered, so a job taken off keeps its level.
     Taking a card back is free outside a battle, last one first. Points won at Lv.10 are banked in jp and poured into the next job placed.
     c.job (the first card's line) and c.jobs (line → highest level reached in it, 1–30) are kept up for the readers of older code: offices, titles, crossroads. */
  const JOB_MAX = 10, CARD_MAX = 3, RANK_TH = ['Novice', 'Veteran', 'Master'], LINES = ['warrior', 'ranger', 'mage', 'cleric', 'rogue', 'guardian'], LETTER = { warrior: 'W', ranger: 'R', mage: 'M', cleric: 'C', rogue: 'O', guardian: 'G' };
  const NEED = [[20, 5], [48, 8], [85, 10]], AGAIN = [1, 1.5, 2];   /* points a level at each rank: first + step per level · AGAIN = points count more in a rank below the highest one this person has reached */
  const jobNeed = (lv, rank = 0) => NEED[rank][0] + NEED[rank][1] * (lv - 1);
  const keyOf = L => (L || []).map(l => LETTER[l]).join(''), linesOfKey = k => [...String(k || '')].map(x => LINES.find(l => LETTER[l] === x)).filter(Boolean);
  function jobsOf(g) {
    const c = ch(g); c.jobs ||= {}; c.lvl ||= {}; c.found = Array.isArray(c.found) ? c.found : []; c.seals ||= {};
    if (!Array.isArray(c.cards)) { c.cards = c.job && c.job !== 'adventurer' && JOBS[c.job] ? [c.job] : []; c.found = c.found.filter(k => /^[WRMCOG]{1,3}$/.test(k)); if (c.job === 'guardian') c.seals.guardian = true }   /* a save from before the class cards goes on as a Novice of its main line */
    c.cards = c.cards.filter(l => LINES.includes(l)).slice(0, CARD_MAX); c.job = c.cards[0] || 'adventurer'; delete c.mix;
    const k = keyOf(c.cards); if (k) { c.lvl[k] ||= { lv: 1, jp: 0 }; if (!c.found.includes(k)) c.found.push(k); c.top = Math.max(c.top || 0, k.length) }
    return c }
  /* the job worn now: { key, rank 0–2 (−1 = no card), lv, jp, need, name } */
  function jobNow(g) { const c = jobsOf(g), key = keyOf(c.cards), j = c.lvl[key], rank = key.length - 1; return { key, rank, lv: j?.lv || 0, jp: j?.jp || 0, need: j && j.lv < JOB_MAX ? jobNeed(j.lv, rank) : 0, name: className(g) } }
  /* how far a line has been taken, 0–30: its levels are counted from the card that brought it in */
  const keyLevel = (k, x, lv) => { const n = k.indexOf(x); return n < 0 ? 0 : 10 * (k.length - 1 - n) + lv };
  function jobLevel(g, id) { const c = jobsOf(g), x = LETTER[id]; return x ? Math.max(0, ...Object.entries(c.lvl).map(([k, j]) => keyLevel(k, x, j.lv))) : 1 }
  const lvText = n => n <= JOB_MAX ? 'Lv.' + n : RANK_TH[Math.min(2, Math.ceil(n / 10) - 1)] + ' Lv.' + ((n - 1) % 10 + 1);
  function jobOpen(g, id) { const J = JOBS[id]; if (!J) return false; if (id === 'adventurer') return !g.who; if (closedWhy(g, id)) return false; if (g.who && innateOf(g, g.who) === id) return true; const st = g.village?.story; if (st && st.mode === 'active') return false;   // the prologue comes first
    if (J.seal && !hasSeal(g, id)) return false; return !J.need || teamLevel(g, J.need[0]) >= J.need[1] }
  /* the seal of a line is the TEAM's: earned once, open to everyone who can walk that line */
  const hasSeal = (g, id) => !JOBS[id]?.seal || !!jobsOf(teamOf(g)).seals[id];
  function giveSeal(g, id) { if (!JOBS[id]?.seal || hasSeal(g, id)) return false; jobsOf(teamOf(g)).seals[id] = true; return true }
  /* v98.1780 · classes of the whole team (system approved 31 Dec 2026, docs: "ระบบคลาสและความสัมพันธ์ของสหาย").
     Everyone carries one class from the start (INNATE). personOf(g, key) gives the save as THAT person sees it: every job function of this file takes it in place of g.
     A companion's lines live in village.classOf[key] (same shape as village.character: cards, lvl, found), so leaving the party for the bench keeps them.
     CLOSED = the lines a companion does not accept yet, and what he says about it; they open through the relationship, in the order written: the first at +8, the second at +10 */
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
    const c = all[key] ||= { cards: [own], lvl: {}, jobs: {}, found: [], seals: {} };
    return { team: g, who: key, village: { character: c, story: v.story, main: v.main } };
  }
  const teamKeys = g => { const v = teamOf(g).village || {}; return ['hero', ...[...(v.party || []), ...(v.bench || [])].map(m => m.key).filter((k, i, A) => innateOf(g, k) && A.indexOf(k) === i)] };
  /* what a companion says about a line he does not accept ('' = he can walk it) */
  const closedWhy = (g, id) => { const who = whoOf(g), C = CLOSED[who]; if (!C?.[id]) return ''; const a = Math.max(root.Bond?.aff?.(who) || 0, root.Bond?.rise?.(who, teamOf(g)) || 0); return a >= [8, 10][Object.keys(C).indexOf(id)] ? '' : C[id] };
  /* the lead's own class is put on when the prologue ends */
  function startClass(g) { g = teamOf(g); const c = jobsOf(g); if (c.cards.length || c.began || !['done', 'off'].includes(g.village?.story?.mode)) return false; c.began = true; c.cards = [innateOf(g, 'hero')]; jobsOf(g); return true }   /* once: a lead who takes the last card back stays without one until another is placed */
  /* the highest level anyone in the team has in a line (the later parts of a class quest ask for it) */
  const teamLevel = (g, id) => Math.max(0, ...teamKeys(g).map(k => { const p = personOf(g, k); return p ? jobLevel(p, id) : 0 }));
  function jobWhy(g, id) { const J = JOBS[id]; if (!J) return 'ไม่มีอาชีพนี้'; { const w = closedWhy(g, id); if (w) return 'ยังไม่ยอมเป็น: "' + w + '"' } if (g.who && innateOf(g, g.who) === id) return ''; if (g.village?.story?.mode === 'active' && id !== 'adventurer') return 'เปิดหลังจบบทนำ'; if (!hasSeal(g, id)) return 'รับตราจากฟรีดา ที่สมาคมในเฟิร์นเวล'; if (J.need && teamLevel(g, J.need[0]) < J.need[1]) return 'ต้องมีคนในทีมเป็น ' + JOBS[J.need[0]].name + ' Lv.' + J.need[1]; return '' }
  /* why card `id` cannot be placed now ('' = it can) */
  function placeWhy(g, id) { const w = !LINES.includes(id) ? 'ไม่มีการ์ดคลาสนี้' : jobWhy(g, id); if (w) return w; const n = jobNow(g); if (n.rank === CARD_MAX - 1) return 'ครบสามใบแล้ว หยิบใบท้ายคืนก่อน'; return n.rank >= 0 && n.lv < JOB_MAX ? 'ต้องถึง ' + RANK_TH[n.rank] + ' Lv.' + JOB_MAX + ' ก่อน' : '' }
  /* put a class card in the next slot. Returns { key, fresh (never worn before), ups } or null */
  function placeCard(g, id) {
    if (placeWhy(g, id)) return null; const c = jobsOf(g), from = c.lvl[keyOf(c.cards)], key = keyOf([...c.cards, id]), fresh = !c.found.includes(key); c.cards.push(id); jobsOf(g);
    const bank = from?.jp || 0; if (from) from.jp = 0; return { key, fresh, ups: bank ? gainJob(g, bank, true).ups : [] } }
  /* take the last card back into the hand: the job before it is worn again at its own level */
  function takeCard(g) { const c = jobsOf(g); if (!c.cards.length) return null; const id = c.cards.pop(); jobsOf(g); return id }
  /* a class of its own (a check page, a test): the cards in this order */
  function wearCards(g, L, lv) { const c = jobsOf(g); c.cards = L.slice(0, CARD_MAX); for (let n = 1; n < c.cards.length; n++) c.lvl[keyOf(c.cards.slice(0, n))] = { lv: JOB_MAX, jp: 0 }; if (lv) c.lvl[keyOf(c.cards)] = { lv, jp: 0 }; jobsOf(g) }
  function foundAll(g) { g = teamOf(g); return new Set([jobsOf(g), ...Object.values(g.village?.classOf || {})].flatMap(c => c.found || [])) }   /* the album is the team's: every job anyone has ever worn */
  function foundCount(g) { return { n: foundAll(g).size, all: 258 } }
  /* the different lines worn, in the order of their first card, and how many cards each has */
  function jobLines(g) { return [...new Set(jobsOf(g).cards)] }
  const cardCount = (g, id) => jobsOf(g).cards.filter(l => l === id).length;
  /* ---------- v98.1808 · CRAFT: what the lead's class cards are worth OUTSIDE a fight. The order counts here too: card 1 = 3 points for its class, card 2 = 2, card 3 = 1.
     Small numbers on systems that stay as they are; each system asks craft(id) for its share (0 … 6 points × the step below). Texts for the class page: CRAFT_TH */
  const CRAFT = { pay: ['warrior', .02], cargo: ['warrior', 1], haul: ['warrior', .17], ambush: ['ranger', .04], crow: ['ranger', .15], fish: ['ranger', .04], dew: ['mage', .05], guild: ['mage', .02], harvest: ['cleric', .06], mend: ['cleric', .02], rest: ['cleric', 1],
    sell: ['rogue', .015], stall: ['rogue', .02], sneak: ['rogue', .02], raid: ['guardian', .06], keep: ['guardian', .08], guard: ['guardian', .05] };
  const pct = n => Math.round(n * 1000) / 10 + '%';
  const CRAFT_TH = { warrior: n => `ชนะศึกได้เงิน +${pct(n * .02)} (ช่วงสงคราม +${pct(n * .04)}) · เกวียนจุเพิ่ม ${n} ชิ้น · ถางไร่มีโอกาส ${pct(n * .17)} ได้ไม้หรือหินเพิ่ม 1`, ranger: n => `ถูกซุ่มโจมตีน้อยลง ${pct(n * .04)} · กาจิกต้นกล้าน้อยลง ${pct(n * .15)} · ตกปลาติดง่ายขึ้น ${pct(n * .04)}`,
    mage: n => `แปลงที่ลืมรดน้ำมีโอกาส ${pct(n * .05)} ต่อวันที่ไม่แห้ง · ค่าจ้างงานกิลด์ +${pct(n * .02)}`, cleric: n => `เก็บเกี่ยวมีโอกาส ${pct(n * .06)} ได้ผลเพิ่ม 1 · แผลหายง่ายขึ้นวันละ ${pct(n * .02)} · ชนะศึกแล้วฟื้น HP ${n}`,
    rogue: n => `ขายสินค้าระหว่างเมืองได้ราคาดีขึ้น ${pct(n * .015)} · ร้านของเราขายออกง่ายขึ้น ${pct(n * .02)} · ลักของสำเร็จง่ายขึ้น ${pct(n * .02)}`, guardian: n => `ที่ดินถูกบุกน้อยลง ${pct(n * .06)} · แพ้หรือหนีแล้วเสียสินค้าน้อยลง ${pct(n * .08)} · ค่าจ้างยามและคนคุ้มกันถูกลง ${pct(n * .05)}` };
  const CRAFT_SAY = { pay: 'เงินรางวัลศึก +', cargo: 'เกวียนจุเพิ่ม ', haul: 'ถางไร่ได้ของเพิ่ม ', ambush: 'ถูกซุ่มโจมตีน้อยลง ', crow: 'กาจิกน้อยลง ', fish: 'ตกปลาติดง่ายขึ้น ', dew: 'แปลงที่ลืมรดไม่แห้ง ', guild: 'ค่าจ้างกิลด์ +', harvest: 'โอกาสเก็บได้ผลเพิ่ม ', mend: 'แผลหายง่ายขึ้น ', rest: 'ฟื้น HP หลังศึก ', sell: 'ขายแพงขึ้น ', stall: 'ร้านขายออกง่ายขึ้น ', sneak: 'ลักของง่ายขึ้น ', raid: 'ถูกบุกน้อยลง ', keep: 'เสียสินค้าน้อยลง ', guard: 'ค่าจ้างคุ้มกันถูกลง ' };
  /* one line for a panel: what the class cards change right here ('' = nothing) */
  const craftNote = (...ids) => { const L = ids.map(id => [id, craft(id)]).filter(x => x[1] > 0).map(([id, n]) => CRAFT_SAY[id] + (CRAFT[id][1] < 1 ? pct(n) : n)); return L.length ? 'จากการ์ดคลาส: ' + L.join(' · ') : '' };
  const craftGame = g => { try { return g || root.WorldState?.game?.() || (typeof s !== 'undefined' ? s : null) } catch (e) { return null } };
  const craftPoints = (g, line) => { g = craftGame(g); return g?.village?.character ? jobsOf(teamOf(g)).cards.reduce((n, l, i) => n + (l === line ? 3 - i : 0), 0) : 0 };
  const craft = (id, g) => { try { const c = CRAFT[id]; return c ? craftPoints(g, c[0]) * c[1] : 0 } catch (e) { return 0 } };
  const jobTier = g => Math.max(0, jobsOf(g).cards.length - 1);
  const ultReady = g => { const n = jobNow(g); return n.rank === 2 && n.lv >= JOB_MAX };
  /* what a level of the job worn now gives the lead in cards: Lv.2 and Lv.5 of the line just placed. Its first class card teaches the line's cards 1 and 2, its second card 3 and one more copy of 1, its third one more copy of 1 and 2.
     Each lesson is given once per person, whatever job it comes through. Master Lv.10: the ultimate of the first card (shown, never in the deck: js/flat-battle.js deals it) */
  const TEACH = [[0, 1], [2, 0], [0, 1]];
  function teach(g, lv) {
    const c = jobsOf(g), id = c.cards[c.cards.length - 1], T = c.taught ||= {}, Q = g.village.levelUnlocks ||= [];
    if (lv === 2 || lv === 5) { const n = cardCount(g, id) - 1, k = id + n + '.' + lv; if (T[k]) return; T[k] = 1; Q.push({ level: 'job', job: id, cards: [{ group: 'combat', id: JOBS[id].cards[TEACH[n][lv === 2 ? 0 : 1]], n: 1 }] }) }
    if (lv === JOB_MAX && c.cards.length === CARD_MAX && !T['ult' + c.cards[0]]) { T['ult' + c.cards[0]] = 1; Q.push({ level: 'job', job: c.cards[0], ult: true, cards: [{ group: 'combat', id: JOBS[c.cards[0]].cards[3], n: 0 }] }) }
  }
  /* job points from a won fight. `raw` = banked points, already counted. Returns { id, key, rank, ups, full (Lv.10 was just reached) } */
  function gainJob(g, jp, raw) {
    const c = jobsOf(g), key = keyOf(c.cards), rank = key.length - 1, j = c.lvl[key]; if (!j) return { id: 'adventurer', ups: [] };
    const cap = rank === CARD_MAX - 1 && j.lv >= JOB_MAX, was = j.lv, ups = []; if (!cap) j.jp += Math.max(0, Math.round((jp || 0) * (raw || j.lv >= JOB_MAX ? 1 : AGAIN[Math.max(0, (c.top || 1) - 1 - rank)])));
    while (j.lv < JOB_MAX && j.jp >= jobNeed(j.lv, rank)) { j.jp -= jobNeed(j.lv, rank); j.lv++; ups.push(j.lv) } if (rank === CARD_MAX - 1 && j.lv >= JOB_MAX) j.jp = 0;
    for (const l of new Set(c.cards)) c.jobs[l] = { lv: Math.max(c.jobs[l]?.lv || 0, jobLevel(g, l)) }; if (!g.who) for (const lv of ups) teach(g, lv);   /* companions carry no deck */
    return { id: c.job, key, rank, ups, full: was < JOB_MAX && j.lv >= JOB_MAX };
  }
  /* what the levels give besides cards, over all ranks climbed: HP +2 at Lv.3, 6, 9 and at Lv.7 +1 in the main stat of the first card */
  const MAIN_STAT = { warrior: ['power', 1], ranger: ['crit', .02], mage: ['spell', 1], cleric: ['spell', 1], rogue: ['crit', .02], guardian: ['armor', 1] };
  function growth(g) { const n = jobNow(g); if (n.rank < 0) return {}; const [k, v] = MAIN_STAT[jobsOf(g).job], at = x => n.rank + (n.lv >= x ? 1 : 0); return { hp: 2 * (at(3) + at(6) + at(9)), [k]: Math.round(v * at(7) * 100) / 100 } }
  /* v98.1676 · every mix of lines is a job of its own: a name, one signature card (id = the key, rule in js/flat-battle.js CARD, played only while that very mix is worn)
     and one trait: when `on` happens, `do` is given (js/flat-battle.js TRAIT). Which lines are worn decides it, not their order. The names here are only used by the check page: a job is named by its cards (jobName). */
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
  /* v98.1802 · the ten show recipes: these class cards in this very order have a card of their own (js/flat-battle.js CARD job…) in place of the mixed job's; every other job keeps the card of its mix */
  const RECIPE = ['WMO', 'MOW', 'OWM', 'GWG', 'RGM', 'MGR', 'CWW', 'OCO', 'ROR', 'GCC'], ownCard = L => { const k = keyOf(L), m = mixOf([...new Set(L || [])]); return RECIPE.includes(k) ? 'job' + k : m ? m.id : '' };
  const ON_TH = { start: 'เริ่มการต่อสู้', turn: 'ต้นเทิร์นทุกครั้ง', low: 'ต้นเทิร์นเมื่อ HP ต่ำกว่า 40%', kill: 'ล้มศัตรูด้วยการ์ด', spell: 'ใช้การ์ดธาตุ', melee: 'ตีด้วยการ์ดประชิด', ranged: 'ตีด้วยการ์ดระยะไกล', heal: 'ใช้การ์ดที่ฟื้น HP', guard: 'ใช้การ์ดที่ให้ป้องกัน', switch: 'สลับใช้การ์ดคนละสาย', crit: 'ตีติดคริติคอล', back: 'ตีจากข้างหลัง' };
  const ST_TH = { weak: 'อ่อนแรง', bind: 'ติดเถาวัลย์' };
  const DO_TH = { guard: n => 'ป้องกัน +' + n, heal: n => 'ฟื้น HP ' + n, st: n => 'แรง +' + n, focus: n => 'การ์ดธาตุใบถัดไป ×' + n, ambush: n => 'ตีครั้งถัดไป ×' + n, evade: () => 'หลบการโจมตีครั้งถัดไป', counter: () => 'สวนกลับ 1 ครั้ง', teamGuard: n => 'ทีมในระยะ 3 ป้องกัน +' + n, teamHeal: n => 'ทีมในระยะ 3 ฟื้น HP ' + n, status: a => 'มีโอกาส ' + Math.round(a[1] * 100) + '% ทำให้เป้า' + ST_TH[a[0]] };
  const traitText = m => m ? ON_TH[m.on] + ' → ' + Object.entries(m.do).map(([k, v]) => DO_TH[k](v)).join(' · ') : '';
  const mixOf = L => { if (!L || L.length < 2) return null; const id = Object.keys(MIX).find(k => MIX[k].lines.length === L.length && MIX[k].lines.every(x => L.includes(x))); return id ? { id, ...MIX[id] } : null };
  /* the names of the 36 Veteran jobs: row = first card, column = second (order of LINES) · a Master adds the third card's word in front, three of a kind has its own name */
  const VETERAN = { warrior: ['Warlord', 'Strider', 'Spellblade', 'Oathblade', 'Shadowblade', 'Vanguard'], ranger: ['Skirmisher', 'Trailblazer', 'Spellbow', 'Warden', 'Stalker', 'Sentinel'], mage: ['Battlemage', 'Windcaller', 'Archmage', 'Sage', 'Illusionist', 'Geomancer'],
    cleric: ['Warpriest', 'Druid', 'Oracle', 'Lightbearer', 'Apothecary', 'Templar'], rogue: ['Duelist', 'Prowler', 'Spellthief', 'Alchemist', 'Shade', 'Shadowguard'], guardian: ['Juggernaut', 'Gatekeeper', 'Stonecaller', 'Protector', 'Blackguard', 'Bulwark'] };
  const PREFIX = { warrior: 'Iron', ranger: 'Wild', mage: 'Arcane', cleric: 'Radiant', rogue: 'Silent', guardian: 'Steadfast' };
  function jobName(L) { const [a, b, c] = L; return !a ? JOBS.adventurer.name : !b ? JOBS[a].name : c && a === b && b === c ? JOBS[a].titles[2] : (c ? PREFIX[c] + ' ' : '') + VETERAN[a][LINES.indexOf(b)] }
  function className(g) { return jobName(jobsOf(g).cards) }
  /* stats of the first card + what the levels gave · each line worn gives the passive of its number of cards; a battle card takes the best single line, never a sum (js/flat-battle.js wearLine) */
  function jobCombat(g) {
    const c = jobsOf(g), id = c.job, J = JOBS[id] || JOBS.adventurer, L = jobLines(g), n = jobNow(g), mods = { ...J.mods }, W = growth(g); for (const k of Object.keys(W)) if (W[k]) mods[k] = Math.round(((mods[k] || 0) + W[k]) * 100) / 100; const set = l => JOBS[l].tiers[cardCount(g, l) - 1];
    return { id, mods, pass: L.length === 1 ? set(L[0]) : {}, passes: L.length > 1 ? L.map(k => ({ line: k, ...set(k) })) : null, lines: L, counts: L.map(l => cardCount(g, l)), tier: jobTier(g), look: J.look, icon: J.icon, col: J.col, name: J.name, lv: n.lv, ult: ultReady(g) ? c.cards.slice() : null } }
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
  /* v98.1780 · what a class changes on a companion in battle. His own figures (js/town-battle.js ALLY) already ARE his innate class as a new Novice, so only the difference to that is given:
     stats of the main line minus those of the innate one, and the passives of the lines worn (the same approved values as the lead's; best single line, never added up). */
  function allyClass(g, key) {
    const p = personOf(g, key); if (!p || key === 'hero' || !jobsOf(p).cards.length) return null; const J = jobCombat(p), own = innateOf(g, key), a = J.mods, b = JOBS[own].mods, base = JOBS[own].tiers[0], d = k => (a[k] || 0) - (b[k] || 0), o = {};
    for (const [i, line] of J.lines.entries()) for (const [k, v] of Object.entries(JOBS[line].tiers[J.counts[i] - 1])) { const mult = /Mult$|^flank/.test(k), w = line === own ? mult ? v / (base[k] || 1) : v - (base[k] || 0) : v; o[k] = Math.max(o[k] ?? (mult ? 1 : 0), w) }
    for (const k of Object.keys(o)) { o[k] = Math.round(o[k] * 1000) / 1000; if (o[k] === (/Mult$|^flank/.test(k) ? 1 : 0)) delete o[k] }
    return { lines: J.lines, lineLv: J.counts, jobLv: J.lv, tier: J.tier, cls: className(p), power: d('power'), spell: d('spell'), armor: d('armor'), hp: d('hp'), crit: Math.round(d('crit') * 1000) / 1000, pass: o };
  }
  function allyClasses(g) { const o = {}; for (const m of teamOf(g).village?.party || []) { const c = allyClass(g, m.key); if (c) o[m.key] = c } return o }
  /* v98.1797 · a thing of his own that a companion got from his quest: worn on top of the armour, never sold (numbers approved 31 Dec 2026) */
  const OWN_GEAR = { bram: { need: 'shield', name: 'โล่ของบรัม', armor: 1, hp: 6 }, kier: { need: 'sword', name: 'ดาบสลักชื่อเคียร์', atk: 2, hp: 2 }, sigrid: { need: 'axe', name: 'ขวานเจ็ดรอยบาก', atk: 1, hp: 4 }, ren: { need: 'bow', name: 'ธนูของพ่อ', atk: 1, range: 1 }, berg: { need: 'knife', name: 'มีดของคู่ล่า', atk: 1, hp: 4 }, luna: { need: 'book', name: 'สมุดปกใหม่', atk: 2, hp: 2 }, nadia: { need: 'ring', name: 'แหวนที่คืนแล้ว', crit: .05, hp: 2 }, olwen: { need: 'hammer', name: 'ค้อนของพ่อ', atk: 1, armor: 1 }, orla: { need: 'cloak', name: 'ผ้าคลุมเฝ้าไข้', hp: 6, heal: 2 }, mil: { need: 'pen', name: 'ปากกาหัวเหล็ก', atk: 1, hp: 4 } };
  const ownGear = (g, key) => { const O = OWN_GEAR[key]; return O && (allyLearned(g)[key] || []).includes(O.need) ? O : null };
  function allyGear(g, recipes) { const o = {}; for (const m of g.village?.party || []) { const A = allyArmor(g, m, recipes), O = ownGear(g, m.key); if (A.item || O) o[m.key] = { armor: (A.item ? A.armor : 0) + (O?.armor || 0), hp: (A.item ? A.hp : 0) + (O?.hp || 0), ...(O?.atk ? { atk: O.atk } : {}), ...(O?.range ? { range: O.range } : {}), ...(O?.crit ? { crit: O.crit } : {}) } } return o }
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
    return { weaponArt: artOf(gear, recipes), offhand: offhandLook(g, recipes), weapon: ['knife', 'sword', 'axe', 'hammer', 'staff', 'bow', 'spear', 'rapier', 'tome'].includes(wk) ? wk : undefined, power: c.power, spell: c.spell, crit: c.crit, armor: c.armor, stMax: c.stMax, st: Math.max(20, Math.round(c.stMax)), hpMod: c.hpMod, job: j.id, jobLv: j.lv, lines: j.lines, lineLv: j.counts, tier: j.tier, cls: className(g), ...(j.ult ? { ult: j.ult } : {}), ...(mixOf(j.lines) ? { trait: (({ id, on, do: d }) => ({ card: ownCard(jobsOf(g).cards) || id, name: className(g), on, do: d }))(mixOf(j.lines)) } : {}), ...(jobsOf(g).cards.length > 1 ? { flow: jobsOf(g).cards.slice() } : {}), allyGear: allyGear(g, recipes), allyClass: allyClasses(g), ...(j.passes ? { passes: j.passes, gearGuard: OG || undefined } : j.pass), guardPlus: (j.passes ? OG : c.guard) || undefined, look: j.look ? { ...j.look, icon: j.icon, col: j.col, name: j.name, lines: j.lines, tier: j.tier } : null };   /* lines, tier: the worn pieces (js/job-look.js) */
  }
  /* v98.1779 · what the companions' own quests have unlocked (js/side-quests.js writes the flags, js/flat-battle.js LEARN is what each does). A save that ended a part before has it at once; whoever answered the old crossroad about the deserter has part 2 */
  const allyLearned = g => { const F = g?.village?.main?.flags || {}, n = k => +(F[k] || 0), b = [], k = [], s = [], rn = [], bg = [], lu = [], nd = [], ow = [], or = [], ml = [];
    if (n('sq_mil1') >= 2) ml.push('noted'); if (n('sq_mil2') >= 2) ml.push('tale'); if (n('sq_mil3') >= 2) ml.push('watch'); if (n('sq_mil5') >= 2) { ml.push('pen'); if (F.sq_milEnd === 'own') ml.push('notedFull') }   /* v98.1806 */
    if (n('sq_orla1') >= 2) or.push('vial'); if (n('sq_orla2') >= 2) or.push('lift'); if (n('sq_orla3') >= 2) or.push('fever'); if (n('sq_orla5') >= 2) { or.push('cloak'); if (F.sq_orlaEnd === 'all') or.push('liftFull') }   /* v98.1805 */
    if (n('sq_olwen1') >= 2) ow.push('fourth'); if (n('sq_olwen2') >= 2) ow.push('word'); if (n('sq_olwen3') >= 2) ow.push('ember'); if (n('sq_olwen5') >= 2) { ow.push('hammer'); if (F.sq_olwenEnd === 'all') ow.push('emberFull') }   /* v98.1804 */
    if (n('sq_nadia1') >= 2) nd.push('box'); if (n('sq_nadia2') >= 2) nd.push('vanish'); if (n('sq_nadia3') >= 2) nd.push('trust'); if (n('sq_nadia5') >= 2) { nd.push('ring'); if (F.sq_nadiaEnd === 'all') nd.push('vanishFull') }   /* v98.1803 */
    if (n('sq_luna1') >= 2) lu.push('circuit'); if (n('sq_luna2') >= 2) lu.push('glow'); if (n('sq_luna3') >= 2) lu.push('flip'); if (n('sq_luna5') >= 2) { lu.push('book'); if (F.sq_lunaEnd === 'free') lu.push('circuitFull') }   /* v98.1802 */
    if (n('sq_ren1') >= 2) rn.push('first'); if (n('sq_ren2') >= 2) rn.push('wait'); if (n('sq_ren3') >= 2) rn.push('read'); if (n('sq_ren5') >= 2) { rn.push('bow'); if (F.sq_renPack === 'team') rn.push('waitFull') }
    if (n('sq_berg1') >= 2) bg.push('back'); if (n('sq_berg2') >= 2) bg.push('trap'); if (n('sq_berg3') >= 2) bg.push('scent'); if (n('sq_berg5') >= 2) { bg.push('knife'); if (F.sq_bergEnd === 'alive') bg.push('trapFull') }   /* v98.1801 */
    if (n('sq_kier1') >= 2) k.push('lead'); if (n('sq_kier2') >= 2 || F.kierChoice) k.push('norest'); if (n('sq_kier3') >= 2) k.push('verse'); if (n('sq_kier5') >= 2) { k.push('sword'); if (F.sq_kierFree) k.push('norestFull') }   /* v98.1798 */
    if (n('sq_sigrid1') >= 2) s.push('seven'); if (n('sq_sigrid2') >= 2 || F.sigridChoice) s.push('last'); if (n('sq_sigrid3') >= 2) s.push('prayer'); if (n('sq_sigrid5') >= 2) { s.push('axe'); if (F.sq_sigridSeventh === 'alive' && F.sq_sigridArm !== 'lost') s.push('lastFull') }   /* v98.1799 */
    if (n('sq_bram1') >= 3) b.push('count'); if (n('sq_bram2') >= 2 || F.bramChoice) b.push('calm'); if (n('sq_bram3') >= 2) b.push('gate'); if (n('sq_bram5') >= 2) { b.push('shield'); if (F.sq_bramDoor && F.sq_doorAll) b.push('gateFull') } return { ...(b.length ? { bram: b } : {}), ...(k.length ? { kier: k } : {}), ...(s.length ? { sigrid: s } : {}), ...(rn.length ? { ren: rn } : {}), ...(bg.length ? { berg: bg } : {}), ...(nd.length ? { nadia: nd } : {}), ...(ow.length ? { olwen: ow } : {}), ...(or.length ? { orla: or } : {}), ...(ml.length ? { mil: ml } : {}), ...(lu.length ? { luna: lu } : {}) } };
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

  const api = { CRAFT, CRAFT_TH, craftNote, craft, craftPoints, INNATE, CLOSED, innateOf, personOf, teamOf, teamKeys, foundAll, teamLevel, closedWhy, startClass, allyClass, allyLearned, ownGear, hasSeal, giveSeal, ONE_HAND, OFF_KINDS, offhandFree, offhandOk, offhandItem, wearOffhand, offhandGives, offhandBonus, offhandLook, artOf, offhandText, MIX, RECIPE, ownCard, mixOf, traitText, className, jobName, weaponBonus, recipeText, recipeOpen, STORY_RECIPE, armorBonus, trinketBonus, allyArmor, allyGear, wornBy, wearArmor, JOBS, LINES, LETTER, JOB_MAX, CARD_MAX, RANK_TH, keyOf, linesOfKey, jobNow, lvText, placeWhy, placeCard, takeCard, wearCards, jobLines, cardCount, jobTier, ultReady, growth, foundCount, jobNeed, jobLevel, jobOpen, jobWhy, gainJob, jobCombat, jobsOf, BASE_HP, HP_PER, BASE_ST, ST_PER, LEVEL_CARDS, KIND_ATK, ZONE_RECIPES, heroLevel, loseHeroXp, heroMaxHp, heroMaxStamina, heroNeed, allyNeed, sync, gainHero, gainAlly, allyAtk, stars, starText, weaponAtk, equipped, heroCombat, battleHero, battleParam, foeScale, recipeMissing, spendRecipe, battleXp, statsHtml };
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
    Promise.resolve(root.StarterKit.unlock(next.cards, next.level === 'quest' ? { kicker: next.title, title: 'การ์ดใหม่จากเควส' } : CH ? { kicker: '✷ แก่นโกลาหล · Grat', title: 'การ์ดธาตุโกลาหล', text: 'สะสมแก่นจากมอนวิวัฒน์ครบตามกำหนด · ความโกลาหลตอบรับคุณ' } : J ? { kicker: 'อาชีพ ' + J.icon + ' ' + J.name, title: next.ult ? 'ท่าสุดยอด' : 'ทักษะประจำคลาส', text: next.ult ? 'แจกให้เองในทุกการต่อสู้เมื่อเป็น Master Lv.10 ที่การ์ดใบแรกเป็น ' + J.name + ' · ใช้ได้ครั้งเดียวต่อการต่อสู้' : root.TacticsDecks?.JOB_LINE?.[next.cards[0]?.id]?.[1] ? 'ใช้ได้เมื่อมีการ์ดคลาส ' + J.name + ' อยู่ในช่องใดช่องหนึ่ง' : 'เรียนแล้วติดตัว ใช้ได้แม้เปลี่ยนอาชีพ' } : { kicker: 'เลเวลอัป · Lv.' + next.level, title: 'การ์ดใหม่จากประสบการณ์', text: 'HP สูงสุด ' + heroMaxHp(next.level) + ' · แรงสูงสุด ' + heroMaxStamina(next.level) })).finally(() => { showing = false });
  }, 1500);
})(typeof globalThis !== 'undefined' ? globalThis : this);
