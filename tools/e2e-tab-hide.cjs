/* node tools/e2e-tab-hide.cjs [--mbps 25] [--hide 24] [--new]
   The player goes to another browser tab while the game loads (v98.1712). Checks that the title is not left before the 3D town has been drawn, and that the town goes on being drawn afterwards.
   Playwright keeps every page "visible", so this one talks to Chromium directly: two real tabs, the game's tab is really hidden (document.hidden, no animation frames, slow timers).
   Default: Continue with a small save. --new: New Game. About 100 s on a machine without a graphics card. Exit code 1 = the game opened on a town that was not drawn, or it never opened. */
'use strict';
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process'), ROOT = path.join(__dirname, '..');
const argv = process.argv, arg = (k, d) => { const i = argv.indexOf(k); return i > 0 ? +argv[i + 1] : d }, NEW = argv.includes('--new'), MBPS = arg('--mbps', 25), HIDE = arg('--hide', 24) * 1000, LIMIT = arg('--limit', 170) * 1000;
const wait = ms => new Promise(r => setTimeout(r, ms)), MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html'; const f = path.join(ROOT, u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/', dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tab-hide-'));
  const port = await new Promise(r => { const t = require('net').createServer().listen(0, () => { const p = t.address().port; t.close(() => r(p)) }) });   // not 0: with 0 Chromium calls itself automated (navigator.webdriver) and the game opens its old 2D test page
  const exe = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : require('playwright').chromium.executablePath();
  const chrome = spawn(exe, ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--window-size=640,420', '--mute-audio', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  const end = async (code, text) => { console.log(text); const gone = new Promise(r => chrome.once('exit', r)); chrome.kill('SIGKILL'); await Promise.race([gone, wait(3000)]); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }) } catch (e) { } process.exit(code) };
  let at; for (let i = 0; i < 100 && !at; i++) { await wait(200); at = await fetch('http://127.0.0.1:' + port + '/json/version').then(r => r.json()).then(j => j.webSocketDebuggerUrl).catch(() => '') }
  const ws = new WebSocket(at); await new Promise(r => { ws.onopen = r });
  let id = 0; const open = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data), p = open.get(m.id); if (m.method === 'Inspector.targetCrashed') end(1, '✗ the browser tab crashed (out of memory?)'); if (p) { open.delete(m.id); m.error ? p[1](Error(m.error.message)) : p[0](m.result) } };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { open.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params, sessionId })) });
  const tab = async () => { const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }), s = (m, p) => send(m, p, sessionId); await s('Runtime.enable'); await s('Inspector.enable');
    return { s, front: () => send('Target.activateTarget', { targetId }), ev: async x => (await Promise.race([s('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }), wait(30000)]).catch(() => null))?.result.value }   /* an answer can be lost while the page changes: ask again */ };
  const game = await tab(), other = await tab(); await game.front(); await game.s('Network.enable');
  if (!NEW) {   // a small save, made by the game itself
    await game.s('Page.navigate', { url: BASE + 'index.html?skipTitle=1' }); for (let i = 0; i < 60 && await game.ev("typeof s!=='undefined'&&!!s.village&&typeof save==='function'&&!!window.Story?.state?.()") !== true; i++) await wait(500);
    await game.ev("s.village.heroName='Arz';s.village.heroNames={male:'Arz',female:'Liz'};s.day=2;Story.state().mode='done';save();localStorage.setItem('project-a-started-v1','1')"); await game.s('Page.navigate', { url: 'about:blank' }) }
  await game.s('Network.emulateNetworkConditions', { offline: false, latency: 20, downloadThroughput: MBPS * 125000, uploadThroughput: 1e6 }); await game.s('Page.navigate', { url: BASE + 'index.html' });
  const act = NEW ? 'new' : 'continue'; for (let i = 0; i < 120 && await game.ev(`!!document.querySelector('[data-act=${act}]')`) !== true; i++) await wait(300); await wait(1500);
  await game.ev(`document.querySelector('[data-act=${act}]').click()`); await wait(1200); await other.front(); await wait(1000);
  if (await game.ev('document.hidden&&!navigator.webdriver') !== true) return end(1, '✗ the tab was not hidden: this browser cannot run the check');
  console.log('hidden for ' + HIDE / 1000 + ' s'); await wait(HIDE); await game.front(); console.log('back'); const t0 = Date.now(); let sent = 0;
  while (Date.now() - t0 < LIMIT) {
    const S = await game.ev(`(()=>{const w=document.querySelector('#villageTownLayer iframe')?.contentWindow,g=document.getElementById('gameLoading'),q=x=>document.querySelector(x);return{title:TitleScreen.active,gate:!!g&&!g.hidden&&g.classList.contains('gl-gate'),busy:!!g&&!g.hidden,story:!!q('.ts-story:not([hidden])'),name:!!q('.ts-name:not([hidden])'),stamp:!!w?.__townDrawnAt,drawn:w?.V3D?.drawn()||0}})()`);
    if (!S) { console.log('… no answer'); continue }
    if (S.gate) await game.ev("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))");
    else if (NEW && S.name && !sent++) await game.ev("document.querySelector('.ts-g[data-g=male]').click();document.querySelector('.ts-go').click()");
    else if (NEW && S.story && !S.name && !S.busy) await game.ev("document.querySelector('.ts-skip').click()");
    if (!S.title) {
      if (!S.stamp || S.drawn < 3) return end(1, `✗ the game opened ${Math.round((Date.now() - t0) / 1000)} s after coming back, but the town was not drawn (${S.drawn} pictures)`);
      for (let i = 0; i < 40; i++) { await wait(1000); const n = await game.ev("document.querySelector('#villageTownLayer iframe').contentWindow.V3D.drawn()"); if (n > S.drawn + 2) return end(0, `✓ opened ${Math.round((Date.now() - t0) / 1000)} s after coming back with the town drawn, and it goes on (${S.drawn} → ${n} pictures)`) }
      return end(1, '✗ the town stopped being drawn after the game opened') }
    await wait(300) }
  await end(1, '✗ the loading screen never ended · ' + await game.ev(`(()=>{const w=document.querySelector('#villageTownLayer iframe').contentWindow,g=document.getElementById('gameLoading');return JSON.stringify({hidden:document.hidden,screen:g.innerText.replace(/\\s+/g,' ').slice(0,80),mip:[...g.querySelectorAll('.mip-track')].map(e=>e.dataset.mipState||''),town:w.document.getElementById('loadText')?.textContent,drawn:w.V3D?.drawn(),stamp:w.__townDrawnAt,ui:UIPreload.done,townUi:w.UIPreload?.done,failed:w.Only3D?.failed})})()`));
})().catch(e => { console.error(e); process.exit(1) });
