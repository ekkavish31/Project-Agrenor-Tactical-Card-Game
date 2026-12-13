/* node tools/audit-player-text.cjs [--write] [--check] [--write-baseline] — Master Audit ข้อ 3 "ข้อความที่ผู้เล่นเห็น" + สัญญาเหตุการณ์ (TODO HANDOFF H5).
   REPORT ONLY — never edits a line or game code.
   T · text in the game DATA: every string with Thai in it, in every data table the game ships (VillageLife.P · VillageLines · Settlements · StoryCast · Crossroads ·
       MainQuests · Story.steps · STORY_DATA · PartyTalk · ADVENTURE_DATA · WorldGen · TownServices · Endings · MainStory · StoryWorld · Titles), checked with
       tools/lib/bad-text.cjs (the rule of tools/audit-npc-situations.cjs + the allow list with reasons): a {slot} the game never fills · a raw latin id · undefined/null/NaN.
       The text the tools SIMULATE (lines after the fill) is checked by those tools with the same rule: audit-npc-situations (cells) · audit-crossroads · audit-quests.
   V · event contract: every Mind.emit / ev( call (js/world-map.js · place-services · player-shop · village-journal …) — which names it sends with an id (who → whoName ·
       dest → destName · town → townName) — and the real VillageMind.fillSlots run with an id that is NOT a villager (the sibling 'sib' · the hero): does the player
       read the name or the raw id? (the "sib" bug: js/world-map.js party:ko sends whoName, js/village-mind.js fillSlots prefers the id)
   --write → docs/audit/PLAYER-TEXT-AUDIT-TH.md · --check / --write-baseline → tools/lib/audit-baseline.cjs (docs/audit/baselines/audit-player-text.json) */
'use strict';
global.window = global; global.self = global;
global.document = { readyState: 'loading', body: { classList: { contains: () => false } }, addEventListener() { }, querySelector: () => null, getElementById: () => null };
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), J = f => require('../js/' + f), argv = process.argv;
J('village-life.js'); J('village-lines.js'); global.Titles = J('titles.js'); const M = global.MainStory = J('main-story.js');
global.Factions = { add() { }, priceMult: () => 1, rep: () => 0, tier: () => null }; global.Settlements = J('settlements.js'); global.StoryWorld = J('story-world.js');
global.Endings = J('endings.js'); global.StoryCast = J('story-cast.js'); J('main-quests.js'); J('adventure-data.js'); J('crossroads.js'); J('party-talk.js'); J('town-services.js');
J('world-norchorthal.js'); J('world-scale.js'); J('world-gen.js'); J('dialogue-backdrops.js'); J('story-data.js'); J('story-quests.js');
const { create: mindCreate } = J('village-mind.js');
const BT = require('./lib/bad-text.cjs'), SLOTS = BT.filledSlots(ROOT), GG = globalThis, P = GG.VillageLife.P;
const md = (s, n = 110) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, n);
const JS = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')), SRC = {}; const srcOf = f => SRC[f] ||= fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').split('\n');
const cite = t => { const k = String(t).split(/[{\n]/)[0].slice(0, 18); if (k.length < 5) return ''; for (const f of JS) { const ls = srcOf(f); for (let i = 0; i < ls.length; i++) if (ls[i].includes(k)) return 'js/' + f + ':' + (i + 1) } return '' };
const F = [];
const find = (sec, sev, key, text, at) => F.push({ sec, sev, key: sec + ':' + key, text, at });

/* ---------- T · the data ---------- */
const MODS = { VillageLife: ['P'], VillageLines: null, Settlements: null, StoryCast: null, Crossroads: ['EVENTS', 'STAT_NAME'], MainQuests: ['STEPS', 'TOWN'], Story: ['steps'], STORY_DATA: null, PartyTalk: null, ADVENTURE_DATA: null, WorldGen: ['TOWNS', 'DESTS', 'FOES', 'BIOME'], TownServices: null, Endings: null, MainStory: null, StoryWorld: null, Titles: null };
const THAI = /[฀-๿]/;
/* fields that are NOT shown to the player (checked: no game code reads them as text) */
const NOT_SHOWN = { q: 'คำถามค้างของผู้เขียนบนบท (BEATS) — ไม่มีโค้ดเกมอ่าน `.q`' };
let strings = 0; const hits = [], skipped = {};
function walk(v, p, seen, depth) {
  if (depth > 12 || v == null) return;
  { const k = p.split('.').pop(); if (NOT_SHOWN[k] && typeof v === 'string') { skipped[k] = (skipped[k] || 0) + 1; return } }
  if (typeof v === 'string') { if (!THAI.test(v)) return; strings++; const w = BT.why(v, { raw: true, slots: SLOTS }); if (w) hits.push({ p, t: v, w }); return }
  if (typeof v !== 'object' || v instanceof RegExp) return; if (seen.has(v)) return; seen.add(v);
  if (Array.isArray(v)) v.forEach((x, i) => walk(x, p + '[' + i + ']', seen, depth + 1)); else for (const [k, x] of Object.entries(v)) walk(x, p + '.' + k, seen, depth + 1);
}
for (const [mod, keys] of Object.entries(MODS)) { const o = GG[mod]; if (!o) { find('T', '✗', 'nomod:' + mod, `โหลดโมดูล ${mod} ไม่ได้ — สแกนไม่ได้`, ''); continue } const seen = new Set(); for (const k of keys || Object.keys(o)) if (typeof o[k] !== 'function') walk(o[k], mod + '.' + k, seen, 0) }
/* one finding per distinct text (the same template stands in many places) */
const byText = new Map(); for (const h of hits) { const x = byText.get(h.t) || { ...h, n: 0, ps: [] }; x.n++; x.ps.push(h.p); byText.set(h.t, x) }
for (const h of byText.values()) find('T', '✗', h.p.replace(/\[\d+\]/g, '[]') + ':' + h.t.replace(/\s+/g, '').slice(0, 24), `${h.w} · "${md(h.t, 90)}" · ${h.n} ที่ (${md(h.ps.slice(0, 3).join(', '), 120)})`, cite(h.t));

/* ---------- U · text written in the CODE (H5-3 · 4 Dec 2026): toasts · dialogs · menus · buttons · labels that are string literals, not data tables ----------
   Every js/*.js file is read as source: each string literal with Thai in it (template parts ${…} dropped · HTML tags/attributes and CSS rules removed · in a CSS block only
   `content:"…"` counts) goes through the same rule. Texts already scanned in T are skipped. A hit in player code is a CANDIDATE (⚠) until a person reads it:
   the ones read and confirmed shown to the player are listed in U_CONFIRMED (✗) with the line that shows them; dev-only lines in U_DEV_TEXT with the switch that hides them. */
const U_DEV_FILES = [   /* creator tools: the player never opens them (editor.html · asset-studio.html · edit mode · dev switches) — counted, not judged */
  [/^(asset-|studio-|editor|github-|card-studio|card-design|image-catalog|framegen|pose-sheet|proportion-|field-edit|layout-|speed-check|manifest-|place-build|village-asset-edit|town-ux|depth-style|walk-speed-editor|code-monsters|character-scale|asset-manifest|attack-profiles)/, 'เครื่องมือผู้สร้าง (editor/studio/asset/push/วัดความเร็ว/โหมดแก้ฉาก · attack-profiles ใช้แค่ weapon-anchor-tab.html · asset-manifest = ทะเบียนภาพ)'],
  [/^game-settings\.js$/, 'สำเนาผัง/การตั้งค่าที่ push เป็น JSON (ชื่อสถานที่อยู่ในค่า ไม่ได้แสดงทั้งก้อน)'],
  [/^(story-map-|realm-proposals|realm-cells)/, 'หน้าแผนที่เรื่อง story-map.html ของผู้สร้าง'],
  [/^vfx-/, 'หน้าทดลองเอฟเฟกต์ vfx-*-preview.html'],
  [/^anim-slot-plan\.js$/, 'แผนช่องท่าทาง โหลดเฉพาะ asset-studio.html (v98.1455 MA12-7)']
];
const U_NOT_SHOWN = [{ key: 'q', why: NOT_SHOWN.q }, { file: 'town-enclosure.js', key: 'note', why: 'บันทึกที่มาของชนิดรั้ว (canon/ข้อเสนอ) ให้ผู้สร้าง — ไม่มีโค้ดเกมแสดง' }, { file: 'town-enclosure.js', key: 'basis', why: 'canon/proposal ของรั้ว' }];
const U_DEV_TEXT = [
  { file: 'run-slots.js', re: /ย้อนโปรเกรส \(dev\)/, why: 'Time machine เปิดเฉพาะโหมดนักพัฒนา (`tmDev` js/run-slots.js:25)' },
  { file: 'story-quests.js', re: /Story\.reset\(\)/, why: 'ปุ่ม "ข้ามบทนำ" มีเฉพาะ `projectA.dev` = 1 (js/story-quests.js:374)' },
  { file: 'console-ui.js', re: /ย้อนโปรเกรส \(dev\)/, why: 'เมนูระบบแสดงข้อนี้เฉพาะ `RS().tm.dev()` (โหมดนักพัฒนา)' },
  { file: 'core.js', re: /version 2|ห้ามเปลี่ยน id หรือ kind/, why: 'ข้อความ Error ภายใน `validateConfig` — ถูก catch แล้วแสดงคำไทย "อ่านข้อมูลการ์ดเดิมไม่ได้…" แทน (js/core.js:6)' }
];
const U_CONFIRMED = [   /* read by a person: shown to the player (✗) */
  { file: 'endings.js', re: /ranger/, why: 'คำอธิบายตอนจบ `desc` แสดงในหน้าต่าง "จุดตัดสินใจสุดท้าย" (js/world-map.js:773 `esc(o.desc)`) — คำเดียวกับ `world` ของ third (ข้อ "ranger" ใน USER-TODO ⑧)' },
  /* read: shown to the player, but the word may be on purpose → ⚠ until the creator chooses (USER-TODO ⑧) */
  { file: 'settings.js', re: /\(fps\)/, sev: '⚠', why: 'อ่านแล้ว: ป้าย "วัดประสิทธิภาพ (fps)" ในหน้าต่างตั้งค่า (js/settings.js:19) ผู้เล่นเห็น — คำเทคนิคตั้งใจหรือเปลี่ยนเป็น "เฟรมต่อวินาที" ให้ผู้ใช้ตัดสิน' },
  { file: 'title-screen.js', re: /assets\/audio\/bgm/, sev: '⚠', why: 'อ่านแล้ว: หน้าเครดิต (CREDITS js/title-screen.js:42-49) แสดง path ไฟล์แทนชื่อผู้ทำดนตรี — ใส่เครดิตจริงหรือคำไทย ให้ผู้ใช้ตัดสิน' }
];
function literals(src) {   /* string literals of a JS source with their line and the object key in front (regex literals skipped) */
  const out = []; let i = 0, line = 1, last = ''; const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue }
    if (c === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++ } i += 2; continue }
    if (c === '/' && (!last || '(,=:[!&|?{};+-*%<>~^'.includes(last))) {   /* a regex literal: skip to its closing slash (classes [...] may hold a slash) */
      let cls = false; i++; while (i < n && src[i] !== '\n') { const d = src[i]; if (d === '\\') { i += 2; continue } if (d === '[') cls = true; else if (d === ']') cls = false; else if (d === '/' && !cls) { i++; break } i++ }
      while (i < n && /[a-z]/.test(src[i])) i++; last = 'r'; continue
    }
    if (c === '"' || c === "'" || c === '`') {
      const q = c, l0 = line, key = (src.slice(Math.max(0, i - 40), i).match(/([A-Za-z_$][\w$]*)\s*:\s*$/) || [])[1] || ''; let s = ''; i++;
      while (i < n) {
        const d = src[i];
        if (d === '\\') { s += src[i + 1] === 'n' ? ' ' : src[i + 1]; i += 2; continue }
        if (q === '`' && d === '$' && src[i + 1] === '{') { let k = 1; i += 2; s += '\u0001'; while (i < n && k) { const e = src[i]; if (e === '{') k++; else if (e === '}') k--; else if (e === '\n') line++; else if (e === '`' || e === "'" || e === '"') { const qq = e; i++; while (i < n && src[i] !== qq) { if (src[i] === '\\') i++; else if (src[i] === '\n') line++; i++ } } i++ } continue }
        if (d === q) { i++; break }
        if (d === '\n') { if (q !== '`') break; line++ }
        s += d; i++;
      }
      out.push({ s, line: l0, key }); last = 's'; continue
    }
    if (!/\s/.test(c)) last = c; i++;
  }
  return out;
}
const CSS_RULE = /\{\s*[a-z-]+\s*:\s*[^;{}]+(;\s*[a-z-]+\s*:\s*[^;{}]+)*;?\s*\}/;   /* a declaration block {prop: value; …} — a JS handler {localStorage.setItem(…)} is not one */
const uClean = s => {
  if (CSS_RULE.test(s)) s = [...s.matchAll(/content\s*:\s*(['"])(.*?)\1/g)].map(m => m[2]).join(' ');   /* a style block: only generated text counts */
  return s.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/<\/?[a-zA-Z\u0001][^>]*>?/g, ' ').replace(/^[^<>]*?["']\s*\/?>/, ' ')
    .replace(/\[[a-z-]+[*^$~|]?=("[^"]*"|'[^']*'|[^\]]*)\]/g, ' ')   /* attribute selectors [aria-label="…"] (querySelector strings) */
    .replace(/\b[a-z-]+="[^"]*"?/g, ' ').replace(/&[a-z]+;|&#\d+;/g, ' ').replace(/\u0001/g, ' ');
};
const seenT = new Set(); { const add = (v, d, seen) => { if (d > 12 || v == null) return; if (typeof v === 'string') { if (THAI.test(v)) seenT.add(v); return } if (typeof v !== 'object' || v instanceof RegExp || seen.has(v)) return; seen.add(v); for (const x of Array.isArray(v) ? v : Object.values(v)) add(x, d + 1, seen) };
  for (const [mod, keys] of Object.entries(MODS)) { const o0 = GG[mod]; if (o0) { const seen = new Set(); for (const k of keys || Object.keys(o0)) if (typeof o0[k] !== 'function') add(o0[k], 0, seen) } } }
const U = { files: 0, literals: 0, game: 0, dev: {}, devText: [], notShown: {}, hits: [] };
for (const f of JS) {
  const devWhy = (U_DEV_FILES.find(([re]) => re.test(f)) || [])[1];
  U.files++;
  for (const { s, line, key } of literals(fs.readFileSync(path.join(ROOT, 'js', f), 'utf8'))) {
    if (!THAI.test(s) || seenT.has(s)) continue; U.literals++;
    const ns = U_NOT_SHOWN.find(x => x.key === key && (!x.file || x.file === f)); if (ns) { U.notShown[key] = (U.notShown[key] || 0) + 1; continue }
    const cs = uClean(s); if (!THAI.test(cs)) continue;   /* the Thai was only inside markup (an aria-label of a selector …) */
    const w = BT.why(cs, { raw: true, slots: SLOTS }); if (!w) continue;
    if (devWhy) { (U.dev[devWhy] ||= new Set()).add(f); U.dev[devWhy].n = (U.dev[devWhy].n || 0) + 1; continue }
    const dt = U_DEV_TEXT.find(x => x.file === f && x.re.test(s)); if (dt) { U.devText.push({ at: 'js/' + f + ':' + line, why: dt.why }); continue }
    U.game++; const cf = U_CONFIRMED.find(x => x.file === f && x.re.test(s)), at = 'js/' + f + ':' + line;
    find('U', cf ? (cf.sev || '✗') : '⚠', f + ':' + uClean(s).replace(/\s+/g, '').slice(0, 24), `${w} · "${md(uClean(s).replace(/\s+/g, ' ').trim(), 100)}"${cf ? ' — ' + cf.why : ' — ผู้สมัคร: ยังไม่ได้อ่านยืนยันว่าแสดงต่อผู้เล่น'}`, at);
  }
}

/* ---------- V · the event contract ---------- */
/* every call that hands an event to the village memory: world-map's ev() wrapper (js/world-map.js:39) · Mind / MIND / M .emit · village-mind's own emit() */
const SITES = [], RECV = /(?<![\w.])(ev|emit)\(|\b(Mind|MIND|M|mind)\??\.emit(?:\?\.)?\(/g;
const argsAt = (s, i) => { const out = []; let d = 0, q = null, a = i; for (let j = i; j < s.length; j++) { const c = s[j];
  if (q) { if (c === '\\') j++; else if (c === q) q = null; continue } if (c === "'" || c === '"' || c === '`') { q = c; continue }
  if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) { if (!d) { out.push(s.slice(a, j)); return out } d-- } else if (c === ',' && !d) { out.push(s.slice(a, j)); a = j + 1 } } return out };
for (const f of JS) srcOf(f).forEach((ln, n) => {
  for (const m of ln.matchAll(RECV)) {
    if (m[1] === 'ev' && f !== 'world-map.js') continue;          /* ev() is the Mind wrapper only in world-map.js */
    if (m[1] === 'emit' && f !== 'village-mind.js') continue;     /* a bare emit() elsewhere is not the village memory (e.g. the asset studio) */
    if (/function\s+(ev|emit)\s*\($/.test(ln.slice(0, m.index + m[0].length)) || /^\s*(\*|\/\/|\/\*)/.test(ln)) continue;   /* a definition or a comment */
    const [type0 = '', obj0 = ''] = argsAt(ln, m.index + m[0].length), type = type0.trim().replace(/\s+/g, ' '), obj = obj0.trim();
    if (type === 'type') continue;                                 /* a wrapper passing its own argument on (world-map.js ev → Mind.emit) */
    const has = k => new RegExp('(^|[{,\\s])' + k + '\\s*[:,}]').test(obj), whoV = (obj.match(/(?:^|[{,\s])who\s*:\s*([^,}]+)/) || [])[1]?.trim() || (has('who') ? 'who' : '');
    SITES.push({ at: 'js/' + f + ':' + (n + 1), f, type, obj, whoV, who: has('who'), whoName: has('whoName'), dest: has('dest'), destName: has('destName'), town: has('town'), townName: has('townName'), party: /\bp\.key\b|\bm\.key\b|party/.test(obj) });
  }
});
/* where the ids sent as `who` really come from — each must be a villager of VillageLife.P, or the sender must add whoName and the filler must use it */
try { J('card-sources.js') } catch (e) { } try { J('village-journal.js') } catch (e) { }
const SRC_IDS = [
  ['ทีม (party:ko · js/world-map.js:1378 · VillageLife.ALLY_STATS)', Object.keys(GG.VillageLife.ALLY_STATS || {})],
  ['รับเข้าทีม/ดวล (js/place-services.js:189 · :240 · VillageLife.RECRUIT)', Object.keys(GG.VillageLife.RECRUIT || {})],
  ['ครูสอนท่า (train:learn · js/card-sources.js:90 · CardSources.TRAINERS)', Object.keys(GG.CardSources?.TRAINERS || {})],
  ['สมุดบันทึกหมู่บ้าน (js/village-journal.js:54 · VillageJournal.EV)', Object.values(GG.VillageJournal?.EV || {}).map(e => e.who).filter(Boolean)],
  ['id เขียนตรงในจุดส่ง', SITES.map(s => (s.whoV.match(/^'(\w+)'$/) || [])[1]).filter(Boolean)]
];
const mind = mindCreate({ lines: GG.VillageLines, people: P, storage: { getItem: () => null, setItem() { } }, rng: () => .5, clock: () => 100, heroName: () => 'เอรา', draftBeats: false, know: () => true });
const FILL = [], IDROWS = [];
for (const [src, ids] of SRC_IDS) { const u = [...new Set(ids)], out = u.filter(id => !P[id]); IDROWS.push({ src, n: u.length, out });
  for (const id of out) { const r = mind.fillSlots('{who}|{other}', { who: id, whoName: 'ชื่อที่ส่งมา' }, null), leak = r.split('|').some(x => x === id || !THAI.test(x)); if (FILL.some(x => x.id === id)) continue; FILL.push({ id, src, out: r, leak });
    if (leak) find('V', '✗', 'fill:' + id, `id "${id}" (${src}) ไม่ใช่ชาวบ้านใน VillageLife.P — VillageMind.fillSlots เติม {who}/{other} เป็น "${r}" ไม่ใช้ whoName ที่ส่งมา → ผู้เล่นอ่าน "${id}" ในบทชาวบ้าน (ต้นเหตุ: ใช้ \`e.who ? nm(e.who)\` ก่อน whoName · nm คืน id เมื่อไม่อยู่ใน P)`, 'js/village-mind.js:148') } }
{ const out = mind.fillSlots('{dest}|{who}|{other}', {}, null); FILL.push({ id: '(ไม่ส่ง id)', src: 'คำกลาง', out, leak: false }) }
for (const s of SITES) {
  if (s.who && !s.whoName && s.party) find('V', '⚠', 'who:' + s.f + ':' + s.type, `${s.type} ส่ง who จากสมาชิกทีม (อาจเป็น 'sib') โดยไม่มี whoName · ${md(s.obj, 90)}`, s.at);
  if (s.dest && !s.destName) find('V', '⚠', 'dest:' + s.f + ':' + s.type, `${s.type} ส่ง dest ไม่มี destName → บทใช้คำกลาง "ที่นั่น" · ${md(s.obj, 90)}`, s.at);
  if (s.town && !s.townName) find('V', '⚠', 'town:' + s.f + ':' + s.type, `${s.type} ส่ง town ไม่มี townName · ${md(s.obj, 90)}`, s.at);
}

/* ---------- H · text written in the game PAGES (*.html · v98.1463 · TODO H5-3 ต่อ): text between tags · title/placeholder/aria-label/alt · Thai string literals in inline scripts.
   Only the pages a player opens (H_PAGES); the editor/dev pages are listed as not shown. data/*.json: none is read by a game page at run time (only the editor / asset studio) → not shown. */
const H_PAGES = ['index.html', 'world-map.html', 'village-town.html', 'village-place.html', 'place-interior.html', 'battle-field.html'];   /* battleground.html = the field editor (dev) */
const H = { strings: 0, pages: 0 }, TH = /[\u0E00-\u0E7F]/;
for (const pg of H_PAGES) { let src; try { src = fs.readFileSync(path.join(ROOT, pg), 'utf8') } catch (e) { continue } H.pages++;
  const lineOf = i => src.slice(0, i).split('\n').length, seen = new Set(), check = (t, i) => { t = t.replace(/\s+/g, ' ').trim(); if (!t || !TH.test(t) || seen.has(t)) return; seen.add(t); H.strings++;
    const w = BT.why(t, { raw: true, slots: SLOTS }); if (w) find('H', '⚠', pg + ':' + t.replace(/\s+/g, '').slice(0, 24), `${w} · "${md(t, 100)}"`, pg + ':' + lineOf(i)) };
  const body = src.replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, m => ' '.repeat(m.length));
  for (const m of body.matchAll(/>([^<>]+)</g)) check(m[1], m.index);
  for (const m of body.matchAll(/\b(?:title|placeholder|aria-label|alt)="([^"]*)"/g)) check(m[1], m.index);
  for (const sm of src.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) for (const m of sm[1].matchAll(/(['"`])((?:\\.|(?!\1)[^\\\n])*)\1/g)) { const t = m[2].replace(/\$\{[^}]*\}/g, ' ').replace(/<[^>]+>/g, ' '); if (TH.test(t) && t.length < 160 && !/[;{}=]|\/\*|\*\//.test(t)) check(t, sm.index + m.index) }   /* one line · no code in it (a quote that pairs across code is not a string) */
}

/* ---------- report ---------- */
const xs = F.filter(f => f.sev === '✗'), ws = F.filter(f => f.sev === '⚠');
const uDevN = Object.values(U.dev).reduce((a, x) => a + (x.n || 0), 0);
const sum = { strings, distinctBad: byText.size, sites: SITES.length, x: xs.length, warn: ws.length, slots: SLOTS.size, codeLiterals: U.literals, codeHits: U.game, codeDevHits: uDevN };
let o = `# รายงานข้อความที่ผู้เล่นเห็น + สัญญาเหตุการณ์ (Master Audit ข้อ 3 · HANDOFF H5)\n\n> สร้างโดย \`node tools/audit-player-text.cjs --write\` · ${new Date().toISOString().slice(0, 10)} · รายงานอย่างเดียว ไม่แก้บท/โค้ดเกม · กฎ+รายการยกเว้นกลาง \`tools/lib/bad-text.cjs\`\n\n`;
o += `## สรุป\n- T ข้อความไทยในข้อมูลเกม ${strings} ข้อความ (${Object.keys(MODS).length} โมดูล) · ข้อความที่ผิดกฎ ${byText.size} แบบ · ช่อง {slot} ที่เกมเติมได้ ${SLOTS.size} ชื่อ\n- V จุดส่งเหตุการณ์ ${SITES.length} จุด\n`;
o += `- U ข้อความไทยที่เขียนในโค้ด (toast · หน้าต่าง · ปุ่ม · ป้าย) ${U.literals} ข้อความใน ${U.files} ไฟล์ (ไม่นับที่ซ้ำกับ T) · โค้ดฝั่งผู้เล่นผิดกฎ ${U.game} (✗ ${F.filter(f => f.sec === 'U' && f.sev === '✗').length} อ่านยืนยันแล้ว · ⚠ ${F.filter(f => f.sec === 'U' && f.sev === '⚠').length} ผู้สมัคร/รอตัดสิน) · เครื่องมือผู้สร้าง ${uDevN} (ไม่นับ)\n`;
o += `- **รวมทุกภาค ✗ ${xs.length}** · ⚠ ${ws.length} (แยกภาคในหัวข้อ T · U · V ด้านล่าง)\n`;
o += `- ข้อความที่ตัวจำลองพูดจริง (หลังเติมช่อง) ตรวจในเครื่องมือของมันด้วยกฎเดียวกัน: \`tools/audit-npc-situations.cjs\` (ช่อง ✗ "ช่องว่างไม่ถูกเติม/ค่าแปลก") · \`tools/audit-crossroads.cjs\` · \`tools/audit-quests.cjs\`\n`;
o += `\n## รายการยกเว้น (ตั้งใจเขียนละติน)\n${BT.ALLOW.map(a => '- `' + String(a.re).slice(1, -2).slice(0, 120) + '` — ' + a.why).join('\n')}\n`;
o += `\n## T · ข้อความในข้อมูล — ${byText.size ? '✗ ' + byText.size : 'ไม่พบ'}\n${[...F.filter(f => f.sec === 'T')].map(f => `- ${f.sev} ${f.text}${f.at ? ' · `' + f.at + '`' : ''}`).join('\n')}\n`;
o += `\nไม่สแกน (ไม่แสดงต่อผู้เล่น): ${Object.entries(NOT_SHOWN).map(([k, w]) => '`' + k + '` ' + (skipped[k] || 0) + ' ข้อความ — ' + w).join(' · ')}\n`;
o += `\n## U · ข้อความที่เขียนในโค้ด (H5-3)\nสแกนทุก \`js/*.js\` แบบอ่านซอร์ส: ข้อความไทยในสตริง (ตัด \${…} · แท็ก/แอตทริบิวต์ HTML · กฎ CSS — ใน CSS นับแค่ \`content:\`) ด้วยกฎเดียวกัน · ✗ = อ่านแล้วยืนยันว่าผู้เล่นเห็น · ⚠ = ผู้สมัคร (ยังไม่ได้อ่าน หรือรอผู้ใช้ตัดสินคำ)\n\n${F.filter(f => f.sec === 'U').map(f => `- ${f.sev} ${f.text} · \`${f.at}\``).join('\n') || 'ไม่พบ'}\n`;
o += `\n**ไม่ตัดสิน (ผู้เล่นไม่เห็น):**\n${Object.entries(U.dev).map(([w, fs0]) => `- ${w}: ${fs0.n} ข้อความ ใน ${fs0.size} ไฟล์ (${[...fs0].slice(0, 12).join(' · ')}${fs0.size > 12 ? ' …' : ''})`).join('\n')}\n${[...new Map(U.devText.map(x => [x.at, x])).values()].map(x => `- \`${x.at}\` — ${x.why}`).join('\n')}\n${U_NOT_SHOWN.filter(x => U.notShown[x.key]).map(x => `- \`${x.key}\`${x.file ? ' ใน ' + x.file : ''} ${U.notShown[x.key]} ข้อความ — ${x.why}`).join('\n')}\n`;
o += `\n## V · สัญญาเหตุการณ์\n### id ที่ส่งเป็น who มาจากไหน (ต้องอยู่ใน VillageLife.P)\n| แหล่ง | id | ไม่อยู่ใน P |\n|---|---|---|\n${IDROWS.map(r => `| ${r.src} | ${r.n} | ${r.out.join(' ') || '—'} |`).join('\n')}\n`;
o += `\n### เติมชื่อด้วย VillageMind.fillSlots จริง (ส่ง whoName คู่ไปด้วย)\n| id ที่ส่ง | ผล "{who}\\|{other}" | id ดิบหลุด |\n|---|---|---|\n${FILL.map(x => `| ${x.id} | ${md(x.out, 60)} | ${x.leak ? '✗' : '—'} |`).join('\n')}\n`;
o += `\n### จุดส่งเหตุการณ์ (${SITES.length})\nwho/dest/town = ส่ง id · ชื่อ = ส่งชื่อที่แสดงได้คู่กัน (✓ มี · P = ไม่มีชื่อคู่ ต้องเป็น id ใน VillageLife.P (ดูตารางแหล่ง id) · ✗ ไม่มี · — ไม่ได้ส่ง id)\n\n| ที่ | เหตุการณ์ | who→whoName | dest→destName | town→townName |\n|---|---|---|---|---|\n`;
for (const s of SITES) o += `| \`${s.at}\` | ${md(s.type, 40)} | ${s.who ? (s.whoName ? '✓ ' : (s.party ? '✗ ทีม ' : 'P ')) + md(s.whoV, 24) : '—'} | ${s.dest ? (s.destName ? '✓' : '✗') : '—'} | ${s.town ? (s.townName ? '✓' : '✗') : '—'} |\n`;
o += `\n### ข้อพบ\n${F.filter(f => f.sec === 'V').map(f => `- ${f.sev} ${f.text} · \`${f.at}\``).join('\n') || 'ไม่พบ'}\n`;
o += `\n## H · ข้อความในหน้าเกม (*.html)\nสแกน ${H.pages} หน้า (${H_PAGES.join(' · ')}) · ${H.strings} ข้อความไทย (ข้อความระหว่างแท็ก · title/placeholder/aria-label/alt · สตริงไทยในสคริปต์ในหน้า) · \`data/*.json\` ไม่มีไฟล์ไหนที่หน้าเกมอ่านตอนเล่น (ใช้แค่เอดิเตอร์/สตูดิโอ) จึงไม่สแกน\n${F.filter(f => f.sec === 'H').map(f => `- ${f.sev} ${f.text} · \`${f.at}\``).join('\n') || 'ไม่พบ'}\n`;
o += `\n## ⏸ ยังไม่ได้ตรวจ\n- ข้อความที่สร้างตอนรัน (ผลทางแยก · บทจาก \`run()\`) — ส่วนที่ตัวจำลองเล่นได้ตรวจในเครื่องมือของมัน · หน้าจอจริง (ล้นกรอบ/ลำดับ) ต้อง e2e\n- who ของผู้ซื้อร้านผู้เล่น (js/player-shop.js:176 ส่ง whoName "ชาวบ้าน" เมื่อไม่มี who) อ่านจากโค้ด ไม่ได้จำลอง\n- ภาค U อ่านซอร์สแบบสถิต: ข้อความที่ประกอบจากหลายสตริง (\`'…' + x + '…'\`) ตรวจทีละชิ้น ไม่เห็นประโยคเต็ม · ข้อความในไฟล์ JSON/HTML (\`data/\` · \`*.html\`) ยังไม่ได้สแกน · ไฟล์ "เครื่องมือผู้สร้าง" ตัดสินจากชื่อไฟล์ (\`U_DEV_FILES\`)\n- สะกด/คำผิดภาษาไทย ชื่อเรียกไม่ตรงกันทั้งเกม ข้อความล้นกรอบ — ต้องคนอ่าน (Master Audit ข้อ 3 ส่วนที่เหลือ)\n`;
console.log(JSON.stringify(sum, null, 1));
const BL = (() => { try { return require('./lib/audit-baseline.cjs') } catch (e) { return null } })();
if (BL) BL.run('audit-player-text', F.map(f => ({ key: f.key, sev: f.sev, text: f.text })), argv);
if (argv.includes('--write')) { fs.mkdirSync(path.join(ROOT, 'docs', 'audit'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'docs', 'audit', 'PLAYER-TEXT-AUDIT-TH.md'), o); console.log('written docs/audit/PLAYER-TEXT-AUDIT-TH.md') }
