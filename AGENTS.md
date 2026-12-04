# Project A — instructions for repository work

- Read `docs/TODO.md` sections 0–2 before changes. It is the single development plan; add tasks there rather than creating another plan.
- For World Event / Event Atlas work, also read section 10, the U6 decision gate, `docs/lore/GAME-ERA.md` and `docs/lore/WORLD-GEOGRAPHY.md`. Verify the current commit and actual files before describing implementation status.
- Preserve confirmed lore. Keep proposals, awaiting-lore decisions and implementation readiness separate. Do not invent canon to fill missing content or unblock U6.
- Audit required places, characters, factions and items against real repository sources. Cite paths and IDs, distinguish missing from unchecked, and consider existing entities before proposing new ones. Explain conflicts and evidence for suggested story links.
- **งานของผู้ใช้แยกไฟล์ (3 ธ.ค. 2026):** `docs/TODO.md` = งาน AI เท่านั้น · งานที่ผู้ใช้ต้องทำเอง (เล่นทดสอบจริง · ตัดสิน/อนุมัติ canon · ตรวจ/รีวิว · วัดบนเครื่องจริง · เจนภาพนอกระบบ) อยู่ที่ `docs/USER-TODO.md` — เจองานแบบนี้ให้เพิ่มที่นั่น ไม่ใช่ใน TODO.md · ผู้ใช้ตัดสินแล้ว ให้ย้ายคำตอบเข้าเอกสาร canon/TODO ที่เกี่ยวข้องแล้วติ๊กข้อนั้นใน USER-TODO
- Keep remaining tasks and cross-session handoff in `docs/TODO.md`; record completed changes in `docs/CHANGELOG-TH.md`. Documentation describing future tools does not mean those tools are implemented.
- Follow version, cache, save ownership and validation rules in `docs/TODO.md`. Documentation-only changes do not need runtime script or asset changes.
- Respond to the user in Thai.

- Current-era lore update (2026-11-07): read `docs/lore/CURRENT-ERA-CANON.md` and `docs/lore/GAME-LORE-REVISION-BRIEF.md` plus TODO section 11 before lore, story, card, or World Event work. Complete Canon Part A is the latest approved current-era canon; Part B is a game baseline and Part C defines limits. The Revision Brief contains proposals and a pending stone-object retcon; do not promote them to canon. These documents are stored for later work at the user's request: do not begin that implementation until requested. Preserve mystery/reveal boundaries and produce the dependency/impact review specified in the brief before code changes.

- **PMM = Push Merge Main** (คำย่อของผู้ใช้): เมื่อผู้ใช้พิมพ์ "PMM" (หรือ "merge") ให้ push บรานช์ แล้ว merge เข้า `main` และ push `main` ได้ทันที (merge origin/main เข้าบรานช์ก่อน, แก้คอนฟลิกต์ `?v=`/เวอร์ชัน/changelog, bump เวอร์ชันใหม่ต่อจาก main) ห้าม force-push main · ถ้าผู้ใช้ไม่ได้สั่ง ให้ push แค่บรานช์แล้วถาม

- **Vibe Agrenor / VA** (คำย่อของผู้ใหญ่: สไตล์ UI มาตรฐานของเกม): แผงสีกระดาษ (พื้นครีม/ทอง ตัวหนังสือน้ำตาลเข้ม) + ขอบหนังเย็บด้ายสีแดงน้ำตาลมุมทอง/เขียวรูปเข็มทิศ (`assets/ui/va-frame.webp` ใช้เป็น 9-slice `border-image`) · เอฟเฟกต์ฉลองใช้ออร่าแสง + กระดาษสีโปรยปราย ไม่ใช้รังสีแบบพระอาทิตย์ · ชุด asset VA: `assets/ui/va-frame.webp` (กรอบกระดาษ) · `assets/ui/va-ribbon.webp` (ริบบิ้นแดงหัวข้อ พื้นโปร่งใส) · **ปุ่ม VA = ภาพปุ่มเดิมของเกม (`assets/ui/battle-btn.webp` น้ำตาลเข้ม = ปุ่มรอง · `battle-btn-hot.webp` ทอง = ปุ่มหลัก · `battle-btn-warn.webp` = เตือน) ใช้ 9-slice `border-image` (slice 14 · width 8px) ผสมโค้ดแบบฉาก Victory — ผู้ใช้ยืนยันว่าสวยแล้ว ไม่ต้องรอภาพปุ่มใหม่ (`va-btn.webp` ที่ตัดจากริบบิ้นเลิกใช้)** · ปุ่มดินสอ/ปุ่มกลมไอคอนทำด้วย CSS · หน้าที่ใช้ VA แล้ว: ฉาก Victory (`js/victory-screen.js`) · หน้าต่างตั้งชื่อสองพี่น้อง (`css/title-screen.css` ท้ายไฟล์) · เมื่อผู้ใช้สั่งให้ทำ UI "แบบ VA" ให้ใช้แบบนี้

- **กฎ WebGL (ผู้ใช้สั่ง 3 ธ.ค. 2026):** สิ่งที่ไม่ใช่ "ภาพ" (ไฟล์ภาพที่เจน/วาดนอกระบบ) ให้วาดด้วย **WebGL เท่านั้น** ห้ามเพิ่มของที่วาดด้วย canvas 2D โค้ดใหม่ (กำแพง น้ำ แสง เอฟเฟกต์ พื้นผิว ตัวแทนอาคาร ฯลฯ) · ตัวอย่างที่ทำแล้ว: `js/town-water.js` · ของเก่าที่เป็นโค้ด 2D ให้ทยอยย้าย — รายการ audit อยู่ใน `docs/TODO.md` หัวข้อ "WebGL-only" · ต้องมี fallback ปิดตัวเองเมื่อ WebGL ใช้ไม่ได้ · เรนเดอร์ครึ่งความละเอียดหรือ cache เมื่อเป็นไปได้ เพื่อไม่ให้ fps ตก


- **Master Audit** (ผู้ใช้ตั้งชื่อ 3 ธ.ค. 2026): ชุดตรวจความสมบูรณ์เกม 15 หมวด = skill `.claude/skills/master-audit/SKILL.md` · เมื่อผู้ใช้พิมพ์ "Master Audit" (หรือระบุหมวด) ให้ทำตาม skill นั้น

- **Authoring กับ Audit (ผู้ใช้ตกลง 4 ธ.ค. 2026):** skill `*-authoring` = **สร้าง/แก้** สิ่งนั้น (creation เป็นขั้นตอนข้างใน ไม่ใช่ skill แยก) **ไม่รวมการตรวจ** · การตรวจย้อนหลังทั้งระบบอยู่ที่ Master Audit · **เพิ่ม skill `*-authoring` ตัวใหม่ต้องทำใน commit เดียวกัน 3 อย่าง:** (1) หัวข้อคู่ใน `.claude/skills/master-audit/SKILL.md` และเพิ่มแถวใน "ตารางคู่ skill" (2) เครื่องมือ `tools/audit-*.cjs` ที่ skill ระบุ (หรือเขียนใน TODO ว่ายังไม่สร้าง) (3) บรรทัดงานใน `docs/TODO.md` · ชื่อรูปแบบ `<สิ่งที่สร้าง>-authoring` (เช่น `npc-authoring` · `place-authoring` ที่ยังเป็นคอนเซปต์ `docs/PLACE-AUTHORING-CONCEPT-TH.md`)

