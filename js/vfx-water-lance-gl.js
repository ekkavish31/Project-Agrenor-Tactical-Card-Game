/* v98.1235 · WATER "Water Lance" — the water attack rebuilt on the SAME PATTERN as the three finished spells (Fireball · Ray of Frost · Call Lightning):
   CHARGE (.18–.90): a refractive ball of water at the palm + a flare with rays + the seal with ripples + droplets orbiting / drawn in + the lens collapsing → RELEASE .90 →
   a WATER BALL (rough glossy sphere, a ragged shimmering rim, drips, a wake of drops and mist) flies to the target in 0.35 s →
   STRIKE at 1.25 s: white-blue flash, an anamorphic streak and rays, an expanding dome that bends the scene, a column and a crown of water, droplets, rain, mist, a wet floor with ripples + caustics →
   THE END (~2.1 s): the column collapses into a second big splash: a wave runs out over the floor and a burst of droplets.  Same clock as the sound (assets/audio/sfx/vfx/water2.mp3) · the hit target gets the blue colour filter.
   WaterLanceGL.draw(g, e, t01, p, a, cw) · TIMING = {life, hit} ms · opt-in look 'waterLance' of 'water' */
(function (root) {
  'use strict';
  const FRAG = `precision highp float;
uniform sampler2D u_mask;uniform float u_hasMask;
uniform sampler2D u_bg;uniform sampler2D u_noise;
uniform vec2 u_size;uniform vec2 u_off;uniform vec2 u_caster;uniform vec2 u_target;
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
// layered water colour: deep body, bright rim, foam, one hard specular
vec3 waterShade(float edge,float n,float spec){
 vec3 deep=vec3(.015,.17,.42),mid=vec3(.08,.55,.95),rim=vec3(.55,1.5,2.1);
 vec3 c=mix(deep,mid,sat(.35+.75*n-.25*edge));
 c+=rim*pow(sat(edge),2.2)*.9;
 c+=vec3(2.6,3.0,3.4)*smoothstep(.76,.92,n+.12*edge)*.4;
 return c+vec3(3.4,3.7,4.)*spec;
}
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
 return vec3(.10,.78,1.7)*(frame*.68+hexagram*1.20+accents*.56)+vec3(1.1,2.5,3.6)*(glyph*.89+nib*.62)+vec3(.02,.20,.55)*exp(-radial*.37);
}
// a ball of water: returns colour in rgb and coverage in a
vec4 sphere(vec2 q,float t,float seed){
 float l=length(q);if(l>1.)return vec4(0.);
 float z=sqrt(1.-l*l);vec3 nrm=vec3(q,z);
 float n=fbm(vec3(q*2.2+seed,t*1.6));
 float light=max(0.,dot(nrm,normalize(vec3(-.45,-.65,.62))));
 float edge=1.-z;
 vec3 c=waterShade(edge,n,pow(light,26.)*.9);
 c+=vec3(.2,.9,1.6)*pow(max(0.,dot(nrm,normalize(vec3(.5,.7,.3)))),6.)*.45;   // inner glow from below
 return vec4(c,1.-smoothstep(.93,1.,l));
}

vec2 bez(vec2 a,vec2 b,vec2 c,float t){float u=1.-t;return u*u*a+2.*u*t*b+t*t*c;}
float sparkle(vec2 p,vec2 c,float r){vec2 d=(p-c)/r;return exp(-dot(d,d)*2.2)+.6*(exp(-abs(d.x)*3.-abs(d.y)*22.)+exp(-abs(d.y)*3.-abs(d.x)*22.));}
void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size;
 float behindW=1.-texture2D(u_mask,v_uv).a*u_hasMask;   /* 1 = nothing of the target here, 0 = the body hides whatever is BEHIND it */
 float t=u_t,el=t-u_hit;
 float ch=sat((t-.18)/.48),charge=step(.18,t)*(1.-step(.90,t));
 vec2 caster=u_caster,target=u_target,floorAt=target+vec2(0.,141.);
 float farB=(px.y<floorAt.y)?behindW:1.;   /* the FAR half of anything on the floor is behind the body */
 vec3 bg=texture2D(u_bg,v_uv).rgb,bg0=bg,sum=vec3(0.),wc=vec3(0.);float wa=0.;
 float size=sqrt(u_blastScale/.40),sk=size;
 vec2 dir=normalize(target-caster),nor=vec2(-dir.y,dir.x);
 // ---- lens collapsing on the palm before the release ----
 if(t>=.64&&t<.90){
  float phase=sat((t-.64)/.26),radius=mix(78.,2.,smoothstep(0.,1.,phase));
  vec2 delta=px-caster;float dist=length(delta);
  float envelope=smoothstep(0.,.12,phase)*(1.-smoothstep(.91,1.,phase));
  if(dist<radius+22.&&dist>.001){
   vec2 normal=delta/dist;float edge=(dist-radius)/(4.+radius*.065),rim=exp(-edge*edge);
   float interior=exp(-pow(abs(dist-radius*.72)/max(3.,radius*.40),2.));
   vec2 offset=vec2(normal.x,-normal.y)*(rim*12.+interior*4.)*envelope/u_size;
   bg=vec3(texture2D(u_bg,v_uv-offset*1.20).r,texture2D(u_bg,v_uv-offset).g,texture2D(u_bg,v_uv-offset*.77).b);
   float glint=pow(.5+.5*cos(2.*atan(normal.y,normal.x)+phase*2.7),3.),lip=exp(-abs(dist-radius)/1.55);
   sum+=envelope*(vec3(.05,.20,.40)*rim+vec3(.5,1.4,2.2)*lip*(.16+.84*glint));
  }
 }

 // ---- charge: a ball of water at the palm that bends the picture, a flare with rays, droplets orbiting ----
 if(charge>.5){
  vec2 d=px-caster;float r=length(d),R=(15.+ch*20.),fade=smoothstep(.18,.34,t),an=atan(d.y,d.x);
  if(r<R*1.05){
   vec2 q=d/R;vec4 s=sphere(q,t,1.);
   float inside=1.-smoothstep(.85,1.,r/R);
   vec2 off=(d/max(r,1.))*vec2(1.,-1.)*inside*(r/R)*11./u_size*fade;
   bg=texture2D(u_bg,v_uv-off).rgb;
   wc=mix(wc,s.rgb,s.a*.82*fade);wa=max(wa,s.a*.82*fade);
  }
  float rays=pow(sat(fbm(vec3(cos(an)*2.4,sin(an)*2.4,t*2.))*1.7-.3),2.);
  sum+=vec3(1.4,4.,7.)*rays*exp(-r/(30.+ch*34.))*ch*fade*.8+vec3(5.,8.,10.)*bell(d/(8.+ch*9.))*fade;
 }
 float gathering=smoothstep(.18,.42,t)*(1.-smoothstep(.90,1.01,t));
 if(gathering>.001){
  float r=72.+ch*12.;vec2 gc=caster+vec2(-64.,141.),gd=px-gc;
  if(abs(gd.x)<115.&&abs(gd.y)<60.){
   vec2 q=gd/vec2(1.,.34);
   if(length(q)<r+12.){
    vec2 s=vec2(.25,.25/.34);
    sum+=(seal(q+s,r,t)+seal(q-s,r,t)+seal(q+vec2(s.x,-s.y),r,t)+seal(q+vec2(-s.x,s.y),r,t))*.25*gathering;
   }
   for(int k=0;k<3;k++){   // ripples running out from the centre of the seal
    float ph=fract(t*1.1+float(k)/3.);
    sum+=vec3(.25,.85,1.5)*exp(-pow((length(q)-ph*(r+6.))/2.4,2.))*(1.-ph)*gathering*.7;
   }
   for(int k=0;k<14;k++){   // droplets orbiting and rising
    float j=float(k),a=j*2.39996+(t-.18)*6.2;
    float depth=sin(a);vec2 root=vec2(cos(a)*(r+4.),depth*(r+4.)*.34);
    float rise=(5.+hash(j+7.)*24.)*(.75+.25*sin(t*9.+j));
    vec2 c=root-vec2(0.,rise*(.5+.5*sin(t*3.+j*1.7)));
    float rr=2.2+hash(j+3.)*2.4;vec2 d=(gd-c)/rr;
    float body=1.-smoothstep(.65,1.,length(d));
    float hl=exp(-dot(d-vec2(-.35,-.4),d-vec2(-.35,-.4))*7.);
    sum+=(vec3(.2,.8,1.4)*body*.8+vec3(3.,3.4,3.8)*hl*body)*gathering*(depth<0.?.5:1.);
   }
  }
 }
 if(charge>.5&&abs(px.x-caster.x)<113.&&px.y>caster.y-105.&&px.y<caster.y+115.){
  for(int k=0;k<34;k++){
   float fi=float(k),q=fract(t*1.5+hash(fi*7.)),angle=fi*2.399+q*.8,r=(1.-q)*86.;
   vec2 c=caster+vec2(cos(angle)*r,sin(angle)*r*.52+(1.-q)*38.);
   float radius=1.+hash(fi)*1.3;vec2 d=(px-c)/radius;
   float energy=sin(q*3.14159)*smoothstep(.18,.32,t)*(1.-smoothstep(.64,.78,t));
   sum+=vec3(.9,2.6,4.2)*(exp(-dot(d,d)*1.4)*energy+exp(-dot(d,d)*.13)*energy*.18)*.8;
  }
 }

 // ---- release flare ----
 vec2 cq=px-caster;float rel=t>=.90?exp(-(t-.90)*45.):0.,windup=smoothstep(.48,.86,t)*(1.-smoothstep(.89,.96,t));
 sum+=vec3(1.6,3.8,6.)*(exp(-dot(cq,cq)/330.)+exp(-abs(cq.y)*.6-abs(cq.x)*.022)*.34)*(windup+rel)*.8;
 // ---- the water ball: it leaves the palm, a rough glossy sphere that spins and sheds drops, and flies to the target (the references: a glowing turbulent ball of water with drips) ----
 if(t>=.90&&t<u_hit+.05){
  float f=sat((t-.90)/max(.05,u_hit-.90)),age=t-.90,gone=1.-smoothstep(u_hit-.01,u_hit+.05,t);
  vec2 center=mix(caster,target,f);
  vec2 rel=px-center;float Rb=52.*sk;
  vec2 q=rel/Rb;float lq=length(q);
  // the wake: a drag of mist and drops shed behind the ball
  for(int k=0;k<22;k++){
   float fi=float(k),back=(14.+hash(fi)*170.)*sk*(.4+.6*f);
   vec2 c=center-dir*back+nor*((hash(fi+3.)-.5)*Rb*1.7*(.4+back/(170.*sk)))+vec2(0.,pow(back/(170.*sk),2.)*34.*sk+sin(age*30.+fi)*2.);
   float rr=(2.+hash(fi+5.)*3.8)*sk*(1.-back/(260.*sk));vec2 dd=(px-c)/rr;
   float blob=1.-smoothstep(.6,1.,length(dd));
   vec3 col=mix(vec3(.12,.65,1.25),vec3(2.4,3.1,3.7),exp(-pow(length(dd-vec2(-.3,-.35)),2.)*5.));
   float aa=blob*(1.-back/(200.*sk))*gone*.9;
   wc=mix(wc,col,aa);wa=max(wa,aa);
   float tl=segment(px,c,c-dir*(back*.06+6.*sk));sum+=vec3(.5,1.6,2.5)*exp(-tl*tl/(rr*rr*.7))*gone*.5*(1.-back/(220.*sk));
  }
  {   // soft mist trailing the ball
   float bk=dot(-rel,dir),sd2=dot(rel,nor);
   if(bk>0.&&bk<260.*sk&&abs(sd2)<70.*sk){
    float k=bk/(260.*sk),mn=fbm(vec3(bk*.04-age*10.,sd2*.07,age*.8));
    float m=exp(-pow(sd2/((22.+55.*k)*sk),2.))*(1.-k)*smoothstep(.34,.7,mn);
    sum+=vec3(.25,.85,1.4)*m*gone*.55;
   }
  }
  if(lq<1.35){
   // a ragged, wobbling outline; the ball bends the picture behind it
   float rag=(fbm(vec3(rel*.06,age*6.))-.5)*.5;
   vec2 qd=q/(1.+rag*smoothstep(.35,1.,lq));
   vec4 sp=sphere(qd,age*1.6,2.);
   float inside=1.-smoothstep(.8,1.,lq);
   vec2 off=(rel/max(length(rel),1.))*vec2(1.,-1.)*inside*lq*15./u_size*gone;
   bg=vec3(texture2D(u_bg,v_uv-off*1.2).r,texture2D(u_bg,v_uv-off).g,texture2D(u_bg,v_uv-off*.8).b);
   // drips hanging off the underside
   float drip=0.;
   for(int k=0;k<5;k++){float fi=float(k);float xk=(hash(fi+7.)-.5)*1.3;float ln=.35+.55*hash(fi+9.)*(.6+.4*sin(age*20.+fi*2.));
    vec2 dq=(q-vec2(xk,.75))/vec2(.1+.05*hash(fi),ln);drip=max(drip,(1.-smoothstep(.7,1.,length(vec2(dq.x,max(0.,dq.y-.0)))))*step(0.,dq.y)*step(dq.y,1.));}
   float aB=max(sp.a,drip*.9)*gone;
   vec3 colB=mix(sp.rgb,waterShade(.7,.6,.2),step(sp.a,.01));
   wc=mix(wc,colB,aB*.92);wa=max(wa,aB*.92);
   sum+=vec3(.2,.8,1.5)*pow(fbm(vec3(q*2.4+vec2(age*3.,0.),age*2.)),2.)*inside*gone*.8;   // light swirling inside the ball
   sum+=vec3(.15,.7,1.5)*exp(-pow(max(0.,lq-1.),2.)*5.)*gone*.9+vec3(.25,.9,1.6)*bell(q*.62)*gone*.5;   // the glow around it
   sum+=vec3(1.3,2.8,3.8)*exp(-pow((lq-.96)/.07,2.))*(.6+.4*fbm(vec3(q*3.,age*5.)))*gone*.7;   // bright, shimmering rim
  }
 }
 // ---- the strike on the target ----
 if(el>=0.){
  vec2 c0=target+vec2(0.,6.*sk),rv=px-c0;float rr=length(rv),an=atan(rv.y,rv.x);
  float flash=exp(-el*20.);
  vec2 q=(px-c0)/vec2(110.*sk,95.*sk);
  float edgeN=fbm(vec3(q*3.8,el*4.));
  float white=1.-smoothstep(.45,1.15,length(q)+(edgeN-.5)*.4);
  sum+=vec3(8.,10.5,13.)*white*flash+vec3(.4,1.5,3.2)*bell(q*.6)*exp(-el*5.5);
  sum+=vec3(2.6,5.,8.)*exp(-abs(rv.y)/(3.*sk)-abs(rv.x)/(170.*sk))*exp(-el*6.5)*.8;
  float rays=pow(sat(fbm(vec3(cos(an)*2.8,sin(an)*2.8,floor(el*20.)*.7))*1.6-.25),2.);
  sum+=vec3(1.6,4.2,7.5)*rays*exp(-rr/(140.*sk))*exp(-el*4.8)*.9;
  if(el<.7){   // an expanding dome of water: a refractive bubble
   float Rs=sk*(30.+200.*(1.-exp(-el*7.))),e2=(rr-Rs)/(sk*15.);
   float pressure=exp(-e2*e2)*exp(-el*4.),inside=(1.-smoothstep(Rs*.85,Rs,rr))*exp(-el*3.);
   vec2 nrm=rv/max(rr,1.);vec2 deflect=vec2(nrm.x,-nrm.y)*(pressure*24.+inside*11.*rr/max(Rs,1.))*sk/u_size;
   bg=vec3(texture2D(u_bg,v_uv-deflect*1.25).r,texture2D(u_bg,v_uv-deflect).g,texture2D(u_bg,v_uv-deflect*.75).b);
   sum+=vec3(.3,.9,1.7)*pressure*(.4+.6*pow(abs(dot(nrm,vec2(.81,-.58))),3.))+vec3(.06,.3,.6)*inside*(.5+.5*fbm(vec3(rv*.04,el*2.)));
  }
  vec2 lq=(px-target-vec2(0.,40.*sk))/(vec2(320.,240.)*sk);
  float light=bell(lq)*(.8*exp(-el*5.)+.2*exp(-el*2.));
  bg=bg*(1.+vec3(.2,.9,1.8)*light)+vec3(.01,.08,.2)*light;
  // ---- THE FLOOD: an uneven sheet of water spreads over the floor (off-centre, lobed), waves run out of it, rivulets creep along, drops land and ring ----
  float sdd=u_seed*43.7;
  vec2 fc=floorAt+vec2((hash(sdd)-.5)*50.*sk,(hash(sdd+1.)-.5)*10.*sk);
  vec2 fp=(px-fc)/vec2(1.,.33);float fr=length(fp),fan=atan(fp.y,fp.x);
  float lobes=fbm(vec3(cos(fan)*1.6+sdd,sin(fan)*1.6,1.))-.5;
  float spreadF=1.-exp(-el*2.4);
  float Rf=(60.+250.*spreadF)*sk*(1.-.35*smoothstep(2.8,4.4,el));
  float rEdge=fr/(Rf*(1.+.6*lobes+.2*(fbm(vec3(px*.02,el*.3))-.5)));
  float patch=1.-smoothstep(.82,1.,rEdge);
  float wet=smoothstep(0.,.25,el)*(1.-smoothstep(3.0,4.4,el));
  bg*=1.-patch*.30*wet;
  if(patch>.002){
   float nF=fbm(vec3(px*.03,el*.4));float rimF=exp(-pow((rEdge-.93)/.05,2.));
   vec3 colF=waterShade(sat(rEdge*.9),nF,rimF*.8+.4*exp(-pow((rEdge-.55-.06*sin(el*5.))/.05,2.)))+vec3(1.4,2.2,2.8)*rimF*.6;
   float aF=patch*wet*mix(.22,.6,smoothstep(.4,.95,rEdge))*farB;
   wc=mix(wc,colF,aF);wa=max(wa,aF);
  }
  float patchW=1.-smoothstep(.95,1.2,rEdge);
  for(int k=0;k<5;k++){   // waves: wide crests with a dark trough in front, their outline wobbling, thinning as they travel
   float kf=float(k),Rw=(el-.04-kf*.2)*(185.+hash(kf+sdd)*70.)*sk;
   if(Rw>0.){
    float rw=fr+(fbm(vec3(cos(fan)*2.+kf,sin(fan)*2.,el*.8))-.5)*42.*sk;
    float crest=exp(-pow((rw-Rw)/(9.*sk),2.)),trough=exp(-pow((rw-Rw+18.*sk)/(13.*sk),2.));
    float fade=exp(-Rw/(320.*sk))*exp(-el*.5)*(1.-smoothstep(2.4,3.8,el))*patchW;
    sum+=vec3(.8,1.9,2.6)*crest*fade*(.6+.6*hash(kf+3.))*farB;bg*=1.-trough*.22*fade*farB;
   }
  }
  for(int k=0;k<8;k++){   // rivulets: fingers of water creeping out over the floor
   float kf=float(k),ang=hash(kf+sdd*1.7)*6.2832,L=(90.+hash(kf+sdd+9.)*190.)*sk*(1.-exp(-max(0.,el-.1)*2.4))*(1.-.5*smoothstep(2.8,4.4,el));
   if(el>.1&&L>3.){
    vec2 dv=vec2(cos(ang),sin(ang));float al=dot(fp,dv),pe=dot(fp,vec2(-dv.y,dv.x))+(fbm(vec3(al*.03,kf,el*.2))-.5)*34.*sk;
    float wd=(10.-7.*al/L)*sk;
    if(al>0.&&al<L&&abs(pe)<wd){
     float e=abs(pe)/max(wd,.5),nn=fbm(vec3(al*.05-el*3.,pe*.1,kf));
     float aR=(1.-smoothstep(.7,1.,e))*mix(.35,.85,e)*wet*farB;
     wc=mix(wc,waterShade(e,nn,exp(-pow((e-.8)/.1,2.))*.7),aR);wa=max(wa,aR);
    }
   }
  }
  for(int k=0;k<16;k++){   // drops landing: small rings that spread and fade
   float kf=float(k),tl=.3+hash(kf+sdd)*1.6,a=el-tl;
   if(a>0.&&a<1.1){
    float a1=hash(kf+sdd+20.)*6.2832;vec2 pos=vec2(cos(a1),sin(a1))*(40.+hash(kf+sdd+21.)*190.)*sk;
    float rg=exp(-pow((length(fp-pos)-a*52.*sk)/(3.4*sk),2.))*(1.-a/1.1)*patchW;
    sum+=vec3(.7,1.8,2.5)*rg*.9*farB;
   }
  }
  vec2 rp=(px-floorAt)/vec2(1.,.33);float rd=length(rp);
  float rid=1.-abs(2.*fbm(vec3(px*.045+vec2(el*.7,0.),el*.8))-1.);
  sum+=vec3(.25,.95,1.35)*pow(rid,6.)*patch*exp(-el*.7)*1.5;
  sum+=vec3(3.,3.4,3.8)*step(.94,n3(vec3(px*.33,floor(el*16.))))*patch*exp(-el*1.0);
  // THE END (~1.1 s after the strike): the water falls back into a second splash — a wave runs out over the floor, droplets burst
  if(el>1.05&&el<2.9){
   float e2=el-1.1;float Rw=sk*(20.+230.*(1.-exp(-e2*4.2)));
   sum+=vec3(1.4,3.4,5.)*exp(-pow((rd-Rw)/(10.*sk),2.))*exp(-e2*2.4)*.9*step(0.,e2);
   sum+=vec3(1.6,3.2,4.6)*exp(-pow((el-1.12)/.09,2.))*bell((px-floorAt-vec2(0.,-40.*sk))/(vec2(130.,80.)*sk))*.8;
  }
  // ---- THE SPLASH (references: glossy water forms, thick sheets flowing out to a pool, drop-tipped petals, fine strands + mist) ----
  // phase 0 at the strike; phase 1, a smaller splash of the falling water, at the end (~1.1 s later)
  float ph=el<1.05?0.:1.1,le=el-ph,amp=el<1.05?1.:.78;
  float lean=(hash(sdd+3.)-.5)*80.*sk;
  float grow=1.-exp(-le*9.),fall=smoothstep(.5,1.0,le),act=step(0.,le)*(1.-step(1.05,le));
  // the pool: a glossy, rippling sheet of water on the floor with a bright foamy rim
  {
   float spreadP=1.-exp(-el*3.6);
   vec2 pq2=(px-floorAt)/vec2((60.+170.*spreadP)*sk,(21.+58.*spreadP)*sk);
   float rP=length(pq2),inP=1.-smoothstep(.86,1.,rP),keepP=smoothstep(0.,.2,el)*(1.-smoothstep(2.7,3.9,el));
   if(inP>.002){
    float nP=fbm(vec3(px*.035+vec2(el*.5,0.),el*.6));
    float rim=exp(-pow((rP-.9)/.07,2.));
    vec3 colP=waterShade(sat(rP*.8),nP,rim*.9+.5*exp(-pow((rP-.55-.05*sin(el*6.))/.05,2.)))+vec3(2.2,2.8,3.2)*rim*.5;
    wc=mix(wc,colP,inP*.62*keepP);wa=max(wa,inP*.62*keepP);
   }
  }
  if(act>.5&&abs(px.x-target.x)<360.*sk&&px.y>target.y-300.*sk&&px.y<floorAt.y+110.*sk){
   // the column: a fat, wavering trunk with a bulb at its head
   float h=(250.*sk)*amp*grow*(1.-fall*.9);
   vec2 base=fc+vec2(0.,6.*sk),top=base+vec2(sin(le*11.)*7.*sk+lean*.5,-h);
   if(h>3.){
    vec2 ab=top-base;float tn=clamp(dot(px-base,ab)/dot(ab,ab),0.,1.);
    vec2 pn=base+ab*tn;float rc=mix(80.,30.,tn)*sk*amp*(1.+.12*sin(tn*18.-le*26.));
    float bulb=length(px-top)/(34.*sk*amp);
    float rag=(fbm(vec3(px*.09,le*4.))-.5)*.55;   // a torn, turbulent outline
    float ec=min(length(px-pn)/rc,bulb)+rag;
    float nc=fbm(vec3(px.x*.07,px.y*.05-le*7.,le));
    float bd=1.-smoothstep(.8,1.,ec);
    if(bd>.002){
     float sideC=(px.x-pn.x)/rc;
     float flow=pow(1.-abs(2.*fbm(vec3(px.x*.05,px.y*.03-le*9.,3.))-1.),5.);   // streaks of water running up the trunk
     float spec=exp(-pow((sideC+.42)/.12,2.))*.6+.35*exp(-pow((sideC-.55)/.1,2.))*nc;
     float rimL=exp(-pow((ec-.9)/.08,2.));
     vec3 colC=waterShade(ec,nc,spec)+vec3(1.3,2.2,2.8)*rimL*.9+vec3(.8,1.6,2.0)*flow*.6;
     float aC=bd*mix(.38,.95,smoothstep(.4,.95,ec));
     vec2 nrm=normalize(px-pn+vec2(.001));
     bg=texture2D(u_bg,v_uv-nrm*vec2(1.,-1.)*bd*(1.-ec)*9./u_size).rgb;
     wc=mix(wc,colC,aC);wa=max(wa,aC);
    }
   }
   // petals: thick sheets leave the base, rise in an arc and fall outward, each ending in a drop
   for(int k=0;k<12;k++){
    float j=float(k),sd=(hash(j+sdd*1.3+7.)-.5)*2.,hk=hash(j+3.+sdd);
    float side=sign(sd+.0001);
    vec2 root=fc+vec2(sd*(34.+hk*50.)*sk*amp,(hash(j+8.)-.3)*12.*sk);
    float H=(100.+hash(j+5.+sdd)*190.)*sk*amp*grow*(1.-fall*.95);
    float reach=(50.+hash(j+9.+sdd)*150.)*sk*amp*(.4+.6*grow);
    vec2 p0=root,p1=root+vec2(side*reach*.35+lean*.6,-H*1.45),p2=root+vec2(side*reach*1.25+lean,-H*.28+fall*H*.3);
    if(H>3.){
     float dmin=1e5,tt=0.;vec2 cp=p0,prev=p0;
     for(int i=1;i<=9;i++){
      float f=float(i)/9.;vec2 pt=bez(p0,p1,p2,f);
      vec2 d=pt-prev;float pr=clamp(dot(px-prev,d)/dot(d,d),0.,1.);vec2 c=prev+d*pr;float dd=length(px-c);
      if(dd<dmin){dmin=dd;tt=(float(i-1)+pr)/9.;cp=c;}
      prev=pt;
     }
     float wdk=mix(46.,12.,pow(tt,.8))*sk*amp*(.75+.25*hk);
     float tipD=length(px-p2)/(15.*sk*amp+.5);
     // a ragged, tearing outline: the sheet frays into fingers towards its end
     float rag=(fbm(vec3(px*.10+vec2(j*3.,0.),le*3.))-.5)*(.35+.75*smoothstep(.15,1.,tt));
     float e=min(dmin/wdk,tipD)+rag;
     float bd=1.-smoothstep(.78,1.,e);
     // the far end breaks up into ligaments and drops
     float brk=smoothstep(0.,.3,fbm(vec3(tt*5.-le*6.,dmin*.14,j+9.))-tt*.5+.18);
     bd*=mix(1.,brk,smoothstep(.35,.8,tt));
     if(bd>.002){
      float nk=fbm(vec3(tt*4.-le*5.,dmin*.1,j));
      float up=sat((cp.y-px.y)/(wdk*.8)+.5);
      float flow=pow(1.-abs(2.*fbm(vec3(tt*9.-le*8.,dmin*.12,j+4.))-1.),6.);   // thin streams running along the sheet
      float rimL=exp(-pow((e-.9)/.07,2.));
      float spec=exp(-pow((e-.5)/.13,2.))*up*.7+.35*exp(-pow((e-.2)/.1,2.))*nk;
      vec3 col=waterShade(e,nk,spec)+vec3(1.5,2.4,3.0)*rimL*.9+vec3(.8,1.7,2.1)*flow*.55+vec3(1.6,2.2,2.6)*smoothstep(.62,.85,nk)*.2;
      float aK=bd*mix(.3,.95,smoothstep(.38,.95,e))*(hash(j+sdd+50.)<.5?behindW:1.);   // see-through in the middle, solid and bright at the rim
      vec2 nr=normalize(px-cp+vec2(.001));
      bg=texture2D(u_bg,v_uv-nr*vec2(1.,-1.)*bd*(1.-e)*8./u_size).rgb;   // the sheet bends what is behind it
      wc=mix(wc,col,aK);wa=max(wa,aK);
     }
    }
   }
   // thin strands with beads thrown far out
   for(int k=0;k<14;k++){
    float j=float(k),sd=(hash(j+31.+sdd)-.5)*2.,side=sign(sd+.0001);
    vec2 root=floorAt+vec2(sd*30.*sk,-6.*sk);
    float H=(70.+hash(j+33.)*150.)*sk*amp*grow*(1.-fall*.9),reach=(120.+hash(j+35.)*170.)*sk*amp*(.5+.5*grow);
    vec2 p0=root,p1=root+vec2(side*reach*.5,-H*1.6),p2=root+vec2(side*reach*1.3,-H*.1);
    if(H>3.){
     float dmin=1e5,tt=0.;vec2 prev=p0;
     for(int i=1;i<=8;i++){float f=float(i)/8.;vec2 pt=bez(p0,p1,p2,f);vec2 d=pt-prev;float pr=clamp(dot(px-prev,d)/dot(d,d),0.,1.);float dd=length(px-(prev+d*pr));if(dd<dmin){dmin=dd;tt=(float(i-1)+pr)/8.;}prev=pt;}
     float bead=.55+.7*pow(.5+.5*sin(tt*34.+j*2.+le*18.),3.);
     float wdk=(1.5+1.6*(1.-tt))*sk*bead;
     float c=exp(-dmin*dmin/(wdk*wdk*.6))*(1.-smoothstep(.8,1.,tt))*(1.-fall);
     sum+=vec3(1.6,3.4,4.8)*c*.9*(hash(j+sdd+60.)<.5?behindW:1.);
    }
   }
   for(int k=0;k<90;k++){   // a fine mist of tiny droplets thrown off the crown
    float fi=float(k),aa=le-.02-hash(fi+90.)*.18,lf=.35+hash(fi+91.)*.6;
    if(aa<0.||aa>=lf)continue;
    float ang=hash(fi+92.)*3.14159,spd=(60.+hash(fi+93.)*260.)*sk*amp;
    vec2 vel=vec2(cos(ang)*spd*(hash(fi+94.)<.5?-1.:1.),-(80.+hash(fi+95.)*240.)*sk*amp);
    vec2 c=floorAt+vec2(0.,-20.*sk)+vel*aa+vec2(0.,.5*480.*sk*aa*aa);
    vec2 tl=-(vel+vec2(0.,480.*sk*aa))*.016;
    float rr=(1.1+hash(fi+96.)*1.5)*sqrt(sk);
    float u=sat(dot(px-c,tl)/max(.5,dot(tl,tl))),sd=length(px-c-tl*u);
    sum+=vec3(1.5,3.2,4.4)*exp(-sd*sd/(rr*rr))*(1.-aa/lf)*.9;
   }
   sum+=vec3(.15,.6,1.2)*bell((px-floorAt-vec2(0.,-60.*sk))/(vec2(150.,110.)*sk))*exp(-le*2.)*act*.7;   // the cool glow around the splash
  }
  // droplets thrown out (the first splash) and, at the end, the second burst
  if(el<2.8&&abs(px.x-target.x)<360.&&px.y>target.y-320.&&px.y<floorAt.y+60.){
   for(int k=0;k<56;k++){
    float fi=float(k);bool second=k>=34;
    float born=second?1.1+hash(fi+9.)*.15:0.,a=el-born-hash(fi+4.)*.03,life=.5+hash(fi+31.)*.8;
    if(a<0.||a>=life)continue;
    float ang=fi*2.39996+sdd,sp=(80.+hash(fi+21.)*240.)*sk*(second?1.2:1.);
    vec2 vel=vec2(cos(ang)*sp*(1.+.7*(hash(sdd+5.)-.5)*sign(cos(ang))),-(120.+hash(fi+8.)*260.)*sk*(second?1.15:1.));
    vec2 root=floorAt+vec2(cos(ang)*18.*sk,-12.);
    vec2 c=root+vel*a+vec2(0.,.5*520.*sk*a*a),pv=vel+vec2(0.,520.*sk*a),tail=-pv*.022;
    float rr2=(4.+hash(fi+2.)*7.)*sqrt(sk);vec2 d2=(px-c)/rr2;
    float blob=1.-smoothstep(.7,1.,length(d2));
    float u=sat(dot(px-c,tail)/max(1.,dot(tail,tail))),sd=length(px-c-tail*u);
    float streak=exp(-sd*sd/(rr2*rr2*.5))*.55;
    vec3 col=mix(vec3(.15,.7,1.3),vec3(2.6,3.2,3.8),exp(-pow(length(d2-vec2(-.35,-.4)),2.)*5.));
    sum+=(col*blob+vec3(.4,1.4,2.2)*streak)*(1.-a/life)*.95;
   }
  }
  if(el>.15&&el<2.0){   // rain falling back
   for(int k=0;k<26;k++){
    float fi=float(k),born=.15+hash(fi+50.)*1.1,a=el-born;if(a<0.)continue;
    float x=target.x+(hash(fi+51.)-.5)*280.*sk,y0=target.y-210.*sk,y=y0+a*560.,yend=floorAt.y+(hash(fi+52.)-.5)*34.;
    if(y>yend)continue;
    float sd2=segment(px,vec2(x,y-14.),vec2(x,y));sum+=vec3(.5,1.7,2.6)*exp(-sd2*sd2/1.1)*.6;
   }
  }
 }
 float mistA=0.;vec3 mistC=vec3(0.);
 if(el>.12&&el<3.0&&abs(px.x-target.x)<210.&&px.y>target.y-220.&&px.y<floorAt.y+30.){
  for(int k=0;k<14;k++){
   float fi=float(k),born=.12+hash(fi+12.)*(k<8?.5:1.2),a=el-born,life=1.1+hash(fi+27.)*.8;
   if(a<0.||a>life)continue;
   vec2 c=floorAt+vec2((hash(fi+6.)-.5)*130.*sk,-8.)+vec2((hash(fi+7.)-.5)*a*20.,-a*(34.+hash(fi+3.)*30.)*sk);
   vec2 qq=(px-c)/vec2(24.+a*30.,18.+a*24.);
   if(length(qq)<1.6){
    float n=fbm(vec3(qq*2.1,fi*1.3-t*.4)),shape=1.-length(qq)+(n-.5)*.5;
    float o=smoothstep(-.1,.7,shape)*sin(a/life*3.14159)*.26;
    mistC+=(1.-mistA)*o*mix(vec3(.55,.72,.86),vec3(.85,.94,1.),n);mistA+=(1.-mistA)*o;
   }
  }
 }
 vec3 color=bg+sum;
 color=mix(color,wc+sum*.65,wa);
 color=color*(1.-mistA)+mistC;
 color=color/(vec3(1.)+max(color-bg0,0.)*.43);
 vec2 ed=min(v_uv,1.-v_uv)*u_size;color=mix(bg0,color,smoothstep(0.,110.,min(ed.x,ed.y)));
 gl_FragColor=vec4(color,1.);
}
`;
  const HIT = 1.25, LIFE = 5000, SIZE = .40, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  let P = null;
  const prog = () => P || (P = root.VfxGL?.make({ frag: FRAG }));
  function draw(g, e, t01, p, a, cw) {
    const pr = prog(); if (!pr || !a || Math.hypot(p.x - a.x, p.y - a.y) < cw * 1.6) return false;
    const low = root.BattlePolish?.quality === 'low', s = cw / 217, t = clamp(t01) * LIFE / 1000;
    const C = { x: a.x, y: a.y - cw * .65 }, T = { x: p.x, y: p.y - cw * .65 };
    return pr.draw(g, { t, s, caster: C, target: T, pad: { l: 440, r: 480, t: 380, b: 320 }, mask: e.maskCv, res: low ? .8 : 1.5, u: { u_hit: HIT, u_blastScale: SIZE * (e.scale || 1), u_seed: (((e.seed || 7) * 0.6180339) % 1 + 1) % 1 } });
  }
  root.WaterLanceGL = { draw, ready: () => !!prog()?.ready(), TIMING: { life: LIFE, hit: Math.round(HIT * 1000) } };
})(globalThis);
