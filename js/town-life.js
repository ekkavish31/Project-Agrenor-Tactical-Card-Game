/* v98.1651 · town-life.html: the life of a town or of a room, set up by hand or at random (user, 25 Dec 2026: "ขอ เครื่องมือ จำลองชีวิตเมือง, ชีวิตในสถานที่ … เลือกเมือง, จุดที่ต้องการ, เลือก event เมือง (ถ้ามี), เลือกตัวเดิน, เสก npc ชาวเมือง ออกมาเดิน").
   The stage is the game's own page (village-3d.html · village-place.html) in a frame, spoken to with the messages of js/village-town-bridge.js, so what is seen here is what the game does.
   This page stands where the game's page does: window.GameHost = the save, window.Story = the event of the town (js/town-quest.js asks it). The save is a COPY (js/bench-probe.js, data-bench): nothing here reaches the real one.
   Extra people: TownNPC.guest (js/town-npcs.js) in the street, PlacePeople.guest (js/place-people.js) in a room.
   Events are the game's: a town's event of the day (js/town-events.js) and the story's crossroads (js/crossroads.js), which stand in their person at the place the game gives them.
   Ready-made events (js/town-presets.js): one button sets everything; another town chosen after it plays the same event there. ?preset=
   ?town= &dist= &spot= &event= &walker= &mode= &time= &n= open one set-up · TownLife = the console's way in */
(function (root) {
  'use strict';
  const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search), any = a => a[Math.floor(Math.random() * a.length)], WS = root.WorldState, P = root.VillageLife.P, SET = root.Settlements.SETTLEMENTS, FOLK = root.TownFolk;
  const HOME = 'fernvale', MOST = 40;   /* js/town3d/actors3d.js draws 48 characters at once */
  const EXTRA = { darren: 'เซอร์ดาร์เรน', helga: 'พี่น้องเฮลกา', ingrid: 'อิงริด' }, nameOf = id => id === 'mother' ? 'มารีนา' : P[id]?.name || EXTRA[id] || id;
  const PEOPLE = [...Object.keys(P).filter(id => P[id].look?.sprite), ...Object.keys(EXTRA)], spriteOf = id => P[id]?.look?.sprite || id;
  /* the rooms made in 3D so far (js/place-3d.js LAYOUT, js/town3d/insides/house-*.json), by the key of their door in the town (V3D.PLACES) */
  const ROOMS = { market: 'ตลาด', forge: 'โรงตีเหล็ก', home: 'บ้านของเรา', guild: 'สมาคมนักผจญภัย', inn: 'โรงแรม', temple: 'วิหาร', shop: 'ร้านของทั่วไป' };
  const HOUSES = { npc1: 'tom', lin: 'lin', npc3: 'ken', npc4: 'berg', mira: 'mira', npc6: 'joe', npc7: 'shep', npc8: 'ella', npc9: 'saf', npc10: 'oren', npc11: 'gus', npc12: 'dork', npc13: 'hilda', npc14: 'bryn', npc15: 'kier' }, HOUSE_ID = { lin: 'npc2', mira: 'npc5' };
  const roomName = k => ROOMS[k] || 'บ้าน' + nameOf(HOUSES[k]);

  const S = { town: HOME, dist: '', spot: '', event: '', walker: 'male', mode: 'auto', preset: '', guests: [] };
  let frame = null, src = '', up = false, turn = 0, serial = 0, ev = null;
  const win = () => up ? frame?.contentWindow : null, inside = () => S.spot.startsWith('in:'), room = () => S.spot.slice(3);
  const post = m => frame?.contentWindow?.postMessage({ source: 'project-a-game', ...m }, '*'), say = t => { $('note').textContent = t };
  const wait = async (f, ms = 240000) => { for (const end = performance.now() + ms; performance.now() < end;) { const v = f(); if (v) return v; await new Promise(r => setTimeout(r, 60)) } return null };

  /* ---------- the game's page as the frame sees it ---------- */
  root.GameHost = { game: () => WS.game(), save() { }, heroName: () => WS.heroName() };
  root.Story = {
    timeScale: () => +$('speed').value, talked: () => false,
    questTargets() { if (!ev || ev.done || inside()) return null; if (ev.npc) return { id: ev.key, npc: [ev.npc], place: [], exit: false, spots: [], label: ev.label }; return ev.kind ? { id: ev.key, npc: [], place: [], exit: false, label: ev.label, spots: [{ key: ev.key, kind: ev.kind, n: Math.max(0, ev.n - ev.got), near: ev.near, spread: ev.spread, flee: !!ev.flee, label: ev.label, mark: true }] } : null },
    async questEvent(e) { if (!ev || e?.key !== ev.key) return null; ev.got++; if (ev.got < ev.n) return { msg: (ev.stepMsg || '✔') + ' (' + ev.got + '/' + ev.n + ')', consume: true }; ev.done = true; return { msg: ev.doneMsg || '✔', consume: true } }
  };
  const state = () => { const g = WS.game(); return { location: 'home', name: WS.heroName(), day: g.day, minutes: g.minutes, hp: g.hp, stamina: g.stamina ?? 100, coins: g.village.coins, message: '', exits: [], actions: [] } };

  /* ---------- opening a town or a room ---------- */
  const urlOf = () => {
    if (!inside()) return 'village-3d.html?' + new URLSearchParams(S.town === HOME ? { check: 1 } : { town: S.town, ...(S.dist ? { district: S.dist } : {}) });
    const k = room(), who = HOUSES[k]; return 'village-place.html?' + new URLSearchParams(who ? { place: HOUSE_ID[k] || k, kind: 'house', owner: who, name: roomName(k), view: '3d' } : { place: k, view: '3d' });
  };
  function open() {
    const u = urlOf(); keep(); if (u === src && up) return apply(); if (u === src) return;   /* still loading: apply() follows by itself */
    root.CheckCapture.stop().then(n => { if (n) say('บันทึกแล้ว ' + n) }, () => { }); src = u; up = false; turn++; frame?.remove(); frame = document.createElement('iframe'); frame.title = 'ฉากในเกม'; frame.allow = 'fullscreen'; frame.src = u; $('stage').append(frame);
    $('busy').hidden = !inside(); $('busy').textContent = 'กำลังเปิด' + (inside() ? roomName(room()) : 'เมือง'); say('กำลังโหลด ' + title());
  }
  const title = () => SET[S.town].name + (S.dist ? ' · ' + (districts().find(d => d.id === S.dist)?.name || '') : '') + (inside() ? ' · ใน' + roomName(room()) : '');
  const districts = (t = S.town) => t === HOME ? [] : root.TownMaps.districts(t) || [];
  addEventListener('message', e => {
    if (!frame || e.source !== frame.contentWindow || !/^project-a-(town|place)$/.test(e.data?.source)) return; const m = e.data;
    if (m.type === 'ready') { up = true; post({ type: 'init', data: state() }); post({ type: 'visibility', visible: true }); apply() }
    else if (m.type === 'loadprogress' && !up) $('busy').textContent = 'กำลังเปิด' + roomName(room());
    else if (m.type === 'leave') { S.spot = 'p:' + room(); open() }
    else if (m.type === 'district') { S.dist = m.district; S.spot = 'p:link-' + (new URLSearchParams(String(m.src).split('?')[1]).get('from') || 'main'); fillTown(); open() }
    else if (m.type === 'arrive') arrive(m);
  });
  function arrive(m) {
    const p = win()?.V3D?.PLACES.find(p => p.msg.id === m.id && (!m.placeId || p.msg.placeId === m.placeId)); if (!p) return;
    if (S.town === HOME && (ROOMS[p.key] || HOUSES[p.key])) { S.spot = 'in:' + p.key; open(); return }
    post({ type: 'place', id: m.id, ok: true, actions: [], message: p.gate ? 'นอกเมืองเป็นแผนที่โลก ไม่ได้อยู่ในเครื่องมือนี้' : 'ข้างในที่นี่ยังไม่ได้ทำเป็น 3D' });
  }

  /* ---------- the set-up put into the open page ---------- */
  async function apply() {
    const my = ++turn, w = frame.contentWindow; if (!await wait(() => my !== turn || (inside() ? w.Place3D?.room && w.PlacePeople : w.V3D && w.TownNPC?.list())) || my !== turn) return;
    $('busy').hidden = true; hook(w); fillSpots(w); hud(); own(); people(w).unguest(); if (!$('stage').matches(':focus-within') && S.mode === 'hand') w.focus();
    stand(w); if (S.preset) { if (!await compose(w, my)) return } else strike(w); startEvent(w); for (const g of S.guests) put(w, g); own(); listGuests(); say(title() + (S.preset ? ' · ' + PRESETS[S.preset].name : ''));
  }

  /* ---------- ready-made events (js/town-presets.js) ---------- */
  const PRESETS = root.TownPresets.LIST;
  /* the people and things of the event in the open town; the camera keeps the scene in view until somebody walks */
  async function compose(w, my) {
    let O; say('กำลังจัดฉาก ' + PRESETS[S.preset].name); try { if (!inside()) await w.V3D.stage([]); if (my !== turn) return false; O = root.TownPresets.build(S.preset, w); if (!inside()) await w.V3D.stage(O.props) } catch (e) { console.error(e); S.preset = ''; say('จัดฉากนี้ไม่สำเร็จ: ' + e.message); showPreset(); return true }
    if (my !== turn) return false; S.guests = O.cast.slice(0, MOST).map(c => ({ ...c, id: 'life-' + ++serial })); if (inside()) return true;
    const V = w.V3D, t0 = w.performance.now(), base = V.basePpu(); V.look({ ppu: Math.min(base, w.innerWidth / O.wide, w.innerHeight / O.wide * 1.75) }); V.turnTo(0, undefined, true);
    const eye = () => { if (my !== turn || S.walker !== 'none' || S.mode !== 'stay') return; const p = typeof O.eye === 'function' ? O.eye(clockOf(w) ?? (w.performance.now() - t0) / 1000) : O.eye; V.H.x = p[0]; V.H.z = p[1]; w.requestAnimationFrame(eye) }; eye(); return true;
  }
  const clockOf = w => { const g = S.guests.find(g => g.drill); return g && g.at ? g.at.t : null };   /* the people's own seconds: on a slow computer they fall behind the wall clock */
  function strike(w) { if (inside() || !w.V3D.staged()) return; w.V3D.stage([]); w.V3D.look({ ppu: w.V3D.basePpu() }) }
  function preset(id, town) {
    const E = PRESETS[id]; S.preset = id; S.town = town || E.town; S.dist = ''; S.event = ''; S.spot = E.room ? 'in:' + E.room : 'square'; S.guests = []; S.walker = $('walker').value = 'none'; S.mode = 'stay'; $('own').checked = !!E.room; $('speed').value = '0'; WS.setTime(WS.game().day, E.time);
    fillTown(); mode(); listGuests(); showPreset(); clock(); open();
  }
  function showPreset() { for (const b of $('presets').children) b.setAttribute('aria-pressed', b.dataset.p === S.preset); $('presetAbout').hidden = !S.preset; $('presetAbout').textContent = S.preset ? PRESETS[S.preset].about : '' }
  const unset = () => { if (!S.preset) return; S.preset = ''; S.guests = []; $('own').checked = true; $('speed').value = '1'; showPreset() };
  $('presets').append(...Object.entries(PRESETS).map(([k, E]) => { const b = document.createElement('button'); b.dataset.p = k; b.textContent = E.name; b.title = E.about + ' · ' + SET[E.town].name; b.onclick = () => preset(k); return b }));
  const people = w => inside() ? w.PlacePeople : w.TownNPC, own = () => { const w = win(); if (w) people(w)?.own($('own').checked, [S.walker, ...S.guests.map(g => g.pic)]) };   /* nobody is in two places */
  /* the chosen person is drawn where the game draws the hero, in the same map pixels as every villager */
  const picture = (id, w) => /^folk/.test(id) ? w.TownFolk?.LOOKS[+id.slice(4)]?.id : spriteOf(id);
  const scaleKey = id => 'npc:' + (/^folk/.test(id) ? 'folkkit' : id);
  function hook(w) {
    const lead = S.walker === 'female' ? 'female' : 'male'; root.__AG_BENCH.local.set('projectA.heroVariant', lead);
    try { const m = w.HeroVariant?.motionFor(lead); if (m) w.TownArt.setMotion(m) } catch (e) { console.warn('[town-life] walk pictures', e) }
    if (w.__life) return; w.__life = true; const hero = w.TownArt.hero, build = w.PlaceBuild?.drawHero; let gait = 0, last = null;
    const other = (g, p, dir, t, walking) => {
      if (S.walker === 'none') return true; if (S.walker === 'male' || S.walker === 'female') return false; const at = w.V3D?.H, id = S.walker;
      if (at) { if (last) gait += Math.min(1, Math.hypot(at.x - last.x, at.z - last.z)) / 1.25; last = { x: at.x, z: at.z } }   /* the legs follow the ground: js/town-npcs.js STRIDE */
      w.VillagerDraw(g, { sprite: picture(id, w), small: !!P[id]?.look?.small }, p.x, p.y, t, { walking, face: dir, phase: 0, gait: at && walking ? gait : null, poseAdj: true, scale: inside() ? w.placeScale() * (w.CharScaleAdjust?.factor('village', scaleKey(id).slice(4)) || 1) : w.VillageAssetEdit.charScale(scaleKey(id)) }); return true;
    };
    w.TownArt.hero = (g, p, d, t, walking, ...a) => other(g, p, a[1] || d, t, walking) || hero(g, p, d, t, walking, ...a);
    if (build) w.PlaceBuild.drawHero = (g, p, face, size, c) => S.walker === 'male' || S.walker === 'female' ? build(g, p, face, size, c) : false;
    if (w.HeroFollower) { const f = w.HeroFollower.objects; w.HeroFollower.objects = (...a) => $('follow').checked && S.walker !== 'none' ? f(...a) : [] }
  }
  /* a free spot at a distance from the walker */
  function near(w, from, to, at) {
    if (inside()) { const h = at || w.Place25D.getHero(); for (let i = 0; i < 60; i++) { const a = Math.random() * 7, r = from + Math.random() * (to - from), p = { u: h.u + Math.cos(a) * r, v: h.v + Math.sin(a) * r }; if (!w.Place25D.blocked(p.u, p.v)) return p } return { u: h.u, v: h.v } }
    const V = w.V3D, SH = w.V3DShim, h = at || V.H; let any = null;
    for (let i = 0; i < 40; i++) { const a = Math.random() * 7, r = from + Math.random() * (to - from), c = V.NAV.nearestFree(h.x + Math.cos(a) * r, h.z + Math.sin(a) * r, 4); if (!c) continue; const [x, z] = V.NAV.centre(...c); any = { x, z, u: SH.toU(x), v: SH.toV(z) }; if (V.NAV.findPath(V.H.x, V.H.z, x, z).length) return any }
    return any || { x: h.x, z: h.z, u: SH.toU(h.x), v: SH.toV(h.z) };
  }
  function stand(w) { if (inside()) return; const p = w.V3D.PLACES.find(p => 'p:' + p.key === S.spot); if (p) w.V3D.look({ x: p.stand[0], z: p.stand[1] }); else if (S.spot === 'square') { const d = w.door(w.locations.find(o => o.id === 'square')); w.V3D.look({ x: w.V3DShim.toX(d.u), z: w.V3DShim.toZ(d.v) }) } }

  /* ---------- events ---------- */
  const daily = () => S.town === HOME ? [] : Object.entries(root.TownEvents.EVENTS), story = () => root.Crossroads.EVENTS.filter(e => !e.towns || e.towns.includes(S.town));   /* the event of the day belongs to the towns of the world map (js/world-map.js townVisit) */
  const plain = t => String(typeof t === 'string' ? t : '').replace(/<[^>]+>/g, '').replace(/\{name\}/g, WS.heroName() || 'ตัวเอก');
  function startEvent(w) {
    ev = null; if (!w || inside()) return aboutEvent(); const [kind, id] = S.event.split(':');
    people(w).unguest(['event']);
    if (kind === 'day') { const E = root.TownEvents.WALK[id]; ev = { key: 'life:' + id + ':' + ++serial, got: 0, done: false, ...(E || {}), text: root.TownEvents.EVENTS[id].text + (E ? '' : '\nเกมเก็บเงินตอนเข้าเมือง ไม่มีอะไรให้เห็นบนถนน') } }
    if (kind === 'story') {
      const e = root.Crossroads.EVENTS.find(e => e.id === id), known = e.who && w.VillagerDraw.sprites(spriteOf(e.who)).info; ev = { key: 'life:' + id + ':' + ++serial, label: e.title, text: e.cast + '\n' + plain(e.text), choices: (e.choices || []).map(c => plain(c.label)) };
      const here = known && $('own').checked && w.TownNPC.list().find(n => n.id === e.who && !n.hidden);
      if (here) ev.npc = e.who;   /* he lives here: the game's ◆ shows where he is */
      else {
        let an = 'at:people'; const M = w.TownMaps.on ? w.TownMaps.get() : null; if (M) try { an = root.TownWalkMaps.person(e.who, e.cast, S.town, root.TownWalkMaps.mapOf(S.town)) || an } catch (x) { console.warn('[town-life] station', e.id, x) }
        const p = M && (w.V3D.PLACES.find(p => p.msg.anchors?.includes(an)) || w.V3D.PLACES.find(p => p.msg.anchors?.includes('at:people'))); if (p) w.V3D.look({ x: p.stand[0], z: p.stand[1] });
        w.TownNPC.guest({ id: 'event', name: e.cast, look: { sprite: known ? spriteOf(e.who) : FOLK.LOOKS[id.length % FOLK.PAIRS.length].id }, as: e.who || undefined, stay: true, face: 'SW' }, near(w, 1.6, 2.4)); if (!known) ev.text += '\n(ตัวละครนี้ยังไม่มีภาพ ใช้ชาวเมืองยืนแทน)';
      }
    }
    aboutEvent();
  }
  function aboutEvent() { $('about').hidden = !ev; if (!ev) return; $('about').querySelector('p').textContent = ev.text; $('about').querySelector('ol').replaceChildren(...(ev.choices || []).map(t => Object.assign(document.createElement('li'), { textContent: t }))); $('replay').hidden = !ev.kind }

  /* ---------- the people one adds ---------- */
  const women = FOLK.PAIRS.flatMap((p, i) => p.tone ? [] : [i]), men = FOLK.PAIRS.flatMap((p, i) => p.tone ? [i] : []);
  const folkOf = who => { const pool = who === 'women' ? women : who === 'men' ? men : [...women, ...men], used = new Set(S.guests.map(g => g.pic)), free = pool.flatMap(i => Array.from({ length: FOLK.VARIANTS }, (_, v) => 'folk' + (v * FOLK.PAIRS.length + i))).filter(x => !used.has(x)); return any(free) };
  const folkName = pic => { const i = +pic.slice(4) % FOLK.PAIRS.length; return women.includes(i) ? 'ชาวเมืองหญิง ' + (women.indexOf(i) + 1) : 'ชาวเมืองชาย ' + (men.indexOf(i) + 1) };
  function add(who, n = 1) {
    if (!n) return; n = Math.min(n, MOST - S.guests.length); if (n <= 0) return say('เสกได้มากสุด ' + MOST + ' คน'); const w = win();
    for (let i = 0; i < n; i++) { const pic = PEOPLE.includes(who) ? who : folkOf(who), g = { id: 'life-' + ++serial, pic, name: /^folk/.test(pic) ? folkName(pic) : nameOf(pic) }; S.guests.push(g); if (w) put(w, g) } own(); listGuests();
  }
  function put(w, g) {
    const folk = /^folk/.test(g.pic), more = !S.preset || !g.drill && !g.at ? null : g.drill ? { phase: g.phase, quiet: true, crowd: true, drill: t => { g.at.t = t; return g.drill(t) } } : { stay: true, face: g.face }; if (g.drill) { const p = g.drill(0), T = w.V3DShim; g.at = { u: T.toU(p.x), v: T.toV(p.z), t: 0 } }
    people(w).guest({ id: g.id, name: g.name, look: { sprite: picture(g.pic, w), small: !!P[g.pic]?.look?.small }, as: folk ? 'folkkit' : g.pic, crowd: folk, speed: .85 + Math.random() * .4, ...more }, g.at || near(w, 2, inside() ? 5 : 11));
  }
  function listGuests() {
    $('count').textContent = 'เสกแล้ว ' + S.guests.length + ' คน'; $('clear').disabled = !S.guests.length;
    $('guests').replaceChildren(...S.guests.map(g => { const li = document.createElement('li'), b = document.createElement('button'); li.append(g.name, b); b.textContent = '✕'; b.setAttribute('aria-label', 'เอา' + g.name + 'ออก'); b.onclick = () => { S.guests = S.guests.filter(x => x !== g); const w = win(); if (w) people(w).unguest([g.id]); own(); listGuests() }; return li }));
  }

  /* ---------- walking by itself: to the event while there is one, else from place to place ---------- */
  let idle = 0;
  setInterval(() => {
    const w = win(); clock(); if (!w || document.hidden || S.mode !== 'auto' || !(inside() ? w.Place3D?.room : w.V3D)) return; if (idle > performance.now()) return;
    if (inside()) { if (w.Place25D.getPath().length) return; for (let i = 0; i < 6; i++) if (w.Place25D.walk(near(w, 2, 7))) break; idle = performance.now() + 2000 + Math.random() * 3000; return }
    if (w.path.length || w.document.querySelector('dialog[open]')) return; idle = performance.now() + 1200 + Math.random() * 2500;
    if (ev && !ev.done && ev.kind && w.TownQuest?.guide?.()) return;
    const p = any(w.V3D.PLACES.filter(p => !p.gate && !p.link)), a = near(w, 1.5, 4, { x: p.stand[0], z: p.stand[1] }); w.V3D.walkTo(a.x, a.z);
  }, 400);

  /* ---------- controls ---------- */
  const option = (v, t) => new Option(t, v), group = (label, list) => { const g = document.createElement('optgroup'); g.label = label; g.append(...list); return g };
  const SIZE = { village: 'หมู่บ้าน', town: 'เมือง', city: 'นคร' };
  $('town').append(...Object.entries(SIZE).map(([k, l]) => group(l, Object.entries(SET).filter(([, t]) => t.size === k).sort(([a], [b]) => (b === HOME) - (a === HOME)).map(([id, t]) => option(id, t.name)))));
  $('walker').append(group('ตัวเอก', [option('male', 'พี่ชาย'), option('female', 'น้องสาว')]), group('คนในเรื่อง', PEOPLE.map(id => option(id, nameOf(id)))), group('ชาวเมือง', [...women, ...men].map(i => option('folk' + i, folkName('folk' + i)))), option('none', 'ไม่มีตัวเดิน ดูอย่างเดียว'));
  $('who').append(option('all', 'ชาวเมือง สุ่ม'), option('women', 'ชาวเมืองหญิง สุ่ม'), option('men', 'ชาวเมืองชาย สุ่ม'), group('คนในเรื่อง', PEOPLE.map(id => option(id, nameOf(id)))));
  function fillTown() {
    const D = districts(); if (!D.some(d => d.id === S.dist && !d.main)) S.dist = ''; $('town').value = S.town; $('distL').hidden = !D.length; $('dist').replaceChildren(...D.map(d => option(d.main ? '' : d.id, d.name))); $('dist').value = S.dist;
    const day = daily(), st = story(); $('event').replaceChildren(option('', 'ไม่มี'), ...(day.length ? [group('อีเวนต์ประจำวัน', day.map(([k, e]) => option('day:' + k, e.name)))] : []), ...(st.length ? [group('เหตุการณ์ในเรื่อง', st.map(e => option('story:' + e.id, e.title)))] : []));
    $('event').value = S.event; if ($('event').selectedIndex < 0) $('event').value = S.event = ''; fillSpots(win());
  }
  function fillSpots(w) {
    const list = !inside() && w?.V3D && src === urlOf() ? w.V3D.PLACES.map(p => option('p:' + p.key, p.name)) : [], rooms = S.town === HOME ? [...Object.keys(ROOMS), ...Object.keys(HOUSES)].map(k => option('in:' + k, roomName(k))) : [];
    $('spot').replaceChildren(option('square', inside() ? 'กลับออกไปในเมือง' : 'ลานกลาง'), ...(list.length ? [group('หน้าประตู', list)] : []), ...(rooms.length ? [group('ข้างในอาคาร', rooms)] : []));
    if (S.spot && S.spot !== 'square' && !inside() && list.length && !list.some(o => o.value === S.spot)) S.spot = 'square'; $('spot').value = S.spot || 'square'; $('event').disabled = inside(); $('event').title = inside() ? 'อีเวนต์เกิดกลางเมือง ไม่ได้เกิดในอาคาร' : '';
  }
  function mode() { for (const b of $('mode').children) b.setAttribute('aria-pressed', b.dataset.m === S.mode); const w = win(); if (w && S.mode !== 'auto') { if (inside()) w.Place25D.setHero({}); else w.path = [] } idle = 0 }
  function hud() { const d = frame?.contentDocument; if (!d?.head) return; let s = d.getElementById('lifeHud'); if (!s) { s = d.createElement('style'); s.id = 'lifeHud'; d.head.append(s) } s.textContent = $('hud').checked ? '' : HIDE }
  const HIDE = '#townGameMenu,#townGameHud>*,#status,#walkCancel,#hud,#title,#subtitle{display:none!important}';
  let held = false; function clock() { const g = WS.game(), h = String(Math.floor(g.minutes / 60)).padStart(2, '0') + ':' + String(Math.floor(g.minutes % 60)).padStart(2, '0'); $('clock').textContent = 'วันที่ ' + g.day + ' · ' + h; if (!held) $('time').value = g.minutes }
  function keep() { const q = { town: S.town, dist: S.dist, spot: S.spot, event: S.event, walker: S.walker, mode: S.mode, preset: S.preset }; for (const k in q) if (!q[k]) delete q[k]; history.replaceState(null, '', '?' + new URLSearchParams(q)) }
  function random() {
    unset();
    const towns = Object.keys(SET); S.town = Math.random() < .25 ? HOME : any(towns); S.dist = any(['', ...districts().filter(d => !d.main).map(d => d.id)]); S.event = '';
    const rooms = [...Object.keys(ROOMS), ...Object.keys(HOUSES)], M = S.town === HOME ? null : root.TownMaps.get(S.town, S.dist || undefined);
    S.spot = S.town === HOME ? any([() => 'in:' + any(rooms), () => 'p:' + any(rooms), () => 'square'])() : any(['square', ...M.base.filter(b => b[0] !== 'square').map(b => 'p:' + b[0])]);
    const events = [...daily().map(([k]) => 'day:' + k), ...story().map(e => 'story:' + e.id)]; if (!inside() && events.length && Math.random() < .8) S.event = any(events);
    S.walker = any(['male', 'female', any(PEOPLE), 'folk' + any([...women, ...men])]); S.mode = 'auto'; S.guests = []; WS.setTime(WS.game().day, Math.random() < .8 ? 360 + Math.floor(Math.random() * 780) : Math.floor(Math.random() * 1440));
    const old = win(); up = up && urlOf() === src; add('all', 5 + Math.floor(Math.random() * 14)); if (old && up) people(old).unguest();
    $('walker').value = S.walker; fillTown(); mode(); open();
  }
  $('town').onchange = e => { if (S.preset && !PRESETS[S.preset].room) return preset(S.preset, e.target.value); unset(); S.town = e.target.value; S.dist = ''; S.spot = 'square'; fillTown(); open() }; $('dist').onchange = e => { unset(); S.dist = e.target.value; S.spot = 'square'; fillTown(); open() };
  $('spot').onchange = e => { unset(); S.spot = e.target.value; open() }; $('event').onchange = e => { const was = S.preset; unset(); S.event = e.target.value; keep(); if (was) apply(); else startEvent(win()) }; $('replay').onclick = () => startEvent(win());
  $('walker').onchange = e => { S.walker = e.target.value; keep(); const w = win(); if (w) hook(w); own() }; $('mode').onclick = e => { if (!e.target.dataset.m) return; S.mode = e.target.dataset.m; keep(); mode(); if (S.mode === 'hand') win()?.focus() };
  $('spawn').onclick = e => { if (e.target.dataset.n) add($('who').value, +e.target.dataset.n) }; $('clear').onclick = () => { if (S.preset) { unset(); keep(); if (win()) apply(); return } S.guests = []; const w = win(); if (w) { people(w).unguest(); if (S.event) startEvent(w) } own(); listGuests() };
  $('own').onchange = own; $('hud').onchange = hud; $('random').onclick = random; $('time').onpointerdown = () => { held = true }; $('time').onchange = () => { held = false }; $('time').oninput = e => { WS.setTime(WS.game().day, +e.target.value); clock() };
  $('link').onclick = async () => { const u = new URL(location.href); u.searchParams.set('time', Math.floor(WS.game().minutes)); if (S.guests.length) u.searchParams.set('n', S.guests.length); try { await navigator.clipboard.writeText(u.href); say('คัดลอกลิงก์แล้ว') } catch (e) { say('เบราว์เซอร์ไม่ให้คัดลอก ใช้ลิงก์จากแถบที่อยู่แทน') } };

  /* ---------- a picture or a video of the scene (js/check-capture.js) ---------- */
  const layers = () => { const d = win()?.document; return !d ? [] : inside() ? [d.getElementById('world3d'), d.getElementById('world')] : [d.getElementById('world'), d.getElementById('ov')] };   /* the 3D picture, then names and speech over it */
  const shown = () => { if (up && $('busy').hidden && layers()[0]) return true; say('รอฉากโหลดเสร็จก่อน แล้วกดถ่ายอีกครั้ง'); return false };
  const shotName = () => title() + ($('event').value && !inside() ? ' · ' + $('event').selectedOptions[0].text : '') + (S.preset ? ' · ' + PRESETS[S.preset].name : '');
  $('still').onclick = async () => { if (!shown()) return; try { say('บันทึกแล้ว ' + await root.CheckCapture.still(await root.CheckCapture.grab(win(), layers), shotName())) } catch (e) { say('ถ่ายภาพไม่สำเร็จ: ' + e.message) } };
  $('film').onclick = () => { if (root.CheckCapture.on()) { root.CheckCapture.stop(); return } if (!shown()) return; try { say('กำลังถ่ายวิดีโอ กดหยุดเมื่อพอแล้ว'); root.CheckCapture.live({ win: win(), layers, name: shotName(), button: $('film') }).then(n => say('บันทึกแล้ว ' + n), e => say('ถ่ายวิดีโอไม่สำเร็จ: ' + e.message)) } catch (e) { say(e.message) } };

  /* ---------- start ---------- */
  if (SET[Q.get('town')]) S.town = Q.get('town'); S.dist = Q.get('dist') || ''; S.event = Q.get('event') || ''; S.spot = Q.get('spot') || 'square'; if (inside() && (S.town !== HOME || !ROOMS[room()] && !HOUSES[room()])) S.spot = 'square';
  $('speed').value = '1'; $('walker').value = Q.get('walker') || 'male'; if ($('walker').selectedIndex < 0) $('walker').value = 'male'; S.walker = $('walker').value; if (['auto', 'hand', 'stay'].includes(Q.get('mode'))) S.mode = Q.get('mode');
  WS.setTime(WS.game().day, Q.has('time') ? Math.min(1439, Math.max(0, +Q.get('time') || 0)) : 600);
  add('all', Math.min(MOST, Math.max(0, parseInt(Q.get('n') || 0, 10) || 0))); fillTown(); listGuests(); mode(); clock(); if (PRESETS[Q.get('preset')]) preset(Q.get('preset'), SET[Q.get('town')] && Q.get('town')); else open();
  root.TownLife = { S, random, preset, add, win, event: () => ev, ready: () => up && !!frame.contentWindow.__life, errors: () => root.__AG_BENCH.errors };
})(window);
