/* v98.1257 · STATUS EFFECTS in WebGL — built by tools/gen-gl-status.py (see there for what each status looks like). Draws ON the fighter through its silhouette (mask).
   StatusGL.draw(g, kinds, x, y, h, t, mask, seed) — x, y = the feet on screen, h = the fighter's height in px, t = ms · kinds ⊂ burn poison sleep freeze shock weak silence bind · false = not drawn (the caller uses StatusFX) */
(function (root) {
  'use strict';
  const FRAG = `precision highp float;
uniform sampler2D u_mask;uniform float u_hasMask;
uniform sampler2D u_bg;uniform sampler2D u_noise;
uniform vec2 u_size;uniform vec2 u_off;uniform vec2 u_caster;uniform vec2 u_target;
uniform float u_dist;uniform float u_t;uniform float u_hit;uniform float u_blastScale;uniform vec4 u_st0;uniform vec4 u_st1;uniform float u_seed;
varying vec2 v_uv;
float sat(float x){return clamp(x,0.,1.);}
float hash(float x){return fract(sin(x*127.1+311.7)*43758.5453);}
float n3(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 uv=i.xy+f.xy+vec2(37.,71.)*i.z+.5;
 return mix(texture2D(u_noise,uv/256.).r,texture2D(u_noise,(uv+vec2(37.,71.))/256.).r,f.z);
}
float fbm(vec3 p){return n3(p)*.55+n3(p*2.03+vec3(5.3,9.1,1.7))*.28+n3(p*4.09+vec3(17.,1.,7.))*.17;}
//BLACK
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

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 bez(vec2 a,vec2 b,vec2 c,float t){float u=1.-t;return u*u*a+2.*u*t*b+t*t*c;}
vec2 jv(vec2 a,vec2 b,float seed,float amp,float f){vec2 d=b-a;float L=length(d);vec2 nrm=vec2(-d.y,d.x)/max(L,.001);float i=floor(f*8.+.5);return a+d*f+nrm*(hash(seed+i*7.3)-.5)*2.*sin(f*3.14159)*amp*L;}
float jag(vec2 p,vec2 a,vec2 b,float seed,float amp){float best=1e5;vec2 prev=a;for(int i=1;i<=8;i++){float f=float(i)/8.;vec2 q=i==8?b:jv(a,b,seed,amp,f);best=min(best,segment(p,prev,q));prev=q;}return best;}
vec3 chan(float d,float w){return vec3(7.,8.2,10.)*exp(-d*d/(w*w*.30))+vec3(.85,2.1,6.)*exp(-d/(w*3.2))+vec3(.22,.55,2.)*exp(-d/(w*13.));}
float puff(float t,float period,float on){float k=fract(t/period);return smoothstep(0.,.15,k)*(1.-smoothstep(on,on+.25,k));}

void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size;
 float body=texture2D(u_mask,v_uv).a*u_hasMask;
 float behindW=1.-body;
 float t=u_t,sd=u_seed*37.;
 // u_target = the feet, u_caster.y = the height of the body (stage px) · everything below is in stage px (s = unit/217)
 vec2 feet=u_target;float H=u_caster.y-u_target.y;vec2 chest=feet-vec2(0.,H*.55),head=feet-vec2(0.,H*.9);
 float W=H*.28;
 vec3 bg=texture2D(u_bg,v_uv).rgb,bg0=bg,sum=vec3(0.),wc=vec3(0.);float wa=0.;
 vec2 rel=px-feet;float up=sat(-rel.y/H),side=rel.x/W;
 // the soft edge of the body: a little outline ring outside the silhouette
 float edgeN=0.;{float o=0.;for(int i=0;i<6;i++){float a=float(i)*1.0472;o=max(o,texture2D(u_mask,v_uv+vec2(cos(a),-sin(a))*3./u_size).a);}edgeN=o*(1.-body)*u_hasMask;}
 if(u_st0.x>.5){   // BURN
  float n=fbm(vec3(rel.x*.03,rel.y*.022+t*1.8,t*.4)),n2=fbm(vec3(rel.x*.05,rel.y*.035+t*2.4,sd));
  float shape=(body+edgeN*.8)*smoothstep(.15,.7,n+.35*up)*(1.-smoothstep(.75,1.08,up+(n2-.5)*.4));
  float flame=exp(-pow(rel.x/(W*(1.05-.55*up)),2.))*smoothstep(-.05,.1,up)*(1.-smoothstep(.7,1.2,up+(n-.5)*.6))*smoothstep(.45,.75,n2+.2*(1.-up));
  float hot=sat(.9-up*.9+(n2-.5));
  vec3 fc=mix(vec3(1.6,.25,.03),vec3(4.,2.2,.5),hot);
  sum+=fc*(shape*.55+flame*.9*(body>.5?1.:behindW*.6+.4))*(.7+.3*sin(t*9.+sd))*step(rel.y,2.);
  for(int k=0;k<10;k++){float fi=float(k),a=fract(t*.9+hash(fi+sd)),x=(hash(fi+3.)-.5)*W*2.,y=-a*H*1.3;vec2 c=feet+vec2(x+sin(a*6.+fi)*8.,y);
   sum+=vec3(3.,1.4,.3)*exp(-dot(px-c,px-c)/2.5)*(1.-a);}
  vec2 hq=(px-head)/vec2(W*1.6,H*.5);if(rel.y<-H*.75&&length(hq)<1.2){float hz=(fbm(vec3(px*.05,t*2.))-.5)*(1.-length(hq));bg=texture2D(u_bg,v_uv+vec2(hz*.01,hz*.012)).rgb;}
 }
 if(u_st0.y>.5){   // POISON
  float n=fbm(vec3(px*.03,t*.5));
  sum+=vec3(.25,1.2,.15)*body*smoothstep(.4,.8,n)*(.5+.5*puff(t+sd,1.6,.7))*.8+vec3(.2,1.,.1)*edgeN*.9;
  vec2 pq=(px-feet)/vec2(W*1.8,W*.55);float pd=length(pq)+(fbm(vec3(px*.04,1.))-.5)*.4;
  float pool=1.-smoothstep(.75,1.,pd);wc=mix(wc,vec3(.12,.42,.08)+vec3(.4,1.,.2)*exp(-pow((pd-.85)/.08,2.)),pool*.7*(px.y<feet.y?behindW:1.));wa=max(wa,pool*.7*(px.y<feet.y?behindW:1.));
  for(int k=0;k<9;k++){float fi=float(k),a=fract(t*.55+hash(fi+sd)),x=(hash(fi+5.)-.5)*W*1.7;vec2 c=feet+vec2(x+sin(a*5.+fi)*5.,-a*H*.95);
   float r=(3.+hash(fi+7.)*4.)*(a<.9?1.:1.+(a-.9)*12.);float ring=exp(-pow((length(px-c)-r)/1.,2.))*(a<.9?1.:(1.-(a-.9)*10.));
   sum+=vec3(.6,1.8,.4)*(ring+exp(-dot(px-c-vec2(-r*.35,-r*.35),px-c-vec2(-r*.35,-r*.35))/2.)*.8)*(hash(fi+9.)<.5?behindW*.6+.4:1.);}
  float mi=fbm(vec3(px*.03+vec2(0.,t*.4),t*.3));sum+=vec3(.15,.5,.08)*smoothstep(.55,.8,mi)*exp(-pow(rel.x/(W*2.2),2.))*smoothstep(0.,.3,up)*(1.-smoothstep(.8,1.3,up))*.6;
 }
 if(u_st0.z>.5){   // SLEEP
  float br=.5+.5*sin(t*1.7);
  sum+=vec3(.5,.42,1.1)*body*.35*br+vec3(.6,.5,1.3)*edgeN*.6;
  for(int i=0;i<2;i++){float u=fract(t*.45+float(i)*.5);vec2 rq=(px-chest)/vec2(W*(1.+u*2.),W*(1.+u*2.)*.9);sum+=vec3(.6,.5,1.4)*exp(-pow((length(rq)-1.)/.05,2.))*(1.-u)*.5;}
  for(int i=0;i<3;i++){float fi=float(i),a=fract(t*.35+fi/3.);vec2 c=head+vec2(W*.6+a*W*1.2+sin(a*4.)*6.,-a*H*.6);float z=(7.+a*7.);
   vec2 q=(px-c)/z;float zd=min(min(segment(q,vec2(-.5,-.5),vec2(.5,-.5)),segment(q,vec2(.5,-.5),vec2(-.5,.5))),segment(q,vec2(-.5,.5),vec2(.5,.5)));
   sum+=vec3(2.,1.8,3.6)*exp(-zd*zd*z*z/2.2)*sin(a*3.14159);}
 }
 if(u_st0.w>.5){   // FREEZE
  float n=fbm(vec3(px*.035,2.)),facet=pow(1.-abs(2.*fbm(vec3(px*.03,5.))-1.),6.);
  vec3 ic=mix(vec3(.5,.8,1.1),vec3(1.2,1.4,1.6),n)+vec3(1.4,1.8,2.2)*facet;
  float crust=body*smoothstep(.3,.65,n+.35*(1.-up));wc=mix(wc,ic,crust*.7);wa=max(wa,crust*.7);sum+=vec3(.9,1.4,2.)*edgeN*1.1;
  for(int k=0;k<7;k++){float fi=float(k),sx=(fi-3.)/3.;vec2 root=feet+vec2(sx*W*1.3,(hash(fi+sd)-.5)*6.);
   vec4 c=crystalB(px,root,sx*.5+(hash(fi+2.)-.5)*.3,(14.+hash(fi+4.)*20.)*(1.-abs(sx)*.3),(5.+hash(fi+6.)*4.),fi);
   float bk=root.y<feet.y?behindW:1.;wc=mix(wc,c.rgb,c.a*bk);wa=max(wa,c.a*bk);}
  float mi=fbm(vec3(px*.04+vec2(t*.2,0.),t*.2));sum+=vec3(.4,.6,.8)*smoothstep(.55,.8,mi)*exp(-pow(rel.y/(W*.6),2.))*exp(-pow(rel.x/(W*2.4),2.))*.6;
  for(int k=0;k<5;k++){float fi=float(k),a=fract(t*.6+hash(fi+sd));vec2 c=feet+vec2((hash(fi+3.)-.5)*W*2.,-hash(fi+4.)*H);vec2 d=(px-c)/3.;
   sum+=vec3(3.,3.6,4.)*(exp(-abs(d.x)*3.-abs(d.y)*18.)+exp(-abs(d.y)*3.-abs(d.x)*18.))*sin(a*3.14159);}
 }
 if(u_st1.x>.5){   // SHOCK
  float ef=floor(t*14.);float on=step(.35,hash(ef+sd));
  for(int k=0;k<4;k++){float j=float(k),a0=hash(j+ef*.43)*6.2832,a1=a0+.8+hash(j+ef*.77)*1.6;
   vec2 p0=chest+vec2(cos(a0)*W*.9,sin(a0)*H*.42),p1=chest+vec2(cos(a1)*W*1.1,sin(a1)*H*.48);
   sum+=chan(jag(px,p0,p1,j+ef*1.3,.35),.9)*on*.55*(mod(j,2.)<.5?behindW*.5+.5:1.);}
  float g2=step(.6,hash(ef+sd+3.));vec2 gp=feet+vec2((hash(ef+5.)-.5)*W*3.,(hash(ef+6.)-.5)*8.);sum+=chan(jag(px,chest+vec2(0.,H*.3),gp,ef+9.,.3),.8)*g2*.5;
  sum+=vec3(.6,.9,2.)*edgeN*(.5+.8*on)+vec3(.3,.4,1.)*body*.2*on;
 }
 if(u_st1.y>.5){   // WEAK
  bg=mix(bg,vec3(dot(bg,vec3(.3,.59,.11)))*.8,body*.55);
  sum+=vec3(.5,.3,.7)*edgeN*.7;
  for(int k=0;k<6;k++){float fi=float(k),a=fract(t*.5+hash(fi+sd));vec2 c=chest+vec2((hash(fi+3.)-.5)*W*1.8,-H*.25+a*H*.75);vec2 d=(px-c)/vec2(2.6,4.4);
   sum+=vec3(.8,.45,1.1)*exp(-dot(d,d))*(1.-a)*(hash(fi+9.)<.5?behindW*.5+.5:1.);}
  vec2 rq=(px-feet)/vec2(W*1.7,W*.55);sum+=vec3(.5,.3,.7)*exp(-pow((length(rq)-1.)/.06,2.))*(.5+.5*sin(t*2.))*(px.y<feet.y?behindW:1.)*.7;
 }
 if(u_st1.z>.5){   // SILENCE
  vec2 c=head+vec2(W*.95,H*.06);vec2 q=px-c;float r=length(q),R=10.;
  sum+=vec3(1.4,1.,2.)*(exp(-pow((r-R)/1.,2.))+exp(-pow(abs(q.x+q.y)*.7071/1.,2.))*step(r,R))*(.7+.3*sin(t*4.));
  vec2 sq=(px-(head+vec2(0.,H*.14)))/vec2(W*.9,W*.35);float sr=length(sq),an=atan(sq.y,sq.x)+t*1.5;
  sum+=vec3(.9,.5,1.5)*exp(-pow((sr-1.)/.06,2.))*(.4+.6*step(.5,fract(an*12./6.2832)))*(sq.y<0.?behindW*.5+.5:1.)*.8;
 }
 if(u_st1.w>.5){   // BIND
  for(int k=0;k<5;k++){
   float j=float(k),ph=j*1.3+sd,h0=(.05+j*.1)*H,h1=h0+(.25+.1*hash(j))*H;
   vec2 a0=feet+vec2(-W*1.2,-h0),a1=feet+vec2(W*1.2,-h1);vec2 m=feet+vec2(0.,-(h0+h1)*.5+W*.6*(mod(j,2.)<.5?1.:-1.));
   float dmin=1e5,tt=0.;vec2 prev=a0;for(int i=1;i<=10;i++){float f=float(i)/10.;vec2 pt=bez(a0,m,a1,f);vec2 d=pt-prev;float pr=clamp(dot(px-prev,d)/max(dot(d,d),.01),0.,1.);float dd=length(px-prev-d*pr);if(dd<dmin){dmin=dd;tt=(float(i-1)+pr)/10.;}prev=pt;}
   float front=step(.5,fract(tt*1.+j*.37))>.5?1.:behindW;   // the vine passes in front of the body, then behind it
   float vine=(1.-smoothstep(2.2,3.4,dmin));
   vec3 vc=mix(vec3(.16,.34,.08),vec3(.45,.7,.2),.5+.5*sin(tt*30.));
   wc=mix(wc,vc,vine*front*.95);wa=max(wa,vine*front*.95);
   vec2 lp=bez(a0,m,a1,fract(j*.31+.25));vec2 lq=rot(j*1.7)*(px-lp)/vec2(6.,2.6);float lf=1.-smoothstep(.8,1.,length(lq));
   wc=mix(wc,vec3(.35,.7,.18),lf*front);wa=max(wa,lf*front);
  }
  vec2 rq=(px-feet)/vec2(W*1.6,W*.5);float rr=length(rq);float ring=exp(-pow((rr-1.)/.08,2.))*(.5+.5*fbm(vec3(px*.1,1.)));
  wc=mix(wc,vec3(.25,.18,.08),ring*.8*(px.y<feet.y?behindW:1.));wa=max(wa,ring*.8*(px.y<feet.y?behindW:1.));
 }
 vec3 color=bg+sum;
 color=mix(color,wc+sum*.5,wa);
 color=color/(vec3(1.)+max(color-bg0,0.)*.43);
 vec2 ed=min(v_uv,1.-v_uv)*u_size;color=mix(bg0,color,smoothstep(0.,40.,min(ed.x,ed.y)));
 if(u_black>.5)color=blackFire(color,bg0,px,u_t);
 gl_FragColor=vec4(color,1.);
}
`;
  const ORDER = ['burn', 'poison', 'sleep', 'freeze', 'shock', 'weak', 'silence', 'bind'];
  let P = null; const prog = () => P || (P = root.VfxGL?.make({ frag: FRAG.replace('//BLACK', 'uniform float u_black;' + root.FireballGL.BLACK) }));
  /* v98.1300 · many afflicted units at once: the shader is the cost (one full draw per unit) → from the 3rd unit in a frame the resolution drops (.75 → .5 from the 5th); one or two units look exactly as before */
  let lastT = -1, nFrame = 0;
  function draw(g, kinds, x, y, h, t, mask, seed, black) {   /* black: the burning was lit by black fire (js/vfx-gl.js BLACK) */
    const pr = prog(); if (!pr || !kinds || !kinds.length) return false;
    if (t !== lastT) { lastT = t; nFrame = 0 } nFrame++;
    const f = ORDER.map(k => kinds.includes(k) ? 1 : 0); if (!f.some(Boolean)) return false;
    const s = h / 217 / 1.3 * 1.0, Hs = h / s;   /* stage units: the body is Hs tall */
    return pr.draw(g, { t: t / 1000, s, caster: { x: x, y: y + Hs * s }, target: { x, y }, pad: { l: 190, r: 190, t: Hs * 1.35, b: 60 }, mask, res: (root.BattlePolish?.quality === 'low' ? .6 : 1) * (nFrame > 4 ? .5 : nFrame > 2 ? .75 : 1),
      u: { u_black: black ? 1 : 0, u_hit: 0, u_blastScale: .4, u_seed: ((seed || 1) * .6180339) % 1 }, vec4: { u_st0: f.slice(0, 4), u_st1: f.slice(4, 8) } });
  }
  root.StatusGL = { draw, ready: () => !!prog()?.ready(), kinds: ORDER };
})(globalThis);
