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
// v98.1665 · a character with d.key keeps his picture until it can look different: a new picture 30 times a second while d.moving, d.calm ms apart (100) while he stands, at once when d.look
//   (where he faces, walking or not …) or his size changes. Where he stands is the quad's place, so he still glides at the full rate. Without d.key he is drawn in every frame, as before.
// v98.1707 · d.still() → { key, bob } when his picture is one that comes back (standing, the pictures of a walk; js/villager-draw.js still): each one is painted and sent to the graphics card
//   ONCE and shared by everybody who shows it; only the quad moves (bob = map px off the ground). Until then every walker was painted and uploaded in every frame of a slow computer:
//   about 20 pictures, 11 MB a frame, and that made it slower still (27 Dec 2026: 10 frames a second on a small Radeon). d.draw(g, true) paints such a picture, without the bob.
//   const A = makeActors(THREE, scene, { aura: true });   A.draw(drawables, { k, ppu, feet, toward, sharp, native, onScreen, sun, right })
// v98.1550 · the sun's shadow of a 2D character (user, 22 Dec 2026: "เงาแบบนี้ สวยมาก ทำให้หมดเลย"): an upright card with the character's own
// picture, turned square to the sun, that is not drawn itself but is seen by the scene's shadow map. So the shadow has the character's
// outline, follows the sun and the camera turns, falls over kerbs and walls, and disappears inside a house's shadow like every other shadow.
// The town's sky light is strong, so that shadow alone is faint on pale stone: the same outline is also laid flat on the ground, thin (and stronger
// on a phone without a shadow map, where it is the only one). Both fall on the same spot.
//   const c = sunCard(THREE, scene, texture, { foot, layer, top });   c.set(x, z, w, h, { dir, k (0 night … 1 day), mapped }, right, toward, y = height of the ground there)   c.hide()
export function sunCard(THREE, S, tex, opt = {}) {
  const geo = new THREE.PlaneGeometry(1, 1), top = opt.top ?? 1;   // top: leave out what floats above the head (the hero's arrow is in his picture)
  for (let i = 0; i < 4; i++) { const up = geo.attributes.uv.getY(i) > 0.5 ? top : 0; geo.attributes.uv.setY(i, up); geo.attributes.position.setY(i, up - (opt.foot ?? 0.2)) }
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide, colorWrite: false, depthWrite: false }));
  m.castShadow = true; m.frustumCulled = false; m.visible = false; m.name = 'sun-card'; m.raycast = () => { }; m.layers.set(opt.layer || 0); S.add(m); (S.userData.sunCards ||= []).push(m);   // js/town3d/still-shadow.js draws them into the shadow map
  const flat = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: 0, transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, fog: false }));
  flat.matrixAutoUpdate = false; flat.frustumCulled = false; flat.visible = false; flat.renderOrder = 1; flat.name = 'sun-flat'; flat.raycast = () => { }; flat.layers.set(opt.layer || 0); S.add(flat);
  const LIFT = 0.1;   // above the raised paving stones, moved along the view so that it still lies at the feet on screen
  m.maps = [m.material, flat.material];   // everything that shows his picture (makeActors changes it)
  m.hide = () => { m.visible = flat.visible = false };
  // w, h = the picture's size on the camera's own plane; the camera looks 30° down, so an upright card is 1 / cos 30° taller
  m.set = (x, z, w, h, light, right, toward, y = 0) => {
    const sun = light.dir;
    let nx = sun.x, nz = sun.z; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
    if (nz * right.x - nx * right.z < 0) { nx = -nx; nz = -nz }   // the card's own right side towards the right of the screen: no mirrored shadow
    m.position.set(x, y, z); m.rotation.y = Math.atan2(nx, nz); m.scale.set(w, h / Math.cos(Math.PI / 6), 1); m.visible = true;
    const hh = h / Math.cos(Math.PI / 6) / Math.max(0.35, sun.y), up = LIFT / toward.y;
    flat.matrix.set(nz * w, -sun.x * hh, 0, x + toward.x * up, 0, 0, 1, y + LIFT, -nx * w, -sun.z * hh, 0, z + toward.z * up, 0, 0, 0, 1); flat.matrixWorldNeedsUpdate = true;
    flat.material.opacity = (light.mapped ? 0.36 : 0.5) * light.k; flat.visible = light.k > 0.05;
  };
  return m;
}
export function makeActors(THREE, S, opt = {}) {
  const SW = 150, SH = 210, FOOT = 0.8, MAX = 48;   // slot size in map px at the old raster (feet sit 80 % down the slot)
  const slots = [], WALK = 32;
  function slot(i) {
    if (slots[i]) return slots[i];
    const cv = document.createElement('canvas'); cv.width = cv.height = 2;
    const g = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    const m = new THREE.SpriteMaterial({ map: tex, toneMapped: false, fog: false, transparent: true, alphaTest: 0.03, depthWrite: false });
    const sp = new THREE.Sprite(m); sp.center.set(0.5, 1 - FOOT); sp.visible = false; sp.renderOrder = 2; sp.layers.set(opt.layer || 0); S.add(sp);
    let aura = null;
    if (opt.aura) { aura = new THREE.Sprite(auraMaterial(THREE, tex)); aura.center.copy(sp.center); aura.visible = false; aura.renderOrder = 10; aura.layers.set(opt.layer || 0); S.add(aura) }
    const card = sunCard(THREE, S, tex, { foot: 1 - FOOT, layer: opt.layer });
    return slots[i] = { cv, g, tex, sp, aura, card, w: 0, h: 0 };
  }
  let used = 0, cur = null;
  // the pictures that come back: name → texture, the longest unseen goes first when they pass KEEP bytes
  const kept = new Map(), KEEP = opt.keep || 96e6; let bytes = 0, turn = 0;
  const show = (s, tex) => { if (s.shown === tex) return; s.shown = tex; s.sp.material.map = tex; for (let m = 0; m < s.card.maps.length; m++) s.card.maps[m].map = tex };
  function keep(key, w, h, paint) {
    let e = kept.get(key); if (e) { kept.delete(key); kept.set(key, e); e.turn = turn; return e.tex }
    for (const [k, old] of kept) { if (bytes < KEEP || old.turn >= turn - 1) break; old.tex.dispose(); bytes -= old.size; kept.delete(k) }
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'));
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
    tex.onUpdate = () => { cv.width = cv.height = 1; tex.onUpdate = null };   // the graphics card has it: no second copy in memory
    kept.set(key, { tex, size: w * h * 4, turn }); bytes += w * h * 4; draw.painted++; return tex;
  }
  // list: drawables {x, y, draw(g)} in the page's map pixels (project()); o.k = map px → screen px; o.ppu = screen px per metre;
  // o.size = character scale of the page when it is not the village's (sub-maps draw people bigger)
  // o.feet(d) → [x, z, height] ground point; o.toward = unit vector from the ground to the camera (the quad is pulled o.pull m, 0.5, toward it, so its own
  // feet are not cut by the ground or a kerb just behind them); o.sharp = texture px per screen px (device density); o.native = the art's
  // own px per map px (no point drawing finer); o.onScreen([x, z]) → false skips a character far off screen
  function draw(list, o) {
    const pull = o.pull ?? 0.5;
    const MS = o.size || Math.max(0.2, window.MapScale.get('village')), EW = SW * MS / 1.45, EH = SH * MS / 1.45;
    const res = Math.max(0.5, Math.min(o.native || 6, o.k * (o.sharp || 1.5)));   // texture px per map px
    const w = Math.ceil(EW * res), h = Math.ceil(EH * res);
    let k = 0; turn++; const now = performance.now(), here = new Set();
    // a person keeps his own slot although the order of the list (nearest first) changes all the time
    for (const d of list) if (d.key) here.add(d.key);
    const own = new Map(), free = []; slots.forEach((s, i) => { s.on = false; if (s.key && here.has(s.key) && !own.has(s.key)) own.set(s.key, i); else free.push(i) });
    for (const d of list) {
      if (k >= MAX) break;
      const at = o.feet(d); if (!at) continue;
      if (o.onScreen && !o.onScreen(at)) continue;
      let i = d.key ? own.get(d.key) : undefined; if (i === undefined) i = free.length ? free.shift() : slots.length; else own.delete(d.key);
      const s = slot(i), still = s.aura && d.follower ? null : d.still?.(); s.sp.center.y = 1 - FOOT;
      if (still) {   // a picture that comes back
        s.on = true; s.key = d.key || null; s.look = null; k++; show(s, keep(still.key + '|' + res.toFixed(3), w, h, g => { cur = g; ready(g, res, w, h, d); try { d.draw(g, true) } catch (e) { } }));
        s.sp.center.y -= still.bob / EH; place(s, d, at, o, EW, EH, pull); continue;
      }
      show(s, s.tex); const look = d.key ? d.key + '|' + (d.look ?? '') + '|' + res.toFixed(3) : null; k++; s.on = true; s.key = d.key || null; cur = s.g;
      if (!look || s.look !== look || s.w !== w || s.h !== h || now - s.at >= (d.moving ? WALK : d.calm || 100)) {
      s.look = look; s.at = now; draw.painted++;
      if (s.w !== w || s.h !== h) {   // a new size (zoom / resize): a new GPU picture (three.js keeps the old size otherwise)
        s.cv.width = w; s.cv.height = h; s.w = w; s.h = h; s.tex.dispose();
        if (s.aura) s.aura.material.userData.aura.auraStep.value.set(1 / w, 1 / h);
      } else { s.g.setTransform(1, 0, 0, 1, 0, 0); s.g.clearRect(0, 0, w, h) }
      ready(s.g, res, w, h, d);
      try { d.draw(s.g) } catch (e) { }
      s.tex.needsUpdate = true;
      }
      place(s, d, at, o, EW, EH, pull);
    }
    for (const s of slots) if (!s.on) { s.sp.visible = false; s.card.hide(); if (s.aura) s.aura.visible = false; s.look = null }
    used = k; cur = null;
    return k;
  }
  function ready(g, res, w, h, d) {
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.setTransform(res, 0, 0, res, w / 2 - res * d.x, h * FOOT - res * d.y); g.globalAlpha = 1; g.filter = 'none';
  }
  function place(s, d, at, o, EW, EH, pull) {
      const sx = EW * o.k / o.ppu, sy = EH * o.k / o.ppu;
      s.sp.visible = true; s.sp.position.set(at[0] + o.toward.x * pull, (at[2] || 0) + o.toward.y * pull, at[1] + o.toward.z * pull); s.sp.scale.set(sx, sy, 1);
      s.sp.material.opacity = d.alpha ?? 1;
      if (o.sun && (d.alpha ?? 1) > 0.5) s.card.set(at[0], at[1], sx, sy, o.sun, o.right, o.toward, at[2]); else s.card.hide();
      if (s.aura) { s.aura.visible = !!d.follower; if (d.follower) { s.aura.position.copy(s.sp.position); s.aura.scale.copy(s.sp.scale) } }
  }
  draw.painted = 0;   // pictures painted so far (tests)
  const forget = () => { for (const e of kept.values()) e.tex.dispose(); kept.clear(); bytes = 0 };   // the graphics card lost everything (webglcontextrestored)
  return { draw, forget, count: () => used, ctx: () => cur, kept: () => ({ n: kept.size, bytes }) };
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
