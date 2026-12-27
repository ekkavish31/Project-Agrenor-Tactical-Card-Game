// v98.1640 · companions hold their weapon: in the fist and pointing at the foe in every picture, and out until the move is over (js/weapon-anchors.js hold · js/town-battle.js settle / holding).   node tools/test-weapon-hold.cjs
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const read = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), src = read('town-battle.js');
const W = vm.createContext({ localStorage: { getItem: () => null } }); vm.runInContext(read('weapon-anchors.js'), W); const WA = W.WeaponAnchors;
const KEYS = ['bram', 'kier', 'mil', 'luna', 'sigrid', 'ren', 'nadia', 'orla', 'berg', 'olwen'], WEAPONS = ['sword', 'axe', 'hammer', 'log', 'staff', 'spear', 'knife', 'oldKnife', 'rapier', 'bow', 'tome'];
for (const k of KEYS) for (const pose of ['windup', 'strike', 'guard', 'hit', 'victory']) for (const dir of ['SE', 'SW', 'NE', 'NW']) for (const wk of WEAPONS) {
  const a = WA.get(k, pose, dir, wk), id = [k, pose, dir, wk].join(' '), fs = dir[1] === 'E' ? 1 : -1; assert.ok(a, id + ' has a hold');
  assert.ok((a.x - .5) * fs > .04 && a.y > 0 && a.y < .75, id + ': the leading hand, on the side he faces'); assert.equal(a.layer, dir[0] === 'N' ? 'under' : 'over', id);
  if (wk === 'bow') assert.ok(Math.abs(a.a - (fs > 0 ? 0 : 180)) <= 8, id + ': string toward the archer');
  if (['staff', 'spear', 'knife', 'rapier'].includes(wk)) assert.ok(Math.sin(a.a * Math.PI / 180) * fs > .1, id + ': the tip points at the foe');
}
const take = re => { const m = src.match(re); assert.ok(m, re + ' not found'); return m[0] };
let t = 1000; const C = vm.createContext({ st: { outcome: null }, effects: [], now: () => t });
vm.runInContext(take(/\n  function settle\([\s\S]*?\n  }\n/) + take(/\n  const holding = .*\n/) + ';this.settle = settle; this.holding = holding', C);
const ally = o => ({ side: 'hero', hp: 9, pose: 'strike', dir: 'NE', ...o });
{ const u = ally(); C.effects.push({ by: u, start: 900, duration: 2600 }); C.settle(u); assert.equal(u.pose, 'idle', 'the turn goes on'); t = 3400; assert.equal(C.holding(u)?.pose, 'strike', 'still held while his effect plays'); assert.equal(C.holding(u).dir, 'NE'); t = 3501; assert.equal(C.holding(u), null, 'then put away') }
for (const [why, change] of Object.entries({ hit: { pose: 'hit' }, 'a new blow': { pose: 'windup' }, 'a step': { walking: true }, 'a fall': { hp: 0 } })) { const u = ally(); C.settle(u); assert.ok(C.holding(u)); Object.assign(u, change); assert.equal(C.holding(u), null, why + ' ends the hold'); Object.assign(u, ally({ pose: 'idle' })); assert.equal(C.holding(u), null, why + ': it does not come back') }
{ const u = ally({ side: 'monster' }); C.settle(u); assert.equal(C.holding(u), null); C.st.outcome = 'win'; const h = ally(); C.settle(h); assert.equal(C.holding(h), null, 'a won fight goes to the victory pose') }
/* the picture kept after a blow and the HP bar kept back until the blow lands (holdHp) are two notes on the same fighter: neither may use the other's */
{ const kept = src.match(/const holding = u => \{ const H = u\.(\w+)/)[1], hp = src.match(/u\.shown = u\.hp; u\.(\w+) = until/)[1]; assert.notEqual(kept, hp); const u = ally({ side: 'monster', pose: 'idle', [hp]: 9000 }); assert.equal(C.holding(u), null); assert.equal(u[hp], 9000, 'the bar still waits') }
console.log('PASS weapon hold');
