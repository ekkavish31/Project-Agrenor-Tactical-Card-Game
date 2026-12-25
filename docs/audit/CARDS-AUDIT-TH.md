# รายงานตรวจการ์ด · มอนสเตอร์ · ไอเทม (Master Audit ข้อ 1ซ)

> สร้างโดย `node tools/audit-cards.cjs --write` · 2026-12-25 · รายงานอย่างเดียว ไม่แก้ข้อมูลเกม · skill `.claude/skills/card-authoring/SKILL.md` · ✗ = ต้องแก้ · ⚠ = ผู้สร้าง/คนอ่านตัดสิน

## สรุป
- การ์ด 131 (ต่อสู้ 121 · เดิน 10) · มีภาพจริง 119 · ไม่พบทางได้ 0 · มอนสเตอร์ 49 · ไอเทม 123
- **✗ 0** · ⚠ 209

| หมวด | ✗ | ⚠ |
|---|---|---|
| C1 กติกาในสนาม | 0 | 0 |
| C2 ชื่อการ์ด | 0 | 0 |
| C3 ข้อความ/เรื่อง | 0 | 118 |
| C4 ภาพการ์ด | 0 | 12 |
| C5 ทางได้ | 0 | 0 |
| C6 id ที่ไม่มีจริง | 0 | 0 |
| M1 ชื่อมอนสเตอร์ | 0 | 0 |
| M2 ภาพมอนสเตอร์ | 0 | 39 |
| M3 ที่เกิด | 0 | 0 |
| I1 ชื่อไอเทม | 0 | 0 |
| I2 เรื่องไอเทม | 0 | 40 |
| I3 ทางได้/ใช้ไอเทม | 0 | 0 |

## C · การ์ด (หนึ่งแถวต่อใบ)
เรื่อง = js/card-lore.js · ข้อความ = js/card-studio.js INFO · ภาพ = manifest `tactic-card-<id>` (โค้ด = ภาพแทนจาก js/code-card-art.js)

| การ์ด | ชื่อ | กติกา | เรื่อง | ข้อความ | ภาพ | ทางได้ |
|---|---|---|---|---|---|---|
| `c:sigLightM` | ก้าวแหวกแนว | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ท่าประจำตัวตัวเอก (male) |
| `c:sigHeavyM` | ฟันทลายแนว | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ท่าประจำตัวตัวเอก (male) |
| `c:sigLightF` | ศรเวทตามติด | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ท่าประจำตัวตัวเอก (female) |
| `c:sigHeavyF` | คลื่นเวทตรึงศัตรู | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ท่าประจำตัวตัวเอก (female) |
| `c:thunder` | อัสนีบาต | ✓ | ✓ | ✓ | final | ร้านการ์ด · ครูสอนท่า · รางวัลในเกม |
| `c:ghostStep` | ก้าวลื่นฟัน | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:sweepFoot` | กวาดเท้าพลิกตัว | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:windBlade` | ใบมีดลมคู่ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:lightLance` | หอกแสงทะลุ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:shadowDrain` | มือเงาดูดแรง | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:sleepMist` | หมอกหลับ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:lightningArc` | สายฟ้าเด้ง | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ครูสอนท่า |
| `c:knockback` | ทุบกระเด็น | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:wallSlam` | ผลักชนฝา | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:bounceBall` | ตีกระดอน | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:vortex` | วงวนดูด | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:tideSurge` | คลื่นซัดกลบ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:slipCut` | เฉือนผ่านหลัง | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:hitRun` | ฟันแล้วถอย | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:pierceDash` | ทะลวงแนว | ✓ | ✓ (t-) ไม่มี use | ✓ | final | รังบอส |
| `c:rushLine` | พุ่งไถเส้นตรง | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:vault` | ตีลังกาข้ามหัว | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:hookSwap` | ตะขอสลับที่ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:throwOver` | เหวี่ยงข้ามไหล่ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ครูสอนท่า |
| `c:teamStrike` | โจมตีรวมพลัง | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:followUp` | ต่อยอด | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:markBrand` | ประทับตรา | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:markBurst` | ตราแตก | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:toxicSpread` | พิษแพร่ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · รังบอส |
| `c:thornBind` | เถาวัลย์ตรึงดูด | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ครูสอนท่า · รังบอส |
| `c:wardVeil` | ม่านกันครั้งเดียว | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:mirrorCoat` | กระจกสะท้อนการโจมตี | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:calmMind` | สงบจิตรวมสมาธิ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:passBaton` | ส่งต่อพลัง | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ครูสอนท่า |
| `c:emberTrail` | เปลวลามพื้น | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:frostPath` | พื้นเยือกลื่น | ✓ | ✓ (t-) ไม่มี use | ✓ | final | รังบอส |
| `c:stonePillar` | เสาหินผุด | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ครูสอนท่า · รังบอส |
| `c:crossSlash` | ฟันกากบาท | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:vitalStab` | แทงจุดตาย | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:spearReach` | หอกแทงไกล | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:axeSweep` | ขวานเหวี่ยงรอบ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:groundPound` | ค้อนทุบแผ่นดิน | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:pinShot` | ศรตรึงเท้า | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:staffSpin` | ไม้เท้าหมุนปัด | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:runeBolt` | อักษรเวทพุ่ง | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:lunge` | พุ่งแทง | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:tumbleCut` | กลิ้งฟัน | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:stoneSpike` | หนามดินแทง | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:galeLance` | หอกลมทะลุ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:holyRay` | ลำแสงศักดิ์สิทธิ์ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:chillWave` | คลื่นเย็นยะเยือก | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:blinkBolt` | ยิงแล้ววาบหาย | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:windStep` | ก้าวลมแทรก | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:emberDash` | พุ่งเปลวไฟ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:pierceShot` | ศรทะลวงแถว | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:arcShot` | ศรโค้งข้ามกำบัง | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:fireArrow` | ศรเพลิง | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:backShot` | ยิงพลางถอย | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:rapidShot` | ยิงรัวสามดอก | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:staffNova` | ลูกแก้วเวทระเบิด | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:empowerAura` | ปลุกพลังทีม | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:shieldAura` | ม่านโล่ทีม | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:vigorAura` | ไม้เท้าฟื้นแรง | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:staffCrack` | ทุบไม้เท้าสะท้าน | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:weakCurse` | คำสาปอ่อนแรง | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:sealGlyph` | อักษรผนึกท่า | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:sunderRune` | อักษรสลายเกราะ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:inkPoison` | หมึกพิษ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:tomeSlam` | ฟาดตำราผนึก | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:attack` | โจมตีด้วยอาวุธ | ✓ | ✓ | ✓ | final | สำรับเริ่มต้น |
| `c:skill` | ท่าโจมตีหนัก | ✓ | ✓ ไม่มี use | ✓ | final | ร้านการ์ด · รางวัลในเกม |
| `c:guard` | ตั้งรับ | ✓ | ✓ ไม่มี use | ✓ | final | สำรับเริ่มต้น |
| `c:rest` | ตั้งลมหายใจ | ✓ | ✓ ไม่มี use | ✓ | final | สำรับเริ่มต้น |
| `c:cleave` | ผ่าขวานกวาด | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:shieldBash` | กระแทกโล่ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:volley` | ห่าธนูคู่ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:snipe` | เล็งไกล | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:smite` | แสงลงทัณฑ์ | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:bless` | คำอวยพร | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:shadowStep` | ก้าวเงา | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:emberBurst` | ระเบิดถ่านร้อน | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:warCry` | เสียงร้องศึก | ✓ | ✓ (t-) ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:spell` | ลูกศรเวท | ✓ | ✓ ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:push` | ผลักกระแทก | ✓ | ✓ ไม่มี use | ✓ | final | สำรับเริ่มต้น · รางวัลในเกม |
| `c:pull` | ตะขอดึง | ✓ | ✓ ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:line` | แทงทะลวง | ✓ | ✓ ไม่มี use | ✓ | final | ร้านการ์ด · รางวัลในเกม |
| `c:frost` | หอกน้ำแข็ง | ✓ | ✓ ไม่มี use | ✓ | final | ท่าประจำตัว luna · ท่าประจำตัวตัวเอก (luna) · ร้านการ์ด · ครูสอนท่า |
| `c:wall` | กำแพงโล่ | ✓ | ✓ ไม่มี use | ✓ | final | ท่าประจำตัว bram · ท่าประจำตัวตัวเอก (bram) · ร้านการ์ด · ครูสอนท่า · เลเวลอัป |
| `c:whirl` | ดาบหมุน | ✓ | ✓ ไม่มี use | ✓ | final | ท่าประจำตัว kier · ท่าประจำตัวตัวเอก (kier) · ร้านการ์ด · ครูสอนท่า · เลเวลอัป |
| `c:twin` | สองคมต่อเนื่อง | ✓ | ✓ ไม่มี use | ✓ | final | ท่าประจำตัว mil · ท่าประจำตัวตัวเอก (mil) · ร้านการ์ด · ครูสอนท่า · เลเวลอัป |
| `c:flame` | ฟันเพลิง | ✓ | ✓ ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า |
| `c:gust` | ลมกรรโชก | ✓ | ✓ ไม่มี use | ✓ | final | ร้านการ์ด |
| `c:mend` | สมานแผล | ✓ | ✓ ไม่มี use | ✓ | final | สำรับเริ่มต้น · ร้านการ์ด · ครูสอนท่า |
| `c:quake` | ทุบธรณี | ✓ | ✓ ไม่มี use | ✓ | final | ร้านการ์ด · ครูสอนท่า · รางวัลในเกม |
| `c:aimed` | เล็งจุดตาย | ✓ | ✓ ไม่มี use | ✓ | final | ร้านการ์ด · เลเวลอัป |
| `c:backstab` | แทงข้างหลัง | ✓ | ✓ | ✓ | final | ร้านการ์ด · เลเวลอัป · รางวัลในเกม |
| `c:dive` | กระโจนฟาด | ✓ | ✓ | ✓ | final | ร้านการ์ด · เลเวลอัป · รางวัลในเกม |
| `c:tide` | คลื่นซัด | ✓ | ✓ | ✓ | final | ร้านการ์ด · เลเวลอัป |
| `c:formation` | จู่โจมประสาน | ✓ | ✓ | ✓ | final | ร้านการ์ด · รางวัลในเกม |
| `c:counter` | ท่าสวนกลับ | ✓ | ✓ | ✓ | final | ร้านการ์ด · ครูสอนท่า · รางวัลในเกม |
| `c:evade` | ก้าวหลบ | ✓ | ✓ | ✓ | final | ร้านการ์ด · เลเวลอัป · รางวัลในเกม |
| `c:firstAid` | ยาฉุกเฉิน | ✓ | ✓ | ✓ | final | ร้านการ์ด · ครูสอนท่า · เลเวลอัป · รางวัลในเกม |
| `c:ambush` | ซุ่มโจมตี | ✓ | ✓ | ✓ | final | ร้านการ์ด · รางวัลในเกม |
| `c:rockfall` | หินถล่ม | ✓ | ✓ | ✓ | final | ร้านการ์ด · ครูสอนท่า · เลเวลอัป · รางวัลในเกม |
| `c:perch` | ยึดที่สูง | ✓ | ✓ | ✓ | final | ร้านการ์ด · เลเวลอัป · รางวัลในเกม |
| `c:climb` | ปีนป่าย | ✓ | ✓ | ✓ | final | ร้านการ์ด · เลเวลอัป · รางวัลในเกม |
| `c:chaosBolt` | ประกายโกลาหล | ✓ | ✓ ไม่มี use | ✓ | final | พลังโกลาหล |
| `c:chaosRend` | ฉีกกระแสโกลาหล | ✓ | ✓ ไม่มี use | ✓ | final | พลังโกลาหล |
| `c:chaosWard` | ผนึกโกลาหล | ✓ | ✓ ไม่มี use | ✓ | final | พลังโกลาหล |
| `c:whirlpool` | น้ำวนคืนแรง | ✓ | ✓ (t-) ไม่มี use | ✓ | โค้ด | เลเวลอัป |
| `c:rootLine` | รากผุดทั้งแถบ | ✓ | ✓ (t-) ไม่มี use | ✓ | โค้ด | เลเวลอัป |
| `c:shadowPierce` | เงาทะลุร่าง | ✓ | ✓ (t-) ไม่มี use | ✓ | โค้ด | เลเวลอัป |
| `c:iceRam` | เกราะน้ำแข็งกระแทก | ✓ | ✓ (t-) ไม่มี use | ✓ | โค้ด | เลเวลอัป |
| `c:boltRod` | สายฟ้าปักพื้น | ✓ | ✓ (t-) ไม่มี use | ✓ | โค้ด | ร้านการ์ด · ครูสอนท่า |
| `c:vineLash` | เถาวัลย์ตวัดดึง | ✓ | ✓ (t-) ไม่มี use | ✓ | โค้ด | ร้านการ์ด · ครูสอนท่า |
| `c:guardCut` | ฟันปัดป้อง | ✓ | ✓ (t-) ไม่มี use | ✓ | โค้ด | ร้านการ์ด · ครูสอนท่า |
| `c:plateCrack` | ทุบเกราะแตก | ✓ | ✓ (t-) ไม่มี use | ✓ | โค้ด | ร้านการ์ด · ครูสอนท่า |
| `c:quickSlit` | ปาดเร็วแล้วถอย | ✓ | ✓ (t-) ไม่มี use | ✓ | โค้ด | ร้านการ์ด |
| `c:fencerTouch` | แทงแล้วเบี่ยง | ✓ | ✓ (t-) ไม่มี use | ✓ | โค้ด | ร้านการ์ด |
| `c:logSplit` | ผ่าลงกลางลำ | ✓ | ✓ (t-) ไม่มี use | ✓ | โค้ด | ร้านการ์ด · ครูสอนท่า |
| `c:spearLine` | หอกกันระยะ | ✓ | ✓ (t-) ไม่มี use | ✓ | โค้ด | ร้านการ์ด · ครูสอนท่า |
| `m:step` | ก้าวระวัง | ✓ | ✓ ไม่มี use | ✓ | final | สำรับเริ่มต้น |
| `m:walk` | เดินหน้า | ✓ | ✓ ไม่มี use | ✓ | final | สำรับเริ่มต้น |
| `m:run` | วิ่ง | ✓ | ✓ ไม่มี use | ✓ | final | สำรับเริ่มต้น |
| `m:sprint` | เร่งวิ่ง | ✓ | ✓ ไม่มี use | ✓ | final | ร้านการ์ด · รางวัลในเกม |
| `m:dash` | พุ่งตัว | ✓ | ✓ ไม่มี use | ✓ | final | ร้านการ์ด |
| `m:creep` | ย่องเงียบ | ✓ | ✓ ไม่มี use | ✓ | final | ร้านการ์ด |
| `m:glide` | เหินลม | ✓ | ✓ ไม่มี use | ✓ | final | ร้านการ์ด |
| `m:guardStep` | ก้าวตั้งรับ | ✓ | ✓ ไม่มี use | ✓ | final | ร้านการ์ด |
| `m:breathStep` | ก้าวหายใจ | ✓ | ✓ ไม่มี use | ✓ | final | ร้านการ์ด |
| `m:chargeRun` | วิ่งเข้าชาร์จ | ✓ | ✓ ไม่มี use | ✓ | final | ร้านการ์ด |

## M · มอนสเตอร์ (js/town-battle.js MON)
| id | ชื่อ | ภาพ | ถูกอ้างใน |
|---|---|---|---|
| `bandit` | โจรป่า | ✗ | js/adventure-data.js · js/battle-launcher.js · js/battle-portrait.js · js/battle-talk.js … |
| `wolf` | หมาป่า | ✗ | js/adventure-data.js · js/auto-test.js · js/battle-portrait.js · js/battle-talk.js … |
| `slime` | สไลม์แร่ | ✗ | js/adventure-data.js · js/battle-portrait.js · js/battle-talk.js · js/bounties.js … |
| `kobold` | โคโบลด์ขุดแร่ | ✗ | js/adventure-data.js · js/battle-portrait.js · js/battle-talk.js · js/bounties.js … |
| `golem` | โกเล็มหิน | ✗ | js/adventure-data.js · js/battle-portrait.js · js/battle-talk.js · js/endings.js … |
| `bat` | ค้างคาวถ้ำ | ✗ | js/adventure-data.js · js/bounties.js · js/endings.js · js/monster-dex.js … |
| `gull` | นกนางนวลยักษ์ | ✗ | js/adventure-data.js · js/monster-dex.js · js/tactic-fields.js · js/world-gen.js |
| `frostWolf` | หมาป่าน้ำแข็ง | ✗ | js/adventure-data.js · js/monster-dex.js · js/set-pieces.js · js/side-quests.js … |
| `snowKobold` | โคโบลด์หิมะ | ✗ | js/adventure-data.js · js/monster-dex.js · js/set-pieces.js · js/side-quests.js … |
| `yeti` | เยติ | ✗ | js/adventure-data.js · js/monster-dex.js · js/set-pieces.js · js/side-quests.js … |
| `frostQueen` | ราชินีน้ำแข็ง | ✗ | js/adventure-data.js · js/battle-portrait.js · js/battle-talk.js · js/flat-battle.js … |
| `shadowWolf` | หมาป่าเงา | ✗ | js/adventure-data.js · js/crossroads.js · js/monster-dex.js · js/town-battle.js … |
| `goat` | แพะของปิ๊บ | โค้ด | js/code-monsters.js · js/interior.js · js/monster-dex.js · js/set-pieces.js … |
| `pumpkin` | ฟักทองในไร่ | โค้ด | js/code-monsters.js · js/field-r18-layouts.js · js/monster-dex.js · js/story-quests.js … |
| `pumpkinBoss` | บอสฟักทอง | โค้ด | js/battle-portrait.js · js/battle-talk.js · js/code-monsters.js · js/flat-battle.js … |
| `pest` | ด้วงกินใบ | โค้ด | js/monster-dex.js · js/tactic-fields.js · js/world-gen.js |
| `murk` | สัตว์ทมิฬ | โค้ด | js/code-monsters.js · js/crossroads.js · js/endings.js · js/flat-battle.js … |
| `mipDark` | Mip (ติดรอยทมิฬ) | ✗ | js/monster-dex.js · js/set-pieces.js |
| `alarmHorn` | แตรสัญญาณ | โค้ด | js/code-monsters.js · js/monster-dex.js · js/set-pieces.js · js/town-battle.js |
| `byrexael` | มังกรดำจ้าววิญญาณ | โค้ด | js/battle-portrait.js · js/battle-talk.js · js/code-monsters.js · js/flat-battle.js … |
| `soulCore` | แก่นตะกอนวิญญาณ | โค้ด | js/code-monsters.js · js/monster-dex.js · js/set-pieces.js |
| `treant` | เจ้าไม้เฒ่า | ✗ | js/adventure-data.js · js/battle-portrait.js · js/battle-talk.js · js/monster-dex.js … |
| `mineProp` | ไม้ค้ำเก่า | ✗ | js/monster-dex.js · js/set-pieces.js |
| `oldRoot` | รากค้ำเพดาน | ✗ | js/monster-dex.js · js/set-pieces.js |
| `hungerRoot` | ปมหิว | โค้ด | js/code-monsters.js · js/monster-dex.js · js/set-pieces.js |
| `hunger` | ก้อนหิว | โค้ด | js/battle-portrait.js · js/battle-talk.js · js/code-monsters.js · js/endings.js … |
| `soldier` | ทหารหลวง | ✗ | js/crossroads.js · js/monster-dex.js · js/tactics-core.js |
| `nulethSoldier` | ทหารลาดตระเวนนูเลท | ✗ | js/monster-dex.js · js/realm-rules.js |
| `blightWolf` | หมาป่าทมิฬ | ✗ | js/main-quests.js · js/monster-dex.js · js/set-pieces.js · js/world-map.js |
| `blightBat` | ค้างคาวทมิฬ | ✗ | js/monster-dex.js · js/world-map.js |
| `blightApe` | ลิงทมิฬ | ✗ | js/monster-dex.js · js/world-map.js |
| `blightBeetle` | ด้วงทมิฬ | ✗ | js/crossroads.js · js/monster-dex.js · js/world-map.js |
| `sporeCap` | เห็ดพิษเดิน | ✗ | js/monster-dex.js · js/set-pieces.js · js/tactic-fields.js · js/world-gen.js … |
| `webSpinner` | แมงมุมป่า | ✗ | js/monster-dex.js · js/tactic-fields.js · js/world-gen.js |
| `rockApe` | ลิงขว้างหิน | ✗ | js/monster-dex.js · js/set-pieces.js · js/side-quests.js · js/tactic-fields.js … |
| `forestBear` | หมีป่า | ✗ | js/monster-dex.js · js/side-quests.js · js/tactic-fields.js · js/world-gen.js … |
| `charger` | หมูป่าพุ่งชน | ✗ | js/monster-dex.js · js/tactic-fields.js · js/world-gen.js |
| `iceStag` | กวางหิมะเขาน้ำแข็ง | ✗ | js/monster-dex.js · js/tactic-fields.js · js/world-gen.js |
| `swampCroc` | จระเข้บึง | ✗ | js/monster-dex.js · js/tactic-fields.js · js/world-gen.js |
| `thornHog` | เม่นหนามเหล็ก | ✗ | js/monster-dex.js · js/tactic-fields.js · js/world-gen.js |
| `leech` | ปลิงยักษ์ | ✗ | js/monster-dex.js · js/set-pieces.js · js/side-quests.js · js/tactic-fields.js … |
| `sandCrab` | ปูก้ามยักษ์ | ✗ | js/monster-dex.js · js/tactic-fields.js · js/world-gen.js |
| `sandCentipede` | ตะขาบทราย | ✗ | js/monster-dex.js · js/tactic-fields.js · js/world-gen.js |
| `gladeStag` | เจ้าป่ากวางงาม | ✗ | js/monster-dex.js · js/world-map.js |
| `bogMother` | แม่ปลิงบึง | ✗ | js/monster-dex.js · js/world-map.js |
| `stoneScorpion` | แมงป่องหิน | ✗ | js/monster-dex.js · js/tactic-fields.js · js/world-gen.js |
| `wisp` | ไฟพราย | ✗ | js/adventure-data.js · js/monster-dex.js · js/tactic-fields.js · js/tactics-core.js … |
| `snowOwl` | นกเค้าหิมะ | ✗ | js/monster-dex.js · js/tactic-fields.js · js/world-gen.js |
| `dummy` | หุ่นฟาง | ✗ | js/monster-dex.js · js/set-pieces.js · js/tactics-core.js · js/village-ui.js |

## I · ไอเทม (js/adventure-data.js)
| กลุ่ม | id | ชื่อ | เรื่อง | ถูกอ้างใน |
|---|---|---|---|---|
| ของใช้ | `potion` | ยาฟื้นฟู | ✓ | js/bag.js · js/interior-art.js · js/interior.js … |
| ของใช้ | `bigPotion` | ยาฟื้นฟูชั้นดี | ✓ | js/town-battle.js · js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `tonic` | ชาเรี่ยวแรง | ✓ | js/bag.js · js/town-battle.js · js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `smallPumpkin` | ฟักทองลูกเล็ก | ✓ | js/story-quests.js · js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `mayBread` | ขนมปังป้าเมย์ | ✓ | js/adventure-data.js · js/item-get.js · js/story-quests.js |
| ของใช้ | `momWater` | น้ำดื่มจากแม่ | ✓ | js/item-use-fx.js · js/story-quests.js |
| ของใช้ | `returnFlare` | พลุเรียกเกวียน | ✓ | js/place-services.js · js/world-map.js · js/bag.js (ร้าน — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `bread` | ขนมปังเดินทาง | ✓ | js/bag.js · js/interior-art.js · js/interior.js … |
| ของใช้ | `firebomb` | ระเบิดไฟ | ✓ | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `iceBomb` | ระเบิดน้ำแข็ง | ✓ | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `elixir` | น้ำอมฤต | ✓ | js/town-battle.js · js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `energyDrink` | น้ำผึ้งป่าเข้มข้น | ✓ | js/side-quests.js · js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `mushroomSoup` | ซุปเห็ดอุ่น ๆ | ✓ | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `thunderJar` | โถสายฟ้า | ✓ | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `holyWater` | น้ำมนต์ | ✓ | js/item-use-fx.js · js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `poisonDart` | ลูกดอกพิษ | ✓ | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `stoneSkin` | ยาผิวศิลา | ✓ | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `guardCharm` | เครื่องรางคุ้มกัน | ✓ | js/bag.js · js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `bandage` | ผ้าพันแผลสะอาด | ✓ | js/interior-art.js · js/interior.js · js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `antidote` | ยาถอนพิษ | ✓ | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `smokeBomb` | ระเบิดควัน | ✓ | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `whetstone` | หินลับมีด | ✓ | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `oilFlask` | ขวดน้ำมันไฟ | ✓ | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `antiShock` | ยาแก้ชา | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `antiSilence` | ลูกอมแก้ใบ้ | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `wakeSalt` | เกลือปลุกสติ | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `echoBell` | กระดิ่งเรียกสติ | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `guardBalm` | ยาทาเกราะแข็ง | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `mendKit` | ชุดเย็บแผลเดินทาง | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `bigStew` | ซุปเนื้อเต็มชาม | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `sleepDart` | ลูกดอกกล่อมหลับ | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `glueFlask` | ขวดกาวเหนียว | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `hasteDust` | ผงเร่งฝีเท้า | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `hookRope` | เชือกเกี่ยวเหล็ก | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `bangPetard` | ประทัดไล่สัตว์ | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `thornCloak` | เสื้อคลุมหนาม | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `emberOil` | น้ำมันลุกไหม้ | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `frostSalve` | ขี้ผึ้งเยือกเย็น | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `venomOil` | น้ำมันพิษ | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `focusTea` | ชาตั้งสมาธิ | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `wardTag` | ป้ายเครื่องรางม่านกัน | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `trapSpike` | กับดักหนามพื้น | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `flareStone` | หินส่องแสงวาบ | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `shareBrew` | ยาหม้อแบ่งกันดื่ม | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `teamTonic` | ยาล้างพิษหม้อใหญ่ | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `rallyHorn` | แตรปลุกใจ | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `groundNail` | ตะปูยึดพื้น | — | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของใช้ | `flashPowder` | ผงแสงวาบ | ✓ | js/bag.js (ร้าน · ของตก — ทุกชิ้นที่ไม่ใช่ gift) |
| ของขาย/วัตถุดิบ | `glowCrystal` | ผลึกเรืองแสง | ✓ | js/adventure-data.js · js/side-quests.js · js/story-quests.js … |
| ของขาย/วัตถุดิบ | `wolfFang` | เขี้ยวหมาป่า | ✓ | js/adventure-data.js · js/bag.js · js/world-map.js |
| ของขาย/วัตถุดิบ | `herb` | สมุนไพรป่า | ✓ | js/adventure-data.js · js/crossroads.js · js/home-farm.js … |
| ของขาย/วัตถุดิบ | `oldCoin` | เหรียญโบราณ | ✓ | js/adventure-data.js · js/bag.js · js/side-quests.js … |
| ของขาย/วัตถุดิบ | `batWing` | ปีกค้างคาว | ✓ | js/adventure-data.js · js/world-map.js |
| ของขาย/วัตถุดิบ | `crystalShard` | เศษผลึกแร่ | ✓ | js/adventure-data.js · js/bag.js · js/world-map.js |
| ของขาย/วัตถุดิบ | `swampHerb` | สมุนไพรหนองน้ำ | ✓ | js/adventure-data.js · js/crossroads.js · js/world-map.js |
| ของขาย/วัตถุดิบ | `pearl` | ไข่มุกทะเล | ✓ | js/adventure-data.js · js/bag.js · js/world-map.js |
| ของขาย/วัตถุดิบ | `driftwood` | ไม้ทะเล | ✓ | js/adventure-data.js · js/bag.js · js/village-biomes.js … |
| ของขาย/วัตถุดิบ | `frostFur` | ขนสัตว์หิมะ | ✓ | js/adventure-data.js · js/world-map.js |
| ของขาย/วัตถุดิบ | `iceCore` | แก่นน้ำแข็ง | ✓ | js/adventure-data.js · js/world-map.js |
| ของขาย/วัตถุดิบ | `boneCharm` | เครื่องรางกระดูก | ✓ | js/adventure-data.js · js/world-map.js |
| ของขาย/วัตถุดิบ | `soulGem` | อัญมณีวิญญาณ | ✓ | js/adventure-data.js · js/bag.js |
| ของขาย/วัตถุดิบ | `mirrorShard` | ผลึกสะท้อน | ✓ | js/endings.js |
| ของขาย/วัตถุดิบ | `sporeCap` | หมวกเห็ดพิษ | — | js/monster-dex.js · js/set-pieces.js · js/tactic-fields.js … |
| ของขาย/วัตถุดิบ | `spiderSilk` | ใยแมงมุม | — | js/world-map.js |
| ของขาย/วัตถุดิบ | `bearPelt` | หนังหมี | — | js/side-quests.js · js/world-map.js |
| ของขาย/วัตถุดิบ | `boarTusk` | งาหมูป่า | — | js/world-map.js |
| ของขาย/วัตถุดิบ | `antlerIce` | เขาเยือกแข็ง | — | js/world-map.js |
| ของขาย/วัตถุดิบ | `crocHide` | หนังจระเข้ | — | js/world-map.js |
| ของขาย/วัตถุดิบ | `quill` | หนามเม่น | — | js/world-map.js |
| ของขาย/วัตถุดิบ | `leechSkin` | หนังปลิงเหนียว | — | js/world-map.js |
| ของขาย/วัตถุดิบ | `crabClaw` | ก้ามปู | — | js/world-map.js |
| ของขาย/วัตถุดิบ | `gladeCore` | แก่นป่า | — | js/world-map.js |
| ของขาย/วัตถุดิบ | `bogCore` | แก่นหนอง | — | js/world-map.js |
| ของขาย/วัตถุดิบ | `centipedeShell` | ปล้องตะขาบ | — | js/world-map.js |
| ของขาย/วัตถุดิบ | `rockBit` | เศษหิน | — | js/world-map.js |
| ของขาย/วัตถุดิบ | `scorpionTail` | หางแมงป่อง | — | js/world-map.js |
| ของขาย/วัตถุดิบ | `wispAsh` | ขี้เถ้าพราย | — | js/world-map.js |
| ของขาย/วัตถุดิบ | `owlFeather` | ขนนกเค้า | — | js/world-map.js |
| ของขาย/วัตถุดิบ | `frostFang` | เขี้ยวน้ำแข็ง | ✓ | js/world-map.js |
| ของขาย/วัตถุดิบ | `koboldLamp` | ตะเกียงโคโบลด์แตก | ✓ | js/world-map.js |
| ของขาย/วัตถุดิบ | `yetiHorn` | เขาเยติ | ✓ | js/world-map.js |
| ของขาย/วัตถุดิบ | `relic` | ตราประทับหัวหน้า | ✓ | js/world-map.js |
| ของขาย/วัตถุดิบ | `mayaWolf` | ❖ เขี้ยวเรืองรอง | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaShadowWolf` | ❖ ขนเงาไม่สะท้อนแสง | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaFrostWolf` | ❖ เกล็ดน้ำแข็งฝูงนำ | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaYeti` | ❖ กรงเล็บหิมะลึก | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaBat` | ❖ เยื่อปีกใส | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaGull` | ❖ ขนนกคลื่นลม | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaBandit` | ❖ ตราเหรียญร้อยมือ | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaSlime` | ❖ ก้อนเมือกนิ่ง | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaKobold` | ❖ เสี้ยวผลึกคนขุด | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaSnowKobold` | ❖ ตะขอน้ำแข็งเหมือง | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaHunger` | ❖ ผลึกหิวจาง | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaMurk` | ❖ เสี้ยวทมิฬ | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaSporeCap` | ❖ เกสรสปอร์เรืองแสง | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaWebSpinner` | ❖ ใยเหนียวสะท้อนแสง | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaBear` | ❖ กรงเล็บหนาหนัก | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaBoar` | ❖ งาแตกลาย | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaIceStag` | ❖ ปลายเขาใส | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaCroc` | ❖ ฟันใหญ่ขาดครึ่ง | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaGlade` | ❖ เขาประดับใบ | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaBog` | ❖ ถุงดูดชั้นใน | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaQuill` | ❖ หนามเรืองสีเข้ม | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaLeech` | ❖ ปมดูดเลือดแข็ง | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaCrab` | ❖ เปลือกแข็งลาย | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaCentipede` | ❖ ปล้องเรืองใต้แสงจันทร์ | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaRockApe` | ❖ ก้อนหินกลมเกลี้ยง | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaScorpion` | ❖ เหล็กไนใส | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaWisp` | ❖ ประกายกลมลอย | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaOwl` | ❖ ขนปลายนุ่มเงียบ | ✓ | js/adventure-data.js |
| ของขาย/วัตถุดิบ | `mayaGolem` | ❖ หัวใจหินร้าว | ✓ | js/adventure-data.js |
| การ์ดเหตุการณ์ | `treasureMap` | แผนที่สมบัติเก่า | ✓ | js/adventure-data.js · js/story-quests.js |
| การ์ดเหตุการณ์ | `oldShrine` | ศาลเจ้าร้าง | ✓ | js/adventure-data.js |
| การ์ดเหตุการณ์ | `merchant` | นกหวีดพ่อค้าเร่ | ✓ | js/adventure-data.js · js/titles.js · js/world-gen.js … |
| การ์ดเหตุการณ์ | `howl` | เสียงหอนในความมืด | ✓ | js/adventure-data.js |
| การ์ดเหตุการณ์ | `lostMiner` | คนงานเหมืองหลงทาง | ✓ | js/adventure-data.js |
| การ์ดเหตุการณ์ | `hotSpring` | บ่อน้ำพุร้อน | ✓ | js/adventure-data.js |
| การ์ดเหตุการณ์ | `shipwreck` | ซากเรือเกยตื้น | ✓ | js/adventure-data.js |
| การ์ดเหตุการณ์ | `cursedIdol` | รูปเคารพต้องสาป | ✓ | js/adventure-data.js |
| การ์ดเหตุการณ์ | `wanderingKnight` | อัศวินพเนจร | ✓ | js/adventure-data.js |
| การ์ดเหตุการณ์ | `fallenCart` | เกวียนพลิกคว่ำ | ✓ | js/adventure-data.js |
| การ์ดเหตุการณ์ | `willowisp` | แสงผีนำทาง | ✓ | js/adventure-data.js |
| การ์ดเหตุการณ์ | `strangeRune` | อักษรรูนประหลาด | ✓ | js/adventure-data.js · js/bag.js |

## ข้อพบ
### C3 ข้อความ/เรื่อง
- ⚠ `c:sigLightM` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:sigHeavyM` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:sigLightF` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:sigHeavyF` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:ghostStep` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:sweepFoot` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:windBlade` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:lightLance` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:shadowDrain` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:sleepMist` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:lightningArc` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:knockback` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:wallSlam` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:bounceBall` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:vortex` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:tideSurge` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:slipCut` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:hitRun` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:pierceDash` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:rushLine` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:vault` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:hookSwap` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:throwOver` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:teamStrike` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:followUp` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:markBrand` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:markBurst` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:toxicSpread` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:thornBind` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:wardVeil` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:mirrorCoat` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:calmMind` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:passBaton` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:emberTrail` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:frostPath` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:stonePillar` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:crossSlash` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:vitalStab` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:spearReach` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:axeSweep` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:groundPound` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:pinShot` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:staffSpin` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:runeBolt` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:lunge` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:tumbleCut` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:stoneSpike` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:galeLance` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:holyRay` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:chillWave` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:blinkBolt` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:windStep` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:emberDash` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:pierceShot` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:arcShot` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:fireArrow` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:backShot` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:rapidShot` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:staffNova` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:empowerAura` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:shieldAura` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:vigorAura` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:staffCrack` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:weakCurse` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:sealGlyph` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:sunderRune` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:inkPoison` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:tomeSlam` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:skill` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:guard` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:rest` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:cleave` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:shieldBash` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:volley` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:snipe` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:smite` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:bless` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:shadowStep` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:emberBurst` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:warCry` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:spell` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:push` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:pull` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:line` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:frost` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:wall` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:whirl` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:twin` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:flame` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:gust` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:mend` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:quake` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:aimed` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:chaosBolt` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:chaosRend` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:chaosWard` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:whirlpool` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:rootLine` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:shadowPierce` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:iceRam` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:boltRod` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:vineLash` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:guardCut` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:plateCrack` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:quickSlit` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:fencerTouch` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:logSplit` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `c:spearLine` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `m:step` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `m:walk` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `m:run` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `m:sprint` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `m:dash` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `m:creep` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `m:glide` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `m:guardStep` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `m:breathStep` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`
- ⚠ `m:chargeRun` — มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง · `js/card-lore.js`

### C4 ภาพการ์ด
- ⚠ `c:whirlpool` — ไม่มีภาพการ์ด — ใช้ภาพแทนที่วาดด้วยโค้ด (js/code-card-art.js) · `manifest tactic-card-whirlpool`
- ⚠ `c:rootLine` — ไม่มีภาพการ์ด — ใช้ภาพแทนที่วาดด้วยโค้ด (js/code-card-art.js) · `manifest tactic-card-rootLine`
- ⚠ `c:shadowPierce` — ไม่มีภาพการ์ด — ใช้ภาพแทนที่วาดด้วยโค้ด (js/code-card-art.js) · `manifest tactic-card-shadowPierce`
- ⚠ `c:iceRam` — ไม่มีภาพการ์ด — ใช้ภาพแทนที่วาดด้วยโค้ด (js/code-card-art.js) · `manifest tactic-card-iceRam`
- ⚠ `c:boltRod` — ไม่มีภาพการ์ด — ใช้ภาพแทนที่วาดด้วยโค้ด (js/code-card-art.js) · `manifest tactic-card-boltRod`
- ⚠ `c:vineLash` — ไม่มีภาพการ์ด — ใช้ภาพแทนที่วาดด้วยโค้ด (js/code-card-art.js) · `manifest tactic-card-vineLash`
- ⚠ `c:guardCut` — ไม่มีภาพการ์ด — ใช้ภาพแทนที่วาดด้วยโค้ด (js/code-card-art.js) · `manifest tactic-card-guardCut`
- ⚠ `c:plateCrack` — ไม่มีภาพการ์ด — ใช้ภาพแทนที่วาดด้วยโค้ด (js/code-card-art.js) · `manifest tactic-card-plateCrack`
- ⚠ `c:quickSlit` — ไม่มีภาพการ์ด — ใช้ภาพแทนที่วาดด้วยโค้ด (js/code-card-art.js) · `manifest tactic-card-quickSlit`
- ⚠ `c:fencerTouch` — ไม่มีภาพการ์ด — ใช้ภาพแทนที่วาดด้วยโค้ด (js/code-card-art.js) · `manifest tactic-card-fencerTouch`
- ⚠ `c:logSplit` — ไม่มีภาพการ์ด — ใช้ภาพแทนที่วาดด้วยโค้ด (js/code-card-art.js) · `manifest tactic-card-logSplit`
- ⚠ `c:spearLine` — ไม่มีภาพการ์ด — ใช้ภาพแทนที่วาดด้วยโค้ด (js/code-card-art.js) · `manifest tactic-card-spearLine`

### M2 ภาพมอนสเตอร์
- ⚠ `bandit` — ไม่มีภาพ assets/enemies/bandit.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:32`
- ⚠ `wolf` — ไม่มีภาพ assets/enemies/wolf.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:33`
- ⚠ `slime` — ไม่มีภาพ assets/enemies/slime.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:34`
- ⚠ `kobold` — ไม่มีภาพ assets/enemies/kobold.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:35`
- ⚠ `golem` — ไม่มีภาพ assets/enemies/golem.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:36`
- ⚠ `bat` — ไม่มีภาพ assets/enemies/bat.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:37`
- ⚠ `gull` — ไม่มีภาพ assets/enemies/gull.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:38`
- ⚠ `frostWolf` — ไม่มีภาพ assets/enemies/frost-wolf.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:40`
- ⚠ `snowKobold` — ไม่มีภาพ assets/enemies/snow-kobold.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:41`
- ⚠ `yeti` — ไม่มีภาพ assets/enemies/yeti.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:42`
- ⚠ `frostQueen` — ไม่มีภาพ assets/enemies/frost-queen.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:43`
- ⚠ `shadowWolf` — ไม่มีภาพ assets/enemies/shadow-wolf.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:44`
- ⚠ `mipDark` — ไม่มีภาพ assets/enemies/mipDark.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:54`
- ⚠ `treant` — ไม่มีภาพ assets/enemies/treant.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:58`
- ⚠ `mineProp` — ไม่มีภาพ assets/enemies/mine-timber.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:59`
- ⚠ `oldRoot` — ไม่มีภาพ assets/enemies/oldRoot.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:60`
- ⚠ `soldier` — ไม่มีภาพ assets/enemies/soldier.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:64`
- ⚠ `nulethSoldier` — ไม่มีภาพ assets/enemies/nulethSoldier.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:65`
- ⚠ `blightWolf` — ไม่มีภาพ assets/enemies/blightWolf.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:68`
- ⚠ `blightBat` — ไม่มีภาพ assets/enemies/blightBat.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:69`
- ⚠ `blightApe` — ไม่มีภาพ assets/enemies/blightApe.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:70`
- ⚠ `blightBeetle` — ไม่มีภาพ assets/enemies/blightBeetle.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:71`
- ⚠ `sporeCap` — ไม่มีภาพ assets/enemies/sporeCap.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:72`
- ⚠ `webSpinner` — ไม่มีภาพ assets/enemies/webSpinner.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:73`
- ⚠ `rockApe` — ไม่มีภาพ assets/enemies/rockApe.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:74`
- ⚠ `forestBear` — ไม่มีภาพ assets/enemies/forestBear.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:76`
- ⚠ `charger` — ไม่มีภาพ assets/enemies/charger.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:77`
- ⚠ `iceStag` — ไม่มีภาพ assets/enemies/iceStag.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:78`
- ⚠ `swampCroc` — ไม่มีภาพ assets/enemies/swampCroc.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:79`
- ⚠ `thornHog` — ไม่มีภาพ assets/enemies/thornHog.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:81`
- ⚠ `leech` — ไม่มีภาพ assets/enemies/leech.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:82`
- ⚠ `sandCrab` — ไม่มีภาพ assets/enemies/sandCrab.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:83`
- ⚠ `sandCentipede` — ไม่มีภาพ assets/enemies/sandCentipede.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:84`
- ⚠ `gladeStag` — ไม่มีภาพ assets/enemies/gladeStag.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:86`
- ⚠ `bogMother` — ไม่มีภาพ assets/enemies/bogMother.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:87`
- ⚠ `stoneScorpion` — ไม่มีภาพ assets/enemies/stoneScorpion.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:88`
- ⚠ `wisp` — ไม่มีภาพ assets/enemies/wisp.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:89`
- ⚠ `snowOwl` — ไม่มีภาพ assets/enemies/snowOwl.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:90`
- ⚠ `dummy` — ไม่มีภาพ assets/enemies/../scarecrow.webp และไม่มีภาพวาดด้วยโค้ด · `js/town-battle.js:91`

### I2 เรื่องไอเทม
- ⚠ `CONSUMABLES:antiShock` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-antiShock") · `js/adventure-data.js:30`
- ⚠ `CONSUMABLES:antiSilence` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-antiSilence") · `js/adventure-data.js:31`
- ⚠ `CONSUMABLES:wakeSalt` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-wakeSalt") · `js/adventure-data.js:32`
- ⚠ `CONSUMABLES:echoBell` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-echoBell") · `js/adventure-data.js:33`
- ⚠ `CONSUMABLES:guardBalm` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-guardBalm") · `js/adventure-data.js:34`
- ⚠ `CONSUMABLES:mendKit` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-mendKit") · `js/adventure-data.js:35`
- ⚠ `CONSUMABLES:bigStew` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-bigStew") · `js/adventure-data.js:36`
- ⚠ `CONSUMABLES:sleepDart` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-sleepDart") · `js/adventure-data.js:37`
- ⚠ `CONSUMABLES:glueFlask` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-glueFlask") · `js/adventure-data.js:38`
- ⚠ `CONSUMABLES:hasteDust` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-hasteDust") · `js/adventure-data.js:39`
- ⚠ `CONSUMABLES:hookRope` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-hookRope") · `js/adventure-data.js:40`
- ⚠ `CONSUMABLES:bangPetard` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-bangPetard") · `js/adventure-data.js:41`
- ⚠ `CONSUMABLES:thornCloak` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-thornCloak") · `js/adventure-data.js:42`
- ⚠ `CONSUMABLES:emberOil` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-emberOil") · `js/adventure-data.js:43`
- ⚠ `CONSUMABLES:frostSalve` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-frostSalve") · `js/adventure-data.js:44`
- ⚠ `CONSUMABLES:venomOil` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-venomOil") · `js/adventure-data.js:45`
- ⚠ `CONSUMABLES:focusTea` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-focusTea") · `js/adventure-data.js:46`
- ⚠ `CONSUMABLES:wardTag` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-wardTag") · `js/adventure-data.js:47`
- ⚠ `CONSUMABLES:trapSpike` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-trapSpike") · `js/adventure-data.js:48`
- ⚠ `CONSUMABLES:flareStone` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-flareStone") · `js/adventure-data.js:49`
- ⚠ `CONSUMABLES:shareBrew` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-shareBrew") · `js/adventure-data.js:50`
- ⚠ `CONSUMABLES:teamTonic` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-teamTonic") · `js/adventure-data.js:51`
- ⚠ `CONSUMABLES:rallyHorn` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-rallyHorn") · `js/adventure-data.js:52`
- ⚠ `CONSUMABLES:groundNail` — ไม่มีเรื่องในสมุด (js/card-lore.js "c-groundNail") · `js/adventure-data.js:53`
- ⚠ `GOODS:sporeCap` — ไม่มีเรื่องในสมุด (js/card-lore.js "g-sporeCap") · `js/adventure-data.js:72`
- ⚠ `GOODS:spiderSilk` — ไม่มีเรื่องในสมุด (js/card-lore.js "g-spiderSilk") · `js/adventure-data.js:73`
- ⚠ `GOODS:bearPelt` — ไม่มีเรื่องในสมุด (js/card-lore.js "g-bearPelt") · `js/adventure-data.js:73`
- ⚠ `GOODS:boarTusk` — ไม่มีเรื่องในสมุด (js/card-lore.js "g-boarTusk") · `js/adventure-data.js:73`
- ⚠ `GOODS:antlerIce` — ไม่มีเรื่องในสมุด (js/card-lore.js "g-antlerIce") · `js/adventure-data.js:73`
- ⚠ `GOODS:crocHide` — ไม่มีเรื่องในสมุด (js/card-lore.js "g-crocHide") · `js/adventure-data.js:73`
- ⚠ `GOODS:quill` — ไม่มีเรื่องในสมุด (js/card-lore.js "g-quill") · `js/adventure-data.js:73`
- ⚠ `GOODS:leechSkin` — ไม่มีเรื่องในสมุด (js/card-lore.js "g-leechSkin") · `js/adventure-data.js:73`
- ⚠ `GOODS:crabClaw` — ไม่มีเรื่องในสมุด (js/card-lore.js "g-crabClaw") · `js/adventure-data.js:73`
- ⚠ `GOODS:gladeCore` — ไม่มีเรื่องในสมุด (js/card-lore.js "g-gladeCore") · `js/adventure-data.js:73`
- ⚠ `GOODS:bogCore` — ไม่มีเรื่องในสมุด (js/card-lore.js "g-bogCore") · `js/adventure-data.js:73`
- ⚠ `GOODS:centipedeShell` — ไม่มีเรื่องในสมุด (js/card-lore.js "g-centipedeShell") · `js/adventure-data.js:73`
- ⚠ `GOODS:rockBit` — ไม่มีเรื่องในสมุด (js/card-lore.js "g-rockBit") · `js/adventure-data.js:74`
- ⚠ `GOODS:scorpionTail` — ไม่มีเรื่องในสมุด (js/card-lore.js "g-scorpionTail") · `js/adventure-data.js:75`
- ⚠ `GOODS:wispAsh` — ไม่มีเรื่องในสมุด (js/card-lore.js "g-wispAsh") · `js/adventure-data.js:76`
- ⚠ `GOODS:owlFeather` — ไม่มีเรื่องในสมุด (js/card-lore.js "g-owlFeather") · `js/adventure-data.js:77`

## ⏸ ยังไม่ได้ตรวจ / ตรวจไม่ได้ด้วยเครื่องมือนี้
- ทางได้แบบไดนามิก (ร้านสุ่มรายวัน · CardForge รางวัล · ของที่ประกอบ id จากตัวแปร) — C5/I3 "ไม่พบ" ต้องอ่านโค้ดยืนยันก่อนสรุปว่าได้ไม่ได้
- ความยาก/สมดุล (ข้อ 7): ใบไหนมาช่วงไหนเทียบพลัง · ราคาร้านเทียบรายได้ · มอนสเตอร์ตามช่วงเรื่อง
- ข้อความบนการ์ดตรงกับกติกาจริงไหม (ตัวเลขใน INFO เทียบ flat-battle) · canon ของการ์ด (Canon A §6: มอนสเตอร์ไม่ดรอปการ์ด — `tools/audit-lore-text.cjs` กฎ card-drop)
- ภาพการ์ดสวย/ตรงเรื่อง (ผู้ใช้ดู)
