const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:360}});
await p.route('https://cdn.jsdelivr.net/**',r=>{const u=new URL(r.request().url());r.fulfill({path:'/tmp/three/package'+u.pathname.replace('/npm/three@0.147.0',''),contentType:'application/javascript'});});
p.on('pageerror',e=>console.log('ERR',e.message));
let s=fs.readFileSync(process.argv[2],'utf8');
s=s.replace("window.agrScene = {","window.__S = { scene, camera, renderer, rt, U, animate, terrain, PATCH, postScene, postCam }; window.agrScene = {").replace("requestAnimationFrame(frame);\n    if (document.hidden) return;","if(window.__stop) return; requestAnimationFrame(frame);\n    if (document.hidden) return;");
fs.writeFileSync('/tmp/d62/p_'+process.argv[3]+'.html',s);
await p.goto('file:///tmp/d62/p_'+process.argv[3]+'.html#high'); await p.waitForFunction('window.__S',null,{timeout:300000});
for(const [n,c,t] of [['plain',[60,150,230],[60,0,10]],['south',[144,170,1130],[144,0,882]],['far',[300,1500,1500],[300,0,200]]]){
 await p.evaluate(([c,t])=>{window.agrScene.setPR(1);window.agrScene.setView(c,t);},[c,t]);
 await p.waitForTimeout(3000); try{await p.waitForFunction('window.agrScene.patchDone()',null,{timeout:60000});}catch(e){}
 const r=await p.evaluate(()=>{window.__stop=true;const {scene,camera,renderer,rt}=window.__S;const gl=renderer.getContext();const buf=new Uint8Array(4);
  const T=()=>{let best=1e9;for(let i=0;i<2;i++){const a=performance.now();renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(window.__S.postScene,window.__S.postCam);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf);best=Math.min(best,performance.now()-a);}return Math.round(best)};
  T();const o={all:T(),calls:0,items:[]};
  renderer.info.autoReset=false;renderer.info.reset();renderer.setRenderTarget(rt);renderer.render(scene,camera);o.calls=renderer.info.render.calls;o.tris=renderer.info.render.triangles;renderer.info.autoReset=true;
  for(const m of scene.children){if(!m.visible)continue;m.visible=false;const t=T();m.visible=true;const d=o.all-t;if(d>o.all*0.03)o.items.push([scene.children.indexOf(m),m.type,(m.geometry&&m.geometry.type)||'',m.count||'',m===window.__S.terrain?'TERRAIN':window.__S.PATCH.some(q=>q.mesh===m)?'PATCH':'',d]);}
  return o;});
 console.log(process.argv[3],n,JSON.stringify(r));
 await p.evaluate(()=>{window.__stop=false;}); await p.reload(); await p.waitForFunction('window.__S',null,{timeout:300000});
}
await b.close();})();
