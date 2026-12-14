const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const root=path.join(__dirname,'www');const T={'.html':'text/html','.js':'text/javascript','.glb':'model/gltf-binary'};
const s=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1536,height:1024}});
 p.on('console',m=>console.log('console',m.text()));p.on('pageerror',e=>console.log('err',e.message));
 await p.goto('http://localhost:'+s.address().port+'/r.html?'+(process.argv[2]||''));await p.waitForFunction('window.DONE',null,{timeout:300000});
 console.log(JSON.stringify(await p.evaluate('window.INFO')));
 const d=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/png'));fs.writeFileSync(process.argv[3]||'/tmp/hotel/out.png',Buffer.from(d.split(',')[1],'base64'));await b.close();s.close()});
