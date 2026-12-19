const {chromium}=require('playwright');const fs=require('fs');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:1600,height:900}});
 p.on('console',m=>console.log('c:',m.text()));
 await p.goto(process.env.PAGE||'http://localhost:8731/tools/world-map-3d/region-detail/r.html'); await p.waitForFunction('window.ready');
 const shots=JSON.parse(process.argv[2]);
 for(const s of shots){const t=Date.now();
  const u=await p.evaluate(([n,tx,c,st])=>window.render(n,tx,c,st),[s.h,s.tex,s.cam,s.step||2]);
  fs.writeFileSync(s.out,Buffer.from(u.split(',')[1],'base64'));console.log(s.out,Date.now()-t);}
 await b.close();})();
