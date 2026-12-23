// behaves like a 16-texture card: a program that reads more than 16 pictures does not link, so nothing it draws appears
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:640,height:360}});
await p.route('https://cdn.jsdelivr.net/**',r=>{const u=new URL(r.request().url());r.fulfill({path:'/tmp/three/package'+u.pathname.replace('/npm/three@0.147.0',''),contentType:'application/javascript'});});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{const P=WebGL2RenderingContext.prototype,L=P.linkProgram,G=P.getParameter,U=P.useProgram;window.__n=[];const bad=new WeakSet();let cur=null;
P.getParameter=function(k){return k===this.MAX_TEXTURE_IMAGE_UNITS?16:G.call(this,k)};
P.linkProgram=function(q){L.call(this,q);let n=0;for(let i=0;i<this.getProgramParameter(q,this.ACTIVE_UNIFORMS);i++)if(this.getActiveUniform(q,i).type===this.SAMPLER_2D)n++;window.__n.push(n);if(n>16)bad.add(q)};
P.useProgram=function(q){cur=q;U.call(this,q)};for(const f of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const o=P[f];P[f]=function(...a){if(cur&&bad.has(cur))return;return o.apply(this,a)}}});
await p.goto('file://'+process.argv[2]+'#mid');await p.waitForFunction('window.agrScene');
let k=0;for(const [c,t] of JSON.parse(process.argv[4])){await p.evaluate(([c,t])=>window.agrScene.setView(c,t),[c,t]);await p.waitForTimeout(6000);await p.screenshot({path:process.argv[3]+(k++)+'.jpg',type:'jpeg',timeout:90000});}
console.log(process.argv[2],'most pictures in one material:',await p.evaluate('Math.max(...window.__n)'),await p.evaluate('window.__n.length'));await b.close();})();
