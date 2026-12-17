---
name: town-authoring
description: Required checklist for Project A (Agrenor) whenever you CREATE a new town / settlement / city (including the new towns of TODO 48.15) or EDIT an existing one (name, size, realm, ruler, people, services, prices, policy, events, crossroads or quests placed there, gate rules, picture / backdrop / wall, walkable map, world-map placement, removal). Covers where a town's data lives (it is spread over ~20 files), canon rules for geography, the town layers TL0–TL4 (identity · story · state · what the player does · relations), the readiness gates in every system (registries, world-map placement, entry gates, services and people by size, G1 reachability of crossroads / quests, art, saves, registries, performance, canon), the situation matrix town × story stage × ending × policy, the steps for a new 48.15 town — and the audit command that proves it (tools/audit-town.cjs). Map layout and asset rules are NOT here: they live in docs/TOWN-BUILDER-STANDARD-TH.md and the asset-fit skill. Use for "สร้างเมือง", "เพิ่มเมือง", "เมืองใหม่", "แก้เมือง", "ตั้งเมือง", "ย้ายเมือง", "บริการในเมือง", "คนในเมือง", "ประตูเมือง".
---

# สร้าง / แก้เมือง — ต้องพร้อมทุกระบบ (ผู้สร้างสั่ง 4 ธ.ค. 2026 · HANDOFF H2)

ตอบผู้ใช้เป็นภาษาไทย · ใช้ทุกครั้งที่ **สร้าง** หรือ **แก้** เมือง/หมู่บ้าน/นคร (รวมเมืองใหม่ของ TODO 48.15 · ย้ายที่ตั้ง · เปลี่ยนผู้ปกครอง · ลบเมือง) · ที่มาของหัวข้อ: Master Audit ข้อ 1จ (`.claude/skills/master-audit/SKILL.md`)

## 0. อ่านก่อนลงมือ
- `AGENTS.md` · `docs/TODO.md` ข้อ 0–2 (กฎเวอร์ชัน/แคช/เซฟ) · TODO 48.15 (สถานะ Town Builder) · ข้อ 10 + ประตู U6 ถ้าแตะ World Event
- **canon ภูมิศาสตร์:** `docs/lore/WORLD-GEOGRAPHY.md` · `docs/lore/CURRENT-ERA-CANON.md` · `docs/lore/GAME-ERA.md` — ชื่อ ดินแดน ผู้ปกครอง ที่ตั้ง ต้องมีหลักฐาน · ข้อเสนอใน `docs/lore/GAME-LORE-REVISION-BRIEF.md` ไม่ใช่ canon · **เมืองใหม่ / ข้อเท็จจริงใหม่ / บทที่ AI ร่าง = [ข้อเสนอ]** จนผู้สร้างอนุมัติ · ห้ามแต่ง canon อุดช่อง
- **แผนที่เดินได้และภาพอาคาร ไม่อยู่ใน skill นี้:** กติกาแผนที่/ความเข้ม/สเปกเมือง = `docs/TOWN-BUILDER-STANDARD-TH.md` (§4 มาตรฐานความเข้มต่อขนาด · §5 ตัววัด) · เตรียมภาพอาคาร/ฐานเอียง/กริด = skill `asset-fit` · ไฟล์ของ 48.15 TB1 (`js/town-maps.js` · `js/town-builder.js` · `js/village-town-bridge.js` · `js/town-walk-maps.js` · `tools/build-town-maps.cjs`) แก้เฉพาะเมื่องานนั้นเป็นของ 48.15 และไม่มีเซสชันอื่นถืออยู่
- **หน้าตาบ้านเมืองตามดินแดน (อนุมัติ 5 ธ.ค. 2026):** `docs/ART-DIRECTION-SETTLEMENTS-TH.md` — ใบดินแดน R1–R7 (style · วัสดุ · สี · ขอบเมือง · ผู้คน) + ใบประจำที่ข้อ 7 · รายที่ฉบับเต็ม `docs/ART-SETTLEMENTS-GAZETTEER-TH.md` (ผัง แลนด์มาร์ก ชิ้นเด่น · "NPC พูดถึงได้") · เมืองใหม่ต้องเลือก style ของดินแดนตามนั้น · ภาพที่เจนมาแล้วทั้งหมด = ทาลชอร์ · พื้นความเจริญขั้นต่ำ: ห้ามมีที่ไหนดูด้อยพัฒนา · มาตรฐานภาพ ≠ lore
- คนในเมืองทุกคน = ทำตาม skill `npc-authoring` ตามระดับตัวละคร (§2ง) · ทางแยกในเมือง = skill `crossroads-authoring` · ขั้นเควสในเมือง = skill `quest-authoring`
- ก่อนสร้างเมืองใหม่: หาเมืองที่มีอยู่แล้วที่ใช้แทนได้ก่อน (อ้าง path + id) · `node tools/audit-town.cjs` ดูสภาพปัจจุบัน

## 1. ข้อมูลของเมืองหนึ่งเมืองอยู่ที่ไหน (กระจาย ~20 ไฟล์ — `grep -rln "<id>" js/`)
| ชนิด | ที่อยู่ |
|---|---|
| ตัวตน/เศรษฐกิจ | `js/settlements.js` `SETTLEMENTS[id]` (name · size village/town/city · realm · ruler · leader · land · cheap/dear · text · capital/neighbour/enemyGate/farmland) · `SIZE` · `POLICIES` + `policy()`/`petition()` · `price()`/`TRADE` · `REALMS`/`realmOf` |
| ที่ตั้งบนแผนที่โลก | `js/world-gen.js` `TOWNS` (side · biomes · mark · icon) · แผนที่จริงวางตาม mark (`:164-166`) · **หาที่ไม่ได้ = หายเงียบ** · เขตแดน `js/realm-map.js` · `js/realm-rules.js` |
| การเข้าเมือง | `js/world-map.js` `townVisit` (`:897`): ประตูปิด `enemyGate` เมื่อสงคราม ≥ 1 (`:901`) · นครหลวงปิดจนจบบทนำ (`:902` · `TownServices.capitalOpen`) · `ev('town:visit')` · `TownEvents.arrive` + `ev('town:event')` · `StoryCast.arrive` · ทางแยก `crossroadsAt` / ◆ ในเมืองที่เดินได้ · เควส `MainQuests.stepAt` → `playQuest` · เมนูเมือง · เดินในเมือง `walkTown` |
| คน | `Settlements.LOCALS` + `LOCAL_ID` (id ถาวร — `tools/test-local-people.cjs`) · `js/story-cast.js` `CAST` (town · from) · `EXTRA` · `REACT` · `newsFor` · `locals()` · ชาวเฟิร์นเวลที่ `from` = เมืองนี้ (`townsfolk` `js/world-map.js:704`) |
| บริการ | `js/town-services.js` `SVC[id]` + `StoryCast.services` (ปุ่มที่เควสแทนแล้วถูกซ่อนด้วย `MainQuests.OWNED`) |
| เหตุการณ์ในเมือง | `js/town-events.js` `EVENTS` ตามนโยบาย · `today`/`arrive`/`card`/`act`/`walkSpec` · `WALK` |
| โลกเปลี่ยนตามเรื่อง | `js/story-world.js` (`WAR` · `LOCAL` ราคาพิเศษ · `AFTER` ตามตอนจบ · `describe`) · `MainStory.infection(g, town)` · ธง `seen_<town>` |
| ทางแยก/เควส | `js/crossroads.js` `towns:[…]` · `js/main-quests.js` `town` + `at` (จุดในแผนที่เดิน) · `MainQuests.TOWN` |
| ภาพ/ฉาก | การ์ดเมือง `CITY_ART` (`js/world-map.js:477` · `assets/world/settlements/<id>.webp`) · ยืมภาพประตู `TOWN_PIC` (`:703`) · ฉากหลังบทสนทนา `js/dialogue-backdrops.js` `TOWNS` (ยืมฉากต้องตั้งใจ) · รั้ว/กำแพง `js/town-enclosure.js` `ENCLOSURE` (basis canon/proposal) |
| แผนที่เดินได้ (48.15) | `js/town-walk-maps.js` (ทำมือ 4 เมือง) · `js/town-builder.js` (`TIERS` · `specFor` · `validate`) · `js/town-maps.js` (`?town=` แบบเฟิร์นเวล · เซฟแยก `@<id>`) · **ย่านของเมืองหลวง** `TownBuilder.districtsFor` (`?district=` · เซฟ `@<id>~<d>` · v98.1484) · **คนเดินในเมือง** `js/town-people.js` (LOCALS + ฝูงชนตามดินแดน) · `js/place-catalog.js` — **กติกา: `docs/TOWN-BUILDER-STANDARD-TH.md`** |
| ระบบอื่นที่อ้างเมือง | `Estates` (ที่ดิน/`farmland`) · `Law` (หมายจับ) · `Offices` (ตำแหน่ง) · `Bounties` (กระดาน) · `Factions` (ruler) |
| เซฟ | `@<id>` (แผนที่) · `svc` (บริการรายวัน) · `townEv` · `policy` · `law` · `tevSeen` · `seen_<town>` — **เปลี่ยน id เมือง = ต้องมี migration** |

## 2. ชั้นของเมือง TL0–TL4 (ทุกชั้นต้องมีข้อมูล หรือเขียนว่า "ว่าง" ไม่เดา)
- **TL0 ตัวตน:** ชื่อสะกดเดียวกันทุกไฟล์ · ดินแดน · ขนาด · ผู้ปกครอง/ผู้นำ · สไตล์/รั้ว · ที่ตั้งตาม canon ภูมิศาสตร์
- **TL1 เส้นเรื่อง:** ช่วงเรื่องที่เมืองนี้มีบทบาท · สงคราม 1–4 · การระบาด · ตอนจบ 4 แบบ · ประตูเปิด/ปิดเมื่อไร
- **TL2 สถานะ:** นโยบาย 5 แบบ · ราคา (ถูก/แพง/ราคาพิเศษ) · เหตุการณ์ในเมือง · ความปลอดภัย
- **TL3 สิ่งที่ผู้เล่นทำ:** ทางแยก · เควส · บริการ · ที่ดิน · ตำแหน่ง · ชื่อเสียง · หมายจับ
- **TL4 ความสัมพันธ์:** เส้นทาง/เพื่อนบ้าน · การค้า cheap/dear · ข่าวลือ · ชาวเฟิร์นเวลที่มาจากเมืองนี้

## 3. ประตูทุกระบบ (ทุกข้อต้อง ✅ หรือเขียนว่า "ว่าง"/"ไม่ใช้กับเมืองนี้"/"รอผู้สร้าง")
| # | หัวข้อ | ต้องพร้อม | ตรวจด้วย |
|---|---|---|---|
| W1 | ทะเบียนครบ | ทุกจุดในตาราง §1 ที่ใช้กับเมืองนี้ · เมืองใหม่ต้องเพิ่มทุกจุด (SETTLEMENTS · WorldGen.TOWNS · LOCALS+LOCAL_ID · ฉากหลัง · รั้ว · …) | `audit-town` ภาค A |
| W2 | อยู่บนแผนที่โลกจริง | วางได้ทุก seed (ไม่หายเงียบ) · ถนนไปถึง · อยู่ในเขตแดนที่ถูก | `audit-town` คอลัมน์ "วางจริง" · `tools/test-realm-rules.cjs` |
| W3 | เข้าได้ | ประตูปิดเฉพาะที่ตั้งใจ (`enemyGate` · `capital`) · ข้อความตอนปิดบอกเหตุผล | `audit-town` ภาค C (🔒) |
| W4 | **G1 เมือง** | ทางแยก/เควส/คนที่ต้องเจอ **เข้าถึงได้ในช่วงที่เปิด** — ไม่ชนประตูปิด · จุด `at` ของเควสมีในแผนที่เดิน (หรือเล่นเมื่อเข้าเมืองโดยตั้งใจ) | `audit-town` ภาค E · `tools/audit-quests.cjs` · `tools/audit-crossroads.cjs` |
| W5 | คนและบริการตามขนาด | ตามมาตรฐานความเข้ม (`docs/TOWN-BUILDER-STANDARD-TH.md` §4) · ทุกคนผ่าน `npc-authoring` ตามระดับ | `audit-town` ภาค F (`tools/report-town-density.cjs`) |
| W6 | ทุกสถานการณ์ถูกบริบท | เมือง × ช่วงเรื่อง × ตอนจบ × นโยบาย: เมนู/คน/ราคา/บริการตรงสถานะ (หลังจบยังพูดเรื่องสงคราม = ✗ · บทพูดล่วงหน้าที่หลุดทางเมนู = ✗) | `audit-town` ภาค C–D |
| W7 | ภาพ/ฉาก | ภาพการ์ดเมือง หรือภาพยืมที่ระบุชัด · ฉากหลังบทสนทนาของตัวเอง หรือฉากยืมที่ตั้งใจ · รั้ว (canon/[ข้อเสนอ]) · ภาพที่ขาด → ข้อความตอบผู้ใช้ | `audit-town` ภาค A · `tools/audit-dialogue-backdrops.cjs` |
| W8 | แผนที่เดินได้ | ตามมาตรฐาน TOWN-BUILDER-STANDARD (ไม่ทำกติกาซ้ำที่นี่) · `TownMaps.get` สร้างได้ | `tools/check-town-maps.cjs` · `tools/test-town-builder.cjs` · e2e `tools/e2e-town-maps.cjs` · `tools/e2e-town-walk.cjs` |
| W9 | เซฟ | คีย์ `@<id>` · `svc` · `townEv` · `policy` · `law` ไม่ชน · เปลี่ยน id = migration | `tools/test-sot-keys.cjs` · กฎ save ownership ใน TODO |
| W10 | ทะเบียน/precache | ภาพอยู่ใน manifest/precache | `tools/check-manifest-paths.cjs` · `tools/build-precache-list.cjs` |
| W11 | fps/WebGL | ของที่ไม่ใช่ภาพวาดด้วย WebGL (กฎ AGENTS.md) · ไม่ทำให้ fps ตก | `tools/audit-resolution.cjs` · วัดบนเครื่องจริง = ข้อความตอบผู้ใช้ |
| W12 | canon | ชื่อ/ที่ตั้ง/ผู้ปกครอง/รั้ว มีหลักฐาน canon หรือติด [ข้อเสนอ] · ไม่เปิดเผยปริศนาเกินขอบเขต | `tools/audit-lore-text.cjs` · อ่านเทียบเอกสาร canon |

## 4. ตารางสถานการณ์ (ทำอัตโนมัติใน `tools/audit-town.cjs`)
เมือง × ช่วงเรื่อง (intro + 7) × ตอนจบ (4) × นโยบาย (5) → ประตู · คน/บท (และบทที่ตัวกรองความรู้บล็อก) · ทางแยกที่เปิด · ขั้นเควส · บริการ · การระบาด · ราคา · เหตุการณ์ที่มาได้ · **สิ่งที่แสดงต้องตรงสถานะ** — ผลเครื่องมือเป็นผู้สมัคร ต้องอ่านยืนยันก่อนรายงาน (คำค้นที่อ่านแล้วไม่ใช่ปัญหา ใส่ `READ_OK` ในเครื่องมือพร้อมเหตุผล)

## 5. ขั้นตอน
1. **สร้างเมืองใหม่ (48.15):** การ์ดเมือง TL0–TL4 + หลักฐาน canon ก่อนเขียนโค้ด → ให้ผู้สร้างตรวจ → **ทะเบียนครบทุกจุด** (§1 · W1) → สเปก TownBuilder ตาม `docs/TOWN-BUILDER-STANDARD-TH.md` (ภาพตาม `asset-fit`) → คนในเมือง (`npc-authoring` ตามระดับ) → ทางแยก/เควส (`crossroads-authoring` · `quest-authoring`) → รันเครื่องมือ
2. **แก้เมืองเดิม:** `grep -rln "<id>" js/ tools/ docs/` ก่อนแก้ (ชื่อไทยด้วย) · เปลี่ยนชื่อ = ทุกไฟล์ + เอกสาร · เปลี่ยน id = migration เซฟ · ย้ายที่ตั้ง = ตรวจ W2 ทุก seed
3. **ตรวจ (ต้องรันก่อนบอกว่าเสร็จ):**
   - `node tools/audit-town.cjs --town <id>` — ทะเบียน · สถานการณ์ทุกช่วง · G1 · นโยบาย
   - `node tools/audit-town.cjs --check` — ไม่มี ✗ ใหม่เทียบ baseline (`docs/audit/baselines/audit-town.json`)
   - `node tools/test-settlements.cjs` · `node tools/test-town-events.cjs` · `node tools/test-story-world.cjs` · `node tools/test-story-cast.cjs` · `node tools/test-local-people.cjs` · `node tools/test-town-builder.cjs` · `node tools/check-town-maps.cjs`
   - เมืองที่เดินได้: e2e `node tools/e2e-town-walk.cjs` · `node tools/e2e-generated-towns.cjs` · `node tools/e2e-town-maps.cjs` · ย่าน/คนเมือง `node tools/test-town-districts.cjs` · `node tools/e2e-town-districts.cjs` (Playwright ที่ติดตั้งแล้ว · `--trace off`)
   - คน/ทางแยก/เควสของเมือง: `node tools/audit-npc-situations.cjs --npc <id>` · `node tools/audit-crossroads.cjs --id <id>` · `node tools/audit-quests.cjs --step <id>`
4. **รายงาน:** การ์ดเมือง (TL0–TL4 + ประตู W1–W12: ✅ / ⚠ / ว่าง / รอผู้สร้าง) พร้อม `ไฟล์:บรรทัด` · เรื่องที่ผู้สร้างต้องตัดสิน/ภาพที่ต้องเจน → ข้อความตอบผู้ใช้ · งานค้างของ AI → `docs/TODO.md` · บันทึก `docs/CHANGELOG-TH.md` · แก้โค้ด/ข้อมูลรันไทม์ = ทำตามกฎเวอร์ชันใน TODO
