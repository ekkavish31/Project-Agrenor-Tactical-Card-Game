/* v98.1810 · หน้าตลาดสินค้า = สมุดเปิดแบบเดียวกับหน้าอาชีพ (js/jobs-ui.js) สินค้าทุกอย่างเป็นการ์ด (Arze 1 ม.ค. 2027)
   TradeUI.open(town, S, onChange) → Promise ที่จบเมื่อปิด · เรียกผ่าน Settlements.tradePanel · กติกาและราคาทั้งหมดอยู่ใน js/settlements.js
   หน้าซ้าย: แผงของเมือง 11 ใบ + คนคุ้มกัน · หน้าขวา: ใบที่เลือก ราคา ปุ่มซื้อขาย และเกวียนของเรา
   การ์ดเป็นกระดาษ: วางเอียงไม่เท่ากัน ยกและเอียงตามเมาส์ แจกลงโต๊ะตอนเปิด พลิกตอนเลือก (prefers-reduced-motion = นิ่ง)
   กดการ์ด = เลือก · ลากจากแผงลงเกวียน = ซื้อ 1 · ลากจากเกวียนขึ้นแผง = ขาย 1
   ภาพ: assets/ui/trade/<สินค้า>.webp (สร้างด้วย tools/trade-cards/) */
(function (root) {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DIR = 'assets/ui/trade/', CARTS = ['cart0', 'wagon1', 'wagon2'], W = 121;
  /* what a good is: the wash of the card + the wax seal in its corner · how fine it is: the metal leaf of the frame + the stones at its foot (1 copper · 2 silver · 3 gold). By the base price in Settlements.TRADE;
     it only tells, no rule reads it. The pictures carry the colour and the metal: keep LEVEL the same as in tools/trade-cards/paint.py */
  const KIND = { food: 'อาหาร', cloth: 'ผ้าและหนัง', ore: 'แร่และโลหะ', wild: 'ของป่า', guard: 'คุ้มกัน', cart: 'เกวียน' };
  const KIND_OF = { fish: 'food', salt: 'food', wine: 'food', cloth: 'cloth', fur: 'cloth', dye: 'cloth', iron: 'ore', ore: 'ore', crystal: 'ore', wood: 'wild', herbs: 'wild', guard: 'guard' };
  const LEVEL = { fish: 1, salt: 2, wine: 2, cloth: 2, fur: 2, dye: 3, iron: 1, ore: 1, crystal: 3, wood: 1, herbs: 1, cart0: 1, wagon1: 2, wagon2: 3 }, LEVEL_TH = ['', 'ธรรมดา', 'ดี', 'หายาก'];
  const STALL = [['food', 'fish', 'salt', 'wine'], ['cloth', 'cloth', 'fur', 'dye'], ['ore', 'iron', 'ore', 'crystal'], ['wild', 'wood', 'herbs', 'guard']];   /* one column per kind, the finest at the bottom */
  const sign = q => `<i class="t-sign" style="background-image:url(${DIR}seal-${q}.webp)"></i>`, gems = n => n ? `<i class="t-gems" style="width:${n * 1.17}em;background-image:url(${DIR}gems${n}.webp)"></i>` : '';
  /* every card lies a little askew, always the same way for the same place */
  const lie = (i, a) => (((i * 7919 + 13) % 17) / 8 - 1) * a;
  const CSS = `#tradeUI{position:fixed;inset:0;z-index:2100;overflow:hidden;background:radial-gradient(ellipse at 50% 38%,#5a3a2cf5 0,#2c1b28f7 48%,#120c19fa 100%);font:400 17px/1.4 AgThai,VillageThai,"Noto Sans Thai",system-ui,sans-serif;color:#3b2413;user-select:none}
#tradeUI *{box-sizing:border-box;margin:0}#tradeUI b{font-weight:700}
#tradeUI button{all:unset;box-sizing:border-box;cursor:pointer}#tradeUI button:focus-visible{outline:3px solid #ffcf3f;outline-offset:3px;border-radius:10px}
#tradeUI .t-st{position:absolute;left:50%;top:50%;width:1600px;height:900px;transform-origin:0 0}
#tradeUI .t-book{position:absolute;left:64px;top:24px;width:1472px;height:830px;background:url(assets/ui/cardbook3-open.webp) 0 0/100% 100%;filter:drop-shadow(0 24px 30px #0009)}
#tradeUI .t-pg{position:absolute;inset:0;transform:translateY(34px)}
#tradeUI .t-x{position:absolute;right:178px;top:42px;width:42px;height:42px;background:url(assets/ui/close-x.webp) center/contain no-repeat;z-index:6}
#tradeUI .t-head{position:absolute;left:180px;top:36px;width:592px;display:flex;align-items:baseline;gap:12px;white-space:nowrap}
#tradeUI .t-head b{font-size:26px;line-height:1.3}#tradeUI .t-head span{font-size:17px;color:#6b4a2c}
#tradeUI .t-purse{position:absolute;right:236px;top:41px;height:44px;padding:0 20px 0 8px;border-radius:22px;background:#4a2415;color:#ffe9b6;font-weight:700;font-size:22px;box-shadow:inset 0 0 0 2px #c8963e;display:flex;align-items:center;gap:10px}
#tradeUI .t-purse.hit{animation:tu-pop .35s}
#tradeUI .t-esc{position:absolute;left:842px;top:50px;font-size:16px;color:#3f5a24;font-weight:700}
#tradeUI .t-coin{display:inline-block;flex:none;width:1.45em;height:1.45em;vertical-align:-.36em;background:url(assets/ui/trade/coin.webp) center/contain no-repeat;filter:drop-shadow(0 1px 1px #2a150a90)}
#tradeUI .t-card{position:relative;display:block;width:var(--w);height:calc(var(--w)*1.468);font-size:calc(var(--w)/10);color:#3a2314;text-align:center;transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .18s ease-out,filter .2s;filter:drop-shadow(0 .05em .05em #2a150a90) drop-shadow(.1em .28em .3em #2a150a66)}
#tradeUI .t-card .pa{position:absolute;inset:0;background:var(--im) center/100% 100% no-repeat}
#tradeUI .t-card .pa::after{content:"";position:absolute;inset:0;opacity:0;transition:opacity .25s;background:radial-gradient(circle at var(--mx,30%) var(--my,10%),#fff6dccc 0,#fff6dc40 28%,#0000 52%,#2a150a59 100%);mix-blend-mode:soft-light;-webkit-mask:var(--im) center/100% 100%;mask:var(--im) center/100% 100%}
#tradeUI .t-card.tilt .pa::after{opacity:1}#tradeUI .t-card.tilt{transition:transform .07s linear}
#tradeUI .t-card .nm{position:absolute;left:0;right:0;top:80.2%;font-weight:700;font-size:1.24em;line-height:1.35;white-space:nowrap;text-shadow:0 .05em 0 #fff6}
#tradeUI .t-card .pr{position:absolute;left:50%;top:69.5%;width:2.9em;height:2.9em;margin:-1.45em;display:grid;place-items:center;background:url(assets/ui/trade/coin.webp) center/contain no-repeat;filter:drop-shadow(0 .12em .12em #2a150aa0);color:#3b1d08;transform:rotate(var(--t,4deg))}
#tradeUI .t-card .pr i{font-style:normal;font-weight:700;font-size:1.42em;line-height:1;text-shadow:0 .05em 0 #ffe9b080}#tradeUI .t-card .pr .l{font-size:1.12em}
#tradeUI .t-card .tg{position:absolute;right:.55em;top:.75em;width:3.9em;height:1.7em;display:grid;place-items:center;transform:rotate(5deg);background:url(assets/ui/trade/label.webp) center/100% 100%;filter:drop-shadow(0 .08em .1em #2a150a90);font-weight:700;font-size:1.1em;line-height:1;white-space:nowrap}
#tradeUI .lo{color:#35622f}#tradeUI .hi{color:#96301f}
#tradeUI .t-card .own{position:absolute;right:-.6em;top:-.6em;width:2.7em;height:2.7em;display:grid;place-items:center;background:url(assets/ui/trade/seal-count.webp) center/contain no-repeat;filter:drop-shadow(0 .12em .15em #2a150aa0);color:#ffe6c0;font-weight:700;font-size:1.2em;line-height:1;text-shadow:0 .08em .05em #3a0c08}
#tradeUI .t-card .own~.tg{top:2.6em}
#tradeUI .t-big .own{font-size:.9em}#tradeUI .t-load .nm{font-size:1.5em;top:79%}#tradeUI .t-load .pr{top:65%;width:3.5em;height:3.5em;margin:-1.75em}#tradeUI .t-load .pr i{font-size:1.75em}#tradeUI .t-load .own{font-size:1.5em}
#tradeUI .t-sign{display:inline-block;flex:none;width:3.3em;height:3.3em;background:center/contain no-repeat;filter:drop-shadow(0 .12em .14em #2a150aa0)}
#tradeUI .t-card .t-sign{position:absolute;left:-.6em;top:-.6em;transform:rotate(calc(var(--t,0deg)*-3))}#tradeUI .t-big .t-sign{font-size:.85em}#tradeUI .t-load .t-sign{font-size:1.25em}
#tradeUI .t-gems{display:inline-block;height:1em;background:center/100% 100% no-repeat;vertical-align:-.1em}
#tradeUI .t-col{position:absolute;top:77px;width:152px;text-align:center;font-weight:700;font-size:16.5px;color:#6b3a1a}
#tradeUI .t-kind{display:flex;align-items:center;gap:9px;margin:5px 0 3px;font-size:16px;font-weight:700}#tradeUI .t-kind .t-sign{font-size:11px;margin-left:-3px}#tradeUI .t-kind .t-gems{font-size:20px}
#tradeUI .t-stall button,#tradeUI .t-load button,#tradeUI .t-cart{position:absolute;transform:translateY(var(--dy,0px)) rotate(var(--t,0deg));transition:transform .28s cubic-bezier(.2,1.5,.4,1);border-radius:8px}
#tradeUI .t-stall button:hover,#tradeUI .t-cart:hover{transform:translateY(-10px) rotate(0deg) scale(1.07);z-index:5}
#tradeUI button:hover>.t-card{filter:drop-shadow(0 .05em .05em #2a150a80) drop-shadow(.3em 1em .8em #2a150a70)}
#tradeUI .t-stall .on{z-index:4;transform:translateY(0) rotate(0deg) scale(1.03)}#tradeUI .t-stall .on .t-card{filter:drop-shadow(0 0 2px #fff3c4) drop-shadow(0 0 7px #e08a1e) drop-shadow(.2em .6em .5em #2a150a80)}
#tradeUI.in .t-stall button{animation:tu-deal .55s cubic-bezier(.2,.9,.3,1.1) backwards;animation-delay:calc(var(--i)*38ms)}
#tradeUI .t-news{position:absolute;left:180px;top:690px;width:592px;font-size:16px;line-height:1.3;color:#7a3014;font-weight:700;text-align:center;white-space:nowrap}
#tradeUI .t-big{position:absolute;left:842px;top:98px;perspective:1300px}
#tradeUI .t-turn{position:relative;transform-style:preserve-3d;transform:rotate(-1.2deg)}#tradeUI .t-turn>*{backface-visibility:hidden}
#tradeUI .t-back{position:absolute;inset:0;transform:rotateY(180deg);background:url(assets/cards/paper/back.webp) center/100% 100%}
#tradeUI .t-big.flip .t-turn{animation:tu-flip .62s cubic-bezier(.25,.75,.3,1)}
#tradeUI .t-info{position:absolute;left:1122px;top:94px;width:302px;height:371px;display:flex;flex-direction:column}
#tradeUI .t-info h2{font-size:28px;line-height:1.25;font-weight:700}
#tradeUI .t-info p{font-size:16px;line-height:1.35;color:#5b3a20}#tradeUI .t-info p b{color:#3b2413}
#tradeUI .t-two{display:grid;grid-template-columns:1fr 1fr;margin:8px 0;border-radius:12px;background:#c9a87280;box-shadow:inset 0 0 0 2px #a8713a80}
#tradeUI .t-two div{padding:6px 4px 8px;text-align:center;font-size:15.5px;color:#5b3a20}#tradeUI .t-two div+div{border-left:2px solid #a8713a66}
#tradeUI .t-two b{display:block;font-size:27px;line-height:1.2;color:#3b2413}#tradeUI .t-two .t-coin{font-size:18px;vertical-align:-.3em;margin-right:7px}
#tradeUI .t-acts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:auto}
#tradeUI .t-b{height:54px;border:0;border-radius:11px;text-align:center;font-weight:700;font-size:18px;line-height:1.15;display:flex;flex-direction:column;justify-content:center;background:linear-gradient(#ffe08a,#e3a437 55%,#c27f1c);box-shadow:inset 0 0 0 2px #7a4b06,inset 0 0 0 4px #ffe9ae,0 4px 0 #7a4b06,0 7px 9px #3b241366;transition:.12s;color:#3b1d08}
#tradeUI .t-b small{font-size:14.5px;font-weight:400}
#tradeUI .t-b.s{background:linear-gradient(#b8442a,#8f2817);color:#ffe9b6;box-shadow:inset 0 0 0 2px #5a140a,inset 0 0 0 4px #d98a5a,0 4px 0 #5a140a,0 7px 9px #3b241366}
#tradeUI .t-b.w{grid-column:1/3}
#tradeUI .t-b:hover:not(:disabled){filter:brightness(1.09);transform:translateY(-2px)}#tradeUI .t-b:active:not(:disabled){transform:translateY(3px);box-shadow:inset 0 0 0 2px #7a4b06,0 1px 0 #7a4b06}
#tradeUI .t-b:disabled{filter:grayscale(.75);opacity:.5;cursor:default}
#tradeUI .t-tray{position:absolute;left:842px;top:484px;width:582px;height:190px;border-radius:14px;background:url(assets/ui/trade/tray.webp) center/100% 100%;filter:drop-shadow(0 3px 4px #2a150a80)}
#tradeUI .t-tray.drop,#tradeUI .t-stall.drop::before{box-shadow:inset 0 0 34px #ffcf6fb0}
#tradeUI .t-stall.drop::before{content:"";position:absolute;left:168px;top:78px;width:616px;height:616px;border-radius:14px}
#tradeUI .t-cart{left:16px;top:14px;--t:-2deg}
#tradeUI .t-cart .up{position:absolute;right:-9px;top:-9px;width:30px;height:30px;background:url(assets/ui/trade/coin.webp) center/contain no-repeat;filter:drop-shadow(0 2px 2px #2a150aa0)}
#tradeUI .t-cart .up::before{content:"";position:absolute;left:8px;top:3px;border:7px solid #0000;border-bottom:11px solid #4a2415}
#tradeUI .t-room{position:absolute;left:142px;right:18px;top:12px;color:#ffe9b6;font-size:16px;display:flex;justify-content:space-between}
#tradeUI .t-bar{position:absolute;left:142px;right:18px;top:39px;height:9px;border-radius:5px;background:#3b1d0aa0;overflow:hidden}#tradeUI .t-bar i{display:block;height:100%;background:linear-gradient(#ffd75e,#d98a16);transition:width .4s}
#tradeUI .t-load button{top:62px;transform-origin:50% 130%}#tradeUI .t-load button:hover{transform:translateY(-12px) rotate(0deg) scale(1.08);z-index:20}#tradeUI .t-load button.new{animation:tu-land .4s .2s cubic-bezier(.2,1.4,.4,1) backwards}
#tradeUI .t-load .on .t-card{filter:drop-shadow(0 0 2px #fff3c4) drop-shadow(0 0 5px #ffb04a)}
#tradeUI .t-load p{position:absolute;left:142px;right:18px;top:92px;text-align:center;color:#f0d5a0;font-size:16.5px}
#tradeUI .t-say{position:absolute;left:842px;top:682px;width:582px;text-align:center;font-size:17px;font-weight:700;color:#7a2413;line-height:1.25;white-space:nowrap}
#tradeUI .t-say.ok{color:#2f6a24}
#tradeUI .t-fly{position:fixed;z-index:40;pointer-events:none;left:0;top:0}
#tradeUI .t-drag{cursor:grabbing}
@keyframes tu-flip{0%{transform:rotateY(-180deg) rotate(5deg) scale(.9)}55%{transform:rotateY(-40deg) rotate(1deg) scale(1.07)}80%{transform:rotateY(10deg) rotate(-2deg) scale(1.02)}100%{transform:rotate(-1.2deg)}}
@keyframes tu-deal{0%{opacity:0;transform:translate(calc(300px - var(--x)),520px) rotate(38deg) scale(1.15)}30%{opacity:1}}
@keyframes tu-land{0%{opacity:0;transform:translateY(-40px) rotate(12deg) scale(1.15)}}
@keyframes tu-pop{40%{transform:scale(1.13)}}
@media(prefers-reduced-motion:reduce){#tradeUI *{animation:none!important;transition:none!important}}`;
  const calm = () => root.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
  let shut = null;

  function open(id, S, onChange) {
    shut?.();
    return new Promise(res => {
      const ST = root.Settlements, T = ST?.SETTLEMENTS[id]; if (!T) return res();
      if (!document.getElementById('tradeCss')) { const e = document.createElement('style'); e.id = 'tradeCss'; e.textContent = CSS; document.head.append(e) }
      const KINDS = Object.keys(ST.TRADE), back = document.activeElement, box = document.createElement('div'), $ = s => box.querySelector('.t-' + s);
      let pick = KINDS.find(k => S.cargo?.[k]) || KINDS.find(k => T.cheap.includes(k)) || KINDS[0], msg = '', good = false, z = 1, fresh = '';
      const have = k => S.cargo?.[k] || 0, gold = () => S.gold || 0, room = () => ST.cargoMax(S) - ST.load(S), next = () => ST.WAGON[S.wagon || 0];
      const fee = () => ST.escortCost?.() ?? Math.round(ST.ESCORT.cost * (1 - (root.Progression?.craft?.('guard') || 0)));
      const day = () => root.WorldState?.game?.()?.day || 1, ridden = () => ST.escorted(S), hired = () => (S.escortUntil || 0) >= day() + ST.ESCORT.days - 1;
      const canBuy = (k, n) => Math.max(0, Math.min(n, room(), Math.floor(gold() / ST.buyPrice(id, k))));
      const nameOf = k => k === 'guard' ? 'คนคุ้มกัน' : k === 'wagon' ? next()?.[1] || ST.WAGON[ST.WAGON.length - 1][1] : ST.GOODS[k];
      const art = k => k === 'wagon' ? CARTS[Math.min((S.wagon || 0) + 1, 2)] : k;
      const tag = k => T.cheap.includes(k) ? '<span class="tg lo">ถูก</span>' : T.dear.includes(k) ? '<span class="tg hi">แพง</span>' : '';
      /* one card: o.price on the coin · o.own on the red wax · o.name · o.tag */
      const long = t => { const n = t.replace(/\p{M}/gu, '').length; return n > 11 ? ` style="font-size:${(1.24 * 11 / n).toFixed(2)}em;padding-top:.15em"` : '' };   /* a long name gets smaller letters, so that it stays inside the frame */
      const card = (k, w, o = {}) => `<span class="t-card lv${LEVEL[o.art || art(k)] || 0}" style="--w:${w}px;--im:url(${new URL(DIR + (o.art || art(k)) + '.webp', document.baseURI).href})"><span class="pa"></span>${sign(KIND_OF[k] || 'cart')}${o.own ? `<span class="own">${o.own}</span>` : ''}${o.tag ? tag(k) : ''}${o.price ? `<span class="pr"><i class="${o.price > 99 ? 'l' : ''}">${o.price}</i></span>` : ''}<span class="nm"${long(o.name ?? nameOf(k))}>${o.name ?? nameOf(k)}</span></span>`;
      const say = (t, ok) => { msg = t; good = !!ok; const e = $('say'); e.textContent = t; e.className = 't-say' + (ok ? ' ok' : '') };

      box.id = 'tradeUI'; box.dataset.keyOwner = 1; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'ตลาดสินค้า ' + T.name);
      box.innerHTML = `<div class="t-st"><div class="t-book"></div><div class="t-pg"><div class="t-head"><b>ตลาดสินค้า</b><span>${esc(T.name)}</span></div><div class="t-stall"></div><p class="t-news"></p>
<p class="t-esc"></p><div class="t-purse"></div><button class="t-x" title="ปิด (Esc)" aria-label="ปิด"></button><div class="t-big"></div><div class="t-info"></div>
<div class="t-tray"><button class="t-cart"></button><div class="t-room"></div><div class="t-bar"><i></i></div><div class="t-load"></div></div><p class="t-say" aria-live="polite"></p></div></div>`;

      const dearAt = k => Object.entries(ST.SETTLEMENTS).filter(([t, x]) => t !== id && x.dear.includes(k) && !x.enemyGate).map(x => x[1].name);
      function info() {
        const k = pick;
        if (k === 'guard') return `<h2>คนคุ้มกัน</h2><p style="margin-top:8px">ร่วมทางไปกับเกวียน ${ST.ESCORT.days} วัน ถ้าแพ้หรือหนีระหว่างทาง จะเสียสินค้าน้อยลง</p><p style="margin-top:8px"><b>${ridden() ? 'ตอนนี้มีคนคุ้มกันอยู่แล้ว' : 'ตอนนี้ยังไม่มีคนคุ้มกัน'}</b></p><div class="t-acts"><button class="t-b w" data-hire ${gold() < fee() || hired() ? 'disabled' : ''}>${hired() ? 'จ้างไว้แล้ว' : `จ้าง ${ST.ESCORT.days} วัน`}<small>${fee()} เหรียญ</small></button></div>`;
        if (k === 'wagon') { const w = next(); return w ? `<h2>${w[1]}</h2><p style="margin-top:8px">บรรทุกได้มากขึ้น ขนครั้งเดียวได้กำไรมากกว่าเดิม</p><div class="t-two"><div>ตอนนี้จุ<b>${ST.cargoMax(S)}</b></div><div>จะจุได้<b>${ST.cargoMax({ ...S, wagon: (S.wagon || 0) + 1 })}</b></div></div><div class="t-acts"><button class="t-b w" data-wagon ${gold() < w[0] ? 'disabled' : ''}>ซื้อเกวียน<small>${gold() < w[0] ? `ยังขาด ${w[0] - gold()} เหรียญ` : w[0] + ' เหรียญ'}</small></button></div>` : `<h2>${nameOf(k)}</h2><p style="margin-top:8px">เกวียนที่ใหญ่ที่สุดแล้ว จุได้ ${ST.cargoMax(S)} ชิ้น</p>` }
        const b = ST.buyPrice(id, k), s = ST.sellPrice(id, k), n = have(k), b5 = canBuy(k, 5), d = dearAt(k), sw = ST.swing(id, k), why = sw > 1.12 ? 'สัปดาห์นี้ขาดตลาด ราคาสูงกว่าปกติ' : sw < .88 ? 'สัปดาห์นี้ล้นตลาด ราคาต่ำกว่าปกติ' : T.cheap.includes(k) ? 'เมืองนี้ผลิตเอง ราคาจึงถูก' : T.dear.includes(k) ? 'เมืองนี้ขาดแคลน ขายที่นี่ได้ราคาดี' : 'ราคาทั่วไป';
        return `<h2>${ST.GOODS[k]}</h2><div class="t-kind">${sign(KIND_OF[k])}${KIND[KIND_OF[k]]} · ${LEVEL_TH[LEVEL[k]]} ${gems(LEVEL[k])}</div><p>${why}</p><div class="t-two"><div>ราคาซื้อ<b><i class="t-coin"></i>${b}</b></div><div>ราคาขาย<b><i class="t-coin"></i>${s}</b></div></div>
<p>ในเกวียนมี <b>${n}</b> ชิ้น</p>${d.length ? `<p style="margin-top:3px">ขายได้ราคาดีที่ <b>${d.slice(0, 2).map(esc).join(' และ ')}</b></p>` : ''}
<div class="t-acts"><button class="t-b" data-n="1" ${canBuy(k, 1) ? '' : 'disabled'}>ซื้อ 1<small>จ่าย ${b}</small></button><button class="t-b" data-n="5" ${b5 > 1 ? '' : 'disabled'}>ซื้อ ${b5 > 1 ? b5 : 5}<small>จ่าย ${b * (b5 > 1 ? b5 : 5)}</small></button><button class="t-b s" data-n="-1" ${n ? '' : 'disabled'}>ขาย 1<small>ได้ ${s}</small></button><button class="t-b s" data-n="-99" ${n ? '' : 'disabled'}>ขายหมด<small>${n ? 'ได้ ' + s * n : 'ไม่มีของ'}</small></button></div>`;
      }
      function hint() {
        if (pick === 'guard' || pick === 'wagon') return '';
        if (!room() && !have(pick)) return 'เกวียนเต็มแล้ว ขายของบางอย่างก่อน';
        if (gold() < ST.buyPrice(id, pick) && !have(pick)) return `เงินยังไม่พอซื้อ${ST.GOODS[pick]}`;
        return 'ลากการ์ดลงเกวียนเพื่อซื้อ ลากกลับไปที่แผงเพื่อขาย';
      }
      function draw(flip) {
        const f = document.activeElement, keep = box.contains(f) && f.dataset ? ['n', 'k', 'c'].map(a => f.dataset[a] != null && `[data-${a}="${f.dataset[a]}"]`).find(Boolean) : '';
        $('stall').innerHTML = STALL.map(([q], i) => `<b class="t-col" style="left:${167 + i * 155}px">${KIND[q]}</b>`).join('') + STALL.flatMap(c => c.slice(1)).map((k, i) => `<button data-k="${k}" class="${k === pick ? 'on' : ''}" aria-pressed="${k === pick}" aria-label="${nameOf(k)} ราคา ${k === 'guard' ? fee() : ST.buyPrice(id, k)}" style="left:${182 + Math.floor(i / 3) * 155}px;top:${109 + i % 3 * 194}px;--t:${lie(i + 2, 2.6).toFixed(2)}deg;--dy:${lie(i + 9, 3).toFixed(1)}px;--i:${i};--x:${Math.floor(i / 3) * 155}px">${card(k, W, { tag: 1, price: k === 'guard' ? fee() : ST.buyPrice(id, k), own: k === 'guard' ? 0 : have(k) })}</button>`).join('');
        const note = [ST.news(id).replace(/^\P{L}+/u, ''), root.Progression?.craftNote?.('sell', 'cargo', 'keep', 'guard') || ''].filter(Boolean); $('news').innerHTML = note.map(x => `<span>${esc(x)}</span>`).join('<br>');
        for (const e of $('news').querySelectorAll('span')) if (e.offsetWidth > 592) { e.style.fontSize = Math.max(11, 16 * 592 / e.offsetWidth) + 'px' }
        $('news').style.top = note.length > 1 ? '685px' : '694px';
        $('purse').innerHTML = `<i class="t-coin"></i>${gold()}`; $('esc').textContent = ridden() ? (S.escortUntil || 0) >= day() ? 'มีคนคุ้มกันถึงวันที่ ' + S.escortUntil : 'มีทหารร่วมทางคุ้มกัน' : '';
        const big = $('big'), price = pick === 'guard' ? fee() : pick === 'wagon' ? next()?.[0] : ST.buyPrice(id, pick);
        big.className = 't-big'; big.innerHTML = `<div class="t-turn">${card(pick, 250, { tag: 1, price, own: pick === 'guard' || pick === 'wagon' ? 0 : have(pick) })}<i class="t-back"></i></div>`; if (flip) { void big.offsetWidth; big.classList.add('flip') }
        $('info').innerHTML = info();
        const load = ST.load(S), max = ST.cargoMax(S), C = KINDS.filter(have), step = Math.min(84, (422 - 76) / Math.max(1, C.length - 1)), up = next();
        $('cart').dataset.c = 1; $('cart').setAttribute('aria-label', up ? 'เกวียนของเรา ดูเกวียนที่ใหญ่ขึ้น' : 'เกวียนของเรา');
        $('cart').innerHTML = card('cart', 110, { art: CARTS[S.wagon || 0], name: S.wagon ? ST.WAGON[S.wagon - 1][1] : 'รถเข็น' }) + (up && gold() >= up[0] ? '<i class="up"></i>' : '');
        $('room').innerHTML = `<b>เกวียนของเรา</b><span>${load} / ${max} ชิ้น</span>`; $('bar').firstChild.style.width = Math.min(100, load / max * 100) + '%';
        $('load').innerHTML = C.length ? C.map((k, i) => `<button data-k="${k}" data-in="1" class="${k === pick ? 'on' : ''}${fresh === k ? ' new' : ''}" aria-label="ในเกวียน ${ST.GOODS[k]} ${have(k)} ชิ้น ขายได้ชิ้นละ ${ST.sellPrice(id, k)}" style="left:${142 + i * step}px;--t:${((i - (C.length - 1) / 2) * 1.5 + lie(i, 1.2)).toFixed(2)}deg">${card(k, 76, { own: have(k), price: ST.sellPrice(id, k) })}</button>`).join('') : '<p>เกวียนยังว่าง</p>';
        fresh = '';
        if (!msg) { $('say').textContent = hint(); $('say').className = 't-say' }
        if (keep) (box.querySelector(keep + ':not(:disabled)') || $('acts')?.querySelector(':not(:disabled)') || $('x')).focus({ preventScroll: true });
      }
      /* a card flies from one place of the book to another */
      function fly(k, from, to) {
        if (calm() || !from || !to) return; const e = document.createElement('div'); e.className = 't-fly'; e.innerHTML = card(k, 110 * z, {}); box.append(e);
        const at = (x, y, s, t) => `translate(${x - 55 * z}px,${y - 80 * z}px) rotate(${t}deg) scale(${s})`, x0 = from.left + from.width / 2, y0 = from.top + from.height / 2, x1 = to.left + to.width / 2, y1 = to.top + to.height / 2;
        e.animate([{ transform: at(x0, y0, 1, -3) }, { transform: at((x0 + x1) / 2, Math.min(y0, y1) - 50 * z, 1.1, 14), offset: .45 }, { transform: at(x1, y1, .6, 4), opacity: .9 }], { duration: 460, easing: 'cubic-bezier(.35,.1,.4,1)' }).onfinish = () => e.remove();
      }
      const rect = s => $(s)?.getBoundingClientRect();
      function deal(k, n, from) {
        const before = have(k), g = ST.trade(id, S, k, n); pick = k; if (n > 0 && g && !before) fresh = k;
        if (!g) { say(n > 0 ? room() <= 0 ? 'เกวียนเต็มแล้ว ขายของบางอย่างก่อน' : 'เงินไม่พอ' : 'ไม่มีของชิ้นนี้ในเกวียน'); draw(); return }
        onChange?.(g); const m = Math.abs(have(k) - before); fly(k, from || rect(n > 0 ? 'big' : 'load'), rect(n > 0 ? 'load' : 'purse'));
        say(n > 0 ? `ซื้อ${ST.GOODS[k]} ${m} ชิ้น จ่าย ${-g} เหรียญ` : `ขาย${ST.GOODS[k]} ${m} ชิ้น ได้ ${g} เหรียญ`, 1); draw(); $('purse').classList.remove('hit'); void $('purse').offsetWidth; $('purse').classList.add('hit');
      }
      const choose = k => { const same = k === pick; pick = k; msg = ''; draw(!same) };

      /* dragging a card: from the stall into the cart = buy one, from the cart to the stall = sell one */
      let drag = null, dragged = false, swing = -3;
      box.onpointerdown = e => { dragged = false; const b = e.target.closest('[data-k]'); if (e.button || !b || b.dataset.k === 'guard') return; drag = { k: b.dataset.k, sell: !!b.dataset.in, x: e.clientX, y: e.clientY } };
      const over = (e, s) => { const r = rect(s); return r && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom };
      const inPlace = e => drag.sell ? e.clientX < innerWidth / 2 : over(e, 'tray');
      const lift = () => { drag?.el?.remove(); drag = null; $('tray').classList.remove('drop'); $('stall').classList.remove('drop'); box.classList.remove('t-drag') };
      /* the card under the pointer leans towards it and catches the light */
      let lean = null; const level = () => { if (!lean) return; lean.classList.remove('tilt'); for (const v of ['--rx', '--ry']) lean.style.removeProperty(v); lean = null };
      const tilt = e => { const c = drag?.el || calm() ? null : e.target.closest('.t-card'); if (c !== lean) level(); if (!c) return; const r = c.getBoundingClientRect(), x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)), m = c.closest('.t-big') ? 9 : 15;
        lean = c; c.classList.add('tilt'); c.style.setProperty('--ry', ((x - .5) * m * 2).toFixed(1) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * m * 1.5).toFixed(1) + 'deg'); c.style.setProperty('--mx', (x * 100).toFixed() + '%'); c.style.setProperty('--my', (y * 100).toFixed() + '%') };
      box.onpointerleave = level;
      box.onpointermove = e => { tilt(e); if (!drag) return; if (!e.buttons) return lift(); if (!drag.el) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return; drag.el = document.createElement('div'); drag.el.className = 't-fly'; drag.el.innerHTML = card(drag.k, 120 * z, {}); box.append(drag.el); box.classList.add('t-drag') }
        swing += ((calm() ? 0 : Math.max(-22, Math.min(22, e.movementX * 1.6))) - 3 - swing) * .25; drag.el.style.transform = `translate(${e.clientX - 60 * z}px,${e.clientY - 88 * z}px) rotate(${swing.toFixed(1)}deg)`; $(drag.sell ? 'stall' : 'tray').classList.toggle('drop', inPlace(e)) };
      box.onpointerup = e => { if (!drag) return; const { k, sell, el } = drag, hit = el && inPlace(e), r = el?.firstChild.getBoundingClientRect(); dragged = !!el; lift(); if (hit) deal(k, sell ? -1 : 1, r) };
      box.onpointercancel = lift; box.ondragstart = e => e.preventDefault();

      box.onclick = e => {
        if (dragged) { dragged = false; return } const t = e.target, q = s => t.closest(s); let b;
        if (t === box || q('.t-x')) return close();
        if ((b = q('button')) && b.disabled) return;
        if (b = q('[data-n]')) return deal(pick, +b.dataset.n);
        if (q('[data-hire]')) { const c = gold(); if (ST.hireEscort(S)) { onChange?.(0); say(`จ้างคนคุ้มกันแล้ว จ่าย ${c - gold()} เหรียญ`, 1); draw() } return }
        if (q('[data-wagon]')) { const w = next(); if (ST.wagonUp(S)) { onChange?.(0); say(`ได้${w[1]}แล้ว จุได้ ${ST.cargoMax(S)} ชิ้น`, 1); draw(1) } return }
        if (q('.t-cart')) return choose('wagon'); if (b = q('[data-k]')) return choose(b.dataset.k);
      };
      const fit = () => { z = Math.min(innerWidth / 1600, innerHeight / 900); $('st').style.transform = `scale(${z}) translate(-50%,-50%)` };
      const key = e => { if (!box.isConnected) return close(); if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() }
        else if (e.key === 'Tab') { const L = [...box.querySelectorAll('button:not(:disabled)')], i = L.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === L.length - 1 || i < 0) { e.preventDefault(); L[e.shiftKey ? L.length - 1 : 0].focus() } } };
      function close() { removeEventListener('keydown', key, true); removeEventListener('resize', fit); box.remove(); shut = null; try { back?.focus?.({ preventScroll: true }) } catch (e) { } res() }
      shut = close; document.body.append(box); fit(); addEventListener('resize', fit); addEventListener('keydown', key, true); if (!calm()) { box.classList.add('in'); setTimeout(() => box.classList.remove('in'), 1100) } draw(1);
      for (const k of [...CARTS]) new Image().src = DIR + k + '.webp';
    });
  }
  root.TradeUI = { open, close: () => shut?.() };
})(window);
