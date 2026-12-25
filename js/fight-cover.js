/* v98.1656 · is a full-screen card fight lying over this page?
   A story, training or duel fight opens in a frame ON TOP of the town or the room (js/story-quests.js, js/battle-launcher.js); the page under it is not hidden, so the 3D town
   went on being drawn in every frame of the fight although nobody saw it (first report from a real graphics card, 25 Dec 2026: 10.6 fps in the goat fight). The 2D village had
   its own check for this since v98.1480 (fightCover in village-town.html).
     fightOver() → true while a battle-field.html frame covers the window of this page or of a page it lies in. Looked up again every 200 ms at most. */
(function () {
  'use strict';
  let at = -1e9, on = false;
  const covers = f => {
    if (!/battle-field\.html/.test(f.getAttribute('src') || '')) return false; const w = f.ownerDocument.defaultView, r = f.getBoundingClientRect(); if (r.width < w.innerWidth * .95 || r.height < w.innerHeight * .95) return false;
    const s = w.getComputedStyle(f); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > .99;
  };
  window.fightOver = () => {
    const n = performance.now(); if (n - at < 200) return on; at = n; on = false;
    try { for (let w = window; ; w = w.parent) { if ([...w.document.querySelectorAll('iframe')].some(covers)) return on = true; if (w.parent === w) break } } catch (e) { }
    return on;
  };
})();
