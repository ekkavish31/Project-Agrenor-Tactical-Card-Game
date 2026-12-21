/* v98.1539 · KNIFE AT THE BELT guard (owner 21 Dec 2026: the knife stuck out behind the shoulder kept coming back — "ลบไปไกล ๆ").
   The shoulder place came back from places SAVED in the editor (game-settings 'project-a-weapon-anchors-v1' hero-male stow:knife / stow:oldKnife),
   which win over the code default. This test fails if:
   1) game-settings holds a knife stow place without v2 (a place saved before the belt place) for any character, or
   2) the place the game uses for a knife / old knife (every character, 4 directions) is not on the hip (body-relative y 0.4–0.65, drawn over the body). */
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const win = {}; vm.runInNewContext(R('js/game-settings.js'), { window: win });
const KEY = 'project-a-weapon-anchors-v1', saved = win.GAME_SETTINGS[KEY] || '{}';
const store = { [KEY]: saved }, ctx = { window: {}, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v) } }, console };
ctx.window = ctx; ctx.self = ctx; vm.runInNewContext(R('js/weapon-anchors.js'), ctx);
const WA = ctx.WeaponAnchors; let bad = 0; const fail = m => { bad++; console.log('✗ ' + m) };
const all = JSON.parse(saved);
for (const c in all) for (const k in all[c]) if (/^stow:(knife|oldKnife)$/.test(k)) for (const d in all[c][k]) if (!all[c][k][d].v2) fail(`game-settings ${c} ${k} ${d} is a pre-belt place (no v2): remove it`);
const chars = [...new Set(['hero', 'hero-male', 'hero-female', ...Object.keys(all)])];
for (const c of chars) for (const wk of ['knife', 'oldKnife']) for (const d of ['SE', 'SW', 'NE', 'NW']) {
  const a = WA.stowRel(c, wk, d, { scale: WA.SCALE[wk] });
  if (!(a.y >= .4 && a.y <= .65) || (a.layer || 'under') !== 'over' || Math.abs(a.x) > .3) fail(`${c} ${wk} ${d} not at the belt: ${JSON.stringify(a)}`);
}
if (bad) { console.log(bad + ' knife place(s) off the belt'); process.exit(1) }
console.log('knife at the belt: ' + chars.length + ' characters × 2 knives × 4 directions ok');
