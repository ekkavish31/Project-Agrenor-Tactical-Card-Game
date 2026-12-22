// v98.1551 · A sub-map in 3D (village-place.html?view=3d) · 22 Dec 2026 · first sample: the Fernvale market.
// User: the insides of places are remade with R18 models, every 2D piece copied and set down where the 2D layout has it; the two far walls stand
// full height, the two near ones are cut low and change over when the view turns; the town outside is blurred; characters and HUD stay 2D.
//
// The page keeps all its rules (walking, services, vendors, villagers, saves). This file swaps what is DRAWN and hands the page the tidied
// layout (js/town3d/insides/<id>.json). The page asks window.Place3D for: blocked(u,v) · adopt(M) · frame(t, dt) · view (turned projection).
// Anything that fails here (no WebGL, a missing model) puts the 2D map back.
import { openInside } from './town3d/inside.js';
import { makeCompass } from './town3d/compass.js';

if (!document.querySelector('link[href*="hud-art.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/hud-art.css'; document.head.append(l) }   // compass buttons
const P3 = window.Place3D, LAYOUT = { market: 'market-fernvale' };
const params = new URLSearchParams(location.search);

/** Blocked cells of one piece, turned with it. */
function footprint(o, size) {
  const turned = Math.abs(Math.round((o.rot || 0) / 90)) % 2, [a, b] = turned ? [size[1], size[0]] : size;
  return { u0: o.u - a / 2, u1: o.u + a / 2, v0: o.v - b / 2, v1: o.v + b / 2 };
}

async function start() {
  const L = await fetch(`js/town3d/insides/${LAYOUT[PLACE]}.json`).then(r => r.json());
  const canvas = document.createElement('canvas'); canvas.id = 'world3d'; canvas.style.cssText = 'position:fixed;inset:0;z-index:-1'; cv.before(canvas); cv.style.background = 'none';
  const timeOf = () => { const m = window.DayLight?.minutes?.() ?? 720; return m >= 1110 || m < 330 ? 'night' : m < 570 || m >= 1020 ? 'morning' : 'day' };
  const room = await openInside(canvas, L, { time: timeOf(), keep: params.has('shot') });

  // ---- what blocks the way ----
  const F = L.floor, blocks = [...L.stations, ...L.props.filter(o => L.sizes[o.model])].map(o => footprint(o, o.size || L.sizes[o.model]));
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

  // ---- turning the view: project() / inv() of the page go through this ----
  const [CU, CV] = L.center, NAMES = { SE: [1, 0], SW: [0, 1], NW: [-1, 0], NE: [0, -1] }, ORDER = ['SE', 'SW', 'NW', 'NE'];
  let angle = 0, goal = 0, c = 1, s = 0;
  const setAngle = a => { angle = a; c = Math.cos(a * Math.PI / 2); s = Math.sin(a * Math.PI / 2) };
  const V = window.PLACE_VIEW = {
    to: (u, v) => { const a = u - CU, b = v - CV; return [CU + a * c - b * s, CV + a * s + b * c] },
    from: (u, v) => { const a = u - CU, b = v - CV; return [CU + a * c + b * s, CV - a * s + b * c] },
    dir: (du, dv) => [du * c - dv * s, du * s + dv * c], undir: (du, dv) => [du * c + dv * s, dv * c - du * s],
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

  P3.frame = (t, dt) => {
    size();
    if (angle !== goal) { const k = 1 - Math.exp(-dt * 9); setAngle(Math.abs(goal - angle) < 0.004 ? goal : angle + (goal - angle) * k); focus() }   // the hero stays in the middle while the room turns
    const k = scale * zoom, mid = inv(1100 - pan.x / k, 700 - pan.y / k);
    room.setTime(timeOf());
    room.view({ u: mid.u, v: mid.v, ppu: k * S * Math.SQRT2 / L.cell, angle });
    const at = M.stations.findIndex((q, i) => window.Interactables?.isActive('st:' + i)); room.ring(at < 0 ? null : door(M.stations[at]));
    room.path(path.length ? [hero, ...path] : []);

    hits = []; const list = [];
    M.stations.forEach((q, i) => { const o = vendorObj(q, i); if (o) list.push(actor(o, o.wu, o.wv)) });
    for (const o of window.HeroFollower?.objects(hero, dt, t, { show: true, project, g: pen, ellipse: (x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill() }, face: (du, dv) => WalkSpeed.dir.face(FOLLOW_FACE, ...V.dir(du, dv)), size: CharSize.VILLAGE_HERO_PX * window.placeHeroScale(), scale: window.placeScale() }) || []) {
      const q = inv(o.x, o.y); list.push(actor(o, q.u, q.v, { follower: true }));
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
  P3.room = room; P3.layout = L; P3.turn = turn; P3.still = q => { goal = q; setAngle(q); compass.sync(-q); focus() };
  P3.adopt(M); setup(); fitView();
}

start().catch(e => { console.warn('[place-3d] back to the 2D map:', e); window.Place3D = null; window.PLACE_VIEW = null; document.getElementById('world3d')?.remove(); document.getElementById('townCompass')?.remove(); dirty = true });
