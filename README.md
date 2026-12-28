# Project A · Agrenor Tactical Card Game

เวอร์ชันปัจจุบันดูที่ `js/game-version.js` (แสดงบนหน้าแรกของเกม) · งานที่เหลือของ AI: `docs/TODO.md` · ประวัติ: `docs/CHANGELOG-TH.md` (ใหม่สุดอยู่ท้ายไฟล์) · กติกาทำงานใน repo: `AGENTS.md`

เปิดเกม: `index.html` (ต้องเปิดผ่านเว็บเซิร์ฟเวอร์ เช่น `node tools/dev-server.cjs --port 8810`)

## ทดสอบและขึ้นเว็บ
- รันเทสต์ทั้งหมด: `bash tools/run-tests.sh` (`tools/test-*.cjs` · ไม่ต้องรันก่อน merge · ถ้าผู้ใช้ขอ สั่ง `.github/workflows/tests.yml` บน GitHub · กติกาอยู่ใน `AGENTS.md`)
- ตรวจค่าฐานของเครื่องมือ audit: `node tools/test-audit-baselines.cjs` · Master Audit ทั้งเกม: `.claude/skills/master-audit/SKILL.md`
- หลัง merge: `node tools/sync-asset-versions.cjs` ให้ `?v=` ตรงกัน
- เล่น: https://agrenor.ekkavish31.workers.dev
- ขึ้นเว็บ: workflow `deploy-cloudflare.yml` (สั่งเอง หรือ push tag `release-*`) ใช้ `node tools/build-site.cjs` สร้าง `_site/` (ไม่รวมเครื่องมือ เทสต์ และโฟลเดอร์ `_versions` / `_archive`)

## โครงสร้างโฟลเดอร์
| โฟลเดอร์ | เนื้อหา |
|---|---|
| `index.html` | ตัวเกม |
| `editor.html` | เครื่องมือผู้สร้างที่เหลือ: การ์ด เสียง Progress เส้นเรื่อง World Atlas |
| `js/` | โค้ดเกมทั้งหมด (รวม `card-design.js`, `asset-manifest.js`, `animation-data.js`) |
| `village-town.html` | หมู่บ้าน 2.5D (ในเกมเปิดเป็น iframe ของ `index.html`) |
| `village-place.html` | แผนที่ย่อยตลาด/โรงตีเหล็ก/บ้าน |
| `place-interior.html` | ห้องภายในสถานที่อื่น (โรงแรม วิหาร บ้านชาวบ้าน …) |
| `world-map.html` | แผนที่โลกหมอกดำ · `battle-field.html` = สนามรบแผนที่โลก (มีความสูง) |
| `css/` | สไตล์ทั้งหมด |
| `assets/` | ภาพ/เสียงที่เกมใช้จริง |
| `data/` | ไฟล์ JSON คู่กับข้อมูลเกม (ใช้กับ tools) |
| `dev/` | หน้าตรวจงานภาพ/แอนิเมชัน — ไม่อยู่ใน repo แล้ว (v98.1442 · .gitignore) สำรองไว้นอก git |
| `tools/` | สคริปต์ทดสอบ/จำลอง (รันด้วย node/python จากโฟลเดอร์หลัก) |
| `art-production/` | ภาพต้นฉบับที่ยังอ้างอิงอยู่ (hero-source, review v32, prompt v34) |
| `docs/` | STYLE-GUIDE, ART-TODO, STORY-INTRO, คู่มือ · `docs/history/` บันทึกติดตั้ง/แพตช์เก่า · `docs/reports/` ผลตรวจรายเวอร์ชัน · `docs/CHANGELOG-TH.md` ประวัติทุกเวอร์ชัน · `docs/TODO.md` งานที่เหลือทั้งหมด (ไฟล์เดียว) |

## กติกาสำหรับแพตช์ถัดไป
- ไฟล์ `.js` ใหม่ → ใส่ใน `js/` และเพิ่ม `<script src="js/ชื่อไฟล์.js">` ใน `index.html`
- ไฟล์ `.css` ใหม่ → ใส่ใน `css/` · ใน CSS ให้อ้างภาพเป็น `url('../assets/...')`
- ไฟล์ที่ export จาก Card Studio (`card-design.js`) → วางทับใน `js/`
- README/รายงานของแต่ละเวอร์ชัน → `docs/reports/` หรือต่อท้าย `docs/CHANGELOG-TH.md` (ไม่วางที่หน้าแรก)
- ไม่เก็บ ZIP แพตช์ไว้ในโฟลเดอร์เกม
