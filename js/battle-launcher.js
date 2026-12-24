/* v98.1146 · BattleLauncher — the ONE place that opens a card battle in a frame over the current page (TODO §42 A/B).
   Before, five entry points (story quests, camp raid, world-map fights, the inn duel, the training ground) each did it their own way: only the quest fights had the
   encounter cut + waited for the arena, the duel / training frames popped in empty, and the duel forgot the hero's level / weapon.
   BattleLauncher.cut() → {open(), drop()}   the zoom + black bars ("ENCOUNTER!") that hide the page while the arena loads behind them
   BattleLauncher.ready(frame) → Promise       resolves when the frame says 'agrenor-battle-ready' (or after 20 s without any news from it)
   BattleLauncher.heroQuery(g) → '&lv=…'       level / weapon / stats of the hero (Progression.battleParam), '' when unavailable
   BattleLauncher.mount(frame, {id}) → Promise append the frame under the encounter cut and open it when the arena is ready (frames of fights that had no cover before) */
(function (root) {
  'use strict';
  if (root.BattleLauncher) return;
  function cut(opt){
   /* v98.1368 · VA (Vibe Agrenor) ENCOUNTER cut (creator 3 Dec): a paper panel in the stitched-leather frame (assets/ui/va-frame.webp, 9-slice) with the title on the red ribbon (assets/ui/va-ribbon.webp), a warm amber-red aura behind it and embers drifting up (a fight is starting — paper confetti is for victories only) — no navy bars, no light streaks. The village behind zooms + blurs + dims as before; the loading bar / stage text / foe line keep their element classes (.qbT · em span · .qbS) so the code below is unchanged. */
   if(!document.getElementById('qbCutCss')){const c=document.createElement('style');c.id='qbCutCss';c.textContent=`#qbCut{position:fixed;inset:0;z-index:960;pointer-events:all;overflow:hidden;--b:clamp(30px,6vw,46px)}
#qbCut .vs{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 46%,#3a2410b8 0,#1a0f06e6 62%,#0b0603f2 100%);opacity:0;transition:opacity .4s}#qbCut.on .vs{opacity:1}#qbCut.out .vs{opacity:0;transition:opacity .45s}
#qbCut .au{position:absolute;left:50%;top:48%;width:min(130vmin,1100px);height:min(130vmin,1100px);margin:calc(min(130vmin,1100px)/-2) 0 0 calc(min(130vmin,1100px)/-2);border-radius:50%;pointer-events:none;background:radial-gradient(closest-side,#ffe9b8cc 0,#ffc070a0 24%,#ff8a3a55 48%,#e0501a1c 70%,#e0501a00 100%);mix-blend-mode:screen;opacity:0;transform:scale(.7);transition:opacity .5s .15s,transform .6s .15s cubic-bezier(.2,1.2,.4,1)}#qbCut.on .au{opacity:1;transform:scale(1);animation:qbAura 3.4s ease-in-out .8s infinite}#qbCut.out .au{opacity:0;transition:opacity .3s}
@keyframes qbAura{50%{transform:scale(1.1);opacity:.78}}
#qbCut b{position:absolute;inset:0;z-index:5;pointer-events:none;background:radial-gradient(circle,#fffbe8 0,#fff2b800 66%);opacity:0;transition:opacity .22s}#qbCut.flash b{opacity:.8}
#qbCut .em{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}#qbCut .em i{position:absolute;left:var(--x);bottom:-4vh;width:var(--s);height:var(--s);border-radius:50%;background:radial-gradient(circle,#fff0b0 0,#ffb54a 45%,#ff6a1f00 78%);box-shadow:0 0 10px 3px #ff9a3ccc;opacity:0;animation:qbEm var(--d) var(--t) linear infinite}
@keyframes qbEm{0%{opacity:0;transform:translate(0,0) scale(.6)}12%{opacity:1}70%{opacity:.85}100%{opacity:0;transform:translate(var(--dx),-105vh) scale(.3)}}
#qbCut .pn{position:absolute;left:50%;top:50%;z-index:3;box-sizing:border-box;width:min(620px,90vw);margin:0;padding:12px 20px 10px;border:var(--b) solid transparent;border-image:url(assets/ui/va-frame.webp) 128 fill/var(--b) stretch;border-radius:0;background:none;color:#4a2e12;text-align:center;filter:drop-shadow(0 22px 34px #000b);opacity:0;transform:translate(-50%,-46%) scale(.82);transition:transform .5s .2s cubic-bezier(.2,1.45,.4,1),opacity .3s .2s}#qbCut.on .pn{opacity:1;transform:translate(-50%,-50%) scale(1)}#qbCut.out .pn{opacity:0;transform:translate(-50%,-52%) scale(.96);transition:all .3s}
#qbCut .rb{position:relative;z-index:2;box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:min(540px,112%);aspect-ratio:6.2/1;margin:calc(var(--b)*-1 - 62px) auto 10px;padding:0 12% 4px;background:url(assets/ui/va-ribbon.webp) center/100% 100% no-repeat;font:italic 900 clamp(20px,4.4vw,34px)/1 AgThai,Georgia,serif;letter-spacing:.12em;color:#fff1c8;text-shadow:0 2px 0 #5a1010,0 0 14px #ff9a3c88;white-space:nowrap}
#qbCut .qbT{display:block;margin:4px 0 8px;font:700 clamp(15px,2.6vw,18px)/1.3 AgThai,VillageThai,"Noto Sans Thai",system-ui,sans-serif;color:#5a3a18}
#qbCut em{display:block;position:relative;height:16px;margin:0 6px;border-radius:999px;background:#ead6a4;border:2px solid #b58a45;box-shadow:inset 0 2px 4px #7a4a1466;overflow:hidden}#qbCut em span{display:block;height:100%;width:6%;border-radius:999px;background:linear-gradient(180deg,#ffe9a4 0,#f2b94a 45%,#c9772a 100%);box-shadow:0 0 10px #ffb84acc;transition:width .35s}#qbCut em:after{content:'';position:absolute;left:6px;right:6px;top:2px;height:3px;border-radius:3px;background:#ffffff59}
#qbCut .qbS{display:block;min-height:1.3em;margin:8px 0 6px;font:600 clamp(12px,2.2vw,14px)/1.3 AgThai,VillageThai,"Noto Sans Thai",system-ui,sans-serif;color:#7a4a14}#qbCut .qbS:empty{display:none}#qbCut .qbS:before{content:'✦ ';color:#c9772a}#qbCut .qbS:after{content:' ✦';color:#c9772a}
@media(prefers-reduced-motion:reduce){#qbCut.on .au{animation:none}#qbCut .em{display:none}}
.qb-zoom{transition:transform .5s cubic-bezier(.5,0,.9,.4),filter .5s!important;transform:scale(1.28)!important;filter:blur(6px) brightness(.72) saturate(.9)!important}`;document.head.append(c)}
   try{root.Sfx?.encounter?.()}catch(e){}   /* v98.1236 · the exciting encounter sting, timed to the flash */
   opt=opt||{};const el=document.createElement('div');el.id='qbCut';el.innerHTML='<div class="vs"></div><div class="au"></div>'+'<div class="em" aria-hidden="true">'+Array.from({length:26},()=>`<i style="--x:${(Math.random()*100).toFixed(1)}%;--s:${(3+Math.random()*5).toFixed(1)}px;--d:${(3.6+Math.random()*3.4).toFixed(2)}s;--t:${(-Math.random()*7).toFixed(2)}s;--dx:${Math.round(-60+Math.random()*120)}px"></i>`).join('')+'</div>'+'<section class="pn"><h2 class="rb">ENCOUNTER!</h2><span class="qbT">กำลังเตรียมสนามรบ…</span><em><span></span></em><small class="qbS">'+(opt.foes?opt.foes:'')+'</small></section><b></b>';document.body.append(el);
   /* v98.1331 · a real loading bar: the battle frame reports its stages (agrenor-battle-progress) · in between the bar creeps forward so it never looks stuck */
   const bar=el.querySelector('em span'),txt=el.querySelector('.qbT');let real=0,shown=.06;const STAGE=[[.12,'กำลังโหลดสนามรบ…'],[.55,'กำลังจัดสนามและตัวละคร…'],[.85,'เกือบพร้อมแล้ว…'],[1,'พร้อมแล้ว!']];
   const onMsg=e=>{if(e.data?.type==='agrenor-battle-progress'&&typeof e.data.p==='number')real=Math.max(real,e.data.p)};addEventListener('message',onMsg);
   const tick=setInterval(()=>{const creep=Math.min(.94,shown+(real>shown?(real-shown)*.35:.008));shown=Math.max(shown,creep);bar.style.width=Math.round(shown*100)+'%';const st=[...STAGE].reverse().find(x=>real>=x[0]);if(st)txt.textContent=st[1]},180);
   const stop=()=>{clearInterval(tick);removeEventListener('message',onMsg)};
   const town=document.getElementById('villageTownLayer');town?.classList.add('qb-zoom');
   requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.add('flash');setTimeout(()=>{el.classList.remove('flash');el.classList.add('on')},120)}));
   const t0=performance.now();
   return {open:()=>new Promise(res=>{real=1;bar.style.width='100%';txt.textContent='พร้อมแล้ว!';const wait=Math.max(0,1050-(performance.now()-t0));setTimeout(()=>{town?.classList.remove('qb-zoom');el.classList.add('out');setTimeout(()=>{stop();el.remove();res()},560)},wait)}),drop:()=>{stop();town?.classList.remove('qb-zoom');el.remove()}}}
  function battleReady(fr){return new Promise(res=>{let late;const end=()=>{clearTimeout(late);removeEventListener('message',on);res()},wait=()=>{clearTimeout(late);late=setTimeout(end,20000)},on=e=>{if(e.source!==fr.contentWindow)return;const t=e.data?.type;if(t==='agrenor-battle-ready'||t==='failed3d')end();else if(t==='agrenor-battle-progress')wait()};addEventListener('message',on);wait()})}
  function heroQuery(g) { try { return root.Progression && g ? '&' + root.Progression.battleParam(g, root.Progression.recipes) : '' } catch (e) { return '' } }
  /* v98.1181 · BATTLE PROFILES — the defaults of each kind of fight in ONE table (TODO §42 B1). url(profile, params) builds the frame address: page + ?v=… &battle=1 &embed=1 + the profile's defaults overridden by
     `params` (null / '' / false = left out). `raw` is appended as is (e.g. the hero's stats from heroQuery). Kinds: quest (story fights: immortal heroes, no fleeing, the village music keeps playing) · raid (the festival
     camp raid on the village square) · training (scarecrows on the village square) · duel (inn, one on one, night) · wild (world-map fights: set up in js/world-map.js — still its own URL, not moved yet). */
  const PROFILES = {
    quest: { page: 'battle-field.html', imm: 1, noflee: 1, r: 6, biome: 'grass', seed: 4100 },
    raid: { page: 'battle-field.html', r: 6, biome: 'grass', scene: 'festivalRaid' },
    training: { page: 'battle-field.html', r: 5, biome: 'grass', scene: 'trainingYard' },
    duel: { page: 'battle-field.html', r: 5, biome: 'grass', night: 1, m: 'bandit' },
    wild: { page: 'battle-field.html', r: 7 }
  };
  function url(name, params) {
    const d = Object.assign({}, PROFILES[name] || {}, params || {}), page = d.page || 'battle-field.html', raw = d.raw || ''; delete d.page; delete d.raw;
    const q = ['v=' + encodeURIComponent((root.GAME_VERSION && root.GAME_VERSION.v) || ''), 'battle=1', 'embed=1'];
    for (const k of Object.keys(d)) { const v = d[k]; if (v === null || v === undefined || v === '' || v === false) continue; q.push(k + '=' + encodeURIComponent(String(v))) }
    return page + '?' + q.join('&') + (raw ? (raw[0] === '&' ? raw : '&' + raw) : '');
  }
  async function mount(fr, o) {
    o = o || {}; const c = cut(); try { root.VictoryScreen?.fightUI?.(true) } catch (e) { }
    /* v98.1359 · duel / training / camp fights have NO resume path (by design: short, optional) — drop any snapshot a fight left behind so it can never be mistaken for a story fight's (TODO §42 B3) */
    try { localStorage.removeItem('projectA.battleSnap') } catch (e) { }
    document.body.appendChild(fr); await battleReady(fr); await c.open(); return fr;
  }
  /* v98.1351 · warm() — load the arena once, invisibly, while the player is still walking/talking, so the first duel / training fight does not stutter (TODO §42 A3; the quest fights and the world map already did this themselves). Safe to call many times. */
  function warm() {
    if (root.document.getElementById('blWarm') || root.__blWarmed) return; root.__blWarmed = 1;
    const run = () => { const f = document.createElement('iframe'); f.id = 'blWarm'; f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:fixed;width:2px;height:2px;left:-10px;top:-10px;opacity:0;pointer-events:none;border:0'; f.src = 'battle-field.html?battle=1&embed=1&warm=1'; document.body.append(f); const on = e => { if (e.source === f.contentWindow && e.data?.type === 'agrenor-battle-ready') { removeEventListener('message', on); setTimeout(() => f.remove(), 500) } }; addEventListener('message', on); setTimeout(() => f.remove(), 60000) };
    (root.requestIdleCallback || (fn => setTimeout(fn, 1500)))(run, { timeout: 6000 });
  }
  root.BattleLauncher = { cut: cut, ready: battleReady, heroQuery, mount, warm, PROFILES, url };
})(globalThis);
