// v11 adventure data: items, goods, event cards and area info (names, enemies, themes). Pure data (no UI).
// v94.02: the old branching area maps (GRAPH/FIXED/POOL/QUESTS/NODE_TYPES) were deleted with the old adventure — journeys use the world map.
// Elements (all cards carry one): fire water light dark wind ice earth nature chaos fusion
window.ADVENTURE_DATA=(function(){
// ---------- consumables: used on the area map (bag) or in battle (3 random from the bag each turn, use 1) ----------
const CONSUMABLES={
 potion:{name:'ยาฟื้นฟู',element:'water',rarity:'common',kind:'ฟื้นฟู',use:'ทุกที่',hp:25,stamina:0,price:20,text:'ฟื้น HP 25'},
 bigPotion:{name:'ยาฟื้นฟูชั้นดี',element:'nature',rarity:'good',kind:'ฟื้นฟู',use:'ทุกที่',hp:50,stamina:0,price:45,text:'ฟื้น HP 50'},
 tonic:{name:'ชาเรี่ยวแรง',element:'fire',rarity:'common',kind:'ฟื้นฟู',use:'ทุกที่',hp:0,stamina:40,price:15,text:'ฟื้นแรง 40'},
 smallPumpkin:{name:'ฟักทองลูกเล็ก',element:'earth',rarity:'good',kind:'ฟื้นฟู',use:'ทุกที่',hp:30,stamina:30,price:14,text:'ฟื้น HP 30 และแรง 30 · ของขวัญจากฮิลดา'},
 mayBread:{name:'ขนมปังป้าเมย์',element:'earth',rarity:'common',kind:'ฟื้นฟู',use:'ทุกที่',hp:10,stamina:20,price:8,gift:true,art:'mayBread',text:'ฟื้น HP 10 และแรง 20 · ขนมปังป้าเมย์ที่แม่นับไว้ให้ 4 ก้อนก่อนออกจากบ้าน'},   /* v98.1022 · the 4 loaves of the prologue morning (js/story-data.js: "แม่นับขนมปังไว้แล้ว สี่ก้อน") · picture = the travel bread's until its own is made */
 momWater:{name:'น้ำดื่มจากแม่',element:'water',rarity:'common',kind:'ฟื้นฟู',use:'ทุกที่',hp:0,stamina:30,price:6,gift:true,text:'ฟื้นแรง 30 · น้ำต้มสุกใส่ขวดแก้วที่แม่เตรียมให้'},
 returnFlare:{name:'พลุเรียกเกวียน',element:'wind',rarity:'good',kind:'อื่นๆ',use:'แผนที่',price:60,noLoot:true,text:'ใช้บนแผนที่โลก: ยิงพลุเรียกเกวียนพากลับหมู่บ้านเฟิร์นเวลทันที · ใช้แล้วหมดไป (ไม่มีปุ่มกลับบ้านแล้ว — เดินกลับเองหรือใช้พลุ)'},
 bread:{name:'ขนมปังเดินทาง',element:'earth',rarity:'common',kind:'ฟื้นฟู',use:'ทุกที่',hp:10,stamina:20,price:8,text:'ฟื้น HP 10 และแรง 20'},
 firebomb:{name:'ระเบิดไฟ',element:'fire',rarity:'good',kind:'โจมตี',use:'ต่อสู้',damage:22,range:4,price:30,text:'ขว้างใส่ศัตรูในระยะ 4 ช่อง ความเสียหาย 22'},
 iceBomb:{name:'ระเบิดน้ำแข็ง',element:'ice',rarity:'good',kind:'โจมตี',use:'ต่อสู้',damage:18,range:4,price:32,text:'ขว้างใส่ศัตรูในระยะ 4 ช่อง ความเสียหาย 18 · น้ำตื้นกลายเป็นน้ำแข็ง'},
 elixir:{name:'น้ำอมฤต',element:'light',rarity:'rare',kind:'ฟื้นฟู',use:'ทุกที่',hp:80,stamina:50,price:90,text:'ฟื้น HP 80 และแรง 50'},
 energyDrink:{name:'น้ำผึ้งป่าเข้มข้น',element:'nature',rarity:'good',kind:'ฟื้นฟู',use:'ทุกที่',hp:0,stamina:70,price:26,text:'ฟื้นแรง 70'},
 mushroomSoup:{name:'ซุปเห็ดอุ่น ๆ',element:'earth',rarity:'common',kind:'ฟื้นฟู',use:'ทุกที่',hp:20,stamina:30,price:14,text:'ฟื้น HP 20 และแรง 30'},
 thunderJar:{name:'โถสายฟ้า',element:'wind',rarity:'good',kind:'โจมตี',use:'ต่อสู้',damage:20,range:4,price:30,text:'ปาใส่ศัตรูในระยะ 4 ช่อง ความเสียหาย 20'},
 holyWater:{name:'น้ำมนต์',element:'light',rarity:'good',kind:'โจมตี',use:'ต่อสู้',damage:24,range:3,price:34,text:'สาดใส่ศัตรูในระยะ 3 ช่อง ความเสียหาย 24 (ธาตุแสง)'},
 poisonDart:{name:'ลูกดอกพิษ',element:'nature',rarity:'common',kind:'โจมตี',use:'ต่อสู้',damage:14,range:5,price:16,text:'ยิงไกล 5 ช่อง ความเสียหาย 14'},
 stoneSkin:{name:'ยาผิวศิลา',element:'earth',rarity:'good',kind:'เสริมพลัง',use:'ต่อสู้',guard:30,price:36,text:'ได้เกราะกันความเสียหาย 30'},
 guardCharm:{name:'เครื่องรางคุ้มกัน',element:'light',rarity:'good',kind:'เสริมพลัง',use:'ต่อสู้',guard:20,price:28,text:'ได้เกราะกันความเสียหาย 20'},
 bandage:{name:'ผ้าพันแผลสะอาด',element:'nature',rarity:'common',kind:'ฟื้นฟู',use:'ทุกที่',hp:16,stamina:0,price:12,text:'ฟื้น HP 16 · ในสนามรบล้างสถานะผิดปกติด้วย'},
 antidote:{name:'ยาถอนพิษ',element:'water',rarity:'good',kind:'ฟื้นฟู',use:'ทุกที่',hp:6,stamina:0,price:22,text:'ฟื้น HP 6 · ในสนามรบล้างพิษ ไหม้ ใบ้ และสถานะอื่นทั้งหมด'},
 smokeBomb:{name:'ระเบิดควัน',element:'dark',rarity:'good',kind:'เสริมพลัง',use:'ต่อสู้',price:28,text:'ในสนามรบ: หลบการโจมตีครั้งถัดไปที่โดนตี'},
 whetstone:{name:'หินลับมีด',element:'earth',rarity:'common',kind:'เสริมพลัง',use:'ต่อสู้',price:18,text:'ในสนามรบ: การโจมตีครั้งถัดไปแรงขึ้น ×1.6'},
 oilFlask:{name:'ขวดน้ำมันไฟ',element:'fire',rarity:'good',kind:'โจมตี',use:'ต่อสู้',damage:12,range:3,price:26,text:'สาดใส่ศัตรูในระยะ 3 ช่อง ความเสียหาย 12 · ลามถึงศัตรูข้างเคียง · ติดไหม้'},
 antiShock:{name:'ยาแก้ชา',element:'nature',rarity:'common',kind:'เสริมพลัง',use:'ต่อสู้',price:18,text:'ในสนามรบ: ล้างสถานะผิดปกติ และได้เกราะ 6'},
 antiSilence:{name:'ลูกอมแก้ใบ้',element:'nature',rarity:'common',kind:'เสริมพลัง',use:'ต่อสู้',price:20,text:'ในสนามรบ: ล้างสถานะผิดปกติ และฟื้นแรง 15'},
 wakeSalt:{name:'เกลือปลุกสติ',element:'light',rarity:'common',kind:'เสริมพลัง',use:'ต่อสู้',price:16,text:'ในสนามรบ: ล้างสถานะผิดปกติ (หลับ แข็ง ชา ใบ้ ฯลฯ)'},
 echoBell:{name:'กระดิ่งเรียกสติ',element:'light',rarity:'good',kind:'เสริมพลัง',use:'ต่อสู้',price:26,text:'ในสนามรบ: ฟื้นแรง 30 และล้างสถานะผิดปกติ'},
 guardBalm:{name:'ยาทาเกราะแข็ง',element:'earth',rarity:'common',kind:'เสริมพลัง',use:'ต่อสู้',price:30,text:'ได้เกราะกันความเสียหาย 14'},
 mendKit:{name:'ชุดเย็บแผลเดินทาง',element:'nature',rarity:'good',kind:'ฟื้นฟู',use:'ทุกที่',hp:20,stamina:0,price:36,text:'ฟื้น HP 20 · ในสนามรบล้างสถานะผิดปกติด้วย'},
 bigStew:{name:'ซุปเนื้อเต็มชาม',element:'earth',rarity:'good',kind:'ฟื้นฟู',use:'ทุกที่',hp:30,stamina:0,price:32,text:'ฟื้น HP 30'},
 sleepDart:{name:'ลูกดอกกล่อมหลับ',element:'water',rarity:'good',kind:'โจมตี',use:'ต่อสู้',damage:6,range:4,price:22,text:'ยิงไกล 4 ช่อง ความเสียหาย 6 · ทำให้หลับ 60% (ถูกตีแล้วตื่น)'},
 glueFlask:{name:'ขวดกาวเหนียว',element:'nature',rarity:'good',kind:'โจมตี',use:'ต่อสู้',damage:4,range:3,price:24,text:'สาดใส่ศัตรูในระยะ 3 ช่อง ความเสียหาย 4 · ตรึงเดิน 90%'},
 hasteDust:{name:'ผงเร่งฝีเท้า',element:'wind',rarity:'common',kind:'เสริมพลัง',use:'ต่อสู้',price:24,text:'ในสนามรบ: เดินได้เพิ่ม 2 ช่องในเทิร์นนี้'},
 hookRope:{name:'เชือกเกี่ยวเหล็ก',element:'earth',rarity:'good',kind:'โจมตี',use:'ต่อสู้',damage:4,range:3,price:26,text:'เกี่ยวศัตรูในระยะ 3 ช่อง ความเสียหาย 4 · ลากเข้ามาหา 2 ช่อง'},
 bangPetard:{name:'ประทัดไล่สัตว์',element:'fire',rarity:'common',kind:'เสริมพลัง',use:'ต่อสู้',price:20,text:'ในสนามรบ: เสียงดังไล่ศัตรูที่ยืนติดตัวถอยไป 1 ช่อง (ชนของข้างหลัง −6)'},
 thornCloak:{name:'เสื้อคลุมหนาม',element:'earth',rarity:'good',kind:'เสริมพลัง',use:'ต่อสู้',price:34,text:'ในสนามรบ: ป้องกัน 10 · ศัตรูที่ตีประชิดโดนหนาม −4 (3 ครั้ง)'},
 emberOil:{name:'น้ำมันลุกไหม้',element:'fire',rarity:'good',kind:'เสริมพลัง',use:'ต่อสู้',price:28,text:'ทาอาวุธ: การ์ดโจมตีใบถัดไปที่โดนเป้า ทำให้ติดไหม้ 70%'},
 frostSalve:{name:'ขี้ผึ้งเยือกเย็น',element:'ice',rarity:'good',kind:'เสริมพลัง',use:'ต่อสู้',price:28,text:'ทาอาวุธ: การ์ดโจมตีใบถัดไปที่โดนเป้า ทำให้แข็ง 40%'},
 venomOil:{name:'น้ำมันพิษ',element:'nature',rarity:'good',kind:'เสริมพลัง',use:'ต่อสู้',price:28,text:'ทาอาวุธ: การ์ดโจมตีใบถัดไปที่โดนเป้า ทำให้ติดพิษ 90%'},
 focusTea:{name:'ชาตั้งสมาธิ',element:'light',rarity:'common',kind:'เสริมพลัง',use:'ต่อสู้',price:22,text:'ในสนามรบ: การ์ดธาตุ/เวทใบถัดไปแรงขึ้น ×1.3'},
 wardTag:{name:'ป้ายเครื่องรางม่านกัน',element:'light',rarity:'rare',kind:'เสริมพลัง',use:'ต่อสู้',price:38,text:'ในสนามรบ: หลบการโจมตีครั้งถัดไป ทั้งตัวเองและเพื่อนที่ยืนติดตัว'},
 trapSpike:{name:'กับดักหนามพื้น',element:'earth',rarity:'good',kind:'โจมตี',use:'ต่อสู้',damage:2,range:3,price:30,text:'วางใต้ศัตรูในระยะ 3 ช่อง: ตอนมันเริ่มเทิร์นบนช่องนั้น −12 และติดเถาวัลย์ (อยู่ 3 รอบ)'},
 flareStone:{name:'หินส่องแสงวาบ',element:'light',rarity:'good',kind:'เสริมพลัง',use:'ต่อสู้',price:26,text:'ในสนามรบ: ศัตรูในรัศมี 2 ช่องรอบตัวอ่อนแรง (ตีเบาลง 25%)'},
 shareBrew:{name:'ยาหม้อแบ่งกันดื่ม',element:'nature',rarity:'good',kind:'ฟื้นฟู',use:'ต่อสู้',price:40,text:'ในสนามรบ: ฟื้น HP 12 ให้ตัวเองและเพื่อนที่ยืนติดตัว'},
 teamTonic:{name:'ยาล้างพิษหม้อใหญ่',element:'nature',rarity:'good',kind:'ฟื้นฟู',use:'ต่อสู้',price:34,text:'ในสนามรบ: ล้างสถานะผิดปกติให้ตัวเองและเพื่อนที่ยืนติดตัว'},
 rallyHorn:{name:'แตรปลุกใจ',element:'wind',rarity:'good',kind:'เสริมพลัง',use:'ต่อสู้',price:42,text:'ในสนามรบ: ตัวเองและเพื่อนในระยะ 2 ช่อง ตีครั้งถัดไปแรงขึ้น ×1.25'},
 fatherArrow:{name:'ลูกธนูของพ่อ',element:'wind',rarity:'rare',kind:'เสริมพลัง',use:'ต่อสู้',price:0,noLoot:true,text:'ในสนามรบ: เรนกลับมาช่วย 3 รอบ · ใช้ได้ครั้งเดียวในเกม'},   /* v98.1801 · left behind by Ren when he is let go (js/bond-dark.js) */
 firstPage:{name:'หน้าสมุดหน้าแรก',element:'light',rarity:'rare',kind:'เสริมพลัง',use:'ต่อสู้',price:0,noLoot:true,text:'ในสนามรบ: มิลกลับมาช่วย 3 รอบ · ใช้ได้ครั้งเดียวในเกม'},   /* v98.1806 · from Mil, if he goes away on good terms */
 lastWrap:{name:'ผ้าพันแผลผืนสุดท้าย',element:'earth',rarity:'rare',kind:'เสริมพลัง',use:'ต่อสู้',price:0,noLoot:true,text:'ในสนามรบ: ออร์ลากลับมาช่วย 3 รอบ · ใช้ได้ครั้งเดียวในเกม'},   /* v98.1805 · from Orla, if she goes away on good terms */
 everLamp:{name:'ตะเกียงที่ไม่ดับ',element:'fire',rarity:'rare',kind:'เสริมพลัง',use:'ต่อสู้',price:0,noLoot:true,text:'ในสนามรบ: โอลเวนกลับมาช่วย 3 รอบ · ใช้ได้ครั้งเดียวในเกม'},   /* v98.1804 · from Olwen, if he goes away on good terms */
 unopenedBox:{name:'กล่องที่ไม่เคยเปิด',element:'arcane',rarity:'rare',kind:'เสริมพลัง',use:'ต่อสู้',price:0,noLoot:true,text:'ในสนามรบ: นาเดียกลับมาช่วย 3 รอบ · ใช้ได้ครั้งเดียวในเกม'},   /* v98.1803 · from Nadia, if she goes away on good terms */
 tracedSheet:{name:'กระดาษคัดลายแผ่นแรก',element:'arcane',rarity:'rare',kind:'เสริมพลัง',use:'ต่อสู้',price:0,noLoot:true,text:'ในสนามรบ: ลูน่ากลับมาช่วย 3 รอบ · ใช้ได้ครั้งเดียวในเกม'},   /* v98.1802 · from Luna, if she goes away on good terms */
 huntHorn:{name:'เขาสัตว์เป่าเรียก',element:'earth',rarity:'rare',kind:'เสริมพลัง',use:'ต่อสู้',price:0,noLoot:true,text:'ในสนามรบ: เบิร์กกลับมาช่วย 3 รอบ · ใช้ได้ครั้งเดียวในเกม'},   /* the same from Berg */
 seventhPile:{name:'เหรียญกองที่เจ็ด',element:'water',rarity:'rare',kind:'เสริมพลัง',use:'ต่อสู้',price:0,noLoot:true,text:'ในสนามรบ: ซิกริดกลับมาช่วย 3 รอบ · ใช้ได้ครั้งเดียวในเกม'},   /* v98.1799 · left behind by Sigrid when she is let go (js/bond-dark.js) */
 oldWoodSword:{name:'ดาบไม้เล่มเก่า',element:'wind',rarity:'rare',kind:'เสริมพลัง',use:'ต่อสู้',price:0,noLoot:true,text:'ในสนามรบ: เคียร์กลับมาช่วย 3 รอบ · ใช้ได้ครั้งเดียวในเกม'},   /* v98.1798 · left behind by Kier when he is let go (js/bond-dark.js) */
 guardWhistle:{name:'นกหวีดยาม',element:'earth',rarity:'rare',kind:'เสริมพลัง',use:'ต่อสู้',price:0,noLoot:true,text:'ในสนามรบ: บรัมกลับมาช่วย 3 รอบ · ใช้ได้ครั้งเดียวในเกม'},   /* v98.1796 · left behind by Bram when he is let go (js/bond-dark.js) */
 groundNail:{name:'ตะปูยึดพื้น',element:'earth',rarity:'common',kind:'เสริมพลัง',use:'ต่อสู้',price:28,text:'ในสนามรบ: ไม่ถูกผลักหรือดึง 2 รอบ'},
 flashPowder:{name:'ผงแสงวาบ',element:'light',rarity:'good',kind:'โจมตี',use:'ต่อสู้',damage:6,range:3,price:24,text:'ในระยะ 3 ช่อง ความเสียหาย 6 · ทำให้ศัตรูตาพร่าพลาดเทิร์นถัดไป'}
};
// ---------- goods: sell at the market or hand in for quests ----------
const GOODS={
 glowCrystal:{name:'ผลึกเรืองแสง',element:'fusion',rarity:'good',use:'เควส · ทำโคม',price:20,art:'glowCrystal',text:'ผลึกจากอุโมงค์ที่อุ่นเมื่อแตะ · ใช้ทำโคมไฟเทศกาลที่โรงตีเหล็ก'},   /* v98.1022 · "ได้รับ ผลึกเรืองแสง ×3" (cave quest) — was only a counter (story.crystals), now a card in the book */
 wolfFang:{name:'เขี้ยวหมาป่า',element:'dark',rarity:'common',use:'ขาย',price:12,text:'ของป่าที่พ่อค้ารับซื้อ'},
 herb:{name:'สมุนไพรป่า',element:'nature',rarity:'common',use:'ขาย',price:10,text:'ร้านยาในหมู่บ้านต้องการเสมอ'},
 oldCoin:{name:'เหรียญโบราณ',element:'light',rarity:'good',use:'สะสม',price:40,text:'เหรียญจากยุคก่อน มีราคาสำหรับนักสะสม'},
 batWing:{name:'ปีกค้างคาว',element:'dark',rarity:'common',use:'ขาย',price:8,text:'ใช้ปรุงยา'},
 crystalShard:{name:'เศษผลึกแร่',element:'fusion',rarity:'good',use:'ขาย',price:25,text:'ผลึกที่เปล่งแสงจากเหมืองลึก'},
 swampHerb:{name:'สมุนไพรหนองน้ำ',element:'nature',rarity:'common',use:'ขาย',price:14,text:'ใช้ทำยาถอนพิษ'},
 pearl:{name:'ไข่มุกทะเล',element:'water',rarity:'good',use:'ขาย',price:35,text:'ไข่มุกเม็ดงามจากชายฝั่ง'},
 driftwood:{name:'ไม้ทะเล',element:'wind',rarity:'common',use:'ขาย',price:9,text:'ไม้แห้งเค็มจากซากเรือ'},
 frostFur:{name:'ขนสัตว์หิมะ',element:'ice',rarity:'common',use:'ขาย',price:16,text:'ขนนุ่มกันหนาว ช่างตัดเสื้อชอบมาก'},
 iceCore:{name:'แก่นน้ำแข็ง',element:'ice',rarity:'good',use:'ขาย',price:32,text:'ผลึกเย็นเฉียบที่ไม่ละลาย'},
 boneCharm:{name:'เครื่องรางกระดูก',element:'dark',rarity:'common',use:'ขาย',price:13,text:'ของขลังจากซากวิหาร'},
 soulGem:{name:'อัญมณีวิญญาณ',element:'chaos',rarity:'good',use:'ขาย',price:38,text:'แสงสีม่วงวนอยู่ข้างใน'},
 mirrorShard:{name:'ผลึกสะท้อน',element:'light',rarity:'rare',use:'สะสม',price:150,text:'ของที่ระลึกจากเพื่อนตัวเล็กที่กลับป่าไปแล้ว · ไม่ใช่การ์ด'},
 sporeCap:{name:'หมวกเห็ดพิษ',element:'nature',rarity:'common',use:'ขาย',price:9,text:'หมวกเห็ดสีสดจากป่า ร้านยารับซื้อไปสกัดพิษ'},
 spiderSilk:{name:'ใยแมงมุม',element:'nature',rarity:'common',use:'ขาย',price:11,text:'ใยเหนียวที่ช่างทำเชือกชอบ'},bearPelt:{name:'หนังหมี',element:'earth',rarity:'common',use:'ขาย',price:16,text:'หนังหนาขนแน่น ช่างเครื่องหนังให้ราคาดี'},boarTusk:{name:'งาหมูป่า',element:'earth',rarity:'common',use:'ขาย',price:12,text:'งาโค้งแข็ง ใช้ทำด้ามมีดหรือเครื่องราง'},antlerIce:{name:'เขาเยือกแข็ง',element:'ice',rarity:'common',use:'ขาย',price:15,text:'เขากวางที่เย็นเฉียบแม้วางไว้ในห้องอุ่น'},crocHide:{name:'หนังจระเข้',element:'water',rarity:'common',use:'ขาย',price:15,text:'หนังเป็นเกล็ดแข็ง กันน้ำได้ดี'},quill:{name:'หนามเม่น',element:'earth',rarity:'common',use:'ขาย',price:9,text:'หนามแข็งปลายแหลม ช่างทำเข็มชอบใช้'},leechSkin:{name:'หนังปลิงเหนียว',element:'water',rarity:'common',use:'ขาย',price:8,text:'หนังลื่นเหนียว ใช้ทำถุงกันน้ำ'},crabClaw:{name:'ก้ามปู',element:'water',rarity:'common',use:'ขาย',price:12,text:'ก้ามหนาแข็ง ข้างในมีเนื้อหวาน'},gladeCore:{name:'แก่นป่า',element:'nature',rarity:'uncommon',use:'ขาย',price:40,text:'แกนไม้แข็งที่ยังอุ่น เหมือนมีบางอย่างเต้นอยู่ข้างใน'},bogCore:{name:'แก่นหนอง',element:'water',rarity:'uncommon',use:'ขาย',price:40,text:'ก้อนเนื้อเหนียวที่หดตัวเมื่อโดนแสง'},centipedeShell:{name:'ปล้องตะขาบ',element:'earth',rarity:'common',use:'ขาย',price:12,text:'ปล้องเปลือกแข็งเงา ใช้ทำกระดุมหรือเครื่องประดับ'},
 rockBit:{name:'เศษหิน',element:'earth',rarity:'common',use:'ขาย',price:7,text:'เศษหินแข็งจากเนินเขา ใช้ผสมยาทา'},
 scorpionTail:{name:'หางแมงป่อง',element:'earth',rarity:'common',use:'ขาย',price:14,text:'ปลายหางที่ยังมีพิษ ต้องจับด้วยถุงมือ'},
 wispAsh:{name:'ขี้เถ้าพราย',element:'fire',rarity:'common',use:'ขาย',price:10,text:'ผงเถ้าอุ่น ๆ ที่เหลือจากดวงไฟในบึง'},
 owlFeather:{name:'ขนนกเค้า',element:'ice',rarity:'common',use:'ขาย',price:12,text:'ขนที่นุ่มจนเงียบ ช่างทำหมอนชอบ'},
 /* v98.1438 · MA5 (ผู้สร้างเลือก "ของใหม่ 3 ชิ้น" 5 ธ.ค. 2026): ของดรอปเฉพาะของศัตรูหิมะ · ภาพ assets/cards/item/<key>.webp ยังไม่มี (docs/ART-NEEDED-TH.md) */
 frostFang:{name:'เขี้ยวน้ำแข็ง',element:'ice',rarity:'common',use:'ขาย',price:18,text:'เขี้ยวจ่าฝูงที่มีน้ำแข็งเกาะไม่ยอมละลาย'},
 koboldLamp:{name:'ตะเกียงโคโบลด์แตก',element:'ice',rarity:'common',use:'ขาย',price:14,text:'ตะเกียงใบเล็กที่โคโบลด์หิมะถือส่องทาง'},
 yetiHorn:{name:'เขาเยติ',element:'ice',rarity:'good',use:'ขาย',price:40,text:'เขาโค้งหนักจากเยติ ช่างทำเครื่องมือชอบ'},
 oldHeart:{name:'แก่นไม้เฒ่า',element:'nature',rarity:'rare',use:'สะสม',price:60,text:'แก่นไม้จากเจ้าไม้เฒ่าในอุโมงค์เก่า หนักกว่าที่ขนาดบอก ช่างตีทำได้ชิ้นเดียว'},
 relic:{name:'ตราประทับหัวหน้า',element:'chaos',rarity:'rare',use:'เควส',price:60,text:'หลักฐานการปราบหัวหน้าพื้นที่'}};
/* v98.478 · ชิ้นส่วนหายากของมอนแต่ละชนิด (Canon D): ชื่อม่วง + สัญลักษณ์ ❖ แทนคำว่า "(มายา)" · ขายได้ ส่งเควสได้ และ Mip กินแล้วหาย (maya:true) */
const MAYA_OF={hunger:'mayaHunger',murk:'mayaMurk',wolf:'mayaWolf',shadowWolf:'mayaShadowWolf',frostWolf:'mayaFrostWolf',yeti:'mayaYeti',bat:'mayaBat',gull:'mayaGull',bandit:'mayaBandit',slime:'mayaSlime',kobold:'mayaKobold',snowKobold:'mayaSnowKobold',golem:'mayaGolem',sporeCap:'mayaSporeCap',webSpinner:'mayaWebSpinner',forestBear:'mayaBear',charger:'mayaBoar',iceStag:'mayaIceStag',swampCroc:'mayaCroc',thornHog:'mayaQuill',gladeStag:'mayaGlade',bogMother:'mayaBog',leech:'mayaLeech',sandCrab:'mayaCrab',sandCentipede:'mayaCentipede',rockApe:'mayaRockApe',stoneScorpion:'mayaScorpion',wisp:'mayaWisp',snowOwl:'mayaOwl'};
const MAYA_GOODS={
 mayaWolf:{name:'❖ เขี้ยวเรืองรอง',element:'dark',price:70,text:'เขี้ยวหมาป่าที่ยังมีประกายแปลก ๆ ซ่อนอยู่ข้างใน'},
 mayaShadowWolf:{name:'❖ ขนเงาไม่สะท้อนแสง',element:'dark',price:95,text:'ขนที่ดูดแสงรอบตัวไปหมด'},
 mayaFrostWolf:{name:'❖ เกล็ดน้ำแข็งฝูงนำ',element:'ice',price:110,text:'เกล็ดเย็นที่ไม่ละลายแม้ถือไว้ในมือ'},
 mayaYeti:{name:'❖ กรงเล็บหิมะลึก',element:'ice',price:120,text:'กรงเล็บหนักและเย็น มีลวดลายคล้ายรอยแตกของน้ำแข็ง'},
 mayaBat:{name:'❖ เยื่อปีกใส',element:'dark',price:60,text:'เยื่อบางจนมองทะลุได้ มีเส้นสีม่วงจาง ๆ'},
 mayaGull:{name:'❖ ขนนกคลื่นลม',element:'wind',price:60,text:'ขนที่สั่นเบา ๆ เหมือนได้ยินเสียงทะเล'},
 mayaBandit:{name:'❖ ตราเหรียญร้อยมือ',element:'light',price:85,text:'เหรียญเก่าที่เหมือนผ่านมือคนมานับไม่ถ้วน'},
 mayaSlime:{name:'❖ ก้อนเมือกนิ่ง',element:'nature',price:75,text:'เมือกที่แข็งตัวเป็นก้อน ข้างในมีบางอย่างเต้นช้า ๆ'},
 mayaKobold:{name:'❖ เสี้ยวผลึกคนขุด',element:'fusion',price:90,text:'เสี้ยวผลึกที่สะท้อนแสงตะเกียงเป็นสีม่วง'},
 mayaSnowKobold:{name:'❖ ตะขอน้ำแข็งเหมือง',element:'ice',price:100,text:'ตะขอเหล็กเคลือบน้ำแข็งที่ไม่ยอมละลาย'},
 mayaHunger:{name:'❖ ผลึกหิวจาง',element:'dark',price:260,text:'เศษของก้อนหิวที่ยังเย็นเฉียบ — ของที่ใครก็อยากได้ แต่ไม่มีใครอยากถือนาน'},
 mayaMurk:{name:'❖ เสี้ยวทมิฬ',element:'dark',price:105,text:'เศษเงามืดจากสัตว์ที่ถูกรอยทมิฬ ยังเต้นเบา ๆ เหมือนมีชีวิต'},
 mayaSporeCap:{name:'❖ เกสรสปอร์เรืองแสง',element:'nature',price:75,text:'ผงสปอร์ที่เรืองจาง ๆ ในที่มืด'},
 mayaWebSpinner:{name:'❖ ใยเหนียวสะท้อนแสง',element:'nature',price:80,text:'ใยที่เหนียวจนมีดสั้นตัดไม่ขาด'},mayaBear:{name:'❖ กรงเล็บหนาหนัก',element:'earth',price:90,text:'กรงเล็บที่ใหญ่ผิดปกติ หนักจนต้องใช้สองมือถือ'},mayaBoar:{name:'❖ งาแตกลาย',element:'earth',price:80,text:'งาที่แตกเป็นลายเหมือนสายฟ้า'},mayaIceStag:{name:'❖ ปลายเขาใส',element:'ice',price:90,text:'ปลายเขาใสเหมือนแก้ว ไม่ละลาย'},mayaCroc:{name:'❖ ฟันใหญ่ขาดครึ่ง',element:'water',price:85,text:'ฟันใหญ่เท่านิ้วโป้ง แตกครึ่งแต่ยังคม'},mayaGlade:{name:'❖ เขาประดับใบ',element:'nature',price:140,text:'เขากวางที่มีใบไม้งอกออกมาตามกิ่ง'},mayaBog:{name:'❖ ถุงดูดชั้นใน',element:'water',price:140,text:'ถุงบางใสที่ยังบีบตัวเองช้า ๆ'},mayaQuill:{name:'❖ หนามเรืองสีเข้ม',element:'earth',price:70,text:'หนามที่มีประกายสีเข้มตามแนวยาว'},mayaLeech:{name:'❖ ปมดูดเลือดแข็ง',element:'water',price:70,text:'ปมแข็งที่ยังดูดติดผิวหนังได้แม้แห้งแล้ว'},mayaCrab:{name:'❖ เปลือกแข็งลาย',element:'water',price:80,text:'เปลือกที่มีลายวนเหมือนคลื่น'},mayaCentipede:{name:'❖ ปล้องเรืองใต้แสงจันทร์',element:'earth',price:85,text:'ปล้องที่เรืองแสงจาง ๆ เมื่อโดนแสงจันทร์'},
 mayaRockApe:{name:'❖ ก้อนหินกลมเกลี้ยง',element:'earth',price:85,text:'ก้อนหินที่กลมเกินกว่าจะเป็นธรรมชาติ'},
 mayaScorpion:{name:'❖ เหล็กไนใส',element:'earth',price:90,text:'เหล็กไนใสเหมือนแก้ว มีของเหลวสีม่วงอยู่ข้างใน'},
 mayaWisp:{name:'❖ ประกายกลมลอย',element:'fire',price:85,text:'ประกายที่ลอยค้างกลางอากาศจนกว่าจะถูกจับ'},
 mayaOwl:{name:'❖ ขนปลายนุ่มเงียบ',element:'ice',price:80,text:'ขนปลายเย็นที่ไม่ส่งเสียงแม้ถูกลม'},
 mayaGolem:{name:'❖ หัวใจหินร้าว',element:'earth',price:130,text:'ก้อนหินที่มีรอยร้าวเรืองแสงจาง ๆ'}};
for(const [k,g] of Object.entries(MAYA_GOODS))GOODS[k]={rarity:'rare',use:'ขาย · เควส · ให้ Mip',maya:true,...g};
if(window.Chaos)Object.assign(GOODS,window.Chaos.GOODS);/* v98.66 · แก่นโกลาหลจากมอนวิวัฒน์ (js/chaos.js) */
// ---------- event cards: use from the bag → a story modal with choices → card disappears ----------
const EVENT_CARDS={
 treasureMap:{name:'แผนที่สมบัติเก่า',element:'earth',rarity:'good',kind:'สมบัติ',area:'ทุกที่',minutes:20,text:'ตามรอยแผนที่ไปหาของที่ซ่อนไว้'},
 oldShrine:{name:'ศาลเจ้าร้าง',element:'light',rarity:'common',kind:'พักผ่อน',area:'ทุกที่',minutes:30,text:'สถานที่สงบสำหรับพักและอธิษฐาน'},
 merchant:{name:'นกหวีดพ่อค้าเร่',element:'wind',rarity:'common',kind:'พ่อค้า',area:'ทุกที่',minutes:10,text:'เรียกพ่อค้าเร่มาซื้อขายกลางทาง'},
 howl:{name:'เสียงหอนในความมืด',element:'dark',rarity:'good',kind:'ต่อสู้',area:'ป่า',minutes:10,text:'ตามเสียงไปเจอฝูงศัตรู — ชนะแล้วได้ของดี'},
 lostMiner:{name:'คนงานเหมืองหลงทาง',element:'earth',rarity:'common',kind:'เควส',area:'เหมือง',minutes:20,text:'ช่วยคนงานที่ติดอยู่ในอุโมงค์'},
 hotSpring:{name:'บ่อน้ำพุร้อน',element:'fire',rarity:'common',kind:'พักผ่อน',area:'ภูเขาหิมะ',minutes:30,text:'ไอน้ำอุ่นท่ามกลางหิมะ'},
 shipwreck:{name:'ซากเรือเกยตื้น',element:'water',rarity:'good',kind:'สมบัติ',area:'ชายฝั่ง',minutes:20,text:'เรือสินค้าแตกบนโขดหิน อาจมีของหลงเหลือ'},
 cursedIdol:{name:'รูปเคารพต้องสาป',element:'dark',rarity:'rare',kind:'ลึกลับ',area:'ซากวิหาร',minutes:10,text:'รูปปั้นที่จ้องมองกลับมา'},
 wanderingKnight:{name:'อัศวินพเนจร',element:'light',rarity:'good',kind:'ประลอง',area:'ทุกที่',minutes:20,text:'อัศวินท้าประลองฝีมือ'},
 fallenCart:{name:'เกวียนพลิกคว่ำ',element:'earth',rarity:'common',kind:'ช่วยเหลือ',area:'ทุกที่',minutes:20,text:'เกวียนขนแร่ล้มขวางทาง'},
 willowisp:{name:'แสงผีนำทาง',element:'light',rarity:'common',kind:'ลึกลับ',area:'บึง',minutes:20,text:'ดวงไฟลอยเรียกให้ตามไป'},
 strangeRune:{name:'อักษรรูนประหลาด',element:'chaos',rarity:'rare',kind:'ลึกลับ',area:'ทุกที่',minutes:10,text:'พลังที่ไม่รู้ว่าจะให้คุณหรือโทษ'}};
const AREAS={
 forest:{name:'ป่าตะวันออก',tier:1,exit:'east',theme:'forest',element:'nature',sky:['#1d3a2a','#3e6b45'],
  intro:'ทางเดินเข้าป่าแยกเป็นหลายเส้น เสียงหมาป่าดังมาจากที่ลึก — ผ่านไปให้ถึงต้นไม้เฒ่าที่คลั่งกลางป่า',
  types:{start:'start',a1:'fight',a2:'treasure',b1:'event',b2:'fight',b3:'quest',c1:'rest',c2:'elite',c3:'treasure',d1:'miniboss',d2:'fight',e1:'treasure',e2:'event',f1:'rest',boss:'boss'},
  enemies:{normal:['wolf','bandit','poacher'],elite:['shadowWolf'],miniboss:'alpha',boss:'treant'},
  goods:['wolfFang','herb','oldCoin'],events:['howl','oldShrine','treasureMap','merchant','strangeRune']},
 mine:{name:'เหมืองร้างทางเหนือ',tier:1,exit:'north',theme:'mine',element:'earth',sky:['#120f0d','#3a2c20'],
  intro:'อุโมงค์เหมืองแตกออกเป็นหลายสาย ลึกสุดมีแสงผลึกเรืองรอง — ราชาโกเล็มผลึกเฝ้าอยู่ที่นั่น',
  types:{start:'start',a1:'treasure',a2:'fight',b1:'fight',b2:'event',b3:'quest',c1:'elite',c2:'rest',c3:'fight',d1:'miniboss',d2:'treasure',e1:'event',e2:'fight',f1:'rest',boss:'boss'},
  enemies:{normal:['bat','kobold','slime'],elite:['foreman'],miniboss:'golem',boss:'crystalKing'},
  goods:['batWing','crystalShard','oldCoin'],events:['lostMiner','treasureMap','oldShrine','merchant','strangeRune','fallenCart','wanderingKnight']},
 // v13 areas for the remaining village exits (variant themes reuse the forest / quarry looks with their own ground and weather)
 swamp:{name:'บึงหมอกตะวันตก',tier:2,exit:'west',theme:'swamp',element:'water',sky:['#1a2a22','#3a4a3a'],
  intro:'หมอกหนาลอยต่ำเหนือบึง ทางเดินจมโคลนครึ่งแข้ง — ไฮดราบึงพิษซ่อนตัวอยู่กลางหนองลึก',
  types:{start:'start',a1:'fight',a2:'event',b1:'treasure',b2:'quest',b3:'fight',c1:'fight',c2:'rest',c3:'event',d1:'miniboss',d2:'treasure',e1:'elite',e2:'fight',f1:'rest',boss:'boss'},
  enemies:{normal:['bogSlime','mireBat','bogHunter'],elite:['swampWitch'],miniboss:'mudTroll',boss:'bogHydra'},
  goods:['swampHerb','batWing','oldCoin'],events:['willowisp','oldShrine','treasureMap','merchant','strangeRune','wanderingKnight']},
 coast:{name:'ชายฝั่งหินผาตะวันออกเฉียงใต้',tier:2,exit:'southeast',theme:'coast',element:'water',sky:['#14304a','#3e7a9a'],
  intro:'คลื่นซัดโขดหินดังสนั่น เรือโจรสลัดจอดซ่อนในอ่าว — โกเล็มปะการังตื่นขึ้นที่ปลายแหลม',
  types:{start:'start',a1:'treasure',a2:'fight',b1:'fight',b2:'event',b3:'quest',c1:'elite',c2:'treasure',c3:'fight',d1:'miniboss',d2:'rest',e1:'event',e2:'fight',f1:'rest',boss:'boss'},
  enemies:{normal:['pirate','gull','seaSlime'],elite:['corsair'],miniboss:'captainHook',boss:'coralGolem'},
  goods:['pearl','driftwood','oldCoin'],events:['shipwreck','merchant','treasureMap','fallenCart','strangeRune','wanderingKnight']},
 frost:{name:'ช่องเขาหิมะตะวันออกเฉียงเหนือ',tier:3,exit:'northeast',theme:'frost',element:'ice',sky:['#4a5a70','#a8c0d8'],
  intro:'หิมะตกไม่หยุดบนทางขึ้นเขา ลมหนาวบาดผิว — ราชินีผลึกน้ำแข็งครองยอดเขาอยู่',
  types:{start:'start',a1:'fight',a2:'treasure',b1:'event',b2:'fight',b3:'quest',c1:'rest',c2:'elite',c3:'treasure',d1:'miniboss',d2:'fight',e1:'event',e2:'treasure',f1:'rest',boss:'boss'},
  enemies:{normal:['iceWolf','frostSlime','snowKobold'],elite:['frostWolf'],miniboss:'yeti',boss:'frostQueen'},
  goods:['frostFur','iceCore','oldCoin'],events:['hotSpring','oldShrine','merchant','treasureMap','strangeRune','wanderingKnight']},
 ruins:{name:'ซากวิหารตะวันตกเฉียงใต้',tier:3,exit:'southwest',theme:'ruins',element:'dark',sky:['#1e1628','#4a3a5a'],
  intro:'เสาหินพังกระจัดกระจาย แสงวิญญาณลอยวนในความเงียบ — ราชาแห่งความว่างเปล่ารออยู่ในห้องบูชาชั้นใน',
  types:{start:'start',a1:'event',a2:'fight',b1:'fight',b2:'treasure',b3:'quest',c1:'elite',c2:'event',c3:'fight',d1:'miniboss',d2:'treasure',e1:'fight',e2:'rest',f1:'rest',boss:'boss'},
  enemies:{normal:['skeleton','wisp','cultist'],elite:['ghostKnight'],miniboss:'gargoyle',boss:'voidKing'},
  goods:['boneCharm','soulGem','oldCoin'],events:['cursedIdol','oldShrine','strangeRune','treasureMap','merchant','wanderingKnight']}};
return {CONSUMABLES,GOODS,EVENT_CARDS,AREAS,MAYA_OF};
})();
