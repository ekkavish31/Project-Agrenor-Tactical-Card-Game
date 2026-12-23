/* v98.1564 · DoorGlow — the light that marks a way in (user, 23 Dec 2026: no building highlight and no place card under the mouse; light at the entrance instead).
   One picture for both maps, written once in GLSL:
     · 3D town (village-3d.html): js/town3d/doorglow.js puts GLSL on the ground in front of every door
     · 2D village (village-town.html): begin(t) renders the picture once per frame in a small WebGL canvas, stamp(g, x, y, on, du, dv) puts it at an entrance (js/town-ux.js)
   Always there, softly; brighter for the place that is pointed at, walked to or stood at. The colour is the honey light of the town's own lamps and windows.
   x, y in village map pixels · on 0…1 · DoorGlow.off = true disables. Both maps ADD it to the picture, as light does. */
(function (root) {
  'use strict';
  /* doorGlow(q, t): q = −1…1 across the light, +y = toward the door, t = seconds → colour (rgb) and strength (a).
     The shape is a triangle with round corners that points into the door (user, 23 Dec 2026; the first version was a round pool). */
  const GLSL = `
float doorTri(vec2 p){   // distance to a short triangle with round corners, tip at +y (negative inside)
  const vec2 k=vec2(.42,.67); p=vec2(abs(p.x),.42-p.y);
  vec2 a=p-k*clamp(dot(p,k)/dot(k,k),0.,1.), b=p-k*vec2(clamp(p.x/k.x,0.,1.),1.);
  vec2 d=min(vec2(dot(a,a),p.y*k.x-p.x*k.y),vec2(dot(b,b),k.y-p.y));   // y > 0 inside
  return (d.y>0.?-1.:1.)*sqrt(d.x)-.17;
}
vec4 doorGlow(vec2 q, float t){
  q.y-=.075*sin(t*2.6);   // it moves a little toward the door and back (user, 23 Dec 2026)
  float r=length(q), br=.5+.5*sin(t*1.7), d=doorTri(q), e1=(d+.05)/.05, e2=(d+.04)/.14;
  float up=smoothstep(-.45,.55,q.y), to=fract(t*.32)*2.6-1.3, s=(q.y-to)/.28;   // brighter toward the tip · a soft wave of light that runs to the door
  float in1=1.-smoothstep(-.14,.02,d);
  float pool=in1*(.24+.05*br+.26*up*up+.13*exp(-s*s));
  float edge=exp(-e1*e1)*(.50+.22*up+.12*exp(-s*s));
  float halo=exp(-e2*e2)*(.14+.08*up);
  float a=(pool+edge+halo)*(1.-smoothstep(.92,1.,r));
  vec3 c=mix(vec3(1.,.60,.16),vec3(1.,.72,.30),smoothstep(-.5,.6,q.y));
  return vec4(mix(c,vec3(1.,.78,.34),clamp(edge,0.,1.)),clamp(a,0.,1.));
}`;
  const IDLE = .6;   // strength of an entrance nobody is pointing at
  const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) { return false } };

  /* ---- the 2D village: four stamps side by side (pointing to −v, −u, +v, +u of the map's grid), 2:1 like the map's ground, with a few motes rising */
  const RX = 32, UP = 48, SS = 3;   // half width of the pool (an even whole number: it is written into the shader) and room above it, in map px · canvas px per map px
  const BACK = -.19;   // the light's middle, in grid cells back from the entrance point: its tip stays at the sill (js/town-ux.js)
  const CW = RX * 2 * SS, CH = (RX + UP) * SS;
  let cv, gl, U, dead = false;
  function init() {
    try {
      cv = document.createElement('canvas'); cv.width = CW * 4; cv.height = CH;
      gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!gl) throw Error('no WebGL');
      const FS = `precision highp float;uniform float t;${GLSL}
void main(){
  float cell=floor(gl_FragCoord.x/${CW}.); vec2 m=vec2((gl_FragCoord.x-cell*${CW}.)/${SS}.-${RX}.,gl_FragCoord.y/${SS}.-${RX / 2}.);   // map px from the entrance, up = +
  vec2 s=vec2(m.x,m.y*2.)/${RX}.*.70710678, uv=vec2(s.x-s.y,-s.x-s.y);   // the grid's u and v on the ground
  vec2 q=cell<.5?vec2(uv.x,-uv.y):cell<1.5?vec2(-uv.y,-uv.x):cell<2.5?vec2(-uv.x,uv.y):vec2(uv.y,uv.x); vec4 g=doorGlow(q,t); vec3 sum=g.rgb*g.a;
  for(int i=0;i<7;i++){float f=float(i),h=fract(sin(f*12.9898+4.1)*43758.5453),a=fract(t/(3.4+h*1.6)+h*7.),w=f*2.399;
    vec2 p=vec2(cos(w)*(7.+11.*h)+sin(t*.9+f*2.)*2.,sin(w)*(3.5+5.*h)+a*36.);
    float s=exp(-dot(m-p,m-p)/2.6)*smoothstep(0.,.15,a)*pow(1.-a,1.3);sum+=vec3(1.,.88,.55)*s;}
  gl_FragColor=vec4(sum,clamp(max(sum.r,max(sum.g,sum.b)),0.,1.));}`;
      const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o };
      const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P);
      if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P));
      gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      U = gl.getUniformLocation(P, 't'); gl.viewport(0, 0, CW * 4, CH);
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true }); return true;
    } catch (e) { console.warn('DoorGlow off', e); dead = true; return false }
  }
  let ready = false;
  function begin(t) {
    ready = false; if (dead || root.DoorGlow.off || (!gl && !init())) return false;
    gl.uniform1f(U, reduced() ? 1 : (t / 1000) % 3600); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return ready = true;
  }
  /* du, dv = the way to the door from the light, in grid cells */
  function stamp(g, x, y, on, du, dv) {
    if (!ready) return; const op = g.globalCompositeOperation, a = g.globalAlpha;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = IDLE + (1 - IDLE) * (on || 0); const c = Math.abs(du) > Math.abs(dv) ? (du < 0 ? 1 : 3) : dv > 0 ? 2 : 0;
    g.drawImage(cv, c * CW, 0, CW, CH, x - RX, y - UP - RX / 2, RX * 2, RX + UP);
    g.globalCompositeOperation = op; g.globalAlpha = a;
  }
  root.DoorGlow = { GLSL, IDLE, RX, BACK, reduced, begin, stamp, end: () => { ready = false }, off: false };
})(globalThis);
