/* v98.1208 · WATER GL (sample, NOT wired into the game) — the water attack in the same standard as Fireball I / Lightning (js/vfx-gl.js runtime, stage space = world / (cw/217)).
   Timeline (s): charge at the palm .18–.90 (a ball of water, a seal + ripples on the ground, orbiting droplets, drops drawn inward, lens collapsing on the palm) → release .90 → the jet flies to the target (a swaying rope of water that bends the scene behind it, a bright head, drops shed along the path) → HIT
   → white-blue flash, a refractive pressure ring, a central column and a crown of spikes, ballistic droplets, rain falling back, mist, a wet patch on the floor with ripples + caustics + glints.   Not registered in VfxKit / town-battle on purpose: view it in vfx-gl-preview.html.
   WaterGL.draw(g, e, t01, p, a, cw) · TIMING = {life, hit} ms */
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
void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size;
 float behindW=1.-texture2D(u_mask,v_uv).a*u_hasMask;   /* 1 = nothing of the target here, 0 = the body hides whatever is BEHIND it */
 float t=u_t,el=t-u_hit;
 float flight=step(.90,t)*(1.-step(u_hit,t)),ch=sat((t-.18)/.48),charge=step(.18,t)*(1.-step(.90,t));
 vec2 caster=u_caster,target=u_target,floorAt=target+vec2(0.,141.);
 float farB=(px.y<floorAt.y)?behindW:1.;   /* the FAR half of anything on the floor is behind the body */
 vec3 bg=texture2D(u_bg,v_uv).rgb,bg0=bg,sum=vec3(0.),wc=vec3(0.);float wa=0.;
 float size=sqrt(u_blastScale/.40);
 vec2 dir=normalize(target-caster+vec2(.0001,0.)),nor=vec2(-dir.y,dir.x);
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
 // ---- charge: a ball of water at the palm, a seal and ripples on the ground, droplets drawn in ----
 if(charge>.5){
  float rad=mix(4.,15.,ch);vec2 q=(px-caster)/rad;
  if(length(q)<1.4){
   vec4 s=sphere(q,t,1.);
   float fade=smoothstep(.18,.34,t);
   wc=mix(wc,s.rgb,s.a*fade);wa=max(wa,s.a*fade);
   sum+=vec3(.15,.6,1.2)*bell(q*.6)*.5*fade;
  }
 }
 float gathering=smoothstep(.18,.42,t)*(1.-smoothstep(.90,1.01,t));
 if(gathering>.001){
  float r=72.+ch*12.;vec2 gc=u_feet,gd=px-gc;
  if(abs(gd.x)<115.&&abs(gd.y)<60.){
   vec2 q=gd/vec2(1.,.34);
   if(length(q)<r+12.){
    vec2 s=vec2(.25,.25/.34);
    sum+=(seal(q+s,r,t)+seal(q-s,r,t)+seal(q+vec2(s.x,-s.y),r,t)+seal(q+vec2(-s.x,s.y),r,t))*.25*gathering*(gd.y<0.?behindW:1.);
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
 vec2 cq=px-caster;float rel=t>=.90?exp(-(t-.90)*55.):0.,windup=smoothstep(.48,.86,t)*(1.-smoothstep(.89,.96,t));
 sum+=vec3(1.6,3.6,5.6)*(exp(-dot(cq,cq)/300.)+exp(-abs(cq.y)*.7-abs(cq.x)*.025)*.26)*(windup+rel)*.8;
 // ---- the jet ----
 float traveled=0.;
 if(t>=.90){
  float f=flight>.5?sat((t-.90)/max(.05,u_hit-.90)):1.;
  vec2 center=mix(caster,target,f);
  float fromPalm=dot(px-caster,dir);traveled=length(center-caster);
  float lag=traveled-fromPalm,side=dot(px-center,nor),age=t-.90;
  if(fromPalm>=0.&&lag>=-24.&&lag<u_dist&&abs(side)<70.&&(flight>.5||el<.20)){
   float d=max(lag,0.),u=d/u_dist;
   float sway=(sin(d*.045-age*30.)*4.5+sin(d*.09-age*41.)*2.)*smoothstep(0.,70.,d)*(1.-.4*u);
   float width=mix(30.,9.,smoothstep(0.,.7,u))*(1.+.12*sin(d*.12-age*35.));
   float s2=side-sway,edge=abs(s2)/max(width,.5);
   float n=fbm(vec3(d*.055-age*15.,s2*.15,age*2.));
   float cap=smoothstep(-24.,3.,lag)*smoothstep(0.,2.5,fromPalm)*(1.-smoothstep(.50,1.,u));
   if(el>=0.)cap*=1.-smoothstep(0.,.2,el);
   float body=(1.-smoothstep(.72,1.,edge))*cap;
   if(body>.002){
    float spec=exp(-pow((s2+width*.42)/(width*.13),2.))*(.55+.45*n);
    // the jet bends the scene behind it
    vec2 off=nor*vec2(1.,-1.)*(s2/max(width,1.))*10.*body/u_size;
    bg=vec3(texture2D(u_bg,v_uv-off*1.15).r,texture2D(u_bg,v_uv-off).g,texture2D(u_bg,v_uv-off*.85).b);
    vec3 col=waterShade(edge,n,spec);
    wc=mix(wc,col,body*.92);wa=max(wa,body*.92);
   }
   sum+=vec3(.1,.45,.9)*exp(-abs(s2)/(width*1.8))*exp(-d*.004)*cap*.45;
  }
  // the head: a bright ball of water leading the jet
  if(flight>.5){
   vec2 hq=vec2(dot(px-center,dir)/40.,dot(px-center,nor)/26.);
   if(length(hq)<1.){vec4 s=sphere(hq,t,3.);wc=mix(wc,s.rgb,s.a);wa=max(wa,s.a);}
   vec2 halo=(px-center)/vec2(70.,60.);sum+=vec3(.1,.5,1.1)*exp(-dot(halo,halo)*2.6)*.5;
  }
  // drops shed along the path, falling as they cool
  for(int k=0;k<40;k++){
   float fi=float(k),u0=(fi+hash(fi))/40.,born=.90+(u_hit-.90)*u0,a=t-born,life=.35+hash(fi+9.)*.5;
   if(a<0.||a>life)continue;
   vec2 c=caster+(target-caster)*u0+nor*(hash(fi+4.)-.5)*16.+vec2((hash(fi+6.)-.5)*14.*a,a*a*190.-a*18.);
   float rr=2.+hash(fi+2.)*3.;vec2 d=(px-c)/rr;
   sum+=vec3(1.1,2.9,4.4)*exp(-dot(d,d)*1.2)*(1.-a/life)*.9;
  }
 }
 // ---- impact ----
 if(el>=0.){
  float ef=el;
  float flash=exp(-el*26.),lift=1.-exp(-el*22.);
  vec2 q=(px-target-vec2(0.,14.+11.*lift))/vec2(110.*size,95.*size);
  float edgeN=fbm(vec3(q*3.8,el*4.));
  float white=1.-smoothstep(.45,1.15,length(q)+(edgeN-.5)*.4);
  sum+=vec3(8.,10.,12.)*white*flash+vec3(.4,1.5,3.)*bell(q*.55)*exp(-el*9.);
  // pressure front: a refractive ring that bends the whole scene
  if(el<.55){
   vec2 delta=px-(target+vec2(0.,28.*size));float dist=length(delta),front=size*(170.+130.*(1.-exp(-el*11.)));
   vec2 normal=delta/max(dist,.01);float e2=(dist-front)/(size*20.),pressure=exp(-e2*e2)*exp(-el*8.);
   vec2 deflect=vec2(normal.x,-normal.y)*pressure*26.*size/u_size;
   bg=vec3(texture2D(u_bg,v_uv-deflect*1.2).r,texture2D(u_bg,v_uv-deflect).g,texture2D(u_bg,v_uv-deflect*.78).b);
   sum+=vec3(.3,.9,1.7)*pressure*(.4+.6*pow(abs(dot(normal,vec2(.81,-.58))),3.));
  }
  // cool light on the scene + the wet patch spreading over the floor
  vec2 lq=(px-target-vec2(0.,40.*size))/(vec2(320.,240.)*size);
  float light=bell(lq)*(.8*exp(-el*5.5)+.2*exp(-el*2.2));
  bg=bg*(1.+vec3(.25,1.0,2.0)*light)+vec3(.01,.08,.2)*light;
  float spread=1.-exp(-el*6.);
  vec2 pq=(px-floorAt)/vec2(140.*size*(.3+.7*spread),46.*size*(.3+.7*spread));
  float patch=1.-smoothstep(.7,1.1,length(pq));
  float wet=smoothstep(0.,.3,el)*(1.-smoothstep(2.4,3.9,el));
  bg*=1.-patch*.36*wet;
  vec2 rp=(px-floorAt)/vec2(1.,.33);float rd=length(rp);
  float rip=0.;
  for(int k=0;k<4;k++){float rk=(el*150.-float(k)*34.)*size;if(rk>0.)rip+=exp(-pow((rd-rk)/(5.*size),2.))*exp(-float(k)*.4);}
  sum+=vec3(.35,1.1,1.7)*rip*patch*exp(-el*1.3)*.9*farB;
  float rid=1.-abs(2.*fbm(vec3(px*.045+vec2(el*.7,0.),el*.8))-1.);
  sum+=vec3(.25,.95,1.35)*pow(rid,6.)*patch*exp(-el*.75)*1.5*farB;   // caustics
  sum+=vec3(3.,3.4,3.8)*step(.94,n3(vec3(px*.33,floor(el*16.))))*patch*exp(-el*1.0);
  // central column and the crown
  if(el<1.7&&abs(px.x-target.x)<330.*size&&px.y>target.y-270.*size&&px.y<floorAt.y+40.){
   float h=170.*size*(1.-exp(-el*10.))*(1.-smoothstep(.35,1.15,el));
   float ly=floorAt.y-px.y,lx=px.x-target.x-sin(ly*.05-el*22.)*4.*size;
   if(h>2.&&ly>-4.&&ly<h){
    float w=(56.*size)*pow(max(.001,1.-ly/h),.5)*(1.+.14*sin(ly*.09-el*28.));
    float n=fbm(vec3(lx*.09,ly*.06-el*6.,el));
    float edge=abs(lx)/max(w,1.),body=(1.-smoothstep(.7,1.,edge))*(1.-smoothstep(.82,1.,ly/h)*.6);
    float spec=exp(-pow((lx+w*.4)/(w*.14),2.))*.6;
    wc=mix(wc,waterShade(edge,n,spec),body*.9);wa=max(wa,body*.9);
   }
   for(int k=0;k<16;k++){
    float j=float(k),a=j*.3927+hash(j+3.)*.3;
    float Rk=(28.+hash(j+9.)*80.)*size*(1.-exp(-el*8.));
    vec2 root=floorAt+vec2(cos(a)*Rk,sin(a)*Rk*.33);
    float Hk=(46.+hash(j+5.)*115.)*size*(1.-exp(-(el-.01*hash(j))*12.))*exp(-el*1.5);
    float ly2=root.y-px.y,lx2=px.x-root.x-cos(a)*(.45*ly2+.9*ly2*ly2/max(Hk,1.));
    if(Hk>2.&&ly2>-3.&&ly2<Hk){
     float w2=(22.+hash(j+1.)*14.)*size*pow(max(.001,1.-ly2/Hk),.6);
     float n2=fbm(vec3(lx2*.12,ly2*.1-el*5.,j));
     float e2=abs(lx2)/max(w2,.8),b2=(1.-smoothstep(.65,1.,e2))*step(0.,w2);
     float bk2=hash(j+77.)<.5?behindW:1.;wc=mix(wc,waterShade(e2*.8,n2*.8,exp(-pow((lx2+w2*.35)/(w2*.2+.5),2.))*.35),b2*.78*bk2);wa=max(wa,b2*.78*bk2);
    }
   }
  }
  // droplets thrown out: parabolas with a short streak behind each
  if(el<1.3&&abs(px.x-target.x)<340.&&px.y>target.y-300.&&px.y<floorAt.y+60.){
   for(int k=0;k<40;k++){
    float fi=float(k),a=el-hash(fi+4.)*.03,life=.45+hash(fi+31.)*.7;
    if(a>=0.&&a<life){
     float ang=fi*2.39996,sp=(80.+hash(fi+21.)*230.)*size;
     vec2 vel=vec2(cos(ang)*sp,-(120.+hash(fi+8.)*260.)*size);
     vec2 root=floorAt+vec2(cos(ang)*18.*size,-12.);
     vec2 c=root+vel*a+vec2(0.,.5*520.*size*a*a);
     vec2 pv=vel+vec2(0.,520.*size*a),tail=-pv*.022;
     float rr=(3.2+hash(fi+2.)*5.)*sqrt(size);vec2 d=(px-c)/rr;
     float blob=1.-smoothstep(.7,1.,length(d));
     float u=sat(dot(px-c,tail)/max(1.,dot(tail,tail))),sd=length(px-c-tail*u);
     float streak=exp(-sd*sd/(rr*rr*.5))*.55;
     vec3 col=mix(vec3(.15,.7,1.3),vec3(2.6,3.2,3.8),exp(-pow(length(d-vec2(-.35,-.4)),2.)*5.));
     sum+=(col*blob+vec3(.4,1.4,2.2)*streak)*(1.-a/life)*.95;
    }
   }
  }
  // rain falling back
  if(el>.15&&el<1.9){
   for(int k=0;k<28;k++){
    float fi=float(k),born=.15+hash(fi+50.)*.8,a=el-born;if(a<0.)continue;
    float x=target.x+(hash(fi+51.)-.5)*280.*size,y0=target.y-210.*size,y=y0+a*560.,yend=floorAt.y+(hash(fi+52.)-.5)*34.;
    if(y>yend)continue;
    sum+=vec3(.5,1.7,2.6)*exp(-segment(px,vec2(x,y-14.),vec2(x,y))*segment(px,vec2(x,y-14.),vec2(x,y))/1.1)*.6;
   }
  }
 }
 // mist rising from the splash
 float mistA=0.;vec3 mistC=vec3(0.);
 if(el>.12&&el<2.8&&abs(px.x-target.x)<200.&&px.y>target.y-220.&&px.y<floorAt.y+30.){
  for(int k=0;k<14;k++){
   float fi=float(k),born=.12+hash(fi+12.)*.5,a=el-born,life=1.1+hash(fi+27.)*.8;
   if(a<0.||a>life)continue;
   vec2 c=floorAt+vec2((hash(fi+6.)-.5)*130.*size,-8.)+vec2((hash(fi+7.)-.5)*a*20.,-a*(34.+hash(fi+3.)*30.)*size);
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
  const HIT = 1.30, LIFE = 4200, SIZE = .40, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  let P = null;
  const prog = () => P || (P = root.VfxGL?.make({ frag: FRAG }));
  function draw(g, e, t01, p, a, cw) {
    const pr = prog(); if (!pr || !a || Math.hypot(p.x - a.x, p.y - a.y) < cw * 1.6) return false;
    const low = root.BattlePolish?.quality === 'low', s = cw / 217, t = clamp(t01) * LIFE / 1000;
    const C = root.VfxGL.palmOf(e, a, cw), T = { x: p.x, y: p.y - cw * .65 };
    return pr.draw(g, { t, s, caster: C, feet: e.feet || a, target: T, pad: { l: 440, r: 480, t: 360, b: 320 }, mask: e.maskCv, res: low ? .8 : 1.5, u: { u_hit: HIT, u_blastScale: SIZE * (e.scale || 1) } });
  }
  root.WaterGL = { draw, ready: () => !!prog()?.ready(), TIMING: { life: LIFE, hit: Math.round(HIT * 1000) } };
})(globalThis);
