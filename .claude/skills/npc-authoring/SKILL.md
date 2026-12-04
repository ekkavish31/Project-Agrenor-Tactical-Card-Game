---
name: npc-authoring
description: Required checklist for Project A (Agrenor) whenever you CREATE a new NPC / character (Fernvale villager, visitor, companion, town person, story-cast character, scene-only speaker) or EDIT an existing one (name, voice, backstory, lines, schedule, story role, removal, merge). Covers where the data lives, canon/proposal rules, and the readiness gates every character must pass — identity & own voice, unique lines, the 5 dialogue layers (L0–L4), a context-correct answer in every situation, reactions to player choices / endings / brother-sister lead, storyline knowledge gate and continuity — plus the audit commands to prove it. Use for "สร้าง NPC", "เพิ่มตัวละคร", "แก้ NPC", "แก้บทพูด", "เพิ่มคนในเมือง", "ตัวละครใหม่".
---

# สร้าง / แก้ NPC และตัวละคร — ต้องพร้อมทุกหัวข้อ (ผู้สร้างสั่ง 4 ธ.ค. 2026)

ตอบผู้ใช้เป็นภาษาไทย · ใช้ทุกครั้งที่ **สร้าง** หรือ **แก้** NPC/ตัวละคร (รวมแก้บทพูด เปลี่ยนชื่อ ลบ หรือรวมตัวละคร) · ที่มาของหัวข้อ: Master Audit ข้อ 1ข (`.claude/skills/master-audit/SKILL.md`)

## 0. อ่านก่อนลงมือ
- `AGENTS.md` · `docs/TODO.md` ข้อ 0–2 (กฎเวอร์ชัน/แคช/เซฟ) · `docs/NPC-DIALOGUE-LAYERS-TH.md` (5 ชั้น L0–L4 · ระดับ A/B/C · ตัวกรองความรู้ · รายชื่อ A1) · `docs/CHARACTER-VOICES-TH.md`
- งานที่แตะเนื้อเรื่อง: `docs/lore/CURRENT-ERA-CANON.md` + `docs/lore/GAME-LORE-REVISION-BRIEF.md` + TODO ข้อ 11 — ข้อเสนอใน Brief ไม่ใช่ canon
- **ตัวละครใหม่ / ข้อเท็จจริงใหม่ / บทที่ AI ร่าง = [ข้อเสนอ]** จนกว่าผู้สร้างอนุมัติ (BEATS ใช้ `status: 'proposal'`) · ห้ามแต่ง canon มาอุดช่อง · ห้ามเปิดเผยปริศนาเกินขอบเขต
- ก่อนสร้างคนใหม่: หาคนที่มีอยู่แล้วที่ใช้แทนได้ก่อน (อ้าง path + ID)

## 1. ข้อมูลอยู่ที่ไหน
| ชนิด | ที่อยู่ |
|---|---|
| ชาวเฟิร์นเวล / ผู้มาเยือน / เพื่อนร่วมทาง | `js/village-life.js` `add(id, { name, role, age, look, home, sched, trait, story, likes, voice, gossip, lines: {morning, day, evening, night, inn}, about, origin, visit, recruit, from })` · `familiar`/`family` |
| บทตามเหตุการณ์ / คำขอ / beat / ฉากคุยกัน / งาน | `js/village-lines.js` `PERSONAL[id]['event@dest']` · `WANTS[id]` (ask · thanks · hint · after · cond · reward) · `BEATS[id]` (when · say · status) · `SCENES` · `PATIENT` · `WORKERS` · `WORK_BLOCK` |
| บุคลิกเสียง (แม่แบบร่วม) | `VillageLines.V[voice]` · `VOICE_NEWS[voice]` — ใช้ร่วมกันทุกคนในเสียงนั้น และใช้ "ข้า" |
| คนเมืองอื่น | `js/settlements.js` `LOCALS` + `localId` · เสียง `VillageLines.LOCAL_L0[id]` · บทตามช่วงเรื่อง/ทางเลือก `js/story-cast.js` (`EXTRA` · `REACT` · `newsFor`) |
| ตัวละครเนื้อเรื่อง | `js/story-cast.js` `CAST` (town · from · lines(g)) |
| ผู้พูดในคัทซีน | `js/story-data.js` `SPEAKERS` (ชื่อแฝง: `mom→mother` `elder→oren` `guard→dork` `grev→graven`) · บรรทัด `{who, text, lead?}` ใน story-data / endings / battle-talk / set-pieces / milestone-scenes / story-quests |
| พี่น้อง | `js/party-talk.js` `SAY.sibSister` / `sibBrother` · `BEATS.sib` แบบ `{sister, brother}` |
| ภาพ | sprite `assets/village-town/npc/<id>/` (sw/se/ne/nw-stand + walk) · portrait `assets/portraits/` · ไม่มีภาพ = ใส่ `docs/USER-TODO.md` |
| เซฟ | id คนอยู่ในเซฟ `agrenor-mind-v1` (npc · rel · wants · jobs) และทีม — **เปลี่ยน id = ต้องมี migration** |

## 2. ประตูความพร้อม (ทุกข้อต้อง ✅ หรือเขียนชัดว่า "ว่าง" / "รอผู้สร้าง")
1. **ตัวตน (L0):** ชื่อสะกดเดียวกันทุกไฟล์ · บทบาท · voice · **สรรพนามบุรุษที่หนึ่งแบบเดียว** (ถ้าไม่ใช่ "ข้า" ต้องระบุว่าแม่แบบร่วมจะพูด "ข้า" ทับ — ยังเป็นเรื่องรอผู้สร้างตัดสิน) · บทประจำตัวทุกช่วงเวลาที่เขาอยู่ (`sched`) + `about` · **เรื่องหลังต้องเล่าผ่านบทพูด** (ข้อความ `story` ไม่แสดงในเกม — `js/place-services.js:203` แสดง `about` แทน)
2. **Unique:** ไม่ซ้ำ/เกือบซ้ำกับใคร (รวมบทในคัทซีนของตัวเอง) · ไม่ใช่บทที่ใครพูดก็ได้ · ไม่หมดเร็ว (คนเมือง: อย่างน้อยหลายประโยคต่อช่วงเรื่องที่เขาอยู่ — ตัวเลขเป้ารอ `docs/NPC-DIALOGUE-LAYERS-TH.md` §7.4)
3. **ครบ 5 ชั้น:** L0 ตัวตน · L1 เส้นเรื่องที่ผูกกับเขา (PERSONAL/BEATS/บทตามช่วงเรื่อง) · L2 เมืองของเขาเปลี่ยนตามเรื่อง (สงคราม · การระบาดที่เมืองเขา) · L3 สิ่งที่เขาทำ (งาน · คำขอ · เหตุการณ์ที่เกิดกับเขา) · L4 ความสัมพันธ์ (ฉากกับคนอื่น · พูดถึงกันสองทาง) — ชั้นที่ไม่มีข้อมูลเขียนว่า "ว่าง" ไม่เดา
4. **ทุกสถานการณ์ได้คำตอบที่ถูกบริบท** (หลัก §1 ข้อ 2: ไม่ต้องเขียนครบทุกกรณี แต่ห้าม ✗): ช่วงเรื่องที่เขาอยู่ · สงคราม 1–4/หลังจบ · การระบาด · เหตุการณ์ที่เขาเห็น/ได้ยิน · ความสนิท · เวลา/สถานที่ · บาดเจ็บ/ไปทำงาน/คำขอ/beat → เกรด **A** บทเขียนมือตรงสถานการณ์ · **B** แม่แบบเติมข้อมูล · **C** คุยเล่นสำรอง · **✗** เงียบ/ผิดบริบท/พูดล่วงหน้า/ขัดสถานะ · ตัวละครระดับ A1 ต้องได้ A ในจังหวะสำคัญของตัวเอง
5. **ทางเลือกและตอนจบ:** ถ้าตัวละครผูกกับทางแยก/เควส/ตอนจบ — มีปฏิกิริยาต่อทุกผลที่เขาควรรู้ (`REACT` ใน `js/story-cast.js` ตามธง `cr_<id>` · ตอนจบ 4 แบบ) · ห้ามพูดถึงสิ่งที่ผู้เล่นไม่ได้ทำ · บทที่ขึ้นกับพี่ชาย/พี่สาว (`lead`) ต้องมีทั้งสองฝั่ง
6. **เส้นเรื่อง:** ไม่พูดล่วงหน้า (ผ่าน `VillageLines.GATES` / `gateOk`) · บทที่เขียนให้ช่วงเรื่องไหนต้องพูดได้จริงในช่วงนั้น (ไม่ถูกตัวกรองบล็อกจนเงียบ) · สิ่งที่เกิดแล้วไม่ถูกพูดเหมือนยังไม่เกิด
7. **ภาพ/ตาราง/เซฟ:** sprite/portrait หรือรายการเจนภาพใน USER-TODO · `sched`/`home` ไม่ชนคนอื่น · id คงที่ (เปลี่ยน = migration + ตรวจทุกที่อ้าง)

## 3. ขั้นตอน
1. **สร้างใหม่:** ทำ "การ์ดตัวละคร" ก่อนเขียนโค้ด (id · ชื่อ · เมือง · ช่วงเรื่องที่อยู่ · voice + สรรพนาม · เรื่องหลัง · ชั้น L0–L4 · สถานการณ์ที่เขาจะเจอ · ทางเลือกที่เกี่ยว · ภาพ) → ให้ผู้สร้างตรวจถ้ามีเนื้อหาใหม่ → ใส่ข้อมูล → ตรวจ
2. **แก้ของเดิม:** ค้นทุกที่ที่อ้างถึง (id · ชื่อ · ชื่อแฝงใน SPEAKERS · SCENES · BEATS · PERSONAL · เควส · ทางแยก · เอกสาร) ก่อนแก้ · รักษาน้ำเสียงเดิม · ห้ามเปลี่ยนข้อเท็จจริง canon โดยไม่ได้อนุมัติ · รายงานก่อน/หลังตามประตูข้อ 2
3. **ตรวจ (ต้องรันก่อนบอกว่าเสร็จ):**
   - `node tools/audit-npc-lines.cjs --npc <id>` — บทประจำตัว · ซ้ำ · สรรพนาม · ที่ได้ยินจริง
   - `node tools/audit-npc-situations.cjs --npc <id>` — การ์ด Layer · ตารางสถานการณ์ A/B/C/✗ · ทางเลือก/ตอนจบ · เส้นเรื่อง
   - `node tools/test-village-mind.cjs` · `node tools/test-knowledge-gate.cjs` · `node tools/test-early-dialogue-scope.cjs`
   - อ่านช่อง ✗ และสรรพนามที่ต่างด้วยตาก่อนรายงาน
4. **รายงาน:** การ์ดความพร้อม (ประตู 1–7: ✅ / ⚠ / ว่าง / รอผู้สร้าง) พร้อม `ไฟล์:บรรทัด` · เรื่องที่ผู้สร้างต้องตัดสินไป `docs/USER-TODO.md` · งานค้างของ AI ไป `docs/TODO.md` · บันทึก `docs/CHANGELOG-TH.md` · แก้โค้ด/ข้อมูลรันไทม์ = ทำตามกฎเวอร์ชันใน TODO
