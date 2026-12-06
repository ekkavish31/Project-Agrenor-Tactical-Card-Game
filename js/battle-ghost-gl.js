/* v98.1439 · §61 D2 — GhostGL: a unit hidden behind higher ground shows through as a tinted see-through silhouette with a bright rim
   (team = teal · enemies = red), only on the parts the ground covers. WebGL only (AGENTS rule: non-picture drawing is WebGL); no WebGL → nothing is drawn.
   Inputs are two small 2D canvases of the same size holding PICTURES (the unit drawn as usual · the ground tiles in front of it):
   GhostGL.draw(unitCanvas, groundCanvas, [r, g, b], strength) → a GL canvas to blit at the same place, or null.
   The silhouette = unit alpha × ground alpha; the rim = unit edge (alpha minus its blurred neighbourhood). */
(function (root) {
  'use strict';
  let gl = null, cv = null, prog = null, tA = null, tB = null, U = {}, dead = false;
  const VS = 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision mediump float;varying vec2 uv;uniform sampler2D a;uniform sampler2D b;uniform vec2 px;uniform vec3 col;uniform float k;
float A(vec2 o){return texture2D(a,uv+o*px).a;}
void main(){
 float u=A(vec2(0.)),g=texture2D(b,uv).a;
 if(u<.02||g<.02){gl_FragColor=vec4(0.);return;}
 float n=(A(vec2(2.,0.))+A(vec2(-2.,0.))+A(vec2(0.,2.))+A(vec2(0.,-2.))+A(vec2(2.,2.))+A(vec2(-2.,-2.))+A(vec2(2.,-2.))+A(vec2(-2.,2.)))/8.;
 float rim=clamp((u-n)*3.,0.,1.);
 float m=u*g,a=clamp(m*.42+rim*g*.9,0.,1.)*k;
 gl_FragColor=vec4(mix(col,vec3(1.),rim*.35)*a,a);
}`;
  function init() {
    if (gl || dead) return !!gl;
    try {
      cv = document.createElement('canvas'); gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true, antialias: false });
      if (!gl) throw 0;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw gl.getProgramInfoLog(prog);
      gl.useProgram(prog); const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const mk = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v); return t };
      tA = mk(); tB = mk(); for (const n of ['a', 'b', 'px', 'col', 'k']) U[n] = gl.getUniformLocation(prog, n);
      gl.uniform1i(U.a, 0); gl.uniform1i(U.b, 1);
      cv.addEventListener('webglcontextlost', () => { gl = null; dead = true });
      return true;
    } catch (e) { gl = null; dead = true; return false }
  }
  function draw(unitCv, groundCv, col, k = 1) {
    if (root.GhostGL.off || !init()) return null;
    const w = unitCv.width, h = unitCv.height; if (w < 2 || h < 2) return null;
    try {
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h } gl.viewport(0, 0, w, h);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tA); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, unitCv);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tB); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, groundCv);
      gl.uniform2f(U.px, 1 / w, 1 / h); gl.uniform3f(U.col, col[0] / 255, col[1] / 255, col[2] / 255); gl.uniform1f(U.k, k);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return cv;
    } catch (e) { dead = true; gl = null; return null }
  }
  root.GhostGL = { draw, off: false, ok: () => init() };
})(typeof window !== 'undefined' ? window : globalThis);
