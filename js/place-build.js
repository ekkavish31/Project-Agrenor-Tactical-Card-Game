/* The hero's own picture on a sub-map (village-place.html). The 2D room editor that lived here is gone (24 Dec 2026). */
const PB_ART = (() => {
 /* ---------- hero picture on this map ---------- */
 const imgs = {},
  trims = new WeakMap();
 const img = src => imgs[src] || (imgs[src] = Object.assign(new Image(), {
  src
 }));

 function trim(m) {
  let t = trims.get(m);
  if (t) return t;
  t = {
   x0: 0,
   y0: 0,
   x1: 1,
   y1: 1
  };
  try {
   const S = 128,
    c = document.createElement('canvas');
   c.width = c.height = S;
   const q = c.getContext('2d');
   q.drawImage(m, 0, 0, S, S);
   const d = q.getImageData(0, 0, S, S).data;
   let x0 = S,
    y0 = S,
    x1 = -1,
    y1 = -1;
   for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++)
     if (d[(y * S + x) * 4 + 3] > 24) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y
     } if (x1 >= 0) t = {
    x0: x0 / S,
    y0: y0 / S,
    x1: (x1 + 1) / S,
    y1: (y1 + 1) / S
   }
  } catch (e) {}
  trims.set(m, t);
  return t
 }

 function drawHero(gg, p, face, size, c) {
  if (!c?.img) return false;
  const src = /^N/.test(face || '') && c.back ? c.back : c.img,
   m = img(src);
  if (!m.complete || !m.naturalWidth) return true;
  const t = trim(m),
   sc = size * .78 / Math.max(1, (t.y1 - t.y0) * m.naturalHeight),
   w = m.naturalWidth * sc,
   h = m.naturalHeight * sc,
   flip = (/W$/.test(face || '')) !== !!c.flip;
  gg.save();
  gg.translate(p.x, p.y);
  if (flip) gg.scale(-1, 1);
  gg.drawImage(m, -w * (t.x0 + t.x1) / 2, -h * t.y1, w, h);
  gg.restore();
  return true
 }
 return {
  drawHero
 }
})();
window.PlaceBuild = {
 drawObj: o => o.draw(),
 overlay: () => {},
 drawHero: PB_ART.drawHero
};
