/* v98.906 · RUN SLOTS — 5 runs (playthroughs), each with its own auto save and its own manual saves.
   • The game keeps writing its usual keys (the WORKING COPY: three-card-forge-v4, world, mind, clock …). That is the active run.
   • Choosing a run happens on the title screen (New Game → pick a slot · Load → pick a run, then its auto save or one of its manual saves).
     From then on the active run is AUTO SAVED: a copy of every progress key goes to 'projectA.run.N' (every few seconds when something changed, and when the page is hidden / closed).
   • Manual saves (the 💾 / 📂 menu in game) belong to the active run: 'projectA.run.N.m.1..3'. They never mix between runs.
   • Switching run = copy that run's data over the working keys, then reload the page (js/title-screen.js reads the save right after this file, so every frame sees the same save).
   Keys: 'projectA.runs' (registry) · 'projectA.run.N' (auto) · 'projectA.run.N.m.I' (manual). All are 'save' keys for js/editor-store.js.
   Must load BEFORE js/title-screen.js and js/core.js. */
(function (root) {
  'use strict';
  const N = 5, MANUAL = 3, REG = 'projectA.runs', PENDING = 'projectA.pendingRun', HOME = 'projectA.startHome', RESUME = 'projectA.resume';
  const FORGE = 'three-card-forge-v4';
  const AUTO_KEYS = [FORGE, 'project-a-started-v1', 'agrenor-world-v1', 'agrenor-mind-v1', 'agrenor-clock-v1', 'agrenor-standalone-v1', RESUME];
  const MANUAL_KEYS = AUTO_KEYS.filter(k => k !== RESUME);
  const ls = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v); return true } catch (e) { warning = 'บันทึกไม่ได้ (พื้นที่เบราว์เซอร์เต็ม) · ลบ Run ที่ไม่ใช้หรือเซฟเก่าก่อน'; return false } }, del: k => { try { localStorage.removeItem(k) } catch (e) { } } };
  const json = k => { try { return JSON.parse(ls.get(k) || 'null') } catch (e) { return null } };
  const runKey = n => 'projectA.run.' + n, manKey = (n, i) => 'projectA.run.' + n + '.m.' + i;
  let warning = '';
  /* ---------- v98.1080 · TIME MACHINE (dev) — an automatic checkpoint at every story step, rewind to any of them ----------
     'projectA.tm' = [{id, run, t, step, title, text, old?}] · 'projectA.tm.<id>' = {data:{…progress keys…}} · at most TM_MAX per run (oldest dropped).
     A rewind first keeps the CURRENT line as a checkpoint (old:true "สายเดิม") so nothing is lost, then loads the chosen one and starts at home. */
  const TM_KEY = 'projectA.tm', TM_PRE = 'projectA.tm.', TM_PENDING = 'projectA.pendingTm', TM_MAX = 20;
  const tmList = () => { const l = json(TM_KEY); return Array.isArray(l) ? l : [] };
  const tmPut = l => ls.set(TM_KEY, JSON.stringify(l));
  const tmDev = () => { try { return localStorage.getItem('projectA.dev') === '1' || !!JSON.parse(localStorage.getItem('projectA.github') || '{}').token } catch (e) { return false } };
  function tmSnap(extra) {
    const g = json(FORGE); if (!hasProgress(g)) return null;
    const run = reg().active || 0; let list = tmList(); const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    if (extra.step && !extra.old) { for (const e of list.filter(x => x.run === run && !x.old && x.step === extra.step)) { ls.del(TM_PRE + e.id) } list = list.filter(x => !(x.run === run && !x.old && x.step === extra.step)) }   /* the same step again: keep only the latest */
    const entry = { id, run, t: Date.now(), text: summary(g), thumb: thumbNow(true), ...extra };
    let ok = ls.set(TM_PRE + id, JSON.stringify({ data: copyOut(MANUAL_KEYS) })), guard = 0;
    while (!ok && list.length && guard++ < 6) { const o = list.shift(); ls.del(TM_PRE + o.id); ok = ls.set(TM_PRE + id, JSON.stringify({ data: copyOut(MANUAL_KEYS) })) }   /* browser storage full: drop the oldest and retry */
    if (!ok) return null;
    list.push(entry);
    const mine = list.filter(x => x.run === run); while (mine.length > TM_MAX) { const o = mine.shift(); ls.del(TM_PRE + o.id); list = list.filter(x => x.id !== o.id) }
    tmPut(list); return entry;
  }

  /* ---------- v98.1332 · THUMBNAIL of where the hero is: the visible game canvases (the village / place / world frames, nested frames included) are drawn, in page order,
     into a 320×180 JPEG (≈10–15 KB) kept with the save. A blank picture (loading screen, black cut) is thrown away and the last good one is kept. ---------- */
  let lastThumb = '', lastShot = 0, closing = false;
  function shot() {
    try {
      const W = 320, H = 180, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
      g.fillStyle = '#10161c'; g.fillRect(0, 0, W, H); const vw = Math.max(1, innerWidth), vh = Math.max(1, innerHeight); let n = 0;
      const walk = (win, ox, oy, depth) => {
        const d = win.document; for (const el of d.querySelectorAll('canvas,iframe')) {
          const r = el.getBoundingClientRect(), cs = win.getComputedStyle(el); if (r.width < 8 || r.height < 8 || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
          if (el.tagName === 'IFRAME') { if (depth < 3) try { walk(el.contentWindow, ox + r.left, oy + r.top, depth + 1) } catch (e) { } continue }
          if (r.width * r.height < vw * vh * .2) continue;
          try { g.drawImage(el, (ox + r.left) * W / vw, (oy + r.top) * H / vh, r.width * W / vw, r.height * H / vh); if (depth > 0) n++ } catch (e) { }   /* only a canvas inside a game frame counts: the title screen / menus alone are not a place */
        }
      };
      walk(window, 0, 0, 0); if (!n) return '';
      const px = g.getImageData(0, 0, W, H).data; let sum = 0, cnt = 0; for (let i = 0; i < px.length; i += 160) { sum += px[i] + px[i + 1] + px[i + 2]; cnt++ } if (sum / cnt / 3 < 14) return '';   /* black / loading */
      return c.toDataURL('image/jpeg', .6);
    } catch (e) { return '' }
  }
  const onTitle = () => !!document.getElementById('titleScreen') || !!document.getElementById('gameLoader') || document.documentElement.classList.contains('title-boot');   /* title / loading screen on top: the game frames underneath are not drawn yet */
  const thumbNow = force => { if (document.hidden || closing || onTitle()) return lastThumb;   /* the page is going away: its canvases are already cleared — keep the last good picture */
    const now = Date.now(); if (force || now - lastShot > 45000 || !lastThumb) { const t = shot(); if (t) { lastThumb = t; lastShot = now } } return lastThumb };
  function summary(g) { if (!g) return 'ว่าง'; const v = g.village || {}, h = Math.floor((g.minutes || 480) / 60), m = (g.minutes || 480) % 60; return `${v.heroName || 'นักผจญภัย'} · Lv.${v.character?.level || 1} · วันที่ ${g.day || 1} · ${h}:${String(m).padStart(2, '0')}` }
  const hasProgress = g => !!g && !!(ls.get('project-a-started-v1') || g.village?.heroName || g.day > 1 || g.inventory?.length || g.wins);
  function reg() { const r = json(REG); return r && typeof r === 'object' && r.runs ? r : { v: 1, active: 0, runs: {} } }
  function putReg(r) { ls.set(REG, JSON.stringify(r)) }
  const copyOut = keys => { const d = {}; for (const k of keys) d[k] = ls.get(k); return d };
  const copyIn = (data, keys) => { for (const k of keys) { const v = data ? data[k] : null; if (v == null) ls.del(k); else ls.set(k, v) } };

  /* ---------- boot: migrate once · apply a pending run switch ---------- */
  function boot() {
    let r = reg(), changed = false;
    /* first time with this system: whatever is in the working copy becomes Run 1 (and the old three manual slots become its manual saves) */
    if (!r.active && !Object.keys(r.runs).length) {
      const g = json(FORGE);
      if (hasProgress(g)) {
        r.active = 1; r.runs[1] = { at: Date.now(), text: summary(g), created: Date.now() };
        ls.set(runKey(1), JSON.stringify({ at: Date.now(), text: summary(g), data: copyOut(AUTO_KEYS) }));
        for (let i = 1; i <= MANUAL; i++) { const o = json('projectA.slot.' + i); if (o?.data) { ls.set(manKey(1, i), JSON.stringify(o)); ls.del('projectA.slot.' + i) } }
        changed = true;
      }
    }
    let p = null; try { p = JSON.parse(sessionStorage.getItem(PENDING) || 'null'); sessionStorage.removeItem(PENDING) } catch (e) { }
    if (p && p.n >= 1 && p.n <= N) {
      const o = p.kind === 'manual' ? json(manKey(p.n, p.i)) : json(runKey(p.n));
      if (o?.data) {
        if (p.kind === 'manual') { copyIn(o.data, MANUAL_KEYS); ls.del(RESUME); try { sessionStorage.setItem(HOME, '1') } catch (e) { } }
        else copyIn(o.data, AUTO_KEYS);
        r.active = p.n; if (!r.runs[p.n]) r.runs[p.n] = { created: Date.now() }; changed = true; try { sessionStorage.setItem('projectA.autoEnter', '1') } catch (e) { }   /* v98.1332 · pressing Load / a rewind goes straight into the game */
        try { sessionStorage.removeItem('project-a-newgame') } catch (e) { }
      }
    }
    /* v98.1080 · TIME MACHINE: a pending rewind (set by RunSlots.tm.rewind) copies that checkpoint over the working keys and starts at home, like loading a manual save */
    let q = null; try { q = sessionStorage.getItem(TM_PENDING); sessionStorage.removeItem(TM_PENDING) } catch (e) { }
    if (q) { const e = tmList().find(x => x.id === q), o = e && json(TM_PRE + q);
      if (o?.data) { copyIn(o.data, MANUAL_KEYS); ls.del(RESUME); try { sessionStorage.setItem(HOME, '1'); sessionStorage.removeItem('project-a-newgame') } catch (er) { } if (e.run) { r.active = e.run; if (!r.runs[e.run]) r.runs[e.run] = { created: Date.now() }; changed = true } try { sessionStorage.setItem('projectA.autoEnter', '1') } catch (er) { } } }
    if (changed) putReg(r);
  }

  /* ---------- auto save: working copy → the active run ---------- */
  let last = '';
  function mirror(force) {
    const r = reg(); if (!r.active) return false;
    const g = json(FORGE); if (!hasProgress(g)) return false;     /* nothing to keep (new game just cleared, or before the first save) */
    const data = copyOut(AUTO_KEYS), sig = AUTO_KEYS.map(k => (data[k] || '').length + ':' + (data[k] || '').slice(-40)).join('|');
    if (!force && sig === last) return true; last = sig;
    const now = Date.now(); r.runs[r.active] = { ...(r.runs[r.active] || { created: now }), at: now, text: summary(g) };
    const thumb = thumbNow(force) || json(runKey(r.active))?.thumb || '';   /* never lose the last good picture (the title screen cannot take a new one) */
    const ok = ls.set(runKey(r.active), JSON.stringify({ at: now, text: summary(g), thumb, data }));
    if (ok) putReg(r); return ok;
  }
  /* ---------- manual saves of the active run ---------- */
  function hostSave() { try { let w = root; for (let i = 0; i < 4; i++) { if (typeof w.save === 'function' && w.s && w.s.village) { w.save(); return } if (w.parent === w) break; w = w.parent } } catch (e) { } }
  const api = {
    N, MANUAL, keys: () => AUTO_KEYS.slice(), warning: () => warning,
    active: () => reg().active || 0,
    /* the five runs for the title screen: { n, empty, text, at, active, manual:[{i,empty,text,at}×3] } */
    list() { const r = reg(); return Array.from({ length: N }, (_, k) => { const n = k + 1, d = r.runs[n], o = json(runKey(n)); const empty = !o?.data;
      return { n, empty, active: r.active === n, text: empty ? 'ว่าง' : (o.text || d?.text || ''), at: empty ? 0 : (o.at || d?.at || 0), thumb: empty ? '' : (o.thumb || ''),
        manual: Array.from({ length: MANUAL }, (_, j) => { const m = json(manKey(n, j + 1)); return { i: j + 1, empty: !m?.data, text: m?.data ? m.text : 'ว่าง', at: m?.at || 0, thumb: m?.thumb || '' } }) } }) },
    anyRun: () => api.list().some(x => !x.empty),
    /* New Game in slot n: the current run is kept, slot n is emptied (its manual saves too) and becomes the active run. The caller then clears the working keys. */
    beginNew(n) { mirror(true); const r = reg(); ls.del(runKey(n)); for (let i = 1; i <= MANUAL; i++) ls.del(manKey(n, i)); r.active = n; r.runs[n] = { created: Date.now(), at: Date.now(), text: 'เกมใหม่' }; putReg(r); last = ''; lastThumb = ''; lastShot = 0; return true },
    /* load run n (auto save) / one of its manual saves: remember the choice and reload — boot() above applies it before the game reads anything */
    load(n, kind = 'auto', i = 0) { const o = kind === 'manual' ? json(manKey(n, i)) : json(runKey(n)); if (!o?.data) return false; mirror(true);
      try { sessionStorage.setItem(PENDING, JSON.stringify({ n, kind, i })) } catch (e) { return false } try { top.location.reload() } catch (e) { location.reload() } return true },
    /* v98.1411 · delete from the load dialog: a manual save, or a whole Run (auto save + its manual saves). Deleting the active Run also clears the working copy so nothing re-adopts it. */
    remove(n, kind = 'auto', i = 0) { const r = reg();
      if (kind === 'manual') { ls.del(manKey(n, i)); return true }
      ls.del(runKey(n)); for (let k = 1; k <= MANUAL; k++) ls.del(manKey(n, k)); delete r.runs[n];
      if (r.active === n) { r.active = 0; for (const k of AUTO_KEYS) ls.del(k); last = '' }
      putReg(r); return true },
    mirror,
    manual: {
      info: i => { const n = reg().active; return n ? json(manKey(n, i)) : null },
      save(i) { let n = reg().active; if (!n) { const free = api.list().find(x => x.empty); n = free ? free.n : 1; const r = reg(); r.active = n; r.runs[n] = { created: Date.now() }; putReg(r) }
        hostSave(); const g = json(FORGE); if (!g) return false; const now = Date.now(); const ok = ls.set(manKey(n, i), JSON.stringify({ at: now, text: summary(g), thumb: thumbNow(true), data: copyOut(MANUAL_KEYS) })); mirror(true); return ok },
      load(i) { const n = reg().active; return n ? api.load(n, 'manual', i) : false }
    },
    summary
  };

  /* ---------- picker dialog (title screen) ----------
     ui('new', n => …)  : choose which of the 5 runs the new game goes into (an occupied run needs a second click to be replaced)
     ui('load')         : every run with its auto save and manual saves; a click loads it (the page reloads) */
  api.ui = function (mode, cb) {
    document.getElementById('runSlotsUI')?.remove();
    const d = document.createElement('div'); d.id = 'runSlotsUI';
    d.style.cssText = 'position:fixed;inset:0;z-index:2100;display:flex;align-items:center;justify-content:center;background:#000a;font:15px/1.5 AgThai,system-ui,Tahoma,sans-serif';
    const when = t => t ? new Date(t).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' }) : '';
    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    /* v98.1088 · pick a slot (it turns into a paper card, dark ink) and then press the Start button: nothing happens on the slot click itself */
    const css = 'display:block;width:100%;text-align:left;margin:5px 0;cursor:pointer';
    const th = t => t ? `<img class="rs-th" src="${t}" alt="">` : '<span class="rs-th rs-th0">🏞</span>';   /* v98.1332 · where the hero was when the save was made */
    const rows = api.list().map(r => {
      if (mode === 'new') return `<button class="rs-slot" style="${css}" aria-pressed="false" data-n="${r.n}" data-full="${r.empty ? '' : '1'}"><b>Run ${r.n}</b>${r.active ? ' · กำลังเล่น' : ''} · ${esc(r.empty ? 'ว่าง' : r.text)}<br><small data-hint>${r.empty ? 'เริ่มเกมใหม่ที่ช่องนี้' : 'มีเซฟอยู่แล้ว · เริ่มใหม่จะแทนที่ (เซฟมือของ Run นี้ถูกลบด้วย)'}</small></button>`;
      if (r.empty) return '';
      return `<div class="rs-group"><b>Run ${r.n}</b>${r.active ? ' · กำลังเล่น' : ''}`
        + `<button class="rs-slot rs-wt" style="${css}" aria-pressed="false" data-n="${r.n}" data-kind="auto">${th(r.thumb)}<span>เซฟอัตโนมัติ · ${esc(r.text)}<br><small>${when(r.at)}</small></span><span class="rs-del" role="button" tabindex="0" data-del="auto" data-n="${r.n}" title="ลบทั้ง Run นี้">🗑 ลบ Run</span></button>`
        + r.manual.filter(m => !m.empty).map(m => `<button class="rs-slot rs-wt" style="${css}" aria-pressed="false" data-n="${r.n}" data-kind="manual" data-i="${m.i}">${th(m.thumb)}<span>💾 เซฟมือ ${m.i} · ${esc(m.text)}<br><small>${when(m.at)}</small></span><span class="rs-del" role="button" tabindex="0" data-del="manual" data-n="${r.n}" data-i="${m.i}" title="ลบเซฟนี้">🗑 ลบ</span></button>`).join('') + '</div>';
    }).join('');
    /* v98.1122 · VA shared parchment and stitched leather frame. */
    d.innerHTML = `<style>
#runSlotsUI .rs-panel{box-sizing:border-box;display:flex;flex-direction:column;width:min(600px,calc(100vw - 24px));max-height:calc(100dvh - 32px);padding:12px 14px;border:32px solid transparent;border-image:url(assets/ui/va-frame.webp) 128 fill / 32px / 0 stretch;border-radius:0;background:none;color:#493019;filter:drop-shadow(0 14px 26px #0009)}
#runSlotsUI h2{flex:none;margin:0 0 12px;color:#573611;font-size:23px;line-height:1.4}
#runSlotsUI .rs-list{min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:2px 4px 3px;scrollbar-color:#aa8046 #ead6ab}
#runSlotsUI .rs-group{margin:8px 0;padding:8px;border:1px solid #a5804b66;border-radius:5px;background:#fff5d533}
#runSlotsUI .rs-slot,#runSlotsUI .rs-close{box-sizing:border-box;padding:10px 12px;border:1px solid #ad874d;border-radius:5px;background:linear-gradient(#fff3d6dd,#ead5aaa6);color:#493019;font:inherit;box-shadow:inset 0 1px #fff8,0 2px 3px #6a42151c;text-shadow:none}
#runSlotsUI .rs-del{flex:none;margin-left:auto;padding:5px 9px;border:1px solid #a4503a;border-radius:5px;background:#fff0e0aa;color:#8a2f1c;font-size:13px;white-space:nowrap;cursor:pointer}#runSlotsUI .rs-del:hover,#runSlotsUI .rs-del.sure{background:#c8452d;color:#fff;border-color:#8a2f1c}
#runSlotsUI .rs-slot small{color:#765a36;line-height:1.5}
#runSlotsUI .rs-wt{display:flex!important;gap:12px;align-items:center}#runSlotsUI .rs-th{flex:none;width:128px;height:72px;object-fit:cover;border-radius:4px;border:1px solid #8b6a3a;box-shadow:0 1px 3px #0005;background:#2a2218}#runSlotsUI .rs-th0{display:flex;align-items:center;justify-content:center;font-size:26px;opacity:.6}
#runSlotsUI .rs-slot:hover,#runSlotsUI .rs-close:hover{background:#fff0c9;border-color:#89602c}
#runSlotsUI .rs-slot[aria-pressed=true]{background:linear-gradient(#ffe9aa,#e7c47c)!important;color:#3e2913!important;border-color:#92601d!important;box-shadow:inset 4px 0 #8a5222,0 0 0 2px #b783314d}
#runSlotsUI .rs-slot[aria-pressed=true] small{color:#604018}
#runSlotsUI button:focus-visible{outline:3px solid #8d652a;outline-offset:2px}
#runSlotsUI .rs-note{flex:none;margin:10px 0 0;min-height:1.5em;font-size:13px;color:#775433}
#runSlotsUI .rs-bar{flex:none;display:flex;gap:10px;margin:12px 0 0}
#runSlotsUI .rs-bar>button{flex:1 1 0;margin:0!important;width:auto!important;min-height:46px;text-align:center;font:700 17px/1.4 AgThai,system-ui,sans-serif}
#runSlotsUI .rs-go{box-sizing:border-box;display:block;padding:10px 14px;border-radius:5px;border:1px solid #8b5a1f;background:linear-gradient(#f4d68e,#d4a34e);color:#3e2810;box-shadow:inset 0 1px #fff8,0 2px 0 #956b31;cursor:pointer}
#runSlotsUI .rs-go:hover:not(:disabled){background:linear-gradient(#ffe7ab,#e7ba65)}
#runSlotsUI .rs-go:disabled{cursor:not-allowed;background:#d4c8ae;border-color:#b4a489;color:#827561;box-shadow:none}
@media(max-width:480px),(max-height:560px){#runSlotsUI .rs-panel{border-width:24px;border-image-width:24px;padding:8px;max-height:calc(100dvh - 16px)}#runSlotsUI h2{font-size:20px;margin-bottom:8px}#runSlotsUI .rs-slot{padding:8px 10px}#runSlotsUI .rs-bar{margin-top:8px}}
</style>`
      + `<div class="rs-panel"><h2>${mode === 'new' ? 'เริ่มเกมใหม่ · เลือกช่อง Run' : '📂 โหลดเกม · เลือก Run'}</h2><div class="rs-list">${rows || '<p>ยังไม่มีเซฟ</p>'}</div>`
      + `<p class="rs-note">เลือกช่องก่อน แล้วกดปุ่มด้านล่าง</p>`
      + `<div class="rs-bar"><button class="rs-go" type="button" disabled>${mode === 'new' ? 'Start · เริ่มเกม' : 'Start · โหลด'}</button><button class="rs-close" style="${css};text-align:center" data-x="1">ปิด</button></div></div>`;
    document.body.append(d);
    let sel = null; const go = d.querySelector('.rs-go'), note = d.querySelector('.rs-note');
    const pick = b => { sel = b; d.querySelectorAll('.rs-slot').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); go.disabled = false;
      note.textContent = mode === 'new' && b.dataset.full ? '⚠ Run นี้มีเซฟอยู่ · กด Start จะเริ่มใหม่ทับ' : 'พร้อมแล้ว · กด Start'; note.style.color = mode === 'new' && b.dataset.full ? '#98451e' : '#38612d' };
    const start = () => { if (!sel) return; const n = +sel.dataset.n; d.remove(); if (mode === 'new') cb && cb(n); else api.load(n, sel.dataset.kind || 'auto', +sel.dataset.i || 0) };
    d.onclick = e => {
      const x = e.target.closest('.rs-del'); if (x) { e.stopPropagation(); if (!x.classList.contains('sure')) { x.classList.add('sure'); x.textContent = 'กดอีกครั้งเพื่อลบ'; clearTimeout(x._t); x._t = setTimeout(() => { x.classList.remove('sure'); x.textContent = x.dataset.del === 'auto' ? '🗑 ลบ Run' : '🗑 ลบ' }, 4000); return }
        api.remove(+x.dataset.n, x.dataset.del, +x.dataset.i || 0); if (sel && x.closest('.rs-slot') === sel) sel = null; d.remove(); api.ui(mode, cb); return }
      const b = e.target.closest('button'); if (e.target === d || b?.dataset.x) { d.remove(); return }
      if (b === go) { start(); return } if (b?.classList.contains('rs-slot')) pick(b);
    };
    d.addEventListener('keydown', e => { if (e.key === 'Escape') d.remove(); else if (e.key === 'Enter' && e.target.closest?.('.rs-del')) { e.preventDefault(); e.target.click() } else if (e.key === 'Enter' && sel && !e.target.closest?.('.rs-slot')) { e.preventDefault(); start() } });
    d.querySelector('button')?.focus();
  };
  api.tm = {
    dev: tmDev,
    /* called by js/story-quests.js each time the story moves to a new step */
    mark() { try { const S = root.Story, st = S?.state?.(); if (!st || st.mode === 'off' || st.mode === 'offer') return null; const x = S.steps?.[st.i]; return tmSnap({ step: st.mode === 'done' ? 'end' : (x?.id || 'step' + st.i), title: st.mode === 'done' ? 'จบเรื่องหลักช่วงนี้' : (x?.title || '') }) } catch (e) { return null } },
    list: () => { const act = reg().active || 0; return tmList().filter(x => x.run === act || !x.run).sort((a, b) => b.t - a.t) },
    /* v98.1332 · every checkpoint of every Run, grouped: [{ run, active, items:[…newest first] }] — each Run keeps its own rewinds (TM_MAX per run) */
    groups: () => { const act = reg().active || 0, all = tmList(), runs = [...new Set(all.map(x => x.run || 0))].sort((a, b) => (b === act) - (a === act) || a - b); return runs.map(n => ({ run: n, active: n === act, items: all.filter(x => (x.run || 0) === n).sort((a, b) => b.t - a.t) })) },   /* run 0 = taken before any Run slot existed: shown for whatever run is active */
    rewind(id) { const e = tmList().find(x => x.id === id); if (!e || !json(TM_PRE + id)?.data) return false; mirror(true); tmSnap({ old: true, step: e.step, title: 'สายเดิม · ก่อนย้อนไป "' + (e.title || e.step) + '"' });
      try { sessionStorage.setItem(TM_PENDING, id) } catch (er) { return false } try { top.location.reload() } catch (er) { location.reload() } return true },
    remove(id) { ls.del(TM_PRE + id); tmPut(tmList().filter(x => x.id !== id)) },
    ui() {
      document.getElementById('runSlotsTm')?.remove();
      const d = document.createElement('div'); d.id = 'runSlotsTm'; d.style.cssText = 'position:fixed;inset:0;z-index:2100;display:flex;align-items:center;justify-content:center;background:#000a;font:15px/1.5 AgThai,system-ui,Tahoma,sans-serif';
      const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'เมื่อกี้' : m < 60 ? m + ' นาทีก่อน' : m < 1440 ? Math.round(m / 60) + ' ชม.ก่อน' : Math.round(m / 1440) + ' วันก่อน' };
      const css = 'display:block;width:100%;text-align:left;margin:4px 0;padding:8px 12px;border-radius:9px;border:1px solid #b9c48a77;background:#1d2f29;color:#f5e6c4;font:inherit;cursor:pointer';
      const one = e => `<button style="${css}${e.old ? ';border-style:dashed' : ''};display:flex;gap:12px;align-items:center" data-id="${e.id}">${e.thumb ? `<img src="${e.thumb}" alt="" style="flex:none;width:128px;height:72px;object-fit:cover;border-radius:6px;border:1px solid #b9c48a77">` : '<span style="flex:none;width:128px;height:72px;display:flex;align-items:center;justify-content:center;font-size:26px;opacity:.5;border-radius:6px;border:1px dashed #b9c48a55">🏞</span>'}<span><b>${e.old ? '↩ ' : '⏪ '}${esc(e.old ? e.title : 'ก่อน: ' + (e.title || e.step))}</b><br><small data-hint style="color:#cdbb92">${esc(e.text)} · ${ago(e.t)}</small></span></button>`;
      /* v98.1332 · one block per Run (the Run being played first) — each Run keeps its own rewinds */
      const rows = api.tm.groups().map(G => `<div style="margin:10px 0 4px;padding-top:6px;border-top:1px solid #b9c48a44"><b style="color:#ffe7a6">${G.run ? 'Run ' + G.run : 'เช็กพอยต์เก่า (ก่อนมีระบบ Run)'}</b>${G.active ? ' <span style="color:#9fe0a0">· กำลังเล่น</span>' : ''} <small style="color:#cdbb92">· ${G.items.length} จุด</small></div>` + G.items.map(one).join('')).join('');
      d.innerHTML = `<div style="width:min(620px,calc(100vw - 24px));max-height:calc(100dvh - 40px);overflow:auto;padding:18px;border-radius:14px;background:#14231ff7;border:1px solid #b9c48a77;color:#f5e6c4"><h2 style="margin:0 0 4px">⏪ ย้อนโปรเกรส (dev)</h2><p style="margin:0 0 8px;color:#cdbb92;font-size:13px">เช็กพอยต์อัตโนมัติทุกครั้งที่เควสขยับไปขั้นใหม่ (เก็บ ${TM_MAX} ล่าสุดต่อ Run · แยกกันแต่ละ Run) · กดย้อน = เข้าเกมที่จุดนั้นทันที (เริ่มที่บ้าน) · สายที่เล่นอยู่ถูกเก็บเป็น "↩ สายเดิม" ย้อนกลับมาได้</p>${rows || '<p>ยังไม่มีเช็กพอยต์ — เล่นต่อจนเควสขยับขั้นแล้วจะมาเอง</p>'}<button style="${css};text-align:center" data-x="1">ปิด</button></div>`;
      document.body.append(d);
      d.onclick = e => { const b = e.target.closest('button'); if (e.target === d || b?.dataset.x) { d.remove(); return } if (!b?.dataset.id) return;
        if (!b.dataset.sure) { b.dataset.sure = 1; b.querySelector('[data-hint]').textContent = 'กดอีกครั้งเพื่อยืนยัน · เกมจะโหลดใหม่ที่จุดนี้'; return } d.remove(); api.tm.rewind(b.dataset.id) };
      d.addEventListener('keydown', e => { if (e.key === 'Escape') d.remove() }); d.querySelector('button')?.focus();
    }
  };
  root.RunSlots = api;

  boot();
  if (!(new URLSearchParams(location.search).has('editor')) && root.top === root) {
    const tick = () => { try { mirror(false) } catch (e) { } };
    setInterval(tick, 6000);
    for (const ev of ['pagehide', 'beforeunload']) addEventListener(ev, () => { closing = true; try { mirror(true) } catch (e) { } });
    document.addEventListener('visibilitychange', () => { if (document.hidden) tick() });
  }
})(globalThis);
