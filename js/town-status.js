/* Shared village HUD: the town plate (name · day · clock · coins) top left, the two of us (health · stamina) bottom left.
   The game clock remains the sole source of time. Look: css/leather-ui.css. The .hb-chip titles are read by js/buy-fx.js, the character lesson (js/story-quests.js HUD_ST) and tools/e2e-village-3d.cjs. */
window.paintTownStatus = function (hud, EDIT_PAGE = false, W = window.WorldState) {
  if (!W || EDIT_PAGE) { hud.hidden = true; return }
  const root = document.documentElement; root.classList.add('lu-hud'); document.body.classList.add('lu-page');
  hud.hidden = false; if (hud.parentNode !== document.body) { document.body.append(hud) } if (hud.style.cssText) hud.style.cssText = '';
  const g = W.game(), n = W.now(), pct = (a, b) => Math.max(0, Math.min(100, Math.round(a / Math.max(1, b) * 100)));
  const st = Math.round(g.stamina ?? 100), hp = Math.round(g.hp ?? 60), maxHp = Math.max(g.maxHp || 60, hp), maxSt = Math.max(g.maxStamina || 100, st);
  const title = document.querySelector('#hud3dTitle h1, body>header h1')?.textContent?.trim() || '', place = title.replace(/^หมู่บ้าน(?=.)/, '') || 'เฟิร์นเวล';
  const m = Math.floor(n.minutes), clock = String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const hero = (window.HeroVariant || (() => { try { return parent.HeroVariant } catch (e) { } })())?.get?.() === 'female' ? 'female' : 'male';
  const mates = (g.village?.party || []).filter(p => p && p.max > 0).slice(0, 3);
  const shape = [hero, ...mates.map(p => p.key)].join('|');
  if (hud.dataset.shape !== shape) {
    hud.dataset.shape = shape;
    const bar = (cls, t) => `<span class="hb-chip ${cls}" title="${t}"><i></i></span>`;
    const face = k => k === 'hero' ? `hero-${hero}` : k === 'sib' ? `hero-${hero === 'male' ? 'female' : 'male'}` : String(k).replace(/[^\w-]/g, '');
    const who = (k, mate) => `<div class="hb-who${mate ? ' mate' : ''}" data-k="${face(k) && String(k)}"><span class="hb-face"><img src="assets/portraits/${face(k)}-neutral.webp" alt="" draggable="false" onerror="this.closest('.hb-who').remove()"></span><span class="hb-bars">${bar('hp', 'ชีวิต')}${mate ? '' : bar('st', 'แรง (stamina)')}</span></div>`;
    hud.innerHTML = `<div class="hb-top"><div class="hb-place"><b></b><div class="hb-when"><span class="hb-chip" title="วันที่"></span>·<span class="hb-chip" title="เวลา"></span></div></div><span class="hb-chip hb-coins" title="เหรียญ"><i class="lu-coin"></i><span></span></span></div><div class="hb-party">${who('hero')}${mates.map(p => who(p.key, true)).join('')}</div>`;
  }
  // Only what changed is written, so a clock tick never reloads a picture and a lesson's target stays attached.
  const text = (sel, v) => { const e = hud.querySelector(sel); if (e && e.textContent !== v) e.textContent = v };
  text('.hb-place b', place); text('.hb-when [title="วันที่"]', 'วันที่ ' + n.day); text('.hb-when [title="เวลา"]', clock + ' น.'); text('.hb-coins span', Number(W.coins()).toLocaleString('en-US'));
  const fill = (e, v, max) => { if (!e) return; const p = pct(v, max), i = e.firstElementChild; if (i.style.width !== p + '%') i.style.width = p + '%'; e.classList.toggle('low', p <= 30); const t = v + ' / ' + max; if (e.getAttribute('aria-label') !== t) e.setAttribute('aria-label', t) };
  const row = k => hud.querySelector(`.hb-who[data-k="${CSS.escape(String(k))}"]`), me = row('hero'); fill(me?.querySelector('.hp'), hp, maxHp); fill(me?.querySelector('.st'), st, maxSt);
  for (const p of mates) fill(row(p.key)?.querySelector('.hp'), Math.round(p.hp), p.max);
};
