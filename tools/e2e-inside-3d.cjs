/* node tools/e2e-inside-3d.cjs [--shots <dir>] [--only 1|2|3|4|5|6|7|8|9|10] [--place market|forge|home|guild|inn|temple|shop|healer]
   v98.1583 · the 3D insides (js/place-3d.js) in the REAL game: index.html → 3D Fernvale → the place's door, on a late save.
     I1 the place (all of them, or --place) opens as a 3D room · no 2D scenery is downloaded for it · every stall keeps its actions · back to the town
     I2 a model that fails to load → js/only-3d.js says so, no 2D map and no older model
     I3 a test browser that asks for '2d' gets the 2D map (players never do: tools/e2e-only-3d.cjs)
     I4 the guild: a villager's conversation window opens, Kier can be recruited, the hero stands still meanwhile
     I5 the inn: the counter opens Marta's window, the board opens the party panel, a room costs 10 coins and brings the morning; people stand in their places
     I6 the temple: Orla stands by the altar, a prayer heals once a day, an offering costs 25 coins and gives holy water, her window opens
     I7 the item shop: Vera is behind the counter, the shop window sells, a theft is an arrest or loot, an open case closes the shop, her window opens
     I8 the villagers' homes: the 15 owners at their work place, their services, their window
     I9 in the real game: the door of a home leads into its 3D room while the owner is in, to the door page (nobody answers) when not
     I10 the infirmary: Saf is behind the counter, treatment and potions cost what the rules say, a wounded hero gets a bed and is taken home, an open case is turned away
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

  const PLACES = arg('--place') ? [arg('--place')] : ['market', 'forge', 'home', 'guild', 'inn', 'temple', 'shop', 'healer'];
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
    ok(!!await until(() => p.evaluate(() => !!document.getElementById('only3dFail') && !!window.Place3D), 120), 'I2 a lost model is told, the 2D map does not come back');
    ok(!p.got.some(u => SCENERY.test(u) || /inside-r18\/.*glb/.test(u)), 'I2 no 2D scenery and no older model was asked for');
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: SHOTS + '/market-failed.jpg', type: 'jpeg', quality: 88 }) }
  };
  const setting = async () => { const p = await open('2d'); await p.goto(BASE + 'village-place.html?place=market'); await p.waitForTimeout(3000); ok(await p.evaluate(() => !window.Place3D && !window.PLACE_VIEW), "I3 a test browser that asks for '2d' gets the 2D map (players never do: tools/e2e-only-3d.cjs)") };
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
    await p.evaluate(() => use(0, 'store')); ok(await p.evaluate(() => document.querySelectorAll('#tradeUI .it[data-k]').length === 3), 'I7 the counter: the shop window with three goods');
    await p.evaluate(() => document.querySelector('#tradeUI [data-a=pay]').click()); const c = await read(); ok(c.potions === a.potions + 1 && c.gold < a.gold, 'I7 a potion is bought · ' + JSON.stringify([a, c]));
    await p.keyboard.press('Escape'); ok(await p.evaluate(() => !document.querySelector('#tradeUI')), 'I7 Esc closes the shop window');
    await p.evaluate(() => { Math.random = () => .01; use(1, 'steal') }); const d = await read(); ok(d.potions === c.potions + 1 && d.gold === c.gold, 'I7 a theft nobody sees');
    await p.evaluate(() => { Math.random = () => .99; use(1, 'steal') }); ok(await p.evaluate(() => !!document.querySelector('#lawUI [data-a="run"]')), 'I7 caught: pay, cells or run');
    await p.evaluate(() => document.querySelector('#lawUI [data-a="run"]').click()); await p.waitForTimeout(300); await p.evaluate(() => use(0, 'store')); ok(await p.evaluate(() => !document.querySelector('#tradeUI') && !Law.clean(VillageLife.save(), 'fernvale')), 'I7 with a case open the shop sells nothing');
    await p.evaluate(() => use(0, 'keeper')); ok(await p.evaluate(() => /เวร่า/.test(document.querySelector('.in-dlg h2')?.textContent || '')), 'I7 her window opens');
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.keyboard.press('Escape'); await p.waitForTimeout(1500); await p.screenshot({ path: SHOTS + '/shop-2d.jpg', type: 'jpeg', quality: 88 }) }
    ok(!p.er.length, 'I7 no page error ' + p.er.slice(0, 2));
  };
  const HOMES = { tom: 'npc1', lin: 'custom-mvqaxpl5', ken: 'npc3', berg: 'npc4', mira: 'custom-mvqfrlx9', joe: 'npc6', shep: 'npc7', ella: 'npc8', saf: 'npc9', oren: 'npc10', gus: 'npc11', dork: 'npc12', hilda: 'npc13', bryn: 'npc14', kier: 'npc15' };
  const atHour = h => { for (const w of [window, ...[...document.querySelectorAll('iframe')].map(f => f.contentWindow)]) { const C = w.VillageClock; if (!C) continue; C.__read ||= C.read; C.read = function () { return { ...C.__read.apply(C, arguments), hour: h } } } };
  const homes = async () => {
    const p = await open('2d'), url = o => BASE + `village-place.html?place=${HOMES[o]}&kind=house&owner=${o}&name=x&nogate=1`;
    for (const o of Object.keys(HOMES)) {
      await p.goto(url(o)); if (!ok(!!await until(() => p.evaluate(() => window.PlaceTalk && !!window.PlacePeople), 40), `I8 ${o}: opens`)) continue;
      await p.evaluate(o => { const S = VillageLife.save(); S.party = S.party.filter(m => m.key !== o); S.bench = S.bench.filter(m => m.key !== o); S.gold = 200; VillageLife.writeSave(S) }, o); await p.evaluate(atHour, 23.2);
      if (o === 'ken' || o === 'joe' || o === 'shep') await p.evaluate(atHour, 10);
      if (o === 'berg') await p.evaluate(atHour, 22);
      if (!ok(!!await until(() => p.evaluate(o => PlacePeople.list().includes(o), o), 12), `I8 ${o}: the owner is in`)) continue;
      await p.evaluate(() => use(0, 'owner')); const name = await p.evaluate(o => document.querySelector('.in-dlg h2')?.textContent.includes(VillageLife.P[o].name), o); ok(name, `I8 ${o}: the owner's window opens`);
      await p.keyboard.press('Escape');
    }
    const S = () => p.evaluate(() => { const S = VillageLife.save(); return { gold: S.gold, food: S.food || 0, potions: S.potions || 0 } });
    const buy = async (o, k, h) => { await p.goto(url(o)); await until(() => p.evaluate(() => !!window.PlaceTalk), 40); await p.evaluate(atHour, h); await until(() => p.evaluate(o => PlacePeople.list().includes(o), o), 12); await p.evaluate(() => { const S = VillageLife.save(); S.gold = 200; VillageLife.writeSave(S) }); const a = await S(); await p.evaluate(k => use(1, k), k); return [a, await S()] };
    let [a, c] = await buy('hilda', 'veg', 8); ok(c.food === a.food + 3 && c.gold === a.gold - 9, 'I8 Hilda sells vegetables ' + JSON.stringify([a, c]));
    [a, c] = await buy('saf', 'potion', 22); const price = await p.evaluate(() => +ACTIONS.potion.match(/(\d+)💰/)[1]); ok(c.potions === a.potions + 1 && a.gold - c.gold === price, 'I8 Saf: the potion costs what the sign says ' + price);
    for (const [o, k] of [['hilda', 'contest'], ['oren', 'office'], ['oren', 'petition']]) { await p.goto(url(o)); await until(() => p.evaluate(() => !!window.PlaceTalk), 40); await p.evaluate(atHour, 7); await until(() => p.evaluate(o => PlacePeople.list().includes(o), o), 12); const n = await p.evaluate(() => document.body.children.length); await p.evaluate(k => use(1, k), k); ok(!!await until(() => p.evaluate(n => document.body.children.length > n, n), 4), `I8 ${o}: ${k} opens its panel`) }
    ok(!p.er.length, 'I8 no page error ' + p.er.slice(0, 3));
  };
  const homeDoor = async () => {
    const p = await open('3d'); await p.goto(BASE + 'index.html?skipTitle=1');
    const town = () => p.frames().find(f => /village-3d\.html/.test(f.url())), room = () => p.frames().find(f => /village-place\.html/.test(f.url())), doorPage = () => p.frames().find(f => /place-interior\.html/.test(f.url()));
    if (!ok(!!await until(() => town().evaluate(() => !!window.__townDrawnAt), 120), 'I9 the 3D town is up')) return;
    const enter = async (o, h) => { await p.evaluate(atHour, h); await town().evaluate(id => { V3D.lite(true); const P = V3D.PLACES.find(P => P.key === id || P.id === id || P.placeId === id); if (!P) throw Error('no place ' + id + ' in ' + V3D.PLACES.map(P => P.key)); V3D.H.x = P.stand[0]; V3D.H.z = P.stand[1]; V3D.askEntry(P) }, HOMES[o]).catch(e => console.log(e.message.slice(0, 900))); await until(() => town().evaluate(() => { const y = document.getElementById('entryYes'); y?.click(); return !!y }), 5) };
    await enter('hilda', 8); ok(!!await until(() => room().evaluate(() => KIND === 'house' && HOUSE_OWNER === 'hilda' && !!Place3D?.room && !!window.PLACE_VIEW), 90), 'I9 Hilda is in: her door leads into the 3D room · ' + (room()?.url().split('/').pop() || doorPage()?.url() || 'no frame'));
    ok(!p.got.some(u => SCENERY.test(u)), 'I9 no 2D scenery downloaded');
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.waitForTimeout(5000); await p.screenshot({ path: SHOTS + '/hilda-in-game.jpg', type: 'jpeg', quality: 88, timeout: 60000 }) }
    await p.evaluate(() => window.VillageTown.open()); ok(!!await until(() => p.evaluate(() => document.querySelectorAll('#villageTownLayer iframe')[1]?.hidden), 20), 'I9 back to the town');
    await enter('hilda', 13); ok(!!await until(() => !!doorPage(), 30), 'I9 Hilda is out: the door page, nobody answers');
    ok(!p.er.length, 'I9 no page error' + (p.er.length ? ': ' + p.er.slice(0, 3).join(' | ') : ''));
  };
  const healer = async () => {
    const p = await open('2d'); await p.goto(BASE + 'village-place.html?place=healer&nogate=1');
    if (!ok(!!await until(() => p.evaluate(() => window.PlaceTalk?.local && window.Law && !!window.PlacePeople), 40), 'I10 the infirmary opens')) return;
    await p.evaluate(() => { const C = VillageClock, r = C.read; C.read = function () { return { ...r.apply(C, arguments), hour: 10 } }; const S = VillageLife.save(); S.gold = 200; S.potions = 0; S.hp = 20; delete S.law; VillageLife.writeSave(S) });
    if (!ok(!!await until(() => p.evaluate(() => PlacePeople.list().includes('saf')), 20), 'I10 Saf is in at 10:00')) return;
    ok(await p.evaluate(() => PlacePeople.actors().find(a => a.p.id === 'saf')?.spot.tag === 'work'), 'I10 behind the counter');
    ok(await p.evaluate(() => PlacePeople.actors().every(a => a.spot && !blocked(a.u, a.v))), 'I10 everybody has a free place');
    const read = () => p.evaluate(() => { const S = VillageLife.save(); return { gold: S.gold, hp: S.hp, max: S.maxHp || 60, potions: S.potions || 0 } }), a = await read();
    await p.evaluate(() => use(0, 'heal')); const c = await read(); ok(c.hp === c.max && c.gold < a.gold, 'I10 the party is treated · ' + JSON.stringify([a, c]));
    await p.evaluate(() => use(0, 'heal')); ok((await read()).gold === c.gold, 'I10 nobody pays when all are well');
    await p.evaluate(() => use(0, 'potion')); const d = await read(); ok(d.potions === 1 && d.gold < c.gold, 'I10 a potion is bought');
    await p.evaluate(() => { const g = WorldState.game(); Injury.force(g, 'hero', Object.keys(Injury.PARTS)[0], 'heavy'); WorldState.commit?.(); use(1, 'ward') });
    const bed = () => p.evaluate(() => !!Injury.of(WorldState.game(), 'hero')?.bed);
    await p.evaluate(() => document.querySelector('.in-dlg-bg [data-a="admit"]')?.click()); ok(await bed(), 'I10 the ward: the wounded hero gets a bed');
    await p.evaluate(() => document.querySelector('.in-dlg-bg [data-a="out"]')?.click()); ok(!await bed(), 'I10 and is taken home');
    await p.keyboard.press('Escape'); await p.evaluate(() => use(0, 'keeper')); ok(await p.evaluate(() => /ซาฟ/.test(document.querySelector('.in-dlg h2')?.textContent || '')), 'I10 his window opens'); await p.keyboard.press('Escape');
    await p.evaluate(() => { const S = VillageLife.save(); S.gold = 200; S.law = { fernvale: { fine: 30 } }; VillageLife.writeSave(S) }); const g0 = await read();
    if (ok(await p.evaluate(() => !Law.clean(VillageLife.save(), 'fernvale')), 'I10 a case is open')) { await p.evaluate(() => use(0, 'potion')); ok((await read()).gold === g0.gold, 'I10 with a case open he sells nothing') }
    ok(!p.er.length, 'I10 no page error ' + p.er.slice(0, 2));
  };
  const ONLY = arg('--only'); await Promise.all([inGame, broken, setting, talk, inn, temple, shop, homes, homeDoor, healer].filter((f, i) => !ONLY || +ONLY === i + 1).map(f => f()));
  await b.close(); server.close(); console.log(fails ? fails + ' FAILED' : 'e2e-inside-3d: all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
