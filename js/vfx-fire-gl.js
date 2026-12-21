/* v98.1541 · FIRE GL "fireGL" — a new fire spell (sample to replace Fireball I): painted-looking flames with a readable outline instead of a white glow.
   How it differs from js/vfx-gl.js FIREBALL I: every flame of a phase is one TEMPERATURE field (0 = air … 1 = core). The fields are joined with max(), then coloured once by bands
   (crimson edge → orange → gold → cream core), so the fire keeps a shape and colours like the hand-painted art, and light never burns the scene out.
   Clock (s): gather at the palm 0–.40 · flight .40–.66 · contact .66 · burst → pillar → floor flames → smoke, gone at 2.90.
   Runtime: VfxGL.make (stage space = world / s, s = cw / 217, chest point = 141 above the floor). No texture of its own → ready at once.
   FireGL.draw(g, e, t01, p, a, cw) → false when WebGL is missing or there is no caster (the caller then uses the painted look); FireGL.TIMING = {life, hit} ms. */
(function (root) {
  'use strict';
  const HIT = .66, LIFE = 2900;
  const FRAG = `precision highp float;
uniform sampler2D u_bg,u_noise,u_mask;
uniform float u_hasMask,u_t,u_hit,u_size1,u_seed,u_dist;
uniform vec2 u_size,u_off,u_caster,u_target;
varying vec2 v_uv;
const float TAU=6.2831853;
float sat(float x){return clamp(x,0.,1.);}
float hash(float x){return fract(sin(x*127.1+311.7)*43758.5453);}
float n3(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 uv=i.xy+f.xy+vec2(37.,71.)*i.z+.5;
 return mix(texture2D(u_noise,uv/256.).r,texture2D(u_noise,(uv+vec2(37.,71.))/256.).r,f.z);
}
float fbm(vec3 p){return n3(p)*.58+n3(p*2.03+vec3(5.3,9.1,1.7))*.28+n3(p*4.1+vec3(17.,1.,7.))*.14;}
float easeOut(float x){x=1.-sat(x);return 1.-x*x*x;}

// temperature -> colour bands, soft enough to look brushed, hard enough to keep an outline
vec3 bands(float h){
 vec3 c=mix(vec3(.30,.025,.02),vec3(.66,.07,.02),smoothstep(.02,.13,h));
 c=mix(c,vec3(.95,.27,.03),smoothstep(.15,.27,h));
 c=mix(c,vec3(1.,.52,.07),smoothstep(.33,.46,h));
 c=mix(c,vec3(1.,.79,.24),smoothstep(.54,.68,h));
 return mix(c,vec3(1.,.96,.74),smoothstep(.80,.95,h));
}
float cover(float h){return smoothstep(.0,.085,h);}
void lay(inout vec3 col,float h,float a){col=mix(col,bands(h),cover(h)*a);}

// one standing flame, sizes in stage units: p = offset from the root (x right, y UP), w half width, h height.
// The noise is measured in stage units too, so a tall flame gets more licks, not stretched ones.
float tongue(vec2 p,float w,float h,float t,float s){
 float y=p.y/h;if(y<-.10||y>1.3||abs(p.x)>w*2.1)return 0.;
 float hh=sat(y);
 float sw=sin(p.y*.034-t*8.+s*9.)*.16+(n3(vec3(p.y*.0095-t*2.6,s*7.,1.))-.5)*.75;
 float x=p.x/w+sw*hh*(.5+.7*hh);
 vec2 u=vec2(x*w,p.y);
 float n1=n3(vec3(u.x*.045,u.y*.026-t*5.2,s*11.));
 float n=fbm(vec3(u.x*.052+(n1-.5)*1.5,u.y*.030-t*6.6,s*5.+t*.6));
 float env=1.22*sqrt(max(0.,min(y,.5)+.10))*pow(1.-hh*.86,.62)+.012;
 return (1.-abs(x)/env)*.92+(n-.5)*(.62+1.55*hh)+(n1-.5)*1.25*hh-.52*hh*hh+.06-1.3*smoothstep(.92,1.28,y);
}
void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size;
 float t=u_t,e=t-u_hit,S=u_size1;
 float who=texture2D(u_mask,v_uv).a*u_hasMask,clear_=1.-who;
 vec2 C=u_caster,G=u_target,F=G+vec2(0.,141.);
 vec2 uv=v_uv;
 vec2 d=px-G,f=px-F;

 // ---- heat haze + pressure front bend the scene
 if(e>=0.){
  float haze=exp(-pow(d.x/(95.*S),2.))*smoothstep(150.,60.,d.y)*smoothstep(-330.*S,-60.,d.y)*(1.-smoothstep(.7,1.9,e));
  uv.x+=(n3(vec3(px.x*.03,px.y*.035+e*5.,2.))-.5)*7.*haze/u_size.x;
  float r=length(d),front=S*330.*easeOut(e/.34),k=exp(-pow((r-front)/(20.*S),2.))*(1.-smoothstep(.0,.34,e));
  uv-=vec2(d.x,-d.y)/max(r,1.)*k*13./u_size;
 }
 vec3 col=texture2D(u_bg,uv).rgb,bg0=texture2D(u_bg,v_uv).rgb;

 // ---- where the light is and how strong
 float fl=sat((t-.40)/(u_hit-.40));
 vec2 dir=G-C;float D=max(length(dir),1.);dir/=D;
 float arc=min(46.,D*.13);
 vec2 head=mix(C,G,fl)-vec2(0.,arc*4.*fl*(1.-fl));
 float gather=smoothstep(.02,.34,t);
 float power=e<0.?.30*gather+.25*step(.40,t):(1.05*exp(-e*4.2)+.42)*(1.-smoothstep(1.2,2.5,e));
 power*=.93+.07*sin(t*41.)*sin(t*27.);
 vec2 lp=e<0.?head:G+vec2(0.,20.);
 vec2 lf=(px-lp-vec2(0.,141.))/vec2(e<0.?150.:250.*S,e<0.?62.:112.*S);
 vec2 lb=(px-lp)/vec2(e<0.?120.:210.*S,e<0.?120.:190.*S);
 float lum=exp(-dot(lf,lf))*1.0+exp(-dot(lb,lb))*.55;
 col*=1.+vec3(1.15,.46,.02)*lum*power;
 col+=vec3(.085,.026,.0)*lum*power;

 // ---- scorched floor with glowing cracks
 if(e>=0.){
  vec2 q=f/vec2(118.*S,42.*S);float r=length(q);
  if(r<1.5){
   float n=fbm(vec3(q*3.1,u_seed*5.));
   float burnt=(1.-smoothstep(.55,1.05,r+(n-.5)*.75))*smoothstep(0.,.10,e)*(1.-smoothstep(1.9,2.8,e));
   col=mix(col,col*vec3(.30,.25,.24),burnt*.82*clear_);
   float vein=1.-smoothstep(.0,.045,abs(n3(vec3(q*4.3,u_seed*9.))-.5));
   float ember=burnt*vein*(1.-smoothstep(.5,2.1,e+r*.6));
   col=mix(col,bands(.34+.42*exp(-e*1.6)),ember*.85*clear_);
  }
  // fire ring rolling out along the floor
  float R=S*188.*easeOut(e/.46),rr=length(f*vec2(1.,2.75)),fade=1.-smoothstep(.20,.52,e);
  if(fade>0.&&rr<R+60.*S){
   vec2 a=f*vec2(1.,2.75)/max(rr,1.);
   float n=fbm(vec3(a*3.2,rr*.018-e*6.+u_seed));
   float lift=(n-.35)*34.*S;                                   // tongues of the ring lean outwards
   float br=n3(vec3(a*1.7,u_seed*9.));float T=(1.-abs(rr-R+10.*S-lift*1.1)/((30.*S)*(.30+fade)))*.72+(n-.5)*1.5-(1.-fade)*(.35+1.3*br);
   lay(col,T,fade*(f.y<0.?clear_:1.));
  }
 }

 // ---- smoke: rolls up behind the fire, two brushed tones, lit from below while it is young
 if(e>.10&&e<2.24&&abs(d.x)<190.*S&&d.y>-330.*S){
  float dens=0.,lit=0.;
  for(int i=0;i<11;i++){
   float k=float(i),born=.10+.085*k+.05*hash(k+3.),a=(e-born)/(.95+.35*hash(k+8.));
   if(a<=0.||a>=1.)continue;
   float side=(hash(k+u_seed*31.)-.5);
   vec2 c=vec2(side*(84.+70.*a)*S+12.*sin(a*4.+k),40.-(80.+175.*hash(k+17.))*easeOut(a*.8)*S);
   float rad=(26.+46.*sqrt(a))*S*(.75+.5*hash(k+5.));
   vec2 q=(d-c)/rad;float m=dot(q,q);if(m>2.4)continue;
   float g=exp(-m*1.7)*smoothstep(0.,.16,a)*(1.-smoothstep(.45,1.,a));
   dens+=g;lit+=g*(q.y*.6+.45-.4*q.x);
  }
  if(dens>.02){
   vec3 sp=vec3(d*.021/S,u_seed*3.);sp.y+=e*1.7;
   float n=fbm(sp+vec3(n3(sp*.8)*1.2,0.,e*.5));
   float body=dens*1.25+(n-.5)*1.25;
   float gone=smoothstep(.9,2.2,e);float a=smoothstep(.34+.5*gone,.50+.62*gone,body)*.80*(1.-smoothstep(1.7,2.24,e));
   float tone=smoothstep(.40,.56,n*.62+.42*lit/max(dens,.02)-.02);
   vec3 smoke=mix(vec3(.16,.125,.135),vec3(.43,.36,.34),tone);
   float glow=exp(-e*2.6)*smoothstep(-210.*S,70.,d.y);
   smoke+=vec3(.85,.25,.03)*glow*(.35+.65*tone);
   col=mix(col,smoke,a*(.30+.70*clear_));
  }
 }

 // ---- gathering: ribbons of fire wind into the palm, then a small sun burns there
 if(t<.46){
  vec2 q=px-C;float r=length(q);
  if(r<120.){
   float in_=smoothstep(0.,.08,t)*(1.-smoothstep(.37,.46,t)),T=0.;
   for(int i=0;i<4;i++){
    float k=float(i),ph=sat((t-.03*k)/.36);
    float front=mix(100.,7.,ph*ph);                           // the inner end of the ribbon
    vec2 z=q*vec2(1.,1.25);float zr=length(z),an=atan(z.y,z.x);
    float want=k*TAU/4.+zr*.030-t*11.+u_seed*6.;
    float da=abs(mod(an-want+3.14159,TAU)-3.14159)*zr;
    float along=sat((zr-front)/62.);
    float w=(15.*(1.-along)+1.2)*smoothstep(-3.,5.,zr-front);
    float rib=(1.-da/max(w,.4))*.85+(n3(vec3(q*.09,t*9.+k))-.5)*.7-along*.5;
    T=max(T,rib*step(front-3.,zr)*step(zr,front+62.));
   }
   lay(col,T*in_,1.);
   float rad=mix(3.,21.,easeOut(t/.36))*(1.+.07*sin(t*70.));
   vec2 o=q/rad;o.y+=.10;
   float n=fbm(vec3(o*1.5+vec2(0.,t*9.),t*4.));
   float up=max(0.,-o.y);
   float orb=1.25-length(o*vec2(1.+.30*up,1./(1.+.55*up)))+(n-.5)*.8*(.4+up*.6);
   lay(col,orb*in_,1.);
   float ring=exp(-pow((r-rad*1.55)/9.,2.));col+=vec3(.55,.17,.02)*ring*in_*.45;
  }
 }

 // ---- flight: a comet with a torn, waving tail
 if(t>=.40&&e<.05){
  vec2 vel=normalize(dir*D-vec2(0.,arc*4.*(1.-2.*fl))),nor=vec2(-vel.y,vel.x);
  vec2 q=px-head;float back=-dot(q,vel),side=dot(q,nor);
  float L=min(250.,30.+D*fl*.92),R=30.;
  if(back>-46.&&back<L+30.&&abs(side)<80.){
   float x=max(back,0.)/L,tt=t-.40;
   side+=sin(back*.050-tt*46.)*9.*smoothstep(.06,.6,x)+(n3(vec3(back*.028-tt*17.,3.,u_seed))-.5)*26.*smoothstep(.05,.7,x);
   float w=R*(back<0.?sqrt(max(0.,1.-pow(back/R,2.))):pow(max(0.,1.-x),.55)*(1.+.30*sin(sat(x*3.)*3.14159)));
   float n=fbm(vec3(back*.030-tt*21.,side*.065,tt*5.+u_seed));
   float T=(1.-abs(side)/max(w,.5))*.98+(n-.5)*(.55+2.1*x)+(n3(vec3(back*.062-tt*30.,side*.10,u_seed*3.))-.5)*.55*smoothstep(.0,.3,x)-.50*x+.14*(1.-smoothstep(0.,.25,x));
   T*=step(-R,back)*(1.-smoothstep(.92,1.05,x));
   lay(col,T,1.-smoothstep(.0,.05,e));
   float hot=length(vec2(back-3.,side)/vec2(17.,12.));
   col=mix(col,vec3(1.,.97,.80),(1.-smoothstep(.55,1.,hot))*(1.-smoothstep(.0,.03,e)));
  }
  float halo=exp(-dot(q,q)/5200.);col+=vec3(.50,.15,.015)*halo*.55*(1.-smoothstep(0.,.05,e));
 }

 if(e>=0.){
  // ---- floor flames behind the target
  float burnT=1.-smoothstep(1.15,2.15,e);
  float Tb=0.,Tf=0.;
  if(burnT>0.&&abs(f.x)<170.*S&&f.y>-170.*S&&f.y<50.*S){
   for(int i=0;i<9;i++){
    float k=float(i),sd=hash(k+u_seed*17.),an=(k+.6*sd)/9.*TAU;
    float rr=(.55+.42*hash(k+40.));
    vec2 rt=vec2(cos(an)*92.,sin(an)*32.)*rr*S;
    float born=.05+.10*rr,life=sat((e-born)/(1.15+.85*sd));
    if(e<born||life>=1.)continue;
    float grow=easeOut((e-born)/.16)*(1.-smoothstep(.35,1.,life));
    float hh=(58.+58.*sd)*S*grow+4.,ww=(31.+15.*hash(k+9.))*S*(.40+.60*grow);
    float T=tongue(vec2(f.x-rt.x,rt.y-f.y),ww,hh,e*(.75+.25*sd),sd+k)-(1.-grow)*.34;
    if(rt.y<0.)Tb=max(Tb,T);else Tf=max(Tf,T);
   }
  }
  lay(col,Tb,.30+.70*clear_);

  // ---- burst: a torn star of flame that opens, hollows out and is dragged upwards
  if(e<.62){
   vec2 q=d+vec2(0.,-8.+64.*S*e*e*4.);
   float grow=easeOut(e/.24),r=length(q),R=S*(34.+128.*grow);
   if(r<R*1.8){
    vec2 a=q/max(r,.5);
    float lob=n3(vec3(a*2.3+4.,u_seed*13.+e*1.3))*.62+n3(vec3(a*5.2,u_seed*7.-e*2.))*.38;
    float edge=R*(.42+1.02*lob)*(1.+.22*max(0.,-a.y));
    float n=fbm(vec3(a*3.4,r*.022/S-e*8.));
    float old=smoothstep(.10,.60,e);
    float T=(1.-r/edge)*1.25+(n-.5)*(.75+.7*old)+.16-old*1.05;
    T-=.75*(1.-smoothstep(.15,.85,r/edge))*smoothstep(.13,.42,e);
    lay(col,T,1.-.45*who*smoothstep(.06,.20,e));
   }
  }
  // ---- pillar: one tall flame that licks up around the target; the body stays readable in front of it
  if(e<1.5&&abs(d.x)<150.*S){
   float up=easeOut(e/.20),fall=smoothstep(.34,1.45,e);
   float hh=S*(60.+300.*up)*(1.-.62*fall),ww=S*(62.+50.*up)*(1.-.45*fall);
   float T=tongue(vec2(f.x,-f.y+4.*S),ww,hh,e,u_seed+2.)-fall*.42;
   lay(col,T,smoothstep(.02,.09,e)*(1.-.80*who*smoothstep(.10,.26,e)));
  }
  // ---- warm rim on the body
  if(u_hasMask>.5){
   vec2 o=vec2(5.,-5.)/u_size;
   float rim=who*(1.-min(texture2D(u_mask,v_uv+o).a,texture2D(u_mask,v_uv+vec2(-o.x,o.y)).a));
   col=mix(col,vec3(1.,.55,.13),rim*.75*burnT);
  }
  lay(col,Tf,1.);

  // ---- contact flash: a short four-point star, small and crisp
  if(e<.13){
   float k=e/.13,a=.35+u_seed;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*d/(S*(110.+150.*easeOut(k)));
   float star=1.-(pow(abs(q.x),.42)+pow(abs(q.y),.42));
   vec2 q2=mat2(.7071,-.7071,.7071,.7071)*q*1.75;star=max(star,1.-(pow(abs(q2.x),.42)+pow(abs(q2.y),.42)));
   float disc=1.-length(d)/(S*mix(46.,16.,k));
   col=mix(col,vec3(1.,.97,.82),max(smoothstep(0.,.10,star),smoothstep(0.,.18,disc))*(1.-k*k));
  }
  // ---- sparks thrown out by the hit, then embers that float up
  float hot=0.,warm=0.;
  if(e<.85&&length(d)<330.*S){
   for(int i=0;i<30;i++){
    float k=float(i),life=.28+.52*hash(k+31.),a=e/life;if(a>=1.)continue;
    float an=k*2.39996+u_seed*6.,sp=(230.+430.*hash(k+21.))*S;
    vec2 v=vec2(cos(an),sin(an)*.72-.42)*sp;
    float tr=(1.-exp(-e*4.2))/4.2;vec2 c=v*tr+vec2(0.,210.*e*e);
    vec2 vv=v*exp(-e*4.2)+vec2(0.,420.*e),tail=vv*.050,q=d-c;
    float u=sat(dot(q,-tail)/max(1.,dot(tail,tail)));
    float w=(4.6*(1.-a)+1.)*(1.-.78*u);
    float s=1.-smoothstep(w*.55,w+.7,length(q+tail*u));
    hot=max(hot,s*(1.-a));warm=max(warm,s);
   }
  }
  if(e>.12&&abs(d.x)<150.*S){
   for(int i=0;i<22;i++){
    float k=float(i),born=.12+1.15*hash(k+61.),life=.7+.8*hash(k+71.),a=(e-born)/life;if(a<=0.||a>=1.)continue;
    vec2 c=vec2((hash(k+81.)-.5)*150.*S+16.*sin(a*7.+k*2.),120.-hash(k+91.)*60.-(120.+150.*hash(k+95.))*a*S);
    float w=(2.2+2.8*hash(k+99.))*(1.-a*.6),s=1.-smoothstep(w*.5,w+.8,length(d-c));
    s*=smoothstep(0.,.1,a)*(1.-smoothstep(.7,1.,a))*(.65+.35*sin(e*30.+k*5.));
    warm=max(warm,s);hot=max(hot,s*(1.-a)*.7);
   }
  }
  col=mix(col,mix(vec3(.98,.36,.05),vec3(1.,.90,.55),hot),warm);
 }
 vec2 ed=min(v_uv,1.-v_uv)*u_size;
 col=mix(bg0,col,smoothstep(0.,70.,min(ed.x,ed.y)));
 gl_FragColor=vec4(col,1.);
}
`;
  let pr = null;
  const prog = () => pr || (root.VfxGL && (pr = root.VfxGL.make({ frag: FRAG })));
  function draw(g, e, t01, p, a, cw) {
    if (!a || !e.from || !prog()) return false;
    const low = root.BattlePolish?.quality === 'low', s = cw / 217, t = Math.max(0, Math.min(1, t01)) * LIFE / 1000;
    const C = { x: a.x, y: a.y - cw * .65 }, T = { x: p.x, y: p.y - cw * .65 };
    return pr.draw(g, { t, s, caster: C, target: T, pad: { l: 330, r: 330, t: 430, b: 270 }, mask: e.maskCv, res: low ? .8 : 1.5, u: { u_hit: HIT, u_size1: Math.min(1.6, e.scale || 1), u_seed: (((e.seed || 7) * 0.6180339) % 1 + 1) % 1 } });
  }
  root.FireGL = { draw, ready: () => !!(prog() && pr.ready()), TIMING: { life: LIFE, hit: Math.round(HIT * 1000) } };
})(globalThis);
