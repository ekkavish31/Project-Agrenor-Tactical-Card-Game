# render-glb-iso · ภาพอาคารจากโมเดล 3D ในมุมกล้องของเกม (v98.1471)

ใช้ทำ `assets/village-town/inn.webp` จาก `assets/village-town/hotel-v5/Hotel-v5.glb.gz` (Fernvale Hotel V5)

```sh
node assets/village-town/hotel-v5/unpack.cjs          # แตก GLB
mkdir -p /tmp/glb/www && cd /tmp/glb && npm i three@0.170
cp -r node_modules/three www/three && cp <repo>/tools/render-glb-iso/render.html www/r.html && cp <repo>/assets/village-town/hotel-v5/Hotel-v5.glb www/
cp <repo>/tools/render-glb-iso/shot.cjs . && node shot.cjs "pr=2&ppu=55&fx=-0.65&fz=7.62&ax=0.3015&ay=0.786&exp=1.55&sun=3&hemi=1.7" big.png
# แล้วย่อ 3072×2048 → 1536×1024 (LANCZOS) และบันทึก webp quality 90
```

- กล้อง orthographic มุม 2:1 แบบเดียวกับ `project()` ของหมู่บ้าน (x = (u−v)·28, y = (u+v)·14) · ประตูหลัก (site.json `main` −0.65, −7.62 → GLB X −0.65, Z +7.62) วางที่จุดเดียวกับประตูของภาพเดิม จึงไม่ต้องแก้ `artSpecs.inn` หรือจุดเข้า
- ppu 55 พิกเซลต่อเมตร ทำให้กรอบภาพเท่าภาพเดิม (46–1514 × 5–928)
- **v98.1515 แสงโคม:** render.html ใส่ PointLight สีส้มที่ตำแหน่ง `extras.lamps` ของ GLB (`?lamps=0` ปิด · `?lamps=2` แรงขึ้น)
- การชนยังใช้กรอบอาคารเดิมของหมู่บ้าน · `collision.js` ของ hotel-v5 ยังไม่ได้ต่อ (README ของ hotel-v5 ข้อ 4–5)

**v98.1479 · ทำใน Editor ได้แล้ว:** แท็บ 🏠 อาคาร → "🧊 อาคาร 3D" เรนเดอร์ด้วยกล้องเดียวกันนี้ใน browser (หมุน 4 ทิศ · นำเข้า .glb ใหม่) และสร้างกรอบแดงจาก `site.json` ตามตำแหน่งภาพจริง (`js/building-3d.js`) · สคริปต์นี้ยังใช้ได้เมื่อต้องการเรนเดอร์นอก editor
