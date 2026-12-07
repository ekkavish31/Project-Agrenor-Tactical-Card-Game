# แผนที่รูปภาพทั้งหมดของเกม (สร้างอัตโนมัติ)

> ไฟล์นี้สร้างโดย `node tools/build-image-index.cjs` — อย่าแก้มือ · ดัชนีเต็ม: `data/image-index.js` · กฎหมวดหมู่: `js/image-catalog.js`
> **ภาพทั้งหมด 6878 ไฟล์ (549.6 MB)** — อยู่ในที่เดิม (โค้ด/manifest/เซฟอ้างพาธเหล่านี้) แต่ **ดูและค้นได้ที่เดียว**: Asset Studio → Asset Manager → เลือกหมวดหมู่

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
| 🗣 ภาพสนทนา (portrait) | 257 | 35.7 MB | `assets/portraits` 254 · `assets/generated-village` 3 | 121 | 4 |
| 🧑‍🎤 ตัวเอก | 2795 | 104.4 MB | `assets/tactics` 2734 · `assets/characters` 56 · `assets/adventurer-sword-idle.webp` 1 · `assets/adventurer-unarmed-idle.webp` 1 | 2699 | 370 |
| 👥 ชาวบ้าน / NPC | 537 | 16.0 MB | `assets/village-town` 536 · `assets/generated-village` 1 | 453 | 39 |
| 🤝 เพื่อนร่วมทีม | 360 | 12.6 MB | `assets/tactics` 196 · `assets/village-town` 160 · `assets/allies` 4 | 360 | 18 |
| 👹 มอนสเตอร์ | 599 | 79.8 MB | `assets/enemies` 599 | 560 | 14 |
| ⚔ ท่าต่อสู้ในสนาม (tactics) | 745 | 36.7 MB | `assets/tactics` 737 · `assets/objects` 7 · `assets/generated-village` 1 | 643 | 33 |
| 🃏 การ์ด | 252 | 50.1 MB | `assets/cards` 250 · `assets/camp.webp` 1 · `assets/forge.webp` 1 | 245 | 5 |
| 🎛 UI · ไอคอน · เมนู | 341 | 16.4 MB | `assets/ui` 158 · `assets/icons` 138 · `assets/cursor` 37 · `assets/cursor-fantasy-active.png` 1 | 114 | 5 |
| 🏘 หมู่บ้าน · อาคาร · ของตกแต่ง | 210 | 34.6 MB | `assets/village-town` 195 · `assets/objects` 15 | 33 | 8 |
| 🏠 ภายในอาคาร | 185 | 6.3 MB | `assets/interior` 185 | 0 | 0 |
| ⛰ ภูมิประเทศ · แผนที่โลก | 118 | 9.5 MB | `assets/terrain` 77 · `assets/world` 37 · `assets/v03` 4 | 14 | 2 |
| 🌲 ฉากสนามรบ | 10 | 6.1 MB | `assets/scenes` 7 · `assets/home.webp` 1 · `assets/market.webp` 1 · `assets/workshop.webp` 1 | 10 | 0 |
| ✨ เอฟเฟกต์ | 97 | 21.0 MB | `assets/fx` 97 | 8 | 0 |
| 🎒 ไอเทม · อาวุธ · พืชผล | 62 | 5.7 MB | `assets/crops` 36 · `assets/weapons` 8 · `assets/action-chest.webp` 1 · `assets/action-deck.webp` 1 | 26 | 1 |
| 📖 เปิดเรื่อง · อินโทร · ฉาก | 73 | 84.0 MB | `assets/scenes` 33 · `assets/new-game-prologue` 17 · `assets/generated-village` 13 · `assets/intro` 10 | 46 | 0 |
| 🗺 แผนที่โลกในเอกสาร (lore) | 5 | 1.9 MB | `docs/lore` 5 | 0 | 0 |
| 🕘 ประวัติเวอร์ชัน (เก็บไว้ย้อน) | 213 | 18.6 MB | `assets/_versions` 213 | 0 | 43 |
| 🗄 เก็บถาวร · ชั่วคราว · ตัวอย่าง | 19 | 10.3 MB | `docs/img` 4 · `docs/asset-fit` 3 · `art-production/bram` 2 · `art-production/facing-arrows-4.png` 1 | 0 | 0 |

## หมวดย่อยในแต่ละหมวด

### 🗣 ภาพสนทนา (portrait)
- ตัวเอก · ชาวบ้าน — 208
- ตัวละครเนื้อเรื่อง (4 อารมณ์) — 46
- ภาพสนทนาหมู่บ้าน — 3

### 🧑‍🎤 ตัวเอก
- ท่าตัวเอกที่นำเข้าจากสตูดิโอ — 2734
- ลุคตัวเอก (ชาย/หญิง) — 56
- ตัวเอก (เดิม) — 3
- ไอคอนสถานที่ / เบ็ดเตล็ด (ระดับบนสุดของ assets) — 2

### 👥 ชาวบ้าน / NPC
- ชาวบ้านในหมู่บ้าน (ท่ายืน/เดิน) — 536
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
- แอนิเมชันมอนสเตอร์ — 442
- มอนสเตอร์ (หน้า/หลัง) — 157

### ⚔ ท่าต่อสู้ในสนาม (tactics)
- ท่าที่นำเข้าจากสตูดิโอ (idle/walk/ท่า) — 492
- ท่าต่อสู้ · อาวุธในมือ — 245
- วัตถุ · รั้ว · บ้านจาก Workshop — 7
- ของฟาร์มและไอคอน (atlas) — 1

### 🃏 การ์ด
- การ์ด skills — 70
- ภาพการ์ดยูนิต — 63
- กรอบ · การ์ดทั่วไป — 55
- การ์ด item — 39
- การ์ด event — 12
- การ์ด elements — 10
- ไอคอนสถานที่ / เบ็ดเตล็ด (ระดับบนสุดของ assets) — 2
- การ์ด src — 1

### 🎛 UI · ไอคอน · เมนู
- UI — 158
- ไอคอน — 138
- เคอร์เซอร์เกม — 37
- UI / เคอร์เซอร์ — 8

### 🏘 หมู่บ้าน · อาคาร · ของตกแต่ง
- ของตกแต่ง — 66
- ภาพหมู่บ้านอื่น ๆ — 51
- อาคาร — 41
- ขอบ — 24
- วัตถุ · รั้ว · บ้านจาก Workshop — 15
- พื้น — 13

### 🏠 ภายในอาคาร
- เฟอร์นิเจอร์ · ของในห้อง — 185

### ⛰ ภูมิประเทศ · แผนที่โลก
- ภูมิประเทศ (สนามรบ) — 77
- วัตถุบนแผนที่โลก — 37
- พื้นหลัง · HUD เก่า — 4

### 🌲 ฉากสนามรบ
- ฉากพื้นที่ — 7
- ไอคอนสถานที่ / เบ็ดเตล็ด (ระดับบนสุดของ assets) — 3

### ✨ เอฟเฟกต์
- เอฟเฟกต์ — 97

### 🎒 ไอเทม · อาวุธ · พืชผล
- พืชผล — 36
- ไอเทม · ท่า (ไอคอน) — 16
- อาวุธ — 8
- ไอคอนสถานที่ / เบ็ดเตล็ด (ระดับบนสุดของ assets) — 2

### 📖 เปิดเรื่อง · อินโทร · ฉาก
- ฉากหลังบทสนทนาตามสถานที่ — 33
- เปิดเรื่อง · อินโทร — 27
- ฉากสนทนาหมู่บ้าน — 13

### 🗺 แผนที่โลกในเอกสาร (lore)
- แผนที่โลกที่เจ้าของวาด — 5

### 🕘 ประวัติเวอร์ชัน (เก็บไว้ย้อน)
- ประวัติของ slot — 213

### 🗄 เก็บถาวร · ชั่วคราว · ตัวอย่าง
- art-production (แผ่นสไปรต์ต้นฉบับ) — 8
- asset-fit (ภาพที่ปรับฐานแล้ว รอใช้แทนของเดิม) — 3
- ภาพตัวอย่างถนน WebGL — 3
- dev — 2
- ภาพตัวอย่างวงฟันดาบ WebGL — 1
- ภาพตัวอย่างโทนสีหลังคา — 1
- ไฟล์ระดับบนสุดของรีโป — 1

## ไฟล์ซ้ำที่กินที่มากสุด (เนื้อหาเหมือนกันทุกไบต์ — ตรวจแล้วลบสำเนาได้ ถ้าไม่มีโค้ดอ้างพาธนั้น)
- 0.8 MB เสียไปกับสำเนา 3 ไฟล์: `assets/objects/_workshop/iron-fence3-corner/L0.webp`, `assets/objects/_workshop/iron-fence4-corner-new-2/L0.webp`, `assets/objects/_workshop/iron-fence4-corner-new/L0.webp`
- 0.5 MB เสียไปกับสำเนา 6 ไฟล์: `assets/_versions/unified/mw02nwy3/tactics-bram-sw-idle.png`, `assets/_versions/unified/mw0uam46/tactics-bram-sw-idle.png`, `assets/_versions/unified/mw0uc858/tactics-bram-sw-idle.png` …
- 0.4 MB เสียไปกับสำเนา 4 ไฟล์: `assets/_versions/tactics-sigrid-se-idle/mw4gjiin-xa7u.webp`, `assets/_versions/unified/mw4fxa65/tactics-sigrid-se-idle.png`, `assets/_versions/unified/mw4guele/tactics-sigrid-se-idle.png` …
- 0.4 MB เสียไปกับสำเนา 4 ไฟล์: `assets/_versions/tactics-sigrid-sw-idle/mw4gjiin-xa7u.webp`, `assets/_versions/unified/mw4fxf1j/tactics-sigrid-sw-idle.png`, `assets/_versions/unified/mw4gudb7/tactics-sigrid-sw-idle.png` …
- 0.4 MB เสียไปกับสำเนา 2 ไฟล์: `assets/tactics/props/large/ancient-tree.webp`, `assets/village-town/nature/old-oak.webp`
- 0.3 MB เสียไปกับสำเนา 2 ไฟล์: `assets/cards/item/momWater.webp`, `assets/cards/item/tonic.webp`
- 0.2 MB เสียไปกับสำเนา 2 ไฟล์: `assets/_versions/bandit-before-ground-v98.317/se-walk.webp`, `assets/enemies/animations/bandit/se-walk.webp`
- 0.2 MB เสียไปกับสำเนา 2 ไฟล์: `assets/_versions/bandit-before-ground-v98.317/ne-walk.webp`, `assets/enemies/animations/bandit/ne-walk.webp`
- 0.2 MB เสียไปกับสำเนา 2 ไฟล์: `assets/tactics/tree.webp`, `assets/village-town/nature/broadleaf.webp`
- 0.2 MB เสียไปกับสำเนา 2 ไฟล์: `assets/portraits/hero-female-calm.webp`, `assets/portraits/hero-female-neutral.webp`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/portraits/hero-male-calm.webp`, `assets/portraits/hero-male-neutral.webp`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/_versions/unified/mvvihj13/tactics-bram-sw-idle.png`, `assets/_versions/unified/mvvj6rqu/tactics-bram-sw-idle.png`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/tactics/props/pine.webp`, `assets/village-town/nature/pine.webp`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/ui/bookturn/turn-01.webp`, `assets/ui/bookturn/turn-20.webp`
- 0.1 MB เสียไปกับสำเนา 3 ไฟล์: `assets/tactics/imported/strike-sw-mw4kvsmf-i3pm/frame-01.webp`, `assets/tactics/imported/strike-sw-mw4kvvuh-sbyz/frame-01.webp`, `assets/tactics/imported/strike-sw-mw4kyto8-bdbh/frame-01.webp`
- 0.1 MB เสียไปกับสำเนา 3 ไฟล์: `assets/tactics/imported/hit-sw-mw4kvsmf-i3pm/frame-01.webp`, `assets/tactics/imported/hit-sw-mw4kvvuh-sbyz/frame-01.webp`, `assets/tactics/imported/hit-sw-mw4kyto8-bdbh/frame-01.webp`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/tactics/luna_se_idle.webp`, `assets/village-town/npc/luna/se-stand.webp`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/tactics/luna_sw_idle.webp`, `assets/village-town/npc/luna/sw-stand.webp`
- 0.1 MB เสียไปกับสำเนา 3 ไฟล์: `assets/_versions/studio-hero-sw-windup-mw4kyto8-bdbh-1/20261112-162121.webp`, `assets/tactics/imported/windup-sw-mw4kvsmf-i3pm/frame-01.webp`, `assets/tactics/imported/windup-sw-mw4kvvuh-sbyz/frame-01.webp`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/_versions/tactics-luna-ne-idle/mw4lke3k-07cw.webp`, `assets/village-town/npc/luna/ne-stand.webp`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/_versions/tactics-luna-nw-idle/mw4lke3k-07cw.webp`, `assets/village-town/npc/luna/nw-stand.webp`
- 0.1 MB เสียไปกับสำเนา 3 ไฟล์: `assets/tactics/imported/guard-sw-mw4kvsmf-i3pm/frame-01.webp`, `assets/tactics/imported/guard-sw-mw4kvvuh-sbyz/frame-01.webp`, `assets/tactics/imported/guard-sw-mw4kyto8-bdbh/frame-01.webp`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/_versions/tactics-luna-sw-strike/mw4ljq4h-v3p5.webp`, `assets/_versions/unified/mw0vms6b/tactics-luna-sw-strike.png`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/_versions/tactics-luna-sw-windup/mw4ljq4h-v3p5.webp`, `assets/_versions/unified/mw0vmm1z/tactics-luna-sw-windup.png`
- 0.1 MB เสียไปกับสำเนา 2 ไฟล์: `assets/_versions/tactics-luna-ne-windup/mw4lke3k-07cw.webp`, `assets/_versions/unified/mw0vmp2q/tactics-luna-ne-windup.png`
