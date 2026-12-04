---
name: master-audit
description: Master Audit — the creator's full game-completeness check for Project A (Agrenor) in 15 sections: story/dialogue/NPC/item/monster/card consistency, canon vs proposals, Thai text, play-driven progress (not button-only), softlocks, saves, balance, onboarding, HUD/VA unity, missing 2D art, audio, performance, unused/missing files, devices/input, and cleaning docs/TODO.md to what is really open. Use when the creator says "Master Audit", "ตรวจความสมบูรณ์เกม", "audit ทั้งเกม" or names one section ("Master Audit ข้อ 10").
---

# Master Audit — ตรวจความสมบูรณ์เกม (ผู้สร้างตั้งชื่อ 3 ธ.ค. 2026)

ตอบผู้ใช้เป็นภาษาไทย · อ่าน `AGENTS.md`, `docs/TODO.md` ข้อ 0–2 ก่อน · งานเนื้อเรื่อง/การ์ด/World Event อ่าน `docs/lore/CURRENT-ERA-CANON.md` + `docs/lore/GAME-LORE-REVISION-BRIEF.md` + TODO ข้อ 11 ด้วย

## ตารางคู่ skill (authoring ↔ ตรวจใน Master Audit) — อัปเดตทุกครั้งที่เพิ่ม `*-authoring` (กฎใน `AGENTS.md`)
`*-authoring` = สร้าง/แก้ เท่านั้น · การตรวจอยู่ที่ Master Audit · ตารางนี้เป็นความจริงของตอนนี้ ไม่ใช่แผน

| สิ่งที่สร้าง/แก้ | skill authoring | หัวข้อตรวจ | เครื่องมือตรวจ | สถานะ |
|---|---|---|---|---|
| NPC / ตัวละคร | `npc-authoring` | 1ข บทพูด · 1ค พฤติกรรม · 1ง ตัวละครในทุกระบบ | `tools/audit-npc-lines.cjs` · `tools/audit-npc-situations.cjs` | มีแล้ว (อยู่บน main · บรานช์นี้ยังไม่ได้ merge) |
| สถานที่ (เมืองทุกประเภท · แมพย่อยในอาคาร · สนามต่อสู้ตายตัว) | `place-authoring` | ยังไม่กำหนดเลข (เสนอหัวข้อใหม่) | `tools/audit-places.cjs` | **ยังเป็นคอนเซปต์** `docs/PLACE-AUTHORING-CONCEPT-TH.md` (ขยาย H2 "เมือง" ของแผนอีกเซสชัน · รอผู้ใช้อนุมัติ) |
| ทางแยก/เหตุการณ์ | `crossroads-authoring` | ยังไม่กำหนดเลข | `tools/audit-crossroads.cjs` | ยังไม่สร้าง (แผน H3 ใน `docs/TODO.md`) |
| เควส | `quest-authoring` | ยังไม่กำหนดเลข | `tools/audit-quests.cjs` | ยังไม่สร้าง (แผน H4 ใน `docs/TODO.md`) |

ตอนสร้างตัวใหม่: กำหนดเลขหัวข้อให้ไม่ชนกัน (ดูหัวข้อที่ใช้แล้วในส่วน "15 หมวด" และบน main ก่อน) แล้วแก้แถวของตัวเองในตารางนี้

## วิธีเรียก
- `Master Audit` = ทุกหมวด (งานใหญ่: ทำทีละหมวด รายงานความคืบหน้าระหว่างทาง)
- `Master Audit ข้อ N` / ชื่อหมวด = เฉพาะหมวดนั้น
- ถ้าผู้ใช้ไม่ระบุ: ถามสั้น ๆ ว่าทุกหมวดหรือหมวดไหน (เสนอให้เริ่ม 15 → 1 → 13)

## กฎการตรวจ
- **ตรวจกับไฟล์จริงของ commit ปัจจุบัน** (`git log -1`) — อ้าง path:บรรทัด และ ID ทุกข้อ · แยก "ขาดจริง" กับ "ยังไม่ได้ตรวจ" ให้ชัด
- **ไม่แต่ง canon** เติมช่องว่าง · ข้อเสนอ/ประเด็นที่รอผู้สร้างตัดสิน แยกจากของที่ยืนยันแล้ว · ไม่เปิดเผยสิ่งที่ยังเป็นปริศนา (reveal boundary)
- เจอปัญหา → **ไม่แก้ทันทีโดยไม่บอก**: บันทึกก่อน ถ้าแก้ง่าย/ชัด แก้ได้แล้วรายงาน · ถ้าเปลี่ยนเนื้อเรื่อง/บาลานซ์/หน้าตา = เสนอให้ผู้ใช้ตัดสิน
- งานที่ผู้ใช้ต้องทำเอง (เล่นจริง · ตัดสิน canon · ดูความสวย · วัดเครื่องจริง · เจนภาพ) → `docs/USER-TODO.md` · งาน AI → `docs/TODO.md` หัวข้อ "Master Audit"
- ใช้เครื่องมือที่มีอยู่ใน `tools/` ก่อนเขียนใหม่ · สคริปต์ชั่วคราวไว้ใน scratchpad · ภาพหน้าจอไม่ลง repo
- ผลลัพธ์: รายงาน `docs/audit/MASTER-AUDIT-<YYYY-MM-DD>-TH.md` (สรุปต่อหมวด: ✅ ผ่าน · ⚠ เจอ N ข้อ · ⏸ ยังไม่ได้ตรวจ/ต้องผู้ใช้) + อัปเดต TODO/USER-TODO + บันทึก `docs/CHANGELOG-TH.md`

## 15 หมวด

### ก. เนื้อหาและเรื่อง
1. **ความสอดคล้องของเนื้อหา** — เส้นเรื่อง (`js/story-quests.js` STEPS, `js/main-quests.js`) ต่อกันได้ ไม่อ้างสิ่งที่ยังไม่เกิด · บทสนทนา: ชื่อ/สรรพนาม/น้ำเสียงของแต่ละ NPC ตรงกันทุกฉาก · NPC อยู่ถูกที่ตามเวลาและบท · ไอเทม/มอนสเตอร์/การ์ด/สถานที่: ทุก ID ที่ถูกอ้างมีจริง ไม่มีตัวที่ประกาศแต่ไม่ถูกใช้ ชื่อ/คำอธิบายตรง canon
   เครื่องมือ: `tools/audit-story-progress.cjs` · `tools/report-dialogue-coverage.cjs` · `tools/audit-dialogue-backdrops.cjs` · `tools/check-places.cjs` + สคริปต์ cross-reference ID ใน scratchpad
2. **ตรงกับเอกสาร canon** — เทียบ `CURRENT-ERA-CANON` Part A/B/C · ข้อเสนอใน Revision Brief (รวม stone-object retcon ที่ค้าง) ต้องไม่หลุดเข้าเกมเป็น canon · เครื่องมือ: `tools/audit-lore-text.cjs`
3. **ภาษาไทยและชื่อเฉพาะ** — คำผิด · สะกดชื่อคน/สถานที่ให้เหมือนกันทั้งเกม · ข้อความไม่ล้นกรอบ · ไม่มีอังกฤษ/ID ดิบโผล่ให้ผู้เล่นเห็น · เครื่องมือ: `tools/audit-small-text.cjs` (ตัวอักษรเล็ก)

### ข. การเล่น
4. **เดินเรื่องด้วยการเล่นจริง** — ทำตารางทุกขั้นของเนื้อเรื่อง: ผ่านด้วยอะไร (เดิน · คุย · สำรวจ · สู้ · คราฟต์ · ⚠ กดปุ่มอย่างเดียว) · ขั้นที่เป็นปุ่มล้วนเสนอวิธีเล่นแทน (ผู้ใช้ตัดสิน)
5. **ไม่มีทางตัน (softlock)** — เงินหมดแต่ต้องซื้อ · แพ้แล้วกลับไม่ได้ · ขายของเควสทิ้ง · ข้ามคัทซีน/รีโหลดกลางขั้น/ออกแล้วเข้าใหม่ต้องเล่นต่อได้ · e2e แบบ Playwright (กด Space ที่หน้า "กดปุ่มใดก็ได้")
6. **เซฟ/เซฟเก่า** — กฎ save ownership ใน TODO · โหลดเซฟเวอร์ชันเก่าได้ ข้อมูลไม่หาย ไม่ซ้ำ สถานะเควสไม่เพี้ยน
7. **สมดุล** — ไล่ความยากศัตรูตามเรื่อง · เงิน/ราคา/รางวัล · จังหวะได้การ์ด (AI ทำตาราง ตัวเลข · ผู้ใช้ตัดสินความรู้สึก)
8. **การสอนผู้เล่น** — บทเรียน (LESSON, coach ใน `js/town-battle.js`, GuidedTour) โผล่ถูกจังหวะ ไม่ซ้ำ ไม่ขัดกัน มีในสมุดให้ดูย้อนหลัง

### ค. ภาพ เสียง ความรู้สึก
9. **HUD / Vibe เป็นหนึ่งเดียว (VA)** — ทุกหน้าต่าง/แผงใช้แบบ VA (`assets/ui/va-frame.webp` 9-slice · `va-ribbon.webp` · ปุ่ม `battle-btn*.webp` slice 14 width 8px) · ฟอนต์/ขนาด/ระยะ/ไอคอนชุดเดียว · z-index ไม่ทับผิด · ทำรายการหน้าที่ยังไม่เป็น VA + ภาพหน้าจอให้ผู้ใช้ดู
10. **Asset ที่ยังขาดภาพ 2D** — ของที่ยังเป็นภาพแทน/วาดด้วยโค้ด · ตัวละครที่ท่า/ทิศไม่ครบ · พอร์ตเทรต/ฉากหลังที่ขาด · สี/ขนาดต่างกันระหว่างท่าของตัวเดียวกัน (เช่น สีผมท่าเดิน: `tools/match-hero-hair.py`) · เครื่องมือ: `tools/check-character-coverage.py` · `tools/report-art-ready.cjs` · `tools/audit-resolution.cjs` · `tools/check-character-feet.py`
11. **เสียง** — ฉากสำคัญ/การกระทำหลักมีเสียง · ไฟล์เสียงหายไม่ error · ระดับเสียง (ผู้ใช้ฟัง)

### ง. เทคนิค
12. **ประสิทธิภาพ** — เวลาโหลด (`window.__loadTimes`, `?perf=1`) · fps หมู่บ้าน/แผนที่โลก/ต่อสู้ · ขนาดไฟล์รวม (`js/asset-manifest.js`) · รายการ "WebGL-only" ใน TODO
13. **ไฟล์ที่ไม่ได้ใช้/หาย** — 404 · ภาพที่ไม่มีใครอ้าง · error ใน console · เครื่องมือ: `tools/audit-404.cjs` · `tools/check-manifest-paths.cjs` · `tools/report-unlisted-assets.py` · `data/precache-list.json` (`tools/build-precache-list.cjs`)
14. **อุปกรณ์/การควบคุม** — มือถือ/จอสัมผัส · ขนาดจอหลายแบบ · คีย์บอร์ดล้วน (Playwright viewport หลายขนาด · เครื่องจริง = ผู้ใช้)

### จ. เอกสาร
15. **TODO เปิดจริง** — อ่าน `docs/TODO.md` ทั้งไฟล์: ข้อที่เสร็จแล้ว (ยืนยันจากโค้ด/CHANGELOG) ให้ติ๊ก · ข้อซ้ำรวม · ข้อที่เป็นงานผู้ใช้ย้ายไป `docs/USER-TODO.md` · สรุปรายการ "AI ทำได้ทั้งหมดที่ยังเปิด" เรียงตามความสำคัญ · อย่าแตะงานที่อีกเซสชันกำลังทำ (ดูหมายเหตุในข้อนั้น เช่น 48.15)

## จบงาน
- รายงานในแชตสั้น ๆ: ตารางหมวด → สถานะ → จำนวนที่เจอ → ลิงก์รายงานเต็ม · บอกชัดว่าอะไร "ยังไม่ได้ตรวจ"
- commit + push บรานช์ (ไม่ merge เว้นผู้ใช้สั่ง PMM)
