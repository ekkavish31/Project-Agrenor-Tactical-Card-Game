/* Desktop Cutscene player: the fixed painting must not change when sprites move. */
const {chromium}=require('playwright'), assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..');
const B=require('../js/dialogue-backdrops.js');
require('../js/rural-paintings.js');
require('../js/living-dialogue.js');
const keys=Object.keys(B.IMG),moving=[];
for(const key of keys){
 const p=LivingDialogue.profile(B.IMG[key]);
 assert.equal(p.id,key);
 assert.equal(LivingDialogue.profile(B.IMG[key]+'?v=2').still,p.still);
 assert.ok(LivingDialogue.background(B.IMG[key]).includes(p.still));
 if(p.parts.length||p.atlas)moving.push(key);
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
   if(!name)return route.fulfill({contentType:'text/html',body:'<meta charset=utf-8><link rel=stylesheet href="css/story.css"><link rel=stylesheet href="css/thai-font.css"><body style="margin:0"><script src="js/dialogue-fx.js"></script><script src="js/dialogue-backdrops.js"></script><script src="js/rural-paintings.js"></script><script src="js/courtyard.js"></script><script src="js/living-dialogue.js"></script><script src="js/story-fx.js"></script>'});
   const file=path.resolve(root,name);
   return file.startsWith(root+path.sep)&&fs.existsSync(file)?route.fulfill({path:file}):route.abort();
  });
  await page.goto('http://scene/');
  const play=(key,mode='F')=>page.evaluate(([bg,mode])=>{
   window.done=Cutscene.play({bg,mode,pan:'in',fx:['motes','embers','lanterns','stars','fireflies','dust','rays'],lines:[{text:'…'}]});
  },[B.IMG[key],mode]);
  const finish=async()=>{await page.keyboard.press('Escape');await page.evaluate(()=>window.done);assert.equal(await page.locator('.cs-layers').count(),0)};
  for(const key of [...moving,'mine']){
   const p=LivingDialogue.profile(B.IMG[key]);
   await play(key);
   const host=page.locator('.cs-bg:not(.cs-bg-next)');
   await host.waitFor({state:'attached'});
   if(p.atlas)await page.waitForSelector('.cs-courtyard');
   if(p.parts.length)await page.waitForSelector('.cs-layers [data-layer]');
   assert.equal(await page.locator('.cs-canvas,.cs-rays,.cs-bg canvas:not(.cs-courtyard)').count(),0);
   assert.equal(await host.locator('.cs-courtyard').count(),p.atlas?1:0);
   if(['wheat-field','granary','vinehollow','vineyard','fernvale-elder','fernvale-fisher','square','home','house','forge','farm','healer','village-gate','guild','forest','brookmere','willowshore','willowshore-fish-stall','willowshore-net-yard','lakenhold','lake-gate'].includes(key)){
    // Compare identical samples on the actual receivers. Other layers still move.
    const changes=await host.locator('.cs-plate').evaluate(async (base,{id,atlas})=>{
     const sheet=new Image();sheet.src=atlas;await sheet.decode();
     const render=CourtyardArt.painter(base,sheet,id);
     const c=document.createElement('canvas');c.width=1168;c.height=657;
     const ctx=c.getContext('2d',{willReadFrequently:true});
     const patches={
       lakenhold:[[291,591,218,65],[591,591,209,60]],
       'lake-gate':[[538,574,227,68],[792,560,229,83]],
       'willowshore-fish-stall':[[309,493,186,76],[614,496,228,87]],
       'willowshore-net-yard':[[304,496,227,119],[581,538,223,58]],
       brookmere:[[262,410,201,69],[553,492,238,83]],
       willowshore:[[747,536,171,74],[980,532,142,70]],
       forest:[[367,345,152,53],[767,396,215,76]],
       'wheat-field':[[679,558,252,92]],granary:[[345,445,110,45],[540,173,181,77],[885,120,199,84]],
       vinehollow:[[438,558,272,88]],vineyard:[[326,500,270,93]],
       'fernvale-elder':[[255,475,258,119],[670,218,106,11]],
       'fernvale-fisher':[[255,445,436,136],[489,189,47,28]],
       'village-gate':[[224,470,227,109],[496,412,121,34]],
       guild:[[68,430,263,104],[106,586,143,47],[536,374,164,20]],
       farm:[[259,455,286,114],[671,515,117,52],[106,152,82,42]],
       healer:[[510,484,176,84],[514,414,108,31]],
       house:[[447,491,257,85],[864,524,192,56],[556,186,65,24]],
       forge:[[637,437,262,98],[876,417,118,39]],
       square:[[0,439,206,49],[180,505,173,51]],
       home:[[140,494,252,39],[415,479,125,37]]
     }[id];
     const sample=(t,opt)=>{
       render(ctx,t,opt);
       return patches.map(rect=>ctx.getImageData(...rect).data);
     };
     const count=(a,b)=>a.map((p,i)=>p.reduce((n,v,j)=>n+(j%4===0&&Math.abs(v-b[i][j])>2?1:0),0));
     const off={hidden:new Set(['sun'])},a=sample(0,off),b=sample(2.5,off);
     const on=sample(0),later=sample(2.5),baseOnly=sample(0,{baseOnly:true});
     return {off:count(a,b),on:count(on,later),base:count(a,baseOnly)};
    },{id:key,atlas:p.atlas});
    console.log(key,'shadow samples',changes);
    assert.ok(changes.off.every(n=>n===0)&&changes.base.every(n=>n===0));
    assert.ok(changes.on.every(n=>n>40));
   }
   if(p.atlas){
    const delta=await host.locator('canvas.cs-courtyard').evaluate(async (canvas,id)=>{
      const ctx=canvas.getContext('2d'),s=canvas.width/1168;
      const sample=()=>ctx.getImageData(0,0,canvas.width,canvas.height).data;
      const a=sample();
      await new Promise(resolve=>setTimeout(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)),790));
      const b=sample();
      // Flowers and pendulums can revisit their starting angles. Sample oscillating props over several beats.
      const frames=[b];
      if(['house','forge','camp','brookmere','willowshore','willowshore-fish-stall','willowshore-net-yard','lakenhold','lake-gate','lake-wharf'].includes(id))for(const delay of [440,720]){
        await new Promise(resolve=>setTimeout(()=>requestAnimationFrame(resolve),delay));
        frames.push(sample());
      }
      const diff=(x,y,w,h)=>{
        let n=0;
        for(let i=y;i<y+h;i++)for(let j=x;j<x+w;j++){
          const k=4*(Math.round(i*s)*canvas.width+Math.round(j*s));
          if(frames.some(frame=>Math.abs(a[k]-frame[k])>3))n++;
        }
        return n;
      };
      if(id==='lakenhold')return {
        jet:diff(511,177,152,118),cascade:diff(388,310,104,138),canopy:diff(22,24,152,73),
        fixed:[diff(545,347,79,93),diff(968,257,65,119),diff(532,476,135,40),diff(312,120,70,89)]};
      if(id==='lake-gate')return {
        bell:diff(658,190,138,104),sloop:diff(657,376,165,60),leaves:diff(90,3,165,95),
        fixed:[diff(520,314,80,158),diff(970,247,40,164),diff(683,115,181,13),diff(157,360,66,76)]};
      if(id==='lake-wharf')return {
        hull:diff(531,322,376,97),light:diff(178,111,79,122),ripples:diff(617,430,393,88),
        fixed:[diff(348,422,59,60),diff(63,385,144,45),diff(867,250,33,39),diff(622,591,180,50)]};
      if(id==='willowshore-fish-stall')return {
        beam:diff(258,185,157,20),pans:diff(236,220,198,57),floats:diff(580,194,93,76),boat:diff(991,266,143,87),
        fixed:[diff(234,300,91,37),diff(528,295,62,31),diff(607,312,73,18),diff(818,349,81,37),diff(133,387,84,39)]};
      if(id==='willowshore-net-yard')return {
        net:diff(380,234,321,116),gulls:diff(300,121,480,68),boat:diff(128,312,88,52),lantern:diff(925,165,59,65),
        fixed:[diff(237,347,27,48),diff(833,320,20,29),diff(849,334,39,46),diff(732,355,91,26),diff(265,396,72,6)]};
      if(id==='brookmere')return {
        wheel:diff(895,215,172,163),stream:diff(920,398,137,47),awning:diff(53,432,123,71),blossoms:diff(289,560,97,86),
        fixed:[diff(47,352,96,55),diff(348,298,24,36),diff(556,314,98,31),diff(923,103,127,33),diff(839,261,21,54)]};
      if(id==='willowshore')return {
        skiff:diff(374,432,218,91),dinghy:diff(160,386,147,52),willow:diff(0,34,326,157),net:diff(1061,361,96,57),
        fixed:[diff(333,244,83,48),diff(586,251,80,46),diff(648,475,48,67),diff(782,435,21,37),diff(1038,205,20,121),diff(704,322,65,27)]};
      if(id==='forest')return {
        canopy:diff(618,5,497,94),flowers:diff(38,520,154,99),stream:diff(139,331,65,35),pines:diff(781,202,69,51),
        fixed:[diff(110,201,60,28),diff(1053,160,39,62),diff(468,99,70,88),diff(1014,279,58,22),diff(582,509,110,47)]};
      if(id==='camp')return {
        lantern:diff(343,110,50,74),boughs:diff(950,0,209,167),lake:diff(880,307,95,42),coals:diff(542,423,125,41),
        fixed:[diff(263,165,43,65),diff(378,336,9,49),diff(493,309,87,66),diff(220,380,97,39),diff(655,65,88,76),diff(876,468,131,89)]};
      if(id==='village-gate')return {
        canopy:diff(83,5,471,92),flowers:diff(4,409,168,141),vines:diff(784,120,204,132),hillside:diff(320,215,160,42),
        fixed:[diff(230,285,55,108),diff(679,259,49,178),diff(877,389,43,54),diff(1017,344,118,71),diff(392,311,33,35),diff(586,487,57,39)]};
      if(id==='guild')return {
        standard:diff(976,155,106,110),quill:diff(857,249,90,129),flame:diff(1014,295,38,50),glass:diff(194,230,143,102),
        fixed:[diff(763,169,64,93),diff(517,475,59,76),diff(646,463,117,38),diff(382,288,39,46),diff(625,284,88,47),diff(297,363,43,29)]};
      if(id==='farm')return {
        foliage:diff(460,302,395,79),flowers:diff(89,268,69,46),wheat:diff(836,392,158,76),branches:diff(48,4,324,98),
        fixed:[diff(187,266,40,91),diff(653,377,11,47),diff(629,356,31,13),diff(972,201,48,103),diff(211,158,52,43),diff(825,235,17,36)]};
      if(id==='healer')return {
        drapes:diff(1085,223,80,150),herbs:diff(920,270,103,70),flame:diff(202,476,37,48),glass:diff(94,218,45,111),
        fixed:[diff(172,300,81,115),diff(395,376,53,36),diff(91,385,60,47),diff(836,375,108,48),diff(607,251,48,80),diff(927,518,108,77)]};
      // Sample the door panel beyond the lamp glow and the hilt above the rising steam.
      if(id==='house')return {
        banner:diff(654,266,61,87),blossoms:diff(804,351,72,79),treetop:diff(228,135,93,144),grass:diff(1018,562,150,90),
        fixed:[diff(179,305,30,71),diff(329,387,54,32),diff(921,308,70,125),diff(535,365,66,66),diff(365,327,43,48),diff(860,116,76,68)]};
      if(id==='forge')return {
        fire:diff(345,251,109,80),chain:diff(538,172,17,91),flame:diff(1121,256,22,30),cloth:diff(794,357,42,33),water:diff(672,344,119,8),
        fixed:[diff(110,515,103,64),diff(681,371,91,44),diff(754,277,14,23),diff(618,159,4,112),diff(871,346,69,49),diff(1036,395,70,72)]};
      if(id==='square')return {
        pennants:diff(8,113,224,74),awnings:diff(804,252,144,40),flowers:diff(284,343,78,76),brass:diff(925,136,78,115),
        fixed:[diff(330,245,116,82),diff(57,362,125,49),diff(384,164,65,48),diff(382,359,73,37),diff(626,302,36,43),diff(831,326,43,15)]};
      if(id==='home')return {
        fire:diff(679,344,80,85),curtains:diff(232,211,156,115),plant:diff(0,304,108,92),flame:diff(1063,345,36,64),
        fixed:[diff(689,96,95,101),diff(326,387,104,57),diff(291,301,10,18),diff(960,174,165,53),diff(240,568,89,48),diff(849,259,46,37)]};
      if(id==='fernvale-elder')return {
        canopy:diff(97,12,337,82),flowers:diff(875,302,83,54),shrub:diff(1078,157,77,93),
        fixed:[diff(594,314,148,32),diff(811,188,74,64),diff(1021,228,39,109),diff(316,269,47,133),diff(574,399,191,39),diff(651,290,52,11)]};
      if(id==='fernvale-fisher')return {
        net:diff(277,214,88,98),current:diff(101,304,96,37),flowers:diff(381,265,159,58),
        fixed:[diff(235,195,57,5),diff(247,334,39,23),diff(507,338,49,4),diff(611,166,89,70),diff(821,227,97,112),diff(663,281,45,14)]};
      if(id==='vinehollow')return {
        grapes:diff(122,400,147,112),steam:diff(712,107,61,75),flowers:diff(972,506,100,98),
        fixed:[diff(825,387,58,38),diff(527,278,38,29),diff(66,438,11,28),diff(1042,356,35,70),diff(634,466,109,26)]};
      if(id==='vineyard')return {
        canopy:diff(193,5,249,108),grapes:diff(189,247,192,120),clouds:diff(563,37,349,67),
        fixed:[diff(153,267,13,80),diff(941,259,24,12),diff(716,160,150,57),diff(403,332,8,26),diff(563,362,7,23)]};
      if(id==='brookmere-seed-cart')return {
        vine:diff(290,108,70,89),towel:diff(980,244,73,50),wheat:diff(857,153,240,55),
        fixed:[diff(495,292,41,32),diff(576,151,67,46),diff(893,236,44,6),diff(231,277,20,30)]};
      if(id==='wheat-field')return {
        tips:diff(962,266,173,49),stalks:diff(50,226,526,52),boughs:diff(15,8,159,66),
        fixed:[diff(953,173,110,59),diff(778,250,31,11),diff(486,381,180,41),diff(994,358,22,13)]};
      if(id==='granary')return {
        cloth:diff(115,172,153,76),pans:diff(68,286,112,58),flowers:diff(9,424,43,62),
        fixed:[diff(126,293,5,44),diff(690,292,65,65),diff(948,356,47,43),diff(1116,387,39,31)]};
      if(id==='brookmere-apiary')return {
        leaves:diff(212,22,124,67),wheat:diff(800,202,250,31),lavender:diff(10,435,112,105),
        fixed:[diff(530,202,40,16),diff(408,205,65,23),diff(1038,116,8,29),diff(120,247,16,18),diff(914,255,82,5)]};
      if(id==='teahouse-yard')return {
        curtain:diff(20,60,195,109),ivy:diff(280,80,130,124),flowers:diff(240,342,68,55),
        fixed:[diff(510,240,100,84),diff(375,173,52,85),diff(1001,301,28,20),diff(891,112,10,13),diff(909,335,151,10)]};
      return {forest:diff(329,117,148,70),tub:diff(605,250,77,86),jar:diff(1128,315,40,69),
        fixed:[diff(284,114,10,24),diff(510,146,30,9),diff(890,179,104,193),diff(668,180,160,105),
          diff(552,352,63,43),diff(665,391,22,31),diff(1060,358,37,43),diff(100,370,50,7)]};
    },key);
    console.log(key,delta);
    for(const [name,n] of Object.entries(delta)){
      if(name!=='fixed')assert.ok(n>8,key+' '+name);
    }
    assert.ok(delta.fixed.every(n=>n===0));
   }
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
  const painted=moving.filter(key=>LivingDialogue.profile(B.IMG[key]).atlas);
  for(const key of painted){
   await play(key);await page.waitForSelector('.cs-bg[data-src]',{state:'attached'});
   assert.equal(await page.locator('.cs-layers').count(),0);await finish();
  }
  await page.emulateMedia({reducedMotion:'no-preference'});
  await play(moving[0],'S');await page.waitForSelector('.cs-semi',{state:'attached'});
  assert.equal(await page.locator('.cs-layers').count(),0);await finish();
  await page.evaluate(async bg=>{const a=document.querySelector('.cs-bg');const pending=LivingDialogue.show(a,bg);LivingDialogue.stop();await pending},B.IMG[moving[0]]);
  assert.equal(await page.locator('.cs-layers').count(),0);
  // Decoded sprites can bypass the network within the original document. Test a cold load.
  await page.reload();
  const blocked=new Set();
  const abortImage=route=>{blocked.add(new URL(route.request().url()).pathname.slice(1));return route.abort()};
  await page.route('**/garden.webp',abortImage);
  for(const key of painted){
   await play(key);
   await page.waitForSelector('.cs-bg[data-src="'+B.IMG[key]+'"]',{state:'attached'});
   await page.evaluate(bg=>LivingDialogue.show(document.querySelector('.cs-bg'),bg),B.IMG[key]);
   assert.equal(await page.locator('.cs-layers').count(),0);
   await finish();
  }
  for(const key of painted)assert.ok(blocked.has(LivingDialogue.profile(B.IMG[key]).atlas),key);
  await page.route('**/*-branch.webp',abortImage);
  await play('fernvale-square');
  await page.waitForSelector('.cs-bg[data-src$="fernvale-square.webp"]',{state:'attached'});
  await page.evaluate(async bg=>LivingDialogue.show(document.querySelector('.cs-bg'),bg),B.IMG['fernvale-square']);
  assert.equal(await page.locator('.cs-layers').count(),0);await finish();
  assert.ok(blocked.has(LivingDialogue.profile(B.IMG['fernvale-square']).files[0]));
  assert.deepEqual(errors,[]);console.log('PASS reduced, live map, interrupted load, missing sprite and cleanup');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
