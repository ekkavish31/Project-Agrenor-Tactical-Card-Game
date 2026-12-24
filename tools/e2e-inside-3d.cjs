/* node tools/e2e-inside-3d.cjs [--shots <dir>] [--only 1|2|3|4|5|6|7] [--place market|forge|home|guild|inn|temple|shop]
   v98.1583 · the 3D insides (js/place-3d.js) in the REAL game: index.html → 3D Fernvale → the place's door, on a late save.
     I1 the place (all of them, or --place) opens as a 3D room · no 2D scenery is downloaded for it · every stall keeps its actions · back to the town
     I2 a model that fails to load → the 2D map is back, with its ground and stalls
     I3 the setting '2d' keeps the 2D map
     I4 the guild: a villager's conversation window opens, Kier can be recruited, the hero stands still meanwhile
     I5 the inn: the counter opens Marta's window, the board opens the party panel, a room costs 10 coins and brings the morning; people stand in their places
     I6 the temple: Orla stands by the altar, a prayer heals once a day, an offering costs 25 coins and gives holy water, her window opens
     I7 the item shop: Vera is behind the counter, the shop window sells, a theft is an arrest or loot, an open case closes the shop, her window opens
   Software WebGL, about 1-4 minutes. Not in tools/run-tests.sh. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SAVE = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/saves/v98.1413-late.json'), 'utf8'));
const arg = n => (i => i > 0 ? process.argv[i + 1] : null)(process.argv.indexOf(n)), SHOTS = arg('--shots');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
const SCENERY = /assets\/(terrain\/ground\/(ice|snow|sand|basalt)|village-town\/(props|fountain|garden-pond)\.|generated-village\/farmprops|village-town\/decor\/market-stall)/;
let fails = 0; const ok = (c, t) => { console.log((c ? "✓ " : "✗ ") + t); if (!c) fails++; return c };
const until = async (f, s) => { for (let i = 0; i < s * 2; i++) { try { const v = await f(); if (v) return v } catch (e) { } await new Promise(r => setTimeout(r, 500)) } return null };

(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async view => { const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(); p.er = []; p.on('console', m => /place-3d/.test(m.text()) && console.log('  ' + m.text().slice(0, 300))); p.on('crash', () => console.log('  page crashed')); p.on('pageerror', e => p.er.push(e.message.slice(0, 160))); p.got = []; p.on('request', q => { const f = q.frame?.()?.url?.() || ''; if (/village-place/.test(f)) p.got.push(q.url()) });
    await p.goto(BASE + 'tools/fixtures/saves/v98.1413-late.json'); await p.evaluate(kv => { localStorage.clear(); for (const [a, v] of Object.entries(kv)) localStorage.setItem(a, v) }, { ...SAVE.keys, 'fernvale-view-v1': view }); return p };

  const PLACES = arg('--place') ? [arg('--place')] : ['market', 'forge', 'home', 'guild', 'inn', 'temple', 'shop'];
  const inGame = async () => {
    const p = await open('3d'); await p.goto(BASE + 'index.html?skipTitle=1');
    const town = () => p.frames().find(f => /village-3d\.html/.test(f.url())), room = () => p.frames().find(f => /village-place\.html/.test(f.url()));
    if (!ok(!!await until(() => town().evaluate(() => !!window.__townDrawnAt), 120), 'I1 the 3D town is up')) return;
    for (const id of PLACES) {
      p.got.length = 0;
      await town().evaluate(id => { V3D.lite(true); const P = V3D.PLACES.find(P => P.key === id); V3D.H.x = P.stand[0]; V3D.H.z = P.stand[1]; V3D.askEntry(P) }, id);
      await until(() => town().evaluate(() => { const y = document.getElementById('entryYes'); y?.click(); return !!y }), 5);
      const up = await until(() => room().evaluate(id => !!(PLACE === id && window.Place3D?.room && window.PLACE_VIEW), id), 90);
      if (!ok(!!up, `I1 ${id}: the door leads into the 3D room · ` + (room()?.url().split('/').pop() || 'no place frame'))) continue;
      const bad = p.got.filter(u => SCENERY.test(u)); ok(!bad.length, `I1 ${id}: no 2D scenery downloaded` + (bad.length ? ': ' + bad.slice(0, 4).map(u => u.split('/').pop()) : ''));
      if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.waitForTimeout(4000); await p.screenshot({ path: `${SHOTS}/${id}-in-game.jpg`, type: 'jpeg', quality: 88, timeout: 60000 }) }
      ok(await room().evaluate(() => M.stations.every(s => { const d = door(s); return s.actions.length && !blocked(d.u, d.v) })), `I1 ${id}: every service keeps its actions, the spot in front is free`);
      await p.evaluate(() => window.VillageTown.open());
      ok(!!await until(() => p.evaluate(() => document.querySelectorAll('#villageTownLayer iframe')[1]?.hidden), 20), `I1 ${id}: back to the town`);
    }
    ok(!p.er.length, 'I1 no page error' + (p.er.length ? ': ' + p.er.slice(0, 3).join(' | ') : ''));
  };
  const broken = async () => {
    const p = await open('3d'); await p.route(/inside-r(18|20)\/inside-equipment/, r => r.abort()); await p.goto(BASE + 'village-place.html?place=market');
    ok(!!await until(() => p.evaluate(() => window.Place3D === null && !document.getElementById('world3d') && !window.PLACE_VIEW), 90), 'I2 a lost model puts the 2D map back');
    await p.waitForTimeout(4000); const g = p.got.map(u => u.split("?")[0]);
    ok(['market-stall-red.webp', 'market-stall-blue.webp', 'cobble.webp'].every(n => g.some(u => u.endsWith(n))), 'I2 the 2D map has its pictures'); ok(!p.er.length, 'I2 no page error' + p.er.slice(0, 2));
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: SHOTS + '/market-fallback-2d.jpg', type: 'jpeg', quality: 88 }) }
  };
  const setting = async () => { const p = await open('2d'); await p.goto(BASE + 'village-place.html?place=market'); await p.waitForTimeout(3000); ok(await p.evaluate(() => !window.Place3D && !window.PLACE_VIEW), "I3 the setting '2d' keeps the 2D map") };
  const talk = async () => {   // the guild: the villager's window (js/place-talk.js) keeps what the older room had: chat, gifts, recruiting
    const p = await open('2d'); await p.goto(BASE + 'village-place.html?place=guild&nogate=1');
    if (!ok(!!await until(() => p.evaluate(() => !!window.PlaceTalk && !!window.PlacePeople), 40), 'I4 the guild has the conversation window')) return;
    await p.evaluate(() => { const C = VillageClock, r = C.read; C.read = function () { return { ...r.apply(C, arguments), hour: 19.5 } }; const S = VillageLife.save(); S.party = (S.party || []).filter(m => m.key !== 'kier'); S.bench = (S.bench || []).filter(m => m.key !== 'kier'); VillageLife.writeSave(S) });
    if (!ok(!!await until(() => p.evaluate(() => PlacePeople.list().includes('kier')), 15), 'I4 Kier sits in the guild at 19:30')) return;
    const at = await p.evaluate(() => { const k = PlacePeople.state().find(a => a.id === 'kier'); Object.assign(hero, { u: k.u + 1, v: k.v }); PlaceGuide.toPerson('kier'); return { u: hero.u, v: hero.v } });
    ok(!!await until(() => p.evaluate(() => !!document.querySelector('.in-dlg-bg[data-key-owner] .in-dlg h2')), 8), 'I4 the window opens');
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: SHOTS + '/guild-talk.jpg', type: 'jpeg', quality: 88 }) }
    await p.keyboard.down('d'); await p.waitForTimeout(500); await p.keyboard.up('d'); ok(await p.evaluate(a => Math.hypot(hero.u - a.u, hero.v - a.v) < .3, at), 'I4 the hero stands still while talking');
    ok(await p.evaluate(() => { const b = document.querySelector('.in-dlg [data-a="recruit"]'); b?.click(); return !!b && VillageLife.inParty(VillageLife.save(), 'kier') }), 'I4 Kier can be asked into the party');
    await p.keyboard.press('Escape'); ok(await p.evaluate(() => !document.querySelector('.in-dlg')), 'I4 Esc closes the window'); ok(!p.er.length, 'I4 no page error ' + p.er.slice(0, 2));
  };
  const inn = async () => {
    const p = await open('2d'); await p.goto(BASE + 'village-place.html?place=inn&nogate=1');
    if (!ok(!!await until(() => p.evaluate(() => window.PlaceTalk?.local && PlacePeople.list().length > 1), 40), 'I5 the inn opens with people in it')) return;
    ok(await p.evaluate(() => PlacePeople.actors().every(a => a.spot && !blocked(a.u, a.v)) && new Set(PlacePeople.actors().map(a => a.u + ',' + a.v)).size === PlacePeople.actors().length), 'I5 everybody has a free place of their own');
    ok(await p.evaluate(() => PlacePeople.actors().find(a => a.id === 'marta' || a.p.id === 'marta')?.spot.tag === 'work'), 'I5 Marta is behind the counter');
    await p.evaluate(() => use(0, 'bar')); ok(await p.evaluate(() => /มาร์ธา/.test(document.querySelector('.in-dlg h2')?.textContent || '') && !!document.querySelector('.in-dlg [data-a="room"], .in-dlg [data-a="service"]')), 'I5 the counter: her window, with the room to rent');
    await p.keyboard.press('Escape');
    await p.evaluate(() => use(2, 'party')); ok(await p.evaluate(() => !!document.querySelector('.in-party #inPClose')), 'I5 the board: the party panel'); await p.evaluate(() => document.querySelector('#inPClose').click());
    const read = () => p.evaluate(() => ({ gold: VillageLife.save().gold, day: VillageClock.read().day, hour: VillageClock.read().hour })), a = await read(); await p.evaluate(() => use(1, 'room'));
    const z = await until(async () => { const n = await read(); return n.day > a.day && n }, 10); ok(z && z.gold === a.gold - 10 && z.hour >= 7 && z.hour <= 9, 'I5 a room: 10 coins, the next morning · ' + JSON.stringify([a, z]));
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.waitForTimeout(1500); await p.screenshot({ path: SHOTS + '/inn-2d.jpg', type: 'jpeg', quality: 88 }) }
    ok(!p.er.length, 'I5 no page error ' + p.er.slice(0, 2));
  };
  const temple = async () => {
    const p = await open('2d'); await p.goto(BASE + 'village-place.html?place=temple&nogate=1');
    if (!ok(!!await until(() => p.evaluate(() => window.PlaceTalk?.local && !!window.PlacePeople), 40), 'I6 the temple opens')) return;
    await p.evaluate(() => { const C = VillageClock, r = C.read; C.read = function () { return { ...r.apply(C, arguments), hour: 9.5 } }; const S = VillageLife.save(); S.party = (S.party || []).filter(m => m.key !== 'orla'); S.bench = (S.bench || []).filter(m => m.key !== 'orla'); S.prayDay = 0; S.hp = 10; S.gold = 100; S.potions = 1; VillageLife.writeSave(S) });
    if (!ok(!!await until(() => p.evaluate(() => PlacePeople.list().includes('orla')), 20), 'I6 Orla is in at 9:30')) return;
    ok(await p.evaluate(() => PlacePeople.actors().find(a => a.p.id === 'orla')?.spot.tag === 'work'), 'I6 she stands by the altar');
    ok(await p.evaluate(() => PlacePeople.actors().every(a => a.spot && !blocked(a.u, a.v))), 'I6 everybody has a free place');
    const read = () => p.evaluate(() => { const S = VillageLife.save(); return { hp: S.hp, gold: S.gold, potions: S.potions } }), a = await read();
    await p.evaluate(() => use(0, 'pray')); const c = await read(); await p.evaluate(() => use(0, 'pray')); const d = await read();
    ok(c.hp > a.hp && d.hp === c.hp, 'I6 a prayer heals, once a day · ' + JSON.stringify([a.hp, c.hp, d.hp]));
    await p.evaluate(() => use(1, 'offer')); const e = await read(); ok(e.gold === a.gold - 25 && e.potions > a.potions, 'I6 an offering: 25 coins, holy water · ' + JSON.stringify([a, e]));
    await p.evaluate(() => PlaceTalk.open(PlacePeople.actors().find(x => x.p.id === 'orla'))); ok(await p.evaluate(() => /ออร์ลา/.test(document.querySelector('.in-dlg h2')?.textContent || '')), 'I6 her window opens');
    ok(!p.er.length, 'I6 no page error ' + p.er.slice(0, 2));
  };
  const shop = async () => {
    const p = await open('2d'); await p.goto(BASE + 'village-place.html?place=shop&nogate=1');
    if (!ok(!!await until(() => p.evaluate(() => window.PlaceTalk?.local && window.Law && !!window.PlacePeople), 40), 'I7 the shop opens')) return;
    await p.evaluate(() => { const C = VillageClock, r = C.read; C.read = function () { return { ...r.apply(C, arguments), hour: 16 } }; const S = VillageLife.save(); S.gold = 200; S.potions = 1; S.food = 0; delete S.law; VillageLife.writeSave(S) });
    if (!ok(!!await until(() => p.evaluate(() => PlacePeople.list().length > 1 && PlacePeople.list().includes('vera')), 20), 'I7 Vera and a customer are in at 16:00')) return;
    ok(await p.evaluate(() => PlacePeople.actors().find(a => a.p.id === 'vera')?.spot.tag === 'work'), 'I7 she is behind the counter');
    ok(await p.evaluate(() => PlacePeople.actors().every(a => a.spot && !blocked(a.u, a.v))), 'I7 everybody has a free place');
    const read = () => p.evaluate(() => { const S = VillageLife.save(); return { gold: S.gold, potions: S.potions || 0, food: S.food || 0, fine: S.law?.fernvale?.fine || 0 } }), a = await read();
    await p.evaluate(() => use(0, 'store')); ok(await p.evaluate(() => document.querySelectorAll('.lu-win .lu-li').length === 3), 'I7 the counter: the shop window with three goods');
    await p.evaluate(() => document.querySelector('.lu-win .go').click()); const c = await read(); ok(c.potions === a.potions + 1 && c.gold < a.gold, 'I7 a potion is bought · ' + JSON.stringify([a, c]));
    await p.keyboard.press('Escape'); ok(await p.evaluate(() => !document.querySelector('.lu-shade')), 'I7 Esc closes the shop window');
    await p.evaluate(() => { Math.random = () => .01; use(1, 'steal') }); const d = await read(); ok(d.potions === c.potions + 1 && d.gold === c.gold, 'I7 a theft nobody sees');
    await p.evaluate(() => { Math.random = () => .99; use(1, 'steal') }); ok(await p.evaluate(() => !!document.querySelector('#lawUI [data-a="run"]')), 'I7 caught: pay, cells or run');
    await p.evaluate(() => document.querySelector('#lawUI [data-a="run"]').click()); await p.waitForTimeout(300); await p.evaluate(() => use(0, 'store')); ok(await p.evaluate(() => !document.querySelector('.lu-shade') && !Law.clean(VillageLife.save(), 'fernvale')), 'I7 with a case open the shop sells nothing');
    await p.evaluate(() => use(0, 'keeper')); ok(await p.evaluate(() => /เวร่า/.test(document.querySelector('.in-dlg h2')?.textContent || '')), 'I7 her window opens');
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.keyboard.press('Escape'); await p.waitForTimeout(1500); await p.screenshot({ path: SHOTS + '/shop-2d.jpg', type: 'jpeg', quality: 88 }) }
    ok(!p.er.length, 'I7 no page error ' + p.er.slice(0, 2));
  };
  const ONLY = arg('--only'); await Promise.all([inGame, broken, setting, talk, inn, temple, shop].filter((f, i) => !ONLY || +ONLY === i + 1).map(f => f()));
  await b.close(); server.close(); console.log(fails ? fails + ' FAILED' : 'e2e-inside-3d: all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
