/* v98.1492 · 3D DECORATION PROPS in the village editor (step ① of the 3D Fernvale plan, creator 16 Dec 2026).
   A 3D prop is drawn like any decoration picture: one picture per direction (0 / 90 / 180 / 270°), rendered from its model with the village camera
   by tools/render-3d-batch.cjs. What it adds over a plain picture:
     · its red frame (walk block) and blue frame (draw order) come from the MODEL's own boxes (site.json blocks · its ground box when it has none),
       through the piece's size and flip — so build mode (js/build-snap.js: edge snap, never overlapping) and walking use the real shape,
     · R in the editor turns a selected 3D prop to its next direction (another picture of the same model), the frames follow.
   Data: window.PROPS_3D (data/props-3d.js, written by tools/render-3d-batch.cjs) =
     { v: 1, items: [{ id, name, group, glb, foot: {x,y,w,d,h}, site: { blocks, floors }, dirs: { '0': { file, cam }, '90': … } }] }
   Kind id: 'm3d:<id>@<deg>' (only @0 is listed in the picker; the other directions are reached with R).
   API: Prop3D.{ init(ctx), items(), isKind(k), parse(k), geo(k, ov), next(k, step), kindOf(id, deg), size(k) } */
(function (root) {
  'use strict';
  const B3 = () => root.Building3D;
  const list = () => (root.PROPS_3D && Array.isArray(root.PROPS_3D.items) ? root.PROPS_3D.items : []).filter(i => i && i.id && i.dirs);
  const RE = /^m3d:([a-z0-9-]+)@(\d+)$/;
  const isKind = k => RE.test(String(k || ''));
  const kindOf = (id, deg) => 'm3d:' + id + '@' + (((deg | 0) % 360) + 360) % 360;
  function parse(k) {
    const m = RE.exec(String(k || '')); if (!m) return null;
    const item = list().find(i => i.id === m[1]); if (!item) return null;
    const deg = +m[2], dir = item.dirs[deg] || item.dirs[String(deg)];
    return dir && dir.cam ? { item, deg, dir } : null;
  }
  /* the picture's size (village px, scale 1) and its anchor */
  function size(k) { const p = parse(k); if (!p || !B3()) return null; const { w, h } = B3().propPx(p.dir.cam); return { w, h, ax: p.dir.cam.ax, ay: p.dir.cam.ay } }
  /* red / blue frames as cells, for a piece of size s, flipped or not (cached) */
  const geoCache = new Map();
  function geo(k, ov = {}) {
    const p = parse(k); if (!p || !B3()) return null;
    const s = +(ov.s ?? 1) || 1, f = !!ov.f, key = k + '|' + s.toFixed(4) + '|' + f;
    let r = geoCache.get(key);
    if (!r) {
      const { zb, zo } = B3().propFrames(p.item.site, p.item.foot, p.dir.cam, s, f);
      r = { block: zb.length > 0, zb, zo, blockU: 0, blockV: 0, orderU: 0, orderV: 0 };
      if (!zb.length) r.fw = r.fh = 0.01;   /* walk-through (a bush): no red frame */
      if (geoCache.size > 600) geoCache.clear();
      geoCache.set(key, r);
    }
    return { ...ov, ...JSON.parse(JSON.stringify(r)) };
  }
  /* the next direction this model has (step 90 = clockwise as seen on the map) */
  function next(k, step = 90) {
    const p = parse(k); if (!p) return k;
    const have = Object.keys(p.item.dirs).map(Number).filter(Number.isFinite).sort((a, b) => a - b);
    for (let i = 1; i <= 4; i++) { const d = (((p.deg + i * step) % 360) + 360) % 360; if (have.includes(d)) return kindOf(p.item.id, d) }
    return k;
  }
  /* registers one kind per direction in the village editor (same hook as js/village-repo-assets.js) */
  function init(ctx) {
    const { KINDS, kind, getG } = ctx, pics = {};
    const loaded = id => { try { ctx.thumbCache?.delete(id) } catch (e) { } document.dispatchEvent(new CustomEvent('village-kind-ready', { detail: id })); try { if ((typeof EDIT_PAGE !== 'undefined' && EDIT_PAGE) || (typeof editing !== 'undefined' && editing)) terrainDirty = true } catch (e) { } };
    const pic = (src, id) => { let m = pics[src]; if (!m) { m = pics[src] = new Image(); m.onload = () => loaded(id); m.src = src } return m.complete && m.naturalWidth ? m : null };
    for (const item of list()) for (const deg of Object.keys(item.dirs)) {
      const dir = item.dirs[deg]; if (!dir || !dir.file || !dir.cam) continue;
      const id = kindOf(item.id, +deg), { w, h } = B3() ? B3().propPx(dir.cam) : { w: 100, h: 100 };
      kind(id, (item.name || item.id) + (+deg ? ' · ' + deg + '°' : ''), '3D · ' + (item.group || 'ของตกแต่ง'), p => {
        const m = pic(dir.file, id); if (!m) return;
        const g = getG(), rect = [p.x - dir.cam.ax * w, p.y - dir.cam.ay * h, w, h];
        let near = null; try { near = project(hero.u, hero.v) } catch (e) { }
        if (root.TownArt?.draw) root.TownArt.draw(g, m, null, rect, near); else g.drawImage(m, ...rect);
      });
      if (+deg) KINDS[id].hidden = true;   /* the picker shows one tile per model; R turns it */
      KINDS[id].m3d = true;
    }
  }
  root.Prop3D = { init, items: list, isKind, parse, geo, next, kindOf, size };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Prop3D;
})(typeof window !== 'undefined' ? window : globalThis);
