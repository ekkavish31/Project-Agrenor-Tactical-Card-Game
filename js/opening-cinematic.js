(() => {
  'use strict';

  function boot() {
    const title = document.getElementById('titleScreen');
    if (!title || !window.TitleScreen?.active || window.TitleScreen.newGame) return;

    const brand = title.querySelector('.ts-brand');
    const main = title.querySelector('.ts-main');
    if (!brand || !main) return;

    const logo = new Image();
    logo.className='ag-logo';logo.src='assets/intro/agrenor-logo.webp?v=2';
    logo.alt='Agrenor: Paths Unwritten';logo.draggable=false;
    brand.replaceChildren(logo);
    title.classList.add('ag-title');
    main.setAttribute('aria-label',logo.alt);
    // Use the actual menu buttons (including optional Run, rewind and editor actions).
    const nav = main.querySelector('.ts-menu'), foot = title.querySelector('.ts-foot');
    const items = [...nav.querySelectorAll('button:not([hidden]):not(:disabled)')];
    const controls = document.createElement('div');
    controls.className = 'wind-controls';
    controls.innerHTML = '<button type="button" class="wind-restart" title="เล่นแอนิเมชันโลโก้อีกครั้ง">↻ โลโก้</button><button type="button" class="wind-effect">เอฟเฟกต์</button><button type="button" class="wind-full" aria-label="เต็มจอ"><svg viewBox="0 0 24 24"><path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/></svg></button>';
    const effects = document.createElement('div');
    effects.className = 'wind-effects'; effects.hidden = true;
    const settingsButton = controls.querySelector('.wind-effect');
    function hideEffects(){ effects.hidden = true; settingsButton.setAttribute('aria-expanded','false'); }
    hideEffects();
    settingsButton.onclick = () => {
      effects.hidden = !effects.hidden;
      settingsButton.setAttribute('aria-expanded', String(!effects.hidden));
    };
    main.addEventListener('pointerdown', e => {
      if (!effects.contains(e.target) && !settingsButton.contains(e.target)) hideEffects();
    });
    main.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !effects.hidden) { hideEffects(); settingsButton.focus(); e.stopPropagation(); }
    });
    const full = controls.querySelector('.wind-full');
    full.hidden = !document.fullscreenEnabled;
    full.onclick = () => document.fullscreenElement ? document.exitFullscreen().catch(()=>{}) : window.goFullscreen?.();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const settings = {ambient:!reduced,depth:!reduced,spark:!reduced};
    const stage = document.createElement('div'), canvas = document.createElement('canvas');
    stage.className = 'wind-stage'; stage.setAttribute('aria-hidden','true');
    const bitmaps = {logo};
    for(const key of ['realm','cirrus','branch','overlook','meadow']){
      const im = new Image(); im.alt = ''; im.className = 'wind-'+key;
      im.src = 'assets/intro/wind/'+key+'.webp';
      bitmaps[key] = im; stage.append(im);
    }
    stage.insertAdjacentHTML('beforeend','<div class="wind-shade"></div><div class="wind-night"></div>');
    stage.append(canvas); main.prepend(stage); main.append(foot, controls, effects);
    const night = stage.querySelector('.wind-night');
    const live = new AbortController();
    let fx, frame = 0, running = false, last = 0, time = 0, px = 0, py = 0, tx = 0, ty = 0;
    let selected = items.find(b=>b.dataset.act==='continue') || items[0];
    for (const b of items) {
      b.addEventListener('focus',()=>{selected=b});
      b.addEventListener('pointermove',()=>{if(document.activeElement!==b)b.focus({preventScroll:true})});
    }
    const mist = document.createElement('div');
    mist.className = 'wind-mist'; mist.setAttribute('aria-hidden','true');
    main.insertBefore(mist,nav);
    let logoWidth = 600, logoY = 200;
    // These visual options are independent of the game settings / save slots.
    for (const [key,name] of [['ambient','ลมและการเคลื่อนไหว'],['spark','แสงและละออง'],['depth','เลื่อนฉากตามเมาส์']]) {
      const line=document.createElement('label'),box=document.createElement('input');
      const pref='projectA.wind.'+key;
      try { if(!reduced && localStorage.getItem(pref)==='0') settings[key]=false; } catch {}
      box.type='checkbox'; box.checked=settings[key];
      box.onchange=()=>{settings[key]=box.checked;try{localStorage.setItem(pref,box.checked?'1':'0')}catch{} request()};
      line.textContent=name;line.append(box);effects.append(line);
    }
    function resize(){
      // Reserve space for the original bilingual menu, including save slots and the optional dev row.
      const top = nav.offsetTop / Math.max(1,main.clientHeight)*900;
      logoWidth = Math.max(220, Math.min(645,(top-38)*1506/780));
      logoY = Math.min(202,top/2);
      mist.style.top = Math.max(0,nav.offsetTop-main.clientHeight*.13)+'px';
      mist.style.width = (nav.offsetLeft + nav.offsetWidth + main.clientWidth*.15)+'px';
      const w = Math.min(1920,Math.round(main.clientWidth*devicePixelRatio));
      if (w && canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*9/16)}
      request();
    }
    main.addEventListener('pointermove',e=>{
      const r=main.getBoundingClientRect();
      tx=2*(e.clientX-r.left)/r.width-1;ty=2*(e.clientY-r.top)/r.height-1;
      if(settings.depth)request();
    });
    main.addEventListener('pointerleave',()=>{tx=ty=0;request()});
    const ease=(a,b,x)=>{const u=Math.min(1,Math.max(0,(x-a)/(b-a)));return u*u*(3-2*u)};
    function paint(){
      const u=ease(3.13,5.84,time),intro=ease(5.03,3.12,time),T=settings.ambient?time:7;
      const w=(997-45*ease(.84,3.34,time))*(1-u)+logoWidth*u,h=w*780/1506;
      const lx=800-(800-Math.max(300,logoWidth/2+39))*u-w/2,ly=450-(450-logoY)*u-h/2;
      const wx=(settings.depth?px:0)+.24*Math.sin(T*.57),wy=(settings.depth?py:0)+.26*Math.cos(T*.64);
      if(fx){
        try { fx(time,px,py,{u,intro,w,h,lx,ly,wx,wy}); }
        catch(err){ console.warn('Title animation',err); fallback(); }
      }
      if(!fx){
        night.style.opacity=intro;
        Object.assign(brand.style,{opacity:ease(.86,1.74,time),left:lx/16+'%',top:ly/9+'%',width:w/16+'%'});
        bitmaps.branch.style.transform='translate('+wx*2+'%,'+wy*2+'%) rotate('+1.6*Math.sin(T*1.8)+'deg)';
        bitmaps.overlook.style.transform='translate('+wx*1.9+'%,'+wy*2+'%)';
        bitmaps.cirrus.style.transform='translateX('+(8*Math.sin(T*.09))+'%)';
      }
      if(time<6.7 || !title.classList.contains('ag-reveal-done')){
        items.forEach((b,i)=>{
          const a=ease(4.89+i*.12,5.74+i*.12,time);
          b.style.opacity=a;b.style.transform='translateX('+(-15*(1-a))+'%)';
        });
        mist.style.opacity=ease(4.22,5.22,time);
        replay.style.opacity=toggle.style.opacity=controls.style.opacity=foot.style.opacity=nav.querySelector('.ts-tools').style.opacity=ease(5.62,6.42,time);
        hint.style.opacity=.78*ease(.35,.95,time)*ease(4.74,3.52,time);
        if(time>=6.42 && !title.classList.contains('ag-reveal-done')){
          title.classList.add('ag-reveal-done');
          main.inert=false;selected.focus({preventScroll:true});
        }
      }
    }
    function request(){ if(running && !frame && !document.hidden)frame=requestAnimationFrame(loop); }
    function loop(now){
      frame=0;
      if(!running || !title.isConnected || !window.TitleScreen.active || title.style.visibility==='hidden')return;
      const dt=last?Math.max(0,(now-last)/1000):0;last=now;time+=dt;
      const k=1-Math.exp(-5*dt);px+=(tx-px)*k;py+=(ty-py)*k;
      paint();
      if(time<6.5 || settings.ambient || (settings.depth && Math.abs(tx-px)+Math.abs(ty-py)>.001)) request();
    }
    function stop(){
      running=false;cancelAnimationFrame(frame);frame=0;last=0;
    }
    function fallback(){
      fx=null;main.classList.remove('wind-gl');request();
    }
    function begin(instant=false){
      if(!title.isConnected || live.signal.aborted)return;
      stop();hideEffects();main.inert=true;
      time=instant?6.55:0;running=true;px=py=0;
      title.classList.remove('ag-intro-pending','ag-reveal-skip','ag-reveal-done');
      title.classList.add('ag-reveal');
      resize();paint();request();
    }
    controls.querySelector('.wind-restart').onclick=()=>begin();
    canvas.addEventListener('webglcontextlost',fallback);
    window.addEventListener('resize',resize,{signal:live.signal});
    document.addEventListener('visibilitychange',()=>{last=0;request()},{signal:live.signal});
    const observer=new MutationObserver(()=>{
      if(!title.isConnected || title.matches('.ts-out,.ts-quick,.ts-story-pre') || title.style.visibility==='hidden'){
        stop();observer.disconnect();live.abort();
        if(fx)canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
        fx=null;stage.remove();brand.remove();
      }
    });
    observer.observe(title,{attributes:true,attributeFilter:['class','style']});
    observer.observe(title.parentNode,{childList:true});
    const layout = new ResizeObserver(resize);
    layout.observe(nav); layout.observe(main);
    live.signal.addEventListener('abort',()=>layout.disconnect(),{once:true});
    const graphics=Promise.all(Object.values(bitmaps).map(im=>im.decode())).then(()=>{
      if(live.signal.aborted)return;
      resize();fx=window.createTitleWind?.(canvas,bitmaps,settings);
      if(fx)main.classList.add('wind-gl');
      request();
    }).catch(err=>{console.warn('Title animation unavailable',err);fallback()});
    const replay = document.createElement('button');
    replay.className = 'ag-replay';
    replay.textContent = 'ดูบทเปิด';
    main.append(replay);

    /* v98.172/175 · load order: black gate with a progress bar -> the logo iframe, intro BGM (blob), menu images + font and the whole video
       are loaded first -> "press any key" appears -> the key press unlocks audio and starts the logo with nothing left to load -> the video
       fades in over the logo's last frame -> menu. */
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'OS', 'CapsLock', 'NumLock', 'ScrollLock', 'Fn', 'FnLock', 'ContextMenu']);
    let playback = 0;

    /* v98.180 · the menu's reveal animation (~6.4 s) can be skipped: any key / click / tap makes everything appear at once. That first press is swallowed
       (it must not hit a menu button that is still invisible). */
    const hint = document.createElement('div');
    hint.className = 'ag-skiphint'; hint.setAttribute('aria-hidden', 'true'); hint.textContent = 'กดปุ่มใดก็ได้เพื่อข้าม';
    main.append(hint);
    let swallowUntil=0,swallowKeyup='';
    const revealing=()=>running && !title.classList.contains('ag-reveal-done');
    const skipReveal = e => {
      if (!revealing()) return;
      if (e.type === 'keydown' && (e.repeat || MODIFIER_KEYS.has(e.key))) return;
      e.preventDefault(); e.stopPropagation();
      swallowUntil = performance.now() + 700;
      if (e.type === 'keydown') swallowKeyup = e.code;   // the key that skipped must not "press" the focused menu button when it is released, however long it was held
      title.classList.add('ag-reveal-skip');time=6.55;paint();
    };
    const swallow = e => {
      if (e.type === 'keyup' && swallowKeyup && e.code === swallowKeyup) { swallowKeyup = ''; e.preventDefault(); e.stopPropagation(); return; }
      if (performance.now() < swallowUntil) { e.preventDefault(); e.stopPropagation(); }
    };
    /* key-ok: owner while the title reveals (revealing() gate) — it swallows the key on purpose so the skip key does not also press a menu button */
    document.addEventListener('keydown', skipReveal, {capture:true,signal:live.signal});
    document.addEventListener('pointerdown', skipReveal, {capture:true,signal:live.signal});
    for (const t of ['click', 'keyup']) document.addEventListener(t, swallow, {capture:true,signal:live.signal});

    function showGate() {
      const gate = document.createElement('div');
      gate.id = 'agGate'; gate.setAttribute('role', 'button'); gate.tabIndex = 0;
      const msg = document.createElement('span'); msg.className = 'ag-gate-msg'; msg.textContent = 'กำลังเตรียมเกม… 0%';
      const bar = document.createElement('div'); bar.className = 'ag-gate-bar';
      const fill = document.createElement('i'); bar.append(fill);
      const mip = window.MipLoader ? MipLoader.mount(gate, { size: 'clamp(80px,13vh,120px)', width: 'min(300px,64vw)' }) : null;   // Mip runs left/right while everything loads
      gate.append(msg, bar); title.append(gate);
      return { gate, msg, fill, mip };
    }

    /* Decode the art and original menu fonts before revealing the scene. */
    function preloadMenu() {
      const font = document.fonts?.load
        ? Promise.all(['400 16px AgThai', '600 16px AgThai', '700 16px AgThai'].map(f => document.fonts.load(f, 'กขค').catch(() => {})))
        : Promise.resolve();
      return Promise.all([graphics,font]);
    }

    function runOpening(current) {
      if (playback !== current || !title.isConnected) return;
      window.addEventListener('maker-intro-finished', () => {
        // Logo held its last frame for 2 s (MakerLogo.beforeOutro waited for the video buffer); the video now fades in over it.
        requestAnimationFrame(() => {
          if (playback !== current || !title.isConnected) return;
          window.addEventListener('maker-intro-finished', () => {
            if (playback === current) begin(reduced);
          }, { once: true });
          window.GameIntro?.play(title);
        });
      }, { once: true });
      if (window.MakerLogo) window.MakerLogo.beforeOutro = () => window.GameIntro?.prepare?.();
      window.MakerLogo?.play(title);
      window.GameBGM?.unlock?.(); // inside the key/tap handler: resume the logo's Web Audio context right away
    }

    function playOpening(first) {
      document.getElementById('agGate')?.remove();hideEffects();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        begin(true);
        window.dispatchEvent(new Event('maker-intro-finished'));
        return;
      }

      stop();
      const current = ++playback;
      title.classList.remove('ag-reveal');
      title.classList.add('ag-intro-pending');
      const gate = first === true ? showGate() : null; // replay already comes from a click, no gate needed

      /* v98.175 · load everything for the intro and the menu BEFORE "press any key" appears: logo iframe (decoded), intro BGM blob,
         menu images + font, and the whole intro video (progress bar). Weights follow the byte sizes. */
      const W = { logo: .03, bgm: .03, menu: .04, video: .9 }, got = { logo: 0, bgm: 0, menu: 0, video: 0 };
      let ready = false;
      const report = () => {
        if (!gate) return;
        const v = Math.min(1, Object.keys(W).reduce((sum, k) => sum + W[k] * got[k], 0));
        gate.fill.style.transform = `scaleX(${v})`;
        if (!ready) gate.msg.textContent = 'กำลังเตรียมเกม… ' + Math.round(v * 100) + '%';
      };
      const finished = key => () => { got[key] = 1; report(); };
      const tasks = [
        Promise.resolve(window.MakerLogo?.prepare?.(title)).catch(() => false).then(finished('logo')),
        Promise.resolve(window.GameBGM?.preloadIntro?.()).catch(() => false).then(finished('bgm')),
        preloadMenu().catch(() => {}).then(finished('menu')),
        Promise.resolve(window.GameIntro?.prepare?.(p => { got.video = Math.max(got.video, p); report(); })).catch(() => {}).then(finished('video')),
      ];
      // A very slow connection must not trap the player: after 75 s stop downloading the video and let it stream instead.
      const small = Promise.race([Promise.all(tasks), wait(75000).then(() => { window.GameIntro?.fallback?.(); return Promise.all(tasks); })]);

      if (!gate) { small.then(() => runOpening(current)); return; }

      let pressed = false, started = false;
      const go = () => {
        if (started || !pressed || !ready || playback !== current || !title.isConnected) return;
        started = true;
        document.removeEventListener('keydown', onKey, true);
        document.removeEventListener('pointerup', onPointer, true);
        gate.gate.classList.add('out');
        setTimeout(() => gate.gate.remove(), 600);
        gate.gate.id = ''; // stop the BGM selector from treating the gate as still up
        runOpening(current);
      };
      const press = e => {
        e.preventDefault(); e.stopPropagation();
        pressed = true;
        window.GameBGM?.unlock?.();
        window.GameBGM?.prime?.();
        go();
      };
      const onKey = e => { if (e.repeat || MODIFIER_KEYS.has(e.key)) return; press(e); };
      const onPointer = e => { if (e.button > 0) return; press(e); };
      /* key-ok: the "press any key" gate owns the keyboard until go() removes it (press() stops the key) */
      document.addEventListener('keydown', onKey, true);
      document.addEventListener('pointerup', onPointer, true);

      small.then(async () => {
        if (playback !== current) return;
        await window.MipLoader?.still(gate.mip, true);
        if (playback !== current) return;
        ready = true;
        gate.msg.textContent = matchMedia('(pointer:coarse)').matches ? 'แตะหน้าจอเพื่อเริ่ม' : 'กดปุ่มใดก็ได้เพื่อเริ่ม';
        gate.gate.classList.add('ready');
        go();
      });
    }

    replay.addEventListener('click', () => playOpening(false));

    /* v98.348 · DEV SHORTCUT (nothing above is removed): the opening (black gate → logo → video → menu reveal) can be skipped so the game opens straight on the menu.
       Default = skipped while the game is being developed. The little button next to "ดูบทเปิดอีกครั้ง" switches it (remembered in localStorage 'projectA.skipIntro');
       ?intro=1 plays the opening once · ?intro=0 skips it once. "ดูบทเปิดอีกครั้ง" plays the whole opening whenever you want. */
    const SKIP_KEY = 'projectA.skipIntro';
    const skipOn = () => { const q = new URLSearchParams(location.search).get('intro'); if (q === '1') return false; if (q === '0') return true; try { return localStorage.getItem(SKIP_KEY) !== '0' } catch (e) { return true } };
    const toggle = document.createElement('button');
    toggle.className = 'ag-replay ag-skiptoggle'; toggle.type = 'button';
    /* v98.689 · "บทเปิด: เปิด/ปิด" — เปิด = the opening plays at start-up (white button) · ปิด = skipped, straight to the menu (grey button, white text) */
    const paintToggle = () => { const skip = (() => { try { return localStorage.getItem(SKIP_KEY) !== '0' } catch (e) { return true } })(); toggle.textContent = 'บทเปิด: ' + (skip ? 'ปิด' : 'เปิด'); toggle.classList.toggle('off', skip); toggle.title = skip ? 'ตอนนี้ข้ามบทเปิด เปิดเกมมาที่หน้าเมนูเลย · กดเพื่อเล่นบทเปิดทุกครั้ง' : 'ตอนนี้เล่นบทเปิดทุกครั้งที่เปิดเกม · กดเพื่อข้าม (เหมาะกับตอนพัฒนา)' };
    toggle.addEventListener('click', () => { let on = true; try { on = localStorage.getItem(SKIP_KEY) !== '0'; localStorage.setItem(SKIP_KEY, on ? '0' : '1') } catch (e) { } paintToggle() });
    paintToggle(); replay.after(toggle);
    /* v98.815 · the Reload Assets button is removed (Ctrl+Shift+R does the job) */
    if (skipOn() || reduced) {
      // Keep explicit fast-start preferences. With no preference the menu gets its own short logo animation.
      let instant = reduced || new URLSearchParams(location.search).get('intro') === '0';
      try { instant ||= localStorage.getItem(SKIP_KEY)==='1'; } catch {}
      /* straight to the menu: the menu's own pictures + font first (so nothing pops in), the intro music file is fetched in the background; the first click/key unlocks sound as always */
      Promise.race([preloadMenu().catch(() => {}), wait(3500)]).then(() => { if (title.isConnected) begin(instant); window.dispatchEvent(new Event('maker-intro-finished')) });   /* the village frame (village-town-bridge.js) waits for this event to start loading */
      try { window.GameBGM?.preloadIntro?.() } catch (e) { }
    } else playOpening(true);
  }

  if (document.readyState !== 'complete' && !document.getElementById('titleScreen')) {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
