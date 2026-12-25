/* v98.1656 · SharpPic(im, job) → a promise of the shrunk and sharpened copy (ImageBitmap) made in js/sharp-worker.js, or null when the caller has to make it itself.
   Until now js/town-art.js and js/texel.js made these copies in the page's idle time; on a real graphics card reading the pixels back held the page up for 45 ms at a time
   (speed report of 25 Dec 2026). A picture the worker cannot read is answered with null from then on, so the old way takes over.
   job: { rule: 'texel' | 'town', sx, sy, sw, sh, w, h, amt } */
(function (root) {
  'use strict';
  if (root.SharpPic) return;
  const at = document.currentScript?.src || '', able = !!(at && root.Worker && root.OffscreenCanvas && root.createImageBitmap && OffscreenCanvas.prototype.transferToImageBitmap);
  const waiting = new Map(), no = new WeakSet(); let worker = null, broken = !able, n = 0;
  function fail() { broken = true; worker?.terminate(); worker = null; for (const w of waiting.values()) w.no(Error('sharp-worker')); waiting.clear() }
  function open() {
    worker = new Worker(at.replace('sharp-pic.js', 'sharp-worker.js')); worker.onerror = fail;
    worker.onmessage = e => { const w = waiting.get(e.data.id); if (!w) return e.data.bitmap?.close(); waiting.delete(e.data.id); e.data.bitmap ? w.ok(e.data.bitmap) : w.no(Error(e.data.error)) };
  }
  root.SharpPic = (im, job) => {
    if (broken || no.has(im)) return null; const own = im instanceof HTMLCanvasElement, url = !own && im instanceof HTMLImageElement && (im.currentSrc || im.src); if (!own && !url) return null;
    try {
      if (!worker) open(); const id = ++n, made = new Promise((ok, bad) => waiting.set(id, { ok, no: bad }));
      if (own) createImageBitmap(im).then(from => worker ? worker.postMessage({ id, from, ...job }, [from]) : from.close(), () => { waiting.get(id)?.no(Error('canvas')); waiting.delete(id) });   // a person put together from parts (js/town-folk-kit.js)
      else worker.postMessage({ id, url, ...job });
      return made.catch(e => { no.add(im); throw e });
    } catch (e) { fail(); return null }
  };
  root.SharpPic.info = () => ({ on: !broken, waiting: waiting.size, made: n - waiting.size });
})(globalThis);
