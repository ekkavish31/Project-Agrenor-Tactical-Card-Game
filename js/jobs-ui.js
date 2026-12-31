/* v98.1416 · หน้าอาชีพแบบ VA (TODO §60 U2) — ภาพตัวอย่าง docs/mockups/ui-character-job-codex.html
   JobsUI.open() · การ์ดอาชีพปัจจุบัน + รายการอาชีพ + รายละเอียด · "เลือกก่อนแล้วกดปุ่ม" เปลี่ยนอาชีพ · กฎ: js/progression.js (JOBS · setJob · addMix · jobTier)
   v98.1675 · สายหลัก + ผสมได้อีก 2 สาย · บอกว่าอยู่ทางไหน (Expert สายเดียว · ผสม 2 · ผสม 3) และขั้น Basic / Advance / Expert ของแต่ละสาย
   v98.1681 · แผนผังเส้นทาง: เลือกสายจากแท่น แล้วเห็นทางไปต่อทั้งสามแบบ (เก่งสายเดียว · ผสม 2 · ผสม 3) · ทางที่ยังไม่เคยเดินขึ้น ??? พร้อมเงื่อนไข · ปุ่มเดียวใส่ทั้งเส้นทาง (Progression.wearPath)
   v98.1780 · ทุกคนในทีมมีอาชีพ: แถบคนด้านบนเลือกว่ากำลังดูของใคร (Progression.personOf) · สายที่เขายังไม่ยอมเป็นขึ้นคำพูดของเขา · สายที่ถึงเลเวลแล้วแต่ยังไม่ได้เลื่อนขั้นบอกเควสและที่ไป · คลาส CSS ขึ้นต้น ju- กันชนกับ CSS ของเกม · DOM/CSS ล้วน
   v98.1781 · จัดหน้าใหม่ (เจ้าของสั่ง 31 ธ.ค. 2026): แผนผังต้นไม้กลายเป็น 3 ช่องอ่านจากบนลงล่าง — ทางของสาย Lv.1–9 · ผสมสาย (กดใส่ กดออก) · ผลที่ได้กับปุ่มเปลี่ยน · ใต้แท่นบอกสิ่งเดียวที่ควรทำต่อ
   v98.1783 · แท่นแสดงเส้นทางที่กำลังลอง (แสงวิ่งจากทุกสายที่เลือกก่อนกดเปลี่ยนจริง) · ลูกเล่นตอนกดและตอนชี้อยู่ใน js/jobs-fx.js */
(function () {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MODN = { power: 'การ์ดอาวุธ', spell: 'การ์ดธาตุ', armor: 'เกราะ', hp: 'HP', crit: 'คริติคอล' };
  const ORDER = ['warrior', 'ranger', 'mage', 'cleric', 'rogue', 'guardian', 'adventurer'];
  let who = 'hero';   /* whose lines the page shows */
  let sel = null, picks = [], tier = 0, fresh = '';   /* sel = the line shown (the main one of the path) · picks = the lines mixed into it · tier = which form of a single line the panel explains · fresh = a mix just found */
  const G0 = () => { try { return typeof s !== 'undefined' ? s : window.WorldState?.game?.() } catch (e) { return window.WorldState?.game?.() } };
  const G = () => { const g = G0(), P = window.Progression; if (!g || who === 'hero' || !P?.personOf) return g; if (!P.teamKeys(g).includes(who)) { who = 'hero'; return g } return P.personOf(g, who) || g };
  const woman = () => { try { return window.HeroVariant?.get?.() === 'female' } catch (e) { return false } };
  const nameOf = (g, key) => { const v = g.village; return key === 'hero' ? v.heroName || (woman() ? 'น้องสาว' : 'พี่ชาย') : key === 'sib' ? v.siblingName || (woman() ? 'พี่ชาย' : 'น้องสาว') : [...(v.party || []), ...(v.bench || [])].find(m => m.key === key)?.name || key };
  const faceOf = key => 'assets/portraits/' + (key === 'hero' || key === 'sib' ? 'hero-' + ((key === 'hero') === woman() ? 'female' : 'male') : key) + '-neutral.webp';
  /* everyone of the team, with the class worn now and a mark when a line waits for its promotion */
  function teamHtml(P, g0) {
    const K = P.teamKeys(g0); if (K.length < 2) return '';
    return `<div class="ju-team" role="tablist" aria-label="เลือกคนในทีม">${K.map(k => { const p = P.personOf(g0, k), up = ORDER.some(id => P.JOBS[id].titles && P.promotion(p, id)); return `<button class="ju-who ${k === who ? 'on' : ''}" role="tab" aria-selected="${k === who}" data-who="${esc(k)}"><img src="${faceOf(k)}" alt=""><span><b>${esc(nameOf(g0, k))}</b><small>${esc(P.className(p))}</small></span>${up ? '<i title="พร้อมเลื่อนขั้น">⬆</i>' : ''}</button>` }).join('')}</div>`;
  }
  function modChips(m) {
    const e = Object.entries(m || {}); if (!e.length) return '<span class="ju-muted">ไม่มี</span>';
    return e.map(([k, v]) => `<span class="ju-chip ${v > 0 ? 'up' : 'dn'}">${MODN[k] || k} <b>${v > 0 ? '+' : '−'}${k === 'crit' ? Math.round(Math.abs(v) * 100) + '%' : Math.abs(v)}</b></span>`).join('') }
  function css() {
    if (document.getElementById('jobsCss')) return; const e = document.createElement('style'); e.id = 'jobsCss';
    e.textContent = `#jobsUI{position:fixed;inset:0;z-index:2050;display:grid;place-items:center;background:#05080dcc;font:15px/1.5 AgThai,VillageThai,"Noto Sans Thai",system-ui,sans-serif;color:#493019}
#jobsUI *{box-sizing:border-box}
#jobsUI .ju-pn{position:relative;width:min(1000px,calc(100vw - 16px));max-height:calc(100dvh - 12px);overflow:auto;padding:12px 14px 10px;border:34px solid transparent;border-image:url(assets/ui/va-frame.webp) 128 fill/34px/0 stretch;filter:drop-shadow(0 14px 26px #000a)}
#jobsUI .ju-rib{display:flex;justify-content:center;margin:-6px 0 8px}#jobsUI .ju-rib b{min-width:240px;text-align:center;padding:9px 46px 12px;background:url(assets/ui/va-ribbon.webp) center/100% 100% no-repeat;color:#fff3d6;font-size:21px;text-shadow:0 2px 2px #4a1208}
#jobsUI .ju-x:hover{transform:scale(1.12)}
#jobsUI .ju-x{position:absolute;right:0;top:-6px;width:40px;height:40px;min-height:0;padding:0;margin:0;border:0;border-radius:0;font-size:0;color:transparent;background:url(assets/ui/close-x.webp) center/contain no-repeat;box-shadow:none;cursor:pointer;filter:drop-shadow(0 1px 2px #0008);transition:transform .12s}
#jobsUI .ju-pn{width:min(1260px,calc(100vw - 16px))}
#jobsUI .ju-team{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}#jobsUI .ju-who{position:relative;display:flex;align-items:center;gap:8px;min-height:0;margin:0;padding:3px 14px 3px 3px;border:0;border-radius:99px;background:#fff5d5aa;box-shadow:inset 0 0 0 1.5px #b79a68;color:#3a2412;font:inherit;text-align:left;cursor:pointer}#jobsUI .ju-who:hover{background:#fff3cf}#jobsUI .ju-who.on{background:#ffe9a8;box-shadow:inset 0 0 0 2.5px #a8331f}#jobsUI .ju-who:focus-visible{outline:2px solid #7a3b1d;outline-offset:2px}#jobsUI .ju-who img{width:42px;height:42px;border-radius:50%;object-fit:cover;object-position:50% 12%;background:#5a4630}#jobsUI .ju-who b,#jobsUI .ju-who small{display:block;line-height:1.25;white-space:nowrap}#jobsUI .ju-who b{font-size:14.5px}#jobsUI .ju-who small{font-size:12.5px;color:#765a36}#jobsUI .ju-who i{font-style:normal;color:#a8331f;font-size:16px}
#jobsUI .ju-body{display:grid;grid-template-columns:minmax(0,.96fr) minmax(0,1fr);gap:14px;min-height:min(650px,calc(100dvh - 250px))}
#jobsUI .ju-right{display:grid;grid-template-rows:auto auto 1fr;gap:10px;min-width:0}#jobsUI .ju-now{flex:1}#jobsUI .ju-det{align-content:start}
#jobsUI .ju-box{border-radius:12px;background:#fff8e2aa;box-shadow:inset 0 0 0 1px #a5804b88,0 2px 5px #5a3a1418;padding:10px 14px}#jobsUI .ju-box>.ju-hd{display:flex;align-items:center;gap:10px}#jobsUI .ju-box h3{margin:0;font-size:18px;line-height:1.3;color:#4a2c10}
#jobsUI .ju-road .ju-hd .ju-medal{width:46px;height:46px}#jobsUI .ju-road h3{font-size:21px}#jobsUI .ju-lv{text-align:right;font-size:13px;color:#765a36;line-height:1.3}#jobsUI .ju-lv b{display:block;font-size:21px;color:var(--c)}
#jobsUI .ju-track{position:relative;height:106px;margin-top:4px}
#jobsUI .ju-rail{position:absolute;left:9%;width:82%;top:31px;height:10px;border-radius:9px;background:#5a3c1a2b;box-shadow:inset 0 1px 2px #5a3c1a66}#jobsUI .ju-rail i{display:block;height:100%;border-radius:9px;background:linear-gradient(#fff6 0,#fff0 55%),var(--c)}
#jobsUI .ju-dot{position:absolute;top:36px;transform:translate(-50%,-50%);display:grid;place-items:center;width:20px;height:20px;border-radius:50%;font:700 11.5px/1 inherit;font-style:normal;background:#eadbb8;box-shadow:0 0 0 1.5px #b79a68;color:#765a36}#jobsUI .ju-dot.ok{background:var(--c);box-shadow:0 0 0 1.5px #fff3cf,0 0 0 3px #7a4a12;color:#fff}
#jobsUI .ju-dot.card{width:22px;height:29px;border-radius:5px}
#jobsUI .ju-form{--n:62px;position:absolute;top:5px;transform:translateX(-50%);display:grid;justify-items:center;width:132px;min-height:0;margin:0;padding:0 0 3px;border:0;border-radius:12px;background:none;box-shadow:none;color:#3a2412;font:inherit;line-height:1.25;text-align:center;cursor:pointer}#jobsUI .ju-form b{margin-top:4px;font-size:15px;white-space:nowrap}#jobsUI .ju-form small{font-size:12.5px;color:#765a36;white-space:nowrap}
#jobsUI .ju-form:hover .ju-orb,#jobsUI .ju-mixin:hover .ju-medal{filter:brightness(1.1) drop-shadow(0 0 5px #ffc947)}#jobsUI .ju-form.sel b{padding:0 10px;border-radius:99px;background:#7a3b1d;color:#fff3d6}#jobsUI .ju-form.on small{color:#8f2417;font-weight:700}#jobsUI .ju-form.on .ju-orb{box-shadow:0 0 0 3px #ffc947,0 0 0 5px #7a4a12}#jobsUI .ju-form.ready small{color:#94500a;font-weight:700}#jobsUI .ju-form.ready .ju-orb.q{animation:juReady 1.3s ease-in-out infinite alternate}
#jobsUI :is(.ju-form,.ju-mixin):focus-visible{outline:2px solid #7a3b1d;outline-offset:2px}
#jobsUI .ju-mixer .ju-hd{justify-content:space-between}#jobsUI .ju-slots{display:flex;align-items:center;gap:6px;font-size:13px;color:#765a36}#jobsUI .ju-slots i{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;border:2px dashed #b79a68;font:700 15px/1 inherit;font-style:normal;opacity:.75}#jobsUI .ju-slots i.free{border-color:#5f8f3a;color:#3f6f22;opacity:1}#jobsUI .ju-slots i.full{border:0;opacity:1}#jobsUI .ju-slots img{width:32px;height:32px}#jobsUI .ju-slots small{font-size:13px;margin-right:8px}
#jobsUI .ju-mixes{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:8px}
#jobsUI .ju-mixin{position:relative;display:grid;justify-items:center;min-width:0;min-height:0;margin:0;align-content:start;padding:7px 4px 6px;border:0;border-radius:10px;background:#fff3cf99;box-shadow:inset 0 0 0 1.5px #c9ad78;color:#3a2412;font:inherit;line-height:1.3;text-align:center;cursor:pointer}#jobsUI .ju-mixin .ju-medal{width:46px;height:46px}#jobsUI .ju-mixin b{font-size:14.5px}#jobsUI .ju-mixin small{font-size:12.5px;color:#765a36}#jobsUI .ju-mixin em{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-style:normal;font-size:12.5px;color:#94500a}
#jobsUI .ju-mixin:hover{background:#fff3cf}#jobsUI .ju-mixin.ok small{color:#3f6f22;font-weight:700}#jobsUI .ju-mixin.low .ju-medal{filter:grayscale(.6)}#jobsUI .ju-mixin.shut{background:#dccfb066}#jobsUI .ju-mixin.shut .ju-medal{filter:grayscale(1) brightness(.8)}#jobsUI .ju-mixin.shut b{color:#6f5f49}#jobsUI .ju-mixin.ready{box-shadow:inset 0 0 0 2px #d9962a,0 0 0 3px #ffc94755}#jobsUI .ju-mixin.in{background:#ffe9a8;box-shadow:inset 0 0 0 2.5px #a8331f}#jobsUI .ju-mixin.in em{color:#8f2417;font-weight:700}
#jobsUI .ju-say{padding:6px 12px;border-radius:8px;background:#e8d9b5;font-size:14.5px}
#jobsUI .ju-diff{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;font-size:13.5px;color:#6b4c2b}
#jobsUI .ju-up,#jobsUI .ju-goal{display:grid;margin-top:8px;padding:8px 12px;border-radius:8px;font-size:14px;line-height:1.45}#jobsUI .ju-up{background:#ffe9a8;box-shadow:inset 0 0 0 1.5px #b9761c}#jobsUI .ju-goal{background:#f3e3bb}#jobsUI .ju-up b,#jobsUI .ju-goal b{font-size:15.5px}
#jobsUI .ju-sub{display:grid;justify-items:center;line-height:1.1}#jobsUI .ju-ln .ju-sub .ju-medal{width:32px;height:32px}
#jobsUI .ju-left{display:flex;flex-direction:column;gap:8px;min-width:0}
#jobsUI .ju-stage{position:relative;aspect-ratio:1240/1060;border-radius:12px;overflow:hidden;border:3px solid #7a5526;box-shadow:inset 0 0 0 2px #e3bd6a,inset 0 0 60px #120a18cc,0 3px 10px #0005;background:radial-gradient(75% 60% at 50% 46%,#7f8fb0 0,#4c5a80 45%,#241f3c 100%)}
#jobsUI .ju-scene{position:absolute;inset:0;transform:scale(.94);transform-origin:50% 100%}#jobsUI .ju-scene>img.bg{position:absolute;inset:0;width:100%;height:100%}
#jobsUI .ju-stage svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
#jobsUI .ju-stage svg{--k:.5}#jobsUI .ju-stage svg.p2{--k:.75}#jobsUI .ju-stage svg.p3{--k:1}
#jobsUI .ju-stage svg :is(.spill,.fall,.wide,.mid,.plate,.pool,.ring,.col,.veil,.mote){mix-blend-mode:screen}#jobsUI .ju-stage svg .spill{filter:blur(10px);opacity:calc(var(--k)*.62)}
#jobsUI .ju-stage svg .fall{filter:blur(13px);opacity:calc(var(--k)*.5)}#jobsUI .ju-stage svg .wide{filter:blur(9px);opacity:calc(.35 + var(--k)*.55)}#jobsUI .ju-stage svg .mid{filter:blur(2.5px);opacity:.9}#jobsUI .ju-stage svg .core{fill:#fffdf2;filter:blur(.7px)}
#jobsUI .ju-stage svg .run{fill:none;stroke:#fff;stroke-width:9;stroke-linecap:round;stroke-dasharray:1 58;filter:blur(1.5px);animation:juRun 1.5s linear infinite}#jobsUI .ju-stage svg .tip{fill:#fffdf2;filter:blur(3px)}
#jobsUI .ju-stage svg .plate{opacity:calc(.2 + var(--k)*.8)}#jobsUI .ju-stage svg .ring{fill:none;stroke-width:14;filter:blur(6px);opacity:calc(.3 + var(--k)*.7)}#jobsUI .ju-stage svg .rim{fill:none;stroke:#fffbe6;stroke-width:calc(1.5px + var(--k)*3px)}
#jobsUI .ju-stage svg .col{opacity:var(--k);filter:blur(5px);animation:juBreath 2.6s ease-in-out infinite alternate}#jobsUI .ju-stage svg .pool{opacity:calc(.45 + var(--k)*.5)}#jobsUI .ju-stage svg .veil{opacity:calc(.2 + var(--k)*.35);animation:juBreath 3.2s ease-in-out infinite alternate}#jobsUI .ju-stage svg.front .veil{opacity:calc(.1 + var(--k)*.2)}
#jobsUI .ju-stage svg .mote{animation:juMote 3.4s linear infinite}@keyframes juRun{to{stroke-dashoffset:-59}}@keyframes juBreath{from{filter:blur(5px) brightness(.8)}to{filter:blur(5px) brightness(1.15)}}@keyframes juMote{0%{transform:none;opacity:0}15%{opacity:1}100%{transform:translateY(-150px);opacity:0}}
@keyframes juBob{from{transform:none}to{transform:translateY(-2.5%)}}
#jobsUI .ju-line{position:absolute;padding:0;margin:0;min-height:0;border:0;border-radius:0;background:none!important;box-shadow:none!important;cursor:pointer;transform:none}#jobsUI .ju-line img{display:block;width:100%;transition:filter .15s}
#jobsUI .ju-line:hover img{filter:brightness(1.18) drop-shadow(0 0 6px #ffe9a0)}#jobsUI .ju-line.off img{filter:brightness(.72) saturate(.75)}#jobsUI .ju-line.lock img{filter:grayscale(1) brightness(.5)}
#jobsUI .ju-line.worn img{filter:drop-shadow(0 0 7px #ffdf7a) drop-shadow(0 0 16px #ffb93a99);animation:juBob 1.6s ease-in-out infinite alternate}#jobsUI .ju-line.sel img{filter:brightness(1.1) drop-shadow(0 0 2px #fff) drop-shadow(0 0 6px #fff)}
#jobsUI .ju-line:focus-visible{outline:2px solid #ffe9a0;outline-offset:2px}
#jobsUI .ju-tag{position:absolute;transform:translate(-50%,0);padding:1px 9px 2px;border-radius:999px;background:#2a1c10e6;border:1px solid #d9a441;color:#fff3d6;font-size:13.3px;line-height:1.35;white-space:nowrap;pointer-events:none;text-shadow:0 1px 1px #000}#jobsUI .ju-tag.worn{background:linear-gradient(#a8331f,#7a1f12);border-color:#ffe29a}#jobsUI .ju-tag.lock{opacity:.7}#jobsUI .ju-tag b{color:#ffe29a}
#jobsUI .ju-hero{position:absolute;height:55%;transform:translate(-50%,-81.7%);pointer-events:none;filter:drop-shadow(0 5px 3px #0007)}
#jobsUI .ju-name{position:absolute;left:50%;top:.8%;transform:translateX(-50%);text-align:center;white-space:nowrap;z-index:2;pointer-events:none}#jobsUI .ju-name b{display:block;min-width:270px;padding:8px 52px 13px;background:url(assets/ui/va-ribbon.webp) center/100% 100% no-repeat;color:#fff3d6;font-size:24px;line-height:1.35;text-shadow:0 2px 2px #4a1208}
#jobsUI .ju-row{display:flex;gap:10px;align-items:center}#jobsUI .ju-grow{flex:1;min-width:0}
#jobsUI .ju-medal{flex:none;width:66px;height:66px;filter:drop-shadow(0 2px 3px #0006)}
#jobsUI .ju-bar{height:9px;border-radius:5px;background:#5a3c1a33;border:1px solid #8b6a3a77;overflow:hidden}#jobsUI .ju-bar i{display:block;height:100%;background:var(--c,#d49a30)}
#jobsUI .ju-muted{color:#765a36;font-size:13px;line-height:1.4}
#jobsUI .ju-chip{display:inline-flex;gap:6px;align-items:baseline;margin:2px 4px 2px 0;padding:2px 9px;border-radius:999px;border:1px solid #ad874d;background:linear-gradient(#fff3d6,#ead5aa);font-size:13px}#jobsUI .ju-chip b{color:#3e2913;font-size:14.5px}#jobsUI .ju-chip.up b{color:#2f6a22}#jobsUI .ju-chip.dn b{color:#9b3a1c}
#jobsUI .ju-cc{display:flex;gap:10px;padding:6px;border:1px solid #ad874d;border-radius:8px;background:#fff5d5aa}#jobsUI .ju-cc.off{opacity:.55}#jobsUI .ju-cc.off img{filter:grayscale(1)}
#jobsUI .ju-cc img{flex:none;width:50px;height:50px;object-fit:cover;border-radius:6px;border:2px solid #6b4a1e}#jobsUI .ju-cc h5{margin:0;font-size:14.5px}#jobsUI .ju-cc p{margin:1px 0 0;font-size:12.5px;line-height:1.35;color:#765a36}
#jobsUI .ju-count{position:absolute;right:62px;top:4px;display:flex;align-items:center;gap:10px;font-size:14px}#jobsUI .ju-count b{font-size:18px}#jobsUI .ju-count .ju-bar{width:130px}
#jobsUI .ju-hint{margin:0;font-size:13.5px;line-height:1.45;color:#6b4c2b}
#jobsUI .ju-orb{position:relative;flex:none;display:grid;place-items:center;width:var(--n);height:var(--n);border-radius:50%;background:radial-gradient(circle at 40% 32%,#fff6d8,#e2bf75);box-shadow:inset 0 0 0 2px #7a4a12,inset 0 0 0 4px #ffe9a8}
#jobsUI .ju-orb img{position:absolute;width:58%;left:21%;top:21%;filter:drop-shadow(0 1px 1px #0007)}#jobsUI .ju-orb.k1 img{width:112%;left:-6%;top:-6%}#jobsUI .ju-orb.k2 img:nth-child(1){left:3%;top:10%}#jobsUI .ju-orb.k2 img:nth-child(2){left:39%;top:32%}#jobsUI .ju-orb.k3 img{width:52%}#jobsUI .ju-orb.k3 img:nth-child(1){left:24%;top:2%}#jobsUI .ju-orb.k3 img:nth-child(2){left:1%;top:42%}#jobsUI .ju-orb.k3 img:nth-child(3){left:47%;top:42%}
#jobsUI .ju-orb.q{background:radial-gradient(circle at 40% 32%,#6d6a86,#2b2740);box-shadow:inset 0 0 0 2px #1d1930,inset 0 0 0 4px #8d86a8;color:#e9e2ff;font-size:24px;font-weight:700}@keyframes juReady{to{box-shadow:inset 0 0 0 2px #7a4a12,inset 0 0 0 4px #ffe9a8,0 0 0 7px #ffc94755}}
#jobsUI .ju-det{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 16px;align-items:start;padding:12px 14px}#jobsUI .ju-det .tt{display:flex;align-items:center;gap:12px}#jobsUI .ju-det .ju-orb{--n:58px}#jobsUI .ju-det .tt b{font-size:21px;line-height:1.3}#jobsUI .ju-det .go{display:grid;gap:6px;justify-items:stretch}#jobsUI .ju-det .full{grid-column:1/-1}
#jobsUI .ju-gain{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}#jobsUI .ju-gain:not(.two) .ju-cc{flex-direction:column;gap:4px;padding:8px 4px;text-align:center}#jobsUI .ju-gain:not(.two) h5{line-height:1.3}#jobsUI .ju-gain.two{grid-template-columns:1fr 1fr}#jobsUI .ju-qq{flex:none;display:grid;place-items:center;width:50px;height:50px;border-radius:6px;background:#3a3550;box-shadow:inset 0 0 0 2px #8d86a8;color:#e9e2ff;font-size:22px;font-weight:700}#jobsUI .ju-gain .ju-cc{align-items:center;gap:8px}
#jobsUI .ju-trait{flex:none;display:grid;place-items:center;width:50px;height:50px;border-radius:50%;box-shadow:inset 0 0 0 2px #6b4a1e;background:radial-gradient(#fff3c0,#d49a30);font-size:24px;color:#5a2c0c}
#jobsUI .ju-ln{display:flex;align-items:center;gap:10px;font-size:14px;line-height:1.35}#jobsUI .ju-ln .ju-medal{width:44px;height:44px}#jobsUI .ju-ln .ju-bar{margin:3px 0}#jobsUI .ju-ln em{font-style:normal;padding:0 8px;border-radius:99px;background:#8f2417;color:#fff3d6;font-size:12px}
#jobsUI .ju-need{display:flex;flex-wrap:wrap;gap:6px}#jobsUI .ju-need span{display:inline-flex;align-items:center;gap:6px;padding:2px 12px 2px 4px;border-radius:99px;background:#f0dcb0;box-shadow:inset 0 0 0 1.5px #b79a68;font-size:13.5px}#jobsUI .ju-need span.ok{background:#dcebc0;box-shadow:inset 0 0 0 1.5px #5f8f3a}#jobsUI .ju-need img{width:28px;height:28px}
#jobsUI .ju-orb.new{animation:juNew .9s cubic-bezier(.2,.9,.3,1.3) both}@keyframes juNew{0%{transform:rotateY(180deg) scale(.6);filter:brightness(3)}60%{transform:rotateY(0) scale(1.25);filter:brightness(1.8)}100%{transform:none;filter:none}}
#jobsUI .ju-btn{border:8px solid transparent;border-image:url(assets/ui/battle-btn.webp) 14 fill/8px stretch;background:none;color:#fff3d6;font:700 15px/1.3 inherit;padding:6px 16px;cursor:pointer;text-shadow:0 1px 2px #000a}
#jobsUI .ju-btn.hot{border-image-source:url(assets/ui/battle-btn-hot.webp);color:#3a2408;text-shadow:0 1px #fff7}#jobsUI .ju-btn:disabled{opacity:.5;cursor:default}
/* v98.1783 · alive: colour of the line, light, lean, shine */
#jobsUI .ju-scene{transform:translate(var(--px,0),var(--py,0)) scale(.97);transition:transform .25s ease-out}#jobsUI .ju-hero{margin-left:var(--hx,0);transition:margin .25s ease-out}
#jobsUI .ju-stage.try .ju-name b{filter:saturate(.35) brightness(1.05)}#jobsUI .ju-try{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);padding:2px 16px;border-radius:99px;background:#1a1330d9;color:#ffe9a8;font-size:14px;white-space:nowrap;pointer-events:none}#jobsUI .ju-stage.try svg .core{opacity:.55}#jobsUI .ju-stage.try svg .run{stroke-dasharray:14 45}
#jobsUI .ju-line{transition:transform .18s cubic-bezier(.2,.9,.3,1.4)}#jobsUI .ju-line:hover{transform:translateY(-7%) scale(1.09)}#jobsUI .ju-line:active{transform:scale(.95)}#jobsUI .ju-line::before{content:"";position:absolute;left:-15%;right:-15%;bottom:-16%;height:42%;border-radius:50%;background:radial-gradient(closest-side,var(--c),#0000);opacity:0;transition:opacity .18s;mix-blend-mode:screen}#jobsUI .ju-line:hover::before{opacity:.95}#jobsUI .ju-line.lock::before{display:none}#jobsUI .ju-line img{position:relative}#jobsUI .ju-line:hover img{filter:brightness(1.2) drop-shadow(0 0 4px #fff) drop-shadow(0 0 12px var(--c))}#jobsUI .ju-line.lock:hover img{filter:grayscale(1) brightness(.7)}
#jobsUI .ju-road{position:relative;overflow:hidden;background:linear-gradient(100deg,#fff8e2cc 30%,color-mix(in srgb,var(--c) 26%,#fff3d6))}#jobsUI .ju-road>*{position:relative}#jobsUI .ju-road>.ju-wm{position:absolute;right:-34px;top:-46px;width:200px;height:200px;opacity:.16}@keyframes juSpin{to{transform:rotate(1turn)}}
#jobsUI .ju-rail i{position:relative;overflow:hidden}#jobsUI .ju-rail i::after{content:"";position:absolute;inset:0;width:60px;background:linear-gradient(90deg,#fff0,#fffc,#fff0);animation:juFlow 2.4s linear infinite}@keyframes juFlow{from{transform:translateX(-60px)}to{transform:translateX(560px)}}
#jobsUI .ju-road.play .ju-rail i{animation:juFill .8s cubic-bezier(.3,.8,.3,1) both}@keyframes juFill{from{width:0}}#jobsUI .ju-road.play .ju-dot{animation:juDot .34s cubic-bezier(.2,.9,.3,1.5) calc(var(--i)*75ms) both}@keyframes juDot{from{transform:translate(-50%,-50%) scale(0)}}
#jobsUI .ju-dot.now::after{content:"";position:absolute;inset:-5px;border-radius:inherit;border:2px solid var(--c);animation:juPing 1.6s ease-out infinite}@keyframes juPing{to{transform:scale(1.7);opacity:0}}
#jobsUI :is(.ju-form .ju-orb,.ju-mixin){transform:perspective(420px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) scale(var(--s,1));transition:transform .14s ease-out,background .15s,box-shadow .15s}#jobsUI .ju-form:hover .ju-orb{--s:1.12}#jobsUI .ju-mixin:hover{--s:1.05;z-index:1;box-shadow:inset 0 0 0 2px var(--c),0 8px 18px #3a1c0855,0 0 16px color-mix(in srgb,var(--c) 55%,#0000)}#jobsUI .ju-mixin:active{--s:.95}
#jobsUI .ju-mixin{overflow:hidden}#jobsUI .ju-mixin::after,#jobsUI .ju-btn.hot:not(:disabled)::after{content:"";position:absolute;top:-20%;bottom:-20%;left:-60%;width:38%;background:linear-gradient(100deg,#fff0,#fff9,#fff0);transform:skewX(-18deg);pointer-events:none}#jobsUI .ju-mixin:hover::after{left:130%;transition:left .55s ease-out}#jobsUI .ju-mixin.shut::after{display:none}
#jobsUI .ju-mixin .ju-medal{transition:transform .3s cubic-bezier(.2,.9,.3,1.4),filter .2s}#jobsUI .ju-mixin:hover .ju-medal{transform:scale(1.18) rotate(-12deg);filter:drop-shadow(0 0 7px var(--c))}#jobsUI .ju-mixin.shut:hover .ju-medal{transform:none;filter:grayscale(1) brightness(.9)}
#jobsUI .ju-mixin.in{background:linear-gradient(#fff3cf,color-mix(in srgb,var(--c) 38%,#ffe9a8));box-shadow:inset 0 0 0 2.5px var(--c),0 0 14px color-mix(in srgb,var(--c) 60%,#0000)}#jobsUI .ju-mixin.ready::before{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 2px #ffc947,inset 0 0 14px #ffb93acc;opacity:.25;pointer-events:none;will-change:opacity;animation:juCall 1.5s ease-in-out infinite alternate}@keyframes juCall{to{opacity:1}}
#jobsUI .ju-who{transition:transform .16s,background .16s}#jobsUI .ju-who:hover{transform:translateY(-3px)}#jobsUI .ju-who img{transition:transform .2s}#jobsUI .ju-who:hover img{transform:scale(1.14)}#jobsUI .ju-who i{animation:juBob2 .7s ease-in-out infinite alternate}@keyframes juBob2{to{transform:translateY(-4px)}}
#jobsUI .ju-det{position:relative;overflow:hidden}#jobsUI .ju-det .ju-orb{--n:78px;margin:8px;isolation:isolate}#jobsUI .ju-det .ju-orb::before{content:"";position:absolute;inset:-11px;z-index:-1;border-radius:50%;background:conic-gradient(var(--c1),#fff0 22%,var(--c2) 40%,#fff0 62%,var(--c3) 78%,#fff0,var(--c1));filter:blur(4px);will-change:transform;animation:juSpin 4s linear infinite}#jobsUI .ju-det .ju-orb.q{background:radial-gradient(circle at 40% 32%,#6d6a86,#2b2740)}#jobsUI .ju-det .ju-orb.q::after{content:"";position:absolute;inset:5px;border-radius:50%;background:conic-gradient(#fff0,#b9aef5aa,#fff0 40%,#7f74c8aa 70%,#fff0);filter:blur(5px);animation:juSpin 2.6s linear infinite reverse}
#jobsUI .ju-gain.two .ju-cc{padding:14px;gap:14px}#jobsUI .ju-gain.two :is(.ju-cc img,.ju-qq,.ju-trait){width:74px;height:74px}#jobsUI .ju-gain.two h5{font-size:16.5px}#jobsUI .ju-gain.two p{font-size:14px}#jobsUI .ju-det .ju-gain{margin-top:6px}#jobsUI .ju-now{display:flex;flex-direction:column;justify-content:space-evenly}
#jobsUI .ju-cc{transition:transform .16s,box-shadow .16s}#jobsUI .ju-cc:hover{transform:translateY(-4px);box-shadow:0 7px 14px #3a1c0844}
#jobsUI .ju-btn{position:relative;overflow:hidden;transition:transform .13s,filter .13s}#jobsUI .ju-btn.hot:not(:disabled){font-size:17px;padding:8px 20px;filter:drop-shadow(0 0 7px #ffc947)}#jobsUI .ju-btn.hot:not(:disabled)::after{animation:juShine 2.2s ease-in-out infinite}@keyframes juShine{45%,100%{transform:translateX(520%) skewX(-18deg)}}#jobsUI .ju-btn.hot:not(:disabled):hover{transform:scale(1.07);filter:brightness(1.12) drop-shadow(0 0 13px #ffb93a)}#jobsUI .ju-btn.hot:not(:disabled):active{transform:scale(.95)}
#jobsUI .ju-found{position:absolute;inset:auto 0 0;padding:10px 0 4px;background:linear-gradient(#0000,#140e2ae6 45%);display:grid;justify-items:center;z-index:3;pointer-events:none;color:#fff3d6;text-shadow:0 2px 8px #000,0 0 18px #ffb93a;animation:juFound 3s ease both}#jobsUI .ju-found b{font-size:34px;line-height:1.25}#jobsUI .ju-found small{font-size:17px}@keyframes juFound{0%,18%{opacity:0;transform:translateY(24px) scale(.7)}28%{opacity:1;transform:scale(1.08)}36%,85%{opacity:1;transform:none}100%{opacity:0}}
@media(prefers-reduced-motion:reduce){#jobsUI *,#jobsUI *::before,#jobsUI *::after{animation:none!important;transition:none!important}}
@media(max-width:1000px){#jobsUI .ju-body{grid-template-columns:1fr}#jobsUI .ju-pn{border-width:24px;border-image-width:24px}}`;
    document.head.append(e);
  }
  /* the card's picture, or the code-drawn stand-in while it has none (js/code-card-art.js) */
  const art = k => { const A = window.ASSET_MANIFEST?.assets?.find(a => a.id === 'tactic-card-' + k); return `<img src="${esc(A?.file || 'assets/cards/tactic-' + k + '.webp')}" alt="" onerror="this.style.visibility='hidden'">` };
  /* v98.1676 · the stage: an R20 clay diorama (tools/jobs/stage.html → assets/ui/jobs). One prop per line: [left, top, width, plinth x, plinth y] in % of the stage picture; the back ones are drawn first, the hero stands between */
  const PROP = { warrior: [27.58, 17.64, 15.56, 35.63, 39.01], ranger: [58.79, 16.23, 16.61, 64.37, 39.01], guardian: [9.84, 29.72, 15, 18.41, 53.62], rogue: [74.92, 30.57, 13.95, 81.59, 53.62], mage: [23.73, 54.24, 15.74, 31.94, 76.51], cleric: [61.94, 55.34, 13.01, 68.06, 76.51] };
  /* v98.1698 · the plinths and the hero's dais as ellipses [x, y, rx, ry] in the pixels of stage-plain.webp (1240 × 1060), projected with the camera of tools/jobs/stage.html: foot = where it meets the floor, top = its upper rim, disc = the coloured plate */
  const SPOT = { warrior: { foot: [442, 417, 93, 44], top: [441, 379, 81, 37], disc: [440, 373, 71, 32] }, ranger: { foot: [798, 417, 93, 44], top: [799, 379, 81, 37], disc: [800, 373, 71, 32] },
    guardian: { foot: [228, 572, 103, 53], top: [225, 531, 90, 45], disc: [225, 525, 78, 39] }, rogue: { foot: [1012, 572, 103, 53], top: [1015, 531, 90, 45], disc: [1015, 525, 78, 39] },
    mage: { foot: [397, 811, 117, 68], top: [395, 766, 102, 58], disc: [395, 759, 89, 50] }, cleric: { foot: [843, 811, 117, 68], top: [845, 766, 102, 58], disc: [845, 759, 89, 50] }, dais: { foot: [620, 574, 148, 76], top: [620, 562, 143, 73] } };
  const GLOW = { warrior: '#ff4a36', ranger: '#4fe05c', guardian: '#3fa2ff', rogue: '#a9b8f2', mage: '#a35cff', cleric: '#ffc23c' };
  /* where each name stands, close to its plinth and clear of the beams [x, y of its top]: over the weapon for the two at the back, just under the plate for the others */
  const TAG = { warrior: [439, 130], ranger: [832, 130], guardian: [225, 576], rogue: [1015, 576], mage: [395, 822], cleric: [845, 822] };
  /* the light of the lines worn, in two sheets: back = under the props and the hero, front = the thin veil before the hero. The stage darkens a little so the light has something to stand out from.
     A beam runs from the plate's rim to the rim of the dais, aimed from centre to centre. power 3 / 2 / 1 = how bright: one line alone 3 as an Expert (2 Advance, 1 Basic) · two lines 2 · three lines 1.
     The dais takes the colours of the lines, each from the side of its own plinth. */
  function lights(L, tier) {
    if (!L.length) return { back: '', front: '' };
    const power = L.length === 1 ? tier + 1 : L.length === 2 ? 2 : 1, one = L.length === 1, R = Math.round, D = SPOT.dais.top, [X, Y] = D;
    const el = ([x, y, a, b], c = '', k = 1) => `<ellipse ${c} cx="${R(x)}" cy="${R(y)}" rx="${R(a * k)}" ry="${R(b * k)}"/>`;
    const grad = (id, col, stops) => `<radialGradient id="${id}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c || col}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
    const up = (id, stops) => `<linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
    /* a hollow column of light: its wall is brightest at the sides, and it thins out upwards */
    const side = (id, c) => `<linearGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".8"/><stop offset=".22" stop-color="${c}" stop-opacity=".35"/><stop offset=".5" stop-color="${c}" stop-opacity=".18"/><stop offset=".78" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity=".95"/></linearGradient>`;
    const column = ([x, y, a, b], h, w = 1.1) => `M${R(x - a)} ${y}A${a} ${b} 0 0 0 ${R(x + a)} ${y}L${R(x + a * w)} ${y - h}A${R(a * w)} ${R(b * w)} 0 0 1 ${R(x - a * w)} ${y - h}Z`;
    const defs = L.map(k => { const c = GLOW[k]; return grad('juC-' + k, c, [[0, 0, 1], [.5, 0, .7], [1, 0, 0]]) + grad('juP-' + k, c, [[0, '#ffffff', 1], [.3, '#fff7de', .9], [.62, 0, .95], [1, 0, .55]]) + side('juS-' + k, c) }).join('')
      + up('juFade', [[0, '#fff', 1], [.45, '#fff', .45], [1, '#fff', 0]]) + `<radialGradient id="juNight" gradientUnits="userSpaceOnUse" cx="${X}" cy="${Y}" r="640"><stop offset="0" stop-color="#0b0720" stop-opacity=".3"/><stop offset=".6" stop-color="#0b0720" stop-opacity=".5"/><stop offset="1" stop-color="#0b0720" stop-opacity=".62"/></radialGradient>`;
    const H = [0, 95, 150, 215][power], DH = [0, 170, 210, 260][power];
    const beam = k => { const [x, y, a, b] = SPOT[k].disc, dx = X - x, dy = Y - y, m = 1.03 / Math.hypot(dx / a, dy / b), n = 1.0 / Math.hypot(dx / D[2], dy / D[3]), p = [x + dx * m, y + dy * m], q = [X - dx * n, Y - dy * n], len = Math.hypot(q[0] - p[0], q[1] - p[1]), u = -(q[1] - p[1]) / len, v = (q[0] - p[0]) / len;
      const strip = (w0, w1) => `M${R(p[0] + u * w0)} ${R(p[1] + v * w0)}L${R(q[0] + u * w1)} ${R(q[1] + v * w1)}L${R(q[0] - u * w1)} ${R(q[1] - v * w1)}L${R(p[0] - u * w0)} ${R(p[1] - v * w0)}Z`, line = `M${p.map(R)}L${q.map(R)}`;
      return `<path class="fall" fill="${GLOW[k]}" d="${strip(30, 38)}" transform="translate(0 26)"/><path class="wide" fill="${GLOW[k]}" d="${strip(15, 19)}"/><path class="mid" fill="${GLOW[k]}" d="${strip(8, 10)}"/><path class="core" d="${strip(3, 4)}"/><path class="run" d="${line}"/><ellipse class="tip" cx="${R(p[0])}" cy="${R(p[1])}" rx="12" ry="8"/><ellipse class="tip" cx="${R(q[0])}" cy="${R(q[1])}" rx="15" ry="9"/>` };
    const from = k => { const [x, y] = SPOT[k].disc, n = Math.hypot(x - X, (y - Y) * 1.95); return one ? [X, Y] : [X + (x - X) / n * 88, Y + (y - Y) / n * 88] };
    const wash = (k, s = 1) => { const [x, y] = from(k); return el([x, y, (one ? 230 : 150) * s, (one ? 118 : 80) * s], `fill="url(#juC-${k})"`) };
    const plate = k => { const s = SPOT[k].disc, d = column(s, H); return `<path class="col" fill="url(#juS-${k})" mask="url(#juM-${k})" d="${d}"/>` + el(s, `class="plate" fill="url(#juP-${k})"`) + el(s, `class="ring" stroke="${GLOW[k]}"`, 1.03) + el(s, 'class="rim"') };
    const masks = L.map(k => { const s = SPOT[k].disc, y = s[1] + s[3]; return `<mask id="juM-${k}" maskUnits="userSpaceOnUse" x="${s[0] - 130}" y="${y - H - 90}" width="260" height="${H + 90}"><rect x="${s[0] - 130}" y="${y - H - 90}" width="260" height="${H + 90}" fill="url(#juFade)"/></mask>` }).join('')
      + `<clipPath id="juTop">${el(D)}</clipPath><mask id="juMD" maskUnits="userSpaceOnUse" x="${X - 190}" y="${Y + D[3] - DH}" width="380" height="${DH}"><rect x="${X - 190}" y="${Y + D[3] - DH}" width="380" height="${DH}" fill="url(#juFade)"/></mask>`;
    /* the dais: a pool of each colour on its top, a ring, and a low veil of light standing on the ring */
    const veilG = `<linearGradient id="juV" gradientUnits="userSpaceOnUse" x1="${X - D[2]}" x2="${X + D[2]}" y1="0" y2="0">${(one ? [L[0], L[0]] : [...L].sort((a, b) => SPOT[a].disc[0] - SPOT[b].disc[0])).map((k, i, A) => `<stop offset="${i / (A.length - 1)}" stop-color="${GLOW[k]}"/>`).join('')}</linearGradient>`;
    const wall = f => f ? `M${X - D[2]} ${Y}A${D[2]} ${D[3]} 0 0 0 ${X + D[2]} ${Y}V${Y - DH}A${D[2]} ${D[3]} 0 0 1 ${X - D[2]} ${Y - DH}Z` : `M${X - D[2]} ${Y}A${D[2]} ${D[3]} 0 0 1 ${X + D[2]} ${Y}V${Y - DH}A${D[2]} ${D[3]} 0 0 0 ${X - D[2]} ${Y - DH}Z`;
    const motes = (s, w, h, c, n, seed) => Array.from({ length: n }, (_, i) => { const a = (i * 2.4 + seed) % 6.28, q = .35 + (i * .37 + seed * .1) % .6; return `<circle class="mote" cx="${R(s[0] + Math.cos(a) * w * q)}" cy="${R(s[1] + Math.sin(a) * h * q)}" r="${i % 3 ? 2.6 : 4}" fill="${c}" style="animation-delay:${-(i * .73 + seed).toFixed(2)}s"/>` }).join('');
    const svg = (c, x) => `<svg class="p${power} ${c}" viewBox="0 0 1240 1060">${x}</svg>`;
    return { back: svg('back', `<defs>${defs}${masks}${veilG}</defs><rect class="night" x="-200" y="-300" width="1640" height="1560" fill="url(#juNight)"/>
      <g class="spill">${L.map(k => { const f = SPOT[k].foot; return el([f[0], f[1] + 6, f[2] * 2.1, f[3] * 2.1], `fill="url(#juC-${k})"`) }).join('')}${L.map(k => wash(k, 1.75)).join('')}</g>
      ${L.map(beam).join('')}<g class="pool"><g clip-path="url(#juTop)">${L.map(k => wash(k)).join('')}</g></g>${el(D, 'class="ring" stroke="url(#juV)"')}${el(D, 'class="rim"')}<path class="veil" fill="url(#juV)" mask="url(#juMD)" d="${wall(false)}"/>${L.map(plate).join('')}`),
      front: svg('front', `<path class="veil" fill="url(#juV)" mask="url(#juMD)" d="${wall(true)}"/>${L.map((k, i) => motes(SPOT[k].disc, SPOT[k].disc[2], SPOT[k].disc[3], GLOW[k], 3 + power * 2, i + 1)).join('')}${L.map((k, i) => motes(D, D[2], D[3], GLOW[k], one ? 9 : 5, i + 4)).join('')}`) };
  }
  const FRONT = ['mage', 'cleric'], medal = (id, c = '') => `<img class="ju-medal ${c}" src="assets/ui/jobs/medal-${id}.webp" alt="">`;
  /* v98.1677 · the lead in the battle-ready stance with the weapon in hand now: the battle's own pictures and grips (js/hero-stances.js · js/weapon-anchors.js, loaded when the page opens).
     The canvas is wider and taller than the 384 frame so a spear or a raised sword is not cut; the feet are at (320, 523) of 640 × 640. */
  const HERO_W = 640, HERO_H = 640, FRAME = 384, HX = (HERO_W - FRAME) / 2, HY = 160, V_ = 'v98.1745', PIC = {};
  const need = src => { const i = PIC[src] ||= Object.assign(new Image(), { src }); return i.complete ? i : null };
  const kit = () => ['js/grip-hands.js', 'js/weapon-anchors.js', 'js/hero-stances.js', 'js/offhand.js'].forEach((src, n) => { if (window[['GripHands', 'WeaponAnchors', 'HeroStances', 'OffHand'][n]] || document.querySelector(`script[src^="${src}"]`)) return; document.head.append(Object.assign(document.createElement('script'), { src: src + '?v=' + V_, async: false })) });
  function paintHero(cv, P, g, tries = 0) {
    if (!cv?.isConnected) return; const again = () => { if (tries < 80) setTimeout(() => paintHero(cv, P, g, tries + 1), 100) }, HS = window.HeroStances, WA = window.WeaponAnchors; if (!HS || !WA) return again();
    if (g.who && g.who !== 'sib') {   /* a companion: his battle picture with his class's pieces, once they are here */
      const src = 'assets/tactics/' + g.who + '_se_guard.webp', i = need(src), J = window.JobLook; if (!i) return again(); if (!i.naturalWidth) return;
      const body = J?.ally ? J.ally(i, src, g.who, P.jobTier(g)) : i; if (body === i && J?.ally && !J.allyReady?.()) again();
      const c = cv.getContext('2d'), k = cv.width / HERO_W, S = FRAME * k; c.clearRect(0, 0, cv.width, cv.height); c.drawImage(body, HX * k, HY * k, S, S); J?.over?.(c, body, HX * k, HY * k, S); cv.dataset.ready = g.who; return }
    const sib = g.who === 'sib', b = sib ? { weapon: g.team.village.sibGear?.kind || 'log', look: null } : P.battleHero(g, P.recipes), look = woman() !== sib ? 'female' : 'male', wk = b.weapon || 'knife', OH = b.offhand && window.OffHand, O = OH?.valid(b.offhand) ? b.offhand : null; if (b.offhand && !OH) return again();
    const st = O && OH.stance(look, O, 'SW') || (O && tries < 40 ? null : HS.pick(look, wk, 'SW')); if (!st) return again();
    /* what the left hand holds (js/offhand.js), as in the battle */
    const off = O && st.off, od = off && O.hold === 'dual' ? (d => d && O.art ? { ...d, src: 'assets/tactics/' + O.art + '.webp' } : d)(WA.defFor(O.wk, typeof TACTICS_SPRITES !== 'undefined' ? TACTICS_SPRITES : null)) : null, oi = off ? (od ? need(od.src) : O.art ? need('assets/tactics/' + O.art + '.webp') : false) : false; if (oi === null) return again();
    let def = null, wi = null;
    if (st.anchor) { const A = typeof TACTICS_SPRITES !== 'undefined' ? TACTICS_SPRITES : null; def = b.weaponArt === 'oldKnife' && WA.defFor('oldKnife', A) || WA.defFor(wk, A); if (!def) return;
      const own = b.weaponArt && b.weaponArt !== 'oldKnife' ? need('assets/tactics/' + b.weaponArt + '.webp') : false; if (own === null) return again(); if (own && own.naturalWidth) def = { ...def, src: 'assets/tactics/' + b.weaponArt + '.webp' };
      wi = need(def.src); if (!wi) return again(); if (!wi.naturalWidth) wi = null }
    const c = cv.getContext('2d'), k = cv.width / HERO_W, S = FRAME * k, x = HX * k, y = HY * k, flat = (i, dx = 0, dy = 0) => { c.save(); if (st.flip) { c.translate(2 * x + S, 0); c.scale(-1, 1) } c.drawImage(i, x + dx * S, y + dy * S, S, S); c.restore() };
    const body = window.JobLook?.busy && st.src ? JobLook.pic(st.body, st.src, b.look) : st.body; if (body === st.body && window.JobLook?.busy?.(st.src, b.look)) again();   /* v98.1696 · the job's worn pieces; the plain lead until they arrive */
    c.clearRect(0, 0, cv.width, cv.height); if (wi && !st.over) HS.drawUnder(c, st, wi, def, S, x, y); flat(body); if (window.JobLook?.over) { c.save(); if (st.flip) { c.translate(2 * x + S, 0); c.scale(-1, 1) } JobLook.over(c, body, x, y, S); c.restore() } if (wi && st.over) { const an = WA.gripped(st.anchor, def); WA.draw(c, wi, def, an, S, x, y); WA.fistDraw(c, body, !!st.flip, an, S, x, y); if (an.hands && tries < 6) again() } else if (wi) HS.drawOver(c, st, wi, def, S, x, y); if (st.held) flat(st.held, ...(st.heldOffset || [0, 0])); if (off) OH.draw(c, O, off, { size: S, left: x, top: y, img: body, flip: false, mirror: false, k: 1, own: !od && oi && oi.naturalWidth ? oi : null, blade: od && oi.naturalWidth ? { def: od, img: oi } : null });
    cv.dataset.ready = wk;
  }
  /* the path looked at when it is not the one worn and could be worn now: the stage lights it before the button is pressed */
  const trying = (P, g, L) => { const W = path(); return P.pathOpen(g, W) && !(same(W, L) && W[0] === L[0]) ? W : null };
  function stageHtml(P, g, L) {
    const lv = id => P.jobLevel(g, id);
    const prop = id => { const [x, y, w] = PROP[id], why = P.jobWhy(g, id); return `<button class="ju-line ${why ? 'lock' : L.includes(id) ? 'worn' : 'off'} ${id === sel ? 'sel' : ''}" data-sel="${id}" style="left:${x}%;top:${y}%;width:${w}%;--c:${GLOW[id]}" aria-label="${esc(P.JOBS[id].name)}" title="${esc(P.JOBS[id].name + (why ? ' · ' + why : ' · Lv.' + lv(id)) + ' · ดูเส้นทาง')}"><img src="assets/ui/jobs/line-${id}.webp" alt=""></button>` };
    const tag = id => { const [x, y] = TAG[id], why = P.jobWhy(g, id); return `<span class="ju-tag ${why ? 'lock' : L.includes(id) ? 'worn' : ''}" style="left:${x / 12.4}%;top:${y / 10.6}%">${why ? '🔒 ' : ''}${esc(P.JOBS[id].name)}${why ? '' : ' <b>Lv.' + lv(id) + '</b>'}</span>` };
    const all = Object.keys(PROP), W = trying(P, g, L), light = W ? lights(W, picks.length ? P.rankOf(g, sel) : tier) : lights(L, L.length ? P.rankOf(g, L[0]) : 0), wi = W && info(P, g, W, tier);
    return `<div class="ju-stage ${W ? 'try' : ''}"><div class="ju-scene"><img class="bg" src="assets/ui/jobs/stage-plain.webp" alt="">${light.back}${all.filter(k => !FRONT.includes(k)).map(k => prop(k)).join('')}
      <canvas class="ju-hero" width="${HERO_W * 2}" height="${HERO_H * 2}" style="left:50%;top:53.4%"></canvas>${light.front}${FRONT.map(prop).join('')}${all.map(tag).join('')}</div>
      <div class="ju-name"><b>${esc(wi ? wi.name : P.className(g))}</b></div>${wi ? '<div class="ju-try">กำลังลองดู ยังไม่ได้เปลี่ยน</div>' : ''}</div>`;
  }
  const cardText = id => (window.CardLore?.get?.('a-' + id)?.use || '');
  const gain = (pic, name, text, off) => `<div class="ju-cc ${off ? 'off' : ''}" title="${esc(text)}">${pic}<div><h5>${esc(name)}</h5><p>${esc(text)}</p></div></div>`, QQ = '<span class="ju-qq">?</span>', TRAIT = '<span class="ju-trait">✦</span>';
  const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
  const orb = (lines, known, c = '') => known ? `<span class="ju-orb k${lines.length} ${c}">${lines.map(k => `<img src="assets/ui/jobs/medal-${k}.webp" alt="">`).join('')}</span>` : `<span class="ju-orb q ${c}">?</span>`;
  /* the path shown on the right: the chosen line (it becomes the main one) and what is mixed into it */
  const path = () => [sel, ...picks];
  /* one path's state: worn now · found · ready (never worn, but it can be now) · locked. A single line is asked per tier n */
  function info(P, g, lines, n = 0) {
    const m = lines.length > 1 ? P.mixOf(lines) : null, L = P.jobLines(g), open = P.pathOpen(g, lines), J = P.JOBS[lines[0]];
    if (m) { const on = same(L, lines), known = P.mixFound(g, m.id); return { m, lines, known, open, on, name: known ? m.name : '???' } }
    const known = n === 0 || P.tierFound(g, sel, n), on = L.length === 1 && L[0] === sel && P.rankOf(g, sel) === n;
    return { n, lines, known, open, on, name: known ? J.titles[n] : '???' };
  }
  /* the road of the chosen line, Lv.1 to 9: its three forms stand on it, and (for the lead) the four cards it teaches */
  function roadHtml(P, g, D) {
    const J = P.JOBS[sel], lv = P.jobLevel(g, sel), jp = P.jobsOf(g).jobs[sel]?.jp || 0, max = lv >= P.JOB_MAX, need = P.jobNeed(lv), why = P.jobWhy(g, sel), up = P.promotion(g, sel), at = n => 9 + (n - 1) * 10.25;
    const fill = Math.min(P.JOB_MAX, lv + (max ? 0 : Math.min(1, jp / need)));
    const form = n => { const i = info(P, g, [sel], n), l = [1, P.JOB_ADV, P.JOB_EXPERT][n], sub = i.on ? 'ใช้อยู่ตอนนี้' : up?.n === n ? '⬆ พร้อมเลื่อนขั้น' : P.TIER_TH[n] + ' · Lv.' + l;
      return `<button class="ju-form ${i.known ? 'known' : 'lock'} ${i.on ? 'on' : ''} ${up?.n === n ? 'ready' : ''} ${!picks.length && tier === n ? 'sel' : ''}" data-tier="${n}" style="left:${at(l)}%" aria-label="${esc(i.name + ' · ' + sub)}">${orb([sel], i.known)}<b>${esc(i.name)}</b><small>${esc(sub)}</small></button>` };
    const dots = Array.from({ length: P.JOB_MAX }, (_, i) => { const n = i + 1, c = g.who ? -1 : P.CARD_LV.indexOf(n), name = c >= 0 ? (lv >= n ? D[J.cards[c]]?.name || J.cards[c] : 'การ์ดใหม่') : ''; return `<i class="ju-dot ${lv >= n ? 'ok' : ''} ${c >= 0 ? 'card' : ''} ${n === lv ? 'now' : ''}" style="left:${at(n)}%;--i:${i}" ${name ? `title="Lv.${n} · ${esc(name)}"` : ''}>${n}</i>` }).join('');
    return `<section class="ju-box ju-road" style="--c:${J.col}">${medal(sel, 'ju-wm')}<div class="ju-hd">${medal(sel)}<div class="ju-grow"><h3>${esc(J.name)}</h3><span class="ju-muted">${esc(J.desc)}</span></div><div class="ju-lv"><b>Lv.${lv}</b><span>${why ? '🔒 ยังไม่เปิด' : max ? 'เลเวลสูงสุด' : 'แต้มอาชีพ ' + jp + ' / ' + need}</span></div></div>
      <div class="ju-track"><div class="ju-rail"><i style="width:${(fill - 1) / (P.JOB_MAX - 1) * 100}%"></i></div>${dots}${[0, 1, 2].map(form).join('')}</div></section>`;
  }
  /* mixing: press a class to put it into the path, press again to take it out. Each one says what the path would become with it */
  function mixHtml(P, g) {
    const r = P.rankOf(g, sel), others = ORDER.filter(k => k !== sel && k !== 'adventurer');
    const cell = k => { const inn = picks.includes(k), shut = P.closedWhy(g, k), why = P.jobWhy(g, k), lv = P.jobLevel(g, k), i = info(P, g, inn ? path() : [sel, ...picks.slice(0, 1), k]), ok = lv >= P.JOB_ADV && !why;
      return `<button class="ju-mixin ${inn ? 'in' : ''} ${shut ? 'shut' : ok ? 'ok' : 'low'} ${!inn && i.open && !i.known ? 'ready' : ''}" data-mix="${k}" style="--c:${GLOW[k]}" aria-pressed="${inn}" title="${esc(shut ? '"' + shut + '"' : why || 'ผสม ' + P.JOBS[k].name)}">${medal(k)}<b>${esc(P.JOBS[k].name)}</b><small>${shut ? '🔒 ยังไม่ยอมเป็น' : why ? '🔒 ยังไม่เปิด' : 'Lv.' + lv + (ok ? '' : ' / ' + P.JOB_ADV)}</small>${inn ? '<em>✓ ผสมอยู่</em>' : i.known ? '<em>เป็น ' + esc(i.name) + '</em>' : i.open ? '<em>พร้อมค้นพบ</em>' : ''}</button>` };
    return `<section class="ju-box ju-mixer"><div class="ju-hd"><h3>ผสมกับ ${esc(P.JOBS[sel].name)}</h3><span class="ju-slots" aria-label="ช่องผสม">${[0, 1].map(n => `<i class="${picks[n] ? 'full' : r > n ? 'free' : ''}">${picks[n] ? `<img src="assets/ui/jobs/medal-${picks[n]}.webp" alt="">` : r > n ? '+' : '🔒'}</i><small>${picks[n] ? esc(P.JOBS[picks[n]].name) : r > n ? 'ว่าง' : 'เปิดที่ ' + P.TIER_TH[n + 1]}</small>`).join('')}</span></div><div class="ju-mixes">${others.map(cell).join('')}</div></section>`;
  }
  /* what the chosen node is, what it takes and what it gives; a path never walked keeps its name, card and passive to itself */
  const sampleNames = { mixWRS: 'เคียร์', mixMCS: 'ลูน่า', mixWRG: 'เบิร์ก' };
  function paintSample(cv, id, tries = 0) {
    if (!cv?.isConnected) return;
    const body = window.JobLook?.sample?.(id);
    if (!body) { if (tries < 60) setTimeout(() => paintSample(cv, id, tries + 1), 120); return }
    const ctx = cv.getContext('2d');
    ctx.drawImage(body, -48, 64, 384, 384);
    JobLook.over(ctx, body, -48, 64, 384);
    cv.hidden = false;
  }
  /* how the figures change against the class worn now (the main line gives them) */
  function change(P, L) { const a = P.JOBS[L[0]]?.mods || {}, b = P.JOBS[sel].mods, o = {}; for (const k of Object.keys(MODN)) { const d = (b[k] || 0) - (a[k] || 0); if (Math.abs(d) > 1e-6) o[k] = d } return o }
  function detailHtml(P, g, D) {
    const i = info(P, g, path(), tier), J = P.JOBS[sel], L = P.jobLines(g), lv = P.jobLevel(g, sel), why = P.jobWhy(g, sel);
    const worn = same(L, i.lines), main = worn && L[0] === sel, needs = P.pathNeeds(g, i.lines), id = i.m?.id, diff = change(P, L);
    const label = main ? '✓ ใช้อยู่' : !i.open ? '🔒 ยังใช้ไม่ได้' : worn ? 'ตั้ง ' + J.name + ' เป็นสายหลัก' : i.m && !i.known ? 'ค้นพบอาชีพนี้' : 'เปลี่ยนเป็น ' + (i.m ? i.name : J.titles[P.rankOf(g, sel)]);
    const refused = i.lines.some(k => P.closedWhy(g, k)), need1 = !refused && needs.some(n => !n.ok) ? `<div class="ju-need full">${needs.map(n => `<span class="${n.ok ? 'ok' : ''}"><img src="assets/ui/jobs/medal-${n.line}.webp" alt="">${n.ok ? '✓' : ''} ${esc(P.JOBS[n.line].name)} Lv.${n.lv}${n.ok ? '' : n.quest ? ' <small>ผ่านเควส "' + esc(n.quest) + '" ก่อน</small>' : ' <small>ตอนนี้ ' + n.now + '</small>'}${n.opens ? ' <small>เพื่อเปิดสาย ' + esc(P.JOBS[n.opens].name) + '</small>' : ''}</span>`).join('')}</div>` : '';
    const no = i.lines.find(k => P.closedWhy(g, k)), block = no ? `<div class="ju-say full">🔒 <b>ยังไม่ยอมเป็น ${esc(P.JOBS[no].name)}</b> “${esc(P.closedWhy(g, no))}”</div>` : why && !i.m ? `<div class="ju-say full">🔒 ${esc(why)}</div>` : '';
    const sample = i.known && sampleNames[id] ? `<canvas hidden class="ju-sample" width="288" height="448" style="width:72px;height:112px;flex:none" title="ตัวอย่างชุดบน${sampleNames[id]} · แสดงภาพเท่านั้น" aria-label="ตัวอย่างชุดบน${sampleNames[id]}"></canvas>` : '';
    const sum = i.lines.map(k => P.JOBS[k].name).join(' + ');
    const desc = i.m ? esc(sum) + (i.known ? ' · ' + esc(i.m.desc) : i.open ? ' · พร้อมแล้ว ลองใช้ดูถึงจะรู้ว่าเป็นอะไร' : '') : i.known ? 'ขั้น ' + P.TIER_TH[i.n] + ' ของสาย ' + esc(J.name) : 'ไปให้ถึงขั้น ' + P.TIER_TH[i.n] + ' ที่ Lv.' + [1, P.JOB_ADV, P.JOB_EXPERT][i.n] + ' ถึงจะรู้';
    const stats = main ? '' : `<div class="ju-diff full"><span>เทียบกับที่ใช้อยู่</span>${Object.keys(diff).length ? modChips(diff) : '<span class="ju-muted">ค่าพลังพื้นฐานเท่าเดิม</span>'}</div>`;
    let gains;
    if (i.m) gains = i.known ? gain(TRAIT, 'พาสซีฟ', P.traitText(i.m)) + gain(art(id), D[id]?.name || id, 'การ์ดประจำอาชีพ · ' + cardText(id)) : gain(QQ, '???', 'พาสซีฟประจำอาชีพ', true) + gain(QQ, '???', 'การ์ดประจำอาชีพ', true);
    else { const pas = i.known ? gain(TRAIT, 'พาสซีฟ', J.tierText[i.n]) : gain(QQ, '???', 'พาสซีฟขั้น ' + P.TIER_TH[i.n], true);
      gains = pas + (g.who ? gain(`<img src="${faceOf(g.who)}" alt="">`, 'อาวุธและท่าเดิม', 'เขายังใช้ของประจำตัวได้ทุกสาย') : J.cards.map((k, n) => lv >= P.CARD_LV[n] ? gain(art(k), D[k]?.name || k, 'ได้แล้ว') : gain(QQ, 'Lv.' + P.CARD_LV[n], 'การ์ดใหม่', true)).join('')) }
    return `<section class="ju-box ju-det" style="${[0, 1, 2].map(n => `--c${n + 1}:${GLOW[i.lines[n % i.lines.length]] || '#ffc947'}`).join(';')}"><div class="tt">${orb(i.lines, i.known, id && id === fresh ? 'new' : '')}${sample}<div class="ju-grow"><b>${esc(i.name)}</b><div class="ju-muted">${desc}</div></div></div><div class="go"><button class="ju-btn hot" data-wear="1" ${main || !i.open ? 'disabled' : ''}>${esc(label)}</button></div>${block}${need1}${stats}
      <div class="ju-gain full ${i.m || g.who ? 'two' : ''}">${gains}</div></section>`;
  }
  /* under the stage: what is worn now and the ONE thing to do next */
  function nowHtml(P, g, L) {
    if (!L.length) return `<section class="ju-box ju-now"><h3>ยังไม่เลือกสาย</h3><p class="ju-hint">กดอาวุธบนแท่นเพื่อดูสายนั้น แล้วกดปุ่มเปลี่ยนทางขวา</p></section>`;
    const k = L[0], lv = P.jobLevel(g, k), jp = P.jobsOf(g).jobs[k]?.jp || 0, max = lv >= P.JOB_MAX, need = P.jobNeed(lv), ready = [k, ...ORDER.filter(x => x !== k && P.JOBS[x].titles)].find(x => P.promotion(g, x)), up = ready && P.promotion(g, ready), next = [P.JOB_ADV, P.JOB_EXPERT][P.tierOf(lv)];
    const goal = up ? `<div class="ju-up"><b>⬆ ${esc(P.JOBS[ready].name)} พร้อมเลื่อนเป็น ${up.name}</b><span>ทำเควส "${esc(up.quest)}" ครั้งเดียว ได้ทั้งทีม</span><span>${esc(up.text)}</span></div>`
      : next ? `<div class="ju-goal"><b>อีก ${next - lv} เลเวลถึงขั้น ${P.TIER_TH[P.tierOf(next)]}</b><span>${next === P.JOB_ADV ? 'เลื่อนแล้วผสมได้ 2 สาย' : 'เลื่อนแล้วผสมได้ 3 สาย'} · ได้แต้มอาชีพเมื่อชนะการต่อสู้</span></div>` : `<div class="ju-goal"><b>ถึงขั้น Expert แล้ว</b><span>${max ? 'เลเวลสูงสุด ลองผสมสายอื่นดูได้' : 'ผสมได้ถึง 3 สาย'}</span></div>`;
    return `<section class="ju-box ju-now"><div class="ju-ln">${medal(k)}<div class="ju-grow"><b>${esc(P.JOBS[k].name)} Lv.${lv}</b>${L.length > 1 ? ' <em>สายหลัก</em>' : ''}<div class="ju-bar" style="--c:${P.JOBS[k].col}"><i style="width:${max ? 100 : Math.min(100, jp / need * 100)}%"></i></div></div>${L.slice(1).map(x => `<span class="ju-sub" title="${esc(P.JOBS[x].name)}">${medal(x)}<small>Lv.${P.jobLevel(g, x)}</small></span>`).join('')}</div>${goal}</section>`;
  }
  /* the page opens on what is worn when that line is in it, else on the line itself */
  function pick(P, g, id) { sel = P.JOBS[id]?.titles ? id : 'warrior'; const L = P.jobLines(g); picks = L.includes(sel) ? L.filter(k => k !== sel) : []; tier = P.rankOf(g, sel) }
  let key = null;
  const SPOTS = () => Object.fromEntries(Object.keys(PROP).map(k => [k, SPOT[k].disc]));
  function close() { removeEventListener('keydown', key, true); key = null; document.getElementById('jobsUI')?.remove() }
  /* act = what was just done, for the effects (js/jobs-fx.js) */
  function draw(act = {}) {
    const P = window.Progression, g = G(); if (!P || !g) return; css(); const old = document.getElementById('jobsUI'), was = old?.querySelector('.ju-pn')?.scrollTop || 0, foc = old?.contains(document.activeElement) ? document.activeElement : null, at = foc && ['tier', 'mix', 'sel', 'who'].find(k => foc.dataset[k]), back = at ? `[data-${at}="${foc.dataset[at]}"]` : '[data-wear]';
    if (!sel) pick(P, g, P.jobsOf(g).job);
    const D = window.TacticsDecks?.COMBAT || {}, L = P.jobLines(g), n = P.foundCount(g), d = document.createElement('div'); d.id = 'jobsUI';
    d.innerHTML = `<div class="ju-pn" role="dialog" aria-label="อาชีพ"><button class="ju-x" data-x="1" title="ปิด (Esc)" aria-label="ปิด">✕</button><div class="ju-rib"><b>อาชีพของทีม</b></div><div class="ju-count">ค้นพบ <b>${n.n} / ${n.all}</b><div class="ju-bar"><i style="width:${n.n / n.all * 100}%"></i></div></div>
      ${P.teamKeys ? teamHtml(P, G0()) : ''}<div class="ju-body"><div class="ju-left">${stageHtml(P, g, L)}${nowHtml(P, g, L)}</div><div class="ju-right">${roadHtml(P, g, D)}${mixHtml(P, g)}${detailHtml(P, g, D)}</div></div></div>`;
    old?.remove(); document.body.append(d); fresh = ''; kit(); paintSample(d.querySelector('.ju-sample'), picks.length ? P.mixOf(path())?.id : ''); paintHero(d.querySelector('.ju-hero'), P, g); d.querySelector('.ju-pn').scrollTop = was; d.querySelector(back)?.focus({ preventScroll: true });
    try { const W = trying(P, g, L); window.JobsFx?.after(d, { ...act, colors: GLOW, spots: SPOTS(), lines: W || (same(L, path()) ? L : [sel, ...picks].filter(k => L.includes(k))), name: P.className(g) }) } catch (er) { console.warn('[jobs] fx', er) }
    if (!key) addEventListener('keydown', key = e => { if (!document.getElementById('jobsUI')) return close(); if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() } }, true);
    const keep = () => { try { save() } catch (er) { window.WorldState?.commit?.() } };
    d.onclick = e => { const t = e.target; if (t === d || t.closest('[data-x]')) return close();
      const it = t.closest('[data-sel]'); if (it) { pick(P, g, it.dataset.sel); return draw({ type: 'sel', id: it.dataset.sel }) }
      const f = t.closest('[data-tier]'); if (f) { tier = +f.dataset.tier; picks = []; return draw({ type: 'tier' }) }
      const mx = t.closest('[data-mix]'); if (mx) { const k = mx.dataset.mix; picks = picks.includes(k) ? picks.filter(x => x !== k) : [...picks.slice(0, P.MIX_MAX - 2), k]; if (!picks.length) tier = P.rankOf(g, sel); return draw({ type: picks.includes(k) ? 'mix' : 'unmix', id: k }) }
      const wb = t.closest('[data-who]'); if (wb) { who = wb.dataset.who; sel = null; return draw({ type: 'who' }) }
      const b = t.closest('[data-wear]'); if (!b || b.disabled) return; const r = P.wearPath(g, path()); if (!r) return;
      if (r.fresh) fresh = r.mix.id; if (!r.mix) tier = P.rankOf(g, sel); keep(); window.StoryToast?.((r.fresh ? 'ค้นพบอาชีพใหม่: ' : 'เปลี่ยนอาชีพเป็น ') + P.className(g), 'quest'); draw({ type: 'wear', fresh: !!r.fresh }) };
  }
  window.JobsUI = { open: (id, person) => { sel = null; who = typeof person === 'string' ? person : 'hero'; const P = window.Progression, g = G(); if (P && g && typeof id === 'string' && P.JOBS[id]) pick(P, g, id); draw({ type: 'open' }) } };
})();
