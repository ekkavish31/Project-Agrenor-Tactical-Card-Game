/* v98.1562 · THE WEAPON COMPANIONS' SIGNATURE SKILLS, each with a picture of its own (before, they showed the ordinary blow of their weapon). Same engine, helpers and clock as js/vfx-sig-gl.js; the rules (ALLY_SKILL in js/flat-battle.js) name the picture in `look`.
   allyTwin (Mil) = two quick green-steel cuts, one for each hit · allyAxe (Sigrid) = one chop from overhead: the ground bursts round the target and the blast is thrown on past him, the way he is pushed
   allyAim (Ren) = the wind gathers in the bow, the shot tears the air and goes through · allyShade (Nadia) = shadow rises behind the target and the cut comes out of it · allySnare (Berg) = the bolt bursts into ropes that wind round him and are pegged to the ground */
(function (root) {
  'use strict';
  /* deep · mid · hot · matter (dust, stone, shadow, rope) */
  const STEEL = [[.03, .34, .24], [.50, 1.50, 1.05], [2.1, 2.7, 2.3], [.48, .46, .36]], IRON = [[.60, .10, .02], [1.9, .62, .16], [2.8, 2.0, 1.2], [.46, .37, .27]], HAWK = [[.12, .32, .05], [.95, 1.45, .42], [2.5, 2.7, 1.8], [.50, .46, .34]],
    SHADE = [[.20, .02, .30], [1.25, .24, 1.05], [2.7, 1.7, 2.5], [.10, .06, .16]], ROPE = [[.45, .20, .04], [1.7, 1.0, .34], [2.6, 2.2, 1.4], [.46, .30, .15]];
  /* the flight of a shot from the hand to the chest: `along` it and `across` it, `head` = how far it has come */
  const SHOT = `
 vec2 hand=u_caster,chest=u_target+vec2(0.,-u_chest),d0=chest-hand;float D=max(length(d0),1.);vec2 dir=d0/D,nor=vec2(-dir.y,dir.x),zh=px-hand,zc=px-chest;float along=dot(zh,dir),across=dot(zh,nor);
 float k0=sat((u_t-u_cast)/max(u_hit-u_cast,.01)),head=k0*D;
`;
  const BODY = {
    allyTwin: `
 float s=u_side;
 {float h=0.,n=fbm(vec3(px.x*.024-s*A*2.,px.y*.036,u_t*1.4));   // dust off his quick feet
  for(int k=0;k<5;k++){float y=float(k)*.2;vec2 p2=(q+vec2(0.,y*44.))/vec2(1.,TILT);float l2=dot(p2,gd),c2=dot(p2,vec2(-gd.y,gd.x));h=max(h,(1.-y)*exp(-c2*c2/3600.)*smoothstep(-260.,-140.,l2)*(1.-smoothstep(20.,150.,l2)));}
  dust(smoothstep(.02,.5,h*1.2-(1.-n)*.95)*smoothstep(0.,.06,u_t)*exp(-u_t*2.2)*(q.y<-6.?hidden:1.)*.8,n,.04);}
 for(int k=0;k<2;k++){
  float f=float(k),b=a-f*GAP,l=b+.075;if(l<0.||l>.75)continue;float up=f<.5?1.:-1.;
  for(int j=0;j<3;j++){   // each blow: one bright edge and two thinner ones torn off it
   float g=float(j),l2=l-g*.024;if(l2<0.)continue;
   float am=up*.42-g*up*.17;if(s<0.)am=3.14159-am;float sw=s*up*(2.75-g*.35),R=206.-g*30.;vec2 c=vec2(0.,-116.-up*8.)-vec2(cos(am),sin(am))*(R-66.-g*16.);
   blade2(sweep(q,c,R,am-sw*.5,sw,sat(1.-pow(1.-sat(l2/.10),2.2)),60.-g*20.,max(0.,l2-.08),1.7+f*5.+g*9.)*(.92-.26*g));
  }
  vec2 z=c0-vec2(s*8.,up*-16.);burst(z,b,34.,f<.5?120.:210.,(f<.5?.8:1.1)*mix(1.,.55,me));if(b>0.)sum+=u_hot.rgb*exp(-dot(z,z)/2600.)*exp(-b*16.)*1.3;
  for(int i=0;i<15;i++){float j=float(i)+f*20.,life=.24+.34*hash(j+3.);if(b<0.||b>life)continue;float an=(hash(j+7.)-.5)*1.25+up*.75;if(s<0.)an=3.14159-an;sum+=spark(z,vec2(0.),vec2(cos(an),sin(an))*(500.+1000.*hash(j+11.)),b,life,380.,4.+6.*hash(j+15.))*1.3;}
 }
 {float b=a-GAP-.03,r=length(c0);if(b>0.&&r<330.){float an=atan(c0.y,c0.x),n=fbm(vec3(cos(an+r*.007-b*4.)*2.2,sin(an+r*.007-b*4.)*2.2,r*.010-b*3.)),R=250.*(1.-exp(-b*8.));   // the air the two cuts leave turning
  float w=smoothstep(.50,.74,n)*ring(r,R,46.)*exp(-b*4.6);sum+=pal(sat(.35+.4*n))*w*.85*mix(1.,.5,me);}}
`,
    allyAxe: `
 float s=u_side,heal=1.-smoothstep(1.2,1.9,a+.25*n3(vec3(e0*.02,3.))),front=q.y<-6.?hidden:1.;
 if(live>.5){
  // the ground breaks round him: a sunk heart and cracks that run out
  float wob=n3(vec3(e0*.02,7.))-.5,reach=310.*(1.-exp(-A*11.));vec2 w=e0*.0118+.85*vec2(n3(vec3(e0*.013,1.)),n3(vec3(e0*.013,5.)));float c=min(abs(n3(vec3(w*1.6,11.))-.5),abs(n3(vec3(w*2.7,17.))-.5)*1.5),wide=.050*(1.-.65*sat(r0/310.));
  float cr=(1.-smoothstep(wide*.5,wide*1.5,c))*(1.-smoothstep(reach*.6,reach,r0+70.*wob))*heal*front,pit=(1.-smoothstep(70.,128.,r0+70.*wob))*heal*front;
  bg*=1.-.82*cr-.42*pit*(1.-cr);bg+=u_rock.rgb*.30*ring(r0+70.*wob,126.,13.)*heal*front*(1.-cr);
  sum+=(pal(sat(.95-r0/420.-A*.3))*cr*1.05+pal(.34)*pit*.24)*exp(-A*1.9);
 }
 if(live>.5&&q.y>-300.&&q.y<250.){
  // the blast goes on past him in a widening fan, and a low ring of dust round the pit
  float v=0.,v2=0.,j=n3(vec3(px*.9,t*9.))*.09,n=fbm(vec3(px.x*.022,px.y*.020+t*1.6,t*.8)),m=fbm(vec3(px.x*.019-gd.x*A*3.,px.y*.027+t*.9,t*.5)),go=480.*(1.-exp(-A*5.2));
  for(int k=0;k<11;k++){float h=float(k)*.09+j;vec2 p=(q+vec2(0.,h*150.))/vec2(1.,TILT);float l=dot(p,gd),c=dot(p,vec2(-gd.y,gd.x)),w=46.+max(l,0.)*.42,hid=(q.y+h*150.)<-5.?hidden:1.;
   v=max(v,exp(-c*c/(w*w))*smoothstep(-40.,40.,l)*(1.-smoothstep(go-110.,go+20.,l))*(.45+.55*smoothstep(go-330.,go-60.,l))*(1.-h*.95)*hid);
   vec2 p3=(q+vec2(0.,h*66.))/vec2(1.,TILT);v2=max(v2,ring(length(p3),250.*(1.-exp(-A*6.)),34.+80.*A)*(1.-h*.95)*((q.y+h*66.)<-5.?hidden:1.));}
  dust(smoothstep(0.,.40,max(v*1.55*exp(-A*1.5),v2*1.4*exp(-A*1.8))-(1.-m)*.80)*.94,m,.34*exp(-A*3.));
  float f=smoothstep(0.,.45,v*1.5*exp(-A*3.6)-(1.-n)*.92);sum+=pal(sat(f*1.05))*f*1.3*mix(1.,.6,me);
 }
 // the chop: from straight above, down through him into the ground
 {float l=a+.10,am=.18;if(s<0.)am=3.14159-am;float sw=s*2.55,R=300.;vec2 c=vec2(-s*20.,-92.)-vec2(cos(am),sin(am))*(R-104.);
  if(l>0.&&l<.85)blade2(sweep(q,c,R,am-sw*.70,sw,sat(1.-pow(1.-sat(l/.15),2.)),132.,max(0.,l-.11),4.1)*1.05);}
 burst(q+vec2(0.,52.),a,70.,260.,1.15*mix(1.,.6,me));sum+=u_hot.rgb*bell((q+vec2(0.,10.))/vec2(110.,40.))*live*exp(-A*12.)*1.2;
 if(live>.5)for(int k=0;k<26;k++){float j=float(k),life=.55+.5*hash(j+41.);if(a>life)continue;   // earth and stones thrown up and on
  float ang=hash(j+3.)*6.283;vec2 at=vec2(cos(ang),sin(ang)*TILT)*95.*hash(j+5.),v=vec2((hash(j+21.)-.5)*620.+gd.x*330.*hash(j+23.),gd.y*70.-(300.+540.*hash(j+31.)));
  vec2 c=at+v*a+vec2(0.,1200.*a*a);if(c.y>at.y+26.)continue;float sz=6.+18.*hash(j+51.)*hash(j+52.);vec2 d=rot(a*(12.*hash(j+61.)-6.)+j)*(q-c)/sz;float cut=max(max(abs(d.x)*.95,abs(d.y)*1.25),abs(d.x*.7+d.y*.75)*1.15),o=(1.-smoothstep(.85,1.08,cut))*(at.y<-8.?hidden:1.);
  bg=mix(bg,u_rock.rgb*(.55+.75*step(0.,d.x*.6-d.y))+u_mid.rgb*.45*smoothstep(.4,1.,cut)*exp(-a*5.),o);sum*=1.-o;}
 for(int k=0;k<18;k++){float j=float(k),life=.3+.4*hash(j+3.);if(a<0.||a>life)continue;float an=-1.5708+(hash(j+7.)-.5)*2.6+s*.4;sum+=spark(q,vec2(0.,-36.),vec2(cos(an),sin(an))*(560.+1000.*hash(j+11.)),a,life,620.,6.+8.*hash(j+15.))*1.3;}
`,
    allyAim: SHOT + `
 if(u_t<u_cast){   // the wind is drawn into the arrow
  float g=u_t/u_cast,r=length(zh),an=atan(zh.y,zh.x),n=fbm(vec3(cos(an+r*.018-t*4.)*2.2,sin(an+r*.018-t*4.)*2.2,r*.016+t*3.5)),R=mix(190.,48.,g);
  sum+=pal(sat(.25+.5*n))*smoothstep(.49,.72,n)*smoothstep(R,R*.35,r)*smoothstep(5.,26.,r)*.95*smoothstep(0.,.25,g)*(1.-.5*me);
  sum+=star(zh/mix(12.,46.,g*g),t,g)*g*1.1;float L=120.*g;sum+=(u_hot.rgb*exp(-across*across/(7.*g+.5))+u_mid.rgb*exp(-abs(across)/8.)*.5)*smoothstep(-L*.8,-L*.1,along)*(1.-smoothstep(L*.35,L*.8,along))*g*g;
 }else{
  float past=150.*(1.-exp(-A*14.)),tip=a<0.?head:D+past,back=tip-along,gone=exp(-A*4.6);
  if(back>-24.&&along>-20.){   // a tunnel of torn air, wider the longer it stands, with a bright core that dies first
   float ago=max(back,0.)/D*(u_hit-u_cast)+A,w=9.+64.*(1.-exp(-ago*4.5)),n=fbm(vec3(along*.010-t*2.2,across*.034,2.)),fine=n3(vec3(along*.017-t*5.,across*.085,8.)),y=across/w;
   float tw=.5+.5*sin(along*.036-t*20.+y*2.4),wall=exp(-pow((abs(y)-.72)/.34,2.)),in1=exp(-y*y*1.1);
   sum+=(pal(sat(.35+.5*n))*smoothstep(.42,.72,n*.6+fine*.28+tw*.20)*(wall*.95+in1*.35)+u_hot.rgb*exp(-pow(across/(3.5+10.*ago),2.))*exp(-max(back,0.)/(150.+D*.4))*1.5*exp(-A*12.))*smoothstep(-24.,6.,back)*smoothstep(-20.,30.,along)*gone*mix(1.,.6,me);
   bg=mix(bg,bg*1.10+.03,in1*.6*gone*smoothstep(-24.,6.,back)*smoothstep(-20.,30.,along));
  }
  if(a<0.){vec2 z=px-hand-dir*head;sum+=star(z/40.,t,1.)*.9+u_mid.rgb*exp(-dot(z,z)/4200.)*.55;}
 }
 if(live>.5){
  float x=dot(zc,dir),y=dot(zc,nor);burst(zc,a,46.,150.,mix(1.,.55,me));sum+=star(zc/(36.+60.*A),t,1.)*exp(-A*9.)*.9;
  // it goes through him: the blow comes out behind as a torn cone
  float L=330.*(1.-exp(-A*9.)),n=fbm(vec3(x*.012-A*5.,y*.030,A*2.)),w=16.+max(x,0.)*.36,cone=exp(-y*y/(w*w))*smoothstep(0.,40.,x)*(1.-smoothstep(L*.45,L,x+90.*(n-.5)))*exp(-A*5.),f=smoothstep(.0,.42,cone*1.5-(1.-n)*.85);sum+=pal(sat(f*1.1))*f*1.35*mix(1.,.35,me);
  for(int k=0;k<24;k++){float j=float(k),life=.26+.42*hash(j+3.);if(a>life)continue;float an=(hash(j+7.)-.5)*1.1;vec2 v=(dir*cos(an)+nor*sin(an))*(560.+1200.*hash(j+11.));sum+=spark(zc,dir*18.,v,a,life,430.,5.+7.*hash(j+15.))*1.25;}
  {float v=0.,m=fbm(vec3(px.x*.022-dir.x*A*3.,px.y*.030,t*.6));for(int k=0;k<5;k++){float h=float(k)*.2;vec2 p=(q+vec2(0.,h*48.))/vec2(1.,TILT);v=max(v,ring(length(p-gd*60.),210.*(1.-exp(-A*6.)),30.+70.*A)*(1.-h)*((q.y+h*48.)<-5.?hidden:1.));}dust(smoothstep(0.,.42,v*1.35*exp(-A*2.4)-(1.-m)*.80)*.8,m,.05);}
 }
`,
    allyShade: `
 float s=u_side,b=u_t/u_hit,on=smoothstep(0.,.5,b)*(1.-smoothstep(.55,1.15,a));
 // his own shadow spreads under him and climbs up behind his back
 {float n=fbm(vec3(e0*.011,t*.5)),R=215.*(1.-exp(-u_t*9.))+1.,pool=(1.-smoothstep(R*.62,R,r0+110.*(n-.5)))*on*(q.y<-6.?hidden:1.);bg=mix(bg,u_rock.rgb*(.12+.3*n),pool*.86);sum+=pal(.30)*pool*smoothstep(.52,.74,n)*.32;
  vec2 z=(q-vec2(s*26.,-150.))/vec2(128.,205.);float sway=(n3(vec3(q.x*.012,q.y*.012+t*1.4,2.))-.5)*.55,m=fbm(vec3(q.x*.017+sway,q.y*.012+t*1.5,t*.55)),rise=smoothstep(1.25,.0,(-q.y)/(360.*sat(b*1.15)+1.)),sh=smoothstep(.10,.46,(1.-length(vec2(z.x+sway*.4,z.y)))*1.05+(m-.5)*1.7)*rise*smoothstep(26.,-6.,q.y)*on;
  bg=mix(bg,u_rock.rgb*(.10+.75*m*m),sh*.90*hidden);sum+=pal(.42)*sh*hidden*smoothstep(.50,.70,m)*.42*(1.-.4*live);
 }
 // the cut: out of the dark behind him, across his back, toward the one who sent it
 for(int j=0;j<2;j++){float g=float(j),l=a+.075-g*.030;if(l<0.||l>.75)continue;float am=2.72-g*.16;if(s<0.)am=3.14159-am;float sw=-s*2.7,R=226.-g*34.;vec2 c=vec2(s*22.,-122.)-vec2(cos(am),sin(am))*(R-70.-g*12.);
  blade2(sweep(q,c,R,am-sw*.5,sw,sat(1.-pow(1.-sat(l/.10),2.2)),92.-g*34.,max(0.,l-.08),2.3+g*7.)*(1.1-.3*g));}
 burst(c0,a,44.,190.,1.05*mix(1.,.6,me));if(live>.5){float z=length(c0);sum+=u_hot.rgb*exp(-z*z/3000.)*exp(-A*16.)*1.4;
  // the dark is torn apart: rags of it fly out and thin away
  float an=atan(c0.y,c0.x),n=fbm(vec3(c0*.017-normalize(c0+.01)*A*2.6,A*1.3+3.)),lo=n3(vec3(cos(an)*1.5+5.,sin(an)*1.5,1.)),R=(50.+230.*(1.-exp(-A*5.)))*(.62+.75*lo),rag=smoothstep(.02,.34,ring(z,R,44.+70.*A)*1.05-(1.-n)*1.02)*exp(-A*2.6);bg=mix(bg,u_rock.rgb*(.2+.8*n),rag*.80*mix(1.,.35,me));sum+=pal(.45)*rag*smoothstep(.5,.75,n)*.55;}
 for(int k=0;k<22;k++){float j=float(k),life=.28+.42*hash(j+3.);if(a<0.||a>life)continue;float an=(hash(j+7.)-.5)*1.5+.35;if(s>0.)an=3.14159-an;sum+=spark(c0,vec2(0.),vec2(cos(an),sin(an))*(460.+950.*hash(j+11.)),a,life,460.,5.+7.*hash(j+15.))*1.25;}
`,
    allySnare: SHOT + `
 if(u_t<u_cast){float g=u_t/u_cast,r=length(zh),n=fbm(vec3(zh*.03,t*3.)),R=mix(120.,40.,g);sum+=pal(sat(.3+.5*n))*smoothstep(.46,.70,n)*smoothstep(R,R*.3,r)*g*.8*(1.-.5*me)+star(zh/mix(10.,34.,g),t,g)*g;}
 else if(a<.30){float back=(a<0.?head:D)-along,y=across,n=fbm(vec3(along*.014-t*3.,y*.05,t));   // the heavy bolt, the air burning behind it
  if(back>-18.&&along>-10.){float w=5.+13.*sat(back/200.),gone=exp(-A*12.);sum+=(pal(sat(.75-back/420.+.4*(n-.5)))*exp(-pow(y/w,2.))*(.4+.9*n)*exp(-max(back,0.)/230.)*1.3+u_hot.rgb*exp(-y*y/14.)*exp(-max(back,0.)/60.)*1.4)*smoothstep(-18.,4.,back)*gone;}
  if(a<0.){vec2 z=px-hand-dir*head;sum+=star(z/30.,t,1.)*.6+u_mid.rgb*exp(-dot(z,z)/2600.)*.5;}}
 if(live>.5){
  float keep=1.-smoothstep(1.55,2.0,a);burst(zc,a,46.,170.,1.05*mix(1.,.55,me));
  // pegs in the ground all round him, a rope from each to his waist
  for(int k=0;k<6;k++){float j=float(k),an=j*1.0472+.45;vec2 at=vec2(cos(an),sin(an)*TILT)*(150.+26.*hash(j+2.)),wst=vec2(cos(an)*34.,-104.+18.*sin(an)-14.*hash(j+4.));float hid=at.y<-5.?hidden:1.,l=a-.03-.022*j;if(l<0.)continue;
   float gr=1.-exp(-l*20.);vec2 v=(at-wst)*gr+.01,z=q-wst;float x=dot(z,v)/max(dot(v,v),1.);vec2 e=z-v*sat(x);e.y-=sin(sat(x)*3.14159)*(9.*exp(-l*3.)*sin(l*38.)+5.);float dd=dot(e,normalize(vec2(-v.y,v.x))),len=length(v);
   float o=step(0.,x)*step(x,1.)*(1.-smoothstep(4.2,5.8,abs(dd)))*hid*keep,tw=.5+.5*sin(x*len*.42+dd*.75);
   bg=mix(bg,u_rock.rgb*(.45+1.1*tw)*(1.-.10*abs(dd)),o);sum*=1.-o*.8;sum+=pal(.55)*o*(.10+1.2*exp(-l*5.))*tw+u_mid.rgb*exp(-dd*dd/150.)*step(0.,x)*step(x,1.)*exp(-l*6.)*.5*hid;
   vec2 y=q-at-vec2(0.,-10.);float px2=y.x-y.y*cos(an)*.35,peg=(1.-smoothstep(6.,8.,abs(px2)))*smoothstep(-17.,-14.,y.y)*(1.-smoothstep(11.,14.,y.y))*smoothstep(.05,.10,l)*hid*keep;bg=mix(bg,u_rock.rgb*(1.1-.10*px2),peg);sum*=1.-peg;
   vec2 gz=(q-at)/vec2(30.,13.);sum+=pal(.8)*bell(gz)*exp(-max(l-.05,0.)*10.)*hid*.9;
   float dn=fbm(vec3(q*.05,l*2.+j)),du=smoothstep(.0,.4,bell((q-at-vec2(0.,-14.*l))/(vec2(30.,16.)*(.5+2.*l)))*1.5*exp(-l*3.)-(1.-dn)*.8);dust(du*.8*hid,dn,.03);}
  // three turns of rope pulled tight round the body
  if(abs(q.x)<150.&&q.y>-260.&&q.y<10.)for(int k=0;k<3;k++){float j=float(k),l=a-.02-.05*j;if(l<0.)continue;float W=mix(130.,62.-5.*j,1.-exp(-l*15.)),y0=-72.-44.*j+(j-1.)*4.,x=q.x/W;if(abs(x)>1.)continue;
   float y=q.y-y0-sqrt(max(0.,1.-x*x))*W*.26-x*(j-1.)*12.,th=asin(clamp(x,-1.,1.)),o=(1.-smoothstep(5.,7.,abs(y)))*smoothstep(1.,.965,abs(x))*keep*smoothstep(0.,.04,l),tw=.5+.5*sin(th*24.+y*.8+j*2.);
   bg*=1.-.35*exp(-pow((y-9.)/6.,2.))*me*keep*smoothstep(0.,.1,l);bg=mix(bg,u_rock.rgb*(.45+1.15*tw)*(1.05-.07*abs(y))*(.65+.45*sqrt(1.-x*x)),o);sum*=1.-o*.8;sum+=pal(.6)*o*tw*(.10+1.3*exp(-l*4.5))+u_mid.rgb*exp(-y*y/190.)*exp(-l*5.)*.5*keep;}
  // when it lets go, the ropes fall to motes
  for(int k=0;k<22;k++){float j=float(k),l=a-1.5-.25*hash(j);if(l<0.||l>.6)continue;float an=j*2.4,r=40.+110.*hash(j+9.);vec2 c=vec2(cos(an)*r,sin(an)*r*TILT-80.*(1.-r/150.)-60.*l+70.*l*l),z=(q-c)/(2.6+3.*hash(j+7.));sum+=pal(.75)*(bell(z)+.15*bell(z*.3))*sin(l/.6*3.14)*1.1;}
  for(int k=0;k<18;k++){float j=float(k),life=.24+.36*hash(j+3.);if(a>life)continue;float an=hash(j+7.)*6.283;sum+=spark(zc,vec2(0.),vec2(cos(an),sin(an))*(380.+800.*hash(j+11.)),a,life,460.,5.+6.*hash(j+15.))*1.2;}
 }
`
  };
  const join = S => {   /* the battle loads its scripts side by side: whichever of the two files comes last joins them */
    const add = (k, pal, pad, time, rec, defs = '') => S.add(k, { pal, pad, id: k.toUpperCase() + defs, body: BODY[k] }, time, rec);
    add('allyTwin', STEEL, [330, 350, 190], { cast: 0, hit: 85, life: 1250 }, 'ally-twin', '\n#define GAP .24');   /* GAP = the wait between the two hits in playSkill (js/town-battle.js) */
    add('allyAxe', IRON, [600, 470, 320], { cast: 0, hit: 120, life: 2050 }, 'ally-axe');
    add('allyAim', HAWK, [430, 400, 230], { cast: 460, hit: 600, life: 1700 }, 'ally-aim');
    add('allyShade', SHADE, [400, 470, 220], { cast: 0, hit: 300, life: 1700 }, 'ally-shade');
    add('allySnare', ROPE, [340, 370, 200], { cast: 260, hit: 430, life: 2600 }, 'ally-snare');
  };
  if (root.SigGL) join(root.SigGL);
  root.AllyGL = { join, kinds: Object.keys(BODY) };
})(globalThis);
