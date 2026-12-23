/* v98.665 · THE CARD BOOK (สมุดผนึก) — drawn on the painted open book (assets/ui/cardbook-open.webp, straightened with tools/deskew-book.py).
   Why: everything the hero carries is shown as a card; the spell that turns things into cards lives in the book the Adventurers' Guild gives at registration (docs/ITEM-CARDS-TH.md).
   It does not re-implement the bag: js/collection-v03.js + js/bag.js draw as before (so every button keeps working) and the cards are then laid into the book:
     • each paper page holds 3 × 2 = 6 cards → 12 cards per open spread; more cards go to the next spread
     • a page number in the bottom corner of each page; the spread counter (1/2) and the small ◀ ▶ arrows sit in the bottom-right corner
     • the tabs are red-and-gold bookmark ribbons hanging from the top edge of the book (icons from assets/icons/menu); the open one hangs further down
       ของใช้ = potion · อุปกรณ์ = battle (swords) · วัตถุดิบ = forge (hammer + anvil) · ทั่วไป = treasure (no coin-bag icon in the set yet) · เหตุการณ์ = mail
     • close = the gold X + "ปิดสมุด" ABOVE the book, top-right (the guided lesson points at it)
   The open tab and the open spread of every tab are remembered while the dialog is re-drawn (using a potion redraws it).  Data keys stay `bag` / `materials` / `inventory` — saves are untouched.
   Selectors used by the guided book lesson (js/story-quests.js BOOK_TOUR) stay valid: .cb-tabs button[data-t] · .cb-page[data-p] .card-thumb · .cb-page[data-p] .collection-grid */
(function () {
  'use strict';
  if (typeof renderBag !== 'function') return;
  const ICON = n => `assets/icons/menu/${n}.webp`;
  const TABS = [
    { id: 'use', icon: ICON('v2-items'), name: 'ของใช้', tip: 'ใช้แล้วหมดไป' },
    { id: 'gear', icon: ICON('v2-equipment'), name: 'อุปกรณ์', tip: 'สวมใส่ได้ 1 ใบ' },
    { id: 'mat', icon: ICON('v2-materials'), name: 'วัตถุดิบ', tip: 'ใช้ผลิตที่โรงตีเหล็ก' },
    { id: 'goods', icon: ICON('v2-collection'), name: 'ทั่วไป', tip: 'ขายได้ที่ตลาด' },
    { id: 'event', icon: ICON('v2-quests'), name: 'เหตุการณ์', tip: 'ใช้แล้วเกิดเรื่องราว' }
  ];
  const PER_PAGE = 6, PER_SPREAD = PER_PAGE * 2, SIDE_CAP = 6;
  /* The page turn: js/book-turn.js bends one sheet of the book's own page picture and carries the cards on it (the 20 frame pictures of v98.904 are gone).
     el = .cb-open · mid = put the next spread's elements on the pages · done = the turn is over · opt.blankTo / opt.blankFrom: that side is an empty page (a card's detail page lies over the book) */
  const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) { return false } };
  const within = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), new Promise(r => setTimeout(r, ms, null))]);
  const BT = () => window.BookTurn;
  try { (window.requestIdleCallback || setTimeout)(() => BT()?.warm(), 600) } catch (e) { }
  const SHOT = new WeakMap();   /* the open spread as a picture, made while the player reads it */
  const keep = el => { if (!reduced() && BT()?.ready() && el.isConnected && !el.classList.contains('cb-turning')) SHOT.set(el, BT().shot(el).catch(() => null)) };
  let keepT = 0; const keepSoon = el => { SHOT.delete(el); clearTimeout(keepT); keepT = setTimeout(() => keep(el), 220) };
  async function pageTurn(el, dir, mid, done, opt = {}) {
    if (!el || reduced() || !BT()?.ready()) { el?.classList.remove('cb-turning'); mid?.(); done?.(); return }
    const from = opt.blankFrom ? null : await within(SHOT.get(el) || BT().shot(el), 260), turn = BT().begin(el, dir, from);
    mid?.(); if (!turn) { el.classList.remove('cb-turning'); done?.(); return }
    let next = null; if (!opt.blankTo) { const p = BT().shot(el).catch(() => null); SHOT.set(el, p); next = await within(p, 320) }   /* not ready in time: the cards fade in after the turn */
    turn.go(next, () => done?.());
  }
  window.CardBookTurn = pageTurn;
  let tab = 'use';
  const spreadOf = {};
  const kindOf = t => /^ของใช้ ·/.test(t) ? 'use' : /^การ์ดเหตุการณ์/.test(t) ? 'event' : /^ไอเทมทั่วไป/.test(t) ? 'goods' : /^วัตถุดิบและของใช้/.test(t) ? 'mat' : /^อุปกรณ์/.test(t) ? 'gear' : '';
  const prev = renderBag;
  renderBag = function () {
    prev(); BT()?.warm();
    try { rebuild() } catch (e) { console.error('card-book', e) }
    try { window.Story?.bookFirst?.() } catch (e) { }   /* v98.589 · the first-time lesson (story scene bookFirst) */
  };
  const esc = s => String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  function rebuild() {
    const host = document.getElementById('panelContent'); if (!host || host.querySelector('.card-book')) return;
    const items = {}, notes = {}; let msg = host.querySelector('#bagMsg');
    const kids = [...host.querySelectorAll(':scope > h3, :scope > .collection-grid, :scope > .bag-v11 > h3, :scope > .bag-v11 > .bag-item-grid')];
    let cur = '', found = false;
    for (const el of kids) {
      if (el.tagName === 'H3') { cur = kindOf(el.textContent.trim()); if (cur) notes[cur] = el.textContent.trim(); continue }
      if (!cur) continue; found = true;
      (items[cur] ||= []).push(...el.querySelectorAll(':scope > article, :scope > .bag-item-card'));
    }
    if (!found) return;
    /* v98.758 · the selling price (when a card has one) → a number + gold coin badge on the card's bottom-right corner; the text it is read from is hidden by the CSS */
    const priceOf = el => { const t = (el.querySelector('.gear-instance') || el.querySelector('button[data-sellg]') || el.querySelector('small.muted') || {}).textContent || ''; try { const k = (el.querySelector('.card-thumb')?.getAttribute('onclick') || '').match(/openCollectionCard\('(\w+)','([^']+)'\)/), S = window.SellCards; if (k && S) { const p = S.price(k[1], k[2]); return p > 0 ? String(p) : null } } catch (e) { }   /* v98.831 · one price for badge and sell button */
      const m = t.match(/◉\s*([\d,]+)/); if (m) return m[1];
      /* v98.830 · consumables / materials have no price text: read the card's key and use the market's selling value (price × VENDOR_RATE, min 1) */
      try { const k = (el.querySelector('.card-thumb')?.getAttribute('onclick') || '').match(/openCollectionCard\('(\w+)','([^']+)'\)/); if (!k) return null; const rate = typeof VENDOR_RATE === 'number' ? VENDOR_RATE : .65, AD = window.ADVENTURE_DATA || {};
        const p = k[1] === 'item' ? (AD.CONSUMABLES?.[k[2]]?.price ?? AD.GOODS?.[k[2]]?.price) : k[1] === 'material' ? (typeof MATERIALS !== 'undefined' ? MATERIALS[k[2]]?.price : null) : null;
        return p > 0 ? String(Math.max(1, Math.round(p * rate))) : null } catch (e) { return null } };
    for (const list of Object.values(items)) for (const el of list) { if (el.querySelector('.cb-price')) continue; const v = priceOf(el); if (v) el.insertAdjacentHTML('beforeend', `<span class="cb-price" title="ราคาขาย">${v}<i></i></span>`) }
    const count = id => (items[id] || []).length;
    const tabs = TABS.filter(t => t.id !== 'event' || count('event') > 0);
    if (!tabs.some(t => t.id === tab)) tab = tabs[0].id;
    const total = TABS.reduce((n, t) => n + count(t.id), 0);
    const book = document.createElement('div'); book.className = 'card-book cb-v2';
    /* v98.853 · the ribbons hang out of the book's LEFT edge; when the left edge is full (SIDE_CAP ribbons) the rest go to the RIGHT edge */
    const tabBtn = t => `<button type="button" role="tab" data-t="${t.id}" title="${esc(t.name + ' · ' + t.tip)}"><img src="${t.icon}" alt="" draggable="false"><em>${count(t.id)}</em><b>${t.name}</b></button>`;
    book.innerHTML = `<nav class="cb-tabs cb-side L" role="tablist">${tabs.slice(0, SIDE_CAP).map(tabBtn).join('')}</nav>${tabs.length > SIDE_CAP ? `<nav class="cb-tabs cb-side R" role="tablist">${tabs.slice(SIDE_CAP).map(tabBtn).join('')}</nav>` : ''}
      <div class="cb-open">
        <button type="button" class="cb-close" aria-label="ปิดสมุด" title="ปิด" onclick="if(!(window.closeTopFirst&&window.closeTopFirst()))document.getElementById('panel').close()"></button>
        ${tabs.map(t => `<section class="cb-page" data-p="${t.id}" role="tabpanel" aria-label="${esc(notes[t.id] || t.name)}"><div class="cb-pg L collection-grid"></div><div class="cb-pg R collection-grid"></div><span class="cb-no L"></span><span class="cb-no R"></span></section>`).join('')}
        <div class="cb-nav"><button type="button" class="cb-prev" aria-label="หน้าก่อน">◀</button><span class="cb-count">1/1</span><button type="button" class="cb-next" aria-label="หน้าถัดไป">▶</button></div>
      </div>
      <p class="cb-foot">การ์ดที่ผนึกไว้ในสมุด ${total} ใบ · แตะการ์ดเพื่อดูขนาดเต็ม</p>`;
    const spreads = id => Math.max(1, Math.ceil(count(id) / PER_SPREAD));
    const lay = id => {   /* put the cards of the open spread on the two pages */
      const sec = book.querySelector(`.cb-page[data-p="${id}"]`), n = spreads(id); let k = Math.min(spreadOf[id] || 0, n - 1); spreadOf[id] = k;
      const list = items[id] || [], L = sec.querySelector('.cb-pg.L'), R = sec.querySelector('.cb-pg.R');
      L.replaceChildren(...list.slice(k * PER_SPREAD, k * PER_SPREAD + PER_PAGE)); R.replaceChildren(...list.slice(k * PER_SPREAD + PER_PAGE, (k + 1) * PER_SPREAD));
      if (!list.length) L.innerHTML = '<p class="cb-empty">ยังไม่มีการ์ดในหมวดนี้</p>';
      sec.querySelector('.cb-no.L').textContent = k * 2 + 1; sec.querySelector('.cb-no.R').textContent = k * 2 + 2;
      book.querySelector('.cb-count').textContent = `${k + 1}/${n}`;
      book.querySelector('.cb-prev').disabled = k <= 0; book.querySelector('.cb-next').disabled = k >= n - 1;
      book.querySelector('.cb-nav').classList.toggle('single', n < 2);
    };
    const show = id => {
      tab = id;
      book.querySelectorAll('.cb-tabs button').forEach(b => { const on = b.dataset.t === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on) });
      book.querySelectorAll('.cb-page').forEach(p => p.hidden = p.dataset.p !== id);
      lay(id); try { window.CardStudio?.fit(book) } catch (e) { }
    };
    const open = book.querySelector('.cb-open'); let busyTurn = false;
    /* the pictures of the other tabs and of the next spread are read ahead at the size they have on the page, so a turn never waits for them:
       each one is laid out, copied and put back within one step, nothing of it is ever painted */
    BT()?.warm().then(ok => {
      if (!ok || reduced()) return; keepSoon(open);
      const jobs = tabs.filter(t => t.id !== tab).map(t => [t.id, spreadOf[t.id] || 0]); if ((spreadOf[tab] || 0) + 1 < spreads(tab)) jobs.unshift([tab, (spreadOf[tab] || 0) + 1]);
      const next = () => { const job = jobs.shift(); if (!job || !book.isConnected) return; if (busyTurn) { jobs.unshift(job); return setTimeout(next, 700) }
        const now = tab, k = spreadOf[now], other = spreadOf[job[0]]; let p; const focus = document.activeElement;
        try { spreadOf[job[0]] = job[1]; show(job[0]); p = BT().shot(open) } finally { spreadOf[job[0]] = other; spreadOf[now] = k; show(now); if (focus && focus.isConnected && focus !== document.activeElement) focus.focus({ preventScroll: true }) }
        Promise.resolve(p).catch(() => null).then(() => setTimeout(next, 60)) };
      setTimeout(next, 350);
    });
    const turnTo = (dir, fn) => { if (busyTurn) return; busyTurn = true; try { window.Sfx?.play?.('page') } catch (e) { } pageTurn(open, dir, fn, () => { busyTurn = false }) };
    const turn = d => { const n = spreads(tab), k = (spreadOf[tab] || 0) + d; if (k < 0 || k >= n) return; turnTo(d, () => { spreadOf[tab] = k; show(tab) }) };
    book.querySelectorAll('.cb-tabs').forEach(nav => nav.addEventListener('click', e => { const b = e.target.closest('button[data-t]'); if (!b || b.dataset.t === tab) return; const ids = tabs.map(t => t.id), d = ids.indexOf(b.dataset.t) > ids.indexOf(tab) ? 1 : -1; turnTo(d, () => show(b.dataset.t)) }));
    book.querySelector('.cb-prev').onclick = () => turn(-1); book.querySelector('.cb-next').onclick = () => turn(1);
    book.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' && !e.target.closest('input,textarea')) turn(-1); if (e.key === 'ArrowRight' && !e.target.closest('input,textarea')) turn(1) });
    host.replaceChildren(book); if (msg) book.appendChild(msg); else book.insertAdjacentHTML('beforeend', '<p id="bagMsg" class="small" role="status"></p>');
    show(tab);
  }
})();
