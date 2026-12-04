# รายงานข้อความที่ผู้เล่นเห็น + สัญญาเหตุการณ์ (Master Audit ข้อ 3 · HANDOFF H5)

> สร้างโดย `node tools/audit-player-text.cjs --write` · 2026-12-04 · รายงานอย่างเดียว ไม่แก้บท/โค้ดเกม · กฎ+รายการยกเว้นกลาง `tools/lib/bad-text.cjs`

## สรุป
- T ข้อความไทยในข้อมูลเกม 4258 ข้อความ (16 โมดูล) · ข้อความที่ผิดกฎ 1 แบบ · ช่อง {slot} ที่เกมเติมได้ 32 ชื่อ
- V จุดส่งเหตุการณ์ 27 จุด · **✗ 2** · ⚠ 0
- ข้อความที่ตัวจำลองพูดจริง (หลังเติมช่อง) ตรวจในเครื่องมือของมันด้วยกฎเดียวกัน: `tools/audit-npc-situations.cjs` (ช่อง ✗ "ช่องว่างไม่ถูกเติม/ค่าแปลก") · `tools/audit-crossroads.cjs` · `tools/audit-quests.cjs`

## รายการยกเว้น (ตั้งใจเขียนละติน)
- `Duum'Lorien|Elu'Mierwaa|Xyriel|Byrexael-Cean|Vaelari|Nul'Duum|Glae|Paelas|Aeth|Veshra|Zern|Wyridean|Serrien` — ชื่อเฉพาะในตำนาน เขียนอักษรละตินตั้งใจ (docs/lore/MAIN-STORY-CANON.md · GATES ancient js/village-lines.js:497)
- `\bMip\b` — ชื่อจิ้งจอก Mip (canon A8)
- `\b(HP|EXP|ATK|DEF|SPD|CT|AP|XP|Lv\.?|Esc|WASD|NPC)\b` — คำย่อบนหน้าจอเกม (ตัวพิมพ์ใหญ่ ไม่ใช่ id)

## T · ข้อความในข้อมูล — ✗ 1
- ✗ คำละตินตัวเล็ก "ranger" (id ดิบ?) · "นูเลทกับทาลชอร์สงบศึกแบบเปราะบาง · ด่านเปิดช้า ๆ ราคาค่อย ๆ กลับ · ผู้อพยพบางส่วนกลับบ้าน " · 1 ที่ (Endings.ENDINGS.third.world) · `js/endings.js:99`

ไม่สแกน (ไม่แสดงต่อผู้เล่น): `q` 5 ข้อความ — คำถามค้างของผู้เขียนบนบท (BEATS) — ไม่มีโค้ดเกมอ่าน `.q`

## V · สัญญาเหตุการณ์
### id ที่ส่งเป็น who มาจากไหน (ต้องอยู่ใน VillageLife.P)
| แหล่ง | id | ไม่อยู่ใน P |
|---|---|---|
| ทีม (party:ko · js/world-map.js:1378 · VillageLife.ALLY_STATS) | 11 | sib |
| รับเข้าทีม/ดวล (js/place-services.js:189 · :240 · VillageLife.RECRUIT) | 10 | — |
| ครูสอนท่า (train:learn · js/card-sources.js:90 · CardSources.TRAINERS) | 3 | — |
| สมุดบันทึกหมู่บ้าน (js/village-journal.js:54 · VillageJournal.EV) | 5 | — |
| id เขียนตรงในจุดส่ง | 1 | — |

### เติมชื่อด้วย VillageMind.fillSlots จริง (ส่ง whoName คู่ไปด้วย)
| id ที่ส่ง | ผล "{who}\|{other}" | id ดิบหลุด |
|---|---|---|
| sib | sib\|sib | ✗ |
| (ไม่ส่ง id) | ที่นั่น\|เพื่อนร่วมทาง\|ใครบางคน | — |

### จุดส่งเหตุการณ์ (27)
who/dest/town = ส่ง id · ชื่อ = ส่งชื่อที่แสดงได้คู่กัน (✓ มี · P = ไม่มีชื่อคู่ ต้องเป็น id ใน VillageLife.P (ดูตารางแหล่ง id) · ✗ ไม่มี · — ไม่ได้ส่ง id)

| ที่ | เหตุการณ์ | who→whoName | dest→destName | town→townName |
|---|---|---|---|---|
| `js/card-sources.js:90` | 'train:learn' | P id | — | — |
| `js/place-services.js:189` | 'recruit:join' | P a.id | — | — |
| `js/place-services.js:240` | res.outcome === 'win' ? 'duel:win' : 'du | P a.id | — | — |
| `js/player-shop.js:9` | 'shop:sale' | — | — | — |
| `js/player-shop.js:176` | 'shop:sale' | ✓ n.who \|\| undefined | — | — |
| `js/village-journal.js:54` | e.type | P e.who | — | — |
| `js/village-journal.js:77` | 'want:done' | P id | — | — |
| `js/village-mind.js:207` | 'want:done' | P id | — | — |
| `js/village-mind.js:240` | hurt ? 'job:hurt' : 'job:done' | P id | — | — |
| `js/village-projects.js:25` | 'want:done' | P 'may' | — | — |
| `js/world-map.js:871` | 'story:mipRan' | — | — | — |
| `js/world-map.js:872` | 'story:ending' | — | — | — |
| `js/world-map.js:874` | 'story:stage' | — | — | — |
| `js/world-map.js:903` | 'town:visit' | — | — | ✓ |
| `js/world-map.js:905` | 'town:event' | — | — | — |
| `js/world-map.js:1002` | 'journey:start' | — | ✓ | — |
| `js/world-map.js:1083` | 'night:wisp' | — | — | — |
| `js/world-map.js:1115` | 'chest:found' | — | — | — |
| `js/world-map.js:1142` | 'rest:inn' | — | — | — |
| `js/world-map.js:1162` | 'ruins:explored' | — | — | — |
| `js/world-map.js:1275` | 'camp:ambush' | — | — | — |
| `js/world-map.js:1290` | 'journey:home' | — | — | — |
| `js/world-map.js:1378` | 'party:ko' | ✓ p.key | — | — |
| `js/world-map.js:1381` | 'night:terror' | — | — | — |
| `js/world-map.js:1382` | res.outcome === 'win' ? 'battle:win' : r | — | — | — |
| `js/world-map.js:1383` | res.outcome === 'flee' ? 'battle:flee' : | — | — | — |
| `js/world-map.js:1480` | 'boss:win' | — | ✓ | — |

### ข้อพบ
- ✗ id "sib" (ทีม (party:ko · js/world-map.js:1378 · VillageLife.ALLY_STATS)) ไม่ใช่ชาวบ้านใน VillageLife.P — VillageMind.fillSlots เติม {who}/{other} เป็น "sib|sib" ไม่ใช้ whoName ที่ส่งมา → ผู้เล่นอ่าน "sib" ในบทชาวบ้าน (ต้นเหตุ: ใช้ `e.who ? nm(e.who)` ก่อน whoName · nm คืน id เมื่อไม่อยู่ใน P) · `js/village-mind.js:148`

## ⏸ ยังไม่ได้ตรวจ
- ข้อความที่สร้างในฟังก์ชัน (ผลทางแยก · บทจาก `run()` · toast ในโค้ด UI) ไม่อยู่ในตารางข้อมูล — ส่วนที่ตัวจำลองเล่นได้ตรวจในเครื่องมือของมัน ส่วน UI ต้อง e2e
- who ของผู้ซื้อร้านผู้เล่น (js/player-shop.js:176 ส่ง whoName "ชาวบ้าน" เมื่อไม่มี who) อ่านจากโค้ด ไม่ได้จำลอง · ข้อความในโมดูลที่ไม่ได้อยู่ในรายการ (UI/toast) ยังไม่ได้สแกน
- สะกด/คำผิดภาษาไทย ชื่อเรียกไม่ตรงกันทั้งเกม ข้อความล้นกรอบ — ต้องคนอ่าน (Master Audit ข้อ 3 ส่วนที่เหลือ)
