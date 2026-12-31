/* v98.1788 · the label of every pose that is finished from a video (Arze, 31 Dec 2026): data/video-poses.json.
   Checks that the pictures of each pose are all there and are still the finished ones, and that each folder carries its label (_VIDEO-POSES.md).
   Run: node tools/test-video-poses.cjs           after a pose is added or changed ON PURPOSE: node tools/test-video-poses.cjs --write [id of each changed lock] (then commit the labels in the assets repo too) */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), ROOT = path.join(__dirname, '..'), at = f => path.join(ROOT, f), FILE = at('data/video-poses.json'), LABEL = '_VIDEO-POSES.md';
const data = JSON.parse(fs.readFileSync(FILE, 'utf8')), write = process.argv.includes('--write'), bad = [], folders = new Map(), two = n => String(n).padStart(2, '0');
const files = s => Array.from({ length: s.count }, (_, i) => s.pattern.replace('{nn}', two(i + 1)).replace('{n}', i + 1));
const ids = new Set(), count = p => p.pictures.flatMap(files).length;
for (const p of data.done) {
  if (ids.has(p.id)) bad.push(p.id + ': duplicate tag');
  ids.add(p.id);
  if (p.from === 'expansion') {
    const master = data.done.find(m => m.id === p.master);
    if (master?.from !== 'video' || master.view !== p.view || count(master) !== count(p) ||
        p.id !== p.character + '/' + master.id.split('/').slice(1).join('/') || p.status !== 'done')
      bad.push(p.id + ': invalid expansion tag or video master');
  }
  const list = p.pictures.flatMap(files), gone = list.filter(f => !fs.existsSync(at(f))); if (gone.length) { bad.push(`${p.id}: missing ${gone.join(', ')}`); continue }
  const h = crypto.createHash('sha1'); for (const f of list) h.update(fs.readFileSync(at(f))); const sha1 = h.digest('hex');
  if (write && (!p.sha1 || process.argv.includes(p.id))) p.sha1 = sha1; else if (p.sha1 !== sha1) bad.push(`${p.id}: a finished picture was changed. Not on purpose: put it back. On purpose (Arze asked): run with --write ${p.id}`);
  for (const s of p.pictures) { const d = path.posix.dirname(s.pattern); if (!folders.has(d)) folders.set(d, []); folders.get(d).push(`- **${p.label}** (\`${p.id}\`): \`${path.posix.basename(s.pattern)}\` × ${s.count} · ที่มา: ${p.from === 'expansion' ? 'ขยายจากวิดีโอ `' + p.master + '` · DONE' : p.from === 'video' ? 'วิดีโอ' : 'แผ่นภาพของผู้ใช้'} · เสร็จ ${p.version}`) }
}
if (bad.length && write) { console.error(bad.join('\n')); process.exit(1) }
for (const [d, rows] of folders) {
  const text = `# เสร็จแล้ว ห้ามทำใหม่หรือเขียนทับ\n\nท่าในโฟลเดอร์นี้ที่ผู้ใช้อนุมัติแล้ว (DONE · do not regenerate, recolour or overwrite unless Arze asks):\n\n${rows.join('\n')}\n\nไฟล์อื่นในโฟลเดอร์ที่ไม่อยู่ในรายการนี้ยังไม่ได้ทำจากวิดีโอ · รายการเต็ม: \`data/video-poses.json\` ใน repo เกม\n`, f = at(`${d}/${LABEL}`);
  if (write) { fs.rmSync(f, { force: true }); fs.writeFileSync(f, text) } else if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== text) bad.push(`${d}/${LABEL}: missing or old, run with --write`);
}
if (write) fs.writeFileSync(FILE, JSON.stringify(data, null, 1) + '\n');
if (bad.length) { console.error('FAIL\n' + bad.join('\n')); process.exit(1) }
console.log(`video poses: ${data.done.length} finished, ${folders.size} folders labelled, ${data.notYet.length} still without a video`);
