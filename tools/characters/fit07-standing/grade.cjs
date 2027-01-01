// Color ramps for the layered cloth, shaded leather and polished trim.
const base=[
 null,
 [[17,22,39],[36,54,100],[62,92,161],[127,153,199],[217,226,236]],
 [[41,18,22],[99,36,32],[162,57,42],[201,108,76],[244,209,167]],
 [[25,16,29],[61,35,55],[103,58,82],[155,104,121],[214,178,178]],
 [[27,17,45],[62,38,99],[109,67,151],[163,123,193],[220,195,234]],
 [[16,28,24],[44,68,45],[80,110,62],[135,156,94],[220,219,162]],
 [[47,35,31],[99,76,54],[177,147,106],[223,204,165],[250,242,214]]
];
const metal=[null,[213,171,94],[194,129,71],[185,137,128],[224,178,99],[201,155,82],[209,167,97]];
const ramps=base.map(a=>!a?[]:Array.from({length:256},(_,u)=>{
 let cuts=[0,56,111,166,245],i=0;while(i<3&&cuts[i+1]<u)i++;
 let f=(u-cuts[i])/(cuts[i+1]-cuts[i]);return a[i].map((n,k)=>n+(a[i+1][k]-n)*f)
}));
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const swArms=[
 [[446,744,41,42],[666,745,42,46]],[[432,648,57,60],[726,643,69,65]],[[434,767,40,42],[672,765,49,45]],[],
 [[415,713,42,41],[691,690,55,41]],[[406,728,45,38],[658,728,43,44]],[[409,690,38,41],[664,691,46,46]],[[401,706,42,40],[651,722,59,42]]
];
const neArms=[
 [[695,775,52,46]],[[430,641,52,60],[708,630,61,63]],[[486,813,40,43],[720,792,43,42]],[],
 [[711,689,51,43]],[[713,712,50,44]],[[709,703,46,44]],[[708,705,54,38]]
];
// Keep class dye on the large cloth panels and grade the original materials separately.
const characterTint=(raw,p,orig,x,y,i,j,S,c,lum,q,dist)=>{
 const [r,g,b]=q, u=Math.max(0,Math.min(255,Math.round(lum)));
 const dye=ramps[j][u], old=dist<6;
 if(old && y<c+28)return;
 let skin=0;
 if(y>c+30&&y<c+402){
 for(let [mx,my,w,h] of (S?swArms:neArms)[i]){
  const z=((x-mx)/w)**2+((y-my)/h)**2;
  if(z<1.75)skin=Math.max(skin,smooth((1.75-z)/.7)*smooth((r-g-4)/12)*smooth((lum-74)/35));
 }}
 const main=j===1?smooth((b-r-4)/18):j===2?smooth((r-g-17)/31)*smooth((b-g+20)/14):j===3?smooth((b-g)/11)*smooth((r-g)/14):j===4?smooth((b-g-3)/18):j===5?smooth((g-b-4)/16)*smooth((g-r+15)/14):smooth((lum-155)/52)*smooth((65-r+b)/40);
 const trim=smooth((r-b-25)/34)*smooth((g-b-6)/22)*smooth((lum-82)/55);
 const gem=smooth((Math.min(b,g)-r)/12)*smooth((g-41)/36);
 const leather=smooth((r-b-5)/18)*smooth((g-b+4)/16)*smooth((162-lum)/70)*(1-main);
 let amount=(1-skin)*(1-.83*gem)*(old?.47:1);
 if(i===6&&old&&y<c+240)amount*=.2;
 if(y<c+104&&lum>88&&j===2)amount*=.22;
 const l=.299*r+.587*g+.114*b;
 const ac=main*(1-trim)*[0,.25,.22,.24,.24,.26,.14][j];
 const shine=(l-97)*.065+trim*4+((raw[p]*.30+raw[p+1]*.58+raw[p+2]*.12)-lum)*.52;
 const steel=j===1?smooth((l-87)/55)*smooth((38-Math.abs(b-r))/25)*(1-trim):0;
 for(let n=0;n<3;n++){
  let v=q[n]+(q[n]-l)*(.13+.1*main)+shine;
  v+=leather*[4,.3,-3][n]+trim*[3,1,-5][n]+steel*[-6,1,8][n];
  if(j===3&&leather>0)v+=leather*[-6,-1,3][n];
  if(j===6&&main>0)v+=main*[3,6,10][n];
  q[n]+=amount*(v+(dye[n]-v)*ac-q[n])+gem*(q[n]-l)*.15;
 }
};
const sharp=require('sharp'),W=1152,H=1344,opt={raw:{width:W,height:H,channels:4}},clamp=v=>Math.min(255,Math.max(0,v+.5));
module.exports=async function(raw,own,file,out,d,i,j,fit){
const orig=await sharp(file).ensureAlpha().raw().toBuffer(),soft=await sharp(raw,opt).blur(1.25).raw().toBuffer();
const S=d==='SW',b=fit[1],c=fit[5];
for(let p=0;p<raw.length;p+=4){
 if(raw[p+3]<4)continue;
 let diff=Math.max(Math.abs(raw[p]-orig[p]),Math.abs(raw[p+1]-orig[p+1]),Math.abs(raw[p+2]-orig[p+2]),Math.abs(raw[p+3]-orig[p+3]));
 if(diff<3&&p/(W*4)<c-52&&i!==2)continue;
 let y=Math.floor(p/(4*W)),x=p/4%W;
 let blend=Math.min(1,diff/14),isCleric=j===6,upper=y<c,ornament=isCleric?Math.min(1,Math.max(0,(c+50-y)/64,S?Math.min((x-335)/82,(730-x)/94,(c+405-y)/92):0)):0;
 let mix=upper?.46:.35;
 let r=raw[p]*(1-mix)+soft[p]*mix,g=raw[p+1]*(1-mix)+soft[p+1]*mix,h=raw[p+2]*(1-mix)+soft[p+2]*mix;
 let lum=.298*r+.582*g+.12*h;
 let sat=isCleric?.79-.18*ornament:j===3?.93:j===2?.84:j===1?.83:.85;
 let contrast=.935-.065*ornament,bright=-1.4-7.6*ornament;
 let tone=(lum-108)*contrast+108+bright+Math.max(-6,Math.min(5,(555-x)*.022));
 if(ornament&&r>g&&g>h)tone-=Math.max(0,lum-160)*.09*ornament;
 let q=[tone+(r-lum)*sat+3,tone+(g-lum)*sat,tone+(h-lum)*sat-1.5];
 for(let n=0;n<3;n++)q[n]=raw[p+n]*(1-blend)+q[n]*blend;
 characterTint(raw,p,orig,x,y,i,j,S,c,lum,q,diff);
 if(!S&&i===2&&j!==3&&y>487&&y<609&&x>502&&x<696&&raw[p+1]>raw[p]+1&&raw[p+2]>raw[p]+1){q[0]=lum*1.14;q[1]=lum*.88;q[2]=lum*.78}
else if(i===2&&[2,6].includes(j)&&y<(S?638:675)&&y>(S?422:463)&&(S?x>553:x<684)&&((raw[p+1]>raw[p]+3&&raw[p+2]>raw[p]+3)||(!S&&x<507&&y>554&&y<659&&raw[p+1]>=raw[p]-1))){
 let m=ramps[j][Math.min(255,Math.round(lum*(j===6?1.35:1.12)))];for(let n=0;n<3;n++)q[n]=q[n]*.11+m[n]*.89
}
if(!S&&i===0&&j===1&&x<565&&y<525&&y>452&&raw[p]>raw[p+1]+12){for(let n=0;n<3;n++)q[n]=raw[p+n]}
for(let n=0;n<3;n++)raw[p+n]=clamp(q[n]);
}
await sharp(raw,opt).png({compressionLevel:6,adaptiveFiltering:true}).toFile(out)
}
