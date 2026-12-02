---
name: asset-fit
description: Prepare game pictures (buildings, props) for AI town building in Project A — pick the 3 base points, bend the picture to the game's 2:1 angle (two-side shear / whole-picture fit / depth push), make the blue order frame, red block frame, entrances and map size, and render a review sheet for the creator. Use for TODO 48.15 step 1 ("จัดการ asset", "ปรับฐานเอียง", "กริดฟ้า แดง", "ทำชุดให้ตรวจ").
---

# asset-fit — ปรับ asset ให้พร้อมวางเมือง (ขั้น ① ของ TODO 48.15)

กติกาเต็ม บันทึกผลตรวจทุกชุด และสิ่งที่ผู้สร้างตัดสินแล้ว: **`docs/ASSET-FIT-METHOD-TH.md` — อ่านก่อนเริ่มทุกครั้ง** (ไฟล์นั้นคือความจริง · ไฟล์นี้คือวิธีลงมือ)

## หลักการทำงานกับผู้สร้าง
- **ทำทีละชุดให้ผู้สร้างตรวจ** · ชุดเริ่ม 3–5 ชิ้น · ผู้สร้างจะเพิ่มขนาดชุดเมื่อแม่นขึ้น
- **ชิ้นที่ผ่านยังไม่เข้าเกม** จนกว่าผู้สร้างสั่ง · ข้อมูลอยู่ใน `docs/asset-fit/`
- **ทุกผลตรวจ → แก้ `docs/ASSET-FIT-METHOD-TH.md`**: ข้อที่ผ่านกลายเป็นกติกา · ข้อที่ผิดจดเป็นบทเรียน (ชุด · ชิ้น · ผล · บทเรียน)
- ตรวจภาพรีวิวเองก่อนส่งทุกครั้ง (เปิดดูด้วย Read) · ชิ้นที่ไม่มั่นใจติด ⚑ และบอกเหตุผล
- ตอบผู้สร้างเป็นภาษาไทย

## ขั้นตอน (สคริปต์: `.claude/skills/asset-fit/scripts/assetfit.py` · ต้องมี Pillow + numpy)
1. **เลือกชิ้น** — เริ่มจากภาพที่แมพเมืองใช้จริง (`grep -o "'img:assets/[^']*'" js/town-walk-maps.js | sort | uniq -c`) · ห้ามใช้อาคารเฉพาะของเฟิร์นเวลกับเมืองอื่น
2. **ดูภาพบนกริด**: `python3 assetfit.py grid <ภาพ> <out.png>` → Read ภาพ → วาง 3 จุดฐาน ตามกติกา §2 ของเอกสาร (พิกัดกริด ÷ scale ที่สคริปต์พิมพ์ = พิกัดภาพจริง)
3. **ขยายดูให้แม่น**: `crop <ภาพ> <out> x0 y0 x1 y1` (พิกัดภาพจริง) · `edge <ภาพ> x0 x1` = ขอบล่างของส่วนทึบต่อคอลัมน์ (เกาะจุดเข้าขอบ)
4. **ตรวจความหนา**: ชิ้นที่หน้าตรงมาก (มุมขอบหน้า ≤ ~10°) มักบาง → ใส่ `front` (+ `holes`) + `depth` (เพดาน 1.5)
5. **ชิ้นที่มีของกลม** (ล้อ ถัง) หรือเส้นแบ่งการเฉือนจะผ่านส่วนสำคัญ → `"mode": "affine"` (ยอมบีบเล็กน้อย)
6. **เขียน spec** `docs/asset-fit/batchN-spec.json` (รูปแบบใน docstring ของสคริปต์ · ตัวอย่างที่ผ่านแล้ว `docs/asset-fit/passed-spec.json`)
7. **ทำรีวิว**: `python3 assetfit.py review docs/asset-fit/batchN-spec.json <scratchpad>/batchN` → Read ตรวจเอง → แก้ → ส่งภาพให้ผู้สร้างด้วย SendUserFile
8. ผลตรวจ → อัปเดตเอกสารวิธีทำงาน + ย้ายชิ้นที่ผ่านเข้า `passed-spec.json` · commit/push บรานช์

## ข้อมูลที่ได้ต่อชิ้น (`<out>.json`)
`template` = กรอบแบบเดียวกับ `js/art-frames.js` (`ref sw sh orderU orderV fw fh blockU blockV block zb`) + การดัด (`ps {cx,l,r}` เฉือนสองฝั่ง · หรือ `pm` ดัดทั้งภาพ · `depth`) · `heroRatio` = ความกว้าง ÷ ความสูงตัวละคร (`js/asset-size.js`) · `enter` = ทางเข้า (u,v จากจุดยึดภาพ)

## ยังไม่ได้ทำ (ก่อนเอาเข้าเกมได้)
- ตัววาดในเกมยังไม่รู้จัก `ps` (เฉือนสองฝั่ง) และ `depth` → ต้องเพิ่มใน `village-place.html` (drawArt0 · artLightMap · stationOutline) · แมพหมู่บ้าน (`js/village-asset-edit.js`) · หน้าต่าง 🔍 (`js/piece-detail.js`) · หรือทำภาพที่ปรับแล้วเป็นไฟล์ใหม่
- ค่าเอียงยังเก็บต่อชิ้นที่วาง → ต้องเก็บต่อภาพ (template ใน `place-art-frames-v1`)
