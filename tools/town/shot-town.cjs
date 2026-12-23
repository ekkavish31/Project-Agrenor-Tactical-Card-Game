// Pictures of a town at given spots: node tools/town/shot-town.cjs <out prefix> "<query>" "x,z,turns,ppu[,night]" …   (needs node tools/dev-server.cjs --port 8810)
const {chromium}=require('playwright');const [out,q,...views]=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({deviceScaleFactor:+process.env.DSF||1,viewport:{width:+process.env.W||1280,height:Math.round((+process.env.W||1280)*.5625)}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/404|Failed to load/.test(m.text())||/fall/.test(m.text()))errs.push(m.text().slice(0,900))});
await p.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window);window.__hold=false;window.__q=[];window.requestAnimationFrame=f=>window.__hold?(window.__q.push(f),0):raf(f)});
const t0=Date.now();await p.goto('http://localhost:8810/village-3d.html?'+q);try{await p.waitForFunction(()=>window.V3D&&window.__townDrawnAt,null,{timeout:280000})}catch(e){console.log('TIMEOUT',errs.slice(0,4).join('\n'),p.url());process.exit(1)}
console.log('loaded',(Date.now()-t0)/1000);await p.evaluate(()=>{window.__hold=true});await p.waitForTimeout(300);
for(const [i,v] of views.entries()){const [x,z,turn,ppu,night]=v.split(',').map(Number);const t=Date.now();
 await p.evaluate(a=>window.V3D.look(a.ppu?a:{...a,ppu:undefined}),{x,z,turn:turn||0,ppu:ppu||0,night:night||0});
 for(let k=0;k<2;k++)await p.evaluate(()=>{const f=window.__q.splice(0);f.forEach(g=>g(performance.now()))});
 await p.screenshot({timeout:120000,path:`${out}-${i}.jpg`,type:'jpeg',quality:88});console.log(v,(Date.now()-t)/1000)}
console.log(JSON.stringify(await p.evaluate(()=>window.V3D.info())));
if(errs.length)console.log('ERR',[...new Set(errs)].slice(0,6).join('\n'));await b.close()})().catch(e=>{console.error(e.message);process.exit(1)});
