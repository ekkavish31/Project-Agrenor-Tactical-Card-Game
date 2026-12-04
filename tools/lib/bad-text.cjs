/* tools/lib/bad-text.cjs — what a player must never read (Master Audit ข้อ 3 · TODO HANDOFF H5). One list for every audit tool.
   BAD_TEXT is the rule of tools/audit-npc-situations.cjs:94: an unfilled slot {x} · undefined / null / NaN / [object …] · a lowercase latin word of 3+ letters (= a raw id, e.g. 'sib').
   ALLOW = words written in latin ON PURPOSE (each with the reason a person checked) — removed before the test.
   filledSlots(ROOT) = every {slot} the game fills somewhere (js/*.js `.replace(/\{slot\}/g` …) — in raw DATA a known slot is fine, in OUTPUT (after the fill) any {slot} is bad.
   why(text, { raw, slots }) → null | the reason. REPORT ONLY. */
'use strict';
const fs = require('fs'), path = require('path');
const BAD_TEXT = /\{[a-z]+\}|undefined|null|NaN|\[object|(^|[^A-Za-z'’])[a-z]{3,}/;
const ALLOW = [
  { re: /Aetheryn Studio/g, why: 'ชื่อสตูดิโอผู้สร้างบนโลโก้หน้าแรก (js/maker-logo.js) — ต้องมาก่อนรายการชื่อตำนาน (มี Aeth)' },
  { re: /Duum'Lorien|Elu'Mierwaa|Xyriel|Byrexael-Cean|Vaelari|Nul'Duum|Glae|Paelas|Aeth|Veshra|Zern|Wyridean|Serrien/g, why: 'ชื่อเฉพาะในตำนาน เขียนอักษรละตินตั้งใจ (docs/lore/MAIN-STORY-CANON.md · GATES ancient js/village-lines.js:497)' },
  { re: /\bMip\b/g, why: 'ชื่อจิ้งจอก Mip (canon A8)' },
  { re: /\b(HP|EXP|ATK|DEF|SPD|CT|AP|XP|Lv\.?|Esc|WASD|NPC)\b/g, why: 'คำย่อบนหน้าจอเกม (ตัวพิมพ์ใหญ่ ไม่ใช่ id)' }
];
const strip = t => ALLOW.reduce((s, a) => s.replace(a.re, ''), String(t ?? ''));
let SLOTS = null;
function filledSlots(ROOT) {
  if (SLOTS) return SLOTS; SLOTS = new Set(['name']);
  /* .replace(/\{x\}/g, …) · and (H5-3) the string / one-shot forms .replace('{x}', …) · .replaceAll('{x}', …) · .replace(/\{x\}/, …) — e.g. js/crossroads.js voices {c} {to} · js/flat-battle.js {n} */
  for (const f of fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js'))) { const s = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8'); for (const m of s.matchAll(/replace(?:All)?\(\s*(?:['"`]\{(\w+)\}['"`]|\/\\\{(\w+)\\\}\/[gimsuy]*)/g)) SLOTS.add(m[1] || m[2]) }
  return SLOTS;
}
function why(text, o = {}) {
  let t = strip(text); if (!t) return null;
  if (o.raw) { const slots = o.slots || new Set(); const un = [...t.matchAll(/\{(\w+)\}/g)].map(m => m[1]).filter(k => !slots.has(k)); if (un.length) return 'ช่อง {' + un.join('} {') + '} ที่เกมไม่มีที่เติม'; t = t.replace(/\{\w+\}/g, '') }
  const m = BAD_TEXT.exec(t); if (!m) return null;
  return /^\{/.test(m[0]) ? 'ช่อง ' + m[0] + ' ไม่ถูกเติม' : /undefined|null|NaN|\[object/.test(m[0]) ? 'ค่าแปลก "' + m[0].trim() + '"' : 'คำละตินตัวเล็ก "' + m[0].replace(/^[^a-z]/, '') + '" (id ดิบ?)';
}
module.exports = { BAD_TEXT, ALLOW, strip, filledSlots, why };
