// node tools/world-map-3d/check-lands.mjs : what the lands of the main map (js/world3d/lands.js) change for towns, quests, danger and the wall of Nor'Qrad. Needs python3 with PIL.
import fs from 'fs';import {execSync} from 'child_process';import vm from 'vm';
const R=new URL('../../',import.meta.url).pathname;globalThis.window=globalThis;
for(const f of ['world-norchorthal','world-norchorthal-k2','world-scale','world-gen'])vm.runInThisContext(fs.readFileSync(R+'js/'+f+'.js','utf8'));
const G=WorldGen;fs.writeFileSync('/tmp/lands-mod.mjs',fs.readFileSync(R+'js/world3d/lands.js','utf8').replace(/import .*fetch3d.*\n/,'const get3d=0;\n'));
const {repaint}=await import('/tmp/lands-mod.mjs');
const J=JSON.parse(fs.readFileSync(R+'data/world-r20/lands.json'));const raw=execSync(`python3 -c "from PIL import Image;import sys;sys.stdout.buffer.write(Image.open('${R}data/world-r20/lands.webp').convert('L').tobytes())"`,{maxBuffer:1e8});
const L={w:J.w,h:J.h};J.tiles.forEach((n,i)=>{const v=L[n]=new Float32Array(J.w*J.h),ox=(i%4)*J.w,oy=(i>>2)*J.h;for(let y=0;y<J.h;y++)for(let x=0;x<J.w;x++)v[y*J.w+x]=raw[(oy+y)*J.w*4+ox+x]/255});
const A=G.generate(1),B=G.generate(1),ch=repaint(B,G,L,{x0:-20,z0:-20,s:.5});
const pass=t=>G.BIOME[t.biome].pass,all=w=>Object.values(w.tiles);
console.log('hexes',all(A).length,'changed',ch.length,'foes swapped',ch.foes,'battles',all(A).filter(t=>t.enc?.type==='battle').length);
const cnt={};for(const c of ch){const k=c.from+'>'+c.to;cnt[k]=(cnt[k]||0)+1}console.log(Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,24).join('  '));
console.log('opened',ch.filter(c=>!G.BIOME[c.from].pass&&G.BIOME[c.to].pass).length,'closed',ch.filter(c=>G.BIOME[c.from].pass&&!G.BIOME[c.to].pass).length);
console.log('road moved',all(A).filter(t=>t.road!==B.tiles[t.c+','+t.r].road).length);
const nm={home:'เฟิร์นเวล'};for(const p of [{...A.home,id:'home'},...A.towns,...A.dests]){const a=A.tiles[p.c+','+p.r],b=B.tiles[p.c+','+p.r];const ring=w=>{const n={};for(const[c,r]of G.within(p.c,p.r,4)){const x=w.tiles[c+','+r].biome;n[x]=(n[x]||0)+1}return Object.entries(n).sort((q,s)=>s[1]-q[1]).slice(0,3).map(q=>q.join(':')).join(' ')};
const time=w=>{const q=G.path(w,w.home,p);return q?q.reduce((s,h)=>s+G.stepCost(w.tiles[h.c+','+h.r]),0).toFixed(1):'NONE'};
console.log(p.id.padEnd(11),(p.name||nm.home).padEnd(22),a.biome+'>'+b.biome,'| ',ring(A),' >> ',ring(B),'| h',time(A),time(B),'| dang',G.danger(A,a).toFixed(2),G.danger(B,b).toFixed(2))}
// wall: seal Nir'Qrad and see whether the east forest is reachable
for(const [n,w] of [['old',A],['new',B]]){const q=[[w.home.c,w.home.r]],s=new Set([q[0].join()]);while(q.length){const[c,r]=q.pop();for(const[a,b]of G.neighbors(c,r)){const k=a+','+b;if(s.has(k)||!pass(w.tiles[k])||(a>=158&&a<=166&&b>=10&&b<=16))continue;s.add(k);q.push([a,b])}}console.log(n,'reach',s.size,'east side reachable with pass shut:',[[225,60],[235,90],[230,40]].map(([c,r])=>{let hit=false;for(const[a,b]of G.within(c,r,3))if(s.has(a+','+b))hit=true;return hit}).join())}
const opened=ch.filter(c=>c.from==='mountain').map(c=>c.t);const mark={};for(const t of all(B))if(t.enc?.landmark){const a=A.tiles[t.c+','+t.r];if(a.biome!==t.biome)mark[a.biome+'>'+t.biome]=(mark[a.biome+'>'+t.biome]||0)+1}console.log('landmarks changed ground',JSON.stringify(mark));
const wet=all(B).filter(t=>t.road&&t.river).length,wetA=all(A).filter(t=>t.road&&t.river).length;console.log('road river crossings hex',wetA,wet,'river hexes',all(A).filter(t=>t.river).length,all(B).filter(t=>t.river).length);
