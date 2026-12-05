# Prompt เจนภาพอาคารทาลชอร์ — พร้อมสั่ง (5 ธ.ค. 2026)

> ✅ **เจนครบทั้ง 30 หลังแล้ว** (v98.1435–1437 · session อื่น วางไฟล์ครบทุกชื่อ) — เก็บไฟล์นี้ไว้เป็นต้นแบบ prompt ถ้าจะเจนหลังใหม่หรือแก้หลังเดิม

ประกอบจาก `docs/ART-DIRECTION-SETTLEMENTS-TH.md` (หัว prompt ข้อ 5 · REALM STYLE R1 · ข้อ 6.1) และ `docs/ART-SETTLEMENTS-GAZETTEER-TH.md` · ก๊อปทั้งกล่องไปวางได้เลย

## วิธีสั่ง
- **แนบภาพอ้างอิง 2 ภาพทุกครั้ง:** `assets/village-town/inn.webp` + `assets/village-town/buildings/house-02.webp` (มุมกล้อง สเกล วัสดุ) · ถ้าเป็นอาคารเมืองใหญ่แนบ `assets/village-town/temple.webp` เพิ่มได้
- **ขนาด/ฐาน:** วางทาบแม่แบบ `assets/village-town/templates/<ตามที่ระบุ>.webp` เพื่อเช็กมุม 2:1 · หลังได้ภาพ ทำตาม skill `asset-fit` (3 จุดฐาน · กรอบฟ้า/แดง · ประตู)
- **พื้นเขียว `#00FF00`** · ไม่มีตัวหนังสือ/ตรา · ธงเป็นผ้าน้ำเงินเปล่า (ตราแผ่นดินยังไม่ตัดสิน)
- **ห้าม (lore):** เครื่องจักร/แสงผลึกสีม่วง · ตราราชวงศ์ · อาคารพัง/ยากจน
- เจนเสร็จ: วางไฟล์ตามชื่อในหัวข้อ แล้วบอก AI ว่า "วางภาพ … แล้ว" เพื่อผูกเข้าเกม

## สรุป
| ชุด | จำนวน | ทำไม |
|---|---|---|
| **0 · ช่องว่างในเกมตอนนี้** (ลบ v98.1428) | 18 (บ้าน 8 + อาคารเมือง 10) | ในเกมเป็นอาคารโค้ดแทนอยู่ — ทำก่อน |
| **2 · ทาลชอร์ที่ยังขาด** | 12 | แลนด์มาร์กชอราซา · ค่ายทหาร · ป้อม · โรงสี ฯลฯ — ยังไม่มีที่ใช้ในเกม ต้องผูกทีหลัง |

---
## ชุด 0 · ช่องว่างในเกมตอนนี้ (ทำก่อน)

### 1. บ้านชาวบ้าน (M) — เฟิร์นเวล · บรู๊คเมียร์ · วิลโลว์ชอร์
- ไฟล์: `assets/village-town/buildings/npc-house-1.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ตั้ง `NPC_HOUSE_ART=true` ใน `village-town.html` เมื่อครบ 8 แบบ · ตำแหน่งปล่องควัน (`NPC_HOUSE_SPEC[].ch`) ต้องวัดใหม่ตามภาพใหม่
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 3x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: villager house — village — one-and-a-half storey cottage, gable roof with one dormer, stone chimney on the right side, small vegetable bed and a woodpile by the left wall. Different from the other seven villager houses in shape and roof.
```

### 2. บ้านชาวบ้าน (S) — เฟิร์นเวล · บรู๊คเมียร์ · วิลโลว์ชอร์
- ไฟล์: `assets/village-town/buildings/npc-house-2.webp` · แม่แบบ `iso-small`
- วางแล้ว: ตั้ง `NPC_HOUSE_ART=true` ใน `village-town.html` เมื่อครบ 8 แบบ · ตำแหน่งปล่องควัน (`NPC_HOUSE_SPEC[].ch`) ต้องวัดใหม่ตามภาพใหม่
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 2x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: villager house — village — small single-storey cottage, steep hipped roof, stone chimney at the back-left, flower boxes under the shutters. Different from the other seven villager houses in shape and roof.
```

### 3. บ้านชาวบ้าน (S) — เฟิร์นเวล · บรู๊คเมียร์ · วิลโลว์ชอร์
- ไฟล์: `assets/village-town/buildings/npc-house-3.webp` · แม่แบบ `iso-small`
- วางแล้ว: ตั้ง `NPC_HOUSE_ART=true` ใน `village-town.html` เมื่อครบ 8 แบบ · ตำแหน่งปล่องควัน (`NPC_HOUSE_SPEC[].ch`) ต้องวัดใหม่ตามภาพใหม่
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 2x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: villager house — village — single-storey cottage with a lean-to tool shed on the left side, gable roof, chimney at the back-right, a bench by the door. Different from the other seven villager houses in shape and roof.
```

### 4. บ้านชาวบ้าน (M) — เฟิร์นเวล · บรู๊คเมียร์ · วิลโลว์ชอร์
- ไฟล์: `assets/village-town/buildings/npc-house-4.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ตั้ง `NPC_HOUSE_ART=true` ใน `village-town.html` เมื่อครบ 8 แบบ · ตำแหน่งปล่องควัน (`NPC_HOUSE_SPEC[].ch`) ต้องวัดใหม่ตามภาพใหม่
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 3x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: villager house — village — two-storey house with the upper floor jettied out over the front, gable roof, stone chimney on the left side, laundry line between two posts. Different from the other seven villager houses in shape and roof.
```

### 5. บ้านชาวบ้าน (S) — เฟิร์นเวล · บรู๊คเมียร์ · วิลโลว์ชอร์
- ไฟล์: `assets/village-town/buildings/npc-house-5.webp` · แม่แบบ `iso-small`
- วางแล้ว: ตั้ง `NPC_HOUSE_ART=true` ใน `village-town.html` เมื่อครบ 8 แบบ · ตำแหน่งปล่องควัน (`NPC_HOUSE_SPEC[].ch`) ต้องวัดใหม่ตามภาพใหม่
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 2x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: villager house — village — compact two-storey narrow house, tall gable, small covered porch over the door, chimney at the back-right, herb pots on the step. Different from the other seven villager houses in shape and roof.
```

### 6. บ้านชาวบ้าน (M) — เฟิร์นเวล · บรู๊คเมียร์ · วิลโลว์ชอร์
- ไฟล์: `assets/village-town/buildings/npc-house-6.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ตั้ง `NPC_HOUSE_ART=true` ใน `village-town.html` เมื่อครบ 8 แบบ · ตำแหน่งปล่องควัน (`NPC_HOUSE_SPEC[].ch`) ต้องวัดใหม่ตามภาพใหม่
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 3x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: villager house — village — L-shaped one-and-a-half storey farmhouse, two crossing gable roofs, big stone chimney at the inside corner, a small fenced yard with a water barrel. Different from the other seven villager houses in shape and roof.
```

### 7. บ้านชาวบ้าน (M) — เฟิร์นเวล · บรู๊คเมียร์ · วิลโลว์ชอร์
- ไฟล์: `assets/village-town/buildings/npc-house-7.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ตั้ง `NPC_HOUSE_ART=true` ใน `village-town.html` เมื่อครบ 8 แบบ · ตำแหน่งปล่องควัน (`NPC_HOUSE_SPEC[].ch`) ต้องวัดใหม่ตามภาพใหม่
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 3x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: villager house — village — single-storey long house with a wide front porch on wooden posts, hipped roof, chimney in the middle, firewood stacked under the porch. Different from the other seven villager houses in shape and roof.
```

### 8. บ้านชาวบ้าน (L) — เฟิร์นเวล · บรู๊คเมียร์ · วิลโลว์ชอร์
- ไฟล์: `assets/village-town/buildings/npc-house-8.webp` · แม่แบบ `iso-large`
- วางแล้ว: ตั้ง `NPC_HOUSE_ART=true` ใน `village-town.html` เมื่อครบ 8 แบบ · ตำแหน่งปล่องควัน (`NPC_HOUSE_SPEC[].ch`) ต้องวัดใหม่ตามภาพใหม่
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 3x3 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: villager house — village — the largest family house: two full storeys, hipped roof with two dormers, two stone chimneys, a small stable door on the side and a well-kept front garden. Different from the other seven villager houses in shape and roof.
```

### 9. โรงเตี๊ยมคนงาน — ดีปแคร์น
- ไฟล์: `assets/village-town/buildings/towns/deepcairn-inn.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ใน `js/town-walk-maps.js` เปลี่ยน `TEMP(…)` ของสถานีนี้เป็น `'img:assets/village-town/buildings/towns/deepcairn-inn.webp'`
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 3x3 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: workers' inn — village (mining foothills) — two-storey inn on an extra-high grey stone base (the mining village builds higher stone bases than elsewhere), half-timber upper floor, a hanging wrought-iron sign shaped like a cup, a covered bench porch where miners take off muddy boots, lanterns by the door Light snow on the roof ridges and window sills, frost on the stones (the building itself is the same warm Talchor style; snow is weather, not a different style).
```

### 10. ร้านเสบียงคนงาน — ดีปแคร์น
- ไฟล์: `assets/village-town/buildings/towns/deepcairn-shop.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ใน `js/town-walk-maps.js` เปลี่ยน `TEMP(…)` ของสถานีนี้เป็น `'img:assets/village-town/buildings/towns/deepcairn-shop.webp'`
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 3x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: miners' supply shop — village (mining foothills) — one-and-a-half storey shop on a high stone base, wide front counter window with a blue cloth awning, coils of rope, lamps, picks and sacks displayed outside, wrought-iron sign shaped like a lantern Light snow on the roof ridges and window sills, frost on the stones (the building itself is the same warm Talchor style; snow is weather, not a different style).
```

### 11. บ้านหัวหน้าหมู่บ้าน — ดีปแคร์น
- ไฟล์: `assets/village-town/buildings/towns/deepcairn-hall.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ใน `js/town-walk-maps.js` เปลี่ยน `TEMP(…)` ของสถานีนี้เป็น `'img:assets/village-town/buildings/towns/deepcairn-hall.webp'`
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 3x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: village headman's house — village (mining foothills) — sturdy two-storey house on a high stone base, a little more prominent than the cottages, a small bell above the door and a notice board beside it Light snow on the roof ridges and window sills, frost on the stones (the building itself is the same warm Talchor style; snow is weather, not a different style).
```

### 12. กองบัญชาการด่าน — ด่านเมียร์นูล
- ไฟล์: `assets/village-town/buildings/towns/northgate-hall.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ใน `js/town-walk-maps.js` เปลี่ยน `TEMP(…)` ของสถานีนี้เป็น `'img:assets/village-town/buildings/towns/northgate-hall.webp'`
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 3x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: border garrison command house — town (mountain pass fort) — solid two-storey dressed-stone building with a slate-grey roof instead of clay tiles, narrow windows, a plain blue banner on a pole, a sentry box by the door Light snow on the roof ridges and window sills, frost on the stones (the building itself is the same warm Talchor style; snow is weather, not a different style).
```

### 13. คลังเสบียงหลวง — ด่านเมียร์นูล
- ไฟล์: `assets/village-town/buildings/towns/northgate-depot.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ใน `js/town-walk-maps.js` เปลี่ยน `TEMP(…)` ของสถานีนี้เป็น `'img:assets/village-town/buildings/towns/northgate-depot.webp'`
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 3x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: royal supply depot — town (mountain pass fort) — stone storehouse with wide double doors, a loading platform, supply crates marked with a blue stripe and grain sacks stacked outside Light snow on the roof ridges and window sills, frost on the stones (the building itself is the same warm Talchor style; snow is weather, not a different style).
```

### 14. โรงเตี๊ยมใต้กำแพง — ด่านเมียร์นูล
- ไฟล์: `assets/village-town/buildings/towns/northgate-inn.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ใน `js/town-walk-maps.js` เปลี่ยน `TEMP(…)` ของสถานีนี้เป็น `'img:assets/village-town/buildings/towns/northgate-inn.webp'`
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 3x3 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: inn under the pass wall — town (mountain pass fort) — two-storey travellers' inn on a stone ground floor, half-timber upper floor, wrought-iron cup sign, a covered yard for carts at the side Light snow on the roof ridges and window sills, frost on the stones (the building itself is the same warm Talchor style; snow is weather, not a different style).
```

### 15. ค่ายผู้อพยพ — ด่านเมียร์นูล
- ไฟล์: `assets/village-town/buildings/towns/northgate-camp.webp` · แม่แบบ `iso-small`
- วางแล้ว: ใน `js/town-walk-maps.js` เปลี่ยน `TEMP(…)` ของสถานีนี้เป็น `'img:assets/village-town/buildings/towns/northgate-camp.webp'`
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 2x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: refugee camp shelter — temporary camp — a neat cluster of two clean canvas tents and a timber-framed communal shelter with a plank roof, a cooking fire pit with a pot, blankets folded on crates; orderly and cared for by the kingdom, not squalid (tents are allowed here because it is a temporary camp) Light snow on the roof ridges and window sills, frost on the stones (the building itself is the same warm Talchor style; snow is weather, not a different style).
```

### 16. โรงเตี๊ยมริมจัตุรัส — ชอราซา
- ไฟล์: `assets/village-town/buildings/towns/lakenhold-inn.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ใน `js/town-walk-maps.js` เปลี่ยน `TEMP(…)` ของสถานีนี้เป็น `'img:assets/village-town/buildings/towns/lakenhold-inn.webp'`
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 3x3 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: square-side inn — city (royal capital) — three-storey inn of dressed stone on the ground floor and half-timber above, tall windows with blue shutters, a wrought-iron cup sign, a small terrace with tables in front
```

### 17. ร้านค้าในย่าน — ชอราซา
- ไฟล์: `assets/village-town/buildings/towns/lakenhold-shop.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ใน `js/town-walk-maps.js` เปลี่ยน `TEMP(…)` ของสถานีนี้เป็น `'img:assets/village-town/buildings/towns/lakenhold-shop.webp'`
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 3x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: district shop — city (royal capital) — narrow three-storey townhouse with a shop front on the stone ground floor, display window and a blue cloth awning, goods crates by the door
```

### 18. โรงเตี๊ยมพราน — ธอร์นวอตช์
- ไฟล์: `assets/village-town/buildings/towns/thornwatch-inn.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ใน `js/town-walk-maps.js` เปลี่ยน `TEMP(…)` ของสถานีนี้เป็น `'img:assets/village-town/buildings/towns/thornwatch-inn.webp'`
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 3x3 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: hunters' lodge inn — guild camp in the forest — sturdy log lodge (NOT plaster half-timber: this camp builds with logs) with a plank roof, antlers above the door, pelts drying on a rack, a lantern and a bench on the porch, still neat and well built
```

---
## ชุด 2 · ทาลชอร์ที่ยังขาด

### 19. หอคอยเวท (แลนด์มาร์ก) — ชอราซา
- ไฟล์: `assets/village-town/buildings/towns/lakenhold-arcane-tower.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ยังไม่มีที่ใช้ในเกม — วางไฟล์แล้วบอก AI ให้ผูกเข้าเมือง (town-authoring / town-builder)
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 2x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: arcane tower — city — tall slender dressed-stone tower with a blue slate conical roof, warm-lit lancet windows, small balconies. No purple crystals, no glowing machinery.
```

### 20. พิพิธภัณฑ์ (แลนด์มาร์ก) — ชอราซา
- ไฟล์: `assets/village-town/buildings/towns/lakenhold-museum.webp` · แม่แบบ `iso-large`
- วางแล้ว: ยังไม่มีที่ใช้ในเกม — วางไฟล์แล้วบอก AI ให้ผูกเข้าเมือง (town-authoring / town-builder)
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 4x3 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: museum — city — wide stone hall with a colonnaded front, broad steps, blue-grey slate roof. No crests or emblems on the pediment.
```

### 21. บ้านแถว 3 ชั้น (แบบ A) — ชอราซา
- ไฟล์: `assets/village-town/buildings/towns/lakenhold-rowhouse-a.webp` · แม่แบบ `iso-small`
- วางแล้ว: ยังไม่มีที่ใช้ในเกม — วางไฟล์แล้วบอก AI ให้ผูกเข้าเมือง (town-authoring / town-builder)
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 1x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: city row house — city — three-storey narrow half-timber house on a stone ground floor with a shop front; cream plaster, orange-red tiles
```

### 22. บ้านแถว 3 ชั้น (แบบ B) — ชอราซา
- ไฟล์: `assets/village-town/buildings/towns/lakenhold-rowhouse-b.webp` · แม่แบบ `iso-small`
- วางแล้ว: ยังไม่มีที่ใช้ในเกม — วางไฟล์แล้วบอก AI ให้ผูกเข้าเมือง (town-authoring / town-builder)
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 1x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: city row house — city — three-storey narrow half-timber house on a stone ground floor with a shop front; pale ochre plaster, darker red tiles, blue shutters
```

### 23. บ้านแถว 3 ชั้น (แบบ C) — ชอราซา
- ไฟล์: `assets/village-town/buildings/towns/lakenhold-rowhouse-c.webp` · แม่แบบ `iso-small`
- วางแล้ว: ยังไม่มีที่ใช้ในเกม — วางไฟล์แล้วบอก AI ให้ผูกเข้าเมือง (town-authoring / town-builder)
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 1x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: city row house — city — three-storey narrow half-timber house on a stone ground floor with a shop front; light grey plaster, weathered brown tiles, window boxes
```

### 24. โรงสี/ยุ้งฉางร่วม — เฟิร์นเวล
- ไฟล์: `assets/village-town/buildings/towns/fernvale-mill-granary.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ยังไม่มีที่ใช้ในเกม — วางไฟล์แล้วบอก AI ให้ผูกเข้าเมือง (town-authoring / town-builder)
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 3x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: shared village mill and granary — village — stone-based half-timber granary with a small water-free tower mill
```

### 25. เรือนพยาบาลผู้ลี้ภัย — วิลโลว์ชอร์
- ไฟล์: `assets/village-town/buildings/towns/willowshore-infirmary.webp` · แม่แบบ `iso-large`
- วางแล้ว: ยังไม่มีที่ใช้ในเกม — วางไฟล์แล้วบอก AI ให้ผูกเข้าเมือง (town-authoring / town-builder)
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 4x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: refugee infirmary — village — long whitewashed timber hall with neat canvas lean-to wards along one side, blue-grey tiled roof (healing buildings use blue-grey tiles), clean and cared for
```

### 26. โรงเจียผลึก — ดีปแคร์น
- ไฟล์: `assets/village-town/buildings/towns/deepcairn-crystal-workshop.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ยังไม่มีที่ใช้ในเกม — วางไฟล์แล้วบอก AI ให้ผูกเข้าเมือง (town-authoring / town-builder)
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 2x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: crystal-cutter's workshop — village (mining foothills) — stout stone workshop with a wide work window and a timber awning; plain clear crystals only, no purple glow Light snow on the roof ridges and window sills, frost on the stones (the building itself is the same warm Talchor style; snow is weather, not a different style).
```

### 27. ค่ายทหาร — ด่านเมียร์นูล
- ไฟล์: `assets/village-town/buildings/towns/northgate-barracks.webp` · แม่แบบ `iso-large`
- วางแล้ว: ยังไม่มีที่ใช้ในเกม — วางไฟล์แล้วบอก AI ให้ผูกเข้าเมือง (town-authoring / town-builder)
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 4x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: garrison barracks — town — long two-storey stone barracks with a slate roof, small windows, a covered weapon rack porch, plain blue banner Light snow on the roof ridges and window sills, frost on the stones (the building itself is the same warm Talchor style; snow is weather, not a different style).
```

### 28. ป้อมท่าข้ามแม่น้ำ — ป้อมทาลมีร์ (ชายแดน)
- ไฟล์: `assets/village-town/buildings/towns/talmir-toll-fort.webp` · แม่แบบ `iso-large`
- วางแล้ว: ยังไม่มีที่ใช้ในเกม — วางไฟล์แล้วบอก AI ให้ผูกเข้าเมือง (town-authoring / town-builder)
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 4x3 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: river-crossing toll fort — town — twin stone towers flanking a bridgehead with a gatehouse, plain blue banners
```

### 29. ด่านศุลกากร — ป้อมทาลมีร์ (ชายแดน)
- ไฟล์: `assets/village-town/buildings/towns/talmir-customs-house.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ยังไม่มีที่ใช้ในเกม — วางไฟล์แล้วบอก AI ให้ผูกเข้าเมือง (town-authoring / town-builder)
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 2x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: customs house — town — stone office with a wide counter window and stacked inspected crates
```

### 30. โรงเลื่อย — แม่แบบ T-ก หมู่บ้านป่า
- ไฟล์: `assets/village-town/buildings/towns/talchor-sawmill.webp` · แม่แบบ `iso-medium`
- วางแล้ว: ยังไม่มีที่ใช้ในเกม — วางไฟล์แล้วบอก AI ให้ผูกเข้าเมือง (town-authoring / town-builder)
```
A single isolated EXTERIOR BUILDING sprite for a 2.5D fantasy RPG town map, on a perfectly flat pure chroma-green #00FF00 background (no gradient, no ground tile, no shadow on the background). No text, no letters, no logos, no people, no animals.

CAMERA: 2:1 isometric (dimetric) game camera elevated 30 degrees, orthographic — vertical edges perfectly vertical, no perspective convergence. The building's front faces the lower-right (south-east); you see its roof, its lower-left side and its lower-right front. Horizontal edges slope exactly 1:2. Footprint: 3x2 tiles (one tile = a diamond twice as wide as tall). The lowest ground-contact corner is centred horizontally near the bottom with 8% margin; nothing is cut off.

STYLE: refined hand-painted fantasy RPG game art (not pixel art), crisp edges with thin soft dark-brown outlines, rich readable material detail. Warm amber light from the upper-left front; roof top brightest, left side lit, front-right in mid shadow. No cast shadow outside the building. Every building looks solid, well-crafted and lived-in — never ruined or poor unless stated.

REALM STYLE — Talchor (the hero's kingdom): match the attached Fernvale reference buildings exactly. Warm grey dressed-stone base, cream lime-plaster walls with dark-brown oak half-timber framing, carved wooden shutters, arched plank doors with iron strap hinges, medium-pitch gable or hipped roofs of orange-red clay tiles (#B5502F) with dormer windows and stone chimneys. Accent colour: muted royal blue (#3D5A86) on banners, awnings and shop cloth only. Tidy, well-kept, prosperous rural-medieval feel; small signs of wartime thrift (neatly patched planks, supply crates) but never ruined or poor. Banners are plain blue cloth with NO coat of arms, crest or emblem.

BUILDING: village sawmill — village (forest) — open-sided timber sawmill shed on stone footings with a saw pit, stacked planks and logs
```
