# World Event · คนที่มีอยู่แล้วสำหรับเหตุการณ์ใหม่ (WE5)

> สร้างโดย `node tools/world-event-candidates.cjs --write` จาก `data/world-event-requests.json` · เป็นข้อเสนอเท่านั้น ไม่ใช่ canon และยังไม่ผูกโค้ด · "ไม่พบ" แปลว่าไม่พบในข้อมูลที่ตัวนี้อ่าน (VillageLife.P · StoryCast.CAST · Settlements.LOCALS) ไม่ได้แปลว่าไม่มีในเกม

สรุป: ok 3 · incomplete 1 · missing 0 · blocked-by-lore 1 · คนที่ตรวจ 70

## `we-north-healer` โรคทมิฬถึงด่านเหนือ (ตัวอย่าง) · สถานะ proposed · lore ok

- **healer** (หมอ/รักษา/สมุนไพร/พยาบาล · northgate/deepcairn · ตั้งแต่ release) → **incomplete**
  - หมอยาซาฟ (หมอยาสมุนไพร) · `VillageLife.P.saf` · ⚠ อยู่ fernvale ไม่ใช่ northgate/deepcairn
  - หมอหญิงไอรีน (หมอประจำเรือนพยาบาลผู้ลี้ภัย) · `StoryCast.CAST irene` · ⚠ อยู่ willowshore ไม่ใช่ northgate/deepcairn · เป็นหน้าทางแยก firstSick ช่วงเดียวกัน
- **officer** (ทหาร/ผู้กอง/จ่า/อัศวิน · northgate/deepcairn · ตั้งแต่ release) → **ok**
  - ผู้กองโรว์แลนด์ (นายทหารประจำด่าน) · `Settlements.LOCALS.northgate` · ว่าง
  - โทบี (เด็กส่งสารของกองทหาร) · `Settlements.LOCALS.northgate` · ว่าง
  - เซอร์ดาร์เรน (อัศวินเฝ้าเหมือง) · `StoryCast.CAST darren` · ⚠ เป็นหน้าทางแยก knightWatch, darrenArmor, jobWatch ช่วงเดียวกัน
  - ซิกริด (ทหารรับจ้างถือขวาน) · `VillageLife.P.sigrid` · ⚠ อยู่ fernvale ไม่ใช่ northgate/deepcairn · เป็นหน้าทางแยก sigrid ช่วงเดียวกัน
  - จ่าฮาโรลด์ (ทหารหน้าประตูเมือง) · `Settlements.LOCALS.lakenhold` · ⚠ อยู่ lakenhold ไม่ใช่ northgate/deepcairn

## `we-harbor-storm` พายุถล่มท่าเรือ (ตัวอย่าง) · สถานะ proposed · lore ok

- **harbor** (ท่า/เรือ/ประมง · haven/willowshore · ตั้งแต่ free) → **ok**
  - ลุงเฟอร์กัส (คนพายเรือข้ามฟาก) · `Settlements.LOCALS.willowshore` · ว่าง
  - เจ้าท่ามาร์ลา (ผู้ดูแลท่าเรือ) · `Settlements.LOCALS.haven` · ว่าง
  - หมอหญิงไอรีน (หมอประจำเรือนพยาบาลผู้ลี้ภัย) · `StoryCast.CAST irene` · ⚠ มาถึงช่วง signs ช้ากว่า free · เป็นหน้าทางแยก firstSick, jobWarden ช่วงเดียวกัน
  - โจ (ชาวประมง) · `VillageLife.P.joe` · ⚠ อยู่ fernvale ไม่ใช่ haven/willowshore · ถูกเกณฑ์ (VillageLife.DRAFT)
  - ท่านหญิงโอเดตต์ (นักโบราณคดีของพิพิธภัณฑ์) · `Settlements.LOCALS.lakenhold` · ⚠ อยู่ lakenhold ไม่ใช่ haven/willowshore
- **merchant** (พ่อค้า/ค้า/ร้าน · haven · ตั้งแต่ free) → **ok**
  - นายวาเลน (สมาชิกสภาพ่อค้า) · `Settlements.LOCALS.haven` · ว่าง
  - เวร่า (แม่ค้าร้านค้า) · `VillageLife.P.vera` · ⚠ อยู่ fernvale ไม่ใช่ haven
  - เกรเวน (พ่อค้าจากเมือง) · `VillageLife.P.graven` · ⚠ อยู่ fernvale ไม่ใช่ haven · เป็นหน้าทางแยก armySupply, caravanEscort, gravenWar, nirtalToll, gravenPartner ช่วงเดียวกัน
  - เทส (แม่ค้าดอกไม้) · `VillageLife.P.tess` · ⚠ อยู่ fernvale ไม่ใช่ haven
  - เพลล์ (พ่อค้าเร่ขายของจุกจิก) · `VillageLife.P.pell` · ⚠ อยู่ fernvale ไม่ใช่ haven

## `we-dragon-wake` มังกรตื่น (รอ canon §28) · สถานะ proposed · lore pending

- **scholar** (นักโบราณคดี/นักวิจัย/ซาก/จารึก/นักเวท · lakenhold/thornwatch · ตั้งแต่ mine) → **blocked-by-lore**
  - อาจารย์ซีลัส (นักเวทแห่งหอคอย) · `Settlements.LOCALS.lakenhold` · ว่าง
  - ท่านหญิงโอเดตต์ (นักโบราณคดีของพิพิธภัณฑ์) · `Settlements.LOCALS.lakenhold` · ว่าง
  - ลูน่า (นักเวทนักศึกษาซากโบราณ) · `VillageLife.P.luna` · ⚠ อยู่ fernvale ไม่ใช่ lakenhold/thornwatch · เป็นหน้าทางแยก luna ช่วงเดียวกัน

