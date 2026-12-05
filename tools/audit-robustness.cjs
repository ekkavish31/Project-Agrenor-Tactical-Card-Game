/* node tools/audit-robustness.cjs [--write] [--file <js/x.js>] [--check | --write-baseline]
   Master Audit ข้อ 16 "ความทนทาน (Robustness)" · ชั้นที่ 1 = สแกนโค้ดหาจุดเสี่ยง (ชั้นที่ 2 = บอทป่วน tools/e2e-chaos.cjs).
   Only the scripts a PLAYER runs: every js/*.js loaded by the game pages (index · village-town · world-map · battle-field · place-interior · village-place)
   + the ones js/town-battle.js loads itself — editors / studios are left out.
   R1 กดซ้ำ      an input handler (click / pointer / key) that awaits something (a scene, a fight, a dialog, a fetch) with no guard before the first await
                 → two fast presses run it twice (two scenes, two fights, double reward)
   R2 ธงค้าง     a busy / lock flag set true and set false again WITHOUT try/finally around the awaits in between → one error leaves the game "busy" forever
   R3 แท็บซ่อน   a timer (setInterval / a requestAnimationFrame loop) that moves game state (clock, save, spawn, AI) without checking document.hidden
                 → after the tab comes back the state jumped / piled up
   R4 คีย์ชน     a keydown listener on window / document that does not look at what else owns the keyboard (dialog, cutscene, title, defaultPrevented)
                 → one key does two things, or the wrong layer takes it
   Every finding is a CANDIDATE (⚠): read the code before calling it a bug; a confirmed one becomes a ✗ in docs/audit/ROBUSTNESS-AUDIT-TH.md by hand
   and gets a regression test. REPORT ONLY — never edits game code. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), argv = process.argv, arg = k => { const i = argv.indexOf(k); return i > 0 ? argv[i + 1] : null };
const PAGES = ['index.html', 'village-town.html', 'world-map.html', 'battle-field.html', 'place-interior.html', 'village-place.html'];
const files = new Set();
for (const h of PAGES) { const t = fs.readFileSync(path.join(ROOT, h), 'utf8'); for (const m of t.matchAll(/src="(js\/[^"?]+\.js)/g)) files.add(m[1]) }
for (const m of fs.readFileSync(path.join(ROOT, 'js/town-battle.js'), 'utf8').matchAll(/'(js\/[a-z0-9-]+\.js)/g)) files.add(m[1]);
const LIST = [...files].filter(f => fs.existsSync(path.join(ROOT, f)) && !/studio|editor|asset-request|github-push|card-studio|layout-tab|asset-size/.test(f)).sort();
const ONLY = arg('--file');
const F = [], add = (r, file, line, text, snip) => F.push({ r, sev: '⚠', key: r + ':' + file + ':' + crypto.createHash('md5').update(snip.replace(/\s+/g, '')).digest('hex').slice(0, 8), at: file + ':' + line, text, snip });
const lineAt = (s, i) => s.slice(0, i).split('\n').length;
/* the body of a function starting at s[i] = '{' (strings / templates / comments skipped well enough for this code base) */
function body(s, i) { let d = 0, q = null; for (let j = i; j < s.length && j < i + 40000; j++) { const c = s[j];
  if (q) { if (c === '\\') { j++; continue } if (c === q) q = null; continue }
  if (c === '/' && s[j + 1] === '/') { j = s.indexOf('\n', j); if (j < 0) return s.slice(i); continue }
  if (c === '/' && s[j + 1] === '*') { j = s.indexOf('*/', j + 2) + 1; if (j <= 0) return s.slice(i); continue }
  if (c === "'" || c === '"' || c === '`') { q = c; continue }
  if (c === '{') d++; else if (c === '}' && !--d) return s.slice(i, j + 1) } return s.slice(i, i + 4000) }
const GUARD = /\b(busy|lock(ed)?|running|pending|inFlight|working|playing|opening|closing|starting|isPlaying|disabled|once|done|judged|fighting|acting)\b|\.open\b|dialog\[open\]|return\s*;?\s*\}?|\bif\s*\(\s*!?\s*\w+\s*\)\s*return/;
const OWNERS = /dialog|modal|isPlaying|Cutscene|TitleScreen|defaultPrevented|\.open\b|hidden|busy|locked|activeElement|target|closest|isTrusted|typing|INPUT|TEXTAREA|editable|stopImmediatePropagation/;
for (const f of LIST) {
  if (ONLY && f !== ONLY) continue;
  const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
  /* R1 · async input handlers */
  for (const m of s.matchAll(/(?:\.on(?:click|pointerdown|pointerup|keydown)\s*=\s*async\s*(?:\([^)]*\)|\w+)\s*=>\s*|addEventListener\(\s*['"](?:click|pointerdown|pointerup|keydown)['"]\s*,\s*async\s*(?:\([^)]*\)|\w+)\s*=>\s*|onclick\s*=\s*async\s+function\s*\([^)]*\)\s*)\{/g)) {
    const b = body(s, m.index + m[0].length - 1), k = b.indexOf('await'); if (k < 0) continue;
    const pre = b.slice(0, k); if (GUARD.test(pre)) continue;
    { const ln = lineAt(s, m.index), L = s.split('\n'); if (/robust-ok:/.test((L[ln - 2] || '') + L[ln - 1])) continue }   /* read and confirmed harmless by hand (docs/audit/ROBUSTNESS-AUDIT-TH.md) */
    add('R1', f, lineAt(s, m.index), 'ตัวรับการกด/คีย์ที่ await ' + (b.slice(k, k + 60).replace(/\s+/g, ' ')) + ' … โดยไม่มีตัวกันกดซ้ำก่อน await แรก', b.slice(0, 160));
  }
  /* R2 · busy flags without finally */
  for (const m of s.matchAll(/\b((?:\w+\.)?(?:busy|lock|locked|running|inFlight|working|playing|fighting))\s*=\s*true\b/g)) {
    const name = m[1], rest = s.slice(m.index, m.index + 6000), off = rest.search(new RegExp(name.replace('.', '\\.') + '\\s*=\\s*false\\b'));
    if (off < 0) continue; const mid = rest.slice(0, off);
    if (!/\bawait\b/.test(mid)) continue;            /* no await in between = nothing can leave it set */
    if (/\btry\s*\{/.test(s.slice(Math.max(0, m.index - 300), m.index + off)) && /\bfinally\b/.test(s.slice(m.index, m.index + off + 200))) continue;
    /* a try opened right after the flag (before the first await) whose finally clears it — the camp / turn shape: the flag may be lowered and raised again inside */
    { const tr = mid.search(/\btry\s*\{/), aw = mid.search(/\bawait\b/); if (tr >= 0 && tr < aw && new RegExp('finally\\s*\\{[^}]*' + name.replace('.', '\\.') + '\\s*=\\s*false').test(rest)) continue }
    add('R2', f, lineAt(s, m.index), `ธง ${name}=true … await … ${name}=false ไม่อยู่ใน try/finally → error ระหว่างทางทำให้ค้าง "ยุ่ง" ตลอด`, mid.slice(0, 160));
  }
  /* R3 · timers that move game state while the tab is hidden */
  for (const m of s.matchAll(/setInterval\(\s*(?:\(\)\s*=>\s*|function\s*\(\)\s*)?\{?|function\s+(\w+)\s*\([^)]*\)\s*\{[^}]{0,200}requestAnimationFrame\(\s*\1\s*\)/g)) {
    const seg = s.slice(m.index, m.index + 700);
    if (!/WorldState\??\.(tick|advance|commit)|\bsave\(|writeSave|commit\(|spawn|\.tick\(|advance\(|minutes\s*\+?=|\.hp\s*-?=/.test(seg)) continue;
    if (/document\.hidden|visibilityState|Math\.min\(\s*dt|dt\s*>\s*\d|clamp/.test(seg)) continue;
    add('R3', f, lineAt(s, m.index), 'ตัวจับเวลา/ลูปที่เปลี่ยนสถานะเกม (นาฬิกา/เซฟ/เกิดศัตรู) ไม่ดู document.hidden และไม่จำกัด dt', seg.slice(0, 160));
  }
  /* R4 · window / document keydown listeners that ignore other owners */
  for (const m of s.matchAll(/(?:\b(?:window|document|root|addEventListener)\b[\w.]*\s*\(\s*['"]keydown['"]\s*,|(?:window|document)\.onkeydown\s*=)/g)) {
    if (!/(window|document|root)\.|^addEventListener/.test(s.slice(Math.max(0, m.index - 12), m.index + 20)) && !/^addEventListener/.test(m[0])) continue;
    let i = m.index + m[0].length, seg = s.slice(i, i + 900); const ref = seg.match(/^\s*([A-Za-z_$][\w$]*)\s*[,)]/);
    if (ref) { const re = new RegExp('(?:function\\s+' + ref[1] + '\\s*\\(|(?:const|let|var)\\s+' + ref[1] + '\\s*=|,\\s*' + ref[1] + '\\s*=\\s*\\(?\\w*\\)?\\s*=>)', 'g'); let d = -1; for (const x of s.matchAll(re)) { if (d < 0 || Math.abs(x.index - m.index) < Math.abs(d - m.index)) d = x.index } if (d >= 0) seg = s.slice(d, d + 900) }   /* the NEAREST declaration (a file can have many \`key\` functions) */
    { const pre = s.slice(Math.max(0, m.index - 40), m.index); if (/^addEventListener/.test(m[0]) && /([\w$\]\)]+)\.\s*$/.test(pre) && !/\b(window|document|root|self|globalThis)\.\s*$/.test(pre)) continue }   /* el.addEventListener = scoped to that element */
    if (/removeEventListener\s*$/.test(s.slice(m.index, m.index + m[0].length).replace(/\s*\(\s*['"]keydown['"]\s*,$/, ''))) continue;   /* a removal is not a listener */
    if (OWNERS.test(seg.slice(0, 500))) continue;
    /* v98.1429 · the OWNER pattern: a listener added while an overlay is up and removed when it closes (removeEventListener of the same
       function in the file) that stops the key from going further — it IS the owner of the keyboard for that moment, not a victim */
    if (ref && new RegExp('removeEventListener\\(\\s*[\'"]keydown[\'"]\\s*,\\s*' + ref[1] + '\\b').test(s.slice(Math.max(0, m.index - 3000), m.index + 3000)) && /stopPropagation|stopImmediatePropagation/.test(seg)) continue;
    /* a listener read and confirmed harmless by hand carries  key-ok: <reason>  in a comment on its line or the line before (docs/audit/ROBUSTNESS-AUDIT-TH.md) */
    { const ln = lineAt(s, m.index), L = s.split('\n'); if (/key-ok:/.test((L[ln - 2] || '') + L[ln - 1])) continue }
    add('R4', f, lineAt(s, m.index), 'ตัวฟังคีย์ระดับหน้า ไม่ดูว่ามีหน้าต่าง/คัทซีน/หน้าแรกถือคีย์อยู่ (dialog · Cutscene.isPlaying · defaultPrevented)', seg.slice(0, 160));
  }
}
const by = r => F.filter(f => f.r === r);
const NAME = { R1: 'กดซ้ำ (async ไม่มีตัวกัน)', R2: 'ธงยุ่งค้าง (ไม่มี finally)', R3: 'แท็บซ่อน (ตัวจับเวลาเปลี่ยนสถานะ)', R4: 'คีย์ชน (ไม่ดูเจ้าของคีย์)' };
console.log(`audit-robustness: ไฟล์ผู้เล่น ${LIST.length} · ` + Object.keys(NAME).map(r => r + ' ' + by(r).length).join(' · '));
if (argv.includes('--write')) {
  let o = `# รายงานความทนทาน · สแกนโค้ด (Master Audit ข้อ 16 · ชั้นที่ 1)\n\n> สร้างโดย \`node tools/audit-robustness.cjs --write\` · ${new Date().toISOString().slice(0, 10)} · สแกน ${LIST.length} ไฟล์ที่ผู้เล่นรันจริง (ไม่รวม editor/studio) · **ทุกข้อเป็น "จุดต้องสงสัย" ⚠ ต้องอ่านโค้ดยืนยันก่อน** · ข้อที่ยืนยันแล้วอยู่ในหัวข้อ "ยืนยันแล้ว" ท้ายไฟล์ (เขียนมือ ไม่ถูกเขียนทับ)\n\n`;
  for (const r of Object.keys(NAME)) { o += `## ${r} ${NAME[r]} — ${by(r).length}\n`; for (const x of by(r)) o += `- \`${x.at}\` ${x.text.replace(/\|/g, '\\|')}\n`; o += '\n' }
  const out = path.join(ROOT, 'docs/audit/ROBUSTNESS-AUDIT-TH.md'), keep = fs.existsSync(out) ? (fs.readFileSync(out, 'utf8').split('\n## ยืนยันแล้ว')[1] || null) : null;
  o += '\n## ยืนยันแล้ว' + (keep ?? ' (อ่านโค้ด/ทดลองแล้ว · เขียนมือ)\n- (ยังไม่มี)\n');
  fs.writeFileSync(out, o); console.log('written docs/audit/ROBUSTNESS-AUDIT-TH.md');
} else if (!argv.includes('--check') && !argv.includes('--write-baseline')) for (const x of F.slice(0, 60)) console.log(`  ${x.r} ${x.at}  ${x.text.slice(0, 110)}`);
require('./lib/audit-baseline.cjs').run('audit-robustness', F.map(f => ({ key: f.key, sev: f.sev, text: f.text })), argv);
