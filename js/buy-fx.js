/* v98.1431 · BuyFx — feedback of a purchase in a shop (USER-TODO ⑫ Juiciness (ก) · docs/audit/JUICE-AUDIT-TH.md row "ซื้อของในร้าน" 3.6/10).
   Creator's go-ahead 5 Dec 2026 ("ทำ"): coin sound (the existing `coins` recording) + the item's icon pops from the button and flies to the HUD's
   character/bag icon + the coin number on the HUD pill flashes and shows −N. NOT the full-screen ItemGet scene (buying is a small thing).
   API: BuyFx.play({ from: DOMRect|Element, icon: '🧪', cost: 12 })  — icon optional (a service such as healing only clinks and flashes).
   Honours prefers-reduced-motion (no flight, the flash stays). Never throws. */
(function (root) {
  'use strict';
  const doc = root.document; if (!doc) return;
  const reduce = () => { try { return root.matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) { return false } };
  const rectOf = x => !x ? null : x.getBoundingClientRect ? x.getBoundingClientRect() : x;
  const mid = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  let css = false;
  function style() {
    if (css) return; css = true; const s = doc.createElement('style');
    s.textContent = '.buyfx-fly{position:fixed;z-index:99999;pointer-events:none;font-size:30px;line-height:1;filter:drop-shadow(0 2px 3px rgba(0,0,0,.55));will-change:transform,opacity}'
      + '.buyfx-flash{animation:buyfxFlash .7s ease-out}@keyframes buyfxFlash{0%{filter:brightness(2.2) saturate(1.6);transform:scale(1.18)}100%{filter:none;transform:none}}'
      + '.buyfx-minus{position:fixed;z-index:99999;pointer-events:none;font:700 15px/1 system-ui,sans-serif;color:#ffd77a;text-shadow:0 1px 2px #000,0 0 6px #7a4a00;animation:buyfxMinus .9s ease-out forwards}'
      + '@keyframes buyfxMinus{0%{opacity:0;transform:translate(-50%,-2px)}15%{opacity:1}100%{opacity:0;transform:translate(-50%,22px)}}';
    doc.head.append(s);
  }
  const coinChip = () => doc.querySelector('#townGameHud [title="เหรียญ"]');
  const bagIcon = () => doc.querySelector('[data-hud="character"]') || doc.querySelector('[data-game="bag"]') || coinChip();
  function flash(cost) {
    const c = coinChip(); if (!c) return;
    c.classList.remove('buyfx-flash'); void c.offsetWidth; c.classList.add('buyfx-flash'); setTimeout(() => c.classList.remove('buyfx-flash'), 800);
    if (cost > 0) { const r = c.getBoundingClientRect(), m = doc.createElement('div'); m.className = 'buyfx-minus'; m.textContent = '−' + cost; m.style.left = (r.left + r.width / 2) + 'px'; m.style.top = (r.bottom + 2) + 'px'; doc.body.append(m); setTimeout(() => m.remove(), 1000) }
  }
  function fly(icon, from) {
    const fr = rectOf(from), to = rectOf(bagIcon()); if (!fr || !to || reduce()) return;
    const a = mid(fr), b = mid(to), el = doc.createElement('div'); el.className = 'buyfx-fly'; el.textContent = icon; el.style.left = (a.x - 15) + 'px'; el.style.top = (a.y - 15) + 'px'; doc.body.append(el);
    const dx = b.x - a.x, dy = b.y - a.y;
    if (!el.animate) { setTimeout(() => el.remove(), 50); return }
    el.animate([
      { transform: 'translate(0,0) scale(.4)', opacity: 0 },
      { transform: 'translate(0,-26px) scale(1.25)', opacity: 1, offset: .25 },          /* pop up from the button */
      { transform: `translate(${dx * .5}px,${dy * .5 - 60}px) scale(1)`, opacity: 1, offset: .6 },   /* arc */
      { transform: `translate(${dx}px,${dy}px) scale(.45)`, opacity: .2 }                 /* into the bag */
    ], { duration: 720, easing: 'cubic-bezier(.3,.7,.4,1)' }).onfinish = () => {
      el.remove(); const t = bagIcon(); if (t && t.animate) t.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
    };
  }
  function play(o = {}) {
    try {
      style();
      try { root.Sfx?.play('coins', { vol: .8 }) } catch (e) { }
      flash(+o.cost || 0);
      if (o.icon) fly(o.icon, o.from);
    } catch (e) { }
  }
  root.BuyFx = { play };
})(typeof window !== 'undefined' ? window : globalThis);
