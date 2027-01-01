/* v98.1816 · หน้าตลาดสินค้า = แผงของพ่อค้าประจำเมือง (Arze 1 ม.ค. 2027: ไม่ต้องเป็นหนังสือ · มีคนขายมาคุยและต่อราคา · มีหมวดและสมุดพ่อค้า · ไม่สด ไม่ดูเป็นโค้ด)
   TradeUI.open(town, S, onChange) → Promise ที่จบเมื่อปิด · เรียกผ่าน Settlements.tradePanel · ราคาและการย้ายของ = js/settlements.js · การต่อราคา ราคาที่จดไว้ และบันทึก = js/trade-book.js · ทางบนแผนที่ = js/trade-roads.js
   ฉากร้าน (assets/ui/trade/st-*.webp) เป็นฉาก 3D จัดแสงตะเกียงแล้วลงพู่กัน: tools/trade-cards/stall.cjs + woodmap.py + paint.py stall
   กรอบ เพชรมุม และหลังการ์ดเป็นชุดเดียวกับการ์ดต่อสู้ (assets/cards/frame) วางเป็นแถวตรง ไม่เอียง ไม่มีธาตุ
   กดการ์ดบนแผง = ซื้อ · กดของเรา = ขาย · ลากจากแผงลงแผ่นหนังของเรา = ซื้อ 1 · ลากกลับขึ้นแผง = ขาย 1 */
(function (root) {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DIR = 'assets/ui/trade/', CARTS = ['cart0', 'wagon1', 'wagon2'];
  /* what a good is: the leather of the frame + the gold sign in its ring · how fine it is: the corners + the signs at its foot (1 gold star · 2 copper gems · 3 blue gems), by the base price in Settlements.TRADE; it only tells, no rule reads it.
     The pictures carry the colour and the metal: keep LEVEL the same as in tools/trade-cards/paint.py */
  const KIND = { food: 'อาหาร', cloth: 'ผ้าและหนัง', ore: 'แร่และโลหะ', wild: 'ของป่า' }, CATS = { all: 'ทั้งหมด', ...KIND, own: 'ของเรา' };
  const KIND_OF = { fish: 'food', salt: 'food', wine: 'food', cloth: 'cloth', fur: 'cloth', dye: 'cloth', iron: 'ore', ore: 'ore', crystal: 'ore', wood: 'wild', herbs: 'wild' };
  const LEVEL = { fish: 1, salt: 2, wine: 2, cloth: 2, fur: 2, dye: 3, iron: 1, ore: 1, crystal: 3, wood: 1, herbs: 1, cart0: 1, wagon1: 2, wagon2: 3 }, LEVEL_TH = ['', 'ธรรมดา', 'ดี', 'หายาก'];
  const ORDER = ['fish', 'salt', 'wine', 'cloth', 'fur', 'dye', 'iron', 'ore', 'crystal', 'wood', 'herbs'];
  /* who stands behind the stall: [person, way of speaking, first words]. People of the game who already live in that town (js/settlements.js LOCALS), no new ones. Chorasa has no trader of its own yet: Odette stands in */
  const WHO = {
    fernvale: ['vera', 'sly', 'เลือกดูได้ตามสบาย จับแล้วไม่ซื้อก็ไม่ว่า แค่จำหน้าไว้'], lakenhold: ['lakenhold.odette', 'calm', 'มาดูผลึกให้พิพิธภัณฑ์ เลยช่วยดูแผงไปด้วย เชิญเลือกได้เลย'],
    willowshore: ['willowshore.greta', 'warm', 'ปลาขึ้นจากเรือเมื่อเช้านี้เอง แวะมาดูก่อน'], deepcairn: ['deepcairn.telma', 'calm', 'ค่อย ๆ ดูนะ ผลึกบางก้อนเพิ่งเจียเสร็จ'],
    thornwatch: ['thornwatch.renald', 'gruff', 'ซื้อของให้ครบก่อนออกนอกรั้ว ข้างนอกไม่มีร้าน'], brookmere: ['brookmere.odric', 'calm', 'ไม่ต้องรีบ ผึ้งยังไม่รีบเลย'],
    northgate: ['northgate.toby', 'warm', 'วันนี้ช่วยเฝ้าแผงให้กองทหาร อยากได้อะไรบอกได้เลย!'], haven: ['haven.valen', 'sly', 'ฟาลเฟรนขายให้ทุกคนที่จ่ายตรงเวลา วันนี้ก็เช่นกัน'],
    nirasa: ['nirasa.halda', 'warm', 'มาถึงปากน้ำทั้งที อย่ากลับมือเปล่าล่ะ'], nolasa: ['nolasa.damien', 'gruff', 'คาราวานเพิ่งเข้า ของยังมีฝุ่นทุ่งติดอยู่'],
    nulasa: ['nulasa.signe', 'warm', 'เข้ามาใกล้ ๆ ลมแรง ดูขนสัตว์ก่อนก็ได้ อุ่นมือดี'], palasa: ['palasa.meril', 'warm', 'ยุ้งไม่เต็ม แต่แผงไม่เคยว่าง เลือกเอาเลย'],
    vinehollow: ['vinehollow.sabine', 'sly', 'ชิมไวน์ก่อนต่อราคา แล้วเราจะคุยกันง่ายขึ้น'], talmir: ['talmir.wharf', 'gruff', 'เรือรอน้ำ ของรอคนซื้อ ว่ามา'],
    logham: ['logham.foreman', 'gruff', 'ไม้ตัดหน้าหนาวทั้งนั้น ดูลายเอาเอง'], raftham: ['raftham.elder', 'calm', 'แพเที่ยวหน้ายังอีกนาน เลือกไปพลาง ๆ ก่อน'] };
  /* the same moments, four ways of speaking; %g good · %n coins */
  const SAY = {
    sly: { dear: '%gหายากแถวนี้ ราคาเลยสูงหน่อย', cheap: '%gของแถวนี้เอง ให้ถูกได้', mid: '%g ตาแหลมนี่', sell: '%gหรือ? เอามาให้ดูใกล้ ๆ', hagB: 'อยากต่อหรือ? วางเหรียญมาสิ ที่นี่ดูเงิน ไม่ฟังคำหวาน', hagS: 'อยากได้เพิ่ม? ว่ามาเป็นเหรียญ', no: 'ยังไม่ได้หรอก %n เหรียญ แล้วจบกันตรงนี้', near: 'เฮ้อ … ใกล้แล้ว %n เหรียญ แทบไม่เหลืออะไรเลยนะ', angry: 'ราคานี้? เก็บการ์ดเข้าแผงดีกว่า', shut: 'พอแล้ว วันนี้ราคาเต็ม พรุ่งนี้ค่อยมาคุยใหม่', yes: 'ตกลง! ต่อเก่งขึ้นนะ ได้ไป %n เหรียญ', bought: 'ขอบใจ ของดีต้องอยู่กับคนดูเป็น', sold: 'รับไว้ ของแบบนี้ขายต่อได้' },
    warm: { dear: '%gช่วงนี้มาน้อย เลยแพงกว่าที่อื่นนะ', cheap: '%gมีเยอะเลย เอาไปแบ่งกันได้', mid: '%g อันนี้ขายดีทุกวัน', sell: '%gของเจ้าหรือ? น่าดูเชียว', hagB: 'จะต่อหรือ? ได้สิ วางมาให้ดูก่อนว่าไหวไหม', hagS: 'อยากได้เท่าไรล่ะ ว่ามาเลย', no: 'อุ๊ย น้อยไปหน่อย %n เหรียญได้ไหม', near: 'เกือบแล้ว ๆ ขอ %n เหรียญ แล้วห่อให้เลย', angry: 'โธ่ ราคานี้เลี้ยงใครไม่ได้หรอก', shut: 'วันนี้ต่อไม่ไหวแล้ว พรุ่งนี้มาใหม่นะ', yes: 'เอ้า ตกลง! ประหยัดไป %n เหรียญ', bought: 'ขอบใจจ้ะ เดินทางดี ๆ ล่ะ', sold: 'ขอบใจที่เอามาให้ ของงามทีเดียว' },
    gruff: { dear: '%gของขาด ราคาขึ้น ก็เท่านั้น', cheap: '%gมีล้น เอาไปเถอะ', mid: '%g ราคาตามป้าย', sell: '%gหรือ วางลง ขอดูก่อน', hagB: 'จะต่อก็วางเงินมา อย่าเสียเวลา', hagS: 'อยากได้เท่าไร พูดมาตรง ๆ', no: 'น้อยไป %n เหรียญ', near: 'ขาดอีกนิด %n เหรียญ เอาไหม', angry: 'ล้อเล่นหรือ', shut: 'หมดเรื่องคุย วันนี้ราคาเต็ม', yes: 'เออ ได้ ลดไป %n เหรียญ', bought: 'นับของให้ครบก่อนไป', sold: 'ของใช้ได้ รับไว้' },
    calm: { dear: '%gหายากสำหรับเมืองนี้ ราคาเลยสูง', cheap: '%gหาได้แถวนี้เอง จึงไม่แพง', mid: '%g เลือกได้ดี', sell: '%gหรือ ขอดูเนื้อของก่อนนะ', hagB: 'อยากคุยเรื่องราคาหรือ วางมาเท่าที่คิดว่าเหมาะเถอะ', hagS: 'คิดว่าควรได้เท่าไร ลองว่ามา', no: 'ยังไม่ถึงราคา สัก %n เหรียญเถอะ', near: 'อีกนิดเดียว %n เหรียญก็ลงตัวแล้ว', angry: 'ราคานั้นไม่ยุติธรรมกับคนทำของเลย', shut: 'วันนี้พอเท่านี้ก่อน พรุ่งนี้ค่อยคุยกันใหม่', yes: 'ตกลงตามนั้น ต่างไป %n เหรียญ', bought: 'รักษาของดี ๆ นะ', sold: 'จะหาที่ดี ๆ ให้มัน' } };
  /* names on the trade map that would lie on a neighbour: side of the pin and a small step */
  const PIN = { willowshore: 'l', brookmere: 'l', deepcairn: 'l', thornwatch: 'l', lakenhold: 'd' }, STEP = { lakenhold: [-16, 16], fernvale: [14, -12], palasa: [8, 0], vinehollow: [6, 10], nirasa: [0, 14] };
  const CSS = `#tradeUI{position:fixed;inset:0;z-index:2100;overflow:hidden;background:#120c09;font:400 17px/1.4 AgThai,VillageThai,"Noto Sans Thai",system-ui,sans-serif;color:#eddcba;user-select:none}
#tradeUI *{box-sizing:border-box;margin:0}#tradeUI b{font-weight:700}
#tradeUI button{all:unset;box-sizing:border-box;cursor:pointer}#tradeUI button:focus-visible{outline:3px solid #e8c069;outline-offset:3px;border-radius:8px}
#tradeUI .t-st{position:absolute;left:50%;top:50%;width:1600px;height:900px;transform-origin:0 0;overflow:hidden}
#tradeUI .a,#tradeUI .t-st>*{position:absolute}
#tradeUI .t-bg,#tradeUI .t-front{left:0;top:0;width:1600px;height:900px;background:url(assets/ui/trade/st-back.webp) 0 0/100% 100%;pointer-events:none}#tradeUI .t-front{background-image:url(assets/ui/trade/st-front.webp)}
#tradeUI .t-npc{left:40px;top:104px;width:412px;height:560px;background:0 0/100% auto no-repeat;filter:saturate(.8) brightness(.93) sepia(.1) drop-shadow(0 0 16px #0009)}
#tradeUI .t-npc.m{scale:-1 1}#tradeUI .t-npc.hop{animation:tu-hop .34s}
#tradeUI .t-glow{left:520px;top:-160px;width:1100px;height:760px;background:radial-gradient(closest-side,#ffb45c30,#0000);pointer-events:none;animation:tu-lamp 3.7s ease-in-out infinite}
#tradeUI .t-say{left:446px;top:138px;width:556px;height:142px;padding:20px 36px 0;background:url(assets/ui/trade/st-note.webp) center/100% 100%;filter:drop-shadow(0 7px 8px #000a);color:#33231a;font-size:20px;line-height:1.36}
#tradeUI .t-say b{display:block;font-size:17px;line-height:1.4;color:#6e3626}
#tradeUI .t-cats button{position:absolute;top:316px;width:180px;height:62px;display:flex;align-items:center;justify-content:center;gap:7px;color:#dcc79f;font-weight:700;font-size:17.5px;background:url(assets/ui/trade/st-sign.webp) center/100% 100%;text-shadow:0 1px 2px #000,0 0 4px #1a0e08;filter:drop-shadow(0 6px 5px #000a);transition:transform .15s,filter .15s}
#tradeUI .t-cats button:hover{transform:translateY(-3px);filter:brightness(1.15) drop-shadow(0 7px 6px #000a)}#tradeUI .t-cats .on{background-image:url(assets/ui/trade/st-sign-on.webp);color:#1d0e05;text-shadow:0 0 3px #f0dcaeb0,0 1px 0 #f0dcae90;filter:brightness(1.22) drop-shadow(0 4px 4px #000a);transform:translateY(4px)}
#tradeUI .t-cats i{flex:none;width:30px;height:30px;background:center/contain no-repeat}#tradeUI .t-cats .on i{filter:brightness(.34) sepia(.4)}
#tradeUI .t-card{position:relative;display:block;width:var(--w);height:calc(var(--w)*1.463);font-size:calc(var(--w)/10);color:#f6e6c2;text-align:center;transition:filter .2s;filter:saturate(.84) drop-shadow(.1em .36em .3em #0c0603c0)}
#tradeUI .t-card .pa{position:absolute;inset:0;background:var(--im) center/100% 100% no-repeat}
#tradeUI .t-card .pa::after{content:"";position:absolute;inset:0;opacity:0;background:linear-gradient(115deg,#0000 38%,#fff0cc66 50%,#0000 62%) 0 0/300% 100% no-repeat;-webkit-mask:var(--im) center/100% 100%;mask:var(--im) center/100% 100%}
#tradeUI button:hover>.t-card .pa::after,#tradeUI .flip .t-card .pa::after{animation:tu-shine .7s .05s ease-out}
#tradeUI .t-card .nm{position:absolute;left:6%;right:6%;top:63.4%;font-weight:700;font-size:1.36em;line-height:1.5;white-space:nowrap;text-shadow:0 1px 2px #000,0 0 .3em #0009}
#tradeUI .t-card .orb{position:absolute;top:-4%;width:3.3em;height:3.3em;display:grid;place-items:center;background:center/100% 100%;color:#fff;font-weight:700;line-height:1;text-shadow:0 .06em .12em #000,0 0 .3em #0009}
#tradeUI .t-card .orb i{font-style:normal;font-size:1.5em}#tradeUI .t-card .orb .l{font-size:1.15em}#tradeUI .t-card .own i{font-size:1.3em}#tradeUI .t-card .own .l{font-size:1.05em}
#tradeUI .t-card .pr{right:-6%;background-image:url(assets/cards/frame/cost-light.webp)}#tradeUI .t-card .own{left:-6%;background-image:url(assets/cards/frame/cost-plain.webp)}
#tradeUI .t-card .tg{position:absolute;left:50%;top:-2.2%;width:4.3em;height:1.57em;margin-left:-2.15em;display:grid;place-items:center;background:center/100% 100%;color:#fff3d2;text-shadow:0 1px 1px #000;white-space:nowrap}
#tradeUI .t-card .tg b{font-size:1.14em;line-height:1}#tradeUI .lo{background-image:url(assets/ui/trade/tag-lo.webp)!important}#tradeUI .hi{background-image:url(assets/ui/trade/tag-hi.webp)!important}
#tradeUI .t-big .nm{left:24%;right:25.5%;top:2.6%;height:6.6%;display:grid;place-items:center;font-size:.76em;line-height:1.4}#tradeUI .t-big .tg{font-size:.78em;top:10.6%}
#tradeUI .it{position:absolute;transition:transform .2s cubic-bezier(.2,1.2,.4,1);border-radius:8px}#tradeUI .it:hover{transform:translateY(-8px);z-index:5}#tradeUI .it:hover .t-card{filter:saturate(.95) drop-shadow(.1em .9em .6em #0c0603b0)}
#tradeUI .it.on .t-card{filter:saturate(.95) drop-shadow(0 0 2px #ffe9b0) drop-shadow(0 0 7px #d99a3c) drop-shadow(0 .3em .3em #0c0603a0)}
#tradeUI.in .t-items .it{animation:tu-deal .5s cubic-bezier(.2,.9,.3,1) backwards;animation-delay:calc(var(--i)*34ms)}
#tradeUI .it p{position:absolute;left:-14px;right:-14px;top:calc(100% + 7px);text-align:center;color:#f3e2bf;font-size:16px;line-height:1.35;text-shadow:0 1px 3px #000,0 0 6px #1a0c06,0 0 6px #1a0c06;white-space:nowrap}#tradeUI .it p b{color:#f0cb82}
#tradeUI .t-empty{left:60px;top:540px;color:#f0deb8;font-size:20px;text-shadow:0 1px 3px #000}
#tradeUI .t-class{left:34px;top:751px;width:780px;color:#e9d3a6;font-size:16px;line-height:1.3;white-space:nowrap;text-shadow:0 1px 2px #000,0 0 5px #1a0c06,0 0 5px #1a0c06}
#tradeUI .t-cloth{left:876px;top:432px;width:626px;height:272px}
#tradeUI .t-big{left:0;top:10px;perspective:1100px}#tradeUI .t-turn{position:relative;transform-style:preserve-3d}#tradeUI .t-turn>*{backface-visibility:hidden}
#tradeUI .t-back{position:absolute;inset:0;transform:rotateY(180deg);background:url(assets/cards/paper/back.webp) center/100% 100%}#tradeUI .flip .t-turn{animation:tu-flip .6s cubic-bezier(.25,.75,.3,1)}
#tradeUI .ti{left:186px;top:0;font-size:25px;line-height:1.3;font-weight:700;color:#f3ddab;white-space:nowrap}#tradeUI .lab{font-size:16px;line-height:1.3;color:#d9c199;white-space:nowrap}#tradeUI .num{font-size:34px;font-weight:700;line-height:1;color:#f6dfa8}
#tradeUI .tx{left:186px;width:430px;font-size:16.5px;line-height:1.4;color:#e6d2ab}
#tradeUI .pile{bottom:auto}#tradeUI .pile img{position:absolute;bottom:0;width:40px;display:block;filter:drop-shadow(2px 3px 2px #0009)}#tradeUI .gl{position:absolute;width:34px;height:34px;margin:0 0 -17px -10px;background:url(assets/ui/trade/st-glint.webp) center/contain;pointer-events:none;opacity:0;animation:tu-glint 3.9s ease-in-out infinite}#tradeUI .bag{position:absolute;bottom:-2px;background:center/100% 100%;filter:drop-shadow(2px 3px 2px #0009)}#tradeUI .bag100{background-image:url(assets/ui/trade/st-bag100.webp)}#tradeUI .bag500{background-image:url(assets/ui/trade/st-bag500.webp)}#tradeUI .bag1000{background-image:url(assets/ui/trade/st-bag1000.webp)}#tradeUI .bag5000{background-image:url(assets/ui/trade/st-bag5000.webp)}#tradeUI .chest{background-image:url(assets/ui/trade/st-chest.webp)}#tradeUI .bag b{position:absolute;left:-10%;right:-10%;top:47%;text-align:center;line-height:1;white-space:nowrap;color:#ffe9ae;text-shadow:0 1px 2px #2a1204,0 0 4px #2a1204,0 0 4px #2a1204}#tradeUI .chest b{top:70%}#tradeUI .bag.chest em{left:98%}#tradeUI .bag small{font-size:.75em}#tradeUI .bag em{position:absolute;left:84%;top:0;font-style:normal;font-weight:700;font-size:1.1em;color:#f6dfa8;text-shadow:0 1px 2px #000,0 0 4px #1a0c06}#tradeUI .pile .nw{animation:tu-land .3s backwards}
#tradeUI .t-b{text-align:center;font-weight:700;font-size:18px;line-height:1.1;display:grid;place-items:center;color:#ecd7ab;background:url(assets/ui/trade/st-btn.webp) center/100% 100%;text-shadow:0 1px 2px #000;filter:drop-shadow(0 4px 4px #0009);transition:transform .1s,filter .15s}
#tradeUI .t-b.h{background-image:url(assets/ui/trade/st-btn-hot.webp);color:#2c1a0d;text-shadow:0 1px 0 #f0dcae70}
#tradeUI .t-b.s{background-image:url(assets/ui/trade/st-key.webp);font-size:17px}
#tradeUI .t-b:hover:not(:disabled){filter:brightness(1.14) drop-shadow(0 5px 5px #0009)}#tradeUI .t-b:active:not(:disabled){transform:translateY(3px)}#tradeUI .t-b:disabled{opacity:.5;filter:grayscale(.5);cursor:default}
#tradeUI .t-pat{display:flex;gap:2px}#tradeUI .t-pat img{width:30px;height:50px;object-fit:contain;object-position:50% 100%}
#tradeUI .t-ours.drop,#tradeUI .t-wood.drop{background:radial-gradient(closest-side,#ffcf7a3c,#0000)}#tradeUI .t-ours{left:0;top:756px;width:1600px;height:144px}#tradeUI .t-wood{left:0;top:390px;width:850px;height:370px;pointer-events:none}
#tradeUI .t-room{left:134px;top:788px;font-size:16px;font-weight:700;line-height:1.5;color:#e9d3a6;text-shadow:0 1px 3px #000;white-space:nowrap}#tradeUI .t-room span{display:block;font-weight:400}
#tradeUI .t-coin{position:relative;display:inline-block;flex:none;width:38px;height:38px;background:url(assets/ui/trade/st-coin.webp) center/contain no-repeat;filter:drop-shadow(0 2px 2px #000a)}
#tradeUI .t-purse{right:36px;top:776px;width:196px;height:54px;display:flex;align-items:center;justify-content:center;gap:10px;font-weight:700;font-size:23px;color:#f3ddab;text-shadow:0 1px 2px #000;background:url(assets/ui/trade/st-btn.webp) center/100% 100%}#tradeUI .t-purse.hit{animation:tu-pop .35s}
#tradeUI .t-note{right:36px;top:836px;width:196px;height:56px}
#tradeUI .t-x{right:22px;top:136px;width:46px;height:46px;background:url(assets/ui/hud/x.webp) center/contain no-repeat;filter:saturate(.7) drop-shadow(0 3px 4px #000a)}#tradeUI .t-x:hover{background-image:url(assets/ui/hud/x-hover.webp)}
#tradeUI .t-fly{position:fixed;z-index:40;pointer-events:none;left:0;top:0}#tradeUI .t-drag{cursor:grabbing}
#tradeUI .t-book{inset:0;background:#0c0705c4;color:#3b2413;display:none}#tradeUI .t-book.on{display:block}#tradeUI .t-pg{position:absolute;left:64px;top:24px;width:1472px;height:830px;background:url(assets/ui/cardbook3-open.webp) 0 0/100% 100%;filter:saturate(.8) brightness(.95) drop-shadow(0 24px 30px #000c);animation:tu-up .35s cubic-bezier(.2,.9,.3,1)}
#tradeUI .t-pg h2{font-size:25px;line-height:1.3;white-space:nowrap}#tradeUI .t-pg p{color:#5f4127;font-size:16px;white-space:nowrap}
#tradeUI .t-map{left:118px;top:112px;width:592px;height:520px;background:url(assets/ui/trade/st-map.webp) 0 0/100% 100%}#tradeUI .t-map svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
#tradeUI .pin{position:absolute;width:36px;height:36px;margin:-18px;display:grid;place-items:center;background:url(assets/cards/frame/cost-light.webp) center/contain;color:#fff;font-weight:700;font-size:16px;text-shadow:0 1px 2px #000,0 0 3px #000;filter:drop-shadow(0 2px 2px #0007)}#tradeUI .pin.no{filter:grayscale(.85) brightness(.85)}#tradeUI .pin.on{box-shadow:0 0 0 4px #9a3a24;border-radius:50%}#tradeUI .pin.me{background-image:url(assets/cards/frame/cost-plain.webp);cursor:default}
#tradeUI .pin span{position:absolute;left:39px;top:6px;white-space:nowrap;font-size:15.5px;line-height:1.5;color:#33200f;text-shadow:0 0 3px #efe0bb,0 0 3px #efe0bb,0 0 5px #efe0bb,0 0 5px #efe0bb}#tradeUI .pin.l span{left:auto;right:39px}#tradeUI .pin.d span{left:50%;top:34px;transform:translateX(-50%)}
#tradeUI .trip{left:776px;width:586px;height:124px;border-radius:10px}#tradeUI .trip:hover,#tradeUI .trip.on{background:linear-gradient(90deg,#a8713a10,#a8713a3d 12%,#a8713a3d 88%,#a8713a10)}#tradeUI .trip h3{font-size:20px;line-height:1.3;white-space:nowrap}#tradeUI .trip .pf{right:18px;top:14px;text-align:right;font-size:15.5px;color:#5b3a20}#tradeUI .trip .pf b{display:block;font-size:31px;line-height:1.1;color:#40612c}
#tradeUI .row{display:flex;justify-content:space-between;gap:12px;padding:3px 16px 3px 0;border-bottom:1px dashed #8a623a80;font-size:16px;white-space:nowrap}
@keyframes tu-glint{0%,62%,100%{opacity:0;transform:scale(.3) rotate(-20deg)}74%{opacity:1;transform:scale(1.15) rotate(8deg)}86%{opacity:0;transform:scale(.4) rotate(25deg)}}@keyframes tu-hop{40%{transform:translateY(-8px)}}@keyframes tu-lamp{0%,100%{opacity:.8}35%{opacity:1}60%{opacity:.7}}@keyframes tu-up{0%{transform:translateY(300px) scale(.8);opacity:0}}
@keyframes tu-flip{0%{transform:rotateY(-180deg) scale(.92)}55%{transform:rotateY(-40deg) scale(1.05)}82%{transform:rotateY(7deg)}100%{transform:none}}
@keyframes tu-deal{0%{opacity:0;transform:translate(0,-46px) scale(1.1)}}@keyframes tu-land{0%{opacity:0;transform:translateY(-34px)}}
@keyframes tu-shine{0%{opacity:1;background-position:100% 0}100%{opacity:1;background-position:0 0}}@keyframes tu-pop{40%{transform:scale(1.1)}}
@media(prefers-reduced-motion:reduce){#tradeUI *{animation:none!important;transition:none!important}}`;
  const calm = () => root.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
  const towns = n => n.replace(/^(หมู่บ้าน|นครหลวง|นคร|ท่าเรือ|ด่าน|ป้อม)/, '');
  let shut = null;
  /* money on the table (Arze 1 Jan 2027): loose coins under 100, then a bag of 100 · 500 · 1,000 · 5,000 and from 10,000 a chest. More than four pieces: one of each kind with its number. Above `was` = new, it drops in */
  const PURSE = [[10000, 'chest', 82, 80], [5000, 'bag5000', 82, 80], [1000, 'bag1000', 72, 78], [500, 'bag500', 68, 73], [100, 'bag100', 64, 69]];
  const pile = (v, w, was = 1e9) => {
    const P = [], t = []; let r = v, sum = 0; for (const [u, k, pw, ph] of PURSE) { const c = Math.floor(r / u); if (c) P.push({ u, k, pw, ph, c }); r %= u } for (let q = r; q > 0; q -= 10) t.push(Math.min(10, q));
    const each = P.reduce((a, p) => a + p.c, 0) <= 4, L = each ? P.flatMap(p => Array.from({ length: p.c }, () => ({ ...p, c: 1 }))) : P, full = L.reduce((a, p) => a + p.pw + (p.c > 1 ? 16 : 0), 0), fitTo = tail => Math.min(1, (w - tail) / Math.max(1, full)); let z = fitTo(t.length ? 48 + (t.length - 1) * 6 : 0); if (v >= 1000 && z < .8 && t.length) { t.length = 0; z = fitTo(0) }   /* no room: the change under 100 is left to the number beside it */
    let x = 0, g = ''; const glow = (x, y, q) => `<i class="gl" style="left:${x.toFixed(1)}px;bottom:${y}px;animation-delay:${-q * 1.3 - .4}s"></i>`;
    const bags = L.map((p, i) => { const x0 = x, nw = (sum += p.u * p.c) > was; x += (p.pw + (p.c > 1 ? 16 : 0)) * z; if (i < 3) g += glow(x0 + p.pw * z * .55, p.k === 'chest' ? 34 * z : 8, i);
      return `<span class="bag ${p.k} ${nw ? 'nw' : ''}" style="left:${x0.toFixed(1)}px;width:${(p.pw * z).toFixed(1)}px;height:${(p.ph * z).toFixed(1)}px;font-size:${(17 * Math.max(z, .72)).toFixed(1)}px"><b>${p.u.toLocaleString('en-US')}<small>G</small></b>${p.c > 1 ? `<em>×${p.c}</em>` : ''}</span>` }).join('');
    const st = Math.max(0, Math.min(37, (w - x - 44) / Math.max(1, t.length - 1))), k = Math.min(3, Math.ceil(t.length / 2)); if (L.length) x += 4;
    return bags + t.map((c, i) => `<img alt="" class="${sum + i * 10 + c > was ? 'nw' : ''}" src="${DIR}st-c${c}.webp" style="left:${(x + i * st).toFixed(1)}px">`).join('') + g + [0, 1, 2].slice(0, k).map(q => { const i = Math.floor((q + .5) * t.length / k); return glow(x + i * st + [4, 20, 10][q], 16 + t[i] * 4.5, q) }).join('');
  };
  /* the picture beside our own money grows with it */
  const wealth = v => DIR + 'st-' + (PURSE.find(p => v >= p[0])?.[1] || 'coin') + '.webp';
  const b = (cls, a, x, y, w, h, t, off) => `<button class="a t-b ${cls}" ${a} style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" ${off ? 'disabled' : ''}>${t}</button>`;
  const style = () => { if (!document.getElementById('tradeCss')) { const e = document.createElement('style'); e.id = 'tradeCss'; e.textContent = CSS; document.head.append(e) } };

  /* the person behind the stall: name, role, picture for a mood */
  function person(id) {
    const [pid, tone, hello] = WHO[id] || WHO.fernvale, ST = root.Settlements;
    if (pid === 'vera') return { name: 'เวร่า', role: 'แม่ค้าร้านค้า', tone, hello, src: m => `assets/portraits/story/vera-${m}.webp` };
    const name = Object.keys(ST.LOCAL_ID[id] || {}).find(n => ST.LOCAL_ID[id][n] === pid) || '', row = (ST.LOCALS[id] || []).find(r => r[0] === name);
    return { name, role: row?.[1] || '', tone, hello, src: m => root.LocalFaces?.face(pid, m)?.src || `assets/portraits/local/${pid.split('.')[1]}-neutral.webp` };
  }

  function open(id, S, onChange) {
    shut?.();
    return new Promise(res => {
      const ST = root.Settlements, TB = root.TradeBook, T = ST?.SETTLEMENTS[id]; if (!T || !TB) return res();
      style();
      const back = document.activeElement, box = document.createElement('div'), $ = s => box.querySelector('.t-' + s), P = person(id), L = SAY[P.tone], who = P.name.replace(/\p{M}/gu, '').length <= 7 ? esc(P.name) : 'ทางนั้น';
      const have = k => S.cargo?.[k] || 0, gold = () => S.gold || 0, room = () => ST.cargoMax(S) - ST.load(S), next = () => ST.WAGON[S.wagon || 0], mine = () => ORDER.filter(have);
      const fee = () => ST.escortCost?.() ?? Math.round(ST.ESCORT.cost * (1 - (root.Progression?.craft?.('guard') || 0)));
      const day = () => root.WorldState?.game?.()?.day || 1, ridden = () => ST.escorted(S), hired = () => (S.escortUntil || 0) >= day() + ST.ESCORT.days - 1;
      let cat = 'all', side = 'buy', pick = ORDER.find(k => T.cheap.includes(k)) || ORDER[0], n = 1, hag = null, book = false, bp = null, dest = null, z = 1, fresh = '', mood = 'neutral', word = '';
      const good = k => KIND_OF[k], price = (k, s = side) => s === 'buy' ? ST.buyPrice(id, k) : ST.sellPrice(id, k);
      const most = () => side === 'buy' ? Math.max(0, Math.min(room(), Math.floor(gold() / price(pick)))) : have(pick), full = () => TB.full(S, id, pick, side, n);
      const talk = (key, g, c) => (L[key] || key).replace('%g', g || '').replace('%n', c ?? '');

      const long = (t, m) => { const c = t.replace(/\p{M}/gu, '').length; return c > m ? ` style="font-size:${(m / c).toFixed(2)}em"` : '' };   /* a long name gets smaller letters, so that it stays inside the frame */
      const num = (c, v) => v ? `<span class="orb ${c}"><i class="${String(v).length > 2 ? 'l' : ''}">${v}</i></span>` : '';
      /* one card: o.price on the gold orb · o.own on the brown orb · o.full = the big face · o.name · o.tag · o.art */
      const nameOf = k => k === 'guard' ? 'คนคุ้มกัน' : k === 'wagon' ? next()?.[1] || ST.WAGON[ST.WAGON.length - 1][1] : ST.GOODS[k];
      const art = k => k === 'wagon' ? CARTS[Math.min((S.wagon || 0) + 1, 2)] : k;
      const card = (k, w, o = {}) => { const name = o.name ?? nameOf(k);
        return `<span class="t-card" style="--w:${w}px;--im:url(${new URL(DIR + (o.art || art(k)) + (o.full ? '' : '-s') + '.webp', document.baseURI).href})"><span class="pa"></span>${o.tag && T.cheap.includes(k) ? '<span class="tg lo"><b>ถูก</b></span>' : o.tag && T.dear.includes(k) ? '<span class="tg hi"><b>แพง</b></span>' : ''}${num('own', o.own && '×' + o.own)}${num('pr', o.price)}<span class="nm"><span${long(name, o.full ? 10 : 9)}>${name}</span></span></span>` };
      const best = k => Object.keys(root.TradeRoads?.town || {}).filter(t => t !== id && TB.open(S, t)).map(t => ({ t, ...TB.known(S, t, k) })).map(x => ({ ...x, g: x.v - price(k, 'buy') })).sort((a, b) => b.g - a.g)[0];

      box.id = 'tradeUI'; box.dataset.keyOwner = 1; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'ตลาดสินค้า ' + T.name);
      box.innerHTML = `<div class="t-st"><div class="t-bg"></div><div class="t-glow"></div><div class="t-npc"></div><div class="t-front"></div><div class="t-wood"></div><div class="t-ours"></div><div class="t-say" aria-live="polite"></div><div class="t-cats"></div><div class="t-items"></div><p class="t-class"></p><div class="t-cloth"></div><div class="t-load"></div><div class="t-room"></div><div class="t-purse"></div><button class="t-b t-note" data-a="book">สมุดพ่อค้า</button><button class="t-x" data-a="close" title="ปิด (Esc)" aria-label="ปิด"></button><div class="t-book"></div></div>`;

      function speak(m, t) { mood = m; word = t; const e = $('npc'), src = P.src(m), f = root.PortraitFacing?.face?.(src) ?? 'L'; e.style.backgroundImage = `url(${src})`; e.className = 't-npc' + (f === 'L' ? ' m' : ''); void e.offsetWidth; e.classList.add('hop'); $('say').innerHTML = `<b>${esc(P.name)} · ${esc(P.role)}</b>${esc(t)}` }
      const greet = k => side === 'sell' ? speak('neutral', talk('sell', ST.GOODS[k])) : speak('neutral', talk(T.dear.includes(k) ? 'dear' : T.cheap.includes(k) ? 'cheap' : 'mid', ST.GOODS[k]));

      function items() {
        const big = cat !== 'all' && (cat !== 'own' || mine().length <= 4), keys = cat === 'all' ? [...ORDER, 'guard'] : cat === 'own' ? mine() : ORDER.filter(k => good(k) === cat), s = cat === 'own' ? 'sell' : 'buy';
        if (!keys.length) return '<p class="a t-empty">ในเกวียนยังไม่มีของ</p>';
        return keys.map((k, i) => { const g = k === 'guard', v = g ? fee() : price(k, s), on = k === pick && (g || s === side), b = big && best(k);
          return `<button class="it ${on ? 'on' : ''}" data-k="${k}" data-s="${s}" aria-pressed="${on}" aria-label="${nameOf(k)} ราคา ${v}" style="left:${34 + (big ? i * 195 : i % 6 * 131)}px;top:${big ? 420 : 414 + Math.floor(i / 6) * 171}px;--i:${i}">${card(k, big ? 168 : 108, { tag: !g, price: v, own: g ? 0 : have(k) })}${big ? `<p>${s === 'buy' ? `ขายคืนที่นี่ได้ ${price(k, 'sell')}` : `ทุนชิ้นละ ${Math.round(TB.unitCost(S, k))}`}<br>${b && (s === 'buy' ? b.g > 0 : b.v > v) ? `${b.sure ? 'ไป' : 'เล่ากันว่า '}${esc(towns(ST.SETTLEMENTS[b.t].name))} <b>ได้ ${b.v}</b>` : 'ที่อื่นไม่คุ้มกว่านี้'}</p>` : ''}</button>` }).join('');
      }
      function cloth(flip, was) {
        const k = pick, face = (o) => `<div class="a t-big ${flip ? 'flip' : ''}"><div class="t-turn">${card(k, 168, { full: 1, ...o })}<i class="t-back"></i></div></div>`;
        if (k === 'guard') return face({ price: fee() }) + `<div class="a ti">คนคุ้มกัน</div><div class="a tx" style="top:44px">ร่วมทางไปกับเกวียน ${ST.ESCORT.days} วัน ถ้าแพ้หรือหนีระหว่างทาง จะเสียสินค้าน้อยลง<br><b>${ridden() ? (S.escortUntil || 0) >= day() ? 'มีคนคุ้มกันถึงวันที่ ' + S.escortUntil : 'มีทหารร่วมทางคุ้มกันอยู่' : 'ตอนนี้ยังไม่มีคนคุ้มกัน'}</b></div>` + b('h', 'data-a="hire"', 186, 206, 300, 60, hired() ? 'จ้างไว้แล้ว' : `จ้าง ${ST.ESCORT.days} วัน ${fee()} เหรียญ`, hired() || gold() < fee());
        if (k === 'wagon') { const w = next(); return face({ price: w?.[0] }) + `<div class="a ti">${nameOf(k)}</div><div class="a tx" style="top:44px">${w ? `บรรทุกได้มากขึ้น ขนครั้งเดียวได้กำไรมากกว่าเดิม<br>ตอนนี้จุ <b>${ST.cargoMax(S)}</b> ชิ้น จะจุได้ <b>${ST.cargoMax({ ...S, wagon: (S.wagon || 0) + 1 })}</b> ชิ้น` : `เกวียนที่ใหญ่ที่สุดแล้ว จุได้ ${ST.cargoMax(S)} ชิ้น`}</div>` + (w ? b('h', 'data-a="wagon"', 186, 206, 300, 60, gold() < w[0] ? `ยังขาด ${w[0] - gold()} เหรียญ` : `ซื้อเกวียน ${w[0]} เหรียญ`, gold() < w[0]) : '') }
        const max = most(), buy = side === 'buy'; n = Math.max(1, Math.min(n, Math.max(1, max)));
        const f = full(), why = TB.why(S, id, k, side, n), x = buy && best(k), top = face({ tag: 1, price: price(k), own: have(k) }) + `<div class="a ti">${buy ? 'ซื้อ' : 'ขาย'}${ST.GOODS[k]}</div>`;
        if (hag) return top + `<div class="a lab" style="right:106px;top:14px">ความอดทน</div><div class="a t-pat" style="right:4px;top:-12px" title="ความอดทนของ${esc(P.name)}" aria-label="ความอดทนเหลือ ${hag.pat} จาก ${TB.PAT}">${[0, 1, 2].map(i => `<img alt="" src="${DIR}st-candle-${i < hag.pat ? 'on' : 'off'}.webp">`).join('')}</div>
<div class="a lab" style="left:186px;top:46px">${who}${buy ? 'ขอ' : 'ให้'}</div><div class="a num" style="left:186px;top:72px">${hag.ask}</div><div class="a pile" style="left:276px;top:40px;width:344px;height:80px">${pile(hag.ask, 344)}</div>
<div class="a lab" style="left:186px;top:126px">${buy ? 'เราวาง' : 'เราขอ'}</div><div class="a num" style="left:186px;top:152px">${hag.me}</div><div class="a pile" style="left:276px;top:122px;width:244px;height:80px">${pile(hag.me, 244, was)}</div>`
          + b('s', 'data-m="-1"', 534, 126, 42, 38, '−1') + b('s', 'data-m="1"', 580, 126, 42, 38, '+1') + b('s', 'data-m="-5"', 534, 166, 42, 38, '−5') + b('s', 'data-m="5"', 580, 166, 42, 38, '+5')
          + b('h', 'data-a="offer"', 186, 212, 196, 56, buy ? 'ยื่นเหรียญ' : 'ยื่นราคา') + b('', 'data-a="take"', 392, 212, 230, 56, `${buy ? 'จ่าย' : 'รับ'} ${hag.ask} เหรียญเลย`);
        const line = !max ? buy ? room() <= 0 ? 'เกวียนเต็มแล้ว ขายของบางอย่างก่อน' : 'เหรียญยังไม่พอซื้อชิ้นนี้' : 'ไม่มีของชิ้นนี้ในเกวียน' : buy ? x && x.g > 0 ? `${x.sure ? '' : 'เล่ากันว่า '}${esc(ST.SETTLEMENTS[x.t].name)}รับซื้อชิ้นละ <b>${x.v}</b>` : 'เอาไปขายเมืองอื่นตอนนี้ยังไม่คุ้ม' : why === 'here' ? 'ซื้อจากที่นี่เอง จึงขายคืนได้ไม่เกินราคาที่จ่ายไป' : (w => `ทุนราว ${Math.round(TB.unitCost(S, k) * n)} ${w >= 0 ? `ขายตอนนี้ได้กำไรราว <b>${w}</b>` : `ขายตอนนี้ขาดทุนราว <b>${-w}</b>`}`)(Math.round(f - TB.unitCost(S, k) * n));
        return top + b('s', 'data-n="-1" aria-label="น้อยลง"', 404, 0, 42, 40, '−', n <= 1) + `<b class="a" style="left:446px;top:4px;width:54px;text-align:center;font-size:23px;color:#f3ddab">×${n}</b>` + b('s', 'data-n="1" aria-label="มากขึ้น"', 500, 0, 42, 40, '+', n >= max) + b('s', 'data-n="999"', 546, 0, 78, 40, 'เต็มที่', n >= max)
          + `<div class="a lab" style="left:186px;top:52px">${buy ? 'ราคารวม' : 'รับซื้อรวม'}</div><div class="a num" style="left:186px;top:78px">${f}</div><div class="a pile" style="left:276px;top:50px;width:344px;height:80px">${pile(f, 344, was)}</div><div class="a tx" style="top:146px">ชิ้นละ ${price(k)} เหรียญ · ${LEVEL_TH[LEVEL[k]]}<br>${line}</div>`
          + b('h', 'data-a="pay"', 186, 212, 214, 56, `${buy ? 'จ่าย' : 'ขาย'} ${f} เหรียญ`, !max) + b('', 'data-a="hag"', 410, 212, 212, 56, !max || !why ? 'ต่อราคา' : why === 'shut' ? 'วันนี้ไม่ต่อแล้ว' : why === 'here' ? 'เพิ่งซื้อจากที่นี่' : f < TB.MIN ? `ต่อได้เมื่อครบ ${TB.MIN}` : 'ราคาสุดแล้ว', !max || !!why);
      }
      function notebook() {
        const W = root.TradeRoads || { town: {} }, on = W.town[id], all = TB.trips(S, id), top = all.slice(0, 3); bp ||= top[0]?.k || (LEVEL[pick] && ORDER.includes(pick) ? pick : ORDER[0]); dest ||= top[0]?.t || null;
        const r = dest && TB.road(id, dest), at = t => [W.town[t][0] * 592 + (STEP[t]?.[0] || 0), W.town[t][1] * 520 + (STEP[t]?.[1] || 0)], pt = r ? r[2].reduce((a, v, i) => a + (i % 2 ? (v * 520).toFixed(1) + ' ' : (v * 592).toFixed(1) + ','), '') : '', here = price(bp, 'buy'), t = TB.book(S), log = t.log.slice(0, 4);
        const ago = x => x.sure ? 'ราคาที่จดไว้' : x.ago === null ? 'ราคาที่เล่ากันมา' : `จดไว้ ${x.ago} วันก่อน`;
        return `<div class="t-pg"><h2 class="a" style="left:118px;top:62px">ราคาที่จดไว้</h2><p class="a" style="left:282px;top:70px">${ST.GOODS[bp]} ขายได้ชิ้นละเท่าไรในแต่ละเมือง</p>
<div class="a t-map"><svg viewBox="0 0 592 520"><polyline points="${pt}" fill="none" stroke="#efe0bb" stroke-width="7" stroke-linejoin="round" opacity=".7"/><polyline points="${pt}" fill="none" stroke="#9a3a24" stroke-width="3.5" stroke-dasharray="9 7" stroke-linejoin="round"/></svg>${Object.keys(W.town).filter(t => t === id || TB.open(S, t)).map(t => { const [x, y] = at(t), me = t === id, p = me ? null : TB.known(S, t, bp); return `<button class="pin ${me ? 'me' : p.v > here ? '' : 'no'} ${t === dest ? 'on' : ''} ${PIN[t] || ''}" ${me ? 'tabindex="-1"' : `data-t="${t}"`} title="${me ? 'อยู่ที่นี่ ราคาซื้อ' : ago(p)}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px">${me ? here : p.v}<span>${esc(towns(ST.SETTLEMENTS[t].name))}${me || p.sure ? '' : ' ?'}</span></button>` }).join('')}</div>
<div>${ORDER.map((k, i) => `<button class="it ${k === bp ? 'on' : ''}" data-bp="${k}" style="left:${118 + i * 54}px;top:640px" aria-label="${ST.GOODS[k]}">${card(k, 50, { name: ' ' })}</button>`).join('')}</div><p class="a" style="left:776px;top:690px;width:560px;white-space:normal;line-height:1.35">เครื่องหมาย ? คือราคาที่เล่ากันมาหรือจดไว้นานแล้ว ไปถึงเมืองไหนจะจดราคาใหม่ให้เอง</p>
<h2 class="a" style="left:776px;top:62px">เที่ยวที่น่าไป</h2><p class="a" style="left:932px;top:70px">คิดจากเงินและที่ว่างในเกวียนตอนนี้</p>
${top.length ? top.map((x, i) => `<button class="a trip ${x.t === dest && x.k === bp ? 'on' : ''}" data-trip="${x.t},${x.k}" style="top:${106 + i * 130}px"><span class="a" style="left:14px;top:12px">${card(x.k, 68, { own: x.n })}</span><h3 class="a" style="left:104px;top:14px">${ST.GOODS[x.k]} ไป${esc(ST.SETTLEMENTS[x.t].name)}</h3><p class="a" style="left:104px;top:46px">เดินราว ${x.d} วัน · ${x.risk}</p><p class="a" style="left:104px;top:72px">ซื้อ ${x.b} ขาย ${x.s} ต่อชิ้น · ${ago(x)}</p><span class="a pf">กำไรราว<b>+${x.p}</b>วันละ ${Math.round(x.p / x.d)}</span></button>`).join('') : `<p class="a" style="left:776px;top:124px;white-space:normal;width:560px">${!on ? 'เมืองเล็กนี้ยังไม่อยู่บนแผนที่การค้า' : room() <= 0 ? 'เกวียนเต็มแล้ว ขายของบางอย่างก่อน แล้วค่อยคิดเที่ยวใหม่' : 'ตอนนี้ยังไม่มีเที่ยวที่ได้กำไร ลองเก็บเงินเพิ่มหรือรอสัปดาห์หน้า ราคาเปลี่ยนทุกสัปดาห์'}</p>`}
<h2 class="a" style="left:776px;top:508px;font-size:21px">บันทึกของเรา</h2><p class="a" style="right:128px;top:512px">กำไรสะสม <b style="color:${t.won < 0 ? '#8a3324' : '#40612c'};font-size:20px">${t.won > 0 ? '+' : ''}${t.won}</b></p>
<div class="a" style="left:776px;top:546px;width:586px">${log.length ? log.map(l => `<div class="row"><span>วันที่ ${l[4]} ${l[0] > 0 ? 'ซื้อ' : 'ขาย'}${ST.GOODS[l[1]]} ${Math.abs(l[0])} ชิ้น ที่${esc(towns(ST.SETTLEMENTS[l[2]]?.name || ''))}</span><b>${l[3] > 0 ? '+' : ''}${l[3]}</b></div>`).join('') : '<p>ยังไม่ได้ซื้อขายอะไร</p>'}</div>
<button class="a" data-a="book" aria-label="ปิดสมุด" title="ปิดสมุด" style="right:112px;top:58px;width:42px;height:42px;background:url(assets/ui/close-x.webp) center/contain no-repeat"></button></div>`;
      }
      let shown = false;
      function draw(flip, was) {
        const f = document.activeElement, keep = box.contains(f) && f.dataset ? Object.entries(f.dataset).map(([a, v]) => `[data-${a}="${v}"]`).join('') : '';
        $('cats').innerHTML = Object.keys(CATS).map((c, i) => `<button data-c="${c}" class="${c === cat ? 'on' : ''}" aria-pressed="${c === cat}" style="left:${464 + i * 184}px">${KIND[c] ? `<i style="background-image:url(${DIR}sign-${c}.webp)"></i>` : ''}${CATS[c]}</button>`).join('');
        $('items').innerHTML = items(); $('cloth').innerHTML = cloth(flip, was);
        const M = mine(), step = Math.min(92, 960 / Math.max(1, M.length)), up = next();
        $('load').innerHTML = `<button class="it ${pick === 'wagon' ? 'on' : ''}" data-k="wagon" aria-label="${up ? 'เกวียนของเรา ดูเกวียนที่ใหญ่ขึ้น' : 'เกวียนของเรา'}" style="left:36px;top:777px">${card('cart', 78, { art: CARTS[S.wagon || 0], name: S.wagon ? ST.WAGON[S.wagon - 1][1] : 'รถเข็น' })}</button>` + M.map((k, i) => `<button class="it ${k === pick && side === 'sell' ? 'on' : ''} ${fresh === k ? 'nw' : ''}" data-k="${k}" data-s="sell" aria-label="ของเรา ${ST.GOODS[k]} ${have(k)} ชิ้น ขายได้ชิ้นละ ${price(k, 'sell')}" style="left:${262 + i * step}px;top:777px">${card(k, 78, { own: have(k), price: price(k, 'sell') })}</button>`).join(''); fresh = '';
        $('room').innerHTML = `ของเรา<span>${ST.load(S)} / ${ST.cargoMax(S)} ชิ้น</span><span>${ridden() ? 'มีคนคุ้มกัน' : ''}</span>`;
        $('purse').innerHTML = `<i class="t-coin" style="background-image:url(${wealth(gold())})"><i class="gl" style="left:16px;bottom:28px"></i></i>${gold()}`;
        const note = root.Progression?.craftNote?.('sell', 'cargo', 'keep', 'guard') || ''; $('class').innerHTML = `<span>${esc(note)}</span>`; const e = $('class').firstChild; if (e.offsetWidth > 780) e.style.fontSize = Math.max(11, 16 * 780 / e.offsetWidth) + 'px';
        const nb = $('book'); nb.classList.toggle('on', book); if (book) { nb.innerHTML = notebook(); if (shown) nb.firstChild.style.animation = 'none' } else nb.innerHTML = ''; shown = book;
        if (keep || book) { const scope = book ? nb : box; (scope.querySelector(keep && !keep.includes('book') ? keep + ':not(:disabled)' : 'button:not([tabindex="-1"])') || box.querySelector(book ? '.t-book button' : '[data-a="pay"]:not(:disabled),.t-x'))?.focus({ preventScroll: true }) }
      }
      /* a card flies from one place to another */
      function fly(k, from, to) {
        if (calm() || !from || !to) return; const e = document.createElement('div'); e.className = 't-fly'; e.innerHTML = card(k, 110 * z, {}); box.append(e);
        const at = (x, y, s) => `translate(${x - 55 * z}px,${y - 80 * z}px) scale(${s})`, x0 = from.left + from.width / 2, y0 = from.top + from.height / 2, x1 = to.left + to.width / 2, y1 = to.top + to.height / 2;
        e.animate([{ transform: at(x0, y0, 1) }, { transform: at((x0 + x1) / 2, Math.min(y0, y1) - 50 * z, 1.1), offset: .45 }, { transform: at(x1, y1, .6), opacity: .9 }], { duration: 460, easing: 'cubic-bezier(.35,.1,.4,1)' }).onfinish = () => e.remove();
      }
      const rect = s => $(s)?.getBoundingClientRect();
      function deal(total, from) {
        const k = pick, s = side, f = full(), m0 = have(k), g = TB.deal(S, id, k, s, n, total); hag = null;
        if (!g) { draw(); return }
        if (s === 'buy' && !m0) fresh = k; onChange?.(g); fly(k, from || rect('big'), s === 'buy' ? { left: 300 * z, top: innerHeight - 90 * z, width: 0, height: 0 } : rect('npc'));
        const save = total == null ? 0 : Math.abs(f - total); speak('happy', save ? talk('yes', '', save) : talk(s === 'buy' ? 'bought' : 'sold')); n = 1;
        if (s === 'sell' && !have(k)) { side = 'buy'; if (cat === 'own' && mine().length) { side = 'sell'; pick = mine()[0] } } draw(); $('purse').classList.remove('hit'); void $('purse').offsetWidth; $('purse').classList.add('hit');
      }
      function choose(k, s) { const same = k === pick && (s || side) === side; hag = null; pick = k; if (s) side = s; n = k === 'guard' || k === 'wagon' ? 1 : side === 'sell' ? have(k) : Math.min(5, most() || 1); if (k !== 'guard' && k !== 'wagon') greet(k); draw(!same) }
      function offer() {
        const r = TB.offer(S, id, pick, side, n, hag.me, hag.ask); if (r.r === 'yes') return deal(hag.me); onChange?.(0); hag.ask = r.ask; hag.pat = r.pat;
        speak({ shut: 'angry', angry: 'angry', near: 'worry', no: 'neutral' }[r.r], talk(r.r, '', r.ask)); if (r.r === 'shut') hag = null; draw();
      }

      /* dragging a card: from the stall onto our hide = buy one, from the hide to the stall = sell one */
      let drag = null, dragged = false;
      box.onpointerdown = e => { dragged = false; const t = e.target.closest('.t-items [data-k],.t-load [data-s]'); if (e.button || book || !t || t.dataset.k === 'guard') return; drag = { k: t.dataset.k, sell: t.dataset.s === 'sell', x: e.clientX, y: e.clientY } };
      const line = () => $('ours').getBoundingClientRect().top, inPlace = e => drag.sell ? e.clientY < line() - 10 : e.clientY > line();
      const lift = () => { drag?.el?.remove(); drag = null; $('ours').classList.remove('drop'); $('wood').classList.remove('drop'); box.classList.remove('t-drag') };
      box.onpointermove = e => { if (!drag) return; if (!e.buttons) return lift(); if (!drag.el) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return; drag.el = document.createElement('div'); drag.el.className = 't-fly'; drag.el.innerHTML = card(drag.k, 120 * z, {}); box.append(drag.el); box.classList.add('t-drag') }
        drag.el.style.transform = `translate(${e.clientX - 60 * z}px,${e.clientY - 88 * z}px)`; $(drag.sell ? 'wood' : 'ours').classList.toggle('drop', inPlace(e)) };
      box.onpointerup = e => { if (!drag) return; const { k, sell, el } = drag, hit = el && inPlace(e), r = el?.firstChild.getBoundingClientRect(); dragged = !!el; lift(); if (!hit) return; pick = k; side = sell ? 'sell' : 'buy'; n = 1; hag = null; if (most()) deal(null, r); else draw(1) };
      box.onpointercancel = lift; box.ondragstart = e => e.preventDefault();

      box.onclick = e => {
        if (dragged) { dragged = false; return } const t = e.target.closest('button'); if (!t) { if (book && e.target.classList.contains('t-book')) { book = false; draw() } return } if (t.disabled) return; const d = t.dataset;
        if (d.c) { cat = d.c; hag = null; const keys = cat === 'own' ? mine() : cat === 'all' ? [] : ORDER.filter(k => good(k) === cat); if (keys.length) return choose(keys.includes(pick) ? pick : keys[0], cat === 'own' ? 'sell' : 'buy'); return draw() }
        if (d.k) return choose(d.k, d.s);
        if (d.n) { const w = full(); n = Math.max(1, Math.min(n + +d.n, Math.max(1, most()))); return draw(0, w) }
        if (d.m) { const w = hag.me, f = full(); hag.me = side === 'buy' ? Math.max(1, Math.min(hag.ask, w + +d.m)) : Math.max(hag.ask, Math.min(f * 2, w + +d.m)); return draw(0, w) }
        if (d.bp) { bp = d.bp; return draw() } if (d.t) { dest = d.t; return draw() } if (d.trip) { [dest, bp] = d.trip.split(','); return draw() }
        switch (d.a) {
          case 'close': return close(); case 'book': book = !book; bp = dest = null; if (!book) { draw(); $('note').focus({ preventScroll: true }); return } return draw();
          case 'pay': return deal(); case 'take': return deal(hag.ask === full() ? null : hag.ask); case 'offer': return offer();
          case 'hag': hag = { ask: full(), me: full(), pat: TB.patience(S, id, pick, side) }; speak('neutral', talk(side === 'buy' ? 'hagB' : 'hagS')); draw(); return box.querySelector('[data-a="offer"]').focus({ preventScroll: true });
          case 'hire': if (ST.hireEscort(S)) { onChange?.(0); speak('happy', 'คนคุ้มกันพร้อมแล้ว รออยู่ที่เกวียน'); draw() } return;
          case 'wagon': { const w = next(); if (ST.wagonUp(S)) { onChange?.(0); speak('happy', `${w[1]}เป็นของเจ้าแล้ว จุได้ ${ST.cargoMax(S)} ชิ้น`); draw(1) } return }
        }
      };
      const fit = () => { z = Math.min(innerWidth / 1600, innerHeight / 900); $('st').style.transform = `scale(${z}) translate(-50%,-50%)` };
      const key = e => { if (!box.isConnected) return close(); if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (book) { book = false; draw(); $('note').focus({ preventScroll: true }) } else if (hag) { hag = null; draw() } else close() }
        else if (e.key === 'Tab') { const A = [...(book ? $('book') : box).querySelectorAll('button:not(:disabled):not([tabindex="-1"])')], i = A.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === A.length - 1 || i < 0) { e.preventDefault(); A[e.shiftKey ? A.length - 1 : 0].focus() } } };
      function close() { removeEventListener('keydown', key, true); removeEventListener('resize', fit); box.remove(); shut = null; try { back?.focus?.({ preventScroll: true }) } catch (e) { } res() }
      TB.note(S, id); onChange?.(0);
      shut = close; document.body.append(box); fit(); addEventListener('resize', fit); addEventListener('keydown', key, true); if (!calm()) { box.classList.add('in'); setTimeout(() => box.classList.remove('in'), 1100) }
      n = Math.min(5, most() || 1); const news = ST.news(id).replace(/^\P{L}+/u, '').replace(/ \(สัปดาห์นี้\)$/, '').replace('ที่' + T.name, ''); speak('neutral', P.hello + (news ? ' … สัปดาห์นี้' + news : '')); draw(1);
      for (const m of ['happy', 'worry', 'angry']) new Image().src = P.src(m);
    });
  }
  root.TradeUI = { open, close: () => shut?.(), WHO, SAY, kit: { style, pile, wealth, button: b, person, calm } };   /* kit: js/shop-stall.js builds the other counters from the same pieces */
})(window);
