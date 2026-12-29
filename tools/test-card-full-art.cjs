/* node tools/test-card-full-art.cjs — verify shipped card sources, editor overrides and both hero variants. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const shipped = JSON.parse(read('data/asset-manifest.json')).assets;
const refs = ['attack', 'guard', 'line', 'snipe', 'frost', 'whirl', 'flame', 'rest', 'push', 'mend', 'walk', 'step', 'run', 'skill', 'spell', 'sprint', 'pull', 'dive', 'formation', 'tide', 'evade', 'firstAid', 'counter', 'backstab', 'ambush'];
const decks = require('../js/tactics-decks.js');
for (const deck of ['STARTER', 'DEFAULT']) {
  for (const group of Object.values(decks[deck])) {
    for (const ref of Object.keys(group)) assert.ok(refs.includes(ref), 'Missing ' + deck + ' art coverage: ' + ref);
  }
}
const art = html => html.match(/class="cf-art"><img src="([^"]+)"/)[1];
for (const look of ['full', 'paper']) {
  const window = { location: { search: '?card=' + look }, FlatBattle: require('../js/flat-battle.js') };
  vm.runInNewContext(read('js/card-face.js'), { window, URLSearchParams });
  for (const ref of refs) {
    const src = shipped.find(a => a.id === 'tactic-card-' + ref).file;
    const move = Object.hasOwn(decks.MOVE, ref);
    const c = { family: move ? 'move' : 'action', ref, id: (move ? 'm-' : 'a-') + ref, art: { src } };
    for (const hero of ['male', 'female']) {
      window.HeroVariant = { get: () => hero };
      const full = 'assets/cards/full/art-' + ref + (ref === 'flame' ? '-' + hero : '') + '.webp';
      assert.ok(fs.existsSync(path.join(root, full)), full);
      for (const mini of [true, false]) {
        const render = card => window.CardFace.html(card, { mini });
        assert.equal(art(render(c)), look === 'full' ? full : src);
        assert.equal(art(render({ ...c, art: { src: 'custom.webp' } })), 'custom.webp');
        assert.equal(art(render({ ...c, art: { src, data: 'data:image/webp;base64,custom' } })), 'data:image/webp;base64,custom');
        assert.equal(art(render({ ...c, family: 'unit' })), src);
        assert.equal(art(render({ ...c, family: move ? 'action' : 'move' })), src);
      }
    }
  }
  const ranger = { family: 'action', ref: 'snipe', main: { label: 'เล็งไกลแม่นยำ อ่อนแรง 35%' } };
  assert.equal(window.CardFace.html(ranger).split('อ่อนแรง 35%').length, 2);
  assert.ok(window.CardFace.html({ ...ranger, paperText: 'เล็งไกล' }).includes('อ่อนแรง 35%'));
}
console.log('Full art: ' + refs.length + ' cards, both heroes, full/mini, paper and overrides passed.');
