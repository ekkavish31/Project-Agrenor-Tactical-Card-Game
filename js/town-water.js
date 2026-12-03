/* v98.1380 · TownWater — animated WebGL water for the painted no-walk ground (TownPaint water / pond brushes).
   One offscreen GL canvas (half resolution) is drawn each frame from the water mask and blitted into the village canvas between the ground and the sprites.
   Look: depth colour (shallow turquoise → deep blue) from the mask's own distance to the shore · two scrolling flow layers · caustic net · sun glints · soft foam at the shore.
   API: TownWater.draw(g, t) — g = the village 2D context with the camera transform already applied · TownWater.off = true disables. */
(function (root) {
  'use strict';
  let gl, cv, prog, tex, U = {}, ver = -1, dead = false, WW = 4480, HH = 2520;
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;
uniform sampler2D mk;uniform vec2 res;uniform vec4 ab;uniform vec2 cd;uniform vec2 wd;uniform float t;uniform float tw;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(7.3,2.9);a*=.5;}return s;}
float M(vec2 w){return texture2D(mk,w/wd).a;}
void main(){
 vec2 s=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)*tw;
 vec2 w=vec2(ab.x*s.x+ab.y*s.y+cd.x,ab.z*s.x+ab.w*s.y+cd.y);
 float m=M(w);if(m<.02){gl_FragColor=vec4(0.);return;}
 float r=34.;float e=(M(w+vec2(r,0.))+M(w-vec2(r,0.))+M(w+vec2(0.,r))+M(w-vec2(0.,r))+M(w+vec2(r,r))+M(w-vec2(r,r))+M(w+vec2(r,-r))+M(w-vec2(r,-r)))/8.;
 float r2=70.;float e2=(M(w+vec2(r2,0.))+M(w-vec2(r2,0.))+M(w+vec2(0.,r2))+M(w-vec2(0.,r2)))/4.;
 float depth=clamp(e*.5+e2*.5,0.,1.);
 vec2 q=vec2(w.x,w.y*2.)*.0042;
 vec2 d1=vec2(fb(q*1.3+vec2(t*.05,t*.03)),fb(q*1.3+vec2(5.2-t*.04,1.7+t*.045)))-.5;
 float f=fb(q*2.1+d1*1.6+vec2(t*.07,-t*.05));
 float c=fb(q*3.4+d1*2.4-vec2(t*.09,t*.06));
 float caus=pow(1.-abs(c*2.-1.),6.)*.55+pow(1.-abs(f*2.-1.),9.)*.35;
 vec3 shal=vec3(.36,.72,.72),mid=vec3(.15,.48,.62),deep=vec3(.06,.22,.42);
 vec3 col=mix(shal,mid,smoothstep(.25,.65,depth));col=mix(col,deep,smoothstep(.6,1.,depth)*.85);
 col*=.88+.24*f;
 col+=caus*mix(.32,.12,depth)*vec3(.8,1.,.95);
 vec2 nr=normalize(vec2(fb(q*2.2+d1*2.+vec2(t*.1,0.))-.5,fb(q*2.2-d1*2.+vec2(0.,t*.08))-.5)+1e-4);
 float sp=pow(max(0.,dot(nr,normalize(vec2(-.6,.8)))),40.)*smoothstep(.3,.6,f)*.8;
 col+=sp*.55*vec3(1.,.98,.9);
 float sky=smoothstep(0.,1.,(w.y/HHP));col=mix(col,col*vec3(.95,1.03,1.08),.35);
 float foam=smoothstep(.55,.12,depth)*(.5+.5*fb(q*2.6+vec2(t*.12,-t*.07)));foam=smoothstep(.42,.72,foam)*.8;
 float lap=.5+.5*sin(t*.9+fb(q*3.)*9.);foam*=.7+.3*lap;
 col=mix(col,vec3(.94,.98,.97),foam);
 float a=smoothstep(.36,.62,(m+e*2.)/3.);if(a<.01){gl_FragColor=vec4(0.);return;}
 gl_FragColor=vec4(col*a,a);
}`.replace('HHP', '2520.');
  function init() {
    try {
      cv = document.createElement('canvas'); gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!gl) throw 0;
      const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const l = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      for (const k of ['mk', 'res', 'ab', 'cd', 'wd', 't', 'tw']) U[k] = gl.getUniformLocation(prog, k);
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v);
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true }); return true;
    } catch (e) { console.warn('TownWater off', e); dead = true; return false }
  }
  function draw(g, t) {
    if (root.TownWater.off || dead) return false; const P = root.TownPaint; if (!P?.blockMask || !P.save?.()) return false;
    if (!gl && !init()) return false;
    const m = P.blockMask(); if (!m) return false;
    if (ver !== P.version) { ver = P.version; gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m); U.any = null }
    const T = g.getTransform(), W = g.canvas.width, H = g.canvas.height, k = .5, cw = Math.max(2, Math.round(W * k)), ch = Math.max(2, Math.round(H * k));
    const det = T.a * T.d - T.b * T.c; if (!det) return false;
    const ia = T.d / det, ic = -T.c / det, ib = -T.b / det, id = T.a / det, ie = -(ia * T.e + ic * T.f), iff = -(ib * T.e + id * T.f);   /* screen px → world px */
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch }
    gl.viewport(0, 0, cw, ch); gl.useProgram(prog); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U.mk, 0);
    gl.uniform2f(U.res, cw, ch); gl.uniform1f(U.tw, 1 / k); gl.uniform4f(U.ab, ia, ic, ib, id); gl.uniform2f(U.cd, ie, iff); gl.uniform2f(U.wd, P.worldW || WW, P.worldH || HH); gl.uniform1f(U.t, (t || 0) / 1000);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(cv, 0, 0, W, H); g.restore(); return true;
  }
  root.TownWater = { draw, off: false };
})(window);
