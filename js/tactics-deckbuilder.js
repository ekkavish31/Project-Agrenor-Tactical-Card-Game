// v93 deck builder: every character has its own two decks (movement 10–30 / action 14–60, see TacticsDecks.SIZE).
// • Pick the hero or a hired companion at the top — each is saved separately
//   (hero: s.village.tacticDecks, companions: s.village.unitDecks[key]).
// • New games keep a card collection (s.village.cardPool, js/starter-kit.js): the hero can only use cards owned,
//   and cards not found yet show as locked "???" tiles. Old saves have no pool and keep every card.
// • This replaces the old 6-card life-card table (smelt / forge / sleep … retired in v93).
(function(){
const D=TacticsDecks;
let draft=null,who='hero',msg='';
const info={riposteCut:'แรง 20 · โดนตีประชิดครั้งถัดไป สวนกลับ 12',stormBlade:'รอบตัวทุกตัว · กระเด็น 1 ช่อง · แรง 24 · ครั้งเดียวต่อการต่อสู้',arrowRain:'ระยะ 4 · วงกว้าง · เดินช้าทุกตัว · แรง 16 · ต้องถือธนู',sunfall:'ระยะ 6 · ทะลุ 2 ตัว · แรง 24 · ต้องถือธนู · ครั้งเดียวต่อการต่อสู้',chainCast:'ระยะ 4 · การ์ดธาตุใบถัดไป ×1.2 · แรง 14',spellCollapse:'ระยะ 4 · วงกว้าง · อ่อนแรง 70% ทุกตัว · แรง 24 · ครั้งเดียวต่อการต่อสู้',cleanseLight:'ตัวเอง + เพื่อนในระยะ 2 · ฟื้น 8 · ดับไฟไหม้ · แรง 12',dawnWard:'ทีมในระยะ 4 · ฟื้น 24 · ป้องกัน 10 · แรง 24 · ครั้งเดียวต่อการต่อสู้',shadowFlip:'ระยะ 3 · พุ่งเข้าหา · เป้าหันหลังให้ทีม · แรง 14',moonless:'ระยะ 4 · จากข้างหลัง +20 · หลบครั้งถัดไป · แรง 24 · ครั้งเดียวต่อการต่อสู้',coverShield:'ตัวเอง + เพื่อนที่ติดกัน · ป้องกัน 10 · แรง 10',lastRampart:'ทีมในระยะ 3 · ป้องกัน 18 · ตัวเองสวนกลับ 1 ครั้ง · แรง 24 · ครั้งเดียวต่อการต่อสู้',thunder:'โกลาหล 14 · ระยะ 4 · แรง 14 · ร่ายก่อนออกผล',dash:'เดิน 5 · แรง 4',creep:'เดิน 3 · ไม่ใช้แรง',flame:'อาวุธ +4 ธาตุไฟ · แรง +4',gust:'ลม 7 ระยะ 3 + ผลัก',mend:'ฟื้น HP 16 · แรง 10',quake:'ทุบรอบตัว 10 ธาตุดิน · ต่ำกว่า ×1.5',chaosBolt:'ธาตุ +16 · ระยะ 4 · อ่อนแรง 50%',chaosRend:'ทุบรอบเป้า 14 · ปิดเสียง 40%',chaosWard:'เกราะ 12 ธาตุโกลาหล',aimed:'อาวุธ +8 ธาตุแสง · แรง +8',frost:'เวทน้ำแข็ง 13 · ไกล 4 · แช่แข็งน้ำ (ลูน่า)',wall:'กัน 14 + เพื่อนข้างตัวกัน 8 (บรัม)',whirl:'ฟันรอบตัว อาวุธ −4 (เคียร์)',twin:'ฟัน 2 ครั้ง ครั้งละ 55% (มิล)',step:'เดิน 2 ช่อง',walk:'เดิน 4 ช่อง',run:'เดิน 6 · แรง 8',sprint:'เดิน 8 · แรง 16',attack:'ความเสียหายตามอาวุธ',skill:'อาวุธ +12 · แรง +10',guard:'กัน 8 (มีโล่ 16)',rest:'ฟื้นแรง 30',spell:'พลัง 14 · ระยะ 4 · แรง 12',push:'ผลักถอย 1 ช่อง · ชน +6 · ตกที่สูง 5/ระดับ',pull:'ระยะ 3 · ดึงเข้ามา 1 ช่อง',line:'ทะลวงโดน 2 ช่องเป็นแนว',
 backstab:'อาวุธ +2 · ด้านหลังเป้า ×1.6',dive:'สูงกว่าเป้า +25%/ระดับ · ตีลงต่างระดับได้',rockfall:'ยืนสูงกว่าเป้า · 8 +6/ระดับ · ระยะ 3',perch:'กัน 6 · โบนัสความสูง ×2 ถึงตาถัดไป',climb:'ข้ามต่างระดับ 2 · ขึ้นเนินไม่เสียแต้ม',tide:'อาวุธ +2 · ยืนในน้ำ/โคลน ×1.5',formation:'มีเพื่อนติดตัว ×1.35',counter:'คว่ำไว้ · โดนตีประชิด → สวนกลับ 80%',evade:'คว่ำไว้ · การโจมตีครั้งต่อไปพลาด',firstAid:'คว่ำไว้ · HP ต่ำกว่า 35% → ฟื้น 18',ambush:'คว่ำไว้ · ศัตรูหยุดข้างตัว → ฟาด 12'};
const COLORS={thunder:'#709cca',step:'#7fae8a',walk:'#5f9f93',run:'#4f86a6',sprint:'#4a6aa8',attack:'#c9764a',skill:'#b8473a',guard:'#5f84a2',rest:'#7fa45a',spell:'#7a5ab0',push:'#a0784a',pull:'#4a8a9a',line:'#c0603a',frost:'#4a8ac0',wall:'#6a86a2',whirl:'#8aa04a',twin:'#b0505a',flame:'#d0502a',gust:'#5aa08a',mend:'#5aa060',quake:'#8a7040',aimed:'#c0a040',dash:'#5a80b0',creep:'#6a9a80',backstab:'#6a4a8a',dive:'#5a6a9a',tide:'#3a8ab0',formation:'#b08a4a',counter:'#6a5aa0',evade:'#4a8aa0',firstAid:'#5aa070',ambush:'#8a6a4a',rockfall:'#8a6a3a',perch:'#a08a4a',climb:'#5a8a5a',chaosBolt:'#a83a98',chaosRend:'#8a2a78',chaosWard:'#7a3a8a'};
const clone=o=>JSON.parse(JSON.stringify(o)),sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
const LEGACY_PRESETS={
 'สมดุล (ชุดใหญ่)':D.DEFAULT,
 'เน้นประชิด':{movement:{step:4,walk:10,run:10,sprint:6},combat:{attack:22,skill:12,guard:6,rest:8,spell:0,push:6,pull:2,line:4}},
 'เน้นเวท':{movement:{step:10,walk:12,run:6,sprint:2},combat:{attack:6,skill:2,guard:8,rest:16,spell:16,thunder:6,push:2,pull:4,line:0}},
 'เน้นตั้งรับ':{movement:{step:12,walk:10,run:6,sprint:2},combat:{attack:14,skill:4,guard:20,rest:14,spell:2,push:4,pull:2,line:0}},
 'ควบคุมพื้นที่':{movement:{step:6,walk:12,run:8,sprint:4},combat:{attack:12,skill:4,guard:8,rest:10,spell:6,push:10,pull:8,line:2}}};
const SZ=g=>D.SIZE[g];
const pool=()=>s.village?.cardPool||null;
// how many of a card this character may put in a deck (hero is limited by the collection; companions are not)
function cap(g,id){const P=pool();if(who!=='hero'||!P)return SZ(g).max;return P[g]?.[id]||0}
function chars(){let list=[{key:'hero',name:'ตัวเอก (คุณ)',weapon:'ตามที่สวมใส่'}];for(let c of (s.village.party||[])){let r=window.Companions?.info(c.key);if(r)list.push({key:c.key,name:r.name+' Lv.'+(c.level||1),weapon:TacticsCore.WEAPONS[r.weapon]?.name||r.weapon})}return list}
function fallback(k){return k==='hero'?(pool()?D.STARTER:D.DEFAULT):D.defaultFor(k)}
function stored(k){let v=k==='hero'?s.village.tacticDecks:(s.village.unitDecks||{})[k];try{return D.validate(v||fallback(k))}catch(e){return clone(D.validate(fallback(k)))}}
function cardPic(group,id){let sid=(group==='movement'?'m-':'a-')+id;return window.CardStudio?.renderCard(sid,{mini:true})||`<span class="tdk-dot" style="background:${COLORS[id]}"></span>`}
function ratio(group){let d=draft[group],tot=Math.max(1,sum(d));return `<div class="tdk-ratio" title="สัดส่วนในสำรับ">${Object.entries(d).filter(([,n])=>n>0).map(([id,n])=>`<i style="width:${n/tot*100}%;background:${COLORS[id]}" title="${(group==='movement'?D.MOVE:D.COMBAT)[id].name} ${n}"></i>`).join('')}</div>`}
/* v98.1330 · attack styles: cards the equipped weapon cannot use are marked (they still count, they just stay grey in battle) */
function heroWeapon(){try{return window.Progression?.equipped?.(s)?.kind||'knife'}catch(e){return 'knife'}}
function styleWarn(group,id){if(group!=='combat'||who!=='hero'||!D.styleWhy)return '';return D.styleWhy(heroWeapon(),id)||jobWarn(id)}
/* v98.1675 · Advance / Expert cards of a job line that is not worn now */
function jobWarn(id){try{const P=window.Progression;return P?.jobLines&&D.jobWhy?D.jobWhy(P.jobLines(s),P.jobTier(s),id):''}catch(e){return ''}}
function row(group,id){let n=draft[group][id],c=cap(group,id),full=sum(draft[group])>=SZ(group).max,def=(group==='movement'?D.MOVE:D.COMBAT)[id];
 if(c<=0&&!n)return `<div class="tdk-card tdk-locked" title="ยังไม่ได้รับการ์ดนี้"><div class="tdk-pic"><span class="tdk-lock">?</span></div><b>???</b><small>ยังไม่พบ · ได้จากเควสต์ การเดินทาง หรือร้านค้า</small></div>`;
 const CF=window.CardForge,forge=group==='combat'&&CF&&def&&CF.owned(id)?`<button class="tdk-forge" title="เสริมการ์ด: ดาว ธาตุ ชิป แยกใบซ้ำ" onclick="tdeckForge('${id}')">★ เสริม${CF.spareOf(id)>0?' · ซ้ำ '+CF.spareOf(id):''}</button>`:'';
 return `<div class="tdk-card ${n?'':'zero'}"><div class="tdk-pic">${cardPic(group,id)}</div><b>${def.name}${group==='combat'&&CF?CF.badge(id):''}</b><small>${info[id]||''}</small>${group==='combat'&&CF?.boostedInfo?((u=>u?`<small class="tdk-up" title="ค่าหลังเสริมการ์ด (ดาว · ธาตุ · ชิป)">✦ เสริมแล้ว: ${u}</small>`:'')(CF.boostedInfo(id))):''}${styleWarn(group,id)?`<small class="tdk-warn" title="${styleWarn(group,id)}">⚠ ${styleWarn(group,id)}</small>`:''}<div class="tdk-count"><button onclick="tdeckAdd('${group}','${id}',-1)" ${n<1?'disabled':''}>−</button><b>${n}${pool()&&who==='hero'?`<small class="tdk-own">/${c}</small>`:''}</b><button onclick="tdeckAdd('${group}','${id}',1)" ${full||n>=c?'disabled':''}>+</button></div>${forge}</div>`}
function presets(){let own=s.village.deckPresets||{};if(pool())return {'สำรับเริ่มต้น':D.STARTER,...own};return {...LEGACY_PRESETS,...own}}
function inRange(g){const n=sum(draft[g]);return n>=SZ(g).min&&n<=SZ(g).max}
function overCap(){if(who!=='hero'||!pool())return '';for(const g of ['movement','combat'])for(const [id,n] of Object.entries(draft[g]))if(n>cap(g,id))return (g==='movement'?D.MOVE:D.COMBAT)[id].name;return ''}
function ownedCount(){const P=pool();if(!P)return '';const n=g=>Object.values(P[g]||{}).reduce((a,b)=>a+b,0);return `<p class="tdk-collection">คอลเลกชัน: เคลื่อนที่ ${n('movement')} ใบ · แอ็กชัน ${n('combat')} ใบ · การ์ดใหม่ได้จากเควสต์และการเดินทาง</p>`}
function renderTacticDeck(){if(!draft)draft=stored(who);let mv=sum(draft.movement),cb=sum(draft.combat),over=overCap(),ok=inRange('movement')&&inRange('combat')&&!over,P=presets(),M=SZ('movement'),C=SZ('combat');
 villageDialog('จัดสำรับต่อสู้',`<div class="tdk-top"><label>ตัวละคร <select onchange="tdeckWho(this.value)">${chars().map(c=>`<option value="${c.key}" ${c.key===who?'selected':''}>${c.name} · ${c.weapon}</option>`).join('')}</select></label>
 <label>ชุดสำรับ <select id="tdkPreset">${Object.keys(P).map(n=>`<option>${n}</option>`).join('')}</select></label>${elButton('ใช้ชุดนี้','tdeckPreset()')}${elButton('บันทึกเป็นชุดใหม่','tdeckSavePreset()')}</div>
 <p class="muted small">แต่ละตัวมีสำรับของตัวเอง · เคลื่อนที่ ${M.min}–${M.max} ใบ (จั่ว 4) · แอ็กชัน ${C.min}–${C.max} ใบ (จั่ว 6) · สำรับเล็กได้ใบที่ต้องการบ่อยกว่า</p>${who==='hero'?ownedCount():''}${(()=>{if(who!=='hero'||!D.styleWhy)return '';const bad=Object.entries(draft.combat).filter(([id,n])=>n>0&&D.styleWhy(heroWeapon(),id));return bad.length?`<p class="tdk-warnline">⚠ อาวุธที่สวมอยู่ (${D.WEAPON_TH?.[heroWeapon()]||heroWeapon()}) ใช้การ์ดในสำรับไม่ได้ ${bad.reduce((a,[,n])=>a+n,0)} ใบ: ${bad.map(([id])=>D.COMBAT[id].name).join(' · ')}</p>`:''})()}
 <section class="tdk-sec"><h3>เคลื่อนที่ <span class="${inRange('movement')?'ok':'bad'}">${mv} ใบ</span></h3>${ratio('movement')}<div class="tdk-grid">${Object.keys(D.MOVE).map(id=>row('movement',id)).join('')}</div></section>
 <section class="tdk-sec"><h3>แอ็กชัน <span class="${inRange('combat')?'ok':'bad'}">${cb} ใบ</span></h3>${ratio('combat')}<div class="tdk-grid">${Object.keys(D.COMBAT).filter(id=>!D.allowed||D.allowed(id,who)).map(id=>row('combat',id)).join('')}</div></section>
 <p id="tdeckStatus" class="small">${msg||(over?'มี "'+over+'" เกินจำนวนที่มีในคอลเลกชัน':ok?'พร้อมบันทึก':`เคลื่อนที่ต้องมี ${M.min}–${M.max} ใบ และแอ็กชัน ${C.min}–${C.max} ใบ`)}</p>
 <div class="choice-grid">${elButton('บันทึกสำรับของตัวนี้','tdeckSave()',!ok,'primary')}${elButton('คืนค่าเริ่มต้น','tdeckReset()')}</div>`);msg='';window.CardStudio?.fit($('panelContent'))}
window.tdeckForge=id=>{try{window.CardForge.open(id,()=>{if(draft&&who==='hero'&&pool())for(const g of ['movement','combat'])for(const k of Object.keys(draft[g]))draft[g][k]=Math.min(draft[g][k],cap(g,k));renderTacticDeck()})}catch(e){}};
window.tdeckWho=k=>{who=k;draft=null;renderTacticDeck()};
window.tdeckAdd=(g,id,d)=>{let cur=draft[g][id],room=SZ(g).max-sum(draft[g]);d=d>0?Math.min(d,room,cap(g,id)-cur):Math.max(d,-cur);draft[g][id]=cur+d;renderTacticDeck()};
window.tdeckPreset=()=>{let n=$('tdkPreset').value;try{draft=clone(D.validate(presets()[n]));let o=overCap();msg=o?'ชุดนี้ใช้ "'+o+'" มากกว่าที่มี — ลดจำนวนก่อนบันทึก':'โหลดชุด "'+n+'" แล้ว — กดบันทึกเพื่อใช้กับตัวนี้'}catch(e){msg=e.message}renderTacticDeck()};
window.tdeckSavePreset=()=>{try{D.validate(draft)}catch(e){msg=e.message;return renderTacticDeck()}let n=prompt('ตั้งชื่อชุดสำรับ');if(!n)return;s.village.deckPresets||={};s.village.deckPresets[n.slice(0,30)]=clone(draft);save();msg='บันทึกชุด "'+n+'" แล้ว';renderTacticDeck()};
window.tdeckSave=()=>{try{let o=overCap();if(o)throw Error('มี "'+o+'" เกินจำนวนที่มี');let v=D.validate(draft);if(who==='hero')s.village.tacticDecks=v;else{s.village.unitDecks||={};s.village.unitDecks[who]=v}save();msg='✓ บันทึกสำรับของ '+(chars().find(c=>c.key===who)?.name||who)+' แล้ว ใช้ในการต่อสู้ครั้งถัดไป'}catch(e){msg=e.message}renderTacticDeck()};
window.tdeckReset=()=>{draft=clone(D.validate(fallback(who)));renderTacticDeck()};
window.tdeckClose=()=>{draft=null};
// 'deck' (the home table, the town toolbar) and the retired 'upgrade' panel both open this builder now
const baseOpen=openPanel;openPanel=function(which){if(which==='tdeck'||which==='deck'||which==='upgrade'){if(busy)return;draft=null;renderTacticDeck();return}return baseOpen(which)};
renderDeck=()=>openPanel('tdeck');
window.renderTacticDeck=renderTacticDeck;
})();
