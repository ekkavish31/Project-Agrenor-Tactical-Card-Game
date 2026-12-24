// World map in the R20 look, test page (world-r20-test.html, 23 Dec 2026): Fernvale to Thornwatch. Nothing here touches the game or its saves.
import { loadModels } from '../town3d/scene.js';
import { loadR18, R18_DIR } from '../town3d/r18.js';
import { makeLens, seeThrough } from '../town3d/clay.js';
import { auraMaterial } from '../town3d/actors3d.js';
import { makeGround, makeTiles, hexXZ, softLine, smooth } from './ground.js';
import { plant, MODELS_USED } from './growth.js';

const { THREE, GLTFLoader } = window.THREE3, $ = i => document.getElementById(i), Q = new URLSearchParams(location.search), D2 = Math.PI / 180;
const json = f => fetch('data/world-r20/' + f + '.json').then(r => r.json()), note = (t, k) => { $('loadText').textContent = t; $('load').querySelector('i').style.width = k * 100 + '%' };
const TALL = Q.get('tall') === '1' || location.hash === '#tall' ? 1 : .5, GZ = window.WORLD_R20_PLAIN ? '' : '.gz';

async function start() {
  const [T, near, far, HERO] = await Promise.all(['tiles', 'heights-near', 'heights-far', 'hero'].map(json)), tiles = makeTiles(T);
  const towns = [['home', 'เฟิร์นเวล', 7.6], ['thornwatch', 'ธอร์นวอตช์', 6]].map(([id, name, r]) => { const p = tiles.pts[id], [x, z] = hexXZ(p.c, p.r); return { id, name, r, x, z } });
  const [{ MODELS }, r18, G, frames] = await Promise.all([
    loadModels(THREE, GLTFLoader, MODELS_USED, n => ({ glb: R18_DIR + n + '.glb' + GZ }), (d, n) => note(`กำลังโหลดแผนที่ ${d}/${n}`, d / n)),
    loadR18(THREE), makeGround(THREE, { near, far, tiles, towns, tall: TALL }), loadFrames(HERO)]);

  // ---- picture
  const R = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); document.body.prepend(R.domElement);
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const S = new THREE.Scene(); S.background = new THREE.Color(0xb9c3b4); S.fog = new THREE.Fog(0xb9c3b4, 55, 230);
  const C = new THREE.PerspectiveCamera(30, 1, 2, 420); C.layers.enable(1);
  const LENS = makeLens(THREE, R, { deep: true }); LENS.focus = new THREE.Vector3();
  const hemi = new THREE.HemisphereLight(0xffeccc, 0x4a3a24, 1.6), sun = new THREE.DirectionalLight(0xffdcae, 2.8), sunDir = new THREE.Vector3(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .035; S.add(hemi, sun, sun.target);
  r18.materials(MODELS); const heroView = { value: new THREE.Vector3() }, seen = new Set(), glow = new Set();
  for (const m of Object.values(MODELS)) m.traverse(o => { if (!o.isMesh || seen.has(o.material)) return; seen.add(o.material); if (o.material.name.includes('foliage')) seeThrough(o.material, heroView); else glow.add(o.material) });
  S.add(G.group); const water = G.group.children.find(o => o.name === 'water').material, P = plant(THREE, S, { G, tiles, MODELS, towns });
  const lamps = towns.map(t => { const l = new THREE.PointLight(0xffa552, 0, 13, 1.6); l.position.set(t.x, G.heightAt(t.x, t.z) + 2.6, t.z - .6); S.add(l); return l });

  // ---- hero
  const H = { x: towns[0].x, z: towns[0].z + 0, y: 0, dir: 'SE', walking: false, t: 0, way: [], hours: 8 }, tall = 1.8 / HERO.body, cv = document.createElement('canvas'); cv.width = cv.height = 384; const g2 = cv.getContext('2d'), skin = new THREE.CanvasTexture(cv); skin.colorSpace = THREE.SRGBColorSpace; skin.generateMipmaps = false; skin.minFilter = THREE.LinearFilter;
  const body = new THREE.SpriteMaterial({ map: skin, transparent: true, toneMapped: false, fog: false, alphaTest: .03, depthWrite: false }), hidden = auraMaterial(THREE, skin); hidden.userData.aura.auraStep.value.set(1 / 384, 1 / 384);
  const me = [hidden, body].map((m, i) => { const s = new THREE.Sprite(m); s.center.set(HERO.anchor[0], 1 - HERO.anchor[1]); s.scale.set(tall, tall, 1); s.layers.set(1); s.renderOrder = i ? 2 : 10; S.add(s); return s });
  const caster = new THREE.Mesh(new THREE.PlaneGeometry(tall, tall).translate(0, tall * (HERO.anchor[1] - .5), 0), new THREE.MeshBasicMaterial({ map: skin, alphaTest: .4, colorWrite: false, depthWrite: false, side: THREE.DoubleSide })); caster.castShadow = true; caster.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: skin, alphaTest: .4, side: THREE.DoubleSide }); S.add(caster);
  let drawn = null; function paint() { const s = frames[H.dir][H.walking ? 'walk' : 'idle'], f = s[H.walking ? (H.t * 1000 / 85 | 0) % s.length : 0]; if (f === drawn) return; drawn = f; g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, 384, 384); if (f.flip) g2.setTransform(-1, 0, 0, 1, 384, 0); g2.drawImage(f.img, 0, 0, 384, 384); skin.needsUpdate = true }

  // ---- settings
  const V = { zoom: 1, zoomTo: 1, el: 24, day: 0, k: 0, kTo: 0, dusk: 0, duskTo: 0, blur: 1, pr: 1 }, DAYS = ['กลางวัน', 'เย็น', 'กลางคืน'], SHARP = [['ปกติ', 1], ['สูง', 1.5], ['สูงสุด', 2]]; let sharp = devicePixelRatio > 1 ? 1 : 0;
  const size = () => { V.pr = Math.min(devicePixelRatio, 2, SHARP[sharp][1]); if (devicePixelRatio === 1) V.pr = SHARP[sharp][1]; R.setPixelRatio(V.pr); R.setSize(innerWidth, innerHeight); LENS.size(innerWidth, innerHeight, V.pr); C.aspect = innerWidth / innerHeight };
  const show = () => { $('bDay').lastChild.textContent = DAYS[V.day]; $('bQ').lastChild.textContent = SHARP[sharp][0]; for (const [b, on] of [['bBlur', V.blur], ['bGrid', G.u.grid.value]]) { $(b).setAttribute('aria-pressed', !!on); $(b).lastChild.textContent = on ? 'เปิด' : 'ปิด' } $('bTall').lastChild.textContent = TALL === 1 ? 'เต็มตาม v6.6' : 'ครึ่งหนึ่ง' };
  $('bDay').onclick = () => { V.day = (V.day + 1) % 3; V.kTo = V.day === 2 ? 1 : 0; V.duskTo = V.day === 1 ? 1 : 0; show() }; $('bBlur').onclick = () => { V.blur ^= 1; show() }; $('bGrid').onclick = () => { G.u.grid.value ^= 1; show() }; $('bQ').onclick = () => { sharp = (sharp + 1) % 3; size(); show() };
  $('bTall').onclick = () => { location.hash = TALL === 1 ? '' : 'tall'; location.reload() };
  addEventListener('resize', size); size(); show();

  // ---- where the mouse points, and the way there
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); let over = null, press = null;
  function under(e) { mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(mouse, C); const o = ray.ray.origin, d = ray.ray.direction; let a = 2;
    for (let s = 4; s < 260; s += .5) { const x = o.x + d.x * s, y = o.y + d.y * s, z = o.z + d.z * s; if (y <= Math.max(G.heightAt(x, z), G.mask.water(x, z) > .4 ? G.levelAt(x, z) : -9)) { for (let k = 0, b = s; k < 7; k++) { const m = (a + b) / 2; if (o.y + d.y * m <= G.heightAt(o.x + d.x * m, o.z + d.z * m)) b = m; else a = m } const px = o.x + d.x * a, pz = o.z + d.z * a, B = G.bounds; return px > B.x0 && px < B.x1 && pz > B.z0 && pz < B.z1 ? tiles.pick(px, pz) : null } a = s } return null }
  const dots = new THREE.InstancedMesh(new THREE.CylinderGeometry(.17, .17, .04, 16), new THREE.MeshBasicMaterial({ color: 0xffb53d, toneMapped: false, fog: false, depthTest: false, transparent: true, opacity: .85 }), 160); dots.layers.set(1); dots.renderOrder = 1; dots.count = 0; dots.frustumCulled = false; S.add(dots);
  const M4 = new THREE.Matrix4(), lay = L => { dots.count = Math.min(160, L.length); L.slice(0, 160).forEach(([x, z], i) => dots.setMatrixAt(i, M4.makeTranslation(x, Math.max(G.heightAt(x, z), G.mask.water(x, z) > .4 ? G.levelAt(x, z) : -9) + .06, z))); dots.instanceMatrix.needsUpdate = true };
  const here = () => tiles.pick(H.x, H.z), say = t => { $('tip').textContent = t }, BN = { grass: 'ทุ่งหญ้า', forest: 'ป่า', hills: 'เนินเขา', highland: 'เขาสูง', swamp: 'บึง', snow: 'ทุ่งหิมะ', mountain: 'ภูเขา', water: 'น้ำลึก' }, nameOf = t => towns.find(p => { const [x, z] = hexXZ(t.c, t.r); return Math.hypot(x - p.x, z - p.z) < p.r * .7 })?.name || (t.road ? (t.road === 1 ? 'ถนนใหญ่' : 'ถนนรอง') : t.river ? 'ลำน้ำตื้น' : BN[t.biome]), dur = h => { const m = Math.round(h * 60), a = m / 60 | 0; return (a ? a + ' ชม. ' : '') + (m % 60 ? m % 60 + ' นาที' : a ? '' : '0 นาที') };
  function aim(t) { over = t; const pass = t && tiles.hours(t) < Infinity; if (t) { const [x, z] = hexXZ(t.c, t.r); G.u.hov.value.set(x, z, 1); G.u.hovC.value.setHex(pass ? 0xff9a1f : 0xc8321a) } else G.u.hov.value.z = 0; R.domElement.style.cursor = pass ? 'pointer' : 'default';
    if (H.walking) return; const p = pass && tiles.path(here(), t); if (p && p.hours) { lay(p.list.slice(1).map(q => hexXZ(q.c, q.r))); say(`${nameOf(t)} · เดิน ${dur(p.hours)}`) } else { lay([]); say(t && !pass ? `${nameOf(t)} · เดินผ่านไม่ได้` : 'คลิกช่องเพื่อเดิน หมุนล้อเมาส์เพื่อซูม') } }
  function go(t) { if (!t || tiles.hours(t) === Infinity) return false; const p = tiles.path(here(), t); if (!p || p.list.length < 2) return false; const L = p.list.map(q => hexXZ(q.c, q.r)); L[0] = [H.x, H.z]; H.way = softLine(L, 3).slice(1); H.walking = true; lay(p.list.slice(1).map(q => hexXZ(q.c, q.r))); say(`กำลังไป${nameOf(t)} · ${dur(p.hours)}`); return true }
  const el = R.domElement; el.tabIndex = 0; let queued = null; el.onpointermove = e => { queued = e }; el.onpointerleave = () => { queued = null; aim(null) }; el.onclick = e => { const t = under(e); aim(t); go(t) }; el.addEventListener('wheel', e => { e.preventDefault(); V.zoomTo = Math.min(3.4, Math.max(.72, V.zoomTo * Math.exp(e.deltaY * .0011))) }, { passive: false });

  // ---- one step of time
  const at = new THREE.Vector3(), dir = new THREE.Vector3(), cD = [new THREE.Color(0xb9c3b4), new THREE.Color(0xd9a878), new THREE.Color(0x232a45)]; let first = true, tick = 0, lookAt = new THREE.Vector3(1e9, 0, 0), lookZ = 0;
  function step(dt) {
    H.t += dt; let k = 1 - Math.exp(-dt * 7); if (first) k = 1;
    if (H.walking) { const t = here(), hrs = tiles.hours(t); let go = 3.3 * dt * Math.min(1.25, Math.max(.55, 1 / Math.sqrt(hrs || 1))); H.hours += go / 2 * (hrs < 9 ? hrs : 1);
      while (go > 0 && H.way.length) { const [x, z] = H.way[0], dx = x - H.x, dz = z - H.z, d = Math.hypot(dx, dz); if (d > .02) { const e = Math.abs(dx) < d * .12 ? H.dir[1] : dx > 0 ? 'E' : 'W', n = Math.abs(dz) < d * .12 ? H.dir[0] : dz > 0 ? 'S' : 'N'; H.dir = n + e } if (d <= go) { H.x = x; H.z = z; go -= d; H.way.shift() } else { H.x += dx / d * go; H.z += dz / d * go; go = 0 } }
      if (!H.way.length) { H.walking = false; lay([]); say('ถึง' + nameOf(here()) + 'แล้ว') } }
    const wet = G.mask.water(H.x, H.z) > .45; H.y = Math.max(G.heightAt(H.x, H.z), wet ? G.levelAt(H.x, H.z) - .16 : -9); paint();
    V.zoom += (V.zoomTo - V.zoom) * k; V.k += (V.kTo - V.k) * k * .4; V.dusk += (V.duskTo - V.dusk) * k * .4;
    const out = smooth(1.25, 2.5, V.zoom), dist = 25.2 * V.zoom * Math.max(1, 1.78 / C.aspect * .8);
    at.lerp(new THREE.Vector3(H.x, H.y + .9 + 1.3 * (1 - out), H.z), first ? 1 : 1 - Math.exp(-dt * 9));
    let need = 24 + 21 * out; for (let s = 5; s < dist * 1.05; s += 1.5) { const h = G.heightAt(at.x, at.z + s * Math.cos(V.el * D2)); need = Math.max(need, Math.atan2(h + 1.1 - at.y, s * Math.cos(V.el * D2)) / D2 + 2) } V.el += (Math.min(68, need) - V.el) * (first ? 1 : 1 - Math.exp(-dt * 2.6));   // a hill in front never hides the hero: the camera rises over it
    dir.set(0, Math.sin(V.el * D2), Math.cos(V.el * D2)); C.position.copy(at).addScaledVector(dir, dist); C.lookAt(at); C.far = 260 + dist * 3; C.updateProjectionMatrix(); C.updateMatrixWorld();
    const big = 1 + 1.1 * out; for (const s of me) { s.scale.set(tall * big, tall * big, 1); s.position.set(H.x, H.y, H.z).addScaledVector(dir, .35) } caster.position.set(H.x, H.y, H.z); caster.scale.setScalar(big);
    heroView.value.set(H.x, H.y + .9, H.z).applyMatrix4(C.matrixWorldInverse);
    // light
    r18.sky(V.k, { S, R, hemi, sun, sunDir }); sun.color.lerp(new THREE.Color(0xff9a52), V.dusk * .8); sun.intensity *= 1 - .15 * V.dusk; hemi.intensity *= 1 - .22 * V.dusk; sunDir.y *= 1 - .52 * V.dusk; sunDir.normalize(); caster.rotation.y = Math.atan2(sunDir.x, sunDir.z);
    S.background.copy(cD[0]).lerp(cD[1], V.dusk).lerp(cD[2], V.k); S.fog.color.copy(S.background); S.fog.near = 45 + dist; S.fog.far = 210 + dist * 2;
    const tone = 1 - .45 * V.k; body.color.setRGB(tone, tone * .98, 1 - .28 * V.k); for (const m of glow) m.emissiveIntensity = .11 + 1.1 * Math.max(V.k, V.dusk * .5); for (const l of lamps) l.intensity = 26 * V.k + 7 * V.dusk;
    const half = 17 + dist * .62, tx = half * 2 / 2048 * 8, sx = Math.round(at.x / tx) * tx, sz = Math.round((at.z - half * .25) / tx) * tx; Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 260 }); sun.shadow.camera.updateProjectionMatrix(); sun.target.position.set(sx, 0, sz); sun.position.set(sx, 0, sz).addScaledVector(sunDir, 120);
    water.userData.t.value = H.t; LENS.focus.set(H.x, H.y + .9, H.z); LENS.u.focus.value = V.blur * (1 - out) * .5; const low = (V.el + 15) * D2; LENS.u.front.value = Math.max(4, dist - C.position.y / Math.sin(low) * Math.cos(15 * D2));
    if (at.distanceTo(lookAt) > 1.2 || Math.abs(V.zoom - lookZ) > .02 || Math.abs(V.el - lookAt.e) > .7) { P.look(C, at, out > .5); lookAt.copy(at); lookAt.e = V.el; lookZ = V.zoom }
    P.carpet(at.x, at.z, V.zoom < 1.9, first ? 60 : 1);
    if (queued && tick % 3 === 0) { aim(under(queued)); queued = null } tick++;
    if (tick % 10 === 1 || first) { const h = H.hours % 24, m = (h % 1) * 60 | 0; $('place').textContent = nameOf(here()); $('time').textContent = `วันที่ ${1 + (H.hours / 24 | 0)} เวลา ${String(h | 0).padStart(2, '0')}:${String(m).padStart(2, '0')} น.` }
    for (const p of towns) { const v = new THREE.Vector3(p.x, G.heightAt(p.x, p.z) + 4.6, p.z - 3).project(C), on = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.05; p.pin ??= Object.assign(document.body.appendChild(document.createElement('div')), { className: 'pin', textContent: p.name }); p.pin.style.display = on ? '' : 'none'; if (on) p.pin.style.transform = `translate(${(v.x + 1) / 2 * innerWidth}px,${(1 - v.y) / 2 * innerHeight}px) translate(-50%,-100%)` }
    first = false;
  }
  const draw = () => LENS.render(S, C, innerHeight * V.pr / 2 / (Math.tan(15 * D2) * C.position.distanceTo(at)), V.k);
  let last = 0, n = 0, t0 = 0, worst = 0;
  function frame(t) { requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || .016); worst = Math.max(worst, t - last); last = t; step(dt); draw(); n++; if (t - t0 > 1000) { $('fps').textContent = `${Math.round(n * 1000 / (t - t0))} เฟรม/วินาที · ช้าสุด ${Math.round(worst)} ms · ${(LENS.stats.tris / 1e6).toFixed(1)} ล้านสามเหลี่ยม`; n = 0; t0 = t; worst = 0 } }
  step(.016); draw(); $('load').remove(); if (Q.get('still') !== '1') requestAnimationFrame(t => { last = t0 = t; frame(t) });
  window.WR = { H, V, G, P, C, R, S, LENS, tiles, step, draw, go, aim, under, jump(c, r) { [H.x, H.z] = hexXZ(c, r); first = true }, settle(n = 1) { first = true; V.zoom = V.zoomTo; V.k = V.kTo; V.dusk = V.duskTo; for (let i = 0; i < n; i++) { step(.016); first = true } draw() } };
}

async function loadFrames(HERO) {
  const imgs = new Map(), get = src => { if (!imgs.has(src)) imgs.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src })); return imgs.get(src) }, out = {};
  for (const [d, p] of Object.entries(HERO.dirs)) { out[d] = {}; for (const k of ['idle', 'walk']) out[d][k] = await Promise.all(p[k].map(async ([src, flip]) => ({ img: await get(src), flip }))) } return out;
}
start().catch(e => { console.error(e); $('loadText').textContent = 'โหลดแผนที่ไม่สำเร็จ ลองโหลดหน้าใหม่อีกครั้ง' });
