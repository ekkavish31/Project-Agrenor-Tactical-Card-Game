/* v98.1725 · node tools/test-dungeons.cjs — ดันเจียนข้างทาง (js/dungeons.js): ห้องเดินได้จริง · ทุกจุดไปถึง · สัญญาณมาก่อนศึกเสมอ · จำกัดจำนวนศึก */
const path = require('path'); global.window = global; const J = f => path.join(__dirname, '..', 'js', f);
require(J('set-pieces.js')); const SP = global.SetPieces, D = require(J('dungeons.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
const mid = c => ({ x: c.u + .5, y: c.v + .5 }), last = a => a[a.length - 1];
for (const P of Object.values(D.PLACES)) {
  P.rooms.forEach((r, i) => {
    const S = SP.get(r.scene), n = P.id + '/' + r.scene; ok(S && SP.validate(S).length === 0, n + ' is a valid scene');
    const g = { open: (u, v) => SP.walk(S, u, v), level: (u, v) => SP.cell(S, u, v).level }, reach = to => { const e = last(D.route(g, S.hero, to)); return e.u === to.u && e.v === to.v };
    for (const e of r.exits) { ok(e.cells.every(reach), n + ' exit reachable: ' + e.name); ok(e.to === -1 || P.rooms[e.to], n + ' exit leads somewhere');
      if (e.to >= 0) ok(P.rooms[e.to].exits.some(x => x.to === i), n + ' → ' + e.to + ' has a way back') }
    ok(r.exits.some(e => e.to < i), n + ' has a way out');
    ok(!r.exits.some(e => e.cells.some(c => c.u === S.hero.u && c.v === S.hero.v)), n + ': the start is not on an exit');
    for (const c of [...r.chests, ...(r.camp ? [r.camp] : [])]) { ok(!SP.walk(S, c.u, c.v), n + ' thing stands on a closed cell'); ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => SP.walk(S, c.u + a, c.v + b) && reach({ u: c.u + a, v: c.v + b })), n + ' thing can be reached ' + c.u + ',' + c.v) }
    for (const p of r.people || []) { ok(!SP.walk(S, p.u, p.v), n + ' ' + p.id + ' stands on a closed cell'); ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => SP.walk(S, p.u + a, p.v + b) && reach({ u: p.u + a, v: p.v + b })), n + ' ' + p.id + ' can be walked up to') }
    for (const d of r.dens) ok(reach(d), n + ' den reachable ' + d.u + ',' + d.v);
    for (let u = -S.R; u <= S.R; u++) for (let v = -S.R; v <= S.R; v++) if (SP.walk(S, u, v) && !r.lair && !P.calm) ok(D.hideouts(r, { u, v }, S.enemies.length).length >= Math.min(2, S.enemies.length), n + ' two hideouts from ' + u + ',' + v);
    /* a path never cuts through rock, whatever the two ends */
    const all = []; for (let u = -S.R; u <= S.R; u++) for (let v = -S.R; v <= S.R; v++) if (reach({ u, v })) all.push({ u, v });
    let bad = 0; for (let k = 0; k < 120; k++) { const a = mid(all[(k * 37) % all.length]), b = mid(all[(k * 53 + 11) % all.length]), w = D.walkway(g, a, b); let p = a; for (const q of w) { if (!D.clear(g, p, q)) bad++; p = q } if (Math.hypot(p.x - b.x, p.y - b.y) > .01) bad++ } ok(!bad, n + ' paths stay on open ground (' + bad + ')');
    if (r.lair) { ok(S.enemies.some(e => e.boss), n + ' has its boss'); ok(r.lair.warn > r.lair.wake, n + ' warns before the boss wakes'); const b = S.enemies.find(e => e.boss); ok(Math.hypot(b.u - S.hero.u, b.v - S.hero.v) > r.lair.wake, n + ': nobody wakes at the door') }
    ok(P.calm || r.signs.length >= (r.lair ? 1 : 2) && r.signs.every(s => /[ก-๙]/.test(s)), n + ' signs are written');
  });
  ok(P.calm || last(P.rooms).lair && P.rooms.slice(0, -1).every(r => !r.lair), P.id + ': the lair is the last room');
}
{ const r = D.PLACES.den.rooms[0], R = D.RULES; let any = 0, none = 0;
  for (let i = 0; i < 500; i++) { const at = D.plan(r, 0); if (at == null) { none++; continue } any++; ok(at >= R.from && at <= R.to, 'pack comes within the range'); ok(D.stage(at, 0) === 0, 'never a sign on the first step'); ok(D.stage(at, at - 1) === 2 && D.stage(at, at) === 3, 'eyes are seen before the pack comes') }
  ok(any > 250 && none > 80, 'some rooms are empty (' + any + '/' + none + ')'); ok(D.plan(r, R.maxFights, () => 0) === null, 'no more fights after the cap'); ok(D.plan(D.PLACES.den.rooms[2], 0, () => 0) === null, 'no ambush in the lair') }
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
