/* v98.1587 · PlaceTalk — the full conversation window inside a walkable sub-map (village-place.html): chat · gifts · recruit · teach · hired work.
   The rules are those of js/place-services.js, the same as in the older rooms (js/interior.js). Used by js/place-people.js where PLACES names the place;
   elsewhere a villager answers with a speech bubble. The Fernvale guild came first: its door used to lead to an interior.js room with this window. */
(function (root) {
  'use strict';
  const Q = new URLSearchParams(location.search), KIND = Q.get('kind') || Q.get('place') || '', PLACES = ['guild', 'inn', 'temple', 'shop', 'healer', 'house'], OWNER = KIND === 'house' ? Q.get('owner') : null;
  if (!PLACES.includes(KIND) || !root.PlaceServices) return;
  const L = root.VillageLife, CLK = root.VillageClock, MIND = root.Mind || null;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const heroName = () => root.WorldState?.heroName() || 'นักผจญภัย', fill = t => String(t).replace(/\{name\}/g, heroName());
  const toast = t => { try { root.Toast.show(t, { ms: 2300 }) } catch (e) { } };
  let S = L.save(), dlg = null, modalOpen = false, talkingTo = null, faceOf = () => 'SW';
  const hero = { u: 0, v: 0 };
  const css = document.createElement('style'); css.textContent = root.PlaceServices.DLG_CSS + '.in-dlg-bg{z-index:2100}#inBattle{position:fixed;inset:0;z-index:2200;border:0;width:100%;height:100%;background:#000}'; document.head.append(css);
  const close = () => { dlg?.remove(); dlg = null; modalOpen = false; talkingTo = null };
  const people = { values: () => (root.PlacePeople?.actors?.() || []).map(a => { a.id = a.p.id; return a }).values(), keys: () => (root.PlacePeople?.list?.() || []).values() };
  const SV = root.PlaceServices.create({
    get S() { return S }, set S(v) { S = v }, get modalOpen() { return modalOpen }, set modalOpen(v) { modalOpen = v }, get talkingTo() { return talkingTo }, set talkingTo(v) { talkingTo = v },
    get dlg() { return dlg }, set dlg(v) { dlg = v; if (v) v.dataset.keyOwner = '1' },   /* data-key-owner: the page stops walking while the window is up */
    hero, people, L, CLK, KIND, OWNER, VISIT: false, MIND, hud: {}, hudSync: () => { }, toast, esc, fill, heroName, close, faceOf: (du, dv) => faceOf(du, dv),
    leave: () => { }, farmDo: () => null, syncPeople: () => { }, resetRoom: () => root.PlacePeople?.refresh?.(), wait: ms => new Promise(r => setTimeout(r, ms)), workPanel
  });
  function workPanel(a) {
    const jobs = MIND.canWork(a.p.id, a.p.benched), JOBS = root.VillageLines.JOBS;
    SV.talk(a, 'งานแบบไหนล่ะ? ข้าทำได้ ' + jobs.map(k => JOBS[k].name).join(', '));
    const acts = dlg?.querySelector('.acts'); if (!acts) return;
    acts.innerHTML = jobs.map(k => `<button data-a="job:${k}" ${S.gold < JOBS[k].cost ? 'disabled' : ''}>${esc(JOBS[k].name)} · ${JOBS[k].cost}💰 · ${JOBS[k].hours} ชม. → ${{ reveal: 'เปิดแผนที่', potions: 'ยา', food: 'เสบียง', gold: 'เงิน' }[JOBS[k].give]}</button>`).join('') + '<button class="ghost" data-a="talk">ย้อนกลับ</button>';
    acts.querySelectorAll('[data-a]').forEach(b => b.onclick = () => SV.act(a, b.dataset.a));
  }
  /* number keys press the buttons, Esc closes (as in js/interior.js) */
  addEventListener('keydown', e => {
    if (!dlg) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); return }
    if (/^[1-9]$/.test(e.key) && !/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')) { const b = dlg.querySelectorAll('.acts button')[+e.key - 1]; if (b && !b.disabled) { e.preventDefault(); b.click() } }
  }, true);
  /* v98.1589 · services the place runs itself, asked for at a station (village-place.html use()) → true when it was one of them */
  /* a villager's home: the owner's services (HOUSE_SVC in js/place-services.js) are asked for at the owner's work place */
  function house() {
    const owner = () => (root.PlacePeople?.actors?.() || []).find(a => a.p.id === OWNER), gone = () => toast((L.P[OWNER]?.name || 'เจ้าของบ้าน') + 'ไม่อยู่บ้านตอนนี้');
    const ALWAYS = ['projects', 'office', 'petition', 'safety', 'lessons'], svc = SV.HOUSE_SVC[OWNER] || [], out = { owner: () => { const a = owner(); if (a) root.PlaceTalk.open(a); else gone() } };
    for (const [k, label, cost] of svc) {
      ACTIONS[k] = label + (cost ? ' ' + (k === 'potion' ? SV.PRICE.potion : cost) + '💰' : '');
      out[k] = () => { S = L.save(); if (k === 'payfine' && !root.Law?.owed(S, 'fernvale')) toast('ไม่มีคดีค้างในเฟิร์นเวล'); else if (!ALWAYS.includes(k) && !SV.keeperIn()) gone(); else SV.service(k) };
    }
    ACTIONS.owner = 'คุยกับ' + (L.P[OWNER]?.name || 'เจ้าของบ้าน');
    const work = M.stations.find(s => s.id === 'work'); if (work && svc.length) work.actions = svc.map(([k]) => k);
    return out;
  }
  /* the doctor is in and serves this customer (healer) */
  const sees = () => { S = L.save(); const why = root.Law && !root.Law.clean(S, 'fernvale') ? 'มีคดีค้าง ไปจ่ายค่าปรับที่บ้านยามดอร์กก่อนนะ' : SV.keeperIn() ? '' : 'หมอซาฟไม่อยู่ตอนนี้ กลับมา 6:00–20:00 นะ'; if (why) toast(why); return !why };
  const LOCAL = ({ house: KIND === 'house' ? house() : null, inn: {
    bar: () => { const a = (root.PlacePeople?.actors?.() || []).find(x => x.p.id === 'marta'); if (a) root.PlaceTalk.open(a); else toast('มาร์ธาเข้านอนแล้ว กลับมาตอนเช้านะ (5:00)') },
    room: () => SV.rest(10), party: () => SV.partyPanel()
  }, temple: {   /* v98.1594 · the rules and the price: js/place-services.js pray · offer */
    pray: () => { S = L.save(); if ((S.prayDay || 0) === CLK.read().day) toast('วันนี้ภาวนาแล้ว พรุ่งนี้มาใหม่นะ'); else SV.service('pray') },
    offer: () => { S = L.save(); if (!SV.keeperIn()) toast('ไม่มีใครอยู่รับของถวาย กลับมาตอนเช้านะ'); else SV.service('offer') }
  }, shop: {   /* v98.1596 · the goods, prices and the law: js/place-services.js store · steal. Vera turns away a customer with an open case; a thief is not asked. */
    store: () => { S = L.save(); if (root.Law && !root.Law.clean(S, 'fernvale')) toast('มีคดีค้าง ไปจ่ายค่าปรับที่บ้านยามดอร์กก่อนนะ'); else if (!SV.keeperIn()) toast('ร้านไม่มีคนขายตอนนี้ กลับมา 7:00–19:00 นะ'); else SV.service('store') },
    keeper: () => { const a = (root.PlacePeople?.actors?.() || []).find(x => x.p.id === 'vera'); if (a) root.PlaceTalk.open(a); else toast('เวร่าไม่อยู่ที่เคาน์เตอร์ตอนนี้') },
    steal: () => { S = L.save(); SV.service('steal') }
  }, healer: {   /* v98.1666 · the infirmary: treatment, potions and the ward are the rules of js/place-services.js. Saf turns away a customer with an open case; the ward is open to everybody, day and night. */
    heal: () => { if (!sees()) return; if (!SV.missing()) toast('ทุกคนแข็งแรงดี ยังไม่ต้องรักษา'); else if (S.gold < SV.healCost()) toast('ค่ารักษา ' + SV.healCost() + '💰 เงินยังไม่พอ'); else SV.service('heal') },
    potion: () => { if (!sees()) return; if (S.gold < SV.PRICE.potion) toast('ยาขวดละ ' + SV.PRICE.potion + '💰 เงินยังไม่พอ'); else SV.service('potion') },
    keeper: () => { const a = (root.PlacePeople?.actors?.() || []).find(x => x.p.id === 'saf'); if (a) root.PlaceTalk.open(a); else toast('หมอซาฟไม่อยู่ตอนนี้ กลับมา 6:00–20:00 นะ') },
    ward: () => SV.openWard()
  } })[KIND] || {};
  const local = id => { if (!LOCAL[id]) return false; if (!dlg && !modalOpen) LOCAL[id](); return true };
  root.PlaceTalk = { local, has: id => !!LOCAL[id], open(a, h, face) { a.id = a.p.id; if (h) { hero.u = h.u; hero.v = h.v } if (face) faceOf = face; SV.talk(a) }, options: a => { a.id = a.p.id; return SV.personOptions(a) }, isOpen: () => !!dlg || modalOpen, talkingTo: () => talkingTo, close };
})(globalThis);
