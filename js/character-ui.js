/* v98.1415 · หน้าตัวละครแบบ VA (TODO §60 U1) — ภาพตัวอย่าง docs/mockups/ui-character-job-codex.html
   CharacterUI.open(tab?) · แถบทุกคนในทีม + แท็บ ภาพรวม · สเตตัส · อุปกรณ์ · การ์ดเด่น · คราฟต์ · ตัวตน
   ข้อมูลจริง: Progression (heroCombat / JOBS / LEVEL_CARDS) · s.village.character · s.village.party · s.inventory + s.equipped · Titles · StarterKit sigLevel
   ไม่เขียนเซฟเอง: ใช้ allocateStat() / save() ของหน้าเกมเหมือนเดิม · DOM/CSS ล้วน (กฎ WebGL-only: ไม่มี canvas 2D) */
(function (root) {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const G = () => { try { return typeof s !== 'undefined' ? s : root.WorldState?.game?.() } catch (e) { return root.WorldState?.game?.() } };
  const P = () => root.Progression;
  const TABS = [['ov', 'ภาพรวม'], ['st', 'สเตตัส'], ['eq', 'อุปกรณ์'], ['sg', 'การ์ดเด่น'], ['cr', 'คราฟต์'], ['id', 'ตัวตน'], ['bk', 'สมุดสหาย']];
  const WEAPON_KINDS = ['knife', 'sword', 'axe', 'hammer', 'staff', 'bow', 'spear', 'rapier', 'tome'];
  const KIND_TH = { knife: 'มีด', sword: 'ดาบ', axe: 'ขวาน', hammer: 'ค้อน', staff: 'ไม้เท้า', bow: 'ธนู', spear: 'หอก', rapier: 'เรเพียร์', tome: 'ตำรา' };
  let st = { who: 'hero', tab: 'ov', pick: null, pickA: null };

  function css() {
    if (document.getElementById('charUiCss')) return; const e = document.createElement('style'); e.id = 'charUiCss';
    e.textContent = `#charUI{position:fixed;inset:0;z-index:2050;display:grid;place-items:center;background:#05080dcc;backdrop-filter:blur(3px);font:15px/1.5 AgThai,VillageThai,"Noto Sans Thai",system-ui,sans-serif;color:#493019}
#charUI *{box-sizing:border-box}
#charUI .cu-bk{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px}#charUI .cu-bkp h4 small{font-weight:400;color:#765a36}
#charUI .cu-ax{position:relative;height:10px;margin:8px 7px 10px;border-radius:99px;background:linear-gradient(90deg,#8e3b2e,#d9b98a 50%,#5d8a4a);border:1px solid #8b6a3a}#charUI .cu-ax u{position:absolute;top:-3px;width:2px;height:14px;margin-left:-1px;background:#6b4c25}#charUI .cu-ax i{position:absolute;top:-5px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:#ffe29a;border:2px solid #4a2f12}
#charUI .cu-warn{margin:4px 0;color:#8e2f20;font-weight:700}#charUI .cu-bs{display:grid;gap:3px;margin-bottom:6px}#charUI .cu-bs span{padding:2px 8px;border-radius:6px;font-size:13.5px;color:#765a36;background:#0000000d}#charUI .cu-bs span.on{color:#24400f;background:#cfe0a4;font-weight:700}
#charUI .cu-tt{display:grid;grid-template-columns:74px 1fr;gap:8px;padding:5px 0;border-top:1px dashed #c4a26c}#charUI .cu-tt em{font-style:normal;color:#765a36}#charUI .cu-tt small{color:#765a36}#charUI .cu-tt q{display:block;font-size:13.5px;color:#5c4424}
#charUI .cu-pn{position:relative;width:min(1060px,calc(100vw - 16px));max-height:calc(100dvh - 12px);overflow:auto;padding:12px 14px 10px;border:34px solid transparent;border-image:url(assets/ui/va-frame.webp) 128 fill/34px/0 stretch;filter:drop-shadow(0 14px 26px #000a)}
#charUI .cu-rib{display:flex;justify-content:center;margin:-6px 0 8px}#charUI .cu-rib b{min-width:240px;text-align:center;padding:9px 46px 12px;background:url(assets/ui/va-ribbon.webp) center/100% 100% no-repeat;color:#fff3d6;font-size:21px;text-shadow:0 2px 2px #4a1208}
#charUI .cu-x:hover{transform:scale(1.12)}
#charUI .cu-x{position:absolute;right:0;top:-6px;width:40px;height:40px;min-height:0;padding:0;margin:0;border:0;border-radius:0;font-size:0;color:transparent;background:url(assets/ui/close-x.webp) center/contain no-repeat;box-shadow:none;cursor:pointer;filter:drop-shadow(0 1px 2px #0008);transition:transform .12s}
#charUI .cu-who{display:flex;gap:8px;margin:0 0 10px;flex-wrap:wrap}
#charUI .cu-mem{display:flex;gap:8px;align-items:center;padding:4px 12px 4px 4px;border:1px solid #ad874d;border-radius:999px;background:linear-gradient(#f7e6bd,#e4cb97);cursor:pointer;color:#765a36;font:inherit}
#charUI .cu-mem img,#charUI .cu-mem i{width:38px;height:38px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid #8b6a3a;background:#2a2218}
#charUI .cu-mem.on{background:linear-gradient(#fff6dc,#ffe6a2);color:#3e2913;font-weight:700;box-shadow:0 0 0 2px #d4a34e}#charUI .cu-mem small{display:block;font-weight:400;font-size:11.5px;color:#765a36;line-height:1.1;text-align:left}
#charUI .cu-cg{display:grid;grid-template-columns:250px 1fr;gap:14px}
#charUI .cu-port{position:relative;border:3px solid #8b6a3a;border-radius:10px;overflow:hidden;background:#2a2218;aspect-ratio:3/4}#charUI .cu-port img{width:100%;height:100%;object-fit:cover;object-position:top}
#charUI .cu-lvl{position:absolute;left:8px;top:8px;padding:2px 10px;border-radius:999px;background:#3a2408e6;color:#ffe29a;font-weight:700;border:1px solid #d4a34e}
#charUI .cu-jobt{position:absolute;right:8px;bottom:8px;display:flex;gap:6px;align-items:center;padding:3px 10px 3px 4px;border-radius:999px;background:#1b130ae6;color:#fff3d6;font-size:13px;border:1px solid #d4a34e}
#charUI .cu-seal{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--c,#8a9a6a);color:#fff8e8;border:2px solid #1a140c;font-size:14px}
#charUI .cu-tabs{display:flex;gap:4px;flex-wrap:wrap;margin:0 0 8px;border-bottom:2px solid #ad874d88}
#charUI .cu-tab{padding:7px 14px 6px;border:1px solid #ad874d;border-bottom:none;border-radius:8px 8px 0 0;background:linear-gradient(#f7e6bd,#e4cb97);color:#765a36;cursor:pointer;font:inherit}
#charUI .cu-tab.on{background:linear-gradient(#fff6dc,#ffe6a2);color:#3e2913;font-weight:700;transform:translateY(2px);box-shadow:0 2px #ffe6a2}
#charUI .cu-card{border:1px solid #a5804b88;border-radius:8px;background:#fff5d588;padding:10px 12px;margin-bottom:8px}#charUI .cu-card h4{margin:0 0 6px;font-size:14px;color:#6a4620}
#charUI .cu-chip{display:inline-flex;gap:6px;align-items:baseline;margin:2px 4px 2px 0;padding:3px 9px;border-radius:999px;border:1px solid #ad874d;background:linear-gradient(#fff3d6,#ead5aa);font-size:13px}#charUI .cu-chip b{color:#3e2913;font-size:15px}#charUI .cu-chip.up b{color:#2f6a22}
#charUI .cu-bar{height:9px;border-radius:5px;background:#5a3c1a33;border:1px solid #8b6a3a77;overflow:hidden}#charUI .cu-bar i{display:block;height:100%;background:linear-gradient(#f7d874,#d49a30)}#charUI .cu-bar.hp i{background:linear-gradient(#8fdc7e,#4a9a3c)}#charUI .cu-bar.sta i{background:linear-gradient(#f0d36e,#caa22e)}
#charUI .cu-muted{color:#765a36;font-size:13px}#charUI .cu-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}#charUI .cu-row{display:flex;gap:10px;align-items:center}#charUI .cu-grow{flex:1;min-width:0}
#charUI .cu-btn{border:8px solid transparent;border-image:url(assets/ui/battle-btn.webp) 14 fill/8px stretch;background:none;color:#fff3d6;font:700 15px/1.3 inherit;padding:6px 16px;cursor:pointer;text-shadow:0 1px 2px #000a}
#charUI .cu-btn.hot{border-image-source:url(assets/ui/battle-btn-hot.webp);color:#3a2408;text-shadow:0 1px #fff7}#charUI .cu-btn:disabled{opacity:.5;cursor:default}
#charUI .cu-foot{display:flex;gap:10px;justify-content:flex-end;margin-top:10px}
#charUI .cu-stat{display:grid;grid-template-columns:30px 1fr auto auto;gap:8px;align-items:center;padding:7px 0;border-bottom:1px dashed #ad874d77}#charUI .cu-stat:last-child{border:0}#charUI .cu-stat small{display:block;color:#765a36;font-size:12.5px}
#charUI .cu-plus{width:30px;height:30px;border-radius:7px;border:1px solid #8b5a1f;background:linear-gradient(#f4d68e,#d4a34e);color:#3e2810;font:700 18px/1 inherit;cursor:pointer}#charUI .cu-plus:disabled{opacity:.45;cursor:default}
#charUI .cu-slot{display:flex;gap:9px;align-items:center;padding:8px 10px;border:1px solid #ad874d;border-radius:8px;background:linear-gradient(#fff3d6dd,#ead5aaa6);cursor:pointer;text-align:left;font:inherit;color:inherit;width:100%;margin-bottom:6px}
#charUI .cu-slot.on{background:linear-gradient(#ffe9aa,#e7c47c);box-shadow:inset 4px 0 #8a5222,0 0 0 2px #b783314d}#charUI .cu-slot.cu-empty{border-style:dashed;opacity:.62;cursor:default}#charUI .cu-slot small{display:block;color:#765a36;font-size:12px}
#charUI .cu-ico{flex:none;width:44px;height:44px;border-radius:7px;border:2px solid #6b4a1e;background:#2a2218 center/cover;display:grid;place-items:center;font-size:22px;color:#ffe29a}
#charUI .cu-tag{display:inline-block;padding:1px 8px;border-radius:999px;background:#d4a34e;color:#3a2408;font-size:12px;font-weight:700;margin-right:4px}
#charUI table.cu-cmp{width:100%;border-collapse:collapse;font-size:14px}#charUI .cu-cmp th{font-weight:400;color:#765a36;text-align:right;padding:3px 8px;border-bottom:1px solid #ad874d77;font-size:12.5px}#charUI .cu-cmp th:first-child,#charUI .cu-cmp td:first-child{text-align:left}#charUI .cu-cmp td{padding:5px 8px;text-align:right;border-bottom:1px dashed #ad874d55}
#charUI .cu-d.up{color:#2f6a22;font-weight:700}#charUI .cu-d.dn{color:#9b3a1c;font-weight:700}#charUI .cu-d.eq{color:#9a8a6a}
#charUI .cu-cc{display:flex;gap:10px;padding:8px;border:1px solid #ad874d;border-radius:8px;background:#fff5d5aa;margin-bottom:6px}#charUI .cu-cc img{flex:none;width:84px;height:84px;object-fit:cover;border-radius:6px;border:2px solid #6b4a1e}#charUI .cu-cc h5{margin:0;font-size:15px}#charUI .cu-cc p{margin:2px 0 4px;font-size:13px;color:#765a36}
#charUI .cu-orb{width:30px;height:30px;object-fit:contain;vertical-align:middle}
@media(max-width:820px){#charUI .cu-cg,#charUI .cu-two{grid-template-columns:1fr}#charUI .cu-pn{border-width:24px;border-image-width:24px}#charUI .cu-port{aspect-ratio:4/3;max-height:240px}}`;
    document.head.append(e);
  }

  /* ---------- data ---------- */
  const isFemale = () => { try { return (root.HeroVariant?.get?.() || localStorage.getItem('projectA.heroVariant')) === 'female' } catch (e) { return false } };
  const heroName = g => g?.village?.heroName || (isFemale() ? 'น้องสาว' : 'พี่ชาย');
  const team = g => { const v = g.village || {}; const P_ = P(), lv = P_.heroLevel(g), j = P_.jobsOf(g).job;
    const list = [{ id: 'hero', name: heroName(g), sub: 'Lv.' + lv + ' · ' + (P_.className?.(g) || P_.JOBS[j]?.name || ''), pic: 'assets/portraits/hero-' + (isFemale() ? 'female' : 'male') + '-neutral.webp' }];
    for (const m of (v.party || [])) { const sib = m.key === 'sib'; list.push({ id: 'ally:' + m.key, name: sib ? (v.siblingName || m.name || (isFemale() ? 'พี่ชาย' : 'น้องสาว')) : (m.name || m.key), sub: 'Lv.' + (m.level || 1) + ' · ' + P_.className(P_.personOf(g, m.key)), pic: 'assets/portraits/' + (sib ? 'hero-' + (isFemale() ? 'male' : 'female') : m.key) + '-neutral.webp', m }) }
    return list };
  const cardName = id => root.TacticsDecks?.COMBAT?.[id]?.name || id;
  const cardArt = id => 'assets/cards/tactic-' + id + '.webp';
  const weaponOf = w => w ? (KIND_TH[w.kind] || w.kind || '') + ' ' + (P().starText?.(w, P().recipes) || '') : 'มือเปล่า';
  const combatWith = (g, equippedId, armorId, trinketId) => { const old = g.equipped, oa = g.equippedArmor, ot = g.equippedTrinket; g.equipped = equippedId; if (armorId !== undefined) g.equippedArmor = armorId; if (trinketId !== undefined) g.equippedTrinket = trinketId; try { return P().heroCombat(g, P().recipes) } finally { g.equipped = old; g.equippedArmor = oa; g.equippedTrinket = ot } };
  const chip = (a, b, c = '') => `<span class="cu-chip ${c}">${a} <b>${b}</b></span>`;
  const pct = c => Math.round(15 + (c.crit || 0) * 100) + '%';

  /* ---------- left column ---------- */
  function left(g, me) {
    if (!me.m) { const Pg = P(), lv = Pg.heroLevel(g), c = g.village.character, need = Pg.heroNeed(lv), co = Pg.heroCombat(g, Pg.recipes), J = Pg.JOBS[Pg.jobsOf(g).job] || Pg.JOBS.adventurer;
      return `<div><div class="cu-port"><img src="${me.pic}" alt=""><span class="cu-lvl">Lv.${lv}</span><span class="cu-jobt"><span class="cu-seal" style="--c:${J.col}">${J.icon}</span>${esc(J.name)}</span></div>
        <div class="cu-muted" style="margin:8px 0 3px">ประสบการณ์ ${c.xp} / ${need}</div><div class="cu-bar"><i style="width:${Math.min(100, c.xp / need * 100)}%"></i></div>
        <div class="cu-muted" style="margin:8px 0 3px">ϟ แรงในสนามรบ <b>${co.stMax}</b></div><div class="cu-bar sta"><i style="width:100%"></i></div></div>` }
    const m = me.m, need = P().allyNeed(m.level || 1);
    return `<div><div class="cu-port"><img src="${me.pic}" alt="" onerror="this.style.display='none'"><span class="cu-lvl">Lv.${m.level || 1}</span></div>
      <div class="cu-muted" style="margin:8px 0 3px">ประสบการณ์ ${m.xp || 0} / ${need}</div><div class="cu-bar"><i style="width:${Math.min(100, (m.xp || 0) / need * 100)}%"></i></div>
      <div class="cu-muted" style="margin:8px 0 3px">♥ HP <b>${m.hp ?? '-'} / ${m.max ?? '-'}</b></div><div class="cu-bar hp"><i style="width:${Math.min(100, (m.hp || 0) / (m.max || 1) * 100)}%"></i></div></div>` }

  /* ---------- tabs ---------- */
  function tabOv(g, me) {
    if (me.m) { const m = me.m; return `<div class="cu-card"><h4>พลังในสนามรบ</h4>${chip('♥ HP สูงสุด', m.max ?? '-')}${chip('⚔ โจมตีเพิ่ม', '+' + P().allyAtk(m))}${chip('Lv.', m.level || 1)}${(() => { const A = P().allyArmor?.(g, m, P().recipes); return A?.item ? chip('⛨ เกราะ', '+' + A.armor) + (A.hp ? chip('♥ HP จากเกราะ', '+' + A.hp) : '') : '' })()}</div><div class="cu-card cu-muted">เพื่อนร่วมทีมโตจากการต่อสู้ (HP +ต่อเลเวล · โจมตี +1 ต่อเลเวล) · สวมเกราะได้ 1 ชิ้น (แท็บอุปกรณ์)</div><div class="cu-card"><h4>อาชีพ</h4>${(() => { const Pg = P(), p = Pg.personOf(g, m.key), j = Pg.JOBS[Pg.jobLines(p)[0]]; return `<div class="cu-row"><span class="cu-seal" style="--c:${j.col};width:38px;height:38px;font-size:19px">${j.icon}</span><div class="cu-grow"><b>${esc(Pg.className(p))}</b><div class="cu-muted">${esc(j.desc)}</div></div><button class="cu-btn" data-act="jobs" data-person="${esc(m.key)}" style="padding:2px 10px">เปลี่ยน</button></div>` })()}</div>` }
    const Pg = P(), lv = Pg.heroLevel(g), co = Pg.heroCombat(g, Pg.recipes), w = Pg.equipped(g), next = Object.keys(Pg.LEVEL_CARDS).map(Number).find(n => n > lv), j = Pg.JOBS[Pg.jobsOf(g).job], sg = g.village.sigLevel || 0;
    const nc = next ? Pg.LEVEL_CARDS[next][0] : null, sigId = isFemale() ? 'sigLightF' : 'sigLightM';
    return `<div class="cu-card"><h4>พลังในสนามรบ</h4>${chip('♥ HP สูงสุด', Pg.heroMaxHp(lv))}${chip('ϟ แรง', co.stMax)}${chip('⚔ การ์ดอาวุธ', '+' + co.power, co.power > 0 ? 'up' : '')}${chip('✧ การ์ดธาตุ', '+' + co.spell)}${chip('⛨ เกราะ', co.armor)}${chip('✦ คริติคอล', pct(co))}
      <div class="cu-muted" style="margin-top:6px">อาวุธ: <b>${esc(weaponOf(w))}</b></div></div>
      <div class="cu-two"><div class="cu-card"><h4>อาชีพ</h4><div class="cu-row"><span class="cu-seal" style="--c:${j.col};width:38px;height:38px;font-size:19px">${j.icon}</span><div class="cu-grow"><b>${esc(Pg.className(g))}</b><div class="cu-muted">${esc(j.desc)}</div></div><button class="cu-btn" data-act="jobs" style="padding:2px 10px">เปลี่ยน</button></div></div>
      <div class="cu-card"><h4>ท่าเด่น</h4>${sg ? `<div class="cu-row"><img src="${cardArt(sigId)}" alt="" style="width:54px;height:54px;border-radius:6px;border:2px solid #6b4a1e;object-fit:cover"><div class="cu-grow"><b>${esc(cardName(sigId))}</b></div><button class="cu-btn" data-tab="sg" style="padding:2px 10px">ดูทั้งหมด</button></div>` : '<div class="cu-muted">ยังไม่ปลดจากเรื่อง</div>'}</div></div>
      <div class="cu-two"><div class="cu-card"><h4>${next ? 'เลเวลถัดไป · Lv.' + next : 'เลเวลสูงสุดของการ์ดเลเวล'}</h4>${nc ? `<div class="cu-row"><img src="${cardArt(nc.id)}" alt="" style="width:54px;height:54px;border-radius:6px;border:2px solid #6b4a1e;object-fit:cover"><div><b>${esc(cardName(nc.id))}</b><div class="cu-muted">การ์ดใหม่ · +2 แต้มสเตตัส</div></div></div>` : '<div class="cu-muted">ได้การ์ดจากเลเวลครบแล้ว</div>'}</div>
      <div class="cu-card"><h4>เรื่องราวของตัวนี้</h4><div class="cu-muted">ศึกที่ชนะ <b>${g.village.battles || 0}</b> · ศัตรูที่ล้ม <b>${g.village.kills || 0}</b></div></div></div>` }
  function tabSt(g, me) {
    if (me.m) return '<div class="cu-card cu-muted">เพื่อนร่วมทีมไม่มีแต้มสเตตัส</div>';
    const c = g.village.character, S = root.STATS || (typeof STATS !== 'undefined' ? STATS : {});
    return `<div class="cu-card"><h4>แต้มที่ใช้ได้ <b>${c.points}</b> <span class="cu-muted">· ได้ +2 ต่อเลเวล</span></h4>${Object.entries(S).map(([k, t]) => `<div class="cu-stat"><span>${t.icon}</span><span><b>${esc(t.name)}</b><small>${esc(t.description)}</small></span><b>${c.stats[k]}</b><button class="cu-plus" data-stat="${k}" ${c.points < 1 || g.mode === 'battle' ? 'disabled' : ''}>+</button></div>`).join('')}</div>` }
  function tabEq(g, me) {
    if (me.m) return allyArmorBlock(g, P(), me.m);
    const Pg = P(), inv = (g.inventory || []).filter(x => WEAPON_KINDS.includes(x.kind)), cur = g.equipped, pick = st.pick != null && inv.some(x => x.id === st.pick) ? st.pick : cur;
    const T = root.Titles, tv = T ? (T.view(g).rows || []).filter(r => r.got) : [], on = tv.filter(r => r.on), slots = T?.slots ? T.slots(g) : on.length || 1;
    const a = combatWith(g, cur), b = combatWith(g, pick), dTxt = d => d > 0 ? '▲ +' + d : d < 0 ? '▼ ' + Math.abs(d) : '—', dCls = d => d > 0 ? 'up' : d < 0 ? 'dn' : 'eq', pctF = v => Math.round(15 + v * 100) + '%',
      row = (n, x, y, f) => `<tr><td>${n}</td><td><b>${f(x)}</b></td><td>→</td><td><b>${f(y)}</b></td><td class="cu-d ${dCls(y - x)}">${dTxt(y - x)}</td></tr>`;
    const weapons = inv.length ? inv.map(w => `<button class="cu-slot ${w.id === pick ? 'on' : ''}" data-pick="${esc(w.id)}"><span class="cu-ico">${w.kind === 'hammer' ? '🔨' : w.kind === 'knife' ? '🔪' : '🗡'}</span><span class="cu-grow"><b>${esc(weaponOf(w))}</b> ${w.id === cur ? '<span class="cu-tag">สวมอยู่</span>' : ''}<small>โจมตี +${Pg.weaponAtk(w, Pg.recipes)}${Pg.recipeText(Pg.recipes?.[w.recipe]) ? ' · ' + Pg.recipeText(Pg.recipes[w.recipe]) : ''}${w.affix ? ' · ' + esc(w.affix) : ''}</small></span></button>`).join('') : '<div class="cu-muted">ยังไม่มีอาวุธในกระเป๋า</div>';
    const critRow = row('✦ คริติคอล', a.crit, b.crit, pctF).replace(/(<td class="cu-d [a-z]+">)[^<]*/, (m, h) => h + dTxt(Math.round((b.crit - a.crit) * 100)) + (b.crit === a.crit ? '' : '%'));
    return `<div class="cu-two" style="grid-template-columns:250px 1fr"><div><h4 style="margin:0 0 6px">สวมใส่อยู่</h4>
      <div class="cu-slot on" style="cursor:default"><span class="cu-ico">⚔</span><span><b>อาวุธ</b><small>${esc(weaponOf(Pg.equipped(g)))}</small></span></div>
      ${(() => { const O = Pg.offhandBonus(g, Pg.recipes); return O.item ? `<div class="cu-slot" style="cursor:default"><span class="cu-ico">${offIcon(O.item)}</span><span><b>มือรอง</b><small>${esc(offName(O.item))} · ${esc(Pg.offhandText(O))}</small></span></div>` : `<div class="cu-slot cu-empty"><span class="cu-ico">✋</span><span><b>มือรอง</b><small>${Pg.offhandFree(g) ? 'ว่าง · ถือโล่ ลูกแก้ว ตำรา หรืออาวุธเล่มที่สอง' : 'อาวุธนี้ใช้สองมือ'}</small></span></div>` })()}
      ${Array.from({ length: Math.max(slots, 1) }, (_, i) => on[i] ? `<div class="cu-slot" style="cursor:default"><span class="cu-ico">${esc(on[i].icon)}</span><span><b>ฉายา ช่อง ${i + 1}</b><small>${esc(on[i].name)} · ${esc(on[i].fx)}</small></span></div>` : `<div class="cu-slot cu-empty"><span class="cu-ico">＋</span><span><b>ฉายา ช่อง ${i + 1}</b><small>ว่าง · จัดที่แท็บตัวตน</small></span></div>`).join('')}
      ${(() => { const A = Pg.armorBonus(g, Pg.recipes); return A.item ? `<div class="cu-slot" style="cursor:default"><span class="cu-ico">🛡</span><span><b>เกราะ</b><small>${esc(armName(A.item))} · เกราะ +${A.armor}${A.hp ? ' · HP +' + A.hp : ''}</small></span></div>` : '<div class="cu-slot cu-empty"><span class="cu-ico">🛡</span><span><b>เกราะ</b><small>ว่าง · ตีเกราะที่โรงตีเหล็ก</small></span></div>' })()}
      ${(() => { const T = Pg.trinketBonus(g, Pg.recipes); return T.item ? `<div class="cu-slot" style="cursor:default"><span class="cu-ico">💍</span><span><b>เครื่องประดับ</b><small>${esc(armName(T.item))} · ${esc(trinketFx(Pg.recipes?.[T.item.recipe]))}</small></span></div>` : '<div class="cu-slot cu-empty"><span class="cu-ico">💍</span><span><b>เครื่องประดับ</b><small>ว่าง · ทำที่โรงตีเหล็ก</small></span></div>' })()}</div>
      <div><h4 style="margin:0 0 6px">เลือกอาวุธ (ในกระเป๋า)</h4>${weapons}
      <div class="cu-card"><h4>เทียบพลัง</h4><table class="cu-cmp"><tr><th></th><th>ตอนนี้</th><th></th><th>ถ้าสวม</th><th>ผลต่าง</th></tr>
      ${row('⚔ การ์ดอาวุธ', a.power, b.power, v => '+' + v)}${row('✧ การ์ดธาตุ', a.spell, b.spell, v => '+' + v)}${critRow}${row('⛨ เกราะ', a.armor, b.armor, v => v)}</table></div></div></div>
      ${offhandBlock(g, Pg)}
      ${armorBlock(g, Pg)}
      ${trinketBlock(g, Pg)}
      <div class="cu-foot"><button class="cu-btn hot" data-equip="${esc(pick || '')}" ${!pick || pick === cur ? 'disabled' : ''}>${pick === cur ? 'สวมอาวุธอยู่แล้ว' : 'สวมอาวุธ'}</button></div>` }
  const armName = it => { const r = P().recipes?.[it.recipe]; return r?.name || 'เกราะ' };
  function armorBlock(g, Pg) {
    const arms = (g.inventory || []).filter(x => x.kind === 'armor'); const curA = g.equippedArmor ?? null;
    const pickA = st.pickA !== null && arms.some(x => x.id === st.pickA) ? st.pickA : curA;
    const a = combatWith(g, g.equipped, curA), b = combatWith(g, g.equipped, pickA);
    const d = (x, y) => { const k = y - x; return `<td class="cu-d ${k > 0 ? 'up' : k < 0 ? 'dn' : 'eq'}">${k > 0 ? '▲ +' + k : k < 0 ? '▼ ' + Math.abs(k) : '—'}</td>` };
    const list = arms.length ? arms.map(x => { const r = Pg.recipes?.[x.recipe] || {}; return `<button class="cu-slot ${x.id === pickA ? 'on' : ''}" data-picka="${esc(x.id)}"><span class="cu-ico">🛡</span><span class="cu-grow"><b>${esc(armName(x))}</b> ${x.id === curA ? '<span class="cu-tag">สวมอยู่</span>' : wornTag(g, x.id)}<small>เกราะ +${r.armor || 0}${r.ahp ? ' · HP +' + r.ahp : ''}${r.tspell ? ' · การ์ดธาตุ +' + r.tspell : ''}${r.tst ? ' · แรง +' + r.tst : ''}</small></span></button>` }).join('') : '<div class="cu-muted">ยังไม่มีเกราะในกระเป๋า — ตีที่โรงตีเหล็ก (ช่างตี Lv.1 ขึ้นไป)</div>';
    return `<div class="cu-card"><h4>เกราะ (ช่องเดียว · ไม่มีธาตุ)</h4>${list}${arms.length ? `<table class="cu-cmp"><tr><th></th><th>ตอนนี้</th><th></th><th>ถ้าสวม</th><th>ผลต่าง</th></tr><tr><td>⛨ เกราะ</td><td><b>${a.armor}</b></td><td>→</td><td><b>${b.armor}</b></td>${d(a.armor, b.armor)}</tr><tr><td>♥ HP ในสนามรบ</td><td><b>+${a.hpMod}</b></td><td>→</td><td><b>+${b.hpMod}</b></td>${d(a.hpMod, b.hpMod)}</tr></table><div class="cu-foot"><button class="cu-btn" data-equipa="none" ${curA == null ? 'disabled' : ''}>ถอดเกราะ</button><button class="cu-btn hot" data-equipa="${esc(pickA ?? '')}" ${pickA == null || pickA === curA ? 'disabled' : ''}>${pickA === curA && pickA != null ? 'สวมเกราะอยู่แล้ว' : 'สวมเกราะ'}</button></div>` : ''}</div>`;
  }
  /* v98.1673 · มือรอง: โล่ · ลูกแก้ว · ตำรา · อาวุธมือเดียวเล่มที่สอง — กติกาอยู่ที่ js/progression.js offhandOk / offhandGives */
  const offIcon = it => it.kind === 'offhand' ? root.gearIcon?.(it.recipe) || '🛡' : it.kind === 'tome' ? '📖' : it.kind === 'knife' ? '🔪' : '🗡';
  const offName = it => it.kind === 'offhand' ? armName(it) : (P().recipes?.[it.recipe]?.name || KIND_TH[it.kind] || it.kind) + ' ' + (P().starText?.(it, P().recipes) || '');
  function offhandBlock(g, Pg) {
    const head = '<h4>มือรอง (ช่องเดียว)</h4>'; if (!Pg.offhandFree(g)) return `<div class="cu-card">${head}<div class="cu-muted">ใช้ได้เมื่ออาวุธหลักเป็นมีด ดาบ หรือเรเปียร์ · อาวุธอื่นต้องถือสองมือ</div></div>`;
    const its = (g.inventory || []).filter(x => Pg.offhandOk(g, x)), cur = Pg.offhandItem(g)?.id ?? null, pk = st.pickO != null && its.some(x => x.id === st.pickO) ? st.pickO : cur;
    const withOff = id => { const o = g.equippedOff; g.equippedOff = id; try { return Pg.heroCombat(g, Pg.recipes) } finally { g.equippedOff = o } }, a = withOff(cur), b = withOff(pk);
    const d = (x, y) => { const k = y - x; return `<td class="cu-d ${k > 0 ? 'up' : k < 0 ? 'dn' : 'eq'}">${k > 0 ? '▲ +' + k : k < 0 ? '▼ ' + Math.abs(k) : '—'}</td>` }, row = (n, x, y, s = '+') => `<tr><td>${n}</td><td><b>${s}${x}</b></td><td>→</td><td><b>${s}${y}</b></td>${d(x, y)}</tr>`;
    const list = its.length ? its.map(x => `<button class="cu-slot ${x.id === pk ? 'on' : ''}" data-picko="${esc(x.id)}"><span class="cu-ico">${offIcon(x)}</span><span class="cu-grow"><b>${esc(offName(x))}</b> ${x.id === cur ? '<span class="cu-tag">ถืออยู่</span>' : ''}<small>${esc(Pg.offhandText(Pg.offhandGives(x, Pg.recipes)))}</small></span></button>`).join('') : '<div class="cu-muted">ยังไม่มีของที่ถือมือรองได้ — ตีโล่หรือลูกแก้วที่โรงตีเหล็ก หรือใช้มีด ดาบ เรเปียร์ ตำราอีกเล่ม</div>';
    return `<div class="cu-card">${head}${list}${its.length ? `<table class="cu-cmp"><tr><th></th><th>ตอนนี้</th><th></th><th>ถ้าถือ</th><th>ผลต่าง</th></tr>${row('⚔ การ์ดอาวุธ', a.power, b.power)}${row('✧ การ์ดธาตุ', a.spell, b.spell)}${row('🛡 การ์ดป้องกัน', a.guard, b.guard)}${row('⛨ เกราะ', a.armor, b.armor, '')}</table><div class="cu-muted">อาวุธเล่มที่สองและตำราให้ครึ่งหนึ่งของพลังตัวเอง (อย่างน้อย +1)</div><div class="cu-foot"><button class="cu-btn" data-equipo="none" ${cur == null ? 'disabled' : ''}>ปล่อยมือรอง</button><button class="cu-btn hot" data-equipo="${esc(pk ?? '')}" ${pk == null || pk === cur ? 'disabled' : ''}>${pk === cur && pk != null ? 'ถืออยู่แล้ว' : 'ถือมือรอง'}</button></div>` : ''}</div>`;
  }
  const trinketFx = r => r ? [r.tpow && 'การ์ดอาวุธ +' + r.tpow, r.tcrit && 'คริ +' + Math.round(r.tcrit * 100) + '%', r.tst && 'แรง +' + r.tst, r.ahp && 'HP +' + r.ahp, r.armor && 'เกราะ +' + r.armor, r.tspell && 'การ์ดธาตุ +' + r.tspell].filter(Boolean).join(' · ') : '';
  const wornTag = (g, id) => { const w = P().wornBy?.(g, id); if (!w || w === 'hero') return ''; const m = (g.village.party || []).find(p => p.key === w); return `<span class="cu-tag">${esc(m?.key === 'sib' ? (g.village.siblingName || m?.name || 'พี่น้อง') : (m?.name || w))} สวมอยู่</span>` };
  /* v98.1428 · เฟส 2 — เครื่องประดับของตัวเอก (ช่องเดียว · ไม่มีธาตุ) */
  function trinketBlock(g, Pg) {
    const its = (g.inventory || []).filter(x => x.kind === 'trinket'), cur = g.equippedTrinket ?? null, pk = st.pickT != null && its.some(x => x.id === st.pickT) ? st.pickT : cur;
    const a = combatWith(g, g.equipped, undefined, cur), b = combatWith(g, g.equipped, undefined, pk), pctF = v => Math.round(15 + v * 100) + '%';
    const d = (x, y, f = k => k) => { const k = y - x; return `<td class="cu-d ${k > 0 ? 'up' : k < 0 ? 'dn' : 'eq'}">${k > 0 ? '▲ +' + f(k) : k < 0 ? '▼ ' + f(Math.abs(k)) : '—'}</td>` };
    const row = (n, x, y, f = v => v, df) => `<tr><td>${n}</td><td><b>${f(x)}</b></td><td>→</td><td><b>${f(y)}</b></td>${d(x, y, df)}</tr>`;
    const list = its.length ? its.map(x => `<button class="cu-slot ${x.id === pk ? 'on' : ''}" data-pickt="${esc(x.id)}"><span class="cu-ico">💍</span><span class="cu-grow"><b>${esc(armName(x))}</b> ${x.id === cur ? '<span class="cu-tag">สวมอยู่</span>' : ''}<small>${esc(trinketFx(Pg.recipes?.[x.recipe]))}</small></span></button>`).join('') : '<div class="cu-muted">ยังไม่มีเครื่องประดับ — ทำที่โรงตีเหล็ก (ใช้ของจากการผจญภัย)</div>';
    return `<div class="cu-card"><h4>เครื่องประดับ (ช่องเดียว · ไม่มีธาตุ)</h4>${list}${its.length ? `<table class="cu-cmp"><tr><th></th><th>ตอนนี้</th><th></th><th>ถ้าสวม</th><th>ผลต่าง</th></tr>${row('⚔ การ์ดอาวุธ', a.power, b.power, v => '+' + v)}${row('✦ คริติคอล', a.crit, b.crit, pctF, k => Math.round(k * 100) + '%')}${row('ϟ แรง', a.stMax, b.stMax)}${row('⛨ เกราะ', a.armor, b.armor)}${row('♥ HP ในสนามรบ', a.hpMod, b.hpMod, v => '+' + v)}</table><div class="cu-foot"><button class="cu-btn" data-equipt="none" ${cur == null ? 'disabled' : ''}>ถอดเครื่องประดับ</button><button class="cu-btn hot" data-equipt="${esc(pk ?? '')}" ${pk == null || pk === cur ? 'disabled' : ''}>${pk === cur && pk != null ? 'สวมอยู่แล้ว' : 'สวมเครื่องประดับ'}</button></div>` : ''}</div>`;
  }
  /* v98.1428 · เฟส 2 — เกราะของเพื่อนร่วมทีม (ชิ้นเดียวกับของตัวเอก · ชิ้นหนึ่งสวมได้คนเดียว) */
  function allyArmorBlock(g, Pg, m) {
    const arms = (g.inventory || []).filter(x => x.kind === 'armor'), cur = m.armor ?? null, pk = st.pickA != null && arms.some(x => x.id === st.pickA) ? st.pickA : cur;
    const A = Pg.allyArmor(g, m, Pg.recipes), rOf = id => { const it = arms.find(x => x.id === id); return it ? Pg.recipes?.[it.recipe] || {} : {} }, a = rOf(cur), b = rOf(pk);
    const d = (x, y) => { const k = y - x; return `<td class="cu-d ${k > 0 ? 'up' : k < 0 ? 'dn' : 'eq'}">${k > 0 ? '▲ +' + k : k < 0 ? '▼ ' + Math.abs(k) : '—'}</td>` };
    const list = arms.length ? arms.map(x => { const r = Pg.recipes?.[x.recipe] || {}, w = Pg.wornBy(g, x.id); return `<button class="cu-slot ${x.id === pk ? 'on' : ''}" data-picka="${esc(x.id)}"><span class="cu-ico">🛡</span><span class="cu-grow"><b>${esc(armName(x))}</b> ${x.id === cur ? '<span class="cu-tag">สวมอยู่</span>' : w === 'hero' ? '<span class="cu-tag">ตัวเอกสวมอยู่</span>' : wornTag(g, x.id)}<small>เกราะ +${r.armor || 0}${r.ahp ? ' · HP +' + r.ahp : ''}${r.tspell ? ' · การ์ดธาตุ +' + r.tspell : ''}${r.tst ? ' · แรง +' + r.tst : ''}</small></span></button>` }).join('') : '<div class="cu-muted">ยังไม่มีเกราะในกระเป๋า — ตีที่โรงตีเหล็ก</div>';
    return `<div class="cu-two" style="grid-template-columns:250px 1fr"><div><h4 style="margin:0 0 6px">สวมใส่อยู่</h4>${A.item ? `<div class="cu-slot" style="cursor:default"><span class="cu-ico">🛡</span><span><b>เกราะ</b><small>${esc(armName(A.item))} · เกราะ +${A.armor}${A.hp ? ' · HP +' + A.hp : ''}</small></span></div>` : '<div class="cu-slot cu-empty"><span class="cu-ico">🛡</span><span><b>เกราะ</b><small>ว่าง</small></span></div>'}<div class="cu-muted" style="margin-top:6px">อาวุธของเพื่อนร่วมทีมเป็นของประจำตัว · เครื่องประดับยังเป็นของตัวเอกเท่านั้น</div></div>
      <div class="cu-card"><h4>เกราะ (ช่องเดียว · ไม่มีธาตุ)</h4>${list}${arms.length ? `<table class="cu-cmp"><tr><th></th><th>ตอนนี้</th><th></th><th>ถ้าสวม</th><th>ผลต่าง</th></tr><tr><td>⛨ เกราะ</td><td><b>+${a.armor || 0}</b></td><td>→</td><td><b>+${b.armor || 0}</b></td>${d(a.armor || 0, b.armor || 0)}</tr><tr><td>♥ HP ในสนามรบ</td><td><b>+${a.ahp || 0}</b></td><td>→</td><td><b>+${b.ahp || 0}</b></td>${d(a.ahp || 0, b.ahp || 0)}</tr></table><div class="cu-muted">ใส่ชิ้นที่คนอื่นสวมอยู่ = ถอดจากคนนั้นมาให้</div><div class="cu-foot"><button class="cu-btn" data-equipa="none" ${cur == null ? 'disabled' : ''}>ถอดเกราะ</button><button class="cu-btn hot" data-equipa="${esc(pk ?? '')}" ${pk == null || pk === cur ? 'disabled' : ''}>${pk === cur && pk != null ? 'สวมเกราะอยู่แล้ว' : 'สวมเกราะ'}</button></div>` : ''}</div></div>`;
  }
  function tabSg(g, me) {
    if (me.m) return '<div class="cu-card cu-muted">เพื่อนร่วมทีมใช้ท่าติดตัวในสนามรบ (ยังไม่มีรายการให้ดู)</div>';
    const Pg = P(), v = g.village, f = isFemale(), sg = v.sigLevel || 0, J = Pg.JOBS[Pg.jobsOf(g).job], lv = Pg.heroLevel(g);
    const cc = (id, tag, note, dim) => `<div class="cu-cc" style="${dim ? 'opacity:.55' : ''}"><img src="${cardArt(id)}" alt="" ${dim ? 'style="filter:grayscale(1)"' : ''}><div><h5>${esc(cardName(id))}</h5><span class="cu-tag">${tag}</span><p>${note}</p></div></div>`;
    const sig = (f ? ['sigLightF', 'sigHeavyF'] : ['sigLightM', 'sigHeavyM']).map((id, i) => cc(id, i ? 'ท่าเด่น · หนัก' : 'ท่าเด่น · เบา', sg > i ? 'ปลดแล้ว' : 'ยังไม่ปลด (ปลดจากเรื่อง)', sg <= i)).join('');
    const T = g.village.character.taught || {}, jobc = (J.cards || []).map((id, i) => { const got = i === 3 ? T['ult' + Pg.jobsOf(g).job] : T[Pg.jobsOf(g).job + (i === 2 ? '1.2' : i ? '0.5' : '0.2')]; return cc(id, i === 3 ? 'ท่าสุดยอด' : 'คลาส ' + J.name, got ? 'ปลดแล้ว' : i === 3 ? 'ได้ที่ Master Lv.10' : i === 2 ? 'ได้จากการ์ดคลาสใบที่ 2 ของสายนี้' : 'ปลดที่ Lv.' + (i ? 5 : 2), !got) }).join('') || '<div class="cu-muted">อาชีพนี้ไม่สอนการ์ด</div>';
    const lc = Object.entries(Pg.LEVEL_CARDS).filter(([n]) => +n > lv).slice(0, 2).map(([n, a]) => cc(a[0].id, 'เลเวล', 'ได้ที่ Lv.' + n, true)).join('') || '<div class="cu-muted">ได้การ์ดจากเลเวลครบแล้ว</div>';
    return `<div class="cu-card"><h4>ท่าเด่นประจำตัว (ปลดจากเรื่อง)</h4>${sig}</div><div class="cu-two"><div class="cu-card"><h4>จากอาชีพ</h4>${jobc}</div><div class="cu-card"><h4>จากเลเวล</h4>${lc}</div></div>` }
  function tabCr(g) {
    const v = g.village, sm = v.smith || { level: 1, xp: 0 }, need = 60, q = 1 + Math.floor(((sm.level || 1) - 1) / 2) + Math.floor((g.village.character?.stats?.precision || 0) / 3);
    return `<div class="cu-card"><h4>ทักษะคราฟต์ <b>Lv.${sm.level || 1}</b></h4><div class="cu-muted">${sm.xp || 0} / ${(sm.level || 1) * need}</div><div class="cu-bar"><i style="width:${Math.min(100, (sm.xp || 0) / ((sm.level || 1) * need) * 100)}%"></i></div></div>
      <div class="cu-card"><h4>คุณภาพงานตอนนี้</h4>${chip('คุณภาพพื้นฐาน', Math.min(5, q) + ' / 5')}<div class="cu-muted" style="margin-top:4px">คุณภาพ = 1 + ⌊(Lv.คราฟต์−1)/2⌋ + ⌊ประณีต/3⌋ + โบนัสแบบงาน (สูงสุด 5) · คราฟต์ Lv.2 ปลดดาบชุบพิเศษ</div></div>` }
  function tabId(g, me) {
    if (me.m) return '<div class="cu-card cu-muted">เพื่อนร่วมทีมยังไม่มีฉายา/รูปลักษณ์</div>';
    return `<div class="cu-card"><h4>ตัวตน</h4><div class="cu-muted" style="margin-bottom:8px">จัดการสิ่งที่บอกเรื่องราวของตัวเอก</div><div class="cu-row" style="flex-wrap:wrap"><button class="cu-btn" data-act="titles">🏅 ฉายา</button><button class="cu-btn" data-act="evo">📖 สมุดวิวัฒน์</button><button class="cu-btn" data-act="look">🧑 รูปลักษณ์</button></div></div>` }

  /* v98.1784 · สมุดสหาย: fills itself with what was found out (js/bond.js page) · the lead's page = everyone on the team, a companion's = that one */
  function tabBk(g, me) {
    const BD = root.Bond; if (!BD) return ''; const v = g.village, all = [...(v.party || []), ...(v.bench || [])].filter(m => BD.has(m.key)), one = me.m ? all.filter(m => m.key === me.m.key) : all;
    if (!one.length) return '<div class="cu-card cu-muted">ยังไม่มีสหายร่วมทาง สมุดเล่มนี้จะจดให้เองเมื่อเริ่มรู้จักกัน</div>';
    const T = { love: ['💛', 'รัก'], like: ['♥', 'ชอบ'], hate: ['✕', 'เกลียด'] };
    return `<div class="cu-bk">${one.map(m => { const p = BD.page(g, m.key), n = m.key === 'sib' ? v.siblingName || m.name || 'พี่น้อง' : m.name || BD.P[m.key].name;
      return `<div class="cu-card cu-bkp" data-bk="${esc(m.key)}"><h4>${esc(n)} <b>${p.aff > 0 ? '+' : p.aff < 0 ? '−' : ''}${Math.abs(Math.round(p.aff * 10) / 10)}</b> <small>${esc(p.mood)}</small></h4>
        <div class="cu-ax" title="ความสัมพันธ์ ตั้งแต่ −7 ถึง +7"><i style="left:${Math.max(0, (p.aff + 7) / 14 * 100)}%"></i><u style="left:50%"></u><u style="left:${11 / 14 * 100}%"></u></div>
        ${p.warn ? `<div class="cu-warn">${esc(p.warn)}</div>` : p.aff <= -5 ? '<div class="cu-warn">เขาเริ่มไม่มองหน้าเรา ควรทำอะไรสักอย่างก่อนจะสายไป</div>' : ''}
        ${p.dark ? `<div class="cu-muted">ท่าฝั่งมืด “${esc(p.dark.name)}” ขั้น ${p.dark.stage}/3 · ใช้อีก ${p.dark.left} ครั้ง ความสัมพันธ์ −1</div>` : ''}${p.rise ? `<div class="cu-muted">ความผูกพันถึงขั้น +${p.rise} แล้ว ไม่ลดอีก</div>` : ''}
        <div class="cu-bs"><b>“${esc(p.status[0].name)}”</b>${p.status.map(s => `<span class="${s.on ? 'on' : ''}">+${s.at} · ${esc(s.text)}</span>`).join('')}</div>
        ${p.tastes.map(t => `<div class="cu-tt ${t.known ? 'on' : ''}"><em>${T[t.kind][0]} ${T[t.kind][1]}</em><div><b>${esc(t.name)}</b>${t.from ? ` <small>${esc(t.from)}</small>` : ''}${t.quote ? `<q>${esc(t.quote)}</q>` : ''}</div></div>`).join('')}
        ${p.plain.length ? `<div class="cu-muted">เฉย ๆ กับ ${esc(p.plain.join(', '))}</div>` : ''}</div>` }).join('')}</div>`;
  }

  /* ---------- shell ---------- */
  function render() {
    const g = G(), d = document.getElementById('charUI'); if (!g || !d || !P()) return;
    const tm = team(g); if (!tm.some(m => m.id === st.who)) st.who = 'hero'; const me = tm.find(m => m.id === st.who);
    const body = { ov: tabOv, st: tabSt, eq: tabEq, sg: tabSg, cr: tabCr, id: tabId, bk: tabBk }[st.tab](g, me);
    const pts = !me.m ? g.village.character.points : 0;
    d.innerHTML = `<div class="cu-pn" role="dialog" aria-label="ตัวละคร"><button class="cu-x" data-act="close" title="ปิด (Esc)">✕</button><div class="cu-rib"><b>ตัวละคร</b></div>
      <div class="cu-who">${tm.map(m => `<button class="cu-mem ${m.id === st.who ? 'on' : ''}" data-who="${esc(m.id)}"><img src="${m.pic}" alt="" onerror="this.style.visibility='hidden'"><span>${esc(m.name)}<small>${esc(m.sub)}</small></span></button>`).join('')}</div>
      <div class="cu-cg">${left(g, me)}<div><div class="cu-tabs">${TABS.map(t => `<button class="cu-tab ${t[0] === st.tab ? 'on' : ''}" data-tab="${t[0]}">${t[1]}${t[0] === 'st' && pts ? ' ● ' + pts : ''}</button>`).join('')}</div>${body}</div></div>
      <div class="cu-foot"><button class="cu-btn" data-act="deck">🂠 จัดสำรับ</button><button class="cu-btn hot" data-act="close">ปิด</button></div></div>`;
  }
  const hostCall = (fn, ...a) => { try { return (typeof window[fn] === 'function' ? window[fn] : root.parent?.[fn])?.(...a) } catch (e) { } };
  function close() { document.getElementById('charUI')?.remove(); removeEventListener('keydown', key, true) }
  function key(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() } }
  function open(tab, who) {
    const g = G(); if (!g || !P()) return false; css(); document.getElementById('charUI')?.remove();
    st = { who: who || 'hero', tab: TABS.some(t => t[0] === tab) ? tab : 'ov', pick: null };
    const d = document.createElement('div'); d.id = 'charUI'; document.body.append(d); addEventListener('keydown', key, true);
    d.onclick = e => { const t = e.target; if (t === d) return close(); const b = t.closest('[data-act],[data-tab],[data-who],[data-stat],[data-pick],[data-picka],[data-pickt],[data-picko],[data-equipo],[data-equip],[data-equipa],[data-equipt]'); if (!b) return; const D = b.dataset;
      if (D.act === 'close') return close();
      if (D.act === 'deck') { close(); return hostCall('openPanel', 'tdeck') }
      if (D.act === 'jobs') { close(); return root.JobsUI?.open?.(null, D.person) }
      if (D.act === 'titles') { close(); return hostCall('renderTitles') }
      if (D.act === 'evo') { close(); return hostCall('renderEvoBook') }
      if (D.act === 'look') { close(); return hostCall('renderHeroLook') }
      if (D.who) st.who = D.who, st.tab = st.tab === 'bk' ? 'bk' : 'ov', st.pick = null, st.pickA = null, st.pickT = null, st.pickO = null;
      if (D.tab) st.tab = D.tab;
      if (D.pick) st.pick = +D.pick;   /* v98.1428 · inventory ids are numbers (the dataset gives a string — the weapon could never be put on) */
      if (D.picka) st.pickA = +D.picka;
      if (D.pickt) st.pickT = +D.pickt;
      if (D.picko) st.pickO = +D.picko;
      if (D.equipo) { const off = D.equipo === 'none', ok = P().wearOffhand(G(), off ? null : +D.equipo); try { hostCall('save') } catch (er) { } st.pickO = null; try { hostCall('render') } catch (er) { } if (ok) try { root.StoryToast?.(off ? 'ปล่อยมือรองแล้ว' : 'ถือมือรองแล้ว', 'quest') } catch (er) { } }
      if (D.equipt) { const gg = G(); if (D.equipt === 'none') gg.equippedTrinket = null; else if ((gg.inventory || []).some(x => x.id === +D.equipt && x.kind === 'trinket')) gg.equippedTrinket = +D.equipt; try { hostCall('save') } catch (er) { } st.pickT = null; try { hostCall('render') } catch (er) { } try { root.StoryToast?.(D.equipt === 'none' ? 'ถอดเครื่องประดับแล้ว' : 'สวมเครื่องประดับแล้ว', 'quest') } catch (er) { } }
      if (D.equipa) { const gg = G(), who = st.who === 'hero' ? 'hero' : st.who.replace(/^ally:/, ''); P().wearArmor(gg, who, D.equipa === 'none' ? null : +D.equipa); try { hostCall('save') } catch (er) { } st.pickA = null; try { hostCall('render') } catch (er) { } try { root.StoryToast?.(D.equipa === 'none' ? 'ถอดเกราะแล้ว' : 'สวมเกราะแล้ว', 'quest') } catch (er) { } }
      if (D.stat && hostCall('allocateStat', D.stat)) { try { hostCall('render') } catch (er) { } }
      if (D.equip) { const gg = G(), id = +D.equip; if ((gg.inventory || []).some(x => x.id === id && WEAPON_KINDS.includes(x.kind))) { gg.equipped = id; try { hostCall('save') } catch (er) { } st.pick = null; try { hostCall('render') } catch (er) { } try { root.StoryToast?.('สวมใส่แล้ว', 'quest') } catch (er) { } } }
      render() };
    render(); d.querySelector('.cu-btn.hot')?.focus(); return true;
  }
  root.CharacterUI = { open, close, _render: render };
})(globalThis);
