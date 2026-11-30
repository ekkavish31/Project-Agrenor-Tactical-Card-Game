/* v98.1219 · UI PRELOAD — the paper frames, buttons and HUD pictures used to start downloading only when a window / the HUD was FIRST drawn (CSS border-image · background-image · <img> built later),
   so on a slow start the frame popped in after the text: an empty window, then the paper. This file is the FIRST script of every page: it starts those pictures downloading at once and keeps
   them decoded, so the first paint already has them.   (CSS background pictures are not tracked by js/img-gate.js — that is why the gate never waited for them.)
   UIPreload.critical : Image[]   what the page's FIRST screen needs (HUD icons · battle HUD …) — img-gate.js waits for these, the battle / village covers wait for UIPreload.ready()
   UIPreload.ready(ms = 4000) → Promise   resolves when every critical picture has decoded (or after ms)  ·  UIPreload.done = true afterwards
   Packs are per page (file name). Lists were measured with the pages' real network requests (v98.1219); add a picture here when a HUD / frame starts using a new one. */
(function (root) {
  'use strict';
  if (root.UIPreload) return;
  const A = 'assets/', M = n => A + 'icons/menu/' + n + '.webp', U = n => A + 'ui/' + n + '.webp';
  /* paper frames + buttons: used by windows on EVERY page (dialogs · quest / lesson card · victory · item-get · card book) */
  const FRAMES = [U('va-frame'), U('sealbook/panel'), U('close-x'), U('battle-btn'), U('battle-btn-hot'), U('battle-btn-warn'), U('story-controls/skip-scene'), U('quest-marker'), U('battle-panel'), U('battle-bar'), U('bar-yellow')];
  const BIG = [U('ivory-panel'), U('va-ribbon'), U('quest-ribbon-red'), ...['v2-reputation', 'v2-jobs', 'v2-elements', 'v2-quests', 'v2-market', 'v2-character', 'v2-journal', 'v2-town-map', 'v2-deck'].map(M)];   /* heavy (70–450 KB) frames + the window-header icons (css/sealbook-ui.css ::before): fetched when the browser is idle */
  const HUDV2 = ['v2-card-book', 'v2-character', 'v2-deck', 'v2-help', 'v2-journal', 'v2-options', 'v2-party', 'v2-system-menu', 'v2-today', 'v2-town-map', 'v2-travel'].map(M);
  const PACK = {
    'village-town': [...HUDV2, M('calendar'), A + 'icons/pack/light.webp', A + 'v03/hud-glyphs-flat.webp'],
    'village-place': [...HUDV2, M('calendar'), M('cardbook'), M('map'), M('party'), M('quest'), M('settings'), M('stats'), M('village'), A + 'icons/pack/light.webp', A + 'v03/hud-glyphs-flat.webp'],
    'place-interior': [...HUDV2, M('calendar'), M('village'), A + 'icons/pack/light.webp', A + 'v03/hud-glyphs-flat.webp'],
    'world-map': ['chest', 'foe', 'lair', 'lore', 'prize', 'spring'].map(n => A + 'icons/exploration/' + n + '.webp'),
    'battle-field': [M('v2-items'), ...['atk', 'fusion', 'refresh', 'speed', 'target', 'time-back', 'time'].map(n => A + 'icons/pack/' + n + '.webp'), U('bar-green'), U('bar-yellow'), U('battle-bar'), U('battle-panel'), U('gem-on'),
      ...['auto-play', 'crystal-absorb', 'crystal-redraw', 'discard-pile', 'draw-pile', 'end-turn', 'grid', 'menu', 'undo-move'].map(n => U('battle-actions/' + n)), U('frames/portrait-gem'), U('frames/portrait-grey'), U('hud/compass-frame'), U('hud/compass-rose'), U('hud/rot-left'), U('hud/rot-right')],
    'index': [...HUDV2, M('calendar'), M('spellbook'), U('cardbook2-open')]
  };
  const page = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  const seen = new Set(), keep = [];
  function load(src) {
    if (seen.has(src)) return null; seen.add(src);
    const im = new root.Image(); im.decoding = 'async'; try { im.fetchPriority = 'high' } catch (e) { } im.src = src; keep.push(im); return im;
  }
  const critical = [...FRAMES, ...(PACK[page] || [])].map(load).filter(Boolean);
  const dec = im => im.decode ? im.decode().catch(() => { }) : Promise.resolve();
  const api = root.UIPreload = { page, critical, keep, done: false, ready(ms = 4000) { return api._p ||= Promise.race([Promise.all(critical.map(dec)), new Promise(r => setTimeout(r, ms))]).then(() => { api.done = true }) }, big: BIG };
  api.ready();
  /* heavy pictures: after the page has loaded and the browser is idle (a window needs them much later; the cache is shared with every frame of the game) */
  const later = () => { for (const s of BIG) load(s) };
  if (document.readyState === 'complete') setTimeout(later, 300); else root.addEventListener('load', () => (root.requestIdleCallback || (f => setTimeout(f, 400)))(later), { once: true });
})(window);
