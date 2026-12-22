/* v98.1217 · WIND GL — the wind attack in the same standard as Fireball I / Lightning / Ice (js/vfx-gl.js runtime, stage space = world / (cw/217)).
   Charge: a volumetric vortex (fbm air, spiral-warped) at the palm that TWISTS the picture behind it (rotated refraction), streaks of air spiralling in, leaves orbiting, gusts swirling on a seal on the ground, lens collapsing → release
   → the flight: a crescent of wind (pointed tips, white-green edge) with a refractive wake of curved streaks, leaves torn from the ground along the path
   → HIT: two crossing cuts swept across the target, a refractive air burst, radial speed lines, a dust ring over the floor, 26 leaves blown out and curling away, and a gust that keeps climbing the target in a helix before it fades.
   WindGL.draw(g, e, t01, p, a, cw) · TIMING = {life, hit} ms · opt-in look 'windGL' of 'wind' (VfxKit) · view in vfx-gl-preview.html */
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
 return vec3(.30,1.25,.75)*(frame*.68+hexagram*1.20+accents*.56)+vec3(1.6,3.0,2.2)*(glyph*.89+nib*.62)+vec3(.06,.50,.28)*exp(-radial*.37);
}

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
// a leaf: pointed ellipse with a midrib. c centre, ang rotation, len half length
vec4 leaf(vec2 p,vec2 c,float ang,float len,float seed){
 vec2 q=rot(-ang)*(p-c);
 float x=q.x/len;if(abs(x)>1.)return vec4(0.);
 float w=len*.42*pow(1.-abs(x),.75);
 if(abs(q.y)>w+1.)return vec4(0.);
 float a=1.-smoothstep(w-.7,w+.2,abs(q.y));
 vec3 g=mix(vec3(.16,.46,.10),vec3(.52,.68,.14),hash(seed));
 vec3 col=g*(.75+.5*smoothstep(-w,w,q.y));
 col+=vec3(.5,.7,.3)*exp(-pow(q.y/(w*.12+.3),2.))*.8;   // midrib
 return vec4(col,a);
}
float cm=0.;
// crescent blade: x forward, outer circle radius R, the inner circle (same radius) set back by thick. cm = signed distance to its surface (inside > 0)
vec4 crescent(vec2 q,float R,float thick,float flow,float age){
 float dO=R-length(q-vec2(-R*.18,0.)),dI=length(q-vec2(-R*.18-thick,0.))-R;
 float m=min(dO,dI);cm=m;
 if(m<-3.)return vec4(0.);
 float a=smoothstep(-3.,6.,m);
 float n=fbm(vec3(q.x*.07-age*flow,q.y*.18,age*1.2));
 float rim=exp(-abs(m-1.5)/2.2);
 vec3 col=mix(vec3(.14,.55,.38),vec3(.85,1.5,1.15),n)*(.8+.5*sat(m/(thick*.6)))+vec3(3.,3.6,3.)*rim;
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
   sum+=envelope*(vec3(.08,.30,.18)*rim+vec3(.8,1.6,1.1)*lip*(.16+.84*glint));
  }
 }
 // ---- charge: a vortex at the palm that twists the air itself, streaks spiralling in, leaves orbiting, a swirl on the ground ----
 if(charge>.5){
  vec2 d=px-caster;float r=length(d),R=(36.+ch*48.);
  if(r<R*1.6&&r>.5){
   float twist=ch*2.6*exp(-r/(R*.55));   // the picture behind turns around the palm, more near the centre
   vec2 dd=rot(twist)*d;vec2 off=(dd-d)*vec2(1.,-1.)/u_size;
   bg=texture2D(u_bg,v_uv+off).rgb;
   float a=atan(d.y,d.x);
   {float sp=a+log(r+2.)*2.6-t*8.;vec2 w=vec2(cos(sp),sin(sp))*(r*.045+.4);float n=fbm(vec3(w*2.4+vec2(r*.04,0.),t*.4));
    float env=(1.-smoothstep(R*.45,R*1.7,r))*smoothstep(0.,R*.12,r)*ch*smoothstep(.18,.32,t);
    float dens=smoothstep(.24,.62,n)*env;vec3 col=mix(vec3(.12,.50,.36),vec3(.9,1.6,1.25),smoothstep(.55,.9,n));
    wc=mix(wc,col,dens*.62);wa=max(wa,dens*.62);}
   float arms=0.;
   for(int k=0;k<3;k++){float ph=a*(2.+float(k))+log(r+1.)*3.1-t*(9.+float(k)*3.)+float(k)*2.1;arms+=pow(.5+.5*sin(ph),14.)*(.5+.5*sin(ph*.37+float(k)));}
   sum+=vec3(.55,1.6,1.05)*arms*exp(-r/(R*.7))*smoothstep(0.,6.,r)*ch*smoothstep(.18,.32,t)*1.1;
   sum+=vec3(.25,.9,.6)*exp(-r*r/(R*R*.12))*ch*.5;
  }
  for(int k=0;k<9;k++){
   float j=float(k),aa=j*.698+t*(3.+hash(j)*2.),rr=(22.+hash(j+3.)*42.)*(.4+ch*.8);
   vec2 c=caster+vec2(cos(aa)*rr,sin(aa)*rr*.72);
   vec4 lf=leaf(px,c,aa+1.57+t*4.,7.+hash(j+5.)*8.,j);
   float a=lf.a*smoothstep(.18,.34,t);wc=mix(wc,lf.rgb,a);wa=max(wa,a);
   vec2 tg=vec2(-sin(aa),cos(aa)*.72)*18.;sum+=vec3(.5,1.3,.8)*exp(-pow(segment(px,c-tg,c),2.)/2.)*smoothstep(.18,.34,t)*.5;
  }
 }
 float gathering=smoothstep(.18,.42,t)*(1.-smoothstep(.90,1.01,t));
 if(gathering>.001){
  float r=72.+ch*12.;vec2 gc=u_feet,gd=px-gc;
  if(abs(gd.x)<118.&&abs(gd.y)<62.){
   vec2 q=gd/vec2(1.,.34);
   if(length(q)<r+12.){
    vec2 s=vec2(.25,.25/.34);
    sum+=(seal(q+s,r,t)+seal(q-s,r,t)+seal(q+vec2(s.x,-s.y),r,t)+seal(q+vec2(-s.x,s.y),r,t))*.25*gathering*(gd.y<0.?behindW:1.);
    float an=atan(q.y,q.x),rr=length(q);
    float sw=pow(.5+.5*sin(an*3.+rr*.09-t*10.),10.)*smoothstep(r,r*.3,rr)*step(rr,r);
    sum+=vec3(.5,1.5,1.0)*sw*gathering*.8;   // swirling gusts on the ground
   }
  }
 }
 if(charge>.5&&abs(px.x-caster.x)<113.&&px.y>caster.y-105.&&px.y<caster.y+115.){
  for(int k=0;k<30;k++){   // streaks of air drawn into the palm
   float fi=float(k),q=fract(t*1.5+hash(fi*7.)),angle=fi*2.399+q*1.6,r=(1.-q)*86.;
   vec2 c=caster+vec2(cos(angle)*r,sin(angle)*r*.55+(1.-q)*30.);
   vec2 tg=vec2(-sin(angle),cos(angle)*.55)*14.*(1.-q);
   float energy=sin(q*3.14159)*smoothstep(.18,.32,t)*(1.-smoothstep(.64,.78,t));
   float dl=segment(px,c,c+tg);sum+=vec3(1.1,2.8,1.9)*exp(-dl*dl/1.3)*energy*.8;
  }
 }
 vec2 cq=px-caster;float rel=t>=.90?exp(-(t-.90)*55.):0.,windup=smoothstep(.48,.86,t)*(1.-smoothstep(.89,.96,t));
 sum+=vec3(1.5,3.4,2.4)*(exp(-dot(cq,cq)/300.)+exp(-abs(cq.y)*.7-abs(cq.x)*.025)*.26)*(windup+rel)*.8;
 // ---- flight: a cutting crescent of wind with a refractive wake of curved streaks ----
 if(t>=.90&&flight>.5){
  float f=sat((t-.90)/max(.05,u_hit-.90)),age=t-.90;
  vec2 center=mix(caster,target,f);
  vec2 rel=px-center;vec2 q=vec2(dot(rel,dir),dot(rel,nor));
  // the air behind the blade: refraction in bands that bend away from the path
  float behind=-q.x;
  if(behind>-10.&&behind<340.&&abs(q.y)<96.){
   float k=behind/340.;
   vec2 off=nor*vec2(1.,-1.)*sign(q.y)*exp(-pow((abs(q.y)-(20.+40.*k))/(9.+14.*k),2.))*(1.-k)*smoothstep(-10.,10.,behind)*13./u_size;
   bg=vec3(texture2D(u_bg,v_uv-off*1.25).r,texture2D(u_bg,v_uv-off).g,texture2D(u_bg,v_uv-off*.8).b);
   float n=fbm(vec3(behind*.04-age*14.,q.y*.075,age*.8));
   float env=exp(-pow(q.y/(30.+80.*k),2.))*(1.-pow(k,1.3))*smoothstep(-10.,16.,behind);
   float dens=smoothstep(.26,.62,n)*env;
   wc=mix(wc,mix(vec3(.16,.52,.38),vec3(.8,1.4,1.1),n),dens*.7);wa=max(wa,dens*.7);
   for(int i=0;i<5;i++){
    float j=float(i),yy=(j-2.)*(13.+30.*k)+sin(behind*.05-age*28.+j*1.3)*(3.+9.*k);
    float streak=exp(-pow((q.y-yy)/(1.3+k*2.),2.))*smoothstep(0.,24.,behind)*(1.-smoothstep(.25,1.,k))*(.4+.6*fbm(vec3(behind*.09-age*30.,j*3.,1.)));
    sum+=vec3(.8,2.0,1.4)*streak*.75;
   }
  }
  vec4 cr=crescent(q,88.,30.,26.,age);
  wc=mix(wc,cr.rgb,cr.a);wa=max(wa,cr.a);
  if(cm<0.&&cm>-40.){float hn=fbm(vec3(q*.05,age*2.));sum+=vec3(.3,1.0,.65)*exp(cm/11.)*(.5+.8*hn)*.7;}   // a soft cloud of air around the blade
  vec2 hl=vec2(q.x/110.,q.y/90.);sum+=vec3(.25,.9,.55)*exp(-dot(hl,hl)*2.3)*.45;
  for(int k=0;k<8;k++){   // leaves torn along the way
   float fi=float(k),u0=(fi+hash(fi))/8.,born=.90+(u_hit-.90)*u0,a=t-born,life=.55+hash(fi+9.)*.5;
   if(a<0.||a>life)continue;
   vec2 c=caster+(target-caster)*u0+nor*(hash(fi+4.)-.5)*34.+vec2(a*26.*(hash(fi+6.)-.2),a*a*60.-a*20.);
   vec4 lf=leaf(px,c,fi*2.+a*9.,5.+hash(fi+2.)*5.,fi);wc=mix(wc,lf.rgb,lf.a);wa=max(wa,lf.a);
  }
 }
 // ---- impact: two crossing cuts, an air burst, a gust left spiralling around the target ----
 if(el>=0.){
  float flash=exp(-el*28.);
  vec2 tq=px-target;
  sum+=vec3(3.,4.2,3.4)*exp(-dot(tq,tq)/(2200.*size*size))*flash;
  for(int k=0;k<2;k++){   // the cuts: an arc revealed from one end to the other, tapering, then fading
   float j=float(k),ang=.62+j*1.9,sweep=sat(el/.10-j*.15);
   vec2 q=rot(-ang)*tq;
   float Rc=95.*size,cy=Rc*.55;
   vec2 pc=q-vec2(0.,-cy+0.);
   float rr=length(pc),an=atan(pc.x,-pc.y);   // 0 at the top of the arc
   float span=1.0,u=an/span;
   if(abs(u)<1.){
    float rev=smoothstep(-1.,-1.+2.*sweep,u)*step(-1.,u);
    float th=(1.-abs(u))*(16.*size+1.)+1.5;
    float d=abs(rr-Rc);
    float tn=fbm(vec3(u*6.+j*4.,d*.12,el*3.));float core=exp(-d*d/(th*th*.5))*rev*(.65+.7*tn),glow=exp(-d/(th*3.5))*rev*(.6+.8*tn);
    float fade=exp(-max(0.,el-.10)*8.);
    sum+=(vec3(4.2,5.2,4.4)*core+vec3(.5,1.5,1.0)*glow)*fade*(1.-j*.15);
   }
  }
  if(el<.55){   // the burst: a ring that bends the picture
   vec2 delta=px-(target+vec2(0.,20.*size));float dist=length(delta),front=size*(160.+150.*(1.-exp(-el*10.)));
   vec2 normal=delta/max(dist,.01);float e2=(dist-front)/(size*20.),pressure=exp(-e2*e2)*exp(-el*6.);
   vec2 deflect=vec2(normal.x,-normal.y)*pressure*30.*size/u_size;
   bg=vec3(texture2D(u_bg,v_uv-deflect*1.25).r,texture2D(u_bg,v_uv-deflect).g,texture2D(u_bg,v_uv-deflect*.75).b);
   sum+=vec3(.6,1.5,1.1)*pressure*(.3+.7*pow(abs(dot(normal,vec2(.81,-.58))),3.))*.7;
  }
  // a vortex ring: air rolling outward, textured, bright on its lit edge
  if(el<.7){
   vec2 rv=(px-(target+vec2(0.,40.*size)))/vec2(1.,.8);float rr=length(rv),Rv=size*(60.+210.*(1.-exp(-el*7.)));
   float an=atan(rv.y,rv.x);float rn=fbm(vec3(cos(an)*2.+rr*.02,sin(an)*2.,el*3.));
   float ring=exp(-pow((rr-Rv)/(size*(26.+30.*el)),2.))*exp(-el*3.0);
   float dens=ring*smoothstep(.2,.6,rn);
   wc=mix(wc,mix(vec3(.2,.6,.45),vec3(.95,1.6,1.3),rn),dens*.6);wa=max(wa,dens*.6);
  }
  // radial speed lines
  if(el<.4&&length(tq)<260.*size){
   float an=atan(tq.y,tq.x);
   for(int k=0;k<14;k++){
    float j=float(k),aj=j*.4488+hash(j+2.)*.3,r0=(30.+hash(j+3.)*40.)*size+el*(380.+hash(j+5.)*260.)*size;
    float r1=r0+(40.+hash(j+7.)*60.)*size*(1.-el*1.8);
    vec2 d0=vec2(cos(aj),sin(aj));
    float dl=segment(tq,d0*r0,d0*r1);
    sum+=vec3(1.6,3.2,2.4)*exp(-dl*dl/1.6)*(1.-el/.4)*.8;
   }
  }
  // dust ring on the ground
  vec2 rq=(px-floorAt)/vec2(1.,.33);float rd=length(rq),Rr=size*(30.+230.*(1.-exp(-el*5.)));
  float dust=exp(-pow((rd-Rr)/(26.*size),2.))*exp(-el*2.3)*(.4+.6*fbm(vec3(rq*.04,el*1.5)));
  bg=mix(bg,vec3(.62,.60,.52),dust*.55*farB);
  if(el>.05&&el<2.2&&abs(px.x-target.x)<260.&&px.y>floorAt.y-110.&&px.y<floorAt.y+30.){
   for(int k=0;k<12;k++){   // puffs of dust rolling out over the floor
    float fi=float(k),a=el-.04-hash(fi+80.)*.2,life=1.1+hash(fi+81.)*.8;if(a<0.||a>life)continue;
    float ang=fi*.5236+hash(fi+82.)*.4,sp=(70.+hash(fi+83.)*120.)*size;
    vec2 c=floorAt+vec2(cos(ang)*sp*(1.-exp(-a*2.))/2.,sin(ang)*sp*.33*(1.-exp(-a*2.))/2.-a*(6.+hash(fi+84.)*14.));
    vec2 qq=(px-c)/vec2(28.+a*30.,16.+a*16.);if(length(qq)<1.6){float n=fbm(vec3(qq*2.,fi*1.7-t*.3)),shape=1.-length(qq)+(n-.5)*.5;float o=smoothstep(-.1,.7,shape)*sin(a/life*3.14159)*.34*farB;wc=mix(wc,mix(vec3(.5,.5,.42),vec3(.82,.84,.72),n),o);wa=max(wa,o);}
   }
  }
  // leaves and debris blown out and curling away
  for(int k=0;k<26;k++){
   float fi=float(k),a=el-hash(fi+4.)*.04,life=.9+hash(fi+31.)*1.1;
   if(a<0.||a>life)continue;
   float ang=fi*2.39996,sp=(90.+hash(fi+21.)*260.)*size,curl=a*(1.6+hash(fi)*2.);
   vec2 v=rot(curl)*vec2(cos(ang),sin(ang)*.7)*sp;
   vec2 c=target+vec2(0.,12.)+v*(1.-exp(-a*2.2))/2.2+vec2(0.,-a*(18.+hash(fi+8.)*40.)*size+.5*90.*size*a*a);
   vec4 lf=leaf(px,c,fi*1.3+a*(6.+hash(fi)*8.),(5.+hash(fi+2.)*8.)*size*1.6,fi);
   float fade=1.-smoothstep(.6,1.,a/life);
   wc=mix(wc,lf.rgb,lf.a*fade);wa=max(wa,lf.a*fade);
  }
  // the lingering gust: a volumetric spiral of air climbing the target, with bright filaments and leaves inside
  if(el>.1&&el<2.5&&abs(px.x-target.x)<110.&&px.y>target.y-140.&&px.y<floorAt.y+20.){
   float keep=smoothstep(.1,.4,el)*(1.-smoothstep(1.5,2.5,el));
   float u=sat((floorAt.y-px.y)/(160.*size)),wd=(40.+70.*u)*size;
   float x=px.x-target.x+sin(u*7.-el*8.)*12.*u*size;
   float n=fbm(vec3(x*.045+cos(u*9.-el*10.)*.6,u*2.6-el*2.6,el*.4));
   float dens=smoothstep(.28,.60,n)*exp(-pow(x/wd,2.))*smoothstep(0.,.08,u)*(1.-smoothstep(.75,1.,u))*keep;
   wc=mix(wc,mix(vec3(.16,.55,.4),vec3(.9,1.55,1.2),smoothstep(.55,.9,n)),dens*.62);wa=max(wa,dens*.62);
   for(int k=0;k<14;k++){
    float j=float(k),uu=fract(j/14.+el*.5),ph=j*1.7+el*9.+uu*5.;
    vec2 c=vec2(target.x+cos(ph)*(30.+22.*uu)*size,floorAt.y-uu*150.*size+sin(ph)*8.*size);
    vec2 tg=vec2(-sin(ph),cos(ph)*.25)*22.*size;
    sum+=vec3(1.0,2.8,2.0)*exp(-pow(segment(px,c,c+tg),2.)/(1.8*size))*sin(uu*3.14159)*keep*(step(0.,sin(ph))*.55+.45)*.8*(sin(ph)<0.?behindW:1.);
   }
  }
 }
 vec3 color=bg+sum;
 color=mix(color,wc+sum*.5,wa);
 color=color/(vec3(1.)+max(color-bg0,0.)*.43);
 vec2 ed=min(v_uv,1.-v_uv)*u_size;color=mix(bg0,color,smoothstep(0.,110.,min(ed.x,ed.y)));
 gl_FragColor=vec4(color,1.);
}
`;
  const HIT = 1.20, LIFE = 4000, SIZE = .40, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  let P = null;
  const prog = () => P || (P = root.VfxGL?.make({ frag: FRAG }));
  function draw(g, e, t01, p, a, cw) {
    const pr = prog(); if (!pr || !a || Math.hypot(p.x - a.x, p.y - a.y) < cw * 1.6) return false;
    const low = root.BattlePolish?.quality === 'low', s = cw / 217, t = clamp(t01) * LIFE / 1000;
    const C = root.VfxGL.palmOf(e, a, cw), T = { x: p.x, y: p.y - cw * .65 };
    return pr.draw(g, { t, s, caster: C, feet: e.feet || a, target: T, pad: { l: 440, r: 480, t: 360, b: 320 }, mask: e.maskCv, res: low ? .8 : 1.5, u: { u_hit: HIT, u_blastScale: SIZE * (e.scale || 1) } });
  }
  root.WindGL = { draw, ready: () => !!prog()?.ready(), TIMING: { life: LIFE, hit: Math.round(HIT * 1000) } };
})(globalThis);
