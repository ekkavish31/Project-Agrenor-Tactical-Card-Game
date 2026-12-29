/* Exercise the real cutscene player with desktop Chromium, no save or network required.
   CHROMIUM_PATH=/path/to/chrome node tools/test-living-dialogue.cjs */
const {chromium}=require('playwright'), assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..');
const B=require('../js/dialogue-backdrops.js');
require('../js/dialogue-weather.js');
require('../js/living-dialogue.js');
const keys=Object.keys(B.IMG);
const samples=new Map();
for(const key of keys){
 const p=LivingDialogue.profile(B.IMG[key]);
 assert.ok(p,key);
 assert.equal(p.id,key);
 if(p.scene>=11)assert.ok(Number.isFinite(p.variation) && p.variation>=0 && p.variation<1,key+' foreground variation');
 const place=p.cues;
 assert.ok(place && (place.sun || place.night),key+' missing lighting');
 assert.ok(!place.night || !place.sun,key+' conflicting light sources');
 assert.ok(['lamps','fires','mist'].reduce((n,k)=>n+(place[k]?.length||0),0)<=20,key+' emitter limit');
 for(const channel of ['lamps','fires','mist','sky','trees','water','cloth']){
  for(const [x,y,r,h] of place[channel]||[]){
   assert.ok(x>=0 && x<=320 && y>=0 && y<=180 && Number.isFinite(r) && (r>0 || channel==='lamps'&&r<0),key+' '+channel);
   if(!['lamps','fires'].includes(channel))assert.ok(h>0,key+' '+channel+' missing height');
  }
 }
 const pixels=DialogueWeather.mask(place);
 for(const [i,k] of ['trees','sky','water','cloth'].entries()){
  if(place[k])assert.ok(pixels.some((value,index)=>index%4===i && value>127),key+' empty '+k);
 }
 if(!samples.has(p.scene))samples.set(p.scene,key);
 for(const file of p.images)assert.ok(fs.existsSync(path.join(root,file)),file);
}
console.log("PASS profiles and files",keys.length,"backdrops",samples.size,"profiles");
assert.equal(LivingDialogue.profile('unlisted.webp'),null);
(async()=>{
 const executablePath=process.env.CHROMIUM_PATH || chromium.executablePath();
 if(!fs.existsSync(executablePath))return console.log('SKIP browser, set CHROMIUM_PATH');
 const browser=await chromium.launch({executablePath,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--disable-gpu-watchdog','--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('http://scene/**',route=>{
   const name=new URL(route.request().url()).pathname.slice(1);
   if(!name)return route.fulfill({contentType:'text/html',body:'<meta charset=utf-8><link rel=stylesheet href="css/story.css"><link rel=stylesheet href="css/thai-font.css"><body style="margin:0"><script src="js/dialogue-fx.js"></script><script src="js/dialogue-backdrops.js"></script><script src="js/dialogue-weather.js"></script><script src="js/living-dialogue.js"></script><script src="js/story-fx.js"></script>'});
   const file=path.resolve(root,name);
   return file.startsWith(root+path.sep)&&fs.existsSync(file)?route.fulfill({path:file}):route.abort();
  });
  // Capture completed WebGL frames before CSS transitions, text and UI can
  // influence the comparison. LIVING_QA keeps the full composited screenshots.
  if(!process.env.LIVING_QA)await page.addInitScript(()=>{
   const proto=WebGL2RenderingContext.prototype,draw=proto.drawArrays;
   proto.drawArrays=function(...args){
    draw.apply(this,args);
    if(args[0]===this.POINTS && this.canvas.closest('.cs-bg') && window.captureFrame){
     window.captureFrame(this.canvas.toDataURL('image/jpeg',.88));
     window.captureFrame=null;
    }
   };
  });
  await page.goto('http://scene/');
  const play=(key,mode='F')=>page.evaluate(([bg,mode])=>{window.done=Cutscene.play({bg,mode,lines:[{text:'…'}]})},[B.IMG[key],mode]);
  const finish=async()=>{await page.keyboard.press('Escape');await page.evaluate(()=>window.done);assert.equal(await page.locator('.cs-bg canvas').count(),0)};
  for(const key of process.env.LIVING_ALL?keys:samples.values()){
   await play(key);await page.waitForSelector('.cs-bg canvas',{timeout:18000});
   assert.equal(await page.locator('.cs-bg canvas').count(),1);
   await page.mouse.move(820,350);
   const snap=()=>process.env.LIVING_QA
    ? page.locator('.cs-bg canvas').screenshot({type:'jpeg',quality:88})
    : page.evaluate(()=>new Promise((resolve,reject)=>{
       const timer=setTimeout(()=>reject(Error('no completed WebGL frame')),18000);
       window.captureFrame=data=>{clearTimeout(timer);resolve(data)};
      })).then(data=>Buffer.from(data.split(',')[1],'base64'));
   const start=await snap();await page.waitForTimeout(310);const next=await snap();
   assert(!start.equals(next),'motion '+key);
   if(process.env.LIVING_QA)fs.writeFileSync(path.join(process.env.LIVING_QA,key+'.jpg'),next);
   await finish();console.log('PASS',key);
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await play('fernvale-square');await page.waitForSelector('.cs-bg[data-src$="fernvale-square.webp"]',{state:'attached'});
  assert.equal(await page.locator('.cs-bg canvas').count(),0);await finish();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await play('fernvale-square','S');await page.waitForSelector('.cs-semi',{state:'attached'});
  assert.equal(await page.locator('.cs-bg canvas').count(),0);await finish();
  await page.evaluate(async bg=>{const a=document.querySelector('.cs-bg');const pending=LivingDialogue.show(a,bg);LivingDialogue.stop();await pending},B.IMG['fernvale-square']);
  assert.equal(await page.locator('.cs-bg canvas').count(),0);
  assert.deepEqual(errors,[]);console.log('PASS reduced, live map, cancellation and cleanup');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
