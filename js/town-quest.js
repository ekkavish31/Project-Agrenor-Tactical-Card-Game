/* v95.01 · Intro quests you walk through in the village (village-town.html).
   • Gold ◆ marker over the place / villager / village exit the current quest needs, and an arrow at the screen edge when it is off screen.
     A villager inside a building → the marker sits on that building (their place comes from the daily schedule in js/village-life.js).
   • Quest objects in the street that you walk to: goats that run away from you (catch them when they stop to rest), planks,
     the pumpkin plot, the broken market stall, the contest stand. Click one → the hero walks there; touching it uses it.
   • Reads the quest from the game page (parent.Story.questTargets()) and reports back (parent.Story.questEvent()).
   Uses the village page's own globals (hero, path, destination, findPath, blocked, project, locations, door, exitDoors …).
   Nothing here runs in the battle view or the editor. */
(function (root) {
  'use strict';
  const Q = new URLSearchParams(location.search);
  if (Q.has('battle') || Q.get('edit') === '1') return;
  const story = () => { try { return root.parent !== root ? root.parent.Story : null } catch (e) { return null } };
  const life = () => { try { return root.VillageLife || root.parent?.VillageLife } catch (e) { return null } };
  const objs = new Map();               // spot key → [{key,kind,u,v,i,...}]
  let chaseTo = null, T = null, lastPoll = 0, lastT = 0, chaseAt = 0, pending = null, floats = [], down = null;
  const ICON = { stranger: '🧑', thief: '🏃', post: '🛡', target: '🎯', donate: '🙏', caravan: '🐫', goat: '🐐', plank: '🪵', plot: '🌿', ripe: '🎃', stall: '🛠️', pumpkin: '🎃' };

  /* ---------- helpers ---------- */
  const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 };
  function rng(seed) { let a = seed || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  /* v98.1579 · in the 3D town the hero's house and the guild carry their custom ids: home = heroHome, guild = CUSTOM_PLACE — without this no ◆ and no auto walk led home */
  const ALIAS = { guild: 'custom-mvq8veu1' };
  const loc = id => locations.find(o => o.id === id) || (id === 'home' && locations.find(o => o.heroHome)) || (ALIAS[id] && locations.find(o => o.id === ALIAS[id])) || locations.find(o => o.action === id);
  const free = (u, v) => { try { return !blocked(u, v) } catch (e) { return false } };
  const dist = (a, b) => Math.hypot(a.u - b.u, a.v - b.v);
  const K = () => 1 / Math.max(.35, scale * zoom);
  function status(t) { try { $('status').textContent = t } catch (e) { } }
  function float(text, u, v) { floats.push({ text, u, v, t0: performance.now() }) }

  /* where a villager is now (hour from the one game clock) */
  function npcPlace(id) {
    const L = life(), p = L?.P?.[id]; if (!p) return null;
    let h = 12; try { h = root.WorldState ? root.WorldState.now().hour : (gameState?.minutes || 720) / 60 } catch (e) { }
    let at = null; for (const [a, b, pl] of p.sched || []) if (h >= a && h < b) { at = pl; break }
    if (!at || at === 'home') at = L.homeOf ? L.homeOf(p) : p.home;
    return at;
  }
  function placePoint(o) {
    /* v98.371 · the target crystal of a place stands at its ENTRANCE (where the hero walks in), not above the roof */
    try { const e = root.TownUX?.entryPoint?.(o); if (e && isFinite(e.u + e.v)) { const q = project(e.u, e.v); return { x: q.x, y: q.y - 70 } } } catch (err) { }
    const lp = root.TownUX?.labelPoint?.(o); const x = lp ? lp.x : o.x * MX, y = (lp ? lp.y : o.y * MY);
    return { x, y: y - 70 };
  }
  const NPC_MARK_DY = 88;   /* v98.1143 · the gold crystal over the villager the quest wants: ONE head-height above the head (was 125 px above the feet = far above it) */
  function exitTarget() {
    const ds = typeof exitDoors === 'function' ? exitDoors() : []; let best = -1, bd = 1e9;
    ds.forEach((d, i) => { if (d.off) return; const k = dist(hero, d); if (k < bd) { bd = k; best = i } });
    if (best < 0) return null; const d = ds[best], map = { north: 0, northeast: 1, east: 2, southeast: 3, southwest: 4, west: 5 };
    const a = (gameState?.exits || []).find(e => map[e.exit] === best);
    return { door: d, id: a ? 'exit:' + a.id : null, name: d.name };   /* v98.606 · the gate's own name (ประตูหมู่บ้าน / ทางเข้าออกหมู่บ้าน), not the old dungeon it used to lead to */
  }

  /* ---------- quest objects ---------- */
  function spawn(sp) {
    let list = objs.get(sp.key) || [];
    const mys = list.filter(x => x.mystery); list = list.filter(x => !x.mystery);   /* v98.472 · the odd extra goat is not one of the quest's goats: it never counts toward n */
    if (list.length > sp.n) list = list.slice(0, sp.n);
    /* v98.1823 · a festival says where its things stand (js/fest-play.js): the same object stays while the spot stays, and moves with it */
    if (sp.at) { const a = sp.live || sp.at[0], o = list[0] || { phase: (hash(sp.key) % 60) / 10, i: 0, mode: 'idle', t: 0, cool: 0 }; Object.assign(o, { key: sp.key, kind: sp.kind, label: sp.label || '', click: !!sp.click, touch: !!sp.touch, item: sp.item, u: a.u, v: a.v, flee: false }); objs.set(sp.key, [o]); return [o] }
    const r = rng(hash(sp.key + ':' + (sp.seed || 0))), near = [].concat(sp.near || 'square'), spread = sp.spread || 5;
    let i = 0;
    while (list.length < sp.n && i < 40) {
      const o = loc(near[(list.length + i) % near.length]) || locations[0]; i++;
      if (!o) break; const base = door(o); let spot = null;
      for (let k = 0; k < 60 && !spot; k++) {
        const u = base.u + (r() - .5) * 2 * spread, v = base.v + (r() - .5) * 2 * spread;
        /* v98.1332 · a fleeing flock starts together: the 2nd, 3rd … goat appears 1.8–3 cells from the first */
        const lead = sp.flee && list[0], uu = lead ? lead.u + (r() - .5) * 5.6 : u, vv = lead ? lead.v + (r() - .5) * 5.6 : v;
        if (free(uu, vv) && list.every(x => dist(x, { u: uu, v: vv }) > (lead ? 1.8 : 2.2)) && (!lead || dist(lead, { u: uu, v: vv }) < 3.4) && dist(hero, { u: uu, v: vv }) > (sp.flee ? 4 : 1.5)) spot = { u: uu, v: vv };
      }
      if (!spot) { const n = typeof nearest === 'function' ? nearest(base) : base; spot = n ? { u: n.u, v: n.v } : null }
      if (spot) list.push({ key: sp.key, kind: sp.kind, label: sp.label || '', flee: !!sp.flee, u: spot.u, v: spot.v, i: list.length, mode: 'idle', t: 0, phase: r() * 6, cool: 0 });
    }
    /* v98.472 · MAIN STORY (docs/lore/MAIN-STORY-CANON.md A8 · phase A): one more goat than Pip owns — it behaves strangely, and when the hero tries to catch it
       it drops its disguise (the loading-screen mascot, Mip) and runs off. It never starts the fight and never counts. Shown once (story.mip.seen). */
    if (sp.mystery && !story()?.mipSeen?.() && sp.n > 0) {
      let m = mys[0];
      if (!m) {
        const o = loc([].concat(sp.near || 'square')[1 % [].concat(sp.near || 'square').length]) || locations[0]; let spot = null;
        /* v98.1332 · the odd goat stands among the flock (3 cells or so from the first goat) so the fight that follows has the same three */
        if (list[0]) for (let k = 0; k < 80 && !spot; k++) { const u = list[0].u + (r() - .5) * 7, v = list[0].v + (r() - .5) * 7; if (free(u, v) && list.every(x => dist(x, { u, v }) > 2.2) && dist(hero, { u, v }) > 4.5) spot = { u, v } }
        if (!spot && o) { const base = door(o); for (let k = 0; k < 80 && !spot; k++) { const u = base.u + (r() - .5) * 2 * spread, v = base.v + (r() - .5) * 2 * spread; if (free(u, v) && list.every(x => dist(x, { u, v }) > 2.6) && dist(hero, { u, v }) > 6) spot = { u, v } } }
        if (spot) m = { key: sp.key, kind: 'goat', label: '', flee: false, mystery: true, u: spot.u, v: spot.v, i: 99, mode: 'idle', t: 0, phase: r() * 6, cool: 0, stare: 0 };
      }
      if (m) list.push(m);
    }
    objs.set(sp.key, list); return list;
  }
  function poll(now, force) {
    if (!force && now - lastPoll < 400) return; lastPoll = now;
    try { T = story()?.questTargets?.() || null } catch (e) { T = null }
    if (!T) try { T = root.FestPlay?.targets() || null } catch (e) { console.warn('[festival]', e) }   /* v98.1823 */
    const keys = new Set((T?.spots || []).map(s => s.key));
    for (const k of [...objs.keys()]) if (!keys.has(k)) objs.delete(k);
    for (const sp of T?.spots || []) spawn(sp);
    if (pending && !objs.get(pending.key)?.includes(pending)) pending = null;
  }
  function fleeStep(o, dt) {
    const d = dist(hero, o);
    if (o.mode === 'rest') { o.t -= dt; if (o.t <= 0) o.mode = 'idle'; return }
    if (o.mode === 'idle') { if (d < 3.4) { o.mode = 'run'; o.t = 1.3 + Math.random() * 1.2; o.turn = 0 } else return }
    o.t -= dt; o.turn -= dt;
    if (o.turn <= 0 || !o.dir) {
      o.turn = .3; let best = null, bs = -1e9;
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * Math.PI * 2 + Math.random() * .3, du = Math.cos(a), dv = Math.sin(a), u = o.u + du * 1.2, v = o.v + dv * 1.2;
        if (!free(u, v)) continue; const sc = Math.hypot(u - hero.u, v - hero.v) + Math.random() * .6;
        if (sc > bs) { bs = sc; best = { du, dv } }
      }
      o.dir = best;
    }
    if (o.dir) { const sp = 6.4, u = o.u + o.dir.du * sp * dt, v = o.v + o.dir.dv * sp * dt; if (free(u, v)) { o.u = u; o.v = v } else o.dir = null }
    if (o.t <= 0) { o.mode = 'rest'; o.t = 2 + Math.random() * 1.2; o.dir = null }
  }
  /* v98.1332 · FLOCK: the fleeing goats of one quest spot run as one — one leader decides (runs when the hero comes near any of them, rests together), the others copy its mode and keep close
     (cohesion toward the leader) instead of every goat running off on its own */
  function herdStep(list, dt) {
    const gs = list.filter(o => o.flee && !o.mystery); if (!gs.length) return; const lead = gs[0];
    if (lead.mode === 'idle') { const near = gs.reduce((m, o) => Math.min(m, dist(hero, o)), 1e9); if (near < 3.4) { lead.mode = 'run'; lead.t = 1.3 + Math.random() * 1.2; lead.turn = 0 } }
    if (lead.mode !== 'idle') {
      fleeStepCore(lead, dt, gs);
    }
    for (const o of gs.slice(1)) {
      o.mode = lead.mode; o.t = lead.t;
      if (o.mode === 'run') {
        const dl = dist(o, lead), cu = lead.u - o.u, cv = lead.v - o.v, L = Math.hypot(cu, cv) || 1, base = lead.dir || { du: 0, dv: 0 }, k = dl > 2.4 ? .9 : dl > 1.5 ? .35 : 0;
        let du = base.du * (1 - k * .5) + cu / L * k, dv = base.dv * (1 - k * .5) + cv / L * k; const m = Math.hypot(du, dv) || 1; du /= m; dv /= m; o.dir = { du, dv };
        const sp = 6.4 * (dl > 2.4 ? 1.08 : .96), u = o.u + du * sp * dt, v = o.v + dv * sp * dt; if (free(u, v)) { o.u = u; o.v = v } else if (free(o.u + du * sp * dt, o.v)) o.u += du * sp * dt; else if (free(o.u, o.v + dv * sp * dt)) o.v += dv * sp * dt;
      } else o.dir = null;
    }
  }
  /* the leader's step: like fleeStep, but it also steers away from the whole flock's danger (the nearest goat to the hero) and keeps the others from being left behind */
  function fleeStepCore(o, dt, gs) {
    if (o.mode === 'rest') { o.t -= dt; if (o.t <= 0) o.mode = 'idle'; return }
    o.t -= dt; o.turn -= dt;
    if (o.turn <= 0 || !o.dir) {
      o.turn = .3; let best = null, bs = -1e9;
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * Math.PI * 2 + Math.random() * .3, du = Math.cos(a), dv = Math.sin(a), u = o.u + du * 1.2, v = o.v + dv * 1.2;
        if (!free(u, v)) continue; const sc = Math.min(...gs.map(g => Math.hypot(g.u + du * 1.2 - hero.u, g.v + dv * 1.2 - hero.v))) + Math.random() * .6;
        if (sc > bs) { bs = sc; best = { du, dv } }
      }
      o.dir = best;
    }
    if (o.dir) { const sp = 6.4, u = o.u + o.dir.du * sp * dt, v = o.v + o.dir.dv * sp * dt; if (free(u, v)) { o.u = u; o.v = v } else o.dir = null }
    if (o.t <= 0) { o.mode = 'rest'; o.t = 2 + Math.random() * 1.2; o.dir = null }
  }
  /* v98.472 · the odd goat: grazes, turns to watch the hero (a blue glint), edges away a little — never runs like the others. Touch → reveal → Mip runs off → gone. */
  function mysteryStep(o, dt) {
    const d = dist(hero, o), now = performance.now();
    if (o.mode === 'reveal') { o.t -= dt; if (o.t <= 0) { o.mode = 'mip'; o.t = 3.2; const a = Math.atan2(o.v - hero.v, o.u - hero.u); o.dir = { du: Math.cos(a), dv: Math.sin(a) } } return }
    if (o.mode === 'mip') {
      o.t -= dt; const sp = 9, u = o.u + o.dir.du * sp * dt, v = o.v + o.dir.dv * sp * dt;
      if (free(u, v)) { o.u = u; o.v = v } else { const a = Math.atan2(o.dir.dv, o.dir.du) + (Math.random() - .5) * 2.2; o.dir = { du: Math.cos(a), dv: Math.sin(a) } }
      if (o.t <= 0) { const l = objs.get(o.key); if (l) objs.set(o.key, l.filter(x => x !== o)); if (pending === o) pending = null; try { story()?.mystery?.('seen') } catch (e) { } float('…ไปแล้ว', o.u, o.v) }
      return;
    }
    if (d < 1.15) { o.mode = 'reveal'; o.t = .75; o.t0 = now; float('✨', o.u, o.v); status('แพะตัวนั้น … เปลี่ยนร่าง!?'); return }
    if (d < 4.2) { o.stare = Math.min(1, o.stare + dt * 2); o.face = hero } else o.stare = Math.max(0, o.stare - dt);
    if (d < 2.6 && d > 1.2) { const a = Math.atan2(o.v - hero.v, o.u - hero.u), u = o.u + Math.cos(a) * 1.1 * dt, v = o.v + Math.sin(a) * 1.1 * dt; if (free(u, v)) { o.u = u; o.v = v } }   // edges away, slowly
  }
  function use(o) {
    if (o.busy || o.cool > 0) return; o.busy = true;
    let r = null; try { r = o.key.startsWith('fest:') ? root.FestPlay?.use(o) : story()?.questEvent?.({ key: o.key, kind: o.kind, i: o.i }) } catch (e) { r = null }
    Promise.resolve(r).then(res => {
      o.busy = false; if (res?.msg) { status(res.msg); float(res.msg, o.u, o.v) }
      if (res?.consume) { const l = objs.get(o.key); if (l) objs.set(o.key, l.filter(x => x !== o)); if (pending === o) pending = null }
      else o.cool = o.click ? .3 : o.touch ? 1 : 3;
      lastPoll = 0;
    }).catch(() => { o.busy = false; o.cool = 3 });
  }
  /* v98.617 · frozen while the victory ceremony (#qbVic in the game page) or a guided tour is up */
  const frozen = () => { try { return !!(root.parent !== root && (root.parent.document.getElementById('qbVic') || root.parent.document.getElementById('storyBattle'))) } catch (e) { return false } };   /* v98.1131 · also frozen while a quest fight is on top (the hero kept chasing the goats underneath = footsteps from an invisible walker) */
  function update(dt, now) {
    if (frozen()) { pending = null; chaseTo = null; return }
    poll(now);
    try { root.FestPlay?.update(now); for (const sp of T?.spots || []) if (sp.live) { const o = objs.get(sp.key)?.[0]; if (o) { o.u = sp.live.u; o.v = sp.live.v } } } catch (e) { console.warn('[festival]', e) }   /* v98.1823 */
    for (const list of objs.values()) herdStep(list, dt);   /* v98.1332 · the flock runs as one */
    for (const list of objs.values()) for (const o of list) {
      o.cool = Math.max(0, o.cool - dt);
      if (o.mystery) { mysteryStep(o, dt); continue }
      const reach = o.flee ? 1.05 : o.kind === 'fest-pot' || o.kind === 'fest-table' ? 1.9 : 1.35;
      if (dist(hero, o) < reach && (o.flee || o.touch || pending === o || !o.click && !path.length)) { if (o.click) { pending = null; path = [] } use(o) }
    }
    // chasing a goat: follow it as it moves
    /* v98.355 · chasing a goat re-planned a full A* search twice a second for as long as the chase lasted (a visible stutter until the goat was caught). Now: re-plan only when the goat has moved ≥1.6 cells (or the path is used up),
       at most every 0.8 s, and a clear straight line is just one step */
    if (pending?.flee && now > chaseAt && (!path.length || !chaseTo || dist(chaseTo, pending) >= 1.6)) { chaseAt = now + 800; chaseTo = { u: pending.u, v: pending.v }; let p = []; try { if (dist(hero, pending) < 6 && typeof clearSegment === 'function' && clearSegment(hero, chaseTo, blocked)) p = [chaseTo] } catch (e) { } if (!p.length) p = findPath(hero, chaseTo); if (p.length) path = p }
  }

  /* ---------- drawing ---------- */
  /* v98.684 · the quest mark is the painted gold gem (assets/ui/quest-marker.webp, transparent, tip pointing down); until that file exists / loads, the old code-drawn diamond is used */
  let markImg = null; const markPic = () => { if (!markImg) { markImg = new Image(); markImg.onerror = () => { markImg.bad = true }; markImg.src = 'assets/ui/quest-marker.webp' } return markImg.complete && markImg.naturalWidth && !markImg.bad ? markImg : null };
  function marker(gx, x, y, t, label, k) {
    const b = Math.sin(t * .006) * 6 * k, s = 13 * k; y -= b; const pic = markPic(), top = pic ? s * 3.6 * .72 : s * 1.6;
    gx.save(); gx.shadowColor = 'rgba(255,200,60,.9)'; gx.shadowBlur = 16 * k;
    if (pic) { const h = s * 3.6, w = h * pic.naturalWidth / pic.naturalHeight; gx.drawImage(pic, x - w / 2, y - h * .72, w, h); gx.shadowBlur = 0 }
    else {
    gx.beginPath(); gx.moveTo(x, y - s * 1.6); gx.lineTo(x + s, y); gx.lineTo(x, y + s * 1.6); gx.lineTo(x - s, y); gx.closePath();
    gx.fillStyle = '#ffd34d'; gx.fill(); gx.shadowBlur = 0; gx.lineWidth = 2.5 * k; gx.strokeStyle = '#5a3a0a'; gx.stroke();
    }
    if (label) { gx.font = `700 ${13 * k}px VillageThai,system-ui`; gx.textAlign = 'center'; const w = gx.measureText(label).width + 16 * k;
      gx.fillStyle = 'rgba(36,30,14,.88)'; gx.beginPath(); gx.roundRect(x - w / 2, y - top - 28 * k, w, 22 * k, 7 * k); gx.fill();
      gx.fillStyle = '#ffe9a8'; gx.fillText(label, x, y - top - 12 * k) }
    gx.restore();
  }
  /* v98.111 · targets() asks Interactables.all(), whose village provider asks targets() again … a loop that only ended when the stack overflowed (the error was swallowed):
     ~4,260 calls / ~100,000 door() calls EVERY frame while a quest step was active. A call made from inside targets() now gets [] (that inner list only decided which
     entries are quest markers, and the outer call does that itself). */
  let inTargets = false;
  function targets() { if (inTargets || (root.TownBattle?.active?.()||/[?&]battle=1(&|$)/.test(root.location?.search||''))) return [];   /* v98.472 · the village's quest objects (runaway goats …) never show up inside a battle arena that uses the village map */
    inTargets = true; try { return targets0() } finally { inTargets = false } }
  function targets0() {
    const out = []; if (!T) return out;
    for (const id of T.place || []) { const o = loc(id); if (o) { const p = placePoint(o); out.push({ ...p, label: T.label || o.name, o }) } }
    for (const id of T.npc || []) {
      const n = root.TownNPC?.list?.()?.find(x => x.id === id), name = life()?.P?.[id]?.name || id;
      if (n && !n.inside && !n.hidden) { const p = project(n.u, n.v); out.push({ x: p.x, y: p.y - NPC_MARK_DY, label: name, npc: n }); continue }
      const pl = npcPlace(id), o = pl && loc(pl);
      if (o) { const p = placePoint(o); out.push({ ...p, label: name + ' · ใน' + o.name, o }) }
    }
    if (T.exit) { const e = exitTarget(); if (e) { const p = project(e.door.u, e.door.v); out.push({ x: p.x, y: p.y - 60, label: 'ทางออก ' + e.name, exit: e }) } }
    for (const list of objs.values()) if (list[0] && T.spots?.find(s => s.key === list[0].key)?.mark) for (const o of list) { const p = project(o.u, o.v); out.push({ x: p.x, y: p.y - 70, label: o.label, spot: o }) }
    /* v98.21 · the shared registry (js/interactables.js): anything a system registers with quest:true gets the same ◆ marker and edge arrow.
       (places / villagers / quest spots above are already registered from THIS list, so they are skipped here) */
    for (const it of root.Interactables?.all?.() || []) if (it.quest && it.x != null && !/^(place|npc|q):/.test(it.id)) out.push({ x: it.x, y: it.y - 60, label: it.label || '', reg: it.id });
    return out;
  }
  /* v98.598 · pumpkins are the real pictures (assets/crops/pumpkin-1…4) instead of the 🎃 emoji that looked washed out / see-through on the cobbles.
     ripe / field pumpkin = pumpkin-4 · the contest pumpkin ('plot') = a BIG pumpkin-4 with a pulsing gold aura + sparks, a little bigger for every day it has been tended */
  const PIC = {}, picOf = n => { if (!PIC[n]) { const im = new Image(); im.src = 'assets/crops/pumpkin-' + n + '.webp'; PIC[n] = im } return PIC[n] };
  const contestDays = () => { try { return Math.min(3, story()?.pumpkinDays?.() || 0) } catch (e) { return 0 } };
  /* v98.604 · the quest planks are drawn as real BOARDS (a small stack of three, solid colours + dark outline, nails and grain) — the 🪵 emoji looked like a see-through log */
  /* the gate of the home farm: its painted sign */
  let SIGN = null;
  function signDraw(gx) { SIGN ||= Object.assign(new Image(), { src: 'assets/interior/farm-sign.webp' }); if (!SIGN.complete || !SIGN.naturalWidth) return; const h = 74, w = h * SIGN.naturalWidth / SIGN.naturalHeight; gx.drawImage(SIGN, -w / 2, 8 - h, w, h) }
  function plankDraw(gx, o, t) {
    if (root.VillagePaintedArt?.draw(gx, 'plank', 0, 0, 48)) return;
    const bob = Math.sin(t * .003 + o.phase) * 1.2; gx.save(); gx.translate(0, 6 + bob);
    const board = (x, y, w, h, rot, base, dark) => { gx.save(); gx.translate(x, y); gx.rotate(rot); const g = gx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, base); g.addColorStop(1, dark); gx.fillStyle = g; gx.strokeStyle = '#3b2412'; gx.lineWidth = 2.2; gx.lineJoin = 'round';
      gx.beginPath(); gx.roundRect(-w / 2, -h / 2, w, h, 3); gx.fill(); gx.stroke();
      gx.strokeStyle = 'rgba(70,40,18,.55)'; gx.lineWidth = 1; for (const k of [-.22, .08, .3]) { gx.beginPath(); gx.moveTo(-w / 2 + 4, h * k); gx.bezierCurveTo(-w * .2, h * k - 2, w * .15, h * k + 2, w / 2 - 4, h * k); gx.stroke() }
      gx.fillStyle = '#5a5a5e'; for (const sx of [-w / 2 + 6, w / 2 - 6]) { gx.beginPath(); gx.arc(sx, 0, 1.7, 0, 7); gx.fill() }
      gx.restore() };
    board(-3, -3, 56, 11, -.10, '#c8955a', '#a06a36'); board(4, -12, 54, 11, .06, '#d6a468', '#b07a40'); board(-2, -21, 50, 11, -.04, '#c08a50', '#9a6430');
    gx.restore();
  }
  // Fernvale crossroad visitors share a traveler sprite. The town-event thief has idle and run poses.
  const QUEST_ACTOR_IMAGES = new Map();
  function questActorPic(key) {
    if (!QUEST_ACTOR_IMAGES.has(key)) {
      const image = new Image();
      image.src = 'assets/village-town/quest/' + key + '.webp';
      QUEST_ACTOR_IMAGES.set(key, image);
    }
    const image = QUEST_ACTOR_IMAGES.get(key);
    return image.complete && image.naturalWidth ? image : null;
  }
  function strangerDraw(gx, o, t) {
    const key = o.kind === 'thief' && o.mode === 'run' ? 'thief-run' : o.kind;
    const art = questActorPic(key) || (key === 'thief-run' ? questActorPic('thief') : null);
    if (art) {
      const size = 72;
      // Sprite sheets use the town's y=360 contact point on a 384 px canvas.
      gx.drawImage(art, -size / 2, 6 - size * 360 / 384, size, size);
      return;
    }
    if (root.CodeFigureGL && !CodeFigureGL.off) { const thief0 = o.kind === 'thief', sp = CodeFigureGL.stranger(thief0, thief0 && o.mode === 'run', Math.sin(t * (thief0 ? .02 : .002) + o.phase) * 1.5); if (sp) { gx.save(); gx.translate(0, 6); CodeFigureGL.draw(gx, sp); gx.restore(); return } }   /* v98.1395 · WebGL (the 2D code below is only the fallback) */
    gx.save(); gx.translate(0, 6); gx.lineJoin = 'round'; gx.lineWidth = 2.2; gx.strokeStyle = '#3b2412'; const thief = o.kind === 'thief'; if (thief && o.mode === 'run') gx.rotate(.18);
    const sway = Math.sin(t * (thief ? .02 : .002) + o.phase) * 1.5;
    gx.fillStyle = thief ? '#2f2a3a' : '#6b4a2e'; gx.beginPath(); gx.moveTo(-15, 0); gx.quadraticCurveTo(-17, -26, -9 + sway * .3, -40); gx.lineTo(9 + sway * .3, -40); gx.quadraticCurveTo(17, -26, 15, 0); gx.closePath(); gx.fill(); gx.stroke();   /* cloak */
    gx.fillStyle = '#8a6a3e'; gx.fillRect(-14, -20, 28, 4); gx.strokeRect(-14, -20, 28, 4);   /* belt */
    gx.fillStyle = '#f0c9a0'; gx.beginPath(); gx.arc(sway * .4, -48, 9, 0, 7); gx.fill(); gx.stroke();   /* face */
    gx.fillStyle = '#4e3220'; gx.beginPath(); gx.arc(sway * .4, -50, 12, Math.PI * 1.05, Math.PI * 1.95); gx.lineTo(sway * .4 + 9, -42); gx.lineTo(sway * .4 - 9, -42); gx.closePath(); gx.fill(); gx.stroke();   /* hood */
    gx.fillStyle = '#3b2412'; for (const x of [-3, 3]) { gx.beginPath(); gx.arc(sway * .4 + x, -47, 1.2, 0, 7); gx.fill() }
    if (thief) { gx.fillStyle = '#c9a24a'; gx.beginPath(); gx.ellipse(15, -14, 7, 9, .3, 0, 7); gx.fill(); gx.stroke() }   /* the stolen purse */
    else { gx.strokeStyle = '#7a5a34'; gx.lineWidth = 3; gx.beginPath(); gx.moveTo(17, 2); gx.lineTo(19, -52); gx.stroke() }   /* walking staff */
    gx.restore();
  }
  function pumpAura(gx, p, t) {
    const d = contestDays(), R = 62 + d * 9, pulse = .78 + Math.sin(t * .004) * .22;
    gx.save(); gx.globalCompositeOperation = 'lighter';
    const gr = gx.createRadialGradient(p.x, p.y - 36, 6, p.x, p.y - 36, R); gr.addColorStop(0, 'rgba(255,214,90,' + (.85 * pulse) + ')'); gr.addColorStop(.5, 'rgba(255,176,40,' + (.42 * pulse) + ')'); gr.addColorStop(1, 'rgba(255,170,40,0)');
    gx.fillStyle = gr; gx.beginPath(); gx.ellipse(p.x, p.y - 36, R, R * .85, 0, 0, 7); gx.fill();
    for (let i = 0; i < 7; i++) { const a = t * .0016 + i * 0.9, r2 = R * (.45 + .35 * ((Math.sin(t * .002 + i * 2) + 1) / 2)), x = p.x + Math.cos(a) * r2, y = p.y - 36 + Math.sin(a * 1.3) * r2 * .75 - ((t * .02 + i * 11) % 22), al = .35 + .5 * Math.sin(t * .006 + i); gx.fillStyle = 'rgba(255,236,150,' + Math.max(0, al) + ')'; gx.beginPath(); gx.arc(x, y, 1.6 + (i % 3) * .7, 0, 7); gx.fill() }
    gx.restore();
  }
  function pumpDraw(gx, o, t) {
    const im = picOf(4); if (!im.complete || !im.naturalWidth) return false;
    const big = o.kind === 'plot', d = big ? contestDays() : 0, w = big ? 132 + d * 14 : 80, h = w * im.naturalHeight / im.naturalWidth, sway = Math.sin(t * .0021 + o.phase) * .012;
    gx.save(); gx.translate(0, 8); gx.rotate(sway); gx.drawImage(im, -w / 2, -h + 4, w, h);
    if (big) { gx.globalCompositeOperation = 'lighter'; gx.globalAlpha = .22 + Math.sin(t * .004) * .08; gx.drawImage(im, -w / 2, -h + 4, w, h) }   /* a soft golden shine over the fruit */
    gx.restore(); return true;
  }
  function drawObj(gx, o, t, k) {
    if (o.kind.startsWith('fest-')) return root.FestPlay?.draw(gx, o, t);
    if (o.kind === 'goat' && !o.mystery && goatLoading(o, t)) return;   /* v98.1074 · picture still loading: nothing yet (no bare shadow) */
    /* v98.1408 · a fleeing GOAT hops slower (was one hop per ~120 ms = a flea) and each goat has its OWN tempo that also drifts a little over time, so two goats never hop in step (run speed unchanged) */
    const gHop = o => { const dt = o.hpT ? Math.min(80, Math.max(0, t - o.hpT)) : 0; o.hpT = t; const own = .0078 + ((Math.abs(o.phase) * 7.31) % 1) * .0042; o.hp = (o.hp ?? o.phase * 3) + dt * own * (1 + .22 * Math.sin(t * .0011 + o.phase * 5)); return Math.abs(Math.sin(o.hp)) * (12 + 4 * Math.sin(t * .0017 + o.phase * 2)) };
    const p = project(o.u, o.v), hop = o.flee ? (o.mode === 'run' ? (o.kind === 'goat' ? gHop(o) : Math.abs(Math.sin(t * .026 + o.phase)) * 15) : o.mode === 'idle' ? Math.abs(Math.sin(t * .004 + o.phase)) * 2 : 0) : Math.sin(t * .003 + o.phase) * 2;
    gx.save();
    /* v98.1368 · the shadow sits UNDER the feet and follows the hop (smaller / lighter in the air). Before, the goat picture was lifted a further 6 px (an emoji baseline) while its shadow stayed on the ground, so the goat looked to hover above its shadow (creator 3 Dec) */
    const air = Math.max(0, hop), sh = 1 - Math.min(.35, air / 45);
    gx.fillStyle = 'rgba(20,30,20,' + (.35 * (1 - Math.min(.5, air / 30))).toFixed(3) + ')'; gx.beginPath(); gx.ellipse(p.x, p.y, 16 * sh, 7 * sh, 0, 0, 7); gx.fill();
    const pump = o.kind === 'plot' || o.kind === 'ripe' || o.kind === 'pumpkin';
    if (pump && o.kind === 'plot') pumpAura(gx, p, t);   /* v98.598 · the contest pumpkin: big, with a golden aura */
    if (!o.flee || pending === o) { gx.strokeStyle = 'rgba(255,214,90,' + (.45 + Math.sin(t * .006) * .3) + ')'; gx.lineWidth = 2.5; gx.beginPath(); gx.ellipse(p.x, p.y, 24, 11, 0, 0, 7); gx.stroke() }
    gx.font = '34px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; gx.textAlign = 'center';
    gx.translate(p.x, p.y - (o.kind === 'goat' ? 0 : 6) - hop); { const right = o.flee && o.dir && onRight(o.dir); if (o.kind !== 'goat' && right) gx.scale(-1, 1) }
    if (o.mystery) mysteryDraw(gx, o, t); else if (o.kind === 'goat') goat(gx, o, t); else if (pump && pumpDraw(gx, o, t)) { /* picture drawn */ } else if (o.kind === 'plank') plankDraw(gx, o, t); else if (o.kind === 'farmgate') signDraw(gx); else if (o.kind === 'stranger' || o.kind === 'thief') strangerDraw(gx, o, t); else gx.fillText(ICON[o.kind] || '❔', 0, 0); gx.restore();
    if (o.flee && o.mode === 'rest') { gx.save(); gx.font = `700 ${12}px AgThai,system-ui`; gx.fillStyle = '#e8f4ff'; gx.textAlign = 'center'; gx.fillText('หอบ…', p.x, p.y - 46); gx.restore() }
  }
  /* v97.14 · the goat is drawn (solid colours with a dark outline) instead of the pale 🐐 emoji that washed out on the light cobbles:
     brown coat, cream belly and beard, dark horns and hooves; legs run in 4 frames, the head dips to graze when it rests */
  /* v98.472 · drawn with code (no new picture): the goat with a faint blue glint, then the Mip run cycle (assets/ui/mip-sheet.webp · 12 cells · faces LEFT) after the reveal */
  let mipImg = null; const mipSheet = () => { if (!mipImg && typeof Image !== 'undefined') { mipImg = new Image(); mipImg.src = 'assets/ui/mip-sheet.webp?v=2' } return mipImg && mipImg.complete && mipImg.naturalWidth ? mipImg : null };
  function glint(gx, x, y, a, s) { gx.save(); gx.globalAlpha = a; gx.fillStyle = '#9fd8ff'; gx.strokeStyle = '#2b6fb0'; gx.lineWidth = 1.2; gx.beginPath(); gx.moveTo(x, y - s); gx.lineTo(x + s * .6, y); gx.lineTo(x, y + s); gx.lineTo(x - s * .6, y); gx.closePath(); gx.fill(); gx.stroke(); gx.restore() }
  function mysteryDraw(gx, o, t) {
    if (o.mode === 'reveal' || o.mode === 'mip') {
      const im = mipSheet(), k = o.mode === 'reveal' ? 1 - Math.max(0, o.t) / .75 : 1;
      if (o.mode === 'reveal') { for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + t * .01, r = 10 + k * 26; glint(gx, Math.cos(a) * r, -20 + Math.sin(a) * r * .5, 1 - k * .5, 4 + (i % 3)) } }
      if (im) { const cell = im.naturalWidth / 12, f = Math.floor(t / 70) % 12, sz = 58, right = o.dir && onRight(o.dir); gx.save(); gx.translate(0, 0); if (right) gx.scale(-1, 1); gx.globalAlpha = o.mode === 'reveal' ? .35 + k * .65 : 1; gx.drawImage(im, f * cell, 0, cell, im.naturalHeight, -sz / 2, -sz * .92, sz, sz); gx.restore() }
      else { gx.fillStyle = '#d8b99a'; gx.beginPath(); gx.ellipse(0, -16, 14, 10, 0, 0, 7); gx.fill() }
      return;
    }
    /* before the reveal: a goat that holds still when watched, with a slow blue glint on the horn / ear */
    const wob = Math.sin(t * .003 + o.phase) * .06 * (1 - o.stare);
    gx.save(); gx.rotate(wob); if (o.face) o.dir = { du: hero.u - o.u, dv: hero.v - o.v }; goat(gx, o, t); gx.restore();
    const pulse = .35 + Math.max(0, Math.sin(t * .004 + o.phase)) * .65;
    glint(gx, 13, -36, pulse * (.5 + o.stare * .5), 4); glint(gx, -17, -24, pulse * .6, 3);
  }
  /* v98.1074 · GOAT ART IS READY BEFORE THE FIRST GOAT: the pictures (8 poses × 4 faces) used to start downloading only when the first goat was drawn — right when the player walked out of the market, so the goat showed as a shadow only for a while.
     They are now requested as soon as this map is up (a few seconds after it loads), and a goat whose picture is not ready yet is not drawn at all (no lonely shadow / ring). */
  const GOAT_POSES = ['idle', 'walk', 'run', 'pant', 'graze'];   /* v98.1133 · only the poses the village really draws (bleat / sleep / happy have no caller) */
  const goatPreload = () => { const MA = root.MonsterArt; if (!MA || goatPreload.done) return; try { MA.preload(['goat'], GOAT_POSES); goatPreload.done = 1 } catch (e) { } };
  setTimeout(goatPreload, 1500); setTimeout(goatPreload, 5000);
  /* v98.1609 · the 3D town's camera turns freely: a heading on the ground → the heading on the screen (the 2D map never turns) */
  const seen = d => root.V3DShim?.api()?.viewVec?.(d.du, d.dv) || d, onRight = d => { const q = seen(d); return q.du - q.dv > 0 };
  const quarterFace = d => { const q = seen(d); return (q.du + q.dv < 0 ? 'N' : 'S') + (q.du - q.dv > 0 ? 'E' : 'W') };
  function goatFace(o) { const d = o.dir || o.artDir; return d ? quarterFace(d) : (o.artFace || 'SE') }
  function goatLoading(o, t) {
    const MA = root.MonsterArt; if (!MA) return false; goatPreload();
    const pose = o.mode === 'run' ? 'run' : o.mode === 'rest' ? 'pant' : 'idle', face = goatFace(o);
    if (o.lastArt) return false; if (!MA.resolveClip('goat', face, pose)) return false;   // no clip at all → the code goat is drawn
    return !MA.frame('goat', face, { pose }, 1, t, 'quest-goat-probe-' + o.key + '-' + o.i) && !MA.frame('goat', face, { pose: 'idle' }, 1, t, 'quest-goat-probe2-' + o.key + '-' + o.i);
  }
  function goat(gx, o, t) {
    /* v98.444 · chase states use the existing authored goat extras. Remember
       facing while resting; MonsterArt owns SW/NW mirroring (never flip twice). */
    if (o.dir) o.artDir = o.dir; o.artFace = goatFace(o);
    const pose = o.mode === 'run' ? 'run' : o.mode === 'rest' ? 'pant' : 'idle';
    /* v98.999 · each goat pose is its own picture file, loaded the first time it is used — until then frame() is null and the CODE goat below flashed (e.g. the moment a chase starts).
       Now: all goat poses are preloaded once; while one is still loading we keep the last picture (or the standing one) and only draw the code goat when the goat has no clip at all. */
    const MA = root.MonsterArt; if (MA && !goat.pre) { goat.pre = 1; try { MA.preload(['goat'], ['idle', 'walk', 'run', 'pant', 'graze']) } catch (e) { } }
    const id = 'quest-goat-' + o.key + '-' + o.i, face = o.artFace || 'SE';
    let art = MA?.frame('goat', face, { pose }, 1, t, id);
    if (art) o.lastArt = art; else if (MA?.resolveClip('goat', face, pose)) art = o.lastArt || MA.frame('goat', face, { pose: 'idle' }, 1, t, id + '-idle') || MA.frame('goat', face, { pose: 'graze' }, 1, t, id + '-graze');
    if (!art && MA?.resolveClip('goat', face, pose)) return;   /* picture exists but is still loading: draw nothing for a moment rather than the code goat */
    if (art) {
      const h = 52 * (root.CharScaleAdjust?.poseFactor?.('enemy:goat', pose, null, face) || 1), w = h * art.sw / art.sh, pv = art.pivot || [.5, .95];   /* v98.1133 · the size set in 📐 เรียงท่า (run → walk, pant / graze → idle when the pose has no value of its own) */
      gx.save(); if (art.flip) gx.scale(-1, 1);
      gx.drawImage(art.image, art.sx, art.sy, art.sw, art.sh, -w * pv[0], -h * pv[1], w, h); gx.restore(); return;
    }
    const run = o.mode === 'run', f = run ? Math.floor(t * .02 + o.phase) % 4 : 0, sw = [0, 4, 0, -4][f], graze = !run && o.mode !== 'rest' ? Math.max(0, Math.sin(t * .0016 + o.phase)) : 0, pant = o.mode === 'rest' ? Math.sin(t * .02) * 1.2 : 0;
    const coat = o.coat || (o.coat = ['#7a5232', '#5e4a3a', '#8a6a48', '#4a3a30'][Math.abs(Math.round(o.phase * 7)) % 4]);
    gx.lineJoin = 'round'; gx.lineCap = 'round'; gx.strokeStyle = '#1e140c'; gx.lineWidth = 2;
    const leg = (x, d) => { gx.beginPath(); gx.moveTo(x, -10); gx.lineTo(x + d, 2); gx.stroke(); gx.fillStyle = '#1e140c'; gx.fillRect(x + d - 2, 0, 4, 3) };
    gx.lineWidth = 3.4; gx.strokeStyle = '#2a1c10'; leg(-9, -sw); leg(8, sw); gx.strokeStyle = coat; gx.lineWidth = 2.6; leg(-9, -sw); leg(8, sw);
    gx.fillStyle = coat; gx.strokeStyle = '#1e140c'; gx.lineWidth = 2; gx.beginPath(); gx.ellipse(0, -16 + pant * .3, 15, 8.5 + pant * .4, 0, 0, 7); gx.fill(); gx.stroke();
    gx.fillStyle = '#efe2c4'; gx.beginPath(); gx.ellipse(1, -12, 9, 3.5, 0, 0, Math.PI); gx.fill();
    gx.strokeStyle = '#2a1c10'; gx.lineWidth = 3.4; leg(-4, sw); leg(12, -sw); gx.strokeStyle = coat; gx.lineWidth = 2.6; leg(-4, sw); leg(12, -sw);
    gx.fillStyle = coat; gx.strokeStyle = '#1e140c'; gx.lineWidth = 2; gx.beginPath(); gx.moveTo(-14, -20); gx.lineTo(-19, -25); gx.lineTo(-16, -17); gx.closePath(); gx.fill(); gx.stroke();   // tail
    gx.save(); gx.translate(13, -21); gx.rotate(graze * .9 - .15);
    gx.fillStyle = coat; gx.beginPath(); gx.moveTo(-3, 3); gx.lineTo(3, -8); gx.lineTo(9, -4); gx.lineTo(4, 6); gx.closePath(); gx.fill(); gx.stroke();   // neck
    gx.beginPath(); gx.ellipse(8, -8, 7, 4.6, .45, 0, 7); gx.fill(); gx.stroke();
    gx.fillStyle = '#efe2c4'; gx.beginPath(); gx.moveTo(11, -4); gx.lineTo(10, 3); gx.lineTo(8, -4); gx.fill();   // beard
    gx.strokeStyle = '#2a2018'; gx.lineWidth = 2.6; gx.beginPath(); gx.moveTo(5, -11); gx.quadraticCurveTo(1, -18, -3, -15); gx.stroke();   // horn
    gx.fillStyle = coat; gx.strokeStyle = '#1e140c'; gx.lineWidth = 1.6; gx.beginPath(); gx.ellipse(3, -9, 4, 1.8, -.6, 0, 7); gx.fill(); gx.stroke();   // ear
    gx.fillStyle = '#111'; gx.beginPath(); gx.arc(9, -9.5, 1.3, 0, 7); gx.fill();
    gx.restore();
  }
  function edgeArrows(gx, list) {
    gx.save(); gx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    for (const m of list) {
      const sx = (m.x - WORLD_W / 2) * scale * zoom + W / 2 + pan.x, sy = (m.y - WORLD_H / 2) * scale * zoom + H / 2 + pan.y;
      if (sx > 30 && sx < W - 30 && sy > 70 && sy < H - 30) continue;
      const cx = W / 2, cy = H / 2, dx = sx - cx, dy = sy - cy, f = Math.min((W / 2 - 46) / Math.abs(dx || 1e-6), (H / 2 - 56) / Math.abs(dy || 1e-6)), x = cx + dx * f, y = cy + dy * f, a = Math.atan2(dy, dx);
      gx.save(); gx.translate(x, y); gx.rotate(a); gx.fillStyle = '#ffd34d'; gx.strokeStyle = '#5a3a0a'; gx.lineWidth = 2;
      gx.beginPath(); gx.moveTo(18, 0); gx.lineTo(-10, -12); gx.lineTo(-4, 0); gx.lineTo(-10, 12); gx.closePath(); gx.fill(); gx.stroke(); gx.restore();
      if (m.label) { gx.font = '700 12px VillageThai,system-ui'; gx.textAlign = 'center'; const tx = x - Math.cos(a) * 30, ty = y - Math.sin(a) * 24 + 4, w = gx.measureText(m.label).width + 12;
        gx.fillStyle = 'rgba(36,30,14,.85)'; gx.fillRect(tx - w / 2, ty - 13, w, 18); gx.fillStyle = '#ffe9a8'; gx.fillText(m.label, tx, ty) }
    }
    gx.restore();
  }
  function draw(gx, t) {
    if (editing || root.TownBattle?.active?.()) return;
    const dt = Math.min(.1, (t - lastT) / 1000 || 0); lastT = t; update(dt, performance.now());
    if (!T) return;
    const k = Math.min(2.2, K());
    const ms = targets(); for (const m of ms) if (!m.spot || !m.spot.flee || m.spot.kind === 'thief') marker(gx, m.x, m.y, t, m.label, k);   /* v98.1390 · the one running thief keeps his ◆ (a flock of goats does not) */
    const now = performance.now(); floats = floats.filter(f => now - f.t0 < 1800);
    for (const f of floats) { const p = project(f.u, f.v), e = (now - f.t0) / 1800; gx.save(); gx.globalAlpha = 1 - e; gx.font = `700 ${14 * k}px VillageThai,system-ui`; gx.textAlign = 'center'; gx.lineWidth = 3 * k; gx.strokeStyle = '#2a1a0a'; gx.fillStyle = '#ffe28a'; gx.strokeText(f.text, p.x, p.y - 60 - e * 40); gx.fillText(f.text, p.x, p.y - 60 - e * 40); gx.restore() }
    const goats = [...objs.values()].flat().filter(o => o.flee && o.kind === 'goat');
    edgeArrows(gx, [...ms, ...goats.slice(0, 1).map(o => { const p = project(o.u, o.v); return { x: p.x, y: p.y, label: ICON[o.kind] + ' ' + goats.length } })]);
  }

  /* ---------- clicking a quest object walks to it ---------- */
  function hit(e) {
    let w; try { w = world(e) } catch (x) { return null }
    let best = null, bd = 1e9;
    for (const list of objs.values()) for (const o of list) { const p = project(o.u, o.v), dx = Math.abs(w.x - p.x), dy = w.y - p.y; if (dx < 30 && dy < 14 && dy > -56) { const d = dx + Math.abs(dy + 20); if (d < bd && !root.V3DShim?.api?.()?.covered?.(root.V3DShim.toX(o.u),root.V3DShim.toZ(o.v))) { bd = d; best = o } } }   /* v98.1721 · not through a house */
    return best;
  }
  root.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY } }, true);
  root.addEventListener('pointerup', e => {
    if (!down || editing || !T || (root.TownBattle?.active?.()||/[?&]battle=1(&|$)/.test(root.location?.search||'')) || e.target?.closest?.('button,dialog,input,select,textarea,a,label,[role=dialog]')) { down = null; return }
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6; down = null; if (moved) return;
    const o = hit(e); if (!o) return;
    e.stopImmediatePropagation(); try { drag = null } catch (x) { }
    pending = o; destination = null; path = findPath(hero, { u: o.u, v: o.v });
    status(path.length ? 'กำลังเดินไป' + (o.label || (o.kind === 'goat' ? 'จับแพะ' : 'เก็บของ')) : dist(hero, o) < 1.4 ? '' : 'เดินไปตรงนั้นไม่ได้');
    if (!path.length && dist(hero, o) < 1.4) use(o);
  }, true);

  /* ---------- guide button (tracker "📍 นำทาง"): walk to the nearest thing the quest needs ---------- */
  function guide() {
    poll(performance.now(), true); if (!T) return false;
    const spots = [...objs.values()].flat().sort((a, b) => dist(hero, a) - dist(hero, b));
    if (spots[0]) { pending = spots[0]; destination = null; path = findPath(hero, { u: spots[0].u, v: spots[0].v }); status('กำลังเดินไปหาเป้าหมาย'); return true }
    const ms = targets().filter(m => m.o || m.npc || m.exit);
    const m = ms[0]; if (!m) return false;
    /* v98.1483 · TODO S1 (autoplay run): a villager who walks about (Pip in the square in the morning) moved away before the hero arrived and "เดินอัตโนมัติ" ended
       next to an empty spot — now it walks up the same way a click on the person does (js/town-npcs.js goTalk: follows them and talks on arrival) */
    if (m.npc) { destination = null; const id = m.npc.id, N = root.TownNPC; let near = null; try { near = id && N?.list?.().find(x => x.id === id && !x.inside && !x.hidden) } catch (x) { }
      if (near && N.talk) { N.talk(id); status('กำลังเดินไปคุยกับ ' + m.label); return true }
      path = findPath(hero, { u: m.npc.u, v: m.npc.v }); status('กำลังเดินไปหา ' + m.label + ' · คลิกที่ตัวเพื่อคุย'); return true }
    if (m.exit) { if (m.exit.id) destination = { id: m.exit.id, name: m.exit.name }; path = findPath(hero, m.exit.door); status('กำลังเดินไปทางออก ' + m.exit.name); return true }
    if (m.o) { travel(m.o); return true }
    return false;
  }
  /* v95.14: street objects join the village's own depth-sorted list, so goats are solid and pass in front of / behind the hero and buildings like any villager */
  function sorted(t) { if (editing || !T) return []; const k = Math.min(2.2, K()); return [...objs.values()].flat().map(o => { const p = project(o.u, o.v); return { x: p.x, y: p.y, mobile: true, draw: g => drawObj(g, o, t, k) } }) }
  root.TownQuest = { cancel: () => { pending = null; chaseTo = null }, frozen, draw, sorted, guide, use, targets, objects: () => [...objs.values()].flat(),
    /* v98.1187 · the goats are characters with a body too (js/crowd-sep.js): they get pushed off villagers and pushed by nobody */
    bodies: () => [...objs.values()].flat().filter(o => o.kind === 'goat').map(o => ({ id: 'goat:' + o.key + ':' + o.i, u: o.u, v: o.v, kind: 'goat', set: (u, v) => { o.u = u; o.v = v } })) };
})(globalThis);
