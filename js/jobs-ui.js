/* v98.1416 · หน้าอาชีพแบบ VA (TODO §60 U2) — ภาพตัวอย่าง docs/mockups/ui-character-job-codex.html
   JobsUI.open() · การ์ดอาชีพปัจจุบัน + รายการอาชีพ + รายละเอียด · "เลือกก่อนแล้วกดปุ่ม" เปลี่ยนอาชีพ · กฎ: js/progression.js (JOBS · setJob · addMix · jobTier)
   v98.1675 · สายหลัก + ผสมได้อีก 2 สาย · บอกว่าอยู่ทางไหน (Expert สายเดียว · ผสม 2 · ผสม 3) และขั้น Basic / Advance / Expert ของแต่ละสาย
   อาชีพเก็บเฉพาะตัวเอก (Progression.jobsOf) เพื่อนร่วมทีมยังไม่มีอาชีพ · คลาส CSS ขึ้นต้น ju- กันชนกับ CSS ของเกม · DOM/CSS ล้วน */
(function () {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MODN = { power: 'การ์ดอาวุธ', spell: 'การ์ดธาตุ', armor: 'เกราะ', hp: 'HP', crit: 'คริติคอล' };
  const ORDER = ['warrior', 'ranger', 'mage', 'cleric', 'rogue', 'guardian', 'adventurer'];
  let sel = null;
  const G = () => { try { return typeof s !== 'undefined' ? s : window.WorldState?.game?.() } catch (e) { return window.WorldState?.game?.() } };
  function modChips(m) {
    const e = Object.entries(m || {}); if (!e.length) return '<span class="ju-muted">ไม่มี</span>';
    return e.map(([k, v]) => `<span class="ju-chip ${v > 0 ? 'up' : 'dn'}">${MODN[k] || k} <b>${v > 0 ? '+' : '−'}${k === 'crit' ? Math.round(Math.abs(v) * 100) + '%' : Math.abs(v)}</b></span>`).join('') }
  function css() {
    if (document.getElementById('jobsCss')) return; const e = document.createElement('style'); e.id = 'jobsCss';
    e.textContent = `#jobsUI{position:fixed;inset:0;z-index:2050;display:grid;place-items:center;background:#05080dcc;backdrop-filter:blur(3px);font:15px/1.5 AgThai,VillageThai,"Noto Sans Thai",system-ui,sans-serif;color:#493019}
#jobsUI *{box-sizing:border-box}
#jobsUI .ju-pn{position:relative;width:min(1000px,calc(100vw - 16px));max-height:calc(100dvh - 12px);overflow:auto;padding:12px 14px 10px;border:34px solid transparent;border-image:url(assets/ui/va-frame.webp) 128 fill/34px/0 stretch;filter:drop-shadow(0 14px 26px #000a)}
#jobsUI .ju-rib{display:flex;justify-content:center;margin:-6px 0 8px}#jobsUI .ju-rib b{min-width:240px;text-align:center;padding:9px 46px 12px;background:url(assets/ui/va-ribbon.webp) center/100% 100% no-repeat;color:#fff3d6;font-size:21px;text-shadow:0 2px 2px #4a1208}
#jobsUI .ju-x:hover{transform:scale(1.12)}
#jobsUI .ju-x{position:absolute;right:0;top:-6px;width:40px;height:40px;min-height:0;padding:0;margin:0;border:0;border-radius:0;font-size:0;color:transparent;background:url(assets/ui/close-x.webp) center/contain no-repeat;box-shadow:none;cursor:pointer;filter:drop-shadow(0 1px 2px #0008);transition:transform .12s}
#jobsUI .ju-pn{width:min(1180px,calc(100vw - 16px))}
#jobsUI .ju-body{display:grid;grid-template-columns:minmax(0,1.06fr) minmax(0,1fr);gap:14px}
#jobsUI .ju-left{display:flex;flex-direction:column;gap:8px;min-width:0}
#jobsUI .ju-stage{position:relative;aspect-ratio:1240/1060;border-radius:12px;overflow:hidden;border:3px solid #7a5526;box-shadow:inset 0 0 0 2px #e3bd6a,inset 0 0 60px #120a18cc,0 3px 10px #0005;background:radial-gradient(75% 60% at 50% 46%,#7f8fb0 0,#4c5a80 45%,#241f3c 100%)}
#jobsUI .ju-stage>img.bg{position:absolute;inset:0;width:100%;height:100%}
#jobsUI .ju-stage svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
#jobsUI .ju-stage svg path{fill:none;stroke-linecap:round}#jobsUI .ju-stage svg .g{stroke:#ffcf5a;stroke-width:16;opacity:.45;filter:blur(7px);animation:juGlow 2.4s ease-in-out infinite alternate}#jobsUI .ju-stage svg .l{stroke:#fff3c0;stroke-width:4.5}
@keyframes juGlow{from{opacity:.3}to{opacity:.65}}@keyframes juBob{from{transform:none}to{transform:translateY(-2.5%)}}
#jobsUI .ju-line{position:absolute;padding:0;margin:0;min-height:0;border:0;border-radius:0;background:none!important;box-shadow:none!important;cursor:pointer;transform:none}#jobsUI .ju-line img{display:block;width:100%;transition:filter .15s}
#jobsUI .ju-line:hover img{filter:brightness(1.18) drop-shadow(0 0 6px #ffe9a0)}#jobsUI .ju-line.off img{filter:brightness(.72) saturate(.75)}#jobsUI .ju-line.lock img{filter:grayscale(1) brightness(.5)}
#jobsUI .ju-line.worn img{filter:drop-shadow(0 0 7px #ffdf7a) drop-shadow(0 0 16px #ffb93a99);animation:juBob 1.6s ease-in-out infinite alternate}#jobsUI .ju-line.sel img{filter:brightness(1.1) drop-shadow(0 0 2px #fff) drop-shadow(0 0 6px #fff)}
#jobsUI .ju-line:focus-visible{outline:2px solid #ffe9a0;outline-offset:2px}
#jobsUI .ju-tag{position:absolute;transform:translate(-50%,0);padding:1px 9px 2px;border-radius:999px;background:#2a1c10e6;border:1px solid #d9a441;color:#fff3d6;font-size:12.5px;line-height:1.35;white-space:nowrap;pointer-events:none;text-shadow:0 1px 1px #000}#jobsUI .ju-tag.worn{background:linear-gradient(#a8331f,#7a1f12);border-color:#ffe29a}#jobsUI .ju-tag.lock{opacity:.7}#jobsUI .ju-tag b{color:#ffe29a}
#jobsUI .ju-hero{position:absolute;height:55%;transform:translate(-50%,-81.7%);pointer-events:none;filter:drop-shadow(0 5px 3px #0007)}
#jobsUI .ju-name{position:absolute;left:50%;top:2.5%;transform:translateX(-50%);text-align:center;white-space:nowrap;z-index:2}#jobsUI .ju-name b{display:block;min-width:270px;padding:8px 52px 13px;background:url(assets/ui/va-ribbon.webp) center/100% 100% no-repeat;color:#fff3d6;font-size:24px;line-height:1.35;text-shadow:0 2px 2px #4a1208}#jobsUI .ju-name small{display:inline-block;margin-top:2px;padding:0 12px 1px;border-radius:999px;background:#1c1424d9;color:#ffe9b8;font-size:12.5px}
#jobsUI .ju-path{position:absolute;left:0;right:0;bottom:2%;display:flex;justify-content:center;gap:6px}#jobsUI .ju-path span{padding:2px 12px 3px;border-radius:999px;background:#1c1424cc;border:1px solid #8b6a3a;color:#cdbb96;font-size:12.5px}#jobsUI .ju-path span.on{background:linear-gradient(#ffe9aa,#dfae4c);border-color:#fff0c0;color:#3e2408;font-weight:700}
#jobsUI .ju-card{border:1px solid #a5804b88;border-radius:8px;background:#fff5d588;padding:9px 12px}#jobsUI .ju-card h4{margin:0 0 4px;font-size:14px;color:#6a4620}
#jobsUI .ju-row{display:flex;gap:10px;align-items:center}#jobsUI .ju-grow{flex:1;min-width:0}
#jobsUI .ju-medal{flex:none;width:66px;height:66px;filter:drop-shadow(0 2px 3px #0006)}#jobsUI .ju-medal.s{width:38px;height:38px;margin:0 -3px}#jobsUI .ju-medal.off{filter:grayscale(1) brightness(.8)}
#jobsUI .ju-bar{height:9px;border-radius:5px;background:#5a3c1a33;border:1px solid #8b6a3a77;overflow:hidden}#jobsUI .ju-bar i{display:block;height:100%;background:var(--c,#d49a30)}
#jobsUI .ju-muted{color:#765a36;font-size:13px;line-height:1.4}
#jobsUI .ju-chip{display:inline-flex;gap:6px;align-items:baseline;margin:2px 4px 2px 0;padding:2px 9px;border-radius:999px;border:1px solid #ad874d;background:linear-gradient(#fff3d6,#ead5aa);font-size:13px}#jobsUI .ju-chip b{color:#3e2913;font-size:14.5px}#jobsUI .ju-chip.up b{color:#2f6a22}#jobsUI .ju-chip.dn b{color:#9b3a1c}
#jobsUI .ju-cc{display:flex;gap:10px;padding:6px;border:1px solid #ad874d;border-radius:8px;background:#fff5d5aa}#jobsUI .ju-cc.off{opacity:.55}#jobsUI .ju-cc.off img{filter:grayscale(1)}
#jobsUI .ju-cc img{flex:none;width:50px;height:50px;object-fit:cover;border-radius:6px;border:2px solid #6b4a1e}#jobsUI .ju-cc h5{margin:0;font-size:14.5px}#jobsUI .ju-cc p{margin:1px 0 0;font-size:12.5px;line-height:1.35;color:#765a36}
#jobsUI .ju-own{display:grid;grid-template-columns:1fr 1fr;gap:8px}#jobsUI .ju-own .ju-cc{border:2px solid #b8832c;background:linear-gradient(#fff6dc,#ffe9b4)}#jobsUI .ju-trait{flex:none;display:grid;place-items:center;width:50px;height:50px;border-radius:50%;border:2px solid #6b4a1e;background:radial-gradient(#fff3c0,#d49a30);font-size:24px;color:#5a2c0c}
#jobsUI .ju-tiers{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:4px}#jobsUI .ju-tiers>div{padding:5px 8px;border:1px solid #ad874d88;border-radius:7px;font-size:13px;line-height:1.35;opacity:.62}#jobsUI .ju-tiers>div.on{opacity:1;background:#fff5d5cc;border-color:#8a5222;box-shadow:0 0 0 1px #8a5222}#jobsUI .ju-tiers small{display:block;color:#765a36;font-size:11.5px}#jobsUI .ju-tiers b{display:block}
#jobsUI .ju-cards{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#jobsUI .ju-will{margin-top:8px;padding:6px 10px;border:1px dashed #b8832c;border-radius:8px;background:#fff0c4aa;font-size:13.5px;line-height:1.4}
#jobsUI .ju-foot{display:flex;gap:8px;justify-content:flex-end;margin-top:8px;align-items:center;flex-wrap:wrap}
#jobsUI .ju-tabs{display:flex;gap:6px;margin-bottom:8px}#jobsUI .ju-tabs button{flex:1;padding:5px 8px;border:1px solid #ad874d;border-radius:8px;background:linear-gradient(#fff3d6dd,#ead5aaa6);font:inherit;font-size:14px;color:inherit;cursor:pointer}#jobsUI .ju-tabs button.on{background:linear-gradient(#ffe9aa,#e7c47c);box-shadow:inset 0 -3px #8a5222;font-weight:700}
#jobsUI .ju-book{max-height:min(520px,calc(100dvh - 230px));overflow:auto;padding-right:4px;display:grid;gap:5px}#jobsUI .ju-book h4{margin:6px 0 0;font-size:14px;color:#6a4620}
#jobsUI .ju-mix{display:flex;gap:9px;align-items:center;padding:5px 8px;border:1px solid #ad874d88;border-radius:8px;background:#fff5d588}#jobsUI .ju-mix.on{background:linear-gradient(#ffe9aa,#e7c47c);border-color:#8a5222}#jobsUI .ju-mix .ms{flex:none;width:104px;display:flex;gap:0;justify-content:center}#jobsUI .ju-mix img.c{flex:none;width:40px;height:40px;border-radius:6px;object-fit:cover;border:2px solid #6b4a1e}#jobsUI .ju-mix p{margin:0;font-size:12.5px;line-height:1.35;color:#765a36}#jobsUI .ju-mix b{font-size:15px}
#jobsUI .ju-btn{border:8px solid transparent;border-image:url(assets/ui/battle-btn.webp) 14 fill/8px stretch;background:none;color:#fff3d6;font:700 15px/1.3 inherit;padding:6px 16px;cursor:pointer;text-shadow:0 1px 2px #000a}
#jobsUI .ju-btn.hot{border-image-source:url(assets/ui/battle-btn-hot.webp);color:#3a2408;text-shadow:0 1px #fff7}#jobsUI .ju-btn:disabled{opacity:.5;cursor:default}
@media(prefers-reduced-motion:reduce){#jobsUI *{animation:none!important}}
@media(max-width:820px){#jobsUI .ju-body{grid-template-columns:1fr}#jobsUI .ju-pn{border-width:24px;border-image-width:24px}}`;
    document.head.append(e);
  }
  /* the card's picture, or the code-drawn stand-in while it has none (js/code-card-art.js) */
  const art = k => { const A = window.ASSET_MANIFEST?.assets?.find(a => a.id === 'tactic-card-' + k); return `<img src="${esc(A?.file || 'assets/cards/tactic-' + k + '.webp')}" alt="" onerror="this.style.visibility='hidden'">` };
  /* v98.1676 · the stage: an R20 clay diorama (tools/jobs/stage.html → assets/ui/jobs). One prop per line: [left, top, width, plinth x, plinth y] in % of the stage picture; the back ones are drawn first, the hero stands between */
  const PROP = { warrior: [27.58, 17.64, 15.56, 35.63, 39.01], ranger: [58.79, 16.23, 16.61, 64.37, 39.01], guardian: [9.84, 29.72, 15, 18.41, 53.62], rogue: [74.92, 30.57, 13.95, 81.59, 53.62], mage: [22.1, 45.47, 19.68, 32.46, 71.44], cleric: [59.35, 45.19, 17.58, 67.54, 71.44] };
  const FRONT = ['mage', 'cleric'], medal = (id, c = '') => `<img class="ju-medal ${c}" src="assets/ui/jobs/medal-${id}.webp" alt="">`;
  let book = false;
  /* v98.1677 · the lead in the battle-ready stance with the weapon in hand now: the battle's own pictures and grips (js/hero-stances.js · js/weapon-anchors.js, loaded when the page opens).
     The canvas is wider and taller than the 384 frame so a spear or a raised sword is not cut; the feet are at (320, 523) of 640 × 640. */
  const HERO_W = 640, HERO_H = 640, FRAME = 384, HX = (HERO_W - FRAME) / 2, HY = 160, V_ = 'v98.1681', PIC = {};
  const need = src => { const i = PIC[src] ||= Object.assign(new Image(), { src }); return i.complete ? i : null };
  const kit = () => ['js/weapon-anchors.js', 'js/hero-stances.js'].forEach((src, n) => { if (window[['WeaponAnchors', 'HeroStances'][n]] || document.querySelector(`script[src^="${src}"]`)) return; document.head.append(Object.assign(document.createElement('script'), { src: src + '?v=' + V_, async: false })) });
  function paintHero(cv, P, g, tries = 0) {
    if (!cv?.isConnected) return; const again = () => { if (tries < 80) setTimeout(() => paintHero(cv, P, g, tries + 1), 100) }, HS = window.HeroStances, WA = window.WeaponAnchors; if (!HS || !WA) return again();
    const b = P.battleHero(g, P.recipes), look = window.HeroVariant?.get?.() === 'female' ? 'female' : 'male', wk = b.weapon || 'knife', st = HS.pick(look, wk, 'SW'); if (!st) return again();
    let def = null, wi = null;
    if (st.anchor) { const A = typeof TACTICS_SPRITES !== 'undefined' ? TACTICS_SPRITES : null; def = b.weaponArt === 'oldKnife' && WA.defFor('oldKnife', A) || WA.defFor(wk, A); if (!def) return;
      const own = b.weaponArt && b.weaponArt !== 'oldKnife' ? need('assets/tactics/' + b.weaponArt + '.webp') : false; if (own === null) return again(); if (own && own.naturalWidth) def = { ...def, src: 'assets/tactics/' + b.weaponArt + '.webp' };
      wi = need(def.src); if (!wi) return again(); if (!wi.naturalWidth) wi = null }
    const c = cv.getContext('2d'), k = cv.width / HERO_W, S = FRAME * k, x = HX * k, y = HY * k, flat = (i, dx = 0, dy = 0) => { c.save(); if (st.flip) { c.translate(2 * x + S, 0); c.scale(-1, 1) } c.drawImage(i, x + dx * S, y + dy * S, S, S); c.restore() };
    c.clearRect(0, 0, cv.width, cv.height); if (wi) HS.drawUnder(c, st, wi, def, S, x, y); flat(st.body); if (wi) HS.drawOver(c, st, wi, def, S, x, y); if (st.held) flat(st.held, ...(st.heldOffset || [0, 0])); cv.dataset.ready = wk;
  }
  function stageHtml(P, g, L) {
    const lv = id => P.jobLevel(g, id), m = P.mixOf(L);
    const prop = id => { const [x, y, w] = PROP[id], why = P.jobWhy(g, id); return `<button class="ju-line ${why ? 'lock' : L.includes(id) ? 'worn' : 'off'} ${id === sel ? 'sel' : ''}" data-sel="${id}" style="left:${x}%;top:${y}%;width:${w}%" aria-label="${esc(P.JOBS[id].name)}" title="${esc(P.JOBS[id].name + (why ? ' · ' + why : ' · Lv.' + lv(id)))}"><img src="assets/ui/jobs/line-${id}.webp" alt=""></button>` };
    const tag = id => { const [, , , x, y] = PROP[id], why = P.jobWhy(g, id); return `<span class="ju-tag ${why ? 'lock' : L.includes(id) ? 'worn' : ''}" style="left:${x}%;top:${y + 1.8}%">${why ? '🔒 ' : ''}${esc(P.JOBS[id].name)}${why ? '' : ' <b>Lv.' + lv(id) + '</b>'}</span>` };
    const px = id => [PROP[id][3] * 12.4, PROP[id][4] * 10.6], all = Object.keys(PROP);
    const to = L.length === 1 ? [[px(L[0]), [620, 566]]] : L.length === 2 ? [[px(L[0]), px(L[1])]] : L.length === 3 ? [[px(L[0]), px(L[1])], [px(L[1]), px(L[2])], [px(L[2]), px(L[0])]] : [];
    const d = to.map(([a, b]) => `M${a.map(Math.round)}L${b.map(Math.round)}`).join('');
    return `<div class="ju-stage"><img class="bg" src="assets/ui/jobs/stage.webp" alt="">${d ? `<svg viewBox="0 0 1240 1060"><path class="g" d="${d}"/><path class="l" d="${d}"/></svg>` : ''}${all.filter(k => !FRONT.includes(k)).map(k => prop(k)).join('')}${['warrior', 'ranger'].map(tag).join('')}
      <canvas class="ju-hero" width="${HERO_W * 2}" height="${HERO_H * 2}" style="left:50%;top:53.4%"></canvas>${FRONT.map(prop).join('')}${['guardian', 'rogue', ...FRONT].map(tag).join('')}
      <div class="ju-name"><b>${esc(P.className(g))}</b><small>${m ? esc(L.map(k => P.JOBS[k].name).join(' + ')) : L.length ? 'สาย' + esc(P.JOBS[L[0]].name) + ' · ' + P.TIER_TH[P.tierOf(lv(L[0]))] : 'ยังไม่เลือกสาย'}</small></div>
      <div class="ju-path">${['สายเดียว → Expert', 'ผสม 2 สาย', 'ผสม 3 สาย'].map((x, n) => `<span class="${L.length === n + 1 ? 'on' : ''}">${x}</span>`).join('')}</div></div>`;
  }
  /* the worn job's own card and trait: a mix has its signature, a line alone has its passive (and the once-per-fight card at Expert) */
  function ownHtml(P, g, L, D) {
    const m = P.mixOf(L); if (!L.length) return '<div class="ju-card ju-muted">เลือกแท่นของสายที่อยากเป็น แล้วกดเปลี่ยนสายทางขวา</div>';
    const J = P.JOBS[L[0]], T = P.jobTier(g), ex = !m && T === 2, id = m ? m.id : J.cards[3];
    return `<div class="ju-own"><div class="ju-cc ${m || ex ? '' : 'off'}">${art(id)}<div><h5>${esc(D[id]?.name || id)}</h5><p>${m ? 'การ์ดประจำอาชีพ · ' + esc(cardText(id)) : ex ? 'ท่าไม้ตาย · ' + esc(cardText(id)) : '🔒 ท่าไม้ตาย · ถึง Expert Lv.' + P.JOB_EXPERT}</p></div></div>
      <div class="ju-cc"><span class="ju-trait">✦</span><div><h5>พาสซีฟ</h5><p>${esc(m ? P.traitText(m) : J.tierText[T])}</p></div></div></div>
      <div class="ju-muted">${m ? 'การ์ดประจำอาชีพเข้ามือให้เองต้นการต่อสู้ · สลับการ์ดคนละสายคืนแรง ' + (L.length === 2 ? 3 : 5) : 'สายเดียวแรงที่สุดเมื่อถึง Expert · ผสมสายเพื่อได้อาชีพใหม่'} · เปลี่ยนได้ฟรีนอกการต่อสู้</div>`;
  }
  const cardText = id => (window.CardLore?.get?.('a-' + id)?.use || '');
  /* every mix by name; a mix whose lines are not ready yet is shown too, so the player can plan */
  function bookHtml(P, g, L, D) {
    const now = P.mixOf(L)?.id, row = ([id, m]) => `<div class="ju-mix ${id === now ? 'on' : ''}"><span class="ms">${m.lines.map(k => medal(k, 's' + (P.jobLevel(g, k) >= P.JOB_ADV && !P.jobWhy(g, k) ? '' : ' off'))).join('')}</span>${art(id).replace('<img ', '<img class="c" ')}<div class="ju-grow"><b>${esc(m.name)}</b><p>${esc(D[id]?.name || '')} · ${esc(cardText(id))}</p><p>✦ ${esc(P.traitText(m))}</p></div></div>`;
    const all = Object.entries(P.MIX);
    return `<div class="ju-book"><h4>สายเดียว</h4>${Object.entries(P.JOBS).filter(([, J]) => J.titles).map(([id, J]) => `<div class="ju-mix ${L.length === 1 && L[0] === id ? 'on' : ''}"><span class="ms">${medal(id, 's')}</span><div class="ju-grow"><b>${J.titles.map(esc).join(' → ')}</b><p>Lv.1 → Lv.${P.JOB_ADV} → Lv.${P.JOB_EXPERT}</p></div></div>`).join('')}<h4>ผสม 2 สาย</h4>${all.filter(x => x[1].lines.length === 2).map(row).join('')}<h4>ผสม 3 สาย</h4>${all.filter(x => x[1].lines.length === 3).map(row).join('')}</div>`;
  }
  function draw(pick) {
    const P = window.Progression, g = G(); if (!P || !g) return; css(); const top0 = document.querySelector('#jobsUI .ju-book')?.scrollTop || 0; document.getElementById('jobsUI')?.remove();
    const TD = window.TacticsDecks, D = TD?.COMBAT || {}, L = P.jobLines(g), T = P.jobTier(g), c = P.jobsOf(g), cur = c.job, lv = id => P.jobLevel(g, id), jpOf = id => c.jobs[id]?.jp || 0;
    if (!sel || !P.JOBS[sel] || pick === true) sel = cur; if (typeof pick === 'string' && P.JOBS[pick]) sel = pick; if (sel === 'adventurer') sel = 'warrior';
    const d = document.createElement('div'); d.id = 'jobsUI';
    const J = P.JOBS[sel], why = P.jobWhy(g, sel), isCur = sel === cur, mixed = L.includes(sel) && !isCur, mw = P.mixWhy(g, sel), tNow = L.includes(sel) ? T : P.tierOf(lv(sel)), max = lv(sel) >= P.JOB_MAX, need = P.jobNeed(lv(sel));
    const cards = J.cards.map((k, n) => { const need = P.CARD_LV[n], ok = lv(sel) >= need, worn = ok ? TD?.jobWhy?.(L, T, k) : '';
      return `<div class="ju-cc ${ok ? '' : 'off'}" title="${esc(cardText(k))}">${art(k)}<div><h5>${esc(D[k]?.name || k)}</h5><p>${ok ? '✓ ปลดแล้ว' : '🔒'} · Lv.${need}${n === 3 ? ' · ท่าไม้ตาย' : ''}${worn ? '<br>' + esc(worn) : ''}</p></div></div>` }).join('');
    const will = !why && !L.includes(sel) && L.length && L.length < P.MIX_MAX ? P.mixOf([...L, sel]) : null;
    const detail = `<div class="ju-row">${medal(sel)}<div class="ju-grow"><b style="font-size:20px">${esc(J.name)}</b> <span class="ju-chip"><b>Lv.${lv(sel)}</b>/${P.JOB_MAX}</span><div class="ju-muted">${esc(J.desc)}${J.need && why ? ' · เปิดเมื่อ' + esc(P.JOBS[J.need[0]].name) + ' Lv.' + J.need[1] : ''}</div></div><div style="text-align:right"><div class="ju-muted">ค่าเมื่อเป็นสายหลัก</div>${modChips(J.mods)}</div></div>
      <div class="ju-bar" style="margin-top:6px;--c:${J.col}"><i style="width:${max ? 100 : Math.min(100, jpOf(sel) / need * 100)}%"></i></div><div class="ju-muted" style="font-size:12px">${max ? 'เลเวลสูงสุด' : 'แต้มอาชีพ ' + jpOf(sel) + ' / ' + need + ' · แต้มเข้าสายหลักเมื่อชนะ'}</div>
      <h4 style="margin:6px 0 0">ขั้นของสาย</h4><div class="ju-tiers">${J.tierText.map((x, n) => `<div class="${n === tNow ? 'on' : ''}"><small>${P.TIER_TH[n]} · Lv.${[1, P.JOB_ADV, P.JOB_EXPERT][n]}</small><b>${esc(J.titles[n])}</b>${esc(x)}</div>`).join('')}</div>
      <h4 style="margin:8px 0 4px">การ์ดที่สอน</h4><div class="ju-cards">${cards}</div>
      ${will ? `<div class="ju-will">ผสมกับ${esc(L.map(k => P.JOBS[k].name).join(' + '))} แล้วเป็น <b>${esc(will.name)}</b> · ${esc(will.desc)}${mw ? '<br><span class="ju-muted">' + esc(mw) + '</span>' : ''}</div>` : ''}
      <div class="ju-foot">${cur === 'adventurer' ? '' : `<button class="ju-btn" data-go="adventurer">วางสายทั้งหมด</button>`}${isCur || why || cur === 'adventurer' ? '' : mixed ? `<button class="ju-btn" data-drop="${sel}">ถอดออกจากการผสม</button>` : `<button class="ju-btn" data-mix="${sel}" ${mw ? 'disabled title="' + esc(mw) + '"' : ''}>ผสมสายนี้</button>`}<button class="ju-btn hot" data-go="${sel}" ${isCur || why ? 'disabled' : ''}>${isCur ? '✓ สายหลัก' : why ? '🔒 ' + esc(why) : mixed ? 'ตั้งเป็นสายหลัก' : 'เปลี่ยนเป็น' + esc(J.name)}</button></div>`;
    d.innerHTML = `<div class="ju-pn" role="dialog" aria-label="อาชีพ"><button class="ju-x" data-x="1" title="ปิด (Esc)">✕</button><div class="ju-rib"><b>อาชีพ</b></div>
      <div class="ju-body"><div class="ju-left">${stageHtml(P, g, L)}${ownHtml(P, g, L, D)}</div><div class="ju-card"><div class="ju-tabs"><button data-book="0" class="${book ? '' : 'on'}">สายที่เลือก</button><button data-book="1" class="${book ? 'on' : ''}">ทำเนียบอาชีพ</button></div>${book ? bookHtml(P, g, L, D) : detail}</div></div></div>`;
    document.body.append(d); kit(); paintHero(d.querySelector('.ju-hero'), P, g); { const b = d.querySelector('.ju-book'); if (b) b.scrollTop = top0 }
    const close = () => { removeEventListener('keydown', key, true); d.remove() }, key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() } };
    addEventListener('keydown', key, true);
    d.onclick = e => { const t = e.target; if (t === d || t.closest('[data-x]')) return close();
      const it = t.closest('[data-sel]'); if (it) { sel = it.dataset.sel; book = false; removeEventListener('keydown', key, true); return draw() }
      const tb = t.closest('[data-book]'); if (tb) { book = tb.dataset.book === '1'; removeEventListener('keydown', key, true); return draw() }
      const mx = t.closest('[data-mix],[data-drop]'); if (mx) { if (mx.disabled) return; const add = mx.dataset.mix, id = add || mx.dataset.drop; if (add ? P.addMix(g, id) : P.dropMix(g, id)) { try { save() } catch (er) { window.WorldState?.commit?.() } window.StoryToast?.(add ? 'ได้อาชีพใหม่: ' + P.className(g) : 'ถอดสาย' + P.JOBS[id].name + 'แล้ว', 'quest') } removeEventListener('keydown', key, true); return draw() }
      const b = t.closest('[data-go]'); if (!b || b.disabled) return;
      if (P.setJob(g, b.dataset.go)) { try { save() } catch (er) { window.WorldState?.commit?.() } window.StoryToast?.('เปลี่ยนอาชีพเป็น ' + P.className(g), 'quest'); removeEventListener('keydown', key, true); draw(true) } };
    d.querySelector('.ju-btn.hot:not(:disabled)')?.focus({ preventScroll: true });
  }
  window.JobsUI = { open: pick => { sel = null; book = false; draw(pick) } };
})();
