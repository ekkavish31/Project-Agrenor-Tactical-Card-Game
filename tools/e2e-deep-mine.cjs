/* v98.1669 · node tools/e2e-deep-mine.cjs [paper|none|cart] — the finale's mine on the real world map page: walk to the people, call their names, bring them up, last room (js/deep-mine.js).
   Fights are replaced by a light page that reports a win (the field: tools/simulate-tactics.cjs hungerPitFreed). SP=<dir> saves screenshots. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), MODE = process.argv[2] || 'paper', PAPER = MODE === 'paper', CART = MODE === 'cart', SPD = process.env.SP;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
(async () => {
  await new Promise(r => server.listen(0, r)); const B = 'http://localhost:' + server.address().port + '/', { chromium } = require('playwright'), b = await chromium.launch(), er = [], fights = [];
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => er.push(e.message.slice(0, 160)));
    await p.route(/battle-field\.html/, r => { const u = r.request().url(); if (/warm=1/.test(u)) return r.fulfill({ contentType: 'text/html', body: '' }); fights.push(/scene=([\w.]+)/.exec(u)?.[1] || /[?&]m=(\w+)/.exec(u)[1]);
      r.fulfill({ contentType: 'text/html', body: `<script>parent.postMessage({type:'agrenor-battle-ready'},'*');setTimeout(()=>parent.postMessage({type:'agrenor-battle',outcome:'win',hp:90,kills:3,party:[],used:{},turns:4,goal:''},'*'),400)</script>` }) });
    await p.goto(B + 'world-map.html'); await p.waitForFunction(() => window.WorldMap && window.DeepMine, null, { timeout: 40000 });
    if (CART) await p.evaluate(() => { const g = WorldState.game(); g.village.story = { mode: 'done' }; MainStory.check(g); MainStory.advanceTo(g, 'mine', { silent: true }); MainStory.set(g, 'cr_caravanEscort', 1); MainStory.set(g, 'prisonerLedger', 'copied'); WorldState.commit(); const S = WorldMap.state(); S.food = 99; S.maxHp = S.hp = 120; window.WMSide(SideQuests.STEPS.find(s => s.id === 'cart0'), 'deepcairn') });
    else await p.evaluate(paper => { const g = WorldState.game(); g.village.story = { mode: 'done' }; MainStory.check(g); MainStory.advanceTo(g, 'climax', { silent: true }); if (paper) { MainStory.set(g, 'listKept', true); MainStory.set(g, 'lean_north', 2) } MainStory.set(g, 'finaleRelease', 'free'); WorldState.commit(); const S = WorldMap.state(); S.food = 99; S.maxHp = S.hp = 120; Math.random = () => .99; window.WMFinale() }, PAPER);
    const F = k => p.evaluate(k => MainStory.flag(WorldState.game(), k), k);
    /* pick = what is clicked when a window asks · otherwise "ต่อไป" */
    const pump = async (until, label, pick = [], ms = 12000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(until)) return true; await p.evaluate(pick => { const v = document.querySelector('#vsv'); if (v) { [...v.querySelectorAll('button')].filter(x => x.offsetParent).pop()?.click(); return } const m = [...document.querySelectorAll('.wm-modal')].pop(); if (m) { const L = [...m.querySelectorAll('.acts button')].filter(x => !x.disabled); (L.find(x => pick.some(q => x.textContent.startsWith(q))) || L.find(x => x.textContent === 'ต่อไป'))?.click() } }, pick); await p.waitForTimeout(90) } ok(false, 'timed out: ' + label + ' · ' + await p.evaluate(() => document.querySelector('.wm-modal')?.innerText.slice(0, 300) || 'no window') + ' · ' + await p.evaluate(() => JSON.stringify([!!document.getElementById('wmBattle'), WorldMap.modal(), document.querySelector('.wm-area')?.__t.busy(), [...document.body.children].slice(-4).map(x => x.id + '.' + x.className + ':' + x.innerText?.slice(0, 80))]))); return false };
    const quiet = "!document.querySelector('.wm-modal') && !document.getElementById('wmBattle') && !WorldMap.modal()", free = quiet + " && document.querySelector('.wm-area') && !document.querySelector('.wm-area').__t.busy()";
    const click = async (c, r) => { const q = await p.evaluate(([c, r]) => document.querySelector('.wm-area')?.__t.ctr(c, r), [c, r]); await p.mouse.click(q.x, q.y); await p.waitForTimeout(350) };
    const to = async (c, r, pick, until, label) => { for (let i = 0; i < 6; i++) { await click(c, r); await pump(free, label, pick); if (await p.evaluate(until)) return true } ok(false, 'did not get there: ' + label); return false };
    const fl = (k, v) => `MainStory.flag(WorldState.game(),'dm_${k}')==='${v}'`, at = (c, r) => `(q=>q.c===${c}&&q.r===${r})(document.querySelector('.wm-area').__t.pos())`;
    await pump(free, 'into the area'); if (SPD) await p.screenshot({ path: SPD + '/dm-in-' + PAPER + '.png' });
    if (CART) {
      ok(await p.evaluate(() => /2\/3/.test(document.querySelector('.wm-area .st').textContent)), 'two facts brought along');
      await to(6, 1, ['ยังก่อน'], "MainStory.flag(WorldState.game(),'sq_cartF_blank')===true", 'the papers'); ok(!fights.length, 'one search is quiet');
      await click(8, 5); await p.waitForFunction(() => document.querySelectorAll('.wm-modal .acts button').length >= 2, null, { timeout: 20000 }); if (SPD) await p.screenshot({ path: SPD + '/cart.png' });
      await pump(free, 'the right cart', ['ตัดเชือก']); ok(await F('sq_cartWith') === true && !fights.length, 'four people follow, no fight'); if (SPD) await p.screenshot({ path: SPD + '/cart-lead.png' });
      await click(10, 7); await pump("MainStory.flag(WorldState.game(),'sq_cartEnd')==='helga' && !document.querySelector('.wm-area')", 'to the fire'); await pump(quiet, 'out'); ok(await F('laborEvidence') === true, 'evidence'); ok(!er.length, 'no page errors ' + er.slice(0, 3)); console.log(pass + ' ok · ' + fail + ' fail'); process.exitCode = fail ? 1 : 0; return;
    }
    if (PAPER) {
      await click(2, 1); await p.waitForFunction(() => document.querySelectorAll('.wm-modal .acts button').length >= 5, null, { timeout: 20000 }); if (SPD) await p.screenshot({ path: SPD + '/dm-ask.png' });
      await pump(free, 'a wrong name', ['มาเรก']); ok(fights.join() === 'murk' && await F('dm_holt') === undefined, 'a wrong name brings a fight, he stays');
      await to(2, 1, ['ฮอลต์'], fl('holt', 'with'), 'holt'); await to(2, 7, ['เวนนา'], fl('venna', 'with'), 'venna'); await to(7, 1, ['พิป'], fl('pip', 'with'), 'pip');
      if (SPD) await p.screenshot({ path: SPD + '/dm-three.png' }); ok(/ตามมา 3 คน/.test(await p.evaluate(() => document.querySelector('.wm-area .st').textContent)), 'the header counts who follows');
      await to(0, 4, [], fl('pip', 'out'), 'the stairs'); ok(await p.evaluate(at(0, 4)), 'you stand on the stairs');
      await to(7, 7, ['มาเรก'], fl('marek', 'with'), 'marek'); await to(10, 7, ['อัลดา', 'วางตะเกียง'], fl('alda', 'stay'), 'alda'); ok(await F('dmLamp') === true, 'the lamp stays with her');
      await p.evaluate(() => document.querySelector('.wm-area header button').click()); await pump("!document.querySelector('.wm-area') && " + quiet, '↩ out'); ok(await F('dm_marek') === 'out', '↩ brings the follower up');
      await p.evaluate(() => { WMFinale() }); await pump(free, 'down again'); ok(await p.evaluate(() => !Object.values(document.querySelector('.wm-area').__t.spots).some(s => s.icon === '👤')), 'nobody is left to find');
    } else { await to(2, 1, ['จับแขน'], fl('holt', 'with'), 'led by the hand'); await click(7, 1); await pump(free, 'pip has no name'); await click(7, 1); await pump(free, 'pip has no name'); ok(await F('dm_pip') === undefined, 'the far ones do not move without a name') }
    for (let i = 0; i < 8 && await p.$('.wm-area'); i++) { await click(12, 4); await pump(free + " || !document.querySelector('.wm-area')", 'the last room', ['ให้พวกเขารอ']) }
    await pump("MainStory.flag(WorldState.game(),'finaleWon')===true", 'won'); ok(fights[fights.length - 1] === (PAPER ? 'hungerPitFreedVoice.north' : 'hungerPitVoice'), 'the last field: ' + fights); ok(await F('dm_holt') === 'out', 'everybody who followed is up');
    const stand = free + " && /ปากเหมือง/.test(document.querySelector('.wm-area header b').textContent)"; await pump(stand, 'the place to stand'); if (SPD) await p.screenshot({ path: SPD + '/dm-side-' + PAPER + '.png' });
    if (PAPER) { await click(3, 2); await pump(free, 'to those who came'); await p.waitForTimeout(200); ok(await p.evaluate(() => /ผู้แสวงบุญ/.test(document.querySelector('.wm-area .say').textContent)), 'those who came are there') }
    await click(9, 4); await pump(free, 'the closed side'); ok(!await F('ending'), 'a closed side does not decide'); await click(11, 2); await pump("MainStory.flag(WorldState.game(),'ending')==='aldren'", 'the side you stand with', ['ยืนตรงนี้']); ok(await F('ending') === 'aldren', 'the end follows where you stand');
    ok(!er.length, 'no page errors ' + er.slice(0, 3));
  } catch (e) { ok(false, 'crashed: ' + e.message) } finally { await b.close(); server.close() }
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
