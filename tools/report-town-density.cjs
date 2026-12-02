/* node tools/report-town-density.cjs [--json]
   TODO §48.15 · docs/TOWN-BUILDER-STANDARD-TH.md §4–5: how full is every enterable place, measured against the creator's
   density standard (2 Dec 2026). Read-only report — counts what the repo actually holds, never fails the build.
   Sources: js/settlements.js (size · LOCALS) · js/story-cast.js EXTRA · js/crossroads.js towns:[…] · js/main-quests.js town:'…'
            js/town-walk-maps.js (districts/stations) · js/village-life.js P (Fernvale's people). */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
globalThis.window = globalThis; globalThis.self = globalThis;
globalThis.WorldState = globalThis.WorldState || { now: () => ({ day: 1, hour: 8 }) };
require('../js/settlements.js');
try { require('../js/story-cast.js') } catch (e) { /* optional: EXTRA lines only */ }
try { require('../js/village-life.js') } catch (e) { }
const S = globalThis.Settlements, C = globalThis.StoryCast, VL = globalThis.VillageLife;

/* tier of each place (standard §4) — capitals / city-states are 'capital', the rest follow Settlements size */
const CAPITAL = new Set(['lakenhold', 'haven', 'nirasa', 'nolasa', 'palasa', 'nulasa']);
const STD = {
  village: { districts: 1, people: 10, chains: 1, cross: 3, rooms: 2 },
  town: { districts: 1, people: 20, chains: 2, cross: 5, rooms: 3 },
  capital: { districts: 3, people: 40, chains: 2, cross: 8, rooms: 5 }
};
const tierOf = (id, st) => CAPITAL.has(id) ? 'capital' : st.size === 'city' ? 'town' : st.size;

/* crossroads per town (regex: the data file needs the DOM to load) */
const cross = {};
for (const m of read('js/crossroads.js').matchAll(/towns:\s*\[([^\]]*)\]/g)) for (const t of m[1].match(/[a-z]+/g) || []) cross[t] = (cross[t] || 0) + 1;
const mq = {};
for (const m of read('js/main-quests.js').matchAll(/town:\s*'([a-z]+)'/g)) mq[m[1]] = (mq[m[1]] || 0) + 1;

/* walkable districts + stations */
const walk = {}, wm = read('js/town-walk-maps.js');
for (const m of wm.matchAll(/\[key\('([a-z]+)'\)\]/g)) {
  const i = m.index, j = wm.indexOf('[key(', i + 5), seg = wm.slice(i, j < 0 ? undefined : j);
  const w = walk[m[1]] || (walk[m[1]] = { districts: 0, stations: 0 });
  w.districts++; w.stations += (seg.match(/\bST\(|board\(|people\(/g) || []).length;
}

const rows = [];
for (const [id, st] of Object.entries(S.SETTLEMENTS)) {
  const tier = tierOf(id, st), std = STD[tier] || STD.village;
  let people, lines;
  if (id === 'fernvale' && VL?.P) {
    people = Object.keys(VL.P).length;
    lines = (read('js/village-lines.js').match(/'[^']*[฀-๿][^']*'/g) || []).length;
  } else {
    const L = S.LOCALS[id] || [];
    people = L.length; lines = L.reduce((n, p) => n + (p[2] || []).length, 0);
    for (const a of Object.values(C?.EXTRA?.[id] || {})) lines += a.length;
  }
  const w = id === 'fernvale' ? { districts: 1, stations: 'village map' } : walk[id] || { districts: 0, stations: 0 };
  const gaps = [];
  if (w.districts < std.districts) gaps.push(`ย่านเดินได้ ${w.districts}/${std.districts}`);
  if (people < std.people) gaps.push(`คน ${people}/${std.people}`);
  if ((cross[id] || 0) < std.cross) gaps.push(`ทางแยก ${cross[id] || 0}/${std.cross}`);
  if (id !== 'fernvale') gaps.push(`เควสประจำถิ่น 0/${std.chains}`, `ห้องภายใน 0/${std.rooms}`);   /* no local chain / interior outside Fernvale yet (v98.1331) */
  rows.push({ id, name: st.name, tier, realm: st.realm, districts: w.districts, stations: w.stations, people, lines, cross: cross[id] || 0, mainSteps: mq[id] || 0, gaps });
}

if (process.argv.includes('--json')) { console.log(JSON.stringify(rows, null, 2)); process.exit(0) }
console.log('สถานที่ | ขนาด | ย่าน | จุด | คน | บทพูด | ทางแยก | ขั้นเควสหลัก | ขาดจากมาตรฐาน');
for (const r of rows) console.log([r.name, r.tier, r.districts, r.stations, r.people, r.lines, r.cross, r.mainSteps, r.gaps.join(' · ') || '✓ ครบ'].join(' | '));
console.log(`\nยังไม่มีที่ตั้งในเกม: เขตปกครองตนเองเท็กเซีย (Canon M7) · เมืองท่า/ป้อม (Canon M14) · หมู่บ้านเล็กบนแผนที่ไม่มีชื่อ/คน`);
console.log(`ไม่ถึงมาตรฐาน ${rows.filter(r => r.gaps.length).length}/${rows.length} แห่ง`);
