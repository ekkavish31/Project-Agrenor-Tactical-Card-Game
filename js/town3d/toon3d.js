// Agrenor 3D town "painted 2D" look (19 Dec 2026, user: "the textures of buildings and 3D assets look program-made;
// is there a way to make them look more like HD 2D cartoon art?" → "try a sample first"). A test filter over the whole
// picture, on/off in fernvale-3d.html (button "ภาพวาด", key T, ?toon). Nothing in the models or textures changes.
// One extra pass: the scene is drawn into a render target (colour + depth), then one full-screen shader
//   1 · paint      Kuwahara filter (4 quadrants, radius 2 px at 1×): flat areas become soft brush patches, edges stay sharp
//   2 · light      shading pulled a little toward a few soft bands, like painted light and shade; colours a touch richer
//   3 · ink        a thin warm dark-brown line where the depth jumps (outline of buildings, roofs, trees, props) and a
//                  fainter one on strong colour edges, the way the 2D art is drawn
//   4 · paper      faint paper grain over everything
// then the page's tone mapping and sRGB, as the normal render does. createToon(THREE, R) → { render(S, C), setSize(), dispose() }.

export function createToon(THREE, R, opt = {}) {
  const size = new THREE.Vector2();
  R.getDrawingBufferSize(size);
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: opt.samples ?? 4, depthBuffer: true });
  rt.depthTexture = new THREE.DepthTexture(size.x, size.y); rt.depthTexture.type = THREE.UnsignedIntType;
  const U = { tCol: { value: rt.texture }, tDep: { value: rt.depthTexture }, uPx: { value: new THREE.Vector2(1 / size.x, 1 / size.y) },
    uRange: { value: 2000 }, uScale: { value: R.getPixelRatio() }, uInk: { value: new THREE.Color(0x2a170c) }, uK: { value: opt.strength ?? 1 }, uDbg: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, depthTest: false, depthWrite: false, toneMapped: true,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
uniform sampler2D tCol; uniform sampler2D tDep; uniform vec2 uPx; uniform float uRange; uniform float uScale; uniform vec3 uInk; uniform float uK; uniform float uDbg;
varying vec2 vUv;
float lum(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 st = uPx * max(1.0, uScale * 0.9);
  // 1 · Kuwahara: the quadrant with the least variance wins (soft brush patches, edges kept)
  vec3 m[4]; vec3 s2[4];
  for (int k = 0; k < 4; k++) { m[k] = vec3(0.0); s2[k] = vec3(0.0); }
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec3 c = texture2D(tCol, vUv + vec2(float(i), float(j)) * st).rgb, c2 = c * c;
    if (i <= 0 && j <= 0) { m[0] += c; s2[0] += c2; }
    if (i >= 0 && j <= 0) { m[1] += c; s2[1] += c2; }
    if (i <= 0 && j >= 0) { m[2] += c; s2[2] += c2; }
    if (i >= 0 && j >= 0) { m[3] += c; s2[3] += c2; }
  }
  vec3 col = vec3(0.0); float best = 1e9;
  for (int k = 0; k < 4; k++) { vec3 mu = m[k] / 9.0, v = s2[k] / 9.0 - mu * mu; float vs = v.r + v.g + v.b; if (vs < best) { best = vs; col = mu; } }
  vec3 orig = texture2D(tCol, vUv).rgb;
  col = mix(orig, col, uK);
  // 2 · light in soft bands, colours a little richer
  float L = lum(col), Lb = floor(L * 6.0 + 0.5) / 6.0, Ls = mix(L, Lb, 0.25 * uK);
  col *= L > 1e-4 ? Ls / L : 1.0;
  col = mix(vec3(lum(col)), col, 1.0 + 0.06 * uK);
  // 3 · ink: depth jumps (orthographic depth is linear: × range = metres) and strong colour edges
  float d0 = texture2D(tDep, vUv).r;
  vec2 o = uPx * max(1.5, uScale * 1.1);   // ~1.5 px line at 1×
  float dl = texture2D(tDep, vUv - vec2(o.x, 0.0)).r, dr = texture2D(tDep, vUv + vec2(o.x, 0.0)).r;
  float du = texture2D(tDep, vUv + vec2(0.0, o.y)).r, dd = texture2D(tDep, vUv - vec2(0.0, o.y)).r;
  float jump = max(max(abs(dl - d0), abs(dr - d0)), max(abs(du - d0), abs(dd - d0))) * uRange;
  float near = min(min(dl, dr), min(du, dd));   // draw the line on the far side only, so it hugs the object
  float edgeD = smoothstep(0.35, 0.9, jump) * step(near + 1e-6, d0 + 1e-6);
  float gl = lum(texture2D(tCol, vUv - vec2(o.x, 0.0)).rgb) - lum(texture2D(tCol, vUv + vec2(o.x, 0.0)).rgb);
  float gu = lum(texture2D(tCol, vUv + vec2(0.0, o.y)).rgb) - lum(texture2D(tCol, vUv - vec2(0.0, o.y)).rgb);
  float edgeC = smoothstep(0.22, 0.5, length(vec2(gl, gu)) / max(0.25, L + 0.15));
  float ink = clamp(edgeD * 0.85 + edgeC * 0.3, 0.0, 0.85) * uK;
  col = mix(col, uInk * (0.6 + 0.8 * min(L, 1.0)), ink);   // dark warm brown, a little lighter on bright surfaces
  // 4 · paper grain
  vec2 fp = gl_FragCoord.xy;
  float g = (hash(floor(fp)) - 0.5) * 0.035 + (hash(floor(fp / 7.0)) - 0.5) * 0.025;
  col *= 1.0 + g * uK;
  gl_FragColor = vec4(col, 1.0);
  if (uDbg > 0.5) { gl_FragColor = vec4(vec3(uDbg > 1.5 ? fract(d0 * uRange * 0.05) : edgeD), 1.0); return; }
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const quad = new THREE.Mesh(new THREE.BufferGeometry(), mat); quad.frustumCulled = false;
  quad.geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  quad.geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const PS = new THREE.Scene(); PS.add(quad); const PC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  function setSize() {
    R.getDrawingBufferSize(size); rt.setSize(size.x, size.y);
    U.uPx.value.set(1 / size.x, 1 / size.y); U.uScale.value = R.getPixelRatio();
  }
  function render(S, C) {
    if (rt.width !== R.domElement.width || rt.height !== R.domElement.height) setSize();
    U.uRange.value = C.far - C.near;
    R.setRenderTarget(rt); R.render(S, C);
    R.setRenderTarget(null); R.render(PS, PC);
  }
  return { render, setSize, uniforms: U, dispose: () => { rt.dispose(); mat.dispose() } };
}
