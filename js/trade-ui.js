/* v98.1810 · หน้าตลาดสินค้า = สมุดเปิดแบบเดียวกับหน้าอาชีพ (js/jobs-ui.js) สินค้าทุกอย่างเป็นการ์ด (Arze 1 ม.ค. 2027)
   TradeUI.open(town, S, onChange) → Promise ที่จบเมื่อปิด · เรียกผ่าน Settlements.tradePanel · กติกาและราคาทั้งหมดอยู่ใน js/settlements.js
   หน้าซ้าย: แผงของเมือง 11 ใบ + คนคุ้มกัน · หน้าขวา: ใบที่เลือก ราคา ปุ่มซื้อขาย และเกวียนของเรา
   กดการ์ด = เลือก · ลากจากแผงลงเกวียน = ซื้อ 1 · ลากจากเกวียนขึ้นแผง = ขาย 1
   ภาพ: assets/ui/trade/<สินค้า>.webp (สร้างด้วย tools/trade-cards/) */
(function (root) {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DIR = 'assets/ui/trade/', CARTS = ['cart0', 'wagon1', 'wagon2'], W = 121;
  /* what a good is: the colour of the card + the round sign in its corner · how fine it is: the metal of the frame + the stones at its foot (1 copper · 2 silver · 3 gold). By the base price in Settlements.TRADE;
     it only tells, no rule reads it. The pictures carry the colour and the metal: keep LEVEL the same as in tools/trade-cards/paint.py */
  const KIND = {
    food: ['อาหาร', '#a8332a', 'M5 2v6q0 2.4 2 3v11h2.4V11q2-.6 2-3V2H9.8v5.4H9V2H7.4v5.4h-.8V2zM15 2q4.4 1.4 4.4 7.6 0 3-1.9 4V22H15z'],
    cloth: ['ผ้าและหนัง', '#7a4bc0', 'M8.4 3 2 6.6l2.2 5 2.6-1V21h10.4V10.6l2.6 1 2.2-5L15.6 3Q12 6.8 8.4 3z'],
    ore: ['แร่และโลหะ', '#3d63b4', 'M3.4 8.2Q11.6-.6 21 6.4l.6 4.2q-3.600-3-7-3.300L6 21.400 3 18.800 11 6.600Q7 6.200 3.400 8.200z'],
    wild: ['ของป่า', '#2f8a45', 'M20.500 3Q22 17 11 18.500q-2.400.3-4.300-.7L4.400 21.600 2.500 20.300 5.300 16Q3.600 6.500 20.500 3zM7.500 15.200 16 7.300q-6.500 2.800-8.500 7.900z'],
    guard: ['คุ้มกัน', '#a87a1e', 'M12 1.800 20.500 5v7q0 6.700-8.500 10.300Q3.500 18.700 3.500 12V5zM12 5v13.800q5.400-2.600 5.400-6.800V7z'],
    cart: ['เกวียน', '#a87a1e', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.300 2.800v4.100L7.800 6a7.300 7.300 0 0 1 2.900-1.200zm2.600 0A7.300 7.300 0 0 1 16.200 6l-2.900 2.900zM6 7.800l2.900 2.900H4.800A7.300 7.300 0 0 1 6 7.800zm12 0a7.300 7.300 0 0 1 1.200 2.900h-4.100zM4.800 13.300h4.100L6 16.200a7.300 7.300 0 0 1-1.200-2.900zm10.300 0h4.100a7.300 7.300 0 0 1-1.200 2.900zm-4.400 1.800v4.100A7.300 7.300 0 0 1 7.800 18zm2.600 0 2.900 2.900a7.300 7.300 0 0 1-2.900 1.200z']
  };
  const KIND_OF = { fish: 'food', salt: 'food', wine: 'food', cloth: 'cloth', fur: 'cloth', dye: 'cloth', iron: 'ore', ore: 'ore', crystal: 'ore', wood: 'wild', herbs: 'wild', guard: 'guard' };
  const LEVEL = { fish: 1, salt: 2, wine: 2, cloth: 2, fur: 2, dye: 3, iron: 1, ore: 1, crystal: 3, wood: 1, herbs: 1, cart0: 1, wagon1: 2, wagon2: 3 }, LEVEL_TH = ['', 'ธรรมดา', 'ดี', 'หายาก'];
  const STALL = [['food', 'fish', 'salt', 'wine'], ['cloth', 'cloth', 'fur', 'dye'], ['ore', 'iron', 'ore', 'crystal'], ['wild', 'wood', 'herbs', 'guard']];   /* one column per kind, the finest at the bottom */
  const sign = q => `<i class="t-sign" style="background-color:${KIND[q][1]}"><svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${KIND[q][2]}"/></svg></i>`, gems = n => n ? `<i class="t-gems g${n}">${'<i></i>'.repeat(n)}</i>` : '';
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
#tradeUI .t-coin{display:inline-block;flex:none;width:1.45em;height:1.45em;border-radius:50%;vertical-align:-.36em;background:radial-gradient(circle at 36% 30%,#fff3bd 0,#f2c64d 34%,#c98a1c 74%,#8a5511);box-shadow:inset 0 0 0 .1em #8a5511,inset 0 0 0 .2em #ffe08a,0 .08em .16em #3b241380}
#tradeUI .t-card{position:relative;display:block;width:var(--w);height:calc(var(--w)*1.468);font-size:calc(var(--w)/10);border-radius:4.6%/3.2%;background:center/100% 100% no-repeat;filter:drop-shadow(0 .4em .5em #2a150a80);color:#ffe9b6;text-align:center}
#tradeUI .t-card .nm{position:absolute;left:0;right:0;top:82%;font-weight:700;font-size:1.18em;line-height:1.35;text-shadow:0 .08em 0 #000,0 0 .4em #000;white-space:nowrap}
#tradeUI .t-card .pr{position:absolute;left:50%;top:74.6%;width:2.6em;height:2.6em;margin:-1.3em;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 36% 28%,#fff3bd 0,#f2c64d 36%,#c98a1c 76%,#8a5511);box-shadow:inset 0 0 0 .14em #8a5511,inset 0 0 0 .24em #ffe08a,0 .15em .3em #000a;color:#3b1d08}
#tradeUI .t-card .pr i{font-style:normal;font-weight:700;font-size:1.42em;line-height:1}#tradeUI .t-card .pr .l{font-size:1.1em}
#tradeUI .t-card .tg{position:absolute;left:50%;top:2.6%;transform:translateX(-50%);height:1.75em;padding:0 .8em;border-radius:.9em;display:flex;align-items:center;gap:.4em;font-weight:700;font-size:1.02em;color:#fff;white-space:nowrap;box-shadow:0 0 0 .1em #ffe3a0,0 .15em .3em #000a}
#tradeUI .lo{background:#2e7a34}#tradeUI .hi{background:#b03420}
#tradeUI .tg::before{content:"";border:.36em solid #0000;border-top:.55em solid #fff;margin-top:.5em}#tradeUI .tg.hi::before{border-top-color:#0000;border-bottom:.55em solid #fff;margin:-.5em 0 0}
#tradeUI .t-card .own{position:absolute;right:-.55em;top:-.55em;min-width:2.3em;height:2.3em;padding:0 .4em;border-radius:1.2em;background:#a1301c;box-shadow:0 0 0 .16em #ffe9b6,0 .2em .4em #0008;font-weight:700;font-size:1.15em;line-height:2.3em}
#tradeUI .t-big .own{font-size:.8em;right:-.5em;top:-.5em}#tradeUI .t-load .nm{font-size:1.42em;top:80.6%}#tradeUI .t-load .pr{top:71.5%;width:3.1em;height:3.1em;margin:-1.55em}#tradeUI .t-load .pr i{font-size:1.7em}
#tradeUI .t-sign{display:inline-grid;place-items:center;width:2.7em;height:2.7em;border-radius:50%;box-shadow:0 0 0 .14em #ffe3a0,0 0 0 .26em #5a3210,0 .2em .4em #0009}#tradeUI .t-sign svg{width:66%;height:66%;fill:#fff6dc}
#tradeUI .t-card .t-sign{position:absolute;left:-.55em;top:-.55em}#tradeUI .t-big .t-sign{font-size:.85em}#tradeUI .t-load .t-sign{font-size:1.25em}
#tradeUI .t-card::before{content:"";position:absolute;inset:-.22em;border-radius:5.5%/3.8%;padding:.42em;background:linear-gradient(135deg,#6e4a22,#a8763a 50%,#5a3a18);-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
#tradeUI .lv1::before{background:linear-gradient(135deg,#f0a070,#a34f24 35%,#d9804c 60%,#7c3715)}#tradeUI .lv2::before{background:linear-gradient(135deg,#fff,#9aa8c0 32%,#f2f6fc 58%,#7d8ba5)}#tradeUI .lv3::before{background:linear-gradient(135deg,#fff6b8,#f0ac1e 32%,#ffe680 58%,#c67a08)}
#tradeUI .t-gems{display:inline-flex;gap:.34em;vertical-align:-.1em}#tradeUI .t-gems i{width:.72em;height:.72em;transform:rotate(45deg);box-shadow:0 0 0 .1em #1a0d12,0 0 .5em #0008}
#tradeUI .g1 i{background:linear-gradient(135deg,#ffc9a4,#b05a2e)}#tradeUI .g2 i{background:linear-gradient(135deg,#fff,#8c9ab4)}#tradeUI .g3 i{background:linear-gradient(135deg,#fffbd6,#f0a91c)}
#tradeUI .t-card .t-gems{position:absolute;left:0;right:0;top:93.4%;justify-content:center;font-size:1.45em}#tradeUI .t-big .t-gems{font-size:1.2em}#tradeUI .t-load .t-gems{font-size:1.6em}
#tradeUI .t-col{position:absolute;top:77px;width:152px;text-align:center;font-weight:700;font-size:16.5px;color:#6b3a1a}
#tradeUI .t-kind{display:flex;align-items:center;gap:9px;margin:5px 0 3px;font-size:16px;font-weight:700}#tradeUI .t-kind .t-sign{font-size:10px;margin-left:3px}#tradeUI .t-kind .t-gems{font-size:17px;margin-left:2px}
#tradeUI .t-stall button{position:absolute;transition:transform .16s;border-radius:8px}
#tradeUI .t-stall button:hover{transform:translateY(-7px) rotate(-1deg);z-index:3}
#tradeUI .t-stall .on{z-index:2}#tradeUI .t-stall .on .t-card{box-shadow:0 0 0 6px #fffbe4,0 0 9px 8px #ff8a00}
#tradeUI .t-news{position:absolute;left:180px;top:690px;width:592px;font-size:16px;line-height:1.3;color:#7a3014;font-weight:700;text-align:center;white-space:nowrap}
#tradeUI .t-big{position:absolute;left:842px;top:98px;perspective:1300px}
#tradeUI .t-big.flip .t-card{animation:tu-flip .5s cubic-bezier(.2,.8,.3,1)}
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
#tradeUI .t-tray{position:absolute;left:842px;top:484px;width:582px;height:190px;border-radius:14px;background:repeating-linear-gradient(#0000 0 45px,#3b1d0a59 45px 47px),linear-gradient(#8a5a30,#6b4020);box-shadow:inset 0 5px 18px #2a1206b0,inset 0 0 0 3px #4a2812,0 0 0 2px #c8963e}
#tradeUI .t-tray.drop,#tradeUI .t-stall.drop::before{box-shadow:inset 0 0 0 3px #ffcf3f,0 0 26px #ffb52c}
#tradeUI .t-stall.drop::before{content:"";position:absolute;left:168px;top:78px;width:616px;height:616px;border-radius:14px}
#tradeUI .t-cart{position:absolute;left:14px;top:14px;transition:transform .16s}#tradeUI .t-cart:hover{transform:translateY(-4px)}
#tradeUI .t-cart .up{position:absolute;right:-9px;top:-9px;width:30px;height:30px;border-radius:50%;background:#2e7a34;box-shadow:0 0 0 3px #ffe9b6}
#tradeUI .t-cart .up::before{content:"";position:absolute;left:8px;top:5px;border:7px solid #0000;border-bottom:11px solid #fff}
#tradeUI .t-room{position:absolute;left:142px;right:18px;top:12px;color:#ffe9b6;font-size:16px;display:flex;justify-content:space-between}
#tradeUI .t-bar{position:absolute;left:142px;right:18px;top:39px;height:9px;border-radius:5px;background:#3b1d0aa0;overflow:hidden}#tradeUI .t-bar i{display:block;height:100%;background:linear-gradient(#ffd75e,#d98a16);transition:width .4s}
#tradeUI .t-load button{position:absolute;top:60px;transition:transform .16s}#tradeUI .t-load button:hover{transform:translateY(-8px);z-index:20}
#tradeUI .t-load .on .t-card{box-shadow:0 0 0 5px #fffbe4}
#tradeUI .t-load p{position:absolute;left:142px;right:18px;top:92px;text-align:center;color:#f0d5a0;font-size:16.5px}
#tradeUI .t-say{position:absolute;left:842px;top:682px;width:582px;text-align:center;font-size:17px;font-weight:700;color:#7a2413;line-height:1.25;white-space:nowrap}
#tradeUI .t-say.ok{color:#2f6a24}
#tradeUI .t-fly{position:fixed;z-index:40;pointer-events:none;left:0;top:0}
#tradeUI .t-drag{cursor:grabbing}
@keyframes tu-flip{0%{transform:rotateY(-90deg) scale(.88)}60%{transform:rotateY(9deg) scale(1.04)}100%{transform:none}}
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
      let pick = KINDS.find(k => S.cargo?.[k]) || KINDS.find(k => T.cheap.includes(k)) || KINDS[0], msg = '', good = false, z = 1;
      const have = k => S.cargo?.[k] || 0, gold = () => S.gold || 0, room = () => ST.cargoMax(S) - ST.load(S), next = () => ST.WAGON[S.wagon || 0];
      const fee = () => ST.escortCost?.() ?? Math.round(ST.ESCORT.cost * (1 - (root.Progression?.craft?.('guard') || 0)));
      const day = () => root.WorldState?.game?.()?.day || 1, ridden = () => ST.escorted(S), hired = () => (S.escortUntil || 0) >= day() + ST.ESCORT.days - 1;
      const canBuy = (k, n) => Math.max(0, Math.min(n, room(), Math.floor(gold() / ST.buyPrice(id, k))));
      const nameOf = k => k === 'guard' ? 'คนคุ้มกัน' : k === 'wagon' ? next()?.[1] || ST.WAGON[ST.WAGON.length - 1][1] : ST.GOODS[k];
      const art = k => k === 'wagon' ? CARTS[Math.min((S.wagon || 0) + 1, 2)] : k;
      const tag = k => T.cheap.includes(k) ? '<span class="tg lo">ถูก</span>' : T.dear.includes(k) ? '<span class="tg hi">แพง</span>' : '';
      /* one card: o.price on the coin · o.own in the corner · o.name · o.tag */
      const long = t => { const n = t.replace(/\p{M}/gu, '').length; return n > 11 ? ` style="font-size:${(1.18 * 11 / n).toFixed(2)}em;padding-top:.15em"` : '' };   /* a long name gets smaller letters, so that it stays inside the frame */
      const card = (k, w, o = {}) => `<span class="t-card lv${LEVEL[o.art || art(k)] || 0}" style="--w:${w}px;background-image:url(${DIR}${o.art || art(k)}.webp)">${sign(KIND_OF[k] || 'cart')}${o.tag ? tag(k) : ''}${o.price ? `<span class="pr"><i class="${o.price > 99 ? 'l' : ''}">${o.price}</i></span>` : ''}<span class="nm"${long(o.name ?? nameOf(k))}>${o.name ?? nameOf(k)}</span>${gems(LEVEL[o.art || art(k)])}${o.own ? `<span class="own">×${o.own}</span>` : ''}</span>`;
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
        return `<h2>${ST.GOODS[k]}</h2><div class="t-kind">${sign(KIND_OF[k])}${KIND[KIND_OF[k]][0]} · ${LEVEL_TH[LEVEL[k]]} ${gems(LEVEL[k])}</div><p>${why}</p><div class="t-two"><div>ราคาซื้อ<b><i class="t-coin"></i>${b}</b></div><div>ราคาขาย<b><i class="t-coin"></i>${s}</b></div></div>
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
        $('stall').innerHTML = STALL.map(([q], i) => `<b class="t-col" style="left:${167 + i * 155}px">${KIND[q][0]}</b>`).join('') + STALL.flatMap(c => c.slice(1)).map((k, i) => `<button data-k="${k}" class="${k === pick ? 'on' : ''}" aria-pressed="${k === pick}" aria-label="${nameOf(k)} ราคา ${k === 'guard' ? fee() : ST.buyPrice(id, k)}" style="left:${182 + Math.floor(i / 3) * 155}px;top:${109 + i % 3 * 194}px">${card(k, W, { tag: 1, price: k === 'guard' ? fee() : ST.buyPrice(id, k), own: k === 'guard' ? 0 : have(k) })}</button>`).join('');
        const note = [ST.news(id).replace(/^\P{L}+/u, ''), root.Progression?.craftNote?.('sell', 'cargo', 'keep', 'guard') || ''].filter(Boolean); $('news').innerHTML = note.map(x => `<span>${esc(x)}</span>`).join('<br>');
        for (const e of $('news').querySelectorAll('span')) if (e.offsetWidth > 592) { e.style.fontSize = Math.max(11, 16 * 592 / e.offsetWidth) + 'px' }
        $('news').style.top = note.length > 1 ? '685px' : '694px';
        $('purse').innerHTML = `<i class="t-coin"></i>${gold()}`; $('esc').textContent = ridden() ? (S.escortUntil || 0) >= day() ? 'มีคนคุ้มกันถึงวันที่ ' + S.escortUntil : 'มีทหารร่วมทางคุ้มกัน' : '';
        const big = $('big'), price = pick === 'guard' ? fee() : pick === 'wagon' ? next()?.[0] : ST.buyPrice(id, pick);
        big.className = 't-big'; big.innerHTML = card(pick, 250, { tag: 1, price, own: pick === 'guard' || pick === 'wagon' ? 0 : have(pick) }); if (flip) { void big.offsetWidth; big.classList.add('flip') }
        $('info').innerHTML = info();
        const load = ST.load(S), max = ST.cargoMax(S), C = KINDS.filter(have), step = Math.min(84, (422 - 76) / Math.max(1, C.length - 1)), up = next();
        $('cart').dataset.c = 1; $('cart').setAttribute('aria-label', up ? 'เกวียนของเรา ดูเกวียนที่ใหญ่ขึ้น' : 'เกวียนของเรา');
        $('cart').innerHTML = card('cart', 110, { art: CARTS[S.wagon || 0], name: S.wagon ? ST.WAGON[S.wagon - 1][1] : 'รถเข็น' }) + (up && gold() >= up[0] ? '<i class="up"></i>' : '');
        $('room').innerHTML = `<b>เกวียนของเรา</b><span>${load} / ${max} ชิ้น</span>`; $('bar').firstChild.style.width = Math.min(100, load / max * 100) + '%';
        $('load').innerHTML = C.length ? C.map((k, i) => `<button data-k="${k}" data-in="1" class="${k === pick ? 'on' : ''}" aria-label="ในเกวียน ${ST.GOODS[k]} ${have(k)} ชิ้น ขายได้ชิ้นละ ${ST.sellPrice(id, k)}" style="left:${142 + i * step}px">${card(k, 76, { own: have(k), price: ST.sellPrice(id, k) })}</button>`).join('') : '<p>เกวียนยังว่าง</p>';
        if (!msg) { $('say').textContent = hint(); $('say').className = 't-say' }
        if (keep) (box.querySelector(keep + ':not(:disabled)') || $('acts')?.querySelector(':not(:disabled)') || $('x')).focus({ preventScroll: true });
      }
      /* a card flies from one place of the book to another */
      function fly(k, from, to) {
        if (calm() || !from || !to) return; const e = document.createElement('div'); e.className = 't-fly'; e.innerHTML = card(k, 110 * z, {}); box.append(e);
        const at = (r, s) => `translate(${r.left + r.width / 2 - 55 * z}px,${r.top + r.height / 2 - 80 * z}px) scale(${s})`;
        e.animate([{ transform: at(from, 1) }, { transform: at(to, .55), opacity: .9 }], { duration: 380, easing: 'cubic-bezier(.3,.1,.3,1)' }).onfinish = () => e.remove();
      }
      const rect = s => $(s)?.getBoundingClientRect();
      function deal(k, n, from) {
        const before = have(k), g = ST.trade(id, S, k, n); pick = k;
        if (!g) { say(n > 0 ? room() <= 0 ? 'เกวียนเต็มแล้ว ขายของบางอย่างก่อน' : 'เงินไม่พอ' : 'ไม่มีของชิ้นนี้ในเกวียน'); draw(); return }
        onChange?.(g); const m = Math.abs(have(k) - before); fly(k, from || rect(n > 0 ? 'big' : 'load'), rect(n > 0 ? 'load' : 'purse'));
        say(n > 0 ? `ซื้อ${ST.GOODS[k]} ${m} ชิ้น จ่าย ${-g} เหรียญ` : `ขาย${ST.GOODS[k]} ${m} ชิ้น ได้ ${g} เหรียญ`, 1); draw(); $('purse').classList.remove('hit'); void $('purse').offsetWidth; $('purse').classList.add('hit');
      }
      const choose = k => { const same = k === pick; pick = k; msg = ''; draw(!same) };

      /* dragging a card: from the stall into the cart = buy one, from the cart to the stall = sell one */
      let drag = null, dragged = false;
      box.onpointerdown = e => { dragged = false; const b = e.target.closest('[data-k]'); if (e.button || !b || b.dataset.k === 'guard') return; drag = { k: b.dataset.k, sell: !!b.dataset.in, x: e.clientX, y: e.clientY } };
      const over = (e, s) => { const r = rect(s); return r && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom };
      const inPlace = e => drag.sell ? e.clientX < innerWidth / 2 : over(e, 'tray');
      const lift = () => { drag?.el?.remove(); drag = null; $('tray').classList.remove('drop'); $('stall').classList.remove('drop'); box.classList.remove('t-drag') };
      box.onpointermove = e => { if (!drag) return; if (!e.buttons) return lift(); if (!drag.el) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return; drag.el = document.createElement('div'); drag.el.className = 't-fly'; drag.el.innerHTML = card(drag.k, 120 * z, {}); box.append(drag.el); box.classList.add('t-drag') }
        drag.el.style.transform = `translate(${e.clientX - 60 * z}px,${e.clientY - 88 * z}px) rotate(-4deg)`; $(drag.sell ? 'stall' : 'tray').classList.toggle('drop', inPlace(e)) };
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
      shut = close; document.body.append(box); fit(); addEventListener('resize', fit); addEventListener('keydown', key, true); draw(1);
      for (const k of [...CARTS]) new Image().src = DIR + k + '.webp';
    });
  }
  root.TradeUI = { open, close: () => shut?.() };
})(window);
