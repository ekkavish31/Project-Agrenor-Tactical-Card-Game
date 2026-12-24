/* v98.1024 · ITEM GET — the "you received …" scene for things that go into the card book (สมุดผนึก).
   ItemGet.show([{ key:'mayBread', n:4 }, …], { kicker?, title?, text?, from? }) → Promise (resolves when the player closes it)
     key = the bag / materials key of the item (js/adventure-data.js CONSUMABLES · GOODS · EVENT_CARDS, or a material such as iron) — the card is found by CardStudio ('c-' · 'g-' · 'ev-' · 'mt-' + key)
   The card rises out of golden light and turns face-up, sparks fall around it, then its name · count · kind · the short story of the thing (js/card-lore.js) · the one-line rule are shown;
   several items are shown one after another (◀ ▶ dots) — Enter / Space / click = next / close, Esc = close. On close the card flies to the book button (🎒 สมุดผนึก) when it is on screen.
   v98.1431 · USER-TODO ⑫ Juiciness (ข) (creator 5 Dec 2026 "ทำ"): SMALL things (every item rarity 'common' or a plain material, no battle / event card) get a compact
   corner card (~1.2 s, item-get sound, flies to the book button, takes no focus / keys) · anything rarer or any card keeps the full scene, which now also plays
   the item-get sound when the card appears. opt.full = true forces the full scene · opt.compact = true forces the corner card.
   This only SHOWS the reward — the caller has already put the items in the bag (so a failure here can never lose an item). Does nothing when run twice at once (queued). */
(function (root) {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PREFIX = ['c-', 'g-', 'ev-', 'mt-', 'e-'];
  let queue = Promise.resolve();

  function cardIdOf(key) { const C = root.CardStudio; if (!C?.cardById) return null; for (const p of PREFIX) if (C.cardById(p + key)) return p + key; return null }
  /* v98.1173 · info(key, explicitId): a tactic card (movement / combat) is given by its card id ('a-thunder' · 'm-step'), not by a bag key */
  function info(key, explicitId) {
    const AD = root.ADVENTURE_DATA || {}, id = explicitId || cardIdOf(key), d = AD.CONSUMABLES?.[key] || AD.GOODS?.[key] || AD.EVENT_CARDS?.[key] || {};
    const card = id && root.CardStudio.cardById(id), lore = id && root.CardLore?.get?.(id);
    const name = card?.name || d.name || (explicitId && root.TacticsDecks && ((explicitId[0] === 'm' ? root.TacticsDecks.MOVE : root.TacticsDecks.COMBAT)?.[key]?.name)) || key, kind = (id && root.CardLore?.kindLine?.(id, card)) || d.kind || '';
    const rule = lore?.use || (d.text || '').split(' · ')[0] || '';
    const desc = lore?.desc || d.text || '';
    const tags = /^[at]-/.test(id || '') && root.FlatBattle?.cardTags ? root.FlatBattle.cardTags(id.slice(2)) : [];   /* v98.1326 · combo tags */
    return { key, id, rarity: d.rarity || (id && /^(c|g|mt)-/.test(id) || !id ? 'common' : 'card'), name, kind: kind + (tags.length ? ' · ' + tags.map(t => '#' + t).join(' ') : ''), desc, rule, note: lore?.note || '', html: id ? root.CardStudio.renderCard(id, { mini: false }) : '', icon: d.icon || '🎁' };
  }

  function css() {
    if (document.getElementById('igCss')) return; const s = document.createElement('style'); s.id = 'igCss';
    s.textContent = `
#itemGet{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 46%,#2a2012f2 0,#0b0a10f5 70%);opacity:0;transition:opacity .35s;font-family:AgThai,VillageThai,system-ui,sans-serif;color:#f6ead0;user-select:none;-webkit-user-select:none;cursor:pointer}
#itemGet.on{opacity:1}#itemGet.off{opacity:0;transition:opacity .45s}
#itemGet .cfx-aura{top:44%}   /* v98.1100 · soft aura + falling paper confetti (js/confetti-fx.js) instead of the striped rays */
#itemGet .ig-box{position:relative;display:flex;gap:min(4vw,44px);align-items:center;max-width:min(980px,94vw);max-height:92vh;padding:10px}
#itemGet .ig-card{position:relative;flex:none;width:min(300px,38vw);perspective:900px;filter:drop-shadow(0 0 28px #ffcf6a88)}
#itemGet .ig-card .ig-in{transform:translateY(120px) rotateY(180deg) scale(.7);opacity:0;transition:transform .9s cubic-bezier(.2,1.1,.3,1),opacity .5s}
#itemGet.go .ig-card .ig-in{transform:none;opacity:1}
#itemGet .ig-card .ig-plain{aspect-ratio:750/1101;display:grid;place-items:center;font-size:84px;border-radius:14px;background:linear-gradient(#3a2e18,#1b160c);border:3px solid #d9b46b}
#itemGet .ig-shine{position:absolute;inset:0;pointer-events:none;background:linear-gradient(110deg,#0000 38%,#fffa 50%,#0000 62%) 160% 0/260% 100% no-repeat;border-radius:14px;mix-blend-mode:screen}
#itemGet.go .ig-shine{animation:igShine 1.1s .75s ease-out 1}
@keyframes igShine{to{background-position:-60% 0}}
#itemGet .ig-cnt{position:absolute;right:-14px;top:-14px;min-width:54px;padding:4px 12px;border-radius:999px;background:linear-gradient(#ffd77a,#d89a2b);color:#2a1a04;font:800 24px/1.1 AgThai,system-ui,sans-serif;text-align:center;border:2px solid #fff3c4;box-shadow:0 4px 12px #000a;opacity:0;transform:scale(.4);transition:.4s 1s cubic-bezier(.2,1.5,.4,1)}
#itemGet.go .ig-cnt{opacity:1;transform:scale(1)}
#itemGet .ig-info{flex:1;min-width:0;max-width:430px;opacity:0;transform:translateX(24px);transition:.55s .7s}
#itemGet.go .ig-info{opacity:1;transform:none}
#itemGet small.ig-k{display:block;color:#ffd98a;letter-spacing:.5px;font-size:14px}
#itemGet h2{margin:2px 0 4px;font:800 clamp(24px,4.2vw,36px)/1.15 AgThai,Georgia,serif;color:#fff4d4;text-shadow:0 2px 10px #000b}
#itemGet .ig-type{display:inline-block;margin-bottom:10px;padding:2px 12px;border-radius:999px;background:#ffffff14;border:1px solid #ffd98a66;color:#f3dca6;font-size:14px}
#itemGet .ig-desc{font-size:clamp(15px,1.9vw,18px);line-height:1.7;color:#f1e6c8}
#itemGet .ig-note{margin-top:8px;font-style:italic;color:#d8c48f;font-size:15px}
#itemGet .ig-rule{margin-top:12px;padding:8px 12px;border-left:3px solid #ffd98a;background:#00000040;border-radius:0 8px 8px 0;font-size:15px;color:#ffe9b0}
#itemGet .ig-from{margin-top:10px;font-size:14px;color:#c9b98a}
#itemGet .ig-info{display:flex;flex-direction:column;height:min(470px,86vh)}   /* v98.1158 · fixed height: the text scrolls inside .ig-body and the button bar is pinned to the bottom, so it never moves between cards */
#itemGet .ig-body{flex:1;min-height:0;overflow-y:auto;scrollbar-width:thin;padding-right:6px}
#itemGet .ig-bar{margin-top:auto;padding-top:14px;flex:none;display:flex;align-items:center;gap:14px}
#itemGet .ig-btn{font:700 17px AgThai,system-ui,sans-serif;padding:9px 26px;border-radius:12px;border:2px solid #fff0b8;background:linear-gradient(#e7bd5a,#b98524);color:#2a1a04;cursor:pointer;box-shadow:0 4px 14px #000a}
#itemGet .ig-btn:hover{filter:brightness(1.1)}
#itemGet .ig-dots{display:flex;gap:7px}#itemGet .ig-dots i{width:9px;height:9px;border-radius:50%;background:#fff4;transition:.2s}#itemGet .ig-dots i.on{background:#ffd98a;transform:scale(1.35)}
#itemGet .ig-spark{position:absolute;left:50%;top:44%;width:7px;height:7px;border-radius:50%;background:#ffe9a8;box-shadow:0 0 10px 3px #ffcf6a;pointer-events:none;opacity:0;animation:igSpark var(--d,1.8s) var(--t,0s) ease-out infinite}
@keyframes igSpark{0%{opacity:0;transform:translate(0,0) scale(.4)}12%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(1)}}
#itemGet.fly .ig-card{transition:transform .7s cubic-bezier(.5,0,.8,.4),opacity .7s;transform:translate(var(--fx,30vw),var(--fy,30vh)) scale(.12);opacity:0}
#itemGet.fly .ig-info{opacity:0;transition:.25s}
@media(max-width:760px){#itemGet .ig-box{flex-direction:column;overflow:auto;gap:14px}#itemGet .ig-card{width:min(210px,52vw)}#itemGet .ig-info{max-width:92vw;text-align:center;height:auto;max-height:46vh}#itemGet .ig-bar{justify-content:center}}
@media(prefers-reduced-motion:reduce){#itemGet .ig-spark{animation:none}#itemGet .ig-card .ig-in{transition:none}}
#itemGetMini{position:fixed;right:max(14px,2vw);top:78px;z-index:9000;display:flex;flex-direction:column;gap:6px;pointer-events:none;font-family:AgThai,VillageThai,system-ui,sans-serif}
#itemGetMini .igm{display:flex;align-items:center;gap:10px;min-width:180px;max-width:min(320px,80vw);padding:7px 14px 7px 8px;border-radius:10px;background:linear-gradient(#f6ecd2,#e6d3a6);color:#3a2610;border:2px solid #b98524;box-shadow:0 6px 16px #0008,0 0 18px #ffcf6a66;transform:translateX(120%);opacity:0;transition:transform .38s cubic-bezier(.2,1.3,.4,1),opacity .25s}
#itemGetMini .igm.on{transform:none;opacity:1}#itemGetMini .igm.fly{transition:transform .5s cubic-bezier(.5,0,.8,.4),opacity .5s;transform:translate(var(--fx,0),var(--fy,-40px)) scale(.2);opacity:0}
#itemGetMini .igm-pic{flex:none;width:40px;height:40px;display:grid;place-items:center;font-size:28px;border-radius:8px;background:#3a2e18;border:1px solid #d9b46b;overflow:hidden}#itemGetMini .igm-pic img{width:100%;height:100%;object-fit:contain}
#itemGetMini small{display:block;font-size:11px;color:#8a5a1a;letter-spacing:.3px}#itemGetMini b{font-size:16px;line-height:1.2}#itemGetMini em{font-style:normal;margin-left:6px;color:#a0620e;font-weight:800}
@media(prefers-reduced-motion:reduce){#itemGetMini .igm,#itemGetMini .igm.fly{transition:opacity .2s;transform:none}}`;
    document.head.append(s);
  }

  /* load + decode every <img src> / url() of a piece of HTML (at most 10 s — a missing picture must not block the reward) */
  function preloadPics(html) {
    const urls = new Set(); for (const m of String(html).matchAll(/(?:src="|url\(\s*["']?)([^"')]+)/g)) { const u = m[1].replace(/&amp;/g, '&'); if (!/^(data:|blob:)/.test(u)) urls.add(u) }
    const one = u => new Promise(res => { const im = new Image(); im.decoding = 'async'; im.onload = () => (im.decode ? im.decode() : Promise.resolve()).catch(() => { }).then(res); im.onerror = res; im.src = u; (preloadPics.keep ||= []).push(im) });
    return Promise.race([Promise.all([...urls].map(one)), new Promise(r => setTimeout(r, 10000))]);
  }

  /* v98.1431 · the compact corner card for small things (see the header) */
  const isSmall = items => items.every(it => it.rarity === 'common' && !/^(a|t|m|e|ev)-/.test(it.id || ''));
  function mini(items, opt) {
    return new Promise(resolve => {
      let box = document.getElementById('itemGetMini'); if (!box) { box = document.createElement('div'); box.id = 'itemGetMini'; box.setAttribute('aria-live', 'polite'); document.body.append(box) }
      const rows = items.map(it => { const r = document.createElement('div'); r.className = 'igm'; r.setAttribute('role', 'status');
        r.innerHTML = `<span class="igm-pic">${esc(it.icon)}</span><span><small>${esc(it.kicker || opt.kicker || 'ได้รับไอเทม')}</small><b>${esc(it.name)}</b><em>×${it.n}</em></span>`;
        if (it.key) { const im = new Image(); im.alt = ''; im.onload = () => { const p = r.querySelector('.igm-pic'); p.textContent = ''; p.append(im) }; im.src = 'assets/cards/item/' + it.key + '.webp' }   /* the item picture when it exists, else the emoji stays */
        box.append(r); return r });
      try { root.Sfx?.play?.('item-get') } catch (e) { }
      requestAnimationFrame(() => requestAnimationFrame(() => rows.forEach((r, k) => setTimeout(() => r.classList.add('on'), k * 90))));
      const stay = 1200 + 150 * (rows.length - 1);
      setTimeout(() => {
        const btn = document.querySelector('#bagBtn,[data-menu="bag"],#openBook,button[aria-label="สมุดผนึก"]'), t = btn?.getBoundingClientRect();
        for (const r of rows) { const c = r.getBoundingClientRect(); if (t && t.width) { r.style.setProperty('--fx', Math.round(t.left + t.width / 2 - (c.left + c.width / 2)) + 'px'); r.style.setProperty('--fy', Math.round(t.top + t.height / 2 - (c.top + c.height / 2)) + 'px') } r.classList.add('fly') }
        setTimeout(() => { rows.forEach(r => r.remove()); if (!box.children.length) box.remove(); resolve() }, 520);
      }, stay);
    });
  }
  function run(list, opt) {
    const items = (list || []).filter(x => x && (x.key || x.id) && (x.n || 1) > 0).map(x => ({ ...info(x.key ?? String(x.id).replace(/^[a-z]+-/, ''), x.id), n: x.n || 1, text: x.text, kicker: x.kicker }));
    if (!items.length || !document.body) return Promise.resolve();
    css();
    if (opt.compact || (!opt.full && isSmall(items))) return mini(items, opt);
    /* v98.1227 · EVERY picture of the cards (art · frame · element orb · icons) is downloaded and decoded BEFORE the scene opens: the card used to rise out of the light with an empty green art window that filled in later */
    return preloadPics(items.map(it => it.html || '').join('') + items.map(it => it.key && !/^[atm]-/.test(it.id || '') ? `src="assets/cards/item/${it.key}.webp"` : '').join('')).then(() => new Promise(resolve => {
      const el = document.createElement('div'); el.id = 'itemGet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'ได้รับไอเทม');
      const sparks = Array.from({ length: 22 }, (_, i) => { const a = Math.random() * 6.283, r = 90 + Math.random() * 190; return `<i class="ig-spark" style="--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r - 40)}px;--t:${(Math.random() * 1.6).toFixed(2)}s;--d:${(1.4 + Math.random() * 1.2).toFixed(2)}s"></i>` }).join('');
      el.innerHTML = `<div class="cfx-aura"></div>${root.ConfettiFX ? root.ConfettiFX.html(46) : ''}${sparks}<div class="ig-box"><div class="ig-card"><div class="ig-in"></div><div class="ig-shine"></div><b class="ig-cnt"></b></div><div class="ig-info"></div></div>`;
      document.body.append(el);
      const box = el.querySelector('.ig-box'), cardEl = el.querySelector('.ig-in'), cnt = el.querySelector('.ig-cnt'), inf = el.querySelector('.ig-info');
      let i = 0, closing = false;
      const paint = () => {
        const it = items[i], last = i === items.length - 1;
        el.classList.remove('go'); void el.offsetWidth;
        cardEl.innerHTML = it.html || `<div class="ig-plain">${esc(it.icon)}</div>`; try { root.CardStudio?.fit?.(cardEl) } catch (e) { }
        cnt.textContent = '×' + it.n; cnt.style.display = it.n > 1 ? '' : 'none';
        inf.innerHTML = `<div class="ig-body"><small class="ig-k">${esc(it.kicker || opt.kicker || 'ได้รับไอเทม')}</small><h2>${esc(it.name)}</h2>${it.kind ? `<span class="ig-type">${esc(it.kind)}</span>` : ''}`
          + `<div class="ig-desc">${esc(it.desc)}</div>${it.note ? `<div class="ig-note">“${esc(it.note)}”</div>` : ''}${it.rule ? `<div class="ig-rule">${esc(it.rule)}</div>` : ''}`
          + `${it.text || opt.from || opt.text ? `<div class="ig-from">${esc(it.text || opt.text || opt.from)}</div>` : ''}</div>`
          + `<div class="ig-bar"><button type="button" class="ig-btn">${last ? 'เก็บเข้าสมุดผนึก' : 'ต่อไป ▶'}</button>${items.length > 1 ? `<span class="ig-dots">${items.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</span>` : ''}</div>`;
        try { root.Sfx?.play?.(i === 0 ? 'item-get' : last ? 'ui-confirm' : 'ui-click') } catch (e) { }   /* v98.1431 · a sound when the card appears */
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('go')));
        inf.querySelector('.ig-btn').onclick = ev => { ev.stopPropagation(); next() };
      };
      const finish = () => { document.removeEventListener('keydown', key, true); el.remove(); resolve() };
      const close = () => {
        if (closing) return; closing = true;
        const btn = document.querySelector('#bagBtn,[data-menu="bag"],#openBook,button[aria-label="สมุดผนึก"]'), r = btn?.getBoundingClientRect(), c = el.querySelector('.ig-card').getBoundingClientRect();
        if (r && r.width) { el.style.setProperty('--fx', Math.round(r.left + r.width / 2 - (c.left + c.width / 2)) + 'px'); el.style.setProperty('--fy', Math.round(r.top + r.height / 2 - (c.top + c.height / 2)) + 'px'); el.classList.add('fly'); setTimeout(() => { el.classList.add('off'); setTimeout(finish, 450) }, 650) }
        else { el.classList.remove('on'); el.classList.add('off'); setTimeout(finish, 460) }
      };
      const next = () => { if (closing) return; if (i < items.length - 1) { i++; paint() } else close() };
      const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation() } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); next() } };
      document.addEventListener('keydown', key, true);
      try { el.tabIndex = -1; el.focus({ preventScroll: true }) } catch (e) { }   /* v98.1428 · shown while the village frame had focus: Enter / Space never reached this page */
      el.addEventListener('click', e => e.stopPropagation());   /* v98.1053 · only the button moves on / closes: a click anywhere else does nothing */
      requestAnimationFrame(() => { el.classList.add('on'); paint() });
    }));
  }

  /* queued: two rewards in a row never stack on screen */
  function show(list, opt = {}) { const p = queue.then(() => run(list, opt)).catch(() => { }); queue = p; return p }
  root.ItemGet = { show, info };
})(globalThis);
