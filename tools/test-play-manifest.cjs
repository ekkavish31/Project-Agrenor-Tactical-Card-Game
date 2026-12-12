/* v98.1448 · the lean asset list the game pages load (js/asset-manifest-play.js) must match js/asset-manifest.js, and every game page must load
   the lean copy (not the 4 MB full file) · rules js/play-manifest.js · fix a stale copy: node tools/build-play-manifest.cjs */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.join(__dirname, '..');
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++ };
const r = cp.spawnSync(process.execPath, [path.join(__dirname, 'build-play-manifest.cjs'), '--check'], { encoding: 'utf8' });
ok(r.status === 0, 'js/asset-manifest-play.js is up to date' + (r.status ? ' — ' + (r.stderr || '').trim() : ''));
const GAME = ['index.html', 'village-town.html', 'world-map.html', 'battle-field.html', 'village-place.html', 'place-interior.html'];
for (const p of GAME) { const t = fs.readFileSync(path.join(ROOT, p), 'utf8'); ok(/src="js\/asset-manifest-play\.js[?"]/.test(t) && !/src="js\/asset-manifest\.js[?"]/.test(t), p + ' loads the lean copy only') }
for (const p of fs.readdirSync(ROOT).filter(f => f.endsWith('.html'))) { const t = fs.readFileSync(path.join(ROOT, p), 'utf8'); if (/src="js\/github-push\.js/.test(t)) ok(t.indexOf('src="js/play-manifest.js') >= 0 && t.indexOf('src="js/play-manifest.js') < t.indexOf('src="js/github-push.js'), p + ' loads js/play-manifest.js before js/github-push.js (pushes write the lean copy too)') }
// the game reads these fields: they must survive
global.window = {}; require('../js/asset-manifest-play.js'); const M = window.ASSET_MANIFEST;
ok(M.assets.length > 1000 && M.assets.every(a => a.id && 'file' in a && a.status), 'every asset keeps id · file · status');
ok(M.heroVariants && M.studioWalks && M.studioPoses && M.studioAllyWalks && M.retired, 'sections the game reads are kept (heroVariants · studioWalks · studioPoses · studioAllyWalks · retired)');
ok(M.assets.filter(a => a.category === 'scenes').some(a => a.subject), 'scene subjects kept (gallery names · js/title-screen.js)');
ok(!M.studioReviews && !M.assets.some(a => a.prompt), 'studio-only data left out (studioReviews · prompt)');
// js/github-push.js writes the lean copy with every manifest push
const gp = fs.readFileSync(path.join(ROOT, 'js/github-push.js'), 'utf8');
ok(/asset-manifest-play\.js/.test(gp) && /PlayManifest/.test(gp), 'js/github-push.js writes js/asset-manifest-play.js with the manifest');
ok(/build-play-manifest|PlayManifest|play-manifest/.test(fs.readFileSync(path.join(ROOT, 'tools/build-site.cjs'), 'utf8')), 'tools/build-site.cjs rebuilds the lean copy for the website');
console.log(fail ? fail + ' failed' : 'all ok'); process.exit(fail ? 1 : 0);
