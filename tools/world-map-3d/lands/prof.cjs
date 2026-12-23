const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:360}});
await p.route('https://cdn.jsdelivr.net/**',r=>{const u=new URL(r.request().url());r.fulfill({path:'/tmp/three/package'+u.pathname.replace('/npm/three@0.147.0',''),contentType:'application/javascript'});});
p.on('pageerror',e=>console.log('ERR',e.message));
let s=fs.readFileSync(process.argv[2],'utf8');
s=s.replace("window.agrScene = {","window.__S = { scene, camera, renderer, rt, U, animate, terrain, PATCH, postScene, postCam }; window.agrScene = {").replace("requestAnimationFrame(frame);\n    if (document.hidden) return;","if(window.__stop) return; requestAnimationFrame(frame);\n    if (document.hidden) return;");
fs.writeFileSync('/tmp/v66/p_'+process.argv[3]+'.html',s);
await p.goto('file:///tmp/v66/p_'+process.argv[3]+'.html#high'); await p.waitForFunction('window.__S',null,{timeout:300000});
for(const [n,c,t] of [[process.argv[4],...JSON.parse(process.argv[5])]]){
 await p.evaluate(([c,t])=>{window.agrScene.setPR(1);window.agrScene.setView(c,t);},[c,t]); await p.waitForTimeout(4000); try{await p.waitForFunction('window.agrScene.patchDone()',null,{timeout:40000});}catch(e){}
 const r=await p.evaluate(()=>{window.__stop=true;const {scene,camera,renderer,rt}=window.__S,gl=renderer.getContext(),b=new Uint8Array(4),T=()=>{let m=1e9;for(let i=0;i<2;i++){const a=performance.now();renderer.setRenderTarget(rt);renderer.render(scene,camera);var q=[renderer.info.render.triangles,renderer.info.render.calls];gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);m=Math.min(m,performance.now()-a);}return [Math.round(m),...q]};
 const all=T(),tr=scene.children.filter(o=>o.isInstancedMesh&&o.visible&&o.count>0&&!o.matrixAutoUpdate);tr.forEach(o=>o.visible=false);return {all,noTrees:T(),trees:window.__trees}});
 console.log(process.argv[3],n,JSON.stringify(r));}
await b.close();})();