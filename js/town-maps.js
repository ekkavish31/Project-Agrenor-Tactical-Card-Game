/* v98.1359 · TOWN MAPS — every town on the FERNVALE-TYPE map (village-town.html?town=<id>) (creator 3 Dec 2026 · TODO 48.15 TB1f).
   "A town must use the Fernvale kind of map, not the sub-map" — so village-town.html is now multi-town:
   • ?town=<id> (id ≠ fernvale) → this file decides the town's places (`base`), gates (`exits`), starting layout (VillageDefaultLayout format: places x/y %, facing SW/SE, roads as polylines, kinds) and where the hero appears.
   • OWN SAVES PER TOWN: the 5 browser-storage keys of the village page get the suffix '@<id>' (layout, positions, custom places, hidden places, prefabs). Fernvale (no ?town) keeps its keys untouched, so nothing of Fernvale can leak into a town or the other way round.
   • The layout starts as VillageDefaultLayout of the TOWN (assigned AFTER editor-store.js, so the editor seeds the town's own key — never Fernvale's).
   • Source of a town (step 1): the auto town builder (js/town-builder.js) → fromSub() converts its plan (cells, door sides) to the village format. Step 2 (TODO 48.15) makes the builder emit this format directly.
   v98.1484 · TB3: a capital is 3 DISTRICTS (?district=<d> · TownBuilder.districtsFor) joined by district gates ('link-<d>' places · TownMaps.go) · own saves '@<town>~<d>'.
   API: TownMaps.{id, district, on, get(id, district), fromSub(map, id), districts(id), go(district), keys, suffix(key)} · load this file FIRST in village-town.html (it patches Storage before editor-store.js). */
(function (root) {
  'use strict';
  let id = null, dist = null, from = null; try { const q = new URLSearchParams(root.location.search); id = q.get('town'); dist = q.get('district'); from = q.get('from') } catch (e) { }
  if (id === 'fernvale' || !/^[a-z0-9_-]+$/i.test(id || '')) id = null;
  /* v98.1484 · TB3: ?district=<d> = one district of a capital (its own map + its own saves '@<town>~<d>') · the main district has no ?district (old saves '@<town>' stay its own) */
  if (!id || dist === 'main' || !/^[a-z]+$/.test(dist || '')) dist = null;
  if (!/^[a-z]+$/.test(from || '')) from = null;
  const SAVE = id ? id + (dist ? '~' + dist : '') : null;
  const KEYS = ['project-a-village-editor-v67', 'project-a-village-main-v1', 'project-a-village-custom-places-v1', 'project-a-village-hidden-places-v1', 'project-a-village-prefabs-v1'];
  const PRE = 'es-base:';   /* editor-store keeps the pushed copy of each key under this prefix */
  const suffix = k => { if (!id || typeof k !== 'string') return k; const b = k.startsWith(PRE) ? k.slice(PRE.length) : k; return KEYS.includes(b) ? k + '@' + SAVE : k };
  if (id && root.Storage) {
    const P = root.Storage.prototype, g = P.getItem, s = P.setItem, r = P.removeItem;
    P.getItem = function (k) { return g.call(this, suffix(k)) };
    P.setItem = function (k, v) { return s.call(this, suffix(k), v) };
    P.removeItem = function (k) { return r.call(this, suffix(k)) };
  }
  /* the pushed game settings (js/game-settings.js) hold Fernvale's copy of these keys (custom places, hidden places…): a town must not be seeded with them → strip them before editor-store sees the settings
     (non-configurable on purpose: editor-store.js then cannot replace this accessor, and calls seed itself through ours) */
  if (id) { let gs; try { Object.defineProperty(root, 'GAME_SETTINGS', { configurable: false, enumerable: true, get: () => gs, set: v => { gs = v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => !KEYS.includes(k))) : v; try { root.EditorStore?.seed?.(gs) } catch (e) { } } }) } catch (e) { } }
  const MX = 44.8, MY = 25.2, K = 2;   /* K = village cells per sub-map cell */
  const proj = (u, v) => ({ x: 2240 + (u - v) * 28, y: 1232 + (u + v) * 14 });
  const pct = (p, lo = 3, hi = 97) => ({ x: Math.max(lo, Math.min(hi, +(p.x / MX).toFixed(3))), y: Math.max(lo, Math.min(hi, +(p.y / MY).toFixed(3))) });
  const FACE = { S: 'SW', N: 'SW', E: 'SE', W: 'SE' };
  const hOf = s => { const m = /^code:bld:[\d.]+:[\d.]+:(\d+)/.exec(s.art || ''); return m ? +m[1] : 90 };
  const ROOF = ['#a75939', '#ac5735', '#944937', '#4d7b78', '#aa6039', '#b65d45'];
  /* a builder plan (sub-map format: stations / roads / exit, cells) → { base, exits, EXIT_ON, layout, spawn } of the village format */
  function fromSub(map, tid) {
    const st = map.stations || [], base = [], places = {}, acts = {}, pictures = {};   /* acts: place id → the station's anchors ('at:inn' …) — the world map's options are tied to them (TODO 48.15 TB1f step 3) */
    const sq = { id: 'square', name: 'ลานกลางเมือง', ...pct({ x: proj(0, 0).x, y: proj(0, 0).y + 3.4 * 14 }) };
    base.push(['square', sq.name, sq.x, sq.y, 1.7, 1.7, 35, '#82b6b5']); places.square = { x: sq.x, y: sq.y, facing: 'SW' };
    const links = {}; let spawnAt = null;
    st.forEach((s, i) => {
      if (s.link) { const pid = 'link-' + s.link, du = s.door?.du || 0, dv = s.door?.dv || 1.6, c = proj(s.u * K, s.v * K), p = pct({ x: c.x, y: c.y + 2.8 * 14 });   /* v98.1484 · TB3: a gate to another district */
        base.push([pid, s.name, p.x, p.y, .8, .6, 70, '#8a7a5a']); places[pid] = { x: p.x, y: p.y, facing: 'SW' }; acts[pid] = [].concat(s.actions || []); links[pid] = s.link;
        if (s.link === map.from) spawnAt = proj((s.u + du) * K, (s.v + dv + .6) * K); return }
      const u = s.u * K, v = s.v * K, w = Math.max(1.2, s.w * K / 2), d = Math.max(1.2, s.d * K / 2), c = proj(u, v), p = pct({ x: c.x, y: c.y + (w + d) * 14 });   /* village w / d are HALF extents */
      const house = /^house/.test(s.id), facing = FACE[s.face] || 'SW';
      // Dedicated town pictures survive conversion to the village renderer.
      if (/^img:assets\/village-town\/buildings\/towns\//.test(s.art || '')) pictures[s.id] = { file: s.art.slice(4), width: s.width || 420 };
      base.push([house ? 'npc-' + s.id : s.id, s.name, p.x, p.y, w / 2, d / 2, Math.round(hOf(s) * .6), ROOF[i % ROOF.length]]);
      places[house ? 'npc-' + s.id : s.id] = { x: p.x, y: p.y, facing }; acts[house ? 'npc-' + s.id : s.id] = [].concat(s.actions || []);
    });
    const roads = [], kinds = [];
    for (const r of map.roads || []) { if (!r.pts || r.pts.length < 2) continue; roads.push(r.pts.map(([u, v]) => { const p = proj(u * K, v * K); return { x: Math.round(p.x), y: Math.round(p.y), w: r.kind === 'main' ? .745 : .5 } })); kinds.push(r.kind === 'main' ? 'main' : 'lane') }
    const ex = map.exit || { u: 0, v: 13.4 }, ep = pct(proj(ex.u * K, ex.v * K), 2, 98), sp = spawnAt || proj(ex.u * K, ex.v * K - 3);
    const exits = [['ทางเข้าออกหมู่บ้าน', 51, 5], ['ประตูหมู่บ้าน', 92, 10], ['ทางเข้าออกหมู่บ้าน', 94, 52], ['ทางเข้าออกหมู่บ้าน', 92, 87], ['ประตูหมู่บ้าน', ep.x, ep.y], ['ทางเข้าออกหมู่บ้าน', 6, 17]];
    const tname = (root.Settlements?.SETTLEMENTS?.[tid]?.name) || map.name || tid;
    return { acts, pictures, links, district: map.district || null, districtName: map.districtName || '', terrain: map.terrain || [], id: tid, name: map.districtName ? tname + ' · ' + map.districtName : tname, base, exits, EXIT_ON: [false, false, false, false, true, false], spawn: { x: sp.x, y: sp.y }, layout: { version: 1, grid: 1, places, exits: {}, roads, kinds, links: [], assets: {} } };
  }
  /* v98.1380 · step 4: the builder's terrain zones (water band · rocky slope · camp fire) painted onto the ground (TownPaint masks) when the town has no saved ground of its own */
  function paintTerrain(P, tid) {
    const m = tid || id ? get(tid) : null, Z = m?.terrain || []; if (!P || (!Z.length && !m?.ground?.length)) return 0; let n = 0;
    /* v98.1516 · the 2D generator's ground patches (world cells): back gardens (soil beds / clover) and crop fields (rows of soil) */
    const D = !!P.full;   /* defer the recomposite to one full() at the end (a dab each costs a recomposite) */
    for (const z of m?.ground || []) {
      if (z.disc) { const { u: cu, v: cv, r } = z.disc; for (let u = cu - r; u <= cu + r; u += .8) for (let v = cv - r; v <= cv + r; v += .8) if (Math.hypot(u - cu, v - cv) <= r) { const c = proj(u, v); P.dab(z.mat, c.x, c.y, 30, .8, 1, D); n++ } continue }
      if (z.line) { const [[a, b], [c, d]] = z.line, L = Math.hypot(c - a, d - b); for (let t = 0; t <= L; t += .5) { const q = proj(a + (c - a) * t / L, b + (d - b) * t / L); P.dab(z.mat, q.x, q.y, 14 * (z.w || 1), .8, 1, D); n++ } continue }
      for (let u = z.u0 + .6; u <= z.u1 - .4; u += .9) for (let v = z.v0 + .6; v <= z.v1 - .4; v += .9) {
        if (z.rows && ((Math.round((z.u1 - z.u0 > z.v1 - z.v0 ? v - z.v0 : u - z.u0) / .9)) % 3 === 2)) { const c = proj(u, v); P.dab('clover', c.x, c.y, 26, .5, 1, D); n++; continue }
        const c = proj(u, v); P.dab(z.mat, c.x, c.y, 28, .6, 1, D); n++ }
    }
    if (D && n) P.full();
    for (const z of Z) {
      const u0 = z.u0 * K, u1 = z.u1 * K, v0 = z.v0 * K, v1 = z.v1 * K, edge = Math.min(2.5, (v1 - v0) / 3);
      for (let u = u0; u <= u1; u += 1) for (let v = v0; v <= v1; v += 1) {
        const c = proj(u, v); let mat = null, r = 40;
        if (z.kind === 'water') mat = v1 - v < edge || u - u0 < 1 || u1 - u < 1 ? 'water' : 'pond';
        else if (z.kind === 'slope') mat = ((u * 7 + v * 13) | 0) % 5 === 0 ? 'scree' : 'rock';
        else if (z.kind === 'fire') { mat = 'ash'; r = 34 }
        if (mat) { P.dab(mat, c.x, c.y, r, .55, 1); n++ }
      }
    }
    return n;
  }
  const cache = {};
  /* v98.1484 · TB3: the districts of a town ([{ id, name, main }] · null = one map) */
  function districts(tid) { try { return root.TownBuilder?.districtsFor?.(tid || id) || null } catch (e) { return null } }
  function get(tid, d, fromD) {
    tid = tid || id; if (!tid) return null;
    if (tid === id && d === undefined) { d = dist; fromD = from }
    const D = districts(tid), dd = D ? (D.find(x => x.id === d) || D[0]) : null, ck = tid + '~' + (dd ? dd.id : '') + '<' + (fromD || ''); if (cache[ck]) return cache[ck];
    const tag = m => { if (dd) { m.district = dd.id; m.districtName = dd.name; m.from = fromD || null } return m };
    /* v98.1375 · step 3: the 4 HAND-MADE towns (deepcairn · northgate · lakenhold · thornwatch) keep their hand-made plan (or the creator's edited copy) and are converted the same way */
    const TW = root.TownWalkMaps, TB = root.TownBuilder;
    if (TW?.TOWNS?.includes(tid) && (!dd || dd.main)) { let m = TW.mapOf(tid); if (!m) return null;
      if (dd && TB?.addLinks) { m = JSON.parse(JSON.stringify(m)); TB.addLinks(m, D.filter(x => !x.main), 7) }   /* a copy: the hand map itself never changes */
      return (cache[ck] = fromSub(tag(m), tid)) }
    const SET = root.Settlements; if (!TB || !SET) return null;
    const spec = TB.specFor(tid, dd ? { district: dd.id } : {}); if (!spec) return null; spec.village = true;
    /* v98.1516 · the 2D town generator (js/town-gen-2d.js · the 3D generator's layout rules on the 2D map) lays the town out in the village format directly · ?gen=old keeps the old plan for comparison */
    let old = false; try { old = new URLSearchParams(root.location.search).get('gen') === 'old' } catch (e) { }
    if (root.TownGen2D && !old) { const g = root.TownGen2D.build({ ...spec, from: fromD || null }); if (g) { const m = g.map; if (dd) { m.district = dd.id; m.districtName = dd.name; m.name = (SET.SETTLEMENTS[tid]?.name || tid) + ' · ' + dd.name } return (cache[ck] = m) } }
    const b = TB.build(spec); if (!b) return null;
    return (cache[ck] = fromSub(tag(b.map), tid));
  }
  /* v98.1484 · TB3: walk through a district gate → the other district's map. In the game the host page (js/village-town-bridge.js) swaps the frame (loading cover + the right frame id);
     on its own the page simply goes there. The hero appears at the gate he came through (?from=). */
  function go(to) {
    if (!id) return false; const D = districts(id); if (!D || !D.some(x => x.id === to)) return false;
    let q; try { q = new URLSearchParams(root.location.search) } catch (e) { return false }
    q.set('town', id); if (D.find(x => x.id === to).main) q.delete('district'); else q.set('district', to); q.set('from', dist || 'main');
    const src = 'village-town.html?' + q.toString();
    try { if (root.parent && root.parent !== root) { root.parent.postMessage({ source: 'project-a-town', type: 'district', town: id, district: to, src }, '*'); return true } } catch (e) { }
    root.location.replace(src); return true;
  }
  /* EDITOR: in the editor's 🏘 เมือง tab (village-town.html?edit=1&town=<id>) a small picker switches town (each town has its own saves) */
  function picker() {
    let q; try { q = new URLSearchParams(root.location.search) } catch (e) { return }
    if (q.get('edit') !== '1' || !(id || q.get('towns') === '1')) return;
    const SET = root.Settlements, ids = Object.keys((SET && SET.SETTLEMENTS) || {}).filter(t => t !== 'fernvale' && root.TownBuilder?.specFor?.(t, {}));
    const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:99999;background:#fff8e6;border:2px solid #8a5a2b;border-radius:8px;padding:4px 8px;font:13px AgThai,system-ui,sans-serif;color:#3a2410;display:flex;gap:6px;align-items:center';
    const D = id ? districts(id) : null;
    box.innerHTML = '<b>🏘 เมือง</b><select id="townPick">' + ['fernvale', ...ids].map(t => `<option value="${t}"${(id || 'fernvale') === t ? ' selected' : ''}>${(SET.SETTLEMENTS[t] && SET.SETTLEMENTS[t].name) || t}</option>`).join('') + '</select>'
      + (D ? '<select id="districtPick">' + D.map(d => `<option value="${d.id}"${(dist || 'main') === d.id ? ' selected' : ''}>${d.name}</option>`).join('') + '</select>' : '') + '<small>เซฟแยกรายเมือง/ย่าน · เมืองใหม่เริ่มจากผังอัตโนมัติ</small>';
    document.body.appendChild(box);
    box.querySelector('#townPick').onchange = e => { const t = e.target.value; q.delete('town'); q.delete('district'); q.delete('from'); if (t !== 'fernvale') q.set('town', t); q.set('towns', '1'); root.location.search = '?' + q.toString() };
    const dp = box.querySelector('#districtPick'); if (dp) dp.onchange = e => { q.delete('from'); if (e.target.value === 'main') q.delete('district'); else q.set('district', e.target.value); root.location.search = '?' + q.toString() };
  }
  if (root.document) root.document.addEventListener('DOMContentLoaded', () => setTimeout(picker, 400));
  /* DOOR FIXER (runs in the village page, only for ?town): the engine draws every place with its own picture and red frame, whose size the plan does not know. A place whose default door falls
     inside a red frame (or cannot be reached) gets an `entry` = the nearest free spot to its front, found with the page's own walking rules. Places that already have an entry (creator / earlier run) are left alone.
     Returns the number of doors set. */
  function fixDoors(P) {
    let n = 0; const start = P.hero;
    for (const o of P.locations) {
      if (o.id === 'square' || o.entry) continue;
      const d = P.door(o); if (!P.blockedFree(d.u, d.v) && P.findPath(start, d).length) continue;
      const cand = []; for (let a = -40; a <= 40; a++) for (let b = -40; b <= 40; b++) { const q = { u: d.u + a * .5, v: d.v + b * .5 }; if (!P.blockedFree(q.u, q.v)) cand.push([Math.hypot(a, b), q]) }
      cand.sort((x, y) => x[0] - y[0]); const c = P.center(o); let ok = false;
      for (const [, q] of cand.slice(0, 500)) { const k = P.canonical(o, q.u, q.v); o.entry = { du: Math.round((k.u - c.u) * 2) / 2, dv: Math.round((k.v - c.v) * 2) / 2 }; const e = P.door(o); if (!P.blockedFree(e.u, e.v) && P.findPath(start, e).length) { ok = true; n++; break } }   /* judged with the page's own door(o) (it snaps entries to the half cell) */
      if (!ok) delete o.entry;
    }
    return n;
  }
  root.TownMaps = { paintTerrain, id, district: dist, from, on: !!id, keys: KEYS, suffix, get, fromSub, fixDoors, districts, go };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TownMaps;
})(typeof window !== 'undefined' ? window : globalThis);
