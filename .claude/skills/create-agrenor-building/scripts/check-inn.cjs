// node check-inn.cjs inn-<recipe>  ·  checks a recipe build: GLB extras = site.json, a main door, blockers, floors and a plot
const fs=require('node:fs'),assert=require('node:assert/strict')
const name=process.argv[2]||'inn-deepcairn'
const raw=fs.readFileSync(name+'.glb')
const doc=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)))
const site=doc.nodes[0].extras.agrenor
assert.deepEqual(site,JSON.parse(fs.readFileSync(name+'.site.json')))
assert(site.doors.some(d=>d.role==='main'),'main door trigger')
assert(site.blocks.length>10,'blockers');assert(site.floors.length>0,'floors')
assert(site.plot&&site.plot.w>0&&site.plot.fence,'plot')
assert(Array.isArray(doc.nodes[0].extras.lamps)&&doc.nodes[0].extras.lamps.length>4,'lamps')
const tris=doc.accessors[2].count/3
console.log('PASS',name,site.blocks.length,'blocks',site.floors.length,'floors',site.doors.length,'doors',doc.nodes[0].extras.lamps.length,'lamps',tris,'triangles')
