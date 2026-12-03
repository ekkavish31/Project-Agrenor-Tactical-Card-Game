/* v98.1393 · CodeBldGL — the code-drawn stand-in buildings (`code:bld:…` house of a generated town · `code:crate`) drawn with WebGL
   (rule of the creator, 3 Dec 2026: anything that is not a picture is drawn with WebGL only — TODO "WebGL-only").
   How: each distinct building / crate is rendered ONCE into an offscreen GL canvas (2× supersampled) and the finished bitmap is cached; every frame is just a drawImage() of the cached bitmap
   (so the cost per frame is the same as a picture sprite · no GL work per frame · no GL canvas sitting in the game's frame).
   Look: board walls with vertical planks · shingle roof with staggered rows and dark joints · gable ends · a wooden door with handle · warm glowing windows with muntins · ambient darkening at the foot.
   Geometry = exactly the old 2D stand-in (same `project` of village-place.html: x = (u−v)·45 · y = (u+v)·22.5 − z), so a building keeps its footprint, size and door side.
   API: CodeBldGL.ok() · CodeBldGL.house(parts) → sprite|null · CodeBldGL.crate(k) → sprite|null · CodeBldGL.draw(g, sprite, ax, ay) · CodeBldGL.off = true disables (the caller falls back to its old 2D drawing).
   sprite = { cv, x, y, w, h } (x,y = offset of the bitmap from the anchor `project(u, v, 0)`). */
(function (root) {
  'use strict';
  const S = 45, SS = 2;   /* S = village-place.html cell size · SS = supersampling of the bake */
  let gl = null, cv = null, prog = null, buf = null, U = {}, A = {}, dead = false;
  const cache = new Map();
  const VS = 'attribute vec2 p;attribute vec4 q;uniform vec4 bb;varying vec4 vq;void main(){vq=q;gl_Position=vec4((p.x-bb.x)/bb.z*2.-1.,1.-(p.y-bb.y)/bb.w*2.,0.,1.);}';
  const FS = `precision mediump float;varying vec4 vq;uniform vec3 cw;uniform vec3 cs;uniform vec3 cr;uniform vec3 cd;uniform float line;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
 if(line>.5){gl_FragColor=vec4(0.,0.,0.,.22);return;}
 float s=vq.x,t=vq.y,k=vq.z,z=vq.w;vec3 c;
 if(k<.5){ /* front wall: vertical boards */
  c=cw;float b=fract(s/13.);c*=1.-.07*smoothstep(.86,1.,b)-.04*smoothstep(.0,.1,1.-b);c*=.96+.06*h(vec2(floor(s/13.),floor(t/30.)));
  c*=mix(.74,1.,smoothstep(0.,26.,z));
 }else if(k<1.5){ /* side wall (in shade) */
  c=cs;float b=fract(s/13.);c*=1.-.07*smoothstep(.86,1.,b);c*=.97+.05*h(vec2(floor(s/13.),floor(t/30.)));
  c*=mix(.7,1.,smoothstep(0.,26.,z));
 }else if(k<3.5){ /* roof: shingle rows, staggered joints */
  c=k<2.5?cr:cd;float row=floor(t/9.),col=fract((s+mod(row,2.)*7.)/14.),rr=fract(t/9.);
  c*=.9+.1*rr;c*=1.-.28*smoothstep(.0,.07,1.-col)*0.+(-.0);
  c*=1.-.22*(1.-smoothstep(.0,.08,col))-.14*(1.-smoothstep(.0,.1,rr));
  c*=.94+.1*h(vec2(floor((s+mod(row,2.)*7.)/14.),row));
 }else if(k<4.5){ /* door */
  c=vec3(.29,.2,.125);float b=fract(s/6.+.5);c*=1.-.14*smoothstep(.85,1.,b);
  float d=length(vec2(s-8.,t-18.));c=mix(c,vec3(.86,.7,.3),1.-smoothstep(1.6,2.4,d));
  float e=min(min(abs(s)-0.,13.5-abs(s)),min(t,38.-t));c*=.8+.2*smoothstep(0.,3.,e);
 }else{ /* window: s,t in 0..1 */
  float e=min(min(s,1.-s),min(t,1.-t));vec3 g=mix(vec3(1.,.86,.5),vec3(.95,.62,.28),t);float m=1.-smoothstep(0.,.05,abs(s-.5))*0.;
  float mun=max(1.-smoothstep(.0,.045,abs(s-.5)),1.-smoothstep(.0,.045,abs(t-.5)));
  c=mix(g,vec3(.36,.24,.14),max(mun,1.-smoothstep(.0,.13,e)));
 }
 gl_FragColor=vec4(c,1.);
}`;
  function init() {
    if (gl || dead || root.CodeBldGL?.off) return !!gl;
    try {
      cv = document.createElement('canvas'); cv.width = cv.height = 4;
      gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: true }) || cv.getContext('experimental-webgl');
      if (!gl) throw 0;
      const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      for (const n of ['bb', 'cw', 'cs', 'cr', 'cd', 'line']) U[n] = gl.getUniformLocation(prog, n);
      A.p = gl.getAttribLocation(prog, 'p'); A.q = gl.getAttribLocation(prog, 'q'); buf = gl.createBuffer();
      return true;
    } catch (e) { dead = true; gl = null; return false }
  }
  const rgb = c => { const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(c || '').trim()); if (!m) return [.7, .6, .5]; let h = m[1]; if (h.length === 3) h = h.replace(/./g, x => x + x); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255) };
  /* village-place.html's projection, relative to the anchor: (du, dv, z) → px */
  const P = (du, dv, z) => ({ x: (du - dv) * S, y: (du + dv) * S / 2 - z });
  /* a polygon with surface coords: pts = [[du, dv, z, s, t], …] → triangles + outline */
  function addPoly(out, pts, k) {
    const V = pts.map(([du, dv, z, s, t]) => { const p = P(du, dv, z); return [p.x, p.y, s, t, k, z] });
    for (let i = 1; i < V.length - 1; i++) out.tri.push(V[0], V[i], V[i + 1]);
    out.line.push(V);
  }
  function bake(build, cols) {
    if (!init()) return null;
    const out = { tri: [], line: [] }; build(out);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const v of out.tri) { x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]) }
    x0 = Math.floor(x0) - 2; y0 = Math.floor(y0) - 2; const w = Math.ceil(x1 - x0) + 2, h = Math.ceil(y1 - y0) + 2;
    cv.width = w * SS; cv.height = h * SS; gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(prog); gl.uniform4f(U.bb, x0, y0, w, h); gl.uniform3fv(U.cw, cols[0]); gl.uniform3fv(U.cs, cols[1]); gl.uniform3fv(U.cr, cols[2]); gl.uniform3fv(U.cd, cols[3]);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(A.p); gl.enableVertexAttribArray(A.q);
    const draw = (verts, mode, ln) => { const f = new Float32Array(verts.length * 6); verts.forEach((v, i) => { f[i * 6] = v[0]; f[i * 6 + 1] = v[1]; f[i * 6 + 2] = v[2]; f[i * 6 + 3] = v[3]; f[i * 6 + 4] = v[4]; f[i * 6 + 5] = v[5] }); gl.uniform1f(U.line, ln); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STREAM_DRAW); gl.vertexAttribPointer(A.p, 2, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(A.q, 4, gl.FLOAT, false, 24, 8); gl.drawArrays(mode, 0, verts.length) };
    if (out.tri.length) draw(out.tri, gl.TRIANGLES, 0);
    for (const l of out.line) draw(l, gl.LINE_LOOP, 1);
    const c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height;
    const g2 = c2.getContext('2d'); g2.drawImage(cv, 0, 0);   /* the GL canvas is reused for the next bake → keep a copy */
    return { cv: c2, x: x0, y: y0, w, h };
  }
  /* house: parts = ['bld', halfW, halfD, wallH, wall, side, roof, roofDark, face] (the old art string split on ':') */
  function house(parts) {
    const key = parts.join(':'); if (cache.has(key)) return cache.get(key);
    const hw = +parts[1] || 1.2, hd = +parts[2] || 1.1, h = +parts[3] || 80, face = parts[8] || 'S', ov = .22, rh = Math.min(hw, hd) * 42 + 10;
    const spr = bake(o => {
      /* walls */
      addPoly(o, [[-hw, hd, 0, -hw * S, 0], [hw, hd, 0, hw * S, 0], [hw, hd, h, hw * S, h], [-hw, hd, h, -hw * S, h]], 0);
      addPoly(o, [[hw, -hd, 0, -hd * S, 0], [hw, hd, 0, hd * S, 0], [hw, hd, h, hd * S, h], [hw, -hd, h, -hd * S, h]], 1);
      /* roof */
      const L = Math.hypot((Math.min(hw, hd) + ov) * S * .6, rh);
      if (hw >= hd) {
        addPoly(o, [[-hw - ov, hd + ov, h - 4, -(hw + ov) * S, 0], [hw + ov, hd + ov, h - 4, (hw + ov) * S, 0], [hw + ov, 0, h + rh, (hw + ov) * S, L], [-hw - ov, 0, h + rh, -(hw + ov) * S, L]], 2);
        addPoly(o, [[hw + ov, hd + ov, h - 4, (hd + ov) * S, 0], [hw + ov, -hd - ov, h - 4, -(hd + ov) * S, 0], [hw + ov, 0, h + rh, 0, rh]], 3);
        addPoly(o, [[-hw - ov, 0, h + rh, -(hw + ov) * S, L], [hw + ov, 0, h + rh, (hw + ov) * S, L], [hw + ov, -hd - ov, h - 4, (hw + ov) * S, 0], [-hw - ov, -hd - ov, h - 4, -(hw + ov) * S, 0]], 3);
      } else {
        addPoly(o, [[-hw - ov, hd + ov, h - 4, (hd + ov) * S, 0], [0, hd + ov, h + rh, (hd + ov) * S, L], [0, -hd - ov, h + rh, -(hd + ov) * S, L], [-hw - ov, -hd - ov, h - 4, -(hd + ov) * S, 0]], 2);
        addPoly(o, [[0, hd + ov, h + rh, (hd + ov) * S, L], [hw + ov, hd + ov, h - 4, (hd + ov) * S, 0], [hw + ov, -hd - ov, h - 4, -(hd + ov) * S, 0], [0, -hd - ov, h + rh, -(hd + ov) * S, L]], 3);
      }
      /* door (on the face that looks at the road — only S and E are visible from the camera) */
      const doorS = face === 'S', doorE = face === 'E';
      if (doorS) addPoly(o, [[-.3, hd + .01, 0, -13.5, 0], [.3, hd + .01, 0, 13.5, 0], [.3, hd + .01, 38, 13.5, 38], [-.3, hd + .01, 38, -13.5, 38]], 4);
      else if (doorE) addPoly(o, [[hw + .01, -.3, 0, -13.5, 0], [hw + .01, .3, 0, 13.5, 0], [hw + .01, .3, 38, 13.5, 38], [hw + .01, -.3, 38, -13.5, 38]], 4);
      /* windows: two on the long visible wall, kept clear of the door */
      const wz0 = h * .42, wz1 = h * .78, ww = .2;
      const winS = (du) => addPoly(o, [[du - ww, hd + .01, wz0, 0, 1], [du + ww, hd + .01, wz0, 1, 1], [du + ww, hd + .01, wz1, 1, 0], [du - ww, hd + .01, wz1, 0, 0]], 5);
      const winE = (dv) => addPoly(o, [[hw + .01, dv - ww, wz0, 0, 1], [hw + .01, dv + ww, wz0, 1, 1], [hw + .01, dv + ww, wz1, 1, 0], [hw + .01, dv - ww, wz1, 0, 0]], 5);
      if (hw >= .9) for (const f of [-.6, .6]) { const du = hw * f; if (!(doorS && Math.abs(du) < .62)) winS(du) }
      if (hd >= .9) for (const f of [-.55, .55]) { const dv = hd * f; if (!(doorE && Math.abs(dv) < .62)) winE(dv) }
    }, [rgb(parts[4]), rgb(parts[5]), rgb(parts[6]), rgb(parts[7])]);
    cache.set(key, spr); return spr;
  }
  /* crate: a plain box of boards, k = the old size factor */
  function crate(k) {
    k = +k || 1; const key = 'crate:' + k; if (cache.has(key)) return cache.get(key);
    const w = .45 * k, d = .45 * k, h = 38 * k;
    const spr = bake(o => {
      addPoly(o, [[-w, d, 0, -w * S, 0], [w, d, 0, w * S, 0], [w, d, h, w * S, h], [-w, d, h, -w * S, h]], 0);
      addPoly(o, [[w, -d, 0, -d * S, 0], [w, d, 0, d * S, 0], [w, d, h, d * S, h], [w, -d, h, -d * S, h]], 1);
      addPoly(o, [[-w, -d, h, -w * S, 0], [w, -d, h, w * S, 0], [w, d, h, w * S, 2], [-w, d, h, -w * S, 2]], 2);
    }, [rgb('#a07a48'), rgb('#82603a'), rgb('#b58a52'), rgb('#6d5030')]);
    cache.set(key, spr); return spr;
  }
  function draw(g, spr, ax, ay) { if (!spr) return false; g.drawImage(spr.cv, ax + spr.x, ay + spr.y, spr.w, spr.h); return true }
  root.CodeBldGL = { ok: () => !root.CodeBldGL.off && init(), house, crate, draw, off: false, _cache: cache };
})(typeof window !== 'undefined' ? window : globalThis);
