/* v98.225 · the hero you did NOT choose walks behind you everywhere in the village (male ↔ female). It follows the exact path the lead walked
   (a breadcrumb trail, GAP cells behind), faces the way it moves, and uses the other look's own walk frames (HeroVariant.defaultsTo on a copy of the sprite table).
   API: HeroFollower.objects(hero, dt, t, o) → [drawable] for the village's depth-sorted list.   o = {project, ellipse, face(du,dv,prevDir), size, show, cell (map px per grid cell when project() turns), turning}  */
(function (root) {
  'use strict';
  const GAP = 3.0, MAXJUMP = 3.5;
  let trail = [], pos = null, dir = 'SE', head = null, motion = null, motionFor = '', moving = 0;
  const other = () => { try { return root.HeroVariant?.get?.() === 'female' ? 'male' : 'female' } catch (e) { return 'female' } };
  function build() {
    const id = other(); if (motion && motionFor === id) return motion;
    motion = root.HeroVariant?.motionFor?.(id) || null; motionFor = id;
    try { root.TownArt?.prefetch?.(motion) } catch (e) { }   /* v98.574 · no first-step download stalls */
    return motion;
  }
  function target(gap) {         // the point `gap` cells back along the trail (the last trail point is the lead itself)
    let need = gap;
    for (let i = trail.length - 1; i > 0; i--) {
      const a = trail[i], b = trail[i - 1], d = Math.hypot(a.u - b.u, a.v - b.v);
      if (d >= need) { const k = need / d; return { u: a.u + (b.u - a.u) * k, v: a.v + (b.v - a.v) * k } }
      need -= d;
    }
    return trail[0];
  }
  let lastT = 0, gait = 0;
  /* v98.943 · the follower is the OTHER look: the callers pass the size of the lead (with the lead look's ⚖ Lineup factor) → correct it to this look's own factor (hero ↔ hero-female). */
  const lkey = l => l === 'female' ? 'hero-female' : 'hero';
  function lookFix() { const C = root.CharScaleAdjust, D = root.CHARACTER_SCALE_ADJUST; if (!C || !D) return 1; const me = other() === 'female' ? 'male' : 'female', a = C.factor('village', lkey(other()), D), b = C.factor('village', lkey(me), D); return b > 0 ? a / b : 1 }
  function objects(hero, dt, t, o) {
    if (o && o.size) o = { ...o, size: o.size * lookFix() };
    if (dt == null) { dt = Math.min(.08, Math.max(0, (t - (lastT || t)) / 1000)); lastT = t }   /* pages without their own dt (interior) */
    if (!o.show) { trail = []; pos = null; return [] }
    const a0 = o.project(0, 0), a1 = o.project(1, 0), dpc = o.cell || Math.max(1e-6, Math.hypot(a1.x - a0.x, a1.y - a0.y)), gap = o.size ? o.size * .5 / dpc : GAP * .5, jump = 110 / dpc, minStep = 2 / dpc;   // dpc = screen px per map unit   // one body length behind, whatever the page's map scale
    const last = trail[trail.length - 1];
    if (!last || Math.hypot(hero.u - last.u, hero.v - last.v) > jump) { trail = [{ u: hero.u, v: hero.v }]; pos = null }
    else if (Math.hypot(hero.u - last.u, hero.v - last.v) >= minStep) trail.push({ u: hero.u, v: hero.v });
    let len = 0; for (let i = trail.length - 1; i > 0; i--) { len += Math.hypot(trail[i].u - trail[i - 1].u, trail[i].v - trail[i - 1].v); if (len > gap + 2) { trail = trail.slice(i - 1); break } }
    if (!pos) { const tg = trail.length > 1 ? target(gap) : { u: hero.u - 30 / dpc, v: hero.v + 10 / dpc }; pos = { u: tg.u, v: tg.v } }
    let plen = 0; for (let i = trail.length - 1; i > 0; i--) plen += Math.hypot(trail[i].u - trail[i - 1].u, trail[i].v - trail[i - 1].v);
    /* v98.288 · just arrived (left a place): the follower appears BESIDE the lead (lead drawn in front) and WAITS until the lead is one gap ahead, then follows the trail normally */
    const tg = trail.length > 1 && plen >= gap ? target(gap) : pos, du = tg.u - pos.u, dv = tg.v - pos.v, dist = Math.hypot(du, dv), k = Math.min(1, dt * 14);
    const nu = pos.u + du * k, nv = pos.v + dv * k, step = Math.hypot(nu - pos.u, nv - pos.v);
    if (step > 1e-4) { head = [nu - pos.u, nv - pos.v]; dir = o.face(head[0], head[1], dir) } else if (o.turning && head) dir = o.face(head[0], head[1], dir);   /* o.turning: the 3D town's camera turns while everybody stands */
    pos.u = nu; pos.v = nv; if (o.stride) gait += step / o.stride;   /* v98.1732 · o.stride (cells one step cycle covers): the legs follow the ground walked, not the clock */
    moving = step / Math.max(dt, 1e-3) > .35 ? 1 : (moving > 0 ? moving - dt * 6 : 0);   // short grace so it does not flicker between walk and idle
    const m = build(); if (!m || (!root.TownArt && !o.drawFn)) return [];
    const p = o.project(pos.u, pos.v);
    return [{ x: p.x, y: p.y, uv: pos.u + pos.v, mobile: true, follower: true, key: 'follower', look: dir + (moving > 0) + other(), moving: moving > 0, calm: moving > 0 ? 32 : 48, z: o.layer ? (o.layer(pos.u, pos.v) || 0) : 0, draw: gg => { const ph = moving > 0 ? cycleOf(m, dir) / 2 : 0; if (o.drawFn) return o.drawFn(p, dir, moving > 0, m, ph, other()); const G = gg || o.g; /* v98.1533 · the 3D town gives each character its own canvas (js/town3d/actors3d.js) */ if (!root.UnitGround) o.ellipse(p.x, p.y, 16.9 * o.scale, 7.8 * o.scale, '#182b2877', G); root.TownArt.hero(G, p, dir, (o.stride && moving > 0 ? gait * cycleOf(m, dir) : t) + ph, moving > 0, o.size, dir, m, other()) } }];
  }
  /* v98.352 · the follower's walk cycle runs HALF a cycle behind the leader's: both stepping with the same foot at the same instant looked mechanical */
  function cycleOf(m, d) { try { const w = (m.directions[d] || m.directions.SE).walk || []; const sum = w.reduce((a, f) => a + (f.ms || 100), 0); return sum > 0 ? sum : 900 } catch (e) { return 900 } }
  root.HeroFollower = { objects, lookFix, pos: () => pos, reset() { trail = []; pos = null } };
})(globalThis);
