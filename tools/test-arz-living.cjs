'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const store={};global.window=global;global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};
global.Image=class{constructor(){this.complete=true;this.naturalWidth=this.width=this.height=384}};
for(const name of ['asset-manifest','tactics-sprites','hero-variant','hero-motion','hero-stances','arz-living','character-scale-adjust-data','character-scale-adjust','char-size'])
 vm.runInThisContext(fs.readFileSync('js/'+name+'.js','utf8'));
const A=ArzLiving,H=HeroStances;
const unique=new Set();
for(let d of ['SW','SE','NE','NW']){
 const base=d.includes('N')?'NE':'SW';
 const idle=HeroMotion.frame(TACTICS_SPRITES,d,10,false);
 assert.equal(idle.src,A.file(0,base));assert.equal(A.sample(idle.src,0).b,+d.includes('N'));
 assert.equal(idle.flipImage,['SE','NE'].includes(d));
 for(let id=0;id<A.poses.length;id++){
  if(!A.supported(id,base)){assert.equal(A.file(id,base),null);continue}
  const f=A.file(id,base);unique.add(f);
  if([10,25,26,27].includes(id))assert(fs.existsSync(f.replace('.webp','-grip.webp')),f);
  assert(fs.existsSync(f),f);
  assert.deepEqual(A.sample(f,0),A.sample(f,8000));
  assert.deepEqual(A.uniforms(A.sample(f,111)).map(x=>x.length),[4,4,4,4]);
  for(let t=0;t<8000;t+=91){
   const r=A.sample(f,t);assert(r.ankle<=305);assert(A.uniforms(r).flat().every(Number.isFinite));
   if(base==='NE')assert.equal(r.blink,0);
  }
 }
 for(const [card,focus] of [['thunder','wand'],['flame','orb']]){
  for(const frame of [1,2]){
   const pose=H.action('male',null,'cast',frame,d,card);
   assert.equal(pose.src.split('?')[0],A.file(frame===1?(focus==='wand'?15:12):(focus==='wand'?22:20),base));
   assert.equal(pose.flip,d!==base);
   assert.equal(pose.held.src,pose.src.replace('.webp','-grip.webp'));
   assert(fs.existsSync(pose.held.src.split('?')[0]));
   assert.equal(H.action('male',focus,'cast',frame,d).src,pose.src);
   const heroine=H.action('female',null,'cast',frame,d,card);
   assert(heroine.src.includes('hero-female/') && fs.existsSync(heroine.src.split('?')[0]));
   assert.equal(heroine.flip,d!==base);
   assert(fs.existsSync(heroine.held.src.split('?')[0]));
   assert(Number.isFinite(H.palmOf(heroine).x));
   assert.equal(H.action('male','staff','cast',frame,d,card).src.split('?')[0],A.file(17+frame,base));
   assert.equal(H.action('male','tome','cast',frame,d,card).src.split('?')[0],A.file(21,base));
  }
 }
 let seen=new Set();
 for(let t=0;t<60000;t+=500){const f=H.villageIdle('male',d,t,0);if(f){seen.add(f.pose);assert(A.sample(f.src,t));assert.equal(f.flipImage,d!==base)}}
 assert.equal(seen.size,6);
 for(let k of [null,'sword','bow','hammer','staff','tome']){
  const f=H.pick('male',k,d);assert(A.sample(f.src,0));const ready=H.pick('female',k,d);
  if(k==='tome'){assert(ready.held && !ready.anchor)}else{
   assert.equal(ready.flip,d!==base);
   assert(ready.src.includes('hero-female/stance/'+f.group+'-'+base.toLowerCase()+'.webp'));
   assert(fs.existsSync(ready.src.split('?')[0]));
   if(k){
    if(k!=='bow')assert(fs.existsSync(ready.grip.src.split('?')[0]));
    const a=H.pick('female',k,base).anchor;
    assert.equal(ready.anchor.x,d===base?a.x:1-a.x);
    assert.equal(ready.anchor.a,d===base?a.a:k==='bow'?180-a.a:-a.a);
   }else assert(!ready.grip && !ready.anchor);
  }
  if(k==='tome'){assert.equal(f.anchor,null);assert.equal(f.held.src,f.src.replace('.webp','-grip.webp'));assert(fs.existsSync(f.held.src.split('?')[0]))}
  if(k&&k!=='tome'){const a=H.ANCHOR[f.group+':'+base];const two=H.FISTS['male:'+f.group+':'+base],x=two?two[0][0]:a.x;assert.equal(f.anchor.x,d===base?x:1-x);if(two)assert.equal(f.anchor.f[0][0],d===base?two[1][0]:1-two[1][0])}
 }
 for(let kind of ['drink','cast','victory']){
  const f=H.action('male','tome',kind,1,d);assert(A.sample(f.src,0));if(kind!=='victory')assert(fs.existsSync(f.held.src.split('?')[0]))
 }
 const femalePoses=new Set();
 for(let t=0;t<60000;t+=500){
  const v=H.villageIdle('female',d,t,0);if(!v)continue;
  femalePoses.add(v.pose);assert(v.src.startsWith('assets/characters/hero-female/village/'));
  assert.equal(v.flipImage,d!==base);assert(fs.existsSync(v.src.split('?')[0]));
 }
 assert.equal(femalePoses.size,6);assert.equal(H.villageIdle('female',d,1000),null);
 for(const weapon of [null,'sword','bow','knife','hammer']){
  const win=H.action('female',weapon,'victory',1,d), sword=weapon==='sword'||weapon==='knife';
  assert.equal(win.flip,d!==base);assert(win.src.includes('hero-female/victory/victory-'+base.toLowerCase()+'-'+(sword?2:1)+'.webp'));
  assert.equal(!!win.grip,sword);assert.equal(!!win.anchor,sword);
  if(sword){assert(fs.existsSync(win.grip.src.split('?')[0]));const a=H.action('female',weapon,'victory',1,base).anchor;assert.equal(win.anchor.x,d===base?a.x:1-a.x)}
 }
 const drink=H.action('female',null,'drink',1,d);assert(drink.src.includes('hero-female/idle/item-use-'));assert.equal(drink.flip,d!==base);assert(!drink.held);
 assert(H.extra('male','idle/weight-shift',d));
}
assert.equal(unique.size,58);
for(const dir of ['SW','SE','NE','NW']){
 const unit={},base=dir.includes('N')?'NE':'SW';
 assert(!A.shift(unit,0));
 for(const phase of [0,1,2,3]){
  const t=phase*11800+9900;
  assert(A.shift(unit,t));assert.equal(A.waitPhase(unit,t),phase%3);
  const f=H.waiting('male',dir,A.waitPhase(unit,t));
  assert.equal(f.src.split('?')[0],A.file(base==='NE'||phase%3===0?17:27+phase%3,base));
  assert.equal(f.flip,dir!==base);
  const idle=H.waiting('female',dir,phase%3);assert(idle.src.includes('hero-female/idle/'+(base==='NE'||phase%3===0?'weight-shift':phase===1?'look-left':'look-right')+'-'));assert.equal(idle.flip,dir!==base);
 }
 A.resetShift(unit);assert(!A.shift(unit,60000));assert.equal(A.waitPhase(unit,60000),0);
}
const u={};assert(!A.shift(u,0));assert(A.shift(u,9900));A.resetShift(u);assert(!A.shift(u,9910));
assert.equal(A.frame(new Image(),'unknown',0),null);
const path=A.file(0,'SW');assert.equal(A.sample(path,1530).blink,1);
(async()=>{
const other=A.file(1,'NE');
store['agrenor.arz.living.v1']=JSON.stringify({[path]:{motion:1.2}});
assert.deepEqual(A.config(path),{});
let remote='window.ARZ_LIVING_DEFAULTS='+JSON.stringify({[other]:{wind:.7}})+';';
const git={readText:async()=>remote,commit:async(_msg,build,_status,opt)=>{
 assert.equal(opt.now,true);const [f]=await build({read:git.readText});
 assert.equal(f.path,'js/arz-living-data.js');remote=f.content;return 'v.test';}};
await A.refresh(git);assert.equal(A.config(other).wind,.7);
await assert.rejects(A.save(path,{dx:1000},git));
await assert.rejects(A.save('unknown',{},git));
assert.equal(await A.save(path,{motion:0},git),'v.test');
assert(remote.includes(other));assert.equal(JSON.parse(store['agrenor.arz.living.v1'])[path].motion,1.2);
remote=remote.replace('"motion": 0','"motion": 1');
await assert.rejects(A.save(path,{motion:.8},git),/Repo/);
assert.equal(A.config(path).motion,0);
assert(A.sample(path,300).x===0 && A.sample(path,300).y===0);
global.document={createElement:()=>({getContext:()=>null})};
assert.equal(A.frame(new Image(),path,0),null);
const html=fs.readFileSync('arz-living.html','utf8');
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
for(const p of ['world-map','place-interior','village-place','village-town','battle-field'])assert(fs.readFileSync(p+'.html','utf8').includes('js/arz-living.js'));
console.log('✓ 58 registered sources, 4 views, 6 village poses, gear, item, cast, shift, settings and fallback');

assert.equal(Object.keys(JSON.parse(fs.readFileSync('data/arz-palette-preview.json','utf8'))).length,48);
assert(html.includes('grid-template-rows:clamp(')&&html.includes('overflow-y:auto'));
})().catch(err=>{console.error(err);process.exitCode=1});
