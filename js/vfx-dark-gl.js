/* v98.1241 · DARK GL — built by tools/gen-gl-spells.py on the pattern of the finished WebGL spells (charge · lens · flare · seal → delivery → strike: flash, rays, refraction → the element's own burst → the end).
   The target hides the parts of the effect that are behind it (u_mask), every cast differs a little (u_seed). Sound: assets/audio/sfx/vfx/dark.mp3 (tools/synth-vfx-sounds.py) on the same clock.
   DarkGL.draw(g, e, t01, p, a, cw) · TIMING = {life, hit} ms */
(function (root) {
  'use strict';
  const FRAG = `precision highp float;
#define SEAL_A vec3(.9,.3,1.6)
#define SEAL_B vec3(1.8,.7,2.6)
#define SEAL_C vec3(.25,.04,.4)
#define CB_L vec3(.42,.2,.62)
#define CB_M vec3(.18,.07,.3)
#define CB_D vec3(.05,.02,.09)
#define CB_GLOW vec3(1.2,.2,1.8)
#define CB_RIDGE vec3(1.0,.35,1.6)
#define LENS1 vec3(.25,.05,.35)
#define LENS2 vec3(1.6,.6,2.4)
#define RAY vec3(2.4,.8,3.6)
#define CORE vec3(4.,2.4,5.4)
#define MOTE vec3(2.2,.8,3.4)
#define REL vec3(3.4,1.4,4.6)
#define FLASH vec3(4.6,2.8,6.4)
#define GLOW vec3(.9,.25,1.4)
#define STREAK vec3(2.6,1.,3.6)
#define FLASHR 85.
#define BOUNCE vec3(.4,.1,.7)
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
 if(charge>.5){   // the darkness gathering: the picture around the palm turns and dims
  vec2 d=px-caster;float r=length(d),R=40.+ch*50.;
  if(r<R*1.5){float tw=ch*2.4*exp(-r/(R*.5));vec2 dd=rot(tw)*d;bg=texture2D(u_bg,v_uv+(dd-d)*vec2(1.,-1.)/u_size).rgb;bg*=1.-.6*ch*exp(-r*r/(R*R*.3));}
 }
 // DELIVERY: a black orb ringed with violet, bending the scene around it, trailing smoke and tendrils
 if(t>=.90&&t<u_hit+.05){
  float f=sat((t-.90)/max(.05,u_hit-.90)),age=t-.90,gone=1.-smoothstep(u_hit-.01,u_hit+.05,t);
  vec2 center=mix(caster,target,f),rel=px-center;float Rb=40.*sk,lq=length(rel)/Rb;
  if(lq<2.2){
   vec2 nrm=rel/max(length(rel),1.);float lens=exp(-pow((lq-1.15)/.35,2.))*14.+(lq<1.?10.*lq:0.);
   bg=texture2D(u_bg,v_uv+nrm*vec2(1.,-1.)*lens/u_size*gone).rgb;
   float body=1.-smoothstep(.86,1.02,lq+(fbm(vec3(rel*.06,age*6.))-.5)*.25);
   wc=mix(wc,vec3(.02,0.,.04)+vec3(.3,.05,.5)*pow(fbm(vec3(rel*.05,age*3.)),3.),body*gone);wa=max(wa,body*gone);
   sum+=vec3(1.6,.5,2.6)*exp(-pow((lq-1.)/.08,2.))*gone*(.6+.4*fbm(vec3(rel*.1,age*8.)))+vec3(.5,.1,.9)*exp(-pow(max(0.,lq-1.),2.)*3.)*gone*.6;
  }
  float bk=dot(-rel,dir),sd2=dot(rel,nor);
  if(bk>0.&&bk<300.*sk&&abs(sd2)<90.*sk){
   float k=bk/(300.*sk),n=fbm(vec3(bk*.035-age*9.,sd2*.06,age*.7));
   float sm=exp(-pow(sd2/((24.+60.*k)*sk),2.))*(1.-k)*smoothstep(.35,.72,n);
   mistC+=(1.-mistA)*sm*.55*vec3(.12,.04,.18);mistA+=(1.-mistA)*sm*.55*gone;
   for(int i=0;i<4;i++){float j=float(i),yy=(j-1.5)*12.*sk*(1.+k*2.)+sin(bk*.05-age*30.+j*2.)*10.*sk*k;sum+=vec3(1.,.3,1.6)*exp(-pow((sd2-yy)/(1.2*sk+k*2.),2.))*(1.-k)*gone*.5;}
  }
 }
 if(el>=0.&&el<.14){   // implosion: everything is pulled in for a breath before the burst
  vec2 rv=px-target;float rr=length(rv);float pull=exp(-rr/(160.*sk))*sin(el/.14*3.14159)*18.;
  bg=texture2D(u_bg,v_uv+rv/max(rr,1.)*vec2(1.,-1.)*pull*sk/u_size).rgb*(1.-.4*sin(el/.14*3.14159));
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
  float grow=1.-exp(-el*10.),back=smoothstep(1.05,1.6,el);
  // the shadow pool spreading under the target, the scene going dim around it
  vec2 fp=(px-floorAt)/vec2(1.,.33);float fr=length(fp),Rp=(60.+170.*(1.-exp(-el*4.)))*sk*(1.-.4*back);
  float pool=1.-smoothstep(.75,1.,fr/(Rp*(1.+.35*(fbm(vec3(px*.02,el*.4))-.5))));
  bg*=1.-pool*.7*farB;sum+=vec3(.8,.2,1.4)*exp(-pow((fr/Rp-.92)/.06,2.))*farB*.6*(1.-back);
  vec2 vq=(px-target)/(vec2(260.,210.)*sk);bg*=1.-.45*exp(-dot(vq,vq))*exp(-el*.6)*(1.-smoothstep(2.,3.,el));
  // claws of shadow tear out of the floor, curl, and sink back at the end
  if(abs(px.x-target.x)<340.*sk&&px.y>target.y-320.*sk&&px.y<floorAt.y+50.*sk){
   for(int k=0;k<10;k++){
    float j=float(k),sd=(hash(j+sdd*1.7+3.)-.5)*2.,side=sign(sd+.0001);
    vec2 root=floorAt+vec2(sd*(30.+hash(j+5.)*60.)*sk,(hash(j+7.)-.5)*30.*sk);
    float H=(110.+hash(j+9.+sdd)*150.)*sk*grow*(1.-back),reach=(30.+hash(j+11.)*80.)*sk;
    if(H<4.)continue;
    vec2 p1=root+vec2(side*reach*.2,-H*.9),p2=root+vec2(side*reach,-H*1.05);
    vec2 bd=bezDist(px,root,p1,p2);float wdk=mix(16.,1.5,pow(bd.y,.7))*sk;
    float e=bd.x/wdk;if(e<1.2){
     float a2=(1.-smoothstep(.8,1.,e));float bk=root.y<floorAt.y?behindW:1.;
     vec3 col=mix(vec3(.04,.01,.07),vec3(.2,.06,.32),bd.y)+vec3(1.5,.45,2.4)*exp(-pow((e-.85)/.1,2.));
     wc=mix(wc,col,a2*.95*bk);wa=max(wa,a2*.95*bk);
    }
   }
  }
  for(int k=0;k<36;k++){   // violet sparks thrown out
   float fi=float(k),a=el-hash(fi+4.)*.05,life=.3+hash(fi+31.)*.7;if(a<0.||a>=life)continue;
   float ang=fi*2.39996+sdd,sp=(150.+hash(fi+21.)*360.)*sk;vec2 vel=vec2(cos(ang),sin(ang)*.7-.3)*sp;
   vec2 c=target+vel*(1.-exp(-a*3.))/3.+vec2(0.,90.*sk*a*a);
   sum+=vec3(2.,.6,3.)*sparkle(px,c,1.4+hash(fi)*1.2)*(1.-a/life)*.8;
  }
 }
 if(el>0.&&el<0.+.5+1.4+.9&&abs(px.x-target.x)<300.*sk&&px.y>target.y-280.*sk&&px.y<floorAt.y+50.*sk){
  for(int k=0;k<16;k++){
   float fi=float(k),born=0.+hash(fi+12.+sdd)*.5,a=el-born,life=1.4+hash(fi+27.)*.8;
   if(a<0.||a>life)continue;
   float ang=hash(fi+31.+sdd)*6.2832;
   vec2 c=floorAt+vec2(cos(ang)*70.*sk*(.3+a),sin(ang)*70.*.3*sk*(.3+a)-a*60.*sk);
   vec2 qq=(px-c)/(vec2(24.+a*40.,24.*.75+a*40.*.8)*sk);
   if(length(qq)<1.6){
    float n=fbm(vec3(qq*2.1,fi*1.3-t*.4)),shape=1.-length(qq)+(n-.5)*.5;
    float o=smoothstep(-.1,.7,shape)*sin(a/life*3.14159)*.5*(c.y<floorAt.y-4.?behindW:1.);
    mistC+=(1.-mistA)*o*mix(vec3(.06,.02,.09),vec3(.20,.10,.28),n);mistA+=(1.-mistA)*o;
   }
  }
 }
 if(el>1.1&&el<1.1+.4+1.2+.9&&abs(px.x-target.x)<300.*sk&&px.y>target.y-280.*sk&&px.y<floorAt.y+50.*sk){
  for(int k=0;k<10;k++){
   float fi=float(k),born=1.1+hash(fi+12.+sdd)*.4,a=el-born,life=1.2+hash(fi+27.)*.8;
   if(a<0.||a>life)continue;
   float ang=hash(fi+31.+sdd)*6.2832;
   vec2 c=floorAt+vec2(cos(ang)*40.*sk*(.3+a),sin(ang)*40.*.3*sk*(.3+a)-a*90.*sk);
   vec2 qq=(px-c)/(vec2(16.+a*26.,16.*.75+a*26.*.8)*sk);
   if(length(qq)<1.6){
    float n=fbm(vec3(qq*2.1,fi*1.3-t*.4)),shape=1.-length(qq)+(n-.5)*.5;
    float o=smoothstep(-.1,.7,shape)*sin(a/life*3.14159)*.4*(c.y<floorAt.y-4.?behindW:1.);
    mistC+=(1.-mistA)*o*mix(vec3(.10,.04,.15),vec3(.30,.16,.40),n);mistA+=(1.-mistA)*o;
   }
  }
 }
 vec3 color=bg+sum;
 color=mix(color,wc+sum*.55,wa);
 color=color*(1.-mistA)+mistC;
 color=color/(vec3(1.)+max(color-bg0,0.)*.43);
 vec2 ed=min(v_uv,1.-v_uv)*u_size;color=mix(bg0,color,smoothstep(0.,110.,min(ed.x,ed.y)));
 gl_FragColor=vec4(color,1.);
}
`;
  const HIT = 1.25, LIFE = 4200, SIZE = .40, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  let P = null;
  const prog = () => P || (P = root.VfxGL?.make({ frag: FRAG }));
  function draw(g, e, t01, p, a, cw) {
    const pr = prog(); if (!pr) return false; a = a || p;
    const low = root.BattlePolish?.quality === 'low', s = cw / 217, t = clamp(t01) * LIFE / 1000;
    const C = root.VfxGL.palmOf(e, a, cw), T = { x: p.x, y: p.y - cw * .65 };
    return pr.draw(g, { t, s, caster: C, feet: e.feet || a, target: T, pad: { l: 440, r: 480, t: 420, b: 340 }, mask: e.maskCv, res: low ? .8 : 1.5, u: { u_hit: HIT, u_blastScale: SIZE * (e.scale || 1), u_seed: (((e.seed || 7) * 0.6180339) % 1 + 1) % 1 } });
  }
  root.DarkGL = { draw, ready: () => !!prog()?.ready(), TIMING: { life: LIFE, hit: Math.round(HIT * 1000) } };
})(globalThis);
