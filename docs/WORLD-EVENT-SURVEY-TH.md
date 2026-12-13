# World Event · WE1 สำรวจทะเบียนจริง (13 ธ.ค. 2026 · ตรวจกับ commit `c0dc98a` · v98.1459)

> ขั้น WE1 ของ TODO หมวด 10 — บอกว่าข้อมูลโลกที่มีอยู่จริงอยู่ที่ไหน มีกี่รายการ และจุดเชื่อมที่ระบบ event ต้องต่อ · **ยังไม่มี schema/registry/validator/Atlas** (WE2–WE4) · ตัวเลขนับจากการโหลดไฟล์จริงด้วย node ไม่ได้เดา
> ไม่แต่ง canon: ช่องว่างที่ต้องการ lore เขียนเป็น "blocked-by-lore"

## 1. ทะเบียนที่มีอยู่ (แหล่งข้อมูลต้นทางของ registry ใน WE2)

| ชนิด | แหล่ง (path · symbol) | จำนวน | id ถาวร | หมายเหตุ |
|---|---|---|---|---|
| place · เมือง/นิคม | `js/settlements.js` `Settlements.SETTLEMENTS` | 13 | คีย์ (`nulasa` `lakenhold` …) | มี `realm` `ruler` `size` `cheap/dear` `enemyGate` |
| place · ดินแดน | `js/settlements.js` `Settlements.REALMS` | 7 | คีย์ | canon M2/M14 `docs/lore/MAIN-STORY-CANON.md` |
| place · สถานที่ในเมือง | `js/place-catalog.js` `PlaceCatalog.TOWNS` | 10 เมือง | `<town>:<place>` | + ผังที่บันทึกใน `js/game-settings.js` `place-maps-v1` |
| place · ฉากตายตัว | `js/set-pieces.js` `SetPieces.SCENES` | 10 | คีย์ (`dragonLair` …) | บอส/คลื่น/บท |
| character · ชาวเฟิร์นเวล | `js/village-life.js` `VillageLife.P` | 35 | คีย์ (`kier` `marta` …) | ตาราง · นิสัย · ระดับ — ตรวจด้วย `tools/audit-npc-behavior.cjs` |
| character · คนเมือง | `js/settlements.js` `LOCALS` + `LOCAL_ID` | 27 | `<town>.<name>` | ระดับ 3 ส่วนใหญ่ · เสียง `js/village-lines.js` `LOCAL_L0` |
| character · ตัวละครเรื่องหลัก | `js/story-cast.js` `StoryCast.CAST` | 8 | คีย์ | `from` / `early` / ธงย้าย |
| faction | `js/factions.js` `Factions.FACTIONS` | 10 | คีย์ | `TIES` · `TIERS` · ชื่อเสียง |
| item · ของใช้ | `js/adventure-data.js` `ADVENTURE_DATA.CONSUMABLES` | 44 | คีย์ | skill `card-authoring` |
| item · ของขาย/วัตถุดิบ | `ADVENTURE_DATA.GOODS` | 63 | คีย์ | |
| item · การ์ดเหตุการณ์ | `ADVENTURE_DATA.EVENT_CARDS` | 12 | คีย์ | |
| event · ทางแยก ⑂ | `js/crossroads.js` `Crossroads.EVENTS` | 48 | `id` | `from/until/when` · `fallback` · ธง `cr_<id>` — ตรวจด้วย `tools/audit-crossroads.cjs` |
| event · เหตุการณ์ในเมือง | `js/town-events.js` `TownEvents.EVENTS` | 6 | คีย์ | `today()` · `arrive()` |
| event · ข่าว/เหตุชีวิตหมู่บ้าน | `js/village-lines.js` `VillageLines.EVENTS` | 29 ชนิด | ชนิด (`boss:win` …) | อายุข่าว `life` · ความดัง |
| event · ช่วงเรื่องหลัก | `js/main-story.js` `MainStory.STAGES` | 9 | `id` | war / inf ต่อช่วง |
| event · ขั้นเควสหลัก | `js/main-quests.js` `MainQuests.STEPS` | 13 | `id` | ตรวจด้วย `tools/audit-quests.cjs` |

## 2. จุดเชื่อมที่ event ต้องต่อ (ไม่ทำระบบเวลา/เซฟซ้ำ)
- **เวลาและเซฟ:** `js/world-state.js` (`WorldState.game()` · `commit`) — วัน `g.day` นาที `g.minutes` · ธงเรื่อง `MainStory.flag/set`
- **ข่าวและความจำของคน:** `js/village-mind.js` `emit(type, data)` (:70) → ข่าวกระจายตามความดัง × `gossip` · L3/L4
- **F4 ชีวิตหมู่บ้าน + สมุดหมู่บ้าน:** `js/village-journal.js` (คำขอ · ข่าว · ใครออกไปทำงาน)
- **ทางแยก:** `Crossroads.begin/settle/expire` — `expire` คือ fallback ตอนหน้าต่างปิด (v98.1456 ไม่ขึ้นข่าวว่าง)
- **บันทึกเข้า repo:** `js/github-push.js` (ระบบ push ของเอดิเตอร์) — WE4 ต้องใช้ทางนี้หรือ export JSON

## 3. ช่องว่าง (สำหรับ WE2–WE5)
| ประเภท | รายการ | หลักฐาน |
|---|---|---|
| missing | ไม่มีทะเบียนกลางที่รวมทุกชนิดพร้อม `sourceRefs` · `loreStatus` · `readiness` | ข้อมูลกระจาย 12 ไฟล์ตามตารางข้อ 1 |
| missing | ไม่มี validator ข้ามชนิด (event อ้างคน/ที่/ของที่ไม่มี) — มีแต่ตัวตรวจรายชนิด (`audit-crossroads` `audit-quests` `audit-town` `audit-npc-*` `audit-cards`) | `tools/` |
| incomplete | `TownEvents.EVENTS` มี 6 รายการ ไม่มี `from/until` แบบทางแยก | `js/town-events.js` |
| incomplete | คนเมือง (`LOCALS`) ไม่มี id บุคคลในระบบความจำ ยกเว้นผ่าน `LOCAL_ID` | USER-TODO ⑧ "เจ้าหน้าที่สมาคม 4 คน" |
| conflict | สถานะเดียวกันเก็บหลายระบบ (`hurtUntil` · `Injury` · `story.kierHurt` · `inParty`) | `docs/audit/NPC-BEHAVIOR-AUDIT-TH.md` B11 |
| blocked-by-lore | event ระดับโลกที่ต้องการ canon เพิ่ม (ศาสนาศาลเจ้า · ตราแผ่นดิน · ชื่อทางการ M12) | USER-TODO ① ข้อ 128 |
| unknown | เงื่อนไข `when` ของทางแยกเป็นจริงได้ระหว่างเล่นไหม — ยังไม่มีบอทเล่นทั้งเกม | TODO H3 |

## 4. ขั้นถัดไป
WE2 = ไฟล์ `data/world-registry` สร้างจากแหล่งข้อ 1 ด้วยตัวดึง (adapter) ไม่คัดลอกข้อมูลเกม · WE3 = validator อ่าน registry นั้น · WE4 = หน้า Atlas · WE5 = ข้อเสนอเชื่อมเรื่อง (ต้องให้ผู้สร้างยืนยัน)
