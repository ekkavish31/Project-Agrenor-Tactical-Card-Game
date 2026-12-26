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
#jobsUI .ju-who{display:flex;gap:8px;margin:0 0 6px;align-items:center;flex-wrap:wrap}
#jobsUI .ju-mem{display:flex;gap:8px;align-items:center;padding:4px 12px 4px 4px;border-radius:999px;border:1px solid #ad874d;background:linear-gradient(#fff6dc,#ffe6a2);box-shadow:0 0 0 2px #d4a34e;font-weight:700;color:#3e2913}
#jobsUI .ju-mem img{width:38px;height:38px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid #8b6a3a;background:#2a2218}#jobsUI .ju-mem small{display:block;font-weight:400;font-size:11.5px;color:#765a36;line-height:1.1}
#jobsUI .ju-note{font-size:13px;color:#765a36}
#jobsUI .ju-top{display:grid;grid-template-columns:1.15fr 1fr;gap:12px;margin-bottom:10px}
#jobsUI .ju-card{border:1px solid #a5804b88;border-radius:8px;background:#fff5d588;padding:10px 12px}#jobsUI .ju-card h4{margin:0 0 6px;font-size:14px;color:#6a4620}
#jobsUI .ju-cur{border:2px solid var(--c);box-shadow:inset 0 0 0 1px #fff8,0 0 14px #ffe29a55}
#jobsUI .ju-row{display:flex;gap:10px;align-items:center}#jobsUI .ju-grow{flex:1;min-width:0}
#jobsUI .ju-big{flex:none;display:grid;place-items:center;width:64px;height:64px;border-radius:50%;background:var(--c);color:#fff8e8;font-size:32px;border:3px solid #1a140c;box-shadow:0 3px 6px #0006}#jobsUI .ju-big.s{width:48px;height:48px;font-size:24px}
#jobsUI .ju-seal{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--c);color:#fff8e8;border:2px solid #1a140c;font-size:14px}
#jobsUI .ju-bar{height:9px;border-radius:5px;background:#5a3c1a33;border:1px solid #8b6a3a77;overflow:hidden}#jobsUI .ju-bar i{display:block;height:100%;background:var(--c,#d49a30)}
#jobsUI .ju-muted{color:#765a36;font-size:13px}
#jobsUI .ju-chip{display:inline-flex;gap:6px;align-items:baseline;margin:2px 4px 2px 0;padding:3px 9px;border-radius:999px;border:1px solid #ad874d;background:linear-gradient(#fff3d6,#ead5aa);font-size:13px}#jobsUI .ju-chip b{color:#3e2913;font-size:15px}#jobsUI .ju-chip.up b{color:#2f6a22}#jobsUI .ju-chip.dn b{color:#9b3a1c}
#jobsUI .ju-body{display:grid;grid-template-columns:260px 1fr;gap:12px}
#jobsUI .ju-list{display:flex;flex-direction:column;gap:5px;max-height:340px;overflow:auto;padding-right:4px}
#jobsUI .ju-item{display:flex;gap:9px;align-items:center;padding:6px 10px;border:1px solid #ad874d;border-radius:7px;background:linear-gradient(#fff3d6dd,#ead5aaa6);cursor:pointer;text-align:left;font:inherit;color:inherit}
#jobsUI .ju-item.on{background:linear-gradient(#ffe9aa,#e7c47c);box-shadow:inset 4px 0 #8a5222,0 0 0 2px #b783314d}#jobsUI .ju-item.lock{opacity:.62}#jobsUI .ju-item small{display:block;color:#765a36;font-size:12px}
#jobsUI .ju-cc{display:flex;gap:10px;padding:6px;border:1px solid #ad874d;border-radius:8px;background:#fff5d5aa;margin-bottom:6px}#jobsUI .ju-cc.off{opacity:.55}#jobsUI .ju-cc.off img{filter:grayscale(1)}
#jobsUI .ju-cc img{flex:none;width:52px;height:52px;object-fit:cover;border-radius:6px;border:2px solid #6b4a1e}#jobsUI .ju-cc h5{margin:0;font-size:14.5px}#jobsUI .ju-cc p{margin:2px 0 0;font-size:12.5px;color:#765a36}
#jobsUI .ju-slots{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}#jobsUI .ju-slot{display:flex;gap:7px;align-items:center;min-height:46px;padding:5px 8px;border:1px solid #ad874d;border-radius:8px;background:linear-gradient(#fff3d6dd,#ead5aaa6);font:inherit;font-size:13.5px;text-align:left;color:inherit}#jobsUI .ju-slot small{display:block;color:#765a36;font-size:11.5px}#jobsUI .ju-slot.none{border-style:dashed;color:#765a36;justify-content:center;text-align:center}
#jobsUI .ju-path{display:grid;gap:5px}#jobsUI .ju-path>div{display:flex;justify-content:space-between;gap:8px;padding:5px 9px;border:1px solid #ad874d66;border-radius:7px;font-size:13px;color:#765a36}#jobsUI .ju-path>div.on{background:linear-gradient(#ffe9aa,#e7c47c);border-color:#8a5222;color:#3e2913;box-shadow:inset 4px 0 #8a5222}
#jobsUI .ju-tiers{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:4px}#jobsUI .ju-tiers>div{padding:5px 8px;border:1px solid #ad874d88;border-radius:7px;font-size:13px;line-height:1.35;opacity:.62}#jobsUI .ju-tiers>div.on{opacity:1;background:#fff5d5cc;border-color:#8a5222}#jobsUI .ju-tiers small{display:block;color:#765a36;font-size:11.5px}
#jobsUI .ju-cards{display:grid;grid-template-columns:1fr 1fr;gap:6px}#jobsUI .ju-cards .ju-cc{margin:0}
#jobsUI .ju-foot{display:flex;gap:10px;justify-content:flex-end;margin-top:10px;align-items:center}
#jobsUI .ju-btn{border:8px solid transparent;border-image:url(assets/ui/battle-btn.webp) 14 fill/8px stretch;background:none;color:#fff3d6;font:700 15px/1.3 inherit;padding:6px 16px;cursor:pointer;text-shadow:0 1px 2px #000a}
#jobsUI .ju-btn.hot{border-image-source:url(assets/ui/battle-btn-hot.webp);color:#3a2408;text-shadow:0 1px #fff7}#jobsUI .ju-btn:disabled{opacity:.5;cursor:default}
@media(max-width:820px){#jobsUI .ju-top,#jobsUI .ju-body{grid-template-columns:1fr}#jobsUI .ju-pn{border-width:24px;border-image-width:24px}}`;
    document.head.append(e);
  }
  /* the card's picture, or the code-drawn stand-in while it has none (js/code-card-art.js) */
  const art = k => { const A = window.ASSET_MANIFEST?.assets?.find(a => a.id === 'tactic-card-' + k); return `<img src="${esc(A?.file || 'assets/cards/tactic-' + k + '.webp')}" alt="" onerror="this.style.visibility='hidden'">` };
  function draw(pick) {
    const P = window.Progression, g = G(); if (!P || !g) return; css(); document.getElementById('jobsUI')?.remove();
    const TD = window.TacticsDecks, D = TD?.COMBAT || {}, L = P.jobLines(g), T = P.jobTier(g), c = P.jobsOf(g), cur = c.job, lv = id => P.jobLevel(g, id), jpOf = id => c.jobs[id]?.jp || 0;
    if (!sel || !P.JOBS[sel] || pick === true) sel = cur; if (typeof pick === 'string' && P.JOBS[pick]) sel = pick;
    const d = document.createElement('div'); d.id = 'jobsUI';
    const hero = 'assets/portraits/hero-' + ((window.HeroVariant?.get?.() === 'female') ? 'female' : 'male') + '-neutral.webp';
    const heroName = g.village?.heroName || (window.HeroVariant?.get?.() === 'female' ? 'น้องสาว' : 'พี่ชาย');
    const cardsOf = id => (P.JOBS[id].cards || []).map((k, n) => { const need = P.CARD_LV[n], ok = id !== 'adventurer' && lv(id) >= need, worn = ok ? TD?.jobWhy?.(L, T, k) : '';
      return `<div class="ju-cc ${ok ? '' : 'off'}">${art(k)}<div><h5>${esc(D[k]?.name || k)}</h5><p>${ok ? '✓ ปลดแล้ว' : '🔒'} · Lv.${need}${n === 3 ? ' · ท่าไม้ตาย' : ''}${worn ? '<br>' + esc(worn) : ''}</p></div></div>` }).join('') || '<div class="ju-muted">อาชีพนี้ไม่สอนการ์ด</div>';
    const J0 = P.JOBS[cur], max0 = lv(cur) >= P.JOB_MAX, need0 = P.jobNeed(lv(cur));
    const top = `<div class="ju-top"><div class="ju-card ju-cur" style="--c:${J0.col}"><div class="ju-row"><span class="ju-big" style="--c:${J0.col}">${J0.icon}</span><div class="ju-grow"><div class="ju-muted">อาชีพปัจจุบัน</div><b style="font-size:21px">${esc(J0.name)}</b>${cur === 'adventurer' ? '' : ` <span class="ju-chip"><b>Lv.${lv(cur)}</b>/${P.JOB_MAX}</span>`}<div class="ju-muted">${esc(J0.desc)}</div>
      ${cur === 'adventurer' ? '' : `<div class="ju-bar" style="margin-top:5px;--c:${J0.col}"><i style="width:${max0 ? 100 : Math.min(100, jpOf(cur) / need0 * 100)}%"></i></div><div class="ju-muted" style="font-size:12px">${max0 ? 'เลเวลสูงสุด' : 'แต้มอาชีพ ' + jpOf(cur) + ' / ' + need0 + ' · ชนะการต่อสู้เพื่อได้แต้ม'}</div>`}</div></div>${cur === 'adventurer' ? '' : `<div class="ju-slots">${Array.from({ length: P.MIX_MAX }, (_, n) => { const id = L[n], X = P.JOBS[id]; return id ? `<button class="ju-slot" data-sel="${id}"><span class="ju-seal" style="--c:${X.col}">${X.icon}</span><span><b>${esc(X.name)}</b><small>${n ? 'สายผสม' : 'สายหลัก'} · Lv.${lv(id)}</small></span></button>` : `<div class="ju-slot none"><small>${n === L.length ? (lv(cur) >= P.JOB_ADV ? 'ผสมสายที่ถึง Lv.' + P.JOB_ADV + ' ได้' : 'ผสมได้เมื่อสายหลักถึง Lv.' + P.JOB_ADV) : 'ว่าง'}</small></div>` }).join('')}</div>`}</div>
      <div class="ju-card"><h4>ทางที่เลือกได้</h4><div class="ju-path">${[['สายเดียว ไปถึง Expert', 'แรงที่สุด · มีท่าไม้ตาย'], ['ผสม 2 สาย', 'ค่า Advance · สลับสายคืนแรง 3'], ['ผสม 3 สาย', 'ค่า Basic · การ์ดครบ · สลับสายคืนแรง 5']].map(([a, b], n) => `<div class="${L.length === n + 1 ? 'on' : ''}"><b>${a}</b><span>${b}</span></div>`).join('')}</div>${L.length > 1 ? '<div class="ju-muted" style="margin-top:5px">การ์ดหนึ่งใบรับโบนัสสายเดียว · แต้มอาชีพเข้าสายหลัก</div>' : '<div class="ju-muted" style="margin-top:5px">เปลี่ยนได้ฟรีเมื่ออยู่นอกการต่อสู้</div>'}</div></div>`;
    const listHtml = ORDER.filter(id => P.JOBS[id]).map(id => { const J = P.JOBS[id], why = P.jobWhy(g, id);
      return `<button class="ju-item ${id === sel ? 'on' : ''} ${why ? 'lock' : ''}" data-sel="${id}" style="--c:${J.col}"><span class="ju-seal" style="--c:${J.col}">${J.icon}</span><span><b>${esc(J.name)}${id === cur ? ' ✓' : L.includes(id) ? ' ＋' : ''}</b><small>${why ? '🔒 ' + esc(why) : id === 'adventurer' ? esc(J.desc) : P.TIER_TH[P.tierOf(lv(id))] + ' · Lv.' + lv(id)}</small></span></button>` }).join('');
    const J = P.JOBS[sel], why = P.jobWhy(g, sel), isCur = sel === cur, mixed = L.includes(sel) && !isCur, mw = P.mixWhy(g, sel), tNow = L.includes(sel) ? T : sel === 'adventurer' ? -1 : P.tierOf(lv(sel));
    const detail = `<div class="ju-card"><div class="ju-row"><span class="ju-big s" style="--c:${J.col}">${J.icon}</span><div><b style="font-size:19px">${esc(J.name)}</b>${sel === 'adventurer' ? '' : ` <span class="ju-chip"><b>Lv.${lv(sel)}</b>/${P.JOB_MAX}</span>`}<div class="ju-muted">${esc(J.desc)}</div></div><div class="ju-grow" style="text-align:right"><div class="ju-muted">ค่าสเตตัสเมื่อเป็นสายหลัก</div>${modChips(J.mods)}</div></div>
      ${J.tierText ? `<h4 style="margin:8px 0 0">ท่าติดตัว</h4><div class="ju-tiers">${J.tierText.map((x, n) => `<div class="${n === tNow ? 'on' : ''}"><small>${P.TIER_TH[n]} · Lv.${[1, P.JOB_ADV, P.JOB_EXPERT][n]}</small>${esc(x)}</div>`).join('')}</div>` : ''}
      <h4 style="margin:10px 0 4px">การ์ดที่สอน</h4><div class="ju-cards">${cardsOf(sel)}</div>
      ${J.need ? `<div class="ju-muted" style="margin-top:4px">เงื่อนไขเปิด: ${esc(P.JOBS[J.need[0]]?.name || J.need[0])} Lv.${J.need[1]}</div>` : ''}
      <div class="ju-foot">${sel === 'adventurer' || isCur || why ? '' : mixed ? `<button class="ju-btn" data-drop="${sel}">ถอดออกจากการผสม</button>` : `<button class="ju-btn" data-mix="${sel}" ${mw ? 'disabled title="' + esc(mw) + '"' : ''}>${mw ? 'ผสม: ' + esc(mw) : 'ผสมเข้ากับ' + esc(J0.name)}</button>`}<button class="ju-btn hot" data-go="${sel}" ${isCur || why ? 'disabled' : ''}>${isCur ? '✓ สายหลัก' : why ? '🔒 ' + esc(why) : (mixed ? 'ตั้งเป็นสายหลัก' : 'เปลี่ยนเป็น' + esc(J.name))}</button></div></div>`;
    d.innerHTML = `<div class="ju-pn" role="dialog" aria-label="อาชีพ"><button class="ju-x" data-x="1" title="ปิด (Esc)">✕</button><div class="ju-rib"><b>อาชีพ</b></div>
      <div class="ju-who"><div class="ju-mem"><img src="${hero}" alt="" onerror="this.style.visibility='hidden'"><span>${esc(heroName)}<small>${esc(L.length ? L.map(id => P.JOBS[id].name).join(' + ') : J0.name)}</small></span></div><span class="ju-note">อาวุธใช้ได้ทุกอาชีพ · เพื่อนร่วมทีมยังไม่มีอาชีพของตัวเอง</span></div>
      ${top}<div class="ju-body"><div class="ju-list">${listHtml}</div>${detail}</div></div>`;
    document.body.append(d);
    const close = () => { removeEventListener('keydown', key, true); d.remove() }, key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() } };
    addEventListener('keydown', key, true);
    d.onclick = e => { const t = e.target; if (t === d || t.closest('[data-x]')) return close();
      const it = t.closest('[data-sel]'); if (it) { sel = it.dataset.sel; removeEventListener('keydown', key, true); return draw() }
      const mx = t.closest('[data-mix],[data-drop]'); if (mx) { if (mx.disabled) return; const add = mx.dataset.mix, id = add || mx.dataset.drop; if (add ? P.addMix(g, id) : P.dropMix(g, id)) { try { save() } catch (er) { window.WorldState?.commit?.() } window.StoryToast?.(add ? 'ผสมสาย' + P.JOBS[id].name + 'แล้ว' : 'ถอดสาย' + P.JOBS[id].name + 'แล้ว', 'quest') } removeEventListener('keydown', key, true); return draw() }
      const b = t.closest('[data-go]'); if (!b || b.disabled) return;
      if (P.setJob(g, b.dataset.go)) { try { save() } catch (er) { window.WorldState?.commit?.() } window.StoryToast?.('เปลี่ยนอาชีพเป็น ' + P.JOBS[b.dataset.go].icon + ' ' + P.JOBS[b.dataset.go].name, 'quest'); removeEventListener('keydown', key, true); draw(true) } };
    d.querySelector('.ju-btn:not(:disabled)')?.focus({ preventScroll: true });
  }
  window.JobsUI = { open: pick => { sel = null; draw(pick) } };
})();
