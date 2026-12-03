/* node tools/test-local-people.cjs — v98.1367 · TODO §41 N6: permanent ids for the town people (Settlements.LOCAL_ID) + their L0 draft (VillageLines.LOCAL_L0) + Mind.talkLocal */
'use strict'; global.window = global; const fs = require('fs'), J = f => require('../js/' + f);
J('village-life.js'); J('village-lines.js'); const ST = J('settlements.js'), { create } = J('village-mind.js'), L = globalThis.VillageLines, P = globalThis.VillageLife.P;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m) } };
const seeded = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647 }, mem = () => { const d = {}; return { getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = String(v) } } };
/* ids: every person of LOCALS has one, ASCII, unique, in the right town; no id for a person that does not exist */
const all = new Set(); let n = 0;
for (const [town, list] of Object.entries(ST.LOCALS)) for (const [name] of list) { n++; const id = ST.localId(town, name); ok(!!id, 'LOCALS person has a permanent id: ' + town + ' · ' + name); if (id) { ok(/^[a-z]+\.[a-z]+$/.test(id) && id.startsWith(town + '.'), 'id is ascii and starts with the town: ' + id); ok(!all.has(id), 'id unique: ' + id); all.add(id); ok(!P[id], id + ' does not clash with a villager') } }
for (const [town, map] of Object.entries(ST.LOCAL_ID)) for (const name of Object.keys(map)) ok(ST.LOCALS[town]?.some(x => x[0] === name), 'LOCAL_ID row points at a real person: ' + town + ' · ' + name);
ok(n === all.size && n >= 20, 'all ' + n + ' town people have ids'); ok(ST.localIds('lakenhold').length === 3, 'localIds(town)');
/* L0 draft */
for (const id of all) { const r = L.LOCAL_L0[id]; ok(r && L.V[r.voice] && r.gossip >= 0 && r.gossip <= 3, 'L0 row (voice + gossip 0–3): ' + id) }
for (const id of Object.keys(L.LOCAL_L0)) ok(all.has(id), 'L0 row belongs to a known person: ' + id);
/* talkLocal */
const mk = (o = {}) => create({ lines: L, people: P, storage: o.store || mem(), rng: seeded(o.seed || 7), clock: () => o.t ?? 100, know: o.know || (() => true), heroName: () => 'เอริน' });
{ const M = mk(), lines = ['คนจากเฟิร์นเวลรึ? ผ่านไปได้', 'ประตูปิดตอนค่ำนะ', 'วันนี้ลมแรง', 'ข้าเฝ้าประตูมาสิบปี', 'ทหารใหม่ยังไม่ชินทาง'], d = { name: 'จ่าฮาโรลด์', role: 'ทหารหน้าประตูเมือง', lines };
  const said = []; for (let i = 0; i < 10; i++) said.push(M.talkLocal('lakenhold.harold', d).text);
  ok(said.every(t => t && t !== '…'), 'always says something'); ok(lines.every(l => said.some(t => t.includes(l))), 'every one of his own lines is used before the pool runs dry (' + new Set(said).size + ' distinct of 10)');
  const first5 = said.slice(0, 5).map(t => lines.findIndex(l => t.includes(l))); ok(new Set(first5).size === 5, 'no line repeats within the first 5 talks (' + first5.join(',') + ')');
  ok(M.npc('lakenhold.harold').talks === 10 && M.npc('lakenhold.harold').aff >= 1, 'talks counted and affinity grew'); ok(M.npc('lakenhold.harold').with.hero?.k.talk === 10, 'L4: the talks are counted as a bond with the hero');
  ok(M.talkLocal('lakenhold.harold', d).kind === 'small', 'plain talk is small talk') }
/* news only when THEY witnessed it (never gossip from far away) */
{ const M = mk(); const d = { name: 'ป้ากรีตา', role: 'แม่ค้าปลา', lines: ['ปลาสดวันนี้'] };
  M.emit('battle:win', { foe: 'wolf', witness: ['kier'] }); ok(M.talkLocal('willowshore.greta', d).kind === 'small', 'an event she did not see is not repeated by her');
  M.emit('town:event', { kind: 'toll', event: 'ด่านเก็บภาษี', destName: 'วิลโลว์ชอร์', witness: ['kier', ...ST.localIds('willowshore')] });
  const r = M.talkLocal('willowshore.greta', d); ok(r.kind === 'news' && /วิลโลว์ชอร์/.test(r.text), 'an event in her town that she saw: she tells it (' + r.text.slice(0, 40) + ')');
  ok(M.talkLocal('willowshore.greta', d).kind === 'small', 'and only once') ;
  ok(M.talkLocal('lakenhold.harold', { name: 'จ่าฮาโรลด์', role: 'ทหาร', lines: ['x'] }).kind === 'small', 'people of another town did not see it') }
/* the knowledge gate holds for town people too, and the voice comes from L0 */
{ const M = mk({ know: () => false }), r = M.talkLocal('lakenhold.silas', { name: 'อาจารย์ซีลัส', role: 'นักเวท', lines: ['ก้อนหิวกำลังตื่น'] }); ok(r.text === '…' || !/ก้อนหิว/.test(r.text), 'a gated topic is not spoken: ' + r.text); }
{ const M = mk(), store = mem(), M1 = mk({ store }); M1.talkLocal('haven.valen', { name: 'นายวาเลน', role: 'สมาชิกสภา', lines: ['ค่าท่าเปลี่ยนแล้ว'] }); const M2 = mk({ store, t: 120 }); ok(M2.npc('haven.valen').talks === 1 && M2.npc('haven.valen').with.hero.k.talk === 1, 'a town person\'s memory is in the shared save and loads on another page') }
/* wiring */
{ const wm = fs.readFileSync(__dirname + '/../js/world-map.js', 'utf8'); ok(/talkLocal\(p\.lid/.test(wm) && /lid: pid \|\| window\.Settlements\?\.localId\?\.\(id, n\)/.test(wm), 'world-map talks to town people through Mind.talkLocal'); ok(/witness: \[\.\.\.S\.party\.map\(p => p\.key\), \.\.\.\(window\.Settlements\?\.localIds\?\.\(id\) \|\| \[\]\)\]/.test(wm), 'town:event is witnessed by the people of that town') }
console.log(`local-people: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
