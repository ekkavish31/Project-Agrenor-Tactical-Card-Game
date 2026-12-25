---
name: crossroads-authoring
description: Required checklist for Project A (Agrenor) whenever you CREATE a new crossroad (⑂ choice event of js/crossroads.js EVENTS) or a world/town event the player chooses in, or EDIT an existing one (text, cast, speaker `who`, towns, story window from/until/when, choices, costs, fight/roll/item mechanics, results, fallback, flags, who reads them, follow-up lines, endings, voices of the team). Covers where a crossroad's data and its readers live, canon / proposal rules, the crossroad layers CR0–CR4 (situation · choices with a price · results · follow-up in the world · memory to the ending), the 10 readiness gates (text + flag + price for every outcome and the fallback · read in the game, not only the epilogue · the speaker's follow-up line · the speaker is really there · the town can be entered through the window · both leads (brother / sister) · no speaking ahead (knowledge gate) · nobody dies / one a day · tier of the cast line · World Event → TODO 10 / U6) — and the audit command that proves it (tools/audit-crossroads.cjs). Use for "สร้างทางแยก", "เพิ่มทางแยก", "ทางแยกใหม่", "แก้ทางแยก", "อีเวนต์ให้เลือก", "เหตุการณ์ในเมือง", "ผลของทางเลือก", "ทางเลือกใหม่", "fallback", "cr_".
---

# สร้าง / แก้ทางแยก (⑂) — ทุกผลต้องมีที่ไป (ผู้สร้างสั่ง 4 ธ.ค. 2026 · HANDOFF H3)

ตอบผู้ใช้เป็นภาษาไทย · ใช้ทุกครั้งที่ **สร้าง** หรือ **แก้** ทางแยกใน `js/crossroads.js` (ข้อความ · ผู้พูด · เมือง · หน้าต่างเวลา · ทางเลือก · ราคา · กลไกสู้/ทอย/ใช้ของ · ผล · fallback · ธง · บทตามผล) · ที่มาของหัวข้อ: Master Audit ข้อ 1ฉ (`.claude/skills/master-audit/SKILL.md`)

## 0. อ่านก่อนลงมือ
- `AGENTS.md` · `docs/TODO.md` ข้อ 0–2 · ข้อเสนอเดิม `docs/PROPOSAL-CROSSROADS-TH.md` · คอมเมนต์ต้นไฟล์ `js/crossroads.js:1-7` (กติกา: ผูกกับหมุดเรื่อง ไม่ผูกกับวัน · หน้าต่าง until · ไม่มีใครตาย ไม่ทิ้งทีมถาวร · ไม่มีเซฟก้อนใหม่ · วันละไม่เกิน 1)
- **canon:** `docs/lore/CURRENT-ERA-CANON.md` · `docs/lore/MAIN-STORY-CANON.md` · `GAME-ERA.md` · `WORLD-GEOGRAPHY.md` · ข้อเสนอใน `docs/lore/GAME-LORE-REVISION-BRIEF.md` ไม่ใช่ canon · **ทางแยกใหม่ / ผลใหม่ / บทตามผลที่ AI ร่าง = [ข้อเสนอ]** จนผู้สร้างอนุมัติ · ห้ามแต่ง canon อุดช่อง · ฉากที่แตะเรื่องระดับโลก/แคว้นอื่น = ดู TODO ข้อ 10 + ประตู U6 ก่อน (World Event ยังไม่มี — ห้ามเดา)
- ผู้พูด/คนในฉาก = skill `npc-authoring` ตามระดับตัวละคร (§2ง) · ทางแยกในเมือง = skill `town-authoring` (ประตูเมือง/หน้าต่าง) · ทางแยกที่ปลดเควส = skill `quest-authoring`
- ก่อนสร้างใหม่: หาทางแยกเดิมที่ขยายได้ก่อน · `node tools/audit-crossroads.cjs` ดูสภาพปัจจุบัน (ตาราง × ผล · ผู้อ่าน · บทตามผล)

## 1. ข้อมูลของทางแยกอยู่ที่ไหน
| ชนิด | ที่อยู่ |
|---|---|
| ตัวทางแยก | `js/crossroads.js` `EVENTS` — `id icon title towns from until who cast when text choices fallback companion localeArt mood` · `towns: null` = ขึ้นได้**ทุกเมือง** (`eligible` `:553`) |
| ทางเลือก | `label cost ok run need mood` · `ok(g,S)` คืนเหตุผลที่กดไม่ได้ · **ทางเลือกตามอาชีพ (`jobOnly`) ต้องเป็นทางเลือกสุดท้ายเสมอ** (`:16` · `tools/test-crossroads.cjs`) |
| กลไก | `MECH[id][i]` (`:483`): `fight` (ศัตรู/จำนวน/เป้าหมาย → win/lose/flee) · `check` (สเตตัส vs dc · `failFight`) · `need` (ของ/วัตถุดิบ) · **ผลแพ้ต้องมีราคาที่เห็นได้** |
| API | `pick` `:555` (วันละ 1 · `crDay`) · `begin`/`settle`/`resolve` · `expire` `:582` (หน้าต่างปิด → `fallback` + ข่าว · **ไม่มี fallback = ข่าวว่าง**) · `leans` · `voices` `:612` (พี่/น้อง + สหายเลือกตามนิสัย) · `hint` · `why` · `record`: ธง `cr_<id>` = i+1 / `'fb'` · `crDay` · `Titles.log 'cr.<id>'` · `lean_*` |
| ผู้เล่นเจอที่ไหน | `js/world-map.js` `crossroadsAt` `:813` (เล่าและเลือกในฉากสนทนาเดียวกันด้วย `askScene` → สู้ → ผล · **ห้ามหน้าต่างเลือกแบบเว็บ** ผู้ใช้สั่ง 25 ธ.ค. 2026 · ถ้าเลือกด้วยการเดิน/สู้/วางของได้ ให้ใช้ทางนั้นก่อน) · เมืองที่เดินได้: คนรอที่จุด ◆ (`:883` `TW.person`) · เฟิร์นเวล `:1300` |
| ใครอ่านผล | `StoryCast.REACT` / `NEWS` `cr('<id>', n)` (`js/story-cast.js:80`) · ธงที่ผลเขียน (อ่านใน `when` ของทางแยกอื่น · บทคน · ระบบ) · `js/endings.js:146-150` (บทส่งท้ายเท่านั้น) · หมู่บ้านได้ยิน `STORY_REACT.cross[lean]` (`js/village-lines.js:436` · คำนวณ `js/world-map.js:842`) · **VillageMind ไม่อ่านธง `cr_`** (`js/village-mind.js:188`) |
| ตัวกรองความรู้ | `js/village-lines.js:496` `GATES` (ancient/hunger → mine · serrien → release · rangers/north/supply → reveal · draft → war 2 · blight → ติดเชื้อ 1) |

## 2. ชั้นของทางแยก CR0–CR4 (ทุกชั้นต้องมี หรือเขียนว่า "ว่าง" ไม่เดา)
- **CR0 สถานการณ์:** ใคร (who = หน้าที่ขึ้น ต้องเป็นคนในฉาก · cast = บรรทัดใต้ชื่อ) · ที่ไหน (towns) · เมื่อไร (from/until/when) · เดิมพันอะไร
- **CR1 ทางเลือกที่มีราคา:** 3 ทาง (+ ทางอาชีพเป็นทางสุดท้าย) · ทุกทางเสียบางอย่าง (ชื่อเสียงฝ่ายหนึ่ง · เงิน · ของ · เวลา · Mip · ความไว้ใจ) · ไม่มีทางที่ได้อย่างเดียว เว้นแต่ราคาอยู่ในธงเรื่องที่มีคนอ่าน
- **CR2 ผล:** ข้อความผลของทุกผล (ชนะ/แพ้ · ทอยผ่าน/พลาด · `fb`) · ธง `cr_<id>` + ธงเรื่อง · แนวโน้ม `lean_*`
- **CR3 ผลตามมาในโลก:** ผู้พูดมีบทตามผลในที่ที่ผู้เล่นเจอเขาต่อ (`REACT cr()` สำหรับตัวละครเนื้อเรื่อง/คนในเมือง · ชาวเฟิร์นเวลต้องมีช่องทางที่ VillageMind อ่านได้) · คนอื่นที่เกี่ยว · ทางแยก/เควสที่ต่อจากผลนี้
- **CR4 ความจำถึงตอนจบ:** บทส่งท้าย `js/endings.js` · Chronicle (`Titles.log`) · ธงที่ระบบอื่นอ่าน

## 3. ประตูทั้ง 10 (ทุกข้อต้อง ✅ หรือเขียนว่า "ไม่ใช้"/"รอผู้สร้าง")
| # | ประตู | ตรวจด้วย |
|---|---|---|
| 1 | ทุกทางเลือกและ `fb` มีข้อความผล + ธง `cr_` (+ `crDay` + `Titles.log`) + ราคา · ผลแพ้/พลาดมีราคาที่เห็นได้ · ทางอาชีพเป็นทางสุดท้าย · มี `until` ต้องมี `fallback` (ไม่งั้นข่าวว่าง) | audit ภาค 1 · `tools/test-crossroads.cjs` |
| 2 | ทุกผลมีคนอ่านในเกม (ไม่ใช่แค่บทส่งท้าย) · ไม่มีธงที่เขียนแล้วไม่มีใครอ่าน · `cr('<id>', n)` ชี้ผลที่มีจริง | audit ภาค 2 |
| 3 | ผู้พูด (`who`) มีบทตามผลของตัวเอง (A) — ระดับ 1 ทุกผลรวม `fb` | audit ภาค 3 · `tools/audit-npc-situations.cjs` ภาค E |
| 4 | ผู้พูดมีอยู่จริง มีภาพหน้า · เข้าเรื่องก่อนหน้าต่างเปิด (`CAST.from`) · อยู่เมืองนั้น หรือฉากเอ่ยชื่อ · `who` คือคนในฉาก (บทเรียน `fugitive` v98.1253) | audit ภาค 4 |
| 5 | เมืองเข้าได้ตลอดหน้าต่าง (`js/world-map.js:901–902`) และอยู่บนแผนที่จริง · `towns: null` ตั้งใจ | audit ภาค 5 · `tools/audit-town.cjs` ภาค E |
| 6 | พี่ชาย/พี่สาว: `voices` พูดครบทั้งตัวเอกชาย/หญิง · ไม่เขียนคำ น้องสาว/พี่ชาย ตายตัวถึงพี่น้องของตัวเอก | audit ภาค 6 |
| 7 | ไม่พูดล่วงหน้า: ข้อความ/ปุ่ม/ผล/บทนำการต่อสู้ ผ่าน `GATES` ที่ช่วง `from` (การติดเชื้อนับเมืองของฉาก) · fallback ผ่านที่ช่วงที่มันเกิด · คำที่ canon ผูกกับการเปิดเผยภายหลังแต่ตัวกรองไม่จับ (`EXTRA_GATE`) | audit ภาค 7 · `tools/test-knowledge-gate.cjs` |
| 8 | ไม่มีใครตาย/ทิ้งทีมถาวร (ค้นคำ → อ่าน) · ทีมไม่หาย · วันละ 1 (`crDay`) | audit ภาค 8 |
| 9 | ระดับของ `cast:` — คนมีชื่อในทะเบียนที่ใช้เป็นแค่ cast (ไม่มี who → ไม่มีหน้า ไม่มีบทตามผล) · ชื่อใหม่ที่ไม่อยู่ในทะเบียน = ต้องผ่าน `npc-authoring` | audit ภาค 9 · `tools/lib/npc-tier.cjs` |
| 10 | World Event → TODO ข้อ 10 / U6: ยังไม่มีระบบ (`js/world-events-data.js`) · ฉากระดับโลก/แคว้นอื่น = หมวด unknown / blocked-by-lore — ห้ามเดา | audit ⏸ |

## 4. ขั้นตอนสร้างทางแยกใหม่
1. **การ์ด CR0–CR4** (ร่างเป็น [ข้อเสนอ]) + หลักฐาน canon ของคน/ที่/เหตุ (path + id) · ตรวจว่าซ้ำทางแยกเดิมไหม
2. เพิ่มต่อท้าย `EVENTS` (อย่าแทรกกลาง — ลำดับ = ลำดับ `pick`) · ทางอาชีพเป็นทางสุดท้าย · ใส่ `fallback` ถ้ามี `until`
3. `MECH[id]` ถ้ามีสู้/ทอย/ใช้ของ — ผลแพ้ต้องมีราคา
4. บทตามผล: `StoryCast.REACT` `cr('<id>', n)` ของผู้พูด + คนที่เกี่ยว (ผลละอย่างน้อย 1 · `fb` ด้วย) · ชาวเฟิร์นเวล = งานคู่กับ `npc-authoring` (VillageMind ยังไม่อ่าน `cr_`)
5. ธงเรื่องที่เขียน → ต้องมีที่อ่าน (ทางแยก/เควสต่อ · บทคน · ตอนจบ) ไม่งั้นอย่าเขียน
6. รันตรวจ (ข้อ 5) จน ✗ = 0 และ ⚠ ใหม่ทุกข้ออธิบายได้ · bump เวอร์ชัน/แคชตาม TODO ข้อ 0–2 เมื่อแก้รันไทม์

## 5. คำสั่งตรวจ
```bash
node tools/audit-crossroads.cjs --id <id>
```
```bash
node tools/audit-crossroads.cjs --write
```
```bash
node tools/audit-crossroads.cjs --check
```
- `--id` = ทางแยกเดียวบนจอ (ทุกผล ธง ราคา ผู้อ่าน who) · `--write` → `docs/audit/CROSSROADS-AUDIT-TH.md` · `--check` = เทียบ baseline (`docs/audit/baselines/audit-crossroads.json`) ✗ ใหม่/เพิ่ม = ไม่ผ่าน · `--no-tests` = ข้ามเทสต์เดิม
- เทสต์ที่ต้องผ่านเสมอ: `node tools/test-crossroads.cjs` · `node tools/audit-story-progress.cjs` · e2e `node tools/e2e-fernvale-crossroad.cjs` · `node tools/e2e-fernvale-crossroad-visitor.cjs` (Playwright `--trace off`)
- ตัวจำลองใช้ร่วมกับ `tools/audit-npc-situations.cjs` ภาค E: `tools/lib/crossroads-sim.cjs`
- **รายงาน:** อ้าง `file:line` + id ทุกข้อ · แยก "ขาดจริง" กับ "ยังไม่ได้ตรวจ" (หมวด ⏸) · ⚠ ที่เป็นการค้นคำ (ตาย · ชื่อ · ราคาในธงเรื่อง) ต้องอ่านก่อนสรุป · คำที่อ่านแล้วว่าไม่ผิดใส่ `DEATH_OK`/`EXTRA_GATE` ในเครื่องมือพร้อมเหตุผล · งานที่ผู้สร้างต้องตัดสิน → ข้อความตอบผู้ใช้ · งาน AI → `docs/TODO.md`
