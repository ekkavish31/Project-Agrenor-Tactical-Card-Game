---
name: card-authoring
description: Required checklist for Project A (Agrenor) whenever you CREATE or EDIT a battle card (js/tactics-decks.js COMBAT / MOVE — name, rule in js/flat-battle.js CARD, card text js/card-studio.js INFO, story js/card-lore.js, art tactic-card-<id>, signature cards, chaos cards), a monster (js/town-battle.js MON — name, stats, art assets/enemies or js/code-monsters.js, where it spawns, boss card) or an item (js/adventure-data.js CONSUMABLES / GOODS / EVENT_CARDS — name, story, price, gift / noLoot, where it drops or is sold), including where each is obtained (starter deck, level-up LEVEL_CARDS, chaos UNLOCKS, card shop TIER, trainers, boss lair BOSS_CARD, StarterKit.unlock rewards). Covers where the data and its readers live, canon rules (monsters never drop cards · cards are sealed circuits · no ancient secrets early), the layers K0–K4 (identity · rule · text and story · art · how it is obtained and where it sits in the difficulty curve), the readiness gates, and the audit command that proves it (tools/audit-cards.cjs). Use for "สร้างการ์ด", "การ์ดใหม่", "แก้การ์ด", "มอนสเตอร์ใหม่", "แก้มอนสเตอร์", "ศัตรูใหม่", "ไอเทมใหม่", "แก้ไอเทม", "ของใหม่", "ร้านการ์ด", "ทางได้การ์ด", "บอสใหม่".
---

# สร้าง / แก้ การ์ด · มอนสเตอร์ · ไอเทม (ผู้สร้างอนุมัติ 4 ธ.ค. 2026 · ขยาย Master Audit ข้อ (1))

ตอบผู้ใช้เป็นภาษาไทย · ใช้ทุกครั้งที่ **สร้าง** หรือ **แก้** การ์ดต่อสู้/การ์ดเดิน · มอนสเตอร์/บอส · ไอเทม (ของใช้ · ของขาย/วัตถุดิบ · การ์ดเหตุการณ์) · เนื้อหาที่ AI ร่าง (ชื่อ · ตัวเลข · เรื่อง · แหล่งได้) = **[ข้อเสนอ]** จนผู้สร้างอนุมัติ

## 0. อ่านก่อนลงมือ
- `AGENTS.md` · `docs/TODO.md` ข้อ 0–2 (เวอร์ชัน · แคช `?v=` · เซฟ — การ์ดใหม่ต้องเข้า `cardPool` ของเซฟเดิมได้)
- **canon:** `docs/lore/CURRENT-ERA-CANON.md` §5–7 (การ์ดคือแผ่นผนึกวงจร · มีผู้ผลิต/เคยมีเจ้าของ · **มอนสเตอร์ไม่สร้าง/ไม่ดรอปการ์ด** ให้ชิ้นส่วน/วัตถุดิบแทน — `tools/audit-lore-text.cjs` กฎ `card-drop`) · ห้ามเฉลยการ์ดโบราณ/ผู้คิดค้น/สายเลือดช่วงต้น (คอมเมนต์ต้น `js/card-lore.js:5-7`)
- หลักเรื่องที่ผู้สร้างตัดสินแล้ว: `docs/ITEM-CARDS-TH.md` (ทุกของแสดงเป็นการ์ด · "สมุดผนึก") · ข้อเสนอที่อนุมัติบางส่วน: `docs/PROPOSAL-CARDS-MONSTERS-ITEMS-TH.md` (§3 การ์ดของบอส อนุมัติ 24 พ.ย.) — ส่วนที่ยังไม่อนุมัติ = ไม่ใช่ canon

## 1. ข้อมูลอยู่ที่ไหน (ของหนึ่งชิ้นลงหลายที่)
| ส่วน | ที่อยู่ | ผู้อ่าน |
|---|---|---|
| ทะเบียนการ์ด (ชื่อ · `look`/`owner` ท่าประจำตัว) | `js/tactics-decks.js` `COMBAT` · `MOVE` · `STARTER` · `SIGNATURE` | สำรับ · มือ · หน้าจัดสำรับ |
| กติกาในสนาม | `js/flat-battle.js` `CARD` (+ `CARD_EL` ธาตุ) · `js/tactics-core.js` `COMBAT_RULES` | สนามแบน — ไม่มี = "ยังไม่รองรับในสนามแบน" |
| ข้อความบนการ์ด (ประเภท · ตัวเลข · คำอธิบาย) | `js/card-studio.js` `INFO` (ไม่มี = ข้อความกลาง "โจมตี") · `js/tactics-deckbuilder.js` `info` | การ์ดทุกที่ที่ `CardStudio.renderCard` |
| เรื่อง + บรรทัดกติกา | `js/card-lore.js` คีย์ `a-<id>` / `m-<id>` (การ์ด) · `c-` `g-` `ev-` `mt-` `e-` (ของ) — `t-<id>` อ่านได้ผ่าน `get('a-<id>')` ตั้งแต่ v98.1413 | ฉากได้ของ `js/item-get.js:17` · สมุดผนึก `js/collection-v03.js:43` |
| ภาพ | manifest `tactic-card-<id>` (`final`) · ไม่มี = ภาพแทนวาดด้วยโค้ด `js/code-card-art.js` | |
| แหล่งได้การ์ด | สำรับเริ่ม `STARTER` · เลเวลอัป `js/progression.js` `LEVEL_CARDS` · โกลาหล `js/chaos.js` `UNLOCKS` · ร้าน/ครู/รังบอส `js/card-sources.js` `TIER` `TRAINERS` `BOSS_CARD` · รางวัล `StarterKit.unlock([{group,id,n}])` (`js/story-quests.js` …) · ท่าประจำตัว `StarterKit.unlockSignature` | |
| มอนสเตอร์ | `js/town-battle.js` `MON` (ชื่อ · hp · atk · move · `img` · `el` · `artAs`) · ภาพ `assets/enemies/<img>.webp` (+ `-back`) หรือ `js/code-monsters.js` `KINDS` · ที่เกิด: ตารางศัตรูของพื้นที่/เหตุการณ์ · `F_('<id>', …)` ในทางแยก (`js/crossroads.js`) | |
| ไอเทม | `js/adventure-data.js` `CONSUMABLES` (`gift` = ไม่ขาย · `noLoot` = ไม่ตก) · `GOODS` · `EVENT_CARDS` · ร้าน/ของตกทั่วไป `js/bag.js:73` · `:34` · ราคาเมือง `js/settlements.js` `GOODS` | |

## 2. ชั้น K0–K4 (ทุกชั้นต้องมี หรือเขียน "ว่าง" ไม่เดา)
- **K0 ตัวตน:** id ASCII ไม่ซ้ำ ไม่ใช้ซ้ำของที่ลบ · ชื่อไทย · ธาตุ · ประเภท
- **K1 กติกา:** ผลในสนามจริง (`CARD`) · ตัวเลขบนการ์ดตรงกับกติกา · เป้า/ระยะ/ต้นทุน
- **K2 ข้อความและเรื่อง:** `INFO` + `card-lore` (`desc` ≤ 4 ประโยค ระดับความรู้คนทั่วไปยุคปัจจุบัน · `use` บรรทัดกติกา)
- **K3 ภาพ:** ภาพจริง หรือรายการเจนใน `docs/USER-TODO.md` (ภาพแทนจากโค้ดใช้ได้ชั่วคราว)
- **K4 ทางได้และตำแหน่งในความยาก:** ได้จากไหน ช่วงไหนของเรื่อง · ราคาเทียบรายได้ช่วงนั้น · มอนสเตอร์: เกิดที่ไหน ช่วงไหน แรงเท่าไหร่เทียบเพื่อน

## 3. ประตู (ทุกข้อ ✅ หรือ "ไม่ใช้"/"รอผู้สร้าง")
1. **มีกติกาในสนาม** — การ์ดต่อสู้ทุกใบมีใน `CARD` (`tools/test-card-coverage.cjs`)
2. **ชื่อไทย** — การ์ด/มอนสเตอร์/ไอเทม
3. **ข้อความ + เรื่อง** — `INFO` · `card-lore` ที่ **`CardLore.get` หาเจอ** (คีย์ผิด = ผู้เล่นไม่เห็น)
4. **ภาพ** — ไฟล์มีจริง (manifest `final` ต้องมีไฟล์ — `tools/check-manifest-paths.cjs`)
5. **ได้มาจริง** — อย่างน้อยหนึ่งทางในข้อ 1 · ทางที่อ้าง id ต้องมีจริง
6. **มอนสเตอร์มีที่เกิด** — id ถูกอ้างนอกตาราง `MON` · ภาพหรือภาพโค้ด
7. **canon** — ไม่ดรอปการ์ดจากมอนสเตอร์ · ไม่เฉลยปริศนา · ข้อเสนอไม่หลุดเป็น canon (`tools/audit-lore-text.cjs`)
8. **เซฟเก่า** — ของใหม่เข้าได้กับเซฟที่ไม่มี `cardPool` (legacy) และเซฟที่มี · ไม่ลบ/เปลี่ยน id เดิม (ถ้าต้องย้าย ทำ migration)
9. **ความยาก (ข้อ 7)** — บอก AI-ตาราง ตัวเลขเทียบของที่ได้ช่วงเดียวกัน · ความรู้สึก = ผู้ใช้ตัดสิน

## 4. ขั้นตอน
1. ค้นของเดิมก่อน (`node tools/audit-cards.cjs --id <id>` · `grep -rn "<id>" js/`) — มีของคล้ายกันไหม ใช้ของเดิมได้ไหม
2. เขียนทุกจุดในข้อ 1 ที่ใช้กับของชนิดนั้น · เนื้อหาใหม่ = [ข้อเสนอ] ให้ผู้สร้างอนุมัติ
3. bump `?v=` ทุกไฟล์ JS ที่แก้ + `js/game-version.js` + `const V` ใน `js/town-battle.js` · `node tools/update-progress.cjs`
4. รันคำสั่งตรวจ (ข้อ 5) ก่อนบอกว่าเสร็จ

## 5. คำสั่งตรวจ
- `node tools/audit-cards.cjs --id <id>` — ดูการ์ด/มอนสเตอร์/ไอเทมทีละตัว (ทางได้พร้อม `ไฟล์:บรรทัด`)
- `node tools/audit-cards.cjs --write` → `docs/audit/CARDS-AUDIT-TH.md` · `--check` เทียบค่าฐาน (`docs/audit/baselines/audit-cards.json`)
- `node tools/test-card-coverage.cjs` · `node tools/test-card-set-v1329.cjs` · `node tools/test-card-forge.cjs`
- `node tools/test-audit-baselines.cjs` (Master Audit ด่วน) ต้องผ่าน · ห้ามเขียนค่าฐานใหม่เพื่อกลบ ✗ ที่เพิ่ม
