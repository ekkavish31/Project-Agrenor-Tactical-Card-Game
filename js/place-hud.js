/* v98.1120 · the sub-map (village-place.html) uses the SAME top HUD as the village map: the status pill + the icon row (แผนที่ · วันนี้ · สมุดผนึก · ตัวเรา · ออกเดินทาง · เมนู).
   It is built by js/town-hud.js; this file only supplies what that script expects from the page: the row (#townGameMenu) with the hidden buttons it clicks, and the pill (#townGameHud).
   Load it BEFORE js/town-hud.js.  (v98.1407: the "กลับหมู่บ้าน" icon was removed — leave by walking to the exit). Hidden in ?edit=1 (the editor keeps its own tools). */
(function (root) {
  'use strict';
  if (root.__placeHud || /[?&]edit=1/.test(location.search)) return; root.__placeHud = 1;
  const $ = id => document.getElementById(id);
  /* v98.1408 · a sub-map / room frame must speak as 'project-a-place' (js/village-town-bridge.js only listens to that from the market frame; 'project-a-town' from there is dropped unless a walkable town map is open) — so the top icons (สมุดผนึก · ตัวเรา · วันนี้ ▸ กิจกรรม/สมุดหมู่บ้าน · เมนู) did nothing in the market and the rooms. The world map frame keeps 'project-a-town'. */
  const toParent = (type, id) => { try { parent.postMessage({ source: root.__hudWorld ? 'project-a-town' : 'project-a-place', type, id, place: new URLSearchParams(location.search).get('place') || undefined }, '*') } catch (e) { } };
  const W = () => { try { return parent.WorldState || root.WorldState } catch (e) { return root.WorldState } };
  const row = document.createElement('div'); row.id = 'townGameMenu'; row.className = 'town-icon-row';
  const stub = (tag, attrs, fn) => { const b = document.createElement(tag); if (tag === 'button') b.type = 'button'; for (const [k, v] of Object.entries(attrs || {})) b.setAttribute(k, v); b.onclick = fn; row.append(b); return b };
  for (const k of ['bag', 'character', 'deck', 'journal']) stub('button', { 'data-game': k }, () => toParent('menu', k));
  stub('button', { id: 'activities' }, () => toParent('menu', 'activities'));
  stub('button', { id: 'townMapBtn' }, () => { if ($('fit')) $('fit').click(); else toParent('menu', 'map') });   /* sub-map: its own view-all · a room (place-interior): the village map */                      /* the sub-map's own "see everything" view */
  stub('button', { class: 'town-go' }, () => toParent('menu', 'adventure'));
  stub('button', { id: 'elChart' }, () => { try { (parent.ElementWheel || root.ElementWheel)?.showChart() } catch (e) { } });
  document.body.append(row);
  document.documentElement.classList.add('place-hud');
  const css = document.createElement('style'); css.textContent = '#placeToolbar,#hud{display:none!important}'; document.head.append(css);   /* the old toolbar + text pill (kept in the page: its handlers are still wired) */

  /* the status pill: same markup as the village page (clock · wallet · HP · stamina) */
  const hud = document.createElement('div'); hud.id = 'townGameHud';
  function pill() {
    const w = W(); if (!w) return; const g = w.game(), n = w.now(), night = n.minutes >= w.LATE || n.minutes < 300;
    if (hud.parentNode !== row) row.prepend(hud);
    const ic = (d, n2) => `<img src="assets/icons/${d}/${n2}.webp" alt="" draggable="false">`, gl = i => `<i class="hg" style="background-position:${i % 4 * 100 / 3}% ${Math.floor(i / 4) * 100 / 3}%"></i>`,
      num = v => `<span class="hn">${String(Math.max(0, Math.round(v))).split('').map(c => gl(+c)).join('')}</span>`, st = Math.round(g.stamina ?? 100), hp = Math.round(g.hp),
      hh = String(Math.floor(n.minutes / 60) % 24).padStart(2, '0'), mm = String(Math.floor(n.minutes % 60)).padStart(2, '0');
    const sig = [w.heroName(), n.day, night, n.minutes | 0, hp, st, w.coins()].join('|'); if (hud.dataset.sig === sig) return; hud.dataset.sig = sig;
    hud.innerHTML = `<span class="hb-name"><b></b></span><span class="hb-sep"></span><span class="hb-chip" title="วันที่ ${n.day}">${ic('menu', 'calendar')}${num(n.day)}</span><span class="hb-chip" title="เวลา ${w.label(n.hour)}">${ic('pack', night ? 'dark' : 'light')}<span class="hn">${gl(+hh[0])}${gl(+hh[1])}<em></em>${gl(+mm[0])}${gl(+mm[1])}</span></span><span class="hb-sep"></span><span class="hb-chip" title="ชีวิต">${gl(12)}${num(hp)}</span><span class="hb-chip" title="แรง (stamina)">${gl(13)}${num(st)}</span><span class="hb-chip" title="เหรียญ">${gl(14)}${num(w.coins())}</span>`;
    hud.querySelector('.hb-name b').textContent = w.heroName();
  }
  setInterval(() => { if (!document.hidden) pill() }, 1000); setTimeout(pill, 300);
  root.PlaceHud = { refresh: pill };   /* v98.1431 · js/buy-fx.js redraws the pill first so the coin flash lands on the new number */

  /* v98.1407 · NO "กลับหมู่บ้าน" icon (creator 4 Dec 2026): a sub-map / room is left by WALKING to its exit / door (same as the world map: going home is a walk or a พลุเรียกเกวียน, not a button).
     Only the world map still drops its "แผนที่" icon (it IS the map) once js/town-hud.js has built the row. */
  let tries = 0; const t = setInterval(() => {
    if (++tries > 40) { clearInterval(t); return }
    if (!row.querySelector('.hud-ico')) return; clearInterval(t);
    if (root.__hudWorld) row.querySelector('[data-hud="map"]')?.remove();
  }, 100);
})(window);
