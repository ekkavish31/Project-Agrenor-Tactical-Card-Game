#!/usr/bin/env node
/* v98.1492 · BATCH RENDER of 3D models with the village camera — many models × 4 directions in one run (step ① of the 3D Fernvale plan).

   node tools/render-3d-batch.cjs <model or folder>… [options]
     a model  = X.glb / X.glb.gz / X.gltf (its boxes: X.site.json or site.json beside it · else the glTF extras · else measured from the meshes)
     a folder = every model in it (not recursive)
   options
     --group "<name>"     picker group of the props (default: the folder name)
     --name "<prefix>"    Thai/English name prefix (default: the model file name)
     --dirs 0,90,180,270  directions to render (default all four)
     --building           render as a BUILDING (anchor = main door) instead of a prop (anchor = ground centre)
     --out <dir>          where the pictures go (default assets/village-town/props-3d · the ASSET repo checkout)
     --manifest <file>    manifest to update (default js/props-3d-data.js · items replaced by id, others kept)
     --copy-model         also copy the model (+ site.json) next to its pictures (a model inside assets/ is referenced where it
                          is; one from elsewhere keeps glb: null unless copied)
     --ppu 110 (props) / 55 (buildings) --pr 2 --q 0.9 --exp 1.55 --hemi 1.7 --sun 3   camera / light (defaults = Hotel V5, js/building-3d.js)
     --dry                render and report, write nothing

   SHARED ATLAS: models are served over http with their own folder as the base, so a .gltf/.glb whose images point to an external file
   (e.g. "../atlas/agrenor-atlas-0.png") loads it — the folder tree beside the model is served as is.
   Pictures: <out>/<id>/<id>-<deg>.webp. A prop picture's anchor pixel (cam.ax, cam.ay) = the model's ground centre; the editor
   (js/prop-3d.js) puts that pixel on the piece's ground point and builds its red / blue frames from the same boxes. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2), opt = { dirs: [0, 90, 180, 270], out: path.join(ROOT, 'assets/village-town/props-3d'), manifest: path.join(ROOT, 'js/props-3d-data.js') }, srcs = [];
for (let i = 0; i < args.length; i++) {
 const a = args[i], v = () => args[++i];
 if (a === '--group') opt.group = v(); else if (a === '--name') opt.name = v(); else if (a === '--dirs') opt.dirs = v().split(',').map(Number).filter(n => [0, 90, 180, 270].includes(n));
 else if (a === '--building') opt.building = true; else if (a === '--out') opt.out = path.resolve(v()); else if (a === '--manifest') opt.manifest = path.resolve(v());
 else if (a === '--copy-model') opt.copy = true; else if (a === '--dry') opt.dry = true;
 else if (['--ppu', '--pr', '--q', '--exp', '--hemi', '--sun'].includes(a)) opt[a.slice(2)] = +v();
 else if (a === '-h' || a === '--help') { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]); process.exit(0) }
 else srcs.push(path.resolve(a));
}
if (!srcs.length) { console.log('usage: node tools/render-3d-batch.cjs <model or folder>… [--group …] [--dirs …] [--building] [--dry]  (-h for all)'); process.exit(1) }
const isModel = f => /\.(glb|glb\.gz|gltf)$/i.test(f);
const models = srcs.flatMap(s => fs.statSync(s).isDirectory() ? fs.readdirSync(s).filter(isModel).sort().map(f => path.join(s, f)) : [s]).filter(isModel);
if (!models.length) { console.log('✗ no .glb / .glb.gz / .gltf found'); process.exit(1) }
const stem = f => path.basename(f).replace(/\.(glb\.gz|glb|gltf)$/i, '');
const idOf = f => stem(f).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
function siteOf(f) {
 for (const p of [path.join(path.dirname(f), stem(f) + '.site.json'), path.join(path.dirname(f), 'site.json')]) if (fs.existsSync(p)) { try { const j = JSON.parse(fs.readFileSync(p, 'utf8')); if (Array.isArray(j.blocks)) return { file: p, json: j } } catch (e) { console.log('⚠ ' + p + ': ' + e.message) } }
 return null;
}
/* manifest in / out (a small JS file: window.PROPS_3D = {…}) */
function readManifest() {
 if (!fs.existsSync(opt.manifest)) return { v: 1, items: [] };
 const w = {}; new Function('window', fs.readFileSync(opt.manifest, 'utf8'))(w);
 return w.PROPS_3D && Array.isArray(w.PROPS_3D.items) ? w.PROPS_3D : { v: 1, items: [] };
}
function writeManifest(M) {
 const head = fs.existsSync(opt.manifest) ? (fs.readFileSync(opt.manifest, 'utf8').match(/^\/\*[\s\S]*?\*\/\n/) || [''])[0] : '/* 3D props · written by tools/render-3d-batch.cjs */\n';
 M.items.sort((a, b) => String(a.group).localeCompare(String(b.group)) || a.id.localeCompare(b.id));
 if (M.buildings) M.buildings.sort((a, b) => a.id.localeCompare(b.id));
 const line = x => '  ' + JSON.stringify(x);   /* one model per line: small diffs when one model is rendered again */
 const body = '{ "v": 1,\n "items": [\n' + M.items.map(line).join(',\n') + '\n ]' + (M.buildings ? ',\n "buildings": [\n' + M.buildings.map(line).join(',\n') + '\n ]' : '') + '\n}';
 fs.writeFileSync(opt.manifest, head + 'window.PROPS_3D = ' + body + ';\n');
}
const rel = p => path.relative(ROOT, p).split(path.sep).join('/');

/* http: /repo/… = the repository · /m/<n>/… = the folder of model n (external textures resolve against it) */
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.gz': 'application/gzip' };
const server = http.createServer((q, r) => {
 const u = decodeURIComponent(q.url.split('?')[0]); let f = null;
 if (u === '/' || u === '/page') f = path.join(__dirname, 'render-3d-batch.html');
 else if (u.startsWith('/repo/')) f = path.join(ROOT, u.slice(6));
 else { const m = /^\/m\/(\d+)\/(.*)$/.exec(u); if (m && models[+m[1]]) f = path.join(path.dirname(models[+m[1]]), m[2]) }
 if (!f || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end() }
 r.writeHead(200, { 'content-type': T[path.extname(f).toLowerCase()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
server.listen(0, async () => {
 let chromium; try { ({ chromium } = require('playwright')) } catch (e) { console.log('✗ playwright missing'); process.exit(1) }
 const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 let bad = 0;
 try {
  const page = await b.newPage(); page.on('pageerror', e => console.log('  page error: ' + e.message));
  await page.goto('http://localhost:' + server.address().port + '/page'); await page.waitForFunction('window.READY && window.Building3D', null, { timeout: 60000 });
  const M = readManifest(); if (opt.building) M.buildings = M.buildings || [];
  for (let n = 0; n < models.length; n++) {
   const f = models[n], id = idOf(f), site = siteOf(f), t0 = Date.now();
   if (!id) { console.log('✗ ' + f + ': no usable id'); bad++; continue }
   try {
    const res = await page.evaluate(job => window.renderJob(job), { url: '/m/' + n + '/' + path.basename(f), base: '/m/' + n + '/', site: site?.json || null, dirs: opt.dirs, mode: opt.building ? 'building' : 'prop', ppu: opt.ppu || (opt.building ? 55 : 110), pr: opt.pr, q: opt.q, exp: opt.exp, hemi: opt.hemi, sun: opt.sun });
    const dir = path.join(opt.out, id), dirs = {};
    if (!opt.dry) fs.mkdirSync(dir, { recursive: true });
    for (const o of res.out) {
     const file = path.join(dir, id + '-' + o.deg + '.webp');
     if (!opt.dry) fs.writeFileSync(file, Buffer.from(o.webp.split(',')[1], 'base64'));
     dirs[o.deg] = { file: rel(file), cam: o.cam };
    }
    let glb = path.resolve(f).startsWith(path.join(ROOT, 'assets') + path.sep) ? rel(f) : null;   /* a model already in the asset repo is referenced where it is */
    if (opt.copy && !opt.dry) {
     const raw = fs.readFileSync(f), gz = /\.gz$/i.test(f) ? raw : zlib.gzipSync(raw, { level: 9 }), name = /\.gltf$/i.test(f) ? path.basename(f) : id + '.glb.gz';
     fs.writeFileSync(path.join(dir, name), /\.gltf$/i.test(f) ? raw : gz); glb = rel(path.join(dir, name));
     fs.writeFileSync(path.join(dir, 'site.json'), JSON.stringify(res.site, null, 1) + '\n');
    }
    const name = (opt.name ? opt.name + ' ' : '') + (site?.json?.name ? String(site.json.name).replace(/^.*·\s*/, '') : stem(f));
    const rec = { id, name, group: opt.group || path.basename(path.dirname(f)), glb, foot: res.foot, site: { blocks: res.site.blocks || [], floors: res.site.floors || [], doors: res.site.doors || [] }, dirs };
    if (res.site.auto) rec.site.auto = true;
    const L = opt.building ? M.buildings : M.items, k = L.findIndex(x => x.id === id);
    if (k >= 0) L[k] = rec; else L.push(rec);
    console.log('✓ ' + id + ' · ' + res.out.map(o => o.deg + '° ' + o.w + '×' + o.h).join(' · ') + ' · blocks ' + rec.site.blocks.length + (res.site.auto ? ' (measured)' : '') + ' · ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
   } catch (e) { bad++; console.log('✗ ' + id + ': ' + (e.message || e).split('\n')[0]) }
  }
  if (!opt.dry) { writeManifest(M); console.log('→ ' + rel(opt.manifest) + ' (' + M.items.length + ' props' + (M.buildings ? ' · ' + M.buildings.length + ' buildings' : '') + ')') }
 } finally { await b.close(); server.close() }
 process.exit(bad ? 1 : 0);
});
