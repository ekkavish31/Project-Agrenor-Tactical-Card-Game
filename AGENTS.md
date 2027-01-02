# Project A — instructions for repository work

- Read `docs/TODO.md` sections 0–2 before changes. It is the single development plan; add tasks there rather than creating another plan.
- For World Event / Event Atlas work, also read section 10, the U6 decision gate, `docs/lore/GAME-ERA.md` and `docs/lore/WORLD-GEOGRAPHY.md`. Verify the current commit and actual files before describing implementation status.
- Preserve confirmed lore. Keep proposals, awaiting-lore decisions and implementation readiness separate. Do not invent canon to fill missing content or unblock U6.
- Audit required places, characters, factions and items against real repository sources. Cite paths and IDs, distinguish missing from unchecked, and consider existing entities before proposing new ones. Explain conflicts and evidence for suggested story links.
- **ไม่มี USER-TODO (17 ธ.ค. 2026 · ผู้ใช้สั่ง "ลบ user todo ทิ้ง ไม่เอาแล้ว"):** `docs/TODO.md` = งาน AI เท่านั้น · งานที่ต้องให้ผู้ใช้ทำเอง (เล่นทดสอบ · ตัดสิน · ดูภาพ) **ไม่ต้องจดลงไฟล์ใด** ให้บอกผู้ใช้ในข้อความตอบตอนส่งงานแทน · อย่าสร้าง `docs/USER-TODO.md` ขึ้นมาใหม่
- Keep remaining tasks and cross-session handoff in `docs/TODO.md`; record completed changes in `docs/CHANGELOG-TH.md`. Documentation describing future tools does not mean those tools are implemented.
- Follow version, cache, save ownership and validation rules in `docs/TODO.md`. Documentation-only changes do not need runtime script or asset changes.
- Respond to the user in Thai.
- **ยังไม่ทำมือถือ (ผู้ใช้สั่ง 23 ธ.ค. 2026):** ทำและตรวจเฉพาะบนคอมพิวเตอร์ (เมาส์ คีย์บอร์ด เกมแพด) · งานใหม่ไม่ต้องออกแบบ เขียนโค้ด ทดสอบ หรือวัด fps สำหรับมือถือ แท็บเล็ต หรือจอสัมผัส และไม่ต้องจดเป็นงานค้าง · จะพอร์ตทีเดียวเมื่อเกมเสร็จและผู้ใช้สั่ง · โค้ดและเทสต์มือถือที่มีอยู่คงไว้ ไม่ต้องลบ ไม่ต้องขยาย · กฎนี้ชนะเอกสารเก่าทุกฉบับที่ยังพูดถึงมือถือ
- **ภาพอยู่ใน repo แยก (v98.1474 · ผู้ใช้เลือก 14 ธ.ค. 2026):** โฟลเดอร์ `assets/` ไม่อยู่ใน repo นี้แล้ว มันคือ repo `ekkavish31/agrenor-assets` (path ในนั้นไม่มี `assets/` นำหน้า) · clone ครั้งแรก/ดึงล่าสุด: `node tools/fetch-assets.cjs` (ต้องมีก่อนรันเกม เทสต์ หรือ build) · **เพิ่ม/แก้ภาพ = commit และ push ใน `assets/` (repo ภาพ) ก่อน** แล้วค่อย commit manifest/โค้ดใน repo นี้ · ทำบนบรานช์ชื่อเดียวกันทั้งสอง repo (เช่น `feature/xxx`) CI จะดึงบรานช์ภาพชื่อเดียวกันมาเทสต์ · ตอน PMM/PMD ให้ merge บรานช์ภาพเข้า main ของ repo ภาพก่อน แล้วค่อย merge โค้ด · ห้ามเพิ่มไฟล์ใต้ `assets/` เข้า repo นี้

- Current-era lore update (2026-11-07): read `docs/lore/CURRENT-ERA-CANON.md` and `docs/lore/GAME-LORE-REVISION-BRIEF.md` plus TODO section 11 before lore, story, card, or World Event work. Complete Canon Part A is the latest approved current-era canon; Part B is a game baseline and Part C defines limits. The Revision Brief contains proposals and a pending stone-object retcon; do not promote them to canon. These documents are stored for later work at the user's request: do not begin that implementation until requested. Preserve mystery/reveal boundaries and produce the dependency/impact review specified in the brief before code changes.

- **Lore v15 (ผู้สร้างส่ง 22 ธ.ค. 2026 · canon ล่าสุด):** ก่อนงาน lore/เรื่อง อ่าน `docs/lore/LORE-V15-CHANGES-TH.md` และ `docs/lore/MODERN-LORE-V15.md` · ยุคโบราณใช้ `docs/lore/source/AGRENOR_Lore_v15.md` แทน v10

## คำย่อคำสั่งของผู้ใช้

ผู้ใช้พิมพ์คำเหล่านี้เป็นคำสั่ง AI ทุกตัวต้องเข้าใจตรงกัน (ผู้ใช้สั่งจดไว้ที่นี่ 24 ธ.ค. 2026)

- **PMM = Push Merge Main** (คำย่อของผู้ใช้): เมื่อผู้ใช้พิมพ์ "PMM" (หรือ "merge") ให้ push บรานช์ แล้ว merge เข้า `main` และ push `main` ได้ทันที (merge origin/main เข้าบรานช์ก่อน, แก้คอนฟลิกต์ `?v=`/เวอร์ชัน/changelog, bump เวอร์ชันใหม่ต่อจาก main) ห้าม force-push main · ถ้าผู้ใช้ไม่ได้สั่ง ให้ push แค่บรานช์แล้วถาม
- **PMC = PMM แล้วปิดเธรด (resolved thread)** (คำย่อของผู้ใช้ 23 ธ.ค. 2026) ไม่ deploy
- **PMD = Push Merge main Deploy**: ทำตาม PMM ให้ครบ แล้วสั่ง workflow `deploy-cloudflare.yml` จาก `main` ขึ้น Cloudflare (https://agrenor.ekkavish31.workers.dev) ต่อทันที · ผู้ใช้พิมพ์ PMD = อนุมัติทั้ง merge และ deploy แล้ว ไม่ต้องถามซ้ำ · ไม่ใช้ `deploy-pages.yml` แล้ว (ตั้งแต่ 23 ธ.ค. 2026)
- **CPB = Check Pr Branch**: ตรวจและนับ PR กับบรานช์ที่ยังไม่เข้า `main` ทั้งสอง repo (`ekkavish31/project-agrenor-tactical-card-game` และ `ekkavish31/agrenor-assets`) แล้วรายงานจำนวนพร้อมสถานะของแต่ละอัน · อ่านอย่างเดียว ห้าม merge ปิด หรือลบอะไร

## กติกาการรันเทสต์ (ผู้ใช้อนุมัติ 26 ธ.ค. 2026 · เพื่อประหยัดโทเคน)

- **ระหว่างทำงาน รันเฉพาะเทสต์ที่เกี่ยวกับไฟล์ที่แก้** ห้ามรัน `bash tools/run-tests.sh` ทั้งชุดบนเครื่องของเธรด · หาเทสต์ด้วย `grep -l "<ชื่อไฟล์ที่แก้>" tools/test-*.cjs` แล้วรันทีละตัวด้วย `node tools/test-xxx.cjs` · เทสต์ที่ต้องใช้เซิร์ฟเวอร์ ดูพอร์ตในหัวไฟล์ `tools/run-tests.sh`
- แก้ `js/*.js` ให้รัน `node --check` กับไฟล์ที่แก้ · เครื่องมือตรวจที่ skill `*-authoring` กำหนดยังต้องรันตามเดิม · แก้เฉพาะเอกสารไม่ต้องรันเทสต์
- เทสต์ที่ล้ม: แก้แล้วรันซ้ำเฉพาะตัวนั้น · เทสต์ที่ผ่านแล้วและไฟล์ไม่เปลี่ยน ไม่ต้องรันซ้ำ
- **ไม่ต้องรันชุดเต็มบน GitHub (ผู้ใช้สั่ง 28 ธ.ค. 2026):** PMM / PMC / PMD ใช้ผลเทสต์ที่เกี่ยวกับไฟล์ที่แก้จากเครื่องของเธรดก็พอ · ห้ามสั่ง `tests.yml` หรือ `asset-validation.yml` เอง และห้ามรอผลก่อน merge หรือ deploy · สั่งได้เฉพาะเมื่อผู้ใช้ขอ · หลัง merge main เข้าบรานช์ ถ้ามีคอนฟลิกต์หรือไฟล์ที่เกี่ยวเปลี่ยน ให้รันเทสต์ที่เกี่ยวซ้ำก่อน merge
- เทสต์ที่แดงอยู่แล้วบน `main` จดไว้ใน `docs/TODO.md` หัวข้อ "เทสต์ที่แดงบน main" · ถ้าล้มเฉพาะตัวในรายการนั้น ไม่ต้องไล่หาสาเหตุซ้ำ · ถ้ามีตัวใหม่ ให้แก้หรือจดเพิ่ม · ห้ามปิดหรือข้ามเทสต์เพื่อให้เขียว
- ตอนส่งงาน บอกสั้นๆ ว่ารันเทสต์ตัวไหน และตัวไหนไม่ได้รัน

## กฎอื่นของโปรเจกต์

- **Vibe Agrenor / VA** (คำย่อของผู้ใหญ่: สไตล์ UI มาตรฐานของเกม): แผงสีกระดาษ (พื้นครีม/ทอง ตัวหนังสือน้ำตาลเข้ม) + ขอบหนังเย็บด้ายสีแดงน้ำตาลมุมทอง/เขียวรูปเข็มทิศ (`assets/ui/va-frame.webp` ใช้เป็น 9-slice `border-image`) · เอฟเฟกต์ฉลองใช้ออร่าแสง + กระดาษสีโปรยปราย ไม่ใช้รังสีแบบพระอาทิตย์ · ชุด asset VA: `assets/ui/va-frame.webp` (กรอบกระดาษ) · `assets/ui/va-ribbon.webp` (ริบบิ้นแดงหัวข้อ พื้นโปร่งใส) · **ปุ่ม VA = ภาพปุ่มเดิมของเกม (`assets/ui/battle-btn.webp` น้ำตาลเข้ม = ปุ่มรอง · `battle-btn-hot.webp` ทอง = ปุ่มหลัก · `battle-btn-warn.webp` = เตือน) ใช้ 9-slice `border-image` (slice 14 · width 8px) ผสมโค้ดแบบฉาก Victory — ผู้ใช้ยืนยันว่าสวยแล้ว ไม่ต้องรอภาพปุ่มใหม่ (`va-btn.webp` ที่ตัดจากริบบิ้นเลิกใช้)** · ปุ่มดินสอ/ปุ่มกลมไอคอนทำด้วย CSS · หน้าที่ใช้ VA แล้ว: ฉาก Victory (`js/victory-screen.js`) · หน้าต่างตั้งชื่อสองพี่น้อง (`css/title-screen.css` ท้ายไฟล์) · เมื่อผู้ใช้สั่งให้ทำ UI "แบบ VA" ให้ใช้แบบนี้

- **กฎ WebGL (ผู้ใช้สั่ง 3 ธ.ค. 2026):** สิ่งที่ไม่ใช่ "ภาพ" (ไฟล์ภาพที่เจน/วาดนอกระบบ) ให้วาดด้วย **WebGL เท่านั้น** ห้ามเพิ่มของที่วาดด้วย canvas 2D โค้ดใหม่ (กำแพง น้ำ แสง เอฟเฟกต์ พื้นผิว ตัวแทนอาคาร ฯลฯ) · ตัวอย่างที่ทำแล้ว: `js/town-water.js` · ของเก่าที่เป็นโค้ด 2D ให้ทยอยย้าย — รายการ audit อยู่ใน `docs/TODO.md` หัวข้อ "WebGL-only" · ต้องมี fallback ปิดตัวเองเมื่อ WebGL ใช้ไม่ได้ · เรนเดอร์ครึ่งความละเอียดหรือ cache เมื่อเป็นไปได้ เพื่อไม่ให้ fps ตก


- **ทางเลือกของเรื่องต้องเลือกผ่านการเล่น (ผู้ใช้สั่ง 25 ธ.ค. 2026):** ห้ามใช้หน้าต่างเลือกแบบเว็บหรือเกมข้อความ (แผงกลางจอ + แถวปุ่ม) กับเควส ทางแยก หรือเนื้อเรื่อง · ลำดับที่ใช้: (1) เลือกด้วยการเล่น เช่น เดินไปหาคนหรือของ สู้ วางของ (2) อย่างน้อยต้องเลือกในฉากสนทนาที่มี portrait · โค้ด: `askScene` ใน `js/world-map.js` และบรรทัด `ask` ของ `Cutscene.play` (`js/story-fx.js`) · `modal()` เหลือไว้สำหรับร้านค้า บริการ และการยืนยันของระบบเท่านั้น

- **Portrait สองคนที่คุยกัน (ผู้ใช้สั่ง 25 ธ.ค. 2026):** ระดับความสูงต้องสอดคล้องกับความสูงจริงในสนามรบ · ตารางอยู่ใน `js/portrait-scale.js` · เพิ่มชุด portrait ใหม่หรือปรับความสูงตัวละคร ต้องแก้แถวของคนนั้นด้วย
- **การกลับด้านสไปรต์ (31 ธ.ค. 2026):** ผู้ใช้อนุญาตให้กลับภาพซ้ายขวาเพื่อประหยัดการสร้างภาพใหม่ได้ เช่น SW ↔ SE และ NE ↔ NW ค่ะ
- **ท่าที่ทำจากวิดีโอเสร็จแล้ว (ผู้ใช้สั่ง 31 ธ.ค. 2026):** ก่อนเจน ตัด ย้อมสี หรือแก้ภาพท่าของตัวละคร เปิด `data/video-poses.json` ก่อน · ท่าใน `done` คือเสร็จแล้ว ห้ามเจนใหม่หรือเขียนทับ เว้นแต่ผู้ใช้สั่ง · `notYet` คือท่าที่ยังไม่มีวิดีโอ · โฟลเดอร์ภาพมีป้าย `_VIDEO-POSES.md` · เพิ่มท่าใหม่จากวิดีโอเสร็จ ให้เพิ่มแถวใน `done` แล้วรัน `node tools/test-video-poses.cjs --write` และ commit ป้ายใน repo ภาพด้วย
- **ภาพตัวอย่างที่ส่งให้ผู้ใช้ (ผู้ใช้สั่ง 25 ธ.ค. 2026):** ตัวหนังสือไทยต้องเป็นฟอนต์ที่เกมใช้จริง (`AgThai` = Noto Sans Thai ไม่มีหัว ใน `assets/fonts/`) ห้ามปล่อยให้ตกไปใช้ฟอนต์ของเครื่อง

- **Master Audit** (ผู้ใช้ตั้งชื่อ 3 ธ.ค. 2026): ชุดตรวจความสมบูรณ์เกม 15 หมวด = skill `.claude/skills/master-audit/SKILL.md` · เมื่อผู้ใช้พิมพ์ "Master Audit" (หรือระบุหมวด) ให้ทำตาม skill นั้น

- **สร้าง/แก้ NPC หรือตัวละคร (ผู้ใช้สั่ง 4 ธ.ค. 2026):** ทุกครั้งที่สร้างตัวละครใหม่ หรือแก้ตัวละครเดิม (ชื่อ · เสียง · เรื่องหลัง · บทพูด · ตาราง · บทบาทในเรื่อง · ลบ/รวม) ต้องทำตาม skill `.claude/skills/npc-authoring/SKILL.md` และผ่านประตูความพร้อมทุกข้อ (ตัวตน/สรรพนาม · ไม่ซ้ำ · ครบ 5 ชั้น L0–L4 · ทุกสถานการณ์ได้คำตอบถูกบริบท · ทางเลือก/ตอนจบ/พี่ชาย-พี่สาว · ไม่พูดล่วงหน้า · ภาพ/เซฟ) พร้อมรันเครื่องมือตรวจก่อนบอกว่าเสร็จ · ตัวละคร/บทที่ AI ร่าง = ข้อเสนอจนผู้สร้างอนุมัติ

- **สร้าง/แก้ เมือง · ทางแยก · เควส (ผู้ใช้สั่ง 4 ธ.ค. 2026 · HANDOFF H2–H4):** ทุกครั้งที่สร้างหรือแก้ของสามอย่างนี้ ต้องทำตาม skill ของมันและผ่านประตูความพร้อมทุกข้อ พร้อมรันเครื่องมือตรวจก่อนบอกว่าเสร็จ · เนื้อหาที่ AI ร่าง (บท · ผล · ราคา · คำใบ้ · คน) = ข้อเสนอจนผู้สร้างอนุมัติ
  - **เมือง** (ชื่อ · ขนาด · ดินแดน · ผู้ปกครอง · คน · บริการ · ราคา · นโยบาย · เหตุการณ์ · ประตู · ภาพ/ฉากหลัง/รั้ว · แผนที่เดิน · ตำแหน่งบนแผนที่โลก · เมืองใหม่ของ 48.15 · ลบ) → skill `.claude/skills/town-authoring/SKILL.md` · ตรวจ `node tools/audit-town.cjs --town <id>` · กติกาแผนที่/asset อยู่ที่ `docs/TOWN-BUILDER-STANDARD-TH.md` + skill `asset-fit`
  - **ทางแยก/เหตุการณ์ที่ผู้เล่นเลือก** (ข้อความ · ผู้พูด `who` · เมือง · หน้าต่าง from/until/when · ทางเลือก · ราคา · สู้/ทอย/ใช้ของ · ผล · fallback · ธง · คนอ่านธง · บทตามผล · เสียงทีม) → skill `.claude/skills/crossroads-authoring/SKILL.md` · ตรวจ `node tools/audit-crossroads.cjs --id <id>` · World Event → TODO ข้อ 10 / U6 ก่อน
  - **ขั้นเควส** (บทนำ `js/story-quests.js` · เรื่องหลัก `js/main-quests.js`: คนที่ต้องคุย · ที่/สถานี `at:` · เป้า · คำใบ้ · ฉาก · ธง · รางวัล · ปุ่มเมือง `OWNED` · เซฟเก่า) → skill `.claude/skills/quest-authoring/SKILL.md` · ตรวจ `node tools/audit-quests.cjs --step <id>`
  - **การ์ด · มอนสเตอร์ · ไอเทม** (ผู้สร้างอนุมัติ 4 ธ.ค. 2026 · ชื่อ · กติกา · ข้อความ · เรื่อง · ภาพ · ทางได้ · ร้าน/ครู/รังบอส · ที่เกิด · ราคา) → skill `.claude/skills/card-authoring/SKILL.md` · ตรวจ `node tools/audit-cards.cjs --id <id>` · canon: มอนสเตอร์ไม่ดรอปการ์ด
  - ก่อนบอกว่าเสร็จ: `node tools/test-audit-baselines.cjs` ต้องผ่าน (ไม่มี ✗ ใหม่) · ห้ามเขียนค่าฐานใหม่เพื่อกลบ ✗ ที่เพิ่ม

- **Authoring กับ Audit (ผู้ใช้ตกลง 4 ธ.ค. 2026):** skill `*-authoring` = **สร้าง/แก้** สิ่งนั้น (creation เป็นขั้นตอนข้างใน ไม่ใช่ skill แยก) **ไม่รวมการตรวจ** · การตรวจย้อนหลังทั้งระบบอยู่ที่ Master Audit · **เพิ่ม skill `*-authoring` ตัวใหม่ต้องทำใน commit เดียวกัน 3 อย่าง:** (1) หัวข้อคู่ใน `.claude/skills/master-audit/SKILL.md` และเพิ่มแถวใน "ตารางคู่ skill" (2) เครื่องมือ `tools/audit-*.cjs` ที่ skill ระบุ (หรือเขียนใน TODO ว่ายังไม่สร้าง) (3) บรรทัดงานใน `docs/TODO.md` · ชื่อรูปแบบ `<สิ่งที่สร้าง>-authoring` (เช่น `npc-authoring` · `place-authoring` ที่ยังเป็นคอนเซปต์ `docs/PLACE-AUTHORING-CONCEPT-TH.md`)


- ท่ายืน Fit 07 V27 ทั้ง 12 คน SW และ NE ครบ 6 คลาสเท่านั้นที่ล็อกเป็น COMPLETE สำหรับงาน Fitting (`data/fit07-standing-lock.json` ตรวจด้วย `node tools/test-fit07-standing.cjs`) ห้ามทับภาพหรืออัปเดตค่าล็อกโดยไม่ได้รับคำสั่งจากผู้ใช้ ท่าเคลื่อนไหวของสหายทุกคนต้องทำ Vdo2frames จากคลิปของตัวละคร ท่า และมุมนั้นโดยตรง ห้ามขยายผลด้วยการก๊อปเฟรมแนวราบข้ามตัวละครหรือใช้จังหวะ Arz แทนคลิปจริง เก็บแท็กเดิมของ Arz แยกไว้
