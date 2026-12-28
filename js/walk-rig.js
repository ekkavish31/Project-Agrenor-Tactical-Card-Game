/* v98.1730 · WALK RIG — a full, smooth step cycle out of ONE standing picture (Arze, 28 Dec 2026: "ยังเดินแบบกระตุกกระตุก … เฟรมน้อยเกินไป").
   Most townspeople have one walking picture only, so the game showed contact, standing, contact, standing: always the same foot in front. Here the two legs of the standing
   picture are bent and swung one after the other under the hem: the foot on the ground slides back evenly (so it stays on its spot in the world while the body moves on),
   the other one is lifted and brought forward. The upper body only rises and sways a little; face, clothes and what the hands hold stay as painted.
   A picture = 384 × 384, feet at y = 360. Where the legs are on each picture: js/walk-rig-data.js.
   A picture takes a few milliseconds: when one screen frame wants many new ones, the later ones get a neighbour that is there already (BUDGET).
   Both feet point where he goes: toes().
   API: WalkRig.{ N, STRIDE (metres one cycle covers), of(sprite, dir, recipe) → rig | null, view(standing picture, rig, dir, i) → { name, im } (im is made when it is asked for, and holds until the next one is),
        warp(px, rig, dir, gait) → { x, y, w, h, px, lift, sway } (pure) } */
(function (root) {
  'use strict';
  const N = 16, STRIDE = 1.05, SIZE = 384, FROM = 208, STANCE = .6, STEP = 22, NARROW = .42, CELL = 4, KEEP = 420, BUDGET = 9;
  const smooth = k => k * k * (3 - 2 * k), clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = v => v - Math.floor(v);
  /* key values over one step cycle of a leg, 0 = its heel comes down in front */
  function curve(keys, p) { for (let i = 1; i < keys.length; i++) if (p <= keys[i][0]) { const a = keys[i - 1], b = keys[i]; return a[1] + (b[1] - a[1]) * smooth((p - a[0]) / (b[0] - a[0])) } return keys[keys.length - 1][1] }
  const PITCH = [[0, 17], [.11, 0], [.36, 0], [.6, -27], [.72, -20], [.92, 17], [1, 17]], KNEE = [[0, 0], [.12, 2.5], [.35, 0], [.6, 5], [.76, 11], [.95, 0], [1, 0]];
  const hemAt = (h, x) => { const n = h.length; if (x <= h[0]) return h[1]; for (let i = 2; i < n; i += 2) if (x <= h[i]) return h[i - 1] + (h[i + 1] - h[i - 1]) * (x - h[i - 2]) / (h[i] - h[i - 2] || 1); return h[n - 1] };
  /* a thing held beside the legs (a pan, a broom): its outline [x, y, x, y, …], it stays with the body */
  const within = (p, x, y) => { let on = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) on = !on; return on };
  /* the parts of a picture: which pixels are legs (1, 2), where the ankles and the soles are */
  function parts(px, R, dir) {
    const h = R.hem, x0 = h[0], x1 = h[h.length - 2], low = R.low ?? 312, [f0, f1] = R.feet || [x0 - 24, x1 + 24], leg = new Uint8Array(SIZE * SIZE), box = [0, 1].map(() => ({ l: SIZE, r: 0, t: SIZE, b: 0 }));
    let top = SIZE, hang = 0, l = SIZE, r = 0; for (let i = 1; i < h.length; i += 2) { top = Math.min(top, h[i]); hang = Math.max(hang, h[i]) }
    for (let y = FROM - 4; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (px[(y * SIZE + x) * 4 + 3] > 8) { if (x < l) l = x; if (x > r) r = x }
    for (let x = Math.max(0, f0); x <= Math.min(SIZE - 1, f1); x++) for (let y = Math.max(Math.ceil(hemAt(h, x)), x < x0 || x > x1 ? low : 0); y < SIZE; y++) {
      const n = y * SIZE + x, a = px[n * 4 + 3]; if (a < 8 || R.keep && within(R.keep, x, y)) continue; const s = x < R.split[0] + ((R.split[1] ?? R.split[0]) - R.split[0]) * clamp((y - top) / (350 - top), 0, 1) ? 0 : 1, b = box[s];
      leg[n] = s + 1; if (a > 120) { b.l = Math.min(b.l, x); b.r = Math.max(b.r, x); b.t = Math.min(b.t, y); b.b = Math.max(b.b, y) }
    }
    loose(px, leg, R);
    for (const s of [0, 1]) { const b = box[s]; let n = 0, m = 0; b.ay = b.b - 27; for (let y = b.ay - 4; y < b.b - 10 && (y < b.ay + 2 || n < 12); y++) for (let x = b.l; x <= b.r; x++) if (leg[y * SIZE + x] === s + 1) { n++; m += x } b.ax = n ? m / n : (b.l + b.r) / 2 }
    const own = toes(px, leg, box, dir);
    return { leg, box, top, hang, own, x: Math.max(0, l - 14), w: Math.min(SIZE, r + 15) - Math.max(0, l - 14), floor: Math.max(box[0].b, box[1].b) };
  }
  /* somebody who stands turns his toes out; somebody who walks points both the way he goes. On these pictures the foot in front does (the left one on SW, the right one on NE),
     the other one points at us, away from us or even backwards: from the ankle down it becomes a copy of the good one. → { leg it is, its own picture } | null when it points well enough */
  function toes(px, leg, box, dir) {
    const good = dir === 'sw' ? 0 : 1, bad = 1 - good, A = box[good], B = box[bad], fx = dir === 'sw' ? -1 : 1; if (A.r <= A.l || B.r <= B.l) return null;
    const row = (s, y) => { let l = -1, r = -1; for (let x = box[s].l; x <= box[s].r; x++) if (leg[y * SIZE + x] === s + 1 && px[(y * SIZE + x) * 4 + 3] > 120) { if (l < 0) l = x; r = x } return l < 0 ? null : [l, r] };
    const toe = s => { let m = -99; for (let y = box[s].b - 14; y <= box[s].b; y++) { const q = row(s, y); if (q) m = Math.max(m, fx < 0 ? box[s].ax - q[0] : q[1] - box[s].ax) } return m };
    if (toe(bad) > toe(good) * 1.1) return null;
    /* the join: at the ankle, as wide there as the leg it hangs on */
    const BAND = 7, dy = B.b - A.b; let join = B.b - 28, qa, qb; while (join < B.b - 14 && !((qa = row(good, join - dy)) && (qb = row(bad, join)))) join++; if (!qa || !qb) return null;   /* under a long skirt the ankle starts lower */
    const ca = (qa[0] + qa[1]) / 2, cb = (qb[0] + qb[1]) / 2, ratio = clamp((qb[1] - qb[0]) / (qa[1] - qa[0]), .75, 1.35), out = new Uint8ClampedArray(px.length); let l = B.r, r = B.l;
    for (let y = B.t; y <= Math.min(SIZE - 2, B.b + 2); y++) { const mix = clamp((y - join + BAND) / BAND, 0, 1), k = 1 + (ratio - 1) * (1 - smooth(clamp((y - join) / 16, 0, 1)));
      for (let x = Math.max(1, B.l - 45); x < Math.min(SIZE - 2, B.r + 45); x++) {
        const o = (y * SIZE + x) * 4, c = [0, 0, 0, 0], add = (n, want, w) => { if (w <= 0 || leg[n] !== want) return; const a = px[n * 4 + 3] * w; for (let i = 0; i < 3; i++) c[i] += px[n * 4 + i] * a; c[3] += a };
        add(y * SIZE + x, bad + 1, 1 - mix); const u = ca + (x - cb) / k, X = Math.floor(u), f = u - X, v = y - dy; if (mix > 0 && v > 0 && v < SIZE && X > 0 && X < SIZE - 1) { add(v * SIZE + X, good + 1, mix * (1 - f)); add(v * SIZE + X + 1, good + 1, mix * f) }
        if (c[3] > 0) { for (let i = 0; i < 3; i++) out[o + i] = c[i] / c[3]; out[o + 3] = c[3]; if (c[3] > 60) { if (x < l) l = x; if (x > r) r = x } } } }
    B.l = Math.min(l, B.l); B.r = Math.max(r, B.r); return { leg: bad + 1, px: out };
  }
  /* the hem was read by eye: small bits that hang on nothing go to the part they belong to (a sliver of trousers beside the hem → that leg · a crumb of skirt below it → the clothes) */
  function loose(px, leg, R) {
    const done = new Uint8Array(SIZE * SIZE), stack = [];
    for (let y0 = FROM; y0 < SIZE; y0++) for (let x0 = 0; x0 < SIZE; x0++) {
      const n0 = y0 * SIZE + x0, of = leg[n0]; if (done[n0] || px[n0 * 4 + 3] < 40) continue; const bit = []; let up = y0 === FROM, foot = false; done[n0] = 1; stack.push(n0);
      while (stack.length) { const n = stack.pop(), y = n / SIZE | 0; bit.push(n); if (y === FROM) up = true; if (y > 325) foot = true; for (const m of [n - 1, n + 1, n - SIZE, n + SIZE]) if (m >= FROM * SIZE && m < SIZE * SIZE && !done[m] && leg[m] === of && px[m * 4 + 3] >= 40) { done[m] = 1; stack.push(m) } }
      if (!of && !up && bit.length < 500) { const s = x0 < R.split[0] ? 1 : 2; for (const n of bit) leg[n] = s } else if (of && !foot && bit.length < 260) for (const n of bit) leg[n] = 0;
    }
    /* the faint edge pixels follow the solid ones beside them */
    for (let y = FROM; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) { const n = y * SIZE + x, a = px[n * 4 + 3]; if (!a || a >= 40) continue; for (const m of [n - 1, n + 1, n - SIZE, n + SIZE]) if (px[m * 4 + 3] >= 40) { leg[n] = leg[m]; break } }
  }
  /* where the ankle, knee and foot of leg s are at gait g (0 … 1) */
  function pose(P, R, dir, s, g) {
    const fx = dir === 'sw' ? -1 : 1, fy = -fx, p = wrap(g + (s ? .5 : 0)), b = P.box[s], k = R.k ?? 1, w = (p - STANCE) / (1 - STANCE), f = p < STANCE ? 1 - 2 * p / STANCE : -1 + 2 * smooth(w), up = p > STANCE ? Math.sin(Math.PI * w) : 0, pitch = curve(PITCH, p), mid = (P.box[0].ax + P.box[1].ax) / 2;
    return { f, dx: fx * f * STEP * k - (b.ax - mid) * NARROW, dy: (fy * f * STEP * .36 - 5 - up * 7 - (pitch < 0 ? Math.sin(-pitch * Math.PI / 180) * 20 : 0)) * k + (P.floor - b.b) * .5, bend: fx * curve(KNEE, p) * k, turn: -fx * pitch * Math.PI / 180 };
  }
  function warp(px, R, dir, g, P = parts(px, R, dir)) {
    const { leg, x: X, w: W } = P, H = SIZE - FROM, out = new Float32Array(W * H * 4), seen = new Uint8Array(W * H), k0 = R.k ?? 1, hip = R.hip ?? 205, fx = dir === 'sw' ? -1 : 1, h = R.hem;
    /* the body is lowest just after a heel comes down and highest as the legs pass each other */
    const lift = (Math.cos(4 * Math.PI * (g - .04)) * 1.7 - .6) * k0, sway = Math.sin(2 * Math.PI * (g - .05)) * 1.1 * k0; let r, gr, bl, al;
    /* the picture at (u, v), only the pixels of part `want` (0 = the body, 1, 2 = a leg), premultiplied */
    const read = (u, v, want) => { const x = Math.floor(u), y = Math.floor(v), p = u - x, q = v - y, S = P.own?.leg === want ? P.own.px : null, src = S || px; r = gr = bl = al = 0; if (x < 0 || y < 0 || x > SIZE - 2 || y > SIZE - 2) return;
      for (let j = 0; j < 4; j++) { const n = (y + (j >> 1)) * SIZE + x + (j & 1); if (!S && leg[n] !== want) continue; const o = n * 4, a = src[o + 3] * ((j & 1) ? p : 1 - p) * (j > 1 ? q : 1 - q) / 255; r += src[o] * a; gr += src[o + 1] * a; bl += src[o + 2] * a; al += a } };
    const lay = n => { if (al < .004) return; const o = n * 4, k = 1 - al; out[o] = r + out[o] * k; out[o + 1] = gr + out[o + 1] * k; out[o + 2] = bl + out[o + 2] * k; out[o + 3] = al + out[o + 3] * k };
    const q = [0, 1].map(s => pose(P, R, dir, s, g));
    for (const s of (fx < 0 ? q[0].f < q[1].f : q[0].f > q[1].f) ? [0, 1] : [1, 0]) {   /* the leg nearer to us is drawn last */
      const b = P.box[s], o = q[s]; if (b.r <= b.l) continue; seen.fill(0);
      const l = b.l - 3, t = b.t - 26, cols = Math.ceil((b.r + 3 - l) / CELL), rows = Math.ceil((b.b + 3 - t) / CELL), pt = [];   /* 26 rows above the hem: the leg goes on under the clothes */
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const x = l + i * CELL, y = t + j * CELL, k = clamp((y - hip) / (b.ay - hip), 0, 1), e = 1 - k, a = o.turn * smooth(clamp((y - b.ay + 12) / 16, 0, 1)), ca = Math.cos(a), sa = Math.sin(a), rx = x - b.ax, ry = y - b.ay;
        pt.push([b.ax + rx * ca - ry * sa + o.dx * k + o.bend * 4 * k * e + sway * e, b.ay + rx * sa + ry * ca + o.dy * k + lift * e, x, y]) }
      const tri = (a, b, c) => { const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 1e-6) return;
        const x0 = Math.max(X, Math.ceil(Math.min(a[0], b[0], c[0]))), x1 = Math.min(X + W - 1, Math.floor(Math.max(a[0], b[0], c[0]))), y0 = Math.max(FROM, Math.ceil(Math.min(a[1], b[1], c[1]))), y1 = Math.min(SIZE - 1, Math.floor(Math.max(a[1], b[1], c[1])));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const m = (y - FROM) * W + x - X; if (seen[m]) continue; const i = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d, j = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d; if (i < -1e-4 || j < -1e-4 || i + j > 1.0001) continue; seen[m] = 1;
          const u = a[2] + (b[2] - a[2]) * i + (c[2] - a[2]) * j, v = a[3] + (b[3] - a[3]) * i + (c[3] - a[3]) * j, e = hemAt(h, u) + 2; read(u, v < e && u >= h[0] && u <= h[h.length - 2] ? e + Math.min(3, (e - v) * .15) : v, s + 1); lay(m) } };
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const n = j * (cols + 1) + i; tri(pt[n], pt[n + 1], pt[n + cols + 1]); tri(pt[n + 1], pt[n + cols + 2], pt[n + cols + 1]) }
    }
    /* the rest of him: up and down, a little to the side; a skirt or coat swings with the leg in front and spreads over the step */
    const stride = (q[0].f - q[1].f) * .5, wide = Math.abs(stride), full = (P.hang - hip > 36 ? 2.6 : 0) * k0, mid = R.split[0];
    for (let y = FROM; y < SIZE; y++) { const k = clamp((y - FROM - 6) / Math.max(20, P.hang - FROM - 6), 0, 1), f = k * k * full; for (let x = X; x < X + W; x++) { const c = clamp((x - mid) / 45, -1, 1); read(x - sway * (1 - k * .3) - f * fx * .5 * wide - f * .6 * wide * c, y - lift + f * .5 * c * stride * fx, 0); lay((y - FROM) * W + x - X) } }
    const res = new Uint8ClampedArray(W * H * 4); for (let i = 0; i < res.length; i += 4) { const a = out[i + 3]; if (a <= 0) continue; res[i] = out[i] / a; res[i + 1] = out[i + 1] / a; res[i + 2] = out[i + 2] / a; res[i + 3] = a * 255 }
    return { x: X, y: FROM, w: W, h: H, px: res, lift, sway };
  }
  /* —— pictures —— */
  const ready = new WeakMap(), made = new Map(); let names = 0, whole = null, spent = 0, frameAt = 0;
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  function make(im, K, R, dir, i) {
    if (!K.px) { const g = canvas(SIZE, SIZE).getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, SIZE, SIZE); K.px = g.getImageData(0, 0, SIZE, SIZE).data; K.P = parts(K.px, R, dir) }
    const L = warp(K.px, R, dir, i / N, K.P), cv = canvas(L.w, L.h); cv.getContext('2d').putImageData(new ImageData(L.px, L.w, L.h), 0, 0); return { cv, x: L.x, y: L.y, lift: L.lift, sway: L.sway };
  }
  function view(im, R, dir, i) {
    let K = ready.get(im); if (!K) ready.set(im, K = { id: 'rig' + ++names, have: new Set() });
    if (!K.have.has(i)) {
      if (performance.now() - frameAt > 12) spent = 0;
      if (spent > BUDGET) for (let d = 1; d < 4; d++) { const j = [(i + N - d) % N, (i + d) % N].find(j => K.have.has(j)); if (j != null) { i = j; break } }
    }
    const key = K.id + ':' + i;
    const get = () => { let L = made.get(key); if (!L) { const t = performance.now(); if (t - frameAt > 12) spent = 0; L = make(im, K, R, dir, i); K.have.add(i); frameAt = performance.now(); spent += frameAt - t } made.delete(key); made.set(key, L); if (made.size > KEEP) made.delete(made.keys().next().value); return L };
    return {
      name: key,
      /* one canvas for all: painted at once by whoever asked (js/villager-draw.js) */
      get im() { const L = get(); whole ||= canvas(SIZE, SIZE); const g = whole.getContext('2d'); g.clearRect(0, 0, SIZE, SIZE); g.imageSmoothingQuality = 'high'; g.drawImage(im, L.sway, L.lift, SIZE, SIZE); g.clearRect(0, L.y, SIZE, SIZE); g.drawImage(L.cv, L.x, L.y); return whole },
      get low() { return get() }   /* { cv, x, y } = the lower part alone: the contact spots under the feet are read from it */
    };
  }
  const D = () => root.WALK_RIGS;
  const of = (sprite, dir, recipe) => (recipe ? D()?.KIT[recipe.body] : D()?.NPC[sprite])?.[dir] || null;
  root.WalkRig = { N, STRIDE, of, view, warp, parts };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.WalkRig;
})(typeof window !== 'undefined' ? window : globalThis);
