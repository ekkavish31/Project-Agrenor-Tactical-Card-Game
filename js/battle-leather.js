/* v98.1622 · battle HUD, "book and leather" (user's pick, 23–24 Dec 2026): goal top left · turn order top centre · view / menu top right · team and hero bottom left · hand bottom centre · crystals and end turn bottom right.
   It only re-seats the live controls of js/town-battle.js (same ids, same handlers) and draws the parts that show the hero and the team. Desktop windows only: a small screen keeps the older rows of css/battle-hud-art.css.
   The look is css/battle-leather.css under html.bl; everything is laid out for 1600 × 900 and scaled with --bk. */
(function (root) {
  'use strict';
  const doc = root.document, html = doc.documentElement, $ = id => doc.getElementById(id), BL = { on: false };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const wide = () => root.innerWidth >= 861 && root.innerHeight >= 561;
  let C = null, k = 1;
  const scale = () => { k = Math.max(.6, Math.min(1.6, Math.min(root.innerWidth / 1600, root.innerHeight / 900))); html.style.setProperty('--bk', k.toFixed(3)) };

  /* ---------- seats ---------- */
  const SEAT = { blTop: ['fbAuto', 'blView', 'gridBtn', 'fbMenu'], blTurn: ['fbUndo', 'fbItemBtn', 'fbEnd'], blSpend: ['fbCrSt'], blSwap: ['fbCrDraw'] };
  const KEY = { fbAuto: 'A', blView: 'V', gridBtn: 'G', fbMenu: 'Esc', fbUndo: 'Z' }, COST = ['fbItemBtn', 'fbCrSt', 'fbCrDraw'];
  const HOME = ['fbEnd', 'fbUndo', 'fbAuto', 'fbCrSt', 'fbCrDraw', 'fbItemBtn', 'gridBtn', 'fbMenu'];
  function seat() {
    const acts = $('fbActions'); if (!acts) return;
    for (const [box, ids] of Object.entries(SEAT)) {
      const b = $(box); if (!b) continue;
      for (const id of ids) {
        const e = $(id); if (!e) continue; if (e.parentElement !== b) b.append(e);
        if (KEY[id] && !e.querySelector('.bl-key')) e.insertAdjacentHTML('beforeend', `<i class="bl-key">${KEY[id]}</i>`);
        if (COST.includes(id) && !e.querySelector('.bl-pay')) e.insertAdjacentHTML('beforeend', '<i class="bl-pay"><img src="assets/ui/gem-on.webp" alt="">1</i>');
      }
    }
    const end = $('fbEnd'); if (end && end !== end.parentElement.lastElementChild) end.parentElement.append(end);
  }
  function enable() {
    if (BL.on || !$('fbActions') || !$('fbHud')) return; BL.on = true; html.classList.add('bl');
    const acts = $('fbActions'); acts.classList.remove('fb-art-controls');
    acts.insertAdjacentHTML('beforeend', '<div id="blTop"><button id="blView" type="button" title="เปลี่ยนมุมกล้อง (V)" aria-label="เปลี่ยนมุมกล้อง"></button></div><div id="blTurn"><div id="blGems"></div></div><div id="blSpend"></div>');
    root.BattleHudArt?.skinButton($('blView'), 'view', 'มุมกล้อง');
    $('blView').onclick = () => { const b = [...doc.querySelectorAll('#fieldViews button')], i = b.findIndex(x => x.classList.contains('on')); b[(i + 1) % b.length]?.click() };
    const me = doc.createElement('div'); me.id = 'blMe'; doc.body.append(me); const tm = doc.createElement('div'); tm.id = 'blTeam'; doc.body.append(tm);
    const open = sec => { const h = $('fbHud'); if (h) { if (h.dataset.open === sec) delete h.dataset.open; else h.dataset.open = sec } };
    tm.onclick = e => { if (e.target.closest('button')) open('team') };
    const draw = $('fbDraw'); if (draw) draw.insertAdjacentHTML('beforebegin', '<div id="blSwap"></div>');
    seat();
  }
  function disable() {
    if (!BL.on) return; BL.on = false; html.classList.remove('bl'); const acts = $('fbActions');
    for (const id of HOME) { const e = $(id); if (e) { e.querySelectorAll('.bl-key,.bl-pay').forEach(x => x.remove()); acts.append(e) } }
    ['blTop', 'blTurn', 'blSpend', 'blSwap', 'blMe', 'blTeam'].forEach(id => $(id)?.remove()); acts.classList.add('fb-art-controls');
  }
  /* called once the HUD and the hand are in the page */
  BL.start = ctx => { C = ctx; scale(); if (wide()) enable(); root.addEventListener('resize', () => { scale(); if (wide() !== BL.on) { wide() ? enable() : disable(); C.resync() } }) };

  /* ---------- hero, team, crystals ---------- */
  const face = u => { const f = C.faceFor(u); return `background-image:url('${f.src}');background-position:${f.pos};background-size:${f.size}` };
  const pct = (v, m) => Math.max(0, Math.min(100, v / m * 100));
  const set = (e, h) => { if (e && e._h !== h) { e._h = h; e.innerHTML = h } };
  BL.sync = () => {
    if (!BL.on || !C) return; const st = C.st(); if (!st) return; const FB = C.FB(), h = FB.hero(st), max = h.stMax || 100; seat();
    const sts = Object.keys(h.sts || {}).map(x => `<span title="${esc(FB.STATUS[x].name)} ${h.sts[x]} เทิร์น">${C.stIcon(x)}<b>${h.sts[x]}</b></span>`).join('') + (h.guard ? `<span title="ป้องกัน ${h.guard}"><img src="assets/ui/status/guard.webp" alt=""><b>${h.guard}</b></span>` : '');
    set($('blMe'), `<span class="bl-por ally" style="${face(h)}"></span><div class="bl-row"><b>เลือด</b><span>${Math.round(h.shown ?? h.hp)}<small> / ${h.maxHp}</small></span></div><div class="bl-bar hp"><i style="width:${pct(h.shown ?? h.hp, h.maxHp)}%"></i></div><div class="bl-row"><b>แรง</b><span id="blEn">${h.stamina}<small> / ${max}</small></span></div><div class="bl-bar en" id="blEnBar"><u></u><i style="width:${pct(h.stamina, max)}%"></i></div>${sts ? `<div class="bl-sts">${sts}</div>` : ''}${h.lines?.length && h.cls ? `<div class="bl-job" title="${esc(h.trait?.txt || h.cls)}">${h.lines.filter(k => /^[a-z]+$/.test(k)).map(k => `<img src="assets/ui/jobs/medal-${k}.webp" alt="">`).join('')}<b>${esc(h.cls)}</b></div>` : ''}`);   /* v98.1676 · the job worn: its name and one clay medal per line */
    set($('blTeam'), FB.allies(st).map(u => `<button type="button" class="${u.hp > 0 ? '' : 'down'}" title="${esc(u.name)} · ${Math.max(0, Math.round(u.shown ?? u.hp))}/${u.maxHp} · คลิกเพื่อสั่งการทีม"><span class="bl-por ally" style="${face(u)}"></span><span class="bl-bar hp"><i style="width:${pct(u.shown ?? u.hp, u.maxHp)}%"></i></span></button>`).join(''));
    const left = FB.crystals(st); set($('blGems'), Array.from({ length: st.crystalMax }, (_, i) => `<img src="assets/ui/gem-${i < left ? 'on' : 'off'}.webp" alt="">`).join(''));
    $('fbEnd')?.classList.toggle('ready', !left && !$('fbEnd').disabled);
    const goal = $('fbHud'); if (goal && !goal.dataset.open) html.style.setProperty('--bl-goal', Math.round(goal.getBoundingClientRect().bottom / k + 8) + 'px');   /* v98.1643 · the field rules button sits under the goal card, however many lines it has */
  };
  /* what a card would cost, shown on the stamina bar while it is pointed at */
  BL.cost = n => { if (!BL.on) return; const st = C.st(), h = st && C.FB().hero(st), u = $('blEnBar')?.querySelector('u'); if (!u) return; const max = h.stMax || 100, w = Math.min(n || 0, h.stamina); u.style.left = pct(h.stamina - w, max) + '%'; u.style.width = pct(w, max) + '%'; $('blGems')?.classList.toggle('use', n != null) };

  /* ---------- the hand: equal cards lie in one pile, the row is a gentle fan ---------- */
  BL.hand = hand => {
    if (!BL.on) { hand.querySelectorAll('.bl-x').forEach(e => e.remove()); return }
    let n = 0;
    for (const id of ['#fbMove', '#fbCombat']) {
      const seen = new Map();
      for (const b of hand.querySelectorAll(id + ' .fb-card')) { const s = seen.get(b.dataset.id); if (s) { s.n++; b.classList.add('bl-dup') } else seen.set(b.dataset.id, { b, n: 1 }) }
      for (const { b, n } of seen.values()) if (n > 1) { b.classList.add('bl-stk'); b.insertAdjacentHTML('beforeend', `<i class="bl-x">×${n}</i>`) }
      n += seen.size;
      if (id === '#fbCombat') { let i = 0; for (const { b } of seen.values()) b.insertAdjacentHTML('beforeend', `<i class="bl-key">${++i}</i>`) }
    }
    const list = [...hand.querySelectorAll('.fb-card:not(.bl-dup)')], mid = (list.length - 1) / 2;
    list.forEach((b, i) => { const r = (i - mid) * 1.9; b.style.setProperty('--r', r.toFixed(2) + 'deg'); b.style.setProperty('--y', (r * r * .16).toFixed(1) + 'px') });
    html.style.setProperty('--bh', list.length > 9 ? (9 / list.length).toFixed(3) : 1);
  };
  /* number keys follow the piles that are seen */
  BL.nth = (hand, n) => hand.querySelectorAll('#fbCombat .fb-card' + (BL.on ? ':not(.bl-dup)' : ''))[n];

  /* ---------- the full card ---------- */
  const FW = 256, FH = 376;
  /* above the hand card that is pointed at, inside the window */
  BL.above = (el, b) => { const f = b.getBoundingClientRect(), w = FW * k; el.classList.add('bl-full'); const h = el.offsetHeight * (el.currentCSSZoom || 1); const top = Math.max(8, f.top - h - 22 * k); let x = Math.max(10, Math.min(root.innerWidth - w - 10, f.left + f.width / 2 - w / 2));
    /* v98.1670 · an open lesson card (#fbCoach) stays readable and so does the card: the card steps to the nearer free side of the lesson */
    const c = document.getElementById('fbCoach'), r = c && getComputedStyle(c).visibility !== 'hidden' && c.getBoundingClientRect();
    if (r && r.width && x < r.right && x + w > r.left && top < r.bottom && top + h > r.top) { const L = r.left - w - 12, R = r.right + 12, okL = L >= 10, okR = R + w <= root.innerWidth - 10; if (okL || okR) x = okR && (!okL || Math.abs(R - x) <= Math.abs(L - x)) ? R : L }
    el.style.left = x / k + 'px'; el.style.top = top / k + 'px' };
  /* a played card rests beside the hero panel, away from the fighters; the hand sinks until it is thrown */
  BL.rest = el => { el.classList.add('bl-full', 'bl-rest'); el.style.left = '384px'; el.style.top = (root.innerHeight / k - FH - 18) + 'px'; html.classList.add('bl-play') };
  /* it turns over, shows its back, and is thrown face down on the discard pile. Resolves when the pile has it */
  BL.throwAway = (el, pile) => new Promise(done => {
    const f = el.querySelector('.face'), land = () => { el.remove(); html.classList.remove('bl-play'); pile.classList.remove('bl-hit'); void pile.offsetWidth; pile.classList.add('bl-hit'); done() };
    if (!f || reduced()) return land();
    el.classList.remove('play'); el.classList.add('bl-turn'); el.querySelector('.say')?.remove();
    f.insertAdjacentHTML('afterend', '<div class="bl-back"></div>');
    const a = el.getBoundingClientRect(), p = pile.getBoundingClientRect(), sink = 230 * k, dx = (p.left + p.width / 2 - a.left - a.width / 2) / k, dy = (p.top - (html.classList.contains('bl-play') ? sink : 0) + p.height / 2 - a.top - a.height / 2) / k, s = Math.min(.24, p.width / a.width);
    const P = 'perspective(1100px) ', an = el.animate([
      { transform: P + 'translate(0,0) rotateY(0deg) rotateZ(-3deg) scale(1)', offset: 0, easing: 'cubic-bezier(.4,0,.4,1)' },
      { transform: P + 'translate(40px,-44px) rotateY(180deg) rotateZ(0deg) scale(1.04)', offset: .33, easing: 'ease-in-out' },
      { transform: P + 'translate(44px,-46px) rotateY(188deg) rotateZ(0deg) scale(1.04)', offset: .68, easing: 'cubic-bezier(.5,0,.8,.6)' },
      { transform: P + `translate(${dx}px,${dy}px) rotateY(180deg) rotateZ(356deg) scale(${s})`, offset: 1 }], { duration: 1380, fill: 'forwards' });
    root.setTimeout(() => html.classList.remove('bl-play'), 1060);   // the hand rises to meet the card
    an.onfinish = land; an.oncancel = land; root.setTimeout(() => { if (el.isConnected) land() }, 2600);
  });
  BL.clear = () => html.classList.remove('bl-play');
  root.BattleLeather = BL;
})(window);
