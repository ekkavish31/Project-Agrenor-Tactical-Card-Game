/* v98.1563 · DoorGlow — the light that marks a way in (user, 23 Dec 2026: no building highlight and no place card under the mouse; light at the entrance instead).
   One picture for both maps, written once in GLSL:
     · 3D town (village-3d.html): js/town3d/doorglow.js puts GLSL on the ground in front of every door
     · 2D village (village-town.html): begin(t) renders the picture once per frame in a small WebGL canvas, stamp(g, x, y, on) puts it at an entrance (js/town-ux.js)
   Always there, softly; brighter for the place that is pointed at, walked to or stood at. The colour is the honey light of the town's own lamps and windows.
   x, y in village map pixels · on 0…1 · DoorGlow.off = true disables. Both maps ADD it to the picture, as light does. */
(function (root) {
  'use strict';
  /* doorGlow(q, t): q = −1…1 across the pool, t = seconds → colour (rgb) and strength (a) */
  const GLSL = `
vec4 doorGlow(vec2 q, float t){
  float r=length(q), an=atan(q.y,q.x), br=.5+.5*sin(t*1.7);
  float d=r-.70, e1=d/.075, e2=d/.19;   // squared by hand: pow() of a negative number is undefined in GLSL
  float pool=exp(-r*r*2.8)*(.52+.08*br);
  float edge=exp(-e1*e1)*(.38+.14*sin(an*3.+t*.55)+.08*sin(an*5.-t*.8));
  float halo=exp(-e2*e2)*.16;
  float a=(pool+edge+halo)*(1.-smoothstep(.82,1.,r));
  vec3 c=mix(vec3(1.,.80,.44),vec3(1.,.64,.22),smoothstep(.0,.75,r));
  return vec4(mix(c,vec3(1.,.86,.50),clamp(edge,0.,1.)),clamp(a,0.,1.));
}`;
  const IDLE = .6;   // strength of an entrance nobody is pointing at
  const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) { return false } };

  /* ---- the 2D village: one stamp, 2:1 like the map's ground, with a few motes rising from it */
  const RX = 62, UP = 64, SS = 3;   // half width of the pool and room above it, in map px · canvas px per map px
  const CW = RX * 2 * SS, CH = (RX + UP) * SS;
  let cv, gl, U, dead = false;
  function init() {
    try {
      cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
      gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!gl) throw Error('no WebGL');
      const FS = `precision highp float;uniform float t;${GLSL}
void main(){
  vec2 m=vec2(gl_FragCoord.x/${SS}.-${RX}.,gl_FragCoord.y/${SS}.-${RX / 2}.);   // map px from the entrance, up = +
  vec4 g=doorGlow(vec2(m.x,m.y*2.)/${RX}.,t); vec3 sum=g.rgb*g.a;
  for(int i=0;i<7;i++){float f=float(i),h=fract(sin(f*12.9898+4.1)*43758.5453),a=fract(t/(3.4+h*1.6)+h*7.),w=f*2.399;
    vec2 p=vec2(cos(w)*(14.+22.*h)+sin(t*.9+f*2.)*3.,sin(w)*(7.+10.*h)+a*46.);
    float s=exp(-dot(m-p,m-p)/2.6)*smoothstep(0.,.15,a)*pow(1.-a,1.3);sum+=vec3(1.,.88,.55)*s;}
  gl_FragColor=vec4(sum,clamp(max(sum.r,max(sum.g,sum.b)),0.,1.));}`;
      const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o };
      const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P);
      if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P));
      gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      U = gl.getUniformLocation(P, 't'); gl.viewport(0, 0, CW, CH);
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true }); return true;
    } catch (e) { console.warn('DoorGlow off', e); dead = true; return false }
  }
  let ready = false;
  function begin(t) {
    ready = false; if (dead || root.DoorGlow.off || (!gl && !init())) return false;
    gl.uniform1f(U, reduced() ? 1 : (t / 1000) % 3600); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return ready = true;
  }
  function stamp(g, x, y, on) {
    if (!ready) return; const op = g.globalCompositeOperation, a = g.globalAlpha;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = IDLE + (1 - IDLE) * (on || 0); g.drawImage(cv, x - RX, y - UP - RX / 2, RX * 2, RX + UP);
    g.globalCompositeOperation = op; g.globalAlpha = a;
  }
  root.DoorGlow = { GLSL, IDLE, RX, reduced, begin, stamp, end: () => { ready = false }, off: false };
})(globalThis);
