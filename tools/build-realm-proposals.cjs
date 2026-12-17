/* v98.1306 · node tools/build-realm-proposals.cjs [--md] [--cells-only]
   v98.1488 · --cells-only = write js/realm-cells.js only (after the terrain is re-read: the borders follow the new land) and keep js/realm-proposals.js:
   every place in it is approved canon (§M14) with a name, so a re-read of the terrain must not move it. A full run re-picks places from the terrain.
   TODO §48.7 · border plan step 3 (creator 1 Dec 2026 "เริ่มขั้น 3 เลย"): PROPOSED places — not canon until the creator approves them by id.
   Read from the in-game world (js/world-norchorthal-k2.js terrain · js/realm-map.js realms · canon §M zones):
     • capitals for the realms that have none in the game yet (fertile, by a river or a lake, deep inside the realm, near its middle)
     • ports for realms with a coast (a sheltered shore by a river mouth, near the capital)
     • forts where the main way between two realms crosses the border — typed by the land there:
         pass (ช่องเขา: high ground / mountains around) · ford (จุดข้ามแม่น้ำ) · valley mouth (ปากหุบเขา: impassable on two sides) · foothill (เชิงเขา) · open (ด่านทุ่ง)
   Output: js/realm-proposals.js (window.REALM_PROPOSALS: [{ id, kind, type, realm, other, c, r, base:[c,r], px:[x,y], why }])
           --md → docs/lore/REALM-PROPOSALS-TH.md (the list the creator approves from). Names are roles only — no invented proper names. */
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), J = f => path.join(ROOT, 'js', f);
global.window = global; global.location = undefined;
require(J('world-norchorthal.js')); require(J('world-norchorthal-k2.js')); const WSc = require(J('world-scale.js'));
const G = require(J('world-gen.js')), SW = require(J('story-map-world.js')), RM = require(J('realm-map.js'));
/* v98.1488 · the approved places pin their realm (js/realm-map.js), so read them before the realms — the game does the same */
try { require(J('realm-proposals.js')) } catch (e) { }
const w = G.generate(1), geo = WSc.geo, R = RM.realms(w, geo), T = w.tiles, K = (c, r) => c + ',' + r, at = (c, r) => T[K(c, r)];
const realmOf = t => (t ? R.get(K(t.c, t.r)) : undefined);
const nbs = t => G.neighbors(t.c, t.r).map(([c, r]) => at(c, r)).filter(Boolean);
const NAME = { aldren: 'ทาลชอร์', frostmere: 'นูเลท', westPlains: 'รัฐโนลูท', lakeState: 'รัฐเนียร์ทาล', riverConf: 'สมาพันธ์อูราทาล', saltHaven: 'ฟาลเฟรน', autoNE: 'เท็กเซีย · นูลคอร์', autoE: 'เท็กเซีย · คอรัล์ม', autoSE: 'เท็กเซีย · ไดคอร์' };
const toPx = (c, r) => { const [xb, yb] = WSc.baseXY(c, r, geo); return [Math.round(540 + 4 * xb), Math.round(48 + 4 * yb)] };
const toBase = (c, r) => WSc.convertCell(c, r, geo, 1);
const pass = t => t && G.stepCost(t) < Infinity;
/* distance (hexes) from every land cell to the nearest cell of ANOTHER realm (or unclaimed land) — "how deep inside" */
const depth = new Map(), q = [];
for (const t of Object.values(T)) { if (t.biome === 'water') continue; const z = realmOf(t); if (nbs(t).some(n => n.biome !== 'water' && realmOf(n) !== z)) { depth.set(t, 0); q.push(t) } }
for (let i = 0; i < q.length; i++) { const t = q[i], d = depth.get(t); for (const n of nbs(t)) if (n.biome !== 'water' && !depth.has(n)) { depth.set(n, d + 1); q.push(n) } }
/* the sea = the water body touching the map edge (lakes are not ports) */
const sea = new Set(), sq = Object.values(T).filter(t => t.biome === 'water' && (t.c === 0 || t.r === 0 || t.c === G.COLS - 1 || t.r === G.ROWS - 1));
for (const t of sq) sea.add(t); for (let i = 0; i < sq.length; i++) for (const n of nbs(sq[i])) if (n.biome === 'water' && !sea.has(n)) { sea.add(n); sq.push(n) }
const FERT = { grass: 3, forest: 1.2, hills: 1, sand: .8, swamp: .3, stone: .6, snow: .3, highland: .2 };
const cells = z => Object.values(T).filter(t => t.biome !== 'water' && realmOf(t) === z);
const centroid = L => { let c = 0, r = 0; for (const t of L) { c += t.c; r += t.r } return { c: c / L.length, r: r / L.length } };
const out = [];
const add = (o, t) => { const [x, y] = toPx(t.c, t.r); out.push({ ...o, c: t.c, r: t.r, base: toBase(t.c, t.r), px: [x, y] }) };
const taken = () => [...w.towns, w.home, ...out];
const far = (t, n) => taken().every(o => Math.hypot(o.c - t.c, o.r - t.r) >= n);
/* ---------- capitals ---------- */
const cores = { aldren: w.towns.find(t => t.id === 'lakenhold'), saltHaven: w.towns.find(t => t.id === 'haven') };
for (const z of ['frostmere', 'westPlains', 'lakeState', 'riverConf']) {
  const L = cells(z); if (!L.length) continue; const m = centroid(L);
  let best = null, bs = -1e9;
  for (const t of L) {
    if (!pass(t) || t.poi || !far(t, 14)) continue; const nb = nbs(t), river = t.river || nb.some(n => n.river), lake = nb.some(n => n.biome === 'water' && !sea.has(n)), coast = nb.some(n => sea.has(n));
    const fert = nb.reduce((a, n) => a + (FERT[n.biome] || 0), FERT[t.biome] || 0);
    const s = fert * 1.2 + (river ? 6 : 0) + (lake ? 4 : 0) + (coast ? 2 : 0) + Math.min(depth.get(t) || 0, 30) * .35 - Math.hypot(t.c - m.c, t.r - m.r) * .18;
    if (s > bs) { bs = s; best = t }
  }
  if (best) { cores[z] = best; const nb = nbs(best); add({ id: 'cap_' + z, kind: 'capital', type: 'capital', realm: z, why: 'ที่ราบดิน' + (FERT[best.biome] >= 3 ? 'ดี' : 'พอใช้') + (best.river || nb.some(n => n.river) ? ' · ริมแม่น้ำ' : '') + (nb.some(n => n.biome === 'water' && !sea.has(n)) ? ' · ริมทะเลสาบ' : '') + (nb.some(n => sea.has(n)) ? ' · ติดทะเล' : '') + ' · ลึกจากชายแดน ' + (depth.get(best) || 0) + ' ช่อง (~' + Math.round((depth.get(best) || 0) * G.KM) + ' กม.)' }, best) }
}
/* ---------- ports (a realm with a sea coast, unless its capital is already on the sea) ---------- */
/* Talchor has NO sea port of its own: canon M8 — the lake state holds the way from the central lake to the sea (its leverage) */
for (const z of ['frostmere', 'westPlains', 'lakeState', 'riverConf']) {
  const cap = cores[z]; if (cap && nbs(cap).some(n => sea.has(n))) continue;
  let best = null, bs = -1e9;
  for (const t of cells(z)) {
    if (!pass(t) || t.poi || !far(t, 12)) continue; const nb = nbs(t), sn = nb.filter(n => sea.has(n)).length; if (!sn) continue;
    const mouth = t.river || nb.some(n => n.river), shelter = sn <= 3 ? 3 : 0;
    const s = (mouth ? 8 : 0) + shelter + nb.reduce((a, n) => a + (FERT[n.biome] || 0), 0) * .5 - (cap ? Math.hypot(t.c - cap.c, t.r - cap.r) * .12 : 0);
    if (s > bs) { bs = s; best = t }
  }
  if (best) add({ id: 'port_' + z, kind: 'port', type: 'port', realm: z, why: 'ชายฝั่ง' + (nbs(best).filter(n => sea.has(n)).length <= 3 ? 'อ่าวกำบังลม' : 'เปิด') + (best.river || nbs(best).some(n => n.river) ? ' · ปากแม่น้ำ' : '') + (cores[z] ? ' · ห่างเมืองหลวง ~' + Math.round(Math.hypot(best.c - cores[z].c, best.r - cores[z].r) * G.KM) + ' กม.' : '') }, best);
}
/* ---------- forts: where the main way between two neighbouring realms crosses the border ---------- */
const typeOf = t => { const nb = nbs(t), hard = nb.filter(n => !pass(n) || n.biome === 'mountain').length, high = /highland|mountain|snow/.test(t.biome) || nb.filter(n => /highland|mountain/.test(n.biome)).length >= 3;
  if (t.river || nb.some(n => n.river && realmOf(n) !== realmOf(t))) return ['ford', 'ป้อมท่าข้ามแม่น้ำ', 'ทางหลักข้ามแม่น้ำตรงนี้'];
  if (high) return ['pass', 'ป้อมช่องเขา', 'ทางผ่านที่สูง ภูเขาขนาบ'];
  if (hard >= 2) return ['valley', 'ป้อมปากหุบเขา', 'ทางแคบ ผ่านไม่ได้สองข้าง'];
  if (/hills|stone/.test(t.biome)) return ['foothill', 'ป้อมเชิงเขา', 'เนินมองเห็นทางได้ไกล'];
  return ['open', 'ด่านทุ่ง', 'ไม่มีชัยภูมิ ต้องสร้างกำแพงเอง'] };
const PAIRS = [['aldren', 'frostmere'], ['aldren', 'westPlains'], ['aldren', 'lakeState'], ['aldren', 'riverConf'], ['aldren', 'autoNE'], ['aldren', 'autoE'], ['aldren', 'autoSE'], ['westPlains', 'lakeState'], ['westPlains', 'frostmere'], ['lakeState', 'riverConf'], ['riverConf', 'saltHaven'], ['riverConf', 'autoSE']];
const NG = w.towns.find(t => t.id === 'northgate');
/* Talchor ↔ Nuleth: the way north already has its fort — Mirnul (canon) */
if (NG) out.push({ id: 'fort_aldren_frostmere', kind: 'fort', type: 'existing', realm: 'aldren', other: 'frostmere', c: NG.c, r: NG.r, base: toBase(NG.c, NG.r), px: toPx(NG.c, NG.r), why: 'มีอยู่แล้ว = ด่านเมียร์นูล (canon) · ทางหลักขึ้นเหนือผ่านตรงนี้' });
for (const [a, b] of PAIRS) {
  if (a === 'aldren' && b === 'frostmere') continue;
  const A = cores[a] || centroid(cells(a)), B = cores[b] || (() => { const m = centroid(cells(b)); return cells(b).filter(pass).sort((x, y) => Math.hypot(x.c - m.c, x.r - m.r) - Math.hypot(y.c - m.c, y.r - m.r))[0] })();
  if (!A || !B) continue; const sa = at(Math.round(A.c), Math.round(A.r)) || A, p = G.path(w, sa, B, t => [a, b].includes(realmOf(t))); if (!p) continue;   /* the way stays inside the two realms, so it crosses THEIR border */
  /* the last hex on a's side before the way enters b (or no man's land) */
  let cross = null; for (let i = 1; i < p.length; i++) { const t0 = at(p[i - 1].c, p[i - 1].r), t1 = at(p[i].c, p[i].r); if (realmOf(t0) === a && realmOf(t1) === b) { cross = [t0, t1]; break } }
  if (!cross) continue;
  /* the best ground for a fort within a few hexes of the crossing, on each side: a ford beats a pass beats a valley mouth beats a foothill */
  const RANK = { ford: 4, pass: 3, valley: 2, foothill: 1, open: 0 }, bestNear = (t0, z, other) => { let b0 = t0, bs = -1; for (const t of Object.values(T)) { if (realmOf(t) !== z || !pass(t) || t.poi || Math.hypot(t.c - t0.c, t.r - t0.r) > 5 * geo.k) continue; if (!nbs(t).some(n => realmOf(n) === other)) continue; const sc = RANK[typeOf(t)[0]] * 10 - Math.hypot(t.c - t0.c, t.r - t0.r); if (sc > bs) { bs = sc; b0 = t } } return b0 };
  cross = [bestNear(cross[0], a, b), bestNear(cross[1], b, a)];
  const [mine, theirs] = cross, [type, label, why] = typeOf(mine);
  /* one fort per crossing (the realm with the better ground keeps it; autonomous villages keep none) */
  const own = /^auto|saltHaven/.test(b) ? 'a' : RANK[typeOf(theirs)[0]] > RANK[typeOf(mine)[0]] ? 'b' : 'a';
  if (own === 'b') { const [ty2, lb2, wy2] = typeOf(theirs); if (far(theirs, 5)) add({ id: 'fort_' + b + '_' + a, kind: 'fort', type: ty2, label: lb2, realm: b, other: a, why: wy2 + ' · บนทางหลัก ' + NAME[a] + ' ↔ ' + NAME[b] }, theirs); continue }
  if (far(mine, 5)) add({ id: 'fort_' + a + '_' + b, kind: 'fort', type, label, realm: a, other: b, why: why + ' · บนทางหลัก ' + NAME[a] + ' → ' + NAME[b] }, mine);

}
/* v98.1307 · creator 1 Dec 2026: "อนุมัติทั้งหมดตามที่เสนอ" — every id below is canon (MAIN-STORY-CANON §M14) · names still unset */
const APPROVED = new Set(['cap_frostmere', 'cap_westPlains', 'cap_lakeState', 'cap_riverConf', 'port_frostmere', 'port_westPlains', 'port_lakeState', 'port_riverConf', 'fort_aldren_frostmere', 'fort_aldren_westPlains', 'fort_aldren_lakeState', 'fort_aldren_riverConf', 'fort_aldren_autoNE', 'fort_aldren_autoE', 'fort_westPlains_frostmere', 'fort_lakeState_riverConf', 'fort_riverConf_saltHaven', 'fort_riverConf_autoSE']);
const LABEL = { capital: 'เมืองหลวง', port: 'เมืองท่า' };
/* v98.1309 · the in-game realms (terrain-following borders) for the story-map editor, so both maps show the same lines:
   runs per row of the k2 grid → js/realm-cells.js (window.REALM_CELLS = { k, o, cols, rows, zones, runs: [r, c0, len, zoneIndex] }) */
{ const zones = SW.POLITICAL.slice(), runs = [];
  for (let r = 0; r < G.ROWS; r++) { let c0 = -1, cur = -1; for (let c = 0; c <= G.COLS; c++) { const z = c < G.COLS ? R.get(K(c, r)) : undefined, zi = z ? zones.indexOf(z) : -1; if (zi !== cur) { if (cur >= 0) runs.push([r, c0, c - c0, cur]); cur = zi; c0 = c } } }
  fs.writeFileSync(J('realm-cells.js'), '/* Generated by tools/build-realm-proposals.cjs — the realms of the in-game world (js/realm-map.js) as row runs of the k2 grid, for story-map.html. */\nwindow.REALM_CELLS=' + JSON.stringify({ k: geo.k, o: geo.o, cols: G.COLS, rows: G.ROWS, zones, runs }) + ';\nif (typeof module !== "undefined" && module.exports) module.exports = window.REALM_CELLS;\n');
  console.log('realm cells: ' + runs.length + ' runs') }
if (process.argv.includes('--cells-only')) process.exit(0);
for (const o of out) o.approved = APPROVED.has(o.id);
const miss = out.filter(o => !o.approved).map(o => o.id); if (miss.length) console.log('⚠ NOT APPROVED (new since approval):', miss.join(', '));
for (const o of out) o.n = (o.kind === 'fort' ? (o.type === 'existing' ? 'ด่านเมียร์นูล (มีอยู่แล้ว)' : o.label) : LABEL[o.kind]) + ' · ' + NAME[o.realm] + (o.other ? ' ↔ ' + NAME[o.other] : '');
/* v98.1310 · Canon N1 names (creator 1 Dec 2026 "เอาตามนี้" · docs/lore/NAMING-PROPOSAL-TH.md ★): reduced Vaelari — capitals = realm root + Tasia, ports = + Fren, forts = feature + Mier ("-มีร์") */
const PROPER = { cap_frostmere: ['นูลาซา', 'Nulasa'], cap_westPlains: ['โนลาซา', 'Nolasa'], cap_lakeState: ['เนียราซา', 'Nirasa'], cap_riverConf: ['ฟาลาซา', 'Palasa'],
  port_frostmere: ['นูลเฟรน', 'Nulfren'], port_westPlains: ['ลูทเฟรน', 'Lutfren'], port_lakeState: ['ทาลเฟรน', 'Talfren'], port_riverConf: ['ฮิคเรน', 'Hikren'], fort_aldren_frostmere: ['เมียร์นูล', 'Mirnul'] };
const FORT = { ford: ['ทาลมีร์', 'Talmir'], pass: ['คอร์มีร์', 'Kormir'], open: ['โนลมีร์', 'Nolmir'], valley: ['ซิทมีร์', 'Sitmir'], foothill: ['คอร์มีร์', 'Kormir'] };
const SHORT = { aldren: 'ทาลชอร์', frostmere: 'นูเลท', westPlains: 'โนลูท', lakeState: 'เนียร์ทาล', riverConf: 'อูราทาล', saltHaven: 'ฟาลเฟรน', autoNE: 'นูลคอร์', autoE: 'คอรัล์ม', autoSE: 'ไดคอร์' };
for (const o of out) { const P = PROPER[o.id] || (o.kind === 'fort' ? FORT[o.type] : null); if (P) { o.name = P[0]; o.latin = P[1] } }
/* forts with the same name: add the border they guard ("ทาลมีร์ ทาลชอร์–โนลูท") */
{ const cnt = {}; for (const o of out) if (o.name) cnt[o.name] = (cnt[o.name] || 0) + 1; for (const o of out) if (o.name && cnt[o.name] > 1 && o.kind === 'fort') o.name += ' ' + SHORT[o.realm] + '–' + SHORT[o.other] }
const hdr = '/* Generated by tools/build-realm-proposals.cjs (v98.1306 · TODO §48.7) — PROPOSALS ONLY, not canon until the creator approves an id (docs/lore/REALM-PROPOSALS-TH.md). */\n';
fs.writeFileSync(J('realm-proposals.js'), hdr + 'window.REALM_PROPOSALS=' + JSON.stringify(out) + ';\nif (typeof module !== "undefined" && module.exports) module.exports = window.REALM_PROPOSALS;\n');
console.log(out.length + ' proposals'); for (const o of out) console.log(o.id.padEnd(28), o.type.padEnd(9), JSON.stringify(o.base), o.why);
if (process.argv.includes('--md')) {
  const ic = { capital: '🏛', port: '⚓', fort: '🏰' }, rows = out.map((o, i) => `| ${i + 1} | \`${o.id}\` | ${ic[o.kind]} **${o.name || ''}** ${o.latin ? '(' + o.latin + ')' : ''} · ${o.n} | ${o.why} | ช่อง ${o.base.join(',')} (แผนที่เก่า) · ${o.c},${o.r} (แผนที่เกม) | ⬜ |`);
  fs.writeFileSync(path.join(ROOT, 'docs/lore/REALM-PROPOSALS-TH.md'), `# เมืองหลวง เมืองท่า และป้อมปราการของ Nor'Chorthal (ขั้น 3 ของแผนเขตแดน · TODO §48.7)\n\n> **ผู้สร้างอนุมัติทั้งหมด 1 ธ.ค. 2026 ("อนุมัติทั้งหมดตามที่เสนอ") → canon: MAIN-STORY-CANON §M14** · ตำแหน่งกับบทบาทเป็น canon · ชื่อเฉพาะยังไม่ตั้ง

> สร้างโดย \`node tools/build-realm-proposals.cjs --md\` · ${new Date().toISOString().slice(0, 10)} · ข้อที่ ✅ = canon แล้ว · ข้อที่ ⬜ = ยังเป็นข้อเสนอ (ถ้ารันใหม่แล้วมีจุดใหม่)
> อ่านจากภูมิประเทศของแผนที่เกม (ถอดจากภาพต้นฉบับ) + เขตแดน canon §M · ชื่อเป็นชื่อบอกบทบาท ไม่ได้ตั้งชื่อเฉพาะ
> ดูหมุดได้ที่ \`story-map.html\` แท็บแผนที่ และบนแผนที่โลกในเกม

**วิธีเลือก**
- 🏛 **เมืองหลวง:** ดินแดนที่ในเกมยังไม่มีเมืองหลวง · เลือกที่ราบดินดี ริมแม่น้ำหรือทะเลสาบ ลึกจากชายแดน และใกล้กลางดินแดน
- ⚓ **เมืองท่า:** ดินแดนที่ติดทะเล · เลือกอ่าวกำบังลมหรือปากแม่น้ำที่ใกล้เมืองหลวง
- 🏰 **ป้อม:** จุดที่ทางหลักระหว่างสองดินแดนข้ามชายแดน · แต่ละฝั่งมีด่านของตัวเอง ยกเว้นเขตปกครองตนเองที่ไม่มีป้อม
  - ชนิดของป้อมดูจากภูมิประเทศตรงนั้น: ช่องเขา · ท่าข้ามแม่น้ำ · ปากหุบเขา · เชิงเขา · ด่านทุ่ง

| # | รหัส | ข้อเสนอ | เหตุผล (จากภูมิประเทศ) | ตำแหน่ง | อนุมัติ |
|---|---|---|---|---|---|
${rows.join('\n')}

**ที่อนุมัติแล้ว:** แสดงบนแผนที่โลกในเกม (เห็นเมื่อสำรวจถึง · ชี้แล้วขึ้นชื่อ) และบน story-map · ชื่อเฉพาะยังเว้นไว้จนผู้สร้างตั้ง · กติกาการเล่น (ด่าน · ค่าผ่าน) = ขั้น 4
`); console.log('wrote docs/lore/REALM-PROPOSALS-TH.md') }
