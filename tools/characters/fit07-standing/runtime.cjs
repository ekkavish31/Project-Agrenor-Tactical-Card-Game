const {output,sharp,fs,chars,jobs}=require('./layers.cjs');
async function bounds(file, alpha) {
  const { data, info: { width, height } } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject:true });
  let left=width, top=height, right=0, bottom=0;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    if(data[(y*width+x)*4+3]<alpha)continue;
    left=Math.min(x,left); right=Math.max(x,right);
    top=Math.min(y,top); bottom=Math.max(y,bottom);
  }
  return [left,top,right,bottom];
}
const assert=require('node:assert/strict');
const ids=['hero-female','bram','kier','berg','ren','mil','sigrid','hero-male'];
module.exports=async function runtime(){
let list=[];
for(let [i,name] of chars.entries())for(let d of ['SW','NE']){
const root=output+'characters/'+ids[i]+'/class-equipment/fit-07/';
fs.mkdirSync(root,{recursive:true});
const foot=[366,356,359,359,358,358,358,d==='SW'?370:372][i];
const source=output+d+'/'+name+'/';
let dims=await Promise.all(jobs.slice(1).map(n=>bounds(source+n+'.png',100)));
const factor=Math.min(i===7?.313:1/3,(foot-5)/Math.max(...dims.map(([,y,,end])=>end-y)));
const width=Math.floor(1152*factor);
for(let [j,job]of jobs.slice(1).entries()){
let fn=root+job.toLowerCase()+'-'+d.toLowerCase()+'.webp';
let top=Math.round((dims[j][3]+.5)*width/1152-.5)-foot;
const input=await sharp(source+job+'.png').resize(width).png().toBuffer();
const {height}=await sharp(input).metadata();
const h=Math.min(height-top,384),left=Math.round((384-width)/2);
await sharp(input).extract({left:0,top,width,height:h}).extend({top:0,left,right:384-left-width,bottom:384-h,background:'#00000000'}).webp({lossless:true,effort:3}).toFile(fn);
let [l,t,r,b]=await bounds(fn,100);assert(t>1&&Math.abs(foot-b)<=2&&r<382&&l>1,fn+' '+t+' '+b);list.push(fn)
}
console.log(name,d,width,foot)
}
return list
}
