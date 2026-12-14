/* v98.1469 · WE5 (docs/TODO.md §10) · node tools/world-event-candidates.cjs [--write]
   For each request in data/world-event-requests.json: who ALREADY in the game could fill each role (role words · town · story window),
   what blocks them (drafted · already the face of a crossroad in that town and window · arrives too late), before anyone proposes a new person.
   Report classes: ok (a free candidate) · incomplete (candidates, but each has a conflict) · missing (no one with that role) · blocked-by-lore (request lore: pending).
   Reads the game's own data (not the registry copy) · writes docs/audit/WORLD-EVENT-CANDIDATES-TH.md with --write. Proposals only: nothing here is canon or code. */
'use strict';
global.window = global; const fs = require('fs'), path = require('path'), J = p => path.join(__dirname, '..', p);
for (const f of ['village-life', 'story-cast', 'settlements', 'main-story', 'crossroads']) require(J('js/' + f + '.js'));
const VL = global.VillageLife, SC = global.StoryCast, SE = global.Settlements, MS = global.MainStory, CR = global.Crossroads;
const STAGES = (MS.STAGES || []).map(s => s.id), idx = s => s ? STAGES.indexOf(s) : -1;
const REQ = JSON.parse(fs.readFileSync(J('data/world-event-requests.json'), 'utf8'));

/* everyone with a role: Fernvale villagers · story cast · town locals */
const people = [];
for (const [id, p] of Object.entries(VL.P || {})) people.push({ id, name: p.name, role: (p.role || p.job || '') + '', towns: ['fernvale'], from: null, src: 'VillageLife.P.' + id, drafted: (VL.DRAFT || []).includes(id) });
for (const c of SC.CAST || []) people.push({ id: c.id, name: c.n, role: c.r || '', towns: [c.town].filter(Boolean), from: c.from || null, src: 'StoryCast.CAST ' + c.id });
for (const [town, list] of Object.entries(SE.LOCALS || {})) for (const l of list || []) { const [n, r] = l; if (!people.some(p => p.name === n)) people.push({ id: 'local:' + town + ':' + n, name: n, role: r || '', towns: [town], from: null, src: 'Settlements.LOCALS.' + town }) }

/* who is already the face of a crossroad: town × window */
const faceUse = {};
for (const e of CR.EVENTS || []) if (e.who) (faceUse[e.who] ||= []).push({ id: e.id, towns: e.towns || null, from: e.from, until: e.until });
const overlap = (a0, a1, b0, b1) => (idx(a0) < 0 ? 0 : idx(a0)) <= (idx(b1) < 0 ? 99 : idx(b1)) && (idx(b0) < 0 ? 0 : idx(b0)) <= (idx(a1) < 0 ? 99 : idx(a1));

const out = [], sum = { ok: 0, incomplete: 0, missing: 0, 'blocked-by-lore': 0 };
for (const r of REQ.requests || []) {
  const rows = [];
  for (const nd of r.needs || []) {
    const cands = people.map(p => {
      const roleHit = nd.words.some(w => (p.role + ' ' + p.name).includes(w)); if (!roleHit) return null;
      const townHit = !nd.towns || p.towns.some(t => nd.towns.includes(t));
      const why = [];
      if (!townHit) why.push('อยู่ ' + (p.towns.join('/') || '?') + ' ไม่ใช่ ' + nd.towns.join('/'));
      if (p.from && nd.from && idx(p.from) > idx(nd.from)) why.push('มาถึงช่วง ' + p.from + ' ช้ากว่า ' + nd.from);
      if (p.drafted) why.push('ถูกเกณฑ์ (VillageLife.DRAFT)');
      const busy = (faceUse[p.id] || []).filter(u => (!u.towns || !nd.towns || u.towns.some(t => nd.towns.includes(t))) && overlap(u.from, u.until, nd.from, nd.until));
      if (busy.length) why.push('เป็นหน้าทางแยก ' + busy.map(b => b.id).join(', ') + ' ช่วงเดียวกัน');
      return { p, why, score: (townHit ? 2 : 0) + (why.length ? 0 : 3) };
    }).filter(Boolean).sort((a, b) => b.score - a.score);
    const free = cands.filter(c => !c.why.length);
    const cls = r.lore === 'pending' ? 'blocked-by-lore' : free.length ? 'ok' : cands.length ? 'incomplete' : 'missing';
    sum[cls]++; rows.push({ nd, cls, cands });
  }
  out.push({ r, rows });
}

const L = ['# World Event · คนที่มีอยู่แล้วสำหรับเหตุการณ์ใหม่ (WE5)', '', '> สร้างโดย `node tools/world-event-candidates.cjs --write` จาก `data/world-event-requests.json` · เป็นข้อเสนอเท่านั้น ไม่ใช่ canon และยังไม่ผูกโค้ด · "ไม่พบ" แปลว่าไม่พบในข้อมูลที่ตัวนี้อ่าน (VillageLife.P · StoryCast.CAST · Settlements.LOCALS) ไม่ได้แปลว่าไม่มีในเกม', '',
  `สรุป: ok ${sum.ok} · incomplete ${sum.incomplete} · missing ${sum.missing} · blocked-by-lore ${sum['blocked-by-lore']} · คนที่ตรวจ ${people.length}`, ''];
for (const { r, rows } of out) {
  L.push(`## \`${r.id}\` ${r.event} · สถานะ ${r.status} · lore ${r.lore}`, '');
  for (const { nd, cls, cands } of rows) {
    L.push(`- **${nd.key}** (${nd.words.join('/')} · ${(nd.towns || ['ทุกเมือง']).join('/')} · ตั้งแต่ ${nd.from || '—'}) → **${cls}**`);
    for (const c of cands.slice(0, 5)) L.push(`  - ${c.p.name} (${c.p.role || '—'}) · \`${c.p.src}\`${c.why.length ? ' · ⚠ ' + c.why.join(' · ') : ' · ว่าง'}`);
    if (!cands.length) L.push('  - ไม่มีใครในข้อมูลที่ตรงบทบาทนี้ → ขั้นถัดไป: เสนอคนใหม่ผ่าน npc-authoring (ระดับ 2–3) หรือขยายคำค้น');
  }
  L.push('');
}
const text = L.join('\n') + '\n';
if (process.argv.includes('--write')) { fs.mkdirSync(J('docs/audit'), { recursive: true }); fs.writeFileSync(J('docs/audit/WORLD-EVENT-CANDIDATES-TH.md'), text) }
console.log(`world-event-candidates: ${(REQ.requests || []).length} requests · ok ${sum.ok} · incomplete ${sum.incomplete} · missing ${sum.missing} · blocked-by-lore ${sum['blocked-by-lore']} · ${people.length} people`);
