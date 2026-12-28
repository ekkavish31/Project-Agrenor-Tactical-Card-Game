const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const kinds=['murk','hunger','hungerRoot','alarmHorn','byrexael','soulCore'];
const root=require('node:path').resolve(__dirname,'..');
const c={window:{},performance:{now:()=>0},console};
/* the real size of a webp, from its header */
const size=f=>{const b=fs.readFileSync(f),t=b.toString('latin1',12,16);if(t==='VP8X')return[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(t==='VP8L'){const v=b.readUInt32LE(21);return[1+(v&16383),1+(v>>>14&16383)]}return[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383]};
class FakeImage{constructor(){this.complete=true}set src(v){[this.naturalWidth,this.naturalHeight]=size(root+'/'+v.split('?')[0]);this.onload?.()}}
c.Image=FakeImage;vm.createContext(c);
vm.runInContext(fs.readFileSync(root+'/js/asset-manifest.js','utf8'),c);
vm.runInContext(fs.readFileSync(root+'/js/monster-animation.js','utf8'),c);
const M=c.window.MonsterArt,registry=c.window.ASSET_MANIFEST.assets,j=JSON.parse(fs.readFileSync(root+'/data/asset-manifest.json'));
(async()=>{let n=0;for(const kind of kinds){await M.prepare(kind);for(const dir of ['SE','SW','NE','NW'])for(const pose of ['idle','walk','windup','strike','cast','special','guard','hit','down']){
const clip=M.resolveClip(kind,dir,pose);assert(clip,kind+' '+dir+' '+pose);assert.equal(clip.mirror,dir==='SW'||dir==='NW');
const [w,h]=size(root+'/'+registry.find(a=>a.id===clip.id).file);const frame=M.frame(kind,dir,{pose},pose==='down'?0:1,0,kind+dir+pose);assert(frame);assert(frame.sx>=0&&frame.sy>=0&&frame.sx+frame.sw<=w&&frame.sy+frame.sh<=h);assert(frame.pivot[1]>0&&frame.pivot[1]<=1);assert(frame.renderHeight>0);
const a=registry.find(a=>a.id===clip.id);assert(fs.existsSync(root+'/'+a.file));assert.deepEqual(JSON.parse(JSON.stringify(a)),j.assets.find(x=>x.id===a.id));n++;
}for(const suffix of ['.webp','-back.webp'])assert(fs.existsSync(root+'/assets/enemies/'+kind+suffix));assert(fs.existsSync(root+'/assets/cards/portraits/en-'+kind+'.webp'));}
/* v98.1739 · twelve walks: a monster keeps its size and its line on the ground when it starts to walk (standing picture = 512x768, drawn as high as renderHeight 1) */
const walks=['blightWolf','blightBat','nulethSoldier','blightApe','charger','forestBear','iceStag','thornHog','swampCroc','leech','sandCrab','sandCentipede'];
// Verify the active sheets using the actual renderer and exact frame timing, then test the full legacy fallback below.
for(const kind of walks){
 await M.prepare(kind);
 for(const dir of ['SE','SW','NE','NW']){
  const id=kind+'-active-'+dir,clip=M.resolveClip(kind,dir,'walk'),a=registry.find(x=>x.id===clip.id);
  assert.equal(a.pose,'walk8');assert.equal(clip.mirror,dir==='SW'||dir==='NW');
  assert.deepEqual(JSON.parse(JSON.stringify(a)),j.assets.find(x=>x.id===a.id));
  assert.deepEqual(size(root+'/'+a.file),[2048,1024]);assert.equal(a.animation.frames,8);
  for(let i=0;i<=8;i++){
   const f=M.frame(kind,dir,{walking:true},1,i*a.animation.timings[0]/M.speed,id);
   assert.equal(f.frame,i%8);assert.equal(f.sx,(i%4)*512);assert.equal(f.sy,Math.floor(i%8/4)*512);
   assert.equal(f.flip,clip.mirror);assert.equal(f.pose,'walk');assert(f.pivot[0]>.35 && f.pivot[0]<.65 && f.pivot[1]>0 && f.pivot[1]<=1);
   assert(Math.abs(f.renderHeight*f.barHeight-1)<.001);assert(f.renderHeight>.4&&f.renderHeight<1.1)
  }
  n++;
 }
}
c.window.ASSET_MANIFEST.assets=registry.filter(a=>a.pose!=='walk8');
M.reset();
for(const kind of walks){await M.prepare(kind);for(const dir of ['SE','SW','NE','NW']){const clip=M.resolveClip(kind,dir,'walk');assert(clip,kind+' '+dir+' walk');assert.equal(clip.mirror,dir==='SW'||dir==='NW');
const a=registry.find(a=>a.id===clip.id),an=a.animation,[w,h]=size(root+'/'+a.file);/* v98.1739 · 16 pictures a step (tools/characters/monster-between.py), all of one size on one pivot */ assert.deepEqual([w,h],[...a.size]);const[cw,ch]=a.frameSize;assert.deepEqual([w,h],[cw*an.columns,ch*an.rows]);assert(w*h<2*1024*1024,'a walk must stay small: the cache holds 24 M pixels');for(const k of ['renderHeights','pivots','barHeights','timings'])assert.equal(an[k].length,16);assert.equal(an.frames,16);if(an.indices)assert.deepEqual([...an.indices],[0,1,2,3,4,5,6,7,8,7,6,5,4,3,2,1]);
for(let i=0;i<16;i++){const f=M.frame(kind,dir,{walking:true},1,i*an.timings[0]*2+1,kind+dir);if(!i)continue;const q=an.indices?.[i]??i;assert.equal(f.frame,i);assert.equal(f.sx,q%an.columns*cw);assert.equal(f.sy,Math.floor(q/an.columns)*ch);assert.equal(f.renderHeight,an.renderHeights[i]);assert(Math.abs(f.renderHeight*f.barHeight-1)<.001,'the HP bar must stand where it stands over the standing picture');assert(f.renderHeight>.4&&f.renderHeight<1.1);assert(f.pivot[0]>.35&&f.pivot[0]<.6)}
assert(new Set(an.renderHeights).size===1&&new Set(an.pivots.map(String)).size===1)}n+=4}
console.log(n+' monster view/pose routes passed; both registries and fallback files present');})().catch(e=>{console.error(e);process.exitCode=1});
