/* v93.03 · Villagers who walk around the village and talk.
   • v93.03: when js/village-life.js is loaded the villagers ARE the people of Fernvale (same roster, same daily schedule as the
     place interiors): they walk to the building their schedule says, go in through its door, come back out when the hour changes,
     leave town while away on a job you gave them, and are absent while they travel in your party. Talk + bubbles come from js/village-mind.js.
   • Each villager lives in one of the NPC houses and walks a daily loop between the places that fit their trade,
     pausing at each stop. They walk on the same roads as the hero and stop to face him while talking.
   • Click a villager → dialogue box (portrait, name, trade, lines; ▶ next / Esc). Lines depend on the time of day,
     the hero's name and the world: the six roads out of the village and what waits at the end of each.
   • Art: assets/village-town/npc/<id>.png (front 3/4 view, facing lower-right) and optional <id>-back.png.
     Until a file exists the villager is drawn in code (clothes colour + hat/apron/hood per trade).
   Everything here is presentation — no game rules or saves change. */
(function(root){'use strict';
const V=()=>root.Village25D;
const ROSTER=[
 {id:'may',name:'ป้าเมย์',role:'คนทำขนมปัง',home:'npc0',stops:['market','square','inn'],look:{sprite:'may',coat:'#c98a4b',apron:'#f1e6cc',hair:'#6b4426',hat:'scarf',hatCol:'#e8d6b0'},
  lines:{morning:['อรุณสวัสดิ์ {name}! ขนมปังเพิ่งออกจากเตา ยังอุ่นอยู่เลย','ก่อนออกเดินทางไกล อย่าลืมพกเสบียงติดตัวนะ ท้องว่างสู้ใครไม่ได้หรอก'],day:['ตลาดวันนี้คึกคักจัง พ่อค้าจากชายฝั่งเอาปลาเค็มมาขายด้วย','ได้ยินว่าเจ้าไปฝึกที่โรงตีเหล็กบ่อย ๆ … ระวังกล้ามขึ้นจนใส่เสื้อไม่ได้นะ'],evening:['ตะวันจะตกแล้ว รีบกลับบ้านเถอะ กลางคืนหมาป่าจากป่าตะวันออกชอบเดินมาใกล้รั้ว']}},
 {id:'tom',name:'ลุงทอม',role:'ช่างไม้',home:'npc1',stops:['forge','inn','square'],look:{sprite:'tom',coat:'#7a5a3a',apron:'#a07a4a',hair:'#8a8a86',hat:'cap',hatCol:'#5a4632'},
  lines:{morning:['ประตูทางตะวันออกโยกเยกอีกแล้ว … ลุงต้องไปซ่อมก่อนพวกหมาป่าจะมาลองดัน'],day:['ไม้ที่ดีที่สุดอยู่ในป่าตะวันออก แต่ลึกเข้าไปมีต้นไม้เฒ่าที่ขยับได้ … ลุงไม่ไปแถวนั้นหรอก','ถ้าจะสู้ ยึดที่สูงไว้ก่อน — ฟันจากข้างบนแรงกว่าฟันขึ้นไปเยอะ ลุงเห็นมากับตา'],evening:['ลุงจะแวะโรงแรมดื่มสักแก้ว เจ้ายังเด็กเกินไปสำหรับเหล้าของที่นั่นนะ']}},
 {id:'lin',name:'คุณยายลิน',role:'คนเฒ่าเล่านิทาน',home:'npc2',speed:.55,stops:['temple','square'],look:{sprite:'lin',coat:'#6f6a8f',apron:null,hair:'#e6e2da',hat:'hood',hatCol:'#57506f'},
  lines:{morning:['ยายตื่นเช้ากว่าไก่ทุกวัน … มาเถอะ นั่งฟังนิทานสักเรื่องไหม'],day:['นานมาแล้ว แผ่นดินนี้เคยเป็นของเผ่าพันธุ์โบราณ พวกเขาสร้างวิหารใหญ่ไว้ทางตะวันตกเฉียงใต้ แล้วก็หายไปหมด','ซากวิหารพวกนั้นยังมีแสงวิญญาณลอยวนอยู่ … บางคนว่ามีบางอย่างรออยู่ข้างใน'],evening:['เด็กสมัยนี้อยากออกไปดูโลกกันหมด … ยายไม่ห้ามหรอก แค่กลับมาเล่าให้ยายฟังด้วยก็พอ']}},
 {id:'brothers',name:'เคน',role:'คนตัดไม้',home:'npc3',stops:['east','forge','market'],look:{coat:'#4f6b3a',apron:'#7a5a3a',hair:'#3a2a1a',hat:'none'},
  lines:{morning:['วันนี้ข้ากับน้องจะไปตัดไม้ริมป่า … ถ้าได้ยินเสียงหอนก็ช่วยวิ่งมาด้วยนะ'],day:['ป่าตะวันออกมีหมาป่าเป็นฝูง ตัวจ่าฝูงตัวใหญ่ผิดปกติ','ได้ขวานใหม่จากโรงตีเหล็กมา คมจนตัดลมได้ ฮ่า ๆ'],evening:['ข้าว่าป่าช่วงนี้แปลก ๆ ต้นไม้บางต้นเหมือนมันหันตามเรา…']}},
 {id:'berg',name:'นายพรานเบิร์ก',role:'นายพราน',home:'npc4',stops:['north','northeast','guild'],look:{coat:'#5b4a32',apron:null,hair:'#2a1f16',hat:'hood',hatCol:'#3f5232'},
  lines:{morning:['ทางเหนือมีเหมืองร้าง ลึกลงไปมีแสงผลึก … สัตว์ไม่ยอมเข้าใกล้ ข้าก็ไม่เข้า'],day:['ช่องเขาหิมะตะวันออกเฉียงเหนือหนาวจนลมบาดผิว ถ้าจะไปเตรียมของอุ่น ๆ ให้พร้อม','อย่ายืนให้ศัตรูล้อมหลัง — โดนตีข้างหลังเจ็บกว่าข้างหน้าเยอะ'],evening:['คืนนี้ข้าจะเฝ้าทางเหนือ ได้ยินเสียงอะไรจากเหมืองจะบอกเจ้า']}},
 {id:'mira',name:'ครูมิรา',role:'ครูประจำหมู่บ้าน',home:'npc5',stops:['guild','square','temple'],look:{sprite:'mira',coat:'#3f5a8a',apron:null,hair:'#a8522e',hat:'none'},
  lines:{morning:['{name} มาเรียนเรื่องธาตุกับครูไหม? ไฟชนะลม ลมชนะดิน ดินตรึงโกลาหล … จำไว้ใช้ตอนสู้'],day:['สมาคมนักผจญภัยยังไม่เปิดรับ แต่ครูได้ยินว่าจะเปิดเร็ว ๆ นี้','ฝนตกทำให้น้ำแรงขึ้น แต่ไฟอ่อนลง สภาพอากาศเปลี่ยนการต่อสู้ได้นะ'],evening:['เด็ก ๆ กลับบ้านกันหมดแล้ว … ครูชอบช่วงเวลานี้ที่สุด']}},
 {id:'joe',name:'โจ',role:'ชาวประมง',home:'npc6',stops:['southeast','market'],look:{coat:'#2f6a8a',apron:null,hair:'#3a2a1a',hat:'cap',hatCol:'#c9b27a'},
  lines:{morning:['คลื่นที่ชายฝั่งตะวันออกเฉียงใต้แรงขึ้นทุกวัน … เรือโจรสลัดก็มาจอดในอ่าวบ่อยขึ้น'],day:['ปลาเค็มล็อตใหม่ไปขายที่ตลาดแล้ว ถ้าจะไปชายฝั่ง ซื้อติดไว้กินระหว่างทางสิ','ที่ปลายแหลมมีโขดหินปะการังที่ … ขยับได้ ข้าเห็นกับตา!'],evening:['ทะเลตอนพระอาทิตย์ตกสวยที่สุด แต่ไม่มีใครอยากอยู่ที่นั่นตอนมืด']}},
 {id:'shep',name:'ปิแอร์',role:'คนเลี้ยงแกะ',home:'npc7',stops:['west','square'],look:{coat:'#8a8a5a',apron:null,hair:'#c9a46a',hat:'straw',hatCol:'#d9be7a'},
  lines:{morning:['แกะของข้าหายไปตัวหนึ่ง วิ่งไปทางบึงหมอกตะวันตก … ข้าไม่กล้าตามไป'],day:['บึงตะวันตกโคลนลึกครึ่งแข้ง เดินช้าจะโดนรุมนะ','คนว่ากลางบึงมีงูหลายหัวอาศัยอยู่ … แกะของข้าคงไม่รอดแล้ว'],evening:['ฟางพอสำหรับหน้าหนาวแล้ว ปีนี้คงไม่ลำบาก']}},
 {id:'ella',name:'เอลลา',role:'ช่างทอผ้า',home:'npc8',stops:['market','shop','home'],look:{coat:'#a0456a',apron:'#e8d6c0',hair:'#2a1a12',hat:'scarf',hatCol:'#7a3a5a'},
  lines:{morning:['เสื้อเจ้าขาดตรงไหล่อีกแล้ว! มานี่ เดี๋ยวพี่ปะให้'],day:['ผ้าลายคลื่นนี้ทอตามธงของชาวชายฝั่ง สวยไหม?','ถ้าหาเส้นใยแปลก ๆ จากการผจญภัยได้ เอามาให้พี่บ้างนะ'],evening:['ตาพี่เริ่มล้าแล้ว พรุ่งนี้ค่อยทอต่อ']}},
 {id:'herb',name:'หมอยาซาฟ',role:'หมอยาสมุนไพร',home:'npc9',stops:['healer','west','temple'],look:{coat:'#4a7a5a',apron:'#c9d6b0',hair:'#6a6a6a',hat:'hood',hatCol:'#3a5a44'},
  lines:{morning:['ไปเก็บสมุนไพรริมบึงมา … ถ้าเจ็บหนัก กลับไปนอนพักที่บ้านก่อน อย่าฝืน'],day:['สถานพยาบาลยังไม่พร้อมเปิด ยาหลายตัวยังขาดอยู่','สมุนไพรจากป่าใช้ทำยาได้ ถ้าเจอก็เก็บกลับมานะ'],evening:['ยามค่ำ สมุนไพรบางชนิดเรืองแสงได้ … อย่าไปเด็ดเล่นล่ะ']}},
 {id:'pim',name:'พิม',role:'เด็กในหมู่บ้าน',home:'npc5',speed:1.35,stops:['square','market','square','inn'],pause:[1.5,3],small:true,look:{coat:'#d97a3a',apron:null,hair:'#5a3a1a',hat:'none'},
  lines:{morning:['พี่ {name}! โตขึ้นหนูจะเป็นนักผจญภัยเหมือนพี่!'],day:['พี่เคยสู้กับหมาป่าไหม? ตัวใหญ่เท่าบ้านหรือเปล่า?','ครูมิราบอกว่าห้ามไปเล่นแถวประตูหมู่บ้าน … แต่หนูแอบไปบ่อย ๆ'],evening:['แม่เรียกกลับบ้านแล้ว! พรุ่งนี้เล่นกันใหม่นะพี่']}},
 {id:'guard',name:'ยามรอน',role:'ยามประตูตะวันออก',home:'east',fixed:true,stops:[],look:{sprite:'guard',coat:'#5a5a6a',apron:null,hair:'#3a3a3a',hat:'helm',hatCol:'#9a9aa8'},
  lines:{morning:['ประตูตะวันออกเปิดแล้ว ถ้าจะออกไป ข้าแค่ขอให้กลับมาครบสามสิบสองนะ'],day:['ทางออกแต่ละทางมีอันตรายต่างกัน — ป่า เหมือง บึง ชายฝั่ง หิมะ ซากวิหาร เลือกให้ดีล่ะ','ถ้าเรี่ยวแรงต่ำ อย่าเพิ่งออกไป พักให้เต็มก่อน'],evening:['เลยหกโมงเย็นแล้ว ข้าไม่แนะนำให้ออกไปตอนนี้']}}];
/* v98.1484 · TODO 48.15 TB6: on a TOWN map (village-town.html?town=<id>) the people are the town's own (js/town-people.js: its named locals + an unnamed crowd) — never Fernvale's villagers / NPC Life */
const TP=root.TownMaps?.on&&root.TownPeople?(()=>{try{return root.TownPeople.roster(root.TownMaps.get(),root.TownMaps.id)}catch(e){console.warn('[town-people]',e);return []}})():null;
const TOWN_REALM=TP&&root.Settlements?.SETTLEMENTS?.[root.TownMaps.id]?.realm||'';
const LIFE=TP?null:root.VillageLife,MIND=()=>TP?null:root.Mind;
if(TP){ROSTER.length=0;ROSTER.push(...TP)}
if(LIFE){ROSTER.length=0;for(const p of Object.values(LIFE.P))ROSTER.push({id:p.id,name:p.name,role:p.role,home:LIFE.homeOf(p)||'inn',stops:[],look:p.look||{},small:!!p.look?.small,speed:p.age>75?.6:p.age<13?1.3:1,life:p});
 /* v98.1600 · Fernvale's unnamed townspeople (js/town-folk.js): they fill the streets, the people of the story keep their own schedules */
 if(root.TownFolk)ROSTER.push(...root.TownFolk.roster())}
const EXIT_IDX={north:0,northeast:1,east:2,southeast:3,southwest:4,west:5};
const ROUTE_KEY='project-a-npc-routes-v1';
function routeLocations(){try{return(V()?.getLocations?.()||[]).map(o=>o.id)}catch(e){return[]}}
function applyRouteOverrides(data){if(!data||typeof data!=='object')return;const allowed=new Set([...routeLocations(),...Object.keys(EXIT_IDX)]);for(const n of ROSTER){const r=data[n.id];if(!r)continue;if(typeof r.home==='string'&&(allowed.has(r.home)||n.fixed&&r.home in EXIT_IDX))n.home=r.home;if(Array.isArray(r.stops))n.stops=r.stops.filter(x=>typeof x==='string'&&allowed.has(x)).slice(0,16)}}
try{applyRouteOverrides(JSON.parse(root.localStorage.getItem(ROUTE_KEY)||'null'))}catch(e){}
function getRoutes(){return ROSTER.map(n=>({id:n.id,name:n.name,role:n.role,home:n.home,stops:[...(n.stops||[])]}))}
function setRoutes(rows){const allowed=new Set([...routeLocations(),...Object.keys(EXIT_IDX)]),out={};for(const r of rows||[]){const n=ROSTER.find(x=>x.id===r.id);if(!n)continue;if(typeof r.home==='string'&&(allowed.has(r.home)||n.fixed&&r.home in EXIT_IDX))n.home=r.home;if(Array.isArray(r.stops))n.stops=r.stops.filter(x=>typeof x==='string'&&allowed.has(x)).slice(0,16);out[n.id]={home:n.home,stops:[...(n.stops||[])]};const live=npcs?.find(x=>x.id===n.id);if(live){live.home=n.home;live.stops=[...(n.stops||[])];live.path=[];live.stop=-1}}root.localStorage.setItem(ROUTE_KEY,JSON.stringify(out));return getRoutes()}


/* ---------- art: drop-in sprites, otherwise a code-drawn villager ---------- */
// only files listed here are requested (no 404 noise); add an id (and id+'-back') when its sprite lands in assets/village-town/npc/
const NPC_ART=[];
const art={};for(const n of ROSTER){for(const k of ['','-back']){if(!NPC_ART.includes(n.id+k))continue;const im=new Image();im.onload=()=>{art[n.id+k]=im};im.src='assets/village-town/npc/'+n.id+k+'.png'}}
/* v98.1484 · code figures of the town people → drawn ONCE per (person · facing · pose: stand / 2 walk steps) into a small canvas, then copied every frame */
const FIG={W:140,H:170,FX:70,FY:155,S:1.5},figs=new Map();
function figCache(g,n,p,t,walking,face){try{const k=(window.VillageAssetEdit?.charScale?.('npc:'+n.id)||1),step=walking?1+(Math.floor((t*.012+n.phase)/Math.PI)&1):0,key=n.id+'|'+face+'|'+step+'|'+k;let c=figs.get(key);
 if(!c){if(figs.size>600)figs.clear();c=document.createElement('canvas');c.width=FIG.W*FIG.S;c.height=FIG.H*FIG.S;const q=c.getContext('2d');q.scale(FIG.S,FIG.S);root.VillagerDraw(q,n.look||{},FIG.FX,FIG.FY,walking?(step===1?Math.PI/2:Math.PI*1.5)/.012:0,{walking:!!walking,face,phase:0,scale:k,poseAdj:true});figs.set(key,c)}
 const bob=walking?0:Math.sin(t*.002+n.phase)*.6;g.drawImage(c,p.x-FIG.FX,p.y-FIG.FY+bob,FIG.W,FIG.H);return true}catch(e){return false}}
/* v98.1600 · townspeople have their own size factor (TownFolk.LOOKS size) */
const sizeKey=n=>'npc:'+(FOLK_LIKE[n.look?.sprite]||n.as||n.id),FOLK_LIKE=Object.fromEntries((root.TownFolk?.LOOKS||[]).map(f=>[f.id,f.size]));
/* v98.1714 · the name of the villager's picture of this moment (js/villager-draw.js still · js/town3d/actors3d.js keeps one picture per name), null while he shines, fades or shows a plate */
const workplace=n=>LIFE && n.life && n.life.id===n.look?.sprite && talking!==n ? n.goal : null;
function stillOf(n,t,walking,face){if(n.alpha<.985||hover===n||talking===n||art[n.id]||art[n.id+'-back']||root.Interactables?.isActive('npc:'+n.id)||root.VillageAssetEdit?.drawChar)return null;if(walking&&n.gait!=null)t=n.gait*GAIT_MS;
 return root.VillagerDraw?.still?.(n.look,t,{walking,face,workplace:workplace(n),phase:n.phase,gait:walking?n.gait:null,scale:window.VillageAssetEdit?.charScale?.(sizeKey(n))||1,poseAdj:true})||null}
function drawVillager(g,n,p,t,walking,face,still){if(walking&&n.gait!=null)t=n.gait*GAIT_MS;const sc=(n.small?.72:1)*(window.VillageAssetEdit?.charScale?.(sizeKey(n))||1),h=88*sc,bob=walking?Math.abs(Math.sin(t*.012+n.phase))*4*sc:Math.sin(t*.002+n.phase)*.8,back=face==='NE'||face==='NW',flip=face==='SW'||face==='NW';
 if(!root.VillagerDraw||art[n.id]){g.fillStyle='rgba(20,30,20,.38)';g.beginPath();g.ellipse(p.x,p.y,15*sc,6*sc,0,0,Math.PI*2);g.fill()}
 if(root.VillageAssetEdit?.drawChar?.('npc:'+n.id,g,{x:p.x,y:p.y-bob},face,h))return;const im=art[n.id+(back?'-back':'')]||art[n.id];if(im){const w=h*im.naturalWidth/im.naturalHeight*1.15;g.save();g.translate(p.x,p.y-bob);if(flip)g.scale(-1,1);root.TownArt.draw(g,im,null,[-w/2,-h*1.15,w,h*1.15],null);g.restore();return}
 if(TP&&root.VillagerDraw&&!n.look?.sprite&&figCache(g,n,p,t,walking,face))return;   /* v98.1484 · TB6: the town people are drawn from a small picture cache (the code figure every frame cost ~⅓ of the frame rate in town) */
 if(root.VillagerDraw){const k=(window.VillageAssetEdit?.charScale?.(sizeKey(n))||1);root.VillagerDraw(g,n.look||{},p.x,p.y,t,{walking,face,workplace:workplace(n),phase:n.phase,gait:walking?n.gait:null,scale:k,poseAdj:true,still});return}
 const L=n.look,s=sc;g.save();g.translate(p.x,p.y-bob);if(flip)g.scale(-1,1);
 const step=walking?Math.sin(t*.012+n.phase)*5*s:0;g.strokeStyle='#3a2a1e';g.lineWidth=5*s;g.lineCap='round';g.beginPath();g.moveTo(-5*s,-22*s);g.lineTo(-5*s+step,-2*s);g.moveTo(5*s,-22*s);g.lineTo(5*s-step,-2*s);g.stroke();
 // body
 g.fillStyle=L.coat;g.beginPath();g.moveTo(-14*s,-20*s);g.quadraticCurveTo(-16*s,-50*s,-9*s,-58*s);g.lineTo(9*s,-58*s);g.quadraticCurveTo(16*s,-50*s,14*s,-20*s);g.closePath();g.fill();
 g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.moveTo(3*s,-58*s);g.lineTo(9*s,-58*s);g.quadraticCurveTo(16*s,-50*s,14*s,-20*s);g.lineTo(5*s,-20*s);g.closePath();g.fill();
 if(L.apron&&!back){g.fillStyle=L.apron;g.fillRect(-8*s,-46*s,16*s,25*s)}
 g.strokeStyle=L.coat;g.lineWidth=5*s;const sw=walking?Math.sin(t*.012+n.phase+Math.PI)*4*s:0;g.beginPath();g.moveTo(-13*s,-52*s);g.lineTo(-15*s+sw,-34*s);g.moveTo(13*s,-52*s);g.lineTo(15*s-sw,-34*s);g.stroke();
 g.fillStyle='#e8c09a';g.beginPath();g.arc(-15*s+sw,-33*s,3*s,0,Math.PI*2);g.arc(15*s-sw,-33*s,3*s,0,Math.PI*2);g.fill();
 // head
 g.fillStyle='#ecc6a0';g.beginPath();g.arc(0,-68*s,11*s,0,Math.PI*2);g.fill();g.fillStyle=L.hair;g.beginPath();g.arc(0,-70*s,11.5*s,Math.PI*1.02,back?Math.PI*2.98:Math.PI*1.98);g.fill();if(back){g.beginPath();g.arc(0,-68*s,11*s,0,Math.PI*2);g.fill()}
 if(!back){g.fillStyle='#2a1a12';g.fillRect(2*s,-69*s,2*s,2.5*s);g.fillRect(7*s,-69*s,2*s,2.5*s)}
 const hc=L.hatCol;g.fillStyle=hc||L.hair;if(L.hat==='cap'){g.beginPath();g.arc(0,-74*s,11*s,Math.PI,0);g.fill();g.fillRect(-2*s,-75*s,15*s,3*s)}
 else if(L.hat==='hood'){g.beginPath();g.arc(0,-70*s,13.5*s,Math.PI*.9,Math.PI*2.1);g.lineTo(13*s,-58*s);g.lineTo(-13*s,-58*s);g.closePath();g.fill();g.fillStyle='#ecc6a0';if(!back){g.beginPath();g.arc(2*s,-67*s,8*s,0,Math.PI*2);g.fill();g.fillStyle='#2a1a12';g.fillRect(2*s,-69*s,2*s,2.5*s);g.fillRect(7*s,-69*s,2*s,2.5*s)}}
 else if(L.hat==='scarf'){g.beginPath();g.arc(0,-71*s,12*s,Math.PI*1.05,Math.PI*1.95);g.lineTo(9*s,-66*s);g.lineTo(-9*s,-66*s);g.closePath();g.fill()}
 else if(L.hat==='straw'){g.beginPath();g.ellipse(0,-76*s,19*s,5*s,0,0,Math.PI*2);g.fill();g.beginPath();g.arc(0,-77*s,9*s,Math.PI,0);g.fill()}
 else if(L.hat==='helm'){g.beginPath();g.arc(0,-71*s,12.5*s,Math.PI,0);g.fill();g.fillRect(-12.5*s,-72*s,25*s,4*s)}
 g.restore()}

/* ---------- movement ---------- */
let npcs=null,last=0,talking=null,hover=null;
function target(stop){const v=V();if(stop in EXIT_IDX){const e=v.getExits()[EXIT_IDX[stop]];return e?{u:e.u,v:e.v}:null}const L=v.getLocations(),o=L.find(o=>o.id===stop)||(LIFE?.placeKind?L.find(o=>LIFE.placeKind(o.id,o.name||'')===stop):null);return o?v.door(o):null}   /* v97.40 · a schedule may name a kind of place (e.g. 'guild') built in the editor under its own id */
function init(){const v=V();if(!v)return false;npcs=ROSTER.map((n,i)=>{let start;if(n.fixed){const e=v.getExits()[EXIT_IDX[n.home]];start={u:e.u-1.5,v:e.v+1.5};const s=snap(start);if(s)start=s}else start=target(n.home)||target('square');if(n.folk)return folkStart(n,i,clockHour());return {...n,inside:null,enter:null,alpha:1,u:start.u,v:start.v,path:[],wait:1+i*.6,stop:-1,face:'SE',phase:i*1.7,speed:(n.speed||1)*1.9}});return true}
function snap(p){const v=V();for(let r=0;r<=6;r+=.5)for(let a=0;a<8;a++){const q={u:p.u+Math.cos(a/8*Math.PI*2)*r,v:p.v+Math.sin(a/8*Math.PI*2)*r};if(!v.blocked(q.u,q.v))return q}return null}
function update(dt){if(!npcs&&!init())return;const v=V(),h=v.getHero(),fs0=performance.now();   /* v98.620 · fs0: villagers that want to plan a walk stop asking once this frame has used 10 ms — the rest try again a moment later (no pile-up of searches in one frame) */
 for(const n of npcs){n.alpha+=((n.inside?0:1)-n.alpha)*Math.min(1,dt*5);
  if(n.drill){drillStep(n,dt);continue}
  if(n.folk){folkStep(n,dt,clockHour(),fs0);continue}   /* v98.1600 · Tal'Chor's towns: the same busy streets as Fernvale */
  if(n.inside&&n!==talking){n.path=[];n.wait-=dt;if(n.wait<=0){n.inside=null;n.wait=.6}continue}
  if(n===talking){const du=h.u-n.u,dv=h.v-n.v;n.face=root.WalkSpeed?WalkSpeed.dir.face(n,du,dv):faceOf(du,dv);continue}
  if(n.path.length){const b=n.path[0],du=b.u-n.u,dv=b.v-n.v,len=Math.hypot(du,dv),st=dt*(root.WalkSpeed?WalkSpeed.npcCells(n):n.speed)*(root.Village25D?.speedAt?.(n.u,n.v)||1);n.face=root.WalkSpeed?WalkSpeed.dir.face(n,du,dv):faceOf(du,dv);if(len<=st){n.u=b.u;n.v=b.v;n.path.shift();if(!n.path.length&&n.enter){n.inside=n.enter;n.enter=null;n.wait=7+Math.random()*12}else if(!n.path.length)n.wait=n.pause?n.pause[0]+Math.random()*(n.pause[1]-n.pause[0]):3+Math.random()*5}else{n.u+=du/len*st;n.v+=dv/len*st}continue}
  if(n.fixed||!n.stops.length)continue;n.wait-=dt;if(n.wait>0)continue;if(performance.now()-fs0>10){n.wait=.04;continue}
  const night=TP&&(h=>h>=21||h<6)(clockHour()),seq=night?[n.home]:[...n.stops,n.home];n.stop=(n.stop+1)%seq.length;   /* v98.1484 · town people go home at night */const tgt=target(seq[n.stop]);if(!tgt){n.wait=4;continue}
  // stand near, not exactly on, the door so villagers do not pile up
  const sd=seq[n.stop]!=='square'&&(n.stand||[]).includes(seq[n.stop]),ang=Math.random()*Math.PI*2,rr=1.8+Math.random()*.9;   /* v98.1484 · a town person waiting at a station stands BESIDE its door (not on it: the hero walking in bumped into them and got a talk instead of the place) */
  const off=sd?(()=>{for(let k=0;k<8;k++){const a=ang+k*Math.PI/4,q={u:tgt.u+Math.cos(a)*rr,v:tgt.v+Math.sin(a)*rr};if(!v.blocked(q.u,q.v))return q}return{u:tgt.u+rr,v:tgt.v}})():{u:tgt.u+(Math.random()-.5)*2.4,v:tgt.v+(Math.random()-.5)*2.4},goal=v.blocked(off.u,off.v)&&!sd?tgt:off,room=seq[n.stop]!=='square'&&!(seq[n.stop] in EXIT_IDX)&&!(n.stand||[]).includes(seq[n.stop]);
  n.enter=room?seq[n.stop]:null;n.path=v.findPath({u:n.u,v:n.v},room?tgt:goal);if(!n.path.length){n.enter=null;n.wait=5}}}

/* ---------- life mode: follow the shared daily schedule ---------- */
let lifeSave=null,lifeSaveAt=0,sayAt=0,sceneAt=performance.now()+12000,scenePlaying=false;
const clockHour=()=>root.VillageClock?.read().hour??(((root.gameState?.minutes??600)/60)%24);
function desire(n,hour){const p=n.life,S=lifeSave;
 if(S&&LIFE.inParty(S,p.id))return S.bench.some(b=>b.key===p.id)?'inn':null;   // travelling with the hero → not in town
 if(MIND()?.away?.(p.id))return 'gone';                                        // out on a job you gave them
 if(LIFE.present&&!LIFE.present(p,root.VillageClock?.read().day??1,hour))return 'gone';   // v94: travellers and visitors are elsewhere today
 for(const [a,b,at] of p.sched||[])if(hour>=a&&hour<b)return at==='home'?(LIFE.homeOf(p)||'inn'):at;
 return LIFE.homeOf(p)||'inn'}
function nearSquare(){const v=V(),c=target('square');if(!c)return null;let any=null;for(let i=0;i<16;i++){const q={u:c.u+(Math.random()-.5)*8,v:c.v+(Math.random()-.5)*8};if(v.blocked(q.u,q.v))continue;any=any||q;if(!root.CrowdSep||CrowdSep.free(q.u,q.v,.5))return q}return any||c}   /* v98.1187 · prefers a spot nobody is standing on */
function lifeGo(n,want){const v=V();n.spot=null;routine()?.leave(n);n.goal=want;n.enter=null;n.leaveTown=false;
 if(want===null){n.hidden=true;n.inside=null;n.path=[];return}
 if(n.hidden&&want!=='gone'){const h=(n.life?.visit?target(n.life.gate||'east'):null)||target(n.home)||target('square');if(h){n.u=h.u;n.v=h.v}}   // v94: visitors walk in through their gate
 n.hidden=false;
 if(n.inside){const d=target(n.inside);if(d){n.u=d.u;n.v=d.v}n.inside=null}
 const room=want!=='square'&&want!=='gone',tgt=want==='gone'?target(n.life?.gate||'east'):want==='square'?(n.spot=routine()?.square(n)||null)||nearSquare():target(want);
 if(!tgt){n.inside=room?want:null;n.hidden=!room;return}
 n.path=v.findPath({u:n.u,v:n.v},tgt);
 if(!n.path.length){if(room)n.inside=want;else if(want==='gone')n.hidden=true;else{n.u=tgt.u;n.v=tgt.v}return}
 n.enter=room?want:null;n.leaveTown=want==='gone'}
/* v98.1711 · the unnamed townspeople live by the hour (js/town-routine.js): every walk ends at a door or at a thing he has to do there, he faces it and stays a while. Before, they walked to random patches of ground round the hero. */
let ROUTINE=null,hourWas=null;
function routine(){if(ROUTINE||!root.TownRoutine)return ROUTINE;const v=V(),S=root.TownSpots,heart=S?.heart||target('square')||{u:0,v:0};
 return ROUTINE=TownRoutine.create({spots:S?.spots?.length?S.spots:TownRoutine.fromPlaces(v.getLocations(),v.door,heart,v.blocked,(id,name)=>root.VillageLife?.placeKind?.(id,name||'')||id),heart,cell:root.V3DShim?.CELL||.57,hero:()=>v.getHero(),blocked:(u,q)=>!!v.blocked(u,q),rain:()=>{try{return root.Weather?.on?root.Weather.town(root.TownMaps?.on?root.TownMaps.id:'fernvale').rain:0}catch(e){return 0}}})}
/* put him where he is at this hour (the town opens, or the clock jumps): in a house, or at his work with part of it done */
function folkPut(n,hour){const R=routine(),g=R.next(n,hour);n.path=[];n.enter=null;n.spot=null;n.inside=null;n.wait=1;if(!g)return n;n.u=g.u;n.v=g.v;n.wait=g.stay*Math.random();if(g.room){n.inside=g.room;n.out={u:g.u,v:g.v}}else{n.spot=g;R.arrive(n);if(Math.random()<.45)n.wait=Math.random()*3}return n}
function folkStart(n,i,hour){return folkPut({...n,hidden:false,alpha:0,stop:-1,face:'SE',phase:i*1.7,speed:(n.speed||1)*1.9,u:0,v:0},hour)}
/* two-way traffic: everybody keeps a little to the right of the way, so people who meet pass each other instead of walking in one file */
function keepRight(n,P){if(P.length<2)return P;const v=V(),m=root.V3DShim?.CELL||.57,off=(.25+(n.phase*.37%1)*.35)/m,clear=(a,b)=>{const l=Math.hypot(b.u-a.u,b.v-a.v),k=Math.max(1,Math.ceil(l*m/.5));for(let i=1;i<=k;i++)if(v.blocked(a.u+(b.u-a.u)*i/k,a.v+(b.v-a.v)*i/k))return false;return true};
 let a={u:n.u,v:n.v};const out=[];for(let i=0;i<P.length-1;i++){const b=P[i],c=P[i+1],du=c.u-a.u,dv=c.v-a.v,l=Math.hypot(du,dv)||1,q={u:b.u-dv/l*off,v:b.v+du/l*off},use=clear(a,q)&&clear(q,c)?q:b;out.push(use);a=use}out.push(P[P.length-1]);return out}
const standFace=(n,s)=>{if(!s||s.fu==null)return;const du=s.fu-n.u,dv=s.fv-n.v;if(Math.hypot(du,dv)>.05)n.face=root.WalkSpeed?WalkSpeed.dir.face(n,du,dv):faceOf(du,dv)};
function folkStep(n,dt,hour,fs0){const R=routine();if(!R||n.stay&&!n.path.length)return;
 if(n.path.length){walkStep(n,dt,R.fast(n));if(!n.path.length){n.late=false;n.wait=n.spot?.stay??2;if(n.enter){n.inside=n.enter;n.out={u:n.u,v:n.v};n.enter=null}else R.arrive(n)}return}
 if(!n.inside)standFace(n,n.spot);
 n.wait-=dt;if(!n.late&&R.due(n,hour)){n.late=true;n.wait=Math.min(n.wait,Math.random()*14)}   /* the hour of the next thing: people leave one by one, not all in the same second */
 if(n.wait>0)return;if(performance.now()-fs0>10){n.wait=.04;return}   /* one frame never plans many walks */
 const g=R.next(n,hour);n.late=false;if(!g){n.wait=3;return}if(n.inside){if(g.room===n.inside){n.wait=g.stay;return}if(n.out){n.u=n.out.u;n.v=n.out.v}n.inside=null}
 n.spot=g;const p=V().findPath({u:n.u,v:n.v},g);if(!p.length){R.leave(n);n.spot=null;n.wait=2+Math.random()*3;return}   /* no way there: something else a moment later (a failed search is the dear one) */
 n.enter=g.room||null;n.path=keepRight(n,p)}
/* v98.1644 · legs follow the ground: a walker's step cycle (two steps) covers STRIDE metres, however fast he goes. n.gait = cycles walked so far; drawVillager turns it into the time the walk pictures ask for. */
const STRIDE=1.25,GAIT_MS=Math.PI*2/.012;
function gaits(dt){const m=root.V3DShim?.CELL||.57;for(const n of npcs||[]){const d=n._gu==null?0:Math.hypot(n.u-n._gu,n.v-n._gv)*m;n._gu=n.u;n._gv=n.v;if(n.path.length&&d<dt*8+.05)n.gait=(n.gait||0)+d/((n.look&&root.VillagerDraw?.stride?.(n.look)||STRIDE)*(n.small?.7:1))}}
/* v98.1711 · he is there: people coming and going at one door pushed each other off the exact spot and stood there in a heap for hours. A step short of the door is enough to go in; no nearer to the next point for 4 s → he goes past it */
function reached(n,len,st,dt){if(len<=st)return true;const m=root.V3DShim?.CELL||.57,last=n.path.length===1;if(len*m<(last?n.enter||n.leaveTown?1.2:.12:.4))return true;if(n._b!==n.path[0]||len<n._bl-.05/m){n._b=n.path[0];n._bl=len;n._bt=0}else if((n._bt+=dt)>4&&(!last||len*m<2.5))return true;return false}
function walkStep(n,dt,fast=1){const b=n.path[0],du=b.u-n.u,dv=b.v-n.v,len=Math.hypot(du,dv),st=dt*(root.WalkSpeed?WalkSpeed.npcCells({id:n.id,speed:1.9})*n.speed/1.9:n.speed)*fast*(root.Village25D?.speedAt?.(n.u,n.v)||1);n.face=root.WalkSpeed?WalkSpeed.dir.face(n,du,dv):faceOf(du,dv);if(reached(n,len,st,dt)){if(len<=st){n.u=b.u;n.v=b.v}n.path.shift()}else{n.u+=du/len*st;n.v+=dv/len*st}}
function lifeInit(){const v=V();if(!v)return false;const hour=clockHour();lifeSave=LIFE.save();
 npcs=ROSTER.map((n,i)=>{if(n.folk)return folkStart(n,i,hour);
  const want=desire(n,hour),sq=want==='square'?routine()?.square(n)||null:null,d=want&&want!=='gone'?(want==='square'?sq||nearSquare():target(want)):null,s=d||target(n.home)||target('square')||{u:0,v:0};
  if(sq)routine().arrive(n);return {...n,spot:sq,goal:want,inside:want&&want!=='square'&&want!=='gone'&&d?want:null,hidden:!want||want==='gone'||!d,enter:null,alpha:0,u:s.u,v:s.v,path:[],wait:sq?sq.stay*Math.random():2+Math.random()*6,stop:-1,face:'SE',phase:i*1.7,speed:(n.speed||1)*1.9}});return true}
function lifeUpdate(dt){if(!npcs&&!lifeInit())return;const v=V(),h=v.getHero(),hour=clockHour(),now=performance.now(),fs0=now;
 if(now>lifeSaveAt){lifeSaveAt=now+2000;lifeSave=LIFE.save();const done=MIND()?.tick?.(lifeSave);if(done?.length){LIFE.writeSave(lifeSave)}}
 for(const n of npcs){n.alpha+=((n.inside||n.hidden?0:1)-n.alpha)*Math.min(1,dt*5);
  if(n.drill){drillStep(n,dt);continue}
  if(n.folk){folkStep(n,dt,hour,fs0);continue}
  if(n===talking){const du=h.u-n.u,dv=h.v-n.v;n.face=root.WalkSpeed?WalkSpeed.dir.face(n,du,dv):faceOf(du,dv);continue}
  const want=desire(n,hour);if(want!==n.goal){lifeGo(n,want);continue}
  if(n.path.length){const b=n.path[0],du=b.u-n.u,dv=b.v-n.v,len=Math.hypot(du,dv),st=dt*(root.WalkSpeed?WalkSpeed.npcCells(n):n.speed)*(root.Village25D?.speedAt?.(n.u,n.v)||1);n.face=root.WalkSpeed?WalkSpeed.dir.face(n,du,dv):faceOf(du,dv);
   if(reached(n,len,st,dt)){if(len<=st){n.u=b.u;n.v=b.v}n.path.shift();if(!n.path.length){if(n.enter){n.inside=n.enter;n.enter=null}else if(n.leaveTown)n.hidden=true;n.wait=n.spot?.stay??3+Math.random()*6;if(n.spot)routine().arrive(n)}}else{n.u+=du/len*st;n.v+=dv/len*st}continue}
  if(n.goal==='square'&&!n.inside&&!n.hidden){standFace(n,n.spot);n.wait-=dt;if(n.wait<=0&&performance.now()-now>10)n.wait=.04;if(n.wait<=0){const q=(n.spot=routine()?.square(n)||null)||nearSquare();if(q)n.path=v.findPath({u:n.u,v:n.v},q);n.wait=4+Math.random()*8}}}
 /* v94.03 · two villagers standing close together near the hero now and then talk to each other out loud (same scenes as indoors) */
 if(now>sceneAt&&MIND()&&!scenePlaying){sceneAt=now+20000+Math.random()*15000;const per=root.VillageClock?.period(hour)||'day',idle=npcs.filter(n=>!n.folk&&!n.inside&&!n.hidden&&!n.path?.length&&n!==talking&&Math.hypot(n.u-h.u,n.v-h.v)<16);
  let pair=null;for(const a of idle){const b=idle.find(x=>x!==a&&Math.hypot(x.u-a.u,x.v-a.v)<3);if(b){pair=[a,b];break}}
  if(pair){const sc=MIND().scene(pair.map(n=>n.id),{place:'square',period:per});if(sc?.lines?.length){scenePlaying=true;let delay=0;for(const [who,txt] of sc.lines){const n=npcs.find(x=>x.id===who);if(!n)continue;setTimeout(()=>{const o=pair.find(x=>x!==n);if(o)n.face=faceOf(o.u-n.u,o.v-n.v);n.say={txt:String(txt).replace(/\{name\}/g,heroName()),until:performance.now()+3600}},delay);delay+=3400}setTimeout(()=>{scenePlaying=false},delay+400)}}}
 /* now and then someone near the hero says something aloud */
 if(now>sayAt&&MIND()){sayAt=now+4500+Math.random()*4000;const per=root.VillageClock?.period(hour)||'day';const near=npcs.filter(n=>!n.crowd&&!n.inside&&!n.hidden&&n!==talking&&Math.hypot(n.u-h.u,n.v-h.v)<14);const n=near[Math.floor(Math.random()*near.length)];if(n){const txt=MIND().bubble(n.id,{period:per,place:'outside'});if(txt)n.say={txt:txt.replace(/\{name\}/g,heroName()),until:now+3800}}}}
function heroName(){return root.WorldState?.heroName()||'นักผจญภัย'}   // v94: s.village.heroName in the game save
/* v98.397 · lines said aloud: a bigger bubble with the speaker's name and a mood emoji, text size fixed on screen (js/npc-emote.js) */
const zoomK=g=>{const m=g.getTransform(),d=root.devicePixelRatio||1;return d/Math.max(.2,Math.hypot(m.a,m.b))};
/* v98.1600 · bubbles and emoji float clear above the head (user, 24 Dec 2026: they covered the face) */
const HEAD=n=>n.small?74:100,LIFT=22;
function sayBubble(g,n,p,placed){const top=p.y-HEAD(n)-LIFT,E=root.NpcEmote;if(E){E.bubble(g,p.x,top,n.say.txt,{emoji:n.say.emo??(n.say.emo=E.pick(n.say.txt)),name:n.crowd?'':n.name,k:zoomK(g),edgeR:210,free:1,placed});return}   /* v98.1093 · keep the right edge free (quest direction label) */
 g.save();g.font='13px VillageThai,system-ui';const maxW=200,lines=[];let cur='';for(const ch of[...n.say.txt]){if(g.measureText(cur+ch).width>maxW){lines.push(cur);cur=ch}else cur+=ch}if(cur)lines.push(cur);
 const w=Math.max(...lines.map(l=>g.measureText(l).width))+16,hh=lines.length*17+10,x=p.x-w/2,y=top-hh-8;g.fillStyle='rgba(255,250,235,.95)';g.strokeStyle='rgba(80,60,30,.6)';g.lineWidth=1.5;g.beginPath();g.roundRect(x,y,w,hh,10);g.fill();g.stroke();g.beginPath();g.moveTo(p.x-6,y+hh);g.lineTo(p.x,y+hh+8);g.lineTo(p.x+6,y+hh);g.fill();g.fillStyle='#3a2a14';g.textAlign='left';lines.forEach((l,i)=>g.fillText(l,x+8,y+18+i*17));g.restore()}
/* v98.1600 · small talk of the unnamed townspeople (js/town-folk.js), only near the hero and at most three at once, so a named person's words are not lost */
let folkSayAt=0;
function folkSay(now){const F=root.TownFolk;if(!F||now<folkSayAt)return;folkSayAt=now+2200+Math.random()*2600;const h=V().getHero(),near=npcs.filter(n=>n.crowd&&!n.quiet&&!n.inside&&!n.hidden&&n.alpha>.5&&Math.hypot(n.u-h.u,n.v-h.v)<12);
 if(near.filter(n=>n.say&&now<n.say.until).length>=3)return;const idle=near.filter(n=>!(n.say&&now<n.say.until+9000)),n=idle[Math.floor(Math.random()*idle.length)];if(!n)return;
 const R=ROUTINE,m=R?.mates(n)||[],o=m.length&&npcs.find(x=>x.id===m[Math.floor(Math.random()*m.length)]&&x.crowd);if(o){const c=TownRoutine.CHAT[Math.floor(Math.random()*TownRoutine.CHAT.length)];n.say={txt:c[0],until:now+2600};n.emote=null;setTimeout(()=>{if(R.mates(o).includes(n.id)&&!o.inside){o.say={txt:c[1],until:performance.now()+2800};o.emote=null}},2400);folkSayAt+=2400;return}   /* v98.1711 · two who met: one asks, the other answers */
 const said=near.map(x=>x.say?.txt),per=root.VillageClock?.period(clockHour())||'day',txt=Math.random()<.7&&R?.line(n,Math.random(),per)||F.line(root.VillageClock?.period(clockHour())||'day',Math.random(),TOWN_REALM);if(!said.includes(txt)){n.say={txt,until:now+3200};n.emote=null}}
/* a villager who is not speaking now and then shows a small emoji (hums, thinks, waves at the hero) */
let emoteAt=0;
function emoteTick(now){if(now<emoteAt||!npcs||!root.NpcEmote)return;folkSay(now);emoteAt=now+(npcs.some(n=>n.folk||n.crowd)?1100+Math.random()*1300:2600+Math.random()*2600);const h=V().getHero(),per=root.VillageClock?.period(clockHour())||'day';const near=npcs.filter(n=>!n.quiet&&!n.inside&&!n.hidden&&n!==talking&&n.alpha>.5&&!(n.say&&now<n.say.until)&&!(n.emote&&now<n.emote.until)&&Math.hypot(n.u-h.u,n.v-h.v)<13);const n=near[Math.floor(Math.random()*near.length)];if(!n)return;
 n.emote={e:n.crowd&&!n.path.length&&Math.random()<.6&&ROUTINE?.emo(n)||NpcEmote.idle({walking:n.path.length>0,period:per,near:Math.hypot(n.u-h.u,n.v-h.v)<2.6}),t0:now,until:now+2300}}
function emotePop(g,n,p){const now=performance.now();NpcEmote.pop(g,p.x,p.y-HEAD(n)-LIFT,n.emote.e,{k:zoomK(g),age:now-n.emote.t0})}
function faceOf(du,dv){const x=(du-dv)*28,y=(du+dv)*14;return y>=0?(x>=0?'SE':'SW'):(x>=0?'NE':'NW')}
/* v98.1187 · every character has a body (js/crowd-sep.js): villagers and goats are pushed apart when they overlap, the hero / the follower / whoever is talking never move for it */
function crowd(dt){const C=root.CrowdSep,vv=V();if(!C||!npcs||!vv)return;
 const mv=[],pins=[],h=vv.getHero?.();
 /* v98.1189 · the hero has a body too: villagers step aside more than the hero is pushed (w .35) · the party (hero · follower · Mip) never pushes itself · not while editing / in a fight */
 if(h){const busy=(vv.isEditing?.()||root.TownBattle?.active?.());const hb={id:'hero',u:h.u,v:h.v,kind:'hero',group:'party',w:.35,set:(u,v)=>{try{vv.nudgeHero?.(u,v)}catch(e){}}};if(busy||!vv.nudgeHero){hb.pin=true;pins.push(hb)}else mv.push(hb)}
 try{const f=root.HeroFollower?.pos?.();if(f)pins.push({id:'follower',u:f.u,v:f.v,kind:'follower',group:'party',pin:true});const m=root.MipFollower?.visible?.()&&root.MipFollower?.pos?.();if(m)pins.push({id:'mip',u:m.u,v:m.v,kind:'mip',group:'party',pin:true})}catch(e){}
 for(const n of npcs){if(n.inside||n.hidden||n.alpha<.3)continue;const b={id:n.id,u:n.u,v:n.v,kind:n.small?'small':'adult',r:Math.min(C.R[n.small?'small':'adult'],(n.small?.36:.5)/(root.V3DShim?.CELL||.57)),/* v98.1711 · never wider than a person: a cell of the other towns is 2.6 m and kept people over 2 m apart */set:(u,v)=>{n.u=u;n.v=v}};if(n===talking||n.drill){b.pin=true;pins.push(b)}else mv.push(b)}
 try{for(const g of root.TownQuest?.bodies?.()||[])mv.push(g)}catch(e){}
 C.run(dt,{movers:mv,pins,blocked:(u,v)=>{try{return !!vv.blocked(u,v)}catch(e){return false}}})}
function objects(t){const dt=Math.min(.1,(t-last)/1000||0);last=t;if(root.VillageAssetEdit?.frozen?.()){if(!npcs)(LIFE?lifeInit:init)()}else{{const h=clockHour(),d=hourWas==null?0:(h-hourWas+24)%24;hourWas=h;if(npcs&&d>1.5&&d<23)for(const n of npcs)if(n.folk&&!n.stay&&!n.drill&&n!==talking){folkPut(n,h);n.alpha=0}}(LIFE?lifeUpdate:update)(dt);crowd(dt);gaits(dt)}chase(performance.now());emoteTick(performance.now());if(!npcs)return[];const v=V();
 return npcs.filter(n=>n.alpha>.02).map(n=>{const p=v.project(n.u,n.v);return {x:p.x,y:p.y,z:root.VillageAssetEdit?.heroLayer?.(n.u,n.v)||0,npc:n,key:'npc:'+n.id,moving:n.path.length>0&&n!==talking,look:[root.V3DShim?.api()?.viewFace?.(n.face,n)||n.face,n.path.length>0&&n!==talking,n.alpha.toFixed(2),!!root.Interactables?.isActive('npc:'+n.id),hover===n,talking===n,!!(n.say&&performance.now()<n.say.until)].join()/* v98.1665 · key, look: js/town3d/actors3d.js paints him again only when he can look different */,still:()=>stillOf(n,t,n.path.length>0&&n!==talking,root.V3DShim?.api()?.viewFace?.(n.face,n)||n.face),draw:(g,still)=>{g.save();g.globalAlpha=still?1:Math.max(0,Math.min(1,n.alpha));if(root.Interactables?.isActive('npc:'+n.id)&&'filter' in g)g.filter=OUTLINE_FX;drawVillager(g,n,p,t,n.path.length>0&&n!==talking,root.V3DShim?.api()?.viewFace?.(n.face,n) || n.face,still);if('filter' in g)g.filter='none';/* v98.606 · the outline glow filter used to wash the name plate out too */if((hover===n||talking===n)&&!(n.say&&performance.now()<n.say.until))tag(g,n,p);/* v98.1093 · a speaking villager's bubble already carries the name: no second plate under it */g.restore()}}})}
/* v98.1600 · the people of the story near the hero carry their name, so they are found in a crowd (the unnamed never do); the quest's gold ◆ stays the sign of who to talk to */
const NAME_NEAR=11;
function nameOver(g,n,p){const k=zoomK(g),y=p.y-(n.small?52:70)-4*k;/* just over the hair (HEAD leaves room for a bubble) */g.save();g.textAlign='center';g.lineJoin='round';g.font=`700 ${13*k}px VillageThai,AgThai,system-ui,"Noto Sans Thai",sans-serif`;g.strokeStyle='rgba(40,22,8,.9)';g.lineWidth=3.6*k;g.strokeText(n.name,p.x,y);g.fillStyle='#ffe9b0';g.fillText(n.name,p.x,y);g.restore()}
function drawTop(g,t){if(!npcs)return;const v=V(),h=v.getHero(),placed=[];let marked=null;try{marked=new Set((root.TownQuest?.targets?.()||[]).map(m=>m.npc?.id).filter(Boolean))}catch(e){}try{root.CrowdSep?.debugDraw?.(g,v.project)}catch(e){}for(const n of npcs){if(n.inside||n.hidden||n.alpha<=.5)continue;const p=v.project(n.u,n.v);if(!n.crowd&&n!==talking&&hover!==n&&!(n.say&&t<n.say.until)&&!marked?.has(n.id)&&Math.hypot(n.u-h.u,n.v-h.v)<NAME_NEAR)nameOver(g,n,p);if(n.say&&t<n.say.until)sayBubble(g,n,p,placed);else if(n.emote&&t<n.emote.until&&n!==talking&&hover!==n&&root.NpcEmote)emotePop(g,n,p)}}
/* v98.20 · white outline on the villager the mouse is over / the big button would talk to */const OUTLINE_FX='drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff)';
function tag(g,n,p){const role=String(n.role||'').replace(/\{name\}/g,heroName()),top=p.y-(n.small?72:100);/* v98.606 · the shared name plate (js/name-plate.js) */if(root.NamePlate)root.NamePlate.draw(g,n.name,p.x,top,{sub:role,size:17,dir:'up'})}

/* ---------- picking + dialogue ---------- */
function at(e){if(!npcs)return null;const w=root.world?.(e);if(!w)return null;const v=V();let best=null,bd=1e9;for(const n of npcs){if(n.inside||n.hidden||n.alpha<.5)continue;const p=v.project(n.u,n.v),h=n.small?70:96;if(w.x>p.x-22&&w.x<p.x+22&&w.y>p.y-h&&w.y<p.y+6){const d=Math.abs(w.y-p.y);if(d<bd&&!root.V3DShim?.api?.()?.covered?.(root.V3DShim.toX(n.u),root.V3DShim.toZ(n.v))/* v98.1721 · nobody is clicked through a house */){bd=d;best=n}}}return best}
/* v98.397 · the talk window (no conversation screen): bigger portrait and text, a mood emoji on the portrait, and the actions laid out by use —
   left: what you can ask (one button per topic, keys 1-3) · right: the one big "next" button (Space / Enter) · ✕ in the corner (Esc) */
const box=document.createElement('section');box.id='npcTalk';box.hidden=true;box.innerHTML='<button type="button" class="nt-x" data-close title="ปิด (Esc)">✕</button><div class="nt-face"><canvas width="180" height="210"></canvas><i class="nt-emo"></i></div><div class="nt-body"><div class="nt-head"><b></b><small></small></div><p></p><footer><div class="nt-ask" data-ask><span>ถามเรื่อง</span><button type="button" data-topic="news"><i>📰</i>ข่าว</button><button type="button" data-topic="people"><i>👥</i>ผู้คน</button><button type="button" data-topic="road"><i>🧭</i>เส้นทาง</button><button type="button" data-join hidden><i>★</i>ชวนไปด้วยกัน</button></div><button type="button" class="nt-next" data-next>▶ ถัดไป</button></footer></div>';document.body.appendChild(box);
const css=document.createElement('style');css.textContent=`#npcTalk{position:fixed;z-index:20;left:50%;bottom:22px;transform:translateX(-50%);width:min(940px,calc(100vw - 28px));display:flex;gap:20px;align-items:stretch;padding:18px 22px;border-radius:18px;background:linear-gradient(#1d2a44f7,#121b2ef7);border:2px solid #d9b46b;box-shadow:0 16px 46px #000c;color:#f5e6c4;animation:npcIn .2s ease-out;font-family:VillageThai,system-ui,sans-serif}#npcTalk[hidden]{display:none}
#npcTalk .nt-face{position:relative;flex:none;align-self:flex-start}#npcTalk canvas{display:block;width:144px;height:168px;border-radius:14px;background:radial-gradient(#3a5a44,#1c2c22);border:2px solid #a88a58}
#npcTalk .nt-emo{position:absolute;right:-12px;top:-12px;width:46px;height:46px;border-radius:50%;background:#fffaeb;border:2px solid #6b4a22;display:grid;place-items:center;font-size:27px;font-style:normal;line-height:1;box-shadow:0 3px 8px #0008;font-family:"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif}#npcTalk .nt-emo:empty{display:none}
#npcTalk .nt-body{flex:1;min-width:0;display:flex;flex-direction:column}#npcTalk .nt-head{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;padding-right:44px}#npcTalk b{font-size:25px;color:#ffe8a6}#npcTalk small{color:#c9bb98;font-size:15px}
#npcTalk p{margin:10px 0 14px;font-size:22px;line-height:1.7;min-height:4.9em;color:#fff6de}
#npcTalk footer{display:flex;gap:12px;align-items:center;justify-content:space-between;margin-top:auto;flex-wrap:wrap}
#npcTalk .nt-ask{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#npcTalk .nt-ask[hidden],#npcTalk .nt-ask button[hidden]{display:none}#npcTalk .nt-ask span{font-size:14px;color:#c9bb98;margin-right:2px}
#npcTalk button{font:inherit;cursor:pointer;color:#f5e6c4}
#npcTalk .nt-ask button{display:flex;align-items:center;gap:7px;min-height:48px;padding:6px 14px;border-radius:12px;border:1.5px solid #a88a58;background:#0d1424;font-size:17px}#npcTalk .nt-ask button:hover{background:#22304e;border-color:#ffe8a6}#npcTalk .nt-ask button i{font-style:normal;font-size:21px}
#npcTalk kbd{font:600 11px system-ui;color:#c9bb98;border:1px solid #a88a5880;border-radius:5px;padding:1px 5px;margin-left:2px}
#npcTalk .nt-next{margin-left:auto;min-width:170px;min-height:54px;padding:8px 24px;border-radius:14px;border:2px solid #7a4b06;background:linear-gradient(#f6d074,#c9901f);color:#2a1a05;font-size:20px;font-weight:800;box-shadow:0 3px 0 #7a4b06}#npcTalk .nt-next:active{transform:translateY(2px);box-shadow:0 1px 0 #7a4b06}
#npcTalk .nt-x{position:absolute;right:6px;top:4px;width:36px;height:36px;border:0;background:none;font-size:0;line-height:1;padding:0;filter:drop-shadow(0 1px 0 #fff8)}#npcTalk .nt-x::before,#npcTalk .nt-x::after{content:'';position:absolute;left:7px;top:16px;width:22px;height:4px;border-radius:3px;background:linear-gradient(#a8452b,#7a2a18);box-shadow:0 1px 0 #f3dca0}#npcTalk .nt-x::before{transform:rotate(45deg)}#npcTalk .nt-x::after{transform:rotate(-45deg)}#npcTalk .nt-x:hover{filter:brightness(1.25) drop-shadow(0 0 4px #d9a23c)}
@media (max-width:760px){#npcTalk{gap:12px;padding:12px 14px}#npcTalk canvas{width:84px;height:98px}#npcTalk .nt-emo{width:34px;height:34px;font-size:20px;right:-8px;top:-8px}#npcTalk b{font-size:20px}#npcTalk p{font-size:18px;min-height:4.2em}#npcTalk kbd{display:none}#npcTalk .nt-next{min-width:120px;font-size:18px}#npcTalk .nt-ask button{min-height:44px;padding:4px 10px;font-size:15px}}
@keyframes npcIn{from{opacity:0;transform:translate(-50%,10px)}}`;document.head.appendChild(css);
/* v98.1037 · ordinary village talks use the authored NPC faces too. Keep the sprite while loading. */
function drawTalkPortrait(text) { const n = talking; if (n) root.StoryActors?.drawTalkPortrait(box.querySelector('canvas'), n.id, text, () => talking === n && !box.hidden); }
const mood=t=>{const e=box.querySelector('.nt-emo');if(e)e.textContent=t&&root.NpcEmote?NpcEmote.pick(t):'';drawTalkPortrait(t)};
let lines=[],li=0,typing=null;
/* v95.14 · talking needs you next to the villager: a click on someone far away walks the hero up to them, then the talk opens (quest talks included) */
const REACH=1.55;let approach=null;
const gap=n=>{const h=V().getHero();return Math.hypot(h.u-n.u,h.v-n.v)};
function goTalk(n){if(n.mute)return;if(box.hidden===false&&talking===n)return;if(gap(n)<=REACH){approach=null;talk(n);return}
 approach={n,next:0};try{destination=null}catch(e){}walkTo(n);const st=document.getElementById('status');if(st)st.textContent='กำลังเดินไปคุยกับ '+n.name}
function walkTo(n){const v=V();let p=[];try{p=v.findPath(v.getHero(),{u:n.u,v:n.v})}catch(e){}if(!p.length){const q=snap({u:n.u,v:n.v});if(q)try{p=v.findPath(v.getHero(),q)}catch(e){}}
 if(p.length){try{path=p}catch(e){}n.path=[];n.wait=Math.max(n.wait||0,1)}else{approach=null;const st=document.getElementById('status');if(st)st.textContent='เดินไปหา '+n.name+' ไม่ได้ในตอนนี้'}}
function chase(now){if(!approach)return;const n=approach.n;if(n.inside||n.hidden||n.alpha<.3){approach=null;return}if(gap(n)<=REACH){approach=null;try{path=[]}catch(e){}talk(n);return}
 /* v98.355 · walking up to someone re-planned a full path search every 0.45 s (stutter until you arrived): now only when they moved ≥1.4 cells since the last plan, or the path ran out, at most every 0.9 s */
 const moved=!approach.at||Math.hypot(n.u-approach.at.u,n.v-approach.at.v)>=1.4;
 if(now>approach.next&&moved){approach.next=now+900;approach.at={u:n.u,v:n.v};walkTo(n)}else{try{if(!path.length&&now>approach.next){approach.next=now+900;walkTo(n)}}catch(e){}}}
function period(){const m=root.gameState?.minutes??600;return m<12*60?'morning':m<17*60?'day':'evening'}
function localTalk(n){if(!n.local)return false;try{const GS=typeof gameState!=='undefined'?gameState:null,SG=typeof sendGame==='function'?sendGame:null,a=(GS?.actions||[]).find(x=>/^talk:/.test(x.id)&&String(x.name||'').startsWith('💬 '+n.local.name+' '));if(a&&SG&&parent!==window){SG('action',{id:a.id});n.path=[];n.wait=4;return true}}catch(e){}return false}   /* v98.1484 · TB6: memory + knowledge gate live in the world map (Mind.talkLocal) */
function talk(n){if(n.mute)return;if(localTalk(n))return;let quest=false;try{if(parent!==window)quest=!!parent.Story?.talked?.(n.id)}catch(e){};/* v98.664 · this person is the next step of the story quest: its scene plays straight away — no ordinary talk box to close afterwards */if(quest){n.path=[];n.say=null;n.wait=1.5;return}talking=n;n.path=[];n.say=null;const name=heroName();
 if(LIFE&&MIND()){const S=LIFE.save(),per=root.VillageClock?.period(clockHour())||period(),r=MIND().talk(n.id,{period:per,place:'outside',save:S});LIFE.writeSave(S);lines=[r.text||'…'];lineKind=r.kind;extra=r.kind==='small'||r.kind==='meet'?1:2}
 else{const L=n.lines,p=period();lines=[...(L[p]||[]),...(p!=='day'?L.day.slice(0,1):[])].map(s=>s.replace(/\{name\}/g,name));extra=0}li=0;
 box.querySelector('b').textContent=n.name+(MIND()?.npc?' · '+TIER.filter(t=>(MIND().npc(n.id).aff||0)>=t[0]).at(-1)[1]:'');box.querySelector('[data-ask]').hidden=!MIND()?.ask;box.querySelector('[data-join]').hidden=!canJoin(n.id);box.querySelector('small').textContent=String(n.role).replace(/\{name\}/g,name);box.hidden=false;const c=box.querySelector('canvas'),q=c.getContext('2d');q.clearRect(0,0,180,210);q.save();q.scale(3,3);drawVillager(q,{...n,small:false,look:{...n.look,small:false}},{x:30,y:66},0,false,'SE');q.restore();mood(lines[0]);show()}
let extra=0,lineKind='';
/* v98.1579 · a friend can be asked along out in the village too (it was only possible inside a building, so the prologue step "หาคนช่วย" had no way to be done while Kier was at the plaza) */
function canJoin(id){try{return !!LIFE&&LIFE.RECRUIT?.[id]?.kind==='friend'&&!LIFE.inParty(LIFE.save(),id)}catch(e){return false}}
function joinNow(){const n=talking;if(!n||!canJoin(n.id))return;const S=LIFE.save();if(!LIFE.join(S,n.id))return;LIFE.writeSave(S);MIND()?.emit?.('recruit:join',{who:n.id,witness:[n.id]});MIND()?.save?.();
 box.querySelector('[data-join]').hidden=true;const t=LIFE.RECRUIT[n.id].joinLine||'ไปด้วยกันสิ!';TT?.finish();lines.push(t);mood(t);TT.add([t]);TT.nextPage();btn()}
/* ▶ at the end of a line: they may have more to say (up to two more lines from the mind) */
function more(){if(!LIFE||!MIND()||extra<=0||!talking)return false;extra--;const S=LIFE.save(),r=MIND().talk(talking.id,{period:root.VillageClock?.period(clockHour())||period(),place:'outside',save:S});LIFE.writeSave(S);if(!r.text||lines.includes(r.text))return false;lines.push(r.text);mood(r.text);TT.add([r.text]);TT.nextPage();btn();return true}
/* v98.179 · all of the villager's lines are one passage typed by DialogueFX (rapid + voice, pages split at sentence ends; a full page waits for ▶ / Space) */
let TT=null;
function btn(){box.querySelector('[data-next]').textContent=(TT&&TT.hasMore())||extra>0?'▶ ถัดไป':'✓ จบ'}
function show(){TT?.stop();TT=root.DialogueFX.create(box.querySelector('p'),{maxLines:4,voice:talking?.id||null,onPageStart:mood,onPageDone:btn});TT.load(lines);TT.start();btn()}
function next(){if(TT&&TT.finish())return;if(TT&&TT.hasMore()){TT.nextPage();btn();return}if(!more())close()}
function close(){box.hidden=true;clearInterval(typing);typing=null;TT?.stop();TT=null;if(talking)talking.wait=1.5;talking=null}
box.querySelector('[data-next]').onclick=next;box.querySelector('[data-join]').onclick=joinNow;
/* v97.36 · "ถามเรื่อง" on the village map too: each press asks the next topic (news → people → the road) through Mind.ask; the name shows the relationship tier */
function askTopic(tp){if(!talking||!MIND()?.ask)return;const t=MIND().ask(talking.id,tp);MIND().save?.();if(!t)return;const tx=t.replace(/\{name\}/g,heroName());TT?.finish();lines.push(tx);mood(tx);TT.add([tx]);TT.nextPage();btn()}
box.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>askTopic(b.dataset.topic));
const TIER=[[-99,'ไม่ไว้ใจ'],[-1,'คนแปลกหน้า'],[1,'คนรู้จัก ♡'],[3,'คุ้นเคย ♥'],[6,'เพื่อน ♥♥'],[9,'เพื่อนรัก 💛']];box.querySelector('[data-close]').onclick=close;
document.addEventListener('keydown',e=>{if(box.hidden)return;if(e.key==='Escape'){e.stopImmediatePropagation();close()}else if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopImmediatePropagation();next()}else if('123'.includes(e.key)&&e.key&&!box.querySelector('[data-ask]').hidden){e.preventDefault();e.stopImmediatePropagation();askTopic(['news','people','road'][+e.key-1])}},true);
// clicks on a villager are taken before the town's own walk/enter handling
let downOn=null,downAt=[0,0];
root.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.id!=='world'||V()?.isEditing?.()||(root.TownBattle?.active?.()||/[?&]battle=1(&|$)/.test(root.location?.search||"")))return;downOn=at(e);downAt=[e.clientX,e.clientY];if(downOn?.mute)downOn=null;if(downOn)e.stopPropagation();else approach=null},true);
root.addEventListener('pointerup',e=>{if(!downOn)return;const n=at(e)===downOn&&Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])<=10?downOn:null;/* v98.1609 · a drag that starts on a villager turns the 3D camera, it does not talk */downOn=null;e.stopPropagation();if(n)goTalk(n)},true);
root.addEventListener('pointermove',e=>{if(e.target.id!=='world'||(root.TownBattle?.active?.()||/[?&]battle=1(&|$)/.test(root.location?.search||"")))return;const n=at(e);if(n!==hover){hover=n;if(n)e.target.style.cursor='pointer'}},true);
/* v98.1651 · the town life tool (town-life.html · js/town-life.js) puts extra people in the street: guest(def,{u,v}) → true once the town has its people · unguest(ids | null = all) ·
   own(on, skip) = whether the town's own people are out, and the ids of those who are not (one of them is the walker or a guest). Guests walk like the unnamed townspeople (folkStep); def.stay = stands still; def.as = whose size factor. Nothing of it is saved. */
let sentAway=[];
function guest(d,at){if(!npcs)return false;npcs.push({role:'',home:'square',stops:[],look:{},folk:true,mute:true,crowd:!!d.crowd,...d,guest:true,inside:null,hidden:false,enter:null,alpha:0,u:at.u,v:at.v,path:[],wait:d.stay?1e9:Math.random()*2,stop:-1,face:d.face||'SE',phase:d.phase??Math.random()*20,speed:(d.speed||1)*1.9});return true}
/* v98.1655 · an extra person of a ready-made event (js/town-presets.js): def.drill(seconds since he came) → { x, z (metres), dx, dz (where he looks), walk, say }. He is where it says in every frame: nobody pushes him, he has no walks or words of his own (def.quiet) */
function drillStep(n,dt){const S=root.V3DShim,p=n.drill(n.t=(n.t||0)+dt);n.u=S.toU(p.x);n.v=S.toV(p.z);if(p.dx||p.dz)n.face=root.WalkSpeed?WalkSpeed.dir.face(n,p.dx,p.dz):faceOf(p.dx,p.dz);n.path=p.walk?[{u:n.u,v:n.v}]:[];if(p.say!==n.said){n.said=p.say;if(p.say){n.say={txt:p.say,until:performance.now()+3600};n.emote=null}}}
function unguest(ids){if(npcs)npcs=npcs.filter(n=>!n.guest||ids&&!ids.includes(n.id))}
function own(on,skip=[]){if(!npcs)return;const all=[...sentAway,...npcs],out=n=>n.guest||on&&!skip.includes(n.id);npcs=all.filter(out);sentAway=all.filter(n=>!out(n));if(talking&&!npcs.includes(talking))close()}
root.TownNPC={guest,unguest,own,cancel:()=>{approach=null},drawTop,hoverAt:e=>{try{return at(e)}catch(x){return null}},objects,talk:id=>{const n=npcs?.find(n=>n.id===id);if(n)goTalk(n)},list:()=>npcs?.map(n=>({guest:!!n.guest,id:n.id,name:n.name,role:n.role,u:n.u,v:n.v,walking:n.path.length>0,inside:n.inside,hidden:!!n.hidden,goal:n.goal,mute:!!n.mute,crowd:!!n.crowd,local:n.local?n.local.name:null,home:n.home,act:ROUTINE?.person(n.id)?.act||null,job:ROUTINE?.person(n.id)?.job||null,at:n.path.length?null:ROUTINE?.person(n.id)?.kind||null})),town:!!TP,roster:ROSTER,getRoutes,setRoutes,routeKey:ROUTE_KEY};
})(globalThis);
