#!/usr/bin/env node
/* v98.1573 · Is the site at <url> the one in _site/? Checks what broke or could break on Cloudflare: the address / · page names that keep .html ·
   a missing file is 404 · cache headers · models and pictures arrive byte for byte.
   Usage: node tools/build-site.cjs && node tools/check-deploy.cjs https://agrenor.<account>.workers.dev
   Local: npx wrangler dev --port 8787  →  node tools/check-deploy.cjs http://localhost:8787 */
'use strict';
const fs = require('fs'), path = require('path');
const SITE = path.resolve(__dirname, '..', '_site'), base = (process.argv[2] || '').replace(/\/+$/, '');
if (!/^https?:\/\//.test(base)) { console.error('usage: node tools/check-deploy.cjs <site url>'); process.exit(2) }
const TRIES = 6, WAIT = 5000;   /* a new workers.dev address or version can take a moment to answer everywhere */
const get = p => fetch(base + p, { redirect: 'manual', cache: 'no-store' });
const same = (file, cache) => async r => {
  if (r.status !== 200) return 'status ' + r.status + (r.headers.get('location') ? ' → ' + r.headers.get('location') : '');
  if (!Buffer.from(await r.arrayBuffer()).equals(fs.readFileSync(path.join(SITE, file)))) return 'content differs from _site/' + file;
  const cc = r.headers.get('cache-control') || ''; return cache && !cc.includes(cache) ? 'cache-control is "' + cc + '", expected ' + cache : ''
};
const CHECKS = [
  ['/', same('index.html', 'no-cache')],
  ['/index.html', same('index.html', 'no-cache')],
  ['/village-town.html?town=fernvale', same('village-town.html', 'no-cache')],
  ['/js/game-version.js', same('js/game-version.js', 'no-cache')],
  ['/sw.js', same('sw.js', 'no-cache')],
  ['/assets/village-town/hotel-v5/Hotel-v5.glb.gz', same('assets/village-town/hotel-v5/Hotel-v5.glb.gz', 'max-age=600')],
  ['/assets/intro/agrenor-intro.mp4', same('assets/intro/agrenor-intro.mp4', 'max-age=600')],
  ['/assets/no-such-file.webp', async r => r.status === 404 ? '' : 'status ' + r.status + ', expected 404'],
];
(async () => {
  let bad = 0;
  for (const [p, check] of CHECKS) {
    let why = '';
    for (let i = 1; i <= TRIES; i++) {
      try { why = await check(await get(p)) } catch (e) { why = String(e.cause?.message || e.message) }
      if (!why) break;
      if (i < TRIES) await new Promise(ok => setTimeout(ok, WAIT))
    }
    console.log((why ? '✗ ' : '✓ ') + p + (why ? ' — ' + why : '')); if (why) bad++
  }
  console.log(bad ? `✗ ${bad} of ${CHECKS.length} checks failed` : `✓ ${CHECKS.length} checks passed · ${base}`); process.exit(bad ? 1 : 0)
})();
