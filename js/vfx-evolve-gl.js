/* v98.1547 · THE CHANGE OF FORM (วิวัฒน์) in WebGL — one look shared by every pair of EVOLVE (js/town-battle.js): pumpkin → boss, wolf → shadow wolf, frost wolf / snow kobold → yeti, kobold → golem.
   Everything follows the monster's own silhouette (o.mask), so it fits any body, small or large, and the picture itself is never stretched:
   GATHER (0 – 1.38 s): power streams over the ground into the feet, flames climb the outline, cracks of light open over the body until it is all light →
   THE SWAP (1.50 s, hidden in the light): a burst of flame, a broken shock ring over the ground, a ripple that bends the scene, pieces of earth / ice / shadow thrown up →
   REVEAL (1.58 – 2.5 s): the light burns off the new body from the top down, embers and a mist in the colour of its element.
   The colours come from the element of the new form (PAL). AURA = the quiet flame that stays behind an evolved monster.
   EvolveGL.draw(g, {t, x, y, h, s, el, mask, seed}) · EvolveGL.aura(g, {…}) — t in seconds · x, y = the feet (world) · h = the body's height (world) · s = world per stage unit */
(function (root) {
  'use strict';
  const HEAD = `precision highp float;
uniform sampler2D u_mask;uniform float u_hasMask;
uniform sampler2D u_bg;uniform sampler2D u_noise;
uniform vec2 u_size;uniform vec2 u_off;uniform vec2 u_feet;
uniform float u_t;uniform float u_h;uniform float u_h1;uniform float u_seed;
uniform vec4 u_deep;uniform vec4 u_mid;uniform vec4 u_hot;uniform vec4 u_rock;
varying vec2 v_uv;
float sat(float x){return clamp(x,0.,1.);}
float hash(float x){return fract(sin(x*127.1+311.7)*43758.5453);}
float n3(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 uv=i.xy+f.xy+vec2(37.,71.)*i.z+.5;
 return mix(texture2D(u_noise,uv/256.).r,texture2D(u_noise,(uv+vec2(37.,71.))/256.).r,f.z);
}
float fbm(vec3 p){return n3(p)*.55+n3(p*2.03+vec3(5.3,9.1,1.7))*.28+n3(p*4.09+vec3(17.,1.,7.))*.17;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float bell(vec2 p){return exp(-dot(p,p));}
vec3 pal(float h){return h<.5?mix(u_deep.rgb,u_mid.rgb,h*2.):mix(u_mid.rgb,u_hot.rgb,sat(h*2.-1.));}
float body(vec2 px){vec2 l=(px-u_off)/u_size;if(min(l.x,l.y)<0.||max(l.x,l.y)>1.)return 0.;return texture2D(u_mask,vec2(l.x,1.-l.y)).a*u_hasMask;}
// flames that climb from the outline: is there a body below this point? the further above it, the thinner the flame
float licks(vec2 px,float H,float t,float reach){
 vec2 q=px*7./H;float n=fbm(vec3(q.x*1.5,q.y*.75+t*2.6,t*.5+u_seed*9.));
 float sway=(n3(vec3(q.x*.5+4.,q.y*.5+t*1.6,u_seed*5.))-.5)*H*.22;
 float f=0.,j=n3(vec3(px*.9,t*9.))*.071;   // j: the steps are shifted per pixel, so the samples leave no comb
 for(int k=0;k<14;k++){float a=float(k)*.071+j;f=max(f,body(px+vec2(sway*a,a*reach*H))*(1.-a*.95));}
 float m=f*1.18-(1.-n)*.95;
 return smoothstep(-.02,.62,m)*(.30+.70*f);
}
float halo(vec2 px,float r){float s=0.;for(int k=0;k<8;k++){float a=float(k)*.7854;vec2 d=vec2(cos(a),sin(a));s+=body(px+d*r)+body(px+d.yx*vec2(1.,-1.)*r*.5);}return s/16.;}
vec3 finish(vec3 color,vec3 bg0){
 color=color/(vec3(1.)+max(color-bg0,0.)*.43);
 vec2 ed=min(v_uv,1.-v_uv)*u_size;return mix(bg0,color,smoothstep(0.,90.,min(ed.x,ed.y)));
}
`;
  const FRAG = HEAD + `
const float B=1.5;
void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size,q=px-u_feet;
 float t=u_t,a=t-B,g=sat(t/B),post=step(0.,a);
 float H=mix(u_h,u_h1,smoothstep(-.12,.12,a));
 vec2 chest=vec2(0.,-H*.48),rv=q-chest;float rr=length(rv);
 float me=body(px),behind=1.-me;
 // the ripple that bends the scene
 vec2 bend=vec2(0.);
 if(a>0.){float R=H*(.35+3.2*(1.-exp(-a*2.6)));bend=normalize(rv+.001)*exp(-pow((rr-R)/(H*.16),2.))*exp(-a*3.4)*H*.10;}
 vec2 buv=clamp(v_uv-vec2(bend.x,-bend.y)/u_size,0.,1.);
 vec3 bg0=texture2D(u_bg,v_uv).rgb,bg=texture2D(u_bg,buv).rgb,sum=vec3(0.);
 // the light around is drawn away while the power gathers
 float dim=smoothstep(.05,.9,t)*(1.-smoothstep(B-.03,B+.25,t));
 bg*=1.-.52*dim*exp(-dot(rv,rv)/(H*H*2.6))*mix(1.,.35,me);

 // the ground: streams that turn inward, then a warm pool under the new body
 vec2 fp=q*vec2(1.,2.);float r=length(fp)/H;
 vec2 sw=rot(t*1.4+1.1/(r+.22))*fp/H;
 float sn=fbm(vec3(sw*3.4,t*.55+u_seed*7.)),ridge=pow(1.-abs(2.*sn-1.),5.);
 float pool=smoothstep(.0,.5,t)*(1.-smoothstep(B,B+1.2,t));
 float ring=exp(-pow((r-mix(1.05,.55,g))/.26,2.));
 sum+=pal(ridge*.75)*ridge*ring*pool*(.5+.9*g)*behind*1.1;
 sum+=pal(.42)*exp(-r*r*3.2)*pool*(.25+.55*g)*behind;

 // flames on the outline, a glow that hugs the body
 float power=smoothstep(.15,1.2,t)*(1.-smoothstep(B+.35,B+1.3,t));
 if(power>.003){
  float f=licks(px,H,t,mix(.22,.62,g));
  sum+=pal(f*.92)*f*behind*power*(.85+.35*g)*mix(1.,.62,post);
  sum+=u_mid.rgb*halo(px,H*.075)*behind*power*(.22+.40*g*g)*mix(1.,.5,post);
 }
 // motes drawn into the chest
 for(int k=0;k<18;k++){
  float fi=float(k),t0=hash(fi+1.)*.95,life=.42+hash(fi+7.)*.2,u=(t-t0)/life;if(u<0.||u>1.||t0+life>B)continue;
  float an=hash(fi+13.)*6.283,e=u*u*(1.6-.6*u);
  vec2 dir=vec2(cos(an+e*1.3),sin(an+e*1.3)*.8),c=chest+dir*H*(1.05+.35*hash(fi+3.))*(1.-e);
  vec2 d=rot(-atan(dir.y,dir.x))*(q-c);d.x*=d.x>0.?.38:1.;
  sum+=pal(.55+.4*u)*bell(d/(H*.020*(.7+.6*hash(fi))))*sin(u*3.1416)*1.3;
 }

 vec3 color=bg;
 // light opens over the body in cracks until the whole body is light
 vec2 bq=q*6.5/H;float cn=fbm(vec3(bq+u_seed*20.,1.7)),cr=1.-abs(2.*cn-1.);
 float open=smoothstep(.25,1.3,t);
 float crack=smoothstep(mix(1.,.62,open),mix(1.02,.95,open),cr)*open*(1.-post);
 float fill=smoothstep(.98,1.38,t+(cn-.5)*.5)*(1.-post);
 // after the swap the light burns off from the top down
 float up=sat(-q.y/H),lvl=(a-.08)/.95,left=0.,edge=0.;
 if(a>=0.){float d=(1.-up)*.62+cn*.5-.06-lvl*1.12;left=smoothstep(-.03,.03,d);edge=exp(-pow(d/.05,2.));}
 color+=pal(.55)*crack*me*1.5+u_hot.rgb*pow(crack,3.)*me*.7;
 float whole=max(fill,left);
 vec3 light=mix(pal(.50),u_hot.rgb,smoothstep(.30,.78,fbm(vec3(bq*.8+vec2(0.,t*3.),t))+.30*exp(-abs(a)*7.)+.16*(1.-post)*g));light=light/(1.+light*.42)*1.12;   // keeps its colour: never a flat white paper cut-out
 color=mix(color,light,whole*me);
 sum+=pal(.8)*edge*me*1.7*step(a,1.2);

 if(a>-.06&&a<1.9){
  float aa=max(a,0.);
  // the burst: a ball of flame with torn edges, not a flat flash
  vec2 dn=rv/(rr+.001);
  float bn=fbm(vec3(dn*2.3+u_seed*11.,rr/H*1.7-aa*2.4)),Rb=H*(.25+1.25*(1.-exp(-aa*7.)));
  float fl=smoothstep(1.,.12,rr/Rb+(bn-.5)*1.25)*exp(-aa*5.2)*smoothstep(-.06,.02,a);
  sum+=pal(sat(fl*1.35))*fl*1.55*mix(1.,.55,me);
  sum+=u_hot.rgb*exp(-rr*rr/(H*H*.42))*exp(-aa*9.)*smoothstep(-.06,.0,a)*1.1;
  // the shock ring over the ground, broken by noise
  float Rg=.35+2.0*(1.-exp(-aa*3.2)),w=.07+.13*aa,gn=fbm(vec3(fp/H*2.2,u_seed*3.+aa*.8));
  float sh=exp(-pow((r-Rg+(gn-.5)*.34)/w,2.))*smoothstep(.28,.62,gn)*exp(-aa*2.5);
  sum+=pal(.35+sh*.6)*sh*1.5*mix(1.,behind,step(q.y,0.));
  sum+=pal(.3)*exp(-r*r*1.1)*exp(-aa*2.6)*.7*behind;
  // mist in the element's colour, rolling out low
  float mr=.45+1.0*(1.-exp(-aa*2.2)),mn=fbm(vec3(q*3.1/H-vec2(0.,-aa*.5),aa*.7+u_seed));
  vec2 mq=q*vec2(1.,1.75)+vec2(0.,H*.22);
  float mist=smoothstep(.40,.78,mn)*exp(-pow((length(mq)/H-mr*.7)/.42,2.))*smoothstep(.02,.25,a)*(1.-smoothstep(.7,1.8,a))*.5*mix(1.,.25,me);
  color=mix(color,u_rock.rgb*1.25+u_mid.rgb*.10,mist);
  // pieces of earth / ice / shadow, lit from the burst
  for(int k=0;k<14;k++){
   float fi=float(k),an=(hash(fi+21.)-.5)*2.5,sp=H*(1.5+1.5*hash(fi+31.)),life=.65+.45*hash(fi+41.);if(aa>life)continue;
   vec2 c=vec2(sin(an)*sp*aa*.85,-H*.12-cos(an)*sp*aa+H*3.1*aa*aa);if(c.y>H*.16)continue;
   float sz=H*(.018+.030*hash(fi+51.));vec2 d=rot(aa*(6.*hash(fi+61.)-3.)*2.+fi)*(q-c)/sz;
   float cut=max(max(abs(d.x)*.95,abs(d.y)*1.25),abs(d.x*.7+d.y*.75)*1.15);
   float s=(1.-smoothstep(.85,1.08,cut))*smoothstep(life,life-.2,aa);
   vec3 rc=u_rock.rgb*(.65+.55*step(0.,d.x*.6-d.y))+pal(.5)*smoothstep(.55,1.,cut)*exp(-aa*3.5)*.8;
   color=mix(color,rc,s);
  }
  // embers
  for(int k=0;k<22;k++){
   float fi=float(k),t0=hash(fi+71.)*.55,life=.7+.6*hash(fi+81.),u=(a-t0)/life;if(u<0.||u>1.)continue;
   vec2 c=vec2((hash(fi+91.)-.5)*H*1.1*(1.+u*.5)+sin(u*7.+fi)*H*.05,-H*(.1+.55*hash(fi+95.))-u*H*(.55+.6*hash(fi+99.)));
   vec2 d=(q-c)/(H*.013*(.7+.8*hash(fi+5.))*(1.-.6*u));d.y*=.6;
   sum+=pal(.85-.45*u)*(bell(d)+.12*bell(d*.28))*(1.-u)*1.7;
  }
 }
 gl_FragColor=vec4(finish(color+sum,bg0),1.);
}
`;
  /* the aura is drawn BEFORE the monster's picture, so nothing here covers it */
  const FRAG_AURA = HEAD + `
void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size,q=px-u_feet;float t=u_t,H=u_h;
 vec3 bg=texture2D(u_bg,v_uv).rgb,sum=vec3(0.);
 float breathe=.86+.14*sin(t*2.3+u_seed*6.);
 vec2 fp=q*vec2(1.,2.);float r=length(fp)/H;
 vec2 sw=rot(-t*.35+.8/(r+.3))*fp/H;float n=fbm(vec3(sw*3.,t*.3)),rg=pow(1.-abs(2.*n-1.),4.);
 sum+=pal(.30)*exp(-r*r*4.5)*.42*breathe+pal(.45)*rg*exp(-pow((r-.5)/.2,2.))*.40;
 float f=licks(px,H,t,.30);
 sum+=pal(.16+f*.62)*f*.80*breathe+u_mid.rgb*halo(px,H*.055)*.24*breathe;
 for(int k=0;k<6;k++){
  float fi=float(k),u=fract(t*(.35+.2*hash(fi+3.))+hash(fi+9.)),cy=floor(t*(.35+.2*hash(fi+3.))+hash(fi+9.));
  vec2 c=vec2((hash(fi*7.+cy)-.5)*H*.95+sin(u*6.+fi)*H*.04,-H*(.05+u*1.05));vec2 d=(q-c)/(H*.012);d.y*=.6;
  sum+=pal(.7)*(bell(d)+.1*bell(d*.3))*sin(u*3.1416)*1.1;
 }
 gl_FragColor=vec4(finish(bg+sum,bg),1.);
}
`;
  /* deep → middle → hot light, and the colour of the thrown pieces / the mist — by the element of the NEW form */
  const PAL = {
    earth: [[.60, .13, .01], [1.75, .72, .10], [2.6, 2.05, 1.05], [.30, .20, .12]],
    ice: [[.02, .18, .58], [.16, .85, 1.65], [1.25, 2.1, 2.7], [.52, .70, .84]],
    dark: [[.15, .02, .40], [.66, .15, 1.40], [1.75, 1.05, 2.60], [.12, .08, .19]],
    fire: [[.65, .06, .01], [2.0, .55, .06], [2.8, 1.95, .8], [.24, .11, .07]],
    water: [[.02, .16, .50], [.18, .80, 1.65], [1.6, 2.3, 2.7], [.30, .48, .62]],
    wind: [[.04, .30, .20], [.42, 1.35, .85], [1.8, 2.5, 2.0], [.36, .44, .32]],
    holy: [[.55, .33, .06], [1.8, 1.25, .40], [2.7, 2.5, 1.8], [.60, .54, .40]]
  };
  const v4 = Object.fromEntries(Object.entries(PAL).map(([k, a]) => [k, { u_deep: [...a[0], 1], u_mid: [...a[1], 1], u_hot: [...a[2], 1], u_rock: [...a[3], 1] }]));
  let P = null, PA = null;
  const prog = () => P || (P = root.VfxGL?.make({ frag: FRAG })), aur = () => PA || (PA = root.VfxGL?.make({ frag: FRAG_AURA }));
  const low = () => root.BattlePolish?.quality === 'low';
  function run(pr, g, o, pad, res) {
    if (!pr) return false; const s = o.s, F = { x: o.x, y: o.y }, H = o.h / s;
    return pr.draw(g, { t: o.t, s, caster: F, feet: F, target: F, pad: { l: H * pad[0], r: H * pad[0], t: H * pad[1], b: H * pad[2] }, mask: o.mask, res, vec4: v4[o.el] || v4.earth, u: { u_h: (o.h0 || o.h) / s, u_h1: H, u_seed: o.seed || 0 } });
  }
  root.EvolveGL = {
    /* SWAP: the ms at which the body is all light — change the picture then · LIFE: the whole effect */
    SWAP: 1500, LIFE: 3400, PAL, HEAD,   /* HEAD: the shared start of the shader (js/vfx-aid-gl.js builds on it) */
    ready: () => !!prog()?.ready(),
    prepareAura: () => !!aur()?.ready(),
    draw: (g, o) => run(prog(), g, o, [2.4, 2.3, 1.2], low() ? .7 : 1.25),
    aura: (g, o) => run(aur(), g, o, [1.25, 1.6, .65], low() ? .5 : .85)
  };
})(globalThis);
