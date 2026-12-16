/* v82 · Village Build Mode — click a place, then edit everything that belongs to it in one panel:
   building art (image, size, tilt, facing), outer frame (plot size, gate, border per side), sub-assets, entrance.
   Plus per-map characters (size of everyone / each one, swapped image). Map-level tools stay in the top bar.
   Edits are stored in the village layout (TownUX snapshot "assets"), so undo, export/import, reset and push include them.
   Layers (v87): edit[key].z = item layer, buildings[id].z = the building's layer — one integer scale per place (higher draws on top,
   equal → depth) · buildings[id].pz = layer of the whole place against other places (equal → depth).
   Data: edit[key] = {du,dv,s,r,f,z,layer(old px offset),kind,hide} · added[] = {id,owner,du,dv,kind} · buildings[id] = {sx,sy,kx,ky,dx,dy,art}
         frames[id] = {left,right,back,front,gate,sides:{back,left,right,front}} · cast = {all, hero:{s,img,back,flip}, npc:{s}, 'npc:<id>':{…}} */
(function() {
 'use strict';
 const STORE = 'project-a-village-editor-v67',
  UX = window.TownUX,
  copy = x => JSON.parse(JSON.stringify(x)),
  num = (v, a, b, d) => Math.max(a, Math.min(b, Number.isFinite(+v) ? +v : d));
 let courtRect = false, courtDraw = false, courtLayer = false, courtLayerVal = 1, greenDraw = false;   /* v97.46 · greenDraw: paint the green (walk-in-on-purpose) cells */
 let data = {
   edit: {},
   added: [],
   buildings: {},
   frames: {},
   cast: {},
   lib: [],
   starterFrame: {},
   starterKeys: {}
  },
  place = null,
  frame = [],
  drag = null,
  ckPending = false,
  guides = false;
 /* v98.1477 · a picture's 3D model record: { glb, site, cam:{W,H,ppu,fx,fz,ax,ay,yaw} } (paths in assets/) */
 const m3dOk = m => !!m && typeof m === 'object' && [m.glb, m.site].every(p => typeof p === 'string' && /^assets\/[\w\/.-]+$/.test(p)) && !!m.cam && ['W', 'H', 'ppu', 'fx', 'fz', 'ax', 'ay'].every(k => Number.isFinite(m.cam[k])) && m.cam.W > 0 && m.cam.H > 0 && m.cam.ppu > 0;
 const empty = () => ({
  edit: {},
  added: [],
  buildings: {},
  frames: {},
  cast: {},
  lib: [],
  assets: [],
  starterFrame: {},   /* v98.329 · the frame the starter items of each place were laid out from (frozen: editing the blue grid / outer frame later never moves them) */
  starterKeys: {}     /* v98.329 · which starter items each place has (a piece that was never in this list does not pop up by itself) */
 });

 function set(v) {
  data = empty(); fenceCache=null; fenceState=null;
  if (!v || typeof v !== 'object') { window.TownPaint?.load(null); if (window.TownMaps?.on) window.TownMaps.paintTerrain?.(window.TownPaint) }
  if (v && typeof v === 'object') {
   window.TownPaint?.load(v.ground || null);
   if (!v.ground && window.TownMaps?.on) window.TownMaps.paintTerrain?.(window.TownPaint);   /* v98.1380 · builder terrain (water / slope / camp) on a town with no saved ground */
   if (v.edit && typeof v.edit === 'object') data.edit = copy(v.edit);
   if (Array.isArray(v.added)) data.added = copy(v.added).filter(a => a && a.id && a.owner && a.kind);
   if (v.buildings && typeof v.buildings === 'object') data.buildings = copy(v.buildings);
   const rails=data.buildings.inn?.iron3D;
   if(iron && rails!==undefined && rails!==false && !(Array.isArray(rails)&&rails.every(iron.valid)))delete data.buildings.inn.iron3D;
   // Repair legacy values written by the old percentage bug (e.g. 100 instead of 1.00).
   for (const b of Object.values(data.buildings)) if (b && typeof b === 'object') for (const k of ['ix','iy']) if (Number.isFinite(b[k]) && b[k] > 2) b[k] = Math.max(.5, Math.min(2, b[k] / 100));
   // v94: the new villager homes (npc10…npc15) start at the same size as the other village houses until edited
   for (let i = 10; i <= 15; i++) if (!data.buildings['npc' + i]) data.buildings['npc' + i] = { sx: 0.73, sy: 0.73 };
   if (v.frames && typeof v.frames === 'object') data.frames = copy(v.frames);
   if (v.starterFrame && typeof v.starterFrame === 'object') data.starterFrame = copy(v.starterFrame);
   if (v.starterKeys && typeof v.starterKeys === 'object') data.starterKeys = copy(v.starterKeys);
   window.VillageFence?.set(v.fence);
   if (Array.isArray(v.assets)) data.assets = v.assets.filter(a => a && /^[a-z0-9-]{2,40}$/.test(a.id) && typeof a.name === 'string').map(a => ({ id: a.id, name: a.name.slice(0, 40), w: Math.max(30, Math.min(900, +a.w || 120)), ...(a.bld ? { bld: 1 } : {}), ...(typeof a.file === 'string' && /^assets\/[\w\/.-]+$/.test(a.file) ? { file: a.file } : {}), ...(a.ov ? { ov: 1 } : {}), ...(a.fx > 0 && a.fx < 1 && a.fy > 0 && a.fy <= 1 ? { fx: +a.fx, fy: +a.fy } : {}), ...(a.bld && m3dOk(a.m3d) ? { m3d: copy(a.m3d) } : {}) }));   /* v98.1477 · m3d = the 3D model this picture was rendered from (js/building-3d.js) */
   registerAssets();
   purgeOrphans();
   if (Array.isArray(v.lib)) data.lib = copy(v.lib).filter(a => a && a.id && Array.isArray(a.recs));
   if (v.cast && typeof v.cast === 'object') data.cast = copy(v.cast);
   else if (v.chars && typeof v.chars === 'object') // v81 files: plain numbers for hero / npc
    for (const k of ['hero', 'npc'])
     if (+v.chars[k] && +v.chars[k] !== 1) data.cast[k] = {
      s: +v.chars[k]
     }
  }
  if (typeof render === 'function' && panel) render()
 }

 function get() {
  const out = {};
  if (Object.keys(data.edit).length) out.edit = copy(data.edit);
  if (data.added.length) out.added = copy(data.added);
  if (Object.keys(data.buildings).length) out.buildings = copy(data.buildings);
  if (Object.keys(data.frames).length) out.frames = copy(data.frames);
  if (Object.keys(data.starterFrame).length) out.starterFrame = copy(data.starterFrame);
  if (Object.keys(data.starterKeys).length) out.starterKeys = copy(data.starterKeys);
  if (data.lib.length) out.lib = copy(data.lib);
  if (data.assets.length) out.assets = copy(data.assets);
  const fc = window.VillageFence?.get(); if (fc) out.fence = fc;
  const gp = window.TownPaint?.save();
  if (gp) out.ground = gp;
  if (Object.keys(data.cast).length) {
   out.cast = copy(data.cast);
   const h = charScale('hero');
   if (h !== 1) out.chars = {
    hero: +h.toFixed(3)
   } // read by the sub-maps until they get their own character settings
  }
  return Object.keys(out).length ? out : undefined
 }

 /* ---------- what can be placed / swapped in ---------- */
 const { DECOR_W, NAMES, NAME_KIND, LABEL_HINT } = window.VillageAssetTables;   /* v98.293 · js/village-asset-tables.js */
 const KINDS = {};
 /* v98.576 · AssetSize (js/asset-size.js): a decoration remembers how big it is next to the hero; a NEW one starts at that size, changing the size slider stores the new number */
 /* v98.725 · AssetSize now holds ONE formula itself (no setHero here: the Lineup factor must not move the reference) */
 const decorFile = kind => /^decor:/.test(kind || '') ? 'assets/village-town/decor/' + kind.slice(6) + '.png' : '';
 function sizeStart(nid, kind) { const f = decorFile(kind), w = DECOR_W[(kind || '').slice(6)]?.[1], r = f && window.AssetSize?.get(f); if (r && w) ovOf(nid).s = +clampN(r * AssetSize.heroPx('village') / w, .2, 4).toFixed(3) }
 function buildingRec(id) { const b = data.buildings[id] || {}, spec = artSpecs[id], f = BUILDINGS[id]; if (spec && f && window.AssetSize) AssetSize.record(f, spec[0] * 2 * (b.sx ?? 1) * (b.s ?? 1), 'village') }
 function sizeRec(key) { const a = data.added.find(x => x.id === key), ov = data.edit[key] || {}, kind = ov.kind || a?.kind, f = decorFile(kind), w = DECOR_W[(kind || '').slice(6)]?.[1]; if (f && w && window.AssetSize) AssetSize.record(f, w * (ov.s ?? 1), 'village') }
 const kind = (id, label, group, draw) => KINDS[id] = {
  label,
  group,
  draw
 };
 /* v98.293 · DECOR_W now lives in js/village-asset-tables.js */
 for (const [n, [label, w]] of Object.entries(DECOR_W)) kind('decor:' + n, label, 'ของประดับ', p => decor(n, p, w, false));
 /* v91.5 · pictures the user added through "＋ เพิ่มภาพ Asset": saved in the layout (id, name, width) + the PNG under assets/village-town/decor/ */
 const bldName = {}; // names of the buildings added from pictures
 function registerAssets() {
  wkAssets();
  for (let { id, name, w, bld, file, ov, fx, fy } of data.assets) {
   const wm = bld ? wkAssets().find(m => m.id === id) : null; // Workshop picture: recover what v91.45 layouts lost (file path) or got wrong (width ×2, anchor)
   if (wm && !file) file = wm.file;
   if (wm && fx == null && !ov) { w = Math.max(30, Math.round((wm.mapW || 380) / 2)); if (Array.isArray(wm.pivot) && wm.pivot[0] > 0 && wm.pivot[0] < 1 && wm.pivot[1] > 0 && wm.pivot[1] <= 1) { fx = wm.pivot[0]; fy = wm.pivot[1] } }
   if (bld) {
    if (ov && artSpecs[id]) { artSpecs[id][0] = w; if (fx != null) { artSpecs[id][1] = fx; artSpecs[id][2] = fy } } // v91.46: width written by "ส่งกลับต้นฉบับ" (image was baked) // v91.23: a whole building picture added from the "เปลี่ยนภาพ" window
    if (!artSpecs[id]) { artSpecs[id] = [w, fx ?? .3, fy ?? .88]; BUILDINGS[id] = file || ('assets/village-town/buildings/' + id + '.png'); bldName[id] = name }
    if (!images['building_' + id]) { const im = new Image(); im.onload = () => { ((typeof EDIT_PAGE !== 'undefined' && EDIT_PAGE) || (typeof editing !== 'undefined' && editing)) && (terrainDirty = true) }; im.src = BUILDINGS[id];   /* v98.1073 · drawn per frame: no ground repaint while playing */ images['building_' + id] = im }
    continue
   }
   if (!DECOR_W[id]) { DECOR_W[id] = [name, w]; kind('decor:' + id, name, 'ของประดับ (ที่เพิ่มเอง)', p => decor(id, p, DECOR_W[id][1], false)) }
   if (!decorImg[id]) { const im = new Image(); im.onload = () => { decorImg[id] = im; ((typeof EDIT_PAGE !== 'undefined' && EDIT_PAGE) || (typeof editing !== 'undefined' && editing)) && (terrainDirty = true) }; im.src = 'assets/village-town/decor/' + id + '.png' }
  }
 }
 /* v91.23 · building pictures (called by js/asset-request.js with preset 'building'): a known id gets its picture replaced in place, a new id is registered as a choice in "เปลี่ยนภาพ" */
 function buildingReady(id, name, w, img, opt = {}) {
  UX.checkpoint();
  if (!artSpecs[id]) { data.assets.push({ id, name, w, bld: 1 }); registerAssets() }
  images['building_' + id] = img; terrainDirty = true;
  if (opt.place && opt.place !== id) {
   const b = data.buildings[opt.place] || (data.buildings[opt.place] = {});
   b.art = id
  }
  UX.persist();
  render()
 }
 /* called by js/asset-request.js: img = decoded picture; replaces the file in place (known id) or registers a new one */
 function assetReady(id, name, w, img) {
  UX.checkpoint();
  if (!DECOR_W[id]) { data.assets.push({ id, name, w }); registerAssets() }
  decorImg[id] = img; terrainDirty = true;
  UX.persist()
 }
 ['รั้วหิน (ชุดเก่า)', 'รั้วไม้ (ชุดเก่า)', 'พุ่มไม้', 'กระถางต้นไม้', 'ของตั้งหน้าอาคาร', 'โต๊ะ/ถัง', 'ลังไม้', 'ต้นไม้'].forEach((label, i) => kind('prop:' + i, label, 'ของชุดเดิม', p => i === 7 ? propSprite(7, p, 110, 130) : i === 2 ? propSprite(2, {
  x: p.x,
  y: p.y + 6
 }, 78, 72) : i === 3 ? propSprite(3, {
  x: p.x,
  y: p.y + 6
 }, 64, 78) : propSprite(i, p, 92)));
 kind('bush', 'พุ่มไม้เล็ก', 'ต้นไม้/ดอกไม้', p => {
  if (bushSmall.naturalWidth) TownArt.draw(g, bushSmall, null, [p.x - 38, p.y - 70, 76, 75], project(hero.u, hero.v))
 });
 for (const i of [1, 2, 3]) kind('flowers:' + i, ['', 'ดอกไม้ชุด 1', 'ดอกไม้ชุด 2', 'สมุนไพร'][i], 'ต้นไม้/ดอกไม้', p => TownArt.detail(g, i, {
  x: p.x,
  y: p.y + 10
 }, 58));
 kind('lamp', 'โคมไฟถนน', 'ของประดับ', p => lamp(p));
 const GATES = {
   mine: 'เหมือง',
   frost: 'น้ำแข็ง',
   forest: 'ป่า',
   coast: 'ชายฝั่ง',
   ruins: 'ซากโบราณ',
   swamp: 'บึง'
  },
  gateImg = {};
 for (const [a, label] of Object.entries(GATES)) {
  const im = new Image();
  im.onload = () => gateImg[a] = im;
  im.src = 'assets/village-town/decor/gate-' + a + '.png';
  kind('gate:' + a, 'ประตู' + label, 'ประตูผจญภัย', p => {
   const m = gateImg[a];
   if (!m) return;
   const w = 300,
    h = w * m.naturalHeight / m.naturalWidth;
   TownArt.draw(g, m, null, [p.x - w / 2, p.y - h * .9 + 8, w, h], null)
  })
 }

 /* ---------- owners: a place (estate frame, mirrored when it faces SE), the plaza, or an exit gate ---------- */
 function gateName(i) { const n = Village25D.getExits()[i]?.name || ''; return /^ประตู/.test(n) ? n : 'ประตู' + n }
 function ownerName(owner) {
  if (owner.startsWith('exit:')) return gateName(+owner.slice(5));
  return locations.find(o => o.id === owner)?.name || owner
 }

 function baseOf(owner) {
  if (owner.startsWith('exit:')) {
   const e = Village25D.getExits()[+owner.slice(5)];
   return e ? {
    u: e.u,
    v: e.v,
    mirror: false,
    cx: 0,
    front: 1.5
   } : null
  }
  const o = locations.find(x => x.id === owner);
  if (!o) return null;
  const e = estate(o),
   c = center(o);
  if (!e) return {
   u: c.u,
   v: c.v,
   mirror: false,
   cx: 0,
   front: 7.2
  };
  return {
   u: e.u,
   v: e.v,
   mirror: o.facing === 'SE',
   cx: project(c.u, c.v).x,
   front: e.front - 1
  }
 }
 const toScreen = (b, du, dv) => {
  const p = project(b.u + du, b.v + dv);
  return b.mirror ? {
   x: b.cx * 2 - p.x,
   y: p.y
  } : p
 };
 const screenDelta = (b, du, dv) => {
  const x = (du - dv) * 28;
  return {
   x: b?.mirror ? -x : x,
   y: (du + dv) * 14
  }
 };
 const canonDelta = (b, dx, dy) => {
  if (b?.mirror) dx = -dx;
  return {
   du: (dx / 28 + dy / 14) / 2,
   dv: (dy / 14 - dx / 28) / 2
  }
 };

 /* ---------- wrap each drawable with its edit (offset, scale, rotation, flip, swap, layer, hide) ---------- */
 /* v98.692 · PICTURE FRAMES ON THE VILLAGE MAP: the blue / red frame of a piece can belong to its PICTURE (js/art-frames.js, the same store the sub-maps use: localStorage 'place-art-frames-v1','art-lights-v1').
    A piece with its own frame fields (or ov.fo) keeps them ("แก้เฉพาะชิ้นนี้"); a piece without follows the template of its picture (scaled by its size, mirrored when flipped); no template = nothing changes. */
 const FR_FIELDS = ['sw', 'sh', 'orderU', 'orderV', 'zo', 'zb', 'fw', 'fh', 'block', 'blockU', 'blockV', 'cmp'];
 const frOwn = ov => !!ov.fo || FR_FIELDS.some(k => ov[k] != null && ov[k] !== false && !(Array.isArray(ov[k]) && !ov[k].length));
 /* v98.832 · the review ticks (ฟ้า · แดง · สัดส่วน) follow the picture's saved template when the piece has none of its own and follows the template's frame */
 const chkEff = (art, ov) => window.ArtFrames?.chkOf ? window.ArtFrames.chkOf({ ...ov, art }, frOwn(ov)) : (ov.chk || {});
 /* v98.1492 · a 3D prop (js/prop-3d.js) takes its red / blue frames from its model unless the piece has its own */
 const geoOv = (ov, art) => { const P3 = window.Prop3D, k3 = String(art || '').slice(2); if (P3 && P3.isKind(k3) && !frOwn(ov)) return P3.geo(k3, ov) || ov; const AF = window.ArtFrames; if (!AF || !art || !AF.has(art) || frOwn(ov)) return ov; return AF.effective({ ...ov, art, width: 100 }) };
 const artOfSrc = (src, ov, label, key) => 'v:' + (ov.kind || src?.name || label || key);
 /* v98.692 · sway physics: one damped spring per plant (angle a, velocity v) driven by how close the hero's feet are; the target leans AWAY from the hero (up to ~13°) and the spring overshoots a little when the hero has passed */
 const SWAY_RE = /bush|shrub|grass|weed|fern|flower|hedge|reed|clover|herb|พุ่ม|หญ้า|ดอก|แปลง|เฟิร์น|วัชพืช|ต้นกล้า/i, swayState = new Map();
 function swayOf(key, x, y) {
  const t = performance.now(); let st = swayState.get(key); if (!st) swayState.set(key, st = { a: 0, v: 0, t });
  const hp = project(hero.u, hero.v), dx = x - hp.x, dy = (y - hp.y) * 2, d = Math.hypot(dx, dy), R = 64, infl = d < R ? 1 - d / R : 0;
  const dt = Math.min(.05, Math.max(0, (t - st.t) / 1000)); st.t = t;
  const target = (dx >= 0 ? 1 : -1) * Math.pow(infl, 1.15) * .23;
  if (dt > 0) { st.v += ((target - st.a) * 90 - st.v * 7) * dt; st.a += st.v * dt }
  if (Math.abs(st.a) < .0015 && Math.abs(st.v) < .01 && !infl) { st.a = 0; st.v = 0; return null }
  return { sk: -Math.tan(st.a), sy: 1 - Math.abs(st.a) * .12 }
 }
 function entry(key, owner, ax, ay, draw, src, label) {
  const ov = data.edit[key] || {},
   b = baseOf(owner),
   d = screenDelta(b, ov.du || 0, ov.dv || 0),
   E = {
    key,
    owner,
    ax,
    ay,
    x: ax + d.x,
    y: ay + d.y,
    ov,
    label,
    hidden: !!ov.hide,
    base: draw
   };
  E.art = artOfSrc(src, ov, label, key); E.geo = geoOv(ov, E.art);
  if (ov.del) return null; // v91.5: deleted starter item - gone from the list too (⟲ on the place brings it back)
  frame.push(E);
  if (ov.hide) return null;
  const s = ov.s ?? 1,
   r = (ov.r || 0) * Math.PI / 180,
   f = !!ov.f,
   ix = ov.ix ?? 1, iy = ov.iy ?? 1,
   ia = (ix + iy) / 2, ib = (iy - ix) / 2, ic = (iy - ix) / 2, id = (ix + iy) / 2,
   k = ov.kind && KINDS[ov.kind] ? ov.kind : null,
   tkx = Math.tan((ov.skx || 0) * Math.PI / 180), tky = Math.tan((ov.sky || 0) * Math.PI / 180),   /* v98.838 · เอียงเสา / เอียงฐาน (same matrix as the sub-maps: slant × [[1,tan skx],[tan sky,1]]) */
   plain = !d.x && !d.y && s === 1 && !r && !f && ix === 1 && iy === 1 && !ov.skx && !ov.sky && !k && !ov.pm && !ov.artX && !ov.artY;
  /* v98.692 · WALK-THROUGH PLANTS SWAY: a bush / grass / flower / hedge the hero can walk through (no red block frame) leans away from the hero and springs back with a little overshoot (below: swayOf) */
  const swayOn = ov.sway === true || (ov.sway !== false && !ov.block && SWAY_RE.test((label || '') + ' ' + (ov.kind || '')));
  const inner = plain && !swayOn ? draw : gg => {
   g.save();
   g.translate(E.x, E.y);
   if (swayOn) { const q = swayOf(key, E.x, E.y); if (q) g.transform(1, 0, q.sk, q.sy, 0, 0) }
   window.PieceGeometry.apply(g, ov);
   if (r) g.rotate(r);
   g.scale(f ? -s : s, s);
   g.transform(ia, ib, ic, id, 0, 0);
   if (tkx || tky) g.transform(1, tky, tkx, 1, 0, 0);
   g.translate(-ax, -ay);
   if (k) KINDS[k].draw({
    x: ax,
    y: ay
   });
   else draw(gg);
   g.restore()
  };
  if (ov.grp) grpYNow.set(ov.grp, Math.max(grpYNow.get(ov.grp) ?? -1e9, E.y));
  /* v98.146 · the part's footprint on the grid (กรอบพื้น) and its name: depth order against walkers uses the footprint (js/depth-style.js), tall / low decides if it may fade */
  const fc = inv(E.x, E.y);   /* v98.286 · the ORDER footprint (sw/sh) is separate from the walk-block / spacing footprint (fw/fh); unset → same as fw/fh */
  const it = {
   x: E.x,
   y: (ov.grp && grpYPrev.get(ov.grp) != null ? grpYPrev.get(ov.grp) : E.y) + (ov.layer || 0),
   z: ov.z || 0,
   fp: (() => {
    const own = window.PieceGeometry.footprint(E.geo, fc.u, fc.v);
    if (!ov.cmp || !ov.grp) return own;
    /* v98.292 · COMPOSITE: every member of the group shares ONE footprint = the union box of all member boxes (+ the member boxes themselves as .parts, for L / U shapes) */
    let U = grpFpNow.get(ov.grp);
    if (!U) grpFpNow.set(ov.grp, U = { u0: own.u0, u1: own.u1, v0: own.v0, v1: own.v1, parts: [] });
    else { U.u0 = Math.min(U.u0, own.u0); U.u1 = Math.max(U.u1, own.u1); U.v0 = Math.min(U.v0, own.v0); U.v1 = Math.max(U.v1, own.v1) }
    U.parts.push(...(own.parts || [own]));
    return grpFpPrev.get(ov.grp) || U
   })(),
   label: label || '',
   tall: ov.tall,
   place: loc(owner) ? owner : null,
   draw: gg => {
    if (lit(key, owner)) stamp('ring', inner);
    if (place && owner === place.id) stamp('hole', inner);
    inner(gg)
   }
  };
  if (src?.owner) {
   it.owner = src.owner;
   if (src.rel) it.rel = {
    u: src.rel.u + (ov.du || 0),
    v: src.rel.v + (ov.dv || 0)
   }
  }
  return it
 }

 // The old inn pieces remain untouched in saved layouts for WebGL fallback.
 const iron = window.IronFence, legacyIron = new Set((window.VillageDefaultLayout?.assets?.added || [])
   .filter(a=>a.owner==='inn' && /\/iron-fence[24]\.webp$/.test(a.kind)).map(a=>a.id));
 const preset = iron?.hotel();
 let fenceCache=null, fenceState=null;
 const fernInn = () => !window.TownMaps?.on && !!loc('inn');
 const fenceEdges = () => data.buildings.inn?.iron3D ?? preset;
 function fenceParts(){
  const renderer=fernInn() && iron?.renderer(), b=renderer && baseOf('inn');
  if(!b){ fenceCache=null; return null }
  const override=data.buildings.inn?.iron3D;
  // Leave deleted or individually repositioned legacy layouts alone.
  if(override===false || (override==null && (!fenceCache || fenceCache.src!==preset) && !stockFence())){fenceCache=null;return null}
  const edges=fenceEdges(), key=[b.u,b.v,b.mirror,b.cx].join();
  if(fenceCache?.key===key && fenceCache.src===edges)return fenceCache;
  const map=p=>{const s=toScreen(b,...p),q=inv(s.x,s.y);return [q.u,q.v]};
  const net=iron.network(edges.map(([a,d,k])=>[map(a),map(d),k]));
  const parts=[];
  function piece(a,d,k){
   const x=(a[0]+d[0])/2,y=(a[1]+d[1])/2,p=project(x,y);
   const image=renderer.tile(d[0]-a[0],d[1]-a[1],k);
   parts.push({x:p.x,y:p.y,place:'inn',label:'รั้วเหล็ก 3D',tall:false,
    fp:{u0:Math.min(a[0],d[0])-.12,u1:Math.max(a[0],d[0])+.12,v0:Math.min(a[1],d[1])-.12,v1:Math.max(a[1],d[1])+.12},
    draw:gg=>gg.drawImage(image,p.x-80,p.y-108,160,160)})
  }
  for(const [a,d,k] of net.edges)if(k!==2)piece(a,d,k);
  for(const a of net.posts)piece(a,a,0);
  const us=net.posts.map(p=>p[0]),vs=net.posts.map(p=>p[1]);
  const l=Math.min(...us)-.5,r=Math.max(...us)+.5,t=Math.min(...vs)-.5,f=Math.max(...vs)+.5;
  return fenceCache={key,src:edges,parts,blocked:(u,v)=>u>=l&&u<=r&&v>=t&&v<=f&&net.blocked(u,v)}
 }
 function stockFence(){
  if(!legacyIron.size)return false;
  const def=window.VillageDefaultLayout.assets;
  return [...legacyIron].every(id=>{
   const a=data.added.find(q=>q.id===id), e=data.edit[id]||{}, orig=def.edit[id]||{};
   return a && a.owner==='inn' && !e.hide && !e.del && !e.kind &&
    ['du','dv','f','r','s'].every(k=>(e[k]||0)===(orig[k]||0))
  })
 }
 function fenceTool(){return fenceState||(fenceState={mode:'add',from:null,history:[]})}
 function setIron(edges,remember=true){
  const tool=fenceTool();
  if(remember)tool.history.push(data.buildings.inn?.iron3D);
  UX.checkpoint();
  const building=data.buildings.inn ||= {};
  if(edges===undefined)delete building.iron3D;else building.iron3D=edges;
  fenceCache=null;fenceParts();window.resetWalkMemo?.();terrainDirty=true;
  UX.persist();render()
 }
 function ironTab(body){
  const tool=fenceTool(),enabled=!!fenceParts();
  if(!iron?.renderer()){body.textContent='เปิด WebGL เพื่อแก้รั้ว 3D ขณะนี้ใช้รั้วเดิม';return}
  const net=enabled&&iron.network(fenceEdges());
  body.innerHTML='<b class="sec">รั้วเหล็ก · โรงแรม</b>'+
   (enabled?'<p class="sub">'+net.posts.length+' เสา · '+net.edges.length+' ช่วง</p><div class="row">'+
    [['add','ต่อรั้ว'],['remove','ลบช่วง'],['gate','ประตู']].map(([k,n])=>'<button data-iron="'+k+'" class="'+(tool.mode===k?'on':'')+'">'+n+'</button>').join('')+
    '</div><p class="sub">'+(tool.mode==='add'?(tool.from?'เลือกปลายถัดไป · เริ่มที่ '+tool.from.map(n=>n.toFixed(1)).join(', '):'คลิกพื้นจุดเริ่ม แล้วคลิกปลาย ต่อเข้ากับเสาหรือกลางแผงได้') : tool.mode==='gate'?'คลิกฐานรั้วเพื่อสลับ แผง → ประตูปิด → เปิดทาง → แผง':'คลิกฐานช่วงที่จะลบ')+
    '</p><div class="row"><button id="ironEnd">จบแนว</button><button id="ironUndo">ย้อนหนึ่งครั้ง</button></div>':'<p>กำลังใช้รั้วจากภาพเดิม</p>')+
    '<div class="row"><button id="ironDefault">แนวตั้งต้น 3D</button><button id="ironOld">ใช้ภาพเดิม</button></div>';
  body.querySelectorAll('[data-iron]').forEach(btn=>btn.onclick=()=>{tool.mode=btn.dataset.iron;tool.from=null;render()});
  act('#ironEnd',()=>{tool.from=null;render()});
  act('#ironUndo',()=>{if(tool.history.length){tool.from=null;setIron(tool.history.pop(),false)}});
  act('#ironDefault',()=>{tool.from=null;setIron(preset)});
  act('#ironOld',()=>{tool.from=null;setIron(false)})
 }
 function ironClick(e){
  const p=world(e),b=baseOf('inn'),origin=toScreen(b,0,0);
  const off=canonDelta(b,p.x-origin.x,p.y-origin.y),at=[off.du,off.dv];
  const tool=fenceTool(), edges=fenceEdges();tool.hover=null;
  if(!fenceParts())return;
  if(tool.mode==='add'){
   const q=iron.snap(edges,at);
   if(!tool.from){tool.from=q;render();return}
   const next=iron.add(edges,tool.from,q);
   if(next===edges){flashStatus('จุดใกล้กันเกินไป ลองเลือกให้ห่างจากเสาเดิม');return}
   tool.from=q;setIron(next)
  }else{
   const hit=iron.nearest(edges,at);
   if(!hit){flashStatus('เลือกที่ฐานแผงรั้ว');return}
   const next=edges.slice(),[a,d,k]=next[hit.i];
   if(tool.mode==='remove')next.splice(hit.i,1);
   else next[hit.i]=[a,d,((k||0)+1)%3];
   setIron(next)
  }
 }

 function addedItems(gates) {
  const active=!gates && fenceParts();
  const out=active?active.parts.map(m=>({...m})):[];
  for (const a of data.added) {
   if(active && legacyIron.has(a.id) && a.owner==='inn' && /\/iron-fence[24]\.webp$/.test(a.kind))continue;
   if (a.owner.startsWith('exit:') !== gates) continue;
   const b = baseOf(a.owner);
   if (!b || !KINDS[a.kind]) continue;
   const p = toScreen(b, a.du, a.dv),
    it = entry(a.id, a.owner, p.x, p.y, () => KINDS[a.kind].draw(p), { name: a.kind }, KINDS[a.kind].label + ' (เพิ่มเอง)');
   if (it) out.push(it)
  }
  return out
 }
 // v81.4 · names come from what the item really is (estateObjects tags each item); NAME_KIND maps it to a placeable kind
 /* v98.293 · NAMES now lives in js/village-asset-tables.js */
 /* v98.293 · NAME_KIND now lives in js/village-asset-tables.js */
 const nameLabel = n => !n ? null : NAMES[n] || (n.startsWith('decor:') ? DECOR_W[n.slice(6)]?.[0] || n.slice(6) : null);
 const nameKind = n => !n ? null : NAME_KIND[n] || (n.startsWith('decor:') && KINDS[n] ? n : null);
 /* v98.293 · LABEL_HINT now lives in js/village-asset-tables.js */
 const labelOf = fn => {
  const t = String(fn);
  for (const [k, l] of LABEL_HINT)
   if (t.includes(k)) return l;
  const m = t.match(/decor\('([\w-]+)'|dec\('([\w-]+)'/);
  return m ? (DECOR_W[m[1] || m[2]]?.[0] || 'ของประดับ') : 'ของประดับ'
 };
 let grpYPrev = new Map(), grpYNow = new Map(), fixedFence = new Map(), grpFpPrev = new Map(), grpFpNow = new Map();
 let suppressedStarter = [];
 const baseEstate = estateObjects;
 estateObjects = function() {
  frame = [];
  suppressedStarter = [];
  fixedFence = new Map();
  grpYPrev = grpYNow;
  grpYNow = new Map();
  grpFpPrev = grpFpNow;
  grpFpNow = new Map();
  stableDefaults = true;
  let list;
  try { list = baseEstate() } finally { stableDefaults = false }
  const sq = locations.find(o => o.id === 'square'),
   out = [],
   seen = {};
  /* v98.329 · pass 1: the key of every starter item (same rule as pass 2) → a per-place list that is remembered with the layout */
  const gen = {}, pre = {};
  for (const it of list) {
   if (it.fixed) continue;
   if (it.frontageKey) { if (it.owner?.id) (gen[it.owner.id] ||= []).push(it.frontageKey); continue }   /* shop-front pieces (anvil, crates, racks…) found by js/village-frontage.js: remembered too */
   let owner, rel;
   if (it.owner && it.rel) { owner = it.owner.id; rel = it.rel }
   else if (sq && it.x != null) { const w = inv(it.x, it.y), c = center(sq); owner = 'square'; rel = { u: w.u - c.u, v: w.v - c.v } }
   else continue;
   let key = owner + ':' + rel.u.toFixed(1) + ',' + rel.v.toFixed(1);
   pre[key] = (pre[key] || 0) + 1; if (pre[key] > 1) key += '#' + pre[key];
   (gen[owner] ||= []).push(key);
  }
  for (const [owner, keys] of Object.entries(gen)) {
   const rec = data.starterKeys[owner];
   if (!rec) { data.starterKeys[owner] = keys.slice(); continue }
   const hit = rec.filter(k => keys.includes(k)).length;
   if (hit < rec.length * .5) data.starterKeys[owner] = keys.slice();   /* the whole place changed shape (new size / new look): accept the new set instead of hiding everything */
  }
  for (const it of list) {
   let owner, rel;
   if (it.fixed) { // fence pieces: laid out by the fence system, not hand-placed
    if (it.fenceOf) { const fk = it.fenceOf + ':' + it.side, f0 = fixedFence.get(fk); fixedFence.set(fk, { id: it.fenceOf, side: it.side, x: f0?.x ?? it.x, y: f0?.y ?? it.y, n: (f0?.n || 0) + 1 }) }
    out.push(it); continue
   }
   if (it.owner && it.rel) {
    owner = it.owner.id;
    rel = it.rel
   } else if (sq && it.x != null) {
    const w = inv(it.x, it.y),
     c = center(sq);
    owner = 'square';
    rel = {
     u: w.u - c.u,
     v: w.v - c.v
    }
   } else {
    out.push(it);
    continue
   }
   let key = it.frontageKey || owner + ':' + rel.u.toFixed(1) + ',' + rel.v.toFixed(1);
   seen[key] = (seen[key] || 0) + 1;
   if (seen[key] > 1) key += '#' + seen[key];
   if (data.starterKeys[owner] && !data.starterKeys[owner].includes(key) && !data.edit[key]) { suppressedStarter.push(key); continue }   /* v98.329 · a starter piece this place never had before does not pop up by itself */
   const n0 = frame.length, e = entry(key, owner, it.x, it.y, it.draw, it, nameLabel(it.name) || labelOf(it.draw));
   /* v97.07: a deleted item adds no frame entry — naming "the last entry" crashed the whole map when it was the first one (frame empty) and renamed the wrong item otherwise */
   if (frame.length > n0) frame[frame.length - 1].name = it.name || null;
   if (e) out.push(e)
  }
  const all = out.concat(addedItems(false)); rebuildBlocks(); return all
 };
 const TM = window.TownMenu,
  baseGates = TM.gateObjects;
 TM.gateObjects = function() {
  const out = [];
  baseGates().forEach((it, k) => {
   const i = it.i ?? k;   /* v98.20 · the slot number of the gate (only two slots exist now) */
   const e = entry('exit:' + i, 'exit:' + i, it.x, it.y, it.draw, null, gateName(i));
   if (e) out.push(e)
  });
  const all = out.concat(addedItems(true)); rebuildBlocks(); return all
 };


 /* ---------- v82 highlight: hovered / selected things get a thin white ring; while a place is open the rest of the map dims ----------
    Each lit drawable is stamped into an off-screen silhouette during the frame; the overlay turns it into a ring / a hole in the veil. */
 const bufs = {};

 function buf(n) {
  const W = g.canvas.width,
   H = g.canvas.height;
  let b = bufs[n];
  if (!b) b = bufs[n] = {
   cv: document.createElement('canvas'),
   used: false
  };
  if (b.cv.width !== W || b.cv.height !== H) {
   b.cv.width = W;
   b.cv.height = H
  }
  return b
 }

 /* v98.844 · the dark veil + the glowing outline of the place being edited were rebuilt EVERY frame (two full-screen layers + 8 outline blits = ~45 % of a frame inside a place).
    Their inputs only change when the camera moves, a different place / piece is picked or hovered, the data is edited (render()), or a drag is running — so they are built once and
    reused while that signature stays the same (ovDecide); a drag, or any change, rebuilds them exactly as before. */
 let ovHit = null, ovFrameSig = null, ovCache = { sig: null, ok: false, ring: false }, ovVer = 0;
 function ovSigNow(main) {
  if (drag) return null;
  const m = main.getTransform();
  return [m.a, m.b, m.c, m.d, m.e, m.f, main.canvas.width, main.canvas.height, place?.id || '', place?.tab || '', place ? place.keys.join('|') : '', hoverKey || '', UX.getMode(), litOwner() || '', refChar ? 1 : 0, editing ? 1 : 0, testWalk ? 1 : 0, ovVer].join('~')
 }
 function ovDecide(main) { if (ovHit === null) { ovFrameSig = ovSigNow(main); ovHit = ovFrameSig !== null && ovFrameSig === ovCache.sig && ovCache.ok } return ovHit }
 function stamp(n, inner) {
  if ((n === 'ring' || n === 'hole') && ovDecide(g)) { if (n === 'ring') buf('ring').used = ovCache.ring; return }
  const b = buf(n),
   o = b.cv.getContext('2d'),
   main = g;
  if (!b.used) {
   o.setTransform(1, 0, 0, 1, 0, 0);
   o.clearRect(0, 0, b.cv.width, b.cv.height);
   b.used = true
  }
  o.setTransform(main.getTransform());
  g = o;
  try {
   inner(o)
  } catch (e) {} finally {
   g = main
  }
 }
 let refPos = null, refSolid = false; // v91.46: reference character can be dragged (refPos = feet in world px) and shown as a dark silhouette
 let refChar = false; // scale reference: a character standing at the entrance while editing a place
 let hoverKey = null,
  hoverOwner = null;
 const litOwner = () => hoverOwner || (typeof hovered !== 'undefined' ? hovered : null);
 const lit = (key, owner) => editing && !testWalk && (place ? hoverKey === key || inSel(key) : UX.getMode() === 'object' && litOwner() === owner);

 /* ---------- big building art: scale + shear (tilt) + offset around its footprint centre, and a swappable image ---------- */
 const anchorOf = o => {
  const a = center(o);
  return project(a.u, a.v)
 };
 const baseArtRect = artRect,
  baseHouseImage = houseImage,
  isHouse = o => o.id === 'home' || !!o.npc,
  as = (o, id, npc) => Object.assign(Object.create(o), {
   id,
   npc
  });
 artRect = function(o) {
  const a = data.buildings[o.id]?.art;
  return a && a !== o.id && artSpecs[a] ? baseArtRect(as(o, a, o.npc)) : baseArtRect(o)
 };
/* v91.67 · a house can wear a whole building picture (e.g. Workshop 'house-01'): drawn with that picture's own width/anchor */
 const baseHomeRect = homeSpriteRect,
  wkArtOf = o => { const a = data.buildings[o.id]?.art; return a && a !== o.id && a !== 'home' && !/^npc\d+$/.test(a) && artSpecs[a] && images['building_' + a]?.naturalWidth ? a : null };
 homeSpriteRect = function(o) { const a = wkArtOf(o); if (a) { const r = baseArtRect(as(o, a, false)); if (r) return r } return baseHomeRect(o) };
 houseImage = function(o) {
  const a = data.buildings[o.id]?.art;
  if (wkArtOf(o)) return images['building_' + a];
  if (a && a !== o.id && (a === 'home' || /^npc\d+$/.test(a))) return baseHouseImage(as(o, a, a !== 'home'));
  return baseHouseImage(o)
 };
 const baseBuilding = building;

 function drawB(o) {
  const t = data.buildings[o.id];
  if (!t || !(t.sx != null || t.sy != null || t.kx || t.lx || t.ky || t.ix != null || t.iy != null || t.dx || t.dy || t.s != null || t.f || t.sky || t.skx || t.artX || t.artY || t.pm)) {
   baseBuilding(o);
   return
  }
  const p = anchorOf(o);
  g.save();
  g.translate(p.x + (t.dx || 0), p.y + (t.dy || 0));
  /* v98.841 · the 🔍 detail window's fields for a PLACE, same as for a prop: art move (artX/artY) · 📐 base fit (pm) · size s · flip f · base tilt sky / pole tilt skx */
  if (t.artX || t.artY || t.pm) window.PieceGeometry.apply(g, t);
  { const s = t.s ?? 1; if (s !== 1 || t.f) g.scale(t.f ? -s : s, s) }
  if (t.skx || t.sky) g.transform(1, Math.tan((t.sky || 0) * Math.PI / 180), Math.tan((t.skx || 0) * Math.PI / 180), 1, 0, 0);
  // Optional user-defined width/height axes. Keep legacy transform when no custom axes exist.
  if (Number.isFinite(t.wx) && Number.isFinite(t.wy) && Number.isFinite(t.hx) && Number.isFinite(t.hy)) {
   const wl=Math.hypot(t.wx,t.wy)||1, hl=Math.hypot(t.hx,t.hy)||1,
    ux=t.wx/wl, uy=t.wy/wl, vx=t.hx/hl, vy=t.hy/hl;
   g.transform((t.sx??1)*ux,(t.sx??1)*uy,(t.sy??1)*vx,(t.sy??1)*vy,0,0);
  } else {
   // Upright-preserving affine transform: x'=sx*x; y'=k*x+sy*y.
   g.transform(t.sx ?? 1, t.kx || 0, t.lx || 0, t.sy ?? 1, 0, 0);
  }
  g.translate(-p.x, -p.y);
  baseBuilding(o);
  g.restore()
 }
 building = function(o) {
  drawB(o);
  if (!editing) return;
  if (lit('bld:' + o.id, o.id) || place?.id === o.id && place.tab === 'building') stamp('ring', () => drawB(o));
  if (place?.id === o.id) stamp('hole', () => drawB(o))
 };

 function transformRect(o, r) {
  const t = data.buildings[o.id];
  if (!t) return r;
  const p = anchorOf(o),
   sx = t.sx ?? 1,
   sy = t.sy ?? 1,
   x0 = p.x + (t.dx || 0) + (r.x - p.x) * sx,
   x1 = p.x + (t.dx || 0) + (r.x + r.w - p.x) * sx,
   y0 = p.y + (t.dy || 0) + (r.y - p.y) * sy;
  return {
   ...r,
   x: Math.min(x0, x1),
   y: y0,
   w: Math.abs(x1 - x0),
   h: r.h * sy
  }
 }

 /* ---------- outer frame of a place: plot size, gate width and the border of each side (stored in data.frames) ---------- */
 const baseEstateFn = estate;
 /* v90: the old "outer frame" and the blue footprint are ONE area. The footprint default is the old outer frame (rounded out to half cells);
    edit it in the building tab. The border / gate settings stay in data.frames. */
 const up2 = v => Math.ceil(v * 2 - 1e-9) / 2;
 let stableDefaults = false;
 estate = function(o) {
  const e = baseEstateFn(o), f = e && data.frames[o.id], FP = window.VillageFootprint;
  if (!e) return e;
  for (const k of ['left', 'right', 'back', 'front', 'gate'])
   if (f && Number.isFinite(f[k])) e[k] = f[k];
  if (!FP) return e;
  o.fpAuto = { u0: Math.min(FP.MAX, Math.max(.5, up2(-e.left))), u1: Math.min(FP.MAX, Math.max(.5, up2(e.right))), v0: Math.min(FP.MAX, Math.max(.5, up2(-e.back))), v1: Math.min(FP.MAX, Math.max(.5, up2(e.front))) };
  /* v98.329 · …and from a FROZEN copy of that automatic frame: editing the outer frame / blue grid later (or opening the layout on another computer that has other numbers) no longer moves the starter items, so their saved moves / deletions keep matching */
  const sf = data.starterFrame || (data.starterFrame = {});
  if (!sf[o.id]) sf[o.id] = { ...o.fpAuto };
  const fp = stableDefaults ? sf[o.id] : FP.fpOf(o); // v91.46: starter items are laid out from the AUTOMATIC frame so moving the blue footprint never moves/loses them
  e.left = -fp.u0; e.right = fp.u1; e.back = -fp.v0; e.front = fp.v1;
  return e
 };
 /* v98.16 · the walk cache was built from the old frame before this patch: rebuild it, or the hero is walled in at the default frame edge */
 try { if (typeof cacheSolids === 'function') { cacheSolids(); terrainDirty = true } } catch (_) {}
 const loc = id => locations.find(o => o.id === id);
 const hasFrame = o => !!o && !!baseEstateFn(o);
 const mirrorX = (o, p) => o.facing === 'SE' ? {
  x: anchorOf(o).x * 2 - p.x,
  y: p.y
 } : p;
 const plotScreen = (o, a, b) => {
  const e = estate(o);
  return mirrorX(o, project(e.u + a, e.v + b))
 };

 /* ---------- characters on this map: size of everyone, of each character, and a swappable image ----------
    data.cast = {all, hero:{s,img,back,flip}, npc:{s}, 'npc:<id>':{s,img,back,flip}} */
 const CAST_ART = (() => {
  const M = window.ASSET_MANIFEST?.assets || [],
   files = new Set(M.map(a => a.file)),
   out = [],
   backOf = f => {
    const b = f.replace(/\.(\w+)$/, '-back.$1');
    return files.has(b) ? b : null
   };
  for (const a of M) {
   if (!a.file) continue;
   if (a.category === 'allies' && /^ally-[a-z]+$/.test(a.id)) out.push({
    id: a.file,
    label: a.name || a.id.slice(5),
    group: 'พวกพ้อง'
   });
   else if (a.category === 'characters' && !/faces/.test(a.id)) out.push({
    id: a.file,
    label: a.name || a.id.slice(5),
    group: 'ตัวละคร'
   });
   else if (a.category === 'enemies' && /^enemy-[a-z-]+$/.test(a.id) && !/-back$/.test(a.id)) out.push({
    id: a.file,
    back: backOf(a.file),
    label: a.name || a.id.slice(6),
    group: 'สัตว์ / ศัตรู'
   })
  }
  return out
 })();
 const imgCache = {},
  trimCache = new WeakMap();
 const img = src => {
  let m = imgCache[src];
  if (!m) {
   m = imgCache[src] = new Image();
   m.src = src
  }
  return m
 };

 function trim(m) { // opaque bounds as fractions of the image, measured once
  let t = trimCache.get(m);
  if (t) return t;
  t = {
   x0: 0,
   y0: 0,
   x1: 1,
   y1: 1
  };
  try {
   const S = 128,
    c = document.createElement('canvas');
   c.width = c.height = S;
   const q = c.getContext('2d');
   q.drawImage(m, 0, 0, S, S);
   const d = q.getImageData(0, 0, S, S).data;
   let x0 = S,
    y0 = S,
    x1 = -1,
    y1 = -1;
   for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++)
     if (d[(y * S + x) * 4 + 3] > 24) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y
     } if (x1 >= 0) t = {
    x0: x0 / S,
    y0: y0 / S,
    x1: (x1 + 1) / S,
    y1: (y1 + 1) / S
   }
  } catch (e) {}
  trimCache.set(m, t);
  return t
 }
 const castOf = k => {
  const c = data.cast[k];
  return c && typeof c === 'object' ? c : null
 };

 function charScale(k) {
  /* v98.139 · ONE multiplier for the whole cast of this map (js/map-scale.js); how big characters are compared with each other = ⚖ Scale Lineup. The old per-NPC / "NPC ทุกตัว" / hero sizes are no longer used. */
  const all = window.MapScale ? MapScale.get('village') : (+data.cast.all || 1);
  const adj = id => window.CharScaleAdjust?.factor('village', id) || 1;   /* v98.65 · ⚖ scale-lineup adjustments */
  if (k === 'hero') return all * adj('hero');
  if (k.startsWith('npc:')) return all * adj(k);
  if (k === 'npc') return all;
  return all
 }
 // draws the swapped image (feet on p, visible height ≈ h); returns false when the character keeps its own art
 function drawChar(k, gg, p, face, h) {
  const c = castOf(k);
  if (!c?.img) return false;
  const north = /^N/.test(face || ''),
   src = north && c.back ? c.back : c.img,
   m = img(src);
  if (!m.complete || !m.naturalWidth) return true;
  const t = trim(m),
   vis = (t.y1 - t.y0) * m.naturalHeight,
   sc = (k === 'hero' ? h * .78 : h) / Math.max(1, vis),
   w = m.naturalWidth * sc,
   H = m.naturalHeight * sc,
   flip = (/W$/.test(face || '') || face === 'S') !== !!c.flip;
  gg.save();
  gg.translate(p.x, p.y);
  if (flip) gg.scale(-1, 1);
  gg.drawImage(m, -w * (t.x0 + t.x1) / 2, -H * t.y1, w, H);
  gg.restore();
  return true
 }


 /* ---------- v82 · place mode ----------
    Map level: hover a place = white ring around the whole plot · click it (building, decoration or gate) = open the place.
    Inside a place everything belongs to it: building art, outer frame, sub-assets, entrance. The rest of the map dims and is locked.
    Every change shows at once (Ctrl+Z works); ✓ เสร็จ (Enter) keeps the place, ยกเลิก (Esc) puts the whole place back. */
 const inSel = k => !!place && place.keys.includes(k);

 function ovOf(key) {
  return data.edit[key] || (data.edit[key] = {})
 }

 function clean(key) {
  const o = data.edit[key];
  if (!o) return;
  for (const k of Object.keys(o))
   if (o[k] == null || o[k] === 0 && k !== 's' || k === 's' && o[k] === 1 || o[k] === false || o[k] === '') delete o[k];
  if (!Object.keys(o).length) delete data.edit[key]
 }

 function pickIn(p, owner, R = 22) {
  R /= scale * zoom;
  let best = null,
   bd = R;
  for (const e of frame) {
   if (owner && e.owner !== owner) continue;
   const d = Math.hypot(hx(e) - p.x, hy(e) - p.y);
   if (d < bd) {
    bd = d;
    best = e
   }
  }
  return best
 }

 function flashStatus(t) {
  const st = document.getElementById('status');
  if (st) st.textContent = t
 }

 function shake(msg) {
  panel.classList.remove('ae-shake');
  void panel.offsetWidth;
  panel.classList.add('ae-shake');
  flashStatus(msg || 'กำลังแก้ ' + ownerName(place.id) + ' · กด ✓ เสร็จ ก่อนไปแก้ที่อื่น')
 }

 function focusOn(x, y) {
  pan = {
   x: -(x - WORLD_W / 2) * scale * zoom,
   y: -(y - WORLD_H / 2) * scale * zoom
  }
 }

 function placeBounds(id) {
  let x0 = 1e9,
   y0 = 1e9,
   x1 = -1e9,
   y1 = -1e9;
  const add = (x, y) => {
   x0 = Math.min(x0, x);
   y0 = Math.min(y0, y);
   x1 = Math.max(x1, x);
   y1 = Math.max(y1, y)
  };
  const o = loc(id);
  if (o) {
   const r = UX.art(o);
   if (r) {
    add(r.x, r.y);
    add(r.x + r.w, r.y + r.h)
   }
   if (hasFrame(o)) {
    const e = estate(o);
    for (const [a, b] of [
      [e.left, e.back],
      [e.right, e.back],
      [e.right, e.front],
      [e.left, e.front]
     ]) {
     const p = plotScreen(o, a, b);
     add(p.x, p.y)
    }
   }
  }
  for (const e of frame)
   if (e.owner === id) add(e.x, e.y);
  if (x0 > x1) {
   const b = baseOf(id),
    p = b ? project(b.u, b.v) : {
     x: WORLD_W / 2,
     y: WORLD_H / 2
    };
   add(p.x - 150, p.y - 200);
   add(p.x + 150, p.y + 60)
  }
  return {
   x0,
   y0,
   x1,
   y1
  }
 }

 function focusPlace(id) {
  const b = placeBounds(id),
   side = Math.min(360, W * .4);
  zoom = Math.max(.5, Math.min(3, Math.min((W - side - 80) / ((b.x1 - b.x0) * scale), (H - 140) / ((b.y1 - b.y0) * scale))));
  focusOn((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2);
  pan.x -= side / 2;
  pan.y += 20
 }
 const snapOf = () => JSON.stringify(UX.snapshot());

 function enter(owner, key) {
  if(!place)fenceState=null;
  if (!editing || testWalk) return;
  if (place) {
   if (place.id === owner) {
    if (key) selectItem(key);
    return
   }
   shake();
   return
  }
  const o = loc(owner);
  if (!o && !owner.startsWith('exit:')) return;
  UX.setMode('place');
  place = {
   id: owner,
   tab: key || !o ? 'items' : 'building',
   keys: key ? [key] : [],
   before: snapOf(),
   mark: UX.undoMark()
  };
  if (o) selected = o.id;
  hoverOwner = null;
  focusPlace(owner);
  render();
  flashStatus('กำลังแก้ ' + ownerName(owner) + ' · ✓ เสร็จ (Enter) หรือ ยกเลิก (Esc)')
 }

 function leave(ok = true) {
  if (!place) return;
  const s = place; refChar = false; refPos = null; courtLayer = false; cv.style.cursor = '';
  place = null;
  drag = null;
  courtDraw = false; courtRect = false; greenDraw = false;
  if (!ok) {
   UX.apply(JSON.parse(s.before));
   UX.undoTrim(s.mark);
   flashStatus('ยกเลิกแล้ว · ' + ownerName(s.id) + ' กลับเป็นเหมือนก่อนเปิด')
  } else {
   for (const k of Object.keys(data.edit)) clean(k);
   UX.persist();
   if (snapOf() === s.before) UX.undoTrim(s.mark);
   flashStatus('บันทึก ' + ownerName(s.id) + ' แล้ว · กด ⬆ push เมื่อพร้อม')
  }
  hoverKey = hoverOwner = null;
  UX.setMode('object');
  render()
 }

 /* items can be joined in a group (ov.grp): picking one picks them all; double-click picks just that part */
 function grpKeys(key) {
  const g = data.edit[key]?.grp;
  if (!g) return [key];
  const ks = frame.filter(e => data.edit[e.key]?.grp === g).map(e => e.key);
  return ks.includes(key) ? ks : [key]
 }
 let lastPick = { key: null, t: 0 };
 function selectItem(key, toggle, single) {
  if (!place) return;
  const ks = single ? [key] : grpKeys(key);
  if (toggle) {
   const has = place.keys.includes(key);
   for (const k of ks) {
    const i = place.keys.indexOf(k);
    if (has && i >= 0) place.keys.splice(i, 1);
    else if (!has && i < 0) place.keys.push(k)
   }
  } else place.keys = [...ks];
  place.tab = 'items';
  render()
 }

 function resetPlace() {
  if (!place || !window.confirm('คืนค่าทั้งหมดของ ' + ownerName(place.id) + ' (อาคาร กรอบ ของย่อย ทางเข้า ป้าย)?')) return;
  UX.checkpoint();
  fenceCache=null;fenceState=null;
  const id = place.id,
   mine = k => k === id || k.startsWith(id + ':') || data.added.some(a => a.id === k && a.owner === id);
  for (const k of Object.keys(data.edit))
   if (mine(k)) delete data.edit[k];
  data.added = data.added.filter(a => a.owner !== id);
  delete data.buildings[id];
  delete data.frames[id];
  const o = loc(id);
  if (o) {
   delete o.entry;
   delete o.label
  }
  place.keys = [];
  UX.refresh();
  UX.persist();
  render()
 }


 // v91.23 · data left behind by a place that no longer exists (deleted custom place) can never be reached again → drop it
 function purgeOrphans() {
  const alive = id => id.startsWith('exit:') || locations.some(o => o.id === id);
  if (!Array.isArray(locations) || !locations.length) return;
  data.added = data.added.filter(a => alive(a.owner));
  const addedIds = new Set(data.added.map(a => a.id));
  for (const k of Object.keys(data.edit)) { if (addedIds.has(k)) continue; const own = k.split(':')[0]; if (!alive(own) && !/^add:/.test(k)) delete data.edit[k] }
  for (const k of Object.keys(data.buildings)) if (!alive(k)) delete data.buildings[k];
  for (const k of Object.keys(data.frames)) if (!alive(k)) delete data.frames[k];
  const fc = window.VillageFence?.get();
  if (fc?.places) { let ch = false; for (const k of Object.keys(fc.places)) if (!alive(k)) { delete fc.places[k]; ch = true } if (ch) window.VillageFence.set(fc) }
 }

 /* v91.23 · "🧺 ของทั้งแผนที่": every item on the big map in one list whoever owns it — plaza items that belong to no building, fence runs, hidden ones — with locate / delete / restore */
 const SIDE_TH = { back: 'ด้านหลัง', left: 'ด้านซ้าย', right: 'ด้านขวา', front: 'ด้านหน้า' };
 let worldDlg = null, worldTab = 'all', worldQ = '';
 function worldRows() {
  const rows = [];
  for (const E of frame) rows.push({ t: 'item', key: E.key, owner: E.owner, label: E.label || 'ของประดับ', hidden: E.hidden, x: E.x, y: E.y });
  for (const f of fixedFence.values()) rows.push({ t: 'fence', id: f.id, side: f.side, n: f.n, owner: f.id, label: 'รั้ว/ขอบ ' + SIDE_TH[f.side] + ' (' + f.n + ' ชิ้น)', x: f.x, y: f.y });
  for (const [k, v] of Object.entries(data.edit)) if (v.del) rows.push({ t: 'deleted', key: k, owner: k.split(':')[0], label: 'ที่ลบไว้ · ' + k });
  return rows
 }
 const isFree = r => r.owner === 'square' || (!r.owner.startsWith('exit:') && !loc(r.owner));
 function focusAt(x, y) { pan = { x: -(x - WORLD_W / 2) * scale * zoom, y: -(y - WORLD_H / 2) * scale * zoom } }
 function drawWorld() {
  const rows = worldRows(), owners = [...new Set(rows.map(r => r.owner))];
  const shown = rows.filter(r => (worldTab === 'all' || (worldTab === 'free' ? isFree(r) && r.t !== 'deleted' : worldTab === 'fence' ? r.t === 'fence' : worldTab === 'hidden' ? r.hidden || r.t === 'deleted' : r.owner === worldTab)) && (!worldQ || (r.label + ownerName(r.owner)).toLowerCase().includes(worldQ.toLowerCase())));
  const show = shown.slice(0, 300);
  worldDlg.innerHTML = `<div class="wh"><b>🧺 ของทั้งแผนที่ (${rows.length})</b><input type="search" id="wQ" placeholder="ค้นหา…" value="${worldQ.replace(/"/g, '&quot;')}"><select id="wT"><option value="all">ทั้งหมด</option><option value="free">ไม่ผูกอาคาร (ลานกลาง/ตกค้าง)</option><option value="fence">รั้ว/ขอบ</option><option value="hidden">ซ่อน/ลบไว้</option>${owners.map(o => `<option value="${o}">${ownerName(o)}</option>`).join('')}</select><button id="wX">ปิด</button></div>
<div class="wl">${show.map((r, i) => `<div class="wr"><span>${r.label}<br><small>${ownerName(r.owner)}${r.hidden ? ' · ซ่อนอยู่' : ''}</small></span>${r.x != null ? `<button data-f="${i}" title="เลื่อนกล้องไปที่ชิ้นนี้">📍</button>` : ''}${r.t === 'item' ? (r.hidden ? `<button data-s="${i}">แสดง</button>` : '') + `<button data-d="${i}">🗑 ลบ</button>` : r.t === 'fence' ? `<button data-c="${i}">ปิดรั้วด้านนี้</button>` : `<button data-r="${i}">⟲ เอาคืน</button>`}</div>`).join('') || '<p style="padding:12px">ไม่มีรายการ</p>'}${shown.length > 300 ? `<p class="sub">แสดง 300 จาก ${shown.length} · กรองให้แคบลง</p>` : ''}</div>
<div class="wf">ลบแล้วกด ย้อนกลับ ได้ · ของที่ลบจะอยู่ในแท็บ "ซ่อน/ลบไว้" เอาคืนได้ · ปิดรั้วแล้วเปิดคืนได้ที่แผงรั้วของสถานที่นั้น${shown.length && shown.length <= 200 && worldTab !== 'all' && worldTab !== 'hidden' ? ` · <button id="wAll">ลบทั้งหมดที่แสดง (${shown.filter(r => r.t === 'item').length})</button>` : ''}</div>`;
  const q = s => worldDlg.querySelector(s);
  q('#wT').value = worldTab; if (q('#wT').value !== worldTab) worldTab = 'all';
  q('#wQ').oninput = e => { worldQ = e.target.value; const c = e.target.selectionStart; drawWorld(); const n = worldDlg.querySelector('#wQ'); n.focus(); n.setSelectionRange(c, c) };
  q('#wT').onchange = e => { worldTab = e.target.value; drawWorld() };
  q('#wX').onclick = () => worldDlg.close();
  const later = () => { setTimeout(drawWorld, 150); setTimeout(() => { if (worldDlg.open) drawWorld() }, 900) }; // the lists refill from the next frames
  worldDlg.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { const r = show[+b.dataset.f]; focusAt(r.x, r.y); flashStatus('เลื่อนกล้องไปที่ ' + r.label) });
  worldDlg.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { delItem(show[+b.dataset.d].key); UX.persist(); later() });
  worldDlg.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const k = show[+b.dataset.s].key; UX.checkpoint(); const o = ovOf(k); delete o.hide; clean(k); UX.persist(); later() });
  worldDlg.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const k = show[+b.dataset.r].key; UX.checkpoint(); delete ovOf(k).del; clean(k); UX.persist(); later() });
  worldDlg.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
   const r = show[+b.dataset.c], FN = window.VillageFence, c = FN.get() || { pieces: {}, places: {} }, o = loc(r.id);
   UX.checkpoint();
   const pl = c.places[r.id] || (c.places[r.id] = {});
   pl.sides = { ...FN.sidesOf(r.id, o ? borderProfile(o) : 'none'), ...(pl.sides || {}), [r.side]: 'none' };
   FN.set(c); terrainDirty = true; UX.persist(); later()
  });
  const all = q('#wAll');
  if (all) all.onclick = () => { const its = shown.filter(r => r.t === 'item'); if (!window.confirm('ลบ ' + its.length + ' ชิ้นที่แสดงอยู่?')) return; UX.checkpoint(); for (const r of its) delItem(r.key, true); UX.persist(); later() }
 }
 function delItem(key, noCp) {
  if (!noCp) UX.checkpoint();
  const a = data.added.find(x => x.id === key);
  if (a) { data.added = data.added.filter(x => x !== a); delete data.edit[key] }
  else { const o2 = ovOf(key); o2.del = true; delete o2.hide }
 }
 function openWorld() {
  if (!worldDlg) {
   worldDlg = document.createElement('dialog'); worldDlg.id = 'aeWorld';
   const st = document.createElement('style');
   st.textContent = '#aeWorld{position:fixed;left:auto;right:14px;top:84px;margin:0;width:min(520px,94vw);max-height:84vh;padding:0;background:#172a23f5;color:#eef2dc;border:1px solid #6f8b5b;border-radius:12px;z-index:40}#aeWorld[open]{display:flex;flex-direction:column}#aeWorld .wh{display:flex;gap:6px;align-items:center;padding:9px 10px;border-bottom:1px solid #4d6656;flex-wrap:wrap}#aeWorld .wh b{flex:1;font-size:14px;min-width:150px}#aeWorld select,#aeWorld input[type=search]{background:#0f1d18;color:#eef2dc;border:1px solid #4d6656;border-radius:7px;padding:5px 7px;font:inherit;max-width:190px}#aeWorld .wl{overflow:auto;flex:1;padding:4px 10px}#aeWorld .wr{display:flex;gap:5px;align-items:center;padding:5px 2px;border-bottom:1px solid #2f4a3c;font-size:12.5px}#aeWorld .wr span{flex:1}#aeWorld .wr small{color:#9fb19a}#aeWorld button{background:#2c4a3c;color:#eef2dc;border:1px solid #6f8b5b;border-radius:7px;padding:4px 8px;cursor:pointer;font:inherit}#aeWorld .wf{padding:8px 12px;color:#c9d2b8;font-size:11.5px;border-top:1px solid #4d6656;line-height:1.6}';
   document.head.append(st); document.body.append(worldDlg)
  }
  drawWorld();
  if (!worldDlg.open) worldDlg.show()
 }
 // v91.21: a place was deleted (TownUX.removePlace) → close its editor and drop every edit/added item/frame that belonged to it
 function dropPlace(id) {
  if(id==='inn')fenceCache=null;
  if (place?.id === id) {
   place = null; drag = null; refChar = false; refPos = null; courtLayer = false; courtDraw = false; courtRect = false; greenDraw = false; cv.style.cursor = '';
   hoverKey = hoverOwner = null;
   UX.setMode('object')
  }
  const mine = k => k === id || k.startsWith(id + ':') || data.added.some(a => a.id === k && a.owner === id);
  for (const k of Object.keys(data.edit))
   if (mine(k)) delete data.edit[k];
  data.added = data.added.filter(a => a.owner !== id);
  delete data.buildings[id];
  delete data.frames[id];
  const fc = window.VillageFence?.get();
  if (fc?.places?.[id]) { delete fc.places[id]; window.VillageFence.set(fc) }
  render()
 }

 function moveKeys(keys, orig, dx, dy) {
  for (const k of keys) {
   const E = frame.find(e => e.key === k);
   if (!E) continue;
   const c = canonDelta(baseOf(E.owner), dx, dy),
    ov = ovOf(k),
    o = orig[k] || {
     du: 0,
     dv: 0
    };
   const b = baseOf(E.owner), q = gridSnapItem(E, b, o.du + c.du, o.dv + c.dv, keys.length === 1);
   ov.du = q.du;
   ov.dv = q.dv
  }
 }
 /* grid: snap an item's final position (owner-local du,dv) onto the village lattice. Screen/world px are mirror-agnostic.
    Small items also keep their footprint (default half a cell square, ov.fw/ov.fh) off their neighbours' footprints:
    a blocked drop slides to the closest free spot, flush against the neighbour. Stack mode (V) or a multi-selection skips that. */
 const modeNow = () => window.TownUX?.gridMode?.() || window.VillageGrid.DEFAULT_MODE;
 const stackOn = () => !!window.TownUX?.stackOn?.();
 let bldDetail = false;
 const secOpen = new Map();   /* v98.287 · which panel sections are open (kept while you select other pieces) */
 const itemSize = k => ({ w: data.edit[k]?.fw ?? .5, h: data.edit[k]?.fh ?? .5 });
 /* v97.47 · a first guess of the blocking frame (cells) from the item's name; adjusted with กว้าง/ลึก ± */
 function guessBlock(label) { const t = String(label || ''); return /ต้นไม้|ต้นโอ๊ก|ต้นสน|tree|oak|pine/i.test(t) ? [1, 1] : /เกวียน|รถ|cart|wagon/i.test(t) ? [1.5, 1] : /บ่อ|well|น้ำพุ|รูปปั้น|statue/i.test(t) ? [1.5, 1.5] : /โคม|lamp|ถัง|barrel|ลัง|crate|ป้าย|sign/i.test(t) ? [.5, .5] : /หิน|rock/i.test(t) ? [1, 1] : [1, 1] }
 let blockList = [];
 function rebuildBlocks() { blockList = frame.filter(e => (e.geo || e.ov)?.block && !e.hidden).map(e => { const c = inv(e.x, e.y); return window.PieceGeometry.footprint(e.geo || e.ov, c.u, c.v, true) });
  /* v98.835 · a PLACE with a red frame (data.buildings[id].block) is walled by that frame — nothing else: the old plot footprint wall + yellow entrance cells + green cells no longer apply to it (village-town.html skips it via hasRed) */
  for (const o of locations) { const t = data.buildings[o.id]; if (!t || !t.block) continue; try { const c = center(o), fp = window.PieceGeometry.footprint({ zb: t.zb, blockU: t.blockU, blockV: t.blockV, fw: t.fw, fh: t.fh }, c.u, c.v, true); fp.own = o.id; blockList.push(fp) } catch (e) { } } try { window.resetWalkMemo?.() } catch (e) { } exactSoon() }
 const blockBoxes = () => blockList.flatMap(r => r.parts || [r]);   /* v98.499 · free-form red zones are lists of boxes */
 /* v98.1492 · EXACT COLLISION of 3D buildings (README of hotel-v5 step 4 · Building3D.blocker = the skill's collision.js rule): a building whose picture
    was rendered from a model walls the walkers by the model's own boxes (walls, posts, rails, barrels — the stairs and porch floors stay walkable)
    instead of its half-cell red frame, when data.buildings[id].c3d = true (🧊 section checkbox). The red frame stays for the editor (snapping, drawing).
    OFF by default: on 16 Dec the inn's picture, its saved red frame and the model mapping did not agree (~2 cells) — re-make the red frame from the model (🟥) first, then turn it on. */
 const exact = new Map();   /* place id → { sig, b: Building3D.blocker } */
 let exactT = 0, exactTries = 0;
 function exactSoon() { if (!window.Building3D || exactT) return; exactT = setTimeout(() => { exactT = 0; refreshExact().catch(() => { }) }, 250) }
 async function refreshExact() {
  let changed = false, waiting = false;
  for (const o of locations) {
   const t = data.buildings[o.id], m = t && t.block && t.c3d === true ? modelOf(o) : null;
   if (!m) { if (exact.delete(o.id)) changed = true; continue }
   const site = await siteOf(m), A = site?.blocks?.length ? modelMatrix(o, m) : null;
   if (!A) { waiting = waiting || !!site?.blocks?.length; continue }
   const sig = sigOf(A) + '|' + (m.site || '');
   if (exact.get(o.id)?.sig === sig) continue;
   const b = B3().blocker(site, A, center(o), EXACT_R);
   if (b) { exact.set(o.id, { sig, b }); changed = true }
  }
  if (changed) try { window.resetWalkMemo?.() } catch (e) { }
  if (waiting && exactTries++ < 40) setTimeout(exactSoon, 500);   /* the building picture is still loading */
 }
 const EXACT_R = .25;   /* walker radius in cells (the red frame grew every box by 0.15 cell + the half-cell rounding) */
 const blockedAt = (u, v) => { if(fenceCache?.blocked(u,v))return true;
  for (const [, x] of exact) if (x.b.blocked(u, v)) return true;
  for (const r of blockList) { if (r.own && exact.has(r.own)) continue; for (const q of r.parts || [r]) if (u > q.u0 && u < q.u1 && v > q.v0 && v < q.v1) return true }
  return false };
 const floorAt = (u, v) => { for (const [, x] of exact) { const z = x.b.floor(u, v); if (z) return z } return 0 };   /* walkable floor height (m) of a 3D building's stairs / porch — for later (the hero is not lifted yet) */
 function itemRectAt(k, c) {
  const z = itemSize(k);
  const ov = data.edit[k] || {};
  return window.VillageGrid.rectFromCells(c.u + (ov.blockU || 0) - z.w / 2, c.v + (ov.blockV || 0) - z.h / 2, z.w, z.h)
 }
 function siblingRects(owner, exceptKeys) {
  const G = window.VillageGrid;
  return frame.filter(e => e.owner === owner && !e.hidden && !exceptKeys.includes(e.key)).map(e => ({ id: e.key, rect: itemRectAt(e.key, G.unproject(e.x, e.y)) }))
 }
 function freeCell(owner, key, cell) {
  const F = window.VillageFootprint;
  if (!F || stackOn()) return cell;
  const r = F.nearestFree(cc => itemRectAt(key, cc), cell, siblingRects(owner, [key]), modeNow());
  return { u: r.u, v: r.v }
 }
 function gridSnapItem(E, b, du, dv, solo) {
  const G = window.VillageGrid;
  if (!G || !b || data.edit[E.key]?.free) return { du: +du.toFixed(4), dv: +dv.toFixed(4) };   /* v98.521 · free = ย้ายอิสระ ไม่แนบกริด */
  const s = screenDelta(b, du, dv), q = G.snapPoint(E.ax + s.x, E.ay + s.y, modeNow()),
   c = solo ? (window.BuildSnap ? simsSpot(E, G.unproject(E.ax + s.x, E.ay + s.y), { u: q.u, v: q.v }) : freeCell(E.owner, E.key, { u: q.u, v: q.v })) : { u: q.u, v: q.v },
   p = G.project(c.u, c.v), r = canonDelta(b, p.x - E.ax, p.y - E.ay);
  return { du: +r.du.toFixed(4), dv: +r.dv.toFixed(4) }
 }
 /* v98.1485 · BUILD MODE like The Sims (js/build-snap.js): a dragged piece snaps flush / in line with the edges of what is near it, and its red frame never
    overlaps another red frame (pieces of every place, the buildings' red frames, the 3D iron fence) — dropped into one it is pushed out to touch it.
    Pieces without a red frame (flowers, grass: the hero walks through them) still snap but may overlap. ซ้อน (V) = may overlap · Alt held = no edge snap. */
 let snapGhost = null, placeGhost = null, altHeld = false, ptrHeld = false;
 addEventListener('pointerdown', () => { ptrHeld = true }, true); addEventListener('pointerup', () => { ptrHeld = false; placeGhost = null }, true);
 const partsAt = (geo, u, v, block) => window.BuildSnap.partsOf(window.PieceGeometry.footprint(geo, u, v, block));
 function solidWorld(exceptKeys = [], exceptOwner = null) {
  const out = [];
  for (const e of frame) {
   if (e.hidden || exceptKeys.includes(e.key) || (exceptOwner && e.owner === exceptOwner)) continue;
   const g0 = e.geo || e.ov; if (!g0?.block) continue;
   const c = inv(e.x, e.y); out.push({ id: e.key, owner: e.owner, parts: partsAt(g0, c.u, c.v, true) })
  }
  for (const o of locations) {
   const t = data.buildings[o.id]; if (o.id === exceptOwner || !t?.block) continue;
   try { const c = center(o); out.push({ id: 'bld:' + o.id, owner: o.id, parts: partsAt({ zb: t.zb, blockU: t.blockU, blockV: t.blockV, fw: t.fw, fh: t.fh }, c.u, c.v, true) }) } catch (e) { }
  }
  if (exceptOwner !== 'inn') { const f = fenceParts(); if (f) f.parts.forEach((p, i) => out.push({ id: 'fence:' + i, owner: 'inn', parts: [p.fp] })) }
  return out
 }
 function simsSpot(E, raw, grid, tol) {
  const BS = window.BuildSnap, g0 = E.geo || E.ov || {}, block = !!g0.block, parts = partsAt(g0, 0, 0, block);
  const r = BS.place({ parts, want: raw, grid, others: solidWorld([E.key]), step: window.VillageGrid.stepCells(modeNow()), tol: altHeld ? 0 : (tol ?? .35), collide: block && !stackOn() });
  snapGhost = { parts: parts.map(p => ({ u0: p.u0 + r.u, u1: p.u1 + r.u, v0: p.v0 + r.v, v1: p.v1 + r.v })), block, ok: r.free || !block, pushed: !!r.pushed, guides: r.guides, wanted: r.wanted };
  return { u: r.u, v: r.v }
 }
 /* the ghost under a dragged piece: its frame green (fits) / red (overlaps, stack mode) / amber (pushed out of what it was dropped on) + the edges it snapped to (yellow lines) */
 function drawSnapGhost(gg) {
  const S = snapGhost && drag?.type === 'items' && drag.moved ? snapGhost : placeGhost && ptrHeld && performance.now() - placeGhost.t < 5000 ? placeGhost : null;
  if (!S) return;
  const z = scale * zoom, P = window.VillageGrid.project;
  const dia = b => { gg.beginPath(); [[b.u0, b.v0], [b.u1, b.v0], [b.u1, b.v1], [b.u0, b.v1]].forEach(([u, v], i) => { const p = P(u, v); gg[i ? 'lineTo' : 'moveTo'](p.x, p.y) }); gg.closePath() };
  gg.save(); gg.lineWidth = 2 / z;
  if (S.wanted?.length) { gg.fillStyle = 'rgba(255,70,50,.22)'; for (const o of S.others || solidWorld()) if (S.wanted.includes(o.id)) for (const b of o.parts) { dia(b); gg.fill() } }
  const col = !S.ok ? ['rgba(255,60,50,.35)', '#ff5a46'] : S.pushed ? ['rgba(255,190,60,.32)', '#ffc24a'] : ['rgba(80,230,120,.30)', '#5fe88a'];
  gg.fillStyle = col[0]; gg.strokeStyle = col[1]; if (!S.block) gg.setLineDash([6 / z, 4 / z]);
  const few = S.parts.length <= 6;   /* a building's red frame is many strips: fill only (strokes would draw stripes) */
  for (const b of S.parts) { dia(b); gg.fill(); if (few) gg.stroke() }
  gg.setLineDash([]); gg.strokeStyle = '#fff6a0'; gg.lineWidth = 3 / z;
  const bb = window.BuildSnap.bounds(S.parts);
  for (const gd of S.guides || []) { const a = gd.axis === 'u' ? [P(gd.at, bb.v0 - 1.5), P(gd.at, bb.v1 + 1.5)] : [P(bb.u0 - 1.5, gd.at), P(bb.u1 + 1.5, gd.at)]; gg.beginPath(); gg.moveTo(a[0].x, a[0].y); gg.lineTo(a[1].x, a[1].y); gg.stroke() }
  gg.restore()
 }
 addEventListener('keydown', e => { if (e.key === 'Alt') altHeld = true }, true);
 addEventListener('keyup', e => { if (e.key === 'Alt') altHeld = false }, true);
 addEventListener('pointermove', e => { altHeld = e.altKey }, true);
 /* a brand-new item (add / duplicate): snap, then slide clear of its neighbours */
 function placeNewItem(owner, key, du, dv) {
  const G = window.VillageGrid, b = baseOf(owner), c0 = { u: b.u, v: b.v };
  const r = G.snapOffset(c0, !!b.mirror, du, dv, modeNow()), cell = freeCell(owner, key, r.world),
   o = G.worldToOffset(c0, !!b.mirror, cell.u, cell.v);
  return { du: +o.du.toFixed(4), dv: +o.dv.toFixed(4) }
 }
 /* arrow keys / buttons: one grid step (Shift = 4 steps), along the screen axes */
 function nudgeGrid(ax, ay, mult) {
  if (!place?.keys.length) return;
  const G = window.VillageGrid, mode = modeNow(), st = G.stepCells(mode) * mult, solo = place.keys.length === 1;
  UX.checkpoint();
  for (const k of place.keys) {
   const E = frame.find(e => e.key === k), b = E && baseOf(E.owner);
   if (!E || !b) continue;
   if (data.edit[k]?.free) { const d = canonDelta(b, ax * 2 * mult, ay * 2 * mult), o = ovOf(k); o.du = +((o.du || 0) + d.du).toFixed(4); o.dv = +((o.dv || 0) + d.dv).toFixed(4); continue }
   const cur = G.snapPoint(E.x, E.y, mode), q = G.snapPoint(cur.x + ax * 56 * st, cur.y + ay * 28 * st, mode),
    c = solo ? (window.BuildSnap ? simsSpot(E, { u: q.u, v: q.v }, { u: q.u, v: q.v }, 0) : freeCell(E.owner, k, { u: q.u, v: q.v })) : { u: q.u, v: q.v }, p = G.project(c.u, c.v),
    r = canonDelta(b, p.x - E.ax, p.y - E.ay), ov = ovOf(k);
   ov.du = +r.du.toFixed(4);
   ov.dv = +r.dv.toFixed(4)
  }
  UX.persist()
 }
 const origOf = keys => Object.fromEntries(keys.map(k => [k, {
  du: data.edit[k]?.du || 0,
  dv: data.edit[k]?.dv || 0
 }]));

 function nudge(dx, dy) {
  if (!place) return;
  UX.checkpoint();
  if (place.keys.length) moveKeys(place.keys, origOf(place.keys), dx, dy);
  else if (loc(place.id)) {
   const t = data.buildings[place.id] || (data.buildings[place.id] = {});
   t.dx = (t.dx || 0) + dx;
   t.dy = (t.dy || 0) + dy
  }
  UX.persist()
 }

 /* v91.7 · re-snap every sub-asset of every place to the current grid (1×1 / 2×2); dry = count only */
 function resnapAll(dry) {
  let moved = 0;
  const todo = [];
  for (const E of frame) {
   const b = baseOf(E.owner);
   if (!b || E.key.startsWith('exit:')) continue;
   const cu = E.ov?.du || 0, cv = E.ov?.dv || 0, r = gridSnapItem(E, b, cu, cv, false);
   if (Math.abs(r.du - cu) > .01 || Math.abs(r.dv - cv) > .01) { moved++; todo.push([E.key, r]) }
  }
  if (!dry && todo.length) { UX.checkpoint(); for (const [k, r] of todo) { const o = ovOf(k); o.du = r.du; o.dv = r.dv; clean(k) } UX.persist(); render() }
  return moved
 }

 /* v98.1492 · turn the selected 3D props to their next rendered direction (another picture of the same model · frames follow the model) */
 function turn3D(step) {
  const P3 = window.Prop3D; if (!P3 || !place?.keys.length) return false;
  let n = 0;
  for (const k of place.keys) {
   const a = data.added.find(x => x.id === k), ov = data.edit[k] || {}, cur = ov.kind || a?.kind;
   if (!P3.isKind(cur)) continue;
   const nx = P3.next(cur, step); if (nx === cur) continue;
   if (!n) UX.checkpoint();
   const o2 = ovOf(k); if (a && nx === a.kind) delete o2.kind; else o2.kind = nx; n++;
  }
  if (!n) return false;
  UX.persist(); render(); rebuildBlocks();
  flashStatus('↻ หมุนของ 3D ' + n + ' ชิ้น' + (n === 1 ? ' → ' + (P3.parse(ovOf(place.keys[0]).kind || data.added.find(x => x.id === place.keys[0])?.kind)?.deg ?? 0) + '°' : ''));
  return true;
 }
 function removeSelected() {
  if (!place?.keys.length) return;
  UX.checkpoint();
  for (const k of place.keys) {
   const a = data.added.find(x => x.id === k);
   if (a) {
    data.added = data.added.filter(x => x !== a);
    delete data.edit[k]
   } else { const o2 = ovOf(k); o2.del = true; delete o2.hide }
  }
  place.keys = [];
  UX.persist();
  render()
 }

 /* ---------- v87 layers: integer − / + controls ---------- */
 const layerOf = id => ({ z: data.buildings[id]?.z || 0, pz: data.buildings[id]?.pz || 0 });
 const zRow = (id, label, v, hint) => `<div class="zrow" style="display:grid;grid-template-columns:1fr 34px 46px 34px;gap:4px;align-items:center;margin:6px 0"><span>${label}${hint?`<small style="display:block;color:#b9b49a;font-size:11px">${hint}</small>`:''}</span><button data-zid="${id}" data-zd="-1" title="ถอยไปข้างหลัง">−</button><b style="text-align:center;font-size:16px;color:#e5c06b">${v>0?'+':''}${v}</b><button data-zid="${id}" data-zd="1" title="ขึ้นมาข้างหน้า">+</button></div>`;
 function bindZ(id, fn) { panel.querySelectorAll(`[data-zid="${id}"]`).forEach(b => b.onclick = once(() => fn(+b.dataset.zd))) }
 /* ---------- v85 group tools: layer / size steps, duplicate, copy & paste between places ---------- */
 const GCLIP = 'project-a-village-group-clip-v1',
  clampN = (v, a, b) => Math.max(a, Math.min(b, v));
 function recordOf(k) {
  const E = frame.find(e => e.key === k);
  if (!E) return null;
  const ov = data.edit[k] || {},
   added = data.added.find(a => a.id === k),
   kind = ov.kind && KINDS[ov.kind] ? ov.kind : added ? added.kind : nameKind(E.name);
  if (!kind) return null;
  const b = baseOf(E.owner);
  if (!b) return null;
  const w = inv(b.mirror ? b.cx * 2 - E.x : E.x, E.y);
  return { ...window.PieceGeometry.extra(ov), kind, du: +(w.u - b.u).toFixed(3), dv: +(w.v - b.v).toFixed(3), s: ov.s, r: ov.r, f: ov.f, free: ov.free, ix: ov.ix, iy: ov.iy, skx: ov.skx, sky: ov.sky, sx: ov.sx, sy: ov.sy, kx: ov.kx, ky: ov.ky, z: ov.z, layer: ov.layer, fw: ov.fw, fh: ov.fh, sw: ov.sw, sh: ov.sh, tall: ov.tall, cmp: ov.cmp, g: ov.grp }
 }
 function addRecords(recs, owner, off) {
  const ids = [], gmap = {};
  if (!baseOf(owner)) return ids;
  for (const r of recs) {
   const nid = 'add:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
   const G = window.VillageGrid, bs = baseOf(owner), sn = !G ? { du: r.du + off, dv: r.dv + off } : recs.length === 1 ? placeNewItem(owner, nid, r.du + off, r.dv + off) : G.snapOffset({ u: bs.u, v: bs.v }, !!bs.mirror, r.du + off, r.dv + off, modeNow());
   data.added.push({ id: nid, owner, du: +sn.du.toFixed(4), dv: +sn.dv.toFixed(4), kind: r.kind });
   data.edit[nid] = { ...window.PieceGeometry.extra(r), s: r.s, r: r.r, f: r.f, free: r.free, ix: r.ix, iy: r.iy, skx: r.skx, sky: r.sky, sx: r.sx, sy: r.sy, kx: r.kx, ky: r.ky, z: r.z, layer: r.layer, fw: r.fw, fh: r.fh, sw: r.sw, sh: r.sh, tall: r.tall, cmp: r.cmp };
   if (r.g) data.edit[nid].grp = gmap[r.g] || (gmap[r.g] = newGid());
   clean(nid);
   ids.push(nid)
  }
  return ids
 }
 function groupRecords() {
  const recs = (place?.keys || []).map(recordOf).filter(Boolean);
  if (!recs.length) flashStatus('เลือกของก่อน (ชิ้นที่มีภาพแบบเลือกได้เท่านั้นที่คัดลอกได้)');
  return recs
 }
 function dupGroup() {
  const recs = groupRecords();
  if (!recs.length) return;
  UX.checkpoint();
  place.keys = addRecords(recs, place.id, .8);
  UX.persist();
  render();
  flashStatus('ทำสำเนา ' + recs.length + ' ชิ้นแล้ว · ลากไปวางตำแหน่งใหม่ได้เลย')
 }
 function flipGroup() {
  if (!place?.keys.length) { flashStatus('เลือกวัตถุอย่างน้อย 1 ชิ้นก่อน'); return }
  const items = place.keys.map(key => frame.find(e => e.key === key)).filter(Boolean);
  if (!items.length) return;
  const centerX = items.reduce((sum, e) => sum + e.x, 0) / items.length;
  UX.checkpoint();
  for (const E of items) {
   const targetX = 2 * centerX - E.x,
    delta = canonDelta(baseOf(E.owner), targetX - E.x, 0),
    ov = ovOf(E.key);
   ov.du = +((ov.du || 0) + delta.du).toFixed(3);
   ov.dv = +((ov.dv || 0) + delta.dv).toFixed(3);
   ov.f = !ov.f;
   if (ov.r) ov.r = -ov.r;
   if (ov.artX) ov.artX = -ov.artX;
   if (ov.pm) ov.pm = [ov.pm[0], -ov.pm[1], -ov.pm[2], ov.pm[3]];
   [ov.orderU, ov.orderV] = [ov.orderV, ov.orderU];
   [ov.blockU, ov.blockV] = [ov.blockV, ov.blockU];
   [ov.sw, ov.sh] = [ov.sh, ov.sw];
   [ov.fw, ov.fh] = [ov.fh, ov.fw];
   if (ov.zo) ov.zo = window.PieceGeometry.swapCells(ov.zo);
   if (ov.zb) ov.zb = window.PieceGeometry.swapCells(ov.zb);
   clean(E.key)
  }
  UX.persist();
  render();
  flashStatus('กลับซ้าย–ขวาทั้งชุดแล้ว · ' + items.length + ' ชิ้น')
 }
 function copyGroup() {
  const recs = groupRecords();
  if (!recs.length) return;
  try { localStorage.setItem(GCLIP, JSON.stringify({ from: place.id, recs })) } catch (e) {}
  flashStatus('คัดลอก ' + recs.length + ' ชิ้นแล้ว · เปิดสถานที่ไหนก็ได้แล้วกด วาง (Ctrl+V)');
  render()
 }
 const clip = () => { try { return JSON.parse(localStorage.getItem(GCLIP) || 'null') } catch (e) { return null } };
 function pasteGroup() {
  const c = clip();
  if (!place || !c?.recs?.length) { flashStatus('ยังไม่มีของที่คัดลอก'); return }
  UX.checkpoint();
  place.keys = addRecords(c.recs, place.id, c.from === place.id ? .8 : 0);
  UX.persist();
  render();
  flashStatus('วาง ' + place.keys.length + ' ชิ้นแล้ว (ตำแหน่งเทียบกับสถานที่เหมือนต้นฉบับ)')
 }
 function groupStep(what, dir) {
  if (!place?.keys.length) return;
  UX.checkpoint();
  for (const k of place.keys) {
   const ov = ovOf(k);
   if (what === 'layer') ov.z = clampN((ov.z || 0) + dir, -20, 20);
   else if (what === 'rotate') ov.r = clampN((ov.r || 0) + dir * 15, -180, 180);
   else if (what === 'ix' || what === 'iy') ov[what] = +clampN((ov[what] ?? 1) + dir * .1, .5, 2).toFixed(2);
   else ov.s = +clampN((ov.s ?? 1) * (dir > 0 ? 1.1 : 1 / 1.1), .2, 4).toFixed(3);
   clean(k)
  }
  UX.persist();
  render()
 }
 const groupHtml = n => `<b class="sec">จัดการ${n > 1 ? 'ทั้งกลุ่ม' : ''}</b><div class="row"><button id="gUp" title="PageUp">＋ ชั้น (+1)</button><button id="gDown" title="PageDown">－ ชั้น (−1)</button><button id="gBig" title="+">＋ ใหญ่ขึ้น</button><button id="gSmall" title="-">－ เล็กลง</button></div>
  <div class="row"><button id="gDup">ทำสำเนา <small>Ctrl+D</small></button><button id="gFlip" title="กลับซ้าย–ขวาทั้งกลุ่ม">⇋ กลับซ้าย–ขวา</button><button id="gCopy">คัดลอก <small>Ctrl+C</small></button><button id="gPaste">วาง <small>Ctrl+V</small></button></div>`;
/* v98.292 · COMPOSITE pieces: a group can share ONE order footprint (cmp); a piece can be repeated along an axis into such a group (fences, walls) */
 function groupMembers() {
  const gs = new Set((place?.keys || []).map(k => data.edit[k]?.grp).filter(Boolean));
  const ks = new Set(place?.keys || []);
  for (const E of frame) if (E.ov?.grp && gs.has(E.ov.grp)) ks.add(E.key);
  return [...ks]
 }
 function toggleComposite() {
  const sel = place?.keys || [], mem = groupMembers();
  if (sel.length < 2 && mem.length < 2) return flashStatus('เลือกหลายชิ้นก่อน (หรือใช้ “เรียงซ้ำ” กับชิ้นเดียว)');
  once(() => {
   const on = !mem.some(k => data.edit[k]?.cmp);
   let gid = mem.map(k => data.edit[k]?.grp).find(Boolean) || newGid();
   for (const k of mem) { const o = ovOf(k); o.grp = gid; if (on) o.cmp = true; else delete o.cmp; clean(k) }
   flashStatus(on ? 'ตั้งเป็นชิ้นประกอบแล้ว · ทั้งกลุ่มใช้กรอบเรียงลำดับร่วมกัน' : 'ยกเลิกกรอบรวมแล้ว')
  })()
 }
 function repeatPiece() {
  const k = place?.keys?.[0], r = k && recordOf(k);
  if (!r) return flashStatus('เลือกชิ้นที่มีภาพแบบเลือกได้ก่อน (ชิ้นเดียว)');
  const n = Math.max(2, Math.min(40, +panel.querySelector('#cmpN').value || 4)), ax = panel.querySelector('#cmpAx').value;
  const ov = data.edit[k] || {}, len = ax === 'u' ? (ov.sw ?? ov.fw ?? .5) : (ov.sh ?? ov.fh ?? .5);
  const step = +panel.querySelector('#cmpStep').value || len;
  once(() => {
   const recs = []; for (let i = 1; i < n; i++) recs.push({ ...r, g: 'rep', cmp: true, du: r.du + (ax === 'u' ? step * i : 0), dv: r.dv + (ax === 'v' ? step * i : 0) });
   const ids = addRecords(recs, place.id, 0);
   const gid = data.edit[ids[0]]?.grp; if (!gid) return;
   const o0 = ovOf(k); o0.grp = gid; o0.cmp = true; clean(k);
   place.keys = [k, ...ids];
   flashStatus('เรียงซ้ำ ' + n + ' ท่อนเป็นชิ้นประกอบแล้ว (ปรับ “ห่าง” ให้เท่าความยาวท่อนถ้ามีช่องว่าง)')
  })()
 }
 function bindGroup() {
  act('#gUp', () => groupStep('layer', 1));
  act('#gDown', () => groupStep('layer', -1));
  act('#gBig', () => groupStep('size', 1));
  act('#gSmall', () => groupStep('size', -1));
  act('#gDup', dupGroup);
  act('#gFlip', flipGroup);
  act('#gCopy', copyGroup);
  act('#gPaste', pasteGroup)
 }

 /* ---------- characters mode ---------- */
 let selChar = null;
 const castList = () => [{
  k: 'hero',
  name: 'ตัวเอก'
 }, ...(window.TownNPC?.roster || []).map(n => ({
  k: 'npc:' + n.id,
  name: n.name,
  role: n.role
 }))];

 function charPos(k) {
  if (k === 'hero') return project(hero.u, hero.v);
  const n = window.TownNPC?.list?.()?.find(n => 'npc:' + n.id === k);
  return n ? project(n.u, n.v) : null
 }

 function pickChar(p) {
  let best = null,
   bd = 1e9;
  for (const c of castList()) {
   const q = charPos(c.k);
   if (!q) continue;
   const s = charScale(c.k);
   if (Math.abs(p.x - q.x) < 30 * s && p.y < q.y + 12 && p.y > q.y - 100 * s) {
    const d = Math.abs(p.x - q.x) + Math.abs(p.y - q.y + 40 * s);
    if (d < bd) {
     bd = d;
     best = c.k
    }
   }
  }
  return best
 }

 /* ---------- pointer ---------- */
 let press = null;
 const stageEl = document.getElementById('stage'),
  swallow = e => {
   e.stopPropagation();
   e.preventDefault()
  };
 const nearPx = (a, p, px) => Math.hypot(a.x - p.x, a.y - p.y) * scale * zoom < px;

 function corners(o) {
  const e = estate(o);
  return {
   lb: plotScreen(o, e.left, e.back),
   rb: plotScreen(o, e.right, e.back),
   rf: plotScreen(o, e.right, e.front),
   lf: plotScreen(o, e.left, e.front)
  }
 }
 /* v91.71 · a name label is grabbed first (capture phase, before the town editor's own handler), wherever it sits — over the building art, at a grid edge …: drag = move it, plain click = open the place */
 stageEl.addEventListener('pointerdown', e => {
  if (!editing || testWalk || e.button !== 0 || e.target.closest('#assetEdit,#aePicker,#townTools') || UX.getMode() !== 'object') return;
  const p = world(e), lo = UX.labelAt?.(p, place?.id);
  if (!lo) return;
  e.stopImmediatePropagation(); e.preventDefault();
  drag = { id: e.pointerId, type: 'label', p, moved: false, dx: lo.label?.dx || 0, dy: lo.label?.dy || 0, lo }
 }, true);
 stageEl.addEventListener('pointerdown', e => {
  if (!editing || testWalk || e.button !== 0 || e.target.closest('#assetEdit,#aePicker,#townTools')) return;
  if(place?.tab==='iron'){if(e.target===cv){swallow(e);ironClick(e)}return}
  const p = world(e),
   m = UX.getMode();
  if (m === 'chars') {
   const c = pickChar(p);
   if (c) {
    swallow(e);
    selChar = c;
    render()
   }
   return
  }
  if (!place) {
   if (m !== 'object' || UX.hitObject(p)) return; // buildings: town-ux drags (move) or clicks (open)
   const h = pickIn(p, null);
   if (h) {
    swallow(e);
    press = {
     id: e.pointerId,
     x: e.clientX,
     y: e.clientY,
     owner: h.owner,
     key: h.key
    }
   }
   return
  }
  const o = loc(place.id),
   start = (type, extra = {}) => {
    swallow(e);
    drag = {
     id: e.pointerId,
     type,
     p,
     moved: false,
     ...extra
    }
   };
  if (o && refChar && o.id !== 'square') {
   const f = refFeet(o), hs = charScale('hero');
   if (Math.abs(p.x - f.x) < 24 * hs && p.y > f.y - 96 * hs && p.y < f.y + 10 * hs) return start('ref', { ox: f.x, oy: f.y })
  }
  if (o && o.id !== 'square' && place.tab === 'lead' && o.lead?.mode !== 'custom' && o.lead?.mode !== 'none' && true) {   /* v98.836 · courtyard removed */
   const g0 = gate(o), gq = project(g0.u, g0.v);
   if (nearPx(gq, p, 18)) { UX.checkpoint(); return start('gate', {}) }
  }
  if (o && o.id !== 'square' && place.tab === 'lead' && (o.lead?.mode === 'custom')) {
   const i = leadPtAt(o, p);
   UX.checkpoint();
   if (i >= 0 && e.shiftKey) { const pts = [...o.lead.pts]; pts.splice(i, 1); leadSet(o, { pts }); UX.refresh(); UX.persist(); swallow(e); render(); return }
   if (i >= 0) return start('leadPt', { i });
   const pts = [...(o.lead.pts || []), leadSnap(o, inv(p.x, p.y))];
   leadSet(o, { pts });
   UX.refresh();
   start('leadPt', { i: pts.length - 1 });
   return
  }
  if (o && o.id !== 'square' && !courtDraw && fpMode()) {
   const ek = fpEdgeAt(o, inv(p.x, p.y));
   if (ek) {
    const tN = performance.now(), dbE = tN - (fpEdgeAt.t || 0) < 400;
    fpEdgeAt.t = tN;
    if (dbE) {
     const af = UX.autoFootprint?.(o);
     UX.checkpoint(); swallow(e);
     UX.setFootprint(o, af || null); UX.refresh(); UX.persist(); render();
     return
    }
    return start('fpEdge', { k: ek })
   }
  }
  if (o && (courtDraw || greenDraw) && place.tab === 'entry' && o.id !== 'square') {
   const c0 = cellAt(o, inv(p.x, p.y));
   if (!c0) return;
   const green = greenDraw, have = new Map(((green ? o.green : o.court)?.cells || []).map(c => [c[0] + ',' + c[1], c])), mode = !green && courtLayer ? 'layer' : have.has(c0[0] + ',' + c0[1]) ? 'del' : 'add';
   UX.checkpoint();
   start('cells', { green, mode, have, layers: green ? {} : { ...(o.court?.layers || {}) }, rect: courtRect, c0, base: new Map(have), baseLay: green ? {} : { ...(o.court?.layers || {}) } });
   paintCells(o, c0);
   return
  }
  if (o && o.id !== 'square') {
   const d = UX.entryOf(o);
   if (nearPx(project(d.u, d.v), p, 13)) {
    place.tab = 'entry';
    render();
    return start('entry')
   }
  }
  if (o) {
   const L = UX.labelPoint(o);
   if (Math.abs(p.x - L.x) < 70 && p.y > L.y + 8 && p.y < L.y + 40) return start('label', {
    dx: o.label?.dx || 0,
    dy: o.label?.dy || 0
   })
  }
  const h = fpMode() ? null : pickIn(p, place.id); // v91.5: in the 🏠 tab only the blue area is editable; sub-assets are edited in their own tab
  if (h) {
   if (e.shiftKey) {
    swallow(e);
    selectItem(h.key, true);
    return
   }
   const nowT = performance.now(), dbl = lastPick.key === h.key && nowT - lastPick.t < 400;
   lastPick = { key: h.key, t: nowT };
   if (dbl) selectItem(h.key, false, true);
   else if (!place.keys.includes(h.key)) selectItem(h.key);
   return start('items', {
    keys: [...place.keys],
    orig: origOf(place.keys)
   })
  }
  const b = UX.hitObject(p);
  if (o && b?.id === o.id) {
   place.keys = [];
   place.tab = 'building';
   render();
   swallow(e); // v91.3: the main picture defines the footprint, so it can no longer be dragged inside the place
   return
  }
  if (b || pickIn(p, null)) {
   swallow(e);
   shake()
  } // empty ground → camera pan as usual
 }, true);
 /* v91.4: the cursor tells you a side of the blue area can be dragged (diagonal arrows along the way it moves) */
 const fpMode = () => false;   /* v98.835 · no more dragging the old blue plot edges */
 function edgeCursor(k, o) {
  if (!k) return '';
  const alongU = k[0] === 'u'; // own-axis u edges move along u: screen diagonal ↘↖ (swapped for SE places)
  return (alongU !== (o.facing === 'SE')) ? 'nwse-resize' : 'nesw-resize'
 }
 function setCursor(c) { if (cv.style.cursor !== c) cv.style.cursor = c }
 stageEl.addEventListener('pointermove', e => {
  if (!editing || testWalk) { return }
  if(place?.tab==='iron'){
   setCursor('crosshair');
   const tool=fenceTool();
   if(tool.from && e.target===cv){
    const p=world(e),origin=toScreen(baseOf('inn'),0,0),q=canonDelta(baseOf('inn'),p.x-origin.x,p.y-origin.y);
    tool.hover=iron.snap(fenceEdges(),[q.du,q.dv])
   }else tool.hover=null;
   return
  }
  if (drag) { if (drag.type === 'fpEdge') setCursor(edgeCursor(drag.k, loc(place.id))); return }
  { const o = place && loc(place.id), w = world(e); setCursor(o && o.id !== 'square' && !courtDraw && fpMode() ? edgeCursor(fpEdgeAt(o, inv(w.x, w.y)), o) : '') }
  const p = world(e);
  if (place) {
   hoverOwner = null;
   hoverKey = fpMode() ? null : (pickIn(p, place.id)?.key || null)
  } else if (UX.getMode() === 'object') {
   hoverKey = null;
   hoverOwner = UX.hitObject(p) ? null : pickIn(p, null)?.owner || null
  } else hoverKey = hoverOwner = null
 });
 window.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id || (!place && !drag.lo)) return;
  const p = world(e),
   dx = p.x - drag.p.x,
   dy = p.y - drag.p.y,
   o = drag.lo || loc(place.id);
  if (!drag.moved) {
   if (Math.hypot(dx, dy) * scale * zoom < 4) return;
   drag.moved = true;
   UX.checkpoint()
  }
  if (drag.type === 'cells') {
   const o = loc(place.id), c = cellAt(o, inv(p.x, p.y));
   if (c) { if (drag.rect) paintRect(o, c); else paintCells(o, c) }
   return
  }
  if (drag.type === 'gate') {
   const w = inv(p.x, p.y), q = canonical(o, w.u, w.v), a = center(o);
   { const e = estate(o); o.cauto = { ...(o.cauto || {}), du: Math.max(-12, Math.min(12, Math.round((q.u - e.u) * 4) / 4)) } }
   terrainDirty = true; UX.refresh();
   return
  }
  if (drag.type === 'leadPt') {
   const pts = [...(o.lead?.pts || [])];
   if (pts[drag.i]) { pts[drag.i] = leadSnap(o, inv(p.x, p.y)); leadSet(o, { pts }); terrainDirty = true }
   return
  }
  if (drag.type === 'fpEdge') {
   const a = center(o), q = canonical(o, inv(p.x, p.y).u, inv(p.x, p.y).v);
   fpEdgeSet(o, drag.k, q.u - a.u, q.v - a.v); UX.refresh(); terrainDirty = true;
   return
  }
  if (drag.type === 'ref') refPos = { x: drag.ox + dx, y: drag.oy + dy };
  else if (drag.type === 'items') moveKeys(drag.keys, drag.orig, dx, dy);
  else if (drag.type === 'art') {
   const t = data.buildings[o.id] || (data.buildings[o.id] = {});
   t.dx = Math.round(drag.dx + dx);
   t.dy = Math.round(drag.dy + dy)
  } else if (drag.type === 'entry') UX.setEntry(o, inv(p.x, p.y), insideFp(o, inv(p.x, p.y))); // v91.56: anywhere inside the blue grid is allowed; outside it snaps to the edge
  else if (drag.type === 'label') o.label = {
   dx: Math.round(drag.dx + dx),
   dy: Math.round(drag.dy + dy)
  };
 }, true);
 window.addEventListener('pointerup', e => {
  if (press && e.pointerId === press.id) {
   const s = press;
   press = null;
   if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < 6) enter(s.owner, s.key);
   return
  }
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag;
  drag = null;
  if (d.type === 'items' && d.moved && snapGhost?.pushed && snapGhost.block) flashStatus('วางทับของอื่นไม่ได้ · เลื่อนให้ชิดแทน (กด V = วางซ้อน · Alt = ไม่ดูดขอบ)');
  snapGhost = null;
  if (!d.moved && d.type === 'label' && !place && d.lo) { enter(d.lo.id); return }
  if (!d.moved && d.type !== 'cells') return;
  if (d.type === 'cells') {
   const o = loc(place.id), cells = [...d.have.values()];
   if (d.green) { if (cells.length) o.green = { cells }; else delete o.green; UX.refresh(); UX.persist(); render(); return }
   const keep = {}; if (o.court?.z) keep.z = o.court.z;
   const lay = {}; for (const [k, v] of Object.entries(d.layers || {})) if (d.have.has(k)) lay[k] = v;
   if (Object.keys(lay).length) keep.layers = lay;
   o.court = cells.length ? { cells, ...keep } : { off: true };
   UX.refresh(); UX.persist(); render(); return
  }
  if (d.type === 'entry' || d.type === 'leadPt' || d.type === 'gate') UX.refresh();
  UX.persist();
  render()
 }, true);
 document.addEventListener('keydown', e => {
  if (!place || e.target.closest('input,select,textarea') || picker?.open) return;
  if (e.key === 'Enter') {
   e.preventDefault();
   leave(true);
   return
  }
  if (e.key === 'Escape') {
   e.preventDefault();
   if (place.keys.length) {
    place.keys = [];
    render()
   } else if (snapOf() === place.before || window.confirm('ยกเลิกการแก้ทั้งหมดของ ' + ownerName(place.id) + '?')) leave(false);
   return
  }
  if (e.key === 'Delete' || e.key === 'Backspace') {
   e.preventDefault();
   removeSelected();
   return
  }
  if (e.ctrlKey || e.metaKey) {
   const c = e.key.toLowerCase();
   if (c === 'c' && place.keys.length) { e.preventDefault(); copyGroup() }
   else if (c === 'v') { e.preventDefault(); pasteGroup() }
   else if (c === 'd' && place.keys.length) { e.preventDefault(); dupGroup() }
   return
  }
  if (place.keys.length && (e.key === 'PageUp' || e.key === 'PageDown')) { e.preventDefault(); groupStep('layer', e.key === 'PageUp' ? 1 : -1); return }
  if (place.keys.length && (e.key === 'r' || e.key === 'R') && !e.altKey) { if (turn3D(e.shiftKey ? -90 : 90)) { e.preventDefault(); return } }   /* v98.1492 · R = turn a 3D prop (Shift+R the other way) */
  if (place.keys.length && (e.key === '+' || e.key === '=' || e.key === '-')) { e.preventDefault(); groupStep('size', e.key === '-' ? -1 : 1); return }
  const k = {
   ArrowLeft: [-1, 0],
   ArrowRight: [1, 0],
   ArrowUp: [0, -1],
   ArrowDown: [0, 1]
  } [e.key];
  if (!k) return;
  e.preventDefault();
  if (place.keys.length) nudgeGrid(k[0], k[1], e.shiftKey ? 4 : 1);
  else nudge(k[0] * (e.shiftKey ? 10 : 2), k[1] * (e.shiftKey ? 10 : 2))
 });

 const UPLOAD_KEY='project-a-uploaded-decor-v1';
 function readUploaded(){try{return JSON.parse(localStorage.getItem(UPLOAD_KEY)||'[]').filter(x=>x&&x.id&&x.dataUrl)}catch(e){return[]}}
 function registerUploaded(rec){const im=new Image();im.onload=()=>{if(typeof render==='function')render()};im.src=rec.dataUrl;kind('upload:'+rec.id,rec.name||'ภาพอัปโหลด','อัปโหลด',p=>{if(im.complete&&im.naturalWidth){const w=rec.width||140,h=rec.height||110;g.drawImage(im,p.x-w/2,p.y-h,w,h)}})}
 readUploaded().forEach(registerUploaded);
 /* ---------- thumbnails (rendered from the real draw code) ---------- */
 const thumbCache = new Map();
 window.VillageRepoAssets.init({ KINDS, kind, getG: () => g, thumbCache, decorW: DECOR_W, render: () => { if (typeof render === 'function') render() } });
 try { window.Prop3D?.init({ KINDS, kind, getG: () => g, thumbCache }) } catch (e) { console.warn('Prop3D', e) }   /* v98.1492 · 3D decoration props */
 /* v98.434 · a catalogue picture finished loading → refresh its tile if the picker is open */
 document.addEventListener('village-kind-ready', ev => { const b = picker?.open && [...picker.querySelectorAll('[data-id]')].find(x => x.dataset.id === ev.detail); if (b) putThumb(b.querySelector('.th'), kindThumb(ev.detail)) });   /* v98.293 · js/village-repo-assets.js */
 let thumbBox = null;
 /* v91.77 · drag handle of a sub-asset sits at the middle of its visible pixels (not at its ground anchor, which can be far from the art, e.g. a long fence) */
 const handleCache = new Map();
 let handleBudget = 0;
 function handleOf(e) {
  const sig = e.key + '|' + JSON.stringify(e.ov || {});
  let h = handleCache.get(sig);
  if (h) return h;
  if (handleBudget-- > 0 && typeof entryThumb === 'function') {
   try {
    thumbBox = null;
    entryThumb(e);
    if (thumbBox) { h = { x: thumbBox.cx, y: thumbBox.cy }; handleCache.set(sig, h); return h }
   } catch (_) {}
  }
  return null
 }
 const hx = e => { const h = handleOf(e); return h ? e.x + h.x : e.x }, hy = e => { const h = handleOf(e); return h ? e.y + h.y : e.y };

 function renderThumb(drawFn, ax, ay, w = 200, h = 164) {
  const big = document.createElement('canvas');
  big.width = big.height = 560;
  const q = big.getContext('2d'),
   main = g;
  g = q;
  try {
   q.translate(280 - ax, 520 - ay);
   drawFn()
  } catch (e) {} finally {
   g = main
  }
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const o = out.getContext('2d');
  let bx = 0,
   by = 0,
   bw = 560,
   bh = 560,
   any = true;
  try {
   const d = q.getImageData(0, 0, 560, 560).data;
   let x0 = 560,
    y0 = 560,
    x1 = -1,
    y1 = -1;
   for (let y = 0; y < 560; y++)
    for (let x = 0; x < 560; x++)
     if (d[(y * 560 + x) * 4 + 3] > 20) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y
     } if (x1 < 0) any = false;
   else {
    bx = x0;
    by = y0;
    bw = x1 - x0 + 1;
    bh = y1 - y0 + 1
   }
  } catch (e) {}
  thumbBox = any ? { cx: bx + bw / 2 - 280, cy: by + bh / 2 - 520 } : null;
  if (any) {
   const sc = Math.min((w - 8) / bw, (h - 8) / bh, 8); // v91.82: fill the frame whatever the source size (no 1.2× cap)
   o.imageSmoothingEnabled = sc < 2.5; // small pixel-art sprites stay crisp when magnified
   o.drawImage(big, bx, by, bw, bh, (w - bw * sc) / 2, (h - bh * sc) / 2, bw * sc, bh * sc)
  }
  return any ? out : null
 }

 function kindThumb(id) {
  if (thumbCache.has(id)) return thumbCache.get(id);
  const c = renderThumb(() => KINDS[id].draw({
   x: 0,
   y: 0
  }), 0, 0);
  if (c) thumbCache.set(id, c);
  return c
 }

 function entryThumb(E) {
  const k = E.ov?.kind;
  if (k && KINDS[k]) return kindThumb(k);
  return renderThumb(() => E.base(g), E.ax, E.ay)
 }
 const miniCache = new Map();

 function miniThumb(E) {
  const sig = E.key + '|' + JSON.stringify(E.ov || {});
  if (miniCache.has(sig)) return cloneCv(miniCache.get(sig));
  const c = entryThumb(E);
  if (c) miniCache.set(sig, c);
  return c ? cloneCv(c) : null
 }

 function cloneCv(c) {
  const n = document.createElement('canvas');
  n.width = c.width;
  n.height = c.height;
  n.getContext('2d').drawImage(c, 0, 0);
  return n
 }

 function putThumb(slot, c) {
  slot.replaceChildren();
  if (c) {
   const im = document.createElement('canvas');
   im.width = c.width;
   im.height = c.height;
   im.getContext('2d').drawImage(c, 0, 0);
   slot.append(im)
  } else slot.textContent = '…'
 }

 /* ---------- picker: visual list of everything that can be placed ---------- */
 let picker = null;
 const thumbQ = []; let thumbBusy = false;
 function pumpThumbs() {
  if (thumbBusy) return;
  thumbBusy = true;
  requestAnimationFrame(function step() {
   const t0 = performance.now();
   while (thumbQ.length && performance.now() - t0 < 12) {
    const b = thumbQ.shift();
    if (!b.isConnected) continue;
    const id = b.dataset.id, slot = b.querySelector('.th');
    putThumb(slot, kindThumb(id));
    if (!thumbCache.has(id)) setTimeout(() => { if (b.isConnected) { thumbCache.delete(id); putThumb(slot, kindThumb(id)) } }, 700)
   }
   if (thumbQ.length) requestAnimationFrame(step); else thumbBusy = false
  })
 }

 function openPicker(title, current, onPick) {
  if (!picker) {
   picker = document.createElement('dialog');
   picker.id = 'aePicker';
   document.body.append(picker)
  }
  const groups = [...new Set(Object.values(KINDS).filter(k => !k.hidden).map(k => k.group))];   /* v98.434 · hidden = legacy kinds kept only so old pieces still draw */
  let tab = 'ทั้งหมด',
   q = '';
  const draw = () => {
   const list = Object.entries(KINDS).filter(([id, k]) => !k.hidden && (tab === 'ทั้งหมด' || k.group === tab) && (!q || k.label.includes(q) || id.includes(q)));
   picker.innerHTML = `<div class="pk-head"><b>${title}</b><input type="search" placeholder="ค้นหา…" value="${q}"></div><div class="pk-tabs">${['ทั้งหมด',...groups].map(gr=>`<button data-tab="${gr}" class="${gr===tab?'on':''}">${gr}</button>`).join('')}</div><div class="grid" style="grid-template-columns:repeat(5,1fr)">${list.map(([id,k])=>`<button data-id="${id}" class="${id===current?'cur':''}"><span class="th"></span><span>${k.label}</span><small>${k.group}</small></button>`).join('')||'<p>ไม่พบ</p>'}</div>`;
   /* v91.75 · thumbnails render lazily: only the tiles scrolled into view, a few per frame (was: every kind at once → long freeze) */
   const io = new IntersectionObserver(es => {
    for (const en of es) if (en.isIntersecting) { io.unobserve(en.target); thumbQ.push(en.target) }
    pumpThumbs()
   }, { root: picker, rootMargin: '200px' });
   picker._io?.disconnect(); picker._io = io;
   picker.querySelectorAll('[data-id]').forEach(b => {
    const slot = b.querySelector('.th');
    if (thumbCache.has(b.dataset.id)) putThumb(slot, thumbCache.get(b.dataset.id)); else { slot.textContent = '…'; io.observe(b) }
    b.onclick = () => {
     picker.close();
     onPick(b.dataset.id)
    }
   });
   picker.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
    tab = b.dataset.tab;
    draw()
   });
         const s = picker.querySelector('input');
   s.oninput = () => {
    q = s.value.trim();
    const pos = s.selectionStart;
    draw();
    const n = picker.querySelector('input');
    n.focus();
    n.setSelectionRange(pos, pos)
   }
  };
  draw();
  picker.showModal();
  picker.querySelector('input').focus()
 }

 /* ---------- copy one place's decoration to other places ---------- */
 function copyTo(src, targets) {
  const b = baseOf(src);
  if (!b) return {
   copied: 0,
   skipped: 0
  };
  const items = [];
  let skipped = 0;
  for (const E of frame.filter(e => e.owner === src && !e.hidden)) {
   const ov = E.ov || {},
    add = data.added.find(a => a.id === E.key),
    kind = ov.kind && KINDS[ov.kind] ? ov.kind : add ? add.kind : nameKind(E.name);
   if (!kind) {
    skipped++;
    continue
   }
   const w = inv(b.mirror ? b.cx * 2 - E.x : E.x, E.y);
   items.push({
    kind,
    du: +(w.u - b.u).toFixed(3),
    dv: +(w.v - b.v).toFixed(3),
    ov: {
     s: ov.s,
     r: ov.r,
     f: ov.f,
     z: ov.z,
     layer: ov.layer
    }
   })
  }
  for (const t of targets) {
   if (t === src || !baseOf(t)) continue;
   for (const E of frame.filter(e => e.owner === t))
    if (!E.key.startsWith('add:')) ovOf(E.key).del = true;
   const gone = data.added.filter(a => a.owner === t).map(a => a.id);
   data.added = data.added.filter(a => a.owner !== t);
   for (const id of gone) delete data.edit[id];
   for (const it of items) {
    const id = 'add:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    data.added.push({
     id,
     owner: t,
     du: it.du,
     dv: it.dv,
     kind: it.kind
    });
    data.edit[id] = {
     ...it.ov
    };
    clean(id)
   }
  }
  return {
   copied: items.length,
   skipped
  }
 }

 function openCopy(src) {
  if (!picker) {
   picker = document.createElement('dialog');
   picker.id = 'aePicker';
   document.body.append(picker)
  }
  const places = locations.filter(o => o.id !== src && o.id !== 'square' && baseOf(o.id));
  picker.innerHTML = `<div class="pk-head"><b>คัดลอกการแต่งของ ${ownerName(src)} ไปที่…</b><button data-x>ปิด (Esc)</button></div><div class="pk-tabs"><button data-all="npc">บ้าน NPC ทั้งหมด</button><button data-all="none">ล้างที่เลือก</button></div>
 <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">${places.map(o=>`<label style="display:flex;gap:8px;align-items:center;background:#132621;border:1px solid #4d6656;border-radius:10px;padding:8px"><input type="checkbox" value="${o.id}"> ${o.name}</label>`).join('')}</div>
 <p style="padding:0 12px;color:#c9d2b8">ของเดิมของสถานที่ปลายทางจะถูกซ่อน แล้วใส่ของชุดเดียวกับต้นทางในตำแหน่งเดียวกัน (กลับด้านให้เองถ้าอาคารหันอีกทาง) · ย้อนกลับได้</p><div class="pk-tabs" style="justify-content:flex-end"><button id="cpGo" style="background:#4f7a3c">คัดลอก</button></div>`;
  picker.querySelector('[data-x]').onclick = () => picker.close();
  picker.querySelectorAll('[data-all]').forEach(b => b.onclick = () => picker.querySelectorAll('input[type=checkbox]').forEach(c => c.checked = b.dataset.all === 'npc' && c.value.startsWith('npc')));
  picker.querySelector('#cpGo').onclick = () => {
   const t = [...picker.querySelectorAll('input:checked')].map(c => c.value);
   if (!t.length) return;
   UX.checkpoint();
   const r = copyTo(src, t);
   UX.persist();
   picker.close();
   render();
   flashStatus('คัดลอก ' + r.copied + ' ชิ้นไป ' + t.length + ' แห่ง' + (r.skipped ? ' · ข้าม ' + r.skipped + ' ชิ้นที่ยังไม่มีภาพแบบเลือกได้' : '') + ' · กด ย้อนกลับ ได้')
  };
  picker.showModal()
 }

 /* ---------- picture list picker (building images, character images) ---------- */
 function openList(title, items, current, onPick, extra = '', onAdd = null) {
  if (!picker) {
   picker = document.createElement('dialog');
   picker.id = 'aePicker';
   document.body.append(picker)
  }
  const groups = [...new Set(items.map(i => i.group))];
  let tab = 'ทั้งหมด';
  const draw = () => {
   const list = items.filter(i => tab === 'ทั้งหมด' || i.group === tab);
   picker.innerHTML = `<div class="pk-head"><b>${title}</b>${onAdd?'<button data-add>＋ เพิ่มภาพ</button>':''}<button data-x>ปิด (Esc)</button></div>${groups.length>1?`<div class="pk-tabs">${['ทั้งหมด',...groups].map(gr=>`<button data-tab="${gr}" class="${gr===tab?'on':''}">${gr}</button>`).join('')}</div>`:''}<div class="grid">${list.map((it,i)=>`<button data-i="${items.indexOf(it)}" class="${it.id===current?'cur':''}"><span class="th"></span><span>${it.label}</span><small>${it.group||''}</small></button>`).join('')}</div>${extra}`;
   picker.querySelectorAll('[data-i]').forEach(b => {
    const it = items[+b.dataset.i],
     slot = b.querySelector('.th'),
     t = it.thumb?.();
    if (t instanceof HTMLCanvasElement) putThumb(slot, t);
    else if (it.src || t) {
     const im = document.createElement('img');
     im.src = it.src || t;
     im.style.cssText = 'max-width:104px;max-height:86px;object-fit:contain';
     slot.replaceChildren(im)
    } else slot.textContent = it.icon || '—';
    b.onclick = () => {
     picker.close();
     onPick(it)
    }
   });
   picker.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
    tab = b.dataset.tab;
    draw()
   });
   picker.querySelector('[data-x]').onclick = () => picker.close();
   const ab = picker.querySelector('[data-add]');
   if (ab) ab.onclick = () => { picker.close(); onAdd() }
  };
  draw();
  picker.showModal()
 }

 function canvasOf(im) {
  if (!im) return null;
  if (im instanceof HTMLCanvasElement) return im;
  if (!im.complete || !im.naturalWidth) return null;
  const c = document.createElement('canvas'),
   sc = Math.min(104 / im.naturalWidth, 86 / im.naturalHeight);
  c.width = Math.max(1, Math.round(im.naturalWidth * sc));
  c.height = Math.max(1, Math.round(im.naturalHeight * sc));
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  return c
 }

 /* v91.65 · houses also list Workshop pictures saved under อาคาร (house-01 …) */
 function buildingChoices(o) {
  const base = buildingChoices0(o);
  if (!isHouse(o)) return base;
  const extra = wkAssets().filter(a => !base.some(c => c.id === a.id)).map(a => ({ id: a.id, label: a.id, group: 'อาคาร (จาก Workshop)', wk: a, thumb: () => canvasOf(wkImg(a.file)) }));
  return [...base, ...extra]
 }
 function buildingChoices0(o) {
  if (isHouse(o)) return [{
   id: 'home',
   label: 'บ้านของเรา',
   group: 'บ้าน'
  }, ...HOUSE_TONES.map((_, i) => ({
   id: 'npc' + i,
   label: 'บ้านแบบ ' + (i + 1),
   group: 'บ้าน'
  }))].map(it => ({
   ...it,
   thumb: () => canvasOf(baseHouseImage(as(o, it.id, it.id !== 'home')))
  }));
  const own = Object.keys(artSpecs).filter(id => images['building_' + id]).map(id => ({
   id,
   label: loc(id)?.name || id,
   group: 'อาคาร',
   thumb: () => canvasOf(images['building_' + id])
  }));
  /* v91.44 · pictures saved from the Object Workshop / Asset Studio under category อาคาร (assets/objects/…) */
  const extra = wkAssets().filter(a => !artSpecs[a.id] || BUILDINGS[a.id] === a.file).filter(a => !own.some(c => c.id === a.id)).map(a => ({ id: a.id, label: a.id, group: 'อาคาร (จาก Workshop)', wk: a, thumb: () => canvasOf(wkImg(a.file)) }));
  return [...own, ...extra]
 }
 const wkCache = {};
 function wkImg(file) { if (!wkCache[file]) { const im = new Image(); im.src = file; wkCache[file] = im } return wkCache[file] }
 function wkAssets() { const list = (window.ASSET_MANIFEST?.assets || []).filter(a => a.category === 'village-map' && a.status !== 'unused' && /^assets\/objects\//.test(a.file || '')); list.forEach(a => wkImg(a.file)); return list }

 /* ---------- panel ---------- */
 const css = document.createElement('style');
 css.textContent = window.VillageAssetCss;
 document.head.append(css);
 const panel = document.createElement('section');
 panel.id = 'assetEdit';
 panel.hidden = true;
 document.body.append(panel);
 const slider = (id, label, v, min, max, step, fmt = x => x) => `<label>${label}<input type="range" data-k="${id}" min="${min}" max="${max}" step="${step}" value="${v}"><output>${fmt(v)}</output></label>`;
 const pct = x => Math.round(x * 100) + '%',
  deg = x => (Math.atan(x) * 180 / Math.PI).toFixed(1) + '°',
  unit = x => (+x).toFixed(1);
 const FMT = {
  s: pct,
  r: x => x + '°',
  layer: x => (x > 0 ? '+' : '') + x,
  sx: pct,
  sy: pct,
  kx: deg,
  ky: deg,
  all: pct,
  npc: pct
 };
 const sec = (id, title, html, def) => `<details class="aeSec" data-sec="${id}" ${(secOpen.has(id) ? secOpen.get(id) : def) ? 'open' : ''}><summary>${title}</summary>${html}</details>`;
  const nudgeHtml = `<div class="row" style="align-items:center"><span>ขยับ 1 ช่องกริด</span><div class="nudge"><span></span><button data-n="0,-2">↑</button><span></span><button data-n="-2,0">←</button><button data-n="0,2">↓</button><button data-n="2,0">→</button></div><small class="sub" style="margin:0">ลากบนแผนที่ก็เข้ากริด · ลูกศร = 1 ช่อง (Shift ×4) · Q สลับ 1×1/2×2</small></div>`;
 let sliding = false;
 // a slider gesture = one undo step; the value is written live, saved when released
 function bindSliders(write, done) {
  panel.querySelectorAll('input[type=range][data-k]').forEach(i => {
   i.oninput = () => {
    if (!sliding) {
     UX.checkpoint();
     sliding = true
    }
    write(i.dataset.k, +i.value, i);
    const f = i.dataset.f ? FMTX[i.dataset.f] : FMT[i.dataset.k];
    i.nextElementSibling.textContent = f ? f(+i.value) : i.value
   };
   i.onchange = () => {
    sliding = false;
    done?.(i.dataset.k);
    UX.persist()
   }
  })
 }
 const FMTX = {
  pct,
  unit
 };
 const act = (sel, fn) => {
  const b = panel.querySelector(sel);
  if (b) b.onclick = fn
 };
 const once = fn => () => {
  UX.checkpoint();
  fn();
  UX.persist();
  render()
 };

 function itemName(E, list) {
  const b = E.ov?.kind && KINDS[E.ov.kind] ? KINDS[E.ov.kind].label : E.label,
   same = list.filter(x => (x.ov?.kind && KINDS[x.ov.kind] ? KINDS[x.ov.kind].label : x.label) === b);
  return same.length > 1 ? b + ' ' + (same.indexOf(E) + 1) : b
 }

 /* v91.57: re-rendering the panel (any click) must not throw the scroll position back to the top: keep it while the same view (place + tab + list/detail) is shown */
 let scrollKey = null;
 let lockRatio = false; try { lockRatio = !!localStorage.getItem('project-a-lock-ratio') } catch (e) {}
 function render() {
  ovVer++;   /* v98.844 · an edit invalidates the cached veil / outline */
  const b0 = panel.querySelector('.body'), key = place ? 'p:' + place.id + ':' + place.tab + ':' + (place.keys?.length ? 1 : 0) : 'm:' + UX.getMode(), top = b0 && scrollKey === key ? b0.scrollTop : 0;
  renderInner();
  scrollKey = key;
  if (top) { const b1 = panel.querySelector('.body'); if (b1) b1.scrollTop = top }
 }
 function renderInner() {
  panel.hidden = !editing || testWalk;
  if (panel.hidden) return;
  if (place) return renderPlace();
  const m = UX.getMode();
  if (m === 'chars') return renderChars();
  if (m === 'road' || m === 'draw') return renderRoads(m);
  renderMap()
 }

 function renderMap() {
  const gates = Village25D.getExits().filter(x => !x.off).map(x => ['exit:' + x.i, gateName(x.i)]);
  panel.innerHTML = `<div class="body"><h3>🗺 หมู่บ้าน</h3><p class="sub">ชี้สถานที่ = เห็นกรอบขาวทั้งแปลง · <b>คลิก</b> = เปิดแก้ในสถานที่นั้น · <b>ลาก</b> = ย้ายทั้งแปลง (ถนนตามไปเอง)</p>
  <b class="sec">สถานที่</b><div class="places">${locations.map(o=>`<button data-open="${o.id}">${o.num??''} ${o.name}</button>`).join('')}</div>
  <b class="sec" style="margin-top:8px">ประตูผจญภัย</b><div class="places">${gates.map(([k,n])=>`<button data-open="${k}">${n}</button>`).join('')}</div><hr>
  <b class="sec">ทั้งแผนที่</b>${slider('blend','รอยต่อพื้นนุ่ม',ROAD_BLEND,0,60,1,x=>x?x+'px':'คม')}
  <div class="row"><button data-click="grid">พื้นที่เดิน</button><button data-click="routes">เส้นทาง</button><button data-click="export">ส่งออกผัง</button><button data-click="import">นำเข้าผัง…</button><button data-click="reset">คืนผังเริ่มต้น</button></div>
  <div class="sub" id="aeConn">${document.getElementById('connection')?.innerHTML||''}</div></div>`;
  panel.querySelectorAll('[data-open]').forEach(b => {
   b.onmouseenter = () => hoverOwner = b.dataset.open;
   b.onmouseleave = () => hoverOwner = null;
   b.onclick = () => enter(b.dataset.open)
  });
  bindTools();
  const i = panel.querySelector('[data-k=blend]');
  if (i) { i.oninput = () => i.nextElementSibling.textContent = +i.value ? i.value + 'px' : 'คม'; i.onchange = () => setRoadBlend(i.value) }
 }

 function bindTools() {
  panel.querySelectorAll('[data-click]').forEach(b => b.onclick = () => {
   document.getElementById(b.dataset.click)?.click();
   setTimeout(render, 50)
  })
 }

 function renderRoads(m) {
  const oldListScroll = panel.querySelector('.items')?.scrollTop || 0;
  const list = UX.roadList ? UX.roadList() : [], sel = UX.selectedRoad ? UX.selectedRoad() : -1, K = UX.ROAD_KINDS || {}, kindOpts = cur => Object.entries(K).map(([k, n]) => `<option value="${k}" ${cur===k?'selected':''}>${n}</option>`).join('');
  const RS = UX.roadStyleGet ? UX.roadStyleGet() : { main: 1, lane: 1, edge: 0 }, selR = list.find(r => r.i === sel);
  if (selR) {   /* v95.15 · a road is selected → edit only that road */
   const nm = String(selR.label || ('เส้นที่ ' + (selR.i + 1)));
   panel.innerHTML = `<div class="body"><h3>🛣 แก้ถนนเส้นนี้</h3><p class="sub"><b>${nm}</b> · ปรับเฉพาะเส้นนี้ ไม่กระทบเส้นอื่น · เส้นที่เลือกไฮไลท์สีทองบนแผนที่ · ลากจุดสีทองเพื่อดัดเส้น</p>
   <div class="row"><button id="rBack">← กลับไปภาพรวมถนนทั้งหมด</button><button data-click="townRoadDelete">ลบเส้นนี้</button></div>
   <label class="sel">ชนิด/พื้นถนนเส้นนี้<select data-rk="${selR.i}">${kindOpts(selR.kind)}</select></label>
   <p class="sub">ถนนหลัก = กว้าง ปูหิน · ทางย่อย = แคบ · ทางออก = ดินนอกหมู่บ้าน</p>
   ${slider('rsOne','ความกว้างเส้นนี้',Math.round(UX.roadCells(selR.i)*2)/2,.5,12,.5,x=>x+' ช่อง')}
   <p class="sub">1 ช่อง = 1 ช่องกริด · ปรับทีละครึ่งช่อง · คลิกขวาที่เส้นก็ปรับได้</p></div>`;
  } else
  {
  panel.innerHTML = `<div class="body"><h3>🛣 ถนน</h3><p class="sub">ลากพื้นว่าง = วาดเส้นใหม่ · ลากจุด = ย้ายเฉพาะจุดนั้น (Shift = แนวตรง) · คลิกเส้น = เลือก แล้วลากเพื่อย้ายทั้งเส้น · <b>คลิกขวา</b>ที่จุดหรือเส้น = เมนู · Space + ลาก หรือปุ่มซ้ายล่าง = เลื่อนแผนที่ · ถนนสีแดง = ทับสถานที่ (ถูกตัดออก) · ⚠ = สถานที่ที่เดินไปไม่ถึงหลังแก้ถนน</p>
  ${true?`<label class="sel">ชนิดถนนที่จะวาด<select id="rDrawKind">${kindOpts(UX.drawKind?.())}</select></label>`:''}
  <b class="sec">ถนนทั้งหมด (${list.length})</b><div class="items" style="max-height:220px">${list.map(r=>`<div style="display:flex;gap:4px;align-items:center"><button data-road="${r.i}" title="เลือกเพื่อไฮไลท์บนแผนที่" style="flex:1;text-align:left;white-space:normal;line-height:1.3;${r.i===sel?'background:#e5c06b;color:#1b302a;outline:2px solid #fff4a8':''}">${r.label||((UX.ROAD_KINDS?.[r.kind]||r.kind)+' '+(r.i+1))}<small style="display:block;opacity:.75">${r.points} จุด · คลิกเพื่อไฮไลท์</small></button><select data-rk="${r.i}" title="ชนิดถนน" style="width:150px">${kindOpts(r.kind)}</select><button data-rdel="${r.i}" title="ลบเส้นนี้">✕</button></div>`).join('')||'<p class="sub">ยังไม่มีถนน · ลากบนพื้นว่างเพื่อวาด แล้วลากบนแผนที่</p>'}</div>
  <div class="row"><button data-click="townRoadDelete" ${sel<0?'disabled':''}>ลบถนนที่เลือก</button><button id="rClear">ลบถนนทั้งหมด (วาดเองใหม่)</button></div>
  <div class="row"><button data-click="townRoadReset">สร้างถนนอัตโนมัติใหม่</button></div><hr>
  <b class="sec">ความกว้างถนน (ทั้งหมด)</b>
  ${slider('rsMain','ถนนหลัก',Math.round(UX.kindCells('main')*2)/2,Math.ceil(UX.baseCells('main')*.8)/2,Math.floor(UX.baseCells('main')*5)/2,.5,x=>x+' ช่อง')}${slider('rsLane','ทางย่อย',Math.round(UX.kindCells('lane')*2)/2,Math.ceil(UX.baseCells('lane')*.8)/2,Math.floor(UX.baseCells('lane')*5)/2,.5,x=>x+' ช่อง')}${slider('rsEdge','ขอบถนน (หนาขึ้น/ข้าง)',RS.edge,-12,60,1,x=>(x>0?'+':'')+x+'px')}
  ${selR?`<b class="sec">เฉพาะเส้นที่เลือก</b>${slider('rsOne','ความกว้างเส้นนี้',Math.round(UX.roadCells(selR.i)*2)/2,.5,12,.5,x=>x+' ช่อง')}<p class="sub">ถนนที่เลือกคูณจากค่าทั้งหมดด้านบน · 100% = ตามปกติ</p>`:'<p class="sub">เลือกถนนจากรายการด้านบนเพื่อปรับความกว้างเฉพาะเส้น</p>'}
  ${slider('blend','รอยต่อพื้นนุ่ม',ROAD_BLEND,0,60,1,x=>x?x+'px':'คม')}<p class="sub">ความกว้างที่ลายพื้นต่างชนิดค่อย ๆ ผสมกัน (0 = ขอบคม)</p>
  <label class="sel">ทรงถนน<select id="rShape"><option value="square" ${ROAD_SHAPE==='square'?'selected':''}>เหลี่ยมตามกริด</option><option value="round" ${ROAD_SHAPE==='round'?'selected':''}>มน</option></select></label>
  <p class="sub">พื้นทางเข้าของแต่ละสถานที่: คลิกสถานที่ → แท็บทางเข้า</p></div>`;
  }
  const roadItems = panel.querySelector('.items'); if (roadItems) roadItems.scrollTop = oldListScroll;
  bindTools();
  /* v95.15: sliders move the road live while dragging (the layout is saved on release) */
  for (const [id, live] of [['rsMain', v => UX.roadLive.style({ main: v / UX.baseCells('main') })], ['rsLane', v => UX.roadLive.style({ lane: v / UX.baseCells('lane') })], ['rsEdge', v => UX.roadLive.style({ edge: v })], ['rsOne', v => UX.roadLive.width(sel, UX.cellsToW(sel, v))]]) {
   const el = panel.querySelector('[data-k=' + id + ']'); if (!el) continue;
   const f = id === 'rsEdge' ? x => (x > 0 ? '+' : '') + x + 'px' : x => x + ' ช่อง';
   let began = false, tm = 0;
   el.oninput = () => { el.nextElementSibling.textContent = f(+el.value); if (!began) { began = true; UX.roadLive.begin() } clearTimeout(tm); tm = setTimeout(() => live(+el.value), 40) };
   el.onchange = () => { clearTimeout(tm); if (!began) UX.roadLive.begin(); began = false; live(+el.value); UX.roadLive.commit(); render() }
  }
  panel.querySelector('#rBack')?.addEventListener('click', () => { UX.selectRoad(-1); render() });

  panel.querySelectorAll('[data-road]').forEach(b => b.onclick = () => { UX.selectRoad(+b.dataset.road); render() });
  panel.querySelectorAll('[data-rk]').forEach(s2 => s2.onchange = () => { UX.setRoadKind(+s2.dataset.rk, s2.value); render() });
  panel.querySelectorAll('[data-rdel]').forEach(b => b.onclick = () => { UX.deleteRoad(+b.dataset.rdel); render() });
  act('#rClear', () => { if (window.confirm('ลบถนนทั้งหมด แล้ววาดเองใหม่?\n(พื้นทางเข้าของแต่ละสถานที่ยังอยู่)')) { UX.clearRoads(); render() } });
  const dk = panel.querySelector('#rDrawKind'); if (dk) dk.onchange = () => UX.setDrawKind(dk.value);
  const sh = panel.querySelector('#rShape'); if (sh) sh.onchange = () => setRoadShape(sh.value);
  const i = panel.querySelector('[data-k=blend]');
  if (i) { i.oninput = () => i.nextElementSibling.textContent = +i.value ? i.value + 'px' : 'คม'; i.onchange = () => setRoadBlend(i.value) }
 }


 function renderChars() {
  const list = castList();
  if (selChar && !list.some(c => c.k === selChar)) selChar = null;
  const thumbOf = c => castOf(c.k)?.img || (c.k === 'hero' && typeof TACTICS_SPRITES !== 'undefined' ? TACTICS_SPRITES.directions?.SE?.idle?.src || '' : '');
  let html = `<div class="body"><h3>👤 ตัวละครในหมู่บ้าน</h3><p class="sub">ค่าในหน้านี้ใช้เฉพาะแผนที่หมู่บ้าน · คลิกตัวละครบนแผนที่ (ตอนนี้หยุดยืนนิ่ง) หรือเลือกจากรายการ</p>
  ${slider('all','ขนาดตัวละครทั้งแผนที่',window.MapScale?MapScale.get('village'):(+data.cast.all||1),.4,2.5,.05,pct)}
  <div class="items">${list.map(c=>`<button data-c="${c.k}" class="${c.k===selChar?'on':''}"><span class="mini">${thumbOf(c)?`<img src="${thumbOf(c)}">`:'🧑'}</span><span style="flex:1">${c.name}${c.role?` <small>· ${c.role}</small>`:''}</span><small>${castOf(c.k)?.img?'เปลี่ยนภาพ':''}${castOf(c.k)?.s&&castOf(c.k).s!==1?' '+pct(castOf(c.k).s):''}</small></button>`).join('')}</div>`;
  if (selChar) {
   const c = castOf(selChar) || {},
    name = list.find(x => x.k === selChar).name,
    art = CAST_ART.find(a => a.id === c.img);
   html += `<hr><b class="sec">${name}</b><div class="art"><span class="th">${thumbOf({k:selChar})?`<img src="${thumbOf({k:selChar})}">`:'ภาพเดิม (วาดด้วยโค้ด)'}</span><div><div class="row" style="margin:0 0 6px"><button id="cSwap">เปลี่ยนภาพ…</button></div>${c.img?`<button id="cOrig">ใช้ภาพเดิม</button><p class="sub" style="margin:6px 0 0">${art?.label||''}</p>`:''}</div></div>
   ${c.img?`<label class="chk"><input type="checkbox" id="cFlip" ${c.flip?'checked':''}> กลับด้านภาพ</label>`:''}
   <div class="row"><button id="cReset">ค่าเริ่มต้นของตัวนี้</button></div>`
  }
  panel.innerHTML = html + '</div>';
  panel.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
   selChar = b.dataset.c;
   render()
  });
  const cs = k => data.cast[k] && typeof data.cast[k] === 'object' ? data.cast[k] : (data.cast[k] = {});
  bindSliders((k, v) => {
   if (k === 'all') { if (window.MapScale) MapScale.set('village', null, v); data.cast.all = v }
  }, () => {
   tidyCast();
   render()
  });
  act('#cSwap', () => openList('ภาพของ ' + list.find(x => x.k === selChar).name, CAST_ART, castOf(selChar)?.img, it => {
   UX.checkpoint();
   const c = cs(selChar);
   c.img = it.id;
   if (it.back) c.back = it.back;
   else delete c.back;
   UX.persist();
   render()
  }));
  act('#cOrig', once(() => {
   const c = cs(selChar);
   delete c.img;
   delete c.back;
   delete c.flip;
   tidyCast()
  }));
  act('#cReset', once(() => {
   delete data.cast[selChar];
   tidyCast()
  }));
  const f = panel.querySelector('#cFlip');
  if (f) f.onchange = once(() => {
   cs(selChar).flip = f.checked || undefined;
   tidyCast()
  })
 }

 function tidyCast() {
  if (data.cast.all === 1) delete data.cast.all;
  for (const [k, v] of Object.entries(data.cast)) {
   if (k === 'all' || !v || typeof v !== 'object') continue;
   for (const f of Object.keys(v))
    if (v[f] == null || f === 's' && v[f] === 1 || v[f] === false) delete v[f];
   if (!Object.keys(v).length) delete data.cast[k]
  }
 }

 function renderPlace() {
  const id = place.id,
   o = loc(id),
   framed = hasFrame(o),
   items = frame.filter(e => e.owner === id);
  if (!o && place.tab !== 'items') place.tab = 'items';
  if (place.tab === 'frame' || place.tab === 'entry' || place.tab === 'lead') place.tab = 'building';   /* v98.873 · the 🛣 ถนนทางเข้า tab is gone too (its code below is unreachable) */
     /* v98.836 · the 🚪 ทางเข้า tab (yellow / green cells) is gone */
  place.keys = place.keys.filter(k => items.some(e => e.key === k));
  const tabs = [
   ['building', '🏠 อาคาร', !!o],
   ['items', '🪴 ของย่อย ' + items.length, true]
  ];
  if(id==='inn' && fernInn() && iron) tabs.push(['iron','รั้ว 3D',true]);
  const changed = snapOf() !== place.before;
  panel.innerHTML = `<div class="head"><h3>${ownerName(id)}<span class="chip">${changed?'แก้แล้ว':'กำลังแก้'}</span></h3><p class="sub" style="margin:0">ที่อื่นถูกล็อกไว้ · ✓ เสร็จ = เก็บทั้งสถานที่ · ยกเลิก = คืนทั้งสถานที่</p>
  <div class="tabs">${tabs.map(([t,l,on])=>`<button data-tab="${t}" class="${place.tab===t?'on':''}" ${on?'':'disabled'}>${l}</button>`).join('')}</div></div>
  <div class="body" id="peBody"></div>
  <div class="foot" style="${place.tab==='iron'?'margin-bottom:54px':''}"><button class="reset" id="peReset" title="คืนค่าทั้งหมดของสถานที่นี้">⟲</button><button class="reset" id="peRef" title="วางตัวละครที่จุดทางเข้า เพื่อเทียบสเกลประตูกับตัวละคร" style="${refChar?'background:#e6c46a;color:#2a2113':''}">👤</button><button class="ok" id="peOk">✓ เสร็จ <small>Enter</small></button><button class="cancel" id="peCancel">ยกเลิก <small>Esc</small></button></div>`;
  panel.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
   if(fenceState)fenceState.from=null;
   place.tab = b.dataset.tab;
   if(place.tab==='iron'){
    const base=baseOf(id),p=toScreen(base,0,0),side=Math.max(0,cv.getBoundingClientRect().right-panel.getBoundingClientRect().left);
    zoom=Math.max(.35,Math.min(1.35,(W-side-40)/(scale*1250),(H-100)/(scale*850)));
    focusOn(p.x,p.y-76);pan.x-=side/2;
   }
   if (b.dataset.tab !== 'items') place.keys = [];
   render()
  });
  act('#peOk', () => leave(true));
  act('#peCancel', () => leave(false));
  act('#peReset', resetPlace);
  act('#peRef', () => { refChar = !refChar; render() });
  const body = panel.querySelector('#peBody');
  ({
   iron: ironTab,
   building: tabBuilding,
   frame: tabFrame,
   items: tabItems,
   lead: tabLead
  })[place.tab](body, o, items);
  panel.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
   const [x, y] = b.dataset.n.split(',').map(Number);
   if (place.keys.length) nudgeGrid(Math.sign(x), Math.sign(y), 1);
   else nudge(x, y)
  })
 }

 /* footprint panel: the ground area this place claims on the grid (blue tiles on the map) */
 function fpHtml(o) {
  /* v98.907 · back in the building tab as "ขนาดฐาน" (the dashed yellow frame on the map): since v98.835 it no longer blocks walking (that is the 🟥 red frame's job) — it is only the plot that the place sits on (frontage, what belongs to the place, where pieces snap) */
  const f = window.VillageFootprint?.fpOf(o);
  if (!f) return '';
  const custom = window.VillageFootprint.isCustom(o), se = o.facing === 'SE';
  const edge = (k, label) => `<div class="row" style="align-items:center;margin:2px 0"><span style="min-width:74px">${label} ${f[k]}</span><button data-fp="${k},-1">−1</button><button data-fp="${k},-0.5">−½</button><button data-fp="${k},-0.25">−¼</button><button data-fp="${k},0.25">+¼</button><button data-fp="${k},0.5">+½</button><button data-fp="${k},1">+1</button></div>`;
  return `<b class="sec">📐 ขนาดฐาน (กรอบเส้นประเหลือง)${custom ? ' · ปรับเอง' : ' · อัตโนมัติ'}</b>
  <p class="sub">กรอบเส้นประเหลืองบนแผนที่ = แปลงพื้นที่ที่สถานที่นี้ตั้งอยู่ (หน่วย = ช่องกริด) · ปรับทีละขอบหรือทั้งกรอบ · ไม่ได้บล็อกการเดิน (ใช้ 🟥 กรอบแดงสำหรับบล็อกเดิน)</p>
  ${edge('u0', se ? 'ซ้าย(หลัง)' : 'ซ้าย')}${edge('u1', se ? 'ขวา(หน้า)' : 'ขวา')}${edge('v0', 'หลัง')}${edge('v1', 'หน้า')}
  <div class="row"><button data-fpa="-1">บีบทั้งกรอบ −1</button><button data-fpa="-0.5">บีบทั้งกรอบ −½</button><button data-fpa="0.5">ขยายทั้งกรอบ +½</button><button data-fpa="1">ขยายทั้งกรอบ +1</button></div>
  <div class="row"><button id="fpFit" title="หดทั้ง 4 ขอบเข้าหาแถวกริดนอกสุดที่ยังมีพิกเซลภาพทับอยู่">🧲 หดพอดีภาพ</button><button id="fpAuto"${custom ? '' : ' disabled'}>คืนค่าอัตโนมัติ</button></div><p class="sub">🧲 หดพอดีภาพ = หดทั้ง 4 ขอบเข้าหาแถวกริดนอกสุดที่ยังมีภาพทับ</p>
`;
 }
 function bindFp(body, o) {
  const F = window.VillageFootprint;
  if (!F) return;
  const set = fp => { UX.checkpoint(); UX.setFootprint(o, fp); UX.refresh(); UX.persist(); render() };
  body.querySelectorAll('[data-fp]').forEach(b => b.onclick = () => { const [k, d] = b.dataset.fp.split(','); set(F.nudgeEdge(F.fpOf(o), k, +d)) });
  body.querySelectorAll('[data-fpa]').forEach(b => b.onclick = () => set(F.nudgeAll(F.fpOf(o), +b.dataset.fpa)));
  act('#fpFit', () => { UX.checkpoint(); if (UX.fitFootprint(o)) { UX.persist(); render() } });
  act('#fpAuto', () => set(null))
 }
 function tabBuilding(body, o) {
  const t = data.buildings[o.id] || {},
   choices = o.id === 'square' ? [] : buildingChoices(o),
   cur = choices.find(c => c.id === (t.art || o.id)) || choices.find(c => c.id === (isHouse(o) ? (o.npc ? o.id : 'home') : o.id));
  body.innerHTML = `${choices.length?`<div class="art"><span class="th" id="bThumb"></span><div><div class="row" style="margin:0 0 6px"><button id="bSwap">เปลี่ยนภาพ…</button></div>${t.art&&t.art!==o.id?'<button id="bOrig">ใช้ภาพเดิม</button>':''}<p class="sub" style="margin:6px 0 0">${cur?.label||''}</p></div></div>`:''}
  ${o.id!=='square'?`<div class="row"><button id="bFacing">หันหน้า: ${o.facing==='SE'?'↘ SE':'↙ SW'} ⇄</button><button id="bFlip">${o.flipArt?'✓ ':''}พลิกภาพ ซ้าย↔ขวา</button></div><div class="row"><button id="bDetail" title="ระบายกรอบฟ้า (กรอบเรียงลำดับ) ให้เป็นรูปตัวสถานที่จริง เช่น เฉลียง/ปีกยื่น แล้วลากคนทดสอบว่าบัง/โดนบังถูกไหม">🔍 แก้ละเอียด… (กรอบบัง ${t.zo?.length?'ระบายแล้ว':'ยังเป็นกรอบแปลง'})</button></div>`:''}
  ${slider('kx','Base Slope · ความลาดฐาน',t.kx||0,-.6,.6,.005,FMT.kx)}<p class="sub">Base Slope เปลี่ยนแนวฐานโดยไม่ทำให้เส้นตั้งของอาคารเอียง</p>${nudgeHtml}
  ${o.id!=='square'?(() => { const w0 = wkSharpOf(o), eff = o.sharp?.amt ?? w0?.amt ?? (window.TownArt?.sharpOn?.() ? TownArt.sharpAmt() : 0), md = o.sharp?.px != null ? (o.sharp.px ? 'px' : 'soft') : 'def'; return `<b class="sec">🔍 ความคมชัดภาพนี้</b>${slider('sa','ความคม (unsharp)',eff,0,2,.05,x=>(+x).toFixed(2))}<label class="sel">ขยายพิกเซล<select id="sMode"><option value="def" ${md==='def'?'selected':''}>ตามค่าเริ่มต้น${w0?' (จาก Workshop)':''}</option><option value="soft" ${md==='soft'?'selected':''}>นุ่ม — ปรับขนาดเนียน + คม</option><option value="px" ${md==='px'?'selected':''}>คมพิกเซล — ขยายแบบไม่เบลอ</option></select></label><div class="row"><button id="sReset"${o.sharp?'':' disabled'}>⟲ ใช้ค่าเริ่มต้น${w0?'ของภาพ':''}</button></div><p class="sub">ปรับเฉพาะสถานที่นี้ · ค่าเริ่มต้นมาจากที่ตั้งไว้ใน Workshop หรือสวิตช์ ✨ คมชัด</p><b class="sec">🌿 ผสมกับพื้น</b>${slider('bf','ความนุ่มของขอบพื้น',o.blend?.f ?? wkBlendOf(o)?.f ?? 0,0,100,1,x=>x)}${slider('bt','ปรับโทนเข้าฉาก (ลดสว่าง/สี)',o.blend?.t ?? wkBlendOf(o)?.t ?? 0,0,1,.05,x=>(+x).toFixed(2))}<div class="row"><button id="bReset"${o.blend?'':' disabled'}>⟲ ใช้ค่าเริ่มต้น</button></div><p class="sub">ขอบพื้นนุ่ม = ขอบดินด้านล่างของภาพจางเข้าหาหญ้า · ปรับโทน = ภาพไม่สว่าง/สดเกินพื้นหลัง</p>` })():''}
  ${fpHtml(o)}
  <b class="sec">ชั้น (layer)</b>${zRow('bz','ชั้นอาคาร',t.z||0,'เทียบกับของย่อยในสถานที่นี้ · ของย่อยที่เลขมากกว่าจะทับอาคาร')}${zRow('pz','ชั้นทั้งสถานที่',t.pz||0,'อาคาร+ของย่อยทั้งชุด เทียบกับสถานที่อื่น · 0 = ตามความลึก')}
  <p class="sub">ป้ายชื่อ: ลากป้ายบนแผนที่ไปวางได้${o.label?' · <a href="#" id="bLabel" style="color:#9ff3f5">คืนตำแหน่งป้าย</a>':''}</p>
  ${o.id!=='square'?`<b class="sec">👤 เงาตัวละครเทียบขนาด</b>
  <div class="row"><label class="chk"><input type="checkbox" id="bRef" ${refChar?'checked':''}> แสดงเงาตัวละคร (ขนาดจริงในแมพนี้ · ลากบนแผนที่เพื่อขยับ)</label></div>
  ${refChar?`<div class="row"><button id="bRefSolid">${refSolid?'แสดงเป็นเงา':'แสดงตัวจริง'}</button><button id="bRefHome">กลับไปจุดทางเข้า</button></div>`:''}`:''}
  ${o.id!=='square'&&!isHouse(o)?`<b class="sec">✏️ แก้ไขภาพ (เฉพาะแมพนี้)</b>
  ${slider('sx','ความกว้าง',t.sx??1,.2,6,.01,FMT.sx)}${slider('sy','ความสูง',t.sy??1,.2,6,.01,FMT.sy)}${slider('lx','เอียงเส้นตั้ง (ล้มซ้าย/ขวา)',t.lx||0,-.6,.6,.005,FMT.kx)}
  <div class="row"><button id="bLock" title="เปิดแล้วเลื่อนแกนไหนก็ได้ อีกแกนจะขยับตามสัดส่วนเดิมพร้อมกัน" style="${lockRatio?'background:#e6c46a;color:#2a2113;font-weight:800':''}">${lockRatio?'🔒':'🔓'} ล็อกสัดส่วน (ปรับสองแกนพร้อมกัน)</button><button id="bSq" title="ทำให้ กว้าง = สูง (ค่าเฉลี่ย) ครั้งเดียว">ทำเป็น 1:1</button><button id="bRatio" title="ทำให้ภาพกลับสัดส่วนจริงของไฟล์">สัดส่วนเดิม 100%</button></div>
  <p class="sub">Base Slope ด้านบน = ปรับความลาดของฐาน · แก้ที่นี่มีผลกับแมพนี้เท่านั้น จนกว่าจะกดปุ่มล่าง</p>
  <div class="row"><button id="bBake" style="background:#e6c46a;color:#2a2113;font-weight:800" ${(t.sx!=null||t.sy!=null||t.kx||t.lx)?'':'disabled'}>⬆ ส่งกลับไปอัพเดทภาพต้นฉบับ</button></div>
  <p class="sub">อบการยืด/เอียงลงในไฟล์ภาพ (${BUILDINGS[t.art||o.id]||'?'}) แล้ว push ทับ · ทุกที่ที่ใช้ภาพนี้จะเปลี่ยนตาม</p>`:''}
  <div style="color:#ffd84d;font-weight:800;margin:10px 0 4px">ยืดเฉียง · ตรวจกรอบภาพ</div>
  <label class="chk"><input type="checkbox" id="bBounds" ${(t.bounds??true)?'checked':''}> แสดงกรอบประของภาพขณะยืด</label>
  <p class="sub">กรอบเหลือง = ขอบเขตภาพหลังยืด · ปิดได้เมื่อต้องการดูภาพจริง</p>
  <div class="row"><button id="bReset">คืนค่าอาคารนี้</button>${isHouse(o)?'<button id="bAll">ใช้ขนาด/มุมนี้กับบ้านทุกหลัง</button>':''}</div>
  ${o.id!=='square'?'<div class="row"><button id="bDelPlace" style="color:#ff9d8f;border-color:#ff9d8f">🗑 ลบสถานที่นี้</button></div><p class="sub">ลบพร้อมแมพย่อยของที่นี่'+(o.custom?' · ลบแล้วย้อนกลับไม่ได้':' · สถานที่ดั้งเดิมคืนได้ด้วยปุ่ม ↩ คืนสถานที่ (ของที่แก้ไว้จะหาย)')+'</p>':''}`;
  act('#bDelPlace', () => {
   if (!window.confirm('ลบสถานที่ “' + o.name + '” พร้อมแมพย่อย?\n(ลบอาคาร ของย่อยทั้งหมดในที่นี้ และเอาออกจากเส้นทาง NPC' + (o.custom ? ' · ย้อนกลับไม่ได้' : ' · คืนสถานที่ดั้งเดิมได้ภายหลัง') + ')')) return;
   UX.removePlace(o.id)
  });
  const th = body.querySelector('#bThumb');
  if (th) {
   const c = cur?.thumb?.();
   putThumb(th, c);
   if (!c) setTimeout(() => putThumb(th, cur?.thumb?.()), 600)
  }
  bindFp(body, o);
  m3dSection(body, o);
  act('#bSwap', () => openList('เปลี่ยนภาพ ' + o.name, choices, cur?.id, it => {
   UX.checkpoint();
   if (it.wk && !artSpecs[it.id]) { data.assets.push({ id: it.id, name: it.label, w: Math.max(30, Math.round((window.AssetSize?.startWidth(it.wk.file, 'village', it.wk.mapW || 380) || 380) / 2)), bld: 1, file: it.wk.file, ...(it.wk.mapFx ? { fx: it.wk.mapFx, fy: it.wk.mapFy } : Array.isArray(it.wk.pivot) && it.wk.pivot[0] > 0 && it.wk.pivot[0] < 1 && it.wk.pivot[1] > 0 && it.wk.pivot[1] <= 1 ? { fx: it.wk.pivot[0], fy: it.wk.pivot[1] } : {}) }); registerAssets() }
   const b = data.buildings[o.id] || (data.buildings[o.id] = {});
   if (it.id === o.id || !o.npc && it.id === 'home' && o.id === 'home') delete b.art;
   else b.art = it.id;
   for (const k of ['sx', 'sy', 'kx', 'lx']) delete b[k]; // v91.46: a new picture starts from its own proportions
   if (!Object.keys(b).length) delete data.buildings[o.id];
   UX.persist();
   render()
  }, '', () => window.AssetRequest?.open({ preset: 'building', place: o.id, placeName: o.name, current: cur?.id, cu: Math.max(2, Math.round(o.w * 2)), cv: Math.max(2, Math.round(o.d * 2)), facing: o.facing })));
  const bset = (k, d) => { const b = data.buildings[o.id] || (data.buildings[o.id] = {}); b[k] = clampN((b[k] || 0) + d, -20, 20); if (!b[k]) delete b[k]; if (!Object.keys(b).length) delete data.buildings[o.id] };
  bindZ('bz', d => bset('z', d));
  bindZ('pz', d => bset('pz', d));
  act('#bOrig', once(() => {
   delete data.buildings[o.id].art;
   if (!Object.keys(data.buildings[o.id]).length) delete data.buildings[o.id]
  }));
  act('#bFacing', () => {
   selected = o.id;
   document.getElementById('facing').click();
   render()
  });
  act('#bDetail', () => window.PieceDetail?.open('bld:' + o.id));
  act('#bFlip', () => {
   selected = o.id;
   document.getElementById('flipArt').click();
   render()
  });
  { const r = body.querySelector('#bRef'); if (r) r.onchange = () => { refChar = r.checked; render() } }
  act('#bRefSolid', () => { refSolid = !refSolid; render() });
  act('#bRefHome', () => { refPos = null; render() });
  act('#bLock', () => { lockRatio = !lockRatio; try { localStorage.setItem('project-a-lock-ratio', lockRatio ? '1' : '') } catch (e) {} render() });
  act('#bSq', once(() => { const b = data.buildings[o.id] || (data.buildings[o.id] = {}); const m = ((b.sx ?? 1) + (b.sy ?? 1)) / 2; b.sx = m; b.sy = m }));
  act('#bRatio', once(() => { const b = data.buildings[o.id]; if (b) { delete b.sx; delete b.sy; delete b.kx; delete b.lx; if (!Object.keys(b).length) delete data.buildings[o.id] } }));
  act('#bBake', () => bakeBuilding(o));
  act('#bLabel', once(() => delete o.label));
  act('#bReset', once(() => {
   const a = data.buildings[o.id]?.art;
   delete data.buildings[o.id];
   if (a) data.buildings[o.id] = {
    art: a
   }
  }));
  act('#bAll', once(() => {
   const src = data.buildings[o.id] || {};
   for (const x of locations)
    if (isHouse(x) && x.id !== o.id) {
     const keep = data.buildings[x.id] || {},
      n = {};
     for (const k of ['sx', 'sy', 'kx'])
      if (src[k] != null) n[k] = src[k];
     for (const k of ['dx', 'dy', 'art'])
      if (keep[k] != null) n[k] = keep[k];
     if (Object.keys(n).length) data.buildings[x.id] = n;
     else delete data.buildings[x.id]
    } flashStatus('ใช้ขนาด/มุมเดียวกันกับบ้านทุกหลังแล้ว · กด ย้อน ได้')
  }));
  body.querySelector('#bBounds').onchange = e => {
   const b = data.buildings[o.id] || (data.buildings[o.id] = {});
   b.bounds = e.target.checked;
   UX.persist();
   render()
  };
  act('#sReset', once(() => { delete o.sharp }));
  act('#bReset', once(() => { delete o.blend }));
  const sm = panel.querySelector('#sMode'); if (sm) sm.onchange = once(() => { const v = sm.value, cur0 = { ...(o.sharp || {}) }; if (v === 'def') delete cur0.px; else cur0.px = v === 'px'; if (cur0.amt == null && cur0.px == null) delete o.sharp; else o.sharp = cur0 });
  bindSliders((k, v) => {
   if (k === 'sa') { o.sharp = { ...(o.sharp || {}), amt: v }; return }
   if (k === 'bf' || k === 'bt') { o.blend = { f: o.blend?.f ?? wkBlendOf(o)?.f ?? 0, t: o.blend?.t ?? wkBlendOf(o)?.t ?? 0, [k === 'bf' ? 'f' : 't']: v }; return }
   const b = data.buildings[o.id] || (data.buildings[o.id] = {});
   if (lockRatio && (k === 'sx' || k === 'sy')) { // v91.57: both axes move together, keeping their ratio
    const q = k === 'sx' ? 'sy' : 'sx', f = (b[k] ?? 1) ? v / (b[k] ?? 1) : 1, nq = Math.max(.2, Math.min(6, (b[q] ?? 1) * f));
    b[q] = nq;
    const el = panel.querySelector('input[data-k="' + q + '"]'); if (el) { el.value = nq; if (el.nextElementSibling) el.nextElementSibling.textContent = FMT[q](nq) }
    if (Math.abs(nq - 1) < 1e-9) delete b[q]
   }
   b[k] = v;
   if (Math.abs(v - (k === 'kx' || k === 'lx' ? 0 : 1)) < 1e-9) delete b[k];
  }, k => { if (k === 'sx' || k === 'sy') buildingRec(o.id) })   /* v98.577 · the building's width next to the hero is stored */
 }

 /* v91.46 · bake this map's stretch/tilt of a building picture into its file, push it, and reset the per-map edit */
 /* ---------- v98.1477 · 3D buildings (js/building-3d.js) ----------
    A building whose picture was rendered from a 3D model knows its model: the red / blue frames are rebuilt from the model's boxes
    through the picture's real transform in this editor (size · flip · facing · art offsets), and the model can be rendered again
    in another direction, or a new .glb imported, right here (WebGL). */
 const B3 = () => window.Building3D;
 const ATLAS_HOME = 'assets/village-town/3d/';   /* v98.1492 · where kit / prop models and their shared atlas folder agrenor-atlas-v1/ live (decided with the kit thread, 16 Dec) */
 const artIdOf = o => data.buildings[o.id]?.art || o.id;
 const siteMem = new Map();   /* site.json of a model rendered in this session, before its push reaches the web copy */
 function modelOf(o) {
  if (!B3() || !o || o.id === 'square' || (isHouse(o) && !wkArtOf(o))) return null;
  const id = artIdOf(o), a = data.assets.find(x => x.id === id && x.m3d);
  if (a) return { id, name: a.name, ...a.m3d };
  return B3().BUILTIN[id] ? { id, ...B3().BUILTIN[id] } : null;
 }
 /* where the picture lands: the transform + rect of the drawImage call that draws it (captured, nothing is painted) */
 function drawnArt(o) {
  const im = images['building_' + artIdOf(o)];
  if (!im?.naturalWidth) return null;
  let hit = null;
  g.save();
  try {
   g.setTransform(1, 0, 0, 1, 0, 0);
   g.drawImage = function(...a) { if (!hit && a.length >= 5) { const n = a.length; hit = { m: g.getTransform(), x: a[n - 4], y: a[n - 3], w: a[n - 2], h: a[n - 1] } } };
   drawB(o);
  } finally { delete g.drawImage; g.restore() }
  return hit;
 }
 function modelMatrix(o, m) {
  const d = drawnArt(o), p = project(0, 0);
  return d ? B3().siteToLocal(m.cam, d, center(o), { x0: p.x, y0: p.y }) : null;
 }
 const sigOf = A => A.map(x => x.toFixed(3)).join(',');
 async function siteOf(m) { return siteMem.get(m.site) || await B3().loadSite(m.site) }
 /* red frame (zb) = every model box · blue frame (zo, only when asked) = the walls */
 async function modelFrames(o, opt = {}) {
  const m = modelOf(o);
  if (!m) return 'อาคารนี้ไม่มีโมเดล 3D';
  const site = await siteOf(m);
  if (!site?.blocks?.length) return 'โหลดข้อมูลกล่องชน (site.json) ไม่ได้';
  const A = modelMatrix(o, m);
  if (!A) return 'ภาพยังโหลดไม่เสร็จ';
  const zb = B3().cells(site, A);
  if (!zb.length) return 'โมเดลไม่มีกล่องชน';
  const t = data.buildings[o.id] || (data.buildings[o.id] = {});
  Object.assign(t, { block: true, blockU: 0, blockV: 0, zb, m3dSig: sigOf(A) });
  delete t.fw; delete t.fh;
  if (opt.blue) {
   const walls = site.blocks.some(b => b.role === 'wall') ? ['wall'] : null, zo = B3().cells(site, A, { margin: 0, roles: walls });
   if (zo.length) { Object.assign(t, { orderU: 0, orderV: 0, zo }); delete t.sw; delete t.sh }
  }
  rebuildBlocks();
  return null;
 }
 /* "follow the model": after a change of size / flip / facing the frames are made again (only when the picture really moved on the ground) */
 let m3dBusy = false;
 async function followModel(o) {
  const t = data.buildings[o.id], m = t?.z3d && modelOf(o);
  if (!m || m3dBusy) return;
  const A = modelMatrix(o, m);
  if (!A || sigOf(A) === t.m3dSig) return;
  m3dBusy = true;
  try { if (!(await modelFrames(o, { blue: t.z3d === 2 }))) { UX.persist(); flashStatus('🧊 กรอบแดงตามโมเดล 3D แล้ว (' + t.zb.length + ' ช่อง)') } } finally { m3dBusy = false }
 }
 const warped = t => !!t && ((t.sx ?? 1) !== (t.sy ?? 1) || !!t.kx || !!t.lx || !!t.skx || !!t.sky || Array.isArray(t.pm));
 function m3dSection(body, o) {
  if (!B3() || o.id === 'square') return;
  const m = modelOf(o), t = data.buildings[o.id] || {}, deg = m ? Math.round((m.cam.yaw || 0) * 180 / Math.PI) : 0;
  const sec = document.createElement('div');
  sec.innerHTML = `<b class="sec">🧊 อาคาร 3D</b>` + (m ? `<p class="sub">ภาพนี้เรนเดอร์จากโมเดล <b>${m.name || m.id}</b> · หมุน ${deg}° · กรอบแดง/ฟ้าสร้างจากกล่องของโมเดล ตามขนาด การพลิก และทิศที่ตั้งไว้ที่นี่</p>
   <div class="row"><button id="m3dRed">🟥 กรอบแดงตามโมเดล</button><button id="m3dBlue">🟦 + กรอบฟ้าตามผนัง</button></div>
   <label class="chk"><input type="checkbox" id="m3dFollow" ${t.z3d ? 'checked' : ''}> ให้กรอบตามโมเดลเองเมื่อปรับขนาด / พลิก / หันหน้า</label>
   <label class="chk" title="ตัวละครเดินชนผนัง เสา ราว ถัง ตามกล่องของโมเดลจริง (บันได/ระเบียงเดินได้) · ปิด = ใช้ช่องกรอบแดงแบบเดิม · ก่อนเปิดให้กด 🟥 กรอบแดงตามโมเดล ให้ภาพกับโมเดลตรงกันก่อน"><input type="checkbox" id="m3dExact" ${t.c3d === true ? 'checked' : ''}> 🚶 เดินชนตามผนังจริงของโมเดล${t.block ? '' : ' (ต้องมีกรอบแดงก่อน)'}</label>
   ${warped(t) ? `<p class="sub" style="color:#ffb37a">⚠ ภาพถูกยืดหรือเอียงไม่เท่ากัน ภาพ 3D จะเพี้ยนจากมุมกล้องเกม <button id="m3dTrue">คืนสัดส่วนโมเดล</button></p>` : ''}
   <div class="row"><button id="m3dTurn">↻ หมุน/เรนเดอร์ใหม่…</button><button id="m3dNew">นำเข้าโมเดลอื่น…</button></div>`
   : `<p class="sub">นำเข้าไฟล์ .glb (หรือ .glb.gz) แล้วเรนเดอร์เป็นภาพอาคารด้วยมุมกล้องเกม · กรอบแดงสร้างจากโมเดลให้เลย</p><div class="row"><button id="m3dNew">🧊 นำเข้าโมเดล 3D…</button></div>`);
  { const art = body.querySelector('.art'); if (art) art.after(sec); else body.prepend(sec) }
  const run = async opt => { UX.checkpoint(); const err = await modelFrames(o, opt); if (err) return flashStatus(err); const b = data.buildings[o.id]; if (!b.z3d) b.z3d = opt.blue ? 2 : 1; else if (opt.blue) b.z3d = 2; UX.persist(); flashStatus('🧊 สร้างจากโมเดลแล้ว · กรอบแดง ' + b.zb.length + ' ช่อง' + (opt.blue ? ' · กรอบฟ้า ' + (b.zo?.length || 0) + ' ช่อง' : '')); render() };
  act('#m3dRed', () => run({}));
  act('#m3dBlue', () => run({ blue: true }));
  { const c = sec.querySelector('#m3dFollow'); if (c) c.onchange = () => { UX.checkpoint(); const b = data.buildings[o.id] || (data.buildings[o.id] = {}); if (c.checked) { b.z3d = 1; delete b.m3dSig } else delete b.z3d; UX.persist(); render() } }
  { const c = sec.querySelector('#m3dExact'); if (c) c.onchange = () => { UX.checkpoint(); const b = data.buildings[o.id] || (data.buildings[o.id] = {}); if (c.checked) b.c3d = true; else delete b.c3d; UX.persist(); rebuildBlocks(); flashStatus(c.checked ? '🚶 ชนตามโมเดลจริง' : '🚶 ชนตามกรอบแดง') } }
  act('#m3dTrue', once(() => { const b = data.buildings[o.id]; if (!b) return; const k = Math.sqrt((b.sx ?? 1) * (b.sy ?? 1)); for (const f of ['kx', 'lx', 'skx', 'sky', 'pm']) delete b[f]; if (k !== 1) { b.sx = +k.toFixed(3); b.sy = b.sx } else { delete b.sx; delete b.sy } }));
  act('#m3dTurn', () => modelDialog(o, m));
  act('#m3dNew', () => modelDialog(o, null));
  if (t.z3d) followModel(o);
 }
 /* import / turn window: render with the village camera in WebGL, then push the picture (+ the model and its boxes when new) and use it here */
 function modelDialog(o, cur) {
  document.getElementById('m3dWin')?.remove();
  const win = document.createElement('div');
  win.id = 'm3dWin';
  win.style.cssText = 'position:fixed;inset:6% 8%;z-index:99999;background:#1c1712;color:#f3e6c8;border:2px solid #c9a253;border-radius:10px;display:flex;flex-direction:column;font:14px system-ui,sans-serif;box-shadow:0 10px 40px #000a';
  const base = cur ? cur.id.replace(/-(0|90|180|270)$/, '') : (o.id + '-3d').replace(/[^a-z0-9-]/g, '').slice(0, 30);
  win.innerHTML = `<div style="padding:10px 14px;border-bottom:1px solid #4a3c28;display:flex;gap:10px;align-items:center"><b style="flex:1">🧊 ${cur ? 'หมุน/เรนเดอร์โมเดล 3D' : 'นำเข้าโมเดล 3D'} · ${ownerName(o.id)}</b><button data-x>ปิด (Esc)</button></div>
  <div style="display:flex;flex:1;min-height:0">
   <div style="width:300px;padding:12px;overflow:auto;border-right:1px solid #4a3c28;display:flex;flex-direction:column;gap:8px">
    ${cur ? `<label class="chk"><input type="radio" name="m3dSrc" value="cur" checked> โมเดลเดิม (${cur.name || cur.id})</label><label class="chk"><input type="radio" name="m3dSrc" value="file"> ไฟล์ใหม่</label>` : ''}
    <label>ไฟล์โมเดล (.glb / .glb.gz)<br><input type="file" id="m3dFile" accept=".glb,.gz,model/gltf-binary"></label>
    <label>กล่องชน site.json (ไม่ใส่ก็ได้ · วัดจากโมเดลให้)<br><input type="file" id="m3dSite" accept=".json,application/json"></label>
    <label>รหัส (a-z 0-9 -)<br><input id="m3dId" value="${base}" style="width:100%"></label>
    <label>ชื่อ<br><input id="m3dName" value="${(cur?.name || ownerName(o.id) + ' 3D').replace(/"/g, '&quot;')}" style="width:100%"></label>
    <div>หันทิศ<div class="row" id="m3dYaw">${[0, 90, 180, 270].map(d => `<button data-yaw="${d}">${d}°</button>`).join('')}</div></div>
    <button id="m3dGo" style="background:#e6c46a;color:#2a2113;font-weight:800">เรนเดอร์</button>
    <button id="m3dUse" disabled>✓ ใช้กับอาคารนี้ + push</button>
    <p class="sub" id="m3dMsg" style="white-space:pre-wrap"></p>
   </div>
   <div style="flex:1;display:flex;align-items:center;justify-content:center;background:repeating-conic-gradient(#2a241c 0 25%,#221d16 0 50%) 0 0/24px 24px;min-width:0"><img id="m3dPrev" style="max-width:96%;max-height:96%;display:none"></div>
  </div>`;
  document.body.appendChild(win);
  const q = s => win.querySelector(s), msg = t => { q('#m3dMsg').textContent = t };
  let yaw = cur ? Math.round((cur.cam.yaw || 0) * 180 / Math.PI) : 0, out = null, srcBuf = null, srcKey = '';
  const close = () => { win.remove(); removeEventListener('keydown', esc, true) }, esc = e => { if (e.key === 'Escape') { e.stopPropagation(); close() } };
  addEventListener('keydown', esc, true);
  q('[data-x]').onclick = close;
  const markYaw = () => win.querySelectorAll('[data-yaw]').forEach(b => b.classList.toggle('on', +b.dataset.yaw === ((yaw % 360) + 360) % 360));
  markYaw();
  win.querySelectorAll('[data-yaw]').forEach(b => b.onclick = () => { yaw = +b.dataset.yaw; markYaw(); out = null; q('#m3dUse').disabled = true });
  const useFile = () => !cur || win.querySelector('input[name=m3dSrc]:checked')?.value === 'file';
  q('#m3dFile').onchange = () => { const r = win.querySelector('input[value=file]'); if (r) r.checked = true };
  q('#m3dGo').onclick = async () => {
   q('#m3dGo').disabled = true; q('#m3dUse').disabled = true; out = null;
   try {
    const f = useFile() ? q('#m3dFile').files[0] : null;
    if (useFile() && !f) throw new Error('เลือกไฟล์ .glb ก่อน');
    const key = f ? f.name + ':' + f.size + ':' + f.lastModified : cur.glb;
    if (key !== srcKey) { msg(f ? 'กำลังอ่านไฟล์…' : 'กำลังโหลดโมเดล ' + cur.glb + ' …'); srcBuf = f ? await B3().unzip(await f.arrayBuffer()) : await B3().bytes(cur.glb); srcKey = key }
    let site = null;
    const sf = q('#m3dSite').files[0];
    if (sf) { site = JSON.parse(await sf.text()); if (!Array.isArray(site.blocks)) throw new Error('site.json ไม่มี blocks') }
    else if (!f && cur) site = await siteOf(cur);
    msg('กำลังเรนเดอร์ (WebGL)…');
    const r = await B3().render(srcBuf.slice(0), { yaw: yaw * Math.PI / 180, site, base: f ? ATLAS_HOME : B3().folderOf(cur.glb) });   /* v98.1492 · shared atlas: images 'agrenor-atlas-v1/…' resolve from the model's folder (a dropped file: the 3D folder) */
    out = { ...r, file: f, siteFile: !!sf };
    q('#m3dPrev').src = r.canvas.toDataURL('image/png'); q('#m3dPrev').style.display = '';
    msg('ภาพ ' + r.canvas.width + '×' + r.canvas.height + ' px · กล่องชน ' + r.site.blocks.length + (r.site.auto ? ' (วัดจากโมเดล)' : '') + '\nกด "ใช้กับอาคารนี้" เพื่อส่งภาพขึ้น repo ภาพ และตั้งเป็นภาพของ ' + ownerName(o.id));
    q('#m3dUse').disabled = false;
   } catch (e) { msg('✗ ' + (e.message || e)) } finally { q('#m3dGo').disabled = false }
  };
  q('#m3dUse').onclick = async () => {
   if (!out) return;
   const id = q('#m3dId').value.trim(), name = (q('#m3dName').value.trim() || id).slice(0, 40), deg = ((yaw % 360) + 360) % 360, aid = id + '-' + deg;
   if (!/^[a-z0-9-]{2,34}$/.test(id)) return msg('รหัสต้องเป็น a-z 0-9 - (2–34 ตัว)');
   if (!window.GitHubPush) return msg('ยังไม่มีระบบ GitHub');
   if (!GitHubPush.config().token) { GitHubPush.openSettings(() => q('#m3dUse').click()); return msg('ตั้ง GitHub token ก่อน แล้วกดอีกครั้ง') }
   const dir = 'assets/village-town/models/' + id + '/', pic = dir + aid + '.webp', newModel = !!out.file || out.siteFile;
   const glb = out.file ? dir + id + '.glb.gz' : cur.glb, site = newModel || !cur ? dir + 'site.json' : cur.site;
   q('#m3dUse').disabled = true;
   try {
    const blob = await new Promise(ok => out.canvas.toBlob(ok, 'image/webp', .9)), files = [{ path: pic, content: blob }];
    if (out.file) files.push({ path: glb, content: await B3().gzip(srcBuf) });
    if (site !== cur?.site) files.push({ path: site, content: JSON.stringify(out.site, null, 2) + '\n' });
    msg('กำลัง push ' + files.length + ' ไฟล์…');
    const sha = await GitHubPush.commit('Editor: 3D building ' + aid + ' (' + ownerName(o.id) + ')', async () => files, msg);
    siteMem.set(site, out.site);
    UX.checkpoint();
    const t = data.buildings[o.id] || (data.buildings[o.id] = {}), w = Math.max(30, Math.min(900, Math.round(out.width / (t.s ?? 1)))), cam = out.cam;
    const rec = { id: aid, name, w, bld: 1, file: pic, fx: Math.min(.999, Math.max(.001, cam.ax)), fy: Math.min(1, Math.max(.001, cam.ay)), m3d: { glb, site, cam } };
    data.assets = data.assets.filter(a => a.id !== aid); data.assets.push(rec);
    artSpecs[aid] = [rec.w, rec.fx, rec.fy]; BUILDINGS[aid] = pic; bldName[aid] = name;
    const im = new Image(); im.src = URL.createObjectURL(blob); await im.decode().catch(() => {}); images['building_' + aid] = im;
    if (aid === o.id) delete t.art; else t.art = aid;
    for (const k of ['sx', 'sy', 'kx', 'lx', 'skx', 'sky', 'pm']) delete t[k];
    t.z3d = t.z3d || 1; delete t.m3dSig;
    terrainDirty = true;
    const err = await modelFrames(o, { blue: t.z3d === 2 });
    UX.persist(); render();
    msg('✓ push แล้ว (' + String(sha || '').slice(0, 7) + ') · ใช้เป็นภาพของ ' + ownerName(o.id) + (err ? '\n⚠ ' + err : ' · กรอบแดง ' + t.zb.length + ' ช่อง') + '\nอย่าลืม ⬆ Push ผังหมู่บ้าน (บันทึกการลงทะเบียนภาพ)');
   } catch (e) { msg('✗ ' + (e.message || e)); q('#m3dUse').disabled = false }
  };
 }

 async function bakeBuilding(o) {
  const t = data.buildings[o.id] || {}, artId = t.art || o.id, spec = artSpecs[artId], path = BUILDINGS[artId];
  const say = m => flashStatus(m);
  if (!spec || !path) return say('ภาพนี้ไม่มีไฟล์ต้นฉบับให้ทับ');
  if (o.flipArt) return say('ปิด "พลิกภาพ" ก่อน แล้วค่อยส่งกลับ (ไฟล์ต้นฉบับยังไม่ถูกพลิก)');
  if (!window.GitHubPush) return say('ยังไม่มีระบบ GitHub');
  if (!GitHubPush.config().token) { GitHubPush.openSettings(() => bakeBuilding(o)); return say('ตั้ง GitHub token ก่อน แล้วกดอีกครั้ง') }
  const r = artRect(o);
  if (!r || !r.im?.naturalWidth) return say('ภาพยังโหลดไม่เสร็จ');
  const se = o.facing === 'SE' ? -1 : 1, sx = t.sx ?? 1, sy = t.sy ?? 1, kx = (t.kx || 0) * se, lx = (t.lx || 0) * se, p = anchorOf(o) /* SE places are drawn mirrored: bake in the un-mirrored picture space, so the shears flip sign */, fx = spec[1], fy = spec[2];
  const T = (x, y) => ({ x: p.x + sx * (x - p.x) + lx * (y - p.y), y: p.y + kx * (x - p.x) + sy * (y - p.y) });
  const cs = [T(r.x, r.y), T(r.x + r.w, r.y), T(r.x, r.y + r.h), T(r.x + r.w, r.y + r.h)];
  const bx0 = Math.min(...cs.map(c => c.x)), bx1 = Math.max(...cs.map(c => c.x)), by0 = Math.min(...cs.map(c => c.y)), by1 = Math.max(...cs.map(c => c.y));
  const front = { x: r.x + r.w * fx, y: r.y + r.h * fy };
  // tight crop of the transformed picture; the entrance anchor fractions are re-measured so placement on the map does not move
  const W = bx1 - bx0, H = by1 - by0, nfx = Math.min(.98, Math.max(.02, (front.x - bx0) / W)), nfy = Math.min(1, Math.max(.02, (front.y - by0) / H));
  let k = r.im.naturalWidth / r.w;
  if (W * k > 4096) k = 4096 / W;
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(W * k)); cv.height = Math.max(1, Math.round(H * k));
  const c = cv.getContext('2d');
  c.scale(cv.width / W, cv.height / H); c.translate(-bx0, -by0);
  c.translate(p.x, p.y); c.transform(sx, kx, lx, sy, 0, 0); c.translate(-p.x, -p.y);
  c.drawImage(r.im, r.x, r.y, r.w, r.h);
  const blob = await new Promise(ok => cv.toBlob(ok, 'image/png'));
  const newW = Math.round(W / 2);
  try { window.AssetSize?.record(path, W, 'village') } catch (e) { }   /* v98.577 · the baked width is the picture's new size next to the hero */
  say('กำลังส่งภาพกลับไปทับ ' + path + '…');
  try {
   const man = (window.ASSET_MANIFEST?.assets || []).find(a => a.file === path);
   const sha = await GitHubPush.commit('Village building picture baked from map editor: ' + artId, async head => {
    const files = [{ path, content: blob }];
    if (man) {
     const jt = await head.read('data/asset-manifest.json'), jp = jt && (() => { try { return JSON.parse(jt) } catch (e) { return null } })();
     const e = jp?.assets?.find(a => a.file === path);
     if (e) {
      e.mapW = Math.round(W); e.mapFx = +nfx.toFixed(4); e.mapFy = +nfy.toFixed(4); files.push({ path: 'data/asset-manifest.json', content: JSON.stringify(jp, null, 1) });
      files.push({ path: 'js/asset-manifest.js', content: '/* Generated by tools/build-asset-manifest.py and Asset Studio — the list of every game image. */\nwindow.ASSET_MANIFEST=' + JSON.stringify(jp) + ';\n' })
     }
    }
    return files
   }, m => say(m));
   if (sha === null) return say('ยกเลิกการส่ง · ภาพในแมพยังเป็นแบบเดิม');
   UX.checkpoint();
   if (man) { man.mapW = Math.round(W); man.mapFx = +nfx.toFixed(4); man.mapFy = +nfy.toFixed(4) }
   spec[0] = newW; spec[1] = nfx; spec[2] = nfy;
   const ent = data.assets.find(a => a.id === artId);
   if (ent) { ent.w = newW; ent.ov = 1; ent.fx = nfx; ent.fy = nfy } else data.assets.push({ id: artId, name: bldName[artId] || artId, w: newW, bld: 1, ov: 1, fx: nfx, fy: nfy });
   const im = new Image(); im.onload = () => { terrainDirty = true; render() }; im.src = cv.toDataURL('image/png');
   images['building_' + artId] = im;
   const b = data.buildings[o.id]; for (const q of ['sx', 'sy', 'kx', 'lx']) delete b[q];
   if (!Object.keys(b).length) delete data.buildings[o.id];
   UX.persist();
   say('⬆ ทับภาพต้นฉบับแล้ว (' + (sha || '') + ') · กด ⬆ push ที่แถบบนอีกครั้งเพื่อบันทึกความกว้างในผัง · Ctrl+F5 ตอนเปิดใหม่')
  } catch (e) { say('ส่งไม่สำเร็จ: ' + e.message) }
 }

 /* v91.4 · fence tab: every side chains one chosen picture along the footprint edge; entrance gaps follow the yellow cells + gate width */
 function tabFrame(body, o) {
  const FN = window.VillageFence, pcs = FN.allPieces(), cfgSides = FN.sidesOf(o.id, borderProfile(o)), gate = FN.gateOf(o.id),
   SIDE_L = { back: 'ด้านหลัง', left: 'ด้านซ้าย', right: 'ด้านขวา', front: 'ด้านหน้า' },
   opts = cur => `<option value="none" ${cur === 'none' ? 'selected' : ''}>🗑 ลบรั้วด้านนี้ (ไม่มีรั้ว)</option>` + Object.entries(pcs).map(([k, v]) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${v.name}</option>`).join(''),
   custom = Object.entries(FN.cfg().pieces),
   decorOpts = sel => Object.entries(DECOR_W).map(([k, v]) => `<option value="${k}" ${sel === k ? 'selected' : ''}>${v[0]}</option>`).join('') + `<option value="" ${sel && !DECOR_W[sel] ? 'selected' : ''}>ไฟล์ภาพ (พิมพ์พาธ)</option>`,
   num = (id, f, label, v, min, max, step) => `<label>${label}<input type="number" data-pf="${id}:${f}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
  body.innerHTML = `<p class="sub">รั้ว = ภาพชิ้นเดียวต่อกันเป็นแถวตามขอบกรอบฟ้า (ชิดช่องนอกสุด เยื้องเข้าใน ¼ ช่อง) · มุมต่อกันเอง · เว้นช่องทางเข้าตามช่องเหลืองที่แตะขอบ และความกว้างประตู</p>
  <b class="sec">ชิ้นรั้วแต่ละด้าน</b>${FN.SIDES.map(s => `<label class="sel">${SIDE_L[s]}<select data-side="${s}">${opts(cfgSides[s])}</select></label>`).join('')}
  <div class="row" style="flex-wrap:wrap"><button data-all="wood">🪵 ไม้ทุกด้าน</button><button data-all="stone">🧱 หินทุกด้าน</button><button data-all="hedge">🌳 พุ่มทุกด้าน</button><button data-all="none">🗑 ลบรั้วทั้งหมดของที่นี่</button></div>
  ${slider('gate', 'ประตูกว้าง', gate * 2, 1, 12, .5, unit)}
  <hr><b class="sec">🎯 ปรับตำแหน่งรั้วละเอียด (ไม่ติดกริด)</b>
  <p class="sub">ขยับรั้วเป็นพิกเซล (ที่ซูม 100%) ทีละนิด — เลือกด้านที่จะขยับ หรือ "ทั้งหมด" ขยับทุกด้านพร้อมกัน · กดลูกศร (กด Shift = ×5) หรือพิมพ์ค่าเอง · ↺ คืนตำแหน่ง</p>
  <div class="row"><label>ก้าว <select id="fnStep"><option value=".5">0.5</option><option value="1" selected>1</option><option value="2">2</option><option value="5">5</option></select> px</label></div>
  ${['all', ...FN.SIDES].map(k => { const v = FN.cfg().places[o.id]?.off?.[k] || [0, 0]; return `<div class="row fnrow" data-fo="${k}" style="flex-wrap:wrap;align-items:center;gap:4px"><b style="min-width:74px">${k === 'all' ? 'ทั้งหมด' : SIDE_L[k]}</b><button data-fn="-1,0" title="ซ้าย">◀</button><button data-fn="1,0" title="ขวา">▶</button><button data-fn="0,-1" title="ขึ้น">▲</button><button data-fn="0,1" title="ลง">▼</button> x<input type="number" step=".5" data-fx value="${v[0]}" style="width:62px"> y<input type="number" step=".5" data-fy value="${v[1]}" style="width:62px"><button data-fn="reset" title="คืนตำแหน่ง">↺</button></div>` }).join('')}
  <hr><b class="sec">ชิ้นรั้วของฉัน (กำหนดภาพ + จุด snap ระหว่างชิ้น)</b>
  <p class="sub">len = ชิ้นหนึ่งยาวกี่ช่อง · ทับกัน = px ที่ชิ้นข้างเคียงซ้อน (พุ่มไม้ ≈ ขอบชนขอบ 0–10, กำแพงหิน ≈ เสาทับกัน 20+) · ขนาด/ลดลง = ปรับแนวตั้ง</p>
  ${custom.map(([id, p]) => `<div class="card" style="border:1px solid #4d6656;border-radius:8px;padding:6px;margin:6px 0"><label>ชื่อ<input type="text" data-pf="${id}:name" value="${p.name.replace(/"/g, '&quot;')}"></label>
   <label class="sel">ภาพ<select data-pfsrc="${id}">${decorOpts(p.src)}</select></label><label>พาธภาพ<input type="text" data-pf="${id}:src" value="${p.src.replace(/"/g, '&quot;')}"></label>
   ${num(id, 'len', 'ยาว (ช่อง)', p.len, .5, 8, .5)}${num(id, 'over', 'ทับกัน (px)', p.over, -40, 120, 2)}${num(id, 'h', 'ขนาด ×', p.h, .3, 3, .05)}${num(id, 'dy', 'ลดลง (px)', p.dy, -60, 80, 2)}
   <div class="row"><button data-pdel="${id}">ลบชิ้นนี้</button></div></div>`).join('')}
  <div class="row"><button id="pNew">＋ สร้างชิ้นรั้วใหม่</button></div>`;
  const cur = () => { const c = FN.get() || { pieces: {}, places: {} }; return c };
  const save = c => { FN.set(c); cacheSolids(); terrainDirty = true; UX.refresh() };
  const placeCfg = c => c.places[o.id] || (c.places[o.id] = {});
  body.querySelectorAll('[data-side]').forEach(sel => sel.onchange = once(() => {
   const c = cur(), pl = placeCfg(c);
   pl.sides = { ...FN.sidesOf(o.id, borderProfile(o)), ...(pl.sides || {}), [sel.dataset.side]: sel.value };
   save(c)
  }));
  /* v98.512 · fine fence position (px, free of the grid): per side and 'all' */
  body.querySelectorAll('.fnrow').forEach(row => {
   const k = row.dataset.fo, fx = row.querySelector('[data-fx]'), fy = row.querySelector('[data-fy]'), apply = (x, y) => { const c = cur(); FN.setOff(c, o.id, k, x, y); save(c); fx.value = x; fy.value = y };
   row.querySelectorAll('[data-fn]').forEach(b => b.onclick = e => {
    if (b.dataset.fn === 'reset') return apply(0, 0);
    const [dx, dy] = b.dataset.fn.split(',').map(Number), st = (+body.querySelector('#fnStep').value || 1) * (e.shiftKey ? 5 : 1);
    apply(Math.round(((+fx.value || 0) + dx * st) * 10) / 10, Math.round(((+fy.value || 0) + dy * st) * 10) / 10)
   });
   [fx, fy].forEach(inp => inp.onchange = () => apply(+fx.value || 0, +fy.value || 0))
  });
  body.querySelectorAll('[data-all]').forEach(b => b.onclick = once(() => {
   const c = cur();
   placeCfg(c).sides = Object.fromEntries(FN.SIDES.map(s => [s, b.dataset.all]));
   save(c)
  }));
  bindSliders((k, v) => { const c = cur(); placeCfg(c).gate = v / 2; save(c) }, () => {});
  body.querySelectorAll('[data-pf]').forEach(inp => inp.onchange = once(() => {
   const [id, f] = inp.dataset.pf.split(':'), c = cur();
   if (!c.pieces[id]) return;
   c.pieces[id][f] = (f === 'name' || f === 'src') ? inp.value : +inp.value;
   save(c)
  }));
  body.querySelectorAll('[data-pfsrc]').forEach(sel => sel.onchange = once(() => {
   const id = sel.dataset.pfsrc, c = cur();
   if (c.pieces[id] && sel.value) c.pieces[id].src = sel.value;
   save(c)
  }));
  body.querySelectorAll('[data-pdel]').forEach(b => b.onclick = once(() => {
   const c = cur();
   delete c.pieces[b.dataset.pdel];
   for (const pl of Object.values(c.places)) for (const [s, v] of Object.entries(pl.sides || {})) if (v === b.dataset.pdel) pl.sides[s] = 'none';
   save(c)
  }));
  act('#pNew', once(() => {
   const c = cur(), id = 'p' + Date.now().toString(36).slice(-5);
   c.pieces[id] = { name: 'ชิ้นรั้วใหม่', src: 'fence-picket', len: 2, over: 12, h: 1, dy: 6, anc: .7 };
   save(c)
  }))
 }

 /* ---------- groups + a small library of saved groups ("asset + asset = new asset") ---------- */
 const LIB_KEY = 'project-a-village-asset-lib-v1';
 const readLib = () => {
  if (!data.lib.length) try { const old = JSON.parse(localStorage.getItem(LIB_KEY) || '[]').filter(a => a && a.id && Array.isArray(a.recs)); if (old.length) { data.lib = old; localStorage.removeItem(LIB_KEY) } } catch (e) {}
  return data.lib
 };
 const writeLib = l => { data.lib = l; UX.persist() };
 const newGid = () => 'g:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
 function grpToolsHtml(keys) {
  const grouped = keys.some(k => data.edit[k]?.grp), one = keys.length > 1 && new Set(keys.map(k => data.edit[k]?.grp || '')).size === 1 && grouped;
  return `<b class="sec">รวมกลุ่ม · asset ใหม่</b><p class="sub">รวมกลุ่ม = คลิก/ลากเลือกทั้งชุดพร้อมกัน และเรียงความลึกเป็นภาพเดียวบนแมพใหญ่ · ดับเบิลคลิกชิ้นไหนเพื่อแก้เฉพาะชิ้นนั้น</p>
  <div class="row"><button id="gGroup"${one ? ' disabled' : ''}>⧉ รวมเป็นกลุ่ม</button><button id="gUngroup"${grouped ? '' : ' disabled'}>แยกกลุ่ม</button><button id="gSaveAsset">💾 บันทึกเป็น asset ใหม่…</button></div>`
 }
 function bindGrpTools(keys) {
  act('#gGroup', once(() => { const g = newGid(); keys.forEach(k => ovOf(k).grp = g) }));
  act('#gUngroup', once(() => keys.forEach(k => { if (data.edit[k]) { delete data.edit[k].grp; clean(k) } })));
  act('#gSaveAsset', () => {
   const recs = groupRecords();
   if (!recs.length) return;
   const name = (window.prompt('ชื่อ asset ใหม่', 'ชุดของฉัน ' + (readLib().length + 1)) || '').trim();
   if (!name) return;
   const cu = Math.round(recs.reduce((a, r) => a + r.du, 0) / recs.length * 2) / 2, cv = Math.round(recs.reduce((a, r) => a + r.dv, 0) / recs.length * 2) / 2;
   const lib = readLib();
   lib.push({ id: 'lib:' + Date.now().toString(36), name, recs: recs.map(r => ({ ...r, du: +(r.du - cu).toFixed(3), dv: +(r.dv - cv).toFixed(3) })) });
   writeLib(lib);
   flashStatus('บันทึก asset “' + name + '” แล้ว (' + recs.length + ' ชิ้น) · อยู่ใน 📚 คลัง · เก็บในเครื่องนี้ก่อน')
   render()
  })
 }
 function openLib() {
  const lib = readLib();
  if (!lib.length) { flashStatus('ยังไม่มี asset ที่บันทึกไว้ · เลือกหลายชิ้นแล้วกด 💾 บันทึกเป็น asset ใหม่'); return }
  openList('คลังที่รวมไว้', lib.map(a => ({ id: a.id, label: a.name, group: 'ของฉัน', icon: '⧉' })), '', it => {
   const a = lib.find(x => x.id === it.id), base = baseOf(place.id);
   if (!a || !base) return;
   UX.checkpoint();
   const g = newGid(), ids = [];
   for (const r of a.recs) {
    const nid = 'add:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), sn = window.VillageGrid.snapOffset({ u: base.u, v: base.v }, !!base.mirror, r.du, r.dv + +base.front.toFixed(2), modeNow());
    data.added.push({ id: nid, owner: place.id, du: +sn.du.toFixed(4), dv: +sn.dv.toFixed(4), kind: r.kind });
    data.edit[nid] = { ...window.PieceGeometry.extra(r), s: r.s, r: r.r, f: r.f, free: r.free, ix: r.ix, iy: r.iy, skx: r.skx, sky: r.sky, sx: r.sx, sy: r.sy, kx: r.kx, ky: r.ky, z: r.z, layer: r.layer, fw: r.fw, fh: r.fh, sw: r.sw, sh: r.sh, tall: r.tall, cmp: r.cmp, grp: g };
    clean(nid);
    ids.push(nid)
   }
   place.keys = ids;
   UX.persist();
   requestAnimationFrame(() => requestAnimationFrame(render));
   flashStatus('วาง “' + a.name + '” แล้ว · เป็นกลุ่มเดียว ลากทั้งชุดได้')
  })
 }
 function tabItems(body, o, items) {
  const keys = place.keys;
  if (keys.length === 1) return itemEditor(body, keys[0], items);
  if (keys.length > 1) {
   const ents = keys.map(k => items.find(e => e.key === k)).filter(Boolean);
   body.innerHTML = `<b class="sec">เลือก ${ents.length} ชิ้น <span class="chip">กลุ่ม</span></b><p class="sub">Shift+คลิก = เพิ่ม/เอาออก · ลากชิ้นใดก็ได้ในกลุ่มเพื่อย้ายทั้งหมด</p>
   <div class="items">${ents.map(e=>`<button data-k="${e.key}"><span class="mini"></span><span style="flex:1">${itemName(e,items)}</span><b title="เอาออกจากกลุ่ม">✕</b></button>`).join('')}</div>${nudgeHtml}${groupHtml(ents.length)}${grpToolsHtml(keys)}
   <div class="row"><button id="gHide">ซ่อนทั้งหมด</button><button id="gShow">แสดงทั้งหมด</button><button id="gReset">คืนค่าทั้งหมด</button><button id="gDel">ลบ (Delete)</button><button id="gNone">เลิกเลือก</button></div>`;
   body.querySelectorAll('[data-k]').forEach(b => {
    const E = items.find(x => x.key === b.dataset.k),
     m = b.querySelector('.mini'),
     c = E && miniThumb(E);
    if (c) m.append(c);
    b.onmouseenter = () => hoverKey = b.dataset.k;
    b.onmouseleave = () => hoverKey = null;
    b.onclick = () => selectItem(b.dataset.k, true, true)
   });
   act('#gHide', once(() => keys.forEach(k => ovOf(k).hide = true)));
   act('#gShow', once(() => keys.forEach(k => delete ovOf(k).hide)));
   act('#gReset', once(() => keys.forEach(k => delete data.edit[k])));
   act('#gDel', removeSelected);
   bindGroup();
   bindGrpTools(keys);
   act('#gNone', () => {
    place.keys = [];
    render()
   });
   return
  }
  body.innerHTML = `<p class="sub">คลิกชิ้นบนแผนที่ (จุดสีทอง) หรือในรายการ · Shift+คลิก = เลือกหลายชิ้น · จุดแดง = ชิ้นที่ซ่อนอยู่</p>
  <div class="row"><button id="iAdd" style="background:#4f7a3c;border-color:#b8d39a">＋ เพิ่มของ…</button>${o?'<button id="iCopy">คัดลอกการแต่งไปที่อื่น…</button>':''}<button id="iReset">คืนของย่อยทั้งหมด</button></div>
  <div class="row"><button id="iGrid" title="กริดย่อยของ asset ย่อย (คีย์ลัด Q): 1×1 = ทีละ 1 ช่อง · 2×2 = ทีละครึ่งช่อง">🧲 กริด ${modeNow().replace('x','×')} · กด Q</button></div>
  <div class="row"><button id="iAll">เลือกทั้งหมด</button><button id="iLib">📚 คลังที่รวมไว้ (${readLib().length})</button>${readLib().length?'<button id="iLibDel" title="ลบ asset ออกจากคลัง">🗑 ลบจากคลัง</button>':''}${clip()?.recs?.length?`<button id="gPaste">วางที่คัดลอก (${clip().recs.length}) <small>Ctrl+V</small></button>`:''}</div>
  <div class="items">${items.map(e=>`<button data-key="${e.key}"><span class="mini"></span><span style="flex:1">${itemName(e,items)}</span><small>${e.hidden?'ซ่อนอยู่':e.key.startsWith('add:')?'เพิ่มเอง':Object.keys(e.ov||{}).length?'แก้แล้ว':''}</small></button>`).join('')||'<p class="sub">ยังไม่มีของในสถานที่นี้ · กด ＋ เพิ่มของ</p>'}</div>`;
  body.querySelectorAll('[data-key]').forEach(b => {
   const E = items.find(x => x.key === b.dataset.key),
    m = b.querySelector('.mini'),
    c = E && miniThumb(E);
   if (c) m.append(c);
   b.onmouseenter = () => hoverKey = b.dataset.key;
   b.onmouseleave = () => hoverKey = null;
   b.onclick = e => selectItem(b.dataset.key, e.shiftKey, true)
  });
  act('#iGrid', () => { UX.toggleGridMode(); render() });
  act('#iAdd', () => openPicker('เพิ่มของให้ ' + ownerName(place.id), '', k => {
   const base = baseOf(place.id);
   if (!base) return;
   UX.checkpoint();
   const nid = 'add:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
   data.added.push({
    id: nid,
    owner: place.id,
    du: 0,
    dv: +base.front.toFixed(2),
    kind: k
   });
   (() => { const a = data.added[data.added.length - 1], r = placeNewItem(place.id, nid, a.du, a.dv); a.du = r.du; a.dv = r.dv; sizeStart(nid, k) })();
   UX.persist();
   place.keys = [nid];
   requestAnimationFrame(() => requestAnimationFrame(render));
   flashStatus('วางของใหม่หน้าสถานที่แล้ว · ลากไปวางตำแหน่งที่ต้องการ')
  }));
  act('#iCopy', () => openCopy(place.id));
  act('#iLib', openLib);
  act('#iLibDel', () => {
   const lib = readLib(), n = window.prompt('ลบอันไหน? พิมพ์เลข\n' + lib.map((x, i) => (i + 1) + '. ' + x.name).join('\n'));
   const i = (parseInt(n, 10) || 0) - 1;
   if (!lib[i]) return;
   UX.checkpoint();
   writeLib(lib.filter((_, j) => j !== i));
   render()
  });
  act('#gPaste', pasteGroup);
  act('#iAll', () => { place.keys = items.map(e => e.key); render() });
  act('#iReset', () => {
   if (!window.confirm('คืนของย่อยทั้งหมดของ ' + ownerName(place.id) + ' (รวมของที่เพิ่มเอง)?')) return;
   once(() => {
    const id = place.id;
    for (const k of Object.keys(data.edit))
     if (k === id || k.startsWith(id + ':') || data.added.some(a => a.id === k && a.owner === id)) delete data.edit[k];
    data.added = data.added.filter(a => a.owner !== id)
   })()
  })
 }

 /* v98.840 · "เอียงภาพ (แบบ Asset Studio)": the same four numbers and buttons as the sub-map piece panel (place-build.js slantRows): ix / iy = แกนเฉียง ↗↙ ↖↘ (%) · sky = เอียงฐาน ° · skx = เอียงเสา ° · 📐 วัด/ปรับมุมฐาน (opens the 🔍 detail window in its base-fit mode) · ⟲ คืนค่าเอียง */
 const SLANT_KEYS = ['ix', 'iy', 'skx', 'sky'];
 const slantBlock = o => `<b class="sec">เอียงภาพ (แบบ Asset Studio)</b><div class="two2" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 8px">
  <label style="display:block;min-width:0;font-size:12px">แกนเฉียง ↗↙ (%)<input style="width:100%;box-sizing:border-box" type="number" data-sl="ix" min="50" max="200" step="1" value="${+((o.ix ?? 1) * 100).toFixed(2)}"></label><label style="display:block;min-width:0;font-size:12px">แกนเฉียง ↖↘ (%)<input style="width:100%;box-sizing:border-box" type="number" data-sl="iy" min="50" max="200" step="1" value="${+((o.iy ?? 1) * 100).toFixed(2)}"></label>
  <label style="display:block;min-width:0;font-size:12px">เอียงฐาน ° (ยกขอบขวา)<input style="width:100%;box-sizing:border-box" type="number" data-sl="sky" min="-60" max="60" step="0.5" value="${+(o.sky || 0).toFixed(2)}"></label><label style="display:block;min-width:0;font-size:12px">เอียงเสา ° (บิดแนวตั้ง)<input style="width:100%;box-sizing:border-box" type="number" data-sl="skx" min="-60" max="60" step="0.5" value="${+(o.skx || 0).toFixed(2)}"></label></div>
  <div class="row"><button id="slFit" title="จิ้ม 3 จุดที่ขอบฐานของภาพ แล้วปรับมุมฐานเป็น 2:1">📐 วัด/ปรับมุมฐาน</button><button id="slReset">⟲ คืนค่าเอียง</button></div>`;
 function bindSlant(body, key) {
  body.querySelectorAll('[data-sl]').forEach(i => i.onchange = once(() => { const k = i.dataset.sl, v = +i.value, o = ovOf(key); if (!Number.isFinite(v)) return; if (k === 'ix' || k === 'iy') { const r = Math.max(.5, Math.min(2, v / 100)); if (Math.abs(r - 1) < .0005) delete o[k]; else o[k] = +r.toFixed(4) } else if (Math.abs(v) < .005) delete o[k]; else o[k] = +Math.max(-60, Math.min(60, v)).toFixed(2); clean(key) }));
  act('#slReset', once(() => { const o = ovOf(key); for (const k of SLANT_KEYS) delete o[k]; clean(key) }));
  act('#slFit', () => window.PieceDetail?.open(key, 'fit'))
 }
 function itemEditor(body, key, items) {
  const E = items.find(e => e.key === key),
   added = data.added.find(a => a.id === key),
   ov = data.edit[key] || {},
   label = ov.kind && KINDS[ov.kind] ? KINDS[ov.kind].label : E?.label || KINDS[added?.kind]?.label || 'ของประดับ';
  body.innerHTML = `<div class="row" style="margin-top:0"><button id="iBack">← ของย่อยทั้งหมด</button></div><b class="sec">${label}${ov.hide?' <span class="chip">ซ่อนอยู่</span>':''}</b>
  <div class="art">${window.PieceDetail?.gauge?.(chkEff(E?.art, ov))||''}<span class="th" id="aeThumb"></span><div><div class="row" style="margin:0 0 6px"><button id="aeSwap">เปลี่ยนภาพ…</button> <button id="aeDetail">🔍 แก้ละเอียด…</button></div>${ov.kind&&!added?'<button id="aeOrig">ใช้ภาพเดิม</button>':''}</div></div>
  ${nudgeHtml}${sec('place','① วาง · ขนาด · เอียง',`${slider('s','ขนาด',ov.s??1,.3,2.5,.01,FMT.s)}${slantBlock(ov)}${zRow('iz','ชั้นของชิ้นนี้',ov.z||0,'ในสถานที่นี้ · อาคาร = '+layerOf(place.id).z)}
  <div class="row"><button id="aeFree" class="${ov.free?'on':''}" title="เปิด = ชิ้นนี้ลาก/ย้ายด้วยลูกศรได้อิสระ ไม่ดูดเข้ากริด ไม่หลบกรอบชิ้นข้างเคียง (ลูกศร = 2px ต่อครั้ง · Shift = 8px)">${ov.free?'✅':'⬜'} ย้ายอิสระ (ไม่แนบกริด)</button></div>
`,1)}${groupHtml(1)}`;
  body.querySelectorAll('details.aeSec').forEach(d => d.ontoggle = () => secOpen.set(d.dataset.sec, d.open));
  putThumb(body.querySelector('#aeThumb'), E ? entryThumb(E) : added ? kindThumb(added.kind) : null);
  act('#iBack', () => {
   place.keys = [];
   render()
  });
  act('#aeSwap', () => openPicker('เปลี่ยนภาพของชิ้นนี้', ov.kind || added?.kind || '', k => once(() => {
   if (added) added.kind = k;
   else ovOf(key).kind = k
  })()));
  act('#aeOrig', once(() => delete ovOf(key).kind));
  act('#aeDetail', () => window.PieceDetail?.open(key));
  act('#aeHide', once(() => {
   if (ov.hide) delete ovOf(key).hide;
   else ovOf(key).hide = true
  }));
  body.querySelectorAll('[data-fz]').forEach(b => b.onclick = once(() => {
   const [f, d] = b.dataset.fz.split(','), o2 = ovOf(key), v = clampN((o2[f] ?? .5) + +d, .5, 6);
   if (v === .5) delete o2[f]; else o2[f] = v;
   clean(key)
  }));
  body.querySelectorAll('[data-sz]').forEach(b => b.onclick = once(() => {
   const [f, d] = b.dataset.sz.split(','), o2 = ovOf(key), base = f === 'sw' ? (o2.sw ?? o2.fw ?? .5) : (o2.sh ?? o2.fh ?? .5), v = clampN(base + +d, .5, 12);
   o2[f] = v; clean(key)
  }));
  act('#aeSzReset', once(() => { const o2 = ovOf(key); delete o2.sw; delete o2.sh; clean(key) }));
  const tallSel = body.querySelector('#aeTall'); if (tallSel) tallSel.onchange = e => once(() => { const o2 = ovOf(key); if (e.target.value) o2.tall = e.target.value; else delete o2.tall; clean(key) })();
  act('#aeDel', removeSelected);
  act('#aeReset', once(() => delete data.edit[key]));
  act('#aeDup', () => {
   const kind = ov.kind && KINDS[ov.kind] ? ov.kind : added ? added.kind : nameKind(E?.name);
   if (!kind || !E) {
    flashStatus('ชิ้นนี้ยังทำสำเนาไม่ได้ (ไม่มีภาพแบบเลือกได้)');
    return
   }
   const b = baseOf(place.id),
    w = inv(b.mirror ? b.cx * 2 - E.x : E.x, E.y),
    nid = 'add:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
   once(() => {
    data.added.push({
     id: nid,
     owner: place.id,
     du: +(w.u - b.u + .8).toFixed(3),
     dv: +(w.v - b.v + .8).toFixed(3),
     kind
    });
    data.edit[nid] = {
     s: ov.s,
     r: ov.r,
     f: ov.f,
     z: ov.z,
     layer: ov.layer
    };
    clean(nid);
    place.keys = [nid]
   })()
  });
  bindSlant(body, key);
  bindGroup();
  bindZ('iz', d => { const v = ovOf(key); v.z = clampN((v.z || 0) + d, -20, 20); clean(key) });
  act('#aeFree', once(() => { const o2 = ovOf(key); if (o2.free) delete o2.free; else o2.free = true; clean(key) }));
  /* v97.47 · blue grid under a decoration outside the buildings: its ground frame blocks walking. The first time, guess a size from what it is */
  const blkEl = body.querySelector('#aeBlock'); if (blkEl) blkEl.onchange = e => once(() => { const v = ovOf(key); if (e.target.checked) { v.block = true; if (v.fw == null && v.fh == null) { const g = guessBlock(label); v.fw = g[0]; v.fh = g[1] } } else delete v.block; render() })();
  bindSliders((k, v) => {const ov=ovOf(key);if(k==='ix'||k==='iy')ov[k]=v/100;else ov[k]=v}, k => { clean(key); if (k === 's') sizeRec(key) })
 }

 function insideFp(o, w) {
  const F = window.VillageFootprint;
  if (!F) return false;
  const f = F.fpOf(o), a = center(o), q = canonical(o, w.u, w.v), du = q.u - a.u, dv = q.v - a.v;
  return du >= -f.u0 && du <= f.u1 && dv >= -f.v0 && dv <= f.v1
 }

 /* v91.85 · 🛣 "ถนนทางเข้า" tab: the road piece that joins the entrance to the road network.
    o.lead = { mode:'auto'|'custom'|'none', w: width × (0.3–3), pts:[{du,dv}] } (own axes, from the place centre). Manual-road maps keep their own lines: width / delete only. */
 function wkSharpOf(o) { const a = data.buildings[o.id]?.art; if (!a) return null; const m = (window.ASSET_MANIFEST?.assets || []).find(x => x.id === a); return m?.sharp && typeof m.sharp === 'object' ? m.sharp : null }
 function wkBlendOf(o) { const a = data.buildings[o.id]?.art; if (!a) return null; const m = (window.ASSET_MANIFEST?.assets || []).find(x => x.id === a); return m?.blend && typeof m.blend === 'object' ? m.blend : null }
 let leadEdit = false;
 const leadOf = o => o.lead || {};
 function leadSet(o, patch) {
  const l = { ...(o.lead || {}), ...patch };
  if ((!l.mode || l.mode === 'auto') && (!l.w || l.w === 1) && !(l.pts && l.pts.length)) delete o.lead; else { if (!l.mode) l.mode = 'auto'; o.lead = l }
 }
 function tabLead(body, o) {
  const L = leadOf(o), mode = L.mode || 'auto', manualMode = UX.isManual?.(), n = UX.leadIdx?.(o).length || 0;
  const mb = (m, label) => `<button data-lm="${m}" style="${mode === m ? 'background:#e5c06b;color:#1b302a' : ''}">${label}</button>`;
  if (manualMode) {
   body.innerHTML = `<p class="sub">แผนที่นี้ใช้ถนนที่แก้เอง (โหมดถนนแมนนวล) · ทางเชื่อมของที่นี่เป็นเส้นถนนเส้นหนึ่ง ${n ? '(พบ ' + n + ' เส้น)' : '(ไม่พบเส้นที่ผูกกับที่นี่)'} — ปรับความกว้าง/ลบได้ที่นี่ หรือแก้รูปเส้นด้วยเครื่องมือ “ถนน”</p>
   <p class="sub"><b style="color:#ffb347">ลากวงกลมส้มบนแผนที่</b> = ย้ายจุดที่ทางเดินต่อกับถนน (ใช้ได้เมื่อที่นี่มีช่องเหลือง)</p>
   ${n ? slider('lw', 'ความกว้างทางเชื่อม ×', L.w ?? 1, .3, 3, .05, x => (+x).toFixed(2)) + '<div class="row"><button id="lDel">🗑 ลบเส้นทางเชื่อมของที่นี่</button></div>' : '<div class="row"><button id="lMake">＋ สร้างเส้นทางเชื่อมจากวงกลมส้มไปถนนที่ใกล้สุด</button></div><p class="sub">สร้างแล้วจะปรับความกว้างได้ที่นี่ และดึงจุดดัดเส้นด้วยเครื่องมือ “ถนน” ได้</p>'}`;
   act('#lMake', () => { if (UX.linkLead(o)) { UX.persist(); render() } else flashStatus('ไม่พบถนนให้ต่อ') });
   bindSliders((k, v) => { L.w = v }, () => { UX.setLeadW(o, L.w ?? 1); leadSet(o, { w: L.w }); UX.persist(); render() });
   act('#lDel', () => { if (confirm('ลบเส้นถนนทางเชื่อมของ ' + ownerName(o.id) + '?')) { UX.dropLead(o); UX.persist(); render() } });
   return
  }
  body.innerHTML = `<p class="sub"><b style="color:#ffb347">ลากวงกลมส้ม</b> = จุดที่ทางเดินต่อกับถนน (ย้ายให้ตรงประตู/ภาพอาคารได้) · ทางเชื่อมจากถนนมาถึงประตู (หมุดฟ้า) · ปรับให้ตรงกับภาพอาคาร ไม่ใหญ่เกิน/ไม่เลยประตู</p>
  <b class="sec">โหมด</b>
  <div class="row" style="flex-wrap:wrap">${mb('auto', '🤖 ออโต้')}${mb('custom', '✏ วาดเอง')}${mb('none', '⛔ ไม่มีทางเชื่อม')}</div>
  <p class="sub">${mode === 'auto' ? 'ออโต้ = ออกทางด้านหน้าตามที่บ้านหัน แล้วหาทางต่อถนน' : mode === 'custom' ? 'วาดเอง = คลิกบนแผนที่ต่อจากประตูไปยังถนน · ลากจุดเพื่อย้าย · Shift+คลิกจุด = ลบ · ปลายเส้นควรแตะถนน' : 'ไม่มีทางเชื่อม = ไม่สร้างถนนไปที่นี่ (ต่อเองด้วยเครื่องมือถนน หรือทาพื้น)'}</p>
  ${mode !== 'none' ? slider('lw', 'ความกว้างทางเชื่อม ×', L.w ?? 1, .3, 3, .05, x => (+x).toFixed(2)) : ''}
  ${mode === 'custom' ? `<p class="sub">จุดที่วางแล้ว: <b>${L.pts?.length || 0}</b></p><div class="row"><button id="lUndo"${L.pts?.length ? '' : ' disabled'}>↶ ลบจุดสุดท้าย</button><button id="lClear"${L.pts?.length ? '' : ' disabled'}>ล้างเส้น</button></div>` : ''}
  <div class="row"><button id="lReset"${o.lead ? '' : ' disabled'}>⟲ คืนค่าออโต้</button></div>`;
  body.querySelectorAll('[data-lm]').forEach(b => b.onclick = once(() => { leadSet(o, { mode: b.dataset.lm }); UX.refresh() }));
  bindSliders((k, v) => { if (k === 'lw') { o.lead = o.lead || { mode }; o.lead.w = v } }, () => { leadSet(o, { w: o.lead?.w }); UX.refresh(); render() });
  act('#lUndo', once(() => { const pts = [...(o.lead.pts || [])]; pts.pop(); leadSet(o, { pts }); UX.refresh() }));
  act('#lClear', once(() => { leadSet(o, { pts: [] }); UX.refresh() }));
  act('#lReset', once(() => { delete o.lead; UX.refresh() }))
 }
 function leadPtAt(o, p) {
  const a = center(o), L = o.lead?.pts || [];
  for (let i = L.length - 1; i >= 0; i--) {
   const c = canonical(o, a.u + L[i].du, a.v + L[i].dv), q = project(c.u, c.v);
   if (nearPx(q, p, 13)) return i
  }
  return -1
 }
 function leadSnap(o, w) { const q = canonical(o, w.u, w.v), a = center(o), r = x => Math.round(x * 2) / 2; return { du: r(q.u - a.u), dv: r(q.v - a.v) } }
 /* v98.836 · tabEntry (yellow / green walk cells) removed */

 /* ---------- overlay: veil + rings, then handles ---------- */
 const baseOverlay = UX.overlay;
 const refFeet = o => refPos || (d => project(d.u, d.v))(UX.entryOf(o));
 let refCv = null;
 function drawRefChar(gg, t) {
  const o = loc(place.id);
  if (!o || o.id === 'square') return;
  const p = refFeet(o), hs = charScale('hero'), tmp = g, H = CharSize.VILLAGE_HERO_PX * hs;
  g = gg;
  try {
   ellipse(p.x, p.y, 16.9 * hs, 7.8 * hs, '#182b2877');
   const paint = (c, q) => (drawChar('hero', c, q, 'SE', H) || TownArt.hero(c, q, 'SE', t, false, H, 'SE'));
   if (refSolid) paint(gg, p);
   else { // silhouette: same size/pose, one flat colour, so the building edge stays visible through it
    const W = Math.ceil(H * 1.6), HH = Math.ceil(H * 1.3);
    refCv = refCv || document.createElement('canvas');
    if (refCv.width !== W || refCv.height !== HH) { refCv.width = W; refCv.height = HH }
    const c = refCv.getContext('2d'); c.clearRect(0, 0, W, HH); g = c;
    paint(c, { x: W / 2, y: HH - 12 });
    c.globalCompositeOperation = 'source-in'; c.fillStyle = '#ff5ec8'; c.fillRect(0, 0, W, HH); c.globalCompositeOperation = 'source-over';
    gg.save(); gg.globalAlpha = .62; gg.drawImage(refCv, p.x - W / 2, p.y - HH + 12); gg.restore()
   }
  } finally { g = tmp }
 }
 UX.overlay = function(gg, t) {
  baseOverlay(gg, t);
  try {
   if (editing && !testWalk) drawOverlay(gg);
   if (editing && !testWalk && place && refChar) drawRefChar(gg, t)
  } finally {
   if (ovHit === false) ovCache = { sig: ovFrameSig, ok: ovFrameSig !== null, ring: !!bufs.ring?.used };
   ovHit = null;
   for (const b of Object.values(bufs)) b.used = false
  }
 };

 function screenLayer(gg, cv, alpha = 1) {
  gg.save();
  gg.setTransform(1, 0, 0, 1, 0, 0);
  gg.globalAlpha = alpha;
  gg.drawImage(cv, 0, 0);
  gg.restore()
 }

 /* walk cells: half-cell units from the place centre, in the place's own axes (see courtCellPath in village-town.html) */

 /* v91.3: drag a side of the blue footprint in/out (steps follow the grid mode); double-click a side = shrink to the picture */
 function fpEdgeAt(o, w) {
  const F = window.VillageFootprint, a = center(o), q = canonical(o, w.u, w.v), f = F.fpOf(o), du = q.u - a.u, dv = q.v - a.v, tol = 0.35;
  const inU = dv >= -f.v0 - tol && dv <= f.v1 + tol, inV = du >= -f.u0 - tol && du <= f.u1 + tol;
  let best = null;
  const t = (k, d, ok) => { if (ok && d < tol && (!best || d < best.d)) best = { k, d } };
  t('u0', Math.abs(du + f.u0), inU); t('u1', Math.abs(du - f.u1), inU);
  t('v0', Math.abs(dv + f.v0), inV); t('v1', Math.abs(dv - f.v1), inV);
  return best && best.k
 }
 function fpEdgeSet(o, k, du, dv) {
  const F = window.VillageFootprint, step = UX.gridMode() === '1x1' ? 1 : 0.5, v = { u0: -du, u1: du, v0: -dv, v1: dv }[k],
   n = Math.round(v / step) * step, f = F.fpOf(o);
  UX.setFootprint(o, F.nudgeEdge(f, k, n - f[k]))
 }
 function cellAt(o, w) {
  const a = center(o), q = canonical(o, w.u, w.v), fp = window.VillageFootprint.fpOf(o), du = q.u - a.u, dv = q.v - a.v;
  if (du < -fp.u0 || du >= fp.u1 || dv < -fp.v0 || dv >= fp.v1) return null;
  const iu = Math.floor(du * 2), iv = Math.floor(dv * 2);
  return UX.gridMode() === '1x1' ? [iu - (iu & 1), iv - (iv & 1)] : [iu, iv]
 }
 function paintRect(o, c) {
  drag.have = new Map(drag.base); drag.layers = { ...drag.baseLay };
  const n = UX.gridMode() === '1x1' ? 2 : 1, c0 = drag.c0;
  const u0 = Math.min(c0[0], c[0]), u1 = Math.max(c0[0], c[0]) + n - 1, v0 = Math.min(c0[1], c[1]), v1 = Math.max(c0[1], c[1]) + n - 1;
  for (let u = u0; u <= u1; u++) for (let v = v0; v <= v1; v++) paintCells(o, [u, v], 1)
 }
 function paintCells(o, c, one) {
  const fp = window.VillageFootprint.fpOf(o), n = one ? 1 : UX.gridMode() === '1x1' ? 2 : 1;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
   const u = c[0] + i, v = c[1] + j, k = u + ',' + v;
   if (u < -fp.u0 * 2 || u >= fp.u1 * 2 || v < -fp.v0 * 2 || v >= fp.v1 * 2) continue;
   if (drag.mode === 'layer') { if (drag.have.has(k)) { if (courtLayerVal === (o.court?.z || 0)) delete drag.layers[k]; else drag.layers[k] = courtLayerVal } }
   else if (drag.mode === 'add') drag.have.set(k, [u, v]); else drag.have.delete(k)
  }
  terrainDirty = true
 }
 /* v92.00 · uniform walk-strip width: every row of the yellow strip is re-centred to N half-cells (wide rows = sideways runs are left alone) */
 function courtRows(cells) { const m = new Map(); for (const [iu, iv] of cells) { if (!m.has(iv)) m.set(iv, []); m.get(iv).push(iu) } return m }
 function courtWidthOf(cells) { const w = [...courtRows(cells).values()].map(r => r.length).filter(n => n <= 8).sort((a, b) => a - b); return w.length ? w[w.length >> 1] : 4 }
 function setCourtWidth(o, N) { const e = estate(o), out = []; for (const [iv, r] of courtRows(o.court.cells)) { if (r.length > 8) { r.forEach(iu => out.push([iu, iv])); continue } const c = (Math.min(...r) + Math.max(...r) + 1) / 2, a0 = Math.round(c - N / 2); for (let i = 0; i < N; i++) { const iu = a0 + i; if (iu >= e.left * 2 && iu < e.right * 2) out.push([iu, iv]) } } o.court = { ...o.court, cells: out } }
 function autoCells(o) {
  const e = estate(o), a = center(o), d = door(o);
  let dl = o.facing === 'SE' ? { u: d.v - a.v, v: d.u - a.u } : { u: d.u - a.u, v: d.v - a.v };
  const set = new Map(), end = { u: 0, v: e.front - .25 };
  for (let t = 0; t <= 1.0001; t += .05) {
   const u = dl.u + (end.u - dl.u) * t, v = dl.v + (end.v - dl.v) * t, iu = Math.floor(u * 2) - 1, iv = Math.floor(v * 2);
   for (let i = 0; i < 4; i++) { const k = (iu + i) + ',' + iv; set.set(k, [iu + i, iv]) }
  }
  return [...set.values()].filter(c => c[0] >= e.left * 2 && c[0] < e.right * 2 && c[1] >= e.back * 2 && c[1] < e.front * 2)
 }
 function drawOverlay(gg) {
  drawSnapGhost(gg);
  if(place?.tab==='iron' && fenceState?.from && iron.renderer()){
   const p=toScreen(baseOf('inn'),...fenceState.from);
   const post=iron.renderer().tile(0,0,0);
   gg.save();gg.globalAlpha=.78;gg.drawImage(post,p.x-80,p.y-108,160,160);
   if(fenceState.hover){
    const q=toScreen(baseOf('inn'),...fenceState.hover),n=Math.min(80,Math.max(1,Math.round(Math.hypot(fenceState.hover[0]-fenceState.from[0],fenceState.hover[1]-fenceState.from[1])/2.35)));
    gg.globalAlpha=.54;
    for(let j=1;j<=n;j++)gg.drawImage(post,p.x+(q.x-p.x)*j/n-80,p.y+(q.y-p.y)*j/n-108,160,160)
   }
   gg.restore()
  }
  const z = scale * zoom,
   o = place && loc(place.id);
  if (o && place.tab === 'entry' && o.id !== 'square') {
   const a = center(o), gDrag = drag?.type === 'cells' && drag.green, cells = drag?.type === 'cells' && !gDrag ? [...drag.have.values()] : (o.court?.cells || []);
   const gcells = gDrag ? [...drag.have.values()] : (o.green?.cells || []);   /* v97.46 · green cells */
   gg.save(); gg.fillStyle = 'rgba(70,200,110,.5)'; gg.strokeStyle = '#3fd27a'; gg.lineWidth = 1.5 / z;
   for (const [iu, iv] of gcells) { gg.beginPath(); [[iu, iv], [iu + 1, iv], [iu + 1, iv + 1], [iu, iv + 1]].forEach(([x, y], i) => { const c = canonical(o, a.u + x / 2, a.v + y / 2), s2 = project(c.u, c.v); gg[i ? 'lineTo' : 'moveTo'](s2.x, s2.y) }); gg.closePath(); gg.fill(); gg.stroke() }
   gg.restore();
   gg.save(); gg.fillStyle = 'rgba(255,214,64,.55)'; gg.strokeStyle = '#ffd840'; gg.lineWidth = 1.5 / z;
   for (const [iu, iv] of cells) { gg.beginPath(); [[iu, iv], [iu + 1, iv], [iu + 1, iv + 1], [iu, iv + 1]].forEach(([x, y], i) => { const c = canonical(o, a.u + x / 2, a.v + y / 2), s2 = project(c.u, c.v); gg[i ? 'lineTo' : 'moveTo'](s2.x, s2.y) }); gg.closePath(); gg.fill(); gg.stroke() }
   const lays = drag?.type === 'cells' ? drag.layers : (o.court?.layers || {}), zz = o.court?.z || 0;
   if (courtLayer || Object.keys(lays).length || zz) {
    gg.font = 'bold ' + 11 / z + 'px AgThai,system-ui'; gg.textAlign = 'center'; gg.textBaseline = 'middle';
    for (const [iu, iv] of cells) {
     const val = lays[iu + ',' + iv] ?? zz;
     if (!courtLayer && val === zz && !(iu + ',' + iv in lays)) continue;
     const c = canonical(o, a.u + (iu + .5) / 2, a.v + (iv + .5) / 2), q = project(c.u, c.v);
     gg.fillStyle = val === zz ? '#3b3320' : '#ff5a3c'; gg.fillText((val > 0 ? '+' : '') + val, q.x, q.y)
    }
   }
   gg.restore()
  }
  if (place?.tab==='iron')return;
  if (place) {
   stamp('hole', q => {
    if (o && hasFrame(o)) {
     const e = estate(o),
      pts = [
       [e.left - .6, e.back - .6],
       [e.right + .6, e.back - .6],
       [e.right + .6, e.front + 2.2],
       [e.left - .6, e.front + 2.2]
      ].map(([a, b]) => plotScreen(o, a, b));
     q.beginPath();
     pts.forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](p.x, p.y));
     q.closePath();
     q.fill()
    } else {
     const b = baseOf(place.id),
      p = b ? project(b.u, b.v) : null;
     if (p) {
      q.beginPath();
      q.ellipse(p.x, p.y, 240, 120, 0, 0, Math.PI * 2);
      q.fill()
     }
    }
   });
   const V = buf('veil'),
    v = V.cv.getContext('2d');
   if (!ovDecide(gg)) {
    v.setTransform(1, 0, 0, 1, 0, 0);
    v.globalCompositeOperation = 'source-over';
    v.clearRect(0, 0, V.cv.width, V.cv.height);
    v.fillStyle = 'rgba(5,14,11,.6)';
    v.fillRect(0, 0, V.cv.width, V.cv.height);
    v.globalCompositeOperation = 'destination-out';
    v.drawImage(bufs.hole.cv, 0, 0);
    v.globalCompositeOperation = 'source-over'
   }
   screenLayer(gg, V.cv)
  }
  if (bufs.ring?.used) {
   const R = bufs.ring.cv,
    O = buf('ringOut'),
    q = O.cv.getContext('2d'),
    d = Math.max(1.5, devicePixelRatio * 1.3);
   if (!ovDecide(gg)) {
   q.setTransform(1, 0, 0, 1, 0, 0);
   q.globalCompositeOperation = 'source-over';
   q.clearRect(0, 0, O.cv.width, O.cv.height);
   for (const [dx, dy] of [
     [d, 0],
     [-d, 0],
     [0, d],
     [0, -d],
     [d * .7, d * .7],
     [-d * .7, d * .7],
     [d * .7, -d * .7],
     [-d * .7, -d * .7]
    ]) q.drawImage(R, dx, dy);
   q.globalCompositeOperation = 'source-in';
   q.fillStyle = '#fff';
   q.fillRect(0, 0, O.cv.width, O.cv.height);
   q.globalCompositeOperation = 'destination-out';
   q.drawImage(R, 0, 0);
   q.globalCompositeOperation = 'source-over'
   }
   screenLayer(gg, O.cv, .95)
  }
  if (UX.getMode() === 'chars' && selChar) {
   const p = charPos(selChar),
    s = charScale(selChar);
   if (p) {
    gg.save();
    gg.lineWidth = 2.5 / z;
    gg.strokeStyle = '#9ff3f5';
    gg.beginPath();
    gg.ellipse(p.x, p.y, 24 * s, 11 * s, 0, 0, Math.PI * 2);
    gg.stroke();
    gg.restore()
   }
  }
  if (!place) return;
  // item dots of this place
  handleBudget = 4;
  for (const e of frame) {
   if (e.owner !== place.id) continue;
   const on = inSel(e.key);
   gg.save();
   gg.beginPath();
   gg.arc(hx(e), hy(e), (on ? 7 : hoverKey === e.key ? 6 : 4) / z, 0, Math.PI * 2);
   gg.fillStyle = e.hidden ? '#c9504a' : on ? '#9ff3f5' : e.key.startsWith('add:') ? '#a8e07a' : '#e5c06b';
   gg.globalAlpha = place.tab === 'items' || on ? 1 : .55;
   gg.fill();
   gg.lineWidth = 1.2 / z;
   gg.strokeStyle = '#1d2b24';
   gg.stroke();
   gg.restore()
  }
  if (!o) return;
  if (o.id !== 'square' && place.tab === 'lead') {
   const L = o.lead, ptsW = (L?.pts || []).map(q => { const a = center(o), c = canonical(o, a.u + q.du, a.v + q.dv); return project(c.u, c.v) }), g0 = gate(o), gp = project(g0.u, g0.v);
   gg.save(); gg.lineWidth = 3 / z; gg.strokeStyle = '#ffb347'; gg.setLineDash([8 / z, 6 / z]);
   if (L?.mode === 'custom' && ptsW.length) { gg.beginPath(); gg.moveTo(gp.x, gp.y); ptsW.forEach(q => gg.lineTo(q.x, q.y)); gg.stroke(); gg.setLineDash([]); ptsW.forEach((q, i) => { gg.beginPath(); gg.arc(q.x, q.y, 6 / z, 0, 7); gg.fillStyle = i === ptsW.length - 1 ? '#ffb347' : '#ffe0a8'; gg.fill(); gg.strokeStyle = '#1d2b24'; gg.lineWidth = 1.5 / z; gg.stroke() }) }
   gg.setLineDash([]); gg.beginPath(); gg.arc(gp.x, gp.y, 9 / z, 0, 7); gg.fillStyle = 'rgba(255,179,71,.35)'; gg.fill(); gg.strokeStyle = '#ffb347'; gg.lineWidth = 2.5 / z; gg.stroke();
   gg.restore()
  }
  // entrance pin
  if (o.id !== 'square') {
   const d = UX.entryOf(o),
    p = project(d.u, d.v),
    big = place.tab === 'entry';
   gg.save();
   gg.fillStyle = '#9ff3f5';
   gg.strokeStyle = '#fff';
   gg.lineWidth = 2 / z;
   gg.beginPath();
   gg.arc(p.x, p.y, (big ? 9 : 6) / z, 0, Math.PI * 2);
   gg.fill();
   gg.stroke();
   if (big) {
    gg.font = `${12/z}px VillageThai,system-ui`;
    gg.textAlign = 'center';
    gg.fillStyle = '#fff';
    gg.fillText('ทางเข้า', p.x, p.y - 14 / z)
   }
   gg.restore()
  }
 }

 // keep the panel in step with the map: mode switches, undo/redo, test walk
 let lastSig = '';
 let tickAt = 0;
 (function tick(now) {
  /* v98.1178 · outside the editor this only has to notice a change now and then: JSON.stringify(data) of the whole village ran on EVERY animation frame (all game long, even indoors) */
  if (!editing && !place && now - tickAt < 300) { requestAnimationFrame(tick); return }
  tickAt = now;
  if (place && testWalk) leave(true);
  const sig = [editing, testWalk, UX.getMode(), place?.id, place?.tab, place?.keys.join(), selChar, frame.length, JSON.stringify(data).length, UX.undoMark(), UX.selectedRoad?.(), UX.roadList?.().length, courtDraw].join('|');
  if (sig !== lastSig && !sliding && !picker?.open) {
   lastSig = sig;
   render()
  }
  requestAnimationFrame(tick)
 })();

 /* ---------- push the whole layout (roads, places, asset edits, frames, characters) as the game's default layout ---------- */
 if (window.GitHubPush) {
  const tools = document.getElementById('toolsPanel'),
   row = document.createElement('div');
  row.className = 'edit-row';
  row.style.marginTop = '6px';
  const push = document.createElement('button');
  push.textContent = '⬆ บันทึกผังขึ้นเกม (GitHub)';
  row.append(push);
  (document.getElementById('reset') || tools.lastChild).after(row);
  window.VillageLayoutPush = () => {
   if (place) leave(true);
   push.click()
  };
  push.onclick = async () => {
   if (!GitHubPush.config().token) {
    GitHubPush.openSettings(() => push.click());
    return
   }
   const st = document.getElementById('status');
   push.disabled = true;
   try {
    const snap = UX.snapshot(),
     body = '// Village default layout — saved from the in-game editor ' + new Date().toISOString() + '.\nwindow.VillageDefaultLayout=' + JSON.stringify(snap, null, 2) + ';\n';
    const sha = await GitHubPush.commit('Village layout from editor (' + Object.keys(snap.places).length + ' places' + (snap.assets ? ' + asset edits' : '') + ')', async head => {
     const files=[],old=await head.read('js/village-layout-v67.js');
     // v86: compare the layout itself (not the timestamp line) so an unchanged layout is not re-pushed
     if((old||'').replace(/^\/\/.*\n/,'')!==body.replace(/^\/\/.*\n/,''))files.push({path:'js/village-layout-v67.js',content:body});
     // everything else the village editor keeps outside the layout snapshot → js/game-settings.js
     const keys=[UPLOAD_KEY,'project-a-village-custom-places-v1','project-a-village-hidden-places-v1','place-maps-v1','projectA.roadShape','projectA.roadBlend','project-a-npc-routes-v1','walk-speed-v1','map-char-scale-v1','depth-style-v1','place-art-frames-v1','art-lights-v1','asset-hero-ratio-v1'],vals={};
     for(const k of keys){const v=localStorage.getItem(k);if(v!==null)vals[k]=v}
     const text=await head.read('js/game-settings.js')||'',settings=GitHubPush.parseSettings(text)||{};
     if(Object.entries(vals).some(([k,v])=>settings[k]!==v)){Object.assign(settings,vals);files.push({path:'js/game-settings.js',content:GitHubPush.settingsFile(settings)})}
     return files
    }, m => st.textContent = m);
    st.textContent = sha ? '⬆ push ผังหมู่บ้านแล้ว · ' + sha : 'ไม่มีอะไรต้อง push'
   } catch (e) {
    st.textContent = 'push ไม่สำเร็จ: ' + e.message
   } finally {
    push.disabled = false
   }
  };
  const tb = document.getElementById('townTools');
  if (tb) {
   const s = GitHubPush.settingsButton();
   s.classList.add('gh');
   s.title = 'ตั้งค่า GitHub (token / repo)';
   s.innerHTML = '<b>⚙</b><span>GitHub</span>';
   tb.append(s)
  }
 }
 if (typeof EDIT_PAGE !== 'undefined' && EDIT_PAGE) {
  const tp = document.getElementById('toolsPanel');
  if (tp) tp.style.display = 'none'; // everything it held now lives in the top bar and the side panel
 }

 /* v98.522 · the order frame painted for a PLACE (data.buildings[id].zo, cells of 0.5 in world axes from the place centre) → composite footprint in world cells, or null = use the plot rectangle */
 const buildingOrder = o => { const t = data.buildings[o.id]; if (!t || !Array.isArray(t.zo) || !t.zo.length) return null; const c = center(o); return window.PieceGeometry.footprint({ zo: t.zo, orderU: t.orderU, orderV: t.orderV }, c.u, c.v, false) };
 window.VillageAssetEdit = {
  buildingOrder,
  /* v98.1485 · a PLACE with a red frame dragged on the map: its red frame snaps to / is pushed off the red frames of everything else (other places, their pieces, the 3D fence)
     and the plots of places without a red frame. null = the place has no red frame (the old plot rule applies) */
  placeSnap(o, raw, grid, mode) {
   const t = data.buildings[o.id]; if (!window.BuildSnap || !t?.block) return null;
   const c0 = center(o), parts = partsAt({ zb: t.zb, blockU: t.blockU, blockV: t.blockV, fw: t.fw, fh: t.fh }, 0, 0, true), F = window.VillageFootprint;
   /* the place moves with its own pieces (tables, barrels, the 3D fence of the inn): their red frames are part of the moving shape */
   const all = solidWorld(), others = all.filter(x => x.owner !== o.id);
   for (const x of all) if (x.owner === o.id && !x.id.startsWith('bld:')) for (const q of x.parts) parts.push({ u0: q.u0 - c0.u, u1: q.u1 - c0.u, v0: q.v0 - c0.v, v1: q.v1 - c0.v });
   for (const l of locations) if (l !== o && !data.buildings[l.id]?.block && F) { const r = F.worldRect(l, center(l)); others.push({ id: 'plot:' + l.id, parts: [{ u0: r.iu / 4, u1: (r.iu + r.w) / 4, v0: r.iv / 4, v1: (r.iv + r.h) / 4 }] }) }
   const r = window.BuildSnap.place({ parts, want: raw, grid, others, step: window.VillageGrid.stepCells(mode || modeNow()), tol: altHeld ? 0 : .35, collide: !stackOn() });
   placeGhost = { t: performance.now(), parts: parts.map(q => ({ u0: q.u0 + r.u, u1: q.u1 + r.u, v0: q.v0 + r.v, v1: q.v1 + r.v })), block: true, ok: r.free, pushed: !!r.pushed, guides: r.guides, wanted: r.wanted, others };
   return r;
  },
  hasRed: id => !!data.buildings[id]?.block,   /* v98.835 · this place is walled by its red frame (village-town.html skips the old footprint wall for it) */
  blockedAt, floorAt, exactOf: id => exact.get(id)?.b || null, refreshExact, model3d: id => { const o = locations.find(x => x.id === id), m = o && modelOf(o); return m ? { A: modelMatrix(o, m), centre: center(o), site: m.site } : null },   /* v98.1492 · for tests */ blocks: () => blockBoxes().map(r => ({ u0: r.u0, u1: r.u1, v0: r.v0, v1: r.v1 })),
  refreshPanel: () => { try { render() } catch (_) {} },
  charScale,
  drawChar,
  frozen: () => editing && !testWalk && UX.getMode() === 'chars',
  showActors: () => editing && !testWalk && UX.getMode() === 'chars',
  enter,
  leave: () => leave(true),
  placeId: () => place?.id || null,
  wkSharpOf: o => { try { return wkSharpOf(o) } catch (_) { return null } },
  wkBlendOf: o => { try { return wkBlendOf(o) } catch (_) { return null } },
  footprintEditing: () => false,   /* v98.835 · the old blue plot area is not edited / shown any more (dashed outline stays as the placement plot) */
  _unusedFootprintEditing: () => place ? place.tab === 'building' : null, // false = another tab is open: the blue area hides, a dashed yellow outline stays
  itemKeys: owner => frame.filter(e => e.owner === owner && !e.hidden).map(e => e.key),
  select: ks => { if (place) { place.keys = [...ks]; place.tab = 'items'; render() } },
  pick: key => selectItem(key),
  /* v98.291 · bridge for js/piece-detail.js (the detailed single-piece window) */
  frameList: () => frame.map(e => ({ key: e.key, art: e.art, label: e.label, own: frOwn(e.ov || {}), block: !!(e.geo || e.ov)?.block })),   /* v98.692 · for tests / tools */
  detail: {
   /* v98.522 · key 'bld:<placeId>' = the PLACE itself (its order frame zo / orderU / orderV live in data.buildings[id]); no red frame, no art transforms */
   get caps() { return bldDetail ? { rot: false, slant: false, block: true, entry: true, frames: false, zoom: 0.55, note: 'สถานที่: 🟦 กรอบฟ้า = การบัง (ระบายให้เท่าส่วนที่แตะพื้นจริง รวมเฉลียง/ปีกยื่น) · 🟥 กรอบแดง = การชน — ติ๊ก "บล็อกเดิน" แล้วตัวละคร/NPC เดินทะลุกรอบแดงไม่ได้ ส่วนที่ไม่ระบายแดง (ทางเข้า ลาน) เดินผ่านได้ · พื้นฟ้าเดิมของแปลง/ช่องเหลือง/ช่องเขียว ยกเลิกแล้ว — ยังไม่ระบายกรอบแดง = เดินทะลุสถานที่ได้' } : { rot: false, slant: false } },   /* v98.838 · the same piece tools as the sub-maps: size ± · base tilt (เอียงฐาน) · pole tilt (เอียงเสา) · flip — no rotate / no ↗↙↖↘ slant */
   item: key => { if (String(key).startsWith('bld:')) { const o = locations.find(x => x.id === key.slice(4)); bldDetail = !!o; return o ? { key, label: bldName[o.id] || o.name || o.id, ax: 0, ay: 0, bld: o } : null } bldDetail = false; return frame.find(e => e.key === key) || null },
   ov: key => { if (String(key).startsWith('bld:')) return data.buildings[key.slice(4)] || {}; const o = data.edit[key] || {}, E = frame.find(e => e.key === key); return E ? geoOv(o, E.art) : o },   /* v98.692 · the window shows the frame the piece really uses (own → picture's template) */
   edit(key, fn, checkpoint) {
    if (checkpoint) UX.checkpoint();
    if (!String(key).startsWith('bld:') && window.ArtFrames) {
     const E = frame.find(e => e.key === key), AF = window.ArtFrames;
     if (E && AF.has(E.art)) {
      const o = ovOf(key), wasOwn = frOwn(o);
      if (!wasOwn) { const m = AF.materialize({ ...o, art: E.art, width: 100 }); for (const k of FR_FIELDS) if (m[k] != null) o[k] = m[k] }   /* edit on top of what is shown */
      const before = JSON.stringify(FR_FIELDS.map(k => o[k] ?? null));
      fn(o);
      if (!wasOwn) { if (JSON.stringify(FR_FIELDS.map(k => o[k] ?? null)) === before) { for (const k of [...FR_FIELDS, 'fo']) delete o[k] } else o.fo = true }   /* nothing in the frame changed → keep following the picture */
      clean(key); UX.persist(); render(); return
     }
    }
    if (String(key).startsWith('bld:')) { const id = key.slice(4), b = data.buildings[id] || (data.buildings[id] = {}); fn(b); for (const k of ['zo', 'orderU', 'orderV', 'sw', 'sh', 'tall', 'zb', 'fw', 'fh', 'blockU', 'blockV', 'artX', 'artY', 'sky', 'skx', 'pm']) if (b[k] == null || b[k] === 0 || b[k] === '' || (Array.isArray(b[k]) && !b[k].length)) delete b[k]; if (!b.block) delete b.block; if (!b.f) delete b.f; if (b.s == null || Math.abs(b.s - 1) < .0005) delete b.s; try { buildingRec(id) } catch (e) { }   /* v98.841 · the place's size next to the hero is stored (asset-hero-ratio) */ if (!Object.keys(b).length) delete data.buildings[id]; UX.persist(); try { rebuildBlocks() } catch (e) { } render(); return }
    fn(ovOf(key)); clean(key); UX.persist(); render()
   },
   /* v98.873 · 📍 entrance point (o.entry) of a place, in the window's local frame (origin = the place centre) */
   entry: {
    get: key => { const o = String(key).startsWith('bld:') && locations.find(x => x.id === key.slice(4)); if (!o) return null; const a = center(o), d = UX.entryOf(o); return { u: d.u - a.u, v: d.v - a.v, custom: !!o.entry } },
    begin: () => UX.checkpoint(),
    set: (key, u, v) => { const o = locations.find(x => x.id === String(key).slice(4)); if (!o) return; const a = center(o); UX.setEntry(o, { u: a.u + u, v: a.v + v }, true); UX.persist(); render() },
    reset: key => { const o = locations.find(x => x.id === String(key).slice(4)); if (!o || !o.entry) return; UX.checkpoint(); delete o.entry; UX.persist(); render() }
   },
   check: key => String(key).startsWith('bld:') ? ((data.buildings[key.slice(4)] || {}).chk || {}) : chkEff(frame.find(e => e.key === key)?.art, data.edit[key] || {}),   /* v98.719 · review ticks (see PieceDetail.gauge) */
   setCheck(key, f, v) { UX.checkpoint(); const bld = String(key).startsWith('bld:'), o = bld ? (data.buildings[key.slice(4)] ||= {}) : ovOf(key), c = { ...(bld ? (o.chk || {}) : chkEff(frame.find(e => e.key === key)?.art, o)) }; if (v) c[f] = 1; else delete c[f]; if (Object.keys(c).length) o.chk = c; else delete o.chk; if (!bld) clean(key); UX.persist(); render() },
   frames: window.ArtFrames ? {
    autoNote: 'ยังไม่มีค่าของภาพนี้ (ชิ้นนี้ยังไม่มีกรอบ ให้วางกรอบฟ้า/แดงก่อน)',
    state: key => { const E = frame.find(e => e.key === key); if (!E) return null; const AF = window.ArtFrames, o = data.edit[key] || {}, own = frOwn(o); return { own, tpl: AF.has(E.art), uses: frame.filter(e => e.art === E.art && !e.hidden && !frOwn(e.ov || {})).length } },
    saveToArt: key => { const E = frame.find(e => e.key === key); if (!E) return; const o = ovOf(key), AF = window.ArtFrames; if (!frOwn(o) && !AF.has(E.art)) { flashStatus('วางกรอบฟ้า/แดงของชิ้นนี้ก่อน แล้วค่อยบันทึกลงภาพ'); return } UX.checkpoint(); try { sizeRec(key) } catch (e) { }   /* v98.718 · and the size next to the hero */ AF.saveFrom({ ...o, ...window.ArtFrames.effective({ ...o, art: E.art, width: 100 }), art: E.art, width: 100, s: o.s, f: o.f, chk: chkEff(E.art, o) }); for (const k of [...FR_FIELDS, 'fo', 'chk']) delete o[k]; clean(key); UX.persist(); render() },
    applyAll: key => { const E = frame.find(e => e.key === key); if (!E) return 0; UX.checkpoint(); let n = 0; const tc = window.ArtFrames?.get?.(E.art)?.chk; for (const e of frame) if (e.art === E.art) { const o = data.edit[e.key]; if (o && frOwn(o)) { for (const k of [...FR_FIELDS, 'fo']) delete o[k]; if (tc) delete o.chk; clean(e.key); n++ } else if (o && tc && o.chk) { delete o.chk; clean(e.key) } } UX.persist(); render(); return n },
    useArt: key => { const o = data.edit[key]; if (!o) return; UX.checkpoint(); for (const k of [...FR_FIELDS, 'fo']) delete o[k]; if (window.ArtFrames?.get?.(frame.find(e => e.key === key)?.art)?.chk) delete o.chk; clean(key); UX.persist(); render() }
   } : null,
   /* draws the piece, with its own edit (size, turn, flip, slant, swapped picture) but WITHOUT the map offset, at (0,0) of the context q */
   drawTo(q, E, ov) {
    if (E.bld) { const main = g; g = q; try { const c = center(E.bld), p = project(c.u, c.v); q.save(); q.translate(-p.x, -p.y); drawB(E.bld); q.restore() } catch (e) { } finally { g = main } return }
    const main = g, s = ov.s ?? 1, r = (ov.r || 0) * Math.PI / 180, ix = ov.ix ?? 1, iy = ov.iy ?? 1, k = ov.kind && KINDS[ov.kind] ? ov.kind : null;
    g = q;
    try {
     q.save(); window.PieceGeometry.apply(q, ov); if (r) q.rotate(r); q.scale(ov.f ? -s : s, s); q.transform((ix + iy) / 2, (iy - ix) / 2, (iy - ix) / 2, (ix + iy) / 2, 0, 0); if (ov.skx || ov.sky) q.transform(1, Math.tan((ov.sky || 0) * Math.PI / 180), Math.tan((ov.skx || 0) * Math.PI / 180), 1, 0, 0); q.translate(-E.ax, -E.ay);
     if (k) KINDS[k].draw({ x: E.ax, y: E.ay }); else E.base(q);
     q.restore()
    } catch (e) { } finally { g = main }
   }
  },
  itemWorld: key => { const E = frame.find(e => e.key === key); return E ? { x: E.x, y: E.y, owner: E.owner, hidden: E.hidden } : null },
  frameSig: () => JSON.stringify(data.frames),
  /* v98.329 · starter-item memory: VillageAssetEdit.starterInfo() shows what was held back · resetStarter(id?) forgets the frozen frame + list of one place (or all) so they are laid out again from the current numbers */
  starterInfo: () => ({ held: suppressedStarter.slice(), places: Object.fromEntries(Object.entries(data.starterKeys).map(([k, v]) => [k, v.length])) }),
  resetStarter: id => { if (id) { delete data.starterFrame[id]; delete data.starterKeys[id] } else { data.starterFrame = {}; data.starterKeys = {} } terrainDirty = true },
  dropPlace,
  openWorld,
  purgeOrphans,
  buildingReady,
  buildingList: () => Object.keys(artSpecs).filter(id => images['building_' + id]).map(id => ({ id, name: bldName[id] || loc(id)?.name || id, w: artSpecs[id][0] })),
  buildingPath: id => BUILDINGS[id] || null,
  assetReady,
  heroLayer: (u, v) => {
   for (const o of locations) {
    const c = o.court;
    if (!c || (!c.z && !c.layers)) continue;
    const e = window.VillageFootprint.fpOf(o), a0 = center(o), q = canonical(o, u, v), a = q.u - a0.u, b = q.v - a0.v;
    if (a < -e.u0 || a >= e.u1 || b < -e.v0 || b >= e.v1) continue;
    const k = Math.floor(a * 2) + ',' + Math.floor(b * 2);
    if (c.cells && !c.cells.some(x => x[0] + ',' + x[1] === k)) continue;
    return c.layers?.[k] ?? c.z ?? 0
   }
   return 0
  },
  resnapAll,
  frameCount: () => frame.length,
  decorList: () => Object.entries(DECOR_W).map(([id, [name, w]]) => ({ id, name, w })),
  get,
  set,
  artRect: transformRect,
  layerOf,
  kinds: () => Object.keys(KINDS),
  getSelection: () => place ? {
   type: 'place',
   id: place.id,
   tab: place.tab,
   keys: [...place.keys]
  } : null
 };
 try {
  const s = JSON.parse(localStorage.getItem(STORE) || 'null');
  set(s ? s.assets : window.VillageDefaultLayout?.assets)
 } catch (e) {
  console.warn('Village assets:', e.message)
 }
})();
