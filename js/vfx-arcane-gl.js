/* v98.1241 · ARCANE GL — built by tools/gen-gl-spells.py on the pattern of the finished WebGL spells (charge · lens · flare · seal → delivery → strike: flash, rays, refraction → the element's own burst → the end).
   The target hides the parts of the effect that are behind it (u_mask), every cast differs a little (u_seed). Sound: assets/audio/sfx/vfx/arcane.mp3 (tools/synth-vfx-sounds.py) on the same clock.
   ArcaneGL.draw(g, e, t01, p, a, cw) · TIMING = {life, hit} ms */
(function (root) {
  'use strict';
  const FRAG = `precision highp float;
#define SEAL_A vec3(1.6,.6,2.2)
#define SEAL_B vec3(2.6,1.6,3.6)
#define SEAL_C vec3(.35,.08,.5)
#define CB_L vec3(1.05,.8,1.25)
#define CB_M vec3(.62,.36,.95)
#define CB_D vec3(.28,.12,.55)
#define CB_GLOW vec3(0.)
#define CB_RIDGE vec3(1.6,1.1,2.2)
#define LENS1 vec3(.3,.1,.4)
#define LENS2 vec3(2.,1.2,2.8)
#define RAY vec3(3.6,2.,5.)
#define CORE vec3(6.,4.6,7.)
#define MOTE vec3(2.8,1.6,4.)
#define REL vec3(4.4,2.8,5.6)
#define FLASH vec3(8.,6.,10.)
#define GLOW vec3(1.4,.6,2.)
#define STREAK vec3(3.6,2.4,5.)
#define FLASHR 100.
#define BOUNCE vec3(.7,.4,1.1)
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
 if(charge>.5){   // rune rings turning around the palm
  for(int k=0;k<3;k++){
   float kf=float(k),tilt=.3+kf*.25,spin=t*(1.4+kf*.7)*(mod(kf,2.)<.5?1.:-1.);
   vec2 q=rot(kf*1.1)*(px-caster);q.y/=tilt;float rr=length(q),R=(26.+kf*12.)*(.4+ch*.8);
   float an=atan(q.y,q.x)+spin,tick=step(.55,fract(an*24./6.2832));
   sum+=vec3(2.,1.1,3.)*exp(-pow((rr-R)/1.4,2.))*(.4+.6*tick)*ch*smoothstep(.18,.34,t)*(q.y<0.?.6:1.);
  }
 }
 // DELIVERY: three homing missiles of light on curving paths, arriving one after another
 if(t>=.90&&el<.15){
  for(int k=0;k<3;k++){
   float kf=float(k),f=sat((t-.90-kf*.05)/max(.05,u_hit-1.0)),side=(kf-1.)*1.2+(hash(kf+sdd)-.5)*.5;
   vec2 p1=mix(caster,target,.45)+nor*side*90.*sk+vec2(0.,-60.*sk);
   if(f<=0.||f>=1.)continue;
   vec2 head=bez(caster,p1,target,f);
   vec2 bd=bezDist(px,caster,p1,target);
   float tail=sat(1.-(f-bd.y)/.35)*step(bd.y,f);
   sum+=vec3(2.,1.,3.)*exp(-bd.x*bd.x/(5.*sk*sk+1.))*tail*.8+vec3(.8,.4,1.4)*exp(-bd.x/(10.*sk))*tail*.4;
   sum+=vec3(6.,4.6,8.)*sparkle(px,head,6.*sk+1.)+vec3(2.,1.,3.)*bell((px-head)/(26.*sk));
  }
 }

 if(el>=0.){   // the common strike: flash, an anamorphic streak, rays, a refractive ring, light on the scene
  vec2 c0=target+vec2(0.,6.*sk),rv=px-c0;float rr=length(rv),an=atan(rv.y,rv.x);
  vec2 q=(px-c0)/vec2(FLASHR*sk,FLASHR*.86*sk);
  float white=1.-smoothstep(.45,1.15,length(q)+(fbm(vec3(q*3.8,el*4.))-.5)*.4);
  sum+=FLASH*white*exp(-el*20.)+GLOW*bell(q*.6)*exp(-el*5.5);
  sum+=STREAK*exp(-abs(rv.y)/(3.*sk)-abs(rv.x)/(170.*sk))*exp(-el*6.5)*.8;
  float rays=pow(sat(fbm(vec3(cos(an)*2.8,sin(an)*2.8,floor(el*20.)*.7))*1.6-.25),2.);
  sum+=RAY*rays*exp(-rr/(140.*sk))*exp(-el*4.8)*.8;
  if(el<.6){
   float Rs=sk*(30.+190.*(1.-exp(-el*7.))),e2=(rr-Rs)/(sk*15.),pressure=exp(-e2*e2)*exp(-el*4.);
   vec2 nrm=rv/max(rr,1.);vec2 deflect=vec2(nrm.x,-nrm.y)*pressure*22.*sk/u_size;
   bg=vec3(texture2D(u_bg,v_uv-deflect*1.25).r,texture2D(u_bg,v_uv-deflect).g,texture2D(u_bg,v_uv-deflect*.75).b);
   sum+=GLOW*pressure*(.4+.6*pow(abs(dot(nrm,vec2(.81,-.58))),3.))*.6;
  }
  vec2 lq=(px-target-vec2(0.,40.*sk))/(vec2(320.,240.)*sk);
  float light=bell(lq)*(.8*exp(-el*5.)+.2*exp(-el*2.));
  bg=bg*(1.+BOUNCE*light);
 }

 if(el>=0.){
  vec2 c0=target+vec2(0.,6.*sk);
  float collapse=smoothstep(1.,1.35,el);
  // tilted rune rings expanding out of the strike, then collapsing back into a last pop
  for(int k=0;k<3;k++){
   float kf=float(k),tilt=.34+kf*.14;vec2 q=rot((kf-1.)*.45+sdd)*(px-c0);q.y/=tilt;
   float R=(70.+kf*45.)*sk*(1.-exp(-el*(6.-kf)))*(1.-.92*collapse);float rr=length(q);
   float an=atan(q.y,q.x)+el*(1.2-kf*.4),tick=step(.5,fract(an*30./6.2832));
   float ring=exp(-pow((rr-R)/(2.2*sk+.4),2.))*(.45+.55*tick)+exp(-pow((rr-R*.9)/(1.2*sk+.3),2.))*.4;
   sum+=vec3(2.4,1.4,3.6)*ring*(1.-smoothstep(1.6,2.4,el))*(q.y<0.?behindW:1.);
  }
  sum+=vec3(7.,5.,9.)*sparkle(px,c0,14.*sk)*exp(-pow((el-1.36)/.06,2.))*1.2;
  // a hexagram under the target
  vec2 gd=px-floorAt;if(abs(gd.x)<130.*sk&&abs(gd.y)<60.*sk){vec2 q=gd/vec2(1.,.34);float r=90.*sk;if(length(q)<r+12.){vec2 s=vec2(.25,.25/.34);sum+=(seal(q+s,r,t)+seal(q-s,r,t))*.5*smoothstep(0.,.2,el)*(1.-smoothstep(1.5,2.3,el))*farB;}}
  // shards of crystal light thrown out, sparkles spiralling up
  if(el<1.6){for(int k=0;k<22;k++){float fi=float(k),a=el-hash(fi+4.)*.03,life=.5+hash(fi+31.)*.8;if(a<0.||a>=life)continue;
   float ang=fi*2.39996+sdd,sp=(140.+hash(fi+21.)*320.)*sk;vec2 vel=vec2(cos(ang),sin(ang)*.7-.25)*sp;
   vec2 c=c0+vel*(1.-exp(-a*2.6))/2.6+vec2(0.,.5*300.*sk*a*a);
   vec4 s=crystalB(px,c,fi*1.7+a*7.,(8.+hash(fi+2.)*10.)*sk,(3.+hash(fi+3.)*2.6)*sk,fi);float fd=1.-a/life*.6;wc=mix(wc,s.rgb,s.a*fd);wa=max(wa,s.a*fd);}}
  for(int k=0;k<36;k++){float fi=float(k),a=el-hash(fi+60.)*1.2,life=.9+hash(fi+61.)*.6;if(a<0.||a>life)continue;
   float ph=fi*2.4+a*6.;vec2 c=c0+vec2(cos(ph)*(30.+a*60.)*sk,-a*(80.+hash(fi+62.)*80.)*sk+sin(ph)*10.*sk);
   sum+=vec3(3.,2.,4.4)*sparkle(px,c,1.5+hash(fi+63.))*(1.-a/life)*.8*(sin(ph)<0.?behindW:1.);}
 }
 vec3 color=bg+sum;
 color=mix(color,wc+sum*.55,wa);
 color=color*(1.-mistA)+mistC;
 color=color/(vec3(1.)+max(color-bg0,0.)*.43);
 vec2 ed=min(v_uv,1.-v_uv)*u_size;color=mix(bg0,color,smoothstep(0.,110.,min(ed.x,ed.y)));
 gl_FragColor=vec4(color,1.);
}
`;
  const HIT = 1.15, LIFE = 3800, SIZE = .40, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  let P = null;
  const prog = () => P || (P = root.VfxGL?.make({ frag: FRAG }));
  function draw(g, e, t01, p, a, cw) {
    const pr = prog(); if (!pr) return false; a = a || p;
    const low = root.BattlePolish?.quality === 'low', s = cw / 217, t = clamp(t01) * LIFE / 1000;
    const C = root.VfxGL.palmOf(e, a, cw), T = { x: p.x, y: p.y - cw * .65 };
    return pr.draw(g, { t, s, caster: C, feet: e.feet || a, target: T, pad: { l: 440, r: 480, t: 420, b: 340 }, mask: e.maskCv, res: low ? .8 : 1.5, u: { u_hit: HIT, u_blastScale: SIZE * (e.scale || 1), u_seed: (((e.seed || 7) * 0.6180339) % 1 + 1) % 1 } });
  }
  root.ArcaneGL = { draw, ready: () => !!prog()?.ready(), TIMING: { life: LIFE, hit: Math.round(HIT * 1000) } };
})(globalThis);
