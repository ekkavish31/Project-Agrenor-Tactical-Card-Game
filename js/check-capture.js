/* v98.1653 · the owner's test room (battle-check.html · town-life.html): a still picture and a video of what the preview shows (user, 25 Dec 2026: "ขอปุ่ม ถ่ายวิดีโอ / ถ่ายภาพนิ่ง ไว้ที่ทั้งสองโหมด").
   CheckCapture.still(canvas, name)                       saves a canvas as PNG
   CheckCapture.live({ win, layers, name, button })       records a running page until stop(): its canvases are laid over each other in every frame of that page, right after it has drawn them
   CheckCapture.clip({ canvas, ms, draw, name, button })  records pictures played back by draw(ms since the start), ms long
   CheckCapture.grab(win, layers)                         one frame of a running page → canvas
   The buttons and panels of the pages are never in the picture: only canvases are taken. No sound. MP4 where the browser can write it, else WebM. */
(function (root) {
  'use strict';
  const TYPES = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'], MOST = 1920, FPS = 30, LONGEST = 5 * 60000;
  const even = n => Math.max(2, Math.round(n / 2) * 2);
  let run = null;
  const nameOf = (name, ext) => { const d = new Date(), z = n => String(n).padStart(2, '0'); return ['agrenor', ...name.split(/[\\/:*?"<>|·\s]+/).filter(Boolean), '' + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()), z(d.getHours()) + z(d.getMinutes()) + z(d.getSeconds())].join('-') + '.' + ext };
  function save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); root.CheckCapture.last = { name, size: blob.size, type: blob.type, blob }; return name }
  async function still(canvas, name) { const blob = await new Promise(ok => canvas.toBlob(ok, 'image/png')); if (!blob) throw Error('เบราว์เซอร์บันทึกภาพไม่ได้'); return save(blob, nameOf(name, 'png')) }

  /* the canvases fill the same window; the first one sets the size */
  function lay(g, w, h, list) { for (const c of list) if (c?.width && c.height) g.drawImage(c, 0, 0, w, h) }
  /* a WebGL picture can only be read in the frame that drew it: a callback asked for from outside a frame runs after the page's own, which is already waiting */
  function grab(win, layers) {
    return new Promise((ok, no) => { const late = setTimeout(() => no(Error('ฉากยังไม่ถูกวาด ลองอีกครั้ง')), 20000);
      win.requestAnimationFrame(() => { clearTimeout(late); try { const list = layers(), c = document.createElement('canvas'); c.width = list[0].width; c.height = list[0].height; lay(c.getContext('2d'), c.width, c.height, list); ok(c) } catch (e) { no(e) } }) });
  }

  function begin(canvas, name, button) {
    if (!root.MediaRecorder || !canvas.captureStream) throw Error('เบราว์เซอร์นี้ถ่ายวิดีโอไม่ได้ ใช้ Chrome หรือ Edge');
    const type = TYPES.find(t => MediaRecorder.isTypeSupported(t)), stream = canvas.captureStream(FPS), parts = [];
    const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: Math.max(8e6, Math.min(24e6, canvas.width * canvas.height * FPS * .2)) }), label = button.textContent, t0 = performance.now();
    const R = run = { live: true, rec }; R.done = new Promise((ok, no) => {
      const end = () => { clearInterval(tick); stream.getTracks().forEach(t => t.stop()); button.textContent = label; button.removeAttribute('aria-pressed'); R.live = false; if (run === R) run = null };
      const tick = setInterval(() => { const s = Math.floor((performance.now() - t0) / 1000); button.textContent = 'หยุดถ่าย ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); if (s * 1000 >= LONGEST) stop() }, 250);
      rec.ondataavailable = e => { if (e.data.size) parts.push(e.data) }; rec.onerror = e => { end(); no(e.error || Error('ถ่ายวิดีโอไม่สำเร็จ')) };
      rec.onstop = () => { end(); const kind = (rec.mimeType || type).split(';')[0], blob = new Blob(parts, { type: kind }); blob.size ? ok(save(blob, nameOf(name, kind.endsWith('mp4') ? 'mp4' : 'webm'))) : no(Error('วิดีโอว่าง ลองถ่ายให้นานขึ้น')) };
    });
    rec.start(1000); button.textContent = 'หยุดถ่าย 0:00'; button.setAttribute('aria-pressed', 'true'); return R;
  }
  /** ends the recording that runs → the name of the saved file */
  function stop() { const R = run; if (!R) return Promise.resolve(null); R.live = false; if (R.rec.state !== 'inactive') R.rec.stop(); return R.done }

  function live({ win, layers, name, button }) {
    const first = layers()[0], k = Math.min(1, MOST / first.width), c = document.createElement('canvas'); c.width = even(first.width * k); c.height = even(first.height * k); const g = c.getContext('2d', { alpha: false });
    const R = begin(c, name, button), draw = () => { if (!R.live) return; const list = layers(), a = list[0]; if (a?.width) { const s = Math.min(c.width / a.width, c.height / a.height), w = a.width * s, h = a.height * s; g.setTransform(1, 0, 0, 1, (c.width - w) / 2, (c.height - h) / 2); lay(g, w, h, list) } win.requestAnimationFrame(draw) };   /* a window made larger or smaller meanwhile: the picture keeps its shape */
    win.requestAnimationFrame(draw); return R.done;
  }
  function clip({ canvas, ms, draw, name, button }) {
    draw(0); const R = begin(canvas, name, button), t0 = performance.now();
    const go = () => { if (!R.live) return; const t = performance.now() - t0; draw(Math.min(t, ms)); if (t >= ms + 200) stop(); else requestAnimationFrame(go) }; requestAnimationFrame(go); return R.done;
  }
  root.CheckCapture = { still, grab, live, clip, stop, on: () => !!run, last: null };
})(window);
