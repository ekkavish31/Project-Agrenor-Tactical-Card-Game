/* v98.1424 · สารานุกรมแบบ VA (TODO §60 U4) — ภาพตัวอย่าง docs/mockups/ui-character-job-codex.html
   CodexUI.open(tab?) · แท็บ ธาตุ → สัตว์ประหลาด → การ์ด → ไอเทม → ผู้คน → สถานที่ → ฉายา → บทเรียน (v98.1428 · ผู้ใช้สั่ง "ทั้งหมด" 5 ธ.ค.)
   ข้อมูลจริง: ElementWheel · window.MONSTER_DEX (สร้างจาก town-battle.js ด้วย tools/build-monster-dex.cjs) · TacticsDecks.COMBAT/MOVE · CardLore · ADVENTURE_DATA
   "เจอแล้ว" เก็บใน s.village.codex = {mon:{id:1}, card:{id:1}, item:{id:1}} (อ่านแบบ lazy ไม่ต้องขยับ schema) ·
   สัตว์ประหลาด = บันทึกตอนเข้าสู้ (town-battle.js เรียก CodexUI.see('mon',[kinds]) ผ่าน parent) · การ์ด/ไอเทม = ดูจากสำรับ/กระเป๋าที่มี ณ ตอนเปิด แล้วจดไว้
   ธาตุลับ (fusion) ซ่อนเป็น ??? จนกว่า ElementWheel.reveal · DOM/CSS ล้วน (กฎ WebGL-only: ไม่มี canvas) */
(function (root) {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const G = () => { try { return typeof s !== 'undefined' ? s : root.WorldState?.game?.() } catch (e) { return root.WorldState?.game?.() } };
  const TABS = [['el', 'ธาตุ'], ['mon', 'สัตว์ประหลาด'], ['card', 'การ์ด'], ['item', 'ไอเทม'], ['ppl', 'ผู้คน'], ['plc', 'สถานที่'], ['ttl', 'ฉายา'], ['les', 'บทเรียน']];
  const HOLD = new Set();   /* v98.1428 · ผู้คน/สถานที่/ฉายา/บทเรียน เปิดแล้ว — อ่านจากข้อมูลที่มีในเกมเท่านั้น (ไม่แต่งเนื้อหาใหม่ · ไม่เปิดเรื่องหลัง `story` ของคน) */
  let st = { tab: 'el', pick: null };

  /* ---------- discovered state ---------- */
  function book() { const g = G(); if (!g?.village) return null; const c = g.village.codex ||= {}; c.mon ||= {}; c.card ||= {}; c.item ||= {}; c.plc ||= {}; return c }
  function see(kind, ids) {
    let changed = false;
    try {
      const b = book(); if (!b || !b[kind]) return false;
      for (const x of [].concat(ids || [])) { const id = Array.isArray(x) ? x[0] : x, val = Array.isArray(x) ? { name: x[1], day: G()?.day || 1 } : 1; if (id && !b[kind][id]) { b[kind][id] = val; changed = true } }
      if (changed) { try { (root.save || root.parent?.save)?.() } catch (e) { } }
    } catch (e) { }
    return changed;
  }
  function sync() {
    const g = G(), b = book(); if (!b) return; let ch = false;
    const pool = g.village.cardPool || {};
    for (const grp of ['movement', 'combat']) for (const [id, n] of Object.entries(pool[grp] || {})) if (n > 0 && !b.card[id]) { b.card[id] = 1; ch = true }
    for (const [id, n] of Object.entries(g.village.bag || {})) if (n > 0 && !b.item[id]) { b.item[id] = 1; ch = true }
    if (ch) { try { (root.save || root.parent?.save)?.() } catch (e) { } }
  }

  /* ---------- data ---------- */
  const EW = () => root.ElementWheel;
  const elName = id => { const E = EW()?.info(id); return E ? (E.secret ? EW().name(id) : E.th) : (id || '') };
  const fusionKnown = () => !/\?\?\?/.test(EW()?.name('fusion') || '???');
  const orb = (id, cls = 'cx-orb') => {
    if (!id) return '';
    if (id === 'fusion' && !fusionKnown()) return `<span class="${cls} cx-q">?</span>`;
    return `<img class="${cls}" src="assets/cards/elements/${esc(id)}.webp" alt="" onerror="this.style.visibility='hidden'">`;
  };
  function mons() { return Object.entries(root.MONSTER_DEX || {}).filter(([k, m]) => !m.passive).map(([id, m]) => ({ id, ...m })) }
  function cards() {
    const D = root.TacticsDecks; if (!D) return [];
    const L = root.CardLore;
    const mk = (grp, pre) => Object.entries(D[grp === 'movement' ? 'MOVE' : 'COMBAT'] || {}).map(([id, c]) => ({ id, grp, name: c.name, desc: (L?.get(pre + id) || {}).desc || '', owner: c.owner || '', reaction: !!c.reaction }));
    return [...mk('combat', 't-'), ...mk('movement', 'm-')];
  }
  function items() {
    const A = root.ADVENTURE_DATA; if (!A) return [];
    const mk = (src, kind) => Object.entries(src || {}).filter(([k, d]) => !d.gift || true).map(([id, d]) => ({ id, kind, ...d }));
    return [...mk(A.CONSUMABLES, 'ของใช้'), ...mk(A.GOODS, 'ของเก็บ')];
  }
  const cardImg = c => c.grp === 'movement' ? `assets/cards/tactic-${c.id}.webp` : `assets/cards/tactic-${c.id}.webp`;

  /* ---------- css ---------- */
  function css() {
    if (document.getElementById('codexUiCss')) return; const e = document.createElement('style'); e.id = 'codexUiCss';
    e.textContent = `#codexUI{position:fixed;inset:0;z-index:2050;display:grid;place-items:center;background:#05080dcc;backdrop-filter:blur(3px);font:15px/1.5 AgThai,VillageThai,"Noto Sans Thai",system-ui,sans-serif;color:#3e2913}
#codexUI *{box-sizing:border-box}
#codexUI .cx-pn{position:relative;width:min(1060px,calc(100vw - 16px));max-height:calc(100dvh - 12px);overflow:auto;padding:12px 14px 10px;border:34px solid transparent;border-image:url(assets/ui/va-frame.webp) 34 fill/34px stretch;background:none}
#codexUI .cx-rib{display:flex;justify-content:center;margin:-6px 0 8px}#codexUI .cx-rib b{min-width:240px;text-align:center;padding:9px 46px 12px;background:url(assets/ui/va-ribbon.webp) center/100% 100% no-repeat;color:#fff3d6;font-size:18px;text-shadow:0 1px 2px #000a}
#codexUI .cx-x{position:absolute;right:0;top:-6px;width:40px;height:40px;min-height:0;padding:0;margin:0;border:0;border-radius:0;font-size:0;color:transparent;background:url(assets/ui/close-x.webp) center/contain no-repeat;cursor:pointer}#codexUI .cx-x:hover{transform:scale(1.12)}
#codexUI .cx-tabs{display:flex;gap:4px;flex-wrap:wrap;margin:0 0 8px;border-bottom:2px solid #ad874d88}
#codexUI .cx-tab{padding:7px 14px 6px;border:1px solid #ad874d;border-bottom:none;border-radius:8px 8px 0 0;background:linear-gradient(#f7e6bd,#e4cb97);color:#765a36;cursor:pointer;font:inherit}
#codexUI .cx-tab.on{background:linear-gradient(#fff6dc,#ffe6a2);color:#3e2913;font-weight:700;transform:translateY(2px);box-shadow:0 2px #ffe6a2}#codexUI .cx-tab.hold{opacity:.5;cursor:default}
#codexUI .cx-cg{display:grid;grid-template-columns:1fr 300px;gap:12px}
#codexUI .cx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;align-content:start;max-height:56dvh;overflow:auto;padding:2px}
#codexUI .cx-t{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 4px;border:1px solid #ad874d;border-radius:8px;background:linear-gradient(#fff3d6dd,#ead5aaa6);cursor:pointer;font:inherit;color:inherit;text-align:center;min-height:116px}
#codexUI .cx-t.on{background:linear-gradient(#ffe9aa,#e7c47c);box-shadow:0 0 0 2px #b78331}#codexUI .cx-t.lock{opacity:.6}#codexUI .cx-t.lock img.cx-pic{filter:brightness(0) opacity(.45)}
#codexUI .cx-t small{font-size:11.5px;color:#765a36;line-height:1.2}#codexUI .cx-t b{font-size:13px;line-height:1.2}
#codexUI img.cx-pic{width:72px;height:72px;object-fit:contain;border-radius:6px}#codexUI .cx-pic.q{display:grid;place-items:center;width:72px;height:72px;font-size:30px;color:#a5804b}
#codexUI .cx-orb{width:28px;height:28px;object-fit:contain;vertical-align:middle}#codexUI .cx-q{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#2a2218;color:#ffe29a;font-weight:700}
#codexUI .cx-d{border:1px solid #a5804b88;border-radius:8px;background:#fff5d588;padding:10px 12px;align-self:start;max-height:56dvh;overflow:auto}
#codexUI .cx-d h3{margin:0 0 4px;font-size:18px;color:#6a4620}#codexUI .cx-d img.cx-big{display:block;margin:0 auto 8px;width:150px;height:150px;object-fit:contain}
#codexUI .cx-d p{margin:6px 0;font-size:13.5px}#codexUI .cx-muted{color:#765a36;font-size:13px}
#codexUI .cx-chip{display:inline-flex;gap:6px;align-items:center;margin:2px 4px 2px 0;padding:2px 9px;border-radius:999px;border:1px solid #ad874d;background:linear-gradient(#fff3d6,#ead5aa);font-size:13px}
#codexUI table.cx-w{width:100%;border-collapse:collapse}#codexUI .cx-w th{font-size:12.5px;color:#765a36;text-align:left;padding:4px;font-weight:400;border-bottom:1px solid #ad874d77}#codexUI .cx-w td{padding:5px 4px;border-top:1px solid #ad874d33;vertical-align:top}#codexUI .cx-w i{display:block;font-size:11.5px;color:#765a36;font-style:normal;margin:0 0 3px 4px}
#codexUI .cx-el{display:inline-flex;gap:5px;align-items:center;margin:2px 6px 2px 0;white-space:nowrap}
#codexUI .cx-prog{margin:0 0 8px;color:#765a36;font-size:13px}
#codexUI .cx-foot{display:flex;justify-content:flex-end;margin-top:10px}
#codexUI .cx-btn{border:8px solid transparent;border-image:url(assets/ui/battle-btn-hot.webp) 14 fill/8px stretch;background:none;color:#3a2408;font:700 15px/1.3 inherit;padding:6px 16px;cursor:pointer;text-shadow:0 1px #fff7}
#codexUI .cx-hold{padding:40px 10px;text-align:center;color:#765a36}
@media(max-width:820px){#codexUI .cx-cg{grid-template-columns:1fr}#codexUI .cx-pn{border-width:24px;border-image-width:24px}#codexUI .cx-d{max-height:none}}`;
    document.head.append(e);
  }

  /* ---------- tabs ---------- */
  function tabEl() {
    const E = EW(); if (!E) return '<div class="cx-hold">ยังไม่มีข้อมูลธาตุ</div>';
    const cell = id => `<span class="cx-el">${orb(id)}<b>${esc(E.KAELAM[id].k)}</b> <small>${esc(E.KAELAM[id].th)}</small></span>`;
    const rows = E.WHEEL.map(id => `<tr><td>${cell(id)}</td><td>${E.beats(id).map(o => `${cell(o)}<i>${esc(E.STRONG[id][o])}</i>`).join('')}</td><td>${E.weakTo(id).map(cell).join('')}</td></tr>`).join('');
    const known = fusionKnown(), F = E.SECRET.fusion;
    const sec = `<tr><td><span class="cx-el">${orb('fusion')}<b>${known ? esc(F.th) : '???'}</b> <small>${known ? esc(F.sub) : 'ธาตุลับ'}</small></span></td><td colspan="2" class="cx-muted">${known ? 'ตีธาตุอื่นทุกธาตุ ×1.1 · โดนจากธาตุอื่น ×0.9' : 'ยังไม่เคยพบ — ค้นพบระหว่างเดินทาง'}</td></tr>`;
    return `<p class="cx-prog">โจมตีด้วยธาตุที่ <b>ชนะทาง</b> แรงขึ้น ×1.3 · ตีธาตุที่ <b>แพ้ทาง</b> เหลือ ×0.7 · ไอคอนข้างชื่อศัตรูคือธาตุของมัน</p>
      <table class="cx-w"><thead><tr><th>ธาตุ</th><th>ชนะทาง (×1.3)</th><th>แพ้ทาง (×0.7)</th></tr></thead><tbody>${rows}${sec}</tbody></table>`;
  }
  function tiles(list, got, pick, mkTile, mkDetail, label) {
    const b = book(); const n = list.filter(x => got(x, b)).length;
    const sel = list.find(x => x.id === pick);
    return `<p class="cx-prog">${label} · พบแล้ว <b>${n}</b> / ${list.length}</p>
      <div class="cx-cg"><div class="cx-grid">${list.map(x => mkTile(x, got(x, b), x.id === pick)).join('')}</div>
      <div class="cx-d">${sel ? mkDetail(sel, got(sel, b)) : '<p class="cx-muted">แตะรายการเพื่อดูรายละเอียด · รายการที่ยังไม่เจอจะแสดงเป็น ???</p>'}</div></div>`;
  }
  const monImg = m => `<img class="cx-pic" src="assets/enemies/${esc(m.img)}.webp" alt="" onerror="this.outerHTML='<span class=&quot;cx-pic q&quot;>?</span>'">`;
  function tabMon() {
    return tiles(mons(), (m, b) => !!b?.mon[m.id], st.pick,
      (m, ok, on) => `<button class="cx-t ${on ? 'on' : ''} ${ok ? '' : 'lock'}" data-pick="${esc(m.id)}">${ok ? monImg(m) : '<span class="cx-pic q">?</span>'}<b>${ok ? esc(m.name) : '???'}</b><small>${ok ? orb(m.el, 'cx-orb') : ''}</small></button>`,
      (m, ok) => {
        if (!ok) return '<h3>???</h3><p class="cx-muted">ยังไม่เคยเจอ — พบตัวนี้ในการต่อสู้แล้วข้อมูลจะบันทึกให้เอง</p>';
        const E = EW(), strongVs = E?.weakTo ? E.weakTo(m.el) : [], beat = E?.beats ? E.beats(m.el) : [];
        const cs = arr => arr.map(o => `<span class="cx-el">${orb(o)}${esc(elName(o))}</span>`).join('') || '—';
        return `${monImg(m).replace('cx-pic', 'cx-pic cx-big')}<h3>${esc(m.name)}</h3>
        <div><span class="cx-chip">${orb(m.el)} ${esc(elName(m.el))}</span>${m.fly ? '<span class="cx-chip">บิน</span>' : ''}${m.range ? `<span class="cx-chip">ระยะ ${m.range}</span>` : ''}${m.shove ? '<span class="cx-chip">ผลักได้</span>' : ''}</div>
        <p>❤ HP ${m.hp} · ⚔ โจมตี ${m.atk} · 👣 เดิน ${m.move}</p>
        <p class="cx-muted">แพ้ทางธาตุ</p><div>${cs(strongVs)}</div><p class="cx-muted">ชนะทางธาตุ</p><div>${cs(beat)}</div>`;
      }, 'สัตว์ประหลาด');
  }
  const cardPic = c => `<img class="cx-pic" src="${cardImg(c)}" alt="" onerror="this.outerHTML='<span class=&quot;cx-pic q&quot;>🂠</span>'">`;
  function tabCard() {
    return tiles(cards(), (c, b) => !!b?.card[c.id], st.pick,
      (c, ok, on) => `<button class="cx-t ${on ? 'on' : ''} ${ok ? '' : 'lock'}" data-pick="${esc(c.id)}">${ok ? cardPic(c) : '<span class="cx-pic q">?</span>'}<b>${ok ? esc(c.name) : '???'}</b><small>${ok ? (c.grp === 'movement' ? 'เคลื่อนที่' : c.reaction ? 'ปฏิกิริยา' : 'ต่อสู้') : ''}</small></button>`,
      (c, ok) => ok ? `${cardPic(c).replace('cx-pic', 'cx-pic cx-big')}<h3>${esc(c.name)}</h3><div><span class="cx-chip">${c.grp === 'movement' ? 'การ์ดเคลื่อนที่' : c.reaction ? 'การ์ดปฏิกิริยา' : 'การ์ดต่อสู้'}</span>${c.owner ? `<span class="cx-chip">ท่าเฉพาะตัว</span>` : ''}</div><p>${esc(c.desc || 'วงจรที่ผนึกไว้ในใบนี้ ยังไม่มีเรื่องเล่า')}</p>` : '<h3>???</h3><p class="cx-muted">ยังไม่เคยได้การ์ดใบนี้ — ได้จากเรื่องราว ระดับ อาชีพ หรือร้านการ์ด</p>',
      'การ์ด');
  }
  const itemPic = i => `<img class="cx-pic" src="assets/cards/item/${esc(i.art || i.id)}.webp" alt="" onerror="this.outerHTML='<span class=&quot;cx-pic q&quot;>▣</span>'">`;
  function tabItem() {
    return tiles(items(), (i, b) => !!b?.item[i.id], st.pick,
      (i, ok, on) => `<button class="cx-t ${on ? 'on' : ''} ${ok ? '' : 'lock'}" data-pick="${esc(i.id)}">${ok ? itemPic(i) : '<span class="cx-pic q">?</span>'}<b>${ok ? esc(i.name) : '???'}</b><small>${ok ? esc(i.kind) : ''}</small></button>`,
      (i, ok) => ok ? `${itemPic(i).replace('cx-pic', 'cx-pic cx-big')}<h3>${esc(i.name)}</h3><div><span class="cx-chip">${esc(i.kind)}</span>${i.element && !(i.element === 'fusion' && !fusionKnown()) ? `<span class="cx-chip">${orb(i.element)} ${esc(elName(i.element))}</span>` : ''}${i.use ? `<span class="cx-chip">ใช้: ${esc(i.use)}</span>` : ''}</div><p>${esc(i.text || '')}</p>${i.price ? `<p class="cx-muted">ราคาประมาณ ${i.price} เหรียญ</p>` : ''}` : '<h3>???</h3><p class="cx-muted">ยังไม่เคยมีไอเทมนี้ในกระเป๋า</p>',
      'ไอเทม');
  }
  /* ---------- v98.1428 · ผู้คน · สถานที่ · ฉายา · บทเรียน ---------- */
  const mind = () => { try { const M = root.Mind || (root.VillageMind?.create?.()); if (M?.load) return M.load() } catch (e) { } try { return JSON.parse(localStorage.getItem('agrenor-mind-v1') || 'null') } catch (e) { return null } };   /* the game page does not load js/village-mind.js — read its save key */
  function people() { const L = root.VillageLife?.P || {}, M = mind()?.npc || {}; return Object.entries(L).filter(([id, p]) => p && p.name && !p.hidden).map(([id, p]) => ({ id, name: p.name, role: p.role || '', trait: p.trait || '', likes: p.likes || '', met: !!(M[id]?.met || M[id]?.talks), talks: M[id]?.talks || 0 })) }
  const pplPic = p => `<img class="cx-pic" src="assets/portraits/${esc(p.id)}-neutral.webp" alt="" onerror="this.outerHTML='<span class=&quot;cx-pic q&quot;>☺</span>'">`;
  function tabPpl() {
    const list = people(); if (!list.length) return '<div class="cx-hold">ยังไม่มีข้อมูลผู้คนในหน้านี้</div>';
    return tiles(list, p => p.met, st.pick,
      (p, ok, on) => `<button class="cx-t ${on ? 'on' : ''} ${ok ? '' : 'lock'}" data-pick="${esc(p.id)}">${ok ? pplPic(p) : '<span class="cx-pic q">?</span>'}<b>${ok ? esc(p.name) : '???'}</b><small>${ok ? esc(p.role) : ''}</small></button>`,
      (p, ok) => ok ? `${pplPic(p).replace('cx-pic', 'cx-pic cx-big')}<h3>${esc(p.name)}</h3><div><span class="cx-chip">${esc(p.role)}</span><span class="cx-chip">คุยแล้ว ${p.talks} ครั้ง</span></div>${p.trait ? `<p>${esc(p.trait)}</p>` : ''}${p.likes ? `<p class="cx-muted">ชอบ: ${esc(p.likes)}</p>` : ''}` : '<h3>???</h3><p class="cx-muted">ยังไม่เคยคุย — ทักทายคนในหมู่บ้านแล้วจะบันทึกให้เอง</p>',
      'ผู้คนในหมู่บ้าน');
  }
  function tabPlc() {
    const b = book(), list = [['fernvale', { name: 'หมู่บ้านเฟิร์นเวล', day: 1, home: 1 }], ...Object.entries(b?.plc || {}).filter(([id]) => id !== 'fernvale')];
    return `<p class="cx-prog">สถานที่ที่ไปถึงแล้ว <b>${list.length}</b> · เดินทางบนแผนที่โลกแล้วเมืองที่ถึงจะบันทึกให้เอง</p><div class="cx-grid" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr))">${list.map(([id, v]) => `<div class="cx-t" style="min-height:0;cursor:default"><span class="cx-pic q" style="height:44px">${v.home ? '🏠' : '🏘'}</span><b>${esc(v.name || id)}</b><small>${v.home ? 'บ้านเกิด' : 'ไปถึงครั้งแรก วันที่ ' + esc(v.day || '?')}</small></div>`).join('')}</div>`;
  }
  function tabTtl() {
    const T = root.Titles, g = G(); if (!T?.view || !g) return '<div class="cx-hold">ยังไม่มีข้อมูลฉายา</div>';
    const v = T.view(g);
    return `<p class="cx-prog">ฉายาที่ได้ <b>${v.earned}</b> / ${v.total}${v.secretLeft ? ` · ฉายาลับที่ยังไม่พบ ${v.secretLeft}` : ''} · สวมได้ ${v.slots} ช่อง (จัดที่ ตัวละคร › ตัวตน)</p><div class="cx-grid" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">${v.rows.map(r => r.got ? `<div class="cx-t" style="min-height:0;cursor:default;align-items:flex-start;text-align:left"><b>${esc(r.icon)} ${esc(r.name)}${r.on ? ' · สวมอยู่' : ''}</b><small>${esc(r.fx || '')}</small>${r.story ? `<small>${esc(r.story)}</small>` : ''}<small>ได้วันที่ ${esc(r.day || '?')}</small></div>` : `<div class="cx-t lock" style="min-height:0;cursor:default"><b>???</b><small>ฉายาระดับ ${esc(r.tier)}</small></div>`).join('')}</div>`;
  }
  function tabLes() {
    let L = []; try { L = (root.Story || root.parent?.Story)?.lessons?.() || [] } catch (e) { }
    L = L.filter(x => x.title);
    if (!L.length) return '<div class="cx-hold">ยังไม่มีบทเรียน — บทเรียนจะขึ้นระหว่างบทนำ แล้วเก็บไว้ที่นี่ให้อ่านย้อนหลัง</div>';
    const sel = L.find(x => x.id === st.pick) || L[0];
    return `<p class="cx-prog">บทเรียนที่เปิดแล้ว <b>${L.length}</b></p><div class="cx-cg"><div class="cx-grid" style="grid-template-columns:1fr">${L.map(x => `<button class="cx-t ${x.id === sel.id ? 'on' : ''}" style="min-height:0;flex-direction:row;justify-content:flex-start" data-pick="${esc(x.id)}">📘 <b>${esc(x.title)}</b></button>`).join('')}</div><div class="cx-d"><h3>📘 ${esc(sel.title)}</h3>${(sel.lines || []).map(t => `<p>${esc(t)}</p>`).join('')}</div></div>`;
  }
  const BODY = { el: tabEl, mon: tabMon, card: tabCard, item: tabItem, ppl: tabPpl, plc: tabPlc, ttl: tabTtl, les: tabLes };

  function render() {
    const d = document.getElementById('codexUI'); if (!d) return;
    const body = HOLD.has(st.tab) ? '<div class="cx-hold">🚧 กำลังสร้าง — หมวดนี้พักไว้ก่อน</div>' : BODY[st.tab]();
    d.innerHTML = `<div class="cx-pn" role="dialog" aria-modal="true" aria-label="สารานุกรม"><button class="cx-x" data-act="close" aria-label="ปิด" title="ปิด">✕</button>
      <div class="cx-rib"><b>สารานุกรม</b></div>
      <div class="cx-tabs">${TABS.map(t => `<button class="cx-tab ${t[0] === st.tab ? 'on' : ''} ${HOLD.has(t[0]) ? 'hold' : ''}" data-tab="${t[0]}">${t[1]}</button>`).join('')}</div>
      ${body}<div class="cx-foot"><button class="cx-btn" data-act="close">ปิด</button></div></div>`;
  }
  function close() { document.getElementById('codexUI')?.remove(); removeEventListener('keydown', key, true) }
  function key(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() } }
  function open(tab) {
    if (!G()) return false; css(); sync(); document.getElementById('codexUI')?.remove();
    st = { tab: BODY[tab] ? tab : 'el', pick: null };
    const d = document.createElement('div'); d.id = 'codexUI'; document.body.append(d); addEventListener('keydown', key, true);
    d.onclick = e => {
      const t = e.target; if (t === d) return close();
      const b = t.closest('[data-act],[data-tab],[data-pick]'); if (!b) return; const D = b.dataset;
      if (D.act === 'close') return close();
      if (D.tab) { if (HOLD.has(D.tab)) return; st.tab = D.tab; st.pick = null }
      if (D.pick) st.pick = D.pick;
      render();
    };
    render(); try { d.querySelector('.cx-tab.on')?.focus({ preventScroll: true }) } catch (e) { }   /* v98.1427 · opened from the village frame: focus stayed in the iframe, so Esc never reached this window */
    return true;
  }
  root.CodexUI = { open, close, see, sync, _render: render };
})(globalThis);
