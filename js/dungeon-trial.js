/* v98.1725 · หน้าทดลองดันเจียน (dungeon-trial.html) — แยกจากเกม ไม่แตะเซฟ: เปิดทีละห้องด้วย battle-field.html?walk=… ส่งเลือดและของต่อระหว่างห้อง แล้วสรุปผลกับความลื่น
   dungeon-trial.html?go=1 = เริ่มเลย · &room=2 = เริ่มที่ห้องนั้น · &sure=1 = เจอฝูงทุกห้อง */
(function () {
  'use strict';
  const Q = new URLSearchParams(location.search), P = Dungeons.get(Q.get('place')) || Dungeons.get('den'), cover = document.getElementById('cover'), page = document.getElementById('page'), fps = document.getElementById('fps');
  const MATES = { bram: ['บรัม', 54], kier: ['เคียร์', 48], luna: ['ลูน่า', 44], mil: ['มิล', 42] }, HERO = 80, LEVEL = 3;
  let run, hp, party, frame = null, perf = [], sure = false, room = 0, waiting = 0;
  const show = html => { page.innerHTML = html; cover.classList.remove('off') };
  function menu() {
    frame?.remove(); frame = null; fps.hidden = true;
    show(`<h1>${P.name}</h1><p>หน้าทดลอง ไม่แตะเซฟ เดินสำรวจถ้ำแบบเดินในเมือง ถ้าเจอฝูงหมาป่าจะสู้กันตรงห้องที่ยืนอยู่</p><p>ก่อนถูกล้อมจะมีสัญญาณเตือนเสมอ เห็นตาวาวแล้วยังพอมีเวลาเดินไปหาที่ยืนดี ๆ หรือออกจากห้อง</p>
<form><fieldset><legend>เพื่อนร่วมทาง (เลือกได้ถึง 3 คน)</legend>${Object.entries(MATES).map(([k, [n]], i) => `<label class="o"><input type="checkbox" name="m" value="${k}"${i < 2 ? ' checked' : ''}>${n}</label>`).join('')}</fieldset>
<fieldset><legend>สำหรับทดสอบ</legend><label class="o"><input type="checkbox" name="sure">เจอฝูงแน่ ๆ จนครบจำนวนศึก</label></fieldset><button>เข้าถ้ำ</button></form>`);
    const f = page.querySelector('form'), picks = () => [...f.querySelectorAll('[name=m]:checked')];
    f.onchange = e => { if (e.target.name === 'm' && picks().length > 3) e.target.checked = false }; f.onsubmit = e => { e.preventDefault(); begin(picks().map(x => x.value), f.sure.checked) };
  }
  function begin(keys, always) { sure = always; perf = []; hp = HERO; party = keys.map(k => ({ key: k, hp: MATES[k][1], max: MATES[k][1] })); run = { from: -1, fights: 0, gold: 0, opened: [], rested: [], done: [] }; open(+Q.get('room') || 0) }
  function open(i) {
    room = i; const r = P.rooms[i], lair = !!r.lair, old = frame;
    const q = new URLSearchParams({ battle: 1, embed: 1, scene: r.scene, biome: r.biome, walk: P.id + ':' + i, run: JSON.stringify(run), hhp: hp, hmax: HERO, party: party.filter(p => p.hp > 0).map(p => [p.key, p.hp, p.max, 'charge', LEVEL, 1].join(':')).join(','), title: lair ? 'จ่าฝูง' : 'ฝูงหมาป่า', noitems: 1, m: 'wolf', hp: 1.0 });
    if (r.poi) q.set('poi', r.poi); if (sure) q.set('sure', 1); for (const k of ['look', 'dbg']) if (Q.has(k)) q.set(k, Q.get(k));
    show(`<h1>${r.name}</h1><p>${old ? 'กำลังเดินต่อ' : 'กำลังเข้าถ้ำ'}</p><div id="bar"><i></i></div>`); waiting = performance.now();
    setTimeout(() => { old?.remove(); frame = document.createElement('iframe'); frame.title = r.name; frame.src = 'battle-field.html?' + q; document.body.prepend(frame) }, old ? 460 : 0);
  }
  const TITLE = { win: 'ล้มจ่าฝูงได้แล้ว', out: 'ออกจากถ้ำแล้ว', lose: 'ทีมล้มในถ้ำ', flee: 'หนีออกจากถ้ำได้' };
  function end(kind) {
    fps.hidden = true; frame?.remove(); frame = null; const lairs = P.rooms.flatMap((r, i) => r.lair ? [i] : []), won = lairs.every(i => run.done.includes(i)), k = kind === 'out' && won ? 'win' : kind, N = { walk: 'เดิน', fight: 'สู้' };
    show(`<h1>${TITLE[k]}</h1><p>${k === 'win' ? 'รางวัลของถ้ำนี้ ' + P.reward + ' ทอง (ตัวเลขเดิมของเกม)' : 'ในหน้าทดลองนี้ของที่เก็บมาไม่หาย กติกาจริงยังรอเลือก'}</p><table><tr><td>ศึกระหว่างทาง</td><td>${run.fights}/${Dungeons.RULES.maxFights}</td></tr><tr><td>ทองจากหีบ</td><td>${run.gold}</td></tr><tr><td>เลือดตัวเอก</td><td>${hp}/${HERO}</td></tr>
${perf.map(p => ['walk', 'fight'].filter(m => p[m]).map(m => `<tr><td>${P.rooms[p.room].name} · ${N[m]}</td><td>${p[m].avg} fps · ช้าสุด 1% ${p[m].low} fps</td></tr>`).join('')).join('')}${perf.length ? `<tr><td>เวลาโหลดห้องเฉลี่ย</td><td>${(perf.reduce((a, p) => a + p.load, 0) / perf.length).toFixed(1)} วินาที</td></tr>` : ''}</table><button>ลองอีกครั้ง</button>`);
    page.querySelector('button').onclick = menu;
  }
  let load = 0;
  addEventListener('message', e => {
    if (!frame || e.source !== frame.contentWindow || !e.data) return; const d = e.data;
    if (d.type === 'agrenor-battle-progress') { const b = page.querySelector('#bar i'); if (b) b.style.width = Math.round(d.p * 100) + '%' }
    else if (d.type === 'agrenor-battle-ready') { load = (performance.now() - waiting) / 1000; cover.classList.add('off'); fps.hidden = false; frame.focus() }
    else if (d.type === 'agrenor-dungeon') { run = d.run; hp = d.hp; for (const p of d.party) { const o = party.find(x => x.key === p.key); if (o) o.hp = p.hp } perf.push({ room, load, ...d.perf }); if (typeof d.to === 'number' && d.to >= 0) open(d.to); else end(d.to === -1 ? 'out' : d.to) }
  });
  setInterval(() => { try { const p = frame?.contentWindow?.DungeonWalk, f = p?.perf(), m = f && f[p.walking ? 'walk' : 'fight']; if (m) fps.textContent = m.avg + ' fps' } catch (e) { } }, 1000);
  window.__TRIAL = { open, state: () => ({ run, hp, party, room, perf }), frame: () => frame };
  if (Q.get('go') === '1') begin(['bram', 'kier'], Q.get('sure') === '1'); else menu();
})();
