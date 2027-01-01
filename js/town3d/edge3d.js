// The white edge round the thing under the pointer on the farm (v98.1818, Arze 1 Jan 2027: "เอาระบบ ขอบขาวสิ่งที่ชี้ มาใช้").
// The pointed models are drawn alone into a mask of the canvas' size; the pixels just outside the mask are painted white over the finished picture, behind the people.
//   const E = makeEdge(THREE, S) · E.set([{ geometry, material, matrix }]) · E.render(R, C) once a frame, before the town is drawn
export function makeEdge(THREE, S) {
  const scene = new THREE.Scene(), mats = new Map(), meshes = [], size = new THREE.Vector2(), was = new THREE.Color(); let rt = null;
  const u = { mask: { value: null }, px: { value: new THREE.Vector2() }, r: { value: 2.2 } };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D mask;uniform vec2 px;uniform float r;varying vec2 v;
      void main(){float a=texture2D(mask,v).a,m=0.;for(int i=0;i<16;i++){float t=float(i)*.392699;vec2 d=vec2(cos(t),sin(t))*px*r;m=max(m,max(texture2D(mask,v+d).a,texture2D(mask,v+d*.5).a));}
      float e=m*(1.-a);if(e<.02)discard;gl_FragColor=vec4(1.,1.,1.,e);}` }));
  quad.name = 'farm-edge'; quad.frustumCulled = false; quad.visible = false; quad.renderOrder = 1; quad.raycast = () => { }; quad.layers.set(1); S.add(quad);
  const plain = m => { m = Array.isArray(m) ? m[0] : m; if (!mats.has(m)) mats.set(m, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, ...(m.alphaTest > 0 && m.map ? { map: m.map, alphaTest: m.alphaTest } : {}) })); return mats.get(m) };
  let n = 0;
  function set(list) {
    n = list.length; list.forEach((p, i) => { const o = meshes[i] ||= (() => { const q = new THREE.Mesh(); q.matrixAutoUpdate = false; q.frustumCulled = false; scene.add(q); return q })(); o.geometry = p.geometry; o.material = plain(p.material); o.matrix.copy(p.matrix); o.matrixWorldNeedsUpdate = true; o.visible = true });
    for (let i = n; i < meshes.length; i++) meshes[i].visible = false; quad.visible = n > 0;
  }
  function render(R, C) {
    if (!n) return; R.getDrawingBufferSize(size); if (!rt || rt.width !== size.x || rt.height !== size.y) { rt?.dispose(); rt = new THREE.WebGLRenderTarget(size.x, size.y, { samples: 4 }); u.mask.value = rt.texture; u.px.value.set(1 / size.x, 1 / size.y) }
    u.r.value = 2.4 * R.getPixelRatio(); const to = R.getRenderTarget(), a = R.getClearAlpha(), auto = R.autoClear, mask = C.layers.mask, sh = R.shadowMap.autoUpdate; R.getClearColor(was);
    C.layers.set(0); R.setClearColor(0, 0); R.autoClear = true; R.shadowMap.autoUpdate = false; R.setRenderTarget(rt); R.render(scene, C);
    R.setRenderTarget(to); R.setClearColor(was, a); R.autoClear = auto; R.shadowMap.autoUpdate = sh; C.layers.mask = mask;
  }
  return { set, render, count: () => n, mask: () => rt };
}
