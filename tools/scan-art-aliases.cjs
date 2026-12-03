/* v98.1348 · node tools/scan-art-aliases.cjs [--write] — TODO 48.15 TB1: which picture files are called by MORE THAN ONE id (village map 'v:pic:<path>' · 'v:repoasset:<path>' · sub-maps 'img:' 'int:' 'decor:' 'vt:'),
   and does ArtFrames.same (js/art-frames.js) put them on ONE key? (the 3 ticks 🟦🟥📐 are shared per picture key; frames stay per map family). Exit 1 if two ids of one file get different keys. --write → docs/ART-ALIASES-TH.md */
'use strict'; global.window = global; const fs = require('fs'), path = require('path'), R = f => path.join(__dirname, '..', f);
global.localStorage = { getItem: () => null, setItem() { } }; require(R('js/placeable-art.js')); require(R('js/art-frames.js')); const norm = ArtFrames.same;   /* the picture key (frames stay per map family — see js/art-frames.js) */
const files = [...fs.readdirSync(R('js')).filter(f => f.endsWith('.js') && !/^(asset-manifest|placeable-art)/.test(f)).map(f => 'js/' + f), ...fs.readdirSync(R('.')).filter(f => f.endsWith('.html'))];
const RE = /(?:['"`])((?:img|int|decor|vt):[A-Za-z0-9_./\-]+|v:(?:pic|repoasset|decor):[A-Za-z0-9_./\-]+)(?:['"`])/g, seen = new Map();   // id → files that use it
for (const f of files) { const t = fs.readFileSync(R(f), 'utf8'); let m; while ((m = RE.exec(t))) { const s = seen.get(m[1]) || new Set(); s.add(f); seen.set(m[1], s) } }
for (const i of PLACEABLE_ART.items) { for (const id of [i.sub, 'v:pic:' + i.src]) { const s = seen.get(id) || new Set(); s.add('(catalogue)'); seen.set(id, s) } }
const groups = new Map(); for (const [id, fs_] of seen) { const k = norm(id); const g = groups.get(k) || []; g.push([id, [...fs_]]); groups.set(k, g) }
const multi = [...groups].filter(([, g]) => g.length > 1), bad = [];
// a file called by two keys = a miss
const byFile = new Map(); for (const [k] of groups) { const m = k.match(/^(?:img:)(.+)$/); const f = m ? m[1].replace(/\.png$/, '.webp') : k; (byFile.get(f) || byFile.set(f, []).get(f)).push(k) }
for (const [f, ks] of byFile) if (ks.length > 1) bad.push([f, ks]);
console.log('ids seen:', seen.size, '· pictures:', groups.size, '· pictures with 2+ ids (now one key):', multi.length, '· misses:', bad.length);
for (const [f, ks] of bad.slice(0, 20)) console.log('✗', f, ks.join(' | '));
if (process.argv.includes('--write')) {
  let md = '# ตารางผูกชื่อภาพ (alias) — ภาพเดียวกันหลายชื่อ → คีย์เดียว\n\n> สร้างโดย `node tools/scan-art-aliases.cjs --write` (v98.1348) · `ArtFrames.norm` ใน `js/art-frames.js` ใช้ผูกให้ · ติ๊ก 🟦🟥📐 + กรอบ เก็บต่อ "คีย์" นี้ ติ๊กครั้งเดียวมีผลทุกแมพ\n> ชื่อที่ใช้: แมพหมู่บ้าน `v:pic:<path>` `v:repoasset:<path>` · แมพย่อย `img:<path>` `int:<ชื่อ>` `decor:<ชื่อ>` `vt:<ไฟล์>`\n\n';
  md += `ภาพที่มีหลายชื่อในโค้ด/แมพตอนนี้: **${multi.length}** · พลาด (ไฟล์เดียวสองคีย์): **${bad.length}**\n\n| คีย์เดียว | ชื่อที่ใช้อยู่ |\n|---|---|\n`;
  for (const [k, g] of multi.sort((a, b) => a[0].localeCompare(b[0]))) md += `| \`${k}\` | ${g.map(([id]) => '`' + id + '`').join(' · ')} |\n`;
  fs.writeFileSync(R('docs/ART-ALIASES-TH.md'), md); console.log('wrote docs/ART-ALIASES-TH.md');
}
process.exit(bad.length ? 1 : 0);
