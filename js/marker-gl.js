/* v98.1396 · MarkerGL — the ◆ guide diamonds of the world map (gold = the main story · pale blue = the guild contract) drawn with WebGL
   (rule of the creator, 3 Dec 2026: anything that is not a picture is drawn with WebGL only — TODO "WebGL-only").
   How (same as js/code-bld-gl.js): each colour is rendered ONCE into an offscreen GL canvas (2× supersampled) and copied into a cached bitmap;
   every frame is just a drawImage() of that bitmap — no GL work per frame, no GL canvas in the page.
   Look: a two-facet diamond (lighter upper-left face, darker lower-right face) with a dark rim and a soft glow around it.
   API: MarkerGL.diamond(key, { fill, edge, glow }) → sprite | null (null = WebGL unavailable → the caller draws its old 2D diamond)
        MarkerGL.draw(g, sprite, x, y) draws it centred on (x, y) · MarkerGL.off = true disables it. Colours are [r, g, b] 0–1. */
(function (root) {
  'use strict';
  const W = 48, H = 56, SS = 2;   /* logical size of the bitmap (the diamond is 16 × 20 px + room for the glow) · supersampling */
  let gl = null, cv = null, prog = null, U = {}, dead = false;
  const cache = new Map();
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision mediump float;varying vec2 v;uniform vec3 fill;uniform vec3 edge;uniform vec3 glow;
void main(){
 vec2 p=vec2(v.x*${(W / 2).toFixed(1)},-v.y*${(H / 2).toFixed(1)});
 float d=abs(p.x)/8.+abs(p.y)/10.;
 float inside=1.-smoothstep(.93,1.05,d);
 float rim=smoothstep(.74,.84,d)*inside;
 float facet=(p.x+p.y<0.)?1.12:.84;
 vec3 c=fill*facet*(1.04-.1*clamp(p.y/10.,-1.,1.));
 c=mix(c,edge,rim);
 float g=(1.-inside)*exp(-max(d-1.,0.)*3.)*.8;
 gl_FragColor=vec4(c*inside+glow*g,inside+g*(1.-inside));
}`;
  function init() {
    if (gl || dead || root.MarkerGL?.off) return !!gl;
    try {
      cv = document.createElement('canvas'); cv.width = W * SS; cv.height = H * SS;
      gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: true, preserveDrawingBuffer: true });
      if (!gl) throw 0;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      for (const k of ['fill', 'edge', 'glow']) U[k] = gl.getUniformLocation(prog, k);
      return true;
    } catch (e) { dead = true; gl = null; return false }
  }
  function diamond(key, col) {
    if (cache.has(key)) return cache.get(key);
    if (!init()) return null;
    try {
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform3fv(U.fill, col.fill); gl.uniform3fv(U.edge, col.edge); gl.uniform3fv(U.glow, col.glow || col.fill);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      const out = document.createElement('canvas'); out.width = cv.width; out.height = cv.height; out.getContext('2d').drawImage(cv, 0, 0);
      const s = { cv: out, w: W, h: H }; cache.set(key, s); return s;
    } catch (e) { return null }
  }
  function draw(g, s, x, y) { g.drawImage(s.cv, x - s.w / 2, y - s.h / 2, s.w, s.h) }
  root.MarkerGL = { diamond, draw, off: false, _cache: cache };
})(typeof window !== 'undefined' ? window : globalThis);
