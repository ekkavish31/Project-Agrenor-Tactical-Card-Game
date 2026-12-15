# บอทเล่นต่อเนื่อง (S1) · 2026-12-15

สร้างโดย `node tools/e2e-autoplay-run.cjs --minutes 25 --write` · เริ่มจาก: New Game · บอท ⏩ เร่ง (js/dev-window.js) · เบราว์เซอร์ headless ไม่มี GPU (เวลาเป็นค่าเทียบ ไม่ใช่เครื่องจริง)

## สรุป

- เล่นไป 25 นาที · จบที่วัน 1 · บทนำขั้น `homeWelcome` · เควสหลัก `-` · หน้า `village-place.html`
- R1 ข้อผิดพลาดในหน้า: 0
- R2 จุดค้าง (ขั้นเควสและตัวเอกไม่ขยับ 3 นาที): 1
- R3 บอทไม่เห็นปุ่มให้กด ≥ 60 วินาที: 0
- R4 งานหนักบล็อกเธรดหลัก ≥ 200 ms: 10 ครั้ง · นานสุด 1271 ms

- R6 การต่อสู้: 3 ครั้ง · goats 0:05 · goats 0:25 · pumpkin 8:42 (บอท Auto · ความเร็ว ×3 · เวลาจริงบนเครื่องไม่มี GPU)

## R2 จุดค้าง

- 13:10 · ขั้น `homeWelcome` · เควสหลัก `-` · หน้า `village-place.html` · บอท: แผนที่ย่อย → เดินอัตโนมัติ (หาคนในเควส / ทางออก) · ตัวเอก [-53.7,0.8]

## R5 เส้นทางที่เล่นผ่าน

| เวลา | วัน | บทนำ | เควสหลัก | หน้า |
|---|---|---|---|---|
| 0:05 | 1 |  |  | title |
| 1:05 | 1 | wake |  | village-town.html |
| 1:46 | 1 | wake |  | village-place.html |
| 1:56 | 1 | wake |  | village-town.html |
| 2:01 | 1 | goats |  | village-town.html |
| 2:51 | 1 | goatsBack |  | village-town.html |
| 3:06 | 1 | bread |  | village-town.html |
| 3:11 | 1 | seeds |  | village-town.html |
| 3:27 | 1 | seeds |  | place-interior.html |
| 3:37 | 1 | pumpkin |  | place-interior.html |
| 3:42 | 1 | pumpkin |  | village-town.html |
| 12:40 | 1 | homeWelcome |  | village-town.html |
| 13:10 | 1 | homeWelcome |  | village-place.html |
