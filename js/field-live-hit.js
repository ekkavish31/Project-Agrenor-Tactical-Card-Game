/* WHAT A SPELL DOES TO THE PLACE (every element, levels 1–5, and the people's own moves) — for the live 3D battle field (js/field-live-gl.js).
   The user's rule (23 Dec 2026): an effect may go on covering people, but ground that stands higher than the target's (a rock, a cliff on the next cell) stops it;
   the blocked place answers instead, for a moment only: the light of the spell on its surface, what the element does to stone (flames lick it, frost creeps, water runs down, light cracks it …), sparks, chips and dust. Nothing stays behind.
     impact(X)            made once by live()
       .wrap(g, fx, t, draw, rest)  js/town-battle.js draws its effects through this: draw([e]) one by one, each cut by the ground round its own target and by the fighters who stand before it; rest = [{of, draw}] charges, sparks and bolts, of = the fighter they belong to
     A new element = one line in ELEMENT (and in OWN for a person's move); no other code.
       .tick()                true while the surface has to be painted again (js/field-live-gl.js scene())
       .surf                  the pass that paints light, heat and flames on the finished picture of the place; people are drawn over it later
   The damage and the cells of a spell are the rules' business and do not change here. */
import { stand, ROOTS } from './field-live-stand.js?v=v98.1734';
export function impact({ THREE, RR, L, u, quad, show, cam, floorAt, CELL, LV, R, size, rock }) {
  const N = 2 * R + 3, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) };
  const LEVEL = { 1: { reach: 1.9, k: .45, high: .8, wide: .6, end: .35, big: .7 }, 2: { reach: 2.5, k: .7, high: 1, wide: .7, end: .5, big: .85 }, 3: { reach: 3.4, k: 1, high: 1.2, wide: .8, end: .75, big: 1 }, 4: { reach: 4.2, k: 1.25, high: 1.8, wide: 1.2, end: 1.2, big: 1.25 }, 5: { reach: 5.2, k: 1.5, high: 2.3, wide: 1.5, end: 1.5, big: 1.55 } };
  /* how each element answers on stone. how: 0 flames climb · 1 frost creeps and thaws · 2 water darkens it and runs down · 3 cracks of light · 4 scoured, fresh stone shows · 5 a soft glow rises · 6 shadow eats the light
     light = colour of its light on the place · p = dark, middle, hot colour · spark = first and last colour · fall = pull on the sparks (below 0 they rise) · n = share of sparks, chips, dust */
  const ELEMENT = {
    fire: { how: 0, light: [6.4, 2.3, .42], p: [[.34, .02, .002], [1.5, .24, .015], [2.7, 1.55, .42]], spark: [[1, .66, .18], [1, .30, .02]], fall: 3.4, n: [1.35, 1, 1] },
    blackfire: { how: 0, light: [2.6, .55, 3.6], p: [[.05, .004, .08], [.60, .10, 1.1], [1.7, .34, .60]], spark: [[.66, .34, 1], [1, .16, .10]], fall: 3.4, n: [1.35, 1, 1] },
    ice: { how: 1, light: [1.5, 3.3, 5.2], p: [[.10, .22, .38], [.36, .78, 1.2], [1.3, 1.8, 2.2]], spark: [[.86, .97, 1], [.40, .74, 1]], fall: 5, n: [1.2, .7, .7] },
    water: { how: 2, light: [.7, 2.1, 3.8], p: [[.02, .08, .16], [.12, .48, .9], [.9, 1.5, 1.9]], spark: [[.80, .95, 1], [.28, .62, .92]], fall: 9, n: [1.7, .45, .35] },
    lightning: { how: 3, light: [3.4, 3.9, 6.6], p: [[.10, .12, .4], [.7, .85, 2.2], [2.2, 2.3, 2.8]], spark: [[.94, .96, 1], [.46, .54, 1]], fall: 2.4, n: [1.5, 1.1, .8] },
    wind: { how: 4, light: [.9, 1.5, 1.2], p: [[.05, .10, .08], [.5, .8, .66], [1.2, 1.6, 1.4]], spark: [[.90, 1, .94], [.62, .86, .76]], fall: .6, n: [.7, 1.2, 1.8] },
    earth: { how: 4, light: [2.3, 1.35, .5], p: [[.16, .08, .03], [.9, .5, .16], [1.7, 1.15, .5]], spark: [[1, .80, .44], [.70, .44, .20]], fall: 7, n: [.6, 1.9, 1.9] },
    arcane: { how: 3, light: [3.9, 1.7, 5.4], p: [[.22, .04, .36], [1.1, .34, 1.7], [2.3, 1.5, 2.7]], spark: [[1, .80, 1], [.70, .30, 1]], fall: -.8, n: [1.3, .8, .6] },
    holy: { how: 5, light: [5.2, 4.3, 2.3], p: [[.34, .24, .08], [1.4, 1.05, .42], [2.5, 2.2, 1.5]], spark: [[1, .97, .80], [1, .80, .36]], fall: -1.6, n: [1.3, .5, .5] },
    dark: { how: 6, light: [1.5, .5, 2.8], p: [[.02, .004, .04], [.42, .10, .85], [1.2, .55, 2]], spark: [[.82, .54, 1], [.36, .10, .66]], fall: -.7, n: [1, .8, .9] },
    nature: { how: 5, light: [1.7, 3.4, .7], p: [[.06, .16, .02], [.42, .95, .14], [1.3, 1.9, .6]], spark: [[.90, 1, .52], [.40, .80, .18]], fall: .9, n: [1.1, .8, .8] },
    chaos: { how: 3, light: [4.6, 1.1, 3.1], p: [[.34, .02, .20], [1.6, .20, .95], [2.6, 1.2, 2]], spark: [[1, .74, .94], [1, .20, .62]], fall: 0, n: [1.4, 1.1, .8] },
    steel: { how: 4, light: [3.2, 2.6, 1.5], p: [[.2, .13, .05], [1.1, .8, .34], [2.2, 1.9, 1.3]], spark: [[1, .94, .70], [1, .60, .20]], fall: 5, n: [1.2, 1.3, 1.1] }
  };
  /* the people's own moves: [element, level of the answer] (js/vfx-sig-gl.js, js/vfx-ally-gl.js) */
  const OWN = { sigLightM: ['steel', 2], sigHeavyM: ['steel', 4], sigLightF: ['holy', 2], sigHeavyF: ['holy', 4], allyTwin: ['steel', 1], allyAxe: ['earth', 3], allyAim: ['steel', 2], allyShade: ['dark', 2], allySnare: ['nature', 2] };
  const kindOf = e => { const o = OWN[e.kind], el = ELEMENT[o ? o[0] : e.black ? 'blackfire' : e.kind]; return el && { el, F: LEVEL[o ? o[1] : e.level || 2] || LEVEL[2] } };
  Object.assign(u, { hit: { value: new THREE.Vector4() }, lev: { value: new THREE.Vector4(1, 3, 1, 1.2) }, col: { value: new THREE.Vector4() }, spread: { value: 0 }, how: { value: 0 }, lc: { value: new THREE.Vector3() }, p0: { value: new THREE.Vector3() }, p1: { value: new THREE.Vector3() }, p2: { value: new THREE.Vector3() }, rt: { value: Array.from({ length: ROOTS }, () => new THREE.Vector4()) }, rn: { value: 0 }, ppl: { value: null }, pb: { value: 0 }, own: { value: 0 } });
  const COMMON = `uniform vec4 hit,lev,col;uniform float spread,how;uniform vec3 lc,p0,p1,p2;
    float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float fbm(vec3 p){return n3(p)*.55+n3(p*2.03+5.3)*.29+n3(p*4.1+17.)*.16;}
    float fl(vec2 p){vec2 c=floor(p/${CELL}+.5);vec4 q=texture2D(lvl,(c+${(R + 1.5).toFixed(1)})/${N.toFixed(1)});return q.r+dot(q.ba,p-c*${CELL});}
    /* 1 = the way from the spell to this point is open, 0 = higher ground lies between */
    float open(vec3 w,float h,float soft){vec3 a=vec3(hit.x,hit.y+h,hit.z),d=w-a;float m=-9.;for(int i=1;i<14;i++){float k=float(i)/14.;vec3 p=a+d*k;if(length((w-p).xz)<.75)break;m=max(m,fl(p.xz)-p.y);}return 1.-smoothstep(-.02-soft*.3,.22+soft,m);}
    /* this is higher ground or a stone that belongs to it, not grass or a thing on the same level */
    float tall(vec3 w){float m=max(fl(w.xz),max(max(fl(w.xz+vec2(.5,0.)),fl(w.xz-vec2(.5,0.))),max(fl(w.xz+vec2(0.,.5)),fl(w.xz-vec2(0.,.5)))));return smoothstep(.15,.3,m-hit.y);}
    uniform vec4 rt[${ROOTS}];uniform int rn;uniform float own;
    vec3 pal(float k){return k<.45?mix(p0,p1,k/.45):mix(p1,p2,(k-.45)/.55);}`;
  /* the picture of the place with the light of the spell on it */
  const surf = quad(COMMON + `
    vec3 nrm(vec3 w){vec2 x=vec2(px.x*2.,0.),y=vec2(0.,px.y*2.);vec3 a=place(v+x)-w,b=w-place(v-x),c=place(v+y)-w,e=w-place(v-y);vec3 s=dot(a,a)<dot(b,b)?a:b,t=dot(c,c)<dot(e,e)?c:e;return normalize(cross(s,t));}
    void main(){vec3 c0=texture2D(fin,v).rgb,w=place(v),to=w-hit.xyz;float r=length(to.xz),a=hit.w,reach=lev.y;
      if(r>reach*2.2||a<0.){gl_FragColor=vec4(c0,1.);return;}
      vec3 n=nrm(w),lp=vec3(hit.x,hit.y+lev.w,hit.z),l=lp-w;float dl=length(l);l/=dl;
      float flick=.86+.14*sin(a*31.)*sin(a*17.+2.),burn=1.-smoothstep(lev.z*.55,lev.z+.55,a),I=(exp(-a*3.2)*1.5+.62*burn*flick)*lev.x;
      float vis=open(w+n*.14+vec3(n3(w*4.)-.5,0.,n3(w*4.+9.)-.5)*.3,lev.w,.45),face=smoothstep(-.12,.75,dot(n,l));
      float fall=1./(1.+pow(dl/(reach*.72),2.4))*(1.-smoothstep(reach*1.3,reach*2.2,r));
      float raised=smoothstep(.12,.34,to.y)*tall(w),lit=I*fall*face*mix(vis,1.,own>.5&&how>2.5&&how<3.5?.42:.12);vec3 lq=lc;
      if(own>.5&&how>2.5&&how<3.5){lit*=.40*mix(.55,1.,smoothstep(-2.6,-.1,to.y));lq=mix(lc,vec3(dot(lc,vec3(.3,.5,.2))),.30);lit/=1.+1.6*dot(c0*c0,vec3(.3,.6,.1));}   // bright stone keeps its grain under a bolt
      vec3 c=c0*c0;c*=1.+lq*lit;c+=lq*.042*lit*(.35+.65*raised);
      /* v98.1734 · ice and lightning on level ground too: the ground (and what lies on it) answers where the crystals stand and the bolts land (js/field-live-stand.js) */
      if(own>.5&&(raised<.99||how>2.5&&how<3.5)){float lev0=(1.-raised)*(how>2.5&&how<3.5?smoothstep(-2.4,-.5,to.y):smoothstep(-.9,-.45,to.y));if(how>2.5&&how<3.5)lev0=max(lev0,.7*raised);
        if(how<1.5||how>3.5){float sh=0.,rim=0.;for(int i=0;i<${ROOTS};i++){if(i>=rn)break;vec4 q=rt[i];vec2 e=w.xz-q.xz,s=vec2(${(26 / 62).toFixed(4)},${(-34 / 62).toFixed(4)})*q.w;float k=clamp(dot(e,s)/dot(s,s),0.,1.),d0=length(e-s*k),d1=length(e),wd=.10+.13*q.w*(1.-.75*k);sh=max(sh,(1.-smoothstep(wd*.45,wd*1.25,d0))*(1.-.45*k));sh=max(sh,.85*exp(-d1*d1/(.02+.05*q.w)));rim=max(rim,smoothstep(0.,.25,q.w)*exp(-d1*d1/(.10+.35*q.w*q.w)));}
          float gone=1.-smoothstep(lev.z+.7,lev.z+1.5,a),Rf=reach*.74*(1.-exp(-a*5.)),k=fbm(w*2.2),g=fbm(w*8.5),f=smoothstep(.16,-.10,(r-Rf)/reach+(k-.5)*.62)*gone*mix(vis,1.,.25);f=max(f*.72,rim*gone*(.55+.6*g));
          float vein=smoothstep(.050,.0,abs(fbm(w*3.1+hit.x)-.5))+.6*smoothstep(.040,.0,abs(fbm(w*7.3+4.)-.5)),l=dot(c,vec3(.3,.6,.1));
          if(how<1.5){c=mix(c,(l*.62+.20+.20*g)*vec3(.68,.89,1.12),clamp(f,0.,1.)*.74*lev0);c+=p1*vein*f*lev0*(.05+.75*exp(-a*3.))*.6;}
          else if(how<4.5){float br=smoothstep(.034,.010,abs(fbm(vec3(w.x*1.7+hit.x,w.z*1.7,3.))-.5))*(1.-smoothstep(Rf*.55,Rf,r))*gone*mix(vis,1.,.2),so=clamp(rim,0.,1.)*gone;   // the ground breaks open and loose earth lies round the rocks
            c=mix(c,vec3(.20,.13,.075)*(.45+1.1*g),so*.72*lev0);c*=1.-.80*br*lev0;c+=p1*br*lev0*exp(-a*3.2)*.55;}
          else{c=mix(c,vec3(.045,.10,.018)*(.5+2.2*g),clamp(f,0.,1.)*.62*lev0);c+=p1*smoothstep(.62,.78,g)*f*lev0*(.03+.35*exp(-a*2.4));}   // moss creeps out from the thorns
          c*=1.-.52*sh*lev0*vec3(1.,.90,.74);}
        else if(how>2.5&&how<3.5){float glow=0.,burnt=0.,cur=0.;for(int i=0;i<${ROOTS};i++){if(i>=rn)break;vec4 q=rt[i];vec2 e=w.xz-q.xz;float d=length(e)+.12,m=max(0.,1.-abs(w.y-q.y)*.8);glow+=q.w*q.w*q.w*m*exp(-d*2.1);burnt=max(burnt,smoothstep(.0,.35,q.w)*exp(-d*d*2.6));
            float an=atan(e.y,e.x),run=.45+2.3*(1.-exp(-4.*(1.-q.w))),br=abs(fbm(vec3(e*1.5+float(i)*7.,floor(a*18.)*.31))-.5)+.05*smoothstep(run*.5,run,d);cur=max(cur,(1.-smoothstep(.0,.020+.007/d,br))*q.w*m*(1.-smoothstep(run*.75,run,d)));}
          c*=1.-.55*burnt*lev0*(.6+.6*fbm(w*5.));glow=min(glow,1.);c=c*(1.+lq*glow*.10*lev0);c+=(p2*cur*cur*1.1+p1*cur*.55)*lev0*mix(vis,1.,.2);}}
      /* what reached this surface, each element in its own way */
      float came=a-(-log(max(.03,1.-r/(reach*1.32)))/4.2),h=max(0.,to.y);
      if(raised>.01&&came>0.&&r<reach*1.25){
        float side=smoothstep(.02,.42,dot(n,normalize(vec3(-to.x,.55*r,-to.z))))*vis,die=exp(-came*1.35)*(1.-smoothstep(lev.z*.7,lev.z+.5,a)),near=1.-smoothstep(reach*.55,reach*1.2,r);
float H=(.75+1.15*lev.x)*(1.-exp(-came*9.))*(.45+.55*near),up=1.-smoothstep(H*.7,H*1.25,h),got=side*near*up,late=smoothstep(0.,.10,came)*(1.-smoothstep(lev.z+.25,lev.z+1.3,a));
        float heat=side*near*exp(-came*2.1)*smoothstep(0.,.12,came)*(1.-smoothstep(.9,1.5,a));
        if(how<.5){vec3 q=vec3(w.x*2.3,w.y*1.55-a*3.4,w.z*2.3);float k=fbm(q+vec3(n3(q*.8)*1.1)),m=k*1.25+.38-h/H*.62-(1.-die*1.25)*.60;
          float f=smoothstep(.10,.40,m)*side*near*smoothstep(.02,.30,die);c=c*(1.-.45*f)+pal(clamp(m*1.5,0.,1.))*f*1.15;
          float vein=smoothstep(.55,.72,n3(w*5.5)*.6+n3(w*13.)*.4);c*=1.-.38*heat;c+=p1*.62*heat*(.10+.62*vein)*lev.x;}
        else if(how<1.5){float k=fbm(w*2.6),g=fbm(w*9.),f=smoothstep(.36,.56,k*.7+g*.45+.18*exp(-came*3.)-(1.-late)*.5)*got*late;float l=dot(c,vec3(.3,.6,.1));
          c=mix(c,(l*.55+.20+.22*g)*vec3(.70,.92,1.16),f*.82);c+=p2*smoothstep(.70,.80,n3(w*17.))*f*(.20+.5*exp(-came*3.));}
        else if(how<2.5){float f=got*late,k=fbm(vec3(w.x*5.5,w.y*.9+a*2.3,w.z*5.5));c*=1.-.46*f;c+=p1*.10*f+p2*smoothstep(.54,.70,k)*f*(.14+.5*exp(-came*2.6));}
        else if(how<3.5){float d=abs(fbm(w*1.9+hit.x)-.5),e=abs(fbm(w*4.3+7.)-.5),j=.6+.4*sin(a*47.+n3(w*2.)*9.),g=(1.-smoothstep(.0,.030,d))+.55*(1.-smoothstep(0.,.022,e));
          c*=1.-.35*heat;c+=(pal(clamp(g*.8+.2*j,0.,1.))*g*1.1+p1*.14)*got*j*exp(-came*2.4)*smoothstep(0.,.06,came);}
        else if(how<4.5){float k=fbm(vec3(w.x*1.5,w.y*7.,w.z*1.5)),f=smoothstep(.50,.62,k)*got*late;c=mix(c,c*1.55+.035,f*.75);c+=p1*.22*heat*smoothstep(.5,.7,k);}
        else if(how<5.5){float k=fbm(vec3(w.x*2.2,w.y*1.3-a*1.3,w.z*2.2)),f=smoothstep(.34,.72,k+.12)*got*exp(-came*1.5)*smoothstep(0.,.12,came);c+=pal(clamp(k*1.1,0.,1.))*f*.62;}
        else{float k=fbm(vec3(w.x*2.1,w.y*1.4-a*1.7,w.z*2.1)),m=k*1.2+.34-h/H*.5-(1.-late)*.7,f=smoothstep(.22,.50,m)*side*near;c*=1.-.80*f;c+=p1*smoothstep(.12,.0,abs(m-.34))*side*near*.55*exp(-came*1.2);}}
      float top=max(c.r,max(c.g,c.b));if(top>.55)c*=(.55+.43*(1.-exp(-(top-.55)/.6)))/top;   // bright without the colour tipping over into yellow-green
      gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),1.);}`);
  /* where the effect may not be seen: higher ground in front of it, the far side of that ground, and higher ground behind it outside the column of fire itself */
  const mask = quad(COMMON + `void main(){vec3 w=place(v),to=w-hit.xyz;float nearer=dot(to.xz,side),r=length(to.xz),off=abs(dot(to.xz,vec2(side.y,-side.x)));
      float up=smoothstep(.10,.24,to.y),front=up*smoothstep(.22,.42,nearer);
      float shut=(1.-open(w+vec3(0.,.08,0.),.55,0.))*smoothstep(1.1,1.5,r)*smoothstep(-.45,-.05,to.y);   // lower ground lies behind the light in the air, it does not cut it
      float col_=smoothstep(col.x,col.x*1.35,off+(n3(w*3.)-.5)*.25),back=max(up*tall(w)*smoothstep(.75,1.,r),shut)*col_;
      front=max(front,spread*smoothstep(.2,.9,-to.y)*smoothstep(.1,.8,nearer)*mix(.8,1.,own));   // v98.1734 · beyond the edge of a ledge there is no ground for the foot of a spell to lie on: it fades down the wall
      if(own>.5){float over=1.-smoothstep(1.3,2.3,to.y);over*=1.-smoothstep(lev.y*1.2,lev.y*1.5,r);back*=over;}   // a tree or hill far behind does not cut the light in front of it
      float a=max(front,max(shut*smoothstep(.0,.4,nearer),back*spread));if(a<.01)discard;gl_FragColor=vec4(a);}`, 1);

  /* ---------- sparks, chips, dust ---------- */
  const scene = new THREE.Scene(), MAXC = 220, MAXS = 620, HEADV = `uniform sampler2D dep,ppl;uniform vec2 px,nf,side;uniform float pb;uniform vec3 eye,fwd;uniform mat4 inv;
    /* how far away the fighter at this pixel stands: a fighter is an upright plane through its feet that faces the camera (ppl = people() below); 1e4 = nobody */
    float pz(){vec2 q=gl_FragCoord.xy*px;vec4 m=texture2D(ppl,q);if(m.a<.5)return 1e4;vec4 a=inv*vec4(q*2.-1.,1.,1.);vec3 r=a.xyz/a.w-eye;return (pb+(m.r/m.a-.5)*16.-dot(eye.xz,side))/min(-1e-3,dot(r.xz,side))*dot(r,fwd);}
    float dz(){float r=texture2D(dep,gl_FragCoord.xy*px).r;return min(pz(),nf.x*nf.y/(nf.y-(nf.y-nf.x)*r));}`, one = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, transparent: true, depthTest: false, depthWrite: false };
  const stone = new THREE.IcosahedronGeometry(1, 0); { const p = stone.attributes.position, at = new Map(); for (let i = 0; i < p.count; i++) { const key = [p.getX(i), p.getY(i), p.getZ(i)].map(x => x.toFixed(2)).join(); if (!at.has(key)) at.set(key, .62 + .5 * Math.abs(Math.sin(at.size * 7.3 + 1))); const k = at.get(key); p.setXYZ(i, p.getX(i) * k * 1.25, p.getY(i) * k * .8, p.getZ(i) * k) } stone.computeVertexNormals() }
  const chips = new THREE.InstancedMesh(stone, new THREE.ShaderMaterial({ ...one, depthTest: true, depthWrite: true, uniforms: u, vertexShader: `attribute vec4 tint;varying vec3 n,w;varying float z;varying vec4 t;void main(){t=tint;vec4 p=instanceMatrix*vec4(position,1.);w=p.xyz;n=mat3(instanceMatrix)*normal;vec4 q=viewMatrix*p;z=-q.z;gl_Position=projectionMatrix*q;}`,
    fragmentShader: HEADV + `uniform vec4 hit,lev,col;uniform vec3 lc,p1;varying vec3 n,w;varying float z;varying vec4 t;void main(){if(dz()<z-.05)discard;vec3 m=normalize(n),l=vec3(hit.x,hit.y+lev.w,hit.z)-w;float dl=length(l);float sun=max(0.,dot(m,normalize(vec3(-26.,62.,34.)))),f=max(0.,dot(m,l/dl)*.8+.2)*lev.x*1.5/(1.+dl*dl*.35)*exp(-max(hit.w,0.)*1.1);vec3 c=t.rgb*t.rgb*((vec3(.34,.33,.36)+vec3(1.05,.96,.80)*sun)*(1.-col.y)*.85+lc*.27*f);c+=p1*.87*t.a*(.35+.65*max(0.,-m.y));gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),1.);}` }), MAXC);
  chips.frustumCulled = false; const tint = new THREE.InstancedBufferAttribute(new Float32Array(MAXC * 4), 4); stone.setAttribute('tint', tint);
  const quadG = new THREE.InstancedBufferGeometry(); { const b = new THREE.PlaneGeometry(2, 2); quadG.index = b.index; quadG.setAttribute('position', b.attributes.position) }
  const A = n => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAXS * n), n); return a }, at = A(4), ve = A(4), co = A(4); quadG.setAttribute('at', at); quadG.setAttribute('ve', ve); quadG.setAttribute('co', co);
  /* at = place + size · ve = way it flies (streak) + kind (0 spark, 1 dust) · co = colour + strength */
  const puffs = new THREE.Mesh(quadG, new THREE.ShaderMaterial({ ...one, uniforms: u, vertexShader: `attribute vec4 at,ve,co;varying vec2 q;varying float z,k;varying vec4 c;varying float sd;void main(){q=position.xy;k=ve.w;c=co;sd=at.x*7.+at.z*3.;vec4 p=viewMatrix*vec4(at.xyz,1.);vec3 d=mat3(viewMatrix)*ve.xyz;vec2 o;if(k>.5)o=q*at.w;else{vec2 e=length(d.xy)>.001?normalize(d.xy):vec2(0.,1.);o=e*q.y*(at.w+length(d.xy))+vec2(-e.y,e.x)*q.x*at.w;}p.xy+=o;z=-p.z;gl_Position=projectionMatrix*p;}`,
    fragmentShader: HEADV + COMMON.split('float fl(')[0] + `varying vec2 q;varying float z,k,sd;varying vec4 c;void main(){float g=dz()-z;if(k>.5){float n=fbm(vec3(q*1.7+sd,sd+c.a)),a=(1.-smoothstep(.25,1.,length(q)+(n-.5)*.9))*c.a*smoothstep(-.25,.35,g);gl_FragColor=vec4(c.rgb*(.75+.5*n)*a,a);}else{if(g<-.05)discard;float a=exp(-q.x*q.x*4.5)*(1.-smoothstep(.3,1.,abs(q.y)))*c.a;gl_FragColor=vec4(mix(c.rgb,min(vec3(1.),c.rgb*.45+.62),smoothstep(.55,1.,a))*a,a*.35);}}` }));
  puffs.frustumCulled = false; scene.add(puffs, chips); chips.renderOrder = 1; puffs.renderOrder = 2;

  const flat = (x, z) => { const cu = Math.floor(x / CELL + .5), cv = Math.floor(z / CELL + .5), f = floorAt(cu, cv); return f[0] + f[1] * (x - cu * CELL) + f[2] * (z - cv * CELL) };
  const RGB = rock.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
  /* where the fire runs into higher ground: every way out from the target, up to its reach */
  function contacts(c, F) { const out = []; for (let i = 0; i < 56; i++) { const an = i / 56 * Math.PI * 2 + .05, dx = Math.cos(an), dz = Math.sin(an); for (let d = .5; d < F.reach; d += .1) { const h = flat(c.x + dx * d, c.z + dz * d) - c.y; if (h > .3) { out.push({ x: c.x + dx * d, z: c.z + dz * d, dx, dz, d, h, at: -Math.log(Math.max(.03, 1 - d / (F.reach * 1.32))) / 4.2 }); break } } } return out }
  const M = new THREE.Matrix4(), Qn = new THREE.Quaternion(), Ax = new THREE.Vector3(), Po = new THREE.Vector3(), Sc = new THREE.Vector3();
  function throwUp(e, F, E) {
    let s = 1234 + Math.round((e.seed || .5) * 1e4); const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }, C = [], S = [], c = e._place;
    for (const k of contacts(c, F)) {
      const weak = 1 - .55 * k.d / F.reach, tx = -k.dz, tz = k.dx, y = () => c.y + .1 + r() * Math.min(k.h, 1.3) * .9;
      const nc = F.k < .6 ? +(r() < .3 * E.n[1]) : Math.round((F.k * 1.7 - .4) * weak * E.n[1] + r()), ns = Math.round((3 + 6 * F.k) * weak * E.n[0] + r());
      for (let i = 0; i < nc; i++) { const sp = (.7 + 1.9 * r()) * (.7 + .3 * F.k), sd = (r() - .5) * 1.8, big = r() < .22; C.push({ t0: k.at + r() * .09, p: [k.x - k.dx * .12, y(), k.z - k.dz * .12], v: [-k.dx * sp + tx * sd, 1.6 + 2.9 * r() * (.6 + .4 * F.k), -k.dz * sp + tz * sd], s: (big ? .07 + .06 * r() : .02 + .045 * r() * r()) * F.big, w: 5 + r() * 14, ax: [r() - .5, r() - .5, r() - .5], c: RGB[Math.floor(r() * RGB.length)], life: .95 + .6 * r(), hot: r() < .5 ? .5 + .5 * r() : .1, g: c.y }) }
      for (let i = 0; i < ns; i++) { const sp = 1 + 3.6 * r(), sd = (r() - .5) * 3; S.push({ k: 0, t0: k.at + r() * .16 + (r() < .3 ? r() * F.end * .7 : 0), p: [k.x - k.dx * .1, y(), k.z - k.dz * .1], v: [-k.dx * sp + tx * sd, 1.2 + 4.4 * r(), -k.dz * sp + tz * sd], s: (.024 + .030 * r() * r()) * (.8 + .2 * F.big), life: .4 + .8 * r(), hue: r() }) }
      for (let i = Math.floor((.55 + .3 * F.k) * E.n[2] + r()); i > 0; i--) S.push({ k: 1, t0: k.at + .02 + r() * .1, p: [k.x - k.dx * .1, c.y + .15 + r() * Math.min(k.h, 1), k.z - k.dz * .1], v: [-k.dx * .5, .55 + .5 * r(), -k.dz * .5], s: (.16 + .16 * r()) * F.big, life: .7 + .6 * r(), c: RGB[0] });
    }
    return { C: C.slice(0, MAXC), S: S.slice(0, MAXS), E };
  }
  /* v98.1734 · crystals and bolts that stand in the place itself */
  const ST = stand({ THREE, u, HEADV, L, flat, one, stone: RGB[0] }), standing = new THREE.Scene(); standing.add(ST.group); let last = [];
  function pose(e, a) {
    const { C, S, E } = e._bits, [s0, s1] = E.spark; let n = 0, m = 0;
    for (const b of C) { const t = a - b.t0; if (t <= 0 || t > b.life) continue; const T = (b.v[1] + Math.sqrt(b.v[1] ** 2 + 19.6 * Math.max(0, b.p[1] - b.g - b.s * .5))) / 9.8, down = t > T, q = Math.min(t, T), roll = down ? (1 - Math.exp(-(t - T) * 7)) / 7 * .45 : 0, x = b.p[0] + b.v[0] * (q + roll), z = b.p[2] + b.v[2] * (q + roll);
      const hop = down ? Math.max(0, b.v[1] * .26 * (t - T) - 4.9 * (t - T) ** 2) : 0, y = down ? b.g + b.s * .5 + hop : b.p[1] + b.v[1] * t - 4.9 * t * t, k = b.s * (1 - ease(b.life - .28, b.life, t));
      Qn.setFromAxisAngle(Ax.set(...b.ax).normalize(), b.w * (q + roll * .8)); M.compose(Po.set(x, y, z), Qn, Sc.set(k, k, k)); chips.setMatrixAt(n, M); tint.setXYZW(n, ...b.c, b.hot * Math.exp(-t * 2.6)); n++ }
    for (const b of S) { const t = a - b.t0; if (t <= 0 || t > b.life) continue; const f = t / b.life, dr = b.k ? 1.6 : 2.2, q = (1 - Math.exp(-t * dr)) / dr, w = Math.exp(-t * dr), gy = b.k ? 0 : E.fall;
      at.setXYZW(m, b.p[0] + b.v[0] * q, b.p[1] + b.v[1] * q - gy * t * t * .5, b.p[2] + b.v[2] * q, b.k ? b.s * (1 + 2.6 * f) : b.s); ve.setXYZW(m, b.v[0] * w * .03, (b.v[1] * w - gy * t) * .03, b.v[2] * w * .03, b.k);
      if (b.k) co.setXYZW(m, b.c[0] * .92 + .10 * (1 - f), b.c[1] * .86, b.c[2] * .80, .42 * Math.min(1, f * 8) * (1 - f)); else { const h = clamp(f * 1.1 - .2 * b.hue); co.setXYZW(m, ...s0.map((x, i) => x + (s1[i] - x) * h), Math.min(1, (1 - f) * 1.9)) } m++ }
    chips.count = n; quadG.instanceCount = m; chips.instanceMatrix.needsUpdate = tint.needsUpdate = at.needsUpdate = ve.needsUpdate = co.needsUpdate = true; return n + m;
  }

  /* ---------- in the fight ---------- */
  let cur = null, dirty = false; const snap = document.createElement('canvas'), sg = snap.getContext('2d');
  const yAt = (x, z) => window.FieldHeight ? FieldHeight.liftAt(x, z) / (TerrainHeight.LEVEL_PX * TerrainHeight.STEP) * LV : 0;
  /* where a spell stands now: on its way to the target, or a seconds after the hit */
  function read(e, t) {
    const K = e.to && kindOf(e), T = K && window.VfxKit?.timingOf?.(e.kind, e.level); if (!T?.hit) return null;
    const from = e.from || e.to, { el, F } = K, a = (t - e.start - T.hit) / 1000, k = a < 0 ? clamp((t - e.start - T.cast) / Math.max(1, T.hit - T.cast)) : 1;
    if (!e._place) { e._place = { x: (e.to.x - .5) * CELL, y: yAt(e.to.x, e.to.y), z: (e.to.y - .5) * CELL }; e._bits = throwUp(e, F, el); ST.plant({ e }); e._bits.C = e._bits.C.concat(ST.shards({ e })).slice(0, MAXC); }
    e.own = !!e._stand.kind;
    return { e, t, a, F, el, X: from.x + (e.to.x - from.x) * k, Y: from.y + (e.to.y - from.y) * k, gather: t - e.start < T.cast };
  }
  function aim(c) {
    const { F, el, a } = c; u.hit.value.set((c.X - .5) * CELL, yAt(c.X, c.Y), (c.Y - .5) * CELL, a); u.lev.value.set(F.k, F.reach, F.end, F.high); u.col.value.set(F.wide, 0, 0, 0); u.spread.value = ease(.02, .20, a);
    ST.roots(c); u.how.value = el.how; u.lc.value.set(...el.light); [u.p0, u.p1, u.p2].forEach((x, i) => x.value.set(...el.p[i]));
  }
  const things = (g, list, behind) => { if (!list.length || !ST.draw(list, behind)) return; drawn++; RR.setRenderTarget(null); RR.setScissorTest(false); RR.setViewport(0, 0, ...size()); RR.clear(); RR.render(standing, cam); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; put(g, 'source-over'); g.restore() };
  const put = (g, comp) => { g.globalCompositeOperation = comp; g.drawImage(RR.domElement, 0, 0, g.canvas.width, g.canvas.height) }, MANY = 4;
  /* v98.1734 · WHO STANDS WHERE: every fighter near a spell as a flat shape whose red says how near to the camera its feet are (pz() above reads it), so crystals, bolts, chips and dust pass
     before or behind each fighter pixel by pixel; and the fighters who stand nearer than the target, cut out of the picture from before the spell: the flat part of the spell lies behind them */
  const PK = .5, pm = document.createElement('canvas'), pg = pm.getContext('2d'), nm = document.createElement('canvas'), ng = nm.getContext('2d'), tm = document.createElement('canvas'), tg = tm.getContext('2d'), ptex = new THREE.CanvasTexture(pm); ptex.premultiplyAlpha = true; ptex.generateMipmaps = false; ptex.minFilter = ptex.magFilter = THREE.LinearFilter; u.ppl.value = ptex;
  const nearOf = (x, z) => x * L.basis.near[0] + z * L.basis.near[1];
  const sideOf = (x, z) => x * L.basis.right[0] + z * L.basis.right[1], fighters = () => (window.TownBattle?.units?.() || []).filter(q => q.hp > 0).map(q => { const x = (q.vu - .5) * CELL, z = (q.vv - .5) * CELL; return { q, x, z, n: nearOf(x, z), s: sideOf(x, z) } });
  const outline = q => { try { return window.TownBattle.outline?.(q) } catch (_) { return null } };   // {cv, x, y}: the fighter alone, cut to its own box, in canvas pixels
  const fit = (c, x, w, h) => { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; return true } x.clearRect(0, 0, w, h) };
  function people(g, c) {
    const cw = g.canvas.width, ch = g.canvas.height, o = c.e._place, T = nearOf(o.x, o.z); if (fit(pm, pg, Math.round(cw * PK), Math.round(ch * PK))) ptex.dispose();
    for (const { q, n } of fighters().filter(f => Math.hypot(f.x - o.x, f.z - o.z) < c.F.reach + 4.5).sort((a, b) => a.n - b.n)) { const s = outline(q); if (!s) continue; const w = s.cv.width, h = s.cv.height;
      fit(tm, tg, w, h); tg.globalCompositeOperation = 'source-over'; tg.drawImage(s.cv, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = `rgb(${Math.round(clamp((n - T) / 16 + .5) * 255)},0,0)`; tg.fillRect(0, 0, w, h); pg.drawImage(tm, s.x * PK, s.y * PK, w * PK, h * PK) }
    ptex.needsUpdate = true; u.pb.value = T;
  }
  /* the fighters who stand nearer to the camera than an effect. An effect is where it is now: in the hand of the one who sends it, somewhere on its way (each fighter is held against the point of the way
     that passes him on the screen), or at its target. The one who strikes is never before his own blow, and not before a spell that is still leaving his hand. */
  const TOUCH = /^(sword|knife|blunt|spear|rapier|arrow|kslash|diveTrail)$/;
  function ahead(e, t, reach) {
    if (!e.to) return []; const T = window.VfxKit?.timingOf?.(e.kind, e.level), P = o => { const x = (o.x - .5) * CELL, z = (o.y - .5) * CELL; return { n: nearOf(x, z), s: sideOf(x, z) } }, b = P(e.to), a = e.from ? P(e.from) : b, k = e.from && T?.hit ? clamp((t - e.start - (T.cast || 0)) / Math.max(1, T.hit - (T.cast || 0))) : 1;
    const flying = k < 1, own = e.by && (flying || OWN[e.kind] || TOUCH.test(e.kind) || !T);
    return fighters().filter(f => { if (own && f.q === e.by) return false; let m = b; if (flying) { const w = b.s - a.s, x = Math.abs(w) < .3 ? k : Math.min(k, clamp((f.s - a.s) / w)); m = { n: a.n + (b.n - a.n) * x, s: a.s + w * x } } if (Math.hypot(f.x - (e.to.x - .5) * CELL, f.z - (e.to.y - .5) * CELL) < .5) return false; return f.n > m.n + (flying ? .25 : -.3) && Math.abs(f.s - m.s) < reach });   // beside the target, at the same distance from the camera: stays clear too
  }
  /* cut them out of the picture `from` into nm → how many there are */
  function cutout(from, list) {
    const cut = list.map(f => outline(f.q)).filter(Boolean); if (!cut.length) return 0; fit(nm, ng, from.width, from.height);
    ng.globalCompositeOperation = 'source-over'; for (const s of cut) ng.drawImage(s.cv, s.x, s.y); ng.globalCompositeOperation = 'source-in'; ng.drawImage(from, 0, 0); return cut.length;
  }
  const keep = cv => { if (snap.width !== cv.width || snap.height !== cv.height) { snap.width = cv.width; snap.height = cv.height } sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'copy'; sg.drawImage(cv, 0, 0) };
  const veil = () => { const dim = window.FieldImpact.dim; if (dim) { sg.globalCompositeOperation = 'source-atop'; sg.globalAlpha = dim; sg.fillStyle = '#0b0610'; sg.fillRect(0, 0, snap.width, snap.height); sg.globalAlpha = 1 } return dim };   // the darkness of a great spell lies on the rocks and the people too
  const back = g => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(nm, 0, 0); g.restore() };
  /* anything else that is drawn flat (a weapon's blow, a shot, healing, sparks, a charge): the fighters who stand before it stay before it */
  function under(g, list, draw) { if (!list.length) return draw(); keep(g.canvas); window.FieldImpact.dim = 0; draw(); veil(); if (cutout(snap, list)) back(g) }
  const nobody = () => { if (pm.width !== 1) { pm.width = pm.height = 1; ptex.dispose(); ptex.needsUpdate = true } };
  /* one spell: drawn, then the pixels where the ground stops it get back what was there before */
  let drawn = 0;   /* v98.1700 · how often a cut used the shared canvas (RR.domElement): the pieces kept there by fronts() (js/field-live-gl.js) are gone after it */
  function cutOne(g, c, draw) {
    keep(g.canvas); window.FieldImpact.dim = 0; draw(); aim(c); u.col.value.y = veil();
    if (c.a >= 0) people(g, c); else nobody(); const front = cutout(snap, ahead(c.e, c.t, c.F.reach + 1.2));
    drawn++; show(mask); put(sg, 'destination-in'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(snap, 0, 0); if (front) back(g); things(g, [c], false);
    if (c.a > 0 && pose(c.e, c.a)) { RR.setRenderTarget(null); RR.setScissorTest(false); RR.setViewport(0, 0, ...size()); RR.clear(); RR.render(scene, cam); put(g, 'source-over') }
    g.restore();
  }
  return {
    surf, get drawn() { return drawn }, get on() { return !!cur && cur.a >= 0 && cur.a < cur.F.end + 1.4 },
    /* the feet of everybody standing, in metres (js/field-motes.js) */
    crowd: () => fighters().map(({ x, z }) => ({ x, z, y: yAt(x / CELL + .5, z / CELL + .5) })),
    stir(q, col, k) { window.FieldMotes?.hit((q.vu - .5) * CELL, yAt(q.vu, q.vv) + .9, (q.vv - .5) * CELL, col, k) },
    tick() { const on = this.on, was = dirty; dirty = on; if (on) aim(cur); return on || was },
    /* v98.1734 · the light every running spell throws on the people near it (js/unit-light-gl.js): in the caster's hand, on its way, and the flash that dies away after the hit */
    lights(effects, t) {
      const out = []; for (const e of effects) { const c = read(e, t); if (!c || c.a > c.F.end + .6) continue;
        const { F, el, a } = c, top = Math.max(...el.light), k = (a < 0 ? (c.gather ? .30 : .50) : .95 * Math.exp(-a * 1.5 / F.end) + .45 * Math.exp(-a * 16)) * Math.min(6, 1.8 + 2.8 * F.k) * Math.min(1, top / 4.5) * (1 - ease(F.end, F.end + .6, a)); if (k > .02) out.push({ x: (c.X - .5) * CELL, y: yAt(c.X, c.Y) + 1, z: (c.Y - .5) * CELL, r: (F.reach + 1.2) * CELL, k, c: el.light.map(x => Math.pow(x / top, .6)) }) }
      return out;
    },
    /* the pieces that stand behind a fighter: js/field-host.js calls it after the place, before the people */
    stand(g, t) { last = last.filter(e => t < e.start + e.duration); if (!last.length || L.bird() > .5) return; const list = []; for (const e of last) { const c = read(e, t); if (c && c.a >= 0) list.push(c) } nobody(); things(g, list, true) },
    /* a spell on many targets: the first MANY are cut one by one, the light on the place comes from the one that hit last */
    wrap(g, effects, t, draw, rest) {
      cur = null; const cut = [], plain = []; for (const e of effects) { const c = L.bird() > .5 ? null : read(e, t); if (c && !c.gather && cut.length < MANY) cut.push(c); else plain.push(e); if (c && c.a >= 0 && c.a < c.F.end + 1.4 && (!cur || c.a < cur.a)) cur = c }
      last = cut.map(c => c.e).filter(e => e.own); for (const e of plain) e.own = false;
      if (L.bird() > .5) { draw(plain); for (const r of rest) r.draw(); return }
      if (!effects.length) draw([]); for (const e of plain) under(g, ahead(e, t, 1.6 + .8 * (e.level || 1)), () => draw([e])); for (const c of cut) cutOne(g, c, () => draw([c.e]));
      for (const r of rest) { const o = r.of, n = o && nearOf((o.vu - .5) * CELL, (o.vv - .5) * CELL), s = o && sideOf((o.vu - .5) * CELL, (o.vv - .5) * CELL); under(g, o ? fighters().filter(f => f.q !== o && f.n > n + .25 && Math.abs(f.s - s) < 2.6) : [], r.draw) }
    }
  };
}
