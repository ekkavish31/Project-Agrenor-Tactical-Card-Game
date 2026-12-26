/* node tools/e2e-prologue-3d.cjs [--from <step id>] [--until <step id>] [--minutes 6] [--snaps <folder=/tmp/prologue-3d>] [--real-fights] [--shots]
   Plays the prologue in the 3D (R20) village, the way the game opens now, on a machine WITHOUT a graphics card (Master Audit sections 4 and 5).
   The older bots (e2e-prologue-steps, e2e-autoplay-run) run out of time there: every 3D frame is drawn by the processor.
     · the 3D page is the real one (paths, doors, ◆, locks), only its picture is off: V3D.lite, 64 px textures, render() does nothing unless a picture is asked for
     · walking follows the real path (V3D.NAV) but skips along it · doors are the real doors (V3D.askEntry), so Story.placeLock answers like for a player
     · fights are answered with a win (how they play is another check: tools/check-battle-scene.cjs, tools/simulate-flat.cjs) — --real-fights lets the game's Auto play them
     · what the developer autoplay (DevWindow.fast) cannot do is done here with the game's own actions: buy what is short, forge, invite Kier, sleep, sell, admit to the ward
   Every step it reaches is printed with day · hour · materials · coins · HP, and its save is kept in <snaps>/<step>.json: --from <step> continues there (a new code version can replay one step in a minute).
   Exit code 1 = page error, or a step that did not move for 90 s (a dead end for a player, or a gap of this bot: look at the picture <snaps>/stuck.jpg before calling it a bug). */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const argv = process.argv, arg = (k, d) => { const i = argv.indexOf(k); return i > 0 ? argv[i + 1] : d }, has = k => argv.includes(k);
const FROM = arg('--from'), UNTIL = arg('--until', 'done'), MIN = +arg('--minutes', 6), SNAPS = arg('--snaps', '/tmp/prologue-3d'), REAL = has('--real-fights'), SHOTS = has('--shots');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.glb': 'model/gltf-binary' };
const missing = new Set(), server = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html'; const f = path.join(ROOT, u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { missing.add(u); r.writeHead(404, { 'content-type': 'text/plain' }); return r.end('404') } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
const wait = ms => new Promise(r => setTimeout(r, ms));

/* runs in every page and frame before its scripts */
function light() {
  if (top === window) { try { localStorage.setItem('fernvale-view-v1', '3d') } catch (e) { } }
  /* a 3D room (village-place.html): the picture is off in the same way, the rules go on */
  if (location.pathname.endsWith('/village-place.html')) { const t = setInterval(() => { const R = window.Place3D?.room; if (!R?.frame) return; clearInterval(t); const draw = R.frame; R.frame = (...a) => { if (top.__draw) return draw(...a) } }, 200); return }
  if (!location.pathname.endsWith('/village-3d.html')) return;
  const u = new URL(location.href); if (u.searchParams.get('q') !== 'low') { u.searchParams.set('q', 'low'); history.replaceState(null, '', u) }
  const bitmap = window.createImageBitmap.bind(window); window.createImageBitmap = (img, ...a) => img instanceof Blob && a.length <= 1 ? bitmap(img, { ...a[0], resizeWidth: 64, resizeHeight: 64 }) : bitmap(img, ...a);
  const t = setInterval(() => { if (!window.V3D || !window.__townDrawnAt) return; clearInterval(t); V3D.lite(true); V3D.R.setPixelRatio(.25); const R = V3D.R, draw = R.render.bind(R); R.render = (...a) => { if (top.__draw) return draw(...a) } }, 300);
}
/* runs once in the game page: skips along every path the hero walks and, unless --real-fights, answers each fight */
function quick(fake) {
  const seen = new WeakSet();
  const visit = w => { for (let i = 0; i < w.frames.length; i++) { const f = w.frames[i]; try { f.document } catch (e) { continue }
    try { if (f.eval('typeof path!=="undefined"&&Array.isArray(path)&&typeof hero!=="undefined"?path.length:0') > 4) f.eval('(()=>{const q=path[path.length-3];hero.u=q.u;hero.v=q.v;path=path.slice(-2)})()') } catch (e) { }
    if (fake && f.TownBattle?.active?.() && !seen.has(f)) { seen.add(f); f.setTimeout("parent.postMessage({type:'agrenor-battle',outcome:'win',hp:" + Math.max(20, Math.round(s.hp * .8)) + ",kills:3,turns:5,party:[],goal:'',stat:null},'*')", 1500) } visit(f) } };
  setInterval(() => { try { visit(window) } catch (e) { } }, 250);
}
(async () => {
  fs.mkdirSync(SNAPS, { recursive: true }); await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-background-timer-throttling'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(), errors = [];
  p.on('pageerror', e => errors.push(e.message.slice(0, 200))); p.on('dialog', d => d.accept().catch(() => { }));   // sleeping asks with confirm()
  await p.route(/\.(mp3|ogg|wav|m4a|mp4|webm)(\?|$)/, r => r.abort()); await p.addInitScript(light);
  if (FROM) { const f = path.join(SNAPS, FROM + '.json'); if (!fs.existsSync(f)) { console.log('no save for step "' + FROM + '" in ' + SNAPS + ' — run without --from first'); process.exit(2) }
    const kv = JSON.parse(fs.readFileSync(f, 'utf8')); await p.goto(BASE + 'x-none'); await p.evaluate(kv => { localStorage.clear(); for (const k in kv) localStorage.setItem(k, kv[k]) }, kv) }
  await p.goto(BASE + 'index.html?skipTitle=1', { waitUntil: 'commit' });
  const town = () => p.frames().find(f => /village-3d\.html/.test(f.url())), sceneOf = () => p.evaluate(() => VillageTown.getScene());
  for (let i = 0; i < 90 && !await town()?.evaluate(() => !!window.V3D && !!window.__townDrawnAt).catch(() => 0); i++) await wait(1000);
  await wait(1500); await p.evaluate(quick, !REAL);
  const now = () => p.evaluate(() => { const st = Story.state(), id = st.mode === 'active' ? Story.steps[st.i].id : st.mode, m = s.village.materials, w = s.village.work || {};
    return { id, talk: st.mode === 'active' ? Story.steps[st.i].talk || '-' : '-', d: st.data?.[id] || {}, m: { wood: m.wood || 0, coal: m.coal || 0, iron: m.iron || 0 }, shape: w.shape || 0, heat: w.heat || 0, scene: VillageTown.getScene(), stamina: s.stamina,
      busy: !!(Cutscene?.isPlaying?.() || document.querySelector('dialog[open],#gtour,#questAnnouncement,#itemGet,.ck-reveal,#vsv,#storyBattle,#tipCard')),
      line: `day ${s.day} ${String(s.minutes / 60 | 0).padStart(2, 0)}:${String(s.minutes % 60 | 0).padStart(2, 0)} · iron ${m.iron} coal ${m.coal} wood ${m.wood} food ${m.food} · ◉ ${s.village.coins} · st ${Math.round(s.stamina)} · hp ${s.hp}/${s.maxHp}` } });
  const enter = async key => {   // through the real 3D door; '' = in, else what the game answered
    if (await sceneOf() !== 'town') { await p.evaluate(() => VillageTown.open()); await wait(1200) }
    if (!await town().evaluate(key => { const P = V3D.PLACES.find(P => P.key === key || P.loc?.id === key); if (!P) return false; path = []; V3D.H.x = P.stand[0]; V3D.H.z = P.stand[1]; V3D.askEntry(P); setTimeout(() => { if (document.getElementById('confirm')?.open) document.getElementById('entryYes').click() }, 500); return true }, key)) return 'no place ' + key;
    for (let i = 0; i < 12; i++) { await wait(400); if (await sceneOf() !== 'town') { await wait(900); return '' } } return 'closed: ' + await p.evaluate(() => (document.querySelector('#gtour')?.innerText || '').replace(/\s+/g, ' ').slice(0, 160)) };
  const room = () => p.frames().find(f => /place-interior/.test(f.url())), room3d = () => p.frames().find(f => /village-place/.test(f.url())), press = (f, t) => f?.evaluate(t => { const b = [...document.querySelectorAll('button')].find(b => b.offsetWidth > 10 && !b.disabled && b.innerText.includes(t)); b?.click(); return !!b }, t);
  const go = async key => { const sc = await sceneOf(); if (sc === 'place:' + key || sc === 'place:in:' + key) return true; const why = await enter(key); if (why) console.log('   ' + key + ' — ' + why); return !why };
  const buy = short => p.evaluate(short => short.map(k => { let ok; for (let i = 0; i < 3; i++) ok = buyMaterial(k); return k + (ok ? ' ✓' : ' ✗') }).join(' '), short);
  let asked = 0, slept = 0;
  const HAND = {   // steps the developer autoplay cannot finish
    async chestLesson() { if (await go('home')) await p.evaluate(() => { for (const k of ['wood', 'coal', 'iron']) if (transferMaterial(k, true)) { save(); break } }) },
    async deckLesson() { if (await go('home')) await p.evaluate(() => { const t = s.village.tacticDecks ||= {}; (t.combat ||= {}).thunder = 1; save() }) },   // the deck screen itself is not played here
    async lanterns(n) { const short = ['wood', 'coal'].filter(k => n.m[k] < 3 - (n.d.n || 0)); if (short.length) { if (await go('market')) console.log('   bought ' + await buy(short)) } else if (await go('forge')) await p.evaluate(() => runPlaceAction('lantern')) },
    async craft(n) { if (n.stamina < 15) { if (await go('home')) await p.evaluate(() => runPlaceAction('sleep')); return }
      const short = n.shape || n.heat ? [] : Object.entries({ iron: 2, coal: 1, wood: 1 }).filter(([k, q]) => n.m[k] < q).map(x => x[0]);
      if (short.length) { if (await go('market')) console.log('   bought ' + await buy(short)) } else if (await go('forge')) await p.evaluate(a => runPlaceAction(a), n.shape >= 100 ? 'water' : n.heat >= 30 ? 'forge' : 'smelt') },
    async hire() { const f = town(); if (await f?.evaluate(() => { const b = document.querySelector('#npcTalk:not([hidden]) [data-join]:not([hidden])'); b?.click(); return !!b })) return; if (await press(room(), 'ชวน')) return; const inside = await f?.evaluate(() => TownNPC.list().find(x => x.id === 'kier')?.inside || ''); if (inside) { if (await sceneOf() === 'town') await go(inside); else if (Date.now() - asked > 5000) { asked = Date.now(); await room()?.evaluate(() => { const b = [...document.querySelectorAll('button,[data-act]')].find(b => b.offsetWidth > 10 && /เคียร์/.test(b.innerText)); b?.click() }) } return }
      if (await sceneOf() !== 'town') { await p.evaluate(() => VillageTown.open()); return } if (Date.now() - asked > 9000) { asked = Date.now(); await f.evaluate(() => TownQuest.guide()) } },
    async sleep2() { if (Date.now() - slept > 15000 && await go('home')) { slept = Date.now(); await p.evaluate(() => runPlaceAction('sleep')) } },
    async sell() { if (await go('market')) await p.evaluate(() => { const x = s.inventory.find(x => x.id !== s.equipped); if (x) sellItem(x.id); else SellCards.sell('material', 'iron') }) },
    async raid() { await p.evaluate(() => [...document.querySelectorAll('#storyTracker button')].find(b => /ปกป้อง/.test(b.innerText))?.click()) },
    async potions() { if (await go('healer')) { await wait(2500); await room3d()?.evaluate(() => use(0, 'potion')) } },
    async prep() { if (await go('market')) await buy(['food']) },
    async hospital() { if (await go('healer')) { await wait(2500); const f = room3d(); await f?.evaluate(() => use(1, 'ward')); await wait(700); await press(f, 'ฝากรักษา') } }
  };
  HAND.sibSword = HAND.craft; HAND.sellLoot = HAND.sell; HAND.rest = HAND.sleep1 = HAND.sleep2;
  const t0 = Date.now(); let last = '', at = Date.now(), esc = 0, stuck = '', tries = 0; const bot = on => p.evaluate(on => { if (!!DevWindow.mode() !== on) on ? DevWindow.fast() : DevWindow.stop() }, on);
  const picture = async name => { await p.evaluate(() => { window.__draw = 1 }); await wait(1500); await p.screenshot({ path: path.join(SNAPS, name + '.jpg'), type: 'jpeg', quality: 75, timeout: 25000 }).catch(() => { }); await p.evaluate(() => { window.__draw = 0 }) };
  while (Date.now() - t0 < MIN * 60000) {
    const n = await now(); if (n.id !== last) { console.log(String((Date.now() - t0) / 1000 | 0).padStart(4) + ' s  ' + n.id.padEnd(12) + n.line); last = n.id; at = Date.now(); tries = 0;
      fs.writeFileSync(path.join(SNAPS, n.id + '.json'), await p.evaluate(() => { try { save() } catch (e) { } return JSON.stringify(Object.fromEntries(Object.entries(localStorage).filter(([k]) => !k.startsWith('projectA.tm.')))) })); if (SHOTS) await picture(n.id) }
    if (n.id === UNTIL || n.id === 'done') break; if (Date.now() - at > 90000) { stuck = n.id; await picture('stuck'); break }
    if (Date.now() - at > 20000 && Date.now() - esc > 10000) { esc = Date.now(); await p.keyboard.press('Escape'); await wait(500); await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.offsetWidth > 10 && b.innerText.trim() === 'กลับไปเล่น')?.click()) }   // the autoplay leaves the card book open after the bread · with nothing open Escape brings the menu: closed again
    // the outdoor plot of the contest pumpkin comes first on day 2: the autoplay does it, then this bot takes the bed
    // the autoplay can step into an optional cave (area map) on the way: the bot takes its exit button
    if (Date.now() - at > 40000) for (const f of p.frames()) await press(f, 'ออกจากพื้นที่').catch(() => 0);
    // inside a room (place-interior) the tracker's walk button only says "you are here": the bot clicks the person's row, like a player clicking the person
    if (n.scene.startsWith('place:in:') && !n.busy && await room()?.evaluate(id => { const e = document.querySelector('#inHud .who [data-id="' + id + '"]'); e?.click(); return !!e }, n.talk)) { await bot(false); await wait(4000); continue }
    if (HAND[n.id] && !n.busy && !(n.id === 'sleep2' && Date.now() - at < 25000)) { await bot(false); await HAND[n.id](n).catch(e => console.log('   ' + n.id + ' ' + e.message.slice(0, 120))); if (++tries === 40) console.log('   40 tries in ' + n.id); await wait(700) } else { await bot(true); await wait(700) }
  }
  console.log((await now()).line); if (missing.size) console.log('404: ' + [...missing].filter(x => x !== '/x-none' && x !== '/favicon.ico').length + ' files'); if (errors.length) console.log('page errors:\n  ' + [...new Set(errors)].join('\n  '));
  console.log(stuck ? 'STUCK at ' + stuck + ' · ' + SNAPS + '/stuck.jpg' : errors.length ? 'FAIL' : last === UNTIL || last === 'done' ? 'PASS (reached ' + last + ')' : 'TIME UP at ' + last + ' — go on with --from ' + last); await b.close(); process.exit(stuck || errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2) });
