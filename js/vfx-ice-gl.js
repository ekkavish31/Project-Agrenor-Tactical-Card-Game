/* v98.1211 · ICE GL (sample, NOT wired into the game) — the ice attack: HARD, ANGULAR, BRITTLE (crystal prisms with flat facets and bright ridge lines — no soft blobs, no water look).
   Charge at the palm (a spinning star of crystals, a frost seal with snowflake arms, shards standing up and orbiting, frost flakes drawn in, lens collapsing) → a long crystal lance flies to the target (cold mist trail, tumbling shards shed)
   → HIT: white-blue flash with a hard four-point glint, a refractive ring, the floor frosts over with veins and racing cracks, a bloom of crystals shoots up from the floor, 36 angular shards burst out and tumble, frost glitter, low mist; the bloom cracks and shrinks away at the end.
   IceGL.draw(g, e, t01, p, a, cw) · TIMING = {life, hit} ms · view in vfx-gl-preview.html */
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
 vec3 col=u<-.34?vec3(.16,.46,.82):u<.34?vec3(.78,.94,1.):vec3(.07,.24,.56);
 col*=.82+.32*(.5+.5*sin(f*13.+seed*9.+u*3.));
 float ridge=exp(-pow((abs(u)-.34)/.035,2.))*.8+exp(-pow((1.-abs(u))/.05,2.))*.9;
 col+=vec3(1.3,1.8,2.3)*ridge*.7;
 col+=vec3(2.,2.5,3.)*exp(-pow((f-.9)/.04,2.))*.5*(1.-abs(u));
 return vec4(col,a);
}
void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size;
 float behindW=1.-texture2D(u_mask,v_uv).a*u_hasMask;   /* 1 = nothing of the target here, 0 = the body hides whatever is BEHIND it */
 float t=u_t,el=t-u_hit;
 float flight=step(.90,t)*(1.-step(u_hit,t)),ch=sat((t-.18)/.48),charge=step(.18,t)*(1.-step(.90,t));
 vec2 caster=u_caster,target=u_target,floorAt=target+vec2(0.,141.);
 float farB=(px.y<floorAt.y)?behindW:1.;   /* the FAR half of anything on the floor is behind the body */
 vec3 bg=texture2D(u_bg,v_uv).rgb,bg0=bg,sum=vec3(0.),wc=vec3(0.);float wa=0.;
 float size=sqrt(u_blastScale/.40);
 vec2 dir=normalize(target-caster),nor=vec2(-dir.y,dir.x);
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
 // ---- charge: a spinning star of crystals at the palm, a frost seal on the ground, shards orbiting, flakes drawn in ----
 if(charge>.5){
  float fade=smoothstep(.18,.34,t),sc=mix(.4,1.,ch);
  for(int k=0;k<6;k++){
   float j=float(k),ang=j*1.0472+t*1.6;
   vec4 c=crystal(px,caster,ang,(12.+ch*16.)*sc,(3.2+ch*2.6)*sc,j);
   wc=mix(wc,c.rgb,c.a*fade);wa=max(wa,c.a*fade);
  }
  vec2 hq=(px-caster)/(9.*sc+2.);sum+=vec3(1.4,2.4,3.6)*bell(hq*.9)*fade+vec3(.2,.6,1.2)*bell(hq*.25)*fade*.5;
 }
 float gathering=smoothstep(.18,.42,t)*(1.-smoothstep(.90,1.01,t));
 if(gathering>.001){
  float r=72.+ch*12.;vec2 gc=u_feet,gd=px-gc;
  if(abs(gd.x)<118.&&abs(gd.y)<62.){
   vec2 q=gd/vec2(1.,.34);
   if(length(q)<r+12.){
    vec2 s=vec2(.25,.25/.34);
    sum+=(seal(q+s,r,t)+seal(q-s,r,t)+seal(q+vec2(s.x,-s.y),r,t)+seal(q+vec2(-s.x,s.y),r,t))*.25*gathering*(gd.y<0.?behindW:1.);
    // six frost arms of a snowflake across the seal
    float an=atan(q.y,q.x)+t*.3,arm=exp(-pow(abs(sin(an*3.))*length(q)/2.2,2.))*step(length(q),r*.72)*.6;
    sum+=vec3(.6,1.5,2.4)*arm*gathering*(gd.y<0.?behindW:1.);
   }
   for(int k=0;k<8;k++){   // shards of ice orbiting at the seal, standing up from the floor
    float j=float(k),a=j*.7854+(t-.18)*3.1,depth=sin(a);
    vec2 root=gc+vec2(cos(a)*(r+4.),depth*(r+4.)*.34);
    vec4 c=crystal(px,root,sin(a*2.)*.25,(10.+hash(j+2.)*18.)*gathering,3.+hash(j)*2.,j);
    float dm=depth<0.?.55:1.;wc=mix(wc,c.rgb*dm,c.a*.95);wa=max(wa,c.a*.95);
   }
  }
 }
 if(charge>.5&&abs(px.x-caster.x)<113.&&px.y>caster.y-105.&&px.y<caster.y+115.){
  for(int k=0;k<34;k++){   // flakes of frost drawn into the palm
   float fi=float(k),q=fract(t*1.4+hash(fi*7.)),angle=fi*2.399+q*.8,r=(1.-q)*86.;
   vec2 c=caster+vec2(cos(angle)*r,sin(angle)*r*.52+(1.-q)*38.);
   float radius=1.+hash(fi)*1.2;vec2 d=(px-c)/radius;
   float energy=sin(q*3.14159)*smoothstep(.18,.32,t)*(1.-smoothstep(.64,.78,t));
   sum+=vec3(1.6,3.0,4.4)*(exp(-dot(d,d)*1.5)*energy)*.85;
  }
 }
 vec2 cq=px-caster;float rel=t>=.90?exp(-(t-.90)*55.):0.,windup=smoothstep(.48,.86,t)*(1.-smoothstep(.89,.96,t));
 sum+=vec3(2.,4.,6.)*(exp(-dot(cq,cq)/300.)+exp(-abs(cq.y)*.7-abs(cq.x)*.025)*.26)*(windup+rel)*.8;
 // ---- projectile: a long crystal lance, a frozen trail of mist and shed shards ----
 if(t>=.90){
  float f=flight>.5?sat((t-.90)/max(.05,u_hit-.90)):1.;
  vec2 center=mix(caster,target,f);
  float fromPalm=dot(px-caster,dir),traveled=length(center-caster),lag=traveled-fromPalm,side=dot(px-center,nor),age=t-.90;
  if(flight>.5){
   float ang=atan(dir.x,-dir.y);
   vec2 base=center-dir*84.;
   vec4 c=crystal(px,base,ang,150.,24.,1.);wc=mix(wc,c.rgb,c.a);wa=max(wa,c.a);
   vec4 c2=crystal(px,base+nor*9.,ang+.07,96.,10.,2.);wc=mix(wc,c2.rgb*.9,c2.a*.9);wa=max(wa,c2.a*.9);
   vec4 c3=crystal(px,base-nor*9.,ang-.07,84.,10.,3.);wc=mix(wc,c3.rgb*.9,c3.a*.9);wa=max(wa,c3.a*.9);
   vec2 hl=(px-center)/vec2(80.,50.);sum+=vec3(.5,1.3,2.4)*exp(-dot(hl,hl)*2.4)*.55;
  }
  if(fromPalm>=0.&&lag>=-10.&&lag<u_dist&&abs(side)<70.&&(flight>.5||el<1.4)){   // trailing cold mist
   float d=max(lag,0.),u=d/u_dist;
   float n=fbm(vec3(d*.035-age*5.,side*.07,age*.8));
   float w=mix(16.,34.,smoothstep(0.,.5,u));
   float m=exp(-pow(side/(w*(.6+.7*n)),2.))*smoothstep(.35,.85,n)*exp(-d*.0035)*(1.-smoothstep(.0,1.,u));
   float tail=el>=0.?exp(-el*2.2):1.;
   sum+=vec3(.55,1.1,1.6)*m*.5*smoothstep(-10.,10.,lag)*tail;
  }
  for(int k=0;k<22;k++){   // shards shedding from the lance, tumbling down
   float fi=float(k),u0=(fi+hash(fi))/22.,born=.90+(u_hit-.90)*u0,a=t-born,life=.5+hash(fi+9.)*.5;
   if(a<0.||a>life)continue;
   vec2 c=caster+(target-caster)*u0+nor*(hash(fi+4.)-.5)*22.+vec2((hash(fi+6.)-.5)*16.*a,a*a*150.);
   vec4 s=crystal(px,c,fi+a*5.,(10.+hash(fi+2.)*12.)*(1.-a/life*.6),3.4,fi);
   wc=mix(wc,s.rgb,s.a);wa=max(wa,s.a);
  }
 }
 // ---- impact: it shatters ----
 if(el>=0.){
  float flash=exp(-el*26.),lift=1.-exp(-el*22.);
  vec2 q=(px-target-vec2(0.,14.+11.*lift))/vec2(95.*size,85.*size);
  float edgeN=fbm(vec3(q*3.8,el*4.));
  float white=1.-smoothstep(.45,1.1,length(q)+(edgeN-.5)*.4);
  sum+=vec3(8.,10.,13.)*white*flash+vec3(.5,1.4,2.8)*bell(q*.55)*exp(-el*10.);
  vec2 sq=px-target;   // a hard four-point glint
  sum+=vec3(5.,7.,9.)*(exp(-abs(sq.x)/(2.5*size)-abs(sq.y)/(60.*size))+exp(-abs(sq.y)/(2.5*size)-abs(sq.x)/(60.*size)))*exp(-el*16.)*.7;
  if(el<.5){
   vec2 delta=px-(target+vec2(0.,28.*size));float dist=length(delta),front=size*(165.+120.*(1.-exp(-el*12.)));
   vec2 normal=delta/max(dist,.01);float e2=(dist-front)/(size*17.),pressure=exp(-e2*e2)*exp(-el*9.);
   vec2 deflect=vec2(normal.x,-normal.y)*pressure*24.*size/u_size;
   bg=vec3(texture2D(u_bg,v_uv-deflect*1.25).r,texture2D(u_bg,v_uv-deflect).g,texture2D(u_bg,v_uv-deflect*.75).b);
   sum+=vec3(.35,.9,1.6)*pressure*(.4+.6*pow(abs(dot(normal,vec2(.81,-.58))),3.));
  }
  vec2 lq=(px-target-vec2(0.,40.*size))/(vec2(300.,230.)*size);
  float light=bell(lq)*(.8*exp(-el*5.5)+.2*exp(-el*2.2));
  bg=bg*(1.+vec3(.35,.9,1.6)*light)+vec3(.03,.10,.18)*light;
  // frost over the floor: whitened, veined, cracked
  float spread=1.-exp(-el*5.);
  vec2 pq=(px-floorAt)/vec2(150.*size*(.25+.75*spread),50.*size*(.25+.75*spread));
  float patch=1.-smoothstep(.72,1.05,length(pq));
  float keep=smoothstep(0.,.25,el)*(1.-smoothstep(2.6,3.9,el));
  float vein=1.-abs(2.*fbm(vec3(px*.05,3.))-1.);
  vec3 frost=mix(vec3(.62,.82,.98),vec3(.92,.98,1.),pow(vein,5.));
  bg=mix(bg,frost*(.45+.9*dot(bg,vec3(.33))),patch*.58*keep*farB);
  sum+=vec3(1.,2.1,3.)*pow(vein,12.)*patch*keep*.8*farB;
  if(patch>.001){
   for(int k=0;k<10;k++){   // cracks racing out across the floor
    float j=float(k),ang=j*.6283+hash(j+2.)*.4,R=(70.+hash(j+3.)*90.)*size*spread;
    vec2 e=floorAt+vec2(cos(ang)*R,sin(ang)*R*.33);
    vec2 d=e-floorAt,pp=px-floorAt;
    float best=1e5;vec2 prev=vec2(0.);
    for(int i=1;i<=6;i++){
     float f=float(i)/6.;vec2 qv=d*f+vec2(-d.y,d.x)/max(length(d),1.)*(hash(j*7.+float(i))-.5)*16.*size*sin(f*3.14);
     best=min(best,segment(pp,prev,qv));prev=qv;
    }
    sum+=vec3(1.4,2.5,3.6)*exp(-best*best/1.4)*keep*.7*farB;
   }
  }
  // crystal bloom from the floor + shatter shards
  if(abs(px.x-target.x)<340.*size&&px.y>target.y-300.*size&&px.y<floorAt.y+30.){
   float grow=1.-exp(-el*13.),die=1.-smoothstep(2.3,3.2,el);
   for(int k=0;k<9;k++){
    float j=float(k),side=(j-4.)/4.;
    vec2 root=floorAt+vec2(side*(60.+hash(j+3.)*50.)*size,(hash(j+8.)-.5)*16.*size);
    float len=(80.+hash(j+5.)*110.)*size*(1.-abs(side)*.35)*grow*(.35+.65*die),wd=(16.+hash(j+1.)*10.)*size*(.35+.65*die);
    vec4 c=crystal(px,root,side*.62+(hash(j+6.)-.5)*.3,len,wd,j);
    float tip=1.+.4*exp(-pow((el-.06*j-.35)/.07,2.));
    float bk=hash(j+77.)<.5?behindW:1.;wc=mix(wc,c.rgb*tip,c.a*bk);wa=max(wa,c.a*bk);
   }
   if(el>2.25&&el<4.){   // the end: the standing crystals crack and burst into small splinters that glitter and fall
    sum+=vec3(1.6,2.6,3.6)*exp(-pow((el-2.4)/.12,2.))*bell((px-floorAt-vec2(0.,-45.*size))/(vec2(140.,80.)*size))*.7;
    for(int k=0;k<56;k++){
     float fi=float(k),born=2.35+hash(fi+60.)*.55,a=el-born,life=.55+hash(fi+61.)*.55;
     if(a<0.||a>life)continue;
     float j=floor(hash(fi+62.)*9.),sd=(j-4.)/4.;
     vec2 root=floorAt+vec2(sd*(60.+hash(j+3.)*50.)*size,(hash(j+8.)-.5)*16.*size);
     float ca=sd*.62+(hash(j+6.)-.5)*.3,cl=(80.+hash(j+5.)*110.)*size*(1.-abs(sd)*.35)*.55;
     vec2 p0=root+vec2(sin(ca),-cos(ca))*cl*hash(fi+63.);
     float an=hash(fi+64.)*6.2832,sp=(40.+hash(fi+65.)*190.)*size;
     vec2 vel=vec2(cos(an)*sp+sd*60.*size,-(30.+hash(fi+66.)*150.)*size+sin(an)*sp*.3);
     vec2 c=p0+vel*(1.-exp(-a*2.2))/2.2+vec2(0.,.5*430.*size*a*a);
     float fade=1.-smoothstep(.55,1.,a/life);
     vec4 sh=crystal(px,c,fi*1.9+a*(5.+hash(fi)*9.),(4.+hash(fi+2.)*9.)*size,(1.5+hash(fi+3.)*1.8)*size,fi);
     wc=mix(wc,sh.rgb*(1.+.5*step(.7,hash(fi+9.))),sh.a*fade);wa=max(wa,sh.a*fade);
     vec2 gq=(px-c)/(2.6*size+1.);sum+=vec3(2.4,3.4,4.4)*exp(-dot(gq,gq)*1.6)*fade*step(.55,hash(fi+11.))*.8;
    }
   }
   if(el<1.5){
    for(int k=0;k<36;k++){
     float fi=float(k),a=el-hash(fi+4.)*.03,life=.5+hash(fi+31.)*.9;
     if(a>=0.&&a<life){
      float ang=fi*2.39996,sp=(110.+hash(fi+21.)*330.)*size;
      vec2 vel=vec2(cos(ang)*sp,-(60.+hash(fi+8.)*300.)*size);
      vec2 c=target+vec2(0.,10.)+vel*(1.-exp(-a*2.6))/2.6+vec2(0.,.5*480.*size*a*a);
      vec4 s=crystal(px,c,fi*1.7+a*(4.+hash(fi)*8.),(10.+hash(fi+2.)*18.)*size*(1.-.5*a/life),(3.6+hash(fi+3.)*3.4)*size,fi);
      wc=mix(wc,s.rgb,s.a*(1.-a/life*.5));wa=max(wa,s.a*(1.-a/life*.5));
     }
    }
   }
  }
  // glitter of frost dust + low mist
  sum+=vec3(3.,4.,5.)*step(.955,n3(vec3(px*.4,floor(el*14.))))*patch*keep*.9;
  sum+=vec3(1.5,2.6,3.6)*step(.985,n3(vec3(px*.3+floor(el*9.)*3.1,5.)))*exp(-el*.8)*bell((px-target)/(vec2(180.,130.)*size))*1.2;
 }
 float mistA=0.;vec3 mistC=vec3(0.);
 if(el>.1&&el<3.0&&abs(px.x-target.x)<230.&&px.y>floorAt.y-120.&&px.y<floorAt.y+30.){
  for(int k=0;k<12;k++){
   float fi=float(k),born=.1+hash(fi+12.)*.6,a=el-born,life=1.4+hash(fi+27.)*.9;
   if(a<0.||a>life)continue;
   vec2 c=floorAt+vec2((hash(fi+6.)-.5)*200.*size+a*(hash(fi+7.)-.5)*30.,-4.-a*(8.+hash(fi+3.)*14.));
   vec2 qq=(px-c)/vec2(40.+a*26.,12.+a*9.);
   if(length(qq)<1.6){
    float n=fbm(vec3(qq*2.1,fi*1.3-t*.3)),shape=1.-length(qq)+(n-.5)*.5;
    float o=smoothstep(-.1,.7,shape)*sin(a/life*3.14159)*.3;
    mistC+=(1.-mistA)*o*mix(vec3(.6,.78,.92),vec3(.9,.97,1.),n);mistA+=(1.-mistA)*o;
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
  const HIT = 1.30, LIFE = 5000, SIZE = .40, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  let P = null;
  const prog = () => P || (P = root.VfxGL?.make({ frag: FRAG }));
  function draw(g, e, t01, p, a, cw) {
    const pr = prog(); if (!pr || !a || Math.hypot(p.x - a.x, p.y - a.y) < cw * 1.6) return false;
    const low = root.BattlePolish?.quality === 'low', s = cw / 217, t = clamp(t01) * LIFE / 1000;
    const C = root.VfxGL.palmOf(e, a, cw), T = { x: p.x, y: p.y - cw * .65 };
    return pr.draw(g, { t, s, caster: C, feet: e.feet || a, target: T, pad: { l: 440, r: 480, t: 380, b: 320 }, mask: e.maskCv, res: low ? .8 : 1.5, u: { u_hit: HIT, u_blastScale: SIZE * (e.scale || 1) } });
  }
  root.IceGL = { draw, ready: () => !!prog()?.ready(), TIMING: { life: LIFE, hit: Math.round(HIT * 1000) } };
})(globalThis);
