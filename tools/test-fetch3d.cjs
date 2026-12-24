/* node tools/test-fetch3d.cjs · v98.1595 · 3D files: waited for, tried again, never replaced by an older model (js/town3d/fetch3d.js, js/town3d/scene.js loadModels).
   Also: every model a town plan or a room places is really in assets/, because a missing one now stops the scene instead of leaving a hole. */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), A = path.join(ROOT, 'assets/village-town');
let bad = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) bad++ };
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')), has = f => fs.existsSync(path.join(A, f));
(async () => {
  const real = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => real(f, ms >= 30000 ? ms : 0, ...a);   // no need to sit through the pauses
  const log = []; let plan; globalThis.fetch = async (u, o) => { log.push([u, o.cache]); const r = plan(log.length); if (r instanceof Error) throw r; return new Response(r.body ?? null, { status: r.status || 200 }) };
  const run = async (p, f) => { log.length = 0; plan = p; try { return await f() } catch (e) { return e } };
  const { get3d } = await import('../js/town3d/fetch3d.js'), { loadModels } = await import('../js/town3d/scene.js'), { PIECES, REALM_PIECES, clayUrl } = await import('../js/town3d/clay-sculpt.js');
  const down = new TypeError('Failed to fetch');
  let r = await run(n => n < 4 ? down : { body: '{"a":1}' }, () => get3d('x.json', { as: 'json' })); ok(r.a === 1 && log.length === 4, 'a broken line: tried again until the file is here');
  ok(log[0][1] === 'no-cache' && log.slice(1).every(l => l[1] === 'reload'), 'without fingerprints the server is always asked; a second try never takes the cache');
  r = await run(n => n < 3 ? { status: 503 } : { body: 'ok' }, () => get3d('x')); ok(r.byteLength === 2 && log.length === 3, 'a busy server (503): tried again');
  r = await run(() => down, () => get3d('x')); ok(r.name === 'Load3DError' && log.length === 8, 'a line that stays down: an error after 8 tries');
  r = await run(() => ({ status: 404 }), () => get3d('x')); ok(r.status === 404 && log.length === 2, 'a file that is not there: an error after 2 tries');
  r = await run(() => ({ status: 404 }), () => get3d('x', { optional: true })); ok(r === null && log.length === 1, 'an optional file that is not there: null');
  const THREE = {}, L = class { };
  r = await run(() => ({ status: 404 }), () => loadModels(THREE, L, [PIECES[0]], n => clayUrl(n, { glb: 'old/' + n + '.glb.gz', site: null })));
  ok(r.name === 'Load3DError' && log.every(l => !l[0].startsWith('old/')), 'a clay model that is missing stops the scene; the older model is never asked for');

  const lost = [], need = (n, r18) => { if (!has(PIECES.includes(n) ? `3d-clay2/${n}.clay.gz` : r18 ? `3d-r18/${n}.glb.gz` : `3d/${n}.glb.gz`) && !(!r18 && !PIECES.includes(n) && (has(`3d/${n}.glb`) || has(`3d-r18/${n}.glb.gz`)))) lost.push(n) };
  const models = f => { const P = read(f); return new Set([...P.buildings, ...P.props, ...P.trees].map(o => o.model).filter(Boolean)) }, LAY = 'js/town3d/layouts/';
  for (const n of [...PIECES, ...REALM_PIECES]) if (!has(`3d-clay2/${n}.clay.gz`)) lost.push(n);
  for (const f of ['fernvale-r18-wild.json', 'fernvale-r18-repaired.json']) for (const n of models(LAY + f)) need(n, true);
  for (const f of fs.readdirSync(path.join(ROOT, LAY + 'plans'))) for (const n of models(LAY + 'plans/' + f)) need(n, false);
  for (const f of fs.readdirSync(path.join(ROOT, 'js/town3d/insides'))) { const I = read('js/town3d/insides/' + f), h = I.hall || 'hall';
    for (const n of [...[...I.stations, ...I.props].filter(o => !o.town).map(o => o.model), ...['floor', 'corner-low', 'corner-high', ...['ne', 'nw', 'sw', 'se'].flatMap(s => [s + '-low', s + '-high'])].map(x => h + '-' + x)]) if (!fs.existsSync(path.join(ROOT, 'assets', I.dir, 'inside-' + n + '.clay.gz'))) lost.push(f + ': ' + n) }
  ok(!lost.length, 'every model of the town plans and the rooms is in assets/' + (lost.length ? ': ' + [...new Set(lost)].join(', ') : ''));

  const src = fs.readFileSync(path.join(ROOT, 'js/town3d/fetch3d.js'), 'utf8'); ok(src.includes('\nconst VERSIONS = null;'), 'the line tools/build-site.cjs fills in with the fingerprints is there');
  const f2 = 'data:text/javascript,' + encodeURIComponent(src.replace('const VERSIONS = null;', () => 'const VERSIONS = {"a/b.glb":"0123456789"};')), { file3d, get3d: get2 } = await import(f2);
  await run(() => ({ body: 'x' }), () => get2('a/b.glb')); ok(file3d('a/b.glb') === 'a/b.glb?v=0123456789' && log[0].join() === 'a/b.glb?v=0123456789,default', 'on the website a file is asked for by its fingerprint');
  console.log(bad ? bad + ' FAILED' : 'test-fetch3d: all passed'); process.exit(bad ? 1 : 0);
})();
