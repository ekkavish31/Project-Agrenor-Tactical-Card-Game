/* v98.1562 · THE SIGNATURE MOVES of the two leads and the leap, each with a picture of its own (before, they borrowed the knife, the sword, the dark spell, the lightning and the spear, pressed into .65 s).
   Brother: gold steel. sigLightM = two crossing cuts, then the cuts burn open · sigHeavyM = one great cleave that splits the ground behind the target.
   Sister: blue and violet starlight. sigLightF = an arrow of light, straight and fast, that winds round its target · sigHeavyF = a star that falls, a wave over the ground, and stakes of light that pin everyone in it.
   diveTrail = the air torn open behind a leap, and the dust where it lands.
   SigGL.draw(kind, g, e, t01, p, a, cw) · SigGL.timing(kind, level) → {cast, hit, life} in ms · level 1 = a second target caught by the same blow: only what reaches him. */
(function (root) {
  'use strict';
  const TIME = {
    sigLightM: { cast: 0, hit: 90, life: 1250 }, sigHeavyM: { cast: 0, hit: 130, life: 2300 },
    sigLightF: { cast: 420, hit: 660, life: 2300 }, sigHeavyF: { cast: 540, hit: 880, life: 3100 },
    diveTrail: { cast: 0, hit: 380, life: 1050 }
  };
  const SMALL = { cast: 0, hit: 0, life: 900 };
  /* deep · mid · hot · matter (dust, stone) */
  const GOLD = [[.62, .22, .02], [1.75, 1.0, .30], [2.7, 2.35, 1.6], [.50, .42, .31]], STAR = [[.12, .10, .72], [.55, .62, 1.95], [2.0, 2.2, 2.9], [.40, .38, .62]], AIR = [[.30, .28, .24], [1.05, .98, .80], [2.2, 2.15, 1.95], [.56, .49, .37]];
  const LOOK = {
    sigLightM: { pal: GOLD, pad: [330, 340, 190], id: 'CROSS' }, sigHeavyM: { pal: GOLD, pad: [640, 560, 340], id: 'CLEAVE' },
    sigLightF: { pal: STAR, pad: [300, 420, 200], id: 'ARROW' }, sigHeavyF: { pal: STAR, pad: [560, 760, 330], id: 'STAKES' }, diveTrail: { pal: AIR, pad: [280, 380, 170], id: 'LEAP' }
  };
  const HELP = `
uniform vec2 u_caster;uniform vec2 u_target;uniform float u_cast;uniform float u_hit;uniform float u_side;uniform float u_small;uniform float u_chest;
const float TILT=.40;
#ifdef CLEAVE
#define TEAR 7.
#else
#define TEAR 5.2
#endif
float ring(float r,float R,float w){float d=(r-R)/w;return exp(-d*d);}
vec3 bg,sum;
void dust(float o,float n,float warm){bg=mix(bg,u_rock.rgb*(.55+.9*n)+u_mid.rgb*warm,sat(o));sum*=1.-sat(o)*.55;}
// the path of an edge that turns round the pivot c: rgb = light, a = how much it covers · rev 0..1 = how far it has come, age = seconds since it passed
vec4 sweep(vec2 p,vec2 c,float R,float a0,float sw,float rev,float W,float age,float sd){
 vec2 d=p-c;float r=length(d);if(r>R+4.||r<R-W*1.05||rev<=0.)return vec4(0.);
 float am=a0+sw*.5,a=atan(d.y,d.x)-am;a=mod(a+3.14159,6.28318)-3.14159;
 float u=a/sw+.5;if(u<0.||u>rev)return vec4(0.);
 float w=W*pow(sin(3.14159*clamp(pow(u,1.25)*.94+.03,0.,1.)),.8)+.5,v=(R-r)/w;if(v>1.)return vec4(0.);
 float st=fbm(vec3(v*5.5+sd,u*4.2-age*2.,sd*3.1)),tail=exp(-(rev-u)*1.9);
 float rim=smoothstep(-4./w,0.,v)*exp(-max(v,0.)*w/4.2);
 float band=step(0.,v)*pow(1.-v,1.5)*(.06+1.35*smoothstep(.36,.66,st+(1.-v)*.10));
 float torn=smoothstep(age*TEAR-.45,age*TEAR-.08,st*.9+u*.55),k=tail*torn*smoothstep(0.,.10,u);
 return vec4((u_hot.rgb*1.9*rim+pal(sat(.32+.62*(1.-v)*st*1.7))*band*1.25)*k,band*k);
}
void blade2(vec4 s){bg*=1.-.35*sat(s.a);sum+=s.rgb;}
vec3 spark(vec2 px,vec2 c0,vec2 vel,float a,float life,float drop,float fat){
 vec2 c=c0+vel*(1.-exp(-a*5.))/5.+vec2(0.,drop*a*a),tl=-vel*.024*exp(-a*5.)-vec2(0.,.01);
 float u=sat(dot(px-c,tl)/max(.5,dot(tl,tl))),sd=length(px-c-tl*u);
 return mix(u_mid.rgb,u_hot.rgb,exp(-a*8.))*exp(-sd*sd/fat)*(1.-a/life);
}
// a star: a round heart and long soft rays that shiver
vec3 star(vec2 z,float t,float h){float r=length(z),an=atan(z.y,z.x),n=n3(vec3(cos(an)*2.6+4.,sin(an)*2.6+4.,t*3.));
 return u_hot.rgb*exp(-r*r*5.)*1.2+pal(.62)*exp(-r*r*.9)*.55*h+u_hot.rgb*exp(-r*(1.5+4.5*(1.-n)*(1.-n)))*(.12+.5*n*n)*h;}
// a stake of light: root (its point) at 0, up = +y
vec4 stake(vec2 p,float L,float W,float sd){
 float x=p.y/L;if(x<0.||x>1.)return vec4(0.);
 float w=W*(x<.80?smoothstep(-.05,.80,x):1.-smoothstep(.80,1.0,x))+.6,u=p.x/w;if(abs(u)>1.15)return vec4(0.);
 float n=fbm(vec3(p*.045,sd*7.)),split=-.15+.3*hash(sd),l=(u<split?.95:.42)+.35*(n-.5);
 return vec4(l,n,exp(-pow((u-split)/.13,2.))+.6*exp(-pow((abs(u)-.92)/.12,2.)),1.-smoothstep(1.-1.8/max(w,1.8),1.02,abs(u)));
}
// a torn flash that opens fast and goes out
void burst(vec2 z,float age,float R0,float R1,float amp){if(age<0.)return;float n=fbm(vec3(normalize(z+.01)*2.6,length(z)*.013-age*4.)),fl=smoothstep(1.,.1,length(z)/(R0+R1*(1.-exp(-age*9.)))+(n-.5)*1.45)*exp(-age*8.)*amp;sum+=pal(sat(.2+fl))*fl*1.35;}
void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size,q=px-u_target,c0=q+vec2(0.,u_chest);   // q = from the target's feet · c0 = from his chest
 float a=u_t-u_hit,t=u_t+10.,me=body(px),hidden=1.-me,A=max(a,0.),live=step(0.,a);
 vec3 bg0=texture2D(u_bg,v_uv).rgb;bg=bg0;sum=vec3(0.);
 vec2 e0=q/vec2(1.,TILT);float r0=length(e0);
 vec2 way=u_target-u_caster,gd=normalize(vec2(way.x,way.y/TILT)+vec2(.001,0.));   // the way of the blow, over the ground
 bg*=1.+u_mid.rgb*.34*live*exp(-A*4.)*exp(-dot(c0,c0)/46000.);

`;
  const SHAPES = `
#ifdef CROSS
 // dust off the quick side step
 {float al=dot(e0,gd),ac=dot(e0,vec2(-gd.y,gd.x)),h=0.;float n=fbm(vec3(px.x*.022-u_side*A*2.,px.y*.034,u_t*1.3));
  for(int k=0;k<5;k++){float y=float(k)*.2;vec2 p2=(q+vec2(0.,y*46.))/vec2(1.,TILT);float l2=dot(p2,gd),c2=dot(p2,vec2(-gd.y,gd.x))+70.*u_side;h=max(h,(1.-y)*exp(-c2*c2/2600.)*smoothstep(-250.,-120.,l2)*(1.-smoothstep(60.,170.,l2)));}
  dust(smoothstep(.02,.5,h*1.25-(1.-n)*.95)*smoothstep(0.,.06,u_t)*exp(-u_t*2.6)*(q.y<-6.?hidden:1.)*.8*(1.-u_small),n,.05);}
 float s=u_side;
 for(int k=0;k<2;k++){
  float f=float(k),st=f<.5?-.075:.115,l=a-st;if(l<0.||l>.62||(u_small>.5&&f<.5))continue;
  float am=f<.5?.42:-.48;if(s<0.)am=3.14159-am;float sw=s*(f<.5?2.35:-2.35),R=f<.5?205.:222.;
  vec2 c=vec2(0.,-u_chest)-vec2(cos(am),sin(am))*(R-62.);
  blade2(sweep(q,c,R,am-sw*.5,sw,sat(1.-pow(1.-sat(l/.13),2.2)),f<.5?62.:78.,max(0.,l-.10),1.3+f*4.));
 }
 // the two cuts stay in him, glowing, then burst open
 {float b=a-.42,on=smoothstep(.02,.07,a),wob=(fbm(vec3(c0*.03,2.))-.5)*16.;
  for(int k=0;k<2;k++){float f=float(k);if(u_small>.5&&f<.5)continue;float ls=smoothstep(f*.18,f*.18+.05,a),an=(f<.5?.92:-.86)*s;vec2 z=rot(an)*(c0+vec2(0.,-6.));z.y+=wob+z.x*z.x*.0011*(f<.5?1.:-1.);
   float w=(3.4+9.*smoothstep(-.18,0.,b))*(1.-pow(sat(abs(z.x)/104.),1.6))+.01,g=exp(-z.y*z.y/(w*w));
   sum+=(u_hot.rgb*g*.85+u_mid.rgb*exp(-abs(z.y)/(w*3.6))*.42*(1.-smoothstep(60.,120.,abs(z.x))))*ls*on*(b<0.?1.:exp(-b*13.))*(.16+.84*me);}
  if(b>0.){float n=fbm(vec3(normalize(c0+.01)*2.6,length(c0)*.013-b*4.)),R=60.+215.*(1.-exp(-b*9.)),fl=smoothstep(1.,.1,length(c0*vec2(1.,.92))/R+(n-.5)*1.5)*exp(-b*8.);sum+=pal(sat(.25+fl))*fl*1.35*mix(1.,.6,me);}
 }
 sum+=u_hot.rgb*exp(-dot(c0,c0)/3600.)*live*exp(-A*15.)*1.4;
 for(int k=0;k<26;k++){float j=float(k),f=step(12.5,j),l=a-(f<.5?.0:.42)-.02*hash(j);float life=.26+.36*hash(j+3.);if(l<0.||l>life)continue;
  float an=f<.5?(hash(j+7.)-.5)*1.5+(s>0.?.25:2.9):hash(j+7.)*6.283;sum+=spark(c0,vec2(0.),vec2(cos(an),sin(an))*(420.+900.*hash(j+11.)),l,life,420.,5.+7.*hash(j+15.))*1.25;}
#endif

#ifdef CLEAVE
 float reach=620.*(1.-exp(-A*7.5)),al=dot(e0,gd),ac=dot(e0,vec2(-gd.y,gd.x)),heal=1.-smoothstep(1.25,1.95,a+.25*n3(vec3(e0*.02,3.)));
 float jag=(n3(vec3(al*.022,3.,1.))-.5)*58.+(n3(vec3(al*.075,9.,1.))-.5)*20.;
 if(live>.5&&u_small<.5){
  // the ground splits along the blow, with smaller cracks beside it
  float open=smoothstep(-105.,-60.,al)*(1.-smoothstep(reach-70.,reach,al))*heal*(q.y<-6.?hidden:1.),wd=(25.+14.*n3(vec3(al*.03,5.,2.)))*(1.-.75*sat(al/640.))*(1.-exp(-A*20.)),d=abs(ac+jag);
  vec2 w=e0*.0125+.7*vec2(n3(vec3(e0*.013,1.)),n3(vec3(e0*.013,5.)));float vein=abs(n3(vec3(w*1.9,11.))-.5),near=exp(-d/170.)*open;
  float side=(1.-smoothstep(0.,.045*near,vein))*step(.12,near);
  bg*=1.-.88*open*(1.-smoothstep(wd*.7,wd*1.25,d))-.45*side;
  bg+=u_rock.rgb*.35*open*exp(-pow((d-wd*1.5)/7.,2.))*(ac+jag<0.?1.:.2);   // the lifted edge
  float ht=exp(-A*.75);sum+=(pal(sat(1.-al/1100.-A*.30))*(1.-smoothstep(0.,wd*.85,d))*open*1.5+pal(.55)*side*1.0+u_mid.rgb*exp(-d/60.)*open*.42)*ht;
 }
 // fire of the blow standing up out of the split, and the wave of dust that runs out from it
 if(live>.5&&q.y>-330.&&q.y<250.){
  float v=0.,v2=0.,j=n3(vec3(px*.9,t*9.))*.066,n=fbm(vec3(px.x*.026,px.y*.013+t*3.4,t*.8)),m=fbm(vec3(px.x*.018,px.y*.026+t*.8,t*.5)),sway=(n3(vec3(px.x*.014,px.y*.012+t*1.7,2.))-.5)*46.;
  for(int k=0;k<15;k++){float h=float(k)*.066+j;
   if(u_small<.5){vec2 p=(q+vec2(sway*h,h*230.))/vec2(1.,TILT);float l=dot(p,gd),c=dot(p,vec2(-gd.y,gd.x))+(n3(vec3(l*.022,3.,1.))-.5)*58.;float hh=h/(.35+.65*exp(-abs(l-reach*.8)/170.));
    v=max(v,exp(-c*c/1700.)*smoothstep(-90.,-30.,l)*(1.-smoothstep(reach-150.,reach+10.,l))*(1.-hh*.95)*((q.y+h*230.)<-5.?hidden:1.));}
   vec2 p3=(q+vec2(0.,h*74.))/vec2(1.,TILT);float R=(u_small>.5?170.:430.)*(1.-exp(-A*4.2));v2=max(v2,ring(length(p3),R,40.+95.*A)*(1.-h*.95)*((q.y+h*74.)<-5.?hidden:1.));}
  float o=smoothstep(.0,.38,v2*1.5*exp(-A*1.15)-(1.-m)*.78);dust(o*.92,m,.30*exp(-A*3.));
  float f=smoothstep(-.02,.45,v*1.45*exp(-A*1.25)-(1.-n)*.90);sum+=pal(sat(f*1.15))*f*1.25*mix(1.,.6,me);
 }
 // the cleave itself: from high behind him, over the target, into the ground
 {float l=a+.115,am=.60;if(u_side<0.)am=3.14159-am;float sw=u_side*3.05,R=350.*(u_small>.5?.45:1.);vec2 c=vec2(0.,-100.)-vec2(cos(am),sin(am))*(R-95.);
  if(l>0.&&l<.95)blade2(sweep(q,c,R,am-sw*.60,sw,sat(1.-pow(1.-sat(l/.19),2.)),u_small>.5?60.:165.,max(0.,l-.13),2.7));}
 {float n=fbm(vec3(normalize(c0+.01)*2.4,length(c0)*.008-A*3.)),fl=smoothstep(1.,.1,length(c0+vec2(0.,-40.))/(80.+(u_small>.5?90.:290.)*(1.-exp(-A*9.)))+(n-.5)*1.4)*exp(-A*7.5)*live;sum+=pal(sat(.2+fl*1.1))*fl*1.35*mix(1.,.6,me);}
 // broken ground thrown up
 if(live>.5)for(int k=0;k<24;k++){float j=float(k),life=.62+.5*hash(j+41.);if(u_small>.5&&j>6.5)break;if(a>life)continue;
  float f=hash(j+3.);vec2 at=vec2(gd.x,gd.y*TILT)*f*300.*(1.-u_small),v=vec2((hash(j+21.)-.5)*560.+gd.x*240.,-(330.+560.*hash(j+31.)));float l=a-f*.10;if(l<0.)continue;
  vec2 c=at+v*l+vec2(0.,1150.*l*l);if(c.y>at.y+20.)continue;float sz=7.+17.*hash(j+51.)*hash(j+52.);vec2 d=rot(l*(12.*hash(j+61.)-6.)+j)*(q-c)/sz;float cut=max(max(abs(d.x)*.95,abs(d.y)*1.25),abs(d.x*.7+d.y*.75)*1.15),o=1.-smoothstep(.85,1.08,cut);
  bg=mix(bg,u_rock.rgb*(.55+.75*step(0.,d.x*.6-d.y))+u_mid.rgb*.5*smoothstep(.4,1.,cut)*exp(-l*5.),o);sum*=1.-o;}
 for(int k=0;k<22;k++){float j=float(k),life=.35+.55*hash(j+3.),l=a-.03*hash(j);if(l<0.||l>life)continue;float an=-1.5708+(hash(j+7.)-.5)*2.7+u_side*.35;sum+=spark(q,vec2(0.,-60.),vec2(cos(an),sin(an))*(600.+1200.*hash(j+11.)),l,life,560.,6.+9.*hash(j+15.))*1.3;}
#endif

#ifdef ARROW
 vec2 hand=u_caster,chest=u_target+vec2(0.,-u_chest),d0=chest-hand;float D=length(d0);vec2 dir=d0/max(D,1.),nor=vec2(-dir.y,dir.x);if(nor.y>0.)nor=-nor;const float bend=0.;   // the way is straight (user, 23 Dec 2026)
 if(u_t<u_cast&&u_small<.5){   // starlight drawn into the hand, and the arrow forming there
  float g=u_t/u_cast;vec2 z=px-hand;float r=length(z),an=atan(z.y,z.x),n=fbm(vec3(cos(an+r*.02-t*3.)*2.2,sin(an+r*.02-t*3.)*2.2,r*.018+t*3.)),R=mix(150.,34.,g);
  sum+=pal(sat(.3+.5*n))*smoothstep(.50,.72,n)*smoothstep(R,R*.35,r)*smoothstep(6.,24.,r)*.95*g*(1.-.5*me);
  sum+=star(z/mix(16.,44.,g),t,g)*mix(.5,1.,g)*1.2;
  float x=dot(z,dir),y=dot(z,nor),L=160.*g;sum+=(u_hot.rgb*exp(-y*y/(9.*g+.5))+u_mid.rgb*exp(-abs(y)/7.)*.5)*smoothstep(-L*.55,-L*.1,x)*(1.-smoothstep(L*.5,L,x))*g*g;
 }
 float k0=sat((u_t-u_cast)/max(u_hit-u_cast,.01));
 if(u_t>=u_cast&&a<.42&&u_small<.5){   // the flight: straight at him; two strands run out behind it to a wedge
  float best=1e5,tt=0.,sg=1.;vec2 prev=hand;for(int i=1;i<=14;i++){float f=float(i)/14.;vec2 pt=hand+d0*f+nor*bend*sin(3.14159*f)*(1.-.35*f);vec2 v=pt-prev;float pr=sat(dot(px-prev,v)/max(dot(v,v),.01));vec2 o=px-prev-v*pr;float dd=length(o);if(dd<best){best=dd;tt=(float(i-1)+pr)/14.;sg=sign(v.x*o.y-v.y*o.x);}prev=pt;}
  float he=a<0.?pow(k0,1.35):1.,back=(he-tt)*D,y=best*sg,gone=exp(-A*9.);
  if(back>-20.){float n=fbm(vec3(tt*D*.010-t*12.,y*.13,t)),w=(5.+15.*sat(back/260.))*(1.-smoothstep(200.,620.,back)*.6),fade=exp(-max(back,0.)/310.)*smoothstep(-20.,4.,back)*gone;
   float s1=w*.62,s2=-s1;
   sum+=(pal(.85)*exp(-pow((y-s1)/4.6,2.))+pal(.55)*exp(-pow((y-s2)/5.6,2.)))*fade*(.45+.9*n)*1.15+pal(sat(.2+.5*n))*exp(-pow(y/(w*2.1),2.))*smoothstep(.34,.66,n)*fade*.75;}
  if(a<0.){vec2 h1=hand+d0*he+nor*bend*sin(3.14159*he)*(1.-.35*he),h2=hand+d0*(he-.03)+nor*bend*sin(3.14159*(he-.03))*(1.-.35*(he-.03)),dv=normalize(h1-h2+.001),z=px-h1;float x=dot(z,dv),y2=dot(z,vec2(-dv.y,dv.x)),bk=max(-x,0.);
   float head=exp(-pow(y2/(2.+.17*min(bk,60.)*(1.-smoothstep(40.,120.,bk))+1.6),2.))*(1.-smoothstep(-2.,6.,x))*(1.-smoothstep(50.,135.,bk));sum+=u_hot.rgb*head*1.5+u_mid.rgb*exp(-dot(z,z)/3200.)*.55+star(z/34.,t,1.)*.8;}
 }
 if(live>.5){
  vec2 z=c0;float r=length(z),n=fbm(vec3(normalize(z+.01)*2.6,r*.012-A*3.)),R=50.+(u_small>.5?90.:190.)*(1.-exp(-A*9.)),fl=smoothstep(1.,.1,r/R+(n-.5)*1.4)*exp(-A*7.);sum+=pal(sat(.2+fl))*fl*1.35*mix(1.,.55,me)+star(z/(38.+60.*A),t,1.)*exp(-A*8.);
  if(u_small<.5&&a<.30){float x=dot(z,dir),y=dot(z,nor),L=210.*(1.-exp(-A*16.));sum+=(u_hot.rgb*exp(-y*y/18.)+u_mid.rgb*exp(-abs(y)/9.)*.6)*smoothstep(-10.,30.,x)*(1.-smoothstep(L*.4,L,x))*exp(-A*11.)*1.3;}   // it goes through him
  // ribbons of light wind down round him and draw his strength out
  float fall=smoothstep(.02,.10,a)*(1.-smoothstep(.95,1.5,a));
  if(fall>.001&&abs(q.x)<190.&&q.y>-330.&&q.y<60.)for(int k=0;k<2;k++){float near=float(k),W=96.-20.*A+10.*sin(q.y*.02+t*2.),x=q.x/W;if(abs(x)>1.02)continue;float th=asin(clamp(x,-1.,1.));if(near<.5)th=3.14159-th;float y=-q.y-sqrt(max(0.,1.-x*x))*W*.30*(near>.5?-1.:1.);
   for(int j=0;j<1;j++){float f=float(j),yy=mod(y-(th/6.28318)*124.+A*150.,124.)-62.,hh=y/250.,n2=fbm(vec3(th*1.6+f*3.,y*.02,t*1.2+near)),w=6.+13.*n2;
    float o=exp(-pow((yy+(n2-.5)*16.)/w,2.))*smoothstep(-.04,.14,hh)*(1.-smoothstep(.86,1.08,hh))*smoothstep(.22,.55,n2);
    float vis=near>.5?1.:.6*hidden;bg=mix(bg,bg*vec3(.38,.38,.85),o*fall*vis*.8);sum+=(pal(.52)*o*.55+u_hot.rgb*pow(o,6.)*.45)*fall*vis;}
  }
  for(int k=0;k<22;k++){float j=float(k),l=mod(a-.05*j,1.1),up=l/1.1;if(a<.05*j||a>1.45)continue;float an=j*2.4+l*2.5;vec2 c=vec2(cos(an)*(70.+45.*hash(j)),-230.*(1.-up)+18.*sin(an)-10.),zz=(q-c)/(2.6+3.2*hash(j+5.));if(sin(an)<0.&&me>.5)continue;sum+=pal(.8)*(bell(zz)+.16*bell(zz*.3))*sin(up*3.14)*fall*1.3;}
 }
#endif

#ifdef STAKES
 vec2 hand=u_caster;float R0=u_small>.5?120.:330.,END=1.62;
 if(u_t<u_cast&&u_small<.5){   // a star is gathered in the hand
  float g=u_t/u_cast;vec2 z=px-hand;float r=length(z),an=atan(z.y,z.x),n=fbm(vec3(cos(an+r*.016-t*2.6)*2.4,sin(an+r*.016-t*2.6)*2.4,r*.014+t*3.)),R=mix(230.,60.,g);
  sum+=pal(sat(.25+.6*n))*smoothstep(.48,.72,n)*smoothstep(R,R*.3,r)*smoothstep(8.,34.,r)*1.1*smoothstep(0.,.3,g)*(1.-.5*me)+star(z/mix(18.,72.,g*g),t,g)*1.15;
 }
 float k0=sat((u_t-u_cast)/max(u_hit-u_cast,.01));
 if(u_t>=u_cast&&a<0.&&u_small<.5){   // thrown high, it falls on them
  vec2 T=u_target+vec2(0.,-30.),M=vec2(mix(hand.x,T.x,.72),min(hand.y,T.y)-560.);float best=1e5,tt=0.;vec2 prev=hand,H=hand;float he=k0*k0*(1.6-.6*k0)*.55+.45*k0;
  for(int i=1;i<=14;i++){float f=float(i)/14.*he,g=1.-f;vec2 pt=g*g*hand+2.*g*f*M+f*f*T,v=pt-prev;float pr=sat(dot(px-prev,v)/max(dot(v,v),.01)),dd=length(px-prev-v*pr);if(dd<best){best=dd;tt=(float(i-1)+pr)/14.;}prev=pt;H=pt;}
  float n=fbm(vec3(px*.020-vec2(0.,t*2.),t)),back=(1.-tt)*he*3.,w=(10.+34.*sat(back))*(1.-.4*back);
  sum+=pal(sat(1.-back*.8+.4*(n-.5)))*exp(-pow((best+(n-.5)*26.)/max(w,5.),2.))*exp(-back*1.9)*(.35+1.1*n)*1.2+star((px-H)/70.,t,1.)*1.35;
  sum+=u_mid.rgb*k0*k0*.45*exp(-r0*r0/(9000.+60000.*(1.-k0)));   // its light on the ground before it lands
 }
 if(live>.5){
  float on=1.-smoothstep(END,END+.55,a),n0=fbm(vec3(e0*.014,t*.5)),spread=R0*(1.-exp(-A*6.));
  // the held ground: starlight in the grass inside the ring, brighter at its broken rim
  float in0=(1.-smoothstep(spread*.8,spread*1.06,r0+70.*(n0-.5)))*on*(q.y<-6.?hidden:1.),flick=.8+.2*sin(t*7.+n0*20.);
  bg*=1.-.30*in0;sum+=pal(sat(.12+.5*smoothstep(.42,.72,n0)))*in0*(.10+.42*smoothstep(.45,.72,n0))*flick+pal(.55)*ring(r0+95.*(n0-.5),spread*.95,27.)*smoothstep(.36,.66,n0)*on*(q.y<-6.?hidden:1.)*flick*1.05;
  // the waves
  if(q.y>-330.&&q.y<270.){float v=0.,j=n3(vec3(px*.9,t*9.))*.12,n=fbm(vec3(px.x*.026,px.y*.017+t*2.,t*.7));
   for(int k=0;k<8;k++){float h=float(k)*.125+j;vec2 p=(q+vec2(0.,h*96.))/vec2(1.,TILT);float r=length(p),f=0.;for(int w=0;w<3;w++){float l=a-float(w)*.20;if(l<0.||(u_small>.5&&w>0))continue;f=max(f,ring(r,(R0*1.42-float(w)*70.)*(1.-exp(-l*4.)),26.+66.*l)*exp(-l*2.1)*(1.-.18*float(w)));}
    v=max(v,f*(1.-h*.95)*((q.y+h*96.)<-5.?hidden:1.));}
   float m=smoothstep(-.02,.44,v*1.35-(1.-n)*.92);sum+=pal(sat(m*1.1))*m*1.05;bg*=1.-.25*m;}
  // the stakes: driven in one after another, leaning toward the middle; they hold, then break
  for(int k=0;k<15;k++){float j=float(k);if(u_small>.5&&j>4.5)break;
   float an=j*2.39996+.9,Rk=u_small>.5?62.+38.*hash(j+2.):R0*(.33+.62*pow(hash(j+12.),.7));vec2 at=vec2(cos(an),sin(an)*TILT)*Rk;float s0=.05+.030*j,l=a-s0;if(l<0.)continue;
   float fall=1.-exp(-l*26.),L=(u_small>.5?125.:175.)+95.*hash(j+22.),brk=END-.12+.30*hash(j+6.),bb=a-brk;if(bb>.4)continue;
   float lean=cos(an)*.30+(hash(j+31.)-.5)*.22;vec2 ax=vec2(sin(lean),-cos(lean)),d=q-at-ax*(1.-fall)*620.;vec2 z=vec2(dot(d,vec2(-ax.y,ax.x)),dot(d,ax));
   vec4 c=stake(z+vec2(0.,8.),L,14.+6.*hash(j+17.),j*1.7+.3);float hid=at.y<-6.?hidden:1.,o=c.w*hid*smoothstep(-.04,.05,n3(vec3(q*.07,j))*.8+.12-smoothstep(0.,.32,bb));
   vec3 thr=texture2D(u_bg,clamp(v_uv+vec2(.006,-.004)*(c.x-.5),0.,1.)).rgb;float hot=.45+.9*exp(-l*5.)+.5*smoothstep(-.12,0.,bb);
   bg=mix(bg,mix(thr*vec3(.6,.62,1.),pal(.34+.26*c.x),.62),o*.86);sum+=(pal(.80)*c.z*.42*hot+pal(.55)*c.x*.20*hot)*o;
   sum+=u_mid.rgb*exp(-abs(z.x)/(9.+6.*exp(-l*6.)))*smoothstep(-20.,20.,z.y)*(1.-smoothstep(L*.7,L*1.15,z.y))*hid*(bb>0.?exp(-bb*14.):1.)*.24*hot;
   if(l<.13)sum+=pal(.8)*exp(-z.x*z.x/220.)*smoothstep(0.,60.,z.y)*exp(-max(z.y-60.,0.)/190.)*(1.-l/.13)*hid*.9;   // the streak it came down in
   vec2 gz=(q-at)/vec2(34.,14.);sum+=u_hot.rgb*bell(gz)*exp(-l*9.)*hid*.9;
   if(bb>0.)for(int i=0;i<4;i++){float f=float(i)+j*5.;vec2 cc=at+ax*L*(.15+.22*float(i))+vec2((hash(f)-.5)*260.*bb,-60.*bb+420.*bb*bb),y=rot(f+bb*9.)*(q-cc)/(5.+5.*hash(f+3.));sum+=pal(.75)*(1.-smoothstep(.7,1.,abs(y.x)+abs(y.y)*.6))*(1.-bb/.4)*.9*hid;}
  }
  // small arcs crawl over the one who is held
  float arc=pow(1.-abs(2.*fbm(vec3(px*.021,floor(t*18.)*.37))-1.),46.);sum+=u_hot.rgb*arc*me*on*smoothstep(.05,.2,a)*step(.45,n3(vec3(floor(t*18.),3.,1.)))*.8;bg=mix(bg,bg*vec3(.66,.68,1.12),me*on*smoothstep(0.,.2,a)*.6);
  float n=fbm(vec3(normalize(c0+.01)*2.4,length(c0)*.008-A*3.)),fl=smoothstep(1.,.1,length(q+vec2(0.,60.))/(80.+(u_small>.5?80.:330.)*(1.-exp(-A*8.)))+(n-.5)*1.4)*exp(-A*6.5);sum+=pal(sat(.2+fl*1.1))*fl*1.35*mix(1.,.6,me);
  for(int k=0;k<24;k++){float j=float(k),life=.8+.8*hash(j+3.),l=a-.06*j;if(l<0.||l>life)continue;float an=j*2.4,r=R0*sqrt(hash(j+9.))*.9;vec2 c=vec2(cos(an)*r+sin(l*3.+j)*12.,sin(an)*r*TILT-l*(70.+110.*hash(j+5.))),z=(q-c)/(2.6+3.*hash(j+7.));sum+=pal(.8)*(bell(z)+.15*bell(z*.3))*sin(l/life*3.14)*1.2;}
 }
#endif

#ifdef LEAP
 // u_caster = where the leap began, u_target = where it lands · the body flies for u_hit seconds on an arc
 vec2 d0=u_target-u_caster;float D=max(length(d0),1.),he=sat(u_t/u_hit),best=1e5,tt=0.,sg=1.;vec2 prev=u_caster+vec2(0.,-95.);
 for(int i=1;i<=12;i++){float f=float(i)/12.;vec2 pt=u_caster+d0*f+vec2(0.,-95.-sin(f*3.14159)*150.),v=pt-prev;float pr=sat(dot(px-prev,v)/max(dot(v,v),.01));vec2 o=px-prev-v*pr;float dd=length(o);if(dd<best){best=dd;tt=(float(i-1)+pr)/12.;sg=sign(v.x*o.y-v.y*o.x);}prev=pt;}
 {float y=best*sg,ago=(he-tt)*u_hit+A,w=88.*(1.-.35*sat(ago*2.)),n=fbm(vec3(tt*D*.0085-t*1.4,y*.030,3.)),fine=n3(vec3(tt*D*.02-t*2.2,y*.075,8.));
  float k=step(tt,he)*exp(-ago*5.2)*smoothstep(0.,.16,tt)*exp(-pow(y/w,2.)*1.4),str=smoothstep(.50,.74,n*.65+fine*.42);
  sum+=(pal(.55)*str*.50+pal(.8)*smoothstep(.60,.86,n*.6+fine*.45)*.45)*k*mix(1.,.45,me);bg=mix(bg,bg*1.12+.05,k*.5);}
 // dust where he pushes off, and more where he comes down
 for(int w=0;w<2;w++){float f=float(w),l=f<.5?u_t:a;if(l<0.||l>.9)continue;vec2 o0=px-(f<.5?u_caster:u_target);if(abs(o0.x)>300.||o0.y<-150.||o0.y>120.)continue;float v=0.,n=fbm(vec3(o0.x*.022,o0.y*.030+l*1.2,l+f*7.)),amp=f<.5?.7:1.;
  for(int k=0;k<6;k++){float h=float(k)*.18;vec2 p=(o0+vec2(0.,h*52.))/vec2(1.,TILT);v=max(v,ring(length(p),(130.+120.*f)*(1.-exp(-l*6.)),34.+80.*l)*(1.-h)*((o0.y+h*52.)<-4.?hidden:1.));}
  dust(smoothstep(0.,.42,v*1.6*amp*exp(-l*2.2)-(1.-n)*.78)*.92,n,.03);}
#endif
`;
  const TAIL = `
 gl_FragColor=vec4(finish(bg+sum,bg0),1.);
}
`;
  const P = {}, PAL = {}, paint = k => { const d = LOOK[k].pal; PAL[k] = { u_deep: [...d[0], 1], u_mid: [...d[1], 1], u_hot: [...d[2], 1], u_rock: [...d[3], 1] } };
  Object.keys(LOOK).forEach(paint);
  const program = k => P[k] || (LOOK[k] && root.EvolveGL?.HEAD && root.VfxGL ? P[k] = root.VfxGL.make({ frag: root.EvolveGL.HEAD + '#define ' + LOOK[k].id + '\n' + HELP + (LOOK[k].body || SHAPES) + TAIL }) : null);
  const ready = k => !root.matchMedia?.('(prefers-reduced-motion: reduce)').matches && !!program(k)?.ready();
  const small = (k, level) => level === 1 && (k === 'sigHeavyM' || k === 'sigHeavyF');
  const timing = (k, level) => LOOK[k] && ready(k) ? small(k, level) ? SMALL : TIME[k] : null;
  function draw(k, g, e, t01, p, a, cw) {
    if (e.reducedMotion || !ready(k)) return false;
    const sm = small(k, e.level), T = sm ? SMALL : TIME[k], ms = t01 * T.life, s = cw / 217, [w, up, down] = LOOK[k].pad, F = a || p, low = root.BattlePolish?.quality === 'low', magic = T.cast > 0;
    const C = magic ? e.palm || { x: F.x, y: F.y - cw * .65 } : F, q = sm ? .55 : 1;
    if (e.level === undefined || e.side === undefined) e.side = Math.abs(p.x - F.x) < 2 ? 1 : p.x < F.x ? -1 : 1;
    return P[k].draw(g, { t: ms / 1000, s, caster: C, target: p, feet: F, pad: { l: w * q, r: w * q, t: up * q, b: down * q }, mask: e.maskCv, res: low ? .7 : 1.2, vec4: PAL[k],
      u: { u_cast: T.cast / 1000, u_hit: T.hit / 1000, u_side: e.side, u_small: sm ? 1 : 0, u_chest: e.h ? Math.max(70, Math.min(230, e.h / s * .5)) : 118, u_h: 250, u_h1: 250, u_seed: .37 } });
  }
  const SOUND = { sigLightM: 'sig-m1', sigHeavyM: 'sig-m2', sigLightF: 'sig-f1', sigHeavyF: 'sig-f2' };   /* tools/synth-vfx-sounds.py signature: on the same clock as the picture */
  const sound = (k, level) => SOUND[k] && ready(k) && !small(k, level) ? 'assets/audio/sfx/vfx/' + SOUND[k] + '.mp3' : null;
  /* another file may add a move: look = {pal, pad, id, body}, time = {cast, hit, life} in ms, rec = its sound file (js/vfx-ally-gl.js) */
  const add = (k, look, time, rec) => { LOOK[k] = look; TIME[k] = time; if (rec) SOUND[k] = rec; paint(k) };
  root.SigGL = { add, draw, sound, timing, ready, has: k => !!LOOK[k], TIME };
  root.AllyGL?.join(root.SigGL);
})(globalThis);
