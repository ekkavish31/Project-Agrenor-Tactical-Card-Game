/* v98.1680 · slanted ink-and-gold look (user's pick, 26 Dec 2026, after the menus of Persona and Expedition 33): the lead's portrait cuts in bottom left, an upright card row, the pointed card opens whole in its place, a name band at each attack.
   v98.1622 · battle HUD, "book and leather" (user's pick, 23–24 Dec 2026): goal top left · turn order top centre · view / menu top right · team and hero bottom left · hand bottom centre · actions and end turn bottom right · crystals beside the bars.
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
  const SEAT = { blTop: ['fbAuto', 'blView', 'dangerBtn', 'gridBtn', 'fbMenu'], blTurn: ['fbCrSt', 'fbCrDraw', 'fbItemBtn', 'fbUndo', 'fbEnd'] };
  const KEY = { fbAuto: 'A', blView: 'V', dangerBtn: 'T', gridBtn: 'G', fbMenu: 'Esc', fbUndo: 'Z' }, COST = ['fbItemBtn', 'fbCrSt', 'fbCrDraw'];
  const HOME = ['fbEnd', 'fbUndo', 'fbAuto', 'fbCrSt', 'fbCrDraw', 'fbItemBtn', 'dangerBtn', 'gridBtn', 'fbMenu'];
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
    acts.insertAdjacentHTML('beforeend', '<div id="blTop"><button id="blView" type="button" title="เปลี่ยนมุมกล้อง (V)" aria-label="เปลี่ยนมุมกล้อง"></button></div><div id="blTurn"></div>');
    root.BattleHudArt?.skinButton($('blView'), 'view', 'มุมกล้อง');
    $('blView').onclick = () => { const b = [...doc.querySelectorAll('#fieldViews button')], i = b.findIndex(x => x.classList.contains('on')); b[(i + 1) % b.length]?.click() };
    const sh = doc.createElement('div'); sh.id = 'blShade'; doc.body.append(sh); const me = doc.createElement('div'); me.id = 'blMe'; doc.body.append(me); const tm = doc.createElement('div'); tm.id = 'blTeam'; doc.body.append(tm);
    const open = sec => { const h = $('fbHud'); if (h) { if (h.dataset.open === sec) delete h.dataset.open; else h.dataset.open = sec } };
    tm.onclick = e => { if (e.target.closest('button')) open('team') };
    seat();
  }
  function disable() {
    if (!BL.on) return; BL.on = false; html.classList.remove('bl'); const acts = $('fbActions');
    for (const id of HOME) { const e = $(id); if (e) { e.querySelectorAll('.bl-key,.bl-pay').forEach(x => x.remove()); acts.append(e) } }
    BL.bandEnd(); BL.low(); ['blTop', 'blTurn', 'blShade', 'blMe', 'blTeam'].forEach(id => $(id)?.remove()); acts.classList.add('fb-art-controls');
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
    const hp = h.shown ?? h.hp, bar = (cls, name, id, v, m, extra) => `<div class="bl-stat"><span>${name}</span><div class="bl-bar ${cls}" ${id ? `id="${id}Bar"` : ''}>${extra}<i style="width:${pct(v, m)}%"></i></div><b ${id ? `id="${id}"` : ''}>${Math.round(v)}<small>/${m}</small></b></div>`;
    set($('blMe'), `<div class="bl-cut"><i class="c1"></i><i class="c2"></i><i class="c3"><img src="${esc(C.faceFor(h).full.replace('-neutral.', '-angry.'))}" alt=""></i></div><div class="bl-plate">${bar('hp', 'เลือด', '', hp, h.maxHp, '')}${bar('en', 'แรง', 'blEn', h.stamina, max, '<u></u>')}<div id="blGems"></div></div>${sts ? `<div class="bl-sts">${sts}</div>` : ''}${h.lines?.length && h.cls ? `<div class="bl-job" title="${esc([h.trait?.txt || h.cls, ...(h.flow ? h.flow.map((l, i) => [`เติมแรง 1 ขีด: `, `แรงครบ ${FB.pipsOf(h)} ขีด การ์ดโจมตีใบถัดไป: `, `ลูกเล่น: `][i] + FB.FLOW_TH[l][i]) : [])].join('\n'))}">${C.jobMedals(h)}<b>${esc(h.cls)}</b>${h.flow ? `<span class="bl-pips${h.pips >= FB.pipsOf(h) ? ' full' : ''}">${Array.from({ length: FB.pipsOf(h) }, (_, i) => `<i class="${i < h.pips ? 'on' : ''}"></i>`).join('')}</span>` : ''}</div>` : ''}`);   /* v98.1681 · the job worn: its name and one painted medal with its level per line */
    set($('blTeam'), FB.allies(st).map(u => `<button type="button" class="${u.hp > 0 ? '' : 'down'}" title="${esc(u.name)} · ${Math.max(0, Math.round(u.shown ?? u.hp))}/${u.maxHp} · คลิกเพื่อสั่งการทีม"><span class="bl-por ally" style="${face(u)}"></span><span class="bl-bar hp"><i style="width:${pct(u.shown ?? u.hp, u.maxHp)}%"></i></span></button>`).join(''));
    const left = FB.crystals(st); set($('blGems'), Array.from({ length: st.crystalMax }, (_, i) => `<img src="assets/ui/gem-${i < left ? 'on' : 'off'}.webp" alt="">`).join(''));
    $('fbEnd')?.classList.toggle('ready', !left && !$('fbEnd').disabled);
    const goal = $('fbHud'), under = () => { const gh = goal.dataset.open ? 0 : goal.getBoundingClientRect().height; if (gh) html.style.setProperty('--bl-goal', Math.round(gh / k + 26) + 'px') };   /* 0 = the HUD is hidden for a cut-scene: keep the last place */
    if (goal) { under(); if (!goal._size) (goal._size = new ResizeObserver(under)).observe(goal) }   /* v98.1643 · the field rules button sits under the goal card, however many lines it has */
  };
  /* what a card would cost, shown on the stamina bar while it is pointed at */
  BL.cost = n => { if (!BL.on) return; const st = C.st(), h = st && C.FB().hero(st), u = $('blEnBar')?.querySelector('u'); if (!u) return; const max = h.stMax || 100, w = Math.min(n || 0, h.stamina); u.style.left = pct(h.stamina - w, max) + '%'; u.style.width = pct(w, max) + '%'; $('blGems')?.classList.toggle('use', n != null) };

  /* ---------- the hand: equal cards lie in one pile, the row stands upright (user, 26 Dec 2026) ----------
     v98.1680 · measures of the row (px of 1600 × 900): a fight card takes ROW, a walk card WALK, the card that is pointed at WIDE; more piles than fit slide over each other */
  const ROW = 97, WALK = 80, WIDE = 218, FREE = 958;
  BL.hand = hand => {
    if (!BL.on) { hand.querySelectorAll('.bl-x').forEach(e => e.remove()); return }
    const n = {};
    for (const id of ['#fbMove', '#fbCombat']) {
      const seen = new Map();
      for (const b of hand.querySelectorAll(id + ' .fb-card')) { const s = seen.get(b.dataset.id); if (s) { s.n++; b.classList.add('bl-dup') } else seen.set(b.dataset.id, { b, n: 1 }) }
      let i = 0; for (const { b, n } of seen.values()) { if (n > 1) b.insertAdjacentHTML('beforeend', `<i class="bl-x">×${n}</i>`); const key = id === '#fbCombat' ? (i < 9 ? i + 1 : '') : 'QWE'[i] || ''; i++; if (key) b.insertAdjacentHTML('beforeend', `<i class="bl-key">${key}</i>`) }
      n[id] = seen.size;
    }
    const want = n['#fbMove'] * WALK + n['#fbCombat'] * ROW; html.style.setProperty('--hf', Math.min(1, (FREE - 16 - (WIDE - ROW)) / Math.max(1, want)).toFixed(3));
  };
  /* number keys (Q W E for the walk cards) follow the piles that are seen */
  BL.nth = (hand, n, row = '#fbCombat') => hand.querySelectorAll(row + ' .fb-card' + (BL.on ? ':not(.bl-dup)' : ''))[n];

  /* ---------- the full card ---------- */
  const FH = 376, CARD = 206, CARD_H = CARD * 2202 / 1500;
  const tone = el => { const f = el.querySelector('.cface'), c = f && root.getComputedStyle(f); return c ? `--d:${c.getPropertyValue('--d') || '#2a1d13'};--m:${c.getPropertyValue('--m') || '#7a5a36'}` : '' };
  /* the card that is pointed at opens to its full size in its own place in the row; the cards after it move aside, those before it stay, so the pointer never loses it.
     info = { hit: the forecast of the blow, why: the reason it can't be played } → a slanted label beside it: number, target, multipliers as symbols */
  BL.above = (el, b, info = {}) => {
    BL.low(); b.classList.add('bl-on'); el.classList.add('bl-full', 'bl-big'); const r = b.getBoundingClientRect(), x = r.left / k + 2; el.style.cssText += ';' + tone(el);
    el.style.left = x + 'px'; el.style.top = (r.bottom / k - CARD_H) + 'px';
    const key = b.querySelector('.bl-key'); if (key) el.append(key.cloneNode(true));
    /* v98.1692 · beside the card, above the row: the words of the card at a size that can be read (the ones printed on it are 7–10 px at 1600 × 900), and over them the label of the blow */
    const side = doc.createElement('div'), words = el.querySelector('.cf-text > div')?.innerHTML || ''; side.className = 'bl-side' + (x < 850 ? ' right' : ''); el.append(side);
    if (words) side.innerHTML = `<div class="bl-words"><b>${esc(el.querySelector('.cf-name')?.textContent || '')}</b>${words}</div>`;
    const say = el.querySelector('.say'), h = info.hit; if (!say) return; say.className = 'say bl-say' + (x < 850 ? ' right' : ''); side.prepend(say);
    const sym = (h?.notes || []).map(t => { const s = root.BattleText?.sym?.(t); return s ? `<span class="bl-sym ${s.down ? 'down' : ''}" title="${esc(t)}"><img class="${s.seal ? 'seal' : ''}" src="${s.pic}" alt="">${esc(s.txt)}</span>` : '' }).join('');
    say.innerHTML = info.why ? `<span class="why">${esc(info.why)}</span>` : h ? `<b>−${h.total}</b><span><em>${h.kill ? '<img src="assets/cards/paper/sym/skull.webp" class="seal" alt="ล้ม" title="ล้ม">' : ''}${esc(h.target.name)}</em>${sym ? `<span class="bl-syms">${sym}</span>` : ''}</span>` : '';
  };
  BL.low = () => doc.querySelectorAll('#fbHand .bl-on').forEach(e => e.classList.remove('bl-on'));
  /* a card that is no attack rests at the left of the screen, above the hero panel; the fight and the hand go on meanwhile (v98.1720). Two cards played together stand side by side: at = 0, 1 */
  BL.rest = (el, at = 0) => { if (!at) BL.hurry(); el._shownAt = root.performance.now() + (reduced() ? 0 : 350);   /* the flight from the hand takes 350 ms */
    el.classList.add('bl-full', 'bl-rest'); el.style.left = 34 + at * 272 + 'px'; el.style.top = Math.max(150, root.innerHeight / k - FH - 236) + 'px' };

  /* ---------- the name band of an attack ---------- */
  let band = null, bandT = 0;
  BL.banded = () => !!band;
  BL.band = (el, from, name, face) => {
    BL.hurry(); BL.bandEnd(); el._shownAt = root.performance.now(); el.classList.remove('play'); el.classList.add('bl-full', 'bl-bandcard'); el.querySelector('.say')?.remove(); el.style.cssText = tone(el);
    band = doc.createElement('div'); band.className = 'bl-band'; band.style.cssText = tone(el);
    band.innerHTML = `<div class="bw"><i class="b0"></i><i class="b1"></i><i class="b2"><img src="${esc(face.replace('-neutral.', '-angry.'))}" alt=""></i></div><div class="nm">${esc(name)}</div>`;
    band._card = el; el.before(band); html.classList.add('bl-strike');
    if (!reduced()) { const a = el.getBoundingClientRect(), w = el.offsetWidth * k, dx = (from.left + from.width / 2 - a.left - a.width / 2) / k, dy = (from.top + from.height / 2 - a.top - a.height / 2) / k;
      el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${(from.width / w).toFixed(3)})` }, { transform: `translate(${dx / 2}px,${dy / 2 - 70}px) rotate(5deg) scale(1)`, offset: .5 }, { transform: 'rotate(8deg)' }], { duration: 270, easing: 'cubic-bezier(.3,.1,.3,1)' }) }
    bandT = root.setTimeout(() => BL.bandEnd(), 12000);   /* never left on the screen */
  };
  /* v98.1720 · the blow never waits for the band: it lies along the bottom edge, off the fighters, leaves once its name can be read (0.85 s) and clears itself away */
  BL.bandOut = (speed = 1) => {
    if (!band || band._out) return; const b = band; b._out = true;
    root.setTimeout(() => { for (const e of [b, b._card]) e.classList.add('out'); root.setTimeout(() => BL.bandEnd($('fbDiscard'), b._card), reduced() ? 0 : 230) }, Math.max(0, b._card._shownAt + 850 / speed - root.performance.now()));
  };
  BL.bandEnd = (pile, only) => {
    if (only && band?._card !== only) return;   /* a newer attack has its own band */
    root.clearTimeout(bandT); if (band) { band._card.remove(); band.remove(); band = null } html.classList.remove('bl-strike');
    if (pile) { pile.classList.remove('bl-hit'); void pile.offsetWidth; pile.classList.add('bl-hit') }
  };
  /* v98.1710 · a played card keeps its face up until it can be read (user 27 Dec 2026: it turned over too fast, a move card after 0.3 s): 1.6–2.6 s by the length of its words,
     counted from the moment it stands still, so time spent on the action counts too. Battle speed shortens it; a press or a key while it waits turns it at once. */
  BL.readMs = el => Math.min(2600, Math.max(1600, 1100 + 16 * (el.querySelector('.cf-text > div')?.textContent.trim().length || 0)));
  const reading = new Set();
  BL.hurry = () => { for (const end of [...reading]) end() };   /* the next card is played: the one still shown makes room */
  BL.read = (el, speed = 1) => new Promise(done => {
    const left = (el._shownAt || 0) + BL.readMs(el) / speed - root.performance.now(); if (left <= 0) return done();
    const end = e => { if (e?.repeat) return; reading.delete(end); root.clearTimeout(t); for (const k of ['pointerdown', 'keydown']) root.removeEventListener(k, end, true); done() }, t = root.setTimeout(() => end(), left); reading.add(end);
    for (const k of ['pointerdown', 'keydown']) root.addEventListener(k, end, true);
  });
  /* it turns over, shows its back, and is thrown face down on the discard pile. Resolves when the pile has it */
  BL.throwAway = async (el, pile, speed) => { await BL.read(el, speed); if (el.isConnected) await turnOver(el, pile) };
  const turnOver = (el, pile) => new Promise(done => {
    const f = el.querySelector('.face'), land = () => { el.remove(); pile.classList.remove('bl-hit'); void pile.offsetWidth; pile.classList.add('bl-hit'); done() };
    if (!f || reduced()) return land();
    el.classList.remove('play'); el.classList.add('bl-turn'); el.querySelector('.say')?.remove();
    f.insertAdjacentHTML('afterend', '<div class="bl-back"></div>');
    const a = el.getBoundingClientRect(), p = pile.getBoundingClientRect(), dx = (p.left + p.width / 2 - a.left - a.width / 2) / k, dy = (p.top + p.height / 2 - a.top - a.height / 2) / k, s = Math.min(.24, p.width / a.width);
    const P = 'perspective(1100px) ', an = el.animate([
      { transform: P + 'translate(0,0) rotateY(0deg) rotateZ(-3deg) scale(1)', offset: 0, easing: 'cubic-bezier(.4,0,.4,1)' },
      { transform: P + 'translate(40px,-44px) rotateY(180deg) rotateZ(0deg) scale(1.04)', offset: .33, easing: 'ease-in-out' },
      { transform: P + 'translate(44px,-46px) rotateY(188deg) rotateZ(0deg) scale(1.04)', offset: .68, easing: 'cubic-bezier(.5,0,.8,.6)' },
      { transform: P + `translate(${dx}px,${dy}px) rotateY(180deg) rotateZ(356deg) scale(${s})`, offset: 1 }], { duration: 1380, fill: 'forwards' });
    an.onfinish = land; an.oncancel = land; root.setTimeout(() => { if (el.isConnected) land() }, 2600);
  });
  BL.clear = () => BL.bandEnd();
  root.BattleLeather = BL;
})(window);
