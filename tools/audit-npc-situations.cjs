/* node tools/audit-npc-situations.cjs [--write] [--npc <id>] [--check] [--write-baseline] — Master Audit ข้อ 1ข ภาค C–F: บทตามสถานการณ์ (.claude/skills/master-audit · docs/NPC-DIALOGUE-LAYERS-TH.md §1 ข้อ 2 · §7)
   REPORT ONLY — never edits a line. "Unique" is checked by tools/audit-npc-lines.cjs; this tool asks: does every situation get an answer that fits it?
   C · Layer card per person: L0 identity · L1 story · L2 town · L3 what they did · L4 relations → what data exists (source), whether it is theirs or a shared template, "ว่าง" when nothing.
   D · Situation matrix (Fernvale villagers + visitors, through the real VillageMind): real events sent with VillageMind.emit (every EVENTS type · the dest / biome
       variants their PERSONAL lines name · heard from afar / seen as a companion / happened to them) · story stage 1–9 · endings ×4 · affinity · time of day · hurt ·
       job back · wants (ask / waiting / done / after). Each cell talks up to 3 times (6 for small-talk cells) from a neutral base and grades the best answer:
         A = their own hand-written line for this situation · B = a template filled for this situation · C = small talk that does not touch it ·
         ✗ = "…" / unfilled slot / talking of themselves in the third person / a line for another situation / gate-blocked text that slipped through.
       Town people and story cast (talkLocal) are graded per stage and per ending from StoryCast.locals (A = a line that exists only for this point · C = base lines only · ✗ = nothing speakable).
   E · Choices and endings: every crossroad (js/crossroads.js) × every outcome (choice × fight win/lose · check pass/fail · window closed 'fb') run through the real
       Crossroads.begin/settle on a stub save → flags written → who gets a new line (StoryCast.locals diff, all towns) · who else reads those flags (static) · what the village says
       (STORY_REACT.cross[kind] — the same for everyone) · the speaker's own follow-up (A / B / none). Endings ×4 · Mip gone · brother/sister lead parity.
   F · Storyline: knowledge gate per stage (tools/test-knowledge-gate.cjs · tools/test-early-dialogue-scope.cjs are run) · own lines that can never be spoken · town lines blocked at the
       stage they are given · NPC × stage for everybody · continuity candidates (war words after the ending · Mip after she ran · Kier after he was hurt) — candidates, a person reads them.
   Tier (ระดับตัวละคร · tools/lib/npc-tier.cjs · [ข้อเสนอ] รอผู้ใช้ยืนยัน USER-TODO ⑧): every card and table row shows ระดับ 1/2/3 · the summary splits the grades by tier ·
   the "key moments that must be A" part covers every tier-1 person (A1 + story cast with a crossroad / quest step of their own).
   --npc <id> → one person's card on the console (all parts). --write → docs/audit/NPC-SITUATIONS-AUDIT-TH.md */
'use strict';
global.window = global; const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.join(__dirname, '..'), J = f => require('../js/' + f);
J('village-life.js'); J('village-lines.js'); const PT = (J('party-talk.js'), globalThis.PartyTalk); const ST = J('settlements.js'), M = global.MainStory = J('main-story.js');
global.Factions = { add() { }, priceMult: () => 1, rep: () => 0, tier: () => null }; global.StoryWorld = J('story-world.js'); const SC = J('story-cast.js');
J('adventure-data.js'); J('crossroads.js'); const CR = globalThis.Crossroads;   /* adventure-data: GOODS / MAYA_OF for mayaBroker */
const { create: mindCreate } = J('village-mind.js');
const L = globalThis.VillageLines, P = globalThis.VillageLife.P;
const argv = process.argv, ONLY = argv.includes('--npc') ? argv[argv.indexOf('--npc') + 1] : null;
const arr = x => Array.isArray(x) ? x : x ? [x] : [];
const norm = s => String(s).replace(/\{[a-z0-9]+\}/gi, '▢').replace(/[\s…\.\,\!\?\"“”'‘’\-—·~()]+/g, '').trim();
const md = (s, n = 110) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, n);
const SRC = {}; const srcOf = f => SRC[f] ||= fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').split('\n');
function where(t, files = ['village-lines.js', 'village-life.js', 'settlements.js', 'story-cast.js', 'party-talk.js', 'crossroads.js']) { const key = String(t).split('{')[0].slice(0, 22); if (key.length < 4) return '?'; for (const f of files) { const ls = srcOf(f); for (let i = 0; i < ls.length; i++) if (ls[i].includes(key)) return 'js/' + f + ':' + (i + 1) } return '?' }
const TIER = require('./lib/npc-tier.cjs')();   /* ระดับตัวละคร 1/2/3 [ข้อเสนอ] */
const A1 = TIER.A1;   /* docs/NPC-DIALOGUE-LAYERS-TH.md §3 */
const T1 = [...TIER.people.values()].filter(r => r.tier === 1).map(r => r.id);   /* A1 + story cast with a crossroad / quest step of their own */
const tierOf = id => TIER.tierOf(id).tier;

/* ---------- world state ---------- */
const STAGES = M.STAGES.map(s => s.id), ENDINGS = ['third', 'light', 'shadow', 'aldren'];
const stageErr = [];
const gAt = (stage, flags = {}) => { const g = { day: 3, village: { coins: 0, bag: {}, character: { level: 1, xp: 0 }, story: { mode: 'done' }, heroName: 'เอรา' } }; try { M.advanceTo(g, stage, { silent: true }) } catch (e) { stageErr.push(stage + ': ' + e.message) } for (const [k, v] of Object.entries(flags)) M.set(g, k, v); return g };
const gEnd = en => gAt('end', { ending: en });
let G = gAt('free'), T = 100;
global.WorldState = { game: () => G, heroName: () => 'เอรา', period: () => 'day' };
const mem = () => { const d = {}; return { getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = String(v) } } };
const seeded = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const newMind = (seed = 7) => mindCreate({ lines: L, people: P, storage: mem(), rng: seeded(seed), clock: () => T, heroName: () => 'เอรา', draftBeats: false });
const fernInf = g => { try { return M.flag(g, 'ending') ? 0 : M.infection(g, 'fernvale') || 0 } catch (e) { return 0 } };

/* ---------- where a core line comes from (one person) ---------- */
const DESTS = ['den', 'mine', 'ruin', 'frost'], BIOMES = Object.keys(L.BIOME);
const slotRe = t => new RegExp('^' + String(t).replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[a-z]+\}/gi, '.*?') + '$');
const IDX = {};
function index(id) {
  if (IDX[id]) return IDX[id];
  const p = P[id] || {}, v = L.V[p.voice] || L.V.warm, vn = L.VOICE_NEWS?.[p.voice] || L.VOICE_NEWS?.warm || {}, map = new Map(), re = [];
  const put = (t, tag) => { if (typeof t !== 'string' || !t) return; const k = norm(t); if (!map.has(k)) map.set(k, []); map.get(k).push(tag) };
  for (const [k, ls] of Object.entries(L.PERSONAL?.[id] || {})) for (const t of arr(ls)) put(t, 'P:' + k);
  for (const b of arr(L.BEATS?.[id])) { if (typeof b.say === 'string') put(b.say, 'BEAT:' + b.id); else for (const t of Object.values(b.say || {})) put(t, 'BEAT:' + b.id) }
  const w = L.WANTS?.[id]; if (w) { put(w.ask, 'WANT:ask'); put(w.thanks, 'WANT:thanks'); for (const t of arr(w.after)) put(t, 'WANT:after') }
  for (const [k, ls] of Object.entries(L.PATIENT?.[id] || {})) for (const t of arr(ls)) put(t, 'PATIENT:' + k);
  for (const [per, ls] of Object.entries(p.lines || {})) for (const t of arr(ls)) put(t, 'OWN:' + per);
  for (const [k, ls] of Object.entries(L.STORY_REACT || {})) if (Array.isArray(ls)) for (const t of ls) put(t, 'STORY:' + k); else for (const [kk, l2] of Object.entries(ls)) for (const t of l2) put(t, 'STORY:' + k + ':' + kk);
  for (const [k, ls] of Object.entries(vn)) for (const t of arr(ls)) put(t, 'VNEWS:' + k);
  for (const [k, ls] of Object.entries(L.WAR_TALK || {})) for (const t of arr(ls)) put(t, 'WAR:' + k);
  for (const [k, ls] of Object.entries(L.INF_TALK || {})) for (const t of arr(ls)) put(t, 'INF:' + k);
  for (const [k, ls] of Object.entries(v.react || {})) for (const t of arr(ls)) put(t, 'REACT:' + k);
  for (const [k, ls] of Object.entries(L.GOSSIP || {})) for (const t of arr(ls)) put(t, 'GOSSIP:' + k);
  for (const [k, ls] of Object.entries(L.TOWN_REACT || {})) for (const t of arr(ls)) put(t, 'TOWNR:' + k);
  for (const t of v.friend || []) put(t, 'FRIEND'); for (const t of v.small || []) put(t, 'SMALL'); for (const t of v.meet || []) put(t, 'MEET');
  for (const [k, ls] of Object.entries(L.MEMORY || {})) for (const t of ls) re.push([slotRe(t), 'MEM:' + k]);
  for (const [who, o] of Object.entries(L.BOND || {})) for (const [k, d] of Object.entries(o)) for (const t of d.lines || []) re.push([slotRe(t), 'BOND:' + who + ':' + k]);
  return IDX[id] = { map, re };
}
function tagsOf(id, core) {
  const s = String(core || '');
  if (!s || s === '…') return ['DOTS'];
  if (/^กลับมาแล้ว! .* — ได้/.test(s)) return ['JOB'];   /* js/village-mind.js talk() step 1 (voice journey:home lines also start with "กลับมาแล้ว!") */
  if (/^ยังรอเรื่องที่ข้าขอไว้นะ — /.test(s)) return ['HINT'];
  if (/^แผลจากงานคราวก่อน/.test(s)) return ['HURT'];
  if (/^(\{name\}! มาคุยกับข้า|อ้าว \{name\} โตขึ้น|ไง \{name\} วันนี้)/.test(s)) return ['MEET'];
  const ix = index(id), got = ix.map.get(norm(s)); if (got) return got;
  for (const [r, tag] of ix.re) if (r.test(s)) return [tag];
  return ['?'];
}

/* ---------- one cell: a fresh Mind, a neutral base, the situation, then talk ---------- */
const coreOf = (Mind, id, o) => { if (!o.text || o.text === '…') return '…'; const v = L.V[P[id]?.voice] || L.V.warm, oc = new Set([...(v.open || []), ...(v.close || [])]), rc = Mind.npc(id).recent || []; for (let i = rc.length - 1; i >= Math.max(0, rc.length - 3); i--) if (!oc.has(rc[i])) return rc[i]; return o.text };
function baseMind(id, seed, { want = 'asked', beats = 'said', aff = 0 } = {}) {
  const Mind = newMind(seed), n = Mind.npc(id), m = Mind.load();
  n.met = 1; n.talks = 5; n.aff = aff; n.lastTalk = T;   /* already met · no first-meeting line · affinity as the cell wants */
  if (beats === 'said') { n.flags.beats = {}; for (const b of arr(L.BEATS?.[id])) n.flags.beats[b.id] = 1 }
  if (L.WANTS?.[id]) { if (want === 'asked') m.wants[id] = { at: 0, base: 1e9 }; else if (want === 'done') m.wants[id] = { at: 0, base: 0, done: 1 } }
  Mind.save(); return Mind;
}
const BAD_TEXT = /\{[a-z]+\}|undefined|null|NaN|\[object|(^|[^A-Za-z'])[a-z]{3,}/;   /* + a lowercase latin word = a raw id shown to the player (e.g. 'sib') */
function talkN(Mind, id, n, ctx = {}) {
  const out = [];
  for (let k = 0; k < n; k++) { T += 1; let o; try { o = Mind.talk(id, { period: 'day', ...ctx }) } catch (e) { o = { text: '⚠ ' + e.message, kind: 'err' } } const core = coreOf(Mind, id, o); out.push({ text: o.text, kind: o.kind, core, tags: tagsOf(id, core), gate: Mind.gateOk(o.text) }) }
  return out;
}
const RANK = { A: 3, B: 2, C: 1, '✗': 0 };
/* rel(cell, tags) → 'A' | 'B' | 'C' | '✗' + why */
function gradeOne(cell, r, id) {
  if (r.kind === 'err') return ['✗', 'error: ' + r.text];
  if (r.text === '…' || r.tags[0] === 'DOTS') return ['✗', 'ตอบ "…"'];
  if (BAD_TEXT.test(r.text)) return ['✗', 'ช่องว่างไม่ถูกเติม/ค่าแปลก: ' + r.text];
  if (!r.gate) return ['✗', 'ผ่านตัวกรองความรู้ไม่ได้แต่ยังถูกพูด'];
  const tags = r.tags, has = re => tags.some(t => re.test(t));
  if (cell.self && /\{(who|other)\}/.test(r.core) && P[id] && r.text.includes(P[id].name)) return ['✗', 'พูดถึงตัวเองเป็นบุคคลที่สาม'];
  if (cell.ending && has(/^STORY:ending:/) && !has(new RegExp('^STORY:ending:' + cell.ending + '$'))) return ['✗', 'พูดถึงตอนจบอีกแบบ'];
  if (cell.ending && has(/^(WAR:[1-4]|VNEWS:)/)) return ['✗', 'หลังจบเรื่องยังพูดเหมือนสงครามยังอยู่'];
  if (!cell.ending && cell.stage && cell.stage !== 'end' && has(/^WAR:after$|^STORY:ending:/)) return ['✗', 'พูดถึงหลังจบเรื่องก่อนเรื่องจบ'];
  if (cell.ev) {
    const t = cell.ev, keys = [t + '@' + cell.dest, t + '@' + cell.biome, t];
    if (has(/^P:/) && tags.some(t2 => t2.startsWith('P:') && keys.includes(t2.slice(2)))) return ['A', 'บทของตัวเอง ' + tags.find(t2 => t2.startsWith('P:'))];
    const other = tags.find(t2 => t2.startsWith('P:') && t2.slice(2).split('@')[0] === t && !keys.includes(t2.slice(2))); if (other) return ['✗', 'บทของเหตุการณ์ที่อื่น ' + other];
    if (t === 'want:done' && has(/^WANT:thanks$/)) return ['A', 'WANTS.thanks'];
    const sub = t.startsWith('story:') ? t.slice(6) : null;
    if (sub && has(new RegExp('^STORY:' + sub + (cell.kind ? '(:' + cell.kind + ')?' : '') + '($|:)'))) { if (cell.kind && has(/^STORY:cross:/) && !has(new RegExp('^STORY:cross:' + cell.kind + '$'))) return ['✗', 'ตอบทางแยกผิดฝั่ง']; return ['B', 'STORY_REACT ' + sub] }
    if (t === 'story:stage' && has(/^VNEWS:/)) return ['B', 'VOICE_NEWS'];
    if (t === 'town:event' && has(/^TOWNR:/)) return [tags.includes('TOWNR:' + cell.kind) ? 'B' : '✗', 'TOWN_REACT'];
    if (/^job:/.test(t) && has(/^JOB$/)) return ['B', 'รายงานงาน (แม่แบบ + เรื่องของงาน)'];
    if (has(new RegExp('^(REACT|GOSSIP):' + t.replace(':', '\\:') + '$'))) return ['B', tags.find(x => /^(REACT|GOSSIP):/.test(x)).split(':')[0]];
    if (has(new RegExp('^(MEM|BOND:\\w+):' + t.replace(':', '\\:') + '$'))) return ['B', 'MEMORY/BOND'];
    return ['C', 'ไม่แตะเหตุการณ์ (' + tags[0] + ')'];
  }
  if (cell.ending) { if (has(/^STORY:ending:/) || has(/^WAR:after$/)) return ['B', tags[0]]; return ['C', tags[0]] }
  if (cell.stage) {
    if (has(/^PATIENT:/)) return ['A', tags[0]];
    if (has(/^(VNEWS|WAR|INF):/)) return ['B', tags[0]];
    return ['C', tags[0]];
  }
  if (cell.aff) { if (has(/^BEAT:/)) return ['A', tags[0]]; if (has(/^FRIEND$/)) return ['B', 'V.friend']; return ['C', tags[0]] }
  if (cell.period) { if (has(new RegExp('^OWN:' + cell.period + '$'))) return ['A', 'lines.' + cell.period]; if (has(/^OWN:/)) return ['C', 'ใช้บท ' + tags.find(x => x.startsWith('OWN:'))]; return ['C', tags[0]] }
  if (cell.hurt) { if (has(/^HURT$/)) return ['B', 'บทแผล (แม่แบบ)']; return ['C', tags[0]] }
  if (cell.job) { if (has(/^JOB$/)) return ['B', 'รายงานงาน']; return ['C', tags[0]] }
  if (cell.want) { const need = { ask: /^WANT:ask$/, waiting: /^HINT$/, met: /^WANT:thanks$/, done: /^WANT:after$/ }[cell.want]; if (has(need)) return [cell.want === 'waiting' ? 'B' : 'A', tags[0]]; return ['C', tags[0]] }
  return ['C', tags[0]];
}
function grade(cell, res, id) {
  const gs = res.map(r => gradeOne(cell, r, id)); let best = gs[0];
  for (const g of gs) if (RANK[g[0]] > RANK[best[0]]) best = g;
  const bad = gs.find(g => g[0] === '✗' && !/^ตอบ "…"$/.test(g[1]) || g[0] === '✗' && res.every(r => r.text === '…'));
  return { g: bad ? '✗' : best[0], why: bad ? bad[1] : best[1], heard: res.map(r => r.text), tags: res.map(r => r.tags.join('+')) };
}

/* ---------- D · the matrix (Fernvale villagers + visitors) ---------- */
const pplIds = Object.keys(P).filter(id => !ONLY || id === ONLY);
const evTypes = Object.keys(L.EVENTS);
const personalKeys = {}; for (const [id, o] of Object.entries(L.PERSONAL || {})) for (const k of Object.keys(o)) (personalKeys[k.split('@')[0]] ||= new Set()).add(k.split('@')[1] || '');
const HERO_EV = new Set(['journey:start', 'journey:home', 'battle:win', 'battle:lose', 'battle:flee', 'boss:win', 'camp:ambush', 'night:terror', 'night:wisp', 'chest:found', 'story:cross', 'story:quest', 'story:mipRan', 'story:ending', 'story:stage', 'town:event']);
/* who an event happens to, as the game emits it: duel → the opponent (only nadia duels: js/village-life.js RECRUIT · js/place-services.js:240) · party:ko → a party member
   (js/world-map.js:1378 who: p.key — the sibling's key is 'sib', not a villager) · shop:sale → the villager who bought (js/player-shop.js:98) · village:* → its owner (js/village-journal.js)
   recruit:join / want:done / job:* about oneself are skipped by talk() on purpose (js/village-mind.js talk step 3) → only "heard" cells */
const RECRUITABLE = Object.keys(P).filter(id => P[id].recruit);
const SELF_EV = { 'duel:win': 'nadia', 'duel:lose': 'nadia', 'party:ko': RECRUITABLE, 'shop:sale': Object.keys(P).filter(id => id !== 'graven' && (P[id].sched || []).some(x => x[2] === 'market')),   /* js/player-shop.js:38 atMarket · graven never buys (:84) */ 'village:sheep': 'shep', 'village:wolves': 'dork', 'village:caravan': 'graven', 'village:fire': 'tom', 'village:herbs': 'saf' };
const HEARD_WHO = { 'duel:win': ['nadia'], 'duel:lose': ['nadia'], 'party:ko': ['sib', 'kier'], 'shop:sale': ['marta'], 'recruit:join': ['kier'], 'want:done': ['marta'], 'job:done': ['kier'], 'job:hurt': ['kier'], 'village:sheep': ['shep'], 'village:wolves': ['dork'], 'village:caravan': ['graven'], 'village:fire': ['tom'], 'village:herbs': ['saf'] };
function modesOf(id, type) {
  if (HERO_EV.has(type)) return [{ mode: 'heard' }, { mode: 'witness' }];
  const out = [], s = SELF_EV[type];
  if (s && (s === id || Array.isArray(s) && s.includes(id))) out.push({ mode: 'self', who: id });
  for (const w of HEARD_WHO[type] || []) if (w !== id) out.push({ mode: 'heard', who: w });
  if (!out.length) out.push({ mode: 'heard', who: (HEARD_WHO[type] || ['marta']).find(w => w !== id) || 'ren' });
  return out;
}
function variantsOf(type) {
  const out = [], ex = personalKeys[type] || new Set();
  const destLike = d => DESTS.includes(d), biomeLike = b => BIOMES.includes(b);
  if (type === 'story:cross') for (const k of ['village', 'crown', 'north', 'light', 'shadow', 'none']) out.push({ kind: k, stage: 'release' });
  else if (type === 'story:ending') for (const k of ENDINGS) out.push({ kind: k, ending: k });
  else if (type === 'story:stage') for (const s of ['free', 'signs', 'release', 'mine']) out.push({ stage: s, stageEv: s });
  else if (type === 'town:event') for (const k of Object.keys(L.TOWN_REACT || {})) out.push({ kind: k });
  else if (type === 'story:quest' || type === 'story:mipRan') out.push({ stage: 'release' });
  else {
    out.push({ dest: type === 'boss:win' || type === 'journey:start' ? 'den' : undefined, biome: 'grass' });   /* journey:home carries no dest (js/world-map.js:1290) */
    for (const x of ex) if (type === 'journey:home') continue; else if (x && destLike(x) && x !== 'den') out.push({ dest: x, biome: 'forest' }); else if (x && biomeLike(x) && x !== 'grass') out.push({ biome: x });
  }
  return out;
}
const DEST_NAME = { den: 'ถ้ำจ่าฝูง', mine: 'เหมืองหินร้าง', ruin: 'วิหารจมบึง', frost: 'ศาลโบราณในถ้ำเขาหิมะ' };
function eventCell(id, type, v, { mode, who }, seed) {
  G = v.ending ? gEnd(v.ending) : gAt(v.stage || 'free'); T = 200;
  const Mind = baseMind(id, seed), self = mode === 'self', subj = self ? id : who;
  const data = { t: T, ...(v.dest ? { dest: v.dest, destName: DEST_NAME[v.dest] } : {}), ...(v.biome ? { biome: v.biome } : {}), ...(v.kind ? { kind: v.kind } : {}) };
  if (type === 'story:cross') { data.event = CR.byId.farmLabor.title; data.destName = 'เฟิร์นเวล' }   /* js/world-map.js:842 event: e.title */
  if (type === 'town:event') { data.event = 'งานในเมือง'; data.destName = 'เลคเคนโฮลด์' }   /* js/world-map.js:905 event: te.name */
  if (type === 'story:quest') { data.event = 'ขั้นเควสหลัก'; data.destName = 'เลคเคนโฮลด์' }
  if (type === 'story:stage') { const st = M.STAGES.find(s => s.id === v.stageEv); data.stage = v.stageEv; data.war = st.war; data.inf = Math.max(0, st.inf - 1) }
  if (/^job:/.test(type)) { data.job = 'herb'; data.jobName = 'เก็บสมุนไพร'; data.result = 'ได้สมุนไพรมาตะกร้าหนึ่ง' }
  if (type === 'shop:sale') { data.result = 'ดาบสั้น'; data.gold = 30 }
  if (subj) { data.who = subj; if (subj === 'sib') data.whoName = 'น้องสาว' }
  data.witness = mode === 'witness' || self ? [id] : [];
  Mind.emit(type, data);
  if (mode === 'heard') { const sal = L.EVENTS[type].sal ?? 1, gos = P[id]?.gossip ?? 1; T += Math.max(0, (6 - sal) * (4 - gos) * 1.5) + 1 }
  const res = talkN(Mind, id, 3);
  return { id, axis: 'event', key: type + (v.dest ? '@' + v.dest : v.biome && v.biome !== 'grass' ? '@' + v.biome : '') + (v.kind ? ':' + v.kind : '') + (v.stageEv ? ':' + v.stageEv : '') + ' · ' + { heard: 'ได้ยินมา', witness: 'อยู่ด้วย (ในทีม)', self: 'เกิดกับตัวเอง' }[mode] + (who && !self ? ' (' + who + ')' : ''), ...grade({ ev: type, dest: v.dest, biome: v.biome, kind: v.kind, ending: v.ending, self, stage: v.stage }, res, id) };
}
const cells = [];
let seedN = 1;
for (const id of pplIds) {
  for (const type of evTypes) for (const v of variantsOf(type)) {
    for (const md0 of modesOf(id, type)) cells.push(eventCell(id, type, v, md0, seedN++));
  }
  /* story stage (no event: what small talk carries) */
  for (const s of STAGES.filter(x => x !== 'intro' && x !== 'end')) { G = gAt(s); T = 300; if (globalThis.VillageLife?.drafted?.(id, G)) continue;   /* v98.1464 · drafted by the call-up (js/village-life.js) = not in Fernvale at this stage: nobody to talk to */ const Mind = baseMind(id, seedN++); const res = talkN(Mind, id, 6); cells.push({ id, axis: 'stage', key: s + ' (สงคราม ' + M.war(G) + ' · การระบาดเฟิร์นเวล ' + fernInf(G) + ')', ...grade({ stage: s }, res, id) }) }
  for (const en of ENDINGS) { G = gEnd(en); T = 300; const Mind = baseMind(id, seedN++); const res = talkN(Mind, id, 6); cells.push({ id, axis: 'ending', key: 'ตอนจบ ' + en + ' (คุยเล่น)', ...grade({ ending: en, stage: 'end' }, res, id) }) }
  /* affinity · time of day · hurt · job back · wants */
  G = gAt('free');
  { T = 300; const Mind = baseMind(id, seedN++, { aff: 4 }); const res = talkN(Mind, id, 6); cells.push({ id, axis: 'aff', key: 'สนิท ≥ 3', ...grade({ aff: 1 }, res, id) }) }
  for (const per of ['morning', 'day', 'evening', 'night']) { T = 300; const Mind = baseMind(id, seedN++); const res = talkN(Mind, id, 6, { period: per }); cells.push({ id, axis: 'period', key: 'ช่วง ' + per, ...grade({ period: per }, res, id) }) }
  { T = 300; const Mind = baseMind(id, seedN++); Mind.npc(id).flags.hurtUntil = T + 48; Mind.save(); const res = talkN(Mind, id, 6); cells.push({ id, axis: 'hurt', key: 'บาดเจ็บจากงาน', ...grade({ hurt: 1 }, res, id) }) }
  if ((L.WORKERS?.[id] || []).length) { T = 300; const Mind = baseMind(id, seedN++); const k = L.WORKERS[id][0]; Mind.startJob(id, k); T += (L.JOBS[k]?.hours || 8) + 1; const res = talkN(Mind, id, 1); cells.push({ id, axis: 'job', key: 'กลับจากงาน ' + k, ...grade({ job: 1 }, res, id) }) }
  if (L.WANTS?.[id]) {
    const w = L.WANTS[id];
    { T = 300; const Mind = baseMind(id, seedN++, { want: 'none' }); Mind.npc(id).talks = 1; Mind.save(); const res = talkN(Mind, id, 1); cells.push({ id, axis: 'want', key: 'คำขอ: ขอ', ...grade({ want: 'ask' }, res, id) }) }
    { T = 300; const Mind = baseMind(id, seedN++); const res = talkN(Mind, id, 12); cells.push({ id, axis: 'want', key: 'คำขอ: รอ (คำใบ้)', ...grade({ want: 'waiting' }, res, id) }) }
    { T = 300; const Mind = baseMind(id, seedN++, { want: 'none' }); const m = Mind.load(); m.wants[id] = { at: 0, base: 0 }; if (w.cond.aff != null) Mind.npc(id).aff = w.cond.aff; else m.counts[w.cond.count || (w.cond.ev + (w.cond.dest ? '@' + w.cond.dest : w.cond.biome ? '@' + w.cond.biome : ''))] = 9; Mind.save(); const res = talkN(Mind, id, 1); cells.push({ id, axis: 'want', key: 'คำขอ: ทำให้แล้ว', ...grade({ want: 'met' }, res, id) }) }
    { T = 300; const Mind = baseMind(id, seedN++, { want: 'done' }); const res = talkN(Mind, id, 8); cells.push({ id, axis: 'want', key: 'คำขอ: หลังเสร็จ', ...grade({ want: 'done' }, res, id) }) }
  }
}
/* presence by time of day (B1 × lines.<period>): every hour of their schedule (village rooms, houses included) → periods they can be met in */
const PER_OF = h => h >= 5 && h < 11 ? 'morning' : h >= 11 && h < 17 ? 'day' : h >= 17 && h < 21 ? 'evening' : 'night';   /* js/world-state.js:101 */
const periodNotes = [];
for (const id of pplIds) { const p = P[id], met = new Set(); for (const [a, b] of p.sched || []) for (let h = a; h < b; h++) met.add(PER_OF(h % 24));   /* homes are rooms too (js/interior.js:168 home → homeOf(p) · :171) */
  const own = Object.keys(p.lines || {}); const miss = [...met].filter(x => !own.includes(x)), dead = own.filter(x => x !== 'inn' && x !== 'day' && !met.has(x));
  if (miss.length || dead.length) periodNotes.push({ id, name: p.name, met: [...met], own, miss, dead }) }

/* ---------- town people + story cast (talkLocal) per stage / ending ---------- */
const townIds = new Map();   /* id → {name, town, cast} */
const localRows = {};
function localsAt(g) { const out = []; for (const town of [...new Set(Object.keys(ST.LOCALS).concat(SC.CAST.map(c => c.town)))]) { let got = []; try { got = SC.locals(g, town, ST.LOCALS[town] || []) } catch (e) { stageErr.push('locals ' + town + ': ' + e.message) } for (const [name, role, ls, pid] of got) out.push({ id: pid || ST.localId?.(town, name) || town + '.' + name, name, role, ls: arr(ls), town, cast: !!pid }) } return out }
const baseLines = {}; for (const [town, list] of Object.entries(ST.LOCALS)) for (const [name, , ls] of list) baseLines[ST.localId?.(town, name) || town + '.' + name] = new Set(arr(ls).map(norm));
const castFirst = {};
for (const point of [...STAGES.filter(s => s !== 'end'), ...ENDINGS.map(e => 'end:' + e)]) {
  G = point.startsWith('end:') ? gEnd(point.slice(4)) : gAt(point); const Mind = newMind(3);
  for (const x of localsAt(G)) {
    if (ONLY && x.id !== ONLY) continue; townIds.set(x.id, { name: x.name, town: x.town, cast: x.cast });
    const ok = x.ls.filter(t => Mind.gateOk(t)), blocked = x.ls.filter(t => !Mind.gateOk(t));
    if (x.cast) { const k = x.id; if (!castFirst[k]) castFirst[k] = new Set(); if (!point.startsWith('end')) castFirst[k].add(...[]) }
    const uniq = [...new Set(ok)], base = baseLines[x.id] || null;
    (localRows[x.id] ||= {})[point] = { n: uniq.length, blocked: [...new Set(blocked)], ls: uniq, name: x.name, special: base ? uniq.filter(t => !base.has(norm(t))) : null };
  }
}
/* grade per (person, point): A = a line that exists only for this point (not their base LOCALS line; story cast: differs from the first stage they appear) · C = base only · ✗ = nothing speakable */
const localGrades = {};
for (const [id, rows] of Object.entries(localRows)) {
  const pts = Object.keys(rows), first = rows[pts[0]], firstSet = new Set(first.ls.map(norm));
  for (const pt of pts) { const r = rows[pt]; let g, why;
    if (!r.n) { g = '✗'; why = 'ไม่มีบทที่พูดได้' + (r.blocked.length ? ' (ถูกตัวกรองบล็อก ' + r.blocked.length + ')' : '') }
    else { const sp = r.special ?? r.ls.filter(t => !firstSet.has(norm(t)) || pt === pts[0] && !baseLines[id]); if (pt.startsWith('end:') && r.ls.some(t => /หลัง|จบ|ปิดเหมือง|ชนะแล้ว/.test(t) && !firstSet.has(norm(t)))) { g = 'A'; why = 'มีบทหลังจบ' } else if (sp.length) { g = 'A'; why = sp.length + ' บทเฉพาะช่วงนี้' } else { g = 'C'; why = 'บทเดิม' } }
    (localGrades[id] ||= {})[pt] = { g, why, n: r.n, blocked: r.blocked.length } }
}

/* ---------- E · crossroads × every outcome ---------- */
const stubS = e => ({ gold: 9999, potions: 9, food: 9, party: [{ key: 'sib', name: 'น้อง' }, ...(e.companion ? [{ key: e.companion, name: e.companion }] : []), ...(e.who && P[e.who] ? [{ key: e.who, name: P[e.who].name }] : [])], bench: [], day: 5, bag: {} });
const XS = require('./lib/crossroads-sim.cjs'), { flagsOf, diff, leanKind } = XS, readers = k => XS.readers(ROOT, srcOf, k);   /* shared with tools/audit-crossroads.cjs */
const linesByPerson = g => { const m = {}; for (const x of localsAt(g)) m[x.id] = { name: x.name, ls: new Set(x.ls) }; return m };
const crossRows = [], crossErr = [];
for (const e of CR.EVENTS) {
  if (ONLY && e.who !== ONLY && !SC.REACT.some(r => r.id === ONLY && String(r.c).includes(e.id))) continue;
  const stage = e.from || 'free', outcomes = XS.outcomesOf(CR, e);
  const g0 = gAt(stage), before = linesByPerson(g0);
  for (const [i, how] of outcomes) {
    const g = gAt(stage), S = stubS(e), L0 = CR.leans(g), f0 = flagsOf(g), label = XS.labelOf(e, i, how);
    const res = XS.play({ CR, M, e, i, how, g, S });
    if (res.err) { crossErr.push(e.id + '#' + i + ': ' + res.err); continue }
    const fl = diff(f0, flagsOf(g)), kind = leanKind(L0, CR.leans(g)), after = linesByPerson(g), gained = [];
    for (const [pid, x] of Object.entries(after)) { const old = before[pid]?.ls || new Set(); const add = [...x.ls].filter(t => !old.has(t)); if (add.length) gained.push({ id: pid, name: x.name, add }) }
    for (const pid of Object.keys(before)) if (!after[pid]) gained.push({ id: pid, name: before[pid].name, gone: true });
    const flagKeys = Object.keys(fl).filter(k => !/^lean_|^cr_/.test(k));
    const rd = {}; for (const k of [...flagKeys, 'cr_' + e.id]) { const r = readers(k).filter(x => !/story-cast\.js/.test(x)); if (r.length) rd[k] = r }
    const whoGot = e.who ? gained.find(x => x.id === e.who) : null, whoReads = e.who ? Object.values(rd).flat() : [];
    const whoGrade = !e.who ? '—' : whoGot ? 'A' : (P[e.who] ? 'B' : 'C');
    crossRows.push({ e, i, how, label, flags: fl, kind, gained, readers: rd, whoGrade, whoWhy: !e.who ? 'ผู้พูดเป็นตัวประกอบไม่มีชื่อ (' + (e.cast || '?') + ')' : whoGot ? 'มีบทตามผล ' + whoGot.add.length : P[e.who] ? 'ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross.' + kind + ' (เหมือนทุกคน) — VillageMind ไม่อ่านธง cr_' : 'ไม่มีบทตามผลนี้' });
  }
}
/* REACT / NEWS entries that point at a crossroad outcome that cannot happen */
const reactBad = [];
{ const src = srcOf('story-cast.js'); src.forEach((ln, n) => { for (const m of ln.matchAll(/cr\('(\w+)', *(\d+|'fb')\)/g)) { const ev = CR.byId[m[1]], v = m[2] === "'fb'" ? 'fb' : +m[2]; if (!ev) reactBad.push({ at: 'js/story-cast.js:' + (n + 1), why: 'ไม่มีทางแยก ' + m[1] }); else if (v !== 'fb' && (v < 1 || v > ev.choices.length)) reactBad.push({ at: 'js/story-cast.js:' + (n + 1), why: m[1] + ' มี ' + ev.choices.length + ' ทาง แต่อ้างทางที่ ' + v }); else if (v === 'fb' && !ev.fallback) reactBad.push({ at: 'js/story-cast.js:' + (n + 1), why: m[1] + " ไม่มี fallback แต่อ้าง 'fb'" }) } }) }

/* endings · Mip · lead parity */
const endRows = []; for (const en of ENDINGS) { const g = gEnd(en), ppl = localsAt(g); const own = ppl.filter(x => SC.reactFor(g, x.cast ? null : x.name, x.cast ? x.id : null).length || SC.newsFor(g, x.town, x.name).length); endRows.push({ en, town: ppl.length, own: own.map(x => x.name), shared: (L.STORY_REACT?.ending?.[en] || []).length, after: (L.WAR_TALK?.after || []).length }) }
const mipReact = []; { const g0 = gAt('release'), g1 = gAt('release', { mipRan: true }), a = linesByPerson(g0), b = linesByPerson(g1); for (const [pid, x] of Object.entries(b)) { const add = [...x.ls].filter(t => !a[pid]?.ls.has(t)); if (add.length) mipReact.push({ name: x.name, add }) } }
const sayS = Object.keys(PT.SAY.sibSister || {}), sayB = Object.keys(PT.SAY.sibBrother || {});
const leadParity = { partyTalk: { sister: sayS.length, brother: sayB.length, onlySister: sayS.filter(k => !sayB.includes(k)), onlyBrother: sayB.filter(k => !sayS.includes(k)), uneven: sayS.filter(k => sayB.includes(k) && arr(PT.SAY.sibSister[k]).length !== arr(PT.SAY.sibBrother[k]).length).map(k => k + ' ' + arr(PT.SAY.sibSister[k]).length + '/' + arr(PT.SAY.sibBrother[k]).length) }, beats: arr(L.BEATS?.sib).map(b => ({ id: b.id, sister: !!(b.say?.sister || typeof b.say === 'string'), brother: !!(b.say?.brother || typeof b.say === 'string') })), sceneLead: { sister: 0, brother: 0 } };
for (const f of ['story-data.js', 'endings.js', 'story-quests.js', 'set-pieces.js', 'milestone-scenes.js', 'main-quests.js']) for (const ln of fs.existsSync(path.join(ROOT, 'js', f)) ? srcOf(f) : []) { for (const m of ln.matchAll(/lead *: *'(sister|brother)'/g)) leadParity.sceneLead[m[1]]++ }

/* ---------- F · storyline ---------- */
const runTool = f => { try { const out = cp.execFileSync(process.execPath, [path.join(__dirname, f)], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 120000 }); return { ok: true, tail: out.trim().split('\n').slice(-2).join(' · ') } } catch (e) { return { ok: false, tail: String(e.stdout || e.message).trim().split('\n').slice(-3).join(' · ') } } };
const gateTests = ONLY ? [] : [['tools/test-knowledge-gate.cjs', runTool('test-knowledge-gate.cjs')], ['tools/test-early-dialogue-scope.cjs', runTool('test-early-dialogue-scope.cjs')]];
const MINDS = {}; for (const s of STAGES) { G = s === 'end' ? gEnd('third') : gAt(s); MINDS[s] = { G, ok: (t => { const Mi = newMind(1); return x => { const keep = G; G = MINDS[s].G; const r = Mi.gateOk(x); G = keep; return r } })() } }
const deadOwn = [], stageOwn = {};
for (const id of pplIds) {
  const p = P[id], own = [...Object.values(p.lines || {}).flat(), ...arr(p.about)], ev = [...Object.values(L.PERSONAL?.[id] || {}).flat(), ...(L.WANTS?.[id] ? [L.WANTS[id].ask, L.WANTS[id].thanks, ...arr(L.WANTS[id].after)] : [])];
  for (const t of [...own, ...ev]) { const okAt = STAGES.filter(s => MINDS[s].ok(t)); if (!okAt.length) deadOwn.push({ id, name: p.name, t, at: where(t) }) }
  stageOwn[id] = Object.fromEntries(STAGES.map(s => [s, new Set(own.filter(t => MINDS[s].ok(t))).size]));
}
/* PATIENT: lines for infection level k must be speakable at the stages where Fernvale's infection is k */
const patientBlocked = []; for (const [id, o] of Object.entries(L.PATIENT || {})) for (const [k, ls] of Object.entries(o)) for (const s of STAGES.filter(s => fernInf(MINDS[s].G) === +k || (+k === 2 && fernInf(MINDS[s].G) >= 2))) for (const t of arr(ls)) if (!MINDS[s].ok(t)) patientBlocked.push({ id, k, s, t, at: where(t) });
/* continuity candidates (keyword heuristics — a person reads them) */
const WAR_ON = /(แนวหน้า|เกณฑ์|ใบเรียกพล|สงครามยัง|ศึกยัง|ทัพ.{0,6}(ยัง|กำลัง)|ระหว่างสงคราม)/, MIP = /(มิป|จิ้งจอก)/;
const contEnd = [], contMip = [], contKier = [];
for (const en of ENDINGS) { G = gEnd(en); const Mi = newMind(2); for (const x of localsAt(G)) for (const t of x.ls) if (WAR_ON.test(t) && Mi.gateOk(t) && !(SC.reactFor(G, x.cast ? null : x.name, x.cast ? x.id : null).includes(t) || SC.newsFor(G, x.town, x.name).includes(t))) contEnd.push({ en, name: x.name, id: x.id, t, at: where(t) }); for (const id of pplIds) for (const t of Object.values(P[id].lines || {}).flat()) if (WAR_ON.test(t) && Mi.gateOk(t)) contEnd.push({ en, name: P[id].name, id, t, at: where(t) }) }
{ G = gAt('release', { mipRan: true }); const Mi = newMind(2); for (const id of pplIds) for (const t of Object.values(P[id].lines || {}).flat()) if (MIP.test(t) && Mi.gateOk(t)) contMip.push({ id, name: P[id].name, t, at: where(t) }) }
if (P.kier && (!ONLY || ONLY === 'kier')) for (const t of [...Object.values(P.kier.lines || {}).flat(), ...arr(P.kier.about)]) contKier.push({ t, at: where(t) });
const dedupe = (a, key) => { const s = new Set(); return a.filter(x => { const k = key(x); if (s.has(k)) return false; s.add(k); return true }) };
const contEndU = dedupe(contEnd, x => x.id + '|' + x.t).map(x => ({ ...x, ens: contEnd.filter(y => y.id === x.id && y.t === x.t).map(y => y.en) }));

/* ---------- C · Layer card ---------- */
const nameOf = id => P[id]?.name || townIds.get(id)?.name || (id === 'sib' ? 'น้อง/พี่ (sib)' : id);
const allText = []; for (const [id, p] of Object.entries(P)) for (const t of Object.values(p.lines || {}).flat()) allText.push([id, t]); for (const [town, list] of Object.entries(ST.LOCALS)) for (const [name, , ls] of list) for (const t of arr(ls)) allText.push([ST.localId?.(town, name) || town + '.' + name, t]);
for (const s of L.SCENES || []) for (const [w, t] of s.lines) allText.push([w, t]);
const scenesWho = {}; { const files = ['story-data.js', 'endings.js', 'battle-talk.js', 'set-pieces.js', 'milestone-scenes.js', 'story-quests.js', 'main-quests.js']; const AL = { mom: 'mother', elder: 'oren', guard: 'dork', grev: 'graven' }; for (const f of files) for (const ln of srcOf(f)) for (const m of ln.matchAll(/who *: *'(\w+)'/g)) { const k = AL[m[1]] || m[1]; scenesWho[k] = (scenesWho[k] || 0) + 1 } }
function layerCard(id) {
  const p = P[id], tw = townIds.get(id), isCast = SC.CAST.some(c => c.id === id), c = { id, name: nameOf(id) };
  if (p) {
    c.kind = p.visit || p.from ? 'ผู้มาเยือน' : 'ชาวเฟิร์นเวล';
    c.L0 = `voice ${p.voice} · บทตามช่วงเวลา ${Object.entries(p.lines || {}).map(([k, v]) => k + ' ' + arr(v).length).join(' / ')} · about ${arr(p.about).length} · story ไม่แสดงในเกม (js/place-services.js:203)`;
    const pk = Object.keys(L.PERSONAL?.[id] || {}), bs = arr(L.BEATS?.[id]), cr = CR.EVENTS.filter(e => e.who === id).map(e => e.id);
    c.L1 = [pk.length ? 'PERSONAL ' + pk.join(', ') : '', bs.length ? 'BEATS ' + bs.length + ' (' + bs.filter(b => b.status === 'approved').length + ' อนุมัติ)' : '', L.WANTS?.[id] ? 'WANTS' : '', cr.length ? 'ทางแยก ' + cr.join(', ') + ' (ผลไม่ถึงบทหมู่บ้าน)' : '', scenesWho[id] ? 'คัทซีน ' + scenesWho[id] + ' บรรทัด' : ''].filter(Boolean).join(' · ') || 'ว่าง';
    c.L2 = [L.PATIENT?.[id] ? 'PATIENT (การระบาด ' + Object.keys(L.PATIENT[id]).join('/') + ')' : '', (L.WORK_BLOCK || []).some(b => b.who === id) ? 'WORK_BLOCK' : '', 'แม่แบบ voice: VOICE_NEWS.' + p.voice + ' · WAR_TALK · INF_TALK (ใช้ร่วมกัน)'].filter(Boolean).join(' · ');
    c.L3 = [(L.WORKERS?.[id] || []).length ? 'งาน ' + L.WORKERS[id].join('/') : '', p.recruit ? 'รับเข้าทีมได้' : '', 'ความจำ MEMORY/BOND (แม่แบบร่วม)'].filter(Boolean).join(' · ');
    const sc = (L.SCENES || []).filter(s => s.who.includes(id)), partners = [...new Set(sc.flatMap(s => s.who).filter(x => x !== id))], fx = sc.filter(s => s.effect?.rel).length, said = allText.filter(([w, t]) => w !== id && t.includes(p.name)).length;
    c.L4 = [sc.length ? 'SCENES ' + sc.length + ' กับ ' + partners.map(nameOf).join(', ') + (fx ? ' · ผลต่อความสัมพันธ์ ' + fx : '') : '', said ? 'คนอื่นพูดถึง ' + said + ' บรรทัด' : '', 'PAIR (แม่แบบร่วม)'].filter(Boolean).join(' · ');
    if (!sc.length && !said) c.L4 = 'ว่าง (มีแค่ PAIR แม่แบบร่วม)';
  } else if (tw) {
    c.kind = isCast ? 'ตัวละครเนื้อเรื่อง' : 'คนเมือง ' + tw.town; const L0 = L.LOCAL_L0?.[id];
    c.L0 = L0 ? 'voice ' + L0.voice + ' (LOCAL_L0)' : 'ไม่มี LOCAL_L0 → voice warm'; const rows = localRows[id] || {};
    const rc = SC.REACT.filter(r => r.id === id || r.n === tw.name), nw = Object.values(SC.NEWS?.[tw.town]?.[tw.name] ? [SC.NEWS[tw.town][tw.name]] : []).flat();
    c.L1 = [rc.length ? 'REACT ' + rc.length + ' (ตอนจบ ' + rc.filter(r => r.post).length + ')' : '', nw.length ? 'NEWS ' + nw.length : '', isCast ? 'บทตามช่วงเรื่องใน CAST' : '', CR.EVENTS.some(e => e.who === id) ? 'ทางแยก ' + CR.EVENTS.filter(e => e.who === id).map(e => e.id).join(', ') : '', scenesWho[id] ? 'คัทซีน ' + scenesWho[id] : ''].filter(Boolean).join(' · ') || 'ว่าง';
    const ex = (SC.EXTRA[tw.town]?.[tw.name] || []); c.L2 = ex.length ? 'EXTRA ' + ex.length + ' (ตามสงคราม/การระบาด/หมุด)' : isCast ? 'บท CAST เปลี่ยนตามสงคราม/หมุด' : 'ว่าง';
    c.L3 = 'ว่าง (talkLocal จำแค่ว่าคุยกับผู้เล่น)'; const said = allText.filter(([w, t]) => w !== id && t.includes(tw.name.replace(/^(ป้า|ลุง|จ่า|ผู้กอง|ผู้ใหญ่บ้าน|นาย|หมอหญิง|เซอร์|พี่น้อง)/, ''))).length; c.L4 = said ? 'คนอื่นพูดถึง ' + said + ' บรรทัด' : 'ว่าง';
    c.stages = Object.keys(rows).length;
  } else if (id === 'sib') { c.kind = 'เพื่อนร่วมทาง (พี่น้อง)'; c.L0 = 'PartyTalk sibSister ' + sayS.length + ' / sibBrother ' + sayB.length + ' หัวข้อ'; c.L1 = 'BEATS ' + arr(L.BEATS?.sib).length + ' · คัทซีน ' + (scenesWho.sib || 0); c.L2 = 'ว่าง (PartyTalk ไม่อ่านสงคราม)'; c.L3 = 'PartyTalk ตามเหตุการณ์เดินทาง'; c.L4 = 'คัทซีนกับตัวเอก' }
  return c;
}
const cardIds = [...pplIds, ...(!ONLY || ONLY === 'sib' ? ['sib'] : []), ...[...townIds.keys()].filter(x => !ONLY || x === ONLY)];
const cards = cardIds.map(layerCard);

/* ---------- beats: does each one really play once its condition is met? (draft switch on, every other beat of the person already said) ---------- */
const stageForWar = w => STAGES.find(s => s !== 'end' && (M.STAGES.find(x => x.id === s).war || 0) >= w) || 'mine';
const beatRows = [];
for (const [id, bs] of Object.entries(L.BEATS || {})) {
  if (ONLY && id !== ONLY) continue;
  for (const b of arr(bs)) {
    const w = b.when || {}; G = w.stage ? gAt(w.stage) : w.war != null ? gAt(stageForWar(w.war)) : gAt('free'); T = 400;
    const Mi = mindCreate({ lines: L, people: P, storage: mem(), rng: seeded(5), clock: () => T, heroName: () => 'เอรา', draftBeats: true }), n = Mi.npc(id), m = Mi.load();
    n.met = 1; n.talks = Math.max(5, w.talks || 0); n.aff = Math.max(0, w.aff || 0); n.lastTalk = T; n.flags.beats = {}; for (const o of arr(bs)) if (o.id !== b.id) n.flags.beats[o.id] = 1;
    for (const [k, c] of Object.entries(w.count || {})) m.counts[k] = c;
    for (const [k, c] of Object.entries(w.did || {})) for (let i = 0; i < c; i++) Mi.note(id, k);
    for (const [k, c] of Object.entries(w.hero || {})) for (let i = 0; i < c; i++) Mi.bond(id, 'hero', k);
    if (L.WANTS?.[id]) m.wants[id] = w.want ? { at: 0, base: 0, done: 1 } : { at: 0, base: 1e9 };
    Mi.save(); let got;
    if (P[id]) { const o = Mi.talk(id, { period: 'day' }); got = o.kind === 'beat' && o.beat === b.id ? 'เล่น' : 'ไม่เล่น (ได้ ' + o.kind + ')' }
    else { const t = Mi.beatFor(id); got = t ? 'เล่น' : 'ไม่เล่น' }
    beatRows.push({ id, b: b.id, status: b.status, when: JSON.stringify(w), got, gate: Mi.gateOk(Mi.sayOf(b)) });
  }
}
/* cut-scenes that have a line of this person (js/story-data.js SCENES) */
const sceneIds = {}; try { J('story-data.js'); const AL = { mom: 'mother', elder: 'oren', guard: 'dork', grev: 'graven' }; for (const [k, sc] of Object.entries(globalThis.STORY_DATA?.SCENES || {})) for (const l of (Array.isArray(sc) ? sc : sc.lines || [])) { const w = AL[l.who] || l.who; if (w) (sceneIds[w] ||= new Set()).add(k) } } catch (e) { stageErr.push('story-data: ' + e.message) }

/* ---------- tier-1 key moments (A1 + story cast with a crossroad / quest step of their own · quest steps themselves: tools/audit-quests.cjs) ---------- */
const a1 = T1.filter(id => !ONLY || id === ONLY).map(id => {
  const rows = [];
  for (const r of beatRows.filter(r => r.id === id)) rows.push({ m: 'beat ' + r.b + ' ' + r.when, g: r.status === 'approved' ? (r.got === 'เล่น' ? 'A' : '✗') : 'ร่าง', why: (r.status === 'approved' ? 'อนุมัติแล้ว' : 'ร่าง — ไม่เล่นจนกว่าผู้สร้างอนุมัติ') + ' · ทดสอบ: ' + r.got });
  if (sceneIds[id]?.size) rows.push({ m: 'คัทซีน (js/story-data.js)', g: 'A', why: [...sceneIds[id]].join(', ') });
  if (P[id]) {
    for (const c of cells.filter(c => c.id === id && c.axis === 'event')) { const own = Object.keys(L.PERSONAL?.[id] || {}).some(k => c.key.startsWith(k.split('@')[0] + (k.includes('@') ? '@' + k.split('@')[1] : '')) && (k.includes('@') || !/@/.test(c.key.split(' ')[0]))); if (own || /^(story:ending|story:mipRan)/.test(c.key)) rows.push({ m: c.key, g: c.g, why: c.why }) }
    for (const c of cells.filter(c => c.id === id && c.axis === 'want')) rows.push({ m: c.key, g: c.g, why: c.why });
    for (const r of crossRows.filter(r => r.e.who === id)) rows.push({ m: 'ทางแยก ' + r.e.id + ' → ' + r.label, g: r.whoGrade, why: r.whoWhy });
  } else if (id === 'sib') { rows.push({ m: 'PartyTalk พี่ชาย/พี่สาว ครบคู่', g: leadParity.partyTalk.onlySister.length || leadParity.partyTalk.onlyBrother.length ? '✗' : 'A', why: sayS.length + '/' + sayB.length + ' หัวข้อ' }); for (const b of leadParity.beats) rows.push({ m: 'BEATS ' + b.id, g: b.sister && b.brother ? 'A' : '✗', why: (b.sister ? 'sister' : '') + ' ' + (b.brother ? 'brother' : '') }) }
  else { for (const [pt, x] of Object.entries(localGrades[id] || {})) rows.push({ m: pt.startsWith('end:') ? 'ตอนจบ ' + pt.slice(4) : 'ช่วง ' + pt, g: x.g, why: x.why }); for (const r of crossRows.filter(r => r.e.who === id)) rows.push({ m: 'ทางแยก ' + r.e.id + ' → ' + r.label, g: r.whoGrade, why: r.whoWhy }) }
  return { id, name: nameOf(id), rows, a1: A1.includes(id) };
});

/* ---------- summary + report ---------- */
const cnt = a => a.reduce((o, c) => (o[c.g] = (o[c.g] || 0) + 1, o), {});
const byPerson = {}; for (const c of cells) (byPerson[c.id] ||= []).push(c);
const xs = cells.filter(c => c.g === '✗'), xsLocal = Object.entries(localGrades).flatMap(([id, o]) => Object.entries(o).filter(([, x]) => x.g === '✗').map(([pt, x]) => ({ id, name: nameOf(id), pt, ...x })));
const byTier = {}; for (const t of [1, 2, 3]) { const inT = id => tierOf(id) === t, k = a1.filter(a => inT(a.id)).flatMap(a => a.rows).filter(r => ['A', 'B', 'C', '✗'].includes(r.g)); byTier[t] = { people: cardIds.filter(inT).length, cells: cnt(cells.filter(c => inT(c.id))), town: cnt(Object.entries(localGrades).filter(([id]) => inT(id)).flatMap(([, o]) => Object.values(o))), crossWho: cnt(crossRows.filter(r => r.e.who && inT(r.e.who)).map(r => ({ g: r.whoGrade }))), key: t === 1 ? cnt(k) : null } }
const sum = { people: pplIds.length, cells: cells.length, grades: cnt(cells), x: xs.length, axes: Object.fromEntries([...new Set(cells.map(c => c.axis))].map(a => [a, cnt(cells.filter(c => c.axis === a))])), town: townIds.size, townCells: Object.values(localGrades).reduce((a, o) => a + Object.keys(o).length, 0), townGrades: cnt(Object.values(localGrades).flatMap(o => Object.values(o))), townX: xsLocal.length, crossEvents: new Set(crossRows.map(r => r.e.id)).size, crossOutcomes: crossRows.length, crossWho: cnt(crossRows.map(r => ({ g: r.whoGrade }))), crossErr: crossErr.length, reactBad: reactBad.length, deadOwn: deadOwn.length, patientBlocked: patientBlocked.length, contEnd: contEndU.length, contMip: contMip.length, beats: beatRows.length, beatsNotPlaying: beatRows.filter(r => r.got !== 'เล่น').length, periodNotes: periodNotes.length, byTier, stageErr: stageErr.length, gateTests: gateTests.map(([f, r]) => f + ' ' + (r.ok ? 'ผ่าน' : 'ไม่ผ่าน')) };

let o = `# รายงานตรวจบทตามสถานการณ์ NPC (Master Audit ข้อ 1ข ภาค C–F)\n\nสร้างอัตโนมัติ \`node tools/audit-npc-situations.cjs --write\` · **รายงานอย่างเดียว ไม่แก้บทใด** · หลัก (\`docs/NPC-DIALOGUE-LAYERS-TH.md\` §1 ข้อ 2): ไม่ต้องเขียนบทครบทุกกรณี แต่ทุกช่องต้องได้คำตอบที่ถูกบริบท · ตัวเลขเป้า §7.4 ยังไม่ได้ตัดสิน → รายงานเกรดดิบ\n\n`;
o += `**เกรด:** A บทเขียนมือของคนนี้ที่ตรงสถานการณ์ · B แม่แบบที่เติมข้อมูลของสถานการณ์ · C คุยเล่นที่ไม่แตะสถานการณ์ · ✗ "…" / ช่องว่างไม่ถูกเติม / พูดถึงตัวเองเป็นบุคคลที่สาม / บทของสถานการณ์อื่น / ขัดสถานะเรื่อง\n\n`;
o += `## สรุป\n- ชาวเฟิร์นเวล+ผู้มาเยือน ${sum.people} คน · ${sum.cells} ช่อง (เรียก \`VillageMind.talk\` จริง) → ${Object.entries(sum.grades).map(([k, v]) => k + ' ' + v).join(' · ')}\n`;
for (const [a, g] of Object.entries(sum.axes)) o += `  - ${a}: ${Object.entries(g).map(([k, v]) => k + ' ' + v).join(' · ')}\n`;
o += `- คนเมือง/ตัวละครเนื้อเรื่อง ${sum.town} คน · ${sum.townCells} ช่อง (ช่วงเรื่อง+ตอนจบ จาก \`StoryCast.locals\` + ตัวกรองความรู้) → ${Object.entries(sum.townGrades).map(([k, v]) => k + ' ' + v).join(' · ')}\n`;
o += `- ทางแยก ${sum.crossEvents} อัน · ${sum.crossOutcomes} ผล (เล่นจริงผ่าน \`Crossroads.begin/settle\`) · ผู้พูดของทางแยกได้บทตามผล: ${Object.entries(sum.crossWho).map(([k, v]) => k + ' ' + v).join(' · ')}${crossErr.length ? ' · ⚠ error ' + crossErr.length : ''} · REACT ชี้ผลที่เกิดไม่ได้ ${sum.reactBad}\n`;
o += `- ตัวกรองความรู้: ${sum.gateTests.join(' · ') || '—'} · บทของตัวเองที่ไม่มีช่วงไหนพูดได้ ${sum.deadOwn} · บท PATIENT ถูกบล็อกในช่วงของมัน ${sum.patientBlocked} · ผู้สมัครความต่อเนื่อง: หลังจบยังพูดเรื่องสงคราม ${sum.contEnd} · พูดถึงมิปหลังหนี ${sum.contMip}${stageErr.length ? ' · ⚠ stage error ' + stageErr.length : ''}\n`;
const gtxt = c => c ? Object.entries(c).map(([k, v]) => k + ' ' + v).join(' · ') || '—' : '—';
o += `\n### แยกตามระดับตัวละคร ([ข้อเสนอ] \`tools/lib/npc-tier.cjs\` · ประตูของแต่ละระดับ: skill npc-authoring §2ง · รอผู้ใช้ยืนยัน USER-TODO ⑧)\n| ระดับ | คน | ช่องชาวเฟิร์นเวล (D1) | ช่องคนเมือง (D5) | ผู้พูดทางแยก (E1) | จังหวะสำคัญ (ต้องได้ A) |\n|---|---|---|---|---|---|\n${[1, 2, 3].map(t => `| ${TIER.TIER_LABEL[t]} | ${byTier[t].people} | ${gtxt(byTier[t].cells)} | ${gtxt(byTier[t].town)} | ${gtxt(byTier[t].crossWho)} | ${t === 1 ? gtxt(byTier[t].key) : 'ไม่บังคับ'} |`).join('\n')}\n- ระดับ 3 (ตัวประกอบไม่มีชื่อ) ไม่มีช่องในเครื่องมือนี้ → ตรวจใน \`tools/audit-crossroads.cjs\` (ผู้พูด \`cast:\`) และ \`tools/audit-town.cjs\` (คนขาย)\n- **เสนอเลื่อนเป็นระดับ 1** (ผู้ใช้ตัดสิน): ${TIER.promote.map(x => x.name + ' (\`' + x.id + '\` · ' + x.own.join(', ') + ')').join(' · ') || '—'}\n`;
o += `\n# C · การ์ด Layer รายคน\n| คน | ระดับ | ชนิด | L0 ตัวตน | L1 เส้นเรื่อง | L2 เมือง | L3 สิ่งที่ทำ | L4 ความสัมพันธ์ |\n|---|---|---|---|---|---|---|---|\n`;
for (const c of cards) o += `| ${c.name} (\`${c.id}\`) | ${tierOf(c.id)} | ${c.kind || ''} | ${md(c.L0, 140)} | ${md(c.L1, 160)} | ${md(c.L2, 120)} | ${md(c.L3, 100)} | ${md(c.L4, 120)} |\n`;
o += `\n# D · ตารางสถานการณ์\n## D1 ชาวเฟิร์นเวล/ผู้มาเยือน — เกรดรายคน (จำนวนช่อง)\n| คน | ระดับ | A | B | C | ✗ | เหตุการณ์: A/B/C/✗ | ช่วงเรื่อง | ตอนจบ | สนิท | เวลา | คำขอ |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n`;
const gs = a => { const c = cnt(a); return ['A', 'B', 'C', '✗'].map(k => c[k] || 0).join('/') };
for (const id of pplIds) { const a = byPerson[id] || [], c = cnt(a), ax = x => a.filter(y => y.axis === x); o += `| ${nameOf(id)} (\`${id}\`) | ${tierOf(id)} | ${c.A || 0} | ${c.B || 0} | ${c.C || 0} | ${c['✗'] || 0} | ${gs(ax('event'))} | ${ax('stage').map(x => x.g).join('')} | ${ax('ending').map(x => x.g).join('')} | ${ax('aff').map(x => x.g).join('')} | ${ax('period').map(x => x.g).join('')} | ${ax('want').map(x => x.g).join('') || '—'} |\n` }
o += `\nช่วงเรื่อง = free · signs · wake · release · chase · mine · climax (คุยเล่น 6 ครั้ง) · ตอนจบ = third · light · shadow · aldren · เวลา = เช้า · กลางวัน · เย็น · กลางคืน · คำขอ = ขอ · รอ · ทำให้แล้ว · หลังเสร็จ\n`;
o += `\n## D2 ช่อง ✗ ทั้งหมด (${xs.length}) — ต้องอ่านยืนยัน\n`; if (!xs.length) o += '✅ ไม่พบ\n';
for (const c of xs.slice(0, 150)) o += `- ${nameOf(c.id)} (\`${c.id}\`) · ${c.key} · ${c.why} · ได้ยิน: “${md(c.heard.find(t => t && t !== '…') || c.heard[0], 90)}”\n`;
if (xs.length > 150) o += `… และอีก ${xs.length - 150}\n`;
const evC = cells.filter(c => c.axis === 'event' && c.g === 'C'), evCby = {}; for (const c of evC) (evCby[c.key.split(' · ')[0]] ||= new Set()).add(c.id);
o += `\n## D3 เหตุการณ์ที่ได้แค่ C (ไม่มีใครพูดถึงเหตุการณ์ในการคุย 3 ครั้งแรก) — ${evC.length} ช่อง\n| เหตุการณ์ | จำนวนคน |\n|---|---|\n`;
for (const [k, s] of Object.entries(evCby).sort((a, b) => b[1].size - a[1].size)) o += `| ${k} | ${s.size}${s.size <= 6 ? ' (' + [...s].map(nameOf).join(', ') + ')' : ''} |\n`;
o += `\n## D4 เวลาที่เจอตัวได้ (ทุกช่วงใน \`sched\` รวมในบ้าน — \`js/interior.js:168\`) เทียบบทตามช่วงเวลา (${periodNotes.length} คน) — \`js/world-state.js:101\`: เช้า 5–11 · กลางวัน 11–17 · เย็น 17–21 · กลางคืน\n| คน | เจอได้ช่วง | มีบทช่วง | ไม่มีบท → ใช้บทกลางวัน | มีบทแต่ไม่เคยอยู่ให้เจอ |\n|---|---|---|---|---|\n`;
for (const x of periodNotes) o += `| ${x.name} (\`${x.id}\`) | ${x.met.join(', ')} | ${x.own.join(', ')} | ${x.miss.join(', ') || '—'} | ${x.dead.join(', ') || '—'} |\n`;
o += `\n## D5 คนเมือง/ตัวละครเนื้อเรื่อง × ช่วงเรื่อง/ตอนจบ (A = มีบทเฉพาะช่วงนี้ · C = บทเดิม · ✗ = ไม่มีบทที่พูดได้ · ตัวเลข = บทที่พูดได้)\n| คน | ${[...STAGES.filter(s => s !== 'end'), ...ENDINGS.map(e => 'จบ ' + e)].join(' | ')} |\n|---|${[...STAGES.filter(s => s !== 'end'), ...ENDINGS].map(() => '---').join('|')}|\n`;
for (const [id, gr] of Object.entries(localGrades)) o += `| ${nameOf(id)} (\`${id}\` · ระดับ ${tierOf(id)}) | ${[...STAGES.filter(s => s !== 'end'), ...ENDINGS.map(e => 'end:' + e)].map(pt => gr[pt] ? gr[pt].g + gr[pt].n + (gr[pt].blocked ? '⛔' + gr[pt].blocked : '') : '—').join(' | ')} |\n`;
o += `⛔N = บทที่ถูกตัวกรองความรู้บล็อก ณ ช่วงนั้น\n`;
if (xsLocal.length) { o += `\n### ช่อง ✗ ของคนเมือง (${xsLocal.length})\n`; for (const x of xsLocal) o += `- ${x.name} (\`${x.id}\`) · ${x.pt} · ${x.why}\n` }
o += `\n# E · ทางเลือกและตอนจบ\n## E1 ทางแยก × ทุกผล\nผู้พูด: **A** มีบทตามผลนี้ (บทใหม่ใน \`StoryCast.locals\`) · **B** ชาวเฟิร์นเวลได้ยินแค่ \`STORY_REACT.cross.<ฝั่ง>\` (ทุกคนพูดเหมือนกัน) · **C** ไม่มีบทตามผล · **—** ผู้พูดเป็นตัวประกอบไม่มีชื่อ\n\n| ทางแยก | ผล | ธงที่เขียน | ฝั่ง | ผู้พูด | ใครได้บทใหม่ | ระบบอื่นที่อ่านธง |\n|---|---|---|---|---|---|---|\n`;
for (const r of crossRows) o += `| ${r.e.id}${r.e.who ? ' (' + nameOf(r.e.who) + ')' : ''} | ${md(r.label, 50)} | ${md(Object.entries(r.flags).map(([k, v]) => k + '=' + JSON.stringify(v)).join(' '), 80)} | ${r.kind} | ${r.whoGrade} | ${md(r.gained.map(x => x.name + (x.gone ? ' (หายไป)' : ' +' + x.add.length)).join(', ') || '—', 80)} | ${md(Object.entries(r.readers).map(([k, v]) => k + '→' + v.join(',')).join(' · ') || '—', 120)} |\n`;
if (crossErr.length) o += `\n⚠ เล่นไม่ได้: ${crossErr.map(x => md(x, 300)).join(' · ')}\n`;
o += `\n### REACT/NEWS ที่ชี้ไปผลที่เกิดไม่ได้ (${reactBad.length})\n${reactBad.length ? reactBad.map(x => `- ${x.at} · ${x.why}`).join('\n') : '✅ ไม่พบ'}\n`;
const noFollow = crossRows.filter(r => r.e.who && r.whoGrade !== 'A'), nf = {}; for (const r of noFollow) (nf[r.e.id] ||= { who: r.e.who, n: 0, all: crossRows.filter(x => x.e.id === r.e.id).length }).n++;
o += `\n### ทางแยกที่ผู้พูดมีชื่อแต่ไม่มีบทตามผล (${Object.keys(nf).length} อัน)\n| ทางแยก | ผู้พูด | ผลที่ไม่มีบทตาม / ทั้งหมด |\n|---|---|---|\n`;
for (const [k, v] of Object.entries(nf)) o += `| ${k} | ${nameOf(v.who)} (\`${v.who}\`)${P[v.who] ? ' · ชาวเฟิร์นเวล' : ''} | ${v.n}/${v.all} |\n`;
o += `\n## E2 ตอนจบ 4 แบบ\n| ตอนจบ | คนเมือง/ตัวละครที่มีบทของตัวเองสำหรับตอนจบนี้ | ชาวเฟิร์นเวล (แม่แบบร่วม STORY_REACT.ending + WAR_TALK.after) |\n|---|---|---|\n`;
for (const r of endRows) o += `| ${r.en} | ${r.own.length}/${r.town}: ${md(r.own.join(', '), 200)} | ${r.shared} + ${r.after} บท เหมือนกันทุกคน |\n`;
o += `\n## E3 มิปหนี (\`mipRan\`)\nคนเมืองที่ได้บทใหม่เมื่อธง \`mipRan\` ตั้ง: ${mipReact.length ? mipReact.map(x => x.name + ' +' + x.add.length).join(', ') : 'ไม่มี'} · ชาวเฟิร์นเวล: \`STORY_REACT.mipRan\` ${arr(L.STORY_REACT?.mipRan).length} บท (เหมือนกันทุกคน)\n`;
o += `\n## E4 พี่ชาย/พี่สาว (\`lead\`)\n- PartyTalk: sibSister ${leadParity.partyTalk.sister} หัวข้อ · sibBrother ${leadParity.partyTalk.brother} หัวข้อ · มีฝั่งเดียว: ${[...leadParity.partyTalk.onlySister, ...leadParity.partyTalk.onlyBrother].join(', ') || 'ไม่มี'} · จำนวนบทไม่เท่ากัน: ${leadParity.partyTalk.uneven.join(', ') || 'ไม่มี'}\n- BEATS.sib: ${leadParity.beats.map(b => b.id + (b.sister && b.brother ? ' ✅' : ' ⚠ ขาด' + (b.sister ? ' brother' : ' sister'))).join(' · ') || 'ไม่มี'}\n- คัทซีนที่แยกตามผู้นำ (\`lead:\`): sister ${leadParity.sceneLead.sister} · brother ${leadParity.sceneLead.brother}\n- ทางแยก: \`Crossroads.voices\` มีคำพูดทั้ง sibSister/sibBrother (\`js/crossroads.js\` SAYS)\n`;
o += `\n# F · เส้นเรื่อง\n## F1 ตัวกรองความรู้\n${gateTests.map(([f, r]) => `- \`node ${f}\` → ${r.ok ? '✅' : '⚠'} ${md(r.tail, 200)}`).join('\n') || '—'}\n`;
o += `\n## F2 บทของตัวเองที่ไม่มีช่วงเรื่องไหนพูดได้ (${deadOwn.length}) — ถูกตัวกรองบล็อกทุกช่วง\n${deadOwn.length ? deadOwn.map(x => `- ${x.name} (\`${x.id}\`) · ${x.at} · “${md(x.t, 90)}”`).join('\n') : '✅ ไม่พบ'}\n`;
o += `\n## F3 บท PATIENT ที่ถูกบล็อกในช่วงการระบาดของมัน (${patientBlocked.length})\n${patientBlocked.length ? patientBlocked.map(x => `- ${x.id} ระดับ ${x.k} · ช่วง ${x.s} · ${x.at} · “${md(x.t, 80)}”`).join('\n') : '✅ ไม่พบ'}\n`;
o += `\n## F4 ชาวเฟิร์นเวล × ช่วงเรื่อง — บทประจำตัว (lines + about) ที่พูดได้หลังตัวกรอง\n| คน | ${STAGES.join(' | ')} |\n|---|${STAGES.map(() => '---').join('|')}|\n`;
for (const id of pplIds) o += `| ${nameOf(id)} | ${STAGES.map(s => stageOwn[id][s]).join(' | ')} |\n`;
o += `\n## F5 ผู้สมัครความต่อเนื่อง (คำค้น — ต้องอ่าน)\n### หลังจบเรื่องยังพูดเหมือนสงครามยังอยู่ (${contEndU.length})\n${contEndU.length ? contEndU.map(x => `- ${x.name} (\`${x.id}\`) · ตอนจบ ${x.ens.join('/')} · ${x.at} · “${md(x.t, 100)}”`).join('\n') : '✅ ไม่พบ'}\n`;
o += `\n### ชาวเฟิร์นเวลพูดถึงมิป/จิ้งจอกได้หลังมิปหนี (${contMip.length})\n${contMip.length ? contMip.map(x => `- ${x.name} · ${x.at} · “${md(x.t, 100)}”`).join('\n') : '✅ ไม่พบ'}\n`;
o += `\n### เคียร์หลังบาดเจ็บ (\`village.story.kierHurt\` — VillageMind ไม่อ่านธงนี้ จึงพูดบทเดิม · ${contKier.length} บท ให้อ่านว่าขัดไหม)\n${contKier.map(x => `- ${x.at} · “${md(x.t, 100)}”`).join('\n')}\n`;
const bNo = beatRows.filter(r => r.got !== 'เล่น');
o += `\n## F6 beat ทุกอัน — ตั้งเงื่อนไขของมันแล้วคุย เล่นจริงไหม (${beatRows.length} อัน · อนุมัติ ${beatRows.filter(r => r.status === 'approved').length} · ร่าง ${beatRows.filter(r => r.status !== 'approved').length} · ไม่เล่น ${bNo.length})\n${bNo.length ? bNo.map(r => `- ⚠ ${nameOf(r.id)} ${r.b} (${r.status}) เงื่อนไข ${r.when} → ${r.got}${r.gate ? '' : ' · ข้อความถูกตัวกรองความรู้บล็อกที่ช่วงนั้น'}`).join('\n') : '✅ ทุกอันเล่นเมื่อถึงเงื่อนไข'}\n`;
o += `\n# ระดับ 1 · จังหวะสำคัญ (ต้องได้ A) — A1 (\`docs/NPC-DIALOGUE-LAYERS-TH.md\` §3) + ตัวละครเนื้อเรื่องที่มีทางแยก/เควสของตัวเอง [ข้อเสนอ]\n`;
for (const a of a1) { o += `\n### ${a.name} (\`${a.id}\` · ${a.a1 ? 'A1' : TIER.tierOf(a.id).why}) — A ${a.rows.filter(r => r.g === 'A').length}/${a.rows.length}\n| จังหวะ | เกรด | เหตุผล |\n|---|---|---|\n`; for (const r of a.rows) o += `| ${md(r.m, 80)} | ${r.g} | ${md(r.why, 110)} |\n` }
o += `\n## ⏸ ยังไม่ได้ตรวจ / ข้อจำกัดของเครื่องมือ\n- เกรดอัตโนมัติดูแค่ "แหล่งของประโยค" (บทของตัวเอง/แม่แบบ/คุยเล่น) ไม่ได้อ่านเนื้อความว่าตรงบริบทจริงไหม → ช่อง ✗ และ A1 ที่ไม่ได้ A ต้องอ่านยืนยันด้วยตา\n- ช่องเหตุการณ์เริ่มจากช่วง free (สงคราม 1) วันละช่อง ไม่ผสมหลายเหตุการณ์ · ความสนิทวัดแค่ 0 กับ 4 · ไม่ได้จำลองฉากคุยกันในห้อง (\`scene\`) และ \`ask\`/\`bubble\`\n- beat: ปิดไว้ทุกช่อง (ทดสอบแยกด้วย tools/test-village-mind.cjs) · บทในคัทซีนไม่ได้เกรดรายสถานการณ์ (นับใน audit-npc-lines)\n- ผู้สมัครความต่อเนื่องใช้คำค้น อาจพลาด/เกิน\n`;

if (ONLY) {
  const c = cards[0], mine = cells.filter(x => x.id === ONLY);
  const tr = TIER.tierOf(ONLY); console.log(`== ${nameOf(ONLY)} (${ONLY}) · ${tr.label} [ข้อเสนอ] ==\nระดับ: ${tr.why} · ประตูที่ต้องผ่าน: ${TIER.GATES[tr.tier]}${TIER.promote.some(x => x.id === ONLY) ? ' · ⚑ เสนอเลื่อนเป็นระดับ 1 (ผู้ใช้ตัดสิน)' : ''}`); if (c) console.log(`L0 ${c.L0}\nL1 ${c.L1}\nL2 ${c.L2}\nL3 ${c.L3}\nL4 ${c.L4}`);
  if (mine.length) { console.log('\nD เกรด', JSON.stringify(cnt(mine))); for (const x of mine) console.log(` ${x.g} ${x.axis} · ${x.key} · ${x.why}${x.g === "C" || x.g === "✗" ? " · " + x.tags.join(" | ") : ""}`) }
  if (localGrades[ONLY]) console.log('\nD ช่วงเรื่อง', Object.entries(localGrades[ONLY]).map(([k, v]) => k + ':' + v.g + v.n + (v.blocked ? '⛔' + v.blocked : '')).join(' '));
  for (const r of crossRows) console.log(` E ${r.e.id} → ${r.label} · ${r.whoGrade} · ${r.whoWhy}`);
  for (const a of a1) for (const r of a.rows) console.log(` ระดับ1 ${r.g} ${r.m} · ${r.why}`);
  for (const r of beatRows) console.log(` F beat ${r.b} (${r.status}) ${r.when} → ${r.got}`);
  for (const x of deadOwn) console.log(' F ไม่มีช่วงไหนพูดได้: ' + x.at + ' ' + x.t);
  for (const x of contEndU.filter(x => x.id === ONLY)) console.log(' F หลังจบ ' + x.at + ' ' + x.t);
  if (periodNotes.find(x => x.id === ONLY)) console.log(' D เวลา', JSON.stringify(periodNotes.find(x => x.id === ONLY)));
} else console.log(JSON.stringify(sum, null, 1));
if (argv.includes('--write') && !ONLY) { fs.mkdirSync(path.join(ROOT, 'docs', 'audit'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'docs', 'audit', 'NPC-SITUATIONS-AUDIT-TH.md'), o); console.log('written docs/audit/NPC-SITUATIONS-AUDIT-TH.md') }
/* --check / --write-baseline (TODO HANDOFF H5 · tools/lib/audit-baseline.cjs): ✗ = situation / town cells graded ✗ · crossroad errors · REACT/NEWS pointing at a missing outcome · a gate test failing
   ⚠ = own lines that can never be spoken · patient lines blocked · continuity candidates · beats that do not play */
const BL = (() => { try { return require('./lib/audit-baseline.cjs') } catch (e) { return null } })();
if (BL && !ONLY) { const k = t => norm(t).slice(0, 32), FX = [];
  for (const c of xs) FX.push({ key: 'D:' + c.id + ':' + c.axis + ':' + k(c.key), sev: '✗', text: c.id + ' ' + c.key + ' ' + c.why });
  for (const x of xsLocal) FX.push({ key: 'Dt:' + x.id + ':' + x.pt, sev: '✗', text: x.name + ' ' + x.pt + ' ' + x.why });
  for (const x of crossErr) FX.push({ key: 'E:err:' + k(x), sev: '✗', text: x });
  for (const x of reactBad) FX.push({ key: 'E:react:' + k(x.why), sev: '✗', text: x.why });
  for (const [f, r] of gateTests) if (!r.ok) FX.push({ key: 'F:test:' + f, sev: '✗', text: f + ' ไม่ผ่าน' });
  for (const x of deadOwn) FX.push({ key: 'F:dead:' + x.id + ':' + k(x.t), sev: '⚠', text: x.name + ' ' + x.t });
  for (const x of patientBlocked) FX.push({ key: 'F:patient:' + x.id + ':' + x.k + ':' + x.s + ':' + k(x.t), sev: '⚠', text: x.id + ' ' + x.t });
  for (const x of contEndU) FX.push({ key: 'F:end:' + x.id + ':' + k(x.t), sev: '⚠', text: x.id + ' ' + x.t });
  for (const x of contMip) FX.push({ key: 'F:mip:' + x.id + ':' + k(x.t), sev: '⚠', text: x.name + ' ' + x.t });
  for (const r of beatRows.filter(r => r.got !== 'เล่น')) FX.push({ key: 'C:beat:' + r.id + ':' + r.b, sev: '⚠', text: r.id + ' ' + r.b + ' ' + r.got });
  BL.run('audit-npc-situations', FX, argv) }
