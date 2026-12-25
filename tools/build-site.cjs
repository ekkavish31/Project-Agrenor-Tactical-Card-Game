#!/usr/bin/env node
/* v98.1441 · Build the playable site into _site/ (TODO 18).
   Used by .github/workflows/deploy-cloudflare.yml (Cloudflare Workers Static Assets, v98.1574) and deploy-pages.yml (GitHub Pages, v98.1443): everything except .git .github .claude dev archive _archive _site node_modules tools tests + SKIP_PATHS.
   Cloudflare refuses any file over 25 MiB and more than 20,000 files (free plan), so the build stops with a list if either limit is broken.
   Cloudflare settings: wrangler.jsonc · _headers · _redirects (guide: docs/CLOUDFLARE-TH.md).
   Local check: node tools/build-site.cjs --check  (counts and checks sizes, copies nothing) */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, '_site');
const SKIP = new Set(['.git', '.github', '.claude', 'dev', 'archive', '_archive', '_site', 'node_modules', '.wrangler', 'tools', 'tests', 'wrangler.jsonc']);
/* v98.1443 · lean site: folders the game never loads (paths from the repo root) — the source paintings of the intro video (~29 MB) */
const SKIP_PATHS = new Set(['assets/intro/story', 'assets/village-town/r18d-review', 'fernvale-r18d-review.html'])   /* R18 review page + its full-size models: the game loads the packed assets/village-town/3d-r18 */;
const SKIP_ANY = new Set(['_versions', '_archive', 'archive', 'source-hd']);   /* source-hd: full-size originals of the hero sprites, only listed in data/image-index.js; left out 23 Dec 2026, the site was near the 1 GB limit of Pages */
const MAX = 25 * 1024 * 1024, MAX_FILES = 20000, WARN_FILES = 16000, CHECK = process.argv.includes('--check');
/* v98.1474 · assets/ is the asset repo (ekkavish31/agrenor-assets), not part of this repo: fetch it when missing (Cloudflare / GitHub Actions build) */
if (!fs.existsSync(path.join(ROOT, 'assets', '.git')) && !(fs.existsSync(path.join(ROOT, 'assets')) && fs.readdirSync(path.join(ROOT, 'assets')).length)) {
  const r = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'fetch-assets.cjs'), '--ref', process.env.ASSETS_REF || 'main'], { stdio: 'inherit' });
  if (r.status) { console.error('✗ ดึง repo ภาพไม่ได้ (tools/fetch-assets.cjs)'); process.exit(1) }
}
/* 23 Dec 2026 · the town's 3D models go out packed under their own names, about half the size (Pages allows 1 GB). Their loaders look at the first bytes and unpack: js/glb-pack.js, used by js/town3d/scene.js loadModels and js/building-3d.js. */
const { pack } = require('./glb-pack.cjs'), MODEL = r => r.startsWith('assets/village-town/') && /\.glb(\.gz)?$/.test(r);
const packed = f => { const b = fs.readFileSync(f), p = pack(b); return p && p.length < b.length ? p : b };
const SKIP_IN_ASSETS = new Set(['.git', 'README.md']);   /* the asset repo's own files */
/* v98.1595 · the fingerprint of every file a 3D scene loads goes into js/town3d/fetch3d.js, so a player always gets the latest one whatever a cache still holds */
const OF_3D = r => /^data\/world-r20\//.test(r) || /^assets\/(village-town\/(3d|inside-r|battle-r18|hotel-v5|guild-v1)|terrain\/ground\/)/.test(r), prints = {}, PRINT_LINE = 'const VERSIONS = null;';
let files = 0, bytes = 0; const big = [];
function walk(dir, rel) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!rel && SKIP.has(e.name)) continue;
    if (rel === 'assets' && SKIP_IN_ASSETS.has(e.name)) continue;
    if (e.isDirectory() && SKIP_ANY.has(e.name)) continue;   /* v98.1455 MA12-5 · old versions / archives at any depth (assets/_versions 20 MB · assets/audio/bgm/_archive) — editor history only, the game never loads them */
    const src = path.join(dir, e.name), r = rel ? rel + '/' + e.name : e.name;
    if (SKIP_PATHS.has(r)) continue;
    if (e.isDirectory() || (e.isSymbolicLink() && fs.statSync(src).isDirectory())) { walk(src, r); continue }   /* v98.1474 · assets/ may be a link to a separate clone of the asset repo */
    if (!e.isFile() && !(e.isSymbolicLink() && fs.statSync(src).isFile())) continue;
    const zip = MODEL(r) ? packed(src) : null, size = zip ? zip.length : fs.statSync(src).size; files++; bytes += size;
    if (OF_3D(r)) prints[r] = require('crypto').createHash('sha256').update(zip || fs.readFileSync(src)).digest('hex').slice(0, 10);
    if (size > MAX) { big.push(`${(size / 1048576).toFixed(1)} MiB  ${r}`); continue }
    if (!CHECK) { const dst = path.join(OUT, r); fs.mkdirSync(path.dirname(dst), { recursive: true }); zip ? fs.writeFileSync(dst, zip) : fs.copyFileSync(src, dst) }
  }
}
if (!CHECK) fs.rmSync(OUT, { recursive: true, force: true });
walk(ROOT, '');
/* v98.1448 · the lean asset list of the game pages is rebuilt from the full one here, so the website never serves a stale copy (js/play-manifest.js) */
if (!CHECK) { fs.writeFileSync(path.join(OUT, 'js/asset-manifest-play.js'), require('./build-play-manifest.cjs').build(fs.readFileSync(path.join(ROOT, 'js/asset-manifest.js'), 'utf8'))) }
{ const f = 'js/town3d/fetch3d.js', code = fs.readFileSync(path.join(ROOT, f), 'utf8'), n = Object.keys(prints).length;
  if (!code.includes(PRINT_LINE) || !n) { console.error('✗ no place for the 3D fingerprints in ' + f + ' ("' + PRINT_LINE + '"), or no 3D files'); process.exit(1) }
  if (!CHECK) fs.writeFileSync(path.join(OUT, f), code.replace(PRINT_LINE, () => 'const VERSIONS = ' + JSON.stringify(prints) + ';')); console.log(`3D files with a fingerprint: ${n}`) }
console.log(`${CHECK ? 'checked' : 'built _site/'}: ${files} files · ${(bytes / 1048576).toFixed(0)} MiB`);
let bad = false;
if (big.length) { bad = true; console.error('✗ files over 25 MiB (Cloudflare refuses them) — shrink them or add their folder to SKIP:\n  ' + big.join('\n  ')) }
if (files > MAX_FILES) { bad = true; console.error(`✗ ${files} files — over the ${MAX_FILES} file limit of Cloudflare (free plan)`) }
else if (files > WARN_FILES) console.warn(`⚠ ${files} files — Cloudflare's free plan stops at ${MAX_FILES}`);
process.exit(bad ? 1 : 0);
