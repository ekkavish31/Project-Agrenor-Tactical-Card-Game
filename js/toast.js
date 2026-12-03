/* v98.1351 · ONE toast for every page (TODO §42 D1) — same place (top 16 %), same pill, same font, same fade; several at once stack downwards.
   Toast.show(text, { ms = 2300, kind = 'info'|'quest'|'warn' }) → the element.  Pages keep a fallback of their own if this file is missing. */
(function (root) {
  'use strict';
  const doc = root.document; if (!doc) return;
  const KIND = { info: ['#14100bee', '#ffe2a8', '#d8b46a66'], quest: ['#1b2a1eee', '#e8f6c8', '#9fc27a99'], warn: ['#2a1410ee', '#ffc9b8', '#d9776699'] };
  function box() {
    let b = doc.getElementById('stdToasts'); if (b) return b;
    if (!doc.getElementById('stdToastCss')) { const s = doc.createElement('style'); s.id = 'stdToastCss'; s.textContent = '#stdToasts{position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:2147482000;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}#stdToasts .std-toast{padding:9px 20px;border-radius:999px;border:1px solid var(--tb);background:var(--bg);color:var(--fg);font:700 16px VillageThai,AgThai,system-ui,"Noto Sans Thai",sans-serif;box-shadow:0 6px 20px #000a;max-width:min(86vw,720px);text-align:center;animation:stdToast var(--ms) forwards}@keyframes stdToast{0%{opacity:0;transform:translateY(10px)}12%{opacity:1;transform:none}85%{opacity:1}100%{opacity:0}}@media(max-width:640px){#stdToasts .std-toast{font-size:14px;padding:7px 14px}}'; (doc.head || doc.documentElement).append(s) }
    b = doc.createElement('div'); b.id = 'stdToasts'; b.setAttribute('role', 'status'); (doc.body || doc.documentElement).append(b); return b;
  }
  function show(text, o = {}) {
    if (!doc.body || text == null || text === '') return null;
    const ms = Math.max(900, o.ms || 2300), [bg, fg, tb] = KIND[o.kind] || KIND.info, e = doc.createElement('div');
    e.className = 'std-toast'; e.textContent = String(text); e.style.setProperty('--bg', bg); e.style.setProperty('--fg', fg); e.style.setProperty('--tb', tb); e.style.setProperty('--ms', ms + 'ms');
    const b = box(); b.append(e); while (b.children.length > 4) b.firstChild.remove();
    setTimeout(() => e.remove(), ms); return e;
  }
  root.Toast = { show };
})(globalThis);
