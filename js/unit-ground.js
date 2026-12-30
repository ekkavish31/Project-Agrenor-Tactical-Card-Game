/* v98.1550 · UNIT GROUND — what makes a flat 2D character stand ON the ground instead of floating over it (owner 22 Dec 2026: R18 field first, then "ทำให้หมดเลย"):
   1) a small dark contact spot under EACH foot, where the drawn picture really touches the ground (the old single oval lay between and below the boots),
   2) a soft shadow of the character's own outline, thrown the same way as the shadows of the field's fence, plants and trees.
      Outdoors by day only; at night, in a mine and indoors there is no sun: feet() = the contact spots over a faint wide oval. The 3D towns cast the second one with their own sun (js/town3d/actors3d.js).
   Everything is read from the picture that is being drawn, once per picture, so walk frames and attack poses need no data of their own.
   UnitGround.draw(g, s) · UnitGround.feet(g, s) → false when the picture cannot be read (the caller draws its plain oval) · s = { img, sx, sy, sw, sh (crop, optional), x, y (where the feet point is), left, top, w, h (picture box relative to x, y), flip, lift, a, sun (0..1), stride (attack picture: look for a far boot),
   mid + tilt (optional, v98.1736) = where the middle of the body stands in the picture (0..1) and which side of it is nearer: a long step has one foot on the ground line, and a shadow hinged at that foot jumps about while the monster walks } */
(() => {
  /* the sun stands at (-26, 62, 34), the camera at 45° / 30°: one px of height throws UP px of shadow, one px of width lies along SIDE */
  const SUN = { up: [.79, -.053], side: [.13, .5] }, INK = '24,20,12', N = 96;
  const cache = new WeakMap();
  function read(s) {
    const iw = s.img.naturalWidth || s.img.width, ih = s.img.naturalHeight || s.img.height, sx = s.sx || 0, sy = s.sy || 0, sw = s.sw || iw, sh = s.sh || ih;
    let per = cache.get(s.img); if (!per) cache.set(s.img, per = new Map());
    const key = sx + ',' + sy + ',' + sw + ',' + sh + (s.stride ? ',s' : ''); if (per.has(key)) return per.get(key);
    let r = null;
    try {
      const c = document.createElement('canvas'), W = c.width = N, H = c.height = Math.max(8, Math.round(N * sh / sw)), x = c.getContext('2d', { willReadFrequently: true });
      x.imageSmoothingQuality = 'high'; x.drawImage(s.img, sx, sy, sw, sh, 0, 0, W, H);
      const d = x.getImageData(0, 0, W, H).data, low = new Int16Array(W).fill(-1); let bot = -1, top = H;
      for (let i = 0; i < W; i++) for (let j = H - 1; j >= 0; j--) if (d[(j * W + i) * 4 + 3] > 140) { low[i] = j; bot = Math.max(bot, j); break }
      if (bot >= 0) {
        for (let j = 0; j < bot && top === H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 140) { top = j; break }
        /* feet = runs of columns whose lowest pixel is close to the ground line (a body longer than it is tall stands on four legs: its far paws are drawn higher up) */
        let x0 = W, x1 = 0; for (let i = 0; i < W; i++) if (low[i] >= 0) { x0 = Math.min(x0, i); x1 = i }
        const near = (bot - top) * (x1 - x0 > (bot - top) * .85 ? .24 : .1), feet = []; let run = null;
        for (let i = 0; i <= W; i++) { const on = i < W && low[i] >= bot - near; if (on) { run = run || { a: i, b: i, y: 0 }; run.b = i; run.y = Math.max(run.y, low[i]) } else if (run) { if (run.b - run.a >= 2) feet.push(run); run = null } }
        /* v98.1761 · stride (attack pictures): in a deep lunge the far boot is drawn higher than the rule above allows, so it got no contact spot and hung in the air. With one foot found, the lowest point well to the side of it is the other */
        if (s.stride && feet.length === 1) {
          const q = feet[0], tall = bot - top, gap = tall * .12; let m = -1; for (let i = 0; i < W; i++) if ((i < q.a - gap || i > q.b + gap) && low[i] > m) m = low[i];
          if (m >= bot - tall * .2) { run = null; for (let i = 0; i <= W; i++) { const on = i < W && (i < q.a - 1 || i > q.b + 1) && low[i] >= m - tall * .035; if (on) { run = run || { a: i, b: i, y: 0 }; run.b = i; run.y = Math.max(run.y, low[i]) } else if (run) { if (run.y === m && run.b - run.a >= 3) { feet.push(run); break } run = null } } feet.sort((a, b) => a.a - b.a) }
        }
        if (feet.length) {
          const f = feet.map(q => ({ x: (q.a + q.b + 1) / 2 / W, y: (q.y + 1) / H, r: (q.b - q.a + 1) / 2 / W }));
          /* the outline in shadow ink, small (scaling it up is the blur), fading towards the head */
          const k = 60 / N, m = 3, o = document.createElement('canvas'); o.width = Math.round(W * k) + m * 2; o.height = Math.round(H * k) + m * 2; const q = o.getContext('2d'); q.imageSmoothingQuality = 'high';
          q.drawImage(c, m, m, o.width - m * 2, o.height - m * 2); q.globalCompositeOperation = 'source-in';
          const gr = q.createLinearGradient(0, m + bot * k, 0, m + top * k); gr.addColorStop(0, `rgba(${INK},1)`); gr.addColorStop(.35, `rgba(${INK},.92)`); gr.addColorStop(1, `rgba(${INK},.7)`); q.fillStyle = gr; q.fillRect(0, 0, o.width, o.height);
          /* v98.1731 · a body that lies on the ground in one piece (a heap of tentacles, a leech): its ground is a wide oval BEHIND the front edge, not a row of feet — without this its shadow hung far below it */
          const big = f.reduce((n, v) => v.r > n.r ? v : n, f[0]), mass = big.r * 2 * W > (bot - top) * .8 ? big.r : 0;
          r = { mass, f, o, cx: f.reduce((n, v) => n + v.x, 0) / f.length, cy: f.reduce((n, v) => n + v.y, 0) / f.length, top: top / H, legs: legsOf(f, low, bot, top, W) / H, m, casts: new Map(), tilt: f.length > 1 && f[f.length - 1].y < f[0].y ? -1 : 1 };
        }
      }
    } catch (e) { r = null }   /* a picture from another origin cannot be read: the caller keeps the plain oval */
    per.set(key, r); return r;
  }
  /* how high the legs part (rows of the small picture): the shadow of each leg runs from its own foot up to here, above it the body is one piece */
  function legsOf(f, low, bot, top, W) { const all = bot - top; if (f.length < 2) return all * .3; let up = 0; for (let i = 1; i < f.length; i++) { const c = Math.round((f[i - 1].x + f[i].x) / 2 * W); up = Math.max(up, low[c] < 0 ? 0 : bot - low[c]) } return Math.max(all * .2, Math.min(all * .42, up)) }
  /* v98.1736 · the thrown shadow, laid out once for a picture, a sun and a side (user, 28 Dec 2026: "ให้ทอดออกมาจากเท้า"). Before, the whole outline turned about ONE point between the boots, so the shadow's legs
     lay across the real ones and touched neither foot. Now every leg starts at its own foot and they meet in the body's shadow. Lengths are in widths of the picture, 0,0 = middle of the feet, x to the right on the screen */
  function cast(r, fl, ratio, UP, SIDE, lean) {   // lean: the side the ground runs to, given for a walk — a lifted paw must not turn the whole shadow over from picture to picture
    const key = [fl, lean || 0, ratio.toFixed(2), ...[...UP, ...SIDE].map(v => v.toFixed(2))].join(); let c = r.casts.get(key); if (c) return c; if (r.casts.size > 24) r.casts.clear();
    const f = r.f, tilt = (lean || r.tilt) * fl, tall = Math.max(.05, (r.cy - r.top) * ratio), sg = Math.abs(SIDE[0]) > .35 ? Math.sign(SIDE[0]) : tilt, k = Math.min(.85, .25 + .5 * (f[f.length - 1].x - f[0].x) / tall);
    let A = [SIDE[0] * sg * (1 - k) + k, SIDE[1] * sg * (1 - k) + tilt * .36 * k]; { const thin = A[0] * UP[1] - A[1] * UP[0], sn = Math.sign(thin) || 1; if (Math.abs(thin) < .24 && Math.abs(UP[0]) > .2) A[1] -= (sn * .24 - thin) / UP[0] }   // never edge-on to the sun: the shadow keeps some breadth
    const v0 = r.cy - r.legs, o = r.o, iw = o.width - r.m * 2, ih = o.height - r.m * 2, parts = [], cut = Math.round(r.m + v0 * ih), at = (P, dv, sx, sy, sw, sh) => {   // P = where the picture's u = 0, v = v0 lands, dv = the step for v
      const ax = A[0] * fl / iw, ay = A[1] * fl / iw, bx = dv[0] / ih, by = dv[1] / ih; parts.push({ t: [ax, ay, bx, by, P[0] - ax * r.m - bx * (r.m + v0 * ih), P[1] - ay * r.m - by * (r.m + v0 * ih)], s: [sx, sy, sw, sh] }) };
    const high = r.legs * ratio, u0 = [-A[0] * fl * r.cx + UP[0] * high, -A[1] * fl * r.cx + UP[1] * high]; at(u0, [-UP[0] * ratio, -UP[1] * ratio], 0, 0, o.width, cut + 1);
    f.forEach((q, i) => { const d = fl * (q.x - r.cx), foot = [d, (q.y - r.cy) * ratio], head = [A[0] * d + UP[0] * high, A[1] * d + UP[1] * high], n = Math.max(.02, q.y - v0), l = i ? Math.round(r.m + (f[i - 1].x + q.x) / 2 * iw) : 0, e = i + 1 < f.length ? Math.round(r.m + (f[i + 1].x + q.x) / 2 * iw) : o.width;
      at(u0, [(foot[0] - head[0]) / n, (foot[1] - head[1]) / n], l, cut, e - l, o.height - cut) });
    let x0 = 9, y0 = 9, x1 = -9, y1 = -9; for (const { t, s } of parts) for (const [x, y] of [[s[0], s[1]], [s[0] + s[2], s[1]], [s[0], s[1] + s[3]], [s[0] + s[2], s[1] + s[3]]]) { const X = t[0] * x + t[2] * y + t[4], Y = t[1] * x + t[3] * y + t[5]; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y) }
    const K = 110, cv = document.createElement('canvas'); cv.width = Math.max(2, Math.ceil((x1 - x0) * K) + 4); cv.height = Math.max(2, Math.ceil((y1 - y0) * K) + 4); const q = cv.getContext('2d'); q.imageSmoothingQuality = 'high';
    for (const { t, s } of parts) { if (s[2] < 1 || s[3] < 1) continue; q.setTransform(t[0] * K, t[1] * K, t[2] * K, t[3] * K, (t[4] - x0) * K + 2, (t[5] - y0) * K + 2); q.drawImage(o, ...s, ...s) }
    c = { cv, x: x0 - 2 / K, y: y0 - 2 / K, w: cv.width / K, h: cv.height / K }; r.casts.set(key, c); return c;
  }
  let spot = null;
  function blob() { if (spot) return spot; spot = document.createElement('canvas'); spot.width = spot.height = 64; const x = spot.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${INK},1)`); gr.addColorStop(.45, `rgba(${INK},.8)`); gr.addColorStop(1, `rgba(${INK},0)`); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return spot }
  /* the contact spot under each foot. v98.1761 · an attack picture draws its own right under the figure (js/town-battle.js shadow), not in the ground pass: there a step or a low wall beside the fighter cut the far boot's spot away and the boot hung in the air */
  function spots(g, s, r = read(s)) {
    if (!r || s.lift > 0) return; const fl = s.flip ? -1 : 1, X = v => s.x + fl * (s.left + v * s.w), Y = v => s.y + s.top + v * s.h, a = s.a ?? 1, k = s.stride ? 1.2 : 1, dn = s.stride ? -.1 : .12, b = blob();
    g.save(); for (const f of r.f) { const m = r.mass && f.r === r.mass, w = Math.max(6, f.r * s.w * (m ? 1.15 : 1.6)) * k, h = w * (m ? .34 : .46), x = X(f.x) + w * (m ? .03 : .1), y = Y(f.y) - h * (m ? .72 : dn); g.globalAlpha = .92 * a; g.drawImage(b, x - w, y - h, w * 2, h * 2); if (s.stride) g.drawImage(b, x - w * .75, y - h * .55, w * 1.5, h * 1.1) } g.restore();
  }
  function draw(g, s) {
    const { up: UP, side: SIDE } = window.UnitGround.sun;   // the free battle camera (js/field-live.js) turns the sun with the view
    const r = read(s); if (!r) return false; const sun = s.sun ?? 1;
    const fl = s.flip ? -1 : 1, X = v => s.x + fl * (s.left + v * s.w), Y = v => s.y + s.top + v * s.h, up = Math.max(0, s.lift || 0), a = (s.a ?? 1) * (up ? .7 : 1);
    if (sun < 1) { const w = s.w * .2 * (up ? .8 : 1); g.save(); g.globalAlpha = .3 * (1 - sun) * a; g.drawImage(blob(), X(r.cx) - w, Y(r.cy) + up - w * .42, w * 2, w * .84); g.restore() }
    if (sun > 0) {
    g.save(); g.imageSmoothingEnabled = true;
    const back = r.mass * s.w * .42;
    /* thrown shadow: from each foot along the ground; in the air it slides away along the sun */
    const c = cast(r, fl, s.h / s.w, UP, SIDE, s.tilt); g.globalAlpha = .8 * a * sun; g.translate(X(r.cx) + UP[0] * up, Y(r.cy) - back + up + UP[1] * up); g.drawImage(c.cv, c.x * s.w, c.y * s.w, c.w * s.w, c.h * s.w); g.restore() }
    if (!up && !s.spotted) spots(g, s, r);
    return true;
  }
  window.UnitGround = { sun: SUN, draw, spots, feet: (g, s) => draw(g, { ...s, sun: 0 }) };
})();
