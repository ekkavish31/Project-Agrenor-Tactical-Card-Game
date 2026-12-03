/* v98.563 · FRAMES THAT TRAVEL WITH THE PICTURE (ART FRAMES). The order frame (กรอบฟ้า · who is in front of / behind a piece) and the block frame (กรอบแดง · collision) belong to a PICTURE, not to one spot on one map.
   Three layers — the first that applies wins:
     1. a piece with its OWN frame (o.fo, or old explicit sw/sh/orderU/orderV/zo/cmp fields) keeps exactly that ("แก้เฉพาะชิ้นนี้")
     2. the picture's saved template  ArtFrames.get(artId) (localStorage 'place-art-frames-v1' → ⬆ Push with the maps) — edited in 🔍 แก้ละเอียด → "บันทึกลงภาพนี้ (ทุกแมพ)"
     3. an automatic frame from the picture's width on the ground (a square of c cells is ≈ 90·c px wide, min 0.5)
   A template is stored at scale 1 · not flipped, with the width it was saved at (ref); a piece scales it by its own width × size, and swaps u/v when it is flipped. Masks (zo / zb) are used as drawn.
   API: ArtFrames.{effective(o), isOwn(o), get(art), has(art), saveFrom(o), clear(art), useTemplate(o), materialize(o), FIELDS, all()} */
(function (root) {
  'use strict';
  const KEY = 'place-art-frames-v1', FIELDS = ['sw', 'sh', 'orderU', 'orderV', 'zo', 'zb', 'fw', 'fh', 'block', 'blockU', 'blockV'];
  const OWN_HINT = ['sw', 'sh', 'orderU', 'orderV', 'zo', 'cmp'];
  let store = null, PA = null;
  /* v98.838 · ONE picture = ONE template in every editor: the village map names its decor pictures 'v:decor:<name>', the sub-maps 'decor:<name>' — same picture, so both ids share the same template (a frame / ticks saved in either appear in the other) */
  /* v98.917 · the village's built-in street lamp ('v:lamp') draws assets/village-town/decor/lamp-post.webp — the SAME picture as 'decor:lamp-post' in the sub-maps, so they share one template */
  const ALIAS = { 'v:lamp': 'decor:lamp-post' };
  /* v98.1348 · ONE PICTURE = ONE KEY (creator 2 Dec 2026 · TODO 48.15 TB1): the same picture file has different ids on different maps — village map 'v:pic:<path>' / 'v:repoasset:<path>', sub-maps 'img:<path>' · 'int:<name>' · 'decor:<name>' · 'vt:<file>'.
     Every id is resolved to its FILE, then to the catalogue's id for that file (js/placeable-art.js `sub`), so the 3 ticks + frames are saved and read ONCE per picture (tools/scan-art-aliases.cjs lists the groups). */
  const webp = p => String(p).replace(/\.png$/i, '.webp');
  const srcOf = a => {
    let m = a.match(/^v:(?:pic|repoasset):(.+)$/); if (m) return webp(m[1]);
    if (a.startsWith('img:')) return webp(a.slice(4)); if (a.startsWith('int:')) return 'assets/interior/' + a.slice(4) + '.webp';
    if (a.startsWith('decor:')) return 'assets/village-town/decor/' + a.slice(6) + '.webp'; if (a.startsWith('vt:')) return webp('assets/village-town/' + a.slice(3));
    return null;
  };
  let SUBS = null;
  const subOfSrc = src => { if (!SUBS) { SUBS = {}; for (const i of root.PLACEABLE_ART?.items || []) { SUBS[webp(i.src)] = i.sub; const s2 = i.sub && srcOf(i.sub); if (s2) SUBS[s2] = i.sub } } return SUBS[src] };
  /* norm = the key a FRAME is stored under (the old rule: v:decor:x → decor:x · v:lamp) — frames are NOT shared between the village map and the sub-maps because a template is scaled by the piece's width in px and the two maps draw one cell at different sizes
     (sharing them made a picnic bench's block frame 7 cells wide in a sub-map · caught by tools/e2e-town-walk.cjs).  same = the key of the PICTURE (every id of one file): the 3 review TICKS are shared across maps through it (tickOf). */
  const norm = a => typeof a === 'string' ? (ALIAS[a] || (a.startsWith('v:decor:') ? a.slice(2) : a)) : a;
  const same = a => {
    if (typeof a !== 'string') return a; a = ALIAS[a] || (a.startsWith('v:decor:') ? a.slice(2) : a);
    const src = srcOf(a); if (!src) return a; const sub = subOfSrc(src); return sub || (a.startsWith('v:') ? 'img:' + src : a);
  };
  /* the ticks of a picture from ANY id of it (sub-map or village template) — the first template with ticks wins, sub-map ids before village ones */
  const tickOf = art => { const k = same(art), st = load(); let best = (st[norm(art)] || {}).chk; if (best && Object.keys(best).length) return best; for (const id of Object.keys(st)) if (same(id) === k && st[id].chk && Object.keys(st[id].chk).length && !/^v:/.test(id)) return st[id].chk; for (const id of Object.keys(st)) if (same(id) === k && st[id].chk && Object.keys(st[id].chk).length) return st[id].chk; return {} };
  let migrated = false;
  /* once: review ticks (🟦 🟥 📐) that were ticked piece by piece in the sub-maps (before the ticks travelled with the picture) → the picture's template, when the template has none yet and that piece follows it */
  function migrateTicks() {
    if (migrated) return; migrated = true;
    try {
      const maps = JSON.parse(localStorage.getItem('place-maps-v1') || '{}'); let ch = false;
      for (const m of Object.values(maps || {})) for (const p of (m && m.props) || []) {
        if (!p || !p.chk || !Object.keys(p.chk).length || !p.art) continue;
        const tp = store[norm(p.art)]; if (!tp || tp.chk || isOwn(p)) continue;
        tp.chk = { ...p.chk }; ch = true
      }
      if (ch) localStorage.setItem(KEY, JSON.stringify(store))
    } catch (e) { }
  }
  /* v98.858 · another tab / iframe saved the frames (or js/editor-store.js merged this page's write onto theirs) → read them again, never keep a stale copy */
  try { addEventListener('storage', e => { if (e.key === KEY || e.key === null) store = null }); addEventListener('editorstore:merged', e => { if (e.detail?.key === KEY) store = null }) } catch (e) { }
  const load = () => { if (store) return store; try { store = JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch (e) { store = {} } migrateTicks(); return store };
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(load())) } catch (e) { } try { root.dispatchEvent(new Event('art-frames')) } catch (e) { } };
  const nominal = art => { if (!PA) PA = Object.fromEntries((root.PLACEABLE_ART?.items || []).map(i => [i.sub, i])); return PA[art]?.sw || (String(art).startsWith('vt:') ? 400 : 110) };
  const wRaw = o => (o.width || nominal(o.art)) * (o.s || 1);
  /* v98.727 · a piece with a template: its width in the SAME units the template was saved in. A page can set a hook (setWidthHook) — the sub-map does, because a loose prop WITHOUT a width is drawn 110 wide while the catalogue says e.g. 35 (lamp); the old numbers were saved that way, so an explicit width w must count as w × catalogue ÷ 110, else a lamp placed later (width 55 / 35) got frames 2–3× too big */
  let widthHook = null;
  const wOf = o => { if (widthHook) { try { const h = widthHook(o); if (h > 0) return h } catch (e) { } } return wRaw(o) };
  const swapCells = a => root.PieceGeometry ? root.PieceGeometry.swapCells(a) : a;
  const auto = o => { const w = nominal(o.art), c = Math.max(.5, Math.min(4, Math.round(w / 90 * .8 * 2) / 2)); return { sw: c, sh: c, ref: w, auto: true } };
  const get = art => load()[norm(art)] || null, has = art => !!load()[norm(art)];
  const isOwn = o => !!o.fo || OWN_HINT.some(k => o[k] != null && o[k] !== false && !(Array.isArray(o[k]) && !o[k].length));
  /* template → the numbers of this piece (size scale · flip) */
  function derive(tpl, o) {
    const k = (tpl.auto ? wRaw(o) : wOf(o)) / (tpl.ref || nominal(o.art)), f = !!o.f, out = {};
    const num = (a, b) => { if (tpl[a] != null) out[f ? b : a] = +(tpl[a] * k).toFixed(3) };
    num('sw', 'sh'); num('sh', 'sw'); num('fw', 'fh'); num('fh', 'fw'); num('orderU', 'orderV'); num('orderV', 'orderU'); num('blockU', 'blockV'); num('blockV', 'blockU');
    if (tpl.zo) out.zo = f ? swapCells(tpl.zo) : tpl.zo; if (tpl.zb) out.zb = f ? swapCells(tpl.zb) : tpl.zb; if (tpl.block) out.block = true;
    return out;
  }
  const effective = o => { if (!o || isOwn(o)) return o; const t = get(o.art) || auto(o); return { ...o, ...derive(t, o) } };
  function saveFrom(o) {   // the piece's CURRENT frame (own or inherited) becomes the picture's template
    const e = effective(o), k = Math.round(wOf(o) * 100) / 100, f = !!o.f, t = { ref: k }, un = (a, b) => { if (e[a] != null) t[f ? b : a] = +e[a].toFixed(3) };
    un('sw', 'sh'); un('sh', 'sw'); un('fw', 'fh'); un('fh', 'fw'); un('orderU', 'orderV'); un('orderV', 'orderU'); un('blockU', 'blockV'); un('blockV', 'blockU');
    if (e.zo) t.zo = f ? swapCells(e.zo) : e.zo; if (e.zb) t.zb = f ? swapCells(e.zb) : e.zb; if (e.block) t.block = true;
    for (const x of Object.keys(t)) if (t[x] == null) delete t[x];
    /* v98.832 · the 3 review ticks (กรอบฟ้า · กรอบแดง · สัดส่วน) travel with the picture too: the piece's own ticks become the template's; with none of its own, the template keeps the ticks it already had */
    const own = o.chk && Object.keys(o.chk).length ? o.chk : ((load()[norm(o.art)] || {}).chk || tickOf(o.art)); if (own && Object.keys(own).length) t.chk = { ...own };
    load()[norm(o.art)] = t; persist(); return t;
  }
  /* the ticks a piece shows: its own (a piece that was ticked by hand) · else — when it follows the picture's frame (own = isOwn) — the picture's saved ticks */
  const chkOf = (o, own) => { if (!o) return {}; if (o.chk && Object.keys(o.chk).length) return o.chk; if (own != null ? own : isOwn(o)) return {}; const t = get(o.art); return (t && t.chk && Object.keys(t.chk).length ? t.chk : tickOf(o.art)) || {} };   /* v98.1353 · the ticks follow the PICTURE across maps (tickOf) */
  const clear = art => { delete load()[norm(art)]; persist() };
  const strip = o => { for (const k of [...FIELDS, 'fo']) delete o[k]; return o };
  const useTemplate = o => strip(o);
  const materialize = o => { const e = effective(o); for (const k of FIELDS) if (e[k] != null) o[k] = e[k]; return o };
  root.ArtFrames = { norm, same, tickOf, setWidthHook: fn => { widthHook = fn }, nominal, KEY, FIELDS, get, has, effective, isOwn, chkOf, saveFrom, clear, useTemplate, materialize, strip, auto, all: () => ({ ...load() }), reload: () => { store = null } };
})(typeof window !== 'undefined' ? window : globalThis);
