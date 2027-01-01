'use strict';
const path = require('node:path');
const source = path.resolve(__dirname, '../../../assets/characters/source-hd/class-equipment/fit-07/v24');
const dest = path.resolve(process.argv[2] || 'fit07-output');
if (dest === source || dest.startsWith(source + path.sep)) throw Error('Use a separate output directory');
const root = source + '/';
const output = dest + '/';
const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas'),fs=require('fs'),sharp=require('sharp');
const chars=['Sister','Bram','Kier','Berg','Ren','Mil','Sigrid','Arz'],jobs=['Own-Clothes','Guardian','Warrior','Rogue','Mage','Ranger','Cleric'];
const W=1152,H=1344,asset={};
const make=(w=W,h=H)=>createCanvas(w,h);
const palettes=[null,[35,58,133],null,[78,43,64],[94,48,127],[56,85,33],[217,196,159]];
const clip=(x,path,fn)=>{x.save();x.clip(new Path2D(path));fn();x.restore()};
function draw(x,im,l,t,w,h,deg=0,shade=0){
x.save();x.translate(l+w/2,t+h/2);x.rotate(deg*Math.PI/180);
if(shade){x.shadowColor='rgba(28,11,6,.64)';x.shadowBlur=shade;x.shadowOffsetY=shade*.58}
x.imageSmoothingQuality='high';x.drawImage(im,-w/2,-h/2,w,h);x.restore()
}
async function parts(){
for(let f of fs.readdirSync(root+'Parts').filter(f=>f.endsWith('.png'))){let k=f.split('.')[0];asset[k]=await loadImage(root+'Parts/'+f)}
for(let d of ['s','n'])for(let j of [1,3,4,5,6]){
let img=asset['s'+d],w=img.width,h=img.height,c=make(w,h),ctx=c.getContext('2d');ctx.drawImage(img,0,0);let b=ctx.getImageData(0,0,w,h),p=b.data;
for(let x=0;x<w;x++){
let end=h-1;while(end>=0&&p[(end*w+x)*4+3]<70)end--;
for(let y=0;y<=end;y++){let n=(y*w+x)*4;if(!p[n+3])continue;
let u=(p[n]*.28+p[n+1]*.55+p[n+2]*.17)/255, trim=y>end-12&&p[n]-p[n+2]>44;
if(trim&&j!==3)continue;
for(let z=0;z<3;z++){
let tint=palettes[j][z],v=tint*(u/.73)**1.35+Math.max(0,u-.77)**1.35*(j===6?65:680);
if(trim&&j===3)v=([147,59,53][z])*u*1.6;
p[n+z]=Math.min(255,v)
}
}}
ctx.putImageData(b,0,0);asset['s'+d+j]=c}
}
// The character-specific fits use the original 1152 by 1344 canvas.
const sw=[
[421,460,255,601,469,526, 451,499,232,112],
[450,373,248,629,389,456, 453,419,268,108],
[427,519,244,607,537,580, 444,550,246,109],
[410,510,230,574,530,586, 393,548,286,112],
[422,410,253,618,429,481, 421,452,244,116],
[389,448,260,591,461,517, 415,484,240,112],
[407,357,249,598,380,432, 454,399,211,120],
[384,402,285,571,400,464,394,427,280,134]
];
const ne=[
[473,274,256,652,489,548,482,524,225,95],
[456,177,253,618,384,431,443,408,266,87],
[491,373,240,660,565,608,488,583,234,92],
[484,310,254,664,514,550,469,523,271,104],
[467,207,262,665,426,477,466,452,248,107],
[464,229,258,665,463,502,468,476,245,106],
[472,199,257,669,414,454,453,438,284,88],
[478,202,274,696,389,450,478,439,275,96]
];
// Cut below the old head but above the breastplate.
const edgesS=[
'M250 0H920V508H679L616 526L574 548L512 538L447 550L385 558H250Z',
'M250 0H920V403H669L617 439L543 481L456 461L388 494H250Z',
'M250 0H920V552H655L575 608L489 596L403 612H250Z',
'M250 0H920V537H622L581 581L508 614L429 565H250Z',
'M250 0H920V437H618L570 486L524 500L437 473H250Z',
'M250 0H920V480H614L560 516L504 528L421 506H250Z',
'M250 0H920V412H649L602 431L524 470L465 450L402 417H250Z',
'M227 0H870V425H608L563 469L505 479L431 465L386 447H225Z'
];
const endsN=[
'M245 0H903V553H711L598 562L492 547L404 515H245Z',
'M245 0H903V444H690L542 442L433 437H245Z',
'M245 0H903V604H704L584 615L455 600H245Z',
'M245 0H903V553H683L596 564L474 523H245Z',
'M245 0H903V477H677L545 493L437 481H245Z',
'M245 0H903V510H665L596 515L469 507H245Z',
'M245 0H903V453H695L587 466L492 460H245Z',
'M304 0H918V447H746L602 459L459 451H304Z'
];
// Clip hair beneath the rims. Keep the whole face, including the uncovered cheeks.
function head(x,own,d,i,j){
let S=d==='SW', [a,b,w,ex,ey,ch]=S?sw[i]:ne[i];
let contour=S?edgesS[i]:endsN[i];
if(i===7&&S&&j===2)contour='M200 0H897V435L620 443L558 465L485 483L380 442H200Z';
if(i===7&&!S&&j===2)contour='M240 0H906V448L619 465L450 451H242Z';if(S&&i===5&&j===1)contour=contour.replace('V480H614','V501H608');if(S&&j===1&&i===1)contour=contour.replace('V403H669','V420H651');if(S&&j<=2&&i===4)contour=contour.replace('V437H618','V465H619');if(S&&j<=2&&i===5)contour=contour.replace('V480H614','V493H613');
clip(x,contour,()=>{
 x.clearRect(0,0,W,H);
 if(j===6){x.drawImage(own,0,0);return}
 if(S){
 if(j===3){
 let [xx,yy,width,height]=shoods[i];
 x.save();x.translate(xx,yy);x.scale(width/613,height/632);
 let g=x.createLinearGradient(25,330,170,320);g.addColorStop(0,'#46212e');g.addColorStop(1,'#130e1a');x.fillStyle=g;
 x.fill(new Path2D('M29 282L92 187L277 153L462 330L309 558L132 555L83 483L76 389Z'));x.restore()
 }
 let shape='M'+(a+24)+' '+(b-97)+' L'+(a+w-24)+' '+(b-98)+' L'+(a+w-22)+' '+(b+14)+' L'+(a+w-43)+' '+(b+65)+' L'+(a+w+4)+' '+(ch+9)+' L'+(a+5)+' '+(ch+54)+' L'+(a+19)+' '+(b+45)+'Z';
 if(i===6)shape='M436 284L627 275L648 383L690 447L601 505L385 475L425 348Z';
 if(j===1){
let [l,t,v,h]=helmets[i];shape='M'+(l+v*.10)+' '+(t+h*.52)+' Q'+(l+v*.52)+' '+(t+h*.238)+' '+(l+v*.75)+' '+(t+h*.523)+' L'+(l+v*.79)+' '+(t+h*.76)+' Q'+(l+v*.89)+' '+(ch-11)+' '+(l+v*.67)+' '+(ch+14)+' L'+(l+v*.12)+' '+(ch+40)+' Q'+(l+v*.002)+' '+(t+h*.81)+' '+(l+v*.10)+' '+(t+h*.52)+'Z'
if(i===6)shape='M451 280L599 277L605 319L621 369L691 445L600 504L385 475L420 346Z'
}
if(j===3){let [l,t,v,h]=shoods[i];shape='M'+(l+22)+' '+(t+h*.375)+' l60 -34 h'+(v-146)+' l26 51 v'+(h*.45)+' h'+(-v+75)+' Z'}
 clip(x,shape,()=>x.drawImage(own,0,0));
 }else{
 let shape='M'+(a+35)+' '+(b+80)+' L'+(a+w-40)+' '+(b+60)+' L'+(a+w-21)+' '+(ey-15)+' L'+(a+w-35)+' '+(ch+16)+' L'+(a+([0,2].includes(i)?49:2))+' '+(ch+18)+' L'+(a+([0,2].includes(i)?56:37))+' '+(ey+18)+'Z';
 if(j===1){let [l,t,v,h]=backs[i],end=t+h;
shape='M'+(l+v*.22)+' '+(t+h*.6)+' Q'+(l+v*.52)+' '+(t+h*.27)+' '+(l+v*.83)+' '+(t+h*.57)+' Q'+(l+v*.975)+' '+(end-9)+' '+(l+v*.763)+' '+(ch+18)+' L'+(l+v*.24)+' '+(ch+24)+' Q'+(l+v*.10)+' '+(t+h*.84)+' '+(l+v*.22)+' '+(t+h*.6)+'Z'}
if(j===3){let [l,t,v,h]=nhoods[i];shape='M'+(l+v*.32)+' '+(t+h*.40)+'h'+v*.34+'v'+h*.55+'h'+(-v*.34)+'Z'}
 clip(x,shape,()=>{
 x.drawImage(own,0,0);
 if(j===1&&i===0){
 x.save();x.translate(1109,0);x.scale(-1,1);
 clip(x,'M543 404H654V561L590 566L560 495Z',()=>x.drawImage(own,0,0));x.restore()
 }
 })
 }
});
}
const angles=[
 [511,426,435,660,1],[528,349,468,686,3],[514,495,447,658,3],[494,485,425,624,2],
 [516,385,431,668,1],[502,420,407,632,0],[495,332,428,636,3],
[468,369,378,641,2]
];
const back=[
[464,395,238,54,-11],[472,304,211,46,-9],[508,494,196,47,-13],[506,414,211,47,-9],
[483,338,226,51,-13],[478,369,227,50,-12],[501,332,203,51,-13],[496,326,252,55,-13]
];
const helmets=[
 [432,278,258,229],[466,196,226,226],[446,339,227,223],[428,342,209,214],
 [434,231,253,225],[414,258,245,230],[423,176,237,227],
[388,188,273,264]
];
const backs=[
 [451,256,271,264],[430,153,260,267],[474,324,253,255],[471,273,265,256],
 [449,178,285,263],[446,221,277,262],[457,184,274,260],
[450,164,305,287]
];
const shoods=[
 [438,317,245,257],[465,237,242,268],[447,380,233,258],[425,371,222,262],
 [439,262,248,272],[410,288,256,273],[427,214,236,267],
[385,243,278,279]
];
const nhoods=[
[490,321,229,247],[466,213,222,249],[495,377,219,252],[493,328,222,245],
[479,238,236,258],[477,277,235,247],[489,246,224,236],[495,222,247,257]
];
// Contract the crown and keep the opening broad up to the brow.
function band(x,im,center,left,right,pivot,t,h,angle){
 let u=make(600,im.height),q=u.getContext('2d'),p=(center-left)/(right-left),mid=Math.round(600*p),sx=Math.round(im.width*pivot);
 q.drawImage(im,0,0,sx,im.height,0,0,mid,im.height);
 q.drawImage(im,sx,0,im.width-sx,im.height,mid,0,600-mid,im.height);
 draw(x,u,left,t,right-left,h,angle,5)
}
function replaceHead(x,base,own,d,i,j){
let S=d==='SW',[a,b,w,ex,ey,ch]=S?sw[i]:ne[i];
head(x,own,d,i,j===2?6:j);
if(i===6){
 x.save();x.globalCompositeOperation='destination-over';
 if(S)clip(x,j===1?'M594 342Q628 350 641 385Q666 393 657 405L701 450L690 474H608Z':j===3?'M584 420H719V490H587Z':'M595 366H715V476H608Z',()=>x.drawImage(own,0,0));
 else if(j===1)clip(x,'M355 452Q478 453 486 402L510 365H548L542 526H355Z',()=>x.drawImage(own,0,0));
 x.restore()
}
if(j===6||j===2){
if(i===0||i===2){
let path=(S?['M621 402L897 391V677H708L674 607L657 579L658 534L620 494Z','M632 495H798V652L691 632L648 593L630 554Z']:['M256 401H519L521 524L508 611L481 588L461 605L461 639Q456 647 467 659L438 698H256Z','M365 540H553L557 602L529 621L487 666L421 681L370 646Z'])[i===0?0:1];
x.save();x.globalCompositeOperation='destination-over';clip(x,path,()=>x.drawImage(own,0,0));x.restore()
}
if(S){
let [cx,limit,l,r,deg]=angles[i];
if(j===6)band(x,asset.cs,cx,l,r,.378,limit-84,89,deg);
else band(x,asset.ws,cx,l-4,r+4,.284,limit-116,136,deg);
}else{
let [l,t,width,height,rot]=back[i];
let im=j===6?asset.cn:asset.wn;
let layer=make(),q=layer.getContext('2d');
if(i===0){l=417;width=288;t=390;height=59;rot=-9}
if(j===6)draw(q,im,l,t,width,height,rot,4);
else draw(q,im,l-3,t-2,width+5,height*1.07,rot,4);
q.globalCompositeOperation='destination-in';q.drawImage(own,0,0);
if(i===0){
q.globalCompositeOperation='destination-out';
q.fill(new Path2D('M252 270H536Q567 305 561 360Q546 401 553 441L545 520H252Z'))
}
if(i===7){q.globalCompositeOperation='destination-out';q.fill(new Path2D('M714 293L739 304Q739 322 727 345L745 338L744 389L788 412V268H710Z'))}
if(i===2){q.globalCompositeOperation='destination-out';q.fill(new Path2D('M357 481H514Q535 535 537 557Q530 564 537 579L518 598L413 627Z'))}
if(i===6){
q.globalCompositeOperation='destination-out';
q.fill(new Path2D('M440 277H546Q567 312 539 348L525 360L533 370L510 379L501 413H440Z'))
}
x.drawImage(layer,0,0);
}
}else if(j===1){
let [l,t,ww,hh]=(S?helmets:backs)[i],im=S?asset.gs:asset.gn;

// Only the far ear plate passes behind the wearer's face.
let omit=make(),k=omit.getContext('2d');draw(k,im,l,t,ww,hh,0,4);
k.save();k.translate(l,t);k.scale(ww,hh);
k.globalCompositeOperation='destination-out';k.fill(new Path2D(S?'M-.04 .82L.021 .779Q.039 .721 .10 .66L.19 .66L.18 1.03H-.04Z':'M.07 .891L.14 .828Q.17 .795 .253 .787V1.03H.07Z'));k.restore();x.drawImage(omit,0,0)
}
}
function collar(x,d,i,j,base,own){
let S=d==='SW',[a,b,w,ex,ey,ch,l,t,cw,h]=S?sw[i]:ne[i],k=S?'s':'n';
if(j===2){
const B=(S?[[413,480,302,131],[425,384,349,137],[413,535,300,124],[371,516,350,141],[410,421,331,134],[387,453,315,133],[398,373,322,130],[352,420,345,145]]:[[444,507,300,101],[414,392,323,106],[441,568,275,99],[417,505,337,113],[441,429,311,116],[447,457,297,108],[434,414,324,106],[457,419,314,109]])[i];
[l,t,cw,h]=B
}
if(j===3){
if(S){l-=19;cw+=41;t-=6;h+=6}
else{l-=5;cw+=12;t-=4;h+=5}
}
const im=j===2?asset['f'+k]:asset['s'+k+j];
const layer=make(),ctx=layer.getContext('2d');
draw(ctx,im,l,t,cw,h,!S && i===2 && j===2 ? 3 : 0,0);
if(S){
let outline=[
'M407 332H684L655 495L609 503L583 510Q542 548 510 522L465 500H407Z',
'M417 254H711L705 419L613 415Q588 437 566 450Q540 468 513 448L473 430H417Z',
'M375 398H690L657 558L600 553Q556 582 530 582Q516 582 497 565L416 566Z',
'M385 398H644L632 546L579 551Q553 581 517 588Q489 586 470 552H385Z',
'M367 280H705V445H601Q558 486 533 485Q497 475 479 450L420 448Z',
'M358 312H700V480L598 480Q548 523 510 517Q484 513 465 484L400 482Z',
'M359 247H703L645 406L585 401Q545 434 515 434Q487 428 467 401L408 406Z',
'M348 210H680L641 427L563 422Q516 458 486 465Q451 451 429 423H342Z'
][i];
ctx.save();ctx.globalCompositeOperation='destination-out';ctx.clip(new Path2D(outline));ctx.drawImage(own,0,0);ctx.restore()
}
x.save();x.shadowColor='rgba(35,12,7,.6)';x.shadowBlur=6;x.shadowOffsetY=5;x.drawImage(layer,0,0);x.restore()
}

module.exports={root, output, W,H,jobs,chars,sw,ne,parts,make,draw,asset,clip,collar,replaceHead,loadImage,fs,sharp};
