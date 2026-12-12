/* v98.1445 · node tools/test-anim-slots.cjs — planned animation slots (js/anim-slot-plan.js) are complete and safe:
   ids unique · manifest in step with the plan · a slot is 'final' only when its file is there · the 'wired' slots are exactly the files the game
   reads (js/hero-stances.js) · Asset Studio loads the plan before the catalog and does not request empty planned files. */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), { execFileSync } = require('child_process');
const P = require('../js/anim-slot-plan.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('✗ ' + m) } };
const M = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/asset-manifest.json'), 'utf8')), byId = new Map(M.assets.map(a => [a.id, a]));
const all = P.characters().flatMap(id => P.slots(id));
ok(all.length > 0, 'plan has slots');
ok(new Set(all.map(s => s.id)).size === all.length, 'slot ids unique');
ok(new Set(all.map(s => s.file)).size === all.length, 'slot files unique');
for (const s of all) {
  const a = byId.get(s.id); ok(a, 'manifest has ' + s.id); if (!a) continue;
  const has = fs.existsSync(path.join(ROOT, a.file));
  ok(a.file === s.file, s.id + ' file ' + a.file);
  ok(has ? ['final', 'temp', 'keep'].includes(a.status) : ['missing', 'planned'].includes(a.status), s.id + ' status ' + a.status + ' (file ' + (has ? 'there' : 'absent') + ')');
  ok(a.animPlan && a.animKey && a.prompt && a.usedIn, s.id + ' has plan fields + prompt');
  ok(!/(^|\.)(undefined|null)/.test(a.id + a.file), s.id + ' no undefined in names');
}
/* the game's own stance files = the wired slots of hero-male */
global.window = global; global.Image = function () { };
require('../js/hero-stances.js'); require('../js/hero-attacks.js');
const wired = new Set(P.slots('hero-male').filter(s => s.wired || (s.guideOf && P.slots('hero-male').find(x => x.id === s.guideOf)?.wired)).map(s => s.file));
const game = new Set([...window.HeroStances.files(), ...window.HeroAttacks.backFiles()]);   /* v98.1448 · + the rear-view attack pictures */
ok(wired.size === game.size && [...game].every(f => wired.has(f)), 'wired slots = HeroStances.files() + HeroAttacks.backFiles() (' + wired.size + ' vs ' + game.size + ')');
try { execFileSync('node', [path.join(ROOT, 'tools/add-anim-slots.cjs'), '--check'], { stdio: 'pipe' }) } catch (e) { ok(false, 'manifest in step with the plan: ' + e.stdout) }
const html = fs.readFileSync(path.join(ROOT, 'asset-studio.html'), 'utf8');
ok(html.indexOf('js/anim-slot-plan.js') > 0 && html.indexOf('js/anim-slot-plan.js') < html.indexOf('js/studio-catalog.js'), 'asset-studio.html loads the plan before the catalog');
const br = fs.readFileSync(path.join(ROOT, 'js/asset-studio-browser.js'), 'utf8');
ok(/entry\.clip\.plan&&!/.test(br), 'empty planned cells are not requested');
console.log(bad ? `✗ ${bad} problem(s)` : `✓ ${all.length} animation slots OK`); process.exit(bad ? 1 : 0);
