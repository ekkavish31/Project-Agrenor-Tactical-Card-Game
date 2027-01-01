const {output,make,loadImage,chars,jobs,fs,sharp}=require('./layers.cjs'),box=require('./boxes.json');
const cw=640,left=360,width=left+6*cw,rh=1180,head=352,foot=124;
const colors=['#354e8c','#9c4132','#653448','#714592','#3f6643','#977036'];
const dark='#232432',gold='#d8af69',chalk='#f9f3e8',cream='#f1e9dc';
const txt=(x,str,cx,y,size,color,align='center',type='Liberation Serif',weight='bold')=>{x.font=weight+' '+size+'px "'+type+'"';x.textAlign=align;x.fillStyle=color;x.fillText(str,cx,y)};
const rect=(x,l,t,w,h,col)=>{x.fillStyle=col;x.fillRect(l,t,w,h)};
function diamond(x,cx,cy,r,color){x.save();x.translate(cx,cy);x.rotate(Math.PI/4);rect(x,-r,-r,r*2,r*2,color);x.restore()}
async function assemble(d){
let pages=[],dest=output+'Agrenor-Fit07-v24-'+d+'.jpg';
function block(h){
 let canvas=make(width,h),x=canvas.getContext('2d');return {x,add:()=>pages.push(canvas.toBuffer('image/png'))}
}
{
 let {x,add}=block(head);
 rect(x,0,0,width,head,dark);
 txt(x,'AGRENOR',75,153,144,'#e7c183','left');
 rect(x,938,60,3,105,'#817058');
 txt(x,'FIT 07    /    CLASS EQUIPMENT',1015,138,65,chalk,'left','DejaVu Sans');
 txt(x,'V24',width-555,131,64,gold,'right','DejaVu Sans');
 txt(x,d,width-82,156,146,chalk,'right');
 diamond(x,width-427,111,18,gold);
 rect(x,0,215,width,head-215,'#e7ded0');
 txt(x,'Character',left/2,303,59,'#5b504b');
 for(let j=0;j<6;j++){
 let cx=left+cw*(j+.5);txt(x,jobs[j+1],cx,308,76,colors[j]);
 rect(x,left+j*cw+12,head-11,cw-24,11,colors[j]);
 }
 add()
}
let row=0;
for(let i of [7,0,1,2,3,4,5,6]){
 let {x,add}=block(rh),bg=row%2?cream:chalk;
 rect(x,0,0,width,rh,bg);rect(x,0,0,left,rh,row===0?'#323544':row%2?'#e9dfd0':'#eee6da');
 let mid=left/2;
 rect(x,mid-101,rh/2-87,202,2,'#bba47d');diamond(x,mid,rh/2-87,10,row===0?gold:'#a37d45');
 txt(x,chars[i],mid,rh/2+23,85,row===0?'#f9ecd0':'#36303a');
 if(row===0)txt(x,'HERO',mid,rh/2+107,45,gold,'center','DejaVu Sans');
 let [x1,y1,x2,y2]=box[d+i],cent=Math.round((x1+x2)/2),scale=.918;
 for(let j=1;j<=6;j++){
 let f=output+d+'/'+chars[i]+'/'+jobs[j]+'.png';
 let sprite=await loadImage(f),origin=left+(j-1)*cw;
 if(j>1)rect(x,origin,22,2,rh-44,'#d9cfbf');
 x.save();x.imageSmoothingQuality='high';x.beginPath();x.rect(origin+3,0,cw-6,rh);x.clip();
 let dx=origin+cw/2-cent*scale,dy=rh-39-y2*scale;
 if(dx+x1*scale<origin+6||dx+x2*scale>origin+cw-6||dy+y1*scale<12)throw Error(f);
 x.drawImage(sprite,dx,dy,1152*scale,1344*scale);x.restore()
 }
 rect(x,0,rh-3,width,3,'#cfbfa4');add();row++
}
{
 let {x,add}=block(foot);rect(x,0,0,width,foot,dark);
 txt(x,d,left/2,86,70,gold);
 for(let j=0;j<6;j++)txt(x,jobs[j+1],left+cw*(j+.5),83,54,chalk);
 add()
}
await sharp({create:{width,height:head+8*rh+foot,channels:3,background:dark}}).composite(pages.map((input,k)=>({input,left:0,top:k===0?0:head+(k-1)*rh}))).removeAlpha().jpeg({quality:95,chromaSubsampling:'4:4:4'}).toFile(dest);
let m=await sharp(dest).metadata();if(m.height!==head+8*rh+foot||m.width!==width)throw Error('output size');
console.log(dest,m.width,m.height,fs.statSync(dest).size);
await sharp(dest).resize(800).jpeg({quality:93}).toFile(output+'preview-'+d+'.jpg');
}
module.exports=assemble;
