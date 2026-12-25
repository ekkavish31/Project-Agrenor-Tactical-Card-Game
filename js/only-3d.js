/* v98.1595 · 3D of the latest version only (user, 24 Dec 2026). A 3D place that cannot be shown says so here; no page goes back to its 2D map or an older model.
     Only3D.webgl()              → can this browser draw 3D?
     Only3D.fail(error, {leave}) → covers the page: what went wrong, "ลองใหม่", and a way out when `leave` is given · tells the page around it ('failed3d')
     Only3D.watch({ done, step, quiet }) → while done() is false: step(text) gets news (a file being tried again, a long wait); an error that nobody caught, with no
                                    progress for `quiet` ms after it, is a failure. Only3D.moved() = something was loaded.
     Only3D.test2d(asked)        → an automated browser that did not ask for 3D: the old test suite drives the 2D pages' own objects. Never true for a player.
   Files are fetched and tried again by js/town3d/fetch3d.js. */
(function (root) {
  'use strict';
  if (root.Only3D) return;
  let can, failed = false, last = performance.now();
  const checking = (() => { try { return !!root.top.__AG_BENCH?.clock } catch (e) { return false } })();   /* v98.1643 · battle-check.html looks at the fighters, not at the place: the plain field, the same on every machine */
  const webgl = () => { if (can == null) try { const g = document.createElement('canvas').getContext('webgl2'); can = !!g; g?.getExtension('WEBGL_lose_context')?.loseContext() } catch (e) { can = false } return can };
  function reason(e) {
    if (!webgl()) return ['เบราว์เซอร์นี้เปิดภาพ 3D ไม่ได้', 'เกมต้องใช้ WebGL 2 ให้เปิด "การเร่งด้วยฮาร์ดแวร์" (Hardware acceleration) ในการตั้งค่าเบราว์เซอร์ หรืออัปเดตเบราว์เซอร์และไดรเวอร์การ์ดจอ แล้วกดลองใหม่'];
    if (navigator.onLine === false) return ['อินเทอร์เน็ตหลุด', 'เกมจะโหลดฉากต่อให้เองเมื่อเน็ตกลับมา'];
    if (e?.name === 'Load3DError' && e.status >= 400 && e.status < 500) return ['ไม่พบไฟล์ของฉาก 3D', 'เกมอาจกำลังอัปเดตเวอร์ชันอยู่ รอสักครู่แล้วกดลองใหม่'];
    if (e?.name === 'Load3DError') return ['โหลดไฟล์ฉาก 3D ไม่สำเร็จ', 'ลองซ้ำหลายครั้งแล้วยังไม่ได้ ตรวจอินเทอร์เน็ตแล้วกดลองใหม่'];
    return ['สร้างฉาก 3D ไม่สำเร็จ', 'กดลองใหม่ ถ้ายังไม่ได้ ให้ปิดแท็บหรือโปรแกรมที่ใช้การ์ดจออยู่ แล้วเปิดเกมอีกครั้ง'];
  }
  function fail(e, o = {}) {
    if (failed) return; failed = true; console.error('[only-3d]', e);
    const [title, text] = reason(e), el = document.createElement('div'), code = String(e?.message || e || '').slice(0, 160);
    el.id = 'only3dFail'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-labelledby', 'only3dTitle');
    el.innerHTML = '<style>#only3dFail{position:fixed;inset:0;z-index:2147483600;display:grid;place-items:center;background:#1d160f;font:16px/1.65 VillageThai,AgThai,"Noto Sans Thai",system-ui,sans-serif;font-style:normal;letter-spacing:0}#only3dFail section{box-sizing:border-box;width:min(520px,92vw);padding:30px 34px;color:#3a2810;background:#f3e6c4 padding-box;border:16px solid #7a3b22;border-image:url(assets/ui/va-frame.webp) 60 fill/26px;text-align:center}#only3dFail h2{margin:0 0 8px;font-size:23px;line-height:1.35;color:#5a2413}#only3dFail p{margin:0 0 16px;color:#3a2810}#only3dFail code{display:block;margin:14px 0 0;font:12px/1.5 ui-monospace,monospace;color:#75603f;overflow-wrap:anywhere}#only3dFail button{font:inherit;font-weight:700;margin:4px 6px;padding:8px 22px;cursor:pointer;color:#ffedc4;background:#5b3a20;border:0;border-radius:8px}#only3dFail button.main{color:#3a2208;background:#dba945}#only3dFail button:focus-visible{outline:3px solid #2f6f9a;outline-offset:2px}</style><section><h2 id="only3dTitle"></h2><p></p><button class="main" type="button">ลองใหม่</button><button class="out" type="button" hidden></button><code></code></section>';
    el.querySelector('h2').textContent = title; el.querySelector('p').textContent = text; el.querySelector('code').textContent = code;
    const again = el.querySelector('.main'), out = el.querySelector('.out'); again.onclick = () => location.reload();
    if (o.leave) { out.hidden = false; out.textContent = o.leaveText || 'กลับออกไป'; out.onclick = o.leave }
    for (const k of ['keydown', 'keyup', 'pointerdown', 'mousedown', 'click', 'wheel']) root.addEventListener(k, ev => { if (!el.contains(ev.target)) { ev.stopImmediatePropagation(); if (k === 'keydown' && ev.key !== 'Tab' && !ev.ctrlKey && !ev.metaKey && !/^F\d/.test(ev.key)) ev.preventDefault() } }, true);
    (document.body || document.documentElement).append(el); again.focus();
    root.addEventListener('online', () => location.reload(), { once: true });
    if (parent !== root) try { parent.postMessage({ source: 'project-a-3d', type: 'failed3d' }, '*') } catch (x) { }
  }
  function watch({ done, step = () => { }, quiet = 8000, leave, leaveText }) {
    const o = { leave, leaveText }; let hurt = null;
    const on = e => { if (done() || failed) return; const t = e.target; if (t && t !== root) { if (t.tagName === 'SCRIPT' && t.type === 'module') fail(Object.assign(Error(t.src || 'module'), { name: 'Load3DError', status: 0 }), o); return } if ((e.reason || e.error)?.name === 'Load3DError') { fail(e.reason || e.error, o); return } hurt ||= { e: e.reason || e.error || Error(e.message), at: performance.now() } };
    root.addEventListener('error', on, true); root.addEventListener('unhandledrejection', on);
    root.addEventListener('load3d', e => { if (done() || failed) return; if (e.detail.type === 'retry') step('อินเทอร์เน็ตสะดุด กำลังโหลดต่อ (ลองครั้งที่ ' + (e.detail.n + 1) + ')'); else moved() });
    const iv = setInterval(() => { if (done() || failed) { clearInterval(iv); return } const now = performance.now();
      if (hurt && now - Math.max(hurt.at, last) > quiet) fail(hurt.e, o); else if (now - last > 20000) step('ยังโหลดฉาก 3D อยู่ ถ้าเน็ตช้าอาจใช้เวลาสักครู่') }, 500);
  }
  const moved = () => { last = performance.now() };
  root.Only3D = { webgl, fail, watch, moved, get failed() { return failed }, test2d: asked => (!!navigator.webdriver || checking) && !asked };
})(window);
