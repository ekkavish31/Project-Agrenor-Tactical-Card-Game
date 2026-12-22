/* v98.1445 · node tools/add-anim-slots.cjs [--check]
   Expands js/anim-slot-plan.js into Asset Studio slots (manifest assets, category 'anim-<character>') and writes
   data/asset-manifest.json + js/asset-manifest.js in the same shape Asset Studio writes.
   • a slot whose file is on disk → 'final' · a missing file the game already reads → 'missing' · otherwise 'planned'
   • a slot that already exists keeps what Asset Studio stored (status, history, artRevision); only empty slots are refreshed
   --check: change nothing, exit 1 when the manifest is out of date with the plan. */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const P = require('../js/anim-slot-plan.js');
const J = path.join(ROOT, 'data/asset-manifest.json'), JS = path.join(ROOT, 'js/asset-manifest.js');
const text = fs.readFileSync(J, 'utf8'), M = JSON.parse(text);
const head = (t => t.slice(0, t.indexOf('window.ASSET_MANIFEST=')))(fs.readFileSync(JS, 'utf8'));
const has = f => fs.existsSync(path.join(ROOT, f)) || fs.existsSync(path.join(ROOT, f.replace(/\.webp$/, '.png')));
let added = 0, changed = 0;
for (const id of P.characters()) {
  const c = P.CHARACTERS[id], cat = P.category(id);
  if (!M.categories.some(x => x.id === cat)) { M.categories.push({ id: cat, name: 'อนิเมชัน' + c.name + ' (ท่าใหม่)' }); changed++ }
  for (const s of P.slots(id)) {
    const filled = has(s.file), status = filled ? 'final' : s.wired ? 'missing' : 'planned';
    const guide = !!s.guideOf;
    const e = {
      id: s.id, file: s.file, category: cat, status, size: s.size, transparent: true, subject: s.subject,
      prompt: (c.promptStyle || M.style[c.style] || '') + ' Subject: ' + s.subject + '.' + (guide ? '' : ' ' + M.greenScreen),
      usedIn: s.use + (s.heldLayer ? ' · ชั้นอุปกรณ์' : guide ? ' · ชั้นม่วงจุดจับของ' : ''),
      note: (P.GROUPS[s.group] || s.group) + ' · ' + (s.heldLayer ? 'ชั้นอุปกรณ์สีจริง เว้นนิ้วให้ตรงกับภาพหลัก · ' : guide ? 'ชั้นม่วง (mask จุดจับอาวุธ) ของ ' + s.guideOf + ': สีม่วงทึบตรงที่ของในมืออยู่ ที่เหลือโปร่งใส (เกมใช้แค่ความทึบ) ขนาด/ตำแหน่งเดียวกับภาพหลัก · ' : '') +
        (s.wired ? 'เกมใช้แล้ว ใส่ไฟล์ได้เลย (ไม่มีไฟล์ = ใช้ท่าเดิม)' : 'ใส่ภาพรอไว้ได้ ต้องเพิ่มโค้ดก่อนเกมจะเล่นท่านี้ (ไม่มีไฟล์ไม่กระทบเกม)'),
      view: s.view, pose: s.key, animPlan: id, animKey: s.key + (guide ? '.grip' : '')
    };
    if (c.owner) e.studioOwner = c.owner;
    if (c.variant) e.variant = c.variant;
    if (s.clip) Object.assign(e, { clip: s.clip, frame: s.frame, frames: s.frames });
    const i = M.assets.findIndex(a => a.id === s.id);
    if (i < 0) { M.assets.push(e); added++; continue }
    const old = M.assets[i];
    /* keep Asset Studio's own work on the slot: a status it set on a picture that exists, its version history and revision stamp */
    const keep = {};
    if (filled && ['final', 'temp', 'keep'].includes(old.status)) keep.status = old.status;
    for (const k of ['history', 'artRevision', 'qaStatus']) if (old[k] !== undefined) keep[k] = old[k];
    const merged = Object.assign({}, e, keep);
    if (JSON.stringify(merged) !== JSON.stringify(old)) { M.assets[i] = merged; changed++ }
  }
}
const n = added + changed;
if (process.argv.includes('--check')) { console.log(n ? `✗ manifest out of date with js/anim-slot-plan.js (${added} new, ${changed} changed) · run node tools/add-anim-slots.cjs` : '✓ animation slots match the plan'); process.exit(n ? 1 : 0) }
if (n) {
  fs.writeFileSync(J, JSON.stringify(M, null, 1) + '\n');
  fs.writeFileSync(JS, head + 'window.ASSET_MANIFEST=' + JSON.stringify(M) + ';\n');
}
console.log(`animation slots: ${added} added, ${changed} updated`);
for (const id of P.characters()) { const s = M.assets.filter(a => a.category === P.category(id)), k = st => s.filter(a => a.status === st).length; console.log(`  ${id}: ${s.length} slots · มีภาพ ${k('final')} · ขาด (เกมรองรับ) ${k('missing')} · ต้องเพิ่มโค้ด ${k('planned')}`) }
