/* v98.1545 · the six weapons redrawn (owner 22 Dec 2026: the same standard as the fire, water and lightning): sword · knife / claw · blunt · spear · rapier · arrow each have their own path and their own hit. Edited here by hand: tools/gen-gl-melee.py no longer matches this file.
   v98.1257 · MELEE / IMPACT / DEATH in WebGL — built by tools/gen-gl-melee.py with the same tools and finish as the WebGL spells (flash · streak · refraction · sparks · the target hides what is behind it · u_seed).
   MeleeGL.draw(g, e, t01, p, a, cw) for sword · knife · blunt · spear · rapier · arrow · shield · parry  (MeleeGL.timing(kind) → {life, hit})
   ImpactGL.draw(...) for the hit impacts (e.tier: light / heavy / critical / finisher) · DeathGL.draw(...) for the death (the body dissolves into light: needs the target's silhouette, e.maskCv) */
(function (root) {
  'use strict';
  const FRAG_MELEE = `precision highp float;
uniform sampler2D u_mask;uniform float u_hasMask;
uniform sampler2D u_bg;uniform sampler2D u_noise;
uniform vec2 u_size;uniform vec2 u_off;uniform vec2 u_caster;uniform vec2 u_target;
uniform float u_dist;uniform float u_t;uniform float u_hit;uniform float u_blastScale;uniform float u_seed;uniform float u_kind;uniform float u_claw;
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
 return vec3(.25,.85,1.6)*(frame*.68+hexagram*1.20+accents*.56)+vec3(1.6,2.6,3.6)*(glyph*.89+nib*.62)+vec3(.04,.20,.52)*exp(-radial*.37);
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
 vec3 col=u<-.34?vec3(.55,.42,.30):u<.34?vec3(.80,.66,.48):vec3(.30,.22,.15);
 col*=.84+.28*(.5+.5*sin(f*7.+seed*9.+u*2.));
 float ridge=exp(-pow((abs(u)-.34)/.045,2.))*.7+exp(-pow((1.-abs(u))/.07,2.))*.8;
 float bevel=exp(-(cut-x)/(W*.12+.5))*.8;                                // glint along the cut top
 col+=vec3(1.3,1.8,2.3)*(ridge*.7+bevel);
 return vec4(col,a);
}
float sparkle(vec2 p,vec2 c,float r){vec2 d=(p-c)/r;return exp(-dot(d,d)*2.2)+.6*(exp(-abs(d.x)*3.-abs(d.y)*22.)+exp(-abs(d.y)*3.-abs(d.x)*22.));}

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 bez(vec2 a,vec2 b,vec2 c,float t){float u=1.-t;return u*u*a+2.*u*t*b+t*t*c;}
vec2 bezDist(vec2 p,vec2 a,vec2 b,vec2 c){float dmin=1e5,tt=0.;vec2 prev=a;for(int i=1;i<=12;i++){float f=float(i)/12.;vec2 pt=bez(a,b,c,f);vec2 d=pt-prev;float pr=clamp(dot(p-prev,d)/max(dot(d,d),.001),0.,1.);float dd=length(p-prev-d*pr);if(dd<dmin){dmin=dd;tt=(float(i-1)+pr)/12.;}prev=pt;}return vec2(dmin,tt);}
// a curved cut drawn across the body from one end to the other: L half length, bulge of the curve, rev 0..1 how far the blade has travelled, w the thickness in the middle
float slash(vec2 p,vec2 c,float ang,float L,float bulge,float rev,float w){
 mat2 r=rot(ang);vec2 a=c+r*vec2(-L,0.),b=c+r*vec2(L,0.),m=c+r*vec2(0.,bulge);
 vec2 bd=bezDist(p,a,m,b);float tt=bd.y;
 if(tt>rev)return 0.;
 float th=sin(tt*3.14159)*w+.6,trail=exp(-(rev-tt)*3.2);
 return exp(-bd.x*bd.x/(th*th*.5))*trail;
}
// a tapered arc swept from one end to the other: q in the arc's frame, R radius, rev 0..1 how much is revealed, w the thickness at the middle
float arc(vec2 q,float R,float span,float rev,float w){
 vec2 pc=q+vec2(0.,R*.92);float rr=length(pc),an=atan(pc.x,pc.y),u=an/span;
 if(abs(u)>1.)return 0.;
 float shown=smoothstep(-1.,-1.+2.*rev,u)*step(-1.,u);
 float lead=-1.+2.*rev;float trail=exp(-max(0.,lead-u)*1.6);   // the newest part is the brightest
 float th=(1.-abs(u))*w+.8,d=abs(rr-R);
 return exp(-d*d/(th*th*.5))*shown*trail;
}

// v98.1545 · THE EDGE'S PATH: a band of air cut open by a blade that turns round the pivot c. R = the radius of the edge, a0 = the angle it starts at, sw = how far it turns (signed), rev 0..1 = how far it has come,
// W = the depth of the band at its thickest, age = seconds since it passed. rgb = light, a = how much it covers. Streaks run along the turn and the band tears away from its tail.
vec4 sweep(vec2 p,vec2 c,float R,float a0,float sw,float rev,float W,float age,float sd,vec3 tint,float hot){
 vec2 d=p-c;float r=length(d);if(r>R+3.||r<R-W*1.05||rev<=0.)return vec4(0.);
 float am=a0+sw*.5,a=atan(d.y,d.x)-am;a=mod(a+3.14159,6.28318)-3.14159;
 float u=a/sw+.5;if(u<0.||u>rev)return vec4(0.);
 float w=W*pow(sin(3.14159*clamp(pow(u,1.25)*.94+.03,0.,1.)),.8)+.5,v=(R-r)/w;if(v>1.)return vec4(0.);
 float st=fbm(vec3(v*6.5+sd,u*2.6-age*2.,sd*3.1)),lead=1.-smoothstep(rev-.05,rev,u),tail=exp(-(rev-u)*1.7);
 float rim=smoothstep(-3./w,0.,v)*exp(-max(v,0.)*w/3.2);
 float band=step(0.,v)*pow(1.-v,1.3)*(.25+1.1*smoothstep(.30,.66,st+(1.-v)*.18));
 float torn=smoothstep(age*6.5-.45,age*6.5-.10,st*.9+u*.55);
 float k=tail*torn*(1.-lead*0.)*smoothstep(0.,.10,u);
 return vec4((vec3(6.4,6.4,6.6)*rim*hot+tint*band*1.7)*k,band*k*exp(-age*7.));
}
// a thrust: a needle of light, sharp at the head, w wide, len long · x along the thrust, y across
vec3 lance(float x,float y,float head,float len,float w,float age,vec3 tint,float sd){
 float f=(head-x)/len;if(f<0.||f>1.)return vec3(0.);
 float ww=w*pow(f,.55)*pow(1.-f,.7)*1.9+.4,v=abs(y)/ww;if(v>2.6)return vec3(0.);
 float st=fbm(vec3(x*.020-age*6.,y*.32+sd,sd)),torn=smoothstep(age*7.-.35,age*7.,st+.45*(1.-f));
 return (vec3(6.,6.2,6.6)*exp(-v*v*7.)*(1.-f*.55)+tint*exp(-v*v*1.3)*(.35+1.2*smoothstep(.35,.65,st)))*torn;
}
vec3 spark(vec2 px,vec2 c0,vec2 vel,float a,float life,float drop,vec3 hotc,vec3 coolc,float fat){
 vec2 c=c0+vel*(1.-exp(-a*5.))/5.+vec2(0.,drop*a*a),tl=-vel*.022*exp(-a*5.);
 float u=sat(dot(px-c,tl)/max(.5,dot(tl,tl))),sd=length(px-c-tl*u);
 return mix(coolc,hotc,exp(-a*14.))*exp(-sd*sd/fat)*(1.-a/life);
}

void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size;
 float behindW=1.-texture2D(u_mask,v_uv).a*u_hasMask;
 float t=u_t,el=t-u_hit,K=u_kind;
 vec2 caster=u_caster,target=u_target,floorAt=target+vec2(0.,141.);
 float farB=(px.y<floorAt.y)?behindW:1.;
 vec3 bg=texture2D(u_bg,v_uv).rgb,bg0=bg,sum=vec3(0.),wc=vec3(0.);float wa=0.;
 float sk=sqrt(u_blastScale/.40),sdd=u_seed*43.7;
 vec2 dir=normalize(target-caster+vec2(.0001,0.)),nor=vec2(-dir.y,dir.x);
 vec2 c0=target,rv=px-c0;float rr=length(rv),an=atan(rv.y,rv.x);

 // power of the common strike for each weapon (0 sword · 1 knife · 2 blunt · 3 spear · 4 rapier · 5 arrow · 6 shield · 7 parry)
 float pw=K<6.5?0.:.9;   // v98.1545 · every weapon draws its own hit now; only the parry keeps the common one
 vec3 tint=K<2.5&&K>1.5?vec3(1.,.85,.6):vec3(1.,.95,.85);
 if(el>=0.&&pw>0.){
  vec2 q=rv/vec2(52.*sk*pw,46.*sk*pw);
  float white=1.-smoothstep(.4,1.1,length(q)+(fbm(vec3(q*4.,el*6.))-.5)*.4);
  sum+=vec3(7.,6.6,5.8)*tint*white*exp(-el*32.)+vec3(1.4,1.2,.9)*tint*bell(q*.55)*exp(-el*9.);
  float ang=K<3.5&&K>2.5?atan(dir.y,dir.x):.0;vec2 sq=rot(-ang)*rv;
  sum+=vec3(3.4,3.2,2.8)*tint*exp(-abs(sq.y)/(2.*sk)-abs(sq.x)/(110.*sk*pw))*exp(-el*12.)*.8*(K<.5?0.:1.);   // v98.1422 · no straight streak for the sword: a flat line read as a thrust (creator 4 Dec: "ฟันยังดูใกล้เคียงแทง")
  if(el<.3){float Rs=sk*pw*(18.+120.*(1.-exp(-el*12.))),e2=(rr-Rs)/(sk*10.),pr=exp(-e2*e2)*exp(-el*9.);
   vec2 nrm=rv/max(rr,1.);vec2 dfl=vec2(nrm.x,-nrm.y)*pr*14.*sk*pw/u_size;
   bg=vec3(texture2D(u_bg,v_uv-dfl*1.2).r,texture2D(u_bg,v_uv-dfl).g,texture2D(u_bg,v_uv-dfl*.8).b);sum+=vec3(.9,.85,.7)*tint*pr*.5;}
  for(int k=0;k<22;k++){   // sparks thrown along the blow
   float fi=float(k),a=el-hash(fi+4.)*.02,life=.12+hash(fi+31.)*.32;if(a<0.||a>=life)continue;
   float spread=K<2.5&&K>1.5?6.2832:2.2,base=atan(dir.y,dir.x);
   float ag=base+(hash(fi+sdd)-.5)*spread,sp=(160.+hash(fi+21.)*420.)*sk*pw;vec2 vel=vec2(cos(ag),sin(ag))*sp;
   vec2 c=c0+vel*(1.-exp(-a*5.))/5.+vec2(0.,160.*sk*a*a),tl=-vel*.02*exp(-a*5.);
   float u=sat(dot(px-c,tl)/max(.5,dot(tl,tl))),sd=length(px-c-tl*u);
   sum+=mix(vec3(3.,1.6,.5),vec3(5.,4.6,3.6),exp(-a*18.))*exp(-sd*sd/(1.+hash(fi)*1.6))*(1.-a/life)*1.1;
  }
 }
 float sx=dir.x<0.?-1.:1.,th=atan(dir.y,dir.x),D=length(target-caster),vary=hash(sdd)-.5;
 if(K<1.5&&!(K>.5)){   // SWORD: the blade turns round the hand that holds it: from above the shoulder, through the target, down past the knee
  float R=clamp(D+34.*sk,104.*sk,190.*sk),age=max(0.,el-.045);vec2 pv=target-dir*(R-30.*sk);
  float a0=th-sx*(1.85+vary*.3),sw=sx*2.75,rev=1.-pow(1.-sat((el+.085)/.14),1.7);
  vec4 b=sweep(px,pv,R,a0,sw,rev,62.*sk,age,sdd,vec3(1.05,1.15,1.35),1.);
  vec4 g=sweep(px,pv+dir*-5.*sk,R*.90,a0-sx*.10,sw*.96,rev*.94,34.*sk,age+.02,sdd+4.,vec3(1.1,.95,.65),.12);
  bg*=1.-.42*b.a;sum+=b.rgb+g.rgb*.6;
  if(el>=0.){   // the cut itself: a line of light across the body, along the edge's way
   vec2 tg=vec2(-dir.y,dir.x)*sx,q=vec2(dot(rv,tg),dot(rv,dir));float L=(60.+260.*min(el,.18))*sk,x=abs(q.x)/L;
   float bow=q.y+q.x*q.x/(R*2.);float w=(1.-x)*7.*sk*exp(-el*9.)+.3;
   if(x<1.)sum+=(vec3(7.,6.8,6.2)*exp(-bow*bow/(w*w))+vec3(1.9,1.2,.5)*exp(-abs(bow)/(w*3.)))*(1.-x)*exp(-el*8.);
   sum+=vec3(1.6,1.35,.95)*bell(rv/(66.*sk))*exp(-el*15.);
   for(int k=0;k<18;k++){float fi=float(k),a=el-hash(fi+4.)*.03,life=.14+hash(fi+31.)*.34;if(a<0.||a>=life)continue;
    vec2 v=normalize(tg*(.55+hash(fi+9.))+dir*(hash(fi+sdd)*1.1-.15))*(190.+hash(fi+21.)*430.)*sk;
    sum+=spark(px,c0+tg*(hash(fi+13.)-.5)*56.*sk,v,a,life,210.*sk,vec3(5.6,5.,3.8),vec3(3.,1.4,.4),1.3+hash(fi)*2.);}
  }
 }else if(K<1.5){   // KNIFE: two short crossing cuts close to the body · CLAW (a beast): three raking lines side by side
  if(u_claw<.5){
   for(int i=0;i<2;i++){float fi=float(i),s2=fi<.5?sx:-sx,e1=el-fi*.085,age=max(0.,e1-.03);
    float a1=th+(fi<.5?-.15:.2)+vary*.3;vec2 ax=vec2(cos(a1),sin(a1)),pv=c0-ax*60.*sk;
    float rev=1.-pow(1.-sat((e1+.045)/.075),1.6);
    vec4 b=sweep(px,pv,86.*sk,a1-s2*1.35,s2*2.5,rev,35.*sk,age*1.25,sdd+fi*5.,vec3(.95,1.15,1.35),.9);
    bg*=1.-.32*b.a;sum+=b.rgb;
    if(e1>=0.){vec2 tg=vec2(-ax.y,ax.x)*s2;float x=abs(dot(rv,tg))/(58.*sk),y=dot(rv,ax)-14.*sk+dot(rv,tg)*dot(rv,tg)/(110.*sk),w=(1.-x)*4.*sk*exp(-e1*11.)+.3;
     if(x<1.)sum+=vec3(6.4,6.4,6.4)*exp(-y*y/(w*w))*(1.-x)*exp(-e1*11.);
     for(int k=0;k<7;k++){float fk=float(k)+fi*20.,a=e1-hash(fk)*.02,life=.10+hash(fk+31.)*.2;if(a<0.||a>=life)continue;
      vec2 v=normalize(tg*(.6+hash(fk+9.))+ax*(hash(fk+sdd)*1.2-.3))*(150.+hash(fk+21.)*330.)*sk;
      sum+=spark(px,c0,v,a,life,160.*sk,vec3(5.,5.,4.6),vec3(2.4,1.6,.8),1.1+hash(fk)*1.2);}
    }
   }
   if(el>=0.)sum+=vec3(1.1,1.1,1.05)*bell(rv/(46.*sk))*exp(-el*17.);
  }else{
   float age=max(0.,el-.05);vec2 pv=c0-dir*104.*sk;
   for(int i=0;i<3;i++){float fi=float(i)-1.,rev=1.-pow(1.-sat((el+.06-abs(fi)*.012)/.10),1.6);
    vec4 b=sweep(px,pv+dir*fi*27.*sk,104.*sk,th-sx*(.86-abs(fi)*.12),sx*(1.62-abs(fi)*.22),rev,17.*sk,age*.8,sdd+fi*3.,vec3(1.9,.62,.34),.85);
    bg*=1.-.55*b.a;sum+=b.rgb;}
   if(el>=0.){sum+=vec3(1.5,.7,.4)*bell(rv/(60.*sk))*exp(-el*15.);
    for(int k=0;k<14;k++){float fi=float(k),a=el-hash(fi)*.03,life=.14+hash(fi+31.)*.28;if(a<0.||a>=life)continue;
     vec2 v=normalize(nor*sx*(.5+hash(fi+9.))+dir*(hash(fi+sdd)-.2))*(140.+hash(fi+21.)*330.)*sk;
     sum+=spark(px,c0+dir*(hash(fi+2.)-.5)*50.*sk,v,a,life,260.*sk,vec3(5.,3.4,2.4),vec3(2.4,.7,.3),1.3+hash(fi)*1.8);}}
  }
 }else if(K<2.5){   // BLUNT: a heavy head comes down, the hit bursts, the ground jumps: shock ring, cracks, dust, stones
  {float R=clamp(D+20.*sk,100.*sk,180.*sk),rev=pow(sat((el+.10)/.10),1.5);vec2 pv=target-dir*(R-24.*sk);
   if(u_claw<.5){   // a monster's body blow has no hammer to leave an arc
   vec4 b=sweep(px,pv,R,th-sx*2.05,sx*2.15,rev,74.*sk,max(0.,el)*1.6,sdd,vec3(1.15,.95,.66),.35);bg*=1.-.40*b.a;sum+=b.rgb*.8;}}
  if(el>=0.){
   vec2 h=target+vec2(0.,22.*sk),hv=px-h;float hr=length(hv),ha=atan(hv.y,hv.x);
   float spk=n3(vec3(cos(ha)*3.4+sdd,sin(ha)*3.4,2.))*.75+n3(vec3(cos(ha)*8.+sdd,sin(ha)*8.,7.))*.5;
   float len=(34.+150.*spk*spk)*sk*(1.-exp(-el*38.)),star=1.-smoothstep(len*.45,len,hr);
   sum+=(vec3(6.8,5.6,3.8)*star+vec3(2.4,1.2,.35)*(1.-smoothstep(len*.7,len*1.35,hr)))*exp(-el*17.)+vec3(1.5,1.,.5)*bell(hv/(92.*sk))*exp(-el*9.);
   if(el<.35){float Rs=sk*(24.+185.*(1.-exp(-el*11.))),e2=(hr-Rs)/(sk*15.),pr=exp(-e2*e2)*exp(-el*8.);vec2 nrm=hv/max(hr,1.),dfl=vec2(nrm.x,-nrm.y)*pr*24.*sk/u_size;
    bg=vec3(texture2D(u_bg,v_uv-dfl*1.2).r,texture2D(u_bg,v_uv-dfl).g,texture2D(u_bg,v_uv-dfl*.8).b);sum+=vec3(1.,.85,.6)*pr*.35;}
   vec2 fp=(px-floorAt)/vec2(1.,.36);float fr=length(fp),fa=atan(fp.y,fp.x),grow=1.-exp(-el*13.),out1=1.-smoothstep(.45,.88,el);
   float Rg=sk*(24.+175.*(1.-exp(-el*7.)));sum+=vec3(1.7,1.35,.85)*exp(-pow((fr-Rg)/(7.*sk+el*22.*sk),2.))*exp(-el*6.)*farB;
   vec2 wq=fp+(vec2(n3(vec3(fp*.045,sdd)),n3(vec3(fp*.045,sdd+9.)))-.5)*34.*sk;float crack=0.;
   for(int k=0;k<7;k++){float kf=float(k),ag=kf*.8976+hash(kf+sdd)*.6;vec2 e=vec2(cos(ag),sin(ag))*(58.+hash(kf+3.)*72.)*sk*grow;
    float l=sat(dot(wq,e)/max(dot(e,e),1.)),d=length(wq-e*l),w=(1.-l)*4.2*sk+.35;crack=max(crack,(1.-smoothstep(w*.5,w+.8,d)));}
   bg*=1.-crack*.72*farB*out1;sum+=vec3(1.8,.75,.18)*crack*exp(-el*9.)*farB;
   for(int k=0;k<11;k++){   // dust: puffs that roll outwards along the ground, swell and thin
    float fi=float(k),ag=fi*.5712+hash(fi+sdd)*.5,sp=(62.+hash(fi+5.)*80.)*sk,rad=(17.+hash(fi+7.)*13.+el*74.)*sk;
    vec2 c=floorAt+vec2(cos(ag),sin(ag)*.36)*sp*(1.-exp(-el*5.5))*1.25+vec2(0.,-(6.+el*34.)*sk);vec2 q=(px-c)/vec2(rad,rad*.72);float l=length(q);
    if(l<1.3){float n=fbm(vec3(q*1.5+fi*3.,el*1.6+fi)),den=smoothstep(1.15,.25,l+(n-.5)*1.1)*smoothstep(0.,.06,el)*(1.-smoothstep(.30,.80,el));
     vec3 dc=mix(vec3(.40,.34,.27),vec3(.84,.77,.65),sat(n*1.3-q.y*.35));float al=den*.50*(sin(ag)<0.?behindW:1.);bg=mix(bg,dc,al);}}
   for(int k=0;k<14;k++){float fi=float(k),a=el-hash(fi+4.)*.03,life=.38+hash(fi+31.)*.42;if(a<0.||a>=life)continue;
    float ag=fi*2.39996+sdd,sp=(90.+hash(fi+21.)*210.)*sk;vec2 vel=vec2(cos(ag)*sp,-(130.+hash(fi+8.)*230.)*sk),c=floorAt+vec2(0.,-10.*sk)+vel*a+vec2(0.,430.*sk*a*a);
    vec4 b=crystalB(px,c,fi+a*7.,(5.+hash(fi+2.)*8.)*sk,(4.+hash(fi+3.)*4.)*sk,fi);float al=b.a*(1.-smoothstep(.6,1.,a/life));wc=mix(wc,b.rgb*vec3(.62,.58,.54),al);wa=max(wa,al);}
   for(int k=0;k<12;k++){float fi=float(k)+50.,a=el-hash(fi)*.02,life=.12+hash(fi+31.)*.26;if(a<0.||a>=life)continue;float ag=fi*2.39996;
    sum+=spark(px,h,vec2(cos(ag),sin(ag)*.8-.2)*(210.+hash(fi+21.)*380.)*sk,a,life,240.*sk,vec3(5.8,4.4,2.4),vec3(3.,1.1,.2),1.5+hash(fi)*2.);}
  }
 }else if(K<3.5){   // SPEAR: one drive from the hands through the body, the air drilled open round it, out at the back
  vec2 g=px-caster;float x=dot(g,dir),y=dot(g,nor),rev=1.-pow(1.-sat((el+.065)/.09),2.),head=mix(D*.25,D+96.*sk,rev),age=max(0.,el-.03),fd=exp(-age*5.);
  vec3 b=lance(x,y,head,(96.+D*.8)*sk,13.*sk,age,vec3(1.0,1.2,1.5),sdd);bg*=1.-.25*sat(b.b*.25);sum+=b*fd;
  float f=(head-x)/(150.*sk);
  if(f>0.&&f<1.){   // the corkscrew: two strands winding round the shaft, the far side dimmer
   for(int i=0;i<2;i++){float ph=x*.075/sk-el*34.+float(i)*3.14159,rad=(7.+25.*f+age*70.)*sk*smoothstep(0.,.12,f),yy=y-sin(ph)*rad,w=1.7*sk+.4;
    sum+=vec3(1.5,1.8,2.2)*exp(-yy*yy/(w*w*2.))*(.35+.65*step(0.,cos(ph)))*(1.-f)*exp(-age*10.)*.9;}
  }
  if(el>=0.){vec2 l=vec2(dot(rv,dir),dot(rv,nor));
   for(int i=0;i<2;i++){float fi=float(i),e1=el-fi*.045;if(e1<0.)continue;float xx=(16.+fi*46.)*sk+e1*120.*sk,Rr=(17.+fi*6.+190.*e1)*sk;vec2 q=(l-vec2(xx,0.))/vec2(Rr*.34,Rr);float n=fbm(vec3(q*1.6,el*3.+fi));
    sum+=vec3(1.5,1.7,2.)*exp(-pow((length(q)-1.)/.10,2.))*smoothstep(.30,.6,n)*exp(-e1*9.)*1.2;}
   sum+=vec3(6.,6.,6.)*bell(l/(vec2(24.,13.)*sk))*exp(-el*24.)+vec3(1.1,1.2,1.4)*bell(l/(vec2(76.,40.)*sk))*exp(-el*13.);
   for(int k=0;k<16;k++){float fi=float(k),a=el-hash(fi)*.025,life=.12+hash(fi+31.)*.26;if(a<0.||a>=life)continue;float ag=(hash(fi+sdd)-.5)*.75;
    sum+=spark(px,c0+dir*20.*sk,(dir*cos(ag)+nor*sin(ag))*(260.+hash(fi+21.)*470.)*sk,a,life,130.*sk,vec3(5.4,5.2,4.6),vec3(2.6,1.5,.6),1.2+hash(fi)*1.6);}}
 }else if(K<4.5){   // RAPIER: three needle-fine thrusts at three points, each ends in a clean glint
  for(int i=0;i<3;i++){float fi=float(i),a=el-fi*.075;if(a<-.05||a>.36)continue;
   float an2=atan(dir.y*.45,dir.x)+sx*(fi-1.)*.13+vary*.1;vec2 d2=vec2(cos(an2),sin(an2)),n2=vec2(-d2.y,d2.x),pt=c0+vec2(-4.+8.*fi,(fi<.5?-78.:fi<1.5?-30.:-54.))*sk;
   vec2 g=px-pt;float x=dot(g,d2),y=dot(g,n2),rev=sat((a+.045)/.05);
   sum+=lance(x,y,mix(-70.,30.,rev)*sk,126.*sk,4.6*sk,max(0.,a-.02)*1.2,vec3(.75,1.1,1.8),sdd+fi*7.)*exp(-max(0.,a)*7.);
   if(a>=0.){float gl=exp(-a*15.),s1=(24.+90.*a)*sk;vec2 q=rot(.35+fi*.5)*g;
    sum+=(vec3(5.6,6.,6.8)*(exp(-abs(q.x)/(1.1*sk+.2)-abs(q.y)/s1*2.2)+exp(-abs(q.y)/(1.1*sk+.2)-abs(q.x)/s1*2.2))+vec3(4.,4.4,5.4)*bell(g/(7.*sk)))*gl+vec3(.8,1.3,2.)*exp(-pow((length(g)-(6.+150.*a)*sk)/(2.4*sk),2.))*gl*.7;
    for(int k=0;k<6;k++){float fk=float(k)+fi*10.,l=.10+hash(fk+31.)*.18;if(a>=l)continue;float ag=(hash(fk+sdd)-.5)*1.1;
     sum+=spark(px,pt,(d2*cos(ag)+n2*sin(ag))*(170.+hash(fk+21.)*320.)*sk,a,l,110.*sk,vec3(4.8,5.2,6.),vec3(1.2,1.6,2.6),1.+hash(fk));}}}
 }else if(K<5.5){   // ARROW: a real arrow with a trail of cut air; it bites, splinters fly on
  if(el<0.){float f=sat(t/max(.05,u_hit));vec2 head=mix(caster,target,f),g=px-head;float x=dot(g,dir),y=dot(g,nor),ay=abs(y);
   float tl=max(1.,min(300.*sk,D*f)-80.*sk),tk=sat((-x-80.*sk)/tl);   // the trail starts behind the feathers: the arrow itself stays readable
   if(x<-80.*sk&&tk<1.){float w=(2.+9.*tk)*sk,st=fbm(vec3(x*.022/sk+t*20.,y*.16/sk,3.));
    sum+=vec3(1.5,1.7,1.9)*exp(-y*y/(w*w))*(1.-tk)*(.35+1.1*smoothstep(.36,.62,st))+vec3(1.1,1.2,1.3)*exp(-pow((ay-(5.+13.*tk)*sk)/(1.5*sk),2.))*(1.-tk)*tk*2.4;}
   float shaft=(1.-smoothstep(2.6*sk,2.6*sk+1.4,ay))*step(-86.*sk,x)*step(x,-14.*sk);
   float tip=step(-24.*sk,x)*(1.-smoothstep(0.,1.4,ay-(-x)*.44))*step(x,0.);
   float fl=step(-90.*sk,x)*step(x,-62.*sk)*(1.-smoothstep(0.,1.4,ay-(4.+(-62.*sk-x)/sk*.34)*sk));
   vec3 ac=vec3(.62,.42,.24)*(y<0.?1.25:.75);ac=mix(ac,vec3(.93,.90,.82)*(y<0.?1.1:.8),fl);ac=mix(ac,y<0.?vec3(1.25,1.32,1.45):vec3(.55,.60,.70),tip);
   float aa=max(shaft,max(tip,fl));wc=mix(wc,ac,aa);wa=max(wa,aa);sum+=vec3(2.6,2.8,3.2)*bell(g/(5.*sk))*.35;
  }else{vec2 l=vec2(dot(rv,dir),dot(rv,nor));
   sum+=vec3(6.,5.8,5.2)*bell(l/(vec2(26.,12.)*sk))*exp(-el*24.)+vec3(1.3,1.1,.8)*bell(l/(vec2(62.,38.)*sk))*exp(-el*13.);
   {float Rr=(12.+210.*el)*sk;vec2 q=l/vec2(Rr*.36,Rr);sum+=vec3(1.7,1.7,1.6)*exp(-pow((length(q)-1.)/.10,2.))*exp(-el*11.);}
   sum+=lance(l.x,l.y,(30.+60.*(1.-exp(-el*20.)))*sk,120.*sk,5.*sk,el,vec3(1.3,1.3,1.2),sdd)*exp(-el*9.)*.8;
   for(int k=0;k<12;k++){float fi=float(k),a=el-hash(fi)*.02,life=.12+hash(fi+31.)*.26;if(a<0.||a>=life)continue;float ag=(hash(fi+sdd)-.5)*1.1;
    sum+=spark(px,c0,(dir*cos(ag)+nor*sin(ag))*(210.+hash(fi+21.)*400.)*sk,a,life,150.*sk,vec3(5.2,4.6,3.6),vec3(2.8,1.4,.5),1.2+hash(fi)*1.5);}
   for(int k=0;k<7;k++){float fi=float(k),a=el-hash(fi)*.02,life=.34+hash(fi+3.)*.34;if(a<0.||a>=life)continue;float ag=th+3.14159+(hash(fi+sdd)-.5)*2.1;
    vec2 c=c0+vec2(cos(ag),sin(ag)-.5)*(1.-exp(-a*6.))/6.*(190.+hash(fi+5.)*190.)*sk+vec2(0.,270.*sk*a*a);
    vec4 b=crystalB(px,c,fi+a*10.,(7.+hash(fi+2.)*8.)*sk,1.9*sk,fi);float al=b.a*(1.-a/life);wc=mix(wc,b.rgb*vec3(.9,.72,.5),al);wa=max(wa,al);}}
 }else if(K<6.5){   // SHIELD: a dome of hexagons rises around the target, rippling as it forms, then fades
  float k=smoothstep(0.,.18,t)*(1.-smoothstep(.65,.95,t/max(.01,u_dist)));
  vec2 dq=(px-(target+vec2(0.,20.*sk)))/(vec2(78.,96.)*sk);float dr=length(dq);
  if(dr<1.15&&k>.001){
   float z=sqrt(max(0.,1.-dr*dr)),fres=pow(1.-z,2.5);
   vec2 h=dq*7.;h.x*=1.1547;h.y+=mod(floor(h.x),2.)*.5;vec2 f=abs(fract(h)-.5);float hexl=smoothstep(.40,.48,max(f.x*1.5+f.y,f.y*2.)*.5+.25);
   float rip=exp(-pow((dr-fract(t*1.6))*8.,2.))*(1.-fract(t*1.6));
   float inside=1.-smoothstep(.97,1.03,dr);
   vec2 off=dq*vec2(1.,-1.)*z*6.*k*inside/u_size;bg=texture2D(u_bg,v_uv-off).rgb;
   sum+=(vec3(.5,1.,1.6)*fres*1.4+vec3(.8,1.4,2.)*hexl*(.25+fres)*.7+vec3(1.4,2.,2.6)*rip*.8+vec3(2.,2.6,3.2)*exp(-pow((dr-1.)/.03,2.)))*k*inside*(dq.y<0.&&dr<.95?.9:1.);
  }
 }else{   // PARRY: a clash of steel in front of the target — a star, a fan of sparks back toward the attacker, a ring
  vec2 p=c0-dir*34.*sk;vec2 q=px-p;float f=el>=0.?exp(-el*10.):0.;
  sum+=vec3(7.,6.6,5.)*(exp(-abs(q.x)/(2.*sk)-abs(q.y)/(70.*sk))+exp(-abs(q.y)/(2.*sk)-abs(q.x)/(70.*sk))+exp(-dot(q,q)/(60.*sk*sk)))*f;
  if(el>=0.)sum+=vec3(2.,1.8,1.2)*exp(-pow((length(q)-(10.+160.*el)*sk)/(3.*sk),2.))*exp(-el*8.);
  for(int k=0;k<24;k++){float fi=float(k),a=el-hash(fi)*.02,life=.15+hash(fi+31.)*.3;if(a<0.||a>=life)continue;
   float ag=atan(-dir.y,-dir.x)+(hash(fi+sdd)-.5)*2.4,sp=(200.+hash(fi+21.)*400.)*sk;vec2 vel=vec2(cos(ag),sin(ag))*sp;
   vec2 c=p+vel*(1.-exp(-a*6.))/6.+vec2(0.,200.*sk*a*a),tl=-vel*.02;float u=sat(dot(px-c,tl)/max(.5,dot(tl,tl))),sd=length(px-c-tl*u);
   sum+=vec3(4.,2.8,1.)*exp(-sd*sd/1.2)*(1.-a/life);}
 }

 vec3 color=bg+sum;
 color=mix(color,wc+sum*.5,wa);
 color=color/(vec3(1.)+max(color-bg0,0.)*.43);
 vec2 ed=min(v_uv,1.-v_uv)*u_size;color=mix(bg0,color,smoothstep(0.,110.,min(ed.x,ed.y)));
 gl_FragColor=vec4(color,1.);
}
`;
  const FRAG_IMPACT = `precision highp float;
uniform sampler2D u_mask;uniform float u_hasMask;
uniform sampler2D u_bg;uniform sampler2D u_noise;
uniform vec2 u_size;uniform vec2 u_off;uniform vec2 u_caster;uniform vec2 u_target;
uniform float u_dist;uniform float u_t;uniform float u_hit;uniform float u_blastScale;uniform float u_seed;uniform float u_kind;uniform float u_weapon;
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
 return vec3(.25,.85,1.6)*(frame*.68+hexagram*1.20+accents*.56)+vec3(1.6,2.6,3.6)*(glyph*.89+nib*.62)+vec3(.04,.20,.52)*exp(-radial*.37);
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
 vec3 col=u<-.34?vec3(.55,.42,.30):u<.34?vec3(.80,.66,.48):vec3(.30,.22,.15);
 col*=.84+.28*(.5+.5*sin(f*7.+seed*9.+u*2.));
 float ridge=exp(-pow((abs(u)-.34)/.045,2.))*.7+exp(-pow((1.-abs(u))/.07,2.))*.8;
 float bevel=exp(-(cut-x)/(W*.12+.5))*.8;                                // glint along the cut top
 col+=vec3(1.3,1.8,2.3)*(ridge*.7+bevel);
 return vec4(col,a);
}
float sparkle(vec2 p,vec2 c,float r){vec2 d=(p-c)/r;return exp(-dot(d,d)*2.2)+.6*(exp(-abs(d.x)*3.-abs(d.y)*22.)+exp(-abs(d.y)*3.-abs(d.x)*22.));}

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 bez(vec2 a,vec2 b,vec2 c,float t){float u=1.-t;return u*u*a+2.*u*t*b+t*t*c;}
vec2 bezDist(vec2 p,vec2 a,vec2 b,vec2 c){float dmin=1e5,tt=0.;vec2 prev=a;for(int i=1;i<=12;i++){float f=float(i)/12.;vec2 pt=bez(a,b,c,f);vec2 d=pt-prev;float pr=clamp(dot(p-prev,d)/max(dot(d,d),.001),0.,1.);float dd=length(p-prev-d*pr);if(dd<dmin){dmin=dd;tt=(float(i-1)+pr)/12.;}prev=pt;}return vec2(dmin,tt);}
// a curved cut drawn across the body from one end to the other: L half length, bulge of the curve, rev 0..1 how far the blade has travelled, w the thickness in the middle
float slash(vec2 p,vec2 c,float ang,float L,float bulge,float rev,float w){
 mat2 r=rot(ang);vec2 a=c+r*vec2(-L,0.),b=c+r*vec2(L,0.),m=c+r*vec2(0.,bulge);
 vec2 bd=bezDist(p,a,m,b);float tt=bd.y;
 if(tt>rev)return 0.;
 float th=sin(tt*3.14159)*w+.6,trail=exp(-(rev-tt)*3.2);
 return exp(-bd.x*bd.x/(th*th*.5))*trail;
}
// a tapered arc swept from one end to the other: q in the arc's frame, R radius, rev 0..1 how much is revealed, w the thickness at the middle
float arc(vec2 q,float R,float span,float rev,float w){
 vec2 pc=q+vec2(0.,R*.92);float rr=length(pc),an=atan(pc.x,pc.y),u=an/span;
 if(abs(u)>1.)return 0.;
 float shown=smoothstep(-1.,-1.+2.*rev,u)*step(-1.,u);
 float lead=-1.+2.*rev;float trail=exp(-max(0.,lead-u)*1.6);   // the newest part is the brightest
 float th=(1.-abs(u))*w+.8,d=abs(rr-R);
 return exp(-d*d/(th*th*.5))*shown*trail;
}

void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size;
 float behindW=1.-texture2D(u_mask,v_uv).a*u_hasMask;
 float t=u_t,el=t-u_hit,K=u_kind;
 vec2 caster=u_caster,target=u_target,floorAt=target+vec2(0.,141.);
 float farB=(px.y<floorAt.y)?behindW:1.;
 vec3 bg=texture2D(u_bg,v_uv).rgb,bg0=bg,sum=vec3(0.),wc=vec3(0.);float wa=0.;
 float sk=sqrt(u_blastScale/.40),sdd=u_seed*43.7;
 vec2 dir=normalize(target-caster+vec2(.0001,0.)),nor=vec2(-dir.y,dir.x);
 vec2 c0=target,rv=px-c0;float rr=length(rv),an=atan(rv.y,rv.x);

 // tier 0 light · 1 heavy · 2 critical · 3 finisher
 float T=K,pw=T<.5?.6:T<1.5?1.:T<2.5?1.35:1.7;
 vec3 tint=T<1.5?vec3(1.,.95,.85):T<2.5?vec3(1.15,.75,.45):vec3(1.1,.9,.6);
 float e=t;   // the impact plays from t = 0
 vec2 q=rv/vec2(46.*sk*pw,40.*sk*pw);
 float white=1.-smoothstep(.4,1.1,length(q)+(fbm(vec3(q*4.,e*6.))-.5)*.4);
 sum+=(vec3(7.,6.6,6.)*tint*white*exp(-e*28.)+vec3(1.4,1.1,.8)*tint*bell(q*.55)*exp(-e*8.))*mix(1.,T<1.5?.12:.45,u_weapon);
 if(T>.5){float Rs=sk*pw*(16.+130.*(1.-exp(-e*11.))),e2=(rr-Rs)/(sk*10.*pw),pr=exp(-e2*e2)*exp(-e*7.);
  vec2 nrm=rv/max(rr,1.);vec2 dfl=vec2(nrm.x,-nrm.y)*pr*16.*sk*pw/u_size;
  bg=vec3(texture2D(u_bg,v_uv-dfl*1.2).r,texture2D(u_bg,v_uv-dfl).g,texture2D(u_bg,v_uv-dfl*.8).b);sum+=vec3(1.,.9,.7)*tint*pr*.6;}
 if(T>1.5){   // critical / finisher: a star and rays
  sum+=vec3(6.,5.,3.6)*tint*(exp(-abs(rv.x)/(2.*sk)-abs(rv.y)/(90.*sk*pw))+exp(-abs(rv.y)/(2.*sk)-abs(rv.x)/(130.*sk*pw)))*exp(-e*9.);
  float rays=pow(sat(fbm(vec3(cos(an)*2.8,sin(an)*2.8,floor(e*20.)*.7))*1.6-.25),2.);sum+=vec3(3.,2.2,1.2)*tint*rays*exp(-rr/(110.*sk*pw))*exp(-e*6.);
 }
 if(T>2.5){   // finisher: a ring over the floor and a slower afterglow
  vec2 fp=(px-floorAt)/vec2(1.,.33);float fr=length(fp),Rg=sk*(20.+230.*(1.-exp(-e*5.)));
  sum+=vec3(2.,1.6,1.)*exp(-pow((fr-Rg)/(9.*sk),2.))*exp(-e*3.)*farB;sum+=vec3(.8,.6,.3)*bell(rv/(120.*sk))*exp(-e*3.);
 }
 for(int k=0;k<24;k++){
  float fi=float(k);if(fi>8.+T*5.||(u_weapon>.5&&T<.5))break;
  float a=e-hash(fi+4.)*.02,life=.12+hash(fi+31.)*.3*pw;if(a<0.||a>=life)continue;
  float ag=fi*2.39996+sdd,sp=(150.+hash(fi+21.)*380.)*sk*pw;vec2 vel=vec2(cos(ag),sin(ag)*.8-.2)*sp;
  vec2 c=c0+vel*(1.-exp(-a*5.))/5.+vec2(0.,160.*sk*a*a),tl=-vel*.02*exp(-a*5.);
  float u=sat(dot(px-c,tl)/max(.5,dot(tl,tl))),sd=length(px-c-tl*u);
  sum+=mix(vec3(3.,1.5,.5),vec3(5.,4.6,3.8),exp(-a*18.))*tint*exp(-sd*sd/(1.+hash(fi)*1.6))*(1.-a/life);
 }

 vec3 color=bg+sum;
 color=mix(color,wc+sum*.5,wa);
 color=color/(vec3(1.)+max(color-bg0,0.)*.43);
 vec2 ed=min(v_uv,1.-v_uv)*u_size;color=mix(bg0,color,smoothstep(0.,110.,min(ed.x,ed.y)));
 gl_FragColor=vec4(color,1.);
}
`;
  const FRAG_DEATH = `precision highp float;
uniform sampler2D u_mask;uniform float u_hasMask;
uniform sampler2D u_bg;uniform sampler2D u_noise;
uniform vec2 u_size;uniform vec2 u_off;uniform vec2 u_caster;uniform vec2 u_target;
uniform float u_dist;uniform float u_t;uniform float u_hit;uniform float u_blastScale;uniform float u_seed;uniform float u_kind;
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
 return vec3(.25,.85,1.6)*(frame*.68+hexagram*1.20+accents*.56)+vec3(1.6,2.6,3.6)*(glyph*.89+nib*.62)+vec3(.04,.20,.52)*exp(-radial*.37);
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
 vec3 col=u<-.34?vec3(.55,.42,.30):u<.34?vec3(.80,.66,.48):vec3(.30,.22,.15);
 col*=.84+.28*(.5+.5*sin(f*7.+seed*9.+u*2.));
 float ridge=exp(-pow((abs(u)-.34)/.045,2.))*.7+exp(-pow((1.-abs(u))/.07,2.))*.8;
 float bevel=exp(-(cut-x)/(W*.12+.5))*.8;                                // glint along the cut top
 col+=vec3(1.3,1.8,2.3)*(ridge*.7+bevel);
 return vec4(col,a);
}
float sparkle(vec2 p,vec2 c,float r){vec2 d=(p-c)/r;return exp(-dot(d,d)*2.2)+.6*(exp(-abs(d.x)*3.-abs(d.y)*22.)+exp(-abs(d.y)*3.-abs(d.x)*22.));}

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 bez(vec2 a,vec2 b,vec2 c,float t){float u=1.-t;return u*u*a+2.*u*t*b+t*t*c;}
vec2 bezDist(vec2 p,vec2 a,vec2 b,vec2 c){float dmin=1e5,tt=0.;vec2 prev=a;for(int i=1;i<=12;i++){float f=float(i)/12.;vec2 pt=bez(a,b,c,f);vec2 d=pt-prev;float pr=clamp(dot(p-prev,d)/max(dot(d,d),.001),0.,1.);float dd=length(p-prev-d*pr);if(dd<dmin){dmin=dd;tt=(float(i-1)+pr)/12.;}prev=pt;}return vec2(dmin,tt);}
// a curved cut drawn across the body from one end to the other: L half length, bulge of the curve, rev 0..1 how far the blade has travelled, w the thickness in the middle
float slash(vec2 p,vec2 c,float ang,float L,float bulge,float rev,float w){
 mat2 r=rot(ang);vec2 a=c+r*vec2(-L,0.),b=c+r*vec2(L,0.),m=c+r*vec2(0.,bulge);
 vec2 bd=bezDist(p,a,m,b);float tt=bd.y;
 if(tt>rev)return 0.;
 float th=sin(tt*3.14159)*w+.6,trail=exp(-(rev-tt)*3.2);
 return exp(-bd.x*bd.x/(th*th*.5))*trail;
}
// a tapered arc swept from one end to the other: q in the arc's frame, R radius, rev 0..1 how much is revealed, w the thickness at the middle
float arc(vec2 q,float R,float span,float rev,float w){
 vec2 pc=q+vec2(0.,R*.92);float rr=length(pc),an=atan(pc.x,pc.y),u=an/span;
 if(abs(u)>1.)return 0.;
 float shown=smoothstep(-1.,-1.+2.*rev,u)*step(-1.,u);
 float lead=-1.+2.*rev;float trail=exp(-max(0.,lead-u)*1.6);   // the newest part is the brightest
 float th=(1.-abs(u))*w+.8,d=abs(rr-R);
 return exp(-d*d/(th*th*.5))*shown*trail;
}

void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size;
 float behindW=1.-texture2D(u_mask,v_uv).a*u_hasMask;
 float t=u_t,el=t-u_hit,K=u_kind;
 vec2 caster=u_caster,target=u_target,floorAt=target+vec2(0.,141.);
 float farB=(px.y<floorAt.y)?behindW:1.;
 vec3 bg=texture2D(u_bg,v_uv).rgb,bg0=bg,sum=vec3(0.),wc=vec3(0.);float wa=0.;
 float sk=sqrt(u_blastScale/.40),sdd=u_seed*43.7;
 vec2 dir=normalize(target-caster+vec2(.0001,0.)),nor=vec2(-dir.y,dir.x);
 vec2 c0=target,rv=px-c0;float rr=length(rv),an=atan(rv.y,rv.x);

 // the body dissolves from the edges into light (the target's own silhouette, u_mask), wisps spiral up, a small soul rises at the end
 float body=texture2D(u_mask,v_uv).a*u_hasMask;
 float p=sat(t/(u_dist*.8));
 if(body>.05){float n=fbm(vec3(px*.07,3.));float edge=exp(-pow((n-(1.15-p*1.3))/.05,2.));sum+=vec3(1.2,1.9,2.6)*edge*body*1.4;}
 for(int k=0;k<10;k++){
  float fi=float(k),a=t-hash(fi+3.)*.8,life=1.1+hash(fi+5.)*.6;if(a<0.||a>life)continue;
  float u=a/life;vec2 c=vec2(target.x+sin(u*6.+fi*1.7)*(20.+fi*2.)*sk,target.y+40.*sk-u*190.*sk);
  vec2 tg=vec2(cos(u*6.+fi*1.7),-3.)*8.*sk;float d=segment(px,c,c-tg);
  sum+=vec3(1.,1.6,2.2)*exp(-d*d/(5.*sk*sk+.5))*sin(u*3.14159)*.7*(sin(u*6.+fi*1.7)<0.?behindW:1.);
 }
 float sp=smoothstep(.55,.75,p);vec2 so=target+vec2(sin(t*3.)*6.*sk,-(30.+260.*smoothstep(.6,1.,p))*sk);
 sum+=(vec3(3.,3.6,4.)*bell((px-so)/(9.*sk))+vec3(.6,1.,1.4)*bell((px-so)/(30.*sk))*.6)*sp*(1.-smoothstep(.92,1.,p));
 vec2 fp=(px-floorAt)/vec2(1.,.33);sum+=vec3(.5,.8,1.)*exp(-pow((length(fp)-60.*sk)/(4.*sk),2.))*sin(p*3.14159)*.5*farB;

 vec3 color=bg+sum;
 color=mix(color,wc+sum*.5,wa);
 color=color/(vec3(1.)+max(color-bg0,0.)*.43);
 vec2 ed=min(v_uv,1.-v_uv)*u_size;color=mix(bg0,color,smoothstep(0.,110.,min(ed.x,ed.y)));
 gl_FragColor=vec4(color,1.);
}
`;
  const KIND = { sword: 0, knife: 1, blunt: 2, spear: 3, rapier: 4, arrow: 5, shield: 6, parry: 7 };
  /* [the effect's length, the moment the blow lands] in ms. v98.1545: the battle lands the number and the flash on that same ms (js/vfx-kit.js OWN_TIMING); a blow lands with the weapon's own strike (js/attack-profiles.js strikeMs),
     so the effect must touch within it — before, the hammer's burst came 0.3 s after its number. The recordings were laid on the old hits (260 / 230 / 360 / 270 / 200 / 430): js/vfx-kit.js LOOK_SOUND_FROM skips the difference. */
  const TIME = { sword: [560, 100], knife: [480, 55], blunt: [900, 110], spear: [560, 70], rapier: [560, 60], arrow: [720, 300], shield: [900, 60], parry: [650, 200] };
  const TIER = { light: 0, heavy: 1, critical: 2, finisher: 3 };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  let PM = null, PI = null, PD = null;
  const pm = () => PM || (PM = root.VfxGL?.make({ frag: FRAG_MELEE })), pi = () => PI || (PI = root.VfxGL?.make({ frag: FRAG_IMPACT })), pd = () => PD || (PD = root.VfxGL?.make({ frag: FRAG_DEATH }));
  const seedOf = e => (((e.seed || 7) * 0.6180339) % 1 + 1) % 1;
  function base(cw, p, a) { const s = cw / 217; a = a || p; return { s, C: { x: a.x, y: a.y - cw * .65 }, T: { x: p.x, y: p.y - cw * .65 } } }
  function draw(g, e, t01, p, a, cw) {
    const k = KIND[e.kind]; if (k == null) return false; const pr = pm(); if (!pr) return false;
    const [life0, hit] = TIME[e.kind], life = e.duration || life0, { s, C: C0, T } = base(cw, p, a), C = (k === 3 || k === 5) && e.palm ? e.palm : C0,   /* a spear and an arrow leave the hands; the short weapons reach the target already, so their way is body to body */
       t = clamp(t01) * life / 1000;
    return pr.draw(g, { t, s, caster: C, target: T, pad: { l: 300, r: 300, t: 300, b: 260 }, mask: e.maskCv, res: root.BattlePolish?.quality === 'low' ? .7 : 1.25, u: { u_hit: hit / 1000, u_blastScale: .4 * (e.scale || 1), u_seed: seedOf(e), u_kind: k, u_claw: e.by?.side === 'monster' ? 1 : 0, u_dist: life / 1000 } });
  }
  function impact(g, e, t01, p, a, cw) {
    const pr = pi(); if (!pr) return false; const { s, C, T } = base(cw, p, a), dur = root.BattleVFX?.impactSpec?.(e.tier)?.duration || 520, t = clamp(t01) * dur / 1000;
    return pr.draw(g, { t, s, caster: C, target: T, pad: { l: 420, r: 420, t: 400, b: 340 }, mask: e.maskCv, res: root.BattlePolish?.quality === 'low' ? .6 : 1.1, u: { u_hit: 0, u_blastScale: .4 * (e.scale || 1), u_seed: seedOf(e), u_kind: TIER[e.tier] ?? 0, u_weapon: KIND[e.of] < 6 ? 1 : 0 } });
  }
  function death(g, e, t01, p, a, cw) {
    const pr = pd(); if (!pr) return false; const { s, C, T } = base(cw, p, p), t = clamp(t01) * 2.3;
    return pr.draw(g, { t, s, caster: C, target: T, pad: { l: 200, r: 200, t: 420, b: 220 }, mask: e.maskCv, res: 1, u: { u_hit: 0, u_blastScale: .4 * (e.scale || 1), u_seed: seedOf(e), u_dist: 2.3 } });
  }
  const timing = kind => TIME[kind] ? { life: TIME[kind][0], hit: TIME[kind][1], cast: 0 } : null;
  root.MeleeGL = { draw, timing, ready: () => !!pm()?.ready(), KINDS: Object.keys(KIND) };
  root.ImpactGL = { draw: impact, ready: () => !!pi()?.ready() };
  root.DeathGL = { draw: death, ready: () => !!pd()?.ready() };
})(globalThis);
