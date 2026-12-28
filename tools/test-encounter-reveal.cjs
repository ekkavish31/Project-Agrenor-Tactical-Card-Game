// Run against the local game server on port 8768. Keep the parent cover up
// deliberately after the battle is ready to catch early turn or dialogue starts.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', msg => { if (/VfxGL|battle warm|INVALID_OPERATION/.test(msg.text())) errors.push(msg.text()) });
    await page.addInitScript(() => {
      const proto = WebGLRenderingContext.prototype, link = proto.linkProgram;
      window.links = 0;
      proto.linkProgram = function (...args) { window.links++; return link.apply(this, args) };
    });
    await page.goto('http://localhost:8768/js/game-version.js');
    await page.evaluate(real => {
      document.body.innerHTML = '<div id="qbCut"></div><iframe width="900" height="500"></iframe>';
      const f = document.querySelector('iframe');
      addEventListener('message', e => {
        if (e.source === f.contentWindow && e.data?.type === 'agrenor-battle-ready') window.readyAt = performance.now();
      });
      f.src = '/battle-field.html?battle=1&embed=1&cine=0&tut=pumpkin&ms=pumpkin&dbg=1' + (real ? '&look=r19' : '');
    }, process.argv.includes('--3d'));
    await page.waitForFunction(() => !!window.readyAt, null, { timeout: 120000 });
    const frame = page.frames()[1];
    await page.waitForTimeout(1600);
    assert.equal(await frame.locator('#btTalk,#fbIntro,#fbScenePanel').count(), 0);
    assert.equal(await frame.evaluate(() => TownBattle.busy()), true);
    const linked = await frame.evaluate(() => window.links);
    assert.ok(linked > 3, 'spell programs prepared under cover');
    await page.evaluate(() => document.getElementById('qbCut').remove());
    await frame.waitForSelector('#btTalk', { timeout: 15000 });
    const extra = await frame.evaluate(() => {
      const g = document.getElementById('world').getContext('2d'), at = { x: 120, y: 120 }, start = window.links;
      if (!MeleeGL.draw(g, { kind: 'sword', seed: 1 }, .3, at, { x: 60, y: 100 }, 70)) throw Error('melee failed');
      return window.links - start;
    });
    assert.equal(extra, 0, 'no new shader program on first sword attack');
    const paths = await frame.evaluate(() => {
      const cv = document.createElement('canvas'); cv.width = 360; cv.height = 180;
      const g = cv.getContext('2d'), start = window.links;
      const result = [false, true].map(gold => {
        g.clearRect(0, 0, 360, 180);
        const points = [{ x: 24, y: 40 }, { x: 192, y: 40 }, { x: 192, y: 130 }];
        if (!VfxGL.route(g, points, 1400, gold)) throw Error('route shader failed');
        return [40, 46, 70].map(y => [...g.getImageData(90, y, 1, 1).data].slice(0, 3));
      });
      return { result, links: window.links - start };
    });
    assert.equal(paths.links, 0);
    const [cyan, gold] = paths.result;
    assert.ok(cyan[0][2] > 150 && cyan[1][2] > cyan[1][0] && cyan[1][2] > cyan[2][2], 'cyan aura fades');
    assert.ok(gold[0][0] > 150 && gold[1][0] > gold[1][2] && gold[1][0] > gold[2][0], 'gold aura fades');
    const mask = await frame.evaluate(async () => {
      const u = TownBattle.units().find(x => x.side === 'monster');
      u.evolved = true; u.kind = 'pumpkinBoss'; u.el = 'earth';
      const proto = CanvasRenderingContext2D.prototype, draw = proto.drawImage, aura = EvolveGL.aura;
      let glows = 0, result;
      EvolveGL.aura = (...args) => { glows++; return aura(...args) };
      proto.drawImage = function (src, ...args) {
        if (this.globalCompositeOperation === 'color' && args.length === 8) {
          const [x, y, w, h] = args, rgba = src.getContext('2d').getImageData(x, y, w, h).data;
          let opaque = 0;
          for (let i = 3; i < rgba.length; i += 4) if (rgba[i] > 0) opaque++;
          result = { glows, opaque, area: w * h };
        }
        return draw.call(this, src, ...args);
      };
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 720; canvas.height = 540;
        const g = canvas.getContext('2d'), p = project(u.vu, u.vv);
        g.translate(360 - p.x, 360 - p.y);
        await MonsterArt.prepare('pumpkinBoss');
        TownBattle.tint(u, 'water'); u.tint.t0 -= 120; glows = 0;
        TownBattle.draw(g, performance.now(), 'rest');
        return result;
      } finally { proto.drawImage = draw; EvolveGL.aura = aura; u.tint = null }
    });
    console.log('Water tint on an evolved pumpkin:', mask);
    assert.equal(mask.glows, 1, 'only the real monster gets an aura, never its tint mask');
    assert.ok(mask.opaque > 0 && mask.opaque < mask.area * .4, 'only the body is blue');
    assert.deepEqual(errors, []);
    console.log('PASS: dialogue held through reveal,', linked, 'links before reveal,', extra, 'new links on first sword attack');
  } finally { await browser.close() }
})().catch(e => { console.error(e); process.exitCode = 1 });
