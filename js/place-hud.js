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
    if (hud.parentNode !== row) row.prepend(hud);
    root.paintTownStatus(hud, false, W());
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
