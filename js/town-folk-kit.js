/* v98.1640 · TOWN FOLK KIT — puts an unnamed townsperson together from parts: a body (with its walk), a head (front and back) and colours.
   Parts: assets/village-town/folk-kit/<body-…|head-…>.webp = the colours that stay (apron, leather, face) and …-mask.webp = grey rows under each other:
   body: dress · skin · light and dark; head: hair · scarf · light and dark · the shadow it throws on the body · (men, `tone` in the data) skin. Positions and colour ramps: js/town-folk-kit-data.js
   (both made by tools/characters/townsfolk/kit.py). A ramp = the colour at the lightness steps of STOPS.
   recipe = { body, head, dress, stripe?, hair?, scarf?, seam?, tone? } — no hair / scarf colour = the part's own colour. A picture is made the first time it is drawn and then kept.
   API: TownFolkKit.{ walks(body, dir), pictures(recipe) → { 'sw-stand': canvas | null, 'sw-walk1': … }, table(ramp), mix(…) } (table and mix are pure) */
(function (root) {
  'use strict';
  const STOPS = [0, 10, 22, 40, 60, 80, 100], SIZE = 384, DIR = 'assets/village-town/folk-kit/', SHEETS = {}, TABLES = {};
  const data = () => root.TOWN_FOLK_KIT;
  /* ramp (7 hex colours) → 256 × rgb */
  function table(ramp) {
    const key = ramp.join(), T = TABLES[key]; if (T) return T;
    const c = ramp.map(h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16))), out = TABLES[key] = new Float32Array(768);
    for (let v = 0; v < 256; v++) { const L = v / 2.55; let i = 0; while (i < STOPS.length - 2 && L > STOPS[i + 1]) i++; const k = (L - STOPS[i]) / (STOPS[i + 1] - STOPS[i]); for (let j = 0; j < 3; j++) out[v * 3 + j] = c[i][j] + (c[i + 1][j] - c[i][j]) * k }
    return out;
  }
  /* one part in its colours: px = rgba of the part (changed in place), m1 / m2 = weights, grey = lightness (0…255), A / B = tables or null */
  function mix(px, m1, m2, grey, A, B) {
    for (let i = 0, p = 0; i < m1.length; i++, p += 4) {
      if (!px[p + 3]) continue;
      const a = A ? m1[i] / 255 : 0, b = B ? Math.min(1 - a, m2[i] / 255) : 0; if (a + b < .01) continue;
      const g = grey[i] * 3, k = 1 - a - b;
      for (let j = 0; j < 3; j++) px[p + j] = px[p + j] * k + (a ? A[g + j] * a : 0) + (b ? B[g + j] * b : 0);
    }
    return px;
  }
  /* a striped shirt: bands of a second ramp over the cloth of `mix`, sagging a little towards the middle of the body · top = height of the part's first row on the picture */
  const BAND = 11;
  function stripes(px, m, grey, w, B, top = 0) {
    for (let i = 0, p = 0; i < m.length; i++, p += 4) {
      if (!px[p + 3] || !m[i]) continue; const x = i % w / w * 2 - 1, y = (i / w | 0) + top + 5 * x * x, t = Math.abs((y / BAND % 1) - .5) * BAND, k = Math.max(0, Math.min(1, t - 2.6)) * m[i] / 255; if (!k) continue;
      const g = grey[i] * 3; for (let j = 0; j < 3; j++) px[p + j] += (B[g + j] - px[p + j]) * k;
    }
    return px;
  }
  /* another skin colour on a painted face: moves every skin pixel by the difference of the two skin ramps, so the drawing stays */
  function retone(px, m, grey, from, to) {
    for (let i = 0, p = 0; i < m.length; i++, p += 4) { if (!px[p + 3] || !m[i]) continue; const g = grey[i] * 3, w = m[i] / 255; for (let j = 0; j < 3; j++) px[p + j] = Math.max(0, Math.min(255, px[p + j] + (to[g + j] - from[g + j]) * w)) }
    return px;
  }
  function sheet(name) {
    if (SHEETS[name]) return SHEETS[name];
    const S = SHEETS[name] = { ok: false }, im = new Image(), mk = new Image(), done = () => { if (im.complete && mk.complete && im.naturalWidth && mk.naturalWidth) S.ok = true };   /* complete: a picture knows its width before all of it is there */
    im.onload = mk.onload = done; im.src = DIR + name + '.webp'; mk.src = DIR + name + '-mask.webp'; S.im = im; S.mk = mk; return S;
  }
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  let work = null;
  function read(im, x, y, w, h) { work ||= canvas(1, 1).getContext('2d', { willReadFrequently: true }); if (work.canvas.width < w || work.canvas.height < h) { work.canvas.width = Math.max(w, work.canvas.width); work.canvas.height = Math.max(h, work.canvas.height) } work.clearRect(0, 0, w, h); work.drawImage(im, x, y, w, h, 0, 0, w, h); return work.getImageData(0, 0, w, h) }
  const plane = d => { const a = new Uint8ClampedArray(d.width * d.height); for (let i = 0; i < a.length; i++) a[i] = d.data[i * 4]; return a };
  /* a part cut out of its sheet and coloured → { cv, shade } */
  function part(name, col, row, rows, box, A, B, shade, tone, bands) {
    const S = sheet(name), [, , w, h] = box, n = (shade ? 4 : 3) + (tone ? 1 : 0), img = read(S.im, col * w, row * h, w, h), pl = k => plane(read(S.mk, col * w, (row * n + k) * h, w, h));
    mix(img.data, pl(0), pl(1), pl(2), A, B); if (bands) stripes(img.data, pl(0), pl(2), w, bands, box[1]); if (tone?.to) retone(img.data, pl(4), pl(2), tone.from, tone.to); const cv = canvas(w, h); cv.getContext('2d').putImageData(img, 0, 0);
    let sh = null; if (shade) { const s = pl(3), d = new ImageData(w, h); for (let i = 0; i < s.length; i++) d.data[i * 4 + 3] = s[i]; sh = canvas(w, h); sh.getContext('2d').putImageData(d, 0, 0) }
    return { cv, sh };
  }
  const walks = (body, dir) => (data()?.bodies[body]?.neck[dir]?.length || 1) - 1;
  /* HEAD AND BODY (Arze, 26 Dec 2026): a big or round face on a slim body looks wrong, so the head is fitted when the person is put together.
     face and build are measured by tools/characters/townsfolk/fit.py. want = the face this body asks for: the middle face × √(build ÷ middle build). size = how much the head is scaled, evenly in both directions, never past SIZE_MIN and SIZE_MAX.
     over = how much too big the face still is after that; a pair above OVER_MAX does not go in the game (tools/test-town-folk.cjs): give that head a sturdier body. */
  const SIZE_MIN = .86, SIZE_MAX = 1.04, OVER_MAX = 1.08, CHIN = 20;   /* CHIN: a man's head is placed by his ear, this far above the chin; it is scaled from the chin so that the neck does not grow */
  function fit(body, head, D = data()) {
    const b = D?.bodies[body], h = D?.heads[head], mid = D?.fit?.[h?.tone ? 'm' : 'f']; if (!b?.build || !h?.face || !mid) return { size: 1, over: 1 };
    const want = mid[0] * Math.sqrt(b.build / mid[1]), size = Math.min(SIZE_MAX, Math.max(SIZE_MIN, (want / h.face) ** .75));
    return { size, over: h.face * size / want };
  }
  function pictures(R) {
    const D = data(), b = D?.bodies[R.body], h = D?.heads[R.head]; if (!b || !h) return {};
    const cloth = n => n && D.cloth[n] ? table(D.cloth[n]) : null, dress = cloth(R.dress), scarf = cloth(R.scarf), bands = cloth(R.stripe), hair = R.hair && D.hair[R.hair] ? table(D.hair[R.hair]) : null, tone = h.tone && R.tone && D.tone?.[R.tone] ? table(D.tone[R.tone]) : null, skin = tone || table(h.skin), heads = {}, out = {}, seam = R.seam || [0, 0], size = fit(R.body, R.head, D).size, chin = h.tone ? CHIN : 0;
    const bn = 'body-' + R.body, hn = 'head-' + R.head; sheet(bn); sheet(hn);
    const make = (dir, i) => {
      if (!sheet(bn).ok || !sheet(hn).ok) return null;
      const row = dir === 'sw' ? 0 : 1, H = heads[dir] ||= part(hn, 0, row, 2, h.box, hair, scarf, true, h.tone ? { from: table(h.skin), to: tone } : null), P = part(bn, i, row, 2, b.box, dress, skin, false, null, bands), cv = canvas(SIZE, SIZE), g = cv.getContext('2d');
      const k = i || row ? .6 : 1, at = b.neck[dir][i], x = at[0] + (h.box[0] - h.neck[dir][0]) * size + seam[0] * k * (i || row ? 0 : 1), y = at[1] + chin + (h.box[1] - h.neck[dir][1] - chin) * size + seam[1] * k, w = h.box[2] * size, t = h.box[3] * size;
      g.imageSmoothingQuality = 'high'; g.drawImage(P.cv, b.box[0], b.box[1]); g.globalCompositeOperation = 'source-atop'; g.drawImage(H.sh, x, y, w, t); g.globalCompositeOperation = 'source-over'; g.drawImage(H.cv, x, y, w, t);
      cv.complete = true; cv.naturalWidth = cv.naturalHeight = SIZE; return cv;   /* read like a loaded picture (js/villager-draw.js) */
    };
    for (const dir of ['sw', 'ne']) for (let i = 0; i <= walks(R.body, dir); i++) { let kept = null; Object.defineProperty(out, dir + '-' + (i ? 'walk' + i : 'stand'), { enumerable: true, get: () => kept ||= make(dir, i) }) }
    return out;
  }
  root.TownFolkKit = { STOPS, table, mix, stripes, retone, walks, fit, OVER_MAX, pictures };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TownFolkKit;
})(typeof window !== 'undefined' ? window : globalThis);
