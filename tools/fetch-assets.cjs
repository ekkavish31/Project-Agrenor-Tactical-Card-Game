#!/usr/bin/env node
/* v98.1473 · ภาพ/เสียงของเกมอยู่ใน repo แยก ekkavish31/agrenor-assets (= โฟลเดอร์ assets/ · path ไม่มี "assets/" นำหน้า)
   คำสั่งนี้ clone repo ภาพมาไว้ที่ assets/ (หรือ pull ถ้ามีแล้ว) — dev-server, เทสต์, build-site ใช้ assets/ เหมือนเดิม
     node tools/fetch-assets.cjs                 → main (หรือบรานช์ชื่อเดียวกับบรานช์โค้ดปัจจุบัน ถ้า repo ภาพมี)
     node tools/fetch-assets.cjs --ref <branch>  → บรานช์นั้นของ repo ภาพ ถ้าไม่มีใช้ main
     --full                                      → เอาประวัติทั้งหมด (ค่าเดิม: แค่ commit ล่าสุด · เร็วกว่ามาก)
   ASSETS_TOKEN (ไม่บังคับ) ใช้เมื่อ repo ภาพเป็น private · ASSETS_REPO เปลี่ยน repo ได้ (owner/name) */
'use strict';
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), DIR = path.join(ROOT, 'assets');
const REPO = process.env.ASSETS_REPO || 'ekkavish31/agrenor-assets', URL = 'https://github.com/' + REPO;
const argv = process.argv.slice(2), opt = k => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : null };
const FULL = argv.includes('--full');
const auth = process.env.ASSETS_TOKEN ? ['-c', 'http.extraHeader=Authorization: Basic ' + Buffer.from('x-access-token:' + process.env.ASSETS_TOKEN).toString('base64')] : [];
const git = (args, cwd = ROOT, quiet) => { const r = spawnSync('git', [...auth, ...args], { cwd, encoding: 'utf8', stdio: quiet ? 'pipe' : ['ignore', 'inherit', 'inherit'] }); return r };
const has = ref => git(['ls-remote', '--exit-code', '--heads', URL, ref], ROOT, true).status === 0;

let want = opt('ref');
if (!want) { const b = git(['rev-parse', '--abbrev-ref', 'HEAD'], ROOT, true).stdout.trim(); want = b && b !== 'HEAD' ? b : 'main' }
const ref = want !== 'main' && has(want) ? want : 'main';

if (fs.existsSync(path.join(DIR, '.git'))) {
  console.log(`assets/ มี repo ภาพอยู่แล้ว · ดึงล่าสุดของ ${ref}`);
  const f = git(['fetch', ...(FULL ? [] : ['--depth', '1']), 'origin', ref], DIR); if (f.status) process.exit(f.status);
  const cur = git(['rev-parse', '--abbrev-ref', 'HEAD'], DIR, true).stdout.trim();
  if (cur !== ref) { const c = git(['checkout', '-B', ref, 'FETCH_HEAD'], DIR); process.exit(c.status) }
  const m = git(['merge', '--ff-only', 'FETCH_HEAD'], DIR);
  if (m.status) { console.error('✗ assets/ มีงานที่ยังไม่ส่ง หรือแยกทางกับ ' + ref + ' — commit/push ใน assets/ ก่อน แล้วรันใหม่'); process.exit(1) }
  process.exit(0);
}
if (fs.existsSync(DIR) && fs.readdirSync(DIR).length) {
  console.error('✗ assets/ มีไฟล์อยู่แต่ไม่ใช่ repo ภาพ (เครื่องที่ clone ก่อนแยก repo)\n  ย้ายออกก่อน เช่น  mv assets assets-old  แล้วรันคำสั่งนี้ใหม่ · ภาพที่แก้ค้างไว้ค่อยคัดลอกกลับเข้า assets/ แล้ว commit ในนั้น');
  process.exit(1);
}
console.log(`clone ${REPO} (${ref}${FULL ? '' : ' · เฉพาะ commit ล่าสุด'}) → assets/`);
const c = git(['clone', ...(FULL ? [] : ['--depth', '1', '--no-single-branch']), '--branch', ref, URL, DIR]);
process.exit(c.status || 0);
