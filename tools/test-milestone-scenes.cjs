/* v98.1273 · node tools/test-milestone-scenes.cjs — js/milestone-scenes.js: a cutscene per story milestone, once, never in the prologue, spoiler-safe */
const path = require('path'), fs = require('fs'); global.window = global; const J = f => path.join(__dirname, '..', 'js', f);
const T = require(J('titles.js')), M = require(J('main-story.js')); global.Titles = T; global.MainStory = M;
const played = []; global.Cutscene = { play: sc => { played.push(sc); return Promise.resolve() } };
const MS = require(J('milestone-scenes.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
const game = (lv = 1) => ({ day: 9, hp: 60, village: { coins: 0, bag: {}, character: { level: lv, xp: 0 }, story: { mode: 'done' } } });
// every scene: lines, a backdrop that exists, ends with where to go (📍)
for (const [id, sc] of Object.entries(MS.SCENES)) { ok(sc.lines.length >= 3 && fs.existsSync(path.join(__dirname, '..', sc.bg)), `${id}: lines + backdrop file exists`); ok(/📍/.test(sc.lines[sc.lines.length - 1].text), `${id}: ends with where to go next (48.4)`); }
// spoiler levels
const txt = id => MS.SCENES[id].lines.map(l => l.text).join(' ');
ok(!/เซอร์เรียน|ก้อนหิว|กากวิญญาณ|Xyriel/.test(txt('signs') + txt('wake')), 'S1 scenes name nothing early');
ok(!/ก้อนหิว|กากวิญญาณ/.test(txt('release') + txt('chase')), 'S2 scenes do not name the hunger');
ok(!/เมียร์ริส|ลอร์ริก/.test(txt('signs') + txt('wake') + txt('release')) && MS.SCENES.chase.lines.some(l => l.who === 'mierris'), 'rangers only from chase (after release)');
// plays once on the stage change, never in the prologue
{ const g = game(3); M.check(g); const prev = M.stage(g).id; g.village.character.level = 5; M.check(g); ok(MS.after(g, prev) && played.length === 1 && played[0] === MS.SCENES.signs, 'free → signs plays the signs scene'); ok(!MS.after(g, 'free'), 'only once'); }
{ const g = game(9); g.village.story = { mode: 'active' }; M.advanceTo(g, 'signs', { silent: true }); const n = played.length; ok(!MS.after(g, 'free') && played.length === n, 'never during the prologue'); }
{ const g = game(14); M.advanceTo(g, 'mine', { silent: true }); MS.seed(g); const n = played.length; ok(!MS.after(g, 'chase') && played.length === n, 'old saves: passed stages are seeded, nothing replays'); }
// 48.4 · the gold ◆ points at the town of the current milestone
{ const g = game(14); ok(MS.goal(game(1)) === null, 'no goal before the story starts'); M.advanceTo(g, 'signs', { silent: true }); ok(MS.goal(g) === 'northgate', 'signs → Northgate'); M.advanceTo(g, 'release', { silent: true }); ok(MS.goal(g) === 'deepcairn', 'release → Deepcairn'); M.advanceTo(g, 'climax', { silent: true }); ok(MS.goal(g) === 'deepcairn', 'climax → Deepcairn'); M.advanceTo(g, 'end', { silent: true }); ok(MS.goal(g) === null, 'nothing after the end'); for (const t of Object.values(MS.GOAL)) ok(['northgate', 'thornwatch', 'deepcairn', 'lakenhold', 'willowshore'].includes(t), 'goal ' + t + ' is a real town'); }
console.log(`${pass} ok · ${fail} fail`); process.exit(fail ? 1 : 0);
