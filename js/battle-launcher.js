/* v98.1146 · BattleLauncher — the ONE place that opens a card battle in a frame over the current page (TODO §42 A/B).
   Before, five entry points (story quests, camp raid, world-map fights, the inn duel, the training ground) each did it their own way: only the quest fights had the
   encounter cut + waited for the arena, the duel / training frames popped in empty, and the duel forgot the hero's level / weapon.
   BattleLauncher.cut() → {open(), drop()}   the zoom + black bars ("ENCOUNTER!") that hide the page while the arena loads behind them
   BattleLauncher.ready(frame) → Promise       resolves when the frame says 'agrenor-battle-ready' (or after 20 s)
   BattleLauncher.heroQuery(g) → '&lv=…'       level / weapon / stats of the hero (Progression.battleParam), '' when unavailable
   BattleLauncher.mount(frame, {id}) → Promise append the frame under the encounter cut and open it when the arena is ready (frames of fights that had no cover before) */
(function (root) {
  'use strict';
  if (root.BattleLauncher) return;
  function cut(opt){
   if(!document.getElementById('qbCutCss')){const c=document.createElement('style');c.id='qbCutCss';c.textContent=`#qbCut{position:fixed;inset:0;z-index:960;pointer-events:all;overflow:hidden}#qbCut i{position:absolute;left:-12%;width:124%;height:10.2%;background:linear-gradient(90deg,#070a12,#142034 50%,#070a12);box-shadow:0 1px 0 #d9b25a66,0 -1px 0 #d9b25a33;transform:translateX(-112%) skewX(-18deg);transition:transform .42s cubic-bezier(.7,0,.25,1)}#qbCut i:nth-child(even){transform:translateX(112%) skewX(-18deg)}#qbCut.on i{transform:translateX(0) skewX(-18deg)}#qbCut.out i{transform:translateX(-112%) skewX(-18deg);transition-duration:.5s}#qbCut.out i:nth-child(even){transform:translateX(112%) skewX(-18deg)}#qbCut s{position:absolute;inset:-20%;opacity:0;background:repeating-linear-gradient(105deg,#ffffff00 0 38px,#ffe9a81a 38px 40px,#ffffff00 40px 90px);transition:opacity .4s .3s;animation:qbStreak 1.1s linear infinite;pointer-events:none}#qbCut.on s{opacity:1}@keyframes qbStreak{to{transform:translateX(130px)}}
#qbCut:before{content:'';position:absolute;inset:0;z-index:1;background:radial-gradient(ellipse at center,#0000 35%,#000c 100%);opacity:0;transition:opacity .4s .3s;pointer-events:none}#qbCut.on:before{opacity:1}
#qbCut p{position:absolute;left:50%;bottom:11%;transform:translate(-50%,20px);width:min(520px,78vw);margin:0;text-align:center;color:#f3e4bd;font:600 15px AgThai,system-ui,sans-serif;opacity:0;transition:all .4s .5s;z-index:2}#qbCut.on p{opacity:1;transform:translate(-50%,0)}#qbCut.out p{opacity:0;transition:opacity .2s}
#qbCut p em{display:block;height:8px;margin-top:9px;border-radius:5px;background:#ffffff1f;border:1px solid #d9b25a66;overflow:hidden}#qbCut p em span{display:block;height:100%;width:6%;background:linear-gradient(90deg,#d98a2b,#ffe08a);box-shadow:0 0 12px #ffb84a;transition:width .35s}#qbCut p small{display:block;margin-top:6px;font-size:12px;opacity:.75}
#qbCut u,#qbCut p{z-index:2}background:radial-gradient(circle,#fff 0,#fff0 62%);opacity:0;transition:opacity .22s}#qbCut.flash b{opacity:.85}#qbCut u{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(2.4);opacity:0;font:italic 900 56px AgThai,system-ui,sans-serif;letter-spacing:.14em;color:#fff3b0;text-decoration:none;text-shadow:0 0 22px #ff6a1f;transition:all .35s .3s cubic-bezier(.2,1.5,.4,1)}#qbCut.on u{opacity:1;transform:translate(-50%,-50%) scale(1)}#qbCut.out u{opacity:0;transition:opacity .2s}.qb-zoom{transition:transform .5s cubic-bezier(.5,0,.9,.4),filter .5s!important;transform:scale(1.28)!important;filter:blur(5px) brightness(1.3)!important}`;document.head.append(c)}
   try{root.Sfx?.encounter?.()}catch(e){}   /* v98.1236 · the exciting encounter sting, timed to the flash */
   opt=opt||{};const el=document.createElement('div');el.id='qbCut';el.innerHTML='<b></b>'+Array.from({length:10},(_,k)=>`<i style="top:${k*10}%"></i>`).join('')+'<s></s><u>ENCOUNTER!</u><p><span class="qbT">กำลังเตรียมสนามรบ…</span><em><span></span></em><small class="qbS">'+(opt.foes?opt.foes:'')+'</small></p>';document.body.append(el);
   /* v98.1331 · a real loading bar: the battle frame reports its stages (agrenor-battle-progress) · in between the bar creeps forward so it never looks stuck */
   const bar=el.querySelector('em span'),txt=el.querySelector('.qbT');let real=0,shown=.06;const STAGE=[[.12,'กำลังโหลดสนามรบ…'],[.55,'กำลังจัดสนามและตัวละคร…'],[.85,'เกือบพร้อมแล้ว…'],[1,'พร้อมแล้ว!']];
   const onMsg=e=>{if(e.data?.type==='agrenor-battle-progress'&&typeof e.data.p==='number')real=Math.max(real,e.data.p)};addEventListener('message',onMsg);
   const tick=setInterval(()=>{const creep=Math.min(.94,shown+(real>shown?(real-shown)*.35:.008));shown=Math.max(shown,creep);bar.style.width=Math.round(shown*100)+'%';const st=[...STAGE].reverse().find(x=>real>=x[0]);if(st)txt.textContent=st[1]},180);
   const stop=()=>{clearInterval(tick);removeEventListener('message',onMsg)};
   const town=document.getElementById('villageTownLayer');town?.classList.add('qb-zoom');
   requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.add('flash');setTimeout(()=>{el.classList.remove('flash');el.classList.add('on')},120)}));
   const t0=performance.now();
   return {open:()=>new Promise(res=>{real=1;bar.style.width='100%';txt.textContent='พร้อมแล้ว!';const wait=Math.max(0,1050-(performance.now()-t0));setTimeout(()=>{town?.classList.remove('qb-zoom');el.classList.add('out');setTimeout(()=>{stop();el.remove();res()},560)},wait)}),drop:()=>{stop();town?.classList.remove('qb-zoom');el.remove()}}}
  function battleReady(fr){return new Promise(res=>{const on=e=>{if(e.source===fr.contentWindow&&e.data?.type==='agrenor-battle-ready'){removeEventListener('message',on);res()}};addEventListener('message',on);setTimeout(res,20000)})}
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
