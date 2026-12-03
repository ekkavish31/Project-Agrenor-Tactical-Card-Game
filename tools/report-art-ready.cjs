/* v98.1352 · node tools/report-art-ready.cjs [--write] — the pictures the town builder may use: ALL THREE ticks (🟦 order · 🟥 block · 📐 size) in the pushed settings
   (js/game-settings.js → place-art-frames-v1 · art-meta-v1 for role / biome). --write → docs/ART-READY-TH.md (and docs/art-ready.json = the list the AI builder reads). Exit 0 always (it is a report). */
'use strict'; global.window = global; const fs = require('fs'), path = require('path'), R = f => path.join(__dirname, '..', f);
const settings = (() => { try { global.window = global; require(R('js/game-settings.js')); return global.GAME_SETTINGS || {} } catch (e) { return {} } })();
const mem = {}; for (const [k, v] of Object.entries(settings)) mem[k] = v; global.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v } }; global.addEventListener = () => { };
require(R('js/village-layout-v67.js')); require(R('js/placeable-art.js')); require(R('js/art-frames.js')); require(R('js/town-walk-maps.js')); const AR = require(R('js/art-ready.js'));
const c = AR.counts(), rows = AR.rows(), ready = rows.filter(r => r.ready);
console.log(`pictures ${c.all} · ready (all 3 ticks) ${c.ready} · partly ticked ${c.partial} · by role ${JSON.stringify(c.byRole)}`);
for (const r of ready.slice(0, 15)) console.log(' ✔', r.key, '·', r.meta.role + '/' + r.meta.biome + (r.meta.by === 'ai' ? ' (AI guess)' : ''));
if (process.argv.includes('--write')) {
  const md = ['# asset พร้อมใช้ (ติ๊กครบ 3 สี) — รายการที่ AI สร้างเมืองใช้ได้', '', '> สร้างโดย `node tools/report-art-ready.cjs --write` จากค่าที่ ⬆ Push ไว้ (`js/game-settings.js`) · ดู/แก้บทบาท-ภูมิประเทศที่ `asset-ready.html` · 🟦 กำหนดการบัง · 🟥 บล็อกการเดิน · 📐 สัดส่วนเทียบตัวละคร', '',
    `ภาพทั้งหมด **${c.all}** · พร้อมใช้ **${c.ready}** · ติ๊กบางข้อ **${c.partial}** · บทบาท: ${Object.entries(c.byRole).map(([k, v]) => k + ' ' + v).join(' · ') || '—'}`, '', '| คีย์ภาพ | บทบาท | ภูมิประเทศ | ที่มาของค่า |', '|---|---|---|---|', ...ready.map(r => `| \`${r.key}\` | ${r.meta.role} | ${r.meta.biome} | ${r.meta.by === 'ai' ? 'AI เดา' : 'ผู้สร้าง'} |`)].join('\n');
  fs.writeFileSync(R('docs/ART-READY-TH.md'), md + '\n'); fs.writeFileSync(R('docs/art-ready.json'), JSON.stringify({ updated: new Date().toISOString().slice(0, 10), counts: c, ready: ready.map(r => ({ key: r.key, src: r.src, role: r.meta.role, biome: r.meta.biome, by: r.meta.by })) }, null, 1));
  console.log('wrote docs/ART-READY-TH.md docs/art-ready.json');
}
