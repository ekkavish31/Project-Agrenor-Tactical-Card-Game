// v98.1665 · how often the 3D town is drawn. A 120 or 144 Hz screen asked for twice the pictures anybody needs, and a town nobody touches was drawn as often as one being walked through.
//   const PACE = makePace();   PACE.skip(t, last, moving) → true: leave this screen refresh out      PACE.idle = nobody has touched anything for a while
// Only screens faster than 105 Hz are halved: 60, 75, 90 and 100 Hz keep their own rhythm (half of 90 would look worse than 90 costs).
const FULL = 9.5, SLOW = 28, WAIT = 3000;   // ms since the last picture · the same while idle (30 fps) · ms without a touch before that
export function makePace(target = window) {
  let at = performance.now(); const touch = () => { at = performance.now() };
  for (const e of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'keyup', 'touchstart', 'resize', 'focus']) target.addEventListener(e, touch, { capture: true, passive: true });
  const P = { idle: false, touch, skip(t, last, moving) { if (moving) touch(); P.idle = performance.now() - at > WAIT; return t - last < (P.idle ? SLOW : FULL) } };
  return P;
}
