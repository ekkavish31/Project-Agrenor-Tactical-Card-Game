/* Desktop Cutscene player: the fixed painting must not change when sprites move. */
const {chromium}=require('playwright'), assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..');
const B=require('../js/dialogue-backdrops.js');
require('../js/living-dialogue.js');
const keys=Object.keys(B.IMG),moving=[];
for(const key of keys){
 const p=LivingDialogue.profile(B.IMG[key]);
 assert.equal(p.id,key);
 assert.equal(LivingDialogue.profile(B.IMG[key]+'?v=2').still,p.still);
 assert.ok(LivingDialogue.background(B.IMG[key]).includes(p.still));
 if(p.parts.length)moving.push(key);
 assert.equal(p.parts.length,p.files.length);
 for(const row of p.parts){
  assert.equal(row.length,9);
  assert.ok(row.slice(1).every(Number.isFinite));
  assert.ok(row[3]>0 && row[4]>0 && row[7]>0 && row[7]<=4 && row[8]>=4);
 }
 for(const file of p.images)assert.ok(fs.existsSync(path.join(root,file)),file);
}
assert.equal(LivingDialogue.profile('unlisted.webp'),null);
console.log('PASS artwork',keys.length,'paintings,',moving.length,'layered');
(async()=>{
 const executablePath=process.env.CHROMIUM_PATH || chromium.executablePath();
 if(!fs.existsSync(executablePath))return console.log('SKIP browser, set CHROMIUM_PATH');
 const browser=await chromium.launch({executablePath,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--disable-gpu-watchdog','--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('http://scene/**',route=>{
   const name=new URL(route.request().url()).pathname.slice(1);
   if(!name)return route.fulfill({contentType:'text/html',body:'<meta charset=utf-8><link rel=stylesheet href="css/story.css"><link rel=stylesheet href="css/thai-font.css"><body style="margin:0"><script src="js/dialogue-fx.js"></script><script src="js/dialogue-backdrops.js"></script><script src="js/living-dialogue.js"></script><script src="js/story-fx.js"></script>'});
   const file=path.resolve(root,name);
   return file.startsWith(root+path.sep)&&fs.existsSync(file)?route.fulfill({path:file}):route.abort();
  });
  await page.goto('http://scene/');
  const play=(key,mode='F')=>page.evaluate(([bg,mode])=>{
   window.done=Cutscene.play({bg,mode,pan:'in',fx:['motes','embers','lanterns','stars','fireflies','dust','rays'],lines:[{text:'…'}]});
  },[B.IMG[key],mode]);
  const finish=async()=>{await page.keyboard.press('Escape');await page.evaluate(()=>window.done);assert.equal(await page.locator('.cs-layers').count(),0)};
  for(const key of [...moving,'home','forge','camp']){
   const p=LivingDialogue.profile(B.IMG[key]);
   await play(key);
   const host=page.locator('.cs-bg:not(.cs-bg-next)');
   await host.waitFor({state:'attached'});
   if(p.parts.length)await page.waitForSelector('.cs-layers [data-layer]');
   assert.equal(await page.locator('.cs-canvas,.cs-rays,.cs-bg canvas').count(),0);
   assert.equal(await host.locator('[data-layer]').count(),p.parts.length);
   const result=await host.evaluate(async el=>{
    const copy=()=>[getComputedStyle(el).backgroundImage,getComputedStyle(el).transform,...Array.from(el.querySelectorAll('.cs-plate'),a=>getComputedStyle(a).transform)];
    const still=copy(),sprites=Array.from(el.querySelectorAll('[data-layer]'));
    const changes=sprites.map(img=>{
     const a=img.getAnimations()[0];a.pause();a.currentTime=0;
     const m1=new DOMMatrix(getComputedStyle(img).transform);
     a.currentTime=a.effect.getTiming().duration*.2;
     const m2=new DOMMatrix(getComputedStyle(img).transform);
     return [m1.b!==m2.b,Math.abs(m2.a*m2.d-m2.b*m2.c-1)<.00001];
    });
    return [still,copy(),changes];
   });
   assert.deepEqual(result[0],result[1]);
   assert.ok(result[0][0].includes(p.still),key);
   assert.ok(result[0].slice(1).every(v=>v==='none'),key);
   assert.ok(result[2].every(([changed,rigid])=>changed&&rigid),key);
   if(process.env.LIVING_QA)await page.screenshot({path:path.join(process.env.LIVING_QA,key+'.jpg')});
   await finish();console.log('PASS',key);
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await play(moving[0]);await page.waitForSelector('.cs-bg[data-src]',{state:'attached'});
  assert.equal(await page.locator('.cs-layers').count(),0);await finish();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await play(moving[0],'S');await page.waitForSelector('.cs-semi',{state:'attached'});
  assert.equal(await page.locator('.cs-layers').count(),0);await finish();
  await page.evaluate(async bg=>{const a=document.querySelector('.cs-bg');const pending=LivingDialogue.show(a,bg);LivingDialogue.stop();await pending},B.IMG[moving[0]]);
  assert.equal(await page.locator('.cs-layers').count(),0);
  await page.route('**/*-branch.webp',route=>route.abort());
  await play('fernvale-square');
  await page.waitForSelector('.cs-bg[data-src$="fernvale-square.webp"]',{state:'attached'});
  await page.evaluate(async bg=>LivingDialogue.show(document.querySelector('.cs-bg'),bg),B.IMG['fernvale-square']);
  assert.equal(await page.locator('.cs-layers').count(),0);await finish();
  assert.deepEqual(errors,[]);console.log('PASS reduced, live map, interrupted load, missing sprite and cleanup');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
