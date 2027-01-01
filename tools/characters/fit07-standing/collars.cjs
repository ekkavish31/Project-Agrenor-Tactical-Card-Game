const {root,output,make,fs,sharp,chars,jobs,sw,ne,loadImage,clip,W,H}=require('./layers.cjs');
const {Path2D}=require('@napi-rs/canvas');
const fur=[[413,480,302,131],[425,384,349,137],[413,535,300,124],[371,516,350,141],[410,421,331,134],[387,453,315,133],[398,373,322,130],[352,420,345,145]];
// Follow the cheek and the native neck silhouette down to the front of the collar.
const necks=[
'M484 478 Q482 500 518 518 L530 523Q536 542 513 560L584 565Q594 539 603 500L611 480L593 478Z',
'M509 391Q505 404 518 415L515 427L514 437Q513 447 502 446Q512 456 530 457Q531 470 516 483L650 485Q622 447 628 402L611 388Z',
'M485 524Q488 564 524 580L522 590L508 610H617Q585 586 592 537L564 535Z',
'M471 524Q468 537 481 554L486 568Q492 583 515 586L509 612H615Q580 569 586 521Z',
'M490 417Q493 453 530 477L538 480L536 488L520 512L628 504Q596 486 604 436L582 410Z',
'M464 450Q459 489 498 508L511 515L504 526L485 552H615Q565 513 579 474L560 457Z',
'M469 362Q475 403 501 425L510 433L523 431Q529 450 512 464L602 459Q573 424 584 395L571 370Z',
'M432 398Q436 438 465 456L484 466L490 466Q502 477 484 499L610 494Q561 462 578 425L551 402Z'
];
// The back lining sits inside this opening. The near fold is always above the neck.
const scarfOpening='M51 -115H330L298 9Q301 18 271 29C239 45 197 77 162 92Q146 100 94 94Q74 70 73 42Z';
const furOpening='M109 -54H358L320 36L302 46L301 59L290 62L284 75L277 74L261 84L249 87L251 90L227 96L221 101L196 102L188 107L177 101L170 104L157 99L140 87L117 51Z';
function opening(ctx,bounds,furMode,fn){
 const [l,t,w,h]=bounds,ws=w/(furMode?486:371),hs=h/(furMode?232:220);
 ctx.save();ctx.translate(l,t);ctx.scale(ws,hs);ctx.clip(new Path2D(furMode?furOpening:scarfOpening));ctx.scale(1/ws,1/hs);ctx.translate(-l,-t);fn();ctx.restore()
}

const helmets=[[432,278,258,229],[466,196,226,226],[446,339,227,223],[428,342,209,214],[434,231,253,225],[414,258,245,230],[423,176,237,227],[388,188,273,264]];
const {parts,asset,draw}=require('./layers.cjs');
async function front(){
for(let ii of '70123456'){
 let i=+ii,who=chars[i],path='SW/'+who+'/',strip=await loadImage(root+'Inputs/'+who+'.png');
 const original=make();
 const paste=(ctx,slot)=>ctx.drawImage(strip,0,213*slot,435,213,345,sw[i][5]-105,435,213);
 paste(original.getContext('2d'),0);
 for(let jj of '12456'){
 let j=+jj, f=path+jobs[j]+'.png',a=make(),x=a.getContext('2d'),b=make(),n=b.getContext('2d');
 paste(x,[0,1,2,4,5,6].indexOf(j));
 let [ax,ay,w,ex,ey,cy,l,t,cw,h]=sw[i],bounds=j===2?fur[i]:[l,t,cw,h];
 let [u,v,ww,hh]=bounds;
 if(i===3&&j===6){x.save();x.globalCompositeOperation='destination-over';clip(x,'M580 485L628 507L639 565H579Z',()=>x.drawImage(original,0,0));x.restore()}
 if(i===6&&j===5){
  x.save();x.globalCompositeOperation='destination-over';clip(x,'M572 391Q606 358 650 371L645 434H572Z',()=>x.drawImage(original,0,0));x.restore()
 }
 if(i===4&&j===6){
  clip(x,'M612 440L669 437V455L622 450Z',()=>x.clearRect(614,439,67,14))
 }
 if(i===4&&j!==2){
  const panel=make(),p=panel.getContext('2d');
  draw(p,asset['ss'+j],l,t,cw,h);
  clip(x,'M477 448Q489 447 498 457Q509 470 529 479L536 481L529 501L484 497Z',()=>x.drawImage(panel,0,0))
 }
 if(i===5&&j!==2){
  clip(x,'M481 505Q506 517 522 518L505 537L482 534Z',()=>draw(x,asset['ss'+j],l,t,cw,h))
 }


 clip(n,necks[i],()=>{
  n.drawImage(original,0,0);
  if(i===5){
   n.save();n.globalCompositeOperation='source-atop';
   let shadow=n.createLinearGradient(0,517,0,534);shadow.addColorStop(0,'rgba(49,23,24,0)');shadow.addColorStop(1,'rgba(45,19,18,.89)');n.fillStyle=shadow;n.fillRect(480,517,57,28);n.restore()
  }
  if(i===7||i===5||i===2||i===6){
    let at=cy-(i===7?10:6),fade=n.createLinearGradient(0,at-4,0,at+28);
    fade.addColorStop(0,'rgba(0,0,0,0)');fade.addColorStop(1,'rgba(45,15,23,.58)');
    n.fillStyle=fade;n.fillRect(0,at-4,W,90)
  }
 });


 if(j===1){
  n.save();n.globalCompositeOperation='destination-out';
  draw(n,asset.gs,...helmets[i]);
  n.restore();
 }
 let line=cy-[30,46,34,41,32,29,31,38][i],grad=n.createLinearGradient(0,line-12,0,line+1);
 grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(1,'black');
 n.save();n.globalCompositeOperation='destination-in';n.fillStyle=grad;n.fillRect(0,0,W,H);n.restore();
 if(j!==2&&i===2){
  clip(x,'M605 546L681 542V565H619Z',()=>draw(x,asset['ss'+j],l,t,cw,h));
 }
 opening(x,bounds,j===2,()=>{

  const fog=make(),y=fog.getContext('2d');
  y.drawImage(b,0,0);
  y.save();y.globalCompositeOperation='source-atop';
  const shadow=y.createLinearGradient(0,cy-8,0,cy+24);
  shadow.addColorStop(0,'rgba(26,13,12,0)');shadow.addColorStop(1,'rgba(31,8,11,.39)');
  y.fillStyle=shadow;y.fillRect(u,v-25,ww,hh+30);y.restore();

  const curve=make(),z=curve.getContext('2d');
  z.fillStyle='#260f16';z.drawImage(fog,0,0);
  z.globalCompositeOperation='source-in';
  const edge=z.createLinearGradient(0,cy-27,0,cy+7);
  edge.addColorStop(0,'rgba(32,10,12,0)');edge.addColorStop(1,'rgba(32,10,12,.92)');
  z.fillStyle=edge;z.fillRect(0,0,W,H);
  x.save();x.shadowOffsetX=3;x.shadowOffsetY=1;x.shadowBlur=5;x.shadowColor='rgba(23,6,12,.85)';x.drawImage(curve,0,0);x.restore();

  const edgeFade=y.createLinearGradient(u,0,u+ww,0);
  const center=[594,630,592,589,605,575,582,574][i];
  const ratio=(center-u)/ww;
  edgeFade.addColorStop(0,'rgba(38,14,14,0)');edgeFade.addColorStop(ratio-.06,'rgba(38,14,14,0)');edgeFade.addColorStop(ratio+.035,'rgba(38,14,14,.38)');
  y.save();y.globalCompositeOperation='source-atop';y.fillStyle=edgeFade;y.fillRect(u,cy-50,ww,105);y.restore();
  x.drawImage(fog,0,0);

  if(j!==2){
   x.save();x.globalCompositeOperation='source-atop';
   x.translate(l,t);x.scale(cw/371,h/220);x.lineWidth=3;
   x.strokeStyle='rgba(28,12,22,.4)';x.shadowColor='rgba(28,12,22,.64)';x.shadowBlur=4;x.shadowOffsetY=-1;
   x.stroke(new Path2D('M295 14Q281 23 271 29C239 45 197 77 162 92Q146 100 94 94'));x.restore()
  }

 });
 let target=output+f;
 let raw=await sharp(root+f).ensureAlpha().raw().toBuffer();
 let region=x.getImageData(u-2,v-30,ww+4,hh+30);
 let src=Buffer.from(region.data.buffer);
 for(let y=0;y<hh+30;y++)src.copy(raw,((v-30+y)*W+u-2)*4,y*(ww+4)*4,(y+1)*(ww+4)*4);
 await sharp(raw,{raw:{width:W,height:H,channels:4}}).png({compressionLevel:4}).toFile(target);
 }
}
}
module.exports=front;
