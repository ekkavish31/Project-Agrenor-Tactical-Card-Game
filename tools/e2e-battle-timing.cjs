/* v98.1720 · node tools/e2e-battle-timing.cjs [part,part…|all] [folder for pictures] — nothing changes on a target before the blow lands, and the fight never waits for the card.
   Real battle page (sandbox) on a clock this script turns, 40 ms at a time:
   an attack card · a card on oneself · two enemies hitting the hero in one enemy phase · two move cards played together. Parts: cleave flame guard enemies pair sweep1 sweep2 sweep3. NODE_PATH=$(npm root -g) */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), PARTS = process.argv[2] || 'all', OUT = process.argv[3], STEP = 40, on = x => PARTS === 'all' || PARTS.split(',').includes(x);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
(async () => {
  await new Promise(r => server.listen(0, r)); if (OUT) fs.mkdirSync(OUT, { recursive: true });
  const { chromium } = require('playwright'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), er = [];
  try {
    const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); p.on('pageerror', e => er.push(e.message)); await p.clock.install();
    await p.goto('http://localhost:' + server.address().port + '/battle-field.html?battle=1&embed=1&sandbox=1&dbg=1&warm=1&r=7&night=0&noflee=1&biome=grass&seed=5&ms=dummy', { waitUntil: 'load' });
    await p.waitForFunction(() => window.__SANDBOX?.ready() && window.VfxKit && window.WeaponAnchors && document.querySelector('#fbHand'), null, { timeout: 40000 });
    await p.clock.runFor(1500); await p.waitForTimeout(2500); await p.clock.pauseAt(new Date(await p.evaluate(() => Date.now() + 1000)));
    /* plays `start` and looks at the units every STEP ms until the fight is free again */
    const watch = async (name, ids, start, shots = [], max = 9000, least = 400) => {
      await p.evaluate(start); const log = [];
      for (let ms = 0; ms <= max; ms += STEP) {
        const s = await p.evaluate(ids => ({ busy: TownBattle.busy(), u: ids.map(i => __SANDBOX.seen(i)), cards: [...document.querySelectorAll('.fb-show')].filter(e => e.style.visibility !== 'hidden').map(e => { const r = e.querySelector('.face').getBoundingClientRect(); return { x: r.left, r: r.right, y: r.top, b: r.bottom, turn: e.classList.contains('bl-turn') } }) }), ids);
        log.push({ ms, ...s }); if (OUT && shots.includes(ms)) await p.screenshot({ path: `${OUT}/${name}-${String(ms).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 88 });
        if (ms > least && !s.busy && !s.u.some(u => u?.walking)) break; await p.clock.fastForward(STEP) }
      return log };
    /* every change of what is shown comes with a touch (the white flash of the hit) at that moment or before it — never ahead of the first one */
    const early = (log, n) => { let hit = log[0].u[n].flash; const bad = []; for (let i = 1; i < log.length; i++) { const a = log[i - 1].u[n], c = log[i].u[n]; if (c.flash !== hit && c.flash) { hit = c.flash; continue } if (hit === log[0].u[n].flash && (a.shown.hp !== c.shown.hp || a.shown.sts !== c.shown.sts || a.shown.guard !== c.shown.guard)) bad.push(log[i].ms) } return bad };
    const [hero, foe] = await p.evaluate(() => { const S = __SANDBOX; S.clear(); const h = FlatBattle.hero(S.state()); S.setWeapon('sword'); S.state().rng = () => 0; const a = S.spawnMon('wolf', h.u + 1, h.v, 9), c = S.spawnMon('wolf', h.u, h.v + 1, 9); for (const m of [a, c]) m.atk = 9; h.hp = h.shown = h.maxHp = 400; return [h.id, a.id] });
    const give = id => p.evaluate(([id, foe]) => { const S = __SANDBOX, st = S.state(); FlatBattle.hero(st).stamina = 90; st.spent = 0; st.acted = false; st.turn = 'hero'; st.target = foe; S.giveCard(id, 'hand') }, [id, foe]);
    const click = id => `document.querySelector('#fbHand .fb-card[data-id="${id}"]').click()`;

    for (const id of ['cleave', 'flame'].filter(on)) {
      await give(id); const L = await watch(id, [foe, hero], click(id), [80, 240, 400, 560, 720, 880, 1040]), t0 = L[0], at = L.findIndex(x => x.u[0].shown.hp < t0.u[0].shown.hp), hit = L.findIndex(x => x.u[0].flash !== t0.u[0].flash);
      ok(t0.u[0].real.hp < t0.u[0].shown.hp, id + ': the rules have settled the blow, the target still looks unhurt');
      ok(at > 0 && at >= hit && !early(L, 0).length, `${id}: HP drops with the hit (${L[at]?.ms} ms), nothing before it`);
      const st = L.findIndex(x => x.u[0].shown.sts); ok(!t0.u[0].real.sts || st >= hit, `${id}: status "${t0.u[0].real.sts}" shows ${L[st]?.ms ?? '–'} ms, not before the hit`);
      ok(L.findIndex(x => ['windup', 'strike'].includes(x.u[1].pose)) <= 1, id + ': he draws back the moment the card opens'); ok(L[hit]?.ms <= (id === 'flame' ? 2400 : 900), `${id}: the blow lands ${L[hit]?.ms} ms after the click`);
      const end = L.at(-1); ok(end.u[0].shown.hp === end.u[0].real.hp && end.u[0].shown.sts === end.u[0].real.sts, id + ': at the end the screen shows the truth') }

    let L; if (on('guard')) { await give('guard'); L = await watch('guard', [hero], click('guard'), [400, 800]); const g0 = L[0].u[0];
    ok(g0.real.guard > 0 && g0.shown.guard === 0 && L.find(x => x.u[0].shown.guard > 0)?.ms >= 240, 'guard: the shield counts from the moment its light is there'); ok(L.at(-1).ms < 1700, `guard: free again after ${L.at(-1).ms} ms, the card is still being read`) }
    

    if (on('enemies')) { await p.evaluate(() => { const st = __SANDBOX.state(), h = FlatBattle.hero(st); h.guard = 0; h.sts = {}; h.ct = 0; for (const u of st.units) if (u !== h) { u.ct = 99; u.sts = {}; u.stun = 0; u.slowed = 0 } });
    L = await watch('enemies', [hero], () => { TownBattle.act.end(true); setTimeout(() => document.querySelector('#fbFace .ok').click(), 200) }, [], 24000);
    const drops = L.filter((x, i) => i && x.u[0].shown.hp < L[i - 1].u[0].shown.hp), settled = L.find(x => x.u[0].real.hp < 400);
    ok(drops.length >= 2, `enemy phase: ${drops.length} blows, the bar falls once for each (${drops.map(x => x.u[0].shown.hp).join(' → ')})`); ok(settled && settled.u[0].shown.hp > settled.u[0].real.hp && !early(L, 0).length, 'enemy phase: nothing on the hero changes before the first blow');
    const poison = L.findIndex(x => x.u[0].shown.sts), first = L.findIndex(x => x === drops[0]); ok(!L.some(x => x.u[0].real.sts) || poison < 0 || poison >= first, 'enemy phase: the poison shows with the bite, not before') }

    
    if (on('pair')) { const pair = await p.evaluate(foe => { const st = __SANDBOX.state(), h = FlatBattle.hero(st); for (const u of st.units) if (u !== h) { u.u = h.u + 7; u.v = h.v + 5; u.vu = u.u + .5; u.vv = u.v + .5 } const m = st.deck.movement.hand; m.length = 0; st.mp = 0; h.sts = {}; h.slowed = 0; h.stamina = 100; __SANDBOX.giveCard('walk', 'hand'); __SANDBOX.giveCard('walk', 'hand'); const o = [...FlatBattle.movePlan(st)?.two ? [1] : []]; let to = null, B = st.bounds; for (let u = B.u0; u <= B.u1; u++) for (let v = B.v0; v <= B.v1; v++) { const q = FlatBattle.free(st, u, v) && FlatBattle.walkPlan(st, { u, v }); if (q?.steps?.length === 2 && q.steps.every(s => !s.emergency)) to = { u, v } } window.__to = to; return to }, foe);
    ok(!!pair, 'two move cards reach a far cell');
    L = await watch('pair', [hero], () => { TownBattle.act.walkTo(__to) }, [160, 480, 800, 1200, 2400, 2800, 3200], 9000, 3600);
    const two = L.filter(x => x.cards.length === 2), c = two[0]?.cards.sort((a, b) => a.x - b.x); ok(two.length > 10 && c[0].r <= c[1].x + 2 && Math.abs(c[0].y - c[1].y) < 12, `two cards open side by side for ${two.length * STEP} ms`); ok(c && c[0].x >= 0 && c[0].y >= 0 && c[0].b <= 900, 'both cards are whole on the screen');
    const go = L.findIndex(x => x.u[0].walking); ok(go >= 0 && L[go].ms <= 120, `the walk begins ${L[go]?.ms} ms after the choice, the cards still open`) }
    /* one card for every kind of rule (push, fall, throw, swap, splash, chain, friends joining in …), each companion's skill, a boss's great skill: nothing early, and the truth at the end */
    for (const part of ['sweep1', 'sweep2', 'sweep3'].filter(on)) {
      await p.setViewportSize({ width: 900, height: 600 });
      const all = await p.evaluate(() => { const seen = new Set(), out = []; for (const id of __SANDBOX.cardKeys().combat) { const r = FlatBattle.cardRule(id); if (!r || id.startsWith('mix')) continue; const k = ['push', 'pull', 'bounce', 'throwBack', 'swap', 'vortex', 'leap', 'through', 'aoe', 'chain', 'team', 'retreat', 'mark', 'seed', 'drain', 'douse', 'tile', 'pillar', 'turnAway', 'pierce', 'slow', 'statusAll', 'hits', 'aura', 'baton', 'restore', 'heal'].filter(x => r[x] && !seen.has(x)); if (k.length) { k.forEach(x => seen.add(x)); out.push('card:' + id) } } return [...out, 'skill:bram', 'skill:luna', 'skill:kier', 'skill:mil', 'boss:hunger', 'boss:frostQueen', 'boss:golem'] });
      const mine = all.filter((_, i) => i % 3 === +part.slice(-1) - 1), bad = [];
      for (const job of mine) {
        const ids = await p.evaluate(job => { const [type, id] = job.split(':'), S = __SANDBOX, st = S.state(); S.clear(); const h = FlatBattle.hero(st); st.units.splice(0, st.units.length, h); Object.assign(h, { hp: 300, shown: 300, maxHp: 400, sts: {}, stun: 0, slowed: 0, guard: 0, deadAt: 0, pose: 'idle', cd: 0 }); st.tiles = {}; st.outcome = null; st.turn = 'hero'; st.acted = false; st.spent = 0; st.onceUsed = {}; S.setWeapon(type === 'card' && FlatBattle.cardRule(id).weapon?.[0] || 'sword');
          const range = type === 'card' ? FlatBattle.cardRule(id).range || 1 : 1, d = range > 1 ? 2 : 1, foe = S.spawnMon('wolf', h.u + d, h.v, 3), by = S.spawnMon('wolf', h.u + d, h.v + 1, 3), back = S.spawnMon('wolf', h.u + d + 1, h.v, 3), al = S.spawnAlly(type === 'skill' ? id : 'bram', type === 'skill' ? h.u + d : h.u, h.v - 1); al.hp = al.shown = al.maxHp - 8; let run;
          if (type === 'boss') { const b = S.spawnMon(id, h.u, h.v + 2, 3); run = S.boss(b.id) } else run = type === 'skill' ? (st.target = foe.id, S.skill(al.id, foe.id)) : S.play(id, foe.id);
          window.__res = null; run.then(v => window.__res = String(v), e => window.__res = 'REJECTED ' + e.message + e.stack.slice(0, 300)); return st.units.map(u => u.id) }, job);
        let first = null, prev = null, res = null, moved = 0;
        for (let i = 0; i < 160 && !res; i++) { const s = await p.evaluate(ids => ({ u: ids.map(i => __SANDBOX.seen(i)), res: window.__res }), ids); first ||= s;
          s.u.forEach((x, n) => { if (!x || !prev?.u[n]) return; const o = prev.u[n], changed = x.shown.hp < o.shown.hp || x.shown.sts.length > o.shown.sts.length; if (changed && !s.u.some((y, k) => y && y.flash !== first.u[k]?.flash)) moved = i }); prev = s; res = s.res; if (!res) await p.clock.fastForward(60) }
        if (!res) bad.push(job + ' never ended'); else if (/REJECTED/.test(res)) bad.push(job + ' ' + res); else if (moved) bad.push(job + ' shows a change before any hit (step ' + moved + ')'); else if (prev.u.some(x => x && (x.shown.hp !== x.real.hp || x.shown.sts !== x.real.sts))) bad.push(job + ' ends on a false picture'); if (!/REJECTED/.test(res || '') && res && !/^ok|:/.test(res)) console.log('  (' + job + ': ' + res + ')') }
      ok(!bad.length, `${part}: ${mine.length} moves (${mine.map(x => x.split(':')[1]).join(' ')})` + (bad.length ? ' — ' + bad.join(' | ') : '')) }
    ok(!er.length, 'no page errors' + (er.length ? ': ' + er.slice(0, 3).join(' | ') : ''));
  } catch (e) { ok(false, 'crashed: ' + e.stack.slice(0, 600)) } finally { await b.close(); server.close() }
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
