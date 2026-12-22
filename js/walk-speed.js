/* v98.99 · walking speed of the hero and the villagers, edited in metres / second (map editor → "🚶 ความเร็วเดิน").
   The village moves things in ground cells (u,v); 1 cell ≈ 0.57 m (the village ruler of scale-lineup.html), so  m/s = cells/s × 0.57.
   Stored in localStorage 'walk-speed-v1' = {hero:{road,grass}, npcBase: m/s for EVERYONE (unset = each villager's own built-in speed), npcMul:{id: multiplier of that base}}; a missing value = the game's built-in speed. Pushed with the village editor. */
(function (root) {
  'use strict';
  const KEY = 'walk-speed-v1', M = 0.57, HERO = { road: 8.8, grass: 7.4 };   // built-in hero speed in cells/s (on road / paint path, and on grass)
  const load = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); return o && typeof o === 'object' ? o : {} } catch (e) { return {} } };
  let cfg = load();
  const ok = v => typeof v === 'number' && isFinite(v) && v > 0 && v < 60;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)) } catch (e) { } root.dispatchEvent && root.dispatchEvent(new Event('walkspeed')) };
  const api = {
    KEY, M, HERO,
    /* cells per second used by the game */
    heroCells: onRoad => { const v = cfg.hero && cfg.hero[onRoad ? 'road' : 'grass']; return ok(v) ? v / M : HERO[onRoad ? 'road' : 'grass'] },
    npcCells: n => { const base = ok(cfg.npcBase) ? cfg.npcBase / M : n.speed, k = cfg.npcMul && cfg.npcMul[n.id]; return base * (ok(k) ? k : 1) },
    /* metres per second shown in the editor */
    heroMs: onRoad => api.heroCells(onRoad) * M,
    npcMs: n => api.npcCells(n) * M,
    setHero: (onRoad, ms) => { cfg.hero = cfg.hero || {}; if (ok(ms)) cfg.hero[onRoad ? 'road' : 'grass'] = +ms.toFixed(2); else delete cfg.hero[onRoad ? 'road' : 'grass']; save() },
    /* everyone: a distance per second (m/s) · one villager: a multiplier of that */
    setNpcBase: ms => { if (ok(ms)) cfg.npcBase = +ms.toFixed(2); else delete cfg.npcBase; save() },
    npcBase: () => ok(cfg.npcBase) ? cfg.npcBase : null,
    setNpcMul: (id, k) => { cfg.npcMul = cfg.npcMul || {}; if (ok(k) && Math.abs(k - 1) > 1e-9) cfg.npcMul[id] = +k.toFixed(2); else delete cfg.npcMul[id]; save() },
    npcMul: id => { const k = cfg.npcMul && cfg.npcMul[id]; return ok(k) ? k : 1 },
    reset: () => { cfg = {}; try { localStorage.removeItem(KEY) } catch (e) { } root.dispatchEvent && root.dispatchEvent(new Event('walkspeed')) },
    reload: () => { cfg = load() },
    raw: () => JSON.parse(JSON.stringify(cfg))
  };
  /* ---- walking direction → which walk picture (4 diagonal sets exist: NE SE SW NW) ----
     v98.1542 · FRONT first (user, 22 Dec 2026): W, E and a slightly upward walk show SW / SE; a back view (NW / NE) only when the walk
     clearly goes up (more than `back` degrees above the horizontal). Left walks use a left picture and right walks a right one (no moonwalk);
     a walk that is nearly straight up or down (± `hys` degrees) keeps the side it already had.
     The heading is the ground angle of (du−dv , du+dv): E 0° · S 90° · W 180° · N 270°. */
  const DEF_DIR = { back: 35, hys: 6 };
  const dcfg = () => { const d = cfg.dir || {}; return { back: typeof d.back === 'number' ? Math.max(0, Math.min(80, d.back)) : DEF_DIR.back, hys: typeof d.hys === 'number' ? Math.max(0, Math.min(20, d.hys)) : DEF_DIR.hys } };
  const RAD = Math.PI / 180;
  function pick(du, dv, prev) {
    const c = dcfg(), x0 = du - dv, y0 = du + dv, l = Math.hypot(x0, y0); if (!l) return prev && prev.length === 2 ? prev : 'SE';
    const x = x0 / l, up = Math.asin(Math.max(-1, Math.min(1, -y0 / l))) / RAD;
    const wasBack = prev && prev.length === 2 ? prev[0] === 'N' : null;
    const back = up > c.back + (wasBack === null ? 0 : wasBack ? -c.hys : c.hys);
    let side = prev && prev.includes('W') ? 'W' : prev && prev.includes('E') ? 'E' : null;
    if (!side || Math.abs(x) > Math.sin(c.hys * RAD)) side = x < -1e-9 ? 'W' : 'E';
    return (back ? 'N' : 'S') + side;
  }
  api.dir = {
    DEF: DEF_DIR, config: dcfg, pick,
    /* hero / villager: remembers the picture direction on the object (o.raw8) */
    /* v98.633 · anti-flicker for tight spots (a table in the inn, a staircase-shaped path): the heading is low-pass filtered (~0.2 s) before it is read, and a picture that just changed is kept for a
       short moment, so a walker that bumps / zig-zags between two directions every frame keeps ONE walking picture. A new walk (no call for 0.4 s) or a big turn-around starts from the raw heading. */
    face: (o, du, dv) => {
      const l = Math.hypot(du, dv), now = typeof performance !== 'undefined' ? performance.now() : Date.now(); if (!l) return o.raw8 && o.raw8.length === 2 ? o.raw8 : 'SE';
      const ux = du / l, uy = dv / l, gap = now - (o._ht || 0); o._ht = now;
      /* v98.829 · a TURN-AROUND (≥ ~110° from the smoothed heading): no smoothing, no hold — the picture follows the walk at once. */
      const turn = o._hv && o._hv[0] * ux + o._hv[1] * uy < -.35;
      /* v98.1542 · walking one way while the picture faces the other (moonwalk) for more than 80 ms: same, follow the walk at once */
      const side = (ux - uy) * Math.SQRT1_2, wrong = o.raw8 && ((side > .25 && o.raw8.includes('W')) || (side < -.25 && o.raw8.includes('E')));
      o._bad = wrong ? (o._bad || now) : 0;
      if (!o._hv || gap > 400 || turn || (wrong && now - o._bad > 80)) { o._hv = [ux, uy]; o._hc = now; o._bad = 0; o.raw8 = pick(du, dv, o.raw8); return o.raw8 }
      const k = 1 - Math.exp(-Math.min(.1, gap / 1000) / .2); let hx = o._hv[0] + (ux - o._hv[0]) * k, hy = o._hv[1] + (uy - o._hv[1]) * k; const hl = Math.hypot(hx, hy);
      if (hl < .25) { hx = ux; hy = uy } else { hx /= hl; hy /= hl } o._hv = [hx, hy];
      const next = pick(hx, hy, o.raw8); if (next !== o.raw8 && now - o._hc > 300) { o.raw8 = next; o._hc = now }
      return o.raw8;
    },
    set: (patch) => { cfg.dir = { ...(cfg.dir || {}), ...patch }; save() },
    reset: () => { delete cfg.dir; save() }
  };
  root.WalkSpeed = api;
  root.addEventListener && root.addEventListener('storage', e => { if (e.key === KEY) cfg = load() });
})(window);
