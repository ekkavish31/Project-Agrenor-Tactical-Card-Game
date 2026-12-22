/* v98.1241 · HEAL GL — built by tools/gen-gl-spells.py on the pattern of the finished WebGL spells (charge · lens · flare · seal → delivery → strike: flash, rays, refraction → the element's own burst → the end).
   The target hides the parts of the effect that are behind it (u_mask), every cast differs a little (u_seed). Sound: assets/audio/sfx/vfx/heal.mp3 (tools/synth-vfx-sounds.py) on the same clock.
   HealGL.draw(g, e, t01, p, a, cw) · TIMING = {life, hit} ms */
(function (root) {
  'use strict';
  const FRAG = `precision highp float;
#define SEAL_A vec3(.5,1.6,.7)
#define SEAL_B vec3(1.8,3.,1.6)
#define SEAL_C vec3(.08,.35,.12)
#define CB_L vec3(1.,1.2,1.)
#define CB_M vec3(.6,1.,.6)
#define CB_D vec3(.3,.6,.3)
#define CB_GLOW vec3(0.)
#define CB_RIDGE vec3(1.,1.6,1.)
#define LENS1 vec3(.12,.3,.12)
#define LENS2 vec3(1.4,2.6,1.4)
#define RAY vec3(2.4,4.,1.8)
#define CORE vec3(5.,7.,4.4)
#define MOTE vec3(2.,3.6,1.6)
#define REL vec3(3.4,5.,2.8)
#define FLASH vec3(3.6,5.2,3.4)
#define GLOW vec3(.6,1.4,.6)
#define STREAK vec3(2.,3.4,1.8)
#define FLASHR 80.
#define BOUNCE vec3(.4,.9,.45)
uniform sampler2D u_mask;uniform float u_hasMask;
uniform sampler2D u_bg;uniform sampler2D u_noise;
uniform vec2 u_size;uniform vec2 u_off;uniform vec2 u_caster;uniform vec2 u_target;uniform vec2 u_feet;
uniform float u_dist;uniform float u_t;uniform float u_hit;uniform float u_blastScale;uniform float u_seed;
varying vec2 v_uv;
float sat(float x){return clamp(x,0.,1.);}
float hash(float x){return fract(sin(x*127.1+311.7)*43758.5453);}
float n3(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 uv=i.xy+f.xy+vec2(37.,71.)*i.z+.5;
 return mix(texture2D(u_noise,uv/256.).r,texture2D(u_noise,(uv+vec2(37.,71.))/256.).r,f.z);
}
float fbm(vec3 p){return n3(p)*.55+n3(p*2.03+vec3(5.3,9.1,1.7))*.28+n3(p*4.09+vec3(17.,1.,7.))*.17;}
float bell(vec2 p){return exp(-dot(p,p));}
float segment(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float etch(float distance,float width){return 1.-smoothstep(width,width+.72,distance);}
vec3 seal(vec2 q,float r,float clock){
 float rho=length(q),angle=atan(q.y,q.x);
 float radial=abs(rho-r);
 float fine=min(radial,min(abs(rho-r*.94),abs(rho-r*.72)));
 float frame=etch(fine,.72);
 float sector=6.2831853/12.;
 float a=mod(angle+clock*.21+sector*.5,sector)-sector*.5;
 vec2 z=vec2(cos(a)*rho-.835*r,sin(a)*rho)/r;
 float id=mod(floor((angle+clock*.21+sector*.5)/sector)+24.,3.);
 float d=segment(z,vec2(-.058,0.),vec2(.068,0.));
 if(id<.5){d=min(d,segment(z,vec2(.012,-.059),vec2(.064,0.)));d=min(d,segment(z,vec2(.012,.059),vec2(.064,0.)));}
 else if(id<1.5){d=abs(abs(z.x)*.78+abs(z.y)*.68-.048);}
 else{d=min(d,segment(z,vec2(-.044,-.065),vec2(.017,0.)));d=min(d,segment(z,vec2(-.044,.065),vec2(.017,0.)));}
 float glyph=etch(d*r,.72);
 float starR=.735*r;
 vec2 top=vec2(0.,-starR),left=vec2(-.8660254,.5)*starR,right=vec2(.8660254,.5)*starR;
 float triA=min(segment(q,top,left),min(segment(q,left,right),segment(q,right,top)));
 float triB=min(segment(-q,top,left),min(segment(-q,left,right),segment(-q,right,top)));
 float hexagram=etch(min(triA,triB),1.48);
 float accents=etch(abs(rho-r*.665),.7)*smoothstep(.28,.67,cos(angle*12.+clock*2.5));
 float nib=exp(-length(vec2(rho-r*.936,sin(a)*rho))*1.05);
 return SEAL_A*(frame*.68+hexagram*1.20+accents*.56)+SEAL_B*(glyph*.89+nib*.62)+SEAL_C*exp(-radial*.37);
}

// a hard, faceted crystal prism: base b, axis angle ang from straight up, length L, half width W. Three flat facets, bright ridge lines, a glint on the tip.
vec4 crystal(vec2 p,vec2 b,float ang,float L,float W,float seed){
 vec2 d=p-b;float c=cos(ang),s=sin(ang);
 vec2 ax=vec2(s,-c),nx=vec2(c,s);
 float x=dot(d,ax),y=dot(d,nx);
 if(x<0.||x>L)return vec4(0.);
 float f=x/L;
 float w=W*mix(.72,1.,smoothstep(0.,.2,f))*(1.-smoothstep(.2,1.,f));
 if(abs(y)>w+1.)return vec4(0.);
 float a=1.-smoothstep(w-.8,w+.2,abs(y));
 float u=y/max(w,.001);
 vec3 col=u<-.34?vec3(.30,.62,1.0):u<.34?vec3(.95,1.05,1.15):vec3(.14,.38,.80);
 col*=.82+.32*(.5+.5*sin(f*13.+seed*9.+u*3.));
 float ridge=exp(-pow((abs(u)-.34)/.035,2.))*.8+exp(-pow((1.-abs(u))/.05,2.))*.9;
 col+=vec3(1.3,1.8,2.3)*ridge*.7;
 col+=vec3(2.,2.5,3.)*exp(-pow((f-.9)/.04,2.))*.5*(1.-abs(u));
 return vec4(col,a);
}

// a BLUNT, chunky crystal: a thick prism with a flat chisel-cut top (not a needle): three flat facets, bevelled edges, a bright ridge
vec4 crystalB(vec2 p,vec2 b,float ang,float L,float W,float seed){
 vec2 d=p-b;float c=cos(ang),s=sin(ang);
 vec2 ax=vec2(s,-c),nx=vec2(c,s);
 float x=dot(d,ax),y=dot(d,nx);
 if(x<-1.||x>L+1.)return vec4(0.);
 float f=clamp(x/L,0.,1.);
 float w=W*(.86+.14*smoothstep(0.,.25,f))*(1.-.30*smoothstep(.6,1.,f));   // only a slight taper
 if(abs(y)>w+1.)return vec4(0.);
 float u=y/max(w,.001);
 float cut=L-W*(.9+.55*u);                                              // the slanted flat top
 if(x>cut+1.)return vec4(0.);
 float a=(1.-smoothstep(w-.8,w+.2,abs(y)))*(1.-smoothstep(cut-.8,cut+.4,x))*smoothstep(-1.,.6,x);
 vec3 col=u<-.34?CB_M:u<.34?CB_L:CB_D;
 col*=.84+.28*(.5+.5*sin(f*7.+seed*9.+u*2.));
 col+=CB_GLOW*pow(1.-abs(2.*fbm(vec3(x*.09,y*.14,seed))-1.),10.);
 float ridge=exp(-pow((abs(u)-.34)/.045,2.))*.7+exp(-pow((1.-abs(u))/.07,2.))*.8;
 float bevel=exp(-(cut-x)/(W*.12+.5))*.8;                                // glint along the cut top
 col+=CB_RIDGE*(ridge*.7+bevel);
 return vec4(col,a);
}
float sparkle(vec2 p,vec2 c,float r){vec2 d=(p-c)/r;return exp(-dot(d,d)*2.2)+.6*(exp(-abs(d.x)*3.-abs(d.y)*22.)+exp(-abs(d.y)*3.-abs(d.x)*22.));}

vec2 bez(vec2 a,vec2 b,vec2 c,float t){float u=1.-t;return u*u*a+2.*u*t*b+t*t*c;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 jv(vec2 a,vec2 b,float seed,float amp,float f){vec2 d=b-a;float L=length(d);vec2 nrm=vec2(-d.y,d.x)/max(L,.001);float i=floor(f*8.+.5);return a+d*f+nrm*(hash(seed+i*7.3)-.5)*2.*sin(f*3.14159)*amp*L;}
float jag(vec2 p,vec2 a,vec2 b,float seed,float amp){float best=1e5;vec2 prev=a;for(int i=1;i<=8;i++){float f=float(i)/8.;vec2 q=i==8?b:jv(a,b,seed,amp,f);best=min(best,segment(p,prev,q));prev=q;}return best;}
// distance to a quadratic curve a-b-c, and the curve parameter of the nearest point (in .y)
vec2 bezDist(vec2 p,vec2 a,vec2 b,vec2 c){float dmin=1e5,tt=0.;vec2 prev=a;for(int i=1;i<=10;i++){float f=float(i)/10.;vec2 pt=bez(a,b,c,f);vec2 d=pt-prev;float pr=clamp(dot(p-prev,d)/max(dot(d,d),.001),0.,1.);float dd=length(p-prev-d*pr);if(dd<dmin){dmin=dd;tt=(float(i-1)+pr)/10.;}prev=pt;}return vec2(dmin,tt);}

uniform float u_h;
const vec3 DEEP=vec3(.10,.42,.10),MID=vec3(.85,1.55,.42),HOT=vec3(2.6,2.6,1.5);
vec3 ramp(float h){return h<.5?mix(DEEP,MID,h*2.):mix(MID,HOT,clamp(h*2.-1.,0.,1.));}
float mbody(vec2 p){vec2 l=(p-u_off)/u_size;return texture2D(u_mask,vec2(l.x,1.-l.y)).a*u_hasMask;}
float around(vec2 p,float r){float s=0.;for(int k=0;k<8;k++){float a=float(k)*.7854;s+=mbody(p+vec2(cos(a),sin(a))*r);}return s*.125;}
void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size;
 float behindW=1.-texture2D(u_mask,v_uv).a*u_hasMask;
 float t=u_t,el=t-u_hit;
 float ch=sat((t-.18)/.48),charge=step(.18,t)*(1.-step(.90,t));
 vec2 caster=u_caster,target=u_target,floorAt=target+vec2(0.,141.);
 float farB=(px.y<floorAt.y)?behindW:1.;
 vec3 bg=texture2D(u_bg,v_uv).rgb,bg0=bg,sum=vec3(0.),wc=vec3(0.);float wa=0.;
 float size=sqrt(u_blastScale/.40),sk=size,sdd=u_seed*43.7;
 vec2 dir=normalize(target-caster+vec2(.0001,0.)),nor=vec2(-dir.y,dir.x);
 float far=step(60.,length(target-caster));
 if(t>=.64&&t<.90){   // the lens collapsing on the palm
  float phase=sat((t-.64)/.26),radius=mix(78.,2.,smoothstep(0.,1.,phase));
  vec2 delta=px-caster;float dist=length(delta);
  float envelope=smoothstep(0.,.12,phase)*(1.-smoothstep(.91,1.,phase));
  if(dist<radius+22.&&dist>.001){
   vec2 normal=delta/dist;float edge=(dist-radius)/(4.+radius*.065),rim=exp(-edge*edge);
   float interior=exp(-pow(abs(dist-radius*.72)/max(3.,radius*.40),2.));
   vec2 offset=vec2(normal.x,-normal.y)*(rim*12.+interior*4.)*envelope/u_size;
   bg=vec3(texture2D(u_bg,v_uv-offset*1.20).r,texture2D(u_bg,v_uv-offset).g,texture2D(u_bg,v_uv-offset*.77).b);
   float glint=pow(.5+.5*cos(2.*atan(normal.y,normal.x)+phase*2.7),3.),lip=exp(-abs(dist-radius)/1.55);
   sum+=envelope*(LENS1*rim+LENS2*lip*(.16+.84*glint));
  }
 }
 if(charge>.5){   // the flare with rays at the palm
  vec2 d=px-caster;float r=length(d),an=atan(d.y,d.x),fade=smoothstep(.18,.34,t);
  float rays=pow(sat(fbm(vec3(cos(an)*2.4,sin(an)*2.4,t*2.))*1.7-.3),2.);
  sum+=RAY*rays*exp(-r/(30.+ch*36.))*ch*fade*.85+CORE*bell(d/(8.+ch*9.))*fade;
 }
 float gathering=smoothstep(.18,.42,t)*(1.-smoothstep(.90,1.01,t));
 if(gathering>.001){   // the seal on the ground
  float r=72.+ch*12.;vec2 gc=u_feet,gd=px-gc;
  if(abs(gd.x)<118.&&abs(gd.y)<62.){
   vec2 q=gd/vec2(1.,.34);
   if(length(q)<r+12.){vec2 s=vec2(.25,.25/.34);sum+=(seal(q+s,r,t)+seal(q-s,r,t)+seal(q+vec2(s.x,-s.y),r,t)+seal(q+vec2(-s.x,s.y),r,t))*.25*gathering*(gd.y<0.?behindW:1.);}
  }
 }
 if(charge>.5&&abs(px.x-caster.x)<113.&&px.y>caster.y-105.&&px.y<caster.y+115.){   // motes drawn in
  for(int k=0;k<30;k++){
   float fi=float(k),q=fract(t*1.5+hash(fi*7.)),angle=fi*2.399+q*.8,r=(1.-q)*86.;
   vec2 c=caster+vec2(cos(angle)*r,sin(angle)*r*.52+(1.-q)*38.);
   float radius=1.+hash(fi)*1.3;vec2 d=(px-c)/radius;
   float energy=sin(q*3.14159)*smoothstep(.18,.32,t)*(1.-smoothstep(.64,.78,t));
   sum+=MOTE*(exp(-dot(d,d)*1.4)+exp(-dot(d,d)*.13)*.18)*energy*.8;
  }
 }
 {vec2 cq=px-caster;float rel=t>=.90?exp(-(t-.90)*45.):0.,windup=smoothstep(.48,.86,t)*(1.-smoothstep(.89,.96,t));
  sum+=REL*(exp(-dot(cq,cq)/330.)+exp(-abs(cq.y)*.6-abs(cq.x)*.022)*.34)*(windup+rel)*.8;}

 float mistA=0.;vec3 mistC=vec3(0.);
 // DELIVERY (only when the healer is someone else): a soft orb of light arcs over to the target
 if(far>.5&&t>=.90&&t<u_hit+.03){
  float f=sat((t-.90)/max(.05,u_hit-.90));vec2 p1=mix(caster,target,.5)+vec2(0.,-110.*sk),head=bez(caster,p1,target,f);
  vec2 bd=bezDist(px,caster,p1,target);float tail=sat(1.-(f-bd.y)/.3)*step(bd.y,f);
  sum+=vec3(1.2,2.4,1.)*exp(-bd.x*bd.x/(14.*sk*sk+1.))*tail*.6+vec3(4.,6.,3.6)*bell((px-head)/(14.*sk+2.))+vec3(1.,2.,.9)*bell((px-head)/(40.*sk+2.))*.6;
 }

 if(el>=0.){   // v98.1548 · it is warm light that washes up through the body, not an explosion: a bloom on the ground, two ribbons round him, leaves and motes
  float H=u_h,me=1.-behindW,k=smoothstep(0.,.18,el)*(1.-smoothstep(1.35,2.1,el));
  vec2 q=px-floorAt;float up=-q.y/H;vec2 rv=px-(floorAt+vec2(0.,-H*.48));
  bg=bg*(1.+vec3(.50,.62,.30)*bell(rv/(H*vec2(1.1,.95)))*exp(-el*2.4));
  sum+=HOT*bell(rv/(H*.24))*exp(-el*9.)*.55+MID*bell(rv/(H*vec2(.50,.62)))*exp(-el*4.2)*.42;
  // the bloom on the ground opens
  vec2 fp=q/(H*vec2(1.,.42));float r=length(fp),R=.16+.36*(1.-exp(-el*4.)),pa=atan(fp.y,fp.x);
  float gn=fbm(vec3(fp*4.6+sdd,el*.7)),petal=.5+.5*cos(pa*8.+sin(el)*.5+r*5.);
  float ring=exp(-pow((r-R*(.80+.26*petal)+(gn-.5)*.16)/(.055+.05*gn),2.));
  sum+=(ramp(.45+.4*gn)*ring*(.10+1.4*gn*gn)+DEEP*1.3*exp(-r*r/(R*R*1.3))*(.6+.8*gn))*k*farB;
  // a wash of light climbs the body, a rim stays for a while
  float front=el*1.45-.12,wash=exp(-pow((up-front+(gn-.5)*.16)/.15,2.));
  sum+=ramp(.62)*wash*me*(1.-smoothstep(.75,1.,el))*.95;
  if(me>.02){float rim=me*(1.-around(px,H*.030));sum+=ramp(.60)*max(0.,rim)*smoothstep(.12,.5,el)*(1.-smoothstep(1.2,1.9,el))*.85;}
  // two ribbons wind up round him, soft like breath
  if(up>-.06&&up<1.35)for(int j=0;j<2;j++){
   float fj=float(j),ph=up*6.4-el*3.6+fj*3.1416+sdd,amp=H*(.33-.12*up),cx=sin(ph)*amp,dep=cos(ph);
   float slope=dep*amp*6.4/H,dd=abs(q.x-cx)/sqrt(1.+slope*slope),rn=fbm(vec3(up*5.-el*2.2,fj*4.+sdd,el*.5));
   float seen=smoothstep(front-1.15,front-.35,up)*(1.-smoothstep(front-.05,front+.10,up))*smoothstep(-.06,.05,up)*(1.-smoothstep(1.0,1.32,up));
   float w=H*(.012+.030*rn),rb=exp(-dd*dd/(w*w))+.30*exp(-dd*dd/(w*w*9.));
   sum+=ramp(.42+.5*rn)*rb*seen*k*(dep<0.?behindW*.65:1.)*.95;
  }
  // leaves
  for(int i=0;i<9;i++){
   float fi=float(i),a=el-.05-hash(fi+3.)*.75,life=.95+hash(fi+5.)*.5;if(a<0.||a>life)continue;float u=a/life,ph=fi*2.4+a*2.6;
   vec2 c=vec2(sin(ph)*H*(.30+.14*hash(fi+8.)),-H*(.04+u*(.75+.45*hash(fi+9.)))+cos(ph)*H*.05);
   vec2 d=rot(sin(a*3.2+fi)*1.1+fi)*(q-c)/(H*(.026+.014*hash(fi+11.)));d.y/=max(.28,abs(cos(a*3.7+fi)));
   float leaf=1.-smoothstep(.78,1.,abs(d.y)/max(.02,.42*(1.-d.x*d.x))+step(1.,abs(d.x))*2.),vein=exp(-abs(d.y)*16.);
   float o=leaf*smoothstep(0.,.12,u)*(1.-smoothstep(.65,1.,u))*(cos(ph)<0.?behindW:1.);
   vec3 lc=mix(vec3(.30,.62,.16),vec3(.80,1.02,.38),step(0.,d.y)*.55+vein*.4+.25*hash(fi+14.));
   wc=mix(wc,lc,o);wa=max(wa,o);sum+=MID*bell((q-c)/(H*.055))*.16*(1.-u);
  }
  for(int i=0;i<24;i++){
   float fi=float(i),a=el-hash(fi+60.)*1.0,life=.7+hash(fi+61.)*.7;if(a<0.||a>life)continue;float u=a/life,an=hash(fi+64.)*6.283;
   vec2 c=vec2(cos(an)*H*(.14+.28*hash(fi+62.))+sin(a*4.+fi)*H*.03,sin(an)*H*.10-u*H*(.55+.65*hash(fi+63.)));
   vec2 d=(q-c)/(H*(.007+.007*hash(fi+66.)));sum+=ramp(.92-.4*u)*(bell(d)+.13*bell(d*.27))*sin(u*3.14159)*1.35*(sin(an)<0.?behindW:1.);
  }
 }
 vec3 color=bg+sum;
 color=mix(color,wc+sum*.45,wa);
 color=color*(1.-mistA)+mistC;
 color=color/(vec3(1.)+max(color-bg0,0.)*.43);
 vec2 ed=min(v_uv,1.-v_uv)*u_size;color=mix(bg0,color,smoothstep(0.,110.,min(ed.x,ed.y)));
 gl_FragColor=vec4(color,1.);
}
`;
  /* v98.1548 · FASTER CAST like fire and water: gather .18–.90 → 0–.42 s, the way to the target .90–1.05 → .42–.66 s, then normal speed. Contact .66 s (was 1.05) */
  const CAST = .42, REAL_HIT = .66, clock = r => r < CAST ? .18 + r / CAST * .72 : r < REAL_HIT ? .90 + (r - CAST) / (REAL_HIT - CAST) * .15 : 1.05 + r - REAL_HIT;
  const HIT = 1.05, LIFE = 2900, SIZE = .40, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  let P = null;
  const prog = () => P || (P = root.VfxGL?.make({ frag: FRAG }));
  function draw(g, e, t01, p, a, cw) {
    const pr = prog(); if (!pr) return false; a = a || p;
    const low = root.BattlePolish?.quality === 'low', s = cw / 217, t = clock(clamp(t01) * LIFE / 1000);
    const C = root.VfxGL.palmOf(e, a, cw), T = { x: p.x, y: p.y - cw * .65 };
    return pr.draw(g, { t, s, caster: C, feet: e.feet || a, target: T, pad: { l: 400, r: 420, t: 400, b: 340 }, mask: e.maskCv, res: low ? .8 : 1.5, u: { u_h: (e.h || cw * 1.04 * (e.scale || 1)) / s, u_hit: HIT, u_blastScale: SIZE * (e.scale || 1), u_seed: (((e.seed || 7) * 0.6180339) % 1 + 1) % 1 } });
  }
  root.HealGL = { draw, ready: () => !!prog()?.ready(), TIMING: { cast: CAST * 1000, life: LIFE, hit: Math.round(REAL_HIT * 1000) } };
})(globalThis);
