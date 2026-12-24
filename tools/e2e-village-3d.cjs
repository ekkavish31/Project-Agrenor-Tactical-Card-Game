/* node tools/e2e-village-3d.cjs [--shots <dir>] [--low] [--only 1|4|5|7]   (--only: one part, so the parts can run side by side)
   v98.1523 · Fernvale 3D in the REAL game (index.html → town frame → village-3d.html), played like a player, on saves from tools/fixtures/saves:
     T1 the town frame opens village-3d.html (3D is the default) · no page error
     T2 villagers of Fernvale stand in the 3D town (js/town-npcs.js through js/town3d/village-shim.js) and are drawn (atlas quads)
     T3 a prologue step that needs goats (story step "goats"): the gold ◆ / quest objects exist; the hero walks to a goat by the quest's own guide and catches one
     T4 a step that needs a villager (step "tom"): the guide walks the hero to him and the talk window opens with his name
     T5 enter a building from its door (the game's place frame opens) and come back to the 3D town
     T6 the village gate opens the world map
     T7 a test browser that asks for '2d' gets the 2D village (players never do: tools/e2e-only-3d.cjs)
   Uses software WebGL (swiftshader): fps here says nothing about a phone. Not in tools/run-tests.sh (needs ~3 min). */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), FIX = path.join(__dirname, 'fixtures/saves/v98.1300-early.json');
const SHOTS = (i => i > 0 ? process.argv[i + 1] : null)(process.argv.indexOf('--shots'));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.gz': 'application/octet-stream', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
const ONLY = (i => i > 0 ? +process.argv[i + 1] : 0)(process.argv.indexOf('--only')), want = n => !ONLY || ONLY === n;
let fails = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) fails++ };
const STEP = id => 'wake goats goatsBack bread seeds pumpkin homeWelcome chestLesson deckLesson sleep1 tom planks stall guard cave caveBack gus lanterns craft hire sleep2 sell contest raid plate saf sibSword potions prep expedition return hospital sellLoot rest'.split(' ').indexOf(id);   // js/story-quests.js Story.steps (v98.1522)

(async () => {
  const fx = JSON.parse(fs.readFileSync(FIX, 'utf8'));
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const LATE = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/saves/v98.1413-late.json'), 'utf8'));   // day 40, prologue done: every place and the world map open
  async function boot(step, hour, view) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(), er = [];
    if (process.argv.includes('--low')) await p.addInitScript(() => {
      if (!location.pathname.endsWith('/village-3d.html')) return;
      const u = new URL(location.href);
      u.searchParams.set('q','low');
      history.replaceState(null, '', u);
      // Limit decoded GLB texture memory on software WebGL. Character art loads via Image.
      const bitmap = window.createImageBitmap.bind(window);
      window.createImageBitmap = (img,...args) => img instanceof Blob && args.length <= 1
        ? bitmap(img,{...args[0],resizeWidth:64,resizeHeight:64}) : bitmap(img,...args);
    });
    p.on('pageerror', e => er.push(e.message.slice(0, 160)));
    p.on('console', m => { if (m.type() === 'error' && /Uncaught|TypeError|ReferenceError|SyntaxError/.test(m.text())) er.push('frame: ' + m.text().slice(0, 160)) });
    const src = step === 'late' ? LATE : fx, g = JSON.parse(src.keys['three-card-forge-v4']); g.minutes = hour * 60; if (step !== 'late') g.village.story = { ...g.village.story, v: 6, mode: 'active', i: STEP(step), data: {}, closed: false };
    const keys = { ...src.keys, 'three-card-forge-v4': JSON.stringify(g), 'fernvale-view-v1': view || '3d' };   // webdriver keeps 2D unless asked
    await p.goto(BASE + 'tools/fixtures/saves/x'); await p.evaluate(kv => { localStorage.clear(); for (const [a, v] of Object.entries(kv)) localStorage.setItem(a, v) }, keys);
    await p.goto(BASE + 'index.html?skipTitle=1', {timeout:120000});
    // skip the step's opening scene / close card windows like a player
    for (let t = 0; t < 16; t++) {
      await p.waitForTimeout(1500);
      const top = await p.evaluate(() => { for (const b of document.querySelectorAll('button')) { if (!/เข้าใจแล้ว|เก็บเข้าสมุดผนึก/.test(b.textContent)) continue; const r = b.getBoundingClientRect(); if (r.width < 4) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2; if (document.elementFromPoint(x, y)?.closest('button') === b) return { x, y } } return null }).catch(() => null);
      if (top) { await p.mouse.click(top.x, top.y); continue }
      const busy = await p.evaluate(() => !!window.Cutscene?.isPlaying?.()).catch(() => false);
      if (!busy && t > 3) break; if (busy) { const sk = p.locator('text=ข้ามฉาก').first(); if (await sk.isVisible().catch(() => false)) await sk.click({ timeout: 2000 }).catch(() => { }); else await p.mouse.click(640, 640) }
    }
    const town = () => p.frames().find(f => /village-(3d|town)\.html/.test(f.url()));
    for (let t = 0; t < 150 && !(await town()?.evaluate(() => !!window.__townDrawnAt).catch(() => false)); t++) await p.waitForTimeout(1000);
    await town()?.evaluate(() => window.V3D?.lite(true)).catch(() => { });   // software WebGL: draw no models while playing (logic unchanged) — shots turn them back on
    if (process.argv.includes('--low')) await town()?.evaluate(() => window.V3D?.R.setPixelRatio(.25));
    await skipScenes(p);   // the step's scene can start only once the (slower) 3D town is up
    return { ctx, p, er, town };
  }
  // a player skips scenes and closes card windows; done until nothing is up for 3 checks in a row
  async function skipScenes(p) {
    let calm = 0;
    for (let t = 0; t < 40 && calm < 3; t++) {
      const top = await p.evaluate(() => { for (const b of document.querySelectorAll('button')) { if (!/เข้าใจแล้ว|เก็บเข้าสมุดผนึก|ตกลง/.test(b.textContent)) continue; const r = b.getBoundingClientRect(); if (r.width < 4) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2; if (document.elementFromPoint(x, y)?.closest('button') === b) return { x, y } } return null }).catch(() => null);
      const busy = await p.evaluate(() => !!window.Cutscene?.isPlaying?.()).catch(() => false);
      if (top) { calm = 0; await p.mouse.click(top.x, top.y) }
      else if (busy) { calm = 0; const sk = p.locator('text=ข้ามฉาก').first(); if (await sk.isVisible().catch(() => false)) await sk.click({ timeout: 2000 }).catch(() => { }); else await p.mouse.click(640, 640) }
      else calm++;
      await p.waitForTimeout(1000);
    }
  }
  const shot = async (p, n) => { if (!SHOTS) return; const f = p.frames().find(f => /village-3d\.html/.test(f.url())); await f?.evaluate(() => V3D.lite(false)).catch(() => { }); await p.waitForTimeout(f ? 6000 : 500); fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, n + '.jpg'), quality: 80 }); await f?.evaluate(() => V3D.lite(true)).catch(() => { }) };
  const walkUntil = async (f, cond, sec) => { for (let i = 0; i < sec * 2; i++) { if (i % 6 === 5) await skipScenes(f.page()); if (await f.evaluate(cond).catch(() => false)) return true; await f.page().waitForTimeout(500) } return false };

  if (want(1)) { // T1–T3: goats
    const { ctx, p, er, town } = await boot('goats', 9);
    const f = town(); ok(f && /village-3d\.html/.test(f.url()), 'T1 the town frame is village-3d.html: ' + (f ? f.url().split('/').pop() : 'none'));
    if (f && /village-3d/.test(f.url())) {
      const n = await f.evaluate(() => ({ npcs: TownNPC.list().filter(n => !n.inside && !n.hidden).length, all: TownNPC.list().length }));
      ok(n.all > 10, `T2 Fernvale's people are in the 3D town: ${n.all} (${n.npcs} outside at 09:00)`);
      const q = await f.evaluate(() => ({ marks: TownQuest.targets().length, goats: TownQuest.objects().filter(o => o.kind === 'goat').length }));
      ok(q.goats > 0, `T3 goats to catch: ${q.goats} · ◆ ${q.marks}`);
      await shot(p, '01-goats-step');
      let caught = false;
      for (let k = 0; k < 6 && !caught; k++) {
        await f.evaluate(() => TownQuest.guide());
        await walkUntil(f, () => !path.length, 25);
        // touching a goat that rests catches it (or the big button on the nearest quest thing)
        await f.evaluate(() => { const it = Interactables.nearest(hero); if (it && it.kind === 'quest' && it.dist < 2.5) it.run() });
        await p.waitForTimeout(1500);
        caught = await p.evaluate(() => !!Story.state().data?.goats?.fighting || Story.state().i !== 1);
      }
      const cnt = await f.evaluate(() => V3D.ACT.count());
      ok(caught, 'T3 the hero walked (quest guide) and caught a goat: ' + await p.evaluate(() => JSON.stringify(Story.state().data?.goats || {})) + ` · ${cnt} characters drawn`);
      await shot(p, '02-goat-chase');
    }
    ok(!er.length, 'T1 no page error' + (er.length ? ': ' + er.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }
  if (want(4)) { // T4: talk to Tom
    const { ctx, p, er, town } = await boot('tom', 9);
    const f = town();
    if (f && /village-3d/.test(f.url())) {
      const tgt = await f.evaluate(() => TownQuest.targets().map(t => t.label).join(', '));
      await f.evaluate(() => TownQuest.guide());
      // he is outside → the talk window opens next to him; he is in a building at this hour (◆ "… · ใน<house>") → the guide walks to that door and asks to go in, as in 2D
      const done = await walkUntil(f, () => { const b = document.getElementById('npcTalk'); return !!(b && (b.getBoundingClientRect().width > 0 && getComputedStyle(b).display !== 'none' && !b.hidden)) || document.getElementById('confirm').open }, 40);
      const how = await f.evaluate(() => { const b = document.getElementById('npcTalk'); return b && (b.getBoundingClientRect().width > 0 && getComputedStyle(b).display !== 'none' && !b.hidden) ? 'talk: ' + b.innerText.split('\n').slice(0, 2).join(' ') : document.getElementById('confirm').open ? 'enter? ' + document.querySelector('#confirm h2').textContent : 'nothing' });
      ok(done && (how.startsWith('talk') || tgt.includes(how.replace('enter? ', '').trim())), `T4 the guide led to the villager (◆ ${tgt}) → ${how}`);
      await shot(p, '03-talk-tom');
      // a villager who is outside: walk up and talk (the click on a villager does the same: js/town-npcs.js goTalk)
      await f.evaluate(() => { if (document.getElementById('confirm').open) document.getElementById('entryNo').click() });
      const out = await f.evaluate(() => { const n = TownNPC.list().find(n => !n.inside && !n.hidden && !n.mute); if (n) TownNPC.talk(n.id); return n ? n.name : null });
      const talked = out && await walkUntil(f, () => { const b = document.getElementById('npcTalk'); return !!(b && (b.getBoundingClientRect().width > 0 && getComputedStyle(b).display !== 'none' && !b.hidden)) }, 40);
      ok(talked, `T4 walked up to ${out || 'nobody outside'} and the talk window opened`);
      await shot(p, '03b-talk-outside');
    } else ok(false, 'T4 no 3D town');
    ok(!er.length, 'T4 no page error' + (er.length ? ': ' + er.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }
  if (want(5)) { // T5–T6: a place and the gate (late prologue: places and the world map are open)
    const { ctx, p, er, town } = await boot('late', 10);
    const f = town();
    if (f && /village-3d/.test(f.url())) {
      const parity = await f.evaluate(async () => {
        const {heroSp, C, R} = V3D;
        const chip = document.querySelector('#townGameHud .hb-chip[title="แรง (stamina)"]');
        const button = k => document.querySelector('.hud-ico[data-hud="'+k+'"]');
        button('me')?.click();
        const menu = !!document.querySelector('.hud-pop:not([hidden]) button');
        button('me')?.click();
        const walks = [];
        for (const pointerType of ['mouse','touch']) {
          ShiftWalk.lock(true, null, {onWalk: () => walks.push(pointerType)});
          try {
            for (const type of ['pointerdown','pointerup']) R.domElement.dispatchEvent(new PointerEvent(type,
              {bubbles:true, pointerType, clientX:innerWidth/2+60, clientY:innerHeight/2, button:0}));
          } finally { ShiftWalk.lock(false); path=[]; destination=null }
        }
        const h = heroSp.scale.y * 384 / 672 * innerHeight / (C.isPerspectiveCamera ? -2 * heroSp.position.clone().applyMatrix4(C.matrixWorldInverse).z * Math.tan(C.fov * Math.PI / 360) : C.top-C.bottom);   // px a metre where the hero stands
        // Measure the actual canvas flip. Three.Sprite ignores the sign of scale.x.
        const signs = {};
        const g = heroSp.material.map.image.getContext('2d'), drawImage = g.drawImage;
        for (const d of ['SW','SE','NE','NW']) {
          const draw = () => {
            const origin = {x:0,y:0};
            g.save();
            try { TownArt.begin(g,origin); TownArt.hero(g,origin,d,1000,true,80,d) }
            finally { g.restore() }
          };
          for (let i=0; i<40 && !signs[d]; i++) {
            g.drawImage = function(img,...args) {
              if (img.src?.includes('walk-')) signs[d] = Math.sign(g.getTransform().a);
              return drawImage.call(this,img,...args);
            };
            try { draw() } finally { delete g.drawImage }
            if (!signs[d]) await new Promise(resolve=>setTimeout(resolve,100));
          }
        }
        const poses = new Set();
        HeroStances.preloadVillage();
        for (let i=0; i<50 && poses.size<6; ++i) {
          await new Promise(resolve => setTimeout(resolve,100));
          for (let ms=6500; ms<55500; ms+=500) {
            const p = HeroStances.villageIdle('male','SW',ms);
            if (p) poses.add(p.pose);
          }
        }
        const faces = () => ['SE','SW','NW','NE'].map(d => V3DShim.api().viewFace(d)).join();
        const initial = faces();
        V3D.turnTo(-Math.PI / 2);
        for(let i=0;i<80 && faces()!=='NE,SE,SW,NW';i++) await new Promise(resolve=>setTimeout(resolve,100));
        const rotated = faces();
        V3D.turnTo(0);
        return { menu, signs, hud:!!(chip?.offsetWidth && button('bag')?.offsetWidth), walks, poses:[...poses],
          size:Math.abs(h-CharSize.heroScreenPx(innerWidth,innerHeight)*V3D.zoomK())<1, color:!heroSp.material.toneMapped && !heroSp.material.fog, initial, rotated };
      });
      ok(parity.hud, 'Stamina and bag lesson targets visible');
      ok(parity.menu, 'Character menu opens');
      ok(parity.walks.join()==='mouse,touch', 'Walk lesson accepts one click or tap');
      ok(['SW','SE','NE','NW'].map(d=>parity.signs[d]).join()==='1,-1,1,-1', 'Walk canvas mirrors SE and NW');
      ok(parity.poses.length===6, 'Arz idle art loaded: '+parity.poses.join());
      ok(parity.size && parity.color, 'Lineup height and ungraded sprite');
      ok(parity.initial==='SE,SW,NW,NE' && parity.rotated==='NE,SE,SW,NW', 'Camera facing: '+parity.initial+' → '+parity.rotated);
      await f.evaluate(() => { const P = V3D.PLACES.find(P => P.key === 'inn'); V3D.H.x = P.stand[0]; V3D.H.z = P.stand[1]; V3D.askEntry(P) });
      await p.waitForTimeout(500); await f.evaluate(() => document.getElementById('entryYes').click());
      const inPlace = await (async () => { for (let i = 0; i < 30; i++) { if (await p.evaluate(() => !document.querySelectorAll('#villageTownLayer iframe')[1]?.hidden && /place-interior|village-place/.test(document.querySelectorAll('#villageTownLayer iframe')[1]?.src || ''))) return true; await p.waitForTimeout(500) } return false })();
      ok(inPlace, 'T5 the inn door opened the place frame');
      await p.waitForTimeout(2500); await shot(p, '04-inn-inside');
      await p.evaluate(() => window.VillageTown.open()); await p.waitForTimeout(1500);
      ok(await p.evaluate(() => document.querySelectorAll('#villageTownLayer iframe')[1]?.hidden && /village-3d/.test(window.VillageTown.frame.contentWindow.location.href)), 'T5 back to the 3D town');
      await f.evaluate(() => { const P = V3D.PLACES.find(P => P.gate); V3D.H.x = P.stand[0]; V3D.H.z = P.stand[1]; V3D.askEntry(P) });
      await p.waitForTimeout(500); await f.evaluate(() => document.getElementById('entryYes').click());
      const world = await (async () => { for (let i = 0; i < 40; i++) { if (await p.evaluate(() => window.VillageTown.onWorld())) return true; await p.waitForTimeout(500) } return false })();
      ok(world, 'T6 the village gate opened the world map');
    } else ok(false, 'T5 no 3D town');
    ok(!er.length, 'T5 no page error' + (er.length ? ': ' + er.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }
  if (want(7)) { // T7: the 2D page the older tests drive
    const { ctx, town } = await boot('late', 10, '2d');
    ok(/village-town\.html/.test(town()?.url() || ''), 'T7 a test browser gets the 2D village: ' + (town()?.url().split('/').pop() || 'none'));
    await ctx.close();
  }
  await b.close(); server.close();
  console.log(fails ? `\n✗ ${fails} failed` : '\nall passed'); process.exitCode = fails ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1) });
