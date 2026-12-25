/* v98.1647 · the real size of the game window for a page that is still hidden.
   The game opens the town in a frame that is hidden (display: none) while the title, the prologue or a fight is on screen. In there innerWidth / innerHeight are 0, so the 3D town
   took a desktop computer for a phone (no shadows, thin trees) and its camera looked at the whole town at once. Until the frame is laid out, the parent's size is the answer. */
(function () {
  'use strict';
  if (window.parent === window) return;
  for (const k of ['innerWidth', 'innerHeight']) {
    const d = Object.getOwnPropertyDescriptor(window, k); if (!d?.get) continue;
    Object.defineProperty(window, k, { configurable: true, enumerable: true, set: d.set, get: () => { const n = d.get.call(window); if (n) return n; try { return window.parent[k] || n } catch (e) { return n } } });
  }
  /* is this frame really on screen? (hidden itself, or inside something hidden) */
  window.frameShown = () => { try { return !window.frameElement?.closest('[hidden]') } catch (e) { return true } };
})();
window.frameShown ||= () => true;
