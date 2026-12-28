/* v98.1548 · SHIELD · PARRY · DEATH in WebGL, in the manner of js/vfx-evolve-gl.js (its HEAD: noise, palette, the body's outline from the mask):
   SHIELD — a skin of light closes round the whole body from the ground up, bends the scene, then sinks into the body as a rim of light (it was a small glass marble over the chest)
   PARRY — the blow breaks on a torn crescent of force in front of the defender, turned to the attacker; hot sparks fall back at him (it was the same cross of light from every side)
   DEATH — the body burns away in thin edges of light, ash and mist leave it, a small soul drifts up (it was loose strokes)
   AidGL.draw(g, e, t01, p, a, cw) for e.kind shield · parry — js/vfx-melee-gl.js sends them here · AidGL.death(…) → DeathGL. e.h = the body's height (world), when the caller knows it */
(function (root) {
  'use strict';
  const START = `
uniform vec2 u_caster;uniform vec2 u_target;
vec2 rvec(vec2 c,vec2 e){return (c-e);}
`;
  const SHIELD = `
float hexEdge(vec2 p){p.x*=1.1547;p.y+=mod(floor(p.x),2.)*.5;p=abs(mod(p,1.)-.5);return abs(max(p.x*1.5+p.y,p.y*2.)-1.);}
void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size,q=px-u_feet;float t=u_t,H=u_h;
 float me=body(px),behind=1.-me;
 vec3 bg0=texture2D(u_bg,v_uv).rgb,bg=bg0,sum=vec3(0.);
 vec2 d=(q-vec2(0.,-H*.47))/(H*vec2(.47,.63));float dr=length(d);
 float n=fbm(vec3(d*1.7,t*.55+u_seed*9.));
 float inK=smoothstep(0.,.34,t),out_=smoothstep(.62,1.02,t);
 if(dr<1.2){
  float z=sqrt(max(0.,1.-dr*dr)),in1=1.-smoothstep(.975,1.02,dr);
  // it closes from the ground up; the front is a level ring seen from above
  float level=mix(1.25,-1.3,inK),lat=d.y-.20*z,shown=smoothstep(-.04,.10,lat-level+(n-.5)*.22);
  float gone=smoothstep(-.05,.12,n-.18-out_*.72);
  float k=shown*gone*in1;
  vec2 off=normalize(d+.0001)*vec2(1.,-1.)*pow(dr,3.)*10.*k/u_size;
  bg=texture2D(u_bg,clamp(v_uv-off,0.,1.)).rgb;
  float fres=pow(1.-z,2.1),vein=pow(1.-abs(2.*fbm(vec3(d/(.45+.55*z)*2.6+vec2(0.,t*.8),t*.4+u_seed*5.))-1.),7.);
  vec2 hp=d/(.50+.50*z)*3.4;float hx=1.-smoothstep(.0,.075,hexEdge(hp));
  float wave=exp(-pow((dr-.1-1.5*sat((t-.24)*2.2))/.20,2.))*step(.24,t);
  float lit=fres*.95+wave*.55*(.5+n);
  sum+=pal(.20+.55*fres+.25*n)*fres*(.75+.7*n)*k;
  sum+=pal(.55)*hx*(.03+.34*lit)*k*mix(.6,1.,z);
  sum+=pal(.62)*vein*(.08+.55*fres+.25*wave)*k;
  sum+=pal(.45)*wave*.20*k;
  sum+=pal(.92)*exp(-pow((lat-level)/.055,2.))*in1*(1.-smoothstep(.30,.42,t))*(.5+.9*n)*mix(1.,.55,me);
  sum+=pal(.9)*exp(-pow((dr-.985)/.022,2.))*shown*gone*(.25+1.0*pow(sat(.5-.5*d.y+.35*d.x),2.))*smoothstep(.2,.65,n+.15);
  // the top left catches the light
  sum+=pal(1.)*bell((d-vec2(-.42,-.52))/vec2(.20,.11))*.40*k*n*1.6;
 }
 // where it stands on the ground
 vec2 fp=q/(H*vec2(.42,.19));float r=length(fp),far=q.y<0.?behind:1.;
 float gk=smoothstep(0.,.10,t)*(1.-smoothstep(.60,1.05,t));
 sum+=(pal(.70)*exp(-pow((r-1.+(n-.5)*.10)/.075,2.))*.75+pal(.30)*exp(-r*r*1.1)*.40)*gk*far;
 sum+=pal(.5)*exp(-pow((r-1.-3.*max(0.,t-.05))/.22,2.))*exp(-t*7.)*.8*far;
 // at the end the light goes into the body
 float sink=smoothstep(.45,.78,t)*(1.-smoothstep(.84,1.14,t));
 if(sink>.003&&me>.02){float rim=me*(1.-2.*halo(px,H*.030));sum+=pal(.72)*max(rim,0.)*sink*1.5+pal(.35)*me*sink*.16;}
 for(int k=0;k<12;k++){
  float fi=float(k),a=t-.10-hash(fi+2.)*.45,life=.45+.3*hash(fi+5.);if(a<0.||a>life)continue;float u=a/life,an=hash(fi+8.)*6.283;
  vec2 c=vec2(cos(an)*H*.45,sin(an)*H*.15-u*H*(.35+.5*hash(fi+4.)));vec2 e=(q-c)/(H*.011);e.y*=.55;
  sum+=pal(.85)*(bell(e)+.1*bell(e*.3))*sin(u*3.1416)*1.2*(sin(an)<0.?behind:1.);
 }
 gl_FragColor=vec4(finish(bg+sum,bg0),1.);
}
`;
  const PARRY = `
const float HIT=.2;
void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size;float t=u_t,el=t-HIT,H=u_h;
 vec3 bg0=texture2D(u_bg,v_uv).rgb,bg=bg0,sum=vec3(0.);
 vec2 dir=normalize(u_caster-u_target+vec2(.0001,0.)),nor=vec2(-dir.y,dir.x);   // dir: from the defender to the attacker
 vec2 p=u_target+dir*H*.20,q=px-p,l=vec2(dot(q,dir),dot(q,nor))/H;float me=body(px);
 // a glint runs along the guard just before the blow
 float pre=smoothstep(.06,.18,t)*(1.-step(0.,el));
 sum+=pal(.85)*exp(-pow(l.x/.012,2.)-pow((l.y-mix(.24,-.05,pre))/.07,2.))*pre*1.1;
 if(el>=0.){
  float grow=1.-exp(-el*13.),R=.16+.27*grow;
  // the crescent: thick in the middle, torn at the ends, it is pushed back toward the attacker
  vec2 c=l-vec2(-.16+.07*grow,0.);float rr=length(c),an=atan(c.y,c.x),ends=1.-smoothstep(.45,1.30,abs(an));
  float n=fbm(vec3(cos(an)*3.2+u_seed*7.,sin(an)*3.2,rr*5.-el*5.));
  float w=(.020+.055*grow)*(.35+.65*ends),x=(rr-R+(n-.5)*.085)/w;
  float cres=(x>0.?exp(-x*x*3.):exp(-x*x*.38))*ends*smoothstep(.22,.58,n+.45*exp(-el*9.));
  sum+=pal(sat(cres*1.05))*cres*exp(-el*6.2)*2.0;
  // the flash is small and lies on the point of contact, longer across the blow than along it
  float white=smoothstep(1.,.15,length(l/vec2(.10,.17))+(fbm(vec3(l*13.,el*7.))-.5)*.75);
  sum+=u_hot.rgb*white*exp(-el*24.)*1.9+pal(.42)*bell(l/vec2(.30,.36))*exp(-el*8.)*.75;
  // the push bends the scene
  float Rs=.10+.62*(1.-exp(-el*7.)),pr=exp(-pow((length(l)-Rs)/.055,2.))*exp(-el*8.)*smoothstep(-.35,.5,l.x/(length(l)+.001));
  vec2 nr=normalize(q+.0001);bg=texture2D(u_bg,clamp(v_uv-vec2(nr.x,-nr.y)*pr*11./u_size,0.,1.)).rgb;sum+=pal(.5)*pr*.20;
  // a breath of dust
  float dn=fbm(vec3(q*4.4/H+vec2(0.,el*1.2),el*1.4+u_seed*3.));
  float dust=smoothstep(.45,.80,dn)*bell((l-vec2(.10+.20*grow,0.))/vec2(.24,.28))*smoothstep(.02,.10,el)*(1.-smoothstep(.16,.45,el))*.42;
  bg=mix(bg,vec3(.62,.56,.47),dust*(1.-.5*me));
  // sparks: most fly back at the attacker, they fall, cool and bounce of different sizes
  for(int k=0;k<30;k++){
   float fi=float(k),h1=hash(fi+21.+u_seed*31.),life=.14+.31*hash(fi+31.),a=el-hash(fi+4.)*.03;if(a<0.||a>=life)continue;
   float ag=(hash(fi+u_seed*43.)-.5)*(k<22?1.9:4.6),sp=H*(.7+2.1*h1*h1);vec2 v=(dir*cos(ag)+nor*sin(ag))*sp-vec2(0.,H*.35);
   vec2 s=p+v*(1.-exp(-a*5.))/5.+vec2(0.,H*1.5*a*a),vel=v*exp(-a*5.)+vec2(0.,H*3.*a),tl=-vel*.030;
   float u=sat(dot(px-s,tl)/max(.5,dot(tl,tl))),sd=length(px-s-tl*u),th=H*(.0035+.0050*hash(fi+11.))*(1.-u*.75);
   sum+=pal(1.-.75*a/life)*exp(-sd*sd/(th*th))*(1.-a/life)*1.8;
  }
 }
 gl_FragColor=vec4(finish(bg+sum,bg0),1.);
}
`;
  const DEATH = `
void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size,q=px-u_feet;float t=u_t,H=u_h;
 vec3 bg=texture2D(u_bg,v_uv).rgb,color=bg,sum=vec3(0.);float me=body(px),behind=1.-me;
 // thin edges of light eat the body (its picture fades between .8 and 1.4 s)
 float n=fbm(vec3(q*9./H+u_seed*13.,2.)),p=sat((t-.18)/1.1),x=n*.72+.14-p;
 float grain=smoothstep(.42,.80,n3(vec3(px*.42,t*3.)));   // it crumbles, it is not an outline
 sum+=(pal(.80)*exp(-pow(x/.05,2.))*grain*1.5+pal(.35)*exp(-pow(x/.13,2.))*.5)*me*1.25*smoothstep(.1,.3,t)*(1.-smoothstep(1.2,1.4,t));
 // mist leaves it, slow
 float mk=smoothstep(.25,.8,t)*(1.-smoothstep(1.5,2.2,t));
 if(mk>.003){
  vec2 m=vec2(q.x,q.y+H*.10);float up=sat(-m.y/(H*.95)),w=H*(.40-.20*up);
  float mn=fbm(vec3(m.x*5./H+sin(m.y*4./H+t)*.35,m.y*2.6/H+t*1.15,t*.35+u_seed*3.));
  float mist=smoothstep(.44,.80,mn)*exp(-pow(m.x/w,2.))*smoothstep(H*.16,-H*.02,m.y)*(1.-smoothstep(.35,1.,up));
  sum+=pal(.28+.3*mist)*mist*mk*.62*mix(1.,.6,me);
 }
 vec2 gp=q/(H*vec2(.52,.22));sum+=pal(.25)*exp(-dot(gp,gp))*smoothstep(.1,.6,t)*(1.-smoothstep(1.2,2.1,t))*.38*behind;
 // ash: flecks that come loose where the light has passed
 for(int k=0;k<44;k++){
  float fi=float(k),t0=.22+hash(fi+3.)*.95,life=.65+.6*hash(fi+5.),a=t-t0;if(a<0.||a>life)continue;float u=a/life;
  vec2 c=vec2((hash(fi+7.)-.5)*H*.78,-H*.22*hash(fi+9.));c+=vec2(sin(u*5.+fi)*H*.05+H*.10*u*(hash(fi+15.)-.3),-H*(.10*u+.50*u*u)*(.6+.8*hash(fi+13.)));
  float sz=H*(.007+.009*hash(fi+17.))*(1.-.55*u);vec2 d=rot(u*4.+fi)*(q-c)/sz;d.x*=.6+.8*hash(fi+19.);
  float s=1.-smoothstep(.7,1.2,max(abs(d.x),abs(d.y)));
  color=mix(color,vec3(.17,.18,.22),s*.55*(1.-u)*step(.55,hash(fi+23.)));
  sum+=pal(.85-.5*u)*(s*step(hash(fi+23.),.55)+.16*bell(d*.30))*(1.-u)*sin(min(1.,u*5.)*1.57)*1.15;
 }
 // the soul: a small flame with a tail, along a slow curve
 float sk=smoothstep(.95,1.25,t)*(1.-smoothstep(1.85,2.28,t));
 if(sk>.003){
  float f=(t-.95)/1.35;
  for(int k=0;k<13;k++){
   float j=float(k)/12.,g=max(0.,f-j*.17);vec2 c=vec2(sin(g*6.2+u_seed*6.)*H*.075,-H*(.22+1.25*g*g+.25*g));
   float rad=H*.040*(1.-j*.86);vec2 d=(q-c)/rad;
   sum+=(k==0?u_hot.rgb*bell(d*1.1)*1.5:pal(.72-.5*j)*bell(d)*.36*(1.-j*.6))*sk;
   if(k==0)sum+=pal(.38)*bell(d*.24)*.50*sk;
  }
 }
 gl_FragColor=vec4(finish(color+sum,bg),1.);
}
`;
  const PAL = {
    shield: { u_deep: [.04, .20, .58, 1], u_mid: [.34, .98, 1.75, 1], u_hot: [1.9, 2.4, 2.8, 1], u_rock: [0, 0, 0, 1] },
    parry: { u_deep: [.62, .15, .02, 1], u_mid: [2.2, 1.15, .32, 1], u_hot: [3.1, 2.85, 2.2, 1], u_rock: [0, 0, 0, 1] },
    death: { u_deep: [.06, .13, .34, 1], u_mid: [.42, .80, 1.35, 1], u_hot: [1.9, 2.3, 2.7, 1], u_rock: [0, 0, 0, 1] }
  };
  const SRC = { shield: SHIELD, parry: PARRY, death: DEATH }, P = {};
  const TIME = { shield: [1150, 60], parry: [650, 200], death: [2300, 0] };
  const prog = k => P[k] || (root.EvolveGL?.HEAD && root.VfxGL ? P[k] = root.VfxGL.make({ frag: root.EvolveGL.HEAD + START + SRC[k] }) : null);
  const clamp = x => Math.max(0, Math.min(1, x)), seedOf = e => (((e.seed || 7) * .6180339) % 1 + 1) % 1;
  function draw(g, e, t01, p, a, cw, kind = e.kind) {
    const pr = SRC[kind] && prog(kind); if (!pr) return false;
    const s = cw / 217, up = cw * .55, h = e.h || cw * 1.04 * (e.scale || 1), H = h / s, A = a || p, low = root.BattlePolish?.quality === 'low';
    const T = { x: p.x, y: p.y - up }, C = { x: A.x, y: A.y - up }, far = Math.hypot(C.x - T.x, C.y - T.y) > 1;
    /* a parry is drawn on the defender: the window stays round him, the attacker only gives the direction (one step away) */
    const c = far ? { x: T.x + (C.x - T.x) / Math.hypot(C.x - T.x, C.y - T.y) * s, y: T.y + (C.y - T.y) / Math.hypot(C.x - T.x, C.y - T.y) * s } : { x: T.x + s, y: T.y };
    const pad = kind === 'shield' ? [.95, 1.0, .85] : kind === 'parry' ? [1.15, .95, 1.0] : [.95, 1.35, .9];
    return pr.draw(g, { t: clamp(t01) * TIME[kind][0] / 1000, s, caster: c, target: T, feet: p, pad: { l: H * pad[0], r: H * pad[0], t: H * pad[1], b: H * pad[2] }, mask: e.maskCv, res: low ? .75 : 1.4, vec4: PAL[kind], u: { u_h: H, u_h1: H, u_seed: seedOf(e) } });
  }
  root.AidGL = { draw, death: (g, e, t, p, a, cw) => draw(g, e, t, p, p, cw, 'death'), timing: k => TIME[k] ? { life: TIME[k][0], hit: TIME[k][1], cast: 0 } : null, ready: (k = 'shield') => !!SRC[k] && !!prog(k)?.ready() };
})(globalThis);
