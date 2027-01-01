// Card data and the card renderer of the game (the page that edits cards is card-tab.html + js/card-tab.js).
// • STORE = card-design.js (permanent) + this browser's edits (localStorage 'card-studio-v1') + cards that are new in the game data.
// • The face in the game today = ZONES (boxes on the silver frame) + ITEMS (each piece of card info); window.CardStudio.renderCard(id) / cardHTML(card, design).
// • The new paper face is js/card-face.js: with that script on the page every card uses it (v98.1622); a design with face:'silver' keeps the old one.
// • SYMBOLS replace words with pictures: {atk} in a text inserts one; words listed on a symbol with "auto" are replaced automatically.
(function(){
const KEY='card-studio-v1',FRAME='assets/cards/frame-silver.webp',RATIO=750/1101;
const ELEMENTS={fire:'ไฟ',water:'น้ำ',light:'แสง',dark:'มืด',wind:'ลม',ice:'น้ำแข็ง',earth:'ดิน',nature:'ธรรมชาติ',chaos:'โกลาหล',fusion:'ผสาน'};
const ELEMENT_COLOR={fire:'#e0582a',water:'#2f7fd6',light:'#e8b93a',dark:'#6a3aa8',wind:'#3fae8a',ice:'#9fd2ee',earth:'#9a6a3a',nature:'#5aa83a',chaos:'#b03ab8',fusion:'#d98ad6'};
const elementFile=k=>'assets/cards/elements/'+k+'.webp';
const FAMILIES={move:'เคลื่อนที่',action:'แอ็กชัน',consumable:'ของใช้',event:'เหตุการณ์',unit:'ตัวละคร',enemy:'ศัตรู',equip:'อุปกรณ์',goods:'ไอเทมทั่วไป',material:'วัตถุดิบ'};
const FAMILY_ICON={move:'➜',action:'⚔',consumable:'⚗',event:'✉',unit:'☺',enemy:'☠',equip:'⛨',goods:'◈',material:'▰'};
// card types that share one card structure (template = zones + items)
const GROUPS={play:{name:'การ์ดใช้งาน',families:['move','action','consumable','event']},unit:{name:'การ์ดยูนิต',families:['unit','enemy']},goods:{name:'การ์ดสิ่งของ',families:['equip','goods','material']}};
const GROUP_OF=Object.fromEntries(Object.entries(GROUPS).flatMap(([g,v])=>v.families.map(f=>[f,g])));
// card structures: ตัวละคร / มอนสเตอร์ / บอส แยกโครงกัน (บอส = ศัตรูระดับหัวหน้า)
const TEMPLATES={play:{name:'การ์ดใช้งาน',families:['move','action','consumable','event']},unit:{name:'การ์ดตัวละคร',families:['unit']},enemy:{name:'การ์ดมอนสเตอร์',families:['enemy']},boss:{name:'การ์ดบอส (ศัตรูระดับหัวหน้า)',families:['enemy']},goods:{name:'การ์ดสิ่งของ',families:['equip','goods','material']}};
const templateKey=c=>c?.family==='enemy'?(c.attr?.rank==='หัวหน้า'?'boss':'enemy'):GROUP_OF[c?.family]||'play';
const RANK_NAMES=['ทั่วไป','พิเศษ','รองหัวหน้า','หัวหน้า'];
// per-type fields: [path, label, 'num' | 'text' | [options]]
const FIELDS={
 move:[['type','ชนิด',['ก้าว','เดิน','วิ่ง','พิเศษ']],['attr.move','เดินได้ (ช่อง)','num'],['cost.energy','ϟ แรง','num']],
 action:[['type','ชนิด',['โจมตี','ท่าพิเศษ','เวท','ป้องกัน','ฟื้นฟู','สนับสนุน']],['attr.power','พลัง','num'],['cost.energy','ϟ แรง','num'],['range','↔ ระยะ','num'],['attr.target','เป้าหมาย',['ศัตรู','ตัวเอง','พวกเดียวกัน','พื้นที่']],['attr.shape','รูปแบบ',['เดี่ยว','แนวตรง','วงรอบ','ผลัก','ดึง']]],
 consumable:[['type','ชนิด',['ฟื้นฟู','เสริมพลัง','โจมตี','อื่นๆ']],['attr.use','ใช้ได้ที่',['ทุกที่','ต่อสู้','แผนที่']],['attr.hp','ฟื้น HP','num'],['attr.stamina','ฟื้นแรง','num'],['attr.power','ความเสียหาย','num'],['range','↔ ระยะ','num'],['attr.price','ราคา','num']],
 event:[['type','ชนิด',['สมบัติ','ต่อสู้','เควส','พักผ่อน','พ่อค้า','ลึกลับ']],['attr.area','พื้นที่',['ทุกที่','ป่า','เหมือง']],['cost.minutes','◷ นาที','num']],
 unit:[['type','บทบาท',['แนวหน้า','ยิงไกล','เวท','สนับสนุน']],['attr.weapon','อาวุธ','text'],['attr.hp','HP','num'],['attr.atk','โจมตี','num'],['attr.def','ป้องกัน','num'],['attr.move','เดิน','num'],['attr.speed','ความเร็ว','num'],['range','↔ ระยะ','num'],['attr.traits','ลักษณะ','text'],['attr.price','ค่าจ้าง','num']],
 enemy:[['attr.rank','ระดับ',RANK_NAMES],['type','พฤติกรรม',['ประชิด','ยิงไกล','รักษาระยะ','หัวหน้า']],['attr.area','พื้นที่',['ป่า','เหมือง','ทุกที่']],['attr.traits','ลักษณะ','text'],['attr.hp','HP','num'],['attr.atk','ประชิด','num'],['attr.ranged','ยิงไกล','num'],['range','↔ ระยะยิง','num'],['attr.move','เดิน','num'],['attr.speed','ความเร็ว','num'],['attr.title','ฉายา (บอส)','text'],['attr.drops','ของที่ดรอป','text']],
 equip:[['type','ช่องใส่',['อาวุธ','โล่','เกราะ','เครื่องประดับ']],['attr.atk','โจมตี','num'],['attr.def','ป้องกัน','num'],['range','↔ ระยะ','num'],['cost.energy','ϟ แรงต่อครั้ง','num'],['attr.price','ราคา','num']],
 goods:[['type','ใช้สำหรับ',['ขาย','เควส','สะสม','อื่นๆ']],['attr.price','ราคาขาย','num']],
 material:[['type','ชนิด',['โลหะ','เชื้อเพลิง','ไม้','อาหาร','แร่','อื่นๆ']],['attr.craft','ใช้ทำ','text'],['attr.price','ราคา','num']]};
const FAMILY_BG={move:'#2f5577',action:'#6b2630',consumable:'#2f6a55',event:'#4a3a6a',unit:'#3a5a7a',enemy:'#5a2626',equip:'#4b5258',goods:'#6a5a33',material:'#5d4a33'};
const DEFAULT_RARITIES=[{key:'common',name:'ธรรมดา',color:'#c9ccd2',strength:0},{key:'good',name:'ดี',color:'#c8783a',strength:.55},{key:'rare',name:'หายาก',color:'#3f8fd6',strength:.6},{key:'epic',name:'ยอดเยี่ยม',color:'#9a52d8',strength:.6},{key:'legend',name:'ตำนาน',color:'#e0a92a',strength:.7}];
// zones: % of the card (x,y,w,h); fs = base font in % of card width; dir row|col; justify start|center|end|between; valign start|center|end
const DEFAULT_ZONES={
 art:{label:'หน้าต่างภาพ',x:6,y:15.6,w:87.1,h:42.6},
 orb:{label:'มุมลูกแก้ว',x:-0.5,y:0.9,w:21,h:14.3,fs:4,square:true,dir:'row',justify:'center',valign:'center'},
 title:{label:'แถบหัว · ชื่อ',x:18,y:5.6,w:52,h:7.6,fs:6.2,dir:'row',justify:'center',valign:'center'},
 cost:{label:'แถบหัว · ค่าใช้',x:69,y:6,w:22,h:7,fs:3.6,dir:'row',justify:'end',valign:'center',gap:1.2},
 level:{label:'ป้ายมุมภาพ',x:80,y:51.6,w:11,h:4.8,fs:3.6,dir:'row',justify:'center',valign:'center',bg:'#2b2116d9'},
 middle:{label:'แถบกลาง',x:8,y:60.8,w:84,h:5,fs:3.4,dir:'row',justify:'center',valign:'center',sep:' · '},
 text:{label:'กล่องผล',x:9,y:69.6,w:82,h:19.6,fs:4.4,dir:'col',justify:'center',valign:'start',gap:1},
 footer:{label:'แถบท้าย',x:9,y:91,w:82,h:4,fs:3.2,dir:'row',justify:'between',valign:'center'}};
// every piece of information a card can show
const lvOf=c=>Math.max(1,c.level||1);
const ITEMS={
 elementOrb:{label:'ลูกแก้วธาตุ (ภาพ)'},
 name:{label:'ชื่อการ์ด',get:c=>c.name},
 energy:{label:'แรงที่ใช้',get:c=>c.cost?.energy||'',pre:'ϟ',sym:'energy'},
 minutes:{label:'เวลาที่ใช้',get:c=>c.cost?.minutes||'',pre:'◷',sym:'time'},
 range:{label:'ระยะ',get:c=>c.range||'',pre:'↔',sym:'range'},
 level:{label:'เลเวล (Lv.)',get:c=>'Lv.'+lvOf(c)},
 elementName:{label:'ชื่อธาตุ',get:c=>ELEMENTS[c.element]||''},
 family:{label:'ชนิดการ์ด (เคลื่อนที่ แอ็กชัน …)',get:c=>FAMILIES[c.family]||''},
 type:{label:'ประเภท',get:c=>c.type},
 tags:{label:'แท็ก',get:c=>c.tags,split:true},
 mainValue:{label:'ค่าหลัก',get:c=>c.main?.value},
 mainLabel:{label:'คำอธิบายค่าหลัก',get:c=>c.main?.label,rich:true},
 effects:{label:'ผลของการ์ด (หลายบรรทัด)',lines:true,rich:true},
 condition:{label:'เงื่อนไข',get:c=>c.condition,rich:true},
 title:{label:'ฉายา (บอส)',get:c=>c.attr?.title||''},
 weapon:{label:'อาวุธ',get:c=>c.attr?.weapon||''},
 traitsText:{label:'ลักษณะ (บิน เท้าเบา…)',get:c=>c.attr?.traits||''},
 area:{label:'พื้นที่',get:c=>c.attr?.area?'⌖ '+c.attr.area:''},
 drops:{label:'ของที่ดรอป',get:c=>c.attr?.drops?'ดรอป: '+c.attr.drops:'',sym:'coin'},
 statLine:{label:'แถวค่าสถานะ (HP โจมตี ป้องกัน…)'},
 price:{label:'ราคา',get:c=>c.attr?.price||'',pre:'◉',sym:'coin'},
 rank:{label:'ระดับศัตรู',get:c=>{let r=c.attr?.rank||'';return r?({หัวหน้า:'♛ ',รองหัวหน้า:'♜ ',พิเศษ:'◆ '}[r]||'')+r:''}},
 rarity:{label:'ความหายาก'},
 levelGems:{label:'เม็ดเลเวล ◆◇'}};
// v19: custom items live in the template (it.custom = {label, kind:'text'|'field', text, field, pre})
function itemDef(k,it){if(ITEMS[k])return ITEMS[k];let x=it?.custom;if(!x)return null;
 return {label:x.label||'หัวข้อใหม่',custom:true,pre:x.pre||'',get:c=>x.kind==='field'?String(x.field||'').split('.').reduce((o,q)=>o?.[q],c)??'':(x.text||'')}}
const IT=o=>({zone:'',order:1,show:true,join:false,push:false,align:'',size:0,color:'',bg:'',bold:false,italic:false,mode:'text',sym:'',mini:false,...o});
const DEFAULT_ITEMS={
 elementOrb:IT({zone:'orb',order:1,mini:true}),
 name:IT({zone:'title',order:1,bold:true,color:'#2b1f12',mini:true}),
 energy:IT({zone:'cost',order:1,bold:true,color:'#fff1cf',bg:'#2b2116',mini:true}),
 minutes:IT({zone:'cost',order:2,bold:true,color:'#fff1cf',bg:'#43586b',mini:true}),
 level:IT({zone:'level',order:1,bold:true,color:'#fff4d2'}),
 elementName:IT({zone:'middle',order:1,bold:true,color:'#3a2c1b'}),
 family:IT({zone:'',show:false,mode:'icon',symMap:{'เคลื่อนที่':'move','แอ็กชัน':'atk','ของใช้':'heal','อุปกรณ์':'def','ของมีค่า':'coin'}}),
 type:IT({zone:'middle',order:3,bold:true,color:'#3a2c1b'}),
 tags:IT({zone:'middle',order:4,bold:true,color:'#3a2c1b'}),
 range:IT({zone:'middle',order:5,bold:true,color:'#3a2c1b'}),
 mainValue:IT({zone:'text',order:1,size:5.9,bold:true,color:'#7d2f14',mini:true}),
 mainLabel:IT({zone:'text',order:2,join:true,bold:true,color:'#7d2f14',mini:true}),
 effects:IT({zone:'text',order:3,color:'#33281b'}),
 condition:IT({zone:'text',order:4,size:3.6,italic:true,color:'#7b6a52',push:true}),
 rarity:IT({zone:'footer',order:1,bold:true,color:'#3a2c1b',mini:true}),
 levelGems:IT({zone:'footer',order:2,color:'',mini:true}),
 statLine:IT({zone:'',show:false,mode:'both',bold:true,color:'#3a2c1b'}),price:IT({zone:'',show:false,bold:true,color:'#fff1cf',bg:'#6a4a14'}),rank:IT({zone:'',show:false,bold:true,color:'#fff4d2'})};
function clone2(o){return JSON.parse(JSON.stringify(o))}
// unit cards (character / enemy): level in the header, rank badge on the art, stat chips on top of the text box
const ART_TAG={label:'ป้ายบนภาพ',x:8,y:16.8,w:50,h:4.6,fs:3.2,dir:'row',justify:'start',valign:'center',gap:.8};
const HIDE=IT({zone:'',show:false});
// การ์ดตัวละคร: Lv บนหัว · บทบาทบนภาพ · อาวุธ/ธาตุ/ลักษณะ · แถวค่าสถานะ · ความสามารถ · เม็ดเลเวล
const UNIT_ITEMS={...clone2(DEFAULT_ITEMS),energy:HIDE,minutes:HIDE,range:HIDE,mainValue:HIDE,mainLabel:HIDE,rank:HIDE,price:HIDE,
 level:IT({zone:'cost',order:1,bold:true,color:'#fff1cf',bg:'#2b2116',mini:true}),type:IT({zone:'artTag',order:1,bold:true,color:'#fff1cf',bg:'#2b2116d9',mini:true}),
 weapon:IT({zone:'middle',order:1,bold:true,color:'#3a2c1b'}),elementName:IT({zone:'middle',order:2,bold:true,color:'#3a2c1b'}),traitsText:IT({zone:'middle',order:3,bold:true,color:'#3a2c1b'}),tags:HIDE,
 statLine:IT({zone:'stats',order:1,mode:'both',bold:true,color:'#3a2c1b',mini:true}),effects:IT({zone:'text',order:2,color:'#33281b'}),condition:IT({zone:'text',order:3,size:3.1,italic:true,color:'#7b6a52',push:true})};
// การ์ดมอนสเตอร์: ระดับบนหัว · พื้นที่บนภาพ · พฤติกรรม/ลักษณะ/ธาตุ · ค่าสถานะ · พฤติกรรม · ของที่ดรอป
const ENEMY_ITEMS={...clone2(UNIT_ITEMS),level:HIDE,levelGems:HIDE,weapon:HIDE,
 rank:IT({zone:'cost',order:1,bold:true,color:'#fff1cf',bg:'#5a2626',mini:true}),area:IT({zone:'artTag',order:1,bold:true,color:'#fff1cf',bg:'#2b2116d9'}),type:IT({zone:'middle',order:1,bold:true,color:'#3a2c1b'}),
 condition:HIDE,drops:IT({zone:'text',order:3,size:3.3,italic:true,color:'#6a4a24',push:true,mode:'both'})};
// การ์ดบอส: ฉายาเป็นแถบแดงใต้ชื่อ · ♛ หัวหน้า · ท่าพิเศษหลายบรรทัด · เงื่อนไขชนะ · ของที่ดรอป
const BOSS_ITEMS={...clone2(ENEMY_ITEMS),rank:IT({zone:'cost',order:1,bold:true,color:'#2a1a05',bg:'#e0b040',mini:true}),title:IT({zone:'banner',order:1,bold:true,color:'#ffe9b0',mini:true}),
 name:IT({zone:'title',order:1,bold:true,color:'#4a0e0e',size:6.6,mini:true}),area:HIDE,type:HIDE,
 effects:IT({zone:'text',order:2,color:'#33281b',size:3.3}),condition:IT({zone:'text',order:3,size:3,bold:true,color:'#8a1a1a'}),drops:IT({zone:'text',order:4,size:2.9,italic:true,color:'#6a4a24',push:true,mode:'both'})};
const GOODS_ITEMS={...clone2(DEFAULT_ITEMS),energy:IT({zone:'',show:false}),minutes:IT({zone:'',show:false}),level:IT({zone:'',show:false}),
 price:IT({zone:'cost',order:1,bold:true,color:'#fff1cf',bg:'#6a4a14',mode:'both',mini:true}),
 statLine:IT({zone:'text',order:1,mode:'both',bold:true,color:'#3a2c1b',mini:true}),mainValue:IT({zone:'text',order:2,size:5.2,bold:true,color:'#7d2f14'}),mainLabel:IT({zone:'text',order:3,join:true,bold:true,color:'#7d2f14'}),
 effects:IT({zone:'text',order:4,color:'#33281b'}),condition:IT({zone:'text',order:5,size:3.4,italic:true,color:'#7b6a52',push:true})};
// v13 frames for unit cards: character = red-gold · enemies by rank: normal light green · elite light blue · miniboss shiny silver · boss shiny gold
const RANK_FRAME={'ทั่วไป':'assets/cards/frame-rank-normal.webp','พิเศษ':'assets/cards/frame-rank-elite.webp','รองหัวหน้า':'assets/cards/frame-rank-miniboss.webp','หัวหน้า':'assets/cards/frame-rank-boss.webp'};
function frameFor(c,tk){let f=tk==='unit'?'assets/cards/frame-unit.webp':tk==='boss'?RANK_FRAME['หัวหน้า']:tk==='enemy'?(RANK_FRAME[c.attr?.rank]||RANK_FRAME['ทั่วไป']):'';return f?f+'?v=19':''}
// zones fitted to the gold master frame (name bar · big art window · info box)
// v19 frame (top name banner · big art window · bottom parchment panel) — same shape for unit / enemy / boss, colour by rank
const FRAMED_ZONES=()=>({art:{label:'หน้าต่างภาพ',x:7.1,y:14.6,w:85.8,h:62.7},
 orb:{label:'มุมลูกแก้ว',x:-0.5,y:0.9,w:21,h:14.3,fs:4,square:true,dir:'row',justify:'center',valign:'center'},
 title:{label:'แถบหัว · ชื่อ',x:15,y:5.3,w:52,h:6.4,fs:5.2,dir:'row',justify:'center',valign:'center'},
 cost:{label:'แถบหัว · Lv/ระดับ',x:66,y:6.1,w:24.5,h:4.8,fs:3.3,dir:'row',justify:'end',valign:'center',gap:1},
 artTag:{label:'ป้ายบนภาพ',x:10,y:16.6,w:56,h:4.6,fs:3.1,dir:'row',justify:'start',valign:'center',gap:.8},
 level:{label:'ป้ายมุมภาพ',x:78,y:16.6,w:12,h:4.6,fs:3.4,dir:'row',justify:'center',valign:'center',bg:'#2b2116d9'},
 middle:{label:'แถบลักษณะ (ขอบล่างภาพ)',x:10,y:71.4,w:80,h:4.4,fs:3.1,dir:'row',justify:'center',valign:'center',sep:' · ',bg:'#f4ead8e6'},
 stats:{label:'แถบค่าสถานะ',x:9,y:80.2,w:82,h:4.8,fs:3.5,dir:'row',justify:'center',valign:'center',gap:1.2},
 text:{label:'กล่องผล',x:10,y:85.1,w:80,h:5.6,fs:3.2,dir:'col',justify:'center',valign:'start',gap:.4},
 footer:{label:'แถบท้าย',x:12,y:90.7,w:76,h:2.2,fs:2.4,dir:'row',justify:'between',valign:'center'}});
const DEFAULT_TEMPLATES=()=>({play:{zones:clone2(DEFAULT_ZONES),items:clone2(DEFAULT_ITEMS)},unit:{zones:FRAMED_ZONES(),items:clone2(UNIT_ITEMS),framed:19},enemy:{zones:FRAMED_ZONES(),items:clone2(ENEMY_ITEMS),framed:19},boss:{zones:{...FRAMED_ZONES(),title:{...FRAMED_ZONES().title,fs:5.6},banner:{label:'แถบฉายา',x:8,y:66.6,w:84,h:4.4,fs:3.3,dir:'row',justify:'center',valign:'center',bg:'#7a1a1ae0'}},items:clone2(BOSS_ITEMS),framed:19},goods:{zones:clone2(DEFAULT_ZONES),items:clone2(GOODS_ITEMS)}});
const STAT_KEYS=[['speed','speed','ความเร็ว'],['hp','hp','HP'],['atk','atk','โจมตี'],['power','atk','พลัง'],['ranged','bow','ยิงไกล'],['def','def','ป้องกัน'],['move','move','เดิน'],['stamina','energy','ฟื้นแรง']];
// built-in symbols drawn in code (24×24); an uploaded image or file path overrides the drawing
const BUILTIN={
 atk:'<path d="M4 4l10.5 10.5M20 4L9.5 14.5" stroke="#3a3f45" stroke-width="4" stroke-linecap="round"/><path d="M4 4l10.5 10.5M20 4L9.5 14.5" stroke="#e8edf2" stroke-width="2.2" stroke-linecap="round"/><path d="M6.6 14.8l2.8 2.8M17.4 14.8l-2.8 2.8" stroke="#c9922e" stroke-width="2.6" stroke-linecap="round"/><path d="M7.4 17.6L4.6 20.4M16.6 17.6l2.8 2.8" stroke="#6a3e16" stroke-width="2.6" stroke-linecap="round"/>',
 def:'<path d="M12 2.5l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10v-6z" fill="#4f7fb8" stroke="#1f3550" stroke-width="1.4"/><path d="M12 5.2v13.6M6.8 10h10.4" stroke="#d6e6f6" stroke-width="1.4"/>',
 energy:'<path d="M13.5 2L5 13.5h6L9.5 22 19 9.5h-6z" fill="#f4c430" stroke="#7a5a10" stroke-width="1.2" stroke-linejoin="round"/>',
 time:'<circle cx="12" cy="12" r="9" fill="#5b7894" stroke="#1f3550" stroke-width="1.4"/><path d="M12 7v5.5l3.5 2" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>',
 range:'<path d="M3 12h18M3 12l4-4M3 12l4 4M21 12l-4-4M21 12l-4 4" stroke="#1f4a36" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M3 12h18M3 12l4-4M3 12l4 4M21 12l-4-4M21 12l-4 4" stroke="#53c08e" stroke-width="2" stroke-linecap="round" fill="none"/>',
 heat:'<path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-5 3-6 0 2 1 3 2 3-1-3 0-6 1-9z" fill="#e8642a" stroke="#7a2a10" stroke-width="1.2"/><path d="M12 13c1 2 3 3 3 5a3 3 0 01-6 0c0-1.5 1-2.5 3-5z" fill="#ffd04a"/>',
 speed:'<path d="M3 15h9M5 11h9M7 7h7" stroke="#3a7ab8" stroke-width="2" stroke-linecap="round"/><path d="M13 5l8 7-8 7z" fill="#5fa8e8" stroke="#1f4a70" stroke-width="1.2" stroke-linejoin="round"/>',
 bow:'<path d="M6 3c8 2 13 7 15 15" stroke="#6a4322" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M6 3L21 18" stroke="#ddd" stroke-width="1"/><path d="M4 20L16 8" stroke="#3a2a14" stroke-width="1.8" stroke-linecap="round"/><path d="M16 8l-4 .6 3.4 3.4z" fill="#9aa0a8" stroke="#3a3f45"/>',
 hp:'<path d="M12 20.5S3 15 3 8.8A4.6 4.6 0 0112 7a4.6 4.6 0 019 1.8c0 6.2-9 11.7-9 11.7z" fill="#d8434f" stroke="#6a1820" stroke-width="1.2"/><path d="M7.5 9a2.4 2.4 0 012.6-1.6" stroke="#ffd0d4" stroke-width="1.3" stroke-linecap="round"/>',
 heal:'<path d="M12 20.5S3 15 3 8.8A4.6 4.6 0 0112 7a4.6 4.6 0 019 1.8c0 6.2-9 11.7-9 11.7z" fill="#d8434f" stroke="#6a1820" stroke-width="1.2"/><path d="M12 10v6M9 13h6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>',
 move:'<path d="M8 3h5.5v8.2l5.8 2.8V18H5v-4.3l3-1.6z" fill="#8a5a32" stroke="#3a2412" stroke-width="1.2" stroke-linejoin="round"/><path d="M5 18h14.3v2.6H5z" fill="#3a2412"/>',
 magic:'<path d="M12 2l2.6 6.4L21 9l-5 4.3L17.5 20 12 16.5 6.5 20 8 13.3 3 9l6.4-.6z" fill="#b27ae8" stroke="#4a2470" stroke-width="1.2" stroke-linejoin="round"/>',
 coin:'<circle cx="12" cy="12" r="9" fill="#e6b53a" stroke="#7a5a10" stroke-width="1.4"/><circle cx="12" cy="12" r="5.4" fill="none" stroke="#fff3c0" stroke-width="1.4"/>',
 life:'<path d="M4.5 5.5h9.5v5H4.5z" fill="#9aa3ad" stroke="#3a3f45" stroke-width="1.2"/><path d="M11 10.5l8 9.5" stroke="#3a2412" stroke-width="3.6" stroke-linecap="round"/><path d="M11 10.5l8 9.5" stroke="#a8743f" stroke-width="2" stroke-linecap="round"/>'};
const SYM=(name,tip,words=[],auto=false,inline='icon+text')=>({name,tip,words,auto,inline,src:'',builtin:true});
const DEFAULT_SYMBOLS={
 atk:SYM('พลังโจมตี','ความเสียหายที่ทำต่อเป้าหมาย',['พลังโจมตี','ความเสียหาย'],true),
 def:SYM('ป้องกัน','ลดความเสียหายที่ได้รับ (DEF)',['DEF','ป้องกัน'],true),
 energy:SYM('แรง','Stamina ที่ใช้ในการเล่นการ์ด',['Stamina']),
 time:SYM('เวลา','เวลาในเกมที่ใช้ (นาที)'),
 range:SYM('ระยะ','ระยะที่ใช้ได้ (ช่อง)'),
 heat:SYM('ความร้อน','ความร้อนของโลหะ/เกราะ',['ความร้อน']),
 hp:SYM('HP','พลังชีวิต',['HP']),
 bow:SYM('ยิงไกล','พลังโจมตีระยะไกล'),
 speed:SYM('ความเร็ว','ยิ่งเร็วยิ่งได้คิวเล่นถี่ (ระบบ CT)'),
 heal:SYM('ฟื้นฟู','ฟื้น HP หรือ Stamina',['ฟื้น']),
 move:SYM('เคลื่อนที่','จำนวนช่องที่เดินได้',['ช่อง']),
 magic:SYM('เวทมนตร์','ความเสียหายเวท ไม่สนเกราะ',['เวท']),
 coin:SYM('เหรียญ','เงินในเกม',['เหรียญ']),
 life:SYM('งานคราฟต์/ชีวิต','ใช้ในการใช้ชีวิตในหมู่บ้าน',['งานคราฟต์'])};
// ---------- icon pack (assets/icons/pack) — pick these to stand in for words ----------
const ICON_PACK=[['atk','ดาบไขว้','พลังโจมตี'],['def','โล่','ป้องกัน'],['magic','หมวกเวท','เวทมนตร์'],['speed','รองเท้ามีปีก','ความเร็ว'],['hp','หัวใจ','HP'],['mp','หยดเลือด','MP / พลังเวท'],['power','ดาวแปดแฉก','พลังพิเศษ'],
 ['strength','กล้ามแขน','พละกำลัง'],['book','หนังสือ','ความรู้'],['eye','ดวงตา','การมองเห็น'],['target','เป้าเล็ง','ความแม่นยำ / เป้าหมาย'],['burst','ประกายแตก','คริติคอล'],['time','นาฬิกาทราย','เวลา'],['time-back','นาฬิกาทรายย้อน','รีเซ็ต / ย้อนเวลา'],
 ['heal','กากบาทรักษา','ฟื้นฟู'],['care','มือประคอง','ดูแล / ฟื้นฟูพวกเดียวกัน'],['skull','หัวกะโหลก','ล้ม / ความตาย'],['fire','ไฟ','ธาตุไฟ'],['water','น้ำ','ธาตุน้ำ'],['wind','ลม','ธาตุลม'],['earth','ภูเขา','ธาตุดิน'],
 ['ice','เกล็ดหิมะ','ธาตุน้ำแข็ง'],['nature','ใบไม้','ธาตุธรรมชาติ'],['light','ดวงอาทิตย์','ธาตุแสง'],['dark','จันทร์เสี้ยว','ธาตุมืด'],['chaos','วังวน','ธาตุโกลาหล'],['fusion','ประกายคู่','ธาตุผสาน'],['crown','มงกุฎ','หัวหน้า'],
 ['arrow','ลูกศร','ยิงไกล'],['bow-icon','ธนู','ธนู'],['axe','ขวาน','ขวาน'],['spear','หอก','หอก'],['hammer','ค้อน','ค้อน / งานคราฟต์'],['shuriken','ดาวกระจาย','อาวุธขว้าง'],['mace','กระบอง','กระบอง'],
 ['res-fire','โล่กันไฟ','ต้านไฟ'],['res-water','โล่กันน้ำ','ต้านน้ำ'],['res-ice','โล่กันน้ำแข็ง','ต้านน้ำแข็ง'],['res-thunder','โล่กันสายฟ้า','ต้านสายฟ้า'],['res-nature','โล่กันธรรมชาติ','ต้านธรรมชาติ'],['res-dark','โล่กันมืด','ต้านมืด'],['res-light','โล่กันแสง','ต้านแสง'],
 ['hp-up','HP เพิ่ม','HP เพิ่มขึ้น'],['mp-up','MP เพิ่ม','MP เพิ่มขึ้น'],['atk-up','โจมตีเพิ่ม','พลังโจมตีเพิ่มขึ้น'],['def-up','ป้องกันเพิ่ม','ป้องกันเพิ่มขึ้น'],['speed-up','ความเร็วเพิ่ม','ความเร็วเพิ่มขึ้น'],['power-up','พลังพิเศษเพิ่ม','พลังพิเศษเพิ่มขึ้น'],['refresh','หมุนเวียน','สับเปลี่ยน / จั่วใหม่'],
 ['hp-down','HP ลด','HP ลดลง'],['mp-down','MP ลด','MP ลดลง'],['atk-down','โจมตีลด','พลังโจมตีลดลง'],['def-down','ป้องกันลด','ป้องกันลดลง'],['speed-down','ความเร็วลด','ความเร็วลดลง'],['power-down','พลังพิเศษลด','พลังพิเศษลดลง'],['link','โซ่','เชื่อมโยง']];
const ICON_FILE={'bow-icon':'bow'};
const iconSrc=k=>'assets/icons/pack/'+(ICON_FILE[k]||k)+'.webp';
for(let [k,ic] of Object.entries({atk:'atk',def:'def',hp:'hp',speed:'speed',magic:'magic',heal:'heal',time:'time',bow:'bow-icon',heat:'fire',life:'hammer'}))if(DEFAULT_SYMBOLS[k])DEFAULT_SYMBOLS[k].src=iconSrc(ic);
for(let [k,label,tip] of ICON_PACK)if(!DEFAULT_SYMBOLS[k])DEFAULT_SYMBOLS[k]={...SYM(tip,''),src:iconSrc(k),builtin:false,pack:true};
const clone=o=>JSON.parse(JSON.stringify(o)),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{let n=Number(v);return Number.isFinite(n)?n:0};
const asset=id=>{let e=(window.ASSET_MANIFEST?.assets||[]).find(a=>a.id===id);return e&&e.file&&['final','temp'].includes(e.status)?e.file:''};
function blank(id,family){return {id,family,ref:null,name:'การ์ดใหม่',element:'',rarity:'common',level:1,maxLevel:5,type:'',tags:'',cost:{energy:0,minutes:0},range:0,main:{value:'',label:''},effects:[''],condition:'',notes:'',attr:{},art:{src:'',x:0,y:0,scale:1,rot:0,flipX:false,fit:'cover'},stats:{}}}
// ---------------- seed from the current game data ----------------
// Upgrade only installed sprite artwork; uploaded/custom art keeps its identity and crop.
function upgradeUnitCardArt(c){if(c.id==='u-hero'&&Array.isArray(c.effects))c.effects=c.effects.map(t=>t==='ตัวเอก · หัวหน้าทีม ล้มแล้วแพ้ทั้งศึก'?'ตัวเอก · สลบแล้วช่วยฟื้นได้ภายใน 3 CT':t);if(c.family==='move'&&Array.isArray(c.effects))c.effects=c.effects.map(t=>t==='เลือกได้ 1 ใบต่อเทิร์น'?'ใบที่ 2 แลกสิทธิ์ต่อสู้ทั้งหมดของเทิร์น':t);
 const a=window.UNIT_CARD_ART?.[c.id];
 if(a&&!c.art?.data&&(!c.art?.src||a.legacy.includes(c.art.src))){
  c.art={...c.art,src:a.src,fit:'cover',x:0,y:0,scale:1,rot:0,flipX:false};
 }
 return c;
}
function gameCards(){let out=[],rk=n=>({'ธรรมดา':'common','ดี':'good','หายาก':'rare','ยอดเยี่ยม':'epic','ตำนาน':'legend'})[n]||n||'common';
 const mk=(id,family,o,attr={})=>{let k=blank(id,family);Object.assign(k,o);k.attr={...attr};k.rarity=rk(k.rarity);return k};
 const D=typeof defs!=='undefined'?defs:[],T=window.TacticsDecks,C=window.TacticsCore,AD=window.ADVENTURE_DATA;
 // move
 if(T){const MK={dash:['วิ่ง','wind'],creep:['ก้าว','dark'],step:['ก้าว','earth'],walk:['เดิน','wind'],run:['วิ่ง','wind'],sprint:['วิ่ง','fire'],glide:['วิ่ง','wind'],guardStep:['ก้าว','earth'],breathStep:['ก้าว','nature'],chargeRun:['วิ่ง','fire']};
  for(let [id,m] of Object.entries(T.MOVE)){let k=mk('m-'+id,'move',{ref:id,name:m.name,element:(MK[id]||[])[1]||'wind',type:(MK[id]||[])[0]||'เดิน',cost:{energy:m.stamina||0,minutes:0},main:{value:'↦ '+m.move,label:'ช่อง'},effects:[m.note||'ใบที่ 2 แลกสิทธิ์ต่อสู้ทั้งหมดของเทิร์น']},{move:m.move});k.art.src=asset('tactic-card-'+id);out.push(k)}
 // action (tactic combat deck + the 3 old forge-combat forms)
  const INFO={jobWMO:['โจมตี','15','พุ่งไปฟัน ทิ้งไฟไว้ที่เดิม','ระยะ 3 · พุ่งเข้าหา · ช่องที่จากมาติดไฟ 2 เทิร์น · แรง 16',15,'fire'],jobMOW:['เวท','13','สลับที่แล้วร่างลวงระเบิด','ระยะ 4 · สลับที่กับเป้า · ศัตรูรอบจุดที่เราเคยยืนโดนอีก 10 · แรง 16',13,'dark'],jobOWM:['โจมตี','6×3','แทง 3 ครั้ง กระจายหลายตัว','ประชิด · อีก 2 ครั้งแทงศัตรูตัวอื่นในระยะ 2 ถ้าไม่มีลงเป้าเดิม · แรง 16',6,'dark'],jobGWG:['โจมตี','14','คืนทุกแรงที่รับมา','ประชิด · บวกแรงที่โดนตีตั้งแต่เทิร์นก่อน สูงสุด +24 · แรง 16',14,'earth'],jobRGM:['ป้องกัน','6','ตั้งหอยิงจนถึงเทิร์นหน้า','ป้องกัน 6 · ยิง 10 ใส่ศัตรูที่จบเทิร์นในระยะ 4 · เดินไม่ได้ในเทิร์นนี้ · แรง 16',0,'light'],jobMGR:['เวท','13','ยกแนวหินหลังเป้า','ระยะ 4 · เสาหิน 3 ต้นขวางหลังเป้า 2 เทิร์น · ทำให้เดินช้า · แรง 16',13,'earth'],jobCWW:['โจมตี','15','ฟันด้วยแรงที่รักษาทีม','ประชิด · บวกครึ่งหนึ่งของ HP ที่ทีมฟื้นในเทิร์นนี้ สูงสุด +16 · แรง 16',15,'light'],jobOCO:['ไอเทม','8','ขวดเดียว พิษกับยา','ระยะ 4 · โดนเป้ากับตัวข้างๆ · พิษ 90% · เพื่อนข้างเป้าฟื้น 10 · แรง 16',8,'nature'],jobROR:['โจมตี','16','ยิงแล้วย้ายที่ซ่อน','ระยะ 5 · ยิงแล้วถอย 2 ช่อง · ถ้าไม่มีศัตรูในระยะ 2 หลบครั้งถัดไป · แรง 16',16,'wind'],jobGCC:['ป้องกัน','10','ยืนรับแทนเพื่อน','ป้องกัน 10 · รับแทนเพื่อนที่เจ็บสุดในระยะ 3 จนถึงเทิร์นหน้า ลด 30% · แรง 14',0,'light'],mixWR:['โจมตี','20','ยิงนำแล้วพุ่งตามไปฟัน','ระยะ 3 · พุ่งเข้าหา · ทำให้เดินช้า · แรง 18',20,'wind'],mixWM:['เวท','22','ฟันคลื่นไฟออกจากคมดาบ','ระยะ 2 · ผลัก 1 · ไหม้ 60% · แรง 18',22,'fire'],mixWC:['โจมตี','22','ฟันที่คืนแรงให้คนฟัน','ประชิด · ฟื้น HP 8 · แรง 18',22,'light'],mixWS:['โจมตี','8×2','ฟันสองจังหวะจากมุมมืด','ประชิด · ตี 2 ครั้ง · จากข้างหลัง +6 · แรง 18',8,'dark'],mixWG:['โจมตี','20','ชนแนวให้แตกแล้วตั้งโล่','ประชิด · ผลัก 2 · ป้องกัน 8 · แรง 18',20,'earth'],mixRM:['เวท','18','ศรแสงที่กระโดดหาเป้าต่อไป','ระยะ 5 · เด้งต่อ 1 ตัว · แรง 18',18,'fusion'],mixRC:['เวท','16','ฝังเมล็ดที่ดูดแรงคืนให้เรา','ระยะ 4 · เมล็ดดูด 4 ต่อเทิร์น · แรง 16',16,'nature'],mixRS:['โจมตี','22','ยิงแล้วถอยหายไปในหมอก','ระยะ 4 · ถอย 1 · หลบครั้งถัดไป · แรง 18',22,'dark'],mixRG:['โจมตี','18','ตรึงศัตรูไว้นอกแนว','ระยะ 4 · ทำให้เดินช้า · ป้องกัน 8 · แรง 16',18,'earth'],mixMC:['เวท','18','ดาวตกใส่ศัตรู แสงตกใส่เรา','ระยะ 4 · วงกว้าง · ฟื้น HP 6 · แรง 18',18,'light'],mixMS:['เวท','18','สลับที่กับเป้าแล้วให้มันหันผิดทาง','ระยะ 4 · สลับที่ · เป้าหันหลัง · แรง 18',18,'dark'],mixMG:['เวท','18','เสาหินผุดปิดทางหนีของเป้า','ระยะ 3 · เสาหินหลังเป้า 2 เทิร์น · ป้องกัน 8 · แรง 16',18,'earth'],mixCS:['โจมตี','16','พิษให้ศัตรู ยาให้ตัวเอง','ระยะ 3 · พิษ 90% · ฟื้น HP 8 · แรง 16',16,'nature'],mixCG:['ตั้งรับ','ป้องกัน','โล่แสงที่คลุมคนรอบตัว','ทีมในระยะ 2 · ป้องกัน 10 · ฟื้น 8 · แรง 16',0,'light'],mixSG:['โจมตี','20','แทงเปิด แล้วรอรับดาบถัดไป','ประชิด · ป้องกัน 8 · สวนกลับ 1 ครั้ง · แรง 18',20,'dark'],mixWRM:['โจมตี','5×3','ดาบ ศร และเวทในลมหายใจเดียว','ระยะ 3 · ตี 3 ครั้ง · แรง 16',5,'fusion'],mixWRC:['เวท','เสริมพลัง','ชูธงให้ทีมเดินหน้าต่อ','ทีมในระยะ 2 · ฟื้น 6 · ตีครั้งถัดไป ×1.2 · แรง 14',0,'light'],mixWRS:['โจมตี','13','พุ่งกัดนำ แล้วฝูงตามเข้ามา','ระยะ 3 · พุ่งเข้าหา · เพื่อนข้างเป้าตีเสริม 5 · แรง 16',13,'dark'],mixWRG:['โจมตี','13','ชี้เป้าให้ทั้งแนวยิงพร้อมกัน','ระยะ 4 · เพื่อนข้างเป้าตีเสริม 5 · เดินช้า · แรง 16',13,'earth'],mixWMC:['เวท','15','คมแสงที่ปูทางให้เวทถัดไป','ระยะ 2 · ฟื้น HP 5 · การ์ดธาตุใบถัดไป ×1.15 · แรง 16',15,'light'],mixWMS:['โจมตี','15','พุ่งฟันแล้วทิ้งภาพลวงไว้','ระยะ 3 · พุ่งเข้าหา · หลบครั้งถัดไป · แรง 16',15,'dark'],mixWMG:['เวท','13','สายฟ้าระเบิดออกจากเกราะ','รอบตัวทุกตัว · ชา 50% · ป้องกัน 6 · แรง 16',13,'wind'],mixWCS:['โจมตี','17','แรงที่เสียไปกลับมาหาเรา','ประชิด · ฟื้น HP 7 · จากข้างหลัง +6 · แรง 16',17,'dark'],mixWCG:['ตั้งรับ','ป้องกัน','ปักธงแล้วทุกคนยืนหยัด','ทีมในระยะ 3 · ป้องกัน 8 · ตีครั้งถัดไป ×1.2 · แรง 16',0,'light'],mixWSG:['โจมตี','16','กระแทกเปิดช่องให้ทีม','ประชิด · ผลัก 1 · เป้าหันหลัง · ป้องกัน 6 · แรง 16',16,'dark'],mixRMC:['เวท','13','ละอองดาวตกใส่เป้าและคืนแรงให้เรา','ระยะ 4 · วงกว้าง · ข้ามที่กำบัง · ฟื้น HP 5 · แรง 16',13,'light'],mixRMS:['เวท','15','ศรที่ดึงเป้าเข้ามาหากับดัก','ระยะ 4 · ดึง 1 · หลบครั้งถัดไป · แรง 16',15,'dark'],mixRMG:['เวท','14','ยิงจากหอ แล้วปิดทางด้วยเสาหิน','ระยะ 5 · เสาหินหลังเป้า 2 เทิร์น · ป้องกัน 5 · แรง 16',14,'earth'],mixRCS:['โจมตี','11','ลูกดอกชุบยานอนหลับ','ระยะ 4 · หลับ 55% · ฟื้น HP 4 · แรง 14',11,'nature'],mixRCG:['เวท','13','รากไม้รัดศัตรูและบังเรา','ระยะ 3 · ติดเถาวัลย์ 80% · ป้องกัน 7 · แรง 16',13,'nature'],mixRSG:['โจมตี','14','ดึงลวดหนามแล้วถอยออกมา','ระยะ 3 · วงกว้าง · เดินช้าทุกตัว · ถอย 1 · แรง 16',14,'earth'],mixMCS:['เวท','15','แสงจันทร์ดูดแรงและเสียงของเป้า','ระยะ 4 · ใบ้ 50% · ฟื้น HP 6 · แรง 16',15,'dark'],mixMCG:['ตั้งรับ','ป้องกัน','ผลึกแสงคลุมทีมและเร่งเวทถัดไป','ทีมในระยะ 2 · ป้องกัน 8 · ฟื้น 4 · การ์ดธาตุใบถัดไป ×1.2 · แรง 16',0,'light'],mixMSG:['ตั้งรับ','สะท้อน','กระจกที่ส่งเวทกลับไปหาเจ้าของ','สะท้อนการยิงครั้งถัดไป ×1.5 · ป้องกัน 10 · แรง 14',0,'dark'],mixCSG:['ตั้งรับ','หลบ','ม่านมืดคลุมเราและเพื่อนข้างตัว','เราและเพื่อนข้างตัวหลบครั้งถัดไป · ป้องกัน 6 · ฟื้น 8 · แรง 16',0,'dark'],riposteCut:['โจมตี','18','ฟันแล้วตั้งท่ารอสวน','แรง 20 · โดนตีประชิดครั้งถัดไป สวนกลับ 12',18,'earth'],stormBlade:['ท่าไม้ตาย','30','ฟันหมุนกวาดรอบตัว','รอบตัวทุกตัว · กระเด็น 1 ช่อง · แรง 24 · ครั้งเดียวต่อการต่อสู้',30,'wind'],arrowRain:['โจมตี','10','ห่าศรปักรอบเป้า','ระยะ 4 · วงกว้าง · เดินช้าทุกตัว · แรง 16 · ต้องถือธนู',10,'wind'],sunfall:['ท่าไม้ตาย','38','ศรดอกเดียวทะลุทั้งแถว','ระยะ 6 · ทะลุ 2 ตัว · แรง 24 · ต้องถือธนู · ครั้งเดียวต่อการต่อสู้',38,'light'],chainCast:['เวท','12','เวทที่ปูทางให้ใบต่อไป','ระยะ 4 · การ์ดธาตุใบถัดไป ×1.2 · แรง 14',12,'chaos'],spellCollapse:['ท่าไม้ตาย','28','วงเวทถล่มใส่ทั้งกลุ่ม','ระยะ 4 · วงกว้าง · อ่อนแรง 70% ทุกตัว · แรง 24 · ครั้งเดียวต่อการต่อสู้',28,'chaos'],cleanseLight:['เวท','ฟื้นฟู','แสงที่รักษาและดับไฟ','ตัวเอง + เพื่อนในระยะ 2 · ฟื้น 8 · ดับไฟไหม้ · แรง 12',0,'light'],dawnWard:['ท่าไม้ตาย','ฟื้นฟู','แสงเช้าคลุมทั้งทีม','ทีมในระยะ 4 · ฟื้น 24 · ป้องกัน 10 · แรง 24 · ครั้งเดียวต่อการต่อสู้',0,'light'],shadowFlip:['โจมตี','12','พลิกตัวไปหลังเป้า','ระยะ 3 · พุ่งเข้าหา · เป้าหันหลังให้ทีม · หลบครั้งถัดไป · แรง 14',12,'dark'],moonless:['ท่าไม้ตาย','34','ฟันจากเงาแล้วหายไป','ระยะ 4 · จากข้างหลัง +20 · หลบครั้งถัดไป · แรง 24 · ครั้งเดียวต่อการต่อสู้',34,'dark'],coverShield:['ตั้งรับ','ป้องกัน','ยกโล่บังเพื่อนข้างตัว','ตัวเอง + เพื่อนที่ติดกัน · ป้องกัน 10 · แรง 10',0,'light'],standWatch:['ตั้งรับ','ป้องกัน','ยืนเต็มสองเท้าให้ผลักไม่ขยับ','ป้องกัน 8 · ผลักหรือดึงไม่ขยับจนถึงเทิร์นหน้า · แรง 4',0,'earth'],callBram:['ตั้งรับ','ป้องกัน','ตะโกนเรียกบรัมให้มายืนข้างกัน','บรัมวิ่งมายืนข้างตัว · ป้องกัน 8 ทั้งคู่ · แรง 6',0,'earth'],callRen:['ท่าไม้ตาย','16','ชี้เป้าให้คนที่รออยู่แล้ว','เรนยิงเป้าที่คุณชี้ · ในระยะ 6 จากเขา · แรง 8',16,'wind'],callNadia:['ท่าไม้ตาย','18','เรียกคนที่ไม่เคยบอกว่าอยู่ตรงไหน','นาเดียโผล่ไปแทงข้างหลังเป้าที่คุณชี้ · แรง 9',9,'dark'],callLuna:['ท่าไม้ตาย','12','เรียกคนที่อ่านทันก่อนใคร','ลูน่าพุ่งหอกน้ำแข็งใส่เป้าที่คุณชี้ · ในระยะ 6 จากเธอ · หยุด 1 ตา · แรง 12',12,'ice'],callBerg:['ท่าไม้ตาย','8','เรียกคนที่รู้ว่ามันจะเหยียบตรงไหน','เบิร์กตรึงศัตรูที่ใกล้คุณที่สุด · หยุด 1 ตา · แรง 10',8,'earth'],callSigrid:['ท่าไม้ตาย','ป้องกัน','เรียกคนที่ยืนหลังชนหลังกับเรา','ซิกริดมายืนข้างตัว · ป้องกัน 5 ทั้งคู่ · ตัวเองสวนกลับ 1 ครั้ง · แรง 8',0,'water'],callKier:['โจมตี','16','ชี้เป้าให้เคียร์พุ่งเข้าไปก่อน','เคียร์พุ่งไปตีศัตรูที่คุณเลือก 16 · ไกลแค่ไหนก็ได้ถ้ามีทางเดินถึง · แรง 8',16,'wind'],lastRampart:['ท่าไม้ตาย','ป้องกัน','ตั้งแนวสุดท้ายให้ทีม','ทีมในระยะ 3 · ป้องกัน 18 · ตัวเองสวนกลับ 1 ครั้ง · แรง 24 · ครั้งเดียวต่อการต่อสู้',0,'light'],whirlpool:['เวท','12','น้ำวนรัดเป้าแล้วไหลคืนเป็นแรง','ระยะ 3 · แรง 14 · ฟื้น HP 6',12,'water'],rootLine:['เวท','10','รากไม้ผุดรอบเป้า เกี่ยวขาไว้','ระยะ 3 · แรง 16 · วงกว้าง · ช้า',10,'nature'],shadowPierce:['เวท','12','เงาพุ่งผ่านตัวแรกไปถึงตัวหลัง','ระยะ 4 · แรง 14 · ทะลุถึงตัวหลัง',12,'dark'],iceRam:['เวท','12','ชนด้วยเกราะน้ำแข็ง แล้วตั้งรับต่อ','ระยะ 1 · แรง 12 · ผลัก 1 · ป้องกัน 6',12,'ice'],boltRod:['เวท','12','สายฟ้าปักลงข้างเป้า ขาชาจนก้าวไม่ออก','ระยะ 3 · แรง 14 · ชา 55%',12,'lightning'],vineLash:['เวท','11','เถาวัลย์ฟาดแล้วลากเข้าหา','ระยะ 3 · แรง 12 · ดึง 1',11,'nature'],propRoot:['เวท','8','รากดูดแรงจากเป้า แล้วค้ำเป็นเสาไว้ข้างหลัง','ระยะ 3 · แรง 16 · ดูดเลือด 2 รอบ · ตั้งเสาหลังเป้า',8,'nature'],sackSwing:['โจมตี','12','เหวี่ยงของหนักใส่ขา','ระยะ 2 · แรง 12 · ช้า',12,'earth'],gateWave:['เวท','11','เปิดน้ำทั้งบานใส่เป้า','ระยะ 3 · แรง 16 · ผลัก 3',11,'water'],yardGust:['เวท','10','ลมหิมะกวาดทุกตัวที่ยืนชิด','รอบตัว · แรง 14 · ผลัก 1',10,'ice'],guardCut:['โจมตี','15','ฟันแล้วดึงดาบกลับมากันตัว','ระยะ 1 · แรง 14 · ป้องกัน 8 · ต้องถือดาบ',15,'fire'],plateCrack:['โจมตี','14','ทุบจุดต่อของเกราะให้แตก','ระยะ 1 · แรง 16 · เกราะแตก 80% · ต้องถือค้อน',14,'earth'],quickSlit:['โจมตี','9×2','ปาดสองครั้งแล้วถอยออก','ระยะ 1 · แรง 14 · 2 ครั้ง · ถอย 1 · ต้องถือมีด',9,'wind'],fencerTouch:['โจมตี','14','แทงหนึ่งจังหวะแล้วเบี่ยงตัวหลบ','ระยะ 1 · แรง 14 · หลบครั้งถัดไป · ต้องถือเรเพียร์',14,'water'],logSplit:['โจมตี','24','เงื้อขวานสุดแขนแล้วผ่าลง','ระยะ 1 · แรง 20 · ต้องถือขวาน',24,'earth'],spearLine:['โจมตี','12','ใช้ปลายหอกดันให้ห่าง แล้วตั้งรับ','ระยะ 2 · แรง 14 · ผลัก 1 · ป้องกัน 4 · ต้องถือหอก',12,'wind'],ghostStep:['โจมตี','10','ก้าวลื่นเข้าฟัน แล้วเตรียมหลบการโจมตีถัดไป','ระยะ 2 · แรง 12 · หลบครั้งถัดไป',10,'dark'],sweepFoot:['โจมตี','10','กวาดเท้าให้เป้าหันหลังให้เรา และช้าลง','ระยะ 1 · แรง 10 · เป้าหันหลัง · ช้า',10,'earth'],windBlade:['โจมตี','8×2','ใบมีดลมสองสาย ผลักถอย 1 ช่อง','ระยะ 3 · แรง 14 · ผลัก 1',16,'wind'],lightLance:['โจมตี','14','หอกแสงทะลุศัตรูสองตัวในแนวเดียว','ระยะ 4 · แรง 14 · ทะลุตัวหลัง',28,'light'],shadowDrain:['ท่าพิเศษ','10','มือเงาดูดแรงจากเป้ามาเป็นของตน','ระยะ 3 · แรง 12 · ฟื้น 6 · อ่อนแรง 90%',10,'dark'],sleepMist:['เวท','4','หมอกกล่อมให้ศัตรูหลับ ถูกตีแล้วตื่น','ระยะ 3 · แรง 14 · หลับ 55% · ลามรอบเป้า',4,'water'],lightningArc:['โจมตี','14','สายฟ้าเด้งต่อไปยังศัตรูตัวถัดไป','ระยะ 4 · แรง 14 · เด้ง 60% · ชา 40%',14,'lightning'],knockback:['โจมตี','12','ทุบจนกระเด็นถอยหลังสองช่อง','ระยะ 1 · แรง 14 · ผลัก 2 · ชน −18',12,'earth'],wallSlam:['โจมตี','8','ผลักให้กระแทกสิ่งที่ขวางอยู่','ระยะ 1 · แรง 12 · ผลัก 1 · ชน −22 + ชา',8,'earth'],bounceBall:['โจมตี','12','ตีให้กระเด็นไปชนพวกเดียวกัน','ระยะ 1 · แรง 14 · ผลัก 2 · ตัวที่โดนชน −8',12,'earth'],vortex:['เวท','6','วงลมดูดศัตรูรอบเป้าเข้าหากัน','ระยะ 4 · แรง 10 · ดูดศัตรูในรัศมี 2 เข้า 1 ช่อง',6,'wind'],tideSurge:['เวท','9','คลื่นซัดถอยสองช่อง ดับไฟในแนว','ระยะ 3 · แรง 14 · ผลัก 2 · ดับไหม้',9,'water'],slipCut:['โจมตี','13','พุ่งทะลุไปข้างหลังเป้า แล้วฟัน','ระยะ 3 · แรง 14 · ข้างหลัง +8',13,'wind'],hitRun:['โจมตี','14','ฟันแล้วถอยออกนอกระยะ','ระยะ 1 · แรง 12 · ถอย 2 ช่อง',14,'wind'],pierceDash:['ท่าพิเศษ','9×3','พุ่งทะลวงศัตรูในแนวเดียวกัน','ระยะ 4 · แรง 18 · ตัวละ 9',18,'earth'],rushLine:['โจมตี','14','พุ่งเข้าชนแล้วผลักถอย','ระยะ 4 · แรง 14 · พุ่ง + ผลัก 1',14,'earth'],vault:['ท่าความสูง','12','ตีลังกาขึ้นที่สูงไปฟาด','ระยะ 3 · แรง 14 · ขึ้นได้ 2 ระดับ · +6/ระดับ',12,'wind'],hookSwap:['ท่าพิเศษ','6','เกี่ยวตัวสลับตำแหน่งกับเป้า','ระยะ 3 · แรง 10 · สลับที่',6,'wind'],throwOver:['ท่าพิเศษ','12','ยกศัตรูเหวี่ยงไปข้างหลังเรา','ระยะ 1 · แรง 14 · ไกล 3 ช่อง · ตก −5/ระดับ',12,'earth'],teamStrike:['โจมตี','14','เพื่อนที่ยืนติดเป้าตีเสริม','ระยะ 1 · แรง 16 · +8 ต่อเพื่อน',14,'earth'],followUp:['โจมตี','12','ตีซ้ำเป้าที่เพิ่งถูกขยับ','ระยะ 1 · แรง 12 · ถูกผลัก/ดึง/สลับเทิร์นนี้ +10',12,'wind'],markBrand:['เวท','6','ประทับตราไว้บนเป้า ซ้อนได้','ระยะ 4 · แรง 10 · ตรา +1 (สูงสุด 3 · 3 เทิร์น)',6,'light'],markBurst:['เวท','8+12/ตรา','ปลุกตราบนเป้าให้ระเบิด','ระยะ 4 · แรง 14 · ตราหมดหลังใช้',8,'light'],toxicSpread:['เวท','4','พิษที่แรงขึ้นทุกเทิร์น และลามเมื่อเป้าล้ม','ระยะ 3 · แรง 12 · พิษทวี 3→6→9 (85%)',4,'nature'],thornBind:['เวท','8','เถาวัลย์ตรึงเท้า และดูดเลือดคืนเรา','ระยะ 4 · แรง 14 · ตรึง 1 เทิร์น · ดูด 4×2',8,'nature'],wardVeil:['ตั้งรับ','หลบ','ม่านกันการโจมตีครั้งถัดไปทั้งเราและเพื่อนข้างตัว','ตัวเอง + เพื่อนติดตัว · แรง 12',0,'light'],mirrorCoat:['ตั้งรับ','สะท้อน ×1.5','สะท้อนการโจมตีระยะไกลครั้งถัดไปกลับ','ตัวเอง · แรง 10',0,'light'],calmMind:['เวท','×1.4','รวมสมาธิ การ์ดธาตุใบถัดไปแรงขึ้น','ตัวเอง · แรง 6 · ป้องกัน 6',0,'light'],passBaton:['เวท','ส่งต่อ','ส่งเกราะและแรงโจมตีให้เพื่อนที่ใกล้สุด','ป้องกัน 8 · ตีครั้งถัดไป ×1.3 · แรง 8',0,'light'],emberTrail:['โจมตี','12','เปลวลามบนพื้นนาน 2 เทิร์น','ระยะ 3 · แรง 16 · ใครเริ่มเทิร์นบนไฟ ติดไหม้',12,'fire'],frostPath:['เวท','10','พื้นรอบเป้ากลายเป็นน้ำแข็งลื่น','ระยะ 3 · แรง 16 · น้ำแข็ง 5 ช่อง 2 เทิร์น (เดินช้า) · แข็ง 35%',10,'ice'],stonePillar:['ท่าพิเศษ','8','เสาหินผุดขึ้นข้างหลังเป้า','ระยะ 3 · แรง 14 · เสากั้น 2 เทิร์น · ผลักชนเสาได้',8,'earth'],crossSlash:['โจมตี','11×2','ฟันไขว้สองคมต่อกัน','ระยะ 1 · แรง 16 · ต้องถือดาบ',11,'fire'],vitalStab:['โจมตี','14','แทงจุดตาย แรงมากจากข้างหลัง','ระยะ 1 · แรง 12 · ข้างหลัง +14 · มีด/เรเพียร์',14,'wind'],spearReach:['โจมตี','16','แทงไกลสองช่อง ทะลุตัวหลัง','ระยะ 2 · แรง 16 · ทะลุ 1 · ต้องถือหอก',16,'wind'],axeSweep:['โจมตี','15','เหวี่ยงขวานรอบตัว','ระยะ 1 · แรง 18 · ทุกตัวรอบตัว · ต้องถือขวาน',15,'earth'],groundPound:['โจมตี','16','ทุบพื้นสะเทือน ศัตรูรอบเป้าเดินช้า','ระยะ 1 · แรง 18 · วงกว้าง · ช้า · ต้องถือค้อน',16,'earth'],pinShot:['โจมตี','12','ยิงตรึงเท้าจากไกล','ระยะ 5 · แรง 14 · ตรึง 50% · ต้องถือธนู',12,'wind'],staffSpin:['โจมตี','10','หมุนไม้เท้าปัดถอยแล้วตั้งรับ','ระยะ 1 · แรง 10 · ผลัก 1 · ป้องกัน 6 · ต้องถือไม้เท้า',10,'fusion'],runeBolt:['เวท','12','อักษรเวทพุ่งทิ้งตราไว้','ระยะ 4 · แรง 14 · ตรา +1 · ต้องถือตำรา',12,'light'],lunge:['โจมตี','15','พุ่งเข้าแทงทะลุถึงตัวหลัง','ระยะ 2 · แรง 14 · พุ่ง · ทะลุ 1',15,'wind'],tumbleCut:['โจมตี','12','ฟันแล้วกลิ้งถอย เตรียมหลบ','ระยะ 1 · แรง 14 · ถอย 1 · หลบครั้งถัดไป',12,'wind'],stoneSpike:['เวท','14','หนามหินแทงจากพื้น','ระยะ 3 · แรง 14 · ช้า',14,'earth'],galeLance:['เวท','12','หอกลมพุ่งทะลุสองตัว','ระยะ 4 · แรง 14 · ทะลุ 2',12,'wind'],holyRay:['เวท','13','ลำแสงที่คืนแรงให้ผู้ใช้','ระยะ 4 · แรง 14 · ฟื้น 6',13,'light'],chillWave:['เวท','9','คลื่นเย็นแผ่รอบเป้า','ระยะ 3 · แรง 16 · วงกว้าง · แข็ง 25% ทุกตัว',9,'ice'],blinkBolt:['เวท','12','ยิงเวทแล้ววาบถอยไปไกล','ระยะ 4 · แรง 14 · ถอย 2',12,'fusion'],windStep:['เวท','10','ลมพาตัวแทรกไปข้างหลังเป้า','ระยะ 3 · แรง 14 · ไปข้างหลัง · ข้างหลัง +6',10,'wind'],emberDash:['เวท','12','พุ่งเข้าหาพร้อมเปลวไฟ','ระยะ 3 · แรง 16 · พุ่ง · ไหม้ 50%',12,'fire'],pierceShot:['โจมตี','13','ศรแรงพอทะลุตัวหน้าไปถึงตัวหลัง','ระยะ 5 · แรง 14 · ทะลุ 2 · ต้องถือธนู',13,'wind'],arcShot:['โจมตี','14','ยิงโค้งข้ามที่กำบังลงใส่เป้า','ระยะ 6 · แรง 14 · ไม่โดนกำบัง/ที่ต่ำลด · ต้องถือธนู',14,'wind'],fireArrow:['โจมตี','12','ศรติดไฟ','ระยะ 5 · แรง 14 · ไหม้ 70% · ต้องถือธนู',12,'fire'],backShot:['โจมตี','12','ยิงแล้วถอยออกจากระยะ','ระยะ 4 · แรง 12 · ถอย 2 · ต้องถือธนู',12,'wind'],rapidShot:['โจมตี','8×3','ยิงรัวสามดอกติด','ระยะ 4 · แรง 16 · 3 ครั้ง · ต้องถือธนู',8,'wind'],staffNova:['เวท','13','ลูกแก้วเวทระเบิดใส่กลุ่ม','ระยะ 4 · แรง 16 · วงกว้าง · ต้องถือไม้เท้า',13,'fusion'],empowerAura:['เวท','เสริม','ปลุกพลังตัวเองและเพื่อนใกล้ ๆ','ตัวเอง + เพื่อนในระยะ 2 · ตีครั้งถัดไป ×1.3 · แรง 10 · ต้องถือไม้เท้า',0,'light'],shieldAura:['ตั้งรับ','ป้องกัน','กางม่านโล่ให้ทั้งทีม','ตัวเอง + เพื่อนในระยะ 2 · ป้องกัน 8 · แรง 12 · ต้องถือไม้เท้า',0,'light'],vigorAura:['เวท','ฟื้นฟู','ฟื้นแรงตัวเองและรักษาเพื่อนใกล้ ๆ','แรง +20 · ตัวเอง + เพื่อนในระยะ 2 ฟื้น 8 · ต้องถือไม้เท้า',0,'nature'],staffCrack:['โจมตี','14','ทุบไม้เท้าจนเป้าชา','ระยะ 1 · แรง 12 · ชา 60% · ต้องถือไม้เท้า (การ์ดตีใกล้หายาก)',14,'lightning'],weakCurse:['เวท','7','คำสาปให้ทั้งกลุ่มอ่อนแรง','ระยะ 4 · แรง 14 · วงกว้าง · อ่อนแรง 80% ทุกตัว · ต้องถือตำรา',7,'dark'],sealGlyph:['เวท','11','อักษรผนึกท่าของเป้า','ระยะ 4 · แรง 12 · ผนึก (ตีเบาลงครึ่งหนึ่ง) · ต้องถือตำรา',11,'light'],sunderRune:['เวท','11','อักษรสลายเกราะ','ระยะ 4 · แรง 12 · เกราะแตก (ไม่มีเกราะ · โดน ×1.2) · ต้องถือตำรา',11,'earth'],inkPoison:['เวท','10','หมึกพิษซึมเข้าบาดแผล','ระยะ 4 · แรง 12 · พิษ 85% · ต้องถือตำรา',10,'nature'],tomeSlam:['โจมตี','14','ฟาดตำราแล้วผนึกท่า','ระยะ 1 · แรง 12 · ผนึก 70% · ต้องถือตำรา (การ์ดตีใกล้หายาก)',14,'dark'],sigLightM:['ท่าประจำตัว','24','พุ่งเข้าประชิดแล้วฟันเป้าเดี่ยวหนักแน่น','ระยะ 3 · แรง 14 · ข้างหลัง +6',24,'wind'],sigHeavyM:['ท่าประจำตัว','26','พุ่งเข้าประชิดแล้วฟันวงกว้าง โดนศัตรูรอบเป้า','ระยะ 3 · แรง 20 · ลามรอบเป้า · ต่ำกว่า ×1.5',26,'earth'],sigLightF:['ท่าประจำตัว','20','เวทพิเศษพุ่งไกลใส่เป้าเดี่ยว ทำให้อ่อนแรง (75%)','ระยะ 4 · แรง 14',20,'light'],sigHeavyF:['ท่าประจำตัว','22','เวทวงกว้างใส่เป้าและศัตรูรอบ ทำให้ชา (60%) ทุกตัวที่โดน','ระยะ 4 · แรง 20 · ลามรอบเป้า',22,'light'],cleave:['ท่าพิเศษ','20','ผ่าใส่เป้าและศัตรูข้างเคียง','แรง 18 · โดนศัตรูรอบเป้า · ต่ำกว่า ×1.5',20,'earth'],shieldBash:['ท่าพิเศษ','10','กระแทกด้วยโล่ ผลัก 1 ช่อง แล้วตั้งโล่','แรง 10 · ได้เกราะ 8 หลังตี',10,'earth'],volley:['โจมตี','8×2','ยิงสองดอกรวด','ระยะ 4 · แรง 14',8,'wind'],snipe:['โจมตี','22','เล็งไกลแม่นยำ อ่อนแรง 35%','ระยะ 5 · แรง 18',22,'wind'],smite:['ท่าพิเศษ','18','แสงลงทัณฑ์ใส่ศัตรูในระยะ 3','ระยะ 3 · แรง 14',18,'light'],bless:['ฟื้นฟู','+8','อวยพร ฟื้น HP และได้เกราะ 10','แรง 8',8,'light'],shadowStep:['ท่าพิเศษ','14','กระโจนไปด้านหลังเป้า ข้างหลัง +10','ระยะ 3 · แรง 14',14,'dark'],emberBurst:['ท่าพิเศษ','13','ถ่านร้อนระเบิดรอบเป้า ติดไหม้ 60%','ระยะ 3 · แรง 14',13,'fire'],warCry:['ตั้งรับ','เกราะ 6','ตะโกนปลุกใจ ได้เกราะและฟื้นแรง 24','ไม่เสียแรง',6,'fire'],chaosBolt:['โจมตี','ธาตุ +16','ประกายแห่งความเป็นไปได้','ระยะ 4 · อ่อนแรง 50% · ธาตุโกลาหล',16,'chaos'],chaosRend:['โจมตี','อาวุธ +14','ฉีกกระแสให้แตกพล่าน','ทุบรอบเป้า · ปิดเสียง 40% · ธาตุโกลาหล',14,'chaos'],chaosWard:['ตั้งรับ','เกราะ 12','ผนึกความโกลาหลไว้รอบตัว','ได้เกราะ 12 · ธาตุโกลาหล',12,'chaos'],flame:['โจมตี','อาวุธ +4','ฟันด้วยเปลวไฟ','เผาหญ้าสูงได้ · แรง +4',4,'fire'],gust:['ท่าพิเศษ','7','ลมผลักถอย 1 ช่อง','ระยะ 3 · แรง 10',7,'wind'],mend:['ฟื้นฟู','+16','ฟื้น HP ตัวเอง','แรง 10',16,'nature'],quake:['ท่าพิเศษ','10','ทุบพื้นโดนศัตรูรอบตัว','แรง 16 · ศัตรูต่ำกว่า ×1.5 · สูงกว่า 2 ระดับไม่โดน',10,'earth'],aimed:['โจมตี','อาวุธ +8','เล็งจุดตาย ธาตุแสง','แรง +8',8,'light'],frost:['ท่าเฉพาะตัว','13','เวทน้ำแข็ง ยิงไกล 4 ช่อง','แช่แข็งน้ำตื้น · การ์ดของลูน่า',13,'ice'],wall:['ท่าเฉพาะตัว','14','ตั้งโล่ + เพื่อนข้างตัวกัน 8','การ์ดของบรัม',14,'earth'],whirl:['ท่าเฉพาะตัว','อาวุธ −4','ฟันศัตรูรอบตัวทุกตัว','การ์ดของเคียร์',14,'wind'],twin:['ท่าเฉพาะตัว','2×55%','ฟันสองครั้งติดกัน','การ์ดของมิล',10,'nature'],attack:['โจมตี','อาวุธ','ความเสียหายตามอาวุธที่ถือ','ใช้แรงตามอาวุธ',0,'earth'],skill:['ท่าพิเศษ','+12','ความเสียหายเพิ่มจากอาวุธ','ใช้แรงเพิ่ม 10',12,'fire'],guard:['ป้องกัน','8 / 16','ลดความเสียหาย (มีโล่ 16)','ถึงเทิร์นถัดไป',8,'light'],rest:['ฟื้นฟู','+30','ฟื้นแรง','',30,'wind'],spell:['เวท','14','ความเสียหายเวท ยิงไกล 4 ช่อง','ใช้แรง 12',14,'fusion'],push:['ท่าพิเศษ','½','ผลักถอย 1 ช่อง','ชนสิ่งกีดขวาง +6 · ผลักตกที่สูง 5/ระดับ · ผลักลงโคลน/น้ำได้',6,'earth'],pull:['ท่าพิเศษ','6','ดึงเข้ามา 1 ช่อง','ระยะ 3 · ใช้แรง 8',6,'wind'],line:['โจมตี','อาวุธ −2','ทะลวงตรง 2 ช่อง','โดนตัวที่อยู่ข้างหลังด้วย',14,'fire'],thunder:['เวท','14','สายฟ้า ยิงไกล 4 ช่อง','ใช้แรง 14 · ร่ายก่อนออกผล',14,'wind'],backstab:['ท่าตำแหน่ง','อาวุธ +2','อยู่ด้านหลังเป้า ×1.6','ไม่ใช่ด้านหลัง ×0.8 · ใช้แรงเพิ่ม 4',2,'dark'],dive:['ท่าความสูง','อาวุธ','กระโจนฟาดจากที่สูง','สูงกว่าเป้า +25%/ระดับ (สูงสุด 3) · ตีลงต่างระดับได้ · ระดับเดียวกัน ×0.85',0,'wind'],rockfall:['ท่าความสูง','8 +6/ระดับ','ถล่มหินใส่เป้าที่ต่ำกว่า','ต้องยืนสูงกว่าเป้า · ระยะ 3 · ทำให้ช้า',8,'earth'],perch:['ท่าความสูง','×2','ยึดที่สูง · กัน 6','โบนัสความสูง ×2 ทั้งตีลงและรับจากด้านล่าง ถึงตาถัดไป',6,'earth'],climb:['ท่าความสูง','±2','ปีนป่ายข้ามหน้าผา','ตานี้ข้ามต่างระดับได้ 2 · ขึ้นเนินไม่เสียแต้มเดิน',0,'nature'],tide:['ท่าตำแหน่ง','อาวุธ +2','ยืนในน้ำ/โคลน ×1.5','บนบก ×0.85 · ใช้แรงเพิ่ม 6',2,'water'],formation:['ท่าตำแหน่ง','อาวุธ','มีเพื่อนติดตัว ×1.35','ไม่มีเพื่อนข้างตัว ×0.8 · ใช้แรงเพิ่ม 6',0,'light'],counter:['ตอบโต้','80%','คว่ำไว้ · โดนตีประชิดแล้วสวนกลับ','เปิดเองเมื่อเข้าเงื่อนไข · แรง 6',0,'earth'],evade:['ตอบโต้','หลบ','คว่ำไว้ · การโจมตีครั้งต่อไปพลาด','เปิดเองเมื่อโดนโจมตี · แรง 6',0,'wind'],firstAid:['ตอบโต้','+18','คว่ำไว้ · HP ต่ำกว่า 35% ฟื้นทันที','เปิดเองเมื่อเข้าเงื่อนไข · แรง 4',18,'nature'],ambush:['ตอบโต้','12','คว่ำไว้ · ศัตรูหยุดข้างตัวโดนฟาด','ติดราก · เปิดเองเมื่อเข้าเงื่อนไข · แรง 8',12,'dark']};
  for(let [id,m] of Object.entries(T.COMBAT)){let i=INFO[id]||['โจมตี','','','',0,'earth'],k=mk('a-'+id,'action',{ref:id,name:m.name,element:i[5],type:i[0],range:id==='spell'||id==='frost'?4:id==='pull'||id==='gust'?3:['attack','skill','push','line','whirl','twin','flame','quake','aimed','backstab','dive','tide','formation'].includes(id)?1:id==='thunder'?4:id==='rockfall'?3:(id==='sigLightM'||id==='sigHeavyM')?3:(id==='sigLightF'||id==='sigHeavyF')?4:0,cost:{energy:id==='spell'?12:0,minutes:0},main:{value:i[1],label:i[2]},effects:[i[3]]},{power:i[4],target:['guard','rest','wall','mend','counter','evade','firstAid','ambush','perch','climb','bless','warCry'].includes(id)?'ตัวเอง':'ศัตรู',shape:id==='push'?'ผลัก':id==='pull'?'ดึง':id==='line'?'แนวตรง':'เดี่ยว'});k.art.src=asset('tactic-card-'+id);out.push(k)}}
 /* v93: the old forge-combat forms (armor-burn / hammer-strike / water-ball) were retired with the legacy life cards */
 if(AD){// consumables
  for(let [id,x] of Object.entries(AD.CONSUMABLES)){let k=mk('c-'+id,'consumable',{ref:id,name:x.name,element:x.element,rarity:x.rarity,type:x.kind,range:x.range||0,maxLevel:1,main:{value:x.hp?'+'+x.hp:x.stamina?'+'+x.stamina:x.damage?String(x.damage):x.guard?'+'+x.guard:'',label:x.hp?'HP':x.stamina?'แรง':x.damage?'ความเสียหาย':x.guard?'เกราะ':''},effects:[x.text]},{use:x.use,hp:x.hp||0,stamina:x.stamina||0,power:x.damage||0,price:x.price});k.art.src=asset('item-'+id)||asset('item-'+(x.art||id))||'assets/cards/item/'+id+'.webp';out.push(k)}
  // event cards
  for(let [id,x] of Object.entries(AD.EVENT_CARDS)){let k=mk('ev-'+id,'event',{ref:id,name:x.name,element:x.element,rarity:x.rarity,type:x.kind,maxLevel:1,cost:{energy:0,minutes:x.minutes||0},effects:[x.text],condition:'ใช้แล้วการ์ดจะหายไป'},{area:x.area});k.art.src=asset('event-'+id);out.push(k)}
  // goods
  for(let [id,x] of Object.entries(AD.GOODS)){let k=mk('g-'+id,'goods',{ref:id,name:x.name,element:x.element,rarity:x.rarity,type:x.use,maxLevel:1,effects:[x.text]},{price:x.price});k.art.src=asset('item-'+id)||asset('item-'+(x.art||id));out.push(k)}}
 // characters
 let hero=mk('u-hero','unit',{ref:'hero',name:(typeof heroName==='function'?heroName():'นักผจญภัย'),element:'fire',type:'แนวหน้า',range:1,effects:['ตัวเอก · สลบแล้วช่วยฟื้นได้ภายใน 3 CT','ใช้อาวุธตามที่สวมใส่']},{weapon:'ตามที่สวมใส่',hp:60,atk:0,def:0,move:0,speed:8,traits:'',price:0});hero.art.src='assets/adventurer-sword-idle.webp';out.push(hero);
 const CEL={luna:'fusion',bram:'earth',kier:'wind',mil:'water'},CT={luna:'เวท',bram:'แนวหน้า',kier:'แนวหน้า',mil:'แนวหน้า'};
 for(let [id,r] of Object.entries(window.Companions?.ROSTER||{})){let w=C?.WEAPONS?.[r.weapon]||{},k=mk('u-'+id,'unit',{ref:id,name:r.name,element:CEL[id]||'wind',type:CT[id]||'แนวหน้า',range:w.range||1,tags:r.role,maxLevel:10,effects:['สู้เองอัตโนมัติ · เลเวลละ +6 HP / +2 โจมตี']},{weapon:w.name||r.weapon,hp:r.hp,atk:w.damage||0,def:r.shield?8:0,move:4,speed:C?.WEAPON_SPEED?.[r.weapon]||7,traits:'',price:r.cost});k.art.src=asset('ally-'+id);out.push(k)}
 // enemies
 const EEL={dummy:'earth',straw:'earth',archer:'wind',captain:'fire',wolf:'dark',bandit:'earth',poacher:'wind',shadowWolf:'dark',alpha:'dark',treant:'nature',bat:'dark',kobold:'earth',slime:'water',foreman:'earth',golem:'earth',crystalKing:'fusion'};
 const RN={normal:'ทั่วไป',elite:'พิเศษ',miniboss:'รองหัวหน้า',boss:'หัวหน้า'},RR={normal:'common',elite:'good',miniboss:'rare',boss:'legend'},TRN={fly:'บิน',light:'เท้าเบา',heavy:'หนัก',amphib:'สะเทินน้ำ'};
 const AREA_GOODS={forest:'เขี้ยวหมาป่า · สมุนไพร',mine:'ปีกค้างคาว · เศษผลึก'};
 const BOSS={treant:{title:'ผู้ปกครองป่าตะวันออก',skills:['{atk} ฟาดกิ่งยักษ์ ประชิด 16','ยิงเมล็ดหนาม ระยะ 3 · ความเสียหาย 9','ยืนบนหญ้าสูงได้ธาตุธรรมชาติ +25%'],drops:'ตราประทับหัวหน้า · เหรียญโบราณ'},bogHydra:{title:'ผู้ครองบึงหมอก',skills:['{atk} งับพิษ ประชิด 17','พ่นน้ำพิษ ระยะ 3 · ความเสียหาย 10','ยืนในน้ำ/โคลนเดินได้ปกติ (สะเทินน้ำ)'],drops:'ตราประทับหัวหน้า · สมุนไพรหนองน้ำ'},coralGolem:{title:'ผู้พิทักษ์แหลมปะการัง',skills:['{atk} ทุบปะการัง ประชิด 18','ซัดคลื่น ระยะ 3 · ความเสียหาย 10','ธาตุน้ำ +25% บนน้ำตื้น'],drops:'ตราประทับหัวหน้า · ไข่มุกทะเล'},frostQueen:{title:'ราชินีแห่งยอดเขา',skills:['{atk} ฟาดคทาน้ำแข็ง ประชิด 17','หอกน้ำแข็ง ระยะ 4 · ความเสียหาย 13','ทำให้น้ำตื้นกลายเป็นน้ำแข็ง'],drops:'ตราประทับหัวหน้า · แก่นน้ำแข็ง'},voidKing:{title:'เจ้าแห่งซากวิหาร',skills:['{atk} กรงเล็บความว่าง ประชิด 19','ลูกไฟมืด ระยะ 4 · ความเสียหาย 12','โกลาหล: ความเสียหายสุ่ม ±25%'],drops:'ตราประทับหัวหน้า · อัญมณีวิญญาณ'},crystalKing:{title:'เจ้าแห่งเหมืองร้าง',skills:['{atk} ทุบผลึก ประชิด 18','ยิงเศษผลึก ระยะ 3 · ความเสียหาย 11','พื้นผลึกเสริมธาตุผสาน +25%'],drops:'ตราประทับหัวหน้า · เศษผลึกแร่'}};
 for(let [id,e] of Object.entries(C?.ENEMY_TYPES||{})){let rank=e.rank||(e.captain?'miniboss':'normal'),k=mk('en-'+id,'enemy',{ref:id,name:e.name,element:EEL[id]||e.element||'earth',rarity:RR[rank],type:e.captain?'หัวหน้า':e.keepAway?'รักษาระยะ':e.ranged>e.melee?'ยิงไกล':'ประชิด',range:e.rangedReach||1,maxLevel:1,effects:[e.captain?'ล้มตัวนี้แล้วลูกน้องจะแตกหนี':e.keepAway?'ถอยรักษาระยะแล้วยิง':'เข้าประชิดเป้าหมายที่ใกล้ที่สุด']},{rank:RN[rank],area:AD?.AREAS?.[e.area]?.name||'ทุกที่',hp:e.hp,atk:e.melee,ranged:e.ranged,move:e.move,speed:e.speed||6,traits:(e.traits||[]).map(x=>TRN[x]).join(' · '),drops:BOSS[id]?.drops||AREA_GOODS[e.area]||(AD?.AREAS?.[e.area]?.goods||[]).map(g=>AD.GOODS[g]?.name).join(' · '),title:BOSS[id]?.title||''});if(BOSS[id]){k.effects=BOSS[id].skills;k.condition='ล้มตัวนี้ ลูกน้องทั้งหมดจะแตกหนี'}if(C?.BOSS_SKILLS?.[id])k.effects=[...(k.effects||[]),'✦ ท่าพิเศษ: '+Object.values(C.BOSS_SKILLS[id]).map(x=>x.name).join(' · ')];k.art.src=e.art?asset(e.art):'';if(!k.art.src&&!e.draw)k.art.src=e.image||'';out.push(k)}
 // equipment
 let W=C?.WEAPONS||{};
 for(let id of ['sword','hammer','knife','spear','rapier','staff','bow','axe','tome'])if(W[id]){let w=W[id],k=mk('e-'+id,'equip',{ref:id,name:w.name,element:C.WEAPON_ELEMENT?.[id]||'fire',type:'อาวุธ',range:w.range,cost:{energy:w.stamina,minutes:0},main:{value:String(w.damage),label:'ความเสียหาย'},effects:[C.WEAPON_TRAITS?.[id]||'ใช้กับไพ่ โจมตี / ท่าพิเศษ']},{atk:w.damage,def:0,price:(typeof RECIPES!=='undefined'&&RECIPES[id]?.sell)||30});k.art.src=window.weaponImg?weaponImg(id):['sword','hammer'].includes(id)?'assets/'+id+'.webp':'';out.push(k)}
 // A separate card face for the father's heirloom; combat remains the knife type.
 {const base=out.find(c=>c.id==='e-knife');if(base){const k=clone(base);Object.assign(k,{id:'oldKnife',ref:'oldKnife',name:'มีดสั้นเก่าของพ่อ'});k.art={...k.art,src:asset('weapon-oldKnife')||'assets/weapons/oldKnife.webp',fit:'contain',x:0,y:0,scale:1,rot:0};out.push(k)}}
 out.push(mk('e-shield','equip',{ref:'shield',name:'โล่ไม้หุ้มเหล็ก',element:'light',type:'โล่',effects:['ไพ่ตั้งรับกันได้ 16 แทน 8']},{atk:0,def:8,price:24}));
 // materials
 const MEL={iron:'earth',coal:'fire',wood:'nature',food:'water'},MT={iron:'โลหะ',coal:'เชื้อเพลิง',wood:'ไม้',food:'อาหาร'},MC={iron:'ดาบ ค้อน',coal:'ดาบ ค้อน (เชื้อเพลิง)',wood:'ด้ามค้อน',food:'พักกินอาหาร'};
 if(typeof MATERIALS!=='undefined')for(let [id,m] of Object.entries(MATERIALS)){let k=mk('mt-'+id,'material',{ref:id,name:m.name,element:MEL[id]||'earth',type:MT[id]||'อื่นๆ',maxLevel:1,effects:['ใช้ทำ: '+(MC[id]||'-')]},{craft:MC[id]||'',price:m.price});k.art.src='assets/item-'+id+'.webp';out.push(k)}
 return out.map(upgradeUnitCardArt)}
// ---------------- store ----------------
let store=null,curId=null;
const grp=c=>templateKey(c||cur());
const tpl=c=>store.templates[grp(c)];
// Retire the old Life/Combat display field, including saved/imported layouts.
function retireUsageField(d){
 for(let T of Object.values(d.templates||{})){
  const zone=T.items?.context?.zone;
  if(zone&&zone!=='art'&&T.zones?.[zone]&&!Object.entries(T.items).some(([k,it])=>k!=='context'&&it.show!==false&&it.zone===zone)){
   if(DEFAULT_ZONES[zone])T.zones[zone].hide=true;
   else delete T.zones[zone];
  }
  if(T.items)delete T.items.context;
 }
 for(let c of Array.isArray(d.cards)?d.cards:Object.values(d.cards||{}))delete c.context;
}
function migrate(){
 retireUsageField(store);
 // v19: no dot separator in the play-card middle bar (user request) — once; the field can still be set again
 if(!store.sepFix19&&store.templates?.play?.zones?.middle){let z=store.templates.play.zones.middle;if(String(z.sep||'').trim()==='·')z.sep='';store.sepFix19=true}
 if(store.version===1){let old=store.template||{},T=DEFAULT_TEMPLATES();store.frame=old.frame||FRAME;if(old.zones)T.play.zones=old.zones;if(old.items)T.play.items=old.items;store.templates=T;delete store.template;
  // life cards are gone; old seed ids were renamed (t-/c-/i- → a-/c-/mt-), so drop the old seeds and keep hand-made cards
  for(let [id,c] of Object.entries(store.cards)){if(c.family==='village'||/^(t|c|i|v)-/.test(id)&&c.family!=='custom'){delete store.cards[id];continue}if(c.family==='custom'||c.family==='combat'||c.family==='tactic')c.family='action';if(c.family==='item')c.family='material';c.attr||={}}
  store.version=2}
 store.frame||=FRAME;store.templates||=DEFAULT_TEMPLATES();let D=DEFAULT_TEMPLATES();
 // v13: unit / enemy / boss move to the new framed layout once (old layout of those 3 is replaced)
 for(let g of ['unit','enemy','boss']){let T0=store.templates[g];if(T0&&!T0.framed)store.templates[g]=D[g];else if(T0&&T0.framed<19){for(let [k,z] of Object.entries(D[g].zones))T0.zones[k]=clone(z);T0.framed=19}} // v19: new frame shape → zones move once (items and custom zones are kept)
 for(let [g,def] of Object.entries(D)){let T=store.templates[g]||=def;T.zones||={};T.items||={};
  for(let [k,z] of Object.entries(def.framed?def.zones:DEFAULT_ZONES))T.zones[k]={...clone(z),...(T.zones[k]||{})};
  for(let z of Object.values(T.zones))if(z.dir===undefined&&z!==T.zones.art){z.dir='row';z.justify??='center';z.valign??='center';z.fs??=4}
  for(let [k,it] of Object.entries(def.items))T.items[k]={...clone(it),...(T.items[k]||{})};
  for(let it of Object.values(T.items))if(it.zone&&!T.zones[it.zone])it.zone=''}
 {let h=store.cards['u-hero'];if(h&&/ช่าง|นักตีดาบ/.test(h.name||'')){h.name=(typeof heroName==='function'?heroName():'นักผจญภัย');if(h.art?.src==='assets/hero.webp')h.art.src='assets/adventurer-sword-idle.webp';h.effects=['ตัวเอก · สลบแล้วช่วยฟื้นได้ภายใน 3 CT','ใช้อาวุธตามที่สวมใส่']}}
 for(let c of Object.values(store.cards)){upgradeUnitCardArt(c);c.attr||={};if(!FAMILIES[c.family])c.family='action'}
 store.symbols||={};for(let [k,s] of Object.entries(DEFAULT_SYMBOLS)){let o=store.symbols[k];if(!o)store.symbols[k]=clone(s);else if(!o.src&&!o.data&&!o.useBuiltin&&s.src)o.src=s.src}}
// v19: card-design.js (window.CARD_DESIGN) is the permanent design; this browser's edits (localStorage) sit on top of it
function fromDesign(D){let cards={},order=[];for(let c of D.cards||[]){cards[c.id]=clone(c);order.push(c.id)}
 let symbols=Object.fromEntries(Object.entries(D.symbols||{}).map(([k,s2])=>{let o=clone(s2);delete o.svg;return [k,o]}));
 return {version:2,frame:D.frame||FRAME,templates:clone(D.templates),rarities:clone(D.rarities||DEFAULT_RARITIES),symbols,cards,order,sepFix19:true,fromDesign:D.exportedAt,...(D.face?{face:D.face}:{})}}
function load(){try{store=JSON.parse(localStorage.getItem(KEY))}catch(e){store=null}
 if(!store&&window.CARD_DESIGN?.templates)store=fromDesign(window.CARD_DESIGN);
 if(!store||![1,2].includes(store.version))store={version:2,frame:FRAME,templates:DEFAULT_TEMPLATES(),rarities:clone(DEFAULT_RARITIES),cards:{},order:[]};
 migrate();for(const id of ['a-armor-burn','a-hammer-strike','a-water-ball'])delete store.cards[id];for(let c of gameCards()){
  const old=store.cards[c.id];
  // Adopt the new story-item art only when the player still has its shipped fallback.
  const fallback={'c-mayBread':'bread','g-glowCrystal':'crystalShard'}[c.id];
  if(c.id==='c-momWater'&&old?.art&&!old.art.data&&['assets/cards/item/momWater.webp','assets/cards/item/tonic.webp'].includes(old.art.src))old.art.src=c.art.src;
  if(fallback&&old?.art&&!old.art.data&&old.art.src==='assets/cards/item/'+fallback+'.webp')old.art.src=c.art.src;
  if(!old){store.cards[c.id]=c;store.order.push(c.id)}
  // v16: adopt newly installed art only for untouched empty defaults.
  // Preserve uploaded art, custom image paths and all card/gameplay edits.
  else if(c.art?.src&&!old.art?.data&&(!old.art?.src||/^data:image/.test(old.art.src)&&!/^data:image/.test(c.art.src))){
    old.art={...c.art,...old.art,src:c.art.src};
  }
 }
 store.order=store.order.filter(id=>store.cards[id]);if(!store.cards[curId])curId=store.current&&store.cards[store.current]?store.current:store.order[0]}
function persist(){store.current=curId;try{localStorage.setItem(KEY,JSON.stringify(store));return true}catch(e){return false}}
const cur=()=>store.cards[curId];
// ---------------- renderer (reusable) ----------------
function symHTML(key,d,tip){if(key.startsWith('@el:')){let el=key.slice(4);return ELEMENTS[el]?`<span class="g-sym" data-tip="ธาตุ${ELEMENTS[el]}"><img src="${elementFile(el)}" alt=""></span>`:''}
 let s=d.symbols?.[key];if(!s)return '';if(!s.data&&!s.src&&!BUILTIN[key]&&s.fallback&&s.fallback!==key&&d.symbols[s.fallback])return symHTML(s.fallback,d,tip||(s.name+(s.tip?' — '+s.tip:'')));let src=s.data||s.src,body=src?`<img src="${esc(src)}" alt="" draggable="false">`:BUILTIN[key]?`<svg viewBox="0 0 24 24" fill="none">${BUILTIN[key]}</svg>`:esc(s.name.slice(0,1));
 return `<span class="g-sym" data-tip="${esc(tip||(s.name+(s.tip?' — '+s.tip:'')))}">${body}</span>`}
// text → html with {key} tokens and auto-replaced words
function rich(t,d){t=String(t??'');let pairs=[];for(let [k,s] of Object.entries(d.symbols||{}))if(s.auto)for(let w of s.words||[])if(w)pairs.push([w,k]);pairs.sort((a,b)=>b[0].length-a[0].length);
 let re=new RegExp('\\{([\\w-]+)\\}'+(pairs.length?'|('+pairs.map(p=>p[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')':''),'g'),out='',i=0;
 for(let m of t.matchAll(re)){out+=esc(t.slice(i,m.index));i=m.index+m[0].length;if(m[1]){out+=d.symbols?.[m[1]]?symHTML(m[1],d):esc(m[0])}else{let k=pairs.find(p=>p[0]===m[2])[1],s=d.symbols[k];out+=symHTML(k,d)+(s.inline==='icon'?'':esc(m[2]))}}
 return out+esc(t.slice(i))}
function matchSym(v,d){v=String(v).trim();if(!v)return '';let S=Object.entries(d.symbols||{});for(let [k,s] of S)if(s.name===v||(s.words||[]).includes(v)||k===v)return k;for(let [k,s] of S)if(s.name&&s.name.includes(v)&&v.length>=3)return k;return ''}
function itemHTML(k,it,c,d,z){let def=itemDef(k,it);if(!def)return '';let inner='',tip='',r=d.rarities.find(x=>x.key===c.rarity)||d.rarities[0];
 if(k==='elementOrb'){if(!c.element)return '';inner=`<img class="g-orbimg${z.square?' full':''}" src="${elementFile(c.element)}" alt="${ELEMENTS[c.element]}" draggable="false">`;tip='ธาตุ'+ELEMENTS[c.element]}
 else if(k==='rarity'){inner=`<i class="g-dot"></i>${it.mode==='icon'?'':esc(r.name)}`;tip='ความหายาก: '+r.name}
 else if(k==='levelGems'){let lv=lvOf(c),max=Math.max(lv,c.maxLevel||1);inner=`<span class="g-gems">${'◆'.repeat(lv)}${'◇'.repeat(max-lv)}</span>`;tip=`เลเวล ${lv}/${max}`}
 else if(k==='statLine'){let A=c.attr||{},list=STAT_KEYS.filter(([s])=>num(A[s])>0).map(([s,sym,lb])=>[sym,lb,A[s]]);if(c.range&&['unit','enemy','equip'].includes(c.family))list.push(['range','ระยะ',c.range]);if(!list.length)return '';inner=list.map(([sym,lb,v])=>`<span class="g-stat">${it.mode==='text'?esc(lb)+' ':symHTML(sym,d,lb+' '+v)}${esc(v)}</span>`).join('');tip=''}
 else if(def.lines){let ls=(c.effects||[]).filter(x=>String(x).trim());if(!ls.length)return '';inner=ls.map(l=>`<span class="g-ln">${rich(l,d)}</span>`).join('')}
 else{let v=def.get(c);if(v===''||v==null||v===0)return '';v=String(v);
  if(it.mode!=='text'){let mk=it.symMap?.[v],keys=mk&&d.symbols?.[mk]?[mk]:it.sym?[it.sym]:def.sym?[def.sym]:k==='elementName'?['@el:'+c.element]:[];
   if(keys.length){let icons=keys.map(s=>symHTML(s,d,def.label+': '+v)).join('');inner=it.mode==='icon'?icons:icons+' '+esc(v)}
   else{let parts=def.split?v.split(/\s*·\s*/):[v];inner=parts.map(p=>{let s=matchSym(p,d);return s?symHTML(s,d,def.label+': '+p)+(it.mode==='icon'?'':' '+esc(p)):esc(p)}).join(' · ')}}
  else inner=(def.pre?def.pre+' ':'')+(def.rich?rich(v,d):esc(v))}
 let col=z.dir==='col',fs=z.fs||4,st='';
 if(it.size)st+=`font-size:${(it.size/fs).toFixed(3)}em;`;if(it.color)st+=`color:${it.color};`;if(it.bg)st+=`background:${it.bg};`;if(it.bold)st+='font-weight:800;';if(it.italic)st+='font-style:italic;';
 if(it.align)st+=col?`text-align:${it.align};align-self:${{left:'flex-start',center:'center',right:'flex-end'}[it.align]};`:{left:'margin-right:auto;',center:'margin-inline:auto;',right:'margin-left:auto;'}[it.align];
 if(it.push)st+=col?'margin-top:auto;':'margin-left:auto;';
 return `<span class="g-it g-it-${k}${it.bg?' g-pill':''}${it.mini?' on-mini':''}" data-item="${k}"${tip?` data-tip="${esc(tip)}"`:''} style="${st}">${inner}</span>`}
function cardHTML(c,d,opt={}){if(window.CardFace&&d?.face!=='silver'){upgradeUnitCardArt(c);return CardFace.html(c,opt)}upgradeUnitCardArt(c);retireUsageField(d);let TP=d.templates?.[templateKey(c)]||d.templates?.[GROUP_OF[c.family]||'play']||d.template,Z=TP.zones,I=TP.items||DEFAULT_ITEMS,r=d.rarities.find(x=>x.key===c.rarity)||d.rarities[0],a=c.art||{},src=a.data||a.src||opt.fallbackArt,tk=templateKey(c),rf=frameFor(c,tk)&&TP.framed?frameFor(c,tk):'',frame=rf||d.frame||d.template?.frame||FRAME;
 const box=(k,p)=>`left:${p.x}%;top:${p.y}%;width:${p.w}%;height:${p.square?p.w*RATIO:p.h}%;`;
 const J={start:'flex-start',center:'center',end:'flex-end',between:'space-between'},TA={start:'left',center:'center',end:'right',between:'center'};
 let zones=Object.entries(Z).filter(([k])=>k!=='art').map(([k,z])=>{let items=Object.entries(I).filter(([,it])=>it.show!==false&&it.zone===k&&(!opt.mini||it.mini)).sort((a,b)=>a[1].order-b[1].order),groups=[];
  for(let [ik,it] of items){let h=itemHTML(ik,it,c,d,z);if(!h)continue;if(it.join&&groups.length)groups.at(-1).push(h);else groups.push([h])}
  let col=z.dir==='col',body=groups.map(g=>g.length>1?`<span class="g-line">${g.join(' ')}</span>`:g[0]).join(z.sep?`<span class="g-sep">${esc(z.sep)}</span>`:'');
  let st=box(k,z)+`font-size:${z.fs||4}cqw;flex-direction:${col?'column':'row'};justify-content:${col?J[z.valign||'start']:J[z.justify||'center']};align-items:${col?'stretch':J[z.valign||'center']};text-align:${col?TA[z.justify||'center']:'center'};gap:${z.gap??.8}cqw;${z.bg?`background:${z.bg};border-radius:2cqw;`:''}`;
  let sel=opt.zones&&opt.sel===k;
  return `<div class="g-zone ${col?'gz-col':'gz-row'}${sel?' sel':''}${body?'':' g-empty'}" data-zone="${k}" ${z.hide?'data-hide':''} style="${st}">${body}${sel?'<span class="g-handle" data-handle></span>':''}</div>`}).join('');
 let img=src?`<img src="${esc(src)}" alt="" draggable="false" style="object-fit:${a.fit||(['enemy','unit'].includes(c.family)?'contain':'cover')};transform:translate(-50%,-50%) translate(${num(a.x)}%,${num(a.y)}%) rotate(${num(a.rot)}deg) scale(${(a.scale||1)*(a.flipX?-1:1)},${a.scale||1})">`:`<div class="g-noart">${c.element?`<img src="${elementFile(c.element)}" alt="">`:'✦'}</div>`;
 let style=`--g-tint:${r.color};--g-tint-a:${rf?0:r.strength};--g-bg:${FAMILY_BG[c.family]||'#444'};--g-accent:${ELEMENT_COLOR[c.element]||'#a98'};--g-gem:${r.strength?r.color:'#7d2f14'}`;
 return `<div class="gcard${opt.mini?' mini':''}${opt.zones?' edit-zones':''}${opt.art?' edit-art':''}${opt.items?' edit-items':''}" style="${style}" data-card="${esc(c.id)}">
 <div class="g-artbox${opt.sel==='art'&&opt.zones?' sel':''}" data-zone="art" style="${box('art',Z.art)}">${img}${opt.sel==='art'&&opt.zones?'<span class="g-handle" data-handle></span>':''}</div>
 <img class="g-frame" src="${esc(frame)}" alt="" draggable="false"><div class="g-tint" style="-webkit-mask-image:url('${esc(frame)}');mask-image:url('${esc(frame)}')"></div>${zones}</div>`}
// shrink text that does not fit its zone
function fit(root){if(window.CardFace)CardFace.fit(root);root.querySelectorAll('.g-zone').forEach(el=>{if(!el.offsetParent||el.dataset.zone==='orb')return;let f=parseFloat(getComputedStyle(el).fontSize),n=0;while((el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1)&&f>4&&n++<45){f*=.93;el.style.fontSize=f+'px'}})}
// one floating tooltip for every [data-tip] (symbols, rarity, orb…) — usable in the game too
let tipEl=null;function bindTips(){if(tipEl)return;tipEl=document.createElement('div');tipEl.id='gTip';tipEl.hidden=true;document.body.appendChild(tipEl);
 document.addEventListener('pointerover',e=>{let t=e.target.closest?.('.gcard [data-tip]');if(!t||t.closest('.edit-items')){tipEl.hidden=true;return}let r=t.getBoundingClientRect();tipEl.textContent=t.dataset.tip;tipEl.hidden=false;let w=tipEl.offsetWidth;tipEl.style.left=Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2))+'px';tipEl.style.top=Math.max(6,r.top-tipEl.offsetHeight-6)+'px'});
 document.addEventListener('pointerdown',()=>{if(tipEl)tipEl.hidden=true})}
function exportCard(c){let o=clone(c);delete o.context;if(o.art?.data){delete o.art.data;o.art.src=o.art.src||'assets/cards/art/'+o.id+'.webp'}o.effects=(o.effects||[]).filter(x=>String(x).trim());return o}
function exportSymbols(){return Object.fromEntries(Object.entries(store.symbols).map(([k,s])=>{let o=clone(s);if(o.data){delete o.data;o.src='assets/cards/symbols/'+k+'.webp'}if(!o.src&&BUILTIN[k])o.svg=`<svg viewBox="0 0 24 24" fill="none">${BUILTIN[k]}</svg>`;return [k,o]}))}
function design(){retireUsageField(store);return {format:'card-design',version:2,exportedAt:new Date().toISOString(),size:[750,1101],...(store.face?{face:store.face}:{}),frame:store.frame,groups:GROUPS,templateInfo:TEMPLATES,templateRule:'enemy + attr.rank หัวหน้า → boss; enemy → enemy; อื่นๆ ตามกลุ่ม',fields:FIELDS,templates:store.templates,itemLabels:Object.fromEntries(Object.entries(ITEMS).map(([k,v])=>[k,v.label])),symbols:exportSymbols(),elements:Object.fromEntries(Object.entries(ELEMENTS).map(([k,n])=>[k,{name:n,orb:elementFile(k),color:ELEMENT_COLOR[k]}])),families:FAMILIES,rarities:store.rarities,cards:store.order.map(id=>exportCard(store.cards[id]))}}
const jsText=()=>'// Exported from the card studio — permanent card design data.\nwindow.CARD_DESIGN='+JSON.stringify(design(),null,1)+';\n';
// files the card tab pushes: the design + pictures uploaded in this browser
function exportFiles(){let files=[{name:'card-design.json',data:JSON.stringify(design(),null,1)},{name:'card-design.js',data:jsText()}];
 for(let id of store.order){let k=store.cards[id];if(k.art?.data)files.push({name:exportCard(k).art.src,data:dataBytes(k.art.data)})}
 for(let [k,s2] of Object.entries(store.symbols))if(s2.data)files.push({name:'assets/cards/symbols/'+k+'.webp',data:dataBytes(s2.data)});
 return files}
const dataBytes=u=>{let s=atob(u.split(',')[1]),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b};
function cardById(id){if(!store)load();return store.cards[id]||null}
/* v98.1482 · §65: what the forge did to a combat card (★ stars · imbued element · chip) as a small badge strip on the card face in the game (deck list · battle hand · card shop · forge) — reads js/card-forge.js; the design table (cardHTML) never shows it */
function forgeBadge(id,opt){if(opt.forge===false||!/^a-/.test(id))return'';const F=window.CardForge;if(!F)return'';const k=id.slice(2);let s=1,e=null,m=null;try{s=F.starsOf(k)||1;e=F.imbuedOf(k);m=F.modOf(k)}catch(x){return''}if(s<2&&!e&&!m)return'';
 const E=e&&window.ElementWheel?.info?.(e),M=m&&F.MODS?.[m],tip=[s>1?'★'+s:'',E?'ธาตุ '+E.th:'',M?'ชิป '+M.name:''].filter(Boolean).join(' · ');
 const pill=(t,bg,col)=>`<span style="display:inline-flex;align-items:center;justify-content:center;min-width:7cqw;height:7.4cqw;padding:0 1.6cqw;border-radius:4cqw;background:${bg};color:${col};border:.5cqw solid #f5d98a;box-shadow:0 .6cqw 1.4cqw #0009;font-weight:700;line-height:1">${t}</span>`;
 return `<div class="g-forge" data-tip="${esc(tip)}" title="${esc(tip)}" style="position:absolute;left:5cqw;top:15cqw;z-index:6;display:flex;flex-direction:column;align-items:flex-start;gap:1.2cqw;font-size:5cqw;pointer-events:auto">${s>1?pill('★'+s,'#3a2608','#ffd96a'):''}${E?pill(E.icon,E.col+'ee','#1b1408'):''}${M?pill(M.icon,'#2b2340','#f1e6ff'):''}</div>`}
function renderCard(id,opt={}){let c=cardById(id);if(!c)return'';let h=cardHTML(c,store,opt),b=forgeBadge(id,opt);return b?h.replace(/<\/div>\s*$/,b+'</div>'):h}
/* the card tab works on the store itself: data() → the store · save() → keeps it in this browser (false = browser storage full) · shipped(id) → the card as it is in card-design.js / the game data */
const need=()=>{if(!store)load();return store};
function shipped(id){let c=(window.CARD_DESIGN?.cards||[]).find(x=>x.id===id)||gameCards().find(x=>x.id===id);return c?upgradeUnitCardArt(clone(c)):null}
window.CardStudio={exportFiles:()=>{need();return exportFiles()},cardHTML,fit,bindTips,ELEMENTS,FAMILIES,FAMILY_ICON,FIELDS,BUILTIN,cardById,renderCard,design:()=>{need();return design()},data:need,save:()=>{need();return persist()},replace:s=>{store=s;migrate();return persist()},shipped};
})();
