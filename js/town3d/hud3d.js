// v98.1533 · The 2D village's HUD on the 3D town page (user, 20 Dec 2026: "hud เก่า ตอนเป็นแมพ 2d หาย เช่น การเดินเข้าสถานที่ ·
// ควรเอา hud ตอน 2d กลับมาให้หมด"). The same pieces, words and places on screen as village-town.html + js/town-ux.js + js/town-menu.js:
//   · the town's name at the top left (PROJECT A / VILLAGE · หมู่บ้านเฟิร์นเวล)
//   · the help line and the status box at the bottom left (always there, like 2D)
//   · the place card at the bottom right (picture · name · what you do there · "คลิกเพื่อเข้า ▸") when pointing at a place or standing at its door
//   · the "enter?" window docked to the bottom edge with the place's picture and its line (ยังไม่เข้า · ใช้บริการ / เข้าไปข้างใน), Space = yes
//   · "หยุดเดิน · Esc" while walking somewhere · the short toast in the middle ("มุ่งหน้าไป…", "เข้าสู่…")
//   · the town map (แผนที่ · M): a picture of the whole town with a pin on every place (click = walk there) and "● คุณอยู่ที่นี่"
// Pictures are taken from the 3D town itself (page.thumb / page.mapShot), so every town and every new model has one.
const DESC = { home: 'พักผ่อน นอนฟื้นแรง จัดสำรับ และฝากของในหีบ', forge: 'เลือกแบบงาน หลอม ตี ชุบแข็ง และฝึกต่อสู้', market: 'เดินเลือกร้านซื้อวัตถุดิบ ขายอุปกรณ์ และรับ–ส่งออร์เดอร์',
  inn: 'ที่พักของนักเดินทาง · กินอาหาร พักค้างคืน', guild: 'รับงานล่าและสัญญาของนักผจญภัย', healer: 'รักษาบาดแผลและพักฟื้น', shop: 'ซื้อของใช้ ยา และเสบียงเดินทาง', temple: 'สวดภาวนา ขอพร และพักใจ',
  square: 'ลานกลางหมู่บ้านและจุดพักชมน้ำพุ' };
const CSS = `
#hud3dTitle{position:fixed;z-index:5;top:8px;left:12px;pointer-events:none;text-shadow:0 2px 10px #10271c;color:#fff0c7}
#hud3dTitle small{display:block;letter-spacing:2px;font-size:12px;color:#f7edc6}#hud3dTitle h1{margin:2px 0 0;font-size:19px;color:#fff0c7}
#hud3dHelp{position:fixed;bottom:65px;left:24px;z-index:20;pointer-events:none;font-size:12px;color:#f4edce;text-shadow:0 1px 4px #1a3326}
#status{left:24px!important;bottom:24px!important;font-size:12px!important;padding:10px 14px!important;border-radius:10px!important;border:1px solid #d1d5a250!important;background:#213b2de0!important;pointer-events:none}
html.touch #hud3dHelp,html.compact #hud3dHelp{display:none}
#townPreview{position:fixed;left:auto;top:auto;right:18px;bottom:170px;width:560px;padding:20px;zoom:.7;z-index:8;pointer-events:none;transition:opacity .15s;
 background:transparent;border:18px solid transparent;border-image:url('assets/ui/ivory-panel.webp') 12% fill / 18px / 0 stretch;color:#3e2a18;filter:drop-shadow(0 5px 8px #22150960)}
#townPreview[hidden]{display:none}#townPreview img{display:block;width:100%;height:260px;object-fit:contain;box-sizing:border-box;padding:clamp(10px,2.2vh,22px) clamp(14px,3vw,34px) clamp(4px,1vh,10px)}
#townPreview img:not([src]),#townPreview img[src=""]{visibility:hidden}
#townPreview h3{margin:4px 0 7px;font-size:22px;color:#3e2a18}#townPreview p{margin:0;font-size:15px;line-height:1.7;color:#4a3419}
#townPreview .pvGo{display:block;margin-top:6px;font-size:13px;color:#8a5a14;letter-spacing:.02em}#townPreview.pv-soft{opacity:.72}#townPreview.pv-soft .pvGo{display:none}
@media(max-width:1100px){#townPreview{width:min(420px,calc(50vw - 90px))}#townPreview img{height:180px}}
@media(max-width:760px){#townPreview{right:12px;bottom:120px;width:min(320px,calc(100vw - 24px));zoom:1}}
#confirm{width:min(780px,calc(100vw - 32px));max-width:none;margin:0 auto;inset:auto 0 clamp(12px,3.2vh,30px) 0;padding:12px 16px;text-align:left;background:#1b2e2e;color:#e9e6d7;border:1px solid #9ca77d}
#confirm[open]{display:grid;grid-template-columns:132px minmax(0,1fr) minmax(150px,auto);grid-template-areas:"img h2 ch" "img p ch";column-gap:16px;align-items:center}
#confirm::backdrop{background:transparent}#confirm img{grid-area:img;width:132px;height:98px;object-fit:contain;border-radius:8px}
#confirm h2{grid-area:h2;margin:0 0 2px;font-size:20px}#confirm p{grid-area:p;margin:0;line-height:1.7;color:#bfcbb8}
#confirm .row{grid-area:ch;display:flex!important;flex-direction:column;gap:8px;margin:0}#confirm .row button{width:100%;font-size:15px!important;padding:9px 12px!important;background:#26373a!important;border:1px solid #536260!important;color:#e9e6d7!important}
#confirm .row button.yes{background:#536c3d!important;border-color:#d2d5a1!important;color:#fff3d0!important}#confirm .row button:focus-visible{outline:3px solid #f3d48a}
@media(max-width:600px){#confirm[open]{grid-template-columns:1fr;grid-template-areas:"h2" "p" "ch"}#confirm img{display:none}#confirm .row{flex-direction:row}#confirm .row button{flex:1}}
#walkCancel{position:fixed;right:24px;bottom:118px;z-index:8;font:inherit;font-size:13px;color:#e9e6d7;background:#213b2de8;border:1px solid #cbd2ac70;border-radius:8px;padding:8px 12px;cursor:pointer}
#walkCancel[hidden]{display:none}@media(max-width:760px){#walkCancel{right:12px;bottom:150px}}
#townToast{position:fixed;left:50%;top:20%;transform:translateX(-50%);z-index:15;pointer-events:none;color:#fff1c8;background:#20372de8;border:1px solid #bac59b;padding:10px 24px;border-radius:10px;opacity:0;transition:opacity .2s}
#townMap{position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:#06090cd9;backdrop-filter:blur(4px)}
#townMap .tm-box{width:min(1700px,96vw);padding:12px 14px 14px;border-radius:16px;background:linear-gradient(#efe0bc,#d9c495);box-shadow:0 24px 60px #000c;color:#3a2810}
#townMap .tm-head{display:flex;align-items:baseline;gap:12px;margin-bottom:8px}#townMap .tm-head b{font:800 20px AgThai,Georgia,"Noto Sans Thai",serif}#townMap .tm-head small{color:#6a5030;flex:1}
#townMap .tm-x{background:none;border:0;font-size:22px;cursor:pointer;color:#3a2810}#townMap .tm-2d{font:inherit;font-size:12px;background:#ead7aa;border:1px solid #94703a;color:#3a2810;border-radius:6px;padding:4px 10px;cursor:pointer}
#townMap .tm-pic{position:relative;border-radius:10px;overflow:hidden;border:3px solid #6a4a20;background:#2c3d2e;margin:0 auto;touch-action:none}
#townMap .tm-pic.loading{min-height:50vh}#townMap .tm-pic.loading::after{content:'กำลังวาดแผนที่…';position:absolute;inset:0;display:grid;place-items:center;color:#f3e2b8;font-size:16px}
#townMap .tm-inner{position:relative;transform-origin:0 0;cursor:grab}#townMap img.tm-img{display:block;width:100%;height:auto;user-select:none;-webkit-user-drag:none}
#townMap .tm-pin{position:absolute;transform:translate(-50%,-100%) scale(var(--pz,1));transform-origin:50% 100%;padding:3px 9px;border-radius:999px;background:#1d2a20e6;color:#fff3d6;font:700 12px VillageThai,system-ui,sans-serif;border:1.5px solid #f0d290;white-space:nowrap;cursor:pointer;box-shadow:0 2px 6px #0008}
#townMap .tm-pin:hover{background:#c9902e;color:#2a1a06;z-index:2}#townMap .tm-pin.me{background:#2f7a4a;border-color:#fff;pointer-events:none}#townMap .tm-pin.gate{background:#5a3a1a}`;

export function makeHud3D(page) {
  const $ = id => document.getElementById(id), el = (tag, props) => Object.assign(document.createElement(tag), props);
  { const c = el('style', { id: 'hud3dCss', textContent: CSS }); document.head.append(c) }
  const title = el('header', { id: 'hud3dTitle', innerHTML: '<small></small><h1></h1>' }); title.querySelector('small').textContent = page.kicker; title.querySelector('h1').textContent = page.title; document.body.append(title);
  const help = el('div', { id: 'hud3dHelp', textContent: 'คลิกถนนเพื่อเดิน · คลิกสถานที่เพื่อเดินไปทางเข้า · ลากฉากเพื่อหมุนกล้อง · หมุนล้อเพื่อซูม' }); document.body.append(help);
  const preview = el('section', { id: 'townPreview', hidden: true, innerHTML: '<img alt=""><h3></h3><p></p><b class="pvGo">คลิกเพื่อเข้า ▸</b>' }); document.body.append(preview);
  const cancel = el('button', { id: 'walkCancel', type: 'button', textContent: 'หยุดเดิน · Esc', hidden: true }); cancel.onclick = () => { page.stop(); page.status('หยุดเดินแล้ว'); cancel.hidden = true }; document.body.append(cancel);
  const toastEl = el('div', { id: 'townToast' }); document.body.append(toastEl);
  let toastTimer = 0;
  function toast(text, ms = 1500) { toastEl.textContent = text; toastEl.style.opacity = 1; clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.style.opacity = 0, ms) }
  const descOf = P => P.gate ? (page.townish ? 'ออกจากเมืองไปแผนที่โลก · เลือกเส้นทางที่จะเดินทาง' : 'ออกสำรวจเส้นทางนี้') : P.link ? 'เดินไปอีกย่านของเมือง' : DESC[P.key] || DESC[P.loc?.id] || P.loc?.desc || (P.spot ? 'จุดในเมือง · คลิกเพื่อเดินไปดู' : 'เลือกเพื่อเดินไปยังสถานที่');

  // ---- the place card (bottom right): full while pointing at a place, dimmed when the hero just stands at a door
  let shown = null, soft = false;
  function hover(P, isSoft) {
    if (!P) { if (shown) { preview.hidden = true; shown = null } return }
    if (shown === P && soft === !!isSoft) return;
    shown = P; soft = !!isSoft; preview.hidden = false; preview.classList.toggle('pv-soft', soft);
    preview.querySelector('h3').textContent = P.name; preview.querySelector('p').textContent = descOf(P);
    preview.querySelector('.pvGo').textContent = page.near(P) ? 'คลิกเพื่อเข้า ▸' : 'คลิกเพื่อเดินไป ▸';
    const img = preview.querySelector('img'); img.removeAttribute('src');
    page.thumb(P).then(url => { if (shown === P && url) img.src = url }).catch(() => { });
  }
  // ---- the "enter?" window: picture + line (the page opens #confirm; this fills it like js/town-ux.js requestEntry)
  function entry(P) {
    const d = $('confirm'); let img = d.querySelector('img'); if (!img) { img = el('img', { alt: '' }); d.prepend(img) }
    img.removeAttribute('src'); page.thumb(P).then(url => { if (d.open && url) img.src = url }).catch(() => { });
    d.querySelector('p').textContent = descOf(P) + (P.gate || P.link ? '' : P.spot ? ' · ดูที่นี่?' : ' · ต้องการเข้าใช้บริการไหม?');
    const core = ['home', 'forge', 'market'].includes(P.key) && !page.townish;
    if (!P.gate && !P.link && !P.spot) $('entryYes').textContent = core ? 'ใช้บริการ' : 'เข้าไปข้างใน';
    $('entryNo').textContent = 'ยังไม่เข้า'; hover(null);
  }
  addEventListener('keydown', e => {   // Space = yes while the window is open (the 2D village's rule, v98.178) · Esc = stop walking
    if ($('confirm').open && (e.code === 'Space' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) $('entryYes').click(); return }
    if (e.key === 'Escape' && !cancel.hidden && !document.querySelector('dialog[open]') && !$('townMap')) { cancel.click() }
  }, true);

  // ---- every frame: the stop button while walking somewhere
  function tick() { cancel.hidden = !page.walking() }

  // ---- the town map (M · แผนที่)
  async function openMap() {
    const old = $('townMap'); if (old) { old.remove(); return }
    { const why = (() => { try { return parent !== window ? parent.Story?.menuLock?.('map') || '' : '' } catch { return '' } })(); if (why) { try { parent.Story.sibBlock(why) } catch { } return } }   // prologue: the town map is not taught yet
    const d = el('div', { id: 'townMap' }); d.dataset.keyOwner = '1';
    d.innerHTML = '<div class="tm-box"><div class="tm-head"><b></b><small>ล้อเมาส์/ถ่างนิ้ว = ซูม · ลาก = เลื่อน · คลิกสถานที่ = เดินไป · Esc/M ปิด</small><button class="tm-2d" type="button" title="กลับไปใช้แผนที่แบบ 2D">แผนที่ 2D</button><button class="tm-x" type="button">✕</button></div><div class="tm-pic loading"><div class="tm-inner"><img class="tm-img" alt=""></div></div></div>';
    d.querySelector('b').textContent = 'แผนที่ ' + page.title; document.body.append(d);
    const close = () => { d.remove(); removeEventListener('keydown', key, true) }, key = e => { if (e.key === 'Escape' || e.key === 'm' || e.key === 'M') { e.preventDefault(); e.stopPropagation(); close() } };
    addEventListener('keydown', key, true);
    d.onclick = e => { if (e.target === d || e.target.closest?.('.tm-x')) close() };
    d.querySelector('.tm-2d').onclick = () => { close(); page.view2d() };
    const pic = d.querySelector('.tm-pic'), inner = d.querySelector('.tm-inner'), img = d.querySelector('.tm-img');
    const shot = await page.mapShot(); if (!d.isConnected || !shot) return;
    img.src = shot.url; pic.classList.remove('loading');
    pic.style.width = 'min(100%,' + Math.round((innerHeight - (innerWidth < 760 ? 180 : 160)) * shot.w / shot.h) + 'px)';
    let moved = false;
    for (const q of shot.pins) {
      const b = el('span', { className: 'tm-pin' + (q.P.gate ? ' gate' : ''), textContent: (q.P.gate ? '◇ ' : '') + q.P.name });
      b.style.left = q.x * 100 + '%'; b.style.top = q.y * 100 + '%'; b.onclick = () => { if (moved) return; close(); page.go(q.P) }; inner.append(b);
    }
    { const b = el('span', { className: 'tm-pin me', textContent: '● คุณอยู่ที่นี่' }); b.style.left = shot.me.x * 100 + '%'; b.style.top = shot.me.y * 100 + '%'; inner.append(b) }
    // zoom with the wheel / pinch (1× … 3×), drag to move (as js/town-ux.js townMap)
    let z = 1, tx = 0, ty = 0, drag = null;
    const apply = () => { const r = pic.getBoundingClientRect(); tx = Math.min(0, Math.max(r.width * (1 - z), tx)); ty = Math.min(0, Math.max(r.height * (1 - z), ty)); inner.style.transform = `translate(${tx}px,${ty}px) scale(${z})`; inner.style.setProperty('--pz', 1 / z) };
    const zoomAt = (nz, cx, cy) => { nz = Math.max(1, Math.min(3, nz)); const r = pic.getBoundingClientRect(), x = cx - r.left, y = cy - r.top; tx = x - (x - tx) * nz / z; ty = y - (y - ty) * nz / z; z = nz; apply() };
    pic.onwheel = e => { e.preventDefault(); zoomAt(z * Math.exp(-e.deltaY * .0015), e.clientX, e.clientY) };
    const pts = new Map();
    pic.onpointerdown = e => { pts.set(e.pointerId, e); moved = false; drag = { x: e.clientX, y: e.clientY, tx, ty, dist: 0 } };
    pic.onpointermove = e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e);
      if (pts.size === 2) { const [a, b] = [...pts.values()], dd = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (drag.dist) zoomAt(z * dd / drag.dist, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2); drag.dist = dd; moved = true; return }
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 4) { moved = true; tx = drag.tx + dx; ty = drag.ty + dy; apply() }
    };
    pic.onpointerup = pic.onpointercancel = e => { pts.delete(e.pointerId); if (!pts.size) setTimeout(() => moved = false, 0) };
  }
  return { hover, entry, toast, tick, openMap, descOf };
}
