/* Town navigation: market, forge and home open a walkable 2.5D sub-map (village-place.html); stations run the game's own place actions.
   v94: every other place (inn, temple, healer, shop, villagers' houses …) opens its living interior (place-interior.html) in the same place frame;
   "ผจญภัย" and the village exits open the world map (world-map.html) inside the town frame — the old area adventure is archived. */
(function(){'use strict';
const host=document.createElement('section');host.id='villageTownLayer';host.setAttribute('aria-label','หมู่บ้าน');host.style.cssText='position:fixed;inset:0;z-index:200;background:#718568';
function makeFrame(title,src){const f=document.createElement('iframe');f.title=title;f.style.cssText='width:100%;height:100%;border:0';f.allow='fullscreen';if(src)f.src=src;host.appendChild(f);return f}
const deferTown=!!window.TitleScreen?.active&&!window.TitleScreen?.newGame&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
/* v98.181 · iframe pages are addressed with the GAME version, not a fixed number: a fixed ?v let browsers keep an old village-town.html (HTTP cache) after a release, so new scripts/fixes in it never arrived */
const GV=(()=>{try{return (window.GAME_VERSION||{}).v||''}catch{return ''}})();
const frame=makeFrame('หมู่บ้าน 2.5D',deferTown?'':'village-town.html?v='+(GV||'97.17')),marketFrame=makeFrame('สถานที่ 2.5D');let placeId='',placeAct='';marketFrame.hidden=true;document.body.appendChild(host);
const back=document.createElement('button');back.id='townReturn';back.textContent='← กลับแผนที่หมู่บ้าน';back.style.cssText='position:fixed;left:20px;top:78px;z-index:201;padding:10px 16px;border-radius:10px;background:#213b2df0;color:#fff0c7;border:1px solid #b6c48e';back.hidden=true;back.onclick=()=>openTown();document.body.append(back);
let ready=false,marketReady=false,initialized=false,lastStamp='',lastMotion='',inside=false,marketOpen=false,lastVisible='';
// Cover the iframe before navigation, including the gap before its own scripts run.
const loading=window.StdLoader?window.StdLoader.make({title:'กำลังเตรียมสถานที่',step:'กำลังเปิดหน้าบันทึกการเดินทาง',absolute:true}):document.createElement('div');loading.hidden=true;host.appendChild(loading);   /* v98.1108 · the standard loading screen (js/game-loader.js) */
let loadTimer=0;(loading.querySelector('.gl-retry')||{}).onclick=()=>{if(marketOpen){marketReady=false;failed3d='';marketFrame.src=marketFrame.src;sync()}};
let loadingWait=false,loadEndToken=0,loadVal=0,loadShown=0,loadStart=0,loadTick=0;
/* v98.1234 · the sub-map loading bar SHOWS PROGRESS (same bar as the standard loader) instead of the sliding "working" bar: the place page reports how many of its pictures are decoded (img-gate.js → 'loadprogress'); before it reports (the page itself is still arriving) the bar creeps up to ~30 % on its own, so it never stands still. It never goes backwards and stays under 97 % until the place says it is ready. */
function paintLoad(){const f=Math.max(loadVal*.95,.3*(1-Math.exp(-(performance.now()-loadStart)/2200)));loadShown=Math.max(loadShown,f);window.StdLoader?.progress(loading,Math.min(.97,loadShown))}
function stopLoadTick(){clearInterval(loadTick);loadTick=0}
let failed3d='';   /* v98.1595 · the address of the place whose 3D could not be loaded: its own page says so (js/only-3d.js), so the cover is lifted */
function syncLoading(){
 const wait=marketOpen&&!marketReady&&failed3d!==marketFrame.src;if(wait===loadingWait)return;loadingWait=wait;const token=++loadEndToken;clearTimeout(loadTimer);
 const rb=loading.querySelector('.gl-retry');if(rb)rb.hidden=true;
 if(wait){loading.hidden=false;document.body.classList.toggle('scene-loading',true);window.MipLoader?.still(loading,false);
  loadVal=0;loadShown=0;loadStart=performance.now();stopLoadTick();paintLoad();loadTick=setInterval(paintLoad,120);const sp=loading.querySelector('.gl-step');if(sp)sp.textContent='กำลังเปิดหน้าบันทึกการเดินทาง';loadTimer=setTimeout(()=>{if(sp)sp.textContent='กำลังรอภาพของสถานที่…';if(rb)rb.hidden=false},15000);
 }else{stopLoadTick();const end=()=>{if(token!==loadEndToken)return;loading.hidden=true;document.body.classList.toggle('scene-loading',false)};
  if(!marketOpen||loading.hidden){window.MipLoader?.still(loading,false);end()}
  else{window.StdLoader?.progress(loading,1);Promise.resolve(window.StdLoader?.finish(loading)||window.MipLoader?.still(loading,true)).then(()=>setTimeout(end,350))}
 }
}

function post(f,data){f.contentWindow?.postMessage({source:'project-a-game',...data},'*')}
function send(data){if(ready)post(frame,data)}
let townWalk=null;   /* v98.1283 · TODO §48.5: a walkable world town (js/town-walk-maps.js) opened from the world map's town menu — {town,res,actions} */
function stateData(){return{location:s.village.location,name:heroName(),day:s.day,minutes:s.minutes,hp:s.hp,stamina:s.stamina,coins:s.village.coins,message:s.log,exits:Object.entries(window.ADVENTURE_DATA.AREAS).map(([id,a])=>({id,name:a.name,exit:a.exit})),actions:townWalk?townWalk.actions:placeActions().map(a=>({id:a.id,name:a.name,cost:a.cost,effect:a.effect,reason:a.reason||(window.Story?.actionLock?.(a.id)?'ยังไม่ถึงเวลา · ทำเควสตรงหน้าก่อน':''),with:a.with}))}}
function modalOpen(){return !!document.querySelector('dialog[open]')}
function activeHide(){return !!window.TitleScreen?.active||inside||s.mode==='battle'||!!window.Adventure?.state()||!$('tacticsLayer').hidden}
/* v98.198 · keyboard focus follows the visible frame: after entering/leaving a place the iframe that is now on screen was never focused (the key presses went to the hidden one or the parent), so WASD/arrows did nothing until the player clicked */
let lastFocusKey='';
/* v98.1414 · the quest announcement (js/quest-announcement.js · listens on window) and a cutscene (js/story-fx.js · listens on document) own the keyboard of THIS page: the frame must not take the focus while one is up — it did (250 ms after the change), so Enter / Space / Esc went into the village iframe and the scene did not move on until a mouse click (Master Audit ข้อ 5/14 · tools/test-cutscene-keys.cjs) */
/* v98.1417 · same for the other windows of THIS page that read Enter / Space / Esc themselves: the item / card window (#itemGet · js/item-get.js), the card reveal (.ck-reveal · js/starter-kit.js) and victory / defeat (#vsv · js/victory-screen.js) — found by tools/e2e-chaos.cjs key-mash: keys 3 → E → Space opened #itemGet with the focus in the village, and only a mouse click could close it */
const KEY_OVERLAYS='#itemGet,.ck-reveal,#vsv,#gameDialog';   /* v98.1418 · + the game's confirm / alert window (js/game-dialog.js): its Enter / Esc were going into the village */
function overlayUp(){return !!document.querySelector(KEY_OVERLAYS)}
function keyOwner(){return document.body.classList.contains('quest-announcement-open')||!!window.Cutscene?.isPlaying?.()||overlayUp()}
function focusKey(){return JSON.stringify([!host.hidden,marketOpen,placeId,ready,marketReady,modalOpen(),document.body.classList.contains('quest-announcement-open'),!!window.Cutscene?.isPlaying?.(),overlayUp()])}   /* both, apart: the announcement closing during a scene puts the old focus back (maybe this frame) → refocus check */
function focusActive(force){if(host.hidden||modalOpen())return;if(keyOwner()){const a=document.activeElement;if(a&&a.tagName==='IFRAME'){try{a.blur();window.focus()}catch{}}return}const f=marketOpen?marketFrame:frame;try{if(document.activeElement&&document.activeElement!==document.body&&document.activeElement!==f)document.activeElement.blur?.();f.contentWindow?.focus()}catch{}}
/* v98.240 · safety net for the scene change: if a key press still lands on the page itself (focus was never moved into the iframe that is on screen, or was lost when it reloaded) it is handed to that iframe and the iframe is focused — no click on the screen needed */
for(const type of ['keydown','keyup'])document.addEventListener(type,e=>{
 if(!e.isTrusted||host.hidden||modalOpen()||keyOwner()||e.defaultPrevented)return;
 const tg=e.target;if(tg&&tg!==document.body&&tg!==document.documentElement)return;
 const f=marketOpen?marketFrame:frame,w=f?.contentWindow;if(!w||f.hidden)return;
 try{focusActive();w.document.dispatchEvent(new w.KeyboardEvent(type,{key:e.key,code:e.code,shiftKey:e.shiftKey,ctrlKey:e.ctrlKey,altKey:e.altKey,metaKey:e.metaKey,repeat:e.repeat,bubbles:true,cancelable:true}));e.preventDefault();e.stopPropagation()}catch{}
},true);
/* v98.1418 · the old forge screen (<main>: hand, recipes, the "เริ่มใหม่ทั้งหมด" button) stays under the village layer and could still take the keyboard focus:
   tools/e2e-chaos.cjs key-mash found Tab → Enter → Enter = reset the whole game (day 40 → 1). While the village covers it, it is inert (no focus, no keys, no clicks). */
const legacyMain=document.querySelector('body > main');
function sync(){host.hidden=activeHide();if(legacyMain)legacyMain.inert=!host.hidden;back.hidden=!inside||s.mode==='battle'||!!window.Adventure?.state()||!$('tacticsLayer').hidden;frame.hidden=marketOpen;marketFrame.hidden=!marketOpen;syncLoading();
 {const fk=focusKey();if(fk!==lastFocusKey){lastFocusKey=fk;setTimeout(focusActive,0);setTimeout(focusActive,250)}}
 const vis=JSON.stringify([!host.hidden,marketOpen,ready,marketReady,modalOpen()]);if(vis!==lastVisible){lastVisible=vis;send({type:'visibility',visible:!host.hidden&&!marketOpen&&!modalOpen()});if(marketReady)post(marketFrame,{type:'visibility',visible:!host.hidden&&marketOpen&&!modalOpen()})}
 const data=stateData(),stamp=JSON.stringify(data);if(stamp!==lastStamp){lastStamp=stamp;send({type:'state',data});if(marketReady)post(marketFrame,{type:'state',data})}
 /* v98.1183 · SELF-HEAL (walk sprite turned female after the goat quest · reload fixed it · cause not reproduced): if the walk frames that are about to be sent belong to the OTHER look, re-apply the chosen look to the table first */
 let motion=HeroMotion.snapshot(TACTICS_SPRITES);if(!motionIsOwn(motion)){try{HeroVariant.apply(HeroVariant.get());motion=HeroMotion.snapshot(TACTICS_SPRITES);console.warn('[hero-motion] walk frames of the other look were on the hero table — chosen look re-applied')}catch(e){}}
 const sig=JSON.stringify(motion);if(sig!==lastMotion){lastMotion=sig;send({type:'motion',data:motion});if(marketReady)post(marketFrame,{type:'motion',data:motion})}
}
/* v98.1283 · the world map asks: show the town as a walkable sub-map; resolves with the option the player picked at a station, or 'leave' at the exit */
/* v98.1375 · TODO 48.15 TB1f step 3: a walkable town opens on the FERNVALE-TYPE map (village-town.html?town=<id> in the place frame), not the sub-map. The page tells us which place the hero reached ('arrive' + the place's anchors); the options of the world map tied to those anchors are offered there. localStorage 'town-walk-legacy'='1' brings the old sub-map back. */
let legacyTown=false;try{legacyTown=!!navigator.webdriver&&localStorage.getItem('town-walk-legacy')==='1'}catch{}
const badTowns=new Set();   /* towns whose Fernvale-type map has an unreachable place with options → old sub-map (set by the page's 'townCheck') */
function walkTown(town,map,actions){return new Promise(res=>{if(townWalk)townWalk.res('leave');const village=!legacyTown&&!badTowns.has(town);townWalk={town,res,actions:Array.isArray(actions)?actions:[],village,map};lastStamp='';
 if(village){const sub='town:'+town;placeAct='town';inside=false;marketOpen=true;if(placeId!==sub&&!placeId.startsWith(sub+'~')){placeId=sub;marketReady=false;marketFrame.src='village-town.html?town='+encodeURIComponent(town)+'&v='+(GV||'95.01')}else if(marketReady){post(marketFrame,{type:'init',data:stateData()});post(marketFrame,{type:'motion',data:HeroMotion.snapshot(TACTICS_SPRITES)})}sync();return}
 enterPlace('town',map);sync()})}
/* the player reached a place of the town map: the options tied to its anchors (a house id 'npc-house1' ↔ anchor list is sent by the page) */
function townArrive(m){const w=townWalk;if(!w)return;const id=String(m.id||'');if(id.startsWith('exit:')){endWalk('leave');return}
 const an=Array.isArray(m.anchors)?m.anchors:[],acts=w.actions.filter(a=>(a.with||[]).some(x=>an.includes(x)));
 post(marketFrame,{type:'place',id,ok:true,message:acts.length?'':'ที่นี่ยังไม่มีกิจกรรม',actions:acts.map(a=>({id:a.id,name:a.name,cost:'',effect:'',reason:a.reason||''}))})}
function endWalk(v){const w=townWalk;townWalk=null;forgetFailed();if(v==='leave'&&w&&placeId.startsWith('town:'+w.town+'~'))placeId='';/* v98.1484 · TB3: an option used in a district comes back to that district; leaving the town → the next visit starts at the main district */marketOpen=false;inside=false;lastStamp='';sync();send({type:'focus'});w?.res(v)}
function forgetFailed(){if(failed3d){failed3d='';placeId='';marketReady=false}}   /* a place that could not be loaded is loaded anew the next time */
function openTown(){if(townWalk){endWalk('leave');return}if(busy||s.mode==='battle')return;forgetFailed();if(inside||marketOpen){const why=window.Story?.homeLock?.();if(why){villageDialog('ยังออกไปไม่ได้','<p>'+why.replace(/[<>&]/g,'')+'</p>');return}}   /* v98.605 · day-1 evening: no going out until bed */
inside=false;marketOpen=false;if($('panel').open)$('panel').close();send({type:'return'});sync();send({type:'focus'})}
/* a villager's home is a 3D room (village-place.html kind=house) while its owner is in; otherwise the door page answers that nobody is home. May's house is the bakery, not a home room. Test browsers that do not ask for 3D keep the door page. */
function homeRoom(id){const L=window.VillageLife,o=L?.HOUSE_OF?.[id];if(!o||o==='may'||navigator.webdriver&&localStorage.getItem('fernvale-view-v1')!=='3d')return '';let away=null;try{const M=window.Mind||frame.contentWindow.Mind;if(M)away=x=>M.away(x)}catch{}return L.isHome(o,away)?o:''}
let homeOwner='';
function enterPlace(id,map,interior){const sub=interior?'in:'+id:map||id,home=interior?homeRoom(id):'';placeAct=id;inside=false;marketOpen=true;if(placeId!==sub||homeOwner!==home){placeId=sub;homeOwner=home;marketReady=false;marketFrame.src=home?'village-place.html?v='+(GV||'95.01')+'&place='+encodeURIComponent(id)+'&kind=house&owner='+home+'&name='+encodeURIComponent(interior):interior?'place-interior.html?embed=1&v='+(GV||'95.01')+'&place='+encodeURIComponent(id)+'&name='+encodeURIComponent(interior):'village-place.html?v='+(GV||'95.01')+'&place='+encodeURIComponent(sub)+(map?'&kind='+id:'')}else if(marketReady){post(marketFrame,{type:'init',data:stateData()});post(marketFrame,{type:'motion',data:HeroMotion.snapshot(TACTICS_SPRITES)})}lastStamp='';sync()}
renderMap=function(edit){openTown();if(edit)send({type:'edit'})};window.openMapEditor=function(){renderMap(true)};
villageTravel=function(id){if(['home','forge','market'].includes(id)){openTown();send({type:'walk',id})}};
const oldRender=render;render=function(){const r=oldRender.apply(this,arguments);sync();return r};
const CORE=['market','forge','home','guild'];   /* v98.585 · + guild */
function arrived(id,map,info={}){if(id.startsWith('exit:')){openWorld();return}if(busy||devActive||s.mode==='battle'){send({type:'place',id,ok:false,message:'รอให้กิจกรรมปัจจุบันเสร็จก่อน',actions:[]});return}
 // v94: the hero's own house (an editor place) is home; editor houses with an empty sub-map and every non-core place open the living interior
 if(info.name&&/บ้านของเรา|บ้านเรา/.test(info.name))id='home';
 if(info.placeId==='custom-mvq8veu1'&&!(placeMaps()[map]?.stations||[]).length){id='guild';map=''}   /* v98.1587: the guild building (an editor place with an empty map) opens the guild hall: desks with staff, 3D */
 {const why=window.Story?.placeLock?.([id,info.placeId],info.name);if(why){if(!window.Story?.sibBlock?.(why))villageDialog('ยังไม่ถึงเวลา','<p>'+why.replace(/[<>&]/g,'')+'</p>');send({type:'place',id,ok:false,message:'',actions:[]});return}}
 if(id==='inn'||id==='temple'||id==='shop'){enterPlace(id,'');sync();return}   /* v98.1589: the inn's common room, v98.1594: the temple, v98.1596: the item shop are walkable sub-maps (3D) that run their own services, cost no time at the door and stay open at night */
 const real=info.placeId||id,emptyMap=map&&!(placeMaps()[map]?.stations||[]).length;
 if(!CORE.includes(id)||(info.custom&&emptyMap&&id!=='home')){if(id==='square'||real==='square'){send({type:'place',id,ok:false,message:'ลานกลางหมู่บ้าน',actions:[]});return}enterPlace(real,'',info.name||real);sync();return}
 if(!PLACES[id]){send({type:'place',id,ok:false,message:'สถานที่นี้เตรียมไว้ ยังไม่เปิดกิจกรรม',actions:[]});return}
 if(id==='guild'&&s.village.location!=='guild'){s.village.location='guild';save()}   /* its door costs no time and is open at night, as before: people sit here until 23:00 */
 const result=id===s.village.location?{ok:true}:travel(id);if(!result.ok){send({type:'place',id,ok:false,message:result.reason,actions:[]});return}
 if(id==='guild')setTimeout(()=>{try{window.Story?.guildFirst?.()}catch(e){}},1600);   /* v98.585 · the registrar's first talk, once */
 if(CORE.includes(id)){render();/* v95.30: the hero's house uses its own sub-map when one has been built in the editor (with home services), else the built-in home */ enterPlace(id,info.name&&/บ้านของเรา|บ้านเรา/.test(info.name)?(map&&!emptyMap?map:''):map);return}
 inside=true;marketOpen=false;closeCardFocus();hideEntityPeek();render();applySceneLayout(true);sync();
}
function menu(k){if(busy)return;{const why=window.Story?.menuLock?.(k);if(why){window.Story.sibBlock?.(why);return}}   /* v98.1118 · prologue: a menu not taught yet stays shut */if(k==='journal'){window.VillageJournal?.open?.();return}if(['bag','character','editor'].includes(k))openPanel(k);else if(k==='deck'||k==='upgrade')openPanel('tdeck');else if(k==='settings')openSettings();else if(k==='activities')arrived(s.village.location);else if(k==='adventure'){if($('panel').open)$('panel').close();openWorld()}else if(k==='training')openTactical()}
window.addEventListener('message',e=>{const m=e.data;if(m?.source==='project-a-3d'){if(e.source===marketFrame.contentWindow&&m.type==='failed3d'){failed3d=marketFrame.src;syncLoading()}return}if(e.source===frame.contentWindow&&m?.source==='project-a-town'){
 if(m.type==='ready'){ready=true;initialized=true;send({type:'init',data:stateData()});send({type:'motion',data:HeroMotion.snapshot(TACTICS_SPRITES)});lastStamp='';sync()}
 else if(m.type==='arrive'&&typeof m.id==='string')arrived(m.id,typeof m.map==='string'?m.map:'',{placeId:typeof m.placeId==='string'?m.placeId:'',name:typeof m.name==='string'?m.name:'',custom:!!m.custom});
 else if(m.type==='menu')menu(m.id);
 }else if(townWalk?.village&&e.source===marketFrame.contentWindow&&m?.source==='project-a-town'){
 if(m.type==='ready'){marketReady=true;post(marketFrame,{type:'init',data:stateData()});post(marketFrame,{type:'motion',data:HeroMotion.snapshot(TACTICS_SPRITES)});lastStamp='';sync()}
 else if(m.type==='townCheck'){if(Array.isArray(m.bad)&&m.bad.length&&townWalk){console.warn('[town] unreachable places on the Fernvale-type map, using the sub-map:',townWalk.town,m.bad);badTowns.add(townWalk.town);townWalk.village=false;enterPlace('town',townWalk.map);sync()}}
 else if(m.type==='arrive')townArrive(m);
 else if(m.type==='district'&&typeof m.src==='string'&&m.town===townWalk.town&&/^village-town\.html\?town=[a-z0-9_-]+(&[a-z]+=[a-z0-9_.%-]*)*$/i.test(m.src)){placeId='town:'+townWalk.town+'~'+String(m.district||'');marketReady=false;marketFrame.src=m.src.replace(/&v=[^&]*/g,'')+'&v='+(GV||'95.01');sync()}   /* v98.1484 · TB3: a district gate → that district's map (options used there come back to it · leaving the town resets: endWalk) */
 else if(m.type==='action'&&typeof m.id==='string')endWalk(m.id);
 else if(m.type==='menu')menu(m.id);
 }else if(e.source===marketFrame.contentWindow&&m?.source==='project-a-place'){
 if(m.type==='ready'){if(m.place&&m.place!==placeId.replace(/^in:/,''))return;marketReady=true;post(marketFrame,{type:'init',data:stateData()});post(marketFrame,{type:'motion',data:HeroMotion.snapshot(TACTICS_SPRITES)});sync()}
 else if(m.type==='loadprogress'&&typeof m.value==='number'){if(m.place&&m.place!==placeId.replace(/^in:/,''))return;loadVal=Math.max(loadVal,Math.min(1,m.value/100));if(loadingWait)paintLoad()}
 else if(townWalk&&(m.type==='leave'||m.type==='action')){if(m.type==='leave')endWalk('leave');else if(typeof m.id==='string')endWalk(m.id)}   /* v98.1283 · walkable town → back to the world map with the choice */
 else if(m.type==='leave'&&marketOpen&&!busy)openTown();
 else if(m.type==='action'&&marketOpen&&!busy&&s.mode!=='battle'&&(s.village.location===placeAct||placeId.startsWith('in:'))&&typeof m.id==='string'&&!(()=>{const why=window.Story?.actionLock?.(m.id);if(why){window.Story.sibBlock?.(why);return true}return false})())Promise.resolve(runPlaceAction(m.id)).then(()=>{lastStamp='';sync()});
 else if(m.type==='menu')menu(m.id);
 }});
/* v94: the old area adventure (adventure.js node maps) is archived — leaving the village always opens the world map in the town frame */
function openWorld(){if(busy||s.mode==='battle')return;/* v97.16: the prologue decides when the world map opens */const lock=window.Story?.lock?.();if(lock){if(!window.Story?.sibBlock?.(lock))villageDialog('ยังไม่ถึงเวลา','<p>'+lock.replace(/[<>&]/g,'')+'</p>');return}let reason=s.hp<20?'HP ต่ำกว่า 20 พักก่อน':'';{const IJ=window.Injury,G0=window.WorldState?.game?.()||s;if(!reason&&IJ&&(!IJ.canFight(G0,'hero')||!IJ.canTravel(G0,'hero')))reason='ตัวเอกบาดเจ็บหนัก ('+IJ.describe(G0,'hero')+') ต้องพักฟื้นที่โรงพยาบาลก่อน'}if(reason){villageDialog('ยังออกเดินทางไม่ได้','<p>'+reason+'</p>');return}if($('panel').open)$('panel').close();openTown();ready=false;frame.src='world-map.html';sync()}
function openInterior(id,name){if(busy||s.mode==='battle')return;if($('panel').open)$('panel').close();openTown();enterPlace(id,'',name||id);sync()}
function motionIsOwn(m){try{const v=window.HeroVariant?.get?.(),bad=v==='male'?'hero-female':v==='female'?'hero-male':null;if(!bad||!m?.directions)return true;return !Object.values(m.directions).some(d=>(d.walk||[]).some(f=>f?.src&&f.src.includes('/'+bad+'/')))}catch(e){return true}}
function onWorld(){try{return /world-map\.html/.test(frame.contentWindow.location.pathname)}catch{return false}}
function placeMaps(){try{return JSON.parse(localStorage.getItem('place-maps-v1')||'{}')}catch{return{}}}
function chooseExpedition(){openWorld()}function expedition(){openWorld()}
/* v98.340 · temporary save (js/resume.js): re-open exactly the place frame / the world map that was on screen */
function resumePlace(src){if(!src)return false;let u;try{u=new URL(src,location.href)}catch{return false}const pl=u.searchParams.get('place')||'',interior=/place-interior/.test(u.pathname);if(!pl)return false;placeAct=interior?pl:(u.searchParams.get('kind')||pl);inside=false;marketOpen=true;const owner=u.searchParams.get('owner')||'';placeId=interior||owner?'in:'+pl:pl;homeOwner=owner;marketReady=false;marketFrame.src=u.pathname.split('/').pop()+u.search;sync();return true}
function resumeWorld(){if(busy)return false;openTown();ready=false;frame.src='world-map.html';sync();return true}
window.VillageTown={resumePlace,resumeWorld,isMarketReady:()=>marketReady,isTownReady:()=>ready,open:openTown,frame,marketFrame,host,sync,expedition,openWorld,openInterior,onWorld,getScene:()=>inside?s.village.location:marketOpen?'place:'+placeId:'town',enterPlace,walkTown,walkPick:v=>{if(townWalk)endWalk(v)},walking:()=>!!townWalk};
new MutationObserver(()=>{const hide=activeHide();if(host.hidden!==hide||lastVisible!==JSON.stringify([!hide,marketOpen,ready,marketReady,modalOpen()])||lastFocusKey!==focusKey())sync()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class','open']});
setInterval(()=>{if(!document.hidden)sync()},800);
try{const channel=new BroadcastChannel('project-a-hero-motion');channel.onmessage=e=>{if(e.data?.kind!=='hero-walk'||!e.data.data?.directions)return;for(const[d,p]of Object.entries(e.data.data.directions)){if(!TACTICS_SPRITES.directions[d])TACTICS_SPRITES.directions[d]={};TACTICS_SPRITES.directions[d].walk=p.walk}lastMotion='';sync()}}catch{}
if(deferTown){let loaded=false;const loadTown=()=>{if(loaded)return;loaded=true;clearTimeout(fallback);window.removeEventListener('maker-intro-finished',loadTown);if(!frame.getAttribute('src'))frame.src='village-town.html?v='+(GV||'97.17');};const fallback=setTimeout(loadTown,65000);window.addEventListener('maker-intro-finished',loadTown,{once:true});}
sync();
})();
