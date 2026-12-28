/* v98.1555 · ICE · WIND · EARTH · ARCANE · HOLY · DARK in WebGL, from the moment the spell leaves the hand: the way to the target, the strike, the end. (The gathering in the hand and the seal stay in js/vfx-<element>-gl.js.)
   Same manner as js/vfx-evolve-gl.js (its HEAD: noise, palette, the body's outline from the mask): shapes torn by noise and lit, no thin wires, no common bubble / cross of light, the body always readable.
   Clock (seconds): 0 – .42 the hand · .42 – .66 the way · .66 contact (like fire, water, lightning) · LIFE the end.
   ElemGL.spell(kind, cast) → {draw, TIMING, ready}: cast(g, e, t, …) draws the gathering */
(function (root) {
  'use strict';
  const LIB = `
uniform vec2 u_caster;uniform vec2 u_target;uniform vec4 u_from;uniform float u_own;
const float GO=.42,HIT=.66;
// what a fast thing tears out of the air behind it: straight, drawn out along the way, running to a point (b = how far behind the head, y = beside the way, L = the way it has come, h = the height of a person)
float rush(float b,float y,float L,float h,float t){float l=max(1.,min(L,h*1.75)),k=1.-b/l;if(b<0.||k<=0.)return 0.;float w=h*(.018+.085*k),n=fbm(vec3(b*2.1/h-t*13.,y*24./h,3.));return smoothstep(.40,.70,n+.16*k)*exp(-y*y/(w*w))*k*smoothstep(0.,h*.05,b);}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/max(dot(d,d),.001),0.,1.));}
// a cut stone: seven planes; xy = the light on it, z = how deep inside (>0 inside)
vec3 stone(vec2 p,float seed){
 float m=-9.,m2=-9.;vec2 n=vec2(0.);
 for(int i=0;i<7;i++){float fi=float(i),a=(fi+.75*hash(seed*7.+fi))*.8976;vec2 k=vec2(cos(a),sin(a));float d=dot(p,k)/(.72+.28*hash(seed*3.+fi*5.));if(d>m){m2=m;m=d;n=k;}else if(d>m2)m2=d;}
 float bevel=smoothstep(.42,.54,m),top=.72-.10*p.y,side=.42+.46*dot(n,vec2(-.45,-.88));
 float edge=exp(-pow((m-.48)/.05,2.))*max(0.,dot(n,vec2(-.45,-.88)))+exp(-pow((m-m2)/.05,2.))*bevel*.35;
 return vec3(mix(top,side,bevel)+edge*.35,edge,1.-m);
}
// a crystal: root b, leaning by ang, length L, half width W; xyz = light, w = cover
vec4 prism(vec2 p,vec2 b,float ang,float L,float W,float seed){
 vec2 d=p-b,ax=vec2(sin(ang),-cos(ang)),nx=vec2(cos(ang),sin(ang));float x=dot(d,ax)/L,y=dot(d,nx);
 if(x<-.04||x>1.02)return vec4(0.);
 float w=W*(.70+.30*smoothstep(0.,.3,x))*(1.-smoothstep(.60+.12*hash(seed+2.),1.,x)*(.98));
 float u=y/max(w,.01);if(abs(u)>1.25)return vec4(0.);
 float split=-.22+.45*hash(seed+4.),a=1.-smoothstep(1.-1.2/max(w,1.2),1.,abs(u));
 float lit=u<split?.92:.34;                                                    // one side to the light, one in shade
 lit+=.20*n3(vec3(u*2.+seed*9.,x*5.,seed*3.));
 lit+=exp(-pow((u-split)/.09,2.))*.55+exp(-pow((abs(u)-.93)/.10,2.))*.35;       // ridge and rims
 float vein=pow(1.-abs(2.*fbm(vec3(d*.055+seed*7.,seed))-1.),9.);
 return vec4(mix(.35,1.05,smoothstep(0.,1.,x))*lit+vein*.35,vein,1.-abs(u),a);
}
void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size,q=px-u_feet;float t=u_t,H=u_h,el=t-HIT,sd=u_seed*37.;
 float me=body(px),behind=1.-me,up=-q.y/H;
 vec3 bg0=texture2D(u_bg,v_uv).rgb,bg=bg0,sum=vec3(0.),cov=vec3(0.);float ca=0.;
 vec2 A=u_caster,B=u_target,way=B-A;float D=max(length(way),1.);vec2 dir=way/D,nor=vec2(-dir.y,dir.x);
 float f=sat((t-GO)/(HIT-GO));f=mix(f,f*f,.5);float fly=step(GO,t)*step(el,0.);
 vec2 rv=px-B;float rr=length(rv)/H;vec2 fp=q/(H*vec2(1.,.5));float r=length(fp);
 float near=step(abs(q.x),H*1.7)*step(-H*2.1,q.y)*step(q.y,H*1.0);
 // what is left of the light in the hand
 sum+=u_hot.rgb*bell((px-A)/(H*.055))*exp(-(t-GO)*16.)*1.2+pal(.45)*bell((px-A)/(H*.20))*exp(-(t-GO)*11.)*.5;
`;
  /* the end of every shader: covering things first (cov, ca), then the light */
  const END = `
 vec3 color=mix(bg,cov,ca)+sum;
 gl_FragColor=vec4(finish(color,bg0),1.);
}
`;
  /* pieces thrown up and falling: N of them, colour by the palette's rock */
  const CHIPS = (n, sp, born = '0.') => `
 if(el>=0.&&el<1.25&&near>.5)for(int k=0;k<${n};k++){
  float fi=float(k),a=el-${born}-hash(fi+3.)*.05,life=.55+.6*hash(fi+41.);if(a<0.||a>life)continue;
  float an=(hash(fi+21.+sd)-.5)*2.7,v=H*(${sp})*(.55+.9*hash(fi+31.));
  vec2 c=vec2(sin(an)*v*a*.85,-H*.16-cos(an)*v*a+H*3.0*a*a);if(c.y>H*.17)continue;
  float sz=H*(.012+.026*hash(fi+51.)*hash(fi+53.));vec2 e=rot(a*(12.*hash(fi+61.)-6.)+fi)*(q-c)/sz;if(dot(e,e)>3.)continue;
  vec3 st=stone(e,fi);float o=smoothstep(0.,.12,st.z)*smoothstep(life,life-.2,a);
  cov=mix(cov,u_rock.rgb*st.x*1.7+pal(.7)*st.y*CHIPLIT,o);ca=max(ca,o);
 }
`;
  const FRAGS = {
    /* a lance of three crystals → crystals grow out of the ground round the body, the body freezes over, everything breaks */
    ice: `
#define CHIPLIT .9
` + LIB + `
 if(fly>.5){
  sum+=(pal(.50)*.95+u_hot.rgb*.30)*rush(-dot(px-A-way*f,dir),dot(px-A,nor),D*f,H,t);
  vec2 h=A+way*f;vec2 l=vec2(dot(px-h,dir),dot(px-h,nor));
  float trail=smoothstep(-min(D*f,H*1.1),0.,l.x)*step(l.x,0.),n=fbm(vec3(l.x*.030+t*3.,l.y*.075,sd));
  float w=H*(.035+.075*(1.-trail));sum+=pal(.25+.5*n)*trail*exp(-l.y*l.y/(w*w))*smoothstep(.30,.75,n)*1.15;
  for(int k=0;k<3;k++){float fi=float(k),o=(fi-1.)*H*.050;vec4 c=prism(px,h-dir*H*(.15+.07*abs(fi-1.))+nor*o,atan(dir.x,-dir.y),H*(.34-.09*abs(fi-1.)),H*(.032-.008*abs(fi-1.)),fi+sd);
   cov=mix(cov,mix(pal(.18),pal(.78),sat(c.x))*.62,c.w);ca=max(ca,c.w);sum+=u_hot.rgb*c.y*c.w*.25;}
  sum+=pal(.6)*bell((px-h)/(H*.13))*.40;
 }
 if(el>=0.&&near>.5){
  float keep=1.-smoothstep(1.15,1.75,el),n=fbm(vec3(px*.030,sd));
  // frost runs over the ground, feathered at its edge
  float an=atan(fp.y,fp.x),R=.72*(1.-exp(-el*7.)),fe=fbm(vec3(fp*4.5,sd)),den=pow(1.-abs(2.*fbm(vec3(fp*7.+sd,3.))-1.),4.);
  float fr=smoothstep(.10,-.12,r-R+(fe-.5)*.60)*keep*behind*(1.-u_own);
  bg=mix(bg,vec3(.70,.86,.97)*(.60+.40*fe),fr*(.46+.34*den));sum+=pal(.7)*den*fr*.22;
  // the body freezes over
  float ice=me*smoothstep(0.,.10,el)*(1.-smoothstep(.95,1.35,el+n*.35)),v=pow(1.-abs(2.*fbm(vec3(q*8./H,sd))-1.),5.);
  float lum=dot(bg,vec3(.3,.55,.15));bg=mix(bg,vec3(.42,.68,.92)*(.35+1.05*lum)+vec3(.05,.10,.14),ice*.62);
  sum+=pal(.80)*v*ice*.13+pal(.62)*me*max(0.,1.-2.*halo(px,H*.022))*ice*.8*step(.01,me);
  // crystals: the far ones behind the body, the near ones low enough to leave it readable
  if(u_own<.5)for(int k=0;k<13;k++){
   float fi=float(k),back=step(fi,6.5),j=back>.5?fi/6.:(fi-7.)/5.,sx=(j-.5)*2.,b0=hash(fi+sd)*.07;
   float g=el-b0;if(g<0.)continue;float grow=1.-exp(-g*17.)*(cos(g*24.));grow*=1.;
   vec2 root=vec2(sx*H*(.40+.06*hash(fi+5.)),(back>.5?-.055:.085)*H*(1.-.55*sx*sx)+H*.02*hash(fi+6.));
   float L=H*(back>.5?.50+.26*hash(fi+7.):.20+.13*hash(fi+7.))*(1.-.28*abs(sx))*grow,W=H*(back>.5?.050:.036)*(.75+.5*hash(fi+8.));
   vec4 c=prism(q,root,sx*.62+(hash(fi+9.)-.5)*.30,L,W,fi*1.7+sd);
   float gone=smoothstep(-.05,.05,n3(vec3(q*16./H,fi))*.8+.12-smoothstep(1.05,1.65,el)*1.05);
   float o=c.w*gone*(back>.5?behind:1.);if(o<.004)continue;
   vec3 through=texture2D(u_bg,clamp(v_uv+vec2(.010,-.006)*(c.x-.5),0.,1.)).rgb;
   vec3 col=mix(through*vec3(.45,.72,.95),mix(pal(.12),vec3(.86,1.0,1.10),sat(c.x*.92)),.74);
   cov=mix(cov,col,o);ca=max(ca,o*.97);sum+=u_hot.rgb*c.y*o*.16*(1.+4.*exp(-el*6.));
  }
  // the blow: a burst of frozen air, torn
  float bn=fbm(vec3(normalize(rv+.01)*2.4,rr*2.2-el*2.5)),fl=smoothstep(1.,.1,rr/(.18+.75*(1.-exp(-el*8.)))+(bn-.5)*1.3)*exp(-el*6.5);
  sum+=pal(sat(fl*1.2))*fl*1.25*mix(1.,.6,me);
  // cold mist lies low
  float mn=fbm(vec3(q*3.4/H+vec2(el*.25,-el*.12),el*.4+sd)),mi=smoothstep(.40,.80,mn)*exp(-pow((q.y/H-.03)/.15,2.)-pow(q.x/(H*.85),2.))*smoothstep(0.,.3,el)*(1.-smoothstep(1.3,1.9,el));
  sum+=vec3(.52,.68,.80)*mi*.48;
  for(int k=0;k<16;k++){float fi=float(k),a=el-.9*hash(fi+2.),life=.6+.5*hash(fi+4.);if(a<0.||a>life)continue;vec2 c=vec2((hash(fi+11.)-.5)*H*1.0,-H*(.10+.85*hash(fi+12.))+a*H*.10),e=(q-c)/(H*.010);
   sum+=u_hot.rgb*(bell(e)+.10*bell(e*.25))*pow(sin(a/life*3.14),2.)*1.0;}
 }
` + CHIPS(16, '1.25') + CHIPS(14, '.75', '1.12') + END,

    /* a crescent of pressed air → a whirl climbs round the body, dust and leaves in it */
    wind: `
#define CHIPLIT .0
` + LIB + `
 if(fly>.5){
  sum+=(pal(.50)*.95+u_hot.rgb*.30)*rush(-dot(px-A-way*f,dir),dot(px-A,nor),D*f,H,t);
  vec2 h=A+way*f,l=vec2(dot(px-h,dir),dot(px-h,nor))/H;
  float R=.30,x=length(l-vec2(-.24,0.))-R,ends=1.-smoothstep(.10,.27,abs(l.y)),n=fbm(vec3(l.x*3.+t*9.,l.y*15.,sd));
  float cres=(x>0.?exp(-x*x*2600.):exp(-x*x*190.))*ends;
  float tail=step(l.x,.05)*smoothstep(-1.15,.0,l.x)*exp(-l.y*l.y/.028)*smoothstep(.42,.78,n);
  vec2 off=nor*(n-.5)*(cres*20.+tail*16.);bg=texture2D(u_bg,clamp(v_uv+vec2(off.x,-off.y)/u_size,0.,1.)).rgb;
  sum+=pal(.55+.45*n)*cres*(.40+.75*n)*.95+pal(.40)*tail*.36;
 }
 if(el>=0.&&near>.5){
  float k0=smoothstep(0.,.05,el)*(1.-smoothstep(1.15,1.8,el));
  // the blow: the air is squeezed outward (the scene bends with it) and a gale tears on past him
  float br=1.45*(1.-exp(-el*5.5)),bw=exp(-pow((rr-br)/.20,2.))*exp(-el*3.4),bz=fbm(vec3(normalize(rv+.01)*3.2+sd,rr*2.5-el*4.));
  vec2 push=normalize(rv+.01)*bw*34.;bg=texture2D(u_bg,clamp(v_uv-vec2(push.x,-push.y)/u_size,0.,1.)).rgb;
  sum+=pal(.62)*bw*smoothstep(.40,.78,bz)*.95*mix(1.,.6,me);
  vec2 gl=vec2(dot(rv,dir),dot(rv,nor))/H;float gn=fbm(vec3(gl.x*1.3-el*7.5,gl.y*13.+sin(gl.x*3.)*.5,sd)),ga=smoothstep(.50,.74,gn)*exp(-pow(gl.y/(.34+.16*max(gl.x,0.)),2.))*smoothstep(-.55,.05,gl.x)*smoothstep(1.65,.5,gl.x)*exp(-el*3.6);
  bg=mix(bg,vec3(.88,1.,.95),sat(ga*.80)*mix(1.,.5,me));sum+=pal(.60)*ga*.55*mix(1.,.5,me);
  float fb=fbm(vec3(normalize(rv+.01)*2.6,rr*2.4-el*3.)),fl=smoothstep(1.,.1,rr/(.20+.70*(1.-exp(-el*10.)))+(fb-.5)*1.4)*exp(-el*8.);sum+=pal(sat(.35+fl))*fl*.95*mix(1.,.5,me);
  // the whirl: a cone of turning air, front half over the body, back half behind it
  float rise=1.65*(1.-exp(-el*9.)),w=(.36+.24*up+.05*sin(up*5.-el*9.))*(1.+.45*exp(-el*5.)),cx=.05*sin(up*4.-el*5.)*up;
  float xn=(q.x/H-cx)/w,in1=1.-smoothstep(.78,1.03,abs(xn));
  float tall=smoothstep(-.10,.03,up-.02+.10*sqrt(max(0.,1.-xn*xn)))*(1.-smoothstep(rise*.62,rise,up));
  if(in1*tall>.002){
   float th=asin(clamp(xn,-1.,1.)),spin=el*13.-up*2.4,rim=pow(abs(xn),3.);
   float nf=fbm(vec3(cos(th+spin)*.85,sin(th+spin)*.85,up*10.-el*2.2+th*.5)),nb=fbm(vec3(cos(3.14-th+spin)*.85,sin(3.14-th+spin)*.85,up*10.-el*2.2-th*.5));
   // bands of air climb it in a screw; noise tears and thins them
   float pt=.40,bf=fract((up-(th+el*13.)*pt/6.2832*2.+(nf-.5)*.10)/pt)-.5,bb=fract((up-(3.1416-th+el*13.)*pt/6.2832*2.+(nb-.5)*.10)/pt)-.5;
   float sf=exp(-bf*bf*(16.+34.*(1.-nf)))*smoothstep(.12,.46,nf),sb=exp(-bb*bb*(16.+34.*(1.-nb)))*smoothstep(.12,.46,nb);
   vec2 off=vec2(cos(th),.25)*(nf-.5)*(17.+30.*exp(-el*4.))*k0*tall*in1;bg=texture2D(u_bg,clamp(v_uv+off/u_size,0.,1.)).rgb;
   float dusty=smoothstep(.55,.0,up);
   vec3 air=mix(vec3(.80,1.0,.92),vec3(.74,.68,.50),dusty*.62);
   float o=(sf*(.86+.30*rim)*mix(1.,.62,me)+sb*.52*behind)*in1*tall*k0;
   bg=mix(bg,air*(.72+.55*nf),sat(o));sum+=pal(.62)*sf*sf*(.34+.55*rim+.9*exp(-el*4.))*in1*tall*k0*mix(1.,.55,me);
  }
  // the cut itself: two broad strokes of air, gone at once
  for(int k=0;k<5;k++){float fk=float(k),tt=el-fk*.055;if(tt<0.||tt>.34)continue;float ag=.62-1.32*mod(fk,2.)+(hash(fk+3.+sd)-.5)*.5;vec2 l=rot(ag)*(rv-vec2(hash(fk+5.)-.5,(hash(fk+6.)-.5)*1.3)*H*.30*step(.5,fk))/H;float cv=(hash(fk+8.)<.5?-1.:1.)*.36,x=l.y-cv*l.x*l.x,se=1.-smoothstep(.30,.80,abs(l.x-(-.40+tt*4.2)*.6));
   float n=fbm(vec3(l.x*4.,x*26.,fk+sd)),b=exp(-pow(x/(.010+.036*(1.-sat(abs(l.x)))),2.))*se*exp(-tt*8.);sum+=pal(.58+.42*n)*b*(.45+1.3*n)*(k==0?1.35:.95)*mix(1.,.55,me);}
  // dust is pushed out over the ground
  float R=.25+1.25*(1.-exp(-el*4.2)),dn=fbm(vec3(fp*3.0,el*.8+sd)),du=exp(-pow((r-R+(dn-.5)*.35)/.24,2.))*smoothstep(.30,.62,dn)*exp(-el*1.9);
  bg=mix(bg,vec3(.78,.73,.58),sat(du*.95)*(q.y<0.?behind:1.));
  // leaves ride the whirl
  for(int k=0;k<24;k++){
   float fi=float(k),a=el-hash(fi+3.)*.22,life=1.0+.5*hash(fi+5.);if(a<0.||a>life)continue;
   float u=a/life,y=.06+u*(.9+.7*hash(fi+7.)),ph=fi*2.4+a*(12.+3.*hash(fi+8.)),rad=(.36+.20*y)*(1.+.5*u*u),dep=cos(ph);
   vec2 c=vec2(sin(ph)*rad*H,-y*H+dep*H*.06),e=rot(ph*1.4+fi)*(q-c)/(H*(.042+.018*hash(fi+9.)));e.y/=max(.55,abs(sin(a*9.+fi)));if(dot(e,e)>2.)continue;
   float o=(1.-smoothstep(.75,1.,abs(e.y)/max(.02,.44*(1.-e.x*e.x))+step(1.,abs(e.x))*2.))*(1.-smoothstep(.75,1.,u))*(dep<0.?behind:1.);
   vec3 lc=mix(vec3(.62,.40,.10),vec3(1.0,.84,.34),step(0.,e.y)*.6+.4*hash(fi+14.));cov=mix(cov,lc,o);ca=max(ca,o);
  }
 }
` + CHIPS(22, '1.75') + END,

    /* the ground breaks open toward the target → boulders heave up round him, dust */
    earth: `
#define CHIPLIT .15
` + LIB + `
 vec2 G=u_from.xy,gw=u_feet-G;float gl=max(length(gw),1.);vec2 gd=gw/gl;
 if(length(gw)>H*.2){   /* v98.1562 · a spell that falls from the sky has no crack on its way (with no way the crack's light filled the whole window) */
  vec2 l=vec2(dot(px-G,gd),dot(px-G,vec2(-gd.y,gd.x)));float x=l.x/gl,shown=step(0.,x)*smoothstep(f+.01,f-.03,x)*(1.-smoothstep(.6,1.2,el))*step(x,1.);
  float jag=(n3(vec3(l.x*.055,sd,1.))-.5)*H*.13+(n3(vec3(l.x*.19,sd,2.))-.5)*H*.05,w=H*(.012+.026*n3(vec3(l.x*.09,sd,5.)))*(1.-smoothstep(.2,1.,el)*.7),y=abs(l.y-jag);
  float cr=(1.-smoothstep(w*.7,w*1.3,y))*shown*behind,lip=exp(-pow((y-w*1.7)/(w*.7),2.))*shown*behind*step(l.y,jag);
  bg=mix(bg,vec3(.055,.035,.02),cr*.88);bg=mix(bg,vec3(.50,.38,.24),lip*.55);
  float hotk=exp(-max(0.,el)*3.4),lagx=max(0.,f-x),tr=shown*exp(-lagx*1.5)*hotk;
  sum+=(pal(.62)*cr*exp(-y*y/(w*w*.5))*1.5+u_hot.rgb*cr*exp(-y*y/(w*w*.12))*.9)*exp(-lagx*1.1)*hotk;
  sum+=pal(.42)*exp(-pow(y/(H*.085),2.))*tr*.95*behind+pal(.30)*exp(-pow(y/(H*.24),2.))*tr*.42;   // the ground is lit on both sides
  float hg=max(0.,jag-l.y),ray=smoothstep(.36,.72,fbm(vec3(l.x*.075,hg*.012-t*3.,sd+4.)));sum+=pal(.50)*ray*exp(-hg/(H*.20))*step(l.y,jag)*tr*exp(-lagx*2.5)*1.15*behind;   // light stands up out of the crack
  vec2 hd=px-(G+gw*f+vec2(0.,-H*.03));sum+=(u_hot.rgb*bell(hd/(H*vec2(.085,.055)))*1.5+pal(.55)*bell(hd/(H*vec2(.26,.17)))*1.05)*step(GO,t)*(1.-smoothstep(-.02,.06,el));
  for(int k=0;k<9;k++){   // the ground jumps where the crack has just passed
   float fi=float(k),at=(fi+.6)/9.6,a=(t-GO)-at*(HIT-GO);if(a<0.||a>.55)continue;
   vec2 c=G+gw*at+vec2((hash(fi+2.+sd)-.5)*H*.10,-H*(1.25*a-3.6*a*a)*(.6+.7*hash(fi+4.)));if(c.y>G.y+gw.y*at+H*.02)continue;
   vec2 e=rot(a*7.*(hash(fi+5.)-.5)+fi)*(px-c)/(H*(.030+.040*hash(fi+6.)));if(dot(e,e)>3.)continue;
   vec3 st=stone(e,fi+sd);float o=smoothstep(0.,.10,st.z)*behind*(1.-smoothstep(.42,.55,a));cov=mix(cov,u_rock.rgb*st.x*1.6,o);ca=max(ca,o);
  }
  float dn=fbm(vec3(px*.024,t*1.6+sd)),du=smoothstep(.44,.78,dn)*exp(-pow((l.y+H*.05)/(H*.10),2.))*smoothstep(f-.45,f,x)*shown*(1.-smoothstep(0.,.5,el));bg=mix(bg,vec3(.60,.50,.36),du*.55*behind);
 }
 if(el>=0.&&near>.5){
  // cracks run out from the feet
  float an=atan(fp.y,fp.x),cn=1.-abs(2.*fbm(vec3(cos(an)*2.2+sd,sin(an)*2.2,r*1.1))-1.),reach=.95*(1.-exp(-el*9.));
  float cr=smoothstep(.90-.10*(1.-r),.985,cn)*smoothstep(reach,reach-.25,r)*behind*(1.-u_own)*(1.-smoothstep(1.2,1.8,el));
  bg=mix(bg,vec3(.05,.03,.02),cr*.85);sum+=pal(.38)*cr*exp(-el*3.2)*.8;
  // boulders in a ring: 0–5 behind him, 6–13 beside and before him (drawn over his shins), each row nearer and lighter
  if(u_own<.5)for(int k=0;k<14;k++){   // u_own: they stand in the 3D place (js/field-live-stand.js)
   float fi=float(k),back=step(fi,5.5),j=back>.5?fi/5.:fi<7.5?(fi-6.):(fi-8.)/5.,sx=(j-.5)*2.;if(back<.5&&fi>7.5)sx*=.80;
   float arc=sqrt(max(0.,1.-sx*sx)),a=el-.09*hash(fi+sd)-(back>.5?0.:.04);if(a<0.)continue;
   float rise=(1.-exp(-a*15.)*cos(a*17.))*(1.-smoothstep(1.05,1.6,el+.2*hash(fi+3.)));if(rise<.02)continue;
   float W=H*(back>.5?.135:.122)*(.80+.45*hash(fi+4.)),L=back>.5?W*3.3*(.80+.4*hash(fi+5.)):H*(.150+.15*sx*sx)*(.85+.4*hash(fi+5.));
   vec2 base=vec2(sx*H*.50+(hash(fi+9.)-.5)*H*.05,(back>.5?-.15*arc:.03+.20*arc)*H),e=q-base;if(e.y>H*(.055*sqrt(max(0.,1.-pow(e.x/(W*1.1),2.)))+.020*(n3(vec3(q.x*.12,fi,sd))-.5)))continue;   // it stands in the ground
   float foot=sat(-e.y/(H*.10));
   vec2 c=vec2(0.,L*(1.-rise)*1.0-L*.42);e=rot(-sx*.46-(hash(fi+7.)-.5)*.35)*(e-c)/vec2(W,L);if(dot(e,e)>2.6)continue;
   vec3 st=stone(e,fi*1.3+sd);float o=smoothstep(0.,.035,st.z)*(back>.5?behind:1.);if(o<.004)continue;
   float gr=fbm(vec3(q*17./H,fi)),vein=pow(1.-abs(2.*n3(vec3(e*3.2,fi+sd))-1.),14.);
   vec3 col=u_rock.rgb*(.40+2.1*st.x)*(.78+.44*gr)*(back>.5?.74:.92+.22*arc);col*=1.-.28*vein;col*=mix(.40,1.,foot)*mix(.62,1.,smoothstep(0.,.13,st.z));
   col+=pal(.42)*(.55*exp(-el*4.5))*(1.-foot);
   cov=mix(cov,col,o);ca=max(ca,o);
  }
  // the blow throws up earth: a dome of dust, warm inside for a moment
  float dn=fbm(vec3(q*3.6/H+vec2(0.,el*.9),el*.8+sd)),R=.30+.72*(1.-exp(-el*4.5));vec2 dq=vec2(q.x,(q.y+H*.14)*1.45)/H;
  float du=smoothstep(.40,.74,dn+.16*exp(-el*6.))*smoothstep(R,R*.35,length(dq))*exp(-el*1.7)*(1.-smoothstep(1.1,1.7,el));
  vec3 dc=mix(vec3(.42,.32,.21),vec3(.78,.67,.50),dn);float da=sat(du*.86)*mix(1.,.45,me);cov=mix(cov,dc,da*(1.-.35*ca));ca=max(ca,da);
  sum+=pal(.45)*bell(vec2(q.x,q.y+H*.10)/(H*vec2(.36,.22)))*exp(-el*9.)*.95;
 }
` + CHIPS(24, '1.45') + END,

    /* three comets, straight and side by side → the air turns into a small nebula round the body, folds in and goes out */
    arcane: `
#define CHIPLIT 1.0
` + LIB + `
 if(t<HIT+.10)for(int k=0;k<3;k++){
  float fk=float(k),ff=sat((t-GO-fk*.022)/(HIT-GO));if(ff<=0.)continue;ff=mix(ff,ff*ff,.5);float lane=(fk-1.)*H*.085;
  float x=dot(px-A,dir)/D,lag=ff-x;if(x<-.05||x>1.03||lag<-.06)continue;
  float y=dot(px-A,nor)-lane;
  float tail=smoothstep(.62,0.,lag)*step(0.,lag),n=fbm(vec3(x*D*.012-t*14.,y*.16,fk+sd)),w=H*(.012+.046*tail);
  sum+=pal(.22+.62*tail*n*1.5)*tail*exp(-y*y/(w*w))*smoothstep(.22,.70,n+.25*tail)*1.05*(1.-smoothstep(0.,.10,el));
  vec2 h=A+way*ff+nor*lane;if(ff<1.)sum+=u_hot.rgb*bell((px-h)/(H*.030))*1.35+pal(.52)*bell((px-h)/(H*.095))*.70;
 }
 if(el>=0.&&near>.5){
  float open=1.-exp(-el*6.),fold=smoothstep(.95,1.45,el),R=(.24+.60*open)*(1.-.80*fold),k0=1.-smoothstep(1.25,1.62,el);
  // the scene is drawn round with it
  float tw=.55*exp(-pow(rr/(R*.9),2.))*k0*open*(1.-smoothstep(.62,.88,up));vec2 c2=rot(tw)*rv-rv;bg=texture2D(u_bg,clamp(v_uv+vec2(c2.x,-c2.y)/u_size*.45*behind,0.,1.)).rgb;
  // the nebula: a tilted disc of turning mist; its near half passes before the body, thin
  vec2 d=rot(-.38)*rv/H;d.y*=2.0;float dr=length(d),an=atan(d.y,d.x),front=step(0.,d.y);
  float sp=an+4.2*log(dr+.10)*-1.-el*(5.5+4.*fold);vec2 sv=vec2(cos(sp),sin(sp));
  float n=fbm(vec3(sv*1.45+sd,dr*4.2-el*.8)),n2=fbm(vec3(sv*3.1,dr*8.+sd)),arm=.5+.5*cos(sp*2.);
  float disc=smoothstep(R*1.15,R*.45,dr+(n-.5)*.30)*smoothstep(.02,.13,dr),neb=disc*smoothstep(.30,.80,n*.85+arm*.30)*k0;
  float see=mix(behind,mix(1.,.55,me),front);
  bg*=1.-.34*disc*k0*see;
  sum+=(pal(.18+.62*neb*n2*1.6)*neb*1.7+u_hot.rgb*pow(neb*n2,3.)*2.2)*see;
  // the heart of it: lit from the strike, again when it folds
  float ht=exp(-el*7.)*1.25+exp(-pow((el-1.38)/.085,2.))*.95;
  float bn=fbm(vec3(normalize(rv+.01)*2.2+sd,rr*2.-el*2.)),fl=smoothstep(1.,.08,rr/(.30+.25*open)+(bn-.5)*1.15);
  sum+=(pal(.35+.65*fl)*fl*1.1+u_hot.rgb*bell(rv/(H*.07))*.30)*ht*mix(1.,.65,me);
  sum+=pal(.62)*me*max(0.,1.-2.*halo(px,H*.026))*(1.-fold)*exp(-el*1.6)*step(.01,me)*.9;
  sum+=pal(.24)*exp(-r*r*5.)*k0*.55*behind;
  // star dust circles in the disc and is drawn in at the end
  for(int k=0;k<26;k++){
   float fi=float(k),a0=fi*2.4+el*(4.5+2.*hash(fi+3.))+6.*fold*fold,ra=(.16+.52*hash(fi+5.))*open*(1.-.92*fold);
   vec2 e=vec2(cos(a0)*ra,sin(a0)*ra/2.35);e=rot(.38)*e*H;vec2 z=(rv-e)/(H*(.006+.009*hash(fi+7.)));
   float tk=.45+.55*sin(el*17.+fi*3.);sum+=pal(.80+.2*tk)*(bell(z)+.12*bell(z*.26))*tk*k0*1.35*(sin(a0)<0.?behind:1.);
  }
 }
` + END,

    /* the sky opens: soft shafts come down through the air, warm light spreads over the ground, feathers */
    holy: `
#define CHIPLIT .0
` + LIB + `
 {
  float come=smoothstep(GO-.06,HIT-.06,t),leave=smoothstep(.75,1.75,el),k0=come*(1.-leave);
  float top=mix(5.2,-.05,pow(come,1.6)),x=q.x/H,y=max(up,0.);
  // shafts: each its own width, brightness and slow drift; dust in the light makes it uneven
  float lean=x-y*.055,sh=0.,w0=.33*(1.-.35*leave);
  for(int k=0;k<6;k++){float fi=float(k),c=(hash(fi+2.+sd)-.5)*.44+sin(t*.8+fi*2.)*.018,w=.030+.085*hash(fi+4.);sh+=exp(-pow((lean-c*(1.+y*.10))/w,2.))*(.35+.65*hash(fi+6.))*(.72+.28*sin(t*(2.+fi*.6)+fi));}
  float dustn=fbm(vec3(lean*7.,y*1.6+t*.55,t*.25+sd)),env=exp(-pow(lean/w0,2.));
  float col=(sh*.34+env*.60)*(.55+.80*dustn)*smoothstep(top-.35,top+.55,up+.45)*step(-.12,up)*smoothstep(-.10,.05,up+.06*sqrt(max(0.,1.-pow(x/.4,2.))));
  col*=k0*(1.+1.55*exp(-max(el,0.)*7.))*(1.-.50*smoothstep(1.4,3.4,up));
  float veil=sat(col*.62);bg=mix(bg,mix(vec3(1.,.90,.64),vec3(1.,.98,.90),veil),veil*.70*mix(1.,.40,me));sum+=vec3(1.,.80,.44)*col*.42*mix(1.,.32,me)+u_hot.rgb*pow(veil,3.)*.42*mix(1.,.18,me);
  float hy=up-top;sum+=(u_hot.rgb*exp(-pow(x/.13,2.)-pow(hy/(hy>0.?.75:.16),2.))*1.3+pal(.48)*exp(-pow(x/.36,2.)-pow(hy/(hy>0.?1.1:.34),2.))*.85)*step(GO-.05,t)*(1.-smoothstep(-.03,.12,el))*mix(1.,.6,me);   // the head of the falling light

  if(el>=0.&&near>.5){
   float R=.16+.74*(1.-exp(-el*3.4)),n=fbm(vec3(fp*3.4,el*.6+sd));
   sum+=(pal(.50+.4*n)*exp(-pow((r-R+(n-.5)*.16)/.10,2.))*exp(-el*2.3)*1.05+pal(.34)*exp(-r*r/(.20+.25*R))*.62*(1.-leave)*(.65+.6*n))*behind;
   sum+=pal(.55)*bell(rv/(H*vec2(.42,.55)))*exp(-el*6.)*.80;
   sum+=pal(.72)*me*max(0.,1.-2.*halo(px,H*.028))*step(.01,me)*(1.-leave)*.85+pal(.30)*me*.16*(1.-leave)*sat(up);
   for(int k=0;k<9;k++){   // feathers: a curved vane, lighter at the quill
    float fi=float(k),a=el-.06-hash(fi+3.)*.55,life=1.15+.5*hash(fi+5.);if(a<0.||a>life)continue;float u=a/life,sw=sin(a*3.4+fi*2.);
    vec2 c=vec2((hash(fi+7.+sd)-.5)*H*1.05+sw*H*.07,-H*(1.25-.35*hash(fi+9.))+u*H*(.95+.2*hash(fi+10.))),e=rot(sw*.75+fi*1.3)*(q-c)/(H*(.050+.030*hash(fi+11.)));if(dot(e,e)>1.5)continue;
    e.y+=.22*e.x*e.x;float wd=.24*sqrt(max(0.,1.-e.x*e.x))*(1.+.35*e.x),barb=.82+.18*sin(e.x*44.+abs(e.y)*60.);
    float o=(1.-smoothstep(wd*.75,wd,abs(e.y)))*step(abs(e.x),1.)*smoothstep(0.,.15,u)*(1.-smoothstep(.75,1.,u));
    vec3 fc=mix(vec3(.86,.78,.62),vec3(1.05,1.0,.90),smoothstep(.16,0.,e.y+.05))*barb+vec3(.14,.12,.05)*exp(-abs(e.y)*40.);
    cov=mix(cov,fc,o*.94);ca=max(ca,o*.94);
   }
  }
  if(el>-.1)for(int k=0;k<26;k++){
   float fi=float(k),a=el+.1-hash(fi+60.)*1.25,life=.75+.6*hash(fi+61.);if(a<0.||a>life)continue;float u=a/life;
   vec2 c=vec2((hash(fi+62.)-.5)*H*.80+sin(a*3.+fi)*H*.03,-H*(.02+1.0*hash(fi+63.))-u*H*.55),z=(q-c)/(H*(.006+.008*hash(fi+64.)));
   sum+=pal(.90-.3*u)*(bell(z)+.12*bell(z*.26))*sin(u*3.1416)*1.3;
  }
 }
` + END,

    /* a ball of black flame → it draws in, then shadow burns up from a torn pool, wisps climb the body */
    dark: `
#define CHIPLIT .7
` + LIB + `
 if(fly>.5){
  sum+=(pal(.50)*.95+u_hot.rgb*.30)*rush(-dot(px-A-way*f,dir),dot(px-A,nor),D*f,H,t);
  vec2 h=A+way*f,l=vec2(dot(px-h,dir),dot(px-h,nor))/H;float lr=length(l);
  bg=texture2D(u_bg,clamp(v_uv+vec2(px.x-h.x,-(px.y-h.y))*.32*exp(-lr*lr*38.)/u_size,0.,1.)).rgb;
  float an=fbm(vec3(l*vec2(5.,9.)+vec2(t*9.,0.),t*2.+sd)),tail=step(l.x,0.)*smoothstep(-.85,0.,l.x),w=.045+.085*tail;
  float sm=tail*exp(-l.y*l.y/(w*w))*smoothstep(.25,.62,an+.18*tail),core=smoothstep(.135,.085,lr+(an-.5)*.09);
  float o=max(core,sm*.80);cov=vec3(.035,.012,.06)+pal(.08)*sm*.25;ca=o;
  float edge=exp(-pow((lr+(an-.5)*.09-.118)/.022,2.));sum+=pal(.40+.35*an)*edge*(.75+.7*an)*1.15+pal(.25)*exp(-lr*lr*26.)*.55*(1.-core)+pal(.30)*sm*(1.-sm)*1.35;
 }
 if(el>=0.&&near>.5){
  float k0=smoothstep(.04,.22,el)*(1.-smoothstep(1.25,1.85,el));
  // for a breath everything is drawn in
  float pull=exp(-pow((el-.05)/.05,2.));bg=texture2D(u_bg,clamp(v_uv+vec2(rv.x,-rv.y)*.16*pull*exp(-rr*rr*4.)/u_size,0.,1.)).rgb;
  bg*=1.-.50*exp(-dot(rv,rv)/(H*H*1.5))*max(k0,pull)*mix(1.,.45,me);
  // the pool: its edge is torn and moves
  float pn=fbm(vec3(rot(el*.5)*fp*2.7,el*.55+sd)),R=.62*(1.-exp(-el*7.)),pe=r-R+(pn-.5)*.42,pool=smoothstep(.07,-.10,pe)*k0*behind;
  bg=mix(bg,vec3(.030,.010,.055),pool*.86);sum+=pal(.32+.3*pn)*exp(-pow(pe/.060,2.))*k0*behind*(.35+.85*pn)*.85;
  // shadow flames stand up from the pool, behind and before him: dark inside, violet at the torn edge
  for(int k=0;k<2;k++){
   float fk=float(k),yb=(fk<.5?-.07:.09),uu=up+yb*1.,x=q.x/H;if(uu<-.04||uu>1.15)continue;
   float n=fbm(vec3(x*5.2+fk*7.+sin(uu*5.-el*4.)*.22,uu*2.6-el*2.1,el*.5+sd)),n2=n3(vec3(x*3.4+fk*3.+sd,el*1.1,fk));
   float tallk=(fk<.5?.30+.62*n2:.12+.20*n2)*(1.-exp(-el*7.)),wide=1.-smoothstep(.34,.56,abs(x)+.18*max(uu,0.));
   float v=(1.-uu/max(tallk,.02))*.55+(n-.5)*1.05,cov1=smoothstep(.06,.24,v)*wide*step(-.02,uu+.05*wide)*k0;
   float ed=exp(-pow((v-.12)/.085,2.))*wide*k0*smoothstep(-.03,.05,uu);
   float see=fk<.5?behind:mix(1.,.72,me);
   cov=mix(cov,vec3(.040,.014,.070)+pal(.12)*n*.16,cov1*see*.86*(1.-.3*fk));ca=max(ca,cov1*see*(fk<.5?.84:.66));
   sum+=pal(.30+.42*n)*ed*see*(.45+.75*n)*(fk<.5?1.:.75);
  }
  // the shadow has hold of the body
  float hold=me*smoothstep(.05,.2,el)*(1.-smoothstep(.95,1.5,el)),cl=fbm(vec3(q*5.5/H+vec2(0.,el*1.7),sd)),cm=smoothstep(.80,.45,up+.0)*.55+.25;
  bg=mix(bg,bg*vec3(.42,.28,.62),hold*.62);sum+=pal(.42)*pow(1.-abs(2.*cl-1.),6.)*hold*cm*.62+pal(.52)*me*max(0.,1.-2.*halo(px,H*.026))*step(.01,me)*hold*.75;
  // the blow
  float bn=fbm(vec3(normalize(rv+.01)*2.3+sd,rr*2.2-el*2.6)),b=max(0.,el-.06),fl=smoothstep(1.,.1,rr/(.16+.62*(1.-exp(-b*9.)))+(bn-.5)*1.35)*exp(-b*7.)*step(.06,el);
  sum+=pal(sat(fl*1.1))*fl*1.35*mix(1.,.6,me);
  for(int k=0;k<20;k++){   // sparks of violet that rise and turn
   float fi=float(k),a=el-.1-hash(fi+2.)*.85,life=.6+.5*hash(fi+4.);if(a<0.||a>life)continue;float u=a/life;
   vec2 c=vec2((hash(fi+6.)-.5)*H*.95+sin(a*6.+fi)*H*.05,H*.05*(hash(fi+8.)-.5)-u*H*(.5+.65*hash(fi+9.))),z=(q-c)/(H*(.006+.008*hash(fi+10.)));z.y*=.6;
   sum+=pal(.72-.35*u)*(bell(z)+.14*bell(z*.27))*(1.-u)*1.5*(hash(fi+12.)<.5?behind:1.);
  }
 }
` + CHIPS(9, '1.2', '.06') + END,

    /* two thorned vines twist through the air → they wind round the body, thorns stand up from the ground, blossoms and poison pollen, then they wither */
    nature: `
#define CHIPLIT .0
// a leaf in its own space (x along it, -1 … 1): colour + cover
vec4 leaf(vec2 e,float k){float w=.46*(1.-e.x*e.x)*(1.-.30*e.x);if(abs(e.x)>1.||abs(e.y)>w)return vec4(0.);
 float rib=exp(-pow(e.y/.05,2.)),v=.5+.5*sin((abs(e.y)*1.4-e.x)*22.);vec3 c=mix(vec3(.10,.30,.07),vec3(.52,.80,.20),smoothstep(-.3,.35,-e.y)*.75+.25*k);return vec4(c*(.86+.14*v)+rib*.16,smoothstep(w,w*.82,abs(e.y)));}
// a round stem lit from the upper left: v across -1 … 1
vec3 stem(float v,float n){float l=.30+.62*sqrt(max(0.,1.-v*v))-.34*v;return mix(vec3(.10,.085,.035),mix(vec3(.46,.36,.17),vec3(.42,.52,.15),smoothstep(.35,.65,n)),sat(l))*(.60+.70*n)+vec3(.62,.66,.34)*pow(sat(1.-abs(v+.42)*2.6),3.)*.30;}
` + LIB + `
 if(t>=GO&&t<HIT+.16){
  float gone=smoothstep(.02,.16,el),x=dot(px-A,dir)/D;
  for(int k=0;k<2;k++){
   float fk=float(k),y=dot(px-A,nor),yy=y-(fk-.5)*H*.052*sat((f-x)*D/(H*.35));   // two stems shot out side by side, straight, meeting at the head
   float tip=sat((f-x)*D/(H*.55)),w=H*(.008+.024*sqrt(tip)),thorn=pow(abs(fract(x*D/(H*.105)+fk*.5)*2.-1.),7.)*H*.030*tip;
   if(x>0.&&x<f&&abs(yy)<w+thorn){float n=n3(vec3(x*D*.10,yy*.35,fk));float o=smoothstep(0.,.05,x)*(1.-gone);cov=mix(cov,abs(yy)<w?stem(yy/w,n):vec3(.72,.70,.38),o);ca=max(ca,o);}
  }
  for(int k=0;k<9;k++){float fi=float(k),at=(fi+.7)/9.6;if(at>f-.02)continue;float gs=sat((f-at)*5.);vec2 c=A+way*at+nor*(mod(fi,2.)-.5)*H*.052,e=rot(-atan(dir.y,dir.x)+3.1416+(mod(fi,2.)<.5?-.42:.42))*(px-c)/(H*.078*gs+.01);e.x-=.9;vec4 lf=leaf(e,hash(fi));cov=mix(cov,lf.rgb,lf.a*(1.-gone));ca=max(ca,lf.a*(1.-gone));}
  if(fly>.5)sum+=(pal(.50)*.95+u_hot.rgb*.30)*rush(-dot(px-A-way*f,dir),dot(px-A,nor),D*f,H,t);
  vec2 h=A+way*f;float n=fbm(vec3(px*.035-dir*t*5.,sd));sum+=(u_hot.rgb*bell((px-h)/(H*.050))*1.2+pal(.52)*bell((px-h)/(H*.17))*.9)*(1.-gone)*step(el,0.);
  sum+=pal(.42)*exp(-pow(dot(px-A,nor)/(H*.13),2.))*smoothstep(f-.5,f,x)*step(x,f)*step(0.,x)*smoothstep(.35,.7,n)*.75*(1.-gone);
 }
 if(el>=0.&&near>.5){
  float wither=smoothstep(1.05,1.6,el),k0=1.-smoothstep(1.25,1.75,el);
  // a warm green breath over the ground, moss under the feet
  float mn=fbm(vec3(fp*3.6,sd)),R=.80*(1.-exp(-el*6.)),moss=smoothstep(.10,-.14,r-R+(mn-.5)*.55)*behind*k0*(1.-u_own);
  bg=mix(bg,vec3(.10,.13,.04)*(.6+1.1*mn),moss*.72);sum+=pal(.34)*moss*smoothstep(.55,.8,mn)*.32+pal(.42)*exp(-r*r*4.)*exp(-el*4.)*behind*.9;
  float bn=fbm(vec3(normalize(rv+.01)*2.4+sd,rr*2.2-el*2.6)),fl=smoothstep(1.,.1,rr/(.18+.72*(1.-exp(-el*9.)))+(bn-.5)*1.35)*exp(-el*6.5);
  sum+=pal(sat(.25+fl))*fl*1.35*mix(1.,.6,me);
  // thorns: crooked spikes from the ground, far ones behind him, near ones before
  if(u_own<.5)for(int k=0;k<13;k++){
   float fi=float(k),back=step(fi,6.5),j=back>.5?fi/6.:(fi-7.)/5.,sx=(j-.5)*2.,arc=sqrt(max(0.,1.-sx*sx)),a=el-.02-hash(fi+sd)*.09;if(a<0.)continue;
   float gw2=(1.-exp(-a*14.)*cos(a*15.))*(1.-smoothstep(1.15,1.6,el+.2*hash(fi+3.)));if(gw2<.03)continue;
   float L=H*(back>.5?.44+.26*hash(fi+4.):.17+.15*hash(fi+4.)+.10*sx*sx)*gw2;vec2 b0=vec2(sx*H*.50+(hash(fi+9.)-.5)*H*.05,(back>.5?-.13*arc:.03+.17*arc)*H),e=q-b0;float u=-e.y/L;if(u<-.02||u>1.)continue;
   float bend=(-sx*.34+(hash(fi+6.)-.5)*.35)*L,xc=bend*u*u+sin(u*6.+fi)*H*.012,w=H*(back>.5?.046:.038)*(1.-u)*(.8+.5*hash(fi+7.))+.4,th=pow(abs(fract(u*4.5+hash(fi))*2.-1.),6.)*H*.034*(1.-u),d=e.x-xc;
   if(abs(d)>w+th)continue;float o=(back>.5?behind:1.),n=n3(vec3(u*12.,d*.4,fi));vec3 c=abs(d)<w?stem(d/w,n):vec3(.74,.70,.40);c=mix(c,vec3(.62,.60,.34),smoothstep(.72,1.,u)*.7)*(back>.5?.72:1.05)*mix(.5,1.,smoothstep(0.,.15,u));c=mix(c,c.grr*vec3(1.,.72,.45),wither*.7);
   cov=mix(cov,c,o);ca=max(ca,o);
  }
  // the vines wind round him: a screw, back half behind the body, front half over it; they tighten once
  float grip=1.-.13*exp(-pow((el-.42)/.12,2.)),bw=(.255+.05*sin(up*4.+1.))*grip*(1.+.35*exp(-el*9.)),xn=q.x/H/bw,grown=1.02*(1.-exp(-max(0.,el-.01)*5.)),pt=.46;
  if(abs(xn)<1.06&&up>-.10&&up<1.15)for(int k=0;k<4;k++){
   float fk=float(k),fr=step(1.5,fk),st=mod(fk,2.),xa=clamp(xn,-1.,1.),th=(fr>.5?asin(xa):3.1416-asin(xa))*(st<.5?1.:-1.);   // k 0–1 the far half, 2–3 the near half, two stems each
   float hh=(up+(n3(vec3(q.x/H*5.,up*3.,st*7.+sd))-.5)*.10-(th/6.2832+st*.37)*pt)/pt,id=floor(hh+.5),dd=(hh-id)*pt,sl=pt/6.2832/max(bw*sqrt(max(.03,1.-xa*xa)),.03);dd/=sqrt(1.+sl*sl);
   float at=up,al=smoothstep(grown,grown-.10,at)*step(-.06,at)*k0;if(al<=0.)continue;
   float tk=(st<.5?.034:.022)*(.78+.5*n3(vec3((th/6.2832+id)*5.,st,sd)))*(1.-.35*smoothstep(.6,1.05,at))*smoothstep(grown,grown-.25,at),s2=(th/6.2832+id)*9.+st*3.,thorn=pow(abs(fract(s2)*2.-1.),8.)*.026;
   float ad=abs(dd);if(ad>tk+thorn)continue;float o=al*(fr>.5?1.:behind)*step(abs(xn),1.03),n=n3(vec3(s2*2.,dd*60.,fk));
   vec3 c=ad<tk?stem(dd/tk*-1.,n):vec3(.80,.74,.42);c*=fr>.5?1.05:.50;c*=mix(1.,.72,pow(abs(xa),4.));c=mix(c,c.grr*vec3(1.,.72,.45),wither*.7);
   cov=mix(cov,c,o);ca=max(ca,o);if(fr>.5&&ad<tk)sum+=pal(.55)*exp(-pow((at-grown)/.10,2.))*o*.9;
  }
  // leaves on the vine and pale blossoms that open when it tightens
  for(int k=0;k<14;k++){
   float fi=float(k),at=.05+fi/14.*.95;if(at>grown-.05)continue;float th=(at/.46-(mod(fi,2.)<.5?0.:.37))*6.2832*(mod(fi,2.)<.5?1.:-1.),dep=cos(th);float gs=sat((grown-at)*5.)*(1.-wither);if(gs<.05)continue;
   vec2 c=vec2(sin(th)*bw*H,-at*H),e=rot((mod(fi,2.)<.5?.7:2.5)+sin(el*5.+fi)*.15)*(q-c)/(H*(.074+.036*hash(fi+3.))*gs);float o=dep<0.?behind:1.;
   if(mod(fi,3.)>.5){e.x-=.85;vec4 lf=leaf(e,hash(fi));cov=mix(cov,lf.rgb*(dep<0.?.6:1.05),lf.a*o);ca=max(ca,lf.a*o);}
   else{float bl=smoothstep(.30,.55,el)*(1.-wither);vec2 z=(q-c)/(H*.058*bl+.01);float an=atan(z.y,z.x),lr=length(z),pt2=.62+.38*abs(cos(an*2.5+fi));float po=smoothstep(pt2,pt2-.14,lr)*o*bl;vec3 pc=mix(vec3(1.,.93,.62),mix(vec3(.96,.55,.78),vec3(1.,.90,.96),lr),smoothstep(.16,.26,lr))*(dep<0.?.65:1.05);cov=mix(cov,pc,po);ca=max(ca,po);}
  }
  // pollen: a low sick-green haze and motes that rise
  float hz=fbm(vec3(q*3.0/H+vec2(el*.3,el*.35),el*.4+sd)),ho=smoothstep(.42,.80,hz)*exp(-pow((q.y/H+.10)/.30,2.)-pow(q.x/(H*.72),2.))*smoothstep(.05,.35,el)*(1.-smoothstep(1.3,1.9,el));
  sum+=vec3(.56,.62,.14)*ho*.40*mix(1.,.6,me);
  for(int k=0;k<26;k++){float fi=float(k),a=el-.08-hash(fi+2.)*.95,life=.7+.6*hash(fi+4.);if(a<0.||a>life)continue;float u=a/life;vec2 c=vec2((hash(fi+6.)-.5)*H*1.15+sin(a*4.+fi)*H*.06,-H*(.05+.55*hash(fi+8.))-u*H*.60),z=(q-c)/(H*(.006+.009*hash(fi+10.)));
   sum+=pal(.86-.35*u)*(bell(z)+.15*bell(z*.26))*sin(u*3.1416)*1.25*(hash(fi+12.)<.45?behind:1.);}
 }
` + END,

    /* a thing that will not keep its shape → the air breaks into slabs that slip, a rift bursts open and shuts, light of clashing colours */
    chaos: `
#define CHIPLIT 1.2
vec3 clash(float n){n=fract(n);return n<.42?vec3(1.65,.22,.95):n<.68?vec3(1.75,.62,.12):n<.86?vec3(.85,.25,1.65):vec3(.10,1.15,1.20);}
` + LIB + `
 float tick=floor(t*22.);
 if(fly>.5){
  sum+=(pal(.50)*.95+u_hot.rgb*.30)*rush(-dot(px-A-way*f,dir),dot(px-A,nor),D*f,H,t);
  // it jumps along its way (never aside: the way is straight), with a torn tail of the places it was
  for(int k=0;k<5;k++){
   float fk=float(k),ff=f-fk*.095;if(ff<0.)continue;float jt=floor((t-fk*.022)*30.);vec2 h=A+way*ff+nor*(hash(jt*.37+sd)-.5)*H*.05+dir*(hash(jt*.71+sd)-.5)*H*.16;
   vec2 l=rot(jt*1.7+t*6.)*(px-h)/H;float n=fbm(vec3(l*11.,t*7.+fk)),sp=max(abs(l.x)*(.75+.5*hash(jt)),abs(l.y)*(1.25-.5*hash(jt)))+(n-.5)*.10,c=smoothstep(.105,.045,sp)*(1.-fk*.19);
   float lr=length(l);sum+=clash(hash(jt+fk)+n*.35)*c*(k==0?1.25:.62)+u_hot.rgb*smoothstep(.055,.0,sp)*(k==0?1.3:.25)+pal(.35)*exp(-lr*lr*30.)*(k==0?.75:.22);
  }
  vec2 l=vec2(dot(px-A-way*f,dir),dot(px-A-way*f,nor))/H;float lr=length(l),cell=hash(floor(l.x*9.)+tick*.13)*2.-1.,br=exp(-lr*lr*22.);vec2 of=nor*cell*13.*br;
  bg=vec3(texture2D(u_bg,clamp(v_uv+vec2(of.x+5.*br,-of.y)/u_size,0.,1.)).r,texture2D(u_bg,clamp(v_uv+vec2(of.x,-of.y)/u_size,0.,1.)).g,texture2D(u_bg,clamp(v_uv+vec2(of.x-5.*br,-of.y)/u_size,0.,1.)).b);
 }
 if(el>=0.&&near>.5){
  float k0=smoothstep(0.,.05,el)*(1.-smoothstep(1.15,1.55,el)),shut=smoothstep(1.02,1.30,el);
  float beat=exp(-el*6.)+.75*exp(-pow((el-.30)/.055,2.))+.60*exp(-pow((el-.55)/.05,2.))+.70*exp(-pow((el-.86)/.055,2.));
  // slabs of air: a broken pane whose pieces slip and tint apart; it jolts on every beat
  vec2 gp=rv/H*3.1+vec2(sd),ip=floor(gp),best=vec2(0.);float d1=9.,d2=9.;
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g2=ip+vec2(float(x),float(y)),o=vec2(hash(g2.x*1.7+g2.y*9.1),hash(g2.x*5.3+g2.y*2.9)),v=g2+o-gp;v.y*=.8;float d=dot(v,v);if(d<d1){d2=d1;d1=d;best=g2;}else if(d<d2)d2=d;}
  float hs=hash(best.x*3.1+best.y*7.7+floor(beat*2.)*.0),jn=fbm(vec3(rv/H*3.,sd)),reach=.92*(1.-exp(-el*12.))*(1.-.75*shut),pane=smoothstep(reach,reach-.30,rr+(jn-.5)*.45)*k0,edge=sqrt(d2)-sqrt(d1);
  vec2 sl=(vec2(hs,hash(hs*91.))-.5)*(16.+30.*beat)*pane;float sp=(2.5+7.*beat)*pane*mix(1.,.30,me);sl*=mix(1.,.22,me);
  bg=vec3(texture2D(u_bg,clamp(v_uv+vec2(sl.x+sp,-sl.y)/u_size,0.,1.)).r,texture2D(u_bg,clamp(v_uv+vec2(sl.x,-sl.y)/u_size,0.,1.)).g,texture2D(u_bg,clamp(v_uv+vec2(sl.x-sp,-sl.y)/u_size,0.,1.)).b);
  bg*=1.+(hs-.55)*.50*pane*behind;bg=mix(bg,bg*(clash(hs)*.5+.55),pane*.42*behind);
  float ej=smoothstep(.16,.0,edge)*smoothstep(.38,.72,fbm(vec3(rv/H*7.,el*2.5)));sum+=clash(hs*.6+jn)*ej*pane*(.28+1.15*beat)*mix(1.,.35,me)*.85;   // light leaks between the pieces, uneven
  // the rift: a torn wound in the air behind him, white-hot inside, tongues of clashing colours lick out of it
  float ry=(-q.y/H-.50)/(.66*(1.-exp(-el*13.))*(1.-shut)+.02),lean=q.x/H-.22*ry+(fbm(vec3(ry*3.4,sd,floor(el*16.)*.35))-.5)*.62,wd=.21*(1.-ry*ry)*(.55+.60*beat+.20*sin(el*31.))*k0;
  float rf=abs(ry)<1.?abs(lean)/max(wd,.004):9.,tn=fbm(vec3(lean*7.,ry*3.2-el*2.6,el*2.2+sd)),tong=smoothstep(1.,.0,(abs(lean)-wd)/(.12+.34*tn*(.5+beat)))*smoothstep(1.25,.70,abs(ry))*smoothstep(.36,.66,tn)*k0;
  float seeR=mix(behind,.22,me);
  sum+=(clash(tn*1.6+el*.8)*tong*1.05+pal(.30)*exp(-pow(lean/.42,2.)-ry*ry*1.2)*k0*.45)*seeR;
  float inr=smoothstep(1.,.45,rf);vec3 deepc=mix(vec3(.16,.0,.13),vec3(.03,.0,.07),tn);cov=mix(cov,deepc,inr*behind*.92);ca=max(ca,inr*behind*.92);sum+=((clash(tn*2.2+ry)*1.1+u_hot.rgb*.45*beat)*exp(-pow((rf-.95)/.24,2.))*smoothstep(.34,.62,tn)+clash(tn*2.+el)*inr*smoothstep(.45,.75,tn)*.85)*behind*step(abs(ry),1.);
  // blows that come from everywhere: four, each somewhere else on him, each its own colour
  for(int k=0;k<4;k++){float fk=float(k),a=el-(k==0?0.:k==1?.27:k==2?.52:.83);if(a<0.||a>.34)continue;vec2 c=k==0?vec2(0.):vec2(hash(fk*3.+sd)-.5,(hash(fk*5.+sd)-.5)*1.1)*H*.55,z=rot(fk*2.1+sd)*(rv-c)/H;float zr=length(z),an=atan(z.y,z.x);
   float sn=fbm(vec3(normalize(z+.001)*3.4+fk,zr*3.-a*6.)),sh=smoothstep(1.,.06,zr/((k==0?.62:.36)*(1.-exp(-a*15.))+.03)+(sn-.5)*1.9)*exp(-a*11.);
   sum+=(mix(clash(hash(fk+sd)+sn*.5),pal(.75),.35)*sh*1.55+u_hot.rgb*bell(z/.05)*exp(-a*18.)*1.1)*mix(1.,.62,me);}
  sum+=clash(.1+floor(el*11.)*.37)*me*max(0.,1.-2.*halo(px,H*.026))*step(.01,me)*(.30+1.1*beat)*k0;
  // on the ground: scorched, torn, coloured
  float gn=fbm(vec3(fp*3.3+vec2(floor(el*9.)*.21,0.),el*.6+sd)),R=.70*(1.-exp(-el*8.)),pe=r-R+(gn-.5)*.60;bg=mix(bg,vec3(.13,.02,.12),smoothstep(.06,-.16,pe)*behind*k0*.50);sum+=clash(gn*1.8+el*.5)*exp(-pow(pe/.075,2.))*smoothstep(.42,.66,gn)*behind*k0*(.45+.9*beat);
  for(int k=0;k<26;k++){   // splinters of light that jump instead of flying
   float fi=float(k),a=el-hash(fi+2.)*.85,life=.35+.4*hash(fi+4.);if(a<0.||a>life)continue;float u=a/life,st=floor(a*15.);vec2 c=vec2(hash(fi+6.)-.5,hash(fi+8.)-.55)*H*vec2(1.0,1.15)+(vec2(hash(fi+st*.7),hash(fi*1.3+st))-.5)*H*.16+normalize(vec2(hash(fi+6.)-.5,hash(fi+8.)-.5))*u*H*.40;
   vec2 z=rot(fi+st)*(rv-c)/(H*(.010+.022*hash(fi+10.)));float o=smoothstep(1.,.55,abs(z.x)*.9+abs(z.y)*2.6);sum+=(clash(hash(fi+st))*1.35+.35)*(o+.16*bell(z*.42))*(1.-u);}
 }
` + CHIPS(10, '1.5') + END
  };
  const PAL = {
    nature: [[.03, .20, .02], [.52, 1.20, .18], [1.9, 2.4, 1.0], [.30, .26, .12]],
    chaos: [[.45, .02, .34], [1.65, .28, 1.02], [2.6, 1.9, 2.4], [.42, .20, .38]],
    ice: [[.02, .20, .58], [.22, .95, 1.70], [1.5, 2.25, 2.7], [.62, .84, 1.0]],
    wind: [[.05, .28, .22], [.50, 1.25, .92], [1.7, 2.35, 2.0], [.40, .46, .34]],
    earth: [[.55, .13, .01], [1.8, .78, .14], [2.6, 2.1, 1.1], [.40, .31, .22]],
    arcane: [[.10, .06, .62], [.95, .32, 1.60], [2.3, 1.75, 2.75], [.46, .30, .62]],
    holy: [[.52, .27, .04], [1.55, 1.05, .36], [2.6, 2.35, 1.6], [.7, .6, .4]],
    dark: [[.15, .02, .40], [.68, .16, 1.45], [1.8, 1.1, 2.6], [.15, .09, .24]]
  };
  const V4 = Object.fromEntries(Object.entries(PAL).map(([k, a]) => [k, { u_deep: [...a[0], 1], u_mid: [...a[1], 1], u_hot: [...a[2], 1], u_rock: [...a[3], 1] }]));
  const LIFE = 2650, CAST = 420, HIT = 660, P = {}, clamp = x => Math.max(0, Math.min(1, x));
  const prog = k => P[k] || (root.EvolveGL?.HEAD && root.VfxGL ? P[k] = root.VfxGL.make({ frag: root.EvolveGL.HEAD + FRAGS[k] }) : null);
  function fly(k, g, e, sec, p, a, cw) {
    const pr = prog(k); if (!pr) return false;
    const s = cw / 217, h = (e.h || cw * 1.32 * (e.scale || 1)) * (e.size || 1), H = h / s, C = root.VfxGL.palmOf(e, a, cw), T = { x: p.x, y: p.y - h / (e.size || 1) * .5 }, G = e.feet || a, low = root.BattlePolish?.quality === 'low';
    const far = sec * 1000 < HIT + 120 || (k === 'earth' && sec * 1000 < HIT + 1250);   /* after the contact the window stays round the target */
    return pr.draw(g, { t: sec, s, caster: C, target: T, feet: p, box: far ? null : T, pad: { l: H * 1.7, r: H * 1.7, t: H * (k === 'holy' ? 4.4 : 1.55), b: H * 1.05 }, mask: e.maskCv, res: low ? .7 : 1.25, vec4: { ...V4[k], u_from: [G.x / s, G.y / s, 0, 0] }, u: { u_own: e.own ? 1 : 0, u_h: H, u_h1: H, u_seed: (((e.seed || 7) * .6180339) % 1 + 1) % 1 } });
  }
  root.ElemGL = {
    /* cast(g, e, clock, p, a, cw): the gathering, on its old clock (.18 – .90 s) */
    spell(k, cast, castReady) {
      return {
        draw(g, e, t01, p, a, cw) { a = a || p; const ms = clamp(t01) * LIFE; if (ms < CAST) return cast(g, e, .18 + ms / CAST * .72, p, a, cw); return fly(k, g, e, ms / 1000, p, a, cw) },
        ready: () => !!castReady() && !!prog(k)?.ready(), TIMING: { cast: CAST, life: LIFE, hit: HIT }
      };
    }
  };
  /* nature · chaos: the gathering is the arcane one, its light turned to the element's colour (u_tint) */
  const TINT = { nature: [.62, 1.25, .28, 1], chaos: [1.45, .30, .88, 1] };
  for (const [k, name] of [['nature', 'NatureGL'], ['chaos', 'ChaosGL']]) {
    const sp = root.ElemGL.spell(k, (g, e, t, p, a, cw) => root.ArcaneGL?.cast?.(g, e, t, p, a, cw, TINT[k]) || false, () => root.ArcaneGL?.ready?.());
    root[name] = { draw: sp.draw, ready: sp.ready, TIMING: sp.TIMING };
  }
})(globalThis);
