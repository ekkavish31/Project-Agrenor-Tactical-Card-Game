/* v98.1493 · AssetFXGL — the sprites of the 3D-asset effects (js/asset-fx.js) drawn with WebGL
   (rule of the creator, 3 Dec 2026: anything that is not a picture is drawn with WebGL only — TODO "WebGL-only").
   How (same as js/marker-gl.js · js/code-bld-gl.js): every sprite is rendered ONCE by a shader into an offscreen GL canvas and copied into one
   cached atlas bitmap; each frame js/asset-fx.js only drawImage()s pieces of that atlas — no GL work per frame, no GL canvas in the page.
   Sprites (64 px cells, 2× supersampled):
     puff0…puff3  smoke puffs (soft fbm cloud, 4 shapes)        flame0…flame15  a looping flame (16 frames)
     warm         fire glow        lamp  lamp / window glow     ember  hot spark      drop  water bead      star  water sparkle
     ring         a ripple ring (drawn squashed 2:1 on the ground)
   API: AssetFXGL.atlas() → { cv, cell, at(name) → [sx, sy] } | null (null = WebGL unavailable → effects are skipped, cloth stays still)
        AssetFXGL.off = true disables it. */
(function (root) {
  'use strict';
  const CELL = 64, SS = 2, COLS = 8;
  const NAMES = ['puff0', 'puff1', 'puff2', 'puff3', 'warm', 'lamp', 'ember', 'drop', 'star', 'ring'];
  for (let i = 0; i < 16; i++) NAMES.push('flame' + i);
  const KIND = { puff: 0, flame: 1, warm: 2, lamp: 3, ember: 4, drop: 5, star: 6, ring: 7 };
  let atlasOut = null, dead = false;
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform float kind;uniform float seed;uniform float ph;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+seed*17.)*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.02+vec2(3.1,1.7);a*=.5;}return s;}
void main(){
 vec2 q=vec2(v.x,-v.y);float r=length(q);vec4 o=vec4(0.);
 if(kind<.5){                                   /* smoke puff: lumpy soft cloud, lit from the upper left */
  float d=r+(fb(q*2.6+seed*3.)-.5)*.55;
  float a=smoothstep(.95,.25,d);
  float lit=.82+.22*clamp(-(q.x+q.y)*.6,-1.,1.)+.12*(fb(q*4.+seed)-.5);
  o=vec4(vec3(.86,.84,.81)*lit,a*.85);
 } else if(kind<1.5){                           /* flame: fbm tongues rising, white-yellow core → orange → red tips (loops in ph) */
  vec2 p=vec2(q.x*1.4,(1.-q.y)*.95-.14);
  float t=ph*6.2831853;
  float nn=fb(vec2(p.x*2.2,p.y*1.5-ph*4.)+vec2(sin(t)*.5,cos(t)*.5));
  float n2=fb(vec2(p.x*4.,p.y*3.-ph*8.)+vec2(cos(t)*.7,sin(t)*.7));
  float x=p.x+(nn-.5)*.55*p.y+(n2-.5)*.18*p.y;
  float w=.6*pow(max(0.,1.-p.y/(1.5+.45*nn)),.75)*(.75+.35*n2);
  float body=smoothstep(.0,.16,w-abs(x))*smoothstep(-.12,.1,p.y);
  float heat=clamp(body*(1.15-p.y*.6)+.15*(1.-abs(x)*3.)*(1.-p.y),0.,1.);
  vec3 c=mix(vec3(.85,.2,.05),vec3(1.,.55,.12),smoothstep(.1,.45,heat));c=mix(c,vec3(1.,.93,.65),smoothstep(.6,.95,heat));
  o=vec4(c,body);
 } else if(kind<2.5){ float a=exp(-r*r*5.)*.9; o=vec4(vec3(1.,.62,.24),a); }
 else if(kind<3.5){ float a=exp(-r*r*6.)*.85+exp(-r*r*40.)*.3; o=vec4(vec3(1.,.86,.55),min(a,1.)); }
 else if(kind<4.5){ float a=exp(-r*r*18.); o=vec4(mix(vec3(1.,.45,.1),vec3(1.,.9,.55),exp(-r*r*60.)),a); }
 else if(kind<5.5){ float a=smoothstep(.9,.2,r); vec3 c=mix(vec3(.75,.95,1.),vec3(1.),smoothstep(.6,.0,length(q-vec2(-.2,-.25)))); o=vec4(c,a*.95); }
 else if(kind<6.5){ float s=max(0.,1.-abs(q.x)*10.)*max(0.,1.-abs(q.y))+max(0.,1.-abs(q.y)*10.)*max(0.,1.-abs(q.x)); float a=clamp(s*1.2+exp(-r*r*30.),0.,1.); o=vec4(1.,1.,.97,a); }
 else { float a=exp(-pow((r-.78)/.07,2.))*.9+exp(-pow((r-.7)/.04,2.))*.25; o=vec4(vec3(.93,.99,1.),a); }
 gl_FragColor=vec4(o.rgb*o.a,o.a);
}`;
  function bake() {
    if (atlasOut || dead || root.AssetFXGL?.off) return atlasOut;
    try {
      if (typeof document === 'undefined') throw 0;
      const rows = Math.ceil(NAMES.length / COLS), cv = document.createElement('canvas');
      cv.width = CELL * SS; cv.height = CELL * SS;
      const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true });
      if (!gl) throw 0;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o };
      const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      const U = { kind: gl.getUniformLocation(prog, 'kind'), seed: gl.getUniformLocation(prog, 'seed'), ph: gl.getUniformLocation(prog, 'ph') };
      const out = document.createElement('canvas'); out.width = COLS * CELL; out.height = rows * CELL;
      const o2 = out.getContext('2d'), pos = {};
      gl.viewport(0, 0, cv.width, cv.height);
      NAMES.forEach((name, i) => {
        const base = name.replace(/\d+$/, ''), num = +(name.match(/\d+$/) || [0])[0];
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(U.kind, KIND[base]); gl.uniform1f(U.seed, base === 'puff' ? num * 1.37 + .2 : 3.1); gl.uniform1f(U.ph, base === 'flame' ? num / 16 : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        const x = (i % COLS) * CELL, y = Math.floor(i / COLS) * CELL;
        o2.drawImage(cv, x, y, CELL, CELL); pos[name] = [x, y];
      });
      try { gl.getExtension('WEBGL_lose_context')?.loseContext() } catch (e) { }
      atlasOut = { cv: out, cell: CELL, at: name => pos[name] };
      return atlasOut;
    } catch (e) { dead = true; return null }
  }
  root.AssetFXGL = { atlas: bake, off: false, NAMES };
})(typeof window !== 'undefined' ? window : globalThis);
