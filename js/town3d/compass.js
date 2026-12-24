// Camera-turn control for the 3D town pages (17 Dec 2026, user: "add 4-way map rotation like the battle map").
// The same HUD pieces as the battle field (js/field-host.js #fieldCompass, css/hud-art.css): turn-left button, compass
// (frame + rose that turns with the view, N marker), turn-right button, bottom right. Q / R turn too (the page wires keys).
// v98.1604 · { free: true, reset }: the freely turned camera of the 3D town. No buttons: the rose follows the view, a click on it calls reset().
// makeCompass(onTurn) → { el, sync(quarterTurns) }; onTurn(+1 | −1) is called by the buttons.

export function makeCompass(onTurn, { free = false, reset } = {}) {
  const el = document.createElement('div'); el.id = 'townCompass';
  el.innerHTML = `<style>#townCompass{position:fixed;right:14px;bottom:14px;z-index:19;display:flex;align-items:center;gap:2px;user-select:none;transform:scale(.8);transform-origin:100% 100%}
#townCompass .cmp{position:relative;width:112px;height:112px;filter:drop-shadow(0 4px 8px #000a)}#townCompass .cmp img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#townCompass .cmp .ro,#townCompass .cmp .nn,#townCompass .cmp .nn span{transition:transform .55s cubic-bezier(.3,1.4,.5,1)}
#townCompass .cmp .nn{position:absolute;inset:0;pointer-events:none}#townCompass .cmp .nn span{position:absolute;left:50%;top:9%;width:20px;height:20px;margin-left:-10px;display:grid;place-items:center;font:700 15px/1 Georgia,'Times New Roman',serif;color:#ffe9a8;text-shadow:0 0 3px #000,0 0 3px #000,0 1px 2px #000}
@media (max-width:820px){#townCompass .hudb{--s:46px}#townCompass .cmp{width:84px;height:84px}}</style>
<button class="hudb hudb-rot-left" data-d="-1" title="หมุนแผนที่ซ้าย (Q)" aria-label="หมุนแผนที่ซ้าย"></button><div class="cmp"><img class="fr" src="assets/ui/hud/compass-frame.webp" alt=""><img class="ro" src="assets/ui/hud/compass-rose.webp" alt=""><div class="nn"><span>N</span></div></div><button class="hudb hudb-rot-right" data-d="1" title="หมุนแผนที่ขวา (R)" aria-label="หมุนแผนที่ขวา"></button>`;
  if (free) {
    el.querySelectorAll('button').forEach(b => b.remove());
    for (const n of el.querySelectorAll('.ro,.nn,.nn span')) n.style.transition = 'none';   // it is told every frame
    const c = el.querySelector('.cmp'); c.title = 'คลิกเพื่อหันกล้องกลับมุมเดิม'; c.style.cursor = 'pointer'; c.setAttribute('role', 'button'); c.setAttribute('aria-label', c.title); c.onclick = e => { e.stopPropagation(); reset?.() };
  }
  el.querySelectorAll('button').forEach(b => b.onclick = e => { e.stopPropagation(); onTurn(+b.dataset.d) });
  el.addEventListener('pointerdown', e => e.stopPropagation());
  let shown = 0;
  // q = quarter turns of the camera (any integer); the rose takes the short way round, like the battle field's
  function sync(q) {
    let t = q * 90; while (t - shown > 180) t -= 360; while (t - shown < -180) t += 360; shown = t;
    el.querySelector('.ro').style.transform = `rotate(${t}deg)`;
    const nn = el.querySelector('.nn'); nn.style.transform = `rotate(${t}deg)`; nn.firstChild.style.transform = `rotate(${-t}deg)`;
  }
  document.body.append(el); sync(0);
  return { el, sync };
}
