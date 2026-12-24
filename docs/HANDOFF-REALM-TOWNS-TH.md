# งานค้าง: สร้างผังเมืองใหม่นอกทาลชอร์ (พัก 24 ธ.ค. 2026)

ผู้ใช้อนุมัติผังทั้ง 16 แผนที่แล้ว ("ผ่านหมด ทำต่อได้เลย") · ผังอยู่ใน `js/town3d/layouts/realms.js` เกมยังไม่อ่านไฟล์นี้ · ยังไม่มีคำสั่ง merge งานส่วนนี้

บรานช์ `claude/project-thread-sr7vap` ทั้ง repo เกมและ agrenor-assets (ต่อจาก main v98.1597 + บรานช์ของ PR 220 และภาพ 60)

## เสร็จแล้ว
- ตัวปั้น 24 โมเดล: `tools/buildings/fernvale-r18d/builders/town_{kit,nul,pal,nir,nol,ura}.py` ลงทะเบียนใน `rebuild-town.py` (TOWNPIECES) และ `realms_r20.py`
- 18 ชิ้นใหม่ (17 ชิ้น `scape-<เมือง>-…` + `building-council-palasa`) และโรงตีเหล็ก 6 เมือง ขึ้นรูปเป็นดินปั้นแล้วใน assets `village-town/3d-clay2/`
- **ยังไม่ได้ดูภาพโมเดลเลยสักชิ้น** รู้แค่ว่าสร้างผ่าน

## เหลือ
1. ดูภาพทุกชิ้นแล้วแก้ · `scape-nul-palacewing` หนัก 450,000 สามเหลี่ยม 5.8 MB และใช้สองครั้งในแผนที่ ควรลด
2. รุ่นเบา: `scape-*` ไป `3d-r18/` (publish.py) · โรงตีเหล็กกับสภาไป `3d/` (publish-realm-low.py + site.json)
3. ลงทะเบียนใน `js/town3d/clay-sculpt.js` (PIECES, REALM) และรายชื่อ `deck` ใน `scape.js` สำหรับของริมน้ำ
4. ต่อ REALM_TOWNS เข้า `streetPlan` (talchor.js): เพิ่ม zone, pieces จาก marks, trees, แบบประตู, บ้านจาก `housesFor`, ค่าที่ 4 ของ ramps (streetPlan และ dress-town.py ใช้), พืช `vine`, LOOK ของเมืองใหม่ใน dress-town.py
5. `bash tools/town/finish-town.sh <แผนที่>` ครบ 16 (ครั้งละไม่เกิน 2) แล้วตรวจภาพ ทางเดิน จุดเควส กลางวัน กลางคืน หมุนกล้อง
6. เทสต์ (`audit-town`, `test-audit-baselines`, `test-town-tidy`, `test-town-lots`), ขนาดเว็บ, เลขเวอร์ชัน, CHANGELOG, เปิด PR
- ผังเนียราซาไม่มีจุดโรงตีเหล็ก โมเดล `building-forge-nirasa` จึงยังไม่มีที่วาง

## สร้างซ้ำ
`pip install scipy scikit-image fast_simplification` แล้ว `AGRENOR_CLAY=2 python3 tools/buildings/fernvale-r18d/rebuild-town.py -o /tmp/r20 <โมเดล>` และ `CLAY_SRC=/tmp/r20 python3 tools/buildings/clay/claypieces.py assets/village-town/3d-clay2 <โมเดล>` (ครบ 24 ชิ้นราว 4 นาที)
