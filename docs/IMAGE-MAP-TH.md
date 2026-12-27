# แผนที่รูปภาพทั้งหมดของเกม (สร้างอัตโนมัติ)

> ไฟล์นี้สร้างโดย `node tools/build-image-index.cjs` — อย่าแก้มือ · ดัชนีเต็ม: `data/image-index.js` · กฎหมวดหมู่: `js/image-catalog.js`
> **ภาพทั้งหมด 4960 ไฟล์ (377.7 MB)** — อยู่ในที่เดิม (โค้ด/manifest/เซฟอ้างพาธเหล่านี้) แต่ **ดูและค้นได้ที่เดียว**: Asset Studio → Asset Manager → เลือกหมวดหมู่

## ที่มาของรูป (แหล่งต่าง ๆ) → หมวดเดียว
| แหล่ง | อยู่ที่ | อะไรจัดการ |
|---|---|---|
| ภาพในเกม | `assets/**` | manifest (`data/asset-manifest.json`) ลงทะเบียนเป็น slot + ไฟล์ที่โค้ดอ้างตรง ๆ |
| ภาพจาก Asset Studio | `assets/tactics/imported/**`, `assets/characters/**` | Asset Studio (ท่า/เฟรม) |
| ภาพเวอร์ชันเก่า | `assets/_versions/**` | Asset Studio เก็บไว้ย้อน |
| ภาพสนทนา | `assets/portraits/**` | story-actors.js / story-cast.js |
| แผนที่โลก/เอกสาร | `docs/lore/maps/**` | หน้าแผนที่เส้นเรื่อง |
| เก็บถาวร/ตัวอย่าง | `archive/**`, `_archive/**`, `dev/**`, `tools/out/**` | ไม่ใช้ในเกม |

## จำนวนต่อหมวดหมู่
| หมวดหมู่ | ไฟล์ | ขนาด | โฟลเดอร์หลัก | ลงทะเบียน slot | ไฟล์ซ้ำ (เนื้อหาเหมือนกัน) |
|---|---|---|---|---|---|
| 🗣 ภาพสนทนา (portrait) | 381 | 32.3 MB | `assets/portraits` 378 · `assets/generated-village` 3 | 121 | 4 |
| 🧑‍🎤 ตัวเอก | 1044 | 27.9 MB | `assets/tactics` 752 · `assets/characters` 280 · `assets/source-hd` 8 · `assets/adventurer-sword-idle.webp` 1 | 1012 | 2 |
| 👥 ชาวบ้าน / NPC | 543 | 11.1 MB | `assets/village-town` 542 · `assets/generated-village` 1 | 459 | 22 |
| 🤝 เพื่อนร่วมทีม | 360 | 9.4 MB | `assets/tactics` 196 · `assets/village-town` 160 · `assets/allies` 4 | 360 | 8 |
| 👹 มอนสเตอร์ | 604 | 80.6 MB | `assets/enemies` 604 | 575 | 3 |
| ⚔ ท่าต่อสู้ในสนาม (tactics) | 464 | 14.6 MB | `assets/tactics` 463 · `assets/generated-village` 1 | 361 | 2 |
| 🃏 การ์ด | 491 | 63.0 MB | `assets/cards` 489 · `assets/camp.webp` 1 · `assets/forge.webp` 1 | 391 | 5 |
| 🎛 UI · ไอคอน · เมนู | 332 | 14.3 MB | `assets/ui` 152 · `assets/icons` 138 · `assets/cursor` 37 · `assets/cursor-fantasy-active.png` 1 | 110 | 3 |
| 🏘 หมู่บ้าน · อาคาร · ของตกแต่ง | 251 | 37.6 MB | `assets/village-town` 247 · `assets/objects` 4 | 3 | 2 |
| 🏠 ภายในอาคาร | 121 | 4.1 MB | `assets/interior` 121 | 0 | 0 |
| ⛰ ภูมิประเทศ · แผนที่โลก | 80 | 7.4 MB | `assets/terrain` 39 · `assets/world` 37 · `assets/v03` 3 · `data/world-r20` 1 | 13 | 0 |
| 🌲 ฉากสนามรบ | 10 | 6.1 MB | `assets/scenes` 7 · `assets/home.webp` 1 · `assets/market.webp` 1 · `assets/workshop.webp` 1 | 10 | 0 |
| ✨ เอฟเฟกต์ | 95 | 21.0 MB | `assets/fx` 95 | 8 | 0 |
| 🎒 ไอเทม · อาวุธ · พืชผล | 88 | 7.2 MB | `assets/crops` 36 · `assets/weapons` 35 · `assets/action-chest.webp` 1 · `assets/action-deck.webp` 1 | 33 | 1 |
| 📖 เปิดเรื่อง · อินโทร · ฉาก | 73 | 31.5 MB | `assets/scenes` 33 · `assets/new-game-prologue` 17 · `assets/generated-village` 13 · `assets/intro` 10 | 46 | 0 |
| 🗺 แผนที่โลกในเอกสาร (lore) | 5 | 1.9 MB | `docs/lore` 5 | 0 | 0 |
| 🗄 เก็บถาวร · ชั่วคราว · ตัวอย่าง | 18 | 7.7 MB | `docs/img` 6 · `docs/asset-fit` 3 · `art-production/bram` 2 · `art-production/facing-arrows-4.png` 1 | 0 | 0 |

## หมวดย่อยในแต่ละหมวด

### 🗣 ภาพสนทนา (portrait)
- ตัวเอก · ชาวบ้าน — 332
- ตัวละครเนื้อเรื่อง (4 อารมณ์) — 46
- ภาพสนทนาหมู่บ้าน — 3

### 🧑‍🎤 ตัวเอก
- ท่าตัวเอกที่นำเข้าจากสตูดิโอ — 752
- ลุคตัวเอก (ชาย/หญิง) — 280
- ท่ามือรองตัวเอกหญิง (ต้นฉบับ · ภาพที่เกมใช้อยู่ใน characters/hero-female/stance/) — 8
- ตัวเอก (เดิม) — 2
- ไอคอนสถานที่ / เบ็ดเตล็ด (ระดับบนสุดของ assets) — 2

### 👥 ชาวบ้าน / NPC
- ชาวบ้านในหมู่บ้าน (ท่ายืน/เดิน) — 542
- พนักงานร้านและกิลด์ (atlas) — 1

### 🤝 เพื่อนร่วมทีม
- ภาพหมู่บ้านอื่น ๆ — 160
- ท่าของ bram — 24
- ท่าของ kier — 24
- ท่าของ luna — 24
- ท่าของ mil — 24
- ท่าของ nadia — 20
- ท่าของ olwen — 20
- ท่าของ orla — 20
- ท่าของ ren — 20
- ท่าของ sigrid — 20
- ภาพทีม — 4

### 👹 มอนสเตอร์
- แอนิเมชันมอนสเตอร์ — 429
- มอนสเตอร์ (หน้า/หลัง) — 175

### ⚔ ท่าต่อสู้ในสนาม (tactics)
- ท่าที่นำเข้าจากสตูดิโอ (idle/walk/ท่า) — 323
- ท่าต่อสู้ · อาวุธในมือ — 140
- ของฟาร์มและไอคอน (atlas) — 1

### 🃏 การ์ด
- การ์ด item — 147
- การ์ด skills — 133
- กรอบ · การ์ดทั่วไป — 126
- ภาพการ์ดยูนิต — 60
- การ์ด event — 12
- การ์ด elements — 10
- ไอคอนสถานที่ / เบ็ดเตล็ด (ระดับบนสุดของ assets) — 2
- การ์ด src — 1

### 🎛 UI · ไอคอน · เมนู
- UI — 152
- ไอคอน — 138
- เคอร์เซอร์เกม — 37
- UI / เคอร์เซอร์ — 5

### 🏘 หมู่บ้าน · อาคาร · ของตกแต่ง
- ภาพหมู่บ้านอื่น ๆ — 230
- ของตกแต่ง — 12
- วัตถุ · รั้ว · บ้านจาก Workshop — 4
- อาคาร — 3
- พื้น — 2

### 🏠 ภายในอาคาร
- เฟอร์นิเจอร์ · ของในห้อง — 121

### ⛰ ภูมิประเทศ · แผนที่โลก
- ภูมิประเทศ (สนามรบ) — 39
- วัตถุบนแผนที่โลก — 37
- พื้นหลัง · HUD เก่า — 3
- ข้อมูลพื้นแผนที่โลก 3D — 1

### 🌲 ฉากสนามรบ
- ฉากพื้นที่ — 7
- ไอคอนสถานที่ / เบ็ดเตล็ด (ระดับบนสุดของ assets) — 3

### ✨ เอฟเฟกต์
- เอฟเฟกต์ — 95

### 🎒 ไอเทม · อาวุธ · พืชผล
- พืชผล — 36
- อาวุธ — 35
- ไอเทม · ท่า (ไอคอน) — 15
- ไอคอนสถานที่ / เบ็ดเตล็ด (ระดับบนสุดของ assets) — 2

### 📖 เปิดเรื่อง · อินโทร · ฉาก
- ฉากหลังบทสนทนาตามสถานที่ — 33
- เปิดเรื่อง · อินโทร — 27
- ฉากสนทนาหมู่บ้าน — 13

### 🗺 แผนที่โลกในเอกสาร (lore)
- แผนที่โลกที่เจ้าของวาด — 5

### 🗄 เก็บถาวร · ชั่วคราว · ตัวอย่าง
- art-production (แผ่นสไปรต์ต้นฉบับ) — 8
- asset-fit (ภาพที่ปรับฐานแล้ว รอใช้แทนของเดิม) — 3
- ภาพตัวอย่างถนน WebGL — 3
- ART MASTER สัดส่วนตัวละคร (docs/ART-MASTER-TH.md) — 2
- ภาพตัวอย่างวงฟันดาบ WebGL — 1
- ภาพตัวอย่างโทนสีหลังคา — 1

## ไฟล์ซ้ำที่กินที่มากสุด (เนื้อหาเหมือนกันทุกไบต์ — ตรวจแล้วลบสำเนาได้ ถ้าไม่มีโค้ดอ้างพาธนั้น)
- 0.3 MB เสียไปกับสำเนา 2 ไฟล์: `assets/cards/item/momWater.webp`, `assets/cards/item/tonic.webp`
- 0.2 MB เสียไปกับสำเนา 2 ไฟล์: `assets/portraits/hero-female-calm.webp`, `assets/portraits/hero-female-neutral.webp`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/portraits/hero-male-calm.webp`, `assets/portraits/hero-male-neutral.webp`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/village-town/3d/agrenor-atlas-v1/glow.png`, `assets/village-town/r18d-review/r18-atlas/glow.png`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/tactics/bram_sw_idle.webp`, `assets/village-town/npc/bram/sw-stand.webp`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/tactics/bram_se_idle.webp`, `assets/village-town/npc/bram/se-stand.webp`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/tactics/bram_ne_idle.webp`, `assets/village-town/npc/bram/ne-stand.webp`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/tactics/bram_nw_idle.webp`, `assets/village-town/npc/bram/nw-stand.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/village-town/npc/bram/sw-walk1.webp`, `assets/village-town/npc/bram/sw-walk9.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/tactics/luna_sw_idle.webp`, `assets/village-town/npc/luna/sw-stand.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/tactics/luna_se_idle.webp`, `assets/village-town/npc/luna/se-stand.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/village-town/npc/bram/ne-walk1.webp`, `assets/village-town/npc/bram/ne-walk9.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/tactics/imported/ally-berg-walk-se/frame-11.webp`, `assets/tactics/imported/ally-berg-walk-se/frame-12.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/village-town/npc/bram/sw-walk12.webp`, `assets/village-town/npc/bram/sw-walk4.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/village-town/npc/bram/sw-walk10.webp`, `assets/village-town/npc/bram/sw-walk2.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/village-town/npc/bram/sw-walk11.webp`, `assets/village-town/npc/bram/sw-walk3.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/village-town/npc/bram/ne-walk12.webp`, `assets/village-town/npc/bram/ne-walk4.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/village-town/npc/bram/ne-walk10.webp`, `assets/village-town/npc/bram/ne-walk2.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/cards/portraits/en-pumpkinBoss.webp`, `assets/enemies/pumpkinBoss.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/village-town/npc/bram/ne-walk11.webp`, `assets/village-town/npc/bram/ne-walk3.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/allies/kier.webp`, `assets/tactics/kier_sw_idle.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/cards/portraits/en-pumpkin.webp`, `assets/enemies/pumpkin.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/action-chest.webp`, `assets/icons/menu/treasure.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/favicon.webp`, `assets/icons/menu/map.webp`
- 0.0 MB เสียไปกับสำเนา 2 ไฟล์: `assets/cards/portraits/en-pest.webp`, `assets/enemies/pest.webp`
