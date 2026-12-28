/* v98.1560 · THE LEVELS OF EVERY SPELL. A spell has five levels (e.level, 2 when not given); this file makes 1, 3, 4 and 5 out of the element's own spell (level 2, js/vfx-<element>-gl.js + js/vfx-elem-gl.js):
   1 small and quick, no seal · 2 the spell itself · 3 larger, one wave of the element runs out over the ground · 4 the scene darkens, the element is drawn into the caster's feet, a great shape stands over the target and ends in a burst ·
   5 the spell comes from the sky, the ground breaks and the element rises all round.
   Fire has its own pieces (js/vfx-gl.js LEVELS + js/vfx-fire-big-gl.js), on the same clock. Every element keeps its own matter: crystals, water, dust and leaves, rock, bolts, star mist, beams, shadow, thorns, torn colours.
   GreatGL.play(kind, base, g, e, t01, p, a, cw) · GreatGL.timing(level) → {cast, hit, life, shake, end} in ms. Method and rules: .claude/skills/spell-vfx-levels/SKILL.md */
(function (root) {
  'use strict';
  /* rate = how fast the element's own spell runs after the contact · size = its size · great = the added pieces */
  const LEVELS = {
    1: { cast: 220, hit: 400, life: 1500, rate: 1.8, size: .62 },
    2: { cast: 420, hit: 660, life: 2650, rate: 1, size: 1 },
    3: { cast: 540, hit: 800, life: 2900, rate: .95, size: 1.18, shake: [12, 420], great: { end: .55, size: .82, dim: .14, open: .5 } },
    4: { cast: 780, hit: 1040, life: 4000, rate: .85, size: 1.28, shake: [18, 620], great: { end: 1.05, size: 1, dim: .42, open: 1, whirl: 1 } },
    5: { cast: 800, hit: 1300, life: 4900, rate: .75, size: 1.42, shake: [26, 900], great: { end: 1.5, size: 1.42, dim: .58, open: 1.15, whirl: 1, crack: 1 } }
  };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) };
  const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) };

  /* ---------- what each element is made of ----------
     cover = the matter's own colour and how much it hides · glow = how much light it gives · tall = how high it stands on the ground (stage units)
     mass: the great shape over the target (SWIRL · BEAM · STORM) · rise: what stands up from the ground (PRISM · SPIRE · THORN · PLUME · BOLT · BEAMS · TWIST) · sky: what comes down at level 5 (LANCE · ROCK · COMET · none) · veins: the broken ground shines */
  const EL = {
    ice: { cover: [.72, .87, 1.0, .62], glow: .30, tall: 46, mass: 'SWIRL', rise: 'PRISM', sky: 'LANCE', veins: .7, pal: [[.02, .20, .58], [.22, .95, 1.70], [1.5, 2.25, 2.7], [.62, .84, 1.0]] },
    water: { cover: [.10, .42, .64, .86], glow: .24, tall: 92, mass: 'SWIRL', rise: 'PLUME', sky: 'COMET', veins: 0, pal: [[.01, .16, .36], [.12, .72, 1.10], [1.5, 2.1, 2.3], [.30, .62, .78]] },
    wind: { cover: [.66, .74, .60, .50], glow: .26, tall: 74, mass: 'SWIRL', rise: 'TWIST', sky: 'NONE', veins: 0, pal: [[.05, .28, .22], [.50, 1.25, .92], [1.7, 2.35, 2.0], [.40, .46, .34]] },
    earth: { cover: [.46, .36, .25, .88], glow: .10, tall: 84, mass: 'SWIRL', rise: 'SPIRE', sky: 'ROCK', veins: 1, pal: [[.55, .13, .01], [1.8, .78, .14], [2.6, 2.1, 1.1], [.40, .31, .22]] },
    lightning: { cover: [.10, .12, .24, .0], glow: .9, tall: 40, mass: 'STORM', rise: 'BOLT', sky: 'NONE', veins: 1, pal: [[.10, .10, .75], [.75, .85, 2.3], [2.6, 2.6, 3.2], [.3, .3, .5]] },
    arcane: { cover: [.09, .04, .24, .55], glow: .74, tall: 92, mass: 'SWIRL', rise: 'PLUME', sky: 'COMET', veins: .8, pal: [[.10, .06, .62], [.95, .32, 1.60], [2.3, 1.75, 2.75], [.46, .30, .62]] },
    holy: { cover: [.5, .4, .2, .0], glow: .72, tall: 86, mass: 'BEAM', rise: 'BEAMS', sky: 'NONE', veins: .8, pal: [[.52, .27, .04], [1.55, 1.05, .36], [2.6, 2.35, 1.6], [.7, .6, .4]] },
    dark: { cover: [.030, .008, .07, .94], glow: .42, tall: 118, mass: 'SWIRL', rise: 'PLUME', sky: 'COMET', veins: .7, pal: [[.15, .02, .40], [.68, .16, 1.45], [1.8, 1.1, 2.6], [.15, .09, .24]] },
    nature: { cover: [.17, .27, .07, .56], glow: .26, tall: 56, mass: 'SWIRL', rise: 'THORN', sky: 'COMET', veins: .5, pal: [[.03, .20, .02], [.52, 1.20, .18], [1.9, 2.4, 1.0], [.30, .26, .12]] },
    chaos: { cover: [.07, .0, .10, .78], glow: .66, tall: 104, mass: 'SWIRL', rise: 'PLUME', sky: 'COMET', veins: 1, pal: [[.45, .02, .34], [1.65, .28, 1.02], [2.6, 1.9, 2.4], [.42, .20, .38]] }
  };
  const BODY = `
uniform float u_g;uniform float u_end;uniform float u_open;uniform float u_whirl;uniform float u_crack;uniform float u_fall;uniform float u_side;uniform float u_own;   /* 1 = the crystals, bolts and cracks stand in the 3D place itself (js/field-live-stand.js) */
const float TILT=.40;
vec3 bg,sum;
float ring(float r,float R,float w){float d=(r-R)/w;return exp(-d*d);}
// light of the element: chaos never keeps one colour
#ifdef CHAOS
vec3 lit(float h,float n){float k=.5+.5*sin(n*13.+u_t*5.),j=smoothstep(.72,.95,sin(n*21.-u_t*7.));vec3 c=mix(vec3(1.70,.14,.62),vec3(.70,.16,1.65),k);c=mix(c,vec3(.12,1.15,1.35),j*.75);return h<.5?mix(u_deep.rgb,c,h*2.):mix(c,u_hot.rgb,sat(h*2.-1.)*.8);}
#else
vec3 lit(float h,float n){return pal(h);}
#endif
// lay matter on the scene: o = how thick, h = how hot, n = its grain
void lay(float o,float h,float n){
 float c=o*COVER.a;bg=mix(bg,COVER.rgb*(.45+1.1*n),c);sum=sum*(1.-c*.8)+lit(h,n)*o*GLOW*(.35+.95*h);
#ifdef FOAM
 float w=smoothstep(.62,.86,n+h*.25)*o;bg=mix(bg,vec3(.86,.97,1.),w*.80);
#endif
}
// a crystal / spire / thorn: root at 0, up = +y, L long, W half wide; x = light, y = grain, w = cover
vec4 blade(vec2 p,float L,float W,float seed){
 float x=p.y/L;if(x<-.10||x>1.02)return vec4(0.);
#if defined(THORN)
 p.x-=sin(x*2.6+seed)*W*1.5*x;float w=W*pow(max(0.,1.-x),.75);
#elif defined(SPIRE)
 float w=W*(1.-.62*x)*(.80+.40*n3(vec3(x*7.,seed*3.,1.)))*(1.-smoothstep(.70+.2*hash(seed+2.),1.,x));
#else
 float w=W*(.72+.28*smoothstep(0.,.3,x))*(1.-smoothstep(.62+.12*hash(seed+2.),1.,x));
#endif
 float u=p.x/max(w,.01);if(abs(u)>1.2)return vec4(0.);
 float split=-.22+.45*hash(seed+4.),a=(1.-smoothstep(1.-1.6/max(w,1.6),1.,abs(u)))*smoothstep(-.10,-.02,x+.05*u*u),g=fbm(vec3(p*.055,seed*7.));
#if defined(THORN)
 float l=.50+.45*(1.-u*u)-.35*u+.25*sin(x*46.+u*2.+seed)*.4;
#elif defined(SPIRE)
 float step1=floor(u*2.2+g*2.4+seed)*.31,l=u<split?.95:.42;l+=.30*(fract(step1*3.7)-.5)+.45*(g-.5);
#else
 float l=(u<split?.95:.36)+exp(-pow((u-split)/.09,2.))*.55+exp(-pow((abs(u)-.93)/.10,2.))*.35;
#endif
 return vec4(l,g,x,a);
}
float bolt(vec2 q,float x0,float top,float seed,float w){   // from high above down to the ground at x0; the distance to it
 float u=sat(-q.y/top),b=(n3(vec3(u*7.,seed*5.,1.))-.5)*120.*smoothstep(0.,.16,u)+(n3(vec3(u*26.,seed*3.,7.))-.5)*34.*smoothstep(0.,.05,u);
 return q.y>4.||-q.y>top?1e3:abs(q.x-x0-b)/w;
}
// how much of the element runs over this point of the ground
float field(vec2 e,float a,float t){
 float r=length(e);
 if(u_g>0.){float ang=atan(e.y,e.x)+r*.0085+t*2.2,n=n3(vec3(cos(ang)*2.3,sin(ang)*2.3,r*.011+t*3.4)),reach=mix(400.,130.,u_g);
  return 1.15*u_open*smoothstep(.36,.60,n)*smoothstep(46.,92.,r)*(1.-smoothstep(reach*.72,reach,r))*smoothstep(0.,.14,u_g)*(1.-smoothstep(.93,1.,u_g));}
 float b=a-u_end,n=n3(vec3(e*.021,3.));
 float f=ring(r,430.*(1.-exp(-a*4.)),44.+80.*a)*exp(-a*1.25)*1.35;
 if(b>0.&&u_whirl>.5)f=max(f,ring(r,470.*(1.-exp(-b*4.)),46.+90.*b)*exp(-b*1.6)*1.35);
 float left=(1.-smoothstep(150.,340.,r+120.*(n-.5)))*smoothstep(.40,.60,n);
 return max(f,left*.72*smoothstep(.05,.3,a)*(1.-smoothstep(u_end+.25,u_end+1.2,a+.5*n)));
}
void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size,q=px-u_feet;
 float a=u_t,t=u_t+10.,me=body(px),hidden=1.-me,b=a-u_end,up=-q.y,live=step(u_g,0.)*step(0.,a);
 vec3 bg0=texture2D(u_bg,v_uv).rgb;bg=bg0;sum=vec3(0.);
 vec2 e0=q/vec2(1.,TILT);float r0=length(e0),two=u_whirl*step(0.,b)*live;
 float gl=u_g>0.?u_g*.26:live*(exp(-a*2.2)*.8+.24*(1.-smoothstep(u_end,u_end+1.1,a)))+two*exp(-b*4.)*.7;
 bg*=1.+u_mid.rgb*.75*gl*exp(-r0*r0/70000.);

 // ---- what comes down from the sky (level 5, before the contact)
 if(u_fall>0.){
  vec2 dir=normalize(vec2(.50*u_side,1.)),nor=vec2(-dir.y,dir.x),head=vec2(0.,-90.)-dir*(1.-u_fall)*900.,d=q-head;float al=dot(d,dir),sd=dot(d,nor);
#if defined(ROCK)||defined(COMET)||defined(LANCE)
  float back=max(-al,0.),w=(COMETW+back*.10)*(1.-smoothstep(300.,820.,back)*.5),n2=fbm(vec3(sd*.020,back*.010-t*6.,t));
  float x=(sd+(n2-.5)*60.*smoothstep(0.,120.,back))/w,tail=smoothstep(.26,.56,n2+.46*(1.-x*x)-.0009*back)*step(abs(x),1.6)*smoothstep(-24.,40.,-al)*(1.-smoothstep(500.,880.,back));
  lay(tail*TAILK,sat(1.05-.0010*back-.4*abs(x)+.5*(n2-.5)),n2);
#endif
#ifdef LANCE
  vec4 c=blade(vec2(sd,40.-al)*vec2(1.,-1.)+vec2(0.,380.),420.,62.,3.1);vec3 thr=texture2D(u_bg,clamp(v_uv+.012*(c.x-.5),0.,1.)).rgb;
  bg=mix(bg,mix(thr*vec3(.5,.75,.95),mix(pal(.14),vec3(.88,1.02,1.12),sat(c.x)),.80),c.w);sum+=u_hot.rgb*pow(1.-abs(2.*c.y-1.),8.)*c.w*.30;
#endif
#ifdef ROCK
  vec2 z=rot(t*1.6)*d/112.;float n=fbm(vec3(z*2.6,3.)),R=length(z)+(n-.5)*.42;float o=1.-smoothstep(.86,.92,R),l=.55-.42*dot(normalize(d+.01),vec2(.45,.88))+.9*(n-.5)-.5*smoothstep(.36,.44,abs(fract(n*5.)-.5));
  bg=mix(bg,u_rock.rgb*max(.18,l)*1.7,o);sum+=u_mid.rgb*o*smoothstep(.60,.80,fbm(vec3(z*3.4,9.)))*.32;
#endif
#ifdef COMET
  vec2 z=vec2(sd/70.,al/84.);float n=fbm(vec3(sd*.030,al*.026-t*5.,t*1.2)),fine=n3(vec3(z*7.,t*3.)),R=length(z)+(n-.5)*.34,core=1.-smoothstep(.62,1.02,R),front=smoothstep(-.7,.9,z.y);
  bg=mix(bg,COVER.rgb*(.5+n),core*max(COVER.a,.4));sum=sum*(1.-core*.6)+lit(sat(.30+.75*(n-.2)+.35*front),n)*core*(.45+GLOW*.55)+lit(.95,fine)*exp(-pow((R-.80)/.26,2.))*front*(.25+GLOW*.55)*(.5+n)+u_hot.rgb*bell(z*2.1-vec2(0.,.55))*(.25+GLOW*.5)*(1.-.92*step(.9,COVER.a));   // shadow keeps a black heart
#endif
#if defined(ROCK)||defined(COMET)||defined(LANCE)
  sum+=u_mid.rgb*exp(-dot(d,d)/24000.)*.30;
#endif
  float w0=60.+240.*u_fall;sum+=u_mid.rgb*u_fall*u_fall*.35*exp(-r0*r0/(w0*w0));
 }
#if defined(BEAM)
 if(u_fall>0.){float w=mix(150.,34.,u_fall),n=n3(vec3(q.x*.05,up*.004-t*2.,1.));sum+=lit(.45+.4*u_fall,n)*exp(-pow(q.x/w,2.))*smoothstep(26.,-10.,q.y)*u_fall*(.4+.9*n)*mix(1.,.5,me);}
#endif

 // ---- the broken ground
 if(u_own<.5&&u_crack>.5&&VEINS>0.&&live>.5&&r0<430.){
  vec2 w=e0*.0115+.8*vec2(n3(vec3(e0*.013,1.)),n3(vec3(e0*.013,5.)));
  float c=min(abs(n3(vec3(w*1.6,11.))-.5),abs(n3(vec3(w*2.9,17.))-.5)*1.5),reach=430.*(1.-exp(-a*5.));
  float open=(1.-smoothstep(reach*.65,reach,r0+60.*(n3(vec3(e0*.03,4.))-.5)))*(1.-smoothstep(u_end+.8,u_end+1.8,a))*(q.y<-6.?hidden:1.);
  float wide=.045*(1.-.6*r0/430.);bg*=1.-.62*VEINS*open*(1.-smoothstep(wide,wide*2.6,c));
  sum+=lit(sat(1.-a*.4-r0/650.),c*9.)*(1.-smoothstep(0.,wide,c))*open*VEINS*.8+u_mid.rgb*.12*VEINS*open*exp(-c*17.);
 }

 // ---- the wave over the ground (and, while the spell gathers, what streams in)
 if(q.y>-330.&&q.y<235.&&abs(q.x)<560.&&u_fall<=0.){
  float val=0.,j=n3(vec3(px*.9,t*9.))*.1,tall=u_g>0.?min(TALL,60.):TALL;
  float n=fbm(vec3(px.x*.030,px.y*.017+t*RISEV,t*.7)),sway=(n3(vec3(px.x*.012,px.y*.012+t*1.7,2.))-.5)*52.;
  for(int k=0;k<9;k++){float h=float(k)*.11+j;vec2 p=q+vec2(sway*h,h*tall);val=max(val,field(p/vec2(1.,TILT),a,t)*(1.-h*.92)*(p.y<-5.?hidden:1.));}
  float m=val*1.30-(1.-n)*.98;
  if(u_g>0.){float f=fbm(vec3(px.x*.045,px.y*.075+t*4.2,t*1.3));n=smoothstep(.32,.70,mix(n,f,.55));m=val*.88-(1.-n)*.74;}   // v98.1656 · what streams in is torn and has depth: it was one flat band
  float sh=smoothstep(-.03,.40,m);
#ifdef STORM
  sh*=1.-.80*u_own*live;   // the ground carries its own currents
#endif
  lay(sh,sat(m*1.15+.08),n);
#ifdef STORM
  float arc=pow(1.-abs(2.*fbm(vec3(e0*.017,floor(t*22.)*.37))-1.),16.);sum+=u_hot.rgb*arc*sat(val*1.3)*1.5*(1.-.7*u_own*live);
#endif
 }

 // ---- the great shape over the target
 float stand=live*smoothstep(.02,.14,a)*(1.-smoothstep(u_end+.10,u_end+.52,a)),tight=smoothstep(u_end-.34,u_end-.02,a),burst=b>0.?1.-exp(-b*7.):0.;
#ifdef SWIRL
 if(u_whirl>.5&&stand>.001&&up>-120.&&up<680.){
  float top=560.*(1.-exp(-a*6.5)),u=up/top;
#ifdef FUNNEL
  float W=(46.+175.*u*u+52.*exp(-max(up,0.)/40.));
#else
  float W=(92.+78.*u+70.*exp(-max(up,0.)/52.));
#endif
  W*=(1.-.36*tight)*(1.+1.9*burst)*(.74+.52*n3(vec3(up*.011-t*2.6,t*.8,q.x>0.?3.:8.)));
  float x=(q.x-sin(up*.0085-t*3.6)*26.*u*(1.-tight*.7))/W;
  if(abs(x)<1.5&&u<1.25){
   float th=asin(clamp(x,-1.,1.));
   for(int k=0;k<2;k++){
    float near=float(k),ang=(near>.5?th:3.14159-th)+up*TWISTK-t*SPIN;
    vec3 p=vec3(cos(ang)*1.7,up*GRAINY-t*RISEV,sin(ang)*1.7);p+=.55*(vec3(n3(p*1.7),n3(p*1.7+9.),n3(p*1.7+21.))-.5);
    float n=fbm(p+vec3(near*5.)),fine=n3(p*4.3),edge=1.-smoothstep(.62,1.12,abs(x)+(n-.5)*1.25),cut=.34-DENS+.13*sat(u)+.22*burst;
    float d=smoothstep(cut,cut+.24,n+.10*fine)*edge*smoothstep(-58.,-8.,up+46.*sqrt(max(0.,1.-x*x))*near)*stand*(1.-smoothstep(mix(.62,.18,u_own),mix(1.12,.92,u_own),u+(n-.5)*.9));
    d*=near>.5?mix(1.,.40,me):hidden*.5;
    lay(d,sat((n-cut-DENS*.6)*2.1+.16+.2*(1.-u)+.22*tight-.18*burst),mix(n,fine,.35));
   }
  }
#ifdef DEBRIS
  // things carried round in it: leaves, stones, splinters of ice, petals
  for(int k=0;k<34;k++){float j=float(k),sp=SPIN*(.55+.5*hash(j+2.)),an=j*2.4-a*sp*-1.,hh=fract(hash(j+5.)+a*(.22+.35*hash(j+7.)));float y=hh*520.*(1.-exp(-a*6.)),R=(85.+150.*hash(j+9.))*(.55+.8*hh)*(1.-.3*tight)*(1.+2.2*burst);
   vec2 c=vec2(cos(an)*R,-y+sin(an)*R*.30),z=rot(an*1.7+j)*(q-c)/(DEBRIS*(.5+hash(j+13.)));z.y*=1.+1.2*abs(sin(a*7.+j));float o=(1.-smoothstep(.75,1.,abs(z.x)*.8+abs(z.y)*1.2+.25*abs(z.x*z.y)))*stand*(sin(an)<0.?hidden:1.);
   if(o>.003){float l=.62+.6*step(0.,z.x+z.y*.4);bg=mix(bg,mix(u_rock.rgb,DEBC,hash(j+17.))*l,o);sum*=1.-o;}}
#endif
 }
#endif
#ifdef BEAM
 if(u_whirl>.5&&stand>.001){
  float W=(118.+16.*sin(a*9.))*(1.-.5*tight)*(1.+2.2*burst)*(1.-exp(-a*12.)),x=q.x/W,n=n3(vec3(q.x*.035+3.,up*.0035-t*1.3,t*.4)),rays=n3(vec3(q.x*.085,up*.0011,t*.9));
  float foot=smoothstep(34.,-26.,q.y-26.*(1.-x*x)),edge=smoothstep(1.25,.35,abs(x)+(n-.5)*.5);
  sum+=(lit(.40+.35*rays,n)*edge*(.30+.95*rays)+lit(.9,n)*exp(-pow(x/.42,2.))*.42)*foot*stand*(1.-.6*burst)*mix(1.,.42,me)*exp(-max(up,0.)*.0007);
  for(int k=0;k<26;k++){float j=float(k),hh=fract(hash(j+5.)-a*(.18+.3*hash(j+7.)));vec2 c=vec2((hash(j+9.)-.5)*2.1*W+sin(a*3.+j)*9.,-hh*560.),z=(q-c)/(5.+7.*hash(j+11.));   // feathers of light sinking in it
   sum+=lit(.9,.5)*(bell(rot(j+a*2.)*z*vec2(.45,1.3))+.12*bell(z*.3))*stand*sin(hh*3.14)*1.1;}
 }
#endif
#ifdef STORM
 float sky=max(stand,step(u_fall,0.)*0.+u_fall)*max(u_whirl,0.);
 if(sky>.001){
  vec2 z=(q-vec2(0.,-560.))/vec2(330.,86.);float n=fbm(vec3(q*.011+vec2(t*.5,0.),t*.4)),cl=smoothstep(1.15,.35,length(z)+(n-.5)*1.3)*sky,beat=step(.55,n3(vec3(floor(t*17.)*1.7,3.,1.)));
  bg=mix(bg,vec3(.07,.08,.16)*(.6+1.6*n),cl*.88);sum+=pal(.45+.4*n)*cl*smoothstep(.48,.75,n)*(.25+1.1*beat);
  if(u_fall<=0.&&u_own<.5)for(int k=0;k<9;k++){float j=float(k);if(u_crack<.5&&j>4.5)break;float s0=.10+j*.155,l=a-s0;if(k==0)l=a;if(l<0.||l>.22||a>u_end+.3)continue;
   float an=j*2.39996,R=k==0?0.:(110.+230.*hash(j+4.))*(u_crack>.5?1.:.8);vec2 at=vec2(cos(an),sin(an)*TILT)*R;float hid=at.y<-6.?hidden:1.,d=bolt(q-at,0.,560.,j+floor(l*26.)*.13,k==0?9.:5.),fade=(1.-l/.22)*smoothstep(555.,470.,up+at.y);
   sum+=(u_hot.rgb*exp(-d*d*.5)*1.6+u_mid.rgb*exp(-d*.20)*.55)*fade*hid*mix(1.,.6,me);vec2 gz=(q-at)/vec2(74.,30.);sum+=u_hot.rgb*bell(gz)*fade*.9*hid;}
 }
#endif

 // ---- what rises out of the ground
#if defined(PRISM)||defined(SPIRE)||defined(THORN)
 if(u_own<.5&&live>.5&&abs(q.x)<520.)for(int k=0;k<22;k++){
  float j=float(k);if(u_whirl<.5&&j>10.5)break;if(u_crack<.5&&j>15.5)break;
  float an=j*2.39996+.5,R=(135.+230.*pow(hash(j+12.),.8))*(u_whirl<.5?.80:1.);vec2 at=vec2(cos(an),sin(an)*TILT)*R;
  float l=a-R*.00105-.05*hash(j+3.)-(u_crack>.5?.10*hash(j+8.)*j*.16:0.);if(l<0.)continue;
  float leave=smoothstep(u_end+.15+.4*hash(j+6.),u_end+.75+.4*hash(j+6.),a);if(leave>=1.)continue;
  float grow=1.-exp(-l*15.)*cos(l*21.),L=(120.+130.*hash(j+22.))*(at.y<-10.?1.35:.72)*(u_crack>.5?1.35:1.)*(u_whirl<.5?.78:1.)*grow;
#ifdef PRISM
  float W=L*.13+4.;
#elif defined(SPIRE)
  float W=L*.24+6.;L*=.86;
#else
  float W=L*.115+4.;L*=1.15;
#endif
  vec2 d=rot(-(cos(an)*.42+(hash(j+31.)-.5)*.35))*(q-at);vec4 c=blade(vec2(d.x,-d.y),L,W,j*1.7);float o=c.w*(at.y<-6.?hidden:1.);if(o<.004)continue;
  o*=smoothstep(-.06,.06,n3(vec3(q*.065,j))*.8+.12-leave);
#ifdef PRISM
  vec3 thr=texture2D(u_bg,clamp(v_uv+vec2(.008,-.005)*(c.x-.5),0.,1.)).rgb;vec3 col=mix(thr*vec3(.45,.72,.95),mix(pal(.12),vec3(.86,1.,1.1),sat(c.x*.92)),.76)+pal(.75)*(pow(1.-abs(2.*c.y-1.),7.)*.34+.16*smoothstep(.45,1.,c.z));
#elif defined(SPIRE)
  vec3 col=u_rock.rgb*c.x*(1.05+.5*c.z);
#else
  vec3 col=mix(vec3(.20,.17,.07),vec3(.30,.44,.10),sat(c.z*1.2))*c.x*1.35;
#endif
  col*=mix(.45,1.,smoothstep(-.02,.22,c.z));bg=mix(bg,col,o);sum*=1.-o*.9;sum+=u_mid.rgb*o*exp(-l*9.)*.22*(1.-c.z);   // darker at the root, where it breaks the ground
 }
#endif
#if defined(PLUME)||defined(TWIST)||defined(BEAMS)
 if(u_crack>.5&&live>.5&&a>.2&&a<u_end+.9)for(int k=0;k<8;k++){
  float j=float(k),l=a-.28-.135*j,life=.62+.2*hash(j+3.);if(l<=0.||l>=life)continue;
  float an=j*2.39996+.7,R=165.+175.*hash(j+12.);vec2 at=vec2(cos(an),sin(an)*TILT)*R;
#ifdef TWIST
  at.x+=sin(l*5.+j)*46.;
#endif
  vec2 d=q-at;float y=-d.y,fade=1.-smoothstep(.45,1.,l/life),hid=at.y<-6.?hidden:1.;
#ifdef BEAMS
  float w=(24.+14.*hash(j+31.))*(1.-exp(-l*16.));if(abs(d.x)<w*7.)sum+=(lit(.55,.5)*exp(-pow(d.x/w,2.))*.8+lit(.95,.5)*exp(-pow(d.x/(w*.35),2.))*.7)*smoothstep(16.,-8.,d.y)*fade*hid*exp(-max(y,0.)*.0009)+lit(.7,.5)*bell(d/vec2(w*2.6,w*1.1))*fade*hid;
#else
  float H=(190.+170.*hash(j+22.))*(1.-exp(-l*11.)),u=y/H,wd=(40.+22.*hash(j+31.))*(1.+.45*exp(-max(y,0.)/40.)-.12*u)*(1.+.7*l);
#ifdef TWIST
  wd=(12.+62.*max(u,0.))*(1.+.4*l);
#endif
  if(abs(d.x)>wd*2.2||y<-60.||u>1.3)continue;
#ifdef TWIST
  float x=d.x/wd,n=fbm(vec3(x*1.1+y*.012-l*11.,y*.030-x*.8-l*3.,j)),m=n+.28-.55*x*x-.45*max(u,0.)*u-.55*(1.-fade);
#else
  float x=(d.x-(n3(vec3(y*.013-l*3.,j,2.))-.5)*34.*u)/wd,n=fbm(vec3(d.x*.032+j*7.,y*.0125-l*6.5,j)),m=n+.34-.50*x*x-.50*max(u,0.)*u-.55*(1.-fade)+.22*(n3(vec3(d.x*.075+j*3.,y*.03-l*9.,l*3.))-.5);
#endif
  float sh=smoothstep(.18,.50,m)*smoothstep(-26.,14.,y+34.*sqrt(max(0.,1.-x*x*.8))-16.+30.*(n-.5))*hid;lay(sh,sat(m*1.05-.08),n);
#endif
 }
#endif

 // ---- the blow and the finishing burst
 vec2 c0=(q+vec2(0.,125.))/vec2(1.,1.);float bn=fbm(vec3(normalize(c0+.01)*2.4,length(c0)*.009-a*2.5));
 if(live>.5){float fl=smoothstep(1.,.08,length(c0)/(70.+330.*(1.-exp(-a*8.)))+(bn-.5)*1.4)*exp(-a*7.);sum+=lit(sat(fl*1.2),bn)*fl*1.0*mix(1.,.55,me);}
 if(u_whirl>.5&&live>.5&&b>-.10&&b<.6){float k=b<0.?smoothstep(-.10,0.,b)*.5:exp(-b*8.);sum+=lit(.9,bn)*k*smoothstep(1.,.1,length(c0)/(120.+520.*max(b,0.))+(bn-.5)*1.1)*mix(1.,.55,me)*1.05;}
 vec3 color=bg+sum;
 float sm=live*u_whirl*smoothstep(u_end+.10,u_end+.45,a)*(1.-smoothstep(u_end+.7,u_end+1.7,a));
 if(sm>.001){float n=fbm(vec3(q.x*.010,q.y*.012+t*.6,t*.25));vec2 h=(q+vec2(0.,70.+60.*b))/vec2(250.,130.+50.*b);
  color=mix(color,mix(vec3(dot(COVER.rgb,vec3(.33))),COVER.rgb,.6)*.8+u_mid.rgb*.10,smoothstep(.46,.78,n)*(1.-smoothstep(.45,1.1,length(h)))*sm*.42);}
 gl_FragColor=vec4(finish(color,bg0),1.);
}
`;
  const F = x => (Number.isInteger(x) ? x + '.' : String(x)), V = a => 'vec3(' + a.map(F).join(',') + ')';
  /* how each swirl moves: spin · twist per unit of height · grain along the height · rising speed */
  const MOVE = { ice: [8.5, .010, .016, 1.2], water: [6, .0085, .0085, 2.2], wind: [9.5, .0125, .0075, 1.4], earth: [5, .006, .0125, 1.0], arcane: [4.2, .0095, .0072, 1.2], dark: [4.6, .005, .0095, 2.5], nature: [6.5, .009, .011, 1.6], chaos: [7.5, .0045, .015, 3.2], lightning: [5, .006, .01, 2], holy: [4, .006, .01, 1.6] };
  const DEBRIS = { wind: [15, [.55, .62, .22]], ice: [12, [.85, .97, 1.1]], earth: [19, [.52, .42, .30]], nature: [16, [.95, .55, .70]] };
  const DENS = { ice: .10, water: .13, earth: .13, wind: .05, dark: .10, nature: .09, arcane: .08, chaos: .06 };   /* how solid the swirl is */
  function source(k) {
    const d = EL[k], [spin, twist, grain, rise] = MOVE[k];
    return ['#define ' + d.mass, '#define ' + d.rise, d.sky !== 'NONE' ? '#define ' + d.sky : '', k === 'chaos' ? '#define CHAOS' : '', k === 'water' ? '#define FOAM' : '', k === 'wind' ? '#define FUNNEL' : '',
      DEBRIS[k] ? '#define DEBRIS ' + F(DEBRIS[k][0]) + '\n#define DEBC ' + V(DEBRIS[k][1]) : '', '#define COVER vec4(' + d.cover.map(F).join(',') + ')', '#define GLOW ' + F(d.glow), '#define TALL ' + F(d.tall), '#define VEINS ' + F(d.veins),
      '#define COMETW ' + (d.sky === 'LANCE' ? '40.' : '70.'), '#define TAILK ' + (d.sky === 'COMET' ? '1.' : '.7'), '#define DENS ' + F(DENS[k] || 0), '#define SPIN ' + F(spin), '#define TWISTK ' + F(twist), '#define GRAINY ' + F(grain), '#define RISEV ' + F(rise)].filter(Boolean).join('\n') + '\n' + BODY;
  }
  const P = {}, PAL = Object.fromEntries(Object.entries(EL).map(([k, d]) => [k, { u_deep: [...d.pal[0], 1], u_mid: [...d.pal[1], 1], u_hot: [...d.pal[2], 1], u_rock: [...d.pal[3], 1] }]));
  const program = k => P[k] || (EL[k] && root.EvolveGL?.HEAD && root.VfxGL ? P[k] = root.VfxGL.make({ frag: root.EvolveGL.HEAD + source(k) }) : null);
  function dim(g, k) { if (k <= .005) return; if (root.FieldImpact) root.FieldImpact.dim = k; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = k; g.fillStyle = '#080610'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore() }
  /* sparks of the element thrown up by the finishing burst, sinking slowly over the whole area */
  function motes(g, kind, b, T, s, n) {
    if (b <= 0) return; const c = EL[kind].pal, css = v => 'rgb(' + v.map(x => Math.round(255 * Math.min(1, x / 1.7))).join(',') + ')', A = css(c[1]), B = css(c[2]);
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(T.x, T.y); g.scale(s, s); g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const age = b - hash(i + 3) * .16, life = .7 + hash(i + 9) * 1.1; if (age <= 0 || age >= life) continue;
      const vx = (hash(i + 21) - .5) * 1100, vy = -(220 + hash(i + 31) * 700), y0 = -60 - hash(i + 41) * 260, at = d => { const k = (1 - Math.exp(-(age - d) * 2.8)) / 2.8; return [vx * k + Math.sin(i + (age - d) * 5) * 9, y0 + vy * k + 150 * (age - d) ** 2] };
      const [x, y] = at(0), [x1, y1] = at(.03); if (y > (hash(i + 51) - .5) * 200 + 40) continue;
      g.globalAlpha = clamp((1 - age / life) ** 1.2 * (.6 + .4 * Math.sin(age * 23 + i))); g.strokeStyle = i % 3 ? A : B; g.lineWidth = 1.6 + hash(i + 61) * 2.4; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x, y); g.stroke();
    }
    g.restore();
  }
  function great(kind, g, e, r, L, p, a, cw) {
    const pr = program(kind), B = L.great, cast = L.cast / 1000, hit = L.hit / 1000;
    if (!pr?.ready()) return;
    const s = cw / 217 * B.size, low = root.BattlePolish?.quality === 'low', gather = r < cast, t = r - hit, sky = !!B.crack || !!e.drop;
    dim(g, B.dim * ease(.04, cast * .7, r) * (1 - ease(hit + B.end, hit + B.end + .5, r)));
    if (!gather && t < 0 && !sky) return;
    const F = gather ? e.feet || a : p, w = gather ? 520 : 640;
    pr.draw(g, { t, s, caster: F, target: F, feet: F, pad: { l: w, r: w, t: gather ? 300 : 760, b: gather ? 260 : 330 }, mask: e.maskCv, res: low ? .7 : 1.2, vec4: PAL[kind],
      u: { u_own: e.own ? 1 : 0, u_g: gather ? Math.max(.001, r / cast) : 0, u_fall: !gather && t < 0 ? Math.max(.001, (r - cast) / (hit - cast)) : 0, u_side: p.x < a.x ? -1 : 1, u_end: B.end, u_open: B.open, u_whirl: B.whirl || 0, u_crack: B.crack || 0, u_h: 250, u_h1: 250, u_seed: .37 } });
    if (B.whirl) motes(g, kind, t - B.end, p, s, (low ? 45 : 110) * (B.crack ? 1.6 : 1));
  }
  /* base = the element's own spell ({draw, TIMING}); its clock is stretched to the level's, its size comes through e.size */
  function play(kind, base, g, e, t01, p, a, cw) {
    const L = LEVELS[e.level] || LEVELS[2], T = base.TIMING, r = clamp(t01) * L.life; a = a || p;
    if (L.great) great(kind, g, e, r / 1000, L, p, a, cw);
    if (L.great && (L.great.crack || e.drop) && r >= L.cast && r < L.hit) return true;   /* level 5, or a card whose rocks fall (e.drop): nothing leaves the hand, it comes from the sky */
    const ms = r < L.cast ? r / L.cast * T.cast : r < L.hit ? T.cast + (r - L.cast) / (L.hit - L.cast) * (T.hit - T.cast) : T.hit + (r - L.hit) * L.rate;
    if (ms >= T.life) return true;
    const own = Object.create(e, { size: { value: L.size } }); if (e.level === 1) Object.defineProperty(own, 'feet', { value: { x: -1e5, y: -1e5 } });   /* level 1: no seal */
    if (L.great && (L.great.crack || e.drop) && r >= L.hit) for (const k of ['feet', 'palm']) Object.defineProperty(own, k, { value: k === 'feet' ? p : { x: p.x, y: p.y - cw * .65 } });   /* it came from the sky: no crack or vine runs from the caster */
    return base.draw(g, own, ms / T.life, p, a, cw);
  }
  const timing = n => { const L = LEVELS[n] || LEVELS[2]; return { cast: L.cast, hit: L.hit, life: L.life, shake: L.shake, end: L.great?.whirl ? L.hit + L.great.end * 1000 : 0 } };
  root.GreatGL = { play, timing, LEVELS, EL, ready: k => !!program(k)?.ready() };
})(globalThis);
