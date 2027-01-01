/* v92.12 · World map of Agrenor (world-map.html). Everything is drawn in code — no new images.
   Loop: pick a rumoured destination on the quest board → only the destination (a light beacon in the fog) and what you walk through are revealed →
   step out of the village hex by hex (time, food, HP) → encounters: battles (played in the flat card battle, embedded), chests, camps, shrines,
   merchants, traps, old maps → boss at the destination → reward, travel home along the known road.
   Fog levels per tile: hidden (black) · explored (dim, remembered) · visible (around the party; +1 sight on hills).
   Saved in localStorage 'agrenor-world-v1' (map only). v94: the clock, gold, potions, food, hero HP, fatigue and the party are the game's own
   (js/world-state.js) — S.gold, S.party, S.day … are live views of the one save. ?seed= starts a specific world, ?new=1 a fresh one. */
(function () {
  'use strict';
  const G = window.WorldGen, Q = new URLSearchParams(location.search), SAVE = window.WorldState?.WORLD || 'agrenor-world-v1';
  /* v98.1488 · ?world=lore = PREVIEW of the lore-scale world (js/world-scale.js · js/world-lore.js): own saves (js/world-state.js), and the buttons that would open
     the real game's pages (village, farm) stay on the map instead, so trying the preview never mixes with the real game */
  const LORE = !!window.WorldScale?.lore;
  function leave(url) { if (LORE) { toast('พรีวิวแผนที่ใหม่: ปุ่มนี้พาเข้าหน้าเกมจริง จึงปิดไว้ในโหมดพรีวิว'); return } location.href = url }
  const SCx = G.SCALE || 1;   /* v98.613 · 2 = the finer-grid world (js/world-scale.js): TWICE as many hexes each way, but a hex is drawn at the same size next to the characters as before — so the world itself is twice as wide and tall (the camera can zoom out further) */
  const R = 36, HW = Math.sqrt(3) * R, VS = 1.5 * R;                              // hex radius, width, row step
  const WW = Math.ceil(HW * (G.COLS + .5)) + 8, WH = Math.ceil(VS * (G.ROWS - 1) + 2 * R) + 8;
  const cv = document.getElementById('wm'); let g = cv.getContext('2d');
  /* v98.1633 · the map players see is 3D (js/world3d/view.js, loaded by js/world3d/world-page.js): V3 draws the land, the towns and the walkers, this file keeps every rule and draws
     the signs over it. The painted 2D map is left for the lore preview and for automated test browsers that do not ask for 3D (?view=3d). window.World3D is set in world-map.html. */
  const IN3D = !!window.World3D && !LORE && SCx === 2 && !!G.generate.real; let V3 = null;
  const K = G.key, wait = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let bord = null, bordSegs = [], bordNames = [], placeList = [], realmMap = null, frontierD = new Map(), frontD = new Map();   /* v98.1295 · the polity border layer (tint) + border lines + realm names */
  let W = 0, H = 0, dpr = 1, world = null, S = null, busy = false, modalOpen = false, hover = null;
  const cam = { x: WW / 2, y: WH / 2, z: 1, tx: null, ty: null, tz: null }, token = { x: 0, y: 0, bob: 0, walking: false, face: 1 };

  /* ---------- geometry ---------- */
  const center = (c, r) => ({ x: 4 + HW * (c + .5 * (r & 1)) + HW / 2, y: 4 + R + VS * r });
  function hexPath(ctx, x, y, rad = R) { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i - 30); ctx.lineTo(x + rad * Math.cos(a), y + rad * Math.sin(a)) } ctx.closePath() }
  function pixelToHex(px, py) {
    const x = px - 4 - HW / 2, y = py - 4 - R, q = (Math.sqrt(3) / 3 * x - y / 3) / R, rr = (2 / 3 * y) / R;
    let cx = q, cz = rr, cy = -cx - cz, rx = Math.round(cx), ry = Math.round(cy), rz = Math.round(cz);
    const dx = Math.abs(rx - cx), dy = Math.abs(ry - cy), dz = Math.abs(rz - cz);
    if (dx > dy && dx > dz) rx = -ry - rz; else if (dy > dz) ry = -rx - rz; else rz = -rx - ry;
    const r = rz, c = rx + (r - (r & 1)) / 2; return G.inside(c, r) ? { c, r } : null;
  }
  const tile = (c, r) => world.tiles[K(c, r)];
  const toScreen = (x, y) => ({ x: (x - cam.x) * cam.z + W / 2, y: (y - cam.y) * cam.z + H / 2 });
  const toWorld = (x, y) => ({ x: (x - W / 2) / cam.z + cam.x, y: (y - H / 2) / cam.z + cam.y });

  /* ---------- save ---------- */
  /* the travelling party (recruited in the village, js/world-state.js): HP carries over between fights; a fallen companion gets up wounded after the fight */
  const WS = window.WorldState;
  /* tell the village (js/village-mind.js): what happened out here becomes news and gossip back home; the party saw it */
  function ev(type, data = {}) { try { window.Mind?.emit(type, { witness: S.party.map(p => p.key), ...data }) } catch (e) { } }
  /* time spent in the village passes out here too; scouting jobs done in the village open up the map */
  function adoptVillage() {
    while (S.revealQueue > 0) {
      S.revealQueue--; const d = destOf() || world.dests.find(x => !S.done[x.id]);
      if (d) { const p = G.path(world, world.home, d); if (p) p.forEach((x, i) => { if (i % 2 === 0 || i < 6 * SCx) for (const [a, b] of G.within(x.c, x.r, SCx)) S.known[K(a, b)] = 1 }); log('ผู้สำรวจจากหมู่บ้านวาดทางไป ' + d.name + ' มาให้') }
      else revealArea(world.home.c, world.home.r, 4);
      fogDirty = true; setTimeout(() => toast('🗺 ผู้สำรวจกลับมาพร้อมแผนที่ทาง'), 900);
    }
  }
  function syncClock() { }   // v94: one clock — nothing to copy
  function healParty(f) { for (const p of S.party) p.hp = Math.min(p.max, f >= 1 ? p.max : p.hp + Math.round(p.max * f)) }
  function fresh(seed) {
    world = G.generate(seed);
    S = WS.bind({ placeRev: 3, worldScale: SCx, worldOrigin: window.WorldScale?.geo?.o || [0, 0], seed: world.seed, map: world.real || 'random', known: {}, pos: { ...world.home }, prev: null, trail: [K(world.home.c, world.home.r)], dest: null, cleared: {}, done: {}, steps: 0, log: [] });
    reveal(); save();
  }
  /* v98.612 · a save made at another hex scale (S.worldScale, 1 when missing) is converted: position, previous hex, trail, cleared fights and the explored hexes (a new hex counts as explored when the
     old hex under it was, and the other way round) */
  function convertSave() {
    /* v98.1301 · a grid is its scale + the base cell of its corner (the cropped k = 2 world starts at origin [0, 8]) — saves before had no origin ([0, 0]) */
    const WSc = window.WorldScale, from = { k: S.worldScale || 1, o: S.worldOrigin || [0, 0] }, to = WSc?.geo || { k: SCx, o: [0, 0] };
    if (!WSc || (from.k === to.k && from.o[0] === to.o[0] && from.o[1] === to.o[1])) { S.worldScale = to.k; S.worldOrigin = to.o; return }
    const cvt = (c, r) => WSc.convertCell(c, r, from, to), parse = k => String(k).split(',').map(Number), mapKey = k => { const [c, r] = parse(k), [a, b] = cvt(c, r); return K(a, b) };
    const pos = p => { if (!p) return p; const [c, r] = cvt(p.c, p.r); return { c, r } };
    S.pos = pos(S.pos); S.prev = pos(S.prev); S.trail = (S.trail || []).map(mapKey);
    /* a position that falls in the sea or on a peak of the new map (or outside its crop) moves to the nearest hex you can stand on */
    { const t0 = tile(S.pos.c, S.pos.r); if (!t0 || G.stepCost(t0) === Infinity) { let best = null, bd = 1e9; for (const t of Object.values(world.tiles)) { if (G.stepCost(t) === Infinity) continue; const d = G.dist(t, S.pos); if (d < bd) { bd = d; best = t } } if (best) S.pos = { c: best.c, r: best.r }; S.prev = null } }
    const cl = {}; for (const k in S.cleared || {}) cl[mapKey(k)] = S.cleared[k]; S.cleared = cl;
    /* v98.1309 · bounties already placed: move them too (a hex you cannot stand on → placed again by js/bounties.js) */
    for (const b of S.bounties || []) { if (b.c == null) continue; const [c, r] = cvt(b.c, b.r), t = tile(c, r); if (t && G.stepCost(t) < Infinity && !t.poi) { b.c = c; b.r = r } else { b.c = null; b.r = null } }
    const nk = {};
    if (to.k > from.k) { for (let r = 0; r < G.ROWS; r++) for (let c = 0; c < G.COLS; c++) { const [oc, or] = WSc.convertCell(c, r, to, from); if (S.known[K(oc, or)]) nk[K(c, r)] = 1 } }
    else for (const k in S.known || {}) nk[mapKey(k)] = 1;
    S.known = nk; S.worldScale = to.k; S.worldOrigin = to.o; save();
  }
  /* v98.1488 · when the land under a save changes (the lore-scale preview ?world=lore re-reads it from the painting: Nor'Qrad is one high range) a position
     may stand on what is now a peak or a lake — it moves to the nearest hex you can stand on, and a bounty placed there is placed again (js/bounties.js). Cheap, runs on every load. */
  function fitLand() {
    const open = G.reach(world), ok = p => open.has(K(p.c, p.r));   /* v98.1584 · also land the mountains now shut off */
    if (!ok(S.pos)) { let best = null, bd = 1e9; for (const t of Object.values(world.tiles)) { if (!ok(t)) continue; const d = G.dist(t, S.pos); if (d < bd) { bd = d; best = t } } if (best) { S.pos = { c: best.c, r: best.r }; S.prev = null; save() } }
    for (const b of S.bounties || []) { if (b.c == null) continue; if (!ok(b) || tile(b.c, b.r).poi) { b.c = null; b.r = null } }
  }
  /* v98.1593 · Fernvale, Deepcairn, Nirasa and the wolf den moved on the map (lore v15 · creator 23 Dec 2026). A save from before: whoever stood in one of
     them still stands in it, places already found are shown again at their new spot, and a way being walked is dropped. */
  const MOVED = { home: [154, 90], den: [135, 51], deepcairn: [132, 46], nirasa: [66, 154] };
  /* revision 3 · Deepcairn and Nirasa moved on to their spots of the main world map (creator 27 Dec 2026) */
  const MOVED3 = { deepcairn: [160, 54], nirasa: [98, 136] };
  function movePlaces() {
    if (S.placeRev === 3) return; const was = S.placeRev === 2 ? MOVED3 : MOVED; S.placeRev = 3; if (world.real !== 'norchorthal' || window.WorldScale?.geo?.k !== 2 || window.WorldScale.lore) return;
    for (const [id, [c, r]] of Object.entries(was)) {
      const to = id === 'home' ? world.home : [...world.dests, ...world.towns].find(t => t.id === id); if (!to) continue;
      if (S.known?.[K(c, r)]) for (const [a, b] of G.within(to.c, to.r, 3 * SCx)) S.known[K(a, b)] = 1;
      if (S.pos.c === c && S.pos.r === r) { S.pos = { c: to.c, r: to.r }; S.prev = null; S.trail = [K(to.c, to.r)] }
    }
    save();
  }
  function load() {
    if (Q.get('new') === '1') { fresh(+Q.get('seed') || undefined); history.replaceState(null, '', location.pathname); return }
    try { const s = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (s && s.seed != null && (s.map || 'random') !== (G.generate.real || 'random')) { /* v95.22: an old random-map save moves to Nor'Chorthal: same seed, finished destinations kept, back at Fernvale */ fresh(s.seed); S.done = s.done || {}; S.dest = S.done[s.dest] ? null : s.dest || null; S.log = ['— แผนที่ใหม่: ดินแดน Nor\'Chorthal —']; reveal(); save(); adoptVillage(); adoptLeads(); return }
      if (s && s.seed != null && (!Q.get('seed') || +Q.get('seed') === s.seed)) { world = G.generate(s.seed); S = WS.bind(s); S.done ??= {}; S.log ??= []; convertSave(); movePlaces(); fitLand(); adoptVillage(); adoptLeads(); reveal(); return } } catch (e) { }
    fresh(+Q.get('seed') || undefined);
  }
  function save() { WS.writeWorld(S) }
  /* v95.16 · destinations come from leads the village gave (NPC quests, guild board, events) — see WorldState.addLead */
  function adoptLeads() {
    if (!S || !world) return; const L = WS.leads(); S.leads = S.leads || {};
    for (const [id, l] of Object.entries(L)) {
      if (!world.dests.some(d => d.id === id)) continue; S.leads[id] = { src: l.src || '' };
      if (l.pick && !S.dest && !S.done[id]) { S.dest = id; WS.clearPick(id); log('รับภารกิจ: ' + destOf().name + (l.src ? ' (จาก ' + l.src + ')' : '')); fogDirty = true; save(); try { hudSync() } catch (e) { } }
    }
  }
  function log(t) { S.log.unshift(t); S.log = S.log.slice(0, 30) }

  /* ---------- fog ---------- */
  let visible = new Set(), fogDirty = true;
  function sight() { const t = tile(S.pos.c, S.pos.r), night = S.hour >= 21 || S.hour < 4; return SCx * Math.max(1, 1 + (t.biome === 'hills' ? 1 : 0) + (t.poi?.id === 'home' ? 1 : 0) - (night ? 1 : 0)) }   /* v98.1309 · sight in 12-km steps (a half-size hex counts half) */   // night: the hill bonus is lost
  function reveal() {
    visible = new Set(G.within(S.pos.c, S.pos.r, sight()).map(([c, r]) => K(c, r)));
    for (const k of visible) S.known[k] = 1;
    for (const [c, r] of G.within(world.home.c, world.home.r, SCx)) S.known[K(c, r)] = 1;
    for (const id in S.done) { const d = world.dests.find(x => x.id === id); if (d) for (const [c, r] of G.within(d.c, d.r, 2 * SCx)) S.known[K(c, r)] = 1 }
    fogDirty = true;
  }
  const isKnown = k => !!S.known[k] || visible.has(k);
  function revealArea(c, r, n) { for (const [a, b] of G.within(c, r, Math.round(n * SCx))) S.known[K(a, b)] = 1; fogDirty = true }   /* v98.1309 · n in base-hex steps */
  /* v98.1488 · km for a number of hexes on the real map, rounded for labels (a k2 hex is 8.7 km, the lore scale, since 27 Dec 2026) ·
     KR = how much longer a hex is than the 12-km base hex the distance rules were tuned on (1.45), so those rules keep covering the same hexes */
  const kmOf = n => Math.round(n * (G.KM || 1)), KR = ((G.KM || 6) * (G.SCALE || 1)) / 12

  /* ---------- terrain painting (once per world) ---------- */
  const PAL = { mine: ['#3a3547', '#443e53', '#322d3f'], grass: ['#7fa35a', '#8db365', '#6f9450'], forest: ['#4f7a3f', '#5a8646', '#456c37'], hills: ['#a09060', '#b0a06c', '#8f8054'], mountain: ['#8a8378', '#9b948a', '#77706a'],
    water: ['#3f6f96', '#4a7ba3', '#365f84'], swamp: ['#5b6b45', '#66764d', '#4d5c3b'], snow: ['#dfe7ee', '#eef3f7', '#cfd9e2'], sand: ['#d8c48f', '#e2cf9c', '#cbb680'], ash: ['#4a3a34', '#5a463e', '#3c2f2a'], stone: ['#8f8470', '#9c917c', '#7e7462'], highland: ['#6f665c', '#7c7368', '#615950'], volcano: ['#6a2a1a', '#8a3a1a', '#4a1e14'] };
  let terr = null;
  /* v98.51 · hand-painted hills / mountains / rocks (assets/world): drawn standing on the hex, bottom-centre on the lower middle; the code-drawn shapes below stay as the fallback while they load */
  const WART = {}, WART_NAMES = IN3D ? [] : ['hill-small', 'hill-large', 'mountain', 'mountain-snow', 'mountain-range', 'boulders', 'ice-spires', 'mesa-cliff', 'marsh-mound'];
  const wart = n => { const im = WART[n]; return im && im.complete && im.naturalWidth ? im : null };
  for (const n of WART_NAMES) { const im = WART[n] = new Image(); im.onload = () => { if (WART_NAMES.every(k => wart(k)) && !WART.repainted) { WART.repainted = true; if (terr) { try { paint(); paintFog?.() } catch (e) { } } } }; im.src = 'assets/world/' + n + '.webp' }
  /* v98.53 · whole-hex ground tiles (sheet W4): the picture is feathered at its hexagon edge so neighbouring tiles melt into one painted map; skipped on road / river / settlement hexes so those stay visible */
  const TILE_NAMES = IN3D ? [] : ['grassland', 'flower-meadow', 'forest-light', 'forest-dark', 'pine-forest', 'snow-forest', 'autumn-forest', 'swamp', 'sand-dunes'], TILEC = {};
  for (const n of TILE_NAMES) { const im = new Image(); im.onload = () => { try { const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      x.globalCompositeOperation = 'destination-in'; x.filter = 'blur(7px)'; x.fillStyle = '#fff'; const i = 9; x.beginPath(); x.moveTo(w / 2, i); x.lineTo(w - i, h * .25 + i * .3); x.lineTo(w - i, h * .75 - i * .3); x.lineTo(w / 2, h - i); x.lineTo(i, h * .75 - i * .3); x.lineTo(i, h * .25 + i * .3); x.closePath(); x.fill(); TILEC[n] = c;
    } catch (e) { } }; im.src = 'assets/world/tile-' + n + '.webp' }
  /* drawn live (full-resolution pictures, only while zoomed in and only the hexes in view) instead of baked into the half-size terrain picture, where their detail would turn to mush */
  let TILELIST = [];
  function wtile(t, n, p, flip) { TILELIST.push({ n, x: p.x, y: p.y, flip }); return false }
  /* v98.1295 · Canon §M: realm tint + dashed borders + realm names (data from paint()) · widths in screen pixels */
  const REALM_TH = { aldren: 'ทาลชอร์', frostmere: 'นูเลท', westPlains: 'รัฐโนลูท', lakeState: 'รัฐเนียร์ทาล', riverConf: 'สมาพันธ์อูราทาล', saltHaven: 'ฟาลเฟรน' };
  /* a drawn badge (no emoji font needed): fort = a crenellated tower · capital = a domed hall with a flag · port = an anchor */
  function placeBadge(kind, x, y, fs) {
    const r = fs * .62; g.save(); g.globalAlpha = .96; g.fillStyle = 'rgba(20,14,8,.78)'; g.strokeStyle = '#d8b46a'; g.lineWidth = fs * .08; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#f2e2b8'; g.strokeStyle = '#f2e2b8'; const u = fs / 16;
    if (kind === 'fort') { g.fillRect(x - 4 * u, y - 4 * u, 8 * u, 9 * u); for (const dx of [-4, -1, 2]) g.fillRect(x + dx * u, y - 6.5 * u, 2 * u, 2.5 * u); g.fillStyle = 'rgba(20,14,8,.9)'; g.fillRect(x - 1.2 * u, y + 1 * u, 2.4 * u, 4 * u) }
    else if (kind === 'capital') { g.fillRect(x - 6 * u, y + 3 * u, 12 * u, 2 * u); for (const dx of [-5, -2, 1, 4]) g.fillRect(x + dx * u, y - 2 * u, 1.4 * u, 5 * u); g.beginPath(); g.arc(x, y - 2 * u, 4.5 * u, Math.PI, 0); g.fill(); g.fillRect(x - .4 * u, y - 9.5 * u, .8 * u, 3.5 * u); g.fillStyle = '#c0503a'; g.fillRect(x + .4 * u, y - 9.5 * u, 3 * u, 1.8 * u) }
    else { g.lineWidth = 1.6 * u; g.beginPath(); g.moveTo(x, y - 6 * u); g.lineTo(x, y + 5 * u); g.moveTo(x - 3.5 * u, y - 3 * u); g.lineTo(x + 3.5 * u, y - 3 * u); g.stroke(); g.beginPath(); g.arc(x, y - 1 * u, 6 * u, Math.PI * .2, Math.PI * .8); g.stroke(); g.beginPath(); g.arc(x, y - 7 * u, 1.4 * u, 0, 7); g.stroke() }
    g.restore();
  }
  const placeName = o => o.name ? (o.kind === 'fort' ? 'ป้อม' : o.kind === 'capital' ? 'นคร' : 'ท่าเรือ') + o.name : (o.kind === 'fort' ? o.label : o.kind === 'capital' ? 'เมืองหลวง' : 'เมืองท่า') + 'ของ' + (REALM_TH[o.realm] || o.realm);   /* v98.1310 · Canon N1 names */
  /* v98.1308 · step 4 · the rules of the borders (js/realm-rules.js) need: the war stage, and a hex's realm / frontier / town / war-line distances */
  function warNow() { try { const g0 = WS.game(); if (!window.MainStory || window.MainStory.flag(g0, 'ending')) return 0; return window.MainStory.stage(g0)?.war || 0 } catch (e) { return 0 } }
  /* v98.1318 · สัตว์ทมิฬ: how strong the infection is on this hex (0–3) — the story's level (MainStory stage inf) minus one per ~150 km from Deepcairn (× KR: the same 12.5 base hexes on the lore scale)
     (the same gradient as MainStory.DIST · Canon A5: dense near the mine) — and a beast here may be its infected form */
  function infAt(t) { try { const g0 = WS.game(), M = window.MainStory; if (!M) return 0; const dc = (world.towns || []).find(x => x.id === 'deepcairn'); if (!dc) return 0; const km = G.dist(dc, t) * (G.KM || 12); return Math.max(0, Math.min(3, (M.stage(g0)?.inf || 0) - Math.floor(km / (150 * KR)))) } catch (e) { return 0 } }
  const BLIGHT = { wolf: 'blightWolf', frostWolf: 'blightWolf', bat: 'blightBat', rockApe: 'blightApe' };
  function blightFoe(t, foe) { const lv = infAt(t); if (!lv) return foe; if (BLIGHT[foe] && Math.random() < .25 * lv) return BLIGHT[foe]; if (/grass|forest/.test(t.biome) && Math.random() < .06 * lv) return 'blightBeetle'; return foe }
  function realmCtx(t) {
    if (!realmMap || !t) return {}; const k = K(t.c, t.r), z = realmMap.has(k) ? realmMap.get(k) : undefined, km = G.KM || 12;
    const homes = [...(world.towns || []), world.home, ...placeList.filter(o => o.kind !== 'fort')].filter(o => o && realmMap.get(K(o.c, o.r)) === z);
    let near = null; for (const o of homes) { const d = G.dist(o, t) * km; if (near == null || d < near) near = d }
    return { realm: z, frontier: frontierD.has(k) ? frontierD.get(k) * km / (12 * KR) : 99, nearTown: near, war: warNow(), front: frontD.has(k) ? frontD.get(k) * km : 999, kr: KR };
  }
  /* runs draw() with the map's own pixels lying at the right spot of the 3D picture; the size stays readable. In 2D it just draws. up = units above the ground */
  const at = (p, draw, up = 0, near = .3) => { if (!V3) { draw(); return } const q = V3.spot(p.x, p.y, up); if (!q.on || q.k < near) return; const k = Math.max(.9, Math.min(1.25, q.k * .8)); g.save(); g.setTransform(dpr * k, 0, 0, dpr * k, dpr * (q.x - k * p.x), dpr * (q.y - k * p.y)); draw(); g.restore() };
  /* names on the 3D map: the first one written keeps its place, one that would lie over it is left out */
  let written = [];
  function sign(p, txt, col, size, up, near = 0) { const q = V3.spot(p.x, p.y, up); if (!q.on || q.k < near) return; g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.font = `700 ${size}px VillageThai,system-ui,sans-serif`; const w = g.measureText(txt).width / 2 + 4, b = [q.x - w, q.y - size, q.x + w, q.y + 5]; if (!written.some(o => o[0] < b[2] && o[2] > b[0] && o[1] < b[3] && o[3] > b[1])) { written.push(b); label(g, txt, q.x, q.y, col, size) } g.restore() }
  function drawBorders() {
    if (bord) g.drawImage(bord, 0, 0, WW, WH);
    /* v98.1307 · canon places with no name yet (§M14): a sign on the map + a role label when zoomed in */
    if (placeList.length) { g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const o of placeList) { const p = center(o.c, o.r), fs = Math.max(16, 16 / cam.z); placeBadge(o.kind, p.x, p.y, fs);
        if (cam.z > .3) { const ls = 12 / cam.z; g.font = `700 ${ls}px VillageThai, sans-serif`; g.lineWidth = ls / 4; g.strokeStyle = 'rgba(15,10,6,.8)'; g.fillStyle = '#f2e2b8'; const t = placeName(o); g.strokeText(t, p.x, p.y + fs * .9); g.fillText(t, p.x, p.y + fs * .9) } }
      g.restore() }
    if (!bordSegs.length) return;
    const lw = 2.6 / cam.z, vx0 = cam.x - W / 2 / cam.z - 40, vx1 = cam.x + W / 2 / cam.z + 40, vy0 = cam.y - H / 2 / cam.z - 40, vy1 = cam.y + H / 2 / cam.z + 40;
    const vis = bordSegs.filter(q => q[0] > vx0 && q[0] < vx1 && q[1] > vy0 && q[1] < vy1);
    g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(15,10,6,.55)'; g.lineWidth = lw * 2.2; g.beginPath(); for (const q of vis) { g.moveTo(q[0], q[1]); g.lineTo(q[2], q[3]) } g.stroke();
    g.lineWidth = lw; g.setLineDash([lw * 3.2, lw * 2.2]); const byC = {}; for (const q of vis) (byC[q[4]] ||= []).push(q);
    for (const [c, L] of Object.entries(byC)) { g.strokeStyle = c; g.beginPath(); for (const q of L) { g.moveTo(q[0], q[1]); g.lineTo(q[2], q[3]) } g.stroke() }
    g.setLineDash([]); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const o of bordNames) { const fs = Math.min(Math.sqrt(o.n) * 4, 22 / cam.z); if (fs * cam.z < 10) continue; g.font = `700 ${fs}px VillageThai, sans-serif`; g.lineWidth = fs / 5; g.strokeStyle = 'rgba(15,10,6,.7)'; g.globalAlpha = .9; g.strokeText(o.t, o.x, o.y); g.fillStyle = o.c; g.fillText(o.t, o.x, o.y) }
    g.restore();
  }
  function drawTiles() {
    if (cam.z < .3 || !TILELIST.length) return; const a = Math.min(1, (cam.z - .3) / .18), vx0 = cam.x - W / 2 / cam.z - 60, vx1 = cam.x + W / 2 / cam.z + 60, vy0 = cam.y - H / 2 / cam.z - 60, vy1 = cam.y + H / 2 / cam.z + 60;
    g.save(); g.globalAlpha = a;
    for (const q of TILELIST) { if (q.x < vx0 || q.x > vx1 || q.y < vy0 || q.y > vy1) continue; const c = TILEC[q.n]; if (!c) continue; const w = HW * 1.2, h = w * c.height / c.width; g.save(); g.translate(q.x, q.y + 1); if (q.flip) g.scale(-1, 1); g.drawImage(c, -w / 2, -h / 2, w, h); g.restore() }
    g.restore();
  }
  function wsprite(t, n, x, y, wd, a = 1) { const im = wart(n); if (!im) return false; const s = wd / im.naturalWidth, h = im.naturalHeight * s; t.save(); t.globalAlpha = a; t.fillStyle = 'rgba(0,0,0,.14)'; t.beginPath(); t.ellipse(x, y - 2, wd * .36, wd * .1, 0, 0, 7); t.fill(); t.drawImage(im, x - wd / 2, y - h, wd, h); t.restore(); return true }
  function realms(all, TS) {
    /* v98.1295 · borders of Nor'Chorthal's polities (MAIN-STORY-CANON §M · js/story-map-world.js ZONES): a faint tint per realm and a dashed line on the
       land edges where the realm changes (no line along coasts). Painted on its own layer (bord) drawn over the tile pictures and under the fog, so a border shows where the map is explored. */
    bord = null; bordSegs = []; bordNames = []; if (world.real && window.StoryMapWorld?.realmAtCell) {
      bord = document.createElement('canvas'); bord.width = terr.width; bord.height = terr.height; const t = bord.getContext('2d'); t.scale(TS, TS);   /* drawn over the tile pictures (frame) */
      const SW = window.StoryMapWorld, gk = window.WorldScale?.geo || { k: window.NORCHORTAL?.scale || 1, o: [0, 0] }, land = h => h && h.biome !== 'water', realm = new Map();
      const RMm = window.RealmMap?.realms(world, gk);   /* v98.1301 · borders that follow rivers and ridges (js/realm-map.js) · else the zone polygons */
      for (const h of all) if (land(h)) realm.set(h, RMm ? (RMm.get(K(h.c, h.r)) ?? null) : SW.realmAtCell(h.c, h.r, gk.k, gk.o));
      /* v98.1308 · step 4 (js/realm-rules.js): who holds each hex + how far it is from the frontier and from the Talchor–Nuleth war line */
      realmMap = new Map(); for (const [h, z] of realm) realmMap.set(K(h.c, h.r), z);
      { const bfs = seed => { const d = new Map(), q = []; for (const h of seed) { d.set(K(h.c, h.r), 0); q.push(h) } for (let i = 0; i < q.length; i++) { const h = q[i], dd = d.get(K(h.c, h.r)); if (dd >= 40) continue; for (const [c, r] of G.neighbors(h.c, h.r)) { const n = tile(c, r), k = K(c, r); if (!land(n) || d.has(k)) continue; d.set(k, dd + 1); q.push(n) } } return d };
        const nb = h => G.neighbors(h.c, h.r).map(([c, r]) => tile(c, r)).filter(land);
        frontierD = bfs(all.filter(h => land(h) && nb(h).some(n => realm.get(n) !== realm.get(h))));
        frontD = bfs(all.filter(h => land(h) && ((realm.get(h) === 'aldren' && nb(h).some(n => realm.get(n) === 'frostmere')) || (realm.get(h) === 'frostmere' && nb(h).some(n => realm.get(n) === 'aldren'))))) }
      /* v98.1307 · approved capitals / ports / forts (MAIN-STORY-CANON §M14 · js/realm-proposals.js) — unnamed places on the map; Mirnul is already a town */
      placeList = []; const K2 = { k: 2, o: window.NORCHORTAL_K2?.origin || [0, 8], cols: window.NORCHORTAL_K2?.cols, rows: window.NORCHORTAL_K2?.rows };
      for (const o of window.REALM_PROPOSALS || []) { if (!o.approved || o.type === 'existing' || (o.kind === 'capital' && (world.towns || []).some(tw => tw.id === { frostmere: 'nulasa', westPlains: 'nolasa', lakeState: 'nirasa', riverConf: 'palasa' }[o.realm]))) continue;   /* a capital that is a town now is drawn as the town */ const [c, r] = window.WorldScale ? WorldScale.convertCell(o.c, o.r, K2, gk) : [o.c, o.r]; if (!tile(c, r) || (world.towns || []).some(tw => tw.c === c && tw.r === r)) continue;   /* v98.1636 · a fort that can be entered is drawn as a town */ placeList.push({ ...o, c, r }) }
      const col = z => (SW.ZONES[z]?.c || '#cccccc');
      t.save(); t.globalAlpha = .13; for (const [h, z] of realm) { if (!z) continue; const p = center(h.c, h.r); hexPath(t, p.x, p.y, R + 1); t.fillStyle = col(z); t.fill() } t.restore();
      const segs = [];
      for (const [h, z] of realm) { const p = center(h.c, h.r);
        for (const [c, r] of G.neighbors(h.c, h.r)) { const n = tile(c, r); if (!land(n) || K(c, r) < K(h.c, h.r)) continue; const zn = realm.get(n); if (zn === z || (!z && !zn)) continue;
          const q = center(c, r), cs = []; for (let i = 0; i < 6; i++) { const ang = Math.PI / 180 * (60 * i - 30); cs.push({ x: p.x + R * Math.cos(ang), y: p.y + R * Math.sin(ang) }) }
          cs.sort((u, v) => Math.hypot(u.x - q.x, u.y - q.y) - Math.hypot(v.x - q.x, v.y - q.y)); segs.push([cs[0], cs[1], z || zn]) } }
      /* lines and names are drawn every frame as vectors (drawBorders) so they keep their width at every zoom */
      const sum = {}; for (const [h, z] of realm) { if (!z) continue; const p = center(h.c, h.r), o = sum[z] || (sum[z] = { x: 0, y: 0, n: 0 }); o.x += p.x; o.y += p.y; o.n++ }
      const NAME = { aldren: 'ราชอาณาจักรทาลชอร์', frostmere: 'ราชอาณาจักรนูเลท', westPlains: 'รัฐโนลูท', lakeState: 'รัฐเนียร์ทาล', riverConf: 'สมาพันธ์อูราทาล', saltHaven: 'นครรัฐฟาลเฟรน', autoNE: 'เท็กเซีย · นูลคอร์', autoE: 'เท็กเซีย · คอรัล์ม', autoSE: 'เท็กเซีย · ไดคอร์' };
      bordSegs = segs.map(([a0, b0, z]) => [a0.x, a0.y, b0.x, b0.y, col(z)]);
      bordNames = Object.entries(sum).filter(([, o]) => o.n >= 6).map(([z, o]) => ({ t: NAME[z] || z, x: o.x / o.n, y: o.y / o.n, c: col(z), n: o.n }));
    }
  }
  function paint() {
    /* v95.22: the real Nor'Chorthal map is big — paint it at half resolution (it is drawn scaled up) */
    const TS = world.real ? .4 : 1;
    if (IN3D) { terr = { width: Math.ceil(WW * TS), height: Math.ceil(WH * TS) }; realms(Object.values(world.tiles), TS); return }
    terr = document.createElement('canvas'); terr.width = Math.ceil(WW * TS); terr.height = Math.ceil(WH * TS); const t = terr.getContext('2d'), rnd = G.rng(world.seed ^ 0xabc); t.scale(TS, TS);
    t.fillStyle = '#2a2f2a'; t.fillRect(0, 0, WW, WH);
    const all = Object.values(world.tiles); TILELIST = [];
    /* v97.94 · the world painted without the hex grid (the user chose free walking on a painted map): every hex is an irregular blob a bit larger
       than the hex, drawn in a shuffled order, so the land types run into each other like a painted map; the hexes stay underneath for the rules */
    const blob = (x, y, rad, seedv) => { t.beginPath(); for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2, k = rad * (.86 + .3 * Math.abs(Math.sin(seedv * 7.1 + i * 2.3))); i ? t.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k * .92) : t.moveTo(x + Math.cos(a) * k, y + Math.sin(a) * k * .92) } t.closePath() };
    const order = all.slice().sort((a, b) => (a.c * 7919 + a.r * 104729) % 97 - (b.c * 7919 + b.r * 104729) % 97);
    { /* the base colours painted small (about 4 px a hex) and stretched with smoothing: soft, painterly borders between land types */
      const LS = 1 / 18, L = document.createElement('canvas'); L.width = Math.ceil(WW * LS); L.height = Math.ceil(WH * LS); const l = L.getContext('2d'); l.scale(LS, LS);
      for (const h of all) { const p = center(h.c, h.r); hexPath(l, p.x, p.y, R + 2); l.fillStyle = PAL[h.biome][0]; l.fill() }
      t.save(); t.imageSmoothingEnabled = true; t.imageSmoothingQuality = 'high'; t.drawImage(L, 0, 0, WW, WH); t.restore() }
    /* (water takes its edge from the soft base layer) */
    /* soft blending + speckles */
    for (const h of all) { const p = center(h.c, h.r), pal = PAL[h.biome]; t.save(); for (let i = 0, nSp = world.real ? Math.max(2, Math.round(6 / (SCx * SCx))) : 26; i < nSp; i++) { t.fillStyle = pal[1 + (i & 1)];   /* v98.1309 · same speckles per km² on half-size hexes */ t.globalAlpha = .4; t.beginPath(); t.arc(p.x + (rnd() - .5) * HW * 1.1, p.y + (rnd() - .5) * 2.1 * R, 2 + rnd() * 6, 0, 7); t.fill() } t.restore() }   /* v97.94 · no clipping: speckles run across the old hex edges */
    /* coast foam on water next to land */
    /* v97.94 · the shore is the soft edge of the base layer */
    /* river */
    t.lineCap = 'round'; t.lineJoin = 'round';
    /* v95.22: rivers as a tree (no triangles where a river is two hexes wide): join river hexes with a spanning tree, plus one mouth into open water */
    { const par = new Map(), find = k => { while (par.get(k) !== k) { par.set(k, par.get(par.get(k))); k = par.get(k) } return k }, edges = [];
      for (const h of all) if (h.river) par.set(K(h.c, h.r), K(h.c, h.r));
      for (const h of all) if (h.river) for (const [c, r] of G.neighbors(h.c, h.r)) { const n = tile(c, r); if (n.river && K(c, r) > K(h.c, h.r)) edges.push([h, n]) }
      const mouth = new Set();
      for (const h of all) if (h.river) { const w = G.neighbors(h.c, h.r).map(([c, r]) => tile(c, r)).find(n => n.biome === 'water'); if (w && !mouth.has(find(K(h.c, h.r)))) { mouth.add(find(K(h.c, h.r))); edges.push([h, w, 1]) } }
      for (const [a0, b0, m] of edges) { const ka = find(K(a0.c, a0.r)), kb = m ? null : find(K(b0.c, b0.r)); if (!m) { if (ka === kb) continue; par.set(ka, kb) }
        const a = center(a0.c, a0.r), b = center(b0.c, b0.r); t.strokeStyle = '#3d6f99'; t.lineWidth = 8; t.beginPath(); t.moveTo(a.x, a.y); t.quadraticCurveTo((a.x + b.x) / 2 + 6, (a.y + b.y) / 2 - 4, b.x, b.y); t.stroke(); t.strokeStyle = 'rgba(190,225,255,.5)'; t.lineWidth = 2.5; t.stroke() } }
    /* roads */
    /* v97.94 · roads bend through each hex (edge middle → centre → edge middle) instead of zig-zagging centre to centre */
    { const ends = h => G.neighbors(h.c, h.r).map(([c, r]) => tile(c, r)).filter(n => n && n.road).map(n => { const a = center(h.c, h.r), b = center(n.c, n.r); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } });
      for (const pass of [['#6b5434', 8], ['#c8a873', 5]]) { t.strokeStyle = pass[0]; t.lineWidth = pass[1]; t.lineCap = 'round';
        for (const h of all) { if (!h.road) continue; const c0 = center(h.c, h.r), e = ends(h); if (e.length === 1) { t.beginPath(); t.moveTo(c0.x, c0.y); t.lineTo(e[0].x, e[0].y); t.stroke() } for (let i = 0; i < e.length; i++) for (let j = i + 1; j < e.length; j++) { t.beginPath(); t.moveTo(e[i].x, e[i].y); t.quadraticCurveTo(c0.x, c0.y, e[j].x, e[j].y); t.stroke() } } } }
    /* decorations, sorted top→bottom so they overlap correctly */
    for (const h of all.sort((a, b) => a.r - b.r || a.c - b.c)) {
      const p = center(h.c, h.r);
      const free = !h.road && !h.river && !h.poi, fl = rnd() < .5, pick = rnd();
      if (free && h.biome === 'forest' && wtile(t, pick < .07 ? 'autumn-forest' : pick < .52 ? 'forest-light' : pick < .66 ? 'forest-dark' : 'pine-forest', p, fl)) { }
      else if (free && h.biome === 'grass' && pick < .3 && wtile(t, pick < .13 ? 'flower-meadow' : 'grassland', p, fl)) { }
      else if (free && h.biome === 'swamp' && wtile(t, 'swamp', p, fl)) { }
      else if (free && h.biome === 'sand' && wtile(t, 'sand-dunes', p, fl)) { }
      else if (free && h.biome === 'snow' && pick < .4 && wtile(t, 'snow-forest', p, fl)) { }
      else if (h.biome === 'forest') for (let i = 0, nT = Math.max(2, Math.round(5 / SCx)); i < nT; i++) tree(t, p.x + (rnd() - .5) * HW * .7, p.y + (rnd() - .4) * R * .9, 9 + rnd() * 5, rnd);
      else if (h.biome === 'snow' && rnd() < .14 && wsprite(t, 'ice-spires', p.x + (rnd() - .5) * 8, p.y + R * .5, HW * .9)) { }
      else if (h.biome === 'snow' && rnd() < .35) tree(t, p.x + (rnd() - .5) * 20, p.y + (rnd() - .5) * 18, 9, rnd, true);
      else if (h.biome === 'hills' && wsprite(t, rnd() < .5 ? 'hill-large' : 'hill-small', p.x + (rnd() - .5) * 8, p.y + R * .5, HW * (1 + rnd() * .1))) { }
      else if (h.biome === 'hills') for (let i = 0; i < 2; i++) hill(t, p.x + (rnd() - .5) * HW * .8, p.y + (rnd() - .5) * R * .9, 15 + rnd() * 12);   /* v97.94 · scattered, not in rows */
      else if (h.biome === 'mountain' && wsprite(t, (world.real ? h.elev > .8 : (h.r < G.ROWS * .3 || h.elev > .8)) ? (rnd() < .3 ? 'mountain-range' : 'mountain-snow') : (rnd() < .25 ? 'mountain-range' : 'mountain'), p.x + (rnd() - .5) * 8, p.y + R * .55, HW * 1.15)) { }
      else if (h.biome === 'mountain') { const snowy = world.real ? h.elev > .8 : (h.r < G.ROWS * .3 || h.elev > .8), n = rnd() < .45 ? 2 : 1; for (let i = 0; i < n; i++) mountain(t, p.x + (rnd() - .5) * HW * .75, p.y + 10 + (rnd() - .5) * R * .8, (n > 1 ? 22 : 30) + rnd() * 14, snowy) }   /* v97.94 · ranges, not rows */
      else if (h.biome === 'volcano') { mountain(t, p.x, p.y + 10, 34, false); const gr = t.createRadialGradient(p.x, p.y - 20, 0, p.x, p.y - 20, 22); gr.addColorStop(0, 'rgba(255,140,40,.85)'); gr.addColorStop(1, 'rgba(255,60,20,0)'); t.fillStyle = gr; t.beginPath(); t.arc(p.x, p.y - 20, 22, 0, 7); t.fill() }
      else if (h.biome === 'stone' && wsprite(t, rnd() < .3 ? 'mesa-cliff' : 'boulders', p.x + (rnd() - .5) * 8, p.y + R * .45, HW * .85)) { }
      else if (h.biome === 'stone') { for (let i = 0; i < 4; i++) { const x = p.x + (rnd() - .5) * 40, y = p.y + (rnd() - .5) * 28, r = 2.5 + rnd() * 4; t.fillStyle = 'rgba(0,0,0,.25)'; t.beginPath(); t.ellipse(x + 1.5, y + 1.5, r, r * .6, 0, 0, 7); t.fill(); t.fillStyle = ['#b8ae98', '#a39882', '#cfc6b0'][i % 3]; t.beginPath(); t.ellipse(x, y, r, r * .62, 0, 0, 7); t.fill() } }
      else if (h.biome === 'highland' && wsprite(t, rnd() < .55 ? 'mountain' : 'hill-large', p.x + (rnd() - .5) * 8, p.y + R * .5, HW * .95)) { }
      else if (h.biome === 'highland') { mountain(t, p.x + (rnd() - .5) * HW * .7, p.y + 12 + (rnd() - .5) * R * .6, 16 + rnd() * 12, rnd() < .3); hill(t, p.x + (rnd() - .5) * HW * .7, p.y + (rnd() - .5) * R * .6, 14 + rnd() * 6) }
      else if (h.biome === 'ash' && rnd() < .6) { t.fillStyle = 'rgba(255,110,40,.35)'; for (let i = 0; i < 3; i++) { t.beginPath(); t.ellipse(p.x + (rnd() - .5) * 40, p.y + (rnd() - .5) * 30, 3 + rnd() * 4, 1.5, rnd() * 3, 0, 7); t.fill() } }
      else if (h.biome === 'swamp' && rnd() < .3 && wsprite(t, 'marsh-mound', p.x + (rnd() - .5) * 8, p.y + R * .45, HW * .95)) { }
      else if (h.biome === 'swamp') for (let i = 0; i < 4; i++) reed(t, p.x + (rnd() - .5) * HW * .7, p.y + (rnd() - .5) * R, rnd);
      else if (h.biome === 'grass' && rnd() < .5) { t.strokeStyle = 'rgba(60,90,40,.5)'; t.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const x = p.x + (rnd() - .5) * 40, y = p.y + (rnd() - .5) * 30; t.beginPath(); t.moveTo(x - 3, y); t.lineTo(x - 1, y - 5); t.moveTo(x, y); t.lineTo(x + 1, y - 6); t.moveTo(x + 3, y); t.lineTo(x + 3, y - 4); t.stroke() } }
    }
    realms(all, TS);
    /* hex grid, faint */
    /* v97.94 · no hex grid lines */
    /* paper grain + vignette */
    /* v98.1309 · paper grain from one 256 px tile repeated (was one random value per pixel of the whole map: ~26 M on the k = 2 map) */
    { const GS = 256, gc = document.createElement('canvas'); gc.width = gc.height = GS; const gx = gc.getContext('2d'), grain = gx.createImageData(GS, GS); for (let i = 0; i < grain.data.length; i += 4) { const v = rnd() * 255; grain.data[i] = grain.data[i + 1] = grain.data[i + 2] = v; grain.data[i + 3] = 14 } gx.putImageData(grain, 0, 0);
      t.globalCompositeOperation = 'overlay'; t.save(); t.setTransform(1, 0, 0, 1, 0, 0); t.fillStyle = t.createPattern(gc, 'repeat'); t.fillRect(0, 0, terr.width, terr.height); t.restore(); t.globalCompositeOperation = 'source-over' }
    /* village + destinations */
    const hp = center(world.home.c, world.home.r); village(t, hp.x, hp.y);
    for (const tw of world.towns || []) { const q = center(tw.c, tw.r); (tw.icon === 'city' ? city : village)(t, q.x, q.y) }   // v94: other settlements · v97.72 the walled capital
  }
  function tree(t, x, y, s, rnd, snow) {
    t.fillStyle = 'rgba(0,0,0,.18)'; t.beginPath(); t.ellipse(x + 2, y + 2, s * .55, s * .22, 0, 0, 7); t.fill();
    t.fillStyle = '#5a3d22'; t.fillRect(x - 1.2, y - s * .3, 2.4, s * .35);
    for (let k = 0; k < 2; k++) { t.fillStyle = snow ? (k ? '#f4f8fb' : '#3f6b4a') : (k ? '#5f9a4a' : '#2f5a2c'); t.beginPath(); t.moveTo(x, y - s * (1.25 - k * .3)); t.lineTo(x + s * (.55 - k * .12), y - s * (.25 + k * .25)); t.lineTo(x - s * (.55 - k * .12), y - s * (.25 + k * .25)); t.closePath(); t.fill() }
  }
  function hill(t, x, y, w) { const gr = t.createLinearGradient(x - w / 2, y - w * .4, x + w / 2, y); gr.addColorStop(0, '#c9b47c'); gr.addColorStop(1, '#7d6c45'); t.fillStyle = gr; t.beginPath(); t.ellipse(x, y, w / 2, w * .32, 0, Math.PI, 0); t.fill(); t.strokeStyle = 'rgba(60,45,20,.35)'; t.lineWidth = 1; t.stroke() }
  function mountain(t, x, y, h, snow) {
    t.fillStyle = 'rgba(0,0,0,.2)'; t.beginPath(); t.ellipse(x + 4, y, h * .55, h * .16, 0, 0, 7); t.fill();
    t.fillStyle = '#9a9286'; t.beginPath(); t.moveTo(x, y - h); t.lineTo(x + h * .6, y); t.lineTo(x - h * .6, y); t.closePath(); t.fill();
    t.fillStyle = '#6e675e'; t.beginPath(); t.moveTo(x, y - h); t.lineTo(x + h * .6, y); t.lineTo(x + h * .05, y); t.closePath(); t.fill();
    if (snow) { t.fillStyle = '#f2f5f8'; t.beginPath(); t.moveTo(x, y - h); t.lineTo(x + h * .2, y - h * .66); t.lineTo(x + h * .05, y - h * .72); t.lineTo(x - h * .08, y - h * .62); t.lineTo(x - h * .2, y - h * .66); t.closePath(); t.fill() }
  }
  function reed(t, x, y, rnd) { t.strokeStyle = '#3d4a2a'; t.lineWidth = 1.3; for (let i = -1; i <= 1; i++) { t.beginPath(); t.moveTo(x + i * 3, y); t.lineTo(x + i * 4 + (rnd() - .5) * 2, y - 8 - rnd() * 4); t.stroke() } t.fillStyle = 'rgba(70,90,60,.5)'; t.beginPath(); t.ellipse(x, y + 1, 7, 2.5, 0, 0, 7); t.fill() }
  function house(t, x, y, s, roof) { t.fillStyle = 'rgba(0,0,0,.25)'; t.fillRect(x - s * .5 + 2, y - 1, s, 3); t.fillStyle = '#e9dcc0'; t.fillRect(x - s * .5, y - s * .55, s, s * .55); t.fillStyle = roof; t.beginPath(); t.moveTo(x - s * .65, y - s * .5); t.lineTo(x, y - s * 1.05); t.lineTo(x + s * .65, y - s * .5); t.closePath(); t.fill(); t.fillStyle = '#5a3d22'; t.fillRect(x - 2, y - s * .3, 4, s * .3) }
  /* v97.72 · Chorasa: a ring wall, a keep and the mages' tower */
  function city(t, x, y) { t.fillStyle = 'rgba(120,100,70,.4)'; t.beginPath(); t.ellipse(x, y + 4, 42, 20, 0, 0, 7); t.fill(); t.strokeStyle = '#8f8778'; t.lineWidth = 4; t.beginPath(); t.ellipse(x, y + 2, 36, 16, 0, Math.PI * .95, Math.PI * 2.05); t.stroke();
    house(t, x - 22, y + 4, 12, '#b4523a'); house(t, x + 20, y + 6, 12, '#a8462f'); house(t, x - 6, y + 12, 13, '#c0603f'); house(t, x + 8, y - 4, 14, '#9c4a33');
    t.fillStyle = '#b8b0a0'; t.fillRect(x - 6, y - 26, 12, 26); t.fillStyle = '#6a4ab0'; t.beginPath(); t.moveTo(x - 9, y - 26); t.lineTo(x, y - 40); t.lineTo(x + 9, y - 26); t.fill(); t.fillStyle = '#d8b04a'; t.fillRect(x - 1, y - 48, 2, 9) }
  function village(t, x, y) { t.fillStyle = 'rgba(120,90,50,.35)'; t.beginPath(); t.ellipse(x, y + 4, 30, 14, 0, 0, 7); t.fill(); house(t, x - 14, y - 2, 14, '#b4523a'); house(t, x + 12, y - 6, 13, '#a8462f'); house(t, x - 2, y + 10, 15, '#c0603f'); house(t, x + 20, y + 10, 11, '#9c4a33') }
  function poiIcon(ctx, d, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (d.icon === 'cave') { ctx.fillStyle = '#6d6458'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 16, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#16120e'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 10, 0, Math.PI, 0); ctx.fill() }
    else if (d.icon === 'mine') { ctx.fillStyle = '#7a6a50'; ctx.beginPath(); ctx.moveTo(-20, 2); ctx.lineTo(0, -22); ctx.lineTo(20, 2); ctx.fill(); ctx.fillStyle = '#1a140e'; ctx.fillRect(-7, -12, 14, 14); ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 3; ctx.strokeRect(-8, -13, 16, 15) }
    else if (d.icon === 'ruin') { ctx.fillStyle = '#b8b0a0'; for (const [px, h] of [[-14, 22], [-4, 30], [6, 16], [15, 26]]) ctx.fillRect(px - 3, -h, 6, h); ctx.fillRect(-18, -2, 36, 4); ctx.fillStyle = '#8f8778'; ctx.fillRect(-8, -32, 18, 4) }
    ctx.restore();
  }

  /* ---------- fog canvas (half resolution → soft edges when scaled up) ---------- */
  let FS = .5, fog = null, wisp = null;
  function paintFog() {
    if (!fog) { FS = world.real ? .3 : .5; fog = document.createElement('canvas'); fog.width = Math.ceil(WW * FS); fog.height = Math.ceil(WH * FS); wisp = document.createElement('canvas'); wisp.width = fog.width; wisp.height = fog.height }
    const f = fog.getContext('2d'); f.globalCompositeOperation = 'source-over'; f.fillStyle = '#05060a'; f.fillRect(0, 0, fog.width, fog.height);
    f.globalCompositeOperation = 'destination-out';
    for (const k in world.tiles) {
      const vis = visible.has(k), kn = S.known[k]; if (!vis && !kn) continue;
      const h = world.tiles[k], p = center(h.c, h.r), rad = R * 2 * FS, a = vis ? .55 : .34;   /* v97.94 · wide, faint circles merge into one soft clearing (no bubbles per hex) */
      const gr = f.createRadialGradient(p.x * FS, p.y * FS, rad * .15, p.x * FS, p.y * FS, rad); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      f.fillStyle = gr; f.beginPath(); f.arc(p.x * FS, p.y * FS, rad, 0, 7); f.fill();
    }
    const d = destOf(); if (d) { const p = center(d.c, d.r), rad = R * 1.15 * FS, gr = f.createRadialGradient(p.x * FS, p.y * FS, 0, p.x * FS, p.y * FS, rad); gr.addColorStop(0, 'rgba(0,0,0,.95)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = gr; f.beginPath(); f.arc(p.x * FS, p.y * FS, rad, 0, 7); f.fill() }
    fogDirty = false;
  }
  function drawFog(now) {
    if (fogDirty) paintFog();
    const w = wisp.getContext('2d'); w.globalCompositeOperation = 'source-over'; w.clearRect(0, 0, wisp.width, wisp.height); w.drawImage(fog, 0, 0);
    w.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 9; i++) {
      const x = ((i * 397 + now * .006 * (1 + i % 3)) % (wisp.width + 300)) - 150, y = (i * 211 % wisp.height) + Math.sin(now * .0003 + i) * 30, r = 90 + (i % 4) * 40;
      const gr = w.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(70,72,95,.22)'); gr.addColorStop(1, 'rgba(70,72,95,0)'); w.fillStyle = gr; w.beginPath(); w.arc(x, y, r, 0, 7); w.fill();
    }
    g.imageSmoothingEnabled = true; g.drawImage(wisp, 0, 0, WW, WH);
  }

  /* ---------- party token (the new-outfit hero idle frames) ---------- */
  /* fallback pictures until HeroMotion is ready: the hero's own SE frames from the sprite table (was the removed dark-haired art, hard-coded) */
  const heroPics = list => list.filter(Boolean).map(f => { const im = new Image(); im.src = f.src; im.flip = !!f.flipImage; return im });
  const HERO_SE = typeof TACTICS_SPRITES !== 'undefined' ? TACTICS_SPRITES.directions.SE : {};
  const heroImgs = heroPics([HERO_SE.idle]), walkImgs = heroPics(HERO_SE.walk || [HERO_SE.idle]);
  /* ---------- v97.27 · companions talk on the road (TODO "เพื่อนร่วมทีมพูดระหว่างทาง"): walking (by land, night, hunger, tiredness),
     making camp, before a fight and after a win — in each companion's village voice (VillageLife.P[key].voice); a bubble over the token ---------- */
  const SAY = window.PartyTalk?.SAY || {};
  // Two authored reactions per companion. Stay with the ordinary bubble if this beat has no match.
  const reactions = {
    kier: ['happy', 'hurt'], bram: ['angry', 'tired'], luna: ['shock', 'sad'], mil: ['happy', 'shock'],
    sigrid: ['angry', 'hurt'], ren: ['shock', 'tired'], nadia: ['angry', 'sad'], orla: ['happy', 'sad'],
    olwen: ['shock', 'tired'], berg: ['happy', 'hurt']
  };
  const reactionCache = new Map();
  function reaction(m, kind) {
    const poses = reactions[m.key]; if (!poses) return null;
    const cues = { win: ['happy'], fight: ['angry', 'shock'], tired: ['tired', 'sad'],
      hungry: ['sad', 'tired'], night: ['shock'], camp: ['happy'] };
    const order = [...(cues[kind] || [])];
    if (m.hp <= m.max * .3) order.unshift('hurt', 'sad');
    if (S.fatigue >= 70) order.push('tired');
    const i = poses.indexOf(order.find(x => poses.includes(x))); if (i < 0) return null;
    const key = m.key + '-' + i;
    if (!reactionCache.has(key)) {
      const im = new Image(); im.src = 'assets/characters/reactions/' + key + '.webp'; reactionCache.set(key, im);
    }
    return reactionCache.get(key);
  }
  let talkB = null, talkCD = 0;
  function chatter(kind, chance = 1) {
    const mates = (S.party || []).filter(p => p.hp > 0); if (!mates.length || Math.random() > chance) return;
    if (kind === 'walk') { if (talkCD > 0) { talkCD--; return } kind = nightness() > .6 ? 'night' : S.food <= 0 ? 'hungry' : S.fatigue >= 70 ? 'tired' : 'walk'; talkCD = 5 }
    const m = mates[Math.floor(Math.random() * mates.length)];
    if ((kind === 'walk' || kind === 'camp') && Math.random() < .35) { let bt = null; try { bt = window.Mind?.beatFor?.(m.key) } catch (e) { bt = null }   /* v98.1369 · TODO §41 N5: a companion's hand-written beat (kier · the sibling) is said on the road, once */
      if (bt) { talkB = { pic: reaction(m, kind), who: m.name, text: bt, until: performance.now() + 4200 }; log('💬 ' + m.name + ': ' + bt); return } }
    const voice = window.PartyTalk?.voiceOf(m.key) || 'cheerful', set = (SAY[voice] || SAY.cheerful || {})[kind] || SAY.cheerful?.[kind];
    const told = kind === 'walk' && Math.random() < .4 ? (() => { try { return window.PartyTalk?.story?.(WS.game()) } catch (e) { return null } })() : null;   /* v98.1333 · TODO 48.14 B5: talk about the main quest step */
    if (!set && !told) return; const text = told || set[Math.floor(Math.random() * set.length)]; talkB = { pic: reaction(m, kind), who: m.name, text, until: performance.now() + 3200 }; log('💬 ' + m.name + ': ' + text);
  }
  function drawTalk(now) {
    if (!talkB || now > talkB.until) return; const a = Math.min(1, (talkB.until - now) / 400, (now - talkB.until + 3200) / 200);
    at(token, () => { g.save(); g.globalAlpha = Math.max(0, a); g.font = '600 12px VillageThai,"Noto Sans Thai",system-ui'; const t = talkB.who + ': ' + talkB.text, w = Math.min(300, g.measureText(t).width + 18), x = token.x - w / 2, y = token.y - 104;
    if (talkB.pic?.complete && talkB.pic.naturalWidth) g.drawImage(talkB.pic, x - 75, y - 48, 88, 88);
    g.fillStyle = 'rgba(250,240,215,.95)'; g.strokeStyle = '#6a4a20'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x, y, w, 24, 10); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(token.x - 6, y + 24); g.lineTo(token.x, y + 32); g.lineTo(token.x + 6, y + 24); g.fill();
    g.fillStyle = '#3a2810'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t.length > 46 ? t.slice(0, 45) + '…' : t, token.x, y + 12.5); g.restore() }, 0, 0);
  }
  const VP = id => !!window.VillageProjects?.has(id);
  /* v97.54 · T6 phase 2: a loaded wagon draws bandits (up to ×1.5), an escort keeps them off (×0.6) */
  const cargoRisk = () => { const ST = window.Settlements; if (!ST) return 1; const n = ST.load(S); return (n ? 1 + Math.min(.5, n / 24) : 1) * (ST.escorted(S) ? .6 : 1) };
  const LOOK = window.JobLook?.mine() || null;   /* v97.23 · J4: the job's outfit colour and aura on the map too */
  /* v98.19 · the hero token uses the same walk data as the village and the battle (12-frame walk, procedural bob) — facing left/right = SW/SE */
  const MOTION = (() => { try { return window.HeroMotion && typeof TACTICS_SPRITES !== 'undefined' ? HeroMotion.snapshot(TACTICS_SPRITES) : null } catch (e) { return null } })();
  const motionPics = new Map(), motionPic = src => { let im = motionPics.get(src); if (!im) { im = new Image(); im.src = src; motionPics.set(src, im) } return im };
  function tokenOval(x, y) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y + 2, 14, 5, 0, 0, 7); g.fill() }
  function drawTokenMotion(now, s, at, faceArg, walkArg, motArg, look) {
    const MOT = motArg || MOTION, T = at || token, walk0 = motArg ? walkArg : token.walking;
    if (!MOT) return false;
    const face = faceArg || (token.face < 0 ? 'SW' : 'SE'); let f = null; try { f = HeroMotion.frame(MOT, face, now, walk0) } catch (e) { }
    s *= window.CharScaleAdjust?.heroPose?.(walk0, face, look) || 1;   /* v98.944 · the size set for this pose in 📐 เรียงท่า */
    if (!f || !f.src) return false; const im0 = motionPic(f.src); if (!im0.complete || !im0.naturalWidth) return false;
    const a = MOT.anchor || [.5, .9375], im = LOOK && !motArg ? JobLook.pic(im0, f.src, LOOK) : im0, ap = { x: 0, y: 0 };
    if (!V3 && !window.UnitGround?.draw(g, { img: im0, x: T.x, y: T.y + 4, left: -s * a[0], top: -s * a[1], w: s, h: s, flip: !!f.flipImage, sun: 1 - nightness(), a: .75 })) tokenOval(T.x, T.y);   /* v98.1550 · its own outline as shadow (js/unit-ground.js) */
    g.save(); g.translate(T.x, T.y + 4);
    const live=!walk0&&!motArg&&window.HeroVariant?.get?.()==='male'&&window.ArzLiving?.frame(im,f.src,now);
    if(!live) try { window.ProcMotion?.apply(g, 'tactics.' + (walk0 ? 'walk' : 'idle') + '.' + face.toLowerCase(), { frames: walk0 ? (MOT.directions?.[face]?.walk?.length || 1) : 1, pose: walk0 ? 'walk' : 'idle' }, now, s, 'town-hero') } catch (e) { }
    if (f.flipImage) g.scale(-1, 1);
    if (LOOK && !motArg) JobLook.aura(g, LOOK, ap, s, now, false);
    { const stw = window.WeaponAnchors?.heroStow({ im: im0, f, d: face, size: s, a, follower: !!motArg, look }); const carry=over=>{g.save();if(live)g.translate(live.x*s,live.y*s);stw.draw(g,over);g.restore()};
      if (stw) carry(false);
      g.drawImage(live?.body||im, -s * a[0], -s * a[1], s, s);
      if (stw) carry(true) }   /* v98.1199 · the equipped weapon is carried on the back while the party walks the world map (js/weapon-anchors.js) */
    if (LOOK && !motArg) JobLook.aura(g, LOOK, ap, s, now, true);
    g.restore(); return true;
  }
  /* v98.233 · the other hero (the sibling) walks one body length behind the party token */
  function followers(now) {
    const sz = CharSize.WORLD_HERO_PX * (window.MapScale ? MapScale.get('world') : 1) * (window.CharScaleAdjust?.factor('world', 'hero') || 1);
    return [...(window.HeroFollower?.objects({ u: token.x, v: token.y }, null, now, { show: true, project: (u, v) => ({ x: u, y: v }), size: sz * .9, face: (du, dv, pd) => { if (Math.abs(du) < .01 && Math.abs(dv) < .01) return pd; const k = ((Math.round(Math.atan2(dv, du) / (Math.PI / 4)) % 8) + 8) % 8; return ['SE', 'SE', 'SE', 'SW', 'SW', 'NW', 'NE', 'NE'][k] },   /* v98.345 · E→SE · SE→SE · S→SE · SW→SW · W→SW · NW→NW · N→NE · NE→NE */ drawFn: (p, dir, walking, mot, ph, look) => { return drawTokenMotion(now, sz, p, dir === 'SW' || dir === 'NW' ? 'SW' : 'SE', walking, mot, look) } }) || [])];
  }
  function drawFollower(now) { for (const o of followers(now)) o.draw()
  }
  function drawToken(now) {
    const set = token.walking ? walkImgs : heroImgs, im0 = set[Math.floor(now / (token.walking ? 110 : 260)) % set.length], im = LOOK ? JobLook.pic(im0, im0.src, LOOK) : im0, s = CharSize.WORLD_HERO_PX * (window.MapScale ? MapScale.get('world') : 1) * (window.CharScaleAdjust?.factor('world', 'hero') || 1);   /* v98.139 · one multiplier for the world map */
    if (V3) { if (!drawTokenMotion(now, s) && im0.complete && im0.naturalWidth) { g.save(); g.translate(token.x, token.y + 4); if ((token.face < 0) !== im0.flip) g.scale(-1, 1); g.drawImage(im, -s / 2, -s * .94, s, s); g.restore() } return }   /* the 3D map gives it light and shadow */
    const night = nightness(), lr = 70 + Math.sin(now * .004) * 4;
    const lg = g.createRadialGradient(token.x, token.y - 8, 4, token.x, token.y - 8, lr); lg.addColorStop(0, `rgba(255,210,130,${.18 + night * .25})`); lg.addColorStop(1, 'rgba(255,210,130,0)');
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = lg; g.beginPath(); g.arc(token.x, token.y - 8, lr, 0, 7); g.fill(); g.restore();
    if (drawTokenMotion(now, s)) return;
    tokenOval(token.x, token.y);
    const ap = { x: token.x, y: token.y + 4 }; if (LOOK) JobLook.aura(g, LOOK, ap, s, now, false);
    if (im0.complete && im0.naturalWidth) { g.save(); g.translate(token.x, token.y + 4 - Math.abs(Math.sin(token.bob)) * (token.walking ? 3 : 0)); if ((token.face < 0) !== im0.flip) g.scale(-1, 1); g.drawImage(im, -s / 2, -s * .94, s, s); g.restore() }
    if (LOOK) JobLook.aura(g, LOOK, ap, s, now, true);
  }

  /* ---------- beacon + encounter marks ---------- */
  const destOf = () => S.dest ? world.dests.find(d => d.id === S.dest) : null;
  /* v98.607 · the story guide: while a prologue step sends the player somewhere on this map (the old mine · back home) the same beacon + edge arrow as a quest destination point there.
     Story.worldGuide() → { id:'mine'|'home', label } or null */
  /* v98.1580 · the old mine of the prologue (step cave) stands two hexes north of the village: there and back in one day, as the story tells it.
     (It used to be the quest place เหมืองหินร้าง, 110 hexes = 5 days each way: the player came home on day 7 for "the festival is tomorrow".) Not saved: worked out from the map. */
  function storyMine() {
    try { if ((window.Story || window.parent?.Story)?.worldGuide?.()?.id !== 'mine') return null; const h = world.home;
      return G.within(h.c, h.r, 2).map(([c, r]) => tile(c, r)).filter(t => t && t.r < h.r && G.dist(h, t) === 2 && G.stepCost(t) < Infinity && !t.poi && !t.enc)
        .sort((a, b) => (b.biome === 'hills') - (a.biome === 'hills') || Math.abs(a.c - h.c) - Math.abs(b.c - h.c) || a.c - b.c)[0] || null } catch (e) { return null }
  }
  const mineFight = () => battle('bat', .2, { n: 2, roster: ['bat', 'slime'] });
  function guideOf() {
    try { const G0 = (window.Story || window.parent?.Story)?.worldGuide?.(); if (!G0) return null;
      if (G0.id === 'home') { const h = world.home; return h ? { id: 'story:home', name: G0.label || 'หมู่บ้านเฟิร์นเวล', c: h.c, r: h.r } : null }   /* v98.1579 · a walk home wins over a chosen destination (the beacon stayed on the wolf den while the quest said "go home") */
      if (G0.id === 'mine') { const m = storyMine(); return m ? { id: 'story:mine', name: G0.label, icon: 'mine', near: true, c: m.c, r: m.r } : null }
      if (S.dest) return null;
      const d = world.dests.find(x => x.id === G0.id) || world.dests.find(x => x.icon === G0.id); return d ? { ...d, id: 'story:' + d.id, name: G0.label || d.name } : null } catch (e) { return null }
  }
  function drawBeacon(now) {
    const d = guideOf() || destOf(); if (!d) return; const p = center(d.c, d.r), pulse = (Math.sin(now * .003) + 1) / 2; at(p, () => {
    g.save(); g.globalCompositeOperation = 'lighter';
    const col = S.done[d.id] ? '140,255,170' : '255,200,110', gr = g.createLinearGradient(p.x, p.y - 260, p.x, p.y); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(1, `rgba(${col},${.35 + pulse * .15})`);
    g.fillStyle = gr; g.beginPath(); g.moveTo(p.x - 10, p.y - 260); g.lineTo(p.x + 10, p.y - 260); g.lineTo(p.x + 22, p.y); g.lineTo(p.x - 22, p.y); g.closePath(); g.fill();
    for (let k = 0; k < 2; k++) { const e = ((now * .0006 + k * .5) % 1); g.strokeStyle = `rgba(${col},${(1 - e) * .7})`; g.lineWidth = 2; g.beginPath(); g.ellipse(p.x, p.y + 4, 14 + e * 30, (14 + e * 30) * .45, 0, 0, 7); g.stroke() }
    g.restore();
    if (V3 ? d.near : d.near || !(LMIMG[lmName(d)] && LMIMG[lmName(d)].complete && LMIMG[lmName(d)].naturalWidth)) poiIcon(g, d, p.x, p.y + 6, 1);
    label(g, (S.done[d.id] ? '✔ ' : '') + d.name, p.x, p.y + 30, S.done[d.id] ? '#bfffd0' : '#ffe2a8') }, 0, 0);
  }
  function label(ctx, txt, x, y, col = '#f6e7c1', size = 13) { ctx.save(); ctx.font = `700 ${size}px VillageThai,system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(15,10,5,.85)'; ctx.strokeText(txt, x, y); ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.restore() }
  /* v98.1019 · painted markers shared by world and area exploration. */
  const EXPLORE_ICONS = Object.fromEntries(['foe', 'chest', 'lore', 'spring', 'lair', 'prize'].map(k => { const im = new Image(); im.src = 'assets/icons/exploration/' + k + '.webp'; return [k, im] }));
  function drawExploreIcon(ctx, kind, x, y, size) {
    const im = EXPLORE_ICONS[kind]; if (!im || !im.complete || !im.naturalWidth) return false;
    ctx.drawImage(im, x - size / 2, y - size / 2, size, size); return true;
  }
  /* v98.1398 · จุดพบบนแมพ: ใช้ภาพ assets/ui/wm-icons/<type>.webp ถ้ามี (ไม่มี = อีโมจิเดิม · ไม่ 404 เพราะโหลดแบบ onerror เงียบ) */
  const ENC_IMG = {}; const encImg = t => { if (ENC_IMG[t] === undefined) { ENC_IMG[t] = null; const im = new Image(); im.onload = () => { ENC_IMG[t] = im; try { fogDirty = true } catch (e) { } }; im.onerror = () => { ENC_IMG[t] = false }; im.src = 'assets/ui/wm-icons/' + (t === 'hamlet' ? 'merchant' : t) + '.webp' } return ENC_IMG[t] || null };
  const ENC_ICON = { hamlet: '🐎', outpost: '🚩', tower: '🗼', ruins: '🏛', chest: '🎁', camp: '⛺', shrine: '✦', merchant: '💰', oldmap: '📜' };
  /* v97.90 · W2 travellers on the road: villagers who come from another town (VillageLife P.from + P.visit) walk the real road
     the day before they arrive (town → Fernvale) and the day after they leave (Fernvale → town), between 7:00 and 19:00.
     Their place on the road follows the hour. Met on the road: a chat, and they sketch the way to their town onto your map. */
  const roadCache = {};
  function travellers(hour = S.hour) {
    const L = window.VillageLife; if (!L || hour < 7 || hour >= 19) return [];
    const out = [], f = (hour - 7) / 12;
    for (const p of Object.values(L.P)) {
      const v = p.visit; if (!p.from || p.from === 'wander' || !v || v.daily || L.inParty(S, p.id)) continue;
      const tw = world.towns.find(t => t.id === p.from); if (!tw) continue;
      const k = (((S.day - 1 + (v.offset || 0)) % v.every) + v.every) % v.every, away = v.every - v.stay; if (away < 2) continue;
      const dir = k === v.every - 1 ? 'in' : k === v.stay ? 'out' : null; if (!dir) continue;
      const road = roadCache[p.from] ||= G.path(world, tile(tw.c, tw.r), tile(world.home.c, world.home.r)) || []; if (road.length < 3) continue;
      const i = Math.round((dir === 'in' ? f : 1 - f) * (road.length - 1)), q = road[Math.min(road.length - 2, Math.max(1, i))];
      out.push({ p, c: q.c, r: q.r, dir, town: tw });
    }
    return out;
  }
  async function meetTraveller(tv) {
    (S.metTv ||= {})[tv.p.id] = S.day; const per = window.WorldState?.period(S.hour) || 'day', ls = tv.p.lines?.[per] || tv.p.lines?.day || ['…'];
    const road = roadCache[tv.p.from] || []; for (const q of road) for (const [a, b] of G.within(q.c, q.r, SCx)) S.known[K(a, b)] = 1; fogDirty = true; reveal();
    say('🧳 ' + tv.p.name, `<small>${esc(tv.p.role || '')} · ${tv.dir === 'in' ? 'กำลังเดินทางไปเฟิร์นเวล' : 'กำลังกลับ' + esc(tv.town.name)}</small><br>“${esc(String(ls[Math.floor(Math.random() * ls.length)]).replace(/\{name\}/g, window.WorldState?.heroName() || ''))}”<br><small>🗺 วาดทางไป${esc(tv.town.name)}ให้ดู · เส้นทางเปิดบนแผนที่แล้ว</small>`, 6500, tv.p.id || null); log('พบ ' + tv.p.name + ' ระหว่างทาง');
    save(); hudSync();
  }
  /* v97.84 · the target's own picture stands over its wanted mark */
  const bountyImgs = {}, bountyPic = b => { const src = Bounties.picOf(b); let im = bountyImgs[src]; if (!im) { im = bountyImgs[src] = new Image(); im.src = src } return im.complete && im.naturalWidth ? im : null };
  function drawMarks(now) {
    if (window.Estates) for (const p of Estates.list(S)) { if (!p.at.startsWith('tile:')) continue; const [c, r] = p.at.slice(5).split(',').map(Number), q = center(c, r); at(q, () => { g.save(); g.font = '18px AgThai,system-ui,"Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.fillText(p.kind ? Estates.KINDS[p.kind].icon : '🚩', q.x + 14, q.y - 14); if (p.kind === 'farm' && p.garden && window.Garden) { const st = Garden.status(p.garden); if (st.ripe || st.thirsty) { g.font = '11px AgThai,system-ui,"Segoe UI Emoji",sans-serif'; g.fillText((st.ripe ? '🧺' : '') + (st.thirsty ? '💧' : ''), q.x + 14, q.y - 30) } }   /* v97.86 · what the farm needs */ g.restore() }) }   /* v97.49 · your plots */
    if (V3) marks3d(now); else for (const k in world.tiles) {
      const h = world.tiles[k]; if (!isKnown(k)) continue;
      const p = center(h.c, h.r);
      if (h.poi && h.poi.id !== 'home' && S.done[h.poi.id] && h.poi.id !== S.dest) { if (!(LMIMG[lmName(h.poi)] && LMIMG[lmName(h.poi)].complete)) poiIcon(g, h.poi, p.x, p.y + 6, .8); label(g, '✔ ' + h.poi.name, p.x, p.y + 28, '#bfffd0', 11) }
      if (!h.enc || S.cleared[k] || h.enc.type === 'trap') continue;
      const lmk = h.enc.landmark;
      if (h.enc.type === 'battle') continue;   // v95.16: no battle marks — an ambush can happen on any step
      const bob = Math.sin(now * .004 + h.c) * 2, x = p.x, y = p.y - 6 + bob;
      { const nm = { tower: 'watchtower', outpost: 'watchtower', ruins: 'ruins', camp: 'frost-camp', shrine: 'standing-stones' }[h.enc.type], im = nm && LMIMG[nm], m = nm && LM[nm];
        if (im && im.complete && im.naturalWidth) { const pul = (Math.sin(now * .003 + h.c * 2) + 1) / 2, kk = HW * 1.25 / m[4], gr = g.createRadialGradient(p.x, p.y, 4, p.x, p.y, HW * .75); g.save(); g.globalCompositeOperation = 'lighter'; gr.addColorStop(0, 'rgba(255,220,140,0)'); gr.addColorStop(.7, `rgba(255,220,140,${.12 + pul * .1})`); gr.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, HW * .75, 0, 7); g.fill(); g.restore();
          g.save(); g.translate(p.x, p.y + bob * .4); g.scale(kk, kk); g.drawImage(im, -m[2], -m[3]); g.restore(); if (lmk && visible.has(k)) label(g, h.enc.name, x, y + 24, '#ffe6b0', 11); continue } }
      if (h.enc.type === 'chest' && drawExploreIcon(g, 'chest', x, y, 34)) { if (lmk && visible.has(k)) label(g, h.enc.name, x, y + 24, '#ffe6b0', 11); continue; }
      const painted = { chest: 'bin', oldmap: 'oldmap', merchant: 'm2' }[h.enc.type];
      if (painted && window.VillagePaintedArt?.draw(g, painted, x, y + 12, 28, h.enc.type === 'merchant' ? { height: 40 } : {})) { if (lmk && visible.has(k)) label(g, h.enc.name, x, y + 24, '#ffe6b0', 11); continue; }
      g.save(); g.fillStyle = lmk ? 'rgba(70,50,20,.85)' : 'rgba(25,30,40,.75)'; g.beginPath(); g.arc(x, y, lmk ? 14 : 12, 0, 7); g.fill(); g.strokeStyle = lmk ? '#ffd27a' : '#e8d8a8'; g.lineWidth = 1.5; g.stroke();
      g.font = '13px AgThai,system-ui,"Segoe UI Emoji","Apple Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; { const im = encImg(h.enc.type); if (im) g.drawImage(im, x - 11, y - 11, 22, 22); else g.fillText(ENC_ICON[h.enc.type] || '?', x, y + 1) } g.restore();
      if (lmk && visible.has(k)) label(g, h.enc.name, x, y + 24, '#ffe6b0', 11);
    }
    if (window.Bounties) for (const b of Bounties.active(S)) { if (b.state !== 'open' || b.c == null || !isKnown(b.c + ',' + b.r)) continue; const p = center(b.c, b.r), y = p.y - 8 + Math.sin(now * .005 + b.c) * 2; at(p, () => {   /* v97.73 · wanted */
      g.save(); g.fillStyle = 'rgba(140,25,20,.9)'; g.beginPath(); g.arc(p.x, y, 14, 0, 7); g.fill(); g.strokeStyle = '#ffd27a'; g.lineWidth = 2; g.stroke(); g.font = '15px AgThai,system-ui,"Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('☠', p.x, y + 1); { const im = bountyPic(b); if (im) { const h = 46, w = h * im.naturalWidth / im.naturalHeight; g.drawImage(im, p.x - w / 2, y - 14 - h, w, h) } } g.restore(); label(g, b.name, p.x, y + 26, '#ffb0a0', 11) }) }
    for (const q of sqSpots()) { if (!isKnown(K(q.c, q.r))) continue; const p = center(q.c, q.r), y = p.y - 8 + (q.quiet ? 0 : Math.sin(now * .005) * 2);   /* v98.1587 · side quest spots */ at(p, () => {
      if (q.secret) return;   /* v98.1639 · an empty tower stands there (start3d), nothing says that it matters */
      if (q.key === 'mouth' && LMIMG.mine?.complete && LMIMG.mine.naturalWidth) poiIcon(g, { icon: 'mine' }, p.x, p.y + 6, 1);
      if (!q.quiet) { g.save(); g.translate(p.x, y - (q.key === 'mouth' ? 26 : 0)); g.rotate(Math.PI / 4); g.fillStyle = '#7fd0ff'; g.strokeStyle = '#f4fbff'; g.lineWidth = 2; g.beginPath(); g.rect(-9, -9, 18, 18); g.fill(); g.stroke(); g.restore() } label(g, q.name, p.x, p.y + 26, '#bfe6ff', 12) }, 0, .2) }
    for (const tv of travellers()) { if (!isKnown(tv.c + ',' + tv.r)) continue; const p = center(tv.c, tv.r), y = p.y - 6 + Math.sin(now * .006 + tv.c) * 1.5; at(p, () => {   /* v97.90 · W2 */
      g.save(); g.fillStyle = 'rgba(40,60,90,.88)'; g.beginPath(); g.arc(p.x - 16, y, 11, 0, 7); g.fill(); g.strokeStyle = '#cfe6ff'; g.lineWidth = 1.5; g.stroke(); g.font = '12px AgThai,system-ui,"Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; if (!window.VillagePaintedArt?.draw(g, 'traveller', p.x - 16, y + 8, 22)) g.fillText('🧳', p.x - 16, y + 1); g.restore(); label(g, tv.p.name, p.x - 16, y + 22, '#cfe6ff', 10) }) }
    if (V3) return; const hp = center(world.home.c, world.home.r); label(g, 'หมู่บ้านเฟิร์นเวล', hp.x, hp.y + 32, '#f6e7c1', 12);
    for (const tw of world.towns || []) if (isKnown(K(tw.c, tw.r))) { const q = center(tw.c, tw.r); label(g, tw.name, q.x, q.y + 32, '#d8f0ff', 12) }
  }
  /* v98.52 · landmarks (sheet W3): hand-painted hex tiles for the village, towns and destinations, standing out with a pulsing halo, rising sparkles, a gentle breathing scale and a pop when the hero is near.
     LM[name] = [w, h, centre x, centre y, hex width] of the picture; they are drawn live (not baked) so they can move. */
  const LM = {"village": [369, 377, 184, 188, 358], "town": [384, 410, 192, 213, 373], "harbor": [368, 381, 184, 190, 357], "watchtower": [361, 387, 180, 207, 350], "ruins": [376, 365, 188, 182, 365], "mine": [365, 366, 182, 182, 354], "den": [365, 360, 182, 180, 354], "frost-camp": [372, 364, 186, 182, 361], "standing-stones": [368, 358, 184, 178, 357]}, LMIMG = {};
  const CITY_ART = new Set(['lakenhold', 'willowshore', 'deepcairn', 'thornwatch', 'vinehollow', 'nirasa', 'nolasa', 'palasa', 'nulasa', 'brookmere']);
  for (const id of CITY_ART) LM[id] = [1024, 1024, 512, 512, 960];
  if (!IN3D) for (const n in LM) { const im = LMIMG[n] = new Image(); im.src = 'assets/world/' + (CITY_ART.has(n) ? 'settlements/' : '') + n + '.webp' }
  const LM_COL = { village: '255,214,120', town: '140,200,255', harbor: '120,220,255', mine: '255,190,110', den: '255,120,100', 'frost-camp': '190,230,255', ruins: '190,255,190', watchtower: '255,200,120', 'standing-stones': '210,170,255' };
  const lmName = (poi, tw) => poi.id === 'home' ? 'village' : tw ? (CITY_ART.has(tw.id) ? tw.id : window.Settlements?.SETTLEMENTS?.[tw.id]?.fort ? 'watchtower' : tw.icon === 'city' ? 'town' : tw.side === 'lake' || tw.side === 'coast' ? 'harbor' : 'village') : ({ mine: 'mine', ruin: 'ruins' }[poi.icon] || (poi.id === 'frost' ? 'frost-camp' : 'den'));
  function drawLandmark(now, c, r, name, done, label2) {
    const im = LMIMG[name], m = LM[name]; if (!im || !im.complete || !im.naturalWidth) return false;
    const p = center(c, r), near = G.dist(S.pos, { c, r }) <= 2 * SCx, breathe = 1 + Math.sin(now * .002 + c * 1.7) * .012, pop = near ? 1.1 : 1;
    const k = HW * 1.75 / m[4] * breathe * pop, col = done ? '150,255,180' : LM_COL[name] || '255,214,120', pulse = (Math.sin(now * .003 + r) + 1) / 2;
    g.save(); g.globalCompositeOperation = 'lighter';
    const rad = HW * (1.2 + pulse * .15 + (near ? .15 : 0)), gr = g.createRadialGradient(p.x, p.y, rad * .25, p.x, p.y, rad); gr.addColorStop(0, `rgba(${col},${.0})`); gr.addColorStop(.7, `rgba(${col},${.16 + pulse * .1})`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.beginPath(); g.ellipse(p.x, p.y, rad, rad * .9, 0, 0, 7); g.fill(); g.restore();
    g.save(); g.translate(p.x, p.y); g.scale(k, k); g.shadowColor = `rgba(${col},${near ? .8 : .45})`; g.shadowBlur = near ? 16 : 8; g.drawImage(im, -m[2], -m[3]); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { const e = ((now * .00028 + i * .25 + c * .13) % 1), sx = p.x + Math.sin(i * 2.4 + c) * HW * .6, sy = p.y + R * .4 - e * R * 3, a = Math.sin(e * Math.PI) * .9, sz = 1.6 + (i % 2); g.fillStyle = `rgba(255,248,220,${a})`; g.beginPath(); g.moveTo(sx, sy - sz * 2); g.lineTo(sx + sz * .6, sy); g.lineTo(sx, sy + sz * 2); g.lineTo(sx - sz * .6, sy); g.closePath(); g.fill(); g.beginPath(); g.moveTo(sx - sz * 2, sy); g.lineTo(sx, sy + sz * .6); g.lineTo(sx + sz * 2, sy); g.lineTo(sx, sy - sz * .6); g.closePath(); g.fill() }
    g.restore();
    if (done) { g.save(); g.font = '700 13px AgThai,system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#bfffd0'; g.strokeStyle = 'rgba(10,25,15,.9)'; g.lineWidth = 3; g.strokeText('✔', p.x + HW * .36, p.y - R * .62); g.fillText('✔', p.x + HW * .36, p.y - R * .62); g.restore() }
    return true;
  }
  function drawLandmarks(now) {
    if (!world) return;
    const hp = world.home; if (isKnown(K(hp.c, hp.r))) drawLandmark(now, hp.c, hp.r, 'village', false);
    for (const tw of world.towns || []) if (isKnown(K(tw.c, tw.r))) drawLandmark(now, tw.c, tw.r, lmName({ id: 'town:' + tw.id }, tw), false);
    for (const d of world.dests || []) if (isKnown(K(d.c, d.r)) || S.done[d.id]) drawLandmark(now, d.c, d.r, lmName(d), !!S.done[d.id]);
    drawGoals(now);
  }
  function drawGoals(now) {
    /* v98.1274 · TODO §48.4: a gold ◆ over the town the main story points at (js/milestone-scenes.js goal) — like the ◆ guide of the prologue */
    try { const gid = window.MilestoneScenes?.goal(WS.game()), tw = gid && (world.towns || []).find(t => t.id === gid); if (tw && isKnown(K(tw.c, tw.r))) { const p = center(tw.c, tw.r), y = p.y - 52 + Math.sin(now * .004) * 4; at(p, () => { const mk = window.MarkerGL?.diamond('gold', MK_GOLD); if (mk) MarkerGL.draw(g, mk, p.x, y); else { g.save(); g.shadowColor = 'rgba(255,210,90,.9)'; g.shadowBlur = 12; g.fillStyle = '#ffd35a'; g.strokeStyle = '#5a3a08'; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x, y - 10); g.lineTo(p.x + 8, y); g.lineTo(p.x, y + 10); g.lineTo(p.x - 8, y); g.closePath(); g.fill(); g.stroke(); g.restore() } }, 2.4, 0) } } catch (e) { }   /* v98.1396 · WebGL (js/marker-gl.js) · the 2D path is the fallback */
    /* v98.1391 · TODO 48.16 e: the GUILD CONTRACT on the map — a pale-blue ◆ (a little to the right of the story's gold one) over the nearest known hunting ground while the contract is open, and over the home village once it is finished (walk to the officer's desk to hand it in); "k/n" under it */
    try { const gc = S.guild?.active; if (gc) { const k = Math.max(0, (S.kills || 0) - gc.base), done = k >= gc.n; let tgt = null;
      if (done) tgt = (world.towns || []).find(t => t.c === world.home.c && t.r === world.home.r) || world.home;
      else { let bd = 1e9; for (const d of world.dests || []) { if (S.done[d.id] || !isKnown(K(d.c, d.r))) continue; const dd = G.dist(S.pos, d); if (dd < bd) { bd = dd; tgt = d } } }
      if (tgt && isKnown(K(tgt.c, tgt.r))) { const p = center(tgt.c, tgt.r), x = p.x + 16, y = p.y - 52 + Math.sin(now * .004 + 1.3) * 4; at(p, () => { g.save(); const mk = window.MarkerGL?.diamond('guild', MK_GUILD); if (mk) MarkerGL.draw(g, mk, x, y); else { g.shadowColor = 'rgba(140,210,255,.9)'; g.shadowBlur = 12; g.fillStyle = '#9fdcff'; g.strokeStyle = '#123a5a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 8, y); g.lineTo(x, y + 10); g.lineTo(x - 8, y); g.closePath(); g.fill(); g.stroke(); g.shadowBlur = 0 }
        g.font = '700 11px AgThai,system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#0b2438'; g.fillStyle = '#e8f7ff'; const t = done ? '📜 ส่งงาน' : '📜 ' + k + '/' + gc.n; g.strokeText(t, x, y - 16); g.fillText(t, x, y - 16); g.restore() }, 2.4, 0) } } } catch (e) { }
  }
  function drawTrail() {
    if (S.trail.length < 2) return; g.save(); g.setLineDash([2, 7]); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,226,150,.9)'; g.lineWidth = 3;
    g.beginPath(); S.trail.forEach((k, i) => { const [c, r] = k.split(',').map(Number), p = center(c, r); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y) }); g.stroke(); g.restore();
  }
  function drawHover() {
    if (!hover || modalOpen) return; const h = tile(hover.c, hover.r), k = K(hover.c, hover.r), p = center(hover.c, hover.r), adj = G.dist(S.pos, hover) === 1;
    const ok = (adj || isKnown(k)) && G.stepCost(h) < Infinity;
    g.save(); g.strokeStyle = ok ? 'rgba(255,240,190,.85)' : 'rgba(255,110,90,.75)'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(p.x, p.y + 6, 16, 8, 0, 0, 7); g.stroke(); g.globalAlpha = .35; g.beginPath(); g.ellipse(p.x, p.y + 6, 24, 12, 0, 0, 7); g.stroke(); g.restore();   /* v97.94 · a soft target ring instead of a hex */
  }
  /* time of day tint (screen space) */
  function nightness() { const h = S.hour; return h >= 21 || h < 4 ? 1 : h >= 18 ? (h - 18) / 3 : h < 7 ? (7 - h) / 3 : 0 }
  function drawSky() {
    const n = nightness(), h = S.hour, dusk = (h >= 16 && h < 20) ? 1 - Math.abs(h - 18) / 2 : (h >= 5 && h < 8) ? 1 - Math.abs(h - 6.5) / 1.5 : 0;
    g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (n > 0) { g.fillStyle = `rgba(12,22,60,${n * .45})`; g.fillRect(0, 0, W, H) }
    if (dusk > 0) { g.fillStyle = `rgba(255,140,60,${dusk * .12})`; g.fillRect(0, 0, W, H) }
    const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${cam.z < .3 ? .18 : .45})`);   /* v98.1309 · lighter edges when looking at the whole map */ g.fillStyle = v; g.fillRect(0, 0, W, H);
    g.restore();
  }
  /* arrow on the screen edge pointing at the destination when it is off screen */
  function drawCompass() {
    const d = guideOf() || destOf(); if (!d || S.done[d.id]) return; const p = center(d.c, d.r), s = V3 ? edge3d(p) : toScreen(p.x, p.y), m = 46;
    if (d.id.startsWith('story:')) { g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); label(g, '📍 เป้าหมายตอนนี้: ' + d.name + ' — เดินไปทางลูกศรสีทองที่ขอบจอ', W / 2, H - 28, '#ffe2a8', 15); g.restore() }
    if (s.x > m && s.x < W - m && s.y > m && s.y < H - m) return;
    const cx = W / 2, cy = H / 2, ang = Math.atan2(s.y - cy, s.x - cx), k = Math.min((W / 2 - m) / Math.abs(Math.cos(ang) || 1e-6), (H / 2 - m) / Math.abs(Math.sin(ang) || 1e-6)), x = cx + Math.cos(ang) * k, y = cy + Math.sin(ang) * k;
    g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.translate(x, y); g.rotate(ang); g.fillStyle = 'rgba(255,205,120,.95)'; g.beginPath(); g.moveTo(16, 0); g.lineTo(-8, -10); g.lineTo(-3, 0); g.lineTo(-8, 10); g.closePath(); g.fill(); g.restore();
    g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); label(g, d.name + ' · ' + (world.real ? kmOf(G.dist(S.pos, d)) + ' กม.' : G.dist(S.pos, d) + ' ช่อง'), x - Math.cos(ang) * 40, y - Math.sin(ang) * 26, '#ffe2a8', 12); g.restore();
  }

  /* ---------- the 3D map ---------- */
  let MARKS = null;
  /* camps, shrines, chests … : the big ones stand there as models, so they only get a small sign over the roof */
  function marks3d(now) {
    MARKS ??= Object.values(world.tiles).filter(h => (h.poi && h.poi.id !== 'home') || (h.enc && !/battle|trap/.test(h.enc.type)));
    for (const h of MARKS) {
      const k = K(h.c, h.r); if (h.poi || !h.enc || S.cleared[k] || !isKnown(k)) continue; const e = h.enc, p = center(h.c, h.r), y = p.y - 8 + Math.sin(now * .004 + h.c) * 2, stands = !/chest|oldmap/.test(e.type);
      at(p, () => { const x = p.x; if (e.type === 'chest' && drawExploreIcon(g, 'chest', x, y, 34)) { }
        else { g.save(); g.fillStyle = e.landmark ? 'rgba(70,50,20,.85)' : 'rgba(25,30,40,.75)'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.strokeStyle = e.landmark ? '#ffd27a' : '#e8d8a8'; g.lineWidth = 1.5; g.stroke(); g.font = '12px AgThai,system-ui,"Segoe UI Emoji","Apple Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; const im = encImg(e.type); if (im) g.drawImage(im, x - 10, y - 10, 20, 20); else g.fillText(ENC_ICON[e.type] || '?', x, y + 1); g.restore() }
        if (e.landmark && visible.has(k)) label(g, e.name, x, y + 24, '#ffe6b0', 11) }, stands ? 2 : 0, .55) }
  }
  function names3d() {
    written = []; const d = guideOf() || destOf(), far = cam.z < .45;
    if (d) { const q = V3.spot(...Object.values(center(d.c, d.r)), 0); if (q.on) written.push([q.x - 60, q.y + 10, q.x + 60, q.y + 40]) }
    sign(center(world.home.c, world.home.r), 'หมู่บ้านเฟิร์นเวล', '#f6e7c1', far ? 13 : 15, 3.4);
    for (const tw of world.towns || []) if (isKnown(K(tw.c, tw.r))) sign(center(tw.c, tw.r), tw.name, '#d8f0ff', far ? 13 : 15, tw.icon === 'city' ? 4.4 : 3.4);
    for (const o of world.dests) if (S.done[o.id] || (isKnown(K(o.c, o.r)) && o.id !== d?.id)) sign(center(o.c, o.r), (S.done[o.id] ? '✔ ' : '') + o.name, S.done[o.id] ? '#bfffd0' : '#ffe6b0', 13, 2.6);
    for (const o of placeList) if (isKnown(K(o.c, o.r))) { const p = center(o.c, o.r); at(p, () => placeBadge(o.kind, p.x, p.y, 16), 2.4, .14); sign(p, placeName(o), '#f2e2b8', 12, 1.6, .3) }
    if (cam.z < .5) for (const o of bordNames) { const t = pixelToHex(o.x, o.y); if (t && (isKnown(K(t.c, t.r)) || cam.z < .12)) sign(o, o.t, o.c, 15, 0) }
  }
  function trail3d() { if (S.trail.length < 2) return; g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.setLineDash([2, 7]); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,226,150,.8)'; g.lineWidth = 3; g.beginPath(); let on = false; for (const k of S.trail) { const [c, r] = k.split(',').map(Number), p = center(c, r), q = V3.spot(p.x, p.y); if (q.on) { on ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y) } on = q.on } g.stroke(); g.restore() }
  /* where the arrow at the edge should point when the goal is out of sight, also behind the camera */
  function edge3d(p) { const q = V3.spot(p.x, p.y); if (q.on) return q; const s = Math.sin(V3.V.el * Math.PI / 180); return { x: W / 2 + (p.x - cam.x) * cam.z * 3, y: H / 2 + (p.y - cam.y) * cam.z * s * 3 } }
  const KEYS = []; function mist3d(now) { if (!fogDirty) return; fogDirty = false; const d = destOf(), near = d ? new Set(G.within(d.c, d.r, 2).map(([c, r]) => K(c, r))) : null; if (!KEYS.length) for (let r = 0; r < G.ROWS; r++) for (let c = 0; c < G.COLS; c++) KEYS.push(K(c, r)); V3.known((c, r) => { const k = KEYS[r * G.COLS + c]; return visible.has(k) ? 1 : S.known[k] || near?.has(k) ? .66 : 0 }, now) }
  const dusk = h => (h >= 16 && h < 20) ? 1 - Math.abs(h - 18) / 2 : (h >= 5 && h < 8) ? 1 - Math.abs(h - 6.5) / 1.5 : 0;
  const onSheet = draw => ctx => { const own = g; g = ctx; try { draw() } finally { g = own } };
  function frame3d(now, dt, gap) {
    mist3d(); if (hover && !modalOpen) { const h = tile(hover.c, hover.r); V3.hover(hover, h && (G.dist(S.pos, hover) === 1 || isKnown(K(hover.c, hover.r))) && G.stepCost(h) < Infinity ? 0xffdb80 : 0xff5a40) } else V3.hover(null);
    const s = CharSize.WORLD_HERO_PX * (window.MapScale ? MapScale.get('world') : 1) * (window.CharScaleAdjust?.factor('world', 'hero') || 1), list = [{ key: 'hero', x: token.x, y: token.y, size: s, paint: onSheet(() => drawToken(now)) }];
    followers(now).forEach((o, i) => list.push({ key: 'f' + i, x: o.at?.x ?? o.x, y: o.at?.y ?? o.y, size: s, paint: onSheet(() => o.draw()) }));
    V3.actors(list); V3.render(now, { cam, dt, night: nightness(), dusk: dusk(S.hour), gap: document.hidden ? 0 : gap });
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    trail3d(); drawMarks(now); names3d(); drawGoals(now); drawBeacon(now); drawTalk(now); drawCompass();
  }
  /* the land is made behind a curtain; the panels of the game already work in front of it */
  async function start3d() {
    const W3 = window.World3D, stands = new Map(); for (const o of placeList) stands.set(K(o.c, o.r), o.kind === 'fort' ? 'tower' : 'hamlet'); for (const k of window.SideQuests?.TOWERS || []) { const o = SideQuests.locate(world, G, k); if (o) stands.set(K(o.c, o.r), 'tower') }
    const v = await W3.make({ world, G, stands, gone: t => !!S.cleared[K(t.c, t.r)] }); v.resize(W, H); v.borders(bordSegs, bord, WW, WH); V3 = v; fogDirty = true; mist3d(true); await v.settle(cam); cv.style.background = 'none'; requestAnimationFrame(() => W3.shown(v));
  }

  /* ---------- frame ---------- */
  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const gap = now - last, dt = Math.min(.1, gap / 1000 || .016); last = now;
    if (cam.tx != null) { const k = 1 - Math.exp(-dt * 4); cam.x += (cam.tx - cam.x) * k; cam.y += (cam.ty - cam.y) * k; if (cam.tz) cam.z += (cam.tz - cam.z) * k }
    if (world?.real && cam.z <= minZoom() * 1.08) { const k = 1 - Math.exp(-dt * 6); cam.x += (WW / 2 - cam.x) * k; cam.y += (WH / 2 - cam.y) * k }   /* v98.1309 · fully zoomed out: the whole map sits in the middle */
    token.bob += dt * 12;
    if (IN3D) { if (V3 && !document.querySelector('#wmBattle.on, .wm-area')) frame3d(now, dt, gap); return }   /* a fight or an area map covers it: the graphics card rests */
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#07080c'; g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(dpr * cam.z, 0, 0, dpr * cam.z, dpr * (W / 2 - cam.x * cam.z), dpr * (H / 2 - cam.y * cam.z));
    if (terr) g.drawImage(terr, 0, 0, WW, WH);
    drawTiles(); drawBorders();   /* v98.1295 · borders (Canon §M) */ drawLandmarks(now); drawTrail(); drawMarks(now); drawHover(); drawFollower(now); drawToken(now); drawTalk(now);
    drawFog(now); drawBeacon(now);
    drawSky(); drawCompass();
  }
  function resize() { dpr = devicePixelRatio || 1; W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cam.z = Math.max(minZoom(), Math.min(IN3D ? 2.6 : 1.4, cam.z)); V3?.resize(W, H) }
  /* v98.1309 · zoom out far enough to see the whole map at once (the cropped k = 2 map is wider than the old limit allowed) */
  function minZoom() { return world?.real ? Math.min(.18 / SCx, .96 * Math.min(W / WW, H / WH)) : .55 }
  addEventListener('resize', resize);
  const NEAR = IN3D ? 1.6 : 1;   /* the 3D camera stands lower and closer */
  function follow(z) { const p = center(S.pos.c, S.pos.r); cam.tx = p.x; cam.ty = p.y; if (z) cam.tz = z * NEAR }

  const hexAt = (x, y) => { if (V3) return V3.under(x, y); const w = toWorld(x, y); return pixelToHex(w.x, w.y) };

  /* v98.1718 · a town is drawn over several hexes: from outside, pointing at the hexes round its middle means the town. Standing in or beside it every hex is itself, so one can walk on. */
  const aim = h => { if (!h) return h; const t = tile(h.c, h.r); if (!t || t.poi || t.enc) return h; const m = [world.home, ...world.towns].find(x => G.dist(x, h) <= 2); return m && isKnown(K(m.c, m.r)) && G.dist(m, S.pos) > 3 && !sqSpots().some(q => q.c === h.c && q.r === h.r) ? { c: m.c, r: m.r } : h };

  /* ---------- input ---------- */
  let drag = null;
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false }; try { cv.setPointerCapture(e.pointerId) } catch (_) { }   /* v98.1012 · a stale pointer id threw here and left `drag` set */ });
  cv.addEventListener('pointermove', e => {
    if (IN3D && !V3) return; hover = drag?.moved ? null : aim(hexAt(e.clientX, e.clientY)); tip(e, hover);
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 5) drag.moved = true;
    if (drag.moved) { cv.classList.add('drag'); cam.tx = null; cam.tz = null; cam.x = drag.cx - dx / cam.z; cam.y = drag.cy - dy / cam.z / (V3 ? Math.sin(V3.V.el * Math.PI / 180) * 1.155 : 1); if (V3) { cam.x = Math.max(0, Math.min(WW, cam.x)); cam.y = Math.max(0, Math.min(WH, cam.y)) } }
  });
  cv.addEventListener('pointerup', e => { const d = drag; drag = null; cv.classList.remove('drag'); if (d && !d.moved && !(IN3D && !V3)) { const h = aim(hexAt(e.clientX, e.clientY)); if (h) clickHex(h) } });
  cv.addEventListener('wheel', e => { e.preventDefault(); cam.tz = null; cam.z = Math.max(minZoom(), Math.min(IN3D ? 2.6 : 2, cam.z * (e.deltaY < 0 ? 1.12 : .89))) }, { passive: false });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeModal() });

  /* ---------- UI (HUD, tooltip, modal, toast) ---------- */
  const css = document.createElement('style'); css.textContent = `
  #wmHud{position:fixed;left:14px;top:14px;z-index:5;width:270px;background:linear-gradient(#2a2116f2,#1b150ef2);border:1px solid #c9a86a88;border-radius:12px;padding:10px 12px;box-shadow:0 8px 30px #000a}
  #wmHud h1{margin:0 0 2px;font-size:16px;color:#ffe2a8;letter-spacing:.5px}#wmHud .sub{color:#bba57f;font-size:12px;margin-bottom:8px}
  #wmHud .row{display:flex;justify-content:space-between;margin:3px 0}#wmHud .bar{height:7px;background:#0007;border-radius:4px;overflow:hidden;margin:2px 0 6px}#wmHud .bar i{display:block;height:100%;transition:width .4s}
  #wmHud .btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#wmHud button,.wm-modal button{background:#c9893a;color:#fff;border:0;border-radius:8px;padding:6px 10px}#wmHud button:disabled,.wm-modal button:disabled{opacity:.4;cursor:default}
  #wmHud button.ghost,.wm-modal button.ghost{background:#4a3e2e}
  #wmLog{margin-top:8px;max-height:110px;overflow:auto;font-size:12px;color:#d8caa0;border-top:1px solid #ffffff1a;padding-top:6px}#wmLog div{margin:2px 0}
  #wmTip{position:fixed;z-index:6;pointer-events:none;background:#14100bee;border:1px solid #c9a86a66;border-radius:8px;padding:5px 9px;font-size:12px;color:#f3e9c9;white-space:nowrap;display:none}
  .wm-modal-bg{position:fixed;inset:0;z-index:20;background:radial-gradient(#0008,#000c);display:flex;align-items:center;justify-content:center;animation:wmFade .25s}
  .wm-modal{max-width:min(860px,94vw);max-height:90vh;overflow:auto;background:linear-gradient(#f3e6c6,#e2cfa2);color:#3a2a14;border-radius:14px;padding:18px 20px;box-shadow:0 20px 60px #000c,inset 0 0 0 2px #8a6a3a,inset 0 0 0 6px #f3e6c6,inset 0 0 0 7px #8a6a3a66}
  .wm-modal h2{margin:0 0 6px;font-size:22px;color:#5a2e10}.wm-modal p{margin:6px 0;line-height:1.55}.wm-modal .acts{display:flex;gap:8px;justify-content:flex-end;margin-top:12px;flex-wrap:wrap}
  .wm-quests{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:10px}
  .wm-q{background:#fff7e3;border:1px solid #b89a62;border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:6px;box-shadow:0 3px 10px #0002}
  .wm-q h3{margin:0;font-size:17px;color:#6a3010}.wm-q .meta{font-size:12px;color:#7a5a30}.wm-q .stars{color:#c0392b;letter-spacing:2px}.wm-q.done{opacity:.55}
  .wm-q canvas{width:100%;height:70px;background:#2b2418;border-radius:6px}
  .wm-say{position:fixed;left:50%;bottom:86px;transform:translateX(-50%);z-index:29;max-width:min(620px,92vw);padding:10px 16px;border-radius:12px;background:#20190fe8;border:1px solid #8a6a3a;color:#f3e6c6;font:15px/1.5 VillageThai,system-ui,sans-serif;box-shadow:0 6px 18px #0007;pointer-events:none;opacity:0;transition:opacity .35s;display:flow-root}.wm-say.on{opacity:1}.wm-say b{color:#ffd98a}.wm-say .t{font-weight:700;color:#ffd98a;margin-right:6px}
  .wm-toast{position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:30;padding:9px 20px;border-radius:999px;background:#14100bee;color:#ffe2a8;font:700 16px VillageThai,system-ui;box-shadow:0 6px 20px #000a;animation:wmToast 1.8s forwards;pointer-events:none}
  @keyframes wmToast{0%{opacity:0;transform:translate(-50%,10px)}15%{opacity:1;transform:translate(-50%,0)}80%{opacity:1}100%{opacity:0}}
  @keyframes wmFade{from{opacity:0}}
  .wm-enc{position:fixed;inset:0;z-index:40;pointer-events:none;overflow:hidden}
  .wm-enc i{position:absolute;left:-10%;width:120%;height:12.5%;background:#07080c;transform:translateX(-110%) skewX(-20deg);animation:wmShard .5s cubic-bezier(.7,0,.3,1) forwards}
  .wm-enc b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(2.2);font:italic 900 64px AgThai,system-ui,sans-serif;color:#fff3b0;letter-spacing:3px;text-shadow:0 0 22px #ff6a2a,0 6px 0 #7a2400;opacity:0;animation:wmEncT .9s .25s forwards}
  @keyframes wmShard{to{transform:translateX(0) skewX(-20deg)}}@keyframes wmEncT{20%{opacity:1;transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(.9)}}
  .wm-area{position:fixed;inset:0;z-index:15;background:#07080c;animation:wmFade .3s}.wm-area .say{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);max-width:min(640px,92vw);padding:10px 16px;background:#20190fe6;border:1px solid #8a6a3a;border-radius:10px;color:#f3e6c6;font:15px/1.5 VillageThai,system-ui,sans-serif;text-align:center;pointer-events:none;opacity:0;transition:opacity .35s}.wm-area .say.on{opacity:1}.wm-area .say b{color:#ffd98a}.wm-area canvas{position:absolute;inset:0;cursor:pointer}
  .wm-walk iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.wm-walk .wait{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#120d0a;color:#ffe2a8;font:700 24px AgThai,VillageThai,system-ui,sans-serif;transition:opacity .25s}.wm-walk .wait.off{opacity:0;pointer-events:none}
  /* v98.1822 · over a 3D place: the name of the place on a leather-edged card in the middle, words on the same paper below */
  .wm-stage header{left:50%!important;right:auto!important;top:14px!important;transform:translateX(-50%);display:grid!important;grid-template-columns:auto auto;justify-content:center;align-items:center;gap:2px 16px!important;max-width:min(760px,78vw);padding:11px 26px 10px!important;border:0!important;border-radius:6px!important;background:url(assets/ui/ivory-plain.webp) center/cover!important;color:#4a2f1a!important;text-align:center;box-shadow:inset 0 0 18px #b98a3c55,0 0 0 3px #7a3b1d,0 0 0 4.5px #d9ae5b,0 0 0 6px #5a2a14,0 9px 18px #000a}
  .wm-stage header b{font-size:21px!important;color:#5a2413!important;text-align:right}.wm-stage header .st{text-align:left;font-size:14px!important;opacity:1!important;color:#7a3b1d;font-weight:700}.wm-stage header small{grid-column:1/-1;grid-row:2;font-size:14.5px;line-height:1.45;opacity:1!important}.wm-stage header button{position:fixed;right:calc(-50vw + 50% + 18px);top:4px;padding:9px 16px!important;border-radius:22px!important;background:#2a1a12e6!important;color:#ffe9b8!important;border:1.5px solid #d9ae5b!important;box-shadow:0 5px 12px #0009;cursor:pointer;white-space:nowrap}
  .wm-stage .say{bottom:34px;border:0;border-radius:6px;padding:14px 26px;background:url(assets/ui/ivory-plain.webp) center/cover;color:#3c2716;font-size:17px;box-shadow:inset 0 0 18px #b98a3c55,0 0 0 3px #7a3b1d,0 0 0 4.5px #d9ae5b,0 0 0 6px #5a2a14,0 9px 18px #000a}.wm-stage .say b{color:#9a3412}
  .wm-area header{position:absolute;left:12px;right:12px;top:10px;display:flex;align-items:center;gap:12px;padding:8px 12px;background:#20190fe6;border:1px solid #8a6a3a;border-radius:10px;color:#f3e6c6;font-family:VillageThai,system-ui,sans-serif}
  .wm-area header b{font-size:17px;color:#ffd98a}.wm-area header small{opacity:.8;flex:1}.wm-area header .st{font-size:13px;opacity:.9}.wm-area header button{background:#4a3e2e;color:#fff;border:0;border-radius:8px;padding:6px 10px}
  #wmBattle{position:fixed;inset:0;z-index:35;border:0;width:100%;height:100%;background:#000;opacity:0;transition:opacity .35s}#wmBattle.on{opacity:1}
  .wm-shake{animation:wmShake .4s}@keyframes wmShake{20%{transform:translate(6px,-3px)}40%{transform:translate(-5px,4px)}60%{transform:translate(4px,2px)}80%{transform:translate(-3px,-2px)}}
  @media (max-width:700px){#wmHud{width:210px;font-size:12px;padding:8px}#wmLog{display:none}.wm-enc b{font-size:40px}}`;
  document.head.append(css);
  const hud = document.createElement('div'); hud.id = 'wmHud'; document.body.append(hud);
  const tipEl = document.createElement('div'); tipEl.id = 'wmTip'; document.body.append(tipEl);
  function hudSync() {
    const d = destOf(), t = tile(S.pos.c, S.pos.r), dang = G.danger(world, t), stars = '★'.repeat(1 + Math.round(dang * 3)) + '☆'.repeat(3 - Math.round(dang * 3));
    const hh = Math.floor(S.hour), mm = S.hour % 1 ? '30' : '00', icon = nightness() > .5 ? '🌙' : '☀';
    hud.innerHTML = `<h1>🗺 Agrenor</h1><div class="sub">${window.WorldState?.season ? WorldState.season(S.day)[2] + ' ' : ''}วันที่ ${S.day} · ${icon} ${String(hh).padStart(2, '0')}:${mm} · ${esc(G.BIOME[t.biome].name)}${t.poi ? ' · ' + esc(t.poi.name) : ''}</div>
      <div class="row"><span>HP</span><span>${S.hp}/${S.maxHp}</span></div><div class="bar"><i style="width:${S.hp / S.maxHp * 100}%;background:#6fd18a"></i></div>
      <div class="row" style="flex-wrap:wrap;gap:4px">${S.party.map(p => `<span title="${esc(p.name)}" style="font-size:12px;background:#0004;border-radius:5px;padding:1px 5px;${p.hp < p.max * .3 ? 'color:#ff9a7a' : ''}">${esc(p.name)} ${p.hp}/${p.max}</span>`).join('')}</div>
      
      <div class="row"><span>🍞 เสบียง ${S.food}</span><span>💰 ${S.gold}</span><span>🧪 ${S.potions}</span></div>${(() => { const bs = window.Bounties?.active(S) || []; if (!bs.length) return ''; const won = bs.filter(b => b.state === 'slain').length, open = bs.length - won; const near = bs.filter(b => b.state === 'open' && b.c != null).map(b => ({ b, d: G.dist(S.pos, b) })).sort((a, b) => a.d - b.d)[0];   /* v97.84 · which way to the nearest one */
        const dir = near ? (() => { const dx = near.b.c - S.pos.c, dy = near.b.r - S.pos.r; if (!dx && !dy) return 'ตรงนี้'; const a = Math.atan2(dy, dx), k = Math.round(a / (Math.PI / 4)) & 7; return ['ตะวันออก', 'ตะวันออกเฉียงใต้', 'ใต้', 'ตะวันตกเฉียงใต้', 'ตะวันตก', 'ตะวันตกเฉียงเหนือ', 'เหนือ', 'ตะวันออกเฉียงเหนือ'][k] })() : '';
        return `<div class="row" style="color:#ffb0a0"><span>☠ ค่าหัว${open ? ' ' + open + ' ใบ' : ''}</span><span>${won ? '✔ รอรับรางวัล ' + won : 'เหลือ ' + Math.max(0, Math.min(...bs.filter(b => b.state === 'open').map(b => b.until)) - S.day) + ' วัน'}</span></div>${near && !won ? `<div style="color:#ffb0a0;font-size:11.5px">ใกล้สุด ${esc(near.b.name)} · ทาง${dir} ${world.real ? kmOf(near.d) + ' กม.' : near.d + ' ช่อง'}</div>` : ''}` })()}
      <div class="row"><span>ความลึกของหมอก</span><span style="color:#ff9a7a">${stars}</span></div>
      <div class="row"><span>จุดหมาย</span><span style="color:#ffe2a8">${d ? esc(d.name) + (S.done[d.id] ? ' ✔' : ' · ' + (world.real ? kmOf(G.dist(S.pos, d)) + ' กม.' : G.dist(S.pos, d) + ' ช่อง')) : '—'}</span></div>
      <div class="btns">${atHome() ? `<button id="wmQuest">📜 เรื่องที่ได้ยินมา</button><button id="wmVillage" class="ghost">🏠 เข้าหมู่บ้าน</button>` : `<button id="wmCamp">⛺ พักแรม</button><button id="wmFlare" class="ghost" ${flareN() ? '' : 'disabled'} title="${flareN() ? 'ยิงพลุเรียกเกวียนพากลับหมู่บ้านทันที (ใช้แล้วหมดไป)' : 'ไม่มีปุ่มกลับบ้านแล้ว — เดินกลับเอง หรือซื้อ พลุเรียกเกวียน ที่ร้านค้า/พ่อค้าเร่'}">🎆 พลุเรียกเกวียน${flareN() ? ' ×' + flareN() : ''}</button>`}${landHere() ? `<button id="wmLand" class="ghost">🏡 ที่ดิน${Estates.at(S, landHere()).length ? ' (' + Estates.at(S, landHere()).length + ')' : ''}</button>` : ''}<button id="wmPotion" class="ghost" ${S.potions && S.hp < S.maxHp ? '' : 'disabled'}>🧪 ดื่มยา</button>${eventCards().length ? `<button id="wmCards" class="ghost">🎴 การ์ดเหตุการณ์ (${eventCards().reduce((a, x) => a + x.n, 0)})</button>` : ''}</div>
      <div id="wmLog">${S.log.slice(0, 8).map(x => '<div>' + esc(x) + '</div>').join('')}</div>
      <div style="margin-top:6px;font-size:12px;color:#9a8a6a">คลิกที่ไหนก็ได้เพื่อเดิน · ในหมอกจะเดินไปให้ใกล้ที่สุดเท่าที่รู้ทาง · ลากเพื่อเลื่อนกล้อง · หมุนล้อเพื่อซูม <a href="?new=1" style="${(() => { try { return /[?&]edit=1/.test(location.search) || localStorage.getItem('projectA.dev') === '1' } catch (e) { return false } })() ? '' : 'display:none;'}color:#c9a86a">โลกใหม่</a> · <a href="#" id="wmScale" title="ทดลอง: ช่องหกเหลี่ยมเล็กลงครึ่งหนึ่ง (ช่องมากขึ้น 4 เท่า) ตำแหน่งที่เคยไปจะถูกแปลงให้" style="${(() => { try { return /[?&]edit=1/.test(location.search) || localStorage.getItem('projectA.dev') === '1' } catch (e) { return false } })() ? '' : 'display:none;'}color:#c9a86a">${SCx === 2 ? 'กลับกริดปกติ' : 'กริดละเอียด 2× (ทดลอง)'}</a></div>`;
    const on = (id, fn) => { const b = hud.querySelector('#' + id); if (b) b.onclick = fn };
    { const l = hud.querySelector('#wmScale'); if (l) l.onclick = e => { e.preventDefault(); try { localStorage.setItem('projectA.worldScale', SCx === 2 ? '1' : '2') } catch (x) { } const u = new URL(location.href); u.searchParams.delete('world'); location.href = u.toString() } }   /* v98.612 · experimental world-scale switch */
    on('wmCards', useEventCard); on('wmQuest', questBoard); on('wmVillage', () => { save(); syncClock(); leave('village-town.html') }); on('wmCamp', () => camp(false)); on('wmFlare', useFlare); on('wmLand', () => landPanel(landHere(), atHome() ? 'หมู่บ้านเฟิร์นเวล' : 'ที่ดินกลางป่า'));
    on('wmPotion', () => { if (!S.potions) return; S.potions--; const b = S.hp; S.hp = Math.min(S.maxHp, S.hp + 25); log('ดื่มยาฟื้นฟู +' + (S.hp - b) + ' HP'); save(); hudSync() });
    hud.querySelectorAll('button').forEach(b => b.disabled = b.disabled || busy);
  }
  const atHome = () => S.pos.c === world.home.c && S.pos.r === world.home.r;
  /* v97.49 · T4: land you can hold here — Fernvale (rented), or open passable land with no place on it (claimed free) */
  const landHere = () => { if (!window.Estates) return null; if (atHome()) return 'town:fernvale'; const t = tile(S.pos.c, S.pos.r); if (t.poi || !G.BIOME[t.biome]?.pass) return null; return 'tile:' + S.pos.c + ',' + S.pos.r };
  /* v97.82 · into the farm sub-map, and back here afterwards */
  function enterFarm(r) { if (typeof r !== 'string' || !r.startsWith('enter:')) return false; const p = Estates.list(S).find(x => x.id === r.slice(6)); if (!p) return false; save(); leave('place-interior.html?place=farm&farm=' + encodeURIComponent(p.id) + '&name=' + encodeURIComponent('ไร่ · ' + p.name) + '&back=world-map.html'); return true }
  async function landPanel(where, label) {
    if (!where || busy) return; busy = true; hudSync();
    try { for (const m of Estates.tickAll(S)) log(m); const r = await Estates.panel(S, where, label, () => { save(); hudSync() });
      if (enterFarm(r)) return;
      if (r === 'sleep') { const to = S.hour < 8 ? 8 - S.hour : 32 - S.hour; passTime(to); S.hp = S.maxHp; S.fatigue = 0; healParty(1); log('🛏 นอนพักที่บ้านของตัวเอง ตื่นเช้าวันใหม่'); toast('🛏 พักเต็มอิ่ม · HP เต็ม') } }
    finally { busy = false; save(); hudSync() }
  }
  /* T5: raiders at your own plot out in the wild when you arrive — fight to hold it (a defend battle). v98.1438 · MA4: this window STAYS — it is a real choice (defend / let them take the goods), the 48.16 rule keeps those */
  async function plotRaid() {
    if (!window.Estates) return false; const where = 'tile:' + S.pos.c + ',' + S.pos.r, p = Estates.at(S, where).find(x => x.kind); if (!p || !Estates.raidNow(S, p)) return false;
    const here = tile(S.pos.c, S.pos.r), v = await modal(`<h2>⚠ ที่ดินของคุณถูกบุก!</h2><p>${esc(Estates.KINDS[p.kind].name)}ที่นี่มีผู้บุกรุกอยู่ ถ้าไม่สู้ จะเสียของที่เก็บไว้และอาคารเสียหาย</p>`, [{ label: '⚔ ป้องกันที่ดิน', value: 'fight' }, { label: 'ปล่อยไป', value: null, ghost: true }]);
    if (v !== 'fight') { p.gold = 0; p.food = 0; p.hp = Math.max(0, p.hp - 35); if (!p.hp) { p.kind = null; p.hp = 100; log('💥 อาคารบนที่ดินพังเสียหาย') } else log('⚠ ผู้บุกรุกขนของไป · สภาพ ' + p.hp + '%'); save(); hudSync(); return true }
    const r = await battle(pickFoe(here), G.danger(world, here), { camp: true, ambush: true });
    if (r === 'win') { window.Factions?.add('village', 1, 'ป้องกันที่ดินของตัวเอง'); log('🛡 ไล่ผู้บุกรุกออกจากที่ดินได้') } else { p.gold = 0; p.food = 0; p.hp = Math.max(0, p.hp - 35); if (!p.hp) { p.kind = null; p.hp = 100 } }
    save(); hudSync(); return true;
  }
  function tip(e, h) {
    if (!h || modalOpen || drag?.moved) { tipEl.style.display = 'none'; return }
    const k = K(h.c, h.r), t = tile(h.c, h.r), known = isKnown(k), adj = G.dist(S.pos, h) === 1;
    let txt = known || adj ? G.BIOME[t.biome].name + (t.road ? (t.road === 'main' ? ' · ถนนหลัก' : ' · ถนนรอง') : '') + (t.river ? ' · แม่น้ำ' : '') : 'หมอกดำ — ไม่รู้ว่ามีอะไร';
    { const pl = (known || adj) && placeList.find(o => o.c === t.c && o.r === t.r); if (pl) txt = (pl.kind === 'fort' ? '🏰 ' : pl.kind === 'capital' ? '🏛 ' : '⚓ ') + placeName(pl) + ' · ' + (pl.kind === 'fort' ? pl.label : pl.kind === 'capital' ? 'เมืองหลวง' : 'เมืองท่า') + 'ของ' + (REALM_TH[pl.realm] || pl.realm) + ' · ' + txt }   /* v98.1307 · §M14 */
    const sc = G.stepCost(t); if ((known || adj) && sc < Infinity) txt += ' · ' + sc + ' ชม.'; else if (known && sc === Infinity) txt += ' · ผ่านไม่ได้';
    if (known && t.enc && !S.cleared[k] && t.enc.type !== 'trap' && t.enc.type !== 'battle' && !(t.enc.hidden && !visible.has(k))) txt += ' · ' + ({ battle: '⚔ ศัตรู', chest: '🎁 หีบ', camp: '⛺ จุดพัก', shrine: '✦ ศาลเจ้า', merchant: '💰 พ่อค้า', oldmap: '📜 แผนที่เก่า' }[t.enc.type] || '');
    if (known && t.enc?.landmark && !S.cleared[k]) txt = t.enc.name + ' · ' + txt;
    if (known && (t.poi?.id === 'home' || t.poi?.town)) txt = '🏘 ' + t.poi.name + ' · คลิกเพื่อเข้าเมือง · ' + txt;   /* v98.1718 */
    const d = destOf(); if (d && d.c === h.c && d.r === h.r) txt = '★ ' + d.name + ' — ' + txt;
    tipEl.textContent = txt; tipEl.style.display = 'block'; tipEl.style.left = (e.clientX + 14) + 'px'; tipEl.style.top = (e.clientY + 14) + 'px';
  }
  /* v98.1390 · TODO §48.16b: what happened on the road is told in a caption above the bottom bar — the walk goes on, nothing to click away (decisions keep their window) */
  let sayEl = null, sayT = 0;
  const MK_GOLD = { fill: [1, .83, .35], edge: [.35, .23, .03], glow: [1, .82, .35] }, MK_GUILD = { fill: [.62, .86, 1], edge: [.07, .23, .35], glow: [.55, .82, 1] };   /* v98.1396 · ◆ colours for js/marker-gl.js */
  function say(title, html, ms = 4200, who = null) { if (!sayEl) { sayEl = document.createElement('div'); sayEl.className = 'wm-say'; document.body.append(sayEl) } sayEl.innerHTML = (who ? faceBox(who, 46, 52) : '') + '<span class="t">' + esc(title) + '</span>' + html; sayEl.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => sayEl.classList.remove('on'), ms) }
  function toast(t) { if (window.Toast) return window.Toast.show(t, { ms: 1900 }); const d = document.createElement('div'); d.className = 'wm-toast'; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 1900) }
  let modalEl = null, modalResolve = null;
  let dialogueContext = null;
  async function atDialogue(context, run) { const previous = dialogueContext; dialogueContext = context; try { return await run() } finally { dialogueContext = previous } }
  function roadsideModal(id,html,buttons) {
    const shot = { key:'road-'+id, src:'assets/scenes/roads/'+id+'.webp' };
    return modal(html,buttons,shot);
  }
  function modal(html, buttons = [{ label: 'ตกลง', value: true }], roadsideShot) {
    closeModal(); modalOpen = true; tipEl.style.display = 'none';
    const bg = document.createElement('div'); bg.className = 'wm-modal-bg';
    const here = tile(S.pos.c, S.pos.r), shot = roadsideShot || window.DialogueBackdrops?.resolve(dialogueContext || { town: here?.poi?.id, biome: here?.biome });
    if (shot) { bg.dataset.dialogueLocation = shot.key; bg.style.background = `linear-gradient(#08101838,#08101880),url("${shot.src}") center/cover no-repeat`; }
    bg.innerHTML = `<div class="wm-modal">${html}<div class="acts">${buttons.map((b, i) => `<button data-i="${i}" class="${b.ghost ? 'ghost' : ''}" ${b.disabled ? 'disabled' : ''}>${esc(b.label)}</button>`).join('')}</div></div>`;
    document.body.append(bg); modalEl = bg;
    return new Promise(res => { modalResolve = res; const done = v => { modalResolve = null; closeModal(); res(v) }; bg.querySelectorAll('.acts button').forEach(b => b.onclick = () => done(buttons[+b.dataset.i].value)); bg.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => done(b.dataset.pick)) });
  }
  function closeModal() { if (modalEl) { modalEl.remove(); modalEl = null; modalOpen = false; const r = modalResolve; modalResolve = null; r?.(null) } }

  /* ---------- v94.02 · drops: goods for the market (bag) and materials for the forge, by monster and land ---------- */
  const DROPS = { blightWolf: ['wolfFang', 'boneCharm'], blightBat: ['batWing'], blightApe: ['rockBit'], blightBeetle: ['boneCharm'], hunger: ['crystalShard', 'boneCharm'], murk: ['boneCharm', 'crystalShard'], bat: ['batWing'], gull: ['driftwood'], wolf: ['wolfFang'], shadowWolf: ['wolfFang', 'boneCharm'], bandit: ['oldCoin', 'herb'], fakeCaptain: ['oldCoin', 'herb'], slime: ['swampHerb', 'crystalShard'], kobold: ['crystalShard'], golem: ['crystalShard', 'glowCrystal'], sporeCap: ['sporeCap'], webSpinner: ['spiderSilk'], forestBear: ['bearPelt'], charger: ['boarTusk'], iceStag: ['antlerIce'], swampCroc: ['crocHide'], thornHog: ['quill'], leech: ['leechSkin'], sandCrab: ['crabClaw'], sandCentipede: ['centipedeShell'], gladeStag: ['gladeCore'], bogMother: ['bogCore'], rockApe: ['rockBit'], stoneScorpion: ['scorpionTail'], wisp: ['wispAsh'], snowOwl: ['owlFeather'], frostWolf: ['frostFang', 'frostFur'], snowKobold: ['koboldLamp', 'crystalShard'], yeti: ['yetiHorn', 'iceCore'] };   /* v98.1438 · MA5: snow foes' own drops (yeti also gives iceCore — the frostPlate armour needs it and nothing dropped it) */
  const LAND = { forest: ['herb', 'wood'], grass: ['herb'], hills: ['iron', 'coal'], swamp: ['swampHerb'], snow: ['frostFur'], sand: ['pearl', 'driftwood'] };
  const MATS = ['iron', 'coal', 'wood', 'food'];
  function dropLoot(foe, biome, dang, boss, evolved) {
    const g = WS.game(), v = g.village, bag = v.bag ||= {}, got = {}, add = k => { got[k] = (got[k] || 0) + 1; if (MATS.includes(k)) v.materials[k] = (v.materials[k] || 0) + 1; else bag[k] = (bag[k] || 0) + 1 };
    const pool = [...(DROPS[foe] || []), ...(LAND[biome] || [])], n = (boss ? 3 : 1) + (Math.random() < .35 + dang * .3 ? 1 : 0);
    for (let i = 0; i < n && pool.length; i++) add(pool[Math.floor(Math.random() * pool.length)]);
    /* v98.66 · evolved monsters that fell: a guaranteed chaos item by tier + lineage, and their ordinary drops at half the chance (js/chaos.js) */
    const ek = (evolved || []).filter(e => e.dead);
    if (ek.length && window.Chaos) { const d = Chaos.dropFor(ek); for (const [id, n] of Object.entries(d.items)) for (let i = 0; i < n; i++) add(id); for (const kind of d.half) for (const k of Chaos.halfRolls(DROPS[kind])) add(k); const unl = Chaos.note(g, d.items); for (const id of unl) log('✷ ความโกลาหลตอบรับ · ได้การ์ดธาตุ Grat: ' + (window.TacticsDecks?.COMBAT?.[id]?.name || id)) }
    /* v98.478 · ชิ้นส่วนหายาก (ชื่อม่วง ❖) ของมอนชนิดนั้น: โอกาสน้อย เพิ่มตามความอันตราย · ล้มบอสได้เพิ่ม */
    { const my = window.ADVENTURE_DATA?.MAYA_OF?.[foe]; if (my && Math.random() < .07 + dang * .08 + (boss ? .25 : 0) + (evolved || []).some(e => e.dead) * .1) add(my) }
    if (boss && foe === 'hunger' && window.ADVENTURE_DATA?.MAYA_OF?.hunger) add(window.ADVENTURE_DATA.MAYA_OF.hunger);   /* v98.489 · the boss of the mine always leaves its rare part */
    if (boss) add('relic'); WS.commit();
    const G = window.ADVENTURE_DATA?.GOODS || {}, MN = { iron: 'เหล็ก', coal: 'ถ่าน', wood: 'ไม้', food: 'เสบียง' };
    return Object.entries(got).map(([k, c]) => (G[k]?.name || MN[k] || k) + ' ×' + c).join(' · ');
  }

  /* ---------- v94 · settlements: inn, shop, rumours and the travellers who are away from Fernvale today ---------- */
  const TOWN_TEXT = new Proxy({
    brookmere: 'หมู่บ้านเกษตรเล็ก ๆ ริมลำธาร ทุ่งดอกไม้ล้อมรอบ ผู้คนรู้จักเฟิร์นเวลดี และมีคนรับจ้างเกี่ยวข้าวให้หมู่บ้านใกล้เคียงเป็นฤดู',
    haven: 'เมืองท่าเสียงดัง กลิ่นปลาเค็มและเกลือทะเล เรือสินค้าจอดเรียงเต็มท่า รอกยกของและเครื่องหมายคลังสินค้าติดทุกโกดัง',
    northgate: 'ด่านหินบนช่องเขา ทหารเฝ้าทางขึ้นเหนือ นักเดินทาง พ่อค้า และผู้แสวงบุญแวะพักก่อนข้ามเขา'
  }, { get: (o, k) => o[k] || window.Settlements?.SETTLEMENTS?.[k]?.text || '' });   /* v97.72 · the new towns describe themselves in js/settlements.js */
  /* v97.84 · the village exit-gate pictures we already have, on the towns they suit */
  const TOWN_PIC = { deepcairn: 'mine', haven: 'coast', thornwatch: 'forest', northgate: 'frost' };
  function townsfolk(id) {
    const L = window.VillageLife; if (!L) return [];
    const day = S.day, hour = S.hour, finnTown = ['brookmere', 'haven', 'northgate'][day % 3];
    return Object.values(L.P).filter(p => (p.from === id || (p.from === 'wander' && finnTown === id)) && !L.inParty(S, p.id) && !L.present(p, day, hour));
  }
  /* ---------- v98.486 · ทางแยก ⑂ / อีเวนต์คาบเกี่ยว: สถานการณ์ในเมือง + ทางเลือกที่มีราคา (js/crossroads.js · docs/PROPOSAL-CROSSROADS-TH.md) ---------- */
  const faceBox = (who, w = 84, h = 96, mood = 'neutral') => { const f = who && window.StoryCast?.face(who, mood); return f ? `<span style="float:left;width:${w}px;height:${h}px;margin:0 12px 6px 0;background:url('${f.src}') ${f.pos}/${f.size} no-repeat #1a2b26;border:2px solid #d8b46a;border-radius:6px"></span>` : '' };
  /* v98.1697 · who tells a crossroad: a named person of the town has a face of their own (js/local-faces.js) */
  function crWho(e, town) { if (e.who) return e.who; const id = window.LocalFaces?.idOf(town, e.cast) || null, CS = id && topCutscene(); if (CS) CS.speakers[id] ||= { name: e.cast, color: '#d8c08a' }; return id }
  /* v98.487 · ฉากจบ (js/endings.js · N5): ลงชั้นล่างที่ดีปแคร์นเมื่อถึงหมุดไคลแมกซ์ — ตัดสินใจ 2 ครั้ง อ่านแนวโน้มจากทางแยกที่ผ่านมา */
  /* v98.1270 · TODO §48.1: the story beats of the mid/late game play in the SAME cutscene player as the prologue (typed text · faces · voices · backdrop · log/auto/skip)
     when the game page hosts it (window.top.Cutscene); a stand-alone world map falls back to the old modal pages. Choices stay modals. */
  const WHO_CS = { mage: 'serrien', third: 'corvin', hero: 'B', sib: 'S' };
  function storyScene(title, pages, ctx) {
    const shot = window.DialogueBackdrops?.resolve(ctx || {}), lines = pages.map((p, i) => { const w = p.who ? (WHO_CS[p.who] || p.who) : null; const emo = p.face || p.mood || p.emo; const fx = {}; for (const k of ['shake', 'flash', 'burst', 'tint', 'fx', 'wait', 'pose']) if (p[k] != null) fx[k] = p[k]; return { who: w, text: p.text, ...(emo ? { face: emo } : {}), ...fx } });   /* v98.1276 · per-page effects pass through (48.1) */
    return { bg: shot ? shot.src : null, card: title ? { kicker: '', title: String(title).replace(/^[^ก-๛A-Za-z]+/, '') } : null, lines };
  }
  window.__wmStoryScene = storyScene;
  const topCutscene = () => { try { const t = window.top; return t && t !== window && t.Cutscene && t.Cutscene.play ? t.Cutscene : null } catch (e) { return null } };
  async function pageSeq(title, pages) {
    const CS = topCutscene();
    if (CS && pages && pages.length) {
      try { CS.speakers.mip ||= { name: 'Mip', color: '#8fb6d8' }; const here = tile(S.pos.c, S.pos.r); await CS.play(storyScene(title, pages, dialogueContext || { town: here?.poi?.id, biome: here?.biome })); return } catch (e) { /* fall through to the modal pages */ }
    }
    return pageSeq0(title, pages);
  }
  /* v98.1646 · ผู้สร้างสั่ง 25 ธ.ค. 2026: a story choice is never a web-like window — it is answered inside the talk scene with portraits (Cutscene line `ask`).
     o = {lines:[told first], who, text:(the question), options:[{label,desc,hint,why,disabled,value,marks,quiet}], card, ctx} → the value, or null when put off · without the game page around it: the old window */
  async function askScene(title, o) {
    const CS = topCutscene();
    if (CS) {
      try {
        CS.speakers.mip ||= { name: 'Mip', color: '#8fb6d8' }; for (const [k, p] of Object.entries(window.VillageLife?.P || {})) if (p?.name) CS.speakers[k] ||= { name: p.name, color: '#3d6b6b' };
        const here = tile(S.pos.c, S.pos.r), sc = storyScene(title, o.lines || [], o.ctx || dialogueContext || { town: here?.poi?.id, biome: here?.biome }); if (o.card !== undefined) sc.card = o.card; if (o.bg) sc.bg = o.bg;
        sc.lines.push({ who: o.who ? WHO_CS[o.who] || o.who : null, text: o.text || 'จะทำอย่างไร', ...(o.mood ? { face: o.mood } : {}), ...(o.pose ? { pose: o.pose } : {}), ask: { options: o.options.map(x => ({ label: x.label, hint: [x.desc, x.hint].filter(Boolean).join(' · '), why: x.why || '', disabled: !!x.disabled, value: x.value, quiet: !!(x.quiet || x.ghost), marks: x.marks || [] })) } });
        const v = await CS.play(sc); return v === undefined ? null : v;
      } catch (e) { console.warn('[world] ask scene', e) }
    }
    return modal(`<h2>${esc(title)}</h2>${faceBox(/^[BS]$/.test(o.who || '') ? null : o.who)}${(o.lines || []).map(l => `<p>${esc(l.text)}</p>`).join('')}<p>${esc(o.text || '')}</p><div style="clear:both"></div>${o.options.filter(x => x.desc).map(x => `<p><b>${esc(x.label)}</b><br><small>${esc(x.desc)}</small></p>`).join('')}`,
      o.options.map(x => ({ label: x.label + (x.hint ? ' · ' + x.hint : '') + (x.why ? ' (' + x.why + ')' : '') + (x.marks?.length ? ' ' + x.marks.map(m => m.name + m.mark).join(' ') : ''), value: x.value, disabled: x.disabled, ghost: x.quiet || x.ghost })), o.bg ? {key: o.bg, src:o.bg} : undefined);
  }
  async function pageSeq0(title, pages) { for (const p of pages) { const v = await modal(`<h2>${title}</h2>${faceBox(p.who, 84, 96, p.pose || p.mood || window.StoryCast?.mood?.(p.text))}<p>${esc(p.text)}</p><div style="clear:both"></div>`, [{ label: 'ต่อไป', value: true }]); if (v == null) break } }
  /* v98.1242 · จุดตัดสินใจเรื่องปลอกคอช่วงกลางเกม (หมุด release · js/endings.js) — ปลดได้ครั้งเดียว · "ยังก่อน" ไม่มีโทษ */
  async function collarScene() {
    return atDialogue({}, async () => {
    const g = WS.game(), E = window.Endings, M = window.MainStory; if (!E || !E.collarDecisionReady(g)) return;
    if (!M.flag(g, 'serrienNamed')) { await pageSeq('⛓ เสียงในปลอกคอ', E.collarRevealPages(g)); M.set(g, 'serrienNamed', true); WS.commit(); save() }
    const ro = E.collarOptions(g);
    const rel = await askScene('⑂ ปลอกคอของเซอร์เรียน', { who: 'mage', text: 'เซอร์เรียนรอคำตอบ ไม่ได้เร่ง', card: null, options: ro.map(o => ({ label: o.label, desc: o.desc, why: o.ok ? '' : o.why, value: o.id, disabled: !o.ok })) });
    if (rel == null || rel === 'wait') { M.set(g, 'collarOffered', true); WS.commit(); save(); if (rel === 'wait') log('⛓ ยังไม่ปลดปลอกคอ — กลับมาคุยได้เสมอ'); hudSync(); return }
    if (!E.releaseCollar(g, rel)) return;
    WS.commit(); save(); await pageSeq('⛓ ปลอกคอ', E.earlyReleasePages(g, rel));
    log('⛓ ปลดปลอกคอแล้ว — Mip หนีไปทางดีปแคร์น'); hudSync();
    });
  }
  async function finaleScene() {
    return atDialogue({ town: 'deepcairn', location: 'deep-mine' }, async () => {
    const g = WS.game(), E = window.Endings, M = window.MainStory; if (!E || !E.ready(g)) return;
    /* ขั้น 1 · ปากเหมือง + ปลอกคอเซอร์เรียน (ทำครั้งเดียว · จำไว้ถ้าถอยออกมา) */
    let rel = M.flag(g, 'finaleRelease');
    /* v98.1242 · ผู้เล่นที่เคยถูกถามเรื่องปลอกคอช่วงกลางเกมแล้วเลือก "ยังก่อน": ที่นี่ไม่มีตัวเลือกอีก — เตือนก่อน แล้วปลอกคอแตกเอง ('wait') · เซฟที่ไม่เคยถูกถาม (เก่า/ข้าม) ยังเลือกได้ตามเดิม */
    if (!rel && M.flag(g, 'collarOffered')) {
      await pageSeq('⚑ ปากเหมืองชั้นล่าง', E.openingPages(g));
      const W = E.mineWarning(g), ok = await modal(`<h2>${esc(W.title)}</h2>${faceBox('mage')}<p>${esc(W.text)}</p><div style="clear:both"></div>`, [{ label: 'ลงไป', value: 'go' }, { label: 'ถอยออกมาก่อน', value: null }]);
      if (ok !== 'go') { toast('ถอยออกมา — ยังคุยกับเสียงในปลอกคอได้ที่ปุ่ม ⛓ ในเมือง'); hudSync(); return }
      E.releaseCollar(g, 'wait'); rel = 'wait'; WS.commit(); save(); await pageSeq('⚑ ปลอกคอ', E.releasePages(g, rel));
    }
    if (!rel) {
      await pageSeq('⚑ ปากเหมืองชั้นล่าง', E.openingPages(g));
      const ro = E.releaseOptions(g);
      rel = await askScene('⑂ ปลอกคอของเซอร์เรียน', { who: 'mage', text: 'ถึงเวลาตัดสินว่าจะทำอย่างไรกับปลอกคอที่กดเงาไว้ใน Mip', card: null, options: [...ro.map(o => ({ label: o.label, desc: o.desc, why: o.ok ? '' : o.why, value: o.id, disabled: !o.ok })), { label: 'ถอยออกมาก่อน', value: null, quiet: true }] });
      if (rel == null) return;
      E.releaseCollar(g, rel); await pageSeq('⚑ ปลอกคอ', E.releasePages(g, rel)); WS.commit(); save();
    }
    /* ขั้น 2 · ดันเจี้ยนเหมืองชั้นล่าง + บอสก้อนหิว (ถอยออกมาแล้วกลับลงใหม่ได้) */
    if (!M.flag(g, 'finaleWon')) {
      await pageSeq('⚑ ลงชั้นล่าง', E.DUNGEON.intro);
      { const G1 = window.StoryWalks?.gift(g); if (G1) { S.food += G1.food; S.potions += G1.potions; await pageSeq('⚑ หัวบันได', G1.pages); toast('🎁 เสบียง +' + G1.food + ' · ยา +' + G1.potions); WS.commit(); save() } }   /* v98.1682 · from the people you sheltered */
      const D = E.DUNGEON;   /* v98.1390 · §48.16a: no "go down / not yet" window after the intro — ↩ in the area climbs back out (progress in the deep level is not kept; the collar choice is) */
      toast('⛏ ' + D.title + ' · ↩ ออกจากพื้นที่ = ถอยกลับขึ้นมาได้');
      const dctx = { scene: pageSeq, ask: (t, o) => askScene(t, { card: null, ...o }), battle: (f, d, o) => battle(f, d, o), passTime, toast, log, area: o => areaExplore({ ...o, ctx: dctx }) };   /* v98.1669 · the missing miners (js/deep-mine.js) */
      const r = await window.DeepMine.run(g, D, dctx, world.seed ^ 0x7a1e); WS.commit(); save();
      if (r !== 'win') { toast(r === 'left' ? 'ถอยออกจากเหมือง — กลับลงใหม่ได้ที่ปุ่ม ⚑' : 'ยังไม่ชนะก้อนหิว — พักแล้วกลับมาใหม่ได้'); hudSync(); return }
      M.set(g, 'finaleWon', true); WS.commit(); save(); log('☠ ก้อนหิวล้มลง (ยังไม่ตาย) — รอคำตัดสิน');
      await atDialogue({ location: 'deep-mine-inner' }, () => pageSeq('⚑ ก้อนหิว', E.clashPages ? E.clashPages(g) : E.CLASH));
    }
    /* ขั้น 3 · คำตัดสินสุดท้าย (อ่านแนวโน้ม) */
    /* v98.1679 · no list of endings: the four sides wait round the mouth of the mine and you walk to the one you stand with (js/endings.js standWith) */
    const sctx = { scene: pageSeq, ask: (t, o) => askScene(t, { card: null, ...o }), area: o => areaExplore({ ...o, ctx: sctx }) }, side = await E.standWith(g, sctx);
    if (side == null) return;
    if (E.mipFate(g, side, rel) === 'purified') await window.MipName?.call(g, sctx);   /* v98.1685 · its name before, said by the player */
    const res = E.run(g, S, { release: rel, side }); if (!res) return; WS.commit(); save();
    await pageSeq('⚑ ' + res.name, res.pages);
    toast('🏁 ตอนจบ: ' + res.name); log('🏁 ตอนจบ: ' + res.name + ' (' + res.tone + ')');
    await modal(`<h2>🏁 ${esc(res.name)}</h2><p><small>โทน: ${esc(res.tone)} · Mip ${res.fate === 'purified' ? 'ถูกชำระและกลับป่า (ได้ผลึกสะท้อน)' : 'ถูกผนึกให้หลับ'}</small></p><p>เรื่องหลักจบลงตรงนี้ — โลกยังอยู่ เล่นต่อได้ ไม่มีอะไรทับเซฟของคุณ · ดูทางที่เดินมาในสมุดบันทึก/ฉายา</p>`);
    hudSync();
    });
  }
  /* v98.514 · มังกรดำจ้าววิญญาณ (Byrexael-Cean · docs/DRAGON-BYREXAEL-TH.md): บอสเสริมที่ปากปล่องภูเขาไฟใต้ — ฉากตายตัว \`dragonLair\` · ชนะแล้วเลือก ปลิดชีพ / ผนึกให้หลับ / ช่วยระบายตะกอน (สองทางหลังต้องมีความรู้จากเส้นเรื่อง) */
  async function dragonScene() {
    return atDialogue({ location: 'volcanic-crater' }, async () => {
    const g = WS.game(), M = window.MainStory; if (!M || M.flag(g, 'dragonFate')) return;
    const rep = (f, n, why) => window.Factions?.add(f, n, why);
    const ally = !!M.flag(g, 'dragonAlly');
    if (!M.flag(g, 'dragonSeen')) { await pageSeq('⚑ ปากปล่องใต้', [{ who: null, text: 'ทางขึ้นปากปล่องเต็มไปด้วยเถ้าดำที่ยังอุ่น ทุกก้าวได้ยินเสียงหินแตกเบา ๆ ใต้ฝ่าเท้า — เหมือนกำลังเดินอยู่บนหลังของบางอย่างที่ยังไม่ตื่นเต็มที่' }].concat(ally ? [{ who: 'mierris', text: 'เมียร์ริสหยุดห่างจากขอบปล่องสิบก้าว "ข้าจะยืนตรงนี้ ถ้าเจ้าเห็นมันตั้งใจจะหยุด ข้าจะตะโกนบอก — อย่าลืมว่าเราไม่ได้มาฆ่าเพราะเกลียด"' }] : [])); M.set(g, 'dragonSeen', true); WS.commit(); save() }
    const go = await modal(`<h2>🔥 ปากปล่องใต้ · มังกรดำจ้าววิญญาณ</h2><p>มันเก่ากว่าอาณาจักรทุกแห่ง ไม่ได้โกรธเจ้า แต่ตะกอนที่ล้นปล่องกำลังกดมันอยู่ — ตัดแก่นตะกอนทั้งสามจุดก่อน แล้วค่อยล้มมัน · HP ตอนนี้ ${S.hp}/${S.maxHp} · ฉากนี้เป็นบอสเสริม (ควรเลเวล 12 ขึ้นไป) ถอยแล้วกลับมาใหม่ได้</p>`, [{ label: '⚔ ลงไปที่ก้นปล่อง', value: 'go' }, { label: 'ถอยก่อน', value: null, ghost: true }]);
    if (go !== 'go') return;
    const out = await battle('byrexael', .95, { scene: 'dragonLair', boss: true, obj: '' });
    if (out !== 'win') { toast(out === 'flee' ? 'ถอยจากปากปล่อง — กลับมาใหม่ได้ที่ปุ่ม 🔥' : 'ยังไม่ชนะมังกร — พักแล้วกลับมาใหม่ได้'); hudSync(); return }
    log('🔥 มังกรดำจ้าววิญญาณล้มลง (ยังหายใจ) — รอคำตัดสิน');
    await pageSeq('⚑ มังกรดำจ้าววิญญาณ', [{ who: null, text: 'มังกรทรุดลงบนที่สูงโดยไม่ครางสักเสียง รอยแตกเรืองส้มบนหลังเริ่มหรี่ลงช้า ๆ ตาที่เคยเป็นสีไฟมองคุณเหมือนเพิ่งจำใครบางคนได้ — มันไม่ได้ลุกขึ้นอีก แต่มันก็ยังไม่ตาย' }]);
    const know = Math.max(+M.flag(g, 'ruinStudy') || 0, 0), sig = +M.flag(g, 'faithSignal') || 0, plan = M.flag(g, 'dragonPlan');
    const canSeal = know >= 2 || plan === 'old', canEase = sig >= 1 || !!M.flag(g, 'dragonSediment') || ally;
    const fate = await askScene('⑂ มังกรที่หมดแรง', { text: 'คนสมัยก่อนไม่รบกับสัตว์ระดับนี้จนตาย พวกเขาเลือกวิธีที่ไม่ทิ้งตะกอนไว้ไม่มีใครดูแล คุณเลือกอะไร', options: [
      { label: '⚔ ปลิดชีพมัน (ได้เกล็ดและทรัพย์ แต่ตะกอนรอบปล่องจะไม่มีใครรับ)', value: 'slain' },
      { label: '🕯 ผนึกให้หลับ' + (canSeal ? '' : ' (ต้องมีความรู้จากจารึกสำนักชายป่า)'), value: 'sealed', disabled: !canSeal },
      { label: '🌫 ช่วยระบายตะกอนแล้วปล่อยให้มันหลับเอง' + (canEase ? '' : ' (ต้องเข้าใจเรื่องตะกอน/ฟังเสียงที่ศาล หรือมีเมียร์ริสไปด้วย)'), value: 'eased', disabled: !canEase }, { label: 'ขอคิดดูก่อน', value: null, quiet: true }] });
    if (fate == null) { toast('มังกรยังหายใจอยู่ — กลับมาตัดสินที่ปุ่ม 🔥 ได้'); M.set(g, 'dragonDown', true); WS.commit(); save(); hudSync(); return }
    M.set(g, 'dragonFate', fate); WS.commit();
    const TXT = { slain: ['ดาบสุดท้ายลงโดยไม่มีเสียงตอบ เกล็ดดำหลุดเป็นแผ่นเหมือนแก้วภูเขาไฟ แสงในรอยแตกดับหมด — ปล่องเงียบลงทันที แต่เถ้าสีม่วงจาง ๆ ยังลอยขึ้นจากก้นปล่องไม่หยุด และไม่มีใครรับมันไว้อีกแล้ว', 'ได้เกล็ดมังกรดำ +250 💰'], sealed: ['คุณวางสามวงตามที่เมียร์ริสวาดไว้ รอบตัวมันด้วยเถ้าและน้ำค้าง มังกรหลับตาลงช้า ๆ รอยแตกบนหลังกลายเป็นสีเทาเงิน — ปล่องยังอุ่น แต่ไม่ขยับอีก', 'ได้ ผงเถ้าผนึก (ราคาดี) +120 💰 · ชื่อเสียงผู้เฝ้าแสง +'], eased: ['คุณช่วยกันเบี่ยงธารเถ้าและยกแก่นตะกอนที่แตกออกไปไว้ห่างปล่อง ลมหายใจของมังกรช้าลงทีละน้อยจนเหมือนคนหลับสนิท รอยแตกบนหลังหรี่เป็นสีส้มอ่อนที่ไม่เคยดับสนิท — มันยังอยู่ และจะตื่นเมื่อมีใครมาปลุกอีกครั้ง', 'ผู้เฝ้าแสงและชาวไร่ชายฝั่งต่างได้ยินข่าวนี้ ชื่อเสียงเพิ่ม'] }[fate];
    if (fate === 'slain') { S.gold += 250; rep('crown', 1, 'ปลิดชีพมังกร'); rep('light', -2, 'ปลิดชีพสัตว์เก่าแก่'); rep('village', 1, 'ปลิดชีพมังกร') }
    if (fate === 'sealed') { S.gold += 120; rep('light', 3, 'ผนึกมังกร'); rep('village', 1, 'ผนึกมังกร') }
    if (fate === 'eased') { S.gold += 60; rep('light', 3, 'ช่วยระบายตะกอนมังกร'); rep('village', 3, 'ช่วยระบายตะกอนมังกร'); rep('temple', 1, 'ช่วยระบายตะกอนมังกร') }
    try { window.Titles?.log?.(g, 'dragon.' + fate, '🔥 มังกรดำจ้าววิญญาณ — ' + ({ slain: 'ปลิดชีพ', sealed: 'ผนึกให้หลับ', eased: 'ช่วยระบายตะกอน' })[fate]) } catch (e) { }
    WS.commit(); save();
    await pageSeq('⚑ ' + ({ slain: 'ปลิดชีพ', sealed: 'ผนึก', eased: 'ระบายตะกอน' })[fate], [{ who: null, text: TXT[0] }, { who: null, text: TXT[1] }]);
    toast('🔥 ' + ({ slain: 'มังกรถูกปลิดชีพ', sealed: 'มังกรถูกผนึก', eased: 'มังกรหลับสนิท' })[fate]); hudSync();
    });
  }
  async function crossroadsAt(id) {
    const g = WS.game(), C = window.Crossroads; if (!C || !g) return;
    for (const m of C.expire(g, S)) { log(m); toast(m) }
    const e = C.pick(g, S, id); if (!e) return;
    return atDialogue({ town: id, event: e.id }, async () => {
    /* v98.585 · the team speaks first: the follower and companions lean toward a choice by their nature (js/crossroads.js voices) */
    const CSx = topCutscene(), LK = window.CrossroadsLikes;
    const sibSays = (() => { try { return (C.voices?.(g, S, e) || []).filter(v => v.who === 'sib') } catch (x) { return [] } })();   /* the sibling says it in the talk; companions answer with their faces (js/crossroads-likes.js) */
    const place = { town: id, event: e.id }, who = crWho(e, id);
    const SW = window.StoryWalks, walk = !!SW?.has(e.id), marksOf = i => LK ? LK.of(S, e, i).map(x => ({ key: x.key, name: x.name, d: x.d, mark: x.mark, why: x.why, pos: LK.FACE[x.key] })) : [];   /* v98.1682 · these are chosen by walking (js/story-walks.js), not from the list */
    let v = await askScene(e.icon + ' ' + e.title, { ctx: place, bg: e.localeArt?.file, card: { kicker: LK?.big(e) ? 'เรื่องนี้จะเปลี่ยนเส้นทาง' : e.cast || '', title: e.title }, who, mood: who ? e.mood || window.StoryCast?.mood?.(e.text) : null,
      lines: [{ who: null, text: C.textOf(e, id) }, ...sibSays.map(x => ({ who: 'sib', text: x.text }))], text: walk ? 'ไปดูด้วยกันไหม' : 'จะทำอย่างไร',
      options: walk ? [{ label: 'ไป', value: 'walk' }, { label: 'ขอคิดดูก่อน', value: -1, quiet: true }] : [...e.choices.map((c, i) => ({ label: c.label, hint: C.hint(g, S, e, i) || '', why: C.why(g, S, e, i) || '', disabled: !!C.why(g, S, e, i), value: i, marks: marksOf(i) })), { label: 'ขอคิดดูก่อน', value: -1, quiet: true }] });
    if (v == null || v < 0) return; let how = {}, note = '';
    if (v === 'walk') { const wctx = { scene: pageSeq, ask: (t, o) => askScene(t, { card: null, ...o }), passTime, toast, area: o => areaExplore({ ...o, ctx: wctx }) }, r = await SW.play(e.id, { g, S, ctx: wctx, why: i => C.why(g, S, e, i) || '', marks: marksOf });
      if (!r) return; v = r.v; note = r.note || ''; how = { clean: !!r.clean, ...(r.seen != null ? { walked: !r.seen } : {}) } }
    const L0 = (() => { try { return { ...C.leans(g) } } catch (x) { return {} } })();   /* v98.1331 · what this choice leaned toward → the village hears it that way */
    const b = C.begin(g, S, e, v, { passTime, ...how });
    if (b.blocked) { toast(b.lines[0]); return }
    let lines = note ? [...b.lines, note] : b.lines, outcome = null;
    if (b.pending) {
      /* v98.1328 · TODO §48.13: the lead-in is told in the cutscene player and the fight starts — no extra "⚔ สู้" button */
      let toldFight = false; if (CSx) { try { const sc = storyScene('', [{ who: null, text: '▸ ' + (b.choice || '') }, ...b.lines.map(l => ({ who: null, text: l })), { who: null, shake: true, text: '⚔ เข้าสู่การต่อสู้' }], { town: id, event: e.id }); sc.card = null; await CSx.play(sc); toldFight = true } catch (x) { } }
      if (!toldFight) await modal(`<h2>${e.icon} ${esc(e.title)}</h2><p><b>${esc(b.choice)}</b></p>${b.lines.map(l => `<p>${esc(l)}</p>`).join('')}<p><small>⚔ เข้าสู่การต่อสู้</small></p>`, [{ label: '⚔ สู้', value: true }]);
      const sp = b.pending; outcome = await battle(sp.foe, sp.dang ?? .6, { n: sp.n, obj: sp.obj ?? '', ambush: true, scene: sp.scene });
      const r = C.settle(g, S, e, v, outcome === 'win' ? 'win' : outcome === 'flee' ? 'flee' : 'lose', { passTime }); lines = b.checkFailed ? [b.lines[0], ...r.lines] : r.lines;
    }
    { const L = LK ? LK.apply(S, e, v) : []; if (L.length) lines = [...lines, '✦ ความสนิท: ' + LK.line(L)] }
    { let kind = 'none', best = 0; try { const L1 = C.leans(g); for (const k of Object.keys(L1)) { const d = (L1[k] || 0) - (L0[k] || 0); if (d > best) { best = d; kind = k } } } catch (x) { } storyEv('story:cross', { event: e.title, destName: townName(id), kind }) }
    log(e.icon + ' ' + e.title + ' — ' + (b.choice || '') + (outcome ? ' (' + ({ win: 'ชนะ', flee: 'หนี' })[outcome] + (outcome === 'win' || outcome === 'flee' ? '' : 'แพ้') + ')' : '')); WS.commit();
    /* v98.536 · the speaker answers with a face that fits how it went: won / safe → happy · lost / fled / failed check → worry · else from the words of the result */
    const rm = outcome === 'win' ? 'happy' : (outcome === 'lose' || outcome === 'flee' || b.checkFailed) ? 'worry' : (e.choices[v]?.mood || window.StoryCast?.mood?.(lines.join(' ')));
    if (CSx) { try { const sc = storyScene('', [{ who: null, text: '▸ ' + (b.choice || '') }, ...lines.filter(l => !/^✦/.test(l)).map(l => ({ who: null, text: l }))], { town: id, event: e.id }); sc.card = null; await CSx.play(sc); const notes = lines.filter(l => /^✦/.test(l)); for (const n of notes) toast(n); return } catch (x) { } }
    await modal(`<h2>${e.icon} ${esc(e.title)}</h2>${faceBox(crWho(e, id), 84, 96, rm)}<p><b>${esc(b.choice || '')}</b></p>${lines.map(l => `<p>${esc(l)}</p>`).join('')}<div style="clear:both"></div>`);
    });
  }

  /* v98.1328 · TODO §48.13 the main story's walked quest steps (js/main-quests.js): told in the prologue's cutscene player, some with a fight */
  const MQ_SVC = { faith: 'st:faith', camp: 'st:camp', ruin: 'st:ruin', circuit: 'st:circuit', pit: 'st:pit', trail1: 'st:trail', trail2: 'st:trail', trail3: 'st:trail', front: 'st:front', voice1: 'st:collar', voice2: 'st:collar' };
  async function playQuest(step, id) {
    const MQ = window.MainQuests, g = WS.game(); if (!MQ || !step || !g) return null;
    const run = key => window.StoryCast ? StoryCast.run(g, id, key, S, { passTime, healParty }) : { lines: [] };
    const here = tile(S.pos.c, S.pos.r);
    const ctx = {
      passTime, area: o => areaExplore({ ...o, ctx }),   /* v98.1777 · js/chase-walks.js */
      S, run, toast, collar: () => run('st:collar'), collarTalk: () => collarScene(), finale: () => finaleScene(),
      scene: (title, pages) => pages?.length ? pageSeq(title, pages) : null,
      battle: (foe, dang, o = {}) => battle(foe, Math.max(.3, Math.min(1, dang)), { n: o.n, obj: o.obj ?? '', ambush: false, biome: here?.biome, scene: o.scene })   /* v98.1335 · §48.13 fixed quest fields (js/set-pieces.js ruinHut · wallFront) */
    };
    const r = await atDialogue({ town: id, service: MQ_SVC[step.id] || '' }, () => MQ.play(g, step, ctx));
    storyWatch();
    if (r === 'done') { log('◆ ' + step.title); toast('◆ เควสหลัก: ' + step.title + ' สำเร็จ'); storyEv('story:quest', { event: step.title, destName: townName(id) }) }
    try { const prev = window.MainStory?.stage(g)?.id; window.MainStory?.check(g); window.MilestoneScenes?.after(g, prev) } catch (e) { }
    WS.commit(); save(); hudSync(); return r;
  }
  /* v98.1587 · side quests (js/side-quests.js): people in Thornwatch + spots on this map; the same cutscene player, fights and area walker as the main story */
  let lastRes = null;
  /* v98.1648 · what the bosses leave (js/boss-gear.js), told once each; also run at the start, for a save that beat them before */
  function bossGear() { try { const got = window.BossGear?.settle(WS.game(), { queen: (world.dests || []).some(d => d.boss === 'frostQueen' && S.done[d.id]) }) || []; for (const x of got) { log('🎁 ได้ ' + x.name + ' · ' + x.text); toast('🎁 ได้ ' + x.name) } if (got.length) WS.commit(); return got } catch (e) { console.warn('[world] boss gear', e); return [] } }
  const sqSpots = () => { try { return (window.SideQuests?.places(WS.game()) || []).map(p => ({ ...p, ...(SideQuests.locate(world, G, p.key) || {}) })).filter(p => p.c != null) } catch (e) { return [] } };
  /* the way to a new spot is told by the person who sends you: the hexes along it leave the fog */
  function sqReveal() { try { let n = 0; const far = (SideQuests.trackers(WS.game()) || []).filter(q => q.town && q.town !== SideQuests.HOME && q.town !== SideQuests.TOWN).map(q => ({ id: q.id, from: SideQuests.HOME, ...(SideQuests.base(world, q.town) || {}) })).filter(q => q.c != null);   /* v98.1598 · sent to a person in another town: the way there */
    for (const p of [...sqSpots(), ...far]) { const tw = SideQuests.base(world, p.from || SideQuests.placeTown(p.key)); const k = K(p.c, p.r); if (p.quiet || (S.sqSeen ||= {})[p.id + k]) continue; S.sqSeen[p.id + k] = 1; const way = tw && G.path(world, tw, p); if (way) for (const x of way) for (const [a, b] of G.within(x.c, x.r, 1)) S.known[K(a, b)] = 1; S.known[k] = 1; n++ } if (n) { fogDirty = true; save() } } catch (e) { console.warn('[world] side quest way', e) } }
  async function playSide(step, id, spokenAt) {
    const SQ = window.SideQuests, g = WS.game(); if (!SQ || !step || !g) return null;
    const fem = (() => { try { return window.HeroVariant?.get?.() === 'female' } catch (e) { return false } })(), role = { hero: fem ? 'S' : 'B', sib: fem ? 'B' : 'S' };
    const goods = (k, n) => { const v = g.village, m = MATS.includes(k) ? v.materials : (v.bag ||= {}); m[k] = (m[k] || 0) + n };
    const ctx = { S, toast, log, passTime, goods, wood: n => goods('wood', n), rest: () => { S.fatigue = 0; S.hp = S.maxHp; healParty(1) }, last: () => lastRes, say: () => { },
      rep: (f, n, why) => { try { window.Factions?.add?.(f, n, why) } catch (e) { } },
      scene: (title, pages) => { const CS = topCutscene(); if (CS) Object.assign(CS.speakers, SQ.SPEAKERS); return pageSeq(title, pages.map(p => CS ? { ...p, who: role[p.who] || p.who } : SQ.SPEAKERS[p.who] ? { ...p, who: null, text: SQ.SPEAKERS[p.who].name + ': ' + p.text } : p)) },
      choose: (title, text, options, o = {}) => { const CS = topCutscene(); if (CS) Object.assign(CS.speakers, SQ.SPEAKERS); return askScene(title, { text, card: null, ...o, who: role[o.who] || o.who, lines: (o.lines || []).map(p => ({ ...p, who: role[p.who] || p.who })), options: [...options, ...(o.must ? [] : [{ label: 'ยังก่อน', value: null, quiet: true }])] }) },
      battle: async (foe, dang, o = {}) => { const at0 = { ...S.pos }, r = await battle(foe, dang, { ambush: false, ...o }); if (r === 'flee') { S.pos = at0; const p = center(at0.c, at0.r); token.x = p.x; token.y = p.y } return r },
      reveal: (keys, n) => { for (const k of keys) { const h = SQ.locate(world, G, k); if (h) revealArea(h.c, h.r, n) } },
      area: o => areaExplore({ ...o, ctx }) };
    const locationKey = window.DialogueBackdrops?.sideLocation?.(step, spokenAt) || step.location || (step.place === 'mouth' ? 'deep-mine' : undefined);
    const r = await atDialogue({ ...(id ? { town:id } : {}), ...(locationKey ? { location:locationKey } : {}) }, () => SQ.play(g, step, ctx));
    if (r === 'done') { if (!step.secret) log('◇ ' + step.quest + ': ' + (step.goal || step.placeName)); }
    bossGear(); sqReveal(); WS.commit(); save(); hudSync(); return r;
  }
  /* v98.1331 · TODO §48.14 B1: main-story news for the village mind (js/village-mind.js · lines js/village-lines.js STORY_REACT) · plus the two big changes noticed by flag: Mip gone · the ending */
  const townName = tid => (world.towns || []).find(t => t.id === tid)?.name || (window.MainQuests?.TOWN?.[tid]) || '';
  function storyEv(type, data) { ev(type, data); storyWatch() }
  function storyWatch() { try { const g = WS.game(), M = window.MainStory; if (!g || !M) return; const ran = !!M.flag(g, 'mipRan'), en = M.flag(g, 'ending') || null;
    if (ran && !M.flag(g, 'ev_mipRan')) { M.set(g, 'ev_mipRan', true); ev('story:mipRan', {}) }
    if (en && M.flag(g, 'ev_ending') !== en) { M.set(g, 'ev_ending', en); ev('story:ending', { kind: en }) }
    const sid = M.stage(g)?.id;   /* v98.1366 · N4: the village hears when the story moves to a new stage (war phase / infection) — in each voice's words (VillageLines.VOICE_NEWS) */
    if (sid && M.flag(g, 'ev_stage') !== sid) { const first = M.flag(g, 'ev_stage') == null; M.set(g, 'ev_stage', sid); const w = M.war(g) || 0; if (!first && w >= 1 && !en) ev('story:stage', { stage: sid, war: w, inf: M.infection?.(g, 'fernvale') || 0 }) } } catch (e) { } }
  window.WMArea = areaExplore; window.WMQuest = playQuest; window.WMCross = crossroadsAt; window.WMFinale = finaleScene; window.WMRoad = { encounter: (kind, t) => { const here = tile(S.pos.c, S.pos.r); return encounter({ ...here, ...(t || {}), enc: { type: kind } }, 'test:' + kind + ':' + Date.now()) }, night: () => nightEvent(tile(S.pos.c, S.pos.r)), stop: type => { const t = { ...tile(S.pos.c, S.pos.r), enc: { type, name: 'ค่ายริมทาง' } }; walkGoal = { c: t.c, r: t.r }; return landmark(t, 'test:' + type + ':' + Date.now()) }, town: id => { const t = world.towns.find(t => t.id === id); return townVisit(tile(t.c, t.r).poi) } };   /* tools/e2e-road-events.cjs */ window.WMCrossroads = crossroadsAt; window.WMFinale = finaleScene; window.WMQuest = playQuest; window.WMSide = playSide; window.WMTown = townVisit; window.WMLandmark = type => landmark({ ...tile(S.pos.c, S.pos.r), enc: { type, name: 'ทดสอบ', landmark: true } }, 'test:' + type + ':' + Date.now());   /* v98.1391 · tools/e2e-guild-contract.cjs */   /* ใช้ทดสอบ/ดีบัก */
  /* v98.1283 · TODO §48.5 walkable towns: the world map lives in the village frame; the top page's bridge (js/village-town-bridge.js) shows the town's sub-map */
  function topVillageTown() { try { return window.top !== window ? window.top.VillageTown : null } catch (e) { return null } }
  let walkedEvent = null;   /* the town event the last walk offered (js/town-events.js walkSpec) */
  function walkTown(id, opts, talkers = []) {
    const VT = topVillageTown(), TW = window.TownWalkMaps; if (!VT?.walkTown || !TW) return Promise.resolve('leave');
    const map = TW.mapOf(id), acts = opts.filter(o => o && o.value).map(o => ({ id: String(o.value), name: o.label, reason: o.disabled ? 'ยังใช้ไม่ได้' : '', with: [TW.anchor(String(o.value), id, map)] }));
    { const mq = (() => { try { return window.MainQuests?.stepAt(WS.game(), id) } catch (e) { return null } })(); if (mq?.at) { const f = mq.who && window.StoryCast?.face(mq.who); acts.unshift({ id: 'mq:' + mq.id, name: '◆ ' + mq.title, reason: '', with: [mq.at], quest: true, ...(f?.src ? { face: f.src, faceName: mq.whoName || '' } : {}) }) } }   /* v98.1328 · TODO §48.13 */
    for (const q of (() => { try { return window.SideQuests?.inTown(WS.game(), id) || [] } catch (e) { return [] } })()) acts.unshift({ id: 'sq:' + q.id, name: '◇ ' + (q.walk ? q.goal : q.quest + ' · ' + q.person), reason: '', with: [q.inn ? TW.anchor('inn', id, map) : TW.person(null, q.person, id, map)], quest: true, ...(f => f ? { face: f.src, faceName: q.person } : {})(window.LocalFaces?.face(window.LocalFaces.idOf(id, q.person))) });   /* v98.1587 */
    { const e = (() => { try { return window.Crossroads?.pick(WS.game(), S, id) } catch (x) { return null } })(); if (e) { const cw = crWho(e, id), f = cw && window.StoryCast?.face(cw, e.mood || window.StoryCast?.mood?.(e.text)); acts.unshift({ id: 'cr:' + e.id, name: '⑂ ' + e.title + (e.cast ? ' · ' + e.cast : ''), reason: '', with: [e.who ? TW.person(e.who, e.cast, id, map) : TW.anchor('people', id, map)], quest: true, ...(e.who ? { who: e.who } : {}), ...(f?.src ? { face: f.src, faceName: topCutscene()?.speakers?.[e.who]?.name || e.cast || '' } : {}) }) } }   /* v98.1331 · TODO §48.14 C */
    talkers.forEach((p, i) => acts.push({ id: 'talk:' + i, name: '💬 ' + p.n + ' · ' + p.role, reason: '', with: [TW.person(p.pid, p.n, id, map)], ...(p.pid ? { who: p.pid } : {}) }));   /* v98.1284 · §48.5d */
    acts.push({ id: 'people', name: '👥 คุยกับคนในเมือง', reason: '', with: [TW.anchor('people', id, map)] });
    /* v98.1390 · TODO §48.16d: today's town event is DONE in the map (chase the thief · walk the patrol posts · walk up to the stall / box / caravan) — no 'event' button at a station */
    const te = (() => { try { return window.TownEvents?.walkSpec?.(S, id) || null } catch (e) { return null } })();
    VT.walkEvent = te; walkedEvent = te;
    const acts2 = te ? acts.filter(a => a.id !== 'event') : acts;
    return VT.walkTown(id, TW.key(id), acts2).finally(() => { if (VT.walkEvent === te) VT.walkEvent = null });
  }
  /* v98.1391 · TODO 48.16 f: a gate that is SHUT (the enemy capital in wartime · the great cities before the prologue ends) is only told in the caption, and the token steps back to the hex it came from — no window to click away (entering enemy land and the warrant's arrest stay choices) */
  function turnAway(title, html) {
    say(title, html, 6200); const back = S.prev;
    if (back && (back.c !== S.pos.c || back.r !== S.pos.r)) { S.pos = { c: back.c, r: back.r }; S.prev = null; const p = center(back.c, back.r); token.x = p.x; token.y = p.y; cam.tx = p.x; cam.ty = p.y; try { reveal(); save(); hudSync() } catch (e) { } }
  }
  async function townVisit(poi) {
    const id = poi.town;
    /* v97.72 · the capital's gate stays shut until the prologue is over */
    /* v98.1318 · Nuleth's capital keeps its gate shut to people from Talchor while the war lasts (js/settlements.js enemyGate) */
    if (window.Settlements?.SETTLEMENTS?.[id]?.enemyGate && warNow() >= 1) { turnAway('🏰 ' + poi.name, `<p>${esc(window.Settlements.SETTLEMENTS[id].text)}</p><p>ทหารบนกำแพงเห็นตราทาลชอร์บนเสื้อผ้าคุณ ประตูไม่เปิดให้คนจากแดนศัตรูระหว่างสงคราม — "กลับไปเสียก่อนที่ธนูจะถามแทนเรา"</p>`); return }
    if (window.TownServices && window.Settlements?.SETTLEMENTS?.[id]?.capital && !TownServices.capitalOpen()) { turnAway('🏰 ' + poi.name, `<p>${esc(TOWN_TEXT[id])}</p><p>ทหารหน้าประตูเมืองยกหอกกั้น: "ช่วงนี้นครหลวงปิดรับคนนอก กลับไปก่อนเถอะ"</p><p style="font-size:12px;opacity:.75">เส้นทางไปเมืองใหญ่จะเปิดหลังจบบทนำ</p>`); return }
    ev('town:visit', { town: id, townName: poi.name }); log('ถึง ' + poi.name); try { let w = window; for (let i = 0; i < 4; i++) { if (w.CodexUI) { w.CodexUI.see('plc', [[id, poi.name]]); break } if (w.parent === w) break; w = w.parent } } catch (e) { }   /* v98.1428 · สารานุกรม › สถานที่ */ S.townVisits = (S.townVisits || 0) + 1; try { const g0 = WS.game(); if (g0 && window.MainStory?.atLeast(g0, 'signs')) window.MainStory.set(g0, 'seen_' + id, true) } catch (e) { }   /* v98.1255 · the bestiary (js/village-ui.js) lists the blight levels of the towns you have actually reached (TODO §47 R5) */   /* v97.55 · T7 duty counter */
    if (window.TownEvents) for (const m of TownEvents.arrive(S, id)) { log(m); toast(m) }
    try { const te = window.TownEvents?.today?.(id); if (te?.id) { S.tevSeen ||= {}; const key = te.id + ':' + S.day; if (S.tevSeen[id] !== key) { S.tevSeen[id] = key; ev('town:event', { kind: te.id, event: te.name, destName: townName(id), witness: [...S.party.map(p => p.key), ...(window.Settlements?.localIds?.(id) || [])] }) } } } catch (e) { }   /* v98.1366 · N4: the village hears what the hero saw in town (once per town per day) */
    try { const gA = WS.game(); for (const m of window.StoryCast?.arrive(gA, id) || []) { log(m); toast(m) } const prevS = window.MainStory?.stage(gA)?.id; window.MainStory?.check(gA); window.MilestoneScenes?.after(gA, prevS) } catch (e) { }   /* v98.487 · หมุดเรื่องที่เกมรู้เอง (ด่านระดับ + สิ่งที่ผู้เล่นทำ) */
    await bondEvent(id);   /* v98.1796 */
    let walking = false;   /* v98.1283 · TODO §48.5: the player chose to walk this town (js/town-walk-maps.js) — after each choice the walk map opens again */
    /* v98.1331 · TODO §48.14 C: in a walkable town the crossroad does not pop up at the gate — the person waits at their station with a ◆ (walkTown 'cr:') */
    const crWalk = (() => { try { return !!(window.TownWalkMaps?.has(id) && topVillageTown()?.walkTown && window.Crossroads?.pick(WS.game(), S, id)) } catch (e) { return false } })();
    if (crWalk) { for (const m of window.Crossroads.expire(WS.game(), S) || []) { log(m); toast(m) } }
    else await crossroadsAt(id);
    /* v98.1328 · TODO §48.13: the main quest step of this town — no button: an anywhere / menu-town step plays now; a station step opens the walk map with ◆ on it */
    let questWalk = false;
    { const mq = (() => { try { return window.MainQuests?.stepAt(WS.game(), id) } catch (e) { return null } })(), walkable = !!(window.TownWalkMaps?.has(id) && topVillageTown()?.walkTown);
      if (crWalk) { walking = true; questWalk = true }
      if (mq && mq.at && walkable && window.TownWalkMaps.mapOf(id)?.stations?.some(st => (st.actions || []).includes(mq.at))) { walking = true; questWalk = true }
      else if (mq) await playQuest(mq, id) }   /* v98.486 · ทางแยกของเนื้อเรื่องหลัก (js/crossroads.js) */   /* v97.68 · T8 events: the toll is paid at the gate */
    let sqWalk = '';
    for (;;) {
      /* v98.1641 · a side quest answered by walking up to somebody (step.walk): straight into the streets, once — leaving them shows the menu as usual */
      try { const w = (window.SideQuests?.inTown(WS.game(), id) || []).filter(q => q.walk).map(q => q.id).join(); if (w && w !== sqWalk && window.TownWalkMaps?.has(id) && topVillageTown()?.walkTown) walking = true; sqWalk = w } catch (e) { }
      const folk = townsfolk(id), per = window.WorldState?.period(S.hour) || 'day';
      const people = folk.length ? folk.map(p => { const ls = p.lines?.[per] || p.lines?.day || p.lines?.evening || ['…']; return `<p>👤 <b>${esc(p.name)}</b> <small>${esc(p.role)}</small><br>“${esc(String(ls[Math.floor(Math.random() * ls.length)]).replace(/\{name\}/g, window.WorldState?.heroName() || ''))}”</p>` }).join('') : '<p style="opacity:.7">ไม่เจอคนรู้จักที่นี่ตอนนี้</p>';
      /* v97.43 · T1: prices by what the town makes and lacks, and by your standing with whoever rules it (js/settlements.js) */
      /* v97.52 · T3: wanted here → the gate guards stop you first */
      if (window.Law && Law.file(S, id).wanted) { const a = await Law.arrest(S, id, 'ยามที่ประตู' + poi.name + 'จำหน้าคุณได้ — คุณถูกหมายจับที่นี่'); if (a === 'jail') { const to = S.hour < 8 ? 8 - S.hour : 32 - S.hour; passTime(to) } save(); hudSync(); if (a === 'run') { log('🏃 หนีออกจาก' + poi.name); break } }
      const ST = window.Settlements, pInn0 = ST ? ST.price(id, 'inn', 12) : 12, pInn = window.SideQuests?.townPrice?.(WS.game(), id, 'inn', pInn0) ?? pInn0, pFood0 = ST ? ST.price(id, 'food', 10) : 10, pFood = window.SideQuests?.townPrice?.(WS.game(), id, 'food', pFood0) ?? pFood0 /* v98.1632 · Greta's nets */, pPot = ST ? ST.price(id, 'potion', 18) : 18;
      const tev = window.TownEvents?.card(S, id);
      const localsRaw = (window.StoryCast ? StoryCast.locals(WS.game(), id, ST?.LOCALS?.[id] || []) : (ST?.LOCALS?.[id] || [])).map(l => { const x = window.SideQuests?.lines(WS.game(), l[0]); return x?.length ? [l[0], l[1], [...x, ...l[2]], l[3]] : l });   /* v98.1587 · what the side quests changed comes first */
      /* v98.1284 · TODO §48.5d: everyone in town, for the walk map (each waits at the station of their work) */
      const talkers = [...localsRaw.map(([n, role, ls, pid]) => ({ n, role, ls, pid, lid: pid || window.Settlements?.localId?.(id, n) || null })), ...folk.map(p => ({ n: p.name, role: p.role, ls: p.lines?.[per] || p.lines?.day || p.lines?.evening || ['…'], pid: p.id }))];
      const locals = localsRaw.map(([n, role, ls, pid]) => `<p>${faceBox(pid || window.Settlements?.localId?.(id, n), 42, 48)}👤 <b>${esc(n)}</b> <small>${esc(role)}</small><br>“${esc(String(ls[Math.floor(Math.random() * ls.length)]).replace(/\{name\}/g, window.WorldState?.heroName() || ''))}”</p>`).join('');
      const opts = [...(tev?.button ? [tev.button] : []), ...(window.TownServices ? TownServices.list(S, id).map(o => ({ label: o.label + (o.disabled && o.title ? ' (' + o.title + ')' : ''), value: 'svc:' + o.key, disabled: o.disabled })) : []), { label: '🛏 พักโรงเตี๊ยม · ' + (pInn ? pInn + ' 💰' : 'ไม่เสียเงิน'), value: 'inn', disabled: S.gold < pInn }, { label: '🧺 ซื้อเสบียงและยา', value: 'supply' }, ...(ST ? [{ label: '🛒 ซื้อขายสินค้า', value: 'trade' }] : []), ...(window.Estates || ST || window.Offices ? [{ label: '🏛 ศาลากลาง', value: 'hall' }] : []), { label: '📜 ฟังข่าวลือ', value: 'rumor' }];
      const canWalk = !!(window.TownWalkMaps?.has(id) && topVillageTown()?.walkTown);
      let v;
      if (walking && canWalk) { v = await walkTown(id, opts, talkers); if (v === 'leave') { if (questWalk) break; walking = false; continue } }   /* v98.1328 · came in for a quest: the exit leaves the town (no menu in between) */
      else v = await modal(`${CITY_ART.has(id) ? `<img src="assets/world/settlements/${id}.webp" alt="${esc(poi.name)}" style="display:block;width:min(100%,420px);height:auto;max-height:300px;object-fit:contain;margin:0 auto 12px">` : TOWN_PIC[id] ? `<img src="assets/village-town/decor/gate-${TOWN_PIC[id]}.webp" alt="" style="float:right;width:150px;margin:-6px 0 4px 10px;filter:drop-shadow(0 4px 8px #0006)">` : ''}<h2>${ST?.SETTLEMENTS?.[id]?.capital ? '🏰' : '🏘'} ${esc(poi.name)}</h2>${ST?.realmOf?.(id) ? `<p style="margin:-4px 0 6px;font-size:13px;opacity:.8">🏳 ${esc(ST.realmOf(id))}</p>` : ''}<p>${esc(TOWN_TEXT[id] || '')}</p>${ST ? ST.card(id) : ''}${tev ? tev.html : ''}${locals ? '<h3 style="margin:8px 0 2px;font-size:14px">ผู้คนที่นี่</h3>' + locals : ''}${folk.length || !locals ? '<h3 style="margin:8px 0 2px;font-size:14px">คนรู้จักจากเฟิร์นเวล</h3>' + people : ''}<p style="font-size:12px;opacity:.75">💰 ${S.gold} · 🍞 ${S.food} · 🧪 ${S.potions} · HP ${S.hp}/${S.maxHp}</p>`,
        [...(canWalk ? [{ label: '🚶 เดินในเมือง', value: 'walk' }] : []), ...(() => { try { return (window.SideQuests?.inTown(WS.game(), id) || []).filter(q => !(q.walk && canWalk)).map(q => ({ label: '◇ ' + q.quest + ' · ' + q.person, value: 'sq:' + q.id })) } catch (e) { return [] } })(), ...opts, { label: 'ออกเดินทางต่อ', value: null, ghost: true }]);
      if (v === 'walk') { walking = true; continue }
      if (typeof v === 'string' && v.startsWith('cr:')) { const e = window.Crossroads?.pick(WS.game(), S, id); if (e && e.id === v.slice(3)) await crossroadsAt(id); continue }   /* v98.1331 · walked up to the person of the crossroad */
      if (typeof v === 'string' && v.startsWith('mq:')) { const mq = window.MainQuests?.stepAt(WS.game(), id); if (mq && mq.id === v.slice(3)) await playQuest(mq, id); continue }   /* v98.1328 · the ◆ station */
      if (typeof v === 'string' && v.startsWith('sq:')) { const q = window.SideQuests?.inTown(WS.game(), id).find(x => x.id === v.slice(3)); if (q) await playSide(q, id); continue }   /* v98.1587 */
      if (typeof v === 'string' && v.startsWith('talk:')) {   /* v98.1284 · a person in the walk map */
        const p = talkers[+v.slice(5)]; if (p) { let line = null; try { line = p.lid && window.Mind?.talkLocal ? window.Mind.talkLocal(p.lid, { name: p.n, role: p.role, lines: p.ls }, { town: id })?.text : null } catch (e) { line = null }   /* v98.1367 · N6: a town person with an id remembers you, never repeats, keeps to the knowledge gate */
          line = String(line || p.ls[Math.floor(Math.random() * p.ls.length)] || '…').replace(/\{name\}/g, window.WorldState?.heroName() || '');
          await atDialogue({ town: id, who: p.pid }, () => modal(`<h2>${esc(p.n)}</h2><p>${faceBox(p.pid || p.lid, 132, 150, window.StoryCast?.mood?.(line))}<small>${esc(p.role)}</small></p><p>“${esc(line)}”</p><div style="clear:both"></div>`, [{ label: 'กลับ', value: 'back' }])) }
        continue }
      if (v === 'people') { await modal(`<h2>👥 คนใน${esc(poi.name)}</h2>${locals}${people}`, [{ label: 'กลับ', value: 'back' }]); continue }
      /* v97.76 · land, petitions and offices sit behind the town hall so the card keeps to the everyday things */
      if (v === 'hall') window.Tips?.once('hall', 'ศาลากลาง', ['🏡 ที่ดิน: เช่าที่ในเมืองหรือจับจองที่ดินนอกเมือง สร้างบ้าน ร้านสาขา หรือไร่ (ไร่สร้างได้เฉพาะหมู่บ้านที่มีทุ่งนา หรือนอกเมือง)', '📜 ยื่นคำร้อง: เปลี่ยนนโยบายของเมือง เมื่อชื่อเสียงถึง "นับถือ"', '🏛 รับราชการ: ตำแหน่งตามอาชีพ มีเงินเดือนรายสัปดาห์'], 'assets/icons/menu/v2-village-projects.webp');   /* v97.89 */
      if (v === 'hall') v = await modal(`<h2><img src="assets/icons/menu/v2-village-projects.webp" alt="" style="width:30px;height:30px;vertical-align:middle;margin-right:6px">ศาลากลาง · ${esc(poi.name)}</h2><p>${esc(ST?.SETTLEMENTS?.[id]?.leader || '')}</p>`, [...(window.Estates ? [{ label: '🏡 ที่ดิน', value: 'land' }] : []), ...(ST ? [{ label: '📜 ยื่นคำร้องนโยบาย', value: 'petition' }] : []), ...(window.Offices && (Object.values(Offices.OFFICES).some(O => O.town === id) || S.office) ? [{ label: '🏛 รับราชการ', value: 'office' }] : []), { label: 'กลับ', value: 'back', ghost: true }]);
      if (v === 'back') continue;
      if (v === 'inn') { S.gold -= pInn; const to = S.hour < 8 ? 8 - S.hour : 32 - S.hour; passTime(to); S.hp = S.maxHp; S.fatigue = 0; healParty(1); log('พักที่ ' + poi.name + ' ตื่นเช้าวันใหม่'); toast('🛏 พักเต็มอิ่ม · HP เต็ม') }
      else if (v === 'supply') {   /* v98.1824 · food and potions on the town merchant's stall; the other sign = trade goods */
        let next = false; const who = window.TradeUI.kit.person(id), sup = supplies(4, pFood, pPot, 'ที่ ' + poi.name);
        await stall({ title: 'เสบียงและยา · ' + poi.name, who, hello: who.hello, say: { bought: 'ขอบใจ กลับมาให้ครบคนล่ะ' }, ...sup, tabs: [{ name: 'เสบียงและยา', on: true }, { name: 'สินค้าค้าขาย', go: () => { next = true } }] });
        if (next) await ST.tradePanel(id, S, () => { save(); hudSync() });
      }
      else if (v === 'petition') { const pol = await ST.petitionPanel(id); if (pol) { log('📜 ' + poi.name + ' เปลี่ยนนโยบายเป็น ' + ST.POLICIES[pol].name); toast('📜 นโยบายใหม่: ' + ST.POLICIES[pol].name) } }
      else if (typeof v === 'string' && v.startsWith('svc:')) {   /* v97.72 · the town's own service (js/town-services.js) */
        const r = TownServices.run(S, id, v.slice(4), { passTime, healParty, game: () => window.WorldState.game(), reveal: n => { for (const [a, b] of G.within(S.pos.c, S.pos.r, Math.round(n * SCx))) S.known[K(a, b)] = 1; fogDirty = true; reveal() } });
        if (r.panel === 'collar') { await collarScene() }
        if (r.panel === 'finale') { await finaleScene() }
        if (r.panel === 'dragon') { await dragonScene() }
        if (r.panel === 'bounty' && window.Bounties) { await Bounties.panel(S, id, () => { save(); hudSync() }); Bounties.place(S, world, G); fogDirty = true; save(); hudSync() }
        storyWatch(); for (const m of r.lines) log(m); save(); hudSync();
        /* v98.1335 · TODO §48.13 "ปุ่มบริการเมืองเล่าเป็นฉาก": the result is told in the prologue's cutscene player (this place's backdrop · speakers from the quotes), ✦ notes as toasts — the old text box only when the player is not available */
        if (r.lines.length) { const told = r.lines.filter(m => !/^✦/.test(String(m))), notes = r.lines.filter(m => /^✦/.test(String(m))), pg = told.flatMap(m => window.MainQuests?.pages ? window.MainQuests.pages(m, null) : [{ who: null, text: m }]).filter(x => x && x.text);
          if (pg.length && topCutscene()) { await atDialogue({ town: id, service: v.slice(4) }, () => pageSeq('', pg)); for (const n of notes) toast(n) }
          else await atDialogue({ town: id, service: v.slice(4) }, () => modal('<h2>' + esc(poi.name) + '</h2>' + r.lines.map(m => '<p>' + esc(m) + '</p>').join(''))) }
        if (r.goto) { const tw = world.towns.find(x => x.id === r.goto); if (tw) { S.pos = { c: tw.c, r: tw.r }; S.known[K(tw.c, tw.r)] = 1; fogDirty = true; reveal(); save(); hudSync(); { const p = center(tw.c, tw.r); token.x = p.x; token.y = p.y; follow() } await townVisit(tile(tw.c, tw.r).poi); return } }
      }
      else if (v === 'event' && canWalk && !(walkedEvent && walkedEvent.done) && window.TownEvents?.walkSpec?.(S, id)) { walking = true; continue }   /* v98.1390 · §48.16d: the event button of the town card opens the town map — the event is done there */
      else if (v === 'event') { const here = tile(S.pos.c, S.pos.r), walked = !!(walkedEvent && walkedEvent.done); walkedEvent = null; const lines = await TownEvents.act(S, id, { walked, job: window.Progression?.jobsOf(window.WorldState.game()).job, passTime, battle: () => battle(pickFoe(here), Math.max(.2, G.danger(world, here)), {}) }); for (const m of lines) log(m); if (walked) { for (const m of lines) toast(m) } else if (lines.length) await modal('<h2>' + TownEvents.EVENTS[TownEvents.today(id)?.id]?.icon + ' ' + esc(poi.name) + '</h2>' + lines.map(m => '<p>' + esc(m) + '</p>').join('')) }   /* v98.1390 · §48.16d: done in the town map → the result as toasts, no window */
      else if (v === 'office') { await Offices.panel(S, () => { save(); hudSync() }, id) }   /* v97.68 · T7 offices in other towns */
      else if (v === 'trade') { await ST.tradePanel(id, S, () => { save(); hudSync() }) }
      else if (v === 'land') { for (const m of Estates.tickAll(S)) log(m); const r = await Estates.panel(S, 'town:' + id, poi.name, () => { save(); hudSync() }); if (enterFarm(r)) return; if (r === 'sleep') { const to = S.hour < 8 ? 8 - S.hour : 32 - S.hour; passTime(to); S.hp = S.maxHp; S.fatigue = 0; healParty(1); log('🛏 นอนพักที่บ้านของตัวเองใน ' + poi.name); toast('🛏 พักเต็มอิ่ม · HP เต็ม') } }
      else if (v === 'rumor') { const d = destOf() || world.dests.find(x => !S.done[x.id]); if (d) { const p = G.path(world, tile(S.pos.c, S.pos.r), d); if (p) p.slice(0, 6 * SCx).forEach(x => { for (const [a, b] of G.within(x.c, x.r, SCx)) S.known[K(a, b)] = 1 }); fogDirty = true; reveal(); toast('📜 ข่าวลือ: คนในโรงเตี๊ยมเล่าถึง ' + d.name + ' และวาดทางช่วงแรกให้') } else toast('📜 ช่วงนี้ไม่มีข่าวลือใหม่') }   /* v98.1438 · MA4 (48.16): a result only — a toast over the town card, no window */
      else break;
      save(); hudSync();
    }
    save(); hudSync();
  }

  /* ---------- quest board ---------- */
  async function questBoard() {
    if (busy) return; adoptLeads();
    const heard = world.dests.filter(d => S.leads?.[d.id]);
    if (!heard.length) { say('📜 เรื่องที่ได้ยินมา', ' ยังไม่เคยได้ยินข่าวจุดหมายที่ไหนเลย — คุยกับชาวบ้าน รับเควส ดูกระดานสมาคม หรือเดินสำรวจเอง', 6000); return }   /* v98.1438 · MA4: a bar, not a window */
    const cards = heard.map(d => {
      const p = G.path(world, world.home, d), hours = p.slice(1).reduce((a, x) => a + G.stepCost(tile(x.c, x.r)), 0), dg = Math.min(3, 1 + Math.round(G.dist(world.home, d) / (6 * SCx)));
      return `<div class="wm-q ${S.done[d.id] ? 'done' : ''}"><h3>${esc(d.name)}</h3><div class="meta">${esc(G.BIOME[d.biome].name)} · ห่าง ~${world.real ? kmOf(G.dist(world.home, d)) + ' กม.' : G.dist(world.home, d) + ' ช่อง'} · เดินราว ${Math.ceil(hours / 12)} วัน</div>
        <div class="stars">${'★'.repeat(dg)}${'☆'.repeat(3 - dg)}</div><p style="font-size:13px">“${esc(d.rumor)}”</p><div class="meta">รู้จาก: ${esc(S.leads?.[d.id]?.src || 'ข่าวลือ')} · รางวัล ${d.reward} 💰 · บอส: ${esc(BOSS_NAME[d.boss] || d.boss)}</div>
        <button data-pick="${d.id}" ${S.done[d.id] ? 'disabled' : ''}>${S.done[d.id] ? '✔ สำเร็จแล้ว' : S.dest === d.id ? 'กำลังเดินทาง' : 'รับภารกิจนี้'}</button></div>`;
    }).join('');
    const v = await modal(`<h2>📜 กระดานภารกิจ · ข่าวลือ</h2><p>หมอกดำคลุมทุกทิศ รู้เพียงข่าวลือว่ามีอะไรอยู่ที่ไหน เลือกจุดหมาย แล้วออกจากหมู่บ้านไปเปิดทางเอง — แผนที่จะเผยเฉพาะปลายทางและเส้นทางที่คุณเดินผ่าน</p><div class="wm-quests">${cards}</div>`, [{ label: 'ปิด', value: null, ghost: true }]);
    if (v && world.dests.some(d => d.id === v)) chooseDest(v);
  }
  const BOSS_NAME = { hunger: 'ก้อนหิว', frostQueen: 'ราชินีน้ำแข็งแห่งศาลหิมะ', wolf: 'จ่าฝูงหมาป่า', golem: 'โกเล็มหิน', slime: 'สไลม์ยักษ์', bandit: 'หัวหน้าโจร', kobold: 'หัวหน้าโคโบลด์' };
  /* warm the browser cache with one hidden battle page so the first real fight opens quickly */
  function warm() { if (document.getElementById('wmWarm')) return; const f = document.createElement('iframe'); f.id = 'wmWarm'; f.style.cssText = 'position:fixed;width:2px;height:2px;left:-10px;top:-10px;opacity:0;pointer-events:none;border:0'; f.src = 'battle-field.html?battle=1&embed=1&warm=1'; document.body.append(f); const on = e => { if (e.data?.type === 'agrenor-battle-ready' && e.data.warm) { removeEventListener('message', on); setTimeout(() => f.remove(), 500) } }; addEventListener('message', on); setTimeout(() => f.remove(), 60000) }
  /* v98.295 · a fallen character may be wounded (js/injury.js) — random part, light or heavy; heavy ones mend only in a hospital */
  function woundRoll(key, name, outcome) {
    const I = window.Injury; if (!I) return; const w = I.roll(WS.game(), key, { lose: outcome === 'lose' }); if (!w) return;
    const t = name + ' ' + w.name + (w.lv === 'heavy' ? 'บาดเจ็บหนัก — ต้องไปพักฟื้นที่โรงพยาบาล' : 'บาดเจ็บ — พักสักพักจะหาย'); log('🩹 ' + t); toast('🩹 ' + t); WS.commit();
  }
  async function chooseDest(id) {
    setTimeout(warm, 2500);
    S.dest = id; const d = destOf(); log('รับภารกิจ: ' + d.name); S.leftDay = S.day; ev('journey:start', { dest: d.id, destName: d.name }); save(); fogDirty = true; hudSync();
    busy = true; const p = center(d.c, d.r); cam.tx = p.x; cam.ty = p.y; cam.tz = 1.1 * NEAR; toast('จุดหมาย: ' + d.name); try { await wait(1700); follow(1); await wait(900) } finally { busy = false; hudSync() }
  }

  /* ---------- travel ---------- */
  function clickHex(h) {
    if (busy || modalOpen) return;
    const t = tile(h.c, h.r), k = K(h.c, h.r);
    if (h.c === S.pos.c && h.r === S.pos.r) { const q = sqSpots().find(x => x.c === h.c && x.r === h.r); if (q) { busy = true; playSide(q.step).catch(e => console.warn('[world] side quest', e)).finally(() => { busy = false; hudSync(); save() }); return }
      const m = storyMine(); if (m && m.c === h.c && m.r === h.r) { busy = true; mineFight().catch(e => console.warn('[world] mine', e)).finally(() => { busy = false; hudSync(); save() }); return }   /* fled the fight at the mine: a click on it starts it again */
      /* v98.1718 · standing on a town, a caravan camp or an outpost (left its menu, or stopped there on the way): a click on it opens it again */
      const open = t.poi?.id === 'home' ? arriveHome : t.poi?.town ? () => townVisit(t.poi) : STOPS.has(t.enc?.type) && t.enc.landmark ? () => landmark(t, k) : null;
      if (open) { busy = true; walkGoal = { c: h.c, r: h.r }; open().catch(e => console.warn('[world] town', e)).finally(() => { busy = false; hudSync(); save() }) } return }
    if (G.stepCost(t) === Infinity) { toast(isKnown(k) ? G.BIOME[t.biome].name + ' — ผ่านไม่ได้' : 'ผ่านไม่ได้'); return }
    if (G.dist(S.pos, h) === 1) { walk([S.pos, h]); return }
    if (!isKnown(k)) {   /* v97.94 · into the fog: walk as close as the known land allows, then one step into the unknown */
      const near = Object.values(world.tiles).filter(x => isKnown(K(x.c, x.r)) && G.stepCost(x) < Infinity).sort((a, b) => G.dist(a, h) - G.dist(b, h)).slice(0, 12);
      for (const n of near) { const p = n.c === S.pos.c && n.r === S.pos.r ? [S.pos] : G.path(world, S.pos, n, x => x && isKnown(K(x.c, x.r))); if (!p) continue;
        const into = G.neighbors(n.c, n.r).map(([c, r]) => tile(c, r)).filter(x => x && G.stepCost(x) < Infinity).sort((a, b) => G.dist(a, h) - G.dist(b, h))[0];
        if (into && G.dist(into, h) < G.dist(n, h)) p.push(into); if (p.length > 1) { walk(p); return } }
      toast('ยังไม่มีทางที่รู้จักไปทางนั้น'); return }
    const p = G.path(world, S.pos, h, x => x && isKnown(K(x.c, x.r))); if (!p) { toast('ยังไม่มีทางที่รู้จักไปถึง'); return }
    walk(p);
  }
  let walkGoal = null;   /* v98.1390 · the hex the player clicked (the last of the walk) */
  const meantHere = h => !!walkGoal && walkGoal.c === h.c && walkGoal.r === h.r;
  async function walk(p) {
    busy = true; hudSync(); walkGoal = p[p.length - 1] || null;
    /* v98.1426 · Master Audit ข้อ 16 R2: a step runs fights / windows / crossroads — one error inside used to leave the whole world map "busy" (no click answered) */
    try {
      for (let i = 1; i < p.length; i++) {
        const stop = await step(p[i]); if (stop) break;
        if (S.hp <= 0) break;
      }
    } finally { busy = false; hudSync() }
    save();
  }
  /* one hex: move the token, spend time and food, reveal, then resolve what is there. Returns true to stop an auto-walk. */
  async function step(to) {
    /* v98.1308 · crossing a border (js/realm-rules.js): a post on the road takes a toll; Nuleth at war asks first */
    if (window.RealmRules && realmMap) { const t0 = tile(to.c, to.r), a = realmMap.get(K(S.pos.c, S.pos.r)), b = realmMap.has(K(to.c, to.r)) ? realmMap.get(K(to.c, to.r)) : undefined;
      if (a !== undefined && b !== undefined && a !== b) { const x = RealmRules.crossing(a, b, { road: !!(t0?.road && tile(S.pos.c, S.pos.r)?.road), war: warNow(), free: sideFree(b, to) });
        if (x) {
          if (x.ask) { const v = await modal(`<h2>⚔ แดนข้าศึก</h2><p>${esc(x.msg)}</p>${x.toll ? `<p>ด่านบนถนนเก็บ ${x.toll} 💰 จากคนต่างแดน — ทางป่าไม่มีด่าน แต่มีหน่วยลาดตระเวน</p>` : ''}`, [{ label: 'เข้าไป', value: 'go' }, { label: 'ถอยกลับ', value: null, ghost: true }]); if (v !== 'go') return true }
          if (x.toll) { if ((S.gold || 0) < x.toll) { log('ด่านไม่ให้ผ่าน: ไม่มีค่าผ่าน ' + x.toll + ' 💰'); toast('🏰 ไม่มีค่าผ่านด่าน (' + x.toll + ' 💰) — ลองอ้อมทางป่า'); return true } S.gold -= x.toll; log(x.msg); toast(x.msg); hudSync() }
          else { log(x.msg); toast(x.msg) } } } }
    const t = tile(to.c, to.r), cost = G.stepCost(t), from = center(S.pos.c, S.pos.r), dst = center(to.c, to.r);
    token.walking = true; token.face = dst.x >= from.x ? 1 : -1;
    try { const b = t.biome, sf = b === 'snow' ? 'snow' : /hills|stone|ash|volcano|highland|ruins/.test(b) ? 'stone' : 'grass'; window.Sfx?.play('step-' + sf, { vol: .9 }) } catch (e) { }   /* v98.298 · a footstep per tile */
    const dur = 260 + cost / (G.TIME || 1) * 90, t0 = performance.now();
    await new Promise(res => { const tick = () => { const e = Math.min(1, (performance.now() - t0) / dur); token.x = from.x + (dst.x - from.x) * e; token.y = from.y + (dst.y - from.y) * e; cam.tx = token.x; cam.ty = token.y; if (e < 1) requestAnimationFrame(tick); else res() }; tick() });
    token.walking = false;
    S.prev = { ...S.pos }; S.pos = { c: to.c, r: to.r }; S.steps++; const k = K(to.c, to.r); if (S.trail.at(-1) !== k) S.trail.push(k); if (S.trail.length > 200) S.trail.shift();
    if (window.Bond && S.hour >= 5 && S.hour < 7 && /grass|forest/.test(t.biome) && WS.game()?.village && Bond.daily(WS.game(), 'giftFlower', S.day)) bondGot('giftFlower', 'ฟ้าสาง มีดอกไม้สีฟ้าบานข้างทาง');   /* v98.1784 */
    const wasNight = nightness() > .6;
    passTime((cost + (wasNight ? 1 / SCx : 0)) * sideTime(to));   /* v98.1301 · per-hex amounts are per 12 km: a half-size hex counts half */                                              // walking in the dark is slower
       /* v97.35 · R3 projects */
    /* v95.26 · the heights are cold: walking there tires you faster and eats more */
    if (world.real && (t.biome === 'snow' || t.biome === 'highland')) { const cold = (t.biome === 'snow' ? 1 : .5) * (t.road ? .5 : 1);   /* v98.1693 · a cleared road costs half as much: the new snow covers most of the way north */ S.trek = (S.trek || 0) + cost * cold; if (S.coldDay !== S.day) { S.coldDay = S.day; log('ลมหนาวบนที่สูง เหนื่อยเร็วและหิวไว'); toast('❄ หนาวจัด: เหนื่อยเร็วขึ้น กินเสบียงมากขึ้น') } }
    /* v95.23: a ration lasts 12 hours of walking, not one hex */
    let eat = !t.road && !t.poi; if (world.real) { S.trek = (S.trek || 0) + cost; eat = S.trek >= 12; if (eat) S.trek -= 12 }
    if (eat) { if (S.food > 0) S.food--; else { S.hp = Math.max(1, S.hp - 5); log('เสบียงหมด! หิวโหย −5 HP'); toast('เสบียงหมด −5 HP') } }
    if (S.fatigue >= 80) { S.hp = Math.max(1, S.hp - 2); if (S.fatigue >= 100 || Math.random() < .3) toast('เหนื่อยล้า! ควรพักแรม (−2 HP ต่อช่อง)') }
    reveal(); hudSync(); save();
    const d = destOf();
    if (d && !S.done[d.id] && d.c === to.c && d.r === to.r) { await bossFight(d); return true }
    /* v98.1718 · a town (and home) opens only when it is where the walk was going; a road that runs through it is just walked, told in a caption */
    if (t.poi?.id === 'home' || t.poi?.town) { if (!meantHere(to)) { log('ผ่าน ' + t.poi.name); say('🏘 ' + t.poi.name, 'เดินผ่านไป · คลิกที่เมืองถ้าอยากแวะ', 2600); return false } if (t.poi.town) await townVisit(t.poi); else await arriveHome(); return true }
    const mine = storyMine(); if (mine && mine.c === to.c && mine.r === to.r) { await mineFight(); return true }
    { const q = sqSpots().find(x => x.c === to.c && x.r === to.r); if (q && (!q.quiet || q.secret || walkGoal && walkGoal.c === to.c && walkGoal.r === to.r)) { await playSide(q.step); return true } }   /* v98.1587 */
    if (await plotRaid()) return true;   /* v97.49 · T5 */
    { let tv = null; for (let h = S.hour; h >= S.hour - 4 && !tv; h -= .25) tv = travellers(h).find(x => G.dist(x, to) <= SCx && (S.metTv?.[x.p.id] !== S.day));   /* a step takes hours and they keep walking: crossing their way in that time counts */ if (tv) { await meetTraveller(tv) } }   /* v98.1390 · §48.16b: a word in passing — the walk goes on */   /* v97.90 · W2 */
    { const b = window.Bounties?.at(S, to.c, to.r); if (b) {   /* v97.73 · T3: the wanted one is here */
      const meant = walkGoal && walkGoal.c === to.c && walkGoal.r === to.r;   /* v98.1390 · §48.16b: walked TO the wanted one on purpose = the fight (no window) · only passing through still asks */
      if (meant) await encounterFx('☠ ' + b.name);
      const v = meant ? 'go' : await modal(`<h2>☠ ${esc(b.name)}</h2><div style="display:flex;gap:12px;align-items:center"><img src="${Bounties.picOf(b)}" alt="" style="height:120px;filter:drop-shadow(0 4px 6px #0008)"><div><p>${esc(b.text)}</p><p>ค่าหัว ${b.reward} 💰 · HP ตอนนี้ ${S.hp}/${S.maxHp}</p></div></div>`, [{ label: '⚔ ลงมือ', value: 'go' }, { label: 'ถอยไปก่อน', value: null, ghost: true }]);
      if (v === 'go') { const r = await battle(b.foe, Math.min(1, G.danger(world, t) + .15 * b.tier), b.tier >= 3 ? { boss: true } : {}); if (r === 'win') { const m = Bounties.slain(S, b); log(m); toast(m); save(); hudSync() } }
      return true } }
    if (t.enc && !S.cleared[k]) return await encounter(t, k);
    const night = nightness() > .6, dang = G.danger(world, t);
    /* v95.16 · no battle marks on the map: every step has a chance of an ambush (more in wild/dangerous land and at night, less on a road) */
    S.calm = Math.max(0, (S.calm || 0) - 1);
    const rc = realmCtx(t), rmul = window.RealmRules ? RealmRules.danger(rc) : 1;   /* v98.1308 · safer near a town, riskier on the frontier / in Nuleth at war */
    const odds = Math.min(.42, rmul * (.05 + dang * .24) / SCx * (t.road ? .45 : 1) * (night ? 1.6 : 1) * (VP('watch') ? .75 : 1) * cargoRisk() * (window.Offices && G.dist(S.pos, world.home) <= 4 * SCx ? 1 - .2 * Offices.perk(S, 'watch') : 1) * (1 - .08 * (window.Offices?.perk(S, 'garrison') || 0)) * (1 - (window.Progression?.craft?.('ambush') || 0)) * sideCalm(t));
    if (mine) return false;   /* v98.1580 · the way to the prologue's mine is quiet: its fight waits at the mouth of the cave */
    if (!S.calm && !t.poi && Math.random() < odds) { S.calm = 3 * SCx; log(night ? 'ถูกซุ่มโจมตีกลางดึก!' : 'ถูกซุ่มโจมตี!'); return await battle(blightFoe(t, window.RealmRules ? RealmRules.foe(rc, pickFoe(t)) : pickFoe(t)), dang, { ambush: true }) }
    if (night && Math.random() < .07 / SCx) return await nightEvent(t);
    // A quiet daylight step only. Quests, landmarks, camps and forced fights keep their priority.
    const stop = !night && !S.calm && window.RoadEncounters?.pick(S, t, k, SCx);
    if (stop) {
      const hero = window.HeroVariant?.get?.() === 'female' ? 'S' : 'B';
      const result = await window.RoadEncounters.visit(stop, S, t, k, hero, askScene, revealArea);
      if (result) { log(result); toast(result); hudSync(); save() }
      return true;
    }
    chatter('walk', .35);
    return false;
  }
  /* things that only happen after dark */
  async function nightEvent(t) {
    const d = destOf(), r = Math.random();
    if (r < .4 && d && !S.done[d.id]) { const p = G.path(world, t, d); if (p) p.slice(0, 5 * SCx).forEach(x => S.known[K(x.c, x.r)] = 1); fogDirty = true; log('ดวงไฟวิญญาณนำทาง'); ev('night:wisp', { biome: t.biome }); say('✧ ดวงไฟวิญญาณ', 'แสงสีฟ้าลอยวนอยู่กลางความมืด แล้วค่อย ๆ ล่องไปทางหนึ่ง… หมอกตามทางนั้นจางลงชั่วครู่'); return false }
    if (r < .75) { S.fatigue = Math.min(100, (S.fatigue || 0) + 15); log('เสียงหอนทั้งคืน ไม่ค่อยได้หลับ'); say('🐺 เสียงหอนในความมืด', 'เสียงหอนรอบทิศทำให้ต้องเดินระวังตัวทุกฝีก้าว <b>ความเหนื่อย +15</b>'); hudSync(); return false }
    const gold = Math.round(20 + Math.random() * 30); S.gold += gold; log('พบของมีค่าใต้แสงจันทร์ +' + gold); try { window.Sfx?.play('item-get') } catch (e) { } say('🌙 ประกายใต้แสงจันทร์', `มีบางอย่างสะท้อนแสงจันทร์อยู่ในพงหญ้า — ถุงเหรียญของนักเดินทาง <b>+${gold} 💰</b>`); hudSync(); return false;
  }
  function passTime(h) { S.hour += h; let nd = false; while (S.hour >= 24) { S.hour -= 24; S.day++; nd = true; log('— วันที่ ' + S.day + ' —') } if (nd && window.Estates) for (const m of Estates.tickAll(S)) { log(m); toast(m) } if (nd && window.Offices) for (const m of Offices.settle(S)) { log(m); toast(m) } if (nd && window.Settlements?.councilSettle) for (const m of Settlements.councilSettle()) { log(m); toast(m) } if (nd && window.Bounties) for (const m of Bounties.expire(S)) { log(m); toast(m) } }
  const calmBears = (list, t) => { try { return list.includes('forestBear') && window.SideQuests?.calmNear(WS.game(), world, G, 'forestBear', t) ? list.filter(k => k !== 'forestBear') : list } catch (e) { return list } };   /* v98.1598 · the bears near Odric's hollow, after the shared honey */
  const sideFree = (realm, t) => { try { return !!window.SideQuests?.noToll?.(WS.game(), world, G, realm, t) } catch (e) { return false } }, sideTime = t => { try { return window.SideQuests?.wayTime?.(WS.game(), world, G, t) ?? 1 } catch (e) { return 1 } };   /* v98.1639 · the river chain of Talmir, the new raft landing */
  const sideCalm = t => { try { return window.SideQuests?.calmRoad?.(WS.game(), world, G, t) ?? 1 } catch (e) { return 1 } };   /* v98.1634 · Bodil's long road · the old fort without its leader */
  const pickFoe = t => { const a = calmBears(G.FOES[t.biome] || G.FOES.grass, t); const k = a[Math.floor(Math.random() * a.length)]; return k === 'yeti' && Math.random() < .7 ? 'frostWolf' : k };   /* a yeti is a rare meeting (approved 24 Dec 2026) */

  /* ---------- encounters ---------- */
  /* ---------- v94.03 · event cards from the bag, used out here (they were tied to the old area maps) ---------- */
  const CARD_ENC = { treasureMap: 'oldmap+chest', strangeRune: 'oldmap', oldShrine: 'shrine', willowisp: 'shrine', merchant: 'merchant', hotSpring: 'camp', lostMiner: 'chest', shipwreck: 'chest', fallenCart: 'chest', cursedIdol: 'idol', howl: 'battle:wolf', wanderingKnight: 'battle:bandit' };
  function eventCards() { const bag = WS.game().village.bag || {}, E = window.ADVENTURE_DATA?.EVENT_CARDS || {}; return Object.entries(bag).filter(([k, n]) => n > 0 && E[k] && CARD_ENC[k]).map(([k, n]) => ({ k, n, d: E[k] })) }
  async function useEventCard() {
    if (busy) return; const list = eventCards(); if (!list.length) return;
    const v = await modal(`<h2>🎴 การ์ดเหตุการณ์</h2><p>ใช้การ์ดตรงจุดที่ยืนอยู่ตอนนี้ · ใช้แล้วการ์ดหายไป</p>${list.map(x => `<button data-pick="${x.k}" style="display:block;width:100%;text-align:left;margin:4px 0"><b>${esc(x.d.name)}</b> ×${x.n}<br><small>${esc(x.d.text || '')}</small></button>`).join('')}`, [{ label: 'ปิด', value: null, ghost: true }]);
    if (!v || !CARD_ENC[v]) return; const bag = WS.game().village.bag; bag[v]--; if (bag[v] <= 0) delete bag[v]; WS.commit();
    busy = true; const here = tile(S.pos.c, S.pos.r), kind = CARD_ENC[v], fake = k => ({ ...here, enc: { type: k } }), key = 'card:' + Date.now();
    try {
      if (kind.startsWith('battle:')) await battle(kind.slice(7), G.danger(world, here), {});
      else if (kind === 'oldmap+chest') { await encounter(fake('oldmap'), key + 'a'); await encounter(fake('chest'), key + 'b') }
      else if (kind === 'idol') await encounter(fake(Math.random() < .5 ? 'chest' : 'trap'), key);
      else if (kind === 'camp') await camp(true);
      else await encounter(fake(kind), key);
    } finally { busy = false; delete S.cleared[key]; delete S.cleared[key + 'a']; delete S.cleared[key + 'b']; hudSync(); save() }
  }
  async function encounter(t, k) {
    if (t.enc.landmark) return await landmark(t, k);
    const e = t.enc, dang = G.danger(world, t);
    if (e.type === 'battle') { const r = await battle(e.foe, dang, {}); if (r === 'win') S.cleared[k] = true; return true }
    S.cleared[k] = true; V3?.used(t); let quiet = false;   /* v98.1390 · §48.16b: a told-only event (chest · shrine · old map · trap) does not stop the walk */
    if (e.type === 'chest') {
      const gold = Math.round(15 + Math.random() * 25 + dang * 40), pot = Math.random() < .35; S.gold += gold; if (pot) S.potions++;
      const loot = dropLoot('', t.biome, dang * .5, false, []);   /* + a thing of this land (materials / goods — same table as the fights' drops) */
      log('เปิดหีบ +' + gold + ' 💰' + (pot ? ' +ยา 1' : '') + (loot ? ' · ' + loot : '')); ev('chest:found', { gold, biome: t.biome }); try { window.Sfx?.play('item-get') } catch (e) { } say('🎁 หีบสมบัติ', `ใต้รากไม้มีหีบเก่าถูกฝังไว้ ข้างในมี <b>${gold} เหรียญ</b>${pot ? ' และ <b>ยาฟื้นฟู 1 ขวด</b>' : ''}${loot ? ' · ' + esc(loot) : ''}`); quiet = true;
    } else if (e.type === 'camp') {
      S.cleared[k] = false; V3?.used(t);   /* v98.1390 · §48.16b: the safe camp stays on the map — the walk stops here and ⛺ (bottom bar) camps without the ambush risk / question */
      say('⛺ จุดพักแรมปลอดภัย', 'ซากกองไฟเก่ากับเพิงหินกันลม ที่นี่ปลอดภัยพอจะพักได้หนึ่งคืน · กด <b>⛺ พักแรม</b> ตรงนี้ = ไม่มีใครซุ่มโจมตี', 6000);
    } else if (e.type === 'shrine') {
      revealArea(t.c, t.r, 3); const d = destOf(); let hint = ''; if (d && !S.done[d.id]) { const p = G.path(world, t, d); if (p) { p.slice(0, 7 * SCx).forEach(x => S.known[K(x.c, x.r)] = 1); hint = ' และเห็นทางช่วงต่อไปสู่ ' + d.name } }
      fogDirty = true; log('ศาลเจ้าเผยหมอกรอบตัว' + hint); say('✦ ศาลเจ้าโบราณ', 'คุณจุดเทียนบนแท่นหิน ลมพัดหมอกดำถอยออกไปรอบทิศ' + esc(hint)); quiet = true;
    } else if (e.type === 'oldmap') {
      const d = destOf(); if (d) { revealArea(d.c, d.r, 2); const p = G.path(world, world.home, d); if (p) p.forEach((x, i) => { if (i % 2 === 0) S.known[K(x.c, x.r)] = 1 }) }
      fogDirty = true; log('พบแผนที่เก่า เผยรอบจุดหมาย'); say('📜 แผนที่เก่า', `กระดาษเปื่อยในกระเป๋าของนักเดินทางที่ไม่ได้กลับบ้าน มีเส้นประจาง ๆ ลากไปถึง${d ? ' <b>' + esc(d.name) + '</b>' : 'ที่ใดสักแห่ง'}`); quiet = true;
    } else if (e.type === 'merchant') {
      await merchant();
    } else if (e.type === 'trap') {
      const dmg = Math.round(6 + Math.random() * 8 + dang * 6); S.hp = Math.max(1, S.hp - dmg); document.body.classList.add('wm-shake'); setTimeout(() => document.body.classList.remove('wm-shake'), 420);
      log('กับดัก! −' + dmg + ' HP'); say('⚠ กับดัก!', `กิ่งไม้ดีดขึ้นจากใต้ใบไม้ใส่เต็ม ๆ เสีย <b>${dmg} HP</b>`); quiet = true;
    }
    hudSync(); save(); return !quiet;
  }
  /* ---------- v95.26 · landmarks on the way ---------- */
  const STOPS = new Set(['hamlet', 'outpost']);   /* caravan camps and outposts: places with a menu, on the roads */
  async function landmark(t, k) {
    const e = t.enc, dang = G.danger(world, t); S.lmk = S.lmk || {};
    if (STOPS.has(e.type) && !meantHere(t)) { say((e.type === 'hamlet' ? '🐎 ' : '🚩 ') + e.name, 'เดินผ่านไป · คลิกที่นี่ถ้าอยากแวะพักหรือฟังข่าว', 2600); return false }   /* v98.1718 · only passing through: no window, the walk goes on */
    /* v98.1391 · TODO 48.16 c: roadside places are walked, not clicked. The NEWS is heard on arrival (printed in the same card · no "ฟังข่าว" button) · the tower is climbed and the candle lit the moment you step there (told in the caption) · ruins: walking TO them on purpose goes straight in (passing through still asks) · only real choices keep a window: sleeping / buying / moving on */
    if (e.type === 'hamlet') {
      let news = ''; if (S.lmk[k] !== S.day) { S.lmk[k] = S.day; revealArea(t.c, t.r, 5); const lead = newLead('กองคาราวานที่ ' + e.name); log('ฟังข่าวที่ ' + e.name); news = lead ? 'ข่าวจากทาง มีคนเล่าถึง' + lead.name + ' “' + lead.rumor + '”' : 'ทางแถบนี้ไม่มีอะไรน่ากลัวเป็นพิเศษ ข้าชี้ทางรอบ ๆ ให้แล้ว' }
      for (;;) {   /* v98.1824 · the camp is a table by the fire: food, a bed in the tent and the wagon going north are cards */
        let v = null; const sup = supplies(2, 14, 0, 'ที่ ' + e.name), act = (id, lab, value, go) => ({ one: true, own: 0, price: value, act: { lab, value, go, can: S.gold >= value, fly: 'none' } });
        await stall({ title: e.name, who: { name: 'คนขับเกวียน', role: e.name, src: roadFace('carter') }, room: 'assets/scenes/roads/hamlet.webp', hello: news || 'มานั่งข้างกองไฟก่อน คืนนี้ยังมีที่ว่างในเต็นท์', say: { bought: 'แบ่งกันกินแบ่งกันใช้ ขอบใจ', pick: g => ({ food: 'เสบียงของพวกเราเอง แบ่งให้ได้ไม่มากนัก', rest: 'เต็นท์หลังนั้นยังว่าง ผ้าห่มอยู่ข้างใน', north: 'เกวียนคันนั้นต้องขึ้นเหนือ แต่ช่วงเนินมีโจร ถ้าได้คนไปส่งก็อุ่นใจ' })[g.id] }, note: `เลือด ${S.hp}/${S.maxHp}`,
          goods: () => [...sup.goods(), { id: 'rest', name: 'พักค้างคืน', short: 'ตื่นเช้า เลือดเต็ม', text: 'นอนในเต็นท์จนเช้า เลือดเต็มและหายล้าทั้งทีม', img: 'assets/scenes/roads/hamlet.webp', crop: '430% auto;background-position:0 74%', ...act('rest', 'ค่าที่นอน', 8, 'พักค้างคืน') },
            ...(window.Bond && (S.northDay ?? -99) !== S.day ? [{ id: 'north', name: 'คุ้มกันเกวียน', short: 'มีโจรดักทาง', text: 'เกวียนคันหนึ่งจะขึ้นเหนือ ทางช่วงเนินมีโจรดัก ต้องการคนไปส่ง', img: 'assets/scenes/roads/hamlet.webp', crop: '470% auto;background-position:30% 58%', sign: 'guard', ...act('north', 'ต้องสู้กับโจร', 0, 'ออกไปกับเกวียน') }] : [])],
          buy: (id, n) => { if (id === 'food') return sup.buy(id, n); v = id; window.ShopStall.close(); return 1 } });
        news = '';
        if (v === 'rest') { S.gold -= 8; passTime(S.hour < 8 ? 8 - S.hour : 32 - S.hour); S.hp = S.maxHp; S.fatigue = 0; healParty(1); log('พักที่ ' + e.name); toast('🛏 พักที่ ' + e.name + ' · ฟื้นเต็ม'); ev('rest:inn', { place: e.name }) }
        else if (v === 'north') {   /* v98.1784 · the caravan going north is set upon at the bend; keep it safe and they share their beer */
          S.northDay = S.day; await pageSeq('🐎 ' + e.name, [{ who: null, text: 'เกวียนออกจากค่ายได้ไม่ถึงชั่วโมง โจรก็ลงมาจากเนินข้างทาง' }]); passTime(1);
          const r = await battle('bandit', dang, { ambush: false }); if (r !== 'win') break;
          const got = bondGot('giftBeer', 'คุ้มกันกองคาราวาน'); await pageSeq('🐎 ' + e.name, [{ who: null, text: 'หัวหน้าเกวียนยกถังเล็กลงมาให้ “เบียร์ดำของบ้านข้าเอง ทางใต้ไม่มีขายหรอก ขอบใจที่พาพวกเรามาถึงตรงนี้”' }]); }
        else break; hudSync(); save();
      }
    } else if (e.type === 'outpost') {
      let news = ''; if (S.lmk[k] !== S.day) { S.lmk[k] = S.day; const lead = newLead('ทหารที่ ' + e.name); for (const d of world.dests) if (S.leads?.[d.id]) { const p = G.path(world, t, d); if (p) p.slice(0, 10).forEach(x => S.known[K(x.c, x.r)] = 1) } fogDirty = true; news = `<p>🗨 <b>ข่าวจากทหาร</b> — ${lead ? 'มีข่าวลือเรื่อง <b>' + esc(lead.name) + '</b> “' + esc(lead.rumor) + '”' : 'ทหารชี้ทางช่วงแรกไปยังที่ที่เจ้ากำลังตามหาให้'}</p>` }
      const v = await roadsideModal('outpost',`<h2>🚩 ${esc(e.name)}</h2><p>ด่านไม้ล้อมรั้ว ทหารสองสามคนผลัดกันเฝ้าทาง ที่นี่ปลอดภัยพอให้ได้นั่งพักใต้หลังคา</p>${news}`,
        [{ label: 'พักใต้หลังคา 4 ชม.', value: 'rest' }, { label: 'ไปต่อ', value: null, ghost: true }]);
      if (v === 'rest') { passTime(4); S.fatigue = Math.round(S.fatigue / 2); S.hp = Math.min(S.maxHp, S.hp + Math.round(S.maxHp * .15)); log('พักที่ ' + e.name) }
    } else if (e.type === 'tower') {
      if (S.lmk[k]) { say('🗼 ' + e.name, 'เคยขึ้นมามองแล้ว — เห็นทางรอบ ๆ อยู่แล้ว'); return false }
      S.lmk[k] = 1; passTime(1); revealArea(t.c, t.r, 7); log('มองจาก ' + e.name);
      /* v98.1784 · towers take turns: an eagle's nest on the cliff beside the top, or a cellar nobody has opened */
      const nest = (S.towers = (S.towers || 0) + 1) % 2 === 1, got = bondGot(nest ? 'giftArrow' : 'giftWine', nest ? 'ปีนไปที่รังอินทรี' : 'ลงไปในห้องใต้ดิน');
      say('🗼 ' + e.name, 'ปีนบันไดหินวนขึ้นไปถึงยอด (1 ชม.) มองเห็นไกลรอบทิศ' + (got ? nest ? ' · บนหน้าผาข้างยอดหอมีรังอินทรีร้าง ปีนออกไปเก็บขนมาทำ<b>' + esc(got) + '</b>' : ' · ขาลงเจอประตูห้องใต้ดิน ข้างในมี<b>' + esc(got) + '</b>เหลืออยู่ขวดเดียว' : ''), 5200);
    } else if (e.type === 'shrine') {
      if (S.lmk[k] === S.day) { say('✦ ' + e.name, 'เทียนที่จุดไว้ยังไม่ทันหมด — วันนี้ได้พรไปแล้ว พรุ่งนี้แวะมาใหม่'); return false }
      S.lmk[k] = S.day; S.hp = Math.min(S.maxHp, S.hp + Math.round(S.maxHp * .3)); S.fatigue = Math.max(0, S.fatigue - 20); revealArea(t.c, t.r, 3); log('อธิษฐานที่ศาลริมทาง'); say('✦ ' + e.name, 'จุดเทียนอธิษฐานที่แท่นหินริมทาง — HP +30% หายเหนื่อยบ้าง');
    } else if (e.type === 'ruins') {
      const meant = walkGoal && walkGoal.c === t.c && walkGoal.r === t.r;   /* v98.1391 · walked TO the ruins on purpose = in (↩ in the area map steps back) · only passing through still asks */
      const v = meant ? 'go' : await roadsideModal('ruins',`<h2>🏛 ${esc(e.name)}</h2><p>ซากหินที่ถูกเถาวัลย์กลืน ดูเหมือนข้างในยังมีทางเดินลึกเข้าไป อาจมีของมีค่า… หรือมีอะไรอาศัยอยู่</p>`, [{ label: 'เข้าไปสำรวจ', value: 'go' }, { label: 'ไปต่อ', value: null, ghost: true }]);
      if (v === 'go') {
        const r = await areaExplore({ title: e.name, sub: 'สำรวจซากปรักหักพัง · หาห้องสมบัติให้เจอ', biome: t.biome, seed: world.seed ^ (t.c * 977 + t.r * 131), dang, foes: G.FOES[t.biome] || G.FOES.grass, prize: { gold: Math.round(40 + dang * 120), potion: 1 } });
        if (r === 'done') { S.cleared[k] = true; bondGot('giftRubbing', 'ลอกลายบนผนังห้องสมบัติ'); V3?.used(t); ev('ruins:explored', { place: e.name, biome: t.biome }) }
      }
    }
    hudSync(); save(); return true;
  }
  /* a destination the party has not heard of yet becomes a lead (outposts, caravan camps) */
  function newLead(src) {
    const d = world.dests.filter(x => !S.leads?.[x.id] && !S.done[x.id]).sort((a, b) => G.dist(S.pos, a) - G.dist(S.pos, b))[0]; if (!d) return null;
    try { WS.addLead(d.id, src, false) } catch (e) { } S.leads = S.leads || {}; S.leads[d.id] = { src }; log('ได้ยินเรื่อง ' + d.name); return d;
  }

  /* ---------- v95.26 · area maps: a closer look at one hex (destinations, ruins) ----------
     A small hex field (13 × 9) drawn from the hex's land: the way in on the left, the lair / treasure room on the far right, a few things on
     the way (foes, a chest, an old tablet, a spring) under a short fog. Each step is 15 minutes. Resolves 'win' (boss beaten), 'done' (prize
     taken) or 'left'. */
  /* v98.1818 · o.walk = a place of js/dungeons.js that is really walked in, in 3D (battle-field.html?walk=, js/dungeon-walk.js): whoever is walked up to is the answer, run() of the spot with that id says what it means */
  async function walkPlace(o) {
    const P = Dungeons.get(o.walk), room = P.rooms[0], box = document.createElement('div'); box.className = 'wm-area wm-walk'; busy = true;
    const party = S.party.filter(p => p.hp > 0).map(p => [p.key, p.hp, p.max, 'charge', p.level || 1, 1].join(':')).join(','), fr = document.createElement('iframe'); fr.title = P.name;
    fr.src = 'battle-field.html?' + new URLSearchParams({ battle: 1, embed: 1, r: 7, scene: room.scene, biome: room.biome, poi: room.poi || '', walk: P.id + ':0', run: JSON.stringify({ people: o.people || {} }), m: 'soldier', hhp: S.hp, hmax: S.maxHp, party, noitems: 1, title: '' }) + (window.Progression ? '&' + Progression.battleParam(WS.game()) : '') + (new URLSearchParams(location.search).get('look') ? '&look=' + new URLSearchParams(location.search).get('look') : '');
    const cover = document.createElement('div'); cover.className = 'wait'; cover.innerHTML = (window.MipLoader ? MipLoader.html({ size: '72px', width: '190px' }) : '') + `<b>${esc(P.name)}</b>`; box.append(fr, cover); document.body.append(box); let up = false;
    const to = await new Promise(done => { const on = e => { if (e.source !== fr.contentWindow) return; const t = e.data?.type; if (t === 'agrenor-battle-ready' || t === 'failed3d') { up = true; cover.classList.add('off'); fr.focus() } else if (t === 'agrenor-dungeon') { removeEventListener('message', on); done(e.data.to) } }; addEventListener('message', on); box.__t = { walk: true, busy: () => !up, frame: () => fr } });
    const s = o.spots.find(s => s.id === to) || o.spots.find(s => s.id === 'gate'), v = await s.run(); cover.classList.remove('off'); await wait(260); box.remove(); busy = false; hudSync(); save(); return v.startsWith('finish:') ? v.slice(7) : 'left';
  }
  function areaExplore(o) {
    if (o.walk && window.Dungeons) return walkPlace(o);
    return new Promise(resolve => {
      const rnd = G.rng((o.seed >>> 0) || 7), AW = 13, AH = 9, RAD = 30, AHW = Math.sqrt(3) * RAD, AVS = 1.5 * RAD, KK = (c, r) => c + ',' + r;
      const NBR = [[[1, 0], [-1, 0], [0, -1], [-1, -1], [0, 1], [-1, 1]], [[1, 0], [-1, 0], [1, -1], [0, -1], [1, 1], [0, 1]]];
      const nb = (c, r) => NBR[r & 1].map(([a, b]) => [c + a, r + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < AW && b < AH);
      const cells = {}; for (let r = 0; r < AH; r++) for (let c = 0; c < AW; c++) cells[KK(c, r)] = { c, r, block: o.map ? o.map[r][c] === '#' : rnd() < .22, seed: rnd() };
      const entry = { c: 0, r: 4 }, lair = { c: AW - 1, r: 4 };
      /* carve a winding way in */
      if (!o.map) { let c = 0, r = 4; while (c < AW - 1) { cells[KK(c, r)].block = false; if (rnd() < .65) c++; else r = Math.max(1, Math.min(AH - 2, r + (rnd() < .5 ? -1 : 1))) } cells[KK(lair.c, lair.r)].block = false; for (const [a, b] of nb(lair.c, lair.r)) cells[KK(a, b)].block = false }
      const reach = new Set([KK(0, 4)]), q = [[0, 4]]; while (q.length) { const [c, r] = q.pop(); for (const [a, b] of nb(c, r)) { const x = cells[KK(a, b)]; if (!x.block && !reach.has(KK(a, b))) { reach.add(KK(a, b)); q.push([a, b]) } } }
      for (const k in cells) if (!reach.has(k)) cells[k].block = true;
      const free = [...reach].map(k => cells[k]).filter(x => x.c >= 2 && x.c <= AW - 3);
      for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[free[i], free[j]] = [free[j], free[i]] }
      const spots = {}, kinds = o.kinds ? o.kinds.slice() : ['foe', 'foe', 'chest', rnd() < .5 ? 'lore' : 'spring'];
      if (o.spots) for (const s of o.spots) spots[KK(s.c, s.r)] = { ...s, kind: s.kind || 'event' };   /* v98.1587 · a hand-made place: o.map (9 rows × 13, '#' = rock) + o.spots [{c, r, icon, name, foe, run() → 'gone' | 'back' | 'finish:<v>'}] + o.start */
      else for (const x of free) { if (!kinds.length) break; if (Object.values(spots).some(s => Math.abs(s.c - x.c) + Math.abs(s.r - x.r) < 3)) continue; const kind = kinds.shift(); spots[KK(x.c, x.r)] = { c: x.c, r: x.r, kind, foe: kind === 'foe' ? o.foes[Math.floor(rnd() * o.foes.length)] : null } }
      if (!o.spots) spots[KK(lair.c, lair.r)] = { c: lair.c, r: lair.r, kind: o.boss ? 'lair' : 'prize' };
      const seen = new Set(), look = (c, r) => { for (const k in cells) { const x = cells[k]; if (Math.abs(x.c - c) + Math.abs(x.r - r) <= 3) seen.add(k) } };
      let pos = { ...(o.start || entry) }, prev = null, walking = false, acting = false, done = false; look(pos.c, pos.r); if (o.lit) for (const k in cells) seen.add(k);   /* v98.1679 · o.lit = an open place, nothing hidden */
      /* v98.1682 · things that move with your steps: kind 'mark' = drawn, never entered */
      const live = { drop(id) { for (const k in spots) if (spots[k].id === id) delete spots[k] }, put(id, c, r, x) { this.drop(id); if (!spots[KK(c, r)]) spots[KK(c, r)] = { ...x, id, kind: 'mark', c, r } }, add(s) { spots[KK(s.c, s.r)] = { ...s, kind: s.kind || 'event' } } };
      const pal = PAL[o.biome] || PAL.grass;
      const box = document.createElement('div'); box.className = 'wm-area';
      box.innerHTML = `<canvas></canvas><header><b>${esc(o.title)}</b><small>${esc(o.sub || '')}</small><span class="st"></span><button type="button" class="ghost">↩ ออกจากพื้นที่</button></header><div class="say"></div>`;
      document.body.append(box); busy = true; const IN3 = window.WalkStage && !window.Only3D?.test2d(new URLSearchParams(location.search).get('look') === 'r19');   /* v98.1822 · the page is a real 3D place (js/walk-stage.js, js/stage-walk.js); the drawn hexes below are only what an automated browser clicks on */
      const cvA = box.querySelector('canvas'), gA = cvA.getContext('2d'), st = box.querySelector('.st');
      /* v98.1390 · TODO §48.16a: what a room gives is told in a caption at the bottom of the area (no window to click away) · sayT keeps the newest one */
      const sayEl = box.querySelector('.say'); let sayT = 0, warned = false;
      const say = (html, ms = 3200) => { sayEl.innerHTML = html; sayEl.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => sayEl.classList.remove('on'), ms) };
      let sc = 1, ox = 0, oy = 0;
      /* v98.1670 · the quest panel of the main page lies over the left edge: the map moves right, out from under it (as far as the screen lets it) */
      const questR = () => { try { const e = parent !== window && parent.document.getElementById('storyTracker'), r = e && e.getBoundingClientRect(), f = window.frameElement?.getBoundingClientRect(); return r && r.width && r.left < innerWidth / 3 ? r.right - (f?.left || 0) : 0 } catch (e) { return 0 } };
      const fit = () => { const w = innerWidth, h = innerHeight, d = devicePixelRatio || 1; cvA.width = w * d; cvA.height = h * d; cvA.style.width = w + 'px'; cvA.style.height = h + 'px'; sc = Math.min(w / (AHW * (AW + .5) + 60), (h - 90) / (AVS * (AH - 1) + 2 * RAD + 40)); ox = (w - AHW * (AW + .5) * sc) / 2 + AHW * .5 * sc; ox += Math.max(0, Math.min(questR() + 14 - (ox - AHW * .5 * sc), w - 12 - (ox - AHW * .5 * sc + AHW * (AW + .5) * sc))); oy = 70 + (h - 70 - (AVS * (AH - 1) + 2 * RAD) * sc) / 2 + RAD * sc };
      fit(); addEventListener('resize', fit);
      const ctr = (c, r) => ({ x: ox + (c + .5 * (r & 1)) * AHW * sc, y: oy + r * AVS * sc });
      const ICON = { foe: '⚔', chest: '🎁', lore: '🪨', spring: '💧', lair: '☠', prize: '💎' };
      const status = () => st.textContent = `${S.hp}/${S.maxHp} HP · ${String(Math.floor(S.hour)).padStart(2, '0')}:${String(Math.round((S.hour % 1) * 60)).padStart(2, '0')}` + (o.status?.() || '');
      function frame(now) {
        if (done) return; const d = devicePixelRatio || 1; gA.setTransform(d, 0, 0, d, 0, 0);
        const bg = gA.createLinearGradient(0, 0, 0, innerHeight); bg.addColorStop(0, '#1a1e24'); bg.addColorStop(1, '#07080c'); gA.fillStyle = bg; gA.fillRect(0, 0, innerWidth, innerHeight);
        for (let r = 0; r < AH; r++) for (let c = 0; c < AW; c++) {
          const x = cells[KK(c, r)], p = ctr(c, r); gA.save(); gA.translate(p.x, p.y); gA.scale(sc, sc);
          hexPath(gA, 0, 0, RAD + .6); gA.fillStyle = !x.block && o.road?.(c, r) || pal[(c + r) % 3]; gA.fill(); gA.strokeStyle = 'rgba(0,0,0,.18)'; gA.lineWidth = 1; gA.stroke();
          const R2 = G.rng(((c * 97 + r * 31) ^ (o.seed >>> 0)) >>> 0);
          if (x.block) { if (['forest', 'grass', 'swamp'].includes(o.biome)) { tree(gA, -8, 8, 16, R2); tree(gA, 9, 12, 14, R2) } else if (o.biome === 'snow') { mountain(gA, 0, 14, 30, true) } else { mountain(gA, 0, 14, 28, false) } }
          else if (o.biome === 'swamp' && x.seed < .3) reed(gA, 0, 6, R2);
          gA.restore();
          if (!seen.has(KK(c, r))) { gA.save(); gA.translate(p.x, p.y); gA.scale(sc, sc); hexPath(gA, 0, 0, RAD + 1); gA.fillStyle = 'rgba(5,6,10,.88)'; gA.fill(); gA.restore() }
        }
        for (const k in spots) { if (!seen.has(k)) continue; const s = spots[k], p = ctr(s.c, s.r), bob = Math.sin(now * .004 + s.c) * 3 * sc; gA.save(); gA.fillStyle = s.kind === 'foe' || s.kind === 'lair' || s.foe && s.kind === 'event' ? 'rgba(150,30,25,.85)' : 'rgba(25,30,40,.75)'; gA.beginPath(); gA.arc(p.x, p.y - 8 * sc + bob, 15 * sc, 0, 7); gA.fill(); gA.font = `${18 * sc}px AgThai,system-ui,"Segoe UI Emoji","Apple Color Emoji",sans-serif`; gA.textAlign = 'center'; gA.textBaseline = 'middle'; if (!drawExploreIcon(gA, s.kind, p.x, p.y - 7 * sc + bob, 34 * sc)) gA.fillText(s.icon || ICON[s.kind], p.x, p.y - 7 * sc + bob); if (s.name) { gA.font = `700 ${12 * sc}px VillageThai,system-ui`; gA.lineWidth = 3 * sc; gA.strokeStyle = '#0b0d12'; gA.fillStyle = '#e8d8a8'; gA.strokeText(s.name, p.x, p.y + 20 * sc); gA.fillText(s.name, p.x, p.y + 20 * sc) } gA.restore() }
        const pe = ctr(entry.c, entry.r); gA.save(); gA.font = `700 ${12 * sc}px VillageThai,system-ui`; gA.fillStyle = '#e8d8a8'; gA.textAlign = 'center'; if (!spots[KK(entry.c, entry.r)]?.name) gA.fillText('ทางเข้า', pe.x, pe.y + 26 * sc); gA.restore();
        const pp = ctr(pos.c, pos.r), im = heroImgs[Math.floor(now / 160) % heroImgs.length]; if (im && im.complete && im.naturalWidth) { const h = 70 * sc, w = h * im.naturalWidth / im.naturalHeight; gA.drawImage(im, pp.x - w / 2, pp.y - h + 10 * sc, w, h) } else { gA.fillStyle = '#ffd36a'; gA.beginPath(); gA.arc(pp.x, pp.y - 10, 8, 0, 7); gA.fill() }
        requestAnimationFrame(frame);
      }
      if (!IN3) requestAnimationFrame(frame); status();
      box.__t = { spots, cells, ctr, lair, pos: () => pos, busy: () => walking || acting, cv: cvA, frame: () => fr3, go: (c, r) => go(cells[KK(c, r)]) }; let fr3 = null; if (IN3) fr3 = stage3();   /* tools/e2e-area-explore.cjs */
      if (o.ctx) o.ctx.say = say;
      if (!o.lit) { const K = window.MipName?.scout(WS.game(), Object.values(spots), pos); if (K) { for (const x of K.show) seen.add(KK(x.c, x.r)); say(K.text, 5200) } }   /* v98.1685 · Mip goes with you: what it notices depends on how it is with you */
      const finish = v => { done = true; watch3?.disconnect(); removeEventListener('resize', fit); box.remove(); busy = false; hudSync(); save(); resolve(v) };
      box.querySelector('header button').onclick = () => { if (!walking && !acting && !modalOpen) finish('left') };
      async function arrive(s) {
        const k = KK(s.c, s.r);
        if (s.kind === 'event') { walking = true; const v = await s.run().catch(e => { console.warn('[world] area event', e); return 'back' }) || 'back'; walking = false; if (v.startsWith('finish:')) { finish(v.slice(7)); return } if (v === 'gone') delete spots[k]; else if (v !== 'stay' && prev) pos = { ...prev } }
        else if (s.kind === 'foe') { const r = await battle(s.foe, o.dang, o.roster ? { roster: o.roster } : {}); if (r === 'win') delete spots[k]; else if (prev) pos = { ...prev } }
        else if (s.kind === 'chest') { const gold = Math.round(12 + Math.random() * 20 + o.dang * 40); S.gold += gold; delete spots[k]; const loot = dropLoot('', o.biome, o.dang * .5, false, []); log('พบหีบใน ' + o.title + ' +' + gold + (loot ? ' · ' + loot : '')); if (!WS.game()?.village?.giftFound?.giftBox || Math.random() < .25) bondGot('giftBox', 'ก้นหีบมีของอีกชิ้น'); try { window.Sfx?.play('item-get') } catch (e) { } say(`🎁 หีบเก่า · <b>+${gold} 💰</b>${loot ? ' · ' + esc(loot) : ''}`) }   /* + one thing of this land (materials / trade goods, the same table as the fights' drops) */
        else if (s.kind === 'spring') { S.hp = Math.min(S.maxHp, S.hp + Math.round(S.maxHp * .3)); healParty(.3); delete spots[k]; say('💧 ตาน้ำใส · น้ำเย็นชื่นใจ ทีมฟื้น <b>HP 30%</b>') }
        else if (s.kind === 'lore') { delete spots[k]; say('🪨 <b>ศิลาจารึก</b> · ' + esc(o.loreText || 'ตัวอักษรเก่าเลือนจนอ่านไม่ออก มีเพียงรูปแสงที่แตกออกเป็นหลายสายสลักอยู่ตรงกลาง… เหมือนนิทานที่ผู้เฒ่าเคยเล่า'), 9000); log('อ่านศิลาจารึกใน ' + o.title) }
        else if (s.kind === 'prize') { const P = o.prize || {}; S.gold += P.gold || 0; S.potions += P.potion || 0; delete spots[k]; log('พบห้องสมบัติใน ' + o.title + ' +' + (P.gold || 0)); try { window.Sfx?.play('item-get') } catch (e) { } say(`💎 ห้องสมบัติ · <b>${P.gold || 0} เหรียญ</b>${P.potion ? ' และยาฟื้นฟู ' + P.potion + ' ขวด' : ''} — เดินออกจากที่นี่`, 2600); walking = true; await wait(2400); finish('done'); return }
        /* the lair: walking in IS the choice (the exit button / walking away is the retreat) — a story lair tells its words first, any other starts with the encounter sting */
        else if (s.kind === 'lair') { if (o.boss.before) { walking = true; const go = await o.boss.before().catch(e => { console.warn('[world] area lair', e); return true }); walking = false; if (!go) { if (prev) pos = { ...prev }; hudSync(); status(); return } }   /* v98.1669 · js/deep-mine.js */
          if (o.lairText) await pageSeq('☠ ' + (o.boss.name || o.title), [{ who: null, text: o.lairText }]); else await encounterFx('☠ ' + (o.boss.name || o.title)); const r = await battle(o.boss.foe, 1, { boss: true, scene: typeof o.boss.scene === 'function' ? o.boss.scene() : o.boss.scene, ...(o.roster ? { roster: o.roster } : {}) }); if (r === 'win') { finish('win'); return } if (prev) pos = { ...prev } }
        hudSync(); status();
      }
      cvA.addEventListener('click', e => { let best = null, bd = 1e9; for (const k in cells) { const x = cells[k], p = ctr(x.c, x.r), d = Math.hypot(p.x - e.clientX, p.y - e.clientY); if (d < bd) { bd = d; best = x } } if (best && bd <= RAD * sc) go(best) });
      async function go(best) {
        if (walking || acting || modalOpen || done || !best || best.block || document.querySelector('#vsv.on')) return;
        /* shortest way over walkable cells (unknown cells count as walkable so you can head into the fog) */
        const start = KK(pos.c, pos.r), goal = KK(best.c, best.r);
        /* v98.1587 · go round a spot already in sight when there is another way (a shut passage must not catch you again and again) */
        const find = skip => { const from = new Map([[start, null]]), qq = [[pos.c, pos.r]]; while (qq.length) { const [c, r] = qq.shift(); if (KK(c, r) === goal) break; for (const [a, b] of nb(c, r)) { const kk = KK(a, b); if (from.has(kk) || cells[kk].block || skip && kk !== goal && spots[kk] && spots[kk].kind !== 'mark' && seen.has(kk)) continue; from.set(kk, KK(c, r)); qq.push([a, b]) } } return from };
        let from = find(true); if (!from.has(goal)) from = find(false);
        if (!from.has(goal)) return; const path = []; for (let k = goal; k && k !== start; k = from.get(k)) path.unshift(k);
        walking = true;
        for (const k of path) { const [c, r] = k.split(',').map(Number); prev = { ...pos }; pos = { c, r }; look(c, r); passTime(o.pace || .25); { const q = o.onStep?.(pos, live); status(); await wait(IN3 ? 235 : 170); if (typeof q === 'string' && q.startsWith('finish:')) { walking = false; finish(q.slice(7)); return } if (q === 'stop' && !(spots[k] && spots[k].kind !== 'mark')) { walking = false; save(); return } }   /* v98.1682 · o.onStep: the place answers every step (js/story-walks.js) */ if (!warned && o.boss && !spots[k] && nb(c, r).some(([a, b]) => a === lair.c && b === lair.r)) { warned = true; say('☠ ลมหายใจของบางอย่างดังอยู่ข้างหน้า… <b>' + esc(o.boss.name || o.title) + `</b> · HP ${S.hp}/${S.maxHp} · เดินเข้าไป = สู้ · ↩ ออก = ถอย`, 5000); walking = false; save(); return } if (spots[k] && spots[k].kind !== 'mark') { walking = false; acting = true; try { await arrive(spots[k]) } finally { acting = false } if (done) return; break }   /* v98.1669 · acting: a click while a fight was still opening started a second one on top of it, and the game stood still */ }
        walking = false; save();
      }
      /* v98.1822 · the 3D place: battle-field.html drawn without a fight. It reads where everybody is from here every frame, and sends back the cell that was clicked */
      var watch3; function stage3() {
        const named = Object.values(spots).map(s => WalkStage.look(s).ally).filter(Boolean), have = S.party.filter(p => p.hp > 0), guests = [...new Set([...named, ...(o.cast || [])])].filter(k => !have.some(p => p.key === k)), party = [...have.map(p => [p.key, p.hp, p.max, 'charge', p.level || 1, 1]), ...guests.map(k => [k, 40, 40, 'charge', 1, 1])].map(a => a.join(':')).join(',');
        sessionStorage.setItem(WalkStage.KEY, JSON.stringify(WalkStage.scene(o, cells, spots, pos))); box.classList.add('wm-walk', 'wm-stage'); cvA.hidden = true;
        const fr = document.createElement('iframe'), cover = document.createElement('div'), look = new URLSearchParams(location.search).get('look'); fr.title = o.title; cover.className = 'wait'; cover.innerHTML = (window.MipLoader ? MipLoader.html({ size: '72px', width: '190px' }) : '') + `<b>${esc(o.title)}</b>`;
        fr.src = 'battle-field.html?' + new URLSearchParams({ battle: 1, embed: 1, r: 6, scene: '__walk', biome: 'grass', walk: '@stage', m: 'soldier', hhp: S.hp, hmax: S.maxHp, party, noitems: 1, title: '' }) + (window.Progression ? '&' + Progression.battleParam(WS.game()) : '') + (look ? '&look=' + look : ''); box.prepend(fr, cover); let up = false;
        const on = e => { if (e.source !== fr.contentWindow || up) return; if (e.data?.type === 'agrenor-battle-ready' || e.data?.type === 'failed3d') { up = true; removeEventListener('message', on); const W3 = fr.contentWindow.DungeonWalk; if (W3) { W3.guests = guests; W3.host = { state: () => ({ pos, spots, seen, walking: walking || acting || modalOpen || !!document.querySelector('#vsv.on') }), go: (c, r) => go(cells[KK(c, r)]), toward: (x, y) => { const l = Math.hypot(x, y); let b = null, bk = .55; for (const [c, r] of nb(pos.c, pos.r)) { const q = cells[KK(c, r)], dx = c - pos.c, dy = r - pos.r, k = (dx * x + dy * y) / (Math.hypot(dx, dy) * l); if (!q.block && k > bk) { bk = k; b = q } } if (b) go(b) } } } cover.classList.add('off'); fr.focus() } }; addEventListener('message', on);
        /* a fight covers it: the graphics card rests */
        watch3 = new MutationObserver(() => { const f = !!document.querySelector('#wmBattle'); if (f !== (fr.style.display === 'none')) { fr.style.display = f ? 'none' : ''; if (!f) fr.contentWindow?.dispatchEvent(new Event('resize')) } }); watch3.observe(document.body, { childList: true }); return fr;
      }
    });
  }
  /* v98.1824 · buying on the road and in town = the merchant's stall with cards (js/shop-stall.js) · prices as before · resolves when it is closed */
  const stall = spec => new Promise(done => { closeModal(); modalOpen = true; tipEl.style.display = 'none'; window.ShopStall.open({ coins: () => S.gold, max: 10, ...spec, onClose: () => { modalOpen = false; done() } }) });
  const supplies = (n, food, pot, where) => ({
    goods: () => [{ id: 'food', name: `เสบียง ${n} ห่อ`, short: 'กินตอนเดินทางไกล', text: `เสบียงสำหรับออกเดินทางไกล ซื้อหนึ่งชิ้นได้ ${n} ห่อ`, img: 'assets/cards/item/bread.webp', el: 'fire', sign: 'food', price: food, own: S.food },
      ...(pot ? [{ id: 'pot', name: 'ยาฟื้นฟู', short: 'ฟื้นเลือด 25', text: 'ฟื้นเลือด 25 ใช้ได้ทุกที่', img: 'assets/cards/item/potion.webp', el: 'nature', sign: 'wild', price: pot, own: S.potions }] : [])],
    buy: (id, k) => { const p = id === 'food' ? food : pot; let c = 0; while (c < k && S.gold >= p) { S.gold -= p; if (id === 'food') S.food += n; else S.potions++; c++ } if (c) { log(`ซื้อ${id === 'food' ? 'เสบียง ' + c * n + ' ห่อ' : 'ยาฟื้นฟู ' + c + ' ขวด'}${where}`); hudSync(); save() } return c }
  });
  const roadFace = id => () => `assets/portraits/local/${id}-neutral.webp`;
  function merchant() {
    return stall({ title: 'พ่อค้าเร่', who: { name: 'พ่อค้าเร่', role: 'ค้าขายตามทาง', src: roadFace('trader') }, room: 'assets/scenes/roads/merchant.webp', hello: 'เดินทางไกลถึงนี่เชียว? ของจำเป็นทั้งนั้น ราคามิตรภาพ', say: { bought: 'ขอบใจ เดินทางดี ๆ ล่ะ' }, ...supplies(2, 18, 24, 'จากพ่อค้าเร่') });
  }
  /* camp anywhere on the road: clears fatigue and heals (full with food, a little without); at night you sleep until morning.
     Out in the wild the camp can be attacked — more likely at night and deeper in the fog. A marked safe camp is never attacked. */
  /* v98.1784 · by the fire, before sleep: sit with one of the team (a question of theirs, a hint, a gift) or smoke the meat of today's hunt (js/bond.js). Told in the talk scene with portraits; skipped when there is nothing new */
  const bondWho = k => { if (k !== 'sib') return k; let fem = false; try { fem = window.HeroVariant?.get?.() === 'female' } catch (e) { } return fem ? 'B' : 'S' };
  const bondGot = (id, how) => { const g = WS.game(), n = g && window.Bond?.found(g, id); if (!n) return ''; WS.commit(); log('🎁 ' + how + ' ได้' + n); toast('🎁 ' + n); try { window.Sfx?.play('item-get') } catch (e) { } return n };
  /* v98.1796 · from −5 on a companion with a dark side sits away from the fire (js/bond.js warning) */
  const apart = p => !!window.Bond?.DARK?.[p.key] && Bond.aff(p.key) <= -5;
  /* an event of a companion who was pushed too far waits for the next camp or town (js/bond-dark.js) */
  async function bondEvent(town) { try { const e = window.BondDark?.due(WS.game()); if (!e) return false; await playSide(e, town || ''); return true } catch (e) { console.warn('[world] bond event', e); return false } }
  async function campfire() {
    const BD = window.Bond, g = WS.game(); if (!BD || !g?.village || !window.Mind) return;
    for (let n = 0; n < 4; n++) {
      const team = (S.party || []).filter(p => BD.has(p.key) && p.hp > 0 && !apart(p)), goods = BD.goodsOf(g), day = S.day, name = p => p.name || BD.P[p.key].name;
      const news = p => { const b = BD.of(g, p.key); return { ask: !!BD.question(g, p.key, day), hint: b.clueDay !== day && ['love', 'like', 'hate'].some(k => !b.clues.includes(k) && !b.seen[BD.P[p.key][k]]), gift: goods.length > 0 && b.giftDay !== day } };
      const list = team.map(p => ({ p, n: news(p) })).filter(x => x.n.ask || x.n.hint || x.n.gift), smoke = S.huntDay != null && day - S.huntDay <= 1 && S.food > 0;
      if (!list.length && !smoke) return;
      const v = await askScene('ข้างกองไฟ', { text: 'ไฟติดดีแล้ว ยังไม่ถึงเวลานอน', card: null, options: [...list.map(x => ({ label: 'นั่งข้าง' + name(x.p), hint: x.n.ask ? 'ดูเหมือนมีเรื่องอยากถาม' : x.n.hint ? 'นั่งฟังเขาพูด' : '', value: x.p.key })),
        ...(smoke ? [{ label: 'รมควันเนื้อที่ล่ามาวันนี้', hint: 'ใช้เสบียง 1', value: '#smoke' }] : []), { label: 'นอนพัก', value: null, quiet: true }] });
      if (!v) return;
      if (v === '#smoke') { S.food--; delete S.huntDay; bondGot('giftMeat', 'รมควันเนื้อด้วยไม้สน'); save(); hudSync(); continue }
      const x = list.find(q => q.p.key === v), who = bondWho(v); if (!x) return; let talked = false;
      if (x.n.ask) { const Q = BD.question(g, v, day), i = await askScene(name(x.p), { who, text: Q.q, card: null, options: [...Q.a.map((a, k) => ({ label: a[0], value: 'a' + k })), { label: 'ขอคิดก่อน', value: null, quiet: true }] });
        if (i) { const r = BD.answer(g, v, +i.slice(1), day); talked = true; await pageSeq(name(x.p), [{ who, text: r.line }]); toast(name(x.p) + ' · ' + BD.told(r.d)); log(name(x.p) + ' · ' + BD.told(r.d)) } }
      else if (x.n.hint) { const c = BD.clue(g, v, day); if (c) { talked = true; await pageSeq(name(x.p), [{ who, text: c }]); toast('📖 จดลงสมุดสหายแล้ว') } }
      if (x.n.gift) { const seen = BD.of(g, v).seen, note = { love: 'รักสิ่งนี้', like: 'ชอบ', hate: 'เกลียด', none: 'เฉย ๆ' };
        const id = await askScene(name(x.p), { who, text: talked ? 'ยังไม่นอนหรือ' : 'มานั่งด้วยกันสิ', card: null, options: [...goods.map(q => ({ label: 'ให้' + q.name, hint: 'มี ' + q.n + (note[seen[q.id]] ? ' · ' + note[seen[q.id]] : ''), value: q.id })), { label: 'นั่งเฉย ๆ', value: null, quiet: true }] });
        if (id) { const r = BD.gift(g, v, id, day); await pageSeq(name(x.p), [{ who, text: r.line }]); if (r.ok) { toast(name(x.p) + ' · ' + BD.told(r.d)); log(name(x.p) + ' · ' + BD.told(r.d)) } } }
      WS.commit(); save();
    }
  }
  async function camp(safe) {
    if (busy && !safe) return;
    { const h = tile(S.pos.c, S.pos.r); if (!safe && h?.enc?.type === 'camp') safe = true }   /* v98.1390 · §48.16b: standing on a safe camp spot */
    const here = tile(S.pos.c, S.pos.r), dang = G.danger(world, here), night = nightness() > .5, fed = S.food > 0;
    const risk = safe ? 0 : Math.min(.45, (night ? .24 : .1) * (.5 + dang * 1.5)) * (VP('watch') ? .5 : 1);
    if (!safe) { const v = await modal(`<h2>⛺ พักแรมที่นี่?</h2><p>${night ? 'นอนจนถึงเช้า' : 'พัก 6 ชั่วโมง'} · ${fed ? 'ใช้เสบียง 1 · HP เต็ม' : 'ไม่มีเสบียง · ฟื้น HP แค่ 30%'} · ความเหนื่อยหาย</p><p>โอกาสถูกบุกค่าย <b style="color:#a0281a">${Math.round(risk * 100)}%</b>${night ? ' (กลางคืนเสี่ยงกว่า)' : ''}</p>`, [{ label: '⛺ ตั้งแคมป์', value: true }, { label: 'ยังก่อน', value: null, ghost: true }]); if (!v) return }
    busy = true; hudSync(); if (fed) S.food--;
    try {   /* v98.1426 · Master Audit ข้อ 16 R2 */
    toast('⛺ พักแรม…'); chatter('camp'); await wait(900); busy = false; await bondEvent(); busy = true; for (const p of S.party.filter(p => p.hp > 0 && apart(p))) { say((p.name || 'บรัม') + 'นั่งห่างจากกองไฟ', 'หันหลังให้ทุกคน มองออกไปทางถนน', 5000); log((p.name || 'บรัม') + 'ไม่มานั่งข้างกองไฟกับคนอื่น') } await atDialogue({ location: 'camp' }, campfire);
    const hours = night ? ((30 - S.hour) % 24 || 6) : 6;
    if (Math.random() < risk) {
      passTime(Math.round(hours / 2)); S.hp = Math.min(S.maxHp, S.hp + Math.round(S.maxHp * .25)); S.fatigue = Math.round(S.fatigue / 2); busy = false;
      log('ถูกบุกค่ายกลางดึก!'); ev('camp:ambush', { biome: here.biome }); await battle(pickFoe(here), dang, { ambush: true, camp: true }); busy = true;
      if (S.pos.c === here.c && S.pos.r === here.r && S.hp > 0) { passTime(Math.round(hours / 2)); S.fatigue = 0; log('หลังไล่ศัตรูไปได้ ก็นอนต่อจนพอแรง') }
    } else { passTime(hours); S.fatigue = 0; S.hp = fed ? S.maxHp : Math.min(S.maxHp, S.hp + Math.round(S.maxHp * .3)); healParty(fed ? 1 : .3); log('พักแรม ' + (fed ? 'ทีม HP เต็ม' : 'HP +30%') + ' หายเหนื่อย') }
    reveal();
    } finally { busy = false; hudSync() }
    save();
  }
  /* v98.1387 · NO "walk home" button any more (TODO §42 — going home must not be one click): the way back is to walk, or to spend a พลุเรียกเกวียน (bag item `returnFlare`, bought at the shop / travelling merchant) */
  const flareN = () => { try { return Math.max(0, (WS.game().village.bag || {}).returnFlare || 0) } catch (e) { return 0 } };
  async function useFlare() {
    if (busy || !flareN()) return;
    const v = await modal(`<h2>🎆 พลุเรียกเกวียน</h2><p>ยิงพลุขึ้นฟ้า เกวียนที่ผ่านมาจะพากลับหมู่บ้านเฟิร์นเวลทันที</p><p>พลุจะถูกใช้หมด (เหลืออีก ${flareN() - 1} กระบอก)</p>`, [{ label: 'ยิงพลุ', value: true }, { label: 'ยกเลิก', value: false }]);
    if (!v || !flareN()) return;
    const bag = WS.game().village.bag; bag.returnFlare--; if (bag.returnFlare <= 0) delete bag.returnFlare; WS.commit();
    S.pos = { ...world.home }; const p = center(S.pos.c, S.pos.r); token.x = p.x; token.y = p.y; reveal(); follow(); log('🎆 ยิงพลุเรียกเกวียน — กลับถึงหมู่บ้าน'); await arriveHome();
  }
  async function arriveHome() {
    S.hp = S.maxHp; healParty(1); ev('journey:home', { days: Math.max(1, S.day - (S.leftDay ?? S.day)), destName: destOf()?.name }); S.leftDay = S.day; syncClock(); log('กลับถึงหมู่บ้าน พักฟื้นเต็มที่'); save(); hudSync();
    const left = world.dests.filter(d => !S.done[d.id]).length;
    await modal(`<h2>🏠 หมู่บ้านเฟิร์นเวล</h2><p>ชาวบ้านออกมารับ HP ฟื้นเต็ม · เสบียงเหลือ ${S.food} ห่อ${S.food < 4 ? ' (ซื้อเพิ่มได้ที่ตลาด)' : ''}</p><p>${left ? 'ยังมีข่าวลือรออยู่อีก ' + left + ' แห่งที่กระดานภารกิจ' : 'ทุกข่าวลือถูกพิสูจน์แล้ว — ลองสร้าง “โลกใหม่” ได้'}</p>`);
    if (S.dest && S.done[S.dest]) S.dest = null; hudSync();
    /* v98.1348 · TODO §48.13: a Fernvale crossroad whose person lives in the village (not in the team) does not pop up here — ◆ over them in the village (js/story-quests.js crHome) */
    { const g = WS.game(), C = window.Crossroads; if (g?.village) delete g.village.crHome;
      const e = (() => { try { if (!C || !g) return null; for (const m of C.expire(g, S)) { log(m); toast(m) } return C.pick(g, S, 'fernvale') } catch (x) { return null } })();
      if (e && crHomeOk(e)) { const name = window.VillageLife.P[e.who].name; g.village.crHome = { id: e.id, who: e.who, name }; WS.commit(); save(); log('◆ ' + name + ' อยากคุยกับคุณ — ' + e.title); toast('◆ ' + name + ' อยากคุยกับคุณ · หาเขาในหมู่บ้าน'); return }
      /* v98.1374 · a visitor who is not a villager (granaryAsk's supply soldier, firstRumor's merchant …) or a villager travelling with the team: a traveller waits by the square (crHome.spot) */
      if (e && g?.village) { const name = (e.who && window.VillageLife?.P?.[e.who]?.name) || e.cast || e.title; g.village.crHome = { id: e.id, who: null, spot: true, name }; WS.commit(); save(); log('◆ ' + name + ' รอคุณอยู่ที่ลานกลางหมู่บ้าน — ' + e.title); toast('◆ ' + name + ' รออยู่ที่ลานกลางหมู่บ้าน'); return }
      await crossroadsAt('fernvale') }   /* v98.510 · R4 เฟิร์นเวลยามสงคราม (js/crossroads.js towns:['fernvale']) */
  }
  /* the person waits in the village only when they are a villager who is not travelling with the team */
  function crHomeOk(e) { const k = e?.who; return !!(k && window.VillageLife?.P?.[k] && ![...(S.party || []), ...(S.bench || [])].some(p => p.key === k)) }
  /* the villager was talked to (s.village.crRun): play that crossroad here, then straight back to the village */
  async function crHomeRun() {
    const g = WS.game(), v = g?.village, id = v?.crRun;
    if (v?.sqRun) { const q = [...(window.SideQuests?.villagers(g) || []), ...(window.SideQuests?.desk?.(g) || [])].find(x => x.id === v.sqRun); const spokenAt = v.sqSpokenAt; delete v.sqRun; delete v.sqSpokenAt; WS.commit(); save(); if (q) await playSide(q, 'fernvale', spokenAt); save(); syncClock(); leave('village-town.html'); return }   /* v98.1598 · a side quest of a Fernvale villager */
    if (!id) return; delete v.crRun; delete v.crHome; WS.commit(); save();
    const e = (() => { try { return window.Crossroads?.pick(g, S, 'fernvale') } catch (x) { return null } })();
    if (e && e.id === id) await crossroadsAt('fernvale');
    save(); syncClock(); leave('village-town.html');
  }

  /* ---------- battles (the flat card battle in an iframe) ---------- */
  /* v98.489 · effective boss health (before level scaling) — ก้อนหิว 160 from tools/simulate-hunger.cjs (with its 3 specials): ~65 % first-try win at hero Lv.12 (the story gate), ~40 % at Lv.10, ~87 % at Lv.14 (greedy bot, no items — a real player does better) */
  const BOSS_HP = { hunger: 160, byrexael: 170 };
  const MINIBOSS = { forest: 'gladeStag', swamp: 'bogMother' }, MON_NAME_MINI = { gladeStag: 'เจ้าป่ากวางงาม', bogMother: 'แม่ปลิงบึง' };
  /* v98.1405 · Master Audit: the snow foes were missing here → the frost-shrine boss (base 34) got ×3.8 of its 120 HP (≈456) instead of ≈130 like the other world bosses */
  const MON_HP = { frostQueen: 120, frostWolf: 34, snowKobold: 32, yeti: 70, soldier: 36, blightBeetle: 16, pest: 12, murk: 38, hunger: 150, bandit: 34, fakeCaptain: 34, wolf: 26, slime: 40, kobold: 30, golem: 95, shadowWolf: 44, bat: 22, gull: 26, sporeCap: 28, webSpinner: 30, rockApe: 32, forestBear: 62, charger: 38, iceStag: 48, swampCroc: 52, thornHog: 34, leech: 26, sandCrab: 44, sandCentipede: 40, gladeStag: 100, bogMother: 110, stoneScorpion: 36, wisp: 20, snowOwl: 26 };
  async function battle(foe, dang, o = {}) {
    busy = true; hudSync();
    const here = tile(S.pos.c, S.pos.r), night = nightness() > .6;
    /* after dark: fierce night monsters (shadow wolves in open land, enraged ones elsewhere) */
    const RS = o.resume || null;   /* v98.340 · a fight resumed from the temporary save: the random parts come from the record */
    let fierce = RS ? RS.fierce : false; if (!RS && night && !o.boss && !o.cave && !o.practice && Math.random() < .45) { fierce = true; if (['forest', 'grass', 'snow'].includes(here.biome) && Math.random() < 1 / 3) foe = 'shadowWolf' /* v98.1635 · 45 % → 15 % of the nights (approved 24 Dec 2026) */ }
    /* v98.1325 · area MINIBOSSES (proposal §4, the owner asked for them 24 Nov): deep in a forest / swamp, now and then the group is led by the land's miniboss instead */
    const mini = RS ? RS.mini || null : (!o.boss && !o.scene && !o.roster && !o.n && MINIBOSS[here.biome] && dang > .5 && Math.random() < .07) ? MINIBOSS[here.biome] : null; if (mini) foe = mini;
    const elite = RS ? RS.elite : !o.boss && (!!mini || (dang > .65 && Math.random() < .5)), base = MON_HP[foe] || 34;
    let mult = o.scene ? 1 : o.boss ? Math.round((BOSS_HP[foe] || 130) / base * 10) / 10 : Math.round((1.4 + dang * .8) * (elite ? 1.3 : 1) * (fierce && foe !== 'shadowWolf' ? 1.25 : 1) * 10) / 10;
    if (foe === 'shadowWolf') mult = Math.round((1.1 + dang * .5) * 10) / 10;
    const fs = window.Progression ? Progression.foeScale(Progression.heroLevel(WS.game())) : { hp: 1, atk: 1 };   /* v95.00: monsters grow a little with the hero */
    mult = Math.round(mult * fs.hp * 10) / 10; if (RS) mult = RS.mult;
    let atk = Math.round((fierce ? 1.3 : 1) * fs.atk * 100) / 100, hst = Math.max(20, Math.round(100 - S.fatigue * .6)); if (o.resume) hst = o.resume.hst;
    chatter('fight', .6);
    if (RS) { atk = RS.atk }
    if (!RS) await encounterFx(o.boss || mini ? 'BOSS!' : o.ambush ? 'AMBUSH!' : fierce ? 'NIGHT TERROR!' : 'ENCOUNTER!');
    const fr = document.createElement('iframe'); fr.id = 'wmBattle';
    const title = mini ? 'มินิบอส · ' : (o.boss ? 'บอส · ' : elite ? 'ยอดฝีมือ · ' : '') + (BOSS_NAME[foe] && o.boss ? BOSS_NAME[foe] : '');
    const poi = o.boss ? (destOf()?.id || '') : '';
    /* a group: more monsters deeper in the fog, at night and in ambushes; the boss brings two of the local monsters */
    const n = o.n ? o.n : o.boss ? 3 : Math.max(2, Math.min(5, 2 + Math.round(dang * 2) + (night ? 1 : 0) + (o.ambush ? 1 : 0)));   // a party of four meets 2–5 monsters
    const group = RS ? RS.group.slice() : [foe + '*' + (n > 1 && !o.boss ? Math.round(mult * .85 * 10) / 10 : mult)];
    /* v98.250 · a varied group: kinds not yet in the group come first, no kind appears more than twice, (v98.1635: no more wanderers from other lands) · one yeti at most */
    /* v98.1635 · an ordinary fight: a field with a problem and a team that belongs to it (js/tactic-fields.js). Bosses, minibosses, fixed quest groups, caves, camp raids and the prologue keep the old way */
    const tac = RS || o.boss || o.scene || o.roster || o.n || o.camp || o.cave || o.obj != null || mini || WS.game().village?.story?.tut ? null : window.TacticFields?.plan({ biome: here.biome, foe, n, dang, river: here.river, road: !!here.road, ambush: o.ambush, allowed: calmBears(G.FOES[here.biome] || [], here) }) || null;
    if (tac) for (const k of tac.kinds.slice(1)) group.push(k + '*' + Math.round((1.2 + dang * .6) * (k === 'shadowWolf' ? .8 : 1) * fs.hp * 10) / 10);
    const roster = [...new Set(o.roster || calmBears(G.FOES[here.biome] || G.FOES.grass, here))], used = { [foe]: 1 };
    for (let i = 1; !RS && !tac && i < n; i++) { let cand = roster.slice();
      cand = cand.filter(k => (used[k] || 0) < (k === 'yeti' ? 1 : 2)); if (!cand.length) cand = roster.slice(); cand.sort((a, b) => ((used[a] || 0) - (used[b] || 0)) || (Math.random() - .5));
      const k = cand[0]; used[k] = (used[k] || 0) + 1; group.push(k + '*' + Math.round((1.2 + dang * .6) * (k === 'shadowWolf' ? .8 : 1) * fs.hp * 10) / 10) }
    const party = S.party.filter(p => p.hp > 0).map(p => p.key + ':' + p.hp + ':' + p.max + ':' + (p.order || 'charge') + ':' + (p.level || 1) + ':' + ((p.level || 1) >= CONTROL_LV ? 1 : 0)).join(',');   /* v97.15: Lv.3+ companions are commanded by the player */
    const hp0 = S.hp;   /* v98.41 · for titles: was the win flawless / a close call */
    const fighters = S.party.filter(p => p.hp > 0 && (!window.Injury || Injury.canFight(WS.game(), p.key))), heroQ = window.Progression ? '&' + Progression.battleParam(WS.game()) : '';   /* v95.00: level, weapon, stats → card battle */
    const tut = RS ? '' : (() => { try { const st = WS.game().village.story; const k = st?.tut; if (k) { delete st.tut; WS.commit() } return k ? '&tut=' + k : '' } catch (e) { return '' } })();   /* v97.16: the prologue's first fights coach the player */
    /* v97.22 · battle objectives: a night camp raid → hold the camp banner · an ambush → sometimes break out to the map edge
       · an elite group → bring down its leader · now and then: just hold out. The prologue and bosses always fight to the end. */
    const obj = RS ? RS.obj : o.obj != null ? o.obj : tut || o.boss ? '' : tac ? (elite && n > 2 && Math.random() < .6 ? 'leader' : '') : o.camp ? 'defend:4' : o.ambush && Math.random() < .35 ? 'escape' : elite && n > 2 && Math.random() < .6 ? 'leader' : Math.random() < .15 ? 'survive:5' : '';
    const OBJ_GOLD = { defend: 1.3, escape: .8, leader: 1.25, survive: 1.2 }, OBJ_NAME = { defend: 'ป้องกันค่าย', escape: 'ฝ่าวงล้อม', leader: 'ล้มหัวหน้า', survive: 'ยื้อไว้' };
    fr.src = `battle-field.html?battle=1&embed=1${tut}${obj ? '&obj=' + obj : ''}&r=7&biome=${here.biome}${!tut && !o.boss && dang < .65 ? '&evo=0' : ''}&poi=${poi}&night=${night ? 1 : 0}${o.scene ? '&scene=' + o.scene : ''}${tac ? '&tf=' + tac.tf : ''}&m=${foe}&ms=${encodeURIComponent(group.join(','))}&party=${encodeURIComponent(party)}&hp=${mult}&atk=${atk}&hst=${hst}&hhp=${S.hp}&hmax=${S.maxHp}${heroQ}&title=${encodeURIComponent(title)}`;
    /* v98.340 · remember this fight (the temporary save re-opens it); a resumed one loads the same field from the snapshot's URL */
    { const sn = (() => { try { return JSON.parse(localStorage.getItem('projectA.battleSnap') || 'null') } catch (e) { return null } })(), src0 = RS ? RS.src : fr.src;
      if (!RS) { try { localStorage.removeItem('projectA.battleSnap') } catch (e) { } } else fr.src = (RS.snapOk && sn ? sn.page + sn.search : RS.src) + '&resume=1';
      try { localStorage.setItem('projectA.wmFight', JSON.stringify({ foe, dang, o: { boss: o.boss, ambush: o.ambush, camp: o.camp, scene: o.scene, practice: o.practice, duty: o.duty }, mini, elite, fierce, mult, atk, hst, title, poi, group, obj, src: src0 })) } catch (e) { } }
    /* the shards stay over the screen until the arena inside the frame says it is ready (the village art may take a few seconds the first time) */
    const readyP = new Promise(resolve => { let late; const end = () => { clearTimeout(late); removeEventListener('message', on); resolve() }, wait = () => { clearTimeout(late); late = setTimeout(end, 20000) }, on = e => { const t = e.data?.type; if (t === 'agrenor-battle-ready' && !e.data.warm || t === 'failed3d' && e.source === fr.contentWindow) end(); else if (t === 'agrenor-battle-progress' && e.source === fr.contentWindow) wait() }; addEventListener('message', on); wait() });   /* 20 s without news, not 20 s in all: a 3D place may take longer on a slow line */
    const resP = new Promise(resolve => { const on = e => { if (e.data?.type === 'agrenor-battle') { removeEventListener('message', on); resolve(e.data) } }; addEventListener('message', on) });
    window.VictoryScreen?.fightUI?.(true); document.body.append(fr);
    const wait1 = document.createElement('div'); wait1.className = 'wm-toast'; wait1.style.animation = 'none'; wait1.style.top = '62%'; wait1.style.cssText += ';display:flex;align-items:center;gap:12px;padding:8px 22px 8px 14px;border-radius:22px'; wait1.innerHTML = (window.MipLoader ? MipLoader.html({ size: '56px', width: '150px' }) : '') + '<span>กำลังเตรียมสนามรบ…</span>'; setTimeout(() => { if (fr.isConnected && !wait1.isConnected && !fr.classList.contains('on')) document.body.append(wait1) }, 1400);
    await readyP; wait1.remove(); fr.classList.add('on'); document.querySelectorAll('.wm-enc').forEach(e => setTimeout(() => e.remove(), 350));
    const res = await resP; lastRes = res;
    /* v98.1796 · a companion's dark move costs closeness after the fight, whatever its end (js/bond.js useDark) · not in practice */
    if (!o.practice) for (const k of res.dark || []) { const m = window.Bond?.useDark(WS.game(), k); if (m) { log(m); toast(m) } }
    /* v98.1772 · a practice fight (o.practice): nobody is hurt and no bag card is spent; a loss costs nothing and the hero stays where they are */
    if (o.practice) { res.hp = hp0; res.used = {}; for (const r of res.party || []) { const p = S.party.find(x => x.key === r.key); if (p) r.hp = p.hp } }
    /* v98.1813 · a war job (o.duty, js/war-front.js): the soldiers of the pass drag a beaten team back; wounds stay, no money, experience or goods are lost */
    if (o.duty && res.outcome !== 'win') { S.hp = Math.max(1, Math.round(S.maxHp * .25)); for (const r of res.party || []) { const p = S.party.find(x => x.key === r.key); if (p) p.hp = Math.max(Math.round(p.max * .25), Math.min(p.max, r.hp)) } const bg = WS.game().village.bag ||= {}; for (const [k, n] of Object.entries(res.used || {})) if (n > 0 && bg[k]) { bg[k] = Math.max(0, bg[k] - n); if (!bg[k]) delete bg[k] } }
    if ((o.practice || o.duty) && res.outcome !== 'win') { try { localStorage.removeItem('projectA.wmFight'); localStorage.removeItem('projectA.battleSnap') } catch (e) { } fr.classList.remove('on'); await wait(380); fr.remove(); window.VictoryScreen?.fightUI?.(false); busy = false; hudSync(); save(); return res.outcome }
    try { localStorage.removeItem('projectA.wmFight'); localStorage.removeItem('projectA.battleSnap') } catch (e) { }
    /* v98.996 · a WIN keeps the battle frame under the Victory report (js/victory-screen.js) until its Continue button; every other result closes it now as before */
    const dropFrame = async () => { if (!fr.isConnected) return; fr.classList.remove('on'); await wait(380); fr.remove() };
    /* v98.1387 · being carried home after a defeat costs money (half), experience (30 % of the current level's need — never de-levels) and the hero is hurt for sure unless the roll protects — shown in the defeat report, taken below */
    const penGold = res.outcome === 'lose' ? Math.floor(S.gold / 2) : 0, penXp = res.outcome === 'lose' ? (window.Progression?.loseHeroXp?.(WS.game(), .3, true) || 0) : 0;
    if (res.outcome === 'lose' && window.VictoryScreen) {   /* v98.1019 · the defeat report, over the battle scene, before the "หมดสติ" window */
      const fem = (() => { try { return window.HeroVariant?.get?.() === 'female' } catch (e) { return false } })();
      await VictoryScreen.show({ defeat: true, title, goal: res.goal, kills: res.kills || 0, turns: res.turns, stat: res.stat, notes: ['ถูกพากลับหมู่บ้าน', 'เสียเงิน ' + penGold + ' 💰', 'เสีย EXP ' + penXp + ' แต้ม', 'อาจบาดเจ็บ'],
        members: [{ id: 'hero', name: WS.heroName?.() || 'ตัวเอก', pic: fem ? 'hero-female' : 'hero-male', hp: Math.max(0, res.hp ?? 0), max: S.maxHp, gain: 0 },
          ...(res.party || []).map(x => { const p = S.party.find(q => q.key === x.key); return p && { id: p.key, name: p.name, pic: p.key === 'sib' ? (fem ? 'hero-male' : 'hero-female') : p.key, hp: Math.max(0, x.hp), max: p.max, gain: 0 } }).filter(Boolean)] }) }
    if (res.outcome !== 'win') { await dropFrame(); window.VictoryScreen?.fightUI?.(false) }
    S.hp = Math.max(0, Math.min(S.maxHp, res.hp ?? S.hp));
    /* v98.496 · bag cards spent in the fight leave the real bag */
    { const bg = WS.game().village.bag ||= {}, AD = window.ADVENTURE_DATA?.CONSUMABLES || {}, names = []; for (const [k, n] of Object.entries(res.used || {})) { if (!(n > 0) || !bg[k]) continue; bg[k] = Math.max(0, bg[k] - n); if (!bg[k]) delete bg[k]; names.push((AD[k]?.name || window.ADVENTURE_DATA?.GOODS?.[k]?.name || k) + ' ×' + n) } if (names.length) log('🎒 ใช้การ์ดกระเป๋า: ' + names.join(', ')) }
    for (const r of res.party || []) { const p = S.party.find(x => x.key === r.key); if (p) { p.hp = Math.max(0, r.hp); if (r.order) p.order = r.order; if (p.hp <= 0) { p.hp = Math.round(p.max * .25); log(p.name + ' ล้มในการต่อสู้ ลุกขึ้นมาบาดเจ็บ'); ev('party:ko', { who: p.key, whoName: p.name }); woundRoll(p.key, p.name, res.outcome) } } }
    if ((res.hp ?? 1) <= 0) woundRoll('hero', WS.heroName?.() || 'ตัวเอก', res.outcome);   /* v98.295 · the hero fell: maybe a wound too */
    { const ST = window.Settlements; if (ST && ST.load(S) && (res.outcome === 'lose' || res.outcome === 'flee')) { const lost = ST.loseCargo(S, ST.escorted(S) ? .1 : res.outcome === 'lose' ? .5 : .25); if (lost.length) { log('📦 สินค้าหายระหว่างหนี/พ่ายแพ้: ' + lost.join(' · ')); toast('📦 สินค้าหาย ' + lost.join(' · ')) } } }   /* v97.54 · T6 */
    if (fierce && res.outcome !== 'flee') ev('night:terror', { foe, biome: here.biome });
    if (!o.boss) ev(res.outcome === 'win' ? 'battle:win' : res.outcome === 'flee' ? 'battle:flee' : 'battle:lose', { foe, biome: here.biome });
    else if (res.outcome !== 'win') ev(res.outcome === 'flee' ? 'battle:flee' : 'battle:lose', { foe, biome: here.biome, destName: destOf()?.name });
    /* v98.41 · ฉายา: count the fight, award titles whose hidden condition is now true */
    let TM = {}; try { const T = window.Titles; if (T) { const g0 = WS.game(); { const ev = res.evolved || []; if (ev.length) { T.note(g0, 'evolve', ev.length); const k = ev.filter(e => e.dead).length; if (k) T.note(g0, 'evolveKill', k); window.Chaos?.seen(g0, ev) } } const got = T.battle(g0, { outcome: res.outcome, foe, boss: !!o.boss, elite, night, kills: res.kills || 0, hp0, hp1: S.hp, maxHp: S.maxHp, party: fighters.length, allyDown: (res.party || []).filter(r => r.hp <= 0).length }); TM = T.mods(g0); for (const d of got) { log('🏅 ได้รับฉายา «' + d.name + '» (' + T.TIERS[d.tier].name + ')'); toast('🏅 ฉายาใหม่ «' + d.name + '»'); if (d.tier >= 3) T.reveal(d) } if (got.length) WS.commit() } } catch (e) { }
    if (res.outcome === 'win') {
      /* v98.1814 · half of the foes with a habit were answered the right way (FlatBattle.readOf): more money, experience and class points */
      const RD = res.read?.n ? res.read : null, readM = RD?.full ? { gold: 1.25, xp: 1.2 } : { gold: 1, xp: 1 };
      S.battles++; S.kills += res.kills || 0; const gold = o.boss ? 0 : Math.round((10 + dang * 30 + (elite ? 20 : 0)) * (night ? 1.5 : 1) * (1 + (TM.gold || 0)) * readM.gold * (OBJ_GOLD[obj.split(':')[0]] || 1) * (1 + (window.Progression?.craft?.('pay') || 0) * (warNow() >= 2 ? 2 : 1))); S.gold += gold; S.hp = Math.max(1, S.hp);
      try { const gc = S.guild?.active; if (gc) { const was = (S.kills - (res.kills || 0)) - gc.base, now = S.kills - gc.base; if (was < gc.n && now >= gc.n) { log('📜 งานกิลด์ครบแล้ว: ' + gc.label); say('📜 งานกิลด์ครบแล้ว', 'เดินกลับหมู่บ้านไปที่โต๊ะงานกิลด์ — ◆ สีฟ้าบนหมู่บ้านชี้ทาง ส่งงานรับเงินได้เลย ไม่ต้องกดปุ่ม', 6500) } } } catch (e) { }   /* v98.1391 · 48.16 e */
      if (mini) { log('👑 ล้ม' + (MON_NAME_MINI[mini] || mini) + '!'); try { let w = window; for (let i = 0; i < 4 && w && !w.CardSources; i++) { if (w.parent === w) break; w = w.parent } if (w?.CardSources) await w.CardSources.bossDrop(MON_NAME_MINI[mini]) } catch (e) { } }   /* v98.1325 · a miniboss leaves a card too (its own first: card-sources BOSS_CARD) */
      const loot = dropLoot(foe, here.biome, dang, o.boss, res.evolved); if (loot && (loot.length || Object.keys(loot).length)) window.Sfx?.play('item-get');
      { const hp = window.Offices?.perk(S, 'hunter') || 0; if (hp) { S.food += hp; log('➶ พรานหลวงได้เสบียง +' + hp) } }   /* v97.57 · office perk */
      /* v98.1784 · companions close to the lead, still standing after the fight (js/bond.js): Mil's notes (class points) · Orla's rest (HP) · a beast brought down = meat to smoke by the next fire */
      { const n = window.Progression?.craft?.('rest') || 0; if (n && S.hp > 0 && S.hp < S.maxHp) { const b = S.hp; S.hp = Math.min(S.maxHp, S.hp + n); log('✚ ดูแลแผลหลังศึก HP +' + (S.hp - b)) } }   /* v98.1808 · a Cleric's craft */
      const BA = window.Bond ? Bond.active(S.party.filter(p => p.hp > 0 && fighters.some(f => f.key === p.key))) : {};
      { const n = window.Bond ? Bond.num(BA, 'orla') : 0; if (n && S.hp > 0 && S.hp < S.maxHp) { const b = S.hp; S.hp = Math.min(S.maxHp, S.hp + n); log('ออร์ลา: “พักก่อนนะ” · HP +' + (S.hp - b)) } if (/wolf|charger|Bear|Hog|Ape|yeti/i.test(foe)) S.huntDay = S.day }
      /* v94.06 F2: experience — the hero and the companions who fought */
      let jobRes = null; const P = window.Progression, ch0 = WS.game().village?.character || {}, members = [{ key: 'hero', name: WS.heroName?.() || 'ตัวเอก', lv0: ch0.level || 1, xp0: ch0.xp || 0 }, ...fighters.map(p => { const m = S.party.find(x => x.key === p.key); return m && { key: m.key, name: m.name, lv0: m.level || 1, xp0: m.xp || 0, ref: m } }).filter(Boolean)];
      if (window.Progression) {
        const xp = Math.round(Progression.battleXp({ dang, elite, boss: o.boss, kills: res.kills }) * (VP('drill') ? 1.15 : 1) * (1 + (TM.xp || 0)) * readM.xp), ups = Progression.gainHero(WS.game(), xp);
        { const c = WS.game().village.character; Object.assign(members[0], { gain: xp, lv1: c.level, xp1: c.xp }) }
        log('✦ EXP +' + xp + (ups.length ? ' · เลเวลอัป! Lv.' + ups[ups.length - 1] + ' (HP สูงสุด ' + S.maxHp + ')' : ''));
        if (ups.length) { toast('LEVEL UP! Lv.' + ups[ups.length - 1]); window.Sfx?.play('level-up') }
        for (const p of fighters) { const m = S.party.find(x => x.key === p.key); if (!m) continue; const u = Progression.gainAlly(m, Math.round(xp * .8)); if (u.length) log(m.name + ' เลเวลอัป Lv.' + u[u.length - 1] + ' (HP ' + m.max + ')'); const mm = members.find(x => x.ref === m); if (mm) Object.assign(mm, { gain: Math.round(xp * .8), lv1: m.level, xp1: m.xp }) }
        jobRes = Progression.gainJob ? Progression.gainJob(WS.game(), Math.round(xp * .7 * (1 + (window.Bond ? Bond.num(BA, 'mil') : 0) / 100))) : null;   /* v97.18: job points */
        /* v98.1780 · the companions' classes grow too (80 % of the lead's points, like their experience) */
        if (Progression.personOf) { const G0 = WS.game(), tell = (name, who, r) => { if (!r?.ups?.length) return; const J = Progression.jobNow(who), at = Progression.RANK_TH[r.rank] + ' Lv.' + r.ups[r.ups.length - 1]; if (name) log(name + ' · ' + J.name + ' · ' + at); if (r.full) { const say = (name || 'คุณ') + (r.rank < 2 ? ' วางการ์ดคลาสใบที่ ' + (r.rank + 2) + ' ได้แล้ว ที่หน้าอาชีพ' : ' ถึง Master Lv.10 แล้ว'); toast('⬆ ' + say); log(say) } };
          tell('', G0, jobRes); for (const p of fighters) { const who = Progression.personOf(G0, p.key); if (who) tell(p.name, who, Progression.gainJob(who, Math.round(xp * .56))) } }
        WS.commit();
      }
      chatter('win', .7);
      if (!o.boss && /bandit/.test(foe)) window.Factions?.add('village', 1, 'ปราบโจรป่า');   /* v97.41 · T2 */
      log('ชนะ' + (o.boss ? 'บอส' : '') + '! ' + (gold ? '+' + gold + ' 💰' : '') + (loot ? ' · ' + loot : ''));
      if (RD?.full) log('อ่านทางขาด ' + RD.read + '/' + RD.n + ' ตัว · เงิน +25% · EXP +20%');
      if (P) await results({ notes: RD ? [RD.full ? 'อ่านทางขาด ' + RD.read + '/' + RD.n + ' · เงิน +25% EXP +20%' : 'อ่านทางได้ ' + RD.read + '/' + RD.n + ' · ครบ ' + RD.need + ' ตัวได้โบนัส'] : [], goal: res.goal, stat: res.stat, turns: res.turns, title: (obj ? '🎯 ' + OBJ_NAME[obj.split(':')[0]] + ' สำเร็จ' + (title ? ' · ' : '') : '') + title, gold, loot: loot ? loot.split(' · ') : [], kills: res.kills || 0, members: members.filter(m => m.gain != null), heroNeed: P.heroNeed, allyNeed: P.allyNeed, job: jobRes && jobRes.id !== 'adventurer' ? { ...P.JOBS[jobRes.id], ...P.jobNow(WS.game()), rank: P.RANK_TH[jobRes.rank], ups: jobRes.ups, full: jobRes.full, max: P.JOB_MAX } : null });
      else toast('VICTORY! ' + (gold ? '+' + gold + ' 💰' : '') + (loot ? ' · ' + loot : ''));
      await dropFrame(); window.VictoryScreen?.fightUI?.(false);
    } else if (res.outcome === 'flee') {
      log('หนีออกมาได้'); if (S.prev) { S.pos = { ...S.prev }; const p = center(S.pos.c, S.pos.r); token.x = p.x; token.y = p.y; reveal() } S.hp = Math.max(1, S.hp);
    } else {
      const lost = penGold; S.gold -= lost; const xpLost = window.Progression?.loseHeroXp?.(WS.game(), .3) || 0; S.hp = Math.ceil(S.maxHp / 2); healParty(.5); S.pos = { ...world.home }; const p = center(S.pos.c, S.pos.r); token.x = p.x; token.y = p.y; reveal(); follow();
      if ((res.hp ?? 1) > 0) woundRoll('hero', WS.heroName?.() || 'ตัวเอก', 'lose');   /* the hero is carried home: maybe hurt (a fall in the fight already rolled above) */
      log('พ่ายแพ้… ถูกพากลับหมู่บ้าน เสีย ' + lost + ' 💰' + (xpLost ? ' · เสีย EXP ' + xpLost : '')); WS.commit();
      say('💀 หมดสติ', ` พรานพาคุณกลับถึงหมู่บ้าน · เสีย <b>${lost} เหรียญ</b>${xpLost ? ` · เสีย <b>${xpLost} EXP</b>` : ''} · อาจมีแผลติดตัว (ดูที่ห้องพยาบาล) — ทางที่เคยเดินยังจำได้`, 8000);   /* v98.1438 · MA4 (48.16): the defeat report (VictoryScreen) already showed the fight — the carry-home is a bar, not one more window */
    }
    busy = false; hudSync(); save(); return res.outcome;
  }
  /* ---------- v97.09 · victory results (console style): gold and drops pop in, then each fighter's EXP bar fills, level-ups flash.
     Click / Enter / Space skips the animation, then closes. ---------- */
  const CONTROL_LV = 3;   /* v97.15 · a companion at this level fights under the player's command (B14) */
  function chime(notes, vol = .05) { try { const A = chime.a ||= new (window.AudioContext || window.webkitAudioContext)(); notes.forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(), t0 = A.currentTime + i * .09; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .5); o.connect(g).connect(A.destination); o.start(t0); o.stop(t0 + .55) }) } catch (e) { } }
  function results(r) {
    if (window.VictoryScreen) {   /* v98.996 · the shared Victory report, over the battle scene */
      const fem = (() => { try { return window.HeroVariant?.get?.() === 'female' } catch (e) { return false } })();
      return VictoryScreen.show({ notes: r.notes, title: r.title, goal: r.goal, kills: r.kills, turns: r.turns, gold: r.gold, loot: r.loot, job: r.job, stat: r.stat,
        members: r.members.map(m => { const p = m.key === 'hero' ? null : S.party.find(x => x.key === m.key);
          return { id: m.key, name: m.name, pic: m.key === 'hero' ? (fem ? 'hero-female' : 'hero-male') : m.key === 'sib' ? (fem ? 'hero-male' : 'hero-female') : m.key, hp: m.key === 'hero' ? S.hp : (p?.hp ?? 0), max: m.key === 'hero' ? S.maxHp : (p?.max ?? 0),
            gain: m.gain, lv0: m.lv0, lv1: m.lv1, xp0: m.xp0, xp1: m.xp1, needFn: m.key === 'hero' ? r.heroNeed : r.allyNeed,
            upNote: m.key === 'hero' ? (m.lv1 > m.lv0 ? 'ได้แต้มสเตตัส +' + (m.lv1 - m.lv0) * 2 : '') : (m.lv0 < CONTROL_LV && m.lv1 >= CONTROL_LV ? '🎮 ปลดล็อก: สั่ง ' + m.name + ' เองได้ในการต่อสู้' : '') } }) });
    }
    if (!document.getElementById('wmResCss')) { const s = document.createElement('style'); s.id = 'wmResCss'; s.textContent = `
      .wm-res{position:fixed;inset:0;z-index:80;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 40%,#1d2a1fcc,#05080de8);animation:wmResIn .35s ease both;font-family:VillageThai,"Noto Sans Thai",system-ui,sans-serif}
      .wm-res .box{width:min(560px,92vw);padding:22px 24px;border-radius:16px;background:linear-gradient(#f3e6c6,#e2cfa2);color:#3a2a14;box-shadow:0 24px 60px #000c;text-align:center}
      .wm-res .ttl{font:900 40px/1 AgThai,Georgia,serif;letter-spacing:.12em;color:#9a5a12;text-shadow:0 2px 0 #fff8,0 0 24px #ffcf6a;animation:wmResT .6s cubic-bezier(.2,1.6,.4,1) both}
      .wm-res .sub{margin:6px 0 12px;color:#6a5030;font-size:14px}
      .wm-res .loot{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:14px}.wm-res .loot span{padding:5px 10px;border-radius:999px;background:#fff7;border:1px solid #b08a4a66;font-size:13.5px;animation:wmResPop .4s cubic-bezier(.2,1.6,.4,1) both}
      .wm-res .m{display:grid;grid-template-columns:92px 54px 1fr 74px;gap:8px;align-items:center;text-align:left;margin:7px 0;font-size:14px}.wm-res .m b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .wm-res .lv{font-weight:700;color:#5a3a10;font-variant-numeric:tabular-nums}.wm-res .lv.up{color:#c0400a;animation:wmResPop .5s cubic-bezier(.2,1.8,.4,1)}
      .wm-res .xp{height:10px;border-radius:6px;background:#00000024;overflow:hidden}.wm-res .xp i{display:block;height:100%;background:linear-gradient(90deg,#d8a030,#ffe08a);border-radius:6px;transition:width .55s ease}
      .wm-res .g{color:#7a5a20;font-size:12.5px;text-align:right;font-variant-numeric:tabular-nums}.wm-res .lvup{grid-column:1/-1;color:#c0400a;font-weight:800;font-size:13px;animation:wmResPop .5s both}
      .wm-res .go{margin-top:14px;color:#8a7050;font-size:12.5px;opacity:0;transition:opacity .4s}.wm-res .go.on{opacity:1}
      @keyframes wmResIn{from{opacity:0}}@keyframes wmResT{from{opacity:0;transform:scale(1.8)}}@keyframes wmResPop{from{opacity:0;transform:scale(.4)}}
      @media (prefers-reduced-motion:reduce){.wm-res,.wm-res *{animation:none!important;transition:none!important}}`; document.head.append(s) }
    return new Promise(res => {
      const d = document.createElement('div'); d.className = 'wm-res'; let skip = false, ready = false;
      const need = m => m.key === 'hero' ? r.heroNeed(m.lv) : r.allyNeed(m.lv);
      d.innerHTML = `<div class="box"><div class="ttl">VICTORY</div><div class="sub">${esc(r.title || 'ชนะการต่อสู้')}</div>
        <div class="loot">${[r.gold ? '💰 +' + r.gold : '', ...r.loot, r.kills ? '⚔ ล้มศัตรู ' + r.kills : ''].filter(Boolean).map((x, i) => `<span style="animation-delay:${.35 + i * .12}s">${esc(x)}</span>`).join('')}</div>
        <div class="ms">${r.members.map((m, i) => `<div class="m" data-i="${i}"><b>${esc(m.name)}</b><span class="lv">Lv.${m.lv0}</span><div class="xp"><i style="width:${Math.min(100, m.xp0 / (m.key === 'hero' ? r.heroNeed(m.lv0) : r.allyNeed(m.lv0)) * 100)}%"></i></div><span class="g">+${m.gain} EXP</span></div>`).join('')}</div>
        ${r.job ? `<div class="m job"><b>${r.job.icon} ${esc(r.job.name)}</b><span class="lv${r.job.ups.length ? ' up' : ''}">${esc(r.job.rank)} Lv.${r.job.lv}</span><div class="xp"><i style="width:${r.job.lv >= r.job.max ? 100 : Math.min(100, r.job.jp / r.job.need * 100)}%;background:${r.job.col}"></i></div><span class="g">${r.job.ups.length ? 'อาชีพเลเวลอัป!' : 'แต้มอาชีพ'}</span></div>` : ''}
        <div class="go">คลิก หรือกด Enter เพื่อไปต่อ</div></div>`;
      document.body.append(d); chime([523, 659, 784, 1047], .06);
      const close = () => { if (!ready) { skip = true; return } removeEventListener('keydown', key, true); d.remove(); res() };
      const key = e => { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); close() } };
      d.onclick = close; addEventListener('keydown', key, true);
      const pause = ms => skip ? Promise.resolve() : wait(ms);
      (async () => {
        await pause(700);
        for (const [i, m] of r.members.entries()) { const row = d.querySelector(`.m[data-i="${i}"]`), bar = row.querySelector('i'), lv = row.querySelector('.lv'); m.lv = m.lv0;
          while (m.lv < m.lv1) { bar.style.width = '100%'; await pause(560); m.lv++; lv.textContent = 'Lv.' + m.lv; lv.classList.remove('up'); void lv.offsetWidth; lv.classList.add('up'); chime([659, 880, 1175], .07);
            if (!row.querySelector('.lvup')) row.insertAdjacentHTML('beforeend', `<div class="lvup">LEVEL UP! → Lv.${m.lv1}${m.key === 'hero' ? ' · ได้แต้มสเตตัส +' + (m.lv1 - m.lv0) * 2 : m.lv0 < CONTROL_LV && m.lv1 >= CONTROL_LV ? ' · 🎮 ปลดล็อก: สั่ง ' + m.name + ' เองได้ในการต่อสู้' : ''}</div>`);
            bar.style.transition = 'none'; bar.style.width = '0%'; void bar.offsetWidth; bar.style.transition = '' }
          bar.style.width = Math.min(100, m.xp1 / need(m) * 100) + '%'; await pause(380) }
        ready = true; d.querySelector('.go').classList.add('on'); if (skip) { skip = false }
      })();
    });
  }
  async function encounterFx(text, kind) {
    const d = document.createElement('div'); d.className = 'wm-enc'; d.innerHTML = Array.from({ length: 8 }, (_, i) => `<i style="top:${i * 12.5}%;animation-delay:${(i % 2 ? .06 : 0) + i * .03}s"></i>`).join('') + `<b>${esc(text)}</b>`;
    try { window.Sfx?.encounter?.(kind || (/BOSS|☠/.test(text) ? 'boss' : /AMBUSH/.test(text) ? 'ambush' : /NIGHT/.test(text) || nightness() > .6 ? 'night' : '')) } catch (e) { }   /* v98.1236 · the exciting encounter sting · v98.1467 its kind */
    document.body.append(d); await wait(1150);
  }
  async function bossFight(d) {
    /* v98.1390 · TODO §48.16a: no "attack / retreat" window — stepping on the place walks you into its area; ↩ in the area (or turning back before the lair) is the retreat */
    toast('☠ ' + d.name + ' · ' + (BOSS_NAME[d.boss] || d.boss) + ' อยู่ลึกเข้าไป');
    /* v95.26: the destination is an area map — walk in past its guards to the lair */
    const r = await areaExplore({ title: d.name, sub: 'ลึกเข้าไปคือที่อยู่ของ ' + (BOSS_NAME[d.boss] || d.boss), biome: d.biome, seed: world.seed ^ 0x5eed ^ (d.c * 131 + d.r), dang: Math.max(.5, G.danger(world, d)), foes: G.FOES[d.biome] || G.FOES.grass, boss: { foe: d.boss, name: BOSS_NAME[d.boss] || d.boss } });
    if (r !== 'win') { if (r === 'left' && S.prev) { S.pos = { ...S.prev }; const p = center(S.pos.c, S.pos.r); token.x = p.x; token.y = p.y; reveal(); hudSync() } return }
    S.done[d.id] = true; S.gold += d.reward; ev('boss:win', { dest: d.id, destName: d.name, biome: d.biome }); revealArea(d.c, d.r, 2); log('พิชิต ' + d.name + '! +' + d.reward + ' 💰'); save(); hudSync();
    /* v95.10 · F3: a boss leaves a card the hero does not own yet (js/card-sources.js in the game page) */
    try { let w = window; for (let i = 0; i < 4 && w && !w.CardSources; i++) { if (w.parent === w) break; w = w.parent } if (w?.CardSources) await w.CardSources.bossDrop(BOSS_NAME[d.boss] || d.boss) } catch (e) { }
    bossGear(); save();
    toast('🏆 พิชิต ' + d.name + ' · +' + d.reward + ' 💰 · ข่าวลือกลายเป็นตำนาน');   /* v98.1390 · §48.16a: the fight's own victory screen already showed the rewards — no second window; the player walks on or home (🏠) themselves */
  }

  /* ---------- start ---------- */
  load(); resize(); paint();
  { const p = center(S.pos.c, S.pos.r); token.x = p.x; token.y = p.y; cam.x = p.x; cam.y = p.y; cam.z = IN3D ? 1.9 : innerWidth < 700 ? .9 : 1.25 }
  try { if (window.Bounties) { for (const m of Bounties.expire(S)) log(m); Bounties.place(S, world, G); save() } } catch (e) { }   /* v97.73 · bounties get their hex */
  sqReveal(); setTimeout(bossGear, 1500); hudSync(); requestAnimationFrame(frame); if (IN3D) start3d().catch(e => window.World3D.fail(e));
  /* v98.340 · temporary save: the world map was left in the middle of a fight → open the same fight again at the saved moment (js/resume.js sets the flag) */
  try { if (sessionStorage.getItem('projectA.wmResume') === '1') { sessionStorage.removeItem('projectA.wmResume'); const rec = JSON.parse(localStorage.getItem('projectA.wmFight') || 'null'), sn = JSON.parse(localStorage.getItem('projectA.battleSnap') || 'null');
    if (rec) setTimeout(() => battle(rec.foe, rec.dang, { ...rec.o, resume: { ...rec, snapOk: !!sn } }), 1500) } } catch (e) { }
  setInterval(() => { try { adoptLeads() } catch (e) { } }, 2500);
  setTimeout(() => { crHomeRun().catch(() => { }) }, 900);   /* v98.1348 · §48.13 Fernvale crossroad asked for from the village */
  window.WorldMap = { _bondEvent: bondEvent, _battle: (f, d, o) => battle(f, d, o), _campfire: () => atDialogue({ location: 'camp' }, campfire), goSide: id => { const q = sqSpots().find(x => x.id === id); if (!q) return false; clickHex({ c: q.c, r: q.r }); return true }, sideSpots: () => sqSpots(), goTown: tid => { const tw = tid === 'fernvale' ? world.home : (world.towns || []).find(t => t.id === tid); if (!tw) return false; clickHex({ c: tw.c, r: tw.r }); return true }, travellers: () => travellers().map(t => ({ id: t.p.id, name: t.p.name, c: t.c, r: t.r, dir: t.dir })), results, chatter, townVisit, landPanel, hudSync: () => hudSync(), area: o => areaExplore(o), revealAll: () => { for (const k in world.tiles) S.known[k] = 1; fogDirty = true }, state: () => S, world: () => world, arriveHome: () => arriveHome(), step: h => clickHex(h), goal: () => { const d = guideOf() || destOf(); return d && !S.done[d.id] ? { id: d.id, name: d.name, c: d.c, r: d.r } : null }, modal: () => !!modalOpen, questBoard, chooseDest, busy: () => busy, center, view3d: () => V3, cam };
})();