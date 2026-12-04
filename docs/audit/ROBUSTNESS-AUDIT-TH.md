# รายงานความทนทาน · สแกนโค้ด (Master Audit ข้อ 16 · ชั้นที่ 1)

> สร้างโดย `node tools/audit-robustness.cjs --write` · 2026-12-04 · สแกน 252 ไฟล์ที่ผู้เล่นรันจริง (ไม่รวม editor/studio) · **ทุกข้อเป็น "จุดต้องสงสัย" ⚠ ต้องอ่านโค้ดยืนยันก่อน** · ข้อที่ยืนยันแล้วอยู่ในหัวข้อ "ยืนยันแล้ว" ท้ายไฟล์ (เขียนมือ ไม่ถูกเขียนทับ)

## R1 กดซ้ำ (async ไม่มีตัวกัน) — 1
- `js/speed-check.js:43` ตัวรับการกด/คีย์ที่ await await navigator.clipboard.writeText(txt); b.textContent = 'ค … โดยไม่มีตัวกันกดซ้ำก่อน await แรก

## R2 ธงยุ่งค้าง (ไม่มี finally) — 0

## R3 แท็บซ่อน (ตัวจับเวลาเปลี่ยนสถานะ) — 2
- `js/place-services.js:138` ตัวจับเวลา/ลูปที่เปลี่ยนสถานะเกม (นาฬิกา/เซฟ/เกิดศัตรู) ไม่ดู document.hidden และไม่จำกัด dt
- `js/progression.js:172` ตัวจับเวลา/ลูปที่เปลี่ยนสถานะเกม (นาฬิกา/เซฟ/เกิดศัตรู) ไม่ดู document.hidden และไม่จำกัด dt

## R4 คีย์ชน (ไม่ดูเจ้าของคีย์) — 20
- `js/battle-polish.js:7` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/hand-cards.js:19` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/item-get.js:96` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/item-get.js:105` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/maker-logo.js:69` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/maker-logo.js:84` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/opening-cinematic.js:61` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/opening-cinematic.js:145` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/opening-cinematic.js:161` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/run-slots.js:223` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/speed-check.js:180` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/starter-kit.js:50` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/story-quests.js:567` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/story-quests.js:587` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/town-battle.js:929` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/town-battle.js:1370` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/town-battle.js:1637` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/town-ux.js:47` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/victory-screen.js:227` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)
- `js/world-map.js:1463` ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)


## ยืนยันแล้ว (อ่านโค้ด/ทดลองแล้ว · เขียนมือ)
- ✓ แก้แล้ว v98.1414 · ประกาศเควส/คัทซีนบนหน้าบนสุด แต่โฟกัสคีย์บอร์ดยังอยู่ใน iframe หมู่บ้าน → Enter/Space ไม่พาฉากไปต่อ (ต้องคลิก) · `js/village-town-bridge.js` keyOwner() · เทสต์ `tools/test-cutscene-keys.cjs`
- ✓ แก้แล้ว v98.1417 · บอทป่วน key-mash: กด `3` → `E` → `Space` เปิดหน้าต่างได้ของ `#itemGet` แล้วปิดด้วยคีย์บอร์ดไม่ได้ (เหมือนเกมค้าง) · เพิ่ม `KEY_OVERLAYS` (`#itemGet` · `.ck-reveal` · `#vsv`) · เทสต์ = `tools/e2e-chaos.cjs` สถานการณ์ key-mash
- ✓ แก้แล้ว v98.1418 · **เซฟหายทั้งเกม**: หน้าจอโรงตีเก่า (`<main>` ของ index.html มีปุ่ม "เริ่มใหม่ทั้งหมด") อยู่ใต้หมู่บ้าน ตามองไม่เห็นแต่คีย์บอร์ดโฟกัสได้ → Enter → กล่องยืนยัน → Enter = ตกลง → `resetAll()` (วัน 40 → 1 · เหรียญ 80 · กลับบทนำ) · บอทป่วน key-mash เจอ · แก้: `main.inert` ตอนหมู่บ้านบัง (`js/village-town-bridge.js`) + กล่องยืนยันที่ "ล้าง/ลบ/เริ่มใหม่/ทิ้ง" เริ่มที่ปุ่มยกเลิก (`js/game-dialog.js`) + กล่องยืนยันได้คีย์ก่อน iframe (`#gameDialog` ใน KEY_OVERLAYS) · เทสต์ `tools/test-no-hidden-reset.cjs`
- ✓ แก้แล้ว (5 ธ.ค. 2026) · บั๊กของบอท ไม่ใช่เกม: ตัวตรวจเริ่มรอ 0.3 วิ ก่อนปุ่มประตูสุดท้ายของการกดมั่วจะเปิดบ้าน → เห็น "ไม่มีจอโหลด" เลยข้ามการรอ แล้วเห็นจอโหลดทันทีจึงตัดสินว่าค้างโดยรอจริง 0 วิ · ตามเวลาจริงบ้านโหลดเสร็จ ~4 วิ (src ตั้ง → ready) · แก้ `settle` ใน `tools/e2e-chaos.cjs` ให้นับเวลาจริงจากตอนเห็นจอโหลด · seed 1–7 ผ่านหมด · ค่าฐาน e2e-chaos ✗ 1 → 0 · ~~✗ ยังไม่แก้ · บอทป่วน key-mash: กดเข้าบ้านระหว่างป่วน แล้ว iframe สถานที่ค้าง readyState=loading เกิน 90 วิ (parse หยุดหลังสคริปต์ที่ 4 · main thread ว่าง · fetch ใหม่ไปได้ · โหลดเสร็จเองหลัง ~55 วิ ในบางรอบ) · เข้าบ้านแบบปกติใช้ ~5 วิ · ยังไม่รู้ว่าเป็นของ headless (WebGL ด้วย CPU/cache lock) หรือเกมจริง → TODO ข้อ 16~~
- ✓ แก้แล้ว v98.1426 · R2 ธงยุ่งค้าง 19 → 0: ใส่ try/finally ให้ธง busy ทุกจุด — `js/world-map.js` (เดินอัตโนมัติ · พักแรม · เลือกจุดหมาย) · `js/town-battle.js` 12 จุด (ใช้ไอเทม · จั่ว · ท่าเดิน · ท่าโจมตี/สกิลเพื่อน · Auto · จบเทิร์น/เฟสศัตรู) · `js/story-fx.js` 2 · `js/ui.js` 2 · **ยืนยันด้วย error จริง:** `tools/test-busy-release.cjs` ทำให้ก้าวบนแผนที่โลกโยน error → โค้ดเก่า busy=true ค้าง คลิกไม่ตอบ (FAIL) · โค้ดใหม่ busy=false และเดินต่อได้ (ผ่าน 5/5) · ตัวสแกนรู้จักรูป "try เปิดหลังตั้งธงก่อน await แรก + finally ปลดธง" (พักแรม/จบเทิร์นที่ปลดธงชั่วคราวข้างใน)
