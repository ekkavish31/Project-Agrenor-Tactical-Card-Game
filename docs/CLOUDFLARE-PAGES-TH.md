# ขึ้นเกมบน Cloudflare Pages (v98.1441 · 8 ธ.ค. 2026)

ใช้แทน GitHub Pages ชั่วคราว ระหว่างรอ GitHub Support ปลด flag บัญชี (เว็บ `ekkavish31.github.io/...` ขึ้น 404) · แผนเดิมอยู่ที่ `docs/TODO.md` ข้อ 18

## ฝั่ง repo (ทำแล้ว)
- `tools/build-site.cjs` — รวมไฟล์เกมลง `_site/` (ชุดเดียวกับ workflow GitHub Pages: ตัด `dev/ archive/ _archive/ .git .github .claude` · v98.1442 สามโฟลเดอร์แรกไม่อยู่ใน repo แล้ว) และหยุดพร้อมรายชื่อไฟล์ถ้ามีไฟล์เกิน 25 MiB หรือเกิน 20,000 ไฟล์ · ตรวจในเครื่อง: `node tools/build-site.cjs --check`
- `_headers` — หน้า `.html`, `js/game-version.js`, `sw.js` ไม่แคช (push แล้วเห็นของใหม่ทันที) · GitHub Pages ไม่อ่านไฟล์นี้
- `assets/intro/agrenor-intro.mp4` บีบจาก 80 MB เหลือ 22.5 MB (ภาพเท่าเดิม 1662×1086 · ไม่มีเสียงเหมือนเดิม) เพราะ Cloudflare รับไฟล์ละไม่เกิน 25 MiB

## ฝั่งผู้ใช้ (ทำครั้งเดียว ~10 นาที)
1. สมัคร/ล็อกอิน https://dash.cloudflare.com (ฟรี ไม่ต้องใส่บัตร)
2. เมนูซ้าย **Workers & Pages** → ปุ่ม **Create** → แท็บ **Pages** → **Connect to Git** (ถ้าเห็นแต่หน้าสร้าง Worker ให้หาลิงก์ "Looking to deploy Pages? Get started")
3. กด **Connect GitHub** → GitHub จะถามติดตั้งแอป Cloudflare → เลือก **Only select repositories** → เลือก `Project-Agrenor-Tactical-Card-Game` → Install
4. เลือก repo → **Begin setup** แล้วตั้งค่า:
   - Project name: เช่น `agrenor` (จะได้เว็บ `agrenor.pages.dev` — ชื่อซ้ำคนอื่นไม่ได้)
   - Production branch: `main`
   - Framework preset: **None**
   - Build command: `node tools/build-site.cjs`
   - Build output directory: `_site`
5. **Save and Deploy** → รอ 3–8 นาที (ไฟล์ ~8,000 ไฟล์ ~650 MB · ครั้งแรกนานสุด) → ได้ลิงก์ `https://<ชื่อ>.pages.dev`
6. ต่อจากนี้ทุกครั้งที่ push เข้า `main` (เช่นสั่ง PMM) Cloudflare จะขึ้นเว็บใหม่เอง · ดูสถานะที่แท็บ **Deployments** ของโปรเจกต์
7. **(v98.1442) ปิด preview:** Settings → Builds → **Branch control** → Preview branches = **None** · repo มีบรานช์ ~160 อัน ถ้าเปิดไว้ทุก push ของทุกบรานช์จะดึง repo ไป build

## GitHub Pages (v98.1442)
- ไม่ deploy เองตอน push แล้ว (เดิม deploy ~1,840 ครั้งใน 7 สัปดาห์) · จะขึ้น: Actions → **Deploy game to GitHub Pages** → **Run workflow** หรือ push tag `release-*`
- ถ้า tag ถูกปฏิเสธว่า environment ไม่อนุญาต: Settings → Environments → `github-pages` → เพิ่มกฎ tag `release-*` (หรือใช้ Run workflow จาก `main`)

## ถ้าติดปัญหา
- **ขั้น 3 เชื่อม GitHub ไม่ได้** (บัญชีถูก flag อาจทำให้ติดตั้งแอปไม่ได้): ใช้ทางสำรองแบบอัปโหลดตรง — Create → Pages → **Upload assets** ลากโฟลเดอร์ `_site` (สร้างในเครื่องด้วย `node tools/build-site.cjs`) · หน้าเว็บอัปโหลดรับได้ไม่เกิน 1,000 ไฟล์ จึงต้องใช้คำสั่ง `npx wrangler pages deploy _site --project-name agrenor` แทน (ล็อกอินด้วย `npx wrangler login`) · ทางนี้ไม่ขึ้นเองตอน push
- **Build ล้มว่าไฟล์เกิน 25 MiB:** log จะบอกชื่อไฟล์ · บีบให้เล็กลง หรือถ้าเป็นไฟล์ที่เกมไม่ใช้ ให้ย้ายไป `dev/`/`archive/`
- **เซฟหายบนเว็บใหม่:** เซฟผูกกับที่อยู่เว็บ (`localStorage`) · เว็บ GitHub เดิมเปิดไม่ได้ตอนนี้ จึงย้ายเซฟจากที่นั่นไม่ได้ ถ้าเล่นในเครื่องด้วย `tools/dev-server.cjs` ใช้ปุ่มสำรอง/นำเข้าเซฟ (`SaveBackup`) ย้ายได้
- ข้อความ "กำลังเช็ก GitHub" ในเมนูอ่านรุ่นจาก repo ผ่าน GitHub API ไม่เกี่ยวกับที่ขึ้นเว็บ
