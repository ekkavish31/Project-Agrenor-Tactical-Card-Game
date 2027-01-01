/* Compares the drawn size of every character pose with that character's own standing picture (same view), and front with rear.
   It WARNS, it does not fail: a crouch or a raised arm is a real difference, so a person decides.
     node tools/test-pose-sizes.cjs            what changed by more than 5% since the sizes were last looked at
     node tools/test-pose-sizes.cjs --all      every pose's numbers
     node tools/test-pose-sizes.cjs --accept   after looking at the pictures: keep today's sizes as the accepted ones
   Accepted sizes: data/pose-sizes.json. Size = square root of the figure's area, 100 = the standing picture. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const ROOT = path.join(__dirname, '..'), at = p => path.join(ROOT, p), OUT = at('data/pose-sizes.json'), LIMIT = 5;
const has = p => fs.existsSync(at(p)), T = 'assets/tactics/', N = 'assets/village-town/npc/';
const VIEWS = { front: 'sw', rear: 'ne' }, POSES = ['guard', 'hit', 'windup', 'strike'], ROWS = ['sword', 'thrust', 'hammer', 'spear'];

function size(img, box = [0, 0, img.width, img.height]) {
  const c = createCanvas(192, 192), g = c.getContext('2d'); g.drawImage(img, ...box, 0, 0, 192, 192);
  const d = g.getImageData(0, 0, 192, 192).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 110) n++; return Math.sqrt(n);
}
const median = a => [...a].sort((x, y) => x - y)[a.length >> 1];

function poses() {   /* id → { view → { stand, poses: { name: [file, box] } } } */
  const out = {}, put = (id, view, name, files) => { files = files.filter(f => has(f[0])); if (files.length) ((out[id] ||= {})[view] ||= {})[name] = files };
  global.window = global.window || {}; require(at('js/asset-manifest-play.js')); const walks = window.ASSET_MANIFEST.studioAllyWalks || {};
  for (const id of fs.readdirSync(at(N))) for (const [view, d] of Object.entries(VIEWS)) {
    put(id, view, 'stand', [[`${N}${id}/${d}-stand.webp`]]);
    const w = walks[id]?.[d.toUpperCase()]?.frames?.map(f => [f.src]) || Array.from({ length: 12 }, (_, i) => [`${N}${id}/${d}-walk${i + 1}.webp`]); put(id, view, 'walk', w);
    for (const p of POSES) put(id, view, p, [[`${T}${id}_${d}_${p}.webp`]]);
    ROWS.forEach((row, r) => ['windup', 'strike'].forEach((p, c) => put(id, view, `${row} ${p}`, [[`${T}companion-attacks/${id}.webp`, [c + (view === 'rear' ? 2 : 0), r]]])));
    const dir = `${T}companion-attacks/${id}/`; if (has(dir)) for (const f of fs.readdirSync(at(dir)).filter(f => f.endsWith('.webp'))) { const b = f.replace('.webp', ''), rear = /-ne(-|$)/.test(b); if (rear === (view === 'rear')) put(id, view, b.replace(/-(ne|sw)/, ''), [[dir + f]]) }
  }
  const vm = require('vm'), w = { localStorage: { getItem: () => null, setItem() { } }, ASSET_MANIFEST: window.ASSET_MANIFEST, console }; w.window = w.globalThis = w; vm.createContext(w);
  for (const f of ['js/tactics-sprites.js', 'js/hero-variant.js']) vm.runInContext(fs.readFileSync(at(f), 'utf8').replace(/^const TACTICS_SPRITES/m, 'var TACTICS_SPRITES'), w);
  for (const id of ['male', 'female']) for (const [view, d] of Object.entries(VIEWS)) {
    const D = w.HeroVariant.tableFor(id).directions[d.toUpperCase()], src = f => [].concat(f || []).map(x => [(x.src || x).split('?')[0]]);
    put('hero-' + id, view, 'stand', src(D.idle)); put('hero-' + id, view, 'walk', src(D.walk)); for (const p of POSES) put('hero-' + id, view, p, src(D[p]));
    const base = `assets/characters/hero-${id}/`; if (has(base)) for (const s of ['attack', 'cast', 'stance', 'victory', 'village', 'idle']) if (has(base + s)) for (const f of fs.readdirSync(at(base + s))) {
      if (!/\.webp$/.test(f) || /-grip\.webp$/.test(f)) continue; const b = f.replace('.webp', ''), rear = /-ne(-|$)/.test(b);
      if (rear === (view === 'rear')) put('hero-' + id, view, `${s}/${b.replace(/-(ne|sw)(?=-|$)/, '')}`, [[base + s + '/' + f]]) }
  }
  return out;
}

(async () => {
  const P = poses(), now = {}, cache = new Map(), img = f => { if (!cache.has(f)) cache.set(f, loadImage(at(f))); return cache.get(f) };
  const of = async L => median(await Promise.all(L.map(async ([f, cell]) => { const i = await img(f), z = i.width / 4; return size(i, cell && [cell[0] * z, cell[1] * z, z, z]) })));
  for (const [id, V] of Object.entries(P)) for (const [view, L] of Object.entries(V)) {
    if (!L.stand) continue; const s = await of(L.stand), o = (now[id] ||= {})[view] = {};
    if (view === 'rear' && P[id].front?.stand) o.stand = Math.round(s / await of(P[id].front.stand) * 100);   /* standing rear against standing front */
    for (const [n, F] of Object.entries(L)) if (n !== 'stand') o[n] = Math.round(await of(F) / s * 100);
  }
  if (process.argv.includes('--accept')) { fs.writeFileSync(OUT, JSON.stringify(now, null, 1) + '\n'); return console.log('accepted', Object.keys(now).length, 'characters') }
  const old = JSON.parse(fs.readFileSync(OUT, 'utf8')), warn = []; let n = 0;
  for (const [id, V] of Object.entries(now)) for (const [view, L] of Object.entries(V)) for (const [p, k] of Object.entries(L)) {
    n++; const was = old[id]?.[view]?.[p]; if (process.argv.includes('--all')) console.log(id, view, p, k);
    if (was === undefined ? Math.abs(k - 100) > LIMIT : Math.abs(k - was) > LIMIT) warn.push(`${id} ${view} ${p}: ${k} (${was === undefined ? 'new, standing = 100' : 'was ' + was})`);
  }
  assert.ok(n > 200, 'pose pictures were found'); assert.ok(now['hero-male']?.rear?.walk && now['hero-female']?.front?.walk, 'both leads are measured');
  warn.forEach(w => console.log('⚠ look at', w)); console.log(`pose sizes: ${n} poses of ${Object.keys(now).length} characters · ${warn.length} to look at`);
})().catch(e => { console.error(e); process.exit(1) });
