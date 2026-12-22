/* Records a battle effect frame by frame, through the real turn code (see .claude/skills/spell-vfx-levels).
   node tools/record-battle-vfx.cjs OUT JOB…   (NODE_PATH=$(npm root -g) · the dev server must be running)
   JOB = card:<id>[:male|female] · skill:<companion>[:<signature level>] · boss:<kind> · fx:<kind>:<level>
   env: STEP ms per picture (40) · N pictures (75) · PORT (8080) · OLD = url pattern of a script to leave out (the look before it) · WIDE=1 whole screen */
'use strict';
const fs = require('fs'), { chromium } = require('playwright');
const [out, ...jobs] = process.argv.slice(2), STEP = +(process.env.STEP || 40), N = +(process.env.N || 75), PORT = process.env.PORT || 8080;
if (!out || !jobs.length) { console.log('usage: node tools/record-battle-vfx.cjs OUT JOB…'); process.exit(1) }
fs.mkdirSync(out, { recursive: true });
const HIDE = '#fbHand,#fbActions,#fbHud,#fbDuel,#fbQueue,#fieldCompass,#fbLbTop,#fbLbBot,#fbHint,#fbCoach,.fb-toast,#fbGoal,#fbUnits,.tip-card,#tips{display:none!important}';
const RANGED = ['luna', 'olwen', 'ren', 'berg', 'sib'];

async function record(browser, job) {
  const [type, id, extra] = job.split(':'), ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(v => localStorage.setItem('projectA.heroVariant', v), type === 'card' && extra || 'male');
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log(job, 'ERROR', e.message));
  page.on('console', m => { if (/VfxGL|shader/i.test(m.text())) console.log(job, m.text().slice(0, 500)) });   /* a broken shader falls back to the old picture without a word */
  if (process.env.OLD) await page.route(process.env.OLD + '*', r => r.abort());
  await page.clock.install();
  await page.goto(`http://localhost:${PORT}/battle-field.html?battle=1&embed=1&sandbox=1&dbg=1&cine=0&r=7&night=0&noflee=1&biome=grass&seed=5&ms=dummy`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__SANDBOX && window.VfxKit && window.GreatGL && window.WeaponAnchors && __SANDBOX.ready(), null, { timeout: 40000 });
  await page.addStyleTag({ content: HIDE });
  const [target, actor] = await page.evaluate(([type, id, extra, far]) => {
    const S = __SANDBOX; S.clear(); const h = S.units()[0]; S.god(true);
    if (type === 'card') { S.setWeapon(id.endsWith('F') ? 'staff' : 'sword'); const m = S.spawnMon('wolf', h.u + 3, h.v, 8).id; S.spawnMon('slime', h.u + 3, h.v + 1, 8); return [m, h.id] }
    if (type === 'skill') { FlatBattle.setSignature(+extra || 0, false); const a = S.spawnAlly(id, h.u + 3, h.v); return [S.spawnMon('wolf', h.u + 3 + far, h.v, 8).id, a.id] }
    if (type === 'boss') { const b = S.spawnMon(id, h.u + 2, h.v, 8); S.spawnAlly('bram', h.u, h.v + 1); return [h.id, b.id] }
    return [S.spawnMon('wolf', h.u + 3, h.v, 8).id, h.id];
  }, [type, id, extra, RANGED.includes(id) ? 3 : 1]);
  await page.clock.runFor(1500); await page.waitForTimeout(1800);   /* pictures load in real time */
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 2000)));
  const [A, B] = await page.evaluate(ids => ids.map(i => __SANDBOX.screen(i)), [actor, target]);
  await page.evaluate(([type, id, extra, target, actor]) => {
    const S = __SANDBOX, unit = i => TownBattle.units().find(u => u.id === i); window.__res = 'pending';
    const run = type === 'card' ? S.play(id, target) : type === 'skill' ? S.skill(actor, target) : type === 'boss' ? S.boss(actor) : (TownBattle.fx(id, unit(target), unit(actor), { level: +extra || 2 }), Promise.resolve('ok'));
    run.then(v => window.__res = v, e => window.__res = 'REJECTED ' + e.message);
  }, [type, id, extra, target, actor]);
  const fit = (v, max) => Math.round(Math.max(0, Math.min(max, v))), clip = process.env.WIDE ? undefined : { x: fit((A.x + B.x) / 2 - 360, 560), y: fit((A.y + B.y) / 2 - 340, 180), width: 720, height: 540 };
  for (let k = 0; k < N; k++) { await page.clock.runFor(STEP); await page.screenshot({ path: `${out}/${type}-${id}${type === 'fx' ? extra || 2 : ''}-${String(k).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 88, clip }) }
  console.log(job, '→', await page.evaluate(() => window.__res)); await ctx.close();
}
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try { for (const j of jobs) await record(browser, j) } finally { await browser.close() }
})().catch(e => { console.error(e.message); process.exit(1) });
