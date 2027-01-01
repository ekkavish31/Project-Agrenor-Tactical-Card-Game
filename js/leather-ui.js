/* The village HUD and windows in the card book's look (css/leather-ui.css): the parts that need code.
   • --hud-u: the size of the HUD against its 1600×900 design, the same in the game page (quest plate) and the town frames
   • the side bookmarks of ตัวเรา: ตัวละคร · สำรับ · อาชีพ · สารานุกรม are four windows; the bookmarks on the left edge go from one to the next without closing first
   • ShopWindow: one list + detail window for every counter that sells by the piece */
(function (root) {
  'use strict';
  const doc = root.document, html = doc.documentElement;
  const fit = () => html.style.setProperty('--hud-u', String(Math.round(Math.max(.72, Math.min(1.7, root.innerWidth / 1600, root.innerHeight / 900)) * 100) / 100));
  fit(); root.addEventListener('resize', fit);

  /* ---------- bookmarks ---------- */
  const MARKS = [
    { id: 'character', name: 'ตัวละคร', box: '#charUI .cu-pn', open: () => root.CharacterUI?.open('ov') },
    { id: 'deck', name: 'สำรับ', box: '#panel[open]:has(.tdk-top)', open: () => root.openPanel?.('tdeck') },
    { id: 'jobs', name: 'อาชีพ', box: '#jobsUI .ju-pn', open: () => root.JobsUI?.open() },
    { id: 'collection', name: 'สารานุกรม', box: '#codexUI .cx-pn', open: () => root.CodexUI?.open() }
  ];
  const seen = m => { const e = doc.querySelector(m.box); return e && e.getClientRects().length ? e : null };
  const shut = m => { const e = seen(m); if (!e) return; if (m.id === 'deck') { e.close(); return } const x = e.parentNode.querySelector('button[data-seal-icon="close"],button[aria-label="ปิด"]'); if (x) x.click(); if (e.isConnected) e.parentNode.remove() };
  let nav = null;
  function marks() {
    if (!root.CharacterUI || !root.JobsUI || !root.CodexUI) return;
    const now = MARKS.find(seen), busy = doc.body.classList.contains('gt-on') || doc.body.classList.contains('fb-open') || doc.body.classList.contains('cs-open') || !!doc.querySelector('#titleScreen');
    if (!now || busy) { if (nav) nav.hidden = true; return }
    if (!nav) {
      nav = doc.createElement('nav'); nav.className = 'lu-marks'; nav.setAttribute('aria-label', 'ตัวเรา');
      nav.innerHTML = MARKS.map(m => `<button type="button" data-m="${m.id}" title="${m.name}"><img src="assets/icons/menu/v2-${m.id}.webp" alt="" draggable="false"><span>${m.name}</span></button>`).join('');
      nav.addEventListener('click', e => { const b = e.target.closest('button'), to = b && MARKS.find(m => m.id === b.dataset.m), from = MARKS.find(seen); if (!to || to === from) return; if (from) shut(from); to.open(); marks() });
      doc.body.append(nav);
    }
    nav.hidden = false; const r = seen(now).getBoundingClientRect(); nav.classList.toggle('tight', r.left < 170);
    nav.style.left = Math.max(nav.classList.contains('tight') ? 60 : 158, r.left + 8) + 'px'; nav.style.top = r.top + Math.min(96, r.height * .14) + 'px';
    for (const b of nav.children) b.dataset.m === now.id ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  }
  const boot = () => { if (root.CharacterUI || doc.getElementById('panel')) { new MutationObserver(marks).observe(doc.body, { childList: true }); const p = doc.getElementById('panel'); if (p) new MutationObserver(marks).observe(p, { attributes: true, attributeFilter: ['open'], childList: true, subtree: true }); root.addEventListener('resize', marks) } };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();

  /* the help line of the town shows while it has something new to say, then leaves the picture */
  const quiet = () => { const e = doc.getElementById('status'); if (!e) return; let t = 0; const wake = () => { e.classList.remove('lu-quiet'); clearTimeout(t); t = setTimeout(() => e.classList.add('lu-quiet'), 6000) }; wake(); new MutationObserver(wake).observe(e, { childList: true, characterData: true, subtree: true }) };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', quiet, { once: true }); else quiet();
  /* a full window inside a town frame (map · menu · shop) hides the quest plate, which lies on the game page above the frame */
  const cover = () => { try { if (root.parent === root) return; const host = root.parent.document.body; host.classList.toggle('lu-cover', !!doc.querySelector('#townMap,#cuMenu,.lu-shade,#tradeUI')) } catch (e) { } };
  const watch = () => new MutationObserver(cover).observe(doc.body, { childList: true });
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', watch, { once: true }); else watch();
  root.addEventListener('pagehide', () => { try { if (root.parent !== root) root.parent.document.body.classList.remove('lu-cover') } catch (e) { } });
  if (/[?&]edit=1/.test(root.location.search)) html.classList.add('lu-edit');

  /* ---------- shops ----------
     spec: { goods() → [{ id, name, short, text, img, price, own }], coins(), buy(id, n, button) → bought?, away: reason or '', max } */
  const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pr = n => `<i class="lu-pr"><i class="lu-coin"></i>${n}</i>`;
  function mount(host, spec) {
    let pick = null, n = 1;
    const draw = () => {
      const goods = spec.goods(), coins = spec.coins(), g = goods.find(x => x.id === pick) || goods[0]; if (!g) { host.innerHTML = '<p>ยังไม่มีของขาย</p>'; return } pick = g.id;
      const most = Math.max(1, Math.min(spec.max || 20, Math.floor(coins / g.price) || 1)); n = Math.max(1, Math.min(n, most)); const cost = g.price * n, poor = cost > coins;
      host.innerHTML = `<div class="lu-two"><div class="lu-list">${goods.map(x => `<button type="button" class="lu-li" data-g="${esc(x.id)}" aria-pressed="${x.id === g.id}"><img src="${esc(x.img)}" alt=""><span><b>${esc(x.name)}</b><small>${esc(x.short)}</small></span>${pr(x.price)}</button>`).join('')}</div>
        <div class="lu-det"><img src="${esc(g.img)}" alt=""><div class="lu-row"><h3>${esc(g.name)}</h3><small>มีอยู่ ${g.own}</small></div><p>${esc(g.text || g.short)}</p>
        <div class="lu-row lu-qty"><b>จำนวน</b><div><button type="button" class="lu-b" data-n="-1" aria-label="ลด" ${n <= 1 ? 'disabled' : ''}>−</button><output>${n}</output><button type="button" class="lu-b" data-n="1" aria-label="เพิ่ม" ${n >= most ? 'disabled' : ''}>+</button></div></div>
        <div class="lu-row"><span>รวม</span>${pr(cost)}</div><div class="lu-row"><span>${poor ? 'ยังขาดอีก' : 'เงินเหลือ'}</span>${pr(Math.abs(coins - cost))}</div>
        ${spec.away ? `<p class="lu-note">${esc(spec.away)}</p>` : ''}<button type="button" class="lu-b go" ${poor || spec.away ? 'disabled' : ''}>${poor ? 'เงินไม่พอ' : `ซื้อ ${n} ชิ้น`}</button></div></div>`;
    };
    host.onclick = e => {
      const b = e.target.closest('button'); if (!b || !host.contains(b)) return;
      if (b.dataset.g) { if (pick !== b.dataset.g) { pick = b.dataset.g; n = 1 } draw(); host.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }) }
      else if (b.dataset.n) { n += +b.dataset.n; draw(); (host.querySelector(`[data-n="${b.dataset.n}"]:not(:disabled)`) || host.querySelector('.go'))?.focus({ preventScroll: true }) }
      else if (b.classList.contains('go')) { spec.buy(pick, n, b); n = 1; draw(); host.dispatchEvent(new CustomEvent('shop-bought')); host.querySelector('.go')?.focus({ preventScroll: true }) }
    };
    draw(); return { draw };
  }
  /* a shop window of its own (rooms: place-interior.html) */
  function open(title, icon, spec, onClose) {
    doc.querySelector('.lu-shade')?.remove();
    const d = doc.createElement('div'); d.className = 'lu-shade'; d.dataset.keyOwner = '1';
    d.innerHTML = `<section class="lu-win" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header class="lu-head"><img src="assets/icons/menu/v2-${icon}.webp" alt=""><h2>${esc(title)}</h2><span class="lu-purse"></span><button type="button" class="lu-x" aria-label="ปิด"></button></header><div class="lu-shop"></div></section>`;
    const purse = () => { d.querySelector('.lu-purse').innerHTML = pr(spec.coins()) }, close = () => { d.remove(); root.removeEventListener('keydown', key, true); onClose?.() };
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close() } else if (!/^(Tab|Enter| |Arrow.*)$/.test(e.key)) e.stopPropagation() };
    doc.body.append(d); purse(); const host = d.querySelector('.lu-shop'); mount(host, spec); host.addEventListener('shop-bought', purse); root.addEventListener('keydown', key, true);
    d.onclick = e => { if (e.target === d || e.target.closest('.lu-x')) close() }; host.querySelector('.lu-li')?.focus({ preventScroll: true }); return { close };
  }
  root.ShopWindow = { mount, open };
})(window);
