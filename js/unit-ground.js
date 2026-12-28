/* v98.1550 · UNIT GROUND — what makes a flat 2D character stand ON the ground instead of floating over it (owner 22 Dec 2026: R18 field first, then "ทำให้หมดเลย"):
   1) a small dark contact spot under EACH foot, where the drawn picture really touches the ground (the old single oval lay between and below the boots),
   2) a soft shadow of the character's own outline, thrown the same way as the shadows of the field's fence, plants and trees.
      Outdoors by day only; at night, in a mine and indoors there is no sun: feet() = the contact spots over a faint wide oval. The 3D towns cast the second one with their own sun (js/town3d/actors3d.js).
   Everything is read from the picture that is being drawn, once per picture, so walk frames and attack poses need no data of their own.
   UnitGround.draw(g, s) · UnitGround.feet(g, s) → false when the picture cannot be read (the caller draws its plain oval) · s = { img, sx, sy, sw, sh (crop, optional), x, y (where the feet point is), left, top, w, h (picture box relative to x, y), flip, lift, a, sun (0..1),
   mid + tilt (optional, v98.1736) = where the middle of the body stands in the picture (0..1) and which side of it is nearer: a long step has one foot on the ground line, and a shadow hinged at that foot jumps about while the monster walks } */
(() => {
  /* the sun stands at (-26, 62, 34), the camera at 45° / 30°: one px of height throws UP px of shadow, one px of width lies along SIDE */
  const SUN = { up: [.79, -.053], side: [.13, .5] }, INK = '24,20,12', N = 96;
  const cache = new WeakMap();
  function read(s) {
    const iw = s.img.naturalWidth || s.img.width, ih = s.img.naturalHeight || s.img.height, sx = s.sx || 0, sy = s.sy || 0, sw = s.sw || iw, sh = s.sh || ih;
    let per = cache.get(s.img); if (!per) cache.set(s.img, per = new Map());
    const key = sx + ',' + sy + ',' + sw + ',' + sh; if (per.has(key)) return per.get(key);
    let r = null;
    try {
      const c = document.createElement('canvas'), W = c.width = N, H = c.height = Math.max(8, Math.round(N * sh / sw)), x = c.getContext('2d', { willReadFrequently: true });
      x.imageSmoothingQuality = 'high'; x.drawImage(s.img, sx, sy, sw, sh, 0, 0, W, H);
      const d = x.getImageData(0, 0, W, H).data, low = new Int16Array(W).fill(-1); let bot = -1, top = H;
      for (let i = 0; i < W; i++) for (let j = H - 1; j >= 0; j--) if (d[(j * W + i) * 4 + 3] > 140) { low[i] = j; bot = Math.max(bot, j); break }
      if (bot >= 0) {
        for (let j = 0; j < bot && top === H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 140) { top = j; break }
        /* feet = runs of columns whose lowest pixel is close to the ground line */
        const near = (bot - top) * .1, feet = []; let run = null;
        for (let i = 0; i <= W; i++) { const on = i < W && low[i] >= bot - near; if (on) { run = run || { a: i, b: i, y: 0 }; run.b = i; run.y = Math.max(run.y, low[i]) } else if (run) { if (run.b - run.a >= 2) feet.push(run); run = null } }
        if (feet.length) {
          const f = feet.map(q => ({ x: (q.a + q.b + 1) / 2 / W, y: (q.y + 1) / H, r: (q.b - q.a + 1) / 2 / W }));
          /* the outline in shadow ink, small (scaling it up is the blur), fading towards the head */
          const k = 60 / N, m = 3, o = document.createElement('canvas'); o.width = Math.round(W * k) + m * 2; o.height = Math.round(H * k) + m * 2; const q = o.getContext('2d'); q.imageSmoothingQuality = 'high';
          q.drawImage(c, m, m, o.width - m * 2, o.height - m * 2); q.globalCompositeOperation = 'source-in';
          const gr = q.createLinearGradient(0, m + bot * k, 0, m + top * k); gr.addColorStop(0, `rgba(${INK},1)`); gr.addColorStop(.35, `rgba(${INK},.92)`); gr.addColorStop(1, `rgba(${INK},.7)`); q.fillStyle = gr; q.fillRect(0, 0, o.width, o.height);
          /* v98.1731 · a body that lies on the ground in one piece (a heap of tentacles, a leech): its ground is a wide oval BEHIND the front edge, not a row of feet — without this its shadow hung far below it */
          const big = f.reduce((n, v) => v.r > n.r ? v : n, f[0]), mass = big.r * 2 * W > (bot - top) * .8 ? big.r : 0;
          r = { mass, f, o, pad: m / (o.width - m * 2), padY: m / (o.height - m * 2), cx: f.reduce((n, v) => n + v.x, 0) / f.length, cy: f.reduce((n, v) => n + v.y, 0) / f.length, tilt: f.length > 1 && f[f.length - 1].y < f[0].y ? -1 : 1 };
        }
      }
    } catch (e) { r = null }   /* a picture from another origin cannot be read: the caller keeps the plain oval */
    per.set(key, r); return r;
  }
  let spot = null;
  function blob() { if (spot) return spot; spot = document.createElement('canvas'); spot.width = spot.height = 64; const x = spot.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${INK},1)`); gr.addColorStop(.45, `rgba(${INK},.8)`); gr.addColorStop(1, `rgba(${INK},0)`); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return spot }
  function draw(g, s) {
    const { up: UP, side: SIDE } = window.UnitGround.sun;   // the free battle camera (js/field-live.js) turns the sun with the view
    const r = read(s); if (!r) return false; const sun = s.sun ?? 1;
    const fl = s.flip ? -1 : 1, cx = s.mid ?? r.cx, X = v => s.x + fl * (s.left + v * s.w), Y = v => s.y + s.top + v * s.h, up = Math.max(0, s.lift || 0), a = (s.a ?? 1) * (up ? .7 : 1), side = (s.tilt || r.tilt) * fl;
    if (sun < 1) { const w = s.w * .2 * (up ? .8 : 1); g.save(); g.globalAlpha = .3 * (1 - sun) * a; g.drawImage(blob(), X(r.cx) - w, Y(r.cy) + up - w * .42, w * 2, w * .84); g.restore() }
    if (sun > 0) {
    g.save(); g.imageSmoothingEnabled = true;
    const back = r.mass * s.w * .42;
    /* thrown shadow: the outline laid on the ground, hinged at the middle of the feet; in the air it slides away along the sun */
    g.globalAlpha = .8 * a * sun; g.translate(X(cx) + UP[0] * up, Y(r.cy) - back + up + UP[1] * up); g.transform(SIDE[0] * side, SIDE[1] * side, -UP[0], -UP[1], 0, 0); if (fl < 0) g.scale(-1, 1);
    g.drawImage(r.o, -(cx + r.pad) * s.w, -(r.cy + r.padY) * s.h, s.w * (1 + 2 * r.pad), s.h * (1 + 2 * r.padY)); g.restore() }
    if (!up) { g.save(); const b = blob(); for (const f of r.f) { const m = r.mass && f.r === r.mass, w = Math.max(6, f.r * s.w * (m ? 1.15 : 1.6)), h = w * (m ? .34 : .46), x = X(f.x) + w * (m ? .03 : .1), y = Y(f.y) - h * (m ? .72 : .12); g.globalAlpha = .92 * a; g.drawImage(b, x - w, y - h, w * 2, h * 2) } g.restore() }
    return true;
  }
  window.UnitGround = { sun: SUN, draw, feet: (g, s) => draw(g, { ...s, sun: 0 }) };
})();
