/* v98.1400 · CodePortraitGL — the code-drawn character faces of js/code-portraits.js drawn with WebGL (rule 3 Dec 2026: not a picture → WebGL only).
   A fragment shader paints the 128×128 half-figure with signed-distance shapes (same layout as the old 2D code: shoulders · neck · head · hair/hood/helm · face · per-character extras · vignette)
   and the result is read back once as a PNG data URL (CodePortraits caches it) — nothing is drawn per frame. API: CodePortraitGL.render(spec, id) → dataURL | null (null = WebGL not usable → the caller uses its 2D code) · .off = true disables. */
(function (root) {
  'use strict';
  let gl = null, cv = null, prog = null, U = {}, dead = false;
  const STYLE = { short: 0, long: 1, bun: 2, hood: 3, helm: 4 };
  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;
uniform vec3 skin,hair,cloth,accent,bg;uniform float style,helga;uniform vec4 fa,fb,fc,fd;
float ed(vec2 p,vec2 a,vec2 b){return ((b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x))/length(b-a);}
float tri(vec2 p,vec2 a,vec2 b,vec2 c){float s=sign((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x));return -min(min(s*ed(p,a,b),s*ed(p,b,c)),s*ed(p,c,a));}
float quad(vec2 p,vec2 a,vec2 b,vec2 c,vec2 d){float s=sign((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x));return -min(min(s*ed(p,a,b),s*ed(p,b,c)),min(s*ed(p,c,d),s*ed(p,d,a)));}
float rb(vec2 p,vec2 c,vec2 h,float r){vec2 d=abs(p-c)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float ell(vec2 p,vec2 c,vec2 r){return (length((p-c)/r)-1.)*min(r.x,r.y);}
float cap(vec2 p,vec2 a,vec2 b,float r){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
void put(inout vec3 c,float d,vec3 col,float a){c=mix(c,col,a*(1.-smoothstep(-.6,.6,d)));}
void main(){
 vec2 p=vec2(v.x*128.,(1.-v.y)*128.);vec3 c;
 c=mix(bg,vec3(.043,.039,.063),clamp((length(p-vec2(64.,59.))-8.)/88.,0.,1.));
 if(fc.x>.5)put(c,length(p-vec2(64.,60.))-56.,vec3(.659,.769,1.),.133);
 if(fb.w>.5)put(c,ell(p,vec2(64.,120.),vec2(62.,40.)),vec3(.541,.416,.847),.2);
 /* shoulders */
 float sh=-min(min(ed(p,vec2(6.,128.),vec2(17.5,99.5)),ed(p,vec2(17.5,99.5),vec2(44.,86.))),min(min(ed(p,vec2(44.,86.),vec2(84.,86.)),ed(p,vec2(84.,86.),vec2(110.5,99.5))),min(ed(p,vec2(110.5,99.5),vec2(122.,128.)),ed(p,vec2(122.,128.),vec2(6.,128.)))));
 put(c,sh,cloth,1.);
 put(c,tri(p,vec2(52.,86.),vec2(64.,106.),vec2(76.,86.)),accent,.55);
 if(fa.y>.5){put(c,rb(p,vec2(23.,96.),vec2(13.,4.),3.),accent,1.);put(c,rb(p,vec2(105.,96.),vec2(13.,4.),3.),accent,1.);}
 if(fb.y>.5){float d=abs(length(p-vec2(24.,108.))-4.)-1.5;for(int i=0;i<8;i++){float a=float(i)*.7853982;vec2 dir=vec2(cos(a),sin(a));d=min(d,cap(p,vec2(24.,108.)+dir*5.,vec2(24.,108.)+dir*11.,1.5));}put(c,d,accent,1.);}
 if(fc.z>.5){put(c,min(rb(p,vec2(64.,110.),vec2(6.,14.),2.),rb(p,vec2(64.,109.),vec2(14.,5.),2.)),vec3(1.),1.);put(c,min(rb(p,vec2(64.,110.),vec2(3.,11.),1.),rb(p,vec2(64.,109.),vec2(11.,2.),1.)),accent,1.);}
 if(fc.w>.5){put(c,length(p-vec2(98.,112.))-7.,accent,1.);put(c,rb(p,vec2(98.,112.),vec2(2.,4.),0.),vec3(.478,.353,.102),1.);}
 if(style>.5&&style<1.5)put(c,rb(p,vec2(64.,75.),vec2(34.,35.),24.),hair,1.);
 put(c,rb(p,vec2(64.,82.),vec2(10.,10.),0.),skin,1.);                                  /* neck */
 put(c,ell(p,vec2(64.,54.),vec2(25.,29.)),skin,1.);                                    /* head */
 if(fb.z>.5){put(c,tri(p,vec2(39.,52.),vec2(28.,44.),vec2(40.,60.)),skin,1.);put(c,tri(p,vec2(89.,52.),vec2(100.,44.),vec2(88.,60.)),skin,1.);}
 /* hair / headgear */
 if(style<.5||style>1.5&&style<2.5){put(c,max(ell(p,vec2(64.,40.),vec2(27.,18.)),p.y-40.),hair,1.);if(style<.5){put(c,rb(p,vec2(41.5,45.),vec2(3.5,7.),0.),hair,1.);put(c,rb(p,vec2(86.5,45.),vec2(3.5,7.),0.),hair,1.);}else put(c,length(p-vec2(64.,20.))-10.,hair,1.);}
 if(style>.5&&style<1.5){put(c,max(ell(p,vec2(64.,38.),vec2(28.,19.)),p.y-38.),hair,1.);put(c,rb(p,vec2(40.,58.),vec2(4.,20.),0.),hair,1.);put(c,rb(p,vec2(88.,58.),vec2(4.,20.),0.),hair,1.);}
 if(style>2.5&&style<3.5){float outer=max(rb(p,vec2(64.,57.),vec2(38.,39.),32.),p.y-96.);float inner=min(ell(p,vec2(64.,62.),vec2(26.,28.)),max(rb(p,vec2(64.,82.),vec2(26.,20.),0.),0.));put(c,max(outer,-inner),cloth,1.);if(helga>.5)put(c,max(ell(p,vec2(64.,42.),vec2(22.,10.)),p.y-42.),hair,1.);}
 if(style>3.5){put(c,min(max(ell(p,vec2(64.,42.),vec2(30.,24.)),p.y-42.),rb(p,vec2(64.,47.),vec2(30.,5.),0.)),cloth,1.);put(c,rb(p,vec2(64.,52.5),vec2(16.,2.5),0.),vec3(.043,.039,.063),1.);put(c,rb(p,vec2(64.,24.),vec2(4.,6.),0.),accent,1.);}
 if(fb.x>.5)put(c,ell(p,vec2(64.,16.),vec2(6.,12.)),vec3(.761,.29,.227),1.);
 /* face */
 if(style<3.5){
  put(c,ell(p,vec2(53.,56.),vec2(3.2,4.)),vec3(.114,.102,.133),1.);put(c,ell(p,vec2(75.,56.),vec2(3.2,4.)),vec3(.114,.102,.133),1.);
  if(fc.x>.5||fb.y>.5||fa.w>.5){put(c,length(p-vec2(54.,55.))-1.3,accent,1.);put(c,length(p-vec2(76.,55.))-1.3,accent,1.);}
  put(c,min(cap(p,vec2(56.,70.),vec2(64.,72.),1.),cap(p,vec2(64.,72.),vec2(72.,70.),1.)),vec3(.416,.29,.227),1.);
  put(c,min(cap(p,vec2(47.,48.),vec2(58.,49.),1.25),cap(p,vec2(70.,49.),vec2(81.,48.),1.25)),hair,1.);
 }else{put(c,rb(p,vec2(53.,52.5),vec2(3.,1.5),0.),accent,.6);put(c,rb(p,vec2(75.,52.5),vec2(3.,1.5),0.),accent,.6);}
 if(fa.x>.5)put(c,min(cap(p,vec2(64.,66.5),vec2(48.,69.),2.2),cap(p,vec2(64.,66.5),vec2(80.,69.),2.2)),hair,1.);
 if(fc.y>.5)put(c,max(max(ell(p,vec2(64.,66.),vec2(22.,19.5)),66.-p.y),-ell(p,vec2(64.,66.),vec2(22.,6.))),hair,1.);
 if(fa.z>.5)put(c,cap(p,vec2(80.,44.),vec2(70.,64.),1.),vec3(.604,.353,.29),1.);
 if(fd.x>.5){float u=(p.x-64.)/26.,k=1.-u*u;put(c,max(max(abs(p.x-64.)-26.,(62.+11.*k)-p.y),p.y-(82.+6.*k)),vec3(.165,.129,.102),1.);}
 if(fa.w>.5){put(c,length(p-vec2(22.,30.))-3.,vec3(1.,.702,.278),1.);put(c,length(p-vec2(108.,26.))-2.5,vec3(1.,.702,.278),1.);put(c,length(p-vec2(100.,44.))-2.,vec3(1.,.702,.278),1.);}
 c*=1.-.667*smoothstep(52.,92.,length(p-vec2(64.)));
 gl_FragColor=vec4(c,1.);
}`;
  const rgb = h => { h = String(h || '#000').replace('#', ''); if (h.length === 3) h = h.replace(/./g, x => x + x); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255) };
  function init() {
    if (gl || dead || root.CodePortraitGL?.off) return !!gl;
    try {
      cv = document.createElement('canvas'); cv.width = cv.height = 128;
      gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true }) || cv.getContext('experimental-webgl');
      if (!gl) throw 0;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      for (const n of ['skin', 'hair', 'cloth', 'accent', 'bg', 'style', 'helga', 'fa', 'fb', 'fc', 'fd']) U[n] = gl.getUniformLocation(prog, n);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const l = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      gl.useProgram(prog); gl.viewport(0, 0, 128, 128); return true;
    } catch (e) { dead = true; gl = null; return false }
  }
  function render(s, id) {
    if (!s || root.CodePortraitGL?.off || !init()) return null;
    try {
      const has = k => (s.extra || []).includes(k) ? 1 : 0;
      gl.uniform3fv(U.skin, rgb(s.skin)); gl.uniform3fv(U.hair, rgb(s.hair)); gl.uniform3fv(U.cloth, rgb(s.cloth)); gl.uniform3fv(U.accent, rgb(s.accent)); gl.uniform3fv(U.bg, rgb(s.bg));
      gl.uniform1f(U.style, STYLE[s.style] ?? 0); gl.uniform1f(U.helga, id === 'helga' ? 1 : 0);
      gl.uniform4f(U.fa, has('mustache'), has('epaulet'), has('scar'), has('ember')); gl.uniform4f(U.fb, has('plume'), has('sunmark'), has('pointed'), has('shadowveil'));
      gl.uniform4f(U.fc, has('ghost'), has('beard'), has('crosscap'), has('coin')); gl.uniform4f(U.fd, has('mask'), 0, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return cv.toDataURL('image/png');
    } catch (e) { return null }
  }
  root.CodePortraitGL = { render, off: false, ok: () => !root.CodePortraitGL.off && init() };
})(typeof window !== 'undefined' ? window : globalThis);
