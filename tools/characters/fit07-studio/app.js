'use strict';
const $=s=>document.getElementById(s),D=JSON.parse($('data').textContent),{names,jobs,order,pics,masks,motion,anchors}=D,W=1152,H=1344;
$('data').remove();
const art={grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',open:'M3 18V5H10L12 8H21V10M2 19L6 11H22L19 19Z',save:'M4 3H17L21 7V21H3V3ZM8 3V10H16V3M7 21V14H17V21',down:'M12 3V16M6 10L12 16L18 10M3 17V21H21V17',undo:'M8 5L3 10L8 15M3 10H14Q21 10 21 19',redo:'M16 5L21 10L16 15M21 10H10Q3 10 3 19',fit:'M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14',compare:'M12 2V22M9 5H3V19H9M15 5H21V19H15',minus:'M5 12H19',plus:'M5 12H19M12 5V19',play:'M6 4L20 12L6 20Z',stop:'M8 5V19M16 5V19',prev:'M6 5V19M19 5L9 12L19 19Z',next:'M18 5V19M5 5L15 12L5 19Z',strip:'M2 5H22V19H2ZM9 5V19M15 5V19',eye:'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12A3 3 0 1 0 9 12A3 3 0 1 0 15 12Z',off:'M3 3L21 21M8 7Q15 3 22 12L19 16M5 9L2 12Q9 22 16 18'};
const ic=k=>'<svg viewBox="0 0 24 24"><path d="'+art[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',ic(b.dataset.icon)));
function el(tag,parent,cls=''){const n=document.createElement(tag);n.className=cls;parent.append(n);return n}
function btn(p,t,fn,cls=''){const b=el('button',p,cls);b.textContent=t;b.onclick=fn;return b}
function cv(w=W,h=H){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function ctx(c){return c.getContext('2d')}
function option(s,id,t){s.add(new Option(t,id))}
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),pad=n=>String(n).padStart(2,'0'),flat=(i,j,d)=>[i,j,d].join('-'),seq=(i,d,p)=>motion[[i,d,p].join('-')],frameKey=(k,p,f)=>k+'/'+p+'/'+f;
const poses={idle:'ยืน',walk:'เดิน',slash:'ฟันมือเดียว',thrust:'แทงมือเดียว',slash2:'ฟันสองมือ',thrust2:'แทงสองมือ','stance-long':'ยืนถืออาวุธยาว'};
let i=7,j=1,d='SW',p='idle',f=0,id=1,model=null,frameList=[],timer=0,viewToken=0,zoom=1,dx=0,dy=0,drag,compare=false,edits={},before=[],after=[],msgTimer;
const key=()=>flat(i,j,d),current=(n=f)=>frameKey(key(),p,n),storage='agrenor-standing-F07-V27-edits',size=()=>frameList.length||1;
function toast(t){$('toast').hidden=false;$('toast').textContent=t;clearTimeout(msgTimer);msgTimer=setTimeout(()=>$('toast').hidden=true,2600)}
const zero={x:0,y:0,w:100,h:100,r:0},fields=[['x','เลื่อน X',-1152,1152],['y','เลื่อน Y',-1344,1344],['w','กว้าง %',5,350],['h','สูง %',5,350],['r','หมุน °',-180,180]];
function check(a){
 if(!a||a.format!=='Agrenor-Fit07-V27'||!a.edits||typeof a.edits!=='object'||Array.isArray(a.edits))throw Error();
 const clean={};
 for(const [k,u] of Object.entries(a.edits)){
 const [base,pose,num]=k.split('/'),[ii,jj,dd]=base.split('-'),n=pose==='idle'?1:seq(ii,dd,pose)?.length;
 if(!pics[base]||!n||!Number.isInteger(+num)||num<0||num>=n||k!==frameKey(base,pose,+num))throw Error();
 clean[k]={};for(const [part,v]of Object.entries(u)){
 if(!/^(?:[0-9]|1[0-5])$/.test(part))throw Error();
 const t=clean[k][part]={};
 for(const [field,,l,h]of fields)if(field in v){if(!Number.isFinite(v[field]))throw Error();t[field]=clamp(v[field],l,h)}
 if('show' in v)t.show=!!v.show
 }}
 return clean
}
const json=()=>JSON.stringify({format:'Agrenor-Fit07-V27',canvas:[W,H],names,jobs,edits});
try{const a=localStorage.getItem(storage);if(a)edits=check(JSON.parse(a))}catch{}
function store(){try{localStorage.setItem(storage,json());$('auto').textContent='บันทึกในเครื่องแล้ว'}catch{$('auto').textContent='โปรดบันทึก JSON'}}
function record(){before.push(JSON.stringify(edits));if(before.length>60)before.shift();after=[];buttons()}
function buttons(){$('undo').disabled=!before.length;$('redo').disabled=!after.length}
function reverse(a,b){if(!a.length)return;stop();b.push(JSON.stringify(edits));edits=JSON.parse(a.pop());changed()}
$('undo').onclick=()=>reverse(before,after);$('redo').onclick=()=>reverse(after,before);
const cache=new Map();
function img(data,type='webp'){let im=new Image();im.src='data:image/'+type+';base64,'+data;return im.decode().then(()=>im)}
function sprite(k){
 if(!cache.has(k)){
 if(cache.size>14)cache.delete(cache.keys().next().value);
 cache.set(k,img(pics[k][4]))
 }return cache.get(k)
}
function drawPic(x,k,im){x.drawImage(im,...pics[k].slice(0,4))}
function label(t,job=j){return ['ทั้งตัว',['','หมวก Guardian','รัดเกล้าสิงโต','ฮู้ด','หมวก Mage','หมวก Ranger','มงกุฎ Cleric'][job],'ผ้าปิดกราม',job===2?'ขนคอ':'ผ้าพันคอ',job===1?'โล่':job===4?'กล่องคัมภีร์':'กระบอกลูกธนู','ไหล่ซ้าย','ไหล่ขวา','ช่วงอก / หลัง','เข็มขัด','แขนซ้าย','แขนขวา','ต้นขาซ้าย','ต้นขาขวา','บูตซ้าย','บูตขวา','ชายผ้าคลุม'][t]}
async function layers(ii,jj,dd){
 const k=flat(ii,jj,dd),own=flat(ii,0,dd),[im,base,mask]=await Promise.all([sprite(k),sprite(own),jj?img(masks[k],'png'):null]);
 const m={ii,jj,dd,k,own,im,base,list:{},anchor:anchors[ii+'-'+dd]};
 if(!jj)return m;
 const c=cv(),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(mask,0,0);
 const buf=x.getImageData(0,0,W,H).data,ids=new Uint8Array(W*H);
 const ranges=Array.from({length:16},()=>[W,H,0,0,0]);
 for(let n=0;n<ids.length;n++)ids[n]=Math.round(buf[n*4]/12);
 for(let n=W;n<ids.length-W;n++){
 let a=ids[n];if(!a)continue;
 if((a===2&&jj!==3)||(a===4&&jj!==4&&jj!==5&&(dd==='SW'||jj!==1))||((ids[n-1]===a)+(ids[n+1]===a)+(ids[n-W]===a)+(ids[n+W]===a)<2)){ids[n]=0;continue}
 let b=ranges[a],u=n%W,v=n/W|0;b[0]=Math.min(b[0],u);b[1]=Math.min(b[1],v);b[2]=Math.max(b[2],u);b[3]=Math.max(b[3],v);b[4]++
 }
 x.clearRect(0,0,W,H);drawPic(x,k,im);const src=x.getImageData(0,0,W,H),pixels=new Uint32Array(src.data.buffer);m.ids=ids;m.src=pixels;
 for(let a=1;a<16;a++){
 const [l,t,r,b,count]=ranges[a];if(count<250)continue;
 let w=r-l+1,h=b-t+1,part=cv(w,h),q=ctx(part),data=q.createImageData(w,h),out=new Uint32Array(data.data.buffer);
 for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){let n=y*W+x;if(ids[n]===a)out[(y-t)*w+x-l]=pixels[n]}
 q.putImageData(data,0,0);m.list[a]={c:part,l,t,w,h,a,cx:l+w/2,cy:t+h/2}
 }
 if(dd==='NE'){
 const [l,t,w,h]=D.collars[k],c=cv(w,h);ctx(c).drawImage(await img(D.collars[jj]),0,0,w,h);
 m.list[3]={a:3,c,l,t,w,h,cx:l+w/2,cy:t+h/2,alpha:ctx(c).getImageData(0,0,w,h).data}
 }
 x.clearRect(0,0,W,H);drawPic(x,own,base);m.under=new Uint32Array(x.getImageData(0,0,W,H).data.buffer);
 return m
}
function underlying(m,moved){
 if(!moved.length)return null;
 const key=moved.join('-');if(m.signature===key)return m.clean;
 let c=m.clean||cv(),q=ctx(c),data=q.createImageData(W,H),out=new Uint32Array(data.data.buffer),remove=new Uint8Array(16);
 moved.forEach(a=>remove[a]=1);out.set(m.src);
 for(let n=0;n<out.length;n++)if(remove[m.ids[n]])out[n]=m.under[n];
 q.putImageData(data,0,0);m.signature=key;return m.clean=c
}
function different(v){return v&&(v.x||v.y||v.w!==undefined&&v.w!==100||v.h!==undefined&&v.h!==100||v.r||v.show===false)}
const visible=(a,u,fr,mode=$('wear').value)=>fr&&mode==='none'?false:u[a]?.show??(!fr||mode==='full'||mode==='top'&&a<=3);
function transform(q,v={},cx=W/2,cy=H/2){q.translate(cx+(v.x||0),cy+(v.y||0));q.rotate((v.r||0)*Math.PI/180);q.scale((v.w||100)/100,(v.h||100)/100);q.translate(-cx,-cy)}
// Head and collar offsets are independent of limb placement.
const walkFit={
 SW:[[-94,64,1.08],[-29,-37,1.15],[-10,-8,1.09],[-8,-54,1.15],[-19,2,1.16],[-15,3,1.18],[-11,-35,1.14],[-24,-10,1.15],[-53,35,1.12],[-18,-4,1.13],[-15,-5,1.14],[-71,10,1.05]],
 NE:[[99,38,1.1],[20,-6,1.1],[6,-4,1.08],[-2,-20,1.13],[12,-5,1.1],[19,-3,1.08],[3,-12,1.1],[22,-21,1.11],[74,33,1.11],[26,15,1.09],[22,14,1.1],[12,20,1.04]]
};
function placement(m,fr,a){
 if(!fr)return [0,0,1];
 let [x,y,s]=m.anchor,[,,width,height,hx,hy,z]=fr.data;
 let neckY=hy+235*s*z,neckX=hx+(m.dd==='SW'?13:-9)*z;
 if(a<=3){
 const [ox,oy,scale]=walkFit[m.dd][m.ii],walk=fr.walk;
 let ratio=walk?1:.38,mag=a===3?1:scale;
 neckX+=ox*ratio*z;neckY+=oy*ratio*z;
 if(a<=2){neckY+=(y-m.list[1].cy)*(mag-1)*z;z*=mag}
 }
 if(a>3){
 let progress=clamp((m.list[a].cy-y)/(1270-y),0,1);
 neckX+=(fr.data[0]+width/2-hx)*progress;
 neckY+=(fr.data[1]+height-(neckY+(1270-y)*z))*progress
 }
 return [neckX-x*z,neckY-y*z,z]
}
const stack=[15,11,12,13,14,7,8,9,10,5,6,4,3,2,1];
function paint(q,m,fr,u={},opt={}){
 q.save();let maps={};transform(q,u[0]);maps[0]=q.getTransform();
 const moved=stack.filter(a=>m.list[a]&&(fr||different(u[a])));
 if(fr)q.drawImage(fr.im,...fr.data.slice(0,4));
 else if(moved.length)q.drawImage(underlying(m,moved),0,0);else drawPic(q,m.k,m.im);
 for(const a of moved){
 const z=m.list[a];if(!visible(a,u,fr,opt.mode))continue;
 q.save();const [l,t,s]=placement(m,fr,a);q.translate(l,t);q.scale(s,s);transform(q,u[a],z.cx,z.cy);maps[a]=q.getTransform();q.drawImage(z.c,z.l,z.t);q.restore()
 }
 if(opt.outline&&opt.sel&&m.list[opt.sel]&&visible(opt.sel,u,fr)){
 let z=m.list[opt.sel];q.save();q.setTransform(maps[opt.sel]||maps[0]);q.strokeStyle='#13897e';q.lineWidth=3;q.setLineDash([12,6]);q.strokeRect(z.l-4,z.t-4,z.w+8,z.h+8);q.restore()
 }
 q.restore();return maps
}
let maps={};
function show(){
 if(!model)return;
 const q=ctx($('scene'));q.clearRect(0,0,W,H);
 maps=paint(q,model,frameList[f],compare?{}:edits[current()],{outline:$('outline').classList.contains('on')&&!timer&&!compare,sel:id,mode:compare?'none':undefined});
 $('num').textContent=pad(f+1)+' / '+pad(size());
 $('info').textContent=names[i]+'  ·  '+jobs[j]+'  /  '+d+(p==='idle'?'':'  ·  ทดลองชุด')+(compare?'  ·  ต้นฉบับ':'')
}
function fit(){
 let el=$('stage'),s=Math.min(el.clientWidth/W,el.clientHeight/H)*zoom,c=$('scene');Object.assign(c.style,{width:W*s+'px',height:H*s+'px',left:(el.clientWidth-W*s)/2+dx+'px',top:(el.clientHeight-H*s)/2+dy+'px'});
 $('zoom').textContent=Math.round(zoom*100)+'%'
}
new ResizeObserver(fit).observe($('stage'));
function zoomBy(k,x=0,y=0){let old=zoom;zoom=clamp(zoom*k,.5,6);dx=x-(x-dx)*zoom/old;dy=y-(y-dy)*zoom/old;fit()}
$('stage').onwheel=e=>{e.preventDefault();let b=$('stage').getBoundingClientRect();zoomBy(e.deltaY<0?1.15:1/1.15,e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)};
$('plus').onclick=()=>zoomBy(1.2);$('minus').onclick=()=>zoomBy(1/1.2);$('fit').onclick=$('zoom').onclick=()=>{zoom=1;dx=dy=0;fit()};
for(let b of document.querySelectorAll('[data-bg]'))b.onclick=()=>{for(let v of ['paper','night','check'])$('stage').classList.toggle(v,b.dataset.bg===v)};
$('grid').onclick=()=>{$('grid').classList.toggle('on',$('stage').classList.toggle('grid'))};
$('outline').onclick=()=>{$('outline').classList.toggle('on');show()};
$('orig').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);compare=true;show()};$('orig').onlostpointercapture=()=>{compare=false;show()};
function values(){return {...zero,...edits[current()]?.[id]}}
function controls(){
 if(!model)return;
 const v=values();$('selected').textContent=label(id);
 for(const [k] of fields){$('r'+k).value=v[k];$('n'+k).value=v[k]}
 for(let b of $('parts').children){
 let a=+b.dataset.id,on=visible(a,edits[current()]||{},frameList[f]);b.classList.toggle('off',!on);
 b.children[0].classList.toggle('on',id===a);if(a)b.children[1].innerHTML=ic(on?'eye':'off');
 b.children[0].lastChild.textContent=edits[current()]?.[a]?' •':''
 }
}
function choose(a,scroll=false){stop();id=a;controls();show();if(scroll&&innerWidth>820)$('parts').querySelector('.on')?.scrollIntoView({block:'nearest'})}
function edit(v){
 if(!model)return;
 if(id&&frameList[f]&&$('wear').value==='none')$('wear').value='top';let u=edits[current()]??={};let target=u[id]??={};
 Object.assign(target,v);if(id&&frameList[f]&&!('show' in v))target.show=true;
 controls();show()
}
function changed(){buttons();controls();show();thumbs();store()}
function clean(k){if(!Object.keys(edits[k]||{}).length)delete edits[k]}
function clearPiece(){delete (edits[current()]||{})[id];clean(current())}
for(const [field,t,l,h]of fields){
 let a=el('div',$('ctrl'),'ctrl');el('span',a).textContent=t;
 for(let type of ['range','number']){
 let z=el('input',a);z.id=type[0]+field;z.type=type;z.setAttribute('aria-label',t);z.min=l;z.max=h;
 const set=()=>{let n=clamp(Math.round(+z.value),l,h),v={[field]:n};if($('lock').checked&&['w','h'].includes(field))v.w=v.h=n;edit(v)};
 if(type==='range'){
 z.oninput=()=>{if(!z.dataset.busy){stop();record();z.dataset.busy=1}set()};z.onchange=()=>{delete z.dataset.busy;changed()}
 }else z.onchange=()=>{stop();record();if(z.value)set();changed()}
 }
}
$('reset').onclick=()=>{stop();record();clearPiece();changed()};
$('resetFrame').onclick=()=>{stop();record();delete edits[current()];changed()};
function copy(toAll){
 if(!model||size()<2)return;
 stop();record();let next=(f+1)%size(),u=edits[current()]?.[id],v=id?{...u,show:visible(id,edits[current()]||{},frameList[f])}:{...u};
 for(let n=0;n<size();n++)if(toAll||n===next){(edits[current(n)]??={})[id]={...v}}
 if(!toAll)go(next);changed();toast(toAll?'ใช้ค่าชิ้นนี้ทั้งท่าแล้ว':'คัดลอกไปเฟรม '+(next+1)+' แล้ว')
}
$('all').onclick=()=>copy(true);$('copy').onclick=()=>copy(false);
function parts(){
 const list=$('parts');list.replaceChildren();
 for(const a of [...Object.keys(model.list).map(Number),0]){
 let row=el('div',list,'part');row.dataset.id=a;
 let b=btn(row,'',()=>choose(a));el('b',b).textContent=pad(a);b.append(label(a));el('span',b,'gold');
 if(a)btn(row,'',()=>{stop();record();id=a;edit({show:!visible(a,edits[current()]||{},frameList[f])});changed()}).title='แสดง / ซ่อน '+label(a)
 }
 if(!model.list[id])id=j?1:0;
 $('note').textContent=p==='idle'?(j?'ท่ายืน V27 • ซ้าย–ขวาอิงตามภาพ บางชิ้นแยกจากส่วนที่มองเห็น การเลื่อนมากอาจเห็นรอยต่อ':'ชุดเดิมของตัวละคร เลือกคลาสเพื่อปรับรายชิ้น'):'เฟรมท่าจริง • ตำแหน่งชุดทดลอง ปรับแยกรายเฟรมได้ ปุ่มรูปตากำหนดการแสดงชิ้นนั้นทับโหมดทดลอง'+(i===0&&p==='walk'?' • ใช้เฟรมแทรกจากเกม':'');
 $('motionbar').hidden=!frameList.length||!j;$('copies').hidden=size()<2;
 for(let k of ['prev','next','play','fps'])$(k).disabled=size()<2;
 controls()
}
function drawThumb(c,n){
 let q=ctx(c);q.setTransform(c.width/W,0,0,c.height/H,0,0);q.clearRect(0,0,W,H);paint(q,model,frameList[n],edits[current(n)]);
 c.parentNode.classList.toggle('edited',!!edits[current(n)])
}
function thumbs(){if(!model)return;for(let [n,c]of [...$('frames').querySelectorAll('canvas')].entries())drawThumb(c,n)}
function timeline(){
 $('frames').replaceChildren();
 for(let n=0;n<size();n++){let b=btn($('frames'),'',()=>{stop();go(n)});let c=cv(104,122);b.append(c);el('span',b).textContent=pad(n+1);drawThumb(c,n)}
 if(size()===1)el('div',$('frames')).id='hint',$('hint').textContent=p==='idle'?'เลือก “เดิน” หรือท่าโจมตีจากเมนูด้านบน เพื่อดูทีละเฟรมหรือกดเล่น':'ท่านี้มี 1 เฟรม'
}
function go(n){
 if(!model)return;
 f=(n+size())%size();
 for(let [a,b]of [...$('frames').querySelectorAll('button')].entries())b.classList.toggle('on',a===f);
 let b=$('frames').children[f],wrap=$('frames');
 if(b){let r=b.getBoundingClientRect(),s=wrap.getBoundingClientRect();if(r.right>s.right||r.left<s.left)wrap.scrollLeft+=r.left-s.left-10}
 show();controls()
}
function stop(){clearInterval(timer);timer=0;$('play').innerHTML=ic('play')+'เล่น';show()}
function play(){
 if(timer)return stop();if(size()<2||!model)return;
 $('play').innerHTML=ic('stop')+'หยุด';timer=setInterval(()=>go(f+1),1000/+$('fps').value);show()
}
$('play').onclick=play;$('next').onclick=()=>{stop();go(f+1)};$('prev').onclick=()=>{stop();go(f-1)};
for(let rate of [1,2,3,4,6,8,10,12,16,20,24,30])option($('fps'),rate,rate+' fps');
$('fps').value=10;$('fps').onchange=()=>{if(timer){stop();play()}};
$('wear').onchange=()=>{show();thumbs()};
async function openView(ii=i,jj=j,dd=d,pp=p,ff=0){
 stop();drag=null;const token=++viewToken,old=model;
 i=ii;j=jj;d=dd;p=pp;f=0;model=null;frameList=[];$('parts').replaceChildren();$('frames').replaceChildren();
 if(p!=='idle'&&!seq(i,d,p)){p='idle';toast('มุมนี้ไม่มีท่าที่เลือก จึงกลับไปท่ายืน')}
 $('who').textContent=names[i];$('info').textContent='กำลังโหลด…';
 $('pose').replaceChildren();
 for(let [k,t]of Object.entries(poses)){let n=k==='idle'?1:seq(i,d,k)?.length;if(n)option($('pose'),k,t+'  ·  '+n+' เฟรม')}
 $('pose').value=p;
 for(let key of ['SW','NE'])$(key).classList.toggle('on',key===d);
 for(let b of $('people').children)b.classList.toggle('on',+b.dataset.i===i);
 for(let b of $('jobs').children)b.classList.toggle('on',+b.dataset.j===j);
 let raw=seq(i,d,p)||[];
 const [m,fr]=await Promise.all([old?.k===key()?old:layers(i,j,d),Promise.all(raw.map(async data=>({data,walk:pp==='walk',im:await img(data[7])})))]);
 if(token!==viewToken)return;
 model=m;frameList=fr;f=Math.min(ff,size()-1);parts();timeline();go(f);buttons();fit()
}
for(let jj of [1,2,3,4,5,6,0])btn($('jobs'),jj?jobs[jj]:'ชุดเดิม',()=>openView(i,jj,d,p,f)).dataset.j=jj;
for(let ii of order){
 let b=btn($('people'),names[ii],()=>openView(ii,j,d,p,f));b.dataset.i=ii;
 let c=cv(128,104);b.prepend(c);let k=flat(ii,0,'SW'),[x,y,s]=anchors[ii+'-SW'];
 sprite(k).then(im=>{let q=ctx(c);q.translate(64,52);q.scale(.35/s,.35/s);q.translate(-x,-y+s*125);drawPic(q,k,im)})
}
$('pose').onchange=()=>{if($('pose').value==='idle')$('wear').value='top';openView(i,j,d,$('pose').value)};
for(let dir of ['SW','NE'])$(dir).onclick=()=>openView(i,j,dir,p,f);
function hit(x,y){
 const point=new DOMPoint(x,y);
 for(let a of [...stack].reverse()){
 let z=model.list[a];if(!z||!visible(a,edits[current()]||{},frameList[f]))continue;
 let t=point.matrixTransform((maps[a]||maps[0]).inverse());
 if(z.alpha&&maps[a]&&t.x>=z.l&&t.x<z.l+z.w&&t.y>=z.t&&t.y<z.t+z.h&&z.alpha[4*((Math.floor(t.y)-z.t)*z.w+Math.floor(t.x)-z.l)+3]>60)return a;
 if(t.x>=0&&t.x<W&&t.y>=0&&t.y<H&&model.ids[(t.y|0)*W+(t.x|0)]===a)return a
 }
 return ctx($('scene')).getImageData(x,y,1,1).data[3]>40?0:-1
}
$('stage').onpointerdown=e=>{
 if(!model||e.target.closest('button'))return;
 stop();const r=$('scene').getBoundingClientRect(),s=W/r.width;let a=hit((e.clientX-r.left)*s,(e.clientY-r.top)*s);
 let pan=a<0||e.button===2||e.altKey;
 if(!pan){if(id===0&&a>=0&&j&&e.ctrlKey)a=0;choose(a,true)}
 drag={pan,s,x:e.clientX,y:e.clientY,dx,dy,v:values(),m:maps[id]||maps[0],touched:false};$('stage').setPointerCapture(e.pointerId)
};
$('stage').oncontextmenu=e=>e.preventDefault();
$('stage').onpointermove=e=>{
 if(!drag)return;let h=drag,x=e.clientX-h.x,y=e.clientY-h.y;
 if(h.pan){dx=h.dx+x;dy=h.dy+y;fit();return}
 if(!h.touched){if(Math.hypot(x,y)<2)return;record();h.touched=true}
 let m=id?maps[0].inverse():new DOMMatrix(),s=h.s/(frameList[f]&&id?frameList[f].data[6]:1);
 edit({x:clamp(Math.round(h.v.x+(x*m.a+y*m.c)*s),-W,W),y:clamp(Math.round(h.v.y+(x*m.b+y*m.d)*s),-H,H)})
};
$('stage').onlostpointercapture=()=>{if(drag?.touched)changed();drag=null};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('board').hidden){closeBoard();return}
 if(!model||!$('board').hidden||e.target.matches('input,select'))return;
 let k=e.key;if(e.ctrlKey||e.metaKey){if(k==='z'||k==='y'){e.preventDefault();$(k==='y'||e.shiftKey?'redo':'undo').click()}return}
 if(k===' '||k==='['||k===']'){e.preventDefault();$(k===' '?'play':k==='['?'prev':'next').click();return}
 if(k.startsWith('Arrow')){e.preventDefault();stop();if(!e.repeat)record();let a=k==='ArrowLeft'||k==='ArrowRight'?'x':'y',delta=(e.shiftKey?10:1)*(['ArrowUp','ArrowLeft'].includes(k)?-1:1),l=a==='x'?W:H;edit({[a]:clamp(values()[a]+delta,-l,l)});changed()}
});
function download(blob,name){if(!blob)return toast('สร้างไฟล์ไม่ได้');const link=document.createElement('a');link.download=name;link.href=URL.createObjectURL(blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)}
const png=(c,n)=>c.toBlob(b=>download(b,n+'.png'),'image/png'),fileName=()=>[names[i],jobs[j],d,p,pad(f+1)].join('-');
$('save').onclick=()=>download(new Blob([json()],{type:'application/json'}),'Agrenor-Fit07-edits.json');
$('load').onclick=()=>$('json').click();
$('json').onchange=async e=>{
 let file=e.target.files[0];e.target.value='';if(!file)return;
 try{let newSet=check(JSON.parse(await file.text()));stop();record();edits=newSet;changed();toast('โหลดค่าจาก JSON แล้ว')}catch{toast('อ่านไฟล์ไม่ได้ กรุณาเลือก JSON ที่บันทึกจากหน้านี้')}
};
$('png').onclick=()=>{if(!model)return;stop();let c=cv();paint(ctx(c),model,frameList[f],edits[current()]);png(c,fileName())};
$('single').onclick=()=>{
 if(!model)return;stop();if(!id)return $('png').click();
 let z=model.list[id],v=values(),r=v.r*Math.PI/180,w=z.w*v.w/100,h=z.h*v.h/100;
 let c=cv(Math.ceil(Math.abs(w*Math.cos(r))+Math.abs(h*Math.sin(r)))+4,Math.ceil(Math.abs(w*Math.sin(r))+Math.abs(h*Math.cos(r)))+4),q=ctx(c);q.translate(c.width/2,c.height/2);q.rotate(r);q.drawImage(z.c,-w/2,-h/2,w,h);
 png(c,fileName()+'-part-'+pad(id))
};
$('sheet').onclick=()=>{
 if(!model)return;stop();let cols=Math.min(6,size()),c=cv(254*cols,254*Math.ceil(size()/cols)),q=ctx(c);
 for(let a=0;a<size();a++){q.save();q.translate(a%cols*254,Math.floor(a/cols)*254);q.beginPath();q.rect(0,0,254,254);q.clip();q.scale(254/H,254/H);q.translate((H-W)/2,0);paint(q,model,frameList[a],edits[current(a)]);q.restore()}
 png(c,[names[i],jobs[j],d,p,'254px'].join('-'))
};
let boardToken=0;
option($('filterJ'),'','ทุกคลาส');for(let n of [1,2,3,4,5,6,0])option($('filterJ'),n,jobs[n]);
for(let [k,t] of Object.entries(poses))option($('filterP'),k,t);
let boardF=0;
const stepper=el('select',$('board').querySelector('nav'));$('filterP').after(stepper);
async function board(){
 const token=++boardToken,jj=$('filterJ').value,dirs=$('filterD').value?[$('filterD').value]:['SW','NE'],pose=$('filterP').value,classes=jj===''?[1,2,3,4,5,6]:[+jj],wrap=$('cards');wrap.replaceChildren();
 const max=pose==='idle'?1:Math.max(...order.flatMap(ii=>dirs.map(dd=>seq(ii,dd,pose)?.length||0)));
 stepper.replaceChildren();stepper.hidden=max<2;
 for(let n=0;n<max;n++)option(stepper,n,'เฟรม '+pad(n+1));boardF=clamp(boardF,0,Math.max(0,max-1));stepper.value=boardF;
 $('wallPng').disabled=true;
 let total=0,tasks=[];
 for(const ii of order){
 let view=dirs.filter(dd=>pose==='idle'||seq(ii,dd,pose)?.[boardF]);if(!view.length)continue;
 let wall=wrap;
 if(classes.length>1){el('div',wrap,'groupTitle').textContent=names[ii];wall=el('div',wrap,'wall')}
 else{wall=wrap.querySelector('.wall')||el('div',wrap,'wall')}
 for(const job of classes){
 let b=btn(wall,'',null,'card'),row=el('div',b),txt=el('span',b);txt.textContent=(classes.length===1?names[ii]:jobs[job])+'  ·  '+view.join('  /  ');
 b.onclick=()=>{closeBoard();openView(ii,job,view[0],pose,boardF)};
 for(const dd of view){
 let c=cv(240,280);row.append(c);c.title=names[ii]+' · '+jobs[job]+' · '+dd;c.onclick=e=>{e.stopPropagation();closeBoard();openView(ii,job,dd,pose,boardF)};
 let k=flat(ii,job,dd),u=edits[frameKey(k,pose,boardF)];
 tasks.push(async()=>{
 let q=ctx(c);q.scale(c.width/W,c.height/H);q.imageSmoothingQuality='high';
 if(!u&&pose==='idle')drawPic(q,k,await sprite(k));
 else{
 const data=seq(ii,dd,pose)?.[boardF],fr=data?{data,walk:pose==='walk',im:await img(data[7])}:null;
 if(!u&&fr&&($('wear').value==='none'||!job))q.drawImage(fr.im,...data.slice(0,4));
 else paint(q,await layers(ii,job,dd),fr,u)
 }
 total++
 })
 }
 }
 }
 const status=()=>{$('count').textContent=total+' / '+tasks.length+' ภาพ'+(pose==='idle'?'':' · ทดลองชุด • เฉพาะคนที่มีเฟรมนี้')};status();
 for(const task of tasks){if(token!==boardToken)return;await task();if(token!==boardToken)return;status();if(!(total%8))await new Promise(r=>setTimeout(r,5))}
 if(!total)wrap.textContent='ไม่มีเฟรมนี้ในมุมที่เลือก';$('wallPng').disabled=!total
}
for(const k of ['filterD','filterP','filterJ'])$(k).onchange=()=>{boardF=0;board()};
stepper.onchange=()=>{boardF=+stepper.value;board()};
function closeBoard(){
 boardToken++;$('cards').replaceChildren();$('editor').hidden=false;$('board').hidden=true;$('overview').innerHTML=ic('grid')+'ดูรวมทุกคน';$('png').hidden=$('load').hidden=false;fit()
}
$('overview').onclick=()=>{
 if(!$('board').hidden)return closeBoard();stop();$('editor').hidden=true;$('board').hidden=false;$('overview').textContent='กลับไปปรับชุด';$('png').hidden=$('load').hidden=true;
 $('filterP').value=p;$('filterJ').value=p==='idle'?'':j;$('filterD').value='';boardF=f;board()
};
$('back').onclick=closeBoard;
$('wallPng').onclick=()=>{
 let a=[...$('cards').querySelectorAll('canvas')],cols=Math.min(12,a.length>24?12:6,a.length),c=cv(254*cols,330*Math.ceil(a.length/cols)),q=ctx(c);
 q.fillStyle='#f1ebdf';q.fillRect(0,0,c.width,c.height);q.textAlign='center';q.fillStyle='#312820';q.font='bold 17px Georgia';
 for(let [n,v] of a.entries()){let x=n%cols*254,y=Math.floor(n/cols)*330;q.drawImage(v,x+7,y+4);q.fillText(v.title,x+127,y+308)}
 png(c,'Agrenor-'+$('filterP').value+'-'+pad(boardF+1)+'-overview')
};
openView();
