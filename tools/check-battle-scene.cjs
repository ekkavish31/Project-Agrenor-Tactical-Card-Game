// Checks a battle place in the live 3D look (skill agrenor-battle-map): the map is valid, the place builds without errors in all 4 camera turns,
// the fight opens with every unit, and (with a number of seconds) plays on Auto. Leaves pictures to look at.
//   <scene> = a fixed scene, or a random field: wild:<biome>[:<poi>][:<seed>], e.g. wild:snow or wild:hills:mine:4102 · a fifth part = a field with a problem (js/tactic-fields.js): wild:forest::7:choke
//   node tools/check-battle-scene.cjs <scene> [picture folder=/tmp/battle] [seconds of Auto=0]      e.g. convoyPass /tmp/battle 60      (needs assets/)
//   VIEWS=0 (or 0,2) = only these camera turns, for a quick look · FIGHT=0 = no fight
// Without a graphics card the 3D is drawn by the processor: about 2 minutes for everything, half a minute with VIEWS=0 FIGHT=0. The times say nothing about a real machine.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [, , id = 'convoyPass', out = '/tmp/battle', auto = '0'] = process.argv, root = path.join(__dirname, '..'), SP = require('../js/set-pieces.js'), wild = id.startsWith('wild:') ? id.split(':') : null, sc = wild ? { biome: wild[1], poi: wild[2] || '', R: 7, seed: wild[3] || 4102 } : SP.get(id), file = id.replace(/:/g, '-');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(b) }) });
let bad = 0; const fail = (...a) => { bad++; console.log('FAIL', ...a) };
if (!sc) { console.log('FAIL no scene "' + id + '" in js/set-pieces.js'); process.exit(1) }
if (!wild) for (const e of SP.validate(sc)) fail('map:', e);
(async () => {
  fs.mkdirSync(out, { recursive: true }); await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/battle-field.html?look=r19&${wild ? 'seed=' + sc.seed : 'scene=' + id}&biome=${sc.biome}${sc.poi ? '&poi=' + sc.poi : ''}${wild?.[4] ? '&tf=' + wild[4] + ':' + sc.seed + ':3' : ''}&r=${sc.R}`;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async (name, size, query, rot = 0) => {   // a frame can take seconds without a graphics card
    const p = await b.newPage({ viewport: size }); p.setDefaultTimeout(120000); p.on('pageerror', e => fail(name, 'page error', e.message)); p.on('console', m => { if (/field-r19/.test(m.text())) fail(name, m.text().slice(0, 300)) });
    await p.addInitScript(r => { sessionStorage.setItem('agrenor-battle-turn', String(r * Math.PI / 2)); addEventListener('message', e => { if (e.data?.type === 'agrenor-battle-ready') window.__ready = 1; if (e.data?.type === 'agrenor-battle') window.__end = e.data.outcome }) }, String(rot));
    await p.goto(base + query, { waitUntil: 'commit' }); return p;
  };
  const built = p => p.waitForFunction(() => window.FieldR18?.ready || window.FieldR18?.failed, null, { timeout: 240000, polling: 500 }).then(() => p.evaluate(() => !!FieldR18.ready), () => false);
  const view = async rot => {   // the place alone, one camera turn
    const p = await open('view ' + rot, { width: 600, height: 400 }, '&one=1', rot);
    if (!wild && !await p.waitForFunction(id => window.FieldR19Scenes && (FieldR19Scenes[id] || true), id, { timeout: 60000 }).then(() => p.evaluate(id => !!FieldR19Scenes[id], id))) { fail('no dressing for "' + id + '" in js/field-r19-scenes.js'); return p.close() }
    if (!await built(p)) fail('view', rot, 'was not built');
    else { await p.waitForTimeout(1500); if (!await p.evaluate(() => !!window.FieldLive?.on)) fail('view', rot, 'shows the plain field'); await p.screenshot({ path: path.join(out, `${file}-view${rot}.jpg`), type: 'jpeg', quality: 90, timeout: 120000 }) }
    await p.close();
  };
  const fight = async () => {   // the real fight, with people and HUD
    const p = await open('fight', { width: 1500, height: 950 }, (process.env.MS ? '&ms=' + process.env.MS : '') + '&one=1&battle=1&embed=1&cine=0&party=kier:80:80:charge:10,bram:86:86:charge:10,luna:76:76:charge:10&hhp=160&hmax=160');
    await p.waitForFunction(() => window.__ready, null, { timeout: 200000, polling: 300 }).catch(() => fail('the fight did not open')); if (!await built(p)) fail('the fight shows the 2D field');
    await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('#fbSceneGo')?.click()); await p.waitForTimeout(2500); await p.screenshot({ path: path.join(out, file + '-fight.jpg'), type: 'jpeg', quality: 88, timeout: 120000 });
    const n = await p.evaluate(() => TownBattle.units()?.length), want = wild ? 5 : 1 + sc.allies.length + sc.enemies.length; if (wild ? n < want : n !== want) fail('units', n, 'of', want);
    if (+auto) {
      await p.evaluate(() => TownBattle.dev.auto(true)); const t0 = Date.now(); let end;
      while (!end && Date.now() - t0 < +auto * 1000) { await p.waitForTimeout(1500); end = await p.evaluate(() => { [...document.querySelectorAll('button')].filter(q => /^\s*(เข้าใจแล้ว|ต่อไป|ข้ามฉาก)/.test(q.textContent) && q.offsetParent).forEach(q => q.click()); return window.__end }) }
      await p.screenshot({ path: path.join(out, file + '-auto.jpg'), type: 'jpeg', quality: 88, timeout: 120000 }); console.log('Auto:', end ? 'ended, ' + end : 'still fighting after ' + auto + ' s');
    }
    await p.close();
  };
  await Promise.all((process.env.VIEWS || '0,1,2,3').split(',').map(Number).filter(r => r >= 0).map(view).concat(process.env.FIGHT === '0' ? [] : fight()));
  await b.close(); server.close(); console.log(bad ? bad + ' problems' : 'PASS', '· pictures in', out); process.exit(bad ? 1 : 0);
})();
