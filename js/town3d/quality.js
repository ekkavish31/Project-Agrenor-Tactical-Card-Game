// Picture quality of the 3D towns and rooms (25 Dec 2026, user: "the game stutters, the blur is gone, find ways to lighten the load").
// The clay look (lens: blur, warm tones, soft shade in the corners) and the shadows are NEVER switched off any more. What gives way on a slow computer is the number
// of dots drawn, then the number of blur samples (taps) and of looks for the shade in the corners (shades), and how near the far models start (far: metres behind the hero · least: the lightest list everywhere, js/town3d/far-models.js); one step at a time.
// v98.1719 · tol: how many dots of the picture a solid model may be simplified by (js/town3d/far-models.js). A step that brings no speed is taken back (tick): the picture is not made coarser for nothing.
// 28 Dec 2026 · sharp: how closely slanting surfaces are read (js/town3d/sharp.js).
//   localStorage 'projectA.quality3d' = auto (default) | high | mid | low      Settings → คุณภาพภาพ 3D
export const STEPS = [
  { px: 3.7e6, samples: 4, taps: 80, far: 18, tol: .8 },
  { px: 2.3e6, samples: 4, taps: 80, far: 17, tol: 1 },
  { px: 1.5e6, samples: 4, sharp: 4, taps: 56, far: 14, tol: 1.2 },
  { px: 1.0e6, samples: 2, sharp: 2, taps: 40, shades: 9, far: 11, tol: 1.7 },
  { px: .7e6, samples: 2, sharp: 2, taps: 28, shades: 7, far: 8, least: 1, tol: 2.4 },
];
const FIXED = { high: 0, mid: 2, low: 3 }, KEY = 'projectA.quality3d', LAST = 'projectA.quality3dStep2';   // …2: v98.1719 is much lighter, so every computer is measured anew
const read = k => { try { return localStorage.getItem(k) } catch { return null } }, write = (k, v) => { try { localStorage.setItem(k, v) } catch { } };

/** apply(step) is called whenever the step changes. tick(fps) every half second of real play */
/** last: where the automatic step is remembered (a fight keeps its own: another scene, another load) */
export function makeQuality(apply, { fixed = null, last = LAST } = {}) {
  let mode = null, i = 0, slow = 0, fast = 0, ceiling = 0, ready = false, low = 0, before = 0, seen = 0, sum = 0, floor = STEPS.length - 1;   // ready: the page's lens does not exist yet while this is made; the page applies the first step itself
  const q = {
    get step() { return STEPS[i] }, get index() { return i }, get mode() { return mode },
    /** the canvas itself: the screen's own dots, at every step (the people stay sharp; js/town3d/clay.js lens.scale) */
    canvas: (w, h, dpr) => Math.min(dpr, 2, Math.sqrt(STEPS[0].px / Math.max(1, w * h))),
    /** pixels per CSS pixel within this step's budget */
    ratio: (w, h, dpr) => Math.min(dpr, 2, Math.sqrt(STEPS[i].px / Math.max(1, w * h))),
    set(n) { n = Math.max(0, Math.min(STEPS.length - 1, n)); if (n === i) return; i = n; slow = fast = 0; if (mode === 'auto') write(last, String(i)); apply(STEPS[i]) },
    read() { const m = fixed || read(KEY) || 'auto'; if (m === mode) return; mode = m in FIXED ? m : 'auto'; const n = mode === 'auto' ? Math.max(0, Math.min(STEPS.length - 1, +read(last) || 0)) : FIXED[mode]; ceiling = 0; slow = fast = before = 0; floor = STEPS.length - 1; if (n !== i) { i = n; if (ready) apply(STEPS[i]) } },
    /** under 45 fps for 3 s: one step lighter (at once under 15) · over 57 for 20 s: one step back, but never again to a step that was too slow in this visit */
    tick(fps) {
      if (mode !== 'auto') return;
      if (before) { if (++seen > 2) sum += fps; if (seen < 8) return; const now = sum / 6, was = before; before = 0; if (now < 45 && now < was * 1.06) { floor = i - 1; ceiling = Math.min(ceiling, floor); q.set(i - 1); return } }   // 3 s at the lighter step, the first one left out
      if (fps < 45) { fast = 0; low = slow ? low + fps : fps; const n = slow ? q.n + 1 : 1; q.n = n; slow += fps < 15 ? 3 : 1; if (slow >= 6 && i < floor) { const was = low / n; ceiling = i + 1; q.set(i + 1); before = was; seen = sum = 0 } }
      else { slow = 0; if (fps > 57 && i > ceiling) { if (++fast >= 40) q.set(i - 1) } else fast = 0 }
    },
    /** v98.1665 · no step is remembered on this computer yet */
    get fresh() { return mode === 'auto' && read(last) == null },
    /** ms = one picture at the present step. The first step whose picture fits a frame is where this computer starts, instead of stuttering down to it one step at a time.
        About a third of the work (triangles, orders) does not shrink with the dots. A guess too low climbs back by itself (tick) */
    begin(ms) { if (!q.fresh) return; const at = STEPS[i].px; let n = i; while (n < STEPS.length - 1 && ms * (.35 + .65 * STEPS[n].px / at) > 15) n++; if (n !== i) q.set(n); else write(last, String(i)) },
    rest() { slow = fast = before = 0 },
    name: () => ({ auto: 'อัตโนมัติ', high: 'สูง', mid: 'กลาง', low: 'เบา' })[mode] + ' ขั้น ' + (i + 1) + '/' + STEPS.length,
  };
  q.read(); ready = true; addEventListener('storage', e => { if (e.key === KEY) q.read() });
  return q;
}
