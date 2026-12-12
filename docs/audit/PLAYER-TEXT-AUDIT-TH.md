# รายงานข้อความที่ผู้เล่นเห็น + สัญญาเหตุการณ์ (Master Audit ข้อ 3 · HANDOFF H5)

> สร้างโดย `node tools/audit-player-text.cjs --write` · 2026-12-12 · รายงานอย่างเดียว ไม่แก้บท/โค้ดเกม · กฎ+รายการยกเว้นกลาง `tools/lib/bad-text.cjs`

## สรุป
- T ข้อความไทยในข้อมูลเกม 4267 ข้อความ (16 โมดูล) · ข้อความที่ผิดกฎ 1 แบบ · ช่อง {slot} ที่เกมเติมได้ 38 ชื่อ
- V จุดส่งเหตุการณ์ 27 จุด
- U ข้อความไทยที่เขียนในโค้ด (toast · หน้าต่าง · ปุ่ม · ป้าย) 16835 ข้อความใน 294 ไฟล์ (ไม่นับที่ซ้ำกับ T) · โค้ดฝั่งผู้เล่นผิดกฎ 7 (✗ 1 อ่านยืนยันแล้ว · ⚠ 6 ผู้สมัคร/รอตัดสิน) · เครื่องมือผู้สร้าง 994 (ไม่นับ)
- **รวมทุกภาค ✗ 2** · ⚠ 6 (แยกภาคในหัวข้อ T · U · V ด้านล่าง)
- ข้อความที่ตัวจำลองพูดจริง (หลังเติมช่อง) ตรวจในเครื่องมือของมันด้วยกฎเดียวกัน: `tools/audit-npc-situations.cjs` (ช่อง ✗ "ช่องว่างไม่ถูกเติม/ค่าแปลก") · `tools/audit-crossroads.cjs` · `tools/audit-quests.cjs`

## รายการยกเว้น (ตั้งใจเขียนละติน)
- `Aetheryn Studio` — ชื่อสตูดิโอผู้สร้างบนโลโก้หน้าแรก (js/maker-logo.js) — ต้องมาก่อนรายการชื่อตำนาน (มี Aeth)
- `Duum'Lorien|Elu'Mierwaa|Xyriel|Byrexael-Cean|Vaelari|Nul'Duum|Glae|Paelas|Aeth|Veshra|Zern|Wyridean|Serrien` — ชื่อเฉพาะในตำนาน เขียนอักษรละตินตั้งใจ (docs/lore/MAIN-STORY-CANON.md · GATES ancient js/village-lines.js:497)
- `\bMip\b` — ชื่อจิ้งจอก Mip (canon A8)
- `\b(HP|EXP|ATK|DEF|SPD|CT|AP|XP|Lv\.?|Esc|WASD|NPC)\b` — คำย่อบนหน้าจอเกม (ตัวพิมพ์ใหญ่ ไม่ใช่ id)

## T · ข้อความในข้อมูล — ✗ 1
- ✗ คำละตินตัวเล็ก "ranger" (id ดิบ?) · "นูเลทกับทาลชอร์สงบศึกแบบเปราะบาง · ด่านเปิดช้า ๆ ราคาค่อย ๆ กลับ · ผู้อพยพบางส่วนกลับบ้าน " · 1 ที่ (Endings.ENDINGS.third.world) · `js/endings.js:99`

ไม่สแกน (ไม่แสดงต่อผู้เล่น): `q` 5 ข้อความ — คำถามค้างของผู้เขียนบนบท (BEATS) — ไม่มีโค้ดเกมอ่าน `.q`

## U · ข้อความที่เขียนในโค้ด (H5-3)
สแกนทุก `js/*.js` แบบอ่านซอร์ส: ข้อความไทยในสตริง (ตัด ${…} · แท็ก/แอตทริบิวต์ HTML · กฎ CSS — ใน CSS นับแค่ `content:`) ด้วยกฎเดียวกัน · ✗ = อ่านแล้วยืนยันว่าผู้เล่นเห็น · ⚠ = ผู้สมัคร (ยังไม่ได้อ่าน หรือรอผู้ใช้ตัดสินคำ)

- ⚠ คำละตินตัวเล็ก "wand" (id ดิบ?) · "เวทมือเดียว: คทา (wand) · ลูกแก้ว · ตำรา (รออาวุธใหม่ / โค้ด)" — ผู้สมัคร: ยังไม่ได้อ่านยืนยันว่าแสดงต่อผู้เล่น · `js/anim-slot-plan.js:22`
- ⚠ คำละตินตัวเล็ก "dual" (id ดิบ?) · "สนามรบ · ถือ 2 อาวุธ (dual)" — ผู้สมัคร: ยังไม่ได้อ่านยืนยันว่าแสดงต่อผู้เล่น · `js/anim-slot-plan.js:42`
- ⚠ คำละตินตัวเล็ก "wand" (id ดิบ?) · "สนามรบ · ยืนสู้ถือคทา (wand)" — ผู้สมัคร: ยังไม่ได้อ่านยืนยันว่าแสดงต่อผู้เล่น · `js/anim-slot-plan.js:47`
- ⚠ คำละตินตัวเล็ก "wand" (id ดิบ?) · "สนามรบ · ร่ายเวทด้วยคทา (wand)" — ผู้สมัคร: ยังไม่ได้อ่านยืนยันว่าแสดงต่อผู้เล่น · `js/anim-slot-plan.js:48`
- ✗ คำละตินตัวเล็ก "ranger" (id ดิบ?) · "ไม่เข้าข้างแสงหรือเงา · สงบศึกเปราะบาง · ranger กลับป่า" — คำอธิบายตอนจบ `desc` แสดงในหน้าต่าง "จุดตัดสินใจสุดท้าย" (js/world-map.js:773 `esc(o.desc)`) — คำเดียวกับ `world` ของ third (ข้อ "ranger" ใน USER-TODO ⑧) · `js/endings.js:35`
- ⚠ คำละตินตัวเล็ก "fps" (id ดิบ?) · "ชื่อตัวเอก เปลี่ยนชื่อ ความเร็วแอนิเมชันต่อสู้ ปุ่มควบคุมบนจอ (จอยสติ๊ก + ปุ่มคุย) เสียงเอฟเฟกต์ เพล" — อ่านแล้ว: ป้าย "วัดประสิทธิภาพ (fps)" ในหน้าต่างตั้งค่า (js/settings.js:19) ผู้เล่นเห็น — คำเทคนิคตั้งใจหรือเปลี่ยนเป็น "เฟรมต่อวินาที" ให้ผู้ใช้ตัดสิน · `js/settings.js:11`
- ⚠ คำละตินตัวเล็ก "assets" (id ดิบ?) · "ไฟล์ใน assets/audio/bgm" — อ่านแล้ว: หน้าเครดิต (CREDITS js/title-screen.js:42-49) แสดง path ไฟล์แทนชื่อผู้ทำดนตรี — ใส่เครดิตจริงหรือคำไทย ให้ผู้ใช้ตัดสิน · `js/title-screen.js:47`

**ไม่ตัดสิน (ผู้เล่นไม่เห็น):**
- เครื่องมือผู้สร้าง (editor/studio/asset/push/วัดความเร็ว/โหมดแก้ฉาก · attack-profiles ใช้แค่ weapon-anchor-tab.html · asset-manifest = ทะเบียนภาพ): 952 ข้อความ ใน 32 ไฟล์ (asset-animation-review.js · asset-batch.js · asset-manager.js · asset-manifest.js · asset-request.js · asset-studio-browser.js · attack-profiles.js · card-design.js · card-studio.js · depth-style.js · editor-auto.js · editor-deploy-status.js …)
- สำเนาผัง/การตั้งค่าที่ push เป็น JSON (ชื่อสถานที่อยู่ในค่า ไม่ได้แสดงทั้งก้อน): 4 ข้อความ ใน 1 ไฟล์ (game-settings.js)
- หน้าแผนที่เรื่อง story-map.html ของผู้สร้าง: 37 ข้อความ ใน 4 ไฟล์ (realm-proposals.js · story-map-data.js · story-map-geo.js · story-map-world.js)
- หน้าทดลองเอฟเฟกต์ vfx-*-preview.html: 1 ข้อความ ใน 1 ไฟล์ (vfx-melee-gl.js)
- `js/console-ui.js:84` — เมนูระบบแสดงข้อนี้เฉพาะ `RS().tm.dev()` (โหมดนักพัฒนา)
- `js/core.js:4` — ข้อความ Error ภายใน `validateConfig` — ถูก catch แล้วแสดงคำไทย "อ่านข้อมูลการ์ดเดิมไม่ได้…" แทน (js/core.js:6)
- `js/run-slots.js:219` — Time machine เปิดเฉพาะโหมดนักพัฒนา (`tmDev` js/run-slots.js:25)
- `js/story-quests.js:404` — ปุ่ม "ข้ามบทนำ" มีเฉพาะ `projectA.dev` = 1 (js/story-quests.js:374)
- `note` ใน town-enclosure.js 10 ข้อความ — บันทึกที่มาของชนิดรั้ว (canon/ข้อเสนอ) ให้ผู้สร้าง — ไม่มีโค้ดเกมแสดง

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
| sib | ชื่อที่ส่งมา\|ชื่อที่ส่งมา | — |
| (ไม่ส่ง id) | ที่นั่น\|เพื่อนร่วมทาง\|ใครบางคน | — |

### จุดส่งเหตุการณ์ (27)
who/dest/town = ส่ง id · ชื่อ = ส่งชื่อที่แสดงได้คู่กัน (✓ มี · P = ไม่มีชื่อคู่ ต้องเป็น id ใน VillageLife.P (ดูตารางแหล่ง id) · ✗ ไม่มี · — ไม่ได้ส่ง id)

| ที่ | เหตุการณ์ | who→whoName | dest→destName | town→townName |
|---|---|---|---|---|
| `js/card-sources.js:90` | 'train:learn' | P id | — | — |
| `js/place-services.js:194` | 'recruit:join' | P a.id | — | — |
| `js/place-services.js:245` | res.outcome === 'win' ? 'duel:win' : 'du | P a.id | — | — |
| `js/player-shop.js:9` | 'shop:sale' | — | — | — |
| `js/player-shop.js:176` | 'shop:sale' | ✓ n.who \|\| undefined | — | — |
| `js/village-journal.js:54` | e.type | P e.who | — | — |
| `js/village-journal.js:77` | 'want:done' | P id | — | — |
| `js/village-mind.js:209` | 'want:done' | P id | — | — |
| `js/village-mind.js:242` | hurt ? 'job:hurt' : 'job:done' | P id | — | — |
| `js/village-projects.js:25` | 'want:done' | P 'may' | — | — |
| `js/world-map.js:871` | 'story:mipRan' | — | — | — |
| `js/world-map.js:872` | 'story:ending' | — | — | — |
| `js/world-map.js:874` | 'story:stage' | — | — | — |
| `js/world-map.js:903` | 'town:visit' | — | — | ✓ |
| `js/world-map.js:905` | 'town:event' | — | — | — |
| `js/world-map.js:1002` | 'journey:start' | — | ✓ | — |
| `js/world-map.js:1086` | 'night:wisp' | — | — | — |
| `js/world-map.js:1118` | 'chest:found' | — | — | — |
| `js/world-map.js:1145` | 'rest:inn' | — | — | — |
| `js/world-map.js:1165` | 'ruins:explored' | — | — | — |
| `js/world-map.js:1279` | 'camp:ambush' | — | — | — |
| `js/world-map.js:1296` | 'journey:home' | — | — | — |
| `js/world-map.js:1385` | 'party:ko' | ✓ p.key | — | — |
| `js/world-map.js:1388` | 'night:terror' | — | — | — |
| `js/world-map.js:1389` | res.outcome === 'win' ? 'battle:win' : r | — | — | — |
| `js/world-map.js:1390` | res.outcome === 'flee' ? 'battle:flee' : | — | — | — |
| `js/world-map.js:1487` | 'boss:win' | — | ✓ | — |

### ข้อพบ
ไม่พบ

## ⏸ ยังไม่ได้ตรวจ
- ข้อความที่สร้างตอนรัน (ผลทางแยก · บทจาก `run()`) — ส่วนที่ตัวจำลองเล่นได้ตรวจในเครื่องมือของมัน · หน้าจอจริง (ล้นกรอบ/ลำดับ) ต้อง e2e
- who ของผู้ซื้อร้านผู้เล่น (js/player-shop.js:176 ส่ง whoName "ชาวบ้าน" เมื่อไม่มี who) อ่านจากโค้ด ไม่ได้จำลอง
- ภาค U อ่านซอร์สแบบสถิต: ข้อความที่ประกอบจากหลายสตริง (`'…' + x + '…'`) ตรวจทีละชิ้น ไม่เห็นประโยคเต็ม · ข้อความในไฟล์ JSON/HTML (`data/` · `*.html`) ยังไม่ได้สแกน · ไฟล์ "เครื่องมือผู้สร้าง" ตัดสินจากชื่อไฟล์ (`U_DEV_FILES`)
- สะกด/คำผิดภาษาไทย ชื่อเรียกไม่ตรงกันทั้งเกม ข้อความล้นกรอบ — ต้องคนอ่าน (Master Audit ข้อ 3 ส่วนที่เหลือ)
