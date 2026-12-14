/* Fernvale ironwork. Persist only local endpoints. Derived graph, meshes and
   blocking always use the same coordinates. Z is height in map units. */
(function(root){
'use strict'
const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const delta=(a,b)=>[a[0]-b[0],a[1]-b[1]]
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0]
const point=p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<160)
const valid=e=>Array.isArray(e)&&point(e[0])&&point(e[1])&&dist(e[0],e[1])>.01
const round=p=>p.map(n=>Math.round(n*10000)/10000)
function foot(p,a,b){
 const [x,y]=delta(b,a)
 return mix(a,b,Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1))))
}
function nearest(edges,p,range=.68){
 let best
 edges.forEach(([a,b],i)=>{
  const q=foot(p,a,b),d=dist(q,p)
  if(d<range){best={i,q};range=d}
 })
 return best
}
function snap(edges,p,r=.48){
 let best
 for(const e of edges)for(const q of e.slice(0,2)){
  const d=dist(p,q)
  if(d<r){best=q;r=d}
 }
 return best||round(nearest(edges,p,.29)?.q||p)
}
// Split intersections incl. T junctions and collinear overlaps, then generate
// evenly spaced bays. A bay is the unit of deletion and gate replacement.
function join(input){
 const lines=input.filter(valid),cuts=lines.map(([a,b])=>[a,b])
 for(let i=0;i<lines.length;i++)for(let j=0;j<i;j++){
  const [a,b]=lines[i],[c,d]=lines[j],u=delta(b,a),v=delta(d,c),den=cross(u,v)
  if(Math.abs(den)>1e-8){
   const s=cross(delta(c,a),v)/den,t=cross(delta(c,a),u)/den
   if(s>=-1e-6&&s<=1.000001&&t>=-1e-6&&t<=1.000001){
    const q=mix(a,b,s);cuts[i].push(q);cuts[j].push(q)
   }
  }
  for(const p of [a,b])if(dist(p,foot(p,c,d))<.0002)cuts[j].push(p)
  for(const p of [c,d])if(dist(p,foot(p,a,b))<.0002)cuts[i].push(p)
 }
 const out=[],seen=new Set(),nodes=[]
 const vertex=p=>{const q=nodes.find(n=>dist(n,p)<.005);if(q)return q;nodes.push(round(p));return nodes.at(-1)}
 cuts.forEach((ps,i)=>{
  const [start,,kind]=lines[i]
  ps.sort((a,b)=>dist(a,start)-dist(b,start))
  for(let j=1;j<ps.length;j++){
   const a=vertex(ps[j-1]),b=vertex(ps[j]),len=dist(a,b)
   if(len<.01)continue
   const n=Math.max(1,Math.round(len/2.35))
   for(let k=0;k<n;k++){
    const x=round(mix(a,b,k/n)),y=round(mix(a,b,(k+1)/n)),id=[x.join(),y.join()].sort().join('|')
    if(seen.has(id))continue
    seen.add(id);out.push([x,y,kind===1||kind===2?kind:0])
   }
  }
 })
 return out
}
function add(edges,a,b){
 a=snap(edges,a);b=snap(edges,b)
 if(!point(a)||!point(b)||dist(a,b)<.72)return edges
 const next=join([...edges,[a,b]])
 return next.some(([x,y])=>dist(x,y)<.62)?edges:next
}
function network(edges){
 const posts=[...new Map(edges.flatMap(([a,b])=>[[a.join(),a],[b.join(),b]])).values()]
 const segments=edges.filter(e=>e[2]!==2)
 return {posts,edges,blocked(u,v){
  for(const p of posts)if((p[0]-u)**2+(p[1]-v)**2<.47**2)return true
  for(const [a,b] of segments){
   if(u<Math.min(a[0],b[0])-.38||u>Math.max(a[0],b[0])+.38||v<Math.min(a[1],b[1])-.38||v>Math.max(a[1],b[1])+.38)continue
   if(dist([u,v],foot([u,v],a,b))<.38)return true
  }
  return false
 }}
}
// Three returns and two front runs leave the inn approach clear.
const hotel=()=>join([
 [[-10.5,-5.3],[-10.5,9]],[[-10.5,9],[-4.4,9]],
 [[5.55,-8.4],[5.55,3.4]],[[10.55,-4.9],[10.55,9]],
 [[10.55,9],[1.6,9]]
])
const project=([u,v,z=0])=>[(u-v)*28,(u+v)*14-z*Math.sqrt(1176)]
const api={join,network,add,snap,nearest,hotel,project,valid}
if(typeof module!=='undefined')module.exports=api
if(!root)return
root.IronFence=api
// WebGL orthographic render cache for the sprite compositor. Both ground axes
// project exactly like village-town.project. Only new bay shapes need a draw.
function geometry(dx,dy,type){
 const len=Math.hypot(dx,dy),c=len?dx/len:1,s=len?dy/len:0,verts=[]
 function triangle(a,b,d,color){
  const [x,y,z]=b.map((v,i)=>v-a[i]),[l,m,n]=d.map((v,i)=>v-a[i])
  const nx=y*n-z*m,ny=z*l-x*n,nz=x*m-y*l
  const gain=.79+.29*(-.48*nx+.39*ny+.85*nz)/(Math.hypot(nx,ny,nz)||1)
  for(const [u,v,h] of [a,b,d])verts.push(c*u-s*v,s*u+c*v,h,...color.map(t=>gain*t/255))
 }
 const quad=(a,b,c,d,k)=>{triangle(a,b,c,k);triangle(a,c,d,k)}
 function box(x,y,z,w,d,h,k,t=1){
  const row=(z,r)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w*r/2,y+b*d*r/2,z])
  const low=row(z,1),hi=row(z+h,t)
  for(let i=0;i<4;i++){let j=(i+1)%4;quad(low[i],low[j],hi[j],hi[i],k)}
  quad(...hi,k)
 }
 const rock=[192,166,132],cream=[246,218,174],rim=[139,107,78],iron=[57,48,46],gold=[186,125,55]
 if(!len){
  box(0,0,0,.55,.55,.12,rim);box(0,0,.12,.53,.53,.21,rock);box(0,0,.33,.54,.54,.08,cream,.79)
  box(0,0,.41,.398,.398,.88,rock)
  for(const i of [-1,1])for(const j of [-1,1])box(.173*i,.173*j,.41,.095,.095,.88,cream)
  box(0,0,1.29,.44,.44,.07,rim,1.18);box(0,0,1.36,.565,.565,.099,cream,.93)
  box(0,0,1.46,.35,.35,.078,rim,.83);box(0,0,1.54,.39,.39,.28,cream,.07)
  for(let i=0;i<27;i++){
   let a=i*2.4,r=.32+.073*Math.sin(i*5),h=.09+.45*(1-i/27)**2
   const x=r*Math.cos(a),y=r*Math.sin(a),k=[[74,89,34],[114,126,45],[153,154,66]][i%3]
   quad([x-.093,y,h],[x,y-.081,h+.12],[x+.11,y,h],[x,y+.11,h-.066],k)
  }
 }else{
  let w=len-.34
  if(!type){
   const n=Math.ceil(w/.49)
   box(0,0,0,w,.242,.324,rim)
   for(let j=0;j<2;j++)for(let i=0;i<n;i++)box((i+.5-n/2)*w/n,0,j*.16,w/n-.012,.275,.152,(i+j)%3?rock:[172,146,115])
   box(0,0,.32,w,.33,.101,cream,.93)
  }
  const count=Math.max(2,Math.round(w/.258)),pitch=w/count
  for(const h of [type?.13:.537,1.01])box(0,0,h,w,.069,.052,iron)
  for(let i=0;i<count;i++){
   const x=(i+.5-count/2)*pitch,h=type?.07:.41
   box(x,0,h,.042,.046,1.16-h,iron)
   box(x,0,1.105,.074,.073,.034,type?gold:iron)
   box(x,0,1.14,.038,.038,.087,iron,2.65);box(x,0,1.227,.102,.102,.12,iron,.04)
   if(i===count-1)continue
   for(let j=0;j<12;j++){
    const q=(k,r)=>[x+pitch*(.5+r*Math.cos(k*Math.PI/6)),0,.794+r*.46*Math.sin(k*Math.PI/6)]
    quad(q(j,.46),q(j+1,.46),q(j+1,.36),q(j,.36),type?gold:iron)
   }
  }
  if(type)box(0,0,.395,w,.087,.075,gold)
 }
 return new Float32Array(verts)
}
function renderer(){
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true})
 if(!gl)return null
 const prog=gl.createProgram()
 function shader(type,src){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(prog,sh);gl.deleteShader(sh)
 }
 shader(gl.VERTEX_SHADER,`attribute vec3 p,k; varying vec3 col,pos;
 void main(){pos=p;col=k;gl_Position=vec4((p.x-p.y)*28./80.,((p.z*34.292856)-(p.x+p.y)*14.-28.)/80.,-(p.x+p.y+p.z*.81649658)*.18,1.);}`)
 shader(gl.FRAGMENT_SHADER,`precision highp float; varying vec3 col,pos;
 void main(){vec3 cell=floor(pos*31.);
 float fleck=fract(sin(dot(cell,vec3(7.54,43.2,27.1)))*4567.1);
 gl_FragColor=vec4(col*(.81+.13*fleck+.12*smoothstep(0.,.34,pos.z)),1.);}`)
 gl.linkProgram(prog)
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 canvas.width=canvas.height=320;gl.viewport(0,0,320,320);gl.useProgram(prog);gl.enable(gl.DEPTH_TEST)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 for(const [i,n] of ['p','k'].entries()){
  const a=gl.getAttribLocation(prog,n);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,i*12)
 }
 const cache=new Map()
 return {lost:()=>gl.isContextLost(),tile(dx,dy,kind){
  const key=[dx.toFixed(4),dy.toFixed(4),kind].join()
  if(cache.has(key))return cache.get(key)
  const v=geometry(dx,dy,kind)
  gl.bufferData(gl.ARRAY_BUFFER,v,gl.STREAM_DRAW);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.drawArrays(gl.TRIANGLES,0,v.length/6)
  const img=document.createElement('canvas');img.width=img.height=320
  img.getContext('2d').drawImage(canvas,0,0)
  if(cache.size>=96)cache.delete(cache.keys().next().value)
  cache.set(key,img);return img
 }}
}
let engine
api.renderer=()=>{
 if(engine===undefined)try{engine=renderer()}catch(err){console.warn('Iron fence',err);engine=null}
 return engine&&!engine.lost()?engine:null
}
})(typeof window==='undefined'?null:window)
