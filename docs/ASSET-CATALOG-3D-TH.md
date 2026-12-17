# แคตตาล็อกโมเดล 3D: แต่ละชิ้นเข้ากับที่ไหน (v98.1495 · 16 ธ.ค. 2026)

> ผู้ใช้สั่ง (16 ธ.ค. 2026): "ให้มีระบบรู้เองว่า asset แต่ละอย่างควรเอาไปแต่งกับสถานที่ หรือบ้าน หรืออะไร เพื่อสร้างความหลากหลายให้แต่ละเมือง แต่ไม่หลุดธีมของสถานที่นั้น"
> สถานะ: **เครื่องมือ + ข้อมูล ยังไม่ต่อเข้าตัวสร้างเมือง** (`js/town-builder.js` ยังใช้ภาพ 2D) · ทางต่อเข้าเกมอยู่ข้อ 5

## 1. ไฟล์
| ไฟล์ | หน้าที่ |
|---|---|
| `js/asset-catalog-3d.js` | ข้อมูลแท็กของโมเดล 3D ทุกชิ้นใน repo ภาพ `village-town/3d/` + ตัวเลือก `AssetCatalog3D` (ใช้ได้ทั้งในเบราว์เซอร์และ Node) |
| `tools/test-asset-catalog-3d.cjs` | ตรวจคำแท็ก · โมเดลทุกไฟล์มีแท็ก/แท็กทุกตัวมีไฟล์ · กฎธีมของเมืองจริง · การสุ่มแบบมีเมล็ด |
| `docs/ART-DIRECTION-SETTLEMENTS-TH.md` | ที่มาของ `style` ต่อดินแดน (§3–4) และเมือง→style (§9.1) |

## 2. แท็ก
| แท็ก | ค่า | ความหมาย |
|---|---|---|
| `kind` | `building` `prop` `tree` | ชนิด |
| `role` | house inn shop smith bakery healer market temple guild hall warehouse gate wall fence tower fountain · street light sign work goods yard garden farm water plaza festival military civic · tree | เป็นอะไร (ชื่อบทบาทเดียวกับ TB1 ของ `TOWN-BUILDER-STANDARD-TH.md`) · `festival` = ของงานเทศกาล วางเฉพาะวันที่เมืองจัดงาน · `military` = ของทหาร/ยาม/สงคราม · `civic` = ของการปกครอง กฎหมาย ภาษี |
| `with` | `any` หรือบทบาทอาคาร (smith shop bakery …) | ของชิ้นนี้ใช้แต่งลานของอาคารบทบาทไหน |
| `place` | plaza street market yard-home yard-work garden farm roadside gate waterfront forest-edge camp temple-grounds perimeter (ขอบเมือง: กำแพง รั้วรอบ) | วางในพื้นที่แบบไหนได้ |
| `style` | `common` talchor nuleth nirtal noluth urathal palfren texia | หน้าตาเข้ากับดินแดนไหน · `common` = ของสามัญที่ทุกแดนยืมได้ (ART-DIRECTION §1.5: บ่อน้ำ ลัง ถัง ฟาง เกวียน) |
| `biome` | any temperate snow coast forest swamp mine plain lake | ภูมิประเทศ · **ต้นไม้ต้องระบุจริง ห้าม `any`** |
| `tier` | hamlet village town capital camp | ขนาดชุมชนที่ใช้ได้ (บ้านชาวบ้านเล็กไม่ขึ้นในนครหลวง) |
| `season` | any spring summer autumn winter | ฤดู · เมืองปกติ = summer · เมืองหิมะ = winter · ส่ง `{season}` เปลี่ยนได้ |
| `sig` | true | ของประจำประเภท: วางทุกครั้งที่มีอาคารนั้น (โรงตีเหล็ก → ทั่ง ถังจุ่ม ป้าย) |
| `group` | ชื่อกลุ่ม | รุ่นต่างของสิ่งเดียวกัน (market-a/b/c) · แต่ละเมืองได้ 1 รุ่น เมืองต่างกันได้ต่างรุ่น |
| `max` · `w` · `only` | ตัวเลข · ตัวเลข · รายชื่อเมือง | มากสุดต่อแผนที่ · น้ำหนักสุ่ม · ใช้ได้เฉพาะเมืองนี้ (บ้านตัวเอก = fernvale) |
| `src` | path ภาพ 2D | ภาพต้นทางที่ปั้นตาม |

## 3. กฎธีม (ใน `fits()`)
ชิ้นหนึ่งเข้าเมืองได้เมื่อ **ทุกข้อ** ผ่าน: `only` (ถ้ามี) · `style` มี `common` หรือ style ของเมือง · `biome` มี `any` หรือ biome ของเมือง (หรือ biome ใกล้เคียง: mine→snow · lake/forest/plain→temperate) · `tier` มีขนาดเมือง · `season` มี `any` หรือฤดูของเมือง

ตัวอย่างที่เทสต์ล็อกไว้: เฟิร์นเวลไม่มีสนหิมะ · ด่านเมียร์นูล (หิมะ) มีแต่สน · หลิวขึ้นริมทะเลสาบเท่านั้น · ซากุระขึ้นเฉพาะฤดูใบไม้ผลิ · ต้นไม้ตายไม่ขึ้นในเมืองที่มีคนอยู่ (ART-DIRECTION §1.2 ห้ามดูทรุดโทรม) · ป้ายเหล็กดัดทาลชอร์ไม่ขึ้นในฟาลเฟรน · ตลาดโครงไม้เฟิร์นเวลไม่ขึ้นในนูลาซา

## 4. ใช้งาน
```js
const ctx = AssetCatalog3D.contextFor('northgate')            // { town, style:'talchor', biome:'snow', tier:'town', season:'winter' }
AssetCatalog3D.variant('market', ctx)                          // รุ่นตลาดของเมืองนี้ (คงที่ทุกครั้ง)
AssetCatalog3D.dress('smith', ctx, seed, 3)                    // ของประจำ + ของเติม 3 ชิ้นสำหรับลานโรงตีเหล็ก
AssetCatalog3D.pick({ kind: 'tree', place: 'forest-edge' }, ctx, seed, used)   // ต้นไม้ 1 ต้น · used = Map เก็บที่ใช้แล้ว
```
- สุ่มแบบมีเมล็ด (seed = id เมือง + ย่าน + ช่อง) → ได้เมืองเดิมทุกครั้ง
- `pick` ใช้ของที่ยังไม่ได้ใช้ก่อน แล้วค่อยซ้ำ · เคารพ `max` (ต้นโอ๊กใหญ่ 1 ต้นต่อแผนที่)

## 5. ยังไม่ทำ / ทางต่อเข้าเกม
1. `js/town-builder.js`: ตอนวางอาคาร/ของตกแต่ง เรียก `variant()` `dress()` `pick()` แทนการสุ่มจากภาพ 2D (ต้องรองานเอาโมเดล 3D เข้าแผนที่ · ดู TODO "ชุดชิ้นส่วนอาคาร 3D")
2. ดินแดนที่ยังไม่มีโมเดลของตัวเอง: `nuleth` มีแค่ตลาด/โรงตีเหล็กหิน · `palfren` มีแค่บ้านปูน · `nirtal` `noluth` `urathal` `texia` ยังไม่มีอาคารเลย → `variant()` คืน `null` = ให้ใช้ตัวแทนวาดด้วยโค้ดเดิม
3. ของประจำถนนของแต่ละดินแดน (ART-DIRECTION §3 "ของประจำถนน") ยังไม่มีโมเดล
4. เพิ่มโมเดลใหม่ = เพิ่มแถวใน `js/asset-catalog-3d.js` ในคอมมิตเดียวกัน (เทสต์จะล้มถ้ามีไฟล์ใน `village-town/3d/` ที่ไม่มีแท็ก)

- ชุดที่ 3 (v98.1497): อาคารเลคเคนโฮลด์ ธอร์นวอตช์ ทาลเมียร์ วิลโลว์ชอร์ และโรงสี · เมือง `talmir` = ป้อมท่าข้ามแม่น้ำ (biome temperate · tier town) · อาคารเฉพาะที่ไม่ได้ประกอบจาก kit อยู่ใน `tools/buildings/towns3.py`

- ชุดที่ 4 (v98.1498): กำแพง รั้ว ประตู `wall-*` จาก `tools/buildings/walls.py` · ชิ้นตรงยาว 4 ม. ต่อกันเป็นแนวได้ (หัวท้ายชนกันพอดี เสาอยู่ปลายด้านตะวันตก) · หอ/ป้อมวางที่รอยต่อ · ประตูธีมเลือกตาม biome ของเมือง (mine forest swamp coast snow) · `wall-gate-ruins` ใช้กับซากโบราณ (tier camp) ไม่ใช่ประตูเมืองที่มีคนอยู่
