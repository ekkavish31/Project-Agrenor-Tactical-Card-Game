/* node tools/audit-npc-lines.cjs [--write] [--npc <id>] [--check] [--write-baseline] — Master Audit ข้อ 1ข: บทพูด NPC รายตัว "unique + เพียงพอ" (docs/NPC-DIALOGUE-LAYERS-TH.md §7 · .claude/skills/master-audit).
   REPORT ONLY — never edits a line.
   Part A (static): every line a person owns, from the real data, each with its file:line —
     VillageLife.P (lines · about) · VillageLines PERSONAL / BEATS (string or {sister,brother}) / WANTS / SCENES / PATIENT · PartyTalk.SAY own pools (sibling) ·
     Settlements.LOCALS · StoryCast.locals at every story stage · cut-scene lines with a speaker id (js/story-data.js · endings · battle-talk · set-pieces ·
     milestone-scenes · story-quests · main-quests · village-projects · village-journal · town-battle · garden). `origin` / `story` are narration, not speech.
     Checks: U1 exact repeat · U2 near repeat (char 3-gram Jaccard > .70) · U4 first-person pronoun kept (each odd line cited) · S1 silent ·
     S2 backstory reaches the player · S3 time-of-day words vs lines.<period> · S6 WANTS / BEATS / journey start-end.
   Part B (simulation): the real VillageMind (js/village-mind.js) at each story stage (MainStory.advanceTo), talking to every Fernvale person (talk) and every
     town person (talkLocal, as js/world-map.js does) → what the player actually sees: distinct lines · repeats (U5) · "…" answers · own-line share (U3) · pronouns heard (U4).
   NOT checked (needs a person): S4 identity beyond pronouns · S5 two-way relationship wording · per-cell grades (wait for §7.4 targets) · lines driven by events the
     simulation does not emit (jobs, wants, beats, news) — those are counted statically in Part A.
   Tier (ระดับตัวละคร · tools/lib/npc-tier.cjs · [ข้อเสนอ] รอผู้ใช้ยืนยัน USER-TODO ⑧): every card and table row shows ระดับ 1/2/3 · the summary splits the numbers by tier.
   --write → docs/audit/NPC-LINES-AUDIT-TH.md (generated). Without it the summary prints only. */
'use strict';
global.window = global; const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), J = f => require('../js/' + f);
J('village-life.js'); J('village-lines.js'); const PT = (J('party-talk.js'), globalThis.PartyTalk); const ST = J('settlements.js'), M = global.MainStory = J('main-story.js');
global.Factions = { add() { }, priceMult: () => 1, rep: () => 0, tier: () => null }; global.StoryWorld = J('story-world.js'); const SC = J('story-cast.js');
const { create: mindCreate } = J('village-mind.js');
const L = globalThis.VillageLines, P = globalThis.VillageLife.P;
const TIER = require('./lib/npc-tier.cjs')();   /* ระดับตัวละคร 1/2/3 [ข้อเสนอ] */
const arr = x => Array.isArray(x) ? x : x ? [x] : [];
const norm = s => String(s).replace(/\{[a-z0-9]+\}/gi, '▢').replace(/[\s…\.\,\!\?\"“”'‘’\-—·~()]+/g, '').trim();
const grams = s => { const n = norm(s), g = new Set(); for (let i = 0; i + 3 <= n.length; i++) g.add(n.slice(i, i + 3)); return g };
const jac = (a, b) => { if (!a.size || !b.size) return 0; let i = 0; for (const x of a) if (b.has(x)) i++; return i / (a.size + b.size - i) };

/* ---------- source index: file:line of a text ---------- */
const SRC = {}; const srcOf = f => SRC[f] ||= fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').split('\n');
const DATA_FILES = ['village-lines.js', 'village-life.js', 'settlements.js', 'story-cast.js', 'party-talk.js'];
function where(t, files = DATA_FILES) { const key = String(t).split('{')[0].slice(0, 24); if (key.length < 4) return '?'; for (const f of files) { const ls = srcOf(f); for (let i = 0; i < ls.length; i++) if (ls[i].includes(key)) return 'js/' + f + ':' + (i + 1) } return '?' }

/* ---------- people ---------- */
const rec = new Map();
const R = (id, name, kind, extra = {}) => { if (!rec.has(id)) rec.set(id, { id, name, kind, voice: null, lines: [], narr: [], ...extra }); return rec.get(id) };
const add = (r, t, layer, src, at) => { if (typeof t === 'string' && t.trim()) r.lines.push({ t: t.trim(), layer, src, at: at || null }) };

for (const [id, p] of Object.entries(P)) {
  const r = R(id, p.name, p.visit || p.from ? 'ผู้มาเยือน' : 'หมู่บ้าน', { voice: p.voice, story: p.story, about: arr(p.about) });
  for (const [per, ls] of Object.entries(p.lines || {})) for (const t of arr(ls)) add(r, t, 'L0', 'lines.' + per);
  for (const t of arr(p.about)) add(r, t, 'L0', 'about');
  for (const t of arr(p.origin)) r.narr.push(t); if (p.story) r.narr.push(p.story);
  for (const [ev, ls] of Object.entries(L.PERSONAL?.[id] || {})) for (const t of arr(ls)) add(r, t, 'L1', 'PERSONAL.' + ev);
  const w = L.WANTS?.[id]; if (w) { add(r, w.ask, 'L1', 'WANTS.ask'); add(r, w.thanks, 'L1', 'WANTS.thanks'); for (const t of arr(w.after)) add(r, t, 'L1', 'WANTS.after') }
  for (const s of L.SCENES || []) for (const ln of s.lines) if (ln[0] === id) add(r, ln[1], 'L4', 'SCENES.' + s.id);
  for (const [k, ls] of Object.entries(L.PATIENT?.[id] || {})) for (const t of arr(ls)) add(r, t, 'L1', 'PATIENT.' + k);
}
/* the sibling (not in VillageLife.P): BEATS {sister, brother} + PartyTalk sibSister / sibBrother */
{ const r = R('sib', 'น้อง/พี่ (sib)', 'เพื่อนร่วมทาง');
  for (const k of ['sibSister', 'sibBrother']) for (const [ev, ls] of Object.entries(PT.SAY?.[k] || {})) for (const t of arr(ls)) add(r, t, 'L0', 'PartyTalk.SAY.' + k + '.' + ev); }
for (const [id, bs] of Object.entries(L.BEATS || {})) { const r = rec.get(id); if (!r) continue; for (const b of arr(bs)) { const tag = 'BEATS.' + b.id + (b.status === 'approved' ? '' : ' [รอตรวจ]'); if (typeof b.say === 'string') add(r, b.say, 'L1', tag); else for (const [k, t] of Object.entries(b.say || {})) add(r, t, 'L1', tag + '.' + k) } }
/* town people + story cast, at every story stage */
const STAGES = ['intro', 'free', 'signs', 'wake', 'release', 'chase', 'mine', 'climax', 'end'], stageGrid = {}, stageLines = {}, stageErr = [];
const gAt = stage => { const g = { day: 3, village: { coins: 0, bag: {}, character: { level: 1, xp: 0 }, story: { mode: 'done' } } }; try { M.advanceTo(g, stage, { silent: true }) } catch (e) { stageErr.push(stage + ': ' + e.message) } return g };
for (const [town, list] of Object.entries(ST.LOCALS)) for (const [name, role, ls] of list) { const id = ST.localId?.(town, name) || town + '.' + name; const r = R(id, name, 'เมืองอื่น', { town, role, voice: L.LOCAL_L0?.[id]?.voice || null }); for (const t of arr(ls)) add(r, t, 'L0', 'LOCALS') }
for (const stage of STAGES) {
  const g = gAt(stage);
  for (const town of [...new Set(Object.keys(ST.LOCALS).concat(SC.CAST.map(c => c.town)))]) {
    let got = []; try { got = SC.locals(g, town, ST.LOCALS[town] || []) } catch (e) { stageErr.push(stage + '/' + town + ': ' + e.message) }
    for (const [name, role, ls, pid] of got) {
      const id = pid || ST.localId?.(town, name) || town + '.' + name; const r = R(id, name, SC.CAST.some(c => c.id === pid) ? 'เนื้อเรื่อง' : 'เมืองอื่น', { town, role });
      const seen = new Set(r.lines.map(x => x.t)); (stageLines[id] ||= {})[stage] = { name, role, ls: arr(ls), town };
      for (const t of arr(ls)) { if (!seen.has(t)) { add(r, t, 'L1', 'STAGE.' + stage); seen.add(t) } ((stageGrid[id] ||= {})[stage] ||= new Set()).add(t) }
    }
  }
}
for (const c of SC.CAST) { const r = rec.get(c.id); if (r) { r.kind = 'เนื้อเรื่อง'; r.voice = r.voice || L.LOCAL_L0?.[c.id]?.voice || null } }

/* ---------- cut-scene lines with a speaker id (static scan, one object per source line) ---------- */
const SCENE_FILES = ['story-data.js', 'endings.js', 'battle-talk.js', 'set-pieces.js', 'milestone-scenes.js', 'story-quests.js', 'main-quests.js', 'village-projects.js', 'village-journal.js', 'town-battle.js', 'garden.js'];
const ALIAS = { mom: 'mother', elder: 'oren', guard: 'dork', grev: 'graven' };
const SCENE_NAME = { clerk: 'ฟรีดา (เจ้าหน้าที่ทะเบียน)', mip: 'มิป' };   /* speakers that exist only in scenes (js/story-data.js SPEAKERS) */
const SKIP_WHO = new Set(['hero', 'S', 'B', 'ally', 'boss', 'third', 'mage']);   /* the player · S/B (hero or sibling by lead) · whoever is in the party · bosses · ending narrators */
const THAI = /[ก-๙]/;
function lexLine(s) {   /* tokens of one source line: strings, identifiers, punctuation (comments dropped) */
  const out = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '/' && s[i + 1] === '/') break;
    if (c === '/' && s[i + 1] === '*') { const e = s.indexOf('*/', i + 2); if (e < 0) break; i = e + 2; continue }
    if (c === "'" || c === '"' || c === '`') { let j = i + 1, v = ''; while (j < s.length && s[j] !== c) { if (s[j] === '\\') { v += s[j + 1] || ''; j += 2; continue } v += s[j++] } out.push({ k: 'str', v }); i = j + 1; continue }
    if (/[A-Za-z_$]/.test(c)) { let j = i; while (j < s.length && /[\w$]/.test(s[j])) j++; out.push({ k: 'id', v: s.slice(i, j) }); i = j; continue }
    if ('{}(),:?'.includes(c)) out.push({ k: c }); i++;
  }
  return out;
}
function scanScenes() {
  const got = [];
  for (const f of SCENE_FILES) {
    if (!fs.existsSync(path.join(ROOT, 'js', f))) continue;
    srcOf(f).forEach((line, n) => {
      if (!/\bwho\s*:/.test(line) || !/\btext\s*:/.test(line)) return;
      const tk = lexLine(line), objs = [], stack = [0]; let next = 1; const O = id => objs[id] ||= { who: null, texts: [] };
      for (let i = 0; i < tk.length; i++) {
        const t = tk[i];
        if (t.k === '{') { stack.push(next++); continue } if (t.k === '}') { if (stack.length > 1) stack.pop(); continue }
        const cur = stack[stack.length - 1];
        if (t.k === 'id' && t.v === 'who' && tk[i + 1]?.k === ':' && tk[i + 2]?.k === 'str') { O(cur).who = tk[i + 2].v; i += 2; continue }
        if (t.k === 'id' && t.v === 'text' && tk[i + 1]?.k === ':') {   /* every Thai string up to the next key / end of this object (ternaries keep both branches) */
          let d = 0, j = i + 2; for (; j < tk.length; j++) { const u = tk[j]; if (u.k === '(' || u.k === '{') d++; else if (u.k === ')') d--; else if (u.k === '}') { if (d === 0) break; d-- } else if (u.k === ',' && d === 0) break; else if (u.k === 'str' && THAI.test(u.v)) O(cur).texts.push(u.v) }
          i = j - 1;
        }
      }
      for (const o of objs) if (o && o.who && o.texts.length) for (const raw of o.texts) got.push({ who: o.who, raw, at: 'js/' + f + ':' + (n + 1) });
    });
  }
  return got;
}
/* speech of a scene line: the quoted parts when the line is narration around a quote, else the whole line */
const speechOf = raw => { const q = [...raw.matchAll(/["“]([^"“”]+)["”]/g)].map(m => m[1]); return q.length ? q.join(' … ') : raw };
const sceneRaw = scanScenes(), sceneUnknown = {};
for (const x of sceneRaw) {
  if (SKIP_WHO.has(x.who) || /^b:/.test(x.who)) continue; const id = ALIAS[x.who] || x.who;
  let r = rec.get(id); if (!r) { r = R(id, SCENE_NAME[id] || id, 'ฉากเท่านั้น') } if (r.kind === 'ฉากเท่านั้น') sceneUnknown[id] = (sceneUnknown[id] || 0) + 1;
  add(r, speechOf(x.raw), 'SCENE', 'ฉาก', x.at);
}

/* ---------- first-person pronouns (Thai has no spaces: decide by the letters around) ---------- */
const VOW = /[ะ-ฺ็-๎]/;   /* above / below vowels, า, tone marks: a consonant followed by one of these starts a new syllable */
function prons(t) {
  const out = [], s = String(t);
  for (let i = s.indexOf('ข้า'); i >= 0; i = s.indexOf('ข้า', i + 1)) {
    if (s[i - 1] === 'เ') continue;                                    // เข้า
    const rest = s.slice(i + 3);
    if (/^พเจ้า/.test(rest)) { out.push(['ข้า', i]); continue } if (/^(ศึก|ราชการ|ทาส|หลวง)/.test(rest)) continue;
    if (rest[0] && /[งวม]/.test(rest[0]) && !(rest[1] && VOW.test(rest[1]))) continue;   // ข้าง ข้าว ข้าม — but ข้าว่า ข้ามา ข้ามี = ข้า + word
    out.push(['ข้า', i]);
  }
  for (const m of s.matchAll(/ฉัน(?!ท์)/g)) out.push([s.slice(m.index - 2, m.index) === 'ดิ' ? 'ดิฉัน' : 'ฉัน', m.index]);
  for (const m of s.matchAll(/ผม/g)) { const b = s.slice(Math.max(0, m.index - 4), m.index), a = s.slice(m.index + 2, m.index + 6); if (/(เส้น|ทรง|หวี|ตัด|มวย|ปอย|สระ|ไร|เปีย)$/.test(b) || /^(ยาว|สั้น|หงอก|ขาว|ดำ|เผ้า|ร่วง|เปีย|แดง|ทอง|เทา|หยิก|ตรง|ฟู|ยุ่ง|ปลิว)/.test(a)) continue; out.push(['ผม', m.index]) }
  for (const m of s.matchAll(/หนู/g)) { const b = s.slice(Math.max(0, m.index - 6), m.index), a = s.slice(m.index + 3, m.index + 7); if (/(ฝูง|ลูก|จับ|กับดัก|แมว|ตัว|เจ้า)$/.test(b) || /^(นา|ตัว|ท่อ|ป่า|พุก|ผี|ๆ|กัด|วิ่ง|ขโมย)/.test(a)) continue; out.push(['หนู', m.index]) }
  return out;
}
const pronCount = ls => { const c = {}; for (const l of ls) for (const [k] of prons(l)) c[k] = (c[k] || 0) + 1; return c };

/* ---------- Part A · static checks ---------- */
const ALL = []; for (const r of rec.values()) for (const l of r.lines) ALL.push({ r, ...l, g: grams(l.t), n: norm(l.t) });
const cite = x => x.at || where(x.t) + ' (' + x.src + ')';
const F = { U1: [], U2: [], U4: [], S1: [], S2: [], S3: [], S6: [] };
{ const by = new Map(); for (const x of ALL) if (x.n.length > 6) (by.get(x.n) || by.set(x.n, []).get(x.n)).push(x);
  for (const xs of by.values()) { if (xs.length < 2) continue; const who = [...new Set(xs.map(x => x.r.id))]; F.U1.push({ kind: who.length > 1 ? 'ข้ามคน' : 'ซ้ำในตัวเอง', who, text: xs[0].t, src: xs.map(x => x.r.id + ' ' + cite(x)) }) } }
{ const done = new Set(F.U1.map(f => norm(f.text))), idx = ALL.filter(x => x.n.length >= 12);
  for (let i = 0; i < idx.length; i++) for (let j = i + 1; j < idx.length; j++) { const a = idx[i], b = idx[j]; if (a.n === b.n || done.has(a.n) || done.has(b.n)) continue; if (Math.abs(a.n.length - b.n.length) > .5 * Math.max(a.n.length, b.n.length)) continue; const s = jac(a.g, b.g); if (s > .7) F.U2.push({ sim: +s.toFixed(2), same: a.r.id === b.r.id, a: a.r.name + ' · ' + cite(a), b: b.r.name + ' · ' + cite(b), ta: a.t, tb: b.t }) } }
for (const r of rec.values()) {
  const c = {}, hits = {}; for (const l of r.lines) for (const [k] of prons(l.t)) { c[k] = (c[k] || 0) + 1; (hits[k] ||= new Set()).add(l) }
  r.pron = c; const kinds = Object.keys(c).sort((a, b) => c[b] - c[a]);
  if (kinds.length > 1) F.U4.push({ who: r.name, id: r.id, pron: c, main: kinds[0], odd: kinds.slice(1).flatMap(k => [...hits[k]].map(l => ({ k, t: l.t, at: cite(l) }))) });
}
for (const r of rec.values()) if (!r.lines.length) F.S1.push({ who: r.name, id: r.id, kind: r.kind });
/* S2: a backstory (P.story) the player never sees — js/place-services.js:203 shows p.story only when the person has no p.about */
/* …so the backstory reaches the player only through what the person says. Proxy: share of the backstory's distinctive 4-grams (not common to ≥3 backstories) found in their own lines. Approximate — the low ones are listed for a person to read. */
const storyHidden = [...rec.values()].filter(r => r.story && r.about?.length).length;
{ const g4 = s => { const n = norm(s), g = new Set(); for (let i = 0; i + 4 <= n.length; i++) g.add(n.slice(i, i + 4)); return g };
  const withStory = [...rec.values()].filter(r => r.story), common = new Map(); for (const r of withStory) for (const x of g4(r.story)) common.set(x, (common.get(x) || 0) + 1);
  for (const r of withStory) { const sg = [...g4(r.story)].filter(x => common.get(x) < 3 && !/▢/.test(x)), said = r.lines.map(l => norm(l.t)).join('|'); const hit = sg.filter(x => said.includes(x)).length; r.storyCover = sg.length ? +(hit / sg.length).toFixed(2) : 0 }
  for (const r of withStory.sort((a, b) => a.storyCover - b.storyCover)) if (r.storyCover < .2) F.S2.push({ who: r.name, id: r.id, story: r.story, cover: r.storyCover, ev: r.lines.filter(l => /^(PERSONAL|BEATS|WANTS|PATIENT)/.test(l.src)).length, scene: r.lines.filter(l => l.layer === 'SCENE').length }) }
{ const NIGHT = /(คืนนี้|กลางคืน|ดึกแล้ว|ค่ำนี้|ดาวเต็มฟ้า)/, MORN = /(เช้านี้|ตอนเช้า|พระอาทิตย์ขึ้น|แสงเช้า|ไก่ขัน)/;
  for (const r of rec.values()) for (const l of r.lines) { const m = /^lines\.(\w+)/.exec(l.src); if (!m) continue; const bad = m[1] === 'morning' && NIGHT.test(l.t) ? 'ช่วงเช้าแต่พูดถึงกลางคืน' : m[1] === 'night' && MORN.test(l.t) ? 'ช่วงกลางคืนแต่พูดถึงเช้า' : m[1] === 'day' && (NIGHT.test(l.t) || MORN.test(l.t)) ? 'ช่วงกลางวันแต่พูดถึงเช้า/กลางคืน' : ''; if (bad) F.S3.push({ who: r.name, at: where(l.t), src: l.src, text: l.t, why: bad }) } }
for (const [id, w] of Object.entries(L.WANTS || {})) { const miss = ['ask', 'thanks', 'hint'].filter(k => !w[k]).concat(arr(w.after).length ? [] : ['after']); if (miss.length) F.S6.push({ who: P[id]?.name || id, id, why: 'WANTS ขาด ' + miss.join(',') }) }
for (const [id, bs] of Object.entries(L.BEATS || {})) { const nums = bs.map(b => +String(b.id).split('.').pop()).sort((a, b) => a - b); if (nums.some((n, i) => n !== i + 1)) F.S6.push({ who: P[id]?.name || id, id, why: 'BEATS เลขไม่ต่อเนื่อง ' + nums.join(',') }) }
for (const [id, ev] of Object.entries(L.PERSONAL || {})) { const k = Object.keys(ev); if (k.some(x => /^journey:start/.test(x)) && !k.some(x => /^journey:home/.test(x))) F.S6.push({ who: P[id]?.name || id, id, soft: true, why: 'PERSONAL มี journey:start แต่ไม่มี journey:home → ตอนกลับบ้านพูดแม่แบบ voice แทน' }) }
for (const r of rec.values()) { r.own = new Set(r.lines.map(l => norm(l.t))).size; r.byLayer = {}; for (const l of r.lines) r.byLayer[l.layer] = (r.byLayer[l.layer] || 0) + 1; r.tier = TIER.tierOf(r.id).tier }

/* ---------- Part B · simulation through the real VillageMind ---------- */
const mem = () => { const d = {}; return { getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = String(v) } } };
const seeded = (s = 11) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const SIM_STAGES = ['free', 'signs', 'wake', 'release', 'mine', 'climax', 'end'], PERIODS = ['morning', 'day', 'evening', 'night'], PER_PERIOD = 2, DAYS = 2;
const sim = {}, heard = new Map();   /* heard: shared (not own) core lines → who said them in the simulation */
{
  let t = 24 * 3 + 8, G = gAt('free'); global.WorldState = { game: () => G, heroName: () => 'เอรา', period: () => 'day' };
  const Mind = mindCreate({ lines: L, people: P, storage: mem(), rng: seeded(), clock: () => t, heroName: () => 'เอรา' });
  const ownSet = id => { const r = rec.get(id); return r.__own ||= new Set(r.lines.filter(l => l.layer !== 'SCENE').map(l => norm(l.t))) };
  const voiceOfId = id => L.V[P[id]?.voice || L.LOCAL_L0?.[id]?.voice || 'warm'] || L.V.warm;
  /* the core line of the last answer: compose() keeps it in npc.recent before the opener / closer (js/village-mind.js remember) */
  const coreOf = (id, o) => { if (!o.text || o.text === '…' || o.kind === 'err') return o.text || '…'; const v = voiceOfId(id), oc = new Set([...(v.open || []), ...(v.close || [])]), rc = Mind.npc(id).recent || []; for (let i = rc.length - 1; i >= Math.max(0, rc.length - 3); i--) if (!oc.has(rc[i])) return rc[i]; return o.text };
  const S = (id, name) => sim[id] ||= { id, name, talks: 0, seen: new Map(), cores: new Map(), dots: 0, own: 0, kinds: {}, firstRepeat: 0 };
  const log = (id, name, o) => {
    const s = S(id, name); s.talks++; s.kinds[o.kind] = (s.kinds[o.kind] || 0) + 1; const tx = o.text || '…', core = coreOf(id, o), cn = norm(core);
    s.seen.set(tx, (s.seen.get(tx) || 0) + 1); if (!s.firstRepeat && s.cores.has(cn)) s.firstRepeat = s.talks; s.cores.set(cn, (s.cores.get(cn) || 0) + 1);
    if (tx === '…') s.dots++; else { if (ownSet(id).has(cn)) s.own++; else { const h = heard.get(cn) || heard.set(cn, { t: core, who: new Set(), n: 0 }).get(cn); h.who.add(id); h.n++ } }
  };
  const call = f => { try { return f() || { text: '…', kind: 'none' } } catch (e) { return { text: '⚠ ' + e.message, kind: 'err' } } };
  for (const stage of SIM_STAGES) {
    G = gAt(stage); if (stage === 'end') ((G.village.main ||= {}).flags ||= {}).ending = 'third';
    for (let day = 0; day < DAYS; day++) for (const per of PERIODS) {
      t += 6;
      for (const id of Object.keys(P)) for (let k = 0; k < PER_PERIOD; k++) log(id, P[id].name, call(() => Mind.talk(id, { period: per })));
      for (const [id, st] of Object.entries(stageLines)) { const x = st[stage]; if (x) for (let k = 0; k < PER_PERIOD; k++) log(id, x.name, call(() => Mind.talkLocal(id, { name: x.name, role: x.role, lines: x.ls }, { town: x.town }))) }
    }
  }
  for (const s of Object.values(sim)) { s.distinct = s.cores.size; s.top = [...s.seen.entries()].sort((a, b) => b[1] - a[1])[0]; s.ownShare = s.talks ? +(s.own / s.talks).toFixed(2) : 0; s.pronSeen = pronCount([...s.seen.keys()]); s.repeat = +(s.talks / Math.max(1, s.distinct)).toFixed(2) }
}

/* ---------- report ---------- */
const people = [...rec.values()], simRows = Object.values(sim);
const stat = a => { const s = a.slice().sort((x, y) => x - y); return { min: s[0], med: s[Math.floor(s.length / 2)], max: s[s.length - 1] } };
const pronMixSim = simRows.filter(s => Object.keys(s.pronSeen).length > 1);
const sum = { people: rec.size, byKind: Object.fromEntries([...new Set(people.map(r => r.kind))].map(k => [k, people.filter(r => r.kind === k).length])), ownLines: ALL.length, sceneLines: ALL.filter(x => x.layer === 'SCENE').length, sceneSkipped: sceneUnknown, U1: F.U1.length, U2: F.U2.length, U4: F.U4.length, U4heard: pronMixSim.length, S1: F.S1.length, S2: F.S2.length, S3: F.S3.length, S6: F.S6.length, ownStat: stat(people.map(r => r.own)), simTalks: simRows.reduce((a, s) => a + s.talks, 0), simDotsPeople: simRows.filter(s => s.dots).length, simErr: simRows.filter(s => s.kinds.err).length, heardMany: [...heard.values()].filter(h => h.who.size >= 4).length, stageErr: stageErr.length };
const tierOfId = id => rec.get(id)?.tier || TIER.tierOf(id).tier;
const hitsByTier = a => { const c = { 1: 0, 2: 0, 3: 0 }; for (const x of a) { const ids = [].concat(x.id || [], x.who && Array.isArray(x.who) ? x.who : []); const ts = new Set(ids.map(tierOfId)); for (const t of ts) c[t]++ } return c };
sum.byTier = Object.fromEntries([1, 2, 3].map(t => { const ps = people.filter(r => r.tier === t); return [t, ps.length ? { people: ps.length, own: stat(ps.map(r => r.own)), U1: hitsByTier(F.U1)[t], U4: hitsByTier(F.U4)[t], S2: hitsByTier(F.S2)[t], S6: hitsByTier(F.S6)[t], simOwnShareMed: (a => a.length ? stat(a).med : null)(simRows.filter(s => tierOfId(s.id) === t).map(s => s.ownShare)) } : { people: 0 }] }));
const md = (s, n = 110) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, n);
let o = `# รายงานตรวจบทพูด NPC รายตัว (Master Audit ข้อ 1ข)\n\nสร้างอัตโนมัติ \`node tools/audit-npc-lines.cjs --write\` · **รายงานอย่างเดียว ไม่แก้บทพูดใดเลย** · ตัวเลขเป้า §7.4 ยังไม่ได้ตัดสิน → รายงานตัวเลขดิบ ไม่ตัดผ่าน/ตก\n\n`;
o += `## สรุป\n- คน **${sum.people}** (${Object.entries(sum.byKind).map(([k, v]) => k + ' ' + v).join(' · ')}) · บทประจำตัว ${sum.ownLines} ประโยค (ในนั้นเป็นบทในคัทซีน/ฉากต่อสู้ ${sum.sceneLines})\n- บทประจำตัวไม่ซ้ำต่อคน: ต่ำสุด ${sum.ownStat.min} · กลาง ${sum.ownStat.med} · สูงสุด ${sum.ownStat.max}\n- ผู้พูดในฉากที่ไม่ได้นับเป็นรายคน: ผู้เล่น · S/B (ตัวเอกหรือน้องแล้วแต่ใครนำ) · ally · บอส${Object.keys(sum.sceneSkipped).length ? ' · ผู้พูดที่มีแต่ในฉาก (นับเป็นคนแยก): ' + Object.entries(sum.sceneSkipped).map(([k, v]) => '`' + k + '` ' + v).join(' · ') : ''}\n- จำลองคุยผ่าน VillageMind จริง ${sum.simTalks} ครั้ง (${SIM_STAGES.length} ช่วงเรื่อง × ${DAYS} วัน × 4 ช่วงเวลา × ${PER_PERIOD} ครั้ง ต่อคนที่อยู่ ณ ช่วงนั้น)${stageErr.length ? ' · ⚠ error ' + stageErr.length + ': ' + md(stageErr.join(' | '), 200) : ''}\n`;
o += `\n### แยกตามระดับตัวละคร ([ข้อเสนอ] tools/lib/npc-tier.cjs · ประตูของแต่ละระดับ: skill npc-authoring §2ง · รอผู้ใช้ยืนยัน USER-TODO ⑧)\n| ระดับ | คน | บทไม่ซ้ำ ต่ำ/กลาง/สูง | U1 | U4 | S2 | S6 | สัดส่วนบทของตัวเองที่ได้ยิน (กลาง) | ประตูที่ต้องผ่าน |\n|---|---|---|---|---|---|---|---|---|\n${[1, 2, 3].map(t => { const b = sum.byTier[t]; return `| ${TIER.TIER_LABEL[t]} | ${b.people} | ${b.people ? b.own.min + '/' + b.own.med + '/' + b.own.max : '—'} | ${b.U1 ?? '—'} | ${b.U4 ?? '—'} | ${b.S2 ?? '—'} | ${b.S6 ?? '—'} | ${b.simOwnShareMed ?? '—'} | ${TIER.GATES[t]} |` }).join('\n')}\n- ระดับ 3 ในเครื่องมือนี้ = ผู้พูดในฉากที่ไม่มี id บุคคล (ถ้ามี) · ตัวประกอบในทางแยก/คนขายไม่มีชื่อ ไม่มีบทประจำตัว → ตรวจใน \`tools/audit-crossroads.cjs\` และ \`tools/audit-town.cjs\`\n- **เสนอเลื่อนเป็นระดับ 1** (มีทางแยก/เควสของตัวเองแต่ไม่อยู่ใน A1/CAST · ผู้ใช้ตัดสิน): ${TIER.promote.map(x => x.name + ' (\`' + x.id + '\` · ' + x.own.join(', ') + ')').join(' · ') || '—'}\n`;
o += `\n| ตรวจ | เจอ | ความหมาย |\n|---|---|---|\n| U1 ซ้ำตรงตัว | ${sum.U1} | ประโยคเดียวกันในบทประจำตัวของคนต่างกัน หรือของคนเดียวสองที่ |\n| U2 เกือบซ้ำ | ${sum.U2} | 3-gram > 70% |\n| U3 บททั่วไป | ภาค B | สัดส่วนที่ได้ยินบทประจำตัว (ที่เหลือคือแม่แบบ voice/ข่าว/สงครามที่ใช้ร่วมกัน) |\n| U4 สรรพนาม ในบทประจำตัว | ${sum.U4} | คนเดียวใช้สรรพนามบุรุษที่หนึ่งมากกว่าหนึ่งแบบ (ทุกบรรทัดที่ต่างมีที่อยู่) |\n| U4 สรรพนาม ที่ได้ยินจริง | ${sum.U4heard} | ในการจำลอง ผู้เล่นได้ยินคนเดียวใช้มากกว่าหนึ่งแบบ (รวมแม่แบบร่วม) |\n| U5 บทหมด | ภาค B | คุยกี่ครั้งต่อประโยคที่ไม่ซ้ำ |\n| S1 เงียบ | ${sum.S1} (ข้อมูล) · ${sum.simDotsPeople} คนเคยตอบ "…" (จำลอง) | |\n| S2 เรื่องหลังไปไม่ถึงผู้เล่น | ${sum.S2} | ข้อความ \`story\` ไม่เคยแสดง (${storyHidden} คนมี \`about\` → js/place-services.js:203 แสดง about แทน) จึงต้องเล่าผ่านบท · รายชื่อ = บทของตัวเองแทบไม่แตะเรื่องหลัง (วัดคร่าว ๆ < 20%) |\n| S3 ผิดเวลา | ${sum.S3} | |\n| S6 ต้นปลาย | ${sum.S6} | |\n| S4 · S5 | ⏸ | ต้องให้คนอ่าน |\n`;
const sec = (title, a, f, max = 80) => { o += `\n## ${title} (${a.length})\n`; if (!a.length) o += '✅ ไม่พบ\n'; else for (const x of a.slice(0, max)) o += f(x) + '\n'; if (a.length > max) o += `… และอีก ${a.length - max} รายการ\n` };
o += `\n# ภาค A · บทประจำตัว (ตรวจจากข้อมูล)\n`;
sec('U1 ซ้ำตรงตัว', F.U1, f => `- **${f.kind}** ${f.who.join(', ')} · “${md(f.text)}”\n  - ${f.src.join('\n  - ')}`);
sec('U2 เกือบซ้ำ', F.U2.sort((a, b) => b.sim - a.sim), f => `- ${f.sim}${f.same ? ' (คนเดียวกัน)' : ''} · ${f.a} ↔ ${f.b}\n  - “${md(f.ta, 100)}”\n  - “${md(f.tb, 100)}”`);
sec('U4 สรรพนามหลายแบบในบทประจำตัว', F.U4, f => `- **${f.who}** (\`${f.id}\`) · ${JSON.stringify(f.pron)} · ส่วนใหญ่ “${f.main}” · บรรทัดที่ต่าง:\n${f.odd.map(x => `  - ${x.k} · ${x.at} · “${md(x.t, 100)}”`).join('\n')}`);
sec('S1 ไม่มีบทประจำตัว', F.S1, f => `- ${f.who} (\`${f.id}\`) · ${f.kind}`);
sec('S2 เรื่องหลัง (`story`) ที่บทของตัวเองแทบไม่แตะ (วัดคร่าว ๆ ต้องคนอ่าน)', F.S2, f => `- ${f.who} (\`${f.id}\`) · ครอบ ${f.cover} · ${where(f.story, ['village-life.js'])} · “${md(f.story, 100)}” · บทตามเหตุการณ์ ${f.ev} · บทในคัทซีน ${f.scene}`);
sec('S3 เวลากับประโยคขัดกัน', F.S3, f => `- ${f.who} · ${f.at} (${f.src}) · “${md(f.text)}” · ${f.why}`);
sec('S6 ต้นต้องมีปลาย', F.S6, f => `- ${f.soft ? '(เตือนเบา) ' : ''}${f.who} (\`${f.id}\`) · ${f.why}`);
o += `\n## ตารางรายคน — บทประจำตัว เรียงจากน้อยที่สุด\nL0 ตัวตน · L1 เรื่อง/เหตุการณ์ · L4 ฉากคุยกันในหมู่บ้าน · SCENE คัทซีน/ฉากต่อสู้\n\n| คน (id) | ระดับ | ชนิด | voice | บทไม่ซ้ำ | L0 | L1 | L4 | SCENE | สรรพนาม |\n|---|---|---|---|---|---|---|---|---|---|\n`;
for (const r of people.sort((a, b) => a.tier - b.tier || a.own - b.own)) o += `| ${r.name} (\`${r.id}\`) | ${r.tier} | ${r.kind} | ${r.voice || '—'} | ${r.own} | ${r.byLayer.L0 || 0} | ${r.byLayer.L1 || 0} | ${r.byLayer.L4 || 0} | ${r.byLayer.SCENE || 0} | ${Object.entries(r.pron).map(([k, v]) => k + v).join(' ') || '—'} |\n`;
const gridIds = Object.keys(stageGrid); o += `\n## ตาราง NPC × ช่วงเรื่อง — คนเมือง/ตัวละครเนื้อเรื่อง (${gridIds.length} คน · ตัวเลข = ประโยคของตัวเองที่พูดได้ ณ ช่วงนั้น · — = ไม่อยู่)\n| คน | ${STAGES.join(' | ')} |\n|---|${STAGES.map(() => '---').join('|')}|\n`;
for (const id of gridIds) o += `| ${rec.get(id).name} | ${STAGES.map(s => stageGrid[id][s]?.size ?? '—').join(' | ')} |\n`;
o += `\n# ภาค B · ที่ผู้เล่นได้ยินจริง (จำลอง VillageMind)\n${SIM_STAGES.join(' → ')} · ไม่ส่งเหตุการณ์ (ศึก/งาน/คำขอ) → บทพวกนั้นนับในภาค A แทน\n- **ซ้ำ** = ครั้งที่คุย ÷ ประโยคที่ไม่ซ้ำ (U5: ยิ่งเกิน 1 ยิ่งได้ยินซ้ำ) · **ของตัวเอง** = สัดส่วนครั้งที่มีบทประจำตัว (ที่เหลือ = แม่แบบร่วม → U3) · **…** = ครั้งที่ได้ "…"\n\n| คน | ระดับ | คุย | ไม่ซ้ำ | ซ้ำ | ซ้ำครั้งแรกที่ | ของตัวเอง | … | ได้ยินบ่อยสุด | สรรพนามที่ได้ยิน |\n|---|---|---|---|---|---|---|---|---|---|\n`;
for (const s of simRows.sort((a, b) => tierOfId(a.id) - tierOfId(b.id) || a.ownShare - b.ownShare)) o += `| ${s.name} (\`${s.id}\`) | ${tierOfId(s.id)} | ${s.talks} | ${s.distinct} | ${s.repeat} | ${s.firstRepeat || '—'} | ${s.ownShare} | ${s.dots || ''} | ${s.top ? s.top[1] + '× “' + md(s.top[0], 50) + '”' : ''} | ${Object.entries(s.pronSeen).map(([k, v]) => k + v).join(' ') || '—'} |\n`;
const many = [...heard.values()].filter(h => h.who.size >= 4).sort((a, b) => b.who.size - a.who.size);
o += `\n## ประโยคแม่แบบที่ได้ยินจากหลายปาก (≥ 4 คนในการจำลอง · U1/U3 ตามที่ผู้เล่นได้ยิน · ${many.length} ประโยค)\n`;
for (const h of many.slice(0, 40)) o += `- ${h.who.size} คน · ${h.n} ครั้ง · ${where(h.t)} · “${md(h.t, 90)}”\n`;
if (many.length > 40) o += `… และอีก ${many.length - 40} ประโยค\n`;
o += `\n## ⏸ ยังไม่ได้ตรวจ / ต้องให้คนตัดสิน\n- **S4 ขัดตัวตน** นอกจากสรรพนาม และ **S5 ความสัมพันธ์สองทาง**: ต้องอ่านเทียบ \`docs/CHARACTER-VOICES-TH.md\` ทีละคู่\n- **เกรด A · B · B− · C · ✗ รายช่อง** รอตัวเลขเป้า §7.4\n- การจำลองไม่ส่งเหตุการณ์ (ศึก งาน คำขอ beat ข่าว) — บทเหล่านั้นนับแบบ static ในภาค A เท่านั้น\n- บทในทางแยก (\`js/crossroads.js\`) ผู้พูดเป็นตัวประกอบไม่มีชื่อ (\`cast\`) ไม่นับเป็นรายคน · บท S/B (ตัวเอกหรือน้องแล้วแต่ใครนำ) ไม่นับเป็นของ \`sib\`\n- ตัวจับสรรพนามดูจากตัวอักษรรอบคำ (ข้าง/ข้าว/ข้าม · เส้นผม · หนูตัว) อาจพลาดได้ ทุกบรรทัดที่รายงานมีที่อยู่ให้เปิดดู\n- BEATS สถานะ proposal ([รอตรวจ]) นับรวมในภาค A\n`;
/* --npc <id>: one person only (the skill npc-authoring runs this after creating / editing a character) */
const ONLY = process.argv.includes('--npc') ? process.argv[process.argv.indexOf('--npc') + 1] : null;
if (ONLY) {
  const r = rec.get(ONLY), s = sim[ONLY]; if (!r && !s) { console.log('ไม่พบ id: ' + ONLY); process.exit(1) }
  const nm = r?.name || s?.name, hit = x => JSON.stringify(x).includes('"' + ONLY + '"') || (nm && JSON.stringify(x).includes(nm));
  const tr = TIER.tierOf(ONLY); console.log(`== ${nm} (${ONLY}) · ${tr.label} [ข้อเสนอ] · ${r?.kind || ''} · voice ${r?.voice || '—'} ==\nระดับ: ${tr.why} · ประตูที่ต้องผ่าน: ${TIER.GATES[tr.tier]}${TIER.promote.some(x => x.id === ONLY) ? ' · ⚑ เสนอเลื่อนเป็นระดับ 1 (ผู้ใช้ตัดสิน)' : ''}`);
  if (r) console.log(`บทประจำตัวไม่ซ้ำ ${r.own} · ชั้น ${JSON.stringify(r.byLayer)} · สรรพนาม ${JSON.stringify(r.pron)}`);
  for (const [k, a] of Object.entries(F)) for (const x of a.filter(hit)) console.log(k, JSON.stringify(x).slice(0, 400));
  if (s) console.log(`จำลอง: คุย ${s.talks} · ไม่ซ้ำ ${s.distinct} · ซ้ำครั้งแรกที่ ${s.firstRepeat || '—'} · ของตัวเอง ${s.ownShare} · "…" ${s.dots} · สรรพนามที่ได้ยิน ${JSON.stringify(s.pronSeen)}`);
  const shared = [...heard.values()].filter(h => h.who.has(ONLY) && h.who.size >= 4); if (shared.length) console.log(`ได้ยินประโยคแม่แบบที่คนอื่น ≥ 4 คนก็พูด: ${shared.length}`);
} else console.log(JSON.stringify(sum, null, 1));
if (process.argv.includes('--write') && !ONLY) { fs.mkdirSync(path.join(ROOT, 'docs', 'audit'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'docs', 'audit', 'NPC-LINES-AUDIT-TH.md'), o); console.log('written docs/audit/NPC-LINES-AUDIT-TH.md') }
/* --check / --write-baseline (TODO HANDOFF H5 · tools/lib/audit-baseline.cjs): ✗ = U1 exact repeat · S1 silent · S3 time words against the time · ⚠ = the rest */
const BL = (() => { try { return require('./lib/audit-baseline.cjs') } catch (e) { return null } })();
if (BL && !ONLY) { const k = s => norm(s).slice(0, 40), FX = [];
  for (const f of F.U1) FX.push({ key: 'U1:' + k(f.text), sev: '✗', text: f.who.join(',') + ' ' + f.text });
  for (const f of F.S1) FX.push({ key: 'S1:' + f.id, sev: '✗', text: f.who + ' ไม่มีบท' });
  for (const f of F.S3) FX.push({ key: 'S3:' + f.who + ':' + k(f.text), sev: '✗', text: f.who + ' ' + f.why });
  for (const f of F.U2) FX.push({ key: 'U2:' + [f.a, f.b].sort().join('|') + ':' + k(f.ta).slice(0, 16), sev: '⚠', text: f.a + ' ↔ ' + f.b });
  for (const f of F.U4) FX.push({ key: 'U4:' + f.id, sev: '⚠', text: f.who });
  for (const f of F.S2) FX.push({ key: 'S2:' + f.id, sev: '⚠', text: f.who });
  for (const f of F.S6) FX.push({ key: 'S6:' + f.id + ':' + k(f.why).slice(0, 24), sev: '⚠', text: f.who + ' ' + f.why });
  BL.run('audit-npc-lines', FX, process.argv) }
