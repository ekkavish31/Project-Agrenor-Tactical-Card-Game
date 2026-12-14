# รายงานตรวจทางแยก/เหตุการณ์ (Master Audit ข้อ 1ฉ)

> สร้างโดย `node tools/audit-crossroads.cjs --write` · 2026-12-14 · รายงานอย่างเดียว ไม่แก้บท/ธง/โค้ดเกม · skill `.claude/skills/crossroads-authoring/SKILL.md` · TODO HANDOFF H3
> เล่นทุกทางแยก × ทุกผล (ทางเลือก × ชนะ/แพ้ · ทอยผ่าน/พลาด · หน้าต่างปิด `fb` ผ่าน `Crossroads.expire` จริง) บนเซฟจำลอง ด้วยโมดูลจริง (`tools/lib/crossroads-sim.cjs`) · ✗ = ต้องแก้ · ⚠ = ผู้สร้าง/คนอ่านตัดสิน · ตัวเลข `file:line` ชี้ที่มา

## สรุป
- ทางแยก 66 · ผลที่เล่น 290 · **✗ 0** · ⚠ 180
- ตามประตู: 1 ข้อความ·ธง·ราคา ✗0/⚠47 · 2 มีคนอ่านผล ✗0/⚠63 · 3 ผู้พูดมีบทตาม ✗0/⚠36 · 4 ผู้พูดอยู่จริง ✗0/⚠15 · 5 เมืองเข้าได้ ✗0/⚠1 · 6 พี่ชาย/พี่สาว ✗0/⚠0 · 7 ไม่พูดล่วงหน้า ✗0/⚠4 · 8 ไม่ตาย·วันละ 1 ✗0/⚠1 · 9 ระดับ cast ✗0/⚠13 · 10 World Event ✗0/⚠0
- ผู้พูด (`who`) มีบทตามผล: A 53 · B 73 (ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross กลาง — VillageMind ไม่อ่านธง `cr_` js/village-mind.js:188) · C 58 (ตัวละครเนื้อเรื่องไม่มีบทตามผลนี้) · จาก 184 ผลที่มี who
- ผลที่มีคนอ่านในเกม ✓ 188 · อ่านแค่บทส่งท้าย 17 · ไม่มีใครอ่านเฉพาะ 83 · ผลที่ไม่มีราคาที่วัดได้เลย 130
- เทสต์เดิม: `tools/test-crossroads.cjs` ผ่าน (379 ok · 0 fail) · `tools/audit-story-progress.cjs` ผ่าน (รวม 0 บรรทัดที่ต้องดู) · e2e `tools/e2e-fernvale-crossroad*.cjs` รันแยก (Playwright `--trace off`)
- World Event (ข้อ 10): `js/world-events-data.js` **ยังไม่มี** — WE1–WE6 ยังรอ (TODO ข้อ 10 · U6) · ทางแยกที่แตะเรื่องระดับโลก/แคว้นอื่น 14 อันอยู่ในหมวด ⏸ "unknown / blocked-by-lore" ด้านล่าง — ไม่เดาความเชื่อมโยง

## ตารางทางแยก (หนึ่งแถวต่อทางแยก)
ระดับ = ระดับของ who (หรือคนใน cast) · หน้าต่าง = from→until · ทางเลือก = กลไก (– ข้อความ · ⚔ สู้ · 🎲 ทอย · 🎒 ใช้ของ · $ ราคาเงิน · ★ ตามอาชีพ) · เมือง: เปิด/ปิด ตลอดหน้าต่าง · who A/B/C = นับผล

| ทางแยก | who (ระดับ) | cast | เมือง | หน้าต่าง | ทางเลือก | fb | who ตามผล | ✗ | ⚠ |
|---|---|---|---|---|---|---|---|---|---|
| `fugitive` 🏃 เชลยที่หนีมา | — (3) | เชลยศึกคนหนึ่ง | หมู่บ้านวิลโลว์ชอร์, ด่านเมียร์นูล | release→mine | ⚔ – 🎲$10 | ✓ | — |  | 1 |
| `callup` 📜 ใบเรียกพล | นายพลคอร์วิน แธเรล (1) | หนุ่มชาวบ้านที่ได้รับใบเรียกพล | หมู่บ้านวิลโลว์ชอร์, ด่านเมียร์นูล, นครหลวงชอราซา | signs→release | – –$25 ⚔ | ✓ | A5 |  | 3 |
| `firstSick` 🩺 ผู้ติดเชื้อรายแรก | หมอหญิงไอรีน (1) | ชาวบ้านที่มีอาการรอยทมิฬ | หมู่บ้านวิลโลว์ชอร์, หมู่บ้านดีปแคร์น, ธอร์นวอตช์ | release→climax | 🎲 🎒$15 – | ✓ | C2 A3 |  | 5 |
| `mayaBroker` 🪙 ตลาด ❖ | วิก (1) | วิก นายหน้าตลาดมืด | ท่าเรือฟาลเฟรน | wake→chase | – – ⚔ | — | A4 |  |  |
| `corvinInvite` 🎖 คำเชิญของคอร์วิน | นายพลคอร์วิน แธเรล (1) | นายพลคอร์วิน แธเรล | นครหลวงชอราซา | wake→chase | – 🎲 – | ✓ | A4 C1 |  | 4 |
| `convoy` ⛓ ขบวนนักโทษ | พี่น้องเฮลกา (1) | พี่น้องเฮลกา | ด่านเมียร์นูล | release→mine | – 🎲 – | ✓ | A4 C1 |  | 1 |
| `moonRite` 🌙 พิธีคืนจันทร์ม่วง | พี่น้องเฮลกา (1) | พี่น้องเฮลกา | ด่านเมียร์นูล, ธอร์นวอตช์ | wake→chase | – ⚔ – | ✓ | A5 |  | 4 |
| `scent` 🦊 กลิ่น ❖ | ลอร์ริก (1) | ลอร์ริก (Duum'Lorien) | ธอร์นวอตช์ | release→mine | – – 🎲 –★ | ✓ | A4 C2 |  | 2 |
| `armor` 🛡 เกราะ Xyriel | นายพลคอร์วิน แธเรล (1) | ทหารฝ่ายเสบียง | นครหลวงชอราซา | signs→chase | 🎒 – – | ✓ | A4 |  | 1 |
| `sickRefugee` ⛺ ผู้อพยพที่ป่วย | หมอหญิงไอรีน (1) | อิงริด (ผู้อพยพ) | หมู่บ้านวิลโลว์ชอร์, ด่านเมียร์นูล | mine→climax | ⚔$10 – – | ✓ | A5 |  | 2 |
| `languageLeaf` 📖 ภาษาบนจารึก | — (2·cast) | ท่านหญิงโอเดตต์ | นครหลวงชอราซา | wake→mine | – – 🎲 –★ | ✓ | — |  | 4 |
| `gouge` 💸 ราคาที่ขึ้นพร้อมกัน | วิก (1) | พ่อค้าคนหนึ่ง | **ทุกเมือง** | release→mine | – – ⚔ | ✓ | A4 C1 |  | 5 |
| `knightWatch` 🛡 อัศวินที่ทรุดตัวลง | เซอร์ดาร์เรน (1) | เซอร์ดาร์เรนกับอัศวินเวรกลางคืน | หมู่บ้านดีปแคร์น | chase→climax | –$15 – – –★ | ✓ | A2 C3 |  | 2 |
| `prisonerLedger` 📒 ทะเบียนแรงงานที่เพิ่มขึ้นมา | พี่น้องเฮลกา (1) | เสมียนที่ปากเหมืองกับเฮลกา | หมู่บ้านดีปแคร์น, ด่านเมียร์นูล | release→mine | – – – | ✓ | C3 A1 |  | 2 |
| `boudilList` 📋 รายชื่อคนงานที่หาย | — (2·cast) | โบดิล หัวหน้าคนงานเหมือง | หมู่บ้านดีปแคร์น | release→mine | – –$20 – | ✓ | — |  | 3 |
| `lightPass` ☀ ผู้เฝ้าแสงขอทางผ่าน | เมียร์ริส (1) | เมียร์ริส (Elu'Mierwaa) | ธอร์นวอตช์ | release→chase | ⚔ – – | ✓ | A4 C1 |  | 2 |
| `sigrid` 🪓 ซิกริดกับจดหมายจากเหนือ | ซิกริด (2) | ซิกริด | ด่านเมียร์นูล, นครหลวงชอราซา | release→mine | – 🎲 – | — | B4 |  | 4 |
| `bram` 🔨 บรัมกับค่าหัวผู้หนีทัพ | บรัม (2) | บรัม | ด่านเมียร์นูล, นครหลวงชอราซา | signs→mine | ⚔ – – | — | B4 |  | 4 |
| `kier` ⚔ เคียร์กับคำชวนเป็นอัศวิน | เคียร์ (1) | เคียร์ | นครหลวงชอราซา, ด่านเมียร์นูล | signs→mine | – – ⚔ | — | B4 |  | 3 |
| `luna` 📚 ลูน่ากับซากโบราณ | ลูน่า (2) | ลูน่า | นครหลวงชอราซา, ธอร์นวอตช์ | wake→mine | – – – | — | B3 |  | 3 |
| `armySupply` 📦 สัญญาส่งเสบียงกองทัพ | เกรเวน (1) | เกรเวน พ่อค้าจากฟาลเฟรน | นครหลวงชอราซา, ท่าเรือฟาลเฟรน | signs→chase | – –$20 🎲 | ✓ | B5 |  | 1 |
| `caravanEscort` 🐪 ยาที่ติดด่าน | เกรเวน (1) | เกรเวนกับเกวียนยาและเกลือ | ท่าเรือฟาลเฟรน, หมู่บ้านวิลโลว์ชอร์ | release→mine | ⚔ –$30 🎲 | ✓ | B6 |  | 2 |
| `gravenWar` ⚖ เกรเวนผู้ค้าสงคราม | เกรเวน (1) | เกรเวน พ่อค้าจากฟาลเฟรน | ท่าเรือฟาลเฟรน, นครหลวงชอราซา, หมู่บ้านวิลโลว์ชอร์ | chase→climax | –$40 – – | ✓ | B4 |  | 1 |
| `farmLabor` 🌾 ไร่ขาดแรง | ผู้ใหญ่บ้านโอเรน (2) | ผู้ใหญ่บ้านโอเรน | หมู่บ้านเฟิร์นเวล | signs→release | – –$30 🎲 | ✓ | B5 |  | 3 |
| `refugeeShelter` 🏕 ที่พักผู้อพยพ | ผู้ใหญ่บ้านโอเรน (2) | ผู้ใหญ่บ้านโอเรนกับผู้อพยพจากเหนือ | หมู่บ้านเฟิร์นเวล | release→climax | 🎒 –$15 – | ✓ | B4 |  | 2 |
| `granaryAsk` 🌾 ทหารขอยุ้งฉาง | นายพลคอร์วิน แธเรล (1) | ทหารฝ่ายเสบียง | หมู่บ้านเฟิร์นเวล | release→chase | – 🎲 – | ✓ | C5 |  | 4 |
| `leafBeetle` 🪲 ด้วงกินใบ | ผู้ใหญ่บ้านโอเรน (2) | ชาวไร่ที่เฟิร์นเวล | หมู่บ้านเฟิร์นเวล | mine→climax | ⚔ 🎒 – | ✓ | B5 |  | 5 |
| `pilgrimTwo` 🙏 ผู้แสวงบุญเล่าความเชื่อสองแบบ | ฮิวโก้ (2) | ฮิวโก้ ผู้แสวงบุญเฒ่า | หมู่บ้านเฟิร์นเวล, ด่านเมียร์นูล | signs→chase | – – 🎲 | ✓ | B5 |  | 4 |
| `northPriest` 🕯 นักบวชที่ถูกคุมตัว | พี่น้องเฮลกา (1) | นักบวชนิกายรอรุ่งอรุณที่ถูกคุมตัว | ด่านเมียร์นูล, หมู่บ้านดีปแคร์น | release→mine | 🎲 – – –★ | ✓ | C6 |  | 5 |
| `godAnswers` 🌿 เทพตอบอย่างไร | ฮิวโก้ (2) | ฮิวโก้ที่ศาลริมบ่อน้ำร้อน | หมู่บ้านไวน์ฮอลโลว์, ธอร์นวอตช์ | chase→climax | – – –$10 | ✓ | B4 |  | 2 |
| `manMadeGod` 🔥 ศรัทธาที่ก่อรูป | พี่น้องเฮลกา (1) | พี่น้องเฮลกากับทหารที่ภาวนาพร้อมกัน | ด่านเมียร์นูล, ธอร์นวอตช์, นครหลวงชอราซา | mine→climax | – 🎲 – | ✓ | C4 A1 |  | 2 |
| `dragonTale` 🐉 เรื่องเล่ามังกรไฟดำ | — (3) | ลูกเรือเฒ่าที่ท่าเรือ | ท่าเรือฟาลเฟรน, หมู่บ้านไวน์ฮอลโลว์, ธอร์นวอตช์ | signs→chase | 🎲 –$15 – | ✓ | — |  | 3 |
| `dragonAsh` 🌋 เถ้าดำเหนือไร่องุ่น | — (3) | ชาวไร่องุ่นที่ไวน์ฮอลโลว์ | หมู่บ้านไวน์ฮอลโลว์, ท่าเรือฟาลเฟรน | chase→climax | – 🎲 – | ✓ | — |  | 2 |
| `dragonOmen` 🔥 สัญญาณจากภูเขาไฟใต้ | — (3) | คนส่งข่าวจากชายฝั่งใต้ | ท่าเรือฟาลเฟรน, หมู่บ้านไวน์ฮอลโลว์, นครหลวงชอราซา | mine→climax | – 🎒 – | ✓ | — |  | 2 |
| `dragonName` 📜 ชื่อบนจารึก | — (2·cast) | ท่านหญิงโอเดตต์ | นครหลวงชอราซา | chase→climax | – – – | ✓ | — |  | 3 |
| `dragonWell` 🕯 สิ่งที่มันเฝ้า | เมียร์ริส (1) | เมียร์ริส ผู้เฝ้าแสง | ธอร์นวอตช์ | mine→climax | – – – | ✓ | C4 |  | 2 |
| `nirasaLedger` ⛓ สมุดบัญชีสองเล่มที่ท่าเนียราซา | — (2·cast) | นายเรือเซลด้า | นครเนียราซา | signs→mine | – – – | ✓ | — |  | 1 |
| `nolasaVote` 🐪 สภานายกองคาราวาน | — (2·cast) | นายกองเดเมียน | นครโนลาซา | release→climax | – – – | ✓ | — |  | 3 |
| `palasaTable` 🌾 โต๊ะกลมที่ไม่มีหัวโต๊ะ | — (2·cast) | ผู้แทนเอดริน | นครฟาลาซา | release→climax | – – – | ✓ | — |  | 2 |
| `nulasaThaw` 🕊 ประตูนูลาซาเปิดแง้ม | — (3) | ทหารยามประตูนูลาซา | นครนูลาซา | end→∞ | – – – | ไม่เกิด | — |  | 2 |
| `firstRumor` 🗞 ข่าวลือแรกจากทางเหนือ | — (3) | พ่อค้าเร่จากทางเหนือ | หมู่บ้านเฟิร์นเวล, หมู่บ้านบรู๊คเมียร์, นครหลวงชอราซา | free→signs | –$10 – – | ✓ | — |  | 3 |
| `brookHarvest` 🌾 ทุ่งที่ขาดมือ | — (2·cast) | ผู้ใหญ่บ้านแอนนา | หมู่บ้านบรู๊คเมียร์ | signs→release | – – – | ✓ | — |  | 2 |
| `brookBees` 🐝 ผึ้งที่ไม่บินไปทางตะวันออก | — (2·cast) | ลุงโอดริก | หมู่บ้านบรู๊คเมียร์ | chase→climax | – – – | ✓ | — |  | 2 |
| `nirtalToll` ⛵ ค่าผ่านปากน้ำของเนียร์ทาล | เกรเวน (1) | เกรเวน พ่อค้าจากฟาลเฟรน | หมู่บ้านวิลโลว์ชอร์, ท่าเรือฟาลเฟรน | signs→mine | –$20 – – | ✓ | B4 |  | 2 |
| `noluthCaravan` 🐎 คาราวานที่อ้อมด่าน | — (3) | นายกองคาราวานโนลูท | ท่าเรือฟาลเฟรน, หมู่บ้านบรู๊คเมียร์ | release→climax | – – –$15 | ✓ | — |  |  |
| `urathalGrain` 🌾 ข้าวสองใบส่ง | — (3) | ผู้แทนหมู่บ้านในสมาพันธ์อูราทาล | หมู่บ้านไวน์ฮอลโลว์, นครหลวงชอราซา | release→climax | – – – | ✓ | — |  |  |
| `mirnulPapers` 📜 ครอบครัวไม่มีใบผ่านทาง | — (2·cast) | ผู้กองโรว์แลนด์ | ด่านเมียร์นูล | signs→chase | – –$12 – | ✓ | — |  | 2 |
| `texiaLetter` ⛰ จดหมายจากเท็กเซีย | โอลเวน (2) | โอลเวน | ธอร์นวอตช์, หมู่บ้านเฟิร์นเวล | wake→mine | – – – | ✓ | B4 |  | 5 |
| `gravenPartner` 🤝 หุ้นส่วนของเกรเวน | เกรเวน (1) | เกรเวน พ่อค้าจากฟาลเฟรน | ท่าเรือฟาลเฟรน, หมู่บ้านเฟิร์นเวล | signs→release | – – – | ✓ | B4 |  | 1 |
| `gravenCart` 🛒 เกวียนที่ไม่มีชื่อผู้รับ | เกรเวน (1) | เกรเวนกับขบวนเกวียน | นครหลวงชอราซา, ด่านเมียร์นูล | release→mine | – – – | ✓ | B4 |  | 5 |
| `supplyLedger` 📒 บัญชีที่ขาดหน้า | — (3) | ผู้ตรวจการฝ่ายเสบียง | นครหลวงชอราซา | chase→climax | – – – | ✓ | — |  | 3 |
| `gusOrders` ⚒ เตาของกัสไม่ว่าง | กัส (1) | กัส ช่างตีเหล็ก | หมู่บ้านเฟิร์นเวล | signs→release | – – – | ✓ | B4 |  | 3 |
| `darrenArmor` 🛡 ข้อสังเกตของอัศวิน | เซอร์ดาร์เรน (1) | เซอร์ดาร์เรน | หมู่บ้านดีปแคร์น | release→chase | – – – | ✓ | C3 A1 |  | 4 |
| `jobWatch` 🛡 เวรยามคืนหนึ่ง | เซอร์ดาร์เรน (1) | เซอร์ดาร์เรน | หมู่บ้านดีปแคร์น | release→climax | – – – | ✓ | C4 |  | 3 |
| `jobHunt` 🏹 รอยเดียวกัน | ลอร์ริก (1) | ลอร์ริก | ธอร์นวอตช์ | wake→mine | – – – | ✓ | C3 A1 |  | 3 |
| `jobMagus` ✶ ผลึกที่ไม่ยอมนิ่ง | — (2·cast) | อาจารย์ซีลัส | นครหลวงชอราซา | release→climax | – – – | ✓ | — |  | 4 |
| `jobWarden` ✚ หนึ่งวันที่เรือนพยาบาล | หมอหญิงไอรีน (1) | หมอไอรีน | หมู่บ้านวิลโลว์ชอร์ | release→climax | – – – | ✓ | C3 A1 |  | 5 |
| `jobEye` ✉ จดหมายที่ต้องข้ามด่าน | — (3) | หญิงชราหน้าด่าน | ด่านเมียร์นูล | signs→mine | – – – | ✓ | — |  | 2 |
| `lightNews` ☀ ข่าวถึงผู้เฝ้าแสง | เมียร์ริส (1) | เมียร์ริส | ธอร์นวอตช์ | chase→climax | – – – | ✓ | C4 |  | 3 |
| `shadowTrail` 🌑 รอยที่สอง | ลอร์ริก (1) | ลอร์ริก | ธอร์นวอตช์ | chase→climax | – – – | ✓ | C4 |  | 3 |
| `rangersMeet` ⚖ สองฝ่ายในค่ายเดียว | เมียร์ริส (1) | เมียร์ริสกับลอร์ริก | ธอร์นวอตช์ | chase→climax | – – – | ✓ | C4 |  | 3 |
| `northAsk` ❄ ของฝากถึงนูลาซา | — (2·cast) | ป้าซิกเน | นครนูลาซา | end→∞ | – – –$20 | ไม่เกิด | — |  | 5 |
| `n9Ask` 📜 จารึกอีกสามที่ | — (2·cast) | ท่านหญิงโอเดตต์ | นครหลวงชอราซา | wake→climax | – – – | ✓ | — |  | 3 |
| `n9Mine` 📜 จารึกปากเหมือง | — (3) | คนงานเหมือง | หมู่บ้านดีปแคร์น | wake→climax | – – –$3 | ✓ | — |  | 3 |
| `n9Shrine` 📜 จารึกศาลเจ้า | — (2·cast) | นักบวชเบเนดิกต์ | หมู่บ้านไวน์ฮอลโลว์ | wake→climax | –$5 – – | ✓ | — |  | 3 |
| `n9Swamp` 📜 จารึกใต้น้ำ | — (3) | คนเรือวิลโลว์ชอร์ | หมู่บ้านวิลโลว์ชอร์ | wake→climax | – –$8 – | ✓ | — |  | 2 |

## ทางแยก × ผล
ธง = ที่ผลนี้เขียน (ไม่นับ `crDay`) · แนวโน้ม = lean ที่ขึ้นมากสุด (= ที่หมู่บ้านได้ยิน js/world-map.js:842) · ราคา/ได้ = ชื่อเสียง (Factions.add) เงิน ของ เวลา Mip · ผู้อ่าน = ใครอ่านผลนี้ในเกม (บท = บทคน · ระบบ · ทางแยก = when/ทางเลือกของอันอื่น · จบ = บทส่งท้ายเท่านั้น) · who = บทตามผลของผู้พูด (A มีบทใหม่ · B ชาวเฟิร์นเวลได้แค่ STORY_REACT.cross · C ไม่มี · — ไม่มี who)

| ทางแยก | ผล | ธง | แนวโน้ม | ราคา | ได้ | ข้อความแรก | ผู้อ่าน | who |
|---|---|---|---|---|---|---|---|---|
| `fugitive` | ซ่อนเขาไว้ที่โรงเตี๊ยม · ชนะ | lean_north=1 mineInfo=1 cr_fugitive=1 | north | crown-1 | village+2 | เขากินข้าวต้มสองชาม แล้วเล่าเรื่องชั้นล่างทั้งคืน — ที่นั่นไ | บท js/story-cast.js:140 · ระบบ js/main-story.js:89 · บท js/story-cast.js:541 | — |
| `fugitive` | ซ่อนเขาไว้ที่โรงเตี๊ยม · แพ้ | cr_fugitive=1 | none | village-1 | crown+1 | ทหารลากเชลยออกไปทั้งที่เขามองมาทางคุณ — โรงเตี๊ยมถูกค้นจนพัง | บท js/story-cast.js:140 | — |
| `fugitive` | ส่งตัวคืนให้ทหาร | lean_crown=1 cr_fugitive=2 | crown | village-1 | crown+2 garrison+1 | ทหารรับตัวไปโดยไม่พูดอะไร ชายคนนั้นหันมามองคุณครั้งเดียว… แล | บท js/story-cast.js:141 | — |
| `fugitive` | พาไปหาผู้เฝ้าแสงที่ธอร์นวอตช์ · ทอยผ่าน | lean_light=1 mineInfo=1 cr_fugitive=3 | light | crown-1 เงิน-10 | light+2 | 🎲 ความแม่นยำ 0 / ต้อง 9 — โอกาส 10% → สำเร็จ | ระบบ js/main-story.js:89 · บท js/story-cast.js:541 · บท js/story-cast.js:550 | — |
| `fugitive` | พาไปหาผู้เฝ้าแสงที่ธอร์นวอตช์ · ทอยพลาด | cr_fugitive=3 | none | เงิน-10 | crown+1 | 🎲 ความแม่นยำ 0 / ต้อง 9 — โอกาส 10% → พลาด | — | — |
| `fugitive` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_fugitive="fb" | none | — | crown+1 | ข่าวบอกว่าทหารจับเชลยที่หนีมาได้ในคืนเดียวกัน — เรื่องที่เขา | — | — |
| `callup` | ไปส่งเขาที่ด่าน (1 ชม.) | lean_crown=1 cr_callup=1 | crown | เวลา 1 ชม. | crown+1 garrison+2 | คุณเดินไปกับเขาจนถึงด่าน ทหารฝึกรับตัวไปอย่างสุภาพ "เขาจะได้ | บท js/story-cast.js:83 | A +1 |
| `callup` | จ่ายค่าไถ่แทน (25 💰) | lean_village=1 cr_callup=2 | village | crown-1 เงิน-25 | village+2 | เจ้าหน้าที่รับเงินโดยไม่เงยหน้า แม่ของหนุ่มคนนั้นร้องไห้ตอนท | บท js/story-cast.js:84 · บท js/story-cast.js:169 | A +1 |
| `callup` | ให้เขาหลบไปก่อน · ชนะ | lean_village=1 cr_callup=3 | village | garrison-2 | village+1 | คุณชี้ทางเก่าไปทางป่าให้ หนุ่มคนนั้นพยักหน้าเงียบ ๆ แล้วหายไ | บท js/story-cast.js:85 · บท js/story-cast.js:167 | A +1 |
| `callup` | ให้เขาหลบไปก่อน · แพ้ | cr_callup=3 | none | village-1 | garrison+1 | คุณพ้นมาได้ แต่หนุ่มหลงทางในป่า ทหารตรวจพบเขาในเช้าวันถัดมา | บท js/story-cast.js:85 · บท js/story-cast.js:167 | A +1 |
| `callup` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_callup="fb" | none | — | garrison+1 | หนุ่มคนนั้นถูกรับตัวไปเมื่อเช้า ไม่มีเสียงขัดขืน ไม่มีใครมาส | — | A +2 |
| `firstSick` | กักตัวที่บ้านและเฝ้าดู · ทอยผ่าน | lean_village=1 cr_firstSick=1 | village | — | village+1 | 🎲 ความรู้ 0 / ต้อง 8 — โอกาส 10% → สำเร็จ | — | C |
| `firstSick` | กักตัวที่บ้านและเฝ้าดู · ทอยพลาด | cr_firstSick=1 | none | village-1 |  | 🎲 ความรู้ 0 / ต้อง 8 — โอกาส 10% → พลาด | — | C |
| `firstSick` | พาไปเรือนพยาบาล (15 💰) | infectedHelped=1 cr_firstSick=2 | none | เงิน-15 ใช้ของ | village+2 temple+1 | หมอหญิงไอรีนใช้ผ้าชุบน้ำสมุนไพรเช็ดหน้าเขา "ยังทัน" เธอบอก " | บท js/story-cast.js:151 | A +1 |
| `firstSick` | ส่งไปให้ทหารที่ด่านจัดการ | lean_crown=1 cr_firstSick=3 | crown | village-2 | garrison+2 | ทหารพาเขาไปโดยไม่พูดอะไร ชาวบ้านมองคุณด้วยสายตาที่ไม่ใช่สายต | บท js/story-cast.js:152 | A +1 |
| `firstSick` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_firstSick="fb" | none | village-1 |  | ข่าวบอกว่าชายคนนั้นหายไปจากหมู่บ้านในคืนเดียว ไม่มีใครพูดถึง | — | A +1 |
| `mayaBroker` | ขายให้ตลาด | cr_mayaBroker=1 | none | ใช้ของ | merchants+1 เงิน+270 | ขายชิ้นส่วนไปในราคา 270 💰 — ❖ ผลึกหิวจาง | บท js/story-cast.js:157 · ระบบ js/story-map-data.js:259 | A +1 |
| `mayaBroker` | เก็บไว้ให้ Mip | lean_village=1 cr_mayaBroker=2 | village | — |  | คุณเก็บถุงไว้ในกระเป๋า วิกยักไหล่ "ถ้าเปลี่ยนใจ ข้าอยู่แถวนี | บท js/story-cast.js:158 · ระบบ js/story-map-data.js:259 | A +1 |
| `mayaBroker` | ขายให้ผู้ซื้อลึกลับ · ชนะ | lean_shadow=1 cr_mayaBroker=3 | shadow | merchants-1 ใช้ของ | shadow+2 เงิน+372 | มีมือสวมถุงมือดำรับถุงไปโดยไม่เห็นหน้า คุณได้ 372 💰 และความ | บท js/story-cast.js:159 · ระบบ js/story-map-data.js:259 | A +1 |
| `mayaBroker` | ขายให้ผู้ซื้อลึกลับ · แพ้ | cr_mayaBroker=3 | none | shadow-1 ใช้ของ |  | คุณแพ้ พวกเขายึด ❖ ไปโดยไม่จ่ายสักเหรียญ — ❖ ผลึกหิวจาง | บท js/story-cast.js:159 · ระบบ js/story-map-data.js:259 | A +1 |
| `corvinInvite` | ปฏิเสธตรง ๆ | lean_village=1 cr_corvinInvite=1 | village | supply-1 |  | คอร์วินมองคุณนาน "ข้าไม่ชอบถูกปฏิเสธ แต่ข้าชอบคนที่รู้ว่าตัว | บท js/story-cast.js:86 · ระบบ js/story-map-data.js:259 | A +1 |
| `corvinInvite` | ตบตา — รับปากไว้ก่อน · ทอยผ่าน | corvinTrick=true cr_corvinInvite=2 | none | — | supply+1 | 🎲 ความแม่นยำ 0 / ต้อง 8 — โอกาส 10% → สำเร็จ | บท js/story-cast.js:87 · ระบบ js/story-map-data.js:259 | A +1 |
| `corvinInvite` | ตบตา — รับปากไว้ก่อน · ทอยพลาด | corvinSuspect=true cr_corvinInvite=2 | none | supply-2 corvinSuspect=true |  | 🎲 ความแม่นยำ 0 / ต้อง 8 — โอกาส 10% → พลาด | บท js/story-cast.js:87 · ระบบ js/story-map-data.js:259 | A +1 |
| `corvinInvite` | ร่วมมือเรื่องเสบียง แต่ไม่ให้ยุ่งกับ Mip | corvinHelped=true lean_crown=1 cr_corvinInvite=3 | crown | — | supply+2 crown+1 | คุณเสนอช่วยเรื่องบัญชีและการขนส่งเสบียง แต่ Mip ไม่อยู่ในข้อ | บท js/story-cast.js:88 · บท js/story-cast.js:166 · ระบบ js/story-map-data.js:259 | A +1 |
| `corvinInvite` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_corvinInvite="fb" | none | supply-1 |  | คอร์วินส่งคนมาแจ้งว่า "ข้อเสนอหมดอายุแล้ว" — แต่สายตาของเขาย | ระบบ js/story-map-data.js:259 | C |
| `convoy` | ปล่อยผ่านเงียบ ๆ | cr_convoy=1 | none | north-1 | garrison+1 | คุณยืนมองขบวนผ่านไป เฮลกาหลับตา สวดบางอย่างเบา ๆ แล้วเดินจาก | บท js/story-cast.js:102 · ระบบ js/story-map-data.js:259 | A +1 |
| `convoy` | ตามขบวนไปดูเหมือง · ทอยผ่าน | mineInfo=1 convoyFollowed=true cr_convoy=2 | none | เวลา 2 ชม. | north+1 | 🎲 ความแม่นยำ 0 / ต้อง 10 — โอกาส 10% → สำเร็จ | บท js/story-cast.js:103 · ระบบ js/story-map-data.js:259 · ระบบ js/main-story.js:89 | A +1 |
| `convoy` | ตามขบวนไปดูเหมือง · ทอยพลาด | mineInfo=1 convoyFollowed=true cr_convoy=2 | none | เวลา 2 ชม. | north+1 | 🎲 ความแม่นยำ 0 / ต้อง 10 — โอกาส 10% → พลาด | บท js/story-cast.js:103 · ระบบ js/story-map-data.js:259 · ระบบ js/main-story.js:89 | A +1 |
| `convoy` | แจ้งทหารว่ามีคนไม่เต็มใจ | lean_crown=1 cr_convoy=3 | crown | north-2 | garrison+2 crown+1 | ทหารพยักหน้า "เรื่องนั้นไม่ใช่ธุระของพ่อค้า" แต่คุณเห็นเขาจด | บท js/story-cast.js:104 · ระบบ js/story-map-data.js:259 | A +1 |
| `convoy` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_convoy="fb" | none | north-1 |  | ขบวนผ่านด่านไปเมื่อคืนโดยไม่มีใครทำอะไร — เฮลกาหายไปจากด่านต | ระบบ js/story-map-data.js:259 | C |
| `moonRite` | ไปร่วมพิธี | faithHeard=1 cr_moonRite=1 | none | — | north+1 | เฮลกาเล่า "เทพไม่ได้จากไป… ท่านหลับ รอวันที่โลกพร้อมจะฟังอีก | บท js/story-cast.js:105 · ระบบ js/story-map-data.js:259 · บท js/story-cast.js:497 | A +1 |
| `moonRite` | อยู่เฝ้า Mip · ชนะ | cr_moonRite=2 | none | ใช้ของ |  | คุณยืนคุ้ม Mip จนรุ่งเช้า สัตว์ทมิฬตัวสุดท้ายล้มลงข้างเทียน  | บท js/story-cast.js:106 · ระบบ js/story-map-data.js:259 | A +1 |
| `moonRite` | อยู่เฝ้า Mip · แพ้ | cr_moonRite=2 | none | Mip ดำ +4 |  | พวกมันแตะตัว Mip ได้ก่อนคุณจะไล่ทัน — ขนของเจ้าตัวเล็กมืดลงอ | บท js/story-cast.js:106 · ระบบ js/story-map-data.js:259 | A +1 |
| `moonRite` | ตามเสียงที่ก้องในหัว | serrienHeard=1 cr_moonRite=3 | none | — |  | เสียงของใครบางคนเบามากจนจับสำเนียงไม่ได้ "…ข้าไม่ได้ต้องการท | บท js/story-cast.js:107 · ระบบ js/story-map-data.js:259 · ระบบ js/main-quests.js:22 | A +1 |
| `moonRite` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_moonRite="fb" | none | — |  | คืนจันทร์ม่วงผ่านไป เช้าวันนั้น Mip ซึมกว่าปกติ แต่ก็ไม่มีอะ | ระบบ js/story-map-data.js:259 | A +2 |
| `scent` | แลกข้อมูลกับ ❖ หนึ่งชิ้น | lean_shadow=1 mineInfo=1 cr_scent=1 | shadow | ใช้ของ | shadow+2 | ลอร์ริกพยักหน้า "ที่ต้นตอ… มีบางอย่างหิวมานานแล้ว" เขาไม่พูด | บท js/story-cast.js:120 · บท js/story-cast.js:126 · ทางแยก js/crossroads.js:580 | A +1 |
| `scent` | บอกว่าไม่ขาย | lean_village=1 cr_scent=2 | village | — |  | ลอร์ริกยิ้มบาง "เข้าใจ" แล้วลุกจากไป — ข้างหลังมีรอยเท้าเล็ก | บท js/story-cast.js:127 · ทางแยก js/crossroads.js:580 · ทางแยก js/crossroads.js:589 | A +1 |
| `scent` | ตอบว่าไม่รู้เรื่อง · ทอยผ่าน | cr_scent=3 | none | shadow-1 |  | 🎲 ความแม่นยำ 0 / ต้อง 9 — โอกาส 10% → สำเร็จ | บท js/story-cast.js:121 · บท js/story-cast.js:128 · ทางแยก js/crossroads.js:580 | A +1 |
| `scent` | ตอบว่าไม่รู้เรื่อง · ทอยพลาด | cr_scent=3 | none | ใช้ของ | shadow+1 | 🎲 ความแม่นยำ 0 / ต้อง 9 — โอกาส 10% → พลาด | บท js/story-cast.js:121 · บท js/story-cast.js:128 · ทางแยก js/crossroads.js:580 | A +1 |
| `scent` | อ่านรอยเท้าที่ตามเขามาเอง | mineInfo=1 lean_village=1 cr_scent=4 | village | — | shadow+1 | คุณไม่แลกอะไรกับลอร์ริก แต่ก้มดูรอยที่เขาทิ้งไว้ — รอยเล็กนั | ทางแยก js/crossroads.js:580 · ทางแยก js/crossroads.js:589 · ระบบ js/story-map-data.js:259 | C |
| `scent` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_scent="fb" | none | — |  | ลอร์ริกหายไปจากค่ายเมื่อคืน — ไม่มีใครรู้ว่าไปไหน แต่รอยเท้า | ทางแยก js/crossroads.js:580 · ทางแยก js/crossroads.js:589 · ระบบ js/story-map-data.js:259 | C |
| `armor` | รับส่งของให้ (+40 💰) | armorSupplied=true lean_crown=1 cr_armor=1 | crown | light-2 ใช้ของ | crown+2 supply+1 เงิน+40 | คุณจดคำสั่งซื้อและบอกกัสทางจดหมาย เกราะชุดแรกไปถึงแนวรบก่อนใ | บท js/story-cast.js:89 · บท js/story-cast.js:125 · ทางแยก js/crossroads.js:508 | A +1 |
| `armor` | ถ่วงเวลา | lean_light=1 cr_armor=2 | light | crown-1 | light+1 | คุณบอกว่าวัตถุดิบไม่พอ ทหารจดบันทึกอย่างผิดหวัง หญิงชุดสีอ่อ | บท js/story-cast.js:90 · ทางแยก js/crossroads.js:508 · ระบบ js/story-map-data.js:259 | A +1 |
| `armor` | ปฏิเสธออร์เดอร์ | lean_village=1 cr_armor=3 | village | crown-2 | light+1 | ทหารมองคุณเหมือนไม่เชื่อ "ท่านจะเสียตลาดนะ" เขาว่า | บท js/story-cast.js:91 · ทางแยก js/crossroads.js:508 · ระบบ js/story-map-data.js:259 | A +1 |
| `armor` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_armor="fb" | none | — | crown+1 | ราชสำนักสั่งเกราะจากช่างคนอื่นไปแล้ว — ราคาของเหล็กในตลาดขึ้ | ทางแยก js/crossroads.js:508 · ระบบ js/story-map-data.js:259 | A +2 |
| `sickRefugee` | ช่วยพยุงไปเรือนพยาบาล (10 💰) · ชนะ | infectedHelped=1 cr_sickRefugee=1 | none | เงิน-10 | village+2 temple+1 | ไอรีนรับตัวไว้โดยไม่ถามอะไร "ยังทัน… แต่ที่นี่เตียงเต็มแล้ว" | บท js/story-cast.js:94 · บท js/story-cast.js:153 · บท js/story-cast.js:19 | A +1 |
| `sickRefugee` | ช่วยพยุงไปเรือนพยาบาล (10 💰) · แพ้ | cr_sickRefugee=1 | none | village-1 เงิน-10 |  | คุณช่วยเธอออกมาได้ แต่ค่ายเสียหาย ต้องจ่ายค่าซ่อม 10 💰 และช | บท js/story-cast.js:94 · บท js/story-cast.js:153 · บท js/story-cast.js:19 | A +1 |
| `sickRefugee` | ให้ค่ายกันห้องแยก | cr_sickRefugee=2 | none | village-1 | garrison+1 | ค่ายกั้นผ้าใบแยกเต็นท์ให้เธอ อาการนิ่งอยู่สองวัน — แต่คนในค่ | บท js/story-cast.js:95 · บท js/story-cast.js:154 · บท js/story-cast.js:19 | A +1 |
| `sickRefugee` | เดินผ่านไป | cr_sickRefugee=3 | none | village-2 |  | คุณเดินต่อโดยไม่หันกลับ — เสียงทอร์เบนร้องเรียกแม่ตามหลังมาถ | บท js/story-cast.js:155 · บท js/story-cast.js:19 · บท js/story-cast.js:43 | A +1 |
| `sickRefugee` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_sickRefugee="fb" | none | village-1 |  | ค่ายย้ายไปที่อื่นเมื่อคืน มีรายงานว่าหญิงคนนั้นถูกส่งไปที่ด่ | บท js/story-cast.js:19 · บท js/story-cast.js:43 · ระบบ js/story-map-data.js:259 | A +1 |
| `languageLeaf` | แบ่งความรู้ให้ราชสำนัก (+30 💰) | studyShared=true lean_crown=1 cr_languageLeaf=1 | crown | — | crown+2 เงิน+30 | พิพิธภัณฑ์รับสำเนาไปจัดแสดงเป็นความรู้ใหม่ — โอเดตต์ขอบคุณแล | บท js/story-cast.js:163 · ระบบ js/story-map-data.js:259 | — |
| `languageLeaf` | เก็บไว้ที่สำนักชายป่า | studyKept=true lean_light=1 cr_languageLeaf=2 | light | — | light+1 | โอเดตต์ถอนหายใจ "เข้าใจ… ความรู้บางอย่างไม่ได้อยากถูกจัดแสดง | บท js/story-cast.js:164 · ระบบ js/story-map-data.js:259 | — |
| `languageLeaf` | บอกแค่ครึ่งเดียว · ทอยผ่าน | ruinStudy=1 studyHalf=true cr_languageLeaf=3 | none | — | crown+1 | 🎲 ความรู้ 0 / ต้อง 9 — โอกาส 10% → สำเร็จ | บท js/story-cast.js:165 · ระบบ js/story-map-data.js:259 · ทางแยก js/crossroads.js:178 | — |
| `languageLeaf` | บอกแค่ครึ่งเดียว · ทอยพลาด | studyHalf=true cr_languageLeaf=3 | none | — |  | 🎲 ความรู้ 0 / ต้อง 9 — โอกาส 10% → พลาด | บท js/story-cast.js:165 · ระบบ js/story-map-data.js:259 | — |
| `languageLeaf` | ถอดวงจรต่อเองตรงนั้น | studyHalf=true ruinStudy=1 cr_languageLeaf=4 | none | — | crown+1 | คุณรับปากกาจากโอเดตต์ แล้วลองส่งพลังเข้าลายเส้นสองเส้นแรกที่ | ระบบ js/story-map-data.js:259 · ทางแยก js/crossroads.js:178 · ทางแยก js/crossroads.js:209 | — |
| `languageLeaf` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_languageLeaf="fb" | none | — |  | พิพิธภัณฑ์ถอดจารึกนั้นต่อโดยไม่มีคุณ — ผลออกมาครึ่ง ๆ กลาง ๆ | ระบบ js/story-map-data.js:259 | — |
| `gouge` | ร่วมขึ้นราคา (+30 💰) | greed=1 cr_gouge=1 | none | village-2 | merchants+2 เงิน+30 | กำไรเข้ากระเป๋าเร็วกว่าที่คิด — แต่เมื่อออกจากร้าน อากาศรอบต | บท js/story-cast.js:160 | A +1 |
| `gouge` | ขายราคาเดิม | lean_village=1 cr_gouge=2 | village | merchants-1 | village+2 | พ่อค้ายักไหล่ แต่เด็กคนหนึ่งที่รออยู่หน้าแผงยิ้มให้คุณก่อนวิ | บท js/story-cast.js:161 | A +1 |
| `gouge` | เปิดโปงในที่ประชุมตลาด · ชนะ | cr_gouge=3 | none | merchants-3 | village+2 crown+1 | เสียงในตลาดแตกเป็นสองฝ่าย แต่พ่อค้าหลายรายยอมคงราคา ส่วนคุณม | บท js/story-cast.js:162 | A +1 |
| `gouge` | เปิดโปงในที่ประชุมตลาด · แพ้ | cr_gouge=3 | none | merchants-3 village-1 |  | คุณเสียท่า ลูกน้องฉีกกระดาษหลักฐานทิ้งต่อหน้า — ตลาดเงียบลงเ | บท js/story-cast.js:162 | A +1 |
| `gouge` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_gouge="fb" | none | — |  | ราคาเหล็กและข้าวขึ้นอีกรอบโดยไม่มีใครขัด — ชาวบ้านบ่นแต่ไม่ม | — | C |
| `knightWatch` | พยุงไปเรือนพยาบาลที่วิลโลว์ชอร์ (−15 💰) | knightWatch="carried" infectedHelped=1 mineInfo=1 cr_knightWatch=1 | none | เงิน-15 | garrison+1 village+1 | ไอรีนปลดเกราะออกโดยไม่ถามว่าเป็นของใคร เธอบอกว่า "ตัวเกราะเอ | บท js/story-cast.js:143 · บท js/story-cast.js:144 · ระบบ js/main-story.js:89 | A +1 |
| `knightWatch` | ให้ดาร์เรนรายงานผู้บังคับบัญชา | knightWatch="reported" lean_crown=1 cr_knightWatch=2 | crown | — | garrison+2 crown+1 | ดาร์เรนพยักหน้าช้า ๆ "ข้าจะเขียนรายงานตามที่เห็น" เขาไม่ได้บ | บท js/story-cast.js:143 · บท js/story-cast.js:144 | A +1 |
| `knightWatch` | ไม่ยุ่ง — แค่ช่วยเรียกคนมาแบก | knightWatch="ignored" cr_knightWatch=3 | none | — | garrison+1 | คุณช่วยเรียกอัศวินเวรถัดไปมาแบกคนเจ็บเข้าที่พัก ดาร์เรนกล่าว | บท js/story-cast.js:143 · บท js/story-cast.js:144 | C |
| `knightWatch` | คุยกับอัศวินแบบคนอาชีพเดียวกัน | knightWatch="talked" mineInfo=1 cr_knightWatch=4 | none | — | garrison+2 | คุณนั่งลงข้างเขาและถามเรื่องเวรกับน้ำหนักเกราะ แบบที่คนยืนเว | บท js/story-cast.js:143 · บท js/story-cast.js:144 · ระบบ js/main-story.js:89 | C |
| `knightWatch` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | knightWatch="ignored" cr_knightWatch="fb" | none | — |  | อัศวินหนุ่มถูกย้ายออกจากเวรกลางคืนเงียบ ๆ ไม่มีใครบอกว่าเกิด | บท js/story-cast.js:143 · บท js/story-cast.js:144 | C |
| `prisonerLedger` | คัดเลขรายการและวันที่ไว้ | prisonerLedger="copied" mineInfo=1 laborEvidence=true cr_prisonerLedge | none | crown-1 | north+1 | คุณคัดเฉพาะเลขกับวันที่ ไม่แตะชื่อ เฮลกาหันไปมองทางอื่นตอนคุ | บท js/story-cast.js:145 · บท js/story-cast.js:146 · ระบบ js/main-story.js:89 | C |
| `prisonerLedger` | ถามเฮลกาว่าเธอรู้จักใครในนั้น | prisonerLedger="asked" mineInfo=1 faithHeard=1 cr_prisonerLedger=2 | none | — | north+2 | เฮลกาเงียบนานก่อนบอกชื่อสองชื่อ "คนของเราถูกพาผ่านด่านเมื่อเ | บท js/story-cast.js:145 · บท js/story-cast.js:146 · ระบบ js/main-story.js:89 | A +1 |
| `prisonerLedger` | ปิดสมุดและเดินผ่านไป | prisonerLedger="skipped" cr_prisonerLedger=3 | none | — | garrison+1 | คุณปิดสมุดเล่มนั้นเบา ๆ เสมียนกลับมาแล้วทำเหมือนไม่เห็น เฮลก | บท js/story-cast.js:145 · บท js/story-cast.js:146 | C |
| `prisonerLedger` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | prisonerLedger="skipped" cr_prisonerLedger="fb" | none | — |  | สมุดทะเบียนถูกเก็บเข้าตู้ล็อกตั้งแต่เช้า ไม่มีใครเห็นคอลัมน์ | บท js/story-cast.js:145 · บท js/story-cast.js:146 | C |
| `boudilList` | รับรายชื่อไว้และสัญญาว่าจะมองหา | listKept=true lean_village=1 mineInfo=1 cr_boudilList=1 | village | — | village+1 | โบดิลกุมมือคุณแน่น "แค่รู้ว่ามีคนมองหา… ก็พอแล้ว" | บท js/story-cast.js:131 · ระบบ js/main-story.js:89 · บท js/story-cast.js:541 | — |
| `boudilList` | ให้เงินช่วยครอบครัวของพวกเขา (20 💰) | familiesHelped=true cr_boudilList=2 | none | เงิน-20 | village+2 | โบดิลไม่ถามว่าทำไม เขาแค่พยักหน้าแล้วเดินไปแจกให้ครอบครัวทีล | บท js/story-cast.js:132 | — |
| `boudilList` | บอกว่ายังไม่ใช่ธุระของคุณ | cr_boudilList=3 | none | — | crown+1 | โบดิลพับกระดาษเก็บ "ข้าเข้าใจ… ทุกคนมีเรื่องของตัวเอง" เขาหั | บท js/story-cast.js:133 | — |
| `boudilList` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_boudilList="fb" | none | village-1 |  | โบดิลเลิกถามหาคนช่วย — เขาเริ่มเขียนชื่อคนงานเพิ่มในกระดาษเด | — | — |
| `lightPass` | รับรองพวกเขาต่อเรนัลด์ · ชนะ | lean_light=1 cr_lightPass=1 | light | guild-1 | light+2 | เรนัลด์ถอนหายใจและเปิดประตูข้างให้ "ถ้าเกิดเรื่อง ข้าจะบอกว่ | บท js/story-cast.js:117 · บท js/story-cast.js:122 · ทางแยก js/crossroads.js:571 | A +1 |
| `lightPass` | รับรองพวกเขาต่อเรนัลด์ · แพ้ | cr_lightPass=1 | none | guild-2 |  | ผู้เฝ้าแสงผ่านไปได้ แต่ประตูข้างพัง เรนัลด์ไม่พูดอะไรนอกจากช | บท js/story-cast.js:117 · บท js/story-cast.js:122 · ทางแยก js/crossroads.js:571 | A +1 |
| `lightPass` | บอกให้เรนัลด์ปฏิเสธ | lean_crown=1 cr_lightPass=2 | crown | light-1 | guild+2 | เมียร์ริสพยักหน้าช้า ๆ "เราจะหาทางอื่น" — ข้างหลังเธอ ผู้เฝ้ | บท js/story-cast.js:118 · บท js/story-cast.js:123 · ทางแยก js/crossroads.js:571 | A +1 |
| `lightPass` | ชวนไปดูร่องรอยสำนักชายป่าก่อน | lightShownRuin=true lean_village=1 cr_lightPass=3 | village | — | light+1 guild+1 | เมียร์ริสยืนนิ่งนานหน้ากระท่อมเก่า "เมืองของเราก็เคยมีที่แบบ | บท js/story-cast.js:119 · ทางแยก js/crossroads.js:571 · ทางแยก js/crossroads.js:589 | A +1 |
| `lightPass` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_lightPass="fb" | none | — |  | ผู้เฝ้าแสงผ่านค่ายไปเองก่อนรุ่งสาง ไม่มีใครเห็นว่าไปทางไหน — | ทางแยก js/crossroads.js:571 · ทางแยก js/crossroads.js:589 | C |
| `sigrid` | "หาทางส่งเสบียงขึ้นไปให้" | sigridChoice="leave" cr_sigrid=1 | none | — | north+2 | ซิกริดนับเสบียงที่พอแบ่งได้ แล้วหาคนนำทางที่ด่านซึ่งรับของไป | จบเท่านั้น | B |
| `sigrid` | "ช่วยกันหาทางพาพวกเขาลงมาพักที่ราบ" · ทอยผ่า | sigridChoice="both" bond_sigrid=1 cr_sigrid=2 | none | — | village+1 | 🎲 ความรู้ 0 / ต้อง 9 — โอกาส 10% → สำเร็จ | จบเท่านั้น | B |
| `sigrid` | "ช่วยกันหาทางพาพวกเขาลงมาพักที่ราบ" · ทอยพลา | sigridChoice="leave" cr_sigrid=2 | none | — | north+1 | 🎲 ความรู้ 0 / ต้อง 9 — โอกาส 10% → พลาด | จบเท่านั้น | B |
| `sigrid` | "บอกตรง ๆ ว่าตอนนี้เรายังช่วยไม่ได้" | sigridChoice="stay" bond_sigrid=1 cr_sigrid=3 | none | — |  | ซิกริดพับจดหมายเก็บ "ขอบใจที่ไม่สัญญาสิ่งที่เจ้าทำไม่ได้" เธ | จบเท่านั้น | B |
| `bram` | ช่วยบรัมหาเขา (2 ชม.) · ชนะ | bramChoice="help" bond_bram=1 cr_bram=1 | none | garrison-1 เวลา 2 ชม. | village+2 | คุณกับบรัมพบเขาซ่อนตัวอยู่ในโรงนาเก่าข้างบ้านแม่ เขาไม่ได้ขอ | จบเท่านั้น | B |
| `bram` | ช่วยบรัมหาเขา (2 ชม.) · แพ้ | bramChoice="ignore" cr_bram=1 | none | — |  | ในที่สุดเพื่อนเก่าก็หนีออกทางหลังโรงนาไปก่อนที่คุณจะเข้าไปถึ | จบเท่านั้น | B |
| `bram` | "อย่ายุ่งเลย มันไม่ใช่เรื่องเรา" | bramChoice="ignore" cr_bram=2 | none | — | garrison+1 | บรัมเงียบลง แล้วพูดแค่ "ก็จริง" — แต่เขาไม่พูดอะไรอีกตลอดเย็ | จบเท่านั้น | B |
| `bram` | แจ้งเรื่องให้ทหารอย่างมีเงื่อนไข | bramChoice="report" cr_bram=3 | none | — | crown+1 village+1 | คุณขอให้โทษเบาลงเพราะเหตุผลของครอบครัว ทหารพยักหน้า "จะลองดู | จบเท่านั้น | B |
| `kier` | "ถ้าเจ้าอยากไป ข้าสนับสนุน" | kierChoice="support" bond_kier=1 cr_kier=1 | none | — | crown+1 | เคียร์ยิ้มจนตาหยี "ข้ายังไม่ตอบ… แต่ขอบคุณที่ไม่ห้าม" (เขายั | บท js/story-cast.js:147 · บท js/story-cast.js:148 | B |
| `kier` | "เจ้าเป็นเพื่อนข้า ไม่ใช่อัศวินของใคร" | kierChoice="refuse" bond_kier=1 cr_kier=2 | none | — | village+1 | เคียร์หัวเราะ "ข้ากลัวว่าเจ้าจะพูดแบบนี้ …และดีใจที่เจ้าพูด" | บท js/story-cast.js:147 · บท js/story-cast.js:148 | B |
| `kier` | "ไปดูเหมืองก่อน แล้วค่อยตัดสิน" · ชนะ | mineInfo=1 kierChoice="look" cr_kier=3 | none | — |  | เคียร์ตกลงขอเวลาดูงานจริงเสียก่อน — ได้ข้อมูลจากเขาเรื่องการ | ระบบ js/main-story.js:89 · บท js/story-cast.js:541 · บท js/story-cast.js:550 | B |
| `kier` | "ไปดูเหมืองก่อน แล้วค่อยตัดสิน" · แพ้ | kierChoice="look" cr_kier=3 | none | — |  | เคียร์เจ็บแขนเล็กน้อย แต่เขาไม่ถอย — เขาเลือกอยู่กับคุณต่อ ด | บท js/story-cast.js:147 · บท js/story-cast.js:148 | B |
| `luna` | "ตีพิมพ์เลย ความรู้ควรเปิด" (รับทุน +30 💰) | lunaChoice="publish" lean_crown=1 cr_luna=1 | crown | — | crown+1 supply+1 เงิน+30 | งานตีพิมพ์ทำให้ลูน่าดังในแวดวง — และมีคนที่ไม่ได้ชอบงานนี้เร | จบเท่านั้น | B |
| `luna` | "เก็บไว้ก่อน จนกว่าจะรู้มากกว่านี้" | lunaChoice="hold" bond_luna=1 cr_luna=2 | none | — | light+1 | ลูน่าพยักหน้าช้า ๆ "ข้าไม่เคยเก็บความรู้ไว้ ครั้งนี้เป็นครั้ | จบเท่านั้น | B |
| `luna` | "แบ่งปันเฉพาะคนที่ไว้ใจได้" | lunaChoice="share" bond_luna=1 mineInfo=1 lean_light=1 cr_luna=3 | light | — | light+1 | ลูน่าส่งสำเนาให้ผู้เฝ้าแสงที่ธอร์นวอตช์ ผู้เฝ้าตอบกลับด้วยทิ | ระบบ js/main-story.js:89 · บท js/story-cast.js:541 · บท js/story-cast.js:550 | B |
| `armySupply` | เซ็นสัญญาส่งเสบียงกองทัพ (+40 💰) | supplyWay="army" lean_crown=1 cr_armySupply=1 | crown | merchants-1 | crown+2 garrison+1 เงิน+40 | เกวียนของคุณถึงด่านก่อนฝน ทหารนับกระสอบแล้วพยักหน้า — ราคาต่ | ทางแยก js/crossroads.js:239 · ทางแยก js/crossroads.js:481 · บท js/story-cast.js:171 | B |
| `armySupply` | แบ่งเสบียงให้ผู้อพยพแทน (−20 💰) | supplyWay="refugee" campHelped=1 lean_village=1 cr_armySupply=2 | village | crown-1 เงิน-20 | village+2 | เด็ก ๆ ที่ค่ายริมทางถือกระสอบข้าวสารไว้แน่นเหมือนกลัวมันหาย  | ทางแยก js/crossroads.js:239 · ทางแยก js/crossroads.js:481 · บท js/story-cast.js:171 | B |
| `armySupply` | ขนข้ามแนวรบขายตลาดมืด · ทอยผ่าน | supplyWay="dark" greed=1 lean_north=1 cr_armySupply=3 | north | crown-2 | merchants+2 เงิน+60 | 🎲 ความแม่นยำ 0 / ต้อง 9 — โอกาส 10% → สำเร็จ | ทางแยก js/crossroads.js:239 · ทางแยก js/crossroads.js:481 · บท js/story-cast.js:171 | B |
| `armySupply` | ขนข้ามแนวรบขายตลาดมืด · ทอยพลาด | cr_armySupply=3 | none | crown-2 เงิน-30 |  | 🎲 ความแม่นยำ 0 / ต้อง 9 — โอกาส 10% → พลาด | ทางแยก js/crossroads.js:239 · ทางแยก js/crossroads.js:481 | B |
| `armySupply` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | supplyWay="army" cr_armySupply="fb" | none | merchants-1 |  | เกรเวนเซ็นสัญญากองทัพคนเดียวในที่สุด — ตลาดลือกันว่าเขาขายตั | ทางแยก js/crossroads.js:239 · ทางแยก js/crossroads.js:481 · บท js/story-cast.js:171 | B |
| `caravanEscort` | คุ้มกันเกวียนยาไปเอง · ชนะ | caravan="escort" clinicMeds="ontime" lean_village=1 cr_caravanEscort=1 | village | — | merchants+2 village+1 เงิน+45 | เกวียนถึงวิลโลว์ชอร์ตอนค่ำ หมอไอรีนเปิดลังยาเดี๋ยวนั้นและส่ง | ระบบ js/town-events.js:43 · ระบบ js/town-events.js:57 · ระบบ js/town-events.js:75 | B |
| `caravanEscort` | คุ้มกันเกวียนยาไปเอง · แพ้ | caravan="escort" clinicMeds="ontime" cr_caravanEscort=1 | none | merchants-1 เงิน-20 |  | เกวียนเกลือเสียไปครึ่งหนึ่ง แต่ลังยารอดทั้งหมดและถึงไอรีนทัน | ระบบ js/town-events.js:43 · ระบบ js/town-events.js:57 · ระบบ js/town-events.js:75 | B |
| `caravanEscort` | จ้างทหารรับจ้างช่วยคุ้มกัน (−30 💰) | caravan="hired" clinicMeds="ontime" cr_caravanEscort=2 | none | เงิน-30 | merchants+1 garrison+1 | เกวียนยาผ่านเส้นอันตรายโดยไม่เสียแรงของคุณ ไอรีนได้ยาทันเวลา | ระบบ js/town-events.js:43 · ระบบ js/town-events.js:57 · ระบบ js/town-events.js:75 | B |
| `caravanEscort` | พาไปทางอ้อม ด้วยใบผ่านทางพลเรือน · ทอยผ่าน | caravan="route" clinicMeds="late" lean_village=1 cr_caravanEscort=3 | village | clinicMeds=late | merchants+1 | 🎲 ความรู้ 0 / ต้อง 8 — โอกาส 10% → สำเร็จ | ระบบ js/town-events.js:43 · ระบบ js/town-events.js:57 · ระบบ js/town-events.js:75 | B |
| `caravanEscort` | พาไปทางอ้อม ด้วยใบผ่านทางพลเรือน · ทอยพลาด | caravan="route" clinicMeds="late" cr_caravanEscort=3 | none | merchants-1 clinicMeds=late |  | 🎲 ความรู้ 0 / ต้อง 8 — โอกาส 10% → พลาด | ระบบ js/town-events.js:43 · ระบบ js/town-events.js:57 · ระบบ js/town-events.js:75 | B |
| `caravanEscort` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | caravan="late" clinicMeds="short" cr_caravanEscort="fb" | none | merchants-1 caravan=late |  | เกวียนยาของเกรเวนเสียไปครึ่งหนึ่งกลางทาง เรือนพยาบาลที่วิลโล | ระบบ js/town-events.js:43 · ระบบ js/town-events.js:57 · ระบบ js/town-events.js:75 | B |
| `gravenWar` | แข่งซื้อตัดหน้า แล้วขายคืนตลาดราคาเดิม (−40  | gravenWay="rival" lean_village=1 cr_gravenWar=1 | village | merchants-2 เงิน-40 | village+3 | ข้าวในโกดังของคุณหมดภายในสองวัน ชาวบ้านต่อคิวยาวถึงท่าเรือ เ | บท js/story-cast.js:173 | B |
| `gravenWar` | ร่วมหุ้นกับเกรเวน (+50 💰) | gravenWay="partner" greed=1 cr_gravenWar=2 | none | village-2 | merchants+2 เงิน+50 | กำไรเข้ามาง่ายเกินไปจนรู้สึกผิดปกติ — เมื่อคุณเดินผ่านแผงเปล | บท js/story-cast.js:173 | B |
| `gravenWar` | แจ้งผู้ตรวจการเสบียงให้ตรวจโกดัง | gravenWay="expose" lean_crown=1 cr_gravenWar=3 | crown | merchants-3 | crown+2 supply+1 | ทหารตรวจโกดังตอนรุ่งสาง ข้าวถูกยึดไปแจกครึ่งหนึ่ง เกรเวนไม่ไ | บท js/story-cast.js:173 | B |
| `gravenWar` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | gravenWay="partner" greed=1 cr_gravenWar="fb" | none | — |  | เกรเวนขายข้าวในโกดังตอนราคาสูงสุด — ตลาดโวยแต่ไม่มีใครมีเรี่ | บท js/story-cast.js:173 | B |
| `farmLabor` | ลงไร่ช่วยเก็บเกี่ยวสามวัน | farmWay="help" bond_fernvale=1 lean_village=1 cr_farmLabor=1 | village | เวลา 24 ชม. | village+2 เงิน+10 | มือพองแต่ไร่เก็บทันก่อนฝน แม่ยืนมองจากหน้าบ้านแล้วหัวเราะเบา | บท js/village-life.js:229 | B |
| `farmLabor` | จ้างคนงานจากบรู๊คเมียร์ (−30 💰) | farmWay="hire" cr_farmLabor=2 | none | เงิน-30 | village+1 merchants+1 | คนงานจากบรู๊คเมียร์มาถึงเช้าวันรุ่งขึ้นพร้อมเคียวของตัวเอง ไ | บท js/village-life.js:229 | B |
| `farmLabor` | ขอให้โอเรนต่อรองลดโควตาเกณฑ์กับทหาร · ทอยผ่า | farmWay="bargain" lean_village=1 cr_farmLabor=3 | village | crown-1 | village+2 | 🎲 ความรู้ 0 / ต้อง 8 — โอกาส 10% → สำเร็จ | บท js/village-life.js:229 | B |
| `farmLabor` | ขอให้โอเรนต่อรองลดโควตาเกณฑ์กับทหาร · ทอยพลา | cr_farmLabor=3 | none | — | village+1 | 🎲 ความรู้ 0 / ต้อง 8 — โอกาส 10% → พลาด | — | B |
| `farmLabor` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | farmWay="short" cr_farmLabor="fb" | none | — |  | ไร่สาลีเก็บไม่ทันไปหนึ่งในสี่ — ข้าวที่เหลือพอกินแต่ไม่เหลือ | บท js/village-life.js:229 | B |
| `refugeeShelter` | สร้างเพิงพักที่ลานนวดข้าว | shelter="built" campHelped=1 lean_village=1 cr_refugeeShelter=1 | village | ใช้ของ | village+3 | เพิงไม้เสร็จก่อนมืด แม่ต้มน้ำแจกคนละถ้วย — เด็กที่ให้ตุ๊กตาไ | บท js/story-cast.js:180 · ทางแยก js/crossroads.js:114 · ระบบ js/main-quests.js:48 | B |
| `refugeeShelter` | ส่งต่อไปเรือนพยาบาลที่วิลโลว์ชอร์ (−15 💰) | shelter="clinic" clinicVisits=1 cr_refugeeShelter=2 | none | เงิน-15 | village+1 temple+1 | เกวียนของพ่อค้าที่ผ่านทางรับไปสามคันพร้อมผ้าห่มของหมู่บ้าน ไ | บท js/story-cast.js:180 | B |
| `refugeeShelter` | ให้พักตามบ้านชาวบ้านคืนนี้ | shelter="homes" cr_refugeeShelter=3 | none | — | village+2 | เก้าบ้านเปิดประตูโดยไม่ต้องขอสองครั้ง — เช้าวันรุ่งขึ้นห้องค | บท js/story-cast.js:180 | B |
| `refugeeShelter` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | shelter="none" cr_refugeeShelter="fb" | none | village-1 |  | ผู้อพยพข้ามหมู่บ้านไปก่อนค่ำโดยไม่มีใครรับ — เสียงสะอื้นของเ | บท js/story-cast.js:180 | B |
| `granaryAsk` | ให้กองทัพตามที่ขอ | granary="give" lean_crown=1 cr_granaryAsk=1 | crown | village-2 | crown+2 garrison+1 | ทหารยกกระสอบขึ้นเกวียนอย่างเรียบร้อย ไม่มีใครถูกขู่ แต่ชาวบ้ | ระบบ js/dialogue-backdrops.js:17 · ระบบ js/dialogue-backdrops.js:29 · ระบบ js/dialogue-backdrops.js:30 | C |
| `granaryAsk` | ซ่อนส่วนหนึ่งไว้ใต้ลานนวดข้าว · ทอยผ่าน | granary="hide" lean_village=1 cr_granaryAsk=2 | village | crown-2 | village+3 | 🎲 ความแม่นยำ 0 / ต้อง 9 — โอกาส 10% → สำเร็จ | ระบบ js/dialogue-backdrops.js:17 · ระบบ js/dialogue-backdrops.js:29 · ระบบ js/dialogue-backdrops.js:30 | C |
| `granaryAsk` | ซ่อนส่วนหนึ่งไว้ใต้ลานนวดข้าว · ทอยพลาด | granary="caught" cr_granaryAsk=2 | none | crown-2 granary=caught | village+1 | 🎲 ความแม่นยำ 0 / ต้อง 9 — โอกาส 10% → พลาด | ระบบ js/dialogue-backdrops.js:17 · ระบบ js/dialogue-backdrops.js:29 · ระบบ js/dialogue-backdrops.js:30 | C |
| `granaryAsk` | ขอแบ่งครึ่งตามข้อเสนอของโอเรน | granary="half" cr_granaryAsk=3 | none | — | crown+1 village+1 | ทหารต่อรองอยู่นาน ก่อนจะตกลงเอาไปครึ่งหนึ่งโดยเซ็นใบรับของจร | ระบบ js/dialogue-backdrops.js:17 · ระบบ js/dialogue-backdrops.js:29 · ระบบ js/dialogue-backdrops.js:30 | C |
| `granaryAsk` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | granary="give" cr_granaryAsk="fb" | none | village-1 |  | ทหารเอาข้าวจากยุ้งฉางไปตามจำนวนที่เขียนไว้โดยไม่รอใคร — โอเร | ระบบ js/dialogue-backdrops.js:17 · ระบบ js/dialogue-backdrops.js:29 · ระบบ js/dialogue-backdrops.js:30 | C |
| `leafBeetle` | กำจัดด้วงด้วยกำลังก่อนลามไร่ · ชนะ | beetle="killed" mineInfo=1 cr_leafBeetle=1 | none | — | village+2 | ด้วงตัวสุดท้ายถูกเหยียบแหลกเสียงเหมือนแก้วแตก ไร่รอดทั้งแปลง | ระบบ js/main-story.js:89 · บท js/story-cast.js:541 · บท js/story-cast.js:550 | B |
| `leafBeetle` | กำจัดด้วงด้วยกำลังก่อนลามไร่ · แพ้ | beetle="spread" cr_leafBeetle=1 | none | village-1 beetle=spread |  | ด้วงหนีเข้าซอกไร่ข้างเคียงหลายตัว — กำจัดได้ไม่ครบ ไร่เสียหา | — | B |
| `leafBeetle` | ใช้สมุนไพรลดอาการใบ | beetle="treated" mineInfo=1 lean_village=1 cr_leafBeetle=2 | village | ใช้ของ | village+2 | น้ำสมุนไพรทำให้ใบฟื้นภายในสองวัน ด้วงทิ้งตัวร่วงลงดินเหมือนง | ระบบ js/main-story.js:89 · บท js/story-cast.js:541 · บท js/story-cast.js:550 | B |
| `leafBeetle` | จดลงสมุดสัตว์แล้วปล่อยตามธรรมชาติ | beetle="noted" mineInfo=1 cr_leafBeetle=3 | none | village-1 |  | คุณวาดด้วงตัวนั้นลงสมุดสัตว์พร้อมเวลาและที่ — ไร่เสียหายครึ่ | ระบบ js/main-story.js:89 · บท js/story-cast.js:541 · บท js/story-cast.js:550 | B |
| `leafBeetle` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | beetle="spread" cr_leafBeetle="fb" | none | village-2 beetle=spread |  | ด้วงลามไปทั้งไร่ในคืนเดียว — ผลผลิตหายไปเกือบหมด และชาวบ้านเ | — | B |
| `pilgrimTwo` | ฟังฝั่งทาลชอร์ — เทพอยู่รอบตัวเรา | faithView="near" faithHeard=1 lean_village=1 cr_pilgrimTwo=1 | village | — | temple+2 | ฮิวโก้เล่าถึงเทพดินที่ฟื้นหมู่บ้านหลังน้ำท่วม เทพลมที่พัดหมอ | ทางแยก js/crossroads.js:303 · บท js/story-cast.js:181 · บท js/story-cast.js:182 | B |
| `pilgrimTwo` | ฟังฝั่งเหนือ — เทพหลับรอวันตื่น | faithView="sleep" faithHeard=1 lean_north=1 cr_pilgrimTwo=2 | north | — | north+2 | ฮิวโก้เล่าถึงนิกายรอรุ่งอรุณที่ไม่เคยเลิกสวดเพื่อปลุกเทพ — " | ทางแยก js/crossroads.js:303 · บท js/story-cast.js:181 · บท js/story-cast.js:182 | B |
| `pilgrimTwo` | ขอให้เล่าทั้งสองแบบแล้วถามว่าเขาเชื่อแบบไหน  | faithView="both" faithHeard=2 faithHint=true cr_pilgrimTwo=3 | none | — | temple+1 north+1 | 🎲 ความรู้ 0 / ต้อง 7 — โอกาส 10% → สำเร็จ | ทางแยก js/crossroads.js:303 · บท js/story-cast.js:181 · บท js/story-cast.js:182 | B |
| `pilgrimTwo` | ขอให้เล่าทั้งสองแบบแล้วถามว่าเขาเชื่อแบบไหน  | faithView="both" faithHeard=1 cr_pilgrimTwo=3 | none | — |  | 🎲 ความรู้ 0 / ต้อง 7 — โอกาส 10% → พลาด | ทางแยก js/crossroads.js:303 · บท js/story-cast.js:181 · บท js/story-cast.js:182 | B |
| `pilgrimTwo` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | faithView="none" cr_pilgrimTwo="fb" | none | — |  | ฮิวโก้เดินทางต่อไปวิหารถัดไปโดยไม่มีใครถามเรื่องเทพ — เขาทิ้ | ทางแยก js/crossroads.js:303 · บท js/story-cast.js:181 · บท js/story-cast.js:182 | B |
| `northPriest` | ขอให้เขาท่องบทสวดทั้งหมดให้ฟัง · ทอยผ่าน | priestChant="heard" faithHeard=1 ruinStudy=1 mineInfo=1 lean_north=1 c | north | — |  | 🎲 ความรู้ 0 / ต้อง 8 — โอกาส 10% → สำเร็จ | บท js/story-cast.js:245 · บท js/story-cast.js:246 · บท js/story-cast.js:497 | C |
| `northPriest` | ขอให้เขาท่องบทสวดทั้งหมดให้ฟัง · ทอยพลาด | priestChant="heard" faithHeard=1 cr_northPriest=1 | none | — |  | 🎲 ความรู้ 0 / ต้อง 8 — โอกาส 10% → พลาด | บท js/story-cast.js:245 · บท js/story-cast.js:246 · บท js/story-cast.js:497 | C |
| `northPriest` | ขอให้ผู้คุมผ่อนโซ่และให้น้ำ | priestChant="kind" lean_north=1 cr_northPriest=2 | north | garrison-1 | north+2 | ผู้คุมบ่นแต่ผ่อนโซ่ให้ครึ่งเส้น นักบวชพยักหน้าขอบคุณโดยไม่พู | บท js/story-cast.js:245 · บท js/story-cast.js:246 | C |
| `northPriest` | ปล่อยเป็นเรื่องของทหาร | priestChant="left" cr_northPriest=3 | none | — | crown+1 garrison+1 | คุณเดินผ่านไป เสียงสวดของเขาตามหลังมาถึงปลายตรอกก่อนเงียบลง  | บท js/story-cast.js:245 · บท js/story-cast.js:246 | C |
| `northPriest` | รับฟังคำสารภาพแบบนักบวช | priestChant="heard" faithHeard=1 cr_northPriest=4 | none | — | north+2 | คุณไม่ซักไซ้ — นั่งฟังเขาเหมือนที่คุณเคยฟังคนมาสารภาพ เขาสวด | บท js/story-cast.js:245 · บท js/story-cast.js:246 · บท js/story-cast.js:497 | C |
| `northPriest` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | priestChant="left" cr_northPriest="fb" | none | — |  | ทหารย้ายนักบวชไปที่อื่นก่อนรุ่งสาง — เหลือแค่ฟางเปียกชื้นและ | บท js/story-cast.js:245 · บท js/story-cast.js:246 | C |
| `godAnswers` | นั่งฟังตลอดคืนใต้จันทร์ม่วง | godAnswer="listen" faithSignal=1 lean_light=1 cr_godAnswers=1 | light | เวลา 6 ชม. |  | ไม่มีเสียงตอบ แต่คุณสังเกตว่าลมหยุดทุกครั้งที่ฮิวโก้หยุดหายใ | บท js/story-cast.js:183 · ระบบ js/world-map.js:799 | B |
| `godAnswers` | ถามผู้ดูแลศาลถึงสิ่งที่ผิดปกติรอบหมู่บ้าน | godAnswer="ask" faithSignal=1 mineInfo=1 cr_godAnswers=2 | none | — | temple+1 | ผู้ดูแลศาลนับสิ่งผิดปกติ: หญ้าที่ขึ้นผิดฤดู น้ำพุอุ่นเกินปกต | บท js/story-cast.js:183 · ระบบ js/world-map.js:799 · ระบบ js/main-story.js:89 | B |
| `godAnswers` | วางของบูชาเล็ก ๆ (−10 💰) | godAnswer="offer" lean_village=1 cr_godAnswers=3 | village | เงิน-10 | temple+2 | ของบูชาเล็ก ๆ ถูกวางลงโดยไม่มีพิธี — แต่เช้าวันรุ่งขึ้นหญ้าร | บท js/story-cast.js:183 | B |
| `godAnswers` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | godAnswer="none" cr_godAnswers="fb" | none | — |  | ฮิวโก้นั่งฟังคนเดียวทั้งคืน — เขาบอกคนที่ถามว่า "ไม่ได้ยินอะ | บท js/story-cast.js:183 | B |
| `manMadeGod` | ปล่อยให้ความศรัทธาเติบโต | manGod="grow" cr_manMadeGod=1 | none | manGod=grow | temple+1 | รูปแสงเด่นชัดขึ้นเรื่อย ๆ ทหารร้องไห้ด้วยความโล่งใจ — แต่เสี | บท js/story-cast.js:186 · บท js/story-cast.js:187 | C |
| `manMadeGod` | ชวนทุกคนหยุดภาวนาพร้อมกันแล้วนิ่งสงบ · ทอยผ่ | manGod="calm" lean_village=1 cr_manMadeGod=2 | village | — | village+1 temple+1 | 🎲 ความรู้ 0 / ต้อง 9 — โอกาส 10% → สำเร็จ | บท js/story-cast.js:186 · บท js/story-cast.js:187 | C |
| `manMadeGod` | ชวนทุกคนหยุดภาวนาพร้อมกันแล้วนิ่งสงบ · ทอยพล | manGod="grow" cr_manMadeGod=2 | none | manGod=grow |  | 🎲 ความรู้ 0 / ต้อง 9 — โอกาส 10% → พลาด | บท js/story-cast.js:186 · บท js/story-cast.js:187 | C |
| `manMadeGod` | ชี้นำความศรัทธาไปช่วยคนเจ็บในค่าย | manGod="guide" infectedHelped=1 lean_village=1 cr_manMadeGod=3 | village | — | village+2 temple+1 | คุณชี้ไปที่เต็นท์พยาบาลแทนท้องฟ้า — คนทยอยลุกไปช่วยกันยกผ้าห | บท js/story-cast.js:186 · บท js/story-cast.js:187 | C |
| `manMadeGod` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | manGod="grow" cr_manMadeGod="fb" | none | manGod=grow |  | ไม่มีใครหยุดมัน — เสียงสวดทั้งค่ายก่อรูปแสงที่สูงขึ้นทุกคืน  | บท js/story-cast.js:186 · บท js/story-cast.js:187 | A +1 |
| `dragonTale` | จดเรื่องเล่าไว้และถามรายละเอียด · ทอยผ่าน | dragonLore=2 cr_dragonTale=1 | none | — | guild+1 | 🎲 ความรู้ 0 / ต้อง 7 — โอกาส 10% → สำเร็จ | ทางแยก js/crossroads.js:339 · ทางแยก js/crossroads.js:349 | — |
| `dragonTale` | จดเรื่องเล่าไว้และถามรายละเอียด · ทอยพลาด | dragonLore=1 cr_dragonTale=1 | none | — |  | 🎲 ความรู้ 0 / ต้อง 7 — โอกาส 10% → พลาด | ทางแยก js/crossroads.js:339 · ทางแยก js/crossroads.js:349 | — |
| `dragonTale` | ซื้อเรื่องเล่ากับแผนที่เก่าของเขา (−15 💰) | dragonLore=2 dragonMap=true cr_dragonTale=2 | none | เงิน-15 |  | แผนที่หนังเก่าขาดแต่ยังเห็นเส้นทางผ่านเนินเถ้าทางใต้ มีวงกลม | ทางแยก js/crossroads.js:339 · ทางแยก js/crossroads.js:349 | — |
| `dragonTale` | หัวเราะว่าเป็นนิทานเรือ | dragonLore=1 cr_dragonTale=3 | none | — |  | ลูกเรือหัวเราะตามแล้วดื่มรอบถัดไป — แต่หัวเราะของเขาจบเร็วกว | ทางแยก js/crossroads.js:339 · ทางแยก js/crossroads.js:349 | — |
| `dragonTale` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | dragonLore=1 cr_dragonTale="fb" | none | — |  | เรื่องมังกรไฟดำกลายเป็นนิทานปากต่อปากในท่าเรือ — ใครเล่าก็แต | ทางแยก js/crossroads.js:339 · ทางแยก js/crossroads.js:349 | — |
| `dragonAsh` | ช่วยคลุมผ้าใบองุ่นและขนน้ำล้างเถ้า | dragonAsh="help" lean_village=1 cr_dragonAsh=1 | village | เวลา 4 ชม. | village+2 | ทั้งไร่ลงมือด้วยกันจนมืดค่ำ องุ่นรอดไปครึ่งหนึ่ง — ชาวไร่แบ่ | ทางแยก js/crossroads.js:339 · ระบบ js/dialogue-backdrops.js:56 · บท js/story-cast.js:184 | — |
| `dragonAsh` | ขึ้นเนินไปดูต้นทางของเถ้า · ทอยผ่าน | dragonAsh="scout" dragonSign=true cr_dragonAsh=2 | none | — |  | 🎲 ความทนทาน 0 / ต้อง 9 — โอกาส 10% → สำเร็จ | ทางแยก js/crossroads.js:339 · ระบบ js/dialogue-backdrops.js:56 · บท js/story-cast.js:184 | — |
| `dragonAsh` | ขึ้นเนินไปดูต้นทางของเถ้า · ทอยพลาด | dragonAsh="scout" dragonSign=true cr_dragonAsh=2 | none | เงิน-10 |  | 🎲 ความทนทาน 0 / ต้อง 9 — โอกาส 10% → พลาด | ทางแยก js/crossroads.js:339 · ระบบ js/dialogue-backdrops.js:56 · บท js/story-cast.js:184 | — |
| `dragonAsh` | ส่งข่าวเตือนทหารชายแดนใต้ของทาลชอร์ให้เฝ้าดู | dragonAsh="warn" dragonWarned=true cr_dragonAsh=3 | none | — | garrison+1 crown+1 | ทหารรับเรื่องโดยไม่ตื่นเต้น "สงครามอยู่ทางเหนือ" แต่เขาจดราย | ทางแยก js/crossroads.js:339 · ระบบ js/dialogue-backdrops.js:56 · บท js/story-cast.js:184 | — |
| `dragonAsh` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | dragonAsh="none" cr_dragonAsh="fb" | none | — |  | เถ้าดำตกซ้ำอีกสามวัน แล้วภูเขาไฟก็เงียบลงเหมือนไม่มีอะไรเกิด | ทางแยก js/crossroads.js:339 · ระบบ js/dialogue-backdrops.js:56 · บท js/story-cast.js:184 | — |
| `dragonOmen` | ส่งข่าวเตือนเมืองชายฝั่งทุกแห่ง | dragonOmen="warn" lean_village=1 cr_dragonOmen=1 | village | — | village+2 crown+1 | ข่าวถึงทุกท่าเรือภายในสองวัน บางเมืองขนของขึ้นที่สูง บางเมือ | จบเท่านั้น | — |
| `dragonOmen` | ช่วยซ่อมท่าเรือเตรียมรับ | dragonOmen="port" cr_dragonOmen=2 | none | ใช้ของ | village+2 merchants+1 | ค้อนดังตลอดคืน ท่าเรือที่เคยโยกเยกแข็งแรงขึ้นกว่าเก่า — ไม่ม | จบเท่านั้น | — |
| `dragonOmen` | ไปเล่าให้ผู้เฝ้าแสงฟังถึงสิ่งที่เห็น | dragonOmen="light" lean_light=1 cr_dragonOmen=3 | light | — | light+2 | เมียร์ริสฟังจนจบโดยไม่ขัด แล้วพูดช้า ๆ "สัตว์เก่าแก่ไม่ตื่นเ | จบเท่านั้น | — |
| `dragonOmen` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | dragonOmen="none" cr_dragonOmen="fb" | none | — |  | ท้องฟ้าทางใต้กลับเป็นปกติในเช้าวันที่สี่ — ไม่มีใครอธิบายได้ | จบเท่านั้น | — |
| `dragonName` | ขอสำเนาจารึกบรรทัดนั้นไว้กับตัว | dragonNamed="kept" ruinStudy=1 lean_light=1 cr_dragonName=1 | light | — | light+1 | คุณคัดบรรทัดนั้นลงสมุดจนมือเมื่อย ลายเส้นที่ไม่เคยเข้าใจกลับ | ทางแยก js/crossroads.js:358 · บท js/story-cast.js:439 · ทางแยก js/crossroads.js:123 | — |
| `dragonName` | ให้ราชสำนักเก็บเป็นความรู้หลวง (+30 💰) | dragonNamed="crown" lean_crown=1 cr_dragonName=2 | crown | — | crown+2 เงิน+30 | พิพิธภัณฑ์ลงบันทึกชื่อนั้นโดยไม่เติมคำอธิบาย โอเดตต์ขอบคุณ แ | ทางแยก js/crossroads.js:358 · บท js/story-cast.js:439 | — |
| `dragonName` | ถามว่ามันเกี่ยวกับตะกอนในเหมืองหรือเปล่า | dragonNamed="asked" mineInfo=1 dragonSediment=true cr_dragonName=3 | none | — |  | โอเดตต์นิ่งไปนาน "จารึกพูดถึง ตะกอนความทุกข์ ที่ตกลงสู่ปล่อง | ทางแยก js/crossroads.js:358 · บท js/story-cast.js:439 · ระบบ js/main-story.js:89 | — |
| `dragonName` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | dragonNamed="crown" cr_dragonName="fb" | none | — |  | พิพิธภัณฑ์ถอดจารึกบรรทัดนั้นเสร็จโดยไม่มีคุณ — ชื่อ Byrexael | ทางแยก js/crossroads.js:358 · บท js/story-cast.js:439 | — |
| `dragonWell` | ขอให้เล่าวิธีรับมือของคนสมัยก่อน | dragonPlan="old" ruinStudy=1 lean_light=1 cr_dragonWell=1 | light | — | light+1 | เมียร์ริสวาดสามวงลงบนดิน ตัดสองวงออก เหลือหนึ่ง "ตัดสิ่งที่เ | ระบบ js/world-map.js:799 · ทางแยก js/crossroads.js:123 · ทางแยก js/crossroads.js:129 | C |
| `dragonWell` | ขอให้เธอไปปากปล่องกับคุณ | dragonPlan="ally" dragonAlly=true lean_light=1 cr_dragonWell=2 | light | — | light+2 | เมียร์ริสพยักหน้า "ข้าจะยืนอยู่ไกล ๆ ข้าไม่ใช่นักรบ แต่ข้ารู | ระบบ js/world-map.js:799 · ระบบ js/world-map.js:791 | C |
| `dragonWell` | บอกว่าจะไปดูเองก่อน | dragonPlan="alone" cr_dragonWell=3 | none | — | light+1 | เมียร์ริสไม่คัดค้าน เธอเพียงยื่นผ้าผืนเล็กที่ชุบน้ำค้างให้ " | ระบบ js/world-map.js:799 | C |
| `dragonWell` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | dragonPlan="alone" cr_dragonWell="fb" | none | — |  | เมียร์ริสหายกลับเข้าป่าก่อนรุ่งสาง — ทิ้งไว้เพียงวงกลมสามวงบ | ระบบ js/world-map.js:799 | C |
| `nirasaLedger` | ยืนยันว่าเป็นยาพลเรือน ลงเล่มขาว | tideLedger="civil" lean_village=1 cr_nirasaLedger=1 | village | crown-1 เวลา 2 ชม. | village+2 | เซลด้าประทับตราเล่มขาวโดยไม่พูดอะไร เรือออกก่อนฟ้าสว่าง — บั | บท js/story-cast.js:241 · บท js/story-cast.js:242 · บท js/story-cast.js:243 | — |
| `nirasaLedger` | ยอมให้ลงเล่มกองทัพ ให้เรือผ่านเร็วขึ้น | tideLedger="army" lean_crown=1 cr_nirasaLedger=2 | crown | village-1 เวลา 1 ชม. | crown+2 เงิน+10 | ยาถึงมือทัพเร็วกว่าเดิมสองวัน แต่ไม่มีใครบอกหมอที่วิลโลว์ชอร | บท js/story-cast.js:241 · บท js/story-cast.js:242 · บท js/story-cast.js:243 | — |
| `nirasaLedger` | เสนอให้แบ่งยาครึ่งหนึ่งลงสองเล่ม | tideLedger="split" cr_nirasaLedger=3 | none | เวลา 4 ชม. | merchants+1 | เซลด้าหัวเราะแห้ง ๆ "สภาเรือชอบคำตอบที่ไม่มีใครชนะเต็มที่" — | บท js/story-cast.js:241 · บท js/story-cast.js:242 · บท js/story-cast.js:243 | — |
| `nirasaLedger` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | tideLedger="stuck" cr_nirasaLedger="fb" | none | — |  | เรือยาจอดรอคิวที่โซ่ปากน้ำสามวัน ก่อนเซลด้าตัดสินใจเอง — ไม่ | บท js/story-cast.js:241 · บท js/story-cast.js:242 · บท js/story-cast.js:243 | — |
| `nolasaVote` | แนะให้หยุดคาราวานตะวันออกก่อนหนึ่งสัปดาห์ | nolasaVote="stop" cr_nolasaVote=1 | none | merchants-1 เวลา 4 ชม. | village+1 | สภายกมือหยุดทั้งแถบ ราคาผ้าในตลาดโนลาซาขึ้นสองวัน แต่ไม่มีเก | — | — |
| `nolasaVote` | รับงานคุ้มกันขบวนที่สาม (+20 💰) | nolasaVote="escort" lean_village=1 cr_nolasaVote=2 | village | เวลา 10 ชม. | merchants+2 เงิน+20 | ขบวนถึงปลายทางโดยเสียแพะไปสองตัว นายกองจ่ายตามสัญญาและไม่ถาม | — | — |
| `nolasaVote` | บอกให้ส่งข่าวถึงหมอที่วิลโลว์ชอร์ | nolasaVote="tell" mineInfo=1 cr_nolasaVote=3 | none | — | temple+1 | เดเมียนจดชื่อไอรีนลงในสมุดคาราวาน "ถ้าหมอยอมรับข่าวจากพ่อค้า | ระบบ js/main-story.js:89 · บท js/story-cast.js:541 · บท js/story-cast.js:550 | — |
| `nolasaVote` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | nolasaVote="split" cr_nolasaVote="fb" | none | — |  | สภาเถียงกันจนค่ำ ขบวนที่สามออกเดินคนเดียว ที่เหลือแยกย้ายกัน | — | — |
| `palasaTable` | เสนอว่าข้าวพลเรือนไปก่อน ทัพรับทีหลัง | palasaTable="civil" lean_village=1 cr_palasaTable=1 | village | crown-1 เวลา 6 ชม. | village+2 | สองหมู่บ้านที่ไม่ยอมส่งเริ่มยอม — ข้อตกลงนี้ใช้ได้เพียงรอบเด | — | — |
| `palasaTable` | เสนอให้ส่งทัพส่วนหนึ่งเพื่อรักษาสันติภาพกับท | palasaTable="army" lean_crown=1 cr_palasaTable=2 | crown | village-1 เวลา 6 ชม. | crown+2 | สามหมู่บ้านลงชื่อด้วยเสียงเบา ๆ — เอดรินขอบคุณคุณ แต่ไม่ยิ้ม | — | — |
| `palasaTable` | เสนอให้เก็บข้าวไว้ยุ้งสมาพันธ์เป็นสำรองก่อน | palasaTable="reserve" cr_palasaTable=3 | none | เวลา 8 ชม. | merchants+1 | ทุกฝ่ายยอมรับข้อเสนอที่ไม่ได้ให้ใครเลย — เป็นมติเดียวที่ผ่าน | — | — |
| `palasaTable` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | palasaTable="none" cr_palasaTable="fb" | none | — |  | สภายังไม่มีมติ ใบส่งสองแบบวางค้างอยู่บนโต๊ะจนฝุ่นจับ | — | — |
| `nulasaThaw` | รับม้วนรายชื่อไปถามที่ด่านเมียร์นูล | nulasaList="take" cr_nulasaThaw=1 | none | เวลา 3 ชม. | north+2 village+1 | หัวหน้ายามส่งม้วนให้ด้วยสองมือ "ข้าไม่เรียกว่าบุญคุณ แต่ข้าจ | บท js/story-cast.js:247 · บท js/story-cast.js:248 · บท js/story-cast.js:249 | — |
| `nulasaThaw` | ขอให้เขาเขียนอีกม้วนเก็บไว้ที่นี่ด้วย | nulasaList="copy" warInfo=1 cr_nulasaThaw=2 | none | เวลา 2 ชม. | north+1 | ยามเขียนอีกม้วนด้วยลายมือตัวเอง "ถ้ารายชื่อไปถึงมือเจ้านาย เ | บท js/story-cast.js:247 · บท js/story-cast.js:248 · บท js/story-cast.js:249 | — |
| `nulasaThaw` | บอกว่าไม่ใช่เรื่องของคนนอก | nulasaList="refuse" cr_nulasaThaw=3 | none | — |  | หัวหน้ายามพยักหน้าและม้วนรายชื่อเก็บ "ถูกแล้ว — ข้าก็ไม่ควรข | บท js/story-cast.js:247 · บท js/story-cast.js:248 · บท js/story-cast.js:249 | — |
| `nulasaThaw` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) (ไม่เกิด) |  |  | — |  |  |  | undefined |
| `firstRumor` | ซื้อของที่เหลือของเขาไว้ (−10 💰) | rumorWay="buy" cr_firstRumor=1 | none | เงิน-10 | merchants+1 | เขายิ้มครั้งแรกตั้งแต่เข้ามา "ข้าจะไปขายทางใต้แทน ที่นั่นยัง | — | — |
| `firstRumor` | ถามว่าเห็นอะไรที่ด่านบ้าง | rumorWay="ask" warInfo=1 cr_firstRumor=2 | none | — |  | "ทหารไม่ได้ตรวจของ — ตรวจคน" เขาว่า "ถามทุกคนว่ามาจากหมู่บ้า | — | — |
| `firstRumor` | ปล่อยให้เป็นข่าวลือ | rumorWay="ignore" cr_firstRumor=3 | none | — |  | ข่าวลือเดินเร็วกว่าคน — คืนนั้นทั้งโรงเตี๊ยมคุยเรื่องเดียวกั | — | — |
| `firstRumor` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | rumorWay="none" cr_firstRumor="fb" | none | — |  | พ่อค้าเร่เดินต่อไปตอนเช้า ข่าวลือของเขาอยู่ต่อ | — | — |
| `brookHarvest` | ลงทุ่งช่วยเกี่ยวสองวัน | brookWay="help" lean_village=1 cr_brookHarvest=1 | village | เวลา 16 ชม. | village+2 เงิน+8 | มือพองแต่ข้าวเข้ายุ้งทันฝนแรก — แอนนาแบ่งค่าแรงให้แม้คุณไม่ไ | บท js/story-cast.js:189 · บท js/story-cast.js:218 · บท js/story-cast.js:219 | — |
| `brookHarvest` | ชวนคนเฟิร์นเวลมาช่วยแลกเมล็ดพันธุ์ | brookWay="trade" bond_fernvale=1 cr_brookHarvest=2 | none | — | village+1 | โอเรนส่งคนมาหกคน แลกกับเมล็ดสาลีพันธุ์ดีของบรู๊คเมียร์ — สอง | บท js/story-cast.js:190 · บท js/story-cast.js:218 · บท js/story-cast.js:219 | — |
| `brookHarvest` | แนะให้ขายข้าวที่ยังไม่เกี่ยวให้ฝ่ายเสบียงไปเ | brookWay="army" cr_brookHarvest=3 | none | village-1 | crown+1 เงิน+5 | ทหารฝ่ายเสบียงเกี่ยวเร็ว แต่ไม่เหลือข้าวไว้ในหมู่บ้าน — แอนน | บท js/story-cast.js:191 · บท js/story-cast.js:218 · บท js/story-cast.js:219 | — |
| `brookHarvest` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | brookWay="lost" cr_brookHarvest="fb" | none | — |  | ฝนมาก่อนคนเกี่ยว — บรู๊คเมียร์เก็บได้ไม่ถึงครึ่งทุ่ง | บท js/story-cast.js:218 · บท js/story-cast.js:219 · บท js/story-cast.js:220 | — |
| `brookBees` | เผารวงที่ดำทิ้ง (−เงินค่าน้ำผึ้ง) | beeWay="burn" cr_brookBees=1 | none | — | village+1 | ไฟกินรวงดำจนหมด ผึ้งที่เหลือสงบลง — ปีนี้น้ำผึ้งน้อย แต่รังท | บท js/story-cast.js:192 · บท js/story-cast.js:222 · บท js/story-cast.js:223 | — |
| `brookBees` | ย้ายรังไปทุ่งฝั่งตะวันตก | beeWay="move" lean_village=1 cr_brookBees=2 | village | เวลา 6 ชม. | village+2 | ทุ่งดอกไม้ฝั่งตะวันตกยังสะอาด ผึ้งบินออกไปเหมือนเดิมภายในสาม | บท js/story-cast.js:193 · บท js/story-cast.js:222 · บท js/story-cast.js:223 | — |
| `brookBees` | เก็บรวงดำไปให้หมอไอรีนดู | beeWay="study" mineInfo=1 infectedHelped=1 cr_brookBees=3 | none | — | temple+1 | ไอรีนส่องรวงดำกับแสงตะเกียงนาน "มันไม่ได้กินน้ำผึ้ง… มันกินอ | บท js/story-cast.js:194 · บท js/story-cast.js:222 · บท js/story-cast.js:223 | — |
| `brookBees` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | beeWay="lost" cr_brookBees="fb" | none | — |  | รังด้านตะวันออกตายหมดภายในสัปดาห์ ลุงโอดริกปิดรังที่เหลือแล้ | บท js/story-cast.js:222 · บท js/story-cast.js:223 · บท js/story-cast.js:224 | — |
| `nirtalToll` | ร่วมจ่ายค่าผ่านให้เรือยาลำแรกออก (−20 💰) | nirtalWay="pay" clinicVisits=1 cr_nirtalToll=1 | none | เงิน-20 | merchants+1 village+1 | เรือยาออกก่อนน้ำลง — เกรเวนจดชื่อคุณไว้ในบัญชีหนี้ฝั่งที่ "เ | บท js/story-cast.js:199 · บท js/story-cast.js:226 · บท js/story-cast.js:227 | B |
| `nirtalToll` | ขนทางบกกับคาราวานโนลูทแทน (ช้ากว่า) | nirtalWay="land" cr_nirtalToll=2 | none | เวลา 10 ชม. | merchants+1 | คาราวานโนลูทรับของโดยไม่ถามมาก แต่ใช้เวลาเกือบสองวัน — ทางน้ | บท js/story-cast.js:226 · บท js/story-cast.js:227 · บท js/story-cast.js:228 | B |
| `nirtalToll` | ส่งเรื่องถึงราชสำนักทาลชอร์ให้เจรจา | nirtalWay="court" lean_crown=1 cr_nirtalToll=3 | crown | — | crown+1 | เสมียนรับเรื่องอย่างสุภาพ "ราชสำนักรู้แล้ว" — เรือยังจอดรอ แ | บท js/story-cast.js:200 · บท js/story-cast.js:226 · บท js/story-cast.js:227 | B |
| `nirtalToll` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | nirtalWay="wait" cr_nirtalToll="fb" | none | — |  | เรือรอสามวันจนเจ้าของยอมจ่าย — ราคาเกลือในทาลชอร์ขึ้นตามไปอี | บท js/story-cast.js:226 · บท js/story-cast.js:227 · บท js/story-cast.js:228 | B |
| `noluthCaravan` | เดินทางไปกับคาราวานช่วงหนึ่ง | caravanWay="ride" cr_noluthCaravan=1 | none | เวลา 8 ชม. | merchants+2 เงิน+12 | ทางอ้อมยาวกว่าแต่ไม่มีใครเรียกเก็บอะไร นายกองจ่ายค่าคุ้มกันใ | บท js/story-cast.js:230 · บท js/story-cast.js:231 · บท js/story-cast.js:232 | — |
| `noluthCaravan` | บอกเส้นทางนี้กับทหารด่าน | caravanWay="report" lean_crown=1 cr_noluthCaravan=2 | crown | merchants-2 | crown+2 | ด่านส่งหน่วยไปตั้งที่ทางอ้อมภายในสัปดาห์ — คาราวานโนลูทเปลี่ | บท js/story-cast.js:201 · บท js/story-cast.js:230 · บท js/story-cast.js:231 | — |
| `noluthCaravan` | ซื้อเกลือราคาไม่ผ่านด่าน (−15 💰) | caravanWay="buy" cr_noluthCaravan=3 | none | เงิน-15 | merchants+1 | เกลือกับเสบียงถูกกว่าตลาดเกือบครึ่ง — ไม่มีใครถามว่าของมาทาง | บท js/story-cast.js:202 · บท js/story-cast.js:230 · บท js/story-cast.js:231 | — |
| `noluthCaravan` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | caravanWay="gone" cr_noluthCaravan="fb" | none | — |  | คาราวานผ่านไปตอนกลางคืน ทิ้งรอยกีบไว้บนทางที่ไม่มีบนแผนที่ | บท js/story-cast.js:230 · บท js/story-cast.js:231 · บท js/story-cast.js:232 | — |
| `urathalGrain` | คุมรถข้าวพลเรือนไปเรือนพยาบาลวิลโลว์ชอร์ | grainWay="civil" clinicVisits=1 lean_village=1 cr_urathalGrain=1 | village | เวลา 8 ชม. | village+2 | ไอรีนนับกระสอบสองรอบก่อนเชื่อ — คืนนั้นเรือนพยาบาลมีข้าวต้มพ | บท js/story-cast.js:203 · บท js/story-cast.js:206 · บท js/story-cast.js:233 | — |
| `urathalGrain` | คุมรถข้าวกองทัพไปคลังเสบียงหลวง | grainWay="army" lean_crown=1 cr_urathalGrain=2 | crown | เวลา 8 ชม. | crown+2 เงิน+15 | คลังเสบียงหลวงเซ็นรับและจ่ายค่าคุ้มกัน — ผู้แทนอูราทาลจดชื่อ | บท js/story-cast.js:204 · บท js/story-cast.js:233 · บท js/story-cast.js:234 | — |
| `urathalGrain` | เสนอให้แบ่งครึ่งแล้วคุมทั้งสองคัน | grainWay="split" cr_urathalGrain=3 | none | เวลา 14 ชม. | village+1 crown+1 | ช้ากว่าเดิมเกือบเท่าตัว แต่สมาชิกสมาพันธ์ทุกหมู่บ้านลงชื่อยอ | บท js/story-cast.js:205 · บท js/story-cast.js:233 · บท js/story-cast.js:234 | — |
| `urathalGrain` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | grainWay="stuck" cr_urathalGrain="fb" | none | — |  | สมาพันธ์ยังเถียงไม่จบ — ข้าวรอบนั้นไม่ได้ออกจากยุ้งเลย | บท js/story-cast.js:233 · บท js/story-cast.js:234 · บท js/story-cast.js:235 | — |
| `mirnulPapers` | รับรองให้ว่ารู้จักพวกเขา | papersWay="vouch" campHelped=1 lean_village=1 cr_mirnulPapers=1 | village | garrison-1 | village+2 | โรว์แลนด์จดชื่อคุณไว้ใต้ชื่อพวกเขา "ถ้าพวกนี้ทำอะไร ข้าจะถาม | บท js/story-cast.js:195 · บท js/story-cast.js:198 · บท js/story-cast.js:237 | — |
| `mirnulPapers` | จ่ายค่าออกใบชั่วคราวให้ (−12 💰) | papersWay="pay" cr_mirnulPapers=2 | none | เงิน-12 | garrison+1 village+1 | ใบชั่วคราวประทับตราด่านเมียร์นูล — ใช้ได้สามสิบวัน เด็กคนเล็ | บท js/story-cast.js:196 · บท js/story-cast.js:237 · บท js/story-cast.js:238 | — |
| `mirnulPapers` | ปล่อยให้ด่านทำตามระเบียบ | papersWay="rules" cr_mirnulPapers=3 | none | — | garrison+1 | ครอบครัวนั้นถูกส่งไปค่ายผู้อพยพนอกกำแพง — ไม่ได้ถูกไล่กลับ แ | บท js/story-cast.js:197 · บท js/story-cast.js:237 · บท js/story-cast.js:238 | — |
| `mirnulPapers` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | papersWay="camp" cr_mirnulPapers="fb" | none | — |  | ด่านส่งครอบครัวนั้นไปค่ายผู้อพยพตามระเบียบ | บท js/story-cast.js:237 · บท js/story-cast.js:238 · บท js/story-cast.js:239 | — |
| `texiaLetter` | ไปกับโอลเวนช่วยพูดกับผู้เกณฑ์ | texiaWay="mediate" bond_olwen=1 cr_texiaLetter=1 | none | เวลา 6 ชม. | village+1 | ผู้เกณฑ์ยอมถอยเมื่อโอลเวนพูดถึงช่องเขาที่ชาวเท็กเซียดูแลมาก่ | จบเท่านั้น | B |
| `texiaLetter` | แนะให้ชุมชนส่งเสบียงแทนคน | texiaWay="supply" cr_texiaLetter=2 | none | — | crown+1 | ราชสำนักรับข้อเสนอ — แร่กับขนสัตว์ลงมาจากเขาแทนลูกชายของใคร  | — | B |
| `texiaLetter` | บอกโอลเวนว่าเป็นเรื่องที่เราไม่ควรยุ่ง | texiaWay="stay" cr_texiaLetter=3 | none | — |  | โอลเวนพับจดหมายเก็บ "เจ้าพูดถูก มันไม่ใช่เรื่องของเจ้า" — คื | — | B |
| `texiaLetter` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | texiaWay="none" cr_texiaLetter="fb" | none | — |  | ข่าวจากเชิงเขาเงียบไป — ไม่มีใครรู้ว่าผู้เกณฑ์ขึ้นไปได้หรือไ | — | B |
| `gravenPartner` | ร่วมหุ้นกับเกรเวน (+20 💰) | r1Partner=1 greed=1 cr_gravenPartner=1 | none | village-1 | merchants+2 เงิน+20 | เกรเวนจับมือคุณแน่นกว่าที่คิด "ดี ข้าจะส่งข่าวเมื่อมีเกวียนต | ทางแยก js/crossroads.js:490 | B |
| `gravenPartner` | ปฏิเสธ ขอทำงานเป็นครั้ง ๆ | r1Partner=0 lean_village=1 cr_gravenPartner=2 | village | merchants-1 |  | เกรเวนปิดสมุดช้า ๆ "ก็ได้ คนที่ไม่ผูกตัวเองไว้กับใครก็มีที่ข | ทางแยก js/crossroads.js:490 | B |
| `gravenPartner` | ขอดูบัญชีก่อนตัดสินใจ | r1Partner=0 r1Ledger=true cr_gravenPartner=3 | none | merchants-1 เวลา 3 ชม. |  | คุณไล่อ่านบัญชีอยู่สามชั่วโมง ตัวเลขส่วนใหญ่ตรง — ยกเว้นเกวี | ทางแยก js/crossroads.js:490 · ทางแยก js/crossroads.js:499 | B |
| `gravenPartner` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | r1Partner=0 cr_gravenPartner="fb" | none | — |  | เกรเวนหาหุ้นส่วนคนอื่นได้ในที่สุด — เป็นพ่อค้าจากชอราซาที่ไม | ทางแยก js/crossroads.js:490 | B |
| `gravenCart` | ทำเป็นไม่เห็น คุ้มกันต่อ (+25 💰) | r1Cart="quiet" greed=1 cr_gravenCart=1 | none | — | merchants+1 เงิน+25 | เกรเวนจ่ายค่าคุ้มกันเกินที่ตกลงไว้ห้าเหรียญ ไม่มีคำอธิบาย คุ | จบเท่านั้น | B |
| `gravenCart` | ถามเกรเวนตรง ๆ ว่าส่งอะไร | r1Cart="ask" cr_gravenCart=2 | none | merchants-1 |  | เกรเวนนิ่งไปนาน "เกลือกับยา… ขายได้ราคากว่าส่งให้หลวงสามเท่า | — | B |
| `gravenCart` | แจ้งสมาคมพ่อค้าที่ท่าเรือ | r1Cart="report" r1Ledger=true lean_crown=1 cr_gravenCart=3 | crown | merchants-2 เวลา 4 ชม. | crown+1 | สมาคมจดชื่อเกรเวนลงสมุดตรวจ ไม่ได้ทำอะไรมากกว่านั้น — แต่เกร | ทางแยก js/crossroads.js:499 | B |
| `gravenCart` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | r1Cart="quiet" cr_gravenCart="fb" | none | — |  | ขบวนของเกรเวนผ่านไปโดยไม่มีใครถาม เกวียนคันท้ายหายไปจากบัญชี | — | B |
| `supplyLedger` | บอกเลขหน้าที่จำได้ทั้งหมด | r6Supply="gave" lean_crown=1 cr_supplyLedger=1 | crown | merchants-2 | supply+2 crown+1 | ผู้ตรวจการจดเลขลงกระดาษแผ่นเล็ก "พอแล้ว" สองวันต่อมาโกดังสาม | — | — |
| `supplyLedger` | เก็บไว้ไปต่อรองกับเกรเวนเอง (+30 💰) | r6Supply="kept" greed=1 cr_supplyLedger=2 | none | supply-1 | เงิน+30 | เกรเวนจ่ายสามสิบเหรียญโดยไม่ต่อสักคำ "เจ้าเรียนเร็ว" เขาพูดเ | จบเท่านั้น | — |
| `supplyLedger` | บอกว่าจำไม่ได้แล้ว | r6Supply="none" cr_supplyLedger=3 | none | supply-1 | merchants+1 | ผู้ตรวจการพยักหน้าเหมือนเจอคำตอบนี้มาทั้งวัน "ความจำของคนในเ | — | — |
| `supplyLedger` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | r6Supply="none" cr_supplyLedger="fb" | none | — |  | ผู้ตรวจการปิดแฟ้มบัญชีเกวียนไปโดยไม่มีเลขหน้าที่หายไป | — | — |
| `gusOrders` | ช่วยกัสตีงานของชาวบ้านหนึ่งวัน (+10 💰) | r2Gus="help" lean_village=1 cr_gusOrders=1 | village | เวลา 10 ชม. | village+2 เงิน+10 | เคียวสิบสองเล่มกลับไปถึงมือเจ้าของก่อนตะวันตก กัสยื่นค่าแรงใ | — | B |
| `gusOrders` | แนะให้กัสรับงานทหารแค่ครึ่งเดียว | r2Gus="refuse" cr_gusOrders=2 | none | crown-1 | village+1 | กัสเขียนจดหมายถึงฝ่ายเสบียงด้วยลายมือโย้เย้ "ข้าตีได้ห้าสิบ  | — | B |
| `gusOrders` | ขอดูวิธีผสมแร่ในเกราะ | r2Gus="learn" cr_gusOrders=3 | none | village-1 เวลา 4 ชม. |  | กัสหยิบเศษแร่ขึ้นมาให้ดูกับแสงไฟ "ผสมแค่นี้เกราะก็เบาลงครึ่ง | — | B |
| `gusOrders` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | r2Gus="none" cr_gusOrders="fb" | none | — |  | กัสตีเกราะครบร้อยชุดในที่สุด แต่เคียวของชาวบ้านต้องรอไปถึงหล | — | B |
| `darrenArmor` | รับปากว่าจะบอกกัสที่เฟิร์นเวล | r2Told="gus" cr_darrenArmor=1 | none | garrison-1 | village+1 | ดาร์เรนพยักหน้า "ช่างที่ตีมันควรรู้ก่อนใคร" เขาสวมสนับแขนกลั | — | C |
| `darrenArmor` | บอกให้เขาเก็บเรื่องนี้ไว้ก่อน | r2Told="kept" lean_crown=1 cr_darrenArmor=2 | crown | — | garrison+1 | "ข้าก็คิดอย่างนั้น" ดาร์เรนว่า แต่คืนนั้นคุณเห็นเขานั่งถอดเก | — | C |
| `darrenArmor` | ขอให้เขาจดชื่อคนที่มีอาการไว้ | r2Told="list" cr_darrenArmor=3 | none | crown-1 เวลา 3 ชม. | garrison+1 | คุณกับดาร์เรนนั่งจดชื่อจนดึก สิบเจ็ดชื่อ ทุกคนสวมเกราะชุดใหม | — | C |
| `darrenArmor` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | r2Told="none" cr_darrenArmor="fb" | none | — |  | ดาร์เรนเก็บข้อสังเกตนั้นไว้กับตัว เขาเปลี่ยนไปสวมเกราะชุดเก่ | — | A +1 |
| `jobWatch` | ยืนเวรจนรุ่งสาง | r3Job="watch" cr_jobWatch=1 | none | เวลา 9 ชม. | garrison+2 เงิน+15 | รุ่งสาง ดาร์เรนเดินมาตบไหล่ "ค่ายยังอยู่ครบ คนงานหลับได้ทั้ง | — | C |
| `jobWatch` | ขอโทษ วันนี้ไม่ว่าง | cr_jobWatch=2 | none | garrison-1 |  | ดาร์เรนพยักหน้า "งานของเจ้าไม่ได้อยู่ที่นี่" แล้วเดินไปหาคนอ | — | C |
| `jobWatch` | ยืนเวรแล้วสอนคนงานถือโล่ | r3Job="watchDrill" cr_jobWatch=3 | none | เวลา 12 ชม. | garrison+1 village+1 | คุณยืนเวรจนรุ่งสาง แล้วสอนคนงานสิบคนถือโล่ไม้ต่ออีกครึ่งเช้า | — | C |
| `jobWatch` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_jobWatch="fb" | none | — |  | ดาร์เรนยืนเวรเองสองคืนติดกัน ตอนเช้าเขาหลับไปกับโต๊ะในค่ายโด | — | C |
| `jobHunt` | ตามรอยไปด้วยกัน | r3Job="hunt" lean_shadow=1 cr_jobHunt=1 | shadow | เวลา 6 ชม. | shadow+1 guild+1 | รอยหายไปที่ลำธาร ลอร์ริกล้างมือในน้ำ "มันรู้ว่ามีคนตาม" เขาไ | — | C |
| `jobHunt` | แยกกันตาม แล้วเทียบรอยตอนค่ำ | r3Job="huntAlone" cr_jobHunt=2 | none | shadow-1 เวลา 8 ชม. | guild+2 | ตกค่ำ แผนที่รอยของคุณกับของลอร์ริกต่างกันครึ่งหนึ่ง เขามองแผ | — | C |
| `jobHunt` | บอกเรนัลด์ให้ปิดทางป่าหลังค่ายไว้ก่อน | r3Job="huntWarn" cr_jobHunt=3 | none | shadow-1 | guild+1 | เรนัลด์ปิดทางป่าหลังค่ายสามวัน พรานในค่ายบ่นกันทั้งค่าย ลอร์ | — | C |
| `jobHunt` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_jobHunt="fb" | none | — |  | ลอร์ริกตามรอยนั้นไปคนเดียว และไม่กลับมาที่ค่ายอีกสามวัน | — | A +2 |
| `jobMagus` | ช่วยวัดทั้งวัน | r3Job="magus" ruinStudy=1 cr_jobMagus=1 | none | เวลา 8 ชม. | guild+2 | ตกเย็น ซีลัสได้ตัวเลขสามหน้ากระดาษ "เข็มขยับแรงที่สุดตอนเจ้า | ทางแยก js/crossroads.js:123 · ทางแยก js/crossroads.js:129 · ทางแยก js/crossroads.js:178 | — |
| `jobMagus` | บอกว่ามีงานต้องรีบไป | cr_jobMagus=2 | none | guild-1 |  | ซีลัสโบกมือ "ไปเถอะ ผลึกนี่รอได้ มันรอมานานกว่าข้ากับเจ้ารวม | — | — |
| `jobMagus` | เสนอให้วัดตอนดึกที่ไม่มีคนเดินผ่าน | r3Job="magusNight" cr_jobMagus=3 | none | เวลา 6 ชม. | guild+1 | ตีสอง หอคอยเงียบจนได้ยินเสียงเทียนไหม้ เข็มนิ่งสนิท ซีลัสจดล | — | — |
| `jobMagus` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_jobMagus="fb" | none | — |  | อาจารย์ซีลัสวัดผลึกคนเดียวจนดึก ตัวเลขของเขาไม่ขยับเลยทั้งคื | — | — |
| `jobWarden` | อยู่ช่วยจนค่ำ | r3Job="warden" campHelped=1 lean_village=1 cr_jobWarden=1 | village | เวลา 10 ชม. | village+2 temple+1 | คุณป้อนข้าวต้มคนแก่ไปสิบเจ็ดคน ฟังเรื่องบ้านที่ไม่มีแล้วอีกน | ทางแยก js/crossroads.js:114 · ระบบ js/main-quests.js:48 · บท js/story-cast.js:19 | C |
| `jobWarden` | ทิ้งยาไว้ให้แล้วไปต่อ (−1 ยาฟื้นฟู) | r3Job="wardenGift" cr_jobWarden=2 | none | — | village+1 | ไอรีนรับขวดยาไปวางบนชั้นที่เกือบว่าง "ขอบใจ" เธอไม่ได้ขอให้ค | — | C |
| `jobWarden` | พาคนที่เดินไหวไปช่วยงานในหมู่บ้าน | r3Job="wardenWork" cr_jobWarden=3 | none | temple-1 เวลา 5 ชม. | village+1 | ผู้อพยพหกคนได้งานซ่อมรั้วกับตากปลา เรือนพยาบาลมีที่ว่างขึ้นห | — | C |
| `jobWarden` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_jobWarden="fb" | none | — |  | เรือนพยาบาลผ่านวันนั้นไปเหมือนทุกวัน — ไอรีนนั่งหลับคาเก้าอี | — | A +1 |
| `jobEye` | ลักลอบส่งผ่านด่าน | r3Job="eye" cr_jobEye=1 | none | garrison-1 | village+2 | จดหมายถึงมือลูกชายก่อนเวรเปลี่ยน เขาอ่านจบแล้วหัวเราะทั้งน้ำ | — | — |
| `jobEye` | ยื่นให้ด่านตรวจตามระเบียบ | r3Job="eyeRules" cr_jobEye=2 | none | เวลา 6 ชม. | garrison+1 | ทหารเปิดอ่านต่อหน้าคุณ หัวเราะ แล้วปิดผนึกคืน "สูตรขนมปัง" จ | — | — |
| `jobEye` | แอบเปิดอ่านก่อนว่าเขียนอะไร | r3Job="eyeRead" cr_jobEye=3 | none | village-1 |  | ข้างในเป็นสูตรขนมปังของแม่ ไม่มีอะไรมากกว่านั้น คุณผนึกคืนแล | — | — |
| `jobEye` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_jobEye="fb" | none | — |  | หญิงชราฝากจดหมายไว้กับด่านในที่สุด มันถึงมือลูกชายของเธอหลัง | — | — |
| `lightNews` | วาดที่เห็นมาทั้งหมดให้ | r6Light="gave" lean_light=1 cr_lightNews=1 | light | เวลา 2 ชม. | light+2 | เมียร์ริสดูแผนที่ที่คุณวาดนานจนแสงเปลี่ยนสี "สามที่นี้อยู่บน | — | C |
| `lightNews` | ขอแลกกับสิ่งที่พวกเธอรู้ | r6Light="trade" mineInfo=1 cr_lightNews=2 | none | light-1 |  | เมียร์ริสยิ้มบาง ๆ "ยุติธรรม" เธอบอกคุณเรื่องเดียว — สัตว์ตา | ระบบ js/main-story.js:89 · บท js/story-cast.js:541 · บท js/story-cast.js:550 | C |
| `lightNews` | บอกว่าไม่ได้สังเกต | r6Light="none" cr_lightNews=3 | none | light-1 |  | เมียร์ริสรับแผ่นหนังว่างคืนไปโดยไม่ว่าอะไร "ครั้งหน้าลองสังเ | — | C |
| `lightNews` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_lightNews="fb" | none | — |  | ผู้เฝ้าแสงออกจากธอร์นวอตช์ไปก่อนรุ่งสาง ทิ้งแผ่นหนังว่างไว้ท | — | C |
| `shadowTrail` | ไปตามรอยกับลอร์ริก | r6Shadow="went" lean_shadow=1 cr_shadowTrail=1 | shadow | เวลา 8 ชม. | shadow+2 | สองตัวนั้นไม่หันมาสู้ มันวิ่งหนีไปคนละทางเหมือนนัดกันไว้ ลอร | — | C |
| `shadowTrail` | ให้คนของค่ายไปด้วยแทน | r6Shadow="sent" cr_shadowTrail=2 | none | shadow-1 | guild+1 | เรนัลด์ส่งพรานหนุ่มสองคนไปกับลอร์ริก ทั้งสามกลับมาตอนเช้าครบ | — | C |
| `shadowTrail` | บอกให้รอจนมีคนมากกว่านี้ | r6Shadow="wait" cr_shadowTrail=3 | none | shadow-1 | guild+1 | ลอร์ริกรอจริง ๆ สองวัน ไม่มีใครมาเพิ่ม วันที่สามรอยทั้งสองหา | — | C |
| `shadowTrail` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_shadowTrail="fb" | none | — |  | ลอร์ริกตามรอยสองตัวนั้นไปคนเดียว เขากลับมาพร้อมแผลใหม่ที่ไม่ | — | C |
| `rangersMeet` | ยืนข้างเมียร์ริส | rangersWay="light" lean_light=1 cr_rangersMeet=1 | light | shadow-2 | light+2 | ลอร์ริกหยิบถุงของตัวเองออกจากค่ายไปโดยไม่พูด เมียร์ริสไม่ได้ | — | C |
| `rangersMeet` | ยืนข้างลอร์ริก | rangersWay="shadow" lean_shadow=1 cr_rangersMeet=2 | shadow | light-2 | shadow+2 | เมียร์ริสโค้งให้คุณเล็กน้อยแล้วพาคนของเธอออกทางประตูข้าง ลอร | — | C |
| `rangersMeet` | ขอให้ทั้งคู่นั่งลงคุยกันก่อน | rangersWay="both" lean_village=1 cr_rangersMeet=3 | village | guild-1 เวลา 3 ชม. | light+1 shadow+1 | ทั้งคู่นั่งลงคนละฝั่งกองไฟจนไฟมอด ไม่มีใครยอมใคร แต่ก่อนรุ่ง | — | C |
| `rangersMeet` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | rangersWay="none" cr_rangersMeet="fb" | none | — |  | สองฝ่ายออกจากธอร์นวอตช์คนละทางในคืนเดียวกัน เรนัลด์บ่นว่าทั้ | — | C |
| `northAsk` | ให้เสบียงสองส่วน | r6North="gave" lean_north=1 cr_northAsk=1 | north | — | north+2 | ป้าซิกเนแบ่งเสบียงใส่ตะกร้าเล็ก ๆ หลายใบ "บ้านละนิด ทุกบ้านไ | — | — |
| `northAsk` | รับปากจะบอกพ่อค้าทางใต้ให้ขึ้นมา | r6North="trade" cr_northAsk=2 | none | — | north+1 merchants+1 | ป้าซิกเนพยักหน้า "คำพูดของคนใต้ เราจะลองเชื่อสักครั้ง" เธอเข | — | — |
| `northAsk` | ซื้อเกลือกับเชือกในเมืองให้ (−20 💰) | r6North="bought" cr_northAsk=3 | none | เงิน-20 | north+1 | ร้านในนูลาซามีเกลือแค่ครึ่งที่ป้าซิกเนต้องการ คุณซื้อมาทั้งห | — | — |
| `northAsk` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) (ไม่เกิด) |  |  | — |  |  |  | undefined |
| `n9Ask` | รับปากจะคัดลอกมาให้ | n9Asked=true cr_n9Ask=1 | none | — | crown+1 | โอเดตต์ยื่นถ่านกับกระดาษบางให้ปึกหนึ่ง "ทาบแล้วถูเบา ๆ อย่าล | ทางแยก js/crossroads.js:616 · ทางแยก js/crossroads.js:625 · ทางแยก js/crossroads.js:634 | — |
| `n9Ask` | บอกว่ายังไม่ว่าง | cr_n9Ask=2 | none | crown-1 |  | โอเดตต์ม้วนผ้าเก็บ "จารึกรอมาเป็นร้อยปี รออีกหน่อยก็ไม่เป็นไ | — | — |
| `n9Ask` | ถามก่อนว่าลายพวกนี้ใช้ทำอะไร | n9Asked=true cr_n9Ask=3 | none | เวลา 2 ชม. | crown+1 | โอเดตต์ส่ายหน้า "ถ้าข้ารู้ ข้าคงไม่ต้องขอให้เจ้าไป" เธอยื่นถ | ทางแยก js/crossroads.js:616 · ทางแยก js/crossroads.js:625 · ทางแยก js/crossroads.js:634 | — |
| `n9Ask` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_n9Ask="fb" | none | — |  | โอเดตต์เก็บผ้าลายวงจรเข้าตู้ล็อก — งานคัดลอกจารึกต้องรอคนที่ | — | — |
| `n9Mine` | ล้างเขม่าแล้วทาบลาย | n9Copies=1 cr_n9Mine=1 | none | เวลา 3 ชม. | guild+1 | ลายออกมาครบบนกระดาษบาง — มันต่อกับเส้นที่ขาดบนผ้าของโอเดตต์พ | — | — |
| `n9Mine` | ทาบทั้งที่มีเขม่า (เร็วกว่า) | n9Copies=1 n9Smudge=true cr_n9Mine=2 | none | — |  | ลายบนกระดาษเลือนครึ่งหนึ่ง แต่ยังพออ่านเส้นหลักได้ คุณม้วนเก | — | — |
| `n9Mine` | ให้คนงานช่วยยกหิน (−3 💰 ค่าน้ำใจ) | n9Copies=1 cr_n9Mine=3 | none | เงิน-3 | village+1 | คนงานสามคนช่วยพลิกหินให้เห็นด้านล่าง — มีลายอีกครึ่งที่ไม่มี | — | — |
| `n9Mine` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_n9Mine="fb" | none | — |  | ปากเหมืองเก่าถูกปิดด้วยแผ่นไม้ หินวางตะเกียงอยู่ข้างในแล้ว | — | — |
| `n9Shrine` | ทาบลายอย่างระวัง (ถวาย 5 💰) | n9Copies=1 cr_n9Shrine=1 | none | เงิน-5 เวลา 2 ชม. | temple+1 | เบเนดิกต์ยืนดูจนคุณทาบเสร็จ แล้วพึมพำว่า "ไม่ใช่เถาองุ่นจริง | — | — |
| `n9Shrine` | ขอให้เขาเล่าว่าลายนี้มาจากไหน | n9Copies=1 ruinStudy=1 cr_n9Shrine=2 | none | เวลา 2 ชม. |  | เบเนดิกต์เล่าว่าศาลเจ้าสร้างทับฐานหินที่มีอยู่ก่อนหมู่บ้าน " | ทางแยก js/crossroads.js:123 · ทางแยก js/crossroads.js:129 · ทางแยก js/crossroads.js:178 | — |
| `n9Shrine` | กลับมาทาบตอนกลางคืนโดยไม่บอก | n9Copies=1 cr_n9Shrine=3 | none | temple-2 เวลา 4 ชม. |  | ศาลเจ้ามืดสนิท คุณทาบลายด้วยแสงเทียนเล่มเดียว ตอนเช้าเบเนดิก | — | — |
| `n9Shrine` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_n9Shrine="fb" | none | — |  | ศาลเจ้าไวน์ฮอลโลว์ทาสีฐานแท่นบูชาใหม่ ลายเส้นเก่าจมอยู่ใต้สี | — | — |
| `n9Swamp` | ลุยน้ำลงไปทาบลาย | n9Copies=1 cr_n9Swamp=1 | none | เวลา 3 ชม. |  | น้ำเย็นจนขาชา คุณทาบลายได้ทันก่อนน้ำขึ้นถึงเอว — กระดาษเปียก | — | — |
| `n9Swamp` | จ้างคนเรือพายเข้าไปใกล้ (−8 💰) | n9Copies=1 cr_n9Swamp=2 | none | เงิน-8 เวลา 2 ชม. |  | คนเรือถือเรือนิ่งให้คุณทาบลายจากกราบเรือ "หินนี่อยู่ก่อนทะเล | — | — |
| `n9Swamp` | รอน้ำลดรอบหน้า (เสียหนึ่งวัน) | n9Copies=1 cr_n9Swamp=3 | none | เวลา 24 ชม. |  | น้ำลดลงอีกครั้งตอนบ่ายวันรุ่ง ช้ากว่าที่คิดแต่ไม่ต้องลุย ลาย | — | — |
| `n9Swamp` | ไม่ได้ตัดสินใจ (หน้าต่างปิด) | cr_n9Swamp="fb" | none | — |  | น้ำในทะเลสาบไม่ลดลงอีกเลยปีนั้น ซากหินจมอยู่ใต้น้ำทั้งก้อน | — | — |

## ข้อพบตามประตู

### 1 · ข้อความ·ธง·ราคา — ✗ 0 · ⚠ 47
- ⚠ `firstSick` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/5 ผล: กักตัวที่บ้านและเฝ้าดู · ทอยผ่าน (village+1) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:49`
- ⚠ `corvinInvite` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 2/5 ผล: ตบตา — รับปากไว้ก่อน · ทอยผ่าน (supply+1 · ธง corvinTrick) · ร่วมมือเรื่องเสบียง แต่ไม่ให้ยุ่งกับ Mip (supply+2 crown+1 · ธง corvinHelped) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:66`
- ⚠ `moonRite` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/5 ผล: ไปร่วมพิธี (north+1 · ธง faithHeard) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:84`
- ⚠ `scent` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/6 ผล: อ่านรอยเท้าที่ตามเขามาเอง (shadow+1 · ธง mineInfo) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:94`
- ⚠ `languageLeaf` บอกแค่ครึ่งเดียว · ทอยพลาด: แพ้/พลาดแต่ไม่มีราคาที่เห็นได้ (ชื่อเสียง/เงิน/ของ/เวลา/Mip — กติกา MECH js/crossroads.js:483) · `js/crossroads.js:680`
- ⚠ `languageLeaf` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 4/6 ผล: แบ่งความรู้ให้ราชสำนัก (+30 💰) (crown+2 เงิน+30 · ธง studyShared) · เก็บไว้ที่สำนักชายป่า (light+1 · ธง studyKept) · บอกแค่ครึ่งเดียว · ทอยผ่าน (crown+1 · ธง ruinStudy studyHalf) · ถอดวงจรต่อเองตรงนั้น (cr · `js/crossroads.js:122`
- ⚠ `knightWatch` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 3/5 ผล: ให้ดาร์เรนรายงานผู้บังคับบัญชา (garrison+2 crown+1 · ธง knightWatch) · ไม่ยุ่ง — แค่ช่วยเรียกคนมาแบก (garrison+1 · ธง knightWatch) · คุยกับอัศวินแบบคนอาชีพเดียวกัน (garrison+2 · ธง knightWatch mineInfo) — ร · `js/crossroads.js:144`
- ⚠ `prisonerLedger` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 2/4 ผล: ถามเฮลกาว่าเธอรู้จักใครในนั้น (north+2 · ธง prisonerLedger mineInfo faithHeard) · ปิดสมุดและเดินผ่านไป (garrison+1 · ธง prisonerLedger) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:154`
- ⚠ `boudilList` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 2/4 ผล: รับรายชื่อไว้และสัญญาว่าจะมองหา (village+1 · ธง listKept mineInfo) · บอกว่ายังไม่ใช่ธุระของคุณ (crown+1) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:163`
- ⚠ `lightPass` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/5 ผล: ชวนไปดูร่องรอยสำนักชายป่าก่อน (light+1 guild+1 · ธง lightShownRuin) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:172`
- ⚠ `sigrid` "ช่วยกันหาทางพาพวกเขาลงมาพักที่ราบ" · ทอยพลาด: แพ้/พลาดแต่ไม่มีราคาที่เห็นได้ (ชื่อเสียง/เงิน/ของ/เวลา/Mip — กติกา MECH js/crossroads.js:483) · `js/crossroads.js:683`
- ⚠ `sigrid` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 2/4 ผล: "หาทางส่งเสบียงขึ้นไปให้" (north+2 · ธง sigridChoice) · "ช่วยกันหาทางพาพวกเขาลงมาพักที่ราบ" · ทอยผ่าน (village+1 · ธง sigridChoice bond_sigrid) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:184`
- ⚠ `bram` ช่วยบรัมหาเขา (2 ชม.) · แพ้: แพ้/พลาดแต่ไม่มีราคาที่เห็นได้ (ชื่อเสียง/เงิน/ของ/เวลา/Mip — กติกา MECH js/crossroads.js:483) · `js/crossroads.js:684`
- ⚠ `bram` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 2/4 ผล: "อย่ายุ่งเลย มันไม่ใช่เรื่องเรา" (garrison+1 · ธง bramChoice) · แจ้งเรื่องให้ทหารอย่างมีเงื่อนไข (crown+1 village+1 · ธง bramChoice) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:192`
- ⚠ `kier` "ไปดูเหมืองก่อน แล้วค่อยตัดสิน" · แพ้: แพ้/พลาดแต่ไม่มีราคาที่เห็นได้ (ชื่อเสียง/เงิน/ของ/เวลา/Mip — กติกา MECH js/crossroads.js:483) · `js/crossroads.js:685`
- ⚠ `kier` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 2/4 ผล: "ถ้าเจ้าอยากไป ข้าสนับสนุน" (crown+1 · ธง kierChoice bond_kier) · "เจ้าเป็นเพื่อนข้า ไม่ใช่อัศวินของใคร" (village+1 · ธง kierChoice bond_kier) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:200`
- ⚠ `luna` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 3/3 ผล: "ตีพิมพ์เลย ความรู้ควรเปิด" (รับทุน +30 💰) (crown+1 supply+1 เงิน+30 · ธง lunaChoice) · "เก็บไว้ก่อน จนกว่าจะรู้มากกว่านี้" (light+1 · ธง lunaChoice bond_luna) · "แบ่งปันเฉพาะคนที่ไว้ใจได้" (light+1 · ธง l · `js/crossroads.js:208`
- ⚠ `caravanEscort` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/6 ผล: คุ้มกันเกวียนยาไปเอง · ชนะ (merchants+2 village+1 เงิน+45 · ธง caravan clinicMeds) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:228`
- ⚠ `farmLabor` ขอให้โอเรนต่อรองลดโควตาเกณฑ์กับทหาร · ทอยพลาด: แพ้/พลาดแต่ไม่มีราคาที่เห็นได้ (ชื่อเสียง/เงิน/ของ/เวลา/Mip — กติกา MECH js/crossroads.js:483) · `js/crossroads.js:692`
- ⚠ `refugeeShelter` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/4 ผล: ให้พักตามบ้านชาวบ้านคืนนี้ (village+2 · ธง shelter) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:256`
- ⚠ `granaryAsk` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/5 ผล: ขอแบ่งครึ่งตามข้อเสนอของโอเรน (crown+1 village+1 · ธง granary) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:265`
- ⚠ `leafBeetle` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/5 ผล: กำจัดด้วงด้วยกำลังก่อนลามไร่ · ชนะ (village+2 · ธง beetle mineInfo) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:274`
- ⚠ `pilgrimTwo` ขอให้เล่าทั้งสองแบบแล้วถามว่าเขาเชื่อแบบไหน · ทอยพลาด: แพ้/พลาดแต่ไม่มีราคาที่เห็นได้ (ชื่อเสียง/เงิน/ของ/เวลา/Mip — กติกา MECH js/crossroads.js:483) · `js/crossroads.js:699`
- ⚠ `pilgrimTwo` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 3/5 ผล: ฟังฝั่งทาลชอร์ — เทพอยู่รอบตัวเรา (temple+2 · ธง faithView faithHeard) · ฟังฝั่งเหนือ — เทพหลับรอวันตื่น (north+2 · ธง faithView faithHeard) · ขอให้เล่าทั้งสองแบบแล้วถามว่าเขาเชื่อแบบไหน · ทอยผ่าน (temple+1 · `js/crossroads.js:283`
- ⚠ `northPriest` ขอให้เขาท่องบทสวดทั้งหมดให้ฟัง · ทอยพลาด: แพ้/พลาดแต่ไม่มีราคาที่เห็นได้ (ชื่อเสียง/เงิน/ของ/เวลา/Mip — กติกา MECH js/crossroads.js:483) · `js/crossroads.js:700`
- ⚠ `northPriest` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 2/6 ผล: ปล่อยเป็นเรื่องของทหาร (crown+1 garrison+1 · ธง priestChant) · รับฟังคำสารภาพแบบนักบวช (north+2 · ธง priestChant faithHeard) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:292`
- ⚠ `godAnswers` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/4 ผล: ถามผู้ดูแลศาลถึงสิ่งที่ผิดปกติรอบหมู่บ้าน (temple+1 · ธง godAnswer faithSignal mineInfo) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:302`
- ⚠ `manMadeGod` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 2/5 ผล: ชวนทุกคนหยุดภาวนาพร้อมกันแล้วนิ่งสงบ · ทอยผ่าน (village+1 temple+1 · ธง manGod) · ชี้นำความศรัทธาไปช่วยคนเจ็บในค่าย (village+2 temple+1 · ธง manGod infectedHelped) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:311`
- ⚠ `dragonTale` จดเรื่องเล่าไว้และถามรายละเอียด · ทอยพลาด: แพ้/พลาดแต่ไม่มีราคาที่เห็นได้ (ชื่อเสียง/เงิน/ของ/เวลา/Mip — กติกา MECH js/crossroads.js:483) · `js/crossroads.js:702`
- ⚠ `dragonTale` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/5 ผล: จดเรื่องเล่าไว้และถามรายละเอียด · ทอยผ่าน (guild+1 · ธง dragonLore) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:320`
- ⚠ `dragonAsh` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/5 ผล: ส่งข่าวเตือนทหารชายแดนใต้ของทาลชอร์ให้เฝ้าดูภูเขาไฟ (garrison+1 crown+1 · ธง dragonAsh dragonWarned) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:329`
- ⚠ `dragonOmen` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 2/4 ผล: ส่งข่าวเตือนเมืองชายฝั่งทุกแห่ง (village+2 crown+1 · ธง dragonOmen) · ไปเล่าให้ผู้เฝ้าแสงฟังถึงสิ่งที่เห็น (light+2 · ธง dragonOmen) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:338`
- ⚠ `dragonName` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 2/4 ผล: ขอสำเนาจารึกบรรทัดนั้นไว้กับตัว (light+1 · ธง dragonNamed ruinStudy) · ให้ราชสำนักเก็บเป็นความรู้หลวง (+30 💰) (crown+2 เงิน+30 · ธง dragonNamed) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:348`
- ⚠ `dragonWell` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 3/4 ผล: ขอให้เล่าวิธีรับมือของคนสมัยก่อน (light+1 · ธง dragonPlan ruinStudy) · ขอให้เธอไปปากปล่องกับคุณ (light+2 · ธง dragonPlan dragonAlly) · บอกว่าจะไปดูเองก่อน (light+1 · ธง dragonPlan) — ราคาอาจอยู่ในธงเรื่อง อ · `js/crossroads.js:357`
- ⚠ `nolasaVote` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/4 ผล: บอกให้ส่งข่าวถึงหมอที่วิลโลว์ชอร์ (temple+1 · ธง nolasaVote mineInfo) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:377`
- ⚠ `nulasaThaw` มี fallback แต่ไม่มี until → หน้าต่างไม่เคยปิด fallback ไม่มีวันเกิด · `js/crossroads.js:395`
- ⚠ `brookHarvest` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/4 ผล: ชวนคนเฟิร์นเวลมาช่วยแลกเมล็ดพันธุ์ (village+1 · ธง brookWay bond_fernvale) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:413`
- ⚠ `brookBees` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 2/4 ผล: เผารวงที่ดำทิ้ง (−เงินค่าน้ำผึ้ง) (village+1 · ธง beeWay) · เก็บรวงดำไปให้หมอไอรีนดู (temple+1 · ธง beeWay mineInfo infectedHelped) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:422`
- ⚠ `nirtalToll` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/4 ผล: ส่งเรื่องถึงราชสำนักทาลชอร์ให้เจรจา (crown+1 · ธง nirtalWay) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:431`
- ⚠ `mirnulPapers` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/4 ผล: ปล่อยให้ด่านทำตามระเบียบ (garrison+1 · ธง papersWay) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:458`
- ⚠ `texiaLetter` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/4 ผล: แนะให้ชุมชนส่งเสบียงแทนคน (crown+1 · ธง texiaWay) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:467`
- ⚠ `gravenCart` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/4 ผล: ทำเป็นไม่เห็น คุ้มกันต่อ (+25 💰) (merchants+1 เงิน+25 · ธง r1Cart greed) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:489`
- ⚠ `darrenArmor` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/4 ผล: บอกให้เขาเก็บเรื่องนี้ไว้ก่อน (garrison+1 · ธง r2Told) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:516`
- ⚠ `jobWarden` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/4 ผล: ทิ้งยาไว้ให้แล้วไปต่อ (−1 ยาฟื้นฟู) (village+1 · ธง r3Job) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:552`
- ⚠ `northAsk` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 2/4 ผล: ให้เสบียงสองส่วน (north+2 · ธง r6North) · รับปากจะบอกพ่อค้าทางใต้ให้ขึ้นมา (north+1 merchants+1 · ธง r6North) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:597`
- ⚠ `northAsk` มี fallback แต่ไม่มี until → หน้าต่างไม่เคยปิด fallback ไม่มีวันเกิด · `js/crossroads.js:597`
- ⚠ `n9Ask` ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ 1/4 ผล: รับปากจะคัดลอกมาให้ (crown+1 · ธง n9Asked) — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน · `js/crossroads.js:606`

### 2 · มีคนอ่านผล — ✗ 0 · ⚠ 63
- ⚠ `fugitive` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 2/6: พาไปหาผู้เฝ้าแสงที่ธอร์นวอตช์ · ทอยพลาด · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:31`
- ⚠ `callup` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 1/5: ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:40`
- ⚠ `firstSick` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 3/5: กักตัวที่บ้านและเฝ้าดู · ทอยผ่าน · กักตัวที่บ้านและเฝ้าดู · ทอยพลาด · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:49`
- ⚠ `gouge` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 1/5: ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:132`
- ⚠ `boudilList` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 1/4: ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:163`
- ⚠ `sigrid` ผลที่มีคนอ่านแค่บทส่งท้าย (js/endings.js) ระหว่างเล่นไม่มีใครพูดถึง 4/4: "หาทางส่งเสบียงขึ้นไปให้" → js/endings.js:147 · "ช่วยกันหาทางพาพวกเขาลงมาพักที่ราบ" · ทอยผ่าน → js/endings.js:147,js/endings.js:150 · "ช่วยกันหาทางพาพวกเขาลงมาพักที่ราบ" · ทอยพลาด → js/en · `js/crossroads.js:184`
- ⚠ `bram` ผลที่มีคนอ่านแค่บทส่งท้าย (js/endings.js) ระหว่างเล่นไม่มีใครพูดถึง 4/4: ช่วยบรัมหาเขา (2 ชม.) · ชนะ → js/endings.js:147,js/endings.js:150 · ช่วยบรัมหาเขา (2 ชม.) · แพ้ → js/endings.js:147 · "อย่ายุ่งเลย มันไม่ใช่เรื่องเรา" → js/endings.js:147 · แจ้งเรื่องให้ท · `js/crossroads.js:192`
- ⚠ `luna` ผลที่มีคนอ่านแค่บทส่งท้าย (js/endings.js) ระหว่างเล่นไม่มีใครพูดถึง 2/3: "ตีพิมพ์เลย ความรู้ควรเปิด" (รับทุน +30 💰) → js/endings.js:147 · "เก็บไว้ก่อน จนกว่าจะรู้มากกว่านี้" → js/endings.js:147,js/endings.js:150 · `js/crossroads.js:208`
- ⚠ `farmLabor` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 1/5: ขอให้โอเรนต่อรองลดโควตาเกณฑ์กับทหาร · ทอยพลาด · `js/crossroads.js:247`
- ⚠ `leafBeetle` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 2/5: กำจัดด้วงด้วยกำลังก่อนลามไร่ · แพ้ · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:274`
- ⚠ `dragonOmen` ผลที่มีคนอ่านแค่บทส่งท้าย (js/endings.js) ระหว่างเล่นไม่มีใครพูดถึง 4/4: ส่งข่าวเตือนเมืองชายฝั่งทุกแห่ง → js/endings.js:145 · ช่วยซ่อมท่าเรือเตรียมรับ → js/endings.js:145 · ไปเล่าให้ผู้เฝ้าแสงฟังถึงสิ่งที่เห็น → js/endings.js:145 · ไม่ได้ตัดสินใจ (หน้าต่างปิด · `js/crossroads.js:338`
- ⚠ `nolasaVote` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 3/4: แนะให้หยุดคาราวานตะวันออกก่อนหนึ่งสัปดาห์ · รับงานคุ้มกันขบวนที่สาม (+20 💰) · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:377`
- ⚠ `palasaTable` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 4/4: เสนอว่าข้าวพลเรือนไปก่อน ทัพรับทีหลัง · เสนอให้ส่งทัพส่วนหนึ่งเพื่อรักษาสันติภาพกับทาลชอร์ · เสนอให้เก็บข้าวไว้ยุ้งสมาพันธ์เป็นสำรองก่อน · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:386`
- ⚠ `firstRumor` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 4/4: ซื้อของที่เหลือของเขาไว้ (−10 💰) · ถามว่าเห็นอะไรที่ด่านบ้าง · ปล่อยให้เป็นข่าวลือ · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:405`
- ⚠ `texiaLetter` ผลที่มีคนอ่านแค่บทส่งท้าย (js/endings.js) ระหว่างเล่นไม่มีใครพูดถึง 1/4: ไปกับโอลเวนช่วยพูดกับผู้เกณฑ์ → js/endings.js:150 · `js/crossroads.js:467`
- ⚠ `texiaLetter` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 3/4: แนะให้ชุมชนส่งเสบียงแทนคน · บอกโอลเวนว่าเป็นเรื่องที่เราไม่ควรยุ่ง · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:467`
- ⚠ `gravenCart` ผลที่มีคนอ่านแค่บทส่งท้าย (js/endings.js) ระหว่างเล่นไม่มีใครพูดถึง 1/4: ทำเป็นไม่เห็น คุ้มกันต่อ (+25 💰) → js/endings.js:28,js/endings.js:141 · `js/crossroads.js:489`
- ⚠ `gravenCart` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 2/4: ถามเกรเวนตรง ๆ ว่าส่งอะไร · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:489`
- ⚠ `supplyLedger` ผลที่มีคนอ่านแค่บทส่งท้าย (js/endings.js) ระหว่างเล่นไม่มีใครพูดถึง 1/4: เก็บไว้ไปต่อรองกับเกรเวนเอง (+30 💰) → js/endings.js:28,js/endings.js:141 · `js/crossroads.js:498`
- ⚠ `supplyLedger` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 3/4: บอกเลขหน้าที่จำได้ทั้งหมด · บอกว่าจำไม่ได้แล้ว · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:498`
- ⚠ `gusOrders` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 4/4: ช่วยกัสตีงานของชาวบ้านหนึ่งวัน (+10 💰) · แนะให้กัสรับงานทหารแค่ครึ่งเดียว · ขอดูวิธีผสมแร่ในเกราะ · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:507`
- ⚠ `darrenArmor` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 4/4: รับปากว่าจะบอกกัสที่เฟิร์นเวล · บอกให้เขาเก็บเรื่องนี้ไว้ก่อน · ขอให้เขาจดชื่อคนที่มีอาการไว้ · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:516`
- ⚠ `jobWatch` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 4/4: ยืนเวรจนรุ่งสาง · ขอโทษ วันนี้ไม่ว่าง · ยืนเวรแล้วสอนคนงานถือโล่ · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:525`
- ⚠ `jobHunt` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 4/4: ตามรอยไปด้วยกัน · แยกกันตาม แล้วเทียบรอยตอนค่ำ · บอกเรนัลด์ให้ปิดทางป่าหลังค่ายไว้ก่อน · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:534`
- ⚠ `jobMagus` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 3/4: บอกว่ามีงานต้องรีบไป · เสนอให้วัดตอนดึกที่ไม่มีคนเดินผ่าน · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:543`
- ⚠ `jobWarden` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 3/4: ทิ้งยาไว้ให้แล้วไปต่อ (−1 ยาฟื้นฟู) · พาคนที่เดินไหวไปช่วยงานในหมู่บ้าน · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:552`
- ⚠ `jobEye` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 4/4: ลักลอบส่งผ่านด่าน · ยื่นให้ด่านตรวจตามระเบียบ · แอบเปิดอ่านก่อนว่าเขียนอะไร · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:561`
- ⚠ `lightNews` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 3/4: วาดที่เห็นมาทั้งหมดให้ · บอกว่าไม่ได้สังเกต · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:570`
- ⚠ `shadowTrail` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 4/4: ไปตามรอยกับลอร์ริก · ให้คนของค่ายไปด้วยแทน · บอกให้รอจนมีคนมากกว่านี้ · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:579`
- ⚠ `rangersMeet` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 4/4: ยืนข้างเมียร์ริส · ยืนข้างลอร์ริก · ขอให้ทั้งคู่นั่งลงคุยกันก่อน · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:588`
- ⚠ `northAsk` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 3/4: ให้เสบียงสองส่วน · รับปากจะบอกพ่อค้าทางใต้ให้ขึ้นมา · ซื้อเกลือกับเชือกในเมืองให้ (−20 💰) · `js/crossroads.js:597`
- ⚠ `n9Ask` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 2/4: บอกว่ายังไม่ว่าง · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:606`
- ⚠ `n9Mine` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 4/4: ล้างเขม่าแล้วทาบลาย · ทาบทั้งที่มีเขม่า (เร็วกว่า) · ให้คนงานช่วยยกหิน (−3 💰 ค่าน้ำใจ) · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:615`
- ⚠ `n9Shrine` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 3/4: ทาบลายอย่างระวัง (ถวาย 5 💰) · กลับมาทาบตอนกลางคืนโดยไม่บอก · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:624`
- ⚠ `n9Swamp` ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) 4/4: ลุยน้ำลงไปทาบลาย · จ้างคนเรือพายเข้าไปใกล้ (−8 💰) · รอน้ำลดรอบหน้า (เสียหนึ่งวัน) · ไม่ได้ตัดสินใจ (หน้าต่างปิด) · `js/crossroads.js:633`
- ⚠ `corvinInvite` ธง corvinTrick ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:71`
- ⚠ `corvinInvite` ธง corvinSuspect ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:674`
- ⚠ `languageLeaf` ธง studyHalf ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:128`
- ⚠ `leafBeetle` ธง beetle ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:278`
- ⚠ `pilgrimTwo` ธง faithHint ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:289`
- ⚠ `dragonTale` ธง dragonMap ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:325`
- ⚠ `dragonAsh` ธง dragonWarned ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:335`
- ⚠ `nulasaThaw` ธง warInfo ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:400`
- ⚠ `firstRumor` ธง warInfo ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:400`
- ⚠ `firstRumor` ธง rumorWay ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:408`
- ⚠ `texiaLetter` ธง texiaWay ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:471`
- ⚠ `gravenCart` ธง r1Cart ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:493`
- ⚠ `supplyLedger` ธง r6Supply ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:502`
- ⚠ `gusOrders` ธง r2Gus ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:511`
- ⚠ `darrenArmor` ธง r2Told ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:520`
- ⚠ `jobWatch` ธง r3Job ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:529`
- ⚠ `jobHunt` ธง r3Job ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:529`
- ⚠ `jobMagus` ธง r3Job ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:529`
- ⚠ `jobWarden` ธง r3Job ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:529`
- ⚠ `jobEye` ธง r3Job ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:529`
- ⚠ `lightNews` ธง r6Light ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:574`
- ⚠ `shadowTrail` ธง r6Shadow ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:583`
- ⚠ `rangersMeet` ธง rangersWay ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:592`
- ⚠ `northAsk` ธง r6North ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:601`
- ⚠ `n9Mine` ธง n9Copies ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:619`
- ⚠ `n9Shrine` ธง n9Copies ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:619`
- ⚠ `n9Swamp` ธง n9Copies ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:619`
- ⚠ `n9Mine` ธง n9Smudge ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย · `js/crossroads.js:620`

### 3 · ผู้พูดมีบทตาม — ✗ 0 · ⚠ 36
- ⚠ `firstSick` หมอหญิงไอรีน (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 2/5 ผล: กักตัวที่บ้านและเฝ้าดู · ทอยผ่าน [C] · กักตัวที่บ้านและเฝ้าดู · ทอยพลาด [C] — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr('firstSick', n) ของผลนี้ · `js/story-cast.js:81`
- ⚠ `corvinInvite` นายพลคอร์วิน แธเรล (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 1/5 ผล: ไม่ได้ตัดสินใจ (หน้าต่างปิด) [C] — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr('corvinInvite', n) ของผลนี้ · `js/story-cast.js:81`
- ⚠ `convoy` พี่น้องเฮลกา (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 1/5 ผล: ไม่ได้ตัดสินใจ (หน้าต่างปิด) [C] — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr('convoy', n) ของผลนี้ · `js/story-cast.js:81`
- ⚠ `scent` ลอร์ริก (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 2/6 ผล: อ่านรอยเท้าที่ตามเขามาเอง [C] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [C] — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr('scent', n) ของผลนี้ · `js/story-cast.js:81`
- ⚠ `gouge` วิก (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 1/5 ผล: ไม่ได้ตัดสินใจ (หน้าต่างปิด) [C] — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr('gouge', n) ของผลนี้ · `js/story-cast.js:81`
- ⚠ `knightWatch` เซอร์ดาร์เรน (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 3/5 ผล: ไม่ยุ่ง — แค่ช่วยเรียกคนมาแบก [C] · คุยกับอัศวินแบบคนอาชีพเดียวกัน [C] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [C] — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr('knightWatch', n) ของผลนี้ · `js/story-cast.js:81`
- ⚠ `prisonerLedger` พี่น้องเฮลกา (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 3/4 ผล: คัดเลขรายการและวันที่ไว้ [C] · ปิดสมุดและเดินผ่านไป [C] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [C] — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr('prisonerLedger', n) ของผลนี้ · `js/story-cast.js:81`
- ⚠ `lightPass` เมียร์ริส (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 1/5 ผล: ไม่ได้ตัดสินใจ (หน้าต่างปิด) [C] — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr('lightPass', n) ของผลนี้ · `js/story-cast.js:81`
- ⚠ `sigrid` ซิกริด (ระดับ 2 คนมีชื่อ) ไม่มีบทตามผลของตัวเอง 4/4 ผล: "หาทางส่งเสบียงขึ้นไปให้" [B] · "ช่วยกันหาทางพาพวกเขาลงมาพักที่ราบ" · ทอยผ่าน [B] · "ช่วยกันหาทางพาพวกเขาลงมาพักที่ราบ" · ทอยพลาด [B] · "บอกตรง ๆ ว่าตอนนี้เรายังช่วยไม่ได้" [B] — ชาวเฟิร์นเวล/ผู้มาเยือน:  · `js/story-cast.js:81`
- ⚠ `bram` บรัม (ระดับ 2 คนมีชื่อ) ไม่มีบทตามผลของตัวเอง 4/4 ผล: ช่วยบรัมหาเขา (2 ชม.) · ชนะ [B] · ช่วยบรัมหาเขา (2 ชม.) · แพ้ [B] · "อย่ายุ่งเลย มันไม่ใช่เรื่องเรา" [B] · แจ้งเรื่องให้ทหารอย่างมีเงื่อนไข [B] — ชาวเฟิร์นเวล/ผู้มาเยือน: VillageMind ไม่อ่านธง cr_ (js/villa · `js/story-cast.js:81`
- ⚠ `kier` เคียร์ (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 4/4 ผล: "ถ้าเจ้าอยากไป ข้าสนับสนุน" [B] · "เจ้าเป็นเพื่อนข้า ไม่ใช่อัศวินของใคร" [B] · "ไปดูเหมืองก่อน แล้วค่อยตัดสิน" · ชนะ [B] · "ไปดูเหมืองก่อน แล้วค่อยตัดสิน" · แพ้ [B] — ชาวเฟิร์นเวล/ผู้มาเยือน: VillageMind ไ · `js/story-cast.js:81`
- ⚠ `luna` ลูน่า (ระดับ 2 คนมีชื่อ) ไม่มีบทตามผลของตัวเอง 3/3 ผล: "ตีพิมพ์เลย ความรู้ควรเปิด" (รับทุน +30 💰) [B] · "เก็บไว้ก่อน จนกว่าจะรู้มากกว่านี้" [B] · "แบ่งปันเฉพาะคนที่ไว้ใจได้" [B] — ชาวเฟิร์นเวล/ผู้มาเยือน: VillageMind ไม่อ่านธง cr_ (js/village-mind.js:188) ได้ · `js/story-cast.js:81`
- ⚠ `armySupply` เกรเวน (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 5/5 ผล: เซ็นสัญญาส่งเสบียงกองทัพ (+40 💰) [B] · แบ่งเสบียงให้ผู้อพยพแทน (−20 💰) [B] · ขนข้ามแนวรบขายตลาดมืด · ทอยผ่าน [B] · ขนข้ามแนวรบขายตลาดมืด · ทอยพลาด [B] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [B] — ชาวเฟิร์นเวล/ผู · `js/story-cast.js:81`
- ⚠ `caravanEscort` เกรเวน (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 6/6 ผล: คุ้มกันเกวียนยาไปเอง · ชนะ [B] · คุ้มกันเกวียนยาไปเอง · แพ้ [B] · จ้างทหารรับจ้างช่วยคุ้มกัน (−30 💰) [B] · พาไปทางอ้อม ด้วยใบผ่านทางพลเรือน · ทอยผ่าน [B] · พาไปทางอ้อม ด้วยใบผ่านทางพลเรือน · ทอยพลาด [B] · · `js/story-cast.js:81`
- ⚠ `gravenWar` เกรเวน (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 4/4 ผล: แข่งซื้อตัดหน้า แล้วขายคืนตลาดราคาเดิม (−40 💰) [B] · ร่วมหุ้นกับเกรเวน (+50 💰) [B] · แจ้งผู้ตรวจการเสบียงให้ตรวจโกดัง [B] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [B] — ชาวเฟิร์นเวล/ผู้มาเยือน: VillageMind ไม่อ่าน · `js/story-cast.js:81`
- ⚠ `farmLabor` ผู้ใหญ่บ้านโอเรน (ระดับ 2 คนมีชื่อ) ไม่มีบทตามผลของตัวเอง 5/5 ผล: ลงไร่ช่วยเก็บเกี่ยวสามวัน [B] · จ้างคนงานจากบรู๊คเมียร์ (−30 💰) [B] · ขอให้โอเรนต่อรองลดโควตาเกณฑ์กับทหาร · ทอยผ่าน [B] · ขอให้โอเรนต่อรองลดโควตาเกณฑ์กับทหาร · ทอยพลาด [B] · ไม่ได้ตัดสินใจ (หน้ · `js/story-cast.js:81`
- ⚠ `refugeeShelter` ผู้ใหญ่บ้านโอเรน (ระดับ 2 คนมีชื่อ) ไม่มีบทตามผลของตัวเอง 4/4 ผล: สร้างเพิงพักที่ลานนวดข้าว [B] · ส่งต่อไปเรือนพยาบาลที่วิลโลว์ชอร์ (−15 💰) [B] · ให้พักตามบ้านชาวบ้านคืนนี้ [B] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [B] — ชาวเฟิร์นเวล/ผู้มาเยือน: VillageMind ไม่อ่านธ · `js/story-cast.js:81`
- ⚠ `granaryAsk` นายพลคอร์วิน แธเรล (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 5/5 ผล: ให้กองทัพตามที่ขอ [C] · ซ่อนส่วนหนึ่งไว้ใต้ลานนวดข้าว · ทอยผ่าน [C] · ซ่อนส่วนหนึ่งไว้ใต้ลานนวดข้าว · ทอยพลาด [C] · ขอแบ่งครึ่งตามข้อเสนอของโอเรน [C] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [C] — StoryC · `js/story-cast.js:81`
- ⚠ `leafBeetle` ผู้ใหญ่บ้านโอเรน (ระดับ 2 คนมีชื่อ) ไม่มีบทตามผลของตัวเอง 5/5 ผล: กำจัดด้วงด้วยกำลังก่อนลามไร่ · ชนะ [B] · กำจัดด้วงด้วยกำลังก่อนลามไร่ · แพ้ [B] · ใช้สมุนไพรลดอาการใบ [B] · จดลงสมุดสัตว์แล้วปล่อยตามธรรมชาติ [B] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [B] — ชาวเฟิร์นเว · `js/story-cast.js:81`
- ⚠ `pilgrimTwo` ฮิวโก้ (ระดับ 2 คนมีชื่อ) ไม่มีบทตามผลของตัวเอง 5/5 ผล: ฟังฝั่งทาลชอร์ — เทพอยู่รอบตัวเรา [B] · ฟังฝั่งเหนือ — เทพหลับรอวันตื่น [B] · ขอให้เล่าทั้งสองแบบแล้วถามว่าเขาเชื่อแบบไหน · ทอยผ่าน [B] · ขอให้เล่าทั้งสองแบบแล้วถามว่าเขาเชื่อแบบไหน · ทอยพลาด [B] · ไม่ได้ · `js/story-cast.js:81`
- ⚠ `northPriest` พี่น้องเฮลกา (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 6/6 ผล: ขอให้เขาท่องบทสวดทั้งหมดให้ฟัง · ทอยผ่าน [C] · ขอให้เขาท่องบทสวดทั้งหมดให้ฟัง · ทอยพลาด [C] · ขอให้ผู้คุมผ่อนโซ่และให้น้ำ [C] · ปล่อยเป็นเรื่องของทหาร [C] · รับฟังคำสารภาพแบบนักบวช [C] · ไม่ได้ตัดสิน · `js/story-cast.js:81`
- ⚠ `godAnswers` ฮิวโก้ (ระดับ 2 คนมีชื่อ) ไม่มีบทตามผลของตัวเอง 4/4 ผล: นั่งฟังตลอดคืนใต้จันทร์ม่วง [B] · ถามผู้ดูแลศาลถึงสิ่งที่ผิดปกติรอบหมู่บ้าน [B] · วางของบูชาเล็ก ๆ (−10 💰) [B] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [B] — ชาวเฟิร์นเวล/ผู้มาเยือน: VillageMind ไม่อ่านธง cr_ (js/ · `js/story-cast.js:81`
- ⚠ `manMadeGod` พี่น้องเฮลกา (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 4/5 ผล: ปล่อยให้ความศรัทธาเติบโต [C] · ชวนทุกคนหยุดภาวนาพร้อมกันแล้วนิ่งสงบ · ทอยผ่าน [C] · ชวนทุกคนหยุดภาวนาพร้อมกันแล้วนิ่งสงบ · ทอยพลาด [C] · ชี้นำความศรัทธาไปช่วยคนเจ็บในค่าย [C] — StoryCast.REACT (js/st · `js/story-cast.js:81`
- ⚠ `dragonWell` เมียร์ริส (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 4/4 ผล: ขอให้เล่าวิธีรับมือของคนสมัยก่อน [C] · ขอให้เธอไปปากปล่องกับคุณ [C] · บอกว่าจะไปดูเองก่อน [C] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [C] — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr('dragonWell', n) ข · `js/story-cast.js:81`
- ⚠ `nirtalToll` เกรเวน (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 4/4 ผล: ร่วมจ่ายค่าผ่านให้เรือยาลำแรกออก (−20 💰) [B] · ขนทางบกกับคาราวานโนลูทแทน (ช้ากว่า) [B] · ส่งเรื่องถึงราชสำนักทาลชอร์ให้เจรจา [B] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [B] — ชาวเฟิร์นเวล/ผู้มาเยือน: VillageMind ไ · `js/story-cast.js:81`
- ⚠ `texiaLetter` โอลเวน (ระดับ 2 คนมีชื่อ) ไม่มีบทตามผลของตัวเอง 4/4 ผล: ไปกับโอลเวนช่วยพูดกับผู้เกณฑ์ [B] · แนะให้ชุมชนส่งเสบียงแทนคน [B] · บอกโอลเวนว่าเป็นเรื่องที่เราไม่ควรยุ่ง [B] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [B] — ชาวเฟิร์นเวล/ผู้มาเยือน: VillageMind ไม่อ่านธง cr_ (js/v · `js/story-cast.js:81`
- ⚠ `gravenPartner` เกรเวน (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 4/4 ผล: ร่วมหุ้นกับเกรเวน (+20 💰) [B] · ปฏิเสธ ขอทำงานเป็นครั้ง ๆ [B] · ขอดูบัญชีก่อนตัดสินใจ [B] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [B] — ชาวเฟิร์นเวล/ผู้มาเยือน: VillageMind ไม่อ่านธง cr_ (js/village-mind.js:188) ไ · `js/story-cast.js:81`
- ⚠ `gravenCart` เกรเวน (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 4/4 ผล: ทำเป็นไม่เห็น คุ้มกันต่อ (+25 💰) [B] · ถามเกรเวนตรง ๆ ว่าส่งอะไร [B] · แจ้งสมาคมพ่อค้าที่ท่าเรือ [B] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [B] — ชาวเฟิร์นเวล/ผู้มาเยือน: VillageMind ไม่อ่านธง cr_ (js/village-min · `js/story-cast.js:81`
- ⚠ `gusOrders` กัส (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 4/4 ผล: ช่วยกัสตีงานของชาวบ้านหนึ่งวัน (+10 💰) [B] · แนะให้กัสรับงานทหารแค่ครึ่งเดียว [B] · ขอดูวิธีผสมแร่ในเกราะ [B] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [B] — ชาวเฟิร์นเวล/ผู้มาเยือน: VillageMind ไม่อ่านธง cr_ (js/villa · `js/story-cast.js:81`
- ⚠ `darrenArmor` เซอร์ดาร์เรน (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 3/4 ผล: รับปากว่าจะบอกกัสที่เฟิร์นเวล [C] · บอกให้เขาเก็บเรื่องนี้ไว้ก่อน [C] · ขอให้เขาจดชื่อคนที่มีอาการไว้ [C] — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr('darrenArmor', n) ของผลนี้ · `js/story-cast.js:81`
- ⚠ `jobWatch` เซอร์ดาร์เรน (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 4/4 ผล: ยืนเวรจนรุ่งสาง [C] · ขอโทษ วันนี้ไม่ว่าง [C] · ยืนเวรแล้วสอนคนงานถือโล่ [C] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [C] — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr('jobWatch', n) ของผลนี้ · `js/story-cast.js:81`
- ⚠ `jobHunt` ลอร์ริก (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 3/4 ผล: ตามรอยไปด้วยกัน [C] · แยกกันตาม แล้วเทียบรอยตอนค่ำ [C] · บอกเรนัลด์ให้ปิดทางป่าหลังค่ายไว้ก่อน [C] — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr('jobHunt', n) ของผลนี้ · `js/story-cast.js:81`
- ⚠ `jobWarden` หมอหญิงไอรีน (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 3/4 ผล: อยู่ช่วยจนค่ำ [C] · ทิ้งยาไว้ให้แล้วไปต่อ (−1 ยาฟื้นฟู) [C] · พาคนที่เดินไหวไปช่วยงานในหมู่บ้าน [C] — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr('jobWarden', n) ของผลนี้ · `js/story-cast.js:81`
- ⚠ `lightNews` เมียร์ริส (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 4/4 ผล: วาดที่เห็นมาทั้งหมดให้ [C] · ขอแลกกับสิ่งที่พวกเธอรู้ [C] · บอกว่าไม่ได้สังเกต [C] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [C] — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr('lightNews', n) ของผลนี้ · `js/story-cast.js:81`
- ⚠ `shadowTrail` ลอร์ริก (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 4/4 ผล: ไปตามรอยกับลอร์ริก [C] · ให้คนของค่ายไปด้วยแทน [C] · บอกให้รอจนมีคนมากกว่านี้ [C] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [C] — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr('shadowTrail', n) ของผลนี้ · `js/story-cast.js:81`
- ⚠ `rangersMeet` เมียร์ริส (ระดับ 1 ตัวหลัก) ไม่มีบทตามผลของตัวเอง 4/4 ผล: ยืนข้างเมียร์ริส [C] · ยืนข้างลอร์ริก [C] · ขอให้ทั้งคู่นั่งลงคุยกันก่อน [C] · ไม่ได้ตัดสินใจ (หน้าต่างปิด) [C] — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr('rangersMeet', n) ของผลนี้ · `js/story-cast.js:81`

### 4 · ผู้พูดอยู่จริง — ✗ 0 · ⚠ 15
- ⚠ `callup` หน้า นายพลคอร์วิน แธเรล (บ้าน นครหลวงชอราซา) ขึ้นที่ หมู่บ้านวิลโลว์ชอร์, ด่านเมียร์นูล แต่ฉาก/cast ไม่ได้เอ่ยชื่อ — อยู่ที่นั่นจริงไหม · `js/crossroads.js:40`
- ⚠ `callup` who = นายพลคอร์วิน แธเรล แต่ cast = "หนุ่มชาวบ้านที่ได้รับใบเรียกพล" และข้อความไม่เอ่ยชื่อ — หน้าที่ขึ้นไม่ใช่คนในฉาก (แบบ fugitive v98.1253) · `js/crossroads.js:40`
- ⚠ `firstSick` หน้า หมอหญิงไอรีน (บ้าน หมู่บ้านวิลโลว์ชอร์) ขึ้นที่ หมู่บ้านดีปแคร์น, ธอร์นวอตช์ แต่ฉาก/cast ไม่ได้เอ่ยชื่อ — อยู่ที่นั่นจริงไหม · `js/crossroads.js:49`
- ⚠ `firstSick` who = หมอหญิงไอรีน แต่ cast = "ชาวบ้านที่มีอาการรอยทมิฬ" และข้อความไม่เอ่ยชื่อ — หน้าที่ขึ้นไม่ใช่คนในฉาก (แบบ fugitive v98.1253) · `js/crossroads.js:49`
- ⚠ `armor` who = นายพลคอร์วิน แธเรล แต่ cast = "ทหารฝ่ายเสบียง" และข้อความไม่เอ่ยชื่อ — หน้าที่ขึ้นไม่ใช่คนในฉาก (แบบ fugitive v98.1253) · `js/crossroads.js:104`
- ⚠ `sickRefugee` หน้า หมอหญิงไอรีน (บ้าน หมู่บ้านวิลโลว์ชอร์) ขึ้นที่ ด่านเมียร์นูล แต่ฉาก/cast ไม่ได้เอ่ยชื่อ — อยู่ที่นั่นจริงไหม · `js/crossroads.js:113`
- ⚠ `sickRefugee` who = หมอหญิงไอรีน แต่ cast = "อิงริด (ผู้อพยพ)" (คนอื่นในทะเบียน: ingrid) และข้อความไม่เอ่ยชื่อ — หน้าที่ขึ้นไม่ใช่คนในฉาก (แบบ fugitive v98.1253) · `js/crossroads.js:113`
- ⚠ `gouge` หน้า วิก (บ้าน ท่าเรือฟาลเฟรน) ขึ้นที่ หมู่บ้านเฟิร์นเวล, หมู่บ้านบรู๊คเมียร์, ด่านเมียร์นูล, นครหลวงชอราซา, หมู่บ้านวิลโลว์ชอร์, หมู่บ้านดีปแคร์น, ธอร์นวอตช์, หมู่บ้านไวน์ฮอลโลว์, นครเนียราซา, นครโนลาซา, นครฟาลาซา, นครนูลาซา แต่ฉาก/cast ไม่ได้เอ่ยชื่อ — อยู่ท · `js/crossroads.js:132`
- ⚠ `gouge` who = วิก แต่ cast = "พ่อค้าคนหนึ่ง" และข้อความไม่เอ่ยชื่อ — หน้าที่ขึ้นไม่ใช่คนในฉาก (แบบ fugitive v98.1253) · `js/crossroads.js:132`
- ⚠ `granaryAsk` หน้า นายพลคอร์วิน แธเรล (บ้าน นครหลวงชอราซา) ขึ้นที่ หมู่บ้านเฟิร์นเวล แต่ฉาก/cast ไม่ได้เอ่ยชื่อ — อยู่ที่นั่นจริงไหม · `js/crossroads.js:265`
- ⚠ `granaryAsk` who = นายพลคอร์วิน แธเรล แต่ cast = "ทหารฝ่ายเสบียง" และข้อความไม่เอ่ยชื่อ — หน้าที่ขึ้นไม่ใช่คนในฉาก (แบบ fugitive v98.1253) · `js/crossroads.js:265`
- ⚠ `leafBeetle` who = ผู้ใหญ่บ้านโอเรน แต่ cast = "ชาวไร่ที่เฟิร์นเวล" และข้อความไม่เอ่ยชื่อ — หน้าที่ขึ้นไม่ใช่คนในฉาก (แบบ fugitive v98.1253) · `js/crossroads.js:274`
- ⚠ `northPriest` หน้า พี่น้องเฮลกา (บ้าน ด่านเมียร์นูล) ขึ้นที่ หมู่บ้านดีปแคร์น แต่ฉาก/cast ไม่ได้เอ่ยชื่อ — อยู่ที่นั่นจริงไหม · `js/crossroads.js:292`
- ⚠ `northPriest` who = พี่น้องเฮลกา แต่ cast = "นักบวชนิกายรอรุ่งอรุณที่ถูกคุมตัว" และข้อความไม่เอ่ยชื่อ — หน้าที่ขึ้นไม่ใช่คนในฉาก (แบบ fugitive v98.1253) · `js/crossroads.js:292`
- ⚠ `jobWarden` who = หมอหญิงไอรีน แต่ cast = "หมอไอรีน" และข้อความไม่เอ่ยชื่อ — หน้าที่ขึ้นไม่ใช่คนในฉาก (แบบ fugitive v98.1253) · `js/crossroads.js:552`

### 5 · เมืองเข้าได้ — ✗ 0 · ⚠ 1
- ⚠ `gouge` ไม่มี towns → ขึ้นได้ทุกเมือง (Crossroads.eligible: !e.towns) — ตั้งใจหรือไม่ · ฉากผูกกับ who วิก · `js/crossroads.js:132`

### 6 · พี่ชาย/พี่สาว — ไม่พบ

### 7 · ไม่พูดล่วงหน้า — ✗ 0 · ⚠ 4
- ⚠ `moonRite` อยู่เฝ้า Mip · ชนะ: ผ่านตัวกรองความรู้ไม่ได้ที่ช่วง wake (ประตู blight = ติดเชื้อ ≥1 · เมืองของฉาก northgate 0 thornwatch 0) "คืนจันทร์ม่วง สัตว์ทมิฬดมกลิ่น Mip เข้ามาในแสงเทียนหลายทาง — Mip ขดอยู" — ฉากนี้สู้กับสัตว์พวกนี้เอง: ผู้สร้างตัดสินว่าฉากเป็นที่แนะนำ · `js/crossroads.js:84`
- ⚠ `moonRite` อยู่เฝ้า Mip · ชนะ: ผ่านตัวกรองความรู้ไม่ได้ที่ช่วง wake (ประตู blight = ติดเชื้อ ≥1 · เมืองของฉาก northgate 0 thornwatch 0) "คุณยืนคุ้ม Mip จนรุ่งเช้า สัตว์ทมิฬตัวสุดท้ายล้มลงข้างเทียน — ขนของ Mi" — ฉากนี้สู้กับสัตว์พวกนี้เอง: ผู้สร้างตัดสินว่าฉากเป็นที่แนะนำ · `js/crossroads.js:84`
- ⚠ `moonRite` อยู่เฝ้า Mip · แพ้: ผ่านตัวกรองความรู้ไม่ได้ที่ช่วง wake (ประตู blight = ติดเชื้อ ≥1 · เมืองของฉาก northgate 0 thornwatch 0) "คืนจันทร์ม่วง สัตว์ทมิฬดมกลิ่น Mip เข้ามาในแสงเทียนหลายทาง — Mip ขดอยู" — ฉากนี้สู้กับสัตว์พวกนี้เอง: ผู้สร้างตัดสินว่าฉากเป็นที่แนะนำ · `js/crossroads.js:84`
- ⚠ `dragonName` ถามว่ามันเกี่ยวกับตะกอนในเหมืองหรือเปล่า: คำ "ตะกอนความทุกข์" = ancient (คำนิยามของกากวิญญาณโบราณ) (เปิดที่ช่วง mine) แต่ฉากเกิดได้ตั้งแต่ chase — ตัวกรองความรู้ไม่จับคำนี้ · docs/lore/MAIN-STORY-CANON.md:17 (A4) · GATES ancient js/village-lines.js:497 · `js/crossroads.js:348`

### 8 · ไม่ตาย·วันละ 1 — ✗ 0 · ⚠ 1
- ⚠ `jobMagus` เสนอให้วัดตอนดึกที่ไม่มีคนเดินผ่าน: คำเรื่องตาย/จากไป "ตีสอง หอคอยเงียบจนได้ยินเสียงเทียนไหม้ เข็มนิ่งสนิท ซีลัสจดลงสมุดว่า "คน" แล้วขี" — อ่านว่าไม่ขัดกติกา "ไม่มีใครตาย ไม่ทิ้งทีมถาวร" · `js/crossroads.js:543`

### 9 · ระดับ cast — ✗ 0 · ⚠ 13
- ⚠ `languageLeaf` คนมีชื่อ lakenhold.odette (ระดับ 2 คนมีชื่อ) เป็นแค่ cast ไม่มี who → ไม่มีหน้า ไม่มีบทตามผลของตัวเอง · `js/crossroads.js:122`
- ⚠ `boudilList` คนมีชื่อ deepcairn.bodil (ระดับ 2 คนมีชื่อ) เป็นแค่ cast ไม่มี who → ไม่มีหน้า ไม่มีบทตามผลของตัวเอง · `js/crossroads.js:163`
- ⚠ `dragonName` คนมีชื่อ lakenhold.odette (ระดับ 2 คนมีชื่อ) เป็นแค่ cast ไม่มี who → ไม่มีหน้า ไม่มีบทตามผลของตัวเอง · `js/crossroads.js:348`
- ⚠ `nirasaLedger` คนมีชื่อ nirasa.selda (ระดับ 2 คนมีชื่อ) เป็นแค่ cast ไม่มี who → ไม่มีหน้า ไม่มีบทตามผลของตัวเอง · `js/crossroads.js:368`
- ⚠ `nolasaVote` คนมีชื่อ nolasa.damien (ระดับ 2 คนมีชื่อ) เป็นแค่ cast ไม่มี who → ไม่มีหน้า ไม่มีบทตามผลของตัวเอง · `js/crossroads.js:377`
- ⚠ `palasaTable` คนมีชื่อ palasa.edrin (ระดับ 2 คนมีชื่อ) เป็นแค่ cast ไม่มี who → ไม่มีหน้า ไม่มีบทตามผลของตัวเอง · `js/crossroads.js:386`
- ⚠ `brookHarvest` คนมีชื่อ brookmere.anna (ระดับ 2 คนมีชื่อ) เป็นแค่ cast ไม่มี who → ไม่มีหน้า ไม่มีบทตามผลของตัวเอง · `js/crossroads.js:413`
- ⚠ `brookBees` คนมีชื่อ brookmere.odric (ระดับ 2 คนมีชื่อ) เป็นแค่ cast ไม่มี who → ไม่มีหน้า ไม่มีบทตามผลของตัวเอง · `js/crossroads.js:422`
- ⚠ `mirnulPapers` คนมีชื่อ northgate.rowland (ระดับ 2 คนมีชื่อ) เป็นแค่ cast ไม่มี who → ไม่มีหน้า ไม่มีบทตามผลของตัวเอง · `js/crossroads.js:458`
- ⚠ `jobMagus` คนมีชื่อ lakenhold.silas (ระดับ 2 คนมีชื่อ) เป็นแค่ cast ไม่มี who → ไม่มีหน้า ไม่มีบทตามผลของตัวเอง · `js/crossroads.js:543`
- ⚠ `northAsk` คนมีชื่อ nulasa.signe (ระดับ 2 คนมีชื่อ) เป็นแค่ cast ไม่มี who → ไม่มีหน้า ไม่มีบทตามผลของตัวเอง · `js/crossroads.js:597`
- ⚠ `n9Ask` คนมีชื่อ lakenhold.odette (ระดับ 2 คนมีชื่อ) เป็นแค่ cast ไม่มี who → ไม่มีหน้า ไม่มีบทตามผลของตัวเอง · `js/crossroads.js:606`
- ⚠ `n9Shrine` คนมีชื่อ vinehollow.benedict (ระดับ 2 คนมีชื่อ) เป็นแค่ cast ไม่มี who → ไม่มีหน้า ไม่มีบทตามผลของตัวเอง · `js/crossroads.js:624`

## เสียงทีม (Crossroads.voices) · ตัวเอกชาย / ตัวเอกหญิง
พี่/น้องเลือกตามนิสัย (sibSister = น้องสาวของตัวเอกชาย · sibBrother = พี่ชายของตัวเอกหญิง) · ข้อความตัวอย่างวันที่ 5

| ทางแยก | ตัวเอกชาย (น้องสาวพูด) | ตัวเอกหญิง (พี่ชายพูด) |
|---|---|---|
| `fugitive` | น้องสาว → 3: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “พาไปหาผู้เฝ้าแสงที่ธอร์นวอตช์” | พี่ชาย → 1: ไม่ต้องห่วงข้า เลือก “ซ่อนเขาไว้ที่โรงเตี๊ยม” ได้เลย |
| `callup` | น้องสาว → 2: ข้าว่า “จ่ายค่าไถ่แทน” ดีกว่านะ พี่เอรา — คนอื่นจะได้ไม่เดือดร้อน | พี่ชาย → 3: “ให้เขาหลบไปก่อน” เลย ง่ายดี ข้าไปด้วย |
| `firstSick` | น้องสาว → 1: เลือก “กักตัวที่บ้านและเฝ้าดู” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 1: ข้าว่า “กักตัวที่บ้านและเฝ้าดู” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `mayaBroker` | น้องสาว → 2: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “เก็บไว้ให้ Mip” | พี่ชาย → 3: ไม่ต้องห่วงข้า เลือก “ขายให้ผู้ซื้อลึกลับ” ได้เลย |
| `corvinInvite` | น้องสาว → 1: เลือก “ปฏิเสธตรง ๆ” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 2: ข้าว่า “ตบตา — รับปากไว้ก่อน” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `convoy` | น้องสาว → 1: ข้าว่า “ปล่อยผ่านเงียบ ๆ” ดีกว่านะ พี่เอรา — คนอื่นจะได้ไม่เดือดร้อน | พี่ชาย → 2: “ตามขบวนไปดูเหมือง” เลย ง่ายดี ข้าไปด้วย |
| `moonRite` | น้องสาว → 1: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “ไปร่วมพิธี” | พี่ชาย → 2: ไม่ต้องห่วงข้า เลือก “อยู่เฝ้า Mip” ได้เลย |
| `scent` | น้องสาว → 2: เลือก “บอกว่าไม่ขาย” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 2: ข้าว่า “บอกว่าไม่ขาย” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `armor` | น้องสาว → 3: เลือก “ปฏิเสธออร์เดอร์” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 3: ข้าว่า “ปฏิเสธออร์เดอร์” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `sickRefugee` | น้องสาว → 1: เลือก “ช่วยพยุงไปเรือนพยาบาล” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 1: ข้าว่า “ช่วยพยุงไปเรือนพยาบาล” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `languageLeaf` | น้องสาว → 2: เลือก “เก็บไว้ที่สำนักชายป่า” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 3: ข้าว่า “บอกแค่ครึ่งเดียว” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `gouge` | น้องสาว → 2: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “ขายราคาเดิม” | พี่ชาย → 3: ไม่ต้องห่วงข้า เลือก “เปิดโปงในที่ประชุมตลาด” ได้เลย |
| `knightWatch` | น้องสาว → 1: เลือก “พยุงไปเรือนพยาบาลที่วิลโลว์ชอร์” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 1: ข้าว่า “พยุงไปเรือนพยาบาลที่วิลโลว์ชอร์” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `prisonerLedger` | น้องสาว → 2: ข้าว่า “ถามเฮลกาว่าเธอรู้จักใครในนั้น” ดีกว่านะ พี่เอรา — คนอื่นจะได้ไม่เดือดร้อน | พี่ชาย → 2: “ถามเฮลกาว่าเธอรู้จักใครในนั้น” เลย ง่ายดี ข้าไปด้วย |
| `boudilList` | น้องสาว → 1: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “รับรายชื่อไว้และสัญญาว่าจะมองหา” | พี่ชาย → 1: ไม่ต้องห่วงข้า เลือก “รับรายชื่อไว้และสัญญาว่าจะมองหา” ได้เลย |
| `lightPass` | น้องสาว → 1: เลือก “รับรองพวกเขาต่อเรนัลด์” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 1: ข้าว่า “รับรองพวกเขาต่อเรนัลด์” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `sigrid` | น้องสาว → 1: ข้าว่า “"หาทางส่งเสบียงขึ้นไปให้"” ดีกว่านะ พี่เอรา — คนอื่นจะได้ไม่เดือดร้อน / ซิกริด → 3: “"บอกตรง ๆ ว่าต | พี่ชาย → 2: “"ช่วยกันหาทางพาพวกเขาลงมาพักที่ราบ"” เลย ง่ายดี ข้าไปด้วย / ซิกริด → 3: “"บอกตรง ๆ ว่าตอนนี้เรายังช่วยไม่ได |
| `bram` | น้องสาว → 3: เลือก “แจ้งเรื่องให้ทหารอย่างมีเงื่อนไข” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ / บรัม → 1: “ช่วยบรัมหาเขา”  | พี่ชาย → 1: ข้าว่า “ช่วยบรัมหาเขา” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ / บรัม → 1: “ช่วยบรัมหาเขา” จบเร็วกว่า |
| `kier` | น้องสาว → 2: เลือก “"เจ้าเป็นเพื่อนข้า ไม่ใช่อัศวินของใคร"” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ / เคียร์ → 3: “"ไปดูเห | พี่ชาย → 3: ข้าว่า “"ไปดูเหมืองก่อน แล้วค่อยตัดสิน"” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ / เคียร์ → 3: “"ไปดูเหมืองก่อน แล้วค่อยตั |
| `luna` | น้องสาว → 3: เลือก “"แบ่งปันเฉพาะคนที่ไว้ใจได้"” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ / ลูน่า → 3: ถ้าคิดตามเหตุผล “"แบ | พี่ชาย → 3: ข้าว่า “"แบ่งปันเฉพาะคนที่ไว้ใจได้"” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ / ลูน่า → 3: ถ้าคิดตามเหตุผล “"แบ่งปันเฉพาะคน |
| `armySupply` | น้องสาว → 2: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “แบ่งเสบียงให้ผู้อพยพแทน” / เกรเวน → 3: “ขนข้ามแนวรบขายตลาดม | พี่ชาย → 2: ไม่ต้องห่วงข้า เลือก “แบ่งเสบียงให้ผู้อพยพแทน” ได้เลย / เกรเวน → 3: “ขนข้ามแนวรบขายตลาดมืด”… ไม่มีใครต้องรู้ |
| `caravanEscort` | น้องสาว → 3: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “พาไปทางอ้อม ด้วยใบผ่านทางพลเรือน” / เกรเวน → 3: “พาไปทางอ้อ | พี่ชาย → 1: ไม่ต้องห่วงข้า เลือก “คุ้มกันเกวียนยาไปเอง” ได้เลย / เกรเวน → 3: “พาไปทางอ้อม ด้วยใบผ่านทางพลเรือน”… ไม่มีใค |
| `gravenWar` | น้องสาว → 1: เลือก “แข่งซื้อตัดหน้า แล้วขายคืนตลาดราคาเดิม” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ / เกรเวน → 2: “ร่วมหุ้ | พี่ชาย → 1: ข้าว่า “แข่งซื้อตัดหน้า แล้วขายคืนตลาดราคาเดิม” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ / เกรเวน → 2: “ร่วมหุ้นกับเกรเวน”… |
| `farmLabor` | น้องสาว → 1: เลือก “ลงไร่ช่วยเก็บเกี่ยวสามวัน” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ / ผู้ใหญ่บ้านโอเรน → 3: ตามระเบียบ  | พี่ชาย → 3: ข้าว่า “ขอให้โอเรนต่อรองลดโควตาเกณฑ์กับทหาร” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ / ผู้ใหญ่บ้านโอเรน → 3: ตามระเบียบ คว |
| `refugeeShelter` | น้องสาว → 2: เลือก “ส่งต่อไปเรือนพยาบาลที่วิลโลว์ชอร์” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ / ผู้ใหญ่บ้านโอเรน → 3: ตาม | พี่ชาย → 3: ข้าว่า “ให้พักตามบ้านชาวบ้านคืนนี้” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ / ผู้ใหญ่บ้านโอเรน → 3: ตามระเบียบ ควรเป็น “ให |
| `granaryAsk` | น้องสาว → 2: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “ซ่อนส่วนหนึ่งไว้ใต้ลานนวดข้าว” | พี่ชาย → 2: ไม่ต้องห่วงข้า เลือก “ซ่อนส่วนหนึ่งไว้ใต้ลานนวดข้าว” ได้เลย |
| `leafBeetle` | น้องสาว → 3: ข้าว่า “จดลงสมุดสัตว์แล้วปล่อยตามธรรมชาติ” ดีกว่านะ พี่เอรา — คนอื่นจะได้ไม่เดือดร้อน / ผู้ใหญ่บ้านโอเรน →  | พี่ชาย → 1: “กำจัดด้วงด้วยกำลังก่อนลามไร่” เลย ง่ายดี ข้าไปด้วย / ผู้ใหญ่บ้านโอเรน → 1: ตามระเบียบ ควรเป็น “กำจัดด้วงด้ว |
| `pilgrimTwo` | น้องสาว → 1: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “ฟังฝั่งทาลชอร์ — เทพอยู่รอบตัวเรา” / ฮิวโก้ → 1: “ฟังฝั่งทา | พี่ชาย → 1: ไม่ต้องห่วงข้า เลือก “ฟังฝั่งทาลชอร์ — เทพอยู่รอบตัวเรา” ได้เลย / ฮิวโก้ → 1: “ฟังฝั่งทาลชอร์ — เทพอยู่รอบตั |
| `northPriest` | น้องสาว → 2: เลือก “ขอให้ผู้คุมผ่อนโซ่และให้น้ำ” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 1: ข้าว่า “ขอให้เขาท่องบทสวดทั้งหมดให้ฟัง” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `godAnswers` | น้องสาว → 3: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “วางของบูชาเล็ก ๆ” / ฮิวโก้ → 3: “วางของบูชาเล็ก ๆ” เถอะ อย่ | พี่ชาย → 3: ไม่ต้องห่วงข้า เลือก “วางของบูชาเล็ก ๆ” ได้เลย / ฮิวโก้ → 3: “วางของบูชาเล็ก ๆ” เถอะ อย่าให้ใครต้องเจ็บเลย |
| `manMadeGod` | น้องสาว → 3: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “ชี้นำความศรัทธาไปช่วยคนเจ็บในค่าย” | พี่ชาย → 2: ไม่ต้องห่วงข้า เลือก “ชวนทุกคนหยุดภาวนาพร้อมกันแล้วนิ่งสงบ” ได้เลย |
| `dragonTale` | น้องสาว → 2: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “ซื้อเรื่องเล่ากับแผนที่เก่าของเขา” | พี่ชาย → 1: ไม่ต้องห่วงข้า เลือก “จดเรื่องเล่าไว้และถามรายละเอียด” ได้เลย |
| `dragonAsh` | น้องสาว → 1: เลือก “ช่วยคลุมผ้าใบองุ่นและขนน้ำล้างเถ้า” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 2: ข้าว่า “ขึ้นเนินไปดูต้นทางของเถ้า” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `dragonOmen` | น้องสาว → 1: ข้าว่า “ส่งข่าวเตือนเมืองชายฝั่งทุกแห่ง” ดีกว่านะ พี่เอรา — คนอื่นจะได้ไม่เดือดร้อน | พี่ชาย → 1: “ส่งข่าวเตือนเมืองชายฝั่งทุกแห่ง” เลย ง่ายดี ข้าไปด้วย |
| `dragonName` | น้องสาว → 1: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “ขอสำเนาจารึกบรรทัดนั้นไว้กับตัว” | พี่ชาย → 1: ไม่ต้องห่วงข้า เลือก “ขอสำเนาจารึกบรรทัดนั้นไว้กับตัว” ได้เลย |
| `dragonWell` | น้องสาว → 1: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “ขอให้เล่าวิธีรับมือของคนสมัยก่อน” | พี่ชาย → 1: ไม่ต้องห่วงข้า เลือก “ขอให้เล่าวิธีรับมือของคนสมัยก่อน” ได้เลย |
| `nirasaLedger` | น้องสาว → 1: เลือก “ยืนยันว่าเป็นยาพลเรือน ลงเล่มขาว” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 1: ข้าว่า “ยืนยันว่าเป็นยาพลเรือน ลงเล่มขาว” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `nolasaVote` | น้องสาว → 2: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “รับงานคุ้มกันขบวนที่สาม” | พี่ชาย → 2: ไม่ต้องห่วงข้า เลือก “รับงานคุ้มกันขบวนที่สาม” ได้เลย |
| `palasaTable` | น้องสาว → 1: เลือก “เสนอว่าข้าวพลเรือนไปก่อน ทัพรับทีหลัง” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 1: ข้าว่า “เสนอว่าข้าวพลเรือนไปก่อน ทัพรับทีหลัง” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `nulasaThaw` | น้องสาว → 1: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “รับม้วนรายชื่อไปถามที่ด่านเมียร์นูล” | พี่ชาย → 1: ไม่ต้องห่วงข้า เลือก “รับม้วนรายชื่อไปถามที่ด่านเมียร์นูล” ได้เลย |
| `firstRumor` | น้องสาว → 1: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “ซื้อของที่เหลือของเขาไว้” | พี่ชาย → 1: ไม่ต้องห่วงข้า เลือก “ซื้อของที่เหลือของเขาไว้” ได้เลย |
| `brookHarvest` | น้องสาว → 1: เลือก “ลงทุ่งช่วยเกี่ยวสองวัน” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 1: ข้าว่า “ลงทุ่งช่วยเกี่ยวสองวัน” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `brookBees` | น้องสาว → 2: เลือก “ย้ายรังไปทุ่งฝั่งตะวันตก” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 2: ข้าว่า “ย้ายรังไปทุ่งฝั่งตะวันตก” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `nirtalToll` | น้องสาว → 1: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “ร่วมจ่ายค่าผ่านให้เรือยาลำแรกออก” / เกรเวน → 1: “ร่วมจ่ายค่ | พี่ชาย → 1: ไม่ต้องห่วงข้า เลือก “ร่วมจ่ายค่าผ่านให้เรือยาลำแรกออก” ได้เลย / เกรเวน → 1: “ร่วมจ่ายค่าผ่านให้เรือยาลำแรกอ |
| `noluthCaravan` | น้องสาว → 3: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “ซื้อเกลือราคาไม่ผ่านด่าน” | พี่ชาย → 3: ไม่ต้องห่วงข้า เลือก “ซื้อเกลือราคาไม่ผ่านด่าน” ได้เลย |
| `urathalGrain` | น้องสาว → 1: เลือก “คุมรถข้าวพลเรือนไปเรือนพยาบาลวิลโลว์ชอร์” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 1: ข้าว่า “คุมรถข้าวพลเรือนไปเรือนพยาบาลวิลโลว์ชอร์” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `mirnulPapers` | น้องสาว → 1: เลือก “รับรองให้ว่ารู้จักพวกเขา” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 1: ข้าว่า “รับรองให้ว่ารู้จักพวกเขา” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `texiaLetter` | น้องสาว → 1: เลือก “ไปกับโอลเวนช่วยพูดกับผู้เกณฑ์” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ / โอลเวน → 3: ถ้าคิดตามเหตุผล “ | พี่ชาย → 1: ข้าว่า “ไปกับโอลเวนช่วยพูดกับผู้เกณฑ์” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ / โอลเวน → 3: ถ้าคิดตามเหตุผล “บอกโอลเวนว่า |
| `gravenPartner` | น้องสาว → 2: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “ปฏิเสธ ขอทำงานเป็นครั้ง ๆ” / เกรเวน → 3: “ขอดูบัญชีก่อนตัดส | พี่ชาย → 2: ไม่ต้องห่วงข้า เลือก “ปฏิเสธ ขอทำงานเป็นครั้ง ๆ” ได้เลย / เกรเวน → 3: “ขอดูบัญชีก่อนตัดสินใจ”… ไม่มีใครต้องร |
| `gravenCart` | น้องสาว → 1: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “ทำเป็นไม่เห็น คุ้มกันต่อ” / เกรเวน → 1: “ทำเป็นไม่เห็น คุ้ม | พี่ชาย → 1: ไม่ต้องห่วงข้า เลือก “ทำเป็นไม่เห็น คุ้มกันต่อ” ได้เลย / เกรเวน → 1: “ทำเป็นไม่เห็น คุ้มกันต่อ”… ไม่มีใครต้อ |
| `supplyLedger` | น้องสาว → 3: เลือก “บอกว่าจำไม่ได้แล้ว” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 3: ข้าว่า “บอกว่าจำไม่ได้แล้ว” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `gusOrders` | น้องสาว → 1: เลือก “ช่วยกัสตีงานของชาวบ้านหนึ่งวัน” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ / กัส → 3: “ขอดูวิธีผสมแร่ในเก | พี่ชาย → 1: ข้าว่า “ช่วยกัสตีงานของชาวบ้านหนึ่งวัน” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ / กัส → 3: “ขอดูวิธีผสมแร่ในเกราะ” จบเร็วก |
| `darrenArmor` | น้องสาว → 1: เลือก “รับปากว่าจะบอกกัสที่เฟิร์นเวล” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 1: ข้าว่า “รับปากว่าจะบอกกัสที่เฟิร์นเวล” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `jobWatch` | น้องสาว → 2: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “ขอโทษ วันนี้ไม่ว่าง” | พี่ชาย → 2: ไม่ต้องห่วงข้า เลือก “ขอโทษ วันนี้ไม่ว่าง” ได้เลย |
| `jobHunt` | น้องสาว → 3: เลือก “บอกเรนัลด์ให้ปิดทางป่าหลังค่ายไว้ก่อน” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 3: ข้าว่า “บอกเรนัลด์ให้ปิดทางป่าหลังค่ายไว้ก่อน” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `jobMagus` | น้องสาว → 2: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “บอกว่ามีงานต้องรีบไป” | พี่ชาย → 2: ไม่ต้องห่วงข้า เลือก “บอกว่ามีงานต้องรีบไป” ได้เลย |
| `jobWarden` | น้องสาว → 1: เลือก “อยู่ช่วยจนค่ำ” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 1: ข้าว่า “อยู่ช่วยจนค่ำ” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `jobEye` | น้องสาว → 1: ข้าว่า “ลักลอบส่งผ่านด่าน” ดีกว่านะ พี่เอรา — คนอื่นจะได้ไม่เดือดร้อน | พี่ชาย → 1: “ลักลอบส่งผ่านด่าน” เลย ง่ายดี ข้าไปด้วย |
| `lightNews` | น้องสาว → 1: เลือก “วาดที่เห็นมาทั้งหมดให้” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 2: ข้าว่า “ขอแลกกับสิ่งที่พวกเธอรู้” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `shadowTrail` | น้องสาว → 2: เลือก “ให้คนของค่ายไปด้วยแทน” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 1: ข้าว่า “ไปตามรอยกับลอร์ริก” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `rangersMeet` | น้องสาว → 3: เลือก “ขอให้ทั้งคู่นั่งลงคุยกันก่อน” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 3: ข้าว่า “ขอให้ทั้งคู่นั่งลงคุยกันก่อน” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |
| `northAsk` | น้องสาว → 3: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “ซื้อเกลือกับเชือกในเมืองให้” | พี่ชาย → 2: ไม่ต้องห่วงข้า เลือก “รับปากจะบอกพ่อค้าทางใต้ให้ขึ้นมา” ได้เลย |
| `n9Ask` | น้องสาว → 1: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “รับปากจะคัดลอกมาให้” | พี่ชาย → 1: ไม่ต้องห่วงข้า เลือก “รับปากจะคัดลอกมาให้” ได้เลย |
| `n9Mine` | น้องสาว → 3: ข้าว่า “ให้คนงานช่วยยกหิน” ดีกว่านะ พี่เอรา — คนอื่นจะได้ไม่เดือดร้อน | พี่ชาย → 1: “ล้างเขม่าแล้วทาบลาย” เลย ง่ายดี ข้าไปด้วย |
| `n9Shrine` | น้องสาว → 1: คิดดี ๆ ก่อนนะ พี่เอรา … ถ้าให้ข้าเลือก ข้าเอา “ทาบลายอย่างระวัง” | พี่ชาย → 2: ไม่ต้องห่วงข้า เลือก “ขอให้เขาเล่าว่าลายนี้มาจากไหน” ได้เลย |
| `n9Swamp` | น้องสาว → 2: เลือก “จ้างคนเรือพายเข้าไปใกล้” เถอะ พี่เอรา ข้าว่าพ่อก็คงเลือกแบบนี้ | พี่ชาย → 3: ข้าว่า “รอน้ำลดรอบหน้า” นะ อย่าคิดนาน เดี๋ยวก็ค่ำ |

## ⏸ ยังไม่ได้ตรวจ / ตรวจไม่ได้ด้วยเครื่องมือนี้
- (v98.1461 ตรวจแล้วบางส่วน: ด่าน 5 when-never / when-flag — ธงที่ when อ่านมีคนเขียน · ยังไม่ได้ไล่ลำดับว่าธงนั้นเขียนก่อนหน้าต่างปิด) **เงื่อนไข `when` เป็นจริงได้จริงไหมระหว่างเล่น** (ธงที่ต้องมาก่อน เช่น `ruinStudy` `dragonLore` `mipJoined` `faithView`) — ดู `tools/audit-story-progress.cjs` และ `tools/audit-town.cjs` ภาค E (หน้าต่าง × ประตู × when)
- **การวางคนในแผนที่เดินได้** (`js/world-map.js:883` TW.person / anchor) — ต้องดูในเกม/e2e `tools/e2e-fernvale-crossroad*.cjs`
- **ความหมายของราคา** — เครื่องมือวัดได้แค่ชื่อเสียง/เงิน/ของ/เวลา/Mip · ราคาที่เป็นธงเรื่อง (เช่น ขบวนช้า ข้าวถูกยึด) ต้องคนอ่าน
- **คำเรื่องตาย** — ค้นด้วยคำ ต้องอ่านบริบท
- **World Event (ข้อ 10 · U6)** — ระบบยังไม่มี (`js/world-events-data.js` ไม่มี) · ทางแยกที่แตะเรื่องระดับโลก/แคว้นเพื่อนบ้าน: `dragonTale` `dragonAsh` `dragonOmen` `dragonName` `dragonWell` `nirasaLedger` `nolasaVote` `palasaTable` `nulasaThaw` `nirtalToll` `noluthCaravan` `urathalGrain` `mirnulPapers` `northAsk` → หมวด **unknown / blocked-by-lore** (WE1–WE6 รอ `docs/lore/GAME-ERA.md` · `WORLD-GEOGRAPHY.md` · U6) — ห้ามเดาว่าอันไหนจะกลายเป็น World Event
