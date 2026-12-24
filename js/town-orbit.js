/* v98.1608 · FREE CAMERA for the 3D town (user, 23 Dec 2026: turn the view by hand, no more 90° buttons).
   Drag the scene (mouse: any button · touch: one finger) = turn and tilt the camera · a press that does not move stays a click / tap.
   Two fingers on the scene = pinch zoom (js/touch.js), never a turn. A finger on the joystick does not count, so one thumb walks while the other turns.
   Loads BEFORE js/shift-walk.js, js/town-npcs.js and js/town-quest.js: those stop pointer events they use, and this file must see every press and release.
     TownOrbit.set({ canvas, ok: () => bool, move: (dx, dy) => void })   dx, dy in CSS px since the last move
     TownOrbit.clicked()   the press that is ending began on the scene and did not turn the camera (ask in a pointerup handler)
     TownOrbit.active()    turning right now */
(function (root) {
  'use strict';
  if (root.TownOrbit || typeof document === 'undefined') return;
  const SLOP = { mouse: 6, touch: 10 };   // px a press may wander and still be a click (js/shift-walk.js and js/town-quest.js use 6 too)
  const pts = new Map(); let cfg = null, dragged = false, clicked = false, turning = null;
  const setTurning = id => { if ((turning === null) !== (id === null)) cfg.canvas.classList.toggle('turning', id !== null); turning = id };
  const drop = id => { if (pts.delete(id) && turning === id) setTurning(null) };
  addEventListener('pointerdown', e => {
    if (!cfg || e.target !== cfg.canvas) return;
    if (e.pointerType !== 'touch') pts.clear();   // one mouse: a release outside the window was never told
    if (!pts.size) dragged = false;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
    if (pts.size > 1) { dragged = true; setTurning(null) }
  }, true);
  addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return;
    if (e.pointerType !== 'touch' && !e.buttons) { drop(e.pointerId); return }
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (pts.size > 1 || (cfg.ok && !cfg.ok())) { p.x = e.clientX; p.y = e.clientY; return }
    if (turning === null) {
      if (!dragged && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) <= (SLOP[e.pointerType] || SLOP.mouse)) return;
      dragged = true; p.x = e.clientX; p.y = e.clientY; setTurning(e.pointerId);   // starts from here: no jump by the few px of the slop
      try { cfg.canvas.setPointerCapture(e.pointerId) } catch (x) { }
      return;
    }
    p.x = e.clientX; p.y = e.clientY; cfg.move(dx, dy);
  }, true);
  addEventListener('pointerup', e => { clicked = pts.has(e.pointerId) && !dragged; drop(e.pointerId) }, true);
  addEventListener('pointercancel', e => { if (pts.has(e.pointerId)) dragged = true; drop(e.pointerId) }, true);
  addEventListener('blur', () => { pts.clear(); if (cfg) setTurning(null) });
  root.TownOrbit = { set(c) { cfg = c; c.canvas.addEventListener('contextmenu', e => e.preventDefault()) }, clicked: () => clicked, active: () => turning !== null };
})(globalThis);
