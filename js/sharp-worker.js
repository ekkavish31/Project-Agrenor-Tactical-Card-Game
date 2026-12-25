/* v98.1655 · shrinks and sharpens pictures away from the main thread, for js/sharp-pic.js. The two rules are the ones of js/texel.js and js/town-art.js (their own code is
   still used where a worker cannot read the picture): halving steps with high-quality smoothing, then the mild unsharp mask.
   in: { id, url (or from: an ImageBitmap), rule: 'texel' | 'town', sx, sy, sw, sh, w, h, amt } · out: { id, bitmap } or { id, error } */
'use strict';
const pictures = new Map(), KEEP = 48e6; let dots = 0;   // decoded originals, newest last: the same picture is asked for again at the next zoom step
async function picture(url) {
  let p = pictures.get(url);
  if (p) { pictures.delete(url); pictures.set(url, p); return p }
  const r = await fetch(url, { cache: 'force-cache' }); if (!r.ok) throw Error('HTTP ' + r.status);
  p = await createImageBitmap(await r.blob()); pictures.set(url, p); dots += p.width * p.height;
  while (dots > KEEP && pictures.size > 1) { const [k, v] = pictures.entries().next().value; pictures.delete(k); dots -= v.width * v.height; v.close() }
  return p;
}
function plate(w, h, src, x, y, sw, sh) { const c = new OffscreenCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(src, x, y, sw, sh, 0, 0, w, h); return { c, g } }
function texel(d, o, w, h, amt) {
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = (y * w + x) * 4; if (d[i + 3] < 24) continue; let r = 0, g = 0, b = 0, s = 0;
    for (const k of [i - 4, i + 4, i - w * 4, i + w * 4]) { const a = d[k + 3]; if (a) { r += d[k] * a; g += d[k + 1] * a; b += d[k + 2] * a; s += a } }
    if (!s) continue; o[i] = d[i] + amt * (d[i] - r / s); o[i + 1] = d[i + 1] + amt * (d[i + 1] - g / s); o[i + 2] = d[i + 2] + amt * (d[i + 2] - b / s);
  }
}
function town(d, o, w, h, amt) {
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = (y * w + x) * 4; if (d[i + 3] < 8) continue;
    for (let k = 0; k < 3; k++) { const c = d[i + k]; o[i + k] = c + (c - (d[i + k - 4] + d[i + k + 4] + d[i + k - w * 4] + d[i + k + w * 4]) / 4) * amt } }
}
async function make({ url, from, rule, sx, sy, sw, sh, w, h, amt }) {
  let src = from || await picture(url), x = sx, y = sy, cw = sw, ch = sh; const step = rule === 'town' ? Math.round : Math.ceil;
  while (cw / 2 >= w) { const nw = Math.max(w, step(cw / 2)), nh = Math.max(1, step(ch / 2)); src = plate(nw, nh, src, x, y, cw, ch).c; x = y = 0; cw = nw; ch = nh }
  const { c, g } = plate(w, h, src, x, y, cw, ch);
  if (amt > 0 && w > 3 && h > 3) { const img = g.getImageData(0, 0, w, h), o = new Uint8ClampedArray(img.data); (rule === 'town' ? town : texel)(img.data, o, w, h, amt); img.data.set(o); g.putImageData(img, 0, 0) }
  from?.close(); return c.transferToImageBitmap();
}
let line = Promise.resolve();   // one at a time, in the order asked
onmessage = e => { const m = e.data; line = line.then(() => make(m)).then(bitmap => postMessage({ id: m.id, bitmap }, [bitmap]), err => postMessage({ id: m.id, error: String(err?.message || err) })) };
