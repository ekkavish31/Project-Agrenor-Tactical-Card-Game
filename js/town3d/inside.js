// The inside of a place (sub-map) in 3D at R20 · 23 Dec 2026 (user: "ฉากภายในทั้งหมด ทำเปน 3d R20"; first place = the Fernvale market).
// The room stands on its own building's spot in the REAL town (js/town3d/layouts/<layout.town.plan>.json): same models, ground, streets, light, camera
// (24 degrees, perspective) and depth blur as village-3d.html. It took the place of the R18 room of 22 Dec, which had a baked blurred photograph behind it.
// This module only draws. The page that owns the map (village-place.html, joined by js/place-3d.js) keeps its rules, its 2D characters and its 2D HUD.
//
//   const room = await openInside(canvas, layout, { night: 0, onProgress })
//   room.view({ u, v, ppu, angle })   the camera looks at map cell (u, v); ppu = CSS px per metre there; angle in quarter turns (fractions while turning)
//   room.screen(u, v, h) → [x, y]     CSS px from the middle of the picture   ·   room.ray(x, y) → { u, v } on the floor
//   room.ring({u,v}|null) · room.path([{u,v}…]) · room.setNight(0 … 1) · room.frame(t, actors, k, size)
//
// Walls: a wall is a low stone dado (always there) + a high part. The two walls on the far side of the camera are full height, the two near
// ones are cut down to the dado; turning the view raises and lowers them. Houses and trees that would stand between camera and room are left out.
import { loadModels, buildTownEased, townBlocks } from './scene.js';
import { loadR18, R18_DIR } from './r18.js';
import { clayUrl, sculptPieces } from './clay-sculpt.js';
import { makeLens } from './clay.js?v=v98.1732';
import { gpuClock } from './gpu-clock.js';
import { sharpness } from './sharp.js';
import { stillShadow } from './still-shadow.js';
import { farModels } from './far-models.js?v=v98.1729';
import { get3d } from './fetch3d.js';
import { makeClickMark } from './clickmark.js?v=v98.1720';
import { makeActors } from './actors3d.js';

const FAR = { 0: ['NE', 'NW'], 1: ['NW', 'SW'], 2: ['SW', 'SE'], 3: ['SE', 'NE'] };   // full-height walls for each quarter turn of the camera
const EL = 24 * Math.PI / 180, HALF_FOV = Math.PI / 12, LOOK = 1.5;   // the town's camera (village-3d.html TILT, MACRO)
const REACH = { building: 62, tree: 66, prop: 36 };   // metres round the room: what is farther is behind houses or lost in the blur

/** the town's plan without what is far away and without the building whose inside this is */
function around(plan, at, half, lean) {
  // Only the blurred neighborhood changes. Never crop the walkable room.
  const reach = lean ? { building: 40, tree: 42, prop: 25 } : REACH;
  const far = (x, z) => Math.hypot(x - at[0], z - at[1]), inRoom = (x, z, g) => Math.abs(x - at[0]) < half[0] + g && Math.abs(z - at[1]) < half[1] + g;
  const cut = (list, r, g) => list.filter(o => far(o.x, o.z) < r && !inRoom(o.x, o.z, g));
  const lines = list => list.flatMap(o => { const out = []; let run = null; for (const p of o.pts) if (far(...p) < 60 && !inRoom(...p, .2)) { if (!run) out.push(run = []); run.push(p) } else run = null; return out.filter(r => r.length > 1).map(pts => ({ ...o, pts })) });
  const near = list => (list || []).filter(o => far(...o.c) < 60);
  return { ...plan, lamps: [], roads: lines(plan.roads), paths: lines(plan.paths), lots: near(plan.lots), plots: near(plan.plots), beds: near(plan.beds).filter(o => !inRoom(...o.c, 1.5)), farm: null,
    fields: [...near(plan.fields), { tiles: true, c: at, h: half.map(v => v + .5), ax: [[1, 0], [0, 1]] }],   // "tiles": no grass grows on the room's floor
    buildings: cut(plan.buildings, reach.building, 2), trees: cut(plan.trees, reach.tree, 1.6), props: cut(plan.props, reach.prop, .7) };
}

export async function openInside(canvas, layout, opt = {}) {
  const { THREE, GLTFLoader } = window.THREE3, base = opt.base || 'assets/', CELL = layout.cell, [CU, CV] = layout.center, [OX, OZ] = layout.town.at;
  const X = u => (u - CU) * CELL + OX, Z = v => (v - CV) * CELL + OZ, U = x => (x - OX) / CELL + CU, V = z => (z - OZ) / CELL + CV;
  const half = [layout.floor.w * CELL + .4, (layout.floor.d + .5) * CELL + .4];
  const R = new THREE.WebGLRenderer({ canvas, antialias: !opt.lean, preserveDrawingBuffer: !!opt.keep, powerPreference: 'high-performance' });
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.localClippingEnabled = true;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(30, 1, 4, 260), LENS = makeLens(THREE, R, { deep: true });
  LENS.clock = gpuClock(R.getContext());
  S.background = new THREE.Color(0x4f6a35); C.layers.enable(1);   // layer 1 = characters: drawn sharp, after the lens

  // ---- models ----
  const hall = layout.hall || 'hall', wallOf = (w, part) => `${hall}-${w[part] || w.side.toLowerCase() + '-' + part}`;   // a wall may borrow the part of the wall across the room: { "side": "SE", "low": "nw-low", "high": "nw-high" }
  const HALL = [hall + '-floor', hall + '-corner-low', hall + '-corner-high', ...layout.walls.flatMap(w => [wallOf(w, 'low'), wallOf(w, 'high')])];   // layout.hall: every place has its own floor, walls and corner posts
  const items = [...layout.stations, ...layout.props], nameOf = o => o.town ? o.model : 'inside-' + o.model;   // "town": true = a piece the town outside uses too
  const own = [...new Set([...items.filter(o => !o.town).map(nameOf), ...HALL.map(n => 'inside-' + n)])];
  const L = around(await get3d(`js/town3d/layouts/${layout.town.plan}.json`, { as: 'json' }), [OX, OZ], half, opt.lean);
  const town = [...new Set([...L.buildings, ...L.props, ...L.trees, ...items.filter(o => o.town)].map(o => o.model).filter(Boolean)), 'plant-bush', 'plant-bush-flowers'];
  const urlOf = n => own.includes(n) ? { glb: base + layout.dir + n + '.clay.gz', site: base + layout.source + n + '.site.json' }
    : clayUrl(n, { glb: R18_DIR + n + '.glb.gz', site: R18_DIR + n + '.site.json' });
  // fetched by hand: the game pages rewrite the address of every <img>
  const picture = async f => { const t = new THREE.Texture(await createImageBitmap(await get3d(f, { as: 'blob' }), { colorSpaceConversion: 'none' })); t.needsUpdate = true; return t };
  const [{ MODELS, info }, r18] = await Promise.all([loadModels(THREE, GLTFLoader, [...own, ...town], urlOf, opt.onProgress), loadR18(THREE, { sculpt: true, load: picture, town: L })]);
  const missing = [...own, ...items.map(nameOf)].filter(n => !MODELS[n]); if (missing.length) throw Error('missing inside models: ' + missing.join(', '));
  for (const I of Object.values(info)) if (I.blocks && !I.blocks.length) I.blocks = [{ role: 'floor' }];
  r18.materials(MODELS); sculptPieces(THREE, MODELS);

  // ---- the town round the room ----
  const built = await buildTownEased(THREE, S, L, MODELS, { seed: 17, N: 2048 }), W = townBlocks(L, info), hit = W.hit;
  W.hit = (x, z, r) => Math.abs(x - OX) < half[0] + r && Math.abs(z - OZ) < half[1] + r || hit(x, z, r);   // no paving stone and no grass comes up through the floor
  await r18.dressEased({ S, L, MODELS, info, W, ground: built.ground, roofMoss: false });   // moss is one mesh for many houses: it would stay in the air where a house is left out
  // Test the actual viewing direction, including angles between the four diagonals.
  const inWay = (x, z, h, r, q, el) => {
    const a = Math.PI / 4 + q * Math.PI / 2, dx = x - OX, dz = z - OZ, to = dx * Math.sin(a) + dz * Math.cos(a), side = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)), edge = half[0] * Math.abs(Math.cos(a)) + half[1] * Math.abs(Math.sin(a));
    return h > 1.3 && to > 0 && side < edge + r && h > (to - r - Math.max(0, edge - side)) * Math.tan(el - HALF_FOV * .6);
  };
  const outside = []; { const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), K = new THREE.Vector3();
    S.traverse(o => { const I = o.isInstancedMesh && info[o.name]; if (!I) return; const list = []; const src = o.instanceMatrix.array.slice();
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); M.decompose(P, Q, K);   // packed models carry their own offset: measure the middle of the drawn box
        o.geometry.boundingBox || o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(M), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()); list.push([c.x, c.z, b.max.y, Math.hypot(s.x, s.z) / 2]) }
      if (list.some(p => p[2] > 1.3)) outside.push({ o, src, list, hidden: new Uint8Array(list.length) }) }) }
  // Keep instance indices stable for their colors. A fully hidden batch costs no draw call.
  const clear = (angle, el) => {
    for (const { o, src, list, hidden } of outside) {
      const m = o.instanceMatrix.array;
      let changes = false, count = 0;
      for (let i = 0; i < list.length; i++) {
        const hide = +inWay(...list[i], angle, el);
        count += hide;
        if (hidden[i] === hide) continue;
        hidden[i] = hide; changes = true;
        if (hide) m.fill(0, i * 16, i * 16 + 15);
        else m.set(src.subarray(i * 16, i * 16 + 16), i * 16);
      }
      if (changes) { o.visible = count !== list.length; o.instanceMatrix.needsUpdate = true }
    }
  };

  // ---- room ----
  const placed = [], clone = (src, planes) => { const m = src.clone(); m.onBeforeCompile = src.onBeforeCompile; m.customProgramCacheKey = src.customProgramCacheKey; m.clippingPlanes = planes; m.clipShadows = true; return m };
  const put = (n, x, z, rot = 0, planes) => {
    const o = MODELS[n].clone(true); o.position.set(x, 0, z); o.rotation.y = rot * Math.PI / 180;
    o.traverse(q => { if (q.isMesh) { q.castShadow = q.receiveShadow = true; if (planes) q.material = clone(q.material, planes) } }); S.add(o); return o;
  };
  for (const o of items) placed.push({ it: o, o: put(nameOf(o), X(o.u), Z(o.v), o.rot || 0) });
  const H = 4.7, walls = {}, corners = [], floor = put(`inside-${hall}-floor`, OX, OZ), top = (layout.floorY ?? .03); floor.position.y = top;   // over the painted ground
  for (const w of layout.walls) {
    const x = X(w.at[0]), z = Z(w.at[1]), plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    put('inside-' + wallOf(w, 'low'), x, z, w.rot); walls[w.side] = { plane, k: -1, high: put('inside-' + wallOf(w, 'high'), x, z, w.rot, [plane]) };
  }
  const cw = layout.floor.w * CELL + .18, cd = (layout.floor.d + .5) * CELL + .18;
  for (const [a, b, sx, sz] of [['NE', 'NW', -1, -1], ['NW', 'SW', -1, 1], ['SW', 'SE', 1, 1], ['SE', 'NE', 1, -1]]) {
    const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    put(`inside-${hall}-corner-low`, OX + sx * cw, OZ + sz * cd); corners.push({ a, b, k: -1, plane, high: put(`inside-${hall}-corner-high`, OX + sx * cw, OZ + sz * cd, 0, [plane]) });
  }

  // ---- light: the town's own (r18.sky), turned with the view so that a full wall never shades the room ----
  const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), sunDir = new THREE.Vector3(); S.add(hemi, sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { near: 1, far: 300 });
  // the room and the houses round it stand still: their shadow is drawn anew only when a wall rises or sinks, the view turns or the light changes
  const SHADOW = stillShadow(THREE, R, S, sun, { half: 34, size: opt.lean ? 2048 : 4096, thin: o => LOD.shade(o), extra: () => [...Object.values(walls), ...corners].reduce((n, w) => n * 7 + Math.round(w.k * 40), 0) });
  // lamps: the lamp posts, plus the lanterns the models say they carry (site.fx glow)
  const glowOf = (model, x, z, rot, s = 1) => (MODELS[model].userData.site?.fx || []).filter(f => f.type === 'glow').map(f => { const c = Math.cos(rot), n = Math.sin(rot); return [x + (c * f.x - n * f.y) * s, f.z * s, z + (-n * f.x - c * f.y) * s] });
  const lampAt = [...layout.props.filter(o => o.model === 'lamp-post').map(o => [X(o.u), 2.55, Z(o.v)]), ...(layout.lights || []).map(([u, y, v]) => [X(u), y, Z(v)])];
  const inside = [...lampAt, ...items.flatMap(o => glowOf(nameOf(o), X(o.u), Z(o.v), (o.rot || 0) * Math.PI / 180))];
  const street = [...L.buildings, ...L.props].flatMap(b => MODELS[b.model] ? glowOf(b.model, b.x, b.z, b.rot || 0, b.s || 1).map(p => ({ p, at: b, tall: info[b.model].hgt * (b.s || 1) })) : []);
  const lamps = lampAt.slice(0, 8).map(p => { const l = new THREE.PointLight(0xffb45c, 0, 9, 1.7); l.position.set(...p); S.add(l); return l });
  const fires = (layout.fires || []).map(([u, y, v]) => { const l = new THREE.PointLight(0xff7a2c, 0, 8.5, 1.6); l.position.set(X(u), y, Z(v)); S.add(l); return l });   // an open hearth: burns by day too
  const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [t, a] of [[0, 1], [.25, .6], [.5, .25], [.75, .07], [1, 0]]) q.addColorStop(t, `rgba(255,255,255,${a})`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c) })();
  const halo = [...inside.map(p => ({ p })), ...street].map(g => { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: 0xffa94a, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); h.position.set(...g.p); h.scale.setScalar(1.5); S.add(h); return { ...g, h } });
  const glass = new Set(); S.traverse(o => { if (o.isMesh && o.material?.emissiveMap) glass.add(o.material) });

  // ---- marks on the floor (exit light + arrow, the way being walked, the ring of the chosen service): drawn sharp after the lens, still hidden by furniture ----
  const Y = top + (layout.markY ?? .05), flat = (geo, color, opacity, y) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false })); m.position.y = Y + y; m.renderOrder = 1; S.add(m); LENS.late.push(m); return m };
  const E = layout.exit, DIR = { SE: [1, 0], NW: [-1, 0], SW: [0, 1], NE: [0, -1] }[E.dir];
  const door = flat(new THREE.PlaneGeometry(5.2, 4.2).rotateX(-Math.PI / 2), 0xffe2a0, .5, 0); door.material.map = soft; door.material.blending = THREE.AdditiveBlending; door.position.x = X(E.u - DIR[0] * .6); door.position.z = Z(E.v - DIR[1] * .6);
  const sh = new THREE.Shape(); [[-.13, .45], [.13, .45], [.13, -.05], [.32, -.05], [0, -.45], [-.32, -.05], [-.13, -.05]].forEach(([a, b], i) => sh[i ? 'lineTo' : 'moveTo'](a, b));
  const arrow = flat(new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), 0xff9d1c, 1, .03); arrow.renderOrder = 3; arrow.scale.set(1.25, 1, 1.25); arrow.rotation.y = Math.atan2(DIR[0], DIR[1]); arrow.material.side = THREE.DoubleSide;
  const ring = flat(new THREE.RingGeometry(1.5 * CELL - .05, 1.5 * CELL, 56).rotateX(-Math.PI / 2), 0xfff0be, .95, .025), disc = flat(new THREE.CircleGeometry(1.5 * CELL, 40).rotateX(-Math.PI / 2), 0xffe496, .2, .02);
  const dots = new THREE.InstancedMesh(new THREE.CircleGeometry(.055, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe9ae, transparent: true, opacity: .85, depthWrite: false, toneMapped: false }), 160); dots.count = 0; dots.frustumCulled = false; dots.renderOrder = 1; S.add(dots); LENS.late.push(dots);
  ring.visible = disc.visible = false;

  const mark = makeClickMark(THREE, S, { ground: () => Y }); LENS.late.push(...mark.meshes);   // v98.1720 · boot prints and a ring of light at a click
  const actors = makeActors(THREE, S, { aura: true, layer: 1 });
  let Wd = 1, Hh = 1, dpr = 1, night = -1, view = { u: 0, v: 0, ppu: 60, angle: 0 }, last = 0;
  const toward = new THREE.Vector3(), right = new THREE.Vector3(), v3 = new THREE.Vector3(), at = new THREE.Vector3(), RAY = new THREE.Raycaster();
  const LOD = farModels(THREE, S, { meshes: true, skip: n => !n || /^kit-sign-/.test(n), few: /^r18-pebbles$/ }); let step = null, look = 30, started = false, previous = null, refreshed = 0, lastAngle, lastTilt;   // v98.1719 · lighter models by what a dot of the picture can show, as in the town. The room's own things (no name: stalls, their striped cloth) stand right before the player: left in full
  const room = {
    R, S, C, LENS, SHADOW, LOD, MODELS, toward, floorY: top, drawn: 0, reused: 0,
    /** ratio: the canvas · share: how many of its dots along each side the room is drawn with (the people stay as sharp as the canvas) */
    size(w, h, ratio = 1, share = 1) { previous = null; Wd = w; Hh = h; dpr = ratio; LENS.scale = share; R.setPixelRatio(ratio); R.setSize(w, h, false); LENS.size(w, h, ratio) },
    /** a step of js/town3d/quality.js: fewer dots come through size(); here the smoothing and the blur samples */
    quality(q) { previous = null; step = q; LENS.samples = q.samples; LENS.u.taps.value = q.taps; LENS.u.shades.value = q.shades || 14; sharpness(THREE, R, q.sharp || 8); LENS.size(Wd, Hh, dpr) },
    setNight(k) {
      if (Math.abs(k - night) < .002) return; night = k; previous = null;
      r18.sky(k, { S, R, hemi, sun, sunDir }); for (const m of glass) m.emissiveIntensity = (m.userData.emi0 ?? .11) * (1 + 1.2 * k);
      lamps.forEach(l => l.intensity = 15 * k); halo.forEach(({ h }) => h.material.opacity = .08 + .5 * k);
    },
    /** the camera stands so that the floor cell looked at is a little under the middle, as in the town */
    view(q) {
      view = q; const el = q.tilt ?? EL, a = Math.PI / 4 + q.angle * Math.PI / 2, far = look = Hh / 2 / q.ppu / Math.tan(HALF_FOV), x = X(q.u), z = Z(q.v);
      toward.set(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)); right.set(Math.cos(a), 0, -Math.sin(a));
      C.position.set(x, LOOK, z).addScaledVector(toward, far); C.up.set(0, 1, 0); C.lookAt(x, LOOK, z); C.aspect = Wd / Hh; C.updateProjectionMatrix(); C.updateMatrixWorld();
      LENS.u.focus.value = layout.blur ?? .6;   // softer than outdoors: the stalls at the far wall are still read
      LENS.u.front.value = far - C.position.y / Math.sin(el + HALF_FOV) * Math.cos(HALF_FOV);   // metres to the ground at the bottom edge: all floor one can walk on stays sharp
    },
    screen(u, v, h = 0) { v3.set(X(u), top + h, Z(v)); if (at.copy(v3).applyMatrix4(C.matrixWorldInverse).z > -C.near) return [-9999, 9999]; v3.project(C); return [v3.x * Wd / 2, -v3.y * Hh / 2] },
    ray(x, y) { RAY.setFromCamera({ x: x / Wd * 2, y: -y / Hh * 2 }, C); const { origin: o, direction: d } = RAY.ray, k = Math.min(400, d.y < -1e-3 ? (top - o.y) / d.y : 400); return { u: U(o.x + d.x * k), v: V(o.z + d.z * k) } },
    focus(u, v) { LENS.focus = (LENS.focus || new THREE.Vector3()).set(X(u), 1, Z(v)) },
    ring(p) { ring.visible = disc.visible = !!p; if (p) for (const m of [ring, disc]) { m.position.x = X(p.u); m.position.z = Z(p.v) } },
    /** a click on the floor: cell (u, v), walked to in the direction (du, dv) */
    mark(u, v, du, dv) { mark.at(X(u), Z(v), du, dv) },
    path(list) {
      if (!list.length && !dots.count) return;
      let n = 0; const m = new THREE.Matrix4();
      for (let i = 1; i < list.length; i++) { const a = list[i - 1], b = list[i], l = Math.hypot(b.u - a.u, b.v - a.v), k = Math.max(1, Math.round(l / .42)); for (let j = 1; j <= k && n < 160; j++) dots.setMatrixAt(n++, m.makeTranslation(X(a.u + (b.u - a.u) * j / k), Y + .015, Z(a.v + (b.v - a.v) * j / k))) }
      dots.count = n; dots.instanceMatrix.needsUpdate = true;
    },
    /** actors: list for makeActors ({ x, y, u, v, draw, follower }), k = CSS px per map px */
    frame(t, list = [], k = 1, size = 0) {
      const dt = Math.min(.1, (t - last) / 1000 || 0); last = t; mark.update(dt); const q = ((Math.round(view.angle) % 4) + 4) % 4, up = FAR[q];
      const slide = (o, on) => { const to = on ? 1 : 0; if (o.k < 0 || opt.keep) o.k = to; else if (o.k !== to) o.k += Math.sign(to - o.k) * Math.min(Math.abs(to - o.k), dt * 2.6); o.plane.constant = .94 + (H - .94) * o.k * o.k * (3 - 2 * o.k); o.high.visible = o.k > .001 };   // walls rise / sink toward what this quarter wants
      for (const s in walls) slide(walls[s], up.includes(s)); for (const c of corners) slide(c, up.includes(c.a) || up.includes(c.b));
      const el = view.tilt ?? EL;
      if (view.angle !== lastAngle || el !== lastTilt) {
        lastAngle = view.angle; lastTilt = el;
        clear(view.angle, el);
        for (const g of halo) if (g.at) g.h.visible = !inWay(g.at.x, g.at.z, g.tall, 1, view.angle, el);
      }
      if (!started) { started = true; LOD.start(C.position) }
      const a = view.angle * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), d = v3.set(sunDir.x * c + sunDir.z * s, sunDir.y, -sunDir.x * s + sunDir.z * c).clone();
      fires.forEach((l, i) => l.intensity = (9 + 13 * night) * (1 + .10 * Math.sin(t * .011 + i) + .07 * Math.sin(t * .027 + 2 * i)));
      const go = .5 + .5 * Math.sin(t * .0042); arrow.position.x = X(E.u - DIR[0] * (1.35 - .25 * go)); arrow.position.z = Z(E.v - DIR[1] * (1.35 - .25 * go)); door.material.opacity = .32 + .05 * Math.sin(t * .0021);
      actors.draw(list, { k, ppu: view.ppu, feet: o => [X(o.u), Z(o.v), top], toward, right, size, pull: .5 + .756 * Math.max(0, (el / Math.PI * 180 - 39.2) / 15.8), sharp: opt.lean ? Math.max(1.2, dpr) : Math.max(2, dpr * 1.5), native: 4, sun: { dir: d, k: 1 - night * .85, mapped: R.shadowMap.enabled } });
      // The background and its depth are reusable only at an unchanged viewpoint.
      // Always redraw people, click marks and HUD. Refresh moving shadows and fire regularly.
      const still = previous && previous.angle === view.angle && previous.tilt === view.tilt && previous.ppu === view.ppu &&
        Math.abs(previous.u - view.u) + Math.abs(previous.v - view.v) < .0001;
      const reuse = !opt.keep && LENS.on && still && t - refreshed < (fires.length ? 80 : 160) &&
        Object.values(walls).every(w => w.k === 0 || w.k === 1) && corners.every(w => w.k === 0 || w.k === 1);
      LENS.clock.go('shadow');
      if (!reuse) { SHADOW.update(OX, OZ, d); previous = view; refreshed = t } else room.reused++;
      LENS.clock.go(null, 1);
      if (step && !reuse) LOD.update(C, look, step.far, { front: LENS.u.front.value, least: step.least, tol: step.tol, ppm: view.ppu * dpr * LENS.scale, blur: LENS.u.back.value.toArray() });
      LENS.render(S, C, view.ppu * dpr, night, reuse); room.drawn++; room.stats = LENS.on ? LENS.stats : { calls: R.info.render.calls, tris: R.info.render.triangles };
    },
    actorCtx: () => actors.ctx(),
    /** boxes of every placed piece in map cells, for the tidy check */
    boxes() { const b = new THREE.Box3(); S.updateMatrixWorld(true); return placed.map(({ it, o }) => { b.setFromObject(o, true); return { model: it.model, id: it.id, u0: U(b.min.x), u1: U(b.max.x), v0: V(b.min.z), v1: V(b.max.z), h: b.max.y } }) },
  };
  room.setNight(opt.night || 0);
  return room;
}
