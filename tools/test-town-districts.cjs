/* v98.1475 · node tools/test-town-districts.cjs — TODO 48.15 TB3 (capitals = several district maps joined by district gates) + TB6 (town people: the town's own named locals + an unnamed crowd, never Fernvale's villagers).
   Pure (no browser): js/town-builder.js districtsFor / specFor(…, {district}) / addLinks · js/town-maps.js get(town, district, from) · js/town-people.js roster */
'use strict'; global.window = global; const fs = require('fs'), path = require('path'), R = f => path.join(__dirname, '..', f);
require(R('js/settlements.js')); require(R('js/town-services.js')); require(R('js/placeable-art.js')); const TW = require(R('js/town-walk-maps.js')), TB = require(R('js/town-builder.js'));
TB.install(TW); const TM = require(R('js/town-maps.js')), TP = require(R('js/town-people.js')); require(R('js/village-life.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
const S = Settlements.SETTLEMENTS, caps = Object.keys(S).filter(t => S[t].size === 'city'), others = Object.keys(S).filter(t => S[t].size !== 'city');
ok(caps.length >= 6, 'capitals found (' + caps.length + ')');
/* ---- TB3 · districts ---- */
for (const t of others) ok(TB.districtsFor(t) === null, t + ': a village / town stays one map');
for (const t of caps) {
  const D = TB.districtsFor(t); ok(D && D.length >= 3, t + ': a capital has ≥ 3 districts (standard §4: 3–4)'); if (!D) continue;
  ok(D.filter(d => d.main).length === 1 && D[0].main, t + ': exactly one main district, first');
  ok(new Set(D.map(d => d.id)).size === D.length && D.every(d => /^[a-z]+$/.test(d.id) && d.name), t + ': district ids unique · names set');
  const hand = TW.TOWNS.includes(t), full = TB.specFor(t, {}), seen = {};
  for (const d of D) {
    const m = TM.get(t, d.id); ok(!!m, t + '/' + d.id + ': map builds'); if (!m) continue;
    ok(m.district === d.id && m.name.includes(d.name), t + '/' + d.id + ': map knows its district (' + m.name + ')');
    const others = D.filter(x => x.id !== d.id && (d.main || x.main)).map(x => x.id).sort();
    ok(JSON.stringify(Object.values(m.links).sort()) === JSON.stringify(others), t + '/' + d.id + ': gates to ' + others.join(',') + ' (got ' + Object.values(m.links).join(',') + ')');
    for (const [pid, to] of Object.entries(m.links)) ok(m.base.some(b => b[0] === pid) && (m.acts[pid] || []).includes('at:link:' + to), t + '/' + d.id + ': gate ' + pid + ' is a place with its anchor');
    for (const a of Object.values(m.acts).flat()) if (!/^at:link:/.test(a)) (seen[a] = seen[a] || []).push(d.id);
    if (!(hand && d.main)) { const sp = TB.specFor(t, { district: d.id }); sp.village = true; const b = TB.build(sp, []); ok(!b.issues.length, t + '/' + d.id + ': checker clean ' + b.issues.join(','));
      ok(JSON.stringify(TB.build(sp, []).map) === JSON.stringify(b.map), t + '/' + d.id + ': deterministic') }
    /* arriving through a gate: the hero appears at the gate he came through, not at the town gate */
    if (!d.main) { const a = TM.get(t, d.id, 'main'), z = TM.get(t, d.id); ok(JSON.stringify(a.spawn) !== JSON.stringify(z.spawn), t + '/' + d.id + ': ?from=main → hero at the gate to the main district') }
  }
  for (const a of full.need) ok((seen[a] || []).length === 1, t + ': ' + a + ' sits in exactly one district (' + (seen[a] || []).join(',') + ')');
  ok((seen['at:board'] || [])[0] === 'main' && (seen['at:inn'] || [])[0] === 'main', t + ': inn + notice board stay at the town gate district');
}
/* the old single map (world map anchors · sub-map fallback) is unchanged: every anchor still there */
for (const t of caps.filter(t => !TW.TOWNS.includes(t))) { const sp = TB.specFor(t, {}), m = TW.mapOf(t); for (const a of sp.need) ok(m.stations.some(s => (s.actions || []).includes(a)), t + ': sub-map keeps ' + a) }
/* saves: a district keeps its own keys */
ok(/@nirasa$/.test('x@nirasa') && TM.suffix('project-a-village-main-v1') === 'project-a-village-main-v1', 'no ?town in node: keys untouched');
/* ---- TB6 · town people ---- */
const fern = new Set(Object.keys(VillageLife.P)), locIds = new Set(Object.values(Settlements.LOCAL_ID).flatMap(o => Object.values(o)));
const named = new Set(Object.values(VillageLife.P).flatMap(p => Object.values(p.lines || {}).flat()).filter(x => typeof x === 'string'));
for (const t of Object.keys(S).filter(t => t !== 'fernvale' && TW.has(t))) {
  const D = TB.districtsFor(t) || [{ id: null }], placed = new Set();
  for (const d of D) {
    const m = TM.get(t, d.id || undefined), r = TP.roster(m, t), ids = new Set(m.base.map(b => b[0])), tag = t + (d.id ? '/' + d.id : '');
    ok(r.length > 0, tag + ': has people'); ok(!r.some(p => fern.has(p.id)), tag + ': no Fernvale villager walks here');
    ok(new Set(r.map(p => p.id)).size === r.length, tag + ': ids unique');
    const crowd = r.filter(p => p.crowd); ok(crowd.length === TP.count(t), tag + ': crowd ' + crowd.length + ' = size ' + S[t].size);
    for (const p of r) { ok(ids.has(p.home), tag + ': ' + p.id + ' home ' + p.home + ' is on the map'); ok(p.stops.every(s => ids.has(s)), tag + ': ' + p.id + ' stops on the map ' + p.stops.join(',')); ok(p.name && !/[a-z]/i.test(p.name), tag + ': ' + p.id + ' Thai name / role on screen (' + p.name + ')') }
    for (const p of crowd) { ok(p.mute && !Object.values(p.lines).flat().length, tag + ': crowd is unnamed scenery (no lines)'); ok(!/ผู้ลี้ภัย|ทหารเกณฑ์/.test(p.role), tag + ': no war-stage trades before the war (' + p.role + ')') }
    for (const p of r.filter(p => p.local)) { ok(locIds.has(p.id), tag + ': named local ' + p.name + ' keeps the permanent id ' + p.id); placed.add(p.name); ok(p.stand.includes(p.stops[0]), tag + ': ' + p.name + ' waits OUTSIDE the station'); ok(!p.lines.day.some(x => named.has(x)), tag + ': ' + p.name + ' lines are their own') }
  }
  const L = (Settlements.LOCALS[t] || []).map(x => x[0]); ok(L.every(n => placed.has(n)), t + ': every named local stands in one district (' + L.filter(n => !placed.has(n)).join(',') + ' missing)');
}
console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
