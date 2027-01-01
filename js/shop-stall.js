/* v98.1821 · ร้านขายของทุกเคาน์เตอร์ = แผงเดียวกับตลาดสินค้า (Arze 1 ม.ค. 2027: ระบบซื้อขายให้สวยเท่าหน้าอาชีพ ของเป็นการ์ด มีคนขาย)
   ShopStall.open(spec) → { close, draw } · ฉาก ป้าย ปุ่ม เหรียญ ใช้ชิ้นเดียวกับ js/trade-ui.js (TradeUI.kit) · ราคาและการจ่ายเงินอยู่กับร้านที่เรียก ไฟล์นี้แสดงผลอย่างเดียว
   spec: { title, who: { name, role, src(mood), up ยกภาพขึ้นกี่จุด }, hello, say: { pick?(good), bought, sold }, tabs: [{ name, on, go }], coins(), goods(), buy(id, n) → จำนวนที่สำเร็จ, max, sell, away, empty, note, onClose }
   good: { id, name, img | face(mini) → html, el กรอบ, sign ป้ายชนิด, price, own, short, text, one ขายทีละใบ, off เหตุผลที่กดไม่ได้, tag ป้ายที่ยังกดได้, blank ช่องว่าง, odds 0-1 = เหรียญสว่างกี่ใน 10,
           act: { lab, value, go, can, fly: 'npc' ส่งของให้คนขาย | 'none' } ใช้แทนการซื้อขายปกติ, crop ขยายบางส่วนของภาพ ("ขนาด;background-position:ตำแหน่ง"), step: { t, d, u } + spec.step(id, ±1) }
   v98.1823 · spec.room ภาพห้อง = โต๊ะในห้องนั้นแทนแผงในตลาด · spec.extra() → { go, can, run } ปุ่มใต้โต๊ะ · spec.page = { n(), left(หน้า), cloth() } หน้ากระดาษแทนการ์ด · buy คืนข้อความได้ = คำพูดตอบ · ใช้กับร้านของเรา กระดานออร์เดอร์ และครูสอนท่า */
(function (root) {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FRAME = 'assets/cards/frame/', PAGE = 12;
  const CSS = `#tradeUI .s-pic{position:absolute;left:4%;right:4%;top:3%;height:57%;background:center/cover no-repeat;border-radius:4% 4% 0 0}
#tradeUI .t-big .s-pic{height:62%}#tradeUI .s-sign{position:absolute;left:39.6%;top:48.3%;width:20.8%;aspect-ratio:1;background:center/contain no-repeat}#tradeUI .t-big .s-sign{left:40.8%;top:57.7%;width:18.4%}
#tradeUI .s-pic[data-i]{display:grid;place-items:center;background:radial-gradient(#a98f6a,#5d4a34)}#tradeUI .s-pic i{font-style:normal;font-size:3.4em}
#tradeUI .s-face{position:absolute;inset:0}#tradeUI .s-face>*{width:100%!important;max-width:none!important;margin:0!important}
#tradeUI .s-off .t-card{filter:saturate(.25) brightness(.62) drop-shadow(.1em .36em .3em #0c0603c0)}#tradeUI .s-tag{position:absolute;left:50%;top:38%;transform:translateX(-50%);padding:.15em .7em;border-radius:.5em;background:#1c110ae0;color:#f3ddab;font-size:1.5em;font-weight:700;white-space:nowrap}
#tradeUI .t-big{z-index:6;transition:transform .18s;transform-origin:30% 100%}#tradeUI .t-big.zoom:hover{transform:scale(2.05)}
#tradeUI .it p{white-space:normal;left:-8px;right:-8px;font-size:15px}
#tradeUI .s-tx{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}#tradeUI .s-tx.two{-webkit-line-clamp:2}
#tradeUI .s-room .t-bg{background-size:cover;background-position:50% 30%;filter:saturate(.55) brightness(.4) sepia(.16) blur(1.5px)}#tradeUI .s-room .t-front{clip-path:inset(352px 0 0 0)}#tradeUI .s-room .t-glow{opacity:.55}
#tradeUI .s-blank{position:absolute;inset:0;background:url(assets/cards/paper/back.webp) center/100% 100%;filter:saturate(.35) brightness(.5);opacity:.62}#tradeUI .s-blank+b{position:absolute;inset:0;display:grid;place-items:center;font-size:1.7em;color:#ecd6a6;text-shadow:0 1px 3px #000}
#tradeUI .s-odds i{display:inline-block;width:25px;height:25px;margin-right:2px;background:url(assets/ui/trade/st-coin.webp) center/contain no-repeat}#tradeUI .s-odds .no{filter:grayscale(1) brightness(.42);opacity:.7}
#tradeUI .s-paper{left:30px;top:396px;width:796px;height:352px;background:url(assets/ui/trade/st-note.webp) center/100% 100%;filter:drop-shadow(0 7px 8px #000a);color:#33231a}
#tradeUI .s-rec{position:absolute;width:352px;height:64px;padding-left:72px;font-size:16px;line-height:1.35;white-space:nowrap}#tradeUI .s-rec .f{position:absolute;left:4px;top:0;width:58px;height:58px;border-radius:50%;background:#8b6f4d 50% 12%/128% no-repeat;box-shadow:0 0 0 2px #6b4a2b,0 2px 4px #0007}#tradeUI .s-rec b{display:block;font-size:17px;overflow:hidden;text-overflow:ellipsis}#tradeUI .s-rec em{font-style:normal;font-weight:700;color:#7a4a12}#tradeUI .s-rec img{width:18px;height:18px;vertical-align:-3px}`;
  let shut = null;

  function open(spec) {
    shut?.(); const K = root.TradeUI.kit; K.style();
    if (!document.getElementById('stallCss')) { const e = document.createElement('style'); e.id = 'stallCss'; e.textContent = CSS; document.head.append(e) }
    const back = document.activeElement, box = document.createElement('div'), $ = s => box.querySelector('.t-' + s), b = K.button, P = spec.who;
    let pick = null, n = 1, page = 0, z = 1, G = [];
    const bare = t => t.replace(/\p{M}/gu, '').length, long = (t, m) => bare(t) > m ? ` style="font-size:${Math.max(.62, m / bare(t)).toFixed(2)}em"` : '';
    const num = (c, v) => v ? `<span class="orb ${c}"><i class="${String(v).length > 2 ? 'l' : ''}">${v}</i></span>` : '';
    const card = (g, w, full) => { if (g.blank) return `<span class="t-card" style="--w:${w}px"><i class="s-blank"></i><b>${esc(g.name)}</b></span>`; const im = new URL(FRAME + (full ? '' : 'mini-') + (g.el || 'plain') + '.webp', document.baseURI).href, face = g.face?.(!full);
      return `<span class="t-card" style="--w:${w}px;--im:url(${im})">${face ? `<span class="s-face">${face}</span>` : `<span class="s-pic" ${g.img ? `style="background-image:url('${esc(g.img)}')${g.crop ? ';background-size:' + g.crop : ''}"` : 'data-i'}>${g.img ? '' : `<i>${g.icon || ''}</i>`}</span><span class="pa"></span>${g.sign ? `<span class="s-sign" style="background-image:url(assets/ui/trade/sign-${g.sign}.webp)"></span>` : ''}<span class="nm"><span${long(g.name, full ? 10 : 9)}>${esc(g.name)}</span></span>`}${num('own', g.own > 0 && !g.one ? '×' + g.own : 0)}${g.face && !full || !g.face ? num('pr', g.price) : ''}${(g.off || g.tag) && !full ? `<span class="s-tag">${esc(g.off || g.tag)}</span>` : ''}</span>` };
    const good = () => G.find(g => g.id === pick), most = g => g?.act ? +!!g.act.can : !g || g.off || spec.away ? 0 : spec.sell ? g.one ? 1 : g.own : Math.min(g.one ? 1 : spec.max || 20, Math.floor(spec.coins() / g.price));

    box.id = 'tradeUI'; box.dataset.keyOwner = 1; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', spec.title);
    box.innerHTML = `<div class="t-st ${spec.room ? 's-room' : ''}"><div class="t-bg"></div><div class="t-glow"></div><div class="t-npc"></div><div class="t-front"></div><div class="t-say" aria-live="polite"></div><div class="t-cats"></div><div class="t-items"></div><p class="t-class"></p><div class="t-cloth"></div><div class="t-load"></div><div class="t-room" style="left:36px"></div><div class="t-purse"></div><button class="t-x" data-a="close" title="ปิด (Esc)" aria-label="ปิด"></button></div>`;
    if (spec.room) $('bg').style.backgroundImage = `url(${spec.room})`;
    if (P.up) $('npc').style.top = 104 - P.up + 'px';   /* portraits with much air above the head */
    function speak(m, t) { const e = $('npc'), src = P.src(m), f = root.PortraitFacing?.face?.(src) ?? 'L'; e.style.backgroundImage = `url(${src})`; e.className = 't-npc' + (f === 'L' ? ' m' : ''); void e.offsetWidth; e.classList.add('hop'); $('say').innerHTML = `<b>${esc(P.name)} · ${esc(P.role)}</b>${esc(t)}` }
    const turn = last => b('s', 'data-pg="-1" aria-label="หน้าก่อน"', 640, 752, 46, 36, '‹', !page) + b('s', 'data-pg="1" aria-label="หน้าต่อไป"', 760, 752, 46, 36, '›', page + 1 >= last) + `<b class="a" style="left:686px;top:758px;width:74px;text-align:center">${page + 1} / ${last}</b>`;
    const shelf = () => { if (spec.page) return `<div class="a s-paper">${spec.page.left(page)}</div>` + (spec.page.n() > 1 ? turn(spec.page.n()) : ''); const list = G.slice(page * PAGE, page * PAGE + PAGE), one = list.length <= 6 && G.length <= 6, w = list.length <= 4 ? 168 : one ? 110 : 108, step = list.length <= 4 ? 200 : 131;
      if (!list.length) return `<p class="a t-empty">${esc(spec.empty || 'ยังไม่มีของขาย')}</p>`;
      return list.map((g, i) => `<button class="it ${g.id === pick ? 'on' : ''} ${g.off ? 's-off' : ''}" data-k="${esc(g.id)}" aria-pressed="${g.id === pick}" aria-label="${esc(g.name)} ราคา ${g.price}${g.off ? ' ' + esc(g.off) : ''}" style="left:${34 + (one ? i : i % 6) * step}px;top:${one ? 424 : 414 + Math.floor(i / 6) * 171}px;--i:${i}">${card(g, w)}${one ? `<p>${esc(g.short)}</p>` : ''}</button>`).join('')
        + (G.length > PAGE ? turn(Math.ceil(G.length / PAGE)) : '') };
    function cloth(flip, was) {
      if (spec.page) return spec.page.cloth(K); const g = good(); if (!g) return ''; const A = g.act, max = most(g), coins = spec.coins(); n = Math.max(1, Math.min(n, Math.max(1, max))); const f = A ? A.value : g.price * n, short = !spec.sell && f > coins;
      const go = A ? A.go : g.off || (spec.away ? 'ยังซื้อไม่ได้' : short ? `ยังขาด ${f - coins} เหรียญ` : `${spec.sell ? 'ขาย' : 'จ่าย'} ${f} เหรียญ`);
      return `<div class="a t-big ${flip ? 'flip' : ''} ${g.face ? 'zoom' : ''}"><div class="t-turn">${card(g, 168, 1)}<i class="t-back"></i></div></div><div class="a ti"><span${long(g.name, g.one ? 24 : 12)}>${esc(g.name)}</span></div>`
        + (g.step ? b('s', 'data-st="-1" aria-label="ลดราคา"', 440, 0, 42, 40, '−', !g.step.d) + `<b class="a" style="left:482px;top:4px;width:84px;text-align:center;font-size:21px;color:#f3ddab">${esc(g.step.t)}</b>` + b('s', 'data-st="1" aria-label="ขึ้นราคา"', 566, 0, 42, 40, '+', !g.step.u) : g.one ? '' : b('s', 'data-n="-1" aria-label="น้อยลง"', 404, 0, 42, 40, '−', n <= 1) + `<b class="a" style="left:446px;top:4px;width:54px;text-align:center;font-size:23px;color:#f3ddab">×${n}</b>` + b('s', 'data-n="1" aria-label="มากขึ้น"', 500, 0, 42, 40, '+', n >= max) + b('s', 'data-n="999"', 546, 0, 78, 40, 'เต็มที่', n >= max))
        + `<div class="a lab" style="left:186px;top:48px">${A ? esc(A.lab) : g.one ? spec.sell ? 'รับซื้อ' : 'ราคา' : spec.sell ? 'รับซื้อรวม' : 'ราคารวม'}</div><div class="a num" style="left:186px;top:72px">${A && !f ? '' : f}</div><div class="a pile" style="left:276px;top:42px;width:344px;height:80px">${f ? K.pile(f, 344, was) : ''}</div>
<div class="a tx s-tx ${g.odds == null ? '' : 'two'}" style="top:${g.odds == null ? 134 : 124}px">${esc(spec.away || g.text || g.short)}</div>${g.odds == null ? '' : `<div class="a s-odds" style="left:186px;top:178px" title="โอกาสที่คนแวะดูจะซื้อ">${Array.from({ length: 10 }, (_, i) => `<i class="${i < Math.round(g.odds * 10) ? '' : 'no'}"></i>`).join('')}</div>`}` + b('h', 'data-a="pay"', 186, 212, 300, 56, esc(go), !max);
    }
    function draw(flip, was) {
      const f = document.activeElement, keep = box.contains(f) ? Object.entries(f.dataset).map(([a, v]) => `[data-${a}="${CSS_esc(v)}"]`).join('') : '';
      G = spec.goods(); page = Math.min(page, Math.max(0, (spec.page ? spec.page.n() : Math.ceil(G.length / PAGE)) - 1)); if (!good()) pick = (G.find(g => !g.off) || G[0])?.id ?? null;
      $('cats').innerHTML = (spec.tabs || []).map((t, i) => `<button data-t="${i}" class="${t.on ? 'on' : ''}" aria-pressed="${!!t.on}" style="left:${464 + i * 184}px">${esc(t.name)}</button>`).join('');
      $('items').innerHTML = shelf(); $('cloth').innerHTML = cloth(flip, was);
      const own = spec.sell || spec.page ? [] : G.filter(g => g.own > 0 && !g.one); $('load').innerHTML = own.map((g, i) => `<span class="it" style="left:${150 + i * 92}px;top:777px">${card({ ...g, price: 0 }, 78)}</span>`).join('');
      const X = spec.extra?.(); if (X) $('load').innerHTML = b('s', 'data-a="extra"', 150, 792, 420, 52, esc(X.go), !X.can);
      $('room').innerHTML = own.length ? 'ของเรา<span>ที่มีอยู่แล้ว</span>' : ''; $('class').textContent = spec.note || '';
      $('purse').innerHTML = `<i class="t-coin" style="background-image:url(${K.wealth(spec.coins())})"><i class="gl" style="left:16px;bottom:28px"></i></i>${spec.coins()}`;
      try { root.CardFace?.fit?.(box) } catch (e) { }
      if (keep) (box.querySelector(keep + ':not(:disabled)') || box.querySelector('[data-a="pay"]:not(:disabled),.it[data-k]') || $('x')).focus({ preventScroll: true });
    }
    const CSS_esc = v => String(v).replace(/["\\]/g, '\\$&');
    function fly(g, from) {
      if (K.calm() || !from) return; const e = document.createElement('div'), give = spec.sell || g.act?.fly === 'npc', to = give ? $('npc') : $('load').getBoundingClientRect().width ? $('load') : $('purse'), q = give ? to.getBoundingClientRect() : { left: 220 * z, top: innerHeight - 90 * z, width: 0, height: 0 };
      e.className = 't-fly'; e.innerHTML = card({ ...g, own: 0, off: '' }, 110 * z); box.append(e); const at = (x, y, s) => `translate(${x - 55 * z}px,${y - 80 * z}px) scale(${s})`, x0 = from.left + from.width / 2, y0 = from.top + from.height / 2, x1 = q.left + q.width / 2, y1 = q.top + q.height / 2;
      e.animate([{ transform: at(x0, y0, 1) }, { transform: at((x0 + x1) / 2, Math.min(y0, y1) - 50 * z, 1.1), offset: .45 }, { transform: at(x1, y1, .6), opacity: .9 }], { duration: 460, easing: 'cubic-bezier(.35,.1,.4,1)' }).onfinish = () => e.remove();
    }
    box.onclick = e => {
      const t = e.target.closest('button'); if (!t || t.disabled) return; const d = t.dataset, g = good();
      if (d.k) { const same = d.k === pick; pick = d.k; n = 1; const h = good(); if (!same) speak('neutral', spec.say?.pick?.(h) || h.short); return draw(!same) }
      if (d.n) { const was = g.price * n; n = Math.max(1, Math.min(n + +d.n, Math.max(1, most(g)))); return draw(0, was) }
      if (d.st) { const was = g.act.value, t = spec.step(g.id, +d.st); if (t) speak(t[0], t[1]); return draw(0, was) }
      if (d.a === 'extra') { const t = spec.extra().run(); if (t) speak('happy', t); return draw() }
      if (d.pg) { page += +d.pg; pick = G[page * PAGE]?.id; n = 1; return draw(1) }
      if (d.t) { const to = spec.tabs[+d.t]; if (to.on) return; close(); return to.go() }
      if (d.a === 'close') return close();
      if (d.a === 'pay') { const from = $('big').getBoundingClientRect(), got = spec.buy(g.id, n); if (!box.isConnected) return; if (!got) return draw(); if (g.act?.fly !== 'none') fly(g, from); n = 1; speak('happy', typeof got === 'string' ? got : spec.sell ? spec.say?.sold : spec.say?.bought); draw(); const p = $('purse'); p.classList.remove('hit'); void p.offsetWidth; p.classList.add('hit') }
    };
    const fit = () => { z = Math.min(innerWidth / 1600, innerHeight / 900); $('st').style.transform = `scale(${z}) translate(-50%,-50%)` };
    const key = e => { if (!box.isConnected) return close(); if (document.getElementById('itemGet') || document.querySelector('.ck-reveal')) return;   /* the gift scene of a bought card lies on top and owns the keys */
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close() }
      else if (e.key === 'Tab') { const A = [...box.querySelectorAll('button:not(:disabled)')], i = A.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === A.length - 1 || i < 0) { e.preventDefault(); A[e.shiftKey ? A.length - 1 : 0].focus() } }
      else if (!/^(Enter| )$/.test(e.key)) e.stopPropagation() };
    function close() { if (shut !== close) return; shut = null; removeEventListener('keydown', key, true); removeEventListener('resize', fit); box.remove(); try { back?.focus?.({ preventScroll: true }) } catch (e) { } spec.onClose?.() }
    shut = close; document.body.append(box); fit(); addEventListener('resize', fit); addEventListener('keydown', key, true); if (!K.calm()) { box.classList.add('in'); setTimeout(() => box.classList.remove('in'), 1100) }
    speak('neutral', spec.hello); draw(1); $('x').focus({ preventScroll: true }); for (const m of ['happy']) new Image().src = P.src(m);
    return { close, draw };
  }
  /* Vera keeps Fernvale's counters */
  const VERA = { name: 'เวร่า', role: 'แม่ค้าร้านค้า', src: m => `assets/portraits/story/vera-${m}.webp` };
  root.ShopStall = { open, VERA, close: () => shut?.() };
})(window);
