// A sub-map in 3D (village-place.html) · 23 Dec 2026: R20, and the way every computer opens it. LAYOUT lists the places that have a 3D room; the others stay 2D.
// User: the insides of places are remade in 3D, every piece set down where the 2D layout had it; the two far walls stand full height, the two near
// ones are cut low and change over when the view turns; characters and HUD stay 2D (22 Dec) · all insides at R20 (23 Dec).
//
// The page keeps all its rules (walking, services, vendors, villagers, saves). This file swaps what is DRAWN and hands the page the tidied
// layout (js/town3d/insides/<id>.json). The page asks window.Place3D for: blocked(u,v) · adopt(M) · frame(t, dt), and PLACE_VIEW for the projection.
// Anything that fails here (no WebGL, a missing model, 90 s of loading) puts the 2D map back.
import { openInside } from './town3d/inside.js';
import { makeCompass } from './town3d/compass.js';

if (!document.querySelector('link[href*="hud-art.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/hud-art.css'; document.head.append(l) }   // compass buttons
const P3 = window.Place3D, LAYOUT = { market: 'market-fernvale', forge: 'forge-fernvale', home: 'home-fernvale', guild: 'guild-fernvale', inn: 'inn-fernvale', temple: 'temple-fernvale', shop: 'shop-fernvale' };
const params = new URLSearchParams(location.search);

/** Blocked cells of one piece, turned with it. */
function footprint(o, size) {
  const turned = Math.abs(Math.round((o.rot || 0) / 90)) % 2, [a, b] = turned ? [size[1], size[0]] : size;
  return { u0: o.u - a / 2, u1: o.u + a / 2, v0: o.v - b / 2, v1: o.v + b / 2 };
}

async function start() {
  const L = await fetch(`js/town3d/insides/${LAYOUT[PLACE]}.json`).then(r => r.json());
  const canvas = document.createElement('canvas'); canvas.id = 'world3d'; canvas.style.cssText = 'position:fixed;inset:0;z-index:-1'; cv.before(canvas); cv.style.background = 'none';
  const nightNow = () => { const m = window.DayLight?.minutes?.() ?? 720; return m >= 1200 || m < 300 ? 1 : m >= 1080 ? (m - 1080) / 120 : m < 390 ? 1 - (m - 300) / 90 : 0 };   // the town's clock (village-3d.html)
  const room = await openInside(canvas, L, { night: nightNow(), keep: params.has('shot') });
  if (gaveUp) return;

  // ---- what blocks the way ----
  const F = L.floor, blocks = [...L.stations, ...(L.solid || []), ...L.props.filter(o => L.sizes[o.model])].map(o => footprint(o, o.size || L.sizes[o.model]));
  P3.boxes = blocks;
  P3.blocked = (u, v) => u < -F.w + 0.35 || u > F.w - 0.35 || v < -F.d + 0.35 || v > F.d + 0.65 || blocks.some(r => u > r.u0 - 0.2 && u < r.u1 + 0.2 && v > r.v0 - 0.2 && v < r.v1 + 0.2);

  // ---- the page's map, with the tidied places ----
  P3.adopt = m => {
    m.exit = { ...L.exit };
    m.stations = L.stations.map(q => {
      const s = m.stations.find(x => x.id === q.id) || {}, f = footprint(q, q.size), vendor = s.vendor && q.vendor ? { ...s.vendor, du: q.vendor[0] - q.u, dv: q.vendor[1] - q.v, face: q.face } : undefined;
      return { id: q.id, name: s.name, actions: s.actions || [], vendor, art: s.art, width: s.width, fo: 1, u: q.u, v: q.v, w: (f.u1 - f.u0) / 2, d: (f.v1 - f.v0) / 2, door: { du: q.door[0] - q.u, dv: q.door[1] - q.v } };
    });
    m.props = []; m.floor = { ...m.floor, w: F.w, d: F.d, fence: null, walls: false };
  };

  // ---- the view: project() / inv() of the page go through this. The page keeps its flat 2:1 map for where the camera is (pan, zoom, following the
  // hero) = flat(); what is seen on screen goes through the room's real camera = project() / inv(). Both agree at the point looked at.
  const [CU, CV] = L.center, NAMES = { SE: [1, 0], SW: [0, 1], NW: [-1, 0], NE: [0, -1] }, ORDER = ['SE', 'SW', 'NW', 'NE'], UNDER = 0.12;   // UNDER: the page keeps the hero this share of the height under the middle
  let angle = 0, goal = 0, c = 1, s = 0;
  const setAngle = a => { angle = a; c = Math.cos(a * Math.PI / 2); s = Math.sin(a * Math.PI / 2) };
  const flat = (u, v) => { const a = u - CU, b = v - CV, p = CU + a * c - b * s, q = CV + a * s + b * c; return { x: 1100 + (p - q) * S, y: 700 + (p + q) * S / 2 } };
  const flatInv = (x, y) => { const i = (x - 1100) / S, j = (y - 700) / (S / 2), a = (i + j) / 2 - CU, b = (j - i) / 2 - CV; return { u: CU + a * c + b * s, v: CV - a * s + b * c } };
  const K = () => scale * zoom, PPU = () => K() * S * Math.SQRT2 / L.cell;
  const look = () => { const k = K(), q = flatInv(1100 - pan.x / k, 700 + (H * UNDER - pan.y) / k); room.view({ u: q.u, v: q.v, ppu: PPU(), angle }) };
  const V = window.PLACE_VIEW = {
    /** the R20 town stands a step further back than the 2D map, never under 30 px a metre (village-3d.html ppu2D): the hero keeps the size he has outside */
    back: k => { const p = k * S * Math.SQRT2 / L.cell; return Math.min(p, Math.max(p * .68, 30)) / p },
    flat, dir: (du, dv) => [du * c - dv * s, du * s + dv * c], undir: (du, dv) => [du * c + dv * s, dv * c - du * s],
    project: (u, v, z = 0) => { const k = K(), [x, y] = room.screen(u, v); return { x: 1100 + (x - pan.x) / k, y: 700 + (y - pan.y) / k - z } },
    inv: (x, y) => { const k = K(); return room.ray((x - 1100) * k + pan.x, (y - 700) * k + pan.y) },
    /** compass direction in the world → the picture to show on screen */
    face: d => NAMES[d] ? ORDER[(ORDER.indexOf(d) + Math.round(goal) % 4 + 4) % 4] : d,
  };
  const turn = d => { goal -= d; compass.sync(-goal) };
  const compass = makeCompass(turn);
  addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.code === 'KeyQ') turn(-1); else if (e.code === 'KeyR') turn(1) });

  // villagers' code keeps the context it was given; this one always leads to the canvas being drawn on now
  const pen = new Proxy({}, { get: (_, k) => { const v = g[k]; return typeof v === 'function' ? v.bind(g) : v }, set: (_, k, v) => { g[k] = v; return true } });
  const page = g;
  /** a 2D character as a piece standing in the room */
  const actor = (o, u, v, more) => { const p = project(u, v); return { x: p.x, y: p.y, u, v, ...more, draw: ctx => { g = ctx; try { o.follower ? o.draw(ctx) : o.draw() } finally { g = page } } } };
  const size = () => { const r = Math.min(2, devicePixelRatio || 1); if (size.w !== W || size.h !== H || size.r !== r) { size.w = W; size.h = H; size.r = r; room.size(W, H, r) } };

  // a computer that cannot keep up (under 24 fps for about 4 s) drops the shadows, then the lens, as the town does; test browsers draw in software and are never judged
  const easy = { n: 0, at: 0, slow: 0, from: performance.now() };
  const keepUp = t => { easy.n++; if (t - easy.at < 500) return; const fps = easy.n * 1000 / (t - easy.at), gap = t - easy.at > 1500; easy.n = 0; easy.at = t; P3.fps = fps;
    if (navigator.webdriver || gap || t - easy.from < 8000) { easy.slow = 0; return } easy.slow = fps < 24 ? easy.slow + 1 : 0; if (easy.slow >= 8) { easy.slow = 0; room.lighter() } };
  P3.frame = (t, dt) => {
    size(); keepUp(t);
    if (angle !== goal) { const k = 1 - Math.exp(-dt * 9); setAngle(Math.abs(goal - angle) < 0.004 ? goal : angle + (goal - angle) * k); focus() }   // the hero stays in the middle while the room turns
    look(); const k = K();
    room.setNight(nightNow()); room.focus(hero.u, hero.v);
    const at = M.stations.findIndex((q, i) => window.Interactables?.isActive('st:' + i)); room.ring(at < 0 ? null : door(M.stations[at]));
    room.path(path.length ? [hero, ...path] : []);

    hits = []; const list = [];
    M.stations.forEach((q, i) => { const o = vendorObj(q, i); if (o) list.push(actor(o, o.wu, o.wv)) });
    for (const o of window.HeroFollower?.objects(hero, dt, t, { show: true, project: flat, g: pen, ellipse: (x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill() }, face: (du, dv) => WalkSpeed.dir.face(FOLLOW_FACE, ...V.dir(du, dv)), size: CharSize.VILLAGE_HERO_PX * window.placeHeroScale(), scale: window.placeScale() }) || []) {
      const q = flatInv(o.x, o.y); list.push({ ...actor(o, q.u, q.v, { follower: true }), x: o.x, y: o.y });   // the trail behind the hero is kept in flat map pixels
    }
    list.push(actor(heroObject(t), hero.u, hero.v, { follower: true }));
    for (const o of window.PlacePeople?.objects(project, pen, t, blocked, hero) || []) list.push(actor(o, o.wu, o.wv));
    room.frame(t, list, k, Math.max(window.placeScale(), window.placeHeroScale()) * 1.12);

    // names, sparks and speech stay on the page's own 2D canvas, over the room
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    g.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); g.translate(W / 2 + pan.x, H / 2 + pan.y); g.scale(k, k); g.translate(-1100, -700);
    drawWork(t); drawFx(t); drawLabels();
    window.PlacePeople?.drawTop?.(g, project, t);
    window.SceneLoad?.painted();
  };
  P3.room = room; P3.layout = L; P3.turn = turn; P3.still = q => { goal = q; setAngle(q); compass.sync(-q); focus(); look() };
  size(); look(); P3.adopt(M); setup(); fitView(); look(); clearTimeout(late);
}

let gaveUp = false;
function back(e) {
  if (gaveUp) return; gaveUp = true; clearTimeout(late); console.warn('[place-3d] back to the 2D map:', e);
  window.Place3D = null; window.PLACE_VIEW = null; document.getElementById('world3d')?.remove(); document.getElementById('townCompass')?.remove(); cv.style.background = '';
  window.PlacePaint?.textures?.();   // not downloaded while the place was 3D
  all = loadAll(); M = withArt(withShop(all[PLACE] ? JSON.parse(JSON.stringify(all[PLACE])) : defaultMap(PLACE))); setup(); fitView(); dirty = true;   // the page's own layout again
}
const late = setTimeout(() => back('90 s of loading'), 90000);
start().catch(back);
