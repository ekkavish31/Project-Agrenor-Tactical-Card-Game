const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('js/game-cursor.js','utf8');
function setup(reduced=false){
 const events={},raf=new Map(),images=[],made=[];let rid=0;
 const classes=()=>{const s=new Set();return {add:(...a)=>a.forEach(x=>s.add(x)),remove:(...a)=>a.forEach(x=>s.delete(x)),contains:x=>s.has(x),toggle:(x,v)=>{v??=!s.has(x);v?s.add(x):s.delete(x);return v},[Symbol.iterator]:()=>s.values()}};
 const node=()=>({nodeType:1,tagName:'CANVAS',dataset:{},at:{},getAttribute(k){return this.at[k]??null},setAttribute(k,v){this.at[k]=v},removeAttribute(k){delete this.at[k]},sheet:{cssRules:[],insertRule(r,i){this.cssRules.splice(i,0,{selectorText:r.split('{')[0],text:r,style:{cursor:'',setProperty(){}}})}},getContext:()=>({drawImage(){}}),toBlob(f){f({})},style:{},classList:classes(),hasAttribute:()=>false,closest:()=>null,appendChild(n){n.parentNode=this},parentElement:null});
 const html=node(),body=node(),head=node(),add=(k,f)=>(events[k]??=[]).push(f);
 const document={documentElement:html,body,head,createElement:t=>{const n=node();made.push([t,n]);return n},querySelectorAll:()=>[],addEventListener:add};
 const ctx={document,location:{search:''},localStorage:{getItem:()=>null,setItem(){}},matchMedia:q=>({matches:q.includes('pointer:fine')||reduced}),Image:class{constructor(){images.push(this)}decode(){return Promise.resolve()}},URL:{createObjectURL:()=>'blob:x'},addEventListener:add,getComputedStyle:()=>({cursor:'default'}),requestAnimationFrame:f=>{raf.set(++rid,f);return rid},cancelAnimationFrame:i=>raf.delete(i),performance:{now:()=>0},innerWidth:1000,innerHeight:800};
 vm.runInNewContext(source,ctx);
 const fire=(name,target)=>{for(const f of events[name]||[])f({target,clientX:200,clientY:200,pointerType:'mouse',button:0})};
 const tick=t=>{const pending=[...raf];raf.clear();pending.forEach(([,f])=>f(t))};
 const target=node();target.dataset.agc='door';return {ctx,html,body,made,images,target,fire,tick};
}
const settle=()=>new Promise(r=>setImmediate(()=>setImmediate(r)));
(async()=>{
{
 const e=setup();e.fire('pointermove',e.target);e.tick(0);
 assert.equal(e.ctx.GameCursor.kind(),'door');assert.equal(e.ctx.GameCursor.debug().seq,null,'image loading keeps OS fallback');
 e.images.find(x=>x.src.endsWith('/door-atlas.webp')).onload();await settle();
 assert(e.ctx.GameCursor.debug().seq.loop);assert(/^door\d$/.test(e.target.getAttribute('data-agcf')),'the frame is a CSS cursor of the element under the pointer');
 assert(!e.made.some(([t])=>t==='div'),'v98.1705 · nothing on the page follows the pointer: the OS draws every frame');
 e.tick(490+30);const seq=e.ctx.GameCursor.debug().seq;assert.equal(seq.f,7,'fully open');e.tick(18*70+30);assert.equal(e.ctx.GameCursor.debug().seq.f,8,'after the last arrow frame the arrow starts again, the door stays open');
 e.target.dataset.agc='';e.fire('pointermove',e.target);e.tick(800);assert.equal(e.ctx.GameCursor.kind(),'arrow');assert.equal(e.ctx.GameCursor.debug().seq,null);assert.equal(e.target.getAttribute('data-agcf'),null);
 e.target.dataset.agc='door';e.fire('pointermove',e.target);e.tick(900);assert(e.ctx.GameCursor.debug().seq);e.fire('blur',e.target);assert.equal(e.ctx.GameCursor.debug().seq,null);
 e.fire('pointermove',e.target);assert(e.ctx.GameCursor.debug().seq,'return restarts door');e.ctx.GameCursor.enable(false);assert.equal(e.ctx.GameCursor.kind(),'');assert.equal(e.ctx.GameCursor.debug().seq,null);
}
{
 const e=setup(true);e.images.find(x=>x.src.endsWith('/door-atlas.webp')).onload();await settle();e.fire('pointermove',e.target);e.tick(0);assert.equal(e.ctx.GameCursor.kind(),'door');assert.equal(e.ctx.GameCursor.debug().seq,null,'reduced motion uses static door');assert(e.html.classList.contains('agc-os-door'));
}
for(const f of ['js/game-cursor.js','js/shift-walk.js','js/ui-preload.js','js/interior.js','village-place.html','village-town.html'])assert(!/agc = 'walk'|k ?= ?'walk'|walk: \[24|'talk', 'walk'/.test(fs.readFileSync(f,'utf8')),f+': the footprint cursor is gone (v98.1720)');
assert(!/cursor:\s*none/.test(source),'the OS cursor is never hidden');
for(const file of ['assets/cursor/door-atlas.webp','assets/cursor/os-door.png','assets/cursor/os-door@2x.png'])assert(fs.existsSync(file));
console.log('PASS door animation/fallback, delayed art, hover transition, blur/re-entry, disable and reduced motion');
})().catch(e=>{console.error(e);process.exit(1)});
