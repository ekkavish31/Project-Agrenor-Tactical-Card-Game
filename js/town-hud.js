/* v98.4 · Village HUD: 4 icons + menu (docs/UI-BRUSHUP.md · button budget)
   🧭 แผนที่ · 📋 วันนี้ · 👤 ตัวเรา · 🗺 ออกเดินทาง · ☰ เมนู (= Esc)
   One drawn icon set (SVG medallions) replaces the mixed photos / emoji. The old buttons stay in the page, hidden, and the new ones
   click them, so every system keeps its own handler. */
(function () {
  'use strict';
  const row = document.getElementById('townGameMenu');
  if (!row || row.dataset.hud) return;
  row.dataset.hud = '1';
  const $ = id => document.getElementById(id);
  const store = document.createElement('div'); store.id = 'townHudStore'; store.hidden = true; document.body.append(store);
  for (const el of [...row.children]) store.append(el);
  if ($('elChart')) store.append($('elChart'));
  // the places list (top left) is the same job as the town map: the map is the one way in, outside the editor
  const editPage = /[?&]edit=1/.test(location.search);
  if (!editPage && $('menuBtn')) $('menuBtn').style.display = 'none';

  const S = 'fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  const G = { // 48×48 glyphs, one line style
    map: `<circle cx="24" cy="24" r="15" ${S}/><path d="M24 12l4.5 12H19.5z" fill="#e8c46a" stroke="#e8c46a" stroke-width="1.5" stroke-linejoin="round"/><path d="M24 36l-4.5-12h9z" fill="currentColor"/><circle cx="24" cy="24" r="2.2" fill="#1d3128"/>`,
    today: `<rect x="12" y="10" width="24" height="30" rx="3" ${S}/><path d="M19 10v-2h10v2" ${S}/><path d="M17 20l2.5 2.5L24 18M17 30l2.5 2.5L24 28" ${S} stroke="#e8c46a"/><path d="M27 21h4M27 31h4" ${S}/>`,
    me: `<circle cx="24" cy="17" r="7" ${S}/><path d="M10 39c1.5-8 7-12 14-12s12.5 4 14 12" ${S}/><path d="M30 33l3 3 5-6" ${S} stroke="#e8c46a"/>`,
    go: `<path d="M22 40V8" ${S}/><path d="M22 12h13l4 4-4 4H22z" ${S}/><path d="M22 24H11l-4 4 4 4h11" ${S} stroke="#e8c46a"/>`,
    menu: `<path d="M14 17h20M14 24h20M14 31h20" ${S}/>`,
    character: `<circle cx="24" cy="16" r="7" ${S}/><path d="M11 40c1.5-8 6.5-12 13-12s11.5 4 13 12" ${S}/>`,
    bag: `<path d="M15 18h18l3 20H12z" ${S}/><path d="M19 18c0-6 2.5-9 5-9s5 3 5 9" ${S}/><path d="M18 26h12" ${S}/>`,
    deck: `<rect x="10" y="13" width="17" height="24" rx="3" ${S}/><path d="M22 11l15 4-6 23" ${S}/>`,
    job: `<path d="M12 36L34 14M34 14l2-4-4 2M14 30l4 4" ${S}/><path d="M36 36L14 14M14 14l-2-4 4 2M34 30l-4 4" ${S}/>`,
    element: `<path d="M24 8l12 16-12 16-12-16z" ${S}/><path d="M24 8v32M12 24h24" ${S}/>`,
    activity: `<circle cx="24" cy="24" r="14" ${S}/><circle cx="24" cy="24" r="7" ${S}/><circle cx="24" cy="24" r="1.8" fill="currentColor"/>`,
    journal: `<path d="M12 10h20a4 4 0 0 1 4 4v24H16a4 4 0 0 1-4-4z" ${S}/><path d="M12 34a4 4 0 0 1 4-4h20M19 17h11M19 23h8" ${S}/>`,
    farm: `<path d="M24 40V22" ${S}/><path d="M24 26c-8 0-11-5-11-11 7 0 11 4 11 11zM24 22c0-7 4-11 11-11 0 6-3 11-11 11" ${S}/><path d="M12 40h24" ${S}/>`
  };
  G.quests = G.activity;
  const svg = k => `<svg viewBox="0 0 48 48" aria-hidden="true">${G[k]}</svg>`;
  /* v98.16 · the picture icons from assets/icons/menu replace the drawn glyphs (same pack as the game's top bar; Editor → ไอคอนเมนู can override: key 'hud-<id>', '-' = drawn glyph) */
  const PICS = { map: 'v2-town-map', today: 'v2-today', me: 'v2-party', go: 'v2-travel', menu: 'v2-system-menu', quests: 'v2-quests', activity: 'v2-activities', journal: 'v2-journal', farm: 'v2-farm', character: 'v2-character', bag: 'v2-card-book', deck: 'v2-deck', job: 'v2-jobs', element: 'v2-elements' };
  const pick = k => { let v; try { v = (JSON.parse(localStorage.getItem('menu-icons-v1')) || {})['hud-' + k] } catch (e) { } return v === '-' ? '' : (v || PICS[k] || '') };
  const pic = k => { const p = pick(k); return p ? `<img src="assets/icons/menu/${p}.webp" alt="" draggable="false">` : svg(k) };
  const click = sel => { const b = typeof sel === 'string' ? store.querySelector(sel) || document.querySelector(sel) : sel; if (b) b.click(); return !!b };
  function farmsHere() { try { return ((parent.WorldState || window.WorldState)?.world()?.estates || []).filter(p => p.at === 'town:fernvale' && p.kind === 'farm').sort((a, b) => !!b.own - !!a.own) } catch (e) { return [] } }   /* the home farm first, then the rented branch farms */
  const farmName = (p, all) => p.own ? 'ไร่ของเรา' : all.some(x => x.own) ? 'ไร่สาขา · ' + p.name : 'ไร่ของเรา';
  const goFarm = p => { if (p.own) { if (window.FarmScene) window.FarmScene.enter(); else location.href = 'village-3d.html?at=farm'; return } location.href = 'place-interior.html?place=farm&farm=' + encodeURIComponent(p.id) + '&name=' + encodeURIComponent('ไร่ · ' + p.name) + '&back=village-town.html' };   /* our own farm is a part of the 3D town: walk there */
  /* v98.337 · the closed quest window: a number on the 'วันนี้' icon, a ภารกิจ entry in its menu opens it again (Story lives in the parent page) */
  const storyInfo = () => { try { return parent.Story?.trackerInfo?.() || { closed: false, count: 0 } } catch (e) { return { closed: false, count: 0 } } };
  function badge() { const b = row.querySelector('[data-hud="today"] .hud-medal'); if (!b) return; const i = storyInfo(); let n = b.querySelector('.hud-badge'); if (!i.closed) { n?.remove(); return } if (!n) { n = document.createElement('i'); n.className = 'hud-badge'; b.append(n) } n.textContent = i.count || 1; n.classList.toggle('fresh', !!i.fresh) }
  setInterval(badge, 800); try { parent.addEventListener('story-tracker', badge) } catch (e) { }
  const call = (name, fn = 'open') => { try { (parent[name] || window[name])?.[fn]?.() } catch (e) { } };

  const MENUS = {
    today: () => [
      ...(storyInfo().closed ? [['quests', 'ภารกิจ' + (storyInfo().count ? ' (' + storyInfo().count + ')' : ''), storyInfo().title || 'เปิดป้ายภารกิจ', () => { try { parent.Story.openTracker() } catch (e) { } badge() }]] : []),
      ['activity', 'กิจกรรมวันนี้', 'สิ่งที่ทำได้ตอนนี้', () => click('#activities')],
      ['journal', 'สมุดหมู่บ้าน', 'คำขอ ข่าว ความสนิท', () => click('[data-game="journal"]')],
      ...farmsHere().map((f, i, all) => ['farm', farmName(f, all), f.own ? 'เดินไปที่ไร่' : 'ไร่ที่เช่าไว้', () => goFarm(f)])
    ],
    me: () => [
      ['character', 'ตัวละคร', 'สเตตัสและอุปกรณ์', () => click('[data-game="character"]')],
      ['deck', 'สำรับ', 'จัดไพ่ที่ใช้ต่อสู้', () => click('[data-game="deck"]')],
      ['job', 'อาชีพ', 'ดูและเปลี่ยนอาชีพ', () => call('JobsUI')],
      ['element', 'สารานุกรม', 'ธาตุ สัตว์ประหลาด ผู้คน', () => call('CodexUI')]
    ]
  };
  const ICONS = [
    ['map', 'แผนที่', 'แผนที่เมือง · คลิกหมุดเพื่อเดินไป (M)', () => click('#townMapBtn')],
    ['today', 'วันนี้', 'กิจกรรม · สมุดหมู่บ้าน · ไร่', 'today'],
    ['bag', 'สมุดผนึก', 'การ์ดและของทั้งหมดที่พกไว้ (สมุดผนึก)', () => click('[data-game="bag"]')],   /* v98.622 · the card-book is a main icon of its own (it was buried in ตัวเรา ▸) */
    ['me', 'ตัวเรา', 'ตัวละคร · สำรับ · อาชีพ · ธาตุ', 'me'],
    ...(store.querySelector('.town-go') ? [['go', 'ออกเดินทาง', 'ไปแผนที่โลก · หรือเดินไปที่ประตูหมู่บ้าน', () => click('.town-go')]] : [])
  ];
  const pop = document.createElement('div'); pop.className = 'hud-pop'; pop.hidden = true; document.body.append(pop);
  let popFor = null;
  function closePop() { pop.hidden = true; popFor?.setAttribute('aria-expanded', 'false'); popFor = null }
  function openPop(btn, key) {
    if (popFor === btn) { closePop(); return }
    closePop(); popFor = btn; btn.setAttribute('aria-expanded', 'true');
    pop.innerHTML = ''; for (const [ico, label, sub, fn] of MENUS[key]()) { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = pic(ico) + '<span></span>'; b.lastChild.textContent = label; b.lastChild.append(Object.assign(document.createElement('small'), { textContent: sub })); b.onclick = () => { closePop(); fn() }; pop.append(b) }
    pop.hidden = false; const r = btn.getBoundingClientRect(), z = +getComputedStyle(pop).zoom || 1, w = pop.getBoundingClientRect().width;
    pop.style.top = (r.bottom + 14) / z + 'px'; pop.style.left = Math.max(14, Math.min(innerWidth - w - 14, r.left + r.width / 2 - w / 2)) / z + 'px';
    pop.querySelector('button')?.focus();
  }
  /* v98.1118 · prologue: menus the story has not taught yet are locked (greyed + a small lock); a click makes the sibling explain (Story.menuLock / Story.sibBlock live in the game page) */
  const lockOf = k => { try { return parent.Story?.menuLock?.(k) || '' } catch (e) { return '' } };
  const lockUI = () => { for (const b of row.querySelectorAll('.hud-ico')) { const w = lockOf(b.dataset.hud); b.classList.toggle('hud-locked', !!w); if (w) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled') } };
  setInterval(lockUI, 700); setTimeout(lockUI, 50);
  for (const [key, label, title, act] of ICONS) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hud-ico'; b.dataset.hud = key; b.title = title;
    b.innerHTML = `<span class="hud-medal${pick(key) ? ' has-img' : ''}">${pic(key)}${key === 'map' ? '<kbd class="hud-key">M</kbd>' : ''}</span><span class="hud-lbl">${label}</span>`;
    if (typeof act === 'string') { b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false'); b.onclick = () => { const w = lockOf(key); if (w) { closePop(); try { parent.Story.sibBlock(w) } catch (e) { } return } openPop(b, act) } } else b.onclick = () => { const w = lockOf(key); if (w) { closePop(); try { parent.Story.sibBlock(w) } catch (e) { } return } closePop(); act() };
    row.append(b);
  }
  { const b = document.createElement('button'); b.type = 'button'; b.className = 'hud-ico hud-small'; b.title = 'เมนู · บันทึก โหลด ตั้งค่า (Esc)'; b.innerHTML = `<span class="hud-medal${pick('menu') ? ' has-img' : ''}">${pic('menu')}<kbd class="hud-key">Esc</kbd></span><span class="hud-lbl">เมนู</span>`;
    b.onclick = () => { closePop(); dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) }; row.append(b) }
  addEventListener('pointerdown', e => { if (!pop.hidden && !e.target.closest('.hud-pop,.hud-ico')) closePop() }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { closePop(); e.preventDefault(); e.stopImmediatePropagation() } }, true);

  /* v98.1063 · the top HUD (status pill + icon row) is drawn in fixed pixels sized for a big screen: on a laptop at 100 % browser zoom it filled the picture.
     Scale it with the window width instead (full size from ~2700 px wide, down to 62 % at ~1700 px) · phones (≤ 900 px) keep their own rules */
  { const st = document.createElement('style'); st.textContent = '@media (min-width:901px){.town-icon-row{zoom:calc(var(--hud-s,1)*1.3)}}'   /* css/leather-ui.css sets the size from --hud-u where it is loaded */; document.head.appendChild(st);
    const fit = () => document.documentElement.style.setProperty('--hud-s', String(Math.round(Math.max(.62, Math.min(1, innerWidth / 2700)) * 100) / 100)); fit(); addEventListener('resize', fit) }
  const css = document.createElement('style'); css.textContent = `
  .town-icon-row{gap:14px!important;top:12px!important;right:14px!important;align-items:flex-start}
  header{top:8px!important;left:12px!important}   /* v98.1072 · the area name hugs the top-left corner */
  .town-icon-row>.hud-ico{width:84px;min-height:0;display:flex;flex-direction:column;align-items:center;gap:5px;padding:0;border:0;background:none;cursor:pointer;color:#f6e7bf;transition:transform .15s;text-shadow:none}
  .hud-medal{position:relative;display:grid;place-items:center;width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#4a6b52,#24392e 62%,#16251e);box-shadow:0 0 0 3px #d8b46a,0 0 0 5px #3a2a14,0 6px 14px #000a,inset 0 2px 0 #ffffff26,inset 0 -6px 12px #0006}
  .hud-medal::after{content:"";position:absolute;inset:5px;border-radius:50%;border:1px solid #f1dca059}
  .hud-medal svg{width:38px;height:38px}
  .hud-medal.has-img{width:70px;height:70px;border-radius:16px;background:none;box-shadow:none}.hud-medal.has-img::after{display:none}.hud-medal img{position:absolute!important;inset:0;width:100%!important;height:100%!important;max-width:none!important;min-width:0!important;margin:0!important;object-fit:contain;filter:drop-shadow(0 4px 6px #000b);pointer-events:none}
  .hud-lbl{padding:2px 9px;border-radius:999px;background:#16251ee6;border:1px solid #d8b46a80;color:#fff3d2;font:700 12px VillageThai,system-ui,sans-serif;white-space:nowrap;box-shadow:0 2px 6px #0007}
  .town-icon-row>.hud-ico:hover{transform:translateY(-3px)}.town-icon-row>.hud-ico:hover .hud-medal,.town-icon-row>.hud-ico[aria-expanded=true] .hud-medal{box-shadow:0 0 0 3px #f3d48a,0 0 0 5px #3a2a14,0 0 18px #f3d48a99,0 6px 14px #000a,inset 0 2px 0 #ffffff26}
  .town-icon-row>.hud-ico:focus-visible{outline:2px dashed #fff3d2;outline-offset:4px;border-radius:12px}
  .town-icon-row>.hud-small{width:84px}.hud-small .hud-medal{width:64px;height:64px;margin-top:0}.hud-small .hud-medal svg{width:38px;height:38px}.hud-small .hud-medal.has-img{width:70px;height:70px;margin-top:0}   /* v98.1071 · the menu button is the same size as the others */
  .hud-pop[hidden]{display:none!important}
  .hud-pop{position:fixed;z-index:30;display:flex;flex-direction:column;gap:4px;min-width:190px;padding:8px;border-radius:14px;background:#1b2b24f5;border:1px solid #d8b46a99;box-shadow:0 14px 34px #000a}
  .hud-pop button{display:flex;align-items:center;gap:10px;padding:8px 12px;border:0;border-radius:9px;background:none;color:#f6e7bf;font:600 14px VillageThai,system-ui,sans-serif;text-align:left;cursor:pointer}
  .hud-pop button:hover,.hud-pop button:focus-visible{background:#2f4a3e;outline:none}.hud-pop svg{width:24px;height:24px;flex:none;color:#e8c46a}.hud-pop img{width:30px;height:30px;flex:none;object-fit:contain}
  @media (max-width:900px){.town-icon-row{gap:6px!important;top:8px!important;right:8px!important}.town-icon-row>.hud-ico{width:58px}.hud-medal{width:46px;height:46px}.hud-medal.has-img{width:50px;height:50px}.hud-medal svg{width:28px;height:28px}.hud-lbl{font-size:12px;padding:1px 5px}.town-icon-row>.hud-small{width:44px}.hud-small .hud-medal{width:36px;height:36px;margin-top:5px}}`;
  css.textContent += `.hud-ico.hud-locked{filter:grayscale(1) brightness(.62);cursor:not-allowed}.hud-ico.hud-locked .hud-medal::after{content:'🔒';position:absolute;right:-4px;bottom:-4px;font-size:18px;filter:none;text-shadow:0 1px 3px #000}.hud-badge{position:absolute;right:-4px;top:-4px;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:#d8402e;border:2px solid #fff3d2;color:#fff;font:800 12px/16px VillageThai,system-ui,sans-serif;text-align:center;font-style:normal;box-sizing:border-box;z-index:2}.hud-badge.fresh{animation:hudPulse 1.1s ease-in-out infinite}@keyframes hudPulse{50%{transform:scale(1.25)}}`;
  document.head.append(css);
})();
