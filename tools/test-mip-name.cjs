/* v98.1685 · node tools/test-mip-name.cjs — the name Mip had before (js/mip-name.js): found in pieces, called at the end, and how Mip behaves on the road */
'use strict';
const path = require('path'), fs = require('fs'), J = f => path.join(__dirname, '../js', f), W = global; W.window = undefined;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m) } };
const M = W.MainStory = require(J('main-story.js')), N = W.MipName = require(J('mip-name.js')), C = W.Crossroads = require(J('crossroads.js')), SP = W.SetPieces = require(J('set-pieces.js')), DM = W.DeepMine = require(J('deep-mine.js')), E = W.Endings = require(J('endings.js'));
const game = (stage, f = {}) => { const g = { day: 5, village: { story: { mode: 'done' }, character: { level: 8 }, bag: {}, materials: {} } }; M.check(g); M.advanceTo(g, stage, { silent: true }); M.set(g, 'mipJoined', true); for (const [k, v] of Object.entries(f)) M.set(g, k, v); return g };
const ALL = { cr_n9Mine: 1, cr_n9Shrine: 2, cr_n9Swamp: 3, mipDream: true };
(async () => {
  /* the name is built from roots the lexicon has, and its first sounds are Mip */
  { const lex = fs.readFileSync(path.join(__dirname, '../docs/lore/source/Vaelari_Lexicon_v10a__Lexicon_Standardized.csv'), 'utf8').split('\n').map(l => l.split(',')[0]); const roots = N.LATIN.split("'"); ok(roots.length === 3 && roots.every(r => lex.includes(r)), 'only roots of the Lexicon'); ok(roots.map(r => r[0]).join('') === 'MIP', 'M · I · P'); ok(!lex.includes(N.LATIN), 'not taken') }
  /* every way of taking a rubbing shows its word, the others do not, and no carving says the ancient forest word early */
  for (const w of N.WORDS) { const e = C.byId[w.from]; e.choices.forEach((ch, i) => { const g = game('wake', { n9Asked: true }), S = { gold: 50, hp: 30 }; const L = C.resolve(g, S, e, i, {}).lines; ok(L.includes(N.FOUND[w.from]) && N.parts(g).map(x => x.id).join() === w.id, w.from + ' ' + i) }) }
  ok(!Object.values(N.FOUND).concat(N.DREAM, N.LAST).some(t => /เพลัส|Paelas|เซอร์เรียน/.test(t)), 'the last word and his name stay hidden'); ok(!N.parts(game('mine', { cr_n9Mine: 'fb', cr_n9Swamp: 'skip' })).length, 'missed = not found');
  /* Serrien */
  { const g = game('wake'); E.collarListen(g); E.collarListen(g); ok(!N.dream(g), 'first the two talks'); const a = E.collarListen(g); ok(a.lines[0] === N.DREAM && N.dream(g) && a.heard === 2, 'then the dream'); ok(/เงียบอยู่/.test(E.collarListen(g).lines[0]), 'once') }
  for (const [f, id] of [['releasePages', 'free'], ['releasePages', 'trade'], ['earlyReleasePages', 'free'], ['earlyReleasePages', 'trade']]) { const g = game('climax'), L = E[f](g, id); ok(L[0].text === N.LAST && N.dream(g) && !E[f](g, id).some(p => p.text === N.LAST), f + ' ' + id + ': he says it before he goes, once') }
  { const g = game('climax'); ok(!E.releasePages(g, 'wait').some(p => p.text === N.LAST) && !N.dream(g), 'a collar that breaks tells nothing') }
  /* calling */
  const ctxOf = L => { const c = { n: 0, asked: [], scene: async () => { }, ask: async (t, o) => { c.n++; c.asked.push(o.options.map(x => x.value)); return L.shift() ?? null } }; return c };
  { const g = game('climax', ALL), c = ctxOf([0, 1, 2]); ok(await N.call(g, c) === true && c.n === 3 && M.flag(g, 'mipNamed') === true, 'three words in the order of the dream'); ok(c.asked[0].join() !== '0,1,2', 'not laid out in order') }
  { const g = game('climax', ALL), c = ctxOf([1, 0, 2, 0, 1, 2]); ok(await N.call(g, c) === true, 'one mistake is forgiven'); const h = game('climax', ALL), d = ctxOf([1, 0, 2, 2, 1, 0]); ok(await N.call(h, d) === false && !M.flag(h, 'mipNamed'), 'two are not') }
  { const g = game('climax', { ...ALL, cr_n9Swamp: undefined }), c = ctxOf([]); ok(await N.call(g, c) === false && !c.n, 'without all of it nobody asks') }
  /* the ending: same fate, other words */
  for (const named of [false, true]) { const g = game('climax', { ruinStudy: 3, lean_light: 1, ...(named ? { mipNamed: true } : {}) }); const f = E.mipFate(g, 'third', 'free'), r = E.run(g, {}, { release: 'free', side: 'third' }); ok(f === 'purified' && r.fate === 'purified' && r.pages.some(p => /เมียร์… อิลลีร์… เพลัส/.test(p.text)) === named && r.pages.some(p => /ไม่รู้ด้วยซ้ำว่ามันเป็นชื่อ/.test(p.text)) === !named, 'purified, named ' + named) }
  /* the last fight */
  { const id = DM.sceneId(game('climax', { ...ALL, sq_cartEnd: 'darren' })), a = SP.get(id), hp = s => SP.get(s).enemies.find(e => e.id === 'mipDark').hp; ok(/\.name$/.test(id) && !SP.validate(a).length, 'the name goes down with you: ' + id); ok(hp('hungerPit.name') < hp('hungerPit') && hp('hungerPitVoice.name') < hp('hungerPitVoice') && hp('hungerPitVoice.name') > 0, 'the dark shape breaks sooner'); ok(!/\.name/.test(DM.sceneId(game('climax'))), 'not without it') }
  /* on the road */
  { const near = { cr_moonRite: 2, cr_corvinInvite: 1 }, g = game('wake', near), S = [{ c: 9, r: 4, kind: 'chest' }, { c: 3, r: 4, kind: 'spring' }, { c: 4, r: 4, kind: 'foe' }, { c: 6, r: 2, kind: 'foe' }, { c: 11, r: 2, kind: 'foe' }], at = { c: 0, r: 4 };
    ok(N.mood(game('wake')) === '' && N.scout(game('wake'), S, at) === null, 'hardly met: nothing'); ok(N.mood(g) === 'near' && N.scout(g, S, at).show.map(x => x.kind).join() === 'spring', 'close: it finds the nearest good thing'); M.mip(g).dark = 60; ok(N.mood(g) === 'dark' && N.scout(g, S, at).show.map(x => x.c).join() === '4,6', 'dark: it growls at two foes'); ok(N.scout(g, [{ c: 1, r: 1, kind: 'event' }], at) === null, 'nothing to say'); M.set(g, 'finaleRelease', 'free'); ok(N.mood(g) === '', 'gone: nothing') }
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
