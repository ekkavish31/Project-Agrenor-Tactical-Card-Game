const {chromium}=require('playwright');const fs=require('fs');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const views=JSON.parse(fs.readFileSync(process.argv[3]));
 const p=await b.newPage({viewport:{width:1280,height:720}});
 await p.route('https://cdn.jsdelivr.net/**',r=>{const u=new URL(r.request().url());const f='/tmp/three/package'+u.pathname.replace('/npm/three@0.147.0','');r.fulfill({path:f,contentType:'application/javascript'});});
 p.on('pageerror',e=>console.log('ERR',e.message)); p.on('console',m=>{if(m.type()==='error')console.log('cerr',m.text().slice(0,200))});
 const t0=Date.now();
 await p.goto('file://'+process.argv[2]+'#high'); await p.waitForFunction('window.agrScene',null,{timeout:600000});
 await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/ซ่อน HUD/.test(b.textContent)); if(b)b.click();}); console.log('loaded',(Date.now()-t0)/1000);
 for(const v of views){
  await p.evaluate(([c,t])=>{const h=window.agrScene.heightAt; c[1]+=Math.max(0,h(c[0],c[2])); t[1]=Math.max(0,h(t[0],t[2])); window.agrScene.setView(c,t);},[v.c,v.t]);
  await p.waitForTimeout(1500); try{await p.waitForFunction('window.agrScene.patchDone()',null,{timeout:120000});}catch(e){console.log('patch timeout')}
  await p.waitForTimeout(2500);
  await p.screenshot({path:process.argv[4]+v.n+'.jpg',type:'jpeg',quality:88,timeout:180000}); console.log(v.n,(Date.now()-t0)/1000);
 }
 await b.close();})();
