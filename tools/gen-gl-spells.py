"""v98.1241 · build the WebGL spells that follow the pattern of the finished ones (Fireball · Ray of Frost · Call Lightning · Water Ball):
   CHARGE at the palm (lens collapsing · a flare with rays · the seal on the ground · motes drawn in) → RELEASE → DELIVERY (element-specific) → STRIKE (flash · rays · refraction) → the element's own burst → THE END.
   Every look hides its BEHIND parts behind the target (u_mask: behindW / farB) and changes with u_seed.
   python3 tools/gen-gl-spells.py  → js/vfx-{earth,holy,dark,arcane,heal}-gl.js
   The shared helpers (noise, seal, crystal prisms, sparkles) are taken from js/vfx-ice-ray-gl.js so every spell draws with the same tools. """
import os, re
ROOT = os.path.join(os.path.dirname(__file__), '..')
src = open(os.path.join(ROOT, 'js/vfx-ice-ray-gl.js')).read()
a = src.index("const FRAG = `") + len("const FRAG = `"); b = src.index("`;", a); ice = src[a:b]
PRE = ice[:ice.index("void main(){")]
PRE = PRE.replace("uniform float u_dist;uniform float u_t;uniform float u_hit;uniform float u_blastScale;", "uniform float u_dist;uniform float u_t;uniform float u_hit;uniform float u_blastScale;uniform float u_seed;")
# palette hooks: the seal and the prism take the element's colours
PRE = PRE.replace("return vec3(.25,.85,1.6)*(frame*.68+hexagram*1.20+accents*.56)+vec3(1.6,2.6,3.6)*(glyph*.89+nib*.62)+vec3(.04,.20,.52)*exp(-radial*.37);",
                  "return SEAL_A*(frame*.68+hexagram*1.20+accents*.56)+SEAL_B*(glyph*.89+nib*.62)+SEAL_C*exp(-radial*.37);")
PRE = PRE.replace("vec3 col=u<-.34?vec3(.34,.66,1.0):u<.34?vec3(.96,1.06,1.16):vec3(.16,.42,.84);\n col*=.84+.28*(.5+.5*sin(f*7.+seed*9.+u*2.));",
                  "vec3 col=u<-.34?CB_M:u<.34?CB_L:CB_D;\n col*=.84+.28*(.5+.5*sin(f*7.+seed*9.+u*2.));\n col+=CB_GLOW*pow(1.-abs(2.*fbm(vec3(x*.09,y*.14,seed))-1.),10.);")
PRE = PRE.replace(" col+=vec3(1.3,1.8,2.3)*(ridge*.7+bevel);\n return vec4(col,a);\n}\nfloat sparkle", " col+=CB_RIDGE*(ridge*.7+bevel);\n return vec4(col,a);\n}\nfloat sparkle")
assert "SEAL_A" in PRE and "CB_GLOW" in PRE and "CB_RIDGE" in PRE
PRE += '''
vec2 bez(vec2 a,vec2 b,vec2 c,float t){float u=1.-t;return u*u*a+2.*u*t*b+t*t*c;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 jv(vec2 a,vec2 b,float seed,float amp,float f){vec2 d=b-a;float L=length(d);vec2 nrm=vec2(-d.y,d.x)/max(L,.001);float i=floor(f*8.+.5);return a+d*f+nrm*(hash(seed+i*7.3)-.5)*2.*sin(f*3.14159)*amp*L;}
float jag(vec2 p,vec2 a,vec2 b,float seed,float amp){float best=1e5;vec2 prev=a;for(int i=1;i<=8;i++){float f=float(i)/8.;vec2 q=i==8?b:jv(a,b,seed,amp,f);best=min(best,segment(p,prev,q));prev=q;}return best;}
// distance to a quadratic curve a-b-c, and the curve parameter of the nearest point (in .y)
vec2 bezDist(vec2 p,vec2 a,vec2 b,vec2 c){float dmin=1e5,tt=0.;vec2 prev=a;for(int i=1;i<=10;i++){float f=float(i)/10.;vec2 pt=bez(a,b,c,f);vec2 d=pt-prev;float pr=clamp(dot(p-prev,d)/max(dot(d,d),.001),0.,1.);float dd=length(p-prev-d*pr);if(dd<dmin){dmin=dd;tt=(float(i-1)+pr)/10.;}prev=pt;}return vec2(dmin,tt);}
'''

HEAD = '''
void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size;
 float behindW=1.-texture2D(u_mask,v_uv).a*u_hasMask;
 float t=u_t,el=t-u_hit;
 float ch=sat((t-.18)/.48),charge=step(.18,t)*(1.-step(.90,t));
 vec2 caster=u_caster,target=u_target,floorAt=target+vec2(0.,141.);
 float farB=(px.y<floorAt.y)?behindW:1.;
 vec3 bg=texture2D(u_bg,v_uv).rgb,bg0=bg,sum=vec3(0.),wc=vec3(0.);float wa=0.;
 float size=sqrt(u_blastScale/.40),sk=size,sdd=u_seed*43.7;
 vec2 dir=normalize(target-caster+vec2(.0001,0.)),nor=vec2(-dir.y,dir.x);
 float far=step(60.,length(target-caster));
 if(t>=.64&&t<.90){   // the lens collapsing on the palm
  float phase=sat((t-.64)/.26),radius=mix(78.,2.,smoothstep(0.,1.,phase));
  vec2 delta=px-caster;float dist=length(delta);
  float envelope=smoothstep(0.,.12,phase)*(1.-smoothstep(.91,1.,phase));
  if(dist<radius+22.&&dist>.001){
   vec2 normal=delta/dist;float edge=(dist-radius)/(4.+radius*.065),rim=exp(-edge*edge);
   float interior=exp(-pow(abs(dist-radius*.72)/max(3.,radius*.40),2.));
   vec2 offset=vec2(normal.x,-normal.y)*(rim*12.+interior*4.)*envelope/u_size;
   bg=vec3(texture2D(u_bg,v_uv-offset*1.20).r,texture2D(u_bg,v_uv-offset).g,texture2D(u_bg,v_uv-offset*.77).b);
   float glint=pow(.5+.5*cos(2.*atan(normal.y,normal.x)+phase*2.7),3.),lip=exp(-abs(dist-radius)/1.55);
   sum+=envelope*(LENS1*rim+LENS2*lip*(.16+.84*glint));
  }
 }
 if(charge>.5){   // the flare with rays at the palm
  vec2 d=px-caster;float r=length(d),an=atan(d.y,d.x),fade=smoothstep(.18,.34,t);
  float rays=pow(sat(fbm(vec3(cos(an)*2.4,sin(an)*2.4,t*2.))*1.7-.3),2.);
  sum+=RAY*rays*exp(-r/(30.+ch*36.))*ch*fade*.85+CORE*bell(d/(8.+ch*9.))*fade;
 }
 float gathering=smoothstep(.18,.42,t)*(1.-smoothstep(.90,1.01,t));
 if(gathering>.001){   // the seal on the ground
  float r=72.+ch*12.;vec2 gc=caster+vec2(-64.*far,141.),gd=px-gc;
  if(abs(gd.x)<118.&&abs(gd.y)<62.){
   vec2 q=gd/vec2(1.,.34);
   if(length(q)<r+12.){vec2 s=vec2(.25,.25/.34);sum+=(seal(q+s,r,t)+seal(q-s,r,t)+seal(q+vec2(s.x,-s.y),r,t)+seal(q+vec2(-s.x,s.y),r,t))*.25*gathering*(gd.y<0.?behindW:1.);}
  }
 }
 if(charge>.5&&abs(px.x-caster.x)<113.&&px.y>caster.y-105.&&px.y<caster.y+115.){   // motes drawn in
  for(int k=0;k<30;k++){
   float fi=float(k),q=fract(t*1.5+hash(fi*7.)),angle=fi*2.399+q*.8,r=(1.-q)*86.;
   vec2 c=caster+vec2(cos(angle)*r,sin(angle)*r*.52+(1.-q)*38.);
   float radius=1.+hash(fi)*1.3;vec2 d=(px-c)/radius;
   float energy=sin(q*3.14159)*smoothstep(.18,.32,t)*(1.-smoothstep(.64,.78,t));
   sum+=MOTE*(exp(-dot(d,d)*1.4)+exp(-dot(d,d)*.13)*.18)*energy*.8;
  }
 }
 {vec2 cq=px-caster;float rel=t>=.90?exp(-(t-.90)*45.):0.,windup=smoothstep(.48,.86,t)*(1.-smoothstep(.89,.96,t));
  sum+=REL*(exp(-dot(cq,cq)/330.)+exp(-abs(cq.y)*.6-abs(cq.x)*.022)*.34)*(windup+rel)*.8;}
'''
STRIKE = '''
 if(el>=0.){   // the common strike: flash, an anamorphic streak, rays, a refractive ring, light on the scene
  vec2 c0=target+vec2(0.,6.*sk),rv=px-c0;float rr=length(rv),an=atan(rv.y,rv.x);
  vec2 q=(px-c0)/vec2(FLASHR*sk,FLASHR*.86*sk);
  float white=1.-smoothstep(.45,1.15,length(q)+(fbm(vec3(q*3.8,el*4.))-.5)*.4);
  sum+=FLASH*white*exp(-el*20.)+GLOW*bell(q*.6)*exp(-el*5.5);
  sum+=STREAK*exp(-abs(rv.y)/(3.*sk)-abs(rv.x)/(170.*sk))*exp(-el*6.5)*.8;
  float rays=pow(sat(fbm(vec3(cos(an)*2.8,sin(an)*2.8,floor(el*20.)*.7))*1.6-.25),2.);
  sum+=RAY*rays*exp(-rr/(140.*sk))*exp(-el*4.8)*.8;
  if(el<.6){
   float Rs=sk*(30.+190.*(1.-exp(-el*7.))),e2=(rr-Rs)/(sk*15.),pressure=exp(-e2*e2)*exp(-el*4.);
   vec2 nrm=rv/max(rr,1.);vec2 deflect=vec2(nrm.x,-nrm.y)*pressure*22.*sk/u_size;
   bg=vec3(texture2D(u_bg,v_uv-deflect*1.25).r,texture2D(u_bg,v_uv-deflect).g,texture2D(u_bg,v_uv-deflect*.75).b);
   sum+=GLOW*pressure*(.4+.6*pow(abs(dot(nrm,vec2(.81,-.58))),3.))*.6;
  }
  vec2 lq=(px-target-vec2(0.,40.*sk))/(vec2(320.,240.)*sk);
  float light=bell(lq)*(.8*exp(-el*5.)+.2*exp(-el*2.));
  bg=bg*(1.+BOUNCE*light);
 }
'''
TAIL = '''
 vec3 color=bg+sum;
 color=mix(color,wc+sum*.55,wa);
 color=color*(1.-mistA)+mistC;
 color=color/(vec3(1.)+max(color-bg0,0.)*.43);
 vec2 ed=min(v_uv,1.-v_uv)*u_size;color=mix(bg0,color,smoothstep(0.,110.,min(ed.x,ed.y)));
 gl_FragColor=vec4(color,1.);
}
'''
# a soft cloud of puffs (dust / smoke / mist): N puffs born around `base` between `from`..`from+spread`, drifting up/out — the code is inlined per spell
def puffs(n, base, t0, spread, life, w0, w1, rise, out, colA, colB, alpha, back='1.'):
    return f'''
 if(el>{t0}&&el<{t0}+{spread}+{life}+.9&&abs(px.x-target.x)<300.*sk&&px.y>target.y-280.*sk&&px.y<floorAt.y+50.*sk){{
  for(int k=0;k<{n};k++){{
   float fi=float(k),born={t0}+hash(fi+12.+sdd)*{spread},a=el-born,life={life}+hash(fi+27.)*.8;
   if(a<0.||a>life)continue;
   float ang=hash(fi+31.+sdd)*6.2832;
   vec2 c={base}+vec2(cos(ang)*{out}*sk*(.3+a),sin(ang)*{out}*.3*sk*(.3+a)-a*{rise}*sk);
   vec2 qq=(px-c)/(vec2({w0}+a*{w1},{w0}*.75+a*{w1}*.8)*sk);
   if(length(qq)<1.6){{
    float n=fbm(vec3(qq*2.1,fi*1.3-t*.4)),shape=1.-length(qq)+(n-.5)*.5;
    float o=smoothstep(-.1,.7,shape)*sin(a/life*3.14159)*{alpha}*(c.y<floorAt.y-4.?{back}:1.);
    mistC+=(1.-mistA)*o*mix({colA},{colB},n);mistA+=(1.-mistA)*o;
   }}
  }}
 }}'''

SPELLS = {}
# ======================================================================== EARTH
SPELLS['earth'] = dict(glob='EarthGL', HIT=1.15, LIFE=4200, pad="{ l: 440, r: 480, t: 400, b: 340 }",
 macros=dict(SEAL_A='vec3(1.5,.95,.35)', SEAL_B='vec3(2.6,1.8,.8)', SEAL_C='vec3(.45,.22,.05)', CB_L='vec3(.56,.46,.36)', CB_M='vec3(.38,.30,.22)', CB_D='vec3(.17,.13,.10)',
   CB_GLOW='vec3(1.3,.5,.1)', CB_RIDGE='vec3(.30,.23,.16)', LENS1='vec3(.35,.2,.08)', LENS2='vec3(2.2,1.5,.7)', RAY='vec3(3.6,2.2,.8)', CORE='vec3(6.,4.4,2.4)',
   MOTE='vec3(3.,2.,.8)', REL='vec3(4.6,3.,1.4)', FLASH='vec3(6.,4.6,2.8)', GLOW='vec3(1.4,.8,.3)', STREAK='vec3(3.,2.,1.)', FLASHR='95.', BOUNCE='vec3(.9,.55,.25)'),
 body='''
 float mistA=0.;vec3 mistC=vec3(0.);
 // DELIVERY: a glowing fissure races over the ground from the caster's feet to the target, stones hopping at its tip
 if(t>=.88&&el<2.6){
  vec2 g0=caster+vec2(0.,141.),g1=floorAt;vec2 gd=g1-g0;float L=length(gd);vec2 gdir=gd/max(L,1.),gn=vec2(-gdir.y,gdir.x);
  float f=sat((t-.88)/max(.05,u_hit-.88));
  float al=dot(px-g0,gdir),pe=dot(px-g0,gn)+(fbm(vec3(al*.045,3.,sdd))-.5)*16.*sk;
  float fade=1.-smoothstep(1.2,2.6,el);
  if(al>0.&&al<L*f+4.&&abs(pe)<24.*sk){
   float crack=exp(-pe*pe/(2.4*sk*sk+.6)),glow=exp(-abs(pe)/(7.*sk));
   bg*=1.-crack*.55*fade;sum+=vec3(2.6,1.2,.3)*(crack*.9+glow*.22)*fade*(.65+.35*sin(al*.2-t*22.));
  }
  if(el<0.){
   vec2 tip=g0+gd*f;
   for(int k=0;k<8;k++){float fk=float(k),a=fract(t*3.2+hash(fk+sdd));
    vec2 c=tip-gdir*a*46.*sk+gn*(hash(fk+3.)-.5)*28.*sk+vec2(0.,-sin(a*3.14159)*(18.+hash(fk+5.)*22.)*sk);
    vec4 r=crystalB(px,c,fk*1.3+a*6.,(7.+hash(fk+7.)*7.)*sk,(4.+hash(fk+8.)*3.)*sk,fk);wc=mix(wc,r.rgb,r.a);wa=max(wa,r.a);}
  }
 }
''' + STRIKE + '''
 if(el>=0.){
  float grow=1.-exp(-el*11.),sink=smoothstep(1.05,1.6,el);
  // cracks over the floor + a dust shock ring
  vec2 fp=(px-floorAt)/vec2(1.,.33);float fr=length(fp),fan=atan(fp.y,fp.x);
  float keep=1.-smoothstep(2.4,3.2,el);
  for(int k=0;k<9;k++){
   float kf=float(k),ang=kf*.698+hash(kf+sdd)*.5,R=(80.+hash(kf+3.+sdd)*120.)*sk*(1.-exp(-el*7.));
   vec2 e=vec2(cos(ang),sin(ang))*R;float d=jag(fp,vec2(0.),e,kf*4.+sdd,.25);
   bg*=1.-exp(-d*d/(3.*sk*sk+.5))*.5*keep*farB;sum+=vec3(2.,.9,.2)*exp(-d*d/(2.*sk*sk+.4))*exp(-el*1.4)*keep*farB*.7;
  }
  float Rd=sk*(40.+230.*(1.-exp(-el*4.)));
  float dust=exp(-pow((fr+(fbm(vec3(cos(fan)*2.,sin(fan)*2.,el))-.5)*30.*sk-Rd)/(22.*sk),2.))*exp(-el*1.8);
  bg=mix(bg,vec3(.55,.47,.36),dust*.6*farB);
  // the eruption: stone pillars burst out of the floor around the target, lean outward, then crumble
  if(abs(px.x-target.x)<340.*sk&&px.y>target.y-300.*sk&&px.y<floorAt.y+60.*sk){
   for(int k=0;k<10;k++){
    float j=float(k),hx=(hash(j+sdd*1.3)-.5)*2.,hy=(hash(j+5.+sdd)-.5)*2.;
    vec2 root=floorAt+vec2(hx*(60.+hash(j+9.)*80.)*sk,hy*30.*sk);
    float ang=hx*.55+(hash(j+11.+sdd)-.5)*.3;
    float len=(95.+hash(j+13.+sdd)*140.)*sk*grow*(1.-sink),wd=(28.+hash(j+15.)*22.)*sk;
    if(len>3.){vec4 r=crystalB(px,root,ang,len,wd,j);float bk=root.y<floorAt.y?behindW:1.;wc=mix(wc,r.rgb,r.a*bk);wa=max(wa,r.a*bk);}
   }
   for(int k=0;k<44;k++){   // chunks: the burst, then the crumble
    float fi=float(k);bool late=k>=22;
    float a=el-(late?1.1+hash(fi+9.)*.25:hash(fi+4.)*.04),life=.6+hash(fi+31.)*.7;
    if(a<0.||a>=life)continue;
    float ang=fi*2.39996+sdd,sp=(90.+hash(fi+21.)*260.)*sk*(late?.6:1.);
    vec2 vel=vec2(cos(ang)*sp,-(120.+hash(fi+8.)*300.)*sk*(late?.5:1.));
    vec2 c=floorAt+vec2(cos(ang)*20.*sk,-14.*sk)+vel*a+vec2(0.,.5*640.*sk*a*a);
    vec4 r=crystalB(px,c,fi*1.7+a*(5.+hash(fi)*8.),(10.+hash(fi+2.)*14.)*sk,(8.+hash(fi+3.)*7.)*sk,fi);
    float fd=1.-smoothstep(.7,1.,a/life);wc=mix(wc,r.rgb,r.a*fd);wa=max(wa,r.a*fd);
   }
  }
 }''' + puffs(16, 'floorAt', '0.', '.5', '1.2', '22.', '40.', '40.', '90.', 'vec3(.38,.32,.25)', 'vec3(.70,.62,.50)', '.42', 'behindW')
 + puffs(10, 'floorAt', '1.1', '.3', '1.0', '20.', '34.', '30.', '70.', 'vec3(.40,.34,.27)', 'vec3(.72,.64,.52)', '.38', 'behindW') + TAIL)

# ======================================================================== HOLY
SPELLS['holy'] = dict(glob='HolyGL', HIT=1.10, LIFE=3600, pad="{ l: 440, r: 480, t: 1150, b: 340 }",
 macros=dict(SEAL_A='vec3(2.,1.6,.6)', SEAL_B='vec3(3.2,2.8,1.6)', SEAL_C='vec3(.6,.42,.1)', CB_L='vec3(1.2,1.1,.8)', CB_M='vec3(.9,.75,.4)', CB_D='vec3(.6,.45,.2)',
   CB_GLOW='vec3(0.)', CB_RIDGE='vec3(1.6,1.4,.8)', LENS1='vec3(.4,.32,.12)', LENS2='vec3(2.6,2.2,1.2)', RAY='vec3(4.4,3.6,1.8)', CORE='vec3(7.,6.4,4.6)',
   MOTE='vec3(3.6,3.,1.6)', REL='vec3(5.,4.4,2.6)', FLASH='vec3(9.,8.4,6.4)', GLOW='vec3(1.8,1.5,.7)', STREAK='vec3(4.,3.6,2.4)', FLASHR='115.', BOUNCE='vec3(1.,.85,.45)'),
 body='''
 float mistA=0.;vec3 mistC=vec3(0.);
 // DELIVERY: the sky opens — a column of light comes down on the target, rings sliding down it, god rays
 float pk=smoothstep(.92,u_hit,t)*(1.-smoothstep(u_hit+.9,u_hit+1.45,t));
 if(pk>.001){
  float narrow=1.-.75*smoothstep(u_hit+.85,u_hit+1.4,t);
  float dx=px.x-target.x,w=(46.+8.*sin(t*9.))*sk*narrow,top=floorAt.y-1100.*sk;
  float desc=el<0.?mix(top,floorAt.y,smoothstep(.92,u_hit,t)):floorAt.y;
  if(px.y<desc+8.){
   float core=exp(-dx*dx/(w*w*.16)),glow=exp(-abs(dx)/(w*1.3)),haze=exp(-abs(dx)/(w*4.));
   float gr=pow(fbm(vec3(dx*.045,px.y*.008-t*1.8,1.)),3.)*2.2;
   float tipF=1.-smoothstep(desc-30.*sk,desc+8.,px.y);
   sum+=(vec3(7.,6.6,5.)*core+vec3(2.2,1.8,.8)*glow*(.6+.6*gr)+vec3(.5,.4,.15)*haze)*pk*tipF;
  }
  for(int k=0;k<4;k++){   // rings sliding down the column
   float kf=float(k),yy=mix(top,floorAt.y,fract(t*.9+kf/4.));
   vec2 rq=(px-vec2(target.x,yy))/vec2(w*1.7,w*1.7*.33);float rr=length(rq);
   sum+=vec3(3.,2.6,1.4)*exp(-pow((rr-1.)/.06,2.))*pk*.6*(px.y<yy?behindW:1.)*smoothstep(top,top+200.*sk,yy);
  }
 }
''' + STRIKE + '''
 if(el>=0.){
  vec2 c0=target+vec2(0.,6.*sk);
  // a cross-shaped flare
  vec2 cr=px-c0;sum+=vec3(5.,4.6,3.)*(exp(-abs(cr.x)/(2.5*sk)-abs(cr.y)/(110.*sk))+exp(-abs(cr.y)/(2.5*sk)-abs(cr.x)/(110.*sk)))*exp(-el*5.)*.8;
  // the halo seal turning under the target
  float hk=smoothstep(0.,.25,el)*(1.-smoothstep(1.5,2.2,el));
  vec2 gd=px-floorAt;if(abs(gd.x)<130.*sk&&abs(gd.y)<60.*sk){vec2 q=gd/vec2(1.,.34);float r=96.*sk;if(length(q)<r+12.){vec2 s=vec2(.25,.25/.34);sum+=(seal(q+s,r,t)+seal(q-s,r,t))*.5*hk*farB;}}
  // feathers drifting down, sparkles rising
  for(int k=0;k<16;k++){
   float fi=float(k),a=el-hash(fi+3.)*.4,life=1.4+hash(fi+5.)*.8;if(a<0.||a>life)continue;
   vec2 c=target+vec2((hash(fi+sdd)-.5)*220.*sk+sin(a*3.+fi)*16.*sk,-(160.+hash(fi+9.)*80.)*sk+a*70.*sk);
   vec2 fq=rot(sin(a*4.+fi)*.8)*(px-c);fq/=vec2(3.2,9.)*sk;
   float fe=exp(-dot(fq,fq))*(1.-a/life);
   float bk=hash(fi+44.)<.5?behindW:1.;
   wc=mix(wc,vec3(1.5,1.45,1.25),fe*.9*bk);wa=max(wa,fe*.9*bk);
  }
  for(int k=0;k<40;k++){
   float fi=float(k),a=el-hash(fi+60.)*.9,life=.9+hash(fi+61.)*.8;if(a<0.||a>life)continue;
   vec2 c=floorAt+vec2((hash(fi+62.+sdd)-.5)*200.*sk,-a*(90.+hash(fi+63.)*90.)*sk-hash(fi+64.)*40.*sk);
   sum+=vec3(3.4,3.,1.6)*sparkle(px,c,1.6+hash(fi+65.)*1.4)*(1.-a/life)*(.5+.5*sin(t*14.+fi*3.))*.8;
  }
  // the column dissolves upward at the end in a shower of light
  if(el>.9&&el<2.2){for(int k=0;k<24;k++){float fi=float(k),a=el-.9-hash(fi+70.)*.4;if(a<0.||a>1.)continue;
   vec2 c=vec2(target.x+(hash(fi+71.)-.5)*60.*sk,floorAt.y-(hash(fi+72.)*240.+a*260.)*sk);sum+=vec3(3.6,3.2,1.8)*sparkle(px,c,1.8)*(1.-a)*.8;}}
 }''' + TAIL)

# ======================================================================== DARK
SPELLS['dark'] = dict(glob='DarkGL', HIT=1.25, LIFE=4200, pad="{ l: 440, r: 480, t: 420, b: 340 }",
 macros=dict(SEAL_A='vec3(.9,.3,1.6)', SEAL_B='vec3(1.8,.7,2.6)', SEAL_C='vec3(.25,.04,.4)', CB_L='vec3(.42,.2,.62)', CB_M='vec3(.18,.07,.3)', CB_D='vec3(.05,.02,.09)',
   CB_GLOW='vec3(1.2,.2,1.8)', CB_RIDGE='vec3(1.0,.35,1.6)', LENS1='vec3(.25,.05,.35)', LENS2='vec3(1.6,.6,2.4)', RAY='vec3(2.4,.8,3.6)', CORE='vec3(4.,2.4,5.4)',
   MOTE='vec3(2.2,.8,3.4)', REL='vec3(3.4,1.4,4.6)', FLASH='vec3(4.6,2.8,6.4)', GLOW='vec3(.9,.25,1.4)', STREAK='vec3(2.6,1.,3.6)', FLASHR='85.', BOUNCE='vec3(.4,.1,.7)'),
 body='''
 float mistA=0.;vec3 mistC=vec3(0.);
 if(charge>.5){   // the darkness gathering: the picture around the palm turns and dims
  vec2 d=px-caster;float r=length(d),R=40.+ch*50.;
  if(r<R*1.5){float tw=ch*2.4*exp(-r/(R*.5));vec2 dd=rot(tw)*d;bg=texture2D(u_bg,v_uv+(dd-d)*vec2(1.,-1.)/u_size).rgb;bg*=1.-.6*ch*exp(-r*r/(R*R*.3));}
 }
 // DELIVERY: a black orb ringed with violet, bending the scene around it, trailing smoke and tendrils
 if(t>=.90&&t<u_hit+.05){
  float f=sat((t-.90)/max(.05,u_hit-.90)),age=t-.90,gone=1.-smoothstep(u_hit-.01,u_hit+.05,t);
  vec2 center=mix(caster,target,f),rel=px-center;float Rb=40.*sk,lq=length(rel)/Rb;
  if(lq<2.2){
   vec2 nrm=rel/max(length(rel),1.);float lens=exp(-pow((lq-1.15)/.35,2.))*14.+(lq<1.?10.*lq:0.);
   bg=texture2D(u_bg,v_uv+nrm*vec2(1.,-1.)*lens/u_size*gone).rgb;
   float body=1.-smoothstep(.86,1.02,lq+(fbm(vec3(rel*.06,age*6.))-.5)*.25);
   wc=mix(wc,vec3(.02,0.,.04)+vec3(.3,.05,.5)*pow(fbm(vec3(rel*.05,age*3.)),3.),body*gone);wa=max(wa,body*gone);
   sum+=vec3(1.6,.5,2.6)*exp(-pow((lq-1.)/.08,2.))*gone*(.6+.4*fbm(vec3(rel*.1,age*8.)))+vec3(.5,.1,.9)*exp(-pow(max(0.,lq-1.),2.)*3.)*gone*.6;
  }
  float bk=dot(-rel,dir),sd2=dot(rel,nor);
  if(bk>0.&&bk<300.*sk&&abs(sd2)<90.*sk){
   float k=bk/(300.*sk),n=fbm(vec3(bk*.035-age*9.,sd2*.06,age*.7));
   float sm=exp(-pow(sd2/((24.+60.*k)*sk),2.))*(1.-k)*smoothstep(.35,.72,n);
   mistC+=(1.-mistA)*sm*.55*vec3(.12,.04,.18);mistA+=(1.-mistA)*sm*.55*gone;
   for(int i=0;i<4;i++){float j=float(i),yy=(j-1.5)*12.*sk*(1.+k*2.)+sin(bk*.05-age*30.+j*2.)*10.*sk*k;sum+=vec3(1.,.3,1.6)*exp(-pow((sd2-yy)/(1.2*sk+k*2.),2.))*(1.-k)*gone*.5;}
  }
 }
 if(el>=0.&&el<.14){   // implosion: everything is pulled in for a breath before the burst
  vec2 rv=px-target;float rr=length(rv);float pull=exp(-rr/(160.*sk))*sin(el/.14*3.14159)*18.;
  bg=texture2D(u_bg,v_uv+rv/max(rr,1.)*vec2(1.,-1.)*pull*sk/u_size).rgb*(1.-.4*sin(el/.14*3.14159));
 }
''' + STRIKE + '''
 if(el>=0.){
  float grow=1.-exp(-el*10.),back=smoothstep(1.05,1.6,el);
  // the shadow pool spreading under the target, the scene going dim around it
  vec2 fp=(px-floorAt)/vec2(1.,.33);float fr=length(fp),Rp=(60.+170.*(1.-exp(-el*4.)))*sk*(1.-.4*back);
  float pool=1.-smoothstep(.75,1.,fr/(Rp*(1.+.35*(fbm(vec3(px*.02,el*.4))-.5))));
  bg*=1.-pool*.7*farB;sum+=vec3(.8,.2,1.4)*exp(-pow((fr/Rp-.92)/.06,2.))*farB*.6*(1.-back);
  vec2 vq=(px-target)/(vec2(260.,210.)*sk);bg*=1.-.45*exp(-dot(vq,vq))*exp(-el*.6)*(1.-smoothstep(2.,3.,el));
  // claws of shadow tear out of the floor, curl, and sink back at the end
  if(abs(px.x-target.x)<340.*sk&&px.y>target.y-320.*sk&&px.y<floorAt.y+50.*sk){
   for(int k=0;k<10;k++){
    float j=float(k),sd=(hash(j+sdd*1.7+3.)-.5)*2.,side=sign(sd+.0001);
    vec2 root=floorAt+vec2(sd*(30.+hash(j+5.)*60.)*sk,(hash(j+7.)-.5)*30.*sk);
    float H=(110.+hash(j+9.+sdd)*150.)*sk*grow*(1.-back),reach=(30.+hash(j+11.)*80.)*sk;
    if(H<4.)continue;
    vec2 p1=root+vec2(side*reach*.2,-H*.9),p2=root+vec2(side*reach,-H*1.05);
    vec2 bd=bezDist(px,root,p1,p2);float wdk=mix(16.,1.5,pow(bd.y,.7))*sk;
    float e=bd.x/wdk;if(e<1.2){
     float a2=(1.-smoothstep(.8,1.,e));float bk=root.y<floorAt.y?behindW:1.;
     vec3 col=mix(vec3(.04,.01,.07),vec3(.2,.06,.32),bd.y)+vec3(1.5,.45,2.4)*exp(-pow((e-.85)/.1,2.));
     wc=mix(wc,col,a2*.95*bk);wa=max(wa,a2*.95*bk);
    }
   }
  }
  for(int k=0;k<36;k++){   // violet sparks thrown out
   float fi=float(k),a=el-hash(fi+4.)*.05,life=.3+hash(fi+31.)*.7;if(a<0.||a>=life)continue;
   float ang=fi*2.39996+sdd,sp=(150.+hash(fi+21.)*360.)*sk;vec2 vel=vec2(cos(ang),sin(ang)*.7-.3)*sp;
   vec2 c=target+vel*(1.-exp(-a*3.))/3.+vec2(0.,90.*sk*a*a);
   sum+=vec3(2.,.6,3.)*sparkle(px,c,1.4+hash(fi)*1.2)*(1.-a/life)*.8;
  }
 }''' + puffs(16, 'floorAt', '0.', '.5', '1.4', '24.', '40.', '60.', '70.', 'vec3(.06,.02,.09)', 'vec3(.20,.10,.28)', '.5', 'behindW')
 + puffs(10, 'floorAt', '1.1', '.4', '1.2', '16.', '26.', '90.', '40.', 'vec3(.10,.04,.15)', 'vec3(.30,.16,.40)', '.4', 'behindW') + TAIL)

# ======================================================================== ARCANE
SPELLS['arcane'] = dict(glob='ArcaneGL', HIT=1.15, LIFE=3800, pad="{ l: 440, r: 480, t: 420, b: 340 }",
 macros=dict(SEAL_A='vec3(1.6,.6,2.2)', SEAL_B='vec3(2.6,1.6,3.6)', SEAL_C='vec3(.35,.08,.5)', CB_L='vec3(1.05,.8,1.25)', CB_M='vec3(.62,.36,.95)', CB_D='vec3(.28,.12,.55)',
   CB_GLOW='vec3(0.)', CB_RIDGE='vec3(1.6,1.1,2.2)', LENS1='vec3(.3,.1,.4)', LENS2='vec3(2.,1.2,2.8)', RAY='vec3(3.6,2.,5.)', CORE='vec3(6.,4.6,7.)',
   MOTE='vec3(2.8,1.6,4.)', REL='vec3(4.4,2.8,5.6)', FLASH='vec3(8.,6.,10.)', GLOW='vec3(1.4,.6,2.)', STREAK='vec3(3.6,2.4,5.)', FLASHR='100.', BOUNCE='vec3(.7,.4,1.1)'),
 body='''
 float mistA=0.;vec3 mistC=vec3(0.);
 if(charge>.5){   // rune rings turning around the palm
  for(int k=0;k<3;k++){
   float kf=float(k),tilt=.3+kf*.25,spin=t*(1.4+kf*.7)*(mod(kf,2.)<.5?1.:-1.);
   vec2 q=rot(kf*1.1)*(px-caster);q.y/=tilt;float rr=length(q),R=(26.+kf*12.)*(.4+ch*.8);
   float an=atan(q.y,q.x)+spin,tick=step(.55,fract(an*24./6.2832));
   sum+=vec3(2.,1.1,3.)*exp(-pow((rr-R)/1.4,2.))*(.4+.6*tick)*ch*smoothstep(.18,.34,t)*(q.y<0.?.6:1.);
  }
 }
 // DELIVERY: three homing missiles of light on curving paths, arriving one after another
 if(t>=.90&&el<.15){
  for(int k=0;k<3;k++){
   float kf=float(k),f=sat((t-.90-kf*.05)/max(.05,u_hit-1.0)),side=(kf-1.)*1.2+(hash(kf+sdd)-.5)*.5;
   vec2 p1=mix(caster,target,.45)+nor*side*90.*sk+vec2(0.,-60.*sk);
   if(f<=0.||f>=1.)continue;
   vec2 head=bez(caster,p1,target,f);
   vec2 bd=bezDist(px,caster,p1,target);
   float tail=sat(1.-(f-bd.y)/.35)*step(bd.y,f);
   sum+=vec3(2.,1.,3.)*exp(-bd.x*bd.x/(5.*sk*sk+1.))*tail*.8+vec3(.8,.4,1.4)*exp(-bd.x/(10.*sk))*tail*.4;
   sum+=vec3(6.,4.6,8.)*sparkle(px,head,6.*sk+1.)+vec3(2.,1.,3.)*bell((px-head)/(26.*sk));
  }
 }
''' + STRIKE + '''
 if(el>=0.){
  vec2 c0=target+vec2(0.,6.*sk);
  float collapse=smoothstep(1.,1.35,el);
  // tilted rune rings expanding out of the strike, then collapsing back into a last pop
  for(int k=0;k<3;k++){
   float kf=float(k),tilt=.34+kf*.14;vec2 q=rot((kf-1.)*.45+sdd)*(px-c0);q.y/=tilt;
   float R=(70.+kf*45.)*sk*(1.-exp(-el*(6.-kf)))*(1.-.92*collapse);float rr=length(q);
   float an=atan(q.y,q.x)+el*(1.2-kf*.4),tick=step(.5,fract(an*30./6.2832));
   float ring=exp(-pow((rr-R)/(2.2*sk+.4),2.))*(.45+.55*tick)+exp(-pow((rr-R*.9)/(1.2*sk+.3),2.))*.4;
   sum+=vec3(2.4,1.4,3.6)*ring*(1.-smoothstep(1.6,2.4,el))*(q.y<0.?behindW:1.);
  }
  sum+=vec3(7.,5.,9.)*sparkle(px,c0,14.*sk)*exp(-pow((el-1.36)/.06,2.))*1.2;
  // a hexagram under the target
  vec2 gd=px-floorAt;if(abs(gd.x)<130.*sk&&abs(gd.y)<60.*sk){vec2 q=gd/vec2(1.,.34);float r=90.*sk;if(length(q)<r+12.){vec2 s=vec2(.25,.25/.34);sum+=(seal(q+s,r,t)+seal(q-s,r,t))*.5*smoothstep(0.,.2,el)*(1.-smoothstep(1.5,2.3,el))*farB;}}
  // shards of crystal light thrown out, sparkles spiralling up
  if(el<1.6){for(int k=0;k<22;k++){float fi=float(k),a=el-hash(fi+4.)*.03,life=.5+hash(fi+31.)*.8;if(a<0.||a>=life)continue;
   float ang=fi*2.39996+sdd,sp=(140.+hash(fi+21.)*320.)*sk;vec2 vel=vec2(cos(ang),sin(ang)*.7-.25)*sp;
   vec2 c=c0+vel*(1.-exp(-a*2.6))/2.6+vec2(0.,.5*300.*sk*a*a);
   vec4 s=crystalB(px,c,fi*1.7+a*7.,(8.+hash(fi+2.)*10.)*sk,(3.+hash(fi+3.)*2.6)*sk,fi);float fd=1.-a/life*.6;wc=mix(wc,s.rgb,s.a*fd);wa=max(wa,s.a*fd);}}
  for(int k=0;k<36;k++){float fi=float(k),a=el-hash(fi+60.)*1.2,life=.9+hash(fi+61.)*.6;if(a<0.||a>life)continue;
   float ph=fi*2.4+a*6.;vec2 c=c0+vec2(cos(ph)*(30.+a*60.)*sk,-a*(80.+hash(fi+62.)*80.)*sk+sin(ph)*10.*sk);
   sum+=vec3(3.,2.,4.4)*sparkle(px,c,1.5+hash(fi+63.))*(1.-a/life)*.8*(sin(ph)<0.?behindW:1.);}
 }''' + TAIL)

# ======================================================================== HEAL
SPELLS['heal'] = dict(glob='HealGL', HIT=1.05, LIFE=3400, pad="{ l: 400, r: 420, t: 400, b: 340 }", allowSelf=True,
 macros=dict(SEAL_A='vec3(.5,1.6,.7)', SEAL_B='vec3(1.8,3.,1.6)', SEAL_C='vec3(.08,.35,.12)', CB_L='vec3(1.,1.2,1.)', CB_M='vec3(.6,1.,.6)', CB_D='vec3(.3,.6,.3)',
   CB_GLOW='vec3(0.)', CB_RIDGE='vec3(1.,1.6,1.)', LENS1='vec3(.12,.3,.12)', LENS2='vec3(1.4,2.6,1.4)', RAY='vec3(2.4,4.,1.8)', CORE='vec3(5.,7.,4.4)',
   MOTE='vec3(2.,3.6,1.6)', REL='vec3(3.4,5.,2.8)', FLASH='vec3(3.6,5.2,3.4)', GLOW='vec3(.6,1.4,.6)', STREAK='vec3(2.,3.4,1.8)', FLASHR='80.', BOUNCE='vec3(.4,.9,.45)'),
 body='''
 float mistA=0.;vec3 mistC=vec3(0.);
 // DELIVERY (only when the healer is someone else): a soft orb of light arcs over to the target
 if(far>.5&&t>=.90&&t<u_hit+.03){
  float f=sat((t-.90)/max(.05,u_hit-.90));vec2 p1=mix(caster,target,.5)+vec2(0.,-110.*sk),head=bez(caster,p1,target,f);
  vec2 bd=bezDist(px,caster,p1,target);float tail=sat(1.-(f-bd.y)/.3)*step(bd.y,f);
  sum+=vec3(1.2,2.4,1.)*exp(-bd.x*bd.x/(14.*sk*sk+1.))*tail*.6+vec3(4.,6.,3.6)*bell((px-head)/(14.*sk+2.))+vec3(1.,2.,.9)*bell((px-head)/(40.*sk+2.))*.6;
 }
''' + STRIKE + '''
 if(el>=0.){
  float k=smoothstep(0.,.2,el)*(1.-smoothstep(1.6,2.3,el));
  // a ring of light on the ground, a soft column, rings rising around the body
  vec2 gd=px-floorAt;if(abs(gd.x)<130.*sk&&abs(gd.y)<60.*sk){vec2 q=gd/vec2(1.,.34);float r=88.*sk;if(length(q)<r+12.){vec2 s=vec2(.25,.25/.34);sum+=(seal(q+s,r,t)+seal(q-s,r,t))*.5*k*farB;}}
  float dx=px.x-target.x;if(px.y<floorAt.y+6.&&px.y>floorAt.y-300.*sk)sum+=vec3(.7,1.6,.7)*exp(-dx*dx/(1800.*sk*sk))*k*.6*smoothstep(floorAt.y-300.*sk,floorAt.y-60.*sk,px.y);
  for(int i=0;i<5;i++){
   float fi=float(i),u=fract(el*.7+fi/5.),yy=floorAt.y-u*230.*sk;
   vec2 rq=(px-vec2(target.x,yy))/(vec2(58.,19.)*sk*(1.-u*.35));float rr=length(rq);
   sum+=vec3(1.4,3.,1.3)*exp(-pow((rr-1.)/.07,2.))*sin(u*3.14159)*k*(px.y<yy?behindW:1.);
  }
  // little crosses of light floating up, sparkles
  for(int i=0;i<12;i++){
   float fi=float(i),a=el-hash(fi+3.)*.8,life=1.+hash(fi+5.)*.6;if(a<0.||a>life)continue;
   vec2 c=target+vec2((hash(fi+sdd)-.5)*150.*sk+sin(a*3.+fi)*10.*sk,(40.-a*110.-hash(fi+9.)*40.)*sk);
   vec2 q=abs(px-c)/sk;float s=4.+hash(fi+11.)*3.;
   float plus=max(step(q.x,1.4)*step(q.y,s),step(q.y,1.4)*step(q.x,s));
   float o=plus*(1.-a/life)*(hash(fi+44.)<.5?behindW:1.);
   wc=mix(wc,vec3(1.4,2.4,1.3),o*.9);wa=max(wa,o*.9);sum+=vec3(.6,1.4,.6)*bell((px-c)/(10.*sk))*(1.-a/life)*.5;
  }
  for(int i=0;i<34;i++){float fi=float(i),a=el-hash(fi+60.)*1.1,life=.8+hash(fi+61.)*.7;if(a<0.||a>life)continue;
   float ph=fi*2.4+a*5.;vec2 c=vec2(target.x+cos(ph)*(36.+hash(fi+62.)*20.)*sk,floorAt.y-a*(150.+hash(fi+63.)*80.)*sk);
   sum+=vec3(2.,3.6,1.8)*sparkle(px,c,1.5)*(1.-a/life)*.8*(sin(ph)<0.?behindW:1.);}
 }''' + TAIL)

JS = '''/* v98.1241 · {NAME} GL — built by tools/gen-gl-spells.py on the pattern of the finished WebGL spells (charge · lens · flare · seal → delivery → strike: flash, rays, refraction → the element's own burst → the end).
   The target hides the parts of the effect that are behind it (u_mask), every cast differs a little (u_seed). Sound: assets/audio/sfx/vfx/{SND}.mp3 (tools/synth-vfx-sounds.py) on the same clock.
   {GLOB}.draw(g, e, t01, p, a, cw) · TIMING = {{life, hit}} ms */
(function (root) {{
  'use strict';
  const FRAG = `{FRAG}`;
  const HIT = {HIT}, LIFE = {LIFE}, SIZE = .40, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  let P = null;
  const prog = () => P || (P = root.VfxGL?.make({{ frag: FRAG }}));
  function draw(g, e, t01, p, a, cw) {{
    const pr = prog(); if (!pr) return false; a = a || p;{SELFCHECK}
    const low = root.BattlePolish?.quality === 'low', s = cw / 217, t = clamp(t01) * LIFE / 1000;
    const C = {{ x: a.x, y: a.y - cw * .65 }}, T = {{ x: p.x, y: p.y - cw * .65 }};
    return pr.draw(g, {{ t, s, caster: C, target: T, pad: {PAD}, mask: e.maskCv, res: low ? .8 : 1.5, u: {{ u_hit: HIT, u_blastScale: SIZE * (e.scale || 1), u_seed: (((e.seed || 7) * 0.6180339) % 1 + 1) % 1 }} }});
  }}
  root.{GLOB} = {{ draw, ready: () => !!prog()?.ready(), TIMING: {{ life: LIFE, hit: Math.round(HIT * 1000) }} }};
}})(globalThis);
'''
for name, d in SPELLS.items():
    body = PRE + HEAD + d['body']
    defs = ''.join(f'#define {k} {v}\n' for k, v in d['macros'].items())
    frag = body.replace("precision highp float;\n", "precision highp float;\n" + defs, 1)
    assert '`' not in frag and '${' not in frag
    sc = '' if d.get('allowSelf') else ''
    out = JS.format(NAME=name.upper(), SND=name, GLOB=d['glob'], FRAG=frag, HIT=f"{d['HIT']:.2f}", LIFE=d['LIFE'], PAD=d['pad'], SELFCHECK=sc)
    open(os.path.join(ROOT, f'js/vfx-{name}-gl.js'), 'w').write(out)
    print('wrote', name, len(frag))
