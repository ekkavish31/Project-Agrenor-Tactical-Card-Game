/* v98.1651 · the owner's test room (user, 25 Dec 2026: the move checker and the town simulator as one tool, "แยก หมวดกันซะ"): two pages, one header.
   Each page is a top page of its own (the sandbox and the clock of js/bench-probe.js and js/check-clock.js live on window.top), so the categories are links, not frames.
   A new category = one line in PAGES and this script at the end of its page. */
(function () {
  'use strict';
  const PAGES = [['battle-check.html', 'ท่าและ VFX'], ['town-life.html', 'ชีวิตเมือง']], here = location.pathname.split('/').pop();
  const nav = document.createElement('nav'), css = document.createElement('style'); nav.className = 'cats'; nav.setAttribute('aria-label', 'หมวดเครื่องมือ');
  css.textContent = 'header .cats{display:flex;flex:none;border:1px solid #b8943f;border-radius:7px;overflow:hidden}header .cats a{padding:5px 14px;color:#f3e6c6;font-weight:700;text-decoration:none;white-space:nowrap}header .cats a:hover{background:#3d2c16}header .cats a[aria-current]{background:#8a4a1c;color:#fff3d2}';
  for (const [url, name] of PAGES) { const a = document.createElement('a'); a.href = url; a.textContent = name; if (url === here) a.setAttribute('aria-current', 'page'); nav.append(a) }
  document.head.append(css); document.querySelector('header').prepend(nav);
})();
