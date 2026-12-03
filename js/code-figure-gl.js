/* v98.1395 · CodeFigureGL — code-drawn little people drawn with WebGL (rule 3 Dec 2026: not a picture → WebGL only).
   First user: the cloaked traveller / the thief of js/town-quest.js (`strangerDraw`).
   How: a fragment shader draws the figure with signed-distance shapes (fill + dark outline, anti-aliased) into an offscreen GL canvas; the result is cached per
   (kind, run, quantised sway) so a frame costs one drawImage. API: CodeFigureGL.stranger(thief, run, sway) → sprite|null · CodeFigureGL.draw(g, sprite) · .off = true → caller keeps its 2D code.
   Sprite space = the old strangerDraw space (feet at 0,0 · y up is negative · after the caller's translate(0,6)): x −40..40, y −76..20. */
(function (root) {
  'use strict';
  const SS = 2, W = 80, H = 96, X0 = -40, Y0 = -76;
  let gl = null, cv = null, prog = null, U = {}, dead = false;
  const cache = new Map();
  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const FS = `precision mediump float;varying vec2 v;uniform float sway,thief,lean;uniform vec2 sz;
const vec3 OL=vec3(.231,.141,.071);
float box(vec2 p,vec2 c,vec2 h){vec2 d=abs(p-c)-h;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float ell(vec2 p,vec2 c,vec2 r,float a){p-=c;float s=sin(-a),k=cos(-a);p=vec2(k*p.x-s*p.y,s*p.x+k*p.y);return (length(p/r)-1.)*min(r.x,r.y);}
float cap(vec2 p,vec2 a,vec2 b,float r){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
void put(inout vec4 acc,float d,vec3 fill,float stroke){
 float aT=1.-smoothstep(stroke*.5-.6,stroke*.5+.6,d), aI=1.-smoothstep(-stroke*.5-.6,-stroke*.5+.6,d);
 if(stroke<.01){aT=1.-smoothstep(-.6,.6,d);aI=aT;}
 float na=aT+acc.a*(1.-aT);if(na<=0.)return;
 vec3 c=mix(OL,fill,aI/max(aT,.0001));
 acc.rgb=(acc.rgb*acc.a*(1.-aT)+c*aT)/na;acc.a=na;}
void main(){
 vec2 p=vec2(X0+v.x*sz.x,Y0+(1.-v.y)*sz.y);
 float ca=cos(lean),sa=sin(lean);p=vec2(ca*p.x+sa*p.y,-sa*p.x+ca*p.y);
 vec4 acc=vec4(0.);
 /* cloak: trapezoid, wide at the feet, sheared by the sway at the shoulders */
 vec2 q=p;q.x-=sway*.3*clamp(-q.y/40.,0.,1.);
 float w=mix(15.,9.,clamp(-q.y/40.,0.,1.));
 float dc=max(max(abs(q.x)-w,q.y),-40.-q.y);
 put(acc,dc,mix(vec3(.42,.29,.18),vec3(.184,.165,.227),thief),2.2);
 put(acc,box(p,vec2(0.,-18.),vec2(14.,2.)),vec3(.54,.416,.243),2.2);                /* belt */
 float fx=sway*.4;
 put(acc,length(p-vec2(fx,-48.))-9.,vec3(.94,.79,.627),2.2);                          /* face */
 float hd=max(length(p-vec2(fx,-50.))-12.,p.y+48.);                                   /* hood: upper cap + the band down to the brow */
 hd=min(hd,box(p,vec2(fx,-45.),vec2(9.,3.)));
 put(acc,hd,vec3(.306,.196,.125),2.2);
 put(acc,length(vec2(abs(p.x-fx)-3.,p.y+47.))-1.2,OL,0.);                              /* eyes */
 if(thief>.5)put(acc,ell(p,vec2(15.,-14.),vec2(7.,9.),.3),vec3(.788,.635,.29),2.2);     /* the stolen purse */
 else put(acc,cap(p,vec2(17.,2.),vec2(19.,-52.),1.5),vec3(.478,.353,.204),0.);          /* walking staff */
 gl_FragColor=acc;
}`;
  function init() {
    if (gl || dead || root.CodeFigureGL?.off) return !!gl;
    try {
      cv = document.createElement('canvas'); cv.width = W * SS; cv.height = H * SS;
      gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: true }) || cv.getContext('experimental-webgl');
      if (!gl) throw 0;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS.replace('const vec3 OL', 'const float X0=' + X0 + '.,Y0=' + Y0 + '.;\nconst vec3 OL')));
      gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      for (const n of ['sway', 'thief', 'lean', 'sz']) U[n] = gl.getUniformLocation(prog, n);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.useProgram(prog); gl.viewport(0, 0, cv.width, cv.height);
      return true;
    } catch (e) { dead = true; gl = null; return false }
  }
  /* sway is quantised to 13 steps in [−1.5, 1.5] so the cache stays small */
  function stranger(thief, run, sway) {
    if (root.CodeFigureGL?.off || !init()) return null;
    const q = Math.max(-6, Math.min(6, Math.round((+sway || 0) / 1.5 * 6))), key = (thief ? 't' : 's') + (run ? 'r' : 'w') + q;
    let sp = cache.get(key); if (sp) return sp;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.sway, q / 6 * 1.5); gl.uniform1f(U.thief, thief ? 1 : 0); gl.uniform1f(U.lean, thief && run ? .18 : 0); gl.uniform2f(U.sz, W, H);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const c2 = document.createElement('canvas'); c2.width = W * SS; c2.height = H * SS; c2.getContext('2d').drawImage(cv, 0, 0);
    sp = { cv: c2, x: X0, y: Y0, w: W, h: H }; cache.set(key, sp); return sp;
  }
  const draw = (g, sp) => { if (!sp) return false; g.drawImage(sp.cv, sp.x, sp.y, sp.w, sp.h); return true };
  root.CodeFigureGL = { stranger, draw, off: false, ok: () => !root.CodeFigureGL.off && init(), _cache: cache };
})(typeof window !== 'undefined' ? window : globalThis);
