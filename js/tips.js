/* v97.89 · C10 first-time tips for the newer systems (farm, bounties, town hall, offices, contest …).
   Tips.once(key, title, lines[, icon]) shows a small card the first time a player meets something, then never again.
   It respects the existing setting "tips" (s.village.settings.tips, js/settings.js) and remembers what was seen in the game save
   (village.tipsSeen[key]). The card does not block: it sits at the RIGHT edge of the screen (v98.1233: the one and only tips/lesson window) until "เข้าใจแล้ว". */
(function (root) {
  'use strict';
  const game = () => { try { return (typeof s !== 'undefined' && s?.village ? s : root.WorldState?.game?.()) || null } catch (e) { return null } };
  const commit = () => { try { if (typeof save === 'function' && typeof s !== 'undefined') save(); else root.WorldState?.commit?.() } catch (e) { } };
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const on = () => game()?.village?.settings?.tips !== false;
  const seen = key => !!game()?.village?.tipsSeen?.[key];
  function mark(key) { const g = game(); if (!g?.village) return; (g.village.tipsSeen ||= {})[key] = 1; commit() }
  /* opt (v98.1227): { force: shown even when tips are switched off (quest LESSONS — they teach the controls) · kicker: a small line above the title } */
  function once(key, title, lines, icon, opt = {}) {
    if (typeof document === 'undefined' || (!on() && !opt.force) || seen(key) || /[?&](edit|sandbox)=1/.test(location.search)) return false;   /* v98.311 · no game tips inside the BG editor */ mark(key);
    document.getElementById('tipCard')?.remove(); document.getElementById('walkTip')?.remove(); const d = document.createElement('div'); d.id = 'tipCard';
    d.style.cssText = 'position:fixed;right:14px;top:50%;transform:translateY(-50%);z-index:2400;width:min(380px,calc(100vw - 28px));max-height:calc(100vh - 230px);overflow:auto;padding:12px 14px;border-radius:14px;background:linear-gradient(#fff8e2,#f1dfb2);color:#3a2a14;box-shadow:0 14px 40px #000a;border:2px solid #c9a050;font-family:VillageThai,"Noto Sans Thai",system-ui,sans-serif;animation:tipIn .25s ease-out';
    /* v98.1335 · long tips are split into pages (≈200 characters per page · never one huge wall) and the text uses the full width of the card: the icon sits in the header row, not beside the list */
    const pages = []; { let cur = [], n = 0; for (const l of lines) { if (cur.length && (n + l.length > 200 || cur.length >= 3)) { pages.push(cur); cur = []; n = 0 } cur.push(l); n += l.length } if (cur.length) pages.push(cur) } if (!pages.length) pages.push([]);
    let pg = 0; const btn = 'padding:5px 14px;border-radius:8px;border:1px solid #7a4b06;background:linear-gradient(#f0c560,#c9902e);font:700 13px inherit;font-family:inherit;cursor:pointer', ghost = 'padding:5px 12px;border-radius:8px;border:1px solid #b49a5a;background:#fff8e2;font:600 13px inherit;font-family:inherit;color:#5a4220;cursor:pointer';
    const draw = () => {
      const last = pg === pages.length - 1;
      d.innerHTML = `<style>@keyframes tipIn{from{opacity:0;transform:translate(24px,-50%)}to{opacity:1;transform:translate(0,-50%)}}</style><div style="display:flex;gap:8px;align-items:center;margin-bottom:6px">${icon ? `<img src="${esc(icon)}" alt="" style="width:34px;height:34px;flex:none">` : '<span style="font-size:24px;line-height:1">💡</span>'}<div style="flex:1">${opt.kicker ? `<small style="display:block;font-size:11px;letter-spacing:.12em;color:#806038">${esc(opt.kicker)}</small>` : ''}<b style="font-size:15px">${esc(title)}</b></div>${pages.length > 1 ? `<small style="color:#8a7050;flex:none">${pg + 1}/${pages.length}</small>` : ''}</div><ul style="margin:0 0 8px;padding:0 0 0 18px;font-size:13px;line-height:1.55">${pages[pg].map(l => `<li style="margin:0 0 4px">${esc(l)}</li>`).join('')}</ul><div style="display:flex;gap:8px;justify-content:flex-end">${pg ? `<button data-prev style="${ghost}">‹ ย้อน</button>` : ''}<button data-next style="${btn}">${last ? 'เข้าใจแล้ว' : 'ต่อไป ›'}</button></div>`;
      d.querySelector('[data-next]').onclick = () => { if (last) d.remove(); else { pg++; draw() } };
      const pv = d.querySelector('[data-prev]'); if (pv) pv.onclick = () => { pg--; draw() };
    };
    draw();
    /* v98.1455 · a tip that comes while a cutscene plays waits until the scene ends (it used to open under the scene, where its buttons could not be pressed) */
    const cut = () => { if (loaderUp()) return true; try { if (document.body.classList.contains('cs-open')) return true } catch (e) { } try { return root.parent !== root && root.parent.document.body.classList.contains('cs-open') } catch (e) { return false } };
    const show = () => { if (cut() || document.getElementById('tipCard')) { setTimeout(show, 400); return } document.body.append(d) };   /* waiting tips then come one after another, none is lost */
    if (cut()) setTimeout(show, 400); else document.body.append(d); return true;
  }
/* v98.1480 · prologue audit A2: a loading screen (.gl-std · #townLoading) is up in ANY same-origin frame of the game → teaching windows wait (they used to float above it) */
  const loaderUp = () => { let top = root; try { if (root.top && root.top.document) top = root.top } catch (e) { }
    const shown = w => { try { for (let f = w.frameElement; f; f = f.ownerDocument.defaultView.frameElement) { if (!f.getClientRects().length || f.ownerDocument.defaultView.getComputedStyle(f).visibility === 'hidden') return false } return true } catch (e) { return true } };
    const walk = w => { try { if (shown(w)) for (const e of w.document.querySelectorAll('.gl-std, #gameLoading')) { if (e.hidden || e.classList.contains('gl-out') || !e.getClientRects().length) continue; const cs = w.getComputedStyle(e); if (cs.visibility !== 'hidden' && +cs.opacity > .15) return true } for (let i = 0; i < w.frames.length; i++) if (walk(w.frames[i])) return true } catch (e) { } return false };
    return walk(top) };
  const reset = () => { const g = game(); if (g?.village) { g.village.tipsSeen = {}; commit() } };
  /* v98.1227 · a quest LESSON lives in this tips window (no longer inside the quest details card) · seen once per lesson id */
  const lesson = (id, title, lines) => once('lesson:' + id, title, lines, null, { force: true, kicker: '📘 บทเรียน' });
  root.Tips = { once, lesson, seen, reset, loaderUp };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Tips;
})(typeof window !== 'undefined' ? window : globalThis);
