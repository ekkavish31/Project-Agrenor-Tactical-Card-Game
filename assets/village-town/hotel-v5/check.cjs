const fs=require('node:fs'), assert=require('node:assert/strict'), physics=require('./collision.js')
const raw=require('./unpack.cjs')()
const doc=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)))
const site=doc.nodes[0].extras.agrenor
assert.deepEqual(site,JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'site.json'))))
for(const yaw of [0,Math.PI/4,Math.PI/2,2.54])for(const scale of [.7,1,1.5]){
 const {state,move,world,local}=physics(site,{yaw,scale,x:4,y:-3,radius:.29*scale})
 const at=(u,v)=>state(...world(u,v))
 function walk(x,y,dx,dy){
  let [a,b]=world(x,y),[c,d]=world(x+dx,y+dy)
  assert(!state(a,b).blocked)
  const p=move({x:a,y:b},c-a,d-b)
  assert(!p.blocked)
  return p
 }
 assert.equal(walk(-.65,-11,0,25).door,'main')
 assert.equal(walk(9.39,11,0,-25).door,'service')
 assert.equal(walk(2.87,-10,0,5).hit,'barrel')
 assert.equal(walk(5.5,-1.71,-3,0).hit,'post')
 assert.equal(walk(6.7,-4,0,5).hit,'bench')
 assert.equal(walk(6,-4,-3,0).hit,'counter')
 assert.equal(walk(8.01,-4,0,3.55).hit,'')
 assert.equal(walk(-7.66,-9,0,3.9).hit,'')
 assert.equal(at(9.33,-.66).blocked,'table')
 assert.equal(at(-.65,-7.43).blocked,'wall')
 assert.equal(at(1.68,-7.56).blocked,'pot')
 assert.equal(at(-2.46,-8).blocked,'rail')
 const steps=[-9.1,-8.7,-8.27,-7.85,-7.48].map(y=>at(-.65,y).z)
 assert(steps.every((v,i)=>!i||v>steps[i-1]))
 assert(Math.abs(local(...world(3,4))[1]-4)<1e-6)
}
console.log('PASS 12 transformed instances',site.blocks.length,'blocks',site.floors.length,'floors',site.doors.length,'doors')
for(const scale of [.7,1.2,1.5,2]){
 const {world,state,move}=physics(site,{scale,yaw:.646,x:12,y:5})
 for(const d of site.doors){
  const [x,y]=world(d.x+2*d.nx,d.y+2*d.ny),[u,v]=world(d.x-d.nx,d.y-d.ny)
  const q=move({x,y},u-x,v-y)
  assert.equal(q.door,d.role)
  assert.equal(move(q,x-u,y-v).door,'')
 }
}
console.log('PASS fixed-radius triggers')
