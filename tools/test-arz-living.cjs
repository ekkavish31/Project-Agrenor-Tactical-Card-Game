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
  const f=A.file(id,base);unique.add(f);assert(fs.existsSync(f),f);
  assert.deepEqual(A.sample(f,0),A.sample(f,8000));
  assert.deepEqual(A.uniforms(A.sample(f,111)).map(x=>x.length),[4,4,4,4]);
  for(let t=0;t<8000;t+=91){
   const r=A.sample(f,t);assert(r.ankle<=305);assert(A.uniforms(r).flat().every(Number.isFinite));
   if(base==='NE')assert.equal(r.blink,0);
  }
 }
 let seen=new Set();
 for(let t=0;t<60000;t+=500){const f=H.villageIdle('male',d,t,0);if(f){seen.add(f.pose);assert(A.sample(f.src,t));assert.equal(f.flipImage,d!==base)}}
 assert.equal(seen.size,6);
 for(let k of [null,'sword','bow','hammer','staff','tome']){
  const f=H.pick('male',k,d);assert(A.sample(f.src,0));assert(!H.pick('female',k,d))
 }
 for(let kind of ['drink','cast','victory']){
  const f=H.action('male','tome',kind,1,d);assert(A.sample(f.src,0));if(kind!=='victory')assert(fs.existsSync(f.held.src))
 }
 assert(!H.action('female',null,'drink',1,d));
 assert(H.extra('male','idle/weight-shift',d));
}
assert.equal(unique.size,50);
const u={};assert(!A.shift(u,0));assert(A.shift(u,9900));A.resetShift(u);assert(!A.shift(u,9910));
assert.equal(A.frame(new Image(),'unknown',0),null);
const path=A.file(0,'SW');assert.equal(A.sample(path,1530).blink,1);
A.save(path,{motion:0});assert(A.sample(path,300).x===0 && A.sample(path,300).y===0);
global.document={createElement:()=>({getContext:()=>null})};
assert.equal(A.frame(new Image(),path,0),null);
const html=fs.readFileSync('arz-living.html','utf8');
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
for(const p of ['world-map','place-interior','village-place','village-town','battle-field'])assert(fs.readFileSync(p+'.html','utf8').includes('js/arz-living.js'));
console.log('✓ 50 registered sources, 4 views, 6 village poses, gear, item, cast, shift, settings and fallback');
