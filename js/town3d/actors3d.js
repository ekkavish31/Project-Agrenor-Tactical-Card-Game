// v98.1523 · The 2D village's characters inside the 3D town (Fernvale 3D phase 2, 18 Dec 2026).
// Villagers (js/town-npcs.js), quest things (js/town-quest.js: goats, planks, pumpkins, strangers) and the party behind the hero
// (js/hero-follower.js · js/mip-follower.js) are drawn by their own code, exactly as in 2D: each one is drawn ONCE per frame into its
// own slot of one shared picture (an atlas), and that slot is shown on a camera-facing quad standing on the character's feet.
// The quads are depth-tested with the 3D town, so a villager walking behind a house is hidden by it (the 2D page sorted pictures by y).
// One texture upload per frame for every character together; only the slots in use are drawn.
//   const A = makeActors(THREE, scene, { scale });   A.draw(drawables, { k, ppu, feet, toward })   (see village-3d.html)
export function makeActors(THREE, S, opt = {}) {
  const SW = 150, SH = 210, COLS = 8, ROWS = 6, AS = opt.scale || 1, FOOT = 0.8;   // slot size in screen px; feet sit 80 % down the slot
  const cv = document.createElement('canvas'); cv.width = SW * COLS * AS; cv.height = SH * ROWS * AS;
  const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const pool = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    const t = tex.clone(); t.repeat.set(1 / COLS, 1 / ROWS); t.offset.set((i % COLS) / COLS, 1 - (Math.floor(i / COLS) + 1) / ROWS);
    const m = new THREE.SpriteMaterial({ map: t, toneMapped: false, fog: false, transparent: true, alphaTest: 0.03, depthWrite: false });
    const sp = new THREE.Sprite(m); sp.center.set(0.5, 1 - FOOT); sp.visible = false; sp.renderOrder = 2; S.add(sp); pool.push(sp);
  }
  let used = 0;
  // list: drawables {x, y, draw(g)} in the page's map pixels (project()); o.k = map px → screen px; o.ppu = screen px per metre;
  // o.feet(d) → [x, z] ground point of a drawable; o.toward = unit vector from the ground to the camera (the quad is pulled 0.5 m toward it,
  // so its own feet are not cut by the ground or a kerb just behind them)
  function draw(list, o) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    const n = Math.min(list.length, pool.length); let k = 0;
    for (let i = 0; i < n; i++) {
      const d = list[i], at = o.feet(d); if (!at) continue;
      const sx = (k % COLS) * SW * AS, sy = Math.floor(k / COLS) * SH * AS, sp = pool[k++];
      g.save(); g.beginPath(); g.rect(sx, sy, SW * AS, SH * AS); g.clip();
      // A zoom change must not crop a character to the atlas slot.
      const raster = Math.min(o.k, 1.45 / Math.max(1, window.MapScale.get('village')));
      const a = AS * raster; g.setTransform(a, 0, 0, a, sx + SW * AS / 2 - a * d.x, sy + SH * AS * FOOT - a * d.y);
      try { d.draw(g) } catch (e) { }
      g.restore();
      sp.visible = true; sp.position.set(at[0] + o.toward.x * 0.5, o.toward.y * 0.5, at[1] + o.toward.z * 0.5); sp.scale.set(SW * o.k / (o.ppu * raster), SH * o.k / (o.ppu * raster), 1);
      sp.material.opacity = d.alpha ?? 1;
    }
    for (let i = k; i < used; i++) pool[i].visible = false;
    used = k; for (let i = 0; i < k; i++) pool[i].material.map.needsUpdate = true;   // clones share one picture (source): three.js uploads it once
    return k;
  }
  return { draw, canvas: cv, count: () => used };
}
