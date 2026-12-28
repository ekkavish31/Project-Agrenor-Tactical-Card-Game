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
console.log(n+' monster view/pose routes passed; both registries and fallback files present');})().catch(e=>{console.error(e);process.exitCode=1});
