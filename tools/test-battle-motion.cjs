// v98.1566 · code motion of a fight (js/town-battle.js): monsters drive at the target on the contact moment, shooters stay planted, nothing is stretched · the pace of walks and pushes.   node tools/test-battle-motion.cjs
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const src = fs.readFileSync(path.join(__dirname, '../js/town-battle.js'), 'utf8');
const take = name => { const m = src.match(new RegExp('\\n  function ' + name + '\\([\\s\\S]*?\\n  }\\n')); assert.ok(m, name + ' not found'); return m[0] };
const C = vm.createContext({ window: {}, OLDPOSE: false, UNIT: 84, MT: {}, MON: { wolf: { scale: .9 }, ape: { scale: .95, range: 4 }, boss: { scale: 1.7, range: 3 } } });
vm.runInContext(take('monsterMotion') + take('pace') + ';this.monsterMotion = monsterMotion; this.pace = pace', C);
const play = (u, pose, ms) => { u.pose = pose; const out = []; const t0 = u.t || 1000; for (let t = t0; t <= t0 + ms; t += 10) out.push(C.monsterMotion(u, t)); u.t = t0 + ms; return out };
for (const hit of [60, 160, 400]) for (const dir of ['SE', 'SW', 'NE', 'NW']) {
  const s = ['SE', 'NE'].includes(dir) ? 1 : -1, u = { side: 'monster', kind: 'wolf', dir, hp: 5, _hitAt: hit }, w = play(u, 'windup', 700), k = play(u, 'strike', hit + 600);
  assert.ok(w.at(-1).dx * s < -5, 'coils away first'); assert.ok(Math.abs(k[1].dx - w.at(-1).dx) < 4, 'no jump from the coil to the strike');
  const peak = Math.max(...k.map(m => m.dx * s)); assert.ok(peak > 15 && Math.abs(k[hit / 10].dx * s - peak) < .5, 'full reach on the contact moment'); assert.ok(Math.abs(k.at(-1).dx) < .5, 'comes home');
  assert.ok([...w, ...k].every(m => m.sx === 1 && m.sy === 1), 'never stretched');
}
for (const u of [{ kind: 'ape' }, { kind: 'wolf', _far: true }]) { Object.assign(u, { side: 'monster', dir: 'SE', hp: 5, _hitAt: 160 }); assert.ok([...play(u, 'windup', 700), ...play(u, 'strike', 700)].every(m => m.dx <= .01 && m.dx > -8), 'a shooter stays planted') }
{ const u = { side: 'monster', kind: 'boss', boss: true, dir: 'SE', hp: 5, _hitAt: 160 }; play(u, 'windup', 700); assert.ok(Math.max(...play(u, 'strike', 700).map(m => m.dx)) > 15, 'a boss next to its target drives') }
{ const u = { side: 'monster', kind: 'wolf', dir: 'SE', hp: 0 }; assert.equal(play(u, 'strike', 100).at(-1).dx, 0) }
const time = (cells, speed, slide) => { const a = { pts: [], i: 0, slide }; for (let i = 1; i <= cells; i++) a.pts.push({ u: i, v: 0 }); let x = 0, ms = 0; const v = []; while (a.i < cells && ms < 9000) { const len = a.i + 1 - x, sp = speed * .002 * C.pace(a, len); v.push(sp); if (len <= sp) { x = a.i + 1; a.i++ } else x += sp; ms += 2 } return { ms, v } };
for (const n of [1, 2, 4]) {
  const w = time(n, 4.2, false), p = time(n, 5, true), f = time(n, 6, 'fall');
  assert.ok(w.v[0] < Math.max(...w.v) * .6 && w.v.at(-2) < Math.max(...w.v) * .7, 'a walk starts and ends slower'); assert.ok(w.ms < n / 4.2 * 1000 + 110, 'and costs under 0.11 s more: ' + w.ms);
  assert.ok(p.v[0] > p.v.at(-2) * 2, 'a push runs out'); assert.ok(Math.abs(p.ms - n / 5 * 1000) < 40 * n, 'in the same time: ' + p.ms); assert.ok(Math.abs(f.v[0] - f.v.at(-2)) < 1e-9);
}
/* v98.1698 · a walk with drawn steps gets no code hop on top, also when a setting asks for it; a one-picture walk keeps its soft one */
{ const P = vm.createContext({ localStorage: { getItem: () => JSON.stringify({ 'tactics.walk.se': { type: 'bob', amp: .3, speed: .6 } }) } }); vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/proc-motion.js'), 'utf8'), P);
  const c = P.ProcMotion.config; assert.equal(c('tactics.walk.se', { pose: 'walk', frames: 12 }), null); assert.equal(c('x', { pose: 'walk', frames: 8, npc: true }), null); assert.equal(c('tactics.walk.se', { pose: 'walk', frames: 1 }).type, 'bob');
  const hop = /p\.y \+ pm\.dy - \(([^;]*?)\) - \(u\.lift/.exec(take('drawAlly'))[1]; assert.match(hop, /!walkPic/, 'no hop over a drawn walk') }
console.log('PASS battle motion');
