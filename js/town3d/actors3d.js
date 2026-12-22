// v98.1523 · The 2D village's characters inside the 3D town (Fernvale 3D phase 2, 18 Dec 2026).
// Villagers (js/town-npcs.js), quest things (js/town-quest.js: goats, planks, pumpkins, strangers) and the party behind the hero
// (js/hero-follower.js · js/mip-follower.js) are drawn by their own code, exactly as in 2D, and shown on a camera-facing quad standing
// on the character's feet. The quads are depth-tested with the 3D town, so a villager walking behind a house is hidden by it.
//
// v98.1533 (20 Dec 2026 · user: "ตัวตามเบลอหนักมาก · ภาพตัวละครเบลอหลายตัว · แก้ปัญหาแลค")
//   · each character has its OWN small canvas drawn at the screen's real pixel density (device pixels × 1.5 on a 1× screen, capped at the
//     art's own size), so nobody is upscaled any more. The old shared 1800 × 1890 picture was drawn below screen density (blurry on a
//     1.5× / 2× screen and when zoomed in) and was uploaded WHOLE every frame (~13.6 MB a frame); now only the characters on screen are
//     drawn and uploaded, each at its own size.
//   · same draw order as the hero (renderOrder 2 for both): three.js sorts them back to front, so a follower standing behind the lead is
//     drawn behind him (was always on top).
//   · the party (d.follower) gets the see-through aura behind buildings, like the hero (auraMaterial).
//   const A = makeActors(THREE, scene, { aura: true });   A.draw(drawables, { k, ppu, feet, toward, sharp, native, onScreen })
export function makeActors(THREE, S, opt = {}) {
  const SW = 150, SH = 210, FOOT = 0.8, MAX = 48;   // slot size in map px at the old raster (feet sit 80 % down the slot)
  const slots = [];
  function slot(i) {
    if (slots[i]) return slots[i];
    const cv = document.createElement('canvas'); cv.width = cv.height = 2;
    const g = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    const m = new THREE.SpriteMaterial({ map: tex, toneMapped: false, fog: false, transparent: true, alphaTest: 0.03, depthWrite: false });
    const sp = new THREE.Sprite(m); sp.center.set(0.5, 1 - FOOT); sp.visible = false; sp.renderOrder = 2; sp.layers.set(opt.layer || 0); S.add(sp);
    let aura = null;
    if (opt.aura) { aura = new THREE.Sprite(auraMaterial(THREE, tex)); aura.center.copy(sp.center); aura.visible = false; aura.renderOrder = 10; aura.layers.set(opt.layer || 0); S.add(aura) }
    return slots[i] = { cv, g, tex, sp, aura, w: 0, h: 0 };
  }
  let used = 0, cur = null;
  // list: drawables {x, y, draw(g)} in the page's map pixels (project()); o.k = map px → screen px; o.ppu = screen px per metre;
  // o.size = character scale of the page when it is not the village's (sub-maps draw people bigger)
  // o.feet(d) → [x, z] ground point; o.toward = unit vector from the ground to the camera (the quad is pulled 0.5 m toward it, so its own
  // feet are not cut by the ground or a kerb just behind them); o.sharp = texture px per screen px (device density); o.native = the art's
  // own px per map px (no point drawing finer); o.onScreen([x, z]) → false skips a character far off screen
  function draw(list, o) {
    const MS = o.size || Math.max(0.2, window.MapScale.get('village')), EW = SW * MS / 1.45, EH = SH * MS / 1.45;
    const res = Math.max(0.5, Math.min(o.native || 6, o.k * (o.sharp || 1.5)));   // texture px per map px
    const w = Math.ceil(EW * res), h = Math.ceil(EH * res);
    let k = 0;
    for (const d of list) {
      if (k >= MAX) break;
      const at = o.feet(d); if (!at) continue;
      if (o.onScreen && !o.onScreen(at)) continue;
      const s = slot(k++); cur = s.g;
      if (s.w !== w || s.h !== h) {   // a new size (zoom / resize): a new GPU picture (three.js keeps the old size otherwise)
        s.cv.width = w; s.cv.height = h; s.w = w; s.h = h; s.tex.dispose();
        if (s.aura) s.aura.material.userData.aura.auraStep.value.set(1 / w, 1 / h);
      } else { s.g.setTransform(1, 0, 0, 1, 0, 0); s.g.clearRect(0, 0, w, h) }
      s.g.imageSmoothingEnabled = true; s.g.imageSmoothingQuality = 'high';
      s.g.setTransform(res, 0, 0, res, w / 2 - res * d.x, h * FOOT - res * d.y);
      s.g.globalAlpha = 1; s.g.filter = 'none';
      try { d.draw(s.g) } catch (e) { }
      s.tex.needsUpdate = true;
      const sx = EW * o.k / o.ppu, sy = EH * o.k / o.ppu;
      s.sp.visible = true; s.sp.position.set(at[0] + o.toward.x * 0.5, o.toward.y * 0.5, at[1] + o.toward.z * 0.5); s.sp.scale.set(sx, sy, 1);
      s.sp.material.opacity = d.alpha ?? 1;
      if (s.aura) { s.aura.visible = !!d.follower; if (d.follower) { s.aura.position.copy(s.sp.position); s.aura.scale.copy(s.sp.scale) } }
    }
    for (let i = k; i < used; i++) { slots[i].sp.visible = false; if (slots[i].aura) slots[i].aura.visible = false }
    used = k; cur = null;
    return k;
  }
  return { draw, count: () => used, ctx: () => cur };
}

// The see-through aura (user, 20 Dec 2026: "เวลาเดินหลังตึก ภาพโปร่งใสน้อยไป ขอแบบออร่าใส · ให้ตัวตามได้ออร่าใสด้วย"):
// a second copy of a character's quad drawn ONLY where a building (or anything solid) is in front of it (depth test GreaterDepth):
// a bright glowing rim around the body's outline + the body itself faint and tinted, so the hero and the party read clearly through walls.
// Same picture as the character (no extra drawing): the rim is found in the shader from the picture's alpha (16 taps, two rings).
export function auraMaterial(THREE, map, color = 0xbff0ff) {
  const m = new THREE.SpriteMaterial({ map, transparent: true, toneMapped: false, fog: false, depthWrite: false, alphaTest: 0.02 });
  m.depthFunc = THREE.GreaterDepth;
  const u = { auraStep: { value: new THREE.Vector2(1 / 512, 1 / 512) }, auraColor: { value: new THREE.Color(color) } };
  m.userData.aura = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = 'uniform vec2 auraStep;\nuniform vec3 auraColor;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      vec4 tx = texture2D( map, vMapUv );
      float ring = 0.0;
      for ( int i = 0; i < 8; i ++ ) {
        float an = float( i ) * 0.7853982;
        vec2 dd = vec2( cos( an ), sin( an ) ) * auraStep;
        ring = max( ring, texture2D( map, vMapUv + dd * 2.5 ).a );
        ring = max( ring, texture2D( map, vMapUv + dd * 5.5 ).a * 0.5 );
      }
      float body = smoothstep( 0.15, 0.6, tx.a );
      float rim = clamp( ring - body, 0.0, 1.0 );
      vec3 inside = mix( tx.rgb, auraColor, 0.5 );
      diffuseColor = vec4( mix( auraColor, inside, body ), max( body * 0.5, rim * 0.9 ) * diffuseColor.a );`);
  };
  m.customProgramCacheKey = () => 'agrenor-aura-v1';
  return m;
}
