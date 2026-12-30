/* v98.1416 · หน้าอาชีพแบบ VA (TODO §60 U2) — ภาพตัวอย่าง docs/mockups/ui-character-job-codex.html
   JobsUI.open() · การ์ดอาชีพปัจจุบัน + รายการอาชีพ + รายละเอียด · "เลือกก่อนแล้วกดปุ่ม" เปลี่ยนอาชีพ · กฎ: js/progression.js (JOBS · setJob · addMix · jobTier)
   v98.1675 · สายหลัก + ผสมได้อีก 2 สาย · บอกว่าอยู่ทางไหน (Expert สายเดียว · ผสม 2 · ผสม 3) และขั้น Basic / Advance / Expert ของแต่ละสาย
   v98.1681 · แผนผังเส้นทาง: เลือกสายจากแท่น แล้วเห็นทางไปต่อทั้งสามแบบ (เก่งสายเดียว · ผสม 2 · ผสม 3) · ทางที่ยังไม่เคยเดินขึ้น ??? พร้อมเงื่อนไข · ปุ่มเดียวใส่ทั้งเส้นทาง (Progression.wearPath)
   v98.1780 · ทุกคนในทีมมีอาชีพ: แถบคนด้านบนเลือกว่ากำลังดูของใคร (Progression.personOf) · สายที่เขายังไม่ยอมเป็นขึ้นคำพูดของเขา · สายที่ถึงเลเวลแล้วแต่ยังไม่ได้เลื่อนขั้นบอกเควสและที่ไป · คลาส CSS ขึ้นต้น ju- กันชนกับ CSS ของเกม · DOM/CSS ล้วน */
(function () {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MODN = { power: 'การ์ดอาวุธ', spell: 'การ์ดธาตุ', armor: 'เกราะ', hp: 'HP', crit: 'คริติคอล' };
  const ORDER = ['warrior', 'ranger', 'mage', 'cleric', 'rogue', 'guardian', 'adventurer'];
  let who = 'hero';   /* whose lines the page shows */
  let sel = null, node = '', pair = '', fresh = '';   /* sel = the line whose tree is shown · node = what the panel under it explains ('0' '1' '2' a tier, or a mix id) · pair = the 2-line mix whose 3-line branches are open · fresh = a mix just found */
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
    e.textContent = `#jobsUI{position:fixed;inset:0;z-index:2050;display:grid;place-items:center;background:#05080dcc;backdrop-filter:blur(3px);font:15px/1.5 AgThai,VillageThai,"Noto Sans Thai",system-ui,sans-serif;color:#493019}
#jobsUI *{box-sizing:border-box}
#jobsUI .ju-pn{position:relative;width:min(1000px,calc(100vw - 16px));max-height:calc(100dvh - 12px);overflow:auto;padding:12px 14px 10px;border:34px solid transparent;border-image:url(assets/ui/va-frame.webp) 128 fill/34px/0 stretch;filter:drop-shadow(0 14px 26px #000a)}
#jobsUI .ju-rib{display:flex;justify-content:center;margin:-6px 0 8px}#jobsUI .ju-rib b{min-width:240px;text-align:center;padding:9px 46px 12px;background:url(assets/ui/va-ribbon.webp) center/100% 100% no-repeat;color:#fff3d6;font-size:21px;text-shadow:0 2px 2px #4a1208}
#jobsUI .ju-x:hover{transform:scale(1.12)}
#jobsUI .ju-x{position:absolute;right:0;top:-6px;width:40px;height:40px;min-height:0;padding:0;margin:0;border:0;border-radius:0;font-size:0;color:transparent;background:url(assets/ui/close-x.webp) center/contain no-repeat;box-shadow:none;cursor:pointer;filter:drop-shadow(0 1px 2px #0008);transition:transform .12s}
#jobsUI .ju-pn{width:min(1260px,calc(100vw - 16px))}
#jobsUI .ju-team{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}#jobsUI .ju-who{position:relative;display:flex;align-items:center;gap:8px;min-height:0;margin:0;padding:3px 14px 3px 3px;border:0;border-radius:99px;background:#fff5d5aa;box-shadow:inset 0 0 0 1.5px #b79a68;color:#3a2412;font:inherit;text-align:left;cursor:pointer}#jobsUI .ju-who:hover{background:#fff3cf}#jobsUI .ju-who.on{background:#ffe9a8;box-shadow:inset 0 0 0 2.5px #a8331f}#jobsUI .ju-who:focus-visible{outline:2px solid #7a3b1d;outline-offset:2px}#jobsUI .ju-who img{width:42px;height:42px;border-radius:50%;object-fit:cover;object-position:50% 12%;background:#5a4630}#jobsUI .ju-who b,#jobsUI .ju-who small{display:block;line-height:1.25;white-space:nowrap}#jobsUI .ju-who b{font-size:14.5px}#jobsUI .ju-who small{font-size:12.5px;color:#765a36}#jobsUI .ju-who i{font-style:normal;color:#a8331f;font-size:16px}
#jobsUI .ju-up{grid-column:1/-1;padding:8px 12px;border-radius:8px;background:#ffe9a8;box-shadow:inset 0 0 0 1.5px #b9761c;font-size:14px}
#jobsUI .ju-body{display:grid;grid-template-columns:minmax(0,.66fr) minmax(0,1fr);gap:16px}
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
#jobsUI .ju-now{display:grid;gap:6px;padding:10px 12px;border-radius:10px;background:#fff5d588;box-shadow:inset 0 0 0 1px #a5804b88}#jobsUI .ju-now h4,#jobsUI .ju-det h4{margin:0;font-size:14px;color:#6a4620}
/* the tree: x in %, y in px; edges are an svg stretched under the nodes */
#jobsUI .ju-tree{--n:50px;position:relative;height:424px;border-radius:12px;background:#fff8e288;box-shadow:inset 0 0 0 1px #a5804b88}
#jobsUI .ju-tree>svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#jobsUI .ju-tree path{fill:none;stroke:#b79a68;stroke-width:3;stroke-dasharray:2 7;stroke-linecap:round;vector-effect:non-scaling-stroke}#jobsUI .ju-tree path.ok{stroke:#a8702a;stroke-dasharray:none}#jobsUI .ju-tree path.on{stroke:#d9962a;stroke-width:6;stroke-dasharray:none}
#jobsUI .ju-cap{position:absolute;transform:translateY(-50%);font-size:14px;font-weight:700;color:#6a4620;white-space:nowrap}#jobsUI .ju-cap small{font-weight:400;font-size:12.5px;color:#765a36}
#jobsUI .ju-via{position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center;pointer-events:none}#jobsUI .ju-via img{display:block;width:36px;height:36px;filter:drop-shadow(0 1px 2px #0006)}#jobsUI .ju-via.no img{filter:grayscale(.85) brightness(.85)}#jobsUI .ju-via span{padding:0 9px;border-radius:99px;background:#f6e6bf;box-shadow:inset 0 0 0 1.5px #b98a3c;font-size:12.5px;font-weight:700;line-height:20px}
#jobsUI .ju-node{position:absolute;transform:translateY(-50%);margin:0 0 0 calc(var(--n)/-2);min-height:0;display:flex;align-items:center;gap:9px;padding:3px 12px 3px 3px;border:0;border-radius:99px;background:none;box-shadow:none;color:#3a2412;font:inherit;text-align:left;cursor:pointer}
#jobsUI .ju-node.open{background:#f8eac6;box-shadow:inset 0 0 0 1.5px #b98a3c}#jobsUI .ju-node:hover{background:#fff3cf}#jobsUI .ju-node.sel{background:#fff0c0;box-shadow:0 0 0 2px #b9761c}#jobsUI .ju-node:focus-visible{outline:2px solid #7a3b1d;outline-offset:2px}
#jobsUI .ju-orb{position:relative;flex:none;display:grid;place-items:center;width:var(--n);height:var(--n);border-radius:50%;background:radial-gradient(circle at 40% 32%,#fff6d8,#e2bf75);box-shadow:inset 0 0 0 2px #7a4a12,inset 0 0 0 4px #ffe9a8}
#jobsUI .ju-orb img{position:absolute;width:58%;left:21%;top:21%;filter:drop-shadow(0 1px 1px #0007)}#jobsUI .ju-orb.k1 img{width:112%;left:-6%;top:-6%}#jobsUI .ju-orb.k2 img:nth-child(1){left:3%;top:10%}#jobsUI .ju-orb.k2 img:nth-child(2){left:39%;top:32%}#jobsUI .ju-orb.k3 img{width:52%}#jobsUI .ju-orb.k3 img:nth-child(1){left:24%;top:2%}#jobsUI .ju-orb.k3 img:nth-child(2){left:1%;top:42%}#jobsUI .ju-orb.k3 img:nth-child(3){left:47%;top:42%}
#jobsUI .ju-orb.q{background:radial-gradient(circle at 40% 32%,#6d6a86,#2b2740);box-shadow:inset 0 0 0 2px #1d1930,inset 0 0 0 4px #8d86a8;color:#e9e2ff;font-size:24px;font-weight:700}#jobsUI .ju-node.ready .ju-orb.q{box-shadow:inset 0 0 0 2px #7a4a12,inset 0 0 0 4px #ffd766,0 0 0 3px #ffc94777;animation:juReady 1.3s ease-in-out infinite alternate}@keyframes juReady{to{box-shadow:inset 0 0 0 2px #7a4a12,inset 0 0 0 4px #ffe9a8,0 0 0 7px #ffc94755}}
#jobsUI .ju-node.on .ju-orb{box-shadow:inset 0 0 0 2px #7a4a12,0 0 0 3px #ffc947,0 0 0 5px #7a4a12}
#jobsUI .ju-nt{display:block;line-height:1.3;white-space:nowrap}#jobsUI .ju-nt b{display:block;font-size:15px}#jobsUI .ju-nt small{display:block;font-size:12.5px;color:#765a36}#jobsUI .ju-node.lock .ju-nt b{color:#7b6a55}#jobsUI .ju-node.ready .ju-nt small{color:#94500a;font-weight:700}#jobsUI .ju-node.on .ju-nt small{color:#8f2417;font-weight:700}
#jobsUI .ju-det{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 16px;align-items:start;min-height:172px;margin-top:10px;padding:12px 14px;border-radius:10px;background:#fff5d588;box-shadow:inset 0 0 0 1px #a5804b88}#jobsUI .ju-det .tt{display:flex;align-items:center;gap:12px}#jobsUI .ju-det .ju-orb{--n:58px}#jobsUI .ju-det .tt b{font-size:21px;line-height:1.3}#jobsUI .ju-det .go{display:grid;gap:6px;justify-items:stretch}#jobsUI .ju-det .full{grid-column:1/-1}
#jobsUI .ju-gain{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}#jobsUI .ju-gain.two{grid-template-columns:1fr 1fr}#jobsUI .ju-qq{flex:none;display:grid;place-items:center;width:50px;height:50px;border-radius:6px;background:#3a3550;box-shadow:inset 0 0 0 2px #8d86a8;color:#e9e2ff;font-size:22px;font-weight:700}#jobsUI .ju-gain .ju-cc{align-items:center;gap:8px}
#jobsUI .ju-trait{flex:none;display:grid;place-items:center;width:50px;height:50px;border-radius:50%;box-shadow:inset 0 0 0 2px #6b4a1e;background:radial-gradient(#fff3c0,#d49a30);font-size:24px;color:#5a2c0c}
#jobsUI .ju-ln{display:flex;align-items:center;gap:10px;font-size:14px;line-height:1.35}#jobsUI .ju-ln .ju-medal{width:44px;height:44px}#jobsUI .ju-ln .ju-bar{margin:3px 0}#jobsUI .ju-ln em{font-style:normal;padding:0 8px;border-radius:99px;background:#8f2417;color:#fff3d6;font-size:12px}
#jobsUI .ju-key{display:flex;flex-wrap:wrap;gap:4px 16px;padding:2px 4px;font-size:13px;color:#6b4c2b}#jobsUI .ju-key span{display:flex;align-items:center;gap:6px}#jobsUI .ju-key .ju-orb{--n:24px;font-size:13px}#jobsUI .ju-key .rd{box-shadow:inset 0 0 0 2px #ffd766,0 0 0 3px #ffc94777}
#jobsUI .ju-need{display:flex;flex-wrap:wrap;gap:6px}#jobsUI .ju-need span{display:inline-flex;align-items:center;gap:6px;padding:2px 12px 2px 4px;border-radius:99px;background:#f0dcb0;box-shadow:inset 0 0 0 1.5px #b79a68;font-size:13.5px}#jobsUI .ju-need span.ok{background:#dcebc0;box-shadow:inset 0 0 0 1.5px #5f8f3a}#jobsUI .ju-need img{width:28px;height:28px}
#jobsUI .ju-node.new .ju-orb{animation:juNew .9s cubic-bezier(.2,.9,.3,1.3) both}@keyframes juNew{0%{transform:rotateY(180deg) scale(.6);filter:brightness(3)}60%{transform:rotateY(0) scale(1.25);filter:brightness(1.8)}100%{transform:none;filter:none}}
#jobsUI .ju-btn{border:8px solid transparent;border-image:url(assets/ui/battle-btn.webp) 14 fill/8px stretch;background:none;color:#fff3d6;font:700 15px/1.3 inherit;padding:6px 16px;cursor:pointer;text-shadow:0 1px 2px #000a}
#jobsUI .ju-btn.hot{border-image-source:url(assets/ui/battle-btn-hot.webp);color:#3a2408;text-shadow:0 1px #fff7}#jobsUI .ju-btn:disabled{opacity:.5;cursor:default}
@media(prefers-reduced-motion:reduce){#jobsUI *{animation:none!important}}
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
  function stageHtml(P, g, L) {
    const lv = id => P.jobLevel(g, id);
    const prop = id => { const [x, y, w] = PROP[id], why = P.jobWhy(g, id); return `<button class="ju-line ${why ? 'lock' : L.includes(id) ? 'worn' : 'off'} ${id === sel ? 'sel' : ''}" data-sel="${id}" style="left:${x}%;top:${y}%;width:${w}%" aria-label="${esc(P.JOBS[id].name)}" title="${esc(P.JOBS[id].name + (why ? ' · ' + why : ' · Lv.' + lv(id)) + ' · ดูเส้นทาง')}"><img src="assets/ui/jobs/line-${id}.webp" alt=""></button>` };
    const tag = id => { const [x, y] = TAG[id], why = P.jobWhy(g, id); return `<span class="ju-tag ${why ? 'lock' : L.includes(id) ? 'worn' : ''}" style="left:${x / 12.4}%;top:${y / 10.6}%">${why ? '🔒 ' : ''}${esc(P.JOBS[id].name)}${why ? '' : ' <b>Lv.' + lv(id) + '</b>'}</span>` };
    const all = Object.keys(PROP), light = lights(L, L.length ? P.rankOf(g, L[0]) : 0);
    return `<div class="ju-stage"><div class="ju-scene"><img class="bg" src="assets/ui/jobs/stage-plain.webp" alt="">${light.back}${all.filter(k => !FRONT.includes(k)).map(k => prop(k)).join('')}
      <canvas class="ju-hero" width="${HERO_W * 2}" height="${HERO_H * 2}" style="left:50%;top:53.4%"></canvas>${light.front}${FRONT.map(prop).join('')}${all.map(tag).join('')}</div>
      <div class="ju-name"><b>${esc(P.className(g))}</b></div></div>`;
  }
  const cardText = id => (window.CardLore?.get?.('a-' + id)?.use || '');
  const gain = (pic, name, text, off) => `<div class="ju-cc ${off ? 'off' : ''}" title="${esc(text)}">${pic}<div><h5>${esc(name)}</h5><p>${esc(text)}</p></div></div>`, QQ = '<span class="ju-qq">?</span>', TRAIT = '<span class="ju-trait">✦</span>';
  const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
  const mixId = L => window.Progression.mixOf(L)?.id;
  /* the lines of a node, the shown line first (it becomes the main line) */
  const linesOf = (P, id) => P.MIX[id] ? [sel, ...P.MIX[id].lines.filter(k => k !== sel)] : [sel];
  const orb = (lines, known) => known ? `<span class="ju-orb k${lines.length}">${lines.map(k => `<img src="assets/ui/jobs/medal-${k}.webp" alt="">`).join('')}</span>` : '<span class="ju-orb q">?</span>';
  /* one node's state: worn now · found · ready (never worn, but it can be now) · locked */
  function info(P, g, id) {
    const m = P.MIX[id], lines = linesOf(P, id), L = P.jobLines(g);
    if (m) { const on = same(L, lines), known = P.mixFound(g, id), open = P.pathOpen(g, lines), miss = P.pathNeeds(g, lines).filter(n => !n.ok), shut = lines.find(k => P.closedWhy(g, k));
      return { m, lines, known, open, on, st: on ? 'on' : known ? 'known' : open ? 'ready' : 'lock', name: known ? m.name : '???', sub: on ? 'อาชีพตอนนี้' : known && open ? 'ค้นพบแล้ว' : open ? 'พร้อมค้นพบ' : shut ? '🔒 ยังไม่ยอมเป็น ' + P.JOBS[shut].name : miss.length ? (miss[miss.length - 1].quest ? 'ต้องเลื่อนขั้น ' + P.JOBS[miss[miss.length - 1].line].name + ' ก่อน' : 'ต้องมี ' + P.JOBS[miss[miss.length - 1].line].name + ' Lv.' + miss[miss.length - 1].lv) : P.jobWhy(g, sel) || 'ยังเดินไม่ได้' } }
    const n = +id, J = P.JOBS[sel], lv = P.jobLevel(g, sel), known = n === 0 || P.tierFound(g, sel, n), on = L.length === 1 && L[0] === sel && P.rankOf(g, sel) === n, why = P.jobWhy(g, sel);
    return { n, lines, known, open: P.pathOpen(g, lines), on, st: on ? 'on' : known && !why ? 'known' : 'lock', name: known ? J.titles[n] : '???', sub: on ? 'อาชีพตอนนี้' : why && !n ? '🔒 ' + (P.closedWhy(g, sel) ? 'ยังไม่ยอมเป็น' : why) : known ? P.TIER_TH[n] : P.promotion(g, sel)?.n === n ? '⬆ ทำเควสเลื่อนขั้น' : 'ต้องถึง Lv.' + [1, P.JOB_ADV, P.JOB_EXPERT][n] };
  }
  /* the tree of the chosen line: its own three tiers along the top, the five 2-line mixes below, and the four 3-line mixes that grow out of the open one */
  function treeHtml(P, g) {
    const others = ORDER.filter(k => k !== sel && k !== 'adventurer'), lv = k => P.jobLevel(g, k), H = 424, top = 40, row = n => 134 + n * 60, row3 = n => 164 + n * 60;
    const E = [], nd = (id, x, y) => { const i = info(P, g, id); return `<button class="ju-node ${i.st} ${id === node ? 'sel' : ''} ${id === pair ? 'open' : ''} ${id === fresh ? 'new' : ''}" data-node="${id}" style="left:${x}%;top:${y}px" aria-label="${esc(i.name + ' · ' + i.sub)}">${orb(i.lines, i.known)}<span class="ju-nt"><b>${esc(i.name)}</b><small>${esc(i.sub)}</small></span></button>` };
    const edge = (d, i) => E.push([i.on ? 2 : i.known || i.open ? 1 : 0, d]);
    const via = (k, x, y) => `<span class="ju-via ${lv(k) >= P.JOB_ADV ? '' : 'no'}" style="left:${x}%;top:${y}px"><img src="assets/ui/jobs/medal-${k}.webp" alt=""></span>`;
    let h = nd('0', 6, top); [[1, 40, P.JOB_ADV], [2, 73, P.JOB_EXPERT]].forEach(([n, x, need]) => { E.push([P.tierFound(g, sel, n) ? 1 : 0, `M${x - 13} ${top}H${x}`]); h += `<span class="ju-via" style="left:${x - 7.5}%;top:${top}px"><span>Lv.${need}</span></span>` + nd(String(n), x, top) });
    others.forEach((k, n) => { const id = mixId([sel, k]), y = row(n), i = info(P, g, id); edge(`M6 ${top + 25}V${y}H25`, i); h += via(k, 14, y) + nd(id, 25, y) });
    const two = P.MIX[pair]?.lines || [], y0 = row(others.findIndex(k => two.includes(k) && k !== sel));
    others.filter(k => !two.includes(k)).forEach((k, n) => { const id = mixId([...two, k]), y = row3(n), i = info(P, g, id); edge(`M25 ${y0}H56V${y}H74`, i); h += via(k, 63.5, y) + nd(id, 74, y) });
    const open2 = info(P, g, pair);
    return `<div class="ju-tree"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none">${E.sort((a, b) => a[0] - b[0]).map(([c, d]) => `<path class="${['', 'ok', 'on'][c]}" d="${d}"/>`).join('')}</svg>
      <span class="ju-cap" style="left:10%;top:92px">ผสม 2 สาย <small>ทุกสายถึง Lv.${P.JOB_ADV}</small></span><span class="ju-cap" style="left:60%;top:122px">ผสม 3 สาย <small>สายหลัก Lv.${P.JOB_EXPERT} ·  ${esc(open2.known ? open2.name : open2.lines.map(k => P.JOBS[k].name).join(' + '))}</small></span>${h}</div>`;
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
  function detailHtml(P, g, D) {
    const i = info(P, g, node), J = P.JOBS[sel], L = P.jobLines(g), lv = P.jobLevel(g, sel), why = P.jobWhy(g, sel), jp = P.jobsOf(g).jobs[sel]?.jp || 0, max = lv >= P.JOB_MAX, need = P.jobNeed(lv);
    const worn = same(L, i.lines), main = worn && L[0] === sel, needs = P.pathNeeds(g, i.lines);
    const label = main ? '✓ ใช้อยู่' : !i.open ? '🔒 ยังเดินไม่ได้' : worn ? 'ตั้ง ' + J.name + ' เป็นสายหลัก' : i.m ? i.known ? 'เป็น ' + i.name : 'ค้นพบเส้นทางนี้' : 'เดินสาย ' + J.name;
    const go = `<div class="go"><button class="ju-btn hot" data-wear="1" ${main || !i.open ? 'disabled' : ''}>${esc(label)}</button></div>`;
    const need1 = needs.length ? `<div class="ju-need full">${needs.map(n => `<span class="${n.ok ? 'ok' : ''}"><img src="assets/ui/jobs/medal-${n.line}.webp" alt="">${n.ok ? '✓' : ''} ${esc(P.JOBS[n.line].name)} Lv.${n.lv}${n.ok ? '' : n.quest ? ' <small>ผ่านเควส "' + esc(n.quest) + '" ก่อน</small>' : ' <small>ตอนนี้ ' + n.now + '</small>'}${n.opens ? ' <small>เพื่อเปิดสาย ' + esc(P.JOBS[n.opens].name) + '</small>' : ''}</span>`).join('')}</div>` : '';
    const sample = i.known && sampleNames[node] ? `<canvas hidden class="ju-sample" width="288" height="448" style="width:72px;height:112px;flex:none" title="ตัวอย่างชุดบน${sampleNames[node]} · แสดงภาพเท่านั้น" aria-label="ตัวอย่างชุดบน${sampleNames[node]}"></canvas>` : '';
    const head = (name, desc) => `<div class="tt">${orb(i.lines, i.known)}${sample}<div class="ju-grow"><b>${esc(name)}</b><div class="ju-muted">${desc}</div></div></div>${go}`;
    if (i.m) return `<div class="ju-det">${head(i.name, i.known ? esc(i.m.desc) : esc(i.lines.map(k => P.JOBS[k].name).join(' + ')) + ' · ' + (i.open ? 'พร้อมแล้ว ลองเดินดูถึงจะรู้ว่าเป็นอะไร' : 'ทำเงื่อนไขให้ครบก่อน'))}${need1}
      <div class="ju-gain two full">${i.known ? gain(art(node), D[node]?.name || node, 'การ์ดประจำอาชีพ · ' + cardText(node)) + gain(TRAIT, 'พาสซีฟ', P.traitText(i.m)) : gain(QQ, '???', 'การ์ดประจำอาชีพ', true) + gain(QQ, '???', 'พาสซีฟประจำอาชีพ', true)}</div></div>`;
    const up = P.promotion(g, sel), cards = J.cards.map((k, n) => lv >= P.CARD_LV[n] ? gain(art(k), D[k]?.name || k, 'ได้แล้ว · Lv.' + P.CARD_LV[n]) : gain(QQ, '???', 'การ์ด Lv.' + P.CARD_LV[n], true)).join('');
    return `<div class="ju-det">${head(i.name, i.known ? esc(J.desc) + ' · พาสซีฟ ' + esc(J.tierText[i.n]) : 'ไปให้ถึง Lv.' + [1, P.JOB_ADV, P.JOB_EXPERT][i.n] + ' ถึงจะรู้')}
      <div class="ju-row full"><b>Lv.${lv}</b><div class="ju-bar ju-grow" style="--c:${J.col}"><i style="width:${max ? 100 : Math.min(100, jp / need * 100)}%"></i></div><span class="ju-muted">${why ? '🔒 ' + esc(why) : max ? 'เลเวลสูงสุด' : 'แต้มอาชีพ ' + jp + ' / ' + need}</span>${modChips(J.mods)}</div>${up ? `<div class="ju-up">⬆ <b>พร้อมเลื่อนเป็น ${up.name}</b> · เควส "${esc(up.quest)}" · ${esc(up.text)} · ทำครั้งเดียวได้ทั้งทีม</div>` : ''}${g.who ? `<p class="ju-hint full">${esc(allyText(P, g, i.n))}</p>` : `<div class="ju-gain full">${cards}</div>`}</div>`;
  }
  /* what a line does for a companion: he keeps his own weapon and skill, the class changes his figures */
  const allyText = (P, g, n) => P.innateOf(g, g.who) === sel ? 'สายประจำตัว · ค่าพลังเริ่มต้นรวมขั้น Basic ไว้แล้ว ขั้นนี้ให้ ' + P.JOBS[sel].tierText[n] : 'ใช้อาวุธและท่าประจำตัวเดิม สายนี้เปลี่ยนค่าพลังและพาสซีฟของเขา';
  /* the lines worn now, how far each has come, and what the marks of the tree mean */
  function nowHtml(P, g, L) {
    const line = (k, n) => { const lv = P.jobLevel(g, k), jp = P.jobsOf(g).jobs[k]?.jp || 0, max = lv >= P.JOB_MAX, next = [P.JOB_ADV, P.JOB_EXPERT][P.tierOf(lv)], up = P.promotion(g, k);
      return `<div class="ju-ln">${medal(k)}<div class="ju-grow"><b>${esc(P.JOBS[k].name)} Lv.${lv}</b> ${n || L.length < 2 ? '' : '<em>สายหลัก</em>'}<div class="ju-bar" style="--c:${P.JOBS[k].col}"><i style="width:${max ? 100 : Math.min(100, jp / P.jobNeed(lv) * 100)}%"></i></div><span class="ju-muted">${up ? '⬆ พร้อมเลื่อนเป็น ' + up.name : next ? 'อีก ' + (next - lv) + ' เลเวลถึง ' + P.TIER_TH[P.tierOf(next)] : 'ถึง Expert แล้ว'}</span></div></div>` };
    return `<div class="ju-now"><h4>${L.length ? 'สายที่เดินอยู่' : 'ยังไม่เลือกสาย'}</h4>${L.map(line).join('')}<p class="ju-hint">${L.length ? 'ชนะแล้วแต้มอาชีพเข้า ' + esc(P.JOBS[L[0]].name) + (L.length > 1 ? ' ซึ่งเป็นสายหลัก' : '') + ' · เปลี่ยนอาชีพได้ฟรีนอกการต่อสู้' : 'กดอาวุธบนแท่นเพื่อดูว่าสายนั้นไปต่อทางไหนได้ แล้วกดปุ่มเดินสายทางขวา'}</p></div>
      <div class="ju-key"><span><i class="ju-orb"></i>ค้นพบแล้ว</span><span><i class="ju-orb q rd">?</i>พร้อมค้นพบ</span><span><i class="ju-orb q">?</i>เงื่อนไขยังไม่ครบ</span></div>`;
  }
  /* the tree opens on what is worn when that line is in it, else on the line itself */
  function pick(P, g, id) { sel = P.JOBS[id]?.titles ? id : 'warrior'; const L = P.jobLines(g), mine = L.includes(sel), m = mine && P.mixOf(L), other = ORDER.find(k => k !== sel);
    pair = mixId([sel, mine && L.length > 1 ? L.find(k => k !== sel) : other]); node = m ? m.id : String(P.rankOf(g, sel)) }
  let key = null;
  function close() { removeEventListener('keydown', key, true); key = null; document.getElementById('jobsUI')?.remove() }
  function draw() {
    const P = window.Progression, g = G(); if (!P || !g) return; css(); const old = document.getElementById('jobsUI'), was = old?.querySelector('.ju-pn')?.scrollTop || 0, foc = old?.contains(document.activeElement) ? document.activeElement : null, back = foc?.dataset.node ? `[data-node="${foc.dataset.node}"]` : foc?.dataset.sel ? `[data-sel="${foc.dataset.sel}"]` : '.ju-node.sel';
    if (!sel) pick(P, g, P.jobsOf(g).job);
    const D = window.TacticsDecks?.COMBAT || {}, L = P.jobLines(g), n = P.foundCount(g), d = document.createElement('div'); d.id = 'jobsUI';
    d.innerHTML = `<div class="ju-pn" role="dialog" aria-label="อาชีพ"><button class="ju-x" data-x="1" title="ปิด (Esc)" aria-label="ปิด">✕</button><div class="ju-rib"><b>เส้นทางอาชีพ</b></div><div class="ju-count">ค้นพบ <b>${n.n} / ${n.all}</b><div class="ju-bar"><i style="width:${n.n / n.all * 100}%"></i></div></div>
      ${P.teamKeys ? teamHtml(P, G0()) : ''}<div class="ju-body"><div class="ju-left">${stageHtml(P, g, L)}${nowHtml(P, g, L)}</div><div>${treeHtml(P, g)}${detailHtml(P, g, D)}</div></div></div>`;
    old?.remove(); document.body.append(d); fresh = ''; kit(); paintSample(d.querySelector('.ju-sample'), node); paintHero(d.querySelector('.ju-hero'), P, g); d.querySelector('.ju-pn').scrollTop = was; d.querySelector(back)?.focus({ preventScroll: true });
    if (!key) addEventListener('keydown', key = e => { if (!document.getElementById('jobsUI')) return close(); if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() } }, true);
    const keep = () => { try { save() } catch (er) { window.WorldState?.commit?.() } };
    d.onclick = e => { const t = e.target; if (t === d || t.closest('[data-x]')) return close();
      const it = t.closest('[data-sel]'); if (it) { pick(P, g, it.dataset.sel); return draw() }
      const nd = t.closest('[data-node]'); if (nd) { node = nd.dataset.node; if (P.MIX[node]?.lines.length === 2) pair = node; return draw() }
      const wb = t.closest('[data-who]'); if (wb) { who = wb.dataset.who; sel = null; return draw() }
      const b = t.closest('[data-wear]'); if (!b || b.disabled) return; const r = P.wearPath(g, linesOf(P, node)); if (!r) return;
      if (r.fresh) fresh = node; if (!r.mix) node = String(P.rankOf(g, sel)); keep(); window.StoryToast?.((r.fresh ? 'ค้นพบอาชีพใหม่: ' : 'เปลี่ยนอาชีพเป็น ') + P.className(g), 'quest'); draw() };
  }
  window.JobsUI = { open: (id, person) => { sel = null; who = typeof person === 'string' ? person : 'hero'; const P = window.Progression, g = G(); if (P && g && typeof id === 'string' && P.JOBS[id]) pick(P, g, id); draw() } };
})();
