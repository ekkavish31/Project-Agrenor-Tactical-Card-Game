/* v98.1257 · MELEE / IMPACT / DEATH in WebGL — built by tools/gen-gl-melee.py with the same tools and finish as the WebGL spells (flash · streak · refraction · sparks · the target hides what is behind it · u_seed).
   MeleeGL.draw(g, e, t01, p, a, cw) for sword · knife · blunt · spear · rapier · arrow · shield · parry  (MeleeGL.timing(kind) → {life, hit})
   ImpactGL.draw(...) for the hit impacts (e.tier: light / heavy / critical / finisher) · DeathGL.draw(...) for the death (the body dissolves into light: needs the target's silhouette, e.maskCv) */
(function (root) {
  'use strict';
  const FRAG_MELEE = `precision highp float;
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

 // power of the common strike for each weapon (0 sword · 1 knife · 2 blunt · 3 spear · 4 rapier · 5 arrow · 6 shield · 7 parry)
 float pw=K<.5?1.:K<1.5?.65:K<2.5?1.35:K<3.5?1.:K<4.5?.6:K<5.5?.6:K<6.5?0.:.9;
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
 if(K<.5){   // SWORD: one big crescent cut across the target, a smear trailing the edge, the air bent along it
  // v98.1422 · creator 4 Dec 2026 "ท่าฟัน มีวงริ้วฟันโค้งกว่านี้": the cut is a real ARC (~145° of a circle swept round the body, exact circle distance = smooth)
  // instead of a shallow bezier, with two fading after-image rings behind the edge — a sweep, never a line (the spear keeps the straight thrust)
  float ang=.62+(hash(sdd)-.5)*.6+(hash(sdd+3.)<.5?3.14159:0.),rev=sat((el+.04)/.11);
  vec2 aq=rot(-ang)*rv;float R=112.*sk;
  float c=arc(aq,R,1.3,rev,11.*sk),g=arc(aq,R,1.3,rev,36.*sk);
  float fade=exp(-max(0.,el-.14)*4.2);   // the arc stays readable THROUGH the hit flash
  sum+=(vec3(6.,6.2,6.6)*c+vec3(1.3,1.1,.7)*g*.75)*fade;
  float e1=arc(aq+vec2(0.,-9.*sk),R*.9,1.18,sat(rev-.12),20.*sk),e2=arc(aq+vec2(0.,-18.*sk),R*.8,1.08,sat(rev-.24),14.*sk);   // after-images inside the sweep
  sum+=vec3(1.5,1.35,1.)*(e1*.55+e2*.3)*fade;
  float sm=arc(aq+vec2(0.,-6.*sk),R*.94,1.22,rev,26.*sk)*fbm(vec3(rv*.05,el*4.));sum+=vec3(.9,.85,.7)*sm*fade*.7;
 }else if(K<1.5){   // KNIFE: two quick crossing cuts
  for(int i=0;i<2;i++){float fi=float(i),ang=(fi<.5?.7:-.7)+(hash(sdd+fi)-.5)*.3,rev=sat((el+.02-fi*.09)/.06);vec2 q=rot(-ang)*rv;
   float c=slash(px,c0,ang,70.*sk,22.*sk,rev,5.5*sk),g=slash(px,c0,ang,70.*sk,22.*sk,rev,18.*sk),fade=exp(-max(0.,el-fi*.09-.05)*9.)*step(fi*.09-.02,el);
   sum+=(vec3(5.6,5.8,6.4)*c+vec3(.9,.9,1.)*g*.5)*fade;}
 }else if(K<2.5){   // BLUNT: a heavy smash — a ground shock ring, dust, cracks, debris
  if(el>=0.){
   vec2 fp=(px-floorAt)/vec2(1.,.33);float fr=length(fp),Rg=sk*(20.+190.*(1.-exp(-el*7.)));
   sum+=vec3(1.6,1.3,.9)*exp(-pow((fr-Rg)/(8.*sk),2.))*exp(-el*4.)*farB;
   float dust=exp(-pow((fr-Rg*.85)/(22.*sk),2.))*exp(-el*2.2)*(.4+.6*fbm(vec3(fp*.04,el*2.)));bg=mix(bg,vec3(.56,.5,.42),dust*.5*farB);
   for(int k=0;k<6;k++){float kf=float(k),ag=kf*1.047+hash(kf+sdd);vec2 e=vec2(cos(ag),sin(ag))*(50.+hash(kf+3.)*60.)*sk*(1.-exp(-el*12.));
    float d=segment(fp,vec2(0.),e);bg*=1.-exp(-d*d/(2.*sk*sk+.4))*.45*farB*(1.-smoothstep(.6,1.2,el));}
   for(int k=0;k<16;k++){float fi=float(k),a=el-hash(fi+4.)*.03,life=.4+hash(fi+31.)*.5;if(a<0.||a>=life)continue;
    float ag=fi*2.39996+sdd,sp=(90.+hash(fi+21.)*200.)*sk;vec2 vel=vec2(cos(ag)*sp,-(100.+hash(fi+8.)*200.)*sk);
    vec2 c=floorAt+vec2(0.,-10.*sk)+vel*a+vec2(0.,.5*700.*sk*a*a);
    vec4 r=crystalB(px,c,fi+a*7.,(5.+hash(fi+2.)*7.)*sk,(4.+hash(fi+3.)*3.)*sk,fi);wc=mix(wc,r.rgb,r.a*(1.-a/life));wa=max(wa,r.a*(1.-a/life));}
  }else{   // the weapon coming down: speed lines falling onto the target
   float k=sat((el+.12)/.12);for(int i=0;i<6;i++){float fi=float(i),x=(hash(fi+sdd)-.5)*80.*sk,y=-140.*sk+k*120.*sk;
    float d=segment(px,c0+vec2(x,y-40.*sk),c0+vec2(x,y));sum+=vec3(1.4,1.3,1.1)*exp(-d*d/1.2)*k*.6;}
  }
 }else if(K<3.5){   // SPEAR: a thrust that runs through the target, a cone of shock at the tip, rings like a sonic boom
  float rev=sat((el+.04)/.07),fade=exp(-max(0.,el-.05)*7.);
  vec2 a0=c0-dir*130.*sk,a1=c0+dir*(40.+150.*rev)*sk;float d=segment(px,a0,a1),along=sat(dot(px-a0,dir)/max(length(a1-a0),1.));
  float w=(2.+4.*along)*sk;sum+=(vec3(6.,6.,6.4)*exp(-d*d/(w*w*.4))+vec3(1.,.95,.8)*exp(-d/(w*3.))*.5)*fade*smoothstep(0.,.3,along);
  if(el>=0.){vec2 lq=vec2(dot(rv,dir),dot(rv,nor));
   for(int i=0;i<2;i++){float fi=float(i),x=(20.+fi*40.)*sk+el*160.*sk,R=(26.+fi*14.)*sk*(1.+el*4.);
    vec2 e=(lq-vec2(x,0.))/vec2(R*.35,R);sum+=vec3(1.6,1.6,1.5)*exp(-pow((length(e)-1.)/.08,2.))*exp(-el*7.)*(1.-fi*.3);}
   float cone=exp(-pow(abs(lq.y)-max(0.,lq.x-10.*sk)*.45,2.)/(3.*sk*sk+.5))*step(0.,lq.x)*exp(-lq.x/(90.*sk));sum+=vec3(1.4,1.4,1.3)*cone*exp(-el*9.);}
 }else if(K<4.5){   // RAPIER: three quick, thin thrust flashes with star glints
  for(int i=0;i<3;i++){float fi=float(i),a=el-fi*.07;if(a<-.03||a>.3)continue;
   vec2 p=c0+vec2((hash(fi+sdd)-.5)*36.*sk,(hash(fi+sdd+5.)-.5)*44.*sk),a0=p-dir*70.*sk,a1=p+dir*30.*sk;
   float rev=sat((a+.03)/.04),d=segment(px,a0,mix(a0,a1,rev)),f=exp(-max(0.,a)*12.);
   sum+=(vec3(5.,5.2,6.)*exp(-d*d/(2.*sk*sk+.3))+vec3(5.,5.,5.6)*(exp(-abs(px.x-p.x)/(1.5*sk)-abs(px.y-p.y)/(26.*sk))+exp(-abs(px.y-p.y)/(1.5*sk)-abs(px.x-p.x)/(26.*sk)))*step(0.,a))*f;}
 }else if(K<5.5){   // ARROW: the shaft flies in with a trail, then splinters
  if(el<0.){float f=sat((t)/max(.05,u_hit));vec2 head=mix(caster,target,f);
   float d=segment(px,head-dir*34.*sk,head);sum+=vec3(1.4,1.2,.9)*exp(-d*d/(1.4*sk*sk+.3))+vec3(3.,2.8,2.4)*bell((px-head)/(4.*sk+1.));
   float tr=segment(px,head-dir*160.*sk,head-dir*30.*sk),tk=sat(dot(head-px,dir)/(160.*sk));sum+=vec3(.9,.9,.85)*exp(-tr*tr/(2.*sk*sk+.4))*(1.-tk)*.6;}
  else{for(int k=0;k<10;k++){float fi=float(k),a=el-hash(fi)*.02,life=.4+hash(fi+3.)*.4;if(a>=life)continue;float ag=atan(-dir.y,-dir.x)+(hash(fi+sdd)-.5)*2.;
   vec2 c=c0+vec2(cos(ag),sin(ag))*(1.-exp(-a*6.))/6.*(150.+hash(fi+5.)*150.)*sk+vec2(0.,200.*sk*a*a);
   vec4 r=crystalB(px,c,fi+a*9.,(5.+hash(fi+2.)*6.)*sk,1.6*sk,fi);wc=mix(wc,r.rgb,r.a*(1.-a/life));wa=max(wa,r.a*(1.-a/life));}}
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

 // tier 0 light · 1 heavy · 2 critical · 3 finisher
 float T=K,pw=T<.5?.6:T<1.5?1.:T<2.5?1.35:1.7;
 vec3 tint=T<1.5?vec3(1.,.95,.85):T<2.5?vec3(1.15,.75,.45):vec3(1.1,.9,.6);
 float e=t;   // the impact plays from t = 0
 vec2 q=rv/vec2(46.*sk*pw,40.*sk*pw);
 float white=1.-smoothstep(.4,1.1,length(q)+(fbm(vec3(q*4.,e*6.))-.5)*.4);
 sum+=vec3(7.,6.6,6.)*tint*white*exp(-e*28.)+vec3(1.4,1.1,.8)*tint*bell(q*.55)*exp(-e*8.);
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
  float fi=float(k);if(fi>8.+T*5.)break;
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
  const TIME = { sword: [650, 260], knife: [650, 230], blunt: [760, 360], spear: [650, 270], rapier: [600, 200], arrow: [720, 430], shield: [900, 60], parry: [650, 200] };   /* [the effect's length, the moment the blow lands] in ms — the battle passes its own duration; the strike sits a little before the middle */
  const TIER = { light: 0, heavy: 1, critical: 2, finisher: 3 };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  let PM = null, PI = null, PD = null;
  const pm = () => PM || (PM = root.VfxGL?.make({ frag: FRAG_MELEE })), pi = () => PI || (PI = root.VfxGL?.make({ frag: FRAG_IMPACT })), pd = () => PD || (PD = root.VfxGL?.make({ frag: FRAG_DEATH }));
  const seedOf = e => (((e.seed || 7) * 0.6180339) % 1 + 1) % 1;
  function base(cw, p, a) { const s = cw / 217; a = a || p; return { s, C: { x: a.x, y: a.y - cw * .65 }, T: { x: p.x, y: p.y - cw * .65 } } }
  function draw(g, e, t01, p, a, cw) {
    const k = KIND[e.kind]; if (k == null) return false; const pr = pm(); if (!pr) return false;
    const [life0, hit] = TIME[e.kind], life = e.duration || life0, { s, C, T } = base(cw, p, a), t = clamp(t01) * life / 1000;
    return pr.draw(g, { t, s, caster: C, target: T, pad: { l: 300, r: 300, t: 300, b: 260 }, mask: e.maskCv, res: root.BattlePolish?.quality === 'low' ? .7 : 1.25, u: { u_hit: hit / 1000, u_blastScale: .4 * (e.scale || 1), u_seed: seedOf(e), u_kind: k, u_dist: life / 1000 } });
  }
  function impact(g, e, t01, p, a, cw) {
    const pr = pi(); if (!pr) return false; const { s, C, T } = base(cw, p, a), dur = root.BattleVFX?.impactSpec?.(e.tier)?.duration || 520, t = clamp(t01) * dur / 1000;
    return pr.draw(g, { t, s, caster: C, target: T, pad: { l: 420, r: 420, t: 400, b: 340 }, mask: e.maskCv, res: root.BattlePolish?.quality === 'low' ? .6 : 1.1, u: { u_hit: 0, u_blastScale: .4 * (e.scale || 1), u_seed: seedOf(e), u_kind: TIER[e.tier] ?? 0 } });
  }
  function death(g, e, t01, p, a, cw) {
    const pr = pd(); if (!pr) return false; const { s, C, T } = base(cw, p, p), t = clamp(t01) * 2.3;
    return pr.draw(g, { t, s, caster: C, target: T, pad: { l: 200, r: 200, t: 420, b: 220 }, mask: e.maskCv, res: 1, u: { u_hit: 0, u_blastScale: .4 * (e.scale || 1), u_seed: seedOf(e), u_dist: 2.3 } });
  }
  const timing = kind => TIME[kind] ? { life: TIME[kind][0], hit: TIME[kind][1] } : null;
  root.MeleeGL = { draw, timing, ready: () => !!pm()?.ready(), KINDS: Object.keys(KIND) };
  root.ImpactGL = { draw: impact, ready: () => !!pi()?.ready() };
  root.DeathGL = { draw: death, ready: () => !!pd()?.ready() };
})(globalThis);
