/* v98.1222 · ICE "Ray of Frost" (sample) — a second ice look from the owner's reference screenshots (a cast flare with rays + snow glitter · a bright cyan BEAM from caster to target with a halo and sparkles · an expanding frost sphere · a burst of long sharp white crystal spikes).
   Charge: a soft refractive frost sphere at the palm with a shimmering rim, a flare with rays, snow glitter, the seal + snowflake arms → release .90: the beam reaches the target within 0.1 s and holds (wavering, bending the scene behind it) until ~2 s
   → STRIKE at 1.0 s: white-blue flash with an anamorphic streak and rays, an expanding frost bubble (refraction), a fan of 30 glowing crystal spikes that grow in an instant and shatter into splinters at the end, frost + cracks on the floor, falling snow glitter.
   IceRayGL.draw(g, e, t01, p, a, cw) · TIMING = {life, hit} ms · opt-in look 'iceRay' of 'ice' · sound assets/audio/sfx/vfx/ice2.mp3 */
(function (root) {
  'use strict';
  const FRAG = `precision highp float;
uniform sampler2D u_mask;uniform float u_hasMask;
uniform sampler2D u_bg;uniform sampler2D u_noise;
uniform vec2 u_size;uniform vec2 u_off;uniform vec2 u_caster;uniform vec2 u_target;uniform vec2 u_feet;
uniform float u_dist;uniform float u_t;uniform float u_hit;uniform float u_blastScale;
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
 vec3 col=u<-.34?vec3(.34,.66,1.0):u<.34?vec3(.96,1.06,1.16):vec3(.16,.42,.84);
 col*=.84+.28*(.5+.5*sin(f*7.+seed*9.+u*2.));
 float ridge=exp(-pow((abs(u)-.34)/.045,2.))*.7+exp(-pow((1.-abs(u))/.07,2.))*.8;
 float bevel=exp(-(cut-x)/(W*.12+.5))*.8;                                // glint along the cut top
 col+=vec3(1.3,1.8,2.3)*(ridge*.7+bevel);
 return vec4(col,a);
}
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
 vec2 dir=normalize(target-caster+vec2(.0001,0.)),nor=vec2(-dir.y,dir.x);
 // ---- lens collapsing on the palm ----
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
   sum+=envelope*(vec3(.12,.25,.45)*rim+vec3(.7,1.5,2.4)*lip*(.16+.84*glint));
  }
 }
 // ---- charge: a soft frost sphere at the palm (a refractive bubble with a shimmering rim), a bright flare with rays, snow glitter ----
 if(charge>.5){
  vec2 d=px-caster;float r=length(d),R=(14.+ch*34.),fade=smoothstep(.18,.34,t);
  float an=atan(d.y,d.x);
  if(r<R*1.5){
   float inside=1.-smoothstep(R*.92,R,r);
   vec2 off=(d/max(r,1.))*vec2(1.,-1.)*inside*(r/R)*9./u_size*fade;
   bg=texture2D(u_bg,v_uv-off).rgb;
   float shimmer=.6+.4*fbm(vec3(cos(an)*2.,sin(an)*2.,t*3.));
   sum+=vec3(.5,1.4,2.4)*exp(-pow((r-R)/(2.2+ch*1.5),2.))*shimmer*fade;   // the rim
   sum+=vec3(.15,.45,.9)*inside*(.5+.5*fbm(vec3(d*.08,t*1.2)))*fade*.55;
  }
  float rays=pow(sat(fbm(vec3(cos(an)*2.4,sin(an)*2.4,t*2.))*1.7-.3),2.);
  sum+=vec3(3.,5.,8.)*rays*exp(-r/(34.+ch*40.))*ch*fade*.9+vec3(6.,8.,10.)*bell(d/(9.+ch*10.))*fade;
 }
 float gathering=smoothstep(.18,.42,t)*(1.-smoothstep(.90,1.01,t));
 if(gathering>.001){
  float r=72.+ch*12.;vec2 gc=u_feet,gd=px-gc;
  if(abs(gd.x)<118.&&abs(gd.y)<62.){
   vec2 q=gd/vec2(1.,.34);
   if(length(q)<r+12.){
    vec2 s=vec2(.25,.25/.34);
    sum+=(seal(q+s,r,t)+seal(q-s,r,t)+seal(q+vec2(s.x,-s.y),r,t)+seal(q+vec2(-s.x,s.y),r,t))*.25*gathering*(gd.y<0.?behindW:1.);
    float an=atan(q.y,q.x)+t*.3,arm=exp(-pow(abs(sin(an*3.))*length(q)/2.2,2.))*step(length(q),r*.72)*.6;
    sum+=vec3(.6,1.5,2.4)*arm*gathering*(gd.y<0.?behindW:1.);
   }
  }
 }
 if(t>.2){   // snow glitter around the caster and, later, the target
  for(int k=0;k<30;k++){
   float fi=float(k),life=fract(t*.5+hash(fi)),ang=fi*2.4+t*.7;
   vec2 c=caster+vec2(cos(ang)*(18.+hash(fi+3.)*50.),sin(ang)*(14.+hash(fi+5.)*38.)-life*30.);
   float tw=.5+.5*sin(t*14.+fi*3.);sum+=vec3(2.4,4.,6.)*sparkle(px,c,1.6+hash(fi+7.)*1.4)*tw*sin(life*3.14159)*smoothstep(.2,.4,t)*(1.-smoothstep(1.4,2.2,t))*.8;
  }
 }
 vec2 cq=px-caster;float rel=t>=.90?exp(-(t-.90)*40.):0.,windup=smoothstep(.48,.86,t)*(1.-smoothstep(.89,.96,t));
 sum+=vec3(2.,4.,7.)*(exp(-dot(cq,cq)/360.)+exp(-abs(cq.y)*.55-abs(cq.x)*.02)*.4)*(windup+rel)*.8;
 // ---- RAY OF FROST: a beam from the palm that reaches the target at once and holds, wavering, until it fades ----
 float beamK=(1.-smoothstep(1.7,2.15,t));
 if(t>=.90&&beamK>.01){
  float f=sat((t-.90)/.10);vec2 tip=mix(caster,target,f);
  float along=dot(px-caster,dir),side=dot(px-caster,nor),len=length(tip-caster),age=t-.90;
  if(along>-12.&&along<len+14.&&abs(side)<80.){
   float sway=sin(along*.045-age*38.)*3.2+sin(along*.12-age*57.)*1.6+sin(along*.021+age*11.)*4.*smoothstep(0.,160.,along);
   float s2=side-sway,w=(8.+3.*sin(age*26.+along*.04))*(.7+.3*sat(along/90.))*sk;
   float env=smoothstep(-12.,10.,along)*(1.-smoothstep(len-6.,len+14.,along));
   float n=fbm(vec3(along*.05-age*22.,s2*.22,age*1.4));
   vec2 off=nor*vec2(1.,-1.)*(s2/w)*exp(-s2*s2/(w*w*6.))*7.*env*beamK/u_size;
   bg=vec3(texture2D(u_bg,v_uv-off*1.2).r,texture2D(u_bg,v_uv-off).g,texture2D(u_bg,v_uv-off*.8).b);
   float core=exp(-s2*s2/(w*w*.22)),mid=exp(-abs(s2)/(w*1.7))*(.55+.7*n),halo=exp(-abs(s2)/(w*6.));
   sum+=(vec3(8.,10.,12.)*core+vec3(.35,1.5,2.9)*mid+vec3(.08,.35,.9)*halo)*env*beamK;
   // frosty streaks and glitter riding the beam
   sum+=vec3(1.4,3.,4.8)*pow(sat(fbm(vec3(along*.09-age*34.,s2*.5,3.))*1.5-.35),2.)*exp(-abs(s2)/(w*2.5))*env*beamK*.7;
   for(int k=0;k<6;k++){float fi=float(k),a0=fract(fi*.37+age*(.8+fi*.13))*len;sum+=vec3(3.,5.,8.)*sparkle(px,caster+dir*a0+nor*((hash(fi+age*0.)-.5)*w*2.),2.2*sk)*env*beamK*.5;}
  }
  vec2 hp=(px-tip)/vec2(34.,34.);sum+=vec3(1.,3.,6.)*bell(hp)*f*beamK*.8;   // the head of the beam
 }
 // ---- the strike on the target ----
 if(el>=0.){
  vec2 c0=target+vec2(0.,6.*sk),rv=px-c0;float rr=length(rv),an=atan(rv.y,rv.x);
  float flash=exp(-el*18.);
  vec2 q=(px-c0)/vec2(120.*sk,105.*sk);
  float edgeN=fbm(vec3(q*3.8,el*4.));
  float white=1.-smoothstep(.42,1.15,length(q)+(edgeN-.5)*.4);
  sum+=vec3(9.,11.,15.)*white*flash+vec3(.5,1.5,3.6)*bell(q*.6)*exp(-el*5.);
  // anamorphic streak + radial rays of light
  sum+=vec3(3.,5.5,9.)*exp(-abs(rv.y)/(3.*sk)-abs(rv.x)/(180.*sk))*exp(-el*6.)*.9;
  float rays=pow(sat(fbm(vec3(cos(an)*2.8,sin(an)*2.8,floor(el*20.)*.7))*1.6-.25),2.);
  sum+=vec3(2.,4.4,8.)*rays*exp(-rr/(150.*sk))*exp(-el*4.5);
  // an expanding frost sphere: a translucent bubble that bends the scene
  if(el<.7){
   float Rs=sk*(30.+190.*(1.-exp(-el*7.))),e2=(rr-Rs)/(sk*14.);
   float pressure=exp(-e2*e2)*exp(-el*4.),inside=(1.-smoothstep(Rs*.85,Rs,rr))*exp(-el*3.);
   vec2 nrm=rv/max(rr,1.);vec2 deflect=vec2(nrm.x,-nrm.y)*(pressure*22.+inside*10.*rr/max(Rs,1.))*sk/u_size;
   bg=vec3(texture2D(u_bg,v_uv-deflect*1.25).r,texture2D(u_bg,v_uv-deflect).g,texture2D(u_bg,v_uv-deflect*.75).b);
   sum+=vec3(.4,1.1,2.1)*pressure*(.45+.55*pow(abs(dot(nrm,vec2(.81,-.58))),3.))+vec3(.1,.35,.7)*inside*(.5+.5*fbm(vec3(rv*.04,el*2.)));
  }
  vec2 lq=(px-target-vec2(0.,40.*sk))/(vec2(320.,240.)*sk);
  float light=bell(lq)*(.9*exp(-el*4.)+.25*exp(-el*1.6));
  bg=bg*(1.+vec3(.4,1.0,1.8)*light)+vec3(.03,.10,.2)*light;
  // the burst of spikes: long, sharp, glowing icicles shot out in a fan from the strike
  float grow=1.-exp(-el*15.),die=1.-smoothstep(1.08,1.45,el);   /* the crystals crack at ~1.1 s after the strike (t = 2.1 s, the same moment as the sound) and burst */
  if(abs(px.x-target.x)<330.*sk&&abs(px.y-target.y)<260.*sk){
   for(int k=0;k<18;k++){
    float j=float(k),u=hash(j+3.);
    float ang=(j/18.-.5)*5.0+(hash(j+5.)-.5)*.45;   // a fan: straight up ±143°, nothing straight down
    float len=(62.+hash(j+9.)*72.)*sk*(.6+.4*cos(ang*.55))*grow*(.35+.65*die);
    float wd=(19.+hash(j+11.)*14.)*sk*(.4+.6*die);
    vec4 c=crystalB(px,c0,ang,len,wd,j);
    float flare=1.+.8*exp(-pow((el-.05*u)/.12,2.));
    float bk=hash(j+77.)<.5?behindW:1.;wc=mix(wc,c.rgb*flare,c.a*bk);wa=max(wa,c.a*bk);
    sum+=vec3(.2,.6,1.2)*exp(-segment(px,c0,c0+vec2(sin(ang),-cos(ang))*len)/(4.*sk))*grow*die*.2;
   }
   if(el<1.6){   // splinters flying off
    for(int k=0;k<20;k++){
     float fi=float(k),a=el-hash(fi+4.)*.03,life=.5+hash(fi+31.)*.9;
     if(a>=0.&&a<life){
      float ang=fi*2.39996,sp=(120.+hash(fi+21.)*340.)*sk;
      vec2 vel=vec2(cos(ang)*sp,-(50.+hash(fi+8.)*260.)*sk);
      vec2 c=c0+vel*(1.-exp(-a*2.6))/2.6+vec2(0.,.5*480.*sk*a*a);
      vec4 s=crystalB(px,c,fi*1.7+a*(4.+hash(fi)*8.),(9.+hash(fi+2.)*9.)*sk*(1.-.5*a/life),(4.2+hash(fi+3.)*3.6)*sk*(1.-.3*a/life),fi);
      wc=mix(wc,s.rgb,s.a*(1.-a/life*.5));wa=max(wa,s.a*(1.-a/life*.5));
     }
    }
   }
  }
  // THE END: the standing crystals crack with a flash and burst into many chunky pieces that fly out, tumble and fall, with a puff of frost dust and glitter
  if(el>1.05&&el<2.9&&abs(px.x-target.x)<360.*sk&&abs(px.y-target.y)<280.*sk){
   sum+=vec3(2.2,3.8,6.)*exp(-pow((el-1.12)/.1,2.))*bell((px-c0)/(vec2(170.,110.)*sk))*.9;
   for(int k=0;k<48;k++){
    float fi=float(k),born=1.10+hash(fi+60.)*.25,a=el-born,life=.6+hash(fi+61.)*.6;
    if(a<0.||a>life)continue;
    float jj=floor(hash(fi+62.)*18.),angj=(jj/18.-.5)*5.0+(hash(jj+5.)-.5)*.45;
    float lj=(62.+hash(jj+9.)*72.)*sk*(.6+.4*cos(angj*.55))*.55;
    vec2 p0=c0+vec2(sin(angj),-cos(angj))*lj*hash(fi+63.);
    vec2 outv=normalize(p0-c0+vec2(hash(fi+64.)-.5,hash(fi+65.)-.5)*14.+vec2(.001));
    float sp=(60.+hash(fi+66.)*240.)*sk;
    vec2 c=p0+(outv*sp+vec2(0.,-50.*sk*hash(fi+67.)))*(1.-exp(-a*2.2))/2.2+vec2(0.,.5*440.*sk*a*a);
    float fade=1.-smoothstep(.55,1.,a/life);
    vec4 sh=crystalB(px,c,fi*1.9+a*(4.+hash(fi)*10.),(7.+hash(fi+2.)*11.)*sk*(1.-.35*a/life),(3.4+hash(fi+3.)*3.4)*sk,fi);
    wc=mix(wc,sh.rgb*(1.+.5*step(.7,hash(fi+9.))),sh.a*fade);wa=max(wa,sh.a*fade);
    sum+=vec3(2.4,3.6,5.)*exp(-dot((px-c)/(2.6*sk+1.),(px-c)/(2.6*sk+1.))*1.6)*fade*step(.55,hash(fi+11.))*.7;
   }
   float puff=fbm(vec3((px-c0)*.03,el*2.))*exp(-pow(length((px-c0)/vec2(150.,90.)/sk),2.))*exp(-(el-1.1)*2.2);
   sum+=vec3(.5,1.1,1.7)*puff*.6;
  }
  // frost laid on the floor, with cracks
  float spread=1.-exp(-el*5.);
  vec2 pq=(px-floorAt)/vec2(130.*sk*(.25+.75*spread),44.*sk*(.25+.75*spread));
  float patch=1.-smoothstep(.72,1.05,length(pq)),keep=smoothstep(0.,.25,el)*(1.-smoothstep(2.6,3.9,el));
  float vein=1.-abs(2.*fbm(vec3(px*.05,3.))-1.);
  bg=mix(bg,mix(vec3(.62,.82,.98),vec3(.92,.98,1.),pow(vein,5.))*(.45+.9*dot(bg,vec3(.33))),patch*.5*keep*farB);
  sum+=vec3(1.,2.1,3.)*pow(vein,12.)*patch*keep*.7*farB;
  // falling snow glitter over the target
  for(int k=0;k<40;k++){
   float fi=float(k),a=el-.1-hash(fi+60.)*.8;if(a<0.||a>2.2)continue;
   vec2 c=target+vec2((hash(fi+61.)-.5)*260.*sk+sin(a*3.+fi)*10.,-130.*sk*hash(fi+62.)+a*(24.+hash(fi+63.)*30.));
   sum+=vec3(2.6,4.2,6.)*sparkle(px,c,1.8)*(.5+.5*sin(t*16.+fi*5.))*(1.-a/2.2)*.8;
  }
 }
 vec3 color=bg+sum;
 color=mix(color,wc+sum*.55,wa);
 color=color/(vec3(1.)+max(color-bg0,0.)*.43);
 vec2 ed=min(v_uv,1.-v_uv)*u_size;color=mix(bg0,color,smoothstep(0.,110.,min(ed.x,ed.y)));
 gl_FragColor=vec4(color,1.);
}
`;
  const HIT = 1.00, LIFE = 4000, SIZE = .40, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  let P = null;
  const prog = () => P || (P = root.VfxGL?.make({ frag: FRAG }));
  function draw(g, e, t01, p, a, cw) {
    const pr = prog(); if (!pr || !a || Math.hypot(p.x - a.x, p.y - a.y) < cw * 1.6) return false;
    const low = root.BattlePolish?.quality === 'low', s = cw / 217, t = clamp(t01) * LIFE / 1000;
    const C = root.VfxGL.palmOf(e, a, cw), T = { x: p.x, y: p.y - cw * .65 };
    return pr.draw(g, { t, s, caster: C, feet: e.feet || a, target: T, pad: { l: 440, r: 480, t: 400, b: 320 }, mask: e.maskCv, res: low ? .8 : 1.5, u: { u_hit: HIT, u_blastScale: SIZE * (e.scale || 1) } });
  }
  root.IceRayGL = { draw, ready: () => !!prog()?.ready(), TIMING: { life: LIFE, hit: Math.round(HIT * 1000) } };
})(globalThis);
