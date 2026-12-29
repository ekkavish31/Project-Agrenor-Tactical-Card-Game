/* v98.1748 · the walls round a field never stand between the player and the fight (user, 28 Dec 2026).
   A wall is a closed cell that rises above the floor beside it and has no open cell between itself and the camera, or the land beyond the field that goes on at that height.
   While it is on the camera's side it is drawn as a low kerb; what stands on top of it thins out. Turned away it is as tall as ever.
   Only the look: cells, heights and rules do not change. A cliff in the middle of the field stays, it is cover. */
export const KERB = .20, LEFT = .06, RISE = .8;   // metres of wall that stay · how much of its shape above that · rule levels that make a wall

/* at(u, v) → the cell (outside the field: the nearest one on its edge) · floor(u, v) → metres · look(near) → [k, metres, wall] for every cell from −E to E */
export function lowWalls({ R, E, at, floor, LV }) {
  const n = 2 * E + 1, ix = (u, v) => (v + E) * n + u + E, inside = (u, v) => Math.abs(u) <= R && Math.abs(v) <= R, open = (u, v) => inside(u, v) && at(u, v).k !== 'blocked', cl = q => Math.max(-R, Math.min(R, q));
  const free = [], wall = [], top = new Float32Array(n * n), own = new Uint8Array(n * n);
  for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (open(u, v)) free.push([u, v, floor(u, v)]);
  if (free.length) for (let v = -E; v <= E; v++) for (let u = -E; u <= E; u++) {
    const c = at(u, v), y = floor(cl(u), cl(v)); top[ix(u, v)] = y + KERB; if (c.k !== 'blocked' || c.water) continue;
    let d0 = 1e9; for (const f of free) d0 = Math.min(d0, Math.hypot(f[0] - u, f[1] - v)); let low = -1e9; for (const f of free) if (Math.hypot(f[0] - u, f[1] - v) < d0 + 1) low = Math.max(low, f[2]);
    if (y - low < RISE * LV && c.ch !== 'x') continue; own[ix(u, v)] = 1; top[ix(u, v)] = low + KERB; wall.push([u, v]) }
  /* the ground is one skin: a cell takes the highest kerb round it, so that no open floor is ever pulled down at its edge */
  const wide = src => { const o = src.slice(); for (let v = -E; v <= E; v++) for (let u = -E; u <= E; u++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (Math.abs(u + a) <= E && Math.abs(v + b) <= E) o[ix(u, v)] = Math.max(o[ix(u, v)], src[ix(u + a, v + b)]); return o };
  const floorTop = new Float32Array(n * n).fill(-1e3); for (const [u, v, y] of free) floorTop[ix(u, v)] = y + KERB; const near = wide(floorTop); for (let i = 0; i < top.length; i++) top[i] = Math.max(top[i], near[i]);
  const FAN = [-.34, -.17, 0, .17, .34], meets = (u, v, a, b) => { for (let s = .8; s < 2 * (E + R); s += .5) { const p = Math.round(u + a * s), q = Math.round(v + b * s); if (p === u && q === v) continue; if (open(p, q)) return true; if (a * p > R && a * u >= -R || b * q > R && b * v >= -R) return false } return false };
  const look = near => { const k = new Float32Array(n * n), l = Math.hypot(near[0], near[1]) || 1, t = Math.atan2(near[1] / l, near[0] / l);
    for (const [u, v] of wall) { let s = 0; for (const f of FAN) { const a = Math.cos(t + f), b = Math.sin(t + f); if (!meets(u, v, a, b) && meets(u, v, -a, -b)) s++ } k[ix(u, v)] = s / FAN.length } return wide(k) };
  return { n, E, wall, own, top, look, ix };
}

/* hands every mesh of the place its share: skin of the ground · stones laid in it (aId.z: 1/255 belongs to the ground, also the heap in an inner corner, 2/255 is a thing of its own cell) · what grows on it · things that stand there */
export function lowSide(X) {
  const { THREE, root, land, things, CELL, rockMat, at, floorAt, R, OUT, LV } = X, W = lowWalls({ R, E: R + OUT, at, floor: (u, v) => floorAt(u, v)[0], LV }); if (!W.wall.length) return { turn() { }, walls: 0 };
  const F = THREE.DataUtils.toHalfFloat, d = new Uint16Array(W.n * W.n * 4), t = new THREE.DataTexture(d, W.n, W.n, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; W.top.forEach((y, i) => { d[i * 4 + 1] = F(y); d[i * 4 + 2] = F(W.own[i]) });
  const T = { value: t }, made = new Map(), H = (W.n / 2).toFixed(1), GET = `uniform sampler2D lowT;
    vec3 lowAt(vec2 p,float own){vec2 c=p/${CELL}+${H};vec3 q=texture2D(lowT,c/${W.n.toFixed(1)}).rgb;if(own>.5){ivec2 i=ivec2(floor(c));q.r*=i.x<0||i.y<0||i.x>=${W.n}||i.y>=${W.n}?0.:texelFetch(lowT,i,0).b;}return q;}`;
  const ORIGIN = `vec4 lo=vec4(0.,0.,0.,1.);
    #ifdef USE_INSTANCING
     lo=instanceMatrix*lo;
    #endif
    lo=modelMatrix*lo;`, WORLD = `vec4 lw=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     lw=instanceMatrix*lw;
    #endif
    lw=modelMatrix*lw;`;
  /* only its place on the screen moves; light is read where the wall really stands */
  const SINK = q => `{${WORLD}${q}if(q.r>.001&&lw.y>q.g){lw.y=q.g+(lw.y-q.g)*(1.-${(1 - LEFT).toFixed(2)}*q.r);mvPosition=viewMatrix*lw;gl_Position=projectionMatrix*mvPosition;}}`;
  const give = (m, kind) => { const key0 = m.uuid + kind; if (made.has(key0)) return made.get(key0); const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; q.userData = m.userData; const prior = q.onBeforeCompile.bind(q), key = q.customProgramCacheKey();
    q.onBeforeCompile = (sh, r) => { prior(sh, r); sh.uniforms.lowT = T; const V = '#include <project_vertex>', C = 'gl_Position=projectionMatrix*mvPosition;', done = sh.vertexShader.includes(V) ? V : C; if (!sh.vertexShader.includes(done)) return; const v = s => { sh.vertexShader = s(sh.vertexShader) };   // clay (js/town3d/clay.js) writes its own ending
      if (kind === 'thing') { v(s => s.replace('#include <common>', '#include <common>\nvarying float vLow;' + GET).replace(done, `${done}\n{${ORIGIN}vLow=lowAt(lo.xz,1.).r;}`));
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLow;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<smoothstep(.1,.7,vLow))discard;') }
      else v(s => s.replace('#include <common>', '#include <common>\n' + (kind === 'stone' && !/attribute vec3 aId/.test(s) ? 'attribute vec3 aId;' : '') + GET).replace(done, done + '\n' + SINK(kind === 'stone' ? ORIGIN + 'vec3 q=lowAt(lo.xz,step(.006,aId.z));' : kind === 'wood' ? ORIGIN + 'vec3 q=lowAt(lo.xz,1.);' : `vec3 q=lowAt(lw.xz,${kind === 'grow' ? '1.' : '0.'});`))) };
    q.customProgramCacheKey = () => key + '|low-' + kind; made.set(key0, q); return q };
  /* the shadow is thrown by the wall one sees; drawn again when the camera has come to rest (js/field-live-gl.js) */
  const casts = new Map(), cast = (o, kind) => { if (!casts.has(kind)) casts.set(kind, give(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), kind)); o.customDepthMaterial = casts.get(kind) };
  const dress = (o, kind) => { if (o.isMesh && o.castShadow && kind !== 'thing' && !Array.isArray(o.material)) cast(o, kind); if (o.isMesh && !o.material.isShaderMaterial) o.material = Array.isArray(o.material) ? o.material.map(m => give(m, kind)) : give(o.material, kind) };
  land.traverse(o => dress(o, o.isInstancedMesh ? o.material === rockMat ? 'stone' : 'wood' : o.userData.ids ? 'skin' : 'grow')); for (const g of things) if (!g.far) g.o.traverse(o => dress(o, 'thing'));
  let was = null; const me = { walls: W.wall.length, cells: W, fresh: false, turn(near, el) { const f = Math.max(0, Math.min(1, (62 - el) / 20)), s = f.toFixed(3) + Math.atan2(near[1], near[0]).toFixed(3); if (s === was) return; was = s; const k = W.look(near); for (let i = 0; i < k.length; i++) d[i * 4] = F(k[i] * f); t.needsUpdate = me.fresh = true } }; return me;
}
