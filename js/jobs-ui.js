/* v98.1795 · หน้าอาชีพ = สมุดการ์ดคลาส (เจ้าของอนุมัติแบบตัวอย่างและตารางระบบ 31 ธ.ค. 2026)
   JobsUI.open(class?, person?) · หน้าซ้าย: คนในทีม · ช่องการ์ดสามช่อง · กองการ์ดคลาส 6 ใบ · หน้าขวา: การ์ดอาชีพที่ได้ · สมุดสะสม 258 ใบ
   ชี้การ์ดในกอง = ดูล่วงหน้าว่าจะเป็นอาชีพอะไร · กด = วาง · กดใบท้ายในช่อง = หยิบคืน · กฎทั้งหมดอยู่ใน js/progression.js (placeCard · takeCard · placeWhy · jobNow)
   ภาพ: assets/ui/jobs/cards — novice / class 6×1 · veteran / master-<ใบแรก> 6×6 (แถว = ใบก่อนหน้า, คอลัมน์ = ใบท้าย ลำดับ W R M C O G) */
(function () {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DIR = 'assets/ui/jobs/cards/', L = 'WRMCOG', CO = { W: '#e0452c', R: '#4fae4a', M: '#8a56e0', C: '#eab13a', O: '#8790ad', G: '#35a6b8' }, SLOT = ['สายหลัก', 'สายรอง', 'สายเสริม'];
  /* what each job does, one phrase per card: the first card alone · the 36 pairs [first card, second card] · what a third card adds (ADD: a new class · MORE: one already there) */
  const TX = { W: 'ประชิดตัว ทนทาน', R: 'ระยะไกล แม่นยำ', M: 'พลังธาตุ ตัวบาง', C: 'ฟื้นฟูและปกป้อง', O: 'ลอบตี ฉวยจังหวะ', G: 'กำแพงของทีม' };
  const PAIR = {WW:['แม่ทัพแนวหน้า','ฟันหนักขึ้น'],WR:['นักรบบุกไว','ยิงได้จากไกล'],WM:['นักดาบแนวหน้า','ฟันพร้อมธาตุ'],WC:['นักดาบแนวหน้า','ฟื้นตัวได้'],WO:['นักดาบเงา','อ้อมตีจากหลัง'],WG:['หัวหอกของทีม','ฟันและตั้งรับ'],
RW:['นักธนูบุก','สู้ประชิดได้'],RR:['ผู้นำทางตาไว','ยิงแรงขึ้น'],RM:['นักธนูเวท','ศรเสริมธาตุ'],RC:['ผู้พิทักษ์ป่า','ยิงและเยียวยา'],RO:['นักล่าเงียบ','ซุ่มยิงก่อน'],RG:['ยามเฝ้าแนว','ยิงแล้วตั้งรับ'],
MW:['จอมเวทธาตุ','บุกระยะประชิด'],MR:['จอมเวทสายลม','ร่ายได้ไกล'],MM:['มหาเวท','ธาตุรุนแรงขึ้น'],MC:['ปราชญ์เวท','ทำลายและเยียวยา'],MO:['จอมเวทลวงตา','หลบแล้วโจมตี'],MG:['จอมเวทศิลา','ร่ายแล้วมีเกราะ'],
CW:['นักบวชออกศึก','สู้ประชิดได้'],CR:['นักบวชแห่งป่า','ช่วยทีมจากไกล'],CM:['ผู้หยั่งรู้','ฟื้นฟูเสริมธาตุ'],CC:['ผู้ถือแสง','ฟื้นได้มากขึ้น'],CO:['หมอยา','ฟื้นเมื่อได้จังหวะ'],CG:['นักบวชถือโล่','ฟื้นและปกป้อง'],
OW:['นักดวล','แทงไวระยะประชิด'],OR:['นักย่องล่า','ตามล่าจากไกล'],OM:['หัวขโมยเวท','ลอบตีด้วยธาตุ'],OC:['นักปรุงยา','ลอบตีและฟื้นตัว'],OO:['เงามืด','ลอบตีแรงขึ้น'],OG:['องครักษ์เงา','ตั้งรับแล้วสวน'],
GW:['ป้อมเดินได้','กระแทกแนวหน้า'],GR:['ผู้เฝ้าประตู','คุมทางจากไกล'],GM:['ผู้เรียกศิลา','ตั้งรับด้วยเวท'],GC:['ผู้คุ้มครอง','ป้องกันและฟื้นฟู'],GO:['อัศวินดำ','ตั้งรับรอสวน'],GG:['กำแพงเหล็ก','กันได้มากขึ้น']};
  const ADD={W:'ฟันซ้ำประชิด',R:'ยิงซ้ำระยะไกล',M:'ทำให้อ่อนแรง',C:'ช่วยฟื้นฟู',O:'ฉวยจังหวะตี',G:'กันให้เพื่อน'},MORE={W:'ประชิดแรงขึ้น',R:'ยิงแรงขึ้น',M:'ธาตุแรงขึ้น',C:'ฟื้นได้มากขึ้น',O:'ลอบตีแรงขึ้น',G:'กันได้มากขึ้น'};
  const LOCK = '<svg viewBox="0 0 62 76" style="transform:rotate(ROTdeg)"><defs><linearGradient id="lg" x2="0" y2="1"><stop stop-color="#ffe9a8"/><stop offset=".5" stop-color="#dba23a"/><stop offset="1" stop-color="#8f5a1c"/></linearGradient><linearGradient id="ls"><stop stop-color="#8e97a8"/><stop offset=".45" stop-color="#f3f6fa"/><stop offset="1" stop-color="#79839a"/></linearGradient></defs><path d="M16 36V22a15 15 0 0 1 30 0V36" fill="none" stroke="#1d1220" stroke-width="12"/><path d="M16 36V22a15 15 0 0 1 30 0V36" fill="none" stroke="url(#ls)" stroke-width="7"/><path d="M8 32H54Q58 32 58 36V56Q58 66 31 74Q4 66 4 56V36Q4 32 8 32Z" fill="url(#lg)" stroke="#1d1220" stroke-width="2.5"/><path d="M11 38H51V55Q50 61 31 67Q12 61 11 55Z" fill="none" stroke="#7a4a16" stroke-width="1.6"/><circle cx="31" cy="48" r="5" fill="#2a1626"/><path d="M29 50h4l2 10h-8z" fill="#2a1626"/></svg>';
  const FACE_Y = { bram: 35, kier: 14, orla: 25, sigrid: 21, luna: 19, ren: 30, berg: 3, olwen: 36, nadia: 13, mil: 19 };
  const CSS = `#jobsUI{position:fixed;inset:0;z-index:2050;overflow:hidden;background:radial-gradient(ellipse at 50% 38%,#5a3a2cf5 0,#2c1b28f7 48%,#120c19fa 100%);font:400 17px/1.45 AgThai,VillageThai,"Noto Sans Thai",system-ui,sans-serif;color:#3b2413}
#jobsUI *{box-sizing:border-box;margin:0}#jobsUI b,#jobsUI h2{font-weight:700}
#jobsUI button{all:unset;box-sizing:border-box;cursor:pointer}#jobsUI button:focus-visible{outline:3px solid #ffcf3f;outline-offset:4px;border-radius:10px}
#jobsUI .j-st{position:absolute;left:50%;top:50%;width:1600px;height:900px;transform-origin:0 0}
#jobsUI .ju-pn{position:absolute;left:64px;top:24px;width:1472px;height:830px;background:url(assets/ui/cardbook3-open.webp) 0 0/100% 100%;filter:drop-shadow(0 24px 30px #0009)}
#jobsUI .j-pg{position:absolute;inset:0;transform:translateY(34px)}
#jobsUI .j-x{position:absolute;right:178px;top:57px;width:42px;height:42px;background:url(assets/ui/close-x.webp) center/contain no-repeat}
#jobsUI .j-album{position:absolute;right:232px;top:58px;padding:7px 18px 7px 14px;border-radius:22px;background:#4a2415;color:#ffe9b6;font-weight:700;font-size:16px;box-shadow:inset 0 0 0 2px #c8963e;transition:.15s}
#jobsUI .j-album:hover{background:#6d3219;transform:translateY(-2px)}
#jobsUI .j-album i{display:inline-block;width:17px;height:25px;background:url(assets/ui/jobs/cards/back.webp) center/cover;margin-right:10px;vertical-align:-7px;transform:rotate(-10deg);border-radius:2px}
#jobsUI .j-team{position:absolute;left:216px;top:42px;width:514px;display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:10px 8px;scroll-snap-type:x mandatory;scroll-padding:8px;scroll-behavior:smooth;-webkit-mask:linear-gradient(90deg,#0000,#000 14px calc(100% - 14px),#0000)}
#jobsUI .j-team button{flex:none;scroll-snap-align:start;width:74px;height:74px;border-radius:50%;background:#6d4a34 center 12%/150% no-repeat;box-shadow:0 0 0 3px #9b6f3f,0 4px 6px #3b24135c;transition:.18s;position:relative}
#jobsUI .j-team button:hover{transform:translateY(-3px)}
#jobsUI .j-team .on{box-shadow:0 0 0 3px #ffcf3f,0 0 0 6px #a1301c}
#jobsUI .j-team .up::after,#jobsUI .j-arr.up::after{content:"";position:absolute;right:-2px;top:-2px;width:20px;height:20px;border-radius:50%;background:#c4301c;box-shadow:0 0 0 3px #ffe9b6}
#jobsUI .j-arr{position:absolute;top:74px;width:34px;height:34px;border-radius:50%;background:#a1301c;box-shadow:0 0 0 2px #d9a74a,0 3px 6px #3b241370;transition:.15s}
#jobsUI .j-arr:hover{background:#c4401f;transform:scale(1.1)}
#jobsUI .j-arr:disabled{opacity:.3;cursor:default;transform:none}
#jobsUI .j-arr::before{content:"";position:absolute;left:12px;top:11px;width:10px;height:10px;border:solid #ffe9b6;border-width:3px 3px 0 0;transform:rotate(45deg)}
#jobsUI .j-al{left:178px}
#jobsUI .j-al::before{left:14px;transform:rotate(-135deg)}
#jobsUI .j-ar{left:734px}
#jobsUI .j-arr.up::after{width:14px;height:14px}
#jobsUI .j-who{position:absolute;left:842px;width:346px;top:53px;text-align:center;font-size:16px;line-height:1.25;white-space:nowrap}
#jobsUI .j-who b{font-size:23px;display:block}
#jobsUI .j-slot{position:absolute;top:186px;width:180px;height:264px}
#jobsUI .j-slot>em{position:absolute;left:0;right:0;top:-50px;text-align:center;font-style:normal;font-weight:700;font-size:20px;line-height:1.15}
#jobsUI .j-slot>em small{display:block;font-size:14.5px;font-weight:400;color:#6b4a2c}
#jobsUI .j-pit{position:absolute;inset:0;border-radius:13px;background:#c9a872;box-shadow:inset 0 5px 16px #4a28108c,inset 0 0 0 2px #8a5c2c;display:grid;place-items:center;text-align:center;color:#6b431f;font-size:15.5px;padding:18px;line-height:1.5}
#jobsUI .j-pit b{font-size:19px;display:block;margin-bottom:4px}
#jobsUI button.j-pit{width:100%;font:inherit}
#jobsUI .j-pit.go:hover{background:#ffeab0}
#jobsUI .j-pit.go{background:#f6dc93;box-shadow:inset 0 0 0 3px #c8841a,0 0 26px #ffb52c;animation:ju-beat 1.6s infinite;color:#7a3a10}
#jobsUI .j-card{background-repeat:no-repeat;border-radius:4.6%/3.2%;filter:drop-shadow(0 6px 8px #2a150a80)}
#jobsUI .j-slot .j-card{position:absolute;inset:0;transition:.18s}
#jobsUI .j-slot button.j-card:hover{transform:translateY(-8px) rotate(-1deg)}
#jobsUI .j-slot .j-ghost{opacity:.62}
#jobsUI .j-slot .j-back{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);background:#2a1530e6;color:#ffe9b6;font-size:14px;padding:3px 12px;border-radius:14px;opacity:0;white-space:nowrap;pointer-events:none;transition:.15s}
#jobsUI .j-slot:hover .j-back{opacity:1}
#jobsUI .j-rank{position:absolute;left:178px;width:590px;top:460px;font-size:16px}
#jobsUI .j-rank p{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;font-weight:700}
#jobsUI .j-rank b{padding:1px 16px;border-radius:14px;color:#fff;background:#9a5526;font-size:16px}
#jobsUI .j-rank .r2{background:#66788f}
#jobsUI .j-rank .r3{background:#c47a10}
#jobsUI .j-join.eq{left:789px;top:302px}
#jobsUI .j-join.eq::before{top:10px}
#jobsUI .j-join.eq::after{top:18px;transform:none}
#jobsUI .j-bar{height:11px;border-radius:6px;background:#a98150;box-shadow:inset 0 2px 3px #4a281080;overflow:hidden}
#jobsUI .j-bar i{display:block;height:100%;background:linear-gradient(#ffd75e,#d98a16);border-radius:6px;transition:width .5s}
#jobsUI .j-join{position:absolute;top:302px;width:32px;height:32px;border-radius:50%;background:#a1301c;box-shadow:0 0 0 3px #d9a74a;z-index:3}
#jobsUI .j-join::before,#jobsUI .j-join::after{content:"";position:absolute;background:#ffe9b6;left:8px;right:8px;top:14px;height:4px;border-radius:2px}
#jobsUI .j-join::after{transform:rotate(90deg)}
#jobsUI .j-join.off{background:#a98150;box-shadow:0 0 0 3px #c9a872}
#jobsUI .j-say{position:absolute;left:842px;top:634px;width:582px;text-align:center;font-size:19px;font-weight:700;color:#7a2413;min-height:28px}
#jobsUI .j-say small{display:block;font-size:15.5px;font-weight:400;color:#5b3a20}
#jobsUI .j-big{position:absolute;left:842px;top:112px;width:346px;height:508px;perspective:1300px}
#jobsUI .j-big .j-card{position:absolute;inset:0;filter:drop-shadow(0 14px 18px #2a150a99)}
#jobsUI .j-big.flip .j-card{animation:ju-flip .62s cubic-bezier(.2,.8,.3,1)}
#jobsUI .j-big.try .j-card{box-shadow:0 0 0 4px #ffcf3f,0 0 42px #ffb52c}
#jobsUI .j-info{position:absolute;left:1206px;top:116px;width:218px}
#jobsUI .j-face{height:238px;border-radius:14px;background:#6d4a34 center 8%/118% no-repeat;box-shadow:inset 0 0 0 3px #c8963e,inset 0 -50px 50px #1d0f1acc,0 6px 12px #3b241370;position:relative;transition:background-image .2s}
#jobsUI .j-face b{position:absolute;left:12px;right:12px;bottom:9px;color:#fff;text-align:center;font-size:19px;line-height:1.2}
#jobsUI .j-info ul{list-style:none;padding:0;margin-top:12px;display:grid;gap:7px}
#jobsUI .j-info li{display:grid;grid-template-columns:44px 1fr;gap:10px;align-items:center;line-height:1.28;font-size:15px;min-height:46px}
#jobsUI .j-info li b{display:block;font-size:17px}
#jobsUI .j-info li i{width:44px;height:44px;border-radius:50%;box-shadow:0 0 0 2px #c8963e,0 3px 5px #3b241370;background-repeat:no-repeat}
#jobsUI .j-info li.no{opacity:.55}
#jobsUI .j-info li.new b{color:#a1301c}
#jobsUI .j-ult{margin-top:11px;padding:9px 12px;border-radius:10px;background:#4a2415;color:#f3dcb0;font-size:14.5px;line-height:1.35;box-shadow:inset 0 0 0 2px #c8963e}
#jobsUI .j-ult b{display:block;color:#ffcf3f;font-size:17px}
#jobsUI .j-hand{position:absolute;left:0;right:0;top:0;height:0;z-index:5}
#jobsUI .j-hand button{position:absolute;top:560px;width:118px;height:173px;transform-origin:50% 100%;transition:transform .16s}
#jobsUI .j-hand .j-card{width:100%;height:100%}
#jobsUI .j-hand button:hover,#jobsUI .j-hand button:focus-visible{z-index:9;transform:translateY(-6px) scale(1.34)!important}
#jobsUI .j-hand .no .j-card{filter:grayscale(.85) brightness(.55)}
#jobsUI .j-hand svg{position:absolute;left:31%;top:46%;width:42px;height:51px;margin:-26px 0 0 -21px;transition:left .16s;filter:drop-shadow(0 4px 6px #000)}
#jobsUI .j-hand button:hover svg,#jobsUI .j-hand button:last-child svg{left:50%}
#jobsUI .j-fx i{position:absolute}
#jobsUI .j-fx{overflow:hidden;position:absolute;inset:0;pointer-events:none;z-index:30}
#jobsUI .j-fly{position:absolute;z-index:20;pointer-events:none}
#jobsUI .j-alb{position:absolute;inset:0;background:#1b1026;z-index:40;color:#f3dcb0;padding:26px 60px;display:none}
#jobsUI .j-alb.on{display:block}
#jobsUI .j-alb h2{font-size:26px;color:#ffe9b6}
#jobsUI .j-tabs{display:flex;gap:10px;margin:12px 0 16px}
#jobsUI .j-tabs button{padding:8px 20px;border-radius:20px;background:#3a2536;font-weight:700}
#jobsUI .j-tabs .on{background:#a1301c;color:#fff;box-shadow:0 0 0 2px #d9a74a}
#jobsUI .j-grid{display:grid;grid-template-columns:repeat(9,150px);gap:14px 11px;height:712px;overflow-y:auto;padding:6px 6px 20px}
#jobsUI .j-grid .j-card{width:150px;height:220px;transition:.15s;filter:none}
#jobsUI .j-grid .j-card:hover{transform:scale(1.05)}
#jobsUI .j-shut{position:absolute;right:60px;top:28px;padding:9px 24px;border-radius:20px;background:#a1301c;color:#fff;font-weight:700}
#jobsUI .j-shake{animation:ju-shake .12s 3}
@keyframes ju-beat{50%{filter:brightness(1.08)}}
@keyframes ju-flip{0%{transform:rotateY(-95deg) scale(.86)}60%{transform:rotateY(10deg) scale(1.05)}100%{transform:none}}
@keyframes ju-shake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
#jobsUI .j-arr.dim{opacity:.3;pointer-events:none}
#jobsUI .j-grid .dark{filter:grayscale(1) brightness(.42)}
#jobsUI .j-x{z-index:6}#jobsUI .j-ult,#jobsUI .j-info li:not(.no),#jobsUI .j-big{cursor:help}
@media(prefers-reduced-motion:reduce){#jobsUI *{animation:none!important;transition:none!important}}`;
  const P = () => window.Progression, $ = s => box.querySelector('.j-' + s);
  const G = () => { try { return typeof s !== 'undefined' ? s : window.WorldState?.game?.() } catch (e) { return window.WorldState?.game?.() } };
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  let box = null, who = 'hero', hov = null, busy = 0, tab = 'W', tip = '', key = null;
  const woman = () => { try { return window.HeroVariant?.get?.() === 'female' } catch (e) { return false } };
  const nameOf = k => { const v = G().village; return k === 'hero' ? v.heroName || (woman() ? 'น้องสาว' : 'พี่ชาย') : k === 'sib' ? v.siblingName || (woman() ? 'พี่ชาย' : 'น้องสาว') : [...(v.party || []), ...(v.bench || [])].find(m => m.key === k)?.name || k };
  const lineOf = x => P().linesOfKey(x)[0], me = () => P().personOf(G(), who) || G();
  const lead = k => k === 'hero' || k === 'sib', picOf = k => lead(k) ? 'hero-' + ((k === 'hero') === woman() ? 'female' : 'male') : k;
  const head = (k, mood) => `background-image:url(assets/portraits/${picOf(k)}-${mood}.webp);` + (lead(k) ? '' : `background-size:${k === 'berg' ? 165 : 215}%;background-position:50% ${FACE_Y[k] ?? 19}%`);
  const sheet = (f, c, r, R) => `background-image:url(${DIR}${f}.webp);background-size:600% ${R * 100}%;background-position:${c * 20}% ${R > 1 ? r * 20 : 0}%`;
  const face = k => { const i = [...k].map(x => L.indexOf(x)); return !k[1] ? sheet('novice', i[0], 0, 1) : !k[2] ? sheet('veteran', i[1], i[0], 6) : sheet('master-' + k[0], i[2], i[1], 6) };
  const classCard = k => sheet('class', L.indexOf(k), 0, 1), orb = k => `background-image:url(${DIR}novice.webp);background-size:${44 * 6 * 4.6}px auto;background-position:${-(L.indexOf(k) + .5) * 44 * 4.6 + 22}px ${-44 * 4.6 * 1.468 * .768 + 22}px`;
  const roles = k => { const [a, b, c] = k; if (!b) return [TX[a]]; const R = PAIR[a + b].slice(); if (c) R.push(a === b && b === c ? MORE[c].replace('ขึ้น', 'ที่สุด') : c === a || c === b ? MORE[c] : ADD[c]); return R };
  const jobName = k => P().jobName(P().linesOfKey(k));
  const keep = () => { try { save() } catch (e) { window.WorldState?.commit?.() } };
  /* state of the person shown: now = the job worn · room = the next slot is open */
  const look = () => { const p = me(), now = P().jobNow(p); return { p, now, n: now.key.length, room: now.key.length < 3 && (!now.key || now.lv >= P().JOB_MAX) } };
  const roomFor = k => { const p = P().personOf(G(), k), n = p && P().jobNow(p); return !!n && n.key.length < 3 && (!n.key || n.lv >= P().JOB_MAX) };
  const shut = x => P().jobWhy(me(), lineOf(x));

  function arrows() { const e = $('team'), K = P().teamKeys(G()), x = e.scrollLeft, over = e.scrollWidth > e.clientWidth + 4, far = (a, b) => K.some((k, i) => i * 84 + 45 > a && i * 84 + 45 < b && roomFor(k));
    for (const [c, off, up] of [['al', x < 4, far(-1, x)], ['ar', x > e.scrollWidth - e.clientWidth - 4, far(x + e.clientWidth, 1e4)]]) { const b = $(c); b.hidden = !over; b.style.display = over ? '' : 'none'; b.classList.toggle('dim', off); b.classList.toggle('up', up) } }
  function hand() { $('hand').innerHTML = [...L].map((k, i) => { const d = i - 2.5, w = shut(k); return `<button data-k="${k}" class="${w ? 'no' : ''}" aria-label="การ์ดคลาส ${P().JOBS[lineOf(k)].name}${w ? ' · ' + esc(w) : ''}" style="left:${414 + d * 88}px;transform:translateY(${d * d * 1.6}px) rotate(${d * 2.4}deg)"><div class="j-card" style="${classCard(k)}"></div>${w ? LOCK.replace('ROT', -d * 2.4) : ''}</button>` }).join('') }
  /* the sentence under the big card */
  function sayHtml(S, pv) {
    if (tip) return tip; const { now, n, room } = S, w = hov && shut(hov); if (w) return esc(w);
    if (pv) return `${P().JOBS[lineOf(pv)].name} จะทำให้เป็น ${jobName(now.key + pv)}<small>${n ? flowText(lineOf(pv), n) + '<br>' : ''}${room ? 'กดเพื่อวางการ์ด หยิบคืนได้เสมอ' : `ดูล่วงหน้าได้ แต่ต้องถึง ${P().RANK_TH[n - 1]} Lv.10 ก่อนจึงวางได้`}</small>`;
    if (n === 3) return now.lv >= 10 ? 'ครบสามใบ และใช้ท่าสุดยอดได้แล้ว<small>กดใบขวาสุดเพื่อหยิบคืนแล้วลองผสมใหม่</small>' : 'ครบสามใบแล้ว<small>ถึง Lv.10 แล้วจะได้ท่าสุดยอด · กดใบขวาสุดเพื่อหยิบคืนแล้วลองผสมใหม่</small>';
    return room ? `เลือกการ์ดใบที่ ${n + 1} ได้แล้ว<small>ชี้การ์ดในกองเพื่อดูก่อนว่าจะกลายเป็นอาชีพอะไร</small>` : `อีก ${10 - now.lv} เลเวลจะวางการ์ดใบที่ ${n + 1} ได้<small>ใส่สายเดิมซ้ำจะเก่งขึ้น ใส่สายอื่นจะได้ท่าหลากหลายขึ้น</small>` }
  function draw(flip) {
    const g = G(), S = look(), { now, n, room } = S, K = P().teamKeys(g), pv = hov && n < 3 && !shut(hov) ? hov : null, k = now.key + (pv || ''), J = k ? P().linesOfKey(k) : [], T = $('team');
    if (T.dataset.k !== K.join()) { T.dataset.k = K.join(); T.innerHTML = K.map(q => `<button data-who="${esc(q)}" aria-label="${esc(nameOf(q))}" title="${esc(nameOf(q))}" style="${head(q, 'neutral')}"></button>`).join('') }
    [...T.children].forEach(b => { b.className = (b.dataset.who === who ? 'on ' : '') + (roomFor(b.dataset.who) ? 'up' : ''); b.setAttribute('aria-current', b.dataset.who === who) }); arrows();
    $('who').innerHTML = `<b>${esc(nameOf(who))}</b>${n ? P().RANK_TH[n - 1] + ' Lv.' + now.lv : 'ยังไม่มีการ์ด'}`; $('cnt').textContent = P().foundCount(me()).n + ' / 258';
    $('slots').innerHTML = [0, 1, 2].map(i => { const x = now.key[i], nm = x && P().JOBS[lineOf(x)].name; let h;
      if (x) h = i === n - 1 ? `<button class="j-card" data-take="1" aria-label="หยิบ ${nm} คืน" style="${classCard(x)}"></button><span class="j-back">กดเพื่อหยิบคืน</span>` : `<div class="j-card" role="img" aria-label="${nm}" style="${classCard(x)}"></div>`;
      else if (i === n && pv) h = `<div class="j-pit ${room ? 'go' : ''}"></div><div class="j-card j-ghost" style="${classCard(pv)}"></div>`;
      else if (i === n && room) h = `<div class="j-pit go"><span><b>วางการ์ดตรงนี้</b>${n ? 'เพื่อเลื่อนขั้นเป็น ' + P().RANK_TH[n] : 'เลือกจากกองด้านล่าง'}</span></div>`;
      else h = `<div class="j-pit"><span><b>ยังไม่เปิด</b>${i === n ? 'อาชีพต้องถึง Lv.10 ก่อน' : `วางใบที่ ${i} ก่อน`}</span></div>`;
      return `<div class="j-slot" style="left:${178 + i * 205}px"><em>${SLOT[i]}<small>การ์ดใบที่ ${i + 1}</small></em>${h}</div>` }).join('') + [0, 1].map(i => `<i class="j-join ${now.key[i + 1] || pv && i + 1 === n ? '' : 'off'}" style="left:${354.5 + i * 205}px"></i>`).join('');
    const full = now.lv >= 10; $('rank').innerHTML = n ? `<p><b class="r${n}">${P().RANK_TH[n - 1]}</b><span>${full ? 'Lv.10 เต็มแล้ว' + (now.jp ? ` · เก็บแต้มไว้ให้ใบต่อไป ${now.jp}` : '') : `Lv.${now.lv} / 10 · อีก ${now.need - now.jp} แต้ม`}</span></p><div class="j-bar"><i style="width:${full ? 100 : (now.lv - 1 + now.jp / now.need) / 9 * 100}%"></i></div>` : '';
    $('say').innerHTML = sayHtml(S, pv);
    $('big').className = 'j-big' + (pv ? ' try' : ''); $('big').innerHTML = `<div class="j-card" role="img" aria-label="${k ? jobName(k) : 'ยังไม่มีการ์ด'}" style="${k ? face(k) : `background:url(${DIR}back.webp) 0 0/100% 100%`}"></div>`; if (flip) { void $('big').offsetWidth; $('big').classList.add('flip') }
    const R = k ? roles(k) : [], U = k && P().JOBS[J[0]].cards[3];
    $('info').innerHTML = `<div class="j-face" style="${head(who, pv || n === 3 ? 'happy' : 'neutral')}"><b>${esc(k ? jobName(k) : nameOf(who))}</b></div><ul>${[0, 1, 2].map(i => k[i] ? `<li data-line="${k[i]}" data-slot="${i}" class="${pv && i === n ? 'new' : ''}"><i style="${orb(k[i])}"></i><span><b>${R[i]}</b>${SLOT[i]} ${P().JOBS[J[i]].name}</span></li>` : `<li class="no"><i style="background:#a98150"></i><span>${SLOT[i]}</span></li>`).join('')}</ul>${U ? `<div class="j-ult"><b>${esc(window.TacticsDecks?.COMBAT[U]?.name || '')}</b>${n === 3 && full ? 'ท่าสุดยอด พร้อมใช้' : 'ท่าสุดยอด ได้เมื่อ Master ถึง Lv.10'}</div>` : ''}`;
    $('info').dataset.job = k }

  /* pointing at the parts of the right page explains them in numbers, in the place of the sentence */
  /* v98.1802 · what a class card does in this very slot (js/flat-battle.js FLOW_TH) */
  const flowText = (l, i, fast) => { const t = window.FlatBattle?.FLOW_TH?.[l]?.[i]; return t ? ['เติมแรง 1 ขีดเมื่อ', `แรงครบ ${fast ? 1 : 2} ขีด การ์ดโจมตีใบถัดไป: `, 'ลูกเล่น: '][i] + t + (i ? '' : ` · เต็มทันทีเมื่อ${window.FlatBattle.GROUND_TH[l]}`) : '' };
  /* v98.1808 · the first card's way with items, the third one's way with move cards */
  const moreText = (l, i) => i === 1 ? ' · สนาม: ' + window.FlatBattle.FIELD_TH[l] : i ? ' · การ์ดเดินใบแรกของเทิร์น: ' + window.FlatBattle.STEP_TH[l] : ' · ท่าทีประจำใบแรก: ' + window.FlatBattle.STANCE_TH[l] + (x => x ? ' · ' + x : '')(window.FlatBattle.mixText($('info')?.dataset.job || '')) + ' · ' + window.FlatBattle.ITEM_TH[l] + ' (ได้แรง 1 ขีดด้วย · 3 ชิ้นแรกของศึก)';
  /* pointing at a card on the left page: what its class is worth outside a fight (the lead's cards only) */
  function craftText(t) { const sl = t.closest('#jobsUI .j-slot'), i = sl ? [...sl.parentNode.children].indexOf(sl) : -1, k = look().now.key[i]; if (!k || who !== 'hero') return ''; const l = lineOf(k), n = P().craftPoints(null, l); return `นอกสนามรบ: ${P().CRAFT_TH[l](n)}<small>การ์ดใบที่ 1, 2, 3 นับเป็น 3, 2, 1 แต้ม · ตอนนี้ ${P().JOBS[l].name} มี ${n} แต้ม</small>` }
  function explain(t) { const k = $('info')?.dataset.job; if (!k) return ''; const cf = craftText(t); if (cf) return cf; const J = P().linesOfKey(k), li = t.closest('[data-line]');
    if (li) { const l = lineOf(li.dataset.line), c = J.filter(x => x === l).length; const f = J.length > 1 && flowText(l, +li.dataset.slot, J[2] === 'rogue'); return f ? `${f}${moreText(l, +li.dataset.slot)}<small>${P().JOBS[l].tierText[c - 1]}</small>` : `${P().JOBS[l].tierText[c - 1]}<small>ความสามารถประจำคลาส ${P().JOBS[l].name} จากการ์ด ${c} ใบ</small>` }
    if (t.closest('.j-ult')) { const U = window.FlatBattle?.ultInfo?.(J), r = U?.rule, base = r ? r.dmg ? 'แรง ' + r.dmg : [r.aura?.heal && 'ฟื้น HP ' + r.aura.heal, r.aura?.guard && 'ป้องกัน ' + r.aura.guard].filter(Boolean).join(' · ') : ''; return U ? `ใช้ได้ครั้งเดียวต่อการต่อสู้ · ${base}<small>${U.adds.length ? U.adds.join(' · ') : 'การ์ดใบที่ 2 และ 3 จะเพิ่มผลให้ท่านี้'}</small>` : '' }
    if (t.closest('.j-big')) { const M = P().mixOf([...new Set(J)]), own = P().ownCard(J); return M ? `การ์ดประจำอาชีพ: ${esc(window.TacticsDecks?.COMBAT[own]?.name || '')}<small>${esc(P().traitText(M).replace(' → ', ' แล้วได้ '))}</small>` : '' } return '' }

  /* sparks: small elements moved by the browser itself (no canvas) */
  function burst(x, y, cols, n) { const fx = $('fx'); if (calm() || !fx) return;
    const bit = (css, frames, ms, ease) => { const e = document.createElement('i'); e.style.cssText = `left:${x}px;top:${y}px;${css}`; fx.append(e); e.animate(frames, { duration: ms, easing: ease, fill: 'forwards' }).onfinish = () => e.remove() };
    bit(`width:660px;height:660px;margin:-330px;border-radius:50%;border:5px solid ${cols[0]}`, [{ transform: 'scale(.05)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], 620, 'ease-out');
    for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = 70 + Math.random() * 300, r = 5 + Math.random() * 9, X = Math.cos(a) * v, Y = Math.sin(a) * v - 40;
      bit(`width:${r * .8}px;height:${r * 2}px;background:${cols[k % cols.length]};clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)`, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${X * .8}px,${Y * .8}px)`, opacity: 1, offset: .45 }, { transform: `translate(${X}px,${Y + 120}px)`, opacity: 0 }], 800 + Math.random() * 500, 'cubic-bezier(.1,.7,.5,1)') } }

  function place(x, b) {
    if (busy) return; const S = look(); if (P().placeWhy(S.p, lineOf(x))) { hov = x; const c = b.firstChild; c.classList.add('j-shake'); setTimeout(() => c.classList.remove('j-shake'), 400); draw(); return }
    busy = 1; hov = null; const left = 178 + S.n * 205, B = box, f = document.createElement('div'); f.className = 'j-card j-fly'; f.style.cssText = classCard(x) + `;left:${b.offsetLeft}px;top:520px;width:158px;height:232px`; $('pg').append(f);
    const end = () => { busy = 0; f.remove(); const had = P().foundAll(S.p), r = P().placeCard(S.p, lineOf(x)); if (r) keep(); if (box !== B) return; hand(); draw(1); if (!r) return; burst(left + 90, 352, [CO[x], '#ffe9b6'], 34); burst(1015, 400, [...r.key].map(q => CO[q]).concat('#ffcf3f'), 90); window.StoryToast?.((!had.has(r.key) ? 'ค้นพบอาชีพใหม่: ' : 'เปลี่ยนอาชีพเป็น ') + P().className(S.p), 'quest'); $('hand').querySelector(`[data-k=${x}]`)?.focus({ preventScroll: true }) };
    calm() ? end() : f.animate([{}, { left: left - 10 + 'px', top: '190px', width: '200px', height: '294px', transform: 'rotate(-6deg)', offset: .75 }, { left: left + 'px', top: '220px', width: '180px', height: '264px' }], { duration: 430, easing: 'cubic-bezier(.3,.1,.3,1)' }).onfinish = end }
  function take() { if (busy) return; const p = me(); if (!P().takeCard(p)) return; keep(); hov = null; hand(); draw(1) }
  function album() { const f = P().foundAll(me()), all = [tab, ...[...L].flatMap(b => [tab + b, ...[...L].map(c => tab + b + c)])];
    $('tabs').innerHTML = [...L].map(x => `<button data-t="${x}" class="${x === tab ? 'on' : ''}">${P().JOBS[lineOf(x)].name}</button>`).join('');
    $('grid').innerHTML = all.map(k => `<div class="j-card ${f.has(k) ? '' : 'dark'}" role="img" title="${jobName(k)}${f.has(k) ? '' : ' · ยังไม่เคยเป็น'}" aria-label="${jobName(k)}" style="${face(k)}"></div>`).join('') }
  const fit = () => { if (!box) return; const z = Math.min(innerWidth / 1600, innerHeight / 900); $('st').style.transform = `scale(${z}) translate(-50%,-50%)` };
  function close() { removeEventListener('keydown', key, true); removeEventListener('resize', fit); key = null; box?.remove(); box = null; busy = 0; hov = null; tip = '' }

  function open(id, person) {
    if (!P() || !G()) return; close(); if (!document.getElementById('jobsCss')) { const e = document.createElement('style'); e.id = 'jobsCss'; e.textContent = CSS; document.head.append(e) }
    who = typeof person === 'string' && P().teamKeys(G()).includes(person) ? person : 'hero'; box = document.createElement('div'); box.id = 'jobsUI'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'สมุดอาชีพ');
    box.innerHTML = `<div class="j-st"><div class="ju-pn"></div><div class="j-pg"><button class="j-arr j-al" aria-label="เลื่อนไปทางซ้าย"></button><div class="j-team"></div><button class="j-arr j-ar" aria-label="เลื่อนไปทางขวา"></button><p class="j-who"></p><button class="j-album"><i></i>สมุดสะสม <span class="j-cnt"></span></button><button class="j-x" title="ปิด (Esc)" aria-label="ปิด"></button>
<div class="j-slots"></div><div class="j-rank"></div><i class="j-join eq"></i><p class="j-say" aria-live="polite"></p><div class="j-big"></div><div class="j-info"></div><div class="j-hand"></div></div>
<div class="j-alb"><h2>สมุดสะสมการ์ดอาชีพ</h2><div class="j-tabs"></div><button class="j-shut">กลับไปที่สมุด</button><div class="j-grid"></div></div><div class="j-fx" aria-hidden="true"></div></div>`;
    document.body.append(box); fit(); addEventListener('resize', fit); hand(); draw(1); const now = P().jobNow(me()).key; if (now) new Image().src = DIR + 'master-' + now[0] + '.webp'; new Image().src = DIR + 'veteran.webp';
    $('team').querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    $('team').onscroll = arrows; $('team').addEventListener('wheel', e => { e.preventDefault(); $('team').scrollBy({ left: Math.sign(e.deltaY || e.deltaX) * 168 }) }, { passive: false });
    box.onclick = e => { const t = e.target, q = s => t.closest(s); let b;
      if (t === box || q('.j-x')) return close(); if (q('.j-al')) return $('team').scrollBy({ left: -504 }); if (q('.j-ar')) return $('team').scrollBy({ left: 504 });
      if (b = q('[data-who]')) { if (busy) return; who = b.dataset.who; hov = null; tip = ''; b.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); hand(); return draw(1) }
      if (q('[data-take]')) return take(); if (b = q('[data-k]')) return place(b.dataset.k, b);
      if (q('.j-album')) { tab = P().jobNow(me()).key[0] || 'W'; album(); $('alb').classList.add('on'); return $('shut').focus() } if (q('.j-shut')) return $('alb').classList.remove('on'); if (b = q('[data-t]')) { tab = b.dataset.t; album() } };
    box.onpointerover = e => { if (busy) return; const k = e.target.closest('.j-hand [data-k]')?.dataset.k || null, x = k ? '' : explain(e.target), moved = k !== hov, was = hov; if (!moved && x === tip) return; hov = k; tip = x;
      if (moved && look().n < 3 && (k && !shut(k) || was && !shut(was))) draw(); else $('say').innerHTML = sayHtml(look(), null) };
    box.addEventListener('focusin', e => { const b = e.target.closest('.j-hand [data-k]'); if (b && !busy && b.matches(':focus-visible')) { hov = b.dataset.k; draw() } });
    addEventListener('keydown', key = e => { if (!box?.isConnected) return close(); if (e.key !== 'Escape') return; e.preventDefault(); e.stopPropagation(); if ($('alb').classList.contains('on')) $('alb').classList.remove('on'); else close() }, true) }
  window.JobsUI = { open, close };
})();
