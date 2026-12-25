/* node tools/world-map-3d/minis/bake.cjs [--only a,b] [--out dir]
   The pictures of every small building, tree and thing on the game's 3D world map, taken from the towns' own R20 models (list.json):
   → <out>/minis-day.webp · minis-night.webp (one sheet, light kept as (v / 2) ^ (1 / 2.2)) · data/world-r20/minis.json (where each picture is)
   The world map draws each as one flat picture turned to the camera: 2 triangles instead of tens of thousands. Run again when a model on the list changes. */
'use strict';
const fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process'), ROOT = path.join(__dirname, '../../..');
const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null }, OUT = arg('out') || path.join(ROOT, 'assets/village-town/3d-world'), RAW = '/tmp/minis', PORT = 8899;
const L = JSON.parse(fs.readFileSync(path.join(__dirname, 'list.json'))), PITCH = [27, 42, 60], jobs = new Map();
for (const [, [a, b, c]] of Object.entries(L.places)) { for (const n of [...a, ...b]) jobs.set(n, { cell: 200, yaws: [.42] }); for (const n of c) if (!jobs.has(n)) jobs.set(n, { cell: 100, yaws: [.42] }) }
for (const n of L.trees) jobs.set(n, { cell: 128, yaws: [0, 2.1] }); for (const n of L.small) jobs.set(n, { cell: 100, yaws: [.42] });
(async () => {
  fs.mkdirSync(RAW, { recursive: true }); fs.mkdirSync(OUT, { recursive: true }); const only = arg('only')?.split(',');
  const srv = spawn('node', [path.join(ROOT, 'tools/dev-server.cjs'), '--port', PORT], { stdio: 'ignore' }), b = await require('playwright').chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const open = async () => { const p = await b.newPage(); p.on('pageerror', e => console.log('page:', e.message)); await p.goto(`http://localhost:${PORT}/tools/world-map-3d/minis/bake.html`); await p.waitForFunction('window.ready', null, { timeout: 40000 }); return p };
    await new Promise(r => setTimeout(r, 800)); const names = [...jobs.keys()].filter(n => only ? only.includes(n) : !fs.existsSync(`${RAW}/${n}.json`)); let i = 0;
    await Promise.all([0, 1, 2].map(async () => { const p = await open(); while (i < names.length) { const n = names[i++], j = jobs.get(n), t = Date.now(); try { const r = await p.evaluate(([n, o]) => shoot(n, o), [n, { ...j, pitches: PITCH }]); fs.writeFileSync(`${RAW}/${n}.json`, JSON.stringify({ cell: j.cell, ...r })); console.log(n, r.size.toFixed(1) + ' m', Date.now() - t, 'ms') } catch (e) { console.log('✗', n, e.message.split('\n')[0]) } } }));
  } finally { await b.close(); srv.kill() }
  const r = spawnSync('python3', [path.join(__dirname, 'sheet.py'), RAW, OUT, path.join(ROOT, 'data/world-r20/minis.json'), ...jobs.keys()], { stdio: 'inherit' }); process.exit(r.status);
})();
