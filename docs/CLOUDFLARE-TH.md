# ขึ้นเกมบน Cloudflare (v98.1574 · 23 ธ.ค. 2026)

ผู้ใช้เลือกย้ายทั้งเว็บไป Cloudflare Workers Static Assets เพราะ GitHub Pages รับเว็บได้ไม่เกิน 1 GB (วัด 23 ธ.ค. 2026: 7,183 ไฟล์ 941 MB) · **เว็บหลักตั้งแต่ v98.1576:** https://agrenor.ekkavish31.workers.dev · PMD = merge เข้า `main` แล้วสั่ง `deploy-cloudflare.yml`

## เพดานของแผนฟรี
- ไม่เกิน 20,000 ไฟล์ และไฟล์ละไม่เกิน 25 MiB · เอกสารของ Cloudflare ไม่ได้ระบุขนาดรวม · คำขอไฟล์ไม่คิดเงิน
- `tools/build-site.cjs` หยุดพร้อมบอกชื่อไฟล์ถ้าเกินเพดาน และเตือนเมื่อเกิน 16,000 ไฟล์

## ตั้งค่าครั้งเดียว (ผู้ใช้ทำเอง)
1. สมัครหรือล็อกอิน https://dash.cloudflare.com
2. เปิดเมนู **Workers & Pages** หนึ่งครั้งและตั้งชื่อ subdomain `workers.dev` ของบัญชี · เว็บเกมจะอยู่ที่ `https://agrenor.<ชื่อนั้น>.workers.dev`
3. คัดลอก **Account ID** จากหน้า Workers & Pages
4. สร้าง API token สิทธิ์ **Edit Cloudflare Workers** จำกัดเฉพาะบัญชีนี้
5. ใน GitHub repo เกม: **Settings → Secrets and variables → Actions → New repository secret** เพิ่มสองค่า: `CLOUDFLARE_API_TOKEN` และ `CLOUDFLARE_ACCOUNT_ID` · ห้ามวาง token ในแชตหรือในไฟล์

## ขึ้นเว็บ
Actions → **Deploy game to Cloudflare** → **Run workflow** (เลือก `main`) หรือ push tag `release-*` · ที่อยู่เว็บแสดงในหน้าสรุปของรอบนั้น · ครั้งแรกอัปโหลดครบทั้งเว็บ ครั้งต่อไปส่งเฉพาะไฟล์ที่เปลี่ยน · จบด้วย `tools/check-deploy.cjs` ตรวจเว็บจริง

## ไฟล์ที่เกี่ยวข้อง
- `wrangler.jsonc` — `html_handling: none` เพราะค่าเริ่มต้นเปลี่ยน `/village-town.html` เป็น `/village-town` แต่โค้ดเกมตรวจชื่อหน้าที่ลงท้าย `.html`
- `_redirects` — ให้ `/` เปิด `index.html` (จำเป็นเมื่อใช้ `none`)
- `_headers` — หน้าเว็บ `js/game-version.js` และ `sw.js` ไม่แคช · `assets/` แคช 10 นาทีเท่า GitHub Pages
- `.github/workflows/deploy-cloudflare.yml` · `tools/build-site.cjs` · `tools/check-deploy.cjs`

## ลองในเครื่อง
`node tools/build-site.cjs` แล้ว `npx wrangler dev --port 8787` แล้ว `node tools/check-deploy.cjs http://localhost:8787`

## เว็บเดิมและเซฟ
- เซฟ การตั้งค่า และงานค้างในตัวแก้ไขผูกกับที่อยู่เว็บ · เปิดหน้าเกมบนเว็บเดิม (GitHub Pages) จะมีป้ายบอกที่อยู่ใหม่ กด **ย้ายเซฟไปเว็บใหม่** แล้วยืนยันในหน้าต่างที่เปิดขึ้น (`js/site-move.js`)
- สิ่งที่ไม่ย้าย: GitHub token ของตัวแก้ไข (ใส่ใหม่บนเว็บใหม่) และร่างภาพใน Asset Studio
- ถ้าเปลี่ยนที่อยู่เว็บอีก (เช่น โดเมนของตัวเอง) ต้องแก้ `NEW` ใน `js/site-move.js` และทำทางย้ายเซฟจากที่อยู่นี้ด้วย

## ย้อนกลับ
- รุ่นใหม่พัง: `npx wrangler rollback` หรือ Run workflow จาก commit/บรานช์ที่ดี
- Cloudflare มีปัญหา: สั่ง `deploy-pages.yml` โดยติ๊ก `old_site` ได้ตราบที่เว็บยังไม่เกิน 1 GB
