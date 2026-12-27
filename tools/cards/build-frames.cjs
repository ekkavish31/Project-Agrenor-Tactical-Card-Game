#!/usr/bin/env node
/* v98.1689 · writes the card frames into assets/cards/frame/: raised gold on embossed leather, the same material as the card back.
   <element>.webp = the frame of a whole card · mini-<element>.webp = the small card (hand, deck window) · rank-<rarity>.webp = corners laid over the frame · cost-<element>.webp, coin.webp = badges.
   Step 1 (here): Chromium draws black and white shapes at 2x · step 2: build-frames.py lights them. Layout boxes: css/card-face.css.
   Run: node tools/cards/build-frames.cjs   (needs Playwright, Python with Pillow and numpy) */
'use strict';
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'card-frames-')),OUT=path.join(__dirname,'..','..','assets','cards','frame');
const star=(x,y,a,b=a,k=.2)=>{const p=[];for(let i=0;i<8;i++){const t=i*Math.PI/4,r=i%2?Math.min(a,b)*k*1.5:(i%4?b:a);p.push((x+Math.sin(t)*r).toFixed(1)+' '+(y-Math.cos(t)*r).toFixed(1))}return 'M'+p.join('L')+'Z'};
const facet=(x,y,a,b=a,k=.2)=>{const P=[];for(let i=0;i<8;i++){const t=i*Math.PI/4,r=i%2?Math.min(a,b)*k*1.5:(i%4?b:a);P.push([x+Math.sin(t)*r,y-Math.cos(t)*r])}const V=[125,95,60,95,150,235,250,225];return P.map((p,i)=>`<path d="M${x} ${y}L${p}L${P[(i+1)%8]}Z" fill="rgb(${V[i]},${V[i]},${V[i]})" stroke="rgb(${V[i]},${V[i]},${V[i]})" stroke-width=".6"/>`).join('')};
const rr=(x,y,w,h,r)=>`M${x+r} ${y}H${x+w-r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+h-r}A${r} ${r} 0 0 1 ${x+w-r} ${y+h}H${x+r}A${r} ${r} 0 0 1 ${x} ${y+h-r}V${y+r}A${r} ${r} 0 0 1 ${x+r} ${y}Z`;
// window outline: scalloped corners as on the back + a name plaque hanging from the top + a small tab at the bottom. o = inset
const win=o=>{const l=36+o,t=36+o,r=714-o,b=1065-o,c=44,s=o*.5;return `M${l+c} ${t}H${132-s}C${160-s} ${t} ${152-s} ${102+o} ${188-s} ${102+o}H${548+s}C${584+s} ${102+o} ${576+s} ${t} ${604+s} ${t}H${r-c}A${c} ${c} 0 0 0 ${r} ${t+c}V${b-c}A${c} ${c} 0 0 0 ${r-c} ${b}H${532+s}C${510+s} ${b} ${516+s} ${1012-o} ${490+s} ${1012-o}H${260-s}C${234-s} ${1012-o} ${240-s} ${b} ${218-s} ${b}H${l+c}A${c} ${c} 0 0 0 ${l} ${b-c}V${t+c}A${c} ${c} 0 0 0 ${l+c} ${t}Z`};
const pol=(x,y,r,d)=>[x+r*Math.cos(d*Math.PI/180),y+r*Math.sin(d*Math.PI/180)];
const ln=(x,y,r1,r2,d,w)=>{const a=pol(x,y,r1,d),b=pol(x,y,r2,d);return `<path d="M${a}L${b}" stroke-width="${w}"/>`};
const CX=375,CY=706,R=96;
function big(rank,part,plain){ // part: 'base' = the frame · 'rank' = only the corners and side pieces of that rarity · 'all' = both
  const base=part!=='rank',top=part!=='base';let g=!base?'':`<path d="${rr(8,8,734,1085,33)}" stroke-width="13"/><path d="${rr(11.6,11.6,726.8,1077.8,29.4)}" stroke="#000" stroke-width="1.7"/><path d="${win(0)}" stroke-width="6.6"/><path d="${win(13)}" stroke-width="3"/>`;
  const S=[];const st=(...a)=>{S.push(a);return star(...a)};let f=base?st(CX,CY-R-30,25,11):'';
  // medallion of the element: ring, thin ring, rays above, divider with nodes
  if(base){
  g+=`<circle cx="${CX}" cy="${CY}" r="${R}" stroke-width="7"/><circle cx="${CX}" cy="${CY}" r="${R-12}" stroke-width="2.9"/>`;
  for(let d=-165;d<=-15;d+=10)if(Math.abs(d+90)>6)g+=ln(CX,CY,R+11,R+(((d+165)/10)%2?18:26),d,3.4);
  for(const s of [-1,1]){const x=v=>CX+s*v;
    g+=`<path d="M${x(R+4)} ${CY+10}H${x(292)}" stroke-width="5"/><path d="M${x(R+2)} ${CY+22}H${x(238)}" stroke-width="2.9"/><circle cx="${x(247)}" cy="${CY+22}" r="8" stroke-width="3"/>`;
    f+=st(x(304),CY+10,18,18)}
  if(plain)f+=st(CX,CY,46,46,.24)+st(CX,CY,72,72);}
  for(const [x,y] of [[40,40],[710,40],[40,1061],[710,1061]])if(top&&!rank)f+=st(x,y,25);
  if(top&&rank<4)f+=st(24.5,392,24,8)+st(725.5,392,24,8);
  let e='',extra='';
  if(top&&rank>=1)for(const [x,y] of [[40,40],[710,40],[40,1061],[710,1061]]){g+=`<circle cx="${x}" cy="${y}" r="16.5" stroke-width="5"/>`;}
  if(top&&rank==4){ // legend: the rayed moons and flowing lines of the back, only inside the leather band and the four corners of the window
    for(const [sx,sy,X,Y] of [[1,1,36,36],[1,-1,36,1065],[-1,-1,714,1065]].slice(1)){const T=`transform="translate(${X} ${Y}) scale(${sx} ${sy})"`;
            g+=`<g ${T}><path d="M24 74V128C24 150 44 150 44 170V186" stroke-width="3"/><path d="M34 70V112C34 134 58 138 58 156" stroke-width="3"/><circle cx="44" cy="194" r="6.5" stroke-width="3"/><circle cx="58" cy="162" r="4" fill="#fff" stroke-width="2"/>${sy<0?`<path d="M74 24H112C130 24 130 40 146 40" stroke-width="3"/><circle cx="152" cy="40" r="4" fill="#fff" stroke-width="2"/>`:''}</g>`}
    for(const x of [22,728]){for(const [a,b] of [[300,484]]){g+=`<path d="M${x} ${a}V${372}M${x} ${412}V${b}" stroke-width="3"/><circle cx="${x}" cy="392" r="11" stroke-width="4"/><circle cx="${x}" cy="${a-7}" r="5" stroke-width="3"/><circle cx="${x}" cy="${b+7}" r="5" stroke-width="3"/>`}}
    
  }
  // engraving in the leather of the foot: big quiet compass
  for(const r of [150,206,214])e+=`<circle cx="${CX}" cy="${CY}" r="${r}" stroke-width="${r==206?5:2.6}"/>`;
  for(let d=0;d<=180;d+=6)e+=ln(CX,CY,d%30?222:220,d%30?232:250,d,d%30?2.4:4);
  for(let d=15;d<0;d+=30){const p=pol(CX,CY,300,d);e+=`<circle cx="${p[0]}" cy="${p[1]}" r="8" stroke-width="2.6"/>`}
  
  return {w:750,h:1101,facet:S.map(a=>facet(...a)).join(''),gold:`<g fill="none" stroke="#fff" stroke-linecap="round">${g}</g><path d="${f}" fill="#fff"/>`,
    leather:`<path fill-rule="evenodd" fill="#fff" d="${rr(8,8,734,1085,33)}${win(0)}"/>`,disc:`<circle cx="${CX}" cy="${CY}" r="${R}" fill="#fff"/>`,card:`<path fill="#fff" d="${rr(2,2,746,1097,38)}"/>`,
    window:`<path fill="#fff" d="${win(0)}"/>`,engrave:`<g fill="none" stroke="#fff" stroke-linecap="round">${e}</g>`}}
function mini(plain){const w=432,h=632,b=(o,c)=>{const l=26+o,t=26+o,r=w-l,B=h-t;return `M${l+c} ${t}H${r-c}A${c} ${c} 0 0 0 ${r} ${t+c}V${B-c}A${c} ${c} 0 0 0 ${r-c} ${B}H${l+c}A${c} ${c} 0 0 0 ${l} ${B-c}V${t+c}A${c} ${c} 0 0 0 ${l+c} ${t}Z`};
  const y=352;let g=`<path d="${rr(8,8,w-16,h-16,30)}" stroke-width="14"/><path d="${rr(12,12,w-24,h-24,26)}" stroke="#000" stroke-width="2"/><path d="${b(0,40)}" stroke-width="7"/><circle cx="216" cy="${y}" r="52" stroke-width="7"/><path d="M160 ${y+6}H44M272 ${y+6}H388" stroke-width="5"/>`;
  let f='',fc='';for(const [x,Y] of [[31,31],[w-31,31],[31,h-31],[w-31,h-31]]){f+=star(x,Y,24);fc+=facet(x,Y,24)}
  if(plain){f+=star(216,y,38,38);fc+=facet(216,y,38,38)}
  return {w,h,facet:fc,gold:`<g fill="none" stroke="#fff" stroke-linecap="round">${g}</g><path d="${f}" fill="#fff"/>`,leather:`<path fill-rule="evenodd" fill="#fff" d="${rr(8,8,w-16,h-16,30)}${b(0,40)}"/>`,disc:`<circle cx="216" cy="${y}" r="52" fill="#fff"/>`,card:`<path fill="#fff" d="${rr(2,2,w-4,h-4,34)}"/>`,window:`<path fill="#fff" d="${b(0,40)}"/>`,engrave:''}}
const coin={w:120,h:120,gold:`<circle cx="60" cy="60" r="50" fill="none" stroke="#fff" stroke-width="11"/>`,leather:'',disc:'',card:'<circle cx="60" cy="60" r="55" fill="#fff"/>',window:'',engrave:''};
let gt='';for(let d=0;d<360;d+=15)gt+=ln(110,110,88,94,d,4);
const cost={w:220,h:220,gold:`<g fill="none" stroke="#fff"><circle cx="110" cy="110" r="101" stroke-width="11"/><circle cx="110" cy="110" r="80" stroke-width="6"/>${gt}</g>`,leather:'',disc:'',card:'<circle cx="110" cy="110" r="106" fill="#fff"/>',window:'',engrave:''};
const NAMES=['common','good','rare','epic','legend'],SETS={base:big(0,'base'),plain:big(0,'base',true),mini:mini(),'mini-plain':mini(true),coin,cost,all:big(4,'all')};NAMES.forEach((n,i)=>SETS['rank-'+n]=big(i,'rank'));
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:800,height:1150},deviceScaleFactor:2});
for(const [n,o] of Object.entries(SETS))for(const k of ['gold','leather','disc','card','window','engrave','facet']){
 await p.setContent(`<body style="margin:0;background:#000"><svg id=s style="display:block" width="${o.w}" height="${o.h}">${o[k]||''}</svg>`);await p.locator('#s').screenshot({path:path.join(TMP,`${n}-${k}.png`)})}
await b.close();fs.mkdirSync(OUT,{recursive:true});execFileSync('python3',[path.join(__dirname,'build-frames.py'),TMP,OUT],{stdio:'inherit'})})();
