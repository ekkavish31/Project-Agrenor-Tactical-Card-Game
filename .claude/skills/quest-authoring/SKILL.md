---
name: quest-authoring
description: Required checklist for Project A (Agrenor) whenever you CREATE a new quest step or EDIT an existing one — a prologue step of js/story-quests.js STEPS (talk / place / spot / exit / check / acts / intro / outro / hint / reward / save migration) or a main-story step of js/main-quests.js STEPS (stage / town / station `at:` / who / goal / hint / nudge / done / when / play / fight / OWNED buttons), including the tracker text, the gold ◆ targets (js/town-quest.js · world map · walk-map stations), the cutscenes it plays (js/story-data.js SCENES · js/story-cast.js run) and the flags the endings and milestones read. Covers where quest data and its readers live, canon / proposal rules, the quest layers Q0–Q4 (where · how it is played · what it tells · what it writes · how it ends or fails), the 12 readiness gates (passed by play not a button · no dead end: the person is really there at that hour / stage · the place / station exists · the town opens · a lost fight keeps the step · reload and old saves · Thai text and a hint that tells the truth · flags that are read · rewards · both leads (brother / sister) · no speaking ahead · tier 1–2 people) — and the audit command that proves it (tools/audit-quests.cjs). Use for "สร้างเควส", "เพิ่มเควส", "แก้เควส", "ขั้นเควส", "เควสหลัก", "เควสบทนำ", "ตัวบอกทาง", "คำใบ้เควส", "◆ เควส", "tracker", "main quest", "story step".
---

# สร้าง / แก้ขั้นเควส — ผ่านด้วยการเล่น ไม่มีทางตัน (ผู้สร้างสั่ง 4 ธ.ค. 2026 · HANDOFF H4)

ตอบผู้ใช้เป็นภาษาไทย · ใช้ทุกครั้งที่ **สร้าง** หรือ **แก้** ขั้นเควสในบทนำ (`js/story-quests.js`) หรือเรื่องหลัก (`js/main-quests.js`) — รวมข้อความตัวบอกทาง คำใบ้ ฉากที่ขั้นเล่น ธงที่ขั้นเขียน และ ◆ ที่ชี้ทาง · บทพูด/ฉากที่ AI ร่าง = **[ข้อเสนอ]** จนผู้สร้างอนุมัติ

## 0. อ่านก่อนลงมือ
- `AGENTS.md` · `docs/TODO.md` ข้อ 0–2 (เวอร์ชัน · แคช `?v=` · เซฟ) · §48.13 (เรื่องหลักเป็นขั้นเดิน) · คอมเมนต์ต้นไฟล์ `js/story-quests.js:1-8` (v95.01 ทุกเควสต้องเดินเล่นจริง) และ `js/main-quests.js:1-17` (ไม่มีเรื่องใหม่ — บทมาจาก `js/story-cast.js` run / `js/endings.js` เดิม)
- **canon:** `docs/lore/CURRENT-ERA-CANON.md` · `docs/lore/MAIN-STORY-CANON.md` · ข้อเสนอใน `docs/lore/GAME-LORE-REVISION-BRIEF.md` ไม่ใช่ canon (retcon วัตถุหิน/จานหินยังค้าง — ห้ามแก้ตามเอง) · บทนำเป็นข้อเสนอจาก brief ของผู้สร้าง (`docs/TODO.md` §15)
- คนที่ขั้นให้ไปคุย/ที่ขั้นเอ่ยชื่อ = skill `npc-authoring` (ระดับ 1–2 · §2ง) · ขั้นในเมืองอื่น = skill `town-authoring` (ประตูเมือง · สถานีในแผนที่เดิน) · ขั้นที่เป็นทางเลือก = skill `crossroads-authoring`
- ก่อนเพิ่ม: ดูสภาพปัจจุบัน `node tools/audit-quests.cjs` (ตารางขั้น · คนอยู่ไหม · คำใบ้ตรงไหม · ธง → ผู้อ่าน) และหาขั้นเดิมที่ขยายได้ก่อน

## 1. ข้อมูลของเควสอยู่ที่ไหน
| ชนิด | ที่อยู่ |
|---|---|
| ขั้นบทนำ | `js/story-quests.js` `STEPS` (`Story.steps` · 39 ขั้น) — `id tag chapter title goal hint talk place spot exit targets check begin tick onSpot acts intro outro reward skip progress todo` · `talkStep()` `:64` (คุยแล้วผ่าน + ปุ่ม "เดินอัตโนมัติ") · `SPOT` (ของในถนน) |
| สถานะบทนำ | `s.village.story {mode, i, data[stepId], v}` · `migrate()` `:342` แปลงตำแหน่งเซฟรุ่นเก่า **ตาม id ขั้น** (`OLD_IDS` `V2_IDS`…`V5_IDS` `V6_LEN` · `STORY_V`) — แทรก/ลบ/ย้ายขั้น = ต้องเพิ่มรุ่นใหม่ |
| ◆ ในหมู่บ้าน | `Story.questTargets()` → `js/town-quest.js` (`npcPlace` `:30` อ่านตารางคนจริง · ◆ ตามตัวคน) · `js/place-people.js` · `js/interior.js` · `placeLock` เปิดเฉพาะที่ที่ขั้นต้องใช้ + ที่ที่คนที่ต้องคุยอยู่ตอนนั้น |
| ตารางคน | `js/village-life.js` `P[id].sched` `[[ชม.เริ่ม, ชม.จบ, ที่, งาน]]` · `homeOf` · ผังหมู่บ้าน `js/village-core.js:17` PLACES + `js/village-layout-v67.js` |
| ศึกในบทนำ | `questBattle` `:292` (แพะ · ฟักทอง → `onSpot` เขียนธงเฉพาะเมื่อชนะ) · `startRaid` `:310` (`d.won` เฉพาะชนะ `:320`) · ศึกบนแผนที่โลกนับ `battles/kills` เฉพาะชนะ `js/world-map.js:1387` · รีโหลดกลางศึก `resumeFight` `:432` + `js/resume.js` |
| ฉาก | `js/story-data.js` `SCENES` (`{bg, lines:[{face, who, text}]}` · ตัวแทนคำ `{hero} {sib} {callhero} {callsib} {sibpolite} {sibrel} {polite}` เติมโดย `js/story-fx.js:21-23`) · `SPEAKERS` `:8` · ฉากหลังตามที่ที่คนอยู่ `js/dialogue-backdrops.js` |
| ขั้นเรื่องหลัก | `js/main-quests.js` `STEPS` `:40` (13 ขั้น) — `id stage chapter title town at who whoName goal hint done when nudge play` · `OWNED` (ปุ่มเมืองเดิมที่ซ่อน) · API `current stepAt goal tracker play waitFor pages` |
| เล่นที่ไหน | `js/world-map.js:854` (ถึงเมือง/สถานี → `MainQuests.play` ในเครื่องเล่นฉาก) · ◆ เมืองบนแผนที่โลก `js/milestone-scenes.js:67` · ◆ สถานีในแผนที่เดิน `js/town-walk-maps.js` (`stations[].actions` มี `at:<id>`) · ตัวบอกทาง `js/story-quests.js:368` |
| ใครอ่านธง | `js/endings.js` (ตอนจบ) · `js/main-story.js` / `js/milestone-scenes.js` (หมุด) · `js/story-cast.js` / `js/village-lines.js` (บทคน) · ทางแยก `when` |
| ตัวกรองความรู้ | `js/village-lines.js:496` `GATES` (ancient/hunger → mine · serrien → release · plate → free [รอ lore] · draft → war 2 · blight → ติดเชื้อ 1) |

## 2. ชั้นของขั้นเควส Q0–Q4 (ทุกชั้นต้องมี หรือเขียนว่า "ว่าง" ไม่เดา)
- **Q0 ที่ไหน/เมื่อไร:** หมู่บ้าน (place/spot/talk) หรือเมือง + สถานี (`town` + `at`) · ช่วงเรื่อง (`stage` · `when`) · ใครอยู่ที่นั่น (ตาราง/`CAST.town` `from`)
- **Q1 เล่นอย่างไร:** เดิน · คุย · แตะของ · สู้ · คราฟต์ · ซื้อ/ขาย · นอน — `check`/`done` ต้องรอผลของการเล่นนั้น ไม่ใช่ปุ่มที่กดแล้วผ่านเอง · ทางเลือกในเควส = เลือกด้วยการเล่น หรืออย่างน้อยในฉากสนทนามี portrait (`ctx.choose` → `askScene`) ห้ามหน้าต่างแบบเว็บ (ผู้ใช้สั่ง 25 ธ.ค. 2026)
- **Q2 เล่าอะไร:** title/goal/hint (ตัวบอกทาง) + ฉาก intro/outro หรือบทจาก `run()` · คำใบ้ต้องตรงความจริง (ที่ · เวลา · ชื่อเมือง · ชื่อสถานี)
- **Q3 เขียนอะไร:** ธงเรื่อง (`MainStory.set`) / ข้อมูลขั้น (`story.data`) / ของรางวัล — ธงที่เขียนต้องมีที่อ่าน
- **Q4 จบหรือล้มอย่างไร:** แพ้ → ขั้นยังอยู่ (เก็บส่วนที่ได้แล้ว) · รีโหลดกลางขั้น → ทำต่อได้ · เซฟเก่าที่มีธงแล้ว → ข้าม · ทั้งผู้นำพี่ชายและพี่สาว

## 3. ประตูทั้ง 12 (ทุกข้อต้อง ✅ หรือเขียนว่า "ไม่ใช้"/"รอผู้สร้าง")
| # | ประตู | ตรวจด้วย |
|---|---|---|
| 1 | ผ่านด้วยการเล่น (Master Audit ข้อ 4) — `check` อ่านผลการเล่น · ปุ่มใน `acts` เริ่มการเล่น (เช่นศึก) ไม่ใช่ผ่านเอง · เรื่องหลัก: ปุ่มเมืองเดิมที่เขียนธงเดียวกันต้องอยู่ใน `OWNED` (ไม่งั้นกดข้ามได้) | audit ข้อ 1 |
| 2 | ไม่มีทางตัน (Master Audit ข้อ 5) — คนที่ต้องคุยมีใน `VillageLife.P` มีตาราง และอยู่จริงในเวลาของขั้น · เรื่องหลัก: `who` อยู่เมืองของขั้น และเข้าเรื่องแล้ว (`CAST.from` ≤ `stage`) · เล่นต่อเนื่องได้ทุกขั้นจนจบ | audit ข้อ 2 |
| 3 | สถานที่/สถานีมีจริง — `place`/ที่ในตารางคนอยู่ในผังหมู่บ้าน · `at:` อยู่ใน `stations[].actions` ของแผนที่เดินเมืองนั้น | audit ข้อ 3 · `tools/check-town-maps.cjs` |
| 4 | เมืองเข้าได้ที่ช่วงของขั้น (`js/world-map.js:901–902`: เมืองศัตรูช่วงสงคราม · นครหลวงจนจบบทนำ) และอยู่บนแผนที่โลกจริง | audit ข้อ 4 · `tools/audit-town.cjs` |
| 5 | แพ้แล้วขั้นยังอยู่ — ธงที่ `check`/`done` อ่านเขียนเฉพาะทางชนะ · เรื่องหลัก `play` คืน `'lost'` และขั้นเดิมยังเป็นขั้นปัจจุบัน | audit ข้อ 5 |
| 6 | รีโหลด/เซฟเก่า — ตำแหน่งเซฟทุกรุ่นชี้ขั้นที่มีจริง (`migrate`) · ศึกค้างกลับมาเล่นต่อได้ · เซฟที่มีธงของขั้นแล้วข้ามขั้น | audit ข้อ 6 · e2e |
| 7 | ข้อความไทย ไม่มี id ดิบ/ตัวแทนคำที่ไม่ถูกเติม · **คำใบ้ตรงจริง** (เช่น "X อยู่ที่ Y ช่วง Z" ตรงตาราง · ชื่อเมืองตรงแผนที่โลก · ชื่อสถานีตรงแผนที่เดิน) · intro/outro ชี้ฉากที่มี | audit ข้อ 7 |
| 8 | ธงที่ขั้นเขียนมีคนอ่าน (ตอนจบ · หมุด · บทคน · ทางแยก) — ธง `mq_*` = ความจำของเควสเอง | audit ข้อ 8 |
| 9 | รางวัล — **เควสเพื่อนร่วมทาง (มาตรฐาน อนุมัติ 31 ธ.ค. 2026): ทุกตอนปลดล็อกของของเพื่อนคนนั้น 1 อย่าง (สถานะ · สกิล · การ์ด · ของ) ที่มาจากเรื่องในตอนนั้น · บอกก่อนเริ่ม · ทุกทางเลือกได้ครบ เว้นขั้นเต็มในตอนสุดท้าย · สกิลของคนเดียวกันใช้เวลารอร่วมกัน · เซฟที่ผ่านแล้วได้ทันที · ตัวเลขต้องให้ผู้สร้างอนุมัติ (`js/flat-battle.js` LEARN)** · บอกในการ์ด/ฉากว่าได้อะไร · ของที่ให้มีจริงในระบบ (เงิน · ของ · ดาบตัวตาม) | audit ตาราง (รายงาน ไม่ตัดสิน) |
| 10 | พี่ชาย/พี่สาว — ไม่เขียน น้องสาว/พี่ชาย ตายตัว (ใช้ `{sib}` `{callhero}` `{sibrel}`) · เล่นได้ธงเดียวกันทั้งสองผู้นำ | audit ข้อ 10 |
| 11 | ไม่พูดล่วงหน้า — ข้อความขั้นและฉากผ่าน `GATES` ที่ช่วงของขั้น (การติดเชื้อนับเมืองของขั้น) · ถ้าขั้นเป็น **ที่มา** ของคำนั้นเอง (เช่นจานหินในบทนำ · Vaelari ใน circuit) → ผู้สร้างตัดสินว่าตัวกรองชาวบ้านจะเปิดตามธงไหม | audit ข้อ 11 |
| 12 | คนที่ขั้นให้คุย (`talk`) / `who` / ชื่อที่ขั้นเอ่ย ผ่าน `npc-authoring` ระดับ 1–2 · คนที่เอ่ยชื่อในตัวบอกทางควรเป็น `who` (มีหน้า · ตรวจว่าอยู่จริง) | audit ข้อ 12 · `tools/lib/npc-tier.cjs` |

## 4. ขั้นตอนสร้าง/แก้ขั้น
1. **การ์ด Q0–Q4** (ร่างเป็น [ข้อเสนอ]) + หลักฐาน canon ของคน/ที่/เหตุ (path + id) · ซ้ำขั้นเดิมไหม
2. **บทนำ:** เพิ่มขั้นใน `STEPS` ตามลำดับเรื่อง → **เพิ่มรุ่นเซฟ** (`V6_IDS` = รายการเดิม · `STORY_V`+1 · ทาง `migrate` ตาม id) · `talkStep` สำหรับขั้นคุย · ศึกเขียนธงเฉพาะเมื่อชนะ · hint ที่บอกเวลา/ที่ ต้องตรง `P[id].sched` (หรือไม่บอกเวลาเลย ◆ นำทางให้)
3. **เรื่องหลัก:** ขั้นใหม่ใช้บท/ธงเดิมผ่าน `ctx.run('st:<key>')` (ไม่สร้างเรื่องใหม่โดยไม่มีอนุมัติ) · ปุ่มเมืองที่ขั้นแทนใส่ใน `OWNED` · สถานีใหม่ = งาน `town-authoring` + 48.15 (ห้ามแตะโค้ด TB1 ในงาน audit) · ศึก: `ctx.battle` แพ้ → `{lost:true}` และธง `mq_<id>Won` กันสู้ซ้ำ
4. ธงที่เขียน → มีที่อ่าน (ตอนจบ/หมุด/บท) ไม่งั้นอย่าเขียน · เซฟเก่าที่ตั้งธงแล้วต้องข้ามขั้น (`done(g)`)
5. รันตรวจ (ข้อ 5) จน ✗ = 0 และ ⚠ ใหม่ทุกข้ออธิบายได้ · bump เวอร์ชัน/แคชตาม TODO ข้อ 0–2 เมื่อแก้รันไทม์

## 5. คำสั่งตรวจ
```bash
node tools/audit-quests.cjs --step <id>
```
```bash
node tools/audit-quests.cjs --write
```
```bash
node tools/audit-quests.cjs --check
```
- `--step` = ขั้นเดียวบนจอ (บทนำ: ผ่านด้วยอะไร · คน · ตาราง · คำใบ้ทีละข้อ / เรื่องหลัก: ธง · แพ้ · เซฟเก่า · บท) · `--write` → `docs/audit/QUESTS-AUDIT-TH.md` · `--check` = เทียบ baseline (`docs/audit/baselines/audit-quests.json`) ✗ ใหม่/เพิ่ม = ไม่ผ่าน · `--no-tests` ข้ามเทสต์เดิม · `--e2e` รัน e2e ด้วย (Playwright · ราว 2 นาที)
- เทสต์ที่ต้องผ่านเสมอ: `node tools/test-main-quests.cjs` · `node tools/test-quest-announcement.cjs` (ต้องมี `@napi-rs/canvas` — ตั้ง `NAPI_DIR` แบบ `tools/run-tests.sh`) · `node tools/test-quest-ribbon.cjs` (เซิร์ฟเวอร์ 8767 · เครื่องมือเปิดให้เอง) · `node tools/audit-story-progress.cjs` · e2e `node tools/e2e-main-quests.cjs` · `node tools/e2e-quest-recursion.cjs` (Playwright `--trace off`)
- **รายงาน:** อ้าง `file:line` + id ทุกข้อ · แยก "ขาดจริง" กับ "ยังไม่ได้ตรวจ" (หมวด ⏸) · ⚠ ที่มาจากการอ่านคำใบ้/ค้นคำ ต้องอ่านยืนยันก่อนรายงาน · เรื่องที่ต้องตัดสิน (canon · ทางเลือกเนื้อเรื่อง · ตั้งใจหรือไม่) → ข้อความตอบผู้ใช้ · งานแก้ที่ AI ทำได้ → `docs/TODO.md`
