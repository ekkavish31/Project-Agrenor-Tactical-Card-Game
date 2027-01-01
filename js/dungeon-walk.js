/* v98.1725 · เดินสำรวจในสนามรบ (user: เดินแบบในเมือง แล้วสู้ในห้องเดิม) — ใช้เมื่อ battle-field.html ถูกเปิดด้วย ?walk=<ดันเจียน>:<ห้อง>&run=<json>
   สนาม ตัวละคร กล้อง และการต่อสู้เป็นของ js/town-battle.js ทั้งหมด ไฟล์นี้มีแค่ช่วงเดิน: ตัวเอกเดินอิสระ เพื่อนเดินตามรอย สัญญาณเตือน หีบ กองไฟ ทางออก
   แล้วจัดทุกคนลงช่องและส่งต่อให้การต่อสู้เริ่มตรงที่ยืนอยู่ · ชนะแล้วกลับมาเดินต่อในห้องเดิม
     run = { from: มาจากห้องไหน, fights, gold, opened: ['ห้อง:หีบ'], rested: [ห้อง], done: [ห้องที่จบศึกแล้ว] }
   ส่งให้หน้าที่ครอบอยู่: { type: 'agrenor-dungeon', to: ห้อง | -1 | 'lose' | 'flee', run, hp, party, perf }
   ปุ่ม: คลิก / WASD / ลูกศร = เดิน · E = เปิด พัก หรือออก */
(function (root) {
  'use strict';
  const Q = new URLSearchParams(location.search), D = root.Dungeons, [pid, rid] = (Q.get('walk') || '').split(':'), P = D?.get(pid), I = +rid || 0, ROOM = P?.rooms[I];
  if (!ROOM) return;
  const RUN = Object.assign({ from: -1, fights: 0, gold: 0, opened: [], rested: [], done: [], people: {} }, (() => { try { return JSON.parse(Q.get('run') || '{}') } catch (e) { return {} } })());
  const R = D.RULES, SPEED = 3.4, GAP = .95, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const W = root.DungeonWalk = { on: true, walking: false, boss: ROOM.lair?.boss || null, room: ROOM, run: RUN };
  let A = null, st = null, foes = [], g = null, me = null, team = [], trail = [], way = [], goal = null, steps = 0, foot = 0, at = null, told = 0, eyes = [], hud = null, left = false;
  const CALM = !!P.calm, folk = CALM ? ROOM.people.filter(p => p.id in RUN.people) : [], LINES = CALM ? ROOM.people : [];   /* v98.1818 · a place that is only walked in */
  W.people = () => folk; let near1 = null; const eye = { hp: 1, vu: 0, vv: 0 }, gaze = () => { eye.vu = me.vu * .5 - .5; eye.vv = me.vv * .5 - .5 };   /* the whole yard stays in the picture */
  const keys = new Set(), left3 = () => RUN.done.includes(I), key = (k, c) => k + ':' + c;

  /* ---------- เริ่มห้อง ---------- */
  W.start = api => {
    A = api; st = A.st(); me = A.hero(); team = A.allies().filter(a => a.hp > 0);
    g = { open: (u, v) => (A.cells().get(u + ',' + v) || 'blocked') !== 'blocked' && !(ROOM.lair && foes.some(f => f.hp > 0 && f.u === u && f.v === v)), level: (u, v) => root.FieldHeight ? FieldHeight.level(u, v) : 0 };
    foes = A.foes(); if (!ROOM.lair || left3()) st.units.splice(0, st.units.length, ...st.units.filter(u => u.side !== 'monster')); if (left3()) foes = [];
    at = left3() ? null : D.plan(ROOM, RUN.fights, Q.has('sure') ? () => 0 : Math.random);
    const door = ROOM.exits.find(e => e.to === RUN.from); if (door) { const c = door.cells[door.cells.length >> 1], n = inside(c); put(me, n) }
    team.forEach((a, i) => { const c = near({ u: Math.floor(me.vu), v: Math.floor(me.vv) }, [me, ...team.slice(0, i)]); if (c) put(a, c) });
    trail = [...team].reverse().map(a => ({ x: a.vu, y: a.vv })); trail.push({ x: me.vu, y: me.vv });
    hudMake(); resume(); if (!CALM) say(P.name + ' · ' + ROOM.name, 2600);
  };
  const isExit = (u, v) => ROOM.exits.find(e => e.cells.some(c => c.u === u && c.v === v));
  const inside = c => { const q = [c], seen = new Set([c.u + ',' + c.v]); for (const n of q) { if (!isExit(n.u, n.v)) return n; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const m = { u: n.u + a, v: n.v + b }, k = m.u + ',' + m.v; if (!seen.has(k) && g.open(m.u, m.v)) { seen.add(k); q.push(m) } } } return c };
  const put = (u, c) => { u.u = c.u; u.v = c.v; u.vu = c.u + .5; u.vv = c.v + .5; u.idle0 = { u: u.u, v: u.v, face: u.face } };
  /* ช่องว่างที่ใกล้ที่สุดซึ่งเดินถึงกัน ไม่ทับใคร */
  function near(c, not, skip = 0) {
    const q = [{ u: c.u, v: c.v }], seen = new Set([c.u + ',' + c.v]);
    for (const n of q) { if (g.open(n.u, n.v) && !not.some(o => o.u === n.u && o.v === n.v) && !(skip-- > 0)) return n;
      for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const m = { u: n.u + a, v: n.v + b }, k = m.u + ',' + m.v; if (seen.has(k) || !g.open(m.u, m.v) || Math.abs(g.level(m.u, m.v) - g.level(n.u, n.v)) > 1) continue; seen.add(k); q.push(m) } }
    return null;
  }
  function resume() { if (CALM) gaze(); W.walking = true; A.busy(true); A.look(CALM ? eye : me); document.body.classList.add('dg-walk'); sync() }

  /* ---------- เดิน ---------- */
  const facing = (u, dx, dy) => { const a = Math.abs(dx), b = Math.abs(dy), across = u.dir === 'SE' || u.dir === 'NW'; if (Math.max(a, b) < 1e-4) return; const x = across ? a * 1.3 >= b : a > b * 1.3; u.dir = u.face = x ? (dx > 0 ? 'SE' : 'NW') : (dy > 0 ? 'SW' : 'NE') };
  const keyDir = () => {
    const x = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0), y = (keys.has('s') ? 1 : 0) - (keys.has('w') ? 1 : 0); if (!x && !y) return null;
    const B = root.FieldLive?.basis, r = B ? [B.right[0], B.right[2]] : [Math.SQRT1_2, -Math.SQRT1_2], n = B ? B.near : [Math.SQRT1_2, Math.SQRT1_2], a = r[0] * x + n[0] * y, b = r[1] * x + n[1] * y, l = Math.hypot(a, b); return [a / l, b / l] };
  W.step = dt => {
    if (!W.walking || left) return; let dx = 0, dy = 0; const c = A.cells().get(Math.floor(me.vu) + ',' + Math.floor(me.vv)), max = SPEED * (c === 'slow' ? .6 : 1) * Math.min(dt, .05), k = talking() ? null : keyDir();
    if (k) { way = []; goal = null; dx = k[0] * max; dy = k[1] * max }
    else if (way.length) { const p = way[0], q = Math.hypot(p.x - me.vu, p.y - me.vv); if (q <= max) { way.shift(); dx = p.x - me.vu; dy = p.y - me.vv } else { dx = (p.x - me.vu) / q * max; dy = (p.y - me.vv) / q * max } }
    const x0 = me.vu, y0 = me.vv, ok = (x, y) => D.stand(g, x, y) && Math.abs(g.level(Math.floor(x), Math.floor(y)) - g.level(Math.floor(me.vu), Math.floor(me.vv))) <= 1;
    if (dx || dy) { if (ok(me.vu + dx, me.vv + dy)) { me.vu += dx; me.vv += dy } else if (ok(me.vu + dx, me.vv)) me.vu += dx; else if (ok(me.vu, me.vv + dy)) me.vv += dy; else way = [] }
    const moved = Math.hypot(me.vu - x0, me.vv - y0);
    if (moved > 1e-5) {
      me.walking = true; facing(me, me.vu - x0, me.vv - y0); A.camBack(); me.u = Math.floor(me.vu); me.v = Math.floor(me.vv);
      trail.push({ x: me.vu, y: me.vv }); if (trail.length > 900) trail.splice(0, 200); if (CALM) gaze(); steps += moved; foot += moved; if (foot > .8) { foot = 0; A.sfx('step', .3) } follow(max); signs();
    } else if (goal && !way.length) { const G = goal; goal = null; if (!G.exit || isExit(me.u, me.v) === G.exit) act(G) }
    prompt();
  };
  /* เพื่อนเดินตามรอยเท้าของตัวเอก จึงไม่มีวันชนกำแพง */
  function follow(max) {
    team.forEach((a, i) => { let need = GAP * (i + 1), p = trail[trail.length - 1], to = null; for (let k = trail.length - 2; k >= 0; k--) { const q = trail[k], l = Math.hypot(p.x - q.x, p.y - q.y); if (l >= need) { const f = need / l; to = { x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f }; break } need -= l; p = q } if (!to) return;
      const dx = to.x - a.vu, dy = to.y - a.vv, l = Math.hypot(dx, dy); if (l < .004) return; const s = Math.min(l, max * 1.6); a.vu += dx / l * s; a.vv += dy / l * s; a.walking = true; facing(a, dx, dy); a.u = Math.floor(a.vu); a.v = Math.floor(a.vv) });
  }
  W.click = (cell, p) => {
    if (left || talking()) return; const T = things().find(t => Math.hypot(t.u + .5 - p.u, t.v + .5 - p.v) < .95), e = isExit(cell.u, cell.v); let to = { x: p.u, y: p.v };
    if (T) { const side = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ u: T.u + a, v: T.v + b })).filter(c => g.open(c.u, c.v)).sort((a, b) => Math.hypot(a.u + .5 - me.vu, a.v + .5 - me.vv) - Math.hypot(b.u + .5 - me.vu, b.v + .5 - me.vv))[0]; if (side) to = { x: side.u + .5, y: side.v + .5 } }
    else if (Math.floor(p.u) !== cell.u || Math.floor(p.v) !== cell.v) to = { x: cell.u + .5, y: cell.v + .5 };
    way = D.walkway(g, { x: me.vu, y: me.vv }, to); goal = T || (e && { exit: e });
  };
  const talking = () => !!root.BattleTalk?.busy?.();

  /* ---------- สัญญาณเตือน แล้วค่อยสู้ ---------- */
  function signs() {
    if (CALM) return;
    if (ROOM.lair) { const b = foes.find(f => f.boss && f.hp > 0); if (!b) return; const q = Math.hypot(b.vu - me.vu, b.vv - me.vv); if (q <= ROOM.lair.warn && told < 1) { told = 1; say(ROOM.signs[0], 4200, 1); A.sfx('cast', .3) } if (q <= ROOM.lair.wake) fight(); return }
    const s = D.stage(at, steps); if (s > told && s < 3) { told = s; say(ROOM.signs[s - 1], 3800, 1); A.sfx('cast', .35); if (s === 2) { eyes = D.hideouts(ROOM, { u: me.u, v: me.v }, foes.length); glance(eyes[0]) } }
    if (s === 3) fight();
  }
  /* กล้องเหลือบไปทางตาวาวแวบหนึ่ง ให้รู้ว่ามันอยู่ทิศไหน แล้วกลับมาที่ตัวเอก */
  function glance(e) { if (!e) return; A.look({ hp: 1, vu: (me.vu + (e.u + .5) * 2) / 3, vv: (me.vv + (e.v + .5) * 2) / 3 }); setTimeout(() => { if (W.walking) A.look(me) }, 1500) }
  function fight() {
    way = []; goal = null; W.walking = false; document.body.classList.remove('dg-walk'); sync(); const all = [me, ...team], done = []; for (const u of all) { const c = near({ u: Math.floor(u.vu), v: Math.floor(u.vv) }, done); put(u, c); u.walking = false; done.push(u) }
    if (!ROOM.lair) { if (!eyes.length) eyes = D.hideouts(ROOM, me, foes.length); foes.forEach((f, i) => { const d = eyes[i % eyes.length], c = near(d, done); put(f, c); done.push(f) }); st.units.push(...foes) }
    for (const f of foes) f.dir = f.face = A.dirTo(f, me); for (const u of all) { const f = [...foes].sort((a, b) => Math.hypot(a.u - u.u, a.v - u.v) - Math.hypot(b.u - u.u, b.v - u.v))[0]; u.dir = u.face = A.dirTo(u, f) }
    for (const u of [...all, ...foes]) u.idle0 = { u: u.u, v: u.v, face: u.face }; eyes = []; at = null; A.look(null); A.busy(false); A.fight();
  }
  /* ศึกจบ: แพ้หรือหนี = ออกจากถ้ำ · ชนะ = เก็บสนามแล้วเดินต่อ */
  W.fought = out => {
    if (out !== 'win') return leave(out === 'flee' ? 'flee' : 'lose');
    if (!ROOM.lair) RUN.fights++; RUN.done.push(I); st.units.splice(0, st.units.length, ...st.units.filter(u => u.side !== 'monster')); foes = [];
    for (const u of [me, ...A.allies()]) { if (u.hp <= 0) { u.hp = u.shown = Math.max(1, Math.round(u.maxHp * R.fallen)); u.deadAt = null; u._saidDown = u._saidLow = false; note(u.name + ' ลุกขึ้นมาบาดเจ็บ') } u.sts = {}; u.stun = 0; u.slowed = 0; u.guard = 0; u._act = null; u._keep = null; u.pose = 'idle'; u.vu = u.u + .5; u.vv = u.v + .5 }
    team = A.allies(); trail = [...team].reverse().map(a => ({ x: a.vu, y: a.vv })); trail.push({ x: me.vu, y: me.vv }); st.outcome = null; st.flee = null; st.tiles = {}; st.target = null; resume();
    say(ROOM.lair ? 'ถ้ำเงียบลงแล้ว เปิดหีบ แล้วเดินกลับออกไปได้เลย' : 'ฝูงแตกไปแล้ว ห้องนี้ปลอดภัย', 3600);
  };

  /* ---------- หีบ กองไฟ ทางออก ---------- */
  const things = () => [...folk.map(p => ({ ...p, person: p, label: 'คุยกับ' + p.name })), ...ROOM.chests.filter(c => !RUN.opened.includes(key(I, c.id)) && (!c.after || left3())).map(c => ({ ...c, chest: c, label: 'เปิดหีบ' })), ...(ROOM.camp && !RUN.rested.includes(I) ? [{ ...ROOM.camp, camp: true, label: 'พักข้างกองไฟ' }] : [])];
  const exitName = e => ROOM.lair && left3() ? 'กลับออกจากถ้ำ' : e.name;
  const here = () => { const t = things().find(t => Math.hypot(t.u + .5 - me.vu, t.v + .5 - me.vv) < 1.35); if (t) return t; const e = isExit(me.u, me.v); return e ? { exit: e, label: exitName(e) } : null };
  function act(T) {
    if (!T || !W.walking || left) return;
    if (T.person) return leave(T.person.id);
    if (T.exit) return leave(ROOM.lair && left3() ? -1 : T.exit.to);
    if (T.chest) { RUN.opened.push(key(I, T.chest.id)); RUN.gold += T.chest.gold; A.sfx('chop', .5); say('ได้ทอง ' + T.chest.gold, 2200) }
    if (T.camp) { RUN.rested.push(I); for (const u of [me, ...team]) { const h = Math.min(u.maxHp - u.hp, Math.round(u.maxHp * R.rest)); u.hp += h; u.shown = u.hp; if (h) A.text(u, '+' + h) } A.sfx('heal', .6); say('นั่งพักข้างกองไฟ ทุกคนดีขึ้น', 2600) } sync();
  }
  function leave(to) {
    if (left) return; left = true; W.walking = false; way = [];
    try { parent.postMessage({ type: 'agrenor-dungeon', to, run: { ...RUN, from: I }, hp: Math.max(0, me.hp), party: A.allies().map(a => ({ key: a.key, hp: Math.max(0, a.hp), max: a.maxHp })), perf: W.perf() }, '*') } catch (e) { }
  }

  /* ---------- ภาพบนพื้นและตาในความมืด ---------- */
  W.ground = (c, over, poly, t) => {
    if (!W.walking) return; const pul = .5 + .5 * Math.sin(t * .004), paint = (u, v, f, s) => over(u, v, () => { poly(c, u, v); c.fillStyle = f; c.fill(); c.strokeStyle = s; c.lineWidth = 2; c.stroke() });
    for (const e of ROOM.exits) for (const q of e.cells) if (g.open(q.u, q.v)) paint(q.u, q.v, `rgba(255,226,150,${.10 + .12 * pul})`, 'rgba(255,232,170,.55)');
    if (way.length) { const p = way[way.length - 1], q = A.project(p.x, p.y), r = 9 + 3 * pul; c.save(); c.strokeStyle = 'rgba(255,240,200,.85)'; c.lineWidth = 2; c.beginPath(); c.ellipse(q.x, q.y, r, r * .5, 0, 0, 7); c.stroke(); c.restore() }
  };
  W.over = (c, t) => {
    if (!W.walking) return; c.save();
    for (const [i, e] of eyes.entries()) { if ((t * .001 + i * 1.7) % 3.4 < .16) continue; const p = A.project(e.u + .5, e.v + .5), y = p.y - A.unit * .42 * (p.s || 1); c.globalCompositeOperation = 'lighter';
      for (const s of [-1, 1]) { const x = p.x + s * 5.5, r = c.createRadialGradient(x, y, 0, x, y, 9); r.addColorStop(0, 'rgba(255,236,150,1)'); r.addColorStop(.3, 'rgba(255,180,50,.8)'); r.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = r; c.beginPath(); c.ellipse(x, y, 9, 6, 0, 0, 7); c.fill() } }
    c.globalCompositeOperation = 'source-over'; c.textAlign = 'center'; c.lineJoin = 'round'; c.font = '700 14px AgThai,system-ui,"Noto Sans Thai",sans-serif';
    const tag = (s, p, y) => { c.lineWidth = 4; c.strokeStyle = 'rgba(16,10,6,.85)'; c.strokeText(s, p.x, y); c.fillStyle = '#ffe9b8'; c.fillText(s, p.x, y) };
    for (const e of ROOM.exits) { const q = e.cells[e.cells.length >> 1], p = A.project(q.u + .5, q.v + .5); tag(exitName(e), p, p.y - 6) }
    for (const q of things()) { if (q.person) continue; const p = A.project(q.u + .5, q.v + .5); tag(q.chest ? 'หีบ' : 'กองไฟ', p, p.y - A.unit * .95 * (p.s || 1)) } c.restore();
  };

  /* ---------- แถบข้อมูลตอนเดิน ---------- */
  let sayT = 0; const notes = [];
  function hudMake() {
    const s = document.createElement('style'); s.textContent = `body.dg-walk :is(#blTop,#blTurn,#blShade,#blMe,#blTeam,#fbHud,#fbHand,#fbActions,#fbAlly,#fbHint,#fbInspect,#fbDuel,#fbItems,#fbQueue,#fbLbTop,#fbLbBot,#fbSceneBtn,.fb-toast,#tipCard){display:none!important}body:not(.dg-walk) :is(#dgHud,#dgAct,#dgSay){display:none}
#dgHud{position:fixed;left:14px;top:14px;z-index:60;min-width:210px;padding:12px 16px;border-radius:12px;background:#10201be6;border:1px solid #b9c48a66;color:#f3e9c9;font:15px/1.5 AgThai,VillageThai,system-ui,sans-serif;box-shadow:0 6px 18px #0008}#dgHud b{display:block;font-size:18px;color:#ffe2a8}#dgHud .p{display:grid;grid-template-columns:1fr auto;gap:0 14px;margin:6px 0}#dgHud .p i{font-style:normal;font-variant-numeric:tabular-nums}#dgHud .low{color:#ffa08a}#dgHud small{display:block;color:#cdbf98;font-size:13px}
#dgAct{position:fixed;left:50%;bottom:44px;transform:translateX(-50%);z-index:61;padding:11px 26px;border-radius:12px;border:2px solid #d8b46a;background:#c28a2c;color:#fff;font:700 17px AgThai,VillageThai,system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 22px #0009}#dgAct:hover{background:#d39a38}#dgAct:focus-visible{outline:3px solid #ffe9b8;outline-offset:2px}#dgAct kbd{margin-left:10px;padding:1px 7px;border-radius:6px;background:#0004;font:600 13px system-ui}#dgAct[hidden]{display:none}
#dgSay{position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:61;max-width:min(640px,86vw);padding:12px 26px;border-radius:12px;background:#120d0ae0;color:#f6e7c4;font:600 19px/1.5 AgThai,VillageThai,system-ui,sans-serif;text-align:center;opacity:0;transition:opacity .35s;pointer-events:none}#dgSay.on{opacity:1}#dgSay.warn{border:1px solid #e0813e;color:#ffd6a4}
#dgHud.calm{left:50%;top:16px;transform:translateX(-50%);text-align:center;padding:14px 34px 12px;border:0;border-radius:6px;background:url(assets/ui/ivory-plain.webp) center/cover;color:#4a2f1a;box-shadow:inset 0 0 18px #b98a3c55,0 0 0 3px #7a3b1d,0 0 0 4.5px #d9ae5b,0 0 0 6px #5a2a14,0 9px 18px #000a}#dgHud.calm b{font-size:22px;color:#5a2413}#dgHud.calm small{color:#7a5c3c}#dgHud.calm .m{display:flex;justify-content:center;gap:10px;margin:8px 0 6px}#dgHud.calm .m i{position:relative;width:46px;height:46px}#dgHud.calm .m img{width:46px;height:46px;object-fit:contain;filter:drop-shadow(0 2px 3px #0006)}#dgHud.calm .got img{opacity:.35}#dgHud.calm .got u{position:absolute;inset:auto -8px 12px;font:700 12px AgThai,VillageThai,sans-serif;text-decoration:none;color:#2f6a3a}
#dgTalk{position:fixed;left:50%;bottom:112px;transform:translate(-50%,12px);z-index:60;display:flex;align-items:center;gap:16px;width:max-content;max-width:min(620px,86vw);padding:12px 26px 12px 16px;border-radius:6px;background:url(assets/ui/ivory-plain.webp) center/cover;color:#3c2716;font:600 18px/1.45 AgThai,VillageThai,system-ui,sans-serif;box-shadow:inset 0 0 18px #b98a3c55,0 0 0 3px #7a3b1d,0 0 0 4.5px #d9ae5b,0 0 0 6px #5a2a14,0 9px 18px #000a;opacity:0;transition:opacity .2s,transform .2s;pointer-events:none}#dgTalk.on{opacity:1;transform:translate(-50%,0)}#dgTalk b{display:block;font-size:15px;color:#8a3a1c}#dgTalk img{width:58px;height:58px;object-fit:contain}body:not(.dg-walk) #dgTalk{display:none}
@media (prefers-reduced-motion:reduce){#dgSay,#dgTalk{transition:none}}`; document.head.append(s);
    hud = document.createElement('div'); hud.id = 'dgHud'; const b = document.createElement('button'); b.id = 'dgAct'; b.type = 'button'; b.hidden = true; b.onclick = () => act(here()); const m = document.createElement('div'); m.id = 'dgSay'; m.setAttribute('role', 'status'); document.body.append(hud, b, m);
  }
  function sync() { if (!hud) return; if (CALM) { hud.className = 'calm'; hud.innerHTML = `<b>${esc(P.name)}</b><span>${esc(ROOM.name)}</span><div class="m">${LINES.map(p => `<i class="${p.id in RUN.people ? '' : 'got'}"><img src="assets/ui/jobs/medal-${p.id}.webp" alt="">${p.id in RUN.people ? '' : '<u>ได้แล้ว</u>'}</i>`).join('')}</div><small>คลิกหรือ WASD เพื่อเดิน · ลากเมาส์เพื่อหมุนกล้อง</small>`; return } hud.innerHTML = `<b>${esc(P.name)}</b>${esc(ROOM.name)} · ห้อง ${I + 1}/${P.rooms.length}<div class="p">${[me, ...A.allies()].map(u => `<span>${esc(u.name)}</span><i class="${u.hp < u.maxHp * .3 ? 'low' : ''}">${u.hp}/${u.maxHp}</i>`).join('')}</div>ทองที่เก็บได้ ${RUN.gold}<small>คลิกหรือ WASD เพื่อเดิน · ลากเมาส์เพื่อหมุนกล้อง</small>` }
  let shown = null; function prompt() { if (CALM) { const q = folk.map(p => [Math.hypot(p.u + .5 - me.vu, p.v + .5 - me.vv), p]).sort((a, b) => a[0] - b[0])[0], who = q && q[0] < 2.6 ? q[1] : null; if (who !== near1) { near1 = who; talk(who) } } const T = way.length ? null : here(), l = T ? T.label : ''; if (l === shown) return; shown = l; const b = document.getElementById('dgAct'); b.hidden = !T; if (T) b.innerHTML = esc(l) + '<kbd>E</kbd>' }
  /* what a teacher says when you come near: a speech card under the picture, with the medal of the class */
  function talk(p) { let d = document.getElementById('dgTalk'); if (!d) { d = document.createElement('div'); d.id = 'dgTalk'; d.setAttribute('role', 'status'); document.body.append(d) } if (p) d.innerHTML = `<img src="assets/ui/jobs/medal-${p.id}.webp" alt=""><div><b>${esc(p.name)}</b>${esc(RUN.people[p.id] || '')}</div>`; d.classList.toggle('on', !!p) }
  function say(s, ms, warn) { const d = document.getElementById('dgSay'); const more = notes.splice(0).join(' · '); d.textContent = more ? s + ' · ' + more : s; d.className = 'on' + (warn ? ' warn' : ''); clearTimeout(sayT); sayT = setTimeout(() => d.classList.remove('on'), ms) } const note = s => notes.push(s);

  /* ---------- ปุ่ม ---------- */
  const KEY = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
  addEventListener('keydown', e => { if (!W.walking || talking() || e.ctrlKey || e.metaKey || e.altKey) return; const k = KEY[e.code]; if (k) { keys.add(k); e.preventDefault(); e.stopImmediatePropagation() } else if (e.code === 'KeyE') { e.stopImmediatePropagation(); if (!e.repeat) act(here()) } }, true);
  addEventListener('keyup', e => keys.delete(KEY[e.code]), true); addEventListener('blur', () => keys.clear());

  /* ---------- วัดความลื่น: เวลาต่อเฟรม แยกตอนเดินกับตอนสู้ ---------- */
  const F = { walk: [], fight: [] }; let t0 = 0; const beat = t => { if (t0 && !document.hidden && me && !left) { const d = t - t0; if (d < 5000) { const l = F[W.walking ? 'walk' : 'fight']; l.push(d); if (l.length > 20000) l.shift() } } t0 = document.hidden ? 0 : t; requestAnimationFrame(beat) }; requestAnimationFrame(beat);
  W.perf = () => Object.fromEntries(Object.entries(F).map(([k, l]) => { if (l.length < 30) return [k, null]; const s = [...l].sort((a, b) => a - b), n = s.length; return [k, { n, avg: Math.round(1000 * n / s.reduce((a, b) => a + b, 0)), low: Math.round(1000 / s[Math.floor(n * .99)]) }] }));
  W.quiet = () => { at = null };   // เทสต์: ห้องนี้ไม่มีฝูง
  W.debug = () => ({ at, steps, told, eyes, walking: W.walking, left, me: me && [me.vu, me.vv], units: [me, ...team], way });
})(window);
