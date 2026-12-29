/* Full-screen conversations only. The original CSS background stays visible until the
   first complete frame. One WebGL context and one active set of textures per player. */
(function (root) {
  'use strict';
  const base = 'assets/scenes/dialogue/';
  const painted = ['fernvale-square','forest-stream','willowshore-old-pier'];
  // Keep the original shared images for cards, inventory and the world map.
  const interiors=['home.webp','forge.webp','generated-village/inn.webp','generated-village/guild.webp',
    'generated-village/healer.webp','scenes/dialogue/shop.webp','generated-village/temple.webp','market.webp'];
  // Shared foregrounds, selected by exact dialogue ID. Never apply to arbitrary CGs.
  const settings=[
    ['ivy', 'house farm door road forest ruins coast swamp brookmere teahouse-yard forest-camp granary village-gate hot-spring lakenhold willowshore thornwatch fernvale-elder fernvale-fisher brookmere-apiary willowshore-fish-stall willowshore-net-yard lake-gate winch-day bridge saw red-cloth raft training tom ken shep bryn'],
    ['fernvale-square-branch','vinehollow hilda'],
    ['forest-stream-branch','refugee-camp wheat-field brookmere-seed-cart quarry army-camp deepcairn mine-tool-yard mine-yard'],
    ['willowshore-old-pier-branch','moon-shrine vineyard winch-night lake-wharf'],
    ['pine','snow'],
    ['crags','mine deep-mine deep-mine-inner'],
    ['crags','volcanic-crater'],
    ['lantern','royal-office royal-library pilgrim-room war-clinic supply-warehouse mage-hall museum holding-room cathedral crystal warden may lin berg mira ella saf gus dork kier workshop'],
    ['lantern','northgate haven market-alley wall garrison mine-mouth'],
    ['willowshore-old-pier-branch','camp']
  ];
  // Hearth centres and reflected light regions measured on the 960 x 540 cover crop.
  const fires={camp:[489,362], workshop:[150,166], may:[157,207], lin:[789,295], 'winch-night':[727,77]};
  const ripples={
    'hot-spring':[538,305,235,43], 'winch-day':[773,299,169,38],
    'winch-night':[155,291,130,80], 'lake-wharf':[653,286,180,38],
    raft:[662,250,180,25], bryn:[796,388,102,29], coast:[767,197,165,43]
  };
  function setting(file){
    const all=root.DialogueBackdrops?.IMG;
    if(!all)return null;
    for(const [i,[prop,ids]] of settings.entries()){
      const id=ids.split(' ').find(k=>all[k]===file);
      if(!id)continue;
      const variation=Array.from(id).reduce((v,c)=>(v*31+c.charCodeAt(0))%997,0)/997;
      return {scene:i+11, images:[file,base+'living/'+prop+'.webp'],variation,fire:fires[id],water:ripples[id]};
    }
    return null;
  }
  function lookup(src) {
    const file = String(src || '').split(/[?#]/)[0];
    const room=interiors.findIndex(f=>file==='assets/'+f);
    if(room>=0){
      const name=interiors[room].split('/').pop().split('.')[0];
      const key=base+'living/fv-'+name;
      return {scene:room+3,images:[key+'.webp',key+'-back.webp',key+'-mask.webp']};
    }
    const scene = painted.findIndex(id => file === base + id + '.webp');
    if (scene < 0) return setting(file);
    const prefix = base + 'living/' + painted[scene] + '-';
    return {scene, images:[file, prefix+'back.webp', prefix+'mask.webp', prefix+'branch.webp']};
  }
  function profile(src){
    const config=lookup(src);
    if(!config)return null;
    const file=String(src).split(/[?#]/)[0];
    const id=Object.keys(root.DialogueBackdrops?.IMG||{}).find(k=>root.DialogueBackdrops.IMG[k]===file);
    const cues=root.DialogueWeather?.places[id];
    return {...config,id,cues};
  }
  const vs = `#version 300 es
void main(){
  vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(p,0.,1.);
}`;
  const fs = `#version 300 es
precision highp float;
uniform sampler2D art,plate,cut,branch;
uniform vec2 size,cam,boat,fp;
uniform float zoom,t,roll,lamp,gust;
uniform int scene;
out vec4 frag;
const vec2 S=vec2(960,540);
vec3 src(vec2 p){return texture(art,p/S).rgb;}
float m(vec2 p){return texture(cut,p/S).r;}
float G(vec2 d,vec2 r){d/=r;return exp(-dot(d,d));}
float noise(vec2 p){vec3 b=fract(p.xyx*vec3(.1031,.103,.0973));b+=dot(b,b.yzx+33.33);return fract((b.x+b.y)*b.z);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(noise(i),noise(i+vec2(1,0)),f.x),mix(noise(i+vec2(0,1)),noise(i+1.),f.x),f.y);}
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c)*p;}
vec2 afloat(vec2 p){vec2 o=vec2(645,360);return o+rot(p-o-boat,-roll);}
uniform sampler2D zones,canopy;
uniform vec4 sun; // xy origin, z canopy strength, w daylight (1 outside, .6 room, 0 night)
uniform float seed;
// Wind moves leaves and loose cloth only. Keep the trunks, frames and horizon still.
vec2 windAt(vec2 p,vec4 mask){
 vec2 offset=vec2(0.);
 if(mask.r>.001){
  vec3 a=src(p);
  float leaf=smoothstep(-.02,.07,a.g-min(a.b,a.r))*(1.-smoothstep(.04,.19,a.r-a.g));
  if(scene==2||scene==14)leaf=.78;
  float bend=.65*sin(p.x*.023+t*1.32+seed)+.42*sin(p.y*.068-t*1.78)+.77*gust;
  float flutter=sin(dot(p,vec2(.133,.091))+t*3.8+gust);
  offset+=vec2(1.85*bend+.51*flutter,.77*flutter+.8*bend)*mask.r*leaf*(sun.w==.6?.61:1.);
 }
 if(mask.a>.001){
  float ripple=dot(p,vec2(.046,.016))-t*2.43+gust*.4;
  offset+=mask.a*vec2(1.72*gust+1.1*sin(ripple*.6),2.38*sin(ripple)+.79*cos(1.66*ripple));
 }
 if(mask.b>.001){
  float s=p.y*.79+.9*sin(p.x*.109-t*1.48)+t*4.9;
  offset+=vec2(1.26*cos(s)+.8*sin(.35*p.y-t*2.4),.7*sin(s))*mask.b;
 }
 return p+offset;
}
vec3 daylight(vec3 col,vec2 p,vec4 mask){
 float clock=t+seed;
 if(mask.g>.001){
  // Advect a pair of cloud banks at different speeds. Shadow the ground separately.
  float h=soft(vec2(p.x*.009-t*.12,p.y*.023)+seed);
  float mid=soft(vec2(p.x*.022-t*.22,p.y*.049)+seed);
  float cloud=smoothstep(.41,.78,h*.72+mid*.28);
  float blue=smoothstep(-.015,.075,col.b-col.r);
  float sky=mask.g*max(blue,smoothstep(.68,.96,min(col.r,col.g)));
  // Scroll the painted cloud detail within open sky, rejecting trees and roofs.
  vec2 other=p-vec2(29.*sin(.154*t+seed*.6),0.);
  vec3 skySample=src(other);
  float clear=texture(zones,other/S).g*max(smoothstep(.015,.1,skySample.b-skySample.r),smoothstep(.7,.94,min(skySample.r,skySample.g)));
  col=mix(col,skySample,sky*clear*.81);
  col=mix(col,vec3(.98,.962,.93),sky*cloud*(sun.w==0.?.095:.39));
  col+=vec3(.086,.071,.045)*(h+mid-1.)*sky;
 }
 if(mask.b>.001){
  float w=sin(p.y*.7+p.x*.043+t*3.9+sin(.17*p.x-t*2.2))+cos(p.y*1.3-p.x*.1-t*3.);
  col+=mask.b*(.027*w+.29*pow(max(0.,w*.5),6.))*vec3(.75,.91,1.);
 }
 if(sun.w==0.)return col;
 bool room=sun.w<.9;
 // A long cloud edge briefly cools the light. Phase offset avoids resetting at every line.
 float cloud=smoothstep(.23,.96,sin(clock*.456-p.x*.0034+p.y*.0017)*.84+.23*sin(clock*.93-p.x*.003));
 vec2 from=p-sun.xy;
 float signX=sun.x<480.?1.:-1.;
 float spread=room?.51:.34;
 float shaft=from.x-signX*from.y*spread;
 float reach=room?G(vec2(shaft,from.y-125.),vec2(168.,293.)):1.;
 float surface=smoothstep(room?285.:214.,room?365.:354.,p.y);
 float lit=room?.26+.6*reach+.32*surface:1.-mask.g*.57;
 col*=1.-vec3(.25,.219,.144)*cloud*lit;
 if(sun.z>.01){
  // Two soft shadows project on the floor at different angles and wind phases.
  vec2 floorP=p*vec2(.0021,.0042)+vec2(p.y*.0014,seed);
  vec2 bend=vec2(.048*gust+.023*sin(p.y*.038+t*1.47),.028*sin(t*1.94+p.x*.019));
  float shadow=texture(canopy,floorP+bend).r*.78+texture(canopy,floorP*.73-bend*.72).r*.43;
  float amount=room?(.16+.84*reach)*(.45+.55*surface):(.18+.82*surface);
  float strength=amount*sun.z*(1.-cloud*.83);
  col*=1.+vec3(.046,.04,.026)*strength-vec3(.36,.31,.21)*shadow*strength;
 }
 float d=shaft*.027;
 float ray=.52+.23*sin(d+.65*gust)+.16*sin(d*2.1+.32*t)+.085*sin(d*4.7-.42*t);
 float cone=G(vec2(shaft,from.y-74.),vec2(room?101.:191.,room?223.:312.))*smoothstep(-58.,30.,from.y);
 col+=vec3(1.,.841,.496)*(1.-cloud)*(.074+ray*ray*.172)*cone;
 if(room){
  float floorLight=G(vec2(shaft,p.y-393.),vec2(162.,57.));
  col+=vec3(1.,.78,.39)*floorLight*(1.-cloud)*(.043+.069*ray);
 }
 return col;
}

// Coordinates are in the painted room's 768 x 432 layout.
vec3 interior(vec2 p){
 vec2 a=.8*p,q=p-fp*.69;
 bool pendant=scene==5||scene==9;
 if(pendant){
  float x=scene==9?384.:(a.x<279.?209.:(a.x>479.?575.:384.));
  vec2 pivot=vec2(x*1.25,0.);
  q=pivot+rot(p-pivot,.022*sin(1.47*t+x)+.007*gust);
 }
 float mask=m(q);
 vec3 c=mix(texture(plate,p/S).rgb,src(q),mask);
 float flicker=.55+.23*sin(8.*t)+.17*sin(13.*t+.5)+.08*cos(t*4.);
 vec3 amber=vec3(1.,.48,.13);
 if(scene<=5){
  vec2 hearth=scene==3?vec2(323,255):scene==4?vec2(282,225):vec2(75,234);
  vec2 d=a-hearth;
  float fire=G(d,vec2(scene==5?14.:26.,20.));
  float energy=soft(vec2(d.x*.37,d.y*.19+t*6.));
  c+=amber*((energy-.38)*.53*fire+.17*G(d,vec2(68.,60.))*flicker);
  c+=amber*.12*G(d-vec2(0.,53.),vec2(59.,17.))*flicker;
 }
 if(pendant){
  float light=G(a-vec2(384.,67.),vec2(67.,51.));
  if(scene==5)light+=G(a-vec2(209.,82.),vec2(40,33))+G(a-vec2(575.,82.),vec2(40,33));
  c+=light*amber*(.085+flicker*.08);
 }
 if(scene==6){
  c+=amber*(G(a-vec2(210,274),vec2(25,28))+G(a-vec2(457,222),vec2(15,18))+G(a-vec2(321,223),vec2(15,18)))*(.1+.1*flicker);
 }
 if(scene==8){
  float glint=pow(max(0.,sin(a.x*.077+a.y*.06-t*1.58)),22.);
  c+=glint*G(a-vec2(350,194),vec2(162,51))*vec3(.13,.144,.138)*smoothstep(.62,1.,c.r);
 }
 if(scene>=7||scene==3){
  float k=a.x+.48*a.y;
  float sun=.5+.24*sin(.037*k+.36*t)+.16*sin(.13*k+.044*t)+.1*sin(.069*k-t*.43);
  float shaft=pow(sun,3.)*(G(a-vec2(166.,198.),vec2(128.,228.))+G(a-vec2(674.,218.),vec2(131.,176.)));
  c+=vec3(1.,.83,.46)*shaft*(scene==9?.19:.108);
 }
 return c;
}

uniform float variation;
uniform vec2 fire;
uniform vec4 waterZone;
vec3 setting(vec2 p){
 vec2 uv=p/S;
 if(scene==20)uv.y=(uv.y-.5)*.84375+.5; // camp is a 3:2 painting
 vec3 c=texture(art,uv).rgb;
 float pulse=.52+.22*sin(7.7*t)+.12*cos(14.1*t)+.12*cos(4.8*t);
 vec3 amber=vec3(1.,.45,.09);
 if(fire.x>0.){
  vec2 d=p-fire;
  float heat=soft(d*vec2(.13,.085)+vec2(0.,t*5.));
  c+=amber*((heat-.4)*.64*G(d,vec2(39,33))+.2*pulse*G(d,vec2(86,65)));
 }
 if(waterZone.z>0.){
  vec2 d=(p-waterZone.xy)/waterZone.zw;
  float fade=1.-smoothstep(.54,1.,length(d));
  float wave=sin(p.y*.75+t*3.+2.*sin(p.x*.093-t*1.7))+sin(p.x*.12+t*2.-p.y*1.21);
  c+=vec3(.57,.83,1.)*fade*(.036*wave+.29*pow(max(0.,wave*.5),6.));
 }
 bool lampProp=scene==18||scene==19;
 bool cave=scene==16||scene==17;
 bool dark=scene==14||scene==20;
 float phase=variation*6.28;
 vec2 pos=vec2(variation<.5?p.x:S.x-p.x,p.y);
 pos+=vec2(variation<.5?cam.x:-cam.x,cam.y)*1.28;
 vec2 dims=vec2(textureSize(plate,0));
 float width=lampProp?83.+variation*33.:240.+variation*119.;
 vec2 scale=width*dims/dims.x;
 vec2 anchor=lampProp?vec2(858.+34.*sin(phase),-21.):vec2(985.,-32.);
 float swing=lampProp?.047*sin(t*1.4+phase)+gust*.014:cave?0.:gust*.029+.017*sin(phase+t);
 vec2 q=rot(pos-anchor,swing)/scale+vec2(lampProp?.5:1.,0.);
 if(scene==13)q.x=1.-q.x;
 if(scene==17){
  float smoke=soft(p*.013+vec2(-t*.13,t*.23));
  c+=amber*G(p-vec2(533.,234.),vec2(335.,130.))*(.35*smoke+.062*pulse);
 }else if(!dark && !cave && !lampProp){
  float shade=soft(p*.014+vec2(t*.39,.3*gust));
  c*=1.+.096*(shade-.5);
 }
 if(min(q.x,q.y)>=0.&&max(q.x,q.y)<=1.){
  vec4 layer=texture(plate,q);
  if(dark)layer.rgb*=vec3(.63,.73,.93);
  if(cave)layer.rgb*=scene==17?vec3(.93,.47,.36):vec3(.62,.64,.71);
  if(lampProp)layer.rgb*=.85+.17*pulse;
  c=mix(c,layer.rgb,layer.a);
 }
 if(lampProp){
  // Candle inside the swinging foreground lantern: use its local coordinates.
  float phase=variation*17.;
  vec2 wick=(q-vec2(.5,.635))*vec2(1.,1.52);
  float height=.103+.026*sin(t*8.+phase)+.014*cos(t*12.4);
  float y=-wick.y/height;
  wick.x+=clamp(y,0.,1.)*(.022*gust+.012*sin(t*8.43+phase-y*2.));
  float core=G(wick,vec2(.026,height))*(1.-smoothstep(.23,1.15,y))*
     (1.-smoothstep(.008,.029,abs(wick.x)+max(0.,y)*.018))*smoothstep(-.14,.1,y);
  c+=amber*(.085+.21*pulse)*G(q-vec2(.5,.61),vec2(.52,.32));
  c+=vec3(.53,.46,.28)*core;
 }
 return c;
}

vec3 base(vec2 p){
 vec3 c=src(p);
 if(scene==0){

  // Only the sky between the hills and the tree branches drifts.
  if(p.y<148.){
   float low=95.+48.*(1.-smoothstep(486.,740.,p.x));
   float gap=smoothstep(38.,88.,p.y)*(1.-smoothstep(low-23.,low,p.y))*
      smoothstep(296.,363.,p.x)*(1.-smoothstep(108.,127.,p.y))*(1.-smoothstep(736.,808.,p.x))*
      smoothstep(22.,48.,length((p-vec2(477.,134.))*vec2(1.,1.3)));
   c=src(p-vec2(11.*gap*sin(t*.103),0.));
  }
  if(p.x>289.&&p.x<659.&&p.y>103.&&p.y<432.){
   vec2 q=p-fp;
   c=mix(c,texture(plate,p/S).rgb,texture(cut,p/S).g);
   vec3 fg=src(q);
   float x=q.x, y=q.y;
   float upper=smoothstep(185.,192.,y)*(1.-smoothstep(251.,254.,y))*(1.-smoothstep(2.,3.3,abs(x-(506.5+13.7*sqrt(clamp((y-187.)/67.,0.,1.))))));
   float jets=smoothstep(262.,268.,y)*(1.-smoothstep(322.,327.,y))*(1.-smoothstep(4.,7.,abs(abs(x-475.5)-(50.+10.*sqrt(clamp((y-264.)/60.,0.,1.))))));
   float wave=sin(y*.83-t*16.+x*1.36)+sin(y*1.22-t*21.-x*.52);
   float flow=max(jets,upper)*smoothstep(.55,.86,fg.b);
   fg+=flow*wave*vec3(.095,.11,.123);
   if(y>310.&&y<335.&&x>378.&&x<574.){
    float blue=smoothstep(.075,.3,fg.b-fg.r)*smoothstep(.14,.48,fg.g);
    float ripple=sin(y*1.51+x*.21+t*5.9)+sin(x*.51-y*2.2-t*3.);
    fg=mix(fg,src(q+vec2(.66*ripple,.33*wave)),blue*.72);
    fg+=vec3(.16,.19,.2)*blue*pow(max(0.,ripple*.5),6.);
   }
   c=mix(c,fg,m(q));
  }
 }else if(scene==1){
  if(p.x>464.&&p.x<746.&&p.y>218.&&p.y<352.){
   float a=1.-smoothstep(.72,1.,max(abs(p.y-(.39*p.x+49.))/32.,abs(p.x-605.)/138.));
   c=mix(c,texture(plate,p/S).rgb,a);
  }
 }else{
  if(p.x>493.&&p.x<790.&&p.y>285.){
   float cover=(1.-smoothstep(93.,119.,abs(p.y-380.)))*(1.-smoothstep(107.,142.,abs(p.x-640.)));
   cover=max(cover,G(p-vec2(535,359),vec2(17,17)));
   cover=max(cover,smoothstep(514.,529.,p.x)*(1.-smoothstep(555.,565.,p.x))*(1.-smoothstep(10.,16.,abs(p.y-min(365.,335.+1.24*(p.x-517.))))));
   c=mix(c,texture(plate,p/S).rgb,cover);
  }
  if(p.x<212.&&p.y>153.&&p.y<270.){
   vec2 o=vec2(158,157),q=o+rot(p-o,-lamp);
   float patchMix=smoothstep(118.,130.,p.x)*(1.-smoothstep(188.,206.,p.x))*(1.-smoothstep(232.,263.,p.y))*smoothstep(153.,158.,p.y);
   c=mix(c,texture(plate,p/S).rgb,patchMix);
   c=mix(c,src(q),m(q));
  }
 }
 return c;
}

vec3 leaves(vec3 c,vec2 p,vec2 o,vec2 dim,float angle,float depth){
 vec2 u=rot(p-o+cam*depth,angle)/dim+vec2(1.,0.);
 if(min(u.x,u.y)<0.||max(u.x,u.y)>1.)return c;
 if(scene==1)u.x=1.-u.x;vec4 leaf=texture(branch,u);
 return mix(c,leaf.rgb,leaf.a);
}
void main(){
 vec2 uv=gl_FragCoord.xy/size;uv.y=1.-uv.y;
 vec2 p=(uv-.5)*S/zoom+S*.5+cam;
 vec4 motion=texture(zones,p/S);
 vec2 fixedP=p;
 p=windAt(p,motion);
 if(scene>=3){
  vec2 d=uv-.5;
  frag=vec4(daylight(scene>=11?setting(p):interior(p),fixedP,motion)*(1.-.27*dot(d,d)),1.);return;
 }
 float x=p.x,y=p.y;
 float water=scene==0?0.:texture(cut,p/S).g;
 float w=0.,h=0.,a=0.;
 vec2 q=p;
 if(water>.001){
  float d=scene==1?1.:clamp(.16+(y-236.)/228.,.1,1.35);
  float sy=scene==1?y:290.*log(.2+d);
  float sx=scene==1?x+t*32.:x+t*4.;
  w=sin(sx*.081+sy*.57+t*2.8+1.5*sin(.132*sx+sy*.1+t*1.6));
  h=sin(sx*.035-sy*.34+t*1.3+sin(sy*.086+t*1.68)+sin(sx*.061-t*1.45));
  a=sin(sy*.83+sx*.16+t*4.6+2.*h);
  q+=vec2(1.75*w+1.3*h+.6*a,.69*h+1.12*w+.25*a)*water*d;
 }
 vec3 c=base(q);
 if(water>.001){
  float crest=pow(clamp((w+h*.75+a*.52)*.45,0.,1.),6.);
  if(scene==1){
   c+=water*(vec3(1,.88,.54)*crest*(.14+.72*G(p-vec2(345,289),vec2(62,47)))+.025*vec3(.4,.8,1)*(h+w));
  }else if(scene==2){
   float moon=G(p-vec2(806,349),vec2(36.+.16*abs(y-238.),163.));
   c+=water*(vec3(.61,.8,1.)*(crest*(.06+moon*.8)+.012*(h+w)) + vec3(.03,.43,.9)*G(p-vec2(600,264),vec2(7.,43.))*crest);
   if(y>362.&&abs(x-647.)<132.){
    float yy=402.-.135*(x-600.)+boat.y;
    vec2 rf=afloat(vec2(x+(w+h)*4.,2.*yy-y+6.*w+4.*h));
    float sh=m(rf)*smoothstep(yy-10.,yy+13.,y)*(1.-smoothstep(yy+3.,yy+87.,y));
    c=mix(c,src(rf)*vec3(.32,.44,.55),sh*.62);
   }
  }
 }
 if(scene==1){
  vec2 r=p-fp*vec2(.55,.42);c=mix(c,src(r),m(r));
  float sun=G(p-vec2(193,64),vec2(202.,164.));
  float k=(x-y*.415)*.013+.036*t;
  float rays=pow(max(0.,.5+.26*sin(k*8.+sin(k*2.-t*.62))+.18*cos(k*16.+t*.32)+.08*sin(k*37.-.77*t)),2.);
  c+=vec3(1,.79,.36)*(.14*sun+.16*rays*G(p-vec2(299,111),vec2(243,206)));
 }
 if(scene!=2){
  float ground=smoothstep(291.,400.,y);
  float flit=soft(vec2(.033*x+.25*t,y*.103+.4*sin(.02*x+t*.8)));
  c*=1.+ground*.16*(flit-.5)*(.6+gust*.4);
  float tree=smoothstep(.001,.09,c.g-c.b)*(1.-smoothstep(105.,275.,y));
  c*=1.+tree*.14*(soft(vec2(.1*x+.69*t,.115*y+gust))-.46);
 }else{
  if(x>525.&&x<769.&&y>298.&&y<422.){
   vec2 f=afloat(p);c*=1.-.36*G(f-vec2(640,396),vec2(98,19));c=mix(c,src(f),m(f));
  }
  vec2 l=vec2(158,157)+rot(vec2(1,49),lamp);
  float fire=.96+.092*sin(t*4.4)+.061*sin(t*8.7)+.04*cos(13.*t);
  c+=vec3(1,.49,.094)*fire*(.42*G(p-l,vec2(24,28))+.17*G(p-l,vec2(62,66))+.157*G(p-vec2(l.x,387.),vec2(75.,18.)));
  c+=vec3(.14,.56,1.)*(.21+.093*sin(t*1.7))*G(p-vec2(601.,210.),vec2(14));
  c+=vec3(.42,.71,1)*(.05+.04*cos(.67*t))*G(p-vec2(807,48),vec2(63));
  if(y>193.&&y<239.)c+=vec3(.54,.74,.93)*.08*G(p-vec2(500,226),vec2(260,7))*(.24+soft(vec2(.025*x-t*.15,y*.36)));
 }

 if(scene==0){
  c=leaves(c,p,vec2(1016,-51),vec2(303,202),.045+gust*.039,1.42);
  c=leaves(c,p,vec2(996,-37),vec2(178,119),-.23+.041*sin(t*1.48),2.15);
 }else if(scene==1){
  c=leaves(c,p,vec2(1009,-44),vec2(409,204),.09+.039*gust,1.35);
  c=leaves(c,p,vec2(988,-13),vec2(251,125),-.197+.049*sin(t*1.14+.42),2.05);
 }else{
  c=leaves(c,p,vec2(358,-68),vec2(331,221),.04+.057*gust,1.2);
  c=leaves(c,p,vec2(574,-61),vec2(263,175),-.01+.04*sin(t*1.3)+.012*gust,1.83);
  c=leaves(c,p,vec2(1060,-57),vec2(202,135),-.32+.053*gust,2.7);
 }
 vec2 v=(uv-.5)*vec2(1.09,1.);
 c*=1.-.21*pow(dot(v,v),1.43);
 frag=vec4(daylight(c,fixedP,motion),1);
}
`;
  // Paint small pooled lights, moving wicks and plumes only within their quads.
  const localVertex=`#version 300 es
uniform float zoom;
uniform vec2 cam;
uniform vec4 emitters[20];
uniform int lights,flames;
out vec2 local;
flat out vec3 shape;
flat out int kind;
void main(){
 int i=gl_InstanceID;
 vec4 item=emitters[i];
 kind=i<lights?0:i<lights+flames?1:2;
 vec2 corner=vec2((gl_VertexID==1||gl_VertexID==2||gl_VertexID==4)?1.:-1.,
                   (gl_VertexID==2||gl_VertexID==4||gl_VertexID==5)?1.:-1.);
 vec2 extent=kind==0?vec2(abs(item.z)*1.58):kind==1?vec2(2.75*item.z):item.zw;
 local=corner*extent;
 if(kind==2)local.y=(corner.y-1.)*.5*extent.y;
 shape=vec3(item.zw,item.x*1.431+item.y*.782);
 vec2 p=(item.xy+local)*3.-cam-vec2(480.,270.);
 gl_Position=vec4(p*zoom/vec2(480.,-270.),0.,1.);
}`;
  const localFragment=`#version 300 es
precision highp float;
uniform float t,gust;
in vec2 local;
flat in vec3 shape;
flat in int kind;
out vec4 frag;
float blur(vec2 p){return exp(-dot(p,p));}
float flicker(float phase){
 return .56+.21*sin(phase+t*6.1)+.12*sin(phase*3.12+t*10.8)+.09*cos(t*16.4+phase)+.12*sin(t*2.27+phase*.53);
}
void main(){
 float phase=shape.z,f=flicker(phase);
 vec3 amber=vec3(1.,.47,.105);
 vec3 c;
 float opacity=0.;
 if(kind==0){
  vec2 p=local/abs(shape.x);
  bool cold=shape.x<0.;
  if(cold)f=.53+.4*sin(1.8*t+phase);
  float flame=blur((p-vec2(.021*gust,.027*sin(t*7.+phase)))*vec2(7.,5.));
  float pool=blur((p-vec2(0.,.84))*vec2(1.36,4.3));
  float radiance=blur(p*1.67)*(.052+.204*f)+flame*(.064+.38*f)+.095*pool*f;
  opacity=.17*flame+.042*blur(p*1.67);
  c=(cold?vec3(.32,.55,1.):amber)*radiance;
 }else if(kind==1){
  vec2 p=local/shape.x;
  float y=-p.y,w=shape.y/shape.x;
  float lift=.77+.38*f;
  float tip=y/lift;
  float lean=(.092*sin(7.4*t+phase-y*3.)+.035*cos(t*12.+phase)+.043*gust)*clamp(tip,0.,1.);
  float hot=0.;
  if(y>-.1&&tip<1.18){
   for(int k=-1;k<=1;k++){
    if(k!=0&&shape.y==0.)continue;
    float s=float(k);
    float h=tip*(k==0?1.:1.6+.37*sin(t*9.4+phase+4.5*s));
    float x=p.x-lean-s*w*.344-.07*s*sin(h*7.-t*8.);
    float r=(.152+.085*w)*(.95+.15*sin(h*9.-t*9.4+phase))*(1.-smoothstep(.13,1.05,h));
    hot=max(hot,(1.-smoothstep(.22*r,.014+r,abs(x)))*smoothstep(-.09,.16,h)*(1.-smoothstep(.68,1.,h)));
   }
  }
  float pool=blur((p-vec2(.0,1.13))*vec2(.78,2.86));
  c=amber*(blur((p+vec2(0.,.26))*1.19)*(.104+.27*f)+pool*(.066+.15*f));
  c+=vec3(1.,.66,.15)*hot*(.61+f*.28);
  opacity=hot*.65;
  c+=vec3(1.,.92,.68)*hot*hot*(1.-smoothstep(.12,.61,y))*.41;
  if(shape.y>6.&&y>.2&&y<2.5&&abs(p.x)<1.){
   for(int k=0;k<4;k++){
    float i=float(k),a=fract(phase+i*.24+t*(.49+i*.069));
    vec2 sp=vec2(w*.23*sin(phase+i*4.)+.14*sin(6.*a+phase+i)+a*gust*.13,.28+a*2.17);
    c+=vec3(1.,.6,.2)*blur((vec2(p.x,y)-sp)*vec2(39.,24.))*sin(a*3.14159);
   }
  }
 }else{
  vec2 p=local/shape.xy;
  float h=-p.y, x=p.x+.18*gust*h+.17*sin(phase+t*1.24-6.7*h);
  float curl=.52+.19*sin(phase+x*12.+h*5.-t*2.2)+.16*cos(h*10.-t*2.5+sin(x*6.))+.13*sin(x*18.+h*13.-3.*t);
  float body=blur(vec2(x/(.21+h*.55),(h-.36)*2.5));
  c=vec3(.75,.85,.9)*body*curl*.29*smoothstep(.0,.15,h)*(1.-smoothstep(.65,1.,h));
 }
 frag=vec4(c,opacity);
}`;
  const dustVertex = `#version 300 es
uniform float t,seed;
uniform vec4 sun;
uniform int scene;
uniform vec2 cam;
out vec4 pigment;
out float spin;
float hash(float k){return fract(sin(k*73.294+14.12)*4421.97);}
void main(){
 float i=float(gl_VertexID), k=hash(i+seed), u=fract(t*(.028+.048*k)+hash(i+502.));
 bool night=scene==2||scene==14, snow=scene==15, cinder=scene==17;
 bool petal=i<14.&&(scene<2||scene==11||scene==12||scene==13);
 float x=hash(i+31.)*1100.-80.+u*(petal?142.:44.)+13.*sin(t*1.7+i);
 float y=petal?u*610.-30.+sin(t*2.+i)*11.:(1.-u)*530.;
 float alpha=.54+.39*sin(t*2.+i);
 bool sparkle=!petal&&!night&&!snow&&!cinder&&mod(i,3.)==1.;
 if(sparkle){
   float drift=sin(.63*t+i*2.)*28.+9.*cos(t*1.36+i);
   if(sun.w>0.){
    float spread=sun.w<.9?186.:414.;
    x=sun.x+(sun.x<480.?1.:-1.)*(y-sun.y)*.46+(hash(i+12.)-.5)*spread*2.+drift;
   }else x+=drift;
   alpha=.25+.74*pow(.5+.5*sin(i+t*2.56),3.);
 }
 if(night){y=260.+175.*hash(i+61.)-32.*u+7.*cos(t+i);x=62.+x*.57;}
 if(snow){y=u*560.-10.; x+=44.*u;}
 if(cinder){y=287.-u*270.;x+=67.*u;}
 vec2 p=(vec2(x,y)-cam*(1.+k))/vec2(960,540);
 gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);
 gl_PointSize=petal?6.+k*10.:(night?7.+k*8.:snow?3.+k*6.:sparkle?7.+k*8.:2.+k*3.);
 spin=petal?i+t*(1.36+k):-1.;
 pigment=vec4(petal?(scene==0||scene==12?vec3(1.,.72,.64):scene==11?vec3(.8,.89,.38):vec3(.98,.67,.25)):snow?vec3(.91,.97,1.):cinder?vec3(1.,.35,.06):vec3(1.,.89,.52),sin(3.14159*u)*(petal?.9:alpha));
}`;
  const dustFragment = `#version 300 es
precision highp float;
in vec4 pigment;
in float spin;
out vec4 frag;
void main(){
 vec2 p=gl_PointCoord*2.-1.;
 float a=exp(-dot(p,p)*5.);
 if(spin>=0.){
  float c=cos(spin),s=sin(spin);
  p=mat2(c,s,-s,c)*p;
  p.y=(p.y+.18*p.x*p.x)/(.14+.32*abs(s));
  a=1.-smoothstep(.69,1.,length(p));
 }else if(length(p)<.18)a=1.;
 frag=vec4(pigment.rgb,pigment.a*a);
}`;
  let canvas, gl, view, dust, localFX, shadowMap, current, frame=0, generation=0;
  const point=[0,0], target=[0,0];
  function program(vertex, fragment){
    const p=gl.createProgram();
    for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const s=gl.createShader(kind);
      gl.shaderSource(s,source); gl.compileShader(s);
      if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s); gl.deleteShader(s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    const uniform=key=>gl.getUniformLocation(p,key);
    ['art','plate','cut','branch','zones','canopy'].forEach((k,i)=>gl.uniform1i(uniform(k),i));
    return {p,...Object.fromEntries('size cam boat fp scene t roll lamp gust zoom variation fire waterZone sun seed emitters lights flames'.split(' ').map(k=>[k,uniform(k)]))};
  }
  function init(){
    if(canvas) return !!gl && !!dust && !!localFX && !!shadowMap && !gl.isContextLost();
    canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none';
    canvas.width=1280; canvas.height=720;
    gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false});
    if (!gl) return false;
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault(); stop()});
    canvas.addEventListener('webglcontextrestored',()=>{canvas=gl=view=dust=localFX=shadowMap=null});
    view=program(vs,fs); dust=program(dustVertex,dustFragment);
    localFX=program(localVertex,localFragment);
    shadowMap=field(5,256,256,root.DialogueWeather.canopy(),true);
    return true;
  }
  function field(unit,w,h,data,repeat){
    const tex=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+unit); gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,p,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,repeat?gl.R8:gl.RGBA,w,h,0,repeat?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,data);
    return tex;
  }
  function prepare(id,cues){
    const {lamps=[],fires=[],mist=[],room,sun,shade}=cues;
    const emitters=[...lamps,...fires,...mist];
    const data=new Float32Array(emitters.length*4);
    emitters.forEach((row,i)=>data.set(row,4*i));
    current.textures.push(field(4,480,270,root.DialogueWeather.mask(cues),false));
    const lighting=[(sun?.[0]||0)*3,(sun?.[1]||0)*3,shade ?? (room ? .85 : 1),sun ? (room ? .6 : 1) : 0];
    const seed=Array.from(id).reduce((n,c)=>(n*17+c.charCodeAt(0))%1009,0)*.014;
    for(const target of [view,dust]){
      gl.useProgram(target.p);
      gl.uniform4fv(target.sun,lighting);gl.uniform1f(target.seed,seed);
    }
    gl.useProgram(localFX.p);
    gl.uniform1i(localFX.lights,lamps.length);gl.uniform1i(localFX.flames,fires.length);
    if(data.length)gl.uniform4fv(localFX.emitters,data);
    current.count=emitters.length;
  }
  function upload(img,i){
    gl.activeTexture(gl.TEXTURE0+i);
    const tex=gl.createTexture(); current.textures.push(tex);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  }
  function draw(t,i){
    const {sin,cos}=Math;
    const wave=sin(.86*t+.3)+.4*sin(2.14*t-.7)+.24*sin(3.07*t+2);
    const x=9*sin(t*.337-1.27)+point[0]*9,y=3*cos(.48*t+.8)+point[1]*4;
    gl.useProgram(view.p);
    gl.uniform1f(view.variation,current.variation||0);
    gl.uniform2fv(view.fire,current.fire||[0,0]);
    gl.uniform4fv(view.waterZone,current.water||[0,0,0,0]);
    gl.uniform2f(view.size,canvas.width,canvas.height);
    gl.uniform2f(view.cam,x,y); gl.uniform1f(view.t,t); gl.uniform1i(view.scene,i);
    gl.uniform2f(view.fp,-x*(i===0?.27:.42),-y*(i===0?.22:.44));
    gl.uniform1f(view.gust,wave); const zoom=1.061+.011*sin(.382*t-1.6);gl.uniform1f(view.zoom,zoom);
    gl.uniform2f(view.boat,2.7*sin(1.15*t)+.7*cos(t*2.5),2.4*sin(2.18*t)+.86*sin(t*3.6));
    gl.uniform1f(view.roll,.018*sin(1.96*t+.51)+.005*sin(t*3.8));
    gl.uniform1f(view.lamp,.059*wave+.039*sin(3.2*t+.7));
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(current.count){
      gl.useProgram(localFX.p);
      gl.uniform1f(localFX.t,t);gl.uniform2f(localFX.cam,x,y);gl.uniform1f(localFX.zoom,zoom);
      gl.uniform1f(localFX.gust,wave);
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArraysInstanced(gl.TRIANGLES,0,6,current.count);
    }
    gl.useProgram(dust.p); gl.uniform1f(dust.t,t); gl.uniform2f(dust.cam,x,y); gl.uniform1i(dust.scene,i);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.POINTS,0,i===2||i===14?28:i===15?157:96);gl.disable(gl.BLEND);
  }
  function mouse(e){target[0]=e.clientX/innerWidth*2-1;target[1]=e.clientY/innerHeight*2-1}
  function stop(){
    ++generation;
    cancelAnimationFrame(frame); frame=0;
    if (!current) return;
    root.removeEventListener('pointermove',mouse);
    current.textures.forEach(tex=>gl.deleteTexture(tex));
    current=null; canvas.remove();point.fill(0);target.fill(0);
  }
  function tick(now){
    if(!current) return;
    if(!canvas.isConnected || current.motion.matches){stop();return}
    const dt=(now-current.last)/1000;
    if(!document.hidden && dt>=.031){
      current.time+=Math.min(.08,dt);current.last=now;
      for(let j=0;j<2;j++)point[j]+=(target[j]-point[j])*.18;
      draw(current.time,current.scene);
    }
    frame=requestAnimationFrame(tick);
  }
  async function show(host,src){
    stop();
    const config=profile(src), request=generation;
    if(!config || !host || host.closest('.cs-semi'))return;
    // The same painting remains as a still on systems without WebGL.
    if(config.scene>=3 && config.scene<=10)host.style.backgroundImage='url("'+config.images[0]+'"),'+host.style.backgroundImage;
    try{
      const motion=root.matchMedia('(prefers-reduced-motion: reduce)');
      if(!config.cues || motion.matches || !init()) return;
      const images=await Promise.all(config.images.map(async url=>{
        const img=new Image();img.src=url;await img.decode();return img;
      }));
      if(request!==generation || motion.matches || !host.isConnected || gl.isContextLost()) return;
      current={...config,textures:[],time:0,last:performance.now(),motion};
      images.forEach(upload);
      for(let i=images.length;i<4;i++){
        gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,current.textures[0]);
      }
      prepare(config.id,config.cues);
      draw(0,config.scene);
      if(gl.getError()!==gl.NO_ERROR)throw Error('texture upload');
      host.appendChild(canvas);
      root.addEventListener('pointermove',mouse,{passive:true});
      frame=requestAnimationFrame(tick);
    }catch(e){if(request===generation)stop()}
  }
  root.LivingDialogue={show,stop,profile};
})(typeof window==='undefined'?globalThis:window);
