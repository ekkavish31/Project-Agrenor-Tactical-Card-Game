/* THE FOUR FESTIVALS, PLAYED (farm overhaul part 3) — in the 3D Fernvale (village-3d.html). Rules and numbers: js/farm-year.js.
   On the day, the host stands in the square beside the thing the festival is about. Walk up and it starts; everything is chosen by walking to it or clicking it, there is no menu.
     walk     an animal of ours follows the hero past six doors; it startles at three of them: stop and pat it before it bolts
     pot      three people each say one thing about the soup; one basket of our own produce goes into the pot
     harvest  three judges say what they like; up to three baskets go on the table
     lamps    a flame in the hand, eight lanterns at eight doors, a wind: stand still while it blows, light the flame again at the brazier
   Things in the street are spots of js/town-quest.js (it asks targets() when no quest step wants anything); the people are guests of js/town-npcs.js. Leaving the page drops an unfinished game: it can be started again the same day.
   The lines are proposals, waiting for the creator. */
(function (root) {
  'use strict';
  const Y = root.FarmYear, V = () => root.WorldState?.game?.(), life = () => root.VillageLife?.P || {}, $c = (t, id) => { const e = document.createElement(t); e.id = id; return e };
  if (!Y || new URLSearchParams(location.search).has('battle')) return;
  const SAY = {
    walk: { start: ['บาร์ลีย์เคยชนะนะ! …ก็ปีนั้นมันเดินอยู่ตัวเดียว เลือกตัวที่จะพาเดินเลย', 'จูงผ่านประตูให้ครบหกบ้าน ถ้ามันตกใจก็หยุดลูบก่อนนะ'], lend: 'ยังไม่มีสัตว์หรือ งั้นยืมบาร์ลีย์ไปก่อน แต่ห้ามบอกมันว่ามันอ้วน',
      end: ['ไม่เป็นไรน่า ปีหน้าเอาใหม่', 'กลับมาครบทั้งคนทั้งสัตว์ แค่นี้ก็เก่งแล้ว!', 'เดินสวยเลย! มันไว้ใจพี่จริง ๆ นะเนี่ย', 'ไม่ตกใจหนีเลยสักครั้ง! บาร์ลีย์ต้องมาเรียนกับพี่แล้ว'] },
    pot: { start: ['ใส่อะไรก็ใส่มาเถอะ แต่ถ้าหวานอีกหม้อนี้ข้าจะเทให้หมูกิน เอ้า นี่ขนมปัง', 'ข้าชิมจนลิ้นชาแล้ว ไปถามสามคนนั้นให้ทีว่ามันขาดอะไร แล้วหยิบของจากไร่เจ้ามาหนึ่งตะกร้า'], none: 'มือเปล่านี่นา ไปเก็บของจากไร่มาก่อน หม้อยังอีกนาน',
      end: ['', 'กินได้ ไม่มีใครบ่น แต่มันยังขาดอะไรอยู่ดี', 'นี่แหละที่ขาด! ตักให้ทุกคนเลย', 'เงียบกันทั้งลาน แปลว่าอร่อย ปีหน้าเจ้ามาคนหม้อแทนข้าเถอะ'],
      not: { sweet: 'หวานพอแล้ว เกินไปนิดด้วยซ้ำ', fresh: 'ผักใบเต็มหม้อ เคี้ยวจนเมื่อยแล้ว', filling: 'ชามเดียวก็อิ่ม ไม่ต้องใส่ของหนักท้องอีก', rich: 'มันเข้มข้นดีแล้ว อย่าใส่นมใส่ไข่เพิ่มเลย' } },
    harvest: { start: ['ปีนี้ฟักทองข้าใหญ่กว่าเดิม เจ้าเอาอะไรมาสู้ล่ะ', 'วางบนโต๊ะได้สามตะกร้า ลองฟังกรรมการสามคนก่อนก็ได้ เขาชอบไม่เหมือนกัน'], none: 'โต๊ะเจ้าว่างแบบนี้ข้าชนะง่ายไปหน่อย ไปเก็บของจากไร่มาก่อน',
      end: ['ข้าชนะ! ปีหน้าเตรียมตัวมาดี ๆ นะ', 'ที่สาม ไม่เลวเลยสำหรับไร่เพิ่งตั้งต้น', 'ที่สองเลยหรือ ข้าเริ่มหนาวหลังแล้วสิ', 'เจ้าชนะฟักทองข้า… ขอเมล็ดไปปลูกบ้างได้ไหม'],
      like: { sweet: 'หลังเก็บเกี่ยวแล้วต้องได้ของหวานสักคำ', fresh: 'ข้าดูที่ความสด ใบต้องกรอบ สีต้องเขียวหรือแดงจัด', filling: 'ของที่กินแล้วอยู่ท้องทั้งหน้าหนาว นั่นแหละของดี', rich: 'ไข่ นม ชีส ของจากคอกบอกได้ว่าเจ้าดูแลไร่ดีแค่ไหน' } },
    lamps: { start: ['จุดให้สว่างไว้ คนที่ยังเดินทางอยู่จะได้รู้ว่าบ้านอยู่ทางไหน', 'เอาไฟจากเตานี้ไป แปดบ้าน ลมมาเมื่อไรให้ยืนนิ่ง ๆ ป้องไฟไว้'],
      end: ['ลมแรงจริงคืนนี้ ที่เหลือเดี๋ยวข้าไปจุดเอง', 'ได้หลายดวงแล้ว ถนนไม่มืดก็พอ', 'เกือบครบเลย มองจากสันเขาคงเห็นแล้ว', 'ครบทุกดวง… สว่างเหมือนตอนที่ทุกคนยังอยู่บ้าน'] },
  };
  const ART = { pot: 'assets/interior/stew-pot.webp', table: 'assets/interior/table-square.webp', fire: 'assets/interior/brazier.webp', lamp: 'assets/scenes/dialogue/living/lantern.webp', basket: 'assets/interior/basket.webp', sack: 'assets/interior/sack-pile.webp', egg: 'assets/icons/farm/sign-egg.webp', milk: 'assets/icons/farm/sign-milk.webp', goat: 'assets/enemies/goat.webp', props: 'assets/generated-village/farmprops.webp' }, IM = {};
  const pic = src => { const i = IM[src] ||= Object.assign(new Image(), { src }); return i.complete && i.naturalWidth ? i : null };
  const nameOf = k => root.Garden?.GOODS?.[k]?.name || k, garden = () => { try { return root.HomeFarm.read()?.garden || null } catch (e) { return null } };
  const now = () => { const g = V(); return g ? { d: g.day, m: g.minutes || 0 } : null }, rng = s => { let a = s; return () => (a = Math.imul(a ^ a >>> 15, 2246822519) + 0x9e3779b9 | 0, (a >>> 0) / 4294967296) };
  let id = null, F = null, spots = [], stage = null, last = null, lt = 0;   // id = the festival of now · F = the game being played

  /* ---------- where things stand ---------- */
  const free = (u, v) => { try { return !blocked(u, v) && !blocked(u + .5, v) && !blocked(u - .5, v) && !blocked(u, v + .5) && !blocked(u, v - .5) } catch (e) { return false } };
  const dist = (a, b) => Math.hypot(a.u - b.u, a.v - b.v), doorOf = o => { const p = root.TownUX?.entryPoint?.(o); return p && isFinite(p.u + p.v) ? p : door(o) };
  const reach = (a, b) => { try { return dist(a, b) < 1 || findPath(a, b).length > 0 } catch (e) { return false } };
  function around(c, n, r0, gap, used) { const out = []; for (let r = r0; r < r0 + 9 && out.length < n; r += .7) for (let k = 0; k < 20 && out.length < n; k++) { const a = k / 20 * Math.PI * 2 + r, p = { u: c.u + Math.cos(a) * r, v: c.v + Math.sin(a) * r }; if (free(p.u, p.v) && used.every(x => dist(x, p) >= gap) && reach(c, p)) { out.push(p); used.push(p) } } return out }
  function place() {
    const sq = locations.find(o => o.id === 'square') || locations[0]; if (!sq) return null; let c = door(sq); if (!free(c.u, c.v)) c = (typeof nearest === 'function' && nearest(c)) || c; c = { u: c.u, v: c.v }; const used = [], [centre] = around(c, 1, 2.2, 0, used), [host] = around(centre || c, 1, 1.6, 1.5, used);
    return centre && host ? { c, centre, host, used } : null;
  }
  function doors(n, gap) { const from = stage.centre, out = []; for (const o of locations) { if (o.id === 'square' || o.heroGate) continue; let p; try { p = doorOf(o) } catch (e) { continue } if (!p || !isFinite(p.u + p.v)) continue; const [q] = around(p, 1, .9, 0, []); if (q && out.every(x => dist(x, q) >= gap)) out.push({ ...q, name: o.name }) } return out.sort((a, b) => dist(from, a) - dist(from, b)).slice(0, n) }
  function cast(list) { const N = root.TownNPC; N?.unguest?.(['fest:*', ...stage.ids || []]); stage.ids = list.map(x => 'fest:' + x.who); N?.own?.(true, list.map(x => x.who)); for (const x of list) { const p = life()[x.who]; if (p) N?.guest?.({ id: 'fest:' + x.who, name: p.name, look: p.look, as: x.who, stay: true, face: 'SW' }, x.at) } }
  const crew = () => id === 'pot' ? Y.pot(now().d).tips : id === 'harvest' ? Y.judges(now().d) : [];

  /* ---------- talking: one card at the bottom ---------- */
  let card = null, talkQ = null;
  function say(who, lines, mood = 'neutral') {
    if (!card) { card = $c('section', 'festCard'); card.setAttribute('role', 'dialog'); document.body.append(card); card.onclick = () => next() }
    return new Promise(done => { talkQ = { who, lines: [].concat(lines).filter(Boolean), i: 0, mood, done }; draw1() });
  }
  function draw1() { const q = talkQ, p = life()[q.who] || {}; if (!q.lines.length) { card.hidden = true; talkQ = null; return q.done() } card.hidden = false; card.innerHTML = `<img src="assets/portraits/${q.who === 'mother' ? 'mom-calm' : q.who === 'dork' ? 'guard-neutral' : q.who + '-' + q.mood}.webp" alt="" onerror="this.remove()"><div><b>${q.who === 'mother' ? 'แม่' : p.name || ''}</b><p>${q.lines[q.i]}</p></div><button type="button">${q.i < q.lines.length - 1 ? 'ต่อไป' : 'ปิด'}</button>`; card.querySelector('button').focus({ preventScroll: true }) }
  function next() { const q = talkQ; if (!q) return; if (++q.i < q.lines.length) return draw1(); card.hidden = true; talkQ = null; q.done() }
  const talking = () => !!talkQ;
  addEventListener('keydown', e => { if (!talkQ || e.repeat || !['Enter', ' ', 'Escape', 'e', 'E'].includes(e.key)) return; e.preventDefault(); e.stopImmediatePropagation(); next() }, true);

  const hud = $c('section', 'festHud'); hud.hidden = true;
  function show(title, text, bar, tone) { const h = `<b>${title}</b>${bar == null ? '' : `<i class="${tone || ''}"><u style="width:${Math.round(bar)}%"></u></i>`}<small>${text}</small>`; hud.hidden = false; if (hud.html !== h) hud.innerHTML = hud.html = h }
  const css = $c('style', 'festCss'); css.textContent = `#festHud,#festCard{border:16px solid transparent;border-image:url(assets/ui/ivory-panel.webp) 12% fill/16px/0 stretch;color:#3e2a18;font:600 14px/1.45 VillageThai,system-ui,sans-serif;filter:drop-shadow(0 5px 8px #22150960)}#festHud[hidden],#festCard[hidden]{display:none}
  #festHud{position:fixed;left:50%;top:92px;transform:translateX(-50%);z-index:22;min-width:250px;text-align:center;pointer-events:none}#festHud b{display:block;font-size:16px;color:#6a1a12}#festHud i{display:block;height:9px;margin:4px 8px;border:1px solid #7a5522;background:#3e2a1833}#festHud u{display:block;height:100%;background:#a8842c}#festHud i.bad u{background:#a02a1c}#festHud small{font-size:13px}
  #festCard{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:45;width:min(680px,92vw);display:flex;gap:16px;align-items:center;cursor:pointer}#festCard img{width:112px;height:128px;object-fit:cover;object-position:top}#festCard div{flex:1}#festCard b{font-size:18px;color:#6a1a12}#festCard p{margin:4px 0 0;font-size:17px;line-height:1.55}
  #festCard button{all:unset;padding:5px 20px 7px;border:10px solid transparent;border-image:url(assets/ui/va-btn.webp) 40 60 fill/6px 14px stretch;color:#fff3d2;cursor:pointer}#festCard button:focus-visible{outline:2px solid #8d652a}`; document.head.append(css); document.body.append(hud);

  /* ---------- the spots ---------- */
  const spot = (key, kind, at, o = {}) => ({ key: 'fest:' + key, kind: 'fest-' + kind, n: 1, at: [at], ...o });
  const hostSpot = (label, mark = true) => spot('host', 'host', stage.host, { mark, label, click: true });
  const centreKind = () => ({ pot: 'pot', harvest: 'table', lamps: 'fire' })[id];
  const idle = () => [hostSpot(Y.FESTS[id].name), ...(centreKind() ? [spot('centre', centreKind(), stage.centre, { click: true })] : [])];
  const baskets = () => F.items.map((k, i) => F.on.includes(k) ? null : spot('item:' + k, 'basket', F.at[i], { item: k, label: nameOf(k), click: true })).filter(Boolean);
  const tell = () => crew().map((c, i) => spot('tell:' + c.who, 'man', stage.crew[i], { label: F.told.includes(c.who) ? '' : 'ถาม', click: true, mark: !F.told.includes(c.who) }));

  function rebuild() {
    if (!F) { spots = id ? idle() : []; return }
    if (id === 'pot') spots = [spot('centre', 'pot', stage.centre, { click: true }), ...tell(), ...baskets()];
    else if (id === 'harvest') spots = [hostSpot('ให้กรรมการชิม', F.on.length > 0), spot('centre', 'table', stage.centre, { click: true, label: F.on.length ? 'หยิบกลับหนึ่งตะกร้า' : '' }), ...tell(), ...baskets()];
    else if (id === 'walk') spots = F.pick ? F.pick.map((a, i) => spot('pick:' + i, 'beast', F.at[i], { beast: a, label: a.name, click: true, mark: true })) : [...F.stops.map((s, i) => i < F.got ? null : spot('stop:' + i, 'flag', s, { mark: i === F.got, label: i === F.got ? s.name : '', touch: i === F.got, click: i !== F.got })).filter(Boolean), spot('beast', 'beast', F.beast, { beast: F.beast.a, label: 'ลูบ' + F.beast.a.name, click: true, live: F.beast })];
    else spots = [spot('centre', 'fire', stage.centre, { touch: true, label: 'จุดไฟใหม่' }), ...F.doors.map((s, i) => spot('lamp:' + i, 'lamp', s, { lit: F.lit.includes(i), mark: !F.lit.includes(i), label: F.lit.includes(i) ? '' : s.name, touch: !F.lit.includes(i), click: F.lit.includes(i) }))];
  }

  /* ---------- starting, playing, ending ---------- */
  async function start() {
    const S = SAY[id], host = Y.FESTS[id].host, g = V(), G = garden(), d = now().d;
    if (id === 'pot' || id === 'harvest') {
      const items = Y.bring(g.village, G).slice(0, 8); if (!items.length) return say(host, [S.start[0], S.none]); await say(host, S.start, 'happy');
      F = { items, on: [], told: [], at: around(stage.centre, items.length, 3, 1.4, [...stage.used, ...stage.crew]) }; F.items = items.slice(0, F.at.length);
    } else if (id === 'walk') {
      const mine = (G?.animals || []).filter(a => !root.FarmAnimals.young(a) && !a.sick).sort((a, b) => b.pts - a.pts).slice(0, 4).map(a => ({ name: a.name, kind: a.kind, hearts: root.FarmAnimals.hearts(a), mine: true })), pick = mine.length ? mine : [{ name: 'บาร์ลีย์', kind: 'goat', hearts: 3 }];
      await say(host, mine.length ? S.start : [S.lend, S.start[1]], 'happy'); F = { pick, at: around(stage.centre, pick.length, 1.8, 1.5, [...stage.used]) };
    } else { await say(host, S.start); F = { t: 0, flame: 100, lit: [], doors: doors(Y.LAMPS.n, 5) } }
    rebuild();
  }
  function begin(a) { const u = hero.u, v = hero.v; F = { stops: doors(Y.WALK.stops, 6), got: 0, bolts: 0, calm: Y.calmStart(a.hearts), scares: Y.scares(now().d), patAt: 0, trail: [], beast: { u: u + .8, v: v + .4, a, mode: 'idle' } }; rebuild() }
  async function end(rank, extra = []) {
    const k = id, host = Y.FESTS[k].host, g = V(), d = now().d, P = Y.finish(g.village, k, d, rank), M = root.Mind, close = k === 'pot' ? [host, ...crew().map(c => c.who)] : [host];
    if (k === 'harvest') { try { const w = root.WorldState.world(); w.contestYear = Y.yearOf(d); root.WorldState.writeWorld(w) } catch (e) { } }
    if (k === 'walk' && F.beast?.a.mine) root.HomeFarm?.act?.(G => { const a = G.animals.find(a => a.name === F.beast.a.name); if (a) a.pts = Math.min(100, a.pts + 2 + rank) });
    F = null; rebuild(); hud.hidden = true;
    for (const who of close) try { M?.affect?.(who, rank ? 1 : .5) } catch (e) { } try { M?.save?.() } catch (e) { } if (P.rep) try { (root.Factions || root.parent?.Factions)?.add('village', P.rep, Y.FESTS[k].name) } catch (e) { }
    root.WorldState.commit?.(); await say(host, [...extra, SAY[k].end[rank]], rank > 1 ? 'happy' : 'neutral');
    try { root.WorldState.advance(60) } catch (e) { } root.Toast?.show([P.coins && `ได้ ${P.coins} เหรียญ`, P.rep && `ชื่อเสียงในหมู่บ้าน +${P.rep}`, close.length > 1 ? 'คนในลานสนิทกับเรามากขึ้น' : 'สนิทกับ' + life()[host].name + 'มากขึ้น'].filter(Boolean).join(' · '), { ms: 5200 }); refresh(true);
  }
  /* a spot was reached or clicked · returns what js/town-quest.js expects: { msg, consume } */
  function use(o) {
    if (talking() || !id) return null; const key = o.key.slice(5), [a, b] = key.split(':'), d = now().d, G = garden(), g = V();
    if (!F) { if (a === 'host' || a === 'centre') start(); return null }
    if (a === 'tell') { const c = crew().find(c => c.who === b); if (!F.told.includes(b)) F.told.push(b); say(b, id === 'pot' ? SAY.pot.not[c.not] : SAY.harvest.like[c.want]); rebuild(); return null }
    if (id === 'pot' && a === 'item') { const k = o.item, rank = Y.potScore(d, G, k); Y.payExact(g.village, G, k); end(rank); return { msg: 'ใส่' + nameOf(k) + 'ลงหม้อ', consume: true } }
    if (id === 'harvest') {
      if (a === 'item') { if (F.on.length >= 3) return { msg: 'โต๊ะเต็มแล้ว คลิกโต๊ะเพื่อหยิบกลับ' }; F.on.push(o.item); rebuild(); return { msg: 'วาง' + nameOf(o.item) + 'บนโต๊ะ', consume: true } }
      if (a === 'centre' && F.on.length) { F.on.pop(); rebuild(); return { msg: 'หยิบกลับแล้ว' } }
      if (a === 'host') { if (!F.on.length) return { msg: 'วางของบนโต๊ะก่อน' }; const R = Y.tableScore(d, G, F.on); for (const k of F.on) Y.payExact(g.village, G, k); const nm = w => life()[w]?.name || w; end(R.rank, [R.marks.map(m => m.item ? `${nm(m.who)}ชอบ${nameOf(m.item)} ${m.mark} คะแนน` : `${nm(m.who)}ยังไม่เจอของที่ชอบ`).join('<br>')]) } return null;
    }
    if (id === 'walk') {
      if (a === 'pick') { begin(F.pick[+b]); return null }
      if (a === 'beast') { const B = F.beast; if (B.bolt) { B.bolt = false; F.calm = 55; F.trail = []; return { msg: B.a.name + 'กลับมาแล้ว' } } const t = performance.now(); if (t - F.patAt < 700) return null; F.patAt = t; F.calm = Math.min(100, F.calm + Y.WALK.pat); return { msg: 'ลูบ' + B.a.name + 'เบา ๆ' } }
      if (a === 'stop' && +b === F.got && !F.beast.bolt) { if (dist(F.beast, hero) > 4) return { msg: 'รอ' + F.beast.a.name + 'ก่อน' }; const scare = F.scares.includes(F.got); F.got++; if (scare) F.calm = Math.max(0, F.calm - Y.WALK.scare); if (F.got >= F.stops.length) { end(Y.walkRank(F.bolts, F.beast.a.hearts)); return { msg: 'ครบรอบแล้ว', consume: true } } rebuild(); return { msg: scare ? F.beast.a.name + 'ตกใจ! หยุดลูบก่อน' : `ผ่าน ${F.got} จาก ${F.stops.length}`, consume: true } } return null;
    }
    if (a === 'centre') { if (F.flame < 96) { F.flame = 100; return { msg: 'ไฟติดแล้ว' } } return null }
    if (a === 'lamp' && !F.lit.includes(+b)) { if (F.flame <= 0) return { msg: 'ไฟดับแล้ว กลับไปจุดใหม่ที่เตา' }; F.lit.push(+b); rebuild(); if (F.lit.length >= F.doors.length) end(3); return { msg: `โคมดวงที่ ${F.lit.length}` } } return null;
  }
  function step(dt) {
    const sp = last ? Math.hypot(hero.u - last.u, hero.v - last.v) / Math.max(dt, .001) : 0, moving = sp > .25; last = { u: hero.u, v: hero.v }; if (!F || talking()) return;
    if (id === 'pot') show('ซุปหม้อนี้ขาดอะไร', `ถามแล้ว ${F.told.length} จาก 3 คน · หยิบตะกร้าหนึ่งใบใส่หม้อ`);
    else if (id === 'harvest') show('โต๊ะประกวดของเรา', F.on.length ? F.on.map(nameOf).join(' · ') : 'วางได้สามตะกร้า · ถามกรรมการได้');
    else if (id === 'walk' && F.pick) show('เลือกตัวที่จะพาเดิน', F.pick.map(a => `${a.name} ${a.hearts} ดวง`).join(' · '));
    else if (id === 'walk') {
      const B = F.beast, tr = F.trail; if (!tr.length || dist(tr[tr.length - 1], hero) > .3) tr.push({ u: hero.u, v: hero.v }); if (tr.length > 60) tr.shift();
      if (B.bolt) { B.run -= dt; if (B.run > 0) { const a = Math.atan2(B.v - hero.v, B.u - hero.u); for (const t of [0, .7, -.7, 1.4, -1.4]) { const u = B.u + Math.cos(a + t) * 5.5 * dt, v = B.v + Math.sin(a + t) * 5.5 * dt; if (free(u, v)) { B.right = u > B.u; B.u = u; B.v = v; break } } } }
      else { F.calm = Y.calmStep(F.calm, dt, moving); while (tr.length > 1 && dist(tr[0], B) < .35) tr.shift(); if (dist(B, hero) > 1.5 && tr[0]) { const q = tr[0], L = dist(q, B) || 1, s = Math.min(L, (dist(B, hero) > 4 ? 9 : 5.2) * dt); B.right = q.u > B.u; B.u += (q.u - B.u) / L * s; B.v += (q.v - B.v) / L * s } if (F.calm <= 0) { B.bolt = true; B.run = 1.6; F.bolts++; rebuild() } }
      show(B.bolt ? B.a.name + 'วิ่งหนีไปแล้ว' : 'จูง' + B.a.name, B.bolt ? 'เดินไปรับกลับมา' : F.calm < Y.WALK.low ? 'มันยังตกใจอยู่ หยุดแล้วคลิกที่ตัวเพื่อลูบ' : `ผ่านแล้ว ${F.got} จาก ${F.stops.length} บ้าน`, F.calm, F.calm < Y.WALK.low ? 'bad' : '');
    } else {
      F.t += dt; const d = now().d, w = Y.gust(d, F.t), f = F.flame; F.flame = Y.flameStep(F.flame, dt, moving, w); if (f > 0 && F.flame <= 0) root.Toast?.show('ไฟดับแล้ว กลับไปจุดใหม่ที่เตาของกัส'); const left = Math.max(0, Math.ceil(Y.LAMPS.time - F.t));
      show(w ? 'ลมแรง ยืนนิ่งไว้' : Y.warn(d, F.t) ? 'ลมกำลังมา' : 'คืนส่งโคม', `จุดแล้ว ${F.lit.length} จาก ${F.doors.length} ดวง · เหลือ ${left} วินาที`, F.flame, w || F.flame < 30 ? 'bad' : ''); if (!left) end(Y.lampRank(F.lit.length));
    }
  }

  /* ---------- drawing (into the sprites of the 3D town, origin at the feet) ---------- */
  function img(g, src, h, dx = 0, dy = 0) { const i = pic(src); if (i) { const w = h * i.naturalWidth / i.naturalHeight; g.drawImage(i, dx - w / 2, dy - h, w, h) } return !!i }
  const ware = k => { const p = Y.plain(k); return root.Garden?.CROPS?.[p] ? `assets/crops/${p}-4.webp` : p === 'egg' || p === 'omelette' ? ART.egg : /milk|cheese/.test(p) ? ART.milk : p === 'flour' ? ART.sack : '' };
  function beast(g, a, right) { const KIT = { chicken: 8, sheep: 9, cow: 10 }, w = { chicken: 30, goat: 46, sheep: 54, cow: 76 }[a.kind]; g.save(); if (a.kind === 'goat') { const i = pic(ART.goat), k = w / 285; if (i) { if (!right) g.scale(-1, 1); g.drawImage(i, 115, 141, 285, 347, -142 * k, -347 * k, 285 * k, 347 * k) } } else { const i = pic(ART.props), n = KIT[a.kind]; if (i) { const cw = i.naturalWidth / 4, ch = i.naturalHeight / 3, h = w * ch / cw; if (right) g.scale(-1, 1); g.drawImage(i, n % 4 * cw, Math.floor(n / 4) * ch, cw, ch, -w / 2, -h * .9, w, h) } } g.restore() }
  function draw(g, o, t) {
    const sp = spots.find(s => s.key === o.key); if (!sp) return; const p = project(o.u, o.v), k = o.kind.slice(5); g.save(); g.translate(p.x, p.y + 4);
    if (k === 'pot') img(g, ART.pot, 86); else if (k === 'fire') img(g, ART.fire, 74);
    else if (k === 'table') { img(g, ART.table, 84); (F?.on || []).forEach((x, i) => { const s = ware(x); img(g, ART.basket, 20, (i - 1) * 24, -56 + Math.abs(i - 1) * -3); if (s) img(g, s, 24, (i - 1) * 24, -62 + Math.abs(i - 1) * -3) }) }
    else if (k === 'basket') { const s = ware(sp.item); img(g, ART.basket, 34); if (s) img(g, s, 36, 0, -16) }
    else if (k === 'lamp') { if (!sp.lit) { g.globalAlpha = 1; g.filter = 'grayscale(.9) brightness(.55)' } img(g, ART.lamp, 58, 0, -2); g.filter = 'none'; if (sp.lit) { g.globalCompositeOperation = 'lighter'; const r = 40 + Math.sin(t * .006 + o.phase) * 3, q = g.createRadialGradient(0, -26, 2, 0, -26, r); q.addColorStop(0, '#ffc86a99'); q.addColorStop(1, '#ffb04000'); g.fillStyle = q; g.fillRect(-r, -26 - r, r * 2, r * 2) } }
    else if (k === 'beast') beast(g, sp.beast, sp.live?.right);
    else if (k === 'flag') img(g, 'assets/interior/price-post.webp', 50);
    g.restore();
  }

  /* ---------- the day ---------- */
  const usable = () => { const g = V(), m = g?.village?.story?.mode; return !!g && ['done', 'off'].includes(m) && !root.TownNPC?.town && !!root.TownNPC?.list?.() && locations.length > 0 && typeof hero.u === 'number' };
  function refresh(force) {
    if (talking() && !force) return;   // the people stay until the last word
    const t = usable() ? now() : null, k = t && (F ? id : Y.openNow(V().village, t.d, t.m)); if (k === id && !force) return;
    if (!k || k !== id) { if (stage) { root.TownNPC?.unguest?.(stage.ids); root.TownNPC?.own?.(false) ; root.TownNPC?.own?.(true, []) } stage = null; F = null; hud.hidden = true }
    id = k || null; if (id) { stage ||= place(); if (!stage) { id = null; return } stage.crew ||= around(stage.centre, 3, 3.4, 2.4, stage.used); cast([{ who: Y.FESTS[id].host, at: stage.host }, ...crew().map((c, i) => ({ who: c.who, at: stage.crew[i] })).filter(x => x.at)]) } rebuild();
  }
  function targets() { refresh(); return id && spots.length ? { id: 'fest:' + id, npc: [], place: [], exit: false, spots, label: Y.FESTS[id].name } : null }
  function update(t) { const dt = Math.min(.1, (t - lt) / 1000 || 0); lt = t; if (id) step(dt) }
  root.FestPlay = { targets, use, draw, update, talking, state: () => ({ id, F, spots }), next };
})(window);
