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
 // v98.1555 · from the moment it leaves the hand: js/vfx-elem-gl.js
 vec3 color=bg+sum;
 color=mix(color,wc+sum*.5,wa);
 color=color/(vec3(1.)+max(color-bg0,0.)*.43);
 vec2 ed=min(v_uv,1.-v_uv)*u_size;color=mix(bg0,color,smoothstep(0.,110.,min(ed.x,ed.y)));
 gl_FragColor=vec4(color,1.);
}
`;
  const HIT = 1.20, SIZE = .40;   /* HIT: the old clock of the gathering */
  let P = null;
  const prog = () => P || (P = root.VfxGL?.make({ frag: FRAG }));
  function cast(g, e, t, p, a, cw) {
    const pr = prog(); if (!pr) return false;
    const low = root.BattlePolish?.quality === 'low', s = cw / 217;
    const C = root.VfxGL.palmOf(e, a, cw), T = { x: p.x, y: p.y - cw * .65 };
    return pr.draw(g, { t, s, caster: C, feet: e.feet || a, target: T, pad: { l: 440, r: 480, t: 360, b: 320 }, mask: e.maskCv, res: low ? .8 : 1.5, u: { u_hit: HIT, u_blastScale: SIZE * (e.scale || 1) } });
  }
  let S = null; const spell = () => S || (S = root.ElemGL?.spell('wind', cast, () => prog()?.ready()));   /* asked for when used: the scripts load in any order */
  root.WindGL = { draw: (...a) => spell()?.draw(...a) || false, ready: () => !!spell()?.ready(), TIMING: { cast: 420, life: 2650, hit: 660 } };
})(globalThis);
