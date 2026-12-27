/* v98.1657 · FacingArrowGL — the four blocks round a fighter that ask which way to face, on the 3D battle field (user, 25 Dec 2026: the flat arrows were ugly, "the old ones of the 2D time looked better:
   triangular block arrows that move"). The same piece as the pictures in assets/fx/facing: a thick triangle of teal enamel in a gold frame with a star on it, all gold when it is the one chosen.
   It is a real solid seen through the camera of the fight (js/field-live.js), so it lies on the ground right at every camera angle, turn and zoom. WebGL only (rule of 3 Dec 2026).
     FacingArrowGL.make(L, foot, du, dv, chosen) → { cv, x, y, w, h, from, to } | null     L = FieldLive · foot = { u, v, y } the fighter's ground point · (du, dv) = the way it points on the lattice
       cv = the picture · x, y, w, h = where it belongs, in the px of FieldLive.px · from, to = the ends of its axis there (for the sliding)
   SIZE shrinks the whole block towards the middle of its base (user, 27 Dec 2026: the blocks were too big); every other measure below is that of the full-size block.
   Drawn once per camera position, not in every frame. */
(function (root) {
  'use strict';
  const SS = 2, SIZE = .62, A = .53, Z = 1.13, HALF = .31, TALL = .11, LIFT = .05, PAD = .16;   // in cells: base and tip along the axis · half the base · thickness · how high it floats · room for the shadow
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform vec4 box;uniform vec3 lens,pos,fwd,right,up,foot;uniform vec2 dir;uniform float chosen,px;
const float SZ=${SIZE.toFixed(3)},A=${A.toFixed(3)},Z=${Z.toFixed(3)},HW=${HALF.toFixed(3)},T=${TALL.toFixed(3)},Y0=${LIFT.toFixed(3)},R=.016,RIM=.040;
float tri(vec2 p){p.y=abs(p.y);p.x-=A;vec2 e=vec2(Z-A,-HW),w=p-vec2(0.,HW),b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.),q=vec2(p.x,p.y-min(p.y,HW));
 float d=min(dot(b,b),dot(q,q)),s=min(HW*(Z-A-p.x)-(Z-A)*p.y,p.x);return -sqrt(d)*sign(s);}
float star(vec2 p){vec2 q=abs(p-vec2(A+.205,0.));float a=sqrt(q.x/.150)+sqrt(q.y/.115)-1.;q=abs(mat2(.7071,.7071,-.7071,.7071)*(p-vec2(A+.205,0.)));return min(a,sqrt(q.x/.062)+sqrt(q.y/.062)-1.);}
float map(vec3 p){float d=tri(p.xz),h=p.y-Y0,top=T-.014*smoothstep(-RIM+.006,-RIM-.006,d)+.010*smoothstep(.10,-.25,star(p.xz));
 vec2 w=vec2(d+R,abs(h-top*.5)-top*.5+R);w.x+=.008*smoothstep(.012,.020,min(h,T-h));return (min(max(w.x,w.y),0.)+length(max(w,0.))-R)*.8;}
vec3 nor(vec3 p){vec2 e=vec2(.0035,0.);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
vec3 turn(vec3 a){return vec3(a.x*dir.x+a.z*dir.y,a.y,-a.x*dir.y+a.z*dir.x);}
void main(){
 vec2 s=box.xy+vec2(v.x,1.-v.y)*box.zw;vec3 rd=turn(normalize(fwd+right*((s.x-lens.x)/lens.z)-up*((s.y-lens.y)/lens.z))),ro=turn(pos-foot),sun=turn(normalize(vec3(-26.,62.,34.)));
 ro=(ro-vec3(A,0.,0.))/SZ+vec3(A,0.,0.);
 float t=max(0.,(Y0+T+.03-ro.y)/rd.y),end=-ro.y/rd.y,near=1e3;bool hit=false;
 for(int i=0;i<72;i++){float d=map(ro+rd*t);near=min(near,d);if(d<.0008){hit=true;break;}t+=d;if(t>end)break;}
 vec3 g=ro+rd*end,sh=g+sun*(Y0/sun.y);float shade=.46*(1.-smoothstep(-.05,.07,tri(sh.xz)));
 vec4 o=vec4(0.,0.,0.,shade);
 vec3 glow=vec3(1.,.74,.26)*chosen;float gd=max(tri(g.xz),0.);float ga=chosen*.75*exp(-gd*gd*170.);o=vec4(glow*ga,max(o.a*(1.-ga),ga*.55));
 if(hit||near<px*.8){vec3 p=ro+rd*t;if(!hit)t=t;vec3 n=nor(p);float d=tri(p.xz),h=p.y-Y0,lid=smoothstep(.55,.8,n.y);
  float st=1.-smoothstep(-.03,.05,star(p.xz)),line=1.-smoothstep(.0035,.0035+px,abs(d+RIM+.022));
  float frame=max(smoothstep(-RIM-.006,-RIM+.002,d)*lid,(1.-lid)*max(smoothstep(T-.026,T-.018,h),1.-smoothstep(.018,.026,h)));
  float gold=max(frame,max(st,line)*lid);
  vec3 enamel=mix(vec3(.030,.330,.285),vec3(.900,.470,.050),chosen);enamel*=mix(.72,1.16,smoothstep(A,Z,p.x));enamel+=mix(vec3(.02,.13,.11),vec3(.16,.10,.02),chosen)*exp(-14.*length(p.xz-vec2(A+.205,0.)));
  vec3 metal=mix(vec3(.800,.500,.150),vec3(1.,.790,.360),chosen);metal=mix(metal,mix(vec3(.80,.90,.78),vec3(1.,.95,.74),chosen),st*lid*.75);
  vec3 c=mix(enamel,metal,gold),half_=normalize(sun-rd);float dif=max(dot(n,sun),0.),sky=.5+.5*n.y,rimL=pow(1.-max(dot(n,-rd),0.),3.);
  c=c*(dif*1.15*vec3(1.08,1.,.86)+sky*.42*vec3(.86,.95,1.1)+.10)+mix(vec3(.10),metal*.75,gold)*pow(max(dot(n,half_),0.),mix(38.,22.,gold))+rimL*.10;
  c*=mix(1.,.62,smoothstep(.05,0.,h)*(1.-lid));c*=1.-.45*lid*smoothstep(.014,0.,abs(d+RIM+.006));
  c=c/(1.+c*.22);c=pow(clamp(c,0.,1.),vec3(1./2.2));float a=hit?1.:1.-smoothstep(0.,px*.8,near);o=vec4(c*a+o.rgb*(1.-a),a+o.a*(1.-a));}
 gl_FragColor=o;}`;
  let gl = null, cv = null, dead = false; const U = {};
  function init() {
    if (gl || dead) return !!gl;
    try {
      cv = document.createElement('canvas'); gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!gl) throw Error('no WebGL');
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o }, pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); const a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      for (const k of ['box', 'lens', 'pos', 'fwd', 'right', 'up', 'foot', 'dir', 'chosen', 'px']) U[k] = gl.getUniformLocation(pr, k);
      cv.addEventListener('webglcontextlost', () => { gl = null; cv = null }); return true;
    } catch (e) { console.warn('[facing-arrow-gl]', e); dead = true; gl = null; return false }
  }
  function make(L, foot, du, dv, chosen) {
    if (!init()) return null; const B = L.basis, C = L.CELL, at = (a, b, y) => { a = A + (a - A) * SIZE; b *= SIZE; return L.px(foot.u + du * a - dv * b, foot.v + dv * a + du * b, foot.y + y * SIZE * C) };
    const P = []; for (const y of [0, TALL + LIFT]) for (const [a, b] of [[A - PAD, -HALF - PAD], [A - PAD, HALF + PAD], [Z + PAD, -PAD], [Z + PAD, PAD]]) P.push(at(a, b, y));
    const x = Math.floor(Math.min(...P.map(p => p.x))), y = Math.floor(Math.min(...P.map(p => p.y))), w = Math.ceil(Math.max(...P.map(p => p.x)) - x), h = Math.ceil(Math.max(...P.map(p => p.y)) - y), k = SS * Math.min(2, root.devicePixelRatio || 1);
    cv.width = Math.min(1600, Math.ceil(w * k)); cv.height = Math.min(1600, Math.ceil(h * k)); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const m = v => v.map(q => q / C), from = at(A, 0, LIFT), to = at(Z, 0, LIFT);   // the shader counts in cells
    gl.uniform4f(U.box, x, y, w, h); gl.uniform3f(U.lens, B.W / 2 + B.ox, B.H / 2 + B.oy, B.f); gl.uniform3fv(U.pos, m(B.pos)); gl.uniform3fv(U.fwd, B.fwd); gl.uniform3fv(U.right, B.right); gl.uniform3fv(U.up, B.up);
    gl.uniform3fv(U.foot, m([(foot.u - .5) * C, foot.y, (foot.v - .5) * C])); gl.uniform2f(U.dir, du, dv); gl.uniform1f(U.chosen, chosen ? 1 : 0); gl.uniform1f(U.px, (Z - A) / Math.max(20, Math.hypot(to.x - from.x, to.y - from.y)) / k * 2);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const out = document.createElement('canvas'); out.width = cv.width; out.height = cv.height; out.getContext('2d').drawImage(cv, 0, 0); return { cv: out, x, y, w, h, from, to };
  }
  root.FacingArrowGL = { make };
})(typeof window !== 'undefined' ? window : globalThis);
