// v98.1813 · pictures of the game's own 3D goods for the market cards (js/trade-ui.js), as PNG on nothing. Serve the game first: node tools/dev-server.cjs --port 8765
//   node tools/trade-cards/render.cjs 900 <out> market-haven-fish-crates@15 …      (model[@turn in degrees] · a name that starts with : comes from 3d-r18/) · the list is G in paint.py
const {chromium}=require('playwright'),fs=require('fs');const [,,S,out,...L]=process.argv;
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text().slice(0,200)));
await p.goto('http://localhost:8765/README.md');await p.addScriptTag({url:'/js/vendor/three-glb.js'});
for(const m of L){const [n,y]=m.split('@');const u=await p.evaluate(async([n,y,S])=>{try{const T=window.THREE3.THREE,{unpackClay}=await import('/js/town3d/clay-pack.js'),{clayMaterial}=await import('/js/town3d/clay-sculpt.js');
const glb=n[0]==':';const r0=await fetch(glb?'/assets/village-town/3d-r18/'+n.slice(1)+'.glb.gz':'/assets/village-town/3d-clay2/'+n+'.clay.gz');const buf=await new Response(r0.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
let mesh;if(glb){mesh=(await new Promise((a,b)=>new THREE3.GLTFLoader().parse(buf,'',a,b))).scene;mesh.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})}else{mesh=unpackClay(T,buf).mesh;mesh.material=clayMaterial(T)}mesh.castShadow=mesh.receiveShadow=true;const s=new T.Scene(),g=new T.Group();g.add(mesh);g.rotation.y=(+y||0)*Math.PI/180;s.add(g);g.updateMatrixWorld(true);
const bx=new T.Box3().setFromObject(g),c=bx.getCenter(new T.Vector3()),R=bx.getSize(new T.Vector3()).length()/2;
const cam=new T.PerspectiveCamera(26,1,.01,500);cam.position.set(c.x,c.y+R*2.1,c.z+R*4.1);cam.lookAt(c);
const k=new T.DirectionalLight('#ffd9a0',3.6);k.position.set(c.x-R*3,c.y+R*4,c.z+R*3);k.target.position.copy(c);s.add(k,k.target);k.castShadow=true;Object.assign(k.shadow.camera,{left:-R*1.2,right:R*1.2,top:R*1.2,bottom:-R*1.2,near:.01,far:R*12});k.shadow.mapSize.set(2048,2048);k.shadow.normalBias=.02;
const rim=new T.DirectionalLight('#ff9a4a',2.6);rim.position.set(c.x+R*4,c.y+R*2,c.z-R*3);rim.target.position.copy(c);s.add(rim,rim.target,new T.HemisphereLight('#cfd8ff','#5a4028',1.1));
const f=new T.Mesh(new T.PlaneGeometry(R*8,R*8),new T.ShadowMaterial({opacity:.5}));f.rotation.x=-Math.PI/2;f.position.y=bx.min.y;f.receiveShadow=true;s.add(f);
const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(S,S);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.render(s,cam);const d=r.domElement.toDataURL();r.dispose();return d}catch(e){return 'E'+e.stack}},[n,y,+S]);
if(u[0]=='E')console.log(n,u);else fs.writeFileSync(out+'/'+m.replace('@','_')+'.png',Buffer.from(u.split(',')[1],'base64'))}
await b.close()})()
