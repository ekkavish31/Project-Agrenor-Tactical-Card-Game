# ภาพที่ยังต้องเจนมาใส่ — ตรวจใหม่ 3 ธ.ค. 2026 (v98.1362)

ตรวจจากโค้ด/ดิสก์จริงตอนเขียน (`js/town-battle.js` `standIn:true` · `js/code-card-art.js` เทียบ `js/asset-manifest.js` · ไฟล์ใน `assets/`) · ของที่ **เกมเล่นได้อยู่แล้วแต่ใช้ภาพแทน** = ต้องเจนจริง · ของที่ "ขาดในทะเบียน" แต่เกมใช้ภาพกลับด้านแทนได้ = **ไม่ต้องเจน**

## ต้องเจนจริง (ลำดับแนะนำ)

### 1) มอนสเตอร์ 14 ตัว — ตอนนี้ยืมภาพตัวอื่นแล้วย้อมสี (`standIn:true` ใน `js/town-battle.js`)
สเปก: `assets/enemies/<id>.webp` + `<id>-back.webp` · **512×768 พื้นโปร่งใส (เจนบนเขียว #00FF00)** · ตัวเต็ม ตีนอยู่กลางล่าง · หน้าหันซ้ายล่าง (เกมกลับซ้าย-ขวาเอง) · ด้านหลังหันขวาบน · สไตล์ cel-shaded เหมือน `assets/enemies/yeti.webp` · เมื่อใส่ไฟล์แล้ว ลบ `standIn/tint/img/artAs` ของตัวนั้นใน `town-battle.js` (ผมทำให้ตอนนำเข้า)

| id | ชื่อ | ตอนนี้ยืมภาพ |
|---|---|---|
| `nulethSoldier` | ทหารลาดตระเวนนูเลท | soldier |
| `blightWolf` | หมาป่าทมิฬ | wolf |
| `blightBat` | ค้างคาวทมิฬ | bat |
| `blightApe` | ลิงทมิฬ | rockApe |
| `forestBear` | หมีป่า | yeti |
| `charger` | หมูป่าพุ่งชน | wolf |
| `iceStag` | กวางหิมะเขาน้ำแข็ง | frost-wolf |
| `swampCroc` | จระเข้บึง | mud-troll |
| `thornHog` | เม่นหนามเหล็ก | wolf |
| `leech` | ปลิงยักษ์ | slime |
| `sandCrab` | ปูก้ามยักษ์ | stoneScorpion |
| `sandCentipede` | ตะขาบทราย | blightBeetle |
| `gladeStag` | เจ้าป่ากวางงาม (มินิบอส) | alpha |
| `bogMother` | แม่ปลิงบึง (มินิบอส) | bog-slime |

### 2) ภาพการ์ดต่อสู้ 61 ใบ — ตอนนี้ระบบวาดภาพหน้าการ์ดด้วยโค้ด (`js/code-card-art.js`)
สเปก: `assets/cards/skills/<id>.webp` · **700×500** พื้นทึบ (ไม่โปร่งใส) · กรอบ/ชื่อ/ข้อความเป็นของ Card Studio อยู่แล้ว วาดเฉพาะช่องภาพ · ตัวอย่างสไตล์: `assets/cards/skills/cleave.webp` · แล้วผมลงทะเบียน `tactic-card-<id>` ใน manifest ให้ (ภาพจริงชนะโค้ดอัตโนมัติ)

`knockback` `wallSlam` `bounceBall` `vortex` `tideSurge` `slipCut` `hitRun` `pierceDash` `rushLine` `vault` `hookSwap` `throwOver` `teamStrike` `followUp` `markBrand` `markBurst` `toxicSpread` `thornBind` `wardVeil` `mirrorCoat` `calmMind` `passBaton` `emberTrail` `frostPath` `stonePillar` `crossSlash` `vitalStab` `spearReach` `axeSweep` `groundPound` `pinShot` `staffSpin` `runeBolt` `lunge` `tumbleCut` `stoneSpike` `galeLance` `holyRay` `chillWave` `blinkBolt` `windStep` `emberDash` `pierceShot` `arcShot` `fireArrow` `backShot` `rapidShot` `staffNova` `empowerAura` `shieldAura` `vigorAura` `staffCrack` `weakCurse` `sealGlyph` `sunderRune` `inkPoison` `tomeSlam` `glide` `guardStep` `breathStep` `chargeRun`

ชุดที่ควรทำก่อน: การ์ดที่ผู้เล่นได้ตั้งแต่ต้น/ได้จากบอส (`pierceDash` `thornBind` `frostPath` `stonePillar` ฯลฯ) · ชุดอาวุธ (`spearReach` `axeSweep` `pinShot` `rapidShot` `staffNova` ฯลฯ)

## ตัวเลือก/ทีหลัง (เกมเล่นได้แล้ว ไม่บล็อก)
- **ชุดเดินเต็มของแอช (12 เฟรม/ทิศ):** แอชมียืน + เดินก้าวเดียวครบ 4 ทิศแล้ว (`assets/village-town/npc/ash/`) · ชุดเต็มทำให้เดินเนียนขึ้นเท่านั้น
- **ท่าธนูง้าง/อ่านหนังสือของเพื่อน 5 ตัว (10 ภาพ):** ต่อเมื่ออยากให้ทุกตัวถือได้ทุกอาวุธ (ตอนนี้ใช้อาวุธประจำตัว)
- **พื้นผิวสนามรบ 3 + พร็อพ 2:** `terrain-diorama-wood/brick/slab` · `prop-cactus` · `prop-deadtree` (สถานะ planned · เกมใช้โค้ดแทน) · ผิวหน้าผา 12 + ลายพื้น 7 (รอตัดสินใจว่าจะเอา)
- **ห้องภายใน ผนัง/พื้น/ประตู:** วาดด้วยโค้ด รอตัดสินว่าภาพทั้งห้องหรือแยกชิ้น (§36 TODO)
- **ขอบหมู่บ้านแบบสร้าง:** กำแพงหิน+ซุ้มประตู · รั้วซุง (TODO V9)
- **อาคารเฉพาะเมืองส่วนอื่น (§48.5c):** ปากเหมืองดีปแคร์นกับประตูด่านเมียร์นูลเสร็จแล้ว
- **ท่ายืน/เดินเก็บอาวุธไว้หลัง** ของเพื่อนร่วมทีม/มอนสเตอร์ (TODO บรรทัด B6e) · เฟรมเดินหลายเฟรมของชาวบ้านชุดใหม่/ไก่/แกะ/วัว · อารมณ์เฉพาะ ฟรีดา/เวร่า/หัวหน้าโจร
- **portrait จริง** แทนภาพตัดจากจอสด (แผงข้อมูลยูนิต)
- **ท่าลม (VFX):** ผู้ใช้เคยติว่าเหมือนโค้ดธรรมดา · รอภาพอ้างอิง
- **บ้าน `npc10`–`npc15`:** ยังไม่ได้ตรวจว่าใช้ภาพบ้านร่วมกันหรือไม่ (ไฟล์มี `npc-house-1..8` + `house-02/03/hero`) ถ้าอยากให้บ้านแต่ละคนไม่ซ้ำ ต้องเจนเพิ่ม — **ยังไม่ยืนยัน**

## ไม่ต้องเจน (ตรวจแล้ว)
- ชาวบ้านที่ทะเบียนเขียน `missing` เฉพาะทิศ SE/NW (ทอม โจ กัส บริน มาร์ธา ซาฟ ลิน มิรา เอลลา ฮิลดา เบิร์ก ฯลฯ ราว 42 รายการ) — **เกมใช้ภาพทิศตรงข้ามกลับด้านแทน** (`js/villager-draw.js` `pic()`) · มีไฟล์ NE+SW ครบ
- ท่าเดินเพื่อนร่วมทีมใน `assets/tactics/` (บรัม ลูน่า เคียร์ มิล เรน นาเดีย ซิกริด ออร์ลา โอลเวน 36 รายการ `missing`) — **ยังไม่ได้ตรวจ** ว่าเกมกลับด้านได้เหมือนกันไหม ถ้าท่ายืน/โจมตีครบแล้วน่าจะไม่บล็อก
- มอนสเตอร์โปรล็อก (แพะ ฟักทอง บอสฟักทอง ด้วงกินใบ ก้อนหิว Byrexael ฯลฯ) · ภาพศัตรูทหาร/ด้วงทมิฬ IMG2/IMG3 · การ์ดต่อสู้ 58 ใบมีภาพจริงแล้ว
- ชุดท่าโจมตีตามอาวุธ 62 ภาพ (หมวด A เดิม) เสร็จ v98.1313 · ภาพปากเหมือง/ประตูด่าน เสร็จ v98.1311
- รายการ `temp` ใน manifest (ชีทรีวิวท่าเดินตัวเอก `hero-walk-review-*` `tactics-hero-*-walk-*` `tactics-equip-log` `action-chest`) เป็นของชั่วคราวสำหรับตรวจ ไม่ใช่ภาพที่เกมขาด
