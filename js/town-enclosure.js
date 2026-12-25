/* v98.1389 · TownEnclosure — the wall / fence around each town, drawn ENTIRELY with WebGL (rule: nothing that is not a picture is drawn with canvas 2D).
   Replaces "forest all around" with a border that fits the settlement: high stone wall · low stone wall · timber palisade · log wall · wooden fence · picket fence · dry-stone fence · hedge.
   • The line follows VillageForest.ring() (the village outline); gates open where the exit roads / biome patches / painted ground cross it, with a gate pier on each side.
   • Two layers: 'back' (the far half + ground shadows, drawn before the sprites) and 'front' (the near half, drawn after them) — one GL canvas, blitted into the game's 2D canvas.
   • WHICH type a town gets is data (ENCLOSURE below). basis:'canon' = confirmed in docs/lore/CURRENT-ERA-CANON.md · basis:'proposal' = a visual proposal waiting for the creator (docs/USER-TODO.md).
   API: TownEnclosure.draw(g, t, 'back'|'front') · TownEnclosure.kind() · TownEnclosure.off = true disables (the forest comes back). */
(function (root) {
  'use strict';
  /* type: stone-high 1 · stone-low 2 · palisade 3 · log-wall 4 · fence 5 · picket 6 · stone-fence 7 · hedge 8 */
  const TYPES = { 'stone-high': { k: 1, h: 175, name: 'กำแพงเมืองสูง (หิน)' }, 'stone-low': { k: 2, h: 66, name: 'กำแพงเมืองเตี้ย (หิน)' }, palisade: { k: 3, h: 125, name: 'รั้วไม้แหลม' }, 'log-wall': { k: 4, h: 130, name: 'กำแพงซุง' }, fence: { k: 5, h: 54, name: 'รั้วไม้' }, picket: { k: 6, h: 58, name: 'รั้วไม้ซี่' }, 'stone-fence': { k: 7, h: 48, name: 'รั้วหิน' }, hedge: { k: 8, h: 74, name: 'แนวพุ่มไม้' } };
  const ENCLOSURE = {
    lakenhold: { type: 'stone-high', basis: 'canon', note: 'CURRENT-ERA-CANON: ชอราซา "นครหลวง … และกำแพงเมือง"' },
    northgate: { type: 'stone-high', basis: 'proposal', note: 'ด่านช่องเขามีกองทหารเฝ้า (canon) — ชนิดกำแพงเป็นข้อเสนอ' },
    haven: { type: 'stone-low', basis: 'proposal', note: 'เมืองท่าของสภาพ่อค้า' },
    thornwatch: { type: 'palisade', basis: 'proposal', note: 'ค่ายสมาคมที่ปากช่องเขา' },
    deepcairn: { type: 'log-wall', basis: 'proposal', note: 'หมู่บ้านเหมืองบนที่สูง' },
    willowshore: { type: 'picket', basis: 'proposal', note: 'หมู่บ้านประมง' },
    vinehollow: { type: 'stone-fence', basis: 'proposal', note: 'ไร่องุ่น ดินแดง' },
    brookmere: { type: 'hedge', basis: 'proposal', note: 'หมู่บ้านเกษตรริมลำธาร' },
    talmir: { type: 'stone-high', basis: 'proposal', note: 'ป้อมด่านหอคู่ริมน้ำ' },
    logham: { type: 'fence', basis: 'proposal', note: 'หมู่บ้านคนตัดไม้ในป่า' },
    raftham: { type: 'fence', basis: 'proposal', note: 'หมู่บ้านท่าแพริมแม่น้ำ' },
    fernvale: { type: 'none', basis: 'proposal', note: 'ผู้สร้างสั่ง 3 ธ.ค. 2026: เฟิร์นเวลมีป่าล้อมอยู่แล้ว ไม่ต้องมีรั้ว · ลดความหนาแน่นป่าลง' }
  };
  const BY_TIER = { hamlet: 'fence', village: 'fence', town: 'stone-low', capital: 'stone-high' };
  let gl, cv, prog, U = {}, bufs = {}, state = null, dead = false, key = '';
  const id = () => root.TownMaps?.on ? root.TownMaps.id : 'fernvale';
  function pick() { const e = ENCLOSURE[id()]; if (e) return e; const t = root.Settlements?.SETTLEMENTS?.[id()]?.tier; return { type: BY_TIER[t] || 'fence', basis: 'proposal', note: 'ค่าเริ่มต้นตามขนาดเมือง' } }
  const VS = 'attribute vec2 a;attribute vec2 uv;attribute vec4 k;uniform vec4 c1;uniform vec4 c2;uniform vec2 sz;varying vec2 vu;varying vec4 vk;void main(){vec2 s=vec2(c1.x*a.x+c1.z*a.y+c2.x,c1.y*a.x+c1.w*a.y+c2.y);gl_Position=vec4(s.x/sz.x*2.-1.,1.-s.y/sz.y*2.,0.,1.);vu=uv;vk=k;}';
  const FS = `precision highp float;varying vec2 vu;varying vec4 vk;
float h1(float x){return fract(sin(x*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
vec4 blocks(float u,float y,float bh,float bw,vec3 base,float sd){
 float r=floor(y/bh);float off=mod(r,2.)*.5*bw+h1(r+sd)*bw;float cc=floor((u+off)/bw);float fu=fract((u+off)/bw),fv=fract(y/bh);
 float rnd=h2(vec2(cc,r)+sd);float m=smoothstep(0.,.07,fu)*smoothstep(1.,.93,fu)*smoothstep(0.,.12,fv)*smoothstep(1.,.88,fv);
 vec3 col=base*(.78+.38*rnd)*(.9+.2*n2(vec2(u,y)*.35));col+=vec3(.12)*smoothstep(.75,1.,1.-fv)*m;col-=vec3(.1)*smoothstep(.3,0.,fv)*m;
 col=mix(vec3(.2,.19,.18),col,m);return vec4(col,1.);}
vec4 face(float ty,float u,float y,float H,float sd){
 float lead=.0;
 if(ty<1.5){ /* stone high: wall body, string course, crenellation, arrow slits */
  float body=H-30.;vec3 st=vec3(.64,.61,.56);
  if(y>body){float cell=mod(u,56.);if(cell>34.||y>H)return vec4(0.);
   vec4 c=blocks(u,y,15.,28.,st*1.06,sd);return c;}
  vec4 c=blocks(u,y,19.,38.,st,sd);
  float sl=mod(u+sd*37.,150.);if(sl>69.&&sl<78.&&y>H*.5&&y<H*.5+34.)c.rgb*=.08;
  if(y>body-7.&&y<body)c.rgb=mix(c.rgb,vec3(.78,.75,.7),.7);
  return c;}
 if(ty<2.5){ /* stone low */
  if(y>H)return vec4(0.);float top=H-9.;vec4 c=blocks(u,y,15.,30.,vec3(.62,.59,.54),sd);if(y>top)c.rgb=mix(c.rgb,vec3(.8,.77,.72),.65);return c;}
 if(ty<3.5){ /* palisade */
  float lw=24.;float i=floor(u/lw);float fu=fract(u/lw);float hi=H*(.9+.1*h1(i+sd));float top=hi-26.*abs(fu-.5)*2.;if(y>top)return vec4(0.);
  vec3 b=vec3(.52,.36,.22)*(.8+.35*h1(i*3.1+sd));float cyl=.55+.6*sin(fu*3.14159);b*=cyl*(.88+.2*n2(vec2(u*.6,y*.07)));
  b*=1.-.5*smoothstep(.07,0.,fu)-.5*smoothstep(.93,1.,fu);if(abs(y-H*.4)<6.)b*=.55;if(y>top-3.)b*=1.25;return vec4(b,1.);}
 if(ty<4.5){ /* log wall: horizontal logs */
  float d=22.;float r=floor(y/d);float fv=fract(y/d);if(y>H)return vec4(0.);
  vec3 b=vec3(.5,.34,.2)*(.82+.3*h1(r+sd));float cyl=.5+.62*sin(fv*3.14159);b*=cyl*(.88+.22*n2(vec2(u*.05+r*3.,y*.5)));
  float notch=step(.97,h2(vec2(floor(u/70.),r)+sd));b*=1.-.4*notch;b*=1.-.55*smoothstep(.08,0.,fv);return vec4(b,1.);}
 if(ty<5.5){ /* fence: posts + 2 rails */
  float px=mod(u,76.);vec3 wood=vec3(.56,.4,.26);float post=step(px,10.);float topP=H+(1.-abs(px-5.)/5.)*5.;
  if(post>.5&&y<topP)return vec4(wood*(.8+.3*n2(vec2(u*.2,y*.1))),1.);
  float rail=step(abs(y-H*.32),4.)+step(abs(y-H*.74),4.);if(rail>.5)return vec4(wood*1.08*(.85+.25*n2(vec2(u*.08,y*.4))),1.);return vec4(0.);}
 if(ty<6.5){ /* picket */
  float w=13.;float i=floor(u/w);float fu=fract(u/w);float hh=H*(.93+.07*h1(i+sd));float top=hh-10.*abs(fu-.5)*2.;
  if(fu>.78||y>top)return vec4(0.);vec3 b=vec3(.88,.84,.74)*(.88+.15*h1(i+sd));b*=.85+.2*n2(vec2(u*.4,y*.1));
  if(abs(y-H*.25)<3.5||abs(y-H*.7)<3.5)b*=.8;return vec4(b,1.);}
 if(ty<7.5){ /* dry stone fence */
  float top=H-3.*n2(vec2(u*.12,sd));if(y>top)return vec4(0.);vec4 c=blocks(u,y,13.,22.,vec3(.58,.54,.47),sd);c.rgb*=.92+.15*n2(vec2(u*.2,y*.2));return c;}
 /* hedge */
 float top=H*(.84+.16*n2(vec2(u*.07,sd)))+3.*n2(vec2(u*.4,sd+2.));if(y>top)return vec4(0.);
 float lf=n2(vec2(u,y)*.22)*.6+n2(vec2(u,y)*.55)*.4;vec3 g=mix(vec3(.12,.27,.1),vec3(.36,.56,.2),lf);g*=.6+.5*smoothstep(0.,H,y);return vec4(g,1.);
}
void main(){
 float ty=vk.x;float H=vk.y;float sd=vk.z;float lt=vk.w;
 if(ty>29.5){float a=.34*(1.-vu.y);gl_FragColor=vec4(0.,0.,0.,a);return;}
 if(ty>19.5){float t=ty-20.;vec3 c=vec3(.74,.7,.64);if(t>2.5&&t<3.5)c=vec3(.46,.33,.2);if(t>3.5&&t<4.5)c=vec3(.5,.36,.22);if(t>4.5&&t<7.5)c=vec3(.66,.52,.36);if(t>7.5)c=vec3(.25,.45,.17);
  c*=lt*(.92+.16*n2(vu*.3));gl_FragColor=vec4(c,1.);return;}
 vec4 c=face(ty,vu.x,vu.y,H,sd);if(c.a<.5){gl_FragColor=vec4(0.);return;}
 c.rgb*=lt*(.8+.2*smoothstep(0.,22.,vu.y));c.rgb*=1.+.08*smoothstep(H*.6,H,vu.y);gl_FragColor=vec4(c.rgb,1.);
}`;
  function init() {
    try {
      cv = document.createElement('canvas'); gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, depth: false, stencil: false }); if (!gl) throw 0;
      const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
      for (const n of ['c1', 'c2', 'sz']) U[n] = gl.getUniformLocation(prog, n);
      for (const n of ['a', 'uv', 'k']) U[n] = gl.getAttribLocation(prog, n);
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; root.VillageForest?.style({ back: 0, thin: 0 }) }); return true;
    } catch (e) { console.warn('TownEnclosure off', e); dead = true; return false }
  }
  /* mesh: one quad = 6 vertices × (x, y, u, v, ty, H, seed, light) */
  function build() {
    const E = pick(); if (E.type === 'none') return { back: new Float32Array(0), front: new Float32Array(0), type: 'none' }; const T = TYPES[E.type] || TYPES.fence, R = root.VillageForest?.ring(46); if (!R) return null;
    const P = R.pts, n = P.length, quads = { back: [], front: [] }, shadow = [], H = T.h, mid = R.mid;
    const quad = (arr, A, B, hA, hB, uA, uB, ty, lt, sd) => { const v = (p, h, u, vv) => [p.x, p.y - h, u, vv, ty, H, sd, lt]; const a = v(A, 0, uA, 0), b = v(B, 0, uB, 0), c = v(B, hB, uB, hB), d = v(A, hA, uA, hA); arr.push(a, b, c, a, c, d) };
    let u = 0; const piers = [], corners = [];
    for (let i = 0; i < n; i++) {
      const A = P[i], B = P[(i + 1) % n]; const dx = B.x - A.x, dy = (B.y - A.y) * 2, L = Math.hypot(dx, dy) || 1;
      if (A.gap || B.gap) { if (A.gap !== B.gap) piers.push(A.gap ? B : A); u = 0; continue }
      if (A.corner && P[(i + n - 1) % n].gap === false) corners.push(A)
      const side = ((A.y + B.y) / 2 < mid.y) ? 'back' : 'front', lt = .88 + .2 * (dx / L), sd = Math.floor(i / 20);
      const tx = dx / L, ty2 = dy / L; let nx = -ty2, ny = tx; if (ny > 0) { nx = -nx; ny = -ny }
      const th = T.k <= 2 ? 15 : T.k <= 4 ? 11 : 5;
      quad(quads[side], A, B, H + 14, H + 14, u, u + L, T.k, lt, sd);
      const TA = { x: A.x, y: A.y - H }, TB = { x: B.x, y: B.y - H };
      if (T.k <= 2 || T.k === 4 || T.k === 7 || T.k === 8) { const o = { x: nx * th, y: ny * th / 2 }; const a = [TA.x, TA.y, 0, 0, 20 + T.k, H, sd, lt + .1], b = [TB.x, TB.y, 0, 0, 20 + T.k, H, sd, lt + .1], c = [TB.x + o.x, TB.y + o.y, 0, 0, 20 + T.k, H, sd, lt + .1], d = [TA.x + o.x, TA.y + o.y, 0, 0, 20 + T.k, H, sd, lt + .1]; if (T.k !== 1) quads[side].push(a, b, c, a, c, d) }
      /* ground shadow: a soft strip to the south-east of the base */
      const so = { x: 30, y: 16 }, s = (p, o, v) => [p.x + o.x, p.y + o.y, 0, v, 30, H, 0, 1]; shadow.push(s(A, { x: 0, y: 0 }, 0), s(B, { x: 0, y: 0 }, 0), s(B, so, 1), s(A, { x: 0, y: 0 }, 0), s(B, so, 1), s(A, so, 1));
      u += L;
    }
    /* gate piers: a taller post (stone tower or big timber) on each side of every opening */
    for (const p of piers) { const side = p.y < mid.y ? 'back' : 'front', k = T.k, w = k <= 2 || k >= 7 ? 38 : 26, ph = k === 1 ? H + 48 : k === 2 ? H + 40 : k === 3 || k === 4 ? H + 40 : H + 28, A = { x: p.x - w / 2, y: p.y }, B = { x: p.x + w / 2, y: p.y };
      const ty = k === 3 || k === 4 || k === 5 || k === 6 ? 3 : 1, sd = 9; const sv = ty, arrH = ph; const v = (q, h, u, vv) => [q.x, q.y - h, u, vv, sv, ph, sd, .95];
      const a = v(A, 0, 0, 0), b = v(B, 0, w, 0), c = v(B, arrH, w, arrH), d = v(A, arrH, 0, arrH); quads[side].push(a, b, c, a, c, d);
      const ca = [A.x, A.y - ph, 0, 0, 20 + sv, ph, sd, 1.05], cb = [B.x, B.y - ph, 0, 0, 20 + sv, ph, sd, 1.05], cc = [B.x + 6, B.y - ph - 7, 0, 0, 20 + sv, ph, sd, 1.05], cd = [A.x + 6, A.y - ph - 7, 0, 0, 20 + sv, ph, sd, 1.05]; quads[side].push(ca, cb, cc, ca, cc, cd);
      shadow.push([A.x, A.y, 0, 0, 30, H, 0, 1], [B.x, B.y, 0, 0, 30, H, 0, 1], [B.x + 34, B.y + 18, 0, 1, 30, H, 0, 1], [A.x, A.y, 0, 0, 30, H, 0, 1], [B.x + 34, B.y + 18, 0, 1, 30, H, 0, 1], [A.x + 34, A.y + 18, 0, 1, 30, H, 0, 1]) }
    /* corner towers (stone) / corner posts (timber) where two straight runs meet */
    if (T.k <= 4) for (const p of corners) { const side = p.y < mid.y ? 'back' : 'front', st = T.k <= 2, w = st ? 62 : 34, ph = st ? H + (T.k === 1 ? 70 : 34) : H + 34, ty = st ? 1 : 3, sd = 5, A = { x: p.x - w / 2, y: p.y }, B = { x: p.x + w / 2, y: p.y };
      const v = (q, h, u, vv) => [q.x, q.y - h, u, vv, ty, ph, sd, .96]; quads[side].push(v(A, 0, 0, 0), v(B, 0, w, 0), v(B, ph, w, ph), v(A, 0, 0, 0), v(B, ph, w, ph), v(A, ph, 0, ph));
      const c = [[A.x, A.y - ph], [B.x, B.y - ph], [B.x + 8, B.y - ph - 9], [A.x + 8, A.y - ph - 9]].map(q => [q[0], q[1], 0, 0, 20 + ty, ph, sd, 1.08]); quads[side].push(c[0], c[1], c[2], c[0], c[2], c[3]);
      shadow.push([A.x, A.y, 0, 0, 30, H, 0, 1], [B.x, B.y, 0, 0, 30, H, 0, 1], [B.x + 36, B.y + 19, 0, 1, 30, H, 0, 1], [A.x, A.y, 0, 0, 30, H, 0, 1], [B.x + 36, B.y + 19, 0, 1, 30, H, 0, 1], [A.x + 36, A.y + 19, 0, 1, 30, H, 0, 1]) }
    /* painter order: far → near */
    for (const s of ['back', 'front']) { const q = quads[s], tri = []; for (let i = 0; i < q.length; i += 6) tri.push(q.slice(i, i + 6)); tri.sort((a, b) => Math.max(...a.map(v => v[1] + 0)) - Math.max(...b.map(v => v[1] + 0))); quads[s] = tri.flat() }
    const pack = arr => new Float32Array(arr.flat());
    return { back: pack([...shadow, ...quads.back]), front: pack(quads.front), type: E.type };
  }
  function ensure() { const k = id() + '|' + (root.VillageForest ? 1 : 0); if (state && key === k) return state; key = k; state = build(); return state }
  function drawMesh(data, g, t) {
    if (!data || !data.length) return false; const T = g.getTransform(), W = g.canvas.width, H = g.canvas.height;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H }
    gl.viewport(0, 0, W, H); gl.useProgram(prog); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(U.c1, T.a, T.b, T.c, T.d); gl.uniform2f(U.c2, T.e, T.f); gl.uniform2f(U.sz, W, H);
    const b = bufs.b || (bufs.b = gl.createBuffer()); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    const S = 8 * 4; gl.enableVertexAttribArray(U.a); gl.vertexAttribPointer(U.a, 2, gl.FLOAT, false, S, 0); gl.enableVertexAttribArray(U.uv); gl.vertexAttribPointer(U.uv, 2, gl.FLOAT, false, S, 8); gl.enableVertexAttribArray(U.k); gl.vertexAttribPointer(U.k, 4, gl.FLOAT, false, S, 16);
    gl.drawArrays(gl.TRIANGLES, 0, data.length / 8);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0); g.restore(); return true;
  }
  function draw(g, t, layer) {
    if (root.TownEnclosure.off || dead) return false;
    if (!gl && !init()) return false;
    const S = ensure(); if (!S) return false;
    return drawMesh(layer === 'front' ? S.front : S.back, g, t);
  }
  function apply() {   /* the forest outside a walled town is thinner and starts further out (a wall + trees right behind it would clash) */
    const E = pick(), T = TYPES[E.type]; if (!root.VillageForest?.style) return; if (!T) { root.VillageForest.style({ wall: false, back: 0, thin: .4 }); return } const k = T.k; root.VillageForest.style({ wall: true, back: k <= 2 ? 190 : k <= 4 ? 130 : 90, thin: k <= 2 ? .55 : k <= 4 ? .4 : .3 });
  }
  root.TownEnclosure = { draw, off: false, kind: () => pick(), types: TYPES, table: ENCLOSURE, apply, reset: () => { state = null; key = '' } };
  apply();
})(window);
