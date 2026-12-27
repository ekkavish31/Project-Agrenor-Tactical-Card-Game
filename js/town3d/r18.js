// Fernvale's R18 look in the live 3D town (22 Dec 2026, approved by the user from fernvale-r18d-review.html): the painted-miniature
// materials, the ground, the hand-set paving, planted beds, furrows, grass and moss that the review page showed. Used by village-3d.html:
//   const r18 = await loadR18(THREE)                      textures (call beside loadModels)
//   r18.materials(MODELS)                                 BEFORE buildTown: the packed models carry no textures, this gives them theirs
//   r18.dress({ S, L, MODELS, info, W, ground, low })     after buildTown + townBlocks: everything on the ground · low = phones, fewer pieces
//   r18.sky(k)                                            light and colour for night share k (0 day … 1 night)
// Layouts: js/town3d/layouts/fernvale-r18-*.json · models: assets/village-town/3d-r18 (tools/buildings/fernvale-r18d/publish.py).
// Everything is laid from a fixed seed, so the town looks the same at every visit.
import { thinFoliage } from './scene.js';
import { run, ease } from './ease.js';
import { texture3d } from './fetch3d.js';
import { clayWalls, clayGround, clayLeaves } from './clay.js';
import { realmLook, groundShader, lotMasks, layYards,layStreets, plantWild, isWorn, courtDist } from './realm-ground.js';   // the other towns' own ground and plants
import { isFlora, floraMaterial, gardener } from './flora3d.js';   // the modelled plants
import { makeBlobs } from './clay-sculpt.js';   // R20: clay grass and flowers round the item shop

import { makeSky } from './sky.js';
export const R18_DIR = 'assets/village-town/3d-r18/';
const FOLIAGE = 'Agrenor | foliage atlas';

export async function loadR18(THREE, { sculpt = false, load = null, town = null } = {}) {   // town: the baked plan · a drawn town gets the ground of its land (realm-ground.js)
 const LOOK = realmLook(town);
   // load: another way to fetch a picture (js/town3d/inside.js)
const TL={loadAsync:load||(url=>texture3d(THREE,url))},aniso=t=>{t.anisotropy=8;return t};
const atlasTex=async(n,color)=>{const t=aniso(await TL.loadAsync(R18_DIR+'r18-atlas/'+n+'.webp'));t.flipY=false;if(color)t.colorSpace=THREE.SRGBColorSpace;return t};
const groundTex=async n=>{const t=aniso(await TL.loadAsync('assets/terrain/ground/'+n+'.webp'));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t};
const [paint,relief,rough,glow,leaves,grass,clover,moss,worn,dirt,flag]=await Promise.all([atlasTex('paint',1),atlasTex('relief'),atlasTex('roughness'),atlasTex('glow',1),atlasTex('foliage',1),...['grass-lush','grass-clover','moss','grass-worn','dirt','stone-path'].map(groundTex)]),own=LOOK?await Promise.all(LOOK.tex.map(groundTex)):null;

// ---- weathering: roof tiles, stone, timber and plaster (the four parts of the atlas) age by place on the building
function weatherHouse(m){
 const prior=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey();
 m.onBeforeCompile=sh=>{
  prior(sh);sh.uniforms.weatherMoss={value:moss};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPatina;varying vec3 vPatinaN;').replace('#include <begin_vertex>',`#include <begin_vertex>
vPatinaN=normal;
#ifdef USE_INSTANCING
 vPatina=vec3(position.x,0.,position.z)*length(instanceMatrix[0].xyz);vPatina.y=(instanceMatrix*vec4(position,1.)).y;   // metres: the packed models carry their scale in the matrix
#else
 vPatina=position;
#endif`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 vPatina,vPatinaN;uniform sampler2D weatherMoss;
  float patHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
  float patNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(mix(patHash(i),patHash(i+vec3(1,0,0)),f.x),mix(patHash(i+vec3(0,1,0)),patHash(i+vec3(1,1,0)),f.x),f.y),
   mix(mix(patHash(i+vec3(0,0,1)),patHash(i+vec3(1,0,1)),f.x),mix(patHash(i+vec3(0,1,1)),patHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
  `).replace('#include <color_fragment>',`#include <color_fragment>
   float part=floor(vMapUv.x*4.)+4.*floor(vMapUv.y*2.);
   vec3 p=vPatina;float macro=patNoise(p*.72+vec3(3.7,6.1,21.3)),mid=patNoise(p*2.6+5.1),grain=patNoise(p*14.0);
   float age=smoothstep(.43,.79,macro*.6+mid*.4);float mottle=mid*.64+grain*.36;
   vec3 base=diffuseColor.rgb,aged=base;
   float luma=dot(base,vec3(.2126,.7152,.0722));
   if(part==1.){
    // Some tiles carry cool slate pigment, others olive and warm weathered edges.
    vec3 pigment=mix(vec3(.88,.95,1.11),vec3(1.14,1.04,.83),smoothstep(.26,.73,macro*.39+mid*.48+grain*.13));
    aged=base*pigment*mix(.91,1.075,mid);
    float tileWear=smoothstep(.58,.82,patNoise(p*vec3(2.4,5.0,2.4)+13.2));
    aged=mix(aged,aged*vec3(1.13,1.075,.89),tileWear*.24);
    float growth=smoothstep(.56,.78,macro*.56+mid*.35+grain*.09)*smoothstep(.15,.70,vPatinaN.y);
    vec3 mt=texture2D(weatherMoss,p.xz*.82).rgb;
    vec3 mossTint=mix(vec3(.61,.76,.40),vec3(1.24,1.18,.65),clamp(dot(mt,vec3(.3,.5,.2))*3.,0.,1.));
    aged=mix(aged,vec3(luma)*mossTint,growth*.47);
    aged*=mix(.94,1.045,grain);float warmRoof=smoothstep(.02,.21,base.r-base.g);aged=mix(aged,aged*vec3(.69,.79,.86),warmRoof*.76);
   }else if(part==2.){
    float damp=(1.-smoothstep(.12,1.35,p.y))*smoothstep(.33,.72,mid);
    aged=base*mix(vec3(.82,.91,1.02),vec3(1.14,1.04,.88),macro)*mix(.86,1.15,mid);
    aged=mix(aged,vec3(luma*.75)*vec3(.72,.94,.53),damp*.66);
    float lichen=smoothstep(.73,.9,mid*.68+grain*.32)*(.34+.66*age);
    aged=mix(aged,vec3(luma)*vec3(1.12,1.16,.82),lichen*.48);
   }else if(part==3.){
    float streak=patNoise(vec3(p.x*4.4,p.y*.43,p.z*4.4));
    float worn=smoothstep(.47,.78,streak*.63+mid*.37);
    aged=base*mix(vec3(.78,.71,.59),vec3(1.035,1.02,.97),1.-worn*.56);
   }else if(part==4.){
    aged=base*mix(vec3(.77,.81,.79),vec3(1.19,1.08,.91),macro)*mix(.89,1.10,mottle);
    aged=mix(aged,vec3(luma)*vec3(1.08,1.01,.91),age*.13);
   }
   diffuseColor.rgb=aged;
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   if(part==1.)roughnessFactor=mix(roughnessFactor,clamp(.83+mid*.13,.0,1.),.26);
   if(part==2.||part==3.)roughnessFactor=mix(roughnessFactor,.95,.28);
   if(part==4.)roughnessFactor=mix(roughnessFactor,.83+grain*.12,.25);
  `);
 };
 m.customProgramCacheKey=()=>key+'|patina18d';m.needsUpdate=true;
}

function materials(MODELS){
 const walls=new Set(),foliage=new Set();
 for(const model of Object.values(MODELS))model.traverse(o=>{if(!o.isMesh)return;if(isFlora(o.material)){floraMaterial(THREE,o.material);return}(o.material.name===FOLIAGE?foliage:walls).add(o.material)});
 for(const m of walls){weatherHouse(m);clayWalls(THREE,m);m.map=paint;m.normalMap=relief;m.normalScale.set(.68,.68);m.roughnessMap=rough;m.emissiveMap=glow;m.roughness=Math.max(.90,m.roughness);m.emissiveIntensity=.11;m.userData.emi0=.11;m.needsUpdate=true}
 for(const m of foliage){m.map=leaves;m.color.multiplyScalar(1.28);m.roughness=1;clayLeaves(THREE,m)}
 for(const [name,model] of Object.entries(MODELS))if(/^tree-(snow-)?(pine|fir|conifer|spruce|larch)/.test(name))model.traverse(o=>{if(!o.isMesh||!foliage.has(o.material))return;
  const old=o.material,m=old.clone();m.onBeforeCompile=old.onBeforeCompile;m.customProgramCacheKey=()=>old.customProgramCacheKey()+'|conifer';m.color.setRGB(1.75,1.62,1.3);o.material=m});
}

// v98.1656 · dress: all at once · dressEased: the same in slices, the page stays awake (js/town3d/ease.js)
function* dressSteps({S,L,MODELS,info,W:blockers,ground,low=false,roofMoss=true}){
let s17=0x7398ab5d;
const rnd=()=>{s17^=s17<<13;s17^=s17>>>17;s17^=s17<<5;return(s17>>>0)/4294967296};
const rand=(a,b)=>a+(b-a)*rnd(),choose=a=>a[Math.floor(rnd()*a.length)],mix=(a,b,t)=>a+(b-a)*t;
const HALF=L.half-1,[PX0,PX1,PZ0,PZ1]=[-HALF,HALF,-HALF,HALF],KEEP=(low?.28:1)*(L.ground==='snow'?.10:L.ground==='rock'?.55:1);   // KEEP: share of the small grass that phones get
yield;for(const o of S.children){yield;
 if(o.name==='roads-cobble'){o.material.map=flag;o.material.normalMap=null;o.material.color.setRGB(...(LOOK?LOOK.road:[.45,.42,.35]));o.material.polygonOffset=false;o.material.needsUpdate=true;if(LOOK?.street?.lay==='brickearth')o.visible=false}
 if(o.name==='roads-kerb'){o.material.color.setRGB(...(LOOK?LOOK.kerb:[.50,.45,.36]));clayWalls(THREE,o.material,{lean:0,lump:.8})}
 if(o.name==='roads-dirt'||o.name==='roads-square')o.visible=false;   // the ground shader draws the lanes, set stones the square
}
// ---- ground: real grass, moss, soil and gravel textures over the painted ground. Four signed distances (m, −1.6 … 0.95) in one
// texture say where things are: R crop fields · G earth lots · B gravel lots · A dirt lanes
const gravelLots=L.lots.flatMap(f=>[f,...(f.apron?[{...f.apron,ax:f.ax}]:[])]).filter(f=>f.surf==='gravel');
const dirtSegs=[];const EARTH=LOOK?.street?.lay==='brickearth';   // packed earth between brick edges: the ground shader draws it like a lane
for(const o of L.roads)if(o.type==='dirt'||EARTH){const q=o.pts.filter((_,i)=>i%6===0||i===o.pts.length-1);for(let i=1;i<q.length;i++)dirtSegs.push([q[i-1],q[i],o.w/2])}
const SPAN=2*L.half,MN=low?1024:2048;let md=new Uint8Array(MN*MN*4).fill(255);
const lay=(ch,x0,x1,z0,z1,fn)=>{const c=v=>Math.max(0,Math.min(MN-1,Math.floor((v/SPAN+.5)*MN)));for(let j=c(z0-1);j<=c(z1+1);j++)for(let i=c(x0-1);i<=c(x1+1);i++){const k=(j*MN+i)*4+ch,d=Math.max(0,Math.min(255,(fn(((i+.5)/MN-.5)*SPAN,((j+.5)/MN-.5)*SPAN)+1.6)*100));if(d<md[k])md[k]=d}};
const layBox=(ch,f)=>{const [u,v]=f.ax,[a,b]=f.h,[cx,cz]=f.c,ex=Math.abs(u[0])*a+Math.abs(v[0])*b,ez=Math.abs(u[1])*a+Math.abs(v[1])*b;if(isWorn(f)){lay(ch,cx-ex-2,cx+ex+2,cz-ez-2,cz+ez+2,(x,z)=>courtDist(f,x,z));return}lay(ch,cx-ex,cx+ex,cz-ez,cz+ez,(x,z)=>Math.max(Math.abs((x-cx)*u[0]+(z-cz)*u[1])-a,Math.abs((x-cx)*v[0]+(z-cz)*v[1])-b))};
yield;for(const f of L.fields)if(!f.tiles)layBox(0,f);for(const f of L.lots)if(f.surf==='earth')layBox(1,f);for(const f of gravelLots)layBox(2,f);
yield;for(const [a,b,w] of dirtSegs){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1;lay(3,Math.min(a[0],b[0])-w,Math.max(a[0],b[0])+w,Math.min(a[1],b[1])-w,Math.max(a[1],b[1])+w,(x,z)=>{const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)-w})}
const masks=new THREE.DataTexture(md,MN,MN,THREE.RGBAFormat);masks.magFilter=masks.minFilter=THREE.LinearFilter;masks.needsUpdate=true;
let lots2=null;if(LOOK){md=new Uint8Array(MN*MN*4).fill(255);lotMasks(L,layBox);
 if(LOOK.land==='snow')for(const o of L.roads){const q=o.pts.filter((_,i)=>i%6===0||i===o.pts.length-1),w=o.w/2;for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1;lay(2,Math.min(a[0],b[0])-w,Math.max(a[0],b[0])+w,Math.min(a[1],b[1])-w,Math.max(a[1],b[1])+w,(x,z)=>{const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)-w})}}
 lots2=new THREE.DataTexture(md,MN,MN,THREE.RGBAFormat);lots2.magFilter=lots2.minFilter=THREE.LinearFilter;lots2.needsUpdate=true}
const REALM=LOOK?groundShader(LOOK):{head:'',body:'',yard:()=>''};
const ff=L.fields.find(f=>f.fallow&&!f.tiles),fallow=ff?new THREE.Vector4(ff.c[0],ff.c[1],Math.abs(ff.ax[0][0])*ff.h[0]+Math.abs(ff.ax[1][0])*ff.h[1]+.6,Math.abs(ff.ax[0][1])*ff.h[0]+Math.abs(ff.ax[1][1])*ff.h[1]+.6):new THREE.Vector4(0,0,-1,-1);
const gmat=ground.material;
gmat.onBeforeCompile=sh=>{
 Object.assign(sh.uniforms,{g1:{value:grass},g2:{value:clover},g3:{value:moss},g4:{value:worn},g5:{value:dirt},g6:{value:flag},masks:{value:masks},maskSpan:{value:SPAN},fallow:{value:fallow}},LOOK&&{gA:{value:own[0]},gB:{value:own[1]},lots2:{value:lots2}});
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 wp;').replace('#include <begin_vertex>','#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xz;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
 varying vec2 wp;uniform sampler2D g1,g2,g3,g4,g5,g6,masks;uniform float maskSpan;uniform vec4 fallow;${REALM.head}
 float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
 `).replace('#include <map_fragment>',`#include <map_fragment>
 vec4 D=texture2D(masks,wp/maskSpan+.5)*2.55-1.6;vec3 orig=diffuseColor.rgb;float isGrass=smoothstep(-.003,.064,orig.g-orig.r)*smoothstep(.025,.1,orig.g-orig.b);
 vec2 q=mat2(.8,-.6,.6,.8)*wp;float broad=nn(wp*.23),med=nn(wp*.75);
 vec3 gr=mix(texture2D(g1,wp/2.9).rgb,texture2D(g2,q/3.6).rgb,smoothstep(.28,.79,med));
 gr=mix(gr,texture2D(g3,q/3.).rgb,smoothstep(.40,.77,broad)*.65);
 gr=mix(gr,texture2D(g4,wp/3.1).rgb,smoothstep(.49,.82,med)*.45);
 gr=mix(gr,vec3(dot(gr,vec3(.2126,.7152,.0722))),.12);
 gr*=mix(vec3(.66,.7,.52),vec3(.96,.91,.73),broad);
 float baseLum=dot(orig,vec3(.2126,.7152,.0722));gr*=clamp(baseLum/.22,.58,1.16);
 vec3 dt=texture2D(g5,q/1.75).rgb;vec3 ft=texture2D(g6,q/1.6).rgb;
 float earthy=(1.-isGrass)*smoothstep(.02,.10,orig.r-orig.b);
 vec3 neutral=orig*mix(vec3(.67,.69,.70),vec3(1.04,1.02,.96),clamp(dot(mix(dt,ft,.65),vec3(.2126,.7152,.0722))*2.6,0.,1.));
 vec3 result=mix(mix(orig,neutral,earthy*.72),gr,isGrass*.87);
 if(D.r<.55){float fmask=1.-smoothstep(-.40,.28,D.r+(med-.5)*.42);
  if(abs(wp.x-fallow.x)<fallow.z&&abs(wp.y-fallow.y)<fallow.w)fmask*=smoothstep(.50,.66,nn(wp*.42+7.))*.8;   // grass has taken most of the old rows
  result=mix(gr,dt*vec3(.66,.52,.38)*mix(.80,1.1,broad),fmask);}
 if(D.g<.2){float ed=D.g+(med-.50)*.24;vec3 dirtLot=mix(dt,texture2D(g4,q/2.7).rgb,.20)*vec3(.96,.86,.72)*mix(.76,1.11,broad);${REALM.yard('dirtLot')}
  result=mix(result,dirtLot*clamp(baseLum/.19,.68,1.25),(1.-smoothstep(-.42,.18,ed))*.87);}
 float gravelD=D.b,laneD=D.a;
 float fine=nn(wp*9.),grit=nn(wp*21.);
 vec3 crushed=mix(dt*vec3(1.02,.93,.80),vec3(.40,.355,.275),.55)*mix(.66,1.22,grit)*mix(.86,1.12,fine)*mix(.9,1.08,broad);
${REALM.body}${REALM.yard('crushed')}
 result=mix(result,crushed,1.-smoothstep(-.35,.10,gravelD+(med-.5)*.35));
 float lane=1.-smoothstep(-.45,.22,laneD+(med-.5)*.75+(fine-.5)*.22);
 float track=smoothstep(.34,.05,abs(laneD+.72));
 vec3 earth=mix(dt,texture2D(g4,q/2.4).rgb,.18)*vec3(1.02,.90,.74)*mix(.84,1.12,broad)*mix(.90,1.08,fine);
 earth=mix(earth,earth*vec3(.78,.74,.70),track*.55);
 float creep=smoothstep(.52,.80,nn(wp*1.7+3.))*smoothstep(-1.05,-1.45,laneD);
 result=mix(result,mix(earth,gr,creep*.75),lane);
 // Home yard is worn earth, as in the original painting, with a soft feather into grass.
 float homeYard=${L.farm?0:9}.+length((wp-vec2(-60.2,13.45))/vec2(6.4,4.65))+(med-.5)*.13;
 float yard=(1.-smoothstep(.72,1.04,homeYard))*(1.-smoothstep(-55.2,-54.6,wp.x))*smoothstep(8.9,10.0,wp.y);
 vec3 yardDirt=mix(dt,texture2D(g4,wp/2.6).rgb,.16)*vec3(.87,.79,.66)*mix(.84,1.08,broad);
 yardDirt*=clamp(baseLum/.18,.63,1.12);
 diffuseColor.rgb=mix(result,yardDirt,yard*.92);
 `);
 clayGround(THREE,sh,sculpt?{calm:4.5,lump:.8}:{});
};gmat.customProgramCacheKey=()=>'fernvale-r18-ground-clay'+(L.farm?'':'|town')+(LOOK?'|'+LOOK.id+LOOK.land:'');gmat.needsUpdate=true;

// ---- geometry collected per 24 m ground cell, so the camera skips what it cannot see
class Geo{
 constructor(){this.cells=new Map()}
 tri(a,b,c,cols,uvs,ns){   // ns: one direction per corner, for rounded pieces; without it the face is flat
  const k=Math.floor(a[0]/24)*1000+Math.floor(a[2]/24);let g=this.cells.get(k);if(!g)this.cells.set(k,g={p:[],c:[],uv:[],n:[]});
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=127/(Math.hypot(nx,ny,nz)||1);nx*=l;ny*=l;nz*=l;
  const per=Array.isArray(cols[0]);
  for(let i=0;i<3;i++){const q=i?i>1?c:b:a,col=per?cols[i]:cols;g.p.push(q[0],q[1],q[2]);g.c.push(Math.min(255,col[0]*255),Math.min(255,col[1]*255),Math.min(255,col[2]*255));if(uvs)g.uv.push(uvs[i][0],uvs[i][1]);if(ns){const v=ns[i],q=127/Math.hypot(v[0],v[1],v[2]);g.n.push(v[0]*q,v[1]*q,v[2]*q)}else g.n.push(nx,ny,nz)}
 }
 mesh(mat,name,shadow=true){for(const g of this.cells.values()){const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));b.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(g.c),3,true));b.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(g.n),3,true));
  if(g.uv.length)b.setAttribute('uv',new THREE.Float32BufferAttribute(g.uv,2));b.computeBoundingSphere();const m=new THREE.Mesh(b,mat);m.name=name;m.castShadow=shadow&&!low;m.receiveShadow=true;S.add(m)}this.cells.clear()}
}
const borderStones=[],decorBushes=[],greenGeo=new Geo(),flowerGeo=new Geo(),stoneGeo=new Geo(),fieldGeo=new Geo(),roofGeo=new Geo();
const stoneMat=new THREE.MeshStandardMaterial({map:paint,normalMap:relief,normalScale:new THREE.Vector2(.67,.67),roughnessMap:rough,vertexColors:true,roughness:.96,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
clayWalls(THREE,stoneMat,sculpt?{lean:0,calm:1,lump:.75,sheen:.68,mip:6}:{lean:0,calm:.85,lump:.42});if(sculpt)stoneMat.normalScale.set(.12,.12);
const bits=sculpt?makeBlobs(THREE,L.scape?.zone):null,soft=(c,k)=>c.map(v=>Math.min(1,v*k));
const plantMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,side:THREE.DoubleSide}),soilMat=new THREE.MeshStandardMaterial({map:dirt,roughness:1,vertexColors:true,side:THREE.DoubleSide});
const garden=gardener(low?{}:MODELS,LOOK,rnd);   // the modelled plants (flora3d.js); the low setting keeps the drawn ones
// ---- plants
const greenPal=LOOK?LOOK.leaf:[0x667742,0x87924c,0x4c633b,0x344b2c,0x9c9d50,0x6c783e,0x546435].map(v=>new THREE.Color(v).toArray());
function leaf(x,y,z,a,h,w,bend,geo=greenGeo,col=choose(greenPal)){
 const sx=Math.cos(a),sz=Math.sin(a),dx=-sz,dz=sx;
 const P=(t,off)=>[x+sx*bend*t*t+dx*off,y+h*t,z+sz*bend*t*t+dz*off];
 const pts=[P(0,w*.20),P(0,-w*.20),P(.46,-w*.5),P(.46,w*.5),P(.77,-w*.28),P(.77,w*.28),P(1,0)];
 const dark=col.map(v=>v*.78),tip=col.map(v=>v*1.17);
 if(low){const base=P(0,0);geo.tri(base,pts[2],pts[6],[dark,col,tip]);geo.tri(base,pts[6],pts[3],[dark,tip,col]);return}   // phones: two triangles a blade
 geo.tri(pts[0],pts[1],pts[2],[dark,dark,col]);geo.tri(pts[0],pts[2],pts[3],[dark,col,col]);geo.tri(pts[3],pts[2],pts[4],[col,col,tip]);geo.tri(pts[3],pts[4],pts[5],[col,tip,tip]);geo.tri(pts[5],pts[4],pts[6],[tip,tip,tip]);
}
function tuft(x,z,scale=1){if(bits?.in(x,z)){const n=3+Math.floor(rnd()*3),t=rand(0,6.28);for(let k=0;k<n;k++){const a=t+k*6.283/n,h=rand(.07,.13)*scale;bits.add(x+Math.sin(a)*.045*scale,h*.62,z+Math.cos(a)*.045*scale,[.030*scale,h,.030*scale],rand(.25,.6),a,soft(choose(greenPal),1.25))}return}
 let size=rand(.7,1.24)*scale;for(let k=0;k<rand(5,11);k++)leaf(x+rand(-.065,.065)*size,0.015,z+rand(-.065,.065)*size,rand(0,6.283),rand(.055,.18)*size,rand(.015,.043)*size,rand(.034,.115)*size)}
function rosette(x,z,s=1){if(bits?.in(x,z)){for(let k=0;k<5;k++){const a=k*1.2566+x*9;bits.add(x+Math.sin(a)*.085*s,.05*s,z+Math.cos(a)*.085*s,[.045*s,.018*s,.09*s],-.35,a,soft(choose(greenPal),1.2))}return}
 for(let i=0;i<rand(5,9);i++)leaf(x,.018,z,rand(0,6.283),rand(.045,.13)*s,rand(.05,.10)*s,rand(.11,.24)*s)}
const mossPal=[0x67743a,0x82884a,0x526735,0x5d7d3e,0x9c9950].map(v=>new THREE.Color(v).toArray());
function mossClump(x,z,s=1){if(bits?.in(x,z)){for(let k=0;k<3;k++)bits.add(x+rand(-.1,.1)*s,.02,z+rand(-.1,.1)*s,[rand(.05,.09)*s,.035*s,rand(.05,.09)*s],0,rand(0,6),choose(mossPal));return}
 for(let i=0;i<rand(9,17);i++){
 let a=rand(0,6.283),r=rand(.016,.064)*s,xx=x+rand(-.12,.12)*s,zz=z+rand(-.11,.11)*s,y=rand(.014,.052)*s,col=choose(mossPal);
 // Small convex rounded leaves: low, rounded clusters rather than vertical needles.
 const q=[xx,y+.013*s,zz];const ring=[];
 for(let j=0;j<5;j++){let b=a+6.283*j/5;ring.push([xx+r*Math.cos(b),y*.66,zz+r*Math.sin(b)*.72]);}
 for(let j=0;j<5;j++)greenGeo.tri(ring[(j+1)%5],ring[j],q,col);
 }
}
const petalPal=LOOK?LOOK.petal:[0xe3b54e,0xdcb36b,0xdad4bf,0xc59162,0xb09bb3,0xdbd1a5].map(v=>new THREE.Color(v).toArray());
function bloom(x,z,s=1,c=choose(petalPal)){if(bits?.in(x,z)){const y=rand(.13,.2)*s,r=.05*s,t=rand(0,6);bits.add(x,y*.5,z,[.014*s,y*.55,.014*s],0,0,soft(greenPal[2],1.3));for(let k=0;k<5;k++){const a=t+k*1.2566;bits.add(x+Math.sin(a)*r,y,z+Math.cos(a)*r,[r*.62,r*.36,r*.72],-.25,a,soft(c,1.12))}bits.add(x,y+r*.22,z,[r*.45,r*.38,r*.45],0,0,[.62,.36,.08]);return}
 const y=rand(.14,.26)*s,dx=rand(-.035,.035),dz=rand(-.035,.035);
 leaf(x,.02,z,Math.atan2(dz,dx),y,.023*s,Math.hypot(dx,dz),greenGeo,greenPal[2]);
 const cx=x+dx,cz=z+dz,rad=rand(.046,.072)*s,p0=[cx,y+.02,cz];
 for(let k=0;k<5;k++){const a=k*6.283/5,v=a+.55,b=a-.55;
 const p1=[cx+Math.cos(b)*rad*.72,y+.004,cz+Math.sin(b)*rad*.72],p2=[cx+Math.cos(a)*rad*1.14,y+.018,cz+Math.sin(a)*rad*1.14],p3=[cx+Math.cos(v)*rad*.72,y+.004,cz+Math.sin(v)*rad*.72];
 flowerGeo.tri(p0,p1,p2,c);flowerGeo.tri(p0,p2,p3,c);
 }
 flowerGeo.tri([cx-.014*s,y+.029,cz-.013*s],[cx,y+.03,cz+.017*s],[cx+.014*s,y+.029,cz-.013*s],new THREE.Color(0x8a672f).toArray());
}


// ---- hand-set paving: a jittered cell pattern clipped to the streets and paved lots, each stone a bevelled slab
function clip(poly,nx,nz,c){
 const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=a[0]*nx+a[1]*nz-c,db=b[0]*nx+b[1]*nz-c;
 if(da<=0)out.push(a);if((da<=0)!==(db<=0)){const t=da/(da-db);out.push([mix(a[0],b[0],t),mix(a[1],b[1],t)])}}
 return out;
}
const COBBLE=[[.88,.95,1.02],[.76,.88,.98],[.94,.96,.96],[1,.97,.85],[.86,.96,.90],[.91,.88,.81]],WARM=LOOK?LOOK.warm:[.80,.74,.64];
function pavingStone(x,z,pol,set=null){   // set: another kind of stone { rgb, tone, warm }
 if(pol.length<3)return;
 const w=Math.max(...pol.map(p=>p[0]))-Math.min(...pol.map(p=>p[0])),d=Math.max(...pol.map(p=>p[1]))-Math.min(...pol.map(p=>p[1]));
 if(w<.13||d<.13)return;
 if(pol.reduce((n,p,i)=>{const q=pol[(i+1)%pol.length];return n+p[0]*q[1]-q[0]*p[1]},0)<0)pol=[...pol].reverse();   // one winding, so the rounded tops all face the sky
 const center=[pol.reduce((a,p)=>a+p[0],0)/pol.length,pol.reduce((a,p)=>a+p[1],0)/pol.length];
 // Truncate each angular corner, then bevel the top perimeter; the carved slab is an actual mesh.
 const trim=(p,q,f)=>[mix(p[0],q[0],f),mix(p[1],q[1],f)];
 const ring=[];for(let i=0;i<pol.length;i++){const q=pol[i],a=pol[(i-1+pol.length)%pol.length],b=pol[(i+1)%pol.length];const k=set?.trim?set.trim*rand(.9,1.1):set?rand(.07,.13):sculpt?rand(.20,.30):rand(.08,.18);ring.push(trim(q,a,k),trim(q,b,k))}
 const shrink=rand(.943,.975),h=rand(.018,.037)+.034,tone=rand(...(set?set.tone:[.52,.80])),rgb=choose(set?set.rgb:LOOK?LOOK.cobble:COBBLE),warm=set?set.warm:WARM;
 const damp=.92+.08*Math.sin(x*.38+z*.27)*Math.cos(z*.61-x*.22);const col=rgb.map((v,i)=>v*tone*damp*(i===1?1.018:1)*(sculpt?warm[i]:1)),uScale=rand(.135,.205),vScale=rand(.25,.37),ux=rand(.505,.744-uScale),uy=rand(.015,.485-vScale);
 const P=(p,t,y)=>[mix(center[0],p[0],t),y,mix(center[1],p[1],t)];
 const wood=set?.cell==='wood',[ax,az]=set?.along||[1,0],wu=rand(.01,.09),wv=rand(.52,.86);   // a board: the grain picture (first cell of the lower row) runs along it
 const uv=ring.map(p=>{const X=p[0]-center[0],Z=p[1]-center[1];return wood?[wu+.07*(1+(X*ax+Z*az)/2.6),wv+.05*(1+(Z*ax-X*az)/.2)]:[ux+uScale*(.5+X/(w+.001)),uy+vScale*(.5+Z/(d+.001))]});
 const bot=ring.map(p=>P(p,shrink,.031)),mid=ring.map(p=>P(p,shrink,.039)),top=ring.map(p=>P(p,shrink*.968,h+rand(-.005,.007)));
 const peak=[center[0]+rand(-.015,.015),h+rand(.004,.010)+(set?.dome||0),center[1]+rand(-.014,.014)];
 const round=ring.map(p=>{const x=p[0]-center[0],z=p[1]-center[1],l=Math.hypot(x,z)||1,k=sculpt?1.05:.62;return[x/l*k,1,z/l*k]});   // pillow-shaped, like a pressed lump of clay
 for(let i=0;i<ring.length;i++){let j=(i+1)%ring.length;const side=col.map(v=>v*.9);
 
 if(!low){stoneGeo.tri(mid[i],top[i],top[j],side,[uv[i],uv[i],uv[j]]);stoneGeo.tri(mid[i],top[j],mid[j],side,[uv[i],uv[j],uv[j]]);}
 stoneGeo.tri(top[j],top[i],peak,col,[uv[j],uv[i],wood?[wu+.07,wv+.05]:[ux+uScale*.5,uy+vScale*.5]],[round[j],round[i],[0,1,0]]);
 }
 
}


const pavedSegs=[];for(const r of [...L.roads,...L.paths])if(['cobble','flag','square'].includes(r.type||r.mat))for(let i=1;i<r.pts.length;i++)pavedSegs.push([r.pts[i-1],r.pts[i],r.w*.5]);
const pavedLots=L.lots.flatMap(f=>[f,...(f.apron?[{...f.apron,ax:f.ax}]:[])]).filter(f=>['cobble','flag'].includes(f.surf));
const SQ=L.square||null;if(SQ)pavedLots.push({c:SQ.c,h:SQ.h,ax:[[1,0],[0,1]],surf:'cobble'});
const inRing=(x,z,g=0)=>!!SQ&&Math.hypot(x-SQ.c[0],z-SQ.c[1])<SQ.r+g;
// signed distance to the nearest paving (< 0 on it). Looked up per 4 m cell; farther than 2 m reads as 9.
const near=new Map(),nk=(i,j)=>i*1000+j,file=(x0,x1,z0,z1,fn)=>{for(let i=Math.floor((x0-2)/4);i<=Math.floor((x1+2)/4);i++)for(let j=Math.floor((z0-2)/4);j<=Math.floor((z1+2)/4);j++){const k=nk(i,j);(near.get(k)||near.set(k,[]).get(k)).push(fn)}};
yield;for(const f of pavedLots){const [u,v]=f.ax,[a,b]=f.h,ex=Math.abs(u[0])*a+Math.abs(v[0])*b,ez=Math.abs(u[1])*a+Math.abs(v[1])*b,[cx,cz]=f.c;file(cx-ex,cx+ex,cz-ez,cz+ez,f.soft||((x,z)=>{const dx=x-cx,dz=z-cz;return Math.max(Math.abs(dx*u[0]+dz*u[1])-a,Math.abs(dx*v[0]+dz*v[1])-b)}))}
yield;for(const [a,b,w] of pavedSegs){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1;file(Math.min(a[0],b[0])-w,Math.max(a[0],b[0])+w,Math.min(a[1],b[1])-w,Math.max(a[1],b[1])+w,(x,z)=>{const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)-w})}
const roadDist=(x,z)=>{let m=9;for(const fn of near.get(nk(Math.floor(x/4),Math.floor(z/4)))||[]){const d=fn(x,z);if(d<m)m=d}return m};
yield;const laid=LOOK?layStreets({L,look:LOOK,blockers,pavingStone,rnd}):null;   // a realm's own streets; the cobbles below fill what is left
const step=.48,seeds=new Map(),key=(i,j)=>i+','+j;
const PAVE=L.scape?L.half+14:HALF;   // a drawn town's roads run on to the edge of the ground
yield;for(let j=Math.floor(-PAVE/step);j<=PAVE/step;j++)for(let i=Math.floor(-PAVE/step);i<=PAVE/step;i++){yield;
 const x=i*step+rand(-.17,.17),z=j*step+rand(-.17,.17);if(roadDist(x,z)<.95)seeds.set(key(i,j),[x,z,i,j]);
}
yield;for(const [x,z,i,j] of seeds.values()){yield;
 if(roadDist(x,z)>-.10||laid?.(x,z)||inRing(x,z,.16)||blockers.hit(x,z,.03))continue;
 let poly=[[x-.75,z-.75],[x+.75,z-.75],[x+.75,z+.75],[x-.75,z+.75]];
 for(let dj=-3;dj<=3;dj++)for(let di=-3;di<=3;di++){
  if(!di&&!dj)continue;let p=seeds.get(key(i+di,j+dj));if(!p)continue;
  const [a,b]=p;poly=clip(poly,a-x,b-z,(a*a+b*b-x*x-z*z)*.5);if(!poly.length)break;
 }
 if(poly.length&&poly.some(p=>roadDist(...p)>.07))continue;
 pavingStone(x,z,poly);
}
if(SQ){const [cx,cz]=SQ.c;let r=4.3;
 const rows=[.62,.55,.60,.26,.58,.62,.56,.60,.34];const k=(SQ.r-r)/rows.reduce((a,b)=>a+b);
 rows.forEach((w0,row)=>{const w=w0*k,narrow=w0<.4,n=Math.round(6.2832*(r+w/2)/(narrow?.42:rand(.72,.86))),off=rand(0,1);
  for(let i=0;i<n;i++){const j0=(i+off+rand(-.05,.05))/n*6.2832,j1=(i+1+off+rand(-.03,.03))/n*6.2832,mid=(j0+j1)/2,P=(q,a)=>[cx+q*Math.cos(a),cz+q*Math.sin(a)];
   const x=cx+(r+w/2)*Math.cos(mid),z=cz+(r+w/2)*Math.sin(mid);pavingStone(x,z,[P(r,j0),P(r+w,j0),P(r+w,mid),P(r+w,j1),P(r,j1)].reverse());}
  r+=w;});
}
// R18 individually set warm clay bricks on original brick lot, same blocker mask and original axes.
yield;for(const f of L.lots.filter(f=>f.surf==='brick')){yield;
 const [cx,cz]=f.c,[w,d]=f.h,[u,v]=f.ax;
 const loc=(x,z,y)=>[cx+u[0]*x+v[0]*z,y,cz+u[1]*x+v[1]*z];
 let row=0;for(let z=-d+.145;z<d-.12;z+=.30,row++){
  for(let x=-w+.25+(row%2)*.25;x<w-.23;x+=.50){
   const c=loc(x,z,.05);if(blockers.hit(c[0],c[2],.20)||f.soft?.(c[0],c[2])>-.1)continue;
   const hx=rand(.225,.24),hz=rand(.125,.14),h=rand(.048,.071);
   const border=[[-hx+.035,-hz],[hx-.035,-hz],[hx,-hz+.035],[hx,hz-.035],[hx-.035,hz],[-hx+.035,hz],[-hx,hz-.035],[-hx,-hz+.035]];
   const rgb=choose([[.46,.29,.17],[.53,.34,.20],[.50,.35,.23],[.58,.42,.27],[.41,.28,.18]]).map(q=>q*rand(.84,1.13));
   const top=border.map(([a,b])=>loc(x+a*.94,z+b*.94,h)),bottom=border.map(([a,b])=>loc(x+a,z+b,.026));const uv0=rand(.28,.39),uv1=rand(.035,.29);
   const uv=border.map(([a,b])=>[uv0+.09*(a/hx+1)/2,uv1+.15*(b/hz+1)/2]);
   for(let k=0;k<8;k++){const j=(k+1)%8;stoneGeo.tri(top[k],top[j],c,rgb,[uv[k],uv[j],[uv0+.045,uv1+.075]]);
    const shade=rgb.map(q=>q*.80);stoneGeo.tri(bottom[k],top[k],top[j],shade,[uv[k],uv[k],uv[j]]);stoneGeo.tri(bottom[k],top[j],bottom[j],shade,[uv[k],uv[j],uv[j]]);
   }
  }
 }
}

// ---- fields: soft banks and furrows with small crops; on a fallow field only where bare soil is left
const hh=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const fallowNoise=(X,_,Z)=>{const x=X*.42+7,y=Z*.42+7,i=Math.floor(x),j=Math.floor(y),s=t=>t*t*(3-2*t),u=s(x-i),v=s(y-j);return (hh(i,j)*(1-u)+hh(i+1,j)*u)*(1-v)+(hh(i,j+1)*(1-u)+hh(i+1,j+1)*u)*v};
const fields=L.fields;
// a vineyard: posts and two wires along each row, the vines trained on them, grapes hanging under the leaves
function vineyard(f,loc,a,b){
 const wood=new THREE.Color(0x7d5f3f).toArray(),wire=new THREE.Color(0x5d5548).toArray(),stem=new THREE.Color(0x5b4128).toArray(),grape=[0x5a2f63,0x6d3b70,0x47295a].map(c=>new THREE.Color(c).toArray()),vine=[0x6f8f38,0x5f8234,0x86a145,0x97a348].map(c=>new THREE.Color(c).toArray());
 const bar=(x0,x1,z,y0,y1,w,c)=>{const p=(x,q,y)=>loc(x,z+q,y),side=(A,B,C,D,k)=>{const e=c.map(v=>v*k);greenGeo.tri(A,B,C,e);greenGeo.tri(A,C,D,e)};   // an upright or level bar with four sides and a top
  side(p(x0,w,y0),p(x1,w,y0),p(x1,w,y1),p(x0,w,y1),1);side(p(x1,-w,y0),p(x0,-w,y0),p(x0,-w,y1),p(x1,-w,y1),.75);side(p(x1,w,y0),p(x1,-w,y0),p(x1,-w,y1),p(x1,w,y1),.88);side(p(x0,-w,y0),p(x0,w,y0),p(x0,w,y1),p(x0,-w,y1),.88);side(p(x0,w,y1),p(x1,w,y1),p(x1,-w,y1),p(x0,-w,y1),1.12)};
 const rows=Math.max(1,Math.round((2*b-1)/2.1)),span=(2*a-1)/Math.max(1,Math.round((2*a-1)/3));
 for(let r=0;r<rows;r++){const z=-b+(r+.5)*2*b/rows;
  const out=x=>{const p=loc(x,z,0);return f.soft?.(p[0],p[2])>-.3};let xa=-a+.5,xb=a-.5;while(xa<xb&&out(xa))xa+=.3;while(xb>xa&&out(xb))xb-=.3;if(xb-xa<2)continue;   // each row as long as the field is there
  for(let x=-a+.5;x<a-.4;x+=span)if(x>=xa-.01&&x<=xb+.01){bar(x-.055,x+.055,z,0,1.45,.055,wood)}
  if(!low)for(const y of [.72,1.26])bar(xa,xb,z,y,y+.022,.011,wire);
  for(let x=-a+.7;x<a-.6;x+=low?.5:.27){if(x<xa+.1||x>xb-.1)continue;const thick=.7+.3*Math.sin(x*4.1+r);
   if(Math.abs((x+a)%1.35)<.27)bar(x-.03,x+.03,z,0,.75,.03,stem);
   for(let k=0;k<(low?4:8);k++){const q=loc(x+rand(-.18,.18),z+rand(-.15,.15),rand(.5,1.24));leaf(...q,rand(0,6.28),rand(.2,.38)*thick,rand(.24,.37),rand(.14,.3),greenGeo,choose(vine))}
   if(rnd()<.34){const s=rnd()<.5?1:-1,q=loc(x,z+s*rand(.13,.2),rand(.5,.72)),c=choose(grape),w=.062,h=.2,t=[[w,0],[0,w],[-w,0],[0,-w]];
    for(let k=0;k<4;k++){const [m,n]=t[k],[o,e]=t[(k+1)%4],A=[q[0]+m,q[1]+h,q[2]+n],B=[q[0]+o,q[1]+h,q[2]+e];greenGeo.tri(B,A,[q[0],q[1],q[2]],c.map(v=>v*(1-.12*k)));greenGeo.tri(A,B,[q[0],q[1]+h*1.25,q[2]],c.map(v=>v*1.2))}}
  }}
}
yield;for(const f of fields){yield;
 if(f.tiles)continue;   // the home farm's own tiles (farm3d.js)
 const [cx,cz]=f.c,[a,b]=f.h,[u,v]=f.ax;
 const loc=(x,z,y)=>[cx+u[0]*x+v[0]*z,y,cz+u[1]*x+v[1]*z];
 if(f.crop==='vine'){vineyard(f,loc,a,b);continue}
 const tone=f.crop==='wheat'?0xa18753:0x8a7155;
 for(let z=-b+.28;z<b-.2;z+=.57){
  let w=rand(.19,.25),h=rand(.055,.12);
  for(let x=-a+.23;x<a-.24;x+=.65){
   if(f.fallow&&fallowNoise(...loc(x+.3,z,0))<.60)continue;
   if(f.soft?.(...loc(x+.3,z,0).filter((_,i)=>i!==1))>-.25)continue;
   const e=Math.min(a-.22,x+.65);let z1=z+rand(-.035,.035),y=h*rand(.82,1.15);
   const A=loc(x,z1-w,.007),B=loc(e,z1-w,.007),C=loc(e,z1,y),D=loc(x,z1,y),E=loc(x,z1+w,.007),F=loc(e,z1+w,.007);
   const c=new THREE.Color(tone).multiplyScalar(rand(.65,1.0)).toArray(),uv=(p)=>[p[0]/1.2,p[2]/1.2];
   for(const [p,q,r] of [[A,B,C],[A,C,D],[D,C,F],[D,F,E]])fieldGeo.tri(p,q,r,c,[uv(p),uv(q),uv(r)]);
   if(f.crop!=='soil'&&rnd()<.85){
    const P=loc(x+rand(.04,.25),z1,y);
    if(!blockers.hit(P[0],P[2],.12)){
     if(f.crop==='wheat'){for(let k=0;k<4;k++){const a=rand(0,6.28);leaf(P[0]+rand(-.12,.12),P[1],P[2]+rand(-.09,.09),a,rand(.18,.38),rand(.025,.051),rand(.02,.08),greenGeo,new THREE.Color(choose([0xb69a58,0xc5aa62,0x9b853d])).toArray())}}
     else for(let k=0;k<5;k++)leaf(P[0],P[1],P[2],rand(0,6.28),rand(.11,.24),rand(.035,.07),rand(.05,.14));
    }
   }
  }
 }
}

if(LOOK)layYards({L,look:LOOK,blockers,roadDist,pavingStone,rnd,choose});
stoneGeo.mesh(stoneMat,'r18-paving',false);
const inField=(x,z,g)=>fields.some(f=>{if(f.soft)return f.soft(x,z)<g;const d=[x-f.c[0],z-f.c[1]];return Math.abs(d[0]*f.ax[0][0]+d[1]*f.ax[0][1])<f.h[0]+g&&Math.abs(d[0]*f.ax[1][0]+d[1]*f.ax[1][1])<f.h[1]+g});
// ---- planted beds along the plot edges (L.beds): a low mound of soil, a rim of small stones, leaves behind, drifts of flowers in front
yield;for(const f of L.beds||[]){yield;
 const [cx,cz]=f.c,[a,b]=f.h,[u,v]=f.ax,loc=(p,q)=>[cx+u[0]*p+v[0]*q,cz+u[1]*p+v[1]*q],soil=new THREE.Color(0x6b523b).toArray();
 const nx=Math.max(3,Math.round(a/.22)),nz=5,H=[];for(let i=0;i<=nx;i++){H.push([]);for(let j=0;j<=nz;j++){const s=2*i/nx-1,t=2*j/nz-1,rim=Math.max(Math.abs(s)**(a/b*2.2),Math.abs(t)**2.4);H[i].push([...loc(s*a,t*b*(1-.28*Math.abs(s)**(a/b*3))),.012+.11*Math.max(0,1-rim)*rand(.75,1.2)])}}
 const P=q=>[q[0],q[2],q[1]],uv=q=>[q[0]/1.1,q[1]/1.1];
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const A=H[i][j],B=H[i+1][j],C=H[i+1][j+1],D=H[i][j+1],c=soil.map(q=>q*rand(.78,1.12));fieldGeo.tri(P(A),P(B),P(C),c,[uv(A),uv(B),uv(C)]);fieldGeo.tri(P(A),P(C),P(D),c,[uv(A),uv(C),uv(D)])}
 const rimN=Math.round((a+b)*4/.27);for(let i=0;i<rimN;i++){let t=i/rimN*(a+b)*4,x,z;if(t<2*a){x=-a+t;z=-b}else if((t-=2*a)<2*b){x=a;z=-b+t}else if((t-=2*b)<2*a){x=a-t;z=b}else{x=-a;z=b-(t-2*a)}
  if(rnd()<.93){const q=loc(x*.985+rand(-.03,.03),z*(1-.28*Math.abs(x/a)**(a/b*3))+rand(-.03,.03));borderStones.push([...q,rand(.085,.145),rand(.75,1.25)])}}
 if(garden.on){   // modelled plants in three rows, each a few steps of one kind
  for(const [z,k,gap,s0,s1] of [[b*.5,0,.38,.95,1.25],[b*.04,1,.37,1,1.3],[-b*.46,2,.37,.95,1.25]]){let kind=garden.row(k),left=2+Math.floor(rnd()*3);
   for(let x=-a+.22;x<a-.14;x+=gap){if(left--<1){kind=garden.row(k);left=2+Math.floor(rnd()*3)}const q=loc(x+rand(-.06,.06),z+rand(-.06,.06));if(kind&&!blockers.hit(...q,.05))garden.add(kind,...q,rand(s0,s1),.04)}}
  continue}
 const pal=[choose(petalPal),choose(petalPal),choose(petalPal)];
 for(let x=-a+.18;x<a-.1;x+=.24){const g=pal[Math.floor((x+a)/1.3)%3];
  for(const [z,k] of [[b*.52,0],[b*.08,1],[-b*.42,2]]){const q=loc(x+rand(-.08,.08),z+rand(-.07,.07));if(blockers.hit(...q,.05))continue;
   if(k===0){if(bits?.in(...q)){tuft(q[0],q[1],rand(1.7,2.3))}else for(let i=0;i<7;i++)leaf(q[0]+rand(-.06,.06),.06,q[1]+rand(-.06,.06),rand(0,6.28),rand(.26,.52),rand(.05,.095),rand(.08,.2));if(rnd()<.55)bloom(q[0],q[1],rand(1.9,2.5),g)}
   else if(k===1){rosette(q[0],q[1],rand(1.6,2.3));bloom(q[0]+rand(-.07,.07),q[1]+rand(-.07,.07),rand(1.6,2.1),g)}
   else{tuft(q[0],q[1],rand(1.1,1.7));for(let i=0;i<2;i++)bloom(q[0]+rand(-.1,.1),q[1]+rand(-.08,.08),rand(1.2,1.6),rnd()<.8?g:choose(petalPal))}}}
 for(let x=-a+.7;x<a-.6;x+=rand(1.5,2.6))if(rnd()<.6)decorBushes.push([...loc(x,b*.25),rand(.17,.27),rand(0,6.28),rnd()<.5?'plant-bush-flowers':'plant-bush']);
}

fieldGeo.mesh(soilMat,'r18-soil',false);
// ---- growth along walls and paving edges
yield;for(const b of L.buildings){yield;
 const box=info[b.model];if(!box)continue;
 for(let k=0;k<100;k++){
  let a=rand(0,6.28),rx=(box.max[0]-box.min[0])*.5*(b.s||1)+rand(.3,1.1),rz=(box.max[1]-box.min[1])*.5*(b.s||1)+rand(.3,1.1);
  let ox=rx*Math.cos(a),oz=rz*Math.sin(a),rot=b.rot||0,x=b.x+ox*Math.cos(rot)+oz*Math.sin(rot),z=b.z-ox*Math.sin(rot)+oz*Math.cos(rot);
  if(roadDist(x,z)<.32||blockers.hit(x,z,.35)||(b.door&&Math.hypot(x-b.door[0],z-b.door[1])<2.2))continue;
  if(L.paths.some(p=>p.pts.some(([px,pz])=>Math.hypot(px-x,pz-z)<p.w*.5+.40)))continue;
  tuft(x,z,rand(.7,1.3));if(k%3===0)rosette(x,z,rand(.8,1.4));if(k%7===0)bloom(x,z,rand(.75,1.1));
 }
}
yield;for(const [x,z] of seeds.values()){yield;
 const d=roadDist(x,z);if(d<.10||d>.55||rnd()>.56*KEEP||blockers.hit(x,z,.20))continue;
 tuft(x,z,rand(.52,.90));if(rnd()<.28)mossClump(x,z,rand(.6,.9));
}
const extraStones=[];
const wildArgs={THREE,S,L,garden,blockers,roadDist,inField,rnd,choose,leaf,tuft,rosette,bloom,mossClump,low,pebbles:extraStones,bushes:decorBushes,zone:bits?.in,tri:(a,b,c,col)=>greenGeo.tri(a,b,c,col),flower:(a,b,c,col)=>flowerGeo.tri(a,b,c,col)};
const grown=LOOK?plantWild({...wildArgs,look:LOOK}):garden.on?plantWild({...wildArgs,only:true,look:{id:'fernvale',land:'grass',leaf:greenPal,petal:petalPal,wild:[],drifts:L.half*L.half*.07}}):null;
// phones: shrubs keep a share of their leaf cards, as the trees do in buildTown
{const groups=new Map();
 for(const p of [...decorBushes,...garden.put]){const k=[p[4],Math.floor(p[0]/24),Math.floor(p[1]/24)].join('|');(groups.get(k)||groups.set(k,[]).get(k)).push(p)}
 const q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),v=new THREE.Vector3(),scale=new THREE.Vector3(),mx=new THREE.Matrix4();
 for(const [k,group] of groups){const type=k.split('|')[0],model=MODELS[type];if(!model)continue;
  model.updateMatrixWorld(true);model.traverse(o=>{if(!o.isMesh)return;
   const m=new THREE.InstancedMesh(o.geometry,o.material,group.length);m.name=type;
   group.forEach(([x,z,s,a,,y=-.015],i)=>{q.setFromAxisAngle(up,a);mx.compose(v.set(x,y,z),q,scale.set(s,s,s)).multiply(o.matrixWorld);m.setMatrixAt(i,mx)});m.castShadow=!low&&group[0][6]!==false;m.receiveShadow=true;m.computeBoundingSphere();S.add(m);
  });
 }}
// raised moss on the roofs: sampled on faces whose texture lies in the clay part of the atlas
if(!low&&roofMoss){
yield;for(const b of L.buildings){yield;
 const model=MODELS[b.model];if(!model)continue;model.updateMatrixWorld(true);
 const A=b.rot||0,sc=b.s||1;
 model.traverse(o=>{
  if(!o.isMesh||!o.geometry.index||!o.geometry.attributes.uv)return;
  const g=o.geometry,P=g.attributes.position,U=g.attributes.uv,I=g.index,V=new THREE.Vector3(),N=new THREE.Vector3();
  for(let n=0;n<Math.min(2400,I.count/3);n++){
   const k=Math.floor(rnd()*I.count/3)*3,ids=[I.getX(k),I.getX(k+1),I.getX(k+2)];
   if(ids.some(i=>U.getX(i)<.25||U.getX(i)>=.50||U.getY(i)>=.50))continue;
   const pts=ids.map(i=>new THREE.Vector3().fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld));
   N.subVectors(pts[1],pts[0]).cross(new THREE.Vector3().subVectors(pts[2],pts[0])).normalize();if(N.y<.20)continue;
   V.copy(pts[0]).add(pts[1]).add(pts[2]).multiplyScalar(1/3);
   if(V.y<2||Math.sin(V.x*2.1+V.z*.9)*Math.cos(V.z*2.2-V.x*.4)<.32)continue;
   const world=p=>[b.x+(p.x*Math.cos(A)+p.z*Math.sin(A))*sc,p.y*sc-.04,b.z+(-p.x*Math.sin(A)+p.z*Math.cos(A))*sc];
   const t=new THREE.Vector3(0,1,0).cross(N).normalize(),v=N.clone().cross(t).normalize();
   const col=choose(mossPal).map(c=>c*rand(.70,.92));
   for(let cl=0;cl<3;cl++){const r=rand(.023,.052),base=V.clone().addScaledVector(N,.009).addScaledVector(t,rand(-.053,.053)).addScaledVector(v,rand(-.045,.045)),peak=base.clone().addScaledVector(N,rand(.013,.028));
   for(let j=0;j<5;j++){const f=i=>world(base.clone().addScaledVector(t,Math.cos(i*1.2566)*r).addScaledVector(v,Math.sin(i*1.2566)*r*.78));roofGeo.tri(f(j),f(j+1),world(peak),col)}}
   
  }
 });
}
roofGeo.mesh(plantMat,'r18-roof-moss',false);
}
// ---- lawns, and ankle-high growth over the abandoned farm
yield;for(let k=0;k<Math.round(4*HALF*HALF/16*KEEP);k++){yield;
 const x=rand(PX0,PX1),z=rand(PZ0,PZ1);if(roadDist(x,z)<1.25||blockers.hit(x,z,.55)||inField(x,z,.55)||Math.sin(x*.7+z*.23)*Math.cos(z*.55)<.25)continue;
 for(let i=0;i<4;i++){const xx=x+rand(-.38,.38),zz=z+rand(-.38,.38);tuft(xx,zz,rand(.6,1.2));if(i===0&&rnd()<.32)bloom(xx,zz,.82)}
}
if(L.farm?.state==='wild'){const [[X0,Z0],[X1,Z1]]=L.farm.fence;for(let k=0;k<5200*KEEP;k++){const x=rand(X0,X1),z=rand(Z0,Z1);
 if((x>-70.6&&z<5)||(x>-63&&z<20.5&&rnd()<.8)||(x>-55&&z<15.4)||roadDist(x,z)<.3||inField(x,z,.1)||blockers.hit(x,z,.15))continue;tuft(x,z,rand(.9,2.1));if(k%9===0)rosette(x,z,rand(1,1.7));if(k%23===0)bloom(x,z,rand(.8,1.2))}}
greenGeo.mesh(plantMat,'r18-green',false);flowerGeo.mesh(plantMat,'r18-flowers',false);
// ---- small stones: bed rims, gravel lots, lanes
const pebbles=[...borderStones,...extraStones];
yield;for(const f of gravelLots){const [a,b]=f.h,[u,v]=f.ax;const worn=isWorn(f),A=a+(worn?2:0),B=b+(worn?2:0);for(let i=0;i<a*b*28*KEEP;i++){const x=rand(-A,A),z=rand(-B,B),X=f.c[0]+u[0]*x+v[0]*z,Z=f.c[1]+u[1]*x+v[1]*z,e=worn?courtDist(f,X,Z):-1;if(e>.5)continue;if(worn&&e>-1&&i%5===0&&roadDist(X,Z)>.4&&!blockers.hit(X,Z,.2)){pebbles.push([X,Z,rand(.08,.2),rand(.7,1.3)]);continue}if(roadDist(X,Z)>.05&&!blockers.hit(X,Z,.03))pebbles.push([X,Z,rand(.035,.085),rand(.7,1.3)])}}
yield;for(const [a,b,w] of dirtSegs){const n=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let i=0;i<n*5*KEEP;i++){const t=rnd(),off=(rnd()<.5?-1:1)*w*Math.sqrt(rand(.25,1.35)),X=a[0]+(b[0]-a[0])*t-(b[1]-a[1])/n*off,Z=a[1]+(b[1]-a[1])*t+(b[0]-a[0])/n*off;if(roadDist(X,Z)>.05&&!blockers.hit(X,Z,.05))pebbles.push([X,Z,rand(.03,.11),rand(.6,1.3)])}}
{const cells=new Map(),geo=new THREE.DodecahedronGeometry(1,0),mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),d=new THREE.Object3D(),tones=[0x908066,0xada18a,0x79796a,0x9e987d].map(c=>new THREE.Color(c));
 for(const p of pebbles){const k=Math.floor(p[0]/24)*1000+Math.floor(p[1]/24);(cells.get(k)||cells.set(k,[]).get(k)).push(p)}
 for(const list of cells.values()){list.sort((a,b)=>b[2]-a[2]);/* the largest first: far off only these are drawn (far-models.js few) */const m=new THREE.InstancedMesh(geo,mat,list.length);list.forEach(([x,z,r,sc],i)=>{d.position.set(x,r*.25,z);d.scale.set(r,r*.5,r*sc);d.rotation.set(rand(-.2,.2),rand(0,6.283),rand(-.2,.2));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,choose(tones))});m.name='r18-pebbles';m.receiveShadow=true;m.computeBoundingSphere();S.add(m)}}

bits?.mesh(S);
return {grown,soil:soilMat,tris:S.children.reduce((n,o)=>n+(/^r18-/.test(o.name)&&o.geometry?(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1):0),0)};
}

const sky=makeSky(THREE);   // js/town3d/sky.js
return {materials,dress:o=>run(dressSteps(o)),dressEased:o=>ease(dressSteps(o)),sky};
}
