/* v98.1407 · RoadGL — village roads drawn with WebGL at SCREEN resolution (prototype · TODO "WebGL-only" · road step 1).
   Why: the old roads are painted once into a 4480×2520 ground bitmap from a 343×196 cobble picture and then magnified ~3.7× by the camera → blurry,
   and every road edit repaints the whole bitmap (0.1–2 s). Here the road LINES are the data; every frame a shader builds the stones where the camera looks,
   so they stay sharp at any zoom and an edited road shows at once.
   • Ground plane coordinates: x = world x, y = world y × 2 (the iso squash is undone) — the same space the old painter used (ctx.scale(1, .5)).
   • Union of roads without seams: pass 1 = the stone curb of every road (full width) · pass 2 = the cobble paving of every road (width − curb) on top,
     so a side road's paving opens the main road's curb at a junction, and overlapping segments of a curve never show a seam in the paving.
   • Cobbles: Voronoi stones in the ground plane (they turn into diamonds on screen like real iso ground), colour per stone, bevel light from the north-west,
     dark joints with a little moss. Curb: blocks along the road (their length follows the road, also around curves).
   API: const R = RoadGL.create(canvas) → R.setRoads([{ pts:[[x,y]…] (ground plane), w, kind:'main'|'lane' }]) · R.draw({ cx, cy, zoom, dpr }) (camera: plane point at screen centre)
        RoadGL.supported() · on failure create() returns null (the caller keeps the old roads). */
(function (root) {
  'use strict';
  const CURB = 14, RIM = 3;
  const VS = `#version 300 es
in vec2 pos;in vec4 ab;in vec2 rs;uniform vec2 cam;uniform float zm;uniform vec2 sz;out vec2 p;out vec4 vab;out vec2 vrs;
void main(){p=pos;vab=ab;vrs=rs;vec2 s=vec2((pos.x-cam.x)*zm,(pos.y-cam.y)*.5*zm)+sz*.5;gl_Position=vec4(s.x/sz.x*2.-1.,1.-s.y/sz.y*2.,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;in vec2 p;in vec4 vab;in vec2 vrs;uniform int pass;uniform float curb;uniform float rim;out vec4 o;
vec2 h22(vec2 q){q=vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3)));return fract(sin(q)*43758.5453);}
float h21(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*15731.743);}
float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 q){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(q);q=q*2.07+3.1;a*=.5;}return s;}
/* Voronoi: x = F1, y = F2−F1 (distance to the joint), zw = cell id */
vec4 vor(vec2 q,out vec2 cen){vec2 i=floor(q),f=fract(q);float d1=9.,d2=9.;vec2 id=vec2(0.),cc=vec2(0.);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 r=g+.15+.7*h22(i+g)-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=i+g;cc=r;}else if(d<d2)d2=d;}
 cen=cc;return vec4(sqrt(d1),sqrt(d2)-sqrt(d1),id);}
void main(){
 vec2 A=vab.xy,B=vab.zw;vec2 e=B-A;float L2=max(dot(e,e),1e-4);float t=clamp(dot(p-A,e)/L2,0.,1.);vec2 q=A+e*t;float d=length(p-q);
 float aa=fwidth(d)*1.2+1e-4;float R=vrs.x;
 if(pass==0){
  if(d>R+aa)discard;float a=1.-smoothstep(R-aa,R+aa,d);gl_FragDepth=clamp(.5+(d-R)/600.,0.,1.);   /* the segment the pixel is DEEPEST inside wins (depth test) → curb/rim of the union, no seams on the inner side of curves */
  vec3 col;float inner=R-d;
  if(inner<rim){col=vec3(.27,.23,.17);}
  else{
   /* blocks: Voronoi of the curb's own centre line point → every block ~26 px long on the curb itself (inner side of a curve too), joints across the road */
   /* v98.1407 · blocks: regular, short (BL px) and with thin even joints — position along the road measured on the curb line itself (unclamped projection on the segment;
      the depth test already picks one segment per pixel, so no overlaps), joint width a fixed ~1.3 px on screen (fwidth) */
   float L=sqrt(L2);vec2 tg=e/L;float sl=vrs.y+dot(p-A,tg);float BL=13.;float k=floor(sl/BL);float fs=fract(sl/BL)*BL;
   float jw=max(.9,fwidth(sl)*1.3);float m=smoothstep(0.,jw,fs)*smoothstep(BL,BL-jw,fs);float across=(inner-rim)/(curb-rim);
   vec3 st=vec3(.80,.73,.61)*(.88+.18*h21(vec2(k,3.)))*(.92+.14*fbm(p*.09));
   st*=.88+.2*smoothstep(1.,.2,across);st*=1.-.12*smoothstep(BL-3.,BL,fs)+.08*smoothstep(3.,0.,fs);
   col=mix(vec3(.47,.41,.32),st,m);
   col*=.85+.15*smoothstep(0.,2.5,inner-rim);
  }
  o=vec4(col*a,a);return;}
 float Rp=R-curb;if(d>Rp+aa)discard;float a=1.-smoothstep(Rp-aa,Rp+aa,d);
 float sc=1./15.;vec2 cen;vec4 v=vor(p*sc+vec2(.31,.77),cen);float edge=v.y/sc;
 float rnd=h21(v.zw),rnd2=h21(v.zw+7.3);
 vec3 tone=mix(vec3(.58,.55,.50),vec3(.66,.59,.49),rnd);tone=mix(tone,vec3(.49,.47,.44),step(.82,rnd2)*.8);tone=mix(tone,vec3(.70,.62,.50),step(rnd2,.12)*.7);
 float w=fbm(p*.11+v.zw*3.);tone*=.84+.3*w;
 float hgt=smoothstep(0.,6.,edge);
 vec2 dirc=-cen/max(length(cen),1e-3);float lit=dot(normalize(dirc),normalize(vec2(-.6,-.8)));
 float dome=1.-smoothstep(.0,.55,v.x);
 vec3 col=tone*(.9+.38*lit*(1.-hgt)+.12*dome);
 col*=.9+.12*hgt;
 float joint=1.-smoothstep(.5,1.6,edge);col*=1.-.25*(1.-smoothstep(1.6,3.2,edge));
 vec3 grout=mix(vec3(.25,.22,.18),vec3(.24,.30,.16),smoothstep(.55,.8,fbm(p*.05)));
 col=mix(col,grout,joint);
 col*=.96+.08*fbm(p*.013);
 o=vec4(col*a,a);
}`;
  function supported() { try { return !!document.createElement('canvas').getContext('webgl2') } catch (e) { return false } }
  function create(cv) {
    const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: true, stencil: false }); if (!gl) return null;
    const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o };
    let prog; try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog)) } catch (e) { console.warn('RoadGL off', e); return null }
    const U = {}; for (const n of ['cam', 'zm', 'sz', 'pass', 'curb', 'rim']) U[n] = gl.getUniformLocation(prog, n);
    const at = {}; for (const n of ['pos', 'ab', 'rs']) at[n] = gl.getAttribLocation(prog, n);
    const buf = gl.createBuffer(), vao = gl.createVertexArray(); let count = 0;
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); const S = 8 * 4;
    gl.enableVertexAttribArray(at.pos); gl.vertexAttribPointer(at.pos, 2, gl.FLOAT, false, S, 0);
    gl.enableVertexAttribArray(at.ab); gl.vertexAttribPointer(at.ab, 4, gl.FLOAT, false, S, 8);
    gl.enableVertexAttribArray(at.rs); gl.vertexAttribPointer(at.rs, 2, gl.FLOAT, false, S, 24);
    /* each segment = one quad covering its capsule (radius r = half width) · s0 = road length up to A (for the curb blocks) */
    function setRoads(roads) {
      const v = [];
      for (const rd of roads) { const r = rd.w / 2; let s = 0; const P = rd.pts;
        for (let i = 0; i + 1 < P.length; i++) { const A = P[i], B = P[i + 1], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, tx = dx / L, ty = dy / L, nx = -ty, ny = tx, m = r + 2;
          const c = (a, b) => [A[0] + tx * a + nx * b, A[1] + ty * a + ny * b], q = [c(-m, -m), c(L + m, -m), c(L + m, m), c(-m, m)];
          for (const k of [0, 1, 2, 0, 2, 3]) v.push(q[k][0], q[k][1], A[0], A[1], B[0], B[1], r, s); s += L } }
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); count = v.length / 8;
    }
    function draw(c) {
      const W = cv.width, H = cv.height; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (!count) return; gl.useProgram(prog); gl.bindVertexArray(vao); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(U.cam, c.cx, c.cy); gl.uniform1f(U.zm, c.zoom * (c.dpr || 1)); gl.uniform2f(U.sz, W, H); gl.uniform1f(U.curb, CURB); gl.uniform1f(U.rim, RIM);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.uniform1i(U.pass, 0); gl.drawArrays(gl.TRIANGLES, 0, count); gl.disable(gl.DEPTH_TEST); gl.uniform1i(U.pass, 1); gl.drawArrays(gl.TRIANGLES, 0, count);
    }
    return { setRoads, draw, gl };
  }
  root.RoadGL = { create, supported, CURB, RIM };
})(window);
