/* v98.1487 · Hero's house (บ้านของเรา · picture assets/village-town/buildings/house-hero.webp) as a 3D model, built in code.
   Pilot for "3D buildings from the 2D pictures": every part is modelled from the painting (timber-framed cottage with a
   green shingle roof, stone chimney, dormer, door hood on the gable end, wood shed + awning on the left, lean-to with crates
   on the right, weapon rack, training dummy, chopping stumps, trees) and textured with canvas textures made here.

   Units = metres, Y up. The village camera looks from +X +Z (tools/render-glb-iso), so the long side (+Z) shows lower-left
   and the door gable (+X) lower-right, as in the painting. Site (u, v) = GLB (X, −Z) like Hotel V5's site.json.

   buildHeroHouse(THREE, doc) → { group, site }   doc = a DOM document (canvas textures); browser only.
   Used by tools/models/hero-house.html (render with the game camera + export .glb + site.json). */
export function buildHeroHouse(THREE, doc) {
  const root = new THREE.Group(); root.name = 'hero-house';
  /* ---------- seeded random so every build is the same ---------- */
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();

  /* ---------- canvas textures ---------- */
  function canvasTex(name, w, h, draw, rep = 1) {
    const c = doc.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
    const t = new THREE.CanvasTexture(c); t.name = name; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.rep = rep; return t;
  }
  const noise = (g, w, h, n, col, a0, a1, s0 = 1, s1 = 3) => { for (let i = 0; i < n; i++) { g.globalAlpha = rr(a0, a1); g.fillStyle = col; const s = rr(s0, s1); g.fillRect(rr(0, w), rr(0, h), s, s) } g.globalAlpha = 1 };
  const T = {
    /* green shingles: staggered rounded tiles, 1 texture = 2 m × 2 m */
    shingle: canvasTex('shingle', 512, 512, (g, w, h) => {
      g.fillStyle = '#2f4426'; g.fillRect(0, 0, w, h);
      const rows = 8, cols = 7, th = h / rows, tw = w / cols;
      for (let r = 0; r < rows; r++) for (let c = -1; c <= cols; c++) {
        const x = c * tw + (r % 2) * tw / 2, y = r * th, k = rr(-14, 14);
        const grd = g.createLinearGradient(0, y, 0, y + th); grd.addColorStop(0, `rgb(${70 + k},${100 + k},${58 + k})`); grd.addColorStop(.85, `rgb(${92 + k},${124 + k},${72 + k})`); grd.addColorStop(1, `rgb(${40 + k},${58 + k},${34 + k})`);
        g.fillStyle = grd; g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + tw - 2, y); g.lineTo(x + tw - 2, y + th * .8); g.quadraticCurveTo(x + tw - 2, y + th - 1, x + tw * .5, y + th - 1); g.quadraticCurveTo(x + 2, y + th - 1, x + 2, y + th * .8); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(20,30,16,.7)'; g.lineWidth = 2; g.stroke();
        if (rnd() < .2) { g.fillStyle = 'rgba(150,160,70,.35)'; g.beginPath(); g.arc(x + rr(8, tw - 8), y + rr(8, th - 8), rr(3, 8), 0, 7); g.fill() } // moss
      }
      noise(g, w, h, 2500, '#10180c', .05, .2);
    }, 3.4),
    /* plaster with a little stone showing through */
    plaster: canvasTex('plaster', 512, 512, (g, w, h) => {
      g.fillStyle = '#e4d3ad'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { g.globalAlpha = rr(.05, .15); g.fillStyle = rnd() < .5 ? '#c8b088' : '#f3e6c6'; g.beginPath(); g.ellipse(rr(0, w), rr(0, h), rr(10, 60), rr(6, 30), rr(0, 3), 0, 7); g.fill() }
      g.globalAlpha = 1;
      for (let i = 0; i < 9; i++) { const x = rr(0, w), y = rr(0, h), bw = rr(26, 50), bh = rr(14, 24); g.fillStyle = '#b8a27c'; g.fillRect(x, y, bw, bh); g.strokeStyle = '#8d7a5a'; g.lineWidth = 2; g.strokeRect(x, y, bw, bh) }
      noise(g, w, h, 6000, '#7a6648', .05, .15);
    }, 3),
    /* rough stone (chimney, plinth, steps) */
    stone: canvasTex('stone', 512, 512, (g, w, h) => {
      g.fillStyle = '#6f6656'; g.fillRect(0, 0, w, h);
      const rows = 7; for (let r = 0; r < rows; r++) { let x = (r % 2) * -40; const y = r * h / rows; while (x < w) { const bw = rr(60, 110), k = rr(-18, 18);
        g.fillStyle = `rgb(${196 + k},${182 + k},${150 + k})`; g.beginPath(); g.roundRect(x + 3, y + 3, bw - 6, h / rows - 6, 6); g.fill();
        g.fillStyle = 'rgba(255,245,220,.25)'; g.fillRect(x + 6, y + 5, bw - 14, 4); x += bw } }
      noise(g, w, h, 5000, '#4a4236', .08, .2);
    }, 1.6),
    /* dark timber beams */
    timber: canvasTex('timber', 256, 256, (g, w, h) => {
      g.fillStyle = '#6a4322'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { g.strokeStyle = rnd() < .5 ? 'rgba(50,28,12,.5)' : 'rgba(150,100,55,.35)'; g.lineWidth = rr(1, 3); const y = rr(0, h); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rr(-6, 6), w * .6, y + rr(-6, 6), w, y + rr(-3, 3)); g.stroke() }
      noise(g, w, h, 1500, '#2a170a', .1, .3);
    }, 1),
    /* lighter planks (door, crates, shed) */
    plank: canvasTex('plank', 256, 256, (g, w, h) => {
      const n = 4; for (let i = 0; i < n; i++) { const k = rr(-15, 15); g.fillStyle = `rgb(${150 + k},${102 + k},${58 + k})`; g.fillRect(i * w / n, 0, w / n, h); g.fillStyle = 'rgba(40,22,8,.8)'; g.fillRect(i * w / n, 0, 3, h) }
      for (let i = 0; i < 80; i++) { g.strokeStyle = 'rgba(70,40,15,.35)'; g.lineWidth = 1; const x = rr(0, w); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + rr(-4, 4), h); g.stroke() }
      noise(g, w, h, 800, '#3a200c', .1, .3);
    }, 1),
    /* dirt yard with pebbles and grass tufts toward the edges */
    dirt: canvasTex('dirt', 1024, 1024, (g, w, h) => {
      g.fillStyle = '#b5803f'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { g.globalAlpha = rr(.06, .18); g.fillStyle = rnd() < .5 ? '#8f6230' : '#d6a660'; g.beginPath(); g.ellipse(rr(0, w), rr(0, h), rr(20, 90), rr(10, 50), rr(0, 3), 0, 7); g.fill() }
      g.globalAlpha = 1; noise(g, w, h, 9000, '#7a5428', .1, .35, 1, 3); noise(g, w, h, 900, '#efe0c0', .2, .5, 2, 4);
    }, 8),
    /* leaf cluster (transparent): many small leaves, a few yellow blossoms; used on crossed cards for trees, bushes and vines */
    leaves: canvasTex('leaves', 256, 256, (g, w, h) => {
      for (let i = 0; i < 260; i++) { const x = w / 2 + rr(-1, 1) * w * .42 * Math.sqrt(rnd()), y = h / 2 + rr(-1, 1) * h * .42 * Math.sqrt(rnd()); if (Math.hypot(x - w / 2, y - h / 2) > w * .46) continue;
        const k = rr(0, 1), sh = (y / h) * 40; g.fillStyle = k < .3 ? `rgb(${190 - sh},${200 - sh},${80})` : k < .7 ? `rgb(${120 - sh},${160 - sh},${50})` : `rgb(${76 - sh * .5},${118 - sh},${38})`;
        g.save(); g.translate(x, y); g.rotate(rr(0, 6.28)); g.beginPath(); g.ellipse(0, 0, rr(7, 12), rr(3.5, 6), 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(25,45,12,.5)'; g.lineWidth = 1; g.stroke(); g.restore() }
      for (let i = 0; i < 10; i++) { g.fillStyle = rnd() < .7 ? '#f2d34e' : '#f6f0dc'; g.beginPath(); g.arc(w / 2 + rr(-90, 90), h / 2 + rr(-90, 90), rr(3, 5), 0, 7); g.fill() }
    }, 1),
    canvas: canvasTex('canvas', 128, 128, (g, w, h) => { g.fillStyle = '#e8d7b0'; g.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 4) { g.fillStyle = 'rgba(160,130,90,.18)'; g.fillRect(i, 0, 1, h); g.fillRect(0, i, w, 1) } }, 1),
    banner: canvasTex('banner', 128, 256, (g, w, h) => {
      g.fillStyle = '#3f5b33'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c4224'; g.fillRect(0, 0, w, 10);
      g.strokeStyle = '#d9c27a'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * .3, h * .3); g.lineTo(w * .7, h * .62); g.moveTo(w * .7, h * .3); g.lineTo(w * .3, h * .62); g.stroke();
      g.fillStyle = '#d9c27a'; g.beginPath(); g.arc(w / 2, h * .46, 9, 0, 7); g.fill(); g.strokeStyle = '#c8a95a'; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12);
    }, 1),
    bark: canvasTex('bark', 128, 128, (g, w, h) => { g.fillStyle = '#5b3f24'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(30,18,8,.6)'; g.lineWidth = rr(1, 3); const x = rr(0, w); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + rr(-6, 6), h); g.stroke() } }, 1),
    log: canvasTex('log-end', 128, 128, (g, w, h) => { g.fillStyle = '#c99a5c'; g.fillRect(0, 0, w, h); for (let r = 8; r < 64; r += 7) { g.strokeStyle = 'rgba(120,80,40,.6)'; g.lineWidth = 2; g.beginPath(); g.arc(64, 64, r, 0, 7); g.stroke() } g.strokeStyle = '#5b3f24'; g.lineWidth = 10; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.stroke() }, 1),
  };
  /* ---------- materials ---------- */
  const M = {};
  const mat = (name, o) => M[name] || (M[name] = Object.assign(new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0, ...o }), { name }));
  const C = {
    roof: mat('roof-shingle', { map: T.shingle }), roofEdge: mat('roof-edge', { color: 0x3c5530 }),
    plaster: mat('plaster', { map: T.plaster }), stone: mat('stone', { map: T.stone }), timber: mat('timber', { map: T.timber }),
    plank: mat('plank', { map: T.plank }), dirt: mat('dirt', { map: T.dirt, roughness: 1 }), canvas: mat('canvas', { map: T.canvas, side: THREE.DoubleSide }),
    banner: mat('banner', { map: T.banner, side: THREE.DoubleSide }), bark: mat('bark', { map: T.bark }), logEnd: mat('log-end', { map: T.log }),
    iron: mat('iron', { color: 0x3a3a3e, roughness: .5, metalness: .6 }), steel: mat('steel', { color: 0xb8bcc4, roughness: .3, metalness: .8 }),
    brass: mat('brass', { color: 0xc9a04a, roughness: .4, metalness: .7 }), straw: mat('straw', { color: 0xc89a4a }), sack: mat('sack', { color: 0xd8c39a }),
    foliage: mat('foliage', { map: T.leaves, alphaTest: .45, side: THREE.DoubleSide, roughness: 1 }), leaf: mat('leaf', { color: 0x4f7a26 }), leafLight: mat('leaf-light', { color: 0x8aa832 }), leafDark: mat('leaf-dark', { color: 0x2f4f1c }),
    grass: mat('grass', { color: 0x7fa03a, flatShading: true }), flowerY: mat('flower-yellow', { color: 0xf0cf4a }), flowerW: mat('flower-white', { color: 0xf4eedb }),
    pot: mat('clay-pot', { color: 0xb0653a }), red: mat('shield-red', { color: 0x8a2f22 }),
    glass: mat('glow-window', { color: 0xffc56a, emissive: 0xffa040, emissiveIntensity: .9 }), lantern: mat('glow-lantern', { color: 0xffe0a0, emissive: 0xffb050, emissiveIntensity: 1.6 }),
  };
  /* world-scaled box UVs: a texture repeats every `rep` metres whatever the box size */
  function worldUV(geo, rep = 1) {
    const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (ax >= ay && ax >= az) uv.setXY(i, z / rep, y / rep); else if (az >= ay) uv.setXY(i, x / rep, y / rep); else uv.setXY(i, x / rep, z / rep) }
    uv.needsUpdate = true; return geo;
  }
  const add = (o, parent = root) => (parent.add(o), o);
  function mesh(name, geo, m, parent) { const o = new THREE.Mesh(geo, m); o.name = name; o.castShadow = o.receiveShadow = true; return add(o, parent) }
  function box(name, w, h, d, m, x, y, z, parent, rep) { const geo = new THREE.BoxGeometry(w, h, d); geo.translate(x, y + h / 2, z); if (m.map) worldUV(geo, rep || m.map.userData.rep || 1); return mesh(name, geo, m, parent) }
  function cyl(name, r1, r2, h, m, x, y, z, seg = 12, parent) { const o = mesh(name, new THREE.CylinderGeometry(r1, r2, h, seg), m, parent); o.position.set(x, y + h / 2, z); return o }
  function blob(name, r, m, x, y, z, parent, detail = 1) { const geo = new THREE.IcosahedronGeometry(r, detail); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (Math.sin(p.getX(i) * 9 + seed) * .08) } const o = mesh(name, geo, m, parent); o.position.set(x, y, z); o.scale.set(1, rr(.8, 1), 1); return o }
  function group(name, x = 0, y = 0, z = 0, ry = 0, parent = root) { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); g.rotation.y = ry; return add(g, parent) }
  /* a beam between two points */
  function beam(name, a, b, t, m, parent) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B); const geo = new THREE.BoxGeometry(t, t, L); if (m.map) worldUV(geo, 1); const o = mesh(name, geo, m, parent); o.position.copy(A).add(B).multiplyScalar(.5); o.lookAt(B.clone().applyMatrix4(parent ? new THREE.Matrix4() : new THREE.Matrix4())); o.lookAt(B); return o }

  /* gable roof with stepped shingle courses. Ridge along 'x' or 'z'. Footprint w (along ridge) × d (across), rise h. */
  function gableRoof(name, L, S, h, x, y, z, axis, parent = root, opts = {}) {
    const g = group(name, x, y, z, axis === 'z' ? Math.PI / 2 : 0, parent);
    const half = S / 2, ang = Math.atan2(h, half), slope = Math.hypot(h, half), rows = Math.max(4, Math.round(slope / .36)), t = .08;
    for (const sd of [-1, 1]) for (let i = 0; i < rows; i++) {
      const a = i / rows, b = (i + 1) / rows, len = slope / rows + .14;
      const geo = new THREE.BoxGeometry(L, t, len); /* local: along ridge = x, down-slope = z */
      const uv = geo.attributes.uv; const p = geo.attributes.position; for (let k = 0; k < p.count; k++) uv.setXY(k, (p.getX(k) + i * .25) / 2, (p.getZ(k) + i * len) / 2);
      const o = mesh(name + '-course', geo, C.roof, g);
      const m = (a + b) / 2, cz = sd * half * (1 - m), cy = h * m;
      o.position.set(0, cy + t / 2 + .02 * (rows - i), cz); o.rotation.x = sd * ang - sd * .05;
    }
    /* ridge cap + gable boards */
    const ridge = mesh(name + '-ridge', new THREE.BoxGeometry(L + .1, .16, .3), C.timber, g); ridge.position.set(0, h + .12, 0);
    for (let k = 0; k < Math.floor(L / 1.6) + 1; k++) { const knob = mesh(name + '-ridge-peg', new THREE.BoxGeometry(.18, .18, .38), C.timber, g); knob.position.set(-L / 2 + .3 + k * (L - .6) / Math.max(1, Math.floor(L / 1.6)), h + .2, 0) }
    for (const e of opts.boards ?? [-1, 1]) for (const sd of [-1, 1]) {
      const bb = mesh(name + '-bargeboard', new THREE.BoxGeometry(.16, .26, slope + .2), C.timber, g); bb.position.set(e * (L / 2 + .02), h / 2 + .12, sd * half / 2); bb.rotation.x = sd * ang;
    }
    return g;
  }
  /* triangle gable wall (plaster) closing a roof end: base width S at height y, rise h, facing along +X (normal) */
  function gableWall(name, S, h, x, y, z, ry, parent = root) {
    const s = new THREE.Shape(); s.moveTo(-S / 2, 0); s.lineTo(S / 2, 0); s.lineTo(0, h); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false }); geo.translate(0, 0, -.3); geo.computeVertexNormals();
    const uv = geo.attributes.uv; const p = geo.attributes.position; for (let k = 0; k < p.count; k++) uv.setXY(k, p.getX(k) / 3, p.getY(k) / 3);
    const o = mesh(name, geo, C.plaster, parent); o.position.set(x, y, z); o.rotation.y = ry; return o;
  }
  /* window: glowing panes, frame, cross bars, shutters; built facing +Z in a group then turned */
  function windowAt(name, x, y, z, ry, w = .8, h = 1, shutters = true, parent = root) {
    const g = group(name, x, y, z, ry, parent);
    box('pane', w, h, .06, C.glass, 0, 0, 0, g);
    box('frame-top', w + .2, .12, .14, C.timber, 0, h, .04, g); box('sill', w + .3, .1, .2, C.timber, 0, -.1, .06, g);
    box('frame-l', .1, h, .14, C.timber, -w / 2 - .05, 0, .04, g); box('frame-r', .1, h, .14, C.timber, w / 2 + .05, 0, .04, g);
    box('mullion', .06, h, .1, C.timber, 0, 0, .05, g); box('transom', w, .06, .1, C.timber, 0, h * .5, .05, g);
    if (shutters) for (const s of [-1, 1]) { const sh = box('shutter', w * .5, h, .07, C.plank, s * (w * .5 + .16), 0, .12, g, .6); box('shutter-band', w * .5, .07, .04, C.iron, s * (w * .5 + .16), h * .25, .17, g); box('shutter-band', w * .5, .07, .04, C.iron, s * (w * .5 + .16), h * .75, .17, g) }
    return g;
  }
  function lantern(name, x, y, z, ry = 0, parent = root) {
    const g = group(name, x, y, z, ry, parent);
    box('bracket', .06, .06, .42, C.iron, 0, .5, .2, g); box('cage', .24, .32, .24, C.lantern, 0, 0, .42, g);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box('cage-bar', .04, .34, .04, C.iron, a * .12, -.01, .42 + b * .12, g);
    box('cap', .32, .08, .32, C.iron, 0, .32, .42, g); const top = mesh('cap-top', new THREE.ConeGeometry(.2, .16, 4), C.iron, g); top.position.set(0, .48, .42); top.rotation.y = Math.PI / 4;
    const L = new THREE.PointLight(0xffb45a, 0, 6, 2); L.name = 'lamp-' + name; L.position.set(0, .16, .5); g.add(L); return g;
  }
  function crate(name, x, z, s = .7, y = 0, ry = 0, parent = root) {
    const g = group(name, x, y, z, ry, parent); box('box', s, s * .8, s, C.plank, 0, 0, 0, g, .7);
    for (const e of [-1, 1]) { box('rim', s + .04, .08, .08, C.timber, 0, 0, e * s / 2, g); box('rim', s + .04, .08, .08, C.timber, 0, s * .8 - .08, e * s / 2, g); box('rim', .08, .08, s + .04, C.timber, e * s / 2, 0, 0, g); box('rim', .08, .08, s + .04, C.timber, e * s / 2, s * .8 - .08, 0, g); box('post', .08, s * .8, .08, C.timber, e * s / 2, 0, s / 2, g); box('post', .08, s * .8, .08, C.timber, e * s / 2, 0, -s / 2, g) }
    const x1 = box('brace', s * 1.15, .07, .05, C.timber, 0, s * .37, s / 2 + .03, g); x1.rotation.z = .65; return g;
  }
  function barrel(name, x, z, h = .9, parent = root) { const g = group(name, x, 0, z, 0, parent); const b = mesh('staves', new THREE.CylinderGeometry(.32, .32, h, 14), C.plank, g); b.position.y = h / 2; const bulge = mesh('belly', new THREE.CylinderGeometry(.35, .35, h * .5, 14), C.plank, g); bulge.position.y = h / 2; for (const y of [.15, .5, .85]) { const r = mesh('hoop', new THREE.TorusGeometry(y === .5 ? .355 : .33, .025, 6, 18), C.iron, g); r.rotation.x = Math.PI / 2; r.position.y = h * y } const top = mesh('lid', new THREE.CircleGeometry(.31, 14), C.plank, g); top.rotation.x = -Math.PI / 2; top.position.y = h + .001; return g }
  function sack(name, x, z, s = .45, parent = root) { const o = blob(name, s, C.sack, x, s * .75, z, parent, 1); o.scale.set(1, 1.15, .9); const tie = cyl(name + '-neck', .08, .14, .22, C.sack, x, s * 1.55, z, 8, parent); return o }
  function leafBall(name, r, x, y, z, parent = root, n = 14) {
    const g = group(name, x, y, z, 0, parent);
    for (let i = 0; i < n; i++) { const q = mesh('leaf-card', new THREE.PlaneGeometry(r * 1.7, r * 1.7), C.foliage, g); const a = rr(0, 6.28), e = rr(-.6, 1.2), d = r * rr(.25, .6);
      q.position.set(Math.cos(a) * Math.cos(e) * d, Math.sin(e) * d * .8, Math.sin(a) * Math.cos(e) * d); q.rotation.set(rr(-1.2, 1.2), rr(0, 6.28), rr(0, 6.28)) }
    const core = blob('leaf-core', r * .5, C.leaf, 0, 0, 0, g, 1); return g;
  }
  function bush(name, x, z, s = .6, flowers = 0, parent = root) {
    const g = group(name, x, 0, z, 0, parent); for (let i = 0; i < 3; i++) leafBall('leaves', s * rr(.6, .85), rr(-s * .4, s * .4), s * rr(.4, .6), rr(-s * .4, s * .4), g, 10);
    for (let i = 0; i < flowers; i++) blob('flower', .07, rnd() < .6 ? C.flowerY : C.flowerW, rr(-s * .6, s * .6), s * rr(.6, 1), rr(-s * .5, s * .6), g, 0); return g;
  }
  function tree(name, x, z, h = 4.5, r = 1.8, parent = root) {
    const g = group(name, x, 0, z, 0, parent); cyl('trunk', .18, .3, h * .55, C.bark, 0, 0, 0, 8, g);
    for (let i = 0; i < 10; i++) { const a = rr(0, 6.28), d = rr(0, r * .75); leafBall('canopy', r * rr(.45, .6), Math.cos(a) * d, h * .5 + rr(.4, r * 1.2), Math.sin(a) * d, g, 14) } return g;
  }
  function vine(name, pts, parent = root) { pts.forEach(([x, y, z], i) => { const g = group(name, x, y, z, 0, parent); for (let k = 0; k < 3; k++) { const q = mesh('leaf-card', new THREE.PlaneGeometry(.45, .45), C.foliage, g); q.rotation.set(rr(-.5, .5), rr(-.6, .6) + (name.endsWith('x') ? Math.PI / 2 : 0), rr(0, 6.28)) } }) }
  function tuft(name, x, z, parent = root) { const g = group(name, x, 0, z, rr(0, 6), parent); for (let i = 0; i < 5; i++) { const b = mesh('blade', new THREE.ConeGeometry(.05, rr(.2, .45), 3), C.grass, g); b.position.set(rr(-.15, .15), .12, rr(-.15, .15)); b.rotation.z = rr(-.4, .4) } return g }

  /* ================= ground: dirt yard 17 × 15 m, grassy rim ================= */
  const Y0 = 0, X0 = -9.6, X1 = 7.2, Z0 = -4.8, Z1 = 9.4;
  box('yard', X1 - X0, .12, Z1 - Z0, C.dirt, (X0 + X1) / 2, -.12, (Z0 + Z1) / 2);
  for (let i = 0; i < 70; i++) { const side = i % 4, t = rnd(); const x = side < 2 ? X0 + t * (X1 - X0) : (side === 2 ? X0 + rr(0, .8) : X1 - rr(0, .8)); const z = side >= 2 ? Z0 + t * (Z1 - Z0) : (side === 0 ? Z1 - rr(0, .8) : Z0 + rr(0, .8)); tuft('grass-tuft', x, z) }
  for (let i = 0; i < 26; i++) tuft('grass-tuft', rr(X0 + 1, X1 - 1), rr(Z0 + 1, Z1 - 1));
  for (let i = 0; i < 12; i++) { const s = blob('pebble', rr(.08, .2), C.stone, rr(X0, X1), 0, rnd() < .5 ? Z1 - rr(0, 1) : rr(Z0, Z1), root, 0); s.scale.y = .5 }

  /* ================= main house: 8 × 6 m, ridge along X, door gable at +X ================= */
  const HX0 = -4, HX1 = 4, HZ0 = -3, HZ1 = 3, WH = 3.6, RISE = 4.1;
  const H = group('main-house');
  box('plinth', 8.3, .45, 6.3, C.stone, 0, 0, 0, H, 1.2);
  box('walls', 8, WH - .45, 6, C.plaster, 0, .45, 0, H);
  /* timber frame: corner posts, sill & wall plates, studs, braces on the two visible walls */
  for (const [x, z] of [[HX0, HZ0], [HX0, HZ1], [HX1, HZ0], [HX1, HZ1]]) box('corner-post', .3, WH, .3, C.timber, x, .3, z, H);
  for (const z of [HZ0, HZ1]) { box('wall-plate', 8.3, .26, .3, C.timber, 0, WH - .1, z, H); box('mid-rail', 8.3, .2, .26, C.timber, 0, 1.55, z, H) }
  for (const x of [HX0, HX1]) { box('wall-plate', .3, .26, 6.3, C.timber, x, WH - .1, 0, H); box('mid-rail', .26, .2, 6.3, C.timber, x, 1.55, 0, H) }
  for (const x of [-2.6, -1.2, 1.4, 2.6]) box('stud', .22, WH - .6, .22, C.timber, x, .45, HZ1 + .06, H);
  for (const z of [-1.7, 1.75]) box('stud', .22, WH - .6, .22, C.timber, HX1 + .06, .45, z, H);
  for (const [x, s] of [[-3.3, 1], [3.3, -1]]) { const b = box('brace', .18, 1.75, .16, C.timber, x, 1.6, HZ1 + .08, H); b.geometry.translate(-x, -2.47, -(HZ1 + .08)); b.position.set(x, 2.47, HZ1 + .08); b.rotation.z = s * .7 }
  /* ground-floor windows on the long side, door + window on the gable end */
  windowAt('window-side', -.1, 1.75, HZ1 + .12, 0, .9, 1.05, true, H);
  windowAt('window-side-small', -3.0, 1.85, HZ1 + .12, 0, .55, .7, false, H);
  windowAt('window-gable', HX1 + .12, 1.0, -1.7, Math.PI / 2, .75, .95, true, H);
  /* door: arched plank door in a stone surround */
  const D = group('front-door', HX1 + .05, .45, .9, Math.PI / 2, H);
  { const s = new THREE.Shape(); s.moveTo(-.55, 0); s.lineTo(.55, 0); s.lineTo(.55, 1.75); s.absarc(0, 1.75, .55, 0, Math.PI, false); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }); const uv = geo.attributes.uv; const p = geo.attributes.position; for (let k = 0; k < p.count; k++) uv.setXY(k, p.getX(k) / 1.2, p.getY(k) / 1.2);
    mesh('door-leaf', geo, C.plank, D).position.z = .02;
    const fr = new THREE.Shape(); fr.moveTo(-.8, 0); fr.lineTo(.8, 0); fr.lineTo(.8, 1.75); fr.absarc(0, 1.75, .8, 0, Math.PI, false); fr.closePath(); fr.holes.push(s);
    const fg = new THREE.ExtrudeGeometry(fr, { depth: .2, bevelEnabled: false }); const fu = fg.attributes.uv; const fp = fg.attributes.position; for (let k = 0; k < fp.count; k++) fu.setXY(k, fp.getX(k) / 1.6, fp.getY(k) / 1.6);
    mesh('door-surround', fg, C.stone, D);
    for (const y of [.35, 1.35]) box('door-strap', .9, .08, .03, C.iron, -.05, y, .13, D); box('door-ring', .1, .1, .05, C.brass, .3, 1.0, .14, D) }
  /* steps up to the door */
  for (let i = 0; i < 3; i++) box('step', .55, .15, 1.9 - i * .1, C.stone, HX1 + .45 + (2 - i) * .45, i * .15, .9, root, 1.2);
  /* door hood: small green roof on brackets */
  gableRoof('door-hood', 1.5, 2.3, .7, HX1 + .75, 2.75, .9, 'x', root, { boards: [1] });
  for (const z of [-.15, 1.95]) { box('hood-bracket', 1.3, .16, .16, C.timber, HX1 + .65, 2.62, z); const k = box('hood-knee', .14, .9, .12, C.timber, 0, 0, 0); k.geometry.translate(0, -.45, 0); k.position.set(HX1 + .7, 2.62, z); k.rotation.z = -.7 }
  lantern('door-lantern', HX1 + .15, 2.05, -.25, Math.PI / 2);
  /* main roof */
  gableRoof('main-roof', 9.2, 7.4, RISE, 0, WH + .05, 0, 'x');
  gableWall('gable-east', 6.2, RISE, HX1 + .1, WH, 0, Math.PI / 2); gableWall('gable-west', 6.2, RISE, HX0 - .1, WH, 0, -Math.PI / 2);
  /* gable-end half timbering + upstairs window */
  { const gx = HX1 + .18; box('gable-tie', .2, .24, 6.3, C.timber, gx, WH + .05, 0); box('gable-king', .2, RISE - .3, .22, C.timber, gx, WH + .1, 0);
    box('gable-collar', .2, .2, 3.4, C.timber, gx, WH + 1.75, 0); for (const z of [-1.75, 1.75]) box('gable-post', .2, 1.75, .2, C.timber, gx, WH + .05, z);
    for (const s of [-1, 1]) { const b = box('gable-brace', .18, 1.5, .16, C.timber, 0, 0, 0); b.geometry.translate(0, -.75, 0); b.position.set(gx, WH + 1.75, s * .45); b.rotation.x = s * .75 }
    windowAt('window-upper', gx + .02, WH + .5, -.9, Math.PI / 2, .6, .9, true, root) }
  /* dormer on the +Z slope */
  { const dx = -.6, dz = 1.7, dy = WH + 1.35, R = group('dormer', dx, dy, dz);
    box('dormer-cheek', 1.6, 1.5, 1.6, C.plaster, 0, -.1, 0, R); box('dormer-post', .16, 1.4, .16, C.timber, -.72, 0, .82, R); box('dormer-post', .16, 1.4, .16, C.timber, .72, 0, .82, R);
    windowAt('dormer-window', 0, .25, .85, 0, .6, .8, false, R);
    gableRoof('dormer-roof', 2.0, 2.0, .9, 0, 1.35, .15, 'z', R, { boards: [-1] });
    gableWall('dormer-gable', 1.7, .85, 0, 1.33, .85, 0, R) }
  /* stone chimney at the back-left of the ridge */
  { const cx = -2.6, cz = -1.0; box('chimney', 1.1, 4.4, 1.1, C.stone, cx, WH + 1.3, cz, root, 1.2); box('chimney-cap', 1.35, .22, 1.35, C.stone, cx, WH + 5.7, cz, root, 1.2); box('chimney-pot', .75, .5, .75, C.plank, cx, WH + 5.92, cz, root, .8); box('chimney-flue', .45, .05, .45, C.iron, cx, WH + 6.43, cz) }
  /* green banner and vines on the long side */
  { const b = mesh('banner', new THREE.PlaneGeometry(.75, 1.5), C.banner); b.position.set(1.3, 1.85, HZ1 + .2); box('banner-rod', 1, .06, .06, C.iron, 1.3, 2.6, HZ1 + .22) }
  vine('vine', Array.from({ length: 12 }, (_, i) => [2.45 + Math.sin(i) * .25, .5 + i * .28, HZ1 + .25]));
  vine('vine', Array.from({ length: 10 }, (_, i) => [-1.75 + Math.sin(i * 1.3) * .3, .6 + i * .3, HZ1 + .25]));
  vine('vine-x', Array.from({ length: 10 }, (_, i) => [HX1 + .3, .6 + i * .3, 2.6 + Math.sin(i) * .25]));

  /* ================= wood shed (left wing) + awning ================= */
  const SX0 = -7.4, SX1 = -4, SZ0 = -1.8, SZ1 = 2.4, SH = 2.3;
  for (const [x, z] of [[SX0, SZ0], [SX0, SZ1], [SX1, SZ1], [-5.7, SZ1]]) box('shed-post', .22, SH, .22, C.timber, x, 0, z);
  box('shed-back', SX1 - SX0, SH, .14, C.plank, (SX0 + SX1) / 2, 0, SZ0, root, .8); box('shed-side', .14, SH, SZ1 - SZ0, C.plank, SX0, 0, (SZ0 + SZ1) / 2, root, .8);
  box('shed-beam', SX1 - SX0 + .3, .2, .22, C.timber, (SX0 + SX1) / 2, SH, SZ1);
  gableRoof('shed-roof', SZ1 - SZ0 + .8, SX1 - SX0 + 1, 1.6, (SX0 + SX1) / 2, SH + .1, (SZ0 + SZ1) / 2 + .2, 'z');
  gableWall('shed-gable', SX1 - SX0 + .2, 1.6, (SX0 + SX1) / 2, SH + .1, SZ1 + .05, 0);
  box('shed-gable-tie', SX1 - SX0 + .3, .18, .18, C.timber, (SX0 + SX1) / 2, SH + .12, SZ1 + .1);
  /* log pile: rows of logs with visible ends */
  for (let r = 0; r < 5; r++) for (let i = 0; i < 6 - (r % 2); i++) { const L = cyl('log', .2, .2, 1.9, C.bark, -6.9 + i * .4 + (r % 2) * .2, 0, .2, 9); L.rotation.x = Math.PI / 2; L.position.y = .2 + r * .36; const e = mesh('log-end', new THREE.CircleGeometry(.19, 9), C.logEnd); e.position.set(L.position.x, L.position.y, 1.16) }
  crate('shed-crate', -4.9, .5, .75); crate('shed-crate', -4.9, .5, .65, .6, .3); sack('shed-sack', -5.2, 1.7);
  /* awning over the work corner */
  { const AX0 = -9, AX1 = -6, AZ0 = 2.4, AZ1 = 5.2; for (const [x, z] of [[AX0, AZ1], [AX1, AZ1], [AX0, AZ0 + .1]]) box('awning-post', .18, 2.4, .18, C.timber, x, 0, z);
    box('awning-rail', AX1 - AX0, .16, .16, C.timber, (AX0 + AX1) / 2, 2.35, AZ1);
    const geo = new THREE.PlaneGeometry(AX1 - AX0 + .4, AZ1 - AZ0 + .4, 12, 6); const p = geo.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, -Math.sin((p.getX(k) / (AX1 - AX0) + .5) * Math.PI * 4) * .04 - (1 - Math.cos(p.getY(k) * 1.1)) * .1); geo.computeVertexNormals();
    const a = mesh('awning', geo, C.canvas); a.rotation.x = -Math.PI / 2 + .32; a.position.set((AX0 + AX1) / 2, 2.62, (AZ0 + AZ1) / 2);
    crate('awning-crate', -8.3, 3.6, .7); crate('awning-crate', -7.4, 3.7, .7, 0, .1); crate('awning-crate', -7.9, 3.6, .6, .56, .4); sack('awning-sack', -6.6, 4.4, .4); barrel('awning-barrel', -8.4, 4.7) }

  /* ================= lean-to with crates (right, behind the door gable) ================= */
  { const LX0 = 4.3, LX1 = 6.6, LZ0 = -3.4, LZ1 = -.6; for (const [x, z] of [[LX1, LZ0], [LX1, LZ1]]) box('leanto-post', .2, 2.1, .2, C.timber, x, 0, z);
    const LR = group('leanto-roof', LX0 - .1, 2.95, (LZ0 + LZ1) / 2); LR.rotation.z = -.32; const len = (LX1 - LX0 + .7) / Math.cos(.32);
    box('leanto-boards', len, .1, LZ1 - LZ0 + .7, C.plank, len / 2, 0, 0, LR, .8); for (let i = 0; i < 4; i++) box('leanto-rafter', len, .14, .14, C.timber, len / 2, -.14, -(LZ1 - LZ0) / 2 + i * (LZ1 - LZ0) / 3, LR);
    box('leanto-beam', .2, .2, LZ1 - LZ0 + .4, C.timber, LX1, 2.05, (LZ0 + LZ1) / 2);
    crate('leanto-crate', 5.2, -2.6, .85); crate('leanto-crate', 5.25, -2.5, .75, .68, .15); crate('leanto-crate', 6.1, -1.6, .7); crate('leanto-crate', 6.2, .2, .8); crate('leanto-crate', 6.1, .25, .6, .64, .4); sack('leanto-sack', 6.6, 1.4, .42); crate('yard-crate', 5.6, 2.2, .65) }

  /* ================= front yard: weapon rack, shield, workbench, pots, dummy, stumps ================= */
  { const R = group('weapon-rack', -2.0, 0, HZ1 + .55);
    box('rack-rail', 2.4, .12, .12, C.timber, 0, 1.25, 0, R); box('rack-base', 2.4, .14, .45, C.timber, 0, .1, .05, R); for (const x of [-1.15, 1.15]) box('rack-leg', .14, 1.45, .14, C.timber, x, 0, 0, R);
    for (let i = 0; i < 7; i++) { const x = -1 + i * .33, kind = i % 3; box('weapon-shaft', .05, 1.55, .05, kind === 1 ? C.timber : C.steel, x, .2, .12, R).rotation.x = -.12;
      if (kind === 0) box('sword-guard', .3, .05, .06, C.brass, x, 1.0, .02, R); if (kind === 1) { const ax = box('axe-head', .32, .26, .04, C.steel, x + .1, 1.5, .0, R) } if (kind === 2) { const sp = mesh('spear-tip', new THREE.ConeGeometry(.06, .3, 4), C.steel, R); sp.position.set(x, 1.85, -.02) } } }
  { const s = group('shield', -.3, .55, HZ1 + 1.0, -.3); const d = mesh('shield-face', new THREE.CylinderGeometry(.5, .5, .08, 20), C.plank, s); d.rotation.x = Math.PI / 2 - .25; const rim = mesh('shield-rim', new THREE.TorusGeometry(.5, .04, 6, 22), C.iron, s); rim.rotation.x = -.25; const b = mesh('shield-boss', new THREE.SphereGeometry(.12, 10, 6), C.steel, s); b.position.set(0, .02, .08) }
  barrel('rack-barrel', -3.7, HZ1 + .7);
  { const B = group('workbench', 1.9, 0, HZ1 + .8); box('bench-top', 1.6, .12, .7, C.plank, 0, .8, 0, B); for (const [x, z] of [[-.7, -.28], [.7, -.28], [-.7, .28], [.7, .28]]) box('bench-leg', .12, .8, .12, C.timber, x, 0, z, B); box('bench-shelf', 1.5, .08, .6, C.plank, 0, .25, 0, B);
    crate('bench-box', .3, 0, .4, .92, .2, B); box('bench-tool', .5, .05, .08, C.steel, -.4, .93, .1, B) }
  crate('yard-crate', 2.9, HZ1 + 1.5, .75, 0, .2);
  for (const [x, z] of [[HX1 + .8, 2.4], [HX1 + 2.1, -.4], [3.3, HZ1 + 2.5]]) { cyl('flower-pot', .22, .16, .36, C.pot, x, 0, z, 10); bush('pot-plant', x, z + .02, .32, 5).position.y = .25 }
  /* training dummy */
  { const Dm = group('training-dummy', -4.6, 0, 7.3, .5); box('dummy-foot', 1.1, .12, .16, C.timber, 0, 0, 0, Dm); box('dummy-foot', .16, .12, 1.1, C.timber, 0, 0, 0, Dm);
    cyl('dummy-post', .08, .1, 1.2, C.timber, 0, .1, 0, 8, Dm); cyl('dummy-body', .3, .26, .9, C.straw, 0, 1.0, 0, 10, Dm); blob('dummy-head', .24, C.straw, 0, 2.15, 0, Dm, 1); box('dummy-arm', 1.4, .16, .16, C.straw, 0, 1.55, 0, Dm);
    for (const y of [1.15, 1.6]) { const r = mesh('dummy-rope', new THREE.TorusGeometry(.29, .03, 6, 14), C.timber, Dm); r.rotation.x = Math.PI / 2; r.position.y = y } }
  /* chopping stumps + axe */
  for (const [x, z, h, r] of [[1.4, 8.4, .75, .38], [.3, 8.0, .45, .3], [2.4, 9.1, .5, .32], [1.6, 9.5, .35, .3]]) { cyl('stump', r, r * 1.1, h, C.bark, x, 0, z, 12); const top = mesh('stump-top', new THREE.CircleGeometry(r, 12), C.logEnd); top.rotation.x = -Math.PI / 2; top.position.set(x, h + .002, z) }
  { const A = group('stump-axe', 1.4, .75, 8.4, .6); const h = cyl('axe-handle', .03, .035, .8, C.timber, 0, 0, 0, 6, A); h.rotation.z = .3; box('axe-blade', .3, .2, .05, C.steel, .1, .05, 0, A) }
  /* bushes and trees around the plot (trees behind the house, bushes on the rim) */
  for (let i = 0; i < 16; i++) { const t = i / 15; bush('rim-bush', X0 + .5 + t * 6.5, Z1 - rr(.2, .7), rr(.5, .8), 3) }
  for (let i = 0; i < 10; i++) bush('rim-bush', X0 + rr(.2, .7), Z0 + 4 + i * .55, rr(.35, .55), 2);
  for (let i = 0; i < 9; i++) bush('rim-bush', X1 - rr(.2, .6), 1 + i * .9, rr(.3, .5), 1);
  for (const [x, z, s, f] of [[-8.4, 8.8, .9, 6], [-7.3, 9.4, .7, 4], [-8.6, 6.6, .7, 3], [-2.6, 9.6, .6, 3], [6.9, 6.0, .7, 2], [7.2, 3.6, .6, 2], [4.4, 9.4, .55, 3], [-8.6, -1.4, .8, 2], [7.3, -3.2, .7, 1]]) bush('bush', x, z, s, f);
  for (const [x, z, h, r] of [[-6.8, -3.9, 4.8, 1.9], [-1.6, -4.3, 5.6, 2.1], [3.6, -4.2, 4.8, 1.9], [6.5, -3.6, 4.0, 1.7], [-8.9, -1.0, 3.8, 1.5]]) tree('tree', x, z, h, r);

  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } });

  /* ---------- site data: same format as hotel-v5/site.json (u = X, v = −Z) ---------- */
  const rect = (role, x0, x1, z0, z1) => ({ role, x: +((x0 + x1) / 2).toFixed(3), y: +(-(z0 + z1) / 2).toFixed(3), w: +(x1 - x0).toFixed(3), d: +(z1 - z0).toFixed(3) });
  const site = {
    version: 1, name: 'Hero house (บ้านของเรา)', axes: 'GLB XZ ground, Y up. Gameplay local (u,v,h) maps to GLB (u,h,-v).',
    blocks: [rect('wall', HX0 - .15, HX1 + .15, HZ0 - .15, HZ1 + .15), rect('wall', SX0 - .1, SX1, SZ0 - .1, SZ1 + .1), rect('crate', -9.1, -5.9, 3.2, 5.2),
      rect('crate', 4.6, 6.9, -3.4, 0.8), rect('rack', -3.3, -.7, HZ1 + .2, HZ1 + .9), { role: 'barrel', x: -3.7, y: -(HZ1 + .7), r: .4 }, rect('bench', 1.0, 3.3, HZ1 + .35, HZ1 + 1.9),
      rect('step-rail', HX1, HX1 + 1.5, -.15, -.05), { role: 'dummy', x: -4.6, y: -7.3, r: .45 }, { role: 'stump', x: 1.4, y: -8.4, r: .4 }, { role: 'tree', x: -2.0, y: 4.9, r: .4 }],
    doors: { main: { u: +(HX1 + 1.6).toFixed(2), v: -.9, facing: 'east' } },
    yard: { x0: X0, x1: X1, z0: Z0, z1: Z1 },
  };
  return { group: root, site };
}
