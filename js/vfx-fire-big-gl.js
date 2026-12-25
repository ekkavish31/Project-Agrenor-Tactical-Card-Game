/* v98.1560 · THE GREAT FIRE — what fire levels 3–5 add round Fireball I (js/vfx-gl.js LEVELS draws the ball and its blast, larger each time):
   OPENING (while the spell is in the caster's hand): the scene darkens, fire is drawn over the ground from all sides into the caster's feet →
   THE BLAST: a wall of flame runs out over the ground · 4–5: a whirl of fire stands up round the target · 5: the ground breaks into glowing cracks and pillars of fire break out of it, one after another →
   THE END (4–5, `end` seconds after the contact): the whirl draws tight, bursts, a second wave runs out, embers rain down and smoke is left.
   Same manner as js/vfx-evolve-gl.js (its HEAD: noise, palette, the body's outline from the mask).
   FireBigGL.draw(g, {r, cast, hit, caster, target, s, mask, low, big}) — r in real seconds · caster, target = ground points (world) · s = world per stage unit · big = {end, dim, open, whirl, crack} of the level */
(function (root) {
  'use strict';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) };
  const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) };
  const FRAG = `
uniform float u_g;uniform float u_end;uniform float u_open;uniform float u_whirl;uniform float u_crack;
const float TILT=.40;
float ring(float r,float R,float w){float d=(r-R)/w;return exp(-d*d);}
// how much fuel burns at this point of the ground (e = the ground plane seen from above, a = seconds since the contact)
float fuel(vec2 e,float a,float t){
 float r=length(e);
 if(u_g>0.){                                       // opening: arms of fire run inwards along a spiral
  float ang=atan(e.y,e.x)+r*.0085+t*2.2;
  float n=n3(vec3(cos(ang)*2.3,sin(ang)*2.3,r*.011+t*3.4));
  float reach=mix(400.,130.,u_g);
  return 1.2*u_open*smoothstep(.36,.60,n)*smoothstep(46.,92.,r)*(1.-smoothstep(reach*.72,reach,r))*smoothstep(0.,.14,u_g)*(1.-smoothstep(.93,1.,u_g));
 }
 float b=a-u_end,n=n3(vec3(e*.021,3.));
 float f=ring(r,430.*(1.-exp(-a*4.0)),44.+80.*a)*exp(-a*1.25)*1.35;
 if(b>0.&&u_whirl>.5)f=max(f,ring(r,470.*(1.-exp(-b*4.0)),46.+90.*b)*exp(-b*1.6)*1.35);
 float left=(1.-smoothstep(170.,370.,r+120.*(n-.5)))*smoothstep(.36,.56,n);
 return max(f,left*.86*smoothstep(.05,.3,a)*(1.-smoothstep(u_end+.25,u_end+1.35,a+.5*n)));
}
void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size,q=px-u_feet;
 float a=u_t,t=u_t+10.,me=body(px),hidden=1.-me;
 vec3 bg0=texture2D(u_bg,v_uv).rgb,bg=bg0,sum=vec3(0.);
 // light on the ground, then what burned it
 vec2 e0=q/vec2(1.,TILT);float r0=length(e0),b=a-u_end;
 float two=u_whirl*step(0.,b);
 float glow=u_g>0.?u_g*.34:exp(-a*2.2)*.9+.30*(1.-smoothstep(u_end,u_end+1.1,a))+two*exp(-b*4.)*.8;
 bg*=1.+vec3(1.15,.44,.10)*glow*exp(-r0*r0/70000.);
 if(u_g<=0.)bg*=1.-.42*(1.-smoothstep(90.,300.,r0+120.*(n3(vec3(e0*.024,7.))-.5)))*smoothstep(.02,.3,a)*(1.-smoothstep(u_end+.9,u_end+1.75,a));
 // level 5: the ground is broken, fire shines out of the cracks and cools
 if(u_crack>.5&&u_g<=0.&&r0<430.){
  vec2 w=e0*.0115+.8*vec2(n3(vec3(e0*.013,1.)),n3(vec3(e0*.013,5.)));
  float c=min(abs(n3(vec3(w*1.6,11.))-.5),abs(n3(vec3(w*2.9,17.))-.5)*1.5),reach=430.*(1.-exp(-a*5.));
  float open=(1.-smoothstep(reach*.65,reach,r0+60.*(n3(vec3(e0*.03,4.))-.5)))*(1.-smoothstep(u_end+.9,u_end+2.,a))*(q.y<-6.?hidden:1.);
  float wide=.050*(1.-.6*r0/430.);bg*=1.-.72*open*(1.-smoothstep(wide,wide*2.6,c));
  float hot=(1.-smoothstep(0.,wide,c))*open*(.70+.30*sin(a*9.+r0*.03));
  sum+=mix(u_mid.rgb,u_hot.rgb,sat(1.1-a*.55-r0/600.))*hot*1.15+u_mid.rgb*.16*open*exp(-c*17.);
 }
 // … and pillars of fire break out of it, one after another
 if(u_crack>.5&&u_g<=0.&&a>.2&&a<u_end+.9)for(int k=0;k<8;k++){
  float j=float(k),l=a-.28-.135*j,life=.62+.2*hash(j+3.);if(l<=0.||l>=life)continue;
  float an=j*2.39996+.7,R=165.+175.*hash(j+12.);vec2 at=vec2(cos(an),sin(an)*TILT)*R,d=q-at;
  float up=-d.y,H=(190.+170.*hash(j+22.))*(1.-exp(-l*11.)),u=up/H,wd=(40.+22.*hash(j+31.))*(1.+.45*exp(-max(up,0.)/40.)-.12*u)*(1.+.7*l);
  if(abs(d.x)>wd*2.2||up<-60.||u>1.3)continue;
  float n=fbm(vec3(d.x*.032+j*7.,up*.0125-l*6.5,j)),fade=1.-smoothstep(.45,1.,l/life);
  float x=(d.x-(n3(vec3(up*.013-l*3.,j,2.))-.5)*34.*u)/wd;
  float m=n+.34-.50*x*x-.50*max(u,0.)*u-.55*(1.-fade)+.22*(n3(vec3(d.x*.075+j*3.,up*.03-l*9.,l*3.))-.5);
  float sh=smoothstep(.18,.50,m)*smoothstep(-26.,14.,up+34.*sqrt(max(0.,1.-x*x*.8))-16.+30.*(n-.5))*(at.y<-6.?hidden:1.);
  bg*=1.-.5*sh;sum*=1.-.4*sh;sum+=pal(sat(m*1.15-.05))*sh*(.45+.85*sat(m));
 }
 // flames that stand up from the burning ground
 if(q.y>-330.&&q.y<235.&&abs(q.x)<560.){
  float val=0.,j=n3(vec3(px*.9,t*9.))*.1;
  float n=fbm(vec3(px.x*.030,px.y*.017+t*3.1,t*.7)),sway=(n3(vec3(px.x*.012,px.y*.012+t*1.7,2.))-.5)*52.;
  for(int k=0;k<10;k++){
   float h=float(k)*.1+j;vec2 p=q+vec2(sway*h,h*(u_g>0.?58.:128.));
   val=max(val,fuel(p/vec2(1.,TILT),a,t)*(1.-h*.92)*(p.y<-5.?hidden:1.));
  }
  float m=val*1.30-(1.-n)*.98;
  if(u_g>0.){float f=fbm(vec3(px.x*.045,px.y*.075+t*4.2,t*1.3));n=smoothstep(.32,.70,mix(n,f,.55));m=val*.88-(1.-n)*.74;}   // v98.1656 · what streams in is torn and has depth: it was one flat band
  float shape=smoothstep(-.03,.40,m);
  sum+=pal(sat(m*1.15+.10))*shape*(.35+.9*sat(m*1.6));bg*=1.-.55*shape;
 }
 // the whirl of fire round the target
 float live=smoothstep(.02,.14,a)*(1.-smoothstep(u_end+.10,u_end+.52,a)),up=-q.y;
 if(u_whirl>.5&&u_g<=0.&&live>.001&&up>-120.&&up<680.){
  float top=560.*(1.-exp(-a*6.5)),u=up/top;
  float tight=smoothstep(u_end-.34,u_end-.02,a),burst=b>0.?1.-exp(-b*7.):0.;
  float W=(92.+78.*u+70.*exp(-max(up,0.)/52.))*(1.-.36*tight)*(1.+1.9*burst)*(.74+.52*n3(vec3(up*.011-t*2.6,t*.8,q.x>0.?3.:8.)));   // the outline swells and draws in as it climbs, never a straight pipe
  float cx=sin(up*.0085-t*3.6)*26.*u*(1.-tight*.7),x=(q.x-cx)/W;
  if(abs(x)<1.5&&u<1.25){
   float th=asin(clamp(x,-1.,1.));
   for(int k=0;k<2;k++){                           // 0 = the far side of the whirl (behind the body), 1 = the near side
    float near=float(k),ang=(near>.5?th:3.14159-th)+up*.0062-t*6.5;
    vec3 p=vec3(cos(ang)*1.7,up*.0112-t*3.0,sin(ang)*1.7);p+=.55*(vec3(n3(p*1.7),n3(p*1.7+9.),n3(p*1.7+21.))-.5);
    float n=fbm(p+vec3(near*5.)),fine=n3(p*4.3);
    float edge=1.-smoothstep(.62,1.12,abs(x)+(n-.5)*1.25);
    float cut=.33+.15*sat(u)+.16*smoothstep(.75,1.15,u)+.22*burst;
    float d=smoothstep(cut,cut+.24,n+.10*fine)*edge*smoothstep(-58.,-8.,up+46.*sqrt(max(0.,1.-x*x))*(near>.5?1.:0.))*live*(1.-smoothstep(.62,1.12,u+(n-.5)*.9));
    d*=near>.5?mix(1.,.50,me):hidden*.42;
    float heat=sat((n-cut)*2.1+.22+.25*(1.-u)+.22*tight-.18*burst);
    bg*=1.-.50*d;sum*=1.-.35*d*near;sum+=pal(heat)*d*(.50+.75*heat);
   }
  }
 }
 // the finishing burst: a hot heart that opens and is gone
 if(u_whirl>.5&&b>-.10&&b<.5){vec2 h=(q+vec2(0.,150.))/vec2(150.,190.);float n=fbm(vec3(h*2.6,t*2.));
  float k=b<0.?smoothstep(-.10,0.,b)*.55:exp(-b*9.);
  sum+=mix(u_mid.rgb,u_hot.rgb,.6)*k*(1.-smoothstep(.25,1.15,length(h)/(1.+max(b,0.)*3.)+(n-.5)*.8))*mix(1.,.55,me);}
 vec3 color=bg+sum;
 // smoke that is left over the ground
 float sm=smoothstep(u_end+.12,u_end+.5,a)*(1.-smoothstep(u_end+.8,u_end+1.8,a));
 if(sm>.001&&u_g<=0.){float n=fbm(vec3(q.x*.010,q.y*.012+t*.85,t*.25));vec2 h=(q+vec2(0.,120.+90.*b))/vec2(230.,170.+60.*b);
  float d=smoothstep(.46,.78,n)*(1.-smoothstep(.45,1.1,length(h)))*sm*.50;color=mix(color,vec3(.17,.15,.15)+vec3(.30,.10,.02)*exp(-b*2.6),d);}
 color=finish(color,bg0);if(u_black>.5)color=blackFire(color,bg0,px,t);
 gl_FragColor=vec4(color,1.);
}
`;
  const PAL = { u_deep: [.62, .035, .004, 1], u_mid: [3.0, .46, .03, 1], u_hot: [5.4, 2.7, .52, 1], u_rock: [0, 0, 0, 1] };
  let P = null;
  const program = () => P || (root.EvolveGL?.HEAD && root.VfxGL ? P = root.VfxGL.make({ frag: root.EvolveGL.HEAD + 'uniform float u_black;\n' + root.FireballGL.BLACK + FRAG }) : null);
  /* the light of the scene is drawn away while the spell gathers and while the whirl stands */
  function dim(g, k) { if (k <= .005) return; if (root.FieldImpact) root.FieldImpact.dim = k; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = k; g.fillStyle = '#0b0610'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore() }
  /* embers thrown up by the finishing burst, falling slowly over the whole area */
  function embers(g, b, T, s, n, black) {
    if (b <= 0) return;
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(T.x, T.y); g.scale(s, s); g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const age = b - hash(i + 3) * .16, life = .7 + hash(i + 9) * 1.1; if (age <= 0 || age >= life) continue;
      const slow = (1 - Math.exp(-age * 2.8)) / 2.8, vx = (hash(i + 21) - .5) * 1150, vy = -(260 + hash(i + 31) * 760), y0 = -60 - hash(i + 41) * 260;
      const at = d => { const k = (1 - Math.exp(-(age - d) * 2.8)) / 2.8; return [vx * k + Math.sin(i + (age - d) * 5) * 9, y0 + vy * k + 150 * (age - d) * (age - d)] };
      const [x, y] = at(0), [x1, y1] = at(.03), fade = (1 - age / life) ** 1.2 * (.65 + .35 * Math.sin(age * 23 + i));
      if (slow <= 0 || y > (hash(i + 51) - .5) * 200 + 40) continue;
      g.globalAlpha = clamp(fade); g.strokeStyle = black ? i % 3 ? '#8a45ff' : '#ff3b2e' : i % 3 ? '#ff8a35' : '#ffc777'; g.lineWidth = 1.6 + hash(i + 61) * 2.4; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x, y); g.stroke();
    }
    g.restore();
  }
  /* the light of the falling rock grows on the ground under it */
  function warn(g, T, s, k, black) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(T.x, T.y); g.scale(s, s * .4); const R = 120 + 240 * k, q = g.createRadialGradient(0, 0, 0, 0, 0, R);
    q.addColorStop(0, `rgba(${black ? '150,70,255' : '255,150,50'},${.75 * k * k})`); q.addColorStop(.5, `rgba(${black ? '190,20,40' : '255,80,16'},${.35 * k * k})`); q.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, 6.2832); g.fill(); g.restore();
  }
  function draw(g, o) {
    const p = program(); if (!p?.ready()) return false;
    const { r, cast, hit, s, caster: C, target: T, big: B } = o, END = B.end, a = r - hit, gather = r < cast;
    dim(g, B.dim * ease(.04, cast * .7, r) * (1 - ease(hit + END, hit + END + .5, r)));
    if (!gather && a < 0) { if (B.crack) warn(g, T, s, (r - cast) / (hit - cast), o.black); return true }
    const F = gather ? C : T, w = gather ? 520 : 640;
    p.draw(g, { t: gather ? r : a, s, caster: F, target: F, feet: F, pad: { l: w, r: w, t: gather ? 300 : 740, b: gather ? 260 : 330 }, mask: o.mask, res: o.low ? .7 : 1.2, u: { u_black: o.black ? 1 : 0, u_g: gather ? Math.max(.001, r / cast) : 0, u_end: END, u_open: B.open, u_whirl: B.whirl || 0, u_crack: B.crack || 0, u_h: 250, u_h1: 250, u_seed: .37 }, vec4: PAL });
    if (B.whirl) embers(g, a - END, T, s, (o.low ? 45 : 110) * (B.crack ? 1.6 : 1), o.black);
    return true;
  }
  root.FireBigGL = { draw, ready: () => !!program()?.ready() };
})(globalThis);
