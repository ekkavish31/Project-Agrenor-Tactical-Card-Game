/* v98.1700 · "ดูรวม" of battle-check.html (user, 27 Dec 2026: "ตัวพรีวิว ... ต่อเข้ากับ asset, animation ที่เกมจริงใช้อยู่ ... จะได้ไม่ต้องอัดคลิปใหม่ทุกครั้ง"): everybody of one group moving at once.
   Nothing is recorded: every card is drawn each frame by the game's own drawing code in the battle frame (MonsterArt, VillagerDraw, TownFolk), so a new picture or a new pose shows the next time the page is opened.
   A monster with no picture of the pose asked for is marked: that is the list of pictures still missing.
     CheckLive.groups() → [[id, name, head]]  ·  start({ W, id, dir, kinds, speed(), box, open(item id), lacks(names) })  ·  stop() */
(function (root) {
  'use strict';
  const POSES = [['idle', 'ยืน'], ['walk', 'เดิน'], ['windup', 'ง้าง'], ['strike', 'ฟาด'], ['guard', 'กัน'], ['hit', 'โดนตี'], ['down', 'ล้ม']], BEAT = 1800, REST = 350;
  const groups = () => [...POSES.map(([p, n]) => ['live:mon:' + p, 'มอนสเตอร์ · ' + n, 'มอนสเตอร์ทุกตัว']), ['live:who:walk', 'คนมีชื่อ · เดิน', 'คนในเมือง'], ['live:who:idle', 'คนมีชื่อ · ยืน', 'คนในเมือง'], ['live:folk:walk', 'ชาวเมือง · เดิน', 'คนในเมือง'], ['live:folk:idle', 'ชาวเมือง · ยืน', 'คนในเมือง']];
  let raf = 0, eye = null;
  function stop() { cancelAnimationFrame(raf); raf = 0; eye?.disconnect(); eye = null }
  const SIZE = 220;
  /* named people: one card for each set of pictures, not for each person who wears it */
  function people(W, folk) {
    if (folk) return (W.TownFolk?.LOOKS || []).filter(l => /^kit0-/.test(l.id)).map((l, i) => ({ name: 'ชาวเมือง ' + (i + 1), look: { sprite: l.id } }));
    const seen = new Set(), out = []; for (const p of Object.values(W.VillageLife?.P || {})) { const s = p.look?.sprite; if (!s || seen.has(s)) continue; seen.add(s); out.push({ name: p.name.replace('{name}', 'ตัวเอก'), look: p.look }) } return out;
  }
  function start(o) {
    stop(); const { W } = o, [, group, pose] = o.id.split(':'), mon = group === 'mon', list = mon ? o.kinds : people(W, group === 'folk'), lack = new Set(); let told = null;
    const cards = list.map(x => {
      const b = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('span'), s = document.createElement('small'); c.width = c.height = SIZE; n.textContent = x.name; b.append(c, n, s); b.disabled = !mon; if (mon) b.onclick = () => o.open('loop:foe:' + x.key);
      return { x, b, g: c.getContext('2d'), s, on: true };
    });
    o.box.replaceChildren(...cards.map(c => c.b)); eye = new IntersectionObserver(all => { for (const e of all) { const c = cards.find(k => k.b === e.target); if (c) c.on = e.isIntersecting } }); cards.forEach(c => eye.observe(c.b));   /* only the cards on the screen are drawn */
    let t = 0, last = performance.now();
    const mark = (c, text) => { if (c.s.textContent === text) return; c.s.textContent = text; c.b.classList.toggle('lack', !!text); if (text) lack.add(c.x.name); else lack.delete(c.x.name) };
    function monster(c) {
      const { g, x } = c, M = W.MonsterArt, once = !['idle', 'walk'].includes(pose), wait = once && t % BEAT < REST, v = { walking: pose === 'walk', pose: ['windup', 'strike'].includes(pose) && !wait ? pose : 'idle', hitUntil: pose === 'hit' && !wait ? t + 1 : 0, guardUntil: pose === 'guard' && !wait ? t + 1 : 0 };
      if (x.code) { W.CodeMonsters?.draw(g, x.key, { x: SIZE / 2, y: SIZE * .9, h: SIZE * .72, dir: o.dir, t, hp: pose === 'down' ? 0 : 1, hit: null, walking: v.walking, pose: ['windup', 'strike'].includes(v.pose) ? 'attack' : v.pose, seed: 1 }); return mark(c, '') }
      const clip = M?.resolveClip(x.art, o.dir, pose), f = M?.frame(x.art, o.dir, v, pose === 'down' && !wait ? 0 : 1, t, 'live-' + x.key);
      mark(c, clip ? '' : 'ไม่มีภาพท่านี้');
      if (f) { const h = SIZE * .84 * (f.renderHeight || 1), k = Math.min(1, SIZE * 1.02 / (h * f.sw / f.sh)), H = h * k, w = H * f.sw / f.sh, p = f.pivot || [.5, .95]; g.save(); g.translate(SIZE / 2, SIZE * .93); if (f.flip) g.scale(-1, 1); g.drawImage(f.image, f.sx, f.sy, f.sw, f.sh, -w * p[0], -H * p[1], w, H); g.restore(); return }
      const back = ['NE', 'NW'].includes(o.dir), i = (c.still ||= (() => { const q = new Image(); q.onerror = () => { q.onerror = null; q.src = 'assets/enemies/' + x.img + '.webp' }; q.src = 'assets/enemies/' + x.img + (back ? '-back' : '') + '.webp'; return q })());
      if (i.naturalWidth) { const h = SIZE * .8, w = h * i.naturalWidth / i.naturalHeight; g.save(); g.translate(SIZE / 2, SIZE * .93); if (['SE', 'NE'].includes(o.dir)) g.scale(-1, 1); g.drawImage(i, -w / 2, -h, w, h); g.restore() }
    }
    const step = now => {
      raf = requestAnimationFrame(step); t += Math.min(100, now - last) * o.speed(); last = now;
      for (const c of cards) { if (!c.on && c.seen) continue; c.seen = true; c.g.clearRect(0, 0, SIZE, SIZE); if (mon) monster(c); else W.VillagerDraw(c.g, c.x.look, SIZE / 2, SIZE * .93, t, { walking: pose === 'walk', face: o.dir, scale: 2, phase: 0 }) }
      const now2 = [...lack].join(); if (mon && now2 !== told) { told = now2; o.lacks([...lack]) }
    };
    raf = requestAnimationFrame(step);
  }
  root.CheckLive = { groups, start, stop, running: () => !!raf };
})(window);
