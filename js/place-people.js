/* v94.02 · Villagers inside the 2.5D sub-maps (village-place.html: market, forge, home and editor-made places).
   Same roster and daily schedule as the village and the place interiors (js/village-life.js): whoever's schedule says "market" between
   9 and 15 stands in the market sub-map, the smith at the forge, the hero's mother at home. Travellers only on the days they are in Fernvale.
   Click a villager → a speech bubble from the village memory (js/village-mind.js). Drawing: js/villager-draw.js (code-drawn people).
   Hooks used by village-place.html: PlacePeople.objects(project, g, t, blocked) → depth-sorted draw objects · PlacePeople.click(worldPoint, project). */
(function (root) {
  'use strict';
  const Q = new URLSearchParams(location.search), L = () => root.VillageLife, CLK = () => root.VillageClock;
  const PLACE = Q.get('kind') || Q.get('place') || '';
  const HOME = PLACE === 'house' ? Q.get('owner') : '';   /* a villager's home: whose */
  let people = [], lastSync = 0, bubble = null, ownOn = true, skipped = [];
  const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h };
  /* is p in this place now? */
  function here(p, day, hour, S) {
    const Lf = L(); if (!Lf || Lf.inParty(S, p.id)) return false; if (root.Mind?.away?.(p.id)) return false;
    if (!Lf.present(p, day, hour)) return false;
    let at = null; for (const [a, b, place] of p.sched || []) if (hour >= a && hour < b) { at = place; break }
    if (at === 'home' || at == null) at = p.home || null;
    if (HOME) return Lf.HOUSE_OF[at || Lf.homeOf(p)] === HOME;
    if (PLACE === 'home') return at === 'home' || at === 'custom-mvqgnp43';
    return at === PLACE;
  }
  /* v98.1589 · a map with M.spots seats people by the tag of their schedule (bar · stage · table …); the innkeeper works behind the counter, the priestess stands by the altar. A benched companion rests at a table. */
  function spotFor(p, hour, taken) {
    const all = root.PLACE_SPOTS?.() || []; if (!all.length) return null;
    const tag = p.benched ? 'table' : KEEPER[PLACE] === p.id ? 'work' : (p.sched || []).find(([a, b]) => hour >= a && hour < b)?.[3], free = all.filter(s => !taken.has(s) && (s.tag === tag || !['work', 'stage'].includes(s.tag)));   /* nobody else behind the counter or on the stage */
    const own = free.filter(s => s.tag === tag), from = own.length ? own : free; return from.length ? from[hash(p.id) % from.length] : null;
  }
  const KEEPER = { inn: 'marta', temple: 'orla', shop: 'vera', healer: 'saf' };   /* who has the 'work' spot */
  const resting = S => PLACE === 'inn' ? (S.bench || []).filter(b => !root.Mind?.away?.(b.key)).map(b => ({ ...(L().P[b.key] || { id: b.key, name: b.name, role: 'เพื่อนร่วมทาง', look: { coat: '#5a6a8a', hair: '#3a2a1a', hat: 'none', weapon: 'sword' }, lines: { day: ['พักอยู่ที่โรงแรม พร้อมออกเดินทางเมื่อเจ้าเรียก'] } }), benched: true })) : [];
  function sync(blocked) {
    const Lf = L(), C = CLK(); if (!Lf || !C) return; const n = C.read(), S = Lf.save();
    const seats = (root.PLACE_SPOTS?.() || []).length, rest = resting(S), want = !ownOn ? [] : [...rest, ...Object.values(Lf.P).filter(p => here(p, n.day, n.hour, S) && !rest.some(b => b.id === p.id))].filter(p => !skipped.includes(p.id)).slice(0, seats ? 14 : 8);
    const taken = new Set(people.filter(a => want.some(p => p.id === a.p.id)).map(a => a.spot).filter(Boolean));
    const guests = people.filter(a => a.guest);
    people = want.map((p, i) => {
      const old = people.find(x => x.p.id === p.id); if (old) return old;
      const seat = spotFor(p, n.hour, taken); if (seat) { taken.add(seat); return { p, u: seat.u, v: seat.v, face: seat.face || 'SW', act: seat.act || '', spot: seat, phase: i * 1.7, goal: null, wait: 1e9, pinned: true } }
      // a stable free spot near the middle of the floor for each person
      /* v98.586 · a map can pin a person to a spot (village-place.html M.npcSpots → window.PLACE_NPC_SPOTS): they stand there, turn to the hero, never stroll */
      const pin = (root.PLACE_NPC_SPOTS?.() || {})[p.id]; if (pin) return { p, u: pin.u, v: pin.v, face: pin.face || 'SW', phase: i * 1.7, goal: null, wait: 1e9, pinned: true };
      let u = 0, v = 0; for (let k = 0; k < 40; k++) { const h = hash(p.id + k), a = (h % 360) / 57.3, r = 1.5 + (h % 7) * .6; u = Math.round(Math.cos(a) * r * 2) / 2; v = Math.round(Math.sin(a) * r * 2) / 2; if (!blocked?.(u, v)) break }
      return { p, u, v, face: ['SE', 'SW', 'NE', 'NW'][hash(p.id) % 4], phase: i * 1.7, goal: null, wait: 1 + (hash(p.id) % 5) };
    }).concat(guests);
  }
  /* v98.1651 · the town life tool (js/town-life.js) puts extra people in the room, as TownNPC.guest does in the street: they stroll, nobody talks to them, nothing is saved */
  const guest = (d, at) => { people.push({ p: { look: {}, ...d }, u: at.u, v: at.v, face: d.face || 'SW', phase: Math.random() * 20, goal: null, wait: d.stay ? 1e9 : Math.random() * 3, guest: true }); return true };
  const unguest = ids => { people = people.filter(a => !a.guest || ids && !ids.includes(a.p.id)) }, own = (on, skip = []) => { ownOn = on; skipped = skip; lastSync = 0 };
  /* v94.03 · they move: stroll to a free spot or to a work station (stations from village-place.html: window.PLACE_STATIONS), pause, repeat */
  let lastT = 0;
  function walk(a, dt, blocked, hero) {
    if (bubble?.a === a && performance.now() < bubble.until) { if (hero) a.face = faceTo(hero.u - a.u, hero.v - a.v); return false }
    if (a.pinned || root.PlaceTalk?.talkingTo() === a) return false;
    if (!a.goal) { a.wait -= dt; if (a.wait > 0) return false; const st = root.PLACE_STATIONS?.() || [], useSt = st.length && Math.random() < .45, s = useSt ? st[Math.floor(Math.random() * st.length)] : null;
      for (let k = 0; k < 12; k++) { const q = s ? { u: s.u + (Math.random() - .5) * 2, v: s.v + s.d + .8 + Math.random() } : { u: a.u + (Math.random() - .5) * 5, v: a.v + (Math.random() - .5) * 5 }; if (!blocked?.(q.u, q.v) && plan(a, q)) { a.goal = q; break } } a.wait = 3 + Math.random() * 6; if (!a.goal) return false }
    const w = a.path?.[0] || a.goal, du = w.u - a.u, dv = w.v - a.v, d = Math.hypot(du, dv), step = dt * 1.6;
    if (d <= step) { a.u = w.u; a.v = w.v; if (a.path?.length > 1) { a.path.shift(); return true } a.goal = null; a.path = null; return false }
    const nu = a.u + du / d * step, nv = a.v + dv / d * step;
    if (blocked?.(nu, nv)) { if (!a.replanned && plan(a, a.goal)) { a.replanned = true; return false } a.goal = null; a.path = null; return false }
    a.replanned = false; a.u = nu; a.v = nv; a.face = faceTo(du, dv); return true;
  }
  /* v97.69 · V2: a route around furniture (village-place.html's A* on half-cells) instead of a straight line that stops at the first table.
     Without the page's router (older pages) they still walk straight. Returns false when the spot cannot be reached. */
  function plan(a, q) {
    const R = root.PLACE_ROUTE; if (!R) { a.path = [q]; return true }
    const p = R({ u: a.u, v: a.v }, q); if (!p.length) return false;
    a.path = p.slice(1).map(x => ({ u: x.u, v: x.v })); if (a.path.length) a.path[a.path.length - 1] = { u: q.u, v: q.v }; else a.path = [q]; return true;
  }
  const faceTo = (du, dv) => { const dx = du - dv, dy = du + dv; return dy >= 0 ? (dx >= 0 ? 'SE' : 'SW') : (dx >= 0 ? 'NE' : 'NW') };
  function objects(project, g, t, blocked, hero) {
    if (!root.VillagerDraw || !L()) return [];
    const now = performance.now(); chase(now, hero); if (now > lastSync) { lastSync = now + 3000; sync(blocked) }
    const out = [], dt = Math.min(.1, (t - lastT) / 1000 || 0); lastT = t;
    /* v98.1187 · the room's people have bodies too (js/crowd-sep.js): walk everybody first, push overlapping ones apart (the hero never moves for it), then draw */
    const mv = people.map(a => walk(a, dt, blocked, hero));
    try { if (root.CrowdSep) CrowdSep.run(dt, { movers: [...people.filter(a => !a.talking).map(a => ({ id: a.p.id, u: a.u, v: a.v, kind: a.p.look?.small ? 'small' : 'adult', set: (u, v) => { a.u = u; a.v = v } })), ...(hero ? [{ id: 'hero', u: hero.u, v: hero.v, kind: 'hero', group: 'party', w: .35, set: (u, v) => { hero.u = u; hero.v = v } }] : [])], pins: [], blocked: (u, v) => !!blocked?.(u, v) }) } catch (e) { }
    for (let pi = 0; pi < people.length; pi++) {
      const a = people[pi], moving = mv[pi], pt = project(a.u, a.v);
      out.push({ y: pt.y, wu: a.u, wv: a.v, npc: a.p.id, draw: () => {
        g.fillStyle = 'rgba(20,30,20,.35)'; g.beginPath(); g.ellipse(pt.x, pt.y, 14, 6, 0, 0, 7); g.fill();
        root.VillagerDraw(g, a.p.look || {}, pt.x, pt.y, t, { workplace: root.PlaceTalk?.talkingTo?.() !== a && a.p.id === a.p.look?.sprite ? (HOME ? L().homeOf(a.p) : PLACE) : null, walking: moving, face: root.PLACE_VIEW ? root.PLACE_VIEW.face(a.face) : a.face, phase: a.phase, act: a.act || '', poseAdj: true, scale: castScale('npc:' + (a.p.as || a.p.id)) });
        if (questNpc(a.p.id)) mark(g, pt, t, castScale('npc:' + a.p.id));

      } });
    }
    return out;
  }
  function drawTop(g,project,t){if(bubble&&t<bubble.until&&people.includes(bubble.a))say(g,project(bubble.a.u,bubble.a.v),bubble.text)}
  /* v95.01 · gold ◆ over the villager the current intro quest wants you to talk to (js/story-quests.js) */
  let qT = null, qAt = 0;
  function questNpc(id) { const n = performance.now(); if (n > qAt) { qAt = n + 500; try { qT = parent !== window ? parent.Story?.questTargets?.() : null } catch (e) { qT = null } } return !!qT?.npc?.includes(id) }
  function mark(g, pt, t, sc) { root.QuestGem?.draw(g, pt.x, pt.y - 84 * (sc || 1), t, { k: Math.max(.8, Math.min(1.4, sc || 1)) }) }   /* v98.1017 · the painted crystal, floating just above that villager's head (was a flat code-drawn diamond at a fixed height) */
  function say(g, pt, txt) {
    if(root.NpcEmote){const m=g.getTransform(),k=(root.devicePixelRatio||1)/Math.max(.2,Math.hypot(m.a,m.b));return root.NpcEmote.bubble(g,pt.x,pt.y-130,txt,{k})}
    g.save(); g.font = '13px TownThai,VillageThai,system-ui'; const max = 230, words = [...txt], lines = []; let cur = '';
    for (const ch of words) { if (g.measureText(cur + ch).width > max) { lines.push(cur); cur = ch } else cur += ch } if (cur) lines.push(cur);
    const w = Math.min(max, Math.max(...lines.map(l => g.measureText(l).width))) + 18, h = lines.length * 17 + 12, x = pt.x - w / 2, y = pt.y - 120 - h;
    g.fillStyle = 'rgba(255,248,230,.96)'; g.strokeStyle = '#8a6a3a'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x, y, w, h, 9); g.fill(); g.stroke();
    g.fillStyle = '#3a2a14'; g.textAlign = 'left'; lines.forEach((l, i) => g.fillText(l, x + 9, y + 18 + i * 17)); g.restore();
  }
  /* v98.263 · ONE rule with the village: this sub-map's size multiplier (MapScale 'place') × the ⚖ Scale Lineup factor of that villager (the old per-NPC cast scales are gone) */
  function castScale(k) { return (root.placeScale ? root.placeScale() : 1) * (root.CharScaleAdjust?.factor('village', k) || 1) }
  /* world point → talk to the villager under it. Returns true when a villager took the click. */
  /* v95.14 · talking needs you next to the villager: a click from afar walks the hero up first (ctx = {hero, go(u,v), stop()} from village-place.html) */
  const REACH = 1.6; let approach = null, CTX = null;
  function click(wp, project, ctx) {
    if (ctx) CTX = ctx; approach = null;
    for (const a of people) {
      if (a.guest) continue; const pt = project(a.u, a.v); if (Math.abs(wp.x - pt.x) > 22 || wp.y > pt.y + 8 || wp.y < pt.y - 100) continue;
      if (CTX && Math.hypot(CTX.hero.u - a.u, CTX.hero.v - a.v) > REACH) { approach = { a, next: 0 }; CTX.go(a.u, a.v); return true }
      talkTo(a); return true;
    }
    return false;
  }
  function chase(now, hero) {
    if (!approach || !CTX) return; const a = approach.a;
    if (!people.includes(a)) { approach = null; return }
    if (Math.hypot(hero.u - a.u, hero.v - a.v) <= REACH) { approach = null; CTX.stop(); talkTo(a); return }
    if (now > approach.next) { approach.next = now + 450; CTX.go(a.u, a.v) }
  }
  function talkTo(a) {
    if (root.PlaceTalk) { a.goal = null; a.path = null; root.PlaceTalk.open(a, CTX?.hero, faceTo); return }   /* v98.1587 · js/place-talk.js: the full window (gifts, recruit …) */
    {
      let quest = false; try { if (parent !== window) quest = !!parent.Story?.talked?.(a.p.id) } catch (e) { } if (quest) return;   /* v98.664 · quest step: the scene plays, no speech bubble */
      const Lf = L(), C = CLK(), S = Lf.save(), per = C.period(C.read().hour);
      let text = ''; try { const r = root.Mind?.talk(a.p.id, { period: per, place: PLACE, save: S }); Lf.writeSave(S); text = r?.text || '' } catch (e) { }
      if (!text) { const ls = a.p.lines?.[per] || a.p.lines?.day || ['…']; text = ls[Math.floor(Math.random() * ls.length)] }
      const hero = root.WorldState?.heroName() || '';
      bubble = { a, text: a.p.name + ': ' + String(text).replace(/\{name\}/g, hero), until: performance.now() + 5200 };
    }
  }
  /* v98.1021 · the pointer is over a villager you can talk to (same test as click) — js/game-cursor.js shows the speech-bubble cursor */
  function hoverAt(wp, project) { for (const a of people) { if (a.guest) continue; const pt = project(a.u, a.v); if (Math.abs(wp.x - pt.x) <= 22 && wp.y <= pt.y + 8 && wp.y >= pt.y - 100) return a } return null }
  /* v98.1483 · walk up to a villager of this place by id and talk (the quest tracker's "เดินอัตโนมัติ" and the developer autoplay bot) */
  function approachId(id, ctx) { const a = people.find(x => x.p.id === id); if (!a) return false; if (ctx) CTX = ctx; if (!CTX) return false;
    if (Math.hypot(CTX.hero.u - a.u, CTX.hero.v - a.v) > REACH) { approach = { a, next: 0 }; CTX.go(a.u, a.v) } else { approach = null; talkTo(a) } return true }
  root.PlacePeople = { refresh: () => { people = []; lastSync = 0 }, cancel: () => { approach = null }, approachId, drawTop, objects, click, hoverAt, list: () => people.map(a => a.p.id), guest, unguest, own, actors: () => people, state: () => people.filter(a => !a.guest).map(a => ({ id: a.p.id, u: a.u, v: a.v, steps: a.path?.length || 0 })) };
})(globalThis);
