/* node tools/audit-cards.cjs [--write] [--id <id>] [--check] [--write-baseline]
   Master Audit ข้อ 1ซ — CARDS · MONSTERS · ITEMS (ขยาย Master Audit ข้อ (1) · ผู้ใช้อนุมัติ 4 ธ.ค. 2026 · skill .claude/skills/card-authoring/SKILL.md).
   REPORT ONLY: reads the game's own data, never edits it. ✗ = must fix · ⚠ = a person / the creator judges.
   C · battle cards (js/tactics-decks.js COMBAT · MOVE), per card:
     C1 a rule in the flat battle (js/flat-battle.js CARD — the same check as tools/test-card-coverage.cjs) ✗
     C2 a Thai name ✗                       C3 text: js/card-lore.js 'a-'/'m-' desc + use · js/card-studio.js INFO (combat; else the generic "โจมตี" text) ⚠
     C4 art: manifest 'tactic-card-<id>' final (else the code-drawn placeholder js/code-card-art.js) ⚠
     C5 a way to get it: starter deck · ally signature / look signature · level-up (js/progression.js LEVEL_CARDS) · chaos (js/chaos.js UNLOCKS) ·
        card shop / trainers / boss lair (js/card-sources.js) · any StarterKit.unlock({group,id}) in the game (story rewards …) — none = ⚠ (dynamic sources exist: read before judging)
     C6 a card id named by a source that does not exist ✗
   M · monsters (js/town-battle.js MON): M1 Thai name ✗ · M2 art assets/enemies/<img>.webp or code art (js/code-monsters.js) ⚠ · M3 named anywhere outside the MON table (spawns, bosses, events) ⚠
   I · items (js/adventure-data.js CONSUMABLES · GOODS · EVENT_CARDS): I1 Thai name ✗ · I2 story text (js/card-lore.js) ⚠ · I3 named anywhere outside adventure-data (reward / shop / drop) ⚠
   --write → docs/audit/CARDS-AUDIT-TH.md · --id <id> → one card / monster / item on the console · --check / --write-baseline → tools/lib/audit-baseline.cjs */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), THAI = /[฀-๿]/;
const lineOf = (src, i) => src.slice(0, i).split('\n').length;
const ctx = () => { const c = { window: {}, console, Math, Date, JSON, Object, Array, Set, Map, Number, String, Symbol, setTimeout, clearTimeout, localStorage: { getItem: () => null, setItem() { } } }; c.globalThis = c; c.root = c; c.window = c; vm.createContext(c); return c };
const C = ctx();
for (const f of ['js/tactics-decks.js', 'js/card-lore.js', 'js/asset-manifest.js', 'js/adventure-data.js']) vm.runInContext(read(f), C, { filename: f });
const TD = C.TacticsDecks, LORE = C.CardLore.all(), MAN = C.ASSET_MANIFEST, AD = C.ADVENTURE_DATA;
const assetStatus = id => (MAN.assets || []).find(a => a.id === id)?.status || null;
/* the JS files of the game (creator tools excluded — same list as tools/audit-player-text.cjs U_DEV_FILES) */
const DEV = /^(asset-|studio-|editor|github-|card-studio|card-design|image-catalog|framegen|pose-sheet|proportion-|field-edit|layout-|speed-check|dev-window|manifest-|place-build|village-asset-edit|town-ux|depth-style|walk-speed-editor|character-scale|asset-manifest|attack-profiles|game-settings|story-map-|realm-proposals|realm-cells|vfx-)/;
const JS = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).map(f => ({ f: 'js/' + f, src: read('js/' + f), dev: DEV.test(f) }));
const F = []; const find = (sec, id, sev, text, at) => F.push({ key: sec + ':' + id + ':' + text.replace(/\s+/g, '').slice(0, 40), sec, id, sev, text, at });

/* ---------- C · cards ---------- */
const fb = read('js/flat-battle.js'); const block = name => { const i = fb.indexOf('const ' + name + ' = {'); if (i < 0) return ''; let d = 0, j = fb.indexOf('{', i); const s = j; for (; j < fb.length; j++) { if (fb[j] === '{') d++; else if (fb[j] === '}' && !--d) break } return fb.slice(s, j + 1) };
const CARD_RULES = block('CARD'), hasRule = id => new RegExp('(^|[\\s,{])' + id + '\\s*:').test(CARD_RULES);
const cs = read('js/card-studio.js'), infoAt = cs.indexOf('const INFO={'), infoSrc = infoAt < 0 ? '' : cs.slice(infoAt, cs.indexOf('};', infoAt) > 0 ? cs.indexOf('};', infoAt) : infoAt + 20000);
const hasInfo = id => new RegExp('[{,\\s]' + id + ':\\[').test(infoSrc);
const cards = [...Object.entries(TD.COMBAT || {}).map(([id, c]) => ({ id, g: 'combat', k: 'c:' + id, c })), ...Object.entries(TD.MOVE || {}).map(([id, c]) => ({ id, g: 'movement', k: 'm:' + id, c }))];
const known = new Set(cards.map(c => c.k));
const src = {}; const addSrc = (k, how, at) => { (src[k] ||= []).push({ how, at }) };
for (const [g, list] of [['combat', TD.STARTER?.combat], ['movement', TD.STARTER?.movement]]) for (const id of Object.keys(list || {})) addSrc((g === 'combat' ? 'c:' : 'm:') + id, 'สำรับเริ่มต้น', 'js/tactics-decks.js STARTER');
for (const [ally, id] of Object.entries(TD.SIGNATURE || {})) addSrc('c:' + id, 'ท่าประจำตัว ' + ally, 'js/tactics-decks.js SIGNATURE');
for (const c of cards) if (c.c.look || c.c.owner) addSrc(c.k, 'ท่าประจำตัวตัวเอก (' + (c.c.look || c.c.owner) + ')', 'js/starter-kit.js unlockSignature');
/* v98.1675 · cards taught by a job line (js/progression.js JOBS · Lv.2, 4, 5, 7) */
{ const s = read('js/progression.js'), i = s.indexOf('const JOBS = {'); for (const m of s.slice(i, s.indexOf('\n  };', i)).matchAll(/name: '([^']+)'.*?cards: \[([^\]]*)\]/g)) for (const c of m[2].matchAll(/'(\w+)'/g)) addSrc('c:' + c[1], 'อาชีพ ' + m[1], 'js/progression.js:' + lineOf(s, i + m.index));
  { const q = s.indexOf('const RECIPE = ['); for (const m of s.slice(q, s.indexOf(']', q)).matchAll(/'([WRMCOG]{3})'/g)) addSrc('c:job' + m[1], 'สูตรอาชีพ ' + [...m[1]].join('+'), 'js/progression.js:' + lineOf(s, q)) }   /* v98.1802 */
  const k = s.indexOf('const MIX = {'); for (const m of s.slice(k, s.indexOf('\n  };', k)).matchAll(/(mix[A-Z]+): \{ name: '([^']+)'/g)) addSrc('c:' + m[1], 'อาชีพผสม ' + m[2], 'js/progression.js:' + lineOf(s, k + m.index)) }
/* every {group:'combat'|'movement', id:'x'} written in a game file (StarterKit.unlock lists · LEVEL_CARDS · rewards) */
const refs = [];
for (const { f, src: s, dev } of JS) { if (dev) continue;
  for (const m of s.matchAll(/group:\s*'(combat|movement)'\s*,\s*id:\s*'(\w+)'/g)) { const k = (m[1] === 'combat' ? 'c:' : 'm:') + m[2], at = f + ':' + lineOf(s, m.index); refs.push({ k, at }); addSrc(k, f === 'js/progression.js' ? 'เลเวลอัป' : 'รางวัลในเกม', at) }
  if (f === 'js/card-sources.js') { const blocks = { TIER: 'ร้านการ์ด', TRAINERS: 'ครูสอนท่า', BOSS_CARD: 'รังบอส' };
    for (const [b, how] of Object.entries(blocks)) { const i = s.indexOf('const ' + b + ' = {'), e = s.indexOf('\n  };', i) > 0 && b !== 'BOSS_CARD' ? s.indexOf('\n  };', i) : s.indexOf('\n', i); for (const m of s.slice(i, e).matchAll(/'([cm]):(\w+)'/g)) { const at = f + ':' + lineOf(s, i + m.index); refs.push({ k: m[1] + ':' + m[2], at }); addSrc(m[1] + ':' + m[2], how, at) } } }
  if (f === 'js/boss-gear.js') for (const m of s.matchAll(/card:\s*'(\w+)'/g)) { const at = f + ':' + lineOf(s, m.index); refs.push({ k: 'c:' + m[1], at }); addSrc('c:' + m[1], 'ดันเจี้ยนเควสรอง', at) }   /* v98.1648 */
  if (f === 'js/chaos.js') for (const m of s.matchAll(/\{\s*at:\s*\d+\s*,\s*id:\s*'(\w+)'/g)) { const at = f + ':' + lineOf(s, m.index); refs.push({ k: 'c:' + m[1], at }); addSrc('c:' + m[1], 'พลังโกลาหล', at) } }
const cardRow = {};
for (const c of cards) {
  const lk = (c.g === 'combat' ? 'a-' : 'm-') + c.id, shown = C.CardLore.get(lk), art = assetStatus('tactic-card-' + c.id), r = cardRow[c.k] = { ...c, lore: !!shown?.desc, use: !!shown?.use, loreT: !LORE[lk] && !!LORE['t-' + c.id], info: c.g === 'movement' || hasInfo(c.id), art, src: src[c.k] || [] };
  if (c.g === 'combat' && !hasRule(c.id)) find('C1', c.k, '✗', 'ไม่มีกติกาในสนามแบน (js/flat-battle.js CARD) → ผู้เล่นเห็น "ยังไม่รองรับในสนามแบน"', 'js/tactics-decks.js COMBAT');
  if (!c.c.name || !THAI.test(c.c.name)) find('C2', c.k, '✗', 'ไม่มีชื่อไทย', 'js/tactics-decks.js');
  /* what the card-get scene really shows: CardLore.get('a-'|'m-' + id) (js/starter-kit.js:41 → js/item-get.js:17 · v98.1413 also finds stories written as 't-' + id) */
  if (!r.lore && LORE['t-' + c.id]) find('C3', c.k, '✗', 'มีเรื่องเขียนไว้ใน js/card-lore.js "t-' + c.id + '" แต่ CardLore.get("' + lk + '") ไม่เจอ → ฉากได้การ์ดไม่แสดงเรื่อง', 'js/card-lore.js');
  else if (!r.lore) find('C3', c.k, '⚠', 'ไม่มีเรื่องในสมุดการ์ด (js/card-lore.js "' + lk + '" หรือ "t-' + c.id + '")', 'js/card-lore.js');
  else if (!r.use) find('C3', c.k, '⚠', 'มีเรื่องแต่ไม่มีบรรทัดกติกา (use) — ฉากได้การ์ดแสดงช่องกติกาว่าง', 'js/card-lore.js');
  if (!r.info) find('C3', c.k, '⚠', 'ไม่มีข้อความบนการ์ดใน js/card-studio.js INFO → ใช้ข้อความกลาง "โจมตี"', 'js/card-studio.js:' + lineOf(cs, infoAt));
  if (art !== 'final') find('C4', c.k, '⚠', art ? 'ภาพการ์ดสถานะ ' + art + ' (ยังไม่ใช่ภาพจริง)' : 'ไม่มีภาพการ์ด — ใช้ภาพแทนที่วาดด้วยโค้ด (js/code-card-art.js)', 'manifest tactic-card-' + c.id);
  if (!r.src.length) find('C5', c.k, '⚠', 'ไม่พบทางได้การ์ดใบนี้ในเกม (ไม่อยู่ในสำรับเริ่ม · ท่าประจำตัว · เลเวลอัป · ร้าน · ครู · รังบอส · รางวัล)', 'js/tactics-decks.js');
}
for (const r of refs) if (!known.has(r.k)) find('C6', r.k, '✗', 'แหล่งได้การ์ดอ้าง id ที่ไม่มีอยู่จริง', r.at);

/* ---------- M · monsters ---------- */
const tb = read('js/town-battle.js'), monAt = tb.indexOf('const MON = {'); let monEnd = monAt; { let d = 0, j = tb.indexOf('{', monAt); for (; j < tb.length; j++) { if (tb[j] === '{') d++; else if (tb[j] === '}' && !--d) break } monEnd = j }
const monSrc = tb.slice(monAt, monEnd), MON = {};
for (const m of monSrc.matchAll(/^\s{4}(\w+):\s*\{\s*name:\s*'([^']*)'([^\n]*)/gm)) { const img = /img:\s*'([^']+)'/.exec(m[3])?.[1], artAs = /artAs:\s*'([^']+)'/.exec(m[3])?.[1]; MON[m[1]] = { name: m[2], img, artAs, line: lineOf(tb, monAt + m.index) } }
const codeMon = read('js/code-monsters.js'), tbOutside = tb.slice(0, monAt) + tb.slice(monEnd);
const monRow = {};
for (const [id, m] of Object.entries(MON)) {
  const files = JS.filter(j => !j.dev && (j.f === 'js/town-battle.js' ? new RegExp("['\"`]" + id + "['\"`]").test(tbOutside) : new RegExp("['\"`]" + id + "['\"`]").test(j.src))).map(j => j.f);
  const pic = m.img && fs.existsSync(path.join(ROOT, 'assets/enemies/' + m.img + '.webp')), code = new RegExp('\\b' + (m.artAs || id) + '\\s*:').test(codeMon);
  const r = monRow[id] = { id, ...m, files, pic, code };
  if (!THAI.test(m.name)) find('M1', id, '✗', 'ไม่มีชื่อไทย', 'js/town-battle.js:' + m.line);
  if (!pic && !code) find('M2', id, '⚠', 'ไม่มีภาพ assets/enemies/' + (m.img || id) + '.webp และไม่มีภาพวาดด้วยโค้ด', 'js/town-battle.js:' + m.line);
  if (!files.length) find('M3', id, '⚠', 'ไม่มีที่เกิด — id ไม่ถูกอ้างนอกตาราง MON (ศัตรูที่ผู้เล่นไม่เคยเจอ?)', 'js/town-battle.js:' + m.line);
}

/* ---------- I · items ---------- */
const adSrc = read('js/adventure-data.js'), itemRow = {};
const groups = [['CONSUMABLES', 'ของใช้', 'c-'], ['GOODS', 'ของขาย/วัตถุดิบ', 'g-'], ['EVENT_CARDS', 'การ์ดเหตุการณ์', 'ev-']];
for (const [G, label, pre] of groups) for (const [id, it] of Object.entries(AD[G] || {})) {
  if (!it || typeof it !== 'object' || !('name' in it)) continue;
  /* adventure-data itself also hands items out (AREAS drops · MAYA_OF …): a definition is written `id:` (no quotes), so any quoted / dotted use counts */
  const re = new RegExp("['\"`.]" + id + "\\b"), files = JS.filter(j => !j.dev && re.test(j.src)).map(j => j.f);
  /* every consumable that is not a gift is in the general shop (js/bag.js shop: AD.CONSUMABLES filter !gift) and in loot unless noLoot (js/bag.js loot) */
  if (G === 'CONSUMABLES' && !it.gift) files.push('js/bag.js (ร้าน' + (it.noLoot ? '' : ' · ของตก') + ' — ทุกชิ้นที่ไม่ใช่ gift)');
  const lore = C.CardLore.get(pre + id) || LORE[id], at = 'js/adventure-data.js:' + lineOf(adSrc, adSrc.indexOf(id + ':'));
  itemRow[G + ':' + id] = { id, G, label, name: it.name, lore: !!lore?.desc, files };
  if (!THAI.test(it.name || '')) find('I1', G + ':' + id, '✗', 'ไม่มีชื่อไทย', at);
  if (!lore?.desc) find('I2', G + ':' + id, '⚠', 'ไม่มีเรื่องในสมุด (js/card-lore.js "' + pre + id + '")', at);
  if (!files.length) find('I3', G + ':' + id, '⚠', 'ไม่ถูกอ้างนอก adventure-data — ไม่มีทางได้/ใช้ในเกม?', at);
}

/* ---------- output ---------- */
const xs = F.filter(f => f.sev === '✗'), ws = F.filter(f => f.sev === '⚠'), bySec = s => F.filter(f => f.sec === s);
const argv = process.argv, idArg = argv.includes('--id') ? argv[argv.indexOf('--id') + 1] : null;
if (idArg) {
  const k = cardRow['c:' + idArg] || cardRow['m:' + idArg] || cardRow[idArg]; const mo = monRow[idArg]; const it = Object.values(itemRow).find(r => r.id === idArg);
  if (k) console.log('การ์ด', k.k, k.c.name, '· เรื่อง', k.lore ? '✓' : '✗', '· ข้อความ', k.info ? '✓' : '✗', '· ภาพ', k.art || 'โค้ด', '\n  ทางได้:', k.src.map(s => s.how + ' (' + s.at + ')').join(' · ') || 'ไม่พบ');
  if (mo) console.log('มอนสเตอร์', mo.id, mo.name, '· ภาพ', mo.pic ? 'ไฟล์' : mo.code ? 'โค้ด' : '✗', '· ถูกอ้างใน', mo.files.join(' · ') || 'ไม่มี');
  if (it) console.log('ไอเทม', it.G, it.id, it.name, '· เรื่อง', it.lore ? '✓' : '✗', '· ถูกอ้างใน', it.files.join(' · ') || 'ไม่มี');
  for (const f of F.filter(f => f.id.endsWith(idArg))) console.log(' ', f.sev, f.sec, f.text, '·', f.at);
  if (!k && !mo && !it) console.log('ไม่พบ id', idArg);
}
const n = { cards: cards.length, combat: Object.keys(TD.COMBAT).length, move: Object.keys(TD.MOVE).length, mon: Object.keys(MON).length, items: Object.keys(itemRow).length,
  art: cards.filter(c => cardRow[c.k].art === 'final').length, noSrc: cards.filter(c => !cardRow[c.k].src.length).length };
const SECS = { C1: 'กติกาในสนาม', C2: 'ชื่อการ์ด', C3: 'ข้อความ/เรื่อง', C4: 'ภาพการ์ด', C5: 'ทางได้', C6: 'id ที่ไม่มีจริง', M1: 'ชื่อมอนสเตอร์', M2: 'ภาพมอนสเตอร์', M3: 'ที่เกิด', I1: 'ชื่อไอเทม', I2: 'เรื่องไอเทม', I3: 'ทางได้/ใช้ไอเทม' };
if (!idArg) console.log(`การ์ด ${n.cards} (ต่อสู้ ${n.combat} · เดิน ${n.move}) · มอนสเตอร์ ${n.mon} · ไอเทม ${n.items} · ✗ ${xs.length} · ⚠ ${ws.length}\n` + Object.entries(SECS).map(([s, t]) => `  ${s} ${t}: ✗ ${bySec(s).filter(f => f.sev === '✗').length} · ⚠ ${bySec(s).filter(f => f.sev === '⚠').length}`).join('\n'));
if (argv.includes('--write')) {
  const esc = s => String(s).replace(/\|/g, '/');
  let o = `# รายงานตรวจการ์ด · มอนสเตอร์ · ไอเทม (Master Audit ข้อ 1ซ)\n\n> สร้างโดย \`node tools/audit-cards.cjs --write\` · ${new Date().toISOString().slice(0, 10)} · รายงานอย่างเดียว ไม่แก้ข้อมูลเกม · skill \`.claude/skills/card-authoring/SKILL.md\` · ✗ = ต้องแก้ · ⚠ = ผู้สร้าง/คนอ่านตัดสิน\n\n## สรุป\n- การ์ด ${n.cards} (ต่อสู้ ${n.combat} · เดิน ${n.move}) · มีภาพจริง ${n.art} · ไม่พบทางได้ ${n.noSrc} · มอนสเตอร์ ${n.mon} · ไอเทม ${n.items}\n- **✗ ${xs.length}** · ⚠ ${ws.length}\n\n| หมวด | ✗ | ⚠ |\n|---|---|---|\n`;
  o += Object.entries(SECS).map(([s, t]) => `| ${s} ${t} | ${bySec(s).filter(f => f.sev === '✗').length} | ${bySec(s).filter(f => f.sev === '⚠').length} |`).join('\n') + '\n';
  o += `\n## C · การ์ด (หนึ่งแถวต่อใบ)\nเรื่อง = js/card-lore.js · ข้อความ = js/card-studio.js INFO · ภาพ = manifest \`tactic-card-<id>\` (โค้ด = ภาพแทนจาก js/code-card-art.js)\n\n| การ์ด | ชื่อ | กติกา | เรื่อง | ข้อความ | ภาพ | ทางได้ |\n|---|---|---|---|---|---|---|\n`;
  o += cards.map(c => { const r = cardRow[c.k]; return `| \`${c.k}\` | ${esc(c.c.name || '—')} | ${c.g === 'movement' || hasRule(c.id) ? '✓' : '✗'} | ${r.lore ? (r.loreT ? '✓ (t-)' : '✓') + (r.use ? '' : ' ไม่มี use') : '—'} | ${r.info ? '✓' : '—'} | ${r.art || 'โค้ด'} | ${[...new Set(r.src.map(s => s.how))].join(' · ') || '**ไม่พบ**'} |` }).join('\n') + '\n';
  o += `\n## M · มอนสเตอร์ (js/town-battle.js MON)\n| id | ชื่อ | ภาพ | ถูกอ้างใน |\n|---|---|---|---|\n` + Object.values(monRow).map(m => `| \`${m.id}\` | ${esc(m.name)} | ${m.pic ? 'ไฟล์' : m.code ? 'โค้ด' : '✗'} | ${m.files.slice(0, 4).join(' · ') || '**ไม่มี**'}${m.files.length > 4 ? ' …' : ''} |`).join('\n') + '\n';
  o += `\n## I · ไอเทม (js/adventure-data.js)\n| กลุ่ม | id | ชื่อ | เรื่อง | ถูกอ้างใน |\n|---|---|---|---|---|\n` + Object.values(itemRow).map(r => `| ${r.label} | \`${r.id}\` | ${esc(r.name)} | ${r.lore ? '✓' : '—'} | ${r.files.slice(0, 3).join(' · ') || '**ไม่มี**'}${r.files.length > 3 ? ' …' : ''} |`).join('\n') + '\n';
  o += `\n## ข้อพบ\n` + (F.length ? Object.keys(SECS).filter(s => bySec(s).length).map(s => `### ${s} ${SECS[s]}\n` + bySec(s).map(f => `- ${f.sev} \`${f.id}\` — ${f.text} · \`${f.at}\``).join('\n')).join('\n\n') : 'ไม่พบ') + '\n';
  o += `\n## ⏸ ยังไม่ได้ตรวจ / ตรวจไม่ได้ด้วยเครื่องมือนี้\n- ทางได้แบบไดนามิก (ร้านสุ่มรายวัน · CardForge รางวัล · ของที่ประกอบ id จากตัวแปร) — C5/I3 "ไม่พบ" ต้องอ่านโค้ดยืนยันก่อนสรุปว่าได้ไม่ได้\n- ความยาก/สมดุล (ข้อ 7): ใบไหนมาช่วงไหนเทียบพลัง · ราคาร้านเทียบรายได้ · มอนสเตอร์ตามช่วงเรื่อง\n- ข้อความบนการ์ดตรงกับกติกาจริงไหม (ตัวเลขใน INFO เทียบ flat-battle) · canon ของการ์ด (Canon A §6: มอนสเตอร์ไม่ดรอปการ์ด — \`tools/audit-lore-text.cjs\` กฎ card-drop)\n- ภาพการ์ดสวย/ตรงเรื่อง (ผู้ใช้ดู)\n`;
  fs.writeFileSync(path.join(ROOT, 'docs/audit/CARDS-AUDIT-TH.md'), o); console.log('wrote docs/audit/CARDS-AUDIT-TH.md');
}
if (argv.includes('--check') || argv.includes('--write-baseline')) require('./lib/audit-baseline.cjs').run('audit-cards', F.map(f => ({ key: f.key, sev: f.sev })));
