// The prologue never sends you behind its own closed door (prologue audit, 23 Dec 2026). For every step and every hour:
//   1 · the person / place the step names is open (Story.placeLock)   2 · a step that may need materials opens the market and its buying counter
//   3 · the stall step still gives its ending after the repair          4 · somebody hurt outside the team has a row in the ward
//   5 · the 3D town knows where "home" and "guild" are                  6 · Kier can be invited out in the village
//   node tools/test-prologue-locks.cjs      (no browser)
const fs = require('fs'), path = require('path'), J = f => require('../js/' + f), src = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
let bad = 0; const ok = (c, t, why) => { if (!c) { bad++; console.log('✗ ' + t + (why ? ' — ' + why : '')) } else console.log('✓ ' + t) };
global.window = global; global.document = { readyState: 'loading', addEventListener() { } }; global.HeroVariant = { get: () => 'male' }; J('village-life.js'); J('adventure-data.js'); J('dialogue-backdrops.js'); J('story-data.js');
global.s = { day: 2, minutes: 600, hp: 60, nextId: 3, inventory: [], village: { coins: 50, location: 'home', materials: { wood: 0, coal: 0, iron: 2 }, bag: {}, party: [{ key: 'sib' }], bench: [], character: { level: 1 }, story: { mode: 'active', i: 0, data: {}, v: 99 } } };
J('story-quests.js');
const ST = global.Story, P = VillageLife.P; let hour = 10; VillageLife.VillageClock.read = () => ({ hour, day: 2, minute: 0 });
const at = id => { const p = P[id]; for (const [a, b, pl] of p.sched || []) if (hour >= a && hour < b) return pl === 'home' ? VillageLife.homeOf(p) || 'inn' : pl; return null };
const OUT = ['cave', 'caveBack', 'expedition', 'return'], BUY = ['lanterns', 'craft', 'sibSword', 'potions', 'prep'];
const set = i => { s.village.story = { ...s.village.story, mode: 'active', i, data: {} } };
const shut = [], noBuy = [];
ST.steps.forEach((step, i) => {
  if (OUT.includes(step.id)) return; set(i);
  let who = []; try { who = [...(step.talk ? [step.talk] : []), ...((typeof step.targets === 'function' ? step.targets({}) : {})?.npc || [])] } catch (e) { }
  for (hour = 0; hour < 24; hour++) {
    s.minutes = hour * 60;
    for (const pl of [].concat(step.place || [])) { const w = ST.placeLock([pl]); if (w) shut.push(`${step.id} ${hour}:00 ${pl}`) }
    for (const id of who) { const pl = at(id); if (pl && ST.placeLock([pl])) shut.push(`${step.id} ${hour}:00 ${id}@${pl}`) }
    if (BUY.includes(step.id) && (ST.placeLock(['market']) || ST.actionLock('buy'))) noBuy.push(`${step.id} ${hour}:00`);
  }
});
ok(!shut.length, 'every step: its place and its person are open at every hour', shut.slice(0, 6).join(' · ') + (shut.length > 6 ? ` … ${shut.length}` : ''));
ok(!noBuy.length, 'steps that need materials: the market is open and sells', noBuy.slice(0, 6).join(' · ') + (noBuy.length > 6 ? ` … ${noBuy.length}` : ''));
{ const i = ST.steps.findIndex(x => x.id === 'wake'); set(i); hour = 10; ok(!!ST.placeLock(['temple']), 'other places stay closed (the lock itself still works)') }
{ const st = ST.steps.find(x => x.id === 'stall'); s.village.story.tomDone = true; ok(!st.skip({ built: true }) && st.check({ built: true }), 'stall: repaired now = the step ends with its scene and reward'); ok(!!st.skip({}), 'stall: an old save that did it long ago still skips it') }
ok(/Object\.keys\(g\.injuries/.test(src('place-services.js')), 'ward: lists everybody who is hurt, not only the team');
{ const line = src('town-quest.js').match(/const ALIAS = .*\n\s*const loc = .*/)?.[0] || '';
  const loc = line ? new Function('locations', line + ';return loc')([{ id: 'market' }, { id: 'custom-mvqgnp43', action: 'market', heroHome: true }, { id: 'custom-mvq8veu1', action: 'market' }]) : () => null;
  ok(loc('home')?.heroHome && loc('guild')?.id === 'custom-mvq8veu1' && loc('market')?.id === 'market', '◆ in the 3D town: home, guild and market are found') }
{ const at = id => { set(ST.steps.findIndex(x => x.id === id)); return ST.worldGuide()?.id }; ok(at('cave') === 'mine' && at('caveBack') === 'home' && at('return') === 'home', 'world map: both walks home have the golden beacon on the village') }
ok(!/destOf\(\) \|\| guideOf\(\)/.test(src('world-map.js')), 'world map: the walk home comes before a chosen destination');
ok(/data-join/.test(src('town-npcs.js')) && VillageLife.RECRUIT.kier.kind === 'friend', 'Kier can be invited out in the village');
ok(/kicker:'ของจากแม่',[^}]*full:true/.test(src('story-quests.js')), 'mother\'s three gifts at the start open the full card scene, not the corner card');
console.log(bad ? `FAIL ${bad}` : 'PASS'); process.exit(bad ? 1 : 0);
