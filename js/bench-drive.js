/* v98.1571 · hands for the performance check, the full-loop test and the autoplay bot: turn and move the camera of whatever 3D page is on screen.
   Each function takes the page's window. The town may have the hand-turned camera (V3D.look) or the older quarter turns (V3D.turn), the battle the live
   3D field (FieldLive) or the flat one: the page is asked, never the version.
     BenchDrive.turn(w, rad)    turn the view by an angle · true when the page can turn
     BenchDrive.sway(w, t, dt)  one frame of a slow look around (t = seconds since the start)
     BenchDrive.walkOn(w, i)    3D town: walk to the i-th place on a long tour of the town
     BenchDrive.is3d(w)         the page on screen is drawn from 3D models */
(function (root) {
  'use strict';
  const live = w => w.FieldLive?.on ? w.FieldLive : null;
  const is3d = w => !!(w.V3D || live(w));
  let owed = 0;   // the older town camera only knows quarter turns: small angles add up to one
  function turn(w, rad) {
    const V = w.V3D, F = live(w);
    if (V?.look) { const v = V.view(); V.look(v.yaw + rad, v.tilt); return true }
    if (V?.turn) { owed += rad; if (Math.abs(owed) >= Math.PI / 2) { V.turn(Math.sign(owed)); owed = 0 } return true }
    if (F) { F.cam.th += rad; w.__fieldTouchAt = w.performance.now(); return true }
    return false;
  }
  /* the flat world map has no angle: it is dragged and zoomed like a player does */
  function pan(w, t) {
    const cv = w.document.getElementById('wm'); if (!cv) return false; const r = cv.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.min(r.width, r.height) * .3;
    const at = (type, px, py, buttons) => cv.dispatchEvent(new w.PointerEvent(type, { bubbles: true, pointerId: 1, pointerType: 'mouse', button: 0, buttons, clientX: px, clientY: py }));
    if (!pan.down) { pan.down = true; at('pointerdown', x, y, 1) }
    at('pointermove', x + Math.sin(t * .9) * R, y + Math.sin(t * .6) * R, 1);
    if (Math.floor(t * 2) !== pan.z) { pan.z = Math.floor(t * 2); cv.dispatchEvent(new w.WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: pan.z % 8 < 4 ? 100 : -100, clientX: x, clientY: y })) }
    return true;
  }
  const letGo = w => { if (!pan.down) return; pan.down = false; const cv = w.document.getElementById('wm'); cv?.dispatchEvent(new w.PointerEvent('pointerup', { bubbles: true, pointerId: 1, pointerType: 'mouse', clientX: 0, clientY: 0 })) };
  function sway(w, t, dt) { if (w.WorldMap) return pan(w, t); return turn(w, dt * .55) }
  /* places in an order that crosses the town each time instead of going next door */
  function walkOn(w, i) {
    const V = w.V3D; if (!V) return false; const P = V.PLACES.filter(p => !p.gate); if (!P.length) return false;
    const far = [...P].sort((a, b) => Math.hypot(b.stand[0] - V.H.x, b.stand[1] - V.H.z) - Math.hypot(a.stand[0] - V.H.x, a.stand[1] - V.H.z)), p = far[(i * 2) % Math.min(6, far.length)];
    return V.walkTo(p.stand[0], p.stand[1]);
  }
  root.BenchDrive = { is3d, live, turn, sway, letGo, walkOn };
})(globalThis);
