/* v93 · Cutscene player + light effects for story scenes.
   Cutscene.play(scene) → Promise (resolves when the scene ends or is skipped).
   scene = {mode:'F'|'S' (F = full backdrop · S = semi: the live map is the backdrop, portraits only), bg, pan:'in'|'out'|'left'|'right', tint:'dawn'|'day'|'dusk'|'night'|'cave'|'warm',
            fx:['orb','mist'],
            card:{kicker,title} (chapter card shown first), lines:[{who,text,fx,bg,tint,shake,flash,burst}]}
            a line may ASK: {who,text,ask:{options:[{label,hint,why,disabled,value,quiet,marks:[{key,name,d,mark,pos,why}]}]}} → the choices stand over the talk box between the two busts,
            the companion who feels most about the choice in focus steps in with that face, and play() resolves with the chosen value (v98.1646)
   Speakers come from Cutscene.speakers[who] = {name, portrait?, color?}. Text may use {hero}.
   Painted backdrops use registered image layers. Legacy particle cues are ignored. */
(function(root){'use strict';
const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const heroName=()=>{try{return (typeof s!=='undefined'&&s.village?.heroName)||'นักผจญภัย'}catch{return 'นักผจญภัย'}};
const sibName=()=>{try{return (typeof s!=='undefined'&&s.village?.siblingName)||(root.HeroVariant?.get?.()==='female'?'พี่ชาย':'น้องสาว')}catch{return 'น้องสาว'}};   /* v98.995 · fallback by role (the elder brother / the younger sister), never a bare 'น้อง' */
/* v98.230 · {hero} lead's name · {sib} the other hero · {sibrel} พี่ชาย (when you play the sister) / น้องสาว (when you play the brother) · {polite} ครับ / ค่ะ by the lead's look */
const leadFemale=()=>{try{return root.HeroVariant?.get?.()==='female'}catch{return false}};
/* v98.1580 · kier:true on a line = about Kier as the companion of this trip: left out when somebody else (Bram …) was hired instead */
const kierGoes=()=>{try{const o=(s.village.party||[]).map(p=>p.key).filter(k=>k!=='sib');return !o.length||o.includes('kier')}catch{return true}};
const polite=()=>{try{return root.HeroVariant?.get?.()==='female'?'ค่ะ':'ครับ'}catch{return 'ครับ'}};
/* v98.585 · the two siblings by ROLE, whichever one the player leads: B = the elder brother (the late riser), S = the younger sister (always ready first).
   who:'B' / who:'S' on a line is resolved to 'hero' or 'sib'; {Bn} {Sn} their names · {S2B} how the sister calls him (พี่…) · {B2S} how he calls her · {Bp}/{Sp} ครับ/ค่ะ
   lead:'brother' / lead:'sister' on a line = shown only when the player leads that sibling */
const roleName=r=>(r==='S')===leadFemale()?heroName():sibName();
const roleWho=w=>w==='B'||w==='S'?((w==='S')===leadFemale()?'hero':'sib'):w;
const fill0=t=>String(t??'').replace(/\{Bn\}/g,roleName('B')).replace(/\{Sn\}/g,roleName('S')).replace(/\{S2B\}/g,'พี่'+roleName('B')).replace(/\{B2S\}/g,roleName('S')).replace(/\{Bp\}/g,'ครับ').replace(/\{Sp\}/g,'ค่ะ');
const fill=t=>fill1(fill0(t));
const fill1=t=>String(t??'').replace(/\{hero\}/g,heroName()).replace(/\{sib\}/g,sibName()).replace(/\{callhero\}/g,leadFemale()?heroName():'พี่'+heroName()).replace(/\{callsib\}/g,leadFemale()?'พี่'+sibName():sibName()).replace(/\{sibpolite\}/g,leadFemale()?'ครับ':'ค่ะ').replace(/\{sibrel\}/g,root.HeroVariant?.get?.()==='female'?'พี่ชาย':'น้องสาว').replace(/\{polite\}/g,polite());
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------------- DOM ---------------- */
let el=null,playing=null;
function build(){if(el)return el;el=document.createElement('div');el.id='cutscene';el.className='cs';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','ฉากเนื้อเรื่อง');
 el.innerHTML=`<div class="cut-stage"><div class="cs-bg"></div><div class="cs-bg cs-bg-next"></div><canvas class="cs-art" hidden></canvas><div class="cs-tint"></div><div class="cs-orb"><i></i></div><div class="cs-mist"></div><div class="cs-vignette"></div><div class="cs-flash"></div><div class="cs-ring"></div></div>
 <div class="cs-bar cut-top"></div><div class="cs-bar cs-bottom"></div>
 <div class="cs-card" hidden><small></small><h2></h2></div>
 <div class="cs-box" hidden><div class="cs-portrait"></div><div class="cs-talk"><b class="cs-name"></b><p class="cs-text"></p></div><span class="cs-next" aria-hidden="true">▼</span></div>
 <button type="button" class="cs-log-btn cs-ib" title="ย้อนอ่านบทพูด (L)" aria-label="ย้อนอ่านบทพูด" aria-expanded="false" aria-controls="cs-backlog"><img src="assets/icons/menu/v2-journal.webp" alt="" aria-hidden="true" draggable="false"><span>Log</span></button><div class="cut-tools"><button type="button" class="cs-auto-btn cs-ib" title="เล่นอัตโนมัติ (A)" aria-label="เล่นอัตโนมัติ" aria-pressed="false"><img class="i-play" src="assets/ui/battle-actions/auto-play.webp" alt="" aria-hidden="true" draggable="false"><img class="i-pause" src="assets/ui/battle-actions/auto-stop.webp" alt="" aria-hidden="true" draggable="false"><span>Auto</span></button><button type="button" class="cs-ff-btn cs-ib" title="กดค้างเพื่อเร่ง (หรือกด Ctrl ค้าง)" aria-label="กดค้างเพื่อเร่ง" aria-pressed="false"><img src="assets/ui/story-controls/fast-forward.webp" alt="" aria-hidden="true" draggable="false"><span>เร่ง</span></button></div><div class="cs-log" id="cs-backlog" hidden><div class="cs-log-in"><b>บทพูดที่ผ่านมา</b><div class="cs-log-list"></div><small>L หรือ Esc ปิด</small></div></div>
 <button type="button" class="cs-skip cs-ib" title="ข้ามไปส่วนถัดไป (Esc)"><img src="assets/ui/story-controls/skip-scene.webp" alt="" aria-hidden="true" draggable="false"><span>ข้ามฉาก</span></button>`;
 document.body.appendChild(el);return el}
const $=sel=>el.querySelector(sel);
/* v95.02 · scene/line `art:'dawn'|'orb'|…` → an animated scene drawn in code (js/scene-art.js) instead of a background image */
let art=null;
function setArt(name){const c=$('.cs-art');if(!name||!root.SceneArt?.has(name)){if(!c.hidden){c.hidden=true;art?.stop()}return false}clearTimeout(bgTimer);root.LivingDialogue?.stop();c.hidden=false;art||=root.SceneArt.create(c);art.size();art.show(name);return true}
/* v98.201 · a background picture that does not exist yet (e.g. the hero's bedroom, still to be painted) shows the "Waiting for Pic" board instead of a broken/empty scene */
const WAIT_LABELS={'hero-bedroom':'ห้องนอนตัวเอก'},bgMissing=new Set(),bgProbed=new Set();
const waitUrl=src=>{const n=(src.split('/').pop()||'').replace(/\.\w+$/,''),l=WAIT_LABELS[n]||n;return 'url("data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='1600' height='900' viewBox='0 0 1600 900'><defs><radialGradient id='g' cx='50%' cy='40%' r='75%'><stop offset='0' stop-color='#1a2433'/><stop offset='1' stop-color='#0a0f17'/></radialGradient></defs><rect width='1600' height='900' fill='url(#g)'/><rect x='560' y='300' width='480' height='170' rx='16' fill='none' stroke='#8da2c0' stroke-opacity='.45' stroke-width='3' stroke-dasharray='14 10'/><text x='800' y='392' text-anchor='middle' font-family='system-ui,sans-serif' font-size='46' font-weight='700' fill='#9fb2cf' letter-spacing='3'>Waiting for Pic</text><text x='800' y='440' text-anchor='middle' font-family='sans-serif' font-size='24' fill='#9fb2cf' fill-opacity='.8'>${l}</text></svg>`)+'")'};
const bgUrl=src=>bgMissing.has(src)?waitUrl(src):(root.LivingDialogue?.background(src) ?? `url("${src}")`);
function probeBg(src){if(!/^assets\/new-game-prologue\//.test(src)||bgProbed.has(src))return;bgProbed.add(src);const im=new Image();im.onerror=()=>{bgMissing.add(src);for(const e of document.querySelectorAll('.cs-bg'))if(e.dataset.src===src)e.style.backgroundImage=waitUrl(src)};im.src=src}
let bgTimer;
function animateBackdrop(host,src){
 if(el.classList.contains('cs-semi') || !$('.cs-art').hidden) return;
 root.LivingDialogue?.show(host,src);
}
function setBg(src,pan,instant){const a=$('.cs-bg:not(.cs-bg-next)'),b=$('.cs-bg-next');if(!src)return;probeBg(src);if(root.LivingDialogue?.profile(src))pan=null;const cur=a.dataset.src;clearTimeout(bgTimer);b.className='cs-bg cs-bg-next';
 if(cur===src&&!pan){if(!a.firstElementChild)animateBackdrop(a,src);return}
 if(instant||!cur){a.style.backgroundImage=bgUrl(src);a.dataset.src=src;a.className='cs-bg'+(pan&&!reduced()?' cs-pan-'+pan:'');animateBackdrop(a,src);return}
 b.style.backgroundImage=bgUrl(src);b.dataset.src=src;b.className='cs-bg cs-bg-next cs-show'+(pan&&!reduced()?' cs-pan-'+pan:'');
 bgTimer=setTimeout(()=>{a.style.backgroundImage=b.style.backgroundImage;a.dataset.src=src;a.className='cs-bg'+(pan&&!reduced()?' cs-pan-'+pan:'');b.className='cs-bg cs-bg-next';animateBackdrop(a,src)},reduced()?0:900)}
function setLook(o){if(o.tint!=null)$('.cut-stage').dataset.tint=o.tint;if(o.fx){$('.cut-stage').classList.toggle('fx-orb',o.fx.includes('orb'));$('.cut-stage').classList.toggle('fx-mist',o.fx.includes('mist'))}}
function shake(strong){if(reduced())return;const st=$('.cut-stage');st.classList.remove('cs-shake','cs-shake-big');void st.offsetWidth;st.classList.add(strong?'cs-shake-big':'cs-shake')}
function flash(color){const f=$('.cs-flash');f.style.background=color||'#fff';f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}
function burst(opt={}){const r=el.getBoundingClientRect(),x=(opt.x??.5)*r.width,y=(opt.y??.45)*r.height;if(opt.ring!==false){const ring=$('.cs-ring');ring.style.left=x+'px';ring.style.top=y+'px';ring.style.setProperty('--ring',opt.ringColor||'rgba(255,214,140,.9)');ring.classList.remove('on');void ring.offsetWidth;ring.classList.add('on')}}

/* ---------------- text ---------------- */
let T=null,full='';   /* v98.179 · T = DialogueFX typer of the text box: pages split at sentence boundaries, rapid typing + voice blips */
/* v97.10 · console cutscene controls: AUTO (next line by itself after a reading pause · remembered), hold ⏩ / Ctrl to fast-forward,
   ☰ บันทึก / L = backlog of the lines shown in this scene */
let history=[],autoT=0,autoOn=(()=>{try{return localStorage.getItem('projectA.csAuto')==='1'}catch{return false}})(),curNext=null,ffT=0;
function autoNext(){clearTimeout(autoT);if(!autoOn||!curNext)return;autoT=setTimeout(()=>{if(autoOn&&curNext&&$('.cs-log')?.hidden!==false)curNext()},1400+Math.min(2600,[...full].length*38))}
function setAuto(on){autoOn=on;try{localStorage.setItem('projectA.csAuto',on?'1':'0')}catch{}$('.cs-auto-btn')?.classList.toggle('on',on);$('.cs-auto-btn')?.setAttribute('aria-pressed',String(on));if(on&&!(T&&T.busy()))autoNext();else if(!on)clearTimeout(autoT)}
function ff(on){clearInterval(ffT);$('.cs-ff-btn')?.classList.toggle('on',!!on);$('.cs-ff-btn')?.setAttribute('aria-pressed',String(!!on));if(!on||!curNext)return;ffT=setInterval(()=>{if(!curNext){clearInterval(ffT);return}if(!finishTyping())curNext()},110)}
function logToggle(force){const L=$('.cs-log');if(!L)return false;const open=force??L.hidden;L.hidden=!open;$('.cs-log-btn')?.setAttribute('aria-expanded',String(open));if(open){clearTimeout(autoT);L.querySelector('.cs-log-list').innerHTML=history.map(h=>`<p>${h.name?`<b>${esc(h.name)}</b> `:''}${esc(h.text).replace(/\n/g,'<br>')}</p>`).join('');const li=L.querySelector('.cs-log-list');li.scrollTop=li.scrollHeight}else autoNext();return true}
const SEG=(()=>{try{return new Intl.Segmenter('th',{granularity:'word'})}catch{return null}})();
function speaker(who){const S=Cutscene.speakers[who]||{};const name=typeof S.name==='function'?S.name():S.name;return {name:name??(who==='hero'?heroName():who||''),portrait:typeof S.portrait==='function'?S.portrait():S.portrait,color:S.color||'#6b5a3a',look:S.look,bust:typeof S.bust==='function'?S.bust():S.bust}}
function showLine(group){const line=group[0],box=$('.cs-box'),sp=speaker(line.who);box.hidden=false;clearTimeout(autoT);for(const g of group)history.push({name:g.who?sp.name:'',text:fill(g.text)});box.classList.toggle('cs-narr',!line.who);
 /* v95.20: half-body portraits left/right with faces, emotes, glow and moods (js/story-actors.js) */
 const hint=root.StoryActors?.line(el,line,sp)||{};if(hint.shake)shake(false);if(hint.flash)flash(hint.flash);
 $('.cs-name').textContent=line.who?sp.name:'';const pt=$('.cs-portrait');pt.hidden=!line.who;
 pt.classList.remove('cs-face');if(line.who){const fp=root.StoryActors?.facePic?.(line.who,sp,line.pose||root.StoryActors.faceOf(line));if(fp){pt.classList.add('cs-face');pt.innerHTML=`<img src="${esc(fp)}" alt="">`;pt.style.setProperty('--pc',sp.color)}else if(sp.portrait)pt.innerHTML=`<img src="${esc(sp.portrait)}" alt="">`;else{pt.innerHTML=`<span>${esc([...sp.name][0]||'?')}</span>`;pt.style.setProperty('--pc',sp.color)}}
 box.classList.remove('cs-in');void box.offsetWidth;box.classList.add('cs-in');
 const t=$('.cs-text');T?.stop();
 /* v98.179: the consecutive lines of one speaker are one passage: rapid typing + a voice, split into pages only at sentence ends; a full page waits for the player */
 T=root.DialogueFX.create(t,{maxLines:innerHeight<520?2:3,voice:line.who||null,
  onPageStart:txt=>{full=txt;clearTimeout(autoT);root.StoryActors?.talk(!!line.who)},
  onPageDone:skipped=>{root.StoryActors?.talk(false);box.classList.toggle('cs-more',!!T?.hasMore());if(!skipped)autoNext()}});
 T.load(group.map(g=>fill(g.text)));T.start()}
function finishTyping(){return !!T&&T.finish()}

/* ---------------- choices inside the scene (v98.1646) ---------------- */
/* The player answers in the talk itself (never in a web-like window). Mouse, ↑ ↓ + Enter, or 1-9. */
let asking=null;
function openAsk(ask,done){const old=$('.cs-ask');old?.remove();const w=document.createElement('div');w.className='cs-ask';w.setAttribute('role','group');w.setAttribute('aria-label','เลือกคำตอบ');
 const O=ask.options;w.innerHTML=O.map((o,i)=>`<button type="button" class="cs-opt${o.quiet?' quiet':''}" data-i="${i}" ${o.disabled?'disabled':''}><span class="cs-opt-t">${esc(fill(o.label))}${o.hint?`<small>${esc(o.hint)}</small>`:''}${o.why?`<small class="cs-opt-why">${esc(o.why)}</small>`:''}</span>${(o.marks||[]).length?`<span class="cs-marks">${o.marks.map(m=>`<span class="cs-mark ${m.d>0?'up':'down'}" title="${esc(m.name)}" aria-label="${esc(m.name)} ${m.d>0?'ชอบ':'ไม่ชอบ'}"><i style="background:url('assets/portraits/${esc(m.key)}-neutral.webp') ${esc(m.pos)}/220% no-repeat #cbb98a"></i><b>${esc(m.mark)}</b></span>`).join('')}</span>`:''}</button>`).join('');
 el.insertBefore(w,$('.cs-box'));const place=()=>{w.style.bottom=(el.clientHeight-$('.cs-box').offsetTop+12)+'px'};place();const ro=root.ResizeObserver?new ResizeObserver(place):null;ro?.observe($('.cs-box'));
 const btns=[...w.querySelectorAll('button')];let at=-1;
 const focus=i=>{if(i===at||!O[i]||O[i].disabled)return;at=i;btns.forEach((b,k)=>b.classList.toggle('on',k===i));btns[i].focus({preventScroll:true});finishTyping();
  const m=[...(O[i].marks||[])].sort((a,b)=>Math.abs(b.d)-Math.abs(a.d))[0];
  if(!m)return;const sp=speaker(m.key),face=m.d>0?'happy':m.d<-1?'angry':'worry',pt=$('.cs-portrait'),fp=root.StoryActors?.facePic?.(m.key,sp,face);root.StoryActors?.line(el,{who:m.key,face,text:'',mood:'calm'},sp);
  T?.stop();$('.cs-box').classList.remove('cs-narr');$('.cs-name').textContent=m.name;$('.cs-text').textContent=m.why||(m.d>1?'ยิ้มกว้าง ดูจะอยากให้เลือกทางนี้':m.d>0?'พยักหน้าเห็นด้วย':m.d<-1?'ส่ายหน้าแรง ไม่อยากให้เลือกทางนี้':'ดูไม่ค่อยสบายใจกับทางนี้');
  if(fp){pt.hidden=false;pt.classList.add('cs-face');pt.innerHTML=`<img src="${esc(fp)}" alt="">`;pt.style.setProperty('--pc',sp.color)}};
 const pick=i=>{if(!O[i]||O[i].disabled||asking!==api)return;asking=null;ro?.disconnect();w.remove();root.removeEventListener('resize',place);history.push({name:'',text:'▸ '+fill(O[i].label)});done(O[i].value)};
 const step=d=>{let i=at;for(let k=0;k<O.length;k++){i=(i+d+O.length)%O.length;if(!O[i].disabled)break}focus(i)};
 const api={pick,step,enter:()=>{if(at>=0)pick(at);else step(1)}};
 btns.forEach((b,i)=>{b.onpointerenter=()=>focus(i);b.onfocus=()=>focus(i);b.onclick=e=>{e.stopPropagation();pick(i)}});root.addEventListener('resize',place);
 el.classList.add('cs-asking');return asking=api}

/* ---------------- play ---------------- */
async function showCard(card){const c=$('.cs-card');c.querySelector('small').textContent=fill(card.kicker||'');c.querySelector('h2').textContent=fill(card.title||'');c.hidden=false;c.classList.remove('cs-in');void c.offsetWidth;c.classList.add('cs-in');await wait(reduced()?900:2300);c.classList.add('cs-out');await wait(reduced()?0:500);c.hidden=true;c.classList.remove('cs-out')}
function applyLine(line){line=root.VillagePaintedArt?.scene(line)||line;if(line.art)setArt(line.art);else if(line.bg){setArt(null);setBg(line.bg,line.pan)}if(line.tint!=null||line.fx)setLook(line);if(line.flash)flash(line.flash===true?null:line.flash);if(line.shake)shake(line.shake==='big');if(line.burst)burst(line.burst===true?{}:line.burst)}
function play(scene){if(!scene)return Promise.resolve();scene=root.VillagePaintedArt?.scene(scene)||scene;if(playing)return playing.then(()=>play(scene));
 build();playing=new Promise(async resolve=>{
  const lines=(scene.lines||[]).filter(l=>(!l.lead||(l.lead==='sister')===leadFemale())&&(!l.kier||kierGoes())).map(l=>l.who==='B'||l.who==='S'?{...l,who:roleWho(l.who)}:l);let i=-1,done=false,busy=false;
  try{await Promise.all([Promise.all([...el.querySelectorAll('.cs-ib img')].map(im=>im.decode().catch(()=>{}))),root.StoryActors?.preload?.(lines,speaker),root.VillagePaintedArt?.preload([scene.bg,...lines.map(l=>(root.VillagePaintedArt?.scene(l)||l).bg)])])}catch(e){}   /* v98.621 · portraits are decoded before the scene opens */
  /* v98.1335 · CvstS (scene.mode:'S' = semi): no backdrop, no letterbox — the map the hero stands on is the scene and the portraits talk over it · CvstF (default) = full-screen backdrop + portraits */
  el.classList.toggle('cs-semi',scene.mode==='S');
  el.hidden=false;root.StoryActors?.begin(el);document.body.classList.add('cs-open');
  setArt(scene.art);setBg(scene.bg,scene.pan,true);setLook({tint:scene.tint||'',fx:scene.fx||[]});$('.cs-box').hidden=true;
  requestAnimationFrame(()=>el.classList.add('cs-live'));let answer;
  const end=async()=>{if(done)return;done=true;asking=null;$('.cs-ask')?.remove();el.classList.remove('cs-asking');T?.stop();T=null;el.classList.remove('cs-live');el.classList.add('cs-leaving');await wait(reduced()?0:520);el.hidden=true;el.classList.remove('cs-leaving');setArt(null);root.StoryActors?.end();document.body.classList.remove('cs-open');$('.cs-box').hidden=true;
   clearTimeout(bgTimer);root.LivingDialogue?.stop();
   const st=$('.cut-stage');st.dataset.tint='';st.className='cut-stage';el.querySelectorAll('.cs-bg').forEach(b=>{b.dataset.src='';b.style.backgroundImage=''});
   el.classList.remove('cs-semi');el.onclick=null;document.removeEventListener('keydown',key,true);document.removeEventListener('keyup',keyUp,true);curNext=null;ff(false);clearTimeout(autoT);playing=null;resolve(answer)};
  /* v98.16 · "ข้ามฉาก" skips only to the next part of a scene (a line marked seg:true) — e.g. the opening narration → the talk with mum; the last part ends the scene */
  const skip=()=>{if(done||asking)return;let j=-1;for(let k=i+1;k<lines.length;k++)if(lines[k].seg||lines[k].ask){j=k;break}if(j<0){end();return}if(busy)return;T?.stop();T=null;clearTimeout(autoT);i=j-1;next()};
  const next=async()=>{if(done||busy)return;if(finishTyping()||asking)return;if(T&&T.hasMore()){T.nextPage();return}i++;if(i>=lines.length)return end();const line=lines[i];applyLine(line);
   if(line.wait){busy=true;$('.cs-box').hidden=true;try{await wait(reduced()?150:line.wait)}finally{busy=false}if(!line.text)return next()}
   if(line.text){const group=[line],plain=l=>l&&l.text&&!(l.bg||l.art||l.pan||l.tint!=null||l.fx||l.flash||l.shake||l.burst||l.wait||l.seg||l.card||l.ask||l.pose);while(plain(line)&&plain(lines[i+1])&&(lines[i+1].who||'')===(line.who||''))group.push(lines[++i]);showLine(group);if(line.ask){ff(false);openAsk(line.ask,v=>{answer=v;end()})}}else next()};
  const key=e=>{if(el.hidden)return;const logOpen=!$('.cs-log').hidden;
   if(e.key==='Control'){if(!e.repeat)ff(true);return}
   if(e.key==='l'||e.key==='L'){e.preventDefault();e.stopPropagation();logToggle();return}
   if(logOpen){if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();e.stopPropagation();logToggle(false)}return}
   if(asking){const n=+e.key;if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Enter'||e.key===' '||n>0){e.preventDefault();e.stopPropagation();if(n>0)asking.pick(n-1);else if(e.key.startsWith('Arrow'))asking.step(e.key==='ArrowDown'?1:-1);else asking.enter()}return}
   if(e.key==='a'||e.key==='A'){e.preventDefault();e.stopPropagation();setAuto(!autoOn);return}
   if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();next()}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();skip()}};
  const keyUp=e=>{if(e.key==='Control')ff(false)};document.addEventListener('keyup',keyUp,true);
  history=[];curNext=()=>next();$('.cs-auto-btn').classList.toggle('on',autoOn);$('.cs-auto-btn').setAttribute('aria-pressed',String(autoOn));$('.cs-log').hidden=true;$('.cs-log-btn').setAttribute('aria-expanded','false');
  const ffb=$('.cs-ff-btn');ffb.onpointerdown=e=>{e.stopPropagation();ff(true)};ffb.onpointerup=ffb.onpointerleave=ffb.onpointercancel=e=>{e.stopPropagation();ff(false)};
  el.onclick=e=>{if(e.target.closest('.cs-skip')){skip();return}if(e.target.closest('.cs-auto-btn')){setAuto(!autoOn);return}if(e.target.closest('.cs-log-btn')){logToggle();return}if(e.target.closest('.cs-ff-btn'))return;if(!$('.cs-log').hidden){if(!e.target.closest('.cs-log-in'))logToggle(false);return}next()};document.addEventListener('keydown',key,true);
  $('.cs-skip').focus?.({preventScroll:true});
  await wait(reduced()?0:450);if(scene.card){busy=true;try{await showCard(scene.card)}finally{busy=false}}
  next()});
 return playing}
const Cutscene={play,fill,roleWho,roleName,speakers:{},isPlaying:()=>!!playing,flash:(c)=>{build();flash(c)},burst:(o)=>{build();burst(o)}};
root.Cutscene=Cutscene;

/* ---------------- small floating toast for quest feedback (used outside cutscenes) ---------------- */
root.StoryToast=function(html,kind=''){if(kind==='quest'&&root.QuestAnnouncement)return root.QuestAnnouncement.show({titleHTML:html});let host=document.getElementById('storyToasts');if(!host){host=document.createElement('div');host.id='storyToasts';host.setAttribute('role','status');host.setAttribute('aria-live','polite');document.body.appendChild(host)}
 const t=document.createElement('div');t.className='st-toast'+(kind?' st-toast--'+kind:'');t.innerHTML=html;host.appendChild(t);setTimeout(()=>t.classList.add('out'),2600);setTimeout(()=>t.remove(),3200)};
})(globalThis);